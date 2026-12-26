/* install kit (website copies only): an Install button and sheet for each game.
   Android and computers with Chrome or Edge: the button opens the browser's own install box.
   iPhone and iPad: Apple allows no install button, so the sheet shows the steps.
   Chrome gives no install box if the game is already installed, before someone has tapped once and spent 30 seconds there, or inside another app's browser (web.dev/articles/install-criteria),
   so the sheet says when the game is already there, shows an Install button that turns solid when the box is ready (45 seconds at most, with the menu steps below it meanwhile), and offers Open in Chrome and the plain file.
   A link ending in ?install=1 opens the sheet straight away. */
(function () {
  var NAME = "360 Arena", WHO = "Every game in one place", SLUG = "arena", FILE = "", UA = navigator.userAgent, ask = null, sheet = null, done = false, have = false, t0 = 0, timer = 0, tapped = false, WAIT = 45;
  var ios = /iPhone|iPad|iPod/.test(UA) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1), android = /Android/.test(UA);
  var inApp = /FBAN|FBAV|Instagram|MicroMessenger|musical_ly|TikTok|Snapchat|Line\/|GSA\/|; wv\)/.test(UA);
  var iosOther = ios && /CriOS|FxiOS|EdgiOS|OPT\//.test(UA), macSafari = !ios && /Mac/.test(navigator.platform) && /Safari/.test(UA) && !/Chrom|Edg|Firefox/.test(UA);
  function asApp() { return navigator.standalone === true || ["standalone", "fullscreen", "minimal-ui"].some(function (m) { return matchMedia("(display-mode: " + m + ")").matches && !document.fullscreenElement; }); }
  function steps() {
    if (inApp) return ["Tap the menu in the corner of this screen.", "Choose <b>Open in " + (ios ? "Safari" : "Chrome") + "</b> or <b>Open in browser</b>.", "Tap <b>Install</b> again there."];
    if (iosOther) return ["Tap the <b>Share</b> button by the address bar.", "Scroll down and tap <b>Add to Home Screen</b>.", "Tap <b>Add</b>.", "Open the new icon once while you’re online. "];
    if (ios) return ["Tap the <b>Share</b> button (a square with an arrow). Can’t see it? Tap the menu button next to the address first, then <b>Share</b>.", "Scroll down and tap <b>Add to Home Screen</b>.", "Make sure <b>Open as Web App</b> is on, then tap <b>Add</b>.", "Open the new icon once while you’re online. "];
    if (android) return ["Tap the browser’s <b>menu</b> (three dots or lines).", "Tap <b>Add to Home screen</b> or <b>Install app</b>.", "Tap <b>Install</b>. The icon appears with your other apps."];
    if (macSafari) return ["Open the <b>File</b> menu.", "Choose <b>Add to Dock</b>, then <b>Add</b>."];
    return ["In Chrome or Edge, click the <b>install icon</b> at the right of the address bar.", "Click <b>Install</b>."];
  }
  function draw() {
    if (!sheet) return;
    var r = sheet.shadowRoot, q = function (s) { return r.querySelector(s); };
    var left = WAIT - Math.floor((Date.now() - t0) / 1000), wait = !ask && !done && !have && android && !inApp && left > 0;   // Chrome may still offer its install box
    q(".go").hidden = !(ask || wait) || done; q(".go").classList.toggle("w", wait); q(".go").textContent = !wait ? "Install" : tapped ? "Getting ready… keep this open" : "Install";
    q("ol").hidden = !!ask || done; q(".lead").hidden = done;
    q(".lead").textContent = have && !ask ? "It’s already on this device. Look for the " + NAME + " icon with your other apps. If you removed it, do this:" : ask ? "It gets its own icon, like any other app." : ios && !inApp ? "iPhones and iPads need these few taps:" : wait ? "Tap Install. The first time, your browser can take about 30 seconds to allow it." : "Do this once to put the icon on your " + (android ? "phone" : "computer") + ":";
    q(".by").hidden = !wait;
    q(".done").hidden = !done; q(".chr").hidden = !!ask || done || !android; q(".file").hidden = ios || done || !FILE;
  }
  function close() { clearInterval(timer); if (sheet) { sheet.remove(); sheet = null; } }
  function show() {
    if (sheet) return;
    sheet = document.createElement("div"); sheet.className = "gin-host"; sheet.style.cssText = "position:fixed;inset:0;z-index:2147483646;touch-action:auto";
    ["keydown", "keyup", "keypress", "pointerdown", "pointerup", "mousedown", "mouseup", "touchstart", "touchend", "touchmove", "click"].forEach(function (ev) { sheet.addEventListener(ev, function (e) { if (ev === "keydown" && e.key === "Escape") close(); e.stopPropagation(); }); });
    var r = sheet.attachShadow({ mode: "open" });
    r.innerHTML = '<style>*{box-sizing:border-box}[hidden]{display:none!important}.bg{position:absolute;inset:0;background:rgba(4,6,12,.7)}' +
      '.sh{position:absolute;left:0;right:0;bottom:0;margin:0 auto;max-width:460px;max-height:100%;overflow:auto;background:#fff;color:#1b1430;font:17px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;text-align:left;border-radius:24px 24px 0 0;padding:22px 20px calc(22px + env(safe-area-inset-bottom))}' +
      '@media(min-width:560px){.sh{bottom:auto;top:50%;transform:translateY(-50%);border-radius:24px}}' +
      '.hd{display:flex;gap:14px;align-items:center;padding-right:40px}.hd img{width:76px;height:76px;border-radius:18px;flex:none}h2{margin:0;font-size:22px;line-height:1.15}.hd p{margin:4px 0 0;font-size:15px;color:#574f6e}' +
      '.x{position:absolute;right:8px;top:8px;width:44px;height:44px;border:0;border-radius:50%;background:transparent;color:inherit;font-size:22px;cursor:pointer}.lead{margin:18px 0 0;font-weight:600}' +
      'ol{margin:10px 0 0;padding:0;list-style:none;counter-reset:n}li{counter-increment:n;position:relative;padding:7px 0 7px 42px}li::before{content:counter(n);position:absolute;left:0;top:6px;width:29px;height:29px;border-radius:50%;background:#5b2fc0;color:#fff;font-weight:700;font-size:15px;display:grid;place-items:center}' +
      '.go,.p{display:block;width:100%;min-height:54px;margin-top:14px;border-radius:14px;font:700 18px/1.2 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;cursor:pointer}.go{border:0;background:#5b2fc0;color:#fff}.go.w{background:#e9e2fb;color:#5b2fc0;border:2px solid #5b2fc0}.by{margin:16px 0 0;font-weight:600}.p{border:2px solid #5b2fc0;background:#fff;color:#5b2fc0;min-height:48px;font-size:16px}' +
      '.n{display:block;margin:12px 0 0;font-size:15px;color:#574f6e}a.n{color:#5b2fc0;font-weight:600;padding:8px 0;margin:6px 0 0}.done{margin:18px 0 0;font-weight:600}:focus-visible{outline:3px solid #ff9f1c;outline-offset:2px}</style><div class="bg"></div>' +
      '<div class="sh" role="dialog" aria-modal="true" aria-labelledby="t"><button class="x" type="button" aria-label="Close">&#10005;</button><div class="hd"><img src="img/arena-icon-192.png" alt=""><div><h2 id="t"></h2><p></p></div></div>' +
      '<p class="lead"></p><button class="go" type="button">Install</button><p class="by" hidden>Or do it yourself now:</p><ol>' + steps().map(function (s) { return "<li>" + s + "</li>"; }).join("") + '</ol>' +
      '<p class="done" role="status" hidden>Installed. The ' + NAME + ' icon is with your other apps. To move it to your main screen, press and hold it, then drag.</p><button class="p" type="button">Not now</button><a class="n chr">Opened this from another app? Open it in Chrome</a><a class="n file">Download the file instead</a><p class="n fm" role="status" hidden></p></div>';
    r.getElementById("t").textContent = "Install " + NAME; r.querySelector(".hd p").textContent = WHO;
    var u = location.origin + location.pathname + "?install=1", f = r.querySelector(".file"), fm = r.querySelector(".fm");
    r.querySelector(".chr").href = "intent://" + u.replace(/^https?:\/\//, "") + "#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=" + encodeURIComponent(u) + ";end";
    f.href = "../downloads/" + SLUG + "-offline.html"; f.download = FILE + ".html";
    f.addEventListener("click", function () { fm.hidden = false; fm.textContent = android ? "Saving to your phone. To play it, open it from your Files app and choose Chrome. If you only see a preview, use Install instead." : "Saving. Open it from your Downloads folder to play."; });
    r.querySelector(".go").onclick = function () { var e = ask; if (!e) { tapped = true; draw(); return; } ask = null; e.prompt(); e.userChoice.then(function (c) { if (c.outcome === "accepted") done = true; draw(); }, draw); };
    r.querySelector(".bg").onclick = r.querySelector(".x").onclick = r.querySelector(".p").onclick = close;
    document.body.appendChild(sheet); t0 = Date.now(); tapped = false; timer = setInterval(draw, 1000); draw(); r.querySelector(".x").focus();
  }
  addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); ask = e; draw(); });
  addEventListener("appinstalled", function () { ask = null; done = true; draw(); });
  if (navigator.getInstalledRelatedApps) navigator.getInstalledRelatedApps().then(function (l) { have = l.length > 0; draw(); }, function () {});
  window.GameInstall = { show: show, needed: function () { return !asApp() && !done; } };
  if (/[?&]install=1/.test(location.search)) { try { history.replaceState(history.state, "", location.pathname + location.hash); } catch (e) {} if (!asApp()) show(); }
})();
