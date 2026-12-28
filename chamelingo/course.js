/* Hiyalingo: the longer course, for languages that have one. Loaded before app.js, which owns the words, sound and lessons.
   course/course.json: stages, topics, English and conversations, the same for every language. course/<code>.json: that language's words and tips.
     units: { id, n: name, can, st: stage number from 0, pic, items: [[id, English, 1 for a whole sentence]] }. lines: extra conversation lines { id: English }.
     scenes: like SCENES in app.js, plus st. <code>.json: t: { id: [words, sound guide, note about where they say it differently] }, g: { topic: [tip title, tip] },
     e (optional): { id: English for this language only }, for labels that name the language being learned.
     course/<code>-times.json, once recorded: { topic or "lines": [[start, end, slow start, slow end]] } plus _f: { topic: [part, first byte, bytes] },
     where that topic sits in audio/course/<code>/part<n>.mp3 (made by bundle.py, five topics a file, as one version may hold only 512 files).
   To add a language: write its two files and add its code to COURSE. Children stay on the first four stages: later topics include drink, divorce and theft. */
"use strict";
const COURSE = { es: { rec: 1 }, pt: { rec: 1 }, am: { rec: 1 }, sw: { rec: 1 }, ak: { rec: 1 }, fr: { rec: 1 }, it: { rec: 1 }, de: { rec: 1 }, nl: { rec: 1 }, id: { rec: 1 } };      // rec: 1 when it has recordings
let courseWait = null, courseOn = null, C = null;
const getJson = f => fetch(f).then(r => { if (!r.ok) throw 0; return r.json(); });
async function loadCourse(g, d) {      // called while a language opens, before its words are marked as ready
  if (!COURSE[g]) return; const [c, w, tm] = await Promise.all([courseWait || (courseWait = getJson("course/course.json" + VER).catch(e => { courseWait = null; throw e; })), getJson("course/" + g + ".json" + VER), COURSE[g].rec ? getJson("course/" + g + "-times.json" + VER) : {}]);
  if (!C) {
    C = c; c.units.forEach(u => { u.c = 1; UNIT[u.id] = u; u.items.forEach(([id, en, p], i) => ITEMS[id] = { id, en, p, pic: "", u: u.id, au: u.id, i, c: 1 }); });
    const home = {}; c.scenes.forEach(s => { const ids = s.s.map(l => l[1]), u = ids.map(id => ITEMS[id]).find(x => x && x.c)?.u || c.units.find(x => x.st === s.st).id; s.s.flatMap(l => [l[1], ...l.slice(3)]).forEach(id => home[id] ||= u); });
    Object.entries(c.lines).forEach(([id, en], i) => ITEMS[id] = { id, en, p: 1, pic: "", u: home[id], au: "lines", i, c: 1 });
  }
  Object.assign(d.t, w.t); d.e = w.e; d.times = { ...d.times, ...tm }; d.tips = w.g;
}
const BASE = {}, LAB = {}; let labFor = "es";
function labels() {      // course.json is written for Spanish: put the current language's own name and labels in
  const g = G(); if (!C || g === labFor || !COURSE[g] || !LG[g].t) return; labFor = g; const fix = s => s.replace(/Spanish/g, LG[g].en);
  for (const id of [...C.units.flatMap(u => u.items.map(x => x[0])), ...Object.keys(C.lines)]) { const x = ITEMS[id]; LAB[id] ||= x.en; x.en = LG[g].e?.[id] || fix(LAB[id]); }
  C.units.forEach(u => { u.can0 ||= u.can; u.can = fix(u.can0); });
  C.scenes.forEach(s => s.s.forEach(l => { if (l[0] === "y") { l.en ||= l[2]; l[2] = fix(l.en); if (SITS[l[1]]) SITS[l[1]][1] = l[2]; } }));
}
function fitCourse() {      // show the topics that the current language and learner have. The first 17 topics always come first
  if (!P()) return; labels(); const on = !!(C && COURSE[G()] && LG[G()].t && !P().kid); const wo = !on && !!(LG[G()].w && LG[G()].t) && G(), now = wo || on; if (now === courseOn) return; courseOn = now;
  if (!BASE.u) Object.assign(BASE, { u: U.slice(), st: STAGES.slice(), sc: SCENES.slice() });
  const put = (a, b) => a.splice(0, a.length, ...b); put(U, on ? BASE.u.concat(C.units) : BASE.u); put(SCENES, on ? BASE.sc.concat(C.scenes) : BASE.sc);
  put(STAGES, on ? BASE.st.concat(C.stages.map((s, i) => ({ ...s, u: C.units.filter(u => u.st === BASE.st.length + i).map(u => u.id) }))) : BASE.st);
  wordsOnly(wo, put); if (on) C.scenes.forEach(s => s.s.forEach(l => { if (l[0] === "y" && !SITS[l[1]] && !C.lines[l[1]]) SITS[l[1]] = [l[1], l[2], l[3], l[4]]; }));
}
let MORE = null;
function wordsOnly(g, put) {      // a language with words but no phrases: hide what it lacks, and join the topics left with only a few words into one
  if (MORE) { MORE.forEach(([o, k, v]) => { o[k] = v; }); MORE = null; } if (!g) return; MORE = []; const set = (o, k, v) => { MORE.push([o, k, o[k]]); o[k] = v; }, t = LG[g].t, keep = [], rest = [];
  U.forEach((u, i) => { const x = u.items.filter(it => t[it[0]]); if (!i || i < 10 && x.length > 2) { set(u, "items", x); keep.push(u); } else rest.push(...x); });
  const m = UNIT.getby; set(m, "items", rest); set(m, "n", "More useful words"); set(m, "can", "You know some useful words for getting around"); rest.forEach(([id]) => { set(ITEMS[id], "au", ITEMS[id].au || ITEMS[id].u); set(ITEMS[id], "u", "getby"); });
  put(U, keep.concat(m)); put(SCENES, []); put(STAGES, STAGES.map(s => ({ ...s, u: s.u.filter(k => U.includes(UNIT[k])) })));
}
const own = (id, gs) => gs.length > 1 && (/Spanish/.test(LAB[id] || ITEMS[id].en) || gs.some(g => LG[g]?.e?.[id]));      // names the language itself, so it is no translation between two others
const idsIn = (...gs) => Object.keys(ITEMS).filter(id => !ITEMS[id].c && gs.every(g => g === "en" || !LG[g].w || LG[g].t && LG[g].t[id]) || ITEMS[id].c && !own(id, gs) && gs.every(g => g === "en" || LG[g].t && LG[g].t[id]));      // words that all these languages have
const tipOf = u => LG[G()].tips && LG[G()].tips[u];
const tipBox = u => { const t = tipOf(u); return t ? `<div class="sheet tip"><b>${esc(t[0])}</b><p>${esc(t[1])}</p></div>` : ""; };
const CHECKED = "Stages 5 to 8 were written and checked by computer. A native speaker hasn’t checked them yet.";
const noteOf = (id, g = G()) => { const x = g !== "en" && ITEMS[id]?.c && LG[g].t[id]; return x && x[2] ? `<div class="sm q">${esc(x[2])}</div>` : ""; };
const NEAR = 12;      // topics shown on the Learn page at once
function nearUnits(us, nu) { if (us.length <= 20) return us; const i = Math.max(0, nu ? us.indexOf(nu) : us.length), a = Math.min(Math.max(0, i - 2), us.length - NEAR); return us.slice(a, a + NEAR); }
const sceneOpen = (s, nu) => s.st == null || !nu || s.st <= stageOf(nu.id) || !!L().sc[s.id];
function allTopics() {
  const o = sheet(head("All topics") + `<p class="sm q">${CHECKED}</p>` + STAGES.map((s, i) => `<h3>Stage ${i + 1}: ${s.n}</h3><p class="sm q">${s.can}</p><div class="sug steps">${s.u.map(k => UNIT[k]).map(u => { const m = unitMet(u); return `<button data-u="${u.id}"><span class="pic1">${picOf(u.pic)}</span><span class="grow"><b>${u.n}</b><br><span class="sm q">${m ? `${m} of ${u.items.length} learned` : u.items.length + " to learn"}</span></span>${m === u.items.length ? ICON.ok : ""}</button>`; }).join("")}</div>`).join(""));
  o.addEventListener("click", e => { const b = e.target.closest("[data-u]"); if (b) unitSheet(b.dataset.u); });
}
