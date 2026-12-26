/* 360 Arena home page only (scope: index.html). Always the newest page when there is signal; the last saved one when there isn't. Games have their own sw.js. */
var KEEP = 'arena-home-1', FONTS = /^https:\/\/fonts\.(googleapis|gstatic)\.com\//;
self.addEventListener('install', function (e) { self.skipWaiting(); e.waitUntil(caches.open(KEEP).then(function (c) { return c.add('./index.html'); })); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) {
  var r = e.request, u = new URL(r.url), page = r.mode === 'navigate', key = page ? './index.html' : r, font = FONTS.test(r.url);
  if (r.method !== 'GET' || !(font || u.origin === self.location.origin) || /\/downloads\//.test(u.pathname)) return;
  var saved = function () { return caches.match(key, { cacheName: KEEP }); };
  var net = function () { return fetch(r).then(function (x) { if (x.status === 200 && x.type !== 'opaque') { var y = x.clone(); e.waitUntil(caches.open(KEEP).then(function (c) { return c.put(key, y); })); } return x; }); };
  e.respondWith(font ? saved().then(function (x) { return x || net(); }) : net().catch(function (err) { return saved().then(function (x) { if (x) return x; throw err; }); }));
});
