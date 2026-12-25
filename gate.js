/* Password gate and this device's random ID. Loaded by gate_boot.js on every page, after board-config.js.
   Saved on this device ("arena-gate-v1"): t = a random ID made here, in = let in, need = whether a password was needed last time.
   Sent to the database: that ID, a device type such as "iPhone" or "Samsung Galaxy A", and the password being tried. Never the device's own name.
   This keeps out visitors, not experts: the game files themselves are public on GitHub. */
(function () {
  "use strict";
  if (window.ArenaGate) return;
  var G = window.__gate || { base: "", open: function () {}, lock: function () {} }, C = window.BOARD_CONFIG || {}, KEY = "arena-gate-v1", mem = null;
  function load() { if (mem) return mem; try { mem = JSON.parse(localStorage.getItem(KEY)); } catch (e) {} return mem = mem || {}; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(load())); } catch (e) {} }
  function token(make) {
    var d = load(); if (!d.t && make) { d.t = Array.prototype.map.call(crypto.getRandomValues(new Uint8Array(32)), function (b) { return (b < 16 ? "0" : "") + b.toString(16); }).join(""); save(); }
    return d.t || null;
  }
  // Android browsers made from Chrome will say the model, like SM-S918B. Only the family is kept, from the fixed list the database also checks.
  // iPhones and iPads never say which model they are, and computers don't say who made them.
  var family = "", asked = navigator.userAgentData && navigator.userAgentData.getHighEntropyValues ? navigator.userAgentData.getHighEntropyValues(["model"]).then(function (h) {
    var m = String(h.model || ""), F = [[/^SM-(T|X|P)/i, "Samsung Galaxy Tab"], [/^SM-S[79]\d\d/i, "Samsung Galaxy S"], [/^SM-A/i, "Samsung Galaxy A"], [/^SM-F/i, "Samsung Galaxy Z"], [/^SM-/i, "Samsung Galaxy"], [/^Pixel/i, "Google Pixel"], [/^moto/i, "Motorola phone"], [/^(Redmi|POCO|Mi |Xiaomi)/i, "Xiaomi phone"], [/^OnePlus/i, "OnePlus phone"]];
    F.some(function (f) { if (f[0].test(m)) { family = f[1]; return true; } });
  }).catch(function () {}) : Promise.resolve();
  function kind() {
    if (family) return family;
    var u = navigator.userAgent;
    if (/iPhone|iPod/.test(u)) return "iPhone"; if (/iPad/.test(u) || (/Mac/.test(u) && navigator.maxTouchPoints > 1)) return "iPad";
    if (/Android/.test(u)) return /Mobile/.test(u) ? "Android phone" : "Android tablet";
    return /CrOS/.test(u) ? "Chromebook" : /Windows/.test(u) ? "Windows computer" : /Mac/.test(u) ? "Mac" : /Linux/.test(u) ? "Linux computer" : "Other device";
  }
  function clear() { mem = {}; try { localStorage.removeItem(KEY); } catch (e) {} }
  var A = window.ArenaGate = { token: token, kind: kind, clear: clear, call: call, ask: function () { var d = load(); d.in = false; d.need = true; save(); show(); } };

  function secret(k) { if (/^sb_secret_/.test(k)) return true; if (!/^eyJ/.test(k)) return false; try { return JSON.parse(atob(k.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).role !== "anon"; } catch (e) { return true; } }
  var url = String(C.url || "").trim().replace(/\/+$/, "");
  A.ready = !!(/^https?:\/\/[^\/]+$/.test(url) && C.key && C.owner && C.contact && !secret(C.key));
  function call(fn, body) {
    return fetch(url + "/rest/v1/rpc/" + fn, { method: "POST", headers: { "Content-Type": "application/json", apikey: C.key }, body: JSON.stringify(body || {}), credentials: "omit", referrerPolicy: "no-referrer" }).then(function (r) {
      return r.json().catch(function () { return null; }).then(function (j) { if (!r.ok) throw new Error((j && j.message) || "offline"); return j; }); }, function () { throw new Error("offline"); });
  }
  if (!window.__gate) return;                       // the parents' page uses the ID but has no password screen
  if (!A.ready) { var d0 = load(); if (d0.need || d0.in) { delete d0.need; delete d0.in; save(); } G.open(); return; }   // not set up, or switched off
  check();

  function check() {
    return call("gb_gate", { p_device: token() }).then(function (r) {
      down = false; var d = load(); d.need = r.need; d.in = r.in; save();
      if (!r.need || r.in) pass(); else show();
    }, function () { if (G.locked) { down = true; show(); say("Can’t reach the games right now. Check your internet, then press Go."); } });
  }
  var host = null, msg = null, input = null, wrong = 0, down = false;
  function pass() { if (host) { host.remove(); host = null; } if (document.body) document.body.inert = false; G.open(); }
  function say(t) { if (msg) msg.textContent = t; }
  function show() {
    if (host) return;
    if (!document.body) { document.addEventListener("DOMContentLoaded", show, { once: true }); return; }
    G.lock(); document.body.inert = true;
    host = document.createElement("div"); host.id = "arena-gate"; host.style.cssText = "position:fixed;inset:0;z-index:2147483647;touch-action:auto";
    ["keydown", "keyup", "keypress", "pointerdown", "pointerup", "mousedown", "mouseup", "touchstart", "touchend", "touchmove", "click"].forEach(function (ev) { host.addEventListener(ev, function (e) { e.stopPropagation(); }); });
    var r = host.attachShadow({ mode: "open" });
    r.innerHTML = '<style>*{box-sizing:border-box}.w{position:absolute;inset:0;overflow:auto;display:grid;background:#ffc928;color:#24104a;font:17px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;padding:max(16px,env(safe-area-inset-top)) 16px max(16px,env(safe-area-inset-bottom));-webkit-user-select:text;user-select:text}' +
      '.in{margin:auto;width:100%;max-width:400px}form{background:#5b2fc0;border-radius:36px;padding:18px;box-shadow:inset 0 -9px 0 #0003,inset 0 5px 0 #fff3}' +
      '.s{background:#0d0a1c;color:#fff3cf;border-radius:18px;padding:20px 18px 14px}h1{margin:0 0 12px;font-size:27px;line-height:1.1;font-weight:800}label{display:block}' +
      'input{width:100%;min-height:56px;font:700 21px/1.2 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#24104a;background:#fff6da;border:0;border-radius:12px;padding:10px 14px}' +
      'input:focus-visible{outline:4px solid #ffc928;outline-offset:2px}.m{min-height:46px;margin:10px 0 0;font-size:16px;line-height:1.4;color:#ffd98a}' +
      '.k{display:flex;justify-content:space-between;align-items:center;padding:16px 20px 10px}.d{width:62px;height:62px;background:linear-gradient(#24104a,#24104a) 50%/21px 100% no-repeat,linear-gradient(#24104a,#24104a) 50%/100% 21px no-repeat}' +
      'button{width:84px;height:84px;border:0;border-radius:50%;background:#d3182c;color:#fff;font:800 22px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;box-shadow:inset 0 -7px 0 #0004;cursor:pointer}button:active{transform:translateY(2px);box-shadow:inset 0 -3px 0 #0004}button:disabled{opacity:.6;cursor:progress}' +
      'button:focus-visible,a:focus-visible{outline:4px solid #24104a;outline-offset:3px}button:focus-visible{outline-color:#fff6da}p.n{margin:16px 6px 0;font-size:15px}a{color:inherit;font-weight:700}' +
      '@media(orientation:landscape) and (max-height:480px){.in{max-width:680px}form{display:flex;gap:16px}.s{flex:1;padding:14px 16px 8px}.k{padding:0 12px;align-content:center}.d{display:none}.m{min-height:24px;margin-top:8px}p.n{margin-top:10px}}</style>' +
      '<div class="w"><div class="in" role="dialog" aria-modal="true" aria-labelledby="t"><form novalidate><div class="s"><h1 id="t"><label for="p">What’s the password?</label></h1><input id="p" type="text" maxlength="60" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="go" aria-describedby="m"><p class="m" id="m" role="status"></p></div><div class="k"><i class="d"></i><button>Go</button></div></form>' +
      '<p class="n">You only do this once on this device. To remember it, we save a random ID, the kind of device (<span id="kd"></span>), the password used and the days you visit. <a target="_blank" rel="noopener">For parents: what we save</a></p></div></div>';
    var q = function (s) { return r.querySelector(s); }, f = q("form"), b = q("button"), k = kind();
    msg = q("#m"); input = q("#p"); q("a").href = G.base + "parents.html"; asked.then(function () { k = kind(); q("#kd").textContent = k; });
    f.onsubmit = function (e) {
      e.preventDefault(); var v = input.value; if (!v.trim()) { if (down) { say("Checking…"); check().then(function () { if (host && !down) say(""); }); return; } say("Type the password first."); input.focus(); return; }
      b.disabled = true; say("Checking…");
      call("gb_enter", { p_device: token(true), p_kind: k, p_password: v }).then(function (x) {
        b.disabled = false;
        if (x.ok) { return check(); }
        if (x.why === "busy") { say("Too many wrong tries just now. Try again in an hour."); return; }
        wrong++; say(wrong < 3 ? "That’s not it. Check the spelling and try again." : "Still not right. Ask the person who sent you the link."); input.select(); input.focus();
      }).catch(function () { b.disabled = false; say("Can’t reach the games right now. Check your internet, then press Go."); });
    };
    document.documentElement.appendChild(host); input.focus({ preventScroll: true });
  }
})();
