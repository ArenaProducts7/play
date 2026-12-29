/* Play live: 2 to 6 people, each on their own phone, the same words at the same moment. The room (arena-net.js, shared by every 360 Arena game) gives everybody one list of events in the same order, and each phone works out the game from that list, so a phone that reloads or joins late catches up. Seat 0, whoever made the room, moves things on. hi also says e: new to this language, w: still in the warm-up. Loaded before app.js.
   The time to join is the shared waiting room (ArenaLobby.clock). Events: set (words and options, seat 0), hi (nickname and character), go (start round i, seat 0), sc (my score for round i), end (seat 0). Sent quickly and not kept: { i, s } how far somebody is. */
let LV = null;
const LIVEGAME = "chamelingo", LIVEGAP = 8, LIVELAST = 40, LIVECAP = 180, LIVEWARM = 90;      // seconds: between rounds, to finish once somebody has, for a whole round, and for the warm-up of somebody new to the language
const liveCode = () => /[#&]room=([A-Za-z0-9]{6,10})/.exec(location.hash)?.[1].toLowerCase() || "";
const liveBack = () => { try { return /^chamelingo:([a-z0-9]{6,10})(?:@.*)?$/.exec(sessionStorage.getItem("arena-net-v1:open") || "")?.[1] || ""; } catch (e) { return ""; } };      // this tab was in a room when the page was reloaded, or closed by the phone while its owner was in WhatsApp
const liveNet = () => window.ArenaNet ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement("script"); s.src = "arena-net.js" + VER; s.onload = () => { ArenaNet.alone = { label: "Play now, then send it", go: liveAlone }; ok(); }; s.onerror = no; document.head.append(s); });
const liveClean = x => { const d = duelUnpack(duelPack({ ...x, o: [0, 0, 0], a: { n: "x" } })); return d && { q: d.q, g: d.g, k: d.k, r: d.r }; };
const liveName = s => s === LV.room.seat ? "You" : esc(LV.hi[s]?.n || LV.room.players[s]?.name || "Player " + (s + 1));
const liveOn = () => LV.room.players.filter(p => p.on || p.seat === LV.room.seat).map(p => p.seat).filter(s => LV.hi[s]);
const liveSum = s => (LV.sc[s] || []).reduce((n, x) => n + (x ? x.s : 0), 0), liveTime = s => (LV.sc[s] || []).reduce((n, x) => n + (x ? x.m : 6e4), 0);
const liveOrder = () => Object.keys(LV.hi).map(Number).filter(s => LV.room.players[s]).sort((a, b) => liveSum(b) - liveSum(a) || liveTime(a) - liveTime(b));

let liveG = "";      // the language of the last live game, for when it can't go ahead
function liveAlone() {      // the friend's phone can't be reached: the same language as a game they answer later. The room has been left already
  const v = LV, g = v?.set?.g || liveG || P()?.g; if (v) { LV = null; clearInterval(v.t); v.clk?.close(); v.stop = null; } leave = null; liveClear();
  if (!P()) return go("duel", { g }); duelG = g; ensure(g).then(() => go("duel", { t: "3" }), () => go("duel"));
}
function liveNew(now) {      // whoever starts it: how many, how long to join, then the invitation
  const p = P(), kid = !!p.kid; let n = 2, min = 5; tabs.hidden = true; view.scrollTop = 0; screen = "duel"; if (canHear() || S.mute) liveNet().catch(() => {});
  if (!(duelWords("pairs", kid, BO3W[+kid] * 2).length === BO3W[+kid] * 2)) return go("duel");
  const seg = (id, l, v, f) => `<div class="seg" id="${id}">${l.map(x => `<button type="button" data-v="${x}" aria-pressed="${x === v}">${f(x)}</button>`).join("")}</div>`;
  view.innerHTML = `<div class="wrap stack"><div class="row" style="padding-top:8px"><button class="round" id="bk" aria-label="Back">${ICON.back}</button><h1 class="grow">${now ? "Your lobby" : "Play live"}</h1></div><p>${now ? "You’ll both be in the same lobby. The game starts when your friend is in." : kid ? "Everyone plays at the same time, each on their own phone or tablet." : `Three quick ${LG[G()].en} games, each on your own phone, all at the same time. The most points wins.`}</p>
<div class="sheet stack" ${now ? "hidden" : ""}><h2>How many are playing?</h2>${seg("ln", [2, 3, 4, 5, 6], n, x => x)}<h2>How long to join?</h2>${seg("lm", [3, 5, 10], min, x => x + " min")}<p class="sm q">It starts by itself as soon as everyone is in.</p></div>
${kid ? `<p style="text-align:center">Ask a grown-up to send it.</p>` : ""}<button class="btn ac-wa" id="mk">${ArenaChallenge.label("Invite on WhatsApp", "One link for everyone")}</button><p class="fb no" id="le" role="alert" hidden></p></div>`;
  $("#bk").onclick = () => go("duel"); $("#ln").onclick = $("#lm").onclick = e => { const b = e.target.closest("[data-v]"); if (!b) return; if (b.parentNode.id === "ln") n = +b.dataset.v; else min = +b.dataset.v; b.parentNode.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); };
  let busy = false; $("#mk").onclick = async () => {
    if (busy) return; busy = true; $("#mk").innerHTML = "Making the room…"; const bad = t => { busy = false; if (!$("#le")) return; $("#mk").innerHTML = ArenaChallenge.label("Invite on WhatsApp", "One link for everyone"); $("#le").hidden = false; $("#le").textContent = t; };
    try {
      await liveNet(); if (await ArenaNet.mode() === "website") { const a = document.createElement("a"); a.href = DUELURL + "?live=1"; a.target = "_blank"; a.rel = "noopener"; document.body.append(a); a.click(); a.remove(); return bad(`Live games are played on the ${APPNAME} website. It opens in a new page.`); }
      const room = await ArenaNet.create({ game: LIVEGAME, seats: n, title: APPNAME }); if (!$("#mk")) return room.leave(true);
      const d = duelNew("3", kid); duelG = liveG = d.g; room.link += "&g=" + d.g; liveOpen(room); room.send({ t: "set", q: d.q, g: d.g, k: d.k, r: d.r.map(x => [x.t, x.w]), n, min }); liveHi(); ArenaChallenge.auto(liveMsg());
    } catch (e) { bad(e?.why === "offline" || !navigator.onLine ? "You need to be online to play live. Check your connection and try again." : "The room couldn’t be made just now. Try again, or send a challenge they can play any time."); }
  }; if (now) $("#mk").click();
}
const liveMsg = () => ({ url: LV.room.link, text: `I challenge you to a live ${LG[LV.set?.g || G()].en} word battle on ${APPNAME}!${LV.room.seats > 2 ? ` Up to ${LV.room.seats} of us can play.` : ""} We all play at the same time, each on our own phone. ${LV.rd < 0 && LV.room.lob ? `You have ${Math.max(1, Math.round((LV.room.lob.end - Date.now()) / 6e4))} minutes to join. ` : ""}Tap the link, no sign-up:` });
const liveHi = () => LV.room.send({ t: "hi", n: duelNick(), a: P().av, ...(LV.room.seat && isNew(LV.set?.g) ? { e: 1, ...(LV.wi >= 0 ? { w: 1 } : {}) } : {}) }).catch(() => {});
const liveWarm = () => liveOn().filter(s => LV.hi[s].w);

async function liveJoin(code) {      // came by the link, or the page was reloaded in the middle
  tabs.hidden = true; screen = "duel"; const stale = ++going, lg = /[#&]g=([\w-]{2,12})/.exec(location.hash)?.[1]; if (LG[lg]?.h) liveG = lg; view.innerHTML = `<div class="wrap stack" style="padding-top:80px;text-align:center"><h1>Joining the game…</h1><p>Finding your friend’s phone.</p><button class="btn lt" id="h">Stop</button></div>`; let off = false; $("#h").onclick = () => { off = true; liveForget(); go(P() ? "duel" : "start"); };
  const no = (h, t) => { liveForget(); if (off || stale !== going) return; view.innerHTML = `<div class="wrap stack"><h1 style="padding-top:20px">${h}</h1><p>${t}</p><button class="btn" id="al">Play now, then send it</button><button class="btn lt" id="h">${P() ? "Back" : `Go to ${APPNAME}`}</button></div>`; $("#al").onclick = liveAlone; $("#h").onclick = () => go(P() ? "duel" : "start"); };
  try { await liveNet(); const room = await ArenaNet.join({ game: LIVEGAME, code, title: APPNAME }); if (off || stale !== going) return room.leave(); liveOpen(room); }
  catch (e) { const w = e?.why; w === "full" ? no("This game is full", "Everyone’s place is taken. Ask your friend to start another one.") : w === "no_room" || w === "closed" ? no("This game has finished", "The room is closed. Ask your friend for a new link.") : no("Couldn’t join just now", "Check that you’re online and that your friend still has the game open, then tap the link again."); }
}
const liveForget = () => { liveClear(); try { sessionStorage.removeItem("arena-net-v1:open"); } catch (e) {} };      // a room that is over, or was given up, is not opened again by a reload
const liveClear = () => { if (liveCode()) try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {} };

function liveOpen(room) {
  liveShut(); const me = LV = { room, set: null, m: 0, rd: -1, over: false, hi: {}, sc: {}, prog: {}, ready: false, play: "", gone: false, t: 0 };
  room.listen({
    event(e, replay) { if (LV !== me) return; liveEvent(e.d, e.seat, replay); if (!replay) liveDraw(); },
    players() { if (LV === me && me.ready) liveDraw(1); }, status(s) { if (LV !== me) return; me.st = s; if (s === "closed" && !me.over) return liveGone(); if (me.ready) liveDraw(1); },
    fast(d, s) { if (LV !== me || !d) return; if (Number.isFinite(d.s)) { me.prog[s] = { i: d.i | 0, s: Math.min(5000, d.s | 0) }; liveStrip(); } }
  });
  me.t = setInterval(liveTick, 500); me.ready = true; if (me.set || me.over) liveDraw(); 
}
function liveShut(v = LV) {      // the goodbye needs a moment to go out
  if (!v) return; if (LV === v) LV = null; clearInterval(v.t); v.clk?.close(); v.stop = null; v.room.done = true; liveClear(); if (!v.room.seat && !v.over && v.st !== "closed") { v.room.send({ t: "end" }).catch(() => {}); setTimeout(() => v.room.leave(true), 400); } else v.room.leave(true);
}
const liveQuit = () => liveShut();

function liveEvent(d, seat) {
  const v = LV; if (!d || typeof d !== "object") return; const host = seat === 0;
  if (d.t === "set" && host) { const s = liveClean({ q: d.q, g: d.g, k: d.k, r: d.r }); if (!s) return; v.set = { ...s, n: Math.max(2, Math.min(6, d.n | 0)), min: [3, 5, 10].includes(d.min) ? d.min : 3, now: !!d.now }; v.goAt = v.setAt = 0; v.m++; v.rd = -1; v.over = false; v.sc = {}; v.prog = {}; v.logged = false; }
  else if (d.t === "hi") v.hi[seat] = { n: String(d.n || "").replace(/[^\p{L}\p{M}\p{N} '’.-]/gu, "").trim().slice(0, 20) || "Player " + (seat + 1), a: AVS.some(a => a[0] === d.a) ? d.a : "@bolt", e: d.e ? 1 : 0, w: d.w ? 1 : 0 };
  else if (d.t === "go" && host && v.set && d.i === v.rd + 1 && v.set.r[d.i]) { v.rd = d.i; v.clk?.close(); v.clk = null; v.prog = {}; v.first = 0; v.began = Date.now(); v.all = 0; }
  else if (d.t === "sc" && v.set && d.m === v.m && d.i === v.rd) { const l = v.sc[seat] ||= []; if (l[d.i]) return; const num = (x, hi) => Math.max(0, Math.min(hi, Math.floor(+x) || 0)), w = v.set.r[d.i].w.length; l[d.i] = { s: num(d.s, 5000), m: num(d.ms, 36e5), b: String(d.b || "").replace(/[^01]/g, "").slice(0, w).padEnd(w, "0") }; v.first ||= Date.now(); }
  else if (d.t === "end" && host) v.over = true;
}
const liveDone = s => !!LV.sc[s]?.[LV.rd];
function liveTick() {
  const v = LV; if (!v || !v.set) return; const host = v.room.seat === 0, on = liveOn(), now = Date.now();
  if (v.stop && v.first && now - v.first > LIVELAST * 1000) v.stop(); else if (v.stop && v.first) { const c = $("#lw"); if (c) c.textContent = `${liveOrder().filter(liveDone).map(liveName).join(", ")} finished. ${Math.max(0, LIVELAST - Math.floor((now - v.first) / 1000))} seconds left`; }
  if (!host) return;
  if (v.rd < 0 && !v.over) {
    const warm = liveWarm().length && now - v.goAt < LIVEWARM * 1000; if (v.goAt && !warm && on.length > 1 && (on.length >= v.room.players.filter(p => p.on).length || now - v.goAt > 6e4) || v.set.now && !document.hidden && on.length > 1 && now - (v.setAt ||= now) > 4000) liveGo(0);      // somebody new may still be choosing their name: a minute for that
  } else if (!v.over && !v.sent) {
    const ready = on.length && on.every(liveDone); if (ready || v.first && now - v.first > (LIVELAST + 8) * 1000 || now - v.began > LIVECAP * 1000) { v.all ||= now; const last = v.rd === v.set.r.length - 1; if (last) { v.sent = 1; v.room.send({ t: "end" }).finally(() => v.sent = 0); } else if (now - v.all > LIVEGAP * 1000) liveGo(v.rd + 1); }
  }
}
function liveGo(i) { const v = LV; if (v.sent) return; v.sent = 1; v.room.send({ t: "go", i }).finally(() => v.sent = 0); }

/* ---------- what is on the screen. soft: only who is here has changed, so a game being played is left alone ---------- */
async function liveDraw(soft) {
  const v = LV; if (!v || !v.set) return; if (soft && v.play) return liveStrip(); duelG = v.set.g;
  if (!has(v.set.g)) { try { await ensure(v.set.g); } catch (e) { if (LV === v) liveGone(); return; } if (LV !== v) return; }
  if (!P()) return liveWho(); if (!v.hi[v.room.seat]) { if (v.said) return; if (v.room.seat && needAsk(v.set.g)) { if ($(".fst")) return; duelAsk(v.set.g, `${liveName(0)} is waiting for you`, () => LV === v && liveDraw()); leave = liveQuit; return; } v.said = 1; if (v.room.seat && v.rd < 0 && !v.set.now && isNew(v.set.g)) v.wi = 0; liveHi(); return; }
  fitCourse(); const key = v.m + "|" + v.rd; if (v.over) { if (v.play) { v.stop = null; v.play = ""; } return liveEnd(); } if (v.rd < 0) return liveLobby(); if (v.play === key) return liveStrip(); if (v.did === key || liveDone(v.room.seat)) return liveGap(); livePlay(key);
}
const liveScreen = h => { leave?.call && leave !== liveQuit && leave(); leave = liveQuit; if (!(LV.wi >= 0)) hush(); screen = "duel"; tabs.hidden = true; paint(G()); view.innerHTML = `<div class="wrap stack">${h}</div>`; };
function liveWho() {      // first time here: name and character, then into the room
  const v = LV, kid0 = v.set.k ? true : null; if ($("#mf")) return; leave = liveQuit; screen = "duel"; tabs.hidden = true; const by = liveName(0); paint(v.set.g);
  view.innerHTML = `<div class="wrap stack me"><h1 style="padding-top:20px">${by} is waiting for you</h1><p>A live ${LG[v.set.g].en} word game, each on your own phone. No sign-up. Say who you are and join.</p><form class="sheet stack" id="mf">${whoFields("", kid0, avSet(!!kid0)[0][0])}${askBtns(v.set.g)}</form></div>`;
  const read = bindWho($("#mf"), k => { trySkin = HOMELOOK(k); paint(v.set.g); return avSet(k)[0][0]; });
  $("#mf").onsubmit = e => { e.preventDefault(); const x = read(); if (!x) return; const p = newPlayer(x.name, v.set.g); Object.assign(p, x); p.skin = HOMELOOK(x.kid); trySkin = null; S.players.push(p); S.cur = S.players.length - 1; setFirst(v.set.g, e.submitter?.value === "1"); if (LV === v) liveDraw(); else go("home"); };
}
const liveSeat = (s, r) => `<li>${face(LV.hi[s].a)}<span class="grow"><b class="${s === LV.room.seat ? "dw1" : ""}">${liveName(s)}</b>${LV.hi[s].e ? `<br><span class="sm q">New to ${lang(LV.set.g).en}</span>` : ""}</span>${r}</li>`;
function liveLobby() {
  const v = LV, r = v.room, host = r.seat === 0, on = liveOn(), n = on.length, kid = P().kid, again = v.set.now, none = host && v.none && n < 2, ids = duelIds(v.set), y = view.scrollTop, big = v.set.n > 2, warm = v.wi >= 0, wait = liveWarm().filter(s => s !== r.seat), keep = $("#lv") && screen === "duel";
  if (!keep) new Set(ids.map(id => ITEMS[id].u)).forEach(u => load(G(), u).catch(() => {}));
  liveScreen(`<div class="row" id="lv" style="padding-top:8px"><button class="round" id="bk" aria-label="Leave the game">${ICON.x}</button><h1 class="grow">${none ? "Nobody has joined yet" : again ? "Here we go again" : n >= v.set.n ? big ? "Everyone is here" : "You’re both in" : big ? "Waiting for players" : "Waiting for your friend"}</h1></div>
${warm ? warmCard(v.set, v.wi) : ""}<div class="sheet stack">${again ? "" : `<div id="lc" class="${big ? "grp" : ""}"></div>${big && !v.goAt ? `<p>It starts when everyone is in. When time is up, it starts with whoever is here.</p>` : ""}`}<ul class="rl ll">${on.map(s => liveSeat(s, `<span class="q">${LV.hi[s].w ? "Warming up" : "Ready"}</span>`)).join("")}${again ? "" : Array.from({ length: Math.max(0, v.set.n - n) }, () => `<li class="q"><span class="face le"></span><span class="grow">Waiting for a player</span></li>`).join("")}</ul></div>
${none ? `<button class="btn lt" id="an">Send a challenge they can play any time</button>` : ""}${host && !again && n < v.set.n ? `<button class="btn ac-wa" id="wa">${ArenaChallenge.label(n > 1 ? "Invite more on WhatsApp" : "Send the invite on WhatsApp", kid ? "A grown-up sends it" : v.set.n > 2 ? "The same link works for everyone" : "Pick your friend, press send")}</button>` : ""}${host && !again && n > 1 && (!v.goAt || wait.length) ? `<button class="btn" id="st">${wait.length ? "Start now" : `Start now with ${n}`}</button>` : ""}${host ? "" : `<p style="text-align:center">Keep this page open. It starts by itself.</p>`}
<div class="sheet"><h2>${kid ? "Words in this game" : "Words you’ll play"}</h2><p class="sm q">${kid ? "Tap to hear them while you wait." : "Look and listen while you wait."}</p><ul class="rl dw">${ids.map(id => duelRow(v.set, id, met(id) || kid ? "" : '<em class="new">New</em>')).join("")}</ul></div>`);
  view.scrollTop = keep ? y : 0; if (!again && !v.goAt && !warm) { v.clk ||= ArenaLobby.clock(r, { list: true, minutes: v.set.min, min: v.set.n, start: () => { v.goAt = Date.now(); v.clk = null; liveDraw(); }, nobody: () => { if (liveOn().length > 1) { v.goAt = Date.now(); v.clk?.close(); v.clk = null; } else v.none = 1; liveDraw(1); }, change: k => { if (v.none && k.left > 0) { v.none = 0; setTimeout(() => LV === v && liveDraw(1), 0); } } }); $("#lc").append(v.clk.el); } else if (!again) $("#lc").innerHTML = `<b role="status">${warm ? "Your friend is waiting. Hear each word, then the game starts." : wait.length ? `${wait.map(liveName).join(", ")} ${wait.length > 1 ? "are" : "is"} new to ${lang().en}, so they’re hearing the words first. It takes about a minute.` : "Starting as soon as everyone has picked a name."}</b>`; duelHear($(".dw")); $("#bk").onclick = () => go("duel"); if ($("#wa")) $("#wa").onclick = () => ArenaChallenge.whatsapp(liveMsg()); if ($("#st")) $("#st").onclick = () => { if (v.clk) v.clk.now(); else liveGo(0); };
  if (warm) { const say = () => play(ids[v.wi]); if (v.wsaid !== v.wi) { v.wsaid = v.wi; say(); } warmWire(v.set, v.wi, k => { v.wi = k; liveDraw(); view.scrollTop = 0; }, () => { v.wi = -1; hush(); liveHi(); liveDraw(); }); } if ($("#an")) $("#an").onclick = () => go("duel", { t: "3" });
}
function livePlay(key) {      // three, two, one, then the round
  const v = LV, i = v.rd, me = v.room.seat, d = { ...v.set, me: "a" }; v.play = key; v.stop = null; let n = 3;
  liveScreen(`<div class="lgo"><p class="q"><b>Round ${i + 1} of ${d.r.length}</b></p><h1>${duelInfo(d, i).n}</h1><p>${duelInfo(d, i).d}</p><b class="lnum" id="cd" aria-live="assertive">3</b></div>`); new Set(d.r[i].w.map(id => ITEMS[id].u)).forEach(u => load(G(), u).catch(() => {}));
  const go1 = () => { if (LV !== v || v.play !== key) return; if (--n > 0) { $("#cd").textContent = n; blip(true); return setTimeout(go1, 900); }
    leave = null; if (d.r[i].t === "listen" && S.mute) setMute(false);
    duelRound(d, i, { easy: !!v.hi[me]?.e, live: { tick: s => { v.prog[me] = { i, s }; v.room.fast({ i, s }); liveStrip(); }, bail: liveQuit, set: f => v.stop = f } }, got => { v.stop = null; if (LV !== v) return; v.play = ""; v.did = key; v.mine = got; v.room.send({ t: "sc", m: v.m, i, s: got.s, ms: got.m, b: got.b }).catch(() => {}); liveGap(); }); liveStrip(); };
  setTimeout(go1, 900);
}
function liveStrip() {      // everybody's score, moving while they play
  const v = LV, o = $("#ls"); if (!v || !o) return; const at = s => liveSum(s) + (liveDone(s) ? 0 : v.prog[s]?.i === v.rd ? v.prog[s].s : 0), on = liveOn();
  o.innerHTML = liveOrder().filter(s => on.includes(s) || v.sc[s]).sort((a, b) => at(b) - at(a)).map(s => `<li class="${s === v.room.seat ? "me" : ""} ${on.includes(s) ? "" : "off"}">${face(v.hi[s].a)}<b>${at(s)}</b><span class="sr">${liveName(s)}</span></li>`).join("");
}
function liveGap() {      // between rounds
  const v = LV, i = v.rd, me = v.room.seat, on = liveOn(), wait = on.filter(s => !(liveDone(s) || s === me)), last = i === v.set.r.length - 1, sum = s => liveSum(s) + (s === me && !liveDone(me) ? v.did === v.m + "|" + i && v.mine?.s || 0 : 0), rd = s => v.sc[s]?.[i]?.s ?? (s === me && v.did === v.m + "|" + i ? v.mine.s : null), o = liveOrder().sort((a, b) => sum(b) - sum(a));
  liveScreen(`<h1 style="padding-top:20px;text-align:center">Round ${i + 1} done</h1><div class="sheet"><ol class="rl ll">${o.map(s => liveSeat(s, `<span class="q">${rd(s) == null ? on.includes(s) ? "Playing…" : "Left" : "+" + rd(s)}</span><b class="lsc">${sum(s)}</b>`)).join("")}</ol></div><p style="text-align:center" role="status"><b>${wait.length ? `Waiting for ${wait.map(liveName).join(", ")}` : last ? "Counting up…" : `Next: ${duelInfo(v.set, i + 1).n}. Get ready.`}</b></p>`);
}
function liveEnd() {
  const v = LV, me = v.room.seat, o = liveOrder().filter(s => v.sc[s]?.some(Boolean)), host = me === 0, kid = P().kid, d = v.set, mine = v.sc[me] || [], tie = o.length > 1 && liveSum(o[0]) === liveSum(o[1]), pos = o.indexOf(me), on = liveOn();
  if (!o.length) return liveGone(); const full = s => d.r.every((_, i) => v.sc[s]?.[i]); v.room.done = true;
  if (!v.logged) { v.logged = true; blip(!pos); if (mine.some(Boolean)) { logIt("duel", "live", liveSum(me), d.k ? 1 : 0); if (o.length === 2 && full(o[0]) && full(o[1])) { const t = o[pos ? 0 : 1]; duelKeep({ c: v.room.code, q: d.q, g: d.g, k: d.k, r: d.r, o: [0, 0, 0], a: { n: duelNick(), ...(v.hi[me].e ? { e: 1 } : {}), r: mine }, b: { n: v.hi[t].n, ...(v.hi[t].e ? { e: 1 } : {}), r: v.sc[t] }, me: "a", kn: 1 }); } save(); } }
  const ids = duelIds(d).filter(id => d.r.some((r, i) => mine[i] && r.w.includes(id))), ok = id => d.r.every((r, i) => { const j = r.w.indexOf(id); return j < 0 || !mine[i] || mine[i].b[j] === "1"; }), W = ["1st", "2nd", "3rd", "4th", "5th", "6th"], left = on.length < 2;
  liveScreen(`<div class="row" style="padding-top:8px"><button class="round" id="bk" aria-label="Close">${ICON.x}</button><h1 class="grow">${tie && pos >= 0 && liveSum(me) === liveSum(o[0]) ? "It’s a draw" : !pos ? "You win!" : `${liveName(o[0])} wins`}</h1></div><div class="sheet"><ol class="rl ll">${o.map((s, i) => liveSeat(s, `<span class="q">${W[i]}</span><b class="lsc">${liveSum(s)}</b>`)).join("")}</ol></div>
${left ? `<p style="text-align:center">Everyone else has left.</p><button class="btn" id="nw">Start a new live game</button>` : host ? `<button class="btn" id="re">Play again with new words</button>` : `<p style="text-align:center" role="status"><b>${on.includes(0) ? `Stay here if you want another game. ${liveName(0)} can start it.` : `${liveName(0)} has left.`}</b></p>`}<button class="btn lt" id="fi">Finish</button>
${ids.length ? `<div class="sheet"><h2>Word by word</h2><p class="sm q">${ids.every(ok) ? "All right first time." : "The ones you missed will come back in your lessons tomorrow."}</p><ul class="rl dw">${ids.map(id => duelRow(d, id, duelMark(ok(id), "You"))).join("")}</ul></div>` : ""}${savedTo()}`);
  view.scrollTop = 0; if ($(".dw")) duelHear($(".dw")); $("#bk").onclick = $("#fi").onclick = () => go("duel"); if ($("#nw")) $("#nw").onclick = () => go("duel", { live: 1 });
  if ($("#re")) $("#re").onclick = () => { $("#re").disabled = true; const x = duelNew("3", d.k); v.setAt = 0; v.room.done = false; v.room.send({ t: "set", q: x.q, g: x.g, k: x.k, r: x.r.map(r => [r.t, r.w]), n: d.n, min: 3, now: 1 }); };
}
function liveGone() {      // the room is shut: whoever made it has left
  const v = LV; if (!v) return; if (v.play) { v.stop = null; v.play = ""; } leave = null; liveShut(v); hush(); tabs.hidden = true; screen = "duel"; view.innerHTML = `<div class="wrap stack"><h1 style="padding-top:20px">The live game has ended</h1><p>The room is closed, or the connection was lost.</p><button class="btn" id="nw">Start a new live game</button><button class="btn lt" id="h">Back</button></div>`; $("#nw").onclick = () => go("duel", { live: 1 }); $("#h").onclick = () => go(P() ? "duel" : "start");
}
