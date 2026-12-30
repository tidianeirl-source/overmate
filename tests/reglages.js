// v31 (version 65) — Réglages disposés comme ceux de Root (demande d'Aki du 11 décembre 2026, avec une capture).
// 1. Ordinateur : les rubriques à gauche (moi en haut, puis trois groupes), la rubrique choisie à droite avec une croix ; « Mon profil » par défaut.
// 2. Téléphone : #/parametres montre la liste des rubriques ; chaque rubrique s'ouvre sur sa page, avec « Réglages » pour revenir.
// 3. Mon profil : l'aperçu en direct, et « Modifier » pour le statut, la bio, le pseudo et la photo. C'est enregistré dans le profil
//    (les mêmes champs qu'avant) ; numéro de téléphone, lien, pseudo déjà pris et deuxième changement de pseudo sont refusés ;
//    le reste du profil (jeux, horaires, pseudos en jeu…) ne bouge pas.
// 4. Tous les anciens réglages sont toujours là, chacun dans sa rubrique : confidentialité, joueurs bloqués, compte et suppression,
//    thème et mode léger, notifications, installer, parrainage, aide.
// 5. Rien ne déborde, aucune erreur.
const { launch, seed, open, nav, mkSeed, overflow } = require('./lib');
const OUT = process.env.OUT || 'shots-reglages'; const fs = require('fs'); fs.mkdirSync(OUT, { recursive: true });
const out = []; const ok = (n, c, x) => out.push((c ? 'OK   ' : 'ÉCHEC') + ' ' + n + (x !== undefined && !c ? ' → ' + JSON.stringify(x).slice(0, 500) : ''));
const RUB = ['profil', 'confidentialite', 'bloques', 'compte', 'apparence', 'notifications', 'appli', 'parrainage', 'aide'];
(async () => {
  await Promise.all([[1280, 860, 'pc'], [360, 760, 'tel']].map(async ([W, H, dev]) => {
    const tel = W < 800; const { browser, page, log } = await launch({ width: W, height: H, mobile: tel, touch: tel }); const ev = (f, a) => page.evaluate(f, a);
    const sd = mkSeed(), now = Date.now(); sd.db['blocks/a01/list/a06'] = { at: now - 9e6 };
    await seed(page, sd.db, sd.users); await open(page, '', 600); await ev(() => window.__mock.signIn('a01@test.ci')); await page.waitForTimeout(2600);
    await ev(() => { const d = document.getElementById('dlg'); if (d && d.open) d.close(); });
    const vis = s => ev(s => { const e = document.querySelector(s); return !!e && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().width > 0; }, s);
    const prof = () => ev(() => window.__mock.db['profiles/a01']);
    const avant = await prof();
    // ---- 1 / 2 : la disposition
    await nav(page, 'parametres', 900);
    const L = await ev(() => ({ items: [...document.querySelectorAll('.set-nav-it')].map(a => a.getAttribute('href').split('/')[2] + (a.getAttribute('aria-current') ? '*' : '')),
      heads: [...document.querySelectorAll('.set-nav-h')].map(x => x.textContent), me: (document.querySelector('.set-me b') || {}).textContent, h2: (document.getElementById('set-h2') || {}).textContent,
      ver: (document.querySelector('.set-ver') || {}).textContent || '' }));
    ok(`${dev} : neuf rubriques en trois groupes (Mon compte, L'appli, Plus), avec mon pseudo en haut et la version de Coopô en bas`, L.items.map(x => x.replace('*', '')).join() === RUB.join() && L.heads.join('|') === "Mon compte|L'appli|Plus" && L.me === 'KoffiNight' && /^Version de Coopô : \d+$/.test(L.ver), L);
    if (!tel) {
      ok(`${dev} : la liste à gauche et « Mon profil » à droite, avec la croix pour fermer`, await vis('.set-nav') && await vis('.set-main') && L.h2 === 'Mon profil' && L.items[0] === 'profil*' && await vis('.set-x') && !(await vis('.set-main .n-ret')), L);
      const pos = await ev(() => { const a = document.querySelector('.set-nav').getBoundingClientRect(), b = document.querySelector('.set-main').getBoundingClientRect(); return { navR: Math.round(a.right), mainL: Math.round(b.left), navW: Math.round(a.width) }; });
      ok(`${dev} : la colonne des rubriques est bien à gauche de la rubrique`, pos.navR <= pos.mainL && pos.navW >= 220 && pos.navW <= 340, pos);
    } else {
      ok(`${dev} : #/parametres montre seulement la liste des rubriques, avec « Profil » pour revenir`, await vis('.set-nav') && !(await vis('.set-main')) && await vis('.set-nav .n-ret') && !(await vis('.set-x')), L);
      await ev(() => document.querySelector('.set-nav-it[href="#/parametres/confidentialite"]').click()); await page.waitForTimeout(800);
      ok(`${dev} : toucher « Confidentialité » ouvre sa page ; la liste n'est plus affichée ; « Réglages » ramène à la liste`, (await ev(() => location.hash)) === '#/parametres/confidentialite' && !(await vis('.set-nav')) && await vis('.set-main') && await vis('.set-main .n-ret') && !!(await page.$('#pv-tags')));
      await ev(() => document.querySelector('.set-main .n-ret').click()); await page.waitForTimeout(800);
      ok(`${dev} : retour à la liste`, (await ev(() => location.hash)) === '#/parametres' && await vis('.set-nav'));
    }
    // ---- 3 : Mon profil
    await nav(page, 'parametres/profil', 900);
    const pv = await ev(() => ({ name: (document.querySelector('.set-pc-name b') || {}).textContent, bio: (document.querySelector('.set-pc-bio') || {}).textContent, msg: (document.querySelector('.set-pc-msg') || {}).textContent,
      rows: [...document.querySelectorAll('.set-col .set-row-t b')].map(b => b.textContent), edits: [...document.querySelectorAll('.set-row [data-set-edit]')].map(b => b.dataset.setEdit) }));
    ok(`${dev} : Mon profil → l'aperçu en direct (pseudo, « Ajoute une bio », « Écrire à @KoffiNight ») et les lignes Pseudo, Statut, Bio, Photo de profil`, pv.name === 'KoffiNight' && /Ajoute une bio/.test(pv.bio) && pv.msg === 'Écrire à @KoffiNight' && pv.rows.slice(0, 4).join() === 'Pseudo,Statut,Bio,Photo de profil' && pv.edits.join() === 'name,status,bio,photo', pv);
    const edit = async (k, v) => { await ev(k => document.querySelector(`.set-row [data-set-edit="${k}"]`).click(), k); await page.waitForTimeout(300); await page.fill('#q-in', v); await page.click('#q-ok'); await page.waitForTimeout(1200);
      return ev(() => { const d = document.getElementById('dlg'); return { open: d.open, err: (d.querySelector('#q-err') || {}).textContent || '' }; }); };
    const closeDlg = () => ev(() => { const d = document.getElementById('dlg'); if (d.open) d.close(); });
    let r = await edit('status', 'Ranked ce soir, qui vient ?');
    ok(`${dev} : statut → enregistré dans le profil et visible dans l'aperçu`, !r.open && (await prof()).status === 'Ranked ce soir, qui vient ?' && (await ev(() => (document.querySelector('.set-pc .mp-bubble') || {}).textContent)) === 'Ranked ce soir, qui vient ?', r);
    r = await edit('bio', 'Appelle-moi au 07 08 09 10 11'); await closeDlg();
    ok(`${dev} : bio avec un numéro de téléphone → refusée, rien n'est enregistré`, r.open && /numéro/.test(r.err) && !(await prof()).bio, r);
    r = await edit('bio', 'Mon serveur : https://exemple.com'); await closeDlg();
    ok(`${dev} : bio avec un lien → refusée`, r.open && /lien/.test(r.err) && !(await prof()).bio, r);
    r = await edit('bio', 'Je joue surtout le soir, vocal ok.');
    ok(`${dev} : bio → enregistrée et visible dans l'aperçu`, !r.open && (await prof()).bio === 'Je joue surtout le soir, vocal ok.' && /Je joue surtout le soir/.test(await ev(() => document.querySelector('.set-pc-bio').textContent)), r);
    r = await edit('name', 'AwaBuild'); await closeDlg();
    ok(`${dev} : pseudo déjà pris (AwaBuild) → refusé`, r.open && /déjà pris/.test(r.err) && (await prof()).name === 'KoffiNight', r);
    r = await edit('name', 'K'); await closeDlg();
    ok(`${dev} : pseudo trop court → refusé`, r.open && /3 à 20 caractères/.test(r.err), r);
    const nn = tel ? 'Koffi_Tel' : 'Koffi_Pc';
    r = await edit('name', nn);
    const nm = await ev(n => { const d = window.__mock.db; return { name: d['profiles/a01'].name, lower: d['profiles/a01'].nameLower, neuf: !!d['usernames/' + n.toLowerCase()], ancien: !!d['usernames/koffinight'], at: !!d['profiles/a01'].nameAt }; }, nn);
    ok(`${dev} : nouveau pseudo → enregistré, réservé, et l'ancien redevient libre (comme avec le formulaire complet)`, !r.open && nm.name === nn && nm.lower === nn.toLowerCase() && nm.neuf && !nm.ancien && nm.at, nm);
    r = await edit('name', 'Koffi_Encore'); await closeDlg();
    ok(`${dev} : deuxième changement de pseudo tout de suite → refusé (un tous les 14 jours)`, r.open && r.err.length > 10 && (await prof()).name === nn, r);
    await ev(() => document.querySelector('.set-row [data-set-edit="photo"]').click()); await page.waitForTimeout(300);
    await ev(() => document.querySelector('[data-q-hue="150"]').click()); await page.click('#q-ok'); await page.waitForTimeout(1200);
    ok(`${dev} : photo → la couleur choisie est enregistrée`, JSON.stringify((await prof()).avatar) === JSON.stringify({ hue: 150 }), (await prof()).avatar);
    const apres = await prof();
    const same = ['games', 'hours', 'days', 'style', 'platforms', 'langs', 'tags', 'ranks', 'goal', 'voice', 'country', 'privacy', 'ageGroup'].filter(k => JSON.stringify(avant[k]) !== JSON.stringify(apres[k]));
    const keys = Object.keys(apres).filter(k => !(k in avant)).sort().join();
    ok(`${dev} : le reste du profil n'a pas bougé ; seuls des champs déjà connus sont ajoutés (status, bio, nameAt)`, !same.length && /^(bio,)?(nameAt,)?(status)?$/.test(keys.replace(/,$/, '')), { same, keys });
    await page.screenshot({ path: `${OUT}/${dev}-1-profil.png` });
    // remettre le pseudo (pour les captures et les vérifications suivantes)
    await ev(() => { const k = 'profiles/a01'; window.__mock.set(k, { ...window.__mock.db[k], nameAt: 0 }); S.me.nameAt = 0; });
    // ---- 4 : chaque rubrique
    const R = {};
    for (const k of RUB) { await nav(page, 'parametres/' + k, 700);
      R[k] = await ev(() => ({ h2: document.getElementById('set-h2').textContent, cur: (document.querySelector('.set-nav-it[aria-current]') || {}).getAttribute?.('href') || '',
        has: ['#pv-tags', '#pv-online', '[data-unblock]', '#del', '#set-lite', '#set-plate-motion', '#notif-toggle', '[data-install-box]', '.ref-panel', '#set-pw'].filter(s => document.querySelector(s)),
        links: document.querySelectorAll('.set-main .set-link').length, mail: /a01@test\.ci/.test(document.querySelector('.set-main').textContent),
        body: [...document.querySelector('.set-main').children].filter(e => !e.matches('.n-h')).map(e => e.textContent).join(' ').replace(/\s+/g, ' ').slice(0, 300) }));
      const ov = await overflow(page); if (ov.scrollW > ov.w || ov.bad.length) R[k].ov = ov;
      await page.screenshot({ path: `${OUT}/${dev}-2-${k}.png` }); }
    const want = { confidentialite: ['#pv-tags', '#pv-online'], bloques: ['[data-unblock]'], compte: ['#del', '#set-pw'], apparence: ['#set-lite', '#set-plate-motion'], appli: ['[data-install-box]'], parrainage: ['.ref-panel'] };
    const badR = Object.entries(want).filter(([k, s]) => s.join() !== R[k].has.join());
    ok(`${dev} : chaque ancien réglage est dans sa rubrique (confidentialité, bloqués, compte, mode léger, installer, parrainage)`, !badR.length, badR.map(([k]) => [k, R[k]]));
    // (dans le navigateur des vérifications, les notifications sont bloquées : c'est alors l'explication qui s'affiche, comme avant)
    ok(`${dev} : Notifications → le réglage des notifications de cet appareil (ou pourquoi elles sont bloquées)`, R.notifications.has.includes('#notif-toggle') || /Les notifications sont bloquées pour Coopô|ne gère pas les notifications/.test(R.notifications.body), R.notifications);
    ok(`${dev} : Compte → mon e-mail (vu par moi seul), « Changer le mot de passe » et « Supprimer mon compte »`, R.compte.mail && R.compte.has.includes('#set-pw') && R.compte.has.includes('#del'), R.compte);
    ok(`${dev} : Aide et infos → les six pages d'aide et d'informations`, R.aide.links === 6, R.aide);
    ok(`${dev} : la rubrique ouverte est marquée dans la liste, et son titre est en haut`, RUB.every(k => R[k].cur === '#/parametres/' + k), RUB.map(k => [k, R[k].cur]));
    ok(`${dev} : rien ne déborde, dans aucune rubrique`, RUB.every(k => !R[k].ov), RUB.filter(k => R[k].ov).map(k => [k, R[k].ov]));
    // déblocage, mode léger, fermer
    await nav(page, 'parametres/bloques', 700); await page.click('[data-unblock]'); await page.waitForTimeout(600);
    ok(`${dev} : « Débloquer » → le joueur est débloqué, la rubrique se redessine`, !(await ev(() => !!window.__mock.db['blocks/a01/list/a06'])) && /Tu n'as bloqué personne/.test(await ev(() => document.querySelector('.set-main').textContent)));
    await nav(page, 'parametres/apparence', 700); await page.click('#set-lite'); await page.waitForTimeout(300); const lite = await ev(() => liteOn()); await page.click('#set-lite'); await page.waitForTimeout(300);
    ok(`${dev} : mode léger → s'active et se désactive`, lite && !(await ev(() => liteOn())));
    await nav(page, 'parametres/compte', 700); await page.click('#set-pw'); await page.waitForTimeout(300);
    ok(`${dev} : « Changer le mot de passe » → une fenêtre explique qu'un lien est envoyé par e-mail`, await ev(() => { const d = document.getElementById('dlg'); return d.open && /lien/.test(d.textContent) && !!d.querySelector('#pw-go'); }));
    ok(`${dev} : ce lien, comme l'e-mail qui confirme une adresse, part en français`, await ev(() => firebase.auth().languageCode) === 'fr', await ev(() => firebase.auth().languageCode));
    await closeDlg();
    // v72 : la croix ramène à la page d'avant les réglages (ici, le profil) ; avant, elle ouvrait toujours le profil. Les autres cas sont dans tests/retour.js.
    if (!tel) { await nav(page, 'profil', 500); await nav(page, 'parametres', 500); await nav(page, 'parametres/aide', 600); await ev(() => document.querySelector('.set-x').click()); await page.waitForTimeout(700);
      ok(`${dev} : la croix ferme les réglages (retour au profil)`, (await ev(() => location.hash)) === '#/profil'); }
    await nav(page, 'parametres/themes', 600); ok(`${dev} : l'ancien lien « Mes thèmes » mène toujours à la boutique`, (await ev(() => location.hash)) === '#/boutique');
    ok(`${dev} : aucune erreur`, !log.errors.length, log.errors);
    await browser.close();
  }));
  // Version 70 — Notifications de cet appareil : « Activer » était écrit en blanc sur gris clair, et « Désactiver » était coupé. (Ce navigateur bloque les notifications : on fait semblant qu'elles sont permises.)
  await Promise.all([[360, 740, 'tel'], [1280, 800, 'pc']].map(async ([W, H, dev]) => {
    const { browser, page, log } = await launch({ width: W, height: H, mobile: W < 800, touch: W < 800 });
    await page.addInitScript(() => { window.__perm = 'default'; const N = class extends EventTarget { static get permission() { return window.__perm; } static async requestPermission() { return 'granted'; } }; Object.defineProperty(window, 'Notification', { value: N, configurable: true }); });
    const sd = mkSeed(); await seed(page, sd.db, sd.users); await open(page, '', 600); await page.evaluate(() => window.__mock.signIn('a01@test.ci')); await page.waitForTimeout(2200);
    for (const peau of ['defaut', 'sombre']) for (const [mot, perm, oui] of [['Activer', 'default', false], ['Désactiver', 'granted', true]]) {
      await page.evaluate(([s, p, o]) => { S.skin = s; document.documentElement.dataset.skin = s; window.__perm = p; S.notifyOn = o; const d = document.getElementById('dlg'); if (d && d.open) d.close(); }, [peau, perm, oui]);
      await nav(page, 'parametres', 300); await nav(page, 'parametres/notifications', 600);
      const e = await page.evaluate(() => { const b = document.getElementById('notif-toggle'); if (!b) return null; const c = getComputedStyle(b), lum = t => { const [r, g, v] = t.match(/[\d.]+/g).map(Number).map(x => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * v; };
        const x = lum(c.color), y = lum(c.backgroundColor), t = document.createRange(); t.selectNodeContents(b); const r = t.getBoundingClientRect(), z = b.getBoundingClientRect();
        return { texte: b.textContent.trim(), contraste: +((Math.max(x, y) + .05) / (Math.min(x, y) + .05)).toFixed(1), marge: [Math.round(r.left - z.left), Math.round(z.right - r.right)] }; });
      ok(`${dev}, thème ${peau} : le bouton « ${mot} » des notifications se lit et n'est pas coupé`, e && e.texte === mot && e.contraste >= 4.5 && Math.min(...e.marge) >= 6, e); }
    ok(`${dev} : notifications permises, aucune erreur`, !log.errors.length, log.errors); await browser.close();
  }));
  console.log(out.join('\n')); const bad = out.filter(l => l.startsWith('ÉCHEC')).length; console.log(bad ? `${bad} échec(s)` : 'Tout est bon.');
})();
