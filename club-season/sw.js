/* Club Season offline cache. Everything the game needs is saved on install, so it plays with no signal after one visit.
   Built by offline-games/tools/build.py; VERSION changes whenever any file changes. */
var VERSION = 'club-season-31c5b2f5d1';
var FILES = ["./", "./apple-touch-icon.png", "./fonts/4c517c74d508.woff2", "./fonts/58ee1998cb8c.woff2", "./fonts/59b5f94f8cb5.woff2", "./fonts/8a3351e100da.woff2", "./fonts/fonts.css", "./icon-192.png", "./icon-512.png", "./icon.svg", "./index.html", "./manifest.webmanifest"];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(FILES.map(function (f) { return new Request(f, { cache: 'reload' }); })); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf('club-season-') === 0 && k !== VERSION; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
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
