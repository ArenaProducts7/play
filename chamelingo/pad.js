/* The writing pad: write words with a finger or a pen, upright or sideways. First trace, then from memory, then put yours next to ours. It never marks handwriting wrong: tracing only says when part of the shape is missed, and from memory the writer decides. Loaded before app.js. */
const PADFONT = '"Albert Sans","Noto Sans","Noto Sans SC","Noto Sans JP","Noto Sans KR","Noto Sans Arabic","Noto Sans Devanagari",system-ui,sans-serif';
const PADSQ = /^[\p{sc=Han}\p{sc=Hiragana}\p{sc=Katakana}\p{sc=Hangul}ー]+$/u, PADCUT = /^[\p{sc=Latin}\p{sc=Cyrillic}\p{sc=Greek}\p{sc=Han}\p{sc=Hiragana}\p{sc=Katakana}\p{sc=Hangul}\p{sc=Ethiopic}\p{sc=Hebrew}\p{sc=Armenian}\p{sc=Georgian}\p{sc=Thai}\p{sc=Lao}\p{sc=Khmer}\p{sc=Myanmar}\p{P}\p{M}ー\s]+$/u;      // scripts whose letters can be split over two pages. Joined scripts are kept whole
const padPic = '<span class="pic padi" aria-hidden="true"><svg viewBox="0 0 100 100"><rect x="8" y="14" width="84" height="72" rx="14" fill="#fff" stroke="#1B0B4A" stroke-width="6"/><path d="M20 66h60" stroke="#B9B3D6" stroke-width="4" stroke-dasharray="6 7"/><path d="M22 60c8-30 16-30 14-8s8 14 14-4 12-6 6 10 14 6 18-4" fill="none" stroke="#FF3D86" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M66 48L88 16l9 6-21 32-13 6z" fill="#FFC928" stroke="#1B0B4A" stroke-width="5" stroke-linejoin="round"/></svg></span>';
let padPen = false;            // a pen was used, so a resting hand is ignored
const padCtx = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
const padSeen = {};
function padCan(g = G()) {      // some phones have no letters for some scripts and would show empty boxes to trace
  if (g in padSeen) return padSeen[g]; if (!has(g)) return true; const x = padCtx, shot = c => { x.canvas.width = x.canvas.height = 48; x.font = `600 32px ${PADFONT}`; x.fillText(c, 4, 36); return x.canvas.toDataURL(); }, none = [shot("\u{10FFFE}"), shot("\u{E123}")], ids = Object.keys(LG[g].t).filter(i => ITEMS[i]).slice(0, 8);
  return padSeen[g] = !ids.some(id => [...tx(id, g)].some(c => /\p{L}/u.test(c) && none.includes(shot(c))));
}
function padSplit(t, w, min) {      // as few pages as possible without the letters getting too small to write
  const x = padCtx; x.font = `600 ${min}px ${PADFONT}`; const fits = s => x.measureText(s.trim()).width <= w; if (fits(t)) return [t];
  const out = []; let cur = ""; const add = p => { if (cur && !fits(cur + p)) { out.push(cur.trim()); cur = ""; } cur += p; };
  for (const word of t.split(/(?<=\s)/)) { if (fits(word) || !PADCUT.test(word)) add(word); else graph(word).forEach(add); } if (cur.trim()) out.push(cur.trim()); return out;
}

/* One word on the pad. o.from: "trace" or "mem". cb({ ok, img }) when they are done with it; ok is null when it was only traced. */
function padWord(box, id, o, cb) {
  const kid = !!P().kid, t = tx(id).replace(/\s+/g, " "), g = G(), rtl = RTL.test(g); let step = o.from || "trace", pages = [t], at = 0, L1 = null, ink = {}, now = null, nudged = false, alive = true, peeked = 0;
  box.innerHTML = `<div class="padw"><div class="padh"><button class="round" data-pq aria-label="Leave the pad">${ICON.x}</button><div class="grow"><b class="padt"></b><span class="sm pads"></span></div>${canHear() ? `<button class="round" data-ph aria-label="Hear it">${ICON.play}</button>` : ""}</div><p class="padm" role="status"></p><div class="padc"><canvas aria-label="Writing area for ${esc(en(id))}"></canvas><span class="padn"></span></div><div class="padb"></div></div>`;
  const q = s => box.querySelector(s), c = q("canvas"), x = c.getContext("2d"), css = n => getComputedStyle(c).getPropertyValue(n).trim(), key = () => step + "|" + pages[at], strokes = () => ink[key()] ||= [], say = s => q(".padm").textContent = s;
  q("[data-pq]").onclick = () => { stop(); o.quit(); }; if (q("[data-ph]")) q("[data-ph]").onclick = () => play(id);
  const DPR = Math.min(2, devicePixelRatio || 1);
  function lay() {      // fits the word to the space there is, again after the phone is turned
    const b = c.getBoundingClientRect(); if (!b.width || b.height < 40) return; const w = b.width, h = b.height; c.width = Math.round(w * DPR); c.height = Math.round(h * DPR);
    const old = pages.join("|"); pages = padSplit(t, w - 36, Math.min(h * .42, kid ? 78 : PADCUT.test(t) ? 58 : 44)); if (pages.join("|") !== old) at = 0;
    const p = pages[at], X = padCtx; let s = Math.min(h * (PADSQ.test(p) ? .74 : .5), 340); X.font = `600 ${s}px ${PADFONT}`; const m = X.measureText(p).width; if (m > w - 36) s *= (w - 36) / m;
    X.font = `600 ${s}px ${PADFONT}`; const k = X.measureText(p), base = h / 2 + (k.actualBoundingBoxAscent - k.actualBoundingBoxDescent) / 2; L1 = { w, h, s, cx: w / 2, cy: h / 2, base, tw: k.width, xh: X.measureText("x").actualBoundingBoxAscent };
    q(".padn").textContent = pages.length > 1 ? `Part ${at + 1} of ${pages.length}` : ""; draw(); if (pages.length > 1 && !at && innerHeight > innerWidth && matchMedia("(pointer:coarse)").matches && step !== "cmp") say("Turn your device sideways to fit more on one line.");
  }
  function type(y, col, p, at, sz) { y.fillStyle = col; y.font = `600 ${sz}px ${PADFONT}`; y.textAlign = "center"; y.textBaseline = "alphabetic"; y.direction = rtl ? "rtl" : "ltr"; y.fillText(p, at[0], at[1]); }
  function guides() {
    const { w, h, s, base, tw, xh, cx } = L1, p = pages[at]; x.strokeStyle = css("--mid"); x.lineWidth = 1.5; x.globalAlpha = .8; x.setLineDash([]);
    if (PADSQ.test(p)) { const n = graph(p).length, z = tw / n, l = cx - tw / 2, top = h / 2 - z / 2; for (let i = 0; i < n; i++) { x.setLineDash([]); x.strokeRect(l + i * z + 2, top, z - 4, z); x.setLineDash([5, 7]); x.beginPath(); x.moveTo(l + (i + .5) * z, top); x.lineTo(l + (i + .5) * z, top + z); x.moveTo(l + i * z, h / 2); x.lineTo(l + (i + 1) * z, h / 2); x.stroke(); } }
    else { x.beginPath(); x.moveTo(12, base); x.lineTo(w - 12, base); x.stroke(); if (/\p{sc=Latin}|\p{sc=Cyrillic}|\p{sc=Greek}/u.test(p)) { x.setLineDash([5, 8]); x.beginPath(); x.moveTo(12, base - xh); x.lineTo(w - 12, base - xh); x.stroke(); } }
    x.setLineDash([]); x.globalAlpha = 1;
  }
  const px = p => [L1.cx + p[0] * L1.s, L1.cy + p[1] * L1.s];
  function line(y, st, f, wd) { y.lineCap = y.lineJoin = "round"; y.strokeStyle = y.fillStyle = css("--p"); const P0 = st.map(p => [...f(p), p[2]]); if (P0.length === 1) { y.beginPath(); y.arc(P0[0][0], P0[0][1], wd * P0[0][2] / 2, 0, 7); y.fill(); return; } for (let i = 1; i < P0.length; i++) { const a = P0[i - 1], b = P0[i], z = P0[i - 2] || a; y.lineWidth = wd * (a[2] + b[2]) / 2; y.beginPath(); y.moveTo((z[0] + a[0]) / 2, (z[1] + a[1]) / 2); y.quadraticCurveTo(a[0], a[1], i === P0.length - 1 ? b[0] : (a[0] + b[0]) / 2, i === P0.length - 1 ? b[1] : (a[1] + b[1]) / 2); y.stroke(); } }
  const nib = () => Math.max(5, Math.min(16, L1.s * .085));
  function draw(ghost) { if (!L1) return; x.setTransform(DPR, 0, 0, DPR, 0, 0); x.clearRect(0, 0, L1.w, L1.h); if (step === "cmp") return both(); guides(); if (step === "trace" || ghost) type(x, css("--mid"), pages[at], [L1.cx, L1.base], L1.s); strokes().forEach(s => line(x, s, px, nib())); }
  function both() {      // ours above, theirs below (side by side when the pad is wide and low)
    const { w, h } = L1, side = w > h * 1.7, bw = side ? w / 2 : w, bh = side ? h : h / 2, X = padCtx, p = pages.length > 1 ? t : pages[0]; let s = bh * .5; X.font = `600 ${s}px ${PADFONT}`; const m = X.measureText(p).width; if (m > bw - 36) s *= (bw - 36) / m; X.font = `600 ${s}px ${PADFONT}`; const k = X.measureText(p);
    type(x, css("--d"), p, [bw / 2, bh / 2 + 8 + (k.actualBoundingBoxAscent - k.actualBoundingBoxDescent) / 2], s); x.strokeStyle = css("--mid"); x.lineWidth = 1.5; x.beginPath(); side ? (x.moveTo(w / 2, 14), x.lineTo(w / 2, h - 14)) : (x.moveTo(14, h / 2), x.lineTo(w - 14, h / 2)); x.stroke();
    x.fillStyle = css("--d"); x.font = `700 14px ${PADFONT}`; x.textAlign = "left"; x.fillText("Ours", 14, 24); x.fillText("Yours", side ? w / 2 + 14 : 14, side ? 24 : h / 2 + 24);
    x.drawImage(mine(bw * DPR, (bh - 26) * DPR), side ? w / 2 : 0, side ? 26 : h / 2 + 26, bw, bh - 26);
  }
  function mine(w, h, st0 = "mem") {      // everything they wrote for this word, pages joined into one line, as a picture
    const y = document.createElement("canvas"); y.width = w; y.height = h; const X = y.getContext("2d"), parts = pages.map(p => ink[st0 + "|" + p] || []).filter(s => s.length); if (!parts.length) return y; let off = 0; const all = [];
    (rtl ? parts.slice().reverse() : parts).forEach(ss => { const xs = ss.flat().map(p => p[0]), a = Math.min(...xs), b = Math.max(...xs); ss.forEach(s => all.push(s.map(p => [p[0] - a + off, p[1], p[2]]))); off += b - a + .3; });
    const f = all.flat(), x0 = Math.min(...f.map(p => p[0])), x1 = Math.max(...f.map(p => p[0])), y0 = Math.min(...f.map(p => p[1])), y1 = Math.max(...f.map(p => p[1])), z = Math.min((w - 40) / (x1 - x0 + .1), (h - 30) / (y1 - y0 + .1), h * .75), dx = (w - (x1 - x0) * z) / 2, dy = (h - (y1 - y0) * z) / 2; all.forEach(s => line(X, s, p => [(p[0] - x0) * z + dx, (p[1] - y0) * z + dy], Math.max(3, z * .085))); return y;
  }
  /* tracing: how much of the shape is covered, and how much of the line is on it. Measured against the letter size, so it means the same in every script */
  function cover() {
    const X = padCtx, W = Math.round(L1.w), H = Math.round(L1.h); X.canvas.width = W; X.canvas.height = H; type(X, "#000", pages[at], [L1.cx, L1.base], L1.s); const D = X.getImageData(0, 0, W, H).data, e = Math.max(3, Math.round(L1.s / 36)), shape = [], pts = [];
    for (let j = 0; j < H; j += e) for (let i = 0; i < W; i += e) if (D[(j * W + i) * 4 + 3] > 90) shape.push([i, j]);
    strokes().forEach(s => s.map(px).forEach((p, i, a) => { const o = a[i - 1] || p, n = Math.max(1, Math.ceil(Math.hypot(p[0] - o[0], p[1] - o[1]) / e)); for (let k = 1; k <= n; k++) pts.push([o[0] + (p[0] - o[0]) * k / n, o[1] + (p[1] - o[1]) * k / n]); }));
    const r = Math.max(14, L1.s * .13), cell = new Map(), put = (m, p) => { const k = (p[0] / r | 0) + "," + (p[1] / r | 0); (m.get(k) || m.set(k, []).get(k)).push(p); }, near = (m, p) => { const a = p[0] / r | 0, b = p[1] / r | 0; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const z of m.get((a + i) + "," + (b + j)) || []) if (Math.hypot(z[0] - p[0], z[1] - p[1]) <= r) return true; return false; }, c2 = new Map(); pts.forEach(p => put(cell, p)); shape.forEach(p => put(c2, p));
    return [shape.filter(p => near(cell, p)).length / (shape.length || 1), pts.filter(p => near(c2, p)).length / (pts.length || 1)];
  }
  const pt = e => { const b = c.getBoundingClientRect(), f = e.pointerType === "pen" && e.pressure ? .55 + e.pressure * .9 : 1; return [(e.clientX - b.left - L1.cx) / L1.s, (e.clientY - b.top - L1.cy) / L1.s, f]; };
  c.onpointerdown = e => { if (step === "cmp" || now || !L1) return; if (e.pointerType === "pen") padPen = true; else if (padPen && e.pointerType === "touch") return; e.preventDefault(); try { c.setPointerCapture(e.pointerId); } catch (x) {} now = { id: e.pointerId, s: [pt(e)] }; strokes().push(now.s); if (nudged) tell(); draw(); foot(); };
  c.onpointermove = e => { if (!now || e.pointerId !== now.id) return; for (const v of e.getCoalescedEvents?.() || [e]) { const p = pt(v), l = now.s[now.s.length - 1]; if (Math.hypot(p[0] - l[0], p[1] - l[1]) * L1.s > 1.5) now.s.push(p); } draw(); };
  c.onpointerup = c.onpointercancel = c.onlostpointercapture = e => { if (now && e.pointerId === now.id) now = null; };
  function foot() {
    const b = q(".padb"), s = strokes(), last = at === pages.length - 1; if (step === "cmp") return; const main = step === "trace" ? last ? kid || o.only ? "Done" : "Now from memory" : "Next part" : last ? "Compare" : "Next part";
    if (!q("#pdn") || b.dataset.k !== step + at) { b.dataset.k = step + at; b.innerHTML = `<button class="pill" id="pun">${ICON.back}<span>Undo</span></button><button class="pill" id="pcl">Clear</button>${step === "mem" ? `<button class="pill" id="pk">Peek</button>` : ""}<button class="btn" id="pdn">${main}</button>`; $("#pun", b).onclick = () => { strokes().pop(); draw(); foot(); }; $("#pcl", b).onclick = () => { ink[key()] = []; draw(); foot(); }; $("#pdn", b).onclick = next; if ($("#pk", b)) $("#pk", b).onclick = () => { peeked++; draw(true); setTimeout(() => alive && draw(), 1300); }; }
    $("#pun", b).disabled = $("#pcl", b).disabled = $("#pdn", b).disabled = !s.length;
  }
  function next() {
    if (step === "trace") { const [a, b] = cover(); if ((a < .72 || b < .6) && !nudged) { nudged = true; blip(false); say(a < .72 ? "Go over the rest of the shape. Tap again to carry on anyway." : "Try to stay closer to the shape. Tap again to carry on anyway."); return; } }
    nudged = false; if (at < pages.length - 1) { at++; blip(true); lay(); foot(); return; }
    blip(true); if (step === "trace") { rec(id).k |= 8; touch(id); count(true); save(); if (kid || o.only) return finish(null); step = "mem"; at = 0; return begin(); }
    step = "cmp"; at = 0; lay(); q(".padt").innerHTML = word(id); q(".pads").textContent = [sayOf(id), `(${en(id)})`].filter(Boolean).join(" "); say("Look at both. Are all the parts there?"); play(id);
    q(".padb").innerHTML = `<button class="btn lt" id="pag">Try again</button><button class="btn" id="pok">Looks right</button>`; q(".padb").dataset.k = "cmp"; $("#pok").onclick = () => finish(true); $("#pag").onclick = () => { if (o.lesson) return finish(false); ink = {}; peeked++; step = "trace"; begin(); };
  }
  function finish(ok) { const m = mine(520, 200, ok == null ? "trace" : "mem").toDataURL(); stop(); cb({ ok, peeked, img: m }); }
  const tell = () => say(step === "mem" ? "Now without the shape. Peek if you need to." : rtl ? "Trace it. Start on the right." : "Trace it with your finger or a pen.");
  function begin() { const mem = step === "mem"; q(".padt").innerHTML = mem ? esc(en(id)) : word(id); q(".pads").textContent = mem ? `Write it in ${lang().en}` : [sayOf(id), `(${en(id)})`].filter(Boolean).join(" "); tell(); q(".padb").innerHTML = ""; lay(); foot(); if (!mem || o.lesson) play(id); }
  const ro = new ResizeObserver(() => { if (alive) lay(); }), stop = () => { alive = false; ro.disconnect(); }; ro.observe(c); begin(); document.fonts?.ready.then(() => alive && lay()); return stop;
}

/* ---------- a page of writing ---------- */
function padWords() {
  const kid = P().kid, n = kid ? 3 : 5, ok = id => have(id) && graph(tx(id)).length <= (isPhrase(id) ? 30 : 14), one = id => ok(id) && !isPhrase(id), old = [...new Set([...due(), ...shuffle(metAll())])], fresh = myUnits().flatMap(u => u.items.map(i => i[0])).filter(id => !met(id)), out = [...new Set([...old.filter(one).slice(0, n), ...fresh.filter(one)])].slice(0, n);
  if (!kid && out.length === n) { const p = old.find(id => ok(id) && isPhrase(id)) || fresh.find(id => ok(id) && isPhrase(id)); if (p) out[n - 1] = p; } return out;      // adults finish on a whole phrase
}
function pad(a = {}) {
  tabs.hidden = true; if (!padCan()) { view.innerHTML = `<div class="wrap stack"><h1 style="padding-top:20px">This device can’t show ${lang().en} letters</h1><p>It has no letters for this script, so there is nothing to trace. Try another phone, tablet or computer.</p><button class="btn" id="h">Back</button></div>`; $("#h").onclick = () => go("home"); return; }
  const ids = (a.ids || padWords()).slice(0, 12), done = [], t0 = Date.now(); let i = 0, stop = null; new Set(ids.map(id => ITEMS[id].u)).forEach(u => load(G(), u).catch(() => {}));
  leave = () => { stop?.(); today().s += Math.min(900, (Date.now() - t0) / 1000); save(); };
  const quit = () => done.length ? end() : go("home");
  const step = () => { if (i >= ids.length) return end(); const id = ids[i]; stop = padWord(view, id, { quit }, r => { if (r.ok) { evidence(id, true); settle(id, false, r.peeked > 0); count(true); } else if (!met(id)) settle(id, false, true); done.push({ id, img: r.img }); i++; save(); step(); }); };
  function end() {
    if (!done.length) return go("home"); leave?.(); leave = null; logIt("write", "", done.length); save(); blip(true); view.scrollTop = 0; tabs.hidden = true;
    view.innerHTML = `<div class="wrap stack"><h1 style="padding-top:20px">${done.length === 1 ? "One word" : done.length + " words"} written by hand</h1><p>These come back in your lessons.</p><div class="padg">${done.map(d => `<div class="sheet"><img src="${d.img}" alt="Your writing of ${esc(en(d.id))}"><div class="row"><span class="grow"><b>${word(d.id)}</b><br><span class="sm q">${esc(en(d.id))}</span></span>${canHear() ? `<button class="round" data-hr="${d.id}" style="background:var(--soft)" aria-label="Hear ${esc(en(d.id))}">${ICON.play}</button>` : ""}</div></div>`).join("")}</div>${savedTo()}<button class="btn" id="ag">Write more</button><button class="btn lt" id="fi">Finish</button></div>`;
    duelHear($(".padg")); $("#ag").onclick = () => go("pad"); $("#fi").onclick = () => go("home");
  }
  step();
}
function padAsk(id, cb) {      // inside a lesson: from memory, over the question
  const h = document.createElement("div"); h.className = "padov"; h.setAttribute("role", "dialog"); h.setAttribute("aria-label", "Writing pad"); document.querySelector("#app").append(h); const off = () => { h.remove(); removeEventListener("keydown", esc1); }, esc1 = e => { if (e.key === "Escape") { stop(); off(); } }; addEventListener("keydown", esc1);
  const stop = padWord(h, id, { from: "mem", lesson: 1, quit: off }, r => { off(); cb(r); }); return () => { stop(); off(); };
}

/* ---------- spelling help: whichever way a word is spelled, say which spelling is wanted and have every letter ready ---------- */
const spellKey = s => norm(s).replace(/[łøđıəɛɔŋħðþæɓɗƙƴɣʋɖƒĸʻʼˈ]/g, c => ({ ł: "l", ø: "o", đ: "d", ı: "i", ə: "e", ɛ: "e", ɔ: "o", ŋ: "n", ħ: "h", ð: "d", þ: "th", æ: "ae", ɓ: "b", ɗ: "d", ƙ: "k", ƴ: "y", ɣ: "g", ʋ: "v", ɖ: "d", ƒ: "f", ĸ: "k" })[c] || "");      // a phone keyboard may not have these, so the plain letter passes and the exact spelling is shown
function letters(s) {      // the tiles for a word. Apostrophes, hyphens and spaces stay on the letter before them, so putting the tiles in order gives the word exactly as it is written
  const out = []; let lead = ""; for (const c of graph(s)) { if (/[\p{L}\p{M}\p{N}ー]/u.test(c)) { out.push(lead + c); lead = ""; } else if (out.length) out[out.length - 1] += c; else lead += c; } return out;
}
function spellNote(id, quiet) {      // "chow" is how ciao sounds, not how it is spelled
  const s = sayOf(id), l = lang().en, same = !s || spellKey(s) === spellKey(raw(id)); return `<p class="spn">${quiet || same ? "" : `Sounds like “${esc(s.toLowerCase())}”. `}${latin() ? `Use the ${l} spelling, not the sound.` : `Use the ${l} letters below.`}</p>`;
}
const blanks = n => n > 0 ? `<span class="blk" aria-hidden="true">${"<i></i>".repeat(n)}</span>` : "";
const keySets = {};
function spellKeys(f, target) {      // letters this language has and a phone keyboard may not, under the box
  const g = G(), odd = s => (s.toLowerCase().match(/[^\x00-\x7f]/gu) || []).filter(c => /\p{L}/u.test(c)), n = {}; if (!keySets[g]) { Object.keys(LG[g].t).filter(i => ITEMS[i]).forEach(i => odd(raw(i).normalize("NFC")).forEach(c => n[c] = (n[c] || 0) + 1)); keySets[g] = Object.keys(n).sort((a, b) => n[b] - n[a]).slice(0, 10); }
  const ks = [...new Set([...keySets[g], ...odd(target.normalize("NFC"))])].sort((a, b) => a.localeCompare(b)); if (!ks.length) return; const d = document.createElement("div"); d.className = "tiles spk"; d.innerHTML = ks.map(c => `<button type="button" class="tile" data-key="${esc(c)}">${esc(c)}</button>`).join(""); f.closest(".row").after(d);
  d.onpointerdown = e => e.preventDefault(); d.onclick = e => { const b = e.target.closest("[data-key]"); if (!b || f.disabled) return; const a = f.selectionStart ?? f.value.length, z = f.selectionEnd ?? a; f.setRangeText(b.dataset.key, a, z, "end"); f.dispatchEvent(new Event("input")); f.focus(); };
}
