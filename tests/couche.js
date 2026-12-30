// Version 71 — téléphone couché, encoche et clavier d'un iPhone.
// 1. Couché, l'écran est trop bas pour la colonne de gauche : elle défile, et le « + », les groupes et le menu de la fusée s'atteignent (version 68 : hors de l'écran).
// 2. iPhone couché : rien d'utile sous l'encoche. (Ici, les marges de l'encoche, --n-g et --n-d, sont imitées.)
// 3. iPhone, clavier ouvert : Safari pousse la page vers le haut ; la conversation reste entière dans la partie visible. (visualViewport est imité.)
// 4. Page en plein écran : la colonne cachée dessous n'est plus atteinte par le clavier ni par les lecteurs d'écran.
const { launch, seed, open, nav, mkSeed } = require('./lib');
(async () => {
  let ko = 0; const L = []; const ok = (c, m, x) => { if (!c) ko++; L.push((c ? '✓ ' : '✗ ') + m + (c ? '' : ' → ' + JSON.stringify(x))); };
  const mk = () => { const sd = mkSeed(), db = sd.db, now = Date.now();
    ['a02', 'a03', 'a05', 'a07'].forEach(u => { db['requests/' + u + '_a01'] = { from: u, to: 'a01', participants: [u, 'a01'], status: 'accepted', at: now - 9e6 }; });
    for (let i = 0; i < 12; i++) db['chats/a01_a02/messages/m' + i] = { from: i % 2 ? 'a01' : 'a02', text: 'Message ' + i, at: now - 9e6 + i * 6e4 };
    ['Team 225', 'Valorant Abidjan', 'Les Insomniaques', 'EA FC Dakar'].forEach((n, i) => { db['groups/g' + i] = { name: n, desc: '', game: '', image: '', private: false, owner: 'a01', mods: [], members: ['a01', 'a02'], invited: [], kicked: [], ageGroup: 'adult', at: now - 8e6, lastAt: now - i * 1000 }; });
    return sd; };
  const entre = async (o, avant) => { const r = await launch(o); if (avant) await r.page.addInitScript(avant); const sd = mk(); await seed(r.page, sd.db, sd.users); await open(r.page, '', 500); await r.page.evaluate(() => window.__mock.signIn('a01@test.ci')); await r.page.waitForTimeout(2200);
    await r.page.evaluate(() => { const d = document.getElementById('dlg'); if (d && d.open) d.close(); document.getElementById('toast').classList.remove('show'); }); return r; };
  const couche = async (W, H) => { const { browser, context, page, log } = await entre({ width: W, height: H, mobile: true, touch: true }); const T = `couché ${W} × ${H}`; try {
    const doigt = await context.newCDPSession(page), touche = (type, x, y) => doigt.send('Input.dispatchTouchEvent', { type, touchPoints: x == null ? [] : [{ x, y }] });
    const glisse = async (x, y0, y1) => { await touche('touchStart', x, y0); for (let k = 1; k <= 10; k++) { await touche('touchMove', x, y0 + (y1 - y0) * k / 10); await page.waitForTimeout(16); } await touche('touchEnd'); await page.waitForTimeout(350); };
    const ou = s => page.evaluate(s => { const e = [...document.querySelectorAll(s)].at(-1); if (!e) return null; const r = e.getBoundingClientRect(); return { haut: Math.round(r.top), bas: Math.round(r.bottom), gauche: Math.round(r.left), droite: Math.round(r.right), dedans: r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth }; }, s);
    await nav(page, 'messages', 600); for (let i = 0; i < 4; i++) await glisse(36, H - 40, 30);
    const plus = await ou('#coque .cq-bas [data-cq-plus]'); ok(plus && plus.dedans, `${T} : le « + » s'atteint en faisant glisser la colonne`, plus);
    const y = await page.evaluate(() => { const c = document.getElementById('coque'), a = c.scrollTop; renderNav('messages'); return [a, c.scrollTop]; }); ok(y[0] > 40 && y[1] === y[0], `${T} : la colonne reste où elle est quand elle se redessine`, y);
    const f = await ou('#coque .cq-bas [data-cq-fusee]'); await page.touchscreen.tap((f.gauche + f.droite) / 2, (f.haut + f.bas) / 2); await page.waitForTimeout(350);
    const m = await ou('.cq-menu'); ok(m && m.dedans, `${T} : le menu de la fusée tient dans l'écran`, m);
    for (let i = 0; i < 2 && m; i++) await glisse(m.gauche + 60, m.bas - 20, m.haut + 20); const der = await ou('.cq-menu > :last-child'); ok(der && der.dedans, `${T} : la dernière ligne du menu s'atteint`, der);
    await page.evaluate(() => cqMenuClose()); const p2 = await ou('#coque .cq-bas [data-cq-plus]'); await page.touchscreen.tap((p2.gauche + p2.droite) / 2, (p2.haut + p2.bas) / 2); await page.waitForTimeout(500);
    ok(await page.evaluate(() => { const d = document.getElementById('dlg'); return d.open && /groupe/i.test(d.textContent); }), `${T} : le « + » ouvre la feuille des groupes`); await page.evaluate(() => document.getElementById('dlg').close());
    await nav(page, 'messages/a02', 700); await page.evaluate(() => { const b = [...document.querySelectorAll('#chatbox .bubble[data-msg]')].at(-1), [k, o, id] = b.dataset.msg.split('|'); msgMenu(k, o, id, b); }); await page.waitForTimeout(400);
    const mm = await ou('.mm-menu'), rx = await ou('.mm-rxbar'); ok(mm.dedans && rx.dedans, `${T} : le menu d'un message et ses emojis tiennent dans l'écran`, { mm, rx });
    ok(rx.bas <= mm.haut || rx.haut >= mm.bas || rx.droite <= mm.gauche || rx.gauche >= mm.droite, `${T} : les emojis ne cachent pas le menu`, { mm, rx }); await page.evaluate(() => mmClose());
    await nav(page, 'messages', 600); await page.evaluate(() => { const l = document.querySelector('#sn-list .n-m'); l.scrollIntoView({ block: 'nearest' }); rowMenu('c', 'a02', l); }); await page.waitForTimeout(400); const rm = await ou('.rm-ov .mm-menu'); ok(rm && rm.dedans, `${T} : le menu d'une conversation tient dans l'écran`, rm);
    for (let i = 0; i < 2 && rm; i++) await glisse(rm.gauche + 60, rm.bas - 20, rm.haut + 20); const sup = await ou('.rm-ov .mm-it.danger:last-child'); ok(sup && sup.dedans, `${T} : « Supprimer » s'atteint`, sup); await page.evaluate(() => rmClose());
    ok(!log.errors.length, `${T} : aucune erreur`, log.errors); } finally { await browser.close(); } };
  const encoche = async () => { const { browser, page, log } = await entre({ width: 844, height: 342, mobile: true, touch: true }); try {
    await page.evaluate(() => { const s = document.documentElement.style; s.setProperty('--n-g', '59px'); s.setProperty('--n-d', '59px'); });
    for (const p of ['messages', 'messages/a02', 'groupe/g1', 'salons/g1', 'matchs', 'matchs/liste', 'profil', 'joueur/a02', 'notifications', 'parametres', 'profil/modifier', 'recherche', 'boutique', 'groupes/communautes', 'aide']) { await nav(page, p, 500);
      const e = await page.evaluate(() => { const X = []; document.querySelectorAll('a[href],button,input,select,textarea,h1,h2,b,p,.av').forEach(el => { const r = el.getBoundingClientRect(), c = getComputedStyle(el); if (r.width < 6 || r.height < 6 || r.bottom < 4 || r.top > innerHeight - 4 || c.visibility !== 'visible' || el.closest('[inert],[hidden],[aria-hidden=true],.sr-only,dialog:not([open])') || (el.closest('#coque') && document.body.classList.contains('cq-plein')) || !el.checkVisibility()) return;
        for (let q = el.parentElement; q; q = q.parentElement) if (/(auto|scroll)/.test(getComputedStyle(q).overflowX) && q.scrollWidth > q.clientWidth + 2) return;   // une rangée qui défile de côté : elle passe sous le bord, c'est normal
        if (r.left < 58 || r.right > innerWidth - 58) X.push([el.tagName + '.' + String(el.className).slice(0, 24), Math.round(r.left), Math.round(r.right)]); }); return X; });
      ok(!e.length, `iPhone couché, ${p} : rien sous l'encoche`, e.slice(0, 4)); }
    ok(!log.errors.length, 'iPhone couché : aucune erreur', log.errors); } finally { await browser.close(); } };
  const clavier = async () => { const { browser, page, log } = await entre({ width: 390, height: 664, mobile: true, touch: true }, () => { const v = new EventTarget(); Object.assign(v, { width: 390, height: 664, offsetTop: 0, offsetLeft: 0, pageTop: 0, pageLeft: 0, scale: 1 }); Object.defineProperty(window, 'visualViewport', { value: v, configurable: true }); window.__vue = (o, t) => { Object.assign(v, o); v.dispatchEvent(new Event(t || 'resize')); }; }); try {
    await nav(page, 'messages/a02', 700); const M = () => page.evaluate(() => { const q = s => { const r = document.querySelector(s).getBoundingClientRect(); return [Math.round(r.top), Math.round(r.bottom)]; }; const b = document.getElementById('chatbox'); return { tete: q('.chat-page .chat-head'), champ: q('#chatform'), fin: b.scrollHeight - b.clientHeight - Math.round(b.scrollTop) }; });
    const dedans = (e, h, b) => e.tete[0] >= h && e.tete[0] < h + 4 && e.champ[1] <= b + 1 && e.champ[1] > b - 4; let e = await M(); ok(dedans(e, 0, 664), 'clavier fermé : la conversation prend tout l\'écran', e);
    await page.focus('#chatin'); await page.evaluate(() => { __vue({ offsetTop: 270 }, 'scroll'); __vue({ height: 360 }); }); await page.waitForTimeout(200); e = await M(); ok(dedans(e, 270, 630), 'clavier ouvert : l\'en-tête et le champ restent dans la partie visible', e); ok(e.fin <= 2, 'clavier ouvert : le dernier message reste visible', e);
    await page.evaluate(() => { document.getElementById('chatbox').scrollTop = 0; __vue({ offsetTop: 200 }, 'scroll'); }); await page.waitForTimeout(150); e = await M(); ok(dedans(e, 200, 560) && e.fin > 20, 'la page bouge : la conversation suit, sans sauter au dernier message', e);
    await page.evaluate(() => { __vue({ height: 664, offsetTop: 0 }); }); await page.waitForTimeout(150); e = await M(); ok(dedans(e, 0, 664), 'clavier refermé : la conversation reprend tout l\'écran', e);
    await page.evaluate(() => { __vue({ offsetTop: 24 }, 'scroll'); }); await page.waitForTimeout(150); e = await M(); ok(dedans(e, 0, 664), 'décalage oublié par iOS 26 après le clavier : la conversation ne bouge pas', e);
    await page.evaluate(() => { __vue({ scale: 2, offsetTop: 150 }, 'scroll'); }); await page.waitForTimeout(150); e = await M(); ok(e.tete[0] === 0, 'page zoomée avec deux doigts : la conversation ne bouge pas', e);
    ok(!log.errors.length, 'clavier : aucune erreur', log.errors); } finally { await browser.close(); } };
  const cachee = async () => { const { browser, page, log } = await entre({ width: 390, height: 760, mobile: true, touch: true }); try { const I = () => page.evaluate(() => document.getElementById('coque').inert);
    await nav(page, 'messages', 400); ok(!(await I()), 'messages : la colonne sert'); await nav(page, 'parametres', 500); ok(await I(), 'réglages en plein écran : la colonne cachée est hors service'); await nav(page, 'messages/a02', 500); ok(await I(), 'discussion : pareil'); await nav(page, 'messages', 600); ok(!(await I()), 'retour aux messages : la colonne sert de nouveau');
    await nav(page, 'parametres', 500); await page.setViewportSize({ width: 1280, height: 800 }); await page.waitForTimeout(400); ok(!(await I()), 'écran agrandi (ordinateur) : la barre sert'); await nav(page, 'aide', 400); ok(!(await I()), 'ordinateur : elle sert sur toutes les pages');
    ok(!log.errors.length, 'colonne : aucune erreur', log.errors); } finally { await browser.close(); } };
  await Promise.all([couche(740, 300), couche(640, 260), encoche(), clavier(), cachee()]);
  console.log(L.join('\n')); console.log(ko ? ko + ' échec(s)' : 'tout est bon');
})().catch(e => { console.error('TEST FAIL', e); process.exit(1); });
