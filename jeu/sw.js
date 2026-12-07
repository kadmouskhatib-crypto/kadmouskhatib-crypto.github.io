// service worker: keeps the game files in the browser cache (offline after the first visit)
const C = 'bj10-game-777ef45923', SHELL = ["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png"];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(C).then((c) => c.addAll(SHELL)).catch(() => {})); self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith('bj10-game') && n !== C).map((n) => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const shell = u.pathname.endsWith('/') || u.pathname.endsWith('.html');
  e.respondWith(caches.open(C).then(async (c) => {
    const hit = await c.match(e.request);
    if (hit && !shell) return hit;                       // data: cache first
    try { const r = await fetch(e.request); if (r.ok) c.put(e.request, r.clone()); return r; }   // page: network first
    catch (err) { if (hit) return hit; throw err; }
  }));
});
