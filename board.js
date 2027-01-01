/* Leaderboard for every game. Loaded by a small loader in each page (offline-games/tools/build.py).
   Nothing is sent or saved until a player joins. Joining saves on this device: the nickname, the player's secret and which games it is used for.
   Sent to the database: nickname, invite code from the link, best score, and this device's random ID and type (see gate.js). Never the name typed inside a game, never an age. */
(function () {
  "use strict";
  var SLUG = window.__board && window.__board.slug, C = window.BOARD_CONFIG || {}, KEY = "arena-board-v1";
  function service(k) { try { return JSON.parse(atob(k.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).role !== "anon"; } catch (e) { return true; } }
  var ready = /^https?:\/\/[^\/]+$/.test(String(C.url || "").replace(/\/+$/, "")) && C.key && C.owner && C.contact;
  if (!SLUG || !ready || !window.ArenaGate || /^sb_secret_/.test(C.key) || (/^eyJ/.test(C.key) && service(C.key))) return;
  var API = C.url.replace(/\/+$/, "") + "/rest/v1/rpc/";

  function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function js(k) { try { return JSON.parse(ls(k) || "null") || {}; } catch (e) { return {}; } }
  function sum(o) { var t = 0; for (var k in o || {}) t += +o[k] || 0; return t; }
  function top(o, f) { var b = 0; for (var k in o || {}) b = Math.max(b, +(o[k] && o[k][f]) || 0); return b; }
  function num(k) { return function () { return +ls(k) || 0; }; }
  function lantern() { var f = js("lantern-isles-family-v1"); return { id: f.cur || "", s: (f.data && f.data[f.cur]) || {} }; }
  // each game's score, read from the progress it already saves on this device: [name, what the number is, how to read it]
  var GAMES = {
    "giant-tiny": ["Giant Tiny", "Cup stars", function () { var s = js("giant-tiny-v1").stars || {}, n = 0; for (var k in s) n += s[k]; return n; }],
    "road-sky-sea": ["Va Va Vroosh", "Career stars", function () { var s = js("road-sky-sea-v1").stars || {}, n = 0; for (var k in s) n += s[k]; return n; }],
    "guess-it-test-it": ["Guess It, Test It", "Best science fair", function () { return js("guess-it-test-it-v1").top; }],
    "spell-it-back": ["Spell It Back", "Best five words", function () { return js("spell-it-back-v1").best; }],
    "salt-for-gold": ["Salt for Gold", "Best trade journey", function () { return js("salt-for-gold-v1").top; }],
    "shake-on-the-price": ["Shake on the Price", "Best market day", function () { return js("shake-on-the-price-v1").best; }],
    "words-born": ["Where Words Were Born", "Best five words", function () { return js("words-born-v1").best; }],
    "trust-or-trick": ["Trust or Trick", "Best quick web", function () { return js("trust-or-trick-v1").best; }],
    "anchor-leg": ["Anchor Leg", "Season stars", function () { return js("anchor-leg-v1").score; }],
    "riddim-relay": ["Riddim Relay", "Best solo score", function () { return js("riddim-relay-v1").best; }],
    "original-zion": ["Original Zion", "Medals earned", function () { return js("original-zion-v1").score; }],
    "ludo": ["Ludo Yard", "Games won", function () { return js("ludo-yard-v1").won; }],
    "chess": ["Original Zion Chess", "Crowns", function () { return js("arena-chess-v1").crowns; }],
    "reggae-tycoon": ["Reggae Tycoon", "Best Daily Tour", function () { return js("rt-daily").best; }],
    "domino-yard": ["Domino Yard", "Hands won", function () { return js("domino-yard-v1").handsWon; }],
    "lantern-isles": ["Count with Shyla", "Stars", function () { return lantern().s.stars; }],
    "glimbs": ["Body Quiz", "XP", function () { return js("glimbs-v1").xp; }],
    "phosphor-rally": ["Neon Tennis", "Wins", function () { return js("phosphor-rally-v1").wins; }],
    "glowline": ["Glow Paddle", "XP", function () { return js("glowline-v1").xp; }],
    "reflex-lab-gamer": ["Gamer Reflex", "Stars", function () { return sum((js("reflex.one.v1").stars ? js("reflex.one.v1") : js("reflexlab.gamer.v1")).stars); }],
    "focus-reps": ["Focus Gym", "Best daily score", function () { return top(js("ironvale-focus-reps-v1").days, "score"); }],
    "reflex-lab": ["Mind & Reflex Trainer", "Stars", function () { return sum((js("reflex.one.v1").stars ? js("reflex.one.v1") : js("reflexlab.ironvale.v1")).stars); }],
    "daily-lab": ["Daily Dare", "Best daily score", function () { return top((js("reflex.one.v1").daily ? js("reflex.one.v1") : js("dailylab.ironvale.v1")).daily, "score"); }],
    "club-season": ["Gym Squads", "Best reflex round", function () { return top(js("clubseason.ironvale.v1").reflex, "score"); }],
    "dub-blocks": ["Speaker Stack", "Best score", num("dubblocks_best_all")],
    "sound-yard": ["Reggae Match", "Best daily game", num("soundyard_daily_best_all")],
    "riddim-rush": ["Reggae Run", "Best score", num("riddimrush_best_all")],
    "sound-man": ["Reggae Crew", "Best clash day", num("soundman_best_all")]
  };
  var G = GAMES[SLUG]; if (!G) return;
  var MATHS = SLUG === "lantern-isles";
  function score() { try { return Math.max(0, Math.floor(+G[2]() || 0)); } catch (e) { return 0; } }

  /* ---- who is playing: ids = nicknames on this device, use = which nickname each game (and family member) uses ---- */
  function load() { var d = js(KEY); d.ids = d.ids || {}; d.use = d.use || {}; d.sent = d.sent || {}; return d; }
  function store(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); return true; } catch (e) { return false; } }
  function seat() { return SLUG + "|" + (MATHS ? lantern().id : ""); }
  function me() { var d = load(), id = d.use[seat()]; return id && d.ids[id] ? { id: id, s: d.ids[id].s, n: d.ids[id].n, c: d.ids[id].c } : null; }
  function forget(id) { var d = load(); delete d.ids[id]; for (var k in d.use) if (d.use[k] === id) delete d.use[k]; for (k in d.sent) if (k.indexOf(id) === 0) delete d.sent[k]; store(d); }
  function sit(id) { var d = load(); d.use[seat()] = id; store(d); }

  function dev(body, make) { body.p_device = ArenaGate.token(make); if (make) body.p_kind = ArenaGate.kind(); return body; }   // a nickname belongs to one device
  function call(fn, body, keep) {
    var h = { "Content-Type": "application/json", apikey: C.key };
    return fetch(API + fn, { method: "POST", headers: h, body: JSON.stringify(body || {}), keepalive: !!keep, credentials: "omit", referrerPolicy: "no-referrer" }).then(function (r) {
      return r.text().then(function (t) { var j = null; try { j = JSON.parse(t); } catch (e) {} if (!r.ok) throw new Error((j && j.message) || "offline"); return j; });
    }, function () { throw new Error("offline"); });
  }
  var busy = false, lastTry = 0;
  function push(force) {
    var m = me(), n = score(); if (!m || busy || !n) return Promise.resolve();
    var k = m.id + "|" + SLUG; if ((load().sent[k] || 0) >= n) return Promise.resolve();
    if (!force && Date.now() - lastTry < 20000) return Promise.resolve();
    busy = true; lastTry = Date.now();
    return call("gb_score", dev({ p_id: m.id, p_secret: m.s, p_game: SLUG, p_score: n }, true), true).then(function (best) { var d = load(); if (d.ids[m.id]) { d.sent[k] = Math.max(n, +best || 0); store(d); } }, function (e) { if (e.message === "unknown_player") forget(m.id); if (e.message === "signed_out" || e.message === "game_locked") ArenaGate.ask(); })
      .then(function () { busy = false; });
  }
  setInterval(push, 5000); addEventListener("online", function () { push(true); });
  document.addEventListener("visibilitychange", function () { if (document.hidden) push(true); });

  /* ---- the sheet ---- */
  var SAY = { taken: "Someone already has that nickname on another device. Try another.", not_allowed: "That nickname isn’t allowed. Try another.", bad_nickname: "Use 3 to 16 letters, numbers or spaces.", too_many_numbers: "Use 3 numbers at most.",
    made_up_only: "This game only uses the ready-made nicknames.", busy: "Lots of people are joining right now. Try again in an hour.", unknown_player: "That nickname has been deleted.", other_device: "That nickname belongs to another device.", signed_out: "Type the password to carry on.", game_locked: "This game is locked right now.", offline: "Can’t reach the leaderboard. Check your internet and try again.", storage: "This browser isn’t letting the game save. Turn off private browsing, then try again." };
  function why(e) { if (e.message === "signed_out" || e.message === "game_locked") { if (open) open.close(); ArenaGate.ask(); } return SAY[e.message] || SAY.offline; }
  var open = null, S = {};
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function add(p) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) p.appendChild(arguments[i]); return p; }
  function btn(text, cls, fn) { var b = el("button", "b " + (cls || ""), text); b.type = "button"; b.onclick = fn; return b; }
  function link(text, href) { var a = el("a", "", text); a.href = href; a.target = "_blank"; a.rel = "noopener"; return a; }
  function para(text, cls) { return el("p", cls || "", text); }
  function fmt(n) { return Number(n).toLocaleString("en-GB"); }
  function day(s) { return new Date(s + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }); }

  var CSS = '*{box-sizing:border-box}[hidden]{display:none!important}.bg{position:absolute;inset:0;background:rgba(4,6,12,.66)}' +
    '.sh{position:absolute;left:0;right:0;bottom:0;margin:0 auto;max-width:460px;max-height:94%;overflow:auto;background:#161b2c;color:#f3f5ff;font:16px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;text-align:left;border-radius:22px 22px 0 0;padding:20px 20px calc(20px + env(safe-area-inset-bottom))}' +
    '@media(min-width:560px){.sh{bottom:auto;top:50%;transform:translateY(-50%);border-radius:22px}}' +
    '.hd{display:flex;align-items:center;gap:12px;margin-bottom:10px}h2{margin:0;flex:1;font-size:21px;line-height:1.2;outline:none}p{margin:0 0 12px}a{color:#a9c4ff}' +
    '.x{width:44px;height:44px;margin:-6px -8px -6px 0;border:0;border-radius:50%;background:transparent;color:inherit;font-size:22px;cursor:pointer}' +
    '.b{display:block;width:100%;min-height:48px;margin-top:10px;font:600 16px/1.2 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;border-radius:12px;border:1px solid #56608a;background:transparent;color:inherit;cursor:pointer;padding:12px}' +
    '.p{background:#f3f5ff;color:#10142a;border-color:#f3f5ff}.d{color:#ffb3b3;border-color:#a35b6b}.b:disabled{opacity:.55;cursor:default}' +
    '.x:focus-visible,.b:focus-visible,input:focus-visible,a:focus-visible{outline:3px solid #8fb4ff;outline-offset:2px}' +
    'label{display:block;font-weight:600;font-size:15px;margin:12px 0 6px}input[type=text],input[type=number]{width:100%;font:inherit;color:inherit;background:#0c101d;border:1px solid #56608a;border-radius:12px;padding:12px 14px}' +
    '.ck{display:flex;gap:10px;align-items:flex-start;font-weight:400}.ck input{width:22px;height:22px;margin:1px 0 0;flex:none}' +
    '.m{min-height:22px;margin:8px 0 0;font-size:15px;color:#ffd7a0}.n{font-size:14px;color:#b4bcdc}.sub{display:flex;justify-content:space-between;font-size:14px;color:#b4bcdc;padding:0 10px 4px}' +
    'ol{list-style:none;margin:0 0 12px;padding:0;max-height:44vh;overflow:auto}li{display:flex;gap:12px;padding:9px 10px;border-radius:10px;font-variant-numeric:tabular-nums}li:nth-child(odd){background:#1d2338}li.me{background:#f3f5ff;color:#10142a;font-weight:700}' +
    'li i{font-style:normal;min-width:28px}li b{flex:1;font-weight:inherit;overflow-wrap:anywhere}ul{margin:0 0 12px;padding-left:20px}ul li{display:list-item;padding:3px 0;background:none!important}' +
    '.pick{display:grid;grid-template-columns:1fr 1fr;gap:8px}.pick .b{margin:0;padding:10px 6px;font-size:15px}.pick .on{background:#f3f5ff;color:#10142a;border-color:#f3f5ff}';

  function show() {
    if (open) return;
    var back = document.activeElement, host = document.createElement("div"); host.className = "gbd-host"; host.style.cssText = "position:fixed;inset:0;z-index:2147483646;touch-action:auto";
    ["keydown", "keyup", "keypress", "pointerdown", "pointerup", "mousedown", "mouseup", "touchstart", "touchend", "touchmove", "click"].forEach(function (ev) { host.addEventListener(ev, function (e) { if (ev === "keydown" && e.key === "Escape") close(); e.stopPropagation(); }); });
    var r = host.attachShadow({ mode: "open" }), st = el("style"); st.textContent = CSS;
    var bg = el("div", "bg"), sh = el("div", "sh"), hd = el("div", "hd"), h = el("h2"), x = el("button", "x", "✕"), body = el("div"), msg = el("p", "m");
    sh.setAttribute("role", "dialog"); sh.setAttribute("aria-modal", "true"); sh.setAttribute("aria-labelledby", "t"); h.id = "t"; h.tabIndex = -1; x.type = "button"; x.setAttribute("aria-label", "Close"); msg.setAttribute("role", "status");
    function close() { if (!open) return; open = null; host.remove(); if (back && back.focus) back.focus(); }
    bg.onclick = x.onclick = close; add(hd, h, x); add(sh, hd, body, msg); add(r, st, bg, sh); document.body.appendChild(host);
    open = { close: close, view: function (title) { h.textContent = title; body.textContent = ""; msg.textContent = ""; sh.scrollTop = 0; h.focus({ preventScroll: true }); return body; }, msg: function (t) { msg.textContent = t || ""; } };
    S = {}; board();
  }
  function on(o) { return open === o; }   // the sheet may have been closed while waiting for the internet

  function board() {
    var o = open, b = o.view(G[0] + " leaderboard"), m = me(), list = add(el("div"), para("Getting the scores…", "n"));
    add(b, list);
    if (m) {
      add(b, btn("My nickname and scores", "", mine));
    } else {
      add(b, btn("Join with a nickname", "p", join));
    }
    add(b, add(el("p", "n"), link("For parents: how this works", "../parents.html")));
    b.lastChild.style.margin = "14px 0 0";
    push(true).then(function () { return call("gb_board", dev({ p_game: SLUG, p_id: m ? m.id : null })); }).then(function (d) {
      if (!on(o) || !list.isConnected) return; list.textContent = "";
      if (m && !me()) { board(); o.msg(SAY.unknown_player); return; }
      if (!d.top.length) { add(list, para(m ? "No scores yet. Play a round and yours will be first." : "No scores yet. Join and yours could be first.")); return; }
      var ol = el("ol"); d.top.forEach(function (q) { var li = el("li", q.me ? "me" : ""); add(li, el("i", "", String(q.r)), el("b", "", q.n + (q.me ? " (you)" : "")), el("span", "", fmt(q.s))); add(ol, li); });
      add(list, add(el("div", "sub"), el("span", "", d.total === 1 ? "1 player" : fmt(d.total) + " players"), el("span", "", G[1])), ol);
      if (d.me && !d.top.some(function (q) { return q.me; })) add(list, para("You are number " + fmt(d.me.r) + " with " + fmt(d.me.s) + "."));
      else if (m && !d.me) add(list, para("Your score shows here after you’ve played a round."));
    }, function (e) { if (on(o) && list.isConnected) { list.textContent = ""; add(list, para(why(e))); } });
  }

  function join() {
    var d = load(), had = Object.keys(d.ids).filter(function (id) { return !MATHS || (d.ids[id].m && !Object.keys(d.use).some(function (k) { return k.indexOf(SLUG + "|") === 0 && d.use[k] === id; })); });
    if (!had.length || S.fresh) return age();
    var b = open.view("Which nickname?");
    add(b, para("Your best score in " + G[0] + " will go on its leaderboard."));
    had.forEach(function (id) { add(b, btn("Use " + d.ids[id].n, "p", function () { sit(id); board(); })); });
    add(b, btn("Get a new nickname", "", function () { S.fresh = 1; age(); }));
  }
  function age() {
    var a = MATHS ? lantern().s.age : null;
    if (a === "14" || a === "18") { S.child = false; return pick(); }
    if (a) { S.child = true; return grownup(); }
    var b = open.view("How old are you?");
    add(b, btn("13 or over", "p", function () { S.child = false; pick(); }), btn("Under 13", "p", function () { S.child = true; grownup(); }));
    add(b, para("We don’t save your answer.", "n")); b.lastChild.style.margin = "12px 0 0";
  }
  function facts(list) { var u = el("ul"); list.forEach(function (t) { add(u, el("li", "", t)); }); return u; }
  function grownup() {
    var b = open.view("Ask a grown-up"), y = el("input"), c = el("input"), l1 = el("label", "", "Grown-up: the year you were born"), l2 = el("label", "ck");
    y.type = "text"; y.inputMode = "numeric"; y.maxLength = 4; y.autocomplete = "off"; y.id = "y"; l1.htmlFor = "y"; c.type = "checkbox";
    add(b, para("A parent or guardian needs to say yes before a child under 13 joins."), facts(["Other players see a made-up nickname and a score. Nothing else.", "We save the nickname, best scores, the invite code from the link, and the days they joined and last played.", "We also save a random ID for this device and its type, like iPhone, so nobody else can use the nickname, and which games it opens, when, for how long and from which country. That history is deleted after 30 days.", "There’s no chat, no adverts and no messages.", "You can delete it all from this screen at any time."]),
      add(el("p"), link("Read the full note for parents", "../parents.html")), l1, y, add(l2, c, el("span", "", "I’m this child’s parent or guardian, and I agree to them joining.")),
      btn("Continue", "p", function () {
        var n = new Date().getFullYear() - (+y.value || 0);
        if (!/^\d{4}$/.test(y.value) || n < 19 || n > 110) { open.msg("A grown-up needs to fill this in."); y.focus(); return; }
        if (!c.checked) { open.msg("Tick the box if you agree."); c.focus(); return; } pick();
      }), btn("Not now", "", board));
    add(b, para("We don’t save the year.", "n")); b.lastChild.style.margin = "12px 0 0";
  }
  function pick() {
    var o = open, made = MATHS || S.child, b = o.view("Pick a nickname"), grid = el("div", "pick"), chosen = "", input = null, code = el("input"), lc = el("label", "", "Invite code, if you have one"), go;
    function names() {
      grid.textContent = ""; chosen = ""; o.msg("");
      call("gb_names").then(function (ns) { if (!on(o) || !grid.isConnected) return; grid.textContent = ""; ns.forEach(function (n) { var x = btn(n, "", function () { chosen = n; o.msg(""); if (input) input.value = n; Array.prototype.forEach.call(grid.children, function (k) { k.classList.toggle("on", k === x); k.setAttribute("aria-pressed", k === x); }); }); x.setAttribute("aria-pressed", "false"); add(grid, x); }); }, function (e) { if (on(o)) o.msg(why(e)); });
    }
    if (!made) {
      var l = el("label", "", "Type one, or tap one below"); input = el("input"); input.type = "text"; input.maxLength = 16; input.id = "k"; input.autocomplete = "off"; input.spellcheck = false; l.htmlFor = "k"; l.style.marginTop = "0";
      input.oninput = function () { Array.prototype.forEach.call(grid.children, function (k) { k.classList.toggle("on", k.textContent === input.value); }); };
      add(b, para("Everyone can see it, so don’t use your real name."), l, input); input.style.marginBottom = "10px";
    }
    code.type = "text"; code.maxLength = 12; code.id = "c"; code.autocomplete = "off"; code.autocapitalize = "none"; code.spellcheck = false; code.value = invited(); lc.htmlFor = "c";
    go = btn("Join", "p", function () {
      var n = input ? input.value.trim() : chosen; if (!n) { o.msg(input ? "Type a nickname or tap one." : "Tap the nickname you like."); return; }
      if (!store(load())) { o.msg(SAY.storage); return; }   // without a saved secret the player could never delete their score
      go.disabled = true; o.msg("Joining…");
      call("gb_join", dev({ p_nick: n, p_code: code.value || null, p_game: SLUG }, true)).then(function (r) {
        var d = load(); d.ids[r.id] = { s: r.secret, n: r.nickname, m: r.made_up, c: r.code }; d.use[seat()] = r.id; store(d); lastTry = 0; if (on(o)) board(); else push(true);
      }, function (e) { if (!on(o)) return; go.disabled = false; if (e.message === "taken" && !input) names(); o.msg(why(e)); });
    });
    add(b, grid, btn("Show me different ones", "", names), lc, code, go);
    if (!S.child) add(b, para("By joining you agree to your nickname and best scores showing on the leaderboard. We also save your invite code, the days you joined and last played, a random ID for this device and its type, and the country you play from. The ID is there so nobody else can use your nickname. You can delete it all at any time.", "n"));
    if (!S.child) b.lastChild.style.margin = "12px 0 0";
    names();
  }
  function mine() {
    var o = open, m = me(); if (!m) return board();
    var b = o.view(m.n), box = add(el("div"), para("Getting your details…", "n")); add(b, box);
    call("gb_mine", { p_id: m.id, p_secret: m.s }).then(function (d) {
      if (!on(o) || !box.isConnected) return; box.textContent = "";
      add(box, para("This is everything saved online about this nickname:"), facts(["Nickname: " + d.nickname].concat(d.scores.map(function (s) { return s.game + ": " + fmt(s.score); }), ["Invite code: " + (d.code || "none"), "Joined: " + day(d.joined), "Last played: " + day(d.last_played)])));
    }, function (e) { if (!on(o) || !box.isConnected) return; if (e.message === "unknown_player") { forget(m.id); board(); } box.textContent = ""; o.msg(why(e)); });
    var del = btn("Delete my nickname and scores", "d", function () {
      del.hidden = true; add(ask, para("Delete " + m.n + " and all its scores? This can’t be undone. Your progress in the game stays."),
        btn("Yes, delete", "d", function (e) { var y = e.target; y.disabled = true; o.msg("Deleting…"); call("gb_delete", { p_id: m.id, p_secret: m.s }).then(null, function (e2) { if (e2.message !== "unknown_player") throw e2; }).then(function () { forget(m.id); if (on(o)) { board(); o.msg("Deleted."); } }, function (e2) { if (on(o)) { y.disabled = false; o.msg(why(e2)); } }); }),
        btn("Keep it", "", function () { ask.textContent = ""; del.hidden = false; }));
    }), ask = el("div");
    add(b, del, ask, btn("Stop using it in " + G[0], "", function () { var d = load(); delete d.use[seat()]; store(d); board(); }), btn("Back to the leaderboard", "", board));
    add(b, para("If nobody plays for about six months, the nickname and its scores are deleted.", "n")); b.lastChild.style.margin = "12px 0 0";
  }
  function invited() { return (window.__board && window.__board.code) || ""; }
  // the code to put on links this player shares, so their friends count towards the same invite
  window.GameBoard = { show: show, code: function () { var m = me(); return (m && m.c) || invited(); } };
})();
