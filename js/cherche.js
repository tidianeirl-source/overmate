/* Coopô — js/cherche.js
   « Chercher un mate » (#/chercher) : les cartes des joueurs se retournent une par une au-dessus du paquet, et la dernière est celle du meilleur mate.
   L'entrée de l'onglet Matchs (#/matchs, chEntree) : le paquet encore fermé et le bouton, rien d'autre.
   Les fichiers de js/ sont chargés l'un après l'autre par index.html, dans l'ordre de la liste qui s'y trouve.
   Ce sont des scripts classiques (pas des modules) : ce que chacun déclare est partagé avec tous les autres.

   Qui peut sortir du paquet : un vrai joueur de mon groupe d'âge (18 ans et plus, ou 13-17 ans), qui n'est pas déjà mon mate et sans demande en cours.
   Dans quel ordre : la compatibilité (compat, js/base.js) ; quand elle est voisine, un joueur dispo, en ligne ou venu aujourd'hui passe devant (chPlus).
   La liste des plus compatibles (#/matchs/liste, viewMatches dans js/pages.js) vient après : un petit bouton l'ouvre, dès qu'une première carte est sortie (chTous).
   Rien n'est enregistré : les joueurs déjà proposés sont retenus dans CH.vus, le temps de la visite.
   Styles : « Chercher un mate », dans le bloc coopo-coque d'index.html. */
const CH={ id:'', titre:'', vus:new Set(), neuf:false, tour:0, moi:'', de:null };   // id : la carte montrée · neuf : on vient d'appuyer sur le bouton · tour : la recherche en cours (une recherche quittée ne continue pas dans le vide) · de : d'où part le paquet, quand on vient de l'onglet
const CH_LISTE='#/matchs/liste';
NI.cartes=nIco('<rect x="9.3" y="4.1" width="10.6" height="15.2" rx="2.4" transform="rotate(9 14.6 11.7)"/><path d="M6.7 6.6 4.7 7.3a2 2 0 0 0-1.2 2.5l3 8.6a2 2 0 0 0 2.5 1.2"/>');
const CH_HEURE=nIco('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.3V12l3 2"/>');
NI.liste=nIco('<path d="M9.500 6.500H20M9.500 12H20M9.500 17.500H20"/><path d="M4.500 6.500v.010M4.500 12v.010M4.500 17.500v.010" stroke-width="3.200"/>',2.2);
const chBouton = (cls='ac') => S.me?`<a class="n-pil ${cls} ch-go" href="#/chercher" data-cherche>${NI.cartes}Chercher un mate</a>`:'';

/* ---- Le choix ---- */
const chPlus = p => dispoActive(p)?(S.me.games.includes(p.dispo.game)?10:6):isOnline(p)?5:Date.now()-(+p.lastSeen||0)<864e5?2:0;   // dispo pour un de mes jeux, dispo, en ligne : on peut jouer tout de suite
const chPool = () => ranked().filter(({p})=>!reqWith(p.id)&&canAsk(p)&&!crossAge(p)).sort((a,b)=>(b.c.pct+chPlus(b.p))-(a.c.pct+chPlus(a.p)));
const chPage = () => app.querySelector('.ch-page');
const chTous = (cls='ch-tous') => `<a class="${cls}" href="${CH_LISTE}">${NI.liste}Voir les plus compatibles</a>`;   // v89 — le petit bouton vers la liste
function chCompte(){ const moi=S.auth?S.auth.uid:'me'; if(CH.moi!==moi){ CH.moi=moi; CH.vus.clear(); CH.id=CH.titre=''; } }   // un autre compte s'est connecté : on ne garde rien du précédent
const chCalme = () => reduced()||!Element.prototype.animate;   // moins d'animations demandées, mode léger, très vieux navigateur : la carte s'affiche directement

/* ---- Les cartes ---- */
const CH_COUL=['#FF7A2F','#35B6FF','#FF5C93','#D4FF3F','#FFC93C','#2EDC8A'];
const chCoul = id => CH_COUL[[...String(id)].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7)%CH_COUL.length];   // un joueur garde toujours la même couleur
const chEl = h => { const t=document.createElement('template'); t.innerHTML=h.trim(); return t.content.firstElementChild; };
const CH_DOS='<div class="ch-dos"><i class="ch-motif"></i><i class="ch-marque"></i></div>';
const chPhoto = p => { const a=avatar(p,132); return `<span class="ch-ph">${a.startsWith('<img')?a.replace(' loading="lazy"',''):`<i>${esc(String(p.name||'?').slice(0,2).toUpperCase())}</i>`}</span>`; };
const chNom = p => `<b class="ch-nom">${esc(p.name)}</b>`;
const chAjuste = e => { const n=e.querySelector('.ch-nom'), r=n.clientWidth/n.scrollWidth; if(r<1) n.style.fontSize=`calc(var(--w) * ${(.118*r*.98).toFixed(4)})`; };   // un pseudo plus large que la carte rétrécit jusqu'à tenir
const chListe = (l,n) => `<span class="ch-l"><span>${esc(l.slice(0,n).join(', '))}</span>${l.length>n?`<em>+${l.length-n}</em>`:''}</span>`;
const chPetite = ({p,c},coul) => `<div class="ch-carte" aria-hidden="true" style="--c:${coul}"><div class="ch-tourne">${CH_DOS}<div class="ch-face"><i class="ch-filigrane"></i><span class="ch-val">${c.pct} %</span>${chPhoto(p)}${chNom(p)}<small class="ch-jeu">${esc(c.common.games[0]||p.games[0]||'')}</small><i class="ch-brille"></i></div></div></div>`;
function chGrande({p,c}){ const com=c.common.games.length>0, jeux=com?c.common.games:p.games, hc=c.common.hours.length>0, h=(hc?c.common.hours:p.hours).map(x=>L(HOURS,x));
  const etat=dispoActive(p)?`Dispo · ${esc(p.dispo.game)}`:isOnline(p)?'En ligne':'', ligne=(ic,t,v)=>`<span class="ch-info">${ic}<span><small>${t}</small>${v}</span></span>`;
  return `<div class="ch-carte ch-grande" style="--c:${chCoul(p.id)}"><div class="ch-tourne">${CH_DOS}<a class="ch-face" href="#/joueur/${p.id}" draggable="false" aria-label="Voir le profil de ${esc(p.name)}, ${c.pct} % compatible"><i class="ch-filigrane"></i>
    <span class="ch-tete"><span class="ch-val">${c.pct} %</span>${etat?`<span class="ch-etat"><i></i><span>${etat}</span></span>`:''}</span>${chPhoto(p)}${chNom(p)}
    <span class="ch-infos">${jeux.length?ligne(PLAY_SVG,com?(jeux.length>1?'Jeux en commun':'Jeu en commun'):'Joue à',chListe(jeux,2)):''}${h.length?ligne(CH_HEURE,hc?(h.length>1?'Horaires en commun':'Horaire en commun'):'Horaires',chListe(h,4)):''}</span><i class="ch-brille"></i></a></div></div>`; }
function chActions(p){ const q=reqWith(p.id), deux=`<div class="ch-deux"><a class="n-pil" href="#/joueur/${p.id}">Voir son profil</a><button class="n-pil" type="button" data-ch="encore">Chercher encore</button></div>${chTous()}`;
  return (!q ? (canAsk(p)?`<button class="n-pil ac" type="button" data-ch="demande">${NI.mateplus}Envoyer une demande de mate</button>`:'')
    : q.status==='accepted' ? `<a class="n-pil ac" href="#/messages/${p.id}">${NI.msg}Écrire à ton mate</a>`
    : q.from==='me' ? `<div class="ch-envoi">${NI.envoye}<span>Demande envoyée</span><button type="button" data-ch="annule">Annuler</button></div>`
    : `<button class="n-pil ac" type="button" data-ch="accepte">${NI.mateplus}Accepter sa demande</button>`)+deux; }

const CH_PAQUET=[3,2,1].map(n=>`<div class="ch-tas ch-t${n}" aria-hidden="true">${CH_DOS}</div>`).join('');
const chRien = () => `<div class="n-vide"><h3>Personne à te proposer pour l'instant</h3><p>Dès qu'un joueur compatible s'inscrit, sa carte sort ici. Invite tes amis : chacun peut devenir ton mate.</p><button class="btn btn-ac" type="button" data-ref-share>Inviter mes amis</button>${ranked().length?chTous('btn btn-ghost'):''}</div>`;
const chDate = haut => `<div class="wrap page n-page">${haut}<div class="n-corps"><div class="n-vide"><h3>Ajoute ta date de naissance</h3><p>Elle sert à te proposer les bons joueurs. Elle n'est jamais affichée.</p><a class="btn btn-ac" href="#/profil">Compléter mon profil</a></div></div></div>`;

/* ---- v89 — L'onglet Matchs ----
   On tombe sur le bouton, plus sur la liste : sinon, chercher un mate n'aurait pas de sens (demande d'Aki). Le paquet attend, ouvert en éventail ; un appui, sur le bouton ou sur les cartes, lance la recherche.
   La page ne montre aucun joueur : elle peut donc s'afficher avant que leurs fiches arrivent. */
function chEntree(){
  if(!S.me) return dataPending()?loadingView('Matchs'):needProfile('Matchs');
  const haut=nHaut('Matchs',{ret:false,act:`<a class="n-rond" href="#/recherche" aria-label="Chercher un joueur" title="Chercher un joueur">${NI.cherche}</a>`}), attend=dataPending();
  if(!S.me.dob){ app.innerHTML=chDate(haut); return; }
  chCompte(); CH.tour++; const rappel=profileNudge(), vu=CH.vus.size>0;   // vu : une carte est déjà sortie, le petit bouton vers la liste est là
  const h=`<div class="wrap page n-page n-large ch-entree${rappel?' avec':''}${vu?' vu':''}">${haut}<div class="n-corps">${attend||chPool().length?`${rappel}<div class="ch-seuil"><h2 class="ch-dit">Trouve ton prochain mate</h2><a class="ch-eventail" href="#/chercher" data-cherche tabindex="-1" aria-hidden="true" draggable="false">${CH_PAQUET}</a>
    <div class="ch-bas"><p>On compare vos jeux, vos horaires et votre niveau.</p>${chBouton()}${vu?chTous():''}</div></div>`:chRien()}</div></div>`;
  const pg=app.firstElementChild, meme=pg&&pg._h===h; if(!meme){ app.innerHTML=h; app.firstElementChild._h=h; }   // de nouvelles données, mais rien de changé ici : le paquet ne bouge pas
  app.firstElementChild.toggleAttribute('aria-busy',false); if(attend) app.firstElementChild.setAttribute('aria-busy','true');
  if(DB.live&&DB._loaded) DB.refreshPlayers().then(ch=>{ if(ch&&location.hash==='#/matchs') refreshAfterData(); }).catch(()=>{});
  onboarding();
}
// D'où part le paquet : la place de chaque carte de l'éventail au moment de l'appui. La recherche le reprend là, au lieu de le faire arriver du bas.
function chDepart(){ const t=app.querySelector('.ch-eventail'); if(!t||chCalme()) return null; const r=t.getBoundingClientRect();
  return { t:Date.now(), c:[...t.children].map(e=>{ const m=new DOMMatrix(getComputedStyle(e).transform); return { x:r.left+r.width/2+m.e, y:r.top+r.height/2+m.f, l:e.offsetWidth*Math.hypot(m.a,m.b), a:Math.atan2(m.b,m.a)*180/Math.PI }; }) }; }

/* ---- La page de la recherche ---- */
function viewCherche(){
  if(dataPending()) return loadingView('Chercher un mate');
  if(!S.me) return needProfile('Chercher un mate');
  if(!S.me.dob){ app.innerHTML=chDate(nHaut('Chercher un mate',{ret:'#/matchs'})); return; }
  chCompte();
  const p=!CH.neuf&&CH.id?visible().find(x=>x.id===CH.id):null; CH.neuf=false;   // on revient du profil de ce joueur : la même carte, sans tout recommencer
  app.innerHTML=`<div class="wrap page n-page n-large ch-page" data-etat="cherche">${nHaut('Chercher un mate',{ret:'#/matchs'})}<div class="n-corps ch-corps">
    <p class="ch-dit" role="status"></p><div class="ch-tapis">${CH_PAQUET}</div>
    <div class="ch-bas"><p class="ch-msg" aria-hidden="true"></p><div class="ch-act"></div></div></div></div>`;
  if(DB.live&&DB._loaded) DB.refreshPlayers().then(ch=>{ if(ch) chMaj(); }).catch(()=>{});
  if(p) chMontre({p,c:compat(S.me,p)},false); else chCherche(true);
}
// Personne à montrer : personne de compatible, ou toutes les cartes ont déjà été vues
function chVide(){ const pg=chPage(); if(!pg) return; CH.tour++; CH.id=''; pg.dataset.etat='vide';
  pg.querySelector('.ch-corps').innerHTML=CH.vus.size?`<div class="n-vide"><h3>Tu as vu toutes les cartes</h3><p>Reviens plus tard pour de nouveaux joueurs, ou revois les cartes depuis le début.</p><button class="btn btn-ac" type="button" data-ch="debut">Recommencer</button>${chTous('btn btn-ghost')}</div>`:chRien(); }
// Du nouveau (demande acceptée, joueur qui se connecte) : les boutons se mettent à jour, la carte reste en place
function chMaj(){ const pg=chPage(); if(!pg||pg.dataset.etat!=='trouve') return; const p=PLAYERS.find(x=>x.id===CH.id), act=pg.querySelector('.ch-act'); if(!p||!act) return;
  const h=chActions(p); if(act._h===h) return; const f=act.contains(document.activeElement); act.innerHTML=h; act._h=h; if(f) act.querySelector('a,button').focus({preventScroll:true}); }

/* ---- La recherche : le paquet arrive, les cartes se retournent de plus en plus vite, puis vient la bonne ---- */
const CH_DIT=['On compare vos jeux…','Vos horaires…','Votre niveau…','Votre style de jeu…','On y est presque…'];
const chTente = (tour,fn) => { if(CH.tour!==tour||!chPage()) return; try{ fn(); }catch(e){ console.error(e); CH.tour++; const pg=chPage(), g=pg.querySelector('.ch-grande'), m=chPool().find(x=>!CH.vus.has(x.p.id)); if(g&&pg.dataset.etat==='trouve') g.classList.add('pose'); else m?chMontre(m,false):chVide(); } };   // si le dessin casse, la carte s'affiche quand même
const chDans = (tour,ms,fn) => setTimeout(()=>chTente(tour,fn),ms);
const chBouge = (e,etapes,ms,o={}) => e.animate(etapes,{duration:ms,fill:'both',easing:'ease-out',...o});
// Les places de l'éventail, en part de la grande carte : [décalage, descente, angle, taille]. Il s'ouvre en grand sur ordinateur ; sur téléphone, ou à côté du texte (écran bas), il reste serré.
const chPlaces = pg => { const k=+getComputedStyle(pg).getPropertyValue('--k')||.66, large=pg.offsetWidth>700&&getComputedStyle(pg.querySelector('.ch-corps')).display!=='grid';
  return {k, sort:large?76:62, p1:large?[62,3,9,k*.94]:[34,3,12,k*.9], p2:large?[118,11,18,k*.88]:[57,11,23,k*.82]}; };
const chPose = ([x,y,a,k],c) => `translate(${x*c}%,${y}%) rotate(${a*c}deg) scale(${k})`;
function chCherche(longue){ const pg=chPage(); if(!pg) return; const tour=++CH.tour, tous=chPool(); let reste=tous.filter(x=>!CH.vus.has(x.p.id));
  if(!reste.length&&longue&&tous.length){ CH.vus.clear(); reste=tous; }   // nouvelle recherche alors que toutes les cartes sont passées : on repart de la meilleure
  if(!reste.length) return chVide();
  const bon=reste[0], tapis=pg.querySelector('.ch-tapis'), msg=pg.querySelector('.ch-msg'), dit=pg.querySelector('.ch-dit');
  if(chCalme()){ tapis.querySelectorAll('.ch-carte').forEach(e=>e.remove()); return chMontre(bon,false); }
  pg.dataset.etat='cherche'; dit.textContent=''; msg.textContent='On mélange les cartes…';
  // les cartes qui passent : quelques-uns des plus proches de moi, de la moins bonne à la meilleure, et jamais plus que celle qu'on va montrer
  const rythme=longue?[660,580,510,450,400]:[450,400], autres=tous.filter(x=>x!==bon&&x.c.pct<=bon.c.pct).slice(0,14).sort(()=>Math.random()-.5).slice(0,rythme.length).sort((a,b)=>a.c.pct-b.c.pct);
  const coul=CH_COUL.filter(x=>x!==chCoul(bon.p.id)), c0=Math.random()*coul.length|0, haut=autres.length?autres[autres.length-1].c.pct:0;   // la carte trouvée est la seule de sa couleur
  const P=chPlaces(pg), cotes={'-1':[],'1':[]};
  const range=(e,c,ms)=>{ const a=cotes[c]; if(a.length>1){ const v=a.shift(); chBouge(v,[{transform:chPose(P.p2,c)},{transform:chPose([P.p2[0]*2.1,P.p2[1]+14,34,P.p2[3]*.9],c),opacity:0}],ms*.9,{easing:'cubic-bezier(.5,0,.8,.5)'}).onfinish=()=>v.remove(); }
    if(a.length){ a[0].style.zIndex=2; chBouge(a[0],[{transform:chPose(P.p1,c)},{transform:chPose(P.p2,c)}],ms,{easing:'cubic-bezier(.3,.7,.2,1)'}); }
    a.push(e); chBouge(e,[{transform:`translate(0%,0%) rotate(0deg) scale(${P.k*1.06})`,easing:'cubic-bezier(.5,0,.7,.8)'},{transform:chPose([P.sort,-2,15,P.k*.98],c),offset:.5,easing:'cubic-bezier(.3,.3,.2,1)'},{transform:chPose(P.p1,c)}],ms);
    chDans(tour,ms*.48,()=>{ e.style.zIndex=4; }); };   // la carte sort sur le côté, puis se glisse sous le paquet
  const donne=(m,c,ms,i)=>{ const e=chEl(chPetite(m,coul[(c0+i)%coul.length])), t=e.querySelector('.ch-tourne'), d=Math.min(400,ms*.62); e.style.zIndex=12; tapis.appendChild(e); chAjuste(e);
    chBouge(e,[{transform:`translate(0%,0%) scale(${P.k})`},{transform:`translate(0%,-3%) scale(${P.k*1.1})`,offset:.5,easing:'ease-in-out'},{transform:`translate(0%,0%) scale(${P.k*1.06})`}],d);
    chBouge(t,[{transform:'rotateY(0deg)'},{transform:'rotateY(180deg)'}],d,{easing:'cubic-bezier(.4,0,.2,1.12)'});
    chBouge(e.querySelector('.ch-brille'),[{transform:'translateX(-160%) skewX(-18deg)'},{transform:'translateX(340%) skewX(-18deg)'}],d*1.2,{delay:d*.6});
    chDans(tour,ms*.8,()=>range(e,c,Math.min(430,ms*.72))); };
  const de=longue&&CH.de&&Date.now()-CH.de.t<900?CH.de.c:null; CH.de=null;   // v89 — on vient d'appuyer dans l'onglet Matchs : l'éventail se referme et glisse jusqu'ici
  const part=()=>{ let t=longue?500:240;
    if(longue) ['.ch-t3','.ch-t2','.ch-t1'].forEach((s,n)=>{ const e=tapis.querySelector(s), but=getComputedStyle(e).transform, d=de&&de[n], q=d&&tapis.getBoundingClientRect();
      chBouge(e,[{transform:d?`translate(${d.x-q.left-q.width/2}px,${d.y-q.top-q.height/2}px) rotate(${d.a}deg) scale(${d.l/e.offsetWidth})`:`translateY(130%) rotate(${[-16,13,-7][n]}deg) scale(${P.k})`},{transform:but}],470,d?{easing:'cubic-bezier(.3,.8,.25,1)'}:{delay:n*55,easing:'cubic-bezier(.2,1.15,.35,1)'}).onfinish=a=>a.target.cancel(); });
    autres.forEach((m,i)=>{ const ms=rythme[i]; chDans(tour,t,()=>{ msg.textContent=longue?CH_DIT[i]:'On cherche encore…'; donne(m,i%2?1:-1,ms,i); }); t+=ms; });
    chDans(tour,t+(autres.length?120:260),()=>{ const l=chPool().filter(x=>!CH.vus.has(x.p.id)), m=l.find(x=>x.c.pct>=haut)||l[0]; m?chMontre(m,true):chVide(); }); };   // on choisit au dernier moment : qui est en ligne a pu changer
  // le site vient de s'ouvrir sur cette page : on attend que l'écran d'ouverture soit parti
  const n0=Date.now(), attend=()=>document.documentElement.classList.contains('splash-on')&&Date.now()-n0<9000?chDans(tour,120,attend):part();
  if(de) Promise.resolve().then(()=>chTente(tour,attend)); else attend();   // depuis l'onglet : on attend que la page soit en place (sur téléphone, la colonne de gauche vient de partir) pour savoir d'où glisse le paquet
}
/* ---- La bonne carte : elle se retourne en grand, le reste du paquet s'ouvre derrière elle ---- */
function chMontre(m,anime){ const pg=chPage(); if(!pg||!m) return; const tour=++CH.tour, tapis=pg.querySelector('.ch-tapis'), act=pg.querySelector('.ch-act'), avant=[...tapis.querySelectorAll('.ch-carte')];
  if(CH.id!==m.p.id||!CH.titre){ CH.titre=CH.vus.size?'Un autre bon mate pour toi':!m.c.common.games.length?'Le plus proche de ton profil':`Ton meilleur mate ${dispoActive(m.p)?'dispo':isOnline(m.p)?'en ligne':'du moment'}`; CH.id=m.p.id; CH.vus.add(m.p.id); }
  const P=chPlaces(pg), e=chEl(chGrande(m)); tapis.appendChild(e); chAjuste(e); pg.dataset.etat='trouve'; pg.querySelector('.ch-msg').textContent=''; act._h=''; chMaj();
  const dit=pg.querySelector('.ch-dit'); dit.innerHTML=`${CH.titre}<span class="sr-only"> : ${esc(m.p.name)}, ${m.c.pct} % compatible</span>`;
  if(!anime||chCalme()){ avant.forEach(x=>x.remove()); e.classList.add('pose'); return; }
  avant.forEach(x=>{ const c=getComputedStyle(x).transform, g=c==='none'?1:Math.sign(new DOMMatrix(c).m41)||1; chBouge(x,[{transform:c==='none'?`scale(${P.k})`:c,opacity:1},{transform:chPose([P.p2[0]*2.3,20,42,P.k*.8],g),opacity:0}],380,{easing:'cubic-bezier(.5,0,.8,.6)'}).onfinish=()=>x.remove(); });
  const tourne=[chBouge(e,[{transform:`translate(0%,0%) scale(${P.k})`,easing:'cubic-bezier(.3,0,.3,1)'},{transform:`translate(0%,-4%) scale(${P.k*1.14})`,offset:.32,easing:'cubic-bezier(.4,0,.2,1)'},{transform:'translate(0%,-1.5%) scale(1.045)',offset:.78,easing:'ease-in-out'},{transform:'translate(0%,0%) scale(1)'}],860),
    chBouge(e.querySelector('.ch-tourne'),[{transform:'rotateY(0deg)'},{transform:'rotateY(0deg)',offset:.2,easing:'cubic-bezier(.45,0,.2,1)'},{transform:'rotateY(180deg)'}],760)];
  const b=e.querySelector('.ch-brille'); chBouge(b,[{transform:'translateX(-160%) skewX(-18deg)'},{transform:'translateX(340%) skewX(-18deg)'}],760,{delay:560}).onfinish=()=>b.remove();
  [dit,...act.children].forEach((x,i)=>chBouge(x,[{opacity:0,transform:`translateY(${i?14:-8}px)`},{opacity:1,transform:'translateY(0px)'}],320,{delay:430+i*60,easing:'cubic-bezier(.2,.8,.2,1)'}).onfinish=a=>a.target.cancel());
  chDans(tour,900,()=>{ tourne.forEach(a=>a.cancel()); e.classList.add('pose'); });   // une fois retournée, la carte redevient une carte simple : texte net, lien sûr
}
function chEncore(){ const pg=chPage(); if(!pg||pg.dataset.etat!=='trouve') return; const g=pg.querySelector('.ch-grande'); let clavier=false; try{ clavier=document.activeElement.matches('[data-ch="encore"]:focus-visible'); }catch(e){} pgTo(0);   // :focus-visible : inconnu avant iOS 15.4
  if(g&&!chCalme()){ g.style.zIndex=16; chBouge(g,[{transform:'translate(0%,0%) rotate(0deg) scale(1)'},{transform:'translate(-165%,10%) rotate(-24deg) scale(.86)'}],420,{easing:'cubic-bezier(.5,0,.75,.6)'}).onfinish=()=>g.remove(); }
  chCherche(false);
  if(clavier){ const n=CH.tour, suit=()=>{ const b=chPage()&&chPage().querySelector('[data-ch="encore"],[data-ch="debut"]'); if(b&&chPage().dataset.etat!=='cherche') b.focus({preventScroll:true}); else if(chPage()&&CH.tour-n<3) setTimeout(suit,150); }; suit(); } }   // au clavier, on garde sa place d'une carte à l'autre
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('[data-cherche],[data-ch]'); if(!b) return; if(b.hasAttribute('data-cherche')){ CH.neuf=true; CH.de=chDepart(); return; }   // le lien ouvre la page
  const p=PLAYERS.find(x=>x.id===CH.id), k=b.dataset.ch, etincelles=()=>{ const r=b.getBoundingClientRect(); burst(r.left+r.width/2,r.top+r.height/2); };
  if(k==='encore') chEncore();
  else if(k==='debut'){ CH.vus.clear(); CH.neuf=true; viewCherche(); }
  else if(k==='demande'&&p&&!reqWith(p.id)){ etincelles(); sendRequest(p); chMaj(); }
  else if(k==='annule'&&p){ removeRequest(p.id); toast('Demande annulée'); chMaj(); }
  else if(k==='accepte'&&p){ etincelles(); answerRequest(p.id,true); renderNotifBadge(); chMaj(); } });
