// v22 — le code est dans js/ : index.html et sw.js doivent parler des mêmes fichiers, dans le même ordre, avec la même version
const fs = require('fs'), path = require('path');
const REPO = process.env.REPO || path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(REPO, 'index.html'), 'utf8'), sw = fs.readFileSync(path.join(REPO, 'sw.js'), 'utf8');
const out = []; const ok = (n, c, x) => out.push((c ? 'OK   ' : 'ÉCHEC') + ' ' + n + (x !== undefined ? ' → ' + JSON.stringify(x) : ''));
const tags = [...html.matchAll(/<script src="js\/([a-z-]+)\.js\?v=(\d+)"><\/script>/g)].map(m => ({ n: m[1], v: +m[2] }));
const V = +(sw.match(/const V = (\d+);/) || [])[1];
const JS = JSON.parse((sw.match(/const JS = (\[[^\]]*\]);/) || [, '[]'])[1].replace(/'/g, '"'));
const files = fs.readdirSync(path.join(REPO, 'js')).filter(f => f.endsWith('.js')).map(f => f.slice(0, -3));
ok('index.html charge les fichiers de js/', tags.length >= 10, tags.length);
ok('une seule version partout (index.html et sw.js)', tags.every(t => t.v === V) && V > 0, { V, html: [...new Set(tags.map(t => t.v))] });
ok('sw.js garde les mêmes fichiers, dans le même ordre', JSON.stringify(tags.map(t => t.n)) === JSON.stringify(JS), { html: tags.map(t => t.n), sw: JS });
ok('chaque fichier existe, et aucun fichier de js/ n\'est oublié', tags.every(t => files.includes(t.n)) && files.every(f => tags.some(t => t.n === f)), { manquants: tags.filter(t => !files.includes(t.n)).map(t => t.n), oublies: files.filter(f => !tags.some(t => t.n === f)) });
// v75 — les mêmes fichiers sont annoncés avant l'écran d'ouverture, sinon Chrome les demande un par un
const annonces = [...html.matchAll(/<link rel="preload" as="script" href="js\/([a-z-]+)\.js\?v=(\d+)">/g)].map(m => ({ n: m[1], v: +m[2] }));
ok('chaque fichier du code est annoncé, avec la même version et dans le même ordre', JSON.stringify(annonces) === JSON.stringify(tags), { annonces: annonces.length, scripts: tags.length });
ok('ils sont annoncés avant l\'écran d\'ouverture', html.lastIndexOf('<link rel="preload" as="script" href="js/') < html.indexOf('<div id="splash"'));
// v75 — les plaques en images : chaque plaque « im:true » a ses deux fichiers et ses styles, et rien ne traîne dans plaques/
const bout = fs.readFileSync(path.join(REPO, 'js', 'boutique.js'), 'utf8'), im = [...bout.matchAll(/\b(\w+):\{label:'[^']+',cat:'\w+',im:true/g)].map(m => m[1]), dossier = fs.readdirSync(path.join(REPO, 'plaques')).sort();
ok('chaque plaque en image a son image, son animation et sa couleur', im.length > 0 && im.every(k => new RegExp(`\\.pq-${k}\\{ --pa:#[0-9A-F]{6};[^}]*--art:url\\(plaques/${k}\\.webp\\?v=\\d+\\); --anim:url\\(plaques/${k}\\.avif\\?v=\\d+\\); \\}`).test(html)), im);
ok('plaques/ contient ces fichiers, et rien d\'autre', JSON.stringify(dossier) === JSON.stringify(im.flatMap(k => [k + '.avif', k + '.webp']).sort()), dossier);
const plates = [...bout.slice(bout.indexOf('const PLATES = {'), bout.indexOf('const PLATE_PRIX')).matchAll(/\b(\w+):\{label:/g)].map(m => m[1]);
ok('chaque plaque a un dessin', plates.length === 30 && plates.every(k => html.includes('.pq-' + k + '{')), plates.filter(k => !html.includes('.pq-' + k + '{')));
ok('sw.js garde les images des plaques d\'une version à l\'autre', /k !== CACHE && k !== PLAQUES/.test(sw) && /const PLAQUES = 'coopo-plaques-\d+';/.test(sw));
ok('le nom du cache suit la version', /const CACHE = 'coopo-v' \+ V;/.test(sw));
ok('plus de gros script dans index.html', !/<script>\s*\/\* =+\s*\n\s*1\. CONFIGURATION/.test(html));
const manifeste = JSON.parse(fs.readFileSync(path.join(REPO, 'manifest.webmanifest'), 'utf8'));
const icones = [...manifeste.icons, ...manifeste.shortcuts.flatMap(r => r.icons), {src:'icons/v4/apple-touch-icon.png',sizes:'180x180'}];
ok('icônes du logo à 30° disponibles et de la taille annoncée', icones.every(({src,sizes}) => {
  const f = fs.readFileSync(path.join(REPO,src));
  return src.startsWith('icons/v4/') && f.readUInt32BE(16)+'x'+f.readUInt32BE(20) === sizes;
}));
ok('nouvelle icône sur iOS et dans le cache', html.includes('href="icons/v4/apple-touch-icon.png"') && sw.includes('./icons/v4/'));
ok('même logo dans le menu et le fichier SVG', Buffer.from(html.match(/var LOGO_MASK='data:image\/svg\+xml;base64,([^']+)'/)[1],'base64').toString().trim() === fs.readFileSync(path.join(REPO,'icons/v4/logo.svg'),'utf8').trim());
console.log(out.join('\n'));
const ko = out.filter(l => l.startsWith('ÉCHEC')).length; console.log(ko ? ko + ' échec(s)' : 'tout est bon');
