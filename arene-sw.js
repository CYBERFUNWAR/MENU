// Arène RC : garde une copie de la page de jeu, pour qu'elle s'ouvre même sans Internet.
// Avec Internet, c'est toujours la dernière version en ligne qui est servie.
const CACHE = 'arene-rc', FICHIERS = ['arene-rc.html', 'icon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS))); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !FICHIERS.some(f => u.pathname.endsWith('/' + f))) return;
  const cle = u.origin + u.pathname;
  const reseau = fetch(cle, { cache: 'no-cache' }).then(r => {
    if (r.ok) { const copie = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(cle, copie))); return r; }
    return caches.match(cle).then(c => c || r);
  });
  const attente = new Promise(ok => setTimeout(ok, 4000)).then(() => caches.match(cle)).then(c => c || reseau);      // réseau trop lent : la copie
  e.respondWith(Promise.race([reseau, attente]).catch(() => caches.match(cle)));
});
