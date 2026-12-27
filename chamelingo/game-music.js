/* ================= Game Music: ten labelled styles, one picker =================
   Everything here is played live by the device from the notes below, so there are no recordings to license or download.
   Original, upbeat music, plus five old tunes that are out of copyright (see LICENCES.md). Tuned so the note C is 528 Hz (A = 444 Hz).
   Used by every game with music: change it here, then run each game's build (README.md). For enjoyment only: no learning claims. */
var GameMusic = (function () {
  "use strict";
  var A4 = 528 / Math.pow(2, 3 / 12);
  /* g = loudness trim, from tests/measure.py, so that every style is equally quiet */
  var STYLES = [
    { id: "sing", n: "Sing-Along Time", who: "Ages 3 to 7", d: "nursery tunes with a bouncy beat", g: 0.68 },
    { id: "piano", n: "Happy Piano", who: "Ages 4 to 7", d: "bouncy piano and soft claps", g: 0.66 },
    { id: "box", n: "Music Box Pop", who: "Ages 3 to 8", d: "twinkly bells with a beat", g: 0.66 },
    { id: "bounce", n: "Playground Bounce", who: "Ages 5 to 9", d: "ukulele, whistling and claps", g: 0.61 },
    { id: "island", n: "Island Sunshine", who: "Ages 5 and up", d: "steel drums, sunny and lively", g: 0.58 },
    { id: "arcade", n: "Arcade Quest", who: "Ages 7 to 12", d: "bouncy retro game music", g: 0.77 },
    { id: "space", n: "Space Disco", who: "Ages 8 to 13", d: "glowing synths and a dance beat", g: 0.6 },
    { id: "groove", n: "Feel-Good Beats", who: "Ages 11 to adult", d: "a groove to nod your head to", g: 0.65 },
    { id: "claps", n: "Happy Claps", who: "All ages", d: "big clap-along tune", g: 0.58 },
    { id: "quiet", n: "Quiet Piano", who: "All ages", d: "calm, for when you want no beat", g: 1.1 }
  ];
  /* ---- the tunes. note:length, _ is a rest; one chord name per bar, or two with a comma ---- */
  var SONGS = {
    twinkle: { u: 8, c: "C|F,C|F,C|G,C|C,F|C,G|C,F|C,G|C|F,C|F,C|G,C", m: "c5:2 c5:2 g5:2 g5:2|a5:2 a5:2 g5:4|f5:2 f5:2 e5:2 e5:2|d5:2 d5:2 c5:4|g5:2 g5:2 f5:2 f5:2|e5:2 e5:2 d5:4|g5:2 g5:2 f5:2 f5:2|e5:2 e5:2 d5:4|c5:2 c5:2 g5:2 g5:2|a5:2 a5:2 g5:4|f5:2 f5:2 e5:2 e5:2|d5:2 d5:2 c5:4" },
    frere: { u: 8, c: "C|C|C|C|C|C|C|C", m: "c5:2 d5:2 e5:2 c5:2|c5:2 d5:2 e5:2 c5:2|e5:2 f5:2 g5:4|e5:2 f5:2 g5:4|g5:1 a5:1 g5:1 f5:1 e5:2 c5:2|g5:1 a5:1 g5:1 f5:1 e5:2 c5:2|c5:2 g4:2 c5:4|c5:2 g4:2 c5:4" },
    london: { u: 8, c: "C|C|G|C|C|C|G|C", m: "g5:3 a5:1 g5:2 f5:2|e5:2 f5:2 g5:4|d5:2 e5:2 f5:4|e5:2 f5:2 g5:4|g5:3 a5:1 g5:2 f5:2|e5:2 f5:2 g5:4|d5:4 g5:4|e5:2 c5:6" },
    row: { u: 6, c: "C|C|C|C|C|C|G|C", m: "c5:3 c5:3|c5:2 d5:1 e5:3|e5:2 d5:1 e5:2 f5:1|g5:6|c6:1 c6:1 c6:1 g5:1 g5:1 g5:1|e5:1 e5:1 e5:1 c5:1 c5:1 c5:1|g5:2 f5:1 e5:2 d5:1|c5:6" },
    ode: { u: 8, c: "C|C,G|C|C,G|C|C,G|C|G,C|G,C|G,C|G,C|C,G|C|C,G|C|G,C", m: "e5:2 e5:2 f5:2 g5:2|g5:2 f5:2 e5:2 d5:2|c5:2 c5:2 d5:2 e5:2|e5:3 d5:1 d5:4|e5:2 e5:2 f5:2 g5:2|g5:2 f5:2 e5:2 d5:2|c5:2 c5:2 d5:2 e5:2|d5:3 c5:1 c5:4|d5:2 d5:2 e5:2 c5:2|d5:2 e5:1 f5:1 e5:2 c5:2|d5:2 e5:1 f5:1 e5:2 d5:2|c5:2 d5:2 g4:4|e5:2 e5:2 f5:2 g5:2|g5:2 f5:2 e5:2 d5:2|c5:2 c5:2 d5:2 e5:2|d5:3 c5:1 c5:4" },
    bounce: { u: 8, c: "F|Bb|F|C|F|Bb|C|F", m: "c5:1 f5:1 f5:1 a5:1 g5:2 f5:2|d5:1 f5:1 f5:1 g5:1 f5:4|c5:1 f5:1 f5:1 a5:1 g5:2 a5:2|g5:6 _:2|c5:1 f5:1 f5:1 a5:1 g5:2 f5:2|d5:1 f5:1 g5:1 a5:1 bb5:4|a5:1 g5:1 f5:1 e5:1 g5:2 e5:2|f5:6 _:2" },
    bounce2: { u: 8, c: "Bb|F|Gm|C|Bb|F|C|C", m: "bb5:2 a5:1 g5:1 f5:2 d5:2|c5:2 f5:2 a5:4|g5:2 a5:1 bb5:1 g5:2 d5:2|e5:2 g5:2 c5:4|bb5:2 a5:1 g5:1 f5:2 d5:2|c5:2 f5:2 a5:4|g5:1 g5:1 a5:1 a5:1 bb5:2 a5:2|g5:6 _:2" },
    island: { u: 8, c: "D|G|A|D|D|G|A|D", m: "f#5:1 a5:2 f#5:1 e5:2 d5:2|b4:1 d5:2 b4:1 d5:4|c#5:1 e5:2 a5:1 g5:2 e5:2|f#5:6 _:2|f#5:1 a5:2 f#5:1 e5:2 d5:2|b4:1 d5:2 e5:1 g5:4|a5:1 g5:2 e5:1 c#5:2 e5:2|d5:6 _:2" },
    island2: { u: 8, c: "G|D|A|Bm|G|D|A|A", m: "g5:3 b5:3 a5:2|f#5:6 d5:2|e5:3 g5:3 f#5:2|d5:6 _:2|g5:3 b5:3 a5:2|f#5:3 a5:3 d5:2|e5:2 f#5:2 g5:2 e5:2|a5:6 _:2" },
    arcade: { u: 8, c: "C|G|Am|F|C|G|F|G", m: "c5:1 e5:1 g5:1 e5:1 c6:2 g5:2|b5:2 g5:1 a5:1 b5:2 d5:2|c5:1 e5:1 a5:1 e5:1 c6:2 a5:2|a5:2 g5:1 f5:1 c5:4|c5:1 e5:1 g5:1 e5:1 c6:2 g5:2|b5:2 g5:1 b5:1 d6:4|c6:1 a5:1 f5:1 a5:1 c6:2 a5:2|g5:6 _:2" },
    arcade2: { u: 8, c: "Am|Em|F|C|Am|Em|F|G", m: "e5:3 a5:3 g5:2|e5:3 g5:3 b4:2|f5:2 a5:2 c6:2 a5:2|g5:6 _:2|e5:3 a5:3 b5:2|g5:3 b5:3 e5:2|a5:2 g5:2 f5:2 a5:2|b5:2 g5:2 d5:4" },
    piano: { u: 8, c: "C|F|C|G|C|F|G|C", m: "e5:1 e5:1 g5:1 e5:2 d5:1 c5:2|c5:1 d5:1 c5:1 a4:2 c5:3|e5:1 e5:1 g5:1 e5:2 d5:1 c5:2|d5:1 e5:1 d5:1 b4:2 g4:3|e5:1 e5:1 g5:1 e5:2 d5:1 c5:2|a5:2 g5:1 f5:2 e5:1 f5:2|g5:1 f5:1 d5:1 b4:2 d5:1 g5:2|e5:1 c5:5 _:2" },
    piano2: { u: 8, c: "Am|F|C|G|Am|F|G|G", m: "c5:1 e5:1 a5:2 g5:1 e5:3|f5:1 a5:1 c6:2 a5:4|g5:1 e5:1 g5:2 e5:1 c5:3|d5:2 e5:1 d5:5|c5:1 e5:1 a5:2 g5:1 e5:3|f5:1 a5:1 c6:2 a5:1 f5:3|g5:1 a5:1 b5:2 a5:1 g5:1 d5:2|g5:6 _:2" },
    box: { u: 8, c: "G|C|G|D|G|C|D|G", m: "b5:1 d6:2 b5:1 g5:2 b5:2|c6:1 e6:2 c6:1 g5:4|b5:1 d6:2 b5:1 g5:2 b5:2|a5:3 b5:3 a5:2|b5:1 d6:2 b5:1 g5:2 b5:2|c6:1 e6:2 d6:1 c6:2 g5:2|a5:1 b5:1 c6:1 a5:2 f#5:1 a5:2|g5:6 _:2" },
    box2: { u: 8, c: "Em|C|G|D|Em|C|D|D", m: "g5:3 b5:3 e6:2|e6:2 d6:1 c6:5|d6:3 b5:3 g5:2|a5:2 b5:1 a5:5|g5:3 b5:3 e6:2|e6:2 d6:1 c6:3 e6:2|d6:1 d6:1 c6:1 c6:1 a5:2 a5:2|d6:6 _:2" },
    space: { u: 8, c: "D|Bm|G|A|D|Bm|G|A", m: "f#5:1 a5:2 f#5:1 a5:1 b5:1 a5:2|f#5:1 d5:2 f#5:1 b5:4|g5:1 b5:2 a5:1 g5:1 f#5:1 d5:2|e5:3 f#5:3 e5:2|f#5:1 a5:2 f#5:1 a5:1 b5:1 a5:2|f#5:1 a5:2 b5:1 d6:4|b5:1 d6:2 b5:1 g5:1 a5:1 b5:2|a5:6 _:2" },
    space2: { u: 8, c: "G|A|F#m|Bm|G|A|D|D", m: "b5:3 b5:3 d6:2|c#6:3 a5:3 e5:2|a5:3 a5:3 c#6:2|b5:6 _:2|b5:3 b5:3 d6:2|c#6:3 d6:3 e6:2|d6:3 a5:3 f#5:2|d5:6 _:2" },
    groove: { u: 8, c: "CM7|Am7|Dm7|G7|CM7|Am7|G7|CM7", m: "e5:1 g5:2 e5:1 _:1 d5:1 c5:2|a4:1 c5:2 d5:1 e5:4|f5:1 a5:2 f5:1 _:1 e5:1 d5:2|g5:1 f5:1 d5:1 b4:2 d5:3|e5:1 g5:2 e5:1 _:1 d5:1 c5:2|a5:1 g5:2 e5:1 c5:4|f5:1 g5:1 f5:1 d5:2 b4:1 d5:2|e5:6 _:2" },
    groove2: { u: 8, c: "FM7|G7|Em7|Am7|FM7|G7|CM7|CM7", m: "a5:3 c6:3 a5:2|b5:3 g5:3 d5:2|g5:3 b5:3 g5:2|a5:6 _:2|a5:3 c6:3 a5:2|b5:3 d6:3 b5:2|c6:2 b5:1 g5:2 e5:1 g5:2|g5:6 _:2" },
    claps: { u: 8, c: "G|D|Em|C|G|D|C|G", m: "d5:1 g5:1 b5:2 a5:1 g5:1 b5:2|a5:1 f#5:1 a5:2 d5:4|e5:1 g5:1 b5:2 a5:1 g5:1 b5:2|c6:2 b5:1 g5:5|d5:1 g5:1 b5:2 a5:1 g5:1 b5:2|a5:1 b5:1 d6:2 a5:4|c6:1 c6:1 b5:1 b5:1 g5:2 e5:2|g5:6 _:2" },
    claps2: { u: 8, c: "C|G|D|Em|C|G|D|D", m: "c6:3 e6:3 d6:2|b5:3 d6:3 b5:2|a5:3 b5:3 a5:2|g5:6 _:2|c6:3 e6:3 d6:2|b5:3 d6:3 g5:2|a5:1 a5:1 b5:1 b5:1 d6:2 b5:2|a5:6 _:2" }
  };
  /* parts: song name, or "-" + song name for the backing alone (a breather). lead: instruments taken in turn. keys: shifts in semitones */
  var PLAY = {
    sing: { bpm: 112, lead: ["mallet", "flute", "box"], keys: [0], parts: ["twinkle", "frere", "row", "london", "ode"], fresh: true },
    piano: { bpm: 112, lead: ["piano"], keys: [0, -2, 2], parts: ["piano", "piano", "piano2", "piano", "-piano"] },
    box: { bpm: 108, lead: ["box"], keys: [-3, -5, -2], parts: ["box", "box", "box2", "box", "-box"] },
    bounce: { bpm: 116, lead: ["flute", "mallet"], keys: [0, -2, -3], parts: ["bounce", "bounce", "bounce2", "bounce", "-bounce"] },
    island: { bpm: 108, lead: ["pan"], keys: [0, -2, 3], parts: ["island", "island", "island2", "island", "-island"] },
    arcade: { bpm: 120, lead: ["chip", "mallet"], keys: [0, -3, 2], parts: ["arcade", "arcade", "arcade2", "arcade", "-arcade"] },
    space: { bpm: 114, lead: ["glow", "chip"], keys: [0, -2, 1], parts: ["space", "space", "space2", "space", "-space"] },
    groove: { bpm: 100, swing: .18, lead: ["ep", "mallet"], keys: [0, -2, 3], parts: ["groove", "groove", "groove2", "groove", "-groove"] },
    claps: { bpm: 116, lead: ["flute", "mallet"], keys: [-5, -7, -3], parts: ["claps", "claps", "claps2", "claps", "-claps"] }
  };
  var NAMES = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 }, QUAL = { "": [0, 4, 7], m: [0, 3, 7], M7: [0, 4, 7, 11], m7: [0, 3, 7, 10], "7": [0, 4, 7, 10] };
  function midi(s) { var m = /^([a-g])([#b]?)(\d)$/.exec(s); return NAMES[m[1]] + (m[2] === "#" ? 1 : m[2] ? -1 : 0) + 12 * (+m[3] + 1); }
  function chord(s) { var m = /^([A-G])([#b]?)(.*)$/.exec(s); return { r: (NAMES[m[1].toLowerCase()] + (m[2] === "#" ? 1 : m[2] ? -1 : 0) + 12) % 12, q: QUAL[m[3]] }; }
  function parse(name) {
    var s = SONGS[name], ch = s.c.split("|"); if (s.bars) return s;
    s.bars = s.m.split("|").map(function (b, i) { var at = 0, m = []; b.split(" ").forEach(function (x) { var p = x.split(":"); if (p[0] !== "_") m.push([at, midi(p[0]), +p[1]]); at += +p[1]; }); return { m: m, len: at, c: ch[i].split(",").map(chord) }; });
    return s;
  }
  function hz(m) { return A4 * Math.pow(2, (m - 69) / 12); }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function pick(a) { return a[rnd(a.length)]; }

  /* ---- instruments: soft attacks and rolled-off highs, so nothing is sharp or sudden ---- */
  function band(ctx, bus) {
    var live = [], len = Math.floor(ctx.sampleRate * 1.8), ir = ctx.createBuffer(2, len, ctx.sampleRate), c, i;
    for (c = 0; c < 2; c++) { var d = ir.getChannelData(c), lp = 0; for (i = 0; i < len; i++) { lp += .25 * ((Math.random() * 2 - 1) - lp); d[i] = lp * Math.pow(1 - i / len, 3); } }
    var room = ctx.createConvolver(), wet = ctx.createGain(); room.buffer = ir; wet.gain.value = .3; room.connect(wet); wet.connect(bus);
    var nb = ctx.createBuffer(1, Math.floor(ctx.sampleRate * .3), ctx.sampleRate), nd = nb.getChannelData(0); for (i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    /* one oscillator per note, to go easy on phone batteries. h: strength of each harmonic; a: attack; dec: fades like a plucked note, else holds for its length */
    function make(o) {
      var w = ctx.createPeriodicWave(new Float32Array(o.h.length + 1), new Float32Array([0].concat(o.h)), { disableNormalization: true }), to = ctx.createGain(), lg = null;
      to.connect(bus); if (o.wet) { var send = ctx.createGain(); send.gain.value = o.wet; to.connect(send); send.connect(room); }
      if (o.vib) { var l = ctx.createOscillator(); lg = ctx.createGain(); l.frequency.value = 5; lg.gain.value = o.vib; l.connect(lg); l.start(); live.push(l); }
      return function (m, t, v, dur) {
        var g = ctx.createGain(), end = t + dur, A = o.a < 1 ? o.a : dur * .3; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + A);
        if (o.dec) { g.gain.exponentialRampToValueAtTime(v * .3, t + A + (dur - A) * .35); g.gain.exponentialRampToValueAtTime(.0001, end); }
        else { g.gain.setValueAtTime(v, Math.max(t + A, end - .05)); g.gain.exponentialRampToValueAtTime(.0001, end + o.rel); end += o.rel; }
        g.connect(to); (o.pair ? [-o.pair, o.pair] : [0]).forEach(function (dt) { var s = ctx.createOscillator(); s.setPeriodicWave(w); s.frequency.value = hz(m); s.detune.value = dt; if (lg) lg.connect(s.detune); s.connect(g); s.start(t); s.stop(end + .03); });
      };
    }
    function noise(t, v, type, freq, dur) { var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = nb; f.type = type; f.frequency.value = freq; f.Q.value = .8; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(f); f.connect(g); g.connect(bus); s.start(t, Math.random() * .1); s.stop(t + dur + .02); }
    var piano = make({ h: [1, .3, .09, .02], a: .009, dec: 1, wet: .6 }), box = make({ h: [1, 0, .1, 0, .03], a: .005, dec: 1, wet: .9 }), mallet = make({ h: [1, .12, 0, .1], a: .005, dec: 1, wet: .6 }),
      uke = make({ h: [1, .3, .1, 0, .03], a: .006, dec: 1, wet: .3 }), pan = make({ h: [1, .38, .13, .05], a: .008, dec: 1, wet: .6 }), flute = make({ h: [1, .1, .03], a: .045, rel: .14, vib: 7, wet: .6 }),
      chip = make({ h: [1, 0, .28, 0, .12, 0, .05], a: .008, rel: .08, wet: .5 }), blip = make({ h: [1, 0, .22, 0, .07], a: .005, dec: 1, wet: .5 }), glow = make({ h: [1, .15, .1, 0, .02], a: .12, rel: .5, vib: 5, wet: 1 }),
      ep = make({ h: [1, .22, .03, 0, 0, 0, .02], a: .01, dec: 1, wet: .6 }), pad = make({ h: [.5, 0, .05], a: 1, rel: .8, pair: 6, wet: .8 }), bass = make({ h: [1, .3, .05], a: .015, rel: .1 }), block = make({ h: [1], a: .004, dec: 1, wet: .4 });
    return {
      piano: function (m, t, v, d) { piano(m, t, v, Math.max(1.2, d * 2.2)); }, box: function (m, t, v) { box(m, t, v * .85, 1.6); }, mallet: function (m, t, v) { mallet(m, t, v * 1.25, .75); }, uke: function (m, t, v) { uke(m, t, v, .5); },
      pan: function (m, t, v, d) { pan(m, t, v, Math.max(.8, Math.min(1.4, d * 1.6))); }, flute: function (m, t, v, d) { flute(m, t, v * .8, d * .9); }, chip: function (m, t, v, d) { chip(m, t, v * .5, d * .8); }, blip: function (m, t, v) { blip(m, t, v * .7, .16); },
      glow: function (m, t, v, d) { glow(m, t, v * .8, d); }, ep: function (m, t, v, d) { ep(m, t, v, Math.max(.9, d * 1.8)); }, pad: function (m, t, v, d) { pad(m, t, v, d); }, bass: function (m, t, v, d) { bass(m, t, v * .8, d * .85); },
      block: function (t, v) { block(84, t, v, .09); }, off: function () { live.forEach(function (l) { try { l.stop(); } catch (e) {} }); },
      kick: function (t, v) { var o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(55, t + .08); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + .24); o.connect(g); g.connect(bus); o.start(t); o.stop(t + .26); },
      clap: function (t, v) { noise(t, v, "bandpass", 1500, .13); }, shake: function (t, v) { noise(t, v, "bandpass", 5200, .05); }
    };
  }
  /* ---- the backing for one bar. x: beat position in units; u: seconds per unit ---- */
  function low(ch, k) { var n = 36 + (ch.r + k + 24) % 12; return n < 40 ? n + 12 : n; }
  function near(ch, k, from) { return ch.q.map(function (q) { var n = (ch.r + q + k + 24) % 12; while (n < from) n += 12; return n; }).sort(function (a, b) { return a - b; }); }
  function backing(style, B, bar, k, at, u, I, busy) {
    var L = bar.len, half = L / 2;
    function ch(x) { return bar.c[bar.c.length > 1 && x >= half ? 1 : 0]; }
    function each(xs, f) { xs.forEach(function (x) { if (x < L) f(x, ch(x)); }); }
    function strum(name, x, c, v, from, d) { near(c, k, from).forEach(function (n, i) { I[name](n, at(x) + i * .012, v, d || u); }); }
    function drums(kick, clap, kv, cv, sv) { // the nod: steady kick, claps on two and four, shaker in between
      each(kick, function (x) { I.kick(at(x), kv); }); each(clap, function (x) { I.clap(at(x), cv); }); if (sv) for (var i = 0; i < L; i++) I.shake(at(i), i % 2 ? sv : sv * .5);
    }
    if (style === "sing") {
      if (L === 6) { each([0, 3], function (x, c) { I.bass(low(c, k), at(x), .11, u * 2); }); each([1, 2, 4, 5], function (x, c) { strum("uke", x, c, .022, 55); }); drums([0], [3], .1, .035, busy ? .014 : 0); }
      else { each([0, 3, 4], function (x, c) { I.bass(low(c, k) + (x && bar.c.length < 2 ? 7 : 0), at(x), x === 3 ? .07 : .11, u * (x === 3 ? .8 : 1.8)); }); each([2, 3, 6, 7], function (x, c) { strum("uke", x, c, x % 2 ? .015 : .026, 55); }); drums([0, 4], [2, 6], .1, .04, busy ? .014 : 0); }
    } else if (style === "piano") { // left hand bounces between bass and chord
      each([0, 4], function (x, c) { I.piano(low(c, k) + (x ? 7 : 0), at(x), .085, u * 1.4); }); each([2, 3, 6, 7], function (x, c) { strum("piano", x, c, x % 2 ? .017 : .028, 52, u * .5); });
      drums([0, 4], [2, 6], .09, .034, busy ? .014 : 0);
    } else if (style === "box") {
      each([0, 3, 6], function (x, c) { I.bass(low(c, k) + (x === 6 ? 7 : 0), at(x), .1, u * 1.8); }); each([1, 3, 5, 7], function (x, c) { strum("uke", x, c, .016, 57); });
      if (busy) for (var b = 0; b < 8; b += 2) { var ba = near(ch(b), k, 72); I.box(ba[(b / 2) % 3], at(b + 1), .018); } drums([0, 4], [2, 6], .1, .03, .012);
    } else if (style === "bounce") {
      each([0, 3, 4], function (x, c) { I.bass(low(c, k) + (x ? 7 : 0), at(x), x === 3 ? .07 : .11, u * (x === 3 ? .8 : 1.6)); }); each([2, 3, 5, 6], function (x, c) { strum("uke", x, c, x === 3 || x === 5 ? .017 : .027, 57); });
      drums([0, 4], [2, 6], .11, .045, busy ? .016 : .008);
    } else if (style === "island") {
      each([0, 3, 6], function (x, c) { I.bass(low(c, k) + (x === 6 ? 7 : 0), at(x), .12, u * (x === 6 ? 1.6 : 2.4)); }); each([1, 3, 5, 7], function (x, c) { strum("uke", x, c, .02, 57); });
      drums([0, 2, 4, 6], [3, 6], .1, .028, .016); if (busy) each([1, 4, 6], function (x) { I.block(at(x), .014); });
    } else if (style === "arcade") {
      for (var e = 0; e < 8; e += 2) { I.bass(low(ch(e), k), at(e), .1, u); I.bass(low(ch(e), k) + 12, at(e + 1), .06, u); }
      drums([0, 4], [2, 6], .14, .034, .014); if (busy) for (e = 0; e < 16; e++) { var ar = near(ch(e / 2), k, 60); I.blip(ar[e % 4 === 3 ? 1 : e % 4], at(e / 2), .016); }
    } else if (style === "space") { // light disco: kick on every beat, bass on the off-beats
      near(ch(0), k, 52).forEach(function (n) { I.pad(n, at(0), .022, u * L); }); for (var o = 0; o < 8; o += 2) { I.bass(low(ch(o), k), at(o), .07, u * .8); I.bass(low(ch(o), k) + 12, at(o + 1), .08, u * .8); }
      drums([0, 2, 4, 6], [2, 6], .12, .036, .016); if (busy) [0, 1, 2, 1, 2, 0, 1, 2].forEach(function (i, x) { I.box(near(ch(x), k, 64)[i], at(x + .5), .014); });
    } else if (style === "groove") {
      each([0, 3, 5, 6], function (x, c) { I.bass(low(c, k) + (x === 5 ? 7 : x === 6 ? 12 : 0), at(x), x ? .09 : .13, u * (x ? .8 : 2)); }); each([1, 4, 7], function (x, c) { strum("ep", x, c, x === 4 ? .026 : .018, 55, u * .6); });
      drums([0, 3, 5], [2, 6], .15, .045, .016);
    } else if (style === "claps") {
      each([0, 3, 4, 7], function (x, c) { I.bass(low(c, k), at(x), x % 4 ? .07 : .12, u * (x % 4 ? .8 : 2)); }); each([0, 2, 3, 5, 6], function (x, c) { strum("uke", x, c, x % 2 ? .017 : .024, 55); });
      drums([0, 4], [2, 3, 6], .13, .05, .012); if (busy) each([0, 4], function (x, c) { strum("piano", x, c, .016, 60, u); });
    }
  }
  /* ---- one round of a style = a list of bars, each a function that plays itself and returns its length in seconds ---- */
  function round(style, no, I) {
    if (style === "quiet") return quietRound(I);
    var P = PLAY[style], k = P.keys[no % P.keys.length], out = [], parts = P.parts.slice();
    parts.forEach(function (name, pi) {
      var solo = name.charAt(0) === "-", s = parse(solo ? name.slice(1) : name), again = P.fresh ? 2 : 1;
      for (var r = 0; r < again; r++) (function (r) {
        var lead = P.lead[(P.fresh ? pi + r : no) % P.lead.length], busy = !solo && (P.fresh ? r === 1 : pi > 0);
        s.bars.forEach(function (bar, bi) {
          if (solo && bi > 3) return;
          out.push(function (t, speed) {
            var u = 60 / (P.bpm * speed) / 2; if (bar.len === 6 && style === "sing") u *= .8; // the boat rocks along in threes
            var at = function (x) { var odd = x % 2 === 1; return t + (x + (odd && P.swing ? P.swing : 0)) * u; };
            backing(style, 0, bar, k, at, u, I, busy);
            if (!solo) bar.m.forEach(function (n) { I[lead](n[1] + k, at(n[0]) + Math.random() * .006, .1, n[2] * u); });
            return bar.len * u;
          });
        });
        if (P.fresh && r === again - 1) out.push(function (t, speed) { return 60 / P.bpm / speed * 2; }); // a breath between songs
      })(r);
    });
    return out;
  }
  /* ---- Quiet Piano: makes up a new slow piece each time, with no beat ---- */
  var QC = { I: [0, 4, 7], ii: [2, 5, 9], iii: [4, 7, 11], IV: [5, 9, 12], V: [7, 11, 14], vi: [9, 12, 16], I6: [4, 7, 12], V6: [-1, 2, 7] };
  var QP = ["I V6 vi iii IV I6 ii V", "I vi IV V I vi ii V", "I IV I6 V vi IV ii V", "vi IV I V6 vi ii V I", "I iii vi IV I6 ii V I", "I6 IV ii V iii vi ii V", "I ii I6 IV vi ii V I"].map(function (s) { return s.split(" "); });
  var QA = [[0, 1, 2, 3, 2, 1, 2, 1], [0, 2, 1, 2, 3, 2, 1, 2], [0, 1, 2, 1, 3, 1, 2, 1], [0, -1, 1, 2, 3, -1, 2, 1], [0, -1, 2, -1, 1, -1, 3, -1]];
  function quietTune(pr) {
    var SC = [0, 2, 4, 7, 9], pos = 2 + rnd(3), rh = pick([[0, 4], [0, 3], [0, 6], [0, 2, 4]]);
    return pr.map(function (c, i) {
      var tones = QC[c].map(function (n) { return (n + 12) % 12; });
      return (i % 4 === 3 ? [0] : rh).map(function (e, j) {
        pos = Math.max(0, Math.min(9, pos + pick([-1, -1, 0, 1, 1]))); var n = SC[pos % 5] + 12 * Math.floor(pos / 5);
        if (j === 0) { var best = null; tones.forEach(function (c2) { [0, 12].forEach(function (o) { if (best === null || Math.abs(c2 + o - n) < Math.abs(best - n)) best = c2 + o; }); }); n = best; }
        return [e, n];
      });
    });
  }
  function quietRound(I) {
    var key = pick([-5, -3, 0, 2, 5]), pi = rnd(QP.length), p1 = QP[pi], p2 = QP[(pi + 3) % QP.length], a1 = pick(QA), a2 = pick(QA), t1 = quietTune(p1), t2 = quietTune(p2), e = 60 / (54 + rnd(16)) / 2, out = [];
    [[p1, null, a1], [p1, t1, a1], [p2, t2, a2], [p1, t1, a1]].forEach(function (s, si) { s[0].forEach(function (c, i) { out.push(function (t) {
      var base = 48 + key, ch = QC[c], vo = [ch[0], ch[0], ch[1], ch[2], ch[0] + 12], v = si ? 1 : .8;
      I.piano(base + ch[0] - (ch[0] < 0 ? 0 : 12), t, .085 * v, e * 4); s[2].forEach(function (x, j) { if (x > 0) I.piano(base + 12 + vo[x], t + j * e + Math.random() * .012, .045 * v, e * 2.3); });
      if (s[1]) s[1][i].forEach(function (m) { I.piano(base + 24 + m[1], t + m[0] * e + .01, .078, e * 3); }); return e * 8; }); }); });
    out.push(function (t) { [0, 7, 12, 16].forEach(function (n, i) { I.piano(48 + key + n, t + i * .09, .06, 2.4); }); return 6; }); return out;
  }

  /* ---- the player. Each game gives it an AudioContext and somewhere to play, and keeps its own on/off and volume ---- */
  function info(id) { return STYLES.filter(function (s) { return s.id === id; })[0]; }
  function player(ctx, out) {
    var P = { style: null, speed: 1 }, cur = null, iv = null;
    function tick() { var c = cur; if (!c || c.hold || ctx.state === "suspended") return; if (c.t < ctx.currentTime) c.t = ctx.currentTime + .1; while (c.t < ctx.currentTime + 1.4) step(c); }
    function step(c) { if (!c.bars.length) c.bars = round(c.style, c.no++, c.I); c.t += c.bars.shift()(c.t, P.speed); }
    P.play = function (id) {
      if (!info(id)) id = STYLES[0].id; if (cur && cur.style === id) { P.hold(false); return; }
      P.stop(); var bus = ctx.createGain(); bus.gain.value = info(id).g; bus.connect(out);
      cur = { style: id, bus: bus, I: band(ctx, bus), bars: [], no: 0, t: ctx.currentTime + .12, hold: false }; P.style = id; iv = setInterval(tick, 200); tick();
    };
    P.stop = function () { clearInterval(iv); if (!cur) return; var b = cur.bus, I = cur.I; cur = null; P.style = null; b.gain.setTargetAtTime(0, ctx.currentTime, .07); setTimeout(function () { I.off(); try { b.disconnect(); } catch (e) {} }, 700); };
    P.hold = function (on) { if (cur && cur.hold !== on) { cur.hold = on; if (!on) cur.t = Math.max(cur.t, ctx.currentTime + .15); tick(); } };
    P.render = function (id, secs) { P.play(id); clearInterval(iv); while (cur.t < secs) step(cur); }; // offline render, used by the tests
    return P;
  }

  /* ---- the picker. o: { list, get(), set(id), on(), toggle(bool), look, note } ---- */
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function picker(o) {
    if (document.getElementById("gmusic")) return; var L = o.look || {}, back = document.activeElement, w = document.createElement("div"); w.id = "gmusic";
    w.style.cssText = "--b:" + (L.bg || "#fff") + ";--f:" + (L.fg || "#1b1430") + ";--a:" + (L.accent || "#5b2fc0") + ";--i:" + (L.ink || "#fff") + ";font-family:" + (L.font || "system-ui,sans-serif");
    var css = "#gmusic{position:fixed;inset:0;z-index:2147482000;background:rgba(5,8,20,.66);display:flex;align-items:flex-end;justify-content:center;touch-action:auto;user-select:none;-webkit-user-select:none}" +
      "#gmusic *{box-sizing:border-box;margin:0;letter-spacing:normal;text-transform:none}#gmusic .gb{width:100%;max-width:520px;max-height:92%;display:flex;flex-direction:column;background:var(--b);color:var(--f);border-radius:24px 24px 0 0;overflow:hidden;text-align:left}" +
      "#gmusic .gh{display:flex;align-items:center;gap:10px;padding:16px 16px 12px}#gmusic h2{flex:1;font:inherit;font-size:22px;font-weight:800;line-height:1.15;color:inherit}" +
      "#gmusic button{font:inherit;color:inherit;border:0;cursor:pointer;min-height:44px;-webkit-tap-highlight-color:transparent}#gmusic button:focus-visible{outline:3px solid var(--a);outline-offset:-3px}" +
      "#gmusic .gt{border-radius:22px;padding:0 16px;font-size:15px;font-weight:800;background:none;border:2px solid var(--a);white-space:nowrap}#gmusic .gt[aria-checked=true]{background:var(--a);color:var(--i)}" +
      "#gmusic .gl{overflow-y:auto;overscroll-behavior:contain;padding:0 12px 4px;-webkit-overflow-scrolling:touch}#gmusic .gs{position:relative;display:flex;align-items:center;gap:12px;width:100%;padding:9px 12px;border-radius:14px;background:none;text-align:left}" +
      "#gmusic .gs b{display:block;font-size:17px;font-weight:800;line-height:1.25}#gmusic .gs span span{display:block;font-size:14px;line-height:1.35;opacity:.85}#gmusic .gs[aria-checked=true]{background:var(--a);color:var(--i)}" +
      "#gmusic .gs i{flex:none;width:22px;height:22px;border-radius:50%;border:2px solid currentColor}#gmusic .gs[aria-checked=true] i{border-width:7px}#gmusic .gl.off .gs{opacity:.62}" +
      "#gmusic .gn{font-size:13px;line-height:1.4;opacity:.8;padding:8px 18px 0}#gmusic .gd{margin:12px 16px calc(16px + env(safe-area-inset-bottom,0px));border-radius:14px;background:var(--a);color:var(--i);font-size:17px;font-weight:800;min-height:50px}" +
      "@media(min-width:620px){#gmusic{align-items:center}#gmusic .gb{border-radius:24px}}@media(max-height:480px){#gmusic .gh{padding:8px 16px 6px}#gmusic .gn{display:none}#gmusic .gd{margin:6px 16px;min-height:44px}}";
    w.innerHTML = "<style>" + css + '</style><div class="gb" role="dialog" aria-modal="true" aria-label="Pick your music"><div class="gh"><h2>Pick your music</h2><button type="button" class="gt" role="switch"></button></div><div class="gl" role="radiogroup" aria-label="Music style">' +
      o.list.map(function (s) { return '<button type="button" class="gs" role="radio" data-id="' + s.id + '"><i></i><span><b>' + esc(s.n) + "</b><span>" + esc(s.who + ": " + s.d) + "</span></span></button>"; }).join("") +
      '</div><p class="gn">' + esc(o.note || "Tap one to hear it. Your choice is saved.") + '</p><button type="button" class="gd">Done</button></div>';
    var tog = w.querySelector(".gt"), rows = [].slice.call(w.querySelectorAll(".gs"));
    function draw() { var on = o.on(), id = o.get(); tog.textContent = on ? "Music on" : "Music off"; tog.setAttribute("aria-checked", on); w.querySelector(".gl").classList.toggle("off", !on); rows.forEach(function (r) { var me = r.dataset.id === id; r.setAttribute("aria-checked", me); r.tabIndex = me ? 0 : -1; }); }
    function close() { document.removeEventListener("keydown", key, true); w.remove(); if (o.done) o.done(); if (back && back.isConnected && back.focus) back.focus({ preventScroll: true }); }
    function choose(id) { o.set(id); if (!o.on()) o.toggle(true); draw(); }
    function key(e) {
      e.stopPropagation(); if (e.key === "Escape") { e.preventDefault(); close(); return; } var i = rows.indexOf(document.activeElement);
      if (i >= 0 && /^Arrow(Up|Down)$/.test(e.key)) { e.preventDefault(); var r = rows[(i + (e.key === "ArrowDown" ? 1 : rows.length - 1)) % rows.length]; choose(r.dataset.id); r.focus(); }
      if (e.key === "Tab") { var f = [tog, w.querySelector('.gs[tabindex="0"]') || rows[0], w.querySelector(".gd")], j = f.indexOf(document.activeElement); e.preventDefault(); f[(j + (e.shiftKey ? f.length - 1 : 1) + (j < 0 && e.shiftKey ? 1 : 0)) % f.length].focus(); }
    }
    ["pointerdown", "pointerup", "mousedown", "mouseup", "touchstart", "touchmove", "touchend", "click"].forEach(function (n) { w.addEventListener(n, function (e) { e.stopPropagation(); }, { passive: true }); });
    w.addEventListener("click", function (e) { var b = e.target.closest("button"); if (e.target === w || (b && b.className === "gd")) close(); else if (b === tog) { o.toggle(!o.on()); draw(); } else if (b) choose(b.dataset.id); });
    document.addEventListener("keydown", key, true); draw(); document.body.appendChild(w); var c = w.querySelector('.gs[aria-checked=true]'); if (c) { c.scrollIntoView({ block: "nearest" }); c.focus({ preventScroll: true }); }
  }
  return { styles: STYLES, info: info, player: player, picker: picker, parse: parse, songs: SONGS, hz: hz, midi: midi };
})();
