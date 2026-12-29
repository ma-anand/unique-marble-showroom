/* Showroom screens: keep every file on the device, so a screen keeps running when the internet drops.
   - pages and showroom.js: fresh from the internet first, the saved copy when offline
   - rooms, stones, three.js, fonts: the saved copy first (they only change with assetVersion) */
const V = new URL(self.location).searchParams.get('v') || '1';
const CACHE = 'um-showroom-' + V;
const FRESH = /(\.html?$|\/$|showroom\.js$|config\.js$|showcase\.js$|designs\.js$|rooms\.js$|catalog\.js$|meta\.js$)/;

self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(['tv.html', 'showroom.js', 'config.js', 'vendor/qrcode.js']).catch(() => {}))); });
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('um-showroom-') && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || r.headers.has('range')) return;
  const u = new URL(r.url);
  const own = u.origin === self.location.origin;
  if (!own && !/fonts\.(googleapis|gstatic)\.com$|cdn\.jsdelivr\.net$/.test(u.hostname)) return;
  if (own && u.pathname.includes('/designer/')) return;          // Design 7 has its own offline file
  const key = own ? u.origin + u.pathname : r.url;                 // ?ts=… asks are the same file
  if (own && FRESH.test(u.pathname)) {
    e.respondWith((async () => {
      try {
        const res = await fetch(r);
        if (res.ok) { const c = await caches.open(CACHE); c.put(key, res.clone()); }
        return res;
      } catch {
        const hit = await caches.match(key, { ignoreSearch: true });
        return hit || Response.error();
      }
    })());
    return;
  }
  e.respondWith((async () => {
    const hit = await caches.match(key);
    if (hit) return hit;
    const res = await fetch(r);
    if (res.ok || res.type === 'opaque') { const c = await caches.open(CACHE); c.put(key, res.clone()).catch(() => {}); }
    return res;
  })());
});
