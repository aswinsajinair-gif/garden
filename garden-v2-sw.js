/* My Garden Tasks: opens instantly and works offline. Only touches the garden-v2 files. */
const CACHE = 'garden-v2-1';
const FILES = ['garden-v2.html', 'garden-v2-manifest.json', 'garden-v2-icon-192.png', 'garden-v2-icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('garden-v2-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
/* show the saved copy at once, then fetch a fresh one for next time */
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url), name = url.pathname.split('/').pop();
  if (e.request.method !== 'GET' || url.origin !== location.origin || !FILES.includes(name)) return;
  const fresh = fetch(name, { cache: 'no-cache' }).then(async r => {
    if (r.ok) await (await caches.open(CACHE)).put(name, r.clone());
    return r;
  });
  e.respondWith(caches.open(CACHE).then(c => c.match(name)).then(hit => hit || fresh));
  e.waitUntil(fresh.catch(() => {}));
});
