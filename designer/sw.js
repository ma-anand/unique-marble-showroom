// App helper for the 360° room page: keeps opened rooms on the device so they also work without internet.
// Pages come from the internet first, so an updated website shows up at once. Pictures and models open from
// the device and are refreshed in the background. Change the name below only to throw away everything kept so far
// (and change APPC in room-360.html to the same name).
const CACHE = 'um-360-v2';
const SHELL = ['room-360.html', 'numbers.js', 'stone-numbers.js', 'manifest.webmanifest', 'images/app/icon-192.png'];
const OTHER = /^https:\/\/(cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com)\//;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(names => Promise.all(names.filter(n => n.startsWith('um-360-') && n !== CACHE).map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});

const keep = (key, res) => {
  if (res.status !== 200 && res.type !== 'opaque') return Promise.resolve();
  const copy = res.clone();
  return caches.open(CACHE).then(c => c.put(key, copy)).catch(() => {});
};

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || req.headers.has('range')) return;
  const here = url.origin === location.origin;
  if (!here && !OTHER.test(req.url)) return;

  // pages: internet first; the kept copy when there is no internet or no answer within 5 seconds
  if (req.mode === 'navigate') {
    const page = url.origin + url.pathname;
    const kept = () => caches.match(page);
    const net = fetch(req).then(res => {
      if (!res.redirected) e.waitUntil(keep(page, res));
      return res;
    });
    const slow = new Promise(done => setTimeout(done, 5000)).then(kept).then(res => res || net);
    e.respondWith(Promise.race([net, slow]).catch(() => kept().then(res => res || Response.error())));
    return;
  }

  // the shop's stones and prices: internet first, so a change shows at once
  if (here && url.pathname.endsWith('/shop-data.json')) {
    e.respondWith(fetch(req).then(res => {
      e.waitUntil(keep(req, res));
      return res;
    }).catch(() => caches.match(req, { ignoreVary: true }).then(res => res || Response.error())));
    return;
  }

  e.respondWith(caches.match(req, { ignoreVary: true }).then(hit => {
    // library files carry their version in the address and never change
    if (hit && !here && url.hostname !== 'fonts.googleapis.com') return hit;
    const net = fetch(req).then(res => {
      e.waitUntil(keep(req, res));
      return res;
    });
    if (!hit) return net;
    e.waitUntil(net.catch(() => {}));
    return hit;
  }));
});
