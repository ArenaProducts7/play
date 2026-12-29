/* Hands-free conversation on one shared phone: speak, and it comes out in the other language on the other half, written and out loud; then it's their turn.
   A browser listens in one language at a time and can't tell us which one it hears, so we expect the other person next, and either person can tap their half to talk.
   p.hf: they have read how the microphone is used. p.face: the other person's half is turned round to face them. Translating without Claude is in mt.js. */
const PLAYW = { es: ["Oír", "Despacio"], fr: ["Écouter", "Lentement"], de: ["Anhören", "Langsam"], it: ["Ascolta", "Lento"], pt: ["Ouvir", "Devagar"], nl: ["Luister", "Langzaam"], pl: ["Słuchaj", "Wolniej"], tr: ["Dinle", "Yavaş"], ar: ["استمع", "ببطء"], hi: ["सुनें", "धीरे"], zh: ["播放", "慢速"], ja: ["再生", "ゆっくり"], ko: ["듣기", "천천히"], ru: ["Слушать", "Медленно"], sw: ["Sikiliza", "Polepole"], am: ["አዳምጥ", "በቀስታ"], ak: ["Tie", "Brɛoo"] };
const talkUrl = (me, g) => DUELURL + "?talk=" + g + (me === "en" ? "" : "&me=" + me);
const inApp = () => !!window.claude && micOff;      // the Claude app gives no page the microphone, so the way out is the website in Chrome
const appWay = (me, g) => `<div class="sheet stack appw"><b>${window.claude ? "The Claude app doesn’t let this page use the microphone" : "This browser can’t listen"}</b><p>${window.claude ? "Open it in Chrome and you can both just talk: it listens, translates and speaks for you." : "Open Hiyalingo in Chrome or Safari to just talk."}</p>${window.claude ? `<a class="btn" id="aw" href="${esc(talkUrl(me, g))}" target="_blank" rel="noopener">Open this conversation in Chrome</a><button class="txt" id="ac">Copy the link instead</button>` : ""}<p class="sm q">Or stay here: tap the box below, then the microphone key on your keyboard, and speak. It translates when you pause.</p></div>`;
const bindApp = (me, g) => { if ($("#ac")) $("#ac").onclick = () => ArenaChallenge.copy({ text: talkUrl(me, g) }).then(x => x === "copied" && toast("Copied. Paste it into Chrome")); };
/* The keyboard's own microphone drops in several letters at once. When it goes quiet, send the words without another tap. */
function dictated(inp, send) { let n = inp.value.length, d = false, t; inp.addEventListener("input", () => { const m = inp.value.length; if (m - n >= 4) d = true; n = m; clearTimeout(t); if (!m) d = false; else if (d) t = setTimeout(() => { if (inp.isConnected && inp.value.trim()) { d = false; send(); } }, 1700); }); inp.addEventListener("blur", () => clearTimeout(t)); }
function getting(o, st, me, g, done) {      // the download, with its progress, inside a sheet
  const nm = nameOf(mtBase(g) === "en" ? me : g), b = $("#hs", o); b.disabled = true; $("#hx", o).innerHTML = `<div class="bar" role="progressbar" aria-label="Getting ${esc(nm)} ready" style="background:var(--soft)"><i style="width:2%;background:var(--p)"></i></div><p class="sm q" role="status">Getting ${esc(nm)} ready…</p>`; b.textContent = "One moment";
  const step = k => { const i = $("#hx i", o), n = Math.round(k * 100); if (i) i.style.width = Math.max(2, n) + "%"; b.textContent = n < 100 ? n + "%" : "Opening…"; };
  mtGet(st, me, g, step).then(() => o.isConnected && done(), e => { if (!o.isConnected) return; b.disabled = false; b.textContent = "Try again"; $("#hx", o).innerHTML = `<p class="sm"><b>${e?.name === "NotSupportedError" ? "Your phone couldn’t fetch it. Turn off Data Saver, or use Wi-Fi." : "The download stopped."}</b> Check your connection, then try again.</p>`; });
}
async function convStart(link) {
  if (planStop("convo")) return;
  const p = P(), [me, g] = pairNow(); if (micOff) return go("convo"); const st = await mtState(me, g); if (screen !== "talk") return; const cl = st.how === "cloud"; if (p.hf && (!cl || p.hc) && link !== true && (st.s === "claude" || st.s === "ready")) return go("convo");
  const nm = nameOf(mtBase(g) === "en" ? me : g), o = sheet(head(`Talk with someone in ${nameOf(g)}`) + `<ul class="plan"><li>Just speak. When you pause, it shows and <b>says it in ${nameOf(g)}</b>.</li><li>Then they speak, and you see and hear it in ${nameOf(me)}. Every line can be played again, or slowly.</li><li>It keeps listening until you press <b>Stop</b>, so let the other person know. Your browser’s speech service turns speech into words. We don’t keep a recording.</li></ul>${st.s === "get" ? `<p><b>${st.mb ? `${esc(nm)} needs one download of ${st.mb} MB.` : `Your browser needs to download ${esc(nm)} once.`}</b> Use Wi-Fi if you can. After that your phone does the translating itself, even with no signal.</p>` : ""}${cl ? `<p><b>This one needs a signal.</b> Google translates your words, so don’t say anything private.${mtBase(g) === "ak" || mtBase(me) === "ak" ? " There’s no Twi voice yet, so a Swahili voice reads the Twi. It will sound foreign." : ""}</p>` : ""}${st.s === "none" ? `<p><b>This phone can’t translate free speech in ${esc(nameOf(g))} yet.</b> Only our ready-made phrases will work here, so keep it short.</p>` : ""}<div id="hx"></div><button class="btn" id="hs">${st.s === "get" ? `Get ${esc(nm)} and start` : "Start talking"}</button><button class="txt" id="hn" style="width:100%">Not now</button>`);
  const on = () => { p.hf = 1; if (cl) p.hc = 1; save(); shut(); go("convo"); }; $("#hs", o).onclick = () => { ac(); st.s === "get" ? getting(o, st, me, g, on) : on(); }; $("#hn", o).onclick = shut;
}
function talkArrive() {      // opened with ?talk=de, from the Claude app or a shared link
  const q = new URLSearchParams(location.search), g = q.get("talk"), me = q.get("me") || "en"; if (!g) return false; try { history.replaceState(null, "", location.pathname); } catch (e) {} if (g !== "en" && !LG[g] || me !== "en" && !LG[me] || g === me) return false;
  if (!P()) { const p = newPlayer("Me", LG[g]?.h ? g : "es"); p.kid = false; p.skin = HOMELOOK(false); S.players.push(p); S.cur = S.players.length - 1; } if (P().kid) return false; P().me = me; P().th = g; talkWho = "you"; talkLog = []; save(); view.innerHTML = `<p class="boot">Opening ${nameOf(g)}…</p>`; ensure(G()).catch(() => {}).then(() => { go("talk"); if (screen === "talk") convStart(true); }); return true;
}
const canHearSide = c => !cantHear.has(c);
function convo() {
  const p = P(), [me, g] = pairNow(), O = { you: me, them: g }, code = w => w === "you" ? myCode(me) : g === "en" ? "en-GB" : LG[g].code, other = w => w === "you" ? "them" : "you", own = l => l === "en" ? "English" : LG[l].own || LG[l].en;
  let who = talkWho === "them" ? "them" : "you", run = 0, H = {}, idle = 0, quick = 0, worked = false, wake = null, local = false, drafts = 0; phrases().catch(() => {}); warm(g); ac(); Promise.all([ensure(g), ensure(me)]).catch(() => {});
  mtState(me, g).then(s => { local = (s.own || s).s === "ready"; if (s.s === "ready") mtWarm(me, g); });
  const half = w => { const l = O[w], [a, b] = PLAYW[l] || ["Play", "Slowly"]; return `<section class="half ${w}" data-w="${w}"><button class="who" data-sp aria-label="${w === "you" ? "I’m speaking" : "They’re speaking"}, ${nameOf(l)}">${ICON.mic}<b ${attr(l)}>${esc(own(l))}</b><i class="wave" aria-hidden="true"><s></s><s></s><s></s></i></button><div class="big" data-t aria-live="polite" ${attr(l)}></div><div class="hbar"><button data-pl="0" disabled aria-label="Play it in ${nameOf(l)}">${ICON.play}<span ${attr(l)}>${a}</span></button><button data-pl="1" disabled aria-label="Play it slowly in ${nameOf(l)}">${ICON.slow}<span ${attr(l)}>${b}</span></button></div></section>`; };
  view.innerHTML = `<div class="conv ${p.face ? "turned" : ""}"><div class="row"><button class="round" id="cx" aria-label="Leave the conversation">${ICON.x}</button>${S.mute ? spk() : ""}<p class="grow st" id="st" role="status"></p><button class="round" id="cf" aria-pressed="${!!p.face}" aria-label="Turn their half round to face them">${ICON.flip}</button></div>${half("them")}${half("you")}<form class="row" id="cq" hidden><input class="in" id="ci" autocomplete="off" aria-label="Type what was said"><button class="round dk" aria-label="Translate">${ICON.ok}</button></form><div class="cbar"><button id="ct">${ICON.keys}Type</button><button id="cp" class="stop">Stop</button></div></div>`;
  const box = $(".conv"), st = t => { if ($("#st")) $("#st").textContent = t; }, el = w => $(`.half.${w}`);
  const put = (w, t, soft) => { const e = el(w) && $("[data-t]", el(w)); if (!e) return; e.textContent = t; e.classList.toggle("long", t.length > 70); e.classList.toggle("soft", !!soft); e.scrollTop = 0; if (!soft) return; el(w).querySelectorAll("[data-pl]").forEach(b => b.disabled = true); };
  const line = (w, r) => { H[w] = r; put(w, r ? r.t : ""); el(w)?.querySelectorAll("[data-pl]").forEach(b => b.disabled = !r || !sayable(r, O[w])); };      // a finished line, which can be played
  const mode = m => { if (!box.isConnected) return; box.dataset.m = m; box.dataset.w = who; $("#cp").textContent = m === "off" ? "Start" : "Stop"; $("#cp").classList.toggle("stop", m !== "off"); };
  const wait = ms => new Promise(r => setTimeout(r, ms)), quiet = () => { run++; drafts++; hush(); if (listening) { const l = listening; listening = null; try { l.abort(); } catch (e) {} } };
  const tone = () => { const c = ac(); if (!c) return; const o = c.createOscillator(), a = c.createGain(), t = c.currentTime; o.frequency.value = 740; a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(.12, t + .02); a.gain.exponentialRampToValueAtTime(.0001, t + .16); o.connect(a).connect(c.destination); o.start(t); o.stop(t + .18); };
  const hear = (w, onPart) => new Promise((y, n) => {
    if (!SR) return n("off"); const c = code(w); if (!canHearSide(c)) return n("lang"); let r, text = "", part = "", conf = [], t, bad = ""; try { r = new SR(); } catch (e) { return n("off"); }
    r.lang = c; r.interimResults = true; r.continuous = !/Android/i.test(navigator.userAgent); r.maxAlternatives = 1; listening = r; const stop = () => { try { r.stop(); } catch (e) {} }, guard = setTimeout(() => { try { r.abort(); } catch (e) {} fin(); }, 40000);
    let ended = false; const fin = () => { if (ended) return; ended = true; clearTimeout(t); clearTimeout(guard); if (listening === r) listening = null; const s = (text + part).trim(); bad ? n(bad) : s ? y({ t: s, sure: !conf.length || Math.min(...conf) >= .4 }) : n("none"); };
    r.onresult = e => { const h = heardOf(e.results); conf = h.kept.map(x => x[0].confidence).filter(x => x > 0); text = h.full; part = ""; const more = h.part || !conf.length; onPart(text); clearTimeout(t); t = setTimeout(() => { stop(); setTimeout(fin, 1500); }, more ? 2200 : 1300); };
    r.onerror = e => { if (e.error === "language-not-supported") { cantHear.add(c); bad = "lang"; } else if (/not-allowed|service-not-allowed|audio-capture/.test(e.error)) bad = worked ? "tap" : "off"; else if (e.error === "network") bad = "net"; }; r.onend = fin;
    const stuck = setTimeout(() => { bad = "tap"; try { r.abort(); } catch (e) {} fin(); }, 20000); r.onstart = r.onaudiostart = () => clearTimeout(stuck);      // some iPhones don't restart on their own; long enough for a first permission prompt
    try { r.start(); } catch (e) { bad = "tap"; fin(); }
  });
  let next = null, busy = false;      // while they are still talking, show the translation so far (only when the phone itself translates)
  async function draft(w, t) { if (!local || t.split(/\s+/).length < 3 && !noSpace(O[w])) return; next = [w, t, drafts]; if (busy) return; busy = true; while (next) { const [w1, t1, d] = next; next = null; try { const x = await mtText(t1, O[w1], O[other(w1)], 1); if (x && d === drafts && box.isConnected) put(other(w1), x, 1); } catch (e) { break; } } busy = false; }
  const pause = t => { quiet(); mode("off"); st(t); };
  async function handle(text, my) {      // translate what was said, say it out loud, then it's the other person's turn
    const from = who, to = other(who); drafts++; next = null; mode("think"); st("Translating…"); line(from, { t: text }); if (!$(".soft", el(to))) line(to, null), put(to, "…"); let x;
    try { x = await convTranslate(text, O[from], O[to], talkLog.filter(r => r.t).slice(-4).map(r => ({ said: r.from, means: r.t }))); } catch (e) { if (my !== run) return false; line(to, null); if (e?.cloud) { if (e.stop) { pause(e.say); return false; } st(e.say); await wait(3000); return my === run; } st(e && e.code === "rate_limited" ? "Too many at once. Wait a moment." : "That didn’t translate. Please say it again."); await wait(e && e.code === "rate_limited" ? 5000 : 1200); return my === run; }
    box.classList.add("going"); if (my !== run) return false; if (!x) { line(to, null); st("I don’t have that one. Try a shorter way."); await wait(1500); return my === run; }
    if (x.lost) { line(to, null); line(from, null); who = to; mode("think"); st(`I couldn’t follow that. Listening for ${nameOf(O[who])} now. Please say it again.`); await wait(1400); return my === run; }
    const r = { ...x, from: text, w: from, heard: 1 }; talkLog = [...talkLog, r].slice(-20); line(to, r); if (cloudCan(r.t, O[to]) && !canSay(O[to])) cloudWarm(r.t, O[to]); await out(to, false); if (my !== run) return false; who = to; talkWho = who; return true;
  }
  async function out(w, slow) { const r = H[w], t = O[w]; if (!r) return; mode("say"); box.dataset.w = w; st(`Speaking ${nameOf(t)}${slow ? " slowly" : ""}`); const my = run, ok = sayable(r, t) && await sayOut(r, t, slow); if (my !== run) return; if (!ok) { st(`No ${nameOf(t)} voice on this phone. Show them the words.`); await wait(2500); } else await wait(250); }
  async function start() {
    const my = ++run; idle = 0; let beep = true; if (navigator.wakeLock && !wake) navigator.wakeLock.request("screen").then(w => { if (box.isConnected) { wake = w; w.onrelease = () => { wake = null; }; } else w.release(); }).catch(() => {});
    while (my === run && box.isConnected) {
      mode("hear"); st(who === "you" ? "Your turn. Speak now." : `Their turn, in ${nameOf(g)}`); if (beep) tone(); beep = false; const t0 = Date.now();
      try { const x = await hear(who, t => { if (my === run) { worked = true; put(who, t, 1); if (!$(".soft", el(other(who)))) line(other(who), null); draft(who, t); } }); if (my !== run) return; worked = true; idle = quick = 0; if (!await handle(x.t, my)) return; beep = true; }
      catch (e) {
        if (my !== run) return; const ms = Date.now() - t0;
        if (e === "off") { micOff = true; return go("convo"); }
        if (e === "lang") { type(); quiet(); mode("off"); return st(`This browser can’t hear ${nameOf(O[who])}. Type it below, or tap the other half.`); }
        if (e === "tap") return pause("Tap Start to carry on."); if (e === "net") return pause("No connection for listening. Check your signal, then tap Start."); worked = true; idle += ms; if (ms < 700 && ++quick > 3) return pause("Tap Start to carry on."); if (idle > 90000) return pause("Paused because nobody was speaking. Tap Start to carry on."); await wait(ms < 700 ? 400 : 100);
      }
    }
  }
  const type = () => { const f = $("#cq"); f.hidden = false; $("#ci").placeholder = `${micOff ? "Speak or type" : "Type"} in ${nameOf(O[who])}`; };
  const rest = () => { if (micOff) { mode("off"); type(); st(`Next: ${nameOf(O[who])}. Tap the box, then your keyboard’s microphone.`); } };
  $("#cp").onclick = () => { if (box.dataset.m === "off") { if (micOff) return $("#ci").focus(); $("#cq").hidden = true; start(); } else pause("Stopped. The microphone is off."); };
  view.querySelectorAll(".half").forEach(h => h.onclick = async e => {
    const b = e.target.closest("[data-pl]"), w = h.dataset.w; if (b) { if (b.disabled) return; const on = box.dataset.m !== "off"; quiet(); const my = run; await out(w, b.dataset.pl === "1"); if (my !== run) return; if (micOff) return rest(); if (on) start(); else pause("Tap Start to carry on."); return; }
    quiet(); who = talkWho = w; if (micOff) { rest(); $("#ci").focus(); } else { $("#cq").hidden = true; start(); }
  });
  $("#ct").onclick = () => { const f = $("#cq"); if (!f.hidden && !micOff) { f.hidden = true; return start(); } pause("Type what you want to say."); type(); $("#ci").focus(); };
  $("#cq").onsubmit = async e => { e.preventDefault(); const v = $("#ci").value.trim().slice(0, 400); if (!v) return; $("#ci").value = ""; $("#ci").blur(); quiet(); const my = run; const ok = await handle(v, my); if (!ok || my !== run) return; if (micOff) return rest(); if (!canHearSide(code(who))) { type(); mode("off"); st(`Type in ${nameOf(O[who])}, or tap a half to change who’s speaking.`); } else { $("#cq").hidden = true; start(); } }; if (micOff) dictated($("#ci"), () => $("#cq").requestSubmit());
  $("#cf").onclick = () => { p.face = !p.face; save(); box.classList.toggle("turned", p.face); $("#cf").setAttribute("aria-pressed", p.face); }; $("#cx").onclick = () => go("talk");
  const hid = () => { if (document.hidden && box.dataset.m !== "off") pause("Stopped while the screen was away. Tap Start to carry on."); }; document.addEventListener("visibilitychange", hid);
  leave = () => { run++; drafts++; document.removeEventListener("visibilitychange", hid); if (wake) wake.release().catch(() => {}); wake = null; };
  if (micOff) { box.classList.add("nomic"); box.children[0].insertAdjacentHTML("afterend", appWay(me, g)); bindApp(me, g); rest(); } else start();
}

/* Joining what the browser heard. Chrome on Android sends one sentence as a growing list ("hi", "hi where", "hi where is the ..."), each marked finished,
   so adding them up repeats the words. A newer version of the same words replaces the older one; new words are added; a deliberate "no no" stays. */
const heardWords = s => s.trim().split(/\s+/).filter(Boolean), heardKey = w => norm(w) || w;
function heardOnce(s) {      // the same growing repeat inside one piece of text
  let w = heardWords(s), k = w.map(heardKey); const at = (i, n) => k.slice(0, n).every((x, j) => x === k[i + j]);
  const cut = () => { for (let n = Math.floor(k.length / 2); n > 1; n--) if (at(n, n)) return n; return k.length > 4 && k[0] === k[1] && (() => { const q = k.slice(1); for (let n = Math.floor(q.length / 2); n > 1; n--) if (q.slice(0, n).every((x, j) => x === q[n + j])) return true; return false; })() ? 1 : 0; };
  for (let n; n = cut();) { w = w.slice(n); k = k.slice(n); } return w.join(" ");
}
function heardOf(results) {      // { text: finished words, part: words still changing, kept: the entries that count }
  let L = []; const phone = /Android/i.test(navigator.userAgent), all = a => a.map(x => x.t).join(" ");
  for (const x of Array.from(results)) {
    let t = (x[0]?.transcript || "").trim(); const n = norm(t); if (!n) continue; const k = heardWords(t).map(heardKey), e = { t, x, end: x.isFinal };
    const newer = a => { const s = all(a), m = norm(s); if (n.startsWith(m)) return 1; if (m.startsWith(n)) return -1; const q = heardWords(s).map(heardKey), z = Math.min(q.length, k.length); let c = 0; while (c < z && q[c] === k[c]) c++; return c >= (phone ? 1 : 3) && c >= z * .5 ? 1 : 0; };
    let how = 0; for (let i = 0; i < L.length && !how; i++) { how = newer(L.slice(i)); if (how > 0) L = L.slice(0, i); }
    if (how < 0) { if (x.isFinal) L[L.length - 1].end = true; continue; }
    if (L.length && !how) { const q = heardWords(all(L)).map(heardKey); for (let m = Math.min(q.length, k.length); m >= (phone ? 2 : 3); m--) if (q.slice(-m).every((v, j) => v === k[j])) { e.t = t = heardWords(t).slice(m).join(" "); break; } if (!t) continue; }
    L.push(e);
  }
  const done = L.filter(x => x.end), rest = L.filter(x => !x.end); return { text: heardOnce(all(done)), part: all(rest), full: heardOnce(all(L)), kept: L.map(x => x.x) };
}
