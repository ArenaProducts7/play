/* club-season offline copy. Written by offline-games/tools/add_updates.py: don't edit by hand.
   The whole game is saved on install, so it plays with no signal. When any file changes, only the changed files are fetched, each is checked,
   and the new version waits until the player taps Update or next opens the game. */
var VERSION = 'club-season-7a3cf80427';
var FILE_VERSION = '0503609712';   // the one-file download reads this to see if it is out of date
var FILES = {"./apple-touch-icon.png": "b823217f82d2", "./fonts/4c517c74d508.woff2": "976726bf86c1", "./fonts/58ee1998cb8c.woff2": "28abf67173d1", "./fonts/59b5f94f8cb5.woff2": "761ec6189de0", "./fonts/8a3351e100da.woff2": "331a22b5f4b7", "./fonts/fonts.css": "bd528da23658", "./icon-192.png": "27ab47d5e0ee", "./icon-512.png": "ecb06ec2b9ad", "./index.html": "4912c739018e", "./manifest.webmanifest": "2e1d43412d73"};
var EXTRA = {};   // saved only once used (music and so on)
var LIST = './.files';
function hash(b) { return crypto.subtle.digest('SHA-256', b).then(function (d) { return Array.prototype.map.call(new Uint8Array(d).slice(0, 6), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }); }
function old() {   // the version saved before this one, with its list of files
  return caches.keys().then(function (ks) { ks = ks.filter(function (k) { return k !== VERSION && /^club-season-[0-9a-f]{10}$/.test(k); }); if (!ks.length) return null;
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
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== VERSION && /^club-season-[0-9a-f]{10}$/.test(k); }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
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
