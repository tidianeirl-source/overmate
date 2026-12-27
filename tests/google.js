// Bouton Google : la largeur demandée à Google tient dans la page de connexion et d'inscription (sinon il est coupé sur les bords), aussi quand on tourne le téléphone
const { launch, seed, open, nav, mkSeed } = require('./lib');
(async () => {
  let ko = 0; const ok = (c, m, x) => { if (!c) ko++; console.log((c ? '✓ ' : '✗ ') + m + (c ? '' : ' → ' + JSON.stringify(x))); };
  const mesure = page => page.evaluate(() => { const g = document.querySelector('.gbtn'), b = g && g.querySelector('[data-mock-g]'); return { demande: window.__gw, place: g ? Math.floor(g.getBoundingClientRect().width) : 0, bouton: !!b }; });
  const juste = e => e.bouton && e.demande >= 200 && e.demande <= 400 && e.demande <= e.place;
  for (const [w, h] of [[320, 640], [360, 740], [412, 880], [1280, 800]]) {
    const { browser, page, log } = await launch({ width: w, height: h, mobile: w < 1000, touch: w < 1000 }); const sd = mkSeed(4, 1); await seed(page, sd.db, sd.users); await open(page, '', 500);
    for (const p of ['connexion', 'inscription']) { await nav(page, p, 700); const e = await mesure(page); ok(juste(e), `${w} px, ${p} : le bouton tient dans sa place`, e); }
    if (w === 360) {
      await page.setViewportSize({ width: 740, height: 360 }); await page.waitForTimeout(500); let e = await mesure(page); ok(juste(e), 'téléphone couché : le bouton tient dans sa place', e);
      await page.setViewportSize({ width: 360, height: 740 }); await page.waitForTimeout(500); e = await mesure(page); ok(juste(e), 'téléphone redressé : le bouton reprend la bonne largeur', e); }
    ok(!log.errors.length, `${w} px : aucune erreur`, log.errors); await browser.close();
  }
  console.log(ko ? ko + ' échec(s)' : 'tout est bon');
})().catch(e => { console.error('TEST FAIL', e); process.exit(1); });
