// v30 (version 64) — moins d'arrondis (Aki, 11 décembre 2026 : « il y a trop d'arrondi dans l'application »).
// 1. Dans les sept thèmes : les boutons, les puces et les champs ne sont plus des pilules (8 px au plus),
//    les cartes et les fenêtres ont des coins légers (14 px au plus).
// 2. Sur plusieurs pages (Coopô et Sombre, téléphone et ordinateur) : aucun bloc n'a un coin de plus de 16 px,
//    et aucun bouton ou champ n'est une pilule.
// 3. Ce qui reste rond : les avatars des joueurs, les pastilles de nombre, les interrupteurs.
const { launch, seed, open, nav, mkSeed } = require('./lib');
const out = []; const ok = (n, c, x) => out.push((c ? 'OK   ' : 'ÉCHEC') + ' ' + n + (x !== undefined && !c ? ' → ' + JSON.stringify(x).slice(0, 700) : ''));
const SKINS = ['defaut', 'sombre', 'samurai', 'soft', 'lofi', 'esth', 'ocean'];
const PAGES = ['accueil', 'matchs', 'groupes', 'groupes/annonces', 'messages', 'messages/a03', 'groupe/g3', 'boutique', 'profil', 'joueur/a03', 'parametres'];
// mesure, dans la page : le coin (en px) de chaque élément visible ; « pilule » = coin au moins égal à la moitié de la hauteur
const SWEEP = () => {
  const px = e => { const v = getComputedStyle(e).borderTopLeftRadius; return /%/.test(v) ? { pct: parseFloat(v) } : { px: parseFloat(v) || 0 }; };
  const ROND = '.av,.avatar,.badge,.tb-badge,.cnt,.switch,.switch::after,.online,.dot-live,.ring,.logo,.call-btn,.send-btn,.mic-btn,.cf-cam,.notif-btn,.skin-btn,.tb-home .tb-ico,.sn-round,.sn-fab,.board-nav-it em,.bd-row .bar,.bd-row .bar i,.af-dots button,.mp-b,.rec-dot,.ty-dots i,.qr-x,.stk-x,.ps-x,.ps-c,.co-pick-x,.mm-rx,.nudge-go,.aff-nav,[class*="-x"]';
  const big = [], pills = [];
  for (const e of document.querySelectorAll('body *')) {
    const r = e.getBoundingClientRect(); if (r.width < 24 || r.height < 18) continue;
    const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) continue;
    if (r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) continue;
    const v = px(e); if (v.pct !== undefined || !v.px) continue;
    if (e.closest('.plq, .plq-chip, svg, canvas, #world, #koi, #world-top, .art, .fx, #fx, .orbs')) continue;   // plaques (dessins), décors
    const name = (e.tagName.toLowerCase() + '.' + [...e.classList].join('.')).slice(0, 60);
    const pill = v.px >= Math.min(r.width, r.height) / 2 - 0.5;
    if (pill) { if (r.width > r.height * 1.6 && r.height >= 26 && !e.matches(ROND)) pills.push(name + ' ' + Math.round(r.width) + '×' + Math.round(r.height)); }
    else if (v.px > 16) big.push(name + ' ' + v.px + 'px');
  }
  return { big: [...new Set(big)], pills: [...new Set(pills)] };
};
const mk = () => { const sd = mkSeed(), db = sd.db, now = Date.now();
  ['a02', 'a03', 'a05', 'a07'].forEach(u => { db['requests/' + u + '_a01'] = { from: u, to: 'a01', participants: [u, 'a01'], status: 'accepted', at: now - 9e6 }; });
  db['groups/g3'] = { name: 'MODO', desc: '', game: 'Free Fire', image: '', private: false, owner: 'a03', mods: ['a05'], members: ['a01', 'a03', 'a05', 'a07'], invited: [], kicked: [], ageGroup: 'adult', at: now - 3e6, lastAt: now - 1000 };
  [['a03', 'Salut la team'], ['a05', 'On joue ce soir ?'], ['a01', 'Ok']].forEach(([f, t], i) => { db['groups/g3/messages/x' + i] = { from: f, text: t, at: now - (10 - i) * 600e3 }; });
  [['a03', 'Salut, tu joues ce soir ?'], ['a01', 'Oui vers 21 h']].forEach(([f, t], i) => { db['chats/a01_a03/messages/x' + i] = { from: f, text: t, at: now - (10 - i) * 600e3 }; });
  return sd; };
(async () => {
  for (const [W, H, dev] of [[360, 760, 'tel'], [1280, 860, 'pc']]) {
    const tel = W < 800; const { browser, page, log } = await launch({ width: W, height: H, mobile: tel, touch: tel }); const ev = (f, a) => page.evaluate(f, a);
    const sd = mk(); await seed(page, sd.db, sd.users); await open(page, '', 600); await ev(() => window.__mock.signIn('a01@test.ci')); await page.waitForTimeout(2600);
    const skin = async s => ev(s => { const d = document.getElementById('dlg'); if (d && d.open) d.close(); document.documentElement.dataset.skin = s; }, s);
    // ---- 1 : les jetons de chaque thème, mesurés sur de vrais éléments
    await nav(page, 'groupes', 1200);
    const tok = [];
    for (const s of SKINS) { await skin(s); await page.waitForTimeout(150);
      tok.push(await ev(s => { const r = q => { const e = document.querySelector(q); return e ? parseFloat(getComputedStyle(e).borderTopLeftRadius) : -1; };
        const t = document.createElement('div'); t.className = 'panel'; document.body.appendChild(t); const panel = parseFloat(getComputedStyle(t).borderTopLeftRadius); t.remove();
        const d = document.createElement('dialog'); document.body.appendChild(d); const dlg = parseFloat(getComputedStyle(d).borderTopLeftRadius); d.remove();
        return { s, btn: r('.btn'), chip: r('.chip'), search: r('#cm-q'), card: r('.cm-card'), hero: r('.cm-hero'), panel, dlg, frame: r('.frame') }; }, s)); }
    const badTok = tok.filter(t => !(t.btn >= 0 && t.btn <= 8 && t.chip <= 8 && t.search <= 10 && t.card <= 14 && t.hero <= 14 && t.panel <= 14 && t.dlg <= 14 && t.frame <= 16));
    ok(`${dev} : dans les ${SKINS.length} thèmes, boutons, puces et champs à 8-10 px au plus, cartes et fenêtres à 14 px au plus`, !badTok.length, badTok.length ? badTok : tok);
    // ---- 2 : le balayage des pages
    for (const s of ['defaut', 'sombre']) {
      const bad = [];
      for (const h of PAGES) { await nav(page, h, 900); await skin(s); await page.waitForTimeout(250);
        const r = await ev(SWEEP); if (r.big.length || r.pills.length) bad.push({ h, ...r }); }
      ok(`${dev} ${s} : sur ${PAGES.length} pages, aucun bloc avec un coin de plus de 16 px, aucun bouton ni champ en pilule`, !bad.length, bad);
    }
    // ---- 3 : ce qui reste rond
    await skin('defaut'); await nav(page, tel ? 'messages' : 'messages/a03', 1000);
    const rond = await ev(() => { const e = document.querySelector(innerWidth < 1000 ? '.sn-row:not(.grp):not(.sn-more) .sn-av > *:first-child' : '#dm-side .dm-row .av'); return e ? getComputedStyle(e).borderTopLeftRadius : 'absent'; });
    ok(`${dev} : les avatars des joueurs restent ronds`, rond === '50%', rond);
    await nav(page, 'parametres/confidentialite', 900);
    const sw = await ev(() => { const e = document.querySelector('.switch'); if (!e) return 'absent'; const r = e.getBoundingClientRect(); return parseFloat(getComputedStyle(e).borderTopLeftRadius) >= r.height / 2; });
    ok(`${dev} : les interrupteurs restent ronds`, sw === true, sw);
    const bd = await ev(() => { const e = document.createElement('span'); e.className = 'badge'; e.textContent = '3'; document.body.appendChild(e); const v = getComputedStyle(e).borderTopLeftRadius; e.remove(); return v; });
    ok(`${dev} : les pastilles de nombre restent rondes`, bd === '999px', bd);
    ok(`${dev} : aucune erreur`, !log.errors.length, log.errors);
    await browser.close();
  }
  console.log(out.join('\n')); const bad = out.filter(l => l.startsWith('ÉCHEC')).length; console.log(bad ? `${bad} échec(s)` : 'Tout est bon.');
})();
