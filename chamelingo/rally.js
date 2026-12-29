/* Word Rally: a 3D race where the right word is the way through. On your own (a short break after lessons, or any time from Play), with friends (2 to 6 phones) and as a class (one big screen, up to 6 teams; pupils join by code, or no devices at all).
   This file is the app's side: words, screens, rooms and saving. The race itself is rally3d.min.js, fetched the first time somebody plays. Loaded before app.js; uses its helpers when called.
   Saved apart from the learner's progress, in "chamelingo-rally": { player id: { every: lessons between breaks (0 = off), n: lessons since the last break, s: the race's own save } }.
   Rooms are the shared ones (arena-net.js). Events: rset (words and options, seat 0), rhi (nickname), rgo (start, seat 0), rlate (time left for somebody who joins late, seat 0), rsc (my result), rend (final order of a class race, seat 0), rbye (the class is over, seat 0). Sent quickly and not kept: { R: where my car is, m } and, from the class screen, { B: where the teams are, or a paint hit }. */
const RALLYKEY = "chamelingo-rally", RALLYROOM = "chamelingo-rally-room", RALLYKART = ["coupe", "rally", "buggy"], RALLYBREAK = 60, RALLYLONG = 90;      // seconds of a break after a lesson, and of a drive from Play
const RTEAM = [["Red", "#F0323C"], ["Blue", "#2468F2"], ["Green", "#18A85A", 1], ["Yellow", "#FFC21E", 1], ["Purple", "#8A3CF0"], ["Orange", "#FF7A1E", 1]];
let RL = null, rallyUp = null, rallySheet = null; const rallyArt = {};

/* ---------- what is kept ---------- */
const rallyAll = () => { try { return JSON.parse(localStorage.getItem(RALLYKEY)) || {}; } catch (e) { return {}; } };
const rallyMine = () => ({ every: 2, n: 1, s: {}, ...rallyAll()[P()?.id || "me"] });
const rallyKeep = m => { const a = rallyAll(); a[P()?.id || "me"] = m; try { localStorage.setItem(RALLYKEY, JSON.stringify(a)); } catch (e) {} };
const rallyNote = x => { try { if (x) sessionStorage.setItem(RALLYROOM, JSON.stringify({ ...x, at: Date.now() })); else sessionStorage.removeItem(RALLYROOM); } catch (e) {} };      // the room this tab is in, for a reload
const rallyBack = () => { try { const x = JSON.parse(sessionStorage.getItem(RALLYROOM)); return x && Date.now() - x.at < 72e5 ? x : null; } catch (e) { return null; } };

/* ---------- fetching the race ---------- */
const rallyScript = f => new Promise((ok, no) => { const s = document.createElement("script"); s.src = f + VER; s.onload = ok; s.onerror = () => { s.remove(); no(); }; document.head.append(s); });
const rallyLook = () => { try { return localStorage.getItem("arena-graphics") || "auto"; } catch (e) { return "auto"; } };
function rallyPlain() {      // does this device need the lighter graphics? The same rules, and the same saved choice, as the other 360 Arena games
  if (window.ArenaLite) return false; const q = /[?&]graphics=(lite|3d)/.exec(location.search)?.[1] || rallyLook(); let g = null; try { g = document.createElement("canvas").getContext("webgl2"); } catch (e) {} if (!g) return true;
  const x = g.getExtension("WEBGL_debug_renderer_info"), n = String(x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : ""); g.getExtension("WEBGL_lose_context")?.loseContext(); if (q !== "auto") return q === "lite"; if (/swiftshader|llvmpipe|software|basic render/i.test(n)) return true;
  try { const t = +localStorage.getItem("arena-graphics-auto"); return !!t && Date.now() - t < 30 * 864e5; } catch (e) { return false; }
}
const rallyLoad = () => rallyUp ||= (async () => { if (rallyPlain()) await rallyScript("lite.min.js").catch(() => {}); await rallyScript("rally3d.min.js"); return window.WORDRALLY; })().catch(e => { rallyUp = null; throw e; });
const rallyImg = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
async function rallyPics(ids) {      // the app's little pictures, ready to be painted on the arches
  const svg = p => p === "*table" ? TABLE : p?.[0] === "@" ? BADGE[p.slice(1)] : ""; rallySheet ||= await rallyImg("pics.webp");
  await Promise.all([...new Set(ids.map(id => ITEMS[id]?.pic))].filter(p => svg(p) && !rallyArt[p]).map(async p => { const s = svg(p), a = /xmlns=/.test(s) ? s : s.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"'); rallyArt[p] = await rallyImg("data:image/svg+xml," + encodeURIComponent(a.replace("<svg", '<svg width="256" height="256"'))); }));
}
function rallyDrawer(id) {
  const p = ITEMS[id].pic; if (!p) return null; if (p.startsWith("*c:")) return (x, cx, cy, z) => { x.fillStyle = p.slice(3); x.strokeStyle = "#0B1450"; x.lineWidth = 8; x.beginPath(); x.ellipse(cx, cy, z * .42, z * .38, .3, 0, 7); x.fill(); x.stroke(); };
  if (rallyArt[p]) return (x, cx, cy, z) => x.drawImage(rallyArt[p], cx - z / 2, cy - z / 2, z, z); if (p[0] === "*" && p !== "*table") return (x, cx, cy, z) => { x.fillStyle = "#6B3FE0"; x.font = `800 ${z * .8}px ${getComputedStyle(document.body).fontFamily}`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(p.slice(1), cx, cy + z * .04); };
  const i = DATA.pics.indexOf(p), c = DATA.cols; if (i < 0 || !rallySheet) return null; const s = rallySheet.width / c; return (x, cx, cy, z) => x.drawImage(rallySheet, i % c * s, Math.floor(i / c) * s, s, s, cx - z / 2, cy - z / 2, z, z);
}

/* ---------- words ---------- */
function rallyPool(ids, kid) {      // short enough to read at speed; children get words with a picture
  const seen = new Set(); return ids.filter(id => { if (!ITEMS[id] || !have(id)) return false; const e = en(id), x = tx(id); if (kid ? !ITEMS[id].pic || isPhrase(id) : isPhrase(id) && (e.length > 24 || x.length > 24)) return false; if (e.length > 34 || x.length > 34 || seen.has(e.toLowerCase()) || seen.has(x.toLowerCase())) return false; seen.add(e.toLowerCase()); seen.add(x.toLowerCase()); return true; });
}
function rallyWords(ids = []) {      // on your own: this lesson's words, then those due, then the rest you have met. Never a word you haven't met, unless you have met hardly any
  const kid = !!P().kid, l = rallyPool([...new Set([...ids, ...due(), ...shuffle(metAll())])], kid); if (l.length < 5) l.push(...rallyPool([...myUnits(), ...U].flatMap(u => u.items.map(i => i[0])), kid).filter(id => !l.includes(id)).slice(0, 6 - l.length)); return l.slice(0, 16);
}
function rallyThree(id) { let o = null; for (let i = 0; i < 8; i++) { o = duelChoices(id, 3); if (o.length === 3 && o.every(x => en(x).length < 30 && tx(x).length < 30)) break; } return o; }
/* The questions for one race. A missed word comes back after two others. Grown-ups read it, hear it and find it; children see and hear the word and pick the picture. */
function rallyAsker(ids, kid, sound) {
  const g = G(), again = [], met1 = new Set(), left = shuffle(ids); let n = 0, last = "";
  const pick = () => { const i = again.findIndex(a => a.at <= n); if (i >= 0) return again.splice(i, 1)[0].id; if (!left.length) left.push(...shuffle(ids).sort((a, b) => (a === last) - (b === last))); return left.shift(); };
  return {
    miss(id) { if (!again.some(a => a.id === id)) again.push({ id, at: n + 3 }); },
    next(flat) {
      n++; const id = last = pick(), o = rallyThree(id), first = !met1.has(id); met1.add(id); const pics = kid && o.every(x => ITEMS[x].pic), k = kid || first && n % 3 !== 2 ? 0 : [0, 1, 2][n % 3], kind = k === 1 && !sound ? 2 : k, w = `<b>${word(id)}</b>`, ear = window.WORDRALLY?.ear || "";
      const q = kind === 1 ? `${ear} <small>What did you hear?</small>` : kind === 2 ? `${esc(en(id))}<small>Find it in ${lang(g).en}</small>` : `${kid && sound ? ear + " " : ""}${w}${kid ? "" : "<small>What does it mean?</small>"}`;
      return { id, kind, q, a: o.indexOf(id), ids: o, say: `${w} = ${esc(en(id))}${sayOf(id) ? `<small>Say it: ${esc(sayOf(id))}</small>` : ""}`, play: kind < 2 && sound ? () => play(id, false, g) : null, opts: flat ? null : o.map(x => kind === 2 ? { t: tx(x), rtl: RTL.test(g), nosp: noSpace(g) } : pics ? { t: en(x), draw: rallyDrawer(x) } : { t: en(x) }) };
    }
  };
}
const rallySigns = ids => ids.slice(0, 12).filter(id => tx(id).length < 18).map(id => [tx(id), en(id)]);
const rallyReview = ids => ids.length ? `<ul class="ry-words" aria-label="Words to look at again">${ids.slice(0, 5).map(id => `<li><b>${word(id)}</b> <em>${esc(sayOf(id))}</em><span>${esc(en(id))}</span></li>`).join("")}</ul>` : "";
const rallyRace = (o, ids, kid, sound) => { const Q = rallyAsker(ids, kid, sound), g = G(); return WORDRALLY.race({ host: document.body, kid, font: getComputedStyle(document.body).fontFamily, reduced: calm, ac: S.mute || o.hush ? null : ac, signs: rallySigns(ids), ask: () => Q.next(), heard(ok, q) { if (!ok) Q.miss(q.id); if (sound && (!ok || q.kind === 2)) play(q.id, false, g); }, review: rallyReview, ...o }); };
const rallyTap = () => { if (!S.mute) ac(); };

/* ---------- on your own ---------- */
const rallyWait = t => { view.innerHTML = `<div class="wrap stack rlw" role="status"><b>${t}</b><i></i></div>`; };
async function rallyDrive(o = {}) {
  const p = P(), kid = !!p.kid, m = rallyMine(); if (!S.mute) ac(); tabs.hidden = true; const me = ++going; screen = "rally"; rallyWait("Warming up the engine…"); const ids = rallyWords(o.ids);
  try { await Promise.all([rallyLoad(), rallyPics([...ids, ...U.flatMap(u => u.items.map(i => i[0]))])]); } catch (e) { if (me !== going) return; view.innerHTML = `<div class="wrap stack"><h1 style="padding-top:60px">The race didn’t load</h1><p>Check your connection, then try again.</p><button class="btn" id="rt">Try again</button><button class="btn lt" id="bk">Back</button></div>`; $("#rt").onclick = () => rallyDrive(o); $("#bk").onclick = () => go(o.after || "rally"); return; }
  if (me !== going) return; new Set(ids.map(id => ITEMS[id].u)).forEach(u => { if (canHear() && LG[G()].v) load(G(), u).catch(() => {}); }); view.innerHTML = ""; let over = false; m.s ||= {};
  const r = rallyRace({ save: m.s, secs: o.ids ? RALLYBREAK : RALLYLONG, boosts: 1 + Math.floor((o.right || 0) / 5), paints: 1, back: o.ids ? "Back to learning" : "Done", onSave: () => rallyKeep(m), onEnd(x) {
    if (over) return; over = true; leave = null; removeEventListener("pointerdown", rallyTap, true); hush(); rallyKeep(m); x.missed.forEach(id => { if (met(id)) { const c = rec(id); c.nx = Math.min(c.nx, dayNo() + 1); } }); if (x.asked) logIt("rally", "", x.right, x.asked); save(); if (screen === "rally") go(o.after || "rally"); } }, ids, kid, canHear());
  addEventListener("pointerdown", rallyTap, true); window.__rally = r; leave = () => { screen = ""; r.leave(); };
}
/* after a lesson: "" or the card that offers a break */
function rallyBreak(ids) {
  const m = rallyMine(); if (!m.every || rallyPool(ids, !!P().kid).length < 3) return ""; m.n++; const now = m.n >= m.every; if (now) m.n = 0; rallyKeep(m); return now ? rallyCard("rlb", "Time for a break", `A one-minute race with the words you just ${ids.length ? "learned" : "met"}`) + `<button class="txt" id="rls">Change how often breaks come</button>` : "";
}
const rallyCard = (id, h, t) => `<button class="rlc ${P()?.kid ? "kd" : ""}" id="${id}"><span><b>${h}</b><small>${t}</small></span></button>`;
function rallyBreakWire(ids, right) { if ($("#rlb")) { $("#rlb").onclick = () => go("rally", { drive: 1, ids, right, after: "home" }); $("#rls").onclick = rallyOften; rallyLoad().catch(() => {}); } }
const rallyEvery = v => `<div class="seg" id="re">${[[1, "Every lesson"], [2, "Every 2"], [0, "Off"]].map(([x, t]) => `<button type="button" data-v="${x}" aria-pressed="${x === v}">${t}</button>`).join("")}</div>`;
const rallyEveryWire = o => { $("#re", o).onclick = e => { const b = e.target.closest("[data-v]"); if (!b) return; const m = rallyMine(); m.every = +b.dataset.v; rallyKeep(m); b.parentNode.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); }; };
function rallyOften() { const v = sheet(head("Breaks after lessons") + `<p>A short race after a lesson. Skipping one changes nothing in your learning.</p>${rallyEvery(rallyMine().every)}<button class="btn" data-close style="margin-top:14px">Done</button>`); rallyEveryWire(v); }

/* ---------- its own page, from Play ---------- */
function rally(a = {}) {
  if (!P()) return a.cls ? rallySetup(a.game) : rallyType(); if (a.drive) return rallyDrive(a); if (a.friends) return rallyFriends(); if (a.cls) return rallySetup(a.game); if (a.join) return rallyType(); duelG = null;
  const kid = !!P().kid, m = rallyMine(), lite = rallyLook() === "lite"; tabs.hidden = true; rallyLoad().catch(() => {});
  view.innerHTML = `<div class="wrap stack rlh"><div class="row" style="padding-top:8px"><button class="round" id="bk" aria-label="Back">${ICON.back}</button><h1 class="grow">Word Rally</h1></div><div class="rlp ${kid ? "kd" : ""}" role="img" aria-label="Cars racing towards three words over the road"></div>
<p>${kid ? "Drive through the right picture. Right ones make you go fast!" : `Drive through the right ${LG[G()].en} word. Every one you get right is a boost.`}</p>
<button class="btn" id="dr">${m.s?.plays ? "Carry on driving" : "Drive now"}<small>${kid ? "You against 11 cars" : "On your own, 90 seconds against 11 cars"}</small></button><button class="btn lt" id="fr">Race friends<small>2 to 6, each on their own phone</small></button><button class="btn lt" id="cl">Class games<small>Four team games for one big screen</small></button><button class="btn lt" id="jn">Join with a code</button>
<div class="sheet stack"><h2>Breaks after lessons</h2>${rallyEvery(m.every)}<button class="txt" id="gx">${lite ? "Use full 3D graphics" : "Picture slow or jumpy? Use lighter graphics"}</button></div></div>`;
  $("#bk").onclick = () => go("duel"); $("#dr").onclick = () => go("rally", { drive: 1 }); $("#fr").onclick = () => go("rally", { friends: 1 }); $("#cl").onclick = () => go("rally", { cls: 1 }); $("#jn").onclick = () => go("rally", { join: 1 }); rallyEveryWire();
  $("#gx").onclick = () => { try { localStorage.setItem("arena-graphics", lite ? "auto" : "lite"); if (lite) localStorage.removeItem("arena-graphics-auto"); } catch (e) {} location.search = "?rally=1"; };
}
function rallyType(bad) {      // a code from the big screen or from a friend. No profile needed
  tabs.hidden = true; screen = "rally"; view.innerHTML = `<div class="wrap stack"><div class="row" style="padding-top:8px"><button class="round" id="bk" aria-label="Back">${ICON.back}</button><h1 class="grow">Join a race</h1></div><form class="sheet stack" id="rj"><label class="f" for="rc">Type your team’s code</label><input class="in" id="rc" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="12" style="text-align:center;letter-spacing:.12em;font-size:28px"><p class="fb no" role="alert" id="er" ${bad ? "" : "hidden"}>${bad || ""}</p><button class="btn">Join</button></form></div>`;
  $("#bk").onclick = () => go(P() ? "rally" : "start"); $("#rc").focus({ preventScroll: true }); $("#rj").onsubmit = e => { e.preventDefault(); const c = $("#rc").value.toLowerCase().replace(/[^a-z0-9]/g, ""); if (c.length < 6) { $("#er").hidden = false; $("#er").textContent = "A code has 8 letters and numbers. Look at the big screen again."; return; } if (!S.mute) ac(); rallyJoin(c); };
}
function rallyArrive() {      // came by a link or a typed address, or the page was reloaded in the middle
  const c = /[#&]rally=1/.test(location.hash) && liveCode(), b = rallyBack(); if (c) { rallyJoin(c); return true; } if (b) { b.cls ? rallyClassBack(b) : rallyJoin(b.code); return true; }
  const q = /[?&]rally(?:=(\w+))?(?=&|$)/.exec(location.search); if (!q) return false; try { history.replaceState(null, "", location.pathname + location.search.replace(/[?&]rally(=\w+)?/, "").replace(/^&/, "?")); } catch (e) {} go("rally", q[1] === "class" ? { cls: 1 } : RALLYGAMES.some(x => x[0] === q[1]) ? { cls: 1, game: q[1] } : q[1] ? {} : { join: 1 }); return true;
}

/* ---------- a room: friends, or one team of a class ---------- */
const rallyClean = (d, max) => { const w = [...new Set(Array.isArray(d.w) ? d.w : [])].filter(i => typeof i === "string" && /^\w{1,24}$/.test(i)).slice(0, 24), n = (v, a, b) => Math.max(a, Math.min(b, Math.floor(+v) || 0)); return LG[d.g]?.h && w.length > 3 ? { g: d.g, k: d.k ? 1 : 0, w, s: n(d.s, 30, 300), p: n(d.p, 0, 7), n: n(d.n, 2, 6), min: [3, 5, 10].includes(d.min) ? d.min : 5, np: d.np ? 1 : 0, snd: d.snd ? 1 : 0, now: d.now ? 1 : 0, ...(Number.isInteger(d.tm) ? { tm: n(d.tm, 0, 5), T: n(d.T, 1, 6) } : {}) } : null; };
const rallyName = s => s === RL.room.seat ? "You" : RL.hi[s]?.n || RL.room.players[s]?.name || "Player " + (s + 1);
const rallyHere = () => RL.room.players.filter(p => p.on || p.seat === RL.room.seat).map(p => p.seat);
const rallyWeb = async q => { if (await ArenaNet.mode() !== "website") return false; const a = document.createElement("a"); a.href = DUELURL + "?rally=" + q; a.target = "_blank"; a.rel = "noopener"; document.body.append(a); a.click(); a.remove(); return true; };
const rallyWhy = e => e?.why === "offline" || !navigator.onLine ? "You need to be online for this. Check your connection and try again." : "The room couldn’t be made just now. Try again in a moment.";
const rallySeg = (id, l, v, f) => `<div class="seg" id="${id}">${l.map(x => `<button type="button" data-v="${x}" aria-pressed="${x === v}">${f(x)}</button>`).join("")}</div>`;
const rallySegWire = (id, f) => { $("#" + id).onclick = e => { const b = e.target.closest("[data-v]"); if (!b) return; b.parentNode.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); f(b.dataset.v); }; };

function rallyFriends() {
  const kid = !!P().kid; duelG = null; let n = 2, min = 5, busy = false; tabs.hidden = true; liveNet().catch(() => {}); rallyLoad().catch(() => {});
  view.innerHTML = `<div class="wrap stack rlh"><div class="row" style="padding-top:8px"><button class="round" id="bk" aria-label="Back">${ICON.back}</button><h1 class="grow">Race friends</h1></div><p>${kid ? "Everyone drives at the same time, each on their own phone or tablet." : "One road, one set of words, everybody at the same time on their own phone. Right words make you faster, and paint slows the car in front."}</p>
<div class="sheet stack"><h2>How many are driving?</h2>${rallySeg("rn", [2, 3, 4, 5, 6], n, x => x)}<h2>How long to join?</h2>${rallySeg("rm", [3, 5, 10], min, x => x + " min")}<p class="sm q">It starts by itself as soon as everyone is in.</p></div>${kid ? `<p style="text-align:center">Ask a grown-up to send it.</p>` : ""}<button class="btn ac-wa" id="mk">${ArenaChallenge.label("Invite on WhatsApp", "One link for everyone")}</button><button class="btn lt" id="mq">Show a code instead<small>For friends in the same room</small></button><p class="fb no" id="le" role="alert" hidden></p></div>`;
  $("#bk").onclick = () => go("rally"); rallySegWire("rn", v => n = +v); rallySegWire("rm", v => min = +v);
  const make = async wa => {
    if (busy) return; busy = true; if (!S.mute) ac(); $("#mk").disabled = $("#mq").disabled = true; const bad = t => { busy = false; if (!$("#le")) return; $("#mk").disabled = $("#mq").disabled = false; $("#le").hidden = false; $("#le").textContent = t; };
    try {
      await liveNet(); if (await rallyWeb("1")) return bad(`Races with friends are on the ${APPNAME} website. It opens in a new page.`); const w = duelWords("pairs", kid, 12); if (w.length < 4) return bad("Learn a few words first, then race."); const room = await ArenaNet.create({ game: LIVEGAME, seats: n, title: "Word Rally" }); if (!$("#mk")) return room.leave(true);
      room.link += "&rally=1&g=" + G(); rallyOpen(room); room.send({ t: "rset", g: G(), k: kid ? 1 : 0, w, s: 90, p: rnd(8), n, min, snd: 1 }); if (wa) ArenaChallenge.auto(rallyMsg());
    } catch (e) { bad(rallyWhy(e)); }
  }; $("#mk").onclick = () => make(true); $("#mq").onclick = () => make(false);
}
const rallyMsg = () => ({ url: RL.room.link, text: `Race me in Word Rally on ${APPNAME}! We all drive at the same time, each on our own phone, and the right ${LG[RL.set?.g || G()].en} words make you faster. Tap the link, no sign-up:` });
const rallyHi = () => RL.room.send({ t: "rhi", n: P() ? duelNick() : "", x: RL.me }).catch(() => {});

async function rallyJoin(code) {
  tabs.hidden = true; screen = "rally"; const stale = ++going; let off = false; view.innerHTML = `<div class="wrap stack" style="padding-top:80px;text-align:center"><h1>Joining the race…</h1><button class="btn lt" id="h">Stop</button></div>`; const home = () => { off = true; rallyNote(); liveClear(); go(P() ? "rally" : "start"); }; $("#h").onclick = home; rallyLoad().catch(() => {});
  const no = (h, t) => { rallyNote(); liveClear(); if (off || stale !== going) return; view.innerHTML = `<div class="wrap stack"><h1 style="padding-top:20px">${h}</h1><p>${t}</p><button class="btn" id="cd">Type a code</button><button class="btn lt" id="h">${P() ? "Back" : `Go to ${APPNAME}`}</button></div>`; $("#cd").onclick = () => rallyType(); $("#h").onclick = home; };
  try { await liveNet(); let slow = false; const got = ArenaNet.join({ game: LIVEGAME, code, title: "Word Rally" }), room = await Promise.race([got, new Promise((_, x) => setTimeout(() => { slow = true; x(0); }, 20000))]); got.then(r => slow && r.leave(true), () => {}); if (off || stale !== going) return room.leave(); room.done = true; const b = rallyBack(); if (b?.code !== code) rallyNote({ code }); rallyOpen(room); setTimeout(() => { if (RL?.room === room && !RL.set) { rallyShut(); leave = null; no("This race has finished", "Ask for a new code."); } }, 15000); }
  catch (e) { const w = e?.why; w === "full" ? no("That team is full", "Every seat is taken. Join another team, or share a device.") : w === "no_room" || w === "closed" ? no("No race with that code", "Check the code, or ask for a new one.") : no("Couldn’t join just now", "Check that you’re online, then try again."); }
}
function rallyOpen(room) {
  rallyShut(); const me = RL = { room, set: null, m: 0, st: "wait", hi: {}, sc: {}, pos: {}, race: null, ready: false, t: 0, was: window.ArenaNet.alone, back: rallyBack(), me: newId(), in: false }; leave = rallyQuit; screen = "rally"; ArenaNet.alone = { label: "Drive on your own now", go: () => { rallyShut(); go(P() ? "rally" : "start", P() && { drive: 1 }); } }; addEventListener("pointerdown", rallyTap, true);
  room.listen({
    event(e, replay) { if (RL === me) { rallyEvent(e.d, e.seat, replay); if (!replay && me.ready) rallyDraw(); } },
    players() { if (RL === me && me.ready) rallyDraw(); }, status(s) { if (RL === me && s === "closed") rallyGone(); },
    fast(d, s) { if (RL !== me || !d) return; if (d.R && d.m === me.m && me.set?.tm === undefined) { if (Number.isFinite(d.R.d)) me.pos[s] = { d: +d.R.d, v: +d.R.v || 0, at: Date.now() }; me.race?.heardFrom(s, d.R); } else if (d.B && s === 0 && me.set?.tm !== undefined) rallyTeams(d.B); }
  });
  me.ready = true; me.t = setInterval(rallyTick, 500); rallyHi(); rallyDraw();
}
function rallyShut() { const v = RL; if (!v) return; RL = null; clearInterval(v.t); v.clk?.close(); removeEventListener("pointerdown", rallyTap, true); if (v.race) { v.hop = 1; v.race.leave(); } if (window.ArenaNet) ArenaNet.alone = v.was; rallyNote(); liveClear(); v.room.done = true; v.room.leave(true); }
function rallyQuit() { rallyShut(); }
const rallyOut = () => { rallyShut(); leave = null; go(P() ? "rally" : "start"); };

function rallyEvent(d, seat, replay) {
  const v = RL; if (!d || typeof d !== "object") return; const host = seat === 0;
  if (d.t === "rset" && host) { const s = rallyClean(d); if (!s) return; v.set = s; v.m++; v.st = "wait"; v.sc = {}; v.pos = {}; v.tm = null; v.order = null; v.mine = null; v.shown = ""; v.started = 0; v.none = 0; duelG = s.g; if (v.race) { v.hop = 1; v.race.leave(); v.race = null; v.hop = 0; } if (s.tm !== undefined) v.room.done = true; rallyPrep(); v.setAt = Date.now(); }
  else if (d.t === "rhi") { if (seat === v.room.seat && d.x === v.me) v.in = true; v.hi[seat] = { n: String(d.n || "").replace(/[^\p{L}\p{M}\p{N} '’.-]/gu, "").trim().slice(0, 20) }; if (!replay && v.room.seat === 0 && seat && v.st === "race" && !v.sc[seat] && v.end) { const l = Math.round((v.end - Date.now()) / 1000), p = Object.values(v.pos).map(x => x.d); if (l > 9) v.room.send({ t: "rlate", to: seat, m: v.m, l, d: p.length ? Math.round(p.reduce((a, b) => a + b, 0) / p.length) : 0 }).catch(() => {}); } }
  else if (d.t === "rgo" && host && v.set) { v.st = "race"; v.clk?.close(); v.clk = null; const b = v.back; if (b?.m === v.m) { if (b.end > Date.now() + 9000) { const m = v.m; setTimeout(() => RL === v && v.m === m && !v.sc[v.room.seat] && rallyStart((b.end - Date.now()) / 1000, b.d), 0); } } else if (v.in) rallyStart(v.set.s); }      // v.in: my own hello is already in the list, so this start is happening now. Otherwise I came late, and seat 0 answers my hello with the time left
  else if (d.t === "rlate" && host && !replay && d.to === v.room.seat && d.m === v.m && v.st === "race") rallyStart(Math.min(300, +d.l || 0), Math.max(0, Math.min(2e4, +d.d || 0)));
  else if (d.t === "rsc" && d.m === v.m && v.st === "race") { const n = (x, hi) => Math.max(0, Math.min(hi, Math.floor(+x) || 0)); v.sc[seat] ||= { d: n(d.d, 20000), r: n(d.r, 99), a: n(d.a, 99) }; }
  else if (d.t === "rend" && host && d.m === v.m && Array.isArray(d.o)) v.order = d.o.slice(0, 6).map(x => [Math.max(0, Math.min(5, x?.[0] | 0)), Math.max(0, Math.min(2e4, x?.[1] | 0))]);
  else if (d.t === "rbye" && host) v.bye = 1;
}
function rallyPrep() { const v = RL, g = v.set.g; v.prep = ensure(g).then(async () => { fitCourse(); const w = v.set.w.filter(i => Object.hasOwn(ITEMS, i) && have(i)); if (w.length < 4) throw 0; v.set.w = w; await Promise.all([rallyLoad(), rallyPics([...w, ...U.flatMap(u => u.items.map(i => i[0]))])]); if (LG[g].v && (v.set.tm === undefined || v.set.snd)) new Set(v.set.w.map(id => ITEMS[id].u)).forEach(u => load(g, u).catch(() => {})); }); v.prep.catch(() => {}); v.up = false; const m = v.m; v.prep.then(() => { if (RL === v && v.m === m) { v.up = true; rallyDraw(); } }, () => { if (RL === v) { rallyShut(); leave = null; view.innerHTML = `<div class="wrap stack"><h1 style="padding-top:20px">The race didn’t load</h1><p>Check your connection, then open the link again.</p><button class="btn" id="h">Back</button></div>`; $("#h").onclick = () => go(P() ? "rally" : "start"); } }); }
async function rallyStart(secs, d = 0) {
  const v = RL, m = v.m, me = v.room.seat; if (v.started === m) return; v.started = m; v.end = Date.now() + secs * 1000 + 3000; const t0 = Date.now(); try { await v.prep; } catch (e) { return; } if (RL !== v || v.m !== m) return; secs -= Math.max(0, (Date.now() - t0) / 1000 - .5); if (secs < 8) return rallyDraw();
  const s = v.set, cls = s.tm !== undefined, n = Math.max(2, rallyHere().length), sound = canHear(s.g) && (!cls || !!s.snd); duelG = s.g; view.innerHTML = ""; hush(); let kept = 0;
  const all = s.k ? ["buggy", "rally", "coupe"] : RALLYKART, col = x => x > 9 ? RTEAM[x - 10][1] : RTEAM[x][1], net = { seat: cls ? 10 + s.tm : me, color: RTEAM[cls ? s.tm : me][1], every: cls ? Math.max(1, s.T * .5) : Math.max(.5, n * n / 24), carOf: x => all[x % 3], colorOf: col, nameOf: x => x > 9 ? RTEAM[x - 10][0] : rallyName(x),
    send(x) { v.room.fast({ R: x, m }); if (Number.isFinite(x.d) && Date.now() - kept > 1500) { kept = Date.now(); rallyNote({ code: v.room.code, m, end: v.end, d: x.d }); } }, finish(x) { v.mine = x; if (RL === v) { v.room.send({ t: "rsc", m, d: x.d, r: x.right, a: x.asked, x: x.missed.slice(0, 12) }).catch(() => {}); rallyMarks(x.missed); rallyDraw(); } }, ...(cls ? { team: () => (v.tm || []).map(([d], i) => ({ i, d })).sort((a, b) => b.d - a.d).map((x, k) => ({ n: RTEAM[x.i][0], c: RTEAM[x.i][1], p: k + 1, me: x.i === s.tm })) } : {}) };
  v.race = rallyRace({ net, place: s.p, car: all[net.seat % 3], secs, boosts: 1, paints: 2, nopaint: !!s.np, back: "Leave", hush: cls && !s.snd, seed: s.p + 1, onEnd() { if (RL === v && !v.hop) rallyOut(); } }, s.w, !!s.k, sound); if (d) v.race.set({ dist: d }); window.__rally = v.race; if (v.tm) rallyTeams({ tm: v.tm }); rallyNote({ code: v.room.code, m, end: v.end, d });
}
const rallyMarks = l => { if (!P() || duelG && duelG !== P().g) return; l.forEach(id => { if (met(id)) { const c = rec(id); c.nx = Math.min(c.nx, dayNo() + 1); } }); save(); };
function rallyTeams(b) {      // from the class screen: where the other teams are, or that somebody was hit
  const v = RL, r = v.race; if (Array.isArray(b.tm)) { v.tm = b.tm.slice(0, 6).map(x => [Math.max(0, +x?.[0] || 0), Math.max(0, +x?.[1] || 0)]); if (r) v.tm.forEach(([d, s], i) => { if (i !== v.set.tm) r.heardFrom(10 + i, { d, v: s, x: [-5, 0, 5][(i + Math.floor(d / 400)) % 3] }); }); }
  else if (r && Number.isInteger(b.hit) && b.from >= 0 && b.from < 6) { if (b.hit !== v.set.tm) r.heardFrom(10 + b.from, { hit: 10 + b.hit }); else if (b.to === v.room.seat) r.heardFrom(10 + b.from, { hit: 10 + b.hit }); }
}
function rallyTick() { const v = RL; if (!v?.set) return; if (v.room.seat === 0 && v.st === "wait" && v.set.now && Date.now() - v.setAt > 2500 && !v.sent) rallyGoNow(); if (v.st === "race") rallyDraw(); }
function rallyGoNow() { const v = RL; if (v.sent) return; v.sent = 1; v.room.send({ t: "rgo" }).finally(() => v.sent = 0); }

function rallyDraw() {
  const v = RL; if (!v || !v.set) return; if (v.bye) return rallyGone(1); if (v.st === "race" && v.started === v.m && !v.mine && v.end > Date.now() - 4000) return; if (v.st === "wait") return v.set.tm === undefined ? rallyLobby() : rallyTeamWait(); rallyResult();
}
const rallyDot = c => `<i class="rld" style="background:${c}"></i>`;
function rallyLobby() {
  if (!RL.up) return; const v = RL, r = v.room, host = r.seat === 0, on = rallyHere(), n = on.length, s = v.set, again = s.now, kid = !!s.k, sig = JSON.stringify([v.m, on, v.hi, v.none, !!window.WORDRALLY]); if (sig === v.shown && $("#rlv")) return; v.shown = sig; const y = $("#rlv") ? view.scrollTop : 0; tabs.hidden = true; paint(s.g);
  view.innerHTML = `<div class="wrap stack" id="rlv"><div class="row" style="padding-top:8px"><button class="round" id="bk" aria-label="Leave the race">${ICON.x}</button><h1 class="grow">${again ? "Here we go again" : v.none && n < 2 ? "Nobody has joined yet" : n >= s.n ? "Everyone is here" : "On the grid"}</h1></div>
<div class="sheet stack">${again ? "" : `<div id="lc" class="grp"></div>`}<ul class="rl ll">${on.map(x => `<li>${rallyDot(RTEAM[x][1])}<span class="grow"><b>${esc(rallyName(x))}</b></span><span class="q">Ready</span></li>`).join("")}${again ? "" : Array.from({ length: Math.max(0, s.n - n) }, () => `<li class="q">${rallyDot("transparent")}<span class="grow">Waiting for a driver</span></li>`).join("")}</ul></div>
${host && !again && n < s.n ? `<button class="btn ac-wa" id="wa">${ArenaChallenge.label("Invite on WhatsApp", kid ? "A grown-up sends it" : "The same link works for everyone")}</button>` : ""}${host && !again && n > 1 ? `<button class="btn" id="st">Start now with ${n}</button>` : ""}${host ? "" : `<p style="text-align:center">Keep this page open. It starts by itself.</p>`}
${host && !again && window.WORDRALLY && n < s.n ? `<div class="sheet rlq"><div>${WORDRALLY.qr(r.link)}</div><p>In the same room? Point a phone’s camera at the square, or type <b>${r.code}</b> under Play, Word Rally, Join with a code.</p></div>` : ""}<div class="sheet"><h2>Words on the road</h2><ul class="rl dw">${s.w.map(id => duelRow({ k: kid }, id)).join("")}</ul></div></div>`;
  view.scrollTop = y; $("#bk").onclick = rallyOut; duelHear($(".dw")); if ($("#wa")) $("#wa").onclick = () => ArenaChallenge.whatsapp(rallyMsg()); if ($("#st")) $("#st").onclick = () => { if (!S.mute) ac(); rallyGoNow(); };
  if (!again) { v.clk ||= ArenaLobby.clock(r, { list: true, minutes: s.min, min: s.n, start: () => { v.clk = null; rallyGoNow(); }, nobody: () => { if (rallyHere().length > 1) { v.clk?.close(); v.clk = null; rallyGoNow(); } else { v.none = 1; rallyDraw(); } }, change: k => { if (v.none && k.left > 0) v.none = 0; } }); $("#lc").append(v.clk.el); }
}
function rallyTeamWait() {      // a pupil, waiting for the teacher to start
  const v = RL, s = v.set, t = RTEAM[s.tm], n = rallyHere().filter(x => x > 0).length, sig = "t" + v.m + n; if (sig === v.shown && $("#rlv")) return; v.shown = sig; tabs.hidden = true; paint(s.g);
  view.innerHTML = `<div class="rlt" id="rlv" style="background:${t[1]};color:${t[2] ? "#0B1450" : "#fff"}"><h1>${t[0]} team</h1><p>You’re in. ${n > 1 ? `${n} of you are driving for ${t[0]}.` : "You’re the first one here."}</p><p>Look at the big screen. The race starts by itself.</p><button id="bk">Leave</button></div>`; $("#bk").onclick = rallyOut;
}
const rallyTh = n => n + (["th", "st", "nd", "rd"][n] || "th");
function rallyResult() {
  const v = RL, s = v.set, me = v.room.seat, cls = s.tm !== undefined, host = me === 0, on = rallyHere(), wait = on.filter(x => !v.sc[x]), late = Date.now() > v.end + 7000; let h, b;
  if (cls) { const o = v.order, i = o ? o.findIndex(x => x[0] === s.tm) : -1; h = o ? `<h2>${RTEAM[s.tm][0]} came ${rallyTh(i + 1)}</h2><p>${i ? RTEAM[o[0][0]][0] + " won this one." : "Your team won!"} Look at the big screen.</p>` : `<h2>Over the line</h2><p>Look at the big screen for the result.</p>`; b = `<button class="ry-alt" data-a="out">Leave the class race</button>`; }
  else { const o = Object.keys(v.sc).map(Number).sort((a, c) => v.sc[c].d - v.sc[a].d), done = !wait.length || late, i = o.indexOf(me); h = `<h2>${!done ? "Over the line" : i < 0 ? "The race is over" : o.length < 2 ? "You finished" : i ? `You came ${rallyTh(i + 1)}` : "You win!"}</h2><p>${done ? "" : `Waiting for ${wait.map(x => esc(rallyName(x))).join(", ")}`}</p><ul class="ry-words">${o.map((x, k) => `<li>${rallyDot(RTEAM[x][1])}<b>${done ? k + 1 + ". " : ""}${esc(rallyName(x))}</b><span>${v.sc[x].r} of ${v.sc[x].a} words</span></li>`).join("")}</ul>`; b = (done && host && on.length > 1 ? `<button class="ry-go" data-a="again">Race again</button>` : done ? `<p>${on.includes(0) && !host ? "Stay here if you want another race." : "Everyone else has left."}</p>` : "") + `<button class="ry-alt" data-a="out">Finish</button>`; }
  const mine = v.mine ? `<div class="ry-nums"><div><b>${v.mine.right} of ${v.mine.asked}</b>words right</div><div><b>${v.mine.d.toLocaleString("en-GB")}</b>metres</div></div>${rallyReview(v.mine.missed)}` : "", html = h + (cls ? mine : mine && rallyReview(v.mine.missed)) + b, act = a => { if (a === "out") return rallyOut(); if (a === "again") { const w = [...v.mine?.missed || [], ...duelWords("pairs", !!s.k, 12)]; v.room.send({ t: "rset", ...s, w: [...new Set(w)].slice(0, 14), p: (s.p + 1 + rnd(6)) % 8, now: 1 }).catch(() => {}); } };
  if (html === v.shown) return; v.shown = html; if (v.race) return v.race.H.card(html, act); tabs.hidden = true; view.innerHTML = `<div class="ry-card rlr">${html}</div>`; $(".rlr").onclick = e => { const x = e.target.closest("[data-a]"); if (x) act(x.dataset.a); };
}
function rallyGone(end) { const v = RL; if (!v) return; rallyShut(); leave = null; screen = "rally"; tabs.hidden = true; view.innerHTML = `<div class="wrap stack"><h1 style="padding-top:20px">${end || v.set?.tm !== undefined ? "The class race has ended" : "The race has ended"}</h1><p>${end ? "Thanks for driving." : "The room is closed, or the connection was lost."}</p><button class="btn" id="h">${P() ? "Back" : `See ${APPNAME}`}</button></div>`; $("#h").onclick = () => go(P() ? "rally" : "start"); }

/* ---------- a class: the big screen ----------
   The screen is seat 0 in one room for each team, up to 5 pupils in each, so 30 devices need nothing new on the server. It adds up each team, never shows one pupil's score, and tells the phones where the other teams are. Without devices the teacher asks and taps which teams were right. */
let RC = null; const RALLYQS = 10;
function rallySetup(game) {
  const p = P(); let g = duelG = p?.g || "es", busy = false; const c = { game: game || "rally", kid: !!p?.kid, topic: "", T: 4, s: 90, np: 0, dev: 1, snd: 0 }; tabs.hidden = true; liveNet().catch(() => {}); rallyLoad().catch(() => {});
  const ids = t => rallyPool(t ? UNIT[t].items.map(i => i[0]) : rallyMix(c.kid), c.kid), topics = () => U.filter(u => ids(u.id).length >= 4), yn = (id, v, a, b) => `<div class="seg" id="${id}"><button type="button" data-v="1" aria-pressed="${!!v}">${a}</button><button type="button" data-v="0" aria-pressed="${!v}">${b}</button></div>`;
  const draw = () => {
    const y = view.scrollTop, us = topics(); if (c.topic && !us.some(u => u.id === c.topic)) c.topic = ""; paint(g);
    view.innerHTML = `<div class="wrap stack"><div class="row" style="padding-top:8px"><button class="round" id="bk" aria-label="Back">${ICON.back}</button><h1 class="grow">Class games</h1></div><p>Put this page on the big screen and pick a game.</p><div class="rlg" id="cw" role="group" aria-label="Which game?">${RALLYGAMES.map(([k, n, d]) => `<button type="button" data-v="${k}" aria-pressed="${c.game === k}"><b>${n}</b><span>${d}</span></button>`).join("")}</div>
<div class="sheet stack"><h2>Who is it for?</h2>${yn("ck", c.kid, "Children: pictures", "Older: words")}<h2>Language</h2><button type="button" class="in" id="cg" style="text-align:left">${LG[g].en}</button><h2>Words</h2><label class="f"><select id="ct" aria-label="Words"><option value="">A mix, starting with words you’ve learned here</option>${us.map(u => `<option value="${u.id}" ${u.id === c.topic ? "selected" : ""}>${esc(u.n)}</option>`).join("")}</select></label></div>
${c.game !== "rally" ? "" : `<div class="sheet stack"><h2>How will they answer?</h2>${yn("cd", c.dev, "On devices", "No devices")}<p class="sm q">${c.dev ? "Up to 5 devices in each team, 30 in all. Bigger class? Two pupils share one. No names, no sign-up." : "You ask from the big screen, teams hold up 1, 2 or 3 fingers, and you tap the teams that were right."}</p><h2>Teams</h2>${rallySeg("cT", [2, 3, 4, 5, 6], c.T, x => x)}${c.dev ? `<h2>How long?</h2>${rallySeg("cs", [60, 90, 120, 180], c.s, x => ({ 60: "1 min", 90: "1½", 120: "2", 180: "3" })[x])}<h2>Throwing paint at other teams</h2>${yn("cp", !c.np, "On", "Off")}<h2>Sound on pupils’ devices</h2>${yn("cn", c.snd, "On", "Off")}` : ""}</div>`}
<button class="btn" id="mk">${c.dev && c.game === "rally" ? "Make the team codes" : "Start"}</button><p class="fb no" id="le" role="alert" hidden></p></div>`; view.scrollTop = y;
    $("#bk").onclick = () => go("rally"); $("#cw").onclick = e => { const b = e.target.closest("button"); if (!b) return; c.game = b.dataset.v; draw(); $(`#cw [data-v=${c.game}]`).focus(); }; const on = (id, f, again = 1) => $("#" + id) && rallySegWire(id, v => { f(+v); if (again) draw(); }); on("ck", v => c.kid = !!v); on("cd", v => c.dev = v); on("cT", v => c.T = v, 0); on("cs", v => c.s = v, 0); on("cp", v => c.np = v ? 0 : 1, 0); on("cn", v => c.snd = v, 0); $("#ct").onchange = e => c.topic = e.target.value;
    $("#cg").onclick = () => pickAny("Which language?", g, LESSON, x => { shut(); ensure(x).then(() => { g = duelG = x; fitCourse(); draw(); }, () => toast("That language didn’t load. Check your connection.")); });
    $("#mk").onclick = async () => {
      if (busy) return; busy = true; if (!S.mute) ac(); $("#mk").disabled = true; $("#mk").textContent = "Getting ready…"; const bad = t => { busy = false; if (!$("#le")) return; $("#mk").disabled = false; $("#mk").textContent = "Try again"; $("#le").hidden = false; $("#le").textContent = t; }, me = going; let rooms = [];
      const w = shuffle(ids(c.topic)).slice(0, 14), set = { g, k: c.kid ? 1 : 0, w, s: c.s, p: rnd(8), n: 6, np: c.np, snd: c.snd, T: c.T }; if (w.length < 4) return bad("Pick a topic with more words.");
      try { await Promise.all([rallyLoad(), rallyPics(U.flatMap(u => u.items.map(i => i[0])))]); } catch (e) { return bad("The race didn’t load. Check your connection and try again."); }
      if (c.game !== "rally") { if (me === going) rallyParty(c, w); return; }
      if (c.dev) try { await liveNet(); if (await rallyWeb("class")) return bad(`Class races with devices are on the ${APPNAME} website. It opens in a new page. “No devices” works right here.`); const l = await Promise.allSettled(Array.from({ length: c.T }, () => ArenaNet.create({ game: LIVEGAME, seats: 6, title: "Word Rally" }))); rooms = l.filter(x => x.value).map(x => x.value); if (rooms.length < c.T) throw l.find(x => x.reason).reason; } catch (e) { rooms.forEach(r => r.leave(true)); return bad(rallyWhy(e)); }
      if (me !== going) return rooms.forEach(r => r.leave(true)); rallyBoard(c, set, rooms);
    };
  }; if (has(g)) return draw(); rallyWait("Getting the words…"); ensure(g).then(() => { fitCourse(); draw(); }, () => go(P() ? "rally" : "start"));
}
const rallyMix = kid => P() ? duelWords("pairs", kid, 14) : shuffle(U.slice(0, 5).flatMap(u => u.items.map(i => i[0])));      // a teacher may not have a profile here
/* the three games with no devices: the class answers out loud or with fingers, and the teacher taps */
const RALLYGAMES = [["rally", "Word Rally", "2 to 6 teams race their cars"], ["tug", "Tug of War", "Two halves of the class pull one rope"], ["storm", "Beat the Storm", "The whole class builds one bridge"], ["act", "Act It Out", "One acts, the team shouts the word"]];
function rallyParty(c, ids) {
  const g = G(), Q = rallyAsker(ids, c.kid, canHear()), back = () => { leave = null; go("rally", { cls: 1, game: c.game }); }; view.innerHTML = ""; hush();
  const R = window.__party = WORDRALLY.party(c.game, { host: document.body, kid: c.kid, font: getComputedStyle(document.body).fontFamily, reduced: calm, ac: S.mute ? null : ac, lang: LG[g].en, back: "Finish", tap: rallyTap, words: ids.map(id => ({ id, t: tx(id), m: en(id), s: sayOf(id), ...(c.kid && ITEMS[id].pic ? { draw: rallyDrawer(id) } : {}) })), ask: () => Q.next(), heard(ok, q) { if (!ok) Q.miss(q.id); }, review: rallyReview, ...(canHear() ? { play(id, q, open) { if (open || q.kind !== 2) play(id, false, g); } } : {}), onEnd: back });
  leave = () => { hush(); R.leave(); };
}
async function rallyClassBack(b) {      // the big screen was reloaded: the same rooms, the same codes
  tabs.hidden = true; screen = "rally"; const me = ++going, fail = () => { rallyNote(); go(P() ? "rally" : "start"); }; rallyWait("Bringing the class race back…"); if (!LG[b.set?.g]) return fail(); duelG = b.set.g;
  try { await Promise.all([ensure(b.set.g), liveNet(), rallyLoad()]); fitCourse(); await rallyPics(U.flatMap(u => u.items.map(i => i[0]))); const rooms = await Promise.all(b.codes.map(c => ArenaNet.resume(LIVEGAME, c, { title: "Word Rally" }))); if (me !== going) return rooms.forEach(r => r.leave()); rallyBoard(b.c, b.set, rooms, b); } catch (e) { fail(); }
}
function rallyBoard(c, set, rooms, old) {
  const T = c.T, me = RC = { c, set, rooms, m: 0, st: "wait", end: 0, teams: Array.from({ length: T }, (_, i) => ({ i, d: 0, pos: {}, sc: {}, on: 0 })), miss: {}, q: 0, over: false }; duelG = set.g; view.innerHTML = ""; hush();
  const B = me.B = WORDRALLY.board({ host: document.body, kid: c.kid, font: getComputedStyle(document.body).fontFamily, reduced: calm, ac: S.mute ? null : ac, place: set.p, signs: [], cars: me.teams.map(t => ({ id: "t" + t.i, c: RTEAM[t.i][1], k: RALLYKART[t.i % 3], tag: RTEAM[t.i][0], dark: RTEAM[t.i][2] })) }), box = document.createElement("div"); box.className = "rb" + (c.kid ? " kd" : ""); B.el.append(box); let wake = null; navigator.wakeLock?.request("screen").then(w => me.over ? w.release() : wake = w).catch(() => {});
  const put = h => { if (me.html !== h) { me.html = h; box.innerHTML = h; } }, close = () => { if (me.over) return; me.over = true; if (RC === me) RC = null; clearInterval(me.t); wake?.release().catch(() => {}); rooms.forEach(r => { r.done = true; r.send({ t: "rbye" }).catch(() => {}); setTimeout(() => r.leave(true), 500); }); rallyNote(); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); hush(); B.leave(); };
  leave = close; const out = () => { close(); leave = null; go(P() ? "rally" : "start"); }, note = () => rooms.length && rallyNote({ cls: 1, c, set: me.set, codes: rooms.map(r => r.code), m: me.m, end: me.end, st: me.st }), say = d => rooms.forEach((r, i) => r.send(typeof d === "function" ? d(i) : d).catch(() => {}));
  const tools = `<div class="rb-tools"><button data-a="full" aria-label="Full screen">${'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>'}</button><button data-a="out" aria-label="Close the class race">${ICON.x}</button></div>`;
  const deal = again => { me.m++; me.st = "wait"; me.html = ""; me.end = 0; me.teams.forEach(t => { t.d = t.ok = t.run = 0; t.pos = {}; t.sc = {}; }); B.set([]); B.set(me.teams.map(t => ({ id: "t" + t.i, c: RTEAM[t.i][1], k: RALLYKART[t.i % 3], tag: RTEAM[t.i][0], dark: RTEAM[t.i][2] }))); B.go(false); if (again) { me.set = { ...me.set, p: (me.set.p + 1 + rnd(6)) % 8, w: again }; B.place(me.set.p); } me.miss = {}; if (rooms.length) { say(i => ({ t: "rset", ...me.set, tm: i })); note(); draw(); } else { me.Q = rallyAsker(me.set.w, c.kid, false); me.q = 0; ask(); } };
  /* on devices */
  const here = i => rooms[i].players.filter(p => p.seat > 0 && p.on).map(p => p.seat), total = () => rooms.reduce((n, _, i) => n + here(i).length, 0);
  const order = () => me.teams.slice().sort((a, b) => b.d - a.d);
  function draw() {
    if (me.over || !rooms.length) return;
    if (me.st === "wait") { const n = total(), web = (location.host + location.pathname).replace(/\/(index\.html)?$/, "/") + "?rally"; put(`${tools}<div class="rb-lob"><h1>Scan your team’s square</h1><p>Or open <b>${esc(web)}</b> and type your team’s code</p><div class="rb-codes" style="--n:${T}">${rooms.map((r, i) => `<section style="--c:${RTEAM[i][1]};--k:${RTEAM[i][2] ? "#0B1450" : "#fff"}"><h2>${RTEAM[i][0]}</h2>${WORDRALLY.qr(r.link + "&rally=1&g=" + me.set.g)}<b>${r.code}</b><span>${here(i).length} of 5 in</span></section>`).join("")}</div><button class="ry-go" data-a="go" ${n ? "" : "disabled"}>${n ? `Start with ${n} ${n === 1 ? "driver" : "drivers"}` : "Waiting for the first driver"}</button></div>`); }
    else if (me.st === "race") { const s = Math.max(0, Math.ceil((me.end - Date.now()) / 1000)), l = Math.min(s, me.set.s); put(`${tools}<div class="rb-clock" role="timer">${Math.floor(l / 60)}:${String(l % 60).padStart(2, "0")}</div><ol class="rb-list">${order().map((t, k) => `<li>${rallyDot(RTEAM[t.i][1])}<b>${k + 1}. ${RTEAM[t.i][0]}</b><span>${Math.round(t.d).toLocaleString("en-GB")} m</span></li>`).join("")}</ol>`); }
  }
  function ends() {
    if (me.st === "end") return; me.st = "end"; B.lift(0); const o = order().filter(t => !rooms.length || t.d > 0), res = me.teams.map(t => Object.values(t.sc)).flat(), r = res.reduce((n, x) => n + x.r, 0), a = res.reduce((n, x) => n + x.a, 0), hard = Object.entries(me.miss).sort((x, y) => y[1] - x[1]).map(x => x[0]).slice(0, 6); if (rooms.length) { say({ t: "rend", m: me.m, o: order().map(t => [t.i, Math.round(t.d)]) }); note(); } B.go(false); B.burst();
    put(`${tools}<div class="rb-end"><h1>${o.length ? `${RTEAM[o[0].i][0]} team wins!` : "Nobody drove this time"}</h1><ol class="rb-pod">${o.map((t, k) => { const q = Object.values(t.sc), y = q.reduce((n, x) => n + x.r, 0), z = q.reduce((n, x) => n + x.a, 0); return `<li style="--c:${RTEAM[t.i][1]};--k:${RTEAM[t.i][2] ? "#0B1450" : "#fff"}"><b>${rallyTh(k + 1)}</b><span>${RTEAM[t.i][0]}</span><small>${rooms.length ? `${y} of ${z} words` : `${t.ok || 0} right`}</small></li>`; }).join("")}</ol>${a ? `<p>Together you got <b>${r} of ${a}</b> words right.</p>` : ""}
${hard.length ? `<h2>Say these together</h2><ul class="rb-hard">${hard.map(id => `<li>${canHear() ? `<button data-a="hear" data-v="${id}" aria-label="Hear ${esc(en(id))}">${ICON.play}</button>` : ""}<b>${word(id)}</b><em>${esc(sayOf(id))}</em><span>${esc(en(id))}</span></li>`).join("")}</ul>` : ""}<div class="rb-btns"><button class="ry-go" data-a="again">Race again</button>${hard.length > 1 ? `<button class="ry-alt" data-a="hard">Race again with the missed words</button>` : ""}<button class="ry-alt" data-a="out">Finish</button></div></div>`);
  }
  const tick = () => {
    if (me.over || me.st !== "race" || !rooms.length) return; const now = Date.now();
    me.teams.forEach(t => { const on = here(t.i), l = Object.entries(t.pos).filter(([s]) => t.sc[s] || on.includes(+s)).map(([s, p]) => t.sc[s] ? t.sc[s].d : p.d + p.v * Math.min(4, (now - p.at) / 1000)); if (!l.length) return; const d = l.reduce((a, b) => a + b, 0) / l.length; t.v = Object.values(t.pos).reduce((a, p) => a + p.v, 0) / Object.keys(t.pos).length; t.d = Math.max(t.d, d); B.move("t" + t.i, t.d); });
    if (!(me.n = (me.n || 0) + 1) || me.n % 4 === 0) { const tm = me.teams.map(t => [Math.round(t.d), Math.round(t.v || 0)]); rooms.forEach(r => r.fast({ B: { tm } })); }
    const all = me.teams.flatMap(t => here(t.i).map(s => t.sc[s])); if (now > me.end + 6000 || now > me.end - 8000 && all.length && all.every(Boolean)) { me.teams.forEach(t => { const l = Object.values(t.sc); if (l.length) t.d = l.reduce((n, x) => n + x.d, 0) / l.length; }); return ends(); } draw();
  };
  rooms.forEach((r, i) => { const t = me.teams[i]; r.done = true; r.listen({
    event(e, replay) { const d = e.d; if (!d || me.over || e.seat === 0) { if (d?.t === "rset" && replay && e.seat === 0) t.m = (t.m || 0) + 1; return; }
      if (d.t === "rsc" && d.m === (replay ? old?.m : me.m) && !t.sc[e.seat]) { const n = (x, hi) => Math.max(0, Math.min(hi, Math.floor(+x) || 0)); t.sc[e.seat] = { d: n(d.d, 20000), r: n(d.r, 99), a: n(d.a, 99) }; (Array.isArray(d.x) ? d.x : []).slice(0, 12).forEach(id => { if (typeof id === "string" && Object.hasOwn(ITEMS, id)) me.miss[id] = (me.miss[id] || 0) + 1; }); }
      if (d.t === "rhi" && !replay && me.st === "race" && !t.sc[e.seat]) { const l = Math.round((me.end - Date.now()) / 1000); if (l > 9) r.send({ t: "rlate", to: e.seat, m: me.m, l, d: Math.round(t.d) }).catch(() => {}); } },
    players() { if (me.t) draw(); }, status() {},
    fast(x, s) { if (me.over || !x?.R || x.m !== me.m || !(s > 0)) return; const R = x.R; if (Number.isInteger(R.hit)) { const h = R.hit - 10, l = h >= 0 && h < T && h !== i ? here(h) : []; if (!l.length || me.set.np) return; const to = l[rnd(l.length)]; rooms.forEach(q => q.fast({ B: { hit: h, from: i, to } })); return; } if (Number.isFinite(R.d)) { const p = t.pos[s], up = p && (R.r | 0) > p.r; t.pos[s] = { d: Math.max(0, Math.min(2e4, R.d)), v: Math.max(0, Math.min(160, +R.v || 0)), at: Date.now(), r: R.r | 0 }; if (up) B.move("t" + i, t.d, 1); } }
  }); });
  /* no devices: one question for everybody */
  function ask() {
    if (me.q >= RALLYQS) { B.go(false); return ends(); } B.go(true); me.q++; const q = me.now = me.Q.next(true); me.ok = new Set(); me.open = false; show(); if (canHear() && q.kind !== 2) play(q.id);
  }
  function show() {
    B.lift(.2);
    const q = me.now, pics = c.kid && q.ids.every(x => ITEMS[x].pic); put(`${tools}<div class="rb-clock">${me.q} of ${RALLYQS}</div><div class="rb-ask"><h1>${me.open ? q.say : q.q}</h1><ol class="${me.open ? "open" : ""}">${q.ids.map((x, i) => `<li class="${me.open && i === q.a ? "yes" : ""}"><i>${i + 1}</i>${pics ? pic(x) : ""}<b>${q.kind === 2 ? word(x) : esc(en(x))}</b></li>`).join("")}</ol>
${me.open ? `<p>Which teams were right?</p><div class="rb-who">${me.teams.map(t => `<button data-a="team" data-v="${t.i}" aria-pressed="${me.ok.has(t.i)}" style="--c:${RTEAM[t.i][1]};--k:${RTEAM[t.i][2] ? "#0B1450" : "#fff"}">${RTEAM[t.i][0]}</button>`).join("")}</div>` : `<p>Every team: hold up 1, 2 or 3 fingers.</p>`}<div class="rb-btns">${canHear() ? `<button class="ry-alt" data-a="hear" data-v="${q.id}" ${q.kind === 2 && !me.open ? "disabled" : ""}>Hear it</button>` : ""}<button class="ry-go" data-a="${me.open ? "next" : "show"}">${me.open ? me.q === RALLYQS ? "See who won" : "Next word" : "Show the answer"}</button></div></div>`);
  }
  B.el.addEventListener("click", e => {
    const b = e.target.closest("[data-a]"); if (!b || b.disabled) return; const a = b.dataset.a; rallyTap(); if (a === "out") { if (me.st === "race" && rooms.length && !me.sure) { me.sure = 1; toast("Tap again to stop the race for everyone."); setTimeout(() => me.sure = 0, 4000); return; } return out(); } if (a === "full") return document.fullscreenElement ? document.exitFullscreen() : B.el.requestFullscreen?.().catch(() => {}); if (a === "hear") return play(b.dataset.v);
    if (a === "go") { me.st = "race"; me.end = Date.now() + me.set.s * 1000 + 3500; me.n = 0; say({ t: "rgo" }); B.go(true); B.beep(); note(); return draw(); } if (a === "again") { const fresh = c.topic ? shuffle(me.set.w) : rallyPool(rallyMix(c.kid), c.kid).slice(0, 14); return deal(fresh.length > 3 ? fresh : shuffle(me.set.w)); } if (a === "hard") { const h = Object.keys(me.miss); return deal([...new Set([...h, ...me.set.w])].slice(0, Math.max(5, h.length))); }
    if (a === "show") { me.open = true; show(); if (canHear() && me.now.kind === 2) play(me.now.id); } if (a === "team") { const i = +b.dataset.v; me.ok.has(i) ? me.ok.delete(i) : me.ok.add(i); b.setAttribute("aria-pressed", me.ok.has(i)); me.html = ""; }
    if (a === "next") { const n = me.ok.size; me.teams.forEach(t => { const y = me.ok.has(t.i); t.run = y ? (t.run || 0) + 1 : 0; t.ok = (t.ok || 0) + y; t.d += y ? 100 + Math.min(3, t.run) * 10 : 30; B.move("t" + t.i, t.d, y); }); if (n * 2 < T) { me.miss[me.now.id] = (me.miss[me.now.id] || 0) + 1; me.Q.miss(me.now.id); } if (n) B.beep(880); B.lift(0); const m = me.m; put(`${tools}<div class="rb-clock">${me.q} of ${RALLYQS}</div>`); setTimeout(() => { if (!me.over && me.m === m) ask(); }, n ? 2800 : 900); }
  });
  me.t = setInterval(tick, 500); window.__board = me;
  if (old) { me.m = old.m; me.end = old.end; if (old.st === "race" && old.end > Date.now() - 6000) { me.st = "race"; B.go(true); } else if (old.st !== "wait") return ends(); draw(); } else deal();
}
