/* Coopô — js/accueil.js
   Là où l'on arrive. Téléphone : la liste de mes messages (#/messages, écrite dans js/messages.js). Ordinateur : la page « Mates » (#/mates), à droite de mes contacts.
   Ici : la page « Mates », et ce que les deux ont en commun (mes mates en ligne, « Je suis dispo », ce qui m'attend).
   Les fichiers de js/ sont chargés l'un après l'autre par index.html, dans l'ordre de la liste qui s'y trouve.
   Ce sont des scripts classiques (pas des modules) : ce que chacun déclare est partagé avec tous les autres.

   v97 — l'ancien accueil, « le lobby », n'existe plus (Aki : « tomber direct sur la messagerie quand on rentre dans l'application »).
   Son adresse, #/accueil, mène à la page où l'on arrive : c'est celle des applis déjà installées, ne pas l'enlever.
   v98 (téléphone), v99 (ordinateur) — plus de joueurs proposés, de tournoi ni de « À la une » (Aki : « Retire cette partie », « Retirer aussi sur PC ») : seulement mes mates. Le reste est dans Matchs, la fusée, mon profil et les réglages.
   Rien n'est lu ni enregistré en plus dans Firebase. Styles : bloc coopo-accueil d'index.html (tous les noms commencent par lb-). */
const LB={ doigt:0, bouge:0, maj:0 };   // doigt, bouge : un doigt est posé, quelque chose défile · maj : la minuterie

/* ---- Les données ---- */
const lbOn = p => dispoActive(p)?2:isOnline(p)?1:0;   // 2 : dispo, 1 : en ligne, 0 : hors ligne
const lbEtat = p => { const r=lbOn(p), t=+p.lastSeen||0; return r===2?String(p.dispo.game||'Dispo'):r?(enJeu(p)?`Joue à ${enJeu(p)}`:'En ligne'):t&&Date.now()-t<30*864e5?shortAgo(t):'Hors ligne'; };
const lbMates = () => matesList().map(p=>({p,r:lbOn(p),at:(lastMsg(p.id)||{}).at||0})).sort((a,b)=>b.r-a.r||b.at-a.at).map(x=>x.p);   // dispo, puis en ligne, puis les derniers à qui j'ai parlé
// Ce qui m'attend : un thème gratuit à choisir (parrainage), les demandes, une aile à garder ce soir, les invitations. Les messages non lus n'y sont pas : ils sont dans la liste, et chaque groupe a sa marque dans la colonne.
function lbAttend(){ const L=refReady()?[{k:'cadeau'}]:[];
  pendingReceived().sort((a,b)=>(+b.at||0)-(+a.at||0)).forEach(r=>{ const p=PLAYERS.find(x=>x.id===r.from); if(p) L.push({k:'demande',p}); });
  matesList().forEach(p=>{ const f=flameState(p.id); if(f&&f.warn&&!f.mine&&f.count>=FLAME_FROM&&!S.unread[p.id]) L.push({k:'flamme',p,f}); });
  gInvites().forEach(g=>L.push({k:'invit',g}));
  return L; }

/* ---- La couleur d'un joueur : huit couleurs unies, assez foncées pour du texte blanc, choisies d'après sa photo (jamais de violet) ---- */
const LB_FONDS=[[10,'354 74% 35%'],[38,'16 84% 34%'],[72,'33 98% 27%'],[108,'100 58% 25%'],[166,'152 85% 22%'],[202,'190 85% 25%'],[300,'216 74% 38%'],[346,'336 66% 36%'],[361,'354 74% 35%']];
const lbCouleur = p => p?LB_FONDS.find(f=>lbTeinte(p)<f[0])[1]:'0 0% 8%';   // les appels, dans l'appli Windows
const LB_T={};   // la teinte de chaque photo, lue une seule fois
function lbTeinte(p){ const src=p.avatar&&p.avatar.src; if(!src) return pTeinte(p);
  const k=src.length+src.slice(-48); if(LB_T[k]!=null) return LB_T[k]; LB_T[k]=pTeinte(p);
  const i=new Image(); i.onload=()=>{ try{ const c=document.createElement('canvas'); c.width=c.height=16; const x=c.getContext('2d'); x.drawImage(i,0,0,16,16);
    const h=teinteDe(x.getImageData(0,0,16,16).data); if(h==null) return; LB_T[k]=h; banTeintes(p,h); }catch(e){} }; i.src=src;
  return LB_T[k]; }

/* ---- Les morceaux ---- */
const lbPhoto = (p,s) => `<span class="n-ph">${avatar(p,s)}${lbOn(p)?'<i></i>':''}</span>`;
const lbTitre = (t,lien='') => `<div class="n-t"><span>${t}</span>${lien}</div>`;
// « Je suis dispo » : le bouton (ordinateur ; sur téléphone, c'est ma photo), ou jusqu'à quand je le suis
function lbDispo(bouton){ if(!dispoActive(S.me)) return bouton?`<button class="lb-go" type="button" id="dispo-go">${NI.eclair}Je suis dispo</button>`:'';
  return `<div class="lb-go on" role="status"><span class="dot-live"></span><div><b>Tu es dispo · ${esc(S.me.dispo.game)}</b><small>Jusqu'à ${fmtUntil(S.me.dispo.until)}</small></div><button type="button" id="dispo-stop">Arrêter</button></div>`; }
// Téléphone, en haut de mes messages : moi (un appui, et je suis dispo), mes mates en ligne, quelques autres s'ils sont peu, et « Inviter »
function lbRang(){ const on=dispoActive(S.me), M=lbMates(), n=M.filter(lbOn).length;
  return `<div class="n-bande lb-rang" data-bande="mates"><button class="lb-m moi${on?' on':''}" type="button" data-dispo-go aria-label="${on?'Tu es dispo : changer':'Dire que je suis dispo'}"><span class="n-ph">${avatar(publicMe(),56)}<i>${NI.eclair}</i></span><b>${on?'Dispo':'Dispo ?'}</b></button>`
    +M.slice(0,Math.max(n,6)).map(p=>`<a class="lb-m${lbOn(p)?'':' off'}" href="#/messages/${p.id}" aria-label="${esc(p.name)}, ${esc(lbEtat(p))}">${lbPhoto(p,56)}<b>${esc(p.name)}</b></a>`).join('')
    +`<button class="lb-m plus" type="button" data-ref-share><span class="n-ph">${NI.mateplus}</span><b>Inviter</b></button></div>`; }
function lbLigne(x){ if(x.k==='cadeau') return `<a class="n-l neuf" href="#/parametres/parrainage"><span class="n-ph lb-cad">${NI.cadeau}</span><div><b><span>Thème gratuit</span></b><small>Grâce à ton ami</small></div><span class="lb-fl">${NI.droite}</span></a>`;
  const p=x.p, g=x.g, nom=`<b><span>${esc((p||g).name)}</span>${p?modBadge(p):''}</b>`;
  if(x.k==='demande') return `<div class="n-l n-d"><a class="n-lk" href="#/joueur/${p.id}">${lbPhoto(p,44)}<div>${nom}<small>Veut être ton mate</small></div></a><button class="n-rond" type="button" data-lb="non:${p.id}" aria-label="Refuser ${esc(p.name)}" title="Refuser">${NI.croix}</button><button class="n-rond lb-oui" type="button" data-lb="oui:${p.id}" aria-label="Accepter ${esc(p.name)}" title="Accepter">${NI.envoye}</button></div>`;
  if(x.k==='flamme') return `<a class="n-l neuf" href="#/messages/${p.id}">${lbPhoto(p,44)}<div>${nom}<small>Écris avant minuit</small></div><span class="lb-fl">⏳ ${x.f.count}</span></a>`;
  return `<div class="n-l n-d"><span class="n-lk">${gAvatar(g,44)}<div>${nom}<small>T'invite dans le groupe</small></div></span><button class="btn btn-sm btn-ac" type="button" data-gjoin="${esc(g.id)}">Rejoindre</button></div>`; }
// max : sur téléphone, les deux premières lignes seulement, pour que mes conversations restent en haut de l'écran
const lbBlocAttend = (W,max=99) => W.length?`<section class="lb-att">${lbTitre(`Ce qui t'attend – ${W.length}`,W.length>max?'<a href="#/notifications">Tout voir</a>':'')}<div class="n-lignes">${W.slice(0,max).map(lbLigne).join('')}</div></section>`:'';
// Une carte de la page « Mates » : un de mes mates, ce qu'il fait, et « Écrire »
function lbCarte(p){ const r=lbOn(p);
  return `<div class="lb-p${r?'':' off'}" data-cle="${p.id}"><a href="#/joueur/${p.id}"><span class="lb-ph">${avatar(p,96)}</span>${r===2?'<em>Dispo</em>':''}<span class="lb-pn${plqOn(p)}">${plq(p)}<b>${esc(p.name)}</b><small>${r?'<i></i>':''}<span>${esc(lbEtat(p))}</span></small></span></a><a class="lb-pa" href="#/messages/${p.id}" aria-label="Écrire à ${esc(p.name)}">Écrire</a></div>`; }
const lbCartes = (k,t,L) => L.length?`<section class="lb-mates" data-cle="${k}">${lbTitre(`${t} – ${L.length}`)}<div class="n-bande">${L.map(lbCarte).join('')}</div></section>`:'';
// Pas encore de mate : la même chose sur téléphone (messages) et sur ordinateur (page « Mates »)
const lbVide = t => `<div class="n-vide"><h3>Pas encore de mate</h3><p>Envoie une demande à un joueur compatible. Dès qu'il accepte, ${t}.</p><a class="btn btn-ac" href="#/chercher" data-cherche>Chercher un mate</a><span class="n-mu">ou</span><a class="btn btn-ghost" href="#/groupes/communautes">Explorer les communautés</a></div>`;

/* ---- La page « Mates » (#/mates) : ordinateur seulement, à droite de mes contacts. Le téléphone n'en a que le haut, dans la liste des messages. ---- */
function viewMates(){ if(navPhone()){ navRemplace('#/messages'); return; } if(dataPending()) return loadingView('Mates'); if(!S.me) return needProfile('Mates');
  lbArrive(); lbDessine(); }
// Tous mes mates : ceux en ligne, puis les autres
function lbPage(){ const M=lbMates(), n=M.filter(lbOn).length;
  return `<header class="n-h"><div class="lb-h"><h1>Mates</h1>${M.length?`<p>${n?`${n} en ligne`:'Personne en ligne pour le moment'}</p>`:''}</div>${lbDispo(1)}<a class="n-rond" href="#/recherche" aria-label="Chercher un joueur" title="Chercher un joueur">${NI.cherche}</a></header>
    <div class="n-corps">${lbBlocAttend(lbAttend())}${lbCartes('ici','En ligne',M.slice(0,n))}${lbCartes('loin',n?'Hors ligne':'Tes mates',M.slice(n))}${M.length?'':lbVide('tu le retrouves ici')}</div>`; }

/* ---- Dessiner, et suivre en direct ---- */
// On arrive : les joueurs et mes groupes sont relus s'ils datent
function lbArrive(){ if(!DB.live||!DB._loaded||NAVX.prev===location.hash) return;
  DB.refreshPlayers().then(ch=>{ if(ch) lbMaj(0); }).catch(()=>{});
  const sig=gSig(); DB.loadMyGroups().then(ch=>{ if(!ch||gSig()===sig) return; renderNotifBadge(); railGroupsRefresh(); lbMaj(0); }).catch(()=>{}); }   // quelqu'un m'a peut-être ajouté à un groupe, ou invité
function lbDessine(){ const tel=navPhone(), h=tel?snPage():lbPage(), av=document.querySelector('.home');   // av : la page déjà affichée, ou celle qui attend sous une conversation
  if(av&&app.contains(av)&&av.classList.contains('dm-list-page')===tel) lbPose(av,h);
  else{ const bandes=av?[...av.querySelectorAll('[data-bande]')].map(b=>[b.dataset.bande,b.scrollLeft]):[];
    app.innerHTML=`<div class="wrap page n-page home${tel?' dm-list-page':''}">${h}</div>`; bandes.forEach(([k,g])=>{ const b=app.querySelector(`[data-bande="${k}"]`); if(b&&g) b.scrollLeft=g; }); }
  gInvWire(app,()=>lbMaj(0)); if(tel) snFiltre(); }
// La page devient la nouvelle, et ce qui n'a pas changé n'est pas touché : les photos ne clignotent pas, les rangées et le clavier restent où ils sont
const LB_VIDE=document.createElement('template').content;   // la nouvelle page se prépare ici : le navigateur n'y charge pas les photos une seconde fois
const lbCle = n => n.nodeType!==1?'#':n.tagName+(n.dataset.cle||n.dataset.lb||n.dataset.bande||n.getAttribute('href')||String(n.getAttribute('class')).split(' ')[0]);
function lbChange(a,b){ if(a.isEqualNode(b)) return; if(a.nodeType!==1){ a.nodeValue=b.nodeValue; return; }
  [...a.attributes].forEach(x=>{ if(!b.hasAttribute(x.name)) a.removeAttribute(x.name); }); [...b.attributes].forEach(x=>{ if(a.getAttribute(x.name)!==x.value) a.setAttribute(x.name,x.value); });
  const L=[...b.childNodes], C=L.map(lbCle); let x=a.firstChild; const ote=()=>{ const s=x.nextSibling; x.remove(); x=s; };
  L.forEach((n,i)=>{ while(x&&!C.includes(lbCle(x),i)) ote(); let y=x; while(y&&lbCle(y)!==C[i]) y=y.nextSibling;   // y : la même chose dans l'ancienne page. Elle reste, ou elle change de place.
    if(!y) a.insertBefore(n,x); else{ if(y===x) x=x.nextSibling; else a.insertBefore(y,x); lbChange(y,n); } });
  while(x) ote(); }
// el reçoit ce contenu. Ce qui avait le curseur du clavier le garde, même s'il change de place.
function lbPose(el,h){ const t=LB_VIDE.appendChild(el.cloneNode(false)), f=document.activeElement; t.innerHTML=h; lbChange(el,t); t.remove(); if(f!==document.activeElement&&el.contains(f)) f.focus({preventScroll:true}); }
/* De nouvelles données (message, demande, aile, joueur en ligne…) : la page où l'on arrive et la colonne des contacts se mettent à jour toutes seules, mais jamais sous un doigt ni pendant que ça défile */
const lbOccupe = () => (LB.doigt&&Date.now()-LB.doigt<8000)||Date.now()-LB.bouge<450;
function lbMaj(ms=150){ clearTimeout(LB.maj); const c=document.body.classList; if(!c.contains('is-home')&&!c.contains('a-cote')) return;
  LB.maj=setTimeout(()=>{ if(!S.me) return; if(lbOccupe()||navBusy()||dlg.open) return lbMaj(500); if(c.contains('is-home')&&app.querySelector('.home')) lbDessine(); dmSideMaj(); },ms); }

/* ---- Les gestes ---- */
const LB_FAIT={
  oui:id=>{ answerRequest(id,true); lbDessine(); dmSideMaj(); },
  non:id=>{ answerRequest(id,false); lbDessine(); dmSideMaj(); }
};
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('.home [data-lb]'); if(!b) return; const [quoi,id]=b.dataset.lb.split(':'); LB_FAIT[quoi](id); });
['touchstart','mousedown'].forEach(n=>document.addEventListener(n,e=>{ if(e.target.closest&&e.target.closest('.home,#dm-side')) LB.doigt=Date.now(); },{passive:true}));   // « touch » et pas « pointer » : le navigateur annule celui-ci dès que ça défile, même si le doigt reste posé
['touchend','touchcancel','mouseup'].forEach(n=>addEventListener(n,()=>{ if(LB.doigt){ LB.doigt=0; LB.bouge=Date.now(); } },{passive:true}));
document.addEventListener('scroll',()=>{ LB.bouge=Date.now(); },{capture:true,passive:true});
