// Version 74 — Les plaques nominatives dans Messages et dans mon profil du bas (demande d'Aki).
// La plaque d'un mate ne se montre pas dans la liste des messages : seulement sur la conversation ouverte (sa ligne sur ordinateur, le haut de la conversation partout).
// Sur téléphone, ma plaque est le fond de mon profil, en bas. Tout est joué avec de vrais appuis.
const { launch, seed, open, nav, mkSeed } = require('./lib');
let ko = 0; const L = []; const ok = (c, m, x) => { if (!c) ko++; L.push((c ? '✓ ' : '✗ ') + m + (c ? '' : ' → ' + JSON.stringify(x))); };
const TEL = { width: 360, height: 740, mobile: true, touch: true, motion: true }, PC = { width: 1280, height: 800 };
const mk = () => { const sd = mkSeed(), db = sd.db, now = Date.now();
  // du plus récent au plus ancien : a02 (Foudre), a03 (sans plaque), a04 (Nuages, long pseudo, long statut), a05 (Rubis), a06 (Koï)
  ['a02', 'a03', 'a04', 'a05', 'a06'].forEach((u, i) => { db[`requests/${u}_a01`] = { from: u, to: 'a01', participants: [u, 'a01'], status: 'accepted', at: now - 9e7 }; db[`chats/a01_${u}/messages/m0`] = { from: u, text: 'Salut !', at: now - 6e4 * (i + 1) }; });
  const P = { a02: 'foudre', a04: 'nuages', a05: 'rubis', a06: 'koi' }; for (const u in P) db['profiles/' + u].plate = P[u]; delete db['profiles/a03'].plate;
  Object.assign(db['profiles/a04'], { name: 'OusmaneLeLongPseudo2', nameLower: 'ousmanelelongpseudo2', status: 'Dispo pour une ranked ce soir avec tous mes mates' });
  db['groups/g1'] = { name: 'Les Grands Champions de Free Fire', desc: '', game: 'Free Fire', image: '', private: false, owner: 'a01', mods: [], members: ['a01', 'a02'], invited: [], kicked: [], ageGroup: 'adult', channels: { c1: 'ranked-du-samedi-soi' }, at: now - 1e7, lastAt: now - 9e6 };
  db['profiles/a01'].plate = 'foudre'; db['purchases/a01'] = { themes: [], plates: ['foudre', 'rubis'] }; return sd; };
async function entre(o) { const r = await launch(o), sd = mk(); await seed(r.page, sd.db, sd.users); await open(r.page, '', 300); await r.page.evaluate(() => window.__mock.signIn('a01@test.ci'));
  await r.page.waitForFunction(() => document.body.classList.contains('has-profile') && !document.documentElement.classList.contains('splash-on'), null, { timeout: 15000 }); await r.page.waitForTimeout(600);
  await r.page.evaluate(() => { const d = document.getElementById('dlg'); if (d && d.open) d.close(); document.getElementById('toast').classList.remove('show'); }); return r; }
const attend = async (page, h) => { const b = await page.waitForFunction(h => (location.hash || '#/accueil') === h, h, { timeout: 2500 }).then(() => true, () => false); await page.waitForTimeout(450); return b; };
// un vrai appui, sur un élément qu'on voit et que rien ne couvre
const appuie = async (page, sel) => { const p = await page.evaluate(s => { const e = [...document.querySelectorAll(s)].find(e => e.getClientRects().length && !e.closest('[inert]')); if (!e) return 'introuvable'; e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, t = document.elementFromPoint(x, y); return t && (t === e || e.contains(t)) ? [x, y] : 'couvert'; }, sel);
  if (typeof p === 'string') throw new Error(p + ' : ' + sel); await (await page.evaluate(() => 'ontouchstart' in window) ? page.touchscreen.tap(...p) : page.mouse.click(...p)); };
// les lignes de la liste qu'on voit : combien, et lesquelles portent une plaque
const liste = page => page.evaluate(() => { const V = [...document.querySelectorAll('.n-m')].filter(e => e.getClientRects().length && !e.closest('#nav-under')); return { n: V.length, avec: V.filter(e => e.classList.contains('plq-on') || e.querySelector('.plq')).map(e => e.getAttribute('href').split('/').pop()), y: V.map(e => Math.round(e.getBoundingClientRect().top * 10) / 10), h: V.map(e => Math.round(e.getBoundingClientRect().height)) }; });
// v83 — la plaque prend toute la barre du haut ; sur téléphone, le statut n'est plus écrit à côté du pseudo
const tete = page => page.evaluate(() => { const H = document.querySelector('#app .chat-head'), e = H && H.querySelector('.chat-who'); if (!e) return null; const h = H.getBoundingClientRect(), q = H.querySelector(':scope > .plq'), z = q && q.getBoundingClientRect(), r = e.getBoundingClientRect(), b = e.querySelector('b > span') || e.querySelector('b'), m = e.querySelector('.muted'), fin = x => { const g = document.createRange(); g.selectNodeContents(x); return Math.min(g.getBoundingClientRect().right, x.getBoundingClientRect().right - parseFloat(getComputedStyle(x).paddingRight)); };
  return { pq: (H.className.match(/pq-(\w+)/) || [])[1] || '', partout: !!z && Math.abs(z.left - h.left) < 1 && Math.abs(z.right - h.right) < 1 && Math.abs(z.height - h.height) < 2, bord: Math.round(h.left) === 0 && Math.round(h.right) === innerWidth, h: Math.round(h.height), halo: getComputedStyle(b).textShadow, nom: fin(b) <= r.right + 1, statut: fin(m) <= r.right + 1, cache: m.getBoundingClientRect().width < 2, points: [b, m].map(x => getComputedStyle(x).textOverflow === 'ellipsis' && x.scrollWidth > x.clientWidth), ini: getComputedStyle(e.querySelector('.av')).color }; });
const moi = page => page.evaluate(() => { const e = document.querySelector('#cq-moi .cq-pf'), vu = !!e && !!e.getClientRects().length; if (!vu) return { vu }; const d = e.querySelector('.plq > i'), r = e.getBoundingClientRect(); return { vu, pq: (e.className.match(/pq-(\w+)/) || [])[1] || '', plq: e.querySelectorAll('.plq').length, dessin: d ? Math.round(d.getBoundingClientRect().width) : 0, h: Math.round(r.height), nom: e.querySelector('b span').textContent, halo: getComputedStyle(e.querySelector('small')).textShadow, c: getComputedStyle(e.querySelector('small')).color }; });
// v75 — ma plaque en bas, plaque en image (Foudre) : est-ce qu'elle bouge ? Et les anciennes, faites image par image (Pixel) : où en sont leurs mouvements ?
const bouge = page => page.evaluate(() => { const c = getComputedStyle(document.querySelector('#cq-moi .cq-pf > .plq > i'), '::after'); return { anim: /foudre\.avif/.test(c.backgroundImage), vue: +c.opacity }; });
const images = page => page.evaluate(() => document.querySelector('#cq-moi').getAnimations({ subtree: true }).filter(a => /^plqF\d/.test(a.animationName)).map(a => a.playState));

const ESSAIS = [
  ['téléphone', TEL, async (page, n) => {
    await appuie(page, '#coque [data-nav="messages"]'); await attend(page, '#/messages'); let l = await liste(page); ok(l.n === 5 && !l.avec.length, `${n} : dans la liste des messages, aucune plaque`, l);
    let m = await moi(page); ok(m.pq === 'foudre' && m.plq === 1 && m.dessin > 60 && m.h === 52, `${n} : ma plaque est dans mon profil, en bas`, m); ok(m.halo !== 'none' && m.c === 'rgb(255, 255, 255)', `${n} : mon statut se lit sur ma plaque`, m);
    await appuie(page, '#sn-list a[href="#/messages/a02"]'); await attend(page, '#/messages/a02'); let t = await tete(page); ok(t && t.pq === 'foudre' && t.partout && t.bord && t.h === 52 && t.cache, `${n} : la plaque du mate prend toute la barre du haut de sa conversation, d'un bord à l'autre`, t); await page.screenshot({ path: 'shots/plaques-tel-conversation.png' });
    await appuie(page, '.chat-head .back'); await attend(page, '#/messages'); await page.waitForTimeout(300); l = await liste(page); ok(l.n === 5 && !l.avec.length, `${n} : de retour dans la liste, toujours aucune plaque`, l); await page.screenshot({ path: 'shots/plaques-tel-liste.png' });
    await appuie(page, '#sn-list a[href="#/messages/a04"]'); await attend(page, '#/messages/a04'); t = await tete(page); ok(t && t.pq === 'nuages' && t.nom && t.points[0], `${n} : un long pseudo finit par « … », sans toucher le téléphone`, t); ok(t && t.halo !== 'none', `${n} : le pseudo se lit sur le dessin de la plaque`, t);
    await appuie(page, '.chat-head .back'); await attend(page, '#/messages'); await appuie(page, '#sn-list a[href="#/messages/a03"]'); await attend(page, '#/messages/a03'); t = await tete(page); ok(t && !t.pq && t.ini === 'rgb(255, 255, 255)', `${n} : un mate sans plaque garde un haut de conversation simple, initiales en blanc`, t); await appuie(page, '.chat-head .back'); await attend(page, '#/messages');
    await nav(page, 'salons/g1', 700); await appuie(page, '#g-sal [data-chan="c1"]'); await attend(page, '#/groupe/g1'); t = await page.evaluate(() => { const s = document.querySelector('.chat-who b > span'); return s && { nom: s.textContent, points: s.scrollWidth > s.clientWidth && getComputedStyle(s).textOverflow === 'ellipsis' }; }); ok(t && t.nom === 'ranked-du-samedi-soi' && t.points, `${n} : un salon au nom long finit aussi par « … »`, t);
  }],
  ['téléphone, changer de plaque', TEL, async (page, n) => {
    await page.evaluate(() => { document.querySelector('#cq-moi .cq-pf').__moi = 1; }); await appuie(page, '#coque [data-nav="matchs"]'); await attend(page, '#/matchs'); ok(await page.evaluate(() => document.querySelector('#cq-moi .cq-pf').__moi === 1), `${n} : ma plaque ne repart pas de zéro quand je change de page`, 0);
    let b = await bouge(page); ok(b.anim && b.vue > .9, `${n} : elle bouge quand on arrive sur une page`, b); await page.waitForTimeout(8300); b = await bouge(page); ok(b.anim && b.vue > .9, `${n} : Foudre est encore animée après 8 s`, b);
    await appuie(page, '#coque [data-nav="messages"]'); await attend(page, '#/messages'); await page.waitForTimeout(300); b = await bouge(page); ok(b.anim && b.vue > .9, `${n} : elle reste animée sur la page suivante`, b);
    await nav(page, 'parametres/apparence', 600);
    const toggle = page.locator('#set-plate-motion');
    ok(await toggle.isChecked(), n + ' : animation continue par défaut', 0);
    await toggle.uncheck(); await nav(page, 'messages', 650); b = await bouge(page);
    ok(!b.anim && b.vue < .1, n + ' : plaque fixe après désactivation', b);
    await nav(page, 'parametres/apparence', 600);
    ok(!await toggle.isChecked() && await page.evaluate(() => JSON.parse(localStorage.getItem(KEY)).plateMotion === false), n + ' : préférence mémorisée', 0);
    await toggle.check(); await nav(page, 'messages', 650); b = await bouge(page);
    ok(b.anim && b.vue > .9, n + ' : animation rétablie', b);
    await appuie(page, '#cq-moi .cq-pf'); await attend(page, '#/profil'); await appuie(page, '.p-barre a[href="#/inventaire"]'); await attend(page, '#/inventaire'); await appuie(page, '[data-use-plate="rubis"]'); await page.waitForTimeout(500); await nav(page, 'messages', 600);
    let m = await moi(page); ok(m.pq === 'rubis' && m.plq === 1, `${n} : Rubis équipée, mon profil du bas change tout de suite`, m);
    await page.evaluate(() => { S.me.plate = 'pixel'; renderNav('messages'); }); await page.waitForTimeout(300); let a = await images(page); ok(a.length && a.every(x => x === 'running'), `${n} : Pixel, l'ancienne plaque faite image par image, bouge aussi`, a); await page.waitForTimeout(8300); a = await images(page); ok(a.length && a.every(x => x === 'running'), `${n} : Pixel bouge toujours après 8 s`, a);
    await nav(page, 'parametres/apparence', 600); await toggle.uncheck(); await nav(page, 'messages', 650);
    ok(!(await images(page)).length, n + ' : Pixel reste fixe lorsque les animations de la plaque sont coupées', 0);
    await nav(page, 'parametres/apparence', 600); await toggle.check(); await nav(page, 'messages', 600);
    a = await images(page); ok(a.length && a.every(x => x === 'running'), n + ' : Pixel repart', a);
    await nav(page, 'inventaire', 600); await appuie(page, '.inv-acts [data-use-plate=""]'); await page.waitForTimeout(500); await nav(page, 'messages', 600); m = await moi(page); ok(m.vu && !m.pq && !m.plq && m.h === 52, `${n} : plaque retirée, mon profil du bas redevient simple`, m);
  }],
  ['ordinateur', PC, async (page, n) => {
    await appuie(page, '#coque [data-nav="messages"]'); await attend(page, '#/mates'); const l0 = await liste(page); ok(l0.n === 5 && !l0.avec.length, `${n} : dans mes contacts, aucune plaque`, l0);
    await appuie(page, '.dm-side a[href="#/messages/a02"]'); await attend(page, '#/messages/a02'); let l = await liste(page), t = await tete(page); ok(l.avec.join() === 'a02' && t && t.pq === 'foudre' && t.partout, `${n} : conversation ouverte, la plaque se montre sur sa ligne et sur toute la barre du haut, et nulle part ailleurs`, { l, t });
    ok(l.y.join() === l0.y.join() && l.h.join() === l0.h.join(), `${n} : la liste ne bouge pas quand la plaque apparaît`, { avant: l0.y, apres: l.y }); await page.screenshot({ path: 'shots/plaques-pc.png' });
    await appuie(page, '.dm-side a[href="#/messages/a05"]'); await attend(page, '#/messages/a05'); l = await liste(page); ok(l.avec.join() === 'a05', `${n} : une autre conversation, la plaque suit`, l);
    await page.evaluate(() => window.__mock.set('chats/a01_a05/messages/zz1', { from: 'a05', text: 'Tu es là ?', at: Date.now() })); await page.waitForTimeout(700); l = await liste(page); ok(l.avec.join() === 'a05', `${n} : un message arrive, rien ne change dans la liste`, l);
    await appuie(page, '.dm-side a[href="#/messages/a03"]'); await attend(page, '#/messages/a03'); l = await liste(page); ok(!l.avec.length && await page.evaluate(() => document.querySelector('.n-m[aria-current]').getAttribute('href') === '#/messages/a03'), `${n} : mate sans plaque, sa ligne est simplement marquée`, l);
    await appuie(page, '.dm-side a[href="#/messages/a04"]'); await attend(page, '#/messages/a04'); t = await tete(page); ok(t && t.nom && t.statut && !t.cache && t.points[1], `${n} : le long statut est écrit après le pseudo, et finit par « … »`, t);
    const m = await moi(page); ok(m.vu && m.pq === 'foudre' && m.plq === 1 && m.dessin > 200 && m.halo !== 'none' && m.c === 'rgb(255, 255, 255)', `${n} : ma plaque est dans mon profil, sous mes contacts, et mon statut se lit dessus`, m);   // v97 — avant, une petite photo en haut à droite, sans plaque
    await nav(page, 'matchs', 700); const s = await page.evaluate(() => { const e = document.querySelector('#cq-moi .cq-pf'), q = e.querySelector('.plq'), r = e.getBoundingClientRect(); return { l: Math.round(r.width), plaque: !!q && getComputedStyle(q).display !== 'none' && !!q.getClientRects().length, photo: Math.round(e.querySelector('.av').getBoundingClientRect().width) }; }); ok(s.l <= 56 && s.photo >= 36, `${n} : sans mes contacts à côté, il ne reste que ma photo dans la barre`, s);
  }],
];
(async () => { require('fs').mkdirSync('shots', { recursive: true });
  await Promise.all(ESSAIS.map(async ([n, o, f]) => { let r; try { r = await entre(o); await f(r.page, n); ok(!r.log.errors.length, `${n} : aucune erreur`, r.log.errors); } catch (e) { ok(false, `${n} : l'essai va au bout`, String(e.message).split('\n')[0]); } finally { if (r) await r.browser.close(); } }));
  console.log(L.sort((a, b) => a.slice(2).localeCompare(b.slice(2))).join('\n')); console.log(ko ? ko + ' échec(s)' : 'tout est bon');
})().catch(e => { console.error('TEST FAIL', e); process.exit(1); });
