/* glimbs offline copy. Written by offline-games/tools/add_updates.py: don't edit by hand.
   The whole game is saved on install, so it plays with no signal. When any file changes, only the changed files are fetched, each is checked,
   and the new version waits until the player taps Update or next opens the game. */
var VERSION = 'glimbs-f8f77b82d9';
var FILE_VERSION = 'eae6806b45';   // the one-file download reads this to see if it is out of date
var FILES = {"./apple-touch-icon.png": "e037eb718555", "./fonts/18bbd1b51ef9.woff2": "e9d5216dd680", "./fonts/58ee1998cb8c.woff2": "28abf67173d1", "./fonts/59b5f94f8cb5.woff2": "761ec6189de0", "./fonts/a4a694ae14e3.woff2": "9431e93fb6fb", "./fonts/fonts.css": "29ce955440b4", "./icon-192.png": "665bcfe0c78b", "./icon-512.png": "67540dcf0113", "./index.html": "66780efdc918", "./manifest.webmanifest": "fcb83708c683", "./voice/pack-00.bin": "35f41b501d2c", "./voice/pack-01.bin": "15f210fcaf2e", "./voice/pack-02.bin": "7928ab09486a", "./voice/pack-03.bin": "833210ef7c6e", "./voice/pack-04.bin": "52fe8f43b36d", "./voice/pack-05.bin": "0a81a7b9a83b", "./voice/pack-06.bin": "3ae6e3c7f4c2", "./voice/pack-07.bin": "e4f0869d3ecd", "./voice/pack-08.bin": "87e4bf4e2802", "./voice/pack-09.bin": "13f20cd854c8", "./voice/pack-0a.bin": "4a979fa70834", "./voice/pack-0b.bin": "bd94ced4b24c", "./voice/pack-0c.bin": "927fbeebd67d", "./voice/pack-0d.bin": "95995467c0c7", "./voice/pack-0e.bin": "94007378ea70", "./voice/pack-0f.bin": "5808ee2e7cc6", "./voice/pack-10.bin": "70d6c344b254", "./voice/pack-11.bin": "1b9a3ec5c92c", "./voice/pack-12.bin": "4a483659e7db", "./voice/pack-13.bin": "fe7647b1f9a1", "./voice/pack-14.bin": "4775136a6566", "./voice/pack-15.bin": "0f46818a261c", "./voice/pack-16.bin": "559c6f89c0b8", "./voice/pack-17.bin": "943a4e85d215", "./voice/pack-18.bin": "8ef31fc201af", "./voice/pack-19.bin": "e34ee5d88703", "./voice/pack-1a.bin": "eb4cf8c792ac", "./voice/pack-1b.bin": "92b50bc72514", "./voice/pack-1c.bin": "025fdf69c162", "./voice/pack-1d.bin": "063796e1aa14", "./voice/pack-1e.bin": "0b88a3608f80", "./voice/pack-1f.bin": "8507b70bf7b1", "./voice/pack-20.bin": "e9c571c6081d", "./voice/pack-21.bin": "1fe4a5f5654e", "./voice/pack-22.bin": "496952d0a890", "./voice/pack-23.bin": "80de97a79ec9", "./voice/pack-24.bin": "d3053896831e", "./voice/pack-25.bin": "30e2d59d8778", "./voice/pack-26.bin": "5e017ea55129", "./voice/pack-27.bin": "8e32baf19ed4", "./voice/pack-28.bin": "3c6fa15f39bc", "./voice/pack-29.bin": "f9aa921677b0", "./voice/pack-2a.bin": "9f5efc3603e9", "./voice/pack-2b.bin": "c9c2858de95f", "./voice/pack-2c.bin": "e2cc0aceef04", "./voice/pack-2d.bin": "e4bf15f35def", "./voice/pack-2e.bin": "346eceedb4ed", "./voice/pack-2f.bin": "f200ee43af75", "./voice/pack-30.bin": "6846143b3d90", "./voice/pack-31.bin": "02109325ebe6", "./voice/pack-32.bin": "89ba28091c9a", "./voice/pack-33.bin": "f2a3f4b923eb", "./voice/pack-34.bin": "5da2c314541f", "./voice/pack-35.bin": "4eb32678c468", "./voice/pack-36.bin": "4e0bd66df6d5", "./voice/pack-37.bin": "9fb17c8e366c", "./voice/pack-38.bin": "4aa60642952a", "./voice/pack-39.bin": "c06aefd76205", "./voice/pack-3a.bin": "10b99f7e69e1", "./voice/pack-3b.bin": "05b7130d9b88", "./voice/pack-3c.bin": "27c416dfdd29", "./voice/pack-3d.bin": "3bae05c25741", "./voice/pack-3e.bin": "e0a445cad4b1", "./voice/pack-3f.bin": "09ef0d8f00b1"};
var EXTRA = {"./vs/card.jpg": "3a1042821b32", "./vs/index.html": "34be149a1f98"};   // saved only once used (music and so on)
var LIST = './.files';
function hash(b) { return crypto.subtle.digest('SHA-256', b).then(function (d) { return Array.prototype.map.call(new Uint8Array(d).slice(0, 6), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }); }
function old() {   // the version saved before this one, with its list of files
  return caches.keys().then(function (ks) { ks = ks.filter(function (k) { return k !== VERSION && /^glimbs-[0-9a-f]{10}$/.test(k); }); if (!ks.length) return null;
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
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== VERSION && /^glimbs-[0-9a-f]{10}$/.test(k); }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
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
