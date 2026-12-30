// Version 90 — Les sept thèmes (choix d'Aki, 29 décembre 2026) : quatre paysages refaits (Samouraï, Lo-fi, Esthétique, Lotus), Coopô et Sombre plus nets, et Soft qui garde son dessin d'avant.
// 1. Les images : chaque image demandée par les styles existe, aucune ne traîne dans themes/, aucune n'est lourde, et sw.js les garde d'une version à l'autre.
// 2. Téléphone et ordinateur : chaque thème montre son décor et ne charge que ses images. Coopô, Sombre et Soft n'en chargent aucune.
// 3. Rien ne dépasse, ma première conversation se voit au-dessus de la barre du profil sur un téléphone de 360 × 740, et les titres de Lo-fi ne sont plus rognés.
// 4. Le paysage bouge en haut de la page où l'on arrive (v97 : les messages, ou « Mates » sur ordinateur), s'arrête quand la page défile et sur les autres pages ; en mode léger ou avec « réduire les animations », rien ne bouge.
// 5. La boutique : une vignette par thème, une bande de chaque thème dans le pack.
const { launch, seed, open, nav, overflow, mkSeed, REPO } = require('./lib'), fs = require('fs'), path = require('path');
const out = []; const ok = (c, n, x) => out.push((c ? 'OK   ' : 'ÉCHEC') + ' ' + n + (!c && x !== undefined ? ' → ' + JSON.stringify(x).slice(0, 500) : ''));
const PAYSAGES = ['samurai', 'lofi', 'esth', 'ocean'], TOUS = ['defaut', 'samurai', 'soft', 'lofi', 'esth', 'sombre', 'ocean'];

// 1. les fichiers
const html = fs.readFileSync(path.join(REPO, 'index.html'), 'utf8'), sw = fs.readFileSync(path.join(REPO, 'sw.js'), 'utf8'), dossier = fs.readdirSync(path.join(REPO, 'themes')).sort();
const demandees = [...new Set([...html.matchAll(/url\(themes\/([\w-]+\.webp)\?v=\d+\)/g)].map(m => m[1]))].sort();
ok(demandees.length > 40 && JSON.stringify(demandees) === JSON.stringify(dossier), 'chaque image demandée existe, et rien ne traîne dans themes/', { manquent: demandees.filter(f => !dossier.includes(f)), entrop: dossier.filter(f => !demandees.includes(f)) });
ok(!/url\(themes\/[\w-]+\.webp\)/.test(html), 'chaque adresse a son « ?v= » (à changer quand le dessin change)');
{ const ko = f => fs.statSync(path.join(REPO, 'themes', f)).size / 1024, lourdes = dossier.filter(f => ko(f) > 100), tel = PAYSAGES.map(t => [t, Math.round(dossier.filter(f => f.startsWith(t) && !/-(l|c|t|s)\.webp$/.test(f)).reduce((s, f) => s + ko(f), 0))]);
  ok(!lourdes.length, 'aucune image de plus de 100 Ko', lourdes); ok(tel.every(([, k]) => k < 260), 'un thème pèse moins de 260 Ko sur téléphone (' + tel.map(x => x.join(' ')).join(', ') + ')', tel); }
ok(/\(plaques\|bannieres\|themes[|)]/.test(sw), 'sw.js garde les images des thèmes d\'une version à l\'autre');

const entre = async (o, mem) => { const r = await launch(o); r.images = []; r.page.on('request', q => { const m = q.url().match(/\/themes\/([\w-]+)\.webp/); if (m) r.images.push(m[1]); });
  if (mem) await r.page.addInitScript(m => Object.defineProperty(navigator, 'deviceMemory', { configurable: true, get: () => m }), mem);
  const sd = mkSeed(); sd.db['purchases/a01'] = { pack: true }; for (let i = 3; i <= 16; i++) { const u = 'a' + String(i).padStart(2, '0'); sd.db[`requests/${u}_a01`] = { from: u, to: 'a01', participants: [u, 'a01'], status: 'accepted', at: Date.now() - 9e6 }; }   // v98 : assez de conversations pour que la page des messages défile
 
  await seed(r.page, sd.db, sd.users); await open(r.page, '', 400); await r.page.evaluate(() => window.__mock.signIn('a01@test.ci'));
  await r.page.waitForFunction(() => document.body.classList.contains('has-profile') && !document.documentElement.classList.contains('splash-on'), null, { timeout: 20000 }); await r.page.waitForTimeout(300); await r.page.evaluate(() => { const d = document.getElementById('dlg'); if (d && d.open) d.close(); }); return r; };
const pose = async (page, t) => { await page.evaluate(t => { applySkin(t); route(); }, t); await page.waitForTimeout(450); };
const decor = page => page.evaluate(() => { const w = document.getElementById('w-art'), py = w.querySelector('.py'), f = document.querySelector('.frame'), b = s => { const e = document.querySelector(s); return e && e.getBoundingClientRect(); }, go = b('#sn-list .n-m'), moi = b('#cq-moi');
  return { py: !!py, fond: py ? getComputedStyle(py, '::before').backgroundImage : '', calques: w.querySelectorAll('.py-c').length, svg: w.querySelectorAll('svg').length, colonne: getComputedStyle(document.documentElement).backgroundColor, corps: getComputedStyle(document.body).backgroundImage, panneau: getComputedStyle(f).backgroundImage.slice(0, 60),
    barre: document.querySelector('meta[name=theme-color]').content.replace(/ /g, ''), dispo: go && Math.round(go.bottom), moi: moi && Math.round(moi.top) }; });
// le décor peut-il glisser dans son cadre ? (de côté, puis de haut en bas) ; et mes contacts, sur ordinateur, de côté ?
const glisse = page => page.evaluate(() => { const g = []; for (const q of ['#w-art', '#w-art .py', '#dm-side']) { const s = document.querySelector(q); if (!s || !s.getClientRects().length) continue; s.scrollLeft = 999; if (q !== '#dm-side') s.scrollTop = 999; const x = [s.scrollLeft, q === '#dm-side' ? 0 : s.scrollTop].map(Math.round); s.scrollLeft = 0; if (q !== '#dm-side') s.scrollTop = 0; if (x[0] || x[1]) g.push([q, ...x]); } return g; });
// ce qui bouge dans le paysage : combien d'animations avancent, combien sont en pause
const bouge = page => page.evaluate(() => { const a = document.getAnimations().filter(x => x.effect && x.effect.target && x.effect.target.closest && x.effect.target.closest('.py')); return { avance: a.filter(x => x.playState === 'running').length, pause: a.filter(x => x.playState === 'paused').length }; });

(async () => {
  await Promise.all([
    // 2, 3 et 5. les sept thèmes, animations réduites
    ...[[360, 740], [1280, 800]].map(async ([W, H]) => { const tel = W < 1000, n = tel ? 'téléphone' : 'ordinateur', r = await entre({ width: W, height: H, mobile: tel, touch: tel }), { page, log } = r;
      for (const t of TOUS) { r.images.length = 0; await pose(page, t); await nav(page, tel ? 'messages' : 'mates', 350); const d = await decor(page), pays = PAYSAGES.includes(t), im = [...new Set(r.images)], o = await overflow(page);
        { const g = await glisse(page); ok(!g.length, `${n}, ${t} : ni le décor ni mes contacts ne peuvent glisser dans leur cadre`, g); }
        if (pays) ok(d.py && d.fond.includes(`themes/${t}-${tel ? 'p' : 'l'}.webp`) && !d.svg && d.calques >= 1, `${n}, ${t} : son paysage est derrière la page`, d);
        else ok(!d.py && !im.length && d.svg === (t === 'soft' ? 1 : d.svg), `${n}, ${t} : pas de paysage, aucune image à télécharger`, { d, im });
        if (pays) ok(im.length && im.every(x => x.startsWith(t + '-') && !new RegExp(tel ? '-l$' : '-p$').test(x)), `${n}, ${t} : seules ses images, à la taille de l'écran, sont téléchargées (${im.length})`, im);
        ok(!o.bad.length && o.scrollW <= o.w + 1, `${n}, ${t} : rien ne dépasse`, o); if (tel) ok(d.dispo && d.dispo <= d.moi, `${n}, ${t} : ma première conversation se voit sans défiler, au-dessus de la barre du profil`, [d.dispo, d.moi]);
        if (t === 'defaut') ok(d.colonne === 'rgb(234, 234, 239)' && d.corps === 'none' && d.barre === 'rgb(234,234,239)', `${n}, Coopô : des couleurs unies, et la barre du téléphone a le gris de la colonne`, d);
        if (t === 'defaut') { await nav(page, 'messages/a03', 600); const b = (await decor(page)).barre; ok(b === (tel ? 'rgb(255,255,255)' : 'rgb(234,234,239)'), `${n}, Coopô : dans une conversation, la barre du téléphone est ${tel ? 'blanche, comme la page' : 'grise, comme la barre de gauche'}`, b); }
        if (t === 'sombre') ok(d.colonne === 'rgb(0, 0, 0)' && d.corps === 'none' && d.barre === 'rgb(0,0,0)', `${n}, Sombre : des couleurs unies, tout noir autour`, d);
        await nav(page, 'messages', 350); const m = await page.evaluate(() => { const e = [...document.querySelectorAll('.n-h h1, .n-h h2')].find(x => x.getBoundingClientRect().height), c = getComputedStyle(e); return { h: e.getBoundingClientRect().height, f: parseFloat(c.fontSize), o: c.overflow }; });
        ok(m.h >= m.f * (t === 'lofi' ? 1.3 : 1), `${n}, ${t} : le titre de la page n'est pas rogné`, m); }
      await nav(page, 'boutique', 700); const v = await page.evaluate(() => [...document.querySelectorAll('.shop-prev-th[data-th]')].map(e => { const c = getComputedStyle(e); return { t: e.dataset.th, im: /vignettes\.webp/.test(c.backgroundImage), y: c.backgroundPositionY, h: Math.round(e.getBoundingClientRect().height) }; }));
      const cinq = v.filter(x => x.im); ok(v.length === 7 && cinq.length === 5 && new Set(cinq.map(x => x.y)).size === 5 && v.every(x => x.h === 112), `${n}, boutique : sept vignettes, un vrai morceau de chacun des cinq thèmes payants`, v);
      await nav(page, 'boutique/packs', 500); const p = await page.evaluate(() => { const L = [...document.querySelectorAll('.pk-th > .th-bande')].map(e => { const r = e.getBoundingClientRect(); return [getComputedStyle(e).backgroundPositionY, Math.round(r.width), Math.round(r.top), getComputedStyle(e).backgroundColor]; }); return L; });
      ok(p.length === 5 && new Set(p.map(x => x[0])).size === 5 && new Set(p.map(x => x[2])).size === 1 && p.every(x => x[1] > 30 && x[3] !== 'rgba(0, 0, 0, 0)'), `${n}, boutique : le pack montre une bande de chaque thème, côte à côte, avec sa couleur en attendant l\'image`, p);
      ok(!log.errors.length, `${n} : aucune erreur`, log.errors); await r.browser.close(); }),
    // 4. ce qui bouge, sur un téléphone de 4 Go
    (async () => { const r = await entre({ width: 360, height: 740, mobile: true, touch: true, motion: true }, 4), { page, log } = r; await page.evaluate(() => setLite(false));
      for (const t of PAYSAGES) { await pose(page, t); const a = await bouge(page); await page.evaluate(() => pgTo(400)); await page.waitForTimeout(250); const b = await bouge(page); await page.evaluate(() => pgTo(0)); await page.waitForTimeout(250); const c = await bouge(page); await nav(page, 'matchs', 350); const d = await bouge(page); await nav(page, 'messages', 350);
        ok(a.avance >= 1 && !a.pause && c.avance === a.avance, `${t} : le paysage bouge en haut des messages, même sur un téléphone de 4 Go (${a.avance})`, [a, c]); ok(!b.avance && !d.avance, `${t} : tout s'arrête quand la page défile, et sur les autres pages`, [b, d]); }
      await page.evaluate(() => setLite(true)); await page.waitForTimeout(250); const e = await bouge(page); ok(!e.avance && !e.pause, 'mode léger : rien ne bouge', e); await page.evaluate(() => setLite(false));
      await pose(page, 'soft'); const s = await page.evaluate(() => document.documentElement.classList.contains('world-live')); ok(!s, 'Soft garde sa règle : son dessin ne bouge qu\'à partir de 8 Go', s);
      ok(!log.errors.length, 'animations : aucune erreur', log.errors); await r.browser.close(); })(),
    (async () => { const r = await entre({ width: 360, height: 740, mobile: true, touch: true }), { page } = r; for (const t of PAYSAGES) { await pose(page, t); const e = await bouge(page); ok(!e.avance && !e.pause, `« réduire les animations », ${t} : rien ne bouge`, e); } await r.browser.close(); })(),
  ]);
  console.log(out.join('\n')); const ko = out.filter(l => l.startsWith('ÉCHEC')).length; console.log(ko ? ko + ' échec(s)' : 'tout est bon'); process.exit(ko ? 1 : 0);
})().catch(e => { console.log(out.join('\n')); console.error('TEST FAIL', e); process.exit(1); });
