/* Hiyalingo: how the learner is doing. Loaded before app.js, which owns the words, sound, lessons and saving.
   Good and bad days, the four tests, the syllabus and the Progress page.
   Saved per language, in L(): ra: last 30 first answers of a day, 1 or 0. late: [day, right] for words not practised for 7 days or more.
     sh: { day: words that stuck }. t: results { t: day|week|stage|mile, d, at, s: stage, n, ok, sk: { skill: [right, asked] }, rep, ids }. stg: { stage: day passed }. wk: day of the last weekly check.
   Per word, in rec(): se: day last practised. st: day recalled after 7 days or more. sm: understood by the microphone.
   Per day, in today(): f: how they feel. md: light|steady|stretch. mm: they chose md themselves. wd: warm-up done. Per player: wu: last 7 warm-up scores.
   The thresholds here are our own starting points. No trial has tested them. */
"use strict";
const LATE = 7, WINDOW = 28, PASS = .8, PASS_SKILL = .6, MILE_GAP = 30, ENOUGH = 20, ENOUGH_SKILL = 10;

/* ---------- syllabus: every unit belongs to one stage ---------- */
const STAGES = [
  { n: "First contact", can: "I can greet someone, say what I want, count to ten and ask for help", u: ["hello", "doing", "numbers", "getby"] },
  { n: "Everyday life", can: "I can talk about food, home, family and today’s plans", u: ["food", "home", "people", "time"] },
  { n: "Out and about", can: "I can find my way, eat out, shop and check in", u: ["town", "around", "eatout", "buying", "hotel"] },
  { n: "Handle it", can: "I can get help, follow what people ask me and describe things", u: ["emergency", "hear", "colours", "nature"] }
];
const TRIPFIRST = ["getby", "hello", "numbers", "around", "eatout", "buying", "hotel", "emergency", "hear", "doing", "town"];      // what the trip countdown counts comes first
const stageOf = u => STAGES.findIndex(s => s.u.includes(u));
const syllabus = path => { const all = STAGES.flatMap(s => s.u); return (path === "travel" ? [...new Set([...TRIPFIRST, ...all])] : all).map(k => UNIT[k]).filter(u => U.includes(u)); };
const stageIds = i => STAGES[i].u.flatMap(k => UNIT[k].items.map(x => x[0]));

/* ---------- what counts as remembering ---------- */
const lp = () => { const l = L(); l.ra ||= []; l.late ||= []; l.sh ||= {}; l.t ||= []; l.stg ||= {}; return l; };
const touch = id => { const r = L().i[id]; if (r) r.se = dayNo(); };
const stuck = (g = G()) => Object.values(L(g).i).filter(r => r.st).length;
function evidence(id, right) {      // only the first answer of the day tells us what was remembered
  const r = rec(id), D = dayNo(); if (r.se === D) return; const gone = r.se ? D - r.se : 0, had = r.st; r.se = D; if (!r.b) return; const l = lp();
  l.ra = [...l.ra, right ? 1 : 0].slice(-30); if (gone >= LATE) { l.late = [...l.late, [D, right ? 1 : 0]].slice(-400); if (right) r.st = D; } if (!right) delete r.st;
  if (!!had !== !!r.st) { l.sh[D] = stuck(); const ks = Object.keys(l.sh); if (ks.length > 120) delete l.sh[ks[0]]; }
}
function delayed(r, right) {      // a due word, asked for the first time today: sets how soon words come back, and the ear or eye comparison
  extraTally(r, right); const p = P(); p.dl = [...(p.dl || []), right ? 1 : 0].slice(-20); if (r.fm && !r.fd) { r.fd = 1; const t = p.tl || (p.tl = { h: [0, 0], s: [0, 0] }); t[r.fm][1]++; if (right) t[r.fm][0]++; }
}
function settle(id, bad, unproven) {      // move a word on or back. unproven: only said to the room, so it returns without moving on
  const r = rec(id), was = r.b, D = dayNo(); if (!bad && !unproven) r.ls = D;
  if (!was) { r.b = 1; r.d0 = D; } else if (bad) r.b = Math.max(1, was - 1); else if (r.nx <= D && !unproven) r.b = Math.min(6, was + 1);
  if (!was || r.nx <= D || bad) r.nx = D + (bad ? 1 : gap(r.b));
}
const activeDays = (n, g) => { let c = 0; for (let o = 0; o > -n; o--) { const d = P().days[dkey(o)]; if (d && (g ? d.g && d.g[g] : d.n)) c++; } return c; };

/* ---------- good days and bad days ---------- */
const FEEL = [["great", "Great", "sun with face"], ["fine", "Fine", "thumbs up"], ["tired", "Tired", "crescent moon"], ["short", "Short on time", "watch"]];
const MODES = { light: ["Light", "Fewer new words and easier questions"], steady: ["Steady", "Your usual lesson"], stretch: ["Stretch", "More new words and more writing from memory"] };
const mode = () => today().md || "steady";
const dNew = () => { const n = newN(), m = mode(); return m === "light" ? Math.max(1, Math.round(n * .4)) : m === "stretch" ? n + (n < 4 ? 1 : 2) : n; };
const dGoal = () => mode() === "light" ? Math.max(10, Math.round(goalN() / 2)) : goalN();
const dRev = () => mode() === "light" ? 6 : mode() === "stretch" ? revN() + 4 : revN();
function setMode(warm) {      // what they say can make a day lighter; only their answers can make it harder
  const d = today(), p = P(), w = p.wu || [], ra = lp().ra, before = d.md; if (d.mm) return false;
  const usual = w.length >= 3 ? w.reduce((a, b) => a + b, 0) / w.length : null;
  d.md = d.f === "tired" || d.f === "short" || warm != null && usual != null && warm <= usual - 2 ? "light" : ra.length >= 30 && ra.reduce((a, b) => a + b, 0) / ra.length >= .9 && (warm == null || warm >= 4) && activeDays(800) > 3 ? "stretch" : "steady";
  return d.md !== (before || "steady");
}
const modeSay = () => ({ light: "Let’s keep it light today", steady: "A steady lesson today", stretch: "You’re on form, so here’s a stretch" })[mode()];
function startDay(a) {      // from the main button on the Learn page
  const d = today(), run = () => { save(); go("lesson", !d.wd && due().length >= 5 ? { ...a, wu: 1 } : a); };
  if (d.f || d.mm || !Object.keys(P().days).some(k => k !== dkey() && P().days[k].n)) return run();
  const o = sheet(head("How’s today?") + `<p>We’ll fit the lesson to it.</p><div class="ops qs feel">${FEEL.map(([v, t, p]) => `<button class="op" data-v="${v}">${picOf(p)}<span>${t}</span></button>`).join("")}</div><button class="btn lt" id="sf">Skip</button>`);
  const take = v => { d.f = v; setMode(); shut(); run(); }; $(".feel", o).onclick = e => { const b = e.target.closest(".op"); if (b) take(b.dataset.v); }; $("#sf", o).onclick = () => take("fine");
}
function modeSheet() {
  const o = sheet(head("Today’s lesson") + `<div class="ops one qs">${Object.entries(MODES).map(([k, [n, t]]) => `<button class="op" data-v="${k}" aria-pressed="${mode() === k}"><b>${n}</b><span class="sm">${t}</span></button>`).join("")}</div><p class="sm q">This only changes today. It never lowers your scores.</p>`);
  $(".qs", o).onclick = e => { const b = e.target.closest(".op"); if (!b) return; const d = today(); d.md = b.dataset.v; d.mm = 1; save(); shut(); go("home"); };
}
function shape(q) {      // fit a lesson's questions to the day
  const m = mode(); if (m === "light") return q.flatMap(s => s.k !== "write" || s.cold ? [s] : met(s.id) ? [{ ...s, k: "hear" }] : []);
  return m === "stretch" ? q.map(s => s.k === "read" && met(s.id) && writeKind(s.id) !== "trace" ? { ...s, k: "write" } : s) : q;
}
function adjust(st, right) {      // while they work: four misses in eight eases off, eight right in a row steps up. Once each a lesson
  const w = st.w = [...(st.w || []), right ? 1 : 0].slice(-8); if (w.length < 8) return; const hit = w.reduce((a, b) => a + b, 0), rest = st.q.slice(st.i + 1);
  if (hit <= 4 && !st.eased) {
    st.eased = 1; const cut = new Set(rest.filter(s => s.k === "meet" && !met(s.id)).map(s => s.id));
    st.q = st.q.filter((s, i) => i <= st.i || !cut.has(s.id)).map((s, i) => i > st.i && s.k === "write" && !s.cold ? { ...s, k: canHear() ? "hear" : "read" } : s); toast(cut.size ? "Let’s take it easier. No more new words this time" : "Let’s take it a bit easier");
  } else if (hit === 8 && !st.hard) {
    const up = rest.filter(s => (s.k === "read" || s.k === "hear") && !s.again && !s.easy && met(s.id) && writeKind(s.id) !== "trace").slice(0, 3); if (!up.length) return; st.hard = 1; up.forEach(s => s.k = "write"); toast("Going well. Here come some harder ones");
  }
}

/* ---------- tests ---------- */
const TESTS = { day: "Daily check", week: "Weekly check", stage: "Stage test", mile: "Milestone test" };
const SKILLS = { hear: "Hear", read: "Read", write: "Write", use: "Use", say: "Say" };
const SIT = [      // [right answer, what is happening, wrong answers]
  ["hello", "You walk into a small shop", "bye", "sorry"], ["bye", "You’re leaving a friend’s house", "hello", "yes"], ["thanks", "Someone holds the door for you", "sorry", "bye"], ["sorry", "You bump into someone", "thanks", "nice"],
  ["myname", "Someone asks what you’re called", "idk", "wantwater"], ["nice", "You’ve just been introduced to someone", "idk", "bye"], ["howareyou", "You want to ask how a friend is", "myname", "idk"], ["wantwater", "You’re thirsty", "ispeak", "myname"], ["idk", "Someone asks you a question and you don’t know the answer", "wantwater", "nice"],
  ["excuse", "You need a stranger’s attention", "bye", "nice"], ["notunder", "They said something and you didn’t follow", "wantwater", "fromeng"], ["slowly", "They’re talking too fast", "toilet", "fromeng"], ["toilet", "You need the bathroom", "howsay", "speaken"], ["howsay", "You point at something and want its name", "toilet", "fromeng"], ["speaken", "You’d like to switch to English", "toilet", "myname"], ["fromeng", "Someone asks where you come from", "slowly", "howsay"],
  ["wouldlike", "You’re ordering at a café counter", "keytable", "seetom"], ["wheresphone", "You can’t find your phone", "wouldlike", "todaygood"], ["thisfriend", "You’re introducing a friend", "keytable", "likebread"], ["seetom", "You’re leaving and will meet again tomorrow", "wheresphone", "wouldlike"], ["keytable", "Someone asks where the key is", "lovefam", "todaygood"], ["lovefam", "You’re saying how you feel about the people at home", "keytable", "wheresphone"],
  ["wherestation", "You’re walking to the train and you’re lost", "delicious", "card"], ["oneticket", "You’re buying a ticket for yourself", "tabletwo", "wifipass"], ["tabletwo", "You and a friend arrive at a restaurant", "oneticket", "keyplease"], ["menuplease", "You want to see what food there is", "reservation", "oneticket"], ["billplease", "You’ve finished eating and want to pay", "reservation", "wherestation"], ["nomeat", "The waiter suggests the steak, and you’re vegetarian", "delicious", "looking"], ["nuts", "Nuts make you ill and you’re ordering food", "delicious", "looking"], ["delicious", "The cook asks if you like the food", "expensive", "wherestation"],
  ["reservation", "You arrive at a hotel you’ve booked", "billplease", "looking"], ["wifipass", "You want to get online at the hotel", "howmuch", "oneticket"], ["howmuch", "You want to know the price", "wifipass", "delicious"], ["expensive", "The price is higher than you want to pay", "delicious", "reservation"], ["card", "You have no cash", "wherestation", "nomeat"], ["looking", "A shop assistant offers help and you don’t need any", "tabletwo", "reservation"], ["thisone", "You’ve chosen what you want to buy", "looking", "wifipass"],
  ["hurts", "You’re showing a doctor where the pain is", "lostpass", "hereyou"], ["lostpass", "Your passport is missing", "hurts", "straight"], ["ambulance", "Someone is badly hurt", "anything", "onleft"], ["hereyou", "You hand something over", "whatname", "hurts"], ["whatname", "You want to know what someone is called", "wherefrom", "hereyou"], ["wherefrom", "You want to know which country someone is from", "whatname", "straight"]
];
const SITS = Object.fromEntries(SIT.map(s => [s[0], s]));
const MILE = [["thanks", "hear"], ["iwant", "read"], ["n7", "hear"], ["toilet", "write"], ["notunder", "use"], ["bread", "read"], ["mother", "hear"], ["today", "read"], ["wheresphone", "write"], ["wouldlike", "use"], ["left", "hear"], ["ticket", "read"], ["howmuch", "write"], ["menu", "read"], ["card", "use"], ["doctor", "read"], ["red", "hear"], ["dog", "write"], ["straight", "hear"], ["ambulance", "use"]];
const results = (t, s) => (L().t || []).filter(x => x.t === t && (s == null || x.s === s));
const doneToday = (t, s) => results(t, s).filter(x => x.d === dayNo());
const canTalk = () => !micOff && !chose("stop", "shy");
const weekDue = () => { const l = L(), first = Object.keys(P().days).filter(k => P().days[k].g && P().days[k].g[G()]).length; if (metAll().length < ENOUGH) return false; if (l.wk === dayNo()) return true; if (l.wk == null) return first >= 7; return activeDays(Math.min(800, dayNo() - l.wk), G()) >= 7; };
const mileNext = () => { const m = results("mile"), x = m[m.length - 1]; return x ? Math.max(0, x.d + MILE_GAP - dayNo()) : 0; };
const stageMet = i => stageIds(i).filter(id => met(id)).length, stageReady = i => stageMet(i) >= Math.ceil(stageIds(i).length * PASS);
const canCheck = () => metAll().length >= 4;
const checkKind = () => weekDue() ? "week" : "day";
const checkSize = t => t === "day" ? metAll().length < 10 ? 5 : 10 : t === "stage" ? 24 : 20;

function kindFor(id, k) { if (k === "hear" && !canHear()) k = "read"; return k === "write" && writeKind(id) === "trace" ? "read" : k; }
const sitOk = id => SITS[id] && [id, SITS[id][2], SITS[id][3]].every(have);
function checkQueue(t, s) {
  if (t === "mile") return MILE.filter(x => have(x[0])).map(([id, k]) => ({ id, k: kindFor(id, k) }));
  const D = dayNo(), i = L().i, before = doneToday(t, s), used = new Set(before.flatMap(x => x.ids || [])), n = checkSize(t), turn = before.length, take = [], left = new Set(), fresh = a => shuffle(a).sort((x, y) => used.has(x) - used.has(y));
  const grab = (a, m) => { for (const id of a) { if (m <= 0) break; if (left.has(id)) { left.delete(id); take.push(id); m--; } } };
  if (t === "stage") {
    const all = stageIds(s); all.forEach(id => left.add(id)); const sit = fresh(all.filter(sitOk)).slice(0, 4); sit.forEach(id => left.delete(id)); const wr = fresh([...left]).filter(id => kindFor(id, "write") === "write"); grab(wr, 7); const w = new Set(take); grab(fresh([...left]), n - sit.length - take.length); let k = turn;
    return shuffle(take.map(id => ({ id, k: w.has(id) ? "write" : kindFor(id, k++ % 2 ? "read" : "hear") })).concat(sit.map(id => ({ id, k: "use" }))));
  }
  metAll().forEach(id => left.add(id)); const uses = fresh([...left].filter(sitOk)).slice(0, t === "week" ? 3 : 1); uses.forEach(id => left.delete(id)); const m = n - uses.length, seen = id => i[id].se || 0;
  if (t === "day") {
    const small = n < 10, a = [...left]; grab(fresh(a.filter(id => i[id].nx <= D && seen(id) < D)), small ? 2 : 4); grab(fresh(a.filter(id => i[id].d0 && D - i[id].d0 < 7)), small ? 1 : 3);
  }
  grab(fresh([...left]).sort((x, y) => used.has(x) - used.has(y) || seen(x) - seen(y)), m - take.length);      // the longest unseen first
  const ks = ["hear", "write", "read"], q = shuffle(take).map((id, j) => { const r = i[id]; return { id, k: kindFor(id, r.fm && !r.fd && r.nx <= D ? "write" : ks[(j + turn) % 3]) }; });
  if (canTalk() && n >= 10) { const x = q.find(y => y.k === "read"); if (x) x.k = "say"; }
  return shuffle(q.concat(uses.map(id => ({ id, k: "use" }))));
}
function runCheck(a) {      // a: { t, s }. One try a question, no hints
  const t = a.t, mile = t === "mile", kid = P().kid, rep = !mile && doneToday(t, a.s).length > 0, q = checkQueue(t, a.s), sk = {}, wrong = [], bad = new Set(), asked = new Set(); let i = 0, ok = 0, n = 0, busy = false, fast = Date.now();
  new Set(q.map(s => ITEMS[s.id].u)).forEach(u => load(G(), u).catch(() => {}));
  view.innerHTML = `<div class="les"><div class="row"><button class="round" id="quit" aria-label="Leave the test">${ICON.x}</button><div class="bar" role="progressbar" aria-label="Test progress"><i></i></div><b id="no" class="sm"></b>${spk()}</div><div class="ask">${cham(1)}<h2 id="ask" tabindex="-1" aria-live="polite"></h2></div><div class="mid" id="mid"></div><div id="ft"></div></div>`;
  const mid = $("#mid"), ft = $("#ft"), ask = $("#ask"), tick = () => { const x = Date.now(); today().s += Math.min(60, (x - fast) / 1000); fast = x; }; $("#quit").onclick = () => go("home"); leave = () => { tick(); save(); };
  const next = () => { i++; i < q.length ? step() : end(); };
  function mark1(s, right) {      // null: the microphone didn't get it, so the question doesn't count
    if (busy) return; busy = true; hush(); if (right == null) return next(); const r = rec(s.id), first = r.se !== dayNo(); tick(); count(right); n++; const x = sk[s.k] || (sk[s.k] = [0, 0]); x[1]++; if (right) { ok++; x[0]++; if (r.b) r.k |= SK[s.k]; if (s.k === "say") r.sm = 1; } else { wrong.push(s.id); bad.add(s.id); }
    if (first && r.b && r.nx <= dayNo()) delayed(r, right); evidence(s.id, right); asked.add(s.id); r.n++; save(false); if (mile) return next(); blip(right);
    mid.insertAdjacentHTML("beforeend", `<div class="fb ${right ? "ok" : "no"}" role="status"><b>${right ? "Right" : "Here it is"}</b><div><b>${word(s.id)}</b> <span class="say sm">${esc(sayOf(s.id))}</span></div><div>${esc(en(s.id))}</div></div>`); mid.lastChild.scrollIntoView({ block: "nearest" }); play(s.id); ft.innerHTML = `<button class="btn" id="nx">Continue</button>`; $("#nx").onclick = next; $("#nx").focus({ preventScroll: true });
  }
  function step() {
    const s = q[i], id = s.id, ph = isPhrase(id); busy = false; hush(); mid.innerHTML = ""; mid.scrollTop = 0; $(".bar i").style.width = i / q.length * 100 + "%"; $("#no").textContent = `${i + 1} of ${q.length}`;
    ft.innerHTML = `<button class="btn lt" id="dk">I don’t know</button>`; $("#dk").onclick = () => mark1(s, false);
    const pickOne = (os, show, cls) => { mid.insertAdjacentHTML("beforeend", `<div class="ops ${cls}">${os.map(o => `<button class="op" data-o="${o}" ${cls ? "" : `aria-label="${esc(en(o))}"`}>${show(o)}</button>`).join("")}</div>`); $(".ops", mid).onclick = e => { const b = e.target.closest(".op"); if (!b || busy) return; const right = b.dataset.o === id; if (!mile) { b.classList.add(right ? "good" : "bad"); $(`[data-o="${id}"]`, mid).classList.add("good"); if (right) lick(b); } mark1(s, right); }; };
    const mean = o => ph ? esc(en(o)) : pic(o) + (kid && pic(o) ? "" : `<span class="sm">${esc(en(o))}</span>`), cue = `<div class="word" style="margin-block:0">${ph ? "" : pic(id)}<div style="font-size:21px;font-weight:800">${esc(en(id))}</div></div>`;
    if (s.k === "hear") { ask.textContent = "What did you hear?"; mid.innerHTML = `<div class="aud"><button class="big" data-a="0">${ICON.play}Hear it</button><button data-a="1">${ICON.slow}Slowly</button></div>`; mid.querySelectorAll("[data-a]").forEach(b => b.onclick = () => play(id, +b.dataset.a)); pickOne(options(s, ph ? 3 : 4), mean, ph ? "one" : ""); play(id); }
    else if (s.k === "read") { ask.textContent = "What does this say?"; mid.innerHTML = `<div class="word" style="margin-block:0"><div class="tt ${tx(id).length > 14 ? "long" : ""}">${word(id)}</div></div>`; pickOne(options(s, ph ? 3 : 4), mean, ph ? "one" : ""); }
    else if (s.k === "use") { const x = SITS[id]; ask.textContent = "What would you say?"; mid.innerHTML = `<div class="word" style="margin-block:0"><div style="font-size:21px;font-weight:800">${x[1]}</div></div>`; pickOne(shuffle([id, x[2], x[3]]), o => word(o) + (latin() ? "" : `<span class="say sm">${esc(sayOf(o))}</span>`), "one"); }
    else if (s.k === "say") {
      ask.textContent = `Say it in ${lang().en}`; let tries = 0; mid.innerHTML = cue + `<button class="mic" id="mic" aria-label="Tap, then speak">${ICON.mic}</button><p style="text-align:center" id="ms" role="status">Tap, then speak</p>`; ft.insertAdjacentHTML("beforeend", '<button class="txt" id="ns" style="width:100%">I can’t speak right now</button>'); $("#ns").onclick = () => mark1(s, null);
      $("#mic").onclick = async () => { const m = $("#mic"), ms = $("#ms"); if (m.classList.contains("on")) return; m.classList.add("on"); ms.textContent = "Listening…"; try { const h = await listen(lang().code); if (q[i] !== s || busy || !m.isConnected) return; m.classList.remove("on"); if (heard(h, id) >= .72) return mark1(s, true); if (++tries >= 2) { toast("The microphone may have misheard, so this one doesn’t count"); return mark1(s, null); } ms.textContent = `That came through as “${h[0]}”. Try once more`; } catch (e) { if (q[i] !== s || busy || !m.isConnected) return; m.classList.remove("on"); if (e === "off") { toast("No microphone here, so this one doesn’t count"); return mark1(s, null); } ms.textContent = "I didn’t catch that. Tap and try again"; } };
    } else {
      const kind = writeKind(id), w = pieces(id, kind); ask.textContent = kind === "build" ? "Put it together" : `Spell it in ${lang().en}`; const check = $id => { ft.insertAdjacentHTML("afterbegin", `<button class="btn" id="ck" disabled style="margin-bottom:12px">Check</button>`); $("#ck").onclick = $id; };
      if (kind === "spell" && latin() && !kid && rec(id).b >= 2) {
        mid.innerHTML = cue + spellNote(id, 1) + `<div class="row"><b ${attr()} style="font-size:22px">${esc(w.pre)}</b><input class="in" id="ty" ${attr()} autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Type it in ${lang().en}"></div>`; const f = $("#ty"); spellKeys(f, w.target); const done1 = () => { if (!f.value.trim() || busy) return; f.disabled = true; mark1(s, spellKey(f.value) === spellKey(w.target) || spellKey(f.value) === spellKey(raw(id))); };
        check(done1); f.oninput = () => $("#ck") && ($("#ck").disabled = !f.value.trim()); f.onkeydown = e => { if (e.key === "Enter") done1(); }; f.focus();
      } else {
        const tiles = w.tiles, pick = []; mid.innerHTML = cue + (kind === "spell" ? spellNote(id, 1) : "") + `<div class="slot" id="sl" ${attr()} aria-live="polite"></div><div class="tiles" ${attr()}>${tiles.map((x, j) => `<button class="tile" data-i="${j}">${esc(x)}</button>`).join("")}</div>`;
        const upd = () => { $("#sl").innerHTML = kind === "build" ? pick.map(j => `<button class="tile" data-r="${j}">${esc(tiles[j])}</button>`).join("") : `<button data-r="last" aria-label="Remove the last letter">${esc(w.pre)}${esc(pick.map(j => tiles[j]).join(""))}${blanks(w.parts.length - pick.length)}</button>`; $(".tiles", mid).querySelectorAll(".tile").forEach(b => { const u = pick.includes(+b.dataset.i); b.classList.toggle("used", u); b.disabled = u; }); $("#ck").disabled = !pick.length; };
        check(() => { const right = norm(pick.map(j => tiles[j]).join(w.join)) === norm(w.parts.join(w.join)); if (right && !mile) lick($("#sl")); $(".tiles", mid).hidden = true; mark1(s, right); });
        const box = document.createElement("div"); box.className = "wbox"; box.append($("#sl"), $(".tiles", mid)); mid.append(box); box.onclick = e => { const b = e.target.closest("[data-i],[data-r]"); if (!b || busy) return; if (b.dataset.i) pick.push(+b.dataset.i); else if (b.dataset.r === "last") pick.pop(); else pick.splice(pick.indexOf(+b.dataset.r), 1); upd(); }; upd();
      }
    }
    ask.focus({ preventScroll: true }); if ($("#ty")) $("#ty").focus();
  }
  function end() {
    const l = lp(), D = dayNo(), past = results(t, a.s), x = { t, d: D, at: Date.now(), n, ok, sk, ids: q.map(s => s.id) }; if (t === "stage") x.s = a.s; if (rep) x.rep = 1; tick();
    if (!n) { save(); go("prog"); return toast("Nothing was answered, so nothing was saved"); }
    if (!rep && !mile) q.forEach(s => { if (met(s.id)) settle(s.id, bad.has(s.id), !asked.has(s.id)); }); if (t === "week") l.wk = D;
    const weakSkill = Object.entries(sk).filter(([, v]) => v[1] >= 4 && v[0] / v[1] < PASS_SKILL).map(([k]) => SKILLS[k].toLowerCase()), pass = t === "stage" && ok / n >= PASS && !weakSkill.length; if (pass && !l.stg[a.s]) l.stg[a.s] = D;
    l.t = [...l.t, x]; for (const old of l.t) if (old.d < D) delete old.ids; if (l.t.length > 200) { const k = l.t.findIndex(o => o.t !== "mile"); l.t.splice(Math.max(0, k), 1); } save();
    const prev = mile ? past[0] : past.filter(o => !o.rep && o.d < D).pop(), day = [...past.filter(o => o.d === D), x], best = Math.max(...day.map(o => o.ok / o.n)), miss = [...new Set(wrong)];
    const line = mile ? prev ? `On day one you got ${prev.ok} of ${prev.n}.` : `That’s your starting point. Come back in ${MILE_GAP} days to see how far you’ve come.` : t === "stage" ? pass ? "Stage passed. " + STAGES[a.s].can + "." : weakSkill.length && ok / n >= PASS ? `Your total is high enough. Practise the ${weakSkill.join(" and ")} questions and try again.` : `You need ${Math.ceil(n * PASS)} to pass. Nothing is locked, so carry on or try again whenever you like.` : rep ? `Your first try today was ${day[0].ok} of ${day[0].n}, and that’s the one that counts. ${best > day[0].ok / day[0].n ? "You’ve beaten it." : ""}` : prev ? `Last time you got ${prev.ok} of ${prev.n}.` : "Your first result. The next one will show how you’re getting on.";
    view.innerHTML = `<div class="wrap stack"><div class="hero" style="padding-top:20px"><div class="bub"><b>${word(yay())}</b><span class="say">${esc(sayOf(yay()))}</span></div><div>${cham("yay")}</div></div><h1>${kid ? `${ok} star${ok === 1 ? "" : "s"}!` : `${ok} of ${n}`}</h1>${kid ? `<div class="stars" aria-hidden="true">${ICON.star.repeat(ok)}</div>` : ""}<p>${kid && !mile && t !== "stage" ? "Well done for having a go." : line}</p>${savedTo()}${kid ? "" : `<div class="sheet">${bars(sk)}</div>`}${miss.length ? `<div class="sheet"><h2>${mile ? "Still to come" : "Coming back soon"}</h2><div class="sug" style="margin-top:10px">${miss.slice(0, 8).map(wordRow).join("")}</div></div>` : ""}${!mile && miss.length ? `<button class="btn" id="fx">Practise the ones I missed</button>` : ""}${mile ? "" : `<button class="btn lt" id="ag">Try again with different questions</button>`}<button class="btn lt" id="fn">Finish</button></div>`; view.scrollTop = 0;
    play(yay()); view.querySelectorAll("[data-h]").forEach(b => b.onclick = () => play(b.dataset.h)); if ($("#fx")) $("#fx").onclick = () => go("lesson", { review: true, ids: miss.slice(0, 12) }); if ($("#ag")) $("#ag").onclick = () => go("quiz", a); $("#fn").onclick = () => go("prog");
  }
  step();
}
const pct = v => Math.round(v[0] / v[1] * 100);
const bars = sk => Object.keys(SKILLS).filter(k => sk[k] && sk[k][1]).map(k => `<div class="sk"><span>${SKILLS[k]}</span><div class="bar"><i style="width:${pct(sk[k])}%"></i></div><span>${sk[k][0]}/${sk[k][1]}</span></div>`).join("");
const wordRow = id => `<button data-h="${id}" style="background:var(--soft)"><span class="grow"><b>${word(id)}</b> <span class="say sm">${esc(sayOf(id))}</span><br><span class="sm">${esc(en(id))}</span></span>${canHear() ? ICON.play : ""}</button>`;

/* ---------- test cards and the Progress page ---------- */
function checkCard() {
  const t = checkKind(), done = doneToday(t); if (!canCheck()) return ""; const f = done[0], best = done.length ? done.reduce((a, b) => b.ok / b.n > a.ok / a.n ? b : a) : null, what = P().kid ? "stars" : "right first try";
  return `<button class="card tst" data-chk="${t}"><b>${TESTS[t]}</b><span class="q">${f ? `${f.ok} of ${f.n} ${what} today${done.length > 1 ? `. Best: ${best.ok} of ${best.n}` : ""}. Tap to try again` : `${checkSize(t)} questions. ${t === "week" ? "What do you still know from before?" : "See what stuck"}`}</span></button>`;
}
function measures() {
  const l = lp(), D = dayNo(), w = l.late.filter(x => D - x[0] < WINDOW), sk = {}; l.t.filter(x => !x.rep && x.t !== "mile" && D - x.d < WINDOW).forEach(x => Object.entries(x.sk).forEach(([k, v]) => { const s = sk[k] || (sk[k] = [0, 0]); s[0] += v[0]; s[1] += v[1]; }));
  const then = Object.keys(l.sh).map(Number).filter(d => d <= D - WINDOW).pop();
  return { stuck: stuck(), before: then == null ? null : l.sh[then], late: [w.reduce((a, x) => a + x[1], 0), w.length], sk, spoke: Object.values(l.i).filter(r => r.sm).length, days: activeDays(14, G()), passed: Object.keys(l.stg).length };
}
function progressPage() {
  const p = P(), l = lp(), kid = p.kid, m = measures(), D = dayNo(), few = "Not enough answers yet";
  const ds = [...Array(14)].map((_, i) => { const d = p.days[dkey(i - 13)]; return d ? d.n : 0; }), mx = Math.max(30, ...ds), mins = Math.round(Object.values(p.days).reduce((s, d) => s + (d.s || 0), 0) / 60);
  const others = Object.keys(p.L).filter(g => g !== G() && metAll(g).length), weak = metAll().filter(id => l.i[id].bad).sort((a, b) => l.i[b].bad - l.i[a].bad).slice(0, 5), firsts = l.t.filter(x => !x.rep && (x.t === "day" || x.t === "week")).slice(-10), ml = results("mile"), wait = mileNext();
  const say = m.stuck ? `You remember ${m.stuck} word${m.stuck === 1 ? "" : "s"} after a week or more${m.before == null || m.before >= m.stuck ? "" : `, up from ${m.before} last month`}.` : metAll().length ? `You’ve met ${metAll().length} word${metAll().length === 1 ? "" : "s"}. The ones you still know after a week will count here.` : "Learn your first words and your progress starts here.";
  const row = (n, v, note, w) => `<div class="ms"><b>${n}</b><b class="v">${v}</b>${w == null ? "" : `<div class="bar"><i style="width:${w}%"></i></div>`}<span class="sm q">${note}</span></div>`;
  const skill = k => { const v = m.sk[k]; if (k === "hear" && !canHear()) return `<div class="sk"><span>Hear</span><span class="sm q wide">Not tested. ${S.mute ? "The sound is switched off" : `There’s no clear voice for ${lang().en} here`}</span></div>`; return !v || v[1] < ENOUGH_SKILL ? `<div class="sk"><span>${SKILLS[k]}</span><span class="sm q wide">${v ? ENOUGH_SKILL - v[1] : ENOUGH_SKILL} more test answers to go</span></div>` : `<div class="sk"><span>${SKILLS[k]}</span><div class="bar"><i style="width:${pct(v)}%"></i></div><span>${pct(v)}%</span></div>`; };
  const figures = `<div class="sheet"><h2>${kid ? "The figures" : "How you’re doing"}</h2>${row("Words that stuck", m.stuck, "Recalled first try, 7 days or more after you last practised them")}${row("Memory score", m.late[1] < ENOUGH ? "" : pct(m.late) + "%", m.late[1] < ENOUGH ? `${few}. ${ENOUGH - m.late[1]} more on words from a week or more ago` : `Right first time on words from a week or more ago, over 4 weeks. We’re aiming for 70%`, m.late[1] < ENOUGH ? null : pct(m.late))}${row("Steady practice", `${m.days} of 14`, "Days you practised in the last two weeks. We’re aiming for 10", m.days / 14 * 100)}</div>
<div class="sheet"><h2>Your skills</h2><p class="q sm" style="margin-top:4px">From your first tries in tests over the last 4 weeks</p>${["hear", "read", "write", "use"].map(skill).join("")}<div class="sk"><span>Say</span><span class="sm q wide">${m.spoke ? `${m.spoke} word${m.spoke === 1 ? "" : "s"} understood by the microphone` : "Words count once the microphone understands you"}</span></div></div>`;
  view.innerHTML = `<div class="wrap pr stack"><button class="card mine idc" id="me">${face(p.av)}<span><b>${p.name === "Me" ? "Your progress" : esc(p.name) + "’s progress"}</b><br><span class="q">See your profile and every result</span></span></button><div class="top row sp"><h1>${lang().en}</h1><button class="pill" id="lg">Change</button></div>
<div class="sheet"><p class="lead">${say}</p></div>
<div class="sheet stack"><h2>Tests</h2>${canCheck() ? checkCard() : `<p class="q">Learn ${4 - metAll().length} more word${metAll().length === 3 ? "" : "s"} and your daily check opens.</p>`}${firsts.length > 1 ? `<div><p class="sm q">${kid ? "Your last checks" : "Your last checks, first try"}</p><div class="tb" role="img" aria-label="${firsts.map(x => `${x.ok} of ${x.n}`).join(", ")}">${firsts.map(x => `<span><b>${x.ok}</b><i style="height:${Math.max(6, x.ok / x.n * 64)}px"></i><small>of ${x.n}</small></span>`).join("")}</div></div>` : ""}
<button class="card tst" data-chk="mile" ${wait ? "disabled" : ""}><b>${TESTS.mile}</b><span class="q">${ml.length ? `${ml.map((x, i) => `${i ? new Date(x.at).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : "Start"}: ${x.ok} of ${x.n}`).slice(-4).join(". ")}. ${wait ? `Opens again in ${wait} day${wait === 1 ? "" : "s"}` : "Ready to take again"}` : "The same 20 questions now and every 30 days. You’re not meant to know them all yet"}</span></button></div>
<div class="sheet"><h2>Your ${STAGES.length === 4 ? "four" : "eight"} stages</h2><ol class="stg">${STAGES.map((s, i) => { const on = l.stg[i] != null, k = stageMet(i), n = stageIds(i).length, tr = results("stage", i), b = tr.length ? tr.reduce((x, y) => y.ok / y.n > x.ok / x.n ? y : x) : null; return `<li class="${on ? "on" : ""}"><i>${on ? ICON.ok : i + 1}</i><div class="grow"><b>${s.n}</b><p>${s.can}</p><p class="sm q">${on ? "Passed" : `${k} of ${n} words and phrases met`}${b ? `. Best test: ${b.ok} of ${b.n}` : ""}</p>${stageReady(i) ? `<button class="btn lt" data-stage="${i}">${on ? "Take it again" : tr.length ? "Try the test again" : "Take the stage test"}</button>` : ""}</div></li>`; }).join("")}</ol></div>
${kid ? `<details class="sheet"><summary>For grown-ups</summary><div class="stack">${figures}</div></details>` : figures}
<div class="sheet"><h2>Your last two weeks</h2><div class="days" role="img" aria-label="Answers a day for 14 days: ${ds.join(", ")}">${ds.map(d => `<i class="${d ? "on" : ""}" style="height:${d ? Math.max(12, d / mx * 100) : 7}%"></i>`).join("")}</div><div class="dl"><span>Two weeks ago</span><span>Today: ${ds[13]} answers</span></div><p class="sm q" style="margin-top:8px">${mins} minute${mins === 1 ? "" : "s"} practised in all</p></div>
${SCENES.length ? "" : "<div hidden>"}<div class="sheet"><h2>Conversations</h2><ul class="can">${SCENES.map(s => `<li class="${l.sc[s.id] ? "on" : ""}"><i>${l.sc[s.id] ? ICON.ok : ""}</i><span>${s.n}</span></li>`).join("")}</ul></div>${SCENES.length ? "" : "</div>"}
${weak.length ? `<div class="sheet"><h2>Worth another look</h2><div class="sug" style="margin-top:10px">${weak.map(wordRow).join("")}</div><button class="btn" id="fix" style="margin-top:14px">Practise these</button></div>` : ""}
<div class="sheet" id="diary"><h2>Hear yourself improve</h2><p style="margin-top:6px">Record ${word(have("nice") ? "nice" : "thanks")} now and again in a month.</p><div id="dl"></div></div>
${others.length ? `<div class="sheet"><h2>Your other languages</h2>${others.map(g => `<div class="sk" style="grid-template-columns:100px minmax(0,1fr) 48px"><span>${LG[g].en}</span><div class="bar"><i style="width:${metAll(g).length / idsIn(g).filter(id => !ITEMS[id].c || COURSE[g]).length * 100}%"></i></div><span>${metAll(g).length}</span></div>`).join("")}</div>` : ""}
<p class="foot sm q">The aims here are our own starting points. You’re only ever compared with yourself, and your results stay in your own progress.</p><p class="foot"><button class="txt" id="set">Profile and settings</button></p></div>`;
  $("#lg").onclick = langSheet; $("#set").onclick = $("#me").onclick = players; view.querySelectorAll("[data-h]").forEach(b => b.onclick = () => play(b.dataset.h)); view.querySelectorAll("[data-chk]").forEach(b => b.onclick = () => go("quiz", { t: b.dataset.chk })); view.querySelectorAll("[data-stage]").forEach(b => b.onclick = () => go("quiz", { t: "stage", s: +b.dataset.stage })); if ($("#fix")) $("#fix").onclick = () => go("lesson", { review: true, ids: weak }); diary();
}
