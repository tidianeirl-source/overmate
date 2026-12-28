/* Coopô — js/accueil.js
   L'accueil, « le lobby » (#/accueil) : mes cartes en haut ; celle que je touche remplit la scène, comme sur une console.
   Les fichiers de js/ sont chargés l'un après l'autre par index.html, dans l'ordre de la liste qui s'y trouve.
   Ce sont des scripts classiques (pas des modules) : ce que chacun déclare est partagé avec tous les autres.

   La scène : moi, ceux qui m'écrivent, les demandes, les mates en ligne, puis des joueurs pour moi ; la fiche de la carte ouverte ; « Je suis dispo ».
   Dessous : ce qui m'attend (ou mes dernières conversations), des joueurs pour moi, mes groupes, le prochain tournoi, à la une.
   Rien n'est lu ni enregistré en plus dans Firebase. Styles : bloc coopo-accueil d'index.html (tous les noms commencent par lb-). */
const LB={ vu:'', p:null, rang:0, fixe:false, calme:false, jeu:'', dem:new Set(), non:new Set(), doigt:0, bouge:0, maj:0, voile:0, repos:0 };
/* vu, p, rang : la carte ouverte, son joueur, et sa place dans la rangée · fixe : elle ne change plus toute seule · calme : sa plaque s'est reposée
   jeu : le jeu choisi à côté de « Je suis dispo » · dem : les « Duo ? » envoyés d'ici (la carte reste, avec « Envoyée ») · non : les demandes refusées d'ici
   doigt, bouge : un doigt est posé, quelque chose défile · maj, voile, repos : les minuteries */

/* ---- Les données ---- */
const lbOn = p => dispoActive(p)?2:isOnline(p)?1:0;   // 2 : dispo, 1 : en ligne, 0 : hors ligne
const lbEtat = p => { const r=lbOn(p), t=+p.lastSeen||0; return r===2?String(p.dispo.game||'Dispo'):r?'En ligne':t&&Date.now()-t<30*864e5?shortAgo(t):'Hors ligne'; };
const lbMates = () => matesList().map(p=>({p,r:lbOn(p),at:(lastMsg(p.id)||{}).at||0})).sort((a,b)=>b.r-a.r||b.at-a.at).map(x=>x.p);   // dispo, puis en ligne, puis les derniers à qui j'ai parlé
// Des joueurs pour moi : pas encore mes mates, et de mon groupe d'âge seulement (comme « Chercher un mate »). Dispo ou en ligne : ils passent devant.
const lbPour = () => ranked().filter(({p})=>{ const q=reqWith(p.id); return (!q||(q.status==='pending'&&LB.dem.has(p.id)))&&!LB.non.has(p.id)&&canAsk(p)&&!crossAge(p); }).map(({p,c})=>({p,n:c.pct+[0,12,28][lbOn(p)]})).sort((a,b)=>b.n-a.n).map(x=>x.p);
const lbFlammes = () => matesList().map(p=>({p,f:flameState(p.id)})).filter(x=>x.f&&x.f.count>=FLAME_FROM).sort((a,b)=>(a.f.mine-b.f.mine)||b.f.count-a.f.count);
const lbTournoi = () => { try{ return tournoisAll().find(x=>x.status==='open'&&x.date>Date.now()&&tournoiOpenTo(x)); }catch(e){ return null; } };
// Ce qui m'attend : demandes, messages non lus, flamme à garder ce soir, invitations, groupes
function lbAttend(){ const L=[], M=matesList();
  pendingReceived().sort((a,b)=>(+b.at||0)-(+a.at||0)).forEach(r=>{ const p=PLAYERS.find(x=>x.id===r.from); if(p) L.push({k:'demande',p}); });
  M.filter(p=>S.unread[p.id]&&!rowMuted('c',p.id)).map(p=>({k:'message',p,u:S.unread[p.id],l:lastMsg(p.id)||{}})).sort((a,b)=>(b.l.at||0)-(a.l.at||0)).forEach(x=>L.push(x));
  M.forEach(p=>{ const f=flameState(p.id); if(f&&f.warn&&!f.mine&&f.count>=FLAME_FROM&&!S.unread[p.id]) L.push({k:'flamme',p,f}); });
  gInvites().forEach(g=>L.push({k:'invit',g})); gMine().filter(gLoud).forEach(g=>L.push({k:'groupe',g}));
  return L; }

/* ---- La scène ---- */
// Les cartes, dans l'ordre. Celle qui est ouverte garde sa place, même quand un joueur se connecte ou qu'un message arrive.
function lbCartes(P,W){ const pc=!navPhone(), M=lbMates(), L=[{k:'toi',id:'toi',p:publicMe()}], vu=new Set();
  const add=(p,k,n)=>{ if(vu.has(p.id)) return; vu.add(p.id); L.push({k,id:p.id,p,n:n||0}); };
  W.forEach(x=>{ if(x.k==='message') add(x.p,'mate',x.u); }); W.forEach(x=>{ if(x.k==='demande') add(x.p,'demande'); }); M.filter(lbOn).forEach(p=>add(p,'mate'));
  P.slice(0,Math.max(0,(pc?6:7)-L.length)).forEach(p=>add(p,'match')); M.forEach(p=>add(p,'mate')); P.filter(p=>p.id===LB.vu).forEach(p=>add(p,'match'));   // peu de mates en ligne : des joueurs qui me vont
  const i=L.findIndex(x=>x.id===LB.vu); if(i>0&&LB.rang>0) L.splice(LB.rang,0,L.splice(i,1)[0]);
  return L.slice(0,pc?8:14); }
// La couleur de la scène : huit couleurs unies, assez foncées pour le texte blanc, choisies d'après la photo (jamais de violet)
const LB_FONDS=[[10,'354 74% 35%'],[38,'16 84% 34%'],[72,'33 98% 27%'],[108,'100 58% 25%'],[166,'152 85% 22%'],[202,'190 85% 25%'],[300,'216 74% 38%'],[346,'336 66% 36%'],[361,'354 74% 35%']];
const lbCouleur = p => p?LB_FONDS.find(f=>lbTeinte(p)<f[0])[1]:'0 0% 8%';
const LB_T={};   // la teinte de chaque photo, lue une seule fois
function lbTeinte(p){ const src=p.avatar&&p.avatar.src; if(!src) return pTeinte(p);
  const k=src.length+src.slice(-48); if(LB_T[k]!=null) return LB_T[k]; LB_T[k]=pTeinte(p);
  const i=new Image(); i.onload=()=>{ try{ const c=document.createElement('canvas'); c.width=c.height=16; const x=c.getContext('2d'); x.drawImage(i,0,0,16,16);
    const d=x.getImageData(0,0,16,16).data, B=Array(24).fill(0);   // 24 familles de couleurs : la plus présente gagne, le gris ne compte pas
    for(let j=0;j<d.length;j+=4){ const r=d[j]/255, g=d[j+1]/255, b=d[j+2]/255, M=Math.max(r,g,b), C=M-Math.min(r,g,b); if(C<.14) continue; const h=((M===r?((g-b)/C)%6:M===g?(b-r)/C+2:(r-g)/C+4)*60+360)%360; B[Math.floor(h/15)%24]+=C; }
    const n=B.indexOf(Math.max(...B)); if(B[n]<=2) return; const h=n*15+7; LB_T[k]=h>238&&h<332?(h<290?212:348):h; const s=app.querySelector('.lb'); if(s&&LB.p===p){ s.style.setProperty('--c',lbCouleur(p)); lbVoir(); } }catch(e){} }; i.src=src;
  return LB_T[k]; }

function lbCarte(x,ici){ const p=x.p, moi=x.k==='toi', r=moi?(dispoActive(S.me)?2:0):lbOn(p), nom=esc(moi?'Toi':p.name);
  const tag=x.k==='demande'?'<em class="lb-t blanc">Demande</em>':x.k==='match'?`<em class="lb-t noir">${compat(S.me,p).pct} %</em>`:r===2?'<em class="lb-t">Dispo</em>':'';
  const sous=esc(moi?(r?S.me.dispo.game:'Pas dispo'):x.k==='match'&&r<2?(p.games||[])[0]||'':lbEtat(p));
  return `<button class="lb-c${ici?' ici':''}${moi?' moi':''}${x.k==='mate'&&!r?' off':''}" type="button" data-lb="carte:${esc(x.id)}" aria-pressed="${ici}" aria-label="${nom}, ${sous}${x.n?`, ${x.n} message${x.n>1?'s':''} non lu${x.n>1?'s':''}`:''}${ici?', voir le profil':''}"><span class="lb-i"><span class="lb-ph">${avatar(p,140)}</span>${tag}<span class="lb-n${plqOn(p,ici&&!LB.calme)}">${plq(p)}<b>${nom}</b><small>${r?'<i></i>':''}<span>${sous}</span></small></span></span>${x.n?`<u>${x.n>9?'9+':x.n}</u>`:''}</button>`; }

// La fiche : ce que je peux faire avec la carte ouverte
function lbFiche(x){ const p=x.p, F=lbFlammes(); let s, t, d='', a, c='';
  const k=(gros,petit,lien,mot)=>`<${lien?`a href="${lien}"`:'div'} class="lb-k${mot?' mot':''}">${mot?`<b>${gros}</b>`:`<strong>${gros}</strong>`}<small>${petit}</small></${lien?'a':'div'}>`;
  const b=(quoi,ic,txt)=>`<button class="lb-b plein" type="button" data-lb="${quoi}:${p.id}">${ic}<span>${txt}</span></button>`;
  if(x.k==='toi'){ const on=dispoActive(S.me), M=matesList().length, D=dispoList().length, N=visible().filter(isOnline).length;
    s=on?'Les joueurs te voient':'Ton lobby'; t=on?'Tu es dispo':'Prêt à jouer ?'; d=on?`${esc(S.me.dispo.game)}, jusqu'à ${fmtUntil(S.me.dispo.until)}`:M?'Dis-le, et tes mates te voient.':'Dis-le, et les joueurs te voient.';
    a=`<a class="lb-b plein ch-go" href="#/chercher" data-cherche>${NI.cartes}<span>Chercher<i> un mate</i></span></a><a class="lb-b petit" href="#/inventaire">${NI.sac}<span>Ma plaque</span></a>`;
    c=(N?k(N,'en ligne','#/matchs'):'')+(D?k(D,'dispo','#/matchs'):'')+(F.length?k(`<i>🔥</i>${F.length}`,F.length>1?'flammes':'flamme','#/messages'):M?k(M,M>1?'mates':'mate','#/messages'):''); }
  else{ const r=lbOn(p), cp=compat(S.me,p), n=cp.common.games.length, st=pStatus(p), voir=`<a class="lb-r" href="#/joueur/${p.id}" aria-label="Voir le profil de ${esc(p.name)}" title="Profil">${NI.carte}</a>`;
    t=esc(p.name); d=st?esc(st):x.k==='mate'||!(p.games||[]).length?'':`Joue à ${esc(p.games.slice(0,2).join(' et '))}`; s=r===2?`Dispo · ${esc(p.dispo.game)}`:r?'En ligne':esc(seenTxt(p));
    if(x.k==='mate'){ const m=lastMsg(p.id), f=(F.find(y=>y.p===p)||{}).f;
      a=`<a class="lb-b plein" href="#/messages/${p.id}">${NI.msg}<span>${x.n?'Répondre':'Écrire'}</span></a>${canCall()&&AUTH_LIVE?`<button class="lb-r" type="button" data-lb="appel:${p.id}" aria-label="Appeler ${esc(p.name)}" title="Appel vocal">${NI.tel}</button>`:''}${voir}`;
      c=(m?k(`${m.from==='me'?'Toi : ':''}${esc(m.text||'Nouveau message')}`,esc(ago(m.at)),'#/messages/'+p.id,true):'')+(f?k(`<i>${f.warn?'⏳':'🔥'}</i>${f.count}`,"jours d'affilée"):'')+k(`${cp.pct} %`,'compatible'); }
    else{ c=k(`${cp.pct} %`,'compatible')+k(n,n>1?'jeux en commun':'jeu en commun');
      if(x.k==='demande'){ s='Veut être ton mate'; a=b('oui',NI.envoye,'Accepter')+`<button class="lb-r" type="button" data-lb="non:${p.id}" aria-label="Refuser ${esc(p.name)}" title="Refuser">${NI.croix}</button>`+voir; }
      else{ if(!r) s='Un joueur pour toi'; a=(reqWith(p.id)?'<span class="lb-b fait"><span>Demande envoyée</span></span>':b('duo',NI.mateplus,'Duo ?'))+voir; } } }
  const l=x.k==='toi'?0:p.name.length, z=!l?.86:l<=9?1:l<=12?.86:l<=15?.72:l<=18?.6:.46;   // un long pseudo s'écrit plus petit
  return `<div class="lb-x"><p class="lb-s">${s}</p><h2 style="--z:${z}">${t}</h2>${d?`<p class="lb-d">${d}</p>`:''}<div class="lb-a">${a}</div></div>${c?`<div class="lb-ks">${c}</div>`:''}`; }

function lbJouer(){ const on=dispoActive(S.me), j=S.me.games.length?S.me.games:GAMES.slice(0,8);
  return on?`<div class="lb-go on"><span class="dot-live"></span><div><b>Tu es dispo · ${esc(S.me.dispo.game)}</b><small>Jusqu'à ${fmtUntil(S.me.dispo.until)}</small></div><button type="button" id="dispo-stop">Arrêter</button></div>`
    :`<div class="lb-go"><label class="lb-j"><span class="sr-only">Le jeu</span><select data-lb-jeu>${j.map(g=>`<option${g===LB.jeu?' selected':''}>${esc(g)}</option>`).join('')}</select>${NI.bas}</label><button class="lb-play" type="button" id="dispo-go">${NI.eclair}Je suis dispo</button></div>`; }

function lbScene(L,x){ const h=new Date().getHours(), n=matesList().filter(lbOn).length;
  return `<section class="lb${x.k==='toi'?' toi':''}" style="--c:${lbCouleur(LB.p)}" aria-label="Mon lobby"><header class="n-h"><div class="lb-h"><h1${S.me.name.length>9?' class="long"':''}>${h<5?'Bonsoir':h<12?'Bonjour':h<18?'Salut':'Bonsoir'} ${esc(S.me.name)}</h1><p>${n?`${n} mate${n>1?'s':''} dans le lobby`:'Ton lobby attend ses joueurs'}</p></div><a class="n-rond" href="#/recherche" aria-label="Chercher un joueur" title="Chercher un joueur">${NI.cherche}</a></header>`
    +`<div class="lb-l" data-bande="cartes">${L.map(y=>lbCarte(y,y===x)).join('')}<a class="lb-c plus" href="#/chercher" data-cherche><span>${NI.cartes}<b>Chercher un mate</b></span></a></div>`
    +`<div class="lb-bas"><div class="lb-f">${lbFiche(x)}</div>${lbJouer()}</div></section>`; }

/* ---- Dessous ---- */
const lbPhoto = (p,s) => `<span class="n-ph">${avatar(p,s)}${lbOn(p)?'<i></i>':''}</span>`;
const lbTitre = (t,lien='') => `<div class="n-t"><span>${t}</span>${lien}</div>`;
function lbLigne(x){ const p=x.p, g=x.g, nom=`<b><span>${esc((p||g).name)}</span>${p?modBadge(p):''}</b>`;
  if(x.k==='demande') return `<div class="n-l n-d"><a class="n-lk" href="#/joueur/${p.id}">${lbPhoto(p,44)}<div>${nom}<small>Veut être ton mate</small></div></a>${navPhone()?`<button class="n-rond lb-oui" type="button" data-lb="oui:${p.id}" aria-label="Accepter ${esc(p.name)}">${NI.envoye}</button>`:`<button class="btn btn-sm btn-ac" type="button" data-lb="oui:${p.id}">Accepter</button>`}</div>`;
  if(x.k==='message') return `<a class="n-l neuf" href="#/messages/${p.id}">${lbPhoto(p,44)}<div>${nom}<small>${esc(x.l.text||'Nouveau message')}</small></div><span class="n-fin">${x.l.at?`<time>${shortAgo(x.l.at)}</time>`:''}<span class="n-pt">${x.u>99?'99+':x.u}</span></span></a>`;
  if(x.k==='flamme') return `<a class="n-l neuf" href="#/messages/${p.id}">${lbPhoto(p,44)}<div>${nom}<small>Écris avant minuit</small></div><span class="lb-fl">⏳ ${x.f.count}</span></a>`;
  if(x.k==='invit') return `<div class="n-l n-d"><span class="n-lk">${gAvatar(g,44)}<div>${nom}<small>T'invite dans le groupe</small></div></span><button class="btn btn-sm btn-ac" type="button" data-gjoin="${esc(g.id)}">Rejoindre</button></div>`;
  return `<a class="n-l neuf" href="${gHref(g.id)}">${gAvatar(g,44)}<div>${nom}<small>Nouveaux messages</small></div><i class="n-neuf" aria-hidden="true"></i></a>`; }
const lbFlamme = ({p,f}) => `<a class="n-l" href="#/messages/${p.id}">${lbPhoto(p,36)}<div><b><span>${esc(p.name)}</span></b><small>${f.done?"Validée aujourd'hui":f.mine?'Attend sa réponse':"À toi d'écrire"}</small></div><span class="lb-fl">${f.warn?'⏳':'🔥'} ${f.count}</span></a>`;
// Un joueur pour moi : sa photo, notre compatibilité, et « Duo ? »
function lbJoueur(p){ const r=lbOn(p);
  return `<div class="lb-p" data-cle="${p.id}"><a href="#/joueur/${p.id}"><span class="lb-ph">${avatar(p,96)}</span><em>${compat(S.me,p).pct}<small>%</small></em><span class="lb-pn${plqOn(p)}">${plq(p)}<b>${esc(p.name)}</b><small>${r?'<i></i>':''}<span>${esc(r===2?p.dispo.game:(p.games||[])[0]||'')}</span></small></span></a>${reqWith(p.id)?'<span class="lb-pa fait">Envoyée</span>':`<button class="lb-pa" type="button" data-lb="duo:${p.id}" aria-label="Duo avec ${esc(p.name)} ?">Duo ?</button>`}</div>`; }
function lbGroupe(g){ const n=gOn(g), u=gLoud(g), m=g.members.length, t=u?'Nouveaux messages':n?`${n} en ligne`:`${m} membre${m>1?'s':''}`;
  return `<a class="lb-g${u?' neuf':''}" href="${gHref(g.id)}" aria-label="${esc(g.name)}, ${t}">${cmBanner(g)}<small>${u?'<i class="r"></i>':n?'<i></i>':''}${t}</small></a>`; }
function lbConcours(t){ const d=new Date(t.date); return `<a class="lb-e" href="#/groupes/tournois"><span class="lb-ed"><strong>${d.getDate()}</strong>${esc(d.toLocaleDateString('fr-FR',{month:'short'}))}</span><span><small>Tournoi · ${esc(t.game)}</small><b>${esc(t.title)}</b><small>${(t.players||[]).length}/${+t.max||0} inscrits</small></span><i>${NI.coupe}</i></a>`; }
/* À la une : ce qui te sert d'abord, une annonce, les nouveautés, le parrainage, puis une astuce (une différente chaque jour).
   Une nouveauté disparaît toute seule après sa date. Pour en ajouter une : L.push({ t:titre, s:petite phrase, ic:dessin ou plq:plaque, a:attributs du lien ou du bouton }). */
function lbUne(){ const L=[], sk=S.skin, rn=(S.rewards||{}).referrals||0, neuf=j=>Date.now()<Date.parse(j+'T23:59:59Z'); let nt=false; try{ nt='Notification' in window&&Notification.permission!=='denied'&&!(S.notifyOn&&Notification.permission==='granted'); }catch(e){}
  if(nt) L.push({ic:NI.cloche,t:'Active les notifications',s:'Même quand Coopô est fermée',a:'href="#/parametres/notifications"'});
  if(!Object.values(S.me.tags||{}).some(Boolean)) L.push({ic:NI.carte,t:'Ajoute tes pseudos en jeu',s:'Tes mates te retrouvent',a:'href="#/profil/modifier"'});
  annoncesAll().filter(a=>!isMine(a)).slice(0,1).forEach(a=>{ const p=PLAYERS.find(x=>x.id===a.by), n=+a.need||1; L.push({ic:NI.annonce,t:`${esc(p?p.name:a.byName||'Un joueur')} cherche ${n} joueur${n>1?'s':''}`,s:esc(a.game),a:'href="#/groupes/annonces"'}); });
  if(neuf('2027-01-31')) L.push({plq:'lagune',t:'Les plaques changent de look',s:'De petits décors qui bougent',a:'href="#/boutique/plaques"'});
  if(rn<REF_REWARD.all){ const r=REF_REWARD.all-rn; L.push({ic:NI.cadeau,t:rn?`Plus que ${r} ami${r>1?'s':''} pour tous les thèmes`:'Invite un ami, gagne un thème',s:rn?`Déjà ${rn} sur ${REF_REWARD.all}`:`Tu gagnes le thème ${esc(SKINS[REF_REWARD.one].label)}`,a:'data-ref-share'}); }
  if(canCall()&&neuf('2027-01-31')) L.push({ic:NI.tel,t:"Appelle jusqu'à 4 mates",s:'Touche « Ajouter » en appel',a:'href="#/messages"'});
  if(neuf('2027-01-15')) L.push({ic:'<i class="lb-bw"></i>',t:sk==='defaut'?'Essaie le thème Sombre':sk==='sombre'?'Repasse en clair':'Coopô en noir et blanc',s:sk==='defaut'||sk==='sombre'?'Un appui pour changer':'Voir mes thèmes',a:sk==='defaut'?'data-use-skin="sombre"':sk==='sombre'?'data-use-skin="defaut"':'href="#/inventaire"'});
  L.push([{ic:NI.annonce,t:'Publie une annonce',s:'« Je cherche 2 joueurs ce soir »',a:'href="#/groupes/annonces"'},{ic:NI.membres,t:'Crée ton groupe',s:'Messages, vocaux et appels',a:'href="#/groupe"'},{ic:PIN_SVG,t:'Épingle tes mates préférés',s:'Garde le doigt sur un mate',a:'href="#/messages"'}][Math.floor(Date.now()/864e5)%3]);
  return L.slice(0,navPhone()?6:4).map(x=>{ const b=x.a.startsWith('href')?'a':'button', P=x.plq?{plate:x.plq}:null; return `<${b}${b==='a'?'':' type="button"'} class="lb-u${P?plqOn(P):''}" ${x.a}>${P?plq(P):`<i class="lb-ui">${x.ic}</i>`}<span><b>${x.t}</b><small>${x.s}</small></span></${b}>`; }).join(''); }

function lbSous(L,P,W){ const pc=!navPhone(), F=pc?lbFlammes().slice(0,3):[], C=W.length?[]:mTri().filter(p=>lastMsg(p.id)).slice(0,pc?5:3), G=gPinSort(gMine()).slice(0,6), T=lbTournoi();
  const R0=P.filter(p=>!L.some(x=>x.id===p.id)||LB.dem.has(p.id)), R=(R0.length>2?R0:P).slice(0,pc&&(W.length||C.length)?6:8);   // d'abord ceux qui ne sont pas déjà sur la scène
  const att=W.length||C.length?`<section class="lb-att">${W.length?lbTitre(`Ce qui t'attend – ${W.length}`,'<a href="#/messages">Messages</a>'):lbTitre('Messages','<a href="#/messages">Tout voir</a>')}<div class="n-lignes">${W.slice(0,pc?5:4).map(lbLigne).join('')||C.map(p=>mLigne(p,'')).join('')}</div>${F.length?`<div class="lb-fla">${lbTitre('Flammes')}${F.map(lbFlamme).join('')}</div>`:''}</section>`:'';
  const jou=`<section class="lb-pour" id="dispo">${lbTitre('Des joueurs pour toi','<a href="#/matchs">Tout voir</a>')}${R.length?`<div class="n-bande" data-bande="joueurs">${R.map(lbJoueur).join('')}</div>${pc?'':`<a class="lb-ch" href="#/chercher" data-cherche>${NI.cartes}Chercher un mate</a>`}`:'<div class="n-bloc"><p>Pas de nouveau joueur pour l\'instant. Invite tes amis : chaque inscrit peut devenir ton mate.</p><button class="btn btn-sm btn-ac" type="button" data-ref-share>Inviter mes amis</button></div>'}</section>`;
  const grp=G.length?`<section class="lb-grp">${lbTitre('Mes groupes','<a href="#/groupes/communautes">Explorer</a>')}<div class="n-bande" data-bande="groupes">${G.map(lbGroupe).join('')}</div></section>`:'';
  return `<div class="n-corps lb-sous${att?'':' seul'}">${att}${jou}<div class="lb-cote">${grp}${T?lbConcours(T):''}</div><section class="lb-une">${lbTitre('À la une')}<div class="n-bande" data-bande="une">${lbUne()}</div></section></div>`; }

/* ---- La page ---- */
function viewHome(){ if(!S.me) return needProfile('Accueil');
  if(DB.live&&DB._loaded) DB.refreshPlayers().then(ch=>{ if(ch) lbMaj(0); }).catch(()=>{});
  lbDessine(); }
function lbDessine(choix){   // choix : la carte que je viens de toucher
  const av=document.querySelector('.home'), meme=!!av&&app.contains(av);   // av : l'accueil déjà affiché, ou celui qui attend sous une conversation
  if(!av&&!FIL.recul){ Object.assign(LB,{vu:'',rang:0,fixe:false}); LB.dem.clear(); }   // on arrive : aucune carte n'est encore choisie. En revenant en arrière, on retrouve la même.
  const P=lbPour(), W=lbAttend(), L=lbCartes(P,W), avant=LB.vu;
  const x=(choix&&L.find(y=>y.id===choix))||(LB.fixe&&L.find(y=>y.id===avant))||L.find(y=>y.n)||L[0];   // en arrivant : quelqu'un m'a écrit, sa carte est déjà ouverte ; sinon, la mienne
  const neuve=!meme||x.id!==avant; if(neuve) LB.calme=false;
  LB.vu=x.id; LB.p=x.k==='toi'?null:x.p; LB.rang=L.indexOf(x); LB.fixe=LB.fixe||!!choix||!!DB._notifReady||!AUTH_LIVE;   // tant que mes messages ne sont pas lus, la carte peut encore changer toute seule
  const h=lbScene(L,x)+lbSous(L,P,W);
  if(meme){ const t=LB_VIDE.appendChild(av.cloneNode(false)), f=document.activeElement; t.innerHTML=h; lbChange(av,t); t.remove(); if(f!==document.activeElement&&av.contains(f)) f.focus({preventScroll:true}); }
  else{ const bandes=av?[...av.querySelectorAll('[data-bande]')].map(b=>[b.dataset.bande,b.scrollLeft]):[];
    app.innerHTML=`<div class="wrap page n-page home">${h}</div>`; bandes.forEach(([k,g])=>{ const b=app.querySelector(`[data-bande="${k}"]`); if(b&&g) b.scrollLeft=g; }); }
  gInvWire(app,()=>lbMaj(0)); if(neuve&&!(av&&!meme&&x.id===avant)) lbCentre(!!choix); if(neuve) lbRepos(); lbVoir();
  if(choix&&neuve){ const f=app.querySelector('.lb-f'); void f.offsetWidth; f.classList.add('va'); } }
// La page devient la nouvelle, et ce qui n'a pas changé n'est pas touché : les photos ne clignotent pas, les rangées et le clavier restent où ils sont
const LB_VIDE=document.createElement('template').content;   // la nouvelle page se prépare ici : le navigateur n'y charge pas les photos une seconde fois
const lbCle = n => n.nodeType!==1?'#':n.tagName+(n.dataset.cle||n.dataset.lb||n.dataset.bande||n.getAttribute('href')||String(n.getAttribute('class')).split(' ')[0]);
function lbChange(a,b){ if(a.isEqualNode(b)) return; if(a.nodeType!==1){ a.nodeValue=b.nodeValue; return; }
  [...a.attributes].forEach(x=>{ if(!b.hasAttribute(x.name)) a.removeAttribute(x.name); }); [...b.attributes].forEach(x=>{ if(a.getAttribute(x.name)!==x.value) a.setAttribute(x.name,x.value); });
  const L=[...b.childNodes], C=L.map(lbCle); let x=a.firstChild; const ote=()=>{ const s=x.nextSibling; x.remove(); x=s; };
  L.forEach((n,i)=>{ while(x&&!C.includes(lbCle(x),i)) ote(); let y=x; while(y&&lbCle(y)!==C[i]) y=y.nextSibling;   // y : la même chose dans l'ancienne page. Elle reste, ou elle change de place.
    if(!y) a.insertBefore(n,x); else{ if(y===x) x=x.nextSibling; else a.insertBefore(y,x); lbChange(y,n); } });
  while(x) ote(); }
// La carte ouverte vient au milieu de la rangée (--w0 et --w1 : les largeurs écrites dans les styles, car les cartes sont en train de changer de taille)
function lbCentre(doux){ const b=app.querySelector('.lb-c.ici'), r=b&&b.parentNode; if(!r||r.scrollWidth<=r.clientWidth) return; const cs=getComputedStyle(r), w=n=>parseFloat(cs.getPropertyValue(n))||0;
  r.scrollTo({left:Math.max(0,20+LB.rang*(w('--w0')+8)+w('--w1')/2-r.clientWidth/2),behavior:doux&&!reduced()?'smooth':'auto'}); }
// La plaque de la carte ouverte bouge 8 s, puis se repose sur son image fixe (batterie)
function lbRepos(){ clearTimeout(LB.repos); LB.repos=setTimeout(()=>{ LB.calme=true; app.querySelectorAll('.lb .plq-live').forEach(n=>n.classList.remove('plq-live')); },8000); }
/* De nouvelles données (message, demande, flamme, joueur en ligne…) : l'accueil se met à jour tout seul, mais jamais sous un doigt, pendant que ça défile, ou quand la liste des jeux est ouverte */
const lbOccupe = () => (LB.doigt&&Date.now()-LB.doigt<8000)||Date.now()-LB.bouge<450||!!app.querySelector('.lb-j select:focus');
function lbMaj(ms=150){ clearTimeout(LB.maj); if(!document.body.classList.contains('is-home')) return;
  LB.maj=setTimeout(()=>{ if(!S.me||!app.querySelector('.home')) return; if(lbOccupe()||navBusy()||dlg.open) lbMaj(500); else lbDessine(); },ms); }
// Téléphone : sous mon profil et la cloche, le bas de la page se fond dans la couleur de la scène tant qu'elle est derrière eux
function lbVoile(){ LB.voile=0; const s=app.querySelector('.lb'), b=document.body; if(!s||!CQ_TEL.matches){ b.classList.remove('lb-sur','lb-bord'); return; }
  const reste=s.getBoundingClientRect().bottom-PAN.getBoundingClientRect().bottom; b.classList.toggle('lb-sur',reste>-6); b.classList.toggle('lb-bord',reste<=-6&&reste>-92); b.style.setProperty('--lb-f',getComputedStyle(s).getPropertyValue('--fond')); }
const lbVoir = () => { if(!LB.voile) LB.voile=requestAnimationFrame(lbVoile); };

/* ---- Les gestes ---- */
const LB_FAIT={
  carte:id=>{ if(id!==LB.vu) lbDessine(id); else location.hash=id==='toi'?'#/profil':'#/joueur/'+id; },   // un second appui sur la carte ouverte : le profil
  oui:id=>{ answerRequest(id,true); lbDessine(); },
  non:id=>{ LB.non.add(id); LB.vu=''; answerRequest(id,false); lbDessine(); },
  duo:id=>{ const p=PLAYERS.find(x=>x.id===id); if(!p||!canAsk(p)||reqWith(id)) return; LB.dem.add(id); sendRequest(p); lbDessine(); },
  appel:id=>startCall(id,'audio')
};
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('.home [data-lb]'); if(!b) return; const [quoi,id]=b.dataset.lb.split(':'); LB_FAIT[quoi](id); });
document.addEventListener('change',e=>{ const s=e.target; if(!s.matches||!s.matches('[data-lb-jeu]')) return; LB.jeu=s.value; let clavier=false; try{ clavier=s.matches(':focus-visible'); }catch(er){} if(!clavier) s.blur(); });   // choisi au doigt ou à la souris : la page peut de nouveau se mettre à jour
['touchstart','mousedown'].forEach(n=>document.addEventListener(n,e=>{ if(e.target.closest&&e.target.closest('.home')){ LB.doigt=Date.now(); LB.fixe=true; } },{passive:true}));   // « touch » et pas « pointer » : le navigateur annule celui-ci dès que ça défile, même si le doigt reste posé
['touchend','touchcancel','mouseup'].forEach(n=>addEventListener(n,()=>{ if(LB.doigt){ LB.doigt=0; LB.bouge=Date.now(); } },{passive:true}));
document.addEventListener('scroll',e=>{ LB.bouge=Date.now(); if(e.target===PAN&&document.body.classList.contains('is-home')) lbVoir(); },{capture:true,passive:true});
addEventListener('resize',lbVoir);
if(CQ_TEL.addEventListener) CQ_TEL.addEventListener('change',()=>lbMaj(0));   // téléphone ou ordinateur : ce ne sont pas les mêmes cartes
