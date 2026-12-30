// Version 72 — La flèche ‹ ramène à la page d'avant. Elle ne tourne jamais en rond, et aucune page n'est sans sortie.
// Défaut des versions 68 à 71, filmé par Aki : Inventaire → Profil → Inventaire → Profil… sans fin, puis la page « Vérification du paiement… », sans flèche.
// Tout est joué avec de vrais appuis du doigt, comme dans la vidéo.
const { launch, seed, open, nav, mkSeed, ORIGIN } = require('./lib');
let ko = 0; const L = []; const ok = (c, m, x) => { if (!c) ko++; L.push((c ? '✓ ' : '✗ ') + m + (c ? '' : ' → ' + JSON.stringify(x))); };

const mk = () => { const sd = mkSeed(), db = sd.db, now = Date.now();
  ['a02', 'a03', 'a04'].forEach((u, i) => { db[`requests/${u}_a01`] = { from: u, to: 'a01', participants: [u, 'a01'], status: 'accepted', at: now - 9e6 }; db[`chats/a01_${u}/messages/m0`] = { from: u, text: 'Salut !', at: now - 8e6 + i * 1e5 }; });
  db['groups/g1'] = { name: 'Team 225', desc: '', game: 'Free Fire', image: '', private: false, owner: 'a01', mods: [], members: ['a01', 'a02', 'a03'], invited: [], kicked: [], ageGroup: 'adult', at: now - 1e7, lastAt: now - 9e6 };
  return sd; };
const TEL = { width: 360, height: 740, mobile: true, touch: true };
async function entre(o, hash, connecte = true) { const r = await launch(o), sd = mk(); await seed(r.page, sd.db, sd.users); await open(r.page, '', 400);
  if (connecte) { await r.page.evaluate(() => window.__mock.signIn('a01@test.ci')); await r.page.waitForFunction(() => document.body.classList.contains('has-profile') && !document.documentElement.classList.contains('splash-on'), null, { timeout: 15000 }); await r.page.waitForTimeout(500); }
  if (hash) { await open(r.page, hash, 300); await r.page.waitForFunction(() => document.body.classList.contains('has-profile'), null, { timeout: 15000 }); await r.page.waitForTimeout(900); }
  await r.page.evaluate(() => { const d = document.getElementById('dlg'); if (d && d.open) d.close(); document.getElementById('toast').classList.remove('show'); }); return r; }
const ouvert = async page => { await page.waitForFunction(() => !document.documentElement.classList.contains('splash-on'), null, { timeout: 15000 }); await page.waitForTimeout(500); };   // l'écran d'ouverture est parti
const ici = page => page.evaluate(() => location.hash || '#/accueil');
// v92 — l'adresse change un instant avant la page : sur un ordinateur chargé, l'appui suivant partait là où était la flèche de la page d'avant
const dessinee = page => page.waitForFunction(() => typeof NAVX === 'undefined' || NAVX.prev === (location.hash || '#/accueil'), null, { timeout: 2500 }).catch(() => {});
const attend = async (page, h) => { const bon = await page.waitForFunction(h => (location.hash || '#/accueil') === h, h, { timeout: 2500 }).then(() => true, () => false); await dessinee(page); await page.waitForTimeout(260); return bon; };
// un vrai appui sur l'élément visible
const toucher = async (page, sel) => { const p = await page.evaluate(s => { const e = [...document.querySelectorAll(s)].find(e => e.getClientRects().length && !e.closest('[inert]')); if (!e) return null; e.scrollIntoView({ block: 'center', inline: 'center' }); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, sel); if (!p) throw new Error('absent : ' + sel); await page.waitForTimeout(80); await page.touchscreen.tap(p[0], p[1]); };
// la flèche, si on la voit et si rien ne la couvre ; et la colonne (messages, matchs, groupes), qui est une sortie aussi
const sortie = page => page.evaluate(() => { const vue = e => { const r = e.getBoundingClientRect(); if (!r.width || r.bottom < 1 || r.top > innerHeight) return false; const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!t && (t === e || e.contains(t)); };
  const f = [...document.querySelectorAll('#app .n-ret, #app [data-back]')].find(vue), c = document.getElementById('coque'), r = f && f.getBoundingClientRect(); if (!c) return { fleche: null, colonne: false };   // sorti de Coopô
  return { fleche: r ? [r.left + r.width / 2, r.top + r.height / 2] : null, colonne: !document.body.classList.contains('cq-plein') && c.getBoundingClientRect().width > 0 }; });
// on appuie sur la flèche jusqu'à ressortir ; rend les pages traversées
const ressort = async (page, max = 9) => { const T = []; for (let k = 0; k < max; k++) { const s = await sortie(page); if (!s.fleche) { if (!s.colonne) T.push('COINCÉ'); break; } if (s.colonne) break; const h = await ici(page); await page.touchscreen.tap(s.fleche[0], s.fleche[1]); await page.waitForFunction(h => (location.hash || '#/accueil') !== h, h, { timeout: 2500 }).catch(() => {}); await dessinee(page); await page.waitForTimeout(330); T.push(await ici(page)); if (T.at(-1) === h) { T.push('RIEN NE BOUGE'); break; } } return T; };
// v95 — mon profil est disposé autrement : l'inventaire, la boutique et les réglages sont dans la barre du bas (.p-barre), et le formulaire dans l'onglet « Jeux »
const pareil = (a, b) => JSON.stringify(a) === JSON.stringify(b);

const ESSAIS = [
  // 1. le parcours de la vidéo
  ['profil, boutique, onglets, inventaire', TEL, async (page, n) => {
    await toucher(page, '#cq-moi .cq-pf'); await attend(page, '#/profil'); await toucher(page, '.p-barre a[href="#/boutique"]'); await attend(page, '#/boutique');
    for (const t of ['#/boutique/plaques', '#/boutique/packs', '#/inventaire']) { await toucher(page, `.n-ong a[href="${t}"]`); await attend(page, t); }
    let T = await ressort(page); ok(pareil(T, ['#/profil', '#/messages']), `${n} : la flèche ramène au profil, puis aux messages (les onglets ne comptent pas)`, T);
    await toucher(page, '#cq-moi .cq-pf'); await attend(page, '#/profil'); await toucher(page, '.p-barre a[href="#/inventaire"]'); await attend(page, '#/inventaire'); await toucher(page, '.inv-acts a[href="#/boutique"]'); await attend(page, '#/boutique');
    T = await ressort(page); ok(pareil(T, ['#/inventaire', '#/profil', '#/messages']), `${n} : inventaire, « Aller à la boutique », puis trois appuis pour ressortir`, T);
  }],
  // 2. les réglages
  ['réglages', TEL, async (page, n) => {
    await toucher(page, '#coque [data-nav="messages"]'); await attend(page, '#/messages'); await toucher(page, '#cq-moi .cq-pf'); await attend(page, '#/profil'); await toucher(page, '.p-barre a[href="#/parametres"]'); await attend(page, '#/parametres');
    await toucher(page, '.set-nav-it[href="#/parametres/notifications"]'); await attend(page, '#/parametres/notifications');
    const T = await ressort(page); ok(pareil(T, ['#/parametres', '#/profil', '#/messages']), `${n} : rubrique, liste, profil, puis la page d'où l'on venait`, T);
    // le geste retour du téléphone suit le même chemin
    await toucher(page, '#cq-moi .cq-pf'); await attend(page, '#/profil'); await toucher(page, '.p-barre a[href="#/parametres"]'); await attend(page, '#/parametres'); await toucher(page, '.set-nav-it[href="#/parametres/compte"]'); await attend(page, '#/parametres/compte');
    const G = []; for (let i = 0; i < 3; i++) { await page.goBack(); await page.waitForTimeout(350); G.push(await ici(page)); } ok(pareil(G, ['#/parametres', '#/profil', '#/messages']), `${n} : le geste retour du téléphone fait pareil`, G);
  }],
  // 3. enregistrer son profil : le formulaire ne revient pas
  ['modifier mon profil', TEL, async (page, n) => {
    await toucher(page, '#cq-moi .cq-pf'); await attend(page, '#/profil'); await toucher(page, '[data-pr-o="jeux"]'); await toucher(page, '.p-vue a[href="#/profil/modifier"]'); await attend(page, '#/profil/modifier');
    let T = await ressort(page); ok(pareil(T, ['#/profil', '#/messages']), `${n} : la flèche ramène au profil, puis aux messages`, T);
    await toucher(page, '#cq-moi .cq-pf'); await attend(page, '#/profil'); await toucher(page, '[data-pr-o="jeux"]'); await toucher(page, '.p-vue a[href="#/profil/modifier"]'); await attend(page, '#/profil/modifier');
    await toucher(page, '.form-actions .btn-ac, .form-actions [type="submit"]'); const bon = await attend(page, '#/profil'); T = await ressort(page); ok(bon && pareil(T, ['#/messages']), `${n} : enregistré, la flèche mène aux messages sans repasser par le formulaire`, { bon, T, err: await page.evaluate(() => (document.querySelector('.ferr') || {}).textContent) });
  }],
  // 4. conversations : la flèche, le doigt et le geste du téléphone ramènent à la page d'avant
  ['conversations', { ...TEL, motion: true }, async (page, n, ctx) => {
    await toucher(page, '#coque [data-nav="messages"]'); await attend(page, '#/messages'); await toucher(page, '#sn-list a[href="#/messages/a02"]'); await attend(page, '#/messages/a02'); await page.waitForTimeout(400);
    await toucher(page, '.chat-who'); await attend(page, '#/joueur/a02'); let T = await ressort(page); ok(pareil(T, ['#/messages/a02', '#/messages']), `${n} : liste, conversation, profil du mate, et retour par le même chemin`, T);
    await nav(page, 'joueur/a03', 700); await toucher(page, '#app a[href="#/messages/a03"]'); await attend(page, '#/messages/a03'); await page.waitForTimeout(400); T = await ressort(page); ok(pareil(T, ['#/joueur/a03', '#/messages']), `${n} : ouverte depuis un profil, elle ramène à ce profil`, T);
    await nav(page, 'joueur/a04', 700); await nav(page, 'messages/a04', 800); const doigt = await ctx.newCDPSession(page), t = (type, x) => doigt.send('Input.dispatchTouchEvent', { type, touchPoints: x == null ? [] : [{ x, y: 400 }] });
    await t('touchStart', 40); for (let k = 1; k <= 14; k++) { await t('touchMove', 40 + 19 * k); await page.waitForTimeout(16); } await t('touchEnd'); await page.waitForTimeout(900); const h = await ici(page); ok(h === '#/joueur/a04' && !(await page.evaluate(() => !!document.getElementById('nav-under'))), `${n} : glissée du doigt, elle ramène au même endroit que la flèche`, h);
  }],
  ['groupe', TEL, async (page, n) => {
    await toucher(page, '#sr-groups a[href="#/salons/g1"]'); await attend(page, '#/salons/g1'); await toucher(page, '#g-sal [data-chan=""]'); await attend(page, '#/groupe/g1'); let T = await ressort(page); ok(pareil(T, ['#/salons/g1']), `${n} : de la discussion à la page du groupe`, T);
    await nav(page, 'groupe', 500); const G = []; for (let i = 0; i < 2; i++) { await page.evaluate(() => { location.hash = '#/groupe/nouveau'; }); await page.waitForTimeout(500); G.push(await page.evaluate(() => { const d = document.getElementById('dlg'), o = d.open; if (o) d.close(); return o; })); } T = await ressort(page); ok(G[0] && G[1] && T.at(-1) === '#/salons/g1' && T.length <= 3, `${n} : « Créer un groupe » se rouvre, et la flèche ramène au groupe`, { G, T });
  }],
  // 5. après un vrai paiement (page extérieure), on ne retombe jamais sur la page de paiement, et on n'y est jamais coincé
  ['paiement', { ...TEL, pay: u => /checkPayment/.test(u.pathname) ? { json: { status: 'paid', item: 'theme:ocean' } } : { json: {} } }, async (page, n, ctx) => {
    await ctx.route('https://paiement.test/**', r => r.fulfill({ contentType: 'text/html', body: '<!doctype html><title>paiement</title><h1>Page de paiement</h1>' }));
    await toucher(page, '#cq-moi .cq-pf'); await attend(page, '#/profil'); await toucher(page, '.p-barre a[href="#/boutique"]'); await attend(page, '#/boutique');
    await page.goto('https://paiement.test/payer'); await page.goto(ORIGIN + '/index.html#/paiement/OMTEST1'); await page.waitForSelector('#app a[href="#/inventaire"]', { timeout: 15000 }); await ouvert(page);
    ok(!!(await sortie(page)).fleche, `${n} : la page a une flèche`); await toucher(page, '#app a[href="#/inventaire"]'); await attend(page, '#/inventaire');
    const T = await ressort(page); ok(!T.some(h => /paiement/.test(h)) && T.length <= 3 && T.at(-1) === '#/messages', `${n} : depuis l'inventaire, la flèche ramène aux messages sans repasser par le paiement`, T);
    ok(page.url().startsWith(ORIGIN), `${n} : la flèche ne sort jamais de Coopô`, page.url());
  }],
  ['paiement qui dure', { ...TEL, pay: () => ({ json: { status: 'pending' } }) }, async (page, n) => {
    await nav(page, 'boutique/packs', 500); await nav(page, 'paiement/OMTEST1', 700); const t = await page.evaluate(() => document.getElementById('app').innerText); const s = await sortie(page); ok(/Vérification du paiement/.test(t) && !!s.fleche, `${n} : pendant la vérification, on peut déjà ressortir`, { t: t.slice(0, 60), s });
    let T = await ressort(page); ok(pareil(T, ['#/boutique/packs', '#/messages']), `${n} : la flèche ramène à la boutique`, T);
  }],
  // 6. connexion : une fois connecté, on n'y revient pas
  ['connexion', TEL, async (page, n) => {
    await page.waitForFunction(() => /bienvenue/.test(location.hash)); await ouvert(page); await toucher(page, '#app a[href="#/connexion"]'); await attend(page, '#/connexion'); await toucher(page, '#app .n-ret'); ok(await attend(page, '#/bienvenue'), `${n} : la flèche ramène à la page d'accueil des visiteurs`, await ici(page));
    await toucher(page, '#app a[href="#/connexion"]'); await attend(page, '#/connexion'); await page.evaluate(() => window.__mock.signIn('a01@test.ci')); await page.waitForFunction(() => document.body.classList.contains('has-profile'), null, { timeout: 15000 }); await ouvert(page); const a = await ici(page);
    await toucher(page, '#cq-moi .cq-pf'); await attend(page, '#/profil'); const T = await ressort(page); await page.goBack().catch(() => {}); await page.waitForTimeout(900); const b = await ici(page); ok(a === '#/messages' && pareil(T, ['#/messages']) && !/connexion|bienvenue/.test(b), `${n} : connecté, ni la flèche ni le geste ne ramènent à la page de connexion`, { a, T, b });
  }, false],
  // 7. appuis rapides, et page rechargée au milieu
  ['appuis rapides', TEL, async (page, n) => {
    await toucher(page, '#cq-moi .cq-pf'); await attend(page, '#/profil'); await toucher(page, '.p-barre a[href="#/inventaire"]'); await attend(page, '#/inventaire'); const s = await sortie(page);
    for (let i = 0; i < 6; i++) { await page.touchscreen.tap(s.fleche[0], s.fleche[1]); await page.waitForTimeout(i % 2 ? 30 : 120); } await page.waitForTimeout(900); const f = await sortie(page), h = await ici(page); ok(page.url().startsWith(ORIGIN) && (f.colonne || f.fleche), `${n} : six appuis à la suite, on reste dans Coopô et jamais coincé`, { h, f });
  }],
  ['page rechargée', TEL, async (page, n) => {
    await toucher(page, '#cq-moi .cq-pf'); await attend(page, '#/profil'); await toucher(page, '.p-barre a[href="#/boutique"]'); await attend(page, '#/boutique'); await page.reload(); await page.waitForFunction(() => document.body.classList.contains('has-profile') && !document.documentElement.classList.contains('splash-on'), null, { timeout: 15000 }); await page.waitForTimeout(700);
    const T = await ressort(page); ok(pareil(T, ['#/profil', '#/messages']), `${n} : la flèche retrouve encore son chemin`, T);
  }],
  // 8. ordinateur : la croix ferme tous les réglages d'un coup
  ['ordinateur, réglages', { width: 1280, height: 800 }, async (page, n) => {
    await nav(page, 'matchs', 500); await nav(page, 'parametres', 500); for (const r of ['compte', 'apparence', 'aide']) { await page.click(`.set-nav-it[href="#/parametres/${r}"]`); await attend(page, '#/parametres/' + r); }
    await page.click('.set-x'); await page.waitForTimeout(600); const a = await ici(page); ok(a === '#/matchs', `${n} : la croix ramène à la page d'avant les réglages`, a);
    await nav(page, 'boutique', 400); await page.click('.n-ong a[href="#/boutique/plaques"]'); await attend(page, '#/boutique/plaques'); await page.goBack(); await page.waitForTimeout(400); const b = await ici(page); ok(b === '#/boutique', `${n} : le bouton « Précédent » du navigateur revient d'onglet en onglet, comme avant`, b);
  }],
];
// 9. toutes les pages en plein écran, ouvertes directement (lien reçu, notification) : une sortie, et on ne tourne jamais en rond
const PAGES = ['profil', 'profil/modifier', 'boutique', 'boutique/plaques', 'inventaire', 'parametres', 'parametres/profil', 'parametres/notifications', 'recherche', 'chercher', 'matchs', 'matchs/liste', 'joueur/a02', 'joueur/me', 'joueur/inconnu', 'messages/a02', 'messages/inconnu', 'groupes/communautes', 'groupes/annonces', 'groupes/sessions', 'groupes/tournois', 'groupe', 'groupe/g1', 'groupe/inconnu', 'notifications', 'aide', 'cgu', 'confidentialite', 'cookies', 'remboursement', 'contact', 'app', 'paiement', 'moderation', '@koffinight'];

(async () => {
  let i = 0, j = 0; const directes = [];
  const un = async () => {
    while (i < ESSAIS.length) { const [n, o, f, connecte] = ESSAIS[i++]; let r; try { r = await entre(o, '', connecte !== false); await f(r.page, n, r.context); ok(!r.log.errors.length, `${n} : aucune erreur`, r.log.errors); } catch (e) { ok(false, `${n} : l'essai va au bout`, String(e.message).split('\n')[0]); } finally { if (r) await r.browser.close(); } }
    const r = await entre(TEL); try { while (j < PAGES.length) { const p = PAGES[j++]; const page = await r.context.newPage(); page.on('pageerror', e => r.log.errors.push(e.message)); await page.goto(ORIGIN + '/index.html#/' + p); await page.waitForFunction(() => document.body.classList.contains('has-profile') && !document.documentElement.classList.contains('splash-on'), null, { timeout: 15000 }).catch(() => {}); await page.waitForTimeout(700);
      const s = await sortie(page), T = await ressort(page, 6), double = T.some((h, k) => T.indexOf(h) !== k); directes.push([p, (s.fleche || s.colonne) && T.length <= 3 && !double && !/COINCÉ|RIEN/.test(T.join()), T]); await page.close(); } ok(!r.log.errors.length, 'pages ouvertes directement : aucune erreur', r.log.errors); } finally { await r.browser.close(); }
  };
  await Promise.all([0, 1, 2, 3, 4, 5].map(un));
  const mal = directes.filter(d => !d[1]); ok(directes.length === PAGES.length && !mal.length, `${PAGES.length} pages ouvertes directement : une flèche ou la colonne, et on ressort en 3 appuis au plus`, mal.map(d => [d[0], ...d[2]]));
  console.log([...new Set(L)].sort((a, b) => a.slice(2).localeCompare(b.slice(2))).join('\n')); console.log(ko ? ko + ' échec(s)' : 'tout est bon');
})().catch(e => { console.error('TEST FAIL', e); process.exit(1); });
