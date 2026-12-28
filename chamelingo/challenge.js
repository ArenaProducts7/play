/* Challenge kit: one green WhatsApp button for every game. Works on its own (no server, no other file).
   ArenaChallenge.whatsapp({text, url})   opens WhatsApp with the message written; the player picks the person and presses send. Call it straight from a tap.
                                          On a computer it opens WhatsApp's own page, which offers the desktop app or WhatsApp Web.
   ArenaChallenge.share({text, url})      any other app: the phone's share sheet, or copies the message. Answers "shared", "copied", "closed" or "shown".
   ArenaChallenge.copy({text, url})       copies the message.
   ArenaChallenge.text("Ludo Yard")       the standard wording.
   ArenaChallenge.label("Challenge on WhatsApp")   the picture and words for inside a button. Give the button class "ac-wa" for the green look.
   Messages never carry anybody's name: they already come from the sender's own WhatsApp. */
(function () {
  "use strict";
  var ICON = '<svg class="ac-i" viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 20.5l1.300-4.3A8.600 8.600 0 1 1 8 19.300z"/><path d="M9 8.500c-.6 3 3.500 7 6.500 6.500l.5-1.800-2.100-1-1 .9c-1-.5-1.700-1.200-2.200-2.200l.9-1-1-2.100z" fill="currentColor" stroke-width="1"/></svg>';
  function full(o) { return o.text + (o.url ? "\n" + o.url : ""); }
  function whatsapp(o) { var a = document.createElement("a"); a.href = "https://wa.me/?text=" + encodeURIComponent(full(o)); a.target = "_blank"; a.rel = "noopener"; document.body.appendChild(a); a.click(); a.remove(); }
  /* After a short wait (making the room) the browser may no longer count this as the player's tap. Then nothing opens, and the green button on the screen does it. */
  function auto(o) { var u = navigator.userActivation; if (!u || !u.isActive) return false; whatsapp(o); return true; }
  function copy(o) { return (navigator.clipboard ? navigator.clipboard.writeText(full(o)) : Promise.reject()).then(function () { return "copied"; }, function () { sheet({ title: "Copy this message", body: full(o), pick: true, buttons: [["Done", null]] }); return "shown"; }); }
  function share(o) { if (!navigator.share) return copy(o); return navigator.share({ text: full(o) }).then(function () { return "shared"; }, function (e) { return e && e.name === "AbortError" ? "closed" : copy(o); }); }
  function text(game, seats, mins) { var w = mins > 0 ? " within " + mins + (mins === 1 ? " minute" : " minutes") : ""; return "I challenge you to a game of " + game + "! " + (seats > 2 ? "Up to " + seats + " of us can play. Tap the link" + w + " to join my table:" : "Tap the link" + w + " and we play each other straight away:"); }
  /* words for a table with more than two seats: n people have a seat, of seats. top and small go on the button, line above it; full = hide the button */
  function group(n, seats) { var left = Math.max(0, seats - n), W = ["no", "one", "two", "three", "four", "five"]; return { left: left, full: !left, top: n > 1 ? "Invite more friends" : "Send on WhatsApp", small: n > 1 ? (left === 1 ? "One seat" : W[left].charAt(0).toUpperCase() + W[left].slice(1) + " seats") + " left, same link" : "To a group, or to one friend after another", line: !left ? "Everyone is here. The table is full." : n > 1 ? n + " of " + seats + " seats taken." : left > 1 ? "Invite up to " + W[left] + " friends. One link works for all of them." : "Invite a friend." }; }
  function back(game) { return "I’m in " + game + " and ready to play you. Tap the link to come back to our game:"; }
  function label(t, small) { return ICON + "<span>" + t + (small ? "<small>" + small + "</small>" : "") + "</span>"; }

  /* one plain panel, on top of any game: waiting for a friend, or a friend has gone */
  var now = null;
  function sheet(o) {
    close(); var was = document.activeElement, h = document.createElement("div"); h.className = "ac-host"; h.style.cssText = "position:fixed;inset:0;z-index:2147483000;touch-action:auto";
    ["keydown", "keyup", "keypress", "pointerdown", "pointerup", "mousedown", "mouseup", "touchstart", "touchend", "touchmove", "click"].forEach(function (ev) { h.addEventListener(ev, function (e) { e.stopPropagation(); }); });
    var r = h.attachShadow({ mode: "open" });
    r.innerHTML = '<style>*{box-sizing:border-box}.bg{position:absolute;inset:0;background:rgba(4,6,16,.72)}.sh{position:absolute;left:0;right:0;bottom:0;margin:0 auto;max-width:460px;max-height:100%;overflow:auto;background:#161b2c;color:#f3f5ff;font:18px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;border-radius:22px 22px 0 0;padding:24px 20px calc(22px + env(safe-area-inset-bottom));text-align:center}@media(min-width:560px){.sh{bottom:auto;top:50%;transform:translateY(-50%);border-radius:22px}}h2{margin:0;font-size:24px;line-height:1.2}p{margin:10px 0 6px}.pick{user-select:all;-webkit-user-select:all;overflow-wrap:anywhere;white-space:pre-wrap;text-align:left}button{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:56px;margin-top:12px;padding:10px 16px;border-radius:14px;border:2px solid #56608a;background:transparent;color:#fff;font:700 18px/1.2 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;cursor:pointer}.wa{background:#0b7a45;border-color:#7fe3ad}button:focus-visible{outline:3px solid #8fb4ff;outline-offset:2px}.d{display:flex;justify-content:center;gap:10px;margin:0 0 16px}.d i{width:13px;height:13px;border-radius:50%;background:#7fe3ad;animation:p 1.2s infinite alternate}.d i:nth-child(2){animation-delay:.3s}.d i:nth-child(3){animation-delay:.6s}@keyframes p{from{opacity:.2}}@media(prefers-reduced-motion:reduce){.d i{animation:none}}</style><div class="bg"></div><div class="sh" role="dialog" aria-modal="true" aria-labelledby="t">' + (o.wait ? '<div class="d" aria-hidden="true"><i></i><i></i><i></i></div>' : "") + '<h2 id="t"></h2><p' + (o.pick ? ' class="pick"' : "") + '></p><div id="b"></div></div>';
    r.querySelector("h2").textContent = o.title; r.querySelector("p").textContent = o.body;
    o.buttons.forEach(function (b) { var x = document.createElement("button"); x.type = "button"; if (b[2]) { x.className = "wa"; x.innerHTML = label(""); x.querySelector("span").textContent = b[0]; } else x.textContent = b[0]; x.onclick = function () { if (!b[2]) close(me); if (b[1]) b[1](); }; r.querySelector("#b").appendChild(x); });
    var me = { host: h, was: was, tag: o.tag }; now = me; document.body.appendChild(h); r.querySelector("button").focus({ preventScroll: true }); return me;
  }
  function close(m) { if (!now || m && m !== now) return; var n = now; now = null; n.host.remove(); if (n.was && n.was.isConnected && n.was.focus) n.was.focus({ preventScroll: true }); }

  function css() { if (document.getElementById("ac-css")) return; var s = document.createElement("style"); s.id = "ac-css"; s.textContent = ".ac-wa{display:flex!important;align-items:center!important;justify-content:center!important;gap:12px!important;background:#0b7a45!important;color:#fff!important;text-shadow:none!important}.ac-wa .ac-i{flex:none;width:30px;height:30px;fill:none}.ac-wa span{display:block;color:#fff;margin:0;text-align:left;font-size:inherit;opacity:1}.ac-wa small{display:block;color:#fff;opacity:1;margin-top:2px}.pr-btn.ac-wa span{font-weight:700}.pr-btn.ac-wa small{font-weight:400}"; document.head.appendChild(s); }
  if (document.head) css(); else addEventListener("DOMContentLoaded", css);
  window.ArenaChallenge = { whatsapp: whatsapp, auto: auto, share: share, copy: copy, text: text, group: group, back: back, label: label, sheet: sheet, close: close, open: function () { return now; } };
})();
