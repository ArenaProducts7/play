/* lantern-isles offline copy. Written by offline-games/tools/add_updates.py: don't edit by hand.
   The whole game is saved on install, so it plays with no signal. When any file changes, only the changed files are fetched, each is checked,
   and the new version waits until the player taps Update or next opens the game. */
var VERSION = 'lantern-isles-6ff2967164';
var FILE_VERSION = '3a957d719c';   // the one-file download reads this to see if it is out of date
var FILES = {"./apple-touch-icon.png": "1621d216365d", "./fonts/503e7ed21f0e.woff2": "6e1c95801841", "./fonts/9abf3bd28dd2.woff2": "f9bdea41991c", "./fonts/f5fe334e558d.woff2": "8705b676ec79", "./fonts/ff573f5680f2.woff2": "7c80e80552d9", "./fonts/fonts.css": "bcc99f45dc35", "./icon-192.png": "4c3a0d075690", "./icon-512.png": "208a91a6c9a4", "./index.html": "ad17092a0b3d", "./manifest.webmanifest": "b639881d7ebb"};
var EXTRA = {"./music/goldberg-01.mp3": "2d2fb84e7325", "./music/goldberg-03.mp3": "113d07fcbc00", "./music/goldberg-04.mp3": "98e8a4247689", "./music/goldberg-07.mp3": "e3121a101d43", "./music/goldberg-08.mp3": "1aa8b787be1d", "./music/goldberg-10.mp3": "d2084a3557bd", "./music/goldberg-12.mp3": "628916de0976", "./music/goldberg-13.mp3": "b1f2ce447275", "./music/goldberg-14.mp3": "2fcbc4388b8d", "./music/goldberg-16.mp3": "ea6646becfdd", "./music/goldberg-19.mp3": "f5f1a87662ce", "./music/goldberg-20.mp3": "6e7d2e960e7d", "./music/goldberg-22.mp3": "0f9fde681f0a", "./music/goldberg-25.mp3": "ceb515f75201", "./music/goldberg-30.mp3": "e8a6947a9f04", "./music/goldberg-31.mp3": "b5c33cffab2c", "./music/tracks.json": "19f1aa103c6a", "./vs/card.jpg": "8e3c3b2eb44c", "./vs/index.html": "2afd2af7efd1", "./vs/two.html": "446eee2a95b2", "./vs/two.jpg": "b5cf3a2460c0"};   // saved only once used (music and so on)
var LIST = './.files';
function hash(b) { return crypto.subtle.digest('SHA-256', b).then(function (d) { return Array.prototype.map.call(new Uint8Array(d).slice(0, 6), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }); }
function old() {   // the version saved before this one, with its list of files
  return caches.keys().then(function (ks) { ks = ks.filter(function (k) { return k !== VERSION && /^lantern-isles-[0-9a-f]{10}$/.test(k); }); if (!ks.length) return null;
    return caches.open(ks[ks.length - 1]).then(function (c) { return c.match(LIST).then(function (r) { return r ? r.json() : {}; }).then(function (l) { return { c: c, l: l }; }); }); });
}
function get(c, was, f, h) {
  return (was && was.l[f] === h ? was.c.match(f) : Promise.resolve()).then(function (r) { if (r) return c.put(f, r);
    return fetch(f + '?v=' + h, { cache: 'reload' }).then(function (r) { if (!r.ok) throw new Error(f + ' ' + r.status);
      return r.clone().arrayBuffer().then(hash).then(function (n) { if (n !== h && was) throw new Error(f + ' is not the new version yet'); return c.put(f, r); }); }); });
}
self.addEventListener('install', function (e) {
  e.waitUntil(old().then(function (was) { return caches.open(VERSION).then(function (c) {
    return Promise.all(Object.keys(FILES).map(function (f) { return get(c, was, f, FILES[f]); })).then(function () {
      return Promise.all(was ? Object.keys(EXTRA).map(function (f) { return was.l[f] === EXTRA[f] ? was.c.match(f).then(function (r) { return r && c.put(f, r); }) : 0; }) : []);
    }).then(function () { return c.put(LIST, new Response(JSON.stringify(Object.assign({}, EXTRA, FILES)), { headers: { 'Content-Type': 'application/json' } })); });
  }); }).catch(function (x) { return caches.delete(VERSION).then(function () { throw x; }); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== VERSION && /^lantern-isles-[0-9a-f]{10}$/.test(k); }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('notificationclick', function (e) {   // "your friend has joined": bring the game to the front (shared-online/challenge.js)
  e.notification.close(); if (e.notification.data !== 'arena-room') return;
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(function (l) { return l.length ? l[0].focus() : self.clients.openWindow('./'); }));
});
self.addEventListener('message', function (e) { if (e.data === 'arena-update') self.skipWaiting(); });
function look(e) { if (e.tag === 'arena-update') e.waitUntil(self.registration.update().catch(function () {})); }
self.addEventListener('sync', look); self.addEventListener('periodicsync', look);
self.addEventListener('fetch', function (e) {
  var req = e.request, url = new URL(req.url), scope = self.registration.scope;
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;   // radio streams, links and online play go to the network
  if (/\/sw\.js$/.test(url.pathname)) return;
  if (req.mode === 'navigate') {   // the saved page and its files always belong together
    if (url.href.split(/[?#]/)[0].replace(/index\.html$/, '') !== scope) return;
    e.respondWith(caches.match('./index.html', { cacheName: VERSION }).then(function (r) { return r || fetch(req); })); return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true, cacheName: VERSION }).then(function (r) { return r || fetch(req).then(function (res) {
    if (res.status === 200 && url.href.indexOf(scope) === 0) { var cp = res.clone(); caches.open(VERSION).then(function (c) { c.put(url.href.split('?')[0], cp); }); }
    return res; }); }));
});
