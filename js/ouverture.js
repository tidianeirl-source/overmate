/* Coopô — l'écran d'ouverture.
   À chaque ouverture, un écran est tiré au hasard parmi dix sur téléphone ou huit sur ordinateur, jamais un des trois derniers vus (demande d'Aki du 27 décembre 2026) :
   l'escouade, l'accent, le portail, la console, les mondes, le tunnel, le largage, le circuit.
   Un écran = { id, pastille, va(W,H), monter(racine, s) }. « pastille » : son texte est posé dans un cadre plein (dessin sur toile) ;
   « va » dit s'il tient dans une taille d'écran ; « monter » dessine tout et rend :
     etape(n)       le chargement avance (1 : le site est là, 2 : le compte est connu, 3 : les matchs arrivent) ;
     sortir(fini)   tout est prêt : l'écran laisse la place à la page (s.ouvre()), puis appelle fini ;
     quitter()      ce qu'il faut ranger.
   s = la scène : sa taille (W, H, tel), son heure (t), ses minuteries (dans), ses animations (anime, animeAppli), sa toile (toile).
   Ce fichier est chargé juste après #splash, avant tout le reste, et ne dépend d'aucun autre. S'il manque ou s'il plante, le logo fixe reste affiché et le site s'ouvre quand même.
   js/connexion.js décide quand l'écran arrive et quand il part (splashShow, splashSync, splashHide). Les styles sont sous « Écran d'ouverture » dans index.html. */
(function(){
'use strict';
const ECRANS = [];
const splash = document.getElementById('splash'), racine = document.getElementById('sp-ecran'), html = document.documentElement;
if (!splash || !racine) return;

/* ================= Le logo « L'étincelle » et les lettres du nom ================= */
const LOGO = 'M 218.7417 19.1943 C 203.5353 13.5325, 185.6913 15.2392, 173.6353 23.5207 C 167.5507 27.8597, 163.1614 33.0621, 151.8856 49.9924 C 135.9535 73.5875, 134.6741 74.0035, 102.4917 64.5451 C 77.4312 57.3511, 70.4887 56.576, 56.632 59.7764 C 23.0082 67.6146, 1.117 109.1312, 15.8497 137.6134 C 21.7894 149.1256, 30.2827 155.4149, 56.3376 167.6864 C 78.0356 177.9043, 78.7212 179.9168, 69.4138 208.8377 C 62.2207 230.8965, 61.1296 236.3864, 61.9525 246.5611 C 65.1407 288.2389, 123.7862 304.662, 154.3929 272.4497 C 156.7857 269.9052, 163.0651 260.8289, 168.7115 251.849 C 184.8642 226.0718, 186.1936 225.5692, 213.1155 235.3391 C 239.7776 244.959, 248.046 246.0377, 262.6625 242.1212 C 294.5409 233.5062, 313.4107 190.8226, 296.6682 165.2215 C 290.841 156.3146, 284.1896 151.4351, 263.0282 140.4878 C 233.2529 125.26, 233.4493 125.7198, 246.1817 96.4668 C 253.9764 78.5659, 255.981 71.2939, 255.5874 62.1755 C 254.6772 43.7521, 240.6469 27.4534, 218.7417 19.1943 Z';
const ETOILE = 'M 183.1581 102.2267 C 181.8885 103.2258, 178.1163 106.3595, 174.7172 109.2468 C 154.9462 125.8912, 141.3628 129.0185, 116.4219 122.8172 C 108.7401 120.9225, 106.8679 120.7653, 105.7081 122.1742 C 104.6349 123.633, 105.2875 124.7026, 111.7683 131.6775 C 129.8154 151.2191, 133.0998 162.9303, 128.1003 190.9898 C 125.5304 205.4409, 126.3964 205.9409, 137.6765 196.4032 C 158.5074 178.5231, 169.3856 175.6815, 197.2817 181.1641 C 211.223 184.017, 212.5426 182.9313, 205.2092 175.2333 C 183.7882 152.9355, 179.9878 140.118, 185.7971 111.2559 C 187.7624 101.6519, 186.9304 99.093, 183.1581 102.2267 Z';
const COEUR = [156.7, 151.9], LARGEUR_LOGO = 302.3;          // centre de l'étoile, largeur du dessin
const LETTRES = {
  C: 'M379 -14Q301 -14 239 7Q177 28 133.5 71Q90 114 67.5 176.5Q45 239 45 323Q45 409 68 474Q91 539 134.5 584Q178 629 237 651.5Q296 674 368 674Q425 674 472.5 660Q520 646 555 618.5Q590 591 609.5 552.5Q629 514 630 465L481 424Q481 465 463.5 491Q446 517 419.5 530.5Q393 544 362 544Q337 544 310.5 533.5Q284 523 262 498.5Q240 474 227 434Q214 394 214 334Q214 256 236 208Q258 160 297 137.5Q336 115 383 115Q435 115 463.5 137.5Q492 160 504 194Q516 228 517 263L657 241Q656 187 641 140Q626 93 593.5 58.5Q561 24 508 5Q455 -14 379 -14Z',
  o: 'M305 -14Q225 -14 163.5 17Q102 48 67 110Q32 172 32 265Q32 358 67 419.5Q102 481 164 511.5Q226 542 306 542Q386 542 448 511Q510 480 545 418.5Q580 357 580 264Q580 169 544 107Q508 45 445.5 15.5Q383 -14 305 -14ZM310 103Q346 103 370 119.5Q394 136 406 170Q418 204 418 254Q418 307 405 343.5Q392 380 366.5 399.5Q341 419 301 419Q267 419 242.5 402.5Q218 386 206 352Q194 318 194 267Q194 185 224.5 144Q255 103 310 103Z',
  p: 'M62 -169L62 258L62 528L194 528L196 378L214 376Q223 432 246 469Q269 506 305.5 524Q342 542 389 542Q459 542 509.5 508Q560 474 587 411Q614 348 614 260Q614 182 590.5 120Q567 58 519.5 22Q472 -14 399 -14Q350 -14 316 3.5Q282 21 258.5 55Q235 89 219 140L200 140Q206 113 211 85Q216 57 219.5 31Q223 5 223 -19L223 -169ZM340 113Q373 113 396.5 131Q420 149 433 182Q446 215 446 259Q446 306 432.5 339.5Q419 373 394 391.5Q369 410 336 410Q305 410 283.5 396.5Q262 383 248.5 361.5Q235 340 229 316Q223 292 223 271L223 249Q223 230 228 211Q233 192 243 174.5Q253 157 267 143Q281 129 299.5 121Q318 113 340 113Z',
  accent: 'M136 575L136 692L306 782L475 692L475 575L306 666Z'
};
const logoSvg = (cls = '', trou = '') => `<svg class="${cls}" viewBox="5.6 5 302.3 295.3" aria-hidden="true">${trou ? `<path class="${trou}" d="${ETOILE}"/>` : ''}<path class="e-plein" fill-rule="evenodd" d="${LOGO} ${ETOILE}"/></svg>`;
const motSvg = cls => `<svg class="${cls}" viewBox="45 -782 2948 951" aria-hidden="true"><g transform="scale(1 -1)">${[['C', 0], ['o', 648], ['o', 1223], ['p', 1798], ['o', 2413], ['accent', 2413]].map(([l, x]) => `<path transform="translate(${x})" d="${LETTRES[l]}"/>`).join('')}</g></svg>`;

/* ================= La trousse à dessin ================= */
const TAU = Math.PI * 2, ENCRE = '#141416', CITRON = '#D4FF3F', EQUIPE = ['#D4FF3F', '#FF7A2F', '#35B6FF', '#FF5C93'];
const borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), entre = (a, b, x) => a + (b - a) * x;
const doux = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, freine = x => 1 - Math.pow(1 - x, 3), rebond = x => 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2);
const hasard = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };                  // toujours le même pour le même nombre
const rvb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), melange = (a, b, x) => { const m = rvb(a), n = rvb(b); return `rgb(${m.map((v, i) => Math.round(v + (n[i] - v) * x)).join()})`; };
const rond = (g, x, y, a, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, Math.max(0, a), 0, TAU); g.fill(); };
const ovale = (g, x, y, a, b, c, tourne = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, Math.max(0, a), Math.max(0, b), tourne, 0, TAU); g.fill(); };
const pave = (g, x, y, l, h, c) => { g.fillStyle = c; g.fillRect(x, y, l, h); };
const forme = (g, pts, c) => { g.fillStyle = c; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
const coins = (g, x, y, l, h, a, c) => { a = Math.min(a, l / 2, h / 2); g.fillStyle = c; g.beginPath(); g.moveTo(x + a, y); g.arcTo(x + l, y, x + l, y + h, a); g.arcTo(x + l, y + h, x, y + h, a); g.arcTo(x, y + h, x, y, a); g.arcTo(x, y, x + l, y, a); g.closePath(); g.fill(); };
/* les yeux d'un mate : a = rayon de la boule, clin = 1 quand il cligne */
const regard = (g, a, dx = 0, dy = 0, clin = 0) => { for (const c of [-1, 1]) ovale(g, c * a * .29 + dx * a, -a * .04 + dy * a, a * .115, a * .2 * (1 - .9 * clin), ENCRE); };
/* à partir de quelle taille une forme (posée autour de l'étoile du logo) cache tout l'écran */
const tailleQuiCouvre = (d, W, H, cx, cy, marge = 1.05, tourne = 0) => {
  const t = document.createElement('canvas').getContext('2d'), F = new Path2D(d), bords = []; for (let i = 0; i <= 8; i++) bords.push([W * i / 8, 0], [W * i / 8, H], [0, H * i / 8], [W, H * i / 8]);
  const c = Math.cos(-tourne), n = Math.sin(-tourne); let k = 1; while (k < 400 && !bords.every(([x, y]) => { const u = (x - cx) / k, v = (y - cy) / k; return t.isPointInPath(F, COEUR[0] + u * c - v * n, COEUR[1] + u * n + v * c); })) k *= 1.03; return k * marge;
};
/* un dessin qui ne bouge pas, gardé tout prêt : (l × h) unités, ox/oy = où est le zéro, e = pixels par unité */
const garde = (l, h, ox, oy, e, dessin) => { const c = document.createElement('canvas'); c.width = Math.ceil(l * e); c.height = Math.ceil(h * e); const g = c.getContext('2d'); g.scale(e, e); g.translate(ox, oy); dessin(g); return c; };
/* le contour du logo, coupé en n petits pas égaux (calculé à la main : bien plus rapide que de le demander au navigateur) */
const contour = n => {
  const v = LOGO.match(/-?\d+(?:\.\d+)?/g).map(Number), p = [[v[0], v[1], 0]]; let x0 = v[0], y0 = v[1], l = 0;
  for (let i = 2; i + 5 < v.length; i += 6) { const [a, b, c, d, e, f] = v.slice(i, i + 6); for (let k = 1; k <= 24; k++) { const t = k / 24, u = 1 - t, x = u * u * u * x0 + 3 * u * u * t * a + 3 * u * t * t * c + t * t * t * e, y = u * u * u * y0 + 3 * u * u * t * b + 3 * u * t * t * d + t * t * t * f, z = p[p.length - 1]; l += Math.hypot(x - z[0], y - z[1]); p.push([x, y, l]); } x0 = e; y0 = f; }
  const pts = []; for (let i = 0, j = 0; i < n; i++) { const a = i * l / n; while (p[j + 1][2] < a) j++; const [x1, y1, l1] = p[j], [x2, y2, l2] = p[j + 1], q = l2 > l1 ? (a - l1) / (l2 - l1) : 0; pts.push([entre(x1, x2, q), entre(y1, y2, q)]); } return { L: l, pts };
};

/* ================= La scène ================= */
const el = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const calme = () => html.classList.contains('lite') || !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);   // mode léger ou « réduire les animations » : une image fixe, puis un fondu
const nuit = () => { const m = /^#([0-9a-f]{3,8})$/i.exec(getComputedStyle(html).getPropertyValue('--bg').trim()); if (!m) return html.dataset.skin === 'sombre'; const h = m[1].length < 5 ? [...m[1]].map(x => x + x).join('') : m[1], [r, v, b] = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); return r * .3 + v * .59 + b * .11 < 110; };   // un thème au fond foncé prend la version sombre
/* une seule horloge ; si le téléphone s'arrête un instant (le site se prépare en même temps), l'animation reprend où elle en était au lieu de sauter */
const HORLOGE = {
  avant: 0, id: 0,
  tour(t) { this.id = 0; if (!scene) return; const dt = Math.min(90, Math.max(0, t - this.avant)); this.avant = t; try { scene.avance(dt); } catch (e) { casse(e); return; } if (scene && !this.id) this.id = requestAnimationFrame(x => this.tour(x)); },
  part() { this.avant = performance.now(); if (!this.id) this.id = requestAnimationFrame(x => this.tour(x)); }
};
class Scene {
  constructor(ecran, W, H, mode) { Object.assign(this, { ecran, W, H, k: 1, t: 0, pas: 0, taches: [], chaque: null, n: 0, appli: [], calme: calme(), tel: !(W >= 700 && H >= 520 && W > H), o: { mode } }); }
  monte() { this.debut = performance.now(); this.jeu = this.ecran.monter(racine, this) || {}; this.dans(3500, () => splash.classList.add('attend')); }   // ça dure : une astuce à lire
  etape(n) { if (n <= this.n || this.part) return; this.n = n; if (!this.calme && this.jeu.etape) this.jeu.etape(n); }
  /* la page est prête, derrière l'écran : il s'ouvre dessus */
  sortir(ouvre, fini) { if (this.part) return; this.part = true; this.ouvre = () => { ouvre(); splash.classList.add('tait'); }; html.classList.add('sp-pret'); this.dans(34, () => { if (this.calme || !this.jeu.sortir) { fondu(); return; } this.jeu.sortir(fini); }); }
  chut() { splash.classList.add('chut'); }   // le texte s'efface avant que l'écran s'ouvre
  /* minuterie qui suit l'horloge */
  dans(ms, fn) { this.taches.push({ a: this.t + ms, fn }); }
  avance(dt) {
    this.t += dt; this.pas = dt;
    for (const x of this.taches.filter(x => x.a <= this.t).sort((a, b) => a.a - b.a)) { this.taches.splice(this.taches.indexOf(x), 1); x.fn(); if (scene !== this) return; }
    if (this.chaque) this.chaque(this.t, dt);
  }
  /* animation (transform et opacity seulement : léger, même sur un petit téléphone) */
  anime(cible, images, ms, o = {}) { const { fin, ...reste } = o, a = cible.animate(images, { duration: ms, fill: 'both', easing: 'linear', ...reste }); if (fin) a.onfinish = () => { if (scene === this) fin(); }; return a; }
  /* la même chose pour la page qui est derrière : le panneau, la colonne et le profil bougent ensemble, comme une seule image */
  animeAppli(images, ms, o = {}) {
    for (const e of document.querySelectorAll('body > .frame, #coque, #cq-moi, #dm-side')) { const r = e.getBoundingClientRect(); if (!r.width || !r.height) continue; e.style.transformOrigin = `${this.W / 2 - r.left}px ${this.H / 2 - r.top}px`; this.appli.push([e, e.animate(images, { duration: ms, fill: 'both', ...o })]); }
  }
  /* une toile de dessin à la netteté de l'écran ; net() la prépare avant chaque image.
     Si le téléphone peine, on dessine un peu moins fin plutôt que de saccader. Si ça n'aide pas, ou si ce n'était qu'un mauvais passage, on revient au dessin fin. */
  toile() {
    const c = document.createElement('canvas'); c.className = 'e-toile'; racine.prepend(c); const g = c.getContext('2d'), CRANS = [1, .64, .46]; let q = 0, n = 0, total = 0;
    const f = { cran: 0, base: 0, bas: 0, somme: 0, vif: 0, remonte: false, fige: false };
    const mesure = m => {                                                                    // m : temps moyen d'une image, en ms
      if (!f.cran) { if (m > 23) { f.base = m; f.bas = f.somme = f.vif = 0; f.cran = f.remonte ? 2 : 1; } return; }
      if (m <= 17.4) { if (!f.remonte && ++f.vif >= 6) { f.cran = 0; f.remonte = true; } return; }
      f.vif = 0; if (m <= 23) return; if (f.cran < 2) { f.cran = 2; return; }
      f.somme += m; if (++f.bas === 3 && f.somme / 3 > f.base * .9) { f.cran = 0; f.fige = true; }
    };
    return { c, g, net: () => {
      if (this.pas && !f.fige && this.t > 150) { total += this.pas; if (++n >= 8) { mesure(total / n); n = total = 0; } }
      const v = Math.max(.75, Math.min(2, window.devicePixelRatio || 1) * CRANS[f.cran]); if (Math.abs(v - q) > .001) { q = v; c.width = Math.round(this.W * q); c.height = Math.round(this.H * q); }
      g.setTransform(q, 0, 0, q, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; return q;
    } };
  }
  /* reprend un élément là où sa boucle l'a laissé, puis l'amène doucement ailleurs */
  rejoint(cible, vers, ms, easing = 'ease-out') { const m = getComputedStyle(cible).transform; cible.getAnimations().forEach(a => a.cancel()); return this.anime(cible, [{ transform: m === 'none' ? 'matrix(1,0,0,1,0,0)' : m }, { transform: vers }], ms, { easing }); }
  angle(cible) { const m = new DOMMatrix(getComputedStyle(cible).transform); return Math.atan2(m.b, m.a) * 180 / Math.PI; }
  get finesse() { return Math.min(2, Math.max(1, window.devicePixelRatio || 1)); }   // netteté des dessins au pixel
  arrete() { try { if (this.jeu && this.jeu.quitter) this.jeu.quitter(); } catch (e) {} for (const [e, a] of this.appli) { a.cancel(); e.style.transformOrigin = ''; } this.appli = []; racine.textContent = ''; racine.removeAttribute('style'); }
}

/* ================= Le tirage au sort, l'arrivée et le départ ================= */
const ASTUCES = ['Astuce : active « Je suis dispo maintenant » pour apparaître en tête de liste.', 'Astuce : plus ton profil est complet, plus tes matchs sont précis.', 'Astuce : invite un ami, tu gagnes un thème au choix.', 'Astuce : publie une annonce pour trouver des joueurs ce soir.', 'Bon à savoir : tes contacts ne sont visibles que par tes mates.', 'Astuce : installe Coopô sur ton écran d\'accueil, elle s\'ouvre comme une appli.'];
const VUS = 'coopo_ecrans';   // les trois derniers écrans vus sur cet appareil : ils ne reviennent pas tout de suite
let scene = null, sortie = null, filet = 0, tourne = 0;
function tire(W, H) {
  const choix = pourLargeur(W);
  const force = choix.find(e => e.id === window.COOPO_ECRAN); if (force) return force;   // pour les vérifications
  let vus = []; try { vus = JSON.parse(localStorage.getItem(VUS) || '[]'); } catch (e) {} if (!Array.isArray(vus)) vus = [];
  const bons = choix.filter(e => !e.va || e.va(W, H)), frais = bons.filter(e => !vus.includes(e.id)), l = frais.length ? frais : bons, e = l[Math.floor(Math.random() * l.length)];
  try { localStorage.setItem(VUS, JSON.stringify([e.id, ...vus.filter(x => x !== e.id)].slice(0, 3))); } catch (x) {}
  return e;
}
function lance(connecte, ecran, n) {
  range(); const W = splash.clientWidth, H = splash.clientHeight; if (!W || !H) return;
  if (!ecran) { document.getElementById('sp-tip').textContent = connecte ? ASTUCES[Math.floor(Math.random() * ASTUCES.length)] : 'Trouve des joueurs avec qui jouer ce soir.'; if (connecte) document.getElementById('sp-msg').textContent = 'Connexion à ton compte…'; }
  try {
    const e = ecran || tire(W, H), s = scene = new Scene(e, W, H, nuit() ? 'sombre' : 'clair');
    splash.dataset.mode = s.o.mode; splash.dataset.appareil = s.tel ? 'tel' : 'ordi'; splash.classList.toggle('calme', s.calme); splash.classList.toggle('pastille', !!e.pastille); splash.classList.remove('chut', 'tait', 'fondu', 'attend'); racine.className = 'sp-ecran ec-' + e.id; splash.dataset.ecran = e.id;
    s.monte(); for (let i = 1; i <= (n || 0); i++) s.etape(i); HORLOGE.part();
  } catch (e) { casse(e); }
}
/* plus rien de l'écran : ni dessin, ni horloge, ni style laissé sur la page */
function range() { clearTimeout(filet); if (scene) { const s = scene; scene = null; s.arrete(); } delete splash.dataset.ecran; html.classList.remove('sp-pret'); }
/* un dessin a planté : le logo fixe prend sa place ; si la page était prête, elle s'ouvre tout de suite */
function casse(e) { console.error(e); const s = sortie; range(); if (s) fondu(); }
function fondu() { const s = sortie; if (!s) return; s.ouvre(); splash.classList.add('fondu'); setTimeout(() => { if (sortie === s) s.fini(); }, html.clientWidth < 1000 ? 160 : 320); }
/* ouvre : appelé une fois, quand la page commence à se voir ; fini : appelé une fois, quand l'écran est parti */
function sortir(ouvre, fini) {
  if (sortie) return; let vu = false; const s = sortie = { ouvre: () => { if (!vu) { vu = true; ouvre(); } }, fini: () => { if (sortie !== s) return; sortie = null; s.ouvre(); fini(); range(); } };
  if (!scene) { fondu(); return; }
  if (document.hidden) { s.fini(); return; }   // personne ne regarde : on ne fait pas attendre
  filet = setTimeout(() => { if (sortie === s) s.fini(); }, 4500);   // filet : quoi qu'il arrive, la page s'ouvre
  scene.sortir(s.ouvre, s.fini);
}
addEventListener('resize', () => { const s = scene; if (!s || s.part || (Math.abs(splash.clientWidth - s.W) < 2 && Math.abs(splash.clientHeight - s.H) < 120 && pourLargeur(splash.clientWidth).includes(s.ecran))) return; clearTimeout(tourne); tourne = setTimeout(() => { if (scene === s && !s.part) lance(false, pourLargeur(splash.clientWidth).includes(s.ecran) && (!s.ecran.va || s.ecran.va(splash.clientWidth, splash.clientHeight)) ? s.ecran : null, s.n); }, 120); });   // le téléphone tourne : le même écran, à la nouvelle taille
document.addEventListener('visibilitychange', () => { if (document.hidden && sortie) sortie.fini(); });
window.OUVERTURE = {
  ecrans: () => pourLargeur(html.clientWidth).map(e => e.id), ecran: () => scene ? scene.ecran.id : '',
  // Le téléphone a déjà montré le logo système. Compter le temps réel même à faible cadence.
  vu: revu => !scene || document.hidden || (html.clientWidth < 1000
    ? performance.now() - scene.debut >= (scene.calme ? 100 : revu ? 240 : 480)
    : scene.t >= (scene.calme ? 600 : revu ? 800 : 1500) || performance.now() - scene.debut > 3500),
  lance: connecte => { sortie = null; lance(connecte); }, etape: n => { if (scene) try { scene.etape(n); } catch (e) { casse(e); } }, sortir
};

/* 1. L'escouade — quatre mates dansent autour de l'étincelle, se serrent (c'est le logo), puis ouvrent la porte. */
ECRANS.push({
  id: 'escouade',
  monter(r, s) {
    const T = s.tel ? 198 : 300, u = T / LARGEUR_LOGO, D = Math.round(u * 112), F = Math.round(u * 140), cy = s.H * .455, cx = s.W / 2;
    const BOSSES = [[45.4, -84.3], [91.5, 38.9], [-43.4, 86], [-88.5, -37.9]];   // les 4 bosses du logo, vues depuis l'étoile : haut, droite, bas, gauche
    const COULEURS = ['#D4FF3F', '#FF7A2F', '#35B6FF', '#FF5C93'];
    const loin = [cy + D, cx + D, s.H - cy + D, cx + D];
    const yeux = '<i class="e-yeux"><b></b><b></b></i>', joie = ([x, y]) => `<i class="e-yeux e-joie" style="transform:translate(${x * u}px,${y * u}px)"><b></b><b></b></i>`;
    r.innerHTML = `
      <div class="e-centre" style="left:${cx}px;top:${cy}px;--D:${D}px;--F:${F}px;--T:${T}px;--u:${u}px">
        <i class="e-onde"></i>
        <svg class="e-feu" viewBox="97 93 120 118"><path d="${ETOILE}"/></svg>
        <div class="e-orbite">${COULEURS.map((c, i) => `<div class="e-mate" style="--i:${i};--c:${c};--loin:${Math.round(loin[i])}px"><div class="e-saut"><i class="e-boule"></i><div class="e-regard"><div class="e-contre">${yeux}</div></div></div></div>`).join('')}</div>
        <div class="e-logo">${logoSvg('', 'e-trou')}${BOSSES.map(joie).join('')}</div>
      </div>`;
    const q = x => r.querySelector(x), orbite = q('.e-orbite'), logo = q('.e-logo'), feu = q('.e-feu'), mates = [...r.querySelectorAll('.e-mate')];

    /* les 4 battants de la porte : un par mate, découpés en X autour du logo */
    const W = s.W, H = s.H, tour = 2 * (W + H), t0 = -4.6 * Math.PI / 180;
    const rayon = a => { const x = Math.cos(a), y = Math.sin(a), k = Math.min(x > 0 ? (W - cx) / x : -cx / x, y > 0 ? (H - cy) / y : -cy / y); return [cx + x * k, cy + y * k]; };   // où la diagonale touche le bord
    const long = ([x, y]) => y < .5 ? x : x > W - .5 ? W + y : y > H - .5 ? W + H + W - x : tour - y;                                                                                 // position sur le tour de l'écran
    const BORDS = [-3, -1, 1, 3, 5].map(n => rayon(n * Math.PI / 4 + t0)), COINS = [[0, 0], [W, 0], [W, H], [0, H]];
    const FORMES = [0, 1, 2, 3].map(j => { const a = rayon((2 * j - 3) * Math.PI / 4 + t0 - .007), b = BORDS[j + 1], de = long(a), dist = p => (long(p) - de + tour) % tour; return [[cx, cy], a, ...COINS.filter(p => dist(p) > 0 && dist(p) < dist(b)).sort((p, q) => dist(p) - dist(q)), b]; });
    const DEHORS = [[0, -(cy + 12)], [cx + 12, 0], [0, H - cy + 12], [-(cx + 12), 0]];
    const battant = (j, couleur) => el(`<div class="e-battant" style="background:${couleur};clip-path:polygon(${FORMES[j].map(p => p.map(v => v.toFixed(1) + 'px').join(' ')).join(',')});transform-origin:${cx}px ${cy}px"><div class="e-morceau" style="left:${cx}px;top:${cy}px;--T:${T}px;--u:${u}px">${logoSvg('', 'e-trou')}${joie(BOSSES[j])}</div></div>`);

    const partir = fini => {
      /* 1. ils se serrent, chacun à la place de sa bosse */
      const a = s.angle(orbite), n = Math.round(a / 90), serre = 160, ouvre = serre + 250;
      s.rejoint(orbite, `rotate(${n * 90}deg)`, serre);
      r.querySelectorAll('.e-contre').forEach(c => s.rejoint(c, `rotate(${-n * 90}deg)`, serre));
      r.querySelectorAll('.e-saut').forEach(c => s.rejoint(c, 'matrix(1,0,0,1,0,0)', serre));
      const place = i => ((i + n) % 4 + 4) % 4;
      mates.forEach((m, i) => {
        const [x, y] = BOSSES[place(i)]; let b = Math.atan2(x, -y) * 180 / Math.PI - n * 90; b += Math.round((i * 90 - b) / 360) * 360;
        m.getAnimations().forEach(z => z.cancel());
        s.anime(m, [{ transform: `rotate(${i * 90}deg) translateY(${-F}px) scale(1)` }, { transform: `rotate(${b}deg) translateY(${-Math.hypot(x, y) * u}px) scale(.95)` }], serre, { easing: 'cubic-bezier(.5,0,.9,.55)' });
      });
      s.rejoint(feu, 'scale(1) rotate(0deg)', serre);
      /* 2. le logo claque, et chaque mate repeint son côté */
      const portes = [];
      s.dans(serre - 10, () => {
        for (let j = 0; j < 4; j++) { const i = ((j - n) % 4 + 4) % 4, p = battant(j, COULEURS[i]); portes[j] = p; r.insertBefore(p, q('.e-centre')); s.anime(p, [{ transform: 'scale(.3)', opacity: 0 }, { opacity: 1, offset: .1 }, { transform: 'scale(1.6)', opacity: 1 }], 300, { easing: 'cubic-bezier(.2,.7,.4,1)' }); }   // les diagonales partent du centre : agrandies, elles restent au même endroit
        q('.e-centre').classList.add('e-uni'); s.chut();
        s.anime(logo, [{ transform: 'scale(.86)' }, { transform: 'scale(1.13)', offset: .4, easing: 'ease-in-out' }, { transform: 'scale(1)' }], 300, { easing: 'ease-out' });
      });
      /* 3. la porte s'ouvre */
      s.dans(ouvre, () => {
        s.ouvre();
        q('.e-centre').style.display = 'none'; r.style.background = 'none'; portes.forEach(p => p.classList.add('e-part'));
        portes.forEach((p, j) => s.anime(p, [{ transform: 'translate(0,0)' }, { transform: `translate(${DEHORS[j][0]}px,${DEHORS[j][1]}px)` }], 460, { easing: 'cubic-bezier(.7,0,.2,1)' }));
        s.animeAppli([{ scale: '1.1' }, { scale: '1' }], 500, { easing: 'cubic-bezier(.2,.7,.2,1)' });
      });
      s.dans(ouvre + 470, fini);
    };
    return { sortir: fini => s.dans(Math.max(0, 860 - s.t), () => partir(fini)) };
  }
});

/* 2. L'accent — l'accent saute de lettre en lettre ; chaque lettre remplie est une étape chargée ; quand « Coopô » est écrit, le rideau se lève. */
ECRANS.push({
  id: 'accent',
  monter(r, s) {
    const larg = s.tel ? Math.min(s.W * .8, s.H * 1.25) : Math.min(640, s.W * .5), u = larg / 2948, base = s.H * (s.tel ? .535 : .57), x0 = (s.W - larg) / 2 - 45 * u;
    /* lettre, décalage, bord gauche, bord droit, haut, bas, milieu (en unités de la police) */
    const MOT = [['C', 0, 45, 657, 674, -14, 351], ['o', 648, 32, 580, 542, -14, 305.5], ['o', 1223, 32, 580, 542, -14, 305.5], ['p', 1798, 62, 614, 542, -169, 338], ['o', 2413, 32, 580, 542, -14, 305.5]];
    const X = i => x0 + (MOT[i][1] + MOT[i][6] - 169.5) * u, Y = i => base - (MOT[i][4] + 33 + 207) * u;
    const pente = s.tel ? 120 : 250, bande = s.tel ? 74 : 118, pas = s.tel ? 176 : 270;
    const rangs = Array.from({ length: Math.ceil((s.H + pente) / pas) + 3 }, (_, k) => { const y = k * pas; return `<path d="M0 ${y + pente}L${s.W / 2} ${y}L${s.W} ${y + pente}V${y + pente + bande}L${s.W / 2} ${y + bande}L0 ${y + pente + bande}Z"/>`; }).join('');
    const hr = s.H + pas * 3 + pente, d = Math.round(s.W * .22);
    r.innerHTML = `<div class="e-rideau" style="height:${s.H + d}px;clip-path:polygon(0 0,100% 0,100% 100%,50% ${s.H}px,0 100%)">
        <div class="e-toile" style="height:${s.H + d}px"><svg class="e-rangs" style="width:${s.W}px;height:${hr}px;top:${-pente}px;--pas:${-pas}px" viewBox="0 0 ${s.W} ${hr}">${rangs}</svg></div>
        ${MOT.map(([g, x, a, b, h, bas]) => `<svg class="e-lettre" viewBox="${a} ${-h} ${b - a} ${h - bas}" style="left:${x0 + (x + a) * u}px;top:${base - h * u}px;width:${(b - a) * u}px;height:${(h - bas) * u}px;transform-origin:50% ${h / (h - bas) * 100}%"><path transform="scale(1 -1)" d="${LETTRES[g]}"/></svg>`).join('')}
        <div class="e-ax"><div class="e-ay"><div class="e-ar" style="width:${339 * u}px;height:${207 * u}px"><svg class="e-ac" viewBox="136 -782 339 207"><path transform="scale(1 -1)" d="${LETTRES.accent}"/></svg></div></div></div>
      </div>`;
    const q = x => r.querySelector(x), ax = q('.e-ax'), ay = q('.e-ay'), ar = q('.e-ar'), ac = q('.e-ac'), lettres = [...r.querySelectorAll('.e-lettre')];
    const MONTE = 'cubic-bezier(.333,.667,.667,1)', TOMBE = 'cubic-bezier(.333,0,.667,.333)';   // vraie courbe d'un objet lancé en l'air
    let pos = -1, cible = 0, fin = null;
    if (s.calme) { lettres.forEach(l => l.classList.add('e-on')); ax.style.transform = `translateX(${X(4)}px)`; ay.style.transform = `translateY(${Y(4)}px)`; return {}; }

    const pose = i => {   // il atterrit : la lettre s'écrase un peu et se remplit
      lettres[i].classList.add('e-on');
      s.anime(lettres[i], [{ transform: 'scale(1.07,.8)' }, { transform: 'scale(.96,1.08)', offset: .42 }, { transform: 'scale(1.01,.98)', offset: .7 }, { transform: 'scale(1,1)' }], 360, { easing: 'ease-out' });
      s.anime(ac, [{ transform: 'scale(1.34,.5)' }, { transform: 'scale(.88,1.2)', offset: .4 }, { transform: 'scale(1,1)' }], 300, { easing: 'ease-out' });
    };
    let vol = null;
    const saut = (de, vers, haut, ms, tour, xa = X(de), y0 = Y(de)) => {
      const y1 = Y(vers), top = Math.min(y0, y1) - haut * u, hA = y0 - top, hB = y1 - top, pic = Math.sqrt(hA) / (Math.sqrt(hA) + Math.sqrt(hB));
      s.anime(ax, [{ transform: `translateX(${xa}px)` }, { transform: `translateX(${X(vers)}px)` }], ms);
      if (tour) s.anime(ar, [{ transform: 'rotate(0deg)' }, { transform: `rotate(${tour}deg)` }], ms, { easing: 'cubic-bezier(.4,0,.6,1)' });
      vol = s.anime(ay, [{ transform: `translateY(${y0}px)`, easing: MONTE }, { transform: `translateY(${top}px)`, offset: pic, easing: TOMBE }, { transform: `translateY(${y1}px)` }], ms, { fin: () => { pos = vers; pose(vers); suite(); } });
    };
    const suite = () => {
      if (pos === 4) return bravo();
      if (cible > pos) return saut(pos, pos + 1, 360, 400);
      saut(pos, pos, 180, 380);
    };
    const dernier = () => {   // l'appli est prête : double saut, tout de suite, même en l'air, jusqu'à la dernière lettre
      if (vol) { vol.onfinish = null; }
      const n = 4 - pos, m = z => new DOMMatrix(getComputedStyle(z).transform), xa = m(ax).m41, ya = m(ay).m42;
      for (let i = Math.max(0, pos); i < 4; i++) s.dans(30 + (i - pos) * 50, () => lettres[i].classList.add('e-on'));
      saut(pos, 4, 300 + 90 * n, 290 + 16 * n, n > 1 ? 360 : 0, xa, ya);
    };
    const bravo = () => {   // « Coopô » est écrit : le nom saute de joie, puis le rideau se lève en forme de ^
      lettres.forEach((l, i) => s.anime(l, [{ transform: 'translateY(0)' }, { transform: `translateY(${-150 * u}px)`, offset: .4, easing: 'ease-in' }, { transform: 'translateY(0)' }], 300, { delay: 40 + i * 32, easing: 'ease-out' }));
      s.anime(ay, [{ transform: `translateY(${Y(4)}px)` }, { transform: `translateY(${Y(4) - 190 * u}px)`, offset: .4, easing: 'ease-in' }, { transform: `translateY(${Y(4)}px)` }], 320, { delay: 40 + 4 * 32, easing: 'ease-out' });
      s.dans(80, () => {
        s.ouvre(); r.style.background = 'none';
        s.anime(q('.e-rideau'), [{ transform: 'translateY(0)' }, { transform: `translateY(${-s.H - d - 4}px)` }], 500, { easing: 'cubic-bezier(.55,0,.2,1)' });
        s.animeAppli([{ translate: '0 70px' }, { translate: '0 0' }], 500, { easing: 'cubic-bezier(.3,.6,.2,1)' });
      });
      s.dans(80 + 510, fin);
    };
    ax.style.transform = `translateX(${X(0)}px)`;
    vol = s.anime(ay, [{ transform: 'translateY(-90px)' }, { transform: `translateY(${Y(0)}px)` }], s.tel ? 330 : 380, { easing: TOMBE, delay: 60, fin: () => { pos = 0; pose(0); suite(); } });
    return { etape(n) { cible = n; }, sortir(fini) { fin = fini; pos < 0 ? s.dans(Math.max(0, 520 - s.t), dernier) : dernier(); } };
  }
});

/* 3. Le portail — on plonge dans l'étoile du logo ; derrière il y a un autre logo, et encore un autre… et à la fin, l'appli. */
ECRANS.push({
  id: 'portail', pastille: true,
  monter(r, s) {
    const { g, net } = s.toile(), P = new Path2D(LOGO), E = new Path2D(ETOILE);
    const sombre = s.o.mode === 'sombre', FONDS = sombre ? ['#F4F4F5', '#D4FF3F'] : ['#141416', '#141416'], ENCRES = sombre ? ['#0A0A0B', '#0A0A0B'] : ['#FFFFFF', '#D4FF3F'], LUMIERE = sombre ? '#0A0A0B' : '#D4FF3F';   // clair : murs blancs et citron ; sombre : murs noirs
    const cx = s.W / 2, cy = s.H * .455, u0 = (s.tel ? 172 : 226) / LARGEUR_LOGO, R = 5.4, LN = Math.log(R), mod = n => ((n % 2) + 2) % 2;
    /* taille à laquelle l'étoile couvre tout l'écran */
    let couvre = 1; { const t = document.createElement('canvas').getContext('2d'), coins = [[-cx, -cy], [s.W - cx, -cy], [-cx, s.H - cy], [s.W - cx, s.H - cy]]; while (!coins.every(([x, y]) => t.isPointInPath(E, COEUR[0] + x / couvre, COEUR[1] + y / couvre)) && couvre < 400) couvre *= 1.03; couvre *= 1.06; }
    const cadre = (p, n) => { const k = u0 * Math.pow(R, p - n); g.translate(cx, cy); g.rotate(p * Math.PI / 2); g.scale(k, k); g.translate(-COEUR[0], -COEUR[1]); return k; };
    /* p = profondeur : 0 = devant le premier logo, 1 = devant le deuxième… */
    const allume = (de, vers, x) => { const h = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), a = h(de), b = h(vers); return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * x)).join()})`; };
    const dessine = (p, porte = null, ouvert = 0) => {
      net();
      const m = Math.floor(p) - 2; g.fillStyle = FONDS[mod(m)]; g.fillRect(0, 0, s.W, s.H);
      for (let n = m; n < m + 8; n++) {
        g.save(); const k = cadre(p, n); if (k * LARGEUR_LOGO < 1.2) { g.restore(); break; }
        g.fillStyle = n === porte ? allume(ENCRES[mod(n)], LUMIERE, ouvert) : ENCRES[mod(n)]; g.fill(P); g.fillStyle = FONDS[mod(n + 1)]; g.fill(E); g.restore();
      }
      if (porte !== null) { g.save(); cadre(p, porte); g.globalCompositeOperation = 'destination-out'; g.globalAlpha = ouvert; g.fill(E); g.restore(); }
    };
    if (s.calme) { dessine(0); return {}; }

    const lisse = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, TOUR = 1180, DEBUT = 260;
    let p = 0, sortie = null;
    const marche = t => {
      if (t < DEBUT) return -.1 * Math.sin(Math.PI * t / DEBUT * .5);                         // petit recul avant de plonger
      const x = (t - DEBUT) / TOUR, n = Math.floor(x), f = x - n, a = f < .14 ? 0 : lisse((f - .14) / .86);
      return n + (n === 0 ? -.1 * (1 - a) + a : a) + .05 * f * (1 - f);
    };
    s.chaque = t => {
      if (!sortie) { p = marche(t); dessine(p); return; }
      const x = Math.min(1, (t - sortie.t) / sortie.ms); p = sortie.de + (sortie.a - sortie.de) * Math.pow(x, 1.9);
      dessine(p, sortie.k, Math.min(1, (t - sortie.t) / 110)); if (x >= 1 && !sortie.fait) { sortie.fait = true; sortie.fini(); }
    };
    dessine(0);
    const partir = fini => {
      const f = p - Math.floor(p), k = f < .4 ? Math.floor(p) : Math.floor(p) + 1;            // l'appli est dans l'étoile du logo qu'on a devant soi
      sortie = { t: s.t, de: p, k, a: k + Math.log(couvre / u0) / LN, ms: f < .4 ? 640 : 720, fini };
      s.ouvre();
      s.animeAppli([{ scale: '.62' }, { scale: '1' }], sortie.ms + 120, { easing: 'cubic-bezier(.4,.1,.3,1)' });
    };
    return { sortir: fini => s.dans(Math.max(0, 700 - s.t), () => partir(fini)) };
  }
});

/* 4. La console — un mini-jeu pour patienter. La croix de la console, c'est le logo. À la fin, on entre dans son écran. */
ECRANS.push({
  id: 'console', va: (W, H) => H >= 520,   // téléphone couché : pas la place
  monter(r, s) {
    /* La console s'adapte à la place : la croix en bas, puis l'écran de jeu dans ce qui reste, avec des pixels plus petits s'il le faut. */
    const tel = s.tel, { W, H } = s, b = tel ? 16 : 20; let PX, GC, GL, ly, croix, kx, ky;
    if (tel) {
      croix = Math.round(Math.min(W * .511, H * .2486, 220)); const creux = croix * .62; kx = W / 2; ky = H < 740 ? H * .924 - 32 - creux : H * .705; ly = Math.round(Math.max(H * .07, b + 10));
      const place = ky - creux - 9 - (b + 26) - ly; PX = Math.floor(W * .725 / 31); while (PX > 4 && place / PX < 34) PX--;
      GC = Math.max(31, Math.floor(W * .69 / PX)); GL = Math.min(38, Math.floor(place / PX));
    } else { PX = Math.max(5, Math.floor(Math.min(H / 61.5, W / 98, (H * .875 - 137) / 31))); GC = 47; GL = 31; ly = Math.round(Math.min(H * .5 - GL * PX / 2 - 18, H * .875 - 93 - GL * PX)); }
    const LW = GC * PX, LH = GL * PX, lx = Math.round((W - LW) / 2);                                    // l'écran de jeu, en gros pixels
    if (!tel) { croix = Math.round(Math.min(PX * 15.08, (lx - b) * .72)); kx = (lx - b) / 2; ky = ly + LH / 2; }
    const fleche = (d, a) => `<path class="e-fl e-fl-${d}" transform="translate(${COEUR[0]} ${COEUR[1]}) rotate(${a}) translate(0 -104)" d="M-21 10L0 -11L21 10"/>`;
    r.innerHTML = `<div class="e-coque" style="transform-origin:${lx + LW / 2}px ${ly + LH / 2}px">
        <i class="e-pl" style="left:0;top:0;right:0;height:${ly}px"></i><i class="e-pl" style="left:0;top:${ly + LH}px;right:0;bottom:0"></i><i class="e-pl" style="left:0;top:${ly - 1}px;width:${lx}px;height:${LH + 2}px"></i><i class="e-pl" style="right:0;top:${ly - 1}px;width:${s.W - lx - LW}px;height:${LH + 2}px"></i>
        <canvas style="left:${lx}px;top:${ly}px;width:${LW}px;height:${LH}px"></canvas>
        <div class="e-cadre" style="left:${lx - b}px;top:${ly - b}px;width:${LW + 2 * b}px;height:${LH + 2 * b + (tel ? 26 : 34)}px;--b:${b}px;--bas:${b + (tel ? 26 : 34)}px">${motSvg('e-nom')}<i class="e-diode"></i></div>
        <div class="e-creux" style="left:${kx}px;top:${ky}px;--c:${croix}px"><svg viewBox="5.6 5 302.3 308"><path d="${LOGO}"/></svg></div>
        <div class="e-croix" style="left:${kx}px;top:${ky}px;--c:${croix}px"><svg viewBox="5.6 5 302.3 308"><path class="e-tranche" transform="translate(0 12)" d="${LOGO}"/><path class="e-lum" d="${ETOILE}"/><path class="e-dessus" fill-rule="evenodd" d="${LOGO} ${ETOILE}"/>${fleche('h', -2)}${fleche('d', 83)}${fleche('b', 177)}${fleche('g', 263)}</svg>
          ${['h', 'd', 'b', 'g'].map(d => `<i class="e-t e-t-${d}" data-t="${d}"></i>`).join('')}</div>
        ${tel ? '' : `<div class="e-grille">${'<i></i>'.repeat(36)}</div>`}
        <p class="e-aide">Attrape les étoiles avec la croix</p>
      </div>`;
    const q = x => r.querySelector(x), c = q('canvas'), g = c.getContext('2d'), pad = q('.e-croix');
    const net = Math.max(1, Math.round(s.finesse)); c.width = LW * net; c.height = LH * net; g.setTransform(net, 0, 0, net, 0, 0);
    if (!tel) { q('.e-grille').style.left = (lx + LW + b + s.W) / 2 + 'px'; q('.e-grille').style.top = ky + 'px'; q('.e-grille').style.scale = PX / 13; }

    /* dessins en pixels */
    const HEROS = ['..###..', '..###..', '#######', '###.###', '#######', '..###..', '..###..'], ETO = [['..#..', '..#..', '##.##', '..#..', '..#..'], ['.....', '..#..', '.###.', '..#..', '.....']];
    const CHIFFRES = ['###,#.#,#.#,#.#,###', '.#.,##.,.#.,.#.,###', '###,..#,###,#..,###', '###,..#,.##,..#,###', '#.#,#.#,###,..#,..#', '###,#..,###,..#,###', '###,#..,###,#.#,###', '###,..#,..#,.#.,.#.', '###,#.#,###,#.#,###', '###,#.#,###,..#,###'].map(x => x.split(','));
    const HAUT = 9, BAS = GL - 8;                                                   // zone de jeu entre le score et la barre
    let h = { x: Math.round(GC / 2) - 3, y: Math.round((HAUT + BAS) / 2) - 1 }, dir = 'h', main = false, score = 0, eclats = [], trace = [], part = 0, vise = 0, inverse = false, pas = 0, but;
    const hasard = Math.random;
    const pose = () => { do but = { x: 2 + Math.floor(hasard() * (GC - 9)), y: HAUT + Math.floor(hasard() * (BAS - HAUT - 5)) }; while (Math.abs(but.x - h.x) + Math.abs(but.y - h.y) < 10); };
    const pixel = (x, y) => { if (x >= 0 && y >= 0 && x < GC && y < GL) g.fillRect(x * PX + .5, y * PX + .5, PX - 1, PX - 1); };
    const motif = (m, x, y) => m.forEach((l, j) => [...l].forEach((v, i) => v === '#' && pixel(x + i, y + j)));
    const dessine = () => {
      const clair = '#D4FF3F', noir = '#1C2407', A = inverse ? clair : noir;
      g.globalAlpha = 1; g.fillStyle = inverse ? noir : clair; g.fillRect(0, 0, LW, LH);
      g.fillStyle = A; g.globalAlpha = inverse ? .12 : .05; for (let y = 0; y < GL; y++) for (let x = 0; x < GC; x++) pixel(x, y);
      trace.forEach((t, i) => { g.globalAlpha = .05 + .11 * i / trace.length; motif(HEROS, t.x, t.y); });
      g.globalAlpha = 1; motif(ETO[1], 1, 1); const n = String(score); [...n].forEach((d, i) => motif(CHIFFRES[+d], 7 + i * 4, 1));
      for (let x = 0; x < GC; x++) if (x % 2 === 0) { g.globalAlpha = .28; pixel(x, 7); } g.globalAlpha = 1;
      for (let i = 0; i < GC - 4; i++) { g.globalAlpha = i < part ? 1 : .16; pixel(2 + i, GL - 4); pixel(2 + i, GL - 3); } g.globalAlpha = 1;   // barre de chargement
      motif(ETO[pas % 8 < 5 ? 0 : 1], but.x, but.y); motif(HEROS, h.x, h.y); eclats.forEach(e => pixel(Math.round(e.x), Math.round(e.y)));
    };
    const presse = d => { if (pad.dataset.d !== d) pad.dataset.d = d; };
    const avance = () => {
      pas++; if (part < vise) part += Math.min(vise - part, 1);
      eclats = eclats.filter(e => (e.x += e.vx, e.y += e.vy, --e.v > 0));
      const dx = but.x - 1 - h.x, dy = but.y - 1 - h.y;
      if (!main) { if (dir === 'd' || dir === 'g') { if (!dx) dir = dy > 0 ? 'b' : 'h'; else dir = dx > 0 ? 'd' : 'g'; } else if (!dy) dir = dx > 0 ? 'd' : 'g'; else dir = dy > 0 ? 'b' : 'h'; }
      presse(dir); trace.push({ ...h }); if (trace.length > 5) trace.shift();
      h.x = Math.max(0, Math.min(GC - 7, h.x + (dir === 'd') - (dir === 'g'))); h.y = Math.max(HAUT, Math.min(BAS - 7, h.y + (dir === 'b') - (dir === 'h')));
      if (Math.abs(but.x + 2 - (h.x + 3)) < 6 && Math.abs(but.y + 2 - (h.y + 3)) < 6) {
        score++; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; eclats.push({ x: but.x + 2, y: but.y + 2, vx: Math.cos(a) * 1.5, vy: Math.sin(a) * 1.5, v: 6 }); } pose();
        s.anime(q('.e-lum'), [{ opacity: 1 }, { opacity: .25 }, { opacity: 1 }], 260); if (main) { try { navigator.vibrate && navigator.vibrate(12); } catch (e) { /* pas de vibreur */ } }
      }
      dessine();
    };
    pose(); dessine();
    if (s.calme) { part = GC - 4; dessine(); q('.e-aide').remove(); return {}; }     // sans animation, on ne joue pas

    let reste = 0; s.chaque = (t, dt) => { reste += dt; let n = 0; while (reste > 46 && n < 3) { reste -= 46; n++; avance(); } if (n === 3) reste = 0; };
    const joue = d => { main = true; dir = d; presse(d); };
    const touche = e => { const b = e.target.closest('.e-t'); if (b) { e.preventDefault(); joue(b.dataset.t); } }, clavier = e => { const d = { ArrowUp: 'h', ArrowRight: 'd', ArrowDown: 'b', ArrowLeft: 'g' }[e.key]; if (d) { e.preventDefault(); joue(d); } };
    r.addEventListener('pointerdown', touche); r.addEventListener('click', touche); addEventListener('keydown', clavier);
    s.anime(q('.e-coque'), [{ transform: 'translateY(46px)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }], 420, { easing: 'cubic-bezier(.2,.9,.3,1)' });

    const partir = fini => {
      part = GC - 4; s.chaque = null; inverse = true; dessine(); pad.dataset.d = 'ok';
      s.dans(90, () => { inverse = false; dessine(); });
      s.dans(170, () => {   // on entre dans l'écran de la console : l'appli grandit avec lui
        const k = Math.max(s.W / LW, s.H / LH) * 1.02, dx = s.W / 2 - (lx + LW / 2), dy = s.H / 2 - (ly + LH / 2), ms = 640, easing = 'cubic-bezier(.62,0,.16,1)';
        s.ouvre(); r.style.background = 'none';
        s.anime(q('.e-coque'), [{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${dx}px,${dy}px) scale(${k})`, opacity: 1 }], ms, { easing });
        s.animeAppli([{ translate: `${-dx}px ${-dy}px`, scale: String(1 / k) }, { translate: '0 0', scale: '1' }], ms, { easing });
        s.anime(c, [{ opacity: 1 }, { opacity: 0 }], 230);
      });
      s.dans(170 + 650, fini);
    };
    return { etape(n) { vise = Math.round((GC - 4) * [0, .22, .5, .78][n]); }, sortir: fini => s.dans(Math.max(0, 760 - s.t), () => partir(fini)), quitter() { removeEventListener('keydown', clavier); } };
  }
});

/* 3B. Les mondes — chaque logo s'ouvre sur un jeu. Les mates sautent dedans les premiers, et on les suit. Au bout, l'appli. */
ECRANS.push({
  id: 'mondes', pastille: true,
  monter(r, s) {
    const { g, net } = s.toile(), { W, H } = s, sombre = s.o.mode === 'sombre', P = new Path2D(LOGO), E = new Path2D(ETOILE);
    const cx = W / 2, cy = H * .455, g0 = Math.min(s.tel ? 190 : 250, H * .3) / LARGEUR_LOGO, VIRE = .62, K0 = tailleQuiCouvre(LOGO, W, H, cx, cy), K = Math.max(K0, tailleQuiCouvre(LOGO, W, H, cx, cy, 1.06, VIRE)), LN = Math.log(K / g0), U = 151 * K0 / 1000;   // le décor va de -1000 à 1000 ; U = la taille d'un pas à l'écran
    const couche = W > H, vx = W / 2 / U, haut = cy / U, bas = (H - cy) / U, am = (s.tel ? 25 : 36) / U;                                                                   // ce qu'on voit du décor, taille d'un mate

    /* ---- les mates : chacun s'habille selon le jeu */
    const boule = (x, y, a, c, i, t, habit) => {
      if (a <= .5) return; g.save(); g.translate(x, y);
      const clin = (t / 1000 + i * .77) % 2.3 < .12 ? 1 : 0, saut = Math.abs(Math.sin(t / 190 + i * 1.4));
      if (habit === 'foot') { ovale(g, a * .16, a * .3, a * 1.02, a * .96, 'rgba(0,60,25,.35)'); g.translate(0, -a * .16 * saut); rond(g, 0, 0, a, c); regard(g, a, -Math.sign(x) * .12, y > 0 ? -.12 : .12, clin); }
      if (habit === 'course') {
        ovale(g, 0, a * 1.42, a * 1.75, a * .3, 'rgba(0,0,0,.35)'); for (const d of [-1, 1]) coins(g, d * a * 1.42 - a * .3, a * .42, a * .6, a * 1.05, a * .18, '#0b0b0d');
        coins(g, -a * 1.25, a * .5, a * 2.5, a * .78, a * .26, '#F4F4F5'); coins(g, -a * 1.25, a * .92, a * 2.5, a * .36, a * .16, c); g.translate(0, a * .04 * Math.sin(t / 34 + i)); rond(g, 0, 0, a, c); regard(g, a, 0, 0, clin);
      }
      if (habit === 'blocs') { pave(g, -a * .95 + a * .14, -a * .95 + a * .2, a * 1.9, a * 1.9, 'rgba(0,0,0,.32)'); g.translate(0, -a * .22 * saut); pave(g, -a * .95, -a * .95, a * 1.9, a * 1.9, c); pave(g, -a * .95, a * .62, a * 1.9, a * .33, 'rgba(0,0,0,.16)'); for (const d of [-1, 1]) pave(g, d * a * .4 - a * .16, -a * .3 + (clin ? a * .16 : 0), a * .32, clin ? a * .12 : a * .5, ENCRE); }
      if (habit === 'combat') {
        g.rotate(Math.sin(t / 90 + i) * .07); rond(g, 0, 0, a * 1.1, ENCRE); rond(g, 0, 0, a, c); const d = x > 0 ? -1 : 1; g.fillStyle = ENCRE; g.save(); g.beginPath(); g.arc(0, 0, a, 0, TAU); g.clip(); g.fillRect(-a, -a * .66, a * 2, a * .3); g.restore();
        forme(g, [[-d * a * .84, -a * .6], [-d * a * 1.62, -a * (.96 + .14 * saut)], [-d * a * 1.5, -a * .56], [-d * a * 1.72, -a * (.2 + .1 * saut)], [-d * a * .86, -a * .42]], ENCRE); regard(g, a, d * .14, .2, 0);
      }
      if (habit === 'espace') { g.translate(0, a * .12 * Math.sin(t / 210 + i * 2)); g.rotate(Math.sin(t / 380 + i) * .12); rond(g, 0, -a * .1, a * 1.28, 'rgba(255,255,255,.16)'); rond(g, 0, 0, a, c); regard(g, a, 0, 0, clin); ovale(g, 0, a * .92, a * 1.75, a * .44, '#F4F4F5'); ovale(g, 0, a * .82, a * 1.3, a * .26, '#B9BAC4'); for (const k of [-1, 0, 1]) rond(g, k * a * 1.02, a * 1.02 + (k ? 0 : a * .14), a * .11, ENCRE); }
      g.restore();
    };
    const autour = couche ? [[-vx * .5, -haut * .5], [vx * .5, -haut * .52], [-vx * .52, bas * .42], [vx * .5, bas * .44]] : [[-vx * .58, -haut * .5], [vx * .56, -haut * .47], [-vx * .55, bas * .47], [vx * .58, bas * .44]];

    /* ---- les décors. voit = jusqu'où l'on voit (en unités) ; fin = pixels par unité : on ne dessine que ce qui se verra */
    const hors = (l, h, a, c) => { g.fillStyle = c; g.beginPath(); g.rect(-1300, -1300, 2600, 2600); g.moveTo(-l + a, -h); g.arcTo(l, -h, l, h, a); g.arcTo(l, h, -l, h, a); g.arcTo(-l, h, -l, -h, a); g.arcTo(-l, -h, l, -h, a); g.closePath(); g.fill('evenodd'); };
    const PUBLIC = EQUIPE.map((c, k) => Array.from({ length: 56 }, (_, j) => { const i = j * 4 + k, a = hasard(i) * TAU, d = 1 + hasard(i + 400) * .42; return [Math.cos(a) * 640 * d, Math.sin(a) * 800 * d, i]; }));
    const lot = (c, f, regle) => { g.fillStyle = c; g.beginPath(); f(); g.fill(regle || 'nonzero'); }, quatre = (a, b, c, d, e, f, h, i) => { g.moveTo(a, b); g.lineTo(c, d); g.lineTo(e, f); g.lineTo(h, i); g.closePath(); };
    const MONDES = [
      { habit: 'foot', places: autour, decor(t, voit, fin) {
        pave(g, -1300, -1300, 2600, 2600, '#1CA457'); lot('#22B562', () => { for (let i = 1; i < 15; i++) { g.moveTo(i * 76, 0); g.arc(0, 0, i * 76, 0, TAU); } }, 'evenodd');
        g.save(); if (couche) g.rotate(Math.PI / 2); const L = Math.min(228, (couche ? haut : vx) * .92), T = Math.min(430, (couche ? vx : haut) * .92);
        if (voit > L + 62) { hors(L + 62, T + 62, 60, '#17904B'); hors(L + 105, T + 105, 110, '#FF7A2F'); hors(L + 205, T + 205, 170, '#1D1D22'); }
        if (voit > 640) PUBLIC.forEach((l, k) => lot(EQUIPE[k], () => { for (const [x, y, i] of l) if (Math.abs(x) > L + 225 || Math.abs(y) > T + 225) { const h = y + Math.sin(t / 120 + i) * 5; g.moveTo(x + 13, h); g.arc(x, h, 13, 0, TAU); } }));
        g.strokeStyle = '#fff'; g.lineWidth = Math.max(8, .8 / fin); g.beginPath(); g.rect(-L, -T, 2 * L, 2 * T); g.moveTo(-L, 0); g.lineTo(L, 0); g.moveTo(196, 0); g.arc(0, 0, 196, 0, TAU);
        for (const d of [-1, 1]) { g.rect(-L * .56, d > 0 ? T - T * .27 : -T, L * 1.12, T * .27); g.rect(-L * .27, d > 0 ? T - T * .1 : -T, L * .54, T * .1); } g.stroke(); g.restore();
        const n = t / 420, k = Math.floor(n) % 4, x = doux(n % 1), ordre = [0, 3, 1, 2], a = autour[ordre[k]], b = autour[ordre[(k + 1) % 4]], bx = entre(a[0], b[0], x) * .86, by = entre(a[1], b[1], x) * .86;   // le ballon passe de mate en mate
        ovale(g, bx + 6, by + 12, 15, 11, 'rgba(0,60,25,.35)'); rond(g, bx, by - 26 * Math.sin(Math.PI * x), 14, '#fff'); rond(g, bx, by - 26 * Math.sin(Math.PI * x), 5, ENCRE);
      } },
      { habit: 'course', places: [[-.42, .4, .82], [.4, .36, .76], [-.5, .68, 1.15], [.52, .7, 1.2]].map(([x, y, e]) => [Math.sign(x) * Math.min(Math.abs(x) * vx, 250 * (bas * y + 20) / (bas * .95) - am * e * 2.1), bas * y, e]), decor(t, voit, fin) {      // toujours sur la route
        const y0 = -20, h = bas * .95, ciel = [['#FF6A3C', -1300], ['#FF863C', -haut * .78], ['#FFA440', -haut * .55], ['#FFC04C', -haut * .34], ['#FFD968', -haut * .16], ['', y0 + 1]]; for (let i = 0; i < 5; i++) if (ciel[i + 1][1] > -voit) pave(g, -1300, ciel[i][1], 2600, ciel[i + 1][1] - ciel[i][1] + 1, ciel[i][0]);
        lot('#FFF3B8', () => g.arc(0, y0 - 20, 285, 0, TAU)); forme(g, [[-1300, y0], [-980, -170], [-800, -80], [-590, -200], [-400, -70], [-290, -130], [-150, y0], [150, y0], [280, -120], [390, -60], [580, -210], [790, -90], [1000, -180], [1300, y0]], '#E4573B');
        pave(g, -1300, y0, 2600, 1400, '#F3A64E'); const cam = t / 95, y = z => y0 + h / z, R = 250, J = fin > .3 ? 26 : 14, bandes = [];
        for (let j = J; j >= 0; j--) { const k = Math.floor(cam) + j, a = .44 + (k - cam) * .5; if (k % 2 === 0 && a + .5 > .44) bandes.push([Math.max(.44, a), a + .5]); }
        lot('#EC993D', () => { for (const [a, b] of bandes) g.rect(-1300, y(b), 2600, y(a) - y(b)); }); const bout = .44 + J * .5;
        for (const [e, i, c, l] of [[1, 0, '#fff', null], [1, 0, '#FF4F4F', bandes]]) lot(c, () => { for (const d of [-1, 1]) for (const [a, b] of l || [[.44, bout]]) quatre(d * R / a, y(a), d * (R + 40) / a, y(a), d * (R + 40) / b, y(b), d * R / b, y(b)); });
        lot('#2A2A30', () => quatre(-R / .44, y(.44), R / .44, y(.44), R / bout, y(bout), -R / bout, y(bout))); lot('#fff', () => { for (const [a, b] of bandes) quatre(-9 / a, y(a), 9 / a, y(a), 9 / b, y(b), -9 / b, y(b)); });
        for (let j = fin > .3 ? 8 : 4; j >= 0; j--) { const k = Math.floor(cam / 3) + j, z = .5 + (k * 3 - cam) * .5; if (z < .42) continue; for (const d of [-1, 1]) { const x = d * (400 + 60 * hasard(k * 2 + d)) / z, b = y(z), e = 1 / z; if (Math.abs(x) - 130 * e > voit) continue; // palmiers
          g.save(); g.translate(x, b); g.scale(e * d, e); forme(g, [[-9, 0], [11, 0], [30, -150], [40, -250], [28, -250], [14, -150]], '#7A3520'); lot('#1D8A55', () => { for (const [a, l] of [[-2.9, 120], [-2.35, 128], [-1.5, 104], [-.75, 128], [-.15, 122], [.35, 96]]) { const u = Math.cos(a) * l, v = Math.sin(a) * l * .7; g.moveTo(34, -252); g.quadraticCurveTo(34 + u * .5, -252 + v - 44, 34 + u, -252 + v + 22); g.quadraticCurveTo(34 + u * .5, -252 + v - 6, 34, -252); } }); g.restore(); } }
      } },
      { habit: 'blocs', places: autour, decor(t, voit, fin) {
        const T = [['#59C44B', '#6AD35B', '#4AB03E'], ['#59C44B', '#6AD35B', '#4AB03E'], ['#59C44B', '#6AD35B', '#4AB03E'], ['#A66A3D', '#B4784A', '#935A31'], ['#84868F', '#94969F', '#74767F'], ['#5C5E67', '#696B74', '#50525A'], ['#3A3B42', '#45464E', '#313238'], ['#232328', '#2A2A30', '#1D1D22']];
        T.forEach((c, k) => { const a = 1420 * Math.pow(.75, k), b = a / 4, q = b / 8, net = b * fin > 20; if (a * .75 > voit) return; pave(g, -a, -a, 2 * a, 2 * a, c[0]); const joints = [];
          for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { if (i > 0 && i < 7 && j > 0 && j < 7) continue; const x = -a + i * b, y = -a + j * b, n = k * 100 + i * 11 + j, v = hasard(n); if (Math.hypot(Math.max(0, Math.abs(x + b / 2) - b / 2), Math.max(0, Math.abs(y + b / 2) - b / 2)) > voit) continue;
            if (v < .62) pave(g, x, y, b, b, v < .33 ? c[1] : c[2]); joints.push(x, y); if (!net) continue; g.fillStyle = v < .5 ? c[2] : c[1]; for (let m = 0; m < 4; m++) g.fillRect(x + Math.floor(hasard(n * 7 + m) * 7) * q, y + Math.floor(hasard(n * 13 + m) * 7) * q, q * (1 + (m & 1)), q);
            if (k > 3 && v > .84) { const o = v > .92 ? '#5CE6F2' : '#FFC93C'; pave(g, x + 2 * q, y + 2 * q, 2 * q, 2 * q, o); pave(g, x + 5 * q, y + 3 * q, q, 2 * q, o); pave(g, x + 3 * q, y + 5 * q, 2 * q, q, o); } }
          if (net) { g.strokeStyle = 'rgba(0,0,0,.13)'; g.lineWidth = b * .035; g.beginPath(); for (let i = 0; i < joints.length; i += 2) g.rect(joints[i], joints[i + 1], b, b); g.stroke(); }
          const e = a * .75, w = a * .05; lot('rgba(0,0,0,.42)', () => { g.rect(-e - .5, -e - .5, 2 * e + 1, 2 * e + 1); g.rect(-e + w, -e + w, 2 * e - 2 * w, 2 * e - 2 * w); }, 'evenodd'); });
        for (let i = 0; i < 3; i++) { const a = 236 - i * 34 + 6 * Math.sin(t / 150 - i); pave(g, -a, -a, 2 * a, 2 * a, 'rgba(212,255,63,.1)'); }
      } },
      { habit: 'combat', places: autour, decor(t) {
        pave(g, -1300, -1300, 2600, 2600, '#FFC93C'); const a0 = t / 2600; lot('#FFAE22', () => { for (let i = 0; i < 16; i++) { const a = a0 + i * TAU / 16; g.moveTo(0, 0); g.lineTo(Math.cos(a) * 1900, Math.sin(a) * 1900); g.lineTo(Math.cos(a + TAU / 32) * 1900, Math.sin(a + TAU / 32) * 1900); } });
        lot('#FF7A2F', () => { for (let i = 0; i < 46; i++) { const a = i * TAU / 46 + hasard(i) * .08, d = 330 + 210 * hasard(i + 9) + 40 * Math.sin(t / 70 + i * 1.7), e = .012 + .016 * hasard(i + 30); g.moveTo(Math.cos(a) * d, Math.sin(a) * d); g.lineTo(Math.cos(a - e) * 1900, Math.sin(a - e) * 1900); g.lineTo(Math.cos(a + e) * 1900, Math.sin(a + e) * 1900); } });
        const pic = (a1, a2, c, d) => lot(c, () => { const n = 14; for (let i = 0; i < 2 * n; i++) { const a = i * Math.PI / n + d, l = i % 2 ? a1 : a2 * (.86 + .28 * hasard(i)) * (1 + .05 * Math.sin(t / 60 + i * 2)); g.lineTo(Math.cos(a) * l, Math.sin(a) * l); } g.closePath(); }); pic(186, 330, ENCRE, .1); pic(172, 296, '#fff', .1);
      } },
      { habit: 'espace', places: autour, decor(t, voit) {
        pave(g, -1300, -1300, 2600, 2600, '#101217'); rond(g, 0, 0, 620, '#161920'); rond(g, 0, 0, 330, '#1F252F');
        const E = [[], [], [], []]; for (let i = 0; i < 90; i++) { const x = (hasard(i + 200) + t / 2600 * (.5 + hasard(i + 50))) % 1, d = 190 + 1100 * x * x; if (d < voit) E[i % 9 ? Math.min(2, Math.floor(x * 3)) : 3].push([hasard(i) * TAU, d, 6 + 70 * x]); }
        g.lineCap = 'round'; E.forEach((l, k) => { g.strokeStyle = k < 3 ? '#fff' : CITRON; g.globalAlpha = [.45, .9, 1, .9][k]; g.lineWidth = [3.5, 5, 6.5, 5][k]; g.beginPath(); for (const [a, d, m] of l) { const c = Math.cos(a), n = Math.sin(a); g.moveTo(c * d, n * d); g.lineTo(c * (d + m), n * (d + m)); } g.stroke(); }); g.globalAlpha = 1;
        const px = vx * .8, py = -haut * .8; rond(g, px, py, 118, '#FF7A2F'); g.save(); g.beginPath(); g.arc(px, py, 118, 0, TAU); g.clip(); pave(g, px - 130, py - 34, 260, 22, '#FF9A5C'); pave(g, px - 130, py + 20, 260, 34, '#E8621B'); g.restore(); g.strokeStyle = '#FFE1C7'; g.lineWidth = 13; g.beginPath(); g.ellipse(px, py, 186, 42, -.35, -.35, Math.PI + .35); g.stroke();
        const qx = -vx * .86, qy = bas * .82; rond(g, qx, qy, 84, '#35B6FF'); rond(g, qx - 26, qy - 20, 20, '#7CD0FF'); rond(g, qx + 30, qy + 24, 13, '#7CD0FF'); rond(g, -vx * .75, -haut * .86, 26, '#FF5C93');
      } }
    ];
    const monde = n => n <= 0 ? null : MONDES[(n - 1) % MONDES.length];

    const decor = (n, z, t) => { g.save(); g.scale(z * U, z * U); const m = monde(n); if (m) { m.decor(t, Math.min(1100, Math.hypot(W, H) * .57 / (z * U)), z * U); if (sombre) pave(g, -1300, -1300, 2600, 2600, 'rgba(0,0,0,.24)'); } else pave(g, -1300, -1300, 2600, 2600, sombre ? '#000' : '#fff'); g.restore(); };
    const equipe = (n, z, t, x) => { const m = monde(n); if (!m || x <= 0) return; g.save(); g.scale(z * U, z * U); m.places.forEach(([px, py, e = 1], i) => { const k = borne(x * 1.25 - i * .08); boule(px * k, py * k, am * e * k, EQUIPE[i], i, t, m.habit); }); g.restore(); };
    const chemin = (k, F, plein) => { g.save(); g.scale(k, k); g.translate(-COEUR[0], -COEUR[1]); plein(F); g.restore(); };
    const contour = (n, k, etoile, tour) => { chemin(k, P, F => { g.lineJoin = 'round'; g.strokeStyle = ENCRE; g.lineWidth = 27; g.stroke(F); g.strokeStyle = n <= 0 && !sombre ? ENCRE : CITRON; g.lineWidth = 11; g.stroke(F); });
      if (etoile > .01) { g.save(); g.rotate(tour); chemin(k * etoile, E, F => { g.lineJoin = 'round'; g.strokeStyle = ENCRE; g.lineWidth = 15; g.stroke(F); g.fillStyle = n <= 0 && !sombre ? '#fff' : CITRON; g.fill(F); }); g.restore(); } };

    /* p = profondeur : 0 = devant le premier logo, 1 = dans le premier jeu… */
    const dessine = (p, t, dehors = 1, dedans = 0, porte = null, ouvert = 0) => {      // dehors / dedans : les mates du jeu où l'on est, et ceux du jeu suivant
      net(); const n = Math.max(0, Math.floor(p)), f = p - n, k = g0 * Math.exp(LN * f), z2 = k / K, k2 = g0 * z2, tournee = m => { g.rotate(VIRE * (p - m)); };
      const eclot = m => { const e = m === n ? 1 : rebond(borne((f - .66) / .3)); return porte === m ? Math.max(e, ouvert) : e; }, etoile = m => { const e = m === n ? 1 - doux(borne((f - .1) / .32)) : borne((f - .8) / .2); return porte === m ? Math.min(e, 1 - ouvert) : e; };
      g.save(); g.translate(cx, cy);
      g.save(); tournee(n); decor(n, k / g0, t); g.restore();
      g.save(); tournee(n); g.save(); chemin(k, P, F => g.clip(F)); g.restore();
      /* ce qu'on voit par l'ouverture : le jeu suivant, et son propre logo au milieu */
      g.save(); g.scale(k, k); g.translate(-COEUR[0], -COEUR[1]); g.clip(P); g.translate(COEUR[0], COEUR[1]); g.scale(1 / k, 1 / k); g.rotate(-VIRE); decor(n + 1, z2, t);
      const e2 = eclot(n + 1); if (e2 > .02) { const q = k2 * e2; g.save(); g.scale(q, q); g.translate(-COEUR[0], -COEUR[1]); g.clip(P); g.translate(COEUR[0], COEUR[1]); g.scale(1 / q, 1 / q); g.rotate(-VIRE); decor(n + 2, q / K, t); g.restore(); if (porte === n + 1) perce(q, ouvert); contour(n + 1, q, etoile(n + 1), 0); }
      equipe(n + 1, z2, t, dedans); g.restore();
      if (porte === n) perce(k, ouvert); contour(n, k, etoile(n), f * 5); equipe(n, k / g0, t, dehors); g.restore(); g.restore();
    };
    const perce = (k, x) => { g.save(); g.globalCompositeOperation = 'destination-out'; g.globalAlpha = x; chemin(k, P, F => g.fill(F)); g.restore(); };
    if (s.calme) { dessine(1, 300); return {}; }

    const TOUR = 1020, DEBUT = 280; let p = 0, sortie = null, mo = 1, mi = 0;
    const phase = t => { const x = t < DEBUT ? 0 : ((t - DEBUT) / TOUR) % 1; mo = 1 - borne((x - .14) / .3); mi = borne((x - .72) / .27); };
    const marche = t => { if (t < DEBUT) return -.06 * Math.sin(Math.PI * borne((t - 60) / (DEBUT - 60)) * .5); const x = (t - DEBUT) / TOUR, n = Math.floor(x), f = x - n, a = doux(borne((f - .04) / .96)); return n === 0 ? -.06 * (1 - a) + a : n + a; };
    s.chaque = t => {
      if (!sortie) { p = marche(t); phase(t); dessine(p, t, mo, mi); return; }
      const x = Math.min(1, (t - sortie.t) / sortie.ms); p = sortie.de + (sortie.a - sortie.de) * Math.pow(x, 1.8); { const e = 1 - borne((t - sortie.t) / 230); dessine(Math.min(p, sortie.a - .0001), t, Math.min(sortie.mo, e), Math.min(sortie.mi, e), sortie.k, Math.min(1, (t - sortie.t) / 130)); } if (x >= 1 && !sortie.fait) { sortie.fait = true; sortie.fini(); }
    };
    dessine(0, 0);
    const partir = fini => { const f = p - Math.floor(p), k = Math.max(0, f < .42 ? Math.floor(p) : Math.floor(p) + 1); sortie = { t: s.t, de: p, k, a: k + 1, ms: f < .42 ? 620 : 720, mo, mi, fini }; s.ouvre(); s.animeAppli([{ scale: '.6' }, { scale: '1' }], sortie.ms + 100, { easing: 'cubic-bezier(.4,.1,.3,1)' }); };
    return { sortir: fini => s.dans(Math.max(0, 760 - s.t), () => partir(fini)) };
  }
});

/* 3C. Le tunnel — on file en vrille dans un tunnel qui a la forme du logo, derrière les quatre mates et leur traînée. Plus ça charge, plus la sortie est proche. */
ECRANS.push({
  id: 'tunnel', pastille: true,
  monter(r, s) {
    const { g, net } = s.toile(), { W, H } = s, sombre = s.o.mode === 'sombre', P = new Path2D(LOGO), E = new Path2D(ETOILE), cx = W / 2, cy = H * .455;
    const F = Math.max(W, H) * 1.18 / LARGEUR_LOGO, couvre = tailleQuiCouvre(ETOILE, W, H, cx, cy);                       // F : taille du logo à une longueur de nous
    const MUR = sombre ? ['#09090A', '#141417'] : ['#D4FF3F', '#C4EF2B'], JOINT = sombre ? '#D4FF3F' : '#141416', FOND = sombre ? '#000000' : '#6F9100', BOUT = sombre ? '#D4FF3F' : '#141416', TROU = sombre ? '#0A0A0B' : '#FFFFFF', TRAITS = sombre ? EQUIPE : ['#FFFFFF', '#FF7A2F', '#1E9BF0', '#FF4F8B'];
    const PAS = .48, LOIN = 13, BOSSES = [[-3.4, -116], [120, -14.7], [6.6, 117], [-116, 13.9]];                             // le creux des 4 bosses du logo
    const virage = u => [.62 * Math.sin(u * .24) + .24 * Math.sin(u * .41 + 1.2), .5 * Math.sin(u * .19 + .6) + .2 * Math.cos(u * .33)], VRILLE = .17;
    const DEVANT = F * 120 / Math.min(W * .35, H * .29);                                                                    // à quelle distance volent les mates, pour qu'on les voie tous
    let cam = 0, bout = LOIN, roulis = 0;
    /* à la distance z : où est le milieu du tunnel à l'écran, sa taille, et de combien il a tourné */
    const point = z => { const a = virage(cam), b = virage(cam + z), d = virage(cam + .4), k = F * 151 / z; return [cx + (b[0] - a[0] - (d[0] - a[0]) * 2.5 * z * .8) * k, cy + (b[1] - a[1] - (d[1] - a[1]) * 2.5 * z * .8) * k, F / z, VRILLE * z + roulis]; };
    const pose = (z, e = 1) => { const [x, y, k, a] = point(z); g.translate(x, y); g.rotate(a); g.scale(k * e, k * e); g.translate(-COEUR[0], -COEUR[1]); };

    const dessine = (t, ouvert = 0) => {
      net(); g.fillStyle = MUR[0]; g.fillRect(0, 0, W, H);
      for (let j = Math.floor(cam / PAS) + 1; ; j++) {      // les anneaux, du plus près au plus loin
        const z = j * PAS - cam; if (z < .12) continue; if (z > bout) break;
        const loin = borne((z - 1.2) / LOIN * 1.25), joint = j % 4 === 0;
        if (joint) { g.save(); pose(z); g.fillStyle = sombre ? melange(JOINT, '#3E4D0C', loin) : JOINT; g.fill(P); g.restore(); }
        g.save(); pose(z, joint ? .962 : 1); g.fillStyle = melange(MUR[j & 1], FOND, loin * .85); g.fill(P); g.restore();
      }
      /* des éclats qui nous frôlent */
      g.lineCap = 'round'; for (let i = 0; i < 20; i++) { const x = (hasard(i) + t / (760 + 420 * hasard(i + 60))) % 1, z = 9 * Math.pow(.02, x); if (z > bout * .8) continue; const q = hasard(i + 20) * TAU, d = 84 + 22 * hasard(i + 40), [x0, y0, k] = point(z), [x1, y1, k1] = point(z * 1.22); g.strokeStyle = '#fff'; g.globalAlpha = .75 * borne(x * 4); g.lineWidth = Math.min(4.5, k * 1.6); g.beginPath(); g.moveTo(x1 + Math.cos(q) * d * k1, y1 + Math.sin(q) * d * k1); g.lineTo(x0 + Math.cos(q) * d * k, y0 + Math.sin(q) * d * k); g.stroke(); } g.globalAlpha = 1;
      /* au bout : le logo, et son étoile est la sortie */
      g.save(); pose(bout); if (!sombre) { g.lineJoin = 'round'; g.strokeStyle = ENCRE; g.lineWidth = 14; g.stroke(P); } g.fillStyle = sombre ? BOUT : melange(BOUT, CITRON, ouvert); g.fill(P); g.fillStyle = TROU; g.fill(E); if (ouvert) { g.globalCompositeOperation = 'destination-out'; g.globalAlpha = ouvert; g.fill(E); } g.restore();
      /* les mates, chacun dans sa bosse, avec sa traînée */
      const place = (b, z) => { const [x, y, k, a] = point(z), c = Math.cos(a), n = Math.sin(a), [u, v] = BOSSES[b]; return [x + (u * c - v * n) * k, y + (u * n + v * c) * k, k]; };
      const ordre = [0, 1, 2, 3].map(b => { const z = Math.min(bout * .93, DEVANT * (1 + .2 * Math.sin(t / 620 + b * 1.9) + .13 * Math.sin(t / 270 + b * 2.7) - (1 - freine(borne(t / 700))) * .92) + fuite * (4 + b)); return [b, Math.max(.2, z)]; }).sort((a, b) => b[1] - a[1]);
      for (const [b, z] of ordre) {
        const N = 16, A = [], B = []; for (let i = 0; i <= N; i++) { const q = i / N, zz = z * Math.pow(.13, q), p = place(b, zz), o = place(b, zz * .97), dx = o[0] - p[0], dy = o[1] - p[1], d = Math.hypot(dx, dy) || 1, l = p[2] * 14 * Math.pow(1 - q, 1.5); A.push([p[0] - dy / d * l, p[1] + dx / d * l]); B.unshift([p[0] + dy / d * l, p[1] - dx / d * l]); }
        forme(g, A.concat(B), TRAITS[b]); const [x, y, k] = place(b, z), a = k * 25; g.save(); g.translate(x, y); if (!sombre) rond(g, 0, 0, a * 1.12, ENCRE); rond(g, 0, 0, a, TRAITS[b]); if (a > 3) regard(g, a, .1 * Math.sin(t / 300 + b), .04, (t / 1000 + b * .7) % 2.1 < .12 ? 1 : 0); g.restore();
      }
    };
    let fuite = 0; if (s.calme) { cam = 2.2; bout = 5; dessine(900); return {}; }

    let vise = LOIN, sortie = null;
    const VITESSE = 6.2;
    s.chaque = (t, dt) => {
      const d = Math.min(60, dt) / 1000;
      if (!sortie) { cam += VITESSE * d * borne(t / 450 + .25); bout += (vise - bout) * (1 - Math.exp(-d * 2.6)); roulis = -.16 * cam * .5 + .1 * Math.sin(t / 700); dessine(t); return; }
      const x = Math.min(1, (t - sortie.t) / sortie.ms); cam += VITESSE * d * (1 + 1.6 * x); fuite = x * x * 1.6;
      bout = Math.exp(entre(Math.log(sortie.de), Math.log(sortie.a), Math.pow(x, 1.35))); roulis = entre(sortie.r, sortie.droit, doux(x)); dessine(t, borne((t - sortie.t) / 120)); if (x >= 1 && !sortie.fait) { sortie.fait = true; sortie.fini(); }
    };
    dessine(0);
    const partir = fini => { sortie = { t: s.t, de: bout, a: F / couvre, r: roulis, droit: Math.round(roulis / (Math.PI / 2)) * Math.PI / 2, ms: 720, fini }; s.ouvre(); s.animeAppli([{ scale: '.6' }, { scale: '1' }], 820, { easing: 'cubic-bezier(.4,.1,.3,1)' }); };
    return { etape(n) { vise = [LOIN, 10, 7.4, 5.4][n]; }, sortir: fini => s.dans(Math.max(0, 720 - s.t), () => partir(fini)) };
  }
});

/* 6. Le largage — l'escouade saute au-dessus de l'île-logo. Plus ça charge, plus le sol est proche. Si ça traîne, les parachutes s'ouvrent. À la fin, plongeon dans le lac en étoile : c'est l'appli. */
ECRANS.push({
  id: 'largage', pastille: true,
  monter(r, s) {
    r.innerHTML = '<p class="e-alti"><b></b> m</p>';
    const { g, net: prepare } = s.toile(), net = () => { net.q = prepare(); }, { W, H } = s, sombre = s.o.mode === 'sombre', P = new Path2D(LOGO), E = new Path2D(ETOILE), cx = W / 2, cy = H * .47, M = Math.min(W, H * .6);
    const C = sombre ? { mer: '#07090C', fond: '#10171F', ecume: '#2B3643', sable: '#F4F4F5', herbe: '#D4FF3F', bois: '#86AD18', bois2: '#A5CF22', route: '#141416', nuage: '#262A31', ombre: '#1A1D22', noir: 'rgba(0,0,0,.35)', vague: '#1B232C' }
      : { mer: '#35B6FF', fond: '#7ED2FF', ecume: '#FFFFFF', sable: '#FFE49C', herbe: '#C4EF33', bois: '#2FA45B', bois2: '#46BF70', route: '#4A4C55', nuage: '#FFFFFF', ombre: '#D3EDFC', noir: 'rgba(0,60,110,.2)', vague: '#7ED2FF' };
    const Z0 = M * .5 / LARGEUR_LOGO, Z1 = M * 1.75 / LARGEUR_LOGO, ZF = tailleQuiCouvre(ETOILE, W, H, cx, cy), HAUT = 3000, alti = r.querySelector('.e-alti b');
    const ARBRES = Array.from({ length: 34 }, (_, i) => i < 22 ? [-97 + 40 * (hasard(i) - .5) * 1.7, 12 + 60 * (hasard(i + 50) - .5) * 1.1, 6 + 4 * hasard(i + 90)] : [[-34, -122, 6], [28, -118, 7], [36, -82, 5], [-42, -74, 7], [72, 28, 6], [126, 18, 6], [130, -34, 7], [66, -46, 5], [-40, 74, 6], [-34, 122, 7], [46, 116, 6], [50, 72, 5]][i - 22]);
    const VAGUES = Array.from({ length: 60 }, (_, i) => { const a = hasard(i) * TAU, d = 190 + 620 * Math.sqrt(hasard(i + 70)); return [Math.cos(a) * d, Math.sin(a) * d, hasard(i + 140)]; });

    /* la terre ferme : elle ne bouge pas, on la dessine une seule fois */
    let TERRE = null; const terre = g => {
      g.save(); g.translate(-COEUR[0], -COEUR[1]); g.lineJoin = 'round';
      g.fillStyle = C.herbe; g.fill(P); g.strokeStyle = C.sable; g.lineWidth = 21; g.stroke(P); g.restore();
      /* la route fait le tour du lac */
      g.save(); g.scale(.6, .6); g.translate(-COEUR[0], -COEUR[1]); g.strokeStyle = C.route; g.lineWidth = 15; g.stroke(P); g.strokeStyle = '#fff'; g.lineWidth = 1.8; g.setLineDash([9, 9]); g.stroke(P); g.setLineDash([]); g.restore();
      /* le terrain, le village, les conteneurs, la forêt */
      g.save(); g.translate(107, -14); g.rotate(-.08); pave(g, -15, -24, 34, 52, C.noir); pave(g, -18, -27, 34, 52, '#2FA45B'); g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.strokeRect(-15.5, -24.5, 29, 47); g.beginPath(); g.moveTo(-15.5, -1); g.lineTo(13.5, -1); g.moveTo(5, -1); g.arc(-1, -1, 6, 0, TAU); g.rect(-8, -24.5, 14, 8); g.rect(-8, 14.5, 14, 8); g.stroke(); g.restore();
      for (const [x, y, a, c, d] of [[-14, -112, .2, '#FF7A2F', '#E05F18'], [9, -119, -.25, '#35B6FF', '#1C95DB'], [20, -101, .5, '#FF5C93', '#DD3D75'], [-24, -92, -.4, '#fff', '#D9DAE0'], [-3, -99, .1, '#FFC93C', '#E9AB13']]) { g.save(); g.translate(x, y); g.rotate(a); pave(g, -6, -4, 17, 13, C.noir); pave(g, -8.5, -6.5, 17, 6.5, c); pave(g, -8.5, 0, 17, 6.5, d); g.restore(); }
      for (const [x, y, a, c] of [[-14, 104, 0, '#35B6FF'], [-14, 111, 0, '#FF7A2F'], [8, 103, 1.57, '#FF5C93'], [16, 103, 1.57, '#fff'], [26, 112, .3, '#FF7A2F'], [-6, 122, .1, '#FFC93C'], [14, 122, 0, '#35B6FF']]) { g.save(); g.translate(x, y); g.rotate(a); pave(g, -7, -1, 18, 6, C.noir); pave(g, -9, -3, 18, 6, c); for (let i = -7; i < 8; i += 3) pave(g, i, -3, .7, 6, 'rgba(0,0,0,.18)'); g.restore(); }
      for (const [x, y, a] of ARBRES) rond(g, x + a * .35, y + a * .5, a, C.noir); for (const [x, y, a] of ARBRES) { rond(g, x, y, a, C.bois); rond(g, x - a * .2, y - a * .25, a * .62, C.bois2); }
    };
    /* l'île vue d'en haut, dans le repère du logo */
    const ile = (t, ouvert, z) => {
      for (const [x, y, q] of VAGUES) { g.strokeStyle = C.vague; g.lineWidth = 3; g.lineCap = 'round'; const l = 9 + 7 * Math.sin(t / 420 + q * 9); g.beginPath(); g.moveTo(x - l, y); g.quadraticCurveTo(x - l / 2, y - 5, x, y); g.quadraticCurveTo(x + l / 2, y + 5, x + l, y); g.stroke(); }
      for (const [x, y, a, c, v] of [[-196, -96, .5, '#FF7A2F', 1], [188, 128, -2.5, '#FF5C93', 1.4]]) { const d = (t / 90 * v) % 60; g.save(); g.translate(x, y); g.rotate(a); g.translate(d, 0); forme(g, [[-8, -2], [-70, -17], [-62, 0], [-70, 17], [-8, 2]], C.ecume); coins(g, -13, -7, 26, 14, 7, '#fff'); coins(g, -7, -4, 13, 8, 3, c); g.restore(); }
      g.save(); g.translate(-COEUR[0], -COEUR[1]); g.lineJoin = 'round';
      for (const [l, c] of [[92 + 4 * Math.sin(t / 520), C.fond], [50 + 5 * Math.sin(t / 380), C.ecume], [38 + 3 * Math.sin(t / 380 + .6), C.fond]]) { g.strokeStyle = c; g.lineWidth = l; g.stroke(P); }
      g.restore();
      if (z <= Z1 * 1.2) { TERRE = TERRE || garde(344, 344, 172, 172, Z1 * Math.max(1, net.q), terre); g.drawImage(TERRE, -172, -172, 344, 344); } else terre(g);
      /* le lac */
      g.save(); g.translate(-COEUR[0], -COEUR[1]); g.lineJoin = 'round'; g.strokeStyle = C.sable; g.lineWidth = 13; g.stroke(E); g.fillStyle = sombre ? '#0A0A0B' : C.mer; g.fill(E); if (!ouvert) { g.save(); g.clip(E); g.translate(...COEUR); g.strokeStyle = sombre ? '#D4FF3F' : '#fff'; g.lineWidth = 1.6; for (let i = 0; i < 2; i++) { const q = (t / 1100 + i / 2) % 1; g.globalAlpha = 1 - q; g.beginPath(); g.arc(0, 0, 4 + 44 * q, 0, TAU); g.stroke(); } g.restore(); }
      else { g.globalCompositeOperation = 'destination-out'; g.globalAlpha = ouvert; g.fill(E); } g.restore();
    };

    /* les nuages montent vers nous : ils passent entre les mates, jamais devant un visage */
    const NUAGES = Array.from({ length: 11 }, (_, i) => { const axe = i % 3 < 2; return { a: axe ? (i * 3 % 4) * TAU / 4 + (hasard(i) - .5) * .5 : TAU / 8 + i * TAU / 4 + (hasard(i) - .5), d: axe ? 118 + 40 * hasard(i + 9) : 205 + 60 * hasard(i + 9), q: i / 11, m: i % 2 ? -1 : 1 }; });
    const NUAGE = garde(112, 72, 56, 36, 2.2, g => { for (const [dx, dy, c] of [[2, 5, C.ombre], [0, 0, C.nuage]]) for (const [x, y, a] of [[-34, 4, 17], [-14, -8, 24], [13, -4, 21], [35, 6, 14], [4, 9, 20], [-20, 10, 15]]) rond(g, x + dx, y + dy, a, c); });
    const nuages = (x, force, devant) => { for (const n of NUAGES) { const q = (n.q + x) % 1, e = .1 * Math.exp(q * 3.5) * M / 360, A = borne((1 - q) * 4) * borne((q - .08) * 7) * force; if (A < .02 || (q > .56) !== devant) continue; g.save(); g.globalAlpha = A * .96; g.translate(cx + Math.cos(n.a) * n.d * e * 1.5, cy + Math.sin(n.a) * n.d * e * 1.7); g.scale(e * n.m, e); g.drawImage(NUAGE, -56, -36, 112, 72); g.restore(); } };

    const mates = (t, f) => {      // f : { ouvert: parachutes 0→1, atterrit: 0→1, entree: 0→1 }
      const ray = M * (s.tel ? .315 : .36), a = M * .062, BORD = M * .0065, sol = .06 + .3 * alt / HAUT;
      /* leur ombre au sol, qui se rapproche en descendant */
      if (!f.atterrit) EQUIPE.forEach((c, i) => { const q = i * TAU / 4 + TAU / 8 + .16 * Math.sin(t / 900) + .05 * Math.sin(t / 260 + i), e = freine(borne(f.entree * 1.5 - i * .14)), l = ray * entre(2.6, 1, e) * .8; ovale(g, cx + Math.cos(q) * l + sol * M * .3, cy + Math.sin(q) * l * 1.12 + sol * M * .5, a * (1.5 - sol * 2), a * (1.2 - sol * 1.7), C.noir); });
      EQUIPE.forEach((c, i) => {
        const q = i * TAU / 4 + TAU / 8 + .16 * Math.sin(t / 900) + .05 * Math.sin(t / 260 + i), e = freine(borne(f.entree * 1.5 - i * .14)), l = ray * (1 + .07 * Math.sin(t / 340 + i * 2)) * entre(2.6, 1, e) * (1 - freine(f.atterrit) * .97), x = cx + Math.cos(q) * l, y = cy + Math.sin(q) * l * 1.12, z = (1 - f.atterrit * .82) * entre(1.9, 1, e), p = f.ouvert > 0 ? rebond(borne(f.ouvert * 1.5 - i * .16)) : 0;
        g.save(); g.translate(x, y); g.scale(z, z);
        if (p > .01) { g.strokeStyle = sombre ? '#fff' : ENCRE; g.lineWidth = 1.3; g.globalAlpha = .55; g.beginPath(); for (const d of [-.8, -.3, .3, .8]) { g.moveTo(0, a * 1.05); g.lineTo(d * a * 1.7 * p, -a * .5); } g.stroke(); g.globalAlpha = 1; }
        g.save(); g.translate(0, a * 1.25 * p); g.scale(1 - .22 * p, 1 - .22 * p); g.rotate(.12 * Math.sin(t / 210 + i)); g.lineCap = 'round';
        for (const [m, n, k] of [[-1, -1, 0], [1, -1, 1], [-1, 1, 2], [1, 1, 3]]) { const v = Math.sin(t / 46 + k * 1.9 + i) * .13 * (1 - p), b = Math.atan2(n * .92, m) + v; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(b) * a * 1.62, Math.sin(b) * a * 1.62); g.strokeStyle = ENCRE; g.lineWidth = a * .5 + BORD * 2; g.stroke(); g.strokeStyle = c; g.lineWidth = a * .5; g.stroke(); }
        rond(g, 0, 0, a + BORD, ENCRE); for (const [m, n, k] of [[-1, -1, 0], [1, -1, 1], [-1, 1, 2], [1, 1, 3]]) { const v = Math.sin(t / 46 + k * 1.9 + i) * .13 * (1 - p), b = Math.atan2(n * .92, m) + v; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(b) * a * 1.3, Math.sin(b) * a * 1.3); g.stroke(); } rond(g, 0, 0, a, c); regard(g, a, .08 * Math.sin(t / 500 + i), p > .5 ? -.2 : 0, (t / 1000 + i * .63) % 2.2 < .12 ? 1 : 0); g.restore();
        if (p > .01) { const R = a * 1.95 * p; g.save(); g.translate(0, -a * .75 * p); g.rotate(.2 * Math.sin(t / 700 + i * 1.3) + i); rond(g, 0, 0, R * .95 + BORD, ENCRE); for (let k = 0; k < 8; k++) rond(g, Math.cos((k + .5) * TAU / 8) * R * .93, Math.sin((k + .5) * TAU / 8) * R * .93, R * .345 + BORD, ENCRE); for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? '#fff' : c; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R, k * TAU / 8, (k + 1) * TAU / 8); g.closePath(); g.fill(); } for (let k = 0; k < 8; k++) rond(g, Math.cos((k + .5) * TAU / 8) * R * .93, Math.sin((k + .5) * TAU / 8) * R * .93, R * .345, k % 2 ? '#fff' : c); for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? '#fff' : c; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R * .95, k * TAU / 8, (k + 1) * TAU / 8); g.closePath(); g.fill(); } rond(g, 0, 0, R * .16, ENCRE); g.restore(); }
        g.restore();
      });
    };

    let alt = HAUT, vise = 2350, sortie = null, air = 0, para = 0, ouvre = false, depuis = 0; const zoom = a => Math.exp(entre(Math.log(Z1), Math.log(Z0), a / HAUT));
    const dessine = (t, z, f, ouvert = 0, force = 1) => { net(); g.fillStyle = C.mer; g.fillRect(0, 0, W, H); g.save(); g.translate(cx, cy); g.rotate(f.tour); g.scale(z, z); ile(t, ouvert, z); g.restore(); nuages(air, force, false); mates(t, f); nuages(air, force, true); };
    const affiche = a => { const x = String(Math.round(a)); alti.textContent = x.length > 3 ? x.slice(0, -3) + '\u202f' + x.slice(-3) : x; };
    if (s.calme) { r.querySelector('.e-alti').remove(); dessine(300, zoom(1100), { ouvert: 0, atterrit: 0, entree: 1, tour: 0 }, 0, .0); return {}; }
    s.chaque = (t, dt) => {
      const d = Math.min(60, dt) / 1000, tour = .22 * Math.sin(t / 2600);
      if (!sortie) { depuis += dt; alt += (vise - alt) * (1 - Math.exp(-d * 1.7)); if (!ouvre && t > 2300 && depuis > 700) ouvre = true; if (ouvre) para = Math.min(1, para + d * 2.4); air += d * entre(.62, .3, para); affiche(alt); dessine(t, zoom(alt), { ouvert: para, atterrit: 0, entree: borne(t / 620), tour }); return; }
      const x = Math.min(1, (t - sortie.t) / sortie.ms), e = Math.pow(x, 1.7); air += d * 1.3; affiche(sortie.alt * (1 - freine(borne(x * 1.7))));
      dessine(t, Math.exp(entre(Math.log(sortie.z), Math.log(ZF), e)), { ouvert: para, atterrit: borne(x * 1.9), entree: borne(t / 620), tour: sortie.tour * (1 - doux(x)) }, borne((t - sortie.t) / 130), 1 - borne(x * 1.6)); if (x >= 1 && !sortie.fait) { sortie.fait = true; sortie.fini(); }
    };
    affiche(alt); dessine(0, zoom(alt), { ouvert: 0, atterrit: 0, entree: 0, tour: 0 });
    const partir = fini => { sortie = { t: s.t, z: zoom(alt), alt, tour: .22 * Math.sin(s.t / 2600), ms: 760, fini }; s.ouvre(); s.anime(r.querySelector('.e-alti'), [{ opacity: 1 }, { opacity: 0 }], 200, { delay: 260 }); s.animeAppli([{ scale: '.6' }, { scale: '1' }], 840, { easing: 'cubic-bezier(.4,.1,.3,1)' }); };
    return { etape(n) { vise = [2350, 1650, 1000, 420][n]; depuis = 0; }, sortir: fini => s.dans(Math.max(0, 760 - s.t), () => partir(fini)) };
  }
});

/* 8. Le circuit — les quatre mates font la course, chrono en marche. Quand c'est prêt, on prend de la hauteur : le circuit, c'était le logo. Drapeau à damier, et l'appli est là. */
ECRANS.push({
  id: 'circuit', pastille: true,
  monter(r, s) {
    r.innerHTML = '<p class="e-chrono"><i></i><i></i><i></i><b></b></p>';
    const { g, net } = s.toile(), { W, H } = s, sombre = s.o.mode === 'sombre', E = new Path2D(ETOILE), chrono = r.querySelector('.e-chrono b'), feux = [...r.querySelectorAll('.e-chrono i')];
    const C = sombre ? { dehors: ['#0C0C0E', '#121215', '#18181C'], dedans: ['#D4FF3F', '#C6F02F', '#B8E121'], route: '#26262B', marque: '#F4F4F5', bord: ['#F4F4F5', '#FF5C93'], lac: '#0C0C0E', arbre: ['#7FA312', '#96BD1C'], tribune: '#2C2C31' }
      : { dehors: ['#FFFFFF', '#F1F1F4', '#E6E6EB'], dedans: ['#D4FF3F', '#C6F02F', '#B8E121'], route: '#2B2B31', marque: '#FFFFFF', bord: ['#FFFFFF', '#FF4F4F'], lac: '#141416', arbre: ['#7FB01A', '#97C828'], tribune: '#141416' };
    /* la piste : le contour du logo, découpé en petits pas ; on ne trace que les morceaux qu'on voit */
    const N = 600, { L, pts } = contour(N), pt = i => pts[((i % N) + N) % N], BOUTS = 60, PAR = N / BOUTS, UN = L / BOUTS;
    const piste = (u, l = 0) => { const q = (((u % L) + L) % L) / L * N, i = Math.floor(q), f = q - i, a = pt(i), b = pt(i + 1), c = pt(i - 3), d = pt(i + 4), n = Math.atan2(d[1] - c[1], d[0] - c[0]); return [entre(a[0], b[0], f) + Math.sin(n) * l, entre(a[1], b[1], f) - Math.cos(n) * l, n]; };      // l > 0 : vers l'intérieur
    const ligne = (a, b, l, pas) => { const p = new Path2D(); for (let u = a, i = 0; u < b; u += pas, i++) { const [x, y] = piste(u, l); i ? p.lineTo(x, y) : p.moveTo(x, y); } return p; };
    const S0 = s.tel ? W / 78 : Math.max(W / 165, H / 104), SF = Math.min(s.tel ? 270 : 400, H * .5) / LARGEUR_LOGO, DEPART = L * .335, TURBO = [.148, .402, .652, .9].map(x => x * L), GRADINS = [[.19, .29], [.445, .53], [.69, .79], [.945, 1.035]];   // les gradins sont sur l'extérieur des quatre bosses
    const PRE = ligne(0, L, 0, 3), HERBE = [ligne(0, L, 30, 4), ligne(0, L, 43, 4)], TRIBUNES = GRADINS.map(([a, b]) => ({ p: ligne(a * L - 2, b * L + 2, -29.5, 3), m: piste((a + b) / 2 * L, -29.5) }));
    const FOULE = [[], [], [], []]; { let n = 0; for (const [a, b] of GRADINS) for (let u = a * L; u < b * L; u += 3.1) for (let k = 0; k < 3; k++) { const [x, y] = piste(u + k * 1.2, -25 - k * 4.6); FOULE[Math.floor(hasard(n) * 4)].push([x, y, n++]); } }
    const ARBRES = Array.from({ length: 26 }, (_, i) => { const [x, y] = piste(hasard(i) * L, 26 + 9 * hasard(i + 30)); return [x, y, 3.2 + 2.6 * hasard(i + 60)]; }).filter(([x, y]) => Math.hypot(x - COEUR[0], y - COEUR[1]) > 62);

    const kart = (c, i, t, turbo) => { g.scale(.93, .93);
      const j = Math.sin(t / 28 + i * 2) * .12; coins(g, -5.6, -3.4, 12.4, 8.4, 2.4, 'rgba(0,0,0,.32)');
      if (turbo > 0) { const l = 5 + 3.4 * Math.abs(Math.sin(t / 24 + i)); forme(g, [[-5.6, -1.9], [-5.6 - l * turbo, 0], [-5.6, 1.9]], '#FFC93C'); forme(g, [[-5.6, -1], [-5.6 - l * .55 * turbo, 0], [-5.6, 1]], '#fff'); }
      for (const [x, y] of [[-3.9, -3.5], [-3.9, 3.5], [3.8, -3.3], [3.8, 3.3]]) coins(g, x - 1.7, y - 1.05, 3.4, 2.1, .7, '#0B0B0D'); coins(g, -5.4, -2.5, 11.8, 5, 2.2, '#fff'); coins(g, 3, -1.7, 3.8, 3.4, 1.4, c); coins(g, -6.4, -3.5, 1.7, 7, .7, c);
      rond(g, -.3, j, 3.35, ENCRE); rond(g, -.3, j, 3.05, c); const clin = (t / 1000 + i * .7) % 2.3 < .12 ? .2 : 1; for (const d of [-1, 1]) ovale(g, .95, j + d * .95, .68 * clin, .4, ENCRE);
    };
    /* où est chaque kart : chacun sa file, et ils se doublent sans arrêt */
    const place = (i, t, u) => { const d = borne(u / 90), l = [-11.2, -2.9, 2.9, 11.2][i] + .5 * Math.sin(t / 330 + i * 2) * d, avance = [-7, 4, -13, -1][i] * (1 - d) + d * [16 * Math.sin(t / 700), 11 + 5 * Math.sin(t / 420), -9 + 5 * Math.sin(t / 510 + 2), 17 * Math.sin(t / 620 + 2.4)][i]; return [DEPART - 12 + u + avance, l]; };

    const dessine = (t, u, cam, z, drap = 0) => {
      net(); g.fillStyle = C.dehors[0]; g.fillRect(0, 0, W, H); g.save(); g.translate(W / 2, H * .47); g.scale(z, z); g.translate(-cam[0], -cam[1]); g.lineJoin = 'bevel';
      const vx = W / 2 / z, vy = H * .54 / z, vu = (x, y, a) => Math.abs(x - cam[0]) < vx + a && Math.abs(y - cam[1]) < vy + a;
      const trace = (marge, pas) => { const vois = Array.from({ length: BOUTS }, (_, b) => { const m = pt(b * PAR + PAR / 2); return vu(m[0], m[1], marge); }), d = vois.indexOf(false); g.beginPath(); let suit = false; for (let c = 0; c < BOUTS; c++) { const b = (c + Math.max(0, d)) % BOUTS; if (!vois[b]) { suit = false; continue; } if (!suit) { const a = pt(b * PAR); g.moveTo(a[0], a[1]); } suit = true; for (let i = pas; i <= PAR; i += pas) { const a = pt(b * PAR + i); g.lineTo(a[0], a[1]); } } if (d < 0) g.closePath(); };
      /* le sol : des bandes qui suivent la piste, dehors et dedans */
      trace(82, 2); for (const [l, c] of [[140, 1], [98, 2]]) { g.strokeStyle = C.dehors[c]; g.lineWidth = l; g.stroke(); }
      g.fillStyle = C.dedans[0]; g.fill(PRE); g.fillStyle = C.dedans[2]; g.fill(HERBE[0]); g.fillStyle = C.dedans[0]; g.fill(HERBE[1]);
      if (vu(COEUR[0], COEUR[1], 62)) { g.fillStyle = C.lac; g.fill(E); }
      for (const [x, y, a] of ARBRES) if (vu(x, y, 8)) { rond(g, x + a * .4, y + a * .5, a, 'rgba(0,0,0,.18)'); rond(g, x, y, a, C.arbre[0]); rond(g, x - a * .2, y - a * .25, a * .6, C.arbre[1]); }
      /* les tribunes */
      g.lineCap = 'round'; g.strokeStyle = C.tribune; g.lineWidth = 17; for (const q of TRIBUNES) if (vu(q.m[0], q.m[1], 66)) g.stroke(q.p);
      FOULE.forEach((f, c) => { g.fillStyle = EQUIPE[c]; g.beginPath(); for (const [x, y, n] of f) if (vu(x, y, 3)) { const h = y + Math.sin(t / 95 + n * 1.3) * .6; g.moveTo(x + 1.75, h); g.arc(x, h, 1.75, 0, TAU); } g.fill(); });
      /* la piste, ses bordures et ses marques */
      g.lineCap = 'butt'; trace(34, z > 3 ? 1 : 2); g.strokeStyle = C.bord[0]; g.lineWidth = 36.5; g.stroke(); g.strokeStyle = C.bord[1]; g.setLineDash([UN / 2, UN / 2]); g.stroke(); g.setLineDash([]); g.strokeStyle = C.route; g.lineWidth = 31; g.stroke(); g.strokeStyle = C.marque; g.lineWidth = .9; g.setLineDash([7, UN - 7]); g.stroke(); g.setLineDash([]);
      const repere = (v, f) => { const [x, y, a] = piste(v); if (!vu(x, y, 22)) return; g.save(); g.translate(x, y); g.rotate(a); f(); g.restore(); };
      repere(DEPART, () => { pave(g, 0, -15.5, 9.3, 31, '#fff'); for (let i = 0; i < 10; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2 === 0) pave(g, j * 3.1, -15.5 + i * 3.1, 3.1, 3.1, ENCRE); });
      for (const v of TURBO) repere(v, () => { for (let k = 0; k < 3; k++) { g.globalAlpha = .35 + .65 * Math.max(0, Math.sin(t / 110 - k * .9)); forme(g, [[k * 7, -6], [k * 7 + 4, -6], [k * 7 + 9, 0], [k * 7 + 4, 6], [k * 7, 6], [k * 7 + 5, 0]], CITRON); } g.globalAlpha = 1; });
      const K = EQUIPE.map((c, i) => { const [v, l] = place(i, t, u), [x, y, a] = piste(v, l), [, , b] = piste(v + 8, l); return { c, i, v, l, x, y, a: a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * .55 }; });
      if (sombre) for (const k of K) { g.save(); g.translate(k.x, k.y); g.rotate(k.a); const f = g.createLinearGradient(5, 0, 46, 0); f.addColorStop(0, 'rgba(255,248,205,.5)'); f.addColorStop(1, 'rgba(255,248,205,0)'); forme(g, [[5, -2.4], [46, -13], [46, 13], [5, 2.4]], f); g.restore(); }
      /* la poussière derrière les roues */
      if (u > 4) for (const k of K) for (let j = 0; j < 5; j++) { const q = ((t / 420 + j / 5 + k.i * .13) % 1), [x, y] = piste(k.v - 7 - q * 20, k.l + (j % 2 ? 2.6 : -2.6)); g.globalAlpha = .42 * (1 - q); rond(g, x, y, 1.1 + 2.6 * q, '#fff'); } g.globalAlpha = 1;
      for (const k of K) { const w = ((k.v % L) + L) % L; let turbo = 0; for (const v of TURBO) { const d = ((w - v) % L + L) % L; if (d < 110) turbo = Math.max(turbo, 1 - d / 110); } if (t > 150 && t < 800) turbo = Math.max(turbo, 1 - (t - 150) / 650); g.save(); g.translate(k.x, k.y); g.rotate(k.a); kart(k.c, k.i, t, turbo); g.restore(); }
      g.restore(); if (drap > 0) drapeau(t, drap);
    };
    /* le drapeau à damier traverse l'écran ; derrière lui, l'appli */
    const drapeau = (t, x) => {
      const R = Math.hypot(W, H) / 2, q = Math.max(W, H) / (s.tel ? 10 : 11), B = q * 4, f = -R - q + (2 * R + B + 2 * q) * x, n = Math.ceil(R / q) + 1, onde = y => f + q * .42 * Math.sin(y / q * 1.15 + t / 62); g.save(); g.translate(W / 2, H / 2); g.rotate(-.24);
      const bord = (a, b, k, sens) => { for (let i = 0; i <= k; i++) { const y = sens > 0 ? entre(a, b, i / k) : entre(b, a, i / k); g.lineTo(onde(y) + bord.x, y); } };
      g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(-R - 5 * q, -n * q); bord.x = 1 - B; bord(-n * q, n * q, n * 12, 1); g.lineTo(-R - 5 * q, n * q); g.fill(); g.globalCompositeOperation = 'source-over';
      for (let j = -n; j < n; j++) { const y = j * q, o = .5 + .5 * Math.sin((y + q / 2) / q * 1.15 + t / 62); for (let k = 0; k < 4; k++) { g.fillStyle = ((k + j) % 2 + 2) % 2 ? melange('#FFFFFF', '#DDDDE4', o) : melange('#141416', '#2B2B31', o); g.beginPath(); bord.x = k * q - B; bord(y, y + q + .6, 6, 1); bord.x += q + .6; bord(y, y + q + .6, 6, -1); g.fill(); } }
      g.restore();
    };
    const vue = (t, u) => { const [x, y, a] = piste(DEPART - 12 + u + 10); return [x + Math.cos(a) * 3, y + Math.sin(a) * 3]; };
    const heure = t => { const c = Math.floor(t / 10); chrono.textContent = Math.floor(c / 100) + ',' + String(c % 100).padStart(2, '0'); };
    let u = 0, cam = vue(0, 0), sortie = null;
    if (s.calme) { r.querySelector('.e-chrono').remove(); dessine(1500, 150, vue(0, 150), S0); return {}; }

    const V = 235;
    s.chaque = (t, dt) => {
      const d = Math.min(60, dt) / 1000; u += V * d * borne((t - 170) / 400); const c = vue(t, u), e = 1 - Math.exp(-d * 9); cam = [cam[0] + (c[0] - cam[0]) * e, cam[1] + (c[1] - cam[1]) * e];
      if (!sortie) { heure(t); dessine(t, u, cam, S0 * (1 + .025 * Math.sin(t / 800))); return; }
      const x = t - sortie.t, q = doux(borne(x / 560)); if (x >= 500) s.ouvre(); dessine(t, u, [entre(cam[0], COEUR[0], q), entre(cam[1], COEUR[1], q)], Math.exp(entre(Math.log(sortie.z), Math.log(SF), q)), borne((x - 520) / 440)); if (x >= 960 && !sortie.fait) { sortie.fait = true; sortie.fini(); }
    };
    heure(0); dessine(0, 0, cam, S0);
    const partir = fini => { sortie = { t: s.t, z: S0 * (1 + .025 * Math.sin(s.t / 800)), fini }; heure(s.t); feux.forEach(f => f.className = 'e-vert'); s.anime(r.querySelector('.e-chrono'), [{ opacity: 1 }, { opacity: 0 }], 180, { delay: 480 }); };
    return { etape(n) { for (let i = 0; i < n; i++) feux[i].className = 'e-vert'; }, sortir: fini => s.dans(Math.max(0, 760 - s.t), () => partir(fini)) };
  }
});


/* Ouverture sur téléphone. Seul le dessin tiré au sort est construit.
   Toutes les formes utilisent les deux tracés de l’application, sans requête supplémentaire. */
const MOBILES = ["coucou","tempo","tribu","eclat","echo","spirale","elan","relief","pixel","eclipse"].map(id => ({
  id,
  monter(r, s) {
    r.innerHTML = animationLogo(id, s.calme);
    // Sans sortie propre, la scène passe en fondu vers la page prête.
  }
}));
const pourLargeur = w => w < 1000 ? MOBILES : ECRANS;
function animationLogo(id, fixe) {
 const cadre = '<svg class="sp-marque" aria-hidden="true" viewBox="0 0 360 360" fill="currentColor">';
 if (fixe) return cadre + '<path transform="translate(180 180) scale(.975) translate(-156.5 -153)" fill-rule="evenodd" d="'+LOGO+' '+ETOILE+'"/></svg>';
 const uid='intro'+id, base=LOGO, center=ETOILE, r=n=>Math.round(n*1000)/1000;
 let css='',count=0
 const path=(d,attr='')=>'<path d="'+d+'" '+attr+'/>'
 const group=(children,attr='')=>'<g '+attr+'>'+children+'</g>'
 const t=(x,y,k=1)=>'transform="translate('+x+' '+y+') scale('+k+')"'
 const disk=(x,y,rx,ry=rx,attr='')=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" '+attr+'/>'
 const black='fill="#000"',white='fill="#fff"'
 const ring='x="-255" y="-255" width="510" height="510"'
 const mask=(shape,holes,id,tag='')=>'<defs><mask id="'+uid+id+'" maskUnits="userSpaceOnUse" style="mask-type:luminance" '+ring+'><rect '+ring+' '+white+'/>'+group(holes,black)+'</mask></defs>'+group(shape,'mask="url(#'+uid+id+')" '+tag)
 const body=path(base,t(-156.5,-153)),star=path(center,t(-156.5,-153))
 const logo=(holes=star,id='m')=>mask(body,holes,id)
 const ease='cubic-bezier(.53,0,.24,1)'
 // [pourcentage, x, y, angle, échelle X, échelle Y, opacité]
 function tween(content,keys,easing=ease){
  let name=uid+'k'+(++count)
  const rule=([time,x=0,y=0,a=0,sx=1,sy=sx,alpha=1])=>'transform:translate('+r(x)+'px,'+r(y)+'px) rotate('+r(a)+'deg) scale('+r(sx)+','+r(sy)+');opacity:'+r(alpha)
  const all=keys.slice()
  if(keys[0][0]!==0)all.unshift([0,...keys[0].slice(1)])
  if(keys[keys.length-1][0]!==100)all.push([100,...keys[keys.length-1].slice(1)])
  css+='.'+name+'{transform-origin:0 0;'+rule(all[0])+';animation:'+name+' 1.86s '+easing+' infinite both}\n@keyframes '+name+'{'+all.map(f=>r(f[0])+'%{'+rule(f)+'}').join('')+'}\n'
  return group(content,'class="'+name+'"')
 }
 const gone=p=>[p,0,0,0,.01,.01,0]
 const line=(d,w=9,stroke='currentColor')=>path(d,'fill="none" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"')

 const hidden=(p,x=0,y=0,a=0)=>[p,x,y,a,0,0]
 const stamp=(art,x,y,k=1,a=0)=>group(art,'transform="translate('+x+' '+y+') rotate('+a+') scale('+k+')"')
 const copies=(n,fn)=>Array.from({length:n},(_,j)=>fn(j)).join('')
 const edged=(art,width)=>group(art,'fill="#000" stroke="#000" stroke-linecap="round" stroke-linejoin="round" stroke-width="'+width+'"')
 const baseLine=(width)=>path(base,t(-156.5,-153)+' fill="none" stroke="currentColor" stroke-width="'+width+'" stroke-linejoin="round"')
 const pulse=(content,start,x,y,x1,y1,size,end,angle=0)=>tween(content,[hidden(start,x,y,angle-20),[start+8,x+.45*(x1-x),y+.45*(y1-y),angle,size*1.05],[end-8,x+.75*(x1-x),y+.75*(y1-y),angle+6,size],hidden(end,x1,y1,angle+30)])
 // Use uniformly subdivided Bézier segments so the undeformed path retains the original curves.
 function spiral(){
   const init=base.match(/-?(?:\d*\.)?\d+/g).map(Number)
   const pts=[[init[0]-156.5,init[1]-153]]
   const mix=(a,b,u)=>a.map((x,j)=>x+(b[j]-x)*u)
   const split=(a,b,c,d)=>{
     const e=mix(a,b,.5),f=mix(b,c,.5),g=mix(c,d,.5),h=mix(e,f,.5),j=mix(f,g,.5),k=mix(h,j,.5)
     return [[a,e,h,k],[k,j,g,d]]
   }
   for(let q=2;q<init.length;q+=6){
     const p=[pts[pts.length-1],...[0,2,4].map(h=>[init[q+h]-156.5,init[q+h+1]-153])]
     for(const half of split(...p))for(const seg of split(...half))pts.push(...seg.slice(1))
   }
   const torsion=k=>pts.map(([x,y],j)=>{
     const a=k*(Math.min(1.08,Math.hypot(x,y)/150)-.63)*2.1
     const scale=1-k*.038
     return (j===0?'M':j%3===1?'C':' ')+r(scale*(x*Math.cos(a)-y*Math.sin(a)))+' '+r(scale*(x*Math.sin(a)+y*Math.cos(a)))
   }).join('')+'Z'
   const name=uid+'k'+(++count)
   css+='.'+name+'{animation:'+name+' 1.86s cubic-bezier(.58,0,.28,1) infinite both}\n@keyframes '+name+'{'+[['0%,10%,84%,100%',0],['20%',-.16],['39%,49%',1],['68%',-.26],['76%',.095]].map(([t,k])=>t+'{d:path("'+torsion(k)+'")}').join('')+'}\n'
   return path(torsion(0),'class="'+name+'"')
 }
 const wink=()=>line('M-13 5 Q0 -10 13 5',9,'#000');
 let art='';
 if (id === 'coucou') {
   const glint=tween(star,[[8],[13,0,1,8,1.08],[18,0,0,17,.38,.48],[20,0,0,0,.001],[62,0,0,0,.001],[69,0,0,-9,1.1],[75,0,0,2,.97],[81]])
   const eye=d=>tween(disk(0,0,14.8,31),[[14,0,0,0,.02,.02,0],[17,d*7,0,0,.7,.75],[22,d*38,0,0,1.05,1.09],[26,d*36],[33,d*36],[35,d*36,3,0,1.1,.13],[38,d*36],[46,d*36],[50,d*36,1,0,1,d>0?.04:1.04,d>0?0:1],[55,d*36,1,0,1,d>0?.04:1.04,d>0?0:1],[58,d*36],[62,d*34,0,0,1,.92],[65,d*3,0,0,.4,.42],[66,0,0,0,.01,.01,0]])
   const winkR=group(tween(wink(),[gone(48),[50,0,0,0,1.18],[55,0,0,0,1.18],gone(58)]),t(36,1))
   const smile=group(tween(path('M-18 0 Q0 1 18 0C16 23 -16 23 -18 0Z'),[gone(41),[48,0,0,0,1.07],[52],[57],gone(62)]),t(0,29))
   const look=tween(eye(-1)+eye(1)+winkR+smile,[[16],[22,-12,-4,-2],[30,-13,-4,-2],[37,15,-7,2],[41,14,-7,2],[47,0,-6,0],[55,0,-7,-2],[64]])
   const mark=tween(logo(glint+look),[[7],[13,0,5,2,1.024,.954],[21,-7,-3,-8,.967,1.008],[28,-6,0,-6,.98],[37,8,-5,8,.972],[42,5,-2,5,.991],[48,0,4,-6,1.034,.95],[53,-2,0,-5,1.005],[60,0,-3,1,.99,1.022],[66,0,5,2,1.03,.965],[73,0,-2,-1,1,1.012],[79]])
   const cheer=[[101,-117,37,17],[126,-91,69,13]].map(([x,y,a,l],j)=>group(tween(line('M0 0v-'+l,9),[gone(46+j*2),[50+j*2,0,0,a,1.15],[54+j*2,3,-4,a,1],[60+j*2,8,-9,a,.2,.2,0]]),t(x,y))).join('')
   art=mark+cheer
 } else if (id === 'tempo') {
   const diamond=tween(star,[[7],[11,0,0,7,1.08],[16,0,0,0,.46,.8],[19,0,0,0,.001],[59,0,0,0,.001],[64,0,0,0,.41,.73],[68,0,0,-7,1.11],[72,0,0,4,.94],[79]])
   const beats=[[.26,.58,1.04,.62,.24],[.45,.3,.62,.43,.34],[.48,.95,.57,.84,.42],[.21,.52,.92,.48,.22],[.69,.4,1.06,.69,.33],[.22,.26,.44,.8,.5],[.32,.7,.97,.66,.32],[.19,.22,.3,.22,.19]]
   const eq=Array.from({length:5},(_,j)=>{
     const a=j-2
     const states=beats.map((v,k)=>[21+5.25*k+j*.35,a*26,0,0,1,v[j]])
     return tween('<rect x="-8.7" y="-54" width="17.4" height="108" rx="8.7"/>',[[12,0,0,0,.01,.01,0],[16,a*12,0,0,.81,.16],...states,[61,a*22,0,0,1,.17],[65,a*4,0,0,.01,.01,0]],'cubic-bezier(.44,0,.45,1)')
   }).join('')
   const core=tween(logo(diamond+eq),[[6],[14,0,0,0,1.065,.9],[21,0,-4,-2,.94,1.064],[26,0,2,1,1.05,.93],[32,0,-2,3,.96,1.055],[37,0,2,1,1.055,.94],[42,0,-2,-4,.927,1.078],[48,0,1,-1,1.044,.952],[53,0,-3,2,.978,1.04],[59,0,2,-1,1.034,.96],[65,0,-1,1,.95,1.032],[70,0,0,0,1.036,.966],[77]])
   const waves=[-1,1].map(d=>[0,1].map(k=>{
     const pulse=(p,a=0)=>[[p,0,0,0,.1,.16,0],[p+4,d*2,-2,0,1.09,1.05,1],[p+7,d*4,-4,0,.93,.92,1],[p+13,d*9,-8,0,.75,.79,0]]
     return group(tween(line('M0 -'+(k?27:18)+' Q'+(d*15)+' 0 0 '+(k?27:18),8.5),[...pulse(16+2*k),...pulse(36.7+2*k),...pulse(48+2*k+2)]),'transform="translate('+d*(111+k*19)+' -106) rotate('+(-d*25)+')"')
   }).join('')).join('')
   art=core+waves
 } else if (id === 'tribu') {
   const friends=[]
   for(let j=0;j<4;j++){
      const keys=[],angles=[-66,24,114,204]
      const pts=[[9,0,80,.10,1],[15,-7,73,.7,1],[23,3,106,1,1],[31,10,102,1,1],[37,19,106,1,1],[43,43,110,1,1],[49,74,106,1,1],[55,95,102,1,1],[60,92,105,.98,1],[68,90,69,.74,1],[72,90,88,.1,1]]
      for(const [tm,angle,dist,sc,op] of pts){
        let a=(angles[j]+angle)*Math.PI/180
        const off=tm===9||tm===72?0:(j%2?1.3:0)
        keys.push([tm+off,Math.cos(a)*dist,Math.sin(a)*dist,Math.sin(a)*6+Math.cos(a)*7,sc,sc,op])
      }
      let eyes=''
      for(const d of [-1,1]){
        const eye=(j===1||j===3&&d===1)?line('M-8 1Q0 -12 8 1',6.8,'#000'):disk(0,0,6.2,11)
        eyes+=group(eye,t(17*d,0))
      }
      if(j===1||j===2)eyes+=path('M-8 10H8C7 20 -7 20 -8 10')
      const face=tween(eyes,[gone(17+j*.8),[22+j*.8],[30,4,-3],[37,4,-3],[45,-3,0],[53,-3,-1],[61],[64,0,0,0,1,.15],gone(67)])
      friends.push(tween(mask(disk(0,0,54,54),face,'f'+j),keys,'cubic-bezier(.38,.15,.42,1)'))
   }
   const join=tween(logo(tween(star,[[10],[14,0,0,6,1.15],[20,0,0,3,5.4],[63,0,0,3,5.4],[69,0,0,-6,1.11],[76]])),[[7],[13,0,0,-6,.96],[18,0,0,-3,.72],[21,0,0,0,.67],[62,0,0,0,.67],[67,0,0,3,.78],[72,0,0,5,1.045],[78,0,0,-1,.979],[84]])
   art=join+friends.join('')
 } else if (id === 'eclat') {
   const core=tween(star,[[9],[19,0,0,-13,.64],[32,0,0,9,1.26],[42,0,0,-4,1.46],[48,0,0,0,1.3],[55,0,0,5,1.39],[67,0,0,-4,.83],[75,0,0,3,1.085],[84]])
   const rays=copies(4,j=>{
     const strokeA=line('M0 0V-33',13)
     const strokeB=line('M0 0V-20',9)
     let s=''
     for(const n of [-1,0,1]){
       const u=23+Math.abs(n)*4+2*(j%2)
       const k=n===0?1:.93
       s+=stamp(tween(n?strokeB:strokeA,[hidden(u,0,-79),[u+8,0,-104,0,k,1.07],[u+18,0,-121,0,k,1.13],[u+26,0,-127,0,k,.88],hidden(u+38,0,-174)]),0,0,1,n*13.5)
     }
     return stamp(s,0,0,1,69+j*90)
   })
   const mark=tween(logo(core),[[6],[16,0,6,-7,.938,.87],[24,0,0,3,.99,1.017],[34,0,0,-2,.788],[44,0,0,1,.818],[53,0,0,-1,.807],[66,0,2,2,1.045],[74,0,0,-1,.98],[81]])
   art=mark+rays
 } else if (id === 'echo') {
   const ripple=(j,w)=>tween(baseLine(w),j===0?[[9,0,0,0,.76,.76,0],[14,0,0,0,.82],[25,0,0,0,.973],[44,0,0,0,1.04],[54,0,0,0,1.06],[66,0,0,0,1.115,1.115,0]]:[[19,0,0,0,.54,.54,0],[23,0,0,0,.58],[35,0,0,0,.731],[48,0,0,0,.774],[57,0,0,0,.789],[68,0,0,0,.942],[74,0,0,0,.975,.975,0]])
   const maskStar=tween(star,[[10],[21,0,0,10,.9],[32,0,0,-4,1.16],[46,0,0,0,1.12],[57,0,0,-6,.96],[68,0,0,4,1.1],[83]])
   const heart=tween(logo(maskStar),[[7],[14,0,0,1,1.03],[25,0,0,-2,.49],[38,0,0,0,.472],[48,0,0,0,.498],[61,0,0,0,.545],[74,0,0,-2,1.032],[81,0,0,1,.99],[89]])
   art=ripple(0,12)+ripple(1,18)+heart
 } else if (id === 'spirale') {
   const rim=tween(spiral(),[[8],[19,0,0,-19,.94],[36,0,0,71,1.02],[49,0,0,146,1.039],[70,0,0,373,.964],[78,0,0,357,1.012],[86,0,0,360]])
   const core=tween(star,[[9],[22,0,0,14,.79],[39,0,0,-18,1.07],[50,0,0,-7,1.01],[69,0,0,12,1.25],[77,0,0,-3,.951],[85]])
   art=mask(rim,core,'t')
 } else if (id === 'elan') {
   const stripes=[[-113,-45,78],[-114,-5,62],[-93,41,82]].map(([x,y,w],j)=>{
     const u=j*2
     return stamp(tween(line('M-30 0H30',j===1?17:13),[hidden(20+u,28,0),[27+u,10,0,0,.9,1],[34+u,-2,0,0,w/60,1],[39+u,6,0,0,w/78,1],[46+u,-1,0,0,w/67,1],[54+u,9,0,0,w/95,1],[61+u,3,0,0,w/71,1],hidden(71+u,39,0)]),x,y,1,-6)
   }).join('')
   const core=tween(star,[[8],[19,-4,0,-4,.8],[29,16,-2,3,1.12],[43,6,0,6,1.045],[54,13,0,7,1.12],[66,0,0,-4,.96],[78]])
   const glide=s=>tween(s,[[7],[16,-29,3,-8,.861,.903],[25,31,-5,7,.877,.774],[32,45,-8,5,.768],[42,39,-5,7,.802,.765],[51,47,-8,5,.79,.769],[61,35,-5,6,.841,.796],[68,45,-8,9,.738,.806],[75,-5,1,-4,1.063,.941],[81,2,0,1,.986,1.018],[89]])
   const leanIn=content=>{
     const name=uid+'k'+(++count)
     css+='.'+name+'{transform-origin:0 0;animation:'+name+' 1.86s '+ease+' infinite both}@keyframes '+name+'{0%,11%,85%,100%{transform:skewX(0)}18%{transform:skewX(6deg)}29%,63%{transform:skewX(-16deg)}75%{transform:skewX(5deg)}}'
     return group(content,'class="'+name+'"')
   }
   art=mask(stripes,glide(leanIn(edged(body,35))),'x')+glide(leanIn(logo(core)))
 } else if (id === 'relief') {
   const layer=(j,s)=>tween(s,[[9],[17,0,0,-6,.95,.91],[29,6*j,-45*j,11,.883,.69],[38,12*j,-48*j,16,.871,.625],[49,12*j,-50*j,14,.879,.606],[61,7*j,-40*j,7,.91,.673],[71,1*j,-14*j,-3,.977,.846],[79,0,0,2,1.034,1.019],[87]])
   const bottom=layer(-1,body)
   const lower=mask(bottom,layer(0,edged(body,32)),'v')+layer(0,body)
   const hole=tween(star,[[13],[29,0,0,11,.964],[43,0,0,-5,1.173],[55,0,0,4,1.12],[71,0,0,-10,.934],[83]])
   art=mask(lower,layer(1,edged(body,32)),'w')+layer(1,logo(hole))
 } else if (id === 'pixel') {
   // Pixel grid with a stepped four-point counter.
   const pixels='M10 1H14v1H10ZM10 2H15v1H10ZM9 3H16v1H9ZM2 4H16v1H2ZM1 5H15v1H1ZM1 6H11v1H1ZM12 6H15v1H12ZM0 7H6v1H0ZM11 7H15v1H11ZM1 8H7v1H1ZM11 8H16v1H11ZM2 9H7v1H2ZM12 9H18v1H12ZM3 10H8v1H3ZM12 10H18v1H12ZM4 11H8v1H4ZM10 11H12v1H10ZM13 11H19v1H13ZM4 12H7v1H4ZM8 12H19v1H8ZM4 13H18v1H4ZM4 14H11v1H4ZM13 14H17v1H13ZM4 15H10v1H4ZM4 16H10v1H4ZM5 17H9v1H5Z'
   const swipe=(s,off)=>tween(s,[[12,-244+off],[38,244+off],[55,244+off],[80,-244+off]],'cubic-bezier(.48,.08,.5,.98)')
   const rect=path('M-550 -250H40V-100H18V-60H0V-16H-18V22H0V45H-17V77H-34V116H-51V250H-550Z')
   const rest=mask(logo(),swipe(rect,-5),'r')
   const block=mask(path(pixels,'transform="translate(-152 -152) scale(16)" fill-rule="evenodd"'),'<rect x="-211" y="-211" width="422" height="422" fill="black"/>'+swipe(group(rect,'fill="white" stroke="white" stroke-width="2.4"'),4),'p')
   const bits=[[144,-116,19],[-149,-76,15],[-81,114,20],[129,-65,16],[129,119,17],[-137,137,11]].map(([x,y,k],j)=>{
     const u=(j%3)*3
     return tween(path('M-'+k/2+' -'+k/2+'h'+k+'v'+k+'h-'+k+'Z'),[hidden(21+u,x*.64,y*.55),[33+u,x*.93,y*.91,0,1.1],[45+u,x,y,0,1],[54+u,x+2,y-11,0,.95],hidden(64+u,x*1.13,y*1.15)])
   }).join('')
   art=tween(rest+block+bits,[[10],[18,0,0,0,.963],[31,0,0,0,1.015],[39,0,0,0,.958],[56,0,0,0,.958],[70,0,0,0,1.02],[79,0,0,0,.981],[85]])
 } else if (id === 'eclipse') {
   const pass=tween(disk(0,0,74),[[11,188,-134,0,.3],[24,100,-80,0,.95],[35,85,-61,0,1.003],[48,76,-67,0,.998],[60,67,-80,0,1.02],[74,47,-202,0,.48],[80,30,-240,0,0]])
   const opening=tween(star,[[10],[20,-9,14,8,.905],[30,-15,20,-6,.804],[45,-14,21,0,.832],[58,-15,19,6,.836],[69,-22,32,-8,.72],[78,0,0,6,1.07],[86]])
   const part=tween(mask(body,pass+opening,'t'),[[9],[22,-6,6,-3,.969],[35,-8,11,6,.944],[46,-5,8,3,.948],[62,-7,6,-1,.953],[77,0,-3,2,1.01],[86]])
   const lights=pulse(star,18,104,-62,72,-104,.682,69,1)+pulse(star,29,52,-110,55,-152,.321,63,-8)+pulse(star,32,123,-43,153,-72,.257,63,0)
   art=part+lights
 }
 return cadre+'<style>'+css+'</style>'+group(art,t(180,180,.975))+'</svg>';
}

/* ================= C'est parti ================= */
{ let connecte = false; try { connecte = !!(window._s && window._s.auth); } catch (e) {} lance(connecte); }
})();
