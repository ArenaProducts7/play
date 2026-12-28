/* ================= Game Music: 24 labelled styles for children, youth and adults, one picker =================
   Everything here is played live by the device from the notes below, so there are no recordings to license or download.
   Original music, calm but easy to nod to, plus old tunes that are out of copyright (see LICENCES.md). Tuned so the note C is 528 Hz (A = 444 Hz).
   Used by every game with music: change it here, then run each game's build (README.md). For enjoyment only: no learning claims. */
var GameMusic = (function () {
  "use strict";
  var A4 = 528 / Math.pow(2, 3 / 12);
  /* g = loudness trim, from tests/measure.py, so that every style is equally quiet */
  /* for: which tabs of the picker show it. k children, t youth, a adults */
  var STYLES = [
    { id: "sing", for: "k", n: "Sing-Along Time", who: "Ages 3 to 7", d: "nursery tunes with a gentle bounce", g: 0.68 },
    { id: "cloud", for: "k", n: "Cloud Hop", who: "Ages 3 to 9", d: "soft bells and a slow, easy beat", g: 0.70 },
    { id: "teddy", for: "k", n: "Teddy Bear Stroll", who: "Ages 3 to 8", d: "a happy whistle and a walking beat", g: 0.56 },
    { id: "piano", for: "k", n: "Happy Piano", who: "Ages 4 to 7", d: "bouncy piano and soft claps", g: 0.66 },
    { id: "box", for: "k", n: "Music Box Pop", who: "Ages 3 to 8", d: "twinkly bells with a beat", g: 0.66 },
    { id: "bounce", for: "k", n: "Playground Bounce", who: "Ages 5 to 9", d: "ukulele, whistling and claps", g: 0.61 },
    { id: "island", for: "kta", n: "Island Sunshine", who: "Ages 5 and up", d: "steel drums, sunny and lively", g: 0.58 },
    { id: "lofi", for: "ta", n: "Lo-Fi Chill", who: "Teens and adults", d: "mellow keys and a lazy beat", g: 0.61 },
    { id: "street", for: "t", n: "Street Bounce", who: "Teens", d: "slow, deep and bouncy", g: 0.57 },
    { id: "afro", for: "ta", n: "Afro Sunshine", who: "Teens and adults", d: "warm guitar and rolling drums", g: 0.64 },
    { id: "night", for: "t", n: "Night Drive", who: "Teens", d: "glowing synths, smooth and steady", g: 0.57 },
    { id: "garage", for: "t", n: "Garage Skip", who: "Teens", d: "light, skippy UK beat", g: 0.72 },
    { id: "arcade", for: "kt", n: "Arcade Quest", who: "Ages 7 to 12", d: "bouncy retro game music", g: 0.77 },
    { id: "space", for: "kt", n: "Space Disco", who: "Ages 8 to 13", d: "glowing synths and a dance beat", g: 0.6 },
    { id: "soul", for: "a", n: "Soul Sunday", who: "Adults", d: "warm keys and an easy sway", g: 0.62 },
    { id: "jazz", for: "a", n: "Café Jazz", who: "Adults", d: "relaxed piano with a swing", g: 0.57 },
    { id: "bossa", for: "a", n: "Bossa Breeze", who: "Adults", d: "soft guitar by the sea", g: 0.57 },
    { id: "roots", for: "ta", n: "Easy Skank", who: "Teens and adults", d: "laid-back reggae", g: 0.48 },
    { id: "house", for: "a", n: "Sunset House", who: "Adults", d: "smooth, steady dance beat", g: 0.61 },
    { id: "ama", for: "ta", n: "Amapiano Sunset", who: "Teens and adults", d: "deep log drum and light keys", g: 0.78 },
    { id: "funk", for: "a", n: "Easy Funk", who: "Adults", d: "a strutting bass and guitar", g: 0.69 },
    { id: "groove", for: "ta", n: "Feel-Good Beats", who: "Ages 11 to adult", d: "a groove to nod your head to", g: 0.65 },
    { id: "claps", for: "kta", n: "Happy Claps", who: "All ages", d: "big clap-along tune", g: 0.58 },
    { id: "quiet", for: "kta", n: "Quiet Piano", who: "All ages", d: "calm, for when you want no beat", g: 1.1 }
  ];
  /* ---- the tunes. note:length, _ is a rest; one chord name per bar, or two with a comma ---- */
  var SONGS = {
    twinkle: { u: 8, c: "C|F,C|F,C|G,C|C,F|C,G|C,F|C,G|C|F,C|F,C|G,C", m: "c5:2 c5:2 g5:2 g5:2|a5:2 a5:2 g5:4|f5:2 f5:2 e5:2 e5:2|d5:2 d5:2 c5:4|g5:2 g5:2 f5:2 f5:2|e5:2 e5:2 d5:4|g5:2 g5:2 f5:2 f5:2|e5:2 e5:2 d5:4|c5:2 c5:2 g5:2 g5:2|a5:2 a5:2 g5:4|f5:2 f5:2 e5:2 e5:2|d5:2 d5:2 c5:4" },
    frere: { u: 8, c: "C|C|C|C|C|C|C|C", m: "c5:2 d5:2 e5:2 c5:2|c5:2 d5:2 e5:2 c5:2|e5:2 f5:2 g5:4|e5:2 f5:2 g5:4|g5:1 a5:1 g5:1 f5:1 e5:2 c5:2|g5:1 a5:1 g5:1 f5:1 e5:2 c5:2|c5:2 g4:2 c5:4|c5:2 g4:2 c5:4" },
    london: { u: 8, c: "C|C|G|C|C|C|G|C", m: "g5:3 a5:1 g5:2 f5:2|e5:2 f5:2 g5:4|d5:2 e5:2 f5:4|e5:2 f5:2 g5:4|g5:3 a5:1 g5:2 f5:2|e5:2 f5:2 g5:4|d5:4 g5:4|e5:2 c5:6" },
    row: { u: 6, c: "C|C|C|C|C|C|G|C", m: "c5:3 c5:3|c5:2 d5:1 e5:3|e5:2 d5:1 e5:2 f5:1|g5:6|c6:1 c6:1 c6:1 g5:1 g5:1 g5:1|e5:1 e5:1 e5:1 c5:1 c5:1 c5:1|g5:2 f5:1 e5:2 d5:1|c5:6" },
    ode: { u: 8, c: "C|C,G|C|C,G|C|C,G|C|G,C|G,C|G,C|G,C|C,G|C|C,G|C|G,C", m: "e5:2 e5:2 f5:2 g5:2|g5:2 f5:2 e5:2 d5:2|c5:2 c5:2 d5:2 e5:2|e5:3 d5:1 d5:4|e5:2 e5:2 f5:2 g5:2|g5:2 f5:2 e5:2 d5:2|c5:2 c5:2 d5:2 e5:2|d5:3 c5:1 c5:4|d5:2 d5:2 e5:2 c5:2|d5:2 e5:1 f5:1 e5:2 c5:2|d5:2 e5:1 f5:1 e5:2 d5:2|c5:2 d5:2 g4:4|e5:2 e5:2 f5:2 g5:2|g5:2 f5:2 e5:2 d5:2|c5:2 c5:2 d5:2 e5:2|d5:3 c5:1 c5:4" },
    clair: { u: 8, c: "C|C,G|C,G|C|C|C,G|C,G|C|G|D7|G,D7|G|C|C,G|C,G|C", m: "c5:2 c5:2 c5:2 d5:2|e5:4 d5:4|c5:2 e5:2 d5:2 d5:2|c5:8|c5:2 c5:2 c5:2 d5:2|e5:4 d5:4|c5:2 e5:2 d5:2 d5:2|c5:8|d5:2 d5:2 d5:2 d5:2|a4:4 a4:4|d5:2 c5:2 b4:2 a4:2|g4:8|c5:2 c5:2 c5:2 d5:2|e5:4 d5:4|c5:2 e5:2 d5:2 d5:2|c5:8" },
    lightly: { u: 8, c: "C|G|C|C|C|G|C,G|C|G|G|C|C|C|G|C,G|C", m: "g5:2 e5:2 e5:4|f5:2 d5:2 d5:4|c5:2 d5:2 e5:2 f5:2|g5:2 g5:2 g5:4|g5:2 e5:2 e5:4|f5:2 d5:2 d5:4|c5:2 e5:2 g5:2 g5:2|c5:6 _:2|d5:2 d5:2 d5:2 d5:2|d5:2 e5:2 f5:4|e5:2 e5:2 e5:2 e5:2|e5:2 f5:2 g5:4|g5:2 e5:2 e5:4|f5:2 d5:2 d5:4|c5:2 e5:2 g5:2 g5:2|c5:6 _:2" },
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
    claps2: { u: 8, c: "C|G|D|Em|C|G|D|D", m: "c6:3 e6:3 d6:2|b5:3 d6:3 b5:2|a5:3 b5:3 a5:2|g5:6 _:2|c6:3 e6:3 d6:2|b5:3 d6:3 g5:2|a5:1 a5:1 b5:1 b5:1 d6:2 b5:2|a5:6 _:2" },
    cloud: { u: 8, c: "CM7|Am7|FM7|G|CM7|Am7|FM7|C", m: "e5:2 g5:1 e5:1 d5:2 c5:2|e5:3 d5:1 c5:4|a4:1 c5:1 f5:2 e5:2 c5:2|d5:6 _:2|e5:2 g5:1 e5:1 d5:2 c5:2|e5:2 g5:2 a5:4|a5:1 g5:1 f5:2 e5:1 f5:1 a5:2|g5:6 _:2" },
    cloud2: { u: 8, c: "FM7|G|Em7|Am7|FM7|G|CM7|CM7", m: "a5:3 g5:1 f5:4|b5:3 a5:1 g5:4|g5:2 b5:2 g5:2 e5:2|a5:6 _:2|a5:3 g5:1 f5:2 a5:2|g5:3 a5:1 b5:4|g5:2 e5:2 d5:2 e5:2|g5:6 _:2" },
    teddy: { u: 8, c: "F|F|Bb|C|F|Dm|Gm,C|F", m: "f5:2 a5:1 f5:1 c5:2 f5:2|a5:2 c6:1 a5:1 f5:4|d5:2 f5:1 d5:1 bb5:2 f5:2|g5:6 _:2|f5:2 a5:1 f5:1 c5:2 f5:2|a5:2 f5:2 d5:4|g5:2 bb5:2 g5:1 f5:1 e5:2|f5:6 _:2" },
    teddy2: { u: 8, c: "Bb|F|C7|F|Bb|F|G7|C7", m: "d5:1 f5:1 bb5:2 f5:2 d5:2|c5:1 f5:1 a5:2 f5:4|e5:1 g5:1 bb5:2 g5:2 e5:2|f5:6 _:2|d5:1 f5:1 bb5:2 f5:2 d5:2|c5:1 f5:1 a5:2 c6:4|b5:2 g5:2 d5:2 g5:2|c6:6 _:2" },
    lofi: { u: 8, c: "Dm7|G7|CM7|Am7|Dm7|G7|CM7|CM7", m: "f5:2 a5:1 c6:1 _:2 a5:2|g5:3 f5:1 d5:4|e5:2 g5:1 b5:1 _:2 g5:2|e5:6 _:2|f5:2 a5:1 c6:1 _:2 a5:2|b5:3 a5:1 g5:4|e5:1 d5:1 e5:2 g5:2 d5:2|e5:6 _:2" },
    lofi2: { u: 8, c: "FM7|Em7|Dm7|CM7|FM7|Em7|Dm7|G7", m: "c5:2 e5:2 a5:4|b4:2 d5:2 g5:4|a4:2 c5:2 f5:3 d5:1|e5:6 _:2|a5:2 g5:1 e5:1 c5:4|g5:2 e5:1 d5:1 b4:4|f5:1 e5:1 d5:2 a4:2 d5:2|d5:6 _:2" },
    street: { u: 8, c: "Am7|Am7|FM7|G|Am7|Am7|FM7|Em7", m: "a5:1 e5:1 _:1 c5:1 d5:1 e5:1 _:2|a5:1 e5:1 _:1 g5:1 e5:2 _:2|a5:1 e5:1 _:1 c5:1 d5:1 e5:1 _:2|d5:3 b4:3 _:2|a5:1 e5:1 _:1 c5:1 d5:1 e5:1 _:2|a5:1 c6:1 _:1 b5:1 a5:2 _:2|a5:1 g5:1 _:1 e5:1 c5:2 e5:2|e5:6 _:2" },
    street2: { u: 8, c: "FM7|G|Am7|Em7|FM7|G|Am7|Am7", m: "c6:3 b5:1 a5:4|b5:3 a5:1 g5:4|e5:2 a5:2 g5:2 e5:2|d5:2 e5:6|c6:3 b5:1 a5:4|b5:3 d6:1 b5:4|c6:2 b5:1 a5:1 g5:2 e5:2|a5:6 _:2" },
    afro: { u: 8, c: "F|C|Dm|Bb|F|C|Dm|Bb", m: "a5:1 c6:2 a5:1 _:1 g5:1 f5:2|g5:1 e5:2 g5:1 c5:4|f5:1 a5:2 f5:1 _:1 e5:1 d5:2|f5:1 d5:2 f5:1 bb4:4|a5:1 c6:2 a5:1 _:1 g5:1 f5:2|g5:1 e5:2 g5:1 c6:4|a5:1 f5:2 a5:1 d6:2 a5:2|bb5:1 a5:2 f5:1 f5:2 _:2" },
    afro2: { u: 8, c: "Bb|C|Am|Dm|Bb|C|F|F", m: "d6:3 bb5:3 f5:2|e5:3 g5:3 c6:2|c6:3 a5:3 e5:2|f5:6 _:2|d6:3 bb5:3 f5:2|e5:3 g5:3 c6:2|a5:2 c6:1 a5:1 g5:2 f5:2|f5:6 _:2" },
    night: { u: 8, c: "Am|F|C|G|Am|F|C|G", m: "e5:3 a5:3 c6:2|c6:3 a5:3 f5:2|g5:3 e5:3 g5:2|d5:6 _:2|e5:3 a5:3 c6:2|c6:3 d6:1 c6:4|g5:2 c6:2 e6:2 c6:2|b5:6 _:2" },
    night2: { u: 8, c: "F|G|Em|Am|F|G|C|G", m: "a5:4 c6:4|b5:4 d6:4|b5:3 g5:3 e5:2|a5:6 _:2|a5:2 c6:2 f5:4|g5:2 b5:2 d6:4|e6:2 c6:2 g5:4|d5:6 _:2" },
    garage: { u: 8, c: "Gm7|Cm7|F7|BbM7|Gm7|Cm7|F7|BbM7", m: "d5:1 g5:1 _:1 bb5:1 _:1 g5:1 f5:2|eb5:1 g5:1 _:1 c6:1 _:1 bb5:1 g5:2|f5:1 a5:1 _:1 c6:1 _:1 a5:1 f5:2|f5:2 d5:6|d5:1 g5:1 _:1 bb5:1 _:1 d6:1 bb5:2|c6:1 bb5:1 _:1 g5:1 _:1 eb5:1 g5:2|a5:1 g5:1 _:1 f5:1 _:1 eb5:1 c5:2|d5:6 _:2" },
    garage2: { u: 8, c: "EbM7|F7|Dm7|Gm7|EbM7|F7|BbM7|BbM7", m: "g5:3 bb5:3 d6:2|c6:3 a5:3 f5:2|a5:3 f5:3 d5:2|g5:6 _:2|g5:3 bb5:3 d6:2|eb6:2 c6:2 a5:4|bb5:2 a5:1 f5:1 d5:2 f5:2|f5:6 _:2" },
    soul: { u: 8, c: "CM7|Em7|Am7|FM7|CM7|Em7|FM7|G7", m: "g5:3 e5:1 d5:2 c5:2|b4:2 d5:2 e5:4|c5:1 e5:1 a5:3 g5:1 e5:2|f5:2 e5:2 c5:4|g5:3 e5:1 d5:2 c5:2|b5:2 g5:2 e5:4|a5:1 g5:1 f5:2 e5:2 c5:2|d5:6 _:2" },
    soul2: { u: 8, c: "Am7|D7|GM7|CM7|Am7|D7|GM7|G7", m: "c6:3 a5:1 g5:4|f#5:2 a5:2 c6:4|b5:3 g5:1 d5:4|e5:6 _:2|c6:3 a5:1 g5:2 e5:2|f#5:2 a5:1 c6:1 a5:4|b5:2 a5:1 g5:1 d5:2 g5:2|f5:6 _:2" },
    jazz: { u: 8, c: "Dm7|G7|CM7|A7|Dm7|G7|CM7|CM7", m: "a5:1 f5:1 d5:2 f5:1 a5:3|b5:1 g5:1 f5:2 d5:4|e5:1 g5:1 b5:2 g5:1 e5:3|c#5:2 e5:2 g5:4|a5:1 f5:1 d5:2 f5:1 a5:3|b5:1 a5:1 g5:2 f5:1 d5:3|e5:2 g5:1 e5:1 d5:2 b4:2|e5:6 _:2" },
    jazz2: { u: 8, c: "FM7|Em7|Dm7|CM7|FM7|Em7|Dm7|G7", m: "c6:2 a5:1 f5:1 e5:4|b5:2 g5:1 e5:1 d5:4|a5:2 f5:1 d5:1 c5:4|b4:2 e5:6|c6:2 a5:1 f5:1 a5:4|b5:2 g5:1 e5:1 g5:4|f5:1 a5:1 c6:2 a5:2 f5:2|g5:6 _:2" },
    bossa: { u: 8, c: "GM7|Em7|Am7|D7|GM7|Em7|Am7|D7", m: "b5:3 a5:1 g5:2 d5:2|e5:3 g5:1 b5:4|c6:3 b5:1 a5:2 e5:2|f#5:6 _:2|b5:3 a5:1 g5:2 d5:2|e5:2 g5:2 b5:2 d6:2|c6:2 a5:2 g5:2 e5:2|a5:6 _:2" },
    bossa2: { u: 8, c: "CM7|D7|Bm7|Em7|CM7|D7|GM7|GM7", m: "e5:2 g5:1 b5:3 g5:2|f#5:2 a5:1 c6:3 a5:2|d6:2 b5:1 a5:3 f#5:2|g5:6 _:2|e5:2 g5:1 b5:3 g5:2|a5:2 c6:1 a5:3 f#5:2|b5:2 a5:1 g5:3 d5:2|g5:6 _:2" },
    roots: { u: 8, c: "C|Dm|G|C|Am|F|G|C", m: "g5:2 e5:1 g5:1 _:2 a5:2|f5:2 d5:1 f5:1 a5:4|g5:2 d5:1 g5:1 b5:2 g5:2|e5:6 _:2|c6:2 a5:1 e5:1 _:2 a5:2|a5:2 f5:1 a5:1 c6:4|b5:2 g5:1 f5:1 d5:2 g5:2|e5:6 _:2" },
    roots2: { u: 8, c: "Am|F|C|G|Am|F|G|G", m: "e5:3 a5:1 c6:4|a5:3 f5:1 c5:4|g5:3 e5:1 g5:4|d5:6 _:2|e5:3 a5:1 c6:4|c6:2 d6:1 c6:1 a5:4|b5:2 d6:2 b5:2 g5:2|g5:6 _:2" },
    house: { u: 8, c: "Am7|FM7|CM7|G|Am7|FM7|CM7|G", m: "c6:2 _:1 a5:1 g5:2 e5:2|c6:2 _:1 a5:1 g5:2 a5:2|b5:2 _:1 g5:1 e5:4|d5:6 _:2|c6:2 _:1 a5:1 g5:2 e5:2|f5:2 _:1 a5:1 c6:4|e6:2 _:1 b5:1 g5:4|d6:2 b5:4 _:2" },
    house2: { u: 8, c: "FM7|G|Am7|Em7|FM7|G|Am7|Am7", m: "a5:2 c6:2 e6:4|d6:2 b5:2 g5:4|c6:2 a5:2 e5:4|g5:6 _:2|a5:2 c6:2 e6:4|d6:2 b5:2 d6:4|c6:2 b5:2 a5:2 g5:2|a5:6 _:2" },
    ama: { u: 8, c: "Dm7|Am7|BbM7|C|Dm7|Am7|BbM7|C", m: "a5:1 _:1 f5:1 _:1 d5:1 f5:1 a5:2|g5:1 _:1 e5:1 _:1 c5:1 e5:1 a4:2|f5:1 _:1 d5:1 _:1 bb4:1 d5:1 f5:2|g5:6 _:2|a5:1 _:1 f5:1 _:1 d5:1 f5:1 c6:2|c6:1 _:1 a5:1 _:1 g5:1 e5:1 a5:2|bb5:1 _:1 a5:1 _:1 f5:1 d5:1 f5:2|e5:6 _:2" },
    ama2: { u: 8, c: "BbM7|C|Am7|Dm7|BbM7|C|Dm7|Dm7", m: "d6:3 a5:3 f5:2|e5:3 g5:3 c6:2|c6:3 g5:3 e5:2|f5:6 _:2|d6:3 a5:3 bb5:2|c6:3 g5:3 e5:2|f5:2 a5:2 c6:2 a5:2|d5:6 _:2" },
    funk: { u: 8, c: "Em7|A7|Em7|A7|CM7|Bm7|Am7|D7", m: "e5:1 g5:1 _:1 b5:1 a5:1 g5:1 e5:2|c#5:1 e5:1 _:1 g5:1 e5:4|e5:1 g5:1 _:1 b5:1 d6:1 b5:1 g5:2|a5:6 _:2|b5:2 g5:1 e5:1 c5:4|a5:2 f#5:1 d5:1 b4:4|c5:1 e5:1 a5:2 g5:1 e5:1 c5:2|d5:2 f#5:2 a5:2 _:2" },
    funk2: { u: 8, c: "CM7|D7|Bm7|Em7|CM7|D7|Em7|Em7", m: "g5:3 b5:3 e6:2|d6:3 c6:3 a5:2|f#5:3 a5:3 b5:2|g5:6 _:2|g5:3 b5:3 e6:2|d6:3 a5:3 c6:2|b5:2 g5:1 e5:1 d5:2 g5:2|e5:6 _:2" }
  };
  /* parts: song name, "-" + song name for the backing alone (a breather), or "~" + song name for a new tune made up over its chords, so no two rounds are the same. lead: instruments taken in turn. keys: shifts in semitones */
  var PLAY = {
    sing: { bpm: 104, lead: ["mallet", "flute", "box"], keys: [0], parts: ["twinkle", "frere", "row", "london", "clair", "ode", "lightly"], fresh: true },
    piano: { bpm: 112, lead: ["piano"], keys: [0, -2, 2], parts: ["piano", "piano", "piano2", "piano", "~piano", "piano2", "piano", "-piano"] },
    box: { bpm: 108, lead: ["box"], keys: [-3, -5, -2], parts: ["box", "box", "box2", "box", "~box", "box2", "box", "-box"] },
    bounce: { bpm: 116, lead: ["flute", "mallet"], keys: [0, -2, -3], parts: ["bounce", "bounce", "bounce2", "bounce", "~bounce", "bounce2", "bounce", "-bounce"] },
    island: { bpm: 108, lead: ["pan"], keys: [0, -2, 3], parts: ["island", "island", "island2", "island", "~island", "island2", "island", "-island"] },
    arcade: { bpm: 120, lead: ["chip", "mallet"], keys: [0, -3, 2], parts: ["arcade", "arcade", "arcade2", "arcade", "~arcade", "arcade2", "arcade", "-arcade"] },
    space: { bpm: 114, lead: ["glow", "chip"], keys: [0, -2, 1], parts: ["space", "space", "space2", "space", "~space", "space2", "space", "-space"] },
    groove: { bpm: 100, swing: .18, lead: ["ep", "mallet"], keys: [0, -2, 3], parts: ["groove", "groove", "groove2", "groove", "~groove", "groove2", "groove", "-groove"] },
    claps: { bpm: 116, lead: ["flute", "mallet"], keys: [-5, -7, -3], parts: ["claps", "claps", "claps2", "claps", "~claps", "claps2", "claps", "-claps"] },
    cloud: { bpm: 88, swing: .12, lead: ["box", "mallet"], keys: [0, -2, 3], parts: ["cloud", "cloud", "cloud2", "cloud", "~cloud", "cloud2", "cloud", "~cloud2", "-cloud"] },
    teddy: { bpm: 92, swing: .3, lead: ["flute", "piano"], keys: [0, -2, 2], parts: ["teddy", "teddy", "teddy2", "teddy", "~teddy", "teddy2", "teddy", "~teddy2", "-teddy"] },
    lofi: { bpm: 80, swing: .28, lead: ["ep", "gtr"], keys: [0, 3, -2], parts: ["lofi", "lofi", "lofi2", "lofi", "~lofi", "lofi2", "lofi", "~lofi2", "-lofi"] },
    street: { bpm: 72, lead: ["mallet", "flute"], keys: [0, -2, 3], parts: ["street", "street", "street2", "street", "~street", "street2", "street", "~street2", "-street"] },
    afro: { bpm: 102, lead: ["gtr", "pan"], keys: [0, -3, 2], parts: ["afro", "afro", "afro2", "afro", "~afro", "afro2", "afro", "~afro2", "-afro"] },
    night: { bpm: 98, lead: ["glow", "chip"], keys: [0, -2, 3], parts: ["night", "night", "night2", "night", "~night", "night2", "night", "~night2", "-night"] },
    garage: { bpm: 124, swing: .14, lead: ["ep", "mallet"], keys: [0, -2, 2], parts: ["garage", "garage", "garage2", "garage", "~garage", "garage2", "garage", "~garage2", "-garage"] },
    soul: { bpm: 84, swing: .22, lead: ["ep", "reed"], keys: [0, -4, 3], parts: ["soul", "soul", "soul2", "soul", "~soul", "soul2", "soul", "~soul2", "-soul"] },
    jazz: { bpm: 96, swing: .33, lead: ["piano", "reed"], keys: [0, -2, 3], parts: ["jazz", "jazz", "jazz2", "jazz", "~jazz", "jazz2", "jazz", "~jazz2", "-jazz"] },
    bossa: { bpm: 108, lead: ["gtr", "flute"], keys: [0, -2, -4], parts: ["bossa", "bossa", "bossa2", "bossa", "~bossa", "bossa2", "bossa", "~bossa2", "-bossa"] },
    roots: { bpm: 76, swing: .1, lead: ["organ", "reed"], keys: [0, 2, -3], parts: ["roots", "roots", "roots2", "roots", "~roots", "roots2", "roots", "~roots2", "-roots"] },
    house: { bpm: 112, lead: ["glow", "ep"], keys: [0, -2, 3], parts: ["house", "house", "house2", "house", "~house", "house2", "house", "~house2", "-house"] },
    ama: { bpm: 108, lead: ["ep", "flute"], keys: [0, 2, -3], parts: ["ama", "ama", "ama2", "ama", "~ama", "ama2", "ama", "~ama2", "-ama"] },
    funk: { bpm: 98, swing: .08, lead: ["gtr", "organ"], keys: [0, -2, 3], parts: ["funk", "funk", "funk2", "funk", "~funk", "funk2", "funk", "~funk2", "-funk"] }
  };
  /* the band behind each newer style, one bar. bass: [when, notes above the root, length, loudness]; keys: [instrument, when, length, loudness, lowest note]; the rest: when each drum plays */
  var BEAT = {
    cloud: { bass: [[0, 0, 3, .11], [4, 7, 2, .08], [6, 0, 2, .07]], keys: ["uke", [2, 5, 6], 1, .02, 57], pad: .012, kick: [0, 4], rim: [2, 6], shake: .009 },
    teddy: { bass: [[0, 0, 2, .11], [2, 7, 2, .08], [4, 0, 2, .1], [6, 7, 2, .08]], keys: ["uke", [2, 3, 6, 7], .8, .02, 55], kick: [0, 4], rim: [2, 6], shake: .01 },
    lofi: { bass: [[0, 0, 3, .13], [3, 0, 1, .07], [5, 7, 2, .09]], keys: ["ep", [0, 3], 3, .024, 55], kick: [0, 3, 5], snare: [2, 6], hat: [0, 1, 2, 3, 4, 5, 6, 7], hv: .017 },
    street: { bass: [[0, 0, 3, .15], [3, 0, 1, .09], [5.5, 0, 1.5, .12]], keys: ["ep", [0], 7, .024, 55], pad: .01, kick: [0, 3, 5.5], clap: [4], hat: [0, .5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5, 7, 7.25, 7.5, 7.75], hv: .013 },
    afro: { bass: [[0, 0, 1.4, .13], [3, 0, 1, .1], [4, 7, 1.4, .1], [6, 12, 1, .09]], keys: ["uke", [1.5, 3, 5.5, 7], .8, .022, 57], kick: [0, 3, 4, 7], rim: [1.5, 3, 5, 6.5], shake: .014 },
    night: { bass: [[0, 0, .8, .1], [1, 0, .8, .07], [2, 0, .8, .09], [3, 0, .8, .07], [4, 0, .8, .1], [5, 0, .8, .07], [6, 0, .8, .09], [7, 7, .8, .07]], keys: ["blip", [1, 3, 4.5, 6], .5, .018, 60], pad: .024, kick: [0, 4], snare: [2, 6], hat: [1, 3, 5, 7], hv: .018 },
    garage: { bass: [[0, 0, 1.4, .13], [2.5, 0, .6, .09], [3.5, 12, .5, .08], [5, 7, 1, .1], [6.5, 0, 1, .09]], keys: ["organ", [1, 3.5, 6], .5, .016, 57], kick: [0, 5], snare: [2, 6], hat: [1, 1.5, 3, 3.5, 4.5, 5.5, 7, 7.5], hv: .018, shake: .007 },
    soul: { bass: [[0, 0, 2.5, .13], [3, 7, 1, .08], [4, 0, 2, .11], [7, 10, 1, .07]], keys: ["organ", [0, 4], 3.6, .012, 55], keys2: ["gtr", [2, 6], .7, .02, 60], kick: [0, 3, 4.5], snare: [2, 6], hat: [0, 1, 2, 3, 4, 5, 6, 7], hv: .013 },
    jazz: { walk: .1, keys: ["ep", [1, 4], 1.6, .02, 55], kick: [0], brush: [2, 6], hat: [0, 2, 3, 4, 6, 7], hv: .018 },
    bossa: { bass: [[0, 0, 2.8, .12], [3, 7, 1, .08], [4, 7, 2.8, .11], [7, 0, 1, .07]], keys: ["gtr", [0, 2, 5, 7], .9, .022, 55], kick: [0, 3, 4, 7], rim: [0, 3, 6], shake: .012 },
    roots: { bass: [[0, 0, 2, .14], [2, 7, 1, .1], [3, 4, 1, .09], [5, 0, 1.4, .12], [6.5, 7, 1, .1]], keys: ["organ", [2, 6], .45, .03, 60], keys2: ["organ", [1, 3, 5, 7], .35, .01, 55], kick: [4], rim: [4], hat: [0, 2, 3, 4, 6, 7], hv: .018 },
    house: { bass: [[1, 0, .8, .1], [3, 0, .8, .1], [5, 0, .8, .1], [7, 7, .8, .09]], keys: ["ep", [1, 3, 6], .7, .022, 57], pad: .014, kick: [0, 2, 4, 6], clap: [2, 6], hat: [1, 3, 5, 7], hv: .021, shake: .007 },
    ama: { log: [[1.5, 0, .11], [3, 0, .13], [4.5, 12, .08], [5.5, 7, .1], [7, 0, .12]], keys: ["ep", [0, 2.5, 5], .8, .02, 57], pad: .01, kick: [0, 2, 4, 6], rim: [3, 6.5], shake: .016 },
    funk: { bass: [[0, 0, .9, .14], [1.5, 0, .4, .08], [2.5, 12, .5, .09], [4, 0, .9, .12], [5.5, 7, .4, .08], [6.5, 10, .5, .09]], keys: ["gtr", [1, 1.5, 3, 5, 5.5, 7], .35, .02, 60], kick: [0, 3, 4.5], snare: [2, 6], hat: [0, 1, 2, 3, 4, 5, 6, 7], hv: .017 }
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
      gtr = make({ h: [1, .45, .22, .08, .03], a: .006, dec: 1, wet: .45 }), organ = make({ h: [1, .5, .22, .08], a: .012, rel: .06, vib: 4, wet: .4 }), reed = make({ h: [1, .42, .26, .12, .04], a: .05, rel: .12, vib: 7, wet: .7 }),
      ep = make({ h: [1, .22, .03, 0, 0, 0, .02], a: .01, dec: 1, wet: .6 }), pad = make({ h: [.5, 0, .05], a: 1, rel: .8, pair: 6, wet: .8 }), bass = make({ h: [1, .3, .05], a: .015, rel: .1 }), block = make({ h: [1], a: .004, dec: 1, wet: .4 });
    return {
      piano: function (m, t, v, d) { piano(m, t, v, Math.max(1.2, d * 2.2)); }, box: function (m, t, v) { box(m, t, v * .85, 1.6); }, mallet: function (m, t, v) { mallet(m, t, v * 1.25, .75); }, uke: function (m, t, v) { uke(m, t, v, .5); },
      pan: function (m, t, v, d) { pan(m, t, v, Math.max(.8, Math.min(1.4, d * 1.6))); }, flute: function (m, t, v, d) { flute(m, t, v * .8, d * .9); }, chip: function (m, t, v, d) { chip(m, t, v * .5, d * .8); }, blip: function (m, t, v) { blip(m, t, v * .7, .16); },
      glow: function (m, t, v, d) { glow(m, t, v * .8, d); }, ep: function (m, t, v, d) { ep(m, t, v, Math.max(.9, d * 1.8)); }, pad: function (m, t, v, d) { pad(m, t, v, d); }, bass: function (m, t, v, d) { bass(m, t, v * .8, d * .85); },
      gtr: function (m, t, v, d) { gtr(m, t, v, Math.max(.6, d * 1.7)); }, organ: function (m, t, v, d) { organ(m, t, v * .75, d); }, reed: function (m, t, v, d) { reed(m, t, v * .6, d * .92); },
      rim: function (t, v) { block(79, t, v * .7, .05); noise(t, v * .5, "bandpass", 2200, .04); }, hat: function (t, v) { noise(t, v, "bandpass", 7000, .035); }, snare: function (t, v) { noise(t, v, "bandpass", 1300, .16); block(55, t, v * .9, .1); },
      brush: function (t, v) { noise(t, v, "bandpass", 3000, .22); },
      log: function (m, t, v) { var o = ctx.createOscillator(), g = ctx.createGain(); o.setPeriodicWave(ctx.createPeriodicWave(new Float32Array(4), new Float32Array([0, 1, .32, .08]), { disableNormalization: true })); o.frequency.setValueAtTime(hz(m) * 1.5, t); o.frequency.exponentialRampToValueAtTime(hz(m), t + .05); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + .5); o.connect(g); g.connect(bus); o.start(t); o.stop(t + .53); },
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
    var G = BEAT[style];
    if (G) {
      if (G.bass) G.bass.forEach(function (b) { var c = ch(b[0]), iv = b[1] === 7 || b[1] === 12 || !b[1] ? b[1] : b[1] === 4 ? c.q[1] : c.q[3] || 7; I.bass(low(c, k) + iv, at(b[0]), b[3], u * b[2]); });
      if (G.log) G.log.forEach(function (b) { I.log(low(ch(b[0]), k) + b[1], at(b[0]), b[2]); });
      if (G.walk) [0, 2, 4, 6].forEach(function (x, i) { var c = ch(x); I.bass(low(c, k) + [0, c.q[1], c.q[2], c.q[3] || 12][i], at(x), G.walk, u * 1.8); });
      [G.keys, busy && G.keys2].forEach(function (y) { if (y) each(y[1], function (x, c) { strum(y[0], x, c, y[3], y[4], u * y[2]); }); });
      if (G.pad) near(ch(0), k, 52).forEach(function (n) { I.pad(n, at(0), G.pad, u * L); });
      each(G.kick, function (x) { I.kick(at(x), x ? .1 : .13); }); each(G.clap || [], function (x) { I.clap(at(x), .036); }); each(G.snare || [], function (x) { I.snare(at(x), .04); }); each(G.brush || [], function (x) { I.brush(at(x), .02); }); each(G.rim || [], function (x) { I.rim(at(x), .045); });
      if (G.hat) each(busy ? G.hat : G.hat.filter(function (x) { return x % 1 === 0; }), function (x) { I.hat(at(x), G.hv * (x % 2 ? 1 : .7)); }); if (G.shake) for (var h = 0; h < L; h++) I.shake(at(h), G.shake * (h % 2 ? 1 : .5));
      return;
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
  /* ---- a fresh tune over a song's chords: a short idea, repeated so it sticks, that always lands on the chord ---- */
  var RHY = [[0, 2, 3, 6], [0, 1, 2, 4, 6], [0, 3, 4, 6], [0, 2, 4, 5, 6], [0, 3, 6], [0, 1, 3, 4]], SCALE = [0, 2, 4, 5, 7, 9, 11], FIVE = [0, 2, 4, 7, 9];
  function keyOf(s) { // the major key that fits the most chord notes
    var best = -1, key = 0, last = s.bars[s.bars.length - 1].c[0], j, n;
    for (j = 0; j < 12; j++) { n = 0; s.bars.forEach(function (b) { b.c.forEach(function (c) { c.q.forEach(function (q) { if (SCALE.indexOf((c.r + q - j + 24) % 12) >= 0) n++; }); if (c.r === j && c.q[1] === 4) n += .5; }); }); if (last.r === j) n += .3; if (n > best) { best = n; key = j; } }
    return key;
  }
  function jam(s) {
    if (s.key === undefined) s.key = keyOf(s); var r1 = pick(RHY), r2 = pick(RHY), moves = [r1, r2].map(function (r) { return r.map(function () { return pick([-2, -1, -1, 0, 1, 1, 2]); }); }), start = 74 + rnd(6);
    return s.bars.map(function (b, i) {
      var end = i % 4 === 3, w = i % 2, at = end ? [0, 2] : (w ? r2 : r1), at2 = start, m = [];
      at.forEach(function (x, n) {
        var c = b.c[b.c.length > 1 && x >= 4 ? 1 : 0], tones = c.q.map(function (q) { return (c.r + q) % 12; }), strong = x % 4 === 0 || end;
        at2 += moves[w][n] * 2; if (at2 > 84) at2 -= 7; if (at2 < 67) at2 += 7;
        for (var d = 0; d < 7; d++) { var hit = [at2 + d, at2 - d].filter(function (p) { var pc = p % 12; if (tones.indexOf(pc) >= 0) return true; return !strong && FIVE.indexOf((pc - s.key + 12) % 12) >= 0 && tones.every(function (t) { var g = (pc - t + 12) % 12; return g !== 1 && g !== 11; }); })[0]; if (hit) { at2 = hit; break; } }
        m.push([x, at2, (n + 1 < at.length ? at[n + 1] : end ? 6 : 8) - x]);
      });
      return { m: m, len: b.len, c: b.c };
    });
  }
  /* ---- one round of a style = a list of bars, each a function that plays itself and returns its length in seconds ---- */
  function round(style, no, I) {
    if (style === "quiet") return quietRound(I);
    var P = PLAY[style], k = P.keys[no % P.keys.length], out = [], parts = P.parts.slice();
    parts.forEach(function (name, pi) {
      var solo = name.charAt(0) === "-", made = name.charAt(0) === "~", s = parse(solo || made ? name.slice(1) : name), bars = made ? jam(s) : s.bars, again = P.fresh ? 2 : 1;
      for (var r = 0; r < again; r++) (function (r) {
        var lead = P.lead[(P.fresh ? pi + r : made ? no + 1 : no) % P.lead.length], busy = !solo && (P.fresh ? r === 1 : pi > 0);
        bars.forEach(function (bar, bi) {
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

  /* ---- the picker. o: { list, get(), set(id), on(), toggle(bool), look, note, aud }. aud: whose tab opens first, "k", "t" or "a". Styles without "for" (a game's own) show on every tab ---- */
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
      "#gmusic .gg{display:flex;gap:6px;padding:0 14px 10px}#gmusic .gg button{flex:1;padding:0 4px;display:block;text-align:center;border-radius:12px;background:none;font-size:15px;font-weight:700;border:2px solid transparent;opacity:.85;white-space:nowrap}#gmusic .gg button[aria-selected=true]{border-color:var(--a);opacity:1;font-weight:800}" +
      "#gmusic .gs b{display:block;font-size:17px;font-weight:800;line-height:1.25}#gmusic .gs span span{display:block;font-size:14px;line-height:1.35;opacity:.85}#gmusic .gs[aria-checked=true]{background:var(--a);color:var(--i)}" +
      "#gmusic .gs i{flex:none;width:22px;height:22px;border-radius:50%;border:2px solid currentColor}#gmusic .gs[aria-checked=true] i{border-width:7px}#gmusic .gl.off .gs{opacity:.62}" +
      "#gmusic .gn{font-size:13px;line-height:1.4;opacity:.8;padding:8px 18px 0}#gmusic .gd{margin:12px 16px calc(16px + env(safe-area-inset-bottom,0px));text-align:center;border-radius:14px;background:var(--a);color:var(--i);font-size:17px;font-weight:800;min-height:50px}" +
      "@media(min-width:620px){#gmusic{align-items:center}#gmusic .gb{border-radius:24px}}@media(max-height:480px){#gmusic .gh{padding:8px 16px 6px}#gmusic .gn{display:none}#gmusic .gd{margin:6px 16px;min-height:44px}}";
    w.innerHTML = "<style>" + css + '</style><div class="gb" role="dialog" aria-modal="true" aria-label="Pick your music"><div class="gh"><h2>Pick your music</h2><button type="button" class="gt" role="switch"></button></div><div class="gg" role="tablist" aria-label="Who the music is for"></div><div class="gl" role="radiogroup" aria-label="Music style">' +
      '</div><p class="gn">' + esc(o.note || "Tap one to hear it. Your choice is saved.") + '</p><button type="button" class="gd">Done</button></div>';
    var tog = w.querySelector(".gt"), rows = [], TABS = { k: "Children", t: "Youth", a: "Adults" }, now = o.list.filter(function (s) { return s.id === o.get(); })[0], aud = o.aud || "a";
    if (now && now.for && now.for.indexOf(aud) < 0) aud = now.for.charAt(0);
    function fill() {
      w.querySelector(".gg").innerHTML = Object.keys(TABS).map(function (t) { return '<button type="button" role="tab" data-aud="' + t + '" aria-selected="' + (t === aud) + '">' + TABS[t] + "</button>"; }).join("");
      w.querySelector(".gl").innerHTML = o.list.filter(function (s) { return !s.for; }).concat(o.list.filter(function (s) { return s.for && s.for.indexOf(aud) >= 0; })).map(function (s) { return '<button type="button" class="gs" role="radio" data-id="' + s.id + '"><i></i><span><b>' + esc(s.n) + "</b><span>" + esc(s.who + ": " + s.d) + "</span></span></button>"; }).join("");
      rows = [].slice.call(w.querySelectorAll(".gs")); w.querySelector(".gl").scrollTop = 0;
    }
    function draw() { var on = o.on(), id = o.get(); tog.textContent = on ? "Music on" : "Music off"; tog.setAttribute("aria-checked", on); w.querySelector(".gl").classList.toggle("off", !on); rows.forEach(function (r) { var me = r.dataset.id === id; r.setAttribute("aria-checked", me); r.tabIndex = me ? 0 : -1; }); if (rows[0] && !w.querySelector('.gs[tabindex="0"]')) rows[0].tabIndex = 0; }
    function close() { document.removeEventListener("keydown", key, true); w.remove(); if (o.done) o.done(); if (back && back.isConnected && back.focus) back.focus({ preventScroll: true }); }
    function choose(id) { o.set(id); if (!o.on()) o.toggle(true); draw(); }
    function key(e) {
      e.stopPropagation(); if (e.key === "Escape") { e.preventDefault(); close(); return; } var i = rows.indexOf(document.activeElement);
      if (i >= 0 && /^Arrow(Up|Down)$/.test(e.key)) { e.preventDefault(); var r = rows[(i + (e.key === "ArrowDown" ? 1 : rows.length - 1)) % rows.length]; choose(r.dataset.id); r.focus(); }
      if (e.key === "Tab") { var f = [tog].concat([].slice.call(w.querySelectorAll(".gg button")), w.querySelector('.gs[tabindex="0"]') || rows[0], w.querySelector(".gd")), j = f.indexOf(document.activeElement); e.preventDefault(); f[(j + (e.shiftKey ? f.length - 1 : 1) + (j < 0 && e.shiftKey ? 1 : 0)) % f.length].focus(); }
    }
    ["pointerdown", "pointerup", "mousedown", "mouseup", "touchstart", "touchmove", "touchend", "click"].forEach(function (n) { w.addEventListener(n, function (e) { e.stopPropagation(); }, { passive: true }); });
    w.addEventListener("click", function (e) { var b = e.target.closest("button"); if (e.target === w || (b && b.className === "gd")) close(); else if (b && b.dataset.aud) { aud = b.dataset.aud; fill(); draw(); w.querySelector('.gg [aria-selected=true]').focus(); } else if (b === tog) { o.toggle(!o.on()); draw(); } else if (b) choose(b.dataset.id); });
    document.addEventListener("keydown", key, true); fill(); draw(); document.body.appendChild(w); var c = w.querySelector('.gs[aria-checked=true]'); if (c) { c.scrollIntoView({ block: "nearest" }); c.focus({ preventScroll: true }); }
  }
  return { styles: STYLES, info: info, player: player, picker: picker, parse: parse, songs: SONGS, plays: PLAY, jam: jam, hz: hz, midi: midi };
})();
