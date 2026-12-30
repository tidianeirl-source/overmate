/* Coopô — js/messages.js
   Messages privés, « Vu » et « écrit… », historique des appels.
   Les fichiers de js/ sont chargés l'un après l'autre par index.html, dans l'ordre de la liste qui s'y trouve.
   Ce sont des scripts classiques (pas des modules) : ce que chacun déclare est partagé avec tous les autres. */
/* ---- Messages privés (entre mates uniquement) ---- */
// Dernier message connu d'une conversation : le dernier message chargé ou, s'il est plus récent, celui annoncé par une notification
function lastMsg(id){ const ca=clearedAt(id), m=(S.chats[id]||[]).filter(x=>!ca||(x.at||0)>ca).slice(-1)[0]||null, n=S.notifs.filter(x=>x.type==='message'&&x.from===id&&(!ca||(x.at||0)>ca)).sort((a,b)=>(b.at||0)-(a.at||0))[0];
  if(n&&(!m||(n.at||0)>(m.at||0))){ const t=sansVideo(n.text), i=t.indexOf(' : '); return {from:id,text:i>=0?t.slice(i+3):t,at:n.at||0}; }
  return m&&m.del ? {...m,text:MSG_DEL_TEXT} : m&&m.call ? {...m,text:callText(m.call)} : m; }
/* v68 — Une conversation dans la liste (téléphone) ou la colonne (ordinateur) : photo, pseudo, dernier message, heure. key = 'c:<joueur>', la conversation ouverte
   v74 — la plaque d'un mate ne se montre pas dans la liste : elle apparaît quand on ouvre sa conversation, sur sa ligne (ordinateur) et en haut de la conversation (partout) */
const mTri = () => { const at=p=>(lastMsg(p.id)||{}).at||0; return pinSort(matesList().sort((a,b)=>at(b)-at(a))); };   // le plus récent en haut, les mates épinglés d'abord
function mLigne(p,key){ const l=lastMsg(p.id), u=S.unread[p.id]||0, on=isOnline(p), f=flameState(p.id), fl=f&&f.count>=FLAME_FROM, cur=key==='c:'+p.id, mu=rowMuted('c',p.id), vu=l&&l.from==='me'&&seenOf(p.id)>=l.at;
  return `<a class="n-l n-m${u&&!mu?' neuf':''}${cur?plqOn(p,1):''}" href="#/messages/${p.id}"${cur?' aria-current="page"':''} data-f="${u?'unread ':''}${on?'online ':''}${fl?'flame':''}" data-n="${esc(String(p.name||'').toLowerCase())}">${cur?plq(p):''}<span class="n-ph">${avatar(p,44)}${on?'<i title="En ligne"></i>':''}</span><div><b><span>${esc(p.name)}</span>${modBadge(p)}${rowMarks('c',p.id)}${fl?`<em class="n-fl" title="${f.count} jours d'affilée">${f.warn?'⏳':AILE}${f.count}</em>`:''}</b><small>${l?`${l.from==='me'?`<span class="n-toi">${vu?NI.vu:NI.envoye}<span class="sr-only">${vu?'Vu':'Envoyé'} : </span></span>`:''}${esc(l.text)}`:esc(helloLine(p))}</small></div><span class="n-fin">${l?`<time>${shortAgo(l.at)}</time>`:''}${u?`<span class="n-pt">${u>99?'99+':u}</span>`:''}</span></a>`; }
/* v97 — Ordinateur : la colonne de mes contacts (#dm-side), à gauche de la page (Aki : « quand on clique sur le logo il y a les contacts, à droite l'abonnement Horizon »).
   Elle est à côté du panneau, pas dedans : elle reste en place quand la page change. cqPage() la montre sur les pages de CQ_COTE (js/coque.js). */
function dmSideInner(){ const R={inventaire:'boutique'}[document.body.dataset.route]||document.body.dataset.route, c=location.hash.match(/^#\/messages\/([^/?]+)/), key=c?'c:'+decodeURIComponent(c[1]):'', M=mTri(), nD=pendingReceived().length;
  const l=(r,ic,t,n)=>`<a class="ct-l" href="#/${r}"${R===r?' aria-current="page"':''}><i>${ic}</i><span>${t}</span>${n?`<b class="n-pt" aria-label="${n>1?`${n} demandes`:'1 demande'}">${n>9?'9+':n}</b>`:''}</a>`;
  return `${chBouton('')}<div class="ct-p">${l('mates',NI.membres,'Mates',nD)}${hzEntree()?l('horizon',HZ_SVG,'Horizon'):''}${l('boutique',NI.boutique,'Boutique')}</div>
    <header class="n-h"><h2>Messages</h2>${canCall()&&AUTH_LIVE?`<button class="n-rond" type="button" data-calls aria-label="Voir mes appels" title="Mes appels">${NI.tel}</button>`:''}</header>
    <div class="n-lignes">${dataPending()?'<i class="ct-sk"></i>'.repeat(6):M.length?M.map(p=>mLigne(p,key)).join(''):'<p class="n-mu n-rien">Pas encore de mates.</p>'}</div>`; }
function dmSideMaj(){ const el=document.getElementById('dm-side'); if(el&&S.me&&document.body.classList.contains('a-cote')) lbPose(el,dmSideInner()); }
const dmRefresh = () => { railGroupsRefresh(); dmSideMaj(); };
// La conversation ouverte est toujours visible dans la colonne
function dmFit(){ const on=document.querySelector('#dm-side .n-lignes [aria-current]'); if(on&&on.scrollIntoView) on.scrollIntoView({block:'nearest'}); }
// Téléphone : la conversation prend exactement la hauteur visible, même quand le clavier est ouvert.
// iPhone : en ouvrant le clavier, Safari pousse la page vers le haut (offsetTop). La conversation suit (--vvt), sinon son en-tête sort de l'écran.
// Seulement clavier ouvert (la partie visible perd plus de 100 px) : zoomer avec deux doigts, ou le petit décalage qu'iOS 26 oublie parfois après la fermeture du clavier, ne doit pas la déplacer.
(function(){ const vv=window.visualViewport; if(!vv) return; const pousse=()=>{ const cache=document.documentElement.clientHeight-vv.height; document.documentElement.style.setProperty('--vvt',(vv.scale<1.02&&cache>100?Math.max(0,Math.round(Math.min(vv.offsetTop,cache))):0)+'px'); }; const fit=()=>{ document.documentElement.style.setProperty('--vvh',Math.round(vv.height)+'px'); pousse(); const b=document.getElementById('chatbox'); if(b&&document.activeElement&&document.activeElement.id==='chatin') b.scrollTop=b.scrollHeight; }; vv.addEventListener('resize',fit); vv.addEventListener('scroll',pousse); fit(); })();
/* Liste des messages sur téléphone : les mates, le message le plus récent en haut (les mates épinglés d'abord).
   v68 — comme dans Root, les groupes ne sont plus dans cette liste : chacun a sa photo dans la colonne de gauche, et les invitations sont sur le « + ».
   (Sur ordinateur, les mêmes lignes sont dans la colonne des contacts : dmSideInner.)
   v97 — c'est la page où l'on arrive sur téléphone. Autour de la liste : mes mates en ligne et ce qui m'attend au-dessus ; des joueurs pour moi, le tournoi et « À la une » en dessous (js/accueil.js). */
const CHAT_SVG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/></svg>';
// v25 — petites marques après le nom dans les listes : épinglé, en sourdine
const rowMarks = (kind,id) => ((kind==='c'?isPinned(id):gPinned(id))?PIN_SVG+'<span class="sr-only">épinglé</span>':'')+(rowMuted(kind,id)?MUTE_IC+'<span class="sr-only">en sourdine</span>':'');
// v26 — une conversation sans message montre le jeu en commun (une raison d'écrire), sinon « Dis bonjour »
function helloLine(p){ const pg=playGame(p); if(pg) return `🎮 Joue à ${pg}`; const mine=(S.me&&S.me.games)||[], both=(p.games||[]).filter(g=>mine.includes(g)); return both.length?`🎮 ${both[0]}${both.length>1?` +${both.length-1}`:''} en commun`:'Dis bonjour 👋'; }
const shortAgo = t => ago(t).replace('il y a ','');
let SN_F='all', SN_Q='', SN_O=false;   // v20 — le filtre choisi (Tous, Non lus…), v97 — ce que je cherche, et si le champ est ouvert : gardés quand la liste se redessine et quand on revient d'une conversation
// v24 — bandeau de prudence entre un adulte et un 13-17 ans (conversations privées)
const SHIELD_SVG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6z"/><path d="M9.5 12l1.8 1.8L15 10"/></svg>';
const CHEV_SVG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
function snPage(){ const M=mTri(), nU=M.filter(p=>S.unread[p.id]&&!rowMuted('c',p.id)).length;
  const chip=(k,l,n)=>`<button type="button" class="n-f" data-snf="${k}" aria-pressed="${k===SN_F}">${l}${n?` <b>${n}</b>`:''}</button>`;
  return `${nHaut('Messages',{ret:false,cls:hzEntree()?'trois':'',act:`${hzEntree()?`<a class="n-rond hz-ac" href="#/horizon" aria-label="Horizon">${HZ_SVG}</a>`:''}${canCall()&&AUTH_LIVE?`<button class="n-rond" type="button" data-calls aria-label="Voir mes appels" title="Mes appels">${NI.tel}</button>`:''}${M.length?`<button class="n-rond" type="button" id="sn-find" aria-label="Chercher une conversation" aria-expanded="${SN_O}">${SN_O?NI.croix:NI.cherche}</button>`:''}`})}
    <div class="n-corps"><label class="n-filtre" id="sn-qw"${SN_O?'':' hidden'}><span class="sr-only">Chercher une conversation</span><input id="sn-q" type="search" placeholder="Chercher une conversation" autocomplete="off" value="${esc(SN_Q)}">${NI.cherche}</label>
    <div class="sn-haut"${SN_O?' hidden':''}>${notifBanHTML()}${lbRang()}${lbDispo()}${lbBlocAttend(lbAttend(),2)}${M.length?chBouton(''):''}</div>
    ${M.length?`<div class="n-filtres" role="group" aria-label="Filtrer les conversations">${chip('all','Tous')}${chip('unread','Non lus',nU)}${chip('online','En ligne')}${chip('flame',`${AILE}<span class="sr-only">Ailes</span>`)}</div><div class="n-lignes" id="sn-list">${M.map(p=>mLigne(p,'')).join('')}</div><p class="n-mu n-rien" id="sn-none" hidden>Aucune conversation ici.</p>${M.length>=3&&!pins().length?`<p class="n-mu n-astuce">Garde le doigt sur un mate pour l'épingler, le mettre en sourdine ou le bloquer.</p>`:''}`
      :`<div class="n-vide"><h3>Pas encore de mate</h3><p>Envoie une demande à un joueur compatible. Dès qu'il accepte, vous discutez ici.</p><a class="btn btn-ac" href="#/chercher" data-cherche>Chercher un mate</a><span class="n-mu">ou</span><a class="btn btn-ghost" href="#/groupes/communautes">Explorer les communautés</a></div>`}
    <div class="sn-bas"${SN_O||SN_F!=='all'?' hidden':''}>${lbBlocPour()}${lbBlocTournoi()}${lbBlocUne()}</div></div>`; }
// Le filtre et la recherche cachent les autres conversations (et, dans snPage, ce qui entoure la liste)
function snFiltre(){ const list=document.getElementById('sn-list'), t=SN_Q.trim().toLowerCase(); if(!list) return; let n=0;
  list.querySelectorAll('.n-m').forEach(r=>{ const ok=(SN_F==='all'||(' '+r.dataset.f+' ').includes(' '+SN_F+' '))&&(!t||r.dataset.n.includes(t)); r.hidden=!ok; if(ok) n++; }); document.getElementById('sn-none').hidden=n>0; }
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('.home [data-snf],#sn-find'); if(!b) return;
  if(b.dataset.snf){ SN_F=b.dataset.snf; lbDessine(); return; }
  SN_O=!SN_O; SN_Q=''; const q=document.getElementById('sn-q'); q.value=''; lbDessine(); if(SN_O){ pgTo(0); q.focus(); } });
document.addEventListener('input',e=>{ if(e.target.id==='sn-q'){ SN_Q=e.target.value; snFiltre(); } });
function viewMessages(id){
  if(!S.me) return dataPending()?loadingView('Messages'):needProfile('Messages');
  if(id) return dataPending()?loadingView('Messages'):viewChat(id);
  if(!navPhone()) return loadingView('Messages');   // ordinateur : dessinePage() mène à la page d'arrivée dès que mes données sont là
  if(!MSG_AREA.test(NAVX.prev||'')){ SN_F='all'; SN_Q=''; SN_O=false; }   // v20 — on arrive d'une autre page : tous les messages
  lbArrive(); lbDessine();   // v85 — sans attendre les groupes et les tournois : ils arrivent ensuite (lbMaj)
  // v15 — « Vu » dans la liste : pour les conversations où mon message est le dernier, on regarde si le mate l'a lu (12 au plus, une fois par minute)
  if(DB._loaded){ const need=mTri().filter(p=>{ const lm=lastMsg(p.id); return lm&&lm.from==='me'&&!(seenOf(p.id)>=lm.at); }).slice(0,12).map(p=>p.id); if(need.length) DB.peekSeen(need).then(ids=>{ if((ids||[]).length) lbMaj(0); }); }
}
// v83 — le haut d'une discussion, façon Root : la plaque du mate en est le fond, d'un bord à l'autre. Sur téléphone, son statut est sur son profil (un appui sur son pseudo) ; ici il reste pour les lecteurs d'écran.
function viewChat(id){ EDIT=null; chatMotif();
  const p=visible().find(x=>x.id===id);
  if(!p||!isMate(id)){ app.innerHTML=`<div class="wrap page"><div class="empty"><h3>Vous n'êtes pas encore mates</h3><p class="muted">Les messages s'ouvrent une fois la demande de mate acceptée.</p><a class="btn" href="#/messages">Retour aux messages</a></div></div>`; return; }
  S.unread[id]=0; { const seen=S.notifs.filter(n=>!n.read&&n.type==='message'&&n.from===id); seen.forEach(n=>n.read=true); DB.markRead(seen.map(n=>n.id)); } save(); renderNotifBadge();
  app.innerHTML=`<div class="dm-shell"><div class="wrap page chat-page"><div class="chat-head${plqOn(p,1)}">${plq(p)}${nRet('#/messages','back')}<a class="chat-who" href="#/joueur/${p.id}" title="Voir le profil"><span class="n-ph">${avatar(p,30)}${isOnline(p)?'<i></i>':''}</span><div><b><span>${esc(p.name)}</span>${modBadge(p)}<i class="n-chev">${NI.bas}</i></b><span class="muted">${dispoActive(p)?`Dispo · ${esc(p.dispo.game||'tous les jeux')}`:pStatus(p)?esc(pStatus(p)):isOnline(p)?'En ligne':esc(seenTxt(p)||'Hors ligne')}</span></div></a>${callBtns()}</div>
    <p class="flame-hint" id="flame-hint"></p>
    ${crossAge(p)?`<p class="age-safe" role="note">${SHIELD_SVG}<span>Ne partage jamais ton adresse, ton école ni ton numéro. Quelque chose te gêne&nbsp;? <button class="linkbtn" type="button" data-age-report>Signaler</button></span></p>`:''}
    <div class="chat-box" id="chatbox"></div>${typingHTML()}${qrHTML()}
    ${composerHTML('Message…',!minorP(p))}${cpanelHTML()}</div>${mateSide(p)}</div>`;
  app.querySelector('[data-age-report]')?.addEventListener('click',()=>reportDialog(p));   // v24 — bandeau de prudence : le même signalement que sur le profil
  // v11 — chaque envoi passe dans la file : un message par seconde au plus (règle Firebase), dans l'ordre, même avec plusieurs photos ou stickers d'affilée
  const here=()=>location.hash==='#/messages/'+id;
  const sendC=m=>{ const rp=takeReply('c',id); if(rp) m.reply=rp; return DB.queueSend(async()=>{ m.at=Date.now(); (S.chats[id]||(S.chats[id]=[])).push(m); save(); if(here()) renderChat(id);
    await DB.sendMessage(id,m); if(here()) renderChat(id); }); };
  // Stickers et emojis (stickers jamais avec un 13-17 ans)
  cpWire(st=>{ if(minorP(p)) return; sendC({from:'me',text:STICKER_TEXT,sticker:st}); },!minorP(p));
  renderChat(id);
  // Photos : réduites sur l'appareil, puis envoyées une par une comme des messages (jamais à un 13-17 ans)
  photoWire(ph=>{ if(minorP(p)) return; const pid=newId(); PHOTOS[pid]=ph.data; return sendC({from:'me',text:PHOTO_TEXT,photo:{id:pid,w:ph.w,h:ph.h}}); });
  document.querySelectorAll('[data-call]').forEach(b=>b.onclick=()=>startCall(id));
  // Message vocal : enregistré puis envoyé comme un message (2 minutes au plus)
  document.getElementById('micbtn')?.addEventListener('click',()=>recordVoice(v=>{ const vid=newId();
    VOICES[vid]=v.data; sendC({from:'me',text:VOICE_TEXT,voice:{id:vid,dur:v.dur,...(v.w?{w:v.w}:{})}}); }));
  // la zone de messages change de hauteur (contacts chargés, clavier, rotation) : on reste calé sur le dernier message
  try{ const cb=document.getElementById('chatbox'); if(cb&&'ResizeObserver' in window) new ResizeObserver(()=>{ cb.scrollTop=cb.scrollHeight; }).observe(cb); }catch(e){}
  document.getElementById('chatform').addEventListener('submit',e=>{ e.preventDefault(); const i=document.getElementById('chatin'), t=i.value.trim(); if(!t) return;
    if(S.me&&ageGroup(S.me)==='minor'&&hasPhone(t)){ toast('Pour ta sécurité, les numéros de téléphone ne peuvent pas être envoyés ici.'); return; }   // 13-17 ans : pas de numéro dans le chat
    if(minorP(p)&&hasPhone(t)){ toast('Pour la sécurité des 13-17 ans, les numéros de téléphone ne peuvent pas être envoyés ici.'); return; }   // ni de la part d'un adulte vers un 13-17 ans
    if(submitEdit(t)) return;   // c'était une modification
    i.value=''; DB._typ=null;
    sendC({from:'me',text:t});
    if(!AUTH_LIVE && Math.random()<.75) setTimeout(()=>{ const r={from:id,text:pick(CANNED),at:Date.now()}; (S.chats[id]||(S.chats[id]=[])).push(r);
      if(location.hash==='#/messages/'+id){ save(); renderChat(id); } else { S.unread[id]=(S.unread[id]||0)+1; notify({type:'message',from:id,text:`${p.name} : ${r.text}`}); } }, 2000+Math.random()*3000); });
  let lastId=null;
  DB.listenChat(id,()=>{ if(!here()) return; const lm=(S.chats[id]||[]).slice(-1)[0]; if(lm&&lm.from!=='me'&&lm.id!==lastId) typingClear(DB.toUid(id)); lastId=lm?lm.id:null; renderChat(id); });   // son message est arrivé : il n'écrit plus
  // v15 — « Vu » et « écrit… »
  document.getElementById('chatin').addEventListener('input',e=>{ if(EDIT) return; DB.typing('c',id,e.target.value.trim()?'w':''); });   // v26 — texte effacé : « écrit… » s'arrête tout de suite
  DB.listenMeta('c',id,chg=>{ if(!here()) return; const s=META.seen[DB.toUid(id)]||0; if(s>seenOf(id)){ (S.seenBy=S.seenBy||{})[id]=s; save(); }
    if(chg) renderChat(id); else seenMark('c',id); typingRender(); });
}
/* ---- v15 — « Vu » et « écrit… » ----
   Dans chaque conversation (chats/{paire}/meta/{moi}) et chaque groupe (groups/{id}/meta/{moi}), chacun tient à jour un petit document :
     { seen: l'heure du dernier message des autres que j'ai lu, t: 'w' (j'écris) | 'v' (j'enregistre un vocal) | '', tAt: l'heure du signal }
   « écrit… » : un signal toutes les 5 secondes au plus pendant qu'on écrit ; il s'efface tout seul 7 secondes après le dernier signal. */
const TYPING_MS=7000, TYPING_EVERY=5000;
let META=null, TYP_T=0;   // la conversation écoutée : { key, kind, id, seen:{uid:heure}, typ:{uid:{t,tAt,until}}, mine, ready }
const seenOf = id => (S.seenBy&&+S.seenBy[id])||0;   // jusqu'où ce mate a lu mes messages (gardé sur l'appareil pour la liste)
const typingHTML = () => '<div class="typing-wrap"><div class="typing" id="typing" role="status" aria-live="polite" hidden></div></div>';
const chatHere = () => { const m=location.hash.match(/^#\/(messages|groupe)\/([^/?]+)/); return m?[m[1]==='groupe'?'g':'c',decodeURIComponent(m[2])]:null; };
const typingSend = t => { const h=chatHere(); if(h) DB.typing(h[0],h[1],t); };
function typingClear(uid){ if(META&&META.typ[uid]){ delete META.typ[uid]; typingRender(); } }
function typingRender(){ const el=document.getElementById('typing'); if(!el) return; clearTimeout(TYP_T); const now=Date.now(); let txt='';
  if(META){ const g=META.kind==='g'?gById(META.id):null;
    Object.keys(META.typ).forEach(u=>{ if(META.typ[u].until<=now) delete META.typ[u]; });
    const on=Object.keys(META.typ).filter(u=>!S.blocked.includes(u)&&(!g||g.members.includes(u)));
    if(on.length){ const nm=u=>{ const p=META.kind==='g'?gPlayer(u):PLAYERS.find(x=>x.id===u); return p&&p.name?p.name:'Un mate'; }, voice=on.every(u=>META.typ[u].t==='v');
      txt = on.length===1 ? `${nm(on[0])} ${voice?'enregistre un vocal':'écrit'}` : on.length===2 ? `${nm(on[0])} et ${nm(on[1])} ${voice?'enregistrent un vocal':'écrivent'}` : `${on.length} personnes ${voice?'enregistrent un vocal':'écrivent'}`;
      TYP_T=setTimeout(typingRender,Math.max(300,Math.min(...on.map(u=>META.typ[u].until))-now+60)); } }
  if(el.dataset.t!==txt){ el.dataset.t=txt; el.hidden=!txt; el.innerHTML=txt?`<span class="ty-dots" aria-hidden="true"><i></i><i></i><i></i></span><span>${esc(txt)}…</span>`:''; } }
// J'ai lu : on note l'heure du dernier message des autres (une écriture seulement quand il y a du nouveau, et jamais quand la page est cachée)
function seenMark(kind,id){ const me=kind==='g'?myId():'me', msgs=kind==='g'?(GMSGS[id]||[]):(S.chats[id]||[]); let at=0; msgs.forEach(m=>{ if(m.from!==me&&m.at>at) at=m.at; }); if(at) DB.markSeen(kind,id,at); }
document.addEventListener('visibilitychange',()=>{ if(document.hidden){ typingSend(''); return; } const h=chatHere(); if(h) seenMark(h[0],h[1]);
  if(CALL&&CALL.mix) sndCtx(); });   // appel à plusieurs : au retour sur Coopô, le mélange des voix reprend s'il s'était mis en veille
/* ---- v16 — Historique des appels ----
   1) Dans la conversation : à la fin d'un appel, celui qui a appelé laisse une ligne (un message avec call = { k: 'audio', s: résultat, d: durée en secondes }).
      Les deux mates la voient, sur tous leurs appareils : « Appel vocal · 3 min 12 s », « Appel manqué »…
   2) Dans Messages, le bouton téléphone ouvre la liste des derniers appels passés, reçus et manqués (gardée sur cet appareil, 60 au plus).
   v83 — les appels vidéo n'existent plus. Les anciennes lignes (k: 'video') restent dans la base, sans rien changer : elles s'affichent « Appel ». */
const CALL_ST=['ok','missed','refused','busy','fail'], CALL_LOG_MAX=60;
const callDur = d => d>=3600 ? `${Math.floor(d/3600)} h ${Math.floor(d%3600/60)} min` : d>=60 ? `${Math.floor(d/60)} min ${String(d%60).padStart(2,'0')} s` : `${d} s`;
// ce que dit une ligne d'appel : mine = c'est moi qui ai appelé
const callWord = (c,mine) => c.s==='ok' ? callDur(c.d) : c.s==='refused' ? (mine?'Refusé':'Tu as refusé') : c.s==='busy' ? (mine?'Déjà en appel':'Manqué (tu étais en appel)') : c.s==='fail' ? 'Connexion impossible' : (mine?'Pas de réponse':'Manqué');
const callBad = (c,mine) => c.s==='fail' || (!mine && (c.s==='missed'||c.s==='busy'));
function callLineHTML(c,mine){
  return `<span class="call-line${callBad(c,mine)?' bad':''}"><i aria-hidden="true">${PHONE_SVG}</i><span><b>${c.k==='video'?'Appel':'Appel vocal'}</b><small>${callWord(c,mine)}</small></span></span>`; }
const sansVideo = t => String(t||'').replace('📹 Appel vidéo','📞 Appel');   // l'annonce d'un ancien appel vidéo, déjà enregistrée
const callText = c => (c.k==='video'?'📞 Appel':'📞 Appel vocal')+(c.s==='ok'?'':c.s==='refused'?' refusé':c.s==='fail'?' (connexion impossible)':' manqué');
// Fin d'un lien d'appel : on le note sur l'appareil, et celui qui a appelé laisse la ligne dans la conversation
function callDone(c,L,why){ if(!L||L.logged||!L.id) return; L.logged=true; const out=!(L===c&&c.role==='in');
  const d=L.tA?Math.max(1,Math.round((Date.now()-L.tA)/1000)):0;
  const st=L.tA?'ok':why==='refused'?'refused':why==='busy'?'busy':why==='fail'?'fail':'missed';
  if((out&&!L.sent)||why==='elsewhere') return;   // l'appel n'est jamais parti (micro refusé…), ou il a été pris sur un autre appareil
  (S.callLog=Array.isArray(S.callLog)?S.callLog:[]).unshift({id:L.id,k:'audio',o:out?1:0,s:st,d,at:Date.now()}); S.callLog=S.callLog.slice(0,CALL_LOG_MAX); save();
  if(!out||!L.sent||!AUTH_LIVE||!isMate(L.id)) return;
  const id=L.id, m={from:'me',text:callText({k:'audio',s:st}),call:{k:'audio',s:st,d}}, here=()=>location.hash==='#/messages/'+id;
  DB.queueSend(async()=>{ m.at=Date.now(); (S.chats[id]||(S.chats[id]=[])).push(m); save(); if(here()) renderChat(id); await DB.sendMessage(id,m); if(here()) renderChat(id); else dmRefresh(); }); }
const CALLS_SVG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/><path d="M15 3.5V8h4.5M15 8l5.5-5.5"/></svg>';
function callsModal(){ const log=(Array.isArray(S.callLog)?S.callLog:[]).filter(x=>x&&x.id&&!S.blocked.includes(x.id));
  modal(`<h3>Appels</h3><p class="muted">Tes derniers appels passés, reçus et manqués sur cet appareil.</p>
    ${log.length?`<div class="cl-list">${log.map(x=>{ const p=PLAYERS.find(y=>y.id===x.id)||S.profiles[x.id]||{id:x.id,name:'Un joueur'}, mine=!!x.o, c={k:x.k,s:x.s,d:+x.d||0}, bad=callBad(c,mine);
      return `<a class="cl-row${bad?' bad':''}" href="#/messages/${esc(x.id)}" data-close>${avatar(p,44)}<div><b>${esc(p.name||'Un joueur')}</b><span>${mine?'↗ Passé':'↙ Reçu'} · ${callWord(c,mine)}</span></div><time>${shortAgo(x.at)}</time></a>`; }).join('')}</div>`
      :'<p class="muted" style="margin-top:14px">Aucun appel pour le moment. Ouvre une conversation et appuie sur le téléphone pour appeler un mate.</p>'}
    <div class="dlg-actions">${log.length?'<button class="btn btn-ghost" type="button" id="cl-clear">Vider la liste</button>':''}<button class="btn" type="button" data-close>Fermer</button></div>`,
    d=>d.querySelector('#cl-clear')?.addEventListener('click',ev=>{ const b=ev.currentTarget; if(!b.dataset.sure){ b.dataset.sure=1; b.textContent='Confirmer : vider'; return; } S.callLog=[]; save(); d.close(); toast('Liste des appels vidée'); })); }
document.addEventListener('click',e=>{ if(e.target.closest&&e.target.closest('[data-calls]')) callsModal(); });

/* ---- v29 — Panneau « profil du mate » à droite d'une conversation privée (ordinateur large, 1 200 px et plus), façon Discord ----
   Tout vient de données qui existent déjà, plus le statut et la bio écrits par le joueur (p.status, p.bio dans son profil, « Modifier mon profil »).
   Un statut ou une bio qui contiendrait un numéro ou un lien (ancienne version, écriture directe) n'est jamais affiché. */
const mpTxt = (v,n) => String(v||'').replace(/\s+/g,' ').trim().slice(0,n);
const pSafe = t => t&&!hasPhone(t)&&!hasLink(t) ? t : '';
const pStatus = p => pSafe(mpTxt(p&&p.status,60));
const pBio = p => pSafe(String((p&&p.bio)||'').trim().slice(0,190));
function mateSide(p){ if(!p||!S.me) return '';
  const c=compat(S.me,p), f=flameState(p.id), st=pStatus(p), bio=pBio(p), pg=playGame(p), on=isOnline(p);
  const groups=GROUPS.filter(g=>gIn(g)&&g.members.includes(p.id)).slice(0,6);
  const sec=(t,b)=>`<section class="mp-sec"><h4>${t}</h4>${b}</section>`;
  return `<aside class="mp-side pf" aria-label="Profil de ${esc(p.name)}" ${banAttrs(p)}>
    ${pBanniere(p)}
    <div class="mp-head"><span class="mp-av">${avatar(p,80)}${on?'<i class="mp-on" title="En ligne"></i>':''}</span>
      ${st?`<div class="mp-bubble" title="Statut de ${esc(p.name)}">${esc(st)}</div>`:''}</div>
    <div class="mp-body">
      <div class="mp-name"><b>${esc(p.name)}</b>${modBadge(p)}</div>
      <div class="mp-sub">${on?'En ligne':esc(seenTxt(p))}${p.country?` · ${esc(L(COUNTRIES,p.country))}`:''}</div>
      ${bio?sec('À propos',`<p class="mp-bio">${esc(bio)}</p>`):''}
      ${pg?`<section class="mp-sec mp-play"><h4>Joue à</h4><div class="mp-play-in">${PLAY_SVG}<span><b>${esc(pg)}</b><small>${playSous(p)}</small></span></div></section>`:''}
      ${sec('Compatibilité',`<div class="mp-compat"><b>${c.pct}<small>%</small></b><span>${c.common.games.length?`${c.common.games.length} jeu${c.common.games.length>1?'x':''} en commun`:'Aucun jeu en commun'}${c.common.hours.length?` · mêmes horaires`:''}</span></div>${c.common.games.length?`<div class="mp-chips">${c.common.games.map(g=>`<span>${esc(g)}</span>`).join('')}</div>`:''}`)}
      ${f&&f.count>=FLAME_FROM?sec('Votre aile',`<p class="mp-flame">${f.warn?'⏳':AILE} <b>${f.count} jours</b> d'affilée</p>`):''}
      ${groups.length?sec(`Groupes en commun · ${groups.length}`,`<div class="mp-groups">${groups.map(g=>`<a href="${gHref(g.id)}" title="${esc(g.name)}">${gAvatar(g,32)}<span>${esc(g.name)}</span></a>`).join('')}</div>`):''}
      ${(+p.rejoue||0)>0?`<p class="mp-rejoue">👍 ${+p.rejoue} ${(+p.rejoue)>1?'rejoueraient':'rejouerait'} avec ${esc(p.name)}</p>`:''}
    </div>
    <a class="btn mp-full" href="#/joueur/${esc(p.id)}">Voir le profil complet</a></aside>`; }
