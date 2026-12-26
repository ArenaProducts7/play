/* Chamelingo's own translator, listener and sign reader. Everything here runs on the device, in a background worker:
   Whisper (MIT) hears speech, OPUS-MT (Apache 2.0 and CC BY 4.0) translates, PP-OCRv5 (Apache 2.0) reads signs.
   Model files come from Hugging Face the first time and are kept on the device. */
import { env, pipeline, AutoProcessor, AutoTokenizer, WhisperForConditionalGeneration, Tensor, LogLevel } from "@huggingface/transformers";
import * as ort from "onnxruntime-web/wasm";
let HOST = "https://huggingface.co/"; const here = new URL("./", self.location.href).href;
env.allowLocalModels = false; env.useBrowserCache = true;
const cores = self.crossOriginIsolated ? Math.min(4, Math.max(1, (navigator.hardwareConcurrency || 2) - 1)) : 1;
for (const w of [ort.env.wasm, env.backends.onnx.wasm]) if (w) { w.wasmPaths = here; w.numThreads = cores; }
try { ort.env.logLevel = "error"; } catch (e) {}
let job = 0; const say = (m, x) => self.postMessage({ id: job, ...m }, x || []);
const files = {}; function prog(e) { if (e.status !== "progress" || !e.total) return; files[e.file + e.name] = [e.loaded, e.total]; let a = 0, b = 0; for (const [x, y] of Object.values(files)) { a += x; b += y; } say({ p: a, of: b }); }
const Q = { device: "wasm", dtype: "q8", progress_callback: prog, session_options: { logSeverityLevel: 3 } };

/* ---- hearing ---- */
let ears = null, earsName = "";
async function loadEars(name) {
  if (ears && earsName === name) return ears; if (ears) await ears.model.dispose();
  const [proc, tok, model] = await Promise.all([AutoProcessor.from_pretrained(name, { progress_callback: prog }), AutoTokenizer.from_pretrained(name, { progress_callback: prog }), WhisperForConditionalGeneration.from_pretrained(name, Q)]);
  earsName = name; return ears = { proc, tok, model, langs: model.generation_config.lang_to_id };
}
async function hear({ audio, model, lang, only }) {
  const e = await loadEars(model); say({ stage: "hearing" });
  const inputs = await e.proc(audio), ids = e.langs; let best = lang, sure = 1, top = [];
  if (!lang) {       // the first thing Whisper writes is which language it heard
    const start = e.model.config.decoder_start_token_id, out = await e.model({ ...inputs, decoder_input_ids: new Tensor("int64", BigInt64Array.from([BigInt(start)]), [1, 1]) });
    const z = out.logits.data, L = Object.entries(ids).filter(([k]) => !only || only.includes(k.slice(2, -2))).map(([k, i]) => [k.slice(2, -2), z[i]]), m = Math.max(...L.map(x => x[1])), s = L.reduce((a, x) => a + Math.exp(x[1] - m), 0);
    top = L.map(([k, v]) => [k, Math.exp(v - m) / s]).sort((a, b) => b[1] - a[1]).slice(0, 3); [best, sure] = top[0];
  }
  say({ stage: "language", lang: best, sure });
  const max = Math.min(200, 24 + Math.ceil(audio.length / 16000 * 9)), run = async task => e.tok.batch_decode(await e.model.generate({ ...inputs, language: best, task, max_new_tokens: max, no_repeat_ngram_size: 4 }), { skip_special_tokens: true })[0].trim();
  const text = await run("transcribe"); say({ stage: "text", text, lang: best });
  return { lang: best, sure, top, text, en: best === "en" ? text : await run("translate") };
}

/* ---- translating ---- */
const mt = {};
async function translate({ text, model, pre }) {
  for (const k in mt) if (k !== model) { await mt[k].dispose(); delete mt[k]; }       // one at a time, to spare the phone's memory
  const t = mt[model] ||= await pipeline("translation", model, Q); say({ stage: "translating" }); const out = [];
  for (const line of [].concat(text)) { const parts = line.match(/[^.!?。！？।]+[.!?。！？।]*\s*/gu) || [line]; let r = ""; for (const s of parts) if (s.trim()) r += (r ? " " : "") + (await t((pre || "") + s.trim(), { max_new_tokens: 160, no_repeat_ngram_size: 4 }))[0].translation_text; out.push(r); }
  return { out };
}

/* ---- reading signs ---- */
const eyes = {}, dict = {};
async function grab(url) {
  let c = null; try { c = await caches.open("lingo-models"); const h = await c.match(url); if (h) return h.arrayBuffer(); } catch (e) {}
  const r = await fetch(url); if (!r.ok) throw new Error("download"); const n = +r.headers.get("content-length") || 0, rd = r.body.getReader(), ch = []; let got = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; ch.push(value); got += value.length; prog({ status: "progress", file: url, name: "", loaded: got, total: Math.max(n, got) }); }
  const b = await new Blob(ch).arrayBuffer(); try { await c?.put(url, new Response(b.slice(0))); } catch (e) {} return b;
}
const eye = m => eyes[m] ||= grab(`${HOST}PaddlePaddle/${m}_onnx/resolve/main/inference.onnx`).then(b => ort.InferenceSession.create(b, { executionProviders: ["wasm"], logSeverityLevel: 3 })).catch(e => { delete eyes[m]; throw e; });
const chars = m => dict[m] ||= fetch(`${here}ocr/${m}.json`).then(r => r.json());
const cv = (w, h) => { const c = new OffscreenCanvas(w, h), x = c.getContext("2d", { willReadFrequently: true }); x.imageSmoothingQuality = "high"; return [c, x]; };
async function boxes(img) {
  const s = await eye("PP-OCRv5_mobile_det"), k = Math.min(1, 960 / Math.max(img.width, img.height)), W = Math.max(32, Math.round(img.width * k / 32) * 32), H = Math.max(32, Math.round(img.height * k / 32) * 32), [, x] = cv(W, H);
  x.drawImage(img, 0, 0, W, H); const d = x.getImageData(0, 0, W, H).data, n = W * H, t = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { t[i] = (d[i * 4 + 2] / 255 - .485) / .229; t[n + i] = (d[i * 4 + 1] / 255 - .456) / .224; t[2 * n + i] = (d[i * 4] / 255 - .406) / .225; }
  const o = await s.run({ [s.inputNames[0]]: new ort.Tensor("float32", t, [1, 3, H, W]) }), p = o[s.outputNames[0]].data, seen = new Uint8Array(n), out = [];
  for (let i = 0; i < n; i++) if (!seen[i] && p[i] > .3) {
    const st = [i], pts = []; seen[i] = 1; let sum = 0, cnt = 0;
    while (st.length) { const q = st.pop(), X = q % W, Y = q / W | 0; sum += p[q]; cnt++; let edge = !X || !Y || X === W - 1 || Y === H - 1; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) { const u = X + a, v = Y + b; if (u < 0 || v < 0 || u >= W || v >= H) continue; const r = v * W + u; if (p[r] > .3) { if (!seen[r]) { seen[r] = 1; st.push(r); } } else edge = true; } if (edge) pts.push([X, Y]); }
    if (cnt < 12 || sum / cnt < .55) continue; const r = rect(hull(pts)); if (Math.min(r.w, r.h) < 3) continue;
    const g = (r.w + 1) * (r.h + 1) * 1.6 / (2 * (r.w + r.h + 2)); r.w += 1 + 2 * g; r.h += 1 + 2 * g; out.push({ x: r.x * img.width / W, y: r.y * img.height / H, w: r.w * img.width / W, h: r.h * img.height / H, a: r.a });
  }
  return out;
}
function hull(P) { P.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const c = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = Q => { const r = []; for (const p of Q) { while (r.length > 1 && c(r[r.length - 2], r[r.length - 1], p) <= 0) r.pop(); r.push(p); } r.pop(); return r; }; return P.length < 3 ? P : half(P).concat(half(P.slice().reverse())); }
function rect(H) {       // the smallest turned rectangle round the letters, turned so that it reads across
  let best = null; for (let i = 0; i < H.length; i++) { const a = H[i], b = H[(i + 1) % H.length], t = Math.atan2(b[1] - a[1], b[0] - a[0]), c = Math.cos(t), s = Math.sin(t); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of H) { const u = x * c + y * s, v = y * c - x * s; x0 = Math.min(x0, u); x1 = Math.max(x1, u); y0 = Math.min(y0, v); y1 = Math.max(y1, v); } const A = (x1 - x0 + 1) * (y1 - y0 + 1); if (!best || A < best.A) { const u = (x0 + x1) / 2, v = (y0 + y1) / 2; best = { A, x: u * c - v * s, y: u * s + v * c, w: x1 - x0, h: y1 - y0, a: t }; } }
  let { x, y, w, h, a } = best || { x: H[0][0], y: H[0][1], w: 1, h: 1, a: 0 }; while (a > Math.PI / 4) { a -= Math.PI / 2; [w, h] = [h, w]; } while (a < -Math.PI / 4) { a += Math.PI / 2; [w, h] = [h, w]; }
  return { x, y, w, h, a };
}
function crop(img, b, H = 48) { const tall = b.h > b.w * 1.8, bw = tall ? b.h : b.w, bh = tall ? b.w : b.h, k = H / bh, W = Math.max(16, Math.min(2400, Math.round(bw * k))), [c, x] = cv(W, H); x.translate(W / 2, H / 2); x.scale(k, k); x.rotate(-b.a - (tall ? Math.PI / 2 : 0)); x.translate(-b.x, -b.y); x.drawImage(img, 0, 0); return [c, x]; }
function column(img, b) {       // signs written downwards: lay the characters side by side
  const n = Math.max(2, Math.round(b.h / b.w * 1.12)), [c, x] = cv(n * 48, 48), s = b.h / n; for (let i = 0; i < n; i++) x.drawImage(img, b.x - b.w / 2, b.y - b.h / 2 + i * s, b.w, s, i * 48, 0, 48, 48); return [c, x];
}
async function line(img, b, m) {
  const s = await eye(m), D = await chars(m), [c, x] = /^PP|^korean/.test(m) && b.h > b.w * 1.8 ? column(img, b) : crop(img, b), W = c.width, d = x.getImageData(0, 0, W, 48).data, n = W * 48, t = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { t[i] = d[i * 4 + 2] / 127.5 - 1; t[n + i] = d[i * 4 + 1] / 127.5 - 1; t[2 * n + i] = d[i * 4] / 127.5 - 1; }
  const o = (await s.run({ [s.inputNames[0]]: new ort.Tensor("float32", t, [1, 3, 48, W]) }))[s.outputNames[0]], [, T, C] = o.dims, z = o.data; let r = "", last = 0, sc = 0, k = 0;
  for (let i = 0; i < T; i++) { let a = 0, v = -1; for (let j = 0; j < C; j++) if (z[i * C + j] > v) { v = z[i * C + j]; a = j; } if (a && a !== last) { r += D[a - 1] ?? " "; sc += v; k++; } last = a; }
  return { t: r.trim(), s: k ? sc / k : 0 };
}
async function read({ img, model }) {
  say({ stage: "looking" }); const B = await boxes(img); say({ stage: "reading", n: B.length });
  B.sort((a, b) => a.y - b.y); const rows = []; for (const b of B.slice(0, 80)) { const r = rows.find(r => Math.abs(r[0].y - b.y) < Math.min(r[0].h, b.h) * .5); r ? r.push(b) : rows.push([b]); }
  const rtl = /^arabic/.test(model), out = []; for (const r of rows) for (const b of r.sort((p, q) => rtl ? q.x - p.x : p.x - q.x)) { if (!model) { const [c] = crop(img, b, 64); out.push({ b, png: await c.convertToBlob() }); continue; } const x = await line(img, b, model); if (x.t && x.s > .5) out.push({ b, ...x, t: rtl ? flip(x.t) : x.t }); }
  return { lines: out };
}
const flip = s => [...s].reverse().join("").replace(/[0-9A-Za-z٠-٩۰-۹][0-9A-Za-z٠-٩۰-۹.,:/%-]*/g, m => [...m].reverse().join(""));       // Arabic script comes out left to right; numbers keep their own order
const DO = { hear, translate, read, async ready({ model }) { await loadEars(model); return {}; } };
let q = Promise.resolve();
self.onmessage = e => { const m = e.data; if (m.host) { HOST = m.host; env.remoteHost = m.host; return; } q = q.then(async () => { job = m.id; for (const k in files) delete files[k]; try { say({ done: await DO[m.do](m) }); } catch (x) { say({ err: String(x && x.message || x) }); } }); };
