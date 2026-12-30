/* Coopô — service worker
   - À l’ouverture, servir la page installée avec ses scripts. Chaque nouvelle version remplace le tout à l’installation du service worker.
   - Connexion lente : si le réseau n'a pas répondu en 3 secondes, la dernière version enregistrée s'affiche tout de suite
     (la nouvelle version continue d'arriver en arrière-plan et sera là à la prochaine ouverture).
   - Hors connexion, la dernière version enregistrée s'affiche.
   - Firebase, Google, CinetPay et les polices ne sont jamais mis en cache ici. */
// v22 — Le code du site est dans js/ : à chaque mise en ligne, changer V ici ET le ?v= des balises <script> d'index.html (même nombre).
// Ainsi une page est toujours servie avec le code de sa version (jamais une page neuve avec un vieux fichier gardé en cache).
const V = 99;
const CACHE = 'coopo-v' + V;
const PLAQUES = 'coopo-plaques-1';   // v75 — les images des plaques, (v83) des bannières et (v90) des thèmes : gardées d'une version à l'autre, pour ne pas les retélécharger à chaque mise en ligne
const WAIT_MS = 3000;
const JS = ['ouverture', 'base', 'navigation', 'coque', 'bannieres', 'pages', 'fiche', 'accueil', 'themes', 'boutique', 'appareil', 'apparence', 'connexion', 'mates', 'cherche', 'messages', 'appels', 'medias', 'sessions-flammes', 'groupes', 'hype', 'horizon', 'communaute', 'pages-infos', 'firebase', 'demarrage'];   // dans l'ordre d'index.html
const ICONS = ['icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png', 'badge-96.png', 'favicon-32.png', 'coopo.svg', 'logo.svg'].map(n => './icons/v4/' + n);
const SHELL = ['./', './index.html', './manifest.webmanifest', ...ICONS, ...JS.map(n => './js/' + n + '.js?v=' + V)];

// v92 — L'appli Windows a deux fichiers de plus (pc/appli.js et .css). Un navigateur ne les demande jamais : on ne les prépare que si la version d'avant les avait déjà gardés.
const APPLI = ['./pc/appli.css?v=' + V, './pc/appli.js?v=' + V];
const dansAppli = async () => { try { for (const k of await caches.keys()) if ((await (await caches.open(k)).keys()).some(r => r.url.includes('/pc/appli.js'))) return true; } catch (err) {} return false; };

self.addEventListener('install', e => {
  // { cache: 'reload' } : à chaque nouvelle version, ces fichiers sont redemandés au serveur (jamais une vieille copie gardée par le navigateur)
  e.waitUntil(caches.open(CACHE).then(async c => c.addAll([...SHELL, ...(await dansAppli() ? APPLI : [])].map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== PLAQUES).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;          // services externes : pas de cache
  const pc = url.pathname.startsWith(new URL('./pc/', self.registration.scope).pathname);   // v92 — la page de téléchargement et l'appli Windows
  if (pc && !/\/appli\.(js|css)$|\/jeux\//.test(url.pathname)) return;                  // cette page n'est pas Coopô : elle ne doit jamais prendre sa place dans le cache
  if (req.mode === 'navigate') {
    // Un lancement normal utilise le lot déjà installé. Les liens
    // avec paramètres gardent la priorité au réseau. Ne jamais mélanger deux versions ici.
    url.hash = ''; // Le raccourci installé se termine par #/accueil.
    const home = new URL('./', self.registration.scope).href;
    if ((url.href === home || url.href === home+'index.html') && req.cache !== 'no-store') {
      e.respondWith(caches.open(CACHE).then(c=>c.match('./')).catch(()=>null).then(hit=>hit || fetch(req)));
      return;
    }
    let saved = Promise.resolve();
    const net = fetch(req).then(res => {
      if (res.ok && res.type === 'basic') { const copy = res.clone(); saved = caches.open(CACHE).then(c => c.put('./index.html', copy)).catch(() => {}); }
      return res;
    });
    e.respondWith((async () => {
      const cached = await caches.match('./index.html');
      if (!cached) return net;                              // première visite : le réseau est obligatoire
      try {
        const res = await Promise.race([net, new Promise(r => setTimeout(r, WAIT_MS))]);
        if (res && res.ok) return res;                      // réseau assez rapide : version à jour
      } catch (err) {}
      return cached;                                        // réseau lent, en erreur ou coupé : dernière version enregistrée
    })());
    e.waitUntil(net.then(() => saved, () => {}));           // la mise à jour du cache se termine même si la page est déjà affichée
    return;
  }
  if (pc || /\/(plaques|bannieres|themes|hype|horizon)\//.test(url.pathname)) {   // plaques, bannières, thèmes, cristaux de Hype et d'Horizon, décors des jeux : chargés quand on en voit un, puis gardés (un dessin qui change change aussi son « ?v= »)
    e.respondWith((async () => {
      let c = null; try { c = await caches.open(/\/appli\./.test(url.pathname) ? CACHE : PLAQUES); const hit = await c.match(req); if (hit) return hit; } catch (err) {}
      const res = await fetch(req); if (c && res.ok) e.waitUntil(c.put(req, res.clone()).catch(() => {}));
      return res;
    })());
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req)));   // icônes, manifeste et code (js/…?v=) : cache d'abord
});

// v14 — Notifications « push » (envoyées par le serveur via Firebase Cloud Messaging) : un appel arrive même quand Coopô est fermée.
//   step « ring » : « Appel vocal de … » qui sonne jusqu'à ce qu'on y touche ; step « end » : on l'enlève, et « Appel manqué » si personne n'a décroché.
self.addEventListener('push', e => {
  let p = {}; try { p = e.data ? e.data.json() : {}; } catch (x) {}
  const d = (p && p.data) || {};
  if (d.type !== 'call' || !d.pair || !d.from) return;
  const reg = self.registration, tag = 'call-' + d.pair, icon = 'icons/v4/icon-192.png', badge = 'icons/v4/badge-96.png', who = String(d.name || 'Ton mate').slice(0, 40);
  const url = reg.scope + '#/messages/' + encodeURIComponent(d.from), at = +d.at || Date.now();
  e.waitUntil((async () => {
    const shown = await reg.getNotifications({ tag });
    if (d.step === 'end') {
      shown.forEach(n => n.close());
      if (d.missed === '1') await reg.showNotification('Appel manqué', { body: who + " a essayé de t'appeler.", tag: 'missed-' + d.pair, icon, badge, timestamp: at, data: { url } });
      return;
    }
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    if (shown.length || wins.some(w => w.visibilityState === 'visible')) return;   // déjà affichée, ou Coopô est à l'écran (elle sonne déjà)
    await reg.showNotification('Appel vocal de ' + who, { body: 'Touche pour répondre', tag, renotify: true,
      requireInteraction: true, vibrate: [500, 250, 500, 250, 500, 250, 500], icon, badge, timestamp: at, data: { url } });
  })());
});

// Clic sur une notification : ouvre (ou ramène) Coopô sur la bonne page
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || self.registration.scope;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) { if ('focus' in c) { c.navigate(url).catch(() => {}); return c.focus(); } }
    return self.clients.openWindow(url);
  }));
});
