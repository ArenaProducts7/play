/* Paid parts, if Zion has switched them on at account.hiyalingo.com. Everything is open unless that service says otherwise, and with no signal the last answer counts.
   Only an app key (if somebody typed one) is sent: no names, no results. The copy inside Claude never asks. */
const PLANBOX = "chamelingo-plan", PLANURL = "https://account.hiyalingo.com/", PLANFOR = {
  stages: "Stages 1 to 4 stay free. Stages 5 to 8 come with a plan. Any topic you’ve already started stays open.",
  translator: "Two-person conversations come with a plan. Single sentences, photos and urgent help phrases stay free.",
  rally: "Word Rally comes with a plan. You can still join a friend’s race, or a class with a code.",
  learners: "More than one learner on the same device comes with a plan. Everyone already here keeps their place."
};
const planGot = () => { try { return JSON.parse(localStorage.getItem(PLANBOX)) || {}; } catch (e) { return {}; } };
const planPut = v => { try { localStorage.setItem(PLANBOX, JSON.stringify(v)); } catch (e) {} };
const planShut = k => PUBLIC && planGot().locks?.[k] === true;
const planKey = t => String(t || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
async function planAsk(key) {      // no answer, or not a proper one: nothing changes
  const c = new AbortController(), t = setTimeout(() => c.abort(), 9000);
  try {
    const r = await fetch(PLANURL + "api/app", { ...(key ? { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify({ key }) } : {}), cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer", signal: c.signal }), j = r.ok ? await r.json() : null;
    if (!j || typeof j.locks !== "object" || !j.locks) return null;
    return { locks: Object.fromEntries(Object.keys(PLANFOR).map(k => [k, j.locks[k] === true])), plan: typeof j.plan === "string" ? j.plan : null, until: /^\d{4}-\d\d-\d\d/.test(j.until) ? j.until.slice(0, 10) : null };
  } catch (e) { return null; } finally { clearTimeout(t); }
}
async function planFresh() { if (!PUBLIC || !/^https?:$/.test(location.protocol)) return; const k = planGot().key || "", a = await planAsk(k); if (a && (planGot().key || "") === k) planPut({ ...a, key: k, at: Date.now() }); }
const planUnit = u => !!u && planShut("stages") && stageOf(u.id) >= 4 && !unitMet(u);      // a topic somebody has started is never taken away
function planStop(s, a) {      // asked before a screen opens. True = it stays shut, and says why
  const k = s === "convo" ? "translator" : s === "rally" && !a?.join ? "rally" : s === "start" && S.players.length ? "learners"
    : s === "lesson" && planUnit(UNIT[a?.unit || a?.test]) || s === "scene" && a?.st >= 4 && P() && !L().sc[a.id] ? "stages" : "";
  if (!k || !planShut(k)) return false;
  if (!view.children.length || view.querySelector(".boot")) go(P() ? "home" : S.players.length ? "who" : "start");
  planSheet2(k); return true;
}
function planSheet2(k, grown) {
  if (P()?.kid && !grown) {
    const x = 11 + Math.floor(Math.random() * 8), y = 13 + Math.floor(Math.random() * 8), o = sheet(head("Ask a grown-up") + `<p>This part needs a plan. A grown-up can open it for you.</p><form style="margin-top:14px"><label for="pg"><b>Grown-ups:</b> what is ${x} + ${y}?</label><input class="in" id="pg" style="margin:6px 0" inputmode="numeric" autocomplete="off" maxlength="3"><button class="btn lt" style="margin-top:10px">Open</button></form>`);
    $("form", o).onsubmit = e => { e.preventDefault(); if (+$("#pg", o).value === x + y) { shut(); planSheet2(k, true); } else $("#pg", o).value = ""; }; return;
  }
  const o = sheet(head("This needs a plan") + `<p>${PLANFOR[k]}</p><a class="btn" style="margin-top:14px" href="${PLANURL}join?for=me" target="_blank" rel="noopener">See plans and prices</a><button class="btn lt" id="pk" style="margin-top:10px">I have an app key</button><button class="txt" data-close style="margin-top:6px">Not now</button>`);
  $("#pk", o).onclick = () => { shut(); planBox(); };
}
function planBox(first = "") {      // where a paying customer types the key from their account page
  const g = planGot(), day = d => new Date(d + "T12:00").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  const o = sheet(head("Your app key") + (g.key ? `<p>${g.plan ? `Your plan is on${g.until ? ` until <b>${day(g.until)}</b>` : ""}.` : "This key isn’t on an active plan right now."}</p><p class="sm q">The key on this device ends in ${esc(g.key.slice(-4))}.</p><button class="btn lt" id="kx" style="margin-top:14px">Remove it from this device</button>`
    : `<p>It’s 24 letters and numbers. You’ll find it on your account page, under Plan and payments.</p><form style="margin-top:12px"><label for="kv"><b>App key</b></label><input class="in" id="kv" style="margin:6px 0" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="40" value="${esc(first)}"><p class="sm" id="km" role="status" style="min-height:1.5em"></p><button class="btn">Turn on my plan</button></form><a class="txt" href="${PLANURL}" target="_blank" rel="noopener">Open my account</a>`));
  if (g.key) { $("#kx", o).onclick = async () => { planPut({ ...g, key: "", plan: null, until: null }); shut(); await planFresh(); }; return; }
  $("form", o).onsubmit = async e => {
    e.preventDefault(); const k = planKey($("#kv", o).value), m = $("#km", o), b = $("form button", o); if (k.length !== 24) { m.textContent = "A key has 24 letters and numbers. Check it and try again."; return; }
    b.disabled = true; m.textContent = "Checking…"; const a = await planAsk(k); if (!o.isConnected) return; b.disabled = false;
    if (!a) m.textContent = "Couldn’t check it just now. See if you’re online, then try again."; else if (!a.plan) m.textContent = "That key isn’t on an active plan. Check it against your account page."; else { planPut({ ...a, key: k, at: Date.now() }); shut(); planBox(); }
  };
}
function planLink() {      // app.hiyalingo.com/#key=... from the account page fills the box in. After the #, a key never reaches a server; ?key= is the first way, still understood
  const q = new URLSearchParams(location.search), h = /^#key=([\w-]+)/.exec(location.hash), k = planKey(h ? h[1] : q.get("key")); if (h || q.has("key")) { q.delete("key"); const rest = q.toString(); try { history.replaceState(null, "", location.pathname + (rest ? "?" + rest : "") + (h ? "" : location.hash)); } catch (e) {} }
  if (PUBLIC && k.length === 24 && k !== planGot().key) setTimeout(() => { if (!P()?.kid) { if (planGot().key) planPut({ ...planGot(), key: "" }); planBox(k); } }, 900);
}
addEventListener("load", () => { planLink(); planFresh(); }); addEventListener("hashchange", planLink);
