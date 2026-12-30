# Compass: design and plan

**Why:** a free compass with no ads that people can trust, showing true directions. Approved 30 Dec 2026.

**Approaches:** a web app on 360 Arena (chosen: free, installs from a link, works offline) or a store app (found by searching, but needs paid accounts and review).

## What it does
- One Start button (iPhones need a tap before they share motion), then a turning dial and a large reading such as "242° SW".
- True north by default, with a switch to magnetic. It says "Magnetic north" until it knows the place.
- Place comes from the phone, or a city picked from a list. It is rounded, kept on the device and never sent.
- "Hold this direction" marks a bearing and says how far to turn.
- Steady when tilted, upright or sideways. Accuracy shown where the phone gives it (iPhone only). Calibration help.
- No compass in the device: say so, never show a made-up reading.
- Installs from the home page card (`compass/?install=1`) or the Install button on the first screen.
- Same password as Overhead (its lock was copied in the database). No ads and no account. The arena's own visit count applies, as on every page.

**Not included:** maps, levels, altitude, camera view.

## Parts
- `compass/heading.js`: the sums, no page code. World Magnetic Model 2025 (valid 2025.0 to 2030.0) and phone angles to a heading.
- `compass/index.html`: the page. `compass/sw.js`: offline copy, its version is a hash of the files.
- `compass/tests/`: run `node --test compass/tests/`.

## Facts relied on
- iPhone `webkitCompassHeading` is magnetic north; accuracy -1 means no valid reading (WebKit source).
- Android sends `deviceorientationabsolute`; plain `deviceorientation` counts only if `absolute` is true.
- Horizontal field under 6000 nT: caution. Under 2000 nT: compasses don't work there.

## Checks
NOAA's test values to 0.01°; tilt, upright and landscape; crossing north; refusals; no sensor; offline; small and sideways screens. A real phone still has to check the final reading.
