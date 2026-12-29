/* Challenge a friend: play a short round, send it on WhatsApp, and the friend plays the same words. Everything travels inside the link, so there is no server and nobody has to be online together. Loaded before app.js; uses its helpers when called. */
const APPNAME = "Hiyalingo";      // the only place this file names the app
const DUELURL = "https://arenaproducts7.github.io/play/chamelingo/", DUELBOX = "chamelingo-duel-in";
let duelG = null;            // the language of the round being played, when it isn't the one the player is learning
const DUEL = {
  race: { n: "Word race", w: 10, d: "Read it, hear it, pick the meaning. Faster answers score more.", pic: "@bolt" },
  listen: { n: "By ear", w: 10, d: "You only get the sound. Tap what it means.", pic: "@phones" },
  pairs: { n: "Pairs", w: 8, d: "Match every word to its meaning before the clock eats your bonus.", pic: "@pad" },
  build: { n: "Spell it", w: 7, d: "Build each word from loose letters.", pic: "@board" },
};
const DUELKID = { listen: { n: "Hear it, tap it", w: 6, d: "Listen, then tap the picture." }, pairs: { n: "Match the pairs", w: 4, d: "Match each word to its picture." } };
const BO3 = { 0: ["race", "listen", "pairs"], 1: ["listen", "pairs", "listen"] }, BO3W = { 0: 6, 1: 4 };      // best of three: a different game each round, and half the words come back in the next one
const duelInfo = (d, i = 0) => d.k && DUELKID[d.r[i].t] || DUEL[d.r[i].t], duelName = d => d.r.length > 1 ? "Best of 3" : duelInfo(d).n;
/* A challenge: { c: who plays whom, q: this game, g: language, k: 1 for children, o: [a won, b won, drawn], r: rounds [{ t: game, w: word ids }], a and b: { n: name, r: [{ s: score, m: time, b: right or not }] } }. On this device also me: "a" or "b", kn: the friend already knows the result. */

/* ---------- the link ---------- */
const duelPack = o => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
function duelUnpack(s) {      // anyone can write a link, so every field is checked
  try {
    const x = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0))));
    const num = (v, hi) => Math.max(0, Math.min(hi, Math.floor(+v) || 0)), nick = v => String(v || "").replace(/[^\p{L}\p{M}\p{N} '’.-]/gu, "").trim().slice(0, 20) || "Your friend", id = v => String(v || "").replace(/\W/g, "").slice(0, 12);
    const old = x.t && x.w, rs = (old ? [[x.t, x.w]] : Array.isArray(x.r) ? x.r : []).slice(0, 3).map(r => ({ t: r?.[0], w: [...new Set(Array.isArray(r?.[1]) ? r[1] : [])].filter(i => typeof i === "string" && Object.hasOwn(ITEMS, i)).slice(0, 12) }));
    if (!LG[x.g]?.h || !rs.length || rs.some(r => !Object.hasOwn(DUEL, r.t) || x.k && !DUELKID[r.t] || r.w.length < 3)) return null;
    const side = v => { if (!v) return null; const l = old ? [[v.s, v.m, v.b]] : Array.isArray(v.r) ? v.r : []; return { n: nick(v.n), ...(v.e ? { e: 1 } : {}), r: l.length === rs.length ? l.map((z, i) => ({ s: num(z?.[0], 5000), m: num(z?.[1], 36e5), b: String(z?.[2] || "").replace(/[^01]/g, "").slice(0, 12).padEnd(rs[i].w.length, "0") })) : [] }; };
    if (!x.a) return null; return { c: id(x.c), q: num(x.q, 2 ** 31), g: x.g, k: x.k ? 1 : 0, r: rs, o: [0, 1, 2].map(i => num(x.o?.[i], 999)), a: side(x.a), b: side(x.b), f: x.f === "a" || x.f === "b" ? x.f : x.b ? "b" : "a" };
  } catch (e) { return null; }
}
const duelSide = v => v && { n: v.n, ...(v.e ? { e: 1 } : {}), ...(v.r.length ? { r: v.r.map(z => [z.s, z.m, z.b]) } : {}) };
const duelLink = d => DUELURL + "#duel=" + duelPack({ c: d.c, q: d.q, g: d.g, k: d.k, o: d.o, r: d.r.map(x => [x.t, x.w]), a: duelSide(d.a), b: duelSide(d.b) || undefined, f: d.me });
function duelArrive() {      // a tapped link. It stays in the address until it is saved here, so closing the page too soon loses nothing
  const m = /#duel=([\w-]+)/.exec(location.hash); if (m) { try { localStorage.setItem(DUELBOX, m[1]); if (localStorage.getItem(DUELBOX) === m[1]) history.replaceState(null, "", location.pathname + location.search); } catch (e) { return duelUnpack(m[1]) || { bad: 1 }; } }
  let s = null; try { s = localStorage.getItem(DUELBOX); } catch (e) {} if (!s) return null; const d = duelUnpack(s); if (!d) duelClear(); return d || (m ? { bad: 1 } : null);
}
const duelClear = () => { try { localStorage.removeItem(DUELBOX); } catch (e) {} };

/* ---------- the round: both players get the same words, choices and order ---------- */
function seeded(n, f) { const old = Math.random; let a = n >>> 0; Math.random = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; try { return f(); } finally { Math.random = old; } }
function duelWords(t, kid, count) {      // about six in ten already met, those due first; the rest are new, from the next topics on the path
  const n = count || (kid ? DUELKID : DUEL)[t].w, ok = id => have(id) && (kid || t === "pairs" ? !isPhrase(id) : true) && (!kid || ITEMS[id].pic) && (t !== "build" || !isPhrase(id) && writeKind(id) === "spell" && graph(tx(id)).length < 13);
  const out = [], seen = new Set(), pics = new Set(), add = (ids, max) => { for (const id of ids) { if (out.length >= max) break; const e = en(id).toLowerCase(), x = tx(id).toLowerCase(), p = ITEMS[id].pic; if (!ok(id) || out.includes(id) || seen.has(e) || seen.has(x) || p && pics.has(p)) continue; seen.add(e); seen.add(x); p && pics.add(p); out.push(id); } };
  const old = [...new Set([...due(), ...shuffle(metAll())])], fresh = [...new Set([...myUnits(), ...U])].flatMap(u => u.items.map(i => i[0])).filter(id => !met(id));
  add(old, Math.ceil(n * .6)); add(fresh, n); add(old, n); return shuffle(out);
}
function duelChoices(id, n) {      // no use of what this player has met, so it comes out the same on both phones
  const ph = isPhrase(id), from = shuffle(UNIT[ITEMS[id].u].items.map(i => i[0])).concat(shuffle(U.flatMap(u => u.items.map(i => i[0])))), like = from.filter(o => have(o) && isPhrase(o) === ph).concat(LG[G()].w ? from.filter(o => have(o) && isPhrase(o) !== ph) : []);
  const out = [id], seen = new Set([en(id).toLowerCase(), tx(id).toLowerCase()]), pics = new Set([ITEMS[id].pic]);
  for (const o of like) { if (out.length >= n) break; const e = en(o).toLowerCase(), x = tx(o).toLowerCase(), p = ITEMS[o].pic; if (seen.has(e) || seen.has(x) || p && pics.has(p) || !p && ITEMS[id].pic && !ph) continue; seen.add(e); seen.add(x); pics.add(p); out.push(o); }
  return shuffle(out);
}

/* ---------- who has played whom ---------- */
const duelNorm = d => d.r ? d : { ...d, r: [{ t: d.t, w: d.w }], a: d.a && { n: d.a.n, r: [d.a] }, b: d.b && { n: d.b.n, r: [d.b] }, kn: d.b ? 1 : 0 };      // kept by the first version
const duelList = () => (P().du ||= []).map(duelNorm);
const same = (x, d) => x.c === d.c && x.q === d.q, duelKeep = d => { d.u ||= newId(); const l = duelList().filter(x => x.u ? x.u !== d.u : !same(x, d)); l.unshift({ ...d, at: Date.now() }); P().du = l.slice(0, 30); save(); };
function duelFind(d) {      // the same challenge can go to a whole group: each friend who answers gets their own result
  const all = duelList().filter(x => same(x, d)); if (!all.length) return null; const s = other(all[0].me), v = played(d, s) && d[s], hit = v ? all.find(x => played(x, s) && x[s].n === v.n && total(x[s]) === total(v)) || all.find(x => !played(x, s)) : all[0];
  return hit || { ...all[0], u: newId(), [s]: null, o: d.o, kn: 0 };
}
const duelNick = () => { const p = P(); return p.kid ? AVS.find(a => a[0] === p.av)?.[1] || "Player" : (p.dn || (p.name === "Me" ? "" : p.name) || "Player").slice(0, 20); };      // a child is only ever called by their character
const played = (d, s) => !!d[s] && d[s].r.length === d.r.length, other = s => s === "a" ? "b" : "a", total = v => v ? v.r.reduce((n, x) => n + x.s, 0) : 0;
const rounds = (d, x, y) => d.r.reduce((n, _, i) => n + (x?.r[i] && y?.r[i] && x.r[i].s > y.r[i].s ? 1 : 0), 0);      // rounds x won
const duelBeat = (d, x, y) => Math.sign(d.r.length > 1 && rounds(d, x, y) - rounds(d, y, x) || total(x) - total(y));      // rounds first, then points
const duelTally = d => { const w = duelBeat(d, d.a, d.b); return [d.o[0] + (w > 0), d.o[1] + (w < 0), d.o[2] + !w]; };
const duelPts = (d, s) => d.k ? `${s} star${s === 1 ? "" : "s"}` : `${s} points`;
const duelScore = (d, x, y) => d.r.length > 1 && x?.r.length && y?.r.length ? rounds(d, x, y) : total(x);
const duelRow = (d, id, marks) => `<li>${d.k ? pic(id) : ""}<span class="grow"><b>${word(id)}</b><span class="sm q">${d.k ? "" : esc(sayOf(id)) + "<br>"}${esc(en(id))}</span></span>${marks || ""}${canHear() ? `<button class="round" data-hr="${id}" aria-label="Hear ${esc(en(id))}">${ICON.play}</button>` : ""}</li>`;
const duelHear = o => o.addEventListener("click", e => { const b = e.target.closest("[data-hr]"); if (b) play(b.dataset.hr); });
const duelMark = (ok, who) => `<i class="dm ${ok ? "y" : "n"}" role="img" aria-label="${who}: ${ok ? "right" : "missed"}">${ok ? ICON.ok : ICON.x}</i>`;
const duelIds = d => [...new Set(d.r.flatMap(r => r.w))], duelGot = (d, v, id) => v.r.every((x, i) => { const j = d.r[i].w.indexOf(id); return j < 0 || x.b[j] === "1"; });
const duelBoard = (l, r, win) => `<div class="sheet dvs"><span class="${win > 0 ? "win" : ""}"><b>${l[0]}</b><strong>${l[1]}</strong>${l[2] ? `<small>${l[2]}</small>` : ""}</span><i>vs</i><span class="${win < 0 ? "win" : ""}"><b>${r[0]}</b><strong>${r[1]}</strong>${r[2] ? `<small>${r[2]}</small>` : ""}</span></div>`;
function duelMsg(d) {      // the words that go with the link. No names: it already comes from the sender's own WhatsApp
  const l = lang(d.g).en, me = d[d.me], th = d[other(d.me)], mine = played(d, d.me), theirs = played(d, other(d.me)), w = mine && theirs && duelBeat(d, me, th), what = d.r.length > 1 ? `best of 3 in ${l} on ${APPNAME}, three quick word games` : `${l} word game on ${APPNAME}`;
  return { url: duelLink(d), text: mine && theirs ? `Our ${l} challenge on ${APPNAME}: ${duelScore(d, me, th)} to ${duelScore(d, th, me)}${w > 0 ? ", I win" : w < 0 ? ", you win" : ", a draw"}. Tap to see every word and play again:` : mine && d.me === "b" ? `I’ve played your ${l} challenge on ${APPNAME} and got ${duelPts(d, total(me))}. Your turn! Tap the link:` : `I challenge you to a ${what}.${mine ? ` I got ${duelPts(d, total(me))}. Can you beat me?` : ""} Tap the link to play, no sign-up:` };
}

/* ---------- the first time with a language ----------
   Whoever is challenged is asked once for each language. "First time" gives a warm-up (hear every word first), two choices instead of four and more time to answer. The words are the same for both, and both are told. It ends by itself once they have met 30 words. */
const isNew = g => P()?.fl?.[g] === 1 && metAll(g).length < 30, needAsk = g => P() && P().fl?.[g] == null && metAll(g).length < 5;
const setFirst = (g, yes) => { (P().fl ||= {})[g] = yes ? 1 : 0; save(); };
const askBtns = g => `<div class="stack fst" role="group" aria-labelledby="fq"><h2 id="fq">Is this your first time speaking ${LG[g].en}?</h2><button class="btn" value="1">Yes, first time<small>Hear the words first, and get an easier game</small></button><button class="btn lt" value="0">No, I know some</button></div>`;
const whoPick = () => S.players.length < 2 ? "" : `<label class="f">Who’s playing?<select id="wp">${S.players.map((p, i) => `<option value="${i}" ${i === S.cur ? "selected" : ""}>${esc(p.name)}</option>`).join("")}</select></label>`;
const newNote = l => l.length ? `<p class="sm" style="text-align:center">${l.join(" and ")} ${l.length > 1 || l[0] === "You" ? "are" : "is"} new to ${lang().en}: two choices and more time.</p>` : "";
function duelAsk(g, top, done, who) {      // one question, one tap
  screen = "duel"; tabs.hidden = true; paint(g); view.scrollTop = 0; view.innerHTML = `<div class="wrap stack" style="padding-top:20px"><h1>${top}</h1>${who ? whoPick() : ""}<div class="sheet">${askBtns(g)}</div></div>`;
  $(".fst").onclick = e => { const b = e.target.closest("button"); if (!b) return; setFirst(g, b.value === "1"); done(); }; if ($("#wp")) $("#wp").onchange = e => { S.cur = +e.target.value; save(); music(); who(); };
}
const warmCard = (d, i) => { const ids = duelIds(d), id = ids[i]; return `<div class="sheet warm"><p class="q"><b>Warm-up: ${i + 1} of ${ids.length}</b></p><div class="word">${pic(id)}<div class="tt ${tx(id).length > 14 ? "long" : ""}">${word(id)}</div>${sayLine(id)}<div>${esc(en(id))}</div></div><div class="row"><button class="btn lt" id="wh">Hear it again</button><button class="btn" id="wn">${i + 1 < ids.length ? "Next" : "I’m ready"}</button></div><button class="txt" id="wx">Skip the warm-up</button></div>`; };
const warmWire = (d, i, step, end) => { const ids = duelIds(d); $("#wh").onclick = () => play(ids[i]); $("#wn").onclick = () => i + 1 < ids.length ? step(i + 1) : end(); $("#wx").onclick = end; };
function duelWarm(d, end, i = 0) {
  leave?.(); leave = null; screen = "duel"; tabs.hidden = true; view.scrollTop = 0; view.innerHTML = `<div class="wrap stack" style="padding-top:12px">${warmCard(d, i)}</div>`; play(duelIds(d)[i]); warmWire(d, i, k => duelWarm(d, end, k), () => { hush(); end(); });
}

/* ---------- screens ---------- */
function duel(a = {}) {
  if (a.bad) { tabs.hidden = true; view.innerHTML = `<div class="wrap stack"><h1 style="padding-top:20px">That challenge link is broken</h1><p>Part of it may be missing. Ask your friend to send it again.</p><button class="btn" id="h">Go to ${APPNAME}</button></div>`; $("#h").onclick = () => go(P() ? "home" : "start"); return; }
  if (a.live && P()) return liveNew(a.now); if (!P()) return duelJoin(a.d, a.g); if (a.d) return duelIntro(a.d); if (a.t) return duelStart(duelNew(a.t, a.from ? a.from.k : P().kid, a.from), { duo: a.duo }); duelHub();
}
function duelJoin(d, g0) {      // never opened the app before: name and character, then straight to the game
  let g = d ? d.g : g0 || "es"; const kid0 = d && d.k ? true : null, by = d && (d.f === "b" && d.b || d.a); view.innerHTML = `<div class="wrap stack me"><h1 style="padding-top:20px">${d ? esc(by.n) + " challenged you" : "Challenge a friend"}</h1><p>${d ? `${LG[d.g].en}, ${duelName(d)}. No sign-up. Say who you are and play.` : "Say who you are, pick a language, then send the challenge on WhatsApp."}</p><form class="sheet stack" id="mf">${whoFields("", kid0, avSet(!!kid0)[0][0])}${d ? "" : `<div><b>Language to play in</b><button type="button" class="in" id="dl" style="width:100%;text-align:left;margin-top:6px"></button></div>`}${d ? askBtns(d.g) : `<button class="btn" id="ok">Next</button>`}</form></div>`;
  const read = bindWho($("#mf"), k => { trySkin = HOMELOOK(k); paint(g); return avSet(k)[0][0]; }), show = () => { if ($("#dl")) $("#dl").textContent = LG[g].en; }; show();
  if ($("#dl")) $("#dl").onclick = () => pickAny("Which language?", g, LESSON, x => { shut(); g = x; show(); });
  $("#mf").onsubmit = e => { e.preventDefault(); const x = read(); if (!x) return; const p = newPlayer(x.name, g); Object.assign(p, x); p.skin = HOMELOOK(x.kid); trySkin = null; S.players.push(p); S.cur = S.players.length - 1; if (d) setFirst(d.g, e.submitter?.value === "1"); save(); go("duel", d && { d }); };
}
function duelHub() {
  const p = P(), kid = !!p.kid, l = duelList(), fin = l.filter(d => played(d, "a") && played(d, "b")), won = fin.filter(d => duelBeat(d, d[d.me], d[other(d.me)]) > 0).length, wait = duelArrive(), by = wait && !wait.bad && (wait.f === "b" && wait.b || wait.a);
  const can = (t, n) => (t !== "listen" || canHear() || S.mute) && duelWords(t, kid).length >= n, gs = Object.entries(kid ? DUELKID : DUEL).filter(([t]) => can(t, kid ? 3 : 5)), three = (canHear() || S.mute) && duelWords("pairs", kid, BO3W[+kid] * 2).length === BO3W[+kid] * 2;
  tabs.hidden = false; view.innerHTML = `<div class="wrap stack"><h1 style="padding-top:12px">${kid ? "Play a friend" : "Challenge a friend"}</h1>
${by ? `<button class="btn" id="wt">${esc(by.n)} is waiting for you</button>` : ""}
${rallyCard("rly", "Word Rally", kid ? "Race through the right picture" : "A 3D race on your own, with friends or as a class")}<button class="btn lt" id="rlclass">Class games<small>Four team games for one big screen</small></button>
${three ? `<div class="sheet stack dbig" id="big"><div class="row">${picOf("@crown")}<div class="grow"><h2>Best of 3</h2><p>${kid ? "Three little games. Win two and you win!" : `Three quick ${LG[G()].en} games, six words each. Win two rounds and you win.`}</p></div></div>${PUBLIC ? `<button class="btn ac-wa" id="now">${ArenaChallenge.label(kid ? "Play a friend now" : "Challenge a friend now", kid ? "A grown-up sends it on WhatsApp" : "One tap on your link and you’re both in the same lobby")}</button><button class="btn lt" id="b3">Send a game for later<small>${kid ? "A grown-up sends it" : "They play whenever they like"}</small></button><button class="btn lt" id="lvb">Play with a group<small>${kid ? "Up to 6, each on their own phone" : "Up to 6 people, each on their own phone"}</small></button>` : `<button class="btn" id="lvb">${kid ? "Play live" : "Play live now"}<small>${kid ? "Everyone on their own phone" : "2 to 6 people, each on their own phone"}</small></button><button class="btn ac-wa" id="b3">${ArenaChallenge.label(kid ? "Send a game to a friend" : "Challenge on WhatsApp", kid ? "A grown-up sends it on WhatsApp" : "They play whenever they like")}</button>`}<button class="btn lt" id="b2">${kid ? "Play together here" : "Two players, one phone"}</button></div>` : ""}
<h2>${kid ? "Or one little game" : "Or one quick game"}</h2><div class="dgs">${gs.map(([t, x]) => `<button class="card dg" data-t="${t}">${picOf(DUEL[t].pic)}<span><b>${x.n}</b><span class="q">${x.d}</span></span></button>`).join("")}</div>
<h2>On your own</h2><button class="card dg" id="wpd" style="width:100%">${padPic}<span><b>Writing pad</b><span class="q">${kid ? "Write words with your finger" : "Write with your finger or a pen, upright or sideways"}</span></span></button><button class="card dg" id="ctc" style="width:100%">${picOf(DATA.fly)}<span><b>Tongue Catch</b><span class="q">${p.best ? `Your best is ${p.best}. Beat it in 60 seconds` : "Hear it, catch it. 60 seconds"}</span></span></button>
${l.length ? `<div class="sheet"><div class="row sp"><h2>Your challenges</h2>${fin.length ? `<b>${won} won of ${fin.length}</b>` : ""}</div><ul class="rl">${l.slice(0, kid ? 5 : 12).map((d, i) => { const me = d[d.me], th = d[other(d.me)], mine = played(d, d.me), w = mine && played(d, other(d.me)) ? duelBeat(d, me, th) : null, x = duelScore(d, me, th), y = duelScore(d, th, me); return `<li><span class="grow"><b>${th ? esc(th.n) : "Waiting for your friend"}</b><br><span class="sm q">${LG[d.g].en}, ${duelName(d)}</span></span><button class="pill" data-i="${i}" style="background:var(--soft)">${w == null ? mine ? "Send again" : "Your turn" : w > 0 ? `Won ${x} to ${y}` : w < 0 ? `Lost ${x} to ${y}` : `Drew ${x} all`}</button></li>`; }).join("")}</ul></div>` : ""}
<button class="btn lt" id="inv">${kid ? "Share this app" : `Share ${APPNAME} with a friend`}</button></div>`;
  $("#rly").onclick = () => go("rally"); $("#rlclass").onclick = () => go("rally", { cls: 1 }); if (by) $("#wt").onclick = () => { duelG = wait.g; go("duel", { d: wait }); }; $("#ctc").onclick = () => go("game"); $("#wpd").onclick = () => go("pad"); $("#inv").onclick = () => ArenaChallenge.share({ text: `Learn 253 languages with me on ${APPNAME}, then challenge me:`, url: DUELURL + "?challenge=1" }).then(r => r === "copied" && toast("Copied. Paste it in any chat"));
  if (three) { if ($("#now")) $("#now").onclick = () => go("duel", { live: 1, now: 1 }); $("#lvb").onclick = () => go("duel", { live: 1 }); $("#b3").onclick = () => go("duel", { t: "3" }); $("#b2").onclick = () => go("duel", { t: "3", duo: 1 }); }
  $(".dgs").onclick = e => { const b = e.target.closest("[data-t]"); if (b) go("duel", { t: b.dataset.t }); };
  if ($(".rl")) $(".rl").onclick = e => { const b = e.target.closest("[data-i]"); if (!b) return; const d = l[b.dataset.i]; duelG = d.g; ensure(d.g).then(() => played(d, d.me) ? duelResult(d) : duelStart(d)); };
}
function duelNew(t, kid, from) {
  kid = kid ? 1 : 0; let r; if (t === "3") { const n = BO3W[kid], h = n / 2, ws = duelWords("pairs", kid, n * 2); r = BO3[kid].map((x, i) => ({ t: x, w: ws.slice(i * h, i * h + n) })); } else r = [{ t, w: duelWords(t, kid) }];
  return { c: from?.c || newId().replace(/\W/g, "").slice(0, 8), q: 1 + rnd(2 ** 31 - 9), g: G(), k: kid, r, o: from?.o || [0, 0, 0], a: { n: duelNick(), r: [] }, b: from?.n ? { n: from.n, r: [] } : null, me: "a" };
}
function duelStart(d, o = {}) {      // the words are shown first: new ones are met here, then tested
  const kid = d.k, ids = duelIds(d), fresh = ids.filter(id => !met(id)), th = o.guest ? d[d.me] : d[other(d.me)], vs = o.guest || !o.duo && played(d, other(d.me)), far = !o.duo && !o.guest, first = far && !vs && d.me === "a", many = d.r.length > 1, easy = far && isNew(d.g); tabs.hidden = true; view.scrollTop = 0; [...new Set(ids.map(id => ITEMS[id].u))].forEach(u => load(G(), u).catch(() => {}));
  view.innerHTML = `<div class="wrap stack"><div class="row" style="padding-top:8px"><button class="round" id="bk" aria-label="Leave">${ICON.x}</button><h1 class="grow">${duelName(d)}</h1></div>${o.top || ""}${vs ? duelBoard([esc(th.n), total(th)], [o.guest ? "Player 2" : "You", "?"], 0) : ""}
${many ? `<ol class="drs">${d.r.map((_, i) => `<li><i>${i + 1}</i>${duelInfo(d, i).n}</li>`).join("")}</ol>` : vs ? "" : `<p>${duelInfo(d).d}</p>`}${o.duo ? `<p>${kid ? "Take turns. Pass the phone after each go." : "Take turns on the same words. Pass the phone after each go."}</p>` : ""}
${easy ? `<button class="btn" id="wu">Hear the words first<small>${ids.length} words, about a minute</small></button>` : ""}<button class="btn ${easy ? "lt" : ""}" id="st">${o.duo ? "Player 1, start" : easy ? "Go straight in" : "Start"}</button>${first ? `<button class="btn ac-wa" id="wa">${ArenaChallenge.label(kid ? "Send it now" : "Send it now, play my turn after", kid ? "A grown-up sends it on WhatsApp" : "")}</button>` : ""}${d.r.some(r => r.t === "listen") && S.mute ? `<p class="fb no">Your sound is off. Start turns it on for this game.</p>` : ""}
<div class="sheet"><h2>${kid ? "Words in this game" : "Words you’ll play"}</h2><p class="sm q">${kid ? "Tap to hear them first." : fresh.length ? `${fresh.length} ${fresh.length === 1 ? "is" : "are"} new to you. Look and listen first, then start.` : "You’ve met all of these. Listen again, or go straight in."}</p><ul class="rl dw">${ids.map(id => duelRow(d, id, fresh.includes(id) && !kid ? '<em class="new">New</em>' : "")).join("")}</ul></div></div>`;
  duelHear($(".dw")); $("#bk").onclick = () => go("duel"); const begin = () => { if (d.r.some(r => r.t === "listen") && S.mute) setMute(false); duelRun(d, o); }; $("#st").onclick = begin;
  if (easy) $("#wu").onclick = () => duelWarm(d, begin);
  if (first) $("#wa").onclick = () => { duelKeep(d); ArenaChallenge.whatsapp(duelMsg(d)); $("#st").textContent = "Now play my turn"; toast("Pick your friend in WhatsApp and press send. Then play your turn here."); };
}
function duelIntro(d) {
  duelG = d.g; const old = duelFind(d); let x = old || { ...d, me: other(d.f) };
  if (old) { const s = other(old.me); if (played(d, s) && !played(old, s)) { x = { ...old, [s]: d[s], o: d.o }; if (played(x, old.me)) { x.o = played(d, old.me) ? d.o : duelTally(x); x.kn = played(d, old.me) ? 1 : 0; } duelKeep(x); } }
  else if (played(d, "a") && played(d, "b")) { x.u = newId(); x.kn = 1; duelKeep(x); }
  if (!x[x.me]) x[x.me] = { n: duelNick(), r: [] }; if (x.me === "b" && !played(x, "b") && needAsk(d.g)) return duelAsk(d.g, `${esc(x[other(x.me)].n)} challenged you`, () => go("duel", { d }), !old && (() => go("duel", { d })));
  if (played(x, x.me)) { duelClear(); return duelResult(x); }
  const th = x[other(x.me)], many = S.players.length > 1 && !old, vs = played(x, other(x.me));
  duelStart(x, { top: `<h2>${vs ? `${esc(th.n)} got ${duelPts(x, total(th))} in ${LG[x.g].en}. Can you beat that?` : `${esc(th.n)} challenged you in ${LG[x.g].en}. You go first.`}</h2>${vs && th.e ? newNote([esc(th.n)]) : ""}${many ? whoPick() : ""}` });
  if (many) $("#wp").onchange = e => { S.cur = +e.target.value; save(); music(); go("duel", { d }); };
}

/* Plays the rounds in order. One player: every round, against the friend's scores if they are here. Two on one phone: they take each round in turn, and it stops once somebody has two. */
function duelRun(d, o) {
  const x = { ...d, a: { ...(d.a || {}), r: d.a?.r.slice() || [] }, b: d.b && { ...d.b, r: d.b.r.slice() } }, me = d.me, th = other(me), three = d.r.length > 1; if (o.guest) x[th] = { n: "Player 2", r: [] }; if (o.duo) { x[me].r = []; x[th] = { n: "Player 2", r: [] }; }
  const mine = o.guest ? th : me, foe = other(mine), name = s => o.duo ? s === me ? "Player 1" : "Player 2" : s === mine ? "You" : esc(x[s]?.n || ""); const easy = !o.duo && !o.guest && isNew(d.g); if (!o.duo) x[mine] = { n: o.guest ? "Player 2" : x[mine]?.n || duelNick(), ...(easy ? { e: 1 } : {}), r: [] };
  const turns = o.duo ? d.r.flatMap((_, i) => [[me, i], [th, i]]) : d.r.map((_, i) => [mine, i]); let k = 0;
  const next = () => { const [s, i] = turns[k]; duelRound(d, i, { easy, quiet: o.guest || s === th && o.duo, who: o.duo ? name(s) : "" }, got => { x[s].r.push(got); k++; const l = x[mine], f = x[foe]; if (o.duo && s === th && three && Math.max(rounds(x, x.a, x.b), rounds(x, x.b, x.a)) > 1) k = turns.length; k >= turns.length ? done() : gap(s, i, l, f); }); };
  function gap(s, i, l, f) {      // between rounds: who took it, what's next
    const p = o.duo ? x[me] : l, q = o.duo ? x[th] : f, u = p.r[i], v = q?.r[i], w = u && v && Math.sign(u.s - v.s), ln = o.duo ? "Player 1" : "You", rn = o.duo ? "Player 2" : f ? esc(f.n) : "", [ns, ni] = turns[k], pass = o.duo && ns !== s; screen = "duel"; blip(!v || w >= 0);
    view.innerHTML = `<div class="wrap stack dgap"><h1 style="padding-top:20px">${!v ? o.duo ? "Player 2, your go" : `Round ${i + 1} done` : w ? `Round ${i + 1} to ${w > 0 ? ln === "You" ? "you" : ln : rn}` : `Round ${i + 1} is a draw`}</h1>${rn ? duelBoard([ln, u.s, ""], [rn, v ? v.s : "?", ""], w || 0) : `<p class="dtot">${duelPts(d, u.s)}</p>`}${v && three ? `<p style="text-align:center"><b>Rounds: ${rounds(x, p, q)} to ${rounds(x, q, p)}</b></p>` : ""}<button class="btn" id="nx">${pass ? `${name(ns)}: ready` : `Round ${ni + 1}: ${duelInfo(d, ni).n}`}</button>${pass ? `<p style="text-align:center">Pass the phone to ${name(ns)}.</p>` : `<p style="text-align:center">${duelInfo(d, ni).d}</p>`}<button class="txt" id="qt">Stop playing</button></div>`;
    tabs.hidden = true; view.scrollTop = 0; $("#nx").onclick = next; $("#qt").onclick = () => go("duel");
  }
  function done() {
    if (o.duo || o.guest) { logIt("duel", d.r[0].t, total(x[me]), d.k ? 1 : 0); save(); return duelResult(x, { guest: 1, duo: o.duo }); }
    if (played(x, foe)) { x.o = duelTally(x); x.kn = 0; } duelClear(); logIt("duel", three ? "3" : d.r[0].t, total(x[mine]), d.k ? 1 : 0); duelKeep(x); duelResult(x);
  }
  next();
}
function duelRound(d, ri, o, cb) {
  const { t, w: ids } = d.r[ri], kid = d.k, seed = d.q + ri, n = ids.length, bits = Array(n).fill(0), t0 = Date.now(); let i = 0, score = 0, run = 0, ms = 0, over = false, asked = 0, dead = false;
  const plan = seeded(seed, () => ids.map((id, j) => ({ id, flip: t === "race" && !kid && j % 3 === 2, os: t === "build" ? null : duelChoices(id, 4), pc: t === "build" ? pieces(id, "spell") : null }))), span = o.easy ? 14 : 8;
  if (o.easy) for (const q of plan) {      // taken away after the shuffle, so everything else stays the same as on the friend's phone
    if (q.os) { const w = q.os.find(x => x !== q.id); q.os = q.os.filter(x => x === q.id || x === w); }
    if (q.pc) { const need = q.pc.parts.slice(); q.pc = { ...q.pc, tiles: q.pc.tiles.filter(x => { const k = need.indexOf(x); return k >= 0 && need.splice(k, 1); }) }; }
  }
  leave?.(); leave = null; hush(); screen = "duel"; tabs.hidden = true; view.scrollTop = 0; view.innerHTML = `<div class="les duel"><div class="row"><button class="round" id="quit" aria-label="Leave the game">${ICON.x}</button><div class="bar"><i style="width:0"></i></div>${spk()}<b id="sc" class="dsc" aria-live="polite">0</b></div>${kid ? "" : `<div class="dfuse" aria-hidden="true"><i></i></div>`}${o.who ? `<p class="dwho">${o.who}</p>` : ""}${o.live ? `<ol class="lst" id="ls" aria-label="Scores"></ol><p class="dwho lw" id="lw" role="status"></p>` : ""}<div class="mid" id="mid"></div></div>`;
  const mid = $("#mid"), bar = $(".bar i"), fuse = $(".dfuse i"); $("#quit").onclick = () => go("duel");
  leave = fin => { dead = true; today().s += Math.min(300, (Date.now() - t0) / 1000); save(); if (o.live && fin !== 1) o.live.bail(); }; o.live?.set(() => end());
  const light = () => { asked = Date.now(); if (fuse) { fuse.style.transition = "none"; fuse.style.transform = "scaleX(1)"; fuse.offsetWidth; fuse.style.transition = `transform ${span}s linear`; fuse.style.transform = "scaleX(0)"; } };
  const mark = (j, ok) => {      // 100 a word, up to 50 more for speed, 20 more from the third right in a row. Children just get a star
    const took = Math.min(6e4, Date.now() - asked); ms += took; bits[j] = ok ? 1 : 0; run = ok ? run + 1 : 0; const got = !ok ? 0 : kid ? 1 : 100 + Math.round(50 * Math.max(0, 1 - took / 1000 / span)) + (run > 2 ? 20 : 0); score += got; $("#sc").textContent = score; o.live?.tick(score); blip(ok);
    if (fuse) { fuse.style.transition = "none"; } if (got && !kid) { const f = document.createElement("b"); f.className = "dgain"; f.textContent = "+" + got + (run > 2 ? ", " + run + " in a row" : ""); mid.append(f); setTimeout(() => f.remove(), 900); }
    if (!o.quiet) { const id = ids[j]; count(ok); evidence(id, ok); settle(id, !ok); rec(id).k |= t === "listen" ? 1 : t === "build" ? 8 : 2; }
  };
  const on = () => { if (dead) return; i++; bar.style.width = i / n * 100 + "%"; i >= n ? end() : ask(); };
  const wait = t => new Promise(r => setTimeout(r, t));
  function ask() {
    const q = plan[i], id = q.id; let slip = false, shut1 = false;
    if (t === "build") return spell(q);
    const pics = kid || t === "listen" && q.os.every(x => ITEMS[x].pic), ear = t === "listen";
    mid.innerHTML = `${ear ? `<button class="dear" id="hr" aria-label="Hear it again">${ICON.play}<span>${kid ? "Hear it again" : "Play it again"}</span></button>` : q.flip ? `<div class="word dq"><b>${esc(en(id))}</b><span class="q">How do you say it in ${lang().en}?</span></div>` : `<button class="word dq" id="hr"><b>${word(id)}</b><span class="say">${esc(sayOf(id))}</span></button>`}<div class="ops ${pics || q.os.every(x => !isPhrase(x)) ? "" : "one"}">${q.os.map(x => `<button class="op" data-o="${x}" aria-label="${esc(q.flip ? tx(x) : en(x))}">${pics ? pic(x) : q.flip ? `<span>${word(x)}<small class="say">${esc(sayOf(x))}</small></span>` : esc(en(x))}</button>`).join("")}</div>`;
    if ($("#hr")) $("#hr").onclick = () => play(id); light(); if (!q.flip) play(id);
    $(".ops").onclick = async e => {
      const b = e.target.closest(".op"); if (!b || b.disabled || shut1 || dead) return; const ok = b.dataset.o === id;
      if (kid && !ok) { slip = true; b.classList.add("bad"); b.disabled = true; blip(false); return play(id); }      // a child keeps trying until it's right
      shut1 = true; mark(i, ok && !slip); b.classList.add(ok ? "good" : "bad"); if (!ok) $(`[data-o="${CSS.escape(id)}"]`, mid).classList.add("good"); if (!ok || q.flip) play(id); await wait(ok ? 650 : 1900); on();
    };
  }
  function spell(q) {
    const id = q.id, s = q.pc, put = []; mid.innerHTML = `<div class="word dq">${ITEMS[id].pic ? pic(id) : ""}<b>${esc(en(id))}</b><span class="q">Spell it in ${lang().en}</span><button class="round" id="hs" aria-label="Hear it">${ICON.play}</button></div>${spellNote(id)}<div class="slot dslot" id="sl" ${attr()} aria-live="polite"></div><div class="tiles" id="ti" ${attr()}>${s.tiles.map((t, j) => `<button class="tile" data-j="${j}">${esc(t)}</button>`).join("")}</div><div class="row"><button class="btn lt" id="un">Undo</button><button class="btn" id="ck" disabled>Check</button></div>`;
    const draw = () => { $("#sl").innerHTML = `<span>${esc(s.pre + put.map(j => s.tiles[j]).join(s.join))}</span>${blanks(s.parts.length - put.length)}`; [...$("#ti").children].forEach(b => b.disabled = put.includes(+b.dataset.j)); $("#ck").disabled = !put.length; }; draw(); light(); let gone = false; $("#hs").onclick = () => play(id); if (!canHear()) $("#hs").hidden = true; else play(id);
    $("#ti").onclick = e => { const b = e.target.closest(".tile"); if (b && !b.disabled && !gone) { put.push(+b.dataset.j); draw(); } }; $("#un").onclick = () => { if (!gone) { put.pop(); draw(); } };
    $("#ck").onclick = async () => { if (gone) return; gone = true; const ok = norm(put.map(j => s.tiles[j]).join("")) === norm(s.parts.join("")); mark(i, ok); $("#sl").classList.add(ok ? "good" : "bad"); if (!ok) $("#sl").insertAdjacentHTML("afterend", `<p class="fb no">It’s <b>${word(id)}</b></p>`); $("#ck").disabled = true; play(id); await wait(ok ? 1000 : 2400); on(); };
  }
  function pairs() {
    const [l, r] = seeded(seed, () => [shuffle(ids), shuffle(ids)]), slips = new Set(); let a = null, left = n;
    mid.innerHTML = `<div class="dpairs ${kid ? "kid" : ""}"><div>${l.map(id => `<button class="op" data-l="${id}" aria-pressed="false">${word(id)}</button>`).join("")}</div><div>${r.map(id => `<button class="op" data-r="${id}" aria-pressed="false" aria-label="${esc(en(id))}">${kid ? pic(id) : esc(en(id))}</button>`).join("")}</div></div>`; light();
    mid.onclick = e => {
      const b = e.target.closest(".op"); if (!b || b.disabled || dead) return; if (b.dataset.l) play(b.dataset.l); if (!a || !a.dataset.l === !b.dataset.l) { a?.setAttribute("aria-pressed", "false"); a = b; b.setAttribute("aria-pressed", "true"); return; }
      const x = a.dataset.l || b.dataset.l, y = a.dataset.r || b.dataset.r, p = a; p.setAttribute("aria-pressed", "false"); a = null;
      if (x !== y) { slips.add(x); run = 0; blip(false); [p, b].forEach(z => { z.classList.add("bad"); setTimeout(() => z.classList.remove("bad"), 450); }); return; }
      mark(ids.indexOf(x), !slips.has(x)); [p, b].forEach(z => { z.classList.add("good"); z.disabled = true; }); left--; bar.style.width = (n - left) / n * 100 + "%"; if (left) light(); else setTimeout(() => dead || end(), 900);
    };
  }
  function end() { if (over) return; over = true; leave(1); leave = null; hush(); cb({ s: score, m: ms, b: bits.join("") }); }
  t === "pairs" ? pairs() : ask();
}

function duelResult(d, o = {}) {      // d.me says which side this player is
  const me = d[d.me], th = played(d, other(d.me)) || o.guest ? d[other(d.me)] : null, foe = d[other(d.me)], w = th && duelBeat(d, me, th), kid = P().kid, ids = duelIds(d).filter(id => d.r.some((r, i) => me.r[i] && r.w.includes(id))), many = d.r.length > 1, miss = ids.filter(id => !duelGot(d, me, id)), tally = d.me === "a" ? d.o : [d.o[1], d.o[0], d.o[2]], games = tally[0] + tally[1] + tally[2], send = !o.guest && !(th && d.kn), right = v => v.r.reduce((n, x) => n + x.b.split("1").length - 1, 0), of = d.r.reduce((n, r, i) => n + (me.r[i] ? r.w.length : 0), 0);
  screen = "duel"; paint(G()); tabs.hidden = true; view.scrollTop = 0; blip(!th || w >= 0); const who = o.duo ? ["Player 1", "Player 2"] : ["You", th ? esc(th.n) : foe ? esc(foe.n) : "Your friend"];
  const sub = v => many && th ? duelPts(d, total(v)) : `${right(v)} of ${of} right`;
  view.innerHTML = `<div class="wrap stack"><div class="row" style="padding-top:8px"><button class="round" id="bk" aria-label="Close">${ICON.x}</button><h1 class="grow">${!th ? kid ? `You got ${duelPts(d, total(me))}` : "Now send it" : w > 0 ? o.duo ? "Player 1 wins" : "You win" : w < 0 ? `${who[1]} wins${o.guest ? "" : " this one"}` : "It’s a draw"}</h1></div>
${duelBoard([who[0], duelScore(d, me, th), sub(me)], [who[1], th ? duelScore(d, th, me) : "?", th ? sub(th) : "same words"], w || 0)}${o.guest ? "" : newNote([me.e && "You", th?.e && esc(th.n)].filter(Boolean))}${th && !o.guest && games > 1 ? `<p style="text-align:center"><b>Between you: ${tally[0]} to ${tally[1]}${tally[2] ? `, ${tally[2]} drawn` : ""}</b></p>` : ""}
<div class="stack" id="act">${send && kid ? `<p style="text-align:center">Ask a grown-up to send it.</p>` : ""}${send ? `<button class="btn ac-wa" id="wa">${ArenaChallenge.label(th ? "Send the result on WhatsApp" : d.me === "b" ? "Send your score on WhatsApp" : "Challenge on WhatsApp", th ? "They see the score and can play again" : d.me === "b" ? "Then it’s their turn" : "Pick a friend or a group, press send")}</button>` : ""}
${th && !o.guest ? `<button class="btn ${send ? "lt" : ""}" id="re">Play ${esc(th.n)} again with new words</button>` : ""}${!foe ? `<button class="btn lt" id="ps">${kid ? "Play here, take turns" : "Pass this phone to a friend"}</button>` : ""}${o.guest ? `<button class="btn" id="nw">Play again</button>` : ""}
${send ? `<div class="row" style="justify-content:center;flex-wrap:wrap"><button class="txt" id="sh">Send another way</button><button class="txt" id="cp">Copy the link</button></div><p class="sm q" style="text-align:center">Your friend sees you as <b id="nn">${esc(me.n)}</b>${kid ? "" : ` <button class="txt" id="cn">Change</button>`}</p>` : ""}</div>
${(() => { const all = o.guest ? [] : duelList().filter(x => same(x, d) && played(x, "a") && played(x, "b")); return all.length < 2 ? "" : `<div class="sheet"><h2>Everyone who played these words</h2><ol class="rl">${[{ n: "You", t: total(me), y: 1 }, ...all.map(x => ({ n: x[other(x.me)].n, t: total(x[other(x.me)]) }))].sort((x, y) => y.t - x.t).map((x, i) => `<li><b class="${x.y ? "dw1" : ""}">${i + 1}</b><span class="grow ${x.y ? "dw1" : ""}"><b>${esc(x.n)}</b></span><b>${x.t}</b></li>`).join("")}</ol></div>`; })()}${many ? `<div class="sheet"><h2>Round by round</h2><ul class="rl">${d.r.map((_, i) => me.r[i] ? `<li><span class="grow"><b>${duelInfo(d, i).n}</b></span><b class="${th && me.r[i].s > th.r[i].s ? "dw1" : ""}">${me.r[i].s}</b>${th ? `<span class="q">to</span><b class="${th.r[i].s > me.r[i].s ? "dw1" : ""}">${th.r[i].s}</b>` : ""}</li>` : "").join("")}</ul></div>` : ""}
<div class="sheet"><h2>Word by word</h2><p class="sm q">${miss.length ? `The ${miss.length === 1 ? "one" : miss.length} ${o.duo ? "Player 1" : "you"} missed will come back in ${o.duo ? "their" : "your"} lessons tomorrow.` : "All right first time."}</p><ul class="rl dw">${ids.map(id => duelRow(d, id, duelMark(duelGot(d, me, id), who[0]) + (th ? duelMark(duelGot({ ...d, r: d.r.slice(0, th.r.length) }, th, id), who[1]) : ""))).join("")}</ul></div>${o.guest || d.g === P().g ? "" : `<button class="btn lt" id="kl">Keep learning ${lang().en}<small>It’s in your languages now</small></button>`}${o.guest ? "" : savedTo()}</div>`; if ($("#kl")) $("#kl").onclick = () => toLang(d.g);
  duelHear($(".dw")); $("#bk").onclick = () => go("duel"); const kind = many ? "3" : d.r[0].t;
  if ($("#wa")) { $("#wa").onclick = () => ArenaChallenge.whatsapp(duelMsg(d)); $("#sh").onclick = () => ArenaChallenge.share(duelMsg(d)); $("#cp").onclick = () => ArenaChallenge.copy(duelMsg(d)).then(r => r === "copied" && toast("Copied. Paste it in any chat")); }
  if ($("#cn")) $("#cn").onclick = () => { const v = sheet(head("What should your friend see?") + `<form class="stack" id="nf"><input class="in" id="ni" maxlength="20" autocomplete="off" aria-label="Name in the challenge" value="${esc(me.n)}"><button class="btn">Save</button></form>`); $("#nf", v).onsubmit = e => { e.preventDefault(); const n = $("#ni", v).value.trim().replace(/\s+/g, " "); if (!n || /@|\d{5}|www\.|https?:/i.test(n)) return toast("Use a first name or nickname, without contact details"); P().dn = me.n = n; duelKeep(d); shut(); $("#nn").textContent = n; }; };
  if ($("#re")) $("#re").onclick = () => { duelG = d.g; go("duel", { t: kind, from: { c: d.c, k: d.k, o: tally, n: th.n } }); };
  if ($("#ps")) $("#ps").onclick = () => duelStart({ ...d, me: "a" }, { guest: 1 }); if ($("#nw")) $("#nw").onclick = () => go("duel", { t: kind, duo: o.duo });
}
