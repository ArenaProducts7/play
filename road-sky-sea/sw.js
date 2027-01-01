/* road-sky-sea offline copy. Written by offline-games/tools/add_updates.py: don't edit by hand.
   The whole game is saved on install, so it plays with no signal. When any file changes, only the changed files are fetched, each is checked,
   and the new version waits until the player taps Update or next opens the game. */
var VERSION = 'road-sky-sea-9f493a093c';
var FILE_VERSION = 'fabce26a41';   // the one-file download reads this to see if it is out of date
var FILES = {"./apple-touch-icon.png": "78b03f950e54", "./icon-192.png": "885e9ba52cd3", "./icon-512.png": "021742a9346d", "./index.html": "d50e5bdb3ef1", "./manifest.webmanifest": "e365b7277802"};
var EXTRA = {"./music/birds-of-feathers.mp3": "68085d358def", "./music/cant-stop-my-feet.mp3": "5c5e291d1ede", "./music/chequered-sun.mp3": "c75406375e0c", "./music/clone.mp3": "a829b8f874fc", "./music/deep-water-dub.mp3": "1e168e8b0678", "./music/enjoy-the-sunshine.mp3": "08a961563703", "./music/heavy-traffic.mp3": "14cdd76f218f", "./music/horizon.mp3": "4e6b21be3c74", "./music/im-on-fire.mp3": "c114439ccb34", "./music/island-heat.mp3": "887b8da0fda7", "./music/last-corner.mp3": "9167a50d33fa", "./music/lets-bounce.mp3": "f43efba13ef1", "./music/long-way-home.mp3": "103730181f39", "./music/neon-harbour.mp3": "2f00e2b656b8", "./music/night-shift.mp3": "4ea5995f1b48", "./music/open-throttle.mp3": "e73c0d4b6861", "./music/paddock-club.mp3": "3e7a86f9741a", "./music/sunset-run.mp3": "6e343f72ea42", "./music/tailwind.mp3": "4bd9ae709035", "./music/take-you-higher.mp3": "2bae66e1f1b8", "./music/va-va-vroosh.mp3": "ecf21a273a43"};   // saved only once used (music and so on)
var LIST = './.files';
function hash(b) { return crypto.subtle.digest('SHA-256', b).then(function (d) { return Array.prototype.map.call(new Uint8Array(d).slice(0, 6), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }); }
function old() {   // the version saved before this one, with its list of files
  return caches.keys().then(function (ks) { ks = ks.filter(function (k) { return k !== VERSION && /^road-sky-sea-[0-9a-f]{10}$/.test(k); }); if (!ks.length) return null;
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
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== VERSION && /^road-sky-sea-[0-9a-f]{10}$/.test(k); }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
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
