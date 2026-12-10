/* Glimbs offline cache. Everything the game needs is saved on install, so it plays with no signal after one visit.
   Built by offline-games/tools/build.py; VERSION changes whenever any file changes. */
var VERSION = 'glimbs-32e5e7d4cc';
var FILES = ["./", "./apple-touch-icon.png", "./fonts/18bbd1b51ef9.woff2", "./fonts/58ee1998cb8c.woff2", "./fonts/59b5f94f8cb5.woff2", "./fonts/a4a694ae14e3.woff2", "./fonts/fonts.css", "./icon-192.png", "./icon-512.png", "./icon.svg", "./index.html", "./manifest.webmanifest", "./voice/pack-00.mp3", "./voice/pack-01.mp3", "./voice/pack-02.mp3", "./voice/pack-03.mp3", "./voice/pack-04.mp3", "./voice/pack-05.mp3", "./voice/pack-06.mp3", "./voice/pack-07.mp3", "./voice/pack-08.mp3", "./voice/pack-09.mp3", "./voice/pack-0a.mp3", "./voice/pack-0b.mp3", "./voice/pack-0c.mp3", "./voice/pack-0d.mp3", "./voice/pack-0e.mp3", "./voice/pack-0f.mp3", "./voice/pack-10.mp3", "./voice/pack-11.mp3", "./voice/pack-12.mp3", "./voice/pack-13.mp3", "./voice/pack-14.mp3", "./voice/pack-15.mp3", "./voice/pack-16.mp3", "./voice/pack-17.mp3", "./voice/pack-18.mp3", "./voice/pack-19.mp3", "./voice/pack-1a.mp3", "./voice/pack-1b.mp3", "./voice/pack-1c.mp3", "./voice/pack-1d.mp3", "./voice/pack-1e.mp3", "./voice/pack-1f.mp3", "./voice/pack-20.mp3", "./voice/pack-21.mp3", "./voice/pack-22.mp3", "./voice/pack-23.mp3", "./voice/pack-24.mp3", "./voice/pack-25.mp3", "./voice/pack-26.mp3", "./voice/pack-27.mp3", "./voice/pack-28.mp3", "./voice/pack-29.mp3", "./voice/pack-2a.mp3", "./voice/pack-2b.mp3", "./voice/pack-2c.mp3", "./voice/pack-2d.mp3", "./voice/pack-2e.mp3", "./voice/pack-2f.mp3", "./voice/pack-30.mp3", "./voice/pack-31.mp3", "./voice/pack-32.mp3", "./voice/pack-33.mp3", "./voice/pack-34.mp3", "./voice/pack-35.mp3", "./voice/pack-36.mp3", "./voice/pack-37.mp3", "./voice/pack-38.mp3", "./voice/pack-39.mp3", "./voice/pack-3a.mp3", "./voice/pack-3b.mp3", "./voice/pack-3c.mp3", "./voice/pack-3d.mp3", "./voice/pack-3e.mp3", "./voice/pack-3f.mp3"];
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
