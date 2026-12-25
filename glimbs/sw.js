/* Glimbs offline cache. Everything the game needs is saved on install, so it plays with no signal after one visit.
   Built by offline-games/tools/build.py; VERSION changes whenever any file changes. */
var VERSION = 'glimbs-8490ec9088';
var FILES = ["./", "./apple-touch-icon.png", "./fonts/18bbd1b51ef9.woff2", "./fonts/58ee1998cb8c.woff2", "./fonts/59b5f94f8cb5.woff2", "./fonts/a4a694ae14e3.woff2", "./fonts/fonts.css", "./icon-192.png", "./icon-512.png", "./icon.svg", "./index.html", "./manifest.webmanifest", "./voice/pack-00.bin", "./voice/pack-01.bin", "./voice/pack-02.bin", "./voice/pack-03.bin", "./voice/pack-04.bin", "./voice/pack-05.bin", "./voice/pack-06.bin", "./voice/pack-07.bin", "./voice/pack-08.bin", "./voice/pack-09.bin", "./voice/pack-0a.bin", "./voice/pack-0b.bin", "./voice/pack-0c.bin", "./voice/pack-0d.bin", "./voice/pack-0e.bin", "./voice/pack-0f.bin", "./voice/pack-10.bin", "./voice/pack-11.bin", "./voice/pack-12.bin", "./voice/pack-13.bin", "./voice/pack-14.bin", "./voice/pack-15.bin", "./voice/pack-16.bin", "./voice/pack-17.bin", "./voice/pack-18.bin", "./voice/pack-19.bin", "./voice/pack-1a.bin", "./voice/pack-1b.bin", "./voice/pack-1c.bin", "./voice/pack-1d.bin", "./voice/pack-1e.bin", "./voice/pack-1f.bin", "./voice/pack-20.bin", "./voice/pack-21.bin", "./voice/pack-22.bin", "./voice/pack-23.bin", "./voice/pack-24.bin", "./voice/pack-25.bin", "./voice/pack-26.bin", "./voice/pack-27.bin", "./voice/pack-28.bin", "./voice/pack-29.bin", "./voice/pack-2a.bin", "./voice/pack-2b.bin", "./voice/pack-2c.bin", "./voice/pack-2d.bin", "./voice/pack-2e.bin", "./voice/pack-2f.bin", "./voice/pack-30.bin", "./voice/pack-31.bin", "./voice/pack-32.bin", "./voice/pack-33.bin", "./voice/pack-34.bin", "./voice/pack-35.bin", "./voice/pack-36.bin", "./voice/pack-37.bin", "./voice/pack-38.bin", "./voice/pack-39.bin", "./voice/pack-3a.bin", "./voice/pack-3b.bin", "./voice/pack-3c.bin", "./voice/pack-3d.bin", "./voice/pack-3e.bin", "./voice/pack-3f.bin"];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(FILES.map(function (f) { return new Request(f, { cache: 'reload' }); })); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf('glimbs-') === 0 && k !== VERSION; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;   // radio streams, links and online play go to the network
  if (req.mode === 'navigate') {   // network first so updates arrive; saved copy when offline
    e.respondWith(fetch(req).then(function (r) { if (r.ok) { var cp = r.clone(); caches.open(VERSION).then(function (c) { c.put('./index.html', cp); }); } return r; })
      .catch(function () { return caches.match('./index.html', { cacheName: VERSION }).then(function (r) { return r || caches.match(req, { ignoreSearch: true }); }); }));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(function (r) { return r || fetch(req).then(function (res) {
    if (res.ok && url.pathname.indexOf(self.registration.scope.replace(self.location.origin, '')) === 0) { var cp = res.clone(); caches.open(VERSION).then(function (c) { c.put(req, cp); }); }
    return res; }); }));
});
