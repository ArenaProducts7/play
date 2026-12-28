/* Translating free speech with nothing but the phone (public site). First choice: the translator built into Chrome (computers, and Android from version 161).
   Otherwise: Mozilla's Firefox Translations models with the Bergamot engine (both MPL 2.0), kept on our own site in mt/, fetched once with the person's yes and kept on the phone.
   The numbers are the lengths of the three gzipped parts of each file: model, shortlist, vocabulary. */
const MTS = {"en-de":[22992073,2314750,413879], "de-en":[22403755,2626658,413879], "en-es":[22698792,2265250,409312], "es-en":[23288494,2543246,409312], "en-fr":[23045432,2297334,409706], "fr-en":[23175075,2649934,409706], "en-it":[23892889,2209348,407598], "it-en":[23301774,2532929,407598], "en-pt":[23340019,2117608,408686], "pt-en":[22700409,2487847,408686]}, MTBOX = "chamelingomt-1";      // not "chamelingo-...": an app update must not throw away 50 MB
const mtBase = g => ({ "es-CO": "es", "pt-PT": "pt", "pt-BR": "pt", "fr-CA": "fr", "en-AU": "en" })[g] || g, mtOn = () => !window.claude && !!window.Worker && !!window.WebAssembly && !!window.DecompressionStream;
const mtLegs = (a, b) => { a = mtBase(a); b = mtBase(b); const l = a === b ? [] : a === "en" || b === "en" ? [a + "-" + b] : [a + "-en", "en-" + b]; return l.length && l.every(k => MTS[k]) ? l : null; };
const mtPair = (a, b) => mtOn() && mtLegs(a, b) && mtLegs(b, a) ? [...new Set([...mtLegs(a, b), ...mtLegs(b, a)])] : null, mtNeed = k => MTS[k].reduce((x, y) => x + y, 0);
const mtKeep = () => window.caches ? caches.open(MTBOX).catch(() => null) : Promise.resolve(null), mtUrl = k => "mt/" + k + ".bin";
async function mtMissing(a, b) { const c = await mtKeep(), out = []; for (const k of mtPair(a, b) || []) if (!mtRaw[k] && !(c && await c.match(mtUrl(k)).catch(() => null))) out.push(k); return out; }
const mtRaw = {};      // files for a phone that won't let us keep them: they last until the page is closed
async function mtFetch(a, b, step) {      // step(0 to 1)
  const need = await mtMissing(a, b), all = need.reduce((s, k) => s + mtNeed(k), 0); let got = 0; const c = await mtKeep(); try { navigator.storage?.persist?.().catch(() => {}); } catch (e) {}
  for (const k of need) {
    const r = await fetch(mtUrl(k)); if (!r.ok) throw new Error("get"); const rd = r.body.getReader(), parts = []; let n = 0;
    for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; got += value.length; step?.(Math.min(1, got / all)); }
    if (n !== mtNeed(k)) throw new Error("short"); const blob = new Blob(parts); let kept = false; if (c) try { await c.put(mtUrl(k), new Response(blob)); kept = true; } catch (e) {} if (!kept) mtRaw[k] = blob;
  }
}
const mtBlob = async k => { if (mtRaw[k]) return mtRaw[k]; const c = await mtKeep(), r = c && await c.match(mtUrl(k)); if (!r) throw new Error("missing"); return r.blob(); };
let mtw = null;      // { key, call, ready, end }: one worker, holding only the languages in use, because more than a few fill its memory
function mtWorker(a, b) {
  const legs = mtPair(a, b), key = legs.slice().sort().join(); if (mtw?.key === key) return mtw; mtw?.end();
  const w = new Worker("mt/worker.js"), wait = {}; let n = 0, dead = false; const end = () => { dead = true; w.terminate(); for (const k in wait) wait[k].no(new Error("ended")); if (mtw === me) mtw = null; };
  const call = (name, args, ms = 60000) => new Promise((y, no) => { if (dead) return no(new Error("ended")); const id = ++n, t = setTimeout(() => end(), ms); wait[id] = { y: x => { clearTimeout(t); delete wait[id]; y(x); }, no: x => { clearTimeout(t); delete wait[id]; no(x); } }; w.postMessage({ id, name, args }); });
  w.onmessage = e => { const d = e.data, q = wait[d.id]; if (q) d.error ? q.no(new Error(d.error.message || "engine")) : q.y(d.result); }; w.onerror = () => end();
  const ready = (async () => { await call("initialize", [{}]); for (const k of legs) { const bl = await mtBlob(k); let at = 0; const buf = []; for (const size of MTS[k]) { buf.push(await new Response(bl.slice(at, at += size).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()); } const [from, to] = k.split("-"); await call("loadTranslationModel", [{ from, to }, { model: buf[0], shortlist: buf[1], vocabs: [buf[2]] }]); } return true; })();
  const me = mtw = { key, call, ready, end }; ready.catch(() => end()); return me;
}
/* Speech comes with no capitals or full stops, and English clock times go wrong word for word ("half past six" is "halb sieben" in German), so say them in figures first. */
const MTNUM = ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"], mtHour = h => { const i = MTNUM.indexOf(h.toLowerCase()); return i < 0 ? +h : i + 1; };
const mtTidy = (t, from) => { t = t.trim(); if (from === "en") { const H = "(" + MTNUM.join("|") + "|1[0-2]|[1-9])\\b"; t = t.replace(new RegExp("\\bhalf past " + H, "gi"), (_, h) => mtHour(h) + ":30").replace(new RegExp("\\b(?:a )?quarter past " + H, "gi"), (_, h) => mtHour(h) + ":15").replace(new RegExp("\\b(?:a )?quarter to " + H, "gi"), (_, h) => (mtHour(h) + 10) % 12 + 1 + ":45").replace(/\bi\b/g, "I"); } return t.charAt(0).toLocaleUpperCase() + t.slice(1); };
async function mtTranslate(text, a, b) {
  const legs = mtLegs(a, b), w = mtWorker(a, b); await w.ready; let t = mtTidy(text, mtBase(a)); if (!/[.?!…]$/.test(t) && /^(how|what|where|when|who|why|which|can|could|do|does|did|is|are|will|would|have|has|may|shall|should)\b/i.test(t) && mtBase(a) === "en") t += "?";
  for (const k of legs) { const [from, to] = k.split("-"); t = (await w.call("translate", [{ models: [{ from, to }], texts: [{ text: t, html: false, qualityScores: false }] }], 15000))[0].target.text; } return t.trim();
}
/* the translator built into the browser */
const mtIn = {}, mtLate = (p, ms) => Promise.race([p, new Promise((_, n) => setTimeout(n, ms, new Error("late")))]), mtOpt = (a, b) => ({ sourceLanguage: mtBase(a), targetLanguage: mtBase(b) });
const mtBuilt = async (a, b) => { if (!window.Translator) return "unavailable"; try { return await mtLate(Translator.availability(mtOpt(a, b)), 4000); } catch (e) { return "unavailable"; } };
const mtMake = (a, b, step) => mtIn[a + ">" + b] ||= Translator.create({ ...mtOpt(a, b), monitor: m => m.addEventListener("downloadprogress", e => step?.(e.loaded)) }).catch(e => { delete mtIn[a + ">" + b]; throw e; });
/* What this phone can do with free speech in these two languages: "claude", "ready", "get" (after a download) or "none". how: "in" (built in) or "own". mb: what we would download. */
async function mtState(a, b) {
  if (window.claude) for (let i = 0; i < 20 && !sample; i++) await new Promise(r => setTimeout(r, 150)); if (sample) return { s: "claude" }; const x = await Promise.all([mtBuilt(a, b), mtBuilt(b, a)]); if (x.every(v => v === "available")) return { s: "ready", how: "in" };
  if (mtPair(a, b)) { const m = await mtMissing(a, b); if (!m.length) return { s: "ready", how: "own" }; if (x.includes("unavailable")) return { s: "get", how: "own", mb: Math.round(m.reduce((s, k) => s + mtNeed(k), 0) / 1e6) }; }
  return x.includes("unavailable") ? { s: "none" } : { s: "get", how: "in" };
}
async function mtGet(st, a, b, step) {      // call it straight from a tap: the browser's own download needs one
  if (st.how === "in") try { const p = [0, 0], up = i => v => { p[i] = v; step?.((p[0] + p[1]) / 2); }; await mtLate(Promise.all([mtMake(a, b, up(0)), mtMake(b, a, up(1))]), 240000); return true; } catch (e) { if (!mtPair(a, b)) throw e; }
  await mtFetch(a, b, step); await mtWorker(a, b).ready; return true;
}
const mtWarm = (a, b) => mtState(a, b).then(st => { if (st.s === "ready") return st.how === "in" ? Promise.all([mtMake(a, b), mtMake(b, a)]) : mtWorker(a, b).ready; }).catch(() => {});
async function mtText(text, a, b) {      // the translation, or null when this phone can't
  const v = await mtBuilt(a, b); if (v === "available") try { return await mtLate((await mtLate(mtMake(a, b), 8000)).translate(mtTidy(text, mtBase(a))), 10000); } catch (e) {}
  if (!mtPair(a, b) || (await mtMissing(a, b)).length) return null; return mtTranslate(text, a, b);
}
