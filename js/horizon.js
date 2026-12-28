/* Coopô — js/horizon.js
   Horizon : ce que les membres d'une communauté lui offrent, et ce qu'elle y gagne (sa bannière, une bannière animée, une mise en avant).
   Les fichiers de js/ sont chargés l'un après l'autre par index.html, dans l'ordre de la liste qui s'y trouve.
   Ce sont des scripts classiques (pas des modules) : ce que chacun déclare est partagé avec tous les autres. */

/* ---- Comment ça marche ----
   Une communauté = un groupe public. Un Horizon coûte 500 F et compte 30 jours ; on l'offre à une communauté dont on est membre.
   groups/{id}.hz   = { dernier jour : combien }, écrit par le serveur de paiement, et par lui seul (règles Firebase « v17 »). Le dernier jour compte encore.
   groups/{id}.ban  = la bannière choisie par le créateur, rangée comme celle d'un profil (js/bannieres.js) ; son image à lui est à part, dans groups/{id}/banner/image.
   groups/{id}.deco = l'animation choisie par le créateur ('non' : aucune).
   Le niveau n'est écrit nulle part : il se calcule ici avec les Horizon qui comptent aujourd'hui. Quand ils finissent, il redescend tout seul,
   et la bannière d'avant revient ; le choix du créateur reste gardé pour la prochaine fois.
   PAS ENCORE EN VENTE : tant que HZ.ouvert vaut false, groups/{id}.hz n'est même pas lu et les joueurs ne voient rien. Seuls les modérateurs ont un aperçu.
   Pour ouvrir : « Mettre Horizon en vente », dans le README du serveur de paiement (la règle Firebase d'abord). */
const HZ={ ouvert:false, vente:false, jours:30, max:10 };   // vente, jours et max viennent du serveur de paiement (payCatalogue)
const HZ_SEUILS=[2,5,10];   // combien d'Horizon il faut pour les niveaux 1, 2 et 3
const HZ_NIV=[['Sa bannière','un dessin, une couleur ou une image'],['Bannière animée','quatre animations au choix'],['Mise en avant','tout en haut de la page Communautés']];
const HZ_DECOS={ soleil:['Lever de soleil',4], etoiles:['Étoiles',4], braises:['Braises',3], vagues:['Vagues',3] };   // les animations : leur nom, et de combien de couches elles sont faites
const HZ_SVG='<svg class="hz-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 17.5h19M6.5 17.5a5.5 5.5 0 0 1 11 0M12 5.5v2.6M4.9 9.6l1.8 1.7M19.1 9.6l-1.8 1.7M8.5 21h7"/></svg>';

/* ---- Compter ---- */
const hzJour = () => Math.floor(Date.now()/864e5);
// les Horizon qui comptent aujourd'hui : [[dernier jour, combien], …], en commençant par ceux qui finissent les premiers
const hzListe = g => { const m=HZ.ouvert&&g&&g.hz&&typeof g.hz==='object'&&!Array.isArray(g.hz)?g.hz:{}, j=hzJour();
  return Object.entries(m).filter(([d,n])=>/^\d{1,6}$/.test(d)&&+d>=j&&Number.isInteger(n)&&n>0).map(([d,n])=>[+d,n]).sort((a,b)=>a[0]-b[0]); };
const hzTotal = L => L.reduce((a,x)=>a+x[1],0);
const hzNivDe = n => HZ_SEUILS.filter(s=>n>=s).length;
const hzNiv = g => hzNivDe(hzTotal(hzListe(g)));
// le dernier jour où ce niveau tient, si personne n'en offre d'autres
function hzTient(L,niv){ let reste=hzTotal(L); for(const [d,n] of L){ reste-=n; if(reste<HZ_SEUILS[niv-1]) return d; } return hzJour(); }
const hzDate = j => new Date(j*864e5).toLocaleDateString('fr-FR',{day:'numeric',month:'long',timeZone:'UTC'});
const hzMiens = g => ((S.owned&&S.owned.horizon)||[]).filter(x=>x&&x.g===g.id&&+x.fin>=hzJour()).reduce((a,x)=>a+(+x.n||0),0);   // ceux que j'ai offerts et qui comptent encore

/* ---- La bannière d'une communauté (cmBanner, dans js/groupes.js, s'en sert partout) ---- */
function hzBan(g,niv){ const R={cl:'',h:cmHue(g),st:'',at:''}, b=niv>0?banOf(g):null; if(!b) return R;
  if(b.m){ R.cl=' image'; R.st=`;background-image:url(${banUrl(b.m)})`; return R; }
  if(b.v){ if(g.ageGroup==='minor') return R;   // comme la photo d'un groupe : pas d'image dans les groupes créés par un 13-17 ans
    const id='g:'+g.id, src=BAN_IMG[id+':'+b.v]; if(b.h>=0) R.h=b.h; if(src){ R.cl=' image'; R.st=`;background-image:url(${src})`; } else { R.at=` data-ban="${esc(id)}" data-bv="${b.v}"`; banVoir(); } return R; }
  if(b.c<0) R.cl=' noir'; else R.h=b.c; return R; }
const hzDecoOf = g => g.deco==='non'?'':typeof g.deco==='string'&&Object.prototype.hasOwnProperty.call(HZ_DECOS,g.deco)?g.deco:'soleil';   // rien de choisi : le lever de soleil
const hzDecoHTML = id => `<i class="cm-deco" data-deco="${id}" aria-hidden="true">${id?'<b></b>'.repeat(HZ_DECOS[id][1]):''}</i>`;
const hzDeco = (g,niv) => hzDecoHTML(niv>1?hzDecoOf(g):'');

/* ---- La ligne « Horizon » sur la page de la communauté : ses membres la voient, et elle ouvre le panneau ---- */
const hzVoit = g => gIn(g)&&!g.private&&(HZ.ouvert?HZ.vente||hzTotal(hzListe(g))>0:isAdmin());
function hzLigne(g){ if(!hzVoit(g)) return ''; const L=hzListe(g), t=hzTotal(L), niv=hzNivDe(t);
  const s=!HZ.ouvert?'Aperçu : pas encore en vente':niv===3?`Jusqu'au ${hzDate(hzTient(L,3))}`:t?`Encore ${HZ_SEUILS[niv]-t} pour le niveau ${niv+1}`:'Fais briller ta communauté';
  return `<button class="hz-l" type="button" data-hz><i class="hz-r">${HZ_SVG}</i><span><b>Horizon${niv?` · niveau ${niv}`:''}</b><small>${s}</small></span>${NI.droite}</button>`; }
const hzZone = g => `<div class="hz-z" data-hz-z="${esc(g.id)}">${hzLigne(g)}</div>`;
// le serveur a répondu (en vente ou non), ou les Horizon ont changé : la ligne se met à jour toute seule
function hzMaj(){ document.querySelectorAll('[data-hz-z]').forEach(z=>{ const g=gById(z.dataset.hzZ), t=document.createElement('template'); t.innerHTML=g?hzLigne(g):''; if(t.innerHTML!==z.innerHTML) z.innerHTML=t.innerHTML; }); }   // pareil : on n'y touche pas (un doigt est peut-être dessus)
const hzDemande = g => { if(HZ.ouvert&&gIn(g)&&!g.private) payInit(); };   // est-ce en vente ? (une question au serveur par visite, et seulement dans une communauté)

/* ---- Le panneau : les trois niveaux, en vrai sur ma communauté, puis « Offrir » ----
   demo : l'aperçu des modérateurs, quand ils n'ont pas de communauté */
function hzPhrase(L,n){ const t0=hzTotal(L), t=t0+n, a=hzNivDe(t0), b=hzNivDe(t), A=[...L,[hzJour()+HZ.jours,n]].sort((x,y)=>x[0]-y[0]);
  if(b>a) return `Ta communauté passe au <b>niveau ${b}</b>, au moins jusqu'au ${hzDate(hzTient(A,b))}.`;
  if(b===3) return `Elle est déjà au niveau 3. Il tiendra au moins jusqu'au ${hzDate(hzTient(A,3))}.`;
  return `Il en manquera encore <b>${HZ_SEUILS[b]-t}</b> pour le niveau ${b+1}. D'autres membres peuvent compléter.`; }
function hzPanneau(id,demo){ const g=demo||gById(id); if(!g) return; const L=hzListe(g), t=hzTotal(L), niv=hzNivDe(t), moi=!demo&&g.owner===myId(), vend=HZ.ouvert&&HZ.vente&&!demo, mien=hzMiens(g);
  let voir=Math.min(3,niv+1), n=1, deco=hzDecoOf(g)||'soleil';
  const ex=()=>({...g,ban:banOf(g)||{m:'montagnes'},deco}), prix=()=>money(n*price('hz'));
  const essais=()=>`<div class="hz-an quatre" role="group" aria-label="Voir une animation">${Object.entries(HZ_DECOS).map(([k,x])=>`<button type="button" data-hz-ess="${k}" aria-pressed="${k===deco}" style="--h:${cmHue(g)}"><span class="cm-banner">${hzDecoHTML(k)}</span>${x[0]}</button>`).join('')}</div>`;
  const etat=t?`<b>${t} Horizon</b> en ce moment${mien?`, dont ${mien} de toi`:''}. ${niv<3?`Encore ${HZ_SEUILS[niv]-t} pour le niveau ${niv+1}.`:`Le niveau 3 tient jusqu'au ${hzDate(hzTient(L,3))}.`}`:`Pas encore d'Horizon. Il en faut ${HZ_SEUILS[0]} pour le premier niveau.`;
  const fins=L.slice(0,2).map(([d,k],i)=>`${k} ${i?'':k>1?'s\'arrêtent ':'s\'arrête '}le ${hzDate(d)}`).join(', ')+(L.length>2?', les autres plus tard':'');
  feuille(`${HZ_SVG}Horizon`,`<div class="hz-ap" id="hz-ap"></div>
    <div class="hz-nivs" role="group" aria-label="Voir ce que donne un niveau">${HZ_NIV.map((x,i)=>`<button type="button" class="hz-niv${niv>i?' on':''}" data-hz-niv="${i+1}"><small>Niveau ${i+1}${niv>i?' ✓':''}</small><b>${x[0]}</b><span>${HZ_SEUILS[i]} Horizon</span></button>`).join('')}</div>
    <div class="hz-jauge" id="hz-jauge" aria-hidden="true">${HZ_SEUILS.map((s,i)=>`<span style="flex:${s-(HZ_SEUILS[i-1]||0)}">${'<i></i>'.repeat(s-(HZ_SEUILS[i-1]||0))}</span>`).join('')}</div>
    <p class="hz-etat">${etat}${fins?`<small>${fins}.</small>`:''}</p>
    ${moi&&niv?`<button class="n-pil hz-choix" type="button" data-hz-ban>${IMG_SVG}Changer la bannière</button>`:''}
    ${vend?`<div class="hz-offre"><div class="hz-n"><button class="n-rond" type="button" data-hz-n="-1" aria-label="Un de moins">−</button><output id="hz-n" aria-live="polite">1</output><button class="n-rond" type="button" data-hz-n="1" aria-label="Un de plus">+</button></div><p id="hz-ph" aria-live="polite"></p></div>`:''}
    <p class="hint hz-note">Un Horizon dure ${HZ.jours} jours. Il reste à la communauté, même si tu la quittes.</p>
    <div class="dlg-actions">${vend?'<button class="btn btn-ac" type="button" id="hz-go"></button>':`<button class="btn" type="button" disabled>${HZ.ouvert?'Pas en vente en ce moment':'Pas encore en vente'}</button>`}</div>`,d=>{ const $=q=>d.querySelector(q);
      const montre=()=>{ const e=ex(); $('#hz-ap').innerHTML=`<p>${niv>=voir?'Ta communauté aujourd\'hui':`Ta communauté au niveau ${voir}`} : ${HZ_NIV[voir-1][1]}</p>${voir===3?`<div class="hz-une-t">${HZ_SVG}Mises en avant</div>`:''}<div class="cm-card${voir===3?' hz-c':''}">${cmBanner(e,voir)}<div class="cm-body"><span class="cm-av">${gAvatar(g,56)}</span><h3>${esc(g.name)}</h3><span class="cm-meta">${cmMeta(g)}</span></div></div>${voir===2?essais():''}`;
        d.querySelectorAll('[data-hz-ess]').forEach(b=>b.onclick=()=>{ deco=b.dataset.hzEss; montre(); $(`[data-hz-ess="${deco}"]`).focus({preventScroll:true}); });
        d.querySelectorAll('[data-hz-niv]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.hzNiv===voir))); };
      const compte=()=>{ [...$('#hz-jauge').querySelectorAll('i')].forEach((x,i)=>{ x.className=i<t?'on':vend&&i<t+n?'plus':''; }); if(!vend) return;
        $('#hz-n').textContent=n; $('#hz-ph').innerHTML=hzPhrase(L,n); $('#hz-go').textContent=`Offrir ${n} Horizon · ${prix()}`; $('[data-hz-n="-1"]').disabled=n<=1; $('[data-hz-n="1"]').disabled=n>=HZ.max; };
      montre(); compte();
      d.querySelectorAll('[data-hz-niv]').forEach(b=>b.onclick=()=>{ voir=+b.dataset.hzNiv; montre(); });
      d.querySelectorAll('[data-hz-n]').forEach(b=>b.onclick=()=>{ n=Math.min(HZ.max,Math.max(1,n+ +b.dataset.hzN)); const v=Math.min(3,Math.max(hzNivDe(t+n),niv+(niv<3&&hzNivDe(t+n)===niv?1:0))); if(v!==voir){ voir=v; montre(); } compte(); });
      $('#hz-go')?.addEventListener('click',()=>buy(`horizon:${g.id}:${n}`));
      $('[data-hz-ban]')?.addEventListener('click',()=>hzBanniere(g.id)); },'hz-fe'); }
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('[data-hz],[data-hz-mod]'); if(!b) return; if(b.dataset.hzMod) hzRetire(b); else hzPanneau(b.closest('[data-hz-z]').dataset.hzZ); });

/* ---- Le créateur choisit la bannière de sa communauté (niveau 1) et son animation (niveau 2) : la même feuille que « Ta bannière » ---- */
function hzBanniere(id){ const g=gById(id), niv=g?hzNiv(g):0; if(!g||g.owner!==myId()||!niv) return; let deco=hzDecoOf(g); const p=ban=>({id:'g:'+id,name:g.name,avatar:{hue:cmHue(g)},ban});
  const pose=d=>{ d.querySelectorAll('[data-hz-deco]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.hzDeco===deco))); const v=d.querySelector('.ban-vue .p-ban'); if(v&&niv>1) v.innerHTML=hzDecoHTML(deco); };
  setBan(()=>{ hzMaj(); if(location.hash===gHref(id)) route(); },{ titre:'La bannière de ta communauté', ban:banOf(g), p, av:n=>gAvatar(g,n), auto:'La couleur de la communauté', dessine:pose,
    image:()=>g.ageGroup==='minor'||myGroupNow()==='minor'?Promise.resolve(false):DB.canGroupBanner(id),
    plus:niv>1?`<h4>Animation</h4><div class="hz-an">${[['','Aucune'],...Object.entries(HZ_DECOS).map(([k,x])=>[k,x[0]])].map(([k,l])=>`<button type="button" data-hz-deco="${k}" style="--h:${cmHue(g)}"><span class="cm-banner">${hzDecoHTML(k)}</span>${l}</button>`).join('')}</div>`:'',
    branche:d=>d.querySelectorAll('[data-hz-deco]').forEach(b=>b.onclick=()=>{ deco=b.dataset.hzDeco; pose(d); }),
    garde:(n,src)=>DB.saveGroupBanner(id,n,src,niv>1?deco||'non':null) }); }

// Modération : l'image d'une bannière se retire comme celle d'un profil (la couleur reste, le créateur peut en choisir une autre)
const hzModere = g => HZ.ouvert&&isAdmin()&&g.owner!==myId()&&hzNiv(g)&&(banOf(g)||{}).v?`<button class="btn btn-sm btn-ghost" type="button" data-hz-mod="${esc(g.id)}">Retirer l'image de la bannière</button>`:'';
async function hzRetire(b){ const id=b.dataset.hzMod, g=gById(id), v=g&&banOf(g); if(!v) return; if(!b.dataset.sure){ b.dataset.sure=1; b.textContent='Confirmer : retirer l\'image'; return; }
  b.disabled=true; if(await DB.adminGroupBanner(id)){ delete BAN_IMG['g:'+id+':'+v.v]; g.ban={c:v.h}; if(dlg.open) dlg.close(); toast('Image retirée'); route(); } else { b.disabled=false; toast('L\'image n\'a pas pu être retirée. Réessaie.'); } }

/* ---- Les communautés mises en avant (niveau 3), tout en haut de la page Communautés ---- */
const hzUnes = () => HZ.ouvert?cmPool().map(g=>[g,hzTotal(hzListe(g))]).filter(x=>x[1]>=HZ_SEUILS[2]).sort((a,b)=>b[1]-a[1]||b[0].members.length-a[0].members.length).slice(0,6).map(x=>x[0]):[];
const hzUnesHTML = L => L.length?`<section class="hz-une" id="hz-une"${CM.cat||CM.q?' hidden':''}><h3 class="hz-une-t">${HZ_SVG}Mises en avant</h3><div class="hz-une-l">${L.map(g=>cmCard(g).replace('class="cm-card"','class="cm-card hz-c"')).join('')}</div></section>`:'';

/* ---- L'aperçu des modérateurs (page Modération), tant qu'Horizon n'est pas en vente ---- */
function hzApercu(){ const g=GROUPS.find(x=>gIn(x)&&!x.private); hzPanneau(null,g||{id:'exemple',name:'Ta communauté',game:'',desc:'',image:'',private:false,ageGroup:'adult',owner:'',mods:[],members:[myId()],invited:[],kicked:[]}); }
