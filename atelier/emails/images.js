// node images.js — fabrique toutes les images du ticket envoyé par e-mail, dans emails/v1/ (voir LISEZ-MOI.md).
// Les e-mails ne lisent ni le SVG, ni le WebP partout, ni les animations du site : tout devient de petits PNG et JPG.
const path = require('path'), fs = require('fs'), { launch, seed, open, mkSeed } = require('../../tests/lib');
const RACINE = path.join(__dirname, '../..'), DOSSIER = path.join(RACINE, 'emails', 'v1');
const PLAQUES = ['rubis', 'saphir', 'emeraude', 'onyx', 'aurore', 'lagune', 'pixel', 'holo', 'koi', 'nuages', 'galaxie', 'foudre'];
// Les thèmes : le cadrage de leur décor (le sujet à droite, le nom à gauche), la couleur du voile sous le nom, et la largeur que prend ce nom.
// coin : le morceau du paysage à montrer [gauche, haut, largeur], en points de l'image pour ordinateur (1920 × 960). vue : pour Soft, qui a encore son dessin (voir WORLD_VIEW dans js/themes.js).
const THEMES = { samurai: { fond: '#33060C', nom: 122, coin: [430, 40, 1180] }, soft: { fond: '#4A0F2C', nom: 60, vue: { f: [600, 300], t: [.5, .5], zoomw: 1 } }, lofi: { fond: '#073763', nom: 66, coin: [420, 70, 1500] },
  esth: { fond: '#36198A', nom: 142, coin: [400, 70, 1180] }, ocean: { fond: '#04283F', nom: 76, coin: [760, 0, 1160] } };
const lisible = (nom, v) => { if (v.note < 4.5) throw new Error(nom + ' : le texte ne se lit pas assez bien (contraste ' + v.note + ', il faut 4,5)'); };
const ecrit = (nom, donnees) => { fs.writeFileSync(path.join(DOSSIER, nom), donnees); console.log(nom.padEnd(20), (donnees.length / 1024).toFixed(1) + ' Ko'); };
const b64 = f => 'data:image/' + path.extname(f).slice(1) + ';base64,' + fs.readFileSync(f).toString('base64');

// Dans le navigateur : pose un voile de couleur à gauche de l'image, juste assez fort pour que le texte se lise (contraste d'au moins 4,5), puis en fait un JPG.
// cases : la taille de la bande sur un téléphone et sur un ordinateur ; texte : où est le texte dans la bande [gauche, haut, largeur, hauteur].
const VOILE = async ({ src, larg, haut, fond, encre, cases, texte, q, fin, mini = 0 }) => {
  const i = new Image(); i.src = src; await i.decode(); const c = document.createElement('canvas'); c.width = larg; c.height = haut; const g = c.getContext('2d', { willReadFrequently: true });
  const rvb = h => [1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16)), lum = ([r, v, b]) => { const f = x => (x /= 255) <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; return .2126 * f(r) + .7152 * f(v) + .0722 * f(b); }, E = lum(rvb(encre));
  const pose = a => { g.fillStyle = fond; g.fillRect(0, 0, larg, haut); g.imageSmoothingQuality = 'high'; const k = Math.max(larg / i.naturalWidth, haut / i.naturalHeight); g.drawImage(i, (larg - i.naturalWidth * k) / 2, (haut - i.naturalHeight * k) / 2, i.naturalWidth * k, i.naturalHeight * k);
    if (a) { const d = g.createLinearGradient(0, 0, larg, 0), t = x => { g.globalAlpha = 1; return fond + Math.round(255 * Math.min(.97, x)).toString(16).padStart(2, '0'); }; d.addColorStop(0, t(a)); d.addColorStop(fin * .55, t(a)); d.addColorStop(fin * .8, t(a * .62)); d.addColorStop(fin, fond + '00'); g.fillStyle = d; g.fillRect(0, 0, larg, haut); } };
  // le contraste que gardent 97 % des points sous le texte, dans la moins bonne des deux tailles
  const note = () => Math.min(...cases.map(([L, H]) => { const k = Math.max(L / larg, H / haut), x0 = larg * k - L, y0 = (haut * k - H) / 2, [x, y, l, h] = texte, d = g.getImageData(Math.round((x0 + x) / k), Math.round((y0 + y) / k), Math.round(l / k), Math.round(h / k)).data, n = []; for (let p = 0; p < d.length; p += 8) { const u = lum([d[p], d[p + 1], d[p + 2]]); n.push((Math.max(u, E) + .05) / (Math.min(u, E) + .05)); } n.sort((a, b) => a - b); return n[Math.floor(n.length * .03)]; }));
  let a = mini; for (; a <= .96; a += .04) { pose(a); if (note() >= 4.6) break; } return { a: +a.toFixed(2), note: +note().toFixed(1), jpg: c.toDataURL('image/jpeg', q) }; };

(async () => {
  fs.mkdirSync(DOSSIER, { recursive: true });
  const r = await launch({ width: 896, height: 300, motion: true, dsf: 1 }), { page } = r, sd = mkSeed(); sd.db['purchases/a01'] = { pack: true };
  const net = await r.browser.newPage({ viewport: { width: 700, height: 300 } }); await net.setContent('<body></body>');
  // 1. les petits dessins
  for (const [nom, [dessin, e]] of Object.entries(require('./dessins'))) { const p = await r.browser.newPage({ viewport: { width: 700, height: 300 }, deviceScaleFactor: e }), [, l, h] = dessin.match(/width="([\d.]+)" height="([\d.]+)"/);
    await p.setContent(`<!doctype html><style>*{margin:0}svg{display:block}</style>${dessin}`); ecrit(nom + '.png', await p.screenshot({ clip: { x: 0, y: 0, width: +l, height: +h }, omitBackground: true })); await p.close(); }
  await seed(page, sd.db, sd.users); await open(page, '', 300); await page.evaluate(() => __mock.signIn('a01@test.ci'));
  await page.waitForFunction(() => document.body.classList.contains('has-profile') && !document.documentElement.classList.contains('splash-on'), null, { timeout: 15000 });
  // 2. les plaques : l'image du site (Pixel est dessinée par la feuille de style : on la photographie), et un voile sous le pseudo
  const brutes = {}, couleurs = {};
  for (const id of PLAQUES) {
    const c = await page.evaluate(id => { document.getElementById('t-plq')?.remove(); const d = document.createElement('div'); d.id = 't-plq'; d.className = 'plq-on pq-' + id + (PLATES[id].im ? ' plq-im' : ''); d.style.cssText = 'position:fixed;left:0;top:0;width:896px;height:168px;z-index:2147483647;--plq-r:0px;--plq-x:0px;--plq-y:0px'; d.innerHTML = '<i class="plq"><i></i></i>'; document.body.appendChild(d); const s = getComputedStyle(d); return { teinte: s.getPropertyValue('--pa').trim(), encre: s.getPropertyValue('--ptx').trim().replace(/^#(.)(.)(.)$/, '#$1$1$2$2$3$3') || '#FFFFFF', nom: PLATES[id].label }; }, id);
    couleurs[id] = c; const f = path.join(RACINE, 'plaques', id + '.webp');
    if (fs.existsSync(f)) brutes[id] = b64(f); else { await page.addStyleTag({ content: '#t-plq>.plq::before,#t-plq>.plq::after{display:none!important}' }); await page.waitForTimeout(300); brutes[id] = 'data:image/png;base64,' + (await page.screenshot({ clip: { x: 0, y: 0, width: 896, height: 168 } })).toString('base64'); }
    const v = await net.evaluate(VOILE, { src: brutes[id], larg: 896, haut: 168, fond: c.teinte, encre: c.encre, cases: [[318, 76], [488, 76]], texte: [75, 14, 112, 48], q: .82, fin: .8 });
    lisible(id, v); ecrit(id + '.jpg', Buffer.from(v.jpg.split(',')[1], 'base64')); console.log('   ' + c.nom, 'fond', c.teinte, 'texte', c.encre, 'voile', v.a, 'contraste', v.note); }
  // 3. les thèmes : leur vrai décor, pris dans la page
  await page.evaluate(() => document.getElementById('t-plq').remove());
  await page.addStyleTag({ content: 'body *{visibility:hidden!important} #world,#world *,#koi,#koi *,#world-top,#world-top *{visibility:visible!important} #world .w-cam,#world-top .w-cam{-webkit-mask-image:none!important;mask-image:none!important;height:100%!important;inset:0!important} #world .w-cam::after,#world .w-cam::before,body::before,body::after,#world::before,#world::after{display:none!important}' });
  const decors = {};
  for (const [t, d] of Object.entries(THEMES)) { await page.evaluate(([t, d]) => { if (d.vue) WORLD_VIEW[t] = d.vue; applySkin(t, true); frameWorld(); const [x, y, l] = d.coin || [0, 0, 1920], k = 896 / l; let s = document.getElementById('t-coin'); if (!s) { s = document.createElement('style'); s.id = 't-coin'; document.head.appendChild(s); } s.textContent = `html{ --py-h:${960 * k}px !important; --sc-y:${-y * k}px !important; } .py{ left:${-x * k}px !important; margin-left:0 !important; }`; }, [t, d]); await page.waitForTimeout(t === 'ocean' ? 2600 : 900);
    decors[t] = 'data:image/png;base64,' + (await page.screenshot()).toString('base64');
    const v = await net.evaluate(VOILE, { src: decors[t], larg: 896, haut: 300, fond: d.fond, encre: '#FFFFFF', cases: [[318, 132], [488, 132]], texte: [18, 62, d.nom, 58], q: .8, fin: .5 + d.nom / 500, mini: d.mini || 0 }); lisible(t, v); ecrit('theme-' + t + '.jpg', Buffer.from(v.jpg.split(',')[1], 'base64')); console.log('   fond', d.fond, 'voile', v.a, 'contraste', v.note); }
  // 4. les deux packs : dix plaques rangées comme dans un inventaire, et les cinq décors côte à côte
  const photo = async (nom, l, h, html) => { const p = await r.browser.newPage({ viewport: { width: l, height: h } }); await p.setContent(`<!doctype html><style>*{margin:0;box-sizing:border-box}body{width:${l}px;height:${h}px;overflow:hidden;background:#0B0B0E}</style>${html}`); await p.waitForTimeout(250); ecrit(nom, await p.screenshot({ type: 'jpeg', quality: 80 })); await p.close(); };
  await photo('plaques.jpg', 896, 464, `<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:14px;height:464px">${PLAQUES.filter(x => !['galaxie', 'foudre'].includes(x)).map(id => `<div style="border-radius:18px;background:url(${brutes[id]}) right center/cover"></div>`).join('')}</div>`);
  const T = Object.keys(THEMES), P = { samurai: 78, soft: 60, lofi: 74, esth: 80, ocean: 70 }, L = 896, l = L / T.length, k = 26;   // k : la pente des coupes ; P : la partie du décor qu'on voit, en % de sa largeur
  await photo('themes.jpg', L, 300, T.map((t, i) => { const a = i ? i * l - k : 0, b = i < T.length - 1 ? (i + 1) * l + k + 3 : L; return `<div style="position:absolute;left:${a}px;top:0;width:${b - a}px;height:300px;background:url(${decors[t]}) ${P[t]}% 50%/auto 300px;clip-path:polygon(${i ? 2 * k : 0}px 0,100% 0,${i < T.length - 1 ? `calc(100% - ${2 * k - 3}px)` : '100%'} 100%,0 100%)"></div>`; }).join(''));
  if (r.log.errors.length) console.log('erreurs de la page :', r.log.errors.slice(0, 3)); await r.browser.close();
})().catch(e => { console.error(e); process.exit(1); });
