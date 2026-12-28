// Entrer dans une conversation en glissant et revenir avec le doigt (téléphone)
const { launch, seed, open, nav, mkSeed, overflow } = require('./lib');
const out = []; const ok = (name, cond, extra) => out.push((cond ? 'OK   ' : 'ÉCHEC') + ' ' + name + (extra !== undefined ? ' → ' + JSON.stringify(extra) : ''));
const SHOT = process.env.SHOT;
async function setup(o, skin = 'defaut') {
  const { browser, page, log, context } = await launch(o);
  const sd = mkSeed(); const now = Date.now();
  for (let i = 2; i <= 16; i++) { const id = 'a' + String(i).padStart(2, '0'); sd.db[`requests/a01_${id}`] = { from: 'a01', to: id, participants: ['a01', id], status: 'accepted', at: now - 1e6 }; sd.db[`chats/a01_${id}/messages/m1`] = { from: id, text: 'Salut, on joue ce soir ? ' + i, at: now - 9e5 + i * 1000 }; }
  for (let k = 0; k < 30; k++) sd.db[`chats/a01_a03/messages/n${k}`] = { from: k % 2 ? 'a01' : 'a03', text: 'Message numéro ' + k + ' pour remplir la conversation', at: now - 8e5 + k * 1000 };
  sd.db['groups/g1'] = { name: 'Squad du soir', owner: 'a01', members: ['a01', 'a02', 'a04'], admins: ['a01'], game: 'Free Fire', private: false, at: now - 1e6, last: now - 1e5 };
  await seed(page, sd.db, sd.users);
  await open(page, 'accueil', 900);
  await page.evaluate(() => window.__mock.signIn('a01@test.ci')); await page.waitForTimeout(1500);
  await page.evaluate(s => { applySkin(s); route(); }, skin); await page.waitForTimeout(400);
  return { browser, page, log, context };
}
const etat = () => { const c = document.querySelector('.chat-page'), u = document.getElementById('nav-under'); return { hash: location.hash, chat: !!c, x: c ? Math.round(new DOMMatrixReadOnly(getComputedStyle(c).transform === 'none' ? 'matrix(1,0,0,1,0,0)' : getComputedStyle(c).transform).m41) : null, under: !!u, underVis: u ? getComputedStyle(u).visibility : null, underList: !!(u && u.querySelector('.dm-list-page,.g-home,.home,.dm-shell,.n-sal')), y: Math.round(pgY()), busy: navBusy() }; }, st = page => page.evaluate(etat);
// v78 — l'état à la première image où la conversation glisse (avant : à un moment fixe après l'appui, qui tombait parfois avant le départ ou après l'arrivée)
const enRoute = async page => { await page.evaluate('window.__etat = ' + etat); return page.evaluate(() => { window.__route = new Promise(ok => { const t0 = performance.now(), f = () => { const e = window.__etat(); if ((e.chat && e.x > 10 && e.x < innerWidth) || performance.now() - t0 > 3000) ok(e); else requestAnimationFrame(f); }; f(); }); }); };
// v87 — chaque mouvement porte son heure exacte : le geste a la même vitesse sur un ordinateur lent. « pose » : le doigt reste posé avant de partir
async function swipe(page, cdp, x0, x1, y, steps = 14, pause = 16, hold = false, pose = 0) { let t = Date.now(); const T = (type, x) => cdp.send('Input.dispatchTouchEvent', { type, timestamp: t / 1000, touchPoints: x == null ? [] : [{ x, y }] });
  await T('touchStart', x0); if (pose) await page.waitForTimeout(pose); t += pose;
  for (let k = 1; k <= steps; k++) { t += pause; await T('touchMove', x0 + (x1 - x0) * k / steps); await page.waitForTimeout(pause); }
  if (hold) return;
  t += pause; await T('touchEnd');
}
(async () => {
  for (const skin of (process.env.SKINS || 'defaut,sombre').split(',')) {
    const { browser, page, log, context } = await setup({ width: 360, height: 740, mobile: true, touch: true, motion: true, dsf: SHOT ? 2 : 1 }, skin);
    const cdp = await context.newCDPSession(page);
    await nav(page, 'messages', 900);
    await page.evaluate(() => pgTo(150)); await page.waitForTimeout(300);
    const y0 = await page.evaluate(() => Math.round(pgY()));
    // toucher une conversation : elle arrive par la droite
    const row = await page.evaluate(() => { const r = [...document.querySelectorAll('#sn-list a.n-m')].find(a => { const b = a.getBoundingClientRect(); return b.top > 120 && b.bottom < 560; }); const b = r.getBoundingClientRect(); return { x: b.left + 120, y: b.top + b.height / 2, href: r.getAttribute('href') }; });
    await enRoute(page); await page.touchscreen.tap(row.x, row.y);
    const mid = await page.evaluate(() => window.__route);
    if (SHOT) await page.screenshot({ path: `shots-aff/nav-${skin}-1-arrive.png` });
    await page.waitForTimeout(500);
    const inn = await st(page);
    ok(`${skin} · toucher une conversation : elle arrive par la droite, la liste reste dessous`, mid.chat && mid.x > 10 && mid.x < 360 && mid.under && mid.underVis === 'visible' && mid.underList && inn.x === 0 && inn.underVis === 'hidden' && inn.hash === row.href, { mid, inn, row });
    // grand glissement : retour à la liste, au même endroit
    await swipe(page, cdp, 40, 300, 420, 16, 20); await page.waitForTimeout(700);
    const ret = await st(page);
    ok(`${skin} · grand glissement : retour à la liste, au même défilement, plus rien dessous`, ret.hash === '#/messages' && !ret.chat && !ret.under && Math.abs(ret.y - y0) <= 2 && !ret.busy, { ret, y0 });
    // la conversation avec beaucoup de messages
    await page.evaluate(() => { location.hash = '#/messages/a03'; }); await page.waitForTimeout(800);
    // défiler la conversation vers le haut ou le bas : pas de retour
    const sb = await page.evaluate(() => { const b = document.getElementById('chatbox'); b.scrollTop = b.scrollHeight; return Math.round(b.scrollTop); });
    await swipe(page, cdp, 200, 200 + 6, 300, 10, 16, false);   // presque vertical : rien
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 200, y: 260 }] });
    for (let k = 1; k <= 10; k++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 200 + k, y: 260 + k * 22 }] }); await page.waitForTimeout(16); }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await page.waitForTimeout(700);
    const sc = await page.evaluate(() => Math.round(document.getElementById('chatbox').scrollTop)); const v1 = await st(page);
    ok(`${skin} · glisser vers le bas : la conversation défile, on reste`, sc < sb && v1.hash === '#/messages/a03' && v1.x === 0, { avant: sb, après: sc, v1 });
    // petit glissement lent vers la droite : la conversation suit le doigt puis reprend sa place
    await swipe(page, cdp, 80, 170, 400, 12, 30, true); await page.waitForTimeout(60);
    const during = await st(page);
    if (SHOT) await page.screenshot({ path: `shots-aff/nav-${skin}-2-doigt.png` });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await page.waitForTimeout(500);
    const back0 = await st(page);
    ok(`${skin} · petit glissement : la conversation suit le doigt (≈ 90 px), la liste se voit dessous, puis elle reprend sa place`, during.x >= 70 && during.x <= 95 && during.underVis === 'visible' && back0.x === 0 && back0.hash === '#/messages/a03' && back0.underVis === 'hidden', { during, back0 });
    // grand glissement depuis a03 : retour à la liste
    await swipe(page, cdp, 40, 300, 420, 16, 20); await page.waitForTimeout(700);
    const ret2 = await st(page);
    ok(`${skin} · grand glissement (2e fois) : retour à la liste`, ret2.hash === '#/messages' && !ret2.under, ret2);
    // geste rapide et court : retour aussi
    await page.evaluate(() => { location.hash = '#/messages/a05'; }); await page.waitForTimeout(700);
    await swipe(page, cdp, 60, 150, 420, 4, 8); await page.waitForTimeout(700);
    const fl = await st(page);
    ok(`${skin} · geste rapide (90 px) : retour aussi`, fl.hash === '#/messages' && !fl.under, fl);
    await page.evaluate(() => { location.hash = '#/messages/a05'; }); await page.waitForTimeout(700);
    await swipe(page, cdp, 60, 160, 420, 5, 16, false, 350); await page.waitForTimeout(700);
    const hs = await st(page);
    ok(`${skin} · le doigt hésite, puis donne un petit coup (100 px) : retour aussi`, hs.hash === '#/messages' && !hs.under, hs); await nav(page, 'messages', 500);
    // le bouton ‹ : même sortie animée
    await page.evaluate(() => { location.hash = '#/messages/a04'; }); await page.waitForTimeout(700);
    await page.evaluate(() => document.querySelector('.chat-page .chat-head .back').click()); await page.waitForTimeout(150);
    const bt = await st(page); await page.waitForTimeout(600); const bt2 = await st(page);
    ok(`${skin} · bouton ‹ : la conversation sort par la droite, puis la liste`, bt.chat && bt.x > 20 && bt.underVis === 'visible' && bt2.hash === '#/messages' && !bt2.under, { bt, bt2 });
    // la rattraper en plein vol : toucher pendant qu'elle arrive (v87 : elle est presque arrêtée à mi-chemin, sinon un ordinateur lent la touche une fois posée)
    const vol = await page.evaluate(() => new Promise(ok => { document.querySelector('#sn-list a.n-m[href="#/messages/a06"]').click(); const t0 = performance.now(), f = () => { const e = window.__etat(); if (NAVX.anim && e.chat && e.x > 10 && e.x < 130) { NAVX.anim.playbackRate = .01; ok(e.x); } else if (performance.now() - t0 > 3000) ok(null); else requestAnimationFrame(f); }; f(); }));
    await swipe(page, cdp, 200, 230, 420, 3, 16, true); await page.waitForTimeout(40);
    const caught = await st(page);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await page.waitForTimeout(600);
    const after = await st(page);
    ok(`${skin} · rattrapée en plein vol : elle reste sous le doigt, puis se pose`, vol > 10 && caught.x > vol + 5 && (after.hash === '#/messages/a06' && after.x === 0 || after.hash === '#/messages'), { vol, caught, after });
    // v68 — groupe : sa photo dans la colonne ouvre sa page (salons et membres) ; un salon ouvre la discussion, qui arrive par la droite
    await nav(page, 'messages', 800);
    await page.evaluate(() => document.querySelector('#sr-groups a[href="#/salons/g1"]').click()); await page.waitForTimeout(700);
    const gm = await page.evaluate(() => { const r = document.querySelector('#g-sal [data-chan=""]'); return r ? (r.click(), true) : false; }); await page.waitForTimeout(90);
    const gm1 = await st(page); await page.waitForTimeout(500);
    const gback = await page.evaluate(() => { const b = document.querySelector('.chat-page .chat-head .back'); return b && b.getAttribute('href'); });
    await page.evaluate(() => document.querySelector('.chat-page .chat-head .back').click()); await page.waitForTimeout(150);
    const gm2 = await st(page); await page.waitForTimeout(600); const gm3 = await st(page);
    ok(`${skin} · un salon du groupe : arrive par la droite (la page du groupe dessous), le bouton retour la fait sortir vers la page du groupe`, gm && gm1.chat && gm1.x > 10 && gm1.underList && gback === '#/salons/g1' && gm2.chat && gm2.x > 20 && gm3.hash === '#/salons/g1' && !gm3.under, { gm1, gback, gm2, gm3 });
    // groupe : la même chose avec le doigt
    const g = await page.evaluate(() => { const r = document.querySelector('#g-sal [data-chan=""]'); return r ? (r.click(), true) : false; }); await page.waitForTimeout(600);
    const g1 = await st(page);
    await swipe(page, cdp, 40, 300, 420, 16, 20); await page.waitForTimeout(700);
    const g2 = await st(page);
    ok(`${skin} · groupe : retour en glissant vers la page du groupe`, g && g1.hash === '#/groupe/g1' && g1.chat && g2.hash === '#/salons/g1' && !g2.under, { g1, g2 });
    // conversation ouverte directement (sans page d'avant) : retour vers la liste
    // (v72 : vraiment ouverte directement, dans une page neuve. Avant, l'essai effaçait seulement NAVX.prev : la page d'avant existait encore, et c'est là que ramène la flèche.)
    await page.goto('about:blank'); await open(page, 'messages/a07', 500); await page.waitForFunction(() => !!document.querySelector('.chat-page') && !document.documentElement.classList.contains('splash-on'), null, { timeout: 15000 }); await page.waitForTimeout(600);
    const dir = await st(page);
    await swipe(page, cdp, 40, 300, 420, 16, 20); await page.waitForTimeout(800);
    const dir2 = await st(page);
    ok(`${skin} · conversation ouverte directement : rien dessous au départ, le geste mène à la liste`, dir.chat && !dir.under && dir2.hash === '#/messages' && !dir2.under, { dir, dir2 });
    // depuis l'accueil (« Écrire » d'un mate) : la vraie page d'accueil revient, sur la même carte, la rangée au même endroit (v78 : le lobby, avant c'étaient les affiches)
    await nav(page, 'accueil', 900);
    const h0 = await page.evaluate(() => { document.querySelector('.home [data-lb="carte:a07"]').click(); return LB.vu; }); await page.waitForTimeout(900);
    const hg = await page.evaluate(() => Math.round(document.querySelector('.home .lb-l').scrollLeft));
    await page.evaluate(() => document.querySelector('.home .lb-a a.plein').click()); await page.waitForTimeout(700);
    const h1 = await st(page);
    await swipe(page, cdp, 40, 300, 420, 16, 20); await page.waitForTimeout(800);
    const h2 = await page.evaluate(() => ({ hash: location.hash, carte: LB.vu, g: Math.round(document.querySelector('.home .lb-l').scrollLeft), titre: document.querySelector('.home .lb-x h2').textContent, under: !!document.getElementById('nav-under') }));
    ok(`${skin} · depuis l'accueil : retour sur l'accueil, même carte, au même endroit`, h0 === 'a07' && hg > 60 && h1.hash === '#/messages/a07' && h1.underList && h2.hash === '#/accueil' && h2.carte === 'a07' && h2.titre === 'Gbaka_225' && Math.abs(h2.g - hg) <= 2 && !h2.under, { h0, hg, h1, h2 });
    // pas de débordement, pas d'erreur
    const of = await overflow(page); if (of.bad.length || of.scrollW > of.w) ok(`${skin} · débordement`, false, of);
    ok(`${skin} · erreurs JS`, !log.errors.length, log.errors);
    await browser.close();
  }
  // moins d'animations : pas d'animation, mais le geste marche
  {
    const { browser, page, log, context } = await setup({ width: 360, height: 740, mobile: true, touch: true });
    const cdp = await context.newCDPSession(page);
    await nav(page, 'messages', 800);
    await page.evaluate(() => document.querySelector('#sn-list a.n-m[href="#/messages/a03"]').click()); await page.waitForTimeout(40);
    const r1 = await st(page);
    await swipe(page, cdp, 40, 300, 420, 16, 20); await page.waitForTimeout(500);
    const r2 = await st(page);
    ok('moins d\'animations : la conversation s\'affiche tout de suite, le geste ramène à la liste', r1.x === 0 && r1.under && r1.underVis === 'hidden' && r2.hash === '#/messages' && !r2.under, { r1, r2 });
    ok('erreurs JS (moins d\'animations)', !log.errors.length, log.errors);
    await browser.close();
  }
  // ordinateur : rien ne change
  {
    const { browser, page, log } = await setup({ width: 1280, height: 800, motion: true });
    await nav(page, 'messages', 800);
    await page.evaluate(() => { location.hash = '#/messages/a03'; }); await page.waitForTimeout(700);
    const r = await page.evaluate(() => ({ under: !!document.getElementById('nav-under'), ta: getComputedStyle(document.querySelector('.chat-page')).touchAction, side: !!document.querySelector('.dm-side') && getComputedStyle(document.querySelector('.dm-side')).display !== 'none' }));
    ok('ordinateur : la liste reste à gauche, pas de calque dessous', !r.under && r.side, r);
    ok('erreurs JS (ordinateur)', !log.errors.length, log.errors);
    await browser.close();
  }
  console.log(out.join('\n'));
})();
