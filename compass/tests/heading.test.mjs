import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
const C = createRequire(import.meta.url)('../heading.js');
const near = (a, b, e = 0.01) => assert.ok(Math.abs(C.turn(a, b)) <= e, `${a} is not within ${e} of ${b}`);

test('declination matches every NOAA WMM2025 test value', () => {
  const rows = readFileSync(new URL('./wmm2025-test-values.txt', import.meta.url), 'utf8').split('\n')
    .filter(l => l.trim() && !l.startsWith('#')).map(l => l.trim().split(/\s+/).map(Number));
  assert.ok(rows.length >= 90);
  for (const [year, alt, lat, lon, d, , h] of rows) {
    const r = C.field(lat, lon, alt, year);
    near(r.declination, d, 0.0101); assert.ok(Math.abs(r.horizontal - h) < 0.11, `H ${r.horizontal} ${h}`);
  }
});
test('works at the poles and the date line', () => {
  for (const [a, b] of [[90, 0], [-90, 0], [0, 180], [0, -180]]) assert.ok(Number.isFinite(C.field(a, b, 0, 2027).declination));
  near(C.field(10, 180, 0, 2027).declination, C.field(10, -180, 0, 2027).declination);
});
test('names and whole degrees', () => {
  assert.equal(C.name(242).short, 'SW'); assert.equal(C.name(359).short, 'N'); assert.equal(C.name(90).long, 'East'); assert.equal(C.name(337.5).short, 'N');
  assert.equal(C.whole(359.6), 0); assert.equal(C.whole(-1), 359);
});
test('turn takes the short way round', () => { assert.equal(C.turn(350, 10), 20); assert.equal(C.turn(10, 350), -20); });
test('flat phone: heading is 360 minus alpha', () => { for (const a of [0, 45, 180, 271]) near(C.angles(a, 0, 0, 0), 360 - a); });
test('tilting forward or rolling a little does not move the heading', () => {
  for (const b of [-30, 20, 45, 60, 89, 90, 91, 110]) near(C.angles(300, b, 0, 0), 60);
  for (const g of [-30, 30]) near(C.angles(300, 0, g, 0), 60);
});
test('upright past vertical, as browsers report it (gamma flips), stays put', () => near(C.angles(120, 80, 0, 0), C.angles(300, 100, 180, 0)));
test('sideways screens use the top of the screen', () => { near(C.angles(0, 0, 0, 90), 90); near(C.angles(0, 0, 0, 270), 270); near(C.angles(0, 0, 0, 180), 180); });
test('missing angles give nothing, never a number', () => { assert.equal(C.angles(null, null, null, 0), null); assert.equal(C.angles(0, 0, undefined, 0), null); });

test('Android: only absolute readings count', () => {
  const t = C.tracker();
  assert.equal(t.push({ alpha: 10, beta: 0, gamma: 0, absolute: false }, 0, 0), null);
  near(t.push({ alpha: 10, beta: 0, gamma: 0, absolute: true }, 0, 0), 350);
});
test('iPhone: the compass sets the direction and tilt does not break it', () => {
  const t = C.tracker(), e = (o) => ({ alpha: 77, beta: 0, gamma: 0, absolute: false, webkitCompassHeading: 40, webkitCompassAccuracy: 10, ...o });
  near(t.push(e(), 0, 0), 40);
  near(t.push(e({ beta: 90, webkitCompassHeading: 220 }), 0, 16), 40);   // upright: its own reading can flip
  near(t.push(e(), 90, 32), 130);
});
test('iPhone: a slow correction, not a jump, and it does get there', () => {
  const t = C.tracker(), e = h => ({ alpha: 0, beta: 0, gamma: 0, webkitCompassHeading: h, webkitCompassAccuracy: 10 });
  t.push(e(350), 0, 0); const h = t.push(e(10), 0, 16); assert.ok(Math.abs(C.turn(350, h)) < 3);
  let last; for (let i = 2; i < 400; i++) last = t.push(e(10), 0, i * 16); near(last, 10, 0.1);
});
test('iPhone started upright settles once laid flat', () => {
  const t = C.tracker(); t.push({ alpha: 0, beta: 85, gamma: 0, webkitCompassHeading: 180, webkitCompassAccuracy: 10 }, 0, 0);
  near(t.push({ alpha: 0, beta: 5, gamma: 0, webkitCompassHeading: 25, webkitCompassAccuracy: 10 }, 0, 16), 25);
});
test('iPhone with no valid compass (0 with accuracy -1) gives nothing', () => {
  assert.equal(C.tracker().push({ alpha: 5, beta: 0, gamma: 0, webkitCompassHeading: 0, webkitCompassAccuracy: -1 }, 0, 0), null);
});
test('offline copy: version is the hash of the files it saves', () => {
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8'), h = createHash('sha256');
  for (const f of ['index.html', 'heading.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png']) h.update(readFileSync(new URL('../' + f, import.meta.url)));
  assert.ok(sw.includes(`'compass-${h.digest('hex').slice(0, 10)}'`), 'run: node compass/tests/stamp.mjs');
});
