/* Coopô — js/boutique.js
   Boutique, paiement, page Boutique, inventaire, retour de paiement.
   Les fichiers de js/ sont chargés l'un après l'autre par index.html, dans l'ordre de la liste qui s'y trouve.
   Ce sont des scripts classiques (pas des modules) : ce que chacun déclare est partagé avec tous les autres. */
/* ---- Boutique ---- */
// enabled : true -> les objets payants sont verrouillés (false -> tout est gratuit)
// api     : adresse du serveur de paiement (Vercel). C'est lui qui dit si le paiement est ouvert (voir payInit) et lui seul qui débloque un achat.
const SHOP = { enabled:true, api:'https://coopo-paiement.vercel.app/api', region:'europe-west1', currencies:['XOF'] };   // currencies : devises proposées tant que le serveur n'a pas répondu
// Prix par devise : theme/premium/pack = thèmes · p1..p5 = plaques (couleur, dégradé ou motif, brillant, édition limitée, illustrée) · k4 = toutes les plaques · hype = un Hype
// v75 — Le serveur de paiement envoie ses prix (payInit) et ce sont eux qui s'affichent : le prix montré est toujours le prix encaissé. Ceux d'ici servent seulement s'il ne répond pas : les garder pareils que les siens (lib/catalogue.js du serveur).
const CURRENCIES = {
  XOF:{ label:'F CFA (BCEAO)', unit:'F CFA', theme:2000,  premium:3000,  pack:9000,  p1:500, p2:800, p3:1000, p4:5000, p5:1500, k4:6000, hype:500, hz1:1000, hz3:2700, hz12:9000, countries:['CI','SN','ML','BF','BJ','TG','NE'] },
  XAF:{ label:'F CFA (BEAC)',  unit:'F CFA', theme:2000,  premium:3000,  pack:9000,  p1:500, p2:800, p3:1000, p4:5000, p5:1500, k4:6000, hype:500, hz1:1000, hz3:2700, hz12:9000, countries:['CM','GA','CG'] },
  GNF:{ label:'Franc guinéen', unit:'GNF',   theme:28000, premium:42000, pack:126000, p1:7000, p2:11000, p3:14000, p4:70000, p5:21000, k4:84000, hype:7000, hz1:14000, hz3:37800, hz12:126000, countries:['GN'] },
  CDF:{ label:'Franc congolais', unit:'FC',  theme:10000, premium:15000, pack:45000, p1:2500, p2:4000, p3:5000, p4:25000, p5:7500, k4:30000, hype:2500, hz1:5000, hz3:13500, hz12:45000, countries:['CD'] },
};
const curOK = c => !SHOP.currencies || SHOP.currencies.includes(c);
function curCode(){
  if(S.currency && CURRENCIES[S.currency] && curOK(S.currency)) return S.currency;
  const c=S.me&&S.me.country; const hit=Object.entries(CURRENCIES).find(([k,v])=>v.countries.includes(c)&&curOK(k));
  return hit?hit[0]:(SHOP.currencies&&SHOP.currencies[0])||'XOF';
}
const price = (kind,cur=curCode()) => CURRENCIES[cur][kind];
const PAID_SKINS = ['samurai','soft','lofi','esth','ocean'];   // « ocean » = le thème Lotus (identifiant gardé pour les comptes et les achats)
const RETIRED_SKINS = ['awale','menthe','prunier'];   // thèmes retirés : le compte repasse au thème Coopô, avec un petit mot d'explication
const RETIRED_NAMES = { awale:'Awalé', menthe:'Menthe', prunier:'Prunier' };
const PREMIUM_SKINS = ['ocean'];   // thèmes premium (3 000 F) : Lotus
const skinPrice = (id,cur=curCode()) => price(PREMIUM_SKINS.includes(id)?'premium':'theme',cur);
const money = (n,cur=curCode()) => n.toLocaleString('fr-FR').replace(/\u202f|\u00a0/g,' ')+' '+CURRENCIES[cur].unit;
function ownsAll(){ return !!(S.owned&&S.owned.pack); }
function canUseSkin(id){
  if(!PAID_SKINS.includes(id)) return true;
  if(!AUTH_LIVE || !SHOP.enabled) return true;
  if(S.auth && id===BOOT_SKIN && !(()=>{ try{ return DB._checked||DB._loaded; }catch(e){ return false; } })()) return true; // déjà validé : affiché tout de suite, revérifié après chargement      // mode démo ou boutique fermée : tout est libre
  if(S.auth && isAdmin()) return true;   // modérateurs
  // Anciens cadeaux uniquement. Les nouveaux choix sont dans les thèmes du compte.
  const legacy=refLegacy(); if(legacy>=3 || (id==='soft' && (S.rewards?.referred || legacy>0))) return true;
  return ownsAll() || !!(S.owned&&(S.owned.themes||[]).includes(id));
}
const LOCK_SVG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
// Aperçu d'un thème payant avant achat : 20 secondes, avec une barre pour le débloquer ou quitter
let _preview=null, _prevTick=null;
function previewSkin(id){
  const back=_preview?_preview.back:(S.skinWanted||S.skin||'defaut'); endPreview(true);
  _preview={back,id}; applySkin(id,true,{preview:true,then:()=>route()});
  let bar=document.getElementById('pv-bar'); if(!bar){ bar=document.createElement('div'); bar.id='pv-bar'; bar.setAttribute('role','status'); document.body.appendChild(bar); }
  let left=20; bar.innerHTML=`<span><b>${esc(SKINS[id].label)}</b><small>aperçu · ${left} s</small></span><button class="btn btn-sm btn-ac" type="button" data-pv-buy="${id}">Débloquer</button><button class="btn btn-sm" type="button" data-pv-end>Quitter</button>`; bar.hidden=false;
  _prevTick=setInterval(()=>{ left--; if(left<=0){ endPreview(); toast('Fin de l\'aperçu'); } else { const s=bar.querySelector('small'); if(s) s.textContent=`aperçu · ${left} s`; } },1000);
}
function endPreview(silent){ if(!_preview) return; const back=_preview.back; _preview=null; clearInterval(_prevTick); const bar=document.getElementById('pv-bar'); if(bar) bar.hidden=true;
  if(!silent) applySkin(back,true,{then:()=>route()}); }
document.addEventListener('click',e=>{ const b=e.target.closest('[data-pv-buy]'); if(b){ buy('theme:'+b.dataset.pvBuy); return; } if(e.target.closest('[data-pv-end]')) endPreview(); });
/* ================= BOUTIQUE : thèmes, plaques nominatives, packs =================
   Les prix sont répétés dans lib/catalogue.js du serveur de paiement, et c'est LUI qui fait foi :
   le navigateur ne décide jamais d'un prix ni d'un achat. Un objet n'est débloqué que si le serveur l'a écrit dans purchases/{uid}. */
// Une plaque nominative = un bandeau décoré DERRIÈRE toute la ligne d'un joueur (photo, pseudo, statut) : une couleur, un dessin à droite, une animation au survol.
// Chaque plaque a son propre fond et sa propre couleur de texte : elle reste donc lisible sur tous les thèmes.
// Le dessin de chaque plaque est dans le style « coopo-plaques » d'index.html (classe .pq-<id>). Deux sortes :
//   im:true  → une petite scène en images, rangée dans plaques/ : <id>.webp (fixe) et <id>.avif (animée). Voir atelier/plaques-images.
//   sinon    → un dessin fait de formes, écrit dans la feuille de style. Voir atelier/plaques.
const PLATES = {
  base:{label:'Classique',cat:'base',im:true,desc:'Offerte à tous les joueurs'},
  rubis:{label:'Rubis',cat:'couleur',im:true}, saphir:{label:'Saphir',cat:'couleur',im:true}, emeraude:{label:'Émeraude',cat:'couleur',im:true}, onyx:{label:'Onyx',cat:'couleur',im:true},
  aurore:{label:'Sunset',cat:'degrade',im:true,tag:'Populaire'}, lagune:{label:'Lagune',cat:'degrade',im:true},
  pixel:{label:'Pixel',cat:'gaming',tag:'Populaire'},
  holo:{label:'Holo',cat:'brillant',im:true,tag:'De retour'},
  // 23 novembre 2026 — d'après des motifs choisis par Aki (dessins originaux) : des carpes koï, des nuages porte-bonheur
  koi:{label:'Koï',cat:'illustre',im:true,tag:'Nouveau'}, nuages:{label:'Nuages',cat:'illustre',im:true,tag:'Nouveau'},
  galaxie:{label:'Galaxie',cat:'rare',im:true}, foudre:{label:'Foudre',cat:'rare',im:true},
  // Retirées (voir RETIRED_PLATES) : elles restent ici pour les joueurs qui les ont
  ambre:{label:'Ambre',cat:'couleur'}, braise:{label:'Braise',cat:'degrade'}, neon:{label:'Néon',cat:'degrade'}, manette:{label:'Manette',cat:'gaming'}, circuit:{label:'Circuit',cat:'gaming'}, damier:{label:'Damier',cat:'gaming'},
  or:{label:'Or',cat:'brillant'}, chrome:{label:'Chrome',cat:'brillant'}, dragon:{label:'Dragon',cat:'rare'}, coquelicots:{label:'Coquelicots',cat:'illustre'}, bouffon:{label:'Bouffon',cat:'illustre'}, soleil:{label:'Soleil rouge',cat:'illustre'},
  flamme10:{label:'Étincelle',cat:'recompense'}, flamme30:{label:'Brasier',cat:'recompense'}, flamme100:{label:'Fournaise',cat:'recompense'}, flamme365:{label:'Flamme éternelle',cat:'recompense'}, souvenir:{label:'Souvenir Awalé',cat:'recompense'},
  // « soon:true » = pas encore en vente : on la voit dans la boutique sous « Bientôt », avec un aperçu, et personne ne peut l'acheter.
  // Elle passe en vente toute seule quand le serveur de paiement dit qu'il la vend (payCatalogue). Pour en ajouter une : lib/catalogue.js du serveur, puis ici.
};
// Le prix de chaque famille, et les rayons de la boutique : [titre, familles, phrase]
const PLATE_PRIX={couleur:'p1',degrade:'p2',gaming:'p2',brillant:'p3',illustre:'p5',rare:'p4'};
const PLATE_RAYONS=[['Couleurs',['couleur'],'Une matière précieuse derrière ton pseudo.'],['Décors animés',['degrade','gaming','brillant','illustre'],'Un petit décor qui bouge derrière ton pseudo.'],['Édition limitée',['rare'],'En vente pour un temps limité, puis plus jamais.']];
const RARE_UNTIL='2027-01-31';   // dernier jour de vente des plaques en édition limitée (le serveur applique la même date)
const rareOpen = () => Date.now() < Date.parse(RARE_UNTIL+'T23:59:59Z');
// Plaques retirées (22 novembre et 27 décembre 2026) : plus en vente, plus montrées dans la boutique, plus offertes (même aux modérateurs).
// Un joueur qui en a vraiment acheté ou gagné une la garde : elle reste dans son inventaire, avec son dessin, et s'affiche toujours sur son profil.
const RETIRED_PLATES=['or','chrome','braise','souvenir', 'ambre','neon','manette','circuit','damier','coquelicots','bouffon','dragon','soleil','flamme10','flamme30','flamme100','flamme365'];
const platesIn = cat => Object.keys(PLATES).filter(k=>PLATES[k].cat===cat&&!RETIRED_PLATES.includes(k));
const platesSoon = () => Object.keys(PLATES).filter(k=>PLATES[k].soon);   // plaques en préparation : pas encore en vente
const PPACKS={ plaques:{label:'Toutes les plaques',price:'k4',tag:'Populaire'} };   // un seul pack (depuis la version 75)
const ppackItems = k => PPACKS[k] ? ['couleur','degrade','gaming','brillant','illustre'].flatMap(platesIn) : [];   // tout, sauf les éditions limitées
const platePrice = (id,cur=curCode()) => { const k=PLATE_PRIX[PLATES[id].cat]; return k?price(k,cur):0; };
const plateOf = p => { const id=p&&p.plate; return id&&PLATES[id]?id:''; };
// plq(p)    le bandeau de la plaque d'un joueur : à glisser EN PREMIER dans sa ligne (rien si le joueur n'a pas de plaque)
// plqOn(p)  les classes à ajouter à cette ligne ; live = la plaque s'anime sans attendre le survol (profil, conversation ouverte, mon profil du bas sur téléphone, aperçu)
const plq = p => plateOf(p)?'<i class="plq" aria-hidden="true"><i></i></i>':'';
const plqOn = (p,live) => { const id=plateOf(p); return id?` plq-on pq-${id}${PLATES[id].im?' plq-im':''}${live?' plq-live':''}`:''; };
// Une plaque montrée « en situation » dans la boutique : la ligne d'un joueur, avec sa photo, son pseudo et son statut
const plqDemo = id => { const me={...publicMe(),plate:id}; return `<div class="plq-demo${plqOn(me)}">${plq(me)}${avatar(me,34)}<div><b>${esc(me.name)}</b><span class="muted">En ligne</span></div></div>`; };
// Dans la boutique, une plaque s'anime quand elle est à l'écran (ailleurs : quand on passe la souris sur la ligne).
// Au doigt, seulement si le joueur s'arrête dessus : faire défiler la page ne télécharge pas toutes les animations.
let _plqIO=null;
function plqWatch(){ if(_plqIO) _plqIO.disconnect(); if(!('IntersectionObserver' in window)) return; const attente=matchMedia('(pointer:coarse)').matches?500:0;
  _plqIO=new IntersectionObserver(es=>es.forEach(e=>{ const x=e.target; clearTimeout(x._plq); if(e.isIntersecting) x._plq=setTimeout(()=>x.classList.add('plq-live'),attente); else x.classList.remove('plq-live'); }),{threshold:.6});
  document.querySelectorAll('.shop .plq-demo').forEach(x=>_plqIO.observe(x)); }
function ownsPlate(id){ const pl=PLATES[id]; if(!pl) return false; if(pl.cat==='base') return true;
  const aMoi=(((pl.cat==='recompense'?S.rewards:S.owned)||{}).plates||[]).includes(id);   // achetée, ou gagnée
  if(pl.soon||RETIRED_PLATES.includes(id)) return aMoi;   // pas encore, ou plus en vente : seulement si on l'a vraiment
  if(!AUTH_LIVE||!SHOP.enabled) return true;   // démonstration : tout est libre
  if(S.auth&&isAdmin()) return true;           // modérateurs
  return aMoi; }
function setPlate(id){ if(!S.me) return; id=id&&PLATES[id]&&ownsPlate(id)?id:''; S.me.plate=id; if(S.auth) S.profiles[S.auth.uid]=S.me; save(); DB.savePlate(id);
  toast(id?`Plaque ${PLATES[id].label} équipée`:'Plaque retirée'); }
// Aperçu d'une plaque avec sa propre photo, avant de l'acheter : la bannière de son profil, puis la ligne que les autres voient (conversation, Matchs, groupes)
function platePreview(id){ const pl=PLATES[id]; if(!pl) return; const me={...publicMe(),plate:id}, own=ownsPlate(id), on=plateOf(S.me)===id;
  const act = own ? (on?`<button class="btn" data-use-plate="" data-close>Retirer</button>`:`<button class="btn btn-ac" data-use-plate="${id}" data-close>Équiper</button>`)
    : pl.soon||pl.cat==='recompense'||(pl.cat==='rare'&&!rareOpen()) ? '' : `<button class="btn btn-ac" data-shop-buy="plate:${id}">${money(platePrice(id))}</button>`;
  modal(`<h3>Plaque ${esc(pl.label)}</h3><p class="muted">Voilà ce que les autres joueurs verront.</p>
    <div class="np-prev"><div class="np-prev-conv"><div class="np-prev-tete${plqOn(me,1)}">${plq(me)}<i>${NI.retour}</i>${avatar(me,32)}<b>${esc(me.name)}</b><i>${NI.tel}</i></div><p class="muted">Tout en haut de tes conversations</p></div>
      <div class="np-prev-row${plqOn(me,1)}">${plq(me)}${avatar(me,40)}<div><b>${esc(me.name)}</b><span class="muted">Matchs et groupes</span></div></div></div>
    <p class="muted" style="margin-top:10px;font-size:13px">Dans leur liste de messages, elle ne se montre que sur la conversation ouverte. Sur ton profil, un bouton permet de la voir.</p>
    ${pl.soon&&!own?'<p class="hint">Cette plaque est en préparation : elle n\'est pas encore en vente.</p>':''}
    <div class="dlg-actions"><button class="btn btn-ghost" data-close>Fermer</button>${act}</div>`); }

/* ---- Paiement : le serveur dit s'il est ouvert (mode « test » = faux paiements, réservés aux modérateurs) ---- */
const PAY={ mode:'off', label:'', loaded:false, mail:false };   // mail : après un achat, le serveur envoie un ticket par e-mail
// v75 — Le serveur envoie aussi ses prix et ce qu'il vend : le prix affiché est celui qui sera encaissé, et une plaque (ou le pack) « Bientôt » passe en vente dès qu'il la connaît.
function payCatalogue(j){
  for(const [c,P] of Object.entries(j.prices||{})) if(CURRENCIES[c]) for(const k of ['theme','premium','pack','p1','p2','p3','p4','p5','k4','hype','hz1','hz3','hz12']) if(Number.isInteger(P[k])&&P[k]>0) CURRENCIES[c][k]=P[k];
  for(const [L,ids] of [[PLATES,j.plates],[PPACKS,j.packs]]) if(Array.isArray(ids)) ids.forEach(id=>{ if(L[id]) delete L[id].soon; });
  const h=j.hype; HY.vente=!!h&&typeof h==='object'; if(HY.vente) for(const k of ['jours','max']) if(Number.isInteger(h[k])&&h[k]>0) HY[k]=h[k];   // Hype : en vente ou non (js/hype.js)
  const z=j.horizon; HZ.vente=!!z&&typeof z==='object'; if(HZ.vente&&Number.isInteger(z.essai)&&z.essai>0) HZ.essai=z.essai;   // Horizon : pareil (js/horizon.js)
  PAY.mail=j.mail===true; }
async function payInit(){ if(PAY.loaded||PAY._busy||!SHOP.api||!AUTH_LIVE) return; PAY._busy=true;
  try{ const r=await fetch(SHOP.api.replace(/\/$/,'')+'/config'); if(r.ok){ const j=await r.json();
      if(j&&(j.mode==='test'||j.mode==='live')){ PAY.mode=j.mode; PAY.label=String(j.label||'').slice(0,60);
        if(Array.isArray(j.currencies)){ const cs=j.currencies.filter(c=>CURRENCIES[c]); if(cs.length) SHOP.currencies=cs; } } if(j) payCatalogue(j); } }catch(e){}
  PAY.loaded=true; PAY._busy=false;
  if(/^#\/(boutique|inventaire)/.test(location.hash)){ const y=pgY(); route(); pgTo(y); } else { hyMaj(); hzMaj(); } }
const canPay = () => PAY.mode==='live' || (PAY.mode==='test' && isAdmin());
const TEST_NOTE='<div class="test-note" role="note"><b>Mode test</b><span>Faux paiement : aucun argent n\'est débité. Réservé à la modération, pour vérifier que tout marche.</span></div>';
// Description d'un article : 'theme:<id>', 'pack' (tous les thèmes), 'plate:<id>', 'ppack:<id>', 'hype:<groupe>:<combien>', 'horizon:<mois>' (et ':<joueur>' si c'est un cadeau)
function itemInfo(item,cur=curCode()){ const [k,id,nb]=String(item).split(':');
  if(k==='hype'){ const g=gById(id), n=+nb; return Number.isInteger(n)&&n>0?{title:n+' Hype',desc:`Pour ${g?`«\u00a0${g.name}\u00a0»`:'une communauté'}, pendant ${HY.jours} jours.`,price:n*price('hype',cur)}:null; }
  if(k==='horizon'){ const d=HZ_DUREES.find(x=>String(x[0])===id), p=nb&&PLAYERS.find(x=>x.id===nb); return d?{title:'Horizon, '+d[1],desc:nb?`Offert à ${p?p.name:'un mate'}.`:'Tu paies une seule fois\u00a0: rien n\'est prélevé tout seul.',price:price('hz'+id,cur)}:null; }
  if(k==='theme'&&SKINS[id]&&PAID_SKINS.includes(id)) return {title:'Thème '+SKINS[id].label,desc:SKINS[id].desc,price:skinPrice(id,cur)};
  if(k==='pack') return {title:'Tous les thèmes',desc:`Les ${PAID_SKINS.length} thèmes payants d'un coup.`,price:price('pack',cur)};
  if(k==='plate'&&PLATES[id]&&platePrice(id,cur)) return {title:'Plaque '+PLATES[id].label,desc:'Un bandeau animé derrière ton pseudo, visible par tous les joueurs.',price:platePrice(id,cur)};
  if(k==='ppack'&&PPACKS[id]) return {title:PPACKS[id].label,desc:`${ppackItems(id).length} plaques : ${ppackItems(id).map(x=>PLATES[x].label).join(', ')}.`,price:price(PPACKS[id].price,cur)};
  return null; }
// v88 — Le ticket par e-mail. Une case déjà cochée, que le joueur peut décocher ; rien tant que le serveur n'en envoie pas, ni à une adresse pas encore vérifiée (on écrirait peut-être à quelqu'un d'autre).
const mailVerifie = () => { try{ const u=firebase.auth().currentUser; return !!(u&&u.email&&u.emailVerified); }catch(e){ return false; } };
const ticketCase = () => !PAY.mail?'':mailVerifie()?`<label class="buy-consent"><input type="checkbox" id="buy-ticket" checked><span>Recevoir mon ticket par e-mail<small>Il part à l'adresse de ton compte, avec Gmail.</small></span></label>`
  :`<p class="muted buy-note">Pour recevoir un ticket par e-mail, vérifie d'abord ton adresse dans tes <a href="#/parametres/compte" data-close>réglages</a>.</p>`;
function buy(item){ const inf=itemInfo(item); if(!inf) return;
  const head=`<h3>${esc(inf.title)}</h3><p class="muted">${esc(inf.desc)}</p>`, close='<div class="dlg-actions"><button class="btn" data-close>Fermer</button></div>';
  if(!AUTH_LIVE){ modal(head+'<p class="muted">En démonstration, tout est déjà débloqué.</p>'+close); return; }
  if(!canPay()){ modal(head+`<div class="buy-line"><span>Prix</span><strong>${money(inf.price)}</strong></div><div class="soon-note"><b>Bientôt disponible</b><span>Le paiement par Mobile Money arrive bientôt. En attendant, tu peux utiliser l'aperçu.</span></div>`+close); return; }
  if(!S.auth||!(S.me&&S.me.dob)){ modal(head+'<p class="muted">Termine ton profil avant de faire un achat.</p><div class="dlg-actions"><a class="btn btn-ac" href="#/profil" data-close>Compléter mon profil</a></div>'); return; }
  const minor=ageGroup(S.me)==='minor'; let cur=curCode(); const many=(SHOP.currencies||Object.keys(CURRENCIES)).length>1;
  modal(`${head}${PAY.mode==='test'?TEST_NOTE:''}
    ${many?`<div class="field buy-cur"><label for="buy-cur">Devise</label><select id="buy-cur">${Object.entries(CURRENCIES).filter(([k])=>curOK(k)).map(([k,v])=>`<option value="${k}" ${k===cur?'selected':''}>${v.label} (${k})</option>`).join('')}</select></div>`:''}
    <div class="buy-line"><span>À payer</span><strong id="buy-price">${money(inf.price,cur)}</strong></div>
    ${minor?`<label class="buy-consent"><input type="checkbox" id="buy-parent"> Un parent ou tuteur est d'accord avec cet achat.</label>`:''}
    ${ticketCase()}
    <p class="muted buy-note">${PAY.mode==='test'?'Tu vas arriver sur une page de faux paiement.':`Paiement sécurisé${PAY.label?' par '+esc(PAY.label):''}.`} ${item.startsWith('hype:')?'Un Hype reste à la communauté.':/^horizon:\d+:/.test(item)?'Horizon va sur le compte de ton mate.':'L\'achat est lié à ton compte.'} <a href="#/remboursement" data-close>Politique de remboursement</a>.</p>
    <p class="ferr" id="buy-err" role="alert"></p>
    <div class="dlg-actions"><button class="btn btn-ghost" data-close>Annuler</button><button class="btn btn-ac" id="buy-go">Payer</button></div>`, d=>{
    const sel=d.querySelector('#buy-cur'); if(sel) sel.onchange=()=>{ cur=sel.value; S.currency=cur; save(); d.querySelector('#buy-price').textContent=money(itemInfo(item,cur).price,cur); };
    d.querySelector('#buy-go').onclick=async ev=>{ const b=ev.currentTarget, err=d.querySelector('#buy-err'), pc=d.querySelector('#buy-parent'), tk=d.querySelector('#buy-ticket');
      if(minor && !(pc&&pc.checked)){ err.textContent='Coche la case pour confirmer l\'accord de ton parent ou tuteur.'; return; }
      if(!(DB.live&&DB.fns)){ err.textContent='Le serveur de paiement n\'est pas prêt. Réessaie dans un instant.'; return; }
      b.disabled=true; b.textContent='Redirection…'; err.textContent='';
      try{ const r=await DB.fns.httpsCallable('createPayment')({item,currency:cur,price:itemInfo(item,cur).price,parentConsent:!!(pc&&pc.checked),...(tk&&tk.checked?{ticket:true}:{})}); const u=String((r.data&&r.data.url)||'');
        if(u.startsWith('#/')){ d.close(); location.hash=u; } else if(/^https:\/\//.test(u)){ if(window.COOPO_PC) pcPaie(u,r.data.tx); else location.href=u; } else throw new Error('Le paiement n\'a pas pu démarrer.'); }
      catch(e){ err.textContent=(e&&e.message)||'Le paiement n\'a pas pu démarrer.'; b.disabled=false; b.textContent='Payer'; } }; }); }

/* ---- La page Boutique ---- */
const SHOP_TABS=[['themes','Thèmes'],['plaques','Plaques'],['packs','Packs']];
// les onglets soulignés de la boutique ; l'inventaire est le dernier
const shopOng = tab => `<nav class="n-ong" aria-label="Boutique">${[...SHOP_TABS.map(([k,l])=>['#/boutique/'+k,l,k]),['#/inventaire','Inventaire','inventaire']].map(([h,l,k])=>`<a href="${h}"${tab===k?' aria-current="page"':''}>${l}</a>`).join('')}</nav>`;
const shopTag = t => t?`<span class="shop-tag${t==='Édition limitée'?' rare':''}">${t}</span>`:'';
const SKIN_TAGS={ ocean:'Nouveau', samurai:'Populaire' };
function themeCard(id){ const t=SKINS[id], paid=PAID_SKINS.includes(id), own=canUseSkin(id), on=(S.skinWanted||S.skin)===id&&!_preview;
  const prev=`<div class="shop-prev shop-prev-th" data-th="${id}" style="--a:${t.sw[0]};--b:${t.sw[1]};--c2:${t.sw[2]};--rang:${PAID_SKINS.indexOf(id)}"><div class="th-mock"><i></i><i></i><i></i><b></b></div></div>`;
  const act = own ? (on?'<button class="btn btn-sm" disabled>Actif</button>':`<button class="btn btn-sm btn-ac" data-use-skin="${id}">Utiliser</button>`)
    : `<button class="btn btn-sm btn-ghost" data-shop-prev="theme:${id}">Aperçu</button><button class="btn btn-sm btn-ac" data-shop-buy="theme:${id}">${money(skinPrice(id))}</button>`;
  return `<article class="shop-card${own?' owned':''}">${prev}${shopTag(own?'':SKIN_TAGS[id])}<div class="shop-info"><b>${esc(t.label)}</b><span class="muted">${esc(t.desc)}</span>${own?`<small class="shop-own">${paid?'À toi':'Gratuit'}</small>`:''}</div><div class="shop-foot">${act}</div></article>`; }
function plateCard(id){ const pl=PLATES[id], own=ownsPlate(id), on=plateOf(S.me)===id, rare=pl.cat==='rare', sold=rare&&!rareOpen();
  const act = own ? (on?`<button class="btn btn-sm" data-use-plate="">Retirer</button>`:`<button class="btn btn-sm btn-ac" data-use-plate="${id}">Équiper</button>`)
    : `<button class="btn btn-sm btn-ghost" data-shop-prev="plate:${id}">Aperçu</button>${sold||pl.soon?'':`<button class="btn btn-sm btn-ac" data-shop-buy="plate:${id}">${money(platePrice(id))}</button>`}`;
  const sub = own ? (on?'Équipée':'À toi') : pl.soon ? 'Bientôt en vente' : rare ? (sold?'Plus en vente':`Jusqu'au ${new Date(RARE_UNTIL).toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'})}`) : pl.cat==='base' ? pl.desc : '';
  return `<article class="shop-card${own?' owned':''}${rare?' is-rare':''}"><div class="shop-prev shop-prev-np">${plqDemo(id)}</div><div class="shop-info"><b>${esc(pl.label)}${shopTag(own?'':pl.soon?'Bientôt':rare?'Édition limitée':pl.tag).replace('shop-tag','shop-tag in')}</b>${sub?`<span class="muted">${esc(sub)}</span>`:''}</div><div class="shop-foot">${act}</div></article>`; }
function packCard(item){ const inf=itemInfo(item), [k,id]=item.split(':'); let prev, own, full, tag='';
  if(k==='pack'){ own=ownsAll()||PAID_SKINS.every(canUseSkin); full=PAID_SKINS.reduce((a,x)=>a+skinPrice(x),0); tag='Populaire';
    prev=`<div class="shop-prev shop-prev-pk pk-th">${PAID_SKINS.map((x,i)=>`<i class="th-bande" style="--rang:${i};--a:${SKINS[x].sw[0]}"></i>`).join('')}</div>`; }
  else { const its=ppackItems(id); own=its.every(ownsPlate); full=its.reduce((a,x)=>a+platePrice(x),0); tag=PPACKS[id].tag||'';
    prev=`<div class="shop-prev shop-prev-pk pk-plq">${its.map(x=>`<span class="${plqOn({plate:x}).trim()}">${plq({plate:x})}</span>`).join('')}</div>`; }
  const eco=full-inf.price;
  return `<article class="shop-card shop-pack${own?' owned':''}">${prev}<div class="shop-info"><b>${esc(inf.title)}${shopTag(own?'':tag).replace('shop-tag','shop-tag in')}</b><span class="muted">${esc(inf.desc)}</span>${!own&&eco>0?`<small class="shop-eco">${money(eco)} d'économie</small>`:''}</div>
    <div class="shop-foot">${own?'<button class="btn btn-sm" disabled>Déjà à toi</button>':`<button class="btn btn-sm btn-ac" data-shop-buy="${item}">${money(inf.price)}</button>`}</div></article>`; }
function viewShop(tab){
  if(dataPending()) return loadingView('Boutique');
  if(!S.me) return needProfile('Boutique');
  payInit();
  if(tab==='objets'){ navRemplace('#/inventaire'); return; }   // ancien onglet « Mes objets » : c'est maintenant l'inventaire
  tab=SHOP_TABS.some(x=>x[0]===tab)?tab:'themes';
  const many=AUTH_LIVE&&(SHOP.currencies||Object.keys(CURRENCIES)).length>1;
  let body='';
  if(tab==='themes') body=`<div class="shop-grid">${Object.keys(SKINS).map(themeCard).join('')}</div>`;
  else if(tab==='plaques') body=`<section class="shop-sec"><h3>Offerte</h3><p class="muted">Une plaque, c'est un bandeau décoré derrière ton pseudo : tout en haut de tes conversations, dans les Matchs et dans les groupes.</p><div class="shop-grid shop-grid-np">${plateCard('base')}</div></section>`
    + PLATE_RAYONS.map(([titre,cats,phrase])=>{ const L=cats.flatMap(platesIn).filter(x=>!PLATES[x].soon); return L.length?`<section class="shop-sec${cats[0]==='rare'?' shop-sec-rare':''}"><h3>${titre}</h3><p class="muted">${phrase}</p><div class="shop-grid shop-grid-np">${L.map(plateCard).join('')}</div></section>`:''; }).join('')
    + (platesSoon().length?`<section class="shop-sec"><h3>Bientôt</h3><p class="muted">Des plaques en préparation. Tu peux déjà regarder l'aperçu.</p><div class="shop-grid shop-grid-np">${platesSoon().map(plateCard).join('')}</div></section>`:'');
  else if(tab==='packs') body=`<div class="shop-grid shop-grid-wide">${['pack',...Object.keys(PPACKS).filter(k=>!PPACKS[k].soon).map(k=>'ppack:'+k)].map(packCard).join('')}</div>`;
  app.innerHTML=`<div class="wrap page n-page n-large shop">${nHaut('Boutique',{ret:'#/profil'})}${shopOng(tab)}<div class="n-corps">
      ${many?`<div class="field shop-cur"><label for="shop-cur">Devise</label><select id="shop-cur">${Object.entries(CURRENCIES).filter(([k])=>curOK(k)).map(([k,v])=>`<option value="${k}" ${k===curCode()?'selected':''}>${v.label}</option>`).join('')}</select></div>`:''}
    ${PAY.mode==='test'&&isAdmin()?TEST_NOTE.replace('</div>','<button class="btn btn-sm" data-shop-buy="plate:rubis">Essayer un faux achat</button></div>'):''}${HZ.ouvert?`<nav class="n-menu" aria-label="Horizon">${hzLigne()}</nav>`:''}${body}</div></div>`;
  plqWatch();
}
/* ---- Inventaire : tout ce que le joueur possède, à équiper en un clic (idée de Neko) ---- */
function viewInventory(){
  if(dataPending()) return loadingView('Inventaire');
  if(!S.me) return needProfile('Inventaire');
  const th=Object.keys(SKINS).filter(canUseSkin), pls=Object.keys(PLATES).filter(ownsPlate), cur=(SKINS[S.skinWanted||S.skin]||SKINS.defaut).label, pl=plateOf(S.me);
  app.innerHTML=`<div class="wrap page n-page n-large shop inv">${nHaut('Inventaire',{ret:'#/profil'})}${shopOng('inventaire')}<div class="n-corps"><p class="n-sous">Touche « Utiliser » ou « Équiper » : c'est appliqué tout de suite.</p>
    <section class="panel inv-now"><div class="me-id inv-look${plqOn(publicMe(),1)}">${plq(publicMe())}${avatar(publicMe(),56)}<div class="me-who"><b class="me-name">${esc(S.me.name)}</b><span class="muted">Ton look actuel</span></div></div><p class="muted">Thème : <b>${esc(cur)}</b> · Plaque : <b>${pl?esc(PLATES[pl].label):'aucune'}</b></p>
      <div class="inv-acts">${pl?'<button class="btn btn-ghost btn-sm" data-use-plate="">Retirer la plaque</button>':''}<a class="btn btn-sm" href="#/boutique">Aller à la boutique</a></div></section>
    ${refReady()?'<a class="btn btn-ac" href="#/parametres/parrainage">Choisir mon thème gratuit</a>':''}
    <section class="shop-sec"><h3>Mes thèmes <small>${th.length}</small></h3><div class="shop-grid">${th.map(themeCard).join('')}</div></section>
    <section class="shop-sec"><h3>Mes plaques <small>${pls.length}</small></h3><div class="shop-grid shop-grid-np">${pls.map(plateCard).join('')}</div></section></div></div>`;
  plqWatch();
}
document.addEventListener('change',e=>{ if(e.target&&(e.target.id==='shop-cur'||e.target.id==='set-cur')){ S.currency=e.target.value; save(); const y=pgY(); route(); pgTo(y); } });
document.addEventListener('click',e=>{ const t=e.target;
  const bb=t.closest('[data-shop-buy]'); if(bb){ buy(bb.dataset.shopBuy); return; }
  const pv=t.closest('[data-shop-prev]'); if(pv){ const [k,id]=pv.dataset.shopPrev.split(':'); if(k==='theme'){ try{ if(dlg.open) dlg.close(); }catch(err){} previewSkin(id); } else platePreview(id); return; }
  const up=t.closest('[data-use-plate]'); if(up){ setPlate(up.dataset.usePlate); if(/^#\/(boutique|inventaire)/.test(location.hash)){ const y=pgY(); route(); pgTo(y); } return; }
  const us=t.closest('[data-use-skin]'); if(us){ const id=us.dataset.useSkin; if(!SKINS[id]||!canUseSkin(id)) return; const y=pgY();
    applySkin(id,true,{then:()=>{ route(); pgTo(y); }}); DB.saveSkin(id); toast(`Thème ${SKINS[id].label} activé`); return; }
  if(t.closest('[data-inv-go]')){ location.hash='#/inventaire'; return; }
  if(t.closest('.skin-btn')){ location.hash='#/boutique'; } });

/* ---- Retour de paiement ---- */
// v88 — Demande au serveur d'envoyer le ticket. L'achat est déjà affiché : s'il n'y a pas de ticket (case décochée, envoi fermé) ou si ça rate, on ne dit rien, et le serveur réessaie tout seul plus tard.
const TICKET_DIT={ sent:'Ton ticket est parti par e-mail. S\'il n\'est pas dans ta boîte, regarde dans les spams.', todo:'Ton ticket arrivera par e-mail un peu plus tard.' }; TICKET_DIT.sending=TICKET_DIT.sent;
async function ticketPart(tx){ const boite=app.querySelector('.empty'); let etat=''; try{ etat=(await DB.fns.httpsCallable('ticket')({tx})).data.mail; }catch(e){}
  if(boite&&boite.isConnected&&typeof TICKET_DIT[etat]==='string') boite.insertAdjacentHTML('beforeend',`<p class="muted tk-dit" role="status">${TICKET_DIT[etat]}</p>`); }
// Modération : les articles dont on peut s'envoyer un faux ticket
const ticketArticles = () => [['Plaques',PLATE_RAYONS.flatMap(r=>r[1]).flatMap(platesIn).filter(k=>!PLATES[k].soon&&(PLATES[k].cat!=='rare'||rareOpen())).map(k=>'plate:'+k)],['Thèmes',PAID_SKINS.map(k=>'theme:'+k)],['Packs',['pack',...Object.keys(PPACKS).filter(k=>!PPACKS[k].soon).map(k=>'ppack:'+k)]]]
  .map(([titre,L])=>`<optgroup label="${titre}">${L.map(x=>`<option value="${x}">${esc(itemInfo(x).title)}</option>`).join('')}</optgroup>`).join('');
function viewPayment(tx){
  const box=(h,p,act='')=>`<div class="wrap page n-page">${nHaut('Paiement',{ret:'#/boutique'})}<div class="n-corps"><div class="empty"><h3>${h}</h3><p class="muted">${p}</p>${act}</div></div></div>`;   // v72 — toujours une flèche : on n'est jamais coincé ici
  if(!tx){ app.innerHTML=box('Paiement interrompu','Aucun montant n\'a été débité. Tu peux réessayer depuis la boutique.','<a class="btn" href="#/boutique">Retour à la boutique</a>'); return; }
  if(!S.auth){ app.innerHTML=box('Connecte-toi','Connecte-toi avec le compte qui a fait l\'achat pour le récupérer.','<a class="btn btn-ac" href="#/connexion">Se connecter</a>'); return; }
  app.innerHTML=box('Vérification du paiement…','Ça prend quelques secondes.');
  let tries=0;
  const check=async()=>{
    if(!location.hash.startsWith('#/paiement')) return;
    if(!(DB.live&&DB.fns)){ if(tries++<10) return setTimeout(check,800); app.innerHTML=box('Vérification impossible','Recharge la page dans un instant.'); return; }
    try{ const r=(await DB.fns.httpsCallable('checkPayment')({tx})).data;
      const hy=String(r.item||'').startsWith('hype:')?String(r.item).split(':'):null;
      if(hy&&r.status==='paid'){ await Promise.all([DB.loadPurchases(),DB.loadGroups(true)]); const g=gById(hy[1]), n=+hy[2]||1, niv=g?hyNiv(g):0;
        app.innerHTML=box('Merci !',`${n>1?`Tes ${n} Hype font monter`:'Ton Hype fait monter'} ${g?`«\u00a0${esc(g.name)}\u00a0»`:'ta communauté'} pendant ${HY.jours} jours.${niv?` Elle est au niveau ${niv}.`:''}`,g?`<a class="btn btn-ac" href="${gHref(g.id)}">Voir ma communauté</a>`:''); ticketPart(tx); return; }
      if(hy&&r.status==='review'){ app.innerHTML=box('Paiement en vérification','Ton paiement est arrivé, mais la communauté n\'existe peut-être plus : rien ne lui a été donné. Écris-nous via «\u00a0Nous écrire\u00a0» avec la référence '+esc(tx)+', et on te rembourse.'); return; }
      if(r.status==='paid'&&String(r.item||'').startsWith('horizon:')){ await DB.loadPurchases(); const qui=String(r.item).split(':')[2], p=qui&&PLAYERS.find(x=>x.id===qui); hzPose();
        app.innerHTML=box('Merci !',qui?`${p?esc(p.name):'Ton mate'} a maintenant Horizon.`:`Horizon est à toi jusqu'au ${hzDate(hzFin(S.me))}.`,`<a class="btn btn-ac" href="#/horizon">${qui?'Revenir à Horizon':'Choisir mon fond'}</a>`); ticketPart(tx); return; }
      if(r.status==='paid'){ await DB.loadPurchases(); const item=String(r.item||''), [k,id]=item.split(':'), inf=itemInfo(item);
        if(k==='theme'&&SKINS[id]){ applySkin(id,true); DB.saveSkin(id); } else if(k==='plate'&&PLATES[id]&&ownsPlate(id)) setPlate(id);
        app.innerHTML=box('Merci, c\'est débloqué !', k==='theme'?`Le thème ${esc(SKINS[id]?.label||id)} est à toi et vient d'être activé.`:k==='plate'?`La plaque ${esc(PLATES[id]?.label||id)} est à toi et vient d'être équipée.`:`${esc(inf?inf.title:'Ton achat')} : tout est à toi. Retrouve-le dans ton inventaire.`,'<a class="btn btn-ac" href="#/inventaire">Voir mon inventaire</a>'); ticketPart(tx); return; }
      if(r.status==='failed'){ app.innerHTML=box('Paiement non abouti','Le paiement a été refusé ou annulé. Rien n\'a été débloqué et rien n\'a été débité.','<a class="btn" href="#/boutique">Retour à la boutique</a>'); return; }
      if(r.status==='review'){ app.innerHTML=box('Paiement en vérification','Le montant reçu ne correspond pas au prix. La modération va vérifier : écris-nous via « Nous écrire » avec la référence '+esc(tx)+'.'); return; }
      if(tries++<8) return setTimeout(check,5000);
      app.innerHTML=box('Paiement en attente',`Si tu as validé le paiement sur ton téléphone, il sera pris en compte automatiquement dans quelques minutes. Référence : ${esc(tx)}`,'<button class="btn" type="button" onclick="route()">Vérifier à nouveau</button>');
    }catch(e){ app.innerHTML=box('Vérification impossible',esc((e&&e.message)||'Réessaie dans un instant.'),'<button class="btn" type="button" onclick="route()">Réessayer</button>'); }
  };
  check();
}
// Mode test : la « page de paiement » est un faux écran, clairement indiqué. Le serveur n'accepte ces faux paiements que d'un modérateur.
function viewFakePay(tx){
  if(!tx||!S.auth){ navRemplace('#/boutique'); return; }
  app.innerHTML=`<div class="wrap page" style="max-width:560px"><div class="fakepay"><span class="fakepay-flag">Faux paiement · mode test</span><h2>Aucun argent n'est débité</h2>
    <p>Cette page remplace le prestataire de paiement tant qu'aucun n'est branché. Choisis ce que tu veux simuler.</p><p class="muted">Référence : ${esc(tx)}</p>
    <div class="fakepay-act"><button class="btn btn-ac" data-fake="paid">Simuler un paiement réussi</button><button class="btn" data-fake="failed">Simuler un paiement refusé</button><a class="btn btn-ghost" href="#/boutique">Abandonner</a></div>
    <p class="ferr" id="fake-err" role="alert"></p></div></div>`;
  app.querySelectorAll('[data-fake]').forEach(b=>b.onclick=async()=>{ const err=document.getElementById('fake-err'); app.querySelectorAll('[data-fake]').forEach(x=>x.disabled=true);
    try{ await DB.fns.httpsCallable('testPay')({tx,outcome:b.dataset.fake}); navRemplace('#/paiement/'+encodeURIComponent(tx)); }
    catch(e){ err.textContent=(e&&e.message)||'Le faux paiement n\'a pas pu être enregistré.'; app.querySelectorAll('[data-fake]').forEach(x=>x.disabled=false); } });
}
const INV_ICON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v10a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V9z"/><path d="M9.5 5V4a2.5 2.5 0 0 1 5 0v1"/><path d="M9 13h6v3H9z"/></svg>';   // sac à dos : l'inventaire
const SEND_SVG='<svg class="send-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 12.2 20 4.5l-4.3 15-3.6-6.1z"/><path d="M12.1 13.4 20 4.5"/></svg><svg class="save-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const PALETTE_ICON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>';
/* ================= Dispo maintenant ================= */
const DISPO_DUR=[['1',"1 heure"],['2',"2 heures"],['3',"3 heures"],['5',"Toute la soirée"]];
const dispoActive = p => !!(p && p.dispo && !p.dispo.pc && p.dispo.until > Date.now());
// v92 — « En jeu » : l'appli Windows (pc/appli.js) l'écrit au même endroit que « Je suis dispo », avec la marque pc, pendant que le jeu tourne. Mes mates seulement le voient, et seulement tant que je suis en ligne.
const enJeu = p => { const d=p&&p.dispo; return d&&d.pc&&d.until>Date.now()&&(p.id==='me'||!p.id||(isMate(p.id)&&isOnline(p)))?String(d.game||''):''; };
// v27 — statut « Joue à… », façon Discord : il suit « Je suis dispo » (le jeu choisi, tant que la dispo dure). Rien de nouveau n'est enregistré.
const PLAY_SVG='<svg class="play-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 8h10a4 4 0 0 1 4 4v1.5a3.5 3.5 0 0 1-6.3 2.1L14 15h-4l-.7.6A3.5 3.5 0 0 1 3 13.5V12a4 4 0 0 1 4-4z"/><path d="M7.5 11v3M6 12.5h3M16 12h.01M18 13.5h.01"/></svg>';
const playGame = p => dispoActive(p) ? String(p.dispo.game||'') : enJeu(p);
const pcDuree = t => { const m=Math.max(1,Math.round((Date.now()-(+t||Date.now()))/60000)), h=Math.floor(m/60); return `depuis ${m<60?`${m} minute${m>1?'s':''}`:`${h} heure${h>1?'s':''}`}`; };
const playSous = p => dispoActive(p) ? `dispo jusqu'à ${fmtUntil(p.dispo.until)}` : enJeu(p) ? pcDuree(p.dispo.since) : '';
const playLine = p => { const g=playGame(p); return g?`<span class="play-st" title="${dispoActive(p)?`Dispo pour ${esc(g)} jusqu'à ${fmtUntil(p.dispo.until)}`:`Joue à ${esc(g)} ${playSous(p)}`}">${PLAY_SVG}<span>Joue à ${esc(g)}</span></span>`:''; };
const playMark = p => { const g=playGame(p); return g?`<span class="play-mk" title="Joue à ${esc(g)}">${PLAY_SVG}<span class="sr-only">joue à ${esc(g)}</span></span>`:''; };
const dispoList = () => visible().filter(dispoActive).sort((a,b)=>{ const sa=S.me&&S.me.games.includes(a.dispo.game)?1:0, sb=S.me&&S.me.games.includes(b.dispo.game)?1:0; if(sa!==sb) return sb-sa; return (S.me?compat(S.me,b).pct-compat(S.me,a).pct:0); });
const fmtUntil = ts => new Date(ts).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'});
function dispoModal(){
  if(!S.me) { location.hash='#/inscription'; return; }
  const games=S.me.games.length?S.me.games:GAMES.slice(0,8);
  modal(`<h3>Je suis dispo maintenant</h3><p class="muted">Dis à quel jeu tu joues et pendant combien de temps : les joueurs compatibles te verront en tête de liste.</p>
    <div class="field"><label for="dp-game">Jeu</label><select id="dp-game">${games.map(g=>`<option value="${esc(g)}"${g===LB.jeu?' selected':''}>${esc(g)}</option>`).join('')}</select></div>
    <div class="field"><label>Pendant</label><div class="dp-durs">${DISPO_DUR.map(([v,l],i)=>`<button type="button" class="chip-btn${i===1?' on':''}" data-dur="${v}">${l}</button>`).join('')}</div></div>
    <div class="field"><label for="dp-note">Un mot (facultatif)</label><input id="dp-note" type="text" maxlength="60" placeholder="Ranked, vocal ok, chill…"></div>
    <div class="dlg-actions"><button class="btn btn-ghost" data-close>Annuler</button><button class="btn btn-ac" id="dp-go">Je suis dispo</button></div>`, d=>{
    let dur=2; d.querySelectorAll('[data-dur]').forEach(b=>b.onclick=()=>{ d.querySelectorAll('[data-dur]').forEach(x=>x.classList.remove('on')); b.classList.add('on'); dur=+b.dataset.dur; });
    d.querySelector('#dp-go').onclick=async()=>{ const dispo={game:d.querySelector('#dp-game').value,note:d.querySelector('#dp-note').value.trim().slice(0,60),since:Date.now(),until:Date.now()+dur*3600*1000};
      S.me.dispo=dispo; save(); d.close(); toast(`Tu es dispo pour ${dispo.game} jusqu'à ${fmtUntil(dispo.until)}`); await DB.setDispo(dispo); dispoVue(); };
  });
}
async function dispoStop(){ if(!S.me) return; S.me.dispo=null; save(); toast("Tu n'es plus affiché comme dispo"); await DB.setDispo(null); dispoVue(); }
const dispoVue = () => { const y=pgY(); route(); pgTo(y); };   // la page se redessine sans remonter en haut
document.addEventListener('click',e=>{
  if(e.target.closest('#dispo-go,[data-dispo-go]')) dispoModal();
  if(e.target.closest('#dispo-stop')) dispoStop();
});
