/* Coopô — pc/appli.js
   Ce que Coopô a de plus dans l'appli Windows (atelier/appli-pc) : l'onglet « Jeux », « en jeu » pour mes mates, les notifications de Windows, la connexion Google et les réglages de l'appli.
   Chargé seulement dans l'appli : window.COOPO_PC existe, posé par elle avant la page. Sur le site et sur le téléphone, ce fichier n'est jamais demandé.
   Il vient après les fichiers de js/ et juste avant js/demarrage.js : il complète ce qu'ils ont déclaré, et remplace quelques fonctions (notifications, bouton Google, installation).
   La page demande, l'appli vérifie puis fait (atelier/appli-pc/source/Pont.cs). D'un jeu, la page ne connaît que son numéro et son nom, jamais l'endroit où il est.
   Styles : pc/appli.css. Décors : pc/jeux/ (atelier/appli-pc/decors). */
const PC={ pret:false, jeux:[], caches:0, joue:'', depuis:0, sur:'', ouvre:'', actif:true, options:{demarrage:true,reste:true}, coupees:false, maj:'', majEnCours:false, google:null, relu:0, icones:{}, faits:new Set(), appel:false };
/* jeux : [{id, nom, court, c (le jeu dans Coopô, ou ''), decor, dernier}] · joue, depuis : le jeu qui tourne · sur : la carte choisie · ouvre : le jeu qu'on vient de lancer
   faits : « J'arrive » et « Inviter » déjà envoyés pendant cette visite · google : la connexion en attente dans le navigateur */
let PC_S={}; try{ PC_S=JSON.parse(localStorage.getItem('coopo_pc')||'{}')||{}; }catch(e){}   // gardé sur ce PC : {jeu, voir, alertes}
const pcGarde = () => { try{ localStorage.setItem('coopo_pc',JSON.stringify(PC_S)); }catch(e){} };
const pcDit = o => { try{ COOPO_PC.dit(o); }catch(e){ signale(e); } };
document.documentElement.classList.add('pc');

/* ---- Les jeux ---- */
// Le nom que le magasin donne → le jeu de Coopô (GAMES, js/base.js). Seuls ces jeux-là se montrent aux mates.
const PC_NOMS=[[/^valorant/i,'Valorant'],[/^league of legends/i,'League of Legends'],[/^fortnite/i,'Fortnite'],[/^roblox/i,'Roblox'],[/^minecraft(?!:? (dungeons|legends|story|education))/i,'Minecraft'],[/^rocket league/i,'Rocket League'],[/^(grand theft auto v\b|gta ?(v|5)\b|fivem)/i,'GTA V'],
  [/^(counter-strike|cs ?2\b)/i,'Counter-Strike 2'],[/^apex legends/i,'Apex Legends'],[/^call of duty/i,'Call of Duty'],[/^(ea sports fc|fifa \d|ea sports™? fifa)/i,'EA Sports FC'],[/^efootball/i,'eFootball'],[/^among us/i,'Among Us'],[/^fall guys/i,'Fall Guys'],[/^overwatch/i,'Overwatch 2'],[/^blood ?strike/i,'Blood Strike']];
const PC_COURT=[[/^minecraft launcher$/i,'Minecraft'],[/^grand theft auto v\b.*/i,'GTA V'],[/^roblox( player)?$/i,'Roblox'],[/^valorant$/i,'Valorant'],[/^rocket league®?$/i,'Rocket League'],[/^overwatch®? 2$/i,'Overwatch 2']];
const PC_DECOR={ 'Valorant':'valorant','League of Legends':'lol','Fortnite':'fortnite','Roblox':'roblox','Minecraft':'minecraft','Rocket League':'rocket','GTA V':'gta' };
// clé du décor : [couleur des bords et des cartes, couleur du panneau, le cadrage d'une carte] — les mêmes que dans atelier/appli-pc/decors/scenes.js
const PC_TONS={ valorant:['#0C2D38','#0B1B22','705,120,560,700'], lol:['#0A3238','#08242A','705,60,560,700'], fortnite:['#0B4F8A','#07304F','725,20,520,650'], roblox:['#7A4B06','#3B2505','655,75,660,825'], minecraft:['#2A4D2E','#16301A','705,100,560,700'], rocket:['#0B1734','#081026','606,70,640,800'], gta:['#2A0D16','#1C080F','690,140,600,750'],
  autre1:['#571C22','#361017','705,82,560,700'], autre2:['#0F4735','#0A2D22','705,82,560,700'], autre3:['#0A2833','#071A22','705,82,560,700'], autre4:['#6B3D17','#35200F','705,82,560,700'] };
const PC_DV=1;   // un dessin qui change : augmenter ce nombre (sw.js garde les anciens)
const pcPropre = n => String(n||'').replace(/[®™©]/g,'').replace(/\s+/g,' ').trim();
const pcCoopo = n => { const t=pcPropre(n), r=PC_NOMS.find(x=>x[0].test(t)); return r&&GAMES.includes(r[1])?r[1]:GAMES.find(g=>g.toLowerCase()===t.toLowerCase())||''; };
const pcJeu = j => { const nom=pcPropre(j.nom), c=pcCoopo(nom), k=PC_COURT.find(x=>x[0].test(nom)), d=PC_DECOR[c]; return {id:String(j.id),nom:k?k[1]:nom,c,decor:d||'autre'+(1+[...nom].reduce((a,x)=>(a*31+x.charCodeAt(0))>>>0,7)%4),perso:!!j.perso,dernier:+j.dernier||0}; };
const pcTrouve = id => PC.jeux.find(j=>j.id===id);
// La dernière partie d'abord, puis les jeux de Coopô, puis l'alphabet
const pcRange = L => L.sort((a,b)=>b.dernier-a.dernier||(b.c?1:0)-(a.c?1:0)||a.nom.localeCompare(b.nom,'fr'));
const pcScene = j => `pc/jeux/${j.decor}.svg?v=${PC_DV}`;
const pcIcone = j => { if(PC_DECOR[j.c]) return ''; if(PC.icones[j.id]===undefined){ PC.icones[j.id]=''; pcDit({t:'jeux',a:'icone',id:j.id}); } return PC.icones[j.id]; };   // un jeu sans décor à lui montre son icône, prise sur ce PC

/* ---- Le temps, dit simplement ---- */
function pcDerniere(t){ if(!t) return ''; const n=Date.now(), m=Math.round((n-t)/60000), d=new Date(t), h=d.getHours(), jour=x=>new Date(x).setHours(12,0,0,0), j=Math.round((jour(n)-jour(t))/864e5);
  if(m<3) return "à l'instant"; if(m<60) return `il y a ${m} minutes`; if(j<=0) return h<5?'cette nuit':h<12?'ce matin':h<18?'cet après-midi':'ce soir'; if(j===1) return h<5?'la nuit dernière':h<12?'hier matin':h<18?'hier après-midi':'hier soir';
  return j<7?d.toLocaleDateString('fr-FR',{weekday:'long'}):'le '+d.toLocaleDateString('fr-FR',{day:'numeric',month:'long',...(d.getFullYear()!==new Date().getFullYear()?{year:'numeric'}:{})}); }

/* ---- La page Jeux ----
   Le décor du jeu choisi remplit la page : son nom et « Jouer » à gauche, mes mates à droite, mes jeux en bas. Tout est mesuré en --u : la page grandit et rétrécit avec la fenêtre. */
NI.jeux=nIco('<path d="M7.400 6.500h9.200c2.300 0 4 1.600 4.500 3.900l.9 4.500c.4 2-1 3.600-2.700 3.600-1 0-1.800-.5-2.400-1.300l-1.100-1.500H8.200l-1.100 1.500c-.6.8-1.400 1.300-2.400 1.300-1.700 0-3.100-1.600-2.700-3.600l.9-4.500c.5-2.300 2.200-3.900 4.500-3.900Z"/><path d="M8.300 9.400v3M6.800 10.900h3M15.600 10h.010M17.600 12h.010"/>');
const PC_JOUE='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.600v14.800c0 1 1.100 1.600 2 1.100l11.900-7.400c.8-.5.8-1.700 0-2.200L9 3.500c-.9-.5-2 .1-2 1.100Z"/></svg>', PC_OK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.500l4.700 4.700L19 7.500"/></svg>';
NAV.splice(1,0,['jeux','Jeux']); CQ_RAIL.push('jeux'); window.PC_VUES={ jeux:viewJeux, bienvenue:()=>navRemplace(S.auth?'#/accueil':'#/connexion') };   // la présentation du site est pour ceux qui ne connaissent pas encore Coopô
const pcPage = () => app.querySelector('.lj');
const pcMot = (n,un,des) => n>1?`${n} ${des}`:`${n} ${un}`;

function viewJeux(){
  if(!S.me) return dataPending()?loadingView('Jeux'):needProfile('Jeux');
  if(pcPage()){ pcMaj(); return; }   // la même page se redessine (nouvelles données) : rien ne clignote
  app.innerHTML='<section class="lj" aria-label="Mes jeux"><div class="lj-fond" aria-hidden="true"></div><div class="lj-voile" aria-hidden="true"></div><div class="lj-txt"></div><aside class="lj-m" aria-label="Mes mates"></aside><div class="lj-bas"><button class="lj-fl g" type="button" data-lj="gauche" tabindex="-1" aria-hidden="true" hidden>'+NI.droite+'</button><div class="lj-rg"></div><button class="lj-fl d" type="button" data-lj="droite" tabindex="-1" aria-hidden="true" hidden>'+NI.droite+'</button></div></section>';
  pcMesure(); pcMaj(); pcRelit(); const r=app.querySelector('.lj-rg'); r.addEventListener('scroll',pcFleches,{passive:true}); r.addEventListener('wheel',e=>{ if(!e.deltaY||e.ctrlKey||r.scrollWidth<=r.clientWidth) return; e.preventDefault(); r.scrollLeft+=e.deltaY; },{passive:false}); }

const pcPose = (el,h) => { if(!el||el._html===h) return false; el.innerHTML=h; el._html=h; return true; };   // réécrit seulement si ça a changé : le focus et les animations restent
function pcMaj(){ const P=pcPage(); if(!P) return; const L=PC.jeux, j=pcTrouve(PC.sur)||pcTrouve(PC.joue)||pcTrouve(PC_S.jeu)||L[0]||null, vide=!j; PC.sur=j?j.id:'';
  P.classList.toggle('vide',vide); const decor=j?j.decor:'autre2', t=PC_TONS[decor], fond=P.querySelector('.lj-fond'), cle=j?j.id+(pcIcone(j)?'i':''):'vide'; P.style.setProperty('--bo',t[0]); P.style.setProperty('--pa',t[1]);
  if(fond.dataset.k!==cle){ const autre=fond.dataset.k&&fond.dataset.k.replace(/i$/,'')!==cle.replace(/i$/,''); fond.dataset.k=cle; const n=document.createElement('div'); n.className='lj-sc'+(autre&&!reduced()?' vient':''); n.innerHTML=`<img src="${j?pcScene(j):`pc/jeux/autre2.svg?v=${PC_DV}`}" alt="" draggable="false">${j&&pcIcone(j)?`<img class="lj-ic" src="${PC.icones[j.id]}" alt="" draggable="false">`:''}`;
    const vieux=[...fond.children]; fond.append(n); setTimeout(()=>vieux.forEach(x=>x.remove()),autre&&!reduced()?420:0); }
  if(pcPose(P.querySelector('.lj-txt'),vide?pcVideHTML():pcTexte(j))) pcAjuste();
  pcPose(P.querySelector('.lj-m'),pcMatesHTML(j)); const rg=P.querySelector('.lj-rg'), x=rg.scrollLeft; if(pcPose(rg,vide?'':L.map(pcCarte).join('')+`<button class="lj-c lj-plus" type="button" data-lj="ajoute">${NI.plus}<span>Ajouter<br>un jeu</span></button>`)) rg.scrollLeft=x; pcFleches(); }

function pcTexte(j){ const ici=PC.joue===j.id, part=PC.ouvre===j.id&&!ici, der=pcDerniere(j.dernier), cache=!S.privacy.online;
  const s=ici?'En jeu':part?'Ouverture du jeu…':'Prêt à jouer', d=ici?(Date.now()-PC.depuis<120000?'Ta partie commence':`Tu y joues ${pcDuree(PC.depuis)}`):part?'Ça peut prendre un moment':der?`Ta dernière partie : ${der}`:'Pas encore lancé depuis Coopô';
  return `<p class="lj-s${part?' part':''}" role="status"><i></i>${s}</p><h1>${esc(j.nom)}</h1><p class="lj-d">${d}</p>
    <div class="lj-a">${ici?`<span class="lj-play en">${PC_OK}En jeu</span>`:`<button class="lj-play" type="button" data-lj="joue"${part?' aria-busy="true"':''}>${part?'<i class="lj-tour"></i>Ouverture…':PC_JOUE+'Jouer'}</button>`}<button class="lj-b" type="button" data-lj="invite">Inviter</button><button class="lj-b lj-r" type="button" data-lj="plus" aria-haspopup="menu" aria-expanded="false" aria-label="Plus de choix pour ${esc(j.nom)}">${NI.points}</button></div>
    ${!j.c?'<p class="lj-note">Ce jeu n\'est pas dans la liste de Coopô : tes mates ne voient pas que tu y joues.</p>':cache?'<p class="lj-note">Ton statut est masqué : personne ne voit que tu joues. <a href="#/parametres/confidentialite">Changer</a></p>':`<label class="lj-sw"><input type="checkbox" role="switch" data-lj-voir${pcVoir()?' checked':''}><i aria-hidden="true"></i><span>Mes mates voient que je joue</span></label>`}`; }
const pcVideHTML = () => PC.pret?`<p class="lj-s"><i></i>Tes jeux</p><h1>Aucun jeu trouvé</h1><p class="lj-d">Coopô regarde dans Steam, Epic Games, Riot, Roblox, Xbox, EA, Ubisoft, GOG et Battle.net. Un jeu manque ? Montre-lui son icône, sur ton bureau.</p><div class="lj-a"><button class="lj-play" type="button" data-lj="ajoute">${NI.plus}Ajouter un jeu</button><button class="lj-b" type="button" data-lj="cherche">Chercher encore</button></div>`
  :'<p class="lj-s part" role="status"><i></i>Un instant</p><h1>On cherche tes jeux</h1>';

function pcCarte(j){ const n=pcLa(j).length, on=j.id===PC.sur, ici=PC.joue===j.id, t=PC_TONS[j.decor], ic=pcIcone(j), sous=ici?'<i></i>En jeu':n?`<i></i>${pcMot(n,'mate','mates')}`:'Installé';
  return `<button class="lj-c${on?' ici':''}" type="button" data-lj="choix" data-id="${esc(j.id)}" aria-pressed="${on}" title="${esc(j.nom)}"><span class="lj-im"><img src="${pcScene(j)}#svgView(viewBox(${t[2]}))" alt="" draggable="false">${ic?`<img class="lj-ic" src="${ic}" alt="" draggable="false">`:''}</span><span class="lj-n"><b>${esc(j.nom)}</b><small>${sous}</small></span></button>`; }

/* À droite : ceux qui y jouent maintenant. Personne ? Mes mates qui aiment ce jeu, ceux en ligne d'abord, avec « Inviter ». */
const pcLa = j => j.c?matesList().filter(p=>playGame(p)===j.c).sort((a,b)=>(enJeu(b)?1:0)-(enJeu(a)?1:0)||(+a.dispo.since||0)-(+b.dispo.since||0)):[];
function pcMatesHTML(j){ const la=j?pcLa(j):[], M=matesList(), deja=k=>PC.faits.has(k), ch=`<a class="lj-ch" href="#/chercher" data-cherche>${NI.cartes}Chercher un mate</a>`;
  const ph=(p,on)=>`<a class="lj-ph" href="#/joueur/${p.id}" tabindex="-1" aria-hidden="true">${avatar(p,50)}${on?'<i></i>':''}</a>`, li=(p,on,s,b)=>`<div class="lj-l">${ph(p,on)}<div><b>${esc(p.name)}</b><small>${s}</small></div>${b}</div>`;
  const bt=(p,q,mot)=>{ const k=q+':'+p.id+':'+(j?j.id:''); return deja(k)?`<span class="lj-ok">${PC_OK}<span class="sr-only">Envoyé</span></span>`:`<button type="button" data-lj="${q}" data-p="${esc(p.id)}">${mot}</button>`; };
  if(la.length) return `<h2>${pcTitre(la)}</h2><div class="lj-ls">${la.map(p=>li(p,isOnline(p),enJeu(p)?pcPhrase(p.dispo.since):`Dispo jusqu'à ${fmtUntil(p.dispo.until)}`,bt(p,'arrive',"J'arrive"))).join('')}</div>${ch}`;
  if(!M.length||!j) return `<h2>Joue à plusieurs</h2><p class="lj-p">Trouve des mates${j&&j.c?` pour ${esc(j.c)}`:''}, et tu verras ici quand ils jouent.</p>${ch}`;
  const o=[...M].map(p=>({p,on:isOnline(p),a:!!(j.c&&(p.games||[]).includes(j.c))})).filter(x=>x.on||x.a).sort((a,b)=>(b.on?2:0)+(b.a?1:0)-(a.on?2:0)-(a.a?1:0)||(+b.p.lastSeen||0)-(+a.p.lastSeen||0)).slice(0,innerHeight<700?3:4);
  if(!o.length) return `<h2>Tes mates</h2><p class="lj-p">Aucun n'est en ligne pour l'instant.</p>${ch}`;
  return `<h2>Personne n'y joue encore</h2><div class="lj-ls">${o.map(({p,on,a})=>li(p,on,playGame(p)?`Joue à ${esc(playGame(p))}`:on?'En ligne':`Aime ${esc(j.c)}`,bt(p,'inviter','Inviter'))).join('')}</div>${ch}`; }
const pcTitre = L => { const n=L.filter(enJeu).length, d=L.length; return n?pcMot(n,'mate y joue','mates y jouent'):pcMot(d,'mate veut y jouer','mates veulent y jouer'); };   // « Je suis dispo » pour ce jeu, c'est vouloir y jouer
const pcPhrase = t => Date.now()-t<180000?"Vient d'ouvrir le jeu":pcDuree(t).replace(/^d/,'D');

// Un nom de jeu peut être très long : il rétrécit, puis passe sur deux lignes
function pcAjuste(){ const h=app.querySelector('.lj-txt h1'); if(!h) return; const u=parseFloat(getComputedStyle(h).getPropertyValue('--px'))||1; h.classList.remove('deux');
  for(const n of [112,98,84,72]){ h.style.fontSize=n*u+'px'; if(h.scrollWidth<=h.clientWidth+1) return; }
  h.classList.add('deux'); for(const n of [70,60,50,42]){ h.style.fontSize=n*u+'px'; if(h.scrollWidth<=h.clientWidth+1&&h.offsetHeight<=n*u*2.2) return; } }
function pcMesure(){ const P=pcPage(); if(!P) return; const r=P.getBoundingClientRect(); P.style.setProperty('--px',Math.max(.66,Math.min(1.7,r.width/1424,r.height/812)).toFixed(4)); pcAjuste(); pcFleches(); }
function pcFleches(){ const P=pcPage(); if(!P) return; const r=P.querySelector('.lj-rg'); P.querySelector('.lj-fl.g').hidden=r.scrollLeft<8; P.querySelector('.lj-fl.d').hidden=r.scrollLeft+r.clientWidth>r.scrollWidth-8; }
addEventListener('resize',pcMesure); document.fonts&&document.fonts.addEventListener&&document.fonts.addEventListener('loadingdone',pcAjuste);

function pcChoisit(id){ if(!pcTrouve(id)) return; PC.sur=id; PC_S.jeu=id; pcGarde(); pcMaj(); const c=app.querySelector('.lj-c.ici'); if(c){ c.focus({preventScroll:true}); c.scrollIntoView({inline:'nearest',block:'nearest',behavior:reduced()?'auto':'smooth'}); } }
let pcOuvreT=0;
function pcJoue(id){ const j=pcTrouve(id); if(!j||PC.ouvre===id||PC.joue===id) return; PC.ouvre=id; PC_S.jeu=id; pcGarde(); pcDit({t:'jeux',a:'ouvre',id}); clearTimeout(pcOuvreT); pcOuvreT=setTimeout(()=>{ if(PC.ouvre===id){ PC.ouvre=''; pcMaj(); } },45000); pcMaj(); }
// Écrire à un mate depuis cette page : le même envoi que dans la conversation (js/messages.js)
function pcEcrit(id,text){ const m={from:'me',text}; return DB.queueSend(async()=>{ m.at=Date.now(); (S.chats[id]||(S.chats[id]=[])).push(m); save(); await DB.sendMessage(id,m); dmRefresh(); }); }
function pcArrive(p,j){ PC.faits.add('arrive:'+p.id+':'+j.id); pcEcrit(p.id,`J'arrive ! On joue à ${j.c||j.nom}.`); toast(PC.joue===j.id?`Message envoyé à ${p.name}`:`Message envoyé à ${p.name}. ${j.nom} s'ouvre.`,3200); if(PC.joue!==j.id) pcJoue(j.id); pcMaj(); }
function pcInvite(p,j){ PC.faits.add('inviter:'+p.id+':'+j.id); pcEcrit(p.id,`Tu viens jouer à ${j.c||j.nom} ?`); toast(`Invitation envoyée à ${p.name}`); pcMaj(); }
function pcFeuille(j){ const M=matesList().map(p=>({p,on:isOnline(p),a:!!(j.c&&(p.games||[]).includes(j.c))})).sort((a,b)=>(b.on?2:0)+(b.a?1:0)-(a.on?2:0)-(a.a?1:0)||a.p.name.localeCompare(b.p.name,'fr'));
  const etat=({p,on,a})=>playGame(p)?`Joue à ${esc(playGame(p))}`:on?'En ligne':a?`Aime ${esc(j.c)}`:esc(seenTxt(p));
  feuille('Inviter un mate',M.length?`<p class="lj-dit">Ton mate reçoit ce message : « Tu viens jouer à ${esc(j.c||j.nom)} ? »</p><div class="lj-inv">${M.map(x=>`<div class="lj-l"><span class="lj-ph">${avatar(x.p,44)}${x.on?'<i></i>':''}</span><div><b>${esc(x.p.name)}</b><small>${etat(x)}</small></div>${PC.faits.has('inviter:'+x.p.id+':'+j.id)?'<span class="lj-ok">Envoyé</span>':`<button type="button" class="btn btn-sm" data-p="${esc(x.p.id)}">Inviter</button>`}</div>`).join('')}</div>`
    :`<div class="n-vide"><h3>Tu n'as pas encore de mate</h3><p>Trouve quelqu'un qui joue aux mêmes jeux que toi.</p><a class="btn btn-ac" href="#/chercher" data-cherche data-close>Chercher un mate</a></div>`,
    d=>d.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{ const p=PLAYERS.find(x=>x.id===b.dataset.p); if(!p) return; pcInvite(p,j); const ok=document.createElement('span'); ok.className='lj-ok'; ok.textContent='Envoyé'; b.replaceWith(ok); }),'lj-feuille'); }
function pcPlus(b,j){ cqMenu(b,[...(j.perso?[]:[[NI.cherche,'Chercher mes jeux encore',()=>{ pcDit({t:'jeux',a:'liste'}); toast('On regarde tes jeux…'); }]]),[NI.plus,'Ajouter un jeu',()=>pcDit({t:'jeux',a:'ajoute'})],...(PC.caches?[[NI.retour,PC.caches>1?`Remettre les ${PC.caches} jeux enlevés`:'Remettre le jeu enlevé',()=>pcDit({t:'jeux',a:'remontre'})]]:[]),
    [NI.croix,'Enlever de mes jeux',()=>{ pcDit({t:'jeux',a:'retire',id:j.id}); PC.sur=''; if(PC_S.jeu===j.id) delete PC_S.jeu; pcGarde(); toast(`${j.nom} n'est plus dans ta liste. Il reste installé sur ton PC.`,3600); },0,true]],'Ce jeu'); }
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('[data-lj]'); if(!b) return; const q=b.dataset.lj, j=pcTrouve(PC.sur), p=b.dataset.p&&PLAYERS.find(x=>x.id===b.dataset.p), r=app.querySelector('.lj-rg');
  if(q==='choix'){ if(b.dataset.id===PC.sur&&e.detail===2) pcJoue(PC.sur); else pcChoisit(b.dataset.id); } else if(q==='joue'&&j) pcJoue(j.id); else if(q==='invite'&&j) pcFeuille(j); else if(q==='plus'&&j) pcPlus(b,j); else if(q==='ajoute') pcDit({t:'jeux',a:'ajoute'}); else if(q==='cherche'){ PC.pret=false; pcMaj(); pcDit({t:'jeux',a:'liste'}); }
  else if(q==='arrive'&&p&&j) pcArrive(p,j); else if(q==='inviter'&&p&&j) pcInvite(p,j); else if((q==='gauche'||q==='droite')&&r) r.scrollBy({left:(q==='gauche'?-1:1)*r.clientWidth*.8,behavior:reduced()?'auto':'smooth'}); });
document.addEventListener('change',e=>{ if(!e.target.matches||!e.target.matches('[data-lj-voir]')) return; PC_S.voir=e.target.checked; pcGarde(); pcStatut(); toast(e.target.checked?'Tes mates voient quand tu joues':'Tes mates ne voient plus quand tu joues'); });
// les flèches du clavier passent d'un jeu à l'autre
document.addEventListener('keydown',e=>{ if(!/^Arrow(Left|Right)$/.test(e.key)||!e.target.matches||!e.target.matches('.lj-c')) return; e.preventDefault(); const C=[...app.querySelectorAll('.lj-c')], i=C.indexOf(e.target)+(e.key==='ArrowLeft'?-1:1), c=C[i]; if(!c) return; if(c.dataset.id) pcChoisit(c.dataset.id); else c.focus(); });

/* ---- « En jeu » : ce que mes mates voient ----
   Le profil garde dispo = {game, since, until, pc:true} : la même place que « Je suis dispo », avec une marque. Il dure 30 minutes et se renouvelle pendant la partie : si le PC s'éteint d'un coup, il s'efface tout seul.
   Jamais pour un jeu hors de la liste de Coopô, jamais si mon statut est masqué, et jamais à la place d'un vrai « Je suis dispo » (même choisi sur mon téléphone). */
const pcVoir = () => PC_S.voir!==false;
const pcMien = () => DB.live&&DB._loaded&&S.auth&&S.me;   // connecté, et mes données sont là
let pcFile=Promise.resolve();
function pcStatut(){ pcFile=pcFile.then(async()=>{ if(!pcMien()) return; const j=PC.joue&&pcTrouve(PC.joue), g=j&&pcVoir()&&S.privacy.online?j.c:'', d=S.me.dispo, moi=d&&d.pc; if(!g&&!moi) return;
    if(g&&dispoActive(S.me)) return; if(g&&moi&&d.game===g&&d.until-Date.now()>9*60000) return;
    const ref=DB.db.collection('profiles').doc(DB.uid()), vrai=await ref.get().then(x=>x.exists?x.data().dispo||null:null,()=>undefined); if(vrai===undefined) return;   // sans réseau : on réessaie à la prochaine minute
    if(vrai&&!vrai.pc&&vrai.until>Date.now()){ S.me.dispo=vrai; save(); dispoVue(); return; }
    const n=g?{game:g,note:'',since:PC.depuis||Date.now(),until:Date.now()+30*60000,pc:true}:null; S.me.dispo=n; save(); await DB.setDispo(n); if(location.hash!=='#/jeux') refreshAfterData(); }).catch(signale); }
// Toutes les minutes : le statut se renouvelle, et je reste « en ligne » pendant que je joue (la page est au repos derrière le jeu)
setInterval(()=>{ pcStatut(); if(PC.joue&&document.hidden&&DB.live&&S.me&&Date.now()-(DB._lastPres||0)>270000) DB.setPresence(true); if(!document.hidden&&pcPage()){ pcMaj(); pcRelit(); } },60000);
// Mes mates seulement, relus un par un quand la page Jeux est à l'écran : toutes les deux minutes et demie, jamais en arrière-plan
async function pcRelit(vite){ if(!pcMien()||document.hidden||Date.now()-PC.relu<(vite?20000:150000)) return; PC.relu=Date.now();
  const L=await Promise.all(matesList().slice(0,40).map(p=>DB.db.collection('profiles').doc(p.id).get().catch(()=>null))); let ch=false;
  L.forEach(d=>{ if(!d||!d.exists||d.data().hidden) return; const i=PLAYERS.findIndex(p=>p.id===d.id); if(i<0) return; const n=normP({...d.data(),id:d.id,age:undefined,...(PLAYERS[i]._extra?{_extra:true}:{})}), v=x=>JSON.stringify([isOnline(x),x.dispo,x.name]); if(v(n)!==v(PLAYERS[i])) ch=true; PLAYERS[i]=n; });
  if(ch) pcMaj(); }
{ const avant=refreshAfterData; refreshAfterData=function(){ avant(); pcMaj(); pcStatut(); }; }   // un nouveau mate, une demande acceptée : la page Jeux suit. Mes données viennent d'arriver : un « en jeu » resté d'un arrêt brutal s'efface, et la partie en cours se montre
document.addEventListener('visibilitychange',()=>{ if(!document.hidden&&pcPage()){ pcMesure(); pcMaj(); pcRelit(true); } });

/* ---- La fenêtre : sa couleur, celle de ses boutons, et la mise à jour ---- */
let pcTeinte='';
const pcHex = v => { const c=document.createElement('canvas'); c.width=c.height=1; const x=c.getContext('2d',{willReadFrequently:true}); x.fillStyle='#000'; x.fillStyle=v; x.fillRect(0,0,1,1); const d=x.getImageData(0,0,1,1).data; return '#'+[d[0],d[1],d[2]].map(n=>n.toString(16).padStart(2,'0')).join('').toUpperCase(); };
function pcCouleur(){ try{ const r=document.documentElement, ouvre=r.classList.contains('splash-on'), cs=getComputedStyle(document.getElementById('coque')), fond=pcHex((getComputedStyle(r).getPropertyValue('--n-fond')||'#000').trim()), voile=!!document.querySelector('#call-ov,#photo-view');
    const texte=voile?'#FFFFFF':ouvre?pcEncre():pcHex((cs.getPropertyValue('--n-tx')||'#fff').trim()), k=fond+texte; if(k===pcTeinte) return; pcTeinte=k; pcDit({t:'couleur',fond,texte}); }catch(e){ signale(e); } }
// pendant l'écran d'ouverture : la couleur de son dessin, en haut à droite
function pcEncre(){ const s=document.getElementById('splash'), v=getComputedStyle(s).backgroundColor, h=pcHex(v), l=[1,3,5].reduce((a,i,k)=>a+parseInt(h.slice(i,i+2),16)*[.2126,.7152,.0722][k],0); return l>140?'#111114':'#FFFFFF'; }
{ const avant=couleurSysteme; couleurSysteme=function(){ avant(); pcCouleur(); }; }
new MutationObserver(()=>{ requestAnimationFrame(pcCouleur); }).observe(document.body,{childList:true}); new MutationObserver(()=>pcCouleur()).observe(document.documentElement,{attributes:true,attributeFilter:['class','data-skin']});
{ const avant=renderNav; renderNav=function(a){ avant(a); const t=document.querySelector('#coque .cq-tray'); if(t&&PC.maj&&!t.querySelector('.pc-maj')) t.insertAdjacentHTML('afterbegin',`<button class="pc-maj" type="button" data-pc="maj">${PC.majEnCours?'Un instant…':'Mettre à jour'}</button>`); }; }

/* ---- Les notifications : celles de Windows ----
   Quand Coopô est à l'écran et qu'on s'en sert, rien ne s'affiche en plus. Elles passent par l'appli, qui les montre avec son nom et son icône. */
const pcSourd = () => PC_S.alertes===false;
// la photo du mate, en petit et ronde : Windows ne sait pas lire celles du site
async function pcPhoto(p){ try{ const h=avatar(p,96), m=/^<img[^>]*\ssrc="([^"]+)"/.exec(h), n=96, c=document.createElement('canvas'); c.width=c.height=n; const x=c.getContext('2d'); x.beginPath(); x.arc(n/2,n/2,n/2,0,7); x.clip();
    if(m){ const i=new Image(); i.src=m[1].replace(/&amp;/g,'&'); await i.decode(); const s=Math.min(i.naturalWidth,i.naturalHeight); x.drawImage(i,(i.naturalWidth-s)/2,(i.naturalHeight-s)/2,s,s,0,0,n,n); }
    else { x.fillStyle=`hsl(${pTeinte(p)} 62% 38%)`; x.fillRect(0,0,n,n); x.fillStyle='#fff'; x.font='600 40px "Segoe UI",sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillText(String(p.name||'?').slice(0,2).toUpperCase(),n/2,n/2+2); }
    return c.toDataURL('image/png'); }catch(e){ return ''; } }
const pcMate = id => PLAYERS.find(p=>p.id===id)||S.profiles[id]||null;
deviceNotify=async function(n){ if(pcSourd()||document.hasFocus()) return; const p=pcMate(n.from), titres={request:'Nouvelle demande de mate',accepted:'Nouveau mate',message:p?p.name:'Nouveau message',annonce:'Réponse à ton annonce',flame:"Ta flamme va s'éteindre",group:'Invitation dans un groupe'};
  let texte=sansVideo(n.text).slice(0,200); if(n.type==='message'&&p&&texte.startsWith(p.name+' : ')) texte=texte.slice(p.name.length+3);
  pcDit({t:'alerte',titre:titres[n.type]||'Coopô',texte,cle:'coopo-'+(n.type||'n')+'-'+(n.from||n.gid||''),va:n.type==='group'&&!n.gid?'#/groupes':notifLink(n),image:p?await pcPhoto(p):'',clignote:n.type==='message'||n.type==='request'}); };
callNotify=async function(c,quoi){ const cle='call-'+c.pair, sonne=quoi==='ring'; if(!sonne) pcDit({t:'range',cle}); if(quoi==='end'||pcSourd()||document.hasFocus()) return; const p=pcMate(c.id), nom=callName(c), image=p?await pcPhoto(p):'';
  if(sonne){ if(CALL===c&&c.status==='ringing') pcDit({t:'alerte',titre:`Appel vocal de ${nom}`,texte:'Tu peux répondre ou refuser',cle,va:'#/messages/'+c.id,image,appel:true}); }   // déjà raccroché pendant que la photo se préparait : rien
  else pcDit({t:'alerte',titre:'Appel manqué',texte:`${nom} a essayé de t'appeler.`,cle:'missed-'+c.pair,va:'#/messages/'+c.id,image}); };
notifySettingHTML=function(){ return `<div class="toggle"><div><label for="pc-al" class="lbl">Notifications sur ce PC</label><p class="hint">Appels, demandes de mate et messages, même quand la fenêtre est fermée et que Coopô reste près de l'heure.</p></div><input class="switch" type="checkbox" id="pc-al" data-pc-opt="alertes" ${pcSourd()?'':'checked'}></div>${PC.coupees?'<p class="hint">Windows bloque les notifications de Coopô. Pour les remettre : Paramètres de Windows, Système, Notifications, puis Coopô.</p>':''}`; };
notifBanHTML=function(){ return ''; };
// L'écran d'appel : la case de chacun prend la couleur de sa photo, comme sa carte sur l'accueil ; grise tant que ça sonne chez lui
function pcCases(){ const o=document.getElementById('call-ov'), c=CALL; if(!o||!c) return; const L=callOthers(c), C=[...o.querySelectorAll('.co-p')]; (C.length?C:[o.querySelector('.co-who')]).forEach((e,i)=>{ const x=L[i], p=x&&(pcMate(x.id)||S.profiles[x.id]); if(e&&p&&!e.classList.contains('sonne')) e.style.setProperty('--c',lbCouleur(p)); }); }
{ const pose=()=>{ const oui=!!CALL&&CALL.status!=='ringing'; if(oui!==PC.appel){ PC.appel=oui; pcDit({t:'appel',oui}); } }, a=renderCall, b=closeCall; renderCall=function(){ a(); pose(); pcCases(); setTimeout(pcCases,500); }; closeCall=function(...x){ b(...x); pose(); }; }

/* ---- La connexion Google ----
   Google refuse de s'ouvrir dans une appli : ça se passe dans le navigateur du joueur, sur une petite page que l'appli ouvre pour lui, puis il revient ici connecté. */
renderGoogleButtons=function(root=document){ const G=PC.google;
  root.querySelectorAll('.gbtn').forEach(el=>{ const h=G==='attend'?`<div class="pc-g"><b>Continue dans ton navigateur</b><span>Choisis ton compte Google dans la page qui vient de s'ouvrir. Tu reviendras ici tout seul.</span><button type="button" class="linklike" data-pc="google-non">Annuler</button></div>`
      :`<button type="button" class="pc-gb" data-pc="google"${G==='entre'?' disabled':''}><svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.500c3.540 0 6.710 1.220 9.210 3.600l6.850-6.850C35.900 2.380 30.470 0 24 0 14.620 0 6.510 5.380 2.560 13.220l7.980 6.190C12.430 13.720 17.740 9.500 24 9.500z"/><path fill="#4285F4" d="M46.980 24.550c0-1.570-.15-3.090-.38-4.550H24v9.020h12.940c-.58 2.960-2.260 5.480-4.780 7.180l7.730 6c4.510-4.180 7.090-10.360 7.090-17.650z"/><path fill="#FBBC05" d="M10.530 28.590c-.48-1.450-.76-2.990-.76-4.590s.27-3.140.76-4.590l-7.980-6.190C.92 16.460 0 20.120 0 24c0 3.880.92 7.540 2.560 10.780l7.970-6.190z"/><path fill="#34A853" d="M24 48c6.480 0 11.930-2.130 15.890-5.810l-7.730-6c-2.150 1.450-4.920 2.300-8.160 2.300-6.260 0-11.570-4.220-13.470-9.910l-7.980 6.190C6.510 42.620 14.620 48 24 48z"/></svg>${G==='entre'?'Connexion…':'Continuer avec Google'}</button>`; if(el._html!==h||!el.firstElementChild){ el.innerHTML=h; el._html=h; } }); };
function pcGoogle(m){ if(m.erreur){ PC.google=null; renderGoogleButtons(); if(m.erreur!=='annule') toast(String(m.erreur),7000); return; }
  PC.google='entre'; renderGoogleButtons(); Promise.resolve(onGoogleCredential({credential:String(m.jeton)})).finally(()=>{ PC.google=null; renderGoogleButtons(); }); }

/* ---- Les réglages : « Coopô sur ce PC », à la place de « Installer Coopô » ---- */
SET_ICO.appli='<rect x="3" y="4.500" width="18" height="12" rx="2"/><path d="M9 20h6M12 16.500V20"/>';
SET_BODY.appli=function(){ const tg=(k,t,h,v)=>`<div class="toggle"><div><label for="pc-${k}" class="lbl">${t}</label><p class="hint">${h}</p></div><input class="switch" type="checkbox" id="pc-${k}" data-pc-opt="${k}" ${v?'checked':''}></div>`;
  return `<div class="set-card set-pad">${tg('demarrage','Ouvrir Coopô avec Windows',"Quand tu allumes ton PC, il s'ouvre près de l'heure, sans fenêtre.",PC.options.demarrage)}${tg('reste',"Rester ouvert près de l'heure","Quand tu fermes la fenêtre, tu reçois encore tes messages et tes appels.",PC.options.reste)}</div>
    <h3 class="set-h">Tes jeux</h3><div class="set-card set-pad">${tg('voir','Mes mates voient que je joue',"Le nom du jeu et depuis quand, seulement pendant que tu joues. Les autres joueurs ne le voient pas.",pcVoir())}</div>
    <h3 class="set-h">L'appli</h3><div class="set-card">${setRow('Version',PC.maj?`Une nouvelle version est prête : ${esc(PC.maj)}.`:`Coopô pour Windows ${esc(COOPO_PC.v)}${COOPO_PC.essai?' (essai)':''}. Les mises à jour arrivent toutes seules.`,PC.maj?`<button class="btn btn-sm btn-ac" type="button" data-pc="maj">Mettre à jour</button>`:'')}${setRow('Quitter Coopô','Tu ne recevras plus tes messages ni tes appels sur ce PC, jusqu\'à la prochaine ouverture.','<button class="btn btn-sm btn-ghost" type="button" data-pc="quitte">Quitter</button>')}</div>`; };
installHTML=function(){ return '<p class="hint">Tu es déjà dans l\'appli Coopô pour Windows. Merci !</p>'; };
viewApp=function(){ navRemplace('#/parametres/appli'); }; refreshInstallUI=function(){ document.querySelectorAll('[data-install-foot]').forEach(b=>b.hidden=true); };
document.addEventListener('change',e=>{ const i=e.target.closest&&e.target.closest('[data-pc-opt]'); if(!i) return; const k=i.dataset.pcOpt, v=i.checked;
  if(k==='alertes'||k==='voir'){ PC_S[k]=v; pcGarde(); if(k==='voir') pcStatut(); } else { PC.options[k]=v; pcDit({t:'option',a:k,v}); } toast('Préférence enregistrée'); });
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('[data-pc]'); if(!b) return; const q=b.dataset.pc;
  if(q==='google'){ PC.google='attend'; renderGoogleButtons(); pcDit({t:'google',a:'ouvre'}); } else if(q==='google-non'){ PC.google=null; pcDit({t:'google',a:'annule'}); renderGoogleButtons(); }
  else if(q==='maj'){ PC.majEnCours=true; b.disabled=true; b.textContent='Un instant…'; pcDit({t:'maj'}); } else if(q==='quitte') pcDit({t:'quitte'}); });
// Le paiement s'ouvre dans le navigateur du joueur, avec sa barre d'adresse : il voit où il paie. Ici, la page attend la réponse.
function pcPaie(u,tx){ location.href=u; if(dlg.open) dlg.close(); toast('Le paiement s\'ouvre dans ton navigateur',3200); if(tx) setTimeout(()=>{ location.hash='#/paiement/'+encodeURIComponent(tx); },900); }   // l'appli arrête ce départ et ouvre l'adresse dehors (Dehors, Fenetre.cs)

/* ---- Ce que l'appli dit ---- */
const pcBoutons = n => { if(n>=60&&n<=300) document.documentElement.style.setProperty('--pc-bt',Math.ceil(n)+'px'); };   // la place des boutons de la fenêtre
const PC_RECU={
  etat(m){ pcBoutons(m.boutons); Object.assign(PC.options,m.options||{}); PC.coupees=!!m.coupees; PC.actif=!!m.actif; if(m.maj) PC_RECU.maj({v:m.maj}); if(/^#\/parametres/.test(location.hash)) route(); },
  jeux(m){ PC.pret=!!m.pret; PC.caches=+m.caches||0; const L=(Array.isArray(m.liste)?m.liste:[]).map(pcJeu), v={}; L.forEach(j=>(v[j.nom]=v[j.nom]||[]).push(j)); PC.jeux=pcRange(L); pcMaj(); pcStatut(); },
  joue(m){ const id=String(m.id||''); if(id) PC.ouvre=''; PC.joue=id; PC.depuis=+m.depuis||0; const j=pcTrouve(id); if(j) j.dernier=Date.now(); pcMaj(); pcStatut(); },
  ouvert(m){ if(!m.erreur) return; if(PC.ouvre===m.id) PC.ouvre=''; toast(String(m.erreur),4000); pcMaj(); },
  ajoute(m){ if(m.erreur){ toast(String(m.erreur),4000); return; } PC.sur=String(m.id); PC_S.jeu=PC.sur; pcGarde(); if(location.hash!=='#/jeux') location.hash='#/jeux'; else pcMaj(); const j=pcTrouve(PC.sur); toast(`${j?j.nom:'Ton jeu'} est dans ta liste`); app.querySelector('.lj-c.ici')?.scrollIntoView({inline:'nearest',block:'nearest'}); },
  icone(m){ PC.icones[m.id]=/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(String(m.src||''))?m.src:''; if(PC.icones[m.id]) pcMaj(); },
  google:pcGoogle,
  alerte(m){ if(m.quoi==='refuse'){ if(CALL&&CALL.role==='in'&&CALL.status==='ringing') endCall('refused'); return; } if(m.quoi==='repond'){ acceptCall(); return; } const va=String(m.va||''); if(/^#\/[\w/:.-]*$/.test(va)&&va!==location.hash) location.hash=va; },
  fen(m){ pcBoutons(m.boutons); if('actif' in m){ PC.actif=!!m.actif; if(PC.actif) pcDit({t:'range',a:'tout'}); } },
  maj(m){ PC.majEnCours=false; if(m.erreur){ toast("La mise à jour n'a pas pu se faire. Elle sera proposée à la prochaine ouverture.",4000); PC.maj=''; } else PC.maj=String(m.v||''); renderNav(document.body.dataset.route||'accueil'); if(location.hash==='#/parametres/appli') route(); },
  // L'appli se ferme : mes mates voient tout de suite que je suis parti
  async fin(){ try{ const t=[]; if(DB.live&&S.me){ if(S.me.dispo&&S.me.dispo.pc){ S.me.dispo=null; save(); t.push(DB.setDispo(null)); } t.push(DB.setPresence(false)); } await Promise.race([Promise.all(t),new Promise(r=>setTimeout(r,1600))]); }catch(e){} pcDit({t:'fini'}); } };
COOPO_PC.ecoute(m=>{ const f=m&&PC_RECU[m.t]; if(f) protege(()=>f(m)); });

/* ---- L'ouverture ----
   L'appli s'ouvre sur l'accueil, comme le site. Pas encore connecté : sur la connexion, sans la présentation du site. */
try{ if(!localStorage.getItem('coopo_known')) localStorage.setItem('coopo_known','1'); }catch(e){}
addEventListener('DOMContentLoaded',()=>{ refreshInstallUI(); requestAnimationFrame(()=>requestAnimationFrame(()=>{ pcCouleur(); pcDit({t:'pret'}); })); });
