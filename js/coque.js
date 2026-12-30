/* Coopô — js/coque.js
   La coque de l'application, dans la disposition de Root : la barre de gauche (la même sur téléphone et sur ordinateur depuis la version 97),
   le profil et la cloche en bas, la colonne des contacts à côté (ordinateur), le menu de la fusée, la feuille « + », le haut des pages, l'accueil d'un groupe et la page des notifications.
   Les fichiers de js/ sont chargés l'un après l'autre par index.html, dans l'ordre de la liste qui s'y trouve.
   Ce sont des scripts classiques (pas des modules) : ce que chacun déclare est partagé avec tous les autres. */
const nIco=(d,w=2)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const NI={
  msg:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.6c-5.5 0-9.8 3.8-9.8 8.7 0 2.6 1.2 4.9 3.2 6.5l-.7 3.1c-.1.6.5 1.1 1.1.8l3.8-1.9c.8.2 1.6.2 2.4.2 5.5 0 9.8-3.8 9.8-8.7S17.5 2.6 12 2.6z"/><path d="M8 9.7h8M8 13.3h5" stroke="var(--trou)" stroke-width="2" stroke-linecap="round" fill="none"/></svg>',
  mate:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8v3.4M12 18.8v3.4M1.8 12h3.4M18.8 12h3.4" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="12" r="7.2" stroke="currentColor" stroke-width="2.4" fill="none"/><circle cx="12" cy="12" r="3" fill="currentColor"/></svg>',
  fusee:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M20.7 2.6c-4.6-.4-8.5 1-11.3 4.6l-2.6-.3c-.8-.1-1.6.2-2.1.9L2.5 10.600c-.4.5-.1 1.300.5 1.400l3.300.500 5.200 5.200.500 3.300c.100.600.900.900 1.400.500l2.800-2.200c.600-.500 1-1.300.900-2.100l-.300-2.600c3.600-2.800 5-6.700 4.600-11.300a.800.800 0 0 0-.700-.700zM15.300 10.900a2.200 2.200 0 1 1 0-4.400 2.200 2.200 0 0 1 0 4.400z"/><path fill="currentColor" d="M6.400 15.300c.6 0 1.300.300 1.700.700.500.500.800 1.100.700 1.700-.300 1.700-2.300 3-5.300 3.200-.300 0-.500-.200-.500-.500.300-2.900 1.700-4.900 3.400-5.100z"/></svg>',
  plus:nIco('<path d="M12 5v14M5 12h14"/>',2.3), cherche:nIco('<circle cx="10.800" cy="10.800" r="6.300"/><path d="M15.600 15.600 20 20"/>',2.3),
  retour:nIco('<path d="M20 12H4.500M11 5l-7 7 7 7"/>',2.2), droite:nIco('<path d="M9.500 6l6 6-6 6"/>',2.3), bas:nIco('<path d="M6 9.500l6 6 6-6"/>',2.3), croix:nIco('<path d="M6 6l12 12M18 6 6 18"/>',2.2), points:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="1.900"/><circle cx="12" cy="12" r="1.900"/><circle cx="12" cy="19" r="1.900"/></svg>',
  mateplus:nIco('<circle cx="10" cy="8" r="4"/><path d="M3 20.500c.400-4 3.300-6.300 7-6.300 1 0 1.900.200 2.700.500M18.500 13.500v7M15 17h7"/>'), membres:nIco('<circle cx="9" cy="8" r="3.600"/><path d="M2.500 20c.500-3.700 3-5.800 6.500-5.800s6 2.100 6.500 5.800M15.500 4.700a3.600 3.600 0 0 1 0 6.700M18 14.700c2 .8 3.200 2.600 3.500 5.300"/>'),
  boussole:nIco('<circle cx="12" cy="12" r="9"/><path d="M15.700 8.300l-2.200 5.200-5.200 2.200 2.200-5.200z"/>'), annonce:nIco('<path d="M4 9.800v4.400h3.200l7 4.300V5.500l-7 4.300z"/><path d="M17.800 9a4.500 4.500 0 0 1 0 6"/>'), session:nIco('<rect x="4" y="5" width="16" height="15.500" rx="3"/><path d="M8 3v4M16 3v4M4 10h16"/>'), coupe:nIco('<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H4.800A3.200 3.200 0 0 0 8 10M16 6h3.200A3.200 3.200 0 0 1 16 10M12 13v4M8.500 20h7"/>'),
  boutique:nIco('<path d="M5 8.500h14l-1 11.500H6z"/><path d="M8.800 8.500V7a3.200 3.200 0 0 1 6.400 0v1.500"/>'), crayon:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3.500 17.300V20c0 .300.200.500.500.500h2.700c.200 0 .400-.100.600-.200L17 10.600 13.400 7 3.700 16.700c-.100.200-.200.400-.200.600zM20.200 7.400c.400-.400.400-1 0-1.400L18 3.800c-.400-.400-1-.400-1.400 0L14.900 5.500 18.500 9.100z"/></svg>',
  info:nIco('<circle cx="12" cy="12" r="9"/><path d="M12 11v5.500M12 7.700v.100"/>',2.1), diese:nIco('<path d="M9.500 4 7.500 20M16.500 4l-2 16M4.500 9h15.500M4 15h15.500"/>',2), verrou:nIco('<rect x="5" y="10.500" width="14" height="10" rx="2.500"/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500"/>'),
  reglages:nIco('<circle cx="12" cy="12" r="3.200"/><path d="M12 2.800l1.500 2.700 3-.800.900 3 3 .900-.800 3 2.700 1.500-2.700 1.500"/>'), carte:nIco('<rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="8.700" cy="11" r="1.900"/><path d="M5.800 15.800c.500-1.500 1.600-2.200 2.900-2.200s2.400.700 2.900 2.200M14.500 10h4M14.500 14h4"/>'),
  sac:nIco('<path d="M4.500 8 12 4l7.500 4v8L12 20l-7.500-4z"/><path d="M4.500 8 12 12l7.500-4M12 12v8"/>'), cadeau:nIco('<rect x="4" y="10" width="16" height="10" rx="2"/><path d="M3 7h18v3H3zM12 7v13M12 7c-2.500 0-4.500-1-4.500-2.700C7.500 3 9.800 2.700 12 7zM12 7c2.500 0 4.500-1 4.500-2.700C16.500 3 14.200 2.700 12 7z"/>'), partage:nIco('<path d="M12 15V4M8 7.500 12 3.500l4 4M5 12v6.500A1.500 1.500 0 0 0 6.500 20h11a1.500 1.500 0 0 0 1.500-1.500V12"/>'),
  aide:nIco('<path d="M12 3.200a8.800 8.800 0 1 1-4.200 16.500L3.500 20.800l1.200-4A8.800 8.800 0 0 1 12 3.200z"/><path d="M9.700 9.500a2.400 2.400 0 1 1 3.500 2.100c-.800.400-1.200.900-1.200 1.700M12 16.300v.100"/>'), sortie:nIco('<path d="M10 4h7.500A1.500 1.500 0 0 1 19 5.500v13a1.500 1.500 0 0 1-1.500 1.500H10M4 12h10M10.500 8.500 14 12l-3.500 3.500"/>'), bouclier:nIco('<path d="M12 3l8 3v6c0 4.500-3.200 7.700-8 9-4.800-1.300-8-4.500-8-9V6z"/><path d="M9 12l2.200 2.200 4-4.200"/>'), engrenage:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linejoin="round" aria-hidden="true"><path d="M10.300 3.300h3.400l.500 2.500 1.700.700 2.100-1.400 2.400 2.400-1.400 2.100.700 1.700 2.500.500v3.400l-2.500.500-.700 1.700 1.400 2.100-2.400 2.400-2.100-1.400-1.700.700-.500 2.500h-3.400l-.500-2.500-1.700-.700-2.100 1.400-2.400-2.400 1.400-2.100-.700-1.700-2.500-.500v-3.400l2.500-.500.700-1.700-1.400-2.100L6 5.100l2.100 1.400 1.700-.700z" transform="translate(12 12) scale(.860) translate(-12 -12.900)"/><circle cx="12" cy="12" r="3"/></svg>',
  tel:nIco('<path d="M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>'), filtre:nIco('<path d="M4 7h16M7 12h10M10 17h4"/>',2.2), eclair:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.500 2.500 4.800 13.300c-.300.400 0 1 .500 1h5.200l-1 7.200c-.100.700.800 1 1.200.500l8.500-10.800c.300-.400 0-1-.500-1h-5.100l1-7.200c.100-.700-.700-1-1.100-.500z"/></svg>',
};
NI.envoye=nIco('<path d="M5 12.5l4.5 4.5L19 7.5"/>',2.4); NI.vu=nIco('<path d="M2 12.7l4.300 4.300L15 8.300M11.500 16l1.200 1L21.800 8"/>',2.4);
NI.cloche=nIco('<path d="M6 10a6 6 0 0 1 12 0c0 4 1.300 5.600 2 6.400.300.400 0 1-.500 1h-15c-.500 0-.800-.600-.500-1 .700-.800 2-2.400 2-6.400z"/><path d="M9.800 20.300a2.400 2.400 0 0 0 4.400 0"/>');
/* ---- La barre de gauche ----
   v97 — sur ordinateur, elle remplace les onglets du haut (Aki : « on remet les éléments en barre latérale sur la gauche ») ; son premier bouton y porte le logo, et mène à mes contacts. */
const NAV=[['messages','Messages'],['matchs','Matchs']];
const NAV_PARENT={recherche:'matchs',chercher:'matchs',joueur:'',parametres:'profil',mates:'messages',horizon:'messages',boutique:'messages',inventaire:'messages','faux-paiement':'messages',paiement:'messages',aide:'profil',contact:'profil',app:'profil',cgu:'profil',confidentialite:'profil',cookies:'profil',remboursement:'profil',moderation:'profil',groupe:'grp',salons:'grp',hype:'grp',groupes:'explorer'};   // page secondaire → onglet allumé
const CQ_RAIL=['messages','matchs','salons'];   // téléphone : les pages qui gardent la barre et le profil en bas ; les autres prennent tout l'écran
const CQ_COTE=['messages','mates','horizon','boutique','inventaire'];   // ordinateur : les pages à côté de mes contacts (js/messages.js)
const cqCote = name => !navPhone()&&!!S.auth&&profileComplete()&&CQ_COTE.includes(name);
// v97 — où l'on arrive : la liste de mes messages (téléphone), ou mes contacts avec Horizon à droite (ordinateur ; la page « Mates » tant qu'Horizon est fermé)
const cqEntree = () => navPhone()?'#/messages':hzEntree()?'#/horizon':'#/mates';
const gHref = id => (navPhone()?'#/salons/':'#/groupe/')+encodeURIComponent(id);   // téléphone : l'accueil du groupe (ses salons) ; ordinateur : sa discussion, les salons sont à côté
const cqGid = () => { const m=location.hash.match(/^#\/(?:groupe|salons)\/([^/?]+)/); return m&&m[1]!=='nouveau'?decodeURIComponent(m[1]):''; };
function railGroups(){ if(!S.auth||!S.me) return ''; const cur=cqGid();
  return gPinSort(gMine()).map(g=>{ const on=cur===g.id, u=gLoud(g)&&!on;
    return `<a class="cq-t cq-g${u?' neuf':''}" href="${gHref(g.id)}" title="${esc(g.name)}" aria-label="Groupe ${esc(g.name)}${u?' (nouveaux messages)':''}"${on?' aria-current="page"':''}><i class="cq-lu" aria-hidden="true"></i><i class="cq-ic">${gAvatar(g,48)}</i><span>${esc(g.name)}</span></a>`; }).join(''); }
const cqInv = () => { try{ return gInvites().length; }catch(e){ return 0; } };
const railGroupsRefresh = () => { const el=document.getElementById('sr-groups'); if(el){ const y=el.scrollTop; el.innerHTML=railGroups(); el.scrollTop=y; } railPlusSync(); };
function railPlusSync(){ const n=cqInv(); document.querySelectorAll('[data-cq-plus]').forEach(b=>{ let i=b.querySelector('.cq-inv'); if(!n){ if(i) i.remove(); return; } if(!i){ i=document.createElement('span'); i.className='cq-inv'; b.appendChild(i); } i.textContent=n>9?'9+':n; i.setAttribute('aria-label',n>1?`${n} invitations`:'1 invitation'); }); }
function renderNav(active){
  const on=NAV_PARENT[active]!=null?NAV_PARENT[active]:active, cur=r=>r===on?' aria-current="page"':'', ic={messages:NI.msg+LOGO,matchs:NI.mate,jeux:NI.jeux}, me=S.me?publicMe():null;
  const el=document.getElementById('coque'), old=document.getElementById('sr-groups'), oy=old?old.scrollTop:0;
  if(el) el.innerHTML=`<div class="cq-main">${NAV.map(([r,l])=>`<a class="cq-t" href="${r==='messages'?cqEntree():'#/'+r}" data-nav="${r}" title="${l}" aria-label="${l}"${cur(r)}><i class="cq-lu" aria-hidden="true"></i><i class="cq-ic">${ic[r]}</i><span>${l}</span></a>`).join('')}<i class="cq-sep" aria-hidden="true"></i></div>
    <div class="cq-gr" id="sr-groups" role="group" aria-label="Mes groupes">${railGroups()}</div>
    <div class="cq-bas"><button class="cq-rond" type="button" data-cq-fusee aria-haspopup="menu" aria-expanded="false" aria-label="Explorer Coopô" title="Explorer"${on==='explorer'?' aria-current="page"':''}>${NI.fusee}</button><button class="cq-rond" type="button" data-cq-plus aria-label="Groupes : rejoindre ou créer" title="Rejoindre ou créer un groupe">${NI.plus}</button></div>`;
  { const g=document.getElementById('sr-groups'); if(g){ g.scrollTop=oy; const c=g.querySelector('[aria-current]'); if(c&&!old) c.scrollIntoView({block:'nearest'}); } }
  // Mon profil et la cloche, en bas ; sur ordinateur, le profil n'est que ma photo, et il se déplie sous la colonne des contacts, avec les réglages. v74 — ma plaque est le fond de mon profil ; réécrit seulement s'il a changé, sinon elle repartirait de zéro à chaque page
  const mo=document.getElementById('cq-moi'), moi=me?`<a class="cq-pf${plqOn(me,1)}" href="#/profil" aria-label="Mon profil">${plq(me)}<span class="cq-ph">${avatar(me,36)}<i aria-hidden="true"></i></span><div><b><span>${esc(me.name)}</span>${NI.droite}</b><small>${esc(cqEtat())}</small></div></a><button class="cq-rond notif-btn" type="button" aria-label="Notifications" title="Notifications"></button><a class="cq-reg" href="#/parametres" aria-label="Réglages" title="Réglages">${NI.engrenage}</a>`:'';
  if(mo&&mo._html!==moi){ mo.innerHTML=moi; mo._html=moi; cqPlaque(); }
  { const a=mo&&mo.querySelector('.cq-pf'); if(a){ if(on==='profil') a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current'); } }
  renderNotifBadge();
}
/* v97 — ordinateur : la barre ne montre que des dessins. Le nom d'un bouton s'écrit à côté quand la souris passe dessus, ou quand le clavier y arrive. (Le nom est dans « title » ; il passe dans data-nom, sinon le navigateur l'écrirait une seconde fois.) */
let CQ_NOM=null, CQ_TU='';   // CQ_TU : le bouton qu'on vient de toucher se tait tant que la souris n'en est pas partie
function cqNom(b){ if(CQ_NOM&&CQ_NOM.b===b) return; if(CQ_NOM){ CQ_NOM.n.remove(); CQ_NOM=null; } if(!b||navPhone()) return;
  if(b.title){ b.dataset.nom=b.title; b.removeAttribute('title'); } if(!b.dataset.nom) return;
  const n=document.createElement('div'), r=b.getBoundingClientRect(); n.className='cq-nom'; n.setAttribute('aria-hidden','true'); n.textContent=b.dataset.nom; n.style.cssText=`left:${r.right+12}px;top:${r.top+r.height/2}px`; document.body.appendChild(n); CQ_NOM={b,n}; }
const cqNomDe = e => { const t=e.target; return t&&t.closest?t.closest('#coque :is(a,button),#cq-moi .cq-rond'):null; };
const cqNomLu = b => b?b.title||b.dataset.nom||'':'';
document.addEventListener('pointerover',e=>{ if(e.pointerType!=='mouse') return; const b=cqNomDe(e); if(cqNomLu(b)!==CQ_TU) CQ_TU=''; if(!CQ_TU&&(CQ_NOM||b)) cqNom(b); });
document.addEventListener('pointerdown',e=>{ CQ_TU=cqNomLu(cqNomDe(e)); });
document.addEventListener('focusin',e=>{ const b=cqNomDe(e); if(b&&b.matches(':focus-visible')) cqNom(b); else if(CQ_NOM) cqNom(null); });
['pointerdown','scroll','hashchange','resize','focusout'].forEach(n=>addEventListener(n,()=>{ if(CQ_NOM) cqNom(null); },true)); document.documentElement.addEventListener('pointerleave',()=>cqNom(null));
// Le choix de cet appareil ne concerne que la plaque sous mon nom, en bas du panneau.
const cqPlaqueAnimee = () => S.plateMotion!==false;
function cqPlaque(){ document.querySelector('#cq-moi .cq-pf')?.classList.toggle('plq-repos',!cqPlaqueAnimee()); }
const cqEtat = () => { const d=S.me&&dispoActive(S.me)?S.me.dispo:null; return d?`Dispo · ${d.game||'tous les jeux'}`:pStatus(S.me)||(S.privacy.online?'En ligne':'Invisible'); };   // sous mon pseudo : dispo, sinon mon statut, sinon « En ligne »
/* ---- Le menu de la fusée ---- */
let CQM=null;
function cqMenuClose(){ if(!CQM) return; const {m,v,b,key}=CQM; CQM=null; document.removeEventListener('keydown',key,true); m.remove(); v.remove(); if(b&&document.contains(b)) b.setAttribute('aria-expanded','false'); }
// items : [icône, texte, lien ou fonction, nombre, rouge]
function cqMenu(btn,items,label){ if(CQM){ const same=CQM.b===btn; cqMenuClose(); if(same) return; }
  const v=document.createElement('div'); v.className='cq-voile'; v.onclick=cqMenuClose; const m=document.createElement('div'); m.className='cq-menu'; m.setAttribute('role','menu'); if(label) m.setAttribute('aria-label',label);
  m.innerHTML=items.map(([ic,t,to,n,rg],i)=>typeof to==='string'?`<a role="menuitem" href="${esc(to)}"${rg?' class="rouge"':''}>${ic}<span>${t}</span>${n?`<span class="n-pt">${n}</span>`:''}</a>`:`<button role="menuitem" type="button" data-i="${i}"${rg?' class="rouge"':''}>${ic}<span>${t}</span></button>`).join('');
  (btn.closest('dialog')||document.body).append(v,m); const r=btn.getBoundingClientRect(), w=m.offsetWidth, h=m.offsetHeight, cote=!navPhone()&&!!btn.closest('#coque'), up=r.top-h-8>=8&&r.bottom+h+8>innerHeight, x=cote?r.right+16:Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2>innerWidth/2?r.right-w:r.left)), y=Math.max(8,Math.min(cote?r.top:up?r.top-h-8:r.bottom+8,innerHeight-h-8));   // « cote » : depuis la barre de l'ordinateur, le menu s'ouvre à sa droite, sans cacher les autres boutons
  m.style.cssText=`left:${x}px;top:${y}px;--ox:${cote?0:r.left+r.width/2-x}px;--oy:${cote?r.top+r.height/2-y+'px':up?'100%':'0%'}`; btn.setAttribute('aria-expanded','true');
  m.addEventListener('click',e=>{ const t=e.target.closest('[role="menuitem"]'); if(!t) return; const f=t.dataset.i!=null&&items[+t.dataset.i][2]; cqMenuClose(); if(f) f(); });
  const key=e=>{ const its=[...m.children], k=its.indexOf(document.activeElement); if(e.key==='Escape'){ e.preventDefault(); cqMenuClose(); btn.focus(); } else if(e.key==='ArrowDown'||e.key==='ArrowUp'||e.key==='Tab'){ e.preventDefault(); const d=e.key==='ArrowUp'||(e.key==='Tab'&&e.shiftKey)?-1:1; its[k<0?(d>0?0:its.length-1):(k+d+its.length)%its.length].focus(); } };
  document.addEventListener('keydown',key,true); CQM={m,v,b:btn,key}; }
addEventListener('hashchange',cqMenuClose); addEventListener('resize',cqMenuClose);
const cqFusee = b => { let nA=0,nT=0; try{ nA=annoncesAll().length; nT=tournoisAll().filter(t=>t.status==='open'&&t.date>Date.now()).length; }catch(e){}
  cqMenu(b,[[NI.boussole,'Explorer les communautés','#/groupes/communautes'],[NI.cherche,'Chercher un joueur','#/recherche'],[NI.annonce,'Annonces','#/groupes/annonces',nA],[NI.session,'Sessions','#/groupes/sessions'],[NI.coupe,'Tournois','#/groupes/tournois',nT],[NI.boutique,'Boutique','#/boutique']],'Explorer Coopô'); };
/* ---- La feuille « + » : mes groupes, mes invitations, explorer, créer ---- */
function cqPlus(){ const inv=gInvites(), mine=gPinSort(gMine());
  const act=(ic,t,at)=>`<${at.startsWith('href')?'a':'button type="button"'} class="n-carte-l" ${at}><i>${ic}</i><b>${t}</b>${NI.droite}</${at.startsWith('href')?'a':'button'}>`;
  feuille('Tes groupes',`${inv.length?`<div class="n-t"><span>${inv.length>1?`${inv.length} invitations`:'Une invitation'}</span></div><div class="n-inv">${inv.map(gInvRow).join('')}</div>`:''}
    ${mine.length?`<label class="n-filtre"><span class="sr-only">Filtrer tes groupes</span><input type="search" id="cq-q" placeholder="Filtrer tes groupes" autocomplete="off">${NI.cherche}</label><div class="n-lignes" id="cq-gl">${mine.map(g=>gLigne(g)).join('')}</div><p class="n-mu n-rien" id="cq-rien" hidden>Aucun groupe à ce nom.</p>`
      :'<div class="n-vide"><h3>Pas encore de groupe</h3><p>Les groupes que tu rejoins apparaissent ici. Trouve ta communauté ou crée la tienne.</p></div>'}
    <div class="n-cartes">${act(NI.fusee,'Explorer les communautés','href="#/groupes/communautes" data-close')}${act(NI.plus,'Créer un groupe','data-cq-creer')}</div>`,
    d=>{ gInvWire(d,()=>{ d.close(); railGroupsRefresh(); }); d.querySelectorAll('[data-gjoin]').forEach(b=>{ const f=b.onclick; b.onclick=async()=>{ await f(); if(d.open&&!b.disabled) return; if(d.open) d.close(); }; });
      const q=d.querySelector('#cq-q'); if(q) q.oninput=()=>{ const t=q.value.trim().toLowerCase(); let n=0; d.querySelectorAll('#cq-gl > a').forEach(a=>{ a.hidden=!!t&&!a.dataset.n.includes(t); if(!a.hidden) n++; }); d.querySelector('#cq-rien').hidden=n>0; };
      d.querySelector('[data-cq-creer]').onclick=()=>{ d.close(); groupForm(); }; }); }
// une ligne de groupe : photo, nom, jeu et membres
const gLigne = g => { const u=gLoud(g); return `<a class="n-l${u?' neuf':''}" href="${gHref(g.id)}" data-close data-n="${esc(g.name.toLowerCase())}">${gAvatar(g,44)}<div><b><span>${esc(g.name)}</span>${g.private?NI.verrou:''}</b><small>${u?'Nouveaux messages':`${esc(g.game||'Tous les jeux')} · ${g.members.length} membre${g.members.length>1?'s':''}`}</small></div>${u?'<i class="n-neuf" aria-label="Nouveaux messages"></i>':''}</a>`; };
/* ---- Une feuille qui monte du bas (téléphone) ou une fenêtre (ordinateur) : poignée, titre au milieu, croix ---- */
function feuille(titre,html,onOpen,cls){ modal(`<header class="n-f-h"><h3 tabindex="-1" autofocus>${titre}</h3><button type="button" class="n-rond n-f-x" data-close aria-label="Fermer">${NI.croix}</button></header>${html}`,onOpen,'n-feuille'+(cls?' '+cls:'')); }
document.addEventListener('click',e=>{ const t=e.target.closest&&e.target.closest('[data-cq-fusee],[data-cq-plus]'); if(!t) return; if(t.matches('[data-cq-plus]')){ cqMenuClose(); cqPlus(); } else cqFusee(t); });
/* ---- Le haut des pages : retour, grand titre, boutons ronds ----
   nHaut() l'écrit ; cqPage() l'ajoute aux pages plus anciennes (elles ont un .page-head et parfois un lien .back). */
const nRet = (href,attr) => `<a class="n-ret${attr?' '+attr:''}" href="${href||'#/messages'}" data-back aria-label="Retour">${NI.retour}</a>`;   // v72 — le lien ne sert que s'il n'y a pas de page d'avant (navRetour)
const nHaut = (titre,o={}) => `<header class="n-h${o.cls?' '+o.cls:''}">${o.ret===false?'':nRet(typeof o.ret==='string'?o.ret:'',o.pc?'':'n-tel')}<h1>${titre}</h1>${o.act||''}</header>`;
// Ce que la page contient, écrit sur <body> : les styles s'en servent (les vieux navigateurs ne connaissent pas « :has »)
function cqPose(){ const c=document.body.classList, a=(k,s)=>c.toggle(k,!!app.querySelector(s)); a('a-conv','.chat-page,.dm-shell'); a('a-form','.form-actions'); a('a-ob','.ob-actions'); a('a-cartes','.ch-page,.ch-entree'); a('a-hype','.hy-page'); const u=document.getElementById('nav-under'); c.toggle('a-dessous',!!u); c.toggle('a-dessous-plein',!!u&&u.classList.contains('plein')); }
function cqPage(name,arg){ document.body.classList.toggle('cq-plein',!(CQ_RAIL.includes(name)&&!(name==='messages'&&arg))); fichePose(); cqInerte(); cqTete(); dmSideMaj(); dmFit(); POND.sync(); couleurSysteme(); }
// Téléphone, page en plein écran : la colonne est cachée dessous. Le clavier et les lecteurs d'écran ne doivent pas tomber sur ses boutons.
const CQ_TEL=matchMedia('(max-width:999px)');
function cqInerte(){ const c=document.getElementById('coque'); if(c) c.inert=CQ_TEL.matches&&document.body.classList.contains('cq-plein'); }
// La tablette tourne, ou la fenêtre passe d'une taille à l'autre : la page où l'on arrive n'est pas la même, et la barre, la colonne des contacts et le profil se posent autrement
if(CQ_TEL.addEventListener) CQ_TEL.addEventListener('change',()=>{ if(!document.body.classList.contains('has-profile')){ cqInerte(); return; } if(/^#\/(messages|mates)$/.test(location.hash)){ route(); return; }
  const name=document.body.dataset.route; document.body.classList.toggle('a-cote',cqCote(name)); cqPage(name,location.hash.split('/')[2]); renderNav(name); });
document.addEventListener('touchstart',()=>{},{passive:true});   // iPhone : sans écouteur tactile, Safari ne montre pas qu'un bouton est enfoncé (:active)
function cqTete(){ cqPose(); const rail=!document.body.classList.contains('cq-plein');
  const o=app.querySelector('.n-ong [aria-current="page"],.n-ong [aria-selected="true"]'); if(o&&!o.dataset.vu){ const n=o.parentElement; o.dataset.vu='1'; n.scrollLeft=o.offsetLeft-(n.clientWidth-o.offsetWidth)/2; }   // l'onglet choisi est toujours visible
  const pg=app.querySelector(':scope > .wrap.page'), ph=pg&&pg.querySelector(':scope > .page-head');
  if(!ph&&!rail&&pg&&CQ_TEL.matches&&document.body.classList.contains('has-profile')&&!app.querySelector('.n-ret,[data-back]')){ const t=document.createElement('header'); t.className='n-h'; t.innerHTML=nRet(); cqCorps(pg,t); }   // v72 — téléphone : une page en plein écran a toujours une sortie (profil ou groupe introuvable, accès réservé…)
  if(!ph||pg.querySelector('.n-h')) return;
  const bk=pg.querySelector(':scope > .back, :scope > .g-back > .back'), h=ph.querySelector('h1,h2'), p=ph.querySelector('p'), act=[...ph.children].filter(x=>!x.contains(h)&&x!==p);
  const top=document.createElement('header'); top.className='n-h'; if(!rail||bk) top.innerHTML=nRet(bk?bk.getAttribute('href'):'','');
  if(h) top.appendChild(h); act.forEach(x=>top.appendChild(x)); pg.prepend(top);
  if(p){ p.classList.add('n-sous'); ph.replaceWith(p); } else ph.remove(); if(bk){ const w=bk.closest('.g-back'); (w||bk).remove(); } cqCorps(pg,top); }
// le haut de la page (flèche et titre), puis tout le reste dessous
function cqCorps(pg,top){ pg.prepend(top); pg.classList.add('n-page'); const c=document.createElement('div'); c.className='n-corps'; [...pg.children].forEach(x=>{ if(x!==top) c.appendChild(x); }); pg.appendChild(c); }
new MutationObserver(cqPose).observe(PAN,{childList:true});
new MutationObserver(cqTete).observe(app,{childList:true});   // une page qui se redessine toute seule (Modération, écran d'attente…) reprend le même haut
