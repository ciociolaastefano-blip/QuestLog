// Salva solo i file dell'app (mai mappe o Nominatim) per aprirla offline.
const PREFISSO = 'questlog|' + self.registration.scope + '|';   // non tocca le cache di altri repo
const CACHE = PREFISSO + 'e3054145';
const FILE = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FILE.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(nomi => Promise.all(nomi
    .filter(n => n === 'questlog-shell-v1' || (n.startsWith(PREFISSO) && n !== CACHE))
    .map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // Richieste esterne (tile, Nominatim, font): il Service Worker non interviene
  if (e.request.method !== 'GET' || url.origin !== location.origin || !url.href.startsWith(self.registration.scope)) return;
  // Prima la rete (ricontrollando col server), poi la copia salvata
  e.respondWith(fetch(e.request.url, { cache: 'no-cache' }).then(r => {
    if (r.ok) { const copia = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
