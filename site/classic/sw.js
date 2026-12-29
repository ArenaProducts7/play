/* Hiyalingo offline cache: the app is saved on first visit; each sound file is saved the first time it is fetched. Change VERSION with every release. */
const VERSION = "hollalooold-8", FILES = ["./", "app.css", "skins.css", "skins.js", "more.js", "app.js", "data.js", "pics.webp", "fonts/albert-latin.woff2", "fonts/albert-latin-ext.woff2", "fonts/bagel-latin.woff2", "fonts/bagel-latin-ext.woff2", "fonts/baloo-latin.woff2", "fonts/barlow-latin.woff2", "fonts/unbounded-latin.woff2", "fonts/schibsted-latin.woff2", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(/^(app|more|skins|data)\./.test(f) ? f + "?v=" + VERSION.split("-")[1] : f, { cache: "reload" })))).then(keepLanguages).then(() => self.skipWaiting())));
/* An update clears the old cache, so fetch the new files of every language already used: its words, so it still opens with no signal. */
async function keepLanguages() {
  const used = new Set(), now = await caches.open(VERSION), get = f => fetch(f, { cache: "reload" }).then(r => r.ok && now.put(f, r)).catch(() => {});
  for (const k of await caches.keys()) if (k.startsWith("hollalooold-") && k !== VERSION) for (const r of await (await caches.open(k)).keys()) { const m = /\/(?:audio|lang)\/([\w-]+)/.exec(r.url); if (m) used.add(m[1]); }
  for (const g of used) await get("lang/" + g + ".json?v=" + VERSION.split("-")[1]);
}
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("hollalooold-") && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url); if (e.request.method !== "GET" || !(u.href.startsWith(self.registration.scope) || u.href.startsWith("https://files.hiyalingo.com/classic/audio/"))) return;
  const big = /\.wasm$|\/ocr\//.test(u.pathname);      // the translator's engine is 15 MB, so it outlives updates
  const keep = r => { if (r.status === 200) { const c = r.clone(); caches.open(big ? "lingo-engine-1" : VERSION).then(x => x.put(e.request.mode === "navigate" ? "./" : e.request, c)); } return r; };
  if (e.request.mode === "navigate") e.respondWith(fetch(e.request).then(keep).catch(() => caches.match("./")).then(alone));
  else e.respondWith(caches.match(e.request, { ignoreSearch: !/[?&]v=/.test(u.search) }).then(r => r || fetch(e.request).then(keep)).then(alone));
});
/* These two headers let the on-device translator use several processor cores. */
function alone(r) { if (!r || r.type === "opaque" || r.status === 0 || r.status === 206) return r; const h = new Headers(r.headers); h.set("Cross-Origin-Opener-Policy", "same-origin"); h.set("Cross-Origin-Embedder-Policy", "require-corp"); return new Response(r.body, { status: r.status, statusText: r.statusText, headers: h }); }
/* arena update check */
for (const t of ["sync", "periodicsync"]) self.addEventListener(t, e => { if (e.tag === "arena-update") e.waitUntil(self.registration.update().catch(() => {})); });
