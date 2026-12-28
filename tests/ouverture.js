// Vérifie l'écran d'ouverture (version 79) : un des dix logos sur téléphone ou des huit scènes sur ordinateur, tiré au hasard à chaque ouverture, qui s'ouvre sur la page et ne laisse rien derrière lui.
// 1 le tirage · 2 chaque écran, téléphone et ordinateur · 3 animations réduites · 4 téléphone tourné · 5 connexion pendant la visite · 6 les pannes : dessin qui plante, fichier absent, page cachée, site qui ne démarre pas
const { launch, seed, mkSeed, ORIGIN } = require('./lib.js');
let bad = 0; const ok = (c, t, d = '') => { if (!c) bad++; console.log((c ? '  ✓ ' : '  ✗ ÉCHEC ') + t + (c ? '' : ' → ' + JSON.stringify(d))); };
const TEL = { width: 360, height: 740, touch: true, mobile: true }, ORDI = { width: 1280, height: 800 };
const DIX = ["coucou","tempo","tribu","eclat","echo","spirale","elan","relief","pixel","eclipse"];
const HUIT = ['escouade', 'accent', 'portail', 'console', 'mondes', 'tunnel', 'largage', 'circuit'];
const fini = page => page.waitForFunction(() => (document.getElementById('splash') || document.head).classList.contains('gone') && !document.documentElement.classList.contains('splash-on'), null, { timeout: 16000 });
// Un visiteur, ou un joueur déjà connecté sur cet appareil
async function arrive(o, connecte = true) {
  const r = await launch(o), { db, users } = mkSeed(12, 2); await seed(r.page, db, users); if (o.avant) await o.avant(r);
  if (connecte) { await r.page.goto(ORIGIN + '/index.html'); await r.page.evaluate(() => window.__mock.signIn('a01@test.ci')); await r.page.waitForFunction(() => document.body.classList.contains('has-profile')); await fini(r.page); }
  return r;
}
const force = (page, id) => page.addInitScript(id => { window.COOPO_ECRAN = id; }, id);
// Ce qui ne doit pas rester une fois l'écran parti
const reste = page => page.evaluate(() => { const s = document.getElementById('splash'), p = [...document.querySelectorAll('body > .frame,#coque,#cq-moi')]; return { ecran: s.dataset.ecran || '', dessin: document.getElementById('sp-ecran').children.length, vu: getComputedStyle(s).display, styles: p.map(e => e.getAttribute('style') || '').join(''), anims: p.reduce((n, e) => n + e.getAnimations().length, 0), page: +getComputedStyle(document.querySelector('.frame')).opacity }; });
const net = v => !v.ecran && !v.dessin && v.vu === 'none' && !v.styles && !v.anims && v.page === 1;

const parties = [
  async log => {   // 1. le tirage
    const { page, browser, log: l } = await arrive(TEL); try {
      const t = await page.evaluate(() => { document.getElementById('splash').classList.remove('gone'); const L = []; for (let i = 0; i < 60; i++) { OUVERTURE.lance(true); L.push(OUVERTURE.ecran()); } return { tous: OUVERTURE.ecrans(), L }; });
      log(t.tous.join() === DIX.join(), 'les dix logos choisis sur téléphone', t.tous);
      log(new Set(t.L).size === 10, 'en 60 ouvertures, les dix sortent', t.L); log(t.L.every((e, i) => !t.L.slice(Math.max(0, i - 3), i).includes(e)), 'jamais un des trois derniers vus', t.L);
      const vus = []; for (let i = 0; i < 4; i++) { await page.reload({ waitUntil: 'commit' }); vus.push(await (await page.waitForFunction(() => document.getElementById('splash') && document.getElementById('splash').dataset.ecran)).jsonValue()); await fini(page); }
      log(new Set(vus).size === 4, 'quatre vraies ouvertures de suite : quatre écrans différents', vus); log(net(await reste(page)), 'rien ne reste derrière', await reste(page)); log(!l.errors.length, 'aucune erreur', l.errors);
    } finally { await browser.close(); } },
  ...[[TEL, 'téléphone'], [ORDI, 'ordinateur']].flatMap(([taille, nom]) => (taille.touch ? [DIX.slice(0, 5), DIX.slice(5)] : [HUIT.slice(0, 4), HUIT.slice(4)]).map(liste => async log => {   // 2. chaque écran bouge, s'ouvre et s'en va
    const r = await arrive(taille), { browser, context } = r; try {
      if (!taille.touch) log(await r.page.evaluate(ids => OUVERTURE.ecrans().join() === ids.join(), HUIT), 'les huit scènes restent disponibles sur ordinateur');
      for (const id of liste) {
        const page = await context.newPage(), err = []; page.on('pageerror', e => err.push(e.message)); await page.emulateMedia({ reducedMotion: 'no-preference' }); await force(page, id); await page.goto(ORIGIN + '/index.html', { waitUntil: 'commit' });
        await page.waitForFunction(() => { const s = document.getElementById('splash'); return s && s.dataset.ecran && document.body.classList.contains('has-profile'); }); const a = await page.evaluate(() => { const s = document.getElementById('splash'), m = document.getElementById('sp-msg').getBoundingClientRect(); return { id: s.dataset.ecran, calme: s.classList.contains('calme'), cache: +getComputedStyle(document.querySelector('.frame')).opacity, msg: document.getElementById('sp-msg').textContent, dedans: m.width > 60 && m.left >= 0 && m.right <= innerWidth && m.bottom <= innerHeight }; });
        if (taille.touch) {
          const rendu = await page.evaluate(() => {
            const logo = document.querySelector('#sp-ecran .sp-marque'), r = logo?.getBoundingClientRect();
            return !!r && Math.abs(r.left + r.width / 2 - innerWidth / 2) < 1 && Math.abs(r.top + r.height / 2 - innerHeight / 2) < 1 &&
              logo.getAnimations({subtree:true}).length > 0 && getComputedStyle(logo).color === 'rgb(255, 255, 255)' &&
              getComputedStyle(document.querySelector('#splash')).backgroundColor === 'rgb(0, 0, 0)' && +getComputedStyle(document.querySelector('.sp-txt')).opacity === 0;
          });
          log(rendu, id + ' au centre, en blanc sur noir, avec une animation');
        }
        await fini(page); const b = await reste(page); await page.waitForTimeout(150);
        if (taille.touch) await page.tap('#coque a[href="#/messages"]'); else await page.click('#coque a[href="#/messages"]'); await page.waitForTimeout(250); const h = await page.evaluate(() => location.hash);
        log(a.id === id && !a.calme && !a.cache && a.dedans && /…$/.test(a.msg) && net(b) && h === '#/messages' && !err.length, `${id}, ${nom} : il cache la page qui se prépare, s'ouvre, et la page répond`, { a, b, h, err }); await page.close();
      }
    } finally { await browser.close(); } })),
  async log => {   // 3. animations réduites, et mode léger
    const { page, browser, log: l } = await arrive(TEL); try {
      const V = []; for (const id of DIX) { await page.evaluate(id => { window.COOPO_ECRAN = id; document.getElementById('splash').classList.remove('gone'); OUVERTURE.lance(true); }, id); const img = () => page.evaluate(() => [...document.querySelectorAll('#sp-ecran canvas')].map(c => c.toDataURL().length + ':' + c.toDataURL().slice(-60)).join() + document.getElementById('sp-ecran').innerHTML.length); const a = await img(); await page.waitForTimeout(130); const b = await img(); V.push([id, a === b, await page.evaluate(() => [document.getElementById('splash').classList.contains('calme'), document.getElementById('sp-ecran').getAnimations ? document.getElementById('sp-ecran').getAnimations({ subtree: true }).length : 0].join())]); }
      log(V.every(v => v[1] && v[2] === 'true,0'), 'animations réduites : une image fixe pour les dix', V);
      await page.evaluate(() => splashShow()); await fini(page); log(net(await reste(page)), 'elle s\'efface en fondu', await reste(page)); log(!l.errors.length, 'aucune erreur', l.errors);
    } finally { await browser.close(); } },
  async log => {   // 4. le téléphone tourne pendant l'ouverture
    const { page, browser, context, log: l } = await arrive({ ...TEL, motion: true }); try {
      await context.route('**/firebase-app-compat.js', async rt => { await new Promise(z => setTimeout(z, 1800)); await rt.fallback(); }); await force(page, 'eclat'); await page.reload({ waitUntil: 'commit' }); await page.waitForFunction(() => { const s = document.getElementById('splash'); return s && s.dataset.ecran === 'eclat'; });
      await page.waitForTimeout(300); await page.setViewportSize({ width: 740, height: 360 }); await page.waitForTimeout(500); const t = await page.evaluate(() => { const c = document.querySelector('#sp-ecran').getBoundingClientRect(); return [OUVERTURE.ecran(), c.width, c.height]; }); log(t.join() === 'eclat,740,360', 'le téléphone tourne : le même écran, à la nouvelle taille', t); await fini(page); log(net(await reste(page)), 'puis il s\'ouvre normalement', await reste(page));
      const L = await page.evaluate(() => { delete window.COOPO_ECRAN; window.COOPO_ECRAN = ''; document.getElementById('splash').classList.remove('gone'); const L = []; for (let i = 0; i < 40; i++) { OUVERTURE.lance(true); L.push(OUVERTURE.ecran()); } return L; }); log(L.every(id => DIX.includes(id)), 'les mêmes animations sur téléphone couché', [...new Set(L)]); log(!l.errors.length, 'aucune erreur', l.errors);
    } finally { await browser.close(); } },
  async log => {   // 5. un visiteur, puis il se connecte : un autre écran pendant que ses données arrivent
    const { page, browser, log: l } = await arrive({ ...TEL, motion: true }, false); try {
      await page.goto(ORIGIN + '/index.html'); await fini(page); const a = await page.evaluate(() => [location.hash, S.auth, document.getElementById('sp-tip').textContent]); log(a[0] === '#/bienvenue' && !a[1], 'visiteur : l\'écran s\'ouvre sur la présentation', a);
      await page.evaluate(() => { window.__E = []; new MutationObserver(() => { const s = document.getElementById('splash'); if (s.dataset.ecran) __E.push(s.dataset.ecran + '/' + document.getElementById('sp-msg').textContent); }).observe(document.getElementById('splash'), { attributes: true }); window.__mock.signIn('a01@test.ci'); });
      await page.waitForFunction(() => document.body.classList.contains('has-profile')); await fini(page); const b = await page.evaluate(() => [location.hash, __E[0] || '']); log(b[0] === '#/accueil' && !!b[1], 'il se connecte : un nouvel écran, puis l\'accueil', b); log(net(await reste(page)), 'rien ne reste derrière', await reste(page)); log(!l.errors.length, 'aucune erreur', l.errors);
    } finally { await browser.close(); } },
  async log => {   // 6a. un dessin qui plante au départ, puis au moment de s'ouvrir
    const { page, browser } = await arrive({ ...ORDI, motion: true }); try {
      await page.addInitScript(() => { window.COOPO_ECRAN = 'mondes'; const f = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (...a) { if (!window.__casse) throw new Error('pas de dessin'); return f.apply(this, a); }; });
      await page.reload({ waitUntil: 'commit' }); await page.waitForSelector('#sp-msg'); const v = await page.evaluate(() => [document.getElementById('splash').dataset.ecran || '', getComputedStyle(document.querySelector('.sp-logo')).display]); log(!v[0] && v[1] !== 'none', 'le dessin plante : le logo fixe prend sa place', v); await fini(page); log((await reste(page)).page === 1, 'et le site s\'ouvre');
      await page.evaluate(() => { window.__casse = true; window.COOPO_ECRAN = 'escouade'; splashShow(); Element.prototype.getAnimations = () => { throw new Error('trop vieux'); }; }); await fini(page); const r = await page.evaluate(() => [document.documentElement.classList.contains('splash-on'), document.getElementById('sp-ecran').children.length]); log(!r[0] && !r[1], 'il plante en s\'ouvrant : la page s\'ouvre quand même', r);
    } finally { await browser.close(); } },
  async log => {   // 6b. le fichier n'arrive pas
    const { page, browser, context } = await arrive(TEL); try { await context.route('**/js/ouverture.js*', r => r.fulfill({ status: 404, body: '' })); await page.reload(); await fini(page); const r = await page.evaluate(() => [typeof window.OUVERTURE, location.hash, document.getElementById('app').children.length]); log(r[0] === 'undefined' && r[1] === '#/accueil' && r[2] > 0, 'sans js/ouverture.js, le site s\'ouvre', r); } finally { await browser.close(); } },
  async log => {   // 6c. personne ne regarde : on ne fait pas attendre
    const { page, browser } = await arrive({ ...TEL, motion: true }); try { await page.addInitScript(() => { window.COOPO_ECRAN = 'spirale'; Object.defineProperty(document, 'hidden', { get: () => true }); }); await page.reload(); const t = await page.evaluate(async () => { const t0 = performance.now(); while (!document.getElementById('splash').classList.contains('gone') && performance.now() - t0 < 6000) await new Promise(z => setTimeout(z, 20)); return performance.now() - t0; }); log(t < 3000 && net(await reste(page)), 'page cachée : l\'écran s\'enlève sans jouer sa fin', t); } finally { await browser.close(); } },
  async log => {   // 6d. le site ne démarre pas : l'écran se retire, et le message de secours est derrière (v80 : tout de suite ; avant, au bout de 12 secondes, sur une page vide). La suite est dans tests/pannes.js.
    const { page, browser, context } = await arrive({ ...TEL, motion: true }, false); try { await context.route('**/js/base.js*', r => r.fulfill({ status: 404, body: '' })); const t0 = Date.now(); await page.goto(ORIGIN + '/index.html', { waitUntil: 'commit' }); await fini(page); const t = Date.now() - t0, m = await page.evaluate(() => (document.getElementById('panne') || {}).innerText || ''); log(t < 8000 && /n'a pas pu s'ouvrir/.test(m) && net(await reste(page)), 'le site ne démarre pas : l\'écran se retire sur le message de secours', [t, m]); } finally { await browser.close(); } },
];
(async () => {
  const T = parties.map(() => []); let i = 0;
  await Promise.all(Array.from({ length: 4 }, async () => { while (i < parties.length) { const n = i++; try { await parties[n]((...a) => T[n].push(a)); } catch (e) { T[n].push([false, 'partie ' + (n + 1) + ' interrompue', String(e.message).slice(0, 300)]); } } }));
  T.flat().forEach(a => ok(...a)); console.log(bad ? bad + ' échec(s)' : 'tout est bon'); process.exit(bad ? 1 : 0);
})();
