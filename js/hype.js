/* Coopô — js/hype.js
   Hype : ce que les membres d'une communauté lui offrent, et ce qu'elle y gagne (sa bannière, une bannière animée, une mise en avant, des salons, un tag, des rôles en couleurs).
   Les fichiers de js/ sont chargés l'un après l'autre par index.html, dans l'ordre de la liste qui s'y trouve.
   Ce sont des scripts classiques (pas des modules) : ce que chacun déclare est partagé avec tous les autres. */

/* ---- Comment ça marche ----
   Une communauté = un groupe public. Un Hype coûte 500 F et compte 30 jours ; on l'offre à une communauté dont on est membre.
   groups/{id}.hype = { dernier jour : combien }, écrit par le serveur de paiement, et par lui seul (règles Firebase « v17 »). Le dernier jour compte encore.
   groups/{id}.ban  = la bannière choisie par le créateur, rangée comme celle d'un profil (js/bannieres.js). Son image est à part, dans groups/{id}/banner/image ; un GIF aussi, dans banner/anim.
   groups/{id}.plus = { tag:'LION', a:'vert', m:'bleu', un:'tag' } : le tag, la couleur du créateur et celle des modérateurs, et lequel des deux avantages marche quand il n'y a de Hype que pour un.
   profiles/{uid}.gtag = la communauté dont ce joueur porte le tag.
   Le niveau n'est écrit nulle part : il se calcule ici avec les Hype qui comptent aujourd'hui. Quand ils finissent, il redescend tout seul,
   et la bannière d'avant revient ; les choix du créateur restent gardés pour la prochaine fois. Coopô ne choisit jamais une bannière à sa place.
   PAS ENCORE EN VENTE : tant que HY.ouvert vaut false, groups/{id}.hype n'est même pas lu et les joueurs ne voient rien. Seuls les modérateurs ont un aperçu.
   Pour ouvrir : « Mettre Hype en vente », dans le README du serveur de paiement (la règle Firebase d'abord). */
const HY={ ouvert:false, vente:false, jours:30, max:10 };   // vente, jours et max viennent du serveur de paiement (payCatalogue)
const HY_SEUILS=[2,5,10];   // combien de Hype il faut pour les niveaux 1, 2 et 3
const HY_SALONS=[8,8,12,16];   // combien de salons, sans Hype puis aux niveaux 1, 2 et 3
const HY_UN=3;   // combien de Hype pour chacun des avantages à part : le tag, la couleur des rôles
// l'étincelle du logo, à plat (atelier/hype/cristal.py)
const HY_SVG='<svg class="hy-ic" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.40 2.98C16.18 3.16 15.50 3.72 14.89 4.24C11.35 7.23 8.91 7.79 4.44 6.68C3.06 6.34 2.73 6.31 2.52 6.56C2.33 6.82 2.44 7.01 3.61 8.26C6.84 11.77 7.43 13.87 6.53 18.90C6.07 21.49 6.23 21.58 8.25 19.87C11.99 16.66 13.94 16.15 18.94 17.14C21.44 17.65 21.67 17.45 20.36 16.07C16.52 12.08 15.84 9.78 16.88 4.60C17.23 2.88 17.08 2.42 16.40 2.98Z"/></svg>';

/* ---- Compter ---- */
const hyJour = () => Math.floor(Date.now()/864e5);
// les Hype qui comptent aujourd'hui : [[dernier jour, combien], …], en commençant par ceux qui finissent les premiers
const hyListe = g => { const m=HY.ouvert&&g&&g.hype&&typeof g.hype==='object'&&!Array.isArray(g.hype)?g.hype:{}, j=hyJour();
  return Object.entries(m).filter(([d,n])=>/^\d{1,6}$/.test(d)&&+d>=j&&Number.isInteger(n)&&n>0).map(([d,n])=>[+d,n]).sort((a,b)=>a[0]-b[0]); };
const hyTotal = L => L.reduce((a,x)=>a+x[1],0);
const hyNivDe = n => HY_SEUILS.filter(s=>n>=s).length;
const hyNiv = g => hyNivDe(hyTotal(hyListe(g)));
// le dernier jour où la communauté garde au moins « seuil » Hype, si personne n'en offre d'autres
function hyGarde(L,seuil){ let reste=hyTotal(L); for(const [d,n] of L){ reste-=n; if(reste<seuil) return d; } return hyJour(); }
const hyTient = (L,niv) => hyGarde(L,HY_SEUILS[niv-1]);
const hyDate = j => new Date(j*864e5).toLocaleDateString('fr-FR',{day:'numeric',month:'long',timeZone:'UTC'});
const hyMiens = g => ((S.owned&&S.owned.hype)||[]).filter(x=>x&&x.g===g.id&&+x.fin>=hyJour()).reduce((a,x)=>a+(+x.n||0),0);   // ceux que j'ai offerts et qui comptent encore

/* ---- Ce que la communauté montre partout ---- */
// Sa bannière (cmBanner, dans js/groupes.js, s'en sert partout)
function hyBan(g,niv){ const R={cl:'',h:cmHue(g),st:'',at:''}, b=niv>0?banOf(g):null; if(!b) return R;
  if(b.m){ R.cl=' image'; R.st=`;background-image:url(${banUrl(b.m)})`; return R; }
  if(b.v){ if(g.ageGroup==='minor') return R;   // comme la photo d'un groupe : pas d'image dans les groupes créés par un 13-17 ans
    const id='g:'+g.id, src=BAN_IMG[id+':'+b.v]; if(b.h>=0) R.h=b.h; if(src){ R.cl=' image'; R.st=`;background-image:url(${src})`; } else R.at=` data-ban="${esc(id)}" data-bv="${b.v}"`;
    if(b.a&&niv>1) R.at+=` data-anim="${esc(g.id)}" data-av="${b.v}"`;   // niveau 2 : elle bouge (banGuette, js/bannieres.js)
    banVoir(); return R; }
  if(b.c<0) R.cl=' noir'; else R.h=b.c; return R; }
// L'étincelle, à côté de son nom, dès le niveau 1
const hyEtin = (g,niv=hyNiv(g)) => niv?`<i class="hy-et" role="img" aria-label="Communauté au niveau ${niv}" title="Niveau ${niv}">${HY_SVG}</i>`:'';
// Combien de salons elle peut avoir (js/groupes.js)
const hySalons = g => HY_SALONS[hyNiv(g)];

/* ---- Les avantages à part : trois Hype chacun ----
   De 3 à 5 Hype, un seul marche : celui que le créateur a choisi (plus.un), sinon celui qu'il a rempli. Dès 6, les deux. Ces Hype comptent aussi pour les niveaux. */
const HY_COULS={ or:'Or', orange:'Orange', rouge:'Rouge', rose:'Rose', vert:'Vert', turquoise:'Turquoise', bleu:'Bleu', gris:'Gris' };   // les couleurs des rôles ; chacune a une teinte claire et une sombre (--hr-…, bloc coopo-hype)
const HY_TAG=/^[A-Z0-9]{2,4}$/;
// des tags qu'on ne laisse pas écrire (insultes, haine, sexe). La modération peut retirer les autres.
const HY_NON=/^(CONS?|CULS?|PDS?|FDP|TDC|PUTE|BITE|ZOB|NTM|NIQ.?|TG|VIOL|SEXE?|PORN|XXX|ANAL|NAZI|SS|KKK|HH|88|1488|ISIS|N[I1]G[GA])$/;
const hyPlus = g => g&&g.plus&&typeof g.plus==='object'&&!Array.isArray(g.plus)?g.plus:{};
const hyCoul = c => typeof c==='string'&&Object.prototype.hasOwnProperty.call(HY_COULS,c)?c:'';
const hyTagDe = g => { const t=hyPlus(g).tag; return typeof t==='string'&&HY_TAG.test(t)&&!HY_NON.test(t)?t:''; };
const hyRempli = (g,k) => k==='tag'?!!hyTagDe(g):!!(hyCoul(hyPlus(g).a)||hyCoul(hyPlus(g).m));
const hyUn = g => { const u=hyPlus(g).un; return u==='tag'||u==='rc'?u:hyRempli(g,'tag')?'tag':hyRempli(g,'rc')?'rc':''; };
const hyPeut = g => Math.floor(hyTotal(hyListe(g))/HY_UN);   // combien de ces avantages elle peut avoir
const hyAvec = (g,k) => { const n=hyPeut(g); return n>1||n===1&&hyUn(g)===k; };   // k : 'tag' ou 'rc' (la couleur des rôles)
// La couleur des rôles : posée sur la page du groupe, sa discussion et la liste de ses membres
const hyRoles = g => { if(!g||g.private||!hyAvec(g,'rc')) return ''; const p=hyPlus(g), a=hyCoul(p.a), m=hyCoul(p.m); return a||m?` style="${a?`--role-admin:var(--hr-${a});`:''}${m?`--role-mod:var(--hr-${m});`:''}"`:''; };
// Le tag d'un joueur, à côté de son pseudo (modBadge, js/navigation.js) : il l'a choisi, il est toujours membre, et la communauté l'a toujours
const hyTag = p => { if(!HY.ouvert||!p||typeof p.gtag!=='string'||!p.gtag) return ''; const g=gById(p.gtag); if(!g||g.private||!g.members.includes(p.id==='me'?myId():p.id)||!hyAvec(g,'tag')) return ''; return hyPuce(g); };
const hyPuce = g => { const t=hyTagDe(g); return t?`<i class="hy-tg" title="${esc(g.name)}">${HY_SVG}${t}</i>`:''; };

/* ---- La ligne « Hype » sur la page de la communauté : ses membres la voient, et elle ouvre la page Hype ---- */
const hyVoit = g => gIn(g)&&!g.private&&(HY.ouvert?HY.vente||hyTotal(hyListe(g))>0:isAdmin());
function hyLigne(g){ if(!hyVoit(g)) return ''; const L=hyListe(g), t=hyTotal(L), niv=hyNivDe(t);
  const s=!HY.ouvert?'Aperçu : pas encore en vente':niv===3?`Jusqu'au ${hyDate(hyTient(L,3))}`:t?`Encore ${HY_SEUILS[niv]-t} pour le niveau\u00a0${niv+1}`:'Fais monter ta communauté';
  return `<a class="hy-l" href="#/hype/${encodeURIComponent(g.id)}" data-hy><i class="hy-r">${HY_SVG}</i><span><b>Hype${niv?` · niveau ${niv}`:''}</b><small>${s}</small></span>${NI.droite}</a>`; }
const hyZone = g => `<div class="hy-z" data-hy-z="${esc(g.id)}">${hyLigne(g)}</div>`;
// le serveur a répondu (en vente ou non), ou les Hype ont changé : la ligne et la page se mettent à jour toutes seules. Pareil : on n'y touche pas (un doigt est peut-être dessus).
const hyPose = (el,html) => { const t=document.createElement('template'); t.innerHTML=html; if(t.innerHTML!==el.innerHTML) el.innerHTML=t.innerHTML; };
function hyMaj(){ document.querySelectorAll('[data-hy-z]').forEach(z=>{ const g=gById(z.dataset.hyZ); hyPose(z,g?hyLigne(g):''); }); hyPageMaj(); }
const hyDemande = g => { if(HY.ouvert&&gIn(g)&&!g.private) payInit(); };   // est-ce en vente ? (une question au serveur par visite, et seulement dans une communauté)

/* ---- La page Hype d'une communauté : #/hype/{id} ----
   En haut, des cristaux taillés dans l'étincelle du logo ; puis ma communauté niveau par niveau, ce que chaque niveau donne, les avantages à part, et le tableau.
   Tant que Hype est fermé, seuls les modérateurs l'ouvrent. #/hype/exemple : la même page, pour un modérateur qui n'a pas de communauté. */
const HYP={ id:'', niv:3, im:null, rate:0 };   // la page ouverte : sa communauté, le niveau regardé, l'image essayée (elle reste sur l'appareil), et si elle n'a pas pu s'ouvrir
const hyDemo = () => ({id:'exemple',name:'Ta communauté',game:'',desc:'',image:'',private:false,ageGroup:'adult',owner:myId(),mods:[],members:[myId()],invited:[],kicked:[]});
const hyDe = id => id==='exemple'&&isAdmin()?hyDemo():gById(id);
const HY_I={ image:IMG_SVG, bouge:nIco('<rect x="3" y="4.5" width="18" height="15" rx="3"/><path d="M10.200 9v6l5-3z"/>'), haut:nIco('<path d="M5 4h14M12 20V9M7.500 13.200 12 8.700l4.500 4.500"/>'), tout:nIco('<path d="M3 12.800l4 4L15.500 8M12 16l.800.800L21.300 8"/>'),
  oui:nIco('<path d="M5 12.500l4.500 4.500L19 7.500"/>').replace('<svg','<svg class="hy-oui"').replace('aria-hidden="true"','role="img" aria-label="Oui"'), non:nIco('<path d="M7 7l10 10M17 7 7 17"/>').replace('<svg','<svg class="hy-non"').replace('aria-hidden="true"','role="img" aria-label="Non"') };
const hyK = (k,cl) => `<svg class="hy-k ${cl||''}" data-hy-k="${k}" aria-hidden="true"></svg>`;   // un cristal ; son dessin arrive juste après (hyTaille)
const hyLi = L => `<ul>${L.filter(Boolean).map(([i,t])=>`<li>${i}<span>${t}</span></li>`).join('')}</ul>`;
const hyVieux = g => g.ageGroup==='minor';   // créée par un 13-17 ans : pas d'image à elle, donc pas de bannière animée
function viewHype(id){ if(dataPending()) return loadingView('Communauté'); if(!HY.ouvert&&!isAdmin()){ navRemplace('#/accueil'); return; } if(!S.me) return needProfile('Communauté');
  const g=hyDe(id); if(!g||g.private||!gIn(g)){ navRemplace(id?'#/groupe/'+id:'#/groupes/communautes'); return; }
  if(HYP.id!==id){ hyOublie(); HYP.id=id; HYP.niv=3; } hyPolice();
  const petit=hyVieux(g), pas=(n,ico,li)=>`<article class="hy-nv" data-hy-pas="${n}"><div class="hy-fil"><i></i><u></u><span class="hy-nd">${ico}</span></div><div class="hy-nv-t"><h3>Niveau ${n}</h3><span class="hy-pl">${HY_SVG}${HY_SEUILS[n-1]} Hype</span></div><p class="hy-fin"></p>${hyLi(li)}</article>`;
  const li=(t,v,rc=2)=>`<tr><th scope="row">${t}</th>${v.map((x,i)=>`<td${i===rc?' class="rc"':''}>${x===1?HY_I.oui:x===0?HY_I.non:x}</td>`).join('')}</tr>`, tete=(t,n,c='')=>`<th scope="col"${c}>${t}<small>${n} Hype</small></th>`;
  app.innerHTML=`<div class="wrap page n-page hy-page" data-hy-page="${esc(id)}">
    <header class="hy-haut"><a class="n-rond hy-ferme" href="${id==='exemple'?'#/moderation':gHref(id)}" data-back aria-label="Fermer">${NI.croix}</a>
      ${['a','b','c','d','e','f'].map(k=>`<span class="hy-fl ${k}">${hyK(k)}</span>`).join('')}
      <div class="hy-in"><span class="hy-ph">${gAvatar(g,88)}</span><p class="hy-nom">${esc(g.name)}</p><p class="hy-cpt" id="hy-cpt"></p>
        <h1>Hype ta communauté et débloque des avantages pour tout le monde</h1>
        <button class="btn btn-ac hy-gros" type="button" data-hy-offrir>${HY_SVG}Offrir un Hype</button><p class="hy-petit" id="hy-prix"></p></div></header>
    <section class="hy-bloc hy-ap" aria-label="Ta communauté, niveau par niveau"><div class="hy-choix" role="group" aria-label="Voir un niveau">${['Sans Hype','Niveau 1','Niveau 2','Niveau 3'].map((t,i)=>`<button type="button" data-hy-niv="${i}">${t}</button>`).join('')}</div><div id="hy-ap"></div><p class="hy-leg" id="hy-leg" aria-live="polite"></p></section>
    <section class="hy-bloc hy-nivs" aria-label="Les trois niveaux">
      ${pas(1,hyK('a','s1'),[[HY_I.image,petit?'Une bannière, au choix du créateur : un dessin ou une couleur':'Une bannière, au choix du créateur'],[HY_SVG,"L'étincelle à côté de son nom"]])}
      ${pas(2,hyK('a','s2')+hyK('b','s3'),[[HY_I.tout,'Tout le niveau 1'],petit?null:[HY_I.bouge,'Une bannière animée, au choix du créateur'],[NI.diese,`${HY_SALONS[2]} salons au lieu de ${HY_SALONS[0]}`]])}
      ${pas(3,hyK('a','s4')+hyK('c','s5')+hyK('b','s6'),[[HY_I.tout,'Tout le niveau 2'],[HY_I.haut,'Mise en avant, tout en haut des Communautés'],[NI.diese,`${HY_SALONS[3]} salons`]])}</section>
    <section class="hy-bloc"><div class="hy-tit"><h2>D'autres avantages, un par un</h2><p>Trois Hype pour chacun, sans attendre un niveau.</p></div><div class="hy-plus" id="hy-plus"></div></section>
    <section class="hy-bloc hy-cmp"><div class="hy-tit"><h2>Compare les niveaux</h2></div>
      <table class="hy-tb"><thead><tr><th scope="col">Avantages</th>${tete('Sans',0)}${tete('Niveau 1',HY_SEUILS[0])}${tete('<span class="hy-cons">Conseillé</span><br>Niveau 2',HY_SEUILS[1],' class="rc"')}${tete('Niveau 3',HY_SEUILS[2])}</tr></thead><tbody>
        ${li('Bannière',['Une couleur','Au choix','Au choix','Au choix'])}${petit?'':li('Bannière animée',[0,0,1,1])}${li('Mise en avant',[0,0,0,1])}${li('Étincelle à côté du nom',[0,1,1,1])}${li('Salons',HY_SALONS.map(String))}</tbody></table>
      <p class="hy-note">Un Hype dure ${HY.jours} jours. Il reste à la communauté, même si tu la quittes.${petit?' Cette communauté a été créée par un 13-17 ans : elle ne peut pas avoir d\'image à elle.':''}</p></section>
    <div class="hy-barre"><span class="hy-ph">${gAvatar(g,40)}</span><p id="hy-barre"></p><button class="btn btn-ac" type="button" data-hy-offrir>${HY_SVG}Offrir un Hype</button></div></div>`;
  hyPageMaj(); hyMontre(); hyTaille(); hyBarre(); if(id==='exemple') return;
  hyDemande(g); [DB.loadGroups(),DB.fetchPlayers([g.owner,...g.mods])].forEach(x=>x.then(ch=>{ if(ch) hyPageMaj(); }).catch(()=>{})); }   // un autre membre vient peut-être d'en offrir
// la barre du bas n'arrive que quand on a dépassé le grand bouton : jamais deux fois le même à l'écran
function hyBarre(){ const b=app.querySelector('.hy-barre'), h=app.querySelector('.hy-gros'); if(!('IntersectionObserver' in window)) return; b.classList.add('attend');
  new IntersectionObserver(L=>{ const e=L[L.length-1]; b.classList.toggle('attend',e.isIntersecting||e.boundingClientRect.top>0); }).observe(h); }
// ce qui change avec les Hype, le prix, et les choix du créateur
function hyPageMaj(){ const pg=document.querySelector('.hy-page'), $=q=>pg.querySelector(q), g=pg&&hyDe(pg.dataset.hyPage); if(!g) return; const L=hyListe(g), t=hyTotal(L), niv=hyNivDe(t), mien=hyMiens(g), s=HY_SEUILS[niv];
  hyPose($('#hy-cpt'),`${HY_SVG}<span>${t} Hype${niv?` · niveau ${niv}`:''}${mien?`<small>dont ${mien} de toi</small>`:''}</span>`);
  hyPose($('#hy-prix'),HY.ouvert&&HY.vente?`${money(price('hype'))} le Hype, pour ${HY.jours} jours. ${HY.max===10?'Dix':HY.max} au plus à la fois.`:HY.ouvert?'Pas en vente en ce moment.':'Aperçu pour la modération : Hype n\'est pas encore en vente.');
  hyPose($('#hy-barre'),`<span>${esc(g.name)}</span><small>${s?`${t} Hype sur ${s}<span class="long"> pour le niveau ${niv+1}</span>`:`Niveau 3 jusqu'au ${hyDate(hyTient(L,3))}`}</small>`);
  pg.querySelectorAll('[data-hy-pas]').forEach(a=>{ const n=+a.dataset.hyPas, de=HY_SEUILS[n-2]||0, k=Math.max(0,Math.min(1,(t-de)/(HY_SEUILS[n-1]-de))); a.classList.toggle('fait',k===1); a.querySelector('u').style.transform=`scaleX(${k})`; hyPose(a.querySelector('.hy-fin'),niv>=n?`${NI.envoye}Jusqu'au ${hyDate(hyTient(L,n))}`:t>de?`Encore ${HY_SEUILS[n-1]-t} Hype`:''); });
  hyPose($('#hy-plus'),hyPlusHTML(g)); }

/* Ma communauté, telle qu'on la verrait à ce niveau. Une image ou un GIF s'essaie ici sans être envoyé ; le créateur qui a le niveau choisit la vraie bannière. */
function hyMontre(){ const ap=document.getElementById('hy-ap'), g=ap&&hyDe(HYP.id); if(!g) return; const n=HYP.niv, im=n?HYP.im:null, b=banOf(g), petit=hyVieux(g), sienne=n&&!im&&b&&!(petit&&b.v), chef=g.owner===myId()&&HYP.id!=='exemple', vrai=chef&&n&&hyNiv(g)>=Math.min(n,2), anim=n>1&&!petit;
  const imp=(cl,dedans,nom)=>`<label class="${cl} hy-imp"${nom?` title="${nom}"`:''}>${dedans}<input type="file" accept="image/*" data-hy-f aria-label="${nom||(anim?'Essayer avec mon GIF':'Essayer avec mon image')}"></label>`;
  const choisir=`<button class="btn" type="button" data-hy-ban>${IMG_SVG}Choisir la bannière</button>`;
  const place=petit?`<div class="hy-vide"><strong>Ta bannière ici</strong>${vrai?choisir:''}</div>`
    :`<div class="hy-vide"><strong>${anim?'Ta bannière animée ici':'Ta bannière ici'}</strong>${vrai?choisir:imp('btn',(anim?HY_I.bouge:HY_I.image)+(anim?'Essayer avec mon GIF':'Essayer avec mon image'))}</div>`;
  const outils=im?`<span class="hy-outils">${imp('n-rond',HY_I.image,'Changer ma bannière')}<button class="n-rond" type="button" data-hy-ote aria-label="Enlever ma bannière" title="Enlever">${NI.croix}</button></span>`:sienne&&(vrai||!petit)?`<span class="hy-outils">${vrai?`<button class="n-rond" type="button" data-hy-ban aria-label="Changer la bannière" title="Changer la bannière">${IMG_SVG}</button>`:imp('n-rond',HY_I.image,'Essayer une autre image')}</span>`:'';
  ap.innerHTML=`<div class="hy-co n${n}"><div class="hy-ban">${!n?cmBanner(g,0):sienne?cmBanner(g,n):im?`<div class="hy-mienne" role="img" aria-label="Ta bannière" style="background-image:url(${n>1?im.url:im.fixe})"></div>`:place}${outils}${n===3?`<span class="hy-tete">${HY_I.haut}Mise en avant</span>`:''}</div>
    <div class="hy-co-b"><span class="hy-ph">${gAvatar(g,92)}</span><div><h3>${esc(g.name)}${hyEtin(g,n)}</h3><p>${cmMeta(g)}</p></div><span class="btn btn-ac" aria-hidden="true">Rejoindre</span></div></div>`;
  document.getElementById('hy-leg').innerHTML=(HYP.rate?'Cette image ne s\'ouvre pas. Essaie avec une autre.':!n?'<b>Aujourd\'hui :</b> une couleur et son nom.':n===3?'<b>Niveau 3 :</b> elle passe tout en haut de la page Communautés.':im&&im.g?(n>1?'<b>Niveau 2 :</b> ton GIF bouge.':'<b>Niveau 1 :</b> ta bannière est là, mais ton GIF ne bouge pas encore.'):anim?'<b>Niveau 2 :</b> une bannière animée, au choix du créateur.':n>1?`<b>Niveau 2 :</b> ${HY_SALONS[2]} salons au lieu de ${HY_SALONS[0]}.`:'<b>Niveau 1 :</b> une bannière, au choix du créateur.')
    +(petit&&n&&!sienne?' Un dessin de Coopô ou une couleur : créée par un 13-17 ans, elle ne peut pas avoir d\'image à elle.':'');
  document.querySelectorAll('[data-hy-niv]').forEach(x=>x.setAttribute('aria-pressed',String(+x.dataset.hyNiv===n))); }
async function hyEssaie(f){ const id=HYP.id, x=await banLit(f,true); if(!document.querySelector('.hy-page')||HYP.id!==id){ if(x) URL.revokeObjectURL(x.url); return; } hyOublie(); HYP.id=id; if(x){ x.fixe=banImage(x)||x.url; HYP.im=x; } else HYP.rate=1; hyMontre(); }
function hyOublie(){ if(HYP.im) URL.revokeObjectURL(HYP.im.url); HYP.im=null; HYP.rate=0; }
addEventListener('hashchange',()=>{ if(HYP.id&&!location.hash.startsWith('#/hype/')){ hyOublie(); HYP.id=''; } });   // la page est quittée : l'image essayée ne reste pas en mémoire

// Les dessins des cristaux (hype/cristaux.svg) : lus une fois, quand la page s'ouvre. S'ils n'arrivent pas, la page est entière sans eux.
const PIERRES={};
function taillePierres(url,c){ const P=PIERRES[c]=PIERRES[c]||fetch(url).then(r=>r.ok?r.text():Promise.reject(r.status)).then(t=>new DOMParser().parseFromString(t,'image/svg+xml')).catch(()=>{ delete PIERRES[c]; });   // c : « hy » pour Hype, « hz » pour Horizon
  P.then(x=>{ if(x) document.querySelectorAll(`[data-${c}-k]:empty`).forEach(s=>{ const k=x.getElementById(c+'-'+s.getAttribute(`data-${c}-k`)); if(!k) return; s.setAttribute('viewBox',k.getAttribute('viewBox')); k.childNodes.forEach(n=>s.appendChild(document.importNode(n,true))); }); }); }
const hyTaille = () => taillePierres('hype/cristaux.svg?v=1','hy');
// Les lettres les plus épaisses du titre (Coopô ne charge d'habitude que 600 et 700). Le fichier est le même : seule sa description est demandée en plus.
function hyPolice(){ if(document.getElementById('hy-police')||!getComputedStyle(document.documentElement).getPropertyValue('--fd').includes('Outfit')) return; const l=document.createElement('link'); l.id='hy-police'; l.rel='stylesheet'; l.href='https://fonts.googleapis.com/css2?family=Outfit:wght@800;900&display=swap'; document.head.appendChild(l); }

/* ---- Offrir ---- */
function hyPhrase(L,n){ const t0=hyTotal(L), t=t0+n, a=hyNivDe(t0), b=hyNivDe(t), A=[...L,[hyJour()+HY.jours,n]].sort((x,y)=>x[0]-y[0]);
  if(b>a) return `Ta communauté passe au <b>niveau ${b}</b>, au moins jusqu'au ${hyDate(hyTient(A,b))}.`;
  if(b===3) return `Elle est déjà au niveau 3. Il tiendra au moins jusqu'au ${hyDate(hyTient(A,3))}.`;
  return `Il en manquera encore <b>${HY_SEUILS[b]-t}</b> pour le niveau\u00a0${b+1}. D'autres membres peuvent compléter.`; }
function hyOffrir(id){ const g=hyDe(id); if(!g) return; const L=hyListe(g), t=hyTotal(L), vend=HY.ouvert&&HY.vente&&id!=='exemple'; let n=1;
  feuille(`Offrir des Hype à ${esc(g.name)}`,`<div class="hy-jg" aria-hidden="true">${'<i></i>'.repeat(HY_SEUILS[2])}</div>
    <div class="hy-cb"><div><button class="n-rond" type="button" data-hy-n="-1" aria-label="Un de moins">−</button><output id="hy-n" aria-live="polite">1</output><button class="n-rond" type="button" data-hy-n="1" aria-label="Un de plus">+</button></div><p id="hy-ph" aria-live="polite"></p></div>
    <p class="hint hy-dit">Un Hype dure ${HY.jours} jours. Il reste à la communauté, même si tu la quittes.${hyVieux(g)?' Créée par un 13-17 ans, elle ne peut avoir ni image ni bannière animée.':''}</p>
    <div class="dlg-actions">${id!=='exemple'&&hzHypePret()?`<button class="btn btn-ac" type="button" data-hz-donne="${esc(g.id)}">Donner mon Hype du mois</button>`:''}${vend?'<button class="btn btn-ac" type="button" id="hy-go"></button>':`<button class="btn" type="button" disabled>${HY.ouvert?'Pas en vente en ce moment':'Pas encore en vente'}</button>`}</div>`,d=>{ const $=q=>d.querySelector(q);
      const compte=()=>{ d.querySelectorAll('.hy-jg i').forEach((x,i)=>{ x.className=(i<t?'on':i<t+n?'plus':'')+(HY_SEUILS.includes(i+1)?' pause':''); }); $('#hy-n').textContent=n; $('#hy-ph').innerHTML=hyPhrase(L,n); if(vend) $('#hy-go').textContent=`Offrir ${n} Hype · ${money(n*price('hype'))}`; $('[data-hy-n="-1"]').disabled=n<=1; $('[data-hy-n="1"]').disabled=n>=HY.max; };
      compte(); d.querySelectorAll('[data-hy-n]').forEach(b=>b.onclick=()=>{ n=Math.min(HY.max,Math.max(1,n+ +b.dataset.hyN)); compte(); }); $('#hy-go')?.addEventListener('click',()=>buy(`hype:${g.id}:${n}`)); },'hy-fe'); }

/* ---- Les deux avantages à part, sur la page Hype ---- */
const hyLettres = t => String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();   // en majuscules, sans accents
const hyInit = nom => { const m=hyLettres(nom).match(/[A-Z0-9]+/g)||[], t=(m.length>1?m.map(x=>x[0]).join(''):m[0]||'').slice(0,m.length>1?4:3); return HY_TAG.test(t)&&!HY_NON.test(t)?t:'GG'; };   // l'exemple de tag : les initiales de la communauté
function hyPlusHTML(g){ const n=hyPeut(g), t=hyTotal(hyListe(g)), p=hyPlus(g), chef=g.owner===myId(), un=hyUn(g), tag=hyTagDe(g), porte=S.me&&S.me.gtag===g.id;
  const o=gPlayer(g.owner), m=(g.mods||[]).map(gPlayer).find(Boolean), gars=(q,cl,nom,role)=>`<span class="${cl}">${q?avatar(q,38):`<i class="hy-qui">${NI.bouclier}</i>`}<b>${nom}</b><small>${role}</small></span>`;
  const act=(k,l)=>!n?`<p class="hy-reste">${t?`Encore ${HY_UN-t} Hype.`:''}</p>`:!chef?'':n===1&&un&&un!==k?`<button class="btn" type="button" data-hy-prend="${k}">Prendre celui-ci à la place</button>`:`<button class="btn" type="button" data-hy-regle="${k}">${l}</button>`;
  const tete=k=>`<span class="hy-pl">${hyAvec(g,k)&&hyRempli(g,k)?NI.envoye:HY_SVG}${HY_UN} Hype</span>`;
  return `<article class="hy-px"><div class="hy-vis" style="--role-admin:var(--hr-${hyCoul(p.a)||'vert'});--role-mod:var(--hr-${hyCoul(p.m)||'bleu'})" aria-hidden="true"><span class="hy-gars">${gars(o,'r-admin',esc(o?o.name:'Le créateur'),'Admin')}${gars(m,'r-mod',esc(m?m.name:'Tes modos'),'Modo')}</span></div><h3>Des rôles à tes couleurs</h3><p>Le créateur choisit la couleur de chaque rôle.</p>${tete('rc')}${act('rc','Choisir les couleurs')}</article>
    <article class="hy-px"><div class="hy-vis" aria-hidden="true"><span class="hy-gt un">${HY_SVG}${tag||hyInit(g.name)}</span><span class="hy-gt de">${HY_SVG}${tag||hyInit(g.name)}</span></div><h3>Le tag de ta communauté</h3><p>Tes membres peuvent le porter à côté de leur pseudo, partout sur Coopô.</p>${tete('tag')}${act('tag',tag?'Changer le tag':'Choisir le tag')}${hyAvec(g,'tag')&&tag?`<button class="btn${porte?'':' btn-ac'}" type="button" data-hy-porte="${porte?'':esc(g.id)}">${porte?'Ne plus porter le tag':`Porter le tag ${tag}`}</button>`:''}</article>`; }
async function hyGardePlus(g,plus,mot){ if(!await DB.setGroupPlus(g.id,plus)) return false; toast(mot); hyPageMaj(); return true; }
// le créateur règle le tag ou les couleurs
function hyRegle(k){ const g=gById(HYP.id); if(!g||g.owner!==myId()||!hyPeut(g)) return; const p=hyPlus(g), avec=x=>{ const r={...p,...x,un:hyPeut(g)>1&&p.un||k}; if(!hyRempli({plus:r},r.un)) delete r.un; Object.keys(r).forEach(c=>{ if(!r[c]) delete r[c]; }); return r; };
  if(k==='tag'){ feuille('Le tag de ta communauté',`<div class="hy-vis" aria-hidden="true"><b>${esc(S.me.name)}</b><i class="hy-tg" id="hy-tv"></i></div><div class="field"><label for="hy-ti">2 à 4 lettres ou chiffres</label><input type="text" id="hy-ti" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${hyTagDe(g)}" placeholder="${hyInit(g.name)}"></div><p class="hint">Tes membres le portent seulement s'ils le veulent. Un tag qui insulte est retiré par la modération.</p><p class="err" id="hy-te" role="alert"></p>
      <div class="dlg-actions">${hyTagDe(g)?'<button class="btn btn-ghost" type="button" id="hy-tx">Enlever le tag</button>':''}<button class="btn btn-ac" type="button" id="hy-tok">Enregistrer</button></div>`,d=>{ const $=q=>d.querySelector(q), i=$('#hy-ti'), ok=$('#hy-tok'), lit=()=>hyLettres(i.value).trim(), vu=()=>{ $('#hy-tv').innerHTML=HY_SVG+esc(lit()||hyInit(g.name)); }; i.oninput=()=>{ $('#hy-te').textContent=''; vu(); }; vu();
        const garde=async(tag,mot)=>{ ok.disabled=true; if(await hyGardePlus(g,avec({tag}),mot)) d.close(); else ok.disabled=false; };
        ok.onclick=()=>{ const v=lit(), non=!HY_TAG.test(v)?'Écris 2 à 4 lettres ou chiffres.':HY_NON.test(v)?'Ce tag n\'est pas possible. Choisis-en un autre.':''; if(non){ $('#hy-te').textContent=non; i.focus(); return; } garde(v,'Tag enregistré'); };
        $('#hy-tx')?.addEventListener('click',()=>garde('','Tag enlevé')); },'hy-re'); return; }
  let a=hyCoul(p.a), m=hyCoul(p.m); const rang=(r,t)=>`<h4>${t}</h4><div class="hy-pal" role="group" aria-label="${t}"><button type="button" class="hy-c0" data-hy-c="${r}:">Celle de Coopô</button>${Object.entries(HY_COULS).map(([c,nom])=>`<button type="button" data-hy-c="${r}:${c}" style="--c:var(--hr-${c})" aria-label="${nom}" title="${nom}"></button>`).join('')}</div>`, o=gPlayer(g.owner), mo=(g.mods||[]).map(gPlayer).find(Boolean);
  feuille('La couleur des rôles',`<div class="hy-vis" id="hy-rv"><span class="hy-gars"><span class="r-admin">${o?avatar(o,38):''}<b>${esc(o?o.name:'Le créateur')}</b><small>Admin</small></span><span class="r-mod">${mo?avatar(mo,38):`<i class="hy-qui">${NI.bouclier}</i>`}<b>${esc(mo?mo.name:'Tes modos')}</b><small>Modo</small></span></span></div>${rang('a','Le créateur')}${rang('m','Les modérateurs')}
    <div class="dlg-actions"><button class="btn btn-ghost" type="button" data-close>Annuler</button><button class="btn btn-ac" type="button" id="hy-rok">Enregistrer</button></div>`,d=>{ const ok=d.querySelector('#hy-rok');
      const vu=()=>{ d.querySelector('#hy-rv').setAttribute('style',(a?`--role-admin:var(--hr-${a});`:'')+(m?`--role-mod:var(--hr-${m})`:'')); d.querySelectorAll('[data-hy-c]').forEach(b=>{ const [r,c]=b.dataset.hyC.split(':'); b.setAttribute('aria-pressed',String((r==='a'?a:m)===c)); }); };
      d.querySelectorAll('[data-hy-c]').forEach(b=>b.onclick=()=>{ const [r,c]=b.dataset.hyC.split(':'); if(r==='a') a=c; else m=c; vu(); }); vu();
      ok.onclick=async()=>{ ok.disabled=true; if(await hyGardePlus(g,avec({a,m}),'Couleurs enregistrées')) d.close(); else ok.disabled=false; }; },'hy-re'); }
async function hyPorte(gid){ const avant=S.me.gtag||''; if(await DB.saveTag(gid)){ if(gid) S.me.gtag=gid; else delete S.me.gtag; if(S.auth) S.profiles[S.auth.uid]=S.me; save(); toast(gid?'Tu portes le tag':'Tag retiré de ton pseudo'); renderNav(''); } else { S.me.gtag=avant; toast('Ça n\'a pas marché. Vérifie ta connexion et réessaie.'); } hyPageMaj(); }

/* ---- Les boutons ---- */
document.addEventListener('click',async e=>{ const b=e.target.closest&&e.target.closest('[data-hy-offrir],[data-hy-niv],[data-hy-ote],[data-hy-ban],[data-hy-regle],[data-hy-prend],[data-hy-porte],[data-hy-mod]'); if(!b) return; const d=b.dataset;
  if('hyMod' in d) return hyRetire(b); if('hyOffrir' in d) return hyOffrir(HYP.id); if('hyBan' in d) return hyBanniere(HYP.id); if('hyRegle' in d) return hyRegle(d.hyRegle);
  if('hyNiv' in d){ HYP.niv=+d.hyNiv; HYP.rate=0; return hyMontre(); } if('hyOte' in d){ hyOublie(); return hyMontre(); }
  b.disabled=true; if('hyPorte' in d) await hyPorte(d.hyPorte); else { const g=gById(HYP.id); if(g) await hyGardePlus(g,{...hyPlus(g),un:d.hyPrend},'C\'est changé'); } b.disabled=false; });
document.addEventListener('change',e=>{ const i=e.target; if(!i.matches||!i.matches('[data-hy-f]')) return; const f=i.files&&i.files[0]; i.value=''; if(f) hyEssaie(f); });

/* ---- Le créateur choisit la bannière de sa communauté (dès le niveau 1) : la même feuille que « Ta bannière ». Un GIF est gardé dès le niveau 1, et bouge tout seul au niveau 2. ---- */
function hyBanniere(id){ const g=gById(id), niv=g?hyNiv(g):0; if(!g||g.owner!==myId()||!niv) return; const p=ban=>({id:'g:'+id,name:g.name,avatar:{hue:cmHue(g)},ban});
  setBan(()=>{ hyMaj(); if(location.hash.startsWith('#/hype/')) hyMontre(); else if(location.hash===gHref(id)) route(); },{ titre:'La bannière de ta communauté', ban:banOf(g), p, av:n=>gAvatar(g,n), auto:'La couleur de la communauté',
    gif:niv>1?'Ton GIF bougera, 4 secondes en boucle.':'Ton GIF bougera quand ta communauté sera au niveau 2.',
    image:()=>hyVieux(g)||myGroupNow()==='minor'?Promise.resolve(false):DB.canGroupBanner(id), garde:(n,src,anim)=>DB.saveGroupBanner(id,n,src,anim) }); }

// Modération : l'image d'une bannière se retire comme celle d'un profil (la couleur reste, le créateur peut en choisir une autre), et un tag aussi
const hyModere = g => { if(!HY.ouvert||!isAdmin()||g.owner===myId()) return ''; const b=(k,t)=>`<button class="btn btn-sm btn-ghost" type="button" data-hy-mod="${k}" data-id="${esc(g.id)}">${t}</button>`;
  return (hyNiv(g)&&(banOf(g)||{}).v?b('ban',"Retirer l'image de la bannière"):'')+(hyTagDe(g)?b('tag',`Retirer le tag ${hyTagDe(g)}`):''); };
async function hyRetire(b){ const tag=b.dataset.hyMod==='tag', id=b.dataset.id, g=gById(id), v=g&&banOf(g); if(!g||!tag&&!v) return; if(!b.dataset.sure){ b.dataset.sure=1; b.textContent=tag?'Confirmer : retirer le tag':'Confirmer : retirer l\'image'; return; }
  b.disabled=true; if(tag?await DB.adminGroupTag(id):await DB.adminGroupBanner(id)){ if(!tag){ delete BAN_IMG['g:'+id+':'+v.v]; delete BAN_PL[id+':'+v.v]; g.ban={c:v.h}; } if(dlg.open) dlg.close(); toast(tag?'Tag retiré':'Image retirée'); route(); } else { b.disabled=false; if(!tag) toast('L\'image n\'a pas pu être retirée. Réessaie.'); } }

/* ---- Les communautés mises en avant (niveau 3), tout en haut de la page Communautés ---- */
const hyUnes = () => HY.ouvert?cmPool().map(g=>[g,hyTotal(hyListe(g))]).filter(x=>x[1]>=HY_SEUILS[2]).sort((a,b)=>b[1]-a[1]||b[0].members.length-a[0].members.length).slice(0,6).map(x=>x[0]):[];
const hyUnesHTML = L => L.length?`<section class="hy-une" id="hy-une"${CM.cat||CM.q?' hidden':''}><h3 class="hy-une-t">${HY_SVG}Mises en avant</h3><div class="hy-une-l">${L.map(g=>cmCard(g).replace('class="cm-card"','class="cm-card hy-c"')).join('')}</div></section>`:'';

/* ---- L'aperçu des modérateurs (page Modération), tant que Hype n'est pas en vente ---- */
function hyApercu(){ const g=GROUPS.find(x=>gIn(x)&&!x.private); location.hash='#/hype/'+(g?encodeURIComponent(g.id):'exemple'); }
