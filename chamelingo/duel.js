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
const duelInfo = d => d.k && DUELKID[d.t] || DUEL[d.t];

/* ---------- the link ---------- */
const duelPack = o => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
function duelUnpack(s) {      // anyone can write a link, so every field is checked
  try {
    const x = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0))));
    const num = (v, hi) => Math.max(0, Math.min(hi, Math.floor(+v) || 0)), nick = v => String(v || "").replace(/[^\p{L}\p{M}\p{N} '’.-]/gu, "").trim().slice(0, 20) || "Your friend", id = v => String(v || "").replace(/\W/g, "").slice(0, 12);
    if (!LG[x.g]?.h || !DUEL[x.t] || x.k && !DUELKID[x.t]) return null;
    const w = [...new Set(Array.isArray(x.w) ? x.w : [])].filter(i => typeof i === "string" && Object.hasOwn(ITEMS, i)).slice(0, 12); if (w.length < 3) return null;
    const side = v => v && { n: nick(v.n), s: num(v.s, 5000), m: num(v.m, 36e5), b: String(v.b || "").replace(/[^01]/g, "").slice(0, 12).padEnd(w.length, "0") };
    if (!x.a) return null; return { c: id(x.c), q: num(x.q, 2 ** 31), g: x.g, t: x.t, k: x.k ? 1 : 0, w, o: [0, 1, 2].map(i => num(x.o?.[i], 999)), a: side(x.a), b: side(x.b) };
  } catch (e) { return null; }
}
const duelLink = d => DUELURL + "#duel=" + duelPack(d);
function duelArrive() {      // a tapped link. It stays in the address until it is saved here, so closing the page too soon loses nothing
  const m = /#duel=([\w-]+)/.exec(location.hash); if (m) { try { localStorage.setItem(DUELBOX, m[1]); if (localStorage.getItem(DUELBOX) === m[1]) history.replaceState(null, "", location.pathname + location.search); } catch (e) { return duelUnpack(m[1]) || { bad: 1 }; } }
  let s = null; try { s = localStorage.getItem(DUELBOX); } catch (e) {} if (!s) return null; const d = duelUnpack(s); if (!d) duelClear(); return d || (m ? { bad: 1 } : null);
}
const duelClear = () => { try { localStorage.removeItem(DUELBOX); } catch (e) {} };

/* ---------- the round: both players get the same words, choices and order ---------- */
function seeded(n, f) { const old = Math.random; let a = n >>> 0; Math.random = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; try { return f(); } finally { Math.random = old; } }
function duelWords(t, kid) {      // about six in ten already met, those due first; the rest are new, from the next topics on the path
  const n = (kid ? DUELKID : DUEL)[t].w, ok = id => have(id) && (kid || t === "pairs" ? !isPhrase(id) : true) && (!kid || ITEMS[id].pic) && (t !== "build" || !isPhrase(id) && writeKind(id) === "spell" && graph(tx(id)).length < 13);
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
const duelList = () => P().du ||= [];
const duelKeep = d => { const l = duelList().filter(x => !(x.c === d.c && x.q === d.q)); l.unshift({ ...d, at: Date.now() }); P().du = l.slice(0, 30); save(); };
const duelFind = d => duelList().find(x => x.c === d.c && x.q === d.q);
const duelNick = () => { const p = P(); return p.kid ? AVS.find(a => a[0] === p.av)?.[1] || "Player" : (p.dn || (p.name === "Me" ? "" : p.name) || "Player").slice(0, 20); };      // a child is only ever called by their character
const duelBeat = (x, y) => x.s === y.s ? 0 : x.s > y.s ? 1 : -1;
const duelPts = (d, s) => d.k ? `${s} star${s === 1 ? "" : "s"}` : `${s} points`;
const duelRow = (d, id, marks) => `<li>${d.k ? pic(id) : ""}<span class="grow"><b>${word(id)}</b><span class="sm q">${d.k ? "" : esc(sayOf(id)) + "<br>"}${esc(en(id))}</span></span>${marks || ""}${canHear() ? `<button class="round" data-hr="${id}" aria-label="Hear ${esc(en(id))}">${ICON.play}</button>` : ""}</li>`;
const duelHear = o => o.addEventListener("click", e => { const b = e.target.closest("[data-hr]"); if (b) play(b.dataset.hr); });
const duelMark = (ok, who) => `<i class="dm ${ok ? "y" : "n"}" role="img" aria-label="${who}: ${ok ? "right" : "missed"}">${ok ? ICON.ok : ICON.x}</i>`;

/* ---------- screens ---------- */
function duel(a = {}) {
  if (a.bad) { view.innerHTML = `<div class="wrap stack"><h1 style="padding-top:20px">That challenge link is broken</h1><p>Part of it may be missing. Ask your friend to send it again.</p><button class="btn" id="h">Go to ${APPNAME}</button></div>`; $("#h").onclick = () => go(P() ? "home" : "start"); return; }
  if (!P()) return duelJoin(a.d); if (a.d) return duelIntro(a.d); if (a.t) return duelReady(a); duelHub();
}
function duelJoin(d) {      // a friend who has never opened the app: name and character, then straight to the game
  const kid0 = d.k ? true : null; view.innerHTML = `<div class="wrap stack me"><h1 style="padding-top:20px">${esc(d.b ? d.b.n : d.a.n)} ${d.b ? "played your challenge" : "challenged you"}</h1><p>${LG[d.g].en}, ${duelInfo(d).n}. No sign-up. Say who you are and play.</p><form class="sheet stack" id="mf">${whoFields("", kid0, avSet(!!kid0)[0][0])}<button class="btn" id="ok">Play</button></form></div>`;
  const read = bindWho($("#mf"), k => { trySkin = HOMELOOK(k); paint(d.g); return avSet(k)[0][0]; });
  $("#mf").onsubmit = e => { e.preventDefault(); const x = read(); if (!x) return; const p = newPlayer(x.name, d.g); Object.assign(p, x); p.skin = HOMELOOK(x.kid); trySkin = null; S.players.push(p); S.cur = S.players.length - 1; save(); go("duel", { d }); };
}
function duelHub() {
  const p = P(), kid = !!p.kid, l = duelList(), fin = l.filter(d => d.b), won = fin.filter(d => duelBeat(d.me === "b" ? d.b : d.a, d.me === "b" ? d.a : d.b) > 0).length, wait = duelArrive();
  const gs = Object.entries(kid ? DUELKID : DUEL).filter(([t]) => (t !== "listen" || canHear() || S.mute) && duelWords(t, kid).length >= (kid ? 3 : 5));
  view.innerHTML = `<div class="wrap stack"><div class="row" style="padding-top:8px"><button class="round" id="bk" aria-label="Back">${ICON.x}</button><h1 class="grow">${kid ? "Play a friend" : "Challenge a friend"}</h1></div>
${wait && !wait.bad ? `<button class="btn" id="wt">${esc(wait.b ? wait.b.n : wait.a.n)} is waiting for you</button>` : ""}<p>${kid ? "Play first. Then your friend tries to beat you." : `Play a quick ${LG[G()].en} round, then send it. Your friend gets the same words.`}</p>
<div class="dgs">${gs.map(([t, x]) => `<button class="card dg" data-t="${t}">${picOf(DUEL[t].pic)}<span><b>${x.n}</b><span class="q">${x.d}</span></span></button>`).join("")}</div>
${l.length ? `<div class="sheet"><div class="row sp"><h2>Your challenges</h2>${fin.length ? `<b>${won} won of ${fin.length}</b>` : ""}</div><ul class="rl">${l.slice(0, kid ? 5 : 12).map((d, i) => { const me = d.me === "b" ? d.b : d.a, th = d.me === "b" ? d.a : d.b, w = th && duelBeat(me, th); return `<li><span class="grow"><b>${th ? esc(th.n) : "Waiting for your friend"}</b><br><span class="sm q">${LG[d.g].en}, ${duelInfo(d).n}</span></span><button class="pill" data-i="${i}" style="background:var(--soft)">${th ? w > 0 ? `Won ${me.s} to ${th.s}` : w < 0 ? `Lost ${me.s} to ${th.s}` : `Drew ${me.s} all` : "Send again"}</button></li>`; }).join("")}</ul></div>` : ""}</div>`;
  $("#bk").onclick = () => go("home"); if ($("#wt")) $("#wt").onclick = () => { duelG = wait.g; go("duel", { d: wait }); };
  $(".dgs").onclick = e => { const b = e.target.closest("[data-t]"); if (b) go("duel", { t: b.dataset.t }); };
  if ($(".rl")) $(".rl").onclick = e => { const b = e.target.closest("[data-i]"); if (!b) return; const d = l[b.dataset.i]; duelG = d.g; ensure(d.g).then(() => duelResult(d)); };
}
const duelNew = (t, kid, from) => ({ c: from?.c || newId().replace(/\W/g, "").slice(0, 8), q: 1 + rnd(2 ** 31 - 2), g: G(), t, k: kid ? 1 : 0, w: duelWords(t, kid), o: from?.o || [0, 0, 0], ...(from ? { vs: from.vs } : {}) });
function duelReady(a) { const kid = a.from ? !!a.from.k : !!P().kid, d = duelNew(a.t, kid, a.from); duelStart(d, {}); }
function duelStart(d, o) {      // the words are shown first: new ones are met here, then tested
  const x = duelInfo(d), kid = d.k, fresh = d.w.filter(id => !met(id)); [...new Set(d.w.map(id => ITEMS[id].u))].forEach(u => load(G(), u).catch(() => {}));
  view.innerHTML = `<div class="wrap stack"><div class="row" style="padding-top:8px"><button class="round" id="bk" aria-label="Leave">${ICON.x}</button><h1 class="grow">${x.n}</h1></div>${o.vs ? `<div class="sheet dvs"><span><b>${esc(o.vs.n)}</b><strong>${o.vs.s}</strong></span><i>vs</i><span><b>${esc(o.guest ? "Player 2" : "You")}</b><strong>?</strong></span></div>` : `<p>${x.d}</p>`}
<button class="btn" id="st">Start</button>${d.t === "listen" && S.mute ? `<p class="fb no">Your sound is off. Start turns it on for this game.</p>` : ""}
<div class="sheet"><h2>${kid ? "Words in this game" : "Words in this round"}</h2><p class="sm q">${kid ? "Tap to hear them first." : fresh.length ? `${fresh.length} ${fresh.length === 1 ? "is" : "are"} new to you. Look and listen first, then start.` : "You’ve met all of these. Listen again, or go straight in."}</p><ul class="rl dw">${d.w.map(id => duelRow(d, id, fresh.includes(id) && !kid ? '<em class="new">New</em>' : "")).join("")}</ul></div></div>`;
  duelHear($(".dw")); $("#bk").onclick = () => go("duel"); $("#st").onclick = () => { if (d.t === "listen" && S.mute) setMute(false); duelPlay(d, o); };
}
function duelIntro(d) {
  duelG = d.g; const old = duelFind(d);
  if (d.b) { duelClear(); const mine = old || { ...d }; const x = { ...mine, b: d.b, o: old && old.b ? old.o : d.o, me: old?.me || "a" }; duelKeep(x); return duelResult(x); }      // my challenge has come back with their score
  if (old) { duelClear(); return duelResult(old); }
  const many = S.players.length > 1; duelStart(d, { vs: d.a });
  const h = $("#view .wrap > .row, .wrap > .row"); h.insertAdjacentHTML("afterend", `<h2>${esc(d.a.n)} got ${duelPts(d, d.a.s)} in ${LG[d.g].en}. Can you beat that?</h2>${many ? `<label class="f">Who’s playing?<select id="wp">${S.players.map((p, i) => `<option value="${i}" ${i === S.cur ? "selected" : ""}>${esc(p.name)}</option>`).join("")}</select></label>` : ""}`);
  if (many) $("#wp").onchange = e => { S.cur = +e.target.value; save(); music(); go("duel", { d }); };
}

function duelPlay(d, o) {
  const kid = d.k, n = d.w.length, bits = Array(n).fill(0), t0 = Date.now(); let i = 0, score = 0, run = 0, ms = 0, over = false, asked = 0, dead = false;
  const plan = seeded(d.q, () => d.w.map((id, j) => ({ id, flip: d.t === "race" && !kid && j % 3 === 2, os: d.t === "build" ? null : duelChoices(id, 4), pc: d.t === "build" ? pieces(id, "spell") : null })));
  tabs.hidden = true; view.innerHTML = `<div class="les duel"><div class="row"><button class="round" id="quit" aria-label="Leave the game">${ICON.x}</button><div class="bar"><i style="width:0"></i></div>${spk()}<b id="sc" class="dsc" aria-live="polite">0</b></div>${kid ? "" : `<div class="dfuse" aria-hidden="true"><i></i></div>`}<div class="mid" id="mid"></div></div>`;
  const mid = $("#mid"), bar = $(".bar i"), fuse = $(".dfuse i"); $("#quit").onclick = () => go("duel");
  leave = () => { dead = true; today().s += Math.min(300, (Date.now() - t0) / 1000); save(); };
  const light = () => { asked = Date.now(); if (fuse) { fuse.style.transition = "none"; fuse.style.transform = "scaleX(1)"; fuse.offsetWidth; fuse.style.transition = "transform 8s linear"; fuse.style.transform = "scaleX(0)"; } };
  const mark = (j, ok) => {      // 100 a word, up to 50 more for speed, 20 more from the third right in a row. Children just get a star
    const took = Math.min(6e4, Date.now() - asked); ms += took; bits[j] = ok ? 1 : 0; run = ok ? run + 1 : 0; const got = !ok ? 0 : kid ? 1 : 100 + Math.round(50 * Math.max(0, 1 - took / 8000)) + (run > 2 ? 20 : 0); score += got; $("#sc").textContent = score; blip(ok);
    if (fuse) { fuse.style.transition = "none"; } if (got && !kid) { const f = document.createElement("b"); f.className = "dgain"; f.textContent = "+" + got + (run > 2 ? ", " + run + " in a row" : ""); mid.append(f); setTimeout(() => f.remove(), 900); }
    if (!o.guest) { const id = d.w[j]; count(ok); evidence(id, ok); settle(id, !ok); rec(id).k |= d.t === "listen" ? 1 : d.t === "build" ? 8 : 2; }
  };
  const on = () => { if (dead) return; i++; bar.style.width = i / n * 100 + "%"; i >= n ? end() : ask(); };
  const wait = t => new Promise(r => setTimeout(r, t));
  function ask() {
    const q = plan[i], id = q.id; let slip = false, shut1 = false;
    if (d.t === "build") return spell(q);
    const pics = kid || d.t === "listen" && q.os.every(x => ITEMS[x].pic), ear = d.t === "listen";
    mid.innerHTML = `${ear ? `<button class="dear" id="hr" aria-label="Hear it again">${ICON.play}<span>${kid ? "Hear it again" : "Play it again"}</span></button>` : q.flip ? `<div class="word dq"><b>${esc(en(id))}</b><span class="q">How do you say it in ${lang().en}?</span></div>` : `<button class="word dq" id="hr"><b>${word(id)}</b><span class="say">${esc(sayOf(id))}</span></button>`}<div class="ops ${pics || q.os.every(x => !isPhrase(x)) ? "" : "one"}">${q.os.map(x => `<button class="op" data-o="${x}" aria-label="${esc(q.flip ? tx(x) : en(x))}">${pics ? pic(x) : q.flip ? `<span>${word(x)}<small class="say">${esc(sayOf(x))}</small></span>` : esc(en(x))}</button>`).join("")}</div>`;
    if ($("#hr")) $("#hr").onclick = () => play(id); light(); if (!q.flip) play(id);
    $(".ops").onclick = async e => {
      const b = e.target.closest(".op"); if (!b || b.disabled || shut1 || dead) return; const ok = b.dataset.o === id;
      if (kid && !ok) { slip = true; b.classList.add("bad"); b.disabled = true; blip(false); return play(id); }      // a child keeps trying until it's right
      shut1 = true; mark(i, ok && !slip); b.classList.add(ok ? "good" : "bad"); if (!ok) $(`[data-o="${CSS.escape(id)}"]`, mid).classList.add("good"); if (!ok || q.flip) play(id); await wait(ok ? 650 : 1900); on();
    };
  }
  function spell(q) {
    const id = q.id, s = q.pc, put = []; mid.innerHTML = `<div class="word dq">${ITEMS[id].pic ? pic(id) : ""}<b>${esc(en(id))}</b><span class="q">Spell it in ${lang().en}</span></div><div class="slot dslot" id="sl" ${attr()} aria-live="polite"></div><div class="tiles" id="ti" ${attr()}>${s.tiles.map((t, j) => `<button class="tile" data-j="${j}">${esc(t)}</button>`).join("")}</div><div class="row"><button class="btn lt" id="un">Undo</button><button class="btn" id="ck" disabled>Check</button></div>`;
    const draw = () => { $("#sl").textContent = s.pre + put.map(j => s.tiles[j]).join(s.join); [...$("#ti").children].forEach(b => b.disabled = put.includes(+b.dataset.j)); $("#ck").disabled = !put.length; }; draw(); light(); let gone = false;
    $("#ti").onclick = e => { const b = e.target.closest(".tile"); if (b && !b.disabled && !gone) { put.push(+b.dataset.j); draw(); } }; $("#un").onclick = () => { if (!gone) { put.pop(); draw(); } };
    $("#ck").onclick = async () => { if (gone) return; gone = true; const ok = put.map(j => s.tiles[j]).join("") === s.parts.join(""); mark(i, ok); $("#sl").classList.add(ok ? "good" : "bad"); if (!ok) $("#sl").insertAdjacentHTML("afterend", `<p class="fb no">It’s <b>${word(id)}</b></p>`); $("#ck").disabled = true; play(id); await wait(ok ? 1000 : 2400); on(); };
  }
  function pairs() {
    const [l, r] = seeded(d.q, () => [shuffle(d.w), shuffle(d.w)]), slips = new Set(); let a = null, left = n;
    mid.innerHTML = `<div class="dpairs ${kid ? "kid" : ""}"><div>${l.map(id => `<button class="op" data-l="${id}" aria-pressed="false">${word(id)}</button>`).join("")}</div><div>${r.map(id => `<button class="op" data-r="${id}" aria-pressed="false" aria-label="${esc(en(id))}">${kid ? pic(id) : esc(en(id))}</button>`).join("")}</div></div>`; light();
    mid.onclick = e => {
      const b = e.target.closest(".op"); if (!b || b.disabled || dead) return; if (b.dataset.l) play(b.dataset.l); if (!a || !a.dataset.l === !b.dataset.l) { a?.setAttribute("aria-pressed", "false"); a = b; b.setAttribute("aria-pressed", "true"); return; }
      const x = a.dataset.l || b.dataset.l, y = a.dataset.r || b.dataset.r, p = a; p.setAttribute("aria-pressed", "false"); a = null;
      if (x !== y) { slips.add(x); run = 0; blip(false); [p, b].forEach(z => { z.classList.add("bad"); setTimeout(() => z.classList.remove("bad"), 450); }); return; }
      mark(d.w.indexOf(x), !slips.has(x)); [p, b].forEach(z => { z.classList.add("good"); z.disabled = true; }); left--; bar.style.width = (n - left) / n * 100 + "%"; if (left) light(); else setTimeout(() => dead || end(), 900);
    };
  }
  function end() {
    if (over) return; over = true; leave(); leave = null; hush(); const side = { n: o.guest ? "Player 2" : duelNick(), s: score, m: ms, b: bits.join("") };
    if (o.guest) { const x = { ...d, b: side }; return duelResult(x, { guest: 1 }); }
    let x; if (d.a) { const w = duelBeat(side, d.a); x = { ...d, b: side, me: "b", o: [d.o[0] + (w < 0), d.o[1] + (w > 0), d.o[2] + !w] }; duelClear(); } else x = { ...d, a: side, me: "a" };
    logIt("duel", d.t, score, d.k ? n : 0); duelKeep(x); save(); duelResult(x);
  }
  d.t === "pairs" ? pairs() : ask();
}

function duelResult(d, o = {}) {      // d.a sent it, d.b answered it; d.me says which one this player is
  const mineB = d.me === "b", me = mineB ? d.b : d.a, th = mineB ? d.a : d.b, w = th && duelBeat(me, th), kid = P().kid, x = duelInfo(d), miss = d.w.filter((id, i) => me.b[i] !== "1"), tally = [mineB ? d.o[1] : d.o[0], mineB ? d.o[0] : d.o[1], d.o[2]], games = tally[0] + tally[1] + tally[2]; screen = "duel"; tabs.hidden = true; view.scrollTop = 0; blip(!th || w >= 0);
  const who = o.guest ? [esc(me.n), "Player 2"] : ["You", th ? esc(th.n) : ""];
  view.innerHTML = `<div class="wrap stack"><div class="row" style="padding-top:8px"><button class="round" id="bk" aria-label="Close">${ICON.x}</button><h1 class="grow">${!th ? kid ? `You got ${duelPts(d, me.s)}` : "Now send it" : o.guest ? w > 0 ? who[0] + " wins" : w < 0 ? "Player 2 wins" : "It’s a draw" : w > 0 ? "You win" : w < 0 ? `${esc(th.n)} wins this one` : "It’s a draw"}</h1></div>
<div class="sheet dvs"><span class="${th && w > 0 ? "win" : ""}"><b>${who[0]}</b><strong>${me.s}</strong><small>${me.b.split("1").length - 1} of ${d.w.length} right</small></span><i>vs</i><span class="${th && w < 0 ? "win" : ""}"><b>${th ? who[1] : "Your friend"}</b><strong>${th ? th.s : "?"}</strong><small>${th ? `${th.b.split("1").length - 1} of ${d.w.length} right` : "same words"}</small></span></div>${th && !o.guest && games > 1 ? `<p style="text-align:center"><b>Between you: ${tally[0]} to ${tally[1]}${tally[2] ? `, ${tally[2]} drawn` : ""}</b></p>` : ""}
<div class="stack" id="act">${o.guest ? "" : kid ? `<p style="text-align:center">Ask a grown-up to send it.</p>` : ""}${!o.guest && (!th || mineB) ? `<button class="btn ac-wa" id="wa">${ArenaChallenge.label(th ? "Send the result on WhatsApp" : "Challenge on WhatsApp", th ? "They see the score and can play again" : "Pick a friend, press send")}</button>` : ""}
${th && !o.guest ? `<button class="btn ${mineB ? "lt" : ""}" id="re">Play ${esc(th.n)} again with new words</button>` : ""}${!th ? `<button class="btn lt" id="ps">${kid ? "Play here, take turns" : "Pass this phone to a friend"}</button>` : ""}${o.guest ? `<button class="btn" id="nw">Play again</button>` : ""}
${!o.guest && (!th || mineB) ? `<div class="row" style="justify-content:center;flex-wrap:wrap"><button class="txt" id="sh">Send another way</button><button class="txt" id="cp">Copy the link</button></div><p class="sm q" style="text-align:center">Your friend sees you as <b id="nn">${esc(me.n)}</b>${kid ? "" : ` <button class="txt" id="cn">Change</button>`}</p>` : ""}</div>
<div class="sheet"><h2>Word by word</h2><p class="sm q">${miss.length ? `The ${miss.length === 1 ? "one" : miss.length} you missed will come back in your lessons tomorrow.` : "All right first time."}</p><ul class="rl dw">${d.w.map((id, i) => duelRow(d, id, duelMark(me.b[i] === "1", who[0]) + (th ? duelMark(th.b[i] === "1", who[1]) : ""))).join("")}</ul></div>${o.guest ? "" : savedTo()}</div>`;
  duelHear($(".dw")); $("#bk").onclick = () => go("duel");
  const msg = () => { const { me: _, at, vs, ...x0 } = d, l = lang(d.g).en; return { text: th ? `I just played your ${l} challenge on ${APPNAME}: ${me.s} to ${th.s}${w > 0 ? ", I win" : w < 0 ? ", you win" : ", a draw"}. Tap to see every word and play again:` : `I challenge you to a ${l} word game on ${APPNAME}. I got ${duelPts(d, me.s)}. Can you beat me? Tap the link to play, no sign-up:`, url: duelLink(x0) }; };
  if ($("#wa")) { $("#wa").onclick = () => ArenaChallenge.whatsapp(msg()); $("#sh").onclick = () => ArenaChallenge.share(msg()); $("#cp").onclick = () => ArenaChallenge.copy(msg()).then(r => r === "copied" && toast("Copied. Paste it in any chat")); }
  if ($("#cn")) $("#cn").onclick = () => { const v = sheet(head("What should your friend see?") + `<form class="stack" id="nf"><input class="in" id="ni" maxlength="20" autocomplete="off" aria-label="Name in the challenge" value="${esc(me.n)}"><button class="btn">Save</button></form>`); $("#nf", v).onsubmit = e => { e.preventDefault(); const n = $("#ni", v).value.trim().replace(/\s+/g, " "); if (!n || /@|\d{5}|www\.|https?:/i.test(n)) return toast("Use a first name or nickname, without contact details"); P().dn = me.n = n; duelKeep(d); shut(); $("#nn").textContent = n; }; };
  if ($("#re")) $("#re").onclick = () => { duelG = d.g; go("duel", { t: d.t, from: { c: d.c, k: d.k, o: tally } }); };
  if ($("#ps")) $("#ps").onclick = () => duelStart({ ...d, b: undefined }, { vs: me, guest: 1 }); if ($("#nw")) $("#nw").onclick = () => go("duel", { t: d.t });
}
