// Les images de la page de téléchargement (pc/im/). node images.js <dossier des originaux> ; ou node images.js clin : seulement le logo qui fait un clin d'œil
// Les originaux (captures de l'appli, photos de profil inventées, morceaux de thèmes) ne sont pas dans le dépôt : ils sont sur le PC d'Aki, dans « Coopo/Launcher PC (essais)/page/ ».
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '../../..'), O = path.join(R, 'pc/im'), S = process.argv[2];
const { chromium } = require(path.join(R, 'tests/node_modules/playwright'));
const type = f => ({ png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp' })[f.split('.').pop()];
// [original, nom, largeur, qualité]
const IMAGES = [['jeux.png', 'fenetre', 2002, .84], ['jeux.png', 'fenetre-m', 1120, .84], ['appel.png', 'appel', 1462, .86], ['tel.png', 'tel', 624, .84],
  ['ninja.jpg', 'ninja', 480, .84], ['robot.jpg', 'robot', 320, .82], ['chat.jpg', 'chat', 320, .82], ['renard.jpg', 'renard', 160, .84],
  ['t-samurai.webp', 't-samurai', 504, .84], ['t-lofi.webp', 't-lofi', 504, .84], ['t-ocean.webp', 't-lotus', 504, .84], ['t-esth.webp', 't-esthetique', 504, .84]];
// Le même décor que dans l'appli (pc/jeux/), cadré debout : [x, y, largeur, hauteur]
const JEUX = { fortnite: [725, 20, 520, 650], valorant: [705, 120, 560, 700], minecraft: [705, 100, 560, 700], rocket: [606, 70, 640, 800], lol: [705, 60, 560, 700], gta: [690, 140, 600, 750], roblox: [655, 75, 660, 825] };
// Les yeux et la bouche du logo sont des trous (un masque). Safari leur fait des bords en dents de scie : pour lui seulement, on les peint de la couleur du fond (styles .peint et .masque de page.html). Ailleurs, le masque est plus net.
const peint = s => { const m = s.match(/<defs><mask[^>]*><rect[^>]*\/>(<g fill="#000">[\s\S]*?)<\/mask><\/defs><g mask="([^"]*)" ?>(<path[^>]*\/>)<\/g>/); if (!m) throw Error('le dessin a changé dans js/ouverture.js'); return s.replace(m[0], m[0].replace(/<g mask="/, '<g class="masque" mask="') + m[1].replace('<g fill="#000">', '<g class="peint" fill="var(--vif)">').replace(/#000/g, 'var(--vif)')); };
(async () => {
  fs.mkdirSync(O, { recursive: true }); const tout = S !== 'clin';
  if (tout) for (const [k, v] of Object.entries(JEUX)) fs.writeFileSync(path.join(O, k + '.svg'), fs.readFileSync(path.join(R, 'pc/jeux', k + '.svg'), 'utf8').replace(/viewBox="[^"]*"/, `viewBox="${v.join(' ')}"`));
  const b = await chromium.launch(), p = await b.newPage();
  if (tout) for (const [f, nom, l, q] of IMAGES) { const s = `data:${type(f)};base64,` + fs.readFileSync(path.join(S, f)).toString('base64');
    const [u, h] = await p.evaluate(async ([s, l, q]) => { const i = new Image(); i.src = s; await i.decode(); let c = i, w = i.naturalWidth, h = i.naturalHeight; const H = Math.round(h * l / w); const pas = (W, K) => { const d = document.createElement('canvas'); d.width = W; d.height = K; const x = d.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, W, K); c = d; w = W; h = K; }; while (w > 2 * l) pas(Math.round(w / 2), Math.round(h / 2)); pas(l, H); return [c.toDataURL('image/webp', q), H]; }, [s, l, q]);
    fs.writeFileSync(path.join(O, nom + '.webp'), Buffer.from(u.split(',')[1], 'base64')); console.log(nom, l + 'x' + h, Math.round(fs.statSync(path.join(O, nom + '.webp')).size / 1024) + ' Ko'); }
  // Le logo qui fait un clin d'œil : « Coucou », pris tel quel dans js/ouverture.js, joué une fois à la fois
  const o = fs.readFileSync(path.join(R, 'js/ouverture.js'), 'utf8'), prend = (a, z) => { const i = o.indexOf(a); if (i < 0) throw Error(a); return o.slice(i, o.indexOf(z, i)); };
  const clin = await p.evaluate(c => { const f = document.createElement('script'); f.textContent = c + ';window.__c=animationLogo("coucou",false);'; document.head.append(f); return window.__c; }, prend('const LOGO', 'const COEUR') + prend('function animationLogo', "/* ================= C'est parti"));
  await b.close(); const fini = peint(clin); fs.writeFileSync(process.argv[3] || path.join(__dirname, 'clin.html'), fini); console.log('clin', fini.length, 'signes');
})();
