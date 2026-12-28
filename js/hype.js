/* Coopô — js/hype.js
   Hype : ce que les membres d'une communauté lui offrent, et ce qu'elle y gagne (sa bannière, une bannière animée, une mise en avant).
   Les fichiers de js/ sont chargés l'un après l'autre par index.html, dans l'ordre de la liste qui s'y trouve.
   Ce sont des scripts classiques (pas des modules) : ce que chacun déclare est partagé avec tous les autres. */

/* ---- Comment ça marche ----
   Une communauté = un groupe public. Un Hype coûte 500 F et compte 30 jours ; on l'offre à une communauté dont on est membre.
   groups/{id}.hype   = { dernier jour : combien }, écrit par le serveur de paiement, et par lui seul (règles Firebase « v17 »). Le dernier jour compte encore.
   groups/{id}.ban  = la bannière choisie par le créateur, rangée comme celle d'un profil (js/bannieres.js) ; son image à lui est à part, dans groups/{id}/banner/image.
   groups/{id}.deco = l'animation choisie par le créateur ('non' : aucune).
   Le niveau n'est écrit nulle part : il se calcule ici avec les Hype qui comptent aujourd'hui. Quand ils finissent, il redescend tout seul,
   et la bannière d'avant revient ; le choix du créateur reste gardé pour la prochaine fois.
   PAS ENCORE EN VENTE : tant que HY.ouvert vaut false, groups/{id}.hype n'est même pas lu et les joueurs ne voient rien. Seuls les modérateurs ont un aperçu.
   Pour ouvrir : « Mettre Hype en vente », dans le README du serveur de paiement (la règle Firebase d'abord). */
const HY={ ouvert:false, vente:false, jours:30, max:10 };   // vente, jours et max viennent du serveur de paiement (payCatalogue)
const HY_SEUILS=[2,5,10];   // combien de Hype il faut pour les niveaux 1, 2 et 3
const HY_NIV=[['Sa bannière','un dessin, une couleur ou une image'],['Bannière animée','quatre animations au choix'],['Mise en avant','tout en haut de la page Communautés']];
const HY_DECOS={ soleil:['Lever de soleil',4], etoiles:['Étoiles',4], braises:['Braises',3], vagues:['Vagues',3] };   // les animations : leur nom, et de combien de couches elles sont faites
const HY_SVG='<svg class="hy-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21V8.5M6.5 13 12 7.5l5.5 5.5M12 2.5v1.6M4.6 5.6l1.1 1.1M19.4 5.6l-1.1 1.1"/></svg>';

/* ---- Compter ---- */
const hyJour = () => Math.floor(Date.now()/864e5);
// les Hype qui comptent aujourd'hui : [[dernier jour, combien], …], en commençant par ceux qui finissent les premiers
const hyListe = g => { const m=HY.ouvert&&g&&g.hype&&typeof g.hype==='object'&&!Array.isArray(g.hype)?g.hype:{}, j=hyJour();
  return Object.entries(m).filter(([d,n])=>/^\d{1,6}$/.test(d)&&+d>=j&&Number.isInteger(n)&&n>0).map(([d,n])=>[+d,n]).sort((a,b)=>a[0]-b[0]); };
const hyTotal = L => L.reduce((a,x)=>a+x[1],0);
const hyNivDe = n => HY_SEUILS.filter(s=>n>=s).length;
const hyNiv = g => hyNivDe(hyTotal(hyListe(g)));
// le dernier jour où ce niveau tient, si personne n'en offre d'autres
function hyTient(L,niv){ let reste=hyTotal(L); for(const [d,n] of L){ reste-=n; if(reste<HY_SEUILS[niv-1]) return d; } return hyJour(); }
const hyDate = j => new Date(j*864e5).toLocaleDateString('fr-FR',{day:'numeric',month:'long',timeZone:'UTC'});
const hyMiens = g => ((S.owned&&S.owned.hype)||[]).filter(x=>x&&x.g===g.id&&+x.fin>=hyJour()).reduce((a,x)=>a+(+x.n||0),0);   // ceux que j'ai offerts et qui comptent encore

/* ---- La bannière d'une communauté (cmBanner, dans js/groupes.js, s'en sert partout) ---- */
function hyBan(g,niv){ const R={cl:'',h:cmHue(g),st:'',at:''}, b=niv>0?banOf(g):null; if(!b) return R;
  if(b.m){ R.cl=' image'; R.st=`;background-image:url(${banUrl(b.m)})`; return R; }
  if(b.v){ if(g.ageGroup==='minor') return R;   // comme la photo d'un groupe : pas d'image dans les groupes créés par un 13-17 ans
    const id='g:'+g.id, src=BAN_IMG[id+':'+b.v]; if(b.h>=0) R.h=b.h; if(src){ R.cl=' image'; R.st=`;background-image:url(${src})`; } else { R.at=` data-ban="${esc(id)}" data-bv="${b.v}"`; banVoir(); } return R; }
  if(b.c<0) R.cl=' noir'; else R.h=b.c; return R; }
const hyDecoOf = g => g.deco==='non'?'':typeof g.deco==='string'&&Object.prototype.hasOwnProperty.call(HY_DECOS,g.deco)?g.deco:'soleil';   // rien de choisi : le lever de soleil
const hyDecoHTML = id => `<i class="cm-deco" data-deco="${id}" aria-hidden="true">${id?'<b></b>'.repeat(HY_DECOS[id][1]):''}</i>`;
const hyDeco = (g,niv) => hyDecoHTML(niv>1?hyDecoOf(g):'');

/* ---- La ligne « Hype » sur la page de la communauté : ses membres la voient, et elle ouvre le panneau ---- */
const hyVoit = g => gIn(g)&&!g.private&&(HY.ouvert?HY.vente||hyTotal(hyListe(g))>0:isAdmin());
function hyLigne(g){ if(!hyVoit(g)) return ''; const L=hyListe(g), t=hyTotal(L), niv=hyNivDe(t);
  const s=!HY.ouvert?'Aperçu : pas encore en vente':niv===3?`Jusqu'au ${hyDate(hyTient(L,3))}`:t?`Encore ${HY_SEUILS[niv]-t} pour le niveau\u00a0${niv+1}`:'Fais monter ta communauté';
  return `<button class="hy-l" type="button" data-hy><i class="hy-r">${HY_SVG}</i><span><b>Hype${niv?` · niveau ${niv}`:''}</b><small>${s}</small></span>${NI.droite}</button>`; }
const hyZone = g => `<div class="hy-z" data-hy-z="${esc(g.id)}">${hyLigne(g)}</div>`;
// le serveur a répondu (en vente ou non), ou les Hype ont changé : la ligne se met à jour toute seule
function hyMaj(){ document.querySelectorAll('[data-hy-z]').forEach(z=>{ const g=gById(z.dataset.hyZ), t=document.createElement('template'); t.innerHTML=g?hyLigne(g):''; if(t.innerHTML!==z.innerHTML) z.innerHTML=t.innerHTML; }); }   // pareil : on n'y touche pas (un doigt est peut-être dessus)
const hyDemande = g => { if(HY.ouvert&&gIn(g)&&!g.private) payInit(); };   // est-ce en vente ? (une question au serveur par visite, et seulement dans une communauté)

/* ---- Le panneau : les trois niveaux, en vrai sur ma communauté, puis « Offrir » ----
   demo : l'aperçu des modérateurs, quand ils n'ont pas de communauté */
function hyPhrase(L,n){ const t0=hyTotal(L), t=t0+n, a=hyNivDe(t0), b=hyNivDe(t), A=[...L,[hyJour()+HY.jours,n]].sort((x,y)=>x[0]-y[0]);
  if(b>a) return `Ta communauté passe au <b>niveau ${b}</b>, au moins jusqu'au ${hyDate(hyTient(A,b))}.`;
  if(b===3) return `Elle est déjà au niveau 3. Il tiendra au moins jusqu'au ${hyDate(hyTient(A,3))}.`;
  return `Il en manquera encore <b>${HY_SEUILS[b]-t}</b> pour le niveau\u00a0${b+1}. D'autres membres peuvent compléter.`; }
function hyPanneau(id,demo){ const g=demo||gById(id); if(!g) return; const L=hyListe(g), t=hyTotal(L), niv=hyNivDe(t), moi=!demo&&g.owner===myId(), vend=HY.ouvert&&HY.vente&&!demo, mien=hyMiens(g);
  let voir=Math.min(3,niv+1), n=1, deco=hyDecoOf(g)||'soleil';
  const ex=()=>({...g,ban:banOf(g)||{m:'montagnes'},deco}), prix=()=>money(n*price('hype'));
  const essais=()=>`<div class="hy-an quatre" role="group" aria-label="Voir une animation">${Object.entries(HY_DECOS).map(([k,x])=>`<button type="button" data-hy-ess="${k}" aria-pressed="${k===deco}" style="--h:${cmHue(g)}"><span class="cm-banner">${hyDecoHTML(k)}</span>${x[0]}</button>`).join('')}</div>`;
  const etat=t?`<b>${t} Hype</b> en ce moment${mien?`, dont ${mien} de toi`:''}. ${niv<3?`Encore ${HY_SEUILS[niv]-t} pour le niveau\u00a0${niv+1}.`:`Le niveau 3 tient jusqu'au ${hyDate(hyTient(L,3))}.`}`:`Pas encore de Hype. Il en faut ${HY_SEUILS[0]} pour le premier niveau.`;
  const fins=L.slice(0,2).map(([d,k],i)=>`${k} ${i?'':k>1?'s\'arrêtent ':'s\'arrête '}le ${hyDate(d)}`).join(', ')+(L.length>2?', les autres plus tard':'');
  feuille(`${HY_SVG}Hype`,`<div class="hy-ap" id="hy-ap"></div>
    <div class="hy-nivs" role="group" aria-label="Voir ce que donne un niveau">${HY_NIV.map((x,i)=>`<button type="button" class="hy-niv${niv>i?' on':''}" data-hy-niv="${i+1}"><small>Niveau ${i+1}${niv>i?' ✓':''}</small><b>${x[0]}</b><span>${HY_SEUILS[i]} Hype</span></button>`).join('')}</div>
    <div class="hy-jauge" id="hy-jauge" aria-hidden="true">${HY_SEUILS.map((s,i)=>`<span style="flex:${s-(HY_SEUILS[i-1]||0)}">${'<i></i>'.repeat(s-(HY_SEUILS[i-1]||0))}</span>`).join('')}</div>
    <p class="hy-etat">${etat}${fins?`<small>${fins}.</small>`:''}</p>
    ${moi&&niv?`<button class="n-pil hy-choix" type="button" data-hy-ban>${IMG_SVG}Changer la bannière</button>`:''}
    ${vend?`<div class="hy-offre"><div class="hy-n"><button class="n-rond" type="button" data-hy-n="-1" aria-label="Un de moins">−</button><output id="hy-n" aria-live="polite">1</output><button class="n-rond" type="button" data-hy-n="1" aria-label="Un de plus">+</button></div><p id="hy-ph" aria-live="polite"></p></div>`:''}
    <p class="hint hy-note">Un Hype dure ${HY.jours} jours. Il reste à la communauté, même si tu la quittes.</p>
    <div class="dlg-actions">${vend?'<button class="btn btn-ac" type="button" id="hy-go"></button>':`<button class="btn" type="button" disabled>${HY.ouvert?'Pas en vente en ce moment':'Pas encore en vente'}</button>`}</div>`,d=>{ const $=q=>d.querySelector(q);
      const montre=()=>{ const e=ex(); $('#hy-ap').innerHTML=`<p>${niv>=voir?'Ta communauté aujourd\'hui':`Ta communauté au niveau ${voir}`} : ${HY_NIV[voir-1][1]}</p>${voir===3?`<div class="hy-une-t">${HY_SVG}Mises en avant</div>`:''}<div class="cm-card${voir===3?' hy-c':''}">${cmBanner(e,voir)}<div class="cm-body"><span class="cm-av">${gAvatar(g,56)}</span><h3>${esc(g.name)}</h3><span class="cm-meta">${cmMeta(g)}</span></div></div>${voir===2?essais():''}`;
        d.querySelectorAll('[data-hy-ess]').forEach(b=>b.onclick=()=>{ deco=b.dataset.hyEss; montre(); $(`[data-hy-ess="${deco}"]`).focus({preventScroll:true}); });
        d.querySelectorAll('[data-hy-niv]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.hyNiv===voir))); };
      const compte=()=>{ [...$('#hy-jauge').querySelectorAll('i')].forEach((x,i)=>{ x.className=i<t?'on':vend&&i<t+n?'plus':''; }); if(!vend) return;
        $('#hy-n').textContent=n; $('#hy-ph').innerHTML=hyPhrase(L,n); $('#hy-go').textContent=`Offrir ${n} Hype · ${prix()}`; $('[data-hy-n="-1"]').disabled=n<=1; $('[data-hy-n="1"]').disabled=n>=HY.max; };
      montre(); compte();
      d.querySelectorAll('[data-hy-niv]').forEach(b=>b.onclick=()=>{ voir=+b.dataset.hyNiv; montre(); });
      d.querySelectorAll('[data-hy-n]').forEach(b=>b.onclick=()=>{ n=Math.min(HY.max,Math.max(1,n+ +b.dataset.hyN)); const v=Math.min(3,Math.max(hyNivDe(t+n),niv+(niv<3&&hyNivDe(t+n)===niv?1:0))); if(v!==voir){ voir=v; montre(); } compte(); });
      $('#hy-go')?.addEventListener('click',()=>buy(`hype:${g.id}:${n}`));
      $('[data-hy-ban]')?.addEventListener('click',()=>hyBanniere(g.id)); },'hy-fe'); }
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('[data-hy],[data-hy-mod]'); if(!b) return; if(b.dataset.hyMod) hyRetire(b); else hyPanneau(b.closest('[data-hy-z]').dataset.hyZ); });

/* ---- Le créateur choisit la bannière de sa communauté (niveau 1) et son animation (niveau 2) : la même feuille que « Ta bannière » ---- */
function hyBanniere(id){ const g=gById(id), niv=g?hyNiv(g):0; if(!g||g.owner!==myId()||!niv) return; let deco=hyDecoOf(g); const p=ban=>({id:'g:'+id,name:g.name,avatar:{hue:cmHue(g)},ban});
  const pose=d=>{ d.querySelectorAll('[data-hy-deco]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.hyDeco===deco))); const v=d.querySelector('.ban-vue .p-ban'); if(v&&niv>1) v.innerHTML=hyDecoHTML(deco); };
  setBan(()=>{ hyMaj(); if(location.hash===gHref(id)) route(); },{ titre:'La bannière de ta communauté', ban:banOf(g), p, av:n=>gAvatar(g,n), auto:'La couleur de la communauté', dessine:pose,
    image:()=>g.ageGroup==='minor'||myGroupNow()==='minor'?Promise.resolve(false):DB.canGroupBanner(id),
    plus:niv>1?`<h4>Animation</h4><div class="hy-an">${[['','Aucune'],...Object.entries(HY_DECOS).map(([k,x])=>[k,x[0]])].map(([k,l])=>`<button type="button" data-hy-deco="${k}" style="--h:${cmHue(g)}"><span class="cm-banner">${hyDecoHTML(k)}</span>${l}</button>`).join('')}</div>`:'',
    branche:d=>d.querySelectorAll('[data-hy-deco]').forEach(b=>b.onclick=()=>{ deco=b.dataset.hyDeco; pose(d); }),
    garde:(n,src)=>DB.saveGroupBanner(id,n,src,niv>1?deco||'non':null) }); }

// Modération : l'image d'une bannière se retire comme celle d'un profil (la couleur reste, le créateur peut en choisir une autre)
const hyModere = g => HY.ouvert&&isAdmin()&&g.owner!==myId()&&hyNiv(g)&&(banOf(g)||{}).v?`<button class="btn btn-sm btn-ghost" type="button" data-hy-mod="${esc(g.id)}">Retirer l'image de la bannière</button>`:'';
async function hyRetire(b){ const id=b.dataset.hyMod, g=gById(id), v=g&&banOf(g); if(!v) return; if(!b.dataset.sure){ b.dataset.sure=1; b.textContent='Confirmer : retirer l\'image'; return; }
  b.disabled=true; if(await DB.adminGroupBanner(id)){ delete BAN_IMG['g:'+id+':'+v.v]; g.ban={c:v.h}; if(dlg.open) dlg.close(); toast('Image retirée'); route(); } else { b.disabled=false; toast('L\'image n\'a pas pu être retirée. Réessaie.'); } }

/* ---- Les communautés mises en avant (niveau 3), tout en haut de la page Communautés ---- */
const hyUnes = () => HY.ouvert?cmPool().map(g=>[g,hyTotal(hyListe(g))]).filter(x=>x[1]>=HY_SEUILS[2]).sort((a,b)=>b[1]-a[1]||b[0].members.length-a[0].members.length).slice(0,6).map(x=>x[0]):[];
const hyUnesHTML = L => L.length?`<section class="hy-une" id="hy-une"${CM.cat||CM.q?' hidden':''}><h3 class="hy-une-t">${HY_SVG}Mises en avant</h3><div class="hy-une-l">${L.map(g=>cmCard(g).replace('class="cm-card"','class="cm-card hy-c"')).join('')}</div></section>`:'';

/* ---- L'aperçu des modérateurs (page Modération), tant que Hype n'est pas en vente ---- */
function hyApercu(){ const g=GROUPS.find(x=>gIn(x)&&!x.private); hyPanneau(null,g||{id:'exemple',name:'Ta communauté',game:'',desc:'',image:'',private:false,ageGroup:'adult',owner:'',mods:[],members:[myId()],invited:[],kicked:[]}); }
