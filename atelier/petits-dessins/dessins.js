/* Les deux petits dessins de Coopô : le soleil d'Horizon et l'aile des jours d'affilée.
   node atelier/petits-dessins/dessins.js : les refait, et les pose dans le bloc « coopo-profil » d'index.html (--soleil et --aile).
   Tout est à plat : ni dégradé, ni lueur, ni flou. */
const fs = require('fs'), path = require('path'), PAGE = path.join(__dirname, '..', '..', 'index.html');
const R = Math.PI / 180, n = x => (Math.round(x * 100) / 100).toString(), pt = p => n(p[0]) + ' ' + n(p[1]), trace = P => `M${P.map(pt).join('L')}z`;
const sur = (c, a, r) => [c + r * Math.cos(a * R), c + r * Math.sin(a * R)];   // le point d'un cercle de centre c, à l'angle a
const facette = (d, c) => `<path d="${d}" fill="${c}" stroke="${c}" stroke-width=".3" stroke-linejoin="round"/>`;   // le petit trait bouche le jour entre deux facettes
const image = (cadre, d) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${cadre}">${d}</svg>`;

/* ---- Le soleil (« Les rayons », choisi par Aki le 30 décembre 2026) : huit rayons à deux pans, une couronne de huit facettes, une tablette ---- */
function soleil() {
  const O = ['#B84503', '#D45707', '#EE6C0E', '#FF8A2B', '#FFA64D', '#FFC180', '#FFE0BD'], REFLET = '#FFCB94', LUMIERE = -125, c = 24;   // les oranges, du plus sombre au plus clair ; la lumière vient d'en haut à gauche
  const rvb = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)), mele = (a, b, k) => '#' + rvb(a).map((v, i) => Math.round(v + (rvb(b)[i] - v) * k).toString(16).padStart(2, '0')).join('');
  const ton = a => { const t = .2 + (Math.cos((a - LUMIERE) * R) + 1) / 2 * 4.8, i = Math.min(O.length - 2, Math.floor(t)); return mele(O[i], O[i + 1], t - i); };
  const rayon = a => { const pointe = sur(c, a, 23.4), pied = sur(c, a, 15), d = [-Math.sin(a * R) * 4, Math.cos(a * R) * 4]; return facette(trace([pointe, [pied[0] + d[0], pied[1] + d[1]], pied]), O[1]) + facette(trace([pointe, pied, [pied[0] - d[0], pied[1] - d[1]]]), O[4]); };
  const pan = i => { const a = 22.5 + i * 45, b = a + 45; return facette(`M${pt(sur(c, a, 7.2))}L${pt(sur(c, a, 12))}A12 12 0 0 1 ${pt(sur(c, b, 12))}L${pt(sur(c, b, 7.2))}z`, ton(a + 22.5)); };
  const T = [...Array(8)].map((_, i) => sur(c, 22.5 + i * 45, 7.2)), reflet = (h, b) => `<path d="${trace([[12, 24 + h + 5.04], [36, 24 + h - 5.04], [36, 24 + b - 5.04], [12, 24 + b + 5.04]])}" fill="${REFLET}"/>`;
  const huit = f => [...Array(8)].map((_, i) => f(i)).join('');
  return image('0 0 48 48', huit(i => rayon(i * 45)) + huit(pan) + facette(trace(T), O[6]) + `<clipPath id="t"><path d="${trace(T)}"/></clipPath><g clip-path="url(#t)">${reflet(-4.4, -.6)}${reflet(1.3, 2.6)}</g>`);
}

/* ---- L'aile (la toute première esquisse, choisie par Aki le 30 décembre 2026) : une épaule claire et trois rangs de plumes ---- */
function aile() {
  return image('3.4 1 43.2 43.2', [
    ['#CBE9FF', [[6, 40], [4.6, 27], [10.4, 15.6], [22.4, 8.4], [45.4, 5.2], [17, 16.8], [11.4, 25.4], [11.6, 33]]],
    ['#8FD0FF', [[45.4, 5.2], [37.6, 18.6], [24, 21.6], [11.4, 25.4], [17, 16.8]]],
    ['#4FAEF5', [[40.6, 18], [32.2, 29.4], [19.4, 30.6], [11.6, 33], [11.4, 25.4], [24, 21.6], [37.6, 18.6]]],
    ['#1F7FD1', [[34.4, 29.2], [24.4, 38.6], [6, 40], [11.6, 33], [19.4, 30.6], [32.2, 29.4]]],
  ].map(([c, P]) => facette(trace(P), c)).join(''));
}

/* ---- Plus court : les facettes d'une même couleur ne font qu'un tracé ; puis dans une adresse, pour les styles ---- */
function court(svg) { const re = /<path d="([^"]+)" fill="(#\w+)" stroke="\2" stroke-width="\.3" stroke-linejoin="round"\/>/g; let out = '', i = 0, m, G = [];
  const vide = () => { out += G.map(([c, d]) => `<path d="${d}" fill="${c}" stroke="${c}"/>`).join(''); G = []; };
  while ((m = re.exec(svg))) { if (m.index > i) { vide(); out += svg.slice(i, m.index); } const g = G.find(x => x[0] === m[2]); g ? g[1] += m[1] : G.push([m[2], m[1]]); i = re.lastIndex; }
  vide(); return (out + svg.slice(i)).replace(/<svg ([^>]+)>/, '<svg $1><g stroke-width=".3" stroke-linejoin="round">').replace('</svg>', '</g></svg>'); }
const adresse = svg => `url("data:image/svg+xml,${svg.replace(/"/g, "'").replace(/[#<>%]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase())}")`;

const ligne = `html.nv{ --soleil:${adresse(court(soleil()))}; --aile:${adresse(court(aile()))}; }`;
module.exports = { soleil, aile, ligne };
if (require.main === module) { const page = fs.readFileSync(PAGE, 'utf8'), re = /html\.nv\{ --soleil:url\("[^"]*"\); --aile:url\("[^"]*"\); \}/g, k = (page.match(re) || []).length; if (k !== 1) throw new Error(`les deux dessins sont ${k} fois dans index.html, au lieu d'une`);
  const neuf = page.replace(re, () => ligne); if (neuf !== page) fs.writeFileSync(PAGE, neuf); console.log(neuf === page ? 'rien à changer' : 'index.html refait', '·', ligne.length, 'caractères'); }
