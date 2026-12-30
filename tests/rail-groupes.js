// v68 — Mes groupes dans la barre de gauche, comme dans Root : une photo par groupe, puis le « + ». (Sur ordinateur, c'étaient des onglets en haut jusqu'à la version 96.)
// Le « + » ouvre une feuille : mes invitations, mes groupes, « Explorer » et « Créer un groupe ». Il porte le nombre d'invitations.
const { launch, seed, open, nav, mkSeed } = require('./lib');
const OUT = process.env.OUT || 'shots-railg'; const fs = require('fs'); fs.mkdirSync(OUT, { recursive: true });
const out = []; const ok = (n, c, x) => out.push((c ? 'OK   ' : 'ÉCHEC') + ' ' + n + (x !== undefined && !c ? ' → ' + JSON.stringify(x).slice(0, 420) : ''));
function seedGroups() {
  const sd = mkSeed(), db = sd.db, now = Date.now();
  ['a02', 'a03', 'a04', 'a05', 'a09'].forEach(u => { db[`requests/${u}_a01`] = { from: u, to: 'a01', participants: [u, 'a01'], status: 'accepted', at: now - 9e6 }; });
  db['groups/g1'] = { name: 'Les lions de Free Fire', desc: 'Ranked tous les soirs.', game: 'Free Fire', image: '', private: false, owner: 'a04', mods: [], members: ['a04', 'a05'], invited: [], kicked: [], ageGroup: 'adult', at: now - 5e6 };
  db['groups/g2'] = { name: 'Team privée eFootball', desc: '', game: 'eFootball', image: '', private: true, owner: 'a02', mods: [], members: ['a02', 'a08'], invited: ['a01'], kicked: [], ageGroup: 'adult', at: now - 4e6 };
  db['groups/g3'] = { name: 'Mes potes du campus', desc: '', game: '', image: '', private: true, owner: 'a03', mods: [], members: ['a01', 'a03'], invited: [], kicked: [], ageGroup: 'adult', at: now - 3e6, lastAt: now - 1000 };
  db['groups/g4'] = { name: 'Valorant du dimanche', desc: '', game: 'Valorant', image: '', private: false, owner: 'a01', mods: [], members: ['a01', 'a05', 'a09'], invited: [], kicked: [], ageGroup: 'adult', at: now - 8e6, lastAt: now - 5 * 3600e3 };
  db['groups/g3/messages/x1'] = { from: 'a03', text: 'Salut la team', at: now - 60e3 };
  return sd;
}
(async () => { await Promise.all([[1440, 900, 'ordinateur'], [999, 760, 'tablette'], [390, 844, 'téléphone']].map(async ([W, H, dev]) => {
  const pc = W >= 1000, base = pc ? '#/groupe/' : '#/salons/', plusSel = '#coque .cq-bas [data-cq-plus]', arrivee = pc ? '#/mates' : '#/messages';
  const { browser, page, log } = await launch({ width: W, height: H, mobile: W < 800, touch: W < 800 }); const ev = (f, a) => page.evaluate(f, a);
  const rail = () => ev(s => { const v = e => !!e && e.getClientRects().length > 0, pl = document.querySelector(s); return { nav: [...document.querySelectorAll('#coque .cq-main a')].map(a => a.dataset.nav).join(), groupes: [...document.querySelectorAll('#sr-groups .cq-g')].map(a => a.getAttribute('href')).join(), neufs: [...document.querySelectorAll('#sr-groups .cq-g.neuf')].map(a => a.getAttribute('href')).join(),
    plus: v(pl), pastille: (pl && pl.querySelector('.cq-inv') || {}).textContent || '', hash: location.hash, vis: v(document.getElementById('coque')), msg: (document.querySelector('#coque [data-nav="messages"] .tb-badge') || {}).textContent || '' }; }, plusSel);
  const sd = seedGroups(); await seed(page, sd.db, sd.users);
  await open(page, '', 600); await ev(() => window.__mock.signIn('a01@test.ci')); await page.waitForTimeout(2600);
  await ev(() => { const d = document.getElementById('dlg'); if (d && d.open) d.close(); });
  await nav(page, 'messages', 1200);
  let r = await rail();
  ok(`${dev} : la barre a Messages et Matchs, puis mes groupes (le plus récent d'abord) et le « + »`, r.vis && r.nav === 'messages,matchs' && r.groupes === `${base}g3,${base}g4` && r.plus, r);
  ok(`${dev} : un groupe avec du nouveau a sa marque ; Messages ne compte que les messages privés`, r.neufs.includes('g3') && r.msg === '', r);
  ok(`${dev} : une invitation → pastille 1 sur le « + »`, r.pastille === '1', r);
  await page.click(plusSel); await page.waitForTimeout(500);
  let d = await ev(() => { const g = document.getElementById('dlg'); return { open: g.open, t: (g.querySelector('h3') || {}).textContent, inv: [...g.querySelectorAll('.g-inv b')].map(b => b.textContent).join(), mine: [...g.querySelectorAll('#cq-gl b > span')].map(b => b.textContent).join(), act: [...g.querySelectorAll('.n-carte-l b')].map(b => b.textContent).join() }; });
  ok(`${dev} : le « + » ouvre la feuille : l'invitation en haut, mes groupes, « Explorer » et « Créer un groupe »`, d.open && d.t === 'Tes groupes' && d.inv === 'Team privée eFootball' && d.mine === 'Mes potes du campus,Valorant du dimanche' && /Explorer/.test(d.act) && /Créer un groupe/.test(d.act), d);
  await page.screenshot({ path: `${OUT}/${W}-1-feuille.png` });
  await page.fill('#cq-q', 'valo'); await page.waitForTimeout(150);
  ok(`${dev} : filtrer « valo » → un seul groupe`, (await ev(() => [...document.querySelectorAll('#cq-gl > a')].filter(a => !a.hidden).length)) === 1);
  await page.click('#dlg [data-gdecline="g2"]'); await page.waitForTimeout(1200); r = await rail();
  ok(`${dev} : invitation refusée → la pastille disparaît, je ne suis plus invité`, !r.pastille && !(await ev(() => (window.__mock.db['groups/g2'].invited || []).includes('a01'))), r);
  await ev(() => { const g = document.getElementById('dlg'); if (g.open) g.close(); });
  // une invitation qui arrive pendant qu'on est ailleurs
  await nav(page, 'matchs', 500); await nav(page, arrivee.slice(2), 800);
  await ev(() => { const g = GROUPS.find(x => x.id === 'g1'); g.invited = [...(g.invited || []), DB.uid()]; renderNotifBadge(); }); r = await rail();
  ok(`${dev} : une invitation arrive → pastille 1 sur le « + », sans changer de page`, r.pastille === '1' && r.hash === arrivee, r);
  await ev(() => { const g = GROUPS.find(x => x.id === 'g1'); g.invited = g.invited.filter(u => u !== DB.uid()); renderNotifBadge(); }); r = await rail();
  ok(`${dev} : … et elle part quand l'invitation n'est plus là`, !r.pastille, r);
  await page.click(plusSel); await page.waitForTimeout(400); await page.click('#dlg [data-cq-creer]'); await page.waitForTimeout(500);
  ok(`${dev} : « Créer un groupe » ouvre la création (étape 1)`, await ev(() => document.getElementById('dlg').open && /Étape 1 sur 2/.test(document.getElementById('dlg').textContent)));
  await ev(() => document.getElementById('dlg').close()); await page.waitForTimeout(200);
  // ouvrir un groupe depuis sa photo
  await page.click(`#sr-groups a[href="${base}g3"]`); await page.waitForTimeout(1300);
  const g3 = await ev(() => ({ hash: location.hash, on: (document.querySelector('#sr-groups [aria-current="page"]') || { getAttribute: () => '' }).getAttribute('aria-label'), nom: (document.querySelector('.n-gc h2') || {}).textContent || '', salons: document.querySelectorAll('#g-sal [data-chan]').length, membres: document.querySelectorAll('#g-mem .n-mb').length }));
  ok(`${dev} : toucher la photo d'un groupe l'ouvre (${pc ? 'la discussion, avec ses salons et ses membres à côté' : 'sa page : ses salons et ses membres'}), et sa photo est marquée`, g3.hash === base + 'g3' && /campus/.test(g3.on) && /campus/.test(g3.nom) && g3.salons === 1 && g3.membres === 2, g3);
  if (!pc) { await page.click('#g-sal [data-chan]'); await page.waitForTimeout(1000); }
  r = await rail(); ok(`${dev} : groupe lu → plus de marque de nouveauté`, !r.neufs.includes('g3'), r);
  await page.screenshot({ path: `${OUT}/${W}-2-groupe.png` });
  ok(`${dev} : aucune erreur`, !log.errors.length, log.errors);
  await browser.close(); }));
  console.log(out.join('\n')); const ko = out.filter(l => l.startsWith('ÉCHEC')).length; console.log(ko ? ko + ' échec(s)' : 'Tout est bon.');
})().catch(e => { console.error('TEST FAIL', e); process.exit(1); });
