/* Coopô — js/accueil.js
   Là où l'on arrive. Téléphone : la liste de mes messages (#/messages, écrite dans js/messages.js). Ordinateur : la page « Mates » (#/mates), à droite de mes contacts.
   Ici : la page « Mates », et ce que les deux ont en commun (mes mates en ligne, « Je suis dispo », ce qui m'attend, des joueurs pour moi, le prochain tournoi, à la une).
   Les fichiers de js/ sont chargés l'un après l'autre par index.html, dans l'ordre de la liste qui s'y trouve.
   Ce sont des scripts classiques (pas des modules) : ce que chacun déclare est partagé avec tous les autres.

   v97 — l'ancien accueil, « le lobby », n'existe plus (Aki : « tomber direct sur la messagerie quand on rentre dans l'application »).
   Son adresse, #/accueil, mène à la page où l'on arrive : c'est celle des applis déjà installées, ne pas l'enlever.
   Rien n'est lu ni enregistré en plus dans Firebase. Styles : bloc coopo-accueil d'index.html (tous les noms commencent par lb-). */
const LB={ dem:new Set(), non:new Set(), doigt:0, bouge:0, maj:0 };
/* dem : les « Duo ? » envoyés d'ici (la carte reste, avec « Envoyée ») · non : les demandes refusées d'ici · doigt, bouge : un doigt est posé, quelque chose défile · maj : la minuterie */

/* ---- Les données ---- */
const lbOn = p => dispoActive(p)?2:isOnline(p)?1:0;   // 2 : dispo, 1 : en ligne, 0 : hors ligne
const lbEtat = p => { const r=lbOn(p), t=+p.lastSeen||0; return r===2?String(p.dispo.game||'Dispo'):r?(enJeu(p)?`Joue à ${enJeu(p)}`:'En ligne'):t&&Date.now()-t<30*864e5?shortAgo(t):'Hors ligne'; };
const lbMates = () => matesList().map(p=>({p,r:lbOn(p),at:(lastMsg(p.id)||{}).at||0})).sort((a,b)=>b.r-a.r||b.at-a.at).map(x=>x.p);   // dispo, puis en ligne, puis les derniers à qui j'ai parlé
// Des joueurs pour moi : pas encore mes mates, et de mon groupe d'âge seulement (comme « Chercher un mate »). Dispo ou en ligne : ils passent devant.
const lbPour = () => ranked().filter(({p})=>{ const q=reqWith(p.id); return (!q||(q.status==='pending'&&LB.dem.has(p.id)))&&!LB.non.has(p.id)&&canAsk(p)&&!crossAge(p); }).map(({p,c})=>({p,n:c.pct+[0,12,28][lbOn(p)]})).sort((a,b)=>b.n-a.n).map(x=>x.p);
const lbTournoi = () => { try{ return tournoisAll().find(x=>x.status==='open'&&x.date>Date.now()&&tournoiOpenTo(x)); }catch(e){ return null; } };
// Ce qui m'attend : les demandes, une aile à garder ce soir, les invitations. Les messages non lus n'y sont pas : ils sont dans la liste, et chaque groupe a sa marque dans la colonne.
function lbAttend(){ const L=[];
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

/* ---- Les morceaux, communs aux deux pages ---- */
const lbPhoto = (p,s) => `<span class="n-ph">${avatar(p,s)}${lbOn(p)?'<i></i>':''}</span>`;
const lbTitre = (t,lien='') => `<div class="n-t"><span>${t}</span>${lien}</div>`;
const lbPlace = l => Math.max(2,Math.floor((PAN.clientWidth-36)/(l+12)));   // ordinateur : combien de cases de cette largeur tiennent sur une ligne de la page
// « Je suis dispo » : le bouton (ordinateur ; sur téléphone, c'est ma photo), ou jusqu'à quand je le suis
function lbDispo(bouton){ if(!dispoActive(S.me)) return bouton?`<button class="lb-go" type="button" id="dispo-go">${NI.eclair}Je suis dispo</button>`:'';
  return `<div class="lb-go on" role="status"><span class="dot-live"></span><div><b>Tu es dispo · ${esc(S.me.dispo.game)}</b><small>Jusqu'à ${fmtUntil(S.me.dispo.until)}</small></div><button type="button" id="dispo-stop">Arrêter</button></div>`; }
// Téléphone, en haut de mes messages : moi (un appui, et je suis dispo), mes mates en ligne, quelques autres s'ils sont peu, et « Inviter »
function lbRang(){ const on=dispoActive(S.me), M=lbMates(), n=M.filter(lbOn).length;
  return `<div class="n-bande lb-rang" data-bande="mates"><button class="lb-m moi${on?' on':''}" type="button" data-dispo-go aria-label="${on?'Tu es dispo : changer':'Dire que je suis dispo'}"><span class="n-ph">${avatar(publicMe(),56)}<i>${NI.eclair}</i></span><b>${on?'Dispo':'Dispo ?'}</b></button>`
    +M.slice(0,Math.max(n,6)).map(p=>`<a class="lb-m${lbOn(p)?'':' off'}" href="#/messages/${p.id}" aria-label="${esc(p.name)}, ${esc(lbEtat(p))}">${lbPhoto(p,56)}<b>${esc(p.name)}</b></a>`).join('')
    +`<button class="lb-m plus" type="button" data-ref-share><span class="n-ph">${NI.mateplus}</span><b>Inviter</b></button></div>`; }
function lbLigne(x){ const p=x.p, g=x.g, nom=`<b><span>${esc((p||g).name)}</span>${p?modBadge(p):''}</b>`;
  if(x.k==='demande') return `<div class="n-l n-d"><a class="n-lk" href="#/joueur/${p.id}">${lbPhoto(p,44)}<div>${nom}<small>Veut être ton mate</small></div></a><button class="n-rond" type="button" data-lb="non:${p.id}" aria-label="Refuser ${esc(p.name)}" title="Refuser">${NI.croix}</button><button class="n-rond lb-oui" type="button" data-lb="oui:${p.id}" aria-label="Accepter ${esc(p.name)}" title="Accepter">${NI.envoye}</button></div>`;
  if(x.k==='flamme') return `<a class="n-l neuf" href="#/messages/${p.id}">${lbPhoto(p,44)}<div>${nom}<small>Écris avant minuit</small></div><span class="lb-fl">⏳ ${x.f.count}</span></a>`;
  return `<div class="n-l n-d"><span class="n-lk">${gAvatar(g,44)}<div>${nom}<small>T'invite dans le groupe</small></div></span><button class="btn btn-sm btn-ac" type="button" data-gjoin="${esc(g.id)}">Rejoindre</button></div>`; }
// max : sur téléphone, les deux premières lignes seulement, pour que mes conversations restent en haut de l'écran
const lbBlocAttend = (W,max=99) => W.length?`<section class="lb-att">${lbTitre(`Ce qui t'attend – ${W.length}`,W.length>max?'<a href="#/notifications">Tout voir</a>':'')}<div class="n-lignes">${W.slice(0,max).map(lbLigne).join('')}</div></section>`:'';
// Une carte : une photo, un pseudo, un bouton. Un joueur pour moi : notre compatibilité et « Duo ? ». Un de mes mates (page Mates) : ce qu'il fait, et « Écrire ».
function lbCarte(p,mate){ const r=lbOn(p);
  return `<div class="lb-p${mate&&!r?' off':''}" data-cle="${p.id}"><a href="#/joueur/${p.id}"><span class="lb-ph">${avatar(p,96)}</span>${mate?(r===2?'<em class="vif">Dispo</em>':''):`<em>${compat(S.me,p).pct}<small>%</small></em>`}<span class="lb-pn${plqOn(p)}">${plq(p)}<b>${esc(p.name)}</b><small>${r?'<i></i>':''}<span>${esc(mate?lbEtat(p):r===2?p.dispo.game:(p.games||[])[0]||'')}</span></small></span></a>${mate?`<a class="lb-pa" href="#/messages/${p.id}" aria-label="Écrire à ${esc(p.name)}">Écrire</a>`:reqWith(p.id)?'<span class="lb-pa fait">Envoyée</span>':`<button class="lb-pa" type="button" data-lb="duo:${p.id}" aria-label="Duo avec ${esc(p.name)} ?">Duo ?</button>`}</div>`; }
function lbBlocPour(){ const P=lbPour().slice(0,navPhone()?8:lbPlace(140));
  return `<section class="lb-pour">${lbTitre('Des joueurs pour toi',P.length?`<a href="${CH_LISTE}">Tout voir</a>`:'')}${P.length?`<div class="n-bande" data-bande="joueurs">${P.map(p=>lbCarte(p)).join('')}</div>`:'<div class="n-bloc"><p>Pas de nouveau joueur pour l\'instant. Invite tes amis : chaque inscrit peut devenir ton mate.</p><button class="btn btn-sm btn-ac" type="button" data-ref-share>Inviter mes amis</button></div>'}</section>`; }
function lbConcours(t){ const d=new Date(t.date); return `<a class="lb-e" href="#/groupes/tournois"><span class="lb-ed"><strong>${d.getDate()}</strong>${esc(d.toLocaleDateString('fr-FR',{month:'short'}))}</span><span><small>Tournoi · ${esc(t.game)}</small><b>${esc(t.title)}</b><small>${(t.players||[]).length}/${+t.max||0} inscrits</small></span><i>${NI.coupe}</i></a>`; }
const lbBlocUne = () => `<section class="lb-une">${lbTitre('À la une')}<div class="n-bande" data-bande="une">${lbUne()}</div></section>`;
const lbBlocTournoi = () => { const t=lbTournoi(); return t?lbConcours(t):''; };
/* À la une : ce qui te sert d'abord, une annonce, les nouveautés, le parrainage, puis une astuce (une différente chaque jour).
   Une nouveauté disparaît toute seule après sa date. Pour en ajouter une : L.push({ t:titre, s:petite phrase, ic:dessin ou plq:plaque, a:attributs du lien ou du bouton }). */
function lbUne(){ const L=[], sk=S.skin, neuf=j=>Date.now()<Date.parse(j+'T23:59:59Z'); let nt=false; try{ nt='Notification' in window&&Notification.permission!=='denied'&&!(S.notifyOn&&Notification.permission==='granted'); }catch(e){}
  if(surWindows()&&neuf('2027-02-28')) L.push({ic:PCW_SVG,t:'Coopô a son appli pour PC',s:'Avec tes jeux et tes mates',a:'href="pc/"'});
  if(nt) L.push({ic:NI.cloche,t:'Active les notifications',s:'Même quand Coopô est fermée',a:'href="#/parametres/notifications"'});
  if(!Object.values(S.me.tags||{}).some(Boolean)) L.push({ic:NI.carte,t:'Ajoute tes pseudos en jeu',s:'Tes mates te retrouvent',a:'href="#/profil/modifier"'});
  annoncesAll().filter(a=>!isMine(a)).slice(0,1).forEach(a=>{ const p=PLAYERS.find(x=>x.id===a.by), n=+a.need||1; L.push({ic:NI.annonce,t:`${esc(p?p.name:a.byName||'Un joueur')} cherche ${n} joueur${n>1?'s':''}`,s:esc(a.game),a:'href="#/groupes/annonces"'}); });
  if(neuf('2027-01-31')&&!banOf(S.me)) L.push({ic:IMG_SVG,t:'Mets une bannière à ton profil',s:'12 dessins, 9 couleurs',a:'data-ban-choix'});
  if(neuf('2027-01-31')) L.push({plq:'lagune',t:'Les plaques changent de look',s:'De petits décors qui bougent',a:'href="#/boutique/plaques"'});
  if(refReady()) L.unshift({ic:NI.cadeau,t:'Choisis ton thème gratuit',s:'Ton ami a rejoint Coopô',a:'href="#/parametres/parrainage"'});
  else if(refAvailable()) L.push({ic:NI.cadeau,t:'Invite un ami',s:'Un thème au choix, une seule fois',a:'data-ref-share'});
  if(canCall()&&neuf('2027-01-31')) L.push({ic:NI.tel,t:"Appelle jusqu'à 4 mates",s:'Touche « Ajouter » en appel',a:'href="#/messages"'});
  if(neuf('2027-01-15')) L.push({ic:'<i class="lb-bw"></i>',t:sk==='defaut'?'Essaie le thème Sombre':sk==='sombre'?'Repasse en clair':'Coopô en noir et blanc',s:sk==='defaut'||sk==='sombre'?'Un appui pour changer':'Voir mes thèmes',a:sk==='defaut'?'data-use-skin="sombre"':sk==='sombre'?'data-use-skin="defaut"':'href="#/inventaire"'});
  L.push([{ic:NI.annonce,t:'Publie une annonce',s:'« Je cherche 2 joueurs ce soir »',a:'href="#/groupes/annonces"'},{ic:NI.membres,t:'Crée ton groupe',s:'Messages, vocaux et appels',a:'href="#/groupe"'},{ic:PIN_SVG,t:'Épingle tes mates préférés',s:'Garde le doigt sur un mate',a:'href="#/messages"'}][Math.floor(Date.now()/864e5)%3]);
  return L.slice(0,navPhone()?7:lbPlace(220)).map(x=>{ const b=x.a.startsWith('href')?'a':'button', P=x.plq?{plate:x.plq}:null; return `<${b}${b==='a'?'':' type="button"'} class="lb-u${P?plqOn(P):''}" ${x.a}>${P?plq(P):`<i class="lb-ui">${x.ic}</i>`}<span><b>${x.t}</b><small>${x.s}</small></span></${b}>`; }).join(''); }

/* ---- La page « Mates » (#/mates) : ordinateur seulement, à droite de mes contacts. Sur téléphone, tout ça est dans la liste des messages. ---- */
function viewMates(){ if(navPhone()){ navRemplace('#/messages'); return; } if(dataPending()) return loadingView('Mates'); if(!S.me) return needProfile('Mates');
  lbArrive(); lbDessine(); }
function lbPage(){ const M=lbMates(), n=M.filter(lbOn).length, L=(n?M.slice(0,n):M).slice(0,lbPlace(140)*(n?2:1));
  return `<header class="n-h"><div class="lb-h"><h1>Mates</h1><p>${n?`${n} en ligne`:M.length?'Personne en ligne pour le moment':'Ton premier mate est peut-être juste en dessous'}</p></div>${lbDispo(1)}<a class="n-rond" href="#/recherche" aria-label="Chercher un joueur" title="Chercher un joueur">${NI.cherche}</a></header>
    <div class="n-corps">${lbBlocAttend(lbAttend())}${M.length?`<section class="lb-mates">${lbTitre(n?`En ligne – ${n}`:'Tes mates')}<div class="n-bande" data-bande="mates">${L.map(p=>lbCarte(p,1)).join('')}</div></section>`:''}${lbBlocPour()}${lbBlocTournoi()}${lbBlocUne()}</div>`; }

/* ---- Dessiner, et suivre en direct ---- */
// On arrive (pas en revenant en arrière) : les « Envoyée » d'avant s'en vont, et les joueurs et mes groupes sont relus s'ils datent
function lbArrive(){ if(!document.querySelector('.home')&&!FIL.recul) LB.dem.clear(); if(!DB.live||!DB._loaded||NAVX.prev===location.hash) return;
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
  non:id=>{ LB.non.add(id); answerRequest(id,false); lbDessine(); dmSideMaj(); },
  duo:id=>{ const p=PLAYERS.find(x=>x.id===id); if(!p||!canAsk(p)||reqWith(id)) return; LB.dem.add(id); sendRequest(p); lbDessine(); }
};
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('.home [data-lb]'); if(!b) return; const [quoi,id]=b.dataset.lb.split(':'); LB_FAIT[quoi](id); });
['touchstart','mousedown'].forEach(n=>document.addEventListener(n,e=>{ if(e.target.closest&&e.target.closest('.home,#dm-side')) LB.doigt=Date.now(); },{passive:true}));   // « touch » et pas « pointer » : le navigateur annule celui-ci dès que ça défile, même si le doigt reste posé
['touchend','touchcancel','mouseup'].forEach(n=>addEventListener(n,()=>{ if(LB.doigt){ LB.doigt=0; LB.bouge=Date.now(); } },{passive:true}));
document.addEventListener('scroll',()=>{ LB.bouge=Date.now(); },{capture:true,passive:true});
addEventListener('resize',()=>{ if(!navPhone()) lbMaj(200); });   // la fenêtre change de taille : le nombre de cartes sur une ligne aussi
