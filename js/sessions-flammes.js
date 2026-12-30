/* Coopô — js/sessions-flammes.js
   Sessions d'un soir, flammes des mates.
   Les fichiers de js/ sont chargés l'un après l'autre par index.html, dans l'ordre de la liste qui s'y trouve.
   Ce sont des scripts classiques (pas des modules) : ce que chacun déclare est partagé avec tous les autres. */
/* ---- Sessions d'un soir (anciennes « escouades ») ---- */
const allSquads = () => [...DEMO_SQUADS,...S.squads].filter(s=>!S.hidden.includes(s.owner)&&!S.blocked.includes(s.owner)).sort((a,b)=>b.at-a.at);   // v7 — les sessions de tous les âges
const squadMembers = s => [...s.members,...(S.joined.includes(s.id)&&!s.members.includes('me')?['me']:[])];
function viewGroupsTab(){
  const sq=allSquads(), me=S.me;
  app.innerHTML=`<div class="wrap page n-page n-large">${boardHead('sessions','Monte une équipe pour un jour et un créneau précis.',me?'<button class="btn btn-ac" id="newsq">Créer une session</button>':'<a class="btn btn-ac" href="#/inscription">Créer mon compte</a>')}
    <div class="n-corps grid">${sq.length?sq.map(s=>{ const mem=squadMembers(s), full=mem.length>=s.slots, inn=mem.includes('me'), mine=s.owner==='me';
      return `<article class="mcard squad" style="--c:var(--pk)"><div class="sq-top"><span class="sq-game">${esc(s.game)}</span><span class="sq-slots ${full?'full':''}">${mem.length}/${+s.slots||0} ${full?'· Complet':'places'}</span></div>
        <h3>${esc(s.title)}</h3>${s.desc?`<p class="muted">${esc(s.desc)}</p>`:''}
        <dl class="facts"><div><dt>Quand</dt><dd>${L(DAYS,s.day)} · ${L(HOURS,s.hour)}</dd></div><div><dt>Vocal</dt><dd>${s.voice?'Oui':'Non'}</dd></div></dl>
        <div class="sq-mem">${mem.map(m=>m==='me'?avatar(S.me,30):(x=>x?`<a href="#/joueur/${x.id}" title="${esc(x.name)}">${avatar(x,30)}</a>`:'')(PLAYERS.find(x=>x.id===m))).join('')}</div>
        <div class="sq-act">${mine?`<button class="btn btn-sm btn-danger" data-del="${esc(s.id)}">Supprimer</button>`:inn?`<button class="btn btn-sm" data-leave="${esc(s.id)}">Quitter</button>`:full?'':`<button class="btn btn-sm btn-ac" data-join="${esc(s.id)}">Rejoindre</button>`}</div></article>`; }).join('')
      :'<div class="empty" style="grid-column:1/-1"><h3>Aucune session pour le moment</h3><p class="muted">Sois le premier à en proposer une.</p></div>'}</div></div>`;
  document.getElementById('newsq')?.addEventListener('click',newSquad);
  app.querySelectorAll('[data-join]').forEach(b=>b.onclick=()=>{ if(!S.me){ location.hash='#/inscription'; return; } S.joined.push(b.dataset.join); save(); DB.joinSquad(b.dataset.join,true); toast('Tu as rejoint la session'); viewGroupsTab(); });
  app.querySelectorAll('[data-leave]').forEach(b=>b.onclick=()=>{ S.joined=S.joined.filter(x=>x!==b.dataset.leave); save(); DB.joinSquad(b.dataset.leave,false); viewGroupsTab(); });
  app.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{ S.squads=S.squads.filter(x=>x.id!==b.dataset.del); save(); DB.deleteSquad(b.dataset.del); toast('Session supprimée'); viewGroupsTab(); });
}
function newSquad(){
  const opt=(arr,sel)=>arr.map(([v,l])=>`<option value="${esc(v)}" ${sel===v?'selected':''}>${esc(l)}</option>`).join('');
  modal(`<h3>Créer une session</h3><div class="form" style="margin-top:12px">
    <div class="field"><label for="sq-g">Jeu</label><select id="sq-g">${opt([...new Set([...S.me.games,...GAMES])].map(g=>[g,g]),S.me.games[0])}</select></div>
    <div class="field"><label for="sq-t">Titre</label><input id="sq-t" type="text" maxlength="60" placeholder="ex. Squad ranked ce soir"></div>
    <div class="two"><div class="field"><label for="sq-d">Jour</label><select id="sq-d">${opt(DAYS,S.me.days[0]||'sam')}</select></div><div class="field"><label for="sq-h">Créneau</label><select id="sq-h">${opt(HOURS,S.me.hours[0])}</select></div></div>
    <div class="two"><div class="field"><label for="sq-s">Places (toi compris)</label><select id="sq-s">${opt([['2','2'],['3','3'],['4','4'],['5','5'],['6','6']],'4')}</select></div><div class="field"><label for="sq-v">Vocal</label><select id="sq-v"><option value="1">Oui</option><option value="0">Non</option></select></div></div>
    <div class="field"><label for="sq-x">Description (facultatif)</label><textarea id="sq-x" rows="2" maxlength="200" placeholder="Niveau attendu, objectif, règles…"></textarea></div>
    <p class="err" id="sq-e"></p></div>
    <div class="dlg-actions"><button class="btn btn-ghost" data-close>Annuler</button><button class="btn btn-ac" id="sq-ok">Créer la session</button></div>`,
    d=>d.querySelector('#sq-ok').onclick=()=>{ const t=d.querySelector('#sq-t').value.trim(); if(t.length<3){ d.querySelector('#sq-e').textContent='Donne un titre à ta session.'; return; }
      if(myGroupNow()==='minor'&&hasPhone(t+' '+d.querySelector('#sq-x').value)){ d.querySelector('#sq-e').textContent='Pour ta sécurité, pas de numéro de téléphone dans une session.'; return; }
      const s={id:'q'+Date.now(),owner:'me',game:d.querySelector('#sq-g').value,title:t,day:d.querySelector('#sq-d').value,hour:d.querySelector('#sq-h').value,slots:+d.querySelector('#sq-s').value,voice:d.querySelector('#sq-v').value==='1',desc:d.querySelector('#sq-x').value.trim(),members:['me'],ageGroup:ageGroup(S.me),at:Date.now()};
      S.squads.push(s); save(); DB.saveSquad(s); d.close(); toast('Session créée'); viewGroupsTab(); });
}

/* =========================================================
   FLAMMES : deux mates qui s'écrivent chaque jour gardent une flamme 🔥 (comme sur Snapchat ou TikTok)
   Firestore : streaks/{uidA_uidB} = { members:[a,b], last:{uid:jour}, both:jour, count:n }
   - « jour » = numéro du jour à l'heure d'Abidjan (UTC, pas de changement d'heure). C'est l'heure du SERVEUR qui compte :
     les règles Firestore refusent toute écriture qui ne correspond pas au jour réel, et n'acceptent une écriture
     que dans le même envoi qu'un vrai message. On ne peut donc pas tricher en changeant l'heure de son téléphone.
   - both = dernier jour où les DEUX ont écrit ; count = nombre de jours d'affilée à ce moment-là.
   ========================================================= */
const AILE='<i class="ai" aria-hidden="true"></i>';   // v95 — à l'écran, la flamme est devenue une aile, dessinée pour Coopô (--aile, dans les styles). Dans le code et dans la base, rien n'a changé de nom : streaks, flame…
const FLAME_STEPS=[10,30,100,365], FLAME_FROM=2, FLAME_WARN_HOUR=18;   // la flamme s'affiche à partir de 2 jours ; sablier à partir de 18 h si la journée n'est pas validée
let DAY_SHIFT=0;   // si l'horloge du téléphone est fausse, le serveur refuse la flamme : on se recale d'un jour (voir DB.sendMessage)
const dayNow = () => Math.floor(Date.now()/86400000)+DAY_SHIFT;
/* v96 — L'essai des ailes, pour les modérateurs (Aki : « fait en sorte qu'on puisse tester le système de flamme en nous les donnant nous-mêmes »). La carte est dans la page Modération.
   On choisit un mate, un nombre de jours et où en est la journée : l'aile s'affiche partout comme une vraie, sur cet écran seulement.
   Rien n'est enregistré, et l'essai n'entre jamais dans S.streaks : DB.sendMessage s'en sert pour compter les jours, un vrai message écrirait donc un faux nombre dans la base. */
const AILE_E={ id:'', n:10, e:'fait', on:false };   // le mate, les jours, la journée, et si l'essai est en cours. En mémoire : tout s'en va quand Coopô se ferme ou quand on se déconnecte
const AILE_JOUR={ fait:{t:"C'est validé",done:true,mine:true,his:true,warn:false}, moi:{t:"À moi d'écrire",done:false,mine:false,his:true,warn:false}, lui:{t:"À mon mate d'écrire",done:false,mine:true,his:false,warn:false}, fin:{t:"Elle va s'envoler",done:false,mine:false,his:true,warn:true} };
// vraie : sans l'essai (les rappels de flameCheck, qui s'enregistrent, ne parlent que des vraies ailes)
function flameState(id,vraie){ if(!vraie&&AILE_E.on&&AILE_E.id===id&&isAdmin()) return {count:AILE_E.n,alive:true,...AILE_JOUR[AILE_E.e]};
  const s=(S.streaks||{})[id]; if(!s||!AUTH_LIVE) return null; const t=dayNow(), me=DB.uid();
  const alive=s.both>=t-1&&s.count>0, done=s.both===t, mine=(s.last||{})[me]===t, his=(s.last||{})[id]===t;
  return { count:alive?s.count:0, alive, done, mine, his, warn:alive&&!done&&new Date().getUTCHours()>=FLAME_WARN_HOUR }; }
function flameTag(id){ const f=flameState(id); if(!f||f.count<FLAME_FROM) return '';
  return `<span class="flame${f.warn?' warn':''}" title="${f.count} jours d'affilée${f.warn?' · elle va s\'envoler à minuit':''}">${f.warn?'⏳':AILE}<b>${f.count}</b></span>`; }
// Phrase d'état sous une conversation
function flameHint(id,name){ const f=flameState(id); if(!f) return '';
  if(f.count>=FLAME_FROM&&!f.done) return `${f.warn?'⏳':AILE} ${f.mine?`${esc(name)} doit t'écrire`:f.his?'Réponds':'Écrivez-vous tous les deux'} avant minuit (heure d'Abidjan) pour garder votre aile de ${f.count} jours.`;
  if(f.count>=FLAME_FROM) return `${AILE} ${f.count} jours d'affilée. C'est validé pour aujourd'hui.`;
  if(f.count===1&&!f.done) return `Écrivez-vous encore aujourd'hui tous les deux pour gagner une aile ${AILE}`;
  return ''; }
// Palier atteint (10, 30, 100, 365 jours) : petite fête. v75 — plus de plaque à gagner (choix d'Aki) ; ceux qui en ont gagné une la gardent.
function flameMilestone(id){ const s=(S.streaks||{})[id]; if(!s||s.both<dayNow()-1) return;
  S.flameSeen=S.flameSeen||{}; const seen=S.flameSeen[id]||0, step=FLAME_STEPS.filter(n=>s.count>=n).pop(); if(!step) return;
  if(seen>=step) return; S.flameSeen[id]=step; save();
  if(s.count!==step||!DB._streakReady) return;   // on ne fête que le jour même du palier
  setTimeout(()=>flameFete(id,step),600); }
function flameFete(id,step){ const p=PLAYERS.find(x=>x.id===id); try{ burst(innerWidth/2,innerHeight*.4); }catch(e){}
  modal(`<div class="flame-party"><span class="flame-big ai" aria-hidden="true"></span><h3>${step} jours d'affilée${p?` avec ${esc(p.name)}`:''} !</h3>
    <p class="muted">Vous vous êtes écrit chaque jour pendant ${step} jours. Continuez comme ça !</p></div>
    <div class="dlg-actions"><button class="btn btn-ghost" data-close>Fermer</button><a class="btn btn-ac" href="#/messages/${encodeURIComponent(id)}" data-close>Écrire${p?` à ${esc(p.name)}`:''}</a></div>`); }
const flameRappel = (n,p) => `⏳ Ton aile de ${n} jours avec ${p.name} s'envole à minuit : écris-lui !`;
// Rappel : une flamme va s'éteindre et c'est à moi d'écrire (une fois par jour et par mate, quand Coopô est ouvert)
function flameCheck(){ if(!AUTH_LIVE||!S.me||new Date().getUTCHours()<FLAME_WARN_HOUR) return; const t=dayNow(); S.flameNudged=S.flameNudged||{};
  Object.keys(S.streaks||{}).forEach(id=>{ const f=flameState(id,true), p=PLAYERS.find(x=>x.id===id); if(!f||!p||!isMate(id)||f.count<FLAME_FROM||f.done||f.mine||S.flameNudged[id]===t) return;
    S.flameNudged[id]=t; const n={type:'flame',from:id,text:flameRappel(f.count,p)};
    notify({...n,toast:location.hash!=='#/messages/'+id}); deviceNotify(n); }); save(); }
setInterval(flameCheck,20*60e3);   // tourne aussi quand l'appli est en arrière-plan : c'est là que la notification du téléphone sert
/* ---- v96 — La carte « Les ailes » de la page Modération ---- */
function aileCorps(){ const a=AILE_E, M=mTri(), p=M.find(x=>x.id===a.id)||M[0]; if(!p||p.id!==a.id) Object.assign(a,{id:p?p.id:'',on:false});   // le mate choisi n'est plus là : l'essai s'arrête
  const dit=`<div class="admin-head"><div><b>Essayer les ailes</b><span class="muted">${p?"Donne-toi une aile avec un mate, pour voir comment elle s'affiche. Elle ne se voit que sur ton écran : rien n'est enregistré, et votre vraie aile ne change pas.":"Il te faut au moins un mate pour en essayer une."}</span></div></div>`; if(!p) return dit;
  const choix=(k,nom,L)=>`<div class="field"><label for="ai-${k}">${nom}</label><select id="ai-${k}" data-k="${k}">${L.map(([v,t])=>`<option value="${esc(String(v))}"${v===a[k]?' selected':''}>${esc(t)}</option>`).join('')}</select></div>`;
  const J=[...new Set([FLAME_FROM,...FLAME_STEPS.flatMap(n=>[n-1,n]),a.n])].sort((x,y)=>x-y);   // chaque palier, et la veille
  return dit+`<div class="tk-essai">${choix('id','Avec',M.map(x=>[x.id,x.name]))}${choix('n',"Jours d'affilée",J.map(n=>[n,n+' jours']))}${choix('e',"Aujourd'hui",Object.entries(AILE_JOUR).map(([k,x])=>[k,x.t]))}${a.on?'':'<button class="btn btn-sm btn-ac" type="button" id="ai-go">Me donner cette aile</button>'}</div>
    ${a.on?`<p class="ai-dit" role="status">${flameTag(a.id)}<span>Essai en cours avec ${esc(p.name)}.</span></p><div class="nact"><button class="btn btn-sm btn-ac" type="button" id="ai-plus">Un jour de plus</button><a class="btn btn-sm" href="#/messages/${esc(a.id)}">Voir la conversation</a><button class="btn btn-sm" type="button" id="ai-fin">Arrêter l'essai</button></div>`:''}`; }
const aileCarte = () => `<h3 class="on-world adm-h">Les ailes</h3><section class="panel admin-row" id="ai-essai">${aileCorps()}</section>`;
function aileBranche(){ const s=document.getElementById('ai-essai'), a=AILE_E; if(!s) return;
  // la carte se redessine, le bouton touché garde le clavier ; un palier se fête et le rappel du soir se montre, comme pour une vraie aile
  const voir=id=>{ s.innerHTML=aileCorps(); aileBranche(); const b=document.getElementById(id); if(b) b.focus({preventScroll:true}); if(!a.on) return;
    if(a.e==='fait'&&FLAME_STEPS.includes(a.n)) flameFete(a.id,a.n); else if(a.e==='fin'){ const p=PLAYERS.find(x=>x.id===a.id); if(p) toast(flameRappel(a.n,p),4500); } };
  s.querySelectorAll('select').forEach(c=>c.onchange=()=>{ const k=c.dataset.k; a[k]=k==='n'?+c.value:c.value; if(a.on) voir(c.id); });
  const clic=(id,f)=>{ const b=document.getElementById(id); if(b) b.onclick=f; };
  clic('ai-go',()=>{ a.on=true; voir('ai-plus'); }); clic('ai-plus',()=>{ a.n++; a.e='fait'; voir('ai-plus'); }); clic('ai-fin',()=>{ a.on=false; voir('ai-go'); }); }
