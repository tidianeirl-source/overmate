/* Coopô — js/fiche.js
   La fiche d'un joueur (#/joueur/<id>) : tout son profil, mes notes, sa plaque, les actions.
   Sur téléphone, c'est une feuille qui monte du bas par-dessus la page d'où l'on vient ; on la tire vers le bas pour la fermer.
   Les fichiers de js/ sont chargés l'un après l'autre par index.html, dans l'ordre de la liste qui s'y trouve.
   Ce sont des scripts classiques (pas des modules) : ce que chacun déclare est partagé avec tous les autres. */

/* ---- Ce qu'elle contient ----
   Toute la fiche prend la couleur de la bannière du joueur (banAttrs, js/bannieres.js) ; le texte y est toujours blanc, dans tous les thèmes (classe « pf »). */
const fRow = (id,ic,t,cls='') => `<button class="n-li${cls}" type="button" id="${id}"><i>${ic}</i><span>${t}</span></button>`;
const ppFaits = p => `<dl class="facts">
      <div><dt>Horaires</dt><dd>${list(p.hours,h=>L(HOURS,h))}</dd></div>
      <div><dt>Jours</dt><dd>${list(p.days,d=>L(DAYS,d))}</dd></div>
      <div><dt>Style</dt><dd>${L(STYLES,p.style)}</dd></div>
      <div><dt>Recherche</dt><dd>${L(GOALS,p.goal)}</dd></div>
      <div><dt>Communication</dt><dd>${L(VOICE,p.voice)}</dd></div>
      <div><dt>Plateformes</dt><dd>${list(p.platforms,x=>L(PLATFORMS,x))}</dd></div></dl>`;   // horaires, jours, style… : sur sa fiche, et dans l'onglet « Jeux » de mon profil
function viewPlayer(id){
  const self = id==='me';
  const p = self ? publicMe() : (visible().find(x=>x.id===id) || (isAdmin() ? PLAYERS.find(x=>x.id===id) : null));   // la modération voit aussi les comptes masqués, suspendus ou bannis
  if(!p){ app.innerHTML=`<div class="wrap page"><div class="empty"><h3>Ce profil n'est pas disponible</h3><a class="btn" href="#/matchs">Retour à mes matchs</a></div></div>`; return; }
  const c=S.me&&!self?compat(S.me,p):null, q=self?null:reqWith(id), mate=!!q&&q.status==='accepted', nom=esc(p.name);
  const shared = g => S.me&&!self&&S.me.games.includes(g);
  // Pseudos en jeu : ceux d'un 13-17 ans ne sont montrés qu'aux 13-17 ans et à ses mates
  const showTags = self ? S.privacy.tags : !(p.privacy && p.privacy.tags===false) && (!minorP(p) || myGroupNow()==='minor' || mate);
  const on=self||isOnline(p), st=pStatus(p), bio=pBio(p), t0=+p.createdAt||0, n=c?c.common.games.length:0, rj=+p.rejoue||0, f=mate?flameState(p.id):null;
  const infos=[on?'En ligne':esc(seenTxt(p)),p.country?esc(L(COUNTRIES,p.country)):'',(p.langs||[]).length?p.langs.map(x=>L(LANGS,x)).join(', '):''].filter(Boolean).join(' · ');
  const bad=[isMod(p)?`<span class="mod-tag">${MOD_SVG}Modérateur</span>`:'', f&&f.count>=FLAME_FROM?`<span title="Votre aile">${f.warn?'⏳':AILE} ${f.count} jours d'affilée</span>`:'',
    rj?`<span class="rejoue" title="Nombre de mates qui rejoueraient avec ce joueur">👍 ${rj} ${rj>1?'rejoueraient':'rejouerait'} avec ${self?'toi':'ce joueur'}</span>`:''].join('');
  const plaque=plateOf(p)?`<button class="n-pil f-plq" type="button" data-sa-plaque>${setSvg(MENU_ICO.palette)}${self?'Ma plaque':'Voir sa plaque'}</button>`:'';
  const act = self ? `<a class="n-pil ac" href="#/profil/modifier">${NI.crayon}Modifier mon profil</a><button class="n-pil" type="button" id="share2">${NI.partage}Partager</button>`
    : !S.me ? `<a class="n-pil ac" href="#/inscription">Crée ton compte pour lui écrire</a>`
    : !q && !canAsk(p) ? `<p class="hint pp-minor">Joueur de moins de 18 ans : c'est lui qui peut t'envoyer une demande de mate.</p>`   // un adulte ne démarre pas de conversation avec un 13-17 ans
    : !q ? `<button class="n-pil ac" type="button" id="mate">${NI.mateplus}Envoyer une demande de mate</button><p class="hint f-aide">Une fois mates, vous pourrez vous écrire et vous appeler.</p>`
    : q.status==='pending' && q.from==='me' ? `<p class="hint">Demande envoyée · en attente</p><button class="n-pil" type="button" id="cancel">Annuler la demande</button>`
    : q.status==='pending' ? `<p class="hint">${nom} veut devenir ton mate</p><button class="n-pil ac" type="button" id="accept">Accepter</button><button class="n-pil" type="button" id="decline">Refuser</button>`
    : `${callBtns()?`<button class="n-pil f-tel" type="button" data-call="audio" aria-label="Appeler ${nom}" title="Appel vocal">${NI.tel}</button>`:''}<a class="n-pil f-msg" href="#/messages/${p.id}">${NI.msg}Écrire</a>`;
  const avant=app.querySelector('.n-fiche'), meme=!!avant&&avant.dataset.id===id, det=meme?!!(avant.querySelector('.f-det')||{}).open:!navPhone(), ecrit=meme&&document.activeElement.id==='f-note';   // la même fiche se redessine : ce qui était ouvert le reste, et la note qu'on commence garde le clavier
  const gr=self||!S.me?[]:GROUPS.filter(g=>gIn(g)&&g.members.includes(p.id)).slice(0,6);
  app.innerHTML=`<div class="wrap page n-page n-prof n-joueur n-fiche pf" data-id="${esc(id)}" ${banAttrs(p)}>
  <div class="f-haut"><i class="f-poi" aria-hidden="true"></i><b aria-hidden="true">${nom}</b><a class="n-rond f-x" href="#/matchs" data-back aria-label="Fermer le profil"><i>${NI.croix}</i><i>${NI.retour}</i></a></div>
  <section class="p-tete">${pBanniere(p)}
    <div class="p-rang"><span class="p-av">${avatar(p,88)}${on?'<i class="f-on" title="En ligne"></i>':''}</span>${st?`<p class="p-bulle pp-status">${esc(st)}</p>`:''}</div>
    <h1>${nom}${modBadge(p)}</h1><p class="p-meta">${infos}</p>${t0?`<p class="p-meta f-depuis">Sur Coopô depuis le ${new Date(t0).toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'})}</p>`:''}
    ${bad?`<p class="p-plus">${bad}</p>`:''}${bio?`<p class="p-bio">${esc(bio)}</p>`:''}</section>
  <div class="n-corps pp">
    <div class="p-act pp-cta">${act}${plaque}</div>
    ${!self&&dispoActive(p)?`<p class="pp-dispo"><i class="dot-live"></i><span><b>Dispo maintenant</b> pour ${esc(p.dispo.game)}, jusqu'à ${fmtUntil(p.dispo.until)}${p.dispo.note?`<em>${esc(p.dispo.note)}</em>`:''}</span></p>`:''}
    <div class="p-cols"><div class="pp-main">
    <section class="n-bloc"><h3>Jeux</h3><div class="tags" id="pp-games">${ppGames(p,showTags,shared)}</div></section>
    <section class="n-bloc"><h3>Habitudes de jeu</h3>${ppFaits(p)}</section>
    ${mate?`<section class="n-bloc rate"><h3>Vous avez joué ensemble ?</h3><p>Tu rejouerais avec ${nom} ? Ta réponse reste privée et affine tes prochains matchs.</p>
      <div class="nact"><button class="btn ${S.ratings[id]===1?'btn-ac':''}" data-rate="1">👍 Oui, carrément</button><button class="btn ${S.ratings[id]===-1?'btn-danger':''}" data-rate="-1">👎 Non, pas trop</button></div></section>`:''}
    ${self||!S.me?'':`<section class="n-bloc f-note"><h3><label for="f-note">Notes</label></h3><textarea id="f-note" rows="1" maxlength="${NOTE_MAX}" placeholder="Touche pour ajouter une note">${esc(noteDe(id))}</textarea><p class="hint">Les autres joueurs ne la voient pas.</p></section>`}
  </div>
  <aside class="pp-side">
    ${c?`<section class="n-bloc p-compat"><div class="p-compat-h">${ring(c.pct,'ring-lg')}<div><h3>Compatible avec toi</h3><p>${n?`${n} jeu${n>1?'x':''} en commun`:'Aucun jeu en commun'}</p></div></div>
      <details class="f-det"${det?' open':''}><summary>Voir le détail</summary><div class="breakdown">${c.detail.map((d,k)=>`<div class="bd-row" style="--n:${k}"><span>${CRITERIA[d.k].label}</span><span class="muted">${Math.round(d.s*d.w)} / ${d.w} pts</span><div class="bar"><i style="--w:${d.s*100}%;--k:${CRITERIA[d.k].color}"></i></div></div>`).join('')}</div></details></section>`
      :self?`<p class="n-mu">C'est ton profil tel que les autres joueurs le voient.</p>`:`<p class="n-mu">Crée ton profil pour voir ta compatibilité avec ${nom}.</p>`}
    ${gr.length?`<section class="n-bloc"><h3>Groupes en commun</h3><div class="n-lignes">${gr.map(gLigne).join('')}</div></section>`:''}
    ${self||!S.me?'':`<section class="n-bloc f-actes safety"><h3>Actions</h3>${mate?fRow('unmate',UNMATE_SVG,'Retirer des mates'):''}${fRow('report',RM_SVG.flag,'Signaler')}${fRow('block',RM_SVG.block,'Bloquer',' f-stop')}</section>`}
    ${!self&&isAdmin()&&!isMod(p)?`<section class="n-bloc f-mod">${modPanel(p)}</section>`:''}
  </aside></div></div></div>`;
  app.querySelectorAll('[data-call]').forEach(b=>b.onclick=()=>startCall(id)); if(meme) app.querySelector('.f-haut').classList.toggle('bas',PAN.scrollTop>200);
  const re=()=>{ viewPlayer(id); animateAfterRender(); };
  // Les pseudos en jeu d'un 13-17 ans sont rangés à part (gametags) : on les charge seulement quand on a le droit de les voir
  if(!self && showTags && minorP(p) && DB.live && !p._gt){ p._gt=1;
    DB.loadGameTags(p.id).then(t=>{ if(!t||!Object.keys(t).length) return; p.tags={...(p.tags||{}),...t}; const el=document.getElementById('pp-games'); if(el&&location.hash==='#/joueur/'+id) el.innerHTML=ppGames(p,showTags,shared); }); }
  const clic=(i,g)=>document.getElementById(i)?.addEventListener('click',g), eclat=ev=>{ const b=ev.currentTarget.getBoundingClientRect(); burst(b.left+b.width/2,b.top+b.height/2); };
  clic('share2',shareProfile);
  clic('mate',ev=>{ eclat(ev); sendRequest(p); re(); });
  clic('cancel',()=>{ removeRequest(id); toast('Demande annulée'); re(); });
  clic('accept',ev=>{ eclat(ev); answerRequest(id,true); renderNotifBadge(); re(); });
  clic('decline',()=>{ answerRequest(id,false); renderNotifBadge(); re(); });
  clic('unmate',()=>modal(`<h3>Retirer ${nom} de tes mates ?</h3><p class="muted">Vous ne pourrez plus vous écrire, sauf nouvelle demande acceptée.</p><div class="dlg-actions"><button class="btn btn-ghost" data-close>Annuler</button><button class="btn btn-danger" id="uok">Retirer</button></div>`,
    d=>d.querySelector('#uok').onclick=()=>{ removeRequest(id); d.close(); toast(`${p.name} retiré de tes mates`); re(); }));
  clic('report',()=>reportDialog(p)); clic('block',()=>blockDialog(p));
  app.querySelectorAll('[data-rate]').forEach(b=>b.onclick=()=>{ rate(id,+b.dataset.rate); re(); });
  app.querySelectorAll('[data-mod]').forEach(b=>b.onclick=()=>modAction(p,b.dataset.mod,+b.dataset.days||0,re));
  app.querySelector('[data-sa-plaque]')?.addEventListener('click',()=>saPlaque(p,self));
  const nt=document.getElementById('f-note'); if(nt){ const haut=()=>{ nt.style.height='auto'; nt.style.height=nt.scrollHeight+2+'px'; }; requestAnimationFrame(haut); if(ecrit) nt.focus({preventScroll:true}); let t=0;   /* la page n'a pas encore sa largeur ici */
    nt.addEventListener('input',()=>{ haut(); noteGarde(id,nt.value); clearTimeout(t); t=setTimeout(()=>DB.saveNotes(),1200); }); nt.addEventListener('blur',()=>{ if(t){ clearTimeout(t); t=0; DB.saveNotes(); } }); }
}

/* ---- Mes notes sur un joueur : gardées sur l'appareil, et dans mon coin privé de la base (private/{uid}.notes) pour mes autres appareils ----
   S.notesDue : une note écrite ici n'est pas encore dans la base (pas de réseau). Elle y part à la prochaine ouverture, au lieu d'être remplacée. */
const NOTE_MAX=200, NOTES_MAX=200;
function mesNotes(){ const u=(S.auth&&S.auth.uid)||'me', o=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{}; S.notes=o(S.notes); return S.notes[u]=o(S.notes[u]); }
const noteDe = id => { const t=mesNotes()[id]; return typeof t==='string'?t.slice(0,NOTE_MAX):''; };
function noteGarde(id,t){ const n=mesNotes(); t=t.slice(0,NOTE_MAX); if(t.trim()) n[id]=t; else delete n[id]; const k=Object.keys(n); if(k.length>NOTES_MAX) delete n[k[0]]; S.notesDue=(S.auth&&S.auth.uid)||''; save(); }   // au-delà de 200 joueurs annotés, la plus ancienne note s'en va

/* ---- Sa plaque, telle qu'on la voit dans les listes ---- */
function saPlaque(p,moi){ const id=plateOf(p), pl=PLATES[id]; if(!pl) return;
  const vente=!pl.soon&&pl.cat!=='recompense'&&!RETIRED_PLATES.includes(id)&&(pl.cat!=='rare'||rareOpen()), aMoi=ownsPlate(id), la=plateOf(S.me)===id;
  feuille(moi?'Ta plaque':'Sa plaque',`<div class="np-prev f-ligne"><div class="np-prev-row${plqOn(p,1)}">${plq(p)}${avatar(p,44)}<div><b>${esc(p.name)}</b><span class="muted">${esc(pl.label)}</span></div></div></div>
    <p class="muted">${moi||la?'Les autres joueurs la voient dans tes conversations, les Matchs et les groupes.':aMoi?'Tu l\'as aussi dans ton inventaire.':vente?`Elle est dans la boutique, pour ${money(platePrice(id))}.`:'Elle n\'est plus en vente.'}</p>
    <div class="dlg-actions">${moi||la?'<a class="btn btn-ac" href="#/inventaire" data-close>Mon inventaire</a>':aMoi?`<button class="btn btn-ac" type="button" data-use-plate="${id}" data-close>La mettre</button>`:'<a class="btn btn-ac" href="#/boutique/plaques" data-close>Voir les plaques</a>'}</div>`,null,'f-plaque'); }

/* ---- Téléphone : la fiche monte, on la tire, elle descend ----
   Le panneau (PAN) devient la feuille : il garde son propre défilement. La page d'où l'on vient reste dessous (navCapture, js/navigation.js), assombrie.
   On ferme : la croix, le doigt vers le bas (depuis le haut de la fiche), Échap, ou le retour du téléphone. La page d'avant revient au même endroit. */
const ficheHash = h => /^#\/joueur\/[^/]+$/.test(h||'');
const ficheLa = () => navPhone()&&document.body.classList.contains('cq-fiche');
const navY = el => { const t=getComputedStyle(el).transform; if(!t||t==='none') return 0; try{ return new DOMMatrixReadOnly(t).m42; }catch(e){ return 0; } };
// cqPage() : la page affichée est-elle une fiche ? Le panneau prend sa couleur (derrière elle, et quand le doigt tire trop loin)
function fichePose(){ const f=app.querySelector('.n-fiche'); document.body.classList.toggle('cq-fiche',!!f);
  if(f){ PAN.setAttribute('style',f.getAttribute('style')||''); if(f.dataset.th) PAN.dataset.th=f.dataset.th; else delete PAN.dataset.th; } else if(PAN.hasAttribute('style')){ PAN.removeAttribute('style'); delete PAN.dataset.th; } ficheEcoute(!!f); }
const ficheDim = y => { const d=navDimEl(); if(d) d.style.opacity=String(Math.max(0,1-y/innerHeight)); };
// Elle monte (la page d'avant est déjà dessous)
function ficheMonte(){ const u=NAVX.under; if(!u) return false; if(!ficheLa()){ navDrop(); return false; }
  cqPose(); if(!navMotion()) return true;
  const a=PAN.animate([{transform:`translate3d(0,${innerHeight}px,0)`},{transform:'translate3d(0,0,0)'}],{duration:400,easing:NAV_EASE}), d=navDimEl();
  if(d) d.animate([{opacity:0},{opacity:1}],{duration:280,easing:'ease-out'});
  NAVX.anim=a; a.finished.then(()=>{ if(NAVX.anim!==a) return; NAVX.anim=null; u.classList.add('repos'); }).catch(()=>{}); return true; }
// Le doigt la prend là où elle est, même en plein mouvement
function fichePrend(){ let y=0; const u=NAVX.under, d=navDimEl(); if(NAVX.anim){ y=navY(PAN); try{ NAVX.anim.cancel(); }catch(e){} NAVX.anim=null; } if(d) d.getAnimations().forEach(a=>a.cancel()); if(u) u.classList.remove('repos'); return y; }
// Pas assez loin : elle reprend sa place
function ficheReste(y){ NAVX.drag=false; const u=NAVX.under, d=navDimEl(), fin=()=>{ if(d) d.style.opacity=''; if(u) u.classList.add('repos'); };
  PAN.style.transform=''; if(!navMotion()||y<1){ fin(); return; }
  const o={duration:260,easing:NAV_EASE}, a=PAN.animate([{transform:`translate3d(0,${y}px,0)`},{transform:'translate3d(0,0,0)'}],o); if(d) d.animate([{opacity:Math.max(0,1-y/innerHeight)},{opacity:1}],o);
  NAVX.anim=a; a.finished.then(()=>{ if(NAVX.anim!==a) return; NAVX.anim=null; fin(); }).catch(()=>{}); }
// Fermer : si la page d'avant est dessous, la fiche descend et la découvre ; sinon on y va, et la fiche descend par-dessus (ficheDescend)
function ficheFerme(lien,y,v){ if(NAVX.leaving) return; NAVX.drag=false; lien=lien||'#/matchs'; const H=innerHeight;
  if(!ficheLa()||!NAVX.under||!NAVX.from||NAVX.from!==FIL.avant[filCible()]){ navRetour(lien); return; }
  if(y==null) y=fichePrend(); NAVX.leaving=true; const d=navDimEl(), go=()=>{ NAVX.back=true; navRetour(lien); };
  PAN.style.transform=`translate3d(0,${H}px,0)`; if(d) d.style.opacity='0'; if(!navMotion()){ go(); return; }
  const o={duration:Math.round(Math.min(340,Math.max(170,(H-y)/Math.max(v||0,2.4)))),easing:'cubic-bezier(.32,.72,.3,1)'}, a=PAN.animate([{transform:`translate3d(0,${y}px,0)`},{transform:`translate3d(0,${H}px,0)`}],o);
  if(d) d.animate([{opacity:Math.max(0,1-y/H)},{opacity:0}],o);
  NAVX.anim=a; a.finished.then(()=>{ if(NAVX.anim!==a) return; NAVX.anim=null; go(); }).catch(()=>{ NAVX.leaving=false; }); }
// Retour du téléphone, ou pas de page gardée dessous : la page d'avant s'affiche tout de suite, et la fiche descend par-dessus elle
function ficheDescend(){ if(!ficheLa()||NAVX.leaving||!app.firstChild) return; NAVX.back='bas'; if(!navMotion()) return;
  const r=PAN.getBoundingClientRect(), y=PAN.scrollTop, o=document.createElement('div'), s=document.createElement('div'); o.id='fiche-bas'; o.setAttribute('aria-hidden','true'); o.inert=true; o.innerHTML='<i></i>';
  s.setAttribute('style',PAN.getAttribute('style')||''); s.style.transform=''; s.style.top=r.top+'px'; while(app.firstChild) s.appendChild(app.firstChild); navSansId(s); o.appendChild(s); document.getElementById('fiche-bas')?.remove(); document.body.appendChild(o); s.scrollTop=y;
  const t={duration:300,easing:'cubic-bezier(.32,.72,.3,1)',fill:'forwards'}, a=s.animate([{transform:'translate3d(0,0,0)'},{transform:`translate3d(0,${innerHeight-r.top}px,0)`}],t); o.firstChild.animate([{opacity:1},{opacity:0}],t);
  const fin=()=>o.remove(); a.finished.then(fin,fin); setTimeout(fin,900); }
/* Le geste. « touchmove » retient le défilement le temps d'être lu : il n'est écouté que quand une fiche est ouverte (ficheEcoute). */
let ficheEcoute;
{ let g=null, ecoute=false;
  const bouge=e=>{ if(!g) return; if(e.touches.length!==1){ if(g.on) ficheReste(g.dy); g=null; return; }
    const t=e.touches[0], dx=t.clientX-g.x, dy=t.clientY-g.y;
    if(!g.on){ if(Math.hypot(dx,dy)<4) return; if(dy<=0||Math.abs(dx)>dy||!(g.poi||PAN.scrollTop<=0)){ g=null; return; }   // vers le haut, de côté, ou la fiche a défilé : on laisse faire
      g.on=true; NAVX.drag=true; g.y0=fichePrend(); g.y=t.clientY; }
    if(e.cancelable) e.preventDefault(); g.dy=Math.max(0,g.y0+t.clientY-g.y); PAN.style.transform=`translate3d(0,${g.dy}px,0)`; ficheDim(g.dy); g.pts.push([e.timeStamp,t.clientY]); if(g.pts.length>6) g.pts.shift(); };
  const fin=e=>{ const k=g; g=null; if(!k||!k.on) return; const v=elanDoigt(k.pts);
    if(e.type==='touchend'&&(k.dy>innerHeight*.24||(v>.45&&k.dy>24))) ficheFerme('',k.dy,v); else ficheReste(k.dy); };
  PAN.addEventListener('touchstart',e=>{ g=null; if(e.touches.length!==1||!ficheLa()||NAVX.leaving||dlg.open||e.target.closest('textarea,input')) return;
    const t=e.touches[0]; g={x:t.clientX,y:t.clientY,poi:!!e.target.closest('.f-haut'),on:false,dy:0,y0:0,pts:[[e.timeStamp,t.clientY]]}; },{passive:true});
  PAN.addEventListener('touchend',fin); PAN.addEventListener('touchcancel',fin);
  ficheEcoute=oui=>{ if(oui===ecoute) return; ecoute=oui; PAN[oui?'addEventListener':'removeEventListener']('touchmove',bouge,{passive:false}); };
  PAN.addEventListener('scroll',()=>{ if(!document.body.classList.contains('cq-fiche')) return; const h=app.querySelector('.f-haut'); if(h) h.classList.toggle('bas',PAN.scrollTop>200); },{passive:true});   // le pseudo reste en haut quand on descend
  document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&!e.defaultPrevented&&ficheLa()&&!dlg.open&&!/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)) ficheFerme(); });
  document.addEventListener('click',e=>{ const a=e.target.closest&&e.target.closest('.n-fiche a[href]'); if(!a||e.button||e.ctrlKey||e.metaKey||e.shiftKey||!app.contains(a)) return; const h=a.getAttribute('href');
    if(a.hasAttribute('data-back')&&ficheLa()){ e.preventDefault(); e.stopPropagation(); ficheFerme(h); }
    else if(chatHash(h)&&FIL.avant[filCible()]===h){ e.preventDefault(); e.stopPropagation(); if(ficheLa()) ficheFerme(h); else navRetour(h); } },true); }   // « Écrire », alors qu'on vient de cette conversation : on y revient
