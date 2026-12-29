/* Hiyalingo has moved. This worker replaces the old app's on phones that installed it. If a phone fetched this quietly and its owner hasn't seen the "new home" page yet, the old app still opens with no signal. Once they have seen it, the old files are cleared to free space. */
const MINE = "moved-hollalooold-", OLD = ["hollalooold-", "lingo-engine-"], old = k => OLD.some(p => k.startsWith(p));
self.addEventListener("install", e => e.waitUntil(caches.open(MINE).then(c => c.add(new Request("./", { cache: "reload" })))));
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("message", e => { if (e.data === "arena-update") self.skipWaiting(); });
const before = async (q, o) => { for (const k of await caches.keys()) if (old(k)) { const r = await (await caches.open(k)).match(q, o); if (r) return r; } };
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url), here = self.registration.scope; if (e.request.method !== "GET" || !u.href.startsWith(here) || u.href.startsWith(here + "classic/")) return;
  if (e.request.mode === "navigate") e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(MINE).then(x => x.put("./", c)).then(() => caches.keys()).then(ks => Promise.all(ks.filter(old).map(k => caches.delete(k))))); } return r; }).catch(async () => await before("./") || (await caches.open(MINE)).match("./")));
  else e.respondWith(before(e.request, { ignoreSearch: !/[?&]v=/.test(u.search) }).then(r => r || fetch(e.request)));
});
/* arena update check */
for (const t of ["sync", "periodicsync"]) self.addEventListener(t, e => { if (e.tag === "arena-update") e.waitUntil(self.registration.update().catch(() => {})); });
