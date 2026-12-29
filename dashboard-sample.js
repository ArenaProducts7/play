/* Made-up numbers for trying the dashboard: dashboard.html?sample=1, and the pinned copy in Claude until it is connected. Nothing here is real and nothing is saved. */
(function () {
  "use strict";
  var G = [["anchor-leg","Anchor Leg"],["chamelingo","Hiyalingo"],["chess","Original Zion Chess"],["club-season","Gym Squads"],["daily-lab","Daily Dare"],["domino-yard","Domino Yard"],["dub-blocks","Speaker Stack"],["focus-reps","Focus Gym"],["glimbs","Body Quiz"],["glowline","Glow Paddle"],["guess-it-test-it","Guess It, Test It"],["lantern-isles","Count with Shyla"],["ludo","Ludo Yard"],["original-zion","Original Zion"],["phosphor-rally","Neon Tennis"],["reflex-lab-gamer","Gamer Reflex"],["reflex-lab","Mind & Reflex Trainer"],["reggae-tycoon","Reggae Tycoon"],["riddim-relay","Riddim Relay"],["riddim-rush","Reggae Run"],["salt-for-gold","Salt for Gold"],["shake-on-the-price","Shake on the Price"],["sound-man","Reggae Crew"],["sound-yard","Reggae Match"],["spell-it-back","Spell It Back"],["trust-or-trick","Trust or Trick"],["words-born","Where Words Were Born"]].map(function (g) { return { slug: g[0], name: g[1] }; });
  var seed = 7, r = function (n) { seed = (seed * 16807) % 2147483647; return seed % n; }, now = Date.now(), day = function (n) { return new Date(now - n * 864e5).toISOString().slice(0, 10); };
  var kinds = ["iPhone", "Samsung Galaxy S", "Samsung Galaxy A", "iPad", "Windows computer", "Google Pixel", "Mac", "Android phone"], names = ["Brave Otter 27", "Sunny Fox 8", "Bass Queen", "Quick Heron 51", "Selecta 7", "Lucky Panda 14"];
  var dev = kinds.map(function (k, i) { return { id: "a" + (3 + i) + "f" + i + "0000-0000-4000-8000-00000000000" + i, kind: k, "in": i !== 6, pass: i % 3 ? "p1" : "p2", first: day(26 - i * 2), last: day(i > 5 ? i : 0), mins: 12 + r(150) }; });
  var plays = [], visits = [], back = {};
  for (var d = 29; d >= 0; d--) G.forEach(function (g, i) { var v = r(5) + (i % 4 === 0 ? 3 : 0) + (d % 7 < 2 ? 3 : 0) - 1; if (v > 0) plays.push({ d: day(d), g: g.slug, v: v, s: v * (120 + r(500)) }); });
  for (var k = 0; k < 60; k++) visits.push({ g: G[r(16)].slug, d: dev[r(8)].id, at: new Date(now - k * 9e6 - r(5e6)).toISOString(), s: 40 + r(1500), c: ["GB", "GB", "JM", "US"][k % 4] });
  G.forEach(function (g) { var n = 2 + r(7); back[g.slug] = { k: n, b: r(n + 1), s: 200 }; });
  var D = { today: day(0), games: G, back: back, plays: plays, visits: visits, places: plays.map(function (p, i) { return { d: p.d, c: ["GB", "GB", "JM", "US"][i % 4], v: p.v }; }), devices: dev, gate: { need: true, on: true },
    live: [{ g: "domino-yard", d: dev[0].id, at: new Date(now - 11 * 6e4).toISOString() }, { g: "riddim-rush", d: dev[1].id, at: new Date(now - 4 * 6e4).toISOString() }, { g: "chamelingo", d: dev[3].id, at: new Date(now - 26 * 6e4).toISOString() }],
    locks: { "sound-man": { mode: "password", has: true, changed: day(3), "in": 2 } }, problems: [],
    passwords: [{ id: "p1", label: "Everyone", on: true, changed: day(20) }, { id: "p2", label: "Family", on: true, changed: day(9) }], invites: [{ code: "k7m2qx", label: "WhatsApp family group", made: day(12) }],
    players: names.map(function (n, i) { var s = {}; s[G[i * 2 + 1].slug] = 40 + r(900); s[G[i + 4].slug] = 40 + r(900); return { id: "n" + i, n: n, code: i % 2 ? "k7m2qx" : null, device: dev[i].id, joined: day(24 - i * 3), last: day(i), scores: s }; }) };
  function drop(a, f) { for (var i = a.length; i--;) if (f(a[i])) a.splice(i, 1); }
  var one = function (a, id) { return a.filter(function (x) { return x.id === id; })[0]; }, DO = {
    gb_owner_report: function () { return D; }, gb_owner_live: function () { return D.live; },
    gb_owner_lock: function (b) { var l = D.locks[b.p_game] = D.locks[b.p_game] || { "in": 0 }; l.mode = b.p_mode; if (b.p_password) { l.has = true; l.changed = day(0); } return true; },
    gb_owner_lock_again: function (b) { D.locks[b.p_game]["in"] = 0; return 1; }, gb_owner_problems_clear: function (b) { drop(D.problems, function (p) { return p.g === b.p_game; }); return 1; },
    gb_owner_gate: function (b) { D.gate = { need: b.p_on, on: b.p_on }; return b.p_on; },
    gb_owner_password: function (b) { if (b.p_id) { one(D.passwords, b.p_id).label = b.p_label; return b.p_id; } D.passwords.unshift({ id: "p" + Math.random(), label: b.p_label, on: true, changed: day(0) }); return 1; },
    gb_owner_password_on: function (b) { one(D.passwords, b.p_id).on = b.p_on; return true; }, gb_owner_password_delete: function (b) { drop(D.passwords, function (p) { return p.id === b.p_id; }); return true; },
    gb_owner_sign_out: function (b) { var n = 0; dev.forEach(function (x) { if (x["in"] && (x.id === b.p_device || x.pass === b.p_password)) { x["in"] = false; n++; } }); return n; },
    gb_owner_delete_device: function (b) { drop(D.players, function (p) { return p.device === b.p_device; }); [D.visits, D.live].forEach(function (a) { drop(a, function (v) { return v.d === b.p_device; }); }); drop(dev, function (x) { return x.id === b.p_device; }); return true; },
    gb_owner_delete_player: function (b) { drop(D.players, function (p) { return p.id === b.p_id; }); return true; },
    gb_owner_invite: function (b) { D.invites.unshift({ code: "x" + (10000 + r(89999)), label: b.p_label, made: day(0) }); return 1; }, gb_owner_delete_invite: function (b) { drop(D.invites, function (i) { return i.code === b.p_code; }); D.players.forEach(function (p) { if (p.code === b.p_code) p.code = null; }); return true; } };
  window.DASH = { note: "Press anything you like. Nothing you change here reaches the games.", games: G, notest: true, site: "https://arenaproducts7.github.io/play/", rpc: function (fn, b) { return Promise.resolve(JSON.parse(JSON.stringify(DO[fn](b)))); } };
})();
