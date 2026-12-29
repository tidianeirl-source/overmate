// Téléphone : chaque page plus haute que l'écran défile avec un vrai geste du doigt.
// Défaut de la version 68 : la liste des messages restait bloquée (« overflow:hidden »). Un défilement fait par programme (scrollTop) ne le voit pas :
// il faut envoyer un vrai geste au navigateur, comme ici.
const { launch, seed, open, nav, mkSeed } = require('./lib');
const PAGES = ['accueil', 'messages', 'matchs/liste', 'salons/g1', 'notifications', 'recherche', 'parametres', 'parametres/profil', 'profil', 'profil/modifier', 'joueur/a02', 'groupes/communautes', 'groupes/sessions', 'groupes/tournois', 'boutique', 'boutique/plaques', 'inventaire', 'aide', 'cgu', 'messages/a02', 'groupe/g1'];
(async () => {
  let ko = 0; const L = []; const ok = (c, m, x) => { if (!c) ko++; L.push((c ? '✓ ' : '✗ ') + m + (c ? '' : ' → ' + JSON.stringify(x))); };
  const mk = () => { const sd = mkSeed(), db = sd.db, now = Date.now();   // 16 mates, une longue discussion, un groupe rempli
    for (let i = 2; i <= 17; i++) { const u = 'a' + String(i).padStart(2, '0'); db[`requests/${u}_a01`] = { from: u, to: 'a01', participants: [u, 'a01'], status: 'accepted', at: now - i * 1e6 }; }
    for (let i = 0; i < 40; i++) { db['chats/a01_a02/messages/m' + i] = { from: i % 2 ? 'a01' : 'a02', text: 'Message ' + i, at: now - 9e6 + i * 6e4 }; db['groups/g1/messages/m' + i] = { from: i % 2 ? 'a01' : 'a03', text: 'Message ' + i, at: now - 9e6 + i * 6e4 }; }
    db['groups/g1'] = { name: 'Team 225', desc: 'Free Fire tous les soirs', game: 'Free Fire', image: '', private: false, owner: 'a01', mods: ['a03'], members: ['a01', 'a02', 'a03', 'a04', 'a05', 'a06', 'a07', 'a08', 'a09', 'a10', 'a11', 'a12'], invited: [], kicked: [], ageGroup: 'adult', at: now - 8e6, lastAt: now - 1000 };
    return sd; };
  await Promise.all([[360, 640], [412, 880]].map(async ([W, H]) => {
    const { browser, context, page, log } = await launch({ width: W, height: H, mobile: true, touch: true }); const doigt = await context.newCDPSession(page);
    const glisse = async (x, y0, y1) => { const T = (type, y) => doigt.send('Input.dispatchTouchEvent', { type, touchPoints: y == null ? [] : [{ x, y }] }); await T('touchStart', y0); for (let k = 1; k <= 10; k++) { await T('touchMove', y0 + (y1 - y0) * k / 10); await page.waitForTimeout(16); } await T('touchEnd'); await page.waitForTimeout(350); };
    const sd = mk(); await seed(page, sd.db, sd.users); await open(page, '', 500); await page.evaluate(() => window.__mock.signIn('a01@test.ci')); await page.waitForTimeout(2200); await page.evaluate(() => { const d = document.getElementById('dlg'); if (d && d.open) d.close(); });
    const ou = c => page.evaluate(c => { const z = c ? document.getElementById('chatbox') : document.querySelector('.frame'); return { y: Math.round(z.scrollTop), contenu: z.scrollHeight, ecran: z.clientHeight }; }, c);
    let longues = 0;
    for (const p of PAGES) { await nav(page, p, 650); const c = /^(messages|groupe)\//.test(p);
      if (c) await page.evaluate(() => { document.getElementById('chatbox').scrollTop = 0; });
      const a = await ou(c), reste = a.contenu - a.ecran - a.y; if (reste < 24) { if (p === 'messages' || c) ok(false, `${W} px, ${p} : la page de test devait être longue`, a); continue; }
      longues++; await glisse(Math.round(W * .62), Math.round(H * .7), Math.round(H * .35)); const b = await ou(c); ok(b.y >= a.y + Math.min(20, reste - 2), `${W} px, ${p} : la page suit le doigt`, { avant: a, apres: b }); }
    ok(longues >= 15, `${W} px : assez de pages longues pour que l'essai ait un sens`, longues);
    // et la dernière conversation arrive au-dessus de mon profil, posé en bas
    await nav(page, 'messages', 650); for (let i = 0; i < 9; i++) await glisse(Math.round(W * .62), Math.round(H * .7), Math.round(H * .2));
    const f = await page.evaluate(() => { const l = [...document.querySelectorAll('#sn-list .n-l')].at(-1).getBoundingClientRect(), m = document.getElementById('cq-moi').getBoundingClientRect(); return { lignes: document.querySelectorAll('#sn-list .n-l').length, bas: Math.round(l.bottom), profil: Math.round(m.top) }; });
    ok(f.lignes >= 16 && f.bas <= f.profil, `${W} px, messages : la dernière conversation s'atteint`, f);
    ok(!log.errors.length, `${W} px : aucune erreur`, log.errors); await browser.close();
  }));
  console.log(L.join('\n')); console.log(ko ? ko + ' échec(s)' : 'tout est bon');
})().catch(e => { console.error('TEST FAIL', e); process.exit(1); });
