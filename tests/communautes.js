// v30 (version 64) — Communauté › Communautés « exactement comme Root » (demande d'Aki du 11 décembre 2026).
// 1. Les groupes publics en grandes cartes : bannière en couleurs avec le nom du groupe en grand, avatar, nom, jeu et membres.
// 2. Mes propres groupes publics sont dans la grille, avec l'étiquette « Membre » (et « Ouvrir » dans l'aperçu) ;
//    un groupe privé, un groupe dont on m'a retiré ou celui d'un joueur que j'ai bloqué n'y sont jamais.
// 3. Ordinateur : les quatre onglets de la Communauté sont dans une colonne à gauche, comme la colonne « Découverte » de Root,
//    sur les quatre onglets ; « Créer une communauté » est à côté de la recherche. Téléphone : les onglets restent en haut.
// 4. Le nom écrit sur la bannière ne passe pas sous l'avatar, même sur deux lignes ; rien n'est enregistré dans la base ;
//    rien ne déborde ; aucune erreur.
// 5. (version 66) Un vieux navigateur qui ne connaît pas « :has » (Firefox 115, Safari 15.3…) ignore toutes les règles qui en contiennent :
//    la colonne ne doit pas alors se dessiner par-dessus la page ; elle reste cachée et les onglets restent en haut, comme en version 63.
const { launch, seed, open, nav, mkSeed, overflow } = require('./lib');
const OUT = process.env.OUT || 'shots-communautes'; const fs = require('fs'); fs.mkdirSync(OUT, { recursive: true });
const out = []; const ok = (n, c, x) => out.push((c ? 'OK   ' : 'ÉCHEC') + ' ' + n + (x !== undefined && !c ? ' → ' + JSON.stringify(x).slice(0, 500) : ''));
// [nom, jeu, membres, privé, a01 membre, a01 retiré, créateur]
const G = [['Les lions de Free Fire', 'Free Fire', 30], ['eFootball CI', 'eFootball', 21, false, true], ['Fortnite Zéro Construction', 'Fortnite', 17],
  ['COD Mobile 225', 'Call of Duty Mobile', 36], ['Chill & discute', '', 25], ['Valorant Abidjan', 'Valorant', 12],
  ['Groupe privé', 'Free Fire', 8, true, true], ['On m\'a retiré', 'Roblox', 6, false, false, true], ['Groupe du joueur bloqué', 'Roblox', 40, false, false, false, 'a39']];
const mk = () => { const sd = mkSeed(), db = sd.db, now = Date.now();
  G.forEach(([name, game, n, priv, inn, kick, owner], i) => { let mem = Array.from({ length: n }, (_, k) => 'a' + String(2 + ((i * 5 + k) % 37)).padStart(2, '0')).filter((x, k, a) => a.indexOf(x) === k && x !== 'a39');
    if (owner) mem = [owner, ...mem]; if (inn) mem.push('a01');
    db['groups/c' + i] = { name, desc: 'Description de ' + name, game, image: '', private: !!priv, owner: mem[0], mods: [], members: mem, invited: [], kicked: kick ? ['a01'] : [], ageGroup: 'adult', at: now - (i + 1) * 864e5, lastAt: now - (i + 1) * 60e3 }; });
  db['blocks/a01/list/a39'] = { at: now - 9e6 };
  return sd; };
const groupsJSON = () => JSON.stringify(Object.keys(window.__mock.db).filter(k => /^groups\/[^/]+$/.test(k)).sort().map(k => [k, window.__mock.db[k]]));
(async () => {
  for (const [W, H, dev] of [[360, 760, 'tel'], [1280, 860, 'pc'], [1440, 900, 'pc1440']]) {
    const tel = W < 800; const { browser, page, log } = await launch({ width: W, height: H, mobile: tel, touch: tel }); const ev = (f, a) => page.evaluate(f, a);
    const sd = mk(); await seed(page, sd.db, sd.users); await open(page, '', 600); await ev(() => window.__mock.signIn('a01@test.ci')); await page.waitForTimeout(2600);
    await ev(() => { const d = document.getElementById('dlg'); if (d && d.open) d.close(); });
    const avant = await ev(groupsJSON);
    await nav(page, 'groupes', 1300);
    // ---- 1 et 2 : les cartes
    const c = await ev(() => [...document.querySelectorAll('.cm-card')].map(x => { const bt = x.querySelector('.cm-banner .cm-bt'), av = x.querySelector('.cm-av'), bn = x.querySelector('.cm-banner');
      const r = bt.getBoundingClientRect(), a = av.getBoundingClientRect(), b = bn.getBoundingClientRect();
      return { n: x.querySelector('h3').textContent, bt: bt.textContent, tag: (x.querySelector('.cm-banner .cm-in') || {}).textContent || '', meta: x.querySelector('.cm-meta').textContent,
        ratio: +(b.width / b.height).toFixed(2), gap: Math.round(a.top - r.bottom), btBottom: Math.round(r.bottom), avTop: Math.round(a.top), w: Math.round(b.width) }; }));
    const names = c.map(x => x.n).join('|');
    ok(`${dev} : les groupes publics en cartes, du plus grand au plus petit, mon groupe public compris`, names === 'COD Mobile 225|Les lions de Free Fire|Chill & discute|eFootball CI|Fortnite Zéro Construction|Valorant Abidjan', names);
    ok(`${dev} : jamais de groupe privé, de groupe dont on m'a retiré, ni de groupe d'un joueur bloqué`, !/privé|retiré|bloqué/.test(names), names);
    ok(`${dev} : « Membre » sur ma communauté, et sur elle seulement`, c.filter(x => x.tag).map(x => x.n + ':' + x.tag).join() === 'eFootball CI:Membre', c.map(x => [x.n, x.tag]));
    ok(`${dev} : chaque carte a sa grande bannière (5 pour 2) avec le nom du groupe écrit dessus`, c.every(x => x.bt === x.n && Math.abs(x.ratio - 2.5) < 0.05), c.map(x => [x.n, x.bt, x.ratio]));
    ok(`${dev} : le nom écrit sur la bannière ne passe jamais sous l'avatar (même « Fortnite Zéro Construction », sur deux lignes)`, c.every(x => x.gap >= 0), c.map(x => [x.n, x.gap]));
    ok(`${dev} : sous le nom : le jeu et le nombre de membres`, c.find(x => x.n === 'COD Mobile 225').meta.startsWith('Call of Duty Mobile · ') && c.find(x => x.n === 'Chill & discute').meta.startsWith('Tous les jeux · '), c.map(x => x.meta));
    // ---- 3 : la colonne de gauche (ordinateur) ou les onglets du haut (téléphone)
    const lay = await ev(() => { const nv = document.querySelector('.board-nav'), tb = document.querySelector('.board-tabs'), nw = document.querySelector('.cm-new'), hd = document.querySelector('.cm-page > .page-head');
      const vis = e => !!e && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().width > 0;
      const g = document.getElementById('cm-grid').getBoundingClientRect();
      return { nav: vis(nv), navW: nv ? Math.round(nv.getBoundingClientRect().width) : 0, navLeft: nv ? Math.round(nv.getBoundingClientRect().right) : 0, gridLeft: Math.round(g.left),
        links: [...document.querySelectorAll('.board-nav-it')].map(a => a.textContent.trim() + (a.getAttribute('aria-current') ? '*' : '')), tabs: vis(tb), newBtn: vis(nw), head: vis(hd),
        cols: getComputedStyle(document.getElementById('cm-grid')).gridTemplateColumns.split(' ').length }; });
    if (tel) {
      ok(`${dev} : téléphone → les onglets en haut, pas de colonne à gauche, « Créer une communauté » en haut de la page, une carte par ligne`, !lay.nav && lay.tabs && lay.head && !lay.newBtn && lay.cols === 1, lay);
    } else {
      ok(`${dev} : ordinateur → colonne « Communauté » à gauche avec les quatre onglets, « Communautés » en cours`, lay.nav && lay.navW >= 200 && lay.links.join('|').replace(/\d/g, '') === 'Communautés*|Annonces|Sessions|Tournois' && lay.navLeft < lay.gridLeft, lay);
      ok(`${dev} : ordinateur → plus d'onglets en haut ; « Créer une communauté » à côté de la recherche ; ${W >= 1400 ? 4 : 3} cartes par ligne`, !lay.tabs && !lay.head && lay.newBtn && lay.cols === (W >= 1400 ? 4 : 3), lay);
      for (const [k, sel] of [['annonces', '.annonce'], ['sessions', '.squad'], ['tournois', '.tournoi']]) {
        await nav(page, 'groupes/' + k, 900);
        const t = await ev(s => { const nv = document.querySelector('.board-nav'); return { nav: !!nv && getComputedStyle(nv).display !== 'none', cur: (document.querySelector('.board-nav-it[aria-current="page"]') || {}).textContent || '', tabs: getComputedStyle(document.querySelector('.board-tabs')).display, has: !!document.querySelector(s) }; }, sel);
        ok(`${dev} : onglet ${k} → la même colonne à gauche, « ${k} » en cours, et le contenu de l'onglet est là`, t.nav && t.cur.toLowerCase().startsWith(k) && t.tabs === 'none' && t.has, t);
      }
      await ev(() => [...document.querySelectorAll('.board-nav-it')].find(a => /Communautés/.test(a.textContent)).click()); await page.waitForTimeout(900);
      ok(`${dev} : un clic dans la colonne → retour aux communautés`, await ev(() => location.hash === '#/groupes/communautes' && !!document.querySelector('.cm-card')), await ev(() => location.hash));
      await ev(() => document.querySelector('.cm-new').click()); await page.waitForTimeout(500);
      ok(`${dev} : « Créer une communauté » ouvre la création d'un groupe`, await ev(() => { const d = document.getElementById('dlg'); return d.open && /groupe/i.test(d.textContent); }));
      await ev(() => document.getElementById('dlg').close()); await page.waitForTimeout(200);
    }
    await page.screenshot({ path: `${OUT}/${dev}-1-grille.png` });
    // ---- aperçu de ma communauté : « Ouvrir », pas « Rejoindre »
    await ev(() => [...document.querySelectorAll('.cm-card')].find(x => /eFootball CI/.test(x.textContent)).click()); await page.waitForTimeout(500);
    const pv = await ev(() => { const d = document.getElementById('dlg'); return { open: d.open, join: !!d.querySelector('#cm-join'), ouvrir: [...d.querySelectorAll('a.btn')].some(a => /Ouvrir/.test(a.textContent) && a.getAttribute('href') === '#/groupe/c1') }; });
    ok(`${dev} : aperçu de ma communauté → « Ouvrir » (pas « Rejoindre »)`, pv.open && pv.ouvrir && !pv.join, pv);
    await page.screenshot({ path: `${OUT}/${dev}-2-apercu.png` });
    await ev(() => document.getElementById('dlg').close()); await page.waitForTimeout(200);
    // ---- 4
    const ov = await overflow(page); ok(`${dev} : rien ne déborde`, ov.scrollW <= ov.w && !ov.bad.length, ov);
    ok(`${dev} : rien n'est enregistré dans la base (les groupes sont exactement les mêmes)`, (await ev(groupsJSON)) === avant);
    ok(`${dev} : aucune erreur`, !log.errors.length, log.errors);
    // ---- 5 : on retire de la page toutes les règles qui contiennent « :has( », comme le ferait un vieux navigateur (en dernier : la page ne les retrouve pas)
    if (!tel) {
      await ev(() => { const drop = l => { for (let i = l.length - 1; i >= 0; i--) { const r = l[i]; if (r.selectorText && r.selectorText.includes(':has(')) (r.parentRule || r.parentStyleSheet).deleteRule(i); else if (r.cssRules) drop(r.cssRules); } };
        for (const s of document.styleSheets) { try { drop(s.cssRules); } catch (e) {} } });
      for (const k of ['communautes', 'annonces']) {
        await nav(page, 'groupes/' + k, 900);
        const v = await ev(() => { const vis = e => !!e && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().width > 0;
          const nv = document.querySelector('.board-nav'), tb = document.querySelector('.board-tabs'), n = nv.getBoundingClientRect(), t = tb.getBoundingClientRect();
          return { nav: vis(nv), tabs: vis(tb), dessus: vis(nv) && n.right > t.left && n.left < t.right && n.bottom > t.top && n.top < t.bottom }; });
        ok(`${dev} : vieux navigateur sans « :has » (onglet ${k}) → pas de colonne par-dessus la page, les onglets restent en haut`, !v.nav && v.tabs && !v.dessus, v);
      }
      await page.screenshot({ path: `${OUT}/${dev}-3-vieux-navigateur.png` });
    }
    await browser.close();
  }
  console.log(out.join('\n')); const bad = out.filter(l => l.startsWith('ÉCHEC')).length; console.log(bad ? `${bad} échec(s)` : 'Tout est bon.');
})();
