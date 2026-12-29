/* Phrases: Learn and Look up. Learn takes one phrase at a time: hear it, pick its meaning, then say it or build it. Only then is it ticked. Every five ticks there is a mixed test, and a phrase missed there loses its tick and comes back.
   Loaded before app.js; uses its helpers when called. Sound goes through play(), playRec() and speakOr() only.
   Saved in the player: p.ph = { language: { phrase: [box, day it comes back] } }. Box 0 = still to learn. p.pbv: the side of the page last used, "learn" or "look". */
const phrAt = (g, make) => { const p = P(), a = p.ph || (make ? p.ph = {} : {}); return a[g] || (make ? a[g] = {} : {}); };
const phrMain = (id, g) => g === G() && !!ITEMS[id] && !!LG[g].h;      // also a word of the lessons, so both sides count it
const phrKnown = (id, g) => { const x = phrAt(g)[id]; return x ? x[0] > 0 : phrMain(id, g) && met(id, g); };
const phrDue = g => Object.entries(phrAt(g)).filter(([id, x]) => x[0] > 0 && x[1] <= dayNo() && pbOf(id, g)).sort((a, b) => a[1][1] - b[1][1]).map(x => x[0]);
const phrText = (id, g) => pbOf(id, g)[0], phrHears = (id, g) => { const full = !!LG[g].h; return !!recd(id, g) || canSay(g) || full && !!LG[g].v && !PB.en[id]; };
const phrSay = (id, g, slow) => recd(id, g) ? playRec(id, slow, g).catch(() => { toast("The sound couldn’t load. Check your connection."); return false; }) : PB.en[id] || !LG[g].h || !LG[g].v ? speakOr(phrText(id, g), g, slow) : play(id, slow, g);
function phrLists(g) {      // every list on the page. learn: the ones that can be tested. A wording nobody could confirm can be looked up, never taught
  const D = PB.langs[g], full = !!LG[g].h, no = new Set(D && D["?"] || []), out = [], add = (id, n, pic, ids, more) => { ids = ids.filter(i => pbOf(i, g)); if (ids.length) out.push({ id, n, pic, ids, learn: ids.filter(i => !no.has(i)), ...more }); };
  if (!full) add("first", "First words", "waving hand", PB.first, { h: "First words" });
  if (D) PB.steps.forEach((s, i) => add(s.id, s.n, s.pic, s.items, { h: "Money and staying safe", step: i, tip: s.tip }));
  if (full) for (const w of ["travel", "everyday"]) pathUnits(w).forEach(u => add("u-" + u.id, u.n, u.pic, u.items.map(i => i[0]), { h: w === "travel" ? "On a trip" : "Every day" }));
  return out;
}
const phrDone = (l, g) => l.learn.filter(id => phrKnown(id, g)).length;
const phrBar = (n, of) => `<span class="phb" role="img" aria-label="${n} of ${of} learned"><i style="width:${of ? n / of * 100 : 0}%"></i></span>`;

function phrBook(at) {
  const p = P(), g = p.bk && LG[p.bk] ? p.bk : G(), full = !!LG[g].h;
  if (!PB) { view.innerHTML = `<p class="boot">Opening phrases…</p>`; phrases().catch(() => PB = { en: {}, steps: [], first: [], src: [], langs: {}, off: 1 }).then(() => { if (screen === "book") SCREENS.book(at); if (PB.off) PB = null; }); return; }
  if (full && !has(g)) { view.innerHTML = `<p class="boot">Opening ${LG[g].en}…</p>`; ensure(g).then(() => screen === "book" && SCREENS.book(at), () => { p.bk = null; toast(LG[g].en + " didn’t load. Check your connection."); if (screen === "book") SCREENS.book(at); }); return; }
  paint(g); warm(g); const D = PB.langs[g], voice = canSay(g), unsure = new Set(D && D["?"] || []), lists = phrLists(g), say1 = (id, slow) => phrSay(id, g, slow), hears = id => phrHears(id, g);
  const open1 = id => { const x = pbOf(id, g); showCard({ g, t: x[0], s: x[1], e: pbEn(id), can: hears(id), vn: recd(id, g) && LG[g].vn, go: () => say1(id), slow: () => say1(id, 1), note: unsure.has(id) ? "We couldn’t confirm this wording. Check it with a local person first." : "" }); };
  const row = (id, tick) => { const x = pbOf(id, g), snd = hears(id), k = tick && phrKnown(id, g); return `<div class="li ${k ? "known" : ""}">${ITEMS[id] && !PB.en[id] && pic(id) ? `<span>${pic(id)}</span>` : ""}<button class="tx" data-p="${id}"><b ${attr(g)}>${esc(x[0])}</b><span class="say sm">${esc(x[1])}</span><br><span class="sm q">${esc(pbEn(id).replace("{L}", LG[g].en))}${unsure.has(id) ? ' <span class="uns">Not confirmed</span>' : ""}</span>${k ? `<span class="tk">${ICON.ok}Learned</span>` : ""}</button>${snd ? `<button class="round" style="background:var(--soft)" data-ps="${id}" aria-label="Hear ${esc(pbEn(id))}">${ICON.play}</button><button class="round" style="background:var(--soft)" data-pz="${id}" aria-label="Hear it slowly: ${esc(pbEn(id))}">${ICON.slow}</button>` : ""}</div>`; };
  const pick = `<button class="pill" id="bl" aria-label="Phrasebook language, now ${LG[g].en}"><span ${attr(g)}>${esc(LG[g].own)}</span></button>${spk()}`;
  const change = () => pickAny("Phrasebook in", g, ALL.filter(x => LG[x].h || LG[x].b), x => { shut(); p.bk = x === G() ? null : x; save(); go("book"); }, "Languages marked “Phrasebook and translator” have phrases but no lessons yet.");
  const notes = D ? `<p class="foot sm">${PB.snd && PB.snd[g] ? "The voice is a computer voice. " : ""}${LG[g].b && LG[g].tip ? LG[g].tip + " " : ""}The money phrases were written and checked by computer against a second translation tool${unsure.size ? ". Ones it couldn’t confirm say so, and aren’t in the learning rounds" : ""}. A native speaker hasn’t checked them yet. Safety advice: ${PB.src.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join("; ")}.</p>` : "";
  const none = `<div class="sheet stack"><h2>Money and staying safe</h2><p>These steps aren’t in ${LG[g].en} yet. The translator can help in the meantime.</p><button class="btn lt" data-go="talk">Open the translator</button></div>`;
  const li = lists.find(l => l.id === at), look = p.pbv === "look";

  if (li) {      // one list
    const i = lists.indexOf(li), nx = lists[i + 1], n = phrDone(li, g), of = li.learn.length, all = n === of, s = li.step != null, start = `<button class="btn" data-learn="1">${n ? all ? "Test me on all of these" : "Carry on learning" : "Learn these"}</button>`;
    view.innerHTML = `<div class="wrap stack"><div class="row sp"><button class="pill" id="bk">${ICON.back}Phrases</button><span class="row">${pick}</span></div>${s ? `<p class="q" style="font-weight:800">Step ${li.step + 1} of ${PB.steps.length}</p>` : ""}<div class="row"><span style="width:58px;flex:none">${picOf(li.pic)}</span><h1>${li.n}</h1></div>${li.tip ? `<div class="sheet"><p>${li.tip}</p></div>` : ""}
${of ? `<div class="sheet stack"><div class="row sp"><b>${all ? "All learned" : `${n} of ${of} learned`}</b></div>${phrBar(n, of)}${start}${all || of < 2 ? "" : `<button class="btn lt" data-learn="know">I know these. Test me</button>`}</div>` : ""}
${li.id === "change" ? `<div class="sheet stack" id="calc"><h2>Work out your change</h2><div class="pair"><label class="f">It costs<input class="in" id="c1" inputmode="decimal" autocomplete="off" placeholder="0"></label><label class="f">I’m giving<input class="in" id="c2" inputmode="decimal" autocomplete="off" placeholder="0"></label></div><div id="cr" aria-live="polite"><p class="q">Type both amounts to see what you should get back.</p></div></div>` : ""}<div class="sug">${li.ids.map(id => row(id, 1)).join("")}</div>${nx ? all || !of ? `<button class="btn" id="nx">Next: ${nx.n}</button>` : `<button class="btn" data-learn="1">${n ? "Carry on learning" : "Learn these"}</button><button class="txt" id="nx">Look at “${nx.n}” without learning these</button>` : ""}</div>`;
    $("#bk").onclick = () => go("book"); if (nx) $("#nx").onclick = () => go("book", nx.id); $("#bl").onclick = change;
    if ($("#calc")) { const num = v => { v = v.replace(/\s/g, ""); if (/,\d{1,2}$/.test(v)) v = v.replace(/\./g, "").replace(",", "."); else v = v.replace(/,/g, ""); return /^\d+(\.\d+)?$/.test(v) ? Math.round(v * 100) : NaN; }, fmt = n => (n / 100).toLocaleString("en-GB", { minimumFractionDigits: n % 100 ? 2 : 0 });
      $("#calc").oninput = () => { const a = num($("#c1").value), b = num($("#c2").value), box = $("#cr"); if (isNaN(a) || isNaN(b)) { box.innerHTML = '<p class="q">Type both amounts to see what you should get back.</p>'; return; }
        if (b < a) { box.innerHTML = `<p><b>That’s ${fmt(a - b)} short.</b> You need to give more.</p>`; return; } if (a === b) { box.innerHTML = "<p><b>That’s exact.</b> You shouldn’t get any change.</p>"; return; }
        box.innerHTML = `<p>You should get back</p><p class="sum">${fmt(b - a)}</p><button class="btn lt" id="cs">Show them</button>`; $("#cs").onclick = () => sheet(`<div class="out">${fmt(b)} − ${fmt(a)} = ${fmt(b - a)}</div><p style="font-size:22px" ${attr(g)}>${esc(pbOf("c3", g)[0])}</p><p class="sm">${esc(pbEn("c3"))}</p><button class="btn lt" data-close>Close</button>`, 1); }; }
  } else {
    const due = phrDue(g), seg = `<div class="seg" role="group" aria-label="What do you want to do?"><button data-v="learn" aria-pressed="${!look}">Learn</button><button data-v="look" aria-pressed="${look}">Look up</button></div>`;
    const cards = () => { let h = ""; return lists.map(l => { const n = phrDone(l, g), of = l.learn.length, t = l.h === h ? "" : `<h2>${h = l.h}</h2>${l.step === 0 ? "<p>From asking the price to getting the right change, one step at a time.</p>" : ""}`; return `${t}<div class="sug steps"><button data-st="${l.id}"><span class="pic1">${picOf(l.pic)}</span><span class="grow"><b>${l.step != null ? l.step + 1 + ". " : ""}${l.n}</b>${phrBar(n, of)}<span class="sm q">${of ? n === of ? "All learned" : `${n} of ${of} learned` : "To look up"}</span></span>${of && n === of ? `<span class="tk">${ICON.ok}</span>` : ""}</button></div>`; }).join(""); };
    view.innerHTML = `<div class="wrap stack phr"><div class="row sp"><h1>Phrases</h1><span class="row">${pick}</span></div>${seg}${look ? `<p>${lists.some(l => l.ids.some(hears)) ? "Tap a phrase to hear it and show it big. The stopwatch plays it slowly." : "Tap a phrase to show it big."}</p>${PB.snd && PB.snd[g] ? LG[g].vn ? `<p class="sm">${LG[g].vn}</p>` : "" : voice ? "" : `<p class="uns" style="font-weight:600;padding:8px 12px">There’s no ${LG[g].en} recording for the money phrases yet and this device has no clear voice for them. Show people the words instead.</p>`}<input class="in" id="q" type="search" placeholder="Search in English or ${LG[g].en}" aria-label="Search phrases"><div id="ls" class="stack"></div>`
      : `<p>Hear it, know what it means, then say it or build it. That’s when it gets its tick.</p>${due.length ? `<div class="sheet stack"><h2>Do you still remember?</h2><p>${due.length === 1 ? "One phrase is" : `${due.length} phrases are`} ready for a quick check.</p><button class="btn" data-learn="due">Check ${due.length === 1 ? "it" : "them"} now</button></div>` : ""}${D ? "" : none}${cards()}${notes}`}</div>`;
    $("#bl").onclick = change; $(".seg").onclick = e => { const b = e.target.closest("[data-v]"); if (b) { p.pbv = b.dataset.v; save(); go("book"); } };
    if (look) {
      const draw = q => {
        const n = norm(q), hit = id => { const x = pbOf(id, g); return !n || norm(pbEn(id)).includes(n) || norm(x[0]).includes(n) || norm(x[1]).includes(n); }, mine = p.saved.map((s, i) => [s, i]).filter(([s]) => (s.g === g || !full && s.g === G() || LG[s.g] && !LG[s.g].h) && (!n || norm(s.e + s.t).includes(n)));
        const seen = new Set(), rest = lists.map(l => { const x = l.ids.filter(id => hit(id) && !(n && seen.has(id)) && seen.add(id)); return x.length ? `<h2>${l.n}</h2><div class="sug">${x.map(id => row(id)).join("")}</div>` : ""; }).join("");
        $("#ls").innerHTML = ((mine.length ? `<h2>My phrases</h2><div class="sug">${mine.map(([s, i]) => `<div class="li"><button class="tx" data-m="${i}"><b ${attr(s.g)}>${esc(s.t)}</b><span class="say sm">${esc(s.s || "")}</span><br><span class="sm q">${esc(s.e)}${s.g === g ? "" : ", " + LG[s.g].en}</span></button><button class="round" style="background:var(--soft)" data-d="${i}" aria-label="Remove">${ICON.x}</button></div>`).join("")}</div>` : "") + rest + (D || n ? "" : none) || `<p>Nothing here matches. Try the Translate tab for anything else.</p>`) + notes;
      };
      draw(""); $("#q").oninput = e => draw(e.target.value);
    }
  }
  view.firstChild.onclick = e => { const b = e.target.closest("button"); if (!b) return; const d = b.dataset; if (d.p) { open1(d.p); if (hears(d.p)) say1(d.p); } else if (d.ps) say1(d.ps); else if (d.pz) say1(d.pz, 1); else if (d.st) go("book", d.st); else if (d.learn) go("phr", { g, l: li?.id, how: d.learn }); else if (d.go) { p.th = g; save(); go("talk"); } else if (d.m) { const s = p.saved[d.m]; showCard({ g: s.g, t: s.t, s: s.s, e: s.e, go: () => speakOr(s.t, s.g) }); } else if (d.d) { p.saved.splice(d.d, 1); save(); go("book"); } };
}

/* ---- the words of a phrase as tiles, in any script. Fewer than two pieces: there is nothing to build, so it's picked from a list instead ---- */
const phrBare = w => w.replace(/^[^\p{L}\p{M}\p{N}]+|[^\p{L}\p{M}\p{N}'’ʼ]+$/gu, "");
function phrWords(t, g, id) {
  let w; if (noSpace(g)) { const own = ITEMS[id] && !PB.en[id] && LG[g].t?.[id]?.[0]; w = own && own.includes(" ") ? own.split(" ") : window.Intl?.Segmenter ? [...new Intl.Segmenter(LG[g].code, { granularity: "word" }).segment(t)].filter(x => x.isWordLike).map(x => x.segment) : graph(t); }
  else w = t.split(/\s+/); return w.map(phrBare).filter(Boolean);
}
function phrPieces(id, g, near) {
  const t = phrText(id, g), join = noSpace(g) ? "" : " "; let parts = phrWords(t, g, id), word1 = false;
  if (parts.length < 2) { word1 = true; parts = letters(phrBare(t)); while (parts.length > 9) { const x = []; for (let i = 0; i < parts.length; i += 2) x.push(parts.slice(i, i + 2).join("")); parts = x; } }
  else while (parts.length > 8) { const x = []; for (let i = 0; i < parts.length; i += 2) x.push(parts.slice(i, i + 2).join(join)); parts = x; }
  if (parts.length < 2) return null; const big = parts.some(x => !word1 && x.includes(" ")), extra = [];
  for (const o of shuffle(near.filter(o => o !== id))) { if (extra.length >= (P().kid ? 1 : 2)) break; const ot = phrText(o, g), c = word1 ? letters(phrBare(ot)).filter(x => graph(x).length === 1) : phrWords(ot, g, o); const w = shuffle(c).find(w => norm(w) && ![...parts, ...extra].some(x => norm(x) === norm(w) || norm(x).includes(norm(w)) && big)); if (w && (parts[0].length < 3 || !word1)) extra.push(w); }
  return { parts, tiles: shuffle(parts.concat(extra)), join: word1 ? "" : join, word1 };
}

function phrLearn(a) {
  const g = a.g, p = P(); if (!PB || !has(g) && LG[g].h) return go("book"); const lists = phrLists(g), li = lists.find(l => l.id === a.l), every = [...new Set(lists.flatMap(l => l.learn))], base = li ? li.learn : phrDue(g).slice(0, 10); if (!base.length) return go("book", a.l);
  paint(g); warm(g); const near = li && li.learn.length > 3 ? li.learn : [...new Set(base.concat(shuffle(every)))].slice(0, 40), nm = li ? li.n : "Do you still remember?", day = dayNo();
  const known = id => phrKnown(id, g), en1 = id => pbEn(id).replace("{L}", LG[g].en), hears = id => phrHears(id, g) && !S.mute, sayIt = (id, slow) => phrHears(id, g) ? phrSay(id, g, slow) : 0;
  const testing = a.how === "know" || a.how === "due" || base.every(known), q = testing ? [] : base.filter(id => !known(id)), T = { ok: 0, n: 0, learned: [], again: new Set(), later: new Set() }; let fresh = [], first = q.length, fast = Date.now(), done = false, turn = 0;
  view.innerHTML = `<div class="les"><div class="row"><button class="round" id="quit" aria-label="Leave">${ICON.x}</button><div class="bar" role="progressbar" aria-label="How far you are"><i></i></div><b class="sm" id="pc"></b>${spk()}</div><div class="ask">${cham(1)}<h2 id="ask" aria-live="polite"></h2></div><div class="mid" id="mid"></div><div id="ft"></div></div>`;
  const mid = $("#mid"), ft = $("#ft"), ask = $("#ask"); $("#quit").onclick = () => go("book", a.l); leave = () => { if (!done && T.n) { note(); save(); } done = true; };
  const note = () => { const o = { at: Date.now(), g, k: "phr", x: nm, ok: T.ok, n: T.n }; p.log = [...(p.log || []), o].slice(-300); };
  const count1 = ok => { const t = today(), n = Date.now(); t.n++; if (ok) t.ok++; t.g[g] = (t.g[g] || 0) + 1; t.s += Math.min(60, (n - fast) / 1000); fast = n; T.n++; if (ok) T.ok++; };
  const prog = (i, of, s) => { $(".bar i").style.width = i / of * 100 + "%"; $("#pc").textContent = s; };
  const btn = (t, f, more = "") => { ft.innerHTML = `<button class="btn" id="nx">${t}</button>${more}`; $("#nx").onclick = f; $("#nx").focus({ preventScroll: true }); };
  const aud = (id, big) => phrHears(id, g) ? `<div class="aud"><button class="${big ? "big" : ""}" data-a="0">${ICON.play}Hear it</button><button data-a="1">${ICON.slow}Slowly</button><button class="son" data-son>${ICON.mute}Sound is off. Turn it on</button></div>` : "";
  const bind = id => mid.querySelectorAll("[data-a]").forEach(b => b.onclick = () => sayIt(id, +b.dataset.a));
  const big = id => { const x = pbOf(id, g); return `<div class="tt ${x[0].length > 14 ? "long" : ""}"><span ${attr(g)}>${esc(x[0])}</span></div><div class="say syl">${syl(x[1])}</div>`; };
  const art = id => ITEMS[id] && !PB.en[id] ? pic(id) : "";
  const fb = (id, right, say) => { blip(right); mid.insertAdjacentHTML("beforeend", `<div class="fb ${right ? "ok" : "no"}"><b>${say || (right ? ["Yes!", "Spot on", "Got it", "Lovely"][rnd(4)] : "Here it is")}</b><div><b ${attr(g)}>${esc(phrText(id, g))}</b> <span class="say sm">${esc(pbOf(id, g)[1])}</span></div><div>${esc(en1(id))}</div></div>`); $(".fb:last-child", mid).scrollIntoView({ block: "nearest" }); sayIt(id); };
  const SKIP = `<button class="txt" id="sk" style="width:100%">Skip for now</button>`, skip = id => { const b = $("#sk"); if (b) b.onclick = () => { hush(); if (listening) try { listening.abort(); } catch (e) {} T.later.add(id); q.shift(); next(); }; };

  function tick(id) {      // heard, understood, and said or built
    const s = phrAt(g, 1); if (!(s[id]?.[0] > 0)) s[id] = [1, day + 1]; if (phrMain(id, g)) { const r = rec(id, g); if (!r.b) { r.b = 1; r.nx = day + 1; r.d0 = r.d0 || day; } r.k |= 3; r.se = day; }
    T.learned = [...new Set([...T.learned, id])]; T.again.delete(id); fresh.push(id); save(false);
  }
  function miss(id) { const s = phrAt(g, 1); s[id] = [0, 0]; T.learned = T.learned.filter(x => x !== id); T.again.add(id); save(false); }
  function keep(id) { const s = phrAt(g, 1), x = s[id]; if (!x || !(x[0] > 0)) return tick(id); if (x[1] <= day) { x[0] = Math.min(GAP.length - 1, x[0] + 1); x[1] = day + GAP[x[0]]; } save(false); }

  /* the questions. Each calls back with true or false */
  const others = (id, n, by) => { const seen = new Set([by(id).toLowerCase(), norm(phrText(id, g)) + "|"]), out = [id]; for (const o of shuffle(near.filter(o => o !== id)).concat(shuffle(every))) { if (out.length >= n) break; const k = by(o).toLowerCase(), t = norm(phrText(o, g)) + "|"; if (o === id || seen.has(k) || seen.has(t)) continue; seen.add(k); seen.add(t); out.push(o); } return shuffle(out); };
  function meaning(id, tries, hide, cb) {      // which meaning. hide: by ear alone
    hide = hide && hears(id); let bad = 0; ask.textContent = hide ? "What did you hear?" : "What does it mean?";
    mid.innerHTML = (hide ? aud(id, 1) : `<div class="word" style="margin-block:0">${big(id)}${aud(id)}</div>`) + `<div class="ops one">${others(id, 3, en1).map(o => `<button class="op" data-o="${o}">${esc(en1(o))}</button>`).join("")}</div>`; bind(id); if (hears(id)) sayIt(id);
    $(".ops", mid).onclick = e => { const b = e.target.closest(".op"); if (!b || b.disabled || $(".fb", mid)) return; if (b.dataset.o === id) { b.classList.add("good"); lick(b); return cb(!bad); } b.classList.add("bad"); b.disabled = true; if (++bad >= tries) { $(`[data-o="${id}"]`, mid).classList.add("good"); return cb(false); } blip(false); ask.textContent = "Not that one. Try once more"; if (hears(id)) sayIt(id, 1); };
  }
  function which(id, tries, cb) {      // the meaning is given: which phrase says it
    let bad = 0; ask.textContent = `Which one says it in ${LG[g].en}?`;
    mid.innerHTML = `<div class="word" style="margin-block:0">${art(id)}<div class="phe">${esc(en1(id))}</div></div><div class="ops one">${others(id, 3, en1).map(o => `<button class="op" data-o="${o}"><span ${attr(g)}>${esc(phrText(o, g))}</span></button>`).join("")}</div>`;
    $(".ops", mid).onclick = e => { const b = e.target.closest(".op"); if (!b || b.disabled || $(".fb", mid)) return; if (b.dataset.o === id) { b.classList.add("good"); lick(b); return cb(!bad); } b.classList.add("bad"); b.disabled = true; if (++bad >= tries) { $(`[data-o="${id}"]`, mid).classList.add("good"); return cb(false); } blip(false); ask.textContent = "Not that one. Try once more"; };
  }
  function build(id, tries, cb) {
    const x = phrPieces(id, g, near); if (!x) return which(id, tries, cb); const { parts, tiles, join, word1 } = x, pick = []; let bad = 0, over = false; ask.textContent = word1 ? `Spell it in ${LG[g].en}` : "Put it together";
    mid.innerHTML = `<div class="word" style="margin-block:0">${art(id)}<div class="phe">${esc(en1(id))}</div>${tries > 1 ? aud(id) : ""}</div><div class="slot" id="sl" ${attr(g)} aria-live="polite"></div><div class="tiles" ${attr(g)}>${tiles.map((t, i) => `<button class="tile" data-i="${i}">${esc(t)}</button>`).join("")}</div><button class="btn" id="ck" disabled>Check</button>`; bind(id);
    const upd = () => { $("#sl").innerHTML = pick.map(i => `<button class="tile" data-r="${i}">${esc(tiles[i])}</button>`).join("") || `<span class="q sm">Tap the ${word1 ? "letters" : "words"} in order</span>`; mid.querySelectorAll(".tiles .tile").forEach(b => { const u = pick.includes(+b.dataset.i); b.classList.toggle("used", u); b.disabled = u; }); $("#ck").disabled = !pick.length; }; upd();
    const end = r => { over = true; $(".tiles", mid).hidden = true; $("#ck").remove(); cb(r); };
    $("#ck").onclick = () => { if (norm(pick.map(i => tiles[i]).join(join)) === norm(parts.join(join))) { lick($("#sl")); return end(!bad); } if (++bad >= tries) return end(false); let k = 0; while (k < pick.length && norm(tiles[pick[k]]) === norm(parts[k] || "")) k++; pick.length = k; upd(); blip(false); ask.textContent = k ? "Good start. What comes next?" : `It starts with “${parts[0]}”`; if (hears(id)) sayIt(id, 1); };
    $(".tiles", mid).onclick = $("#sl").onclick = e => { const b = e.target.closest("[data-i],[data-r]"); if (!b || over) return; if (b.dataset.i) pick.push(+b.dataset.i); else pick.splice(pick.indexOf(+b.dataset.r), 1); upd(); };
  }
  function speakIt(id, cb) {      // say it. Three tries, then it's built instead, because a microphone can be wrong
    let bad = 0; ask.textContent = "Your turn. Say it out loud"; const here = {}, me = turn = here;
    const draw = m => { mid.innerHTML = `<div class="word" style="margin-block:0">${art(id)}${big(id)}<div class="sm">${esc(en1(id))}</div>${aud(id)}</div><button class="mic" id="mic" aria-label="Tap, then speak">${ICON.mic}</button><p style="text-align:center" id="ms" role="status">${m || "Tap, then speak"}</p>`; bind(id); $("#mic").onclick = rec1; ft.innerHTML = `<button class="btn lt" id="bd">Build it instead</button>${SKIP}`; $("#bd").onclick = () => { hush(); turn = 0; if (listening) try { listening.abort(); } catch (e) {} ft.innerHTML = SKIP; skip(id); build(id, 2, cb); }; skip(id); };
    const rec1 = async () => { $("#mic").classList.add("on"); $("#ms").textContent = "Listening…"; try { const h = await listen(LG[g].code); if (turn !== me || done) return; const t = phrText(id, g), m = Math.max(...h.map(x => alike(numbers(x, g), t, g))); if (m >= .72) { lick($("#mic")); $("#mic").hidden = true; $("#ms").textContent = ""; turn = 0; return cb(true, m >= .95 ? "That was clear" : "Understood"); }
        if (++bad >= 3) { toast("That can be the microphone. Build it instead."); return $("#bd").click(); } draw(`That came through as “${esc(h[0])}”. Listen once more, then try again.`); if (hears(id)) sayIt(id, 1); }
      catch (e) { if (turn !== me || done) return; if (e === "off") { toast("The microphone isn’t available here, so build it instead."); return $("#bd").click(); } draw("I didn’t catch that. Tap and try again."); } };
    draw(); if (hears(id)) sayIt(id);
  }

  /* one phrase, start to tick */
  function next() {
    if (done) return; turn = 0; hush(); if (fresh.length >= 5 || !q.length && fresh.length > 1) return test(fresh.splice(0), "Quick mixed test"); if (!q.length) return end();
    const id = q[0]; meet(id);
  }
  function meet(id) {
    prog(T.learned.length, Math.max(first, 1), `${T.learned.length} of ${first}`); ask.textContent = T.again.has(id) ? "This one again" : "Listen, then say it"; mid.scrollTop = 0;
    mid.innerHTML = `<div class="word">${art(id)}${big(id)}<div class="phe">${esc(en1(id))}</div>${aud(id, 1)}</div>`; bind(id); if (hears(id)) sayIt(id);
    btn("I’m ready. Test me", () => { ft.innerHTML = SKIP; skip(id); meaning(id, 2, 0, right => { count1(right); fb(id, right); right ? btn("Now you do it", () => act(id)) : btn("Hear it again", () => meet(id)); }); }, SKIP); skip(id);
  }
  function act(id) {
    ft.innerHTML = SKIP; skip(id); const cb = (right, say) => { count1(right); if (right) tick(id); fb(id, right, right ? say : ""); prog(T.learned.length, Math.max(first, 1), `${T.learned.length} of ${first}`); if (right) { $(".fb", mid).insertAdjacentHTML("beforeend", `<span class="tk">${ICON.ok}Learned</span>`); $(".fb", mid).scrollIntoView({ block: "nearest" }); q.shift(); btn("Continue", next); } else btn("Hear it again", () => meet(id)); };
    T.act = (T.act || 0) + 1; !micOff && !chose("stop", "shy") && !cantHear.has(LG[g].code) && T.act % 2 ? speakIt(id, cb) : build(id, 2, cb);
  }

  /* a mixed test: one try each. Right keeps the tick, wrong takes it away and the phrase goes back in line */
  function test(ids, title, then) {
    ids = shuffle([...new Set(ids)]); const lost = []; let i = 0; const kinds = shuffle([0, 1, 2]);
    const intro = () => { ask.textContent = title; prog(0, 1, ""); mid.innerHTML = `<div class="word"><div class="tt long">${ids.length} question${ids.length > 1 ? "s" : ""}, one try each</div><p>${testing ? "Get it right and it’s ticked. Miss it and it’s one to learn." : "Mixed up, so you can’t just remember the order. Any you miss come back round."}</p></div>`; btn("Start", one); };
    const one = () => { if (i >= ids.length) return over(); hush(); ft.innerHTML = ""; mid.scrollTop = 0; const id = ids[i]; prog(i, ids.length, `${i + 1} of ${ids.length}`); const cb = right => { count1(right); right ? keep(id) : (miss(id), lost.push(id)); fb(id, right); i++; btn("Continue", one); }; [() => meaning(id, 1, 1, cb), () => which(id, 1, cb), () => build(id, 1, cb)][kinds[i % 3]](); };
    const over = () => { fresh = []; prog(1, 1, ""); const n = ids.length - lost.length; if (testing) { q.push(...lost); first = Math.max(first, T.learned.length + q.length); return end(lost); } q.push(...lost); if (!q.length && !lost.length) return end(); ask.textContent = lost.length ? "Nearly" : "All right"; blip(!lost.length);
      mid.innerHTML = `<div class="word"><div class="tt">${n} of ${ids.length}</div><p>${lost.length ? lost.length > 1 ? "These come back for another go:" : "This one comes back for another go:" : "They all stay ticked."}</p>${lost.map(id => `<p><b ${attr(g)}>${esc(phrText(id, g))}</b><br><span class="sm q">${esc(en1(id))}</span></p>`).join("")}</div>`; btn("Carry on", next); };
    intro();
  }
  function end(lost) {
    if (done) return; done = true; if (T.n) note(); save(); hush(); const n = base.filter(known).length, of = base.length, left = base.filter(id => !known(id)), i = lists.indexOf(li), nx = li && lists.slice(i + 1).find(l => l.learn.some(id => !known(id))), all = !left.length; if (all) blip(true);
    view.innerHTML = `<div class="wrap stack"><div class="hero" style="padding-top:20px"><div>${cham(all ? "yay" : "hi")}</div></div><h1>${all ? li ? `You’ve learned “${li.n}”` : "You remembered them all" : `${n} of ${of} learned`}</h1>${phrBar(n, of)}<p>${T.n ? `${T.ok} of ${T.n} answers right the first time.` : ""}${all ? " We’ll check them again tomorrow, so they stick." : ""}</p>${left.length ? `<div class="sheet"><h2>Still to learn</h2><ul class="rl">${left.map(id => `<li><span class="grow"><b ${attr(g)}>${esc(phrText(id, g))}</b><br><span class="sm q">${esc(en1(id))}</span></span></li>`).join("")}</ul></div>` : ""}<div class="stack">${left.length && li ? `<button class="btn" id="n1">Learn ${left.length > 1 ? "these" : "this one"} now</button>` : ""}${nx ? `<button class="btn ${left.length ? "lt" : ""}" id="n2">Next: ${nx.n}</button>` : ""}<button class="btn lt" id="n3">Back to Phrases</button></div></div>`; view.scrollTop = 0; tabs.hidden = false;
    if ($("#n1")) $("#n1").onclick = () => go("phr", { g, l: li.id, how: "1" }); if (nx) $("#n2").onclick = () => go("book", nx.id); $("#n3").onclick = () => go("book");
  }
  testing ? test(base, a.how === "due" ? "Do you still remember?" : "Show me what you know") : next();
}
