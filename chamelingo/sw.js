/* Chamelingo offline cache: the app is saved on first visit; each sound file is saved the first time it is fetched. Change VERSION with every release. */
const VERSION = "chamelingo-3", FILES = ["./", "app.css", "skins.css", "skins.js", "app.js", "data.js", "pics.webp", "fonts/albert-latin.woff2", "fonts/albert-latin-ext.woff2", "fonts/bagel-latin.woff2", "fonts/bagel-latin-ext.woff2", "fonts/baloo-latin.woff2", "fonts/barlow-latin.woff2", "fonts/unbounded-latin.woff2", "fonts/schibsted-latin.woff2", "icon-192.png", "icon-512.png", "manifest.webmanifest"];
self.addEventListener("install", e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(/^(app|skins|data)\./.test(f) ? f + "?v=" + VERSION.split("-")[1] : f, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("chamelingo-") && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url); if (e.request.method !== "GET" || !u.href.startsWith(self.registration.scope)) return;
  const keep = r => { if (r.status === 200) { const c = r.clone(); caches.open(VERSION).then(x => x.put(e.request.mode === "navigate" ? "./" : e.request, c)); } return r; };
  if (e.request.mode === "navigate") e.respondWith(fetch(e.request).then(keep).catch(() => caches.match("./")));
  else e.respondWith(caches.match(e.request, { ignoreSearch: !/[?&]v=/.test(u.search) }).then(r => r || fetch(e.request).then(keep)));
});
