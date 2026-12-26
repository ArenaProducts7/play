/* chess offline copy. Written by offline-games/tools/add_updates.py: don't edit by hand.
   The whole game is saved on install, so it plays with no signal. When any file changes, only the changed files are fetched, each is checked,
   and the new version waits until the player taps Update or next opens the game. */
var VERSION = 'chess-462c1a8276';
var FILE_VERSION = 'def55eb897';   // the one-file download reads this to see if it is out of date
var FILES = {"./apple-touch-icon.png": "816c1c158487", "./art/a-carthage-b.webp": "da30708cc737", "./art/a-carthage-w.webp": "8df8cb0dbcbe", "./art/a-ethiopia-b.webp": "6508f6d09d63", "./art/a-ethiopia-w.webp": "12a71226b0b6", "./art/a-kush-b.webp": "4466cbc873c0", "./art/a-kush-w.webp": "a852672d1fb4", "./art/a-persia-b.webp": "e4622a55ae73", "./art/a-persia-w.webp": "431498560e9e", "./art/a-rome-b.webp": "28150e981238", "./art/a-rome-w.webp": "6a261d0b47f9", "./art/a-zulu-b.webp": "3ebdea0cc115", "./art/a-zulu-w.webp": "4e47a931dd61", "./art/b-classic.webp": "0c95ff8f138b", "./art/b-coast.webp": "128129db2cbb", "./art/b-desert.webp": "5c29edb8618a", "./art/b-glass.webp": "92d8cb962f18", "./art/b-grass.webp": "1006ae56961b", "./art/b-marble.webp": "bf9f695dd9ae", "./art/b-snow.webp": "737df5a60a7a", "./art/b-wood.webp": "f999458d989c", "./art/c-carthage-b.webp": "03e2b7cc631c", "./art/c-carthage-w.webp": "2c9cae317af1", "./art/c-classic-b.webp": "b0dd76021bef", "./art/c-classic-w.webp": "f1ed0cf53cad", "./art/c-ethiopia-b.webp": "ac09d1133ed2", "./art/c-ethiopia-w.webp": "ff25c10ea96c", "./art/c-kush-b.webp": "0454371fcf8e", "./art/c-kush-w.webp": "8d1221356a84", "./art/c-persia-b.webp": "e5242f0dfd68", "./art/c-persia-w.webp": "aa353db875ee", "./art/c-rome-b.webp": "dda6c24a1d7a", "./art/c-rome-w.webp": "7c5bcccfe72c", "./art/c-zulu-b.webp": "7407be49b2af", "./art/c-zulu-w.webp": "4daaa993acfa", "./art/t-classic.webp": "4c09bcdc7ac2", "./art/t-coast.webp": "4773c20bab0b", "./art/t-desert.webp": "dab9de0e4488", "./art/t-glass.webp": "b4358797e6a6", "./art/t-grass.webp": "15a1de5225b5", "./art/t-marble.webp": "8a1d8184b72d", "./art/t-snow.webp": "459c344d2320", "./art/t-wood.webp": "7c421eea998e", "./art/thumbs.webp": "b90ca5f25464", "./art/tray.webp": "0d25a1156f14", "./icon-192.png": "ef23c953c127", "./icon-512.png": "0910c80c470a", "./index.html": "da58539b7b94", "./manifest.webmanifest": "80577f58b7ac"};
var EXTRA = {};   // saved only once used (music and so on)
var LIST = './.files';
function hash(b) { return crypto.subtle.digest('SHA-256', b).then(function (d) { return Array.prototype.map.call(new Uint8Array(d).slice(0, 6), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }); }
function old() {   // the version saved before this one, with its list of files
  return caches.keys().then(function (ks) { ks = ks.filter(function (k) { return k !== VERSION && /^chess-[0-9a-f]{10}$/.test(k); }); if (!ks.length) return null;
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
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== VERSION && /^chess-[0-9a-f]{10}$/.test(k); }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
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
