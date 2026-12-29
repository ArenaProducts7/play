/* chess offline copy. Written by offline-games/tools/add_updates.py: don't edit by hand.
   The whole game is saved on install, so it plays with no signal. When any file changes, only the changed files are fetched, each is checked,
   and the new version waits until the player taps Update or next opens the game. */
var VERSION = 'chess-ebc07727f3';
var FILE_VERSION = 'ad47242efe';   // the one-file download reads this to see if it is out of date
var FILES = {"./apple-touch-icon.png": "cced9b0c3971", "./art/a-carthage-b.webp": "da30708cc737", "./art/a-carthage-w.webp": "8df8cb0dbcbe", "./art/a-ethiopia-b.webp": "6508f6d09d63", "./art/a-ethiopia-w.webp": "12a71226b0b6", "./art/a-kush-b.webp": "4466cbc873c0", "./art/a-kush-w.webp": "a852672d1fb4", "./art/a-persia-b.webp": "e4622a55ae73", "./art/a-persia-w.webp": "431498560e9e", "./art/a-rome-b.webp": "28150e981238", "./art/a-rome-w.webp": "6a261d0b47f9", "./art/a-zulu-b.webp": "3ebdea0cc115", "./art/a-zulu-w.webp": "4e47a931dd61", "./art/b-blue.webp": "068587fa18c8", "./art/b-brown.webp": "2c73d32072de", "./art/b-classic.webp": "c3d9e7ba34be", "./art/b-coast.webp": "0811fa83e6b0", "./art/b-desert.webp": "236902e4c678", "./art/b-glass.webp": "a0da5c7aeb79", "./art/b-grass.webp": "ede7fe229552", "./art/b-grey.webp": "90ee8843ca47", "./art/b-marble.webp": "397125e65f4e", "./art/b-mono.webp": "aaa512d3270d", "./art/b-snow.webp": "6d9e5162bb9d", "./art/b-wood.webp": "b0c8290bb068", "./art/c-carthage-b.webp": "03e2b7cc631c", "./art/c-carthage-w.webp": "2c9cae317af1", "./art/c-classic-b.webp": "b0dd76021bef", "./art/c-classic-w.webp": "f1ed0cf53cad", "./art/c-ethiopia-b.webp": "ac09d1133ed2", "./art/c-ethiopia-w.webp": "ff25c10ea96c", "./art/c-kush-b.webp": "0454371fcf8e", "./art/c-kush-w.webp": "8d1221356a84", "./art/c-persia-b.webp": "e5242f0dfd68", "./art/c-persia-w.webp": "aa353db875ee", "./art/c-rome-b.webp": "dda6c24a1d7a", "./art/c-rome-w.webp": "7c5bcccfe72c", "./art/c-zulu-b.webp": "7407be49b2af", "./art/c-zulu-w.webp": "4daaa993acfa", "./art/coins.webp": "4b1c61a9445b", "./art/hero-chess.webp": "707a74deb736", "./art/hero-draughts.webp": "e146fdfa2c22", "./art/i-coach.webp": "eab351cc86fe", "./art/i-computer.webp": "8f0640bbaf0c", "./art/i-cup.webp": "cb7aad0b02ae", "./art/i-custom.webp": "dbe13e3bd84a", "./art/i-ends.webp": "b17f810ff312", "./art/i-friends.webp": "724fdcffc9ce", "./art/i-ideas.webp": "b02f58dcf54d", "./art/i-ladder.webp": "dc765e36496e", "./art/i-learn.webp": "c10d4f0696a5", "./art/i-mates.webp": "3535fe6cb24a", "./art/i-miss.webp": "10a7c67d9938", "./art/i-online.webp": "1962a9a2c214", "./art/i-opens.webp": "6d39e3204ee9", "./art/i-path.webp": "7a19cd080384", "./art/i-puzzle.webp": "936fcf2a9e2c", "./art/i-side.webp": "40cb26654bfe", "./art/i-stories.webp": "3afb6b1896d5", "./art/i-today.webp": "795e325cb6a3", "./art/l-carthage.webp": "0e3c8af8014d", "./art/l-ethiopia.webp": "ad5c3611c40e", "./art/l-kush.webp": "026c582d7fbd", "./art/l-persia.webp": "cc93aec5d476", "./art/l-rome.webp": "b16b95a8cd40", "./art/l-zulu.webp": "921d8861ab8b", "./art/s-carthage-b.webp": "c6ff300d0a58", "./art/s-carthage-w.webp": "dff268923ec5", "./art/s-classic-b.webp": "84d58f9fbdda", "./art/s-classic-w.webp": "8b07c4d7e8b3", "./art/s-ethiopia-b.webp": "a6de323f0492", "./art/s-ethiopia-w.webp": "eed2486bf5a8", "./art/s-kush-b.webp": "c5679e85c7cf", "./art/s-kush-w.webp": "c3f43ad63021", "./art/s-persia-b.webp": "9eec4cf99fea", "./art/s-persia-w.webp": "d55a3d9532e6", "./art/s-rome-b.webp": "1fb7b545448e", "./art/s-rome-w.webp": "dc510eabf606", "./art/s-zulu-b.webp": "a8d89a3e639a", "./art/s-zulu-w.webp": "867b73e59a5c", "./art/t-blue.webp": "52007df6913f", "./art/t-brown.webp": "4576f09e45d3", "./art/t-classic.webp": "8dde6b9ad4fe", "./art/t-coast.webp": "3d5620fc310e", "./art/t-desert.webp": "bc1fbb4dea05", "./art/t-glass.webp": "8372f93f3f40", "./art/t-grass.webp": "d50700a7a8c5", "./art/t-grey.webp": "09d83d3a30be", "./art/t-marble.webp": "d6d2e60bca6d", "./art/t-mono.webp": "707ad0dac4ca", "./art/t-snow.webp": "de239fe3383f", "./art/t-wood.webp": "118e6aa3d9c0", "./art/thumbs.webp": "aba408e6a63f", "./icon-192.png": "6099616d8a9c", "./icon-512.png": "93631b398137", "./index.html": "22f8c085c30c", "./manifest.webmanifest": "6077d8936b55"};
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
