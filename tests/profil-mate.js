// v29 — Statut et bio du joueur ; panneau « profil du mate » à droite d'une conversation (ordinateur large).
const { launch, seed, open, nav, mkSeed, overflow } = require('./lib');
const OUT = process.env.OUT || 'shots-profil-mate'; const fs = require('fs'); fs.mkdirSync(OUT, { recursive: true });
const out = []; const ok = (n, c, x) => out.push((c ? 'OK   ' : 'ÉCHEC') + ' ' + n + (x !== undefined && !c ? ' → ' + JSON.stringify(x).slice(0, 500) : ''));
const mk = () => { const sd = mkSeed(), db = sd.db, now = Date.now();
  ['a03', 'a05', 'a07'].forEach(u => { db['requests/' + u + '_a01'] = { from: u, to: 'a01', participants: [u, 'a01'], status: 'accepted', at: now - 9e6 }; });
  Object.assign(db['profiles/a03'], { status: 'Je passe exam 😅', bio: 'Sniper sur CoD Mobile.\nRanked le soir.', rejoue: 3 });
  Object.assign(db['profiles/a05'], { status: 'Appelle-moi au 07 08 09 10 11', bio: 'Mon site : www.exemple.com' });   // jamais affichés
  db['groups/g5'] = { name: 'COD Mobile 225', desc: '', game: '', image: '', private: false, owner: 'a01', mods: [], members: ['a01', 'a03'], invited: [], kicked: [], ageGroup: 'adult', at: now - 3e6, lastAt: now - 1000 };
  db['chats/a01_a03/messages/m1'] = { from: 'a03', text: 'Salut', at: now - 3600e3 };
  return sd; };
(async () => {
  for (const [W, H, dev] of [[1440, 860, 'pc'], [1100, 800, 'pc1100'], [360, 740, 'tel']]) {
    const tel = W < 800; const { browser, page, log } = await launch({ width: W, height: H, mobile: tel, touch: tel }); const ev = (f, a) => page.evaluate(f, a);
    const sd = mk(); await seed(page, sd.db, sd.users); await open(page, '', 600); await ev(() => window.__mock.signIn('a01@test.ci')); await page.waitForTimeout(2600);
    await ev(() => { const d = document.getElementById('dlg'); if (d && d.open) d.close(); });
    await nav(page, 'messages/a03', 1200);
    const mp = await ev(() => { const s = document.querySelector('.mp-side'); if (!s) return null; const cs = getComputedStyle(s); return { shown: cs.display !== 'none', w: Math.round(s.getBoundingClientRect().width), txt: s.textContent.replace(/\s+/g, ' ') }; });
    if (W >= 1200) {
      ok(`${dev} : panneau du mate à droite (300 px) avec statut, bio, compatibilité, groupe en commun`, mp && mp.shown && mp.w === 300 && /Je passe exam/.test(mp.txt) && /Sniper sur CoD Mobile/.test(mp.txt) && /Compatibilité/.test(mp.txt) && /COD Mobile 225/.test(mp.txt) && /3 rejoueraient/.test(mp.txt), mp);
      const chat = await ev(() => Math.round(document.querySelector('.chat-page').getBoundingClientRect().width)); ok(`${dev} : la conversation garde de la place (au moins 600 px)`, chat >= 600, chat);
    } else ok(`${dev} : pas de panneau sous 1 200 px de large`, !mp || !mp.shown, mp);
    ok(`${dev} : en haut de la conversation, le statut du mate`, /Je passe exam/.test(await ev(() => document.querySelector('.chat-head').textContent)));
    await page.screenshot({ path: `${OUT}/${dev}-conversation.png` });
    await nav(page, 'messages/a05', 1000);
    const bad = await ev(() => (document.querySelector('.chat-head').textContent + ' ' + ((document.querySelector('.mp-side') || {}).textContent || '')));
    ok(`${dev} : un statut ou une bio avec un numéro ou un lien n'est jamais affiché`, !/07 08|exemple\.com/.test(bad), bad.slice(0, 200));
    await nav(page, 'joueur/a03', 1000);
    const pp = await ev(() => ({ st: (document.querySelector('.pp-status') || {}).textContent, bio: (document.querySelector('.pp-bio p') || {}).textContent }));
    ok(`${dev} : profil du joueur → statut sous le nom, bio dans « À propos »`, pp.st === 'Je passe exam 😅' && /Sniper sur CoD Mobile/.test(pp.bio || ''), pp);
    // écrire son statut et sa bio
    await nav(page, 'profil/modifier', 1200);
    await page.fill('#f-status', 'Appelle au 0708091011'); await page.fill('#f-bio', 'Ranked le soir'); await ev(() => document.querySelector('#pf button[type=submit]').click()); await page.waitForTimeout(1200);
    let st = await ev(() => ({ db: window.__mock.db['profiles/a01'].status, err: document.body.textContent.includes('Pas de numéro de téléphone dans ton statut') }));
    ok(`${dev} : un numéro dans le statut → refusé avec un message, rien d'enregistré`, st.err && st.db === undefined, st);
    await page.fill('#f-status', '  De retour   ce soir  '); await page.fill('#f-bio', 'Ranked le soir.\nVocal ok.'); await ev(() => document.querySelector('#pf button[type=submit]').click()); await page.waitForTimeout(1800);
    st = await ev(() => ({ s: window.__mock.db['profiles/a01'].status, b: window.__mock.db['profiles/a01'].bio }));
    ok(`${dev} : statut et bio enregistrés dans le profil (espaces nettoyés)`, st.s === 'De retour ce soir' && st.b === 'Ranked le soir.\nVocal ok.', st);
    const ov = await overflow(page); ok(`${dev} : rien ne déborde`, ov.scrollW <= ov.w && !ov.bad.length, ov);
    ok(`${dev} : aucune erreur`, !log.errors.length, log.errors);
    await browser.close();
  }
  console.log(out.join('\n')); const bad = out.filter(l => l.startsWith('ÉCHEC')).length; console.log(bad ? `${bad} échec(s)` : 'Tout est bon.');
})();
