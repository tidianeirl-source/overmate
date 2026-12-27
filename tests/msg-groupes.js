// v68 — Téléphone : la page Messages (les mates), et la page d'un groupe (ses salons, ses membres), ouverte depuis la colonne.
//       (v20 mettait les mates et les groupes dans une seule liste ; comme dans Root, chaque groupe a maintenant sa photo dans la colonne.)
const { launch, seed, open, nav, mkSeed, overflow } = require('./lib');
const out = []; const ok = (name, cond, extra) => out.push((cond ? 'OK   ' : 'ÉCHEC') + ' ' + name + (extra !== undefined ? ' → ' + JSON.stringify(extra).slice(0, 700) : ''));
function mkDb() {
  const sd = mkSeed(), db = sd.db, now = Date.now();
  ['a02', 'a03', 'a04', 'a05', 'a09'].forEach(u => { db[`requests/${u}_a01`] = { from: u, to: 'a01', participants: [u, 'a01'], status: 'accepted', at: now - 9e6 }; });
  db['requests/k01_a01'] = { from: 'k01', to: 'a01', participants: ['k01', 'a01'], status: 'accepted', at: now - 9e6 };
  db['private/a01'].pins = ['a05'];   // un mate épinglé : il reste tout en haut, même au-dessus des groupes
  db['notifications/a01/items/n1'] = { type: 'message', from: 'a02', text: 'AwaBuild : On joue ce soir ?', at: now - 60e3, read: false };
  db['groups/g1'] = { name: 'Les lions de Free Fire', desc: 'Ranked tous les soirs.', game: 'Free Fire', image: '', private: false, owner: 'a04', mods: [], members: ['a04', 'a05'], invited: [], kicked: [], ageGroup: 'adult', at: now - 5e6 };
  db['groups/g2'] = { name: 'Team privée eFootball', desc: '', game: 'eFootball', image: '', private: true, owner: 'a02', mods: [], members: ['a02', 'a08'], invited: ['a01'], kicked: [], ageGroup: 'adult', at: now - 4e6 };
  db['groups/g3'] = { name: 'Mes potes du campus', desc: '', game: '', image: '', private: true, owner: 'a03', mods: [], members: ['a01', 'a03'], invited: [], kicked: [], ageGroup: 'adult', at: now - 3e6, lastAt: now - 1000 };
  db['groups/g4'] = { name: 'Valorant du dimanche', desc: '', game: 'Valorant', image: '', private: false, owner: 'a01', mods: [], members: ['a01', 'a05', 'a09'], invited: [], kicked: [], ageGroup: 'adult', at: now - 8e6, lastAt: now - 5 * 3600e3 };
  db['groups/g3/messages/x1'] = { from: 'a03', text: 'Salut la team', at: now - 60e3 };
  return sd;
}
async function setup(o, skin = 'defaut', user = 'a01') {
  const { browser, page, log, context } = await launch(o);
  const sd = mkDb();
  await seed(page, sd.db, sd.users);
  await open(page, 'accueil', 700);
  await page.evaluate(u => window.__mock.signIn(u + '@test.ci'), user); await page.waitForTimeout(2600);
  await page.evaluate(s => { const d = document.getElementById('dlg'); if (d.open) d.close(); applySkin(s); route(); }, skin); await page.waitForTimeout(400);
  return { browser, page, log, context };
}
const ev = (page, f, a) => page.evaluate(f, a);
const listState = page => ev(page, () => { const vis = e => !!e && !e.hidden && e.getClientRects().length > 0;
  return { rows: [...document.querySelectorAll('#sn-list .n-m')].filter(vis).map(a => a.getAttribute('href')), none: vis(document.getElementById('sn-none')) ? document.getElementById('sn-none').textContent : '', chip: (document.querySelector('[data-snf][aria-pressed="true"]') || {}).dataset?.snf,
    badge: (document.querySelector('#coque [data-nav="messages"] .tb-badge') || {}).textContent || '', gr: [...document.querySelectorAll('#sr-groups .cq-g')].map(a => a.getAttribute('href') + (a.classList.contains('neuf') ? '!' : '')).join(), inv: (document.querySelector('.cq-bas .cq-inv') || {}).textContent || '', hash: location.hash }; });
const TEL = async skin => {
    const { browser, page, log } = await setup({ width: 360, height: 740, mobile: true, touch: true }, skin);
    await nav(page, 'messages', 1000);
    let s = await listState(page);
    ok(`${skin} · la liste : le mate épinglé, puis le message le plus récent ; seulement des mates`, s.rows.length === 6 && s.rows.slice(0, 2).join() === '#/messages/a05,#/messages/a02' && s.rows.every(h => h.startsWith('#/messages/')), s);
    ok(`${skin} · pastille Messages = 1 message ; mes deux groupes dans la colonne, avec leur marque de nouveauté ; 1 invitation sur le « + »`, s.badge === '1' && s.gr === '#/salons/g3!,#/salons/g4!' && s.inv === '1', s);
    const chips = await ev(page, () => [...document.querySelectorAll('[data-snf]')].map(c => c.dataset.snf + (c.querySelector('b') ? ':' + c.querySelector('b').textContent : '')));
    ok(`${skin} · filtres : Tous, Non lus (1), En ligne, Flammes`, chips.join() === 'all,unread:1,online,flame', chips);
    await page.click('[data-snf="unread"]'); await page.waitForTimeout(150); s = await listState(page);
    ok(`${skin} · filtre Non lus : le mate qui m'a écrit`, s.rows.join() === '#/messages/a02' && !s.none, s);
    await page.click('[data-snf="all"]'); await page.click('#sn-find'); await page.fill('#sn-q', 'djeli'); await page.waitForTimeout(150); s = await listState(page);
    ok(`${skin} · recherche « djeli » : un seul mate`, s.rows.join() === '#/messages/a03', s);
    await page.fill('#sn-q', 'zzzz'); await page.waitForTimeout(150); s = await listState(page); ok(`${skin} · recherche sans résultat : une phrase le dit`, !s.rows.length && /Aucune conversation/.test(s.none), s);
    await page.click('#sn-find'); await page.waitForTimeout(150);
    // le filtre reste quand la page se redessine et quand on revient d'une conversation
    await page.click('[data-snf="online"]'); await page.waitForTimeout(100); const n0 = (await listState(page)).rows.length; await ev(page, () => route()); await page.waitForTimeout(250); s = await listState(page);
    ok(`${skin} · le filtre « En ligne » reste quand la liste se redessine`, s.chip === 'online' && s.rows.length === n0 && n0 >= 1, s);
    await ev(page, () => document.querySelector('#sn-list .n-m[href="#/messages/a02"], #sn-list .n-m:not([hidden])').click()); await page.waitForTimeout(800); await ev(page, () => history.back()); await page.waitForTimeout(800); s = await listState(page);
    ok(`${skin} · retour d'une conversation : toujours le même filtre`, s.hash === '#/messages' && s.chip === 'online', s);
    await nav(page, 'accueil', 600); await nav(page, 'messages', 800); s = await listState(page);
    ok(`${skin} · en revenant d'une autre page : tous les messages`, s.chip === 'all' && s.rows.length === 6, s);
    // un groupe : sa page, puis un salon
    await page.click('#sr-groups [href="#/salons/g3"]'); await page.waitForTimeout(800);
    const gp = await ev(page, () => ({ hash: location.hash, nom: (document.querySelector('.n-gc h2') || {}).textContent, sal: [...document.querySelectorAll('#g-sal [data-chan]')].map(b => b.textContent.trim()).join(), mem: [...document.querySelectorAll('#g-mem .n-t')].map(b => b.textContent.trim()).join(), marque: (document.querySelector('#sr-groups [aria-current="page"]') || {}).title }));
    ok(`${skin} · la photo d'un groupe ouvre sa page : son nom, ses salons, ses membres rangés par rôle`, gp.hash === '#/salons/g3' && gp.nom === 'Mes potes du campus' && gp.sal === 'général' && /Admin – 1/.test(gp.mem) && gp.marque === 'Mes potes du campus', gp);
    await page.click('#g-sal [data-chan]'); await page.waitForTimeout(1000);
    const gch = await ev(page, () => { const b = document.querySelector('.chat-page .chat-head .back'); return { hash: location.hash, back: b && b.getAttribute('href'), msgs: document.querySelectorAll('#chatbox .bubble').length }; });
    ok(`${skin} · un salon ouvre la discussion ; son bouton retour ramène à la page du groupe`, gch.hash === '#/groupe/g3' && gch.back === '#/salons/g3' && gch.msgs === 1, gch);
    await ev(page, () => document.querySelector('.chat-page .chat-head .back').click()); await page.waitForTimeout(900); s = await listState(page);
    ok(`${skin} · retour : la page du groupe, qui n'a plus de marque de nouveauté`, s.hash === '#/salons/g3' && s.gr === '#/salons/g3,#/salons/g4!', s);
    for (const [pg, w] of [['groupe', 'page des groupes'], ['salons/g4', 'page d\'un groupe'], ['messages', 'Messages']]) { await nav(page, pg, 700); const of = await overflow(page); ok(`${skin} · pas de débordement (${w})`, !of.bad.length && of.scrollW <= of.w, of); }
    // refuser l'invitation, en recevoir une autre pendant qu'on regarde Messages, la rejoindre
    await page.click('.cq-bas [data-cq-plus]'); await page.waitForTimeout(400); await page.click('#dlg [data-gdecline="g2"]'); await page.waitForTimeout(900); await ev(page, () => { const d = document.getElementById('dlg'); if (d.open) d.close(); }); s = await listState(page);
    const g2 = await ev(page, () => (window.__mock.db['groups/g2'] || {}).invited || []);
    ok(`${skin} · refuser l'invitation : la pastille du « + » part`, !s.inv && !g2.includes('a01'), { s, g2 });
    await ev(page, () => { const t = Date.now(); window.__mock.set('groups/g7', { name: 'Les nouveaux du soir', desc: '', game: '', image: '', private: true, owner: 'a09', mods: [], members: ['a09'], invited: ['a01'], kicked: [], ageGroup: 'adult', at: t });
      window.__mock.set('notifications/a01/items/ng7', { type: 'group', from: 'a09', gid: 'g7', text: 'Mini1 t\'invite dans le groupe « Les nouveaux du soir »', at: t, read: false }); });
    await page.waitForTimeout(1600); s = await listState(page);
    ok(`${skin} · nouvelle invitation en direct : la pastille du « + » apparaît`, s.inv === '1' && s.hash === '#/messages', s);
    await page.click('.cq-bas [data-cq-plus]'); await page.waitForTimeout(400); await page.click('#dlg [data-gjoin="g7"]'); await page.waitForTimeout(1200); s = await listState(page);
    const j = await ev(page, () => ({ members: window.__mock.db['groups/g7'].members, open: document.getElementById('dlg').open }));
    ok(`${skin} · la rejoindre : on entre dans le groupe, il est dans la colonne, la feuille est fermée`, /^#\/(salons|groupe)\/g7$/.test(s.hash) && j.members.includes('a01') && !j.open && s.gr.includes('#/salons/g7') && !s.inv, { j, s });
    // un message arrive dans un groupe : sa marque revient
    await nav(page, 'salons/g4', 700); await page.click('#g-sal [data-chan]'); await page.waitForTimeout(900); await nav(page, 'messages', 800); const lu = (await listState(page)).gr;
    await ev(page, () => { const g = window.__mock.db['groups/g4']; window.__mock.set('groups/g4', { ...g, lastAt: Date.now() + 2000 }); DB._lastMine = 0; });
    await nav(page, 'accueil', 500); await nav(page, 'messages', 1200); s = await listState(page);
    ok(`${skin} · nouveau message dans un groupe : sa marque de nouveauté revient dans la colonne`, /g4(,|$)/.test(lu) && s.gr.includes('g4!'), { lu, gr: s.gr });
    // quitter un groupe sur téléphone : retour à Messages, il n'est plus dans la colonne
    await nav(page, 'groupe/g3', 900); await page.click('#ginfo'); await page.waitForTimeout(500); await page.click('#g-leave'); await page.waitForTimeout(150); await page.click('#g-leave'); await page.waitForTimeout(1200); s = await listState(page);
    ok(`${skin} · quitter un groupe : retour à Messages, il n'est plus dans la colonne`, s.hash === '#/messages' && !s.gr.includes('g3'), s);
    await page.click('#cq-moi .cq-pf'); await page.waitForTimeout(700); ok(`${skin} · ma photo en bas ouvre mon profil`, (await ev(page, () => location.hash)) === '#/profil');
    ok(`${skin} · erreurs JS`, !log.errors.length, log.errors);
    await browser.close(); };
const PETIT = async W => { const { browser, page, log } = await setup({ width: W, height: 700, mobile: true, touch: true });
    await nav(page, 'messages', 1000); const of = await overflow(page); const h = await ev(page, () => { const t = document.querySelector('.dm-list-page .n-h h1'); return { full: t.scrollWidth <= t.clientWidth + 1, h: Math.round(t.getBoundingClientRect().height) }; });
    ok(`${W} px · Messages : pas de débordement, titre sur une ligne`, !of.bad.length && of.scrollW <= of.w && h.full && h.h < 40, { of, h }); ok(`${W} px · erreurs JS`, !log.errors.length, log.errors); await browser.close(); };
const SEUL = async () => { const { browser, page, log } = await setup({ width: 360, height: 740, mobile: true, touch: true }, 'defaut', 'a30');
    await nav(page, 'messages', 1000); const e = await ev(page, () => ({ t: (document.querySelector('.dm-list-page .n-vide h3') || {}).textContent, btns: [...document.querySelectorAll('.dm-list-page .n-vide .btn')].map(b => b.textContent.trim()).join() }));
    ok('aucun mate : « Chercher un mate » et « Explorer les communautés »', e.t === 'Aucun mate trouvé' && e.btns === 'Chercher un mate,Explorer les communautés', e); ok('erreurs JS (sans mate)', !log.errors.length, log.errors); await browser.close(); };
const PC = async () => { const { browser, page, log } = await setup({ width: 1280, height: 800 });
    await nav(page, 'messages', 1000);
    const d = await ev(page, () => { const vis = sel => [...document.querySelectorAll(sel)].filter(e => e.getClientRects().length).length; return { mates: vis('#dm-side .n-m'), filtres: vis('[data-snf]'), gr: vis('#sr-groups .cq-g'), nav: [...document.querySelectorAll('#coque .cq-main a')].map(a => a.dataset.nav).join() }; });
    ok('ordinateur : les mates à gauche, mes groupes dans les onglets du haut', d.mates === 6 && !d.filtres && d.gr === 2 && d.nav === 'accueil,messages,matchs', d);
    await nav(page, 'groupe/g3', 1000);
    const g = await ev(page, () => { const x = e => Math.round(document.querySelector(e).getBoundingClientRect().left); return { back: getComputedStyle(document.querySelector('.chat-head .back')).display, sal: x('#g-sal'), chat: x('#chatbox'), mem: document.querySelectorAll('#g-mem .n-mb').length }; });
    ok('ordinateur : groupe ouvert avec ses salons à gauche de la discussion, sans bouton retour', g.back === 'none' && g.sal < g.chat && g.mem === 2, g);
    ok('erreurs JS (ordinateur)', !log.errors.length, log.errors); await browser.close(); };
(async () => {
  await Promise.all([...(process.env.SKINS || 'defaut,sombre').split(',').map(TEL), PC(), SEUL()]);
  await Promise.all([320, 375].map(PETIT));
  console.log(out.join('\n')); const ko = out.filter(l => l.startsWith('ÉCHEC')).length; console.log(ko ? ko + ' échec(s)' : 'tout est bon');
})().catch(e => { console.error('TEST FAIL', e); process.exit(1); });
