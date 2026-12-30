/* The compass sums, with nothing about the page. Used by index.html and by tests/heading.test.mjs.
   Magnetic data: World Magnetic Model 2025 (NOAA/NCEI and British Geological Survey), good from 2025.0 to 2030.0. Replace WMM and EPOCH with WMM2030 then. */
(function (root) {
  "use strict";
  var EPOCH = 2025, UNTIL = 2030, RAD = Math.PI / 180;
  // g, h, g per year, h per year, for n = 1 to 12 and m = 0 to n
  var WMM = [-29351.8,0,12,0,-1410.8,4545.4,9.7,-21.5,-2556.6,0,-11.6,0,2951.1,-3133.6,-5.2,-27.7,1649.3,-815.1,-8,-12.1,1361,0,-1.3,0,-2404.1,-56.6,-4.2,4,1243.8,237.5,0.4,-0.3,453.6,-549.5,-15.6,-4.1,895,0,-1.6,0,799.5,278.6,-2.4,-1.1,55.7,-133.9,-6,4.1,-281.1,212,5.6,1.6,12.1,-375.6,-7,-4.4,-233.2,0,0.6,0,368.9,45.4,1.4,-0.5,187.2,220.2,0,2.2,-138.7,-122.9,0.6,0.4,-142,43,2.2,1.7,20.9,106.1,0.9,1.9,64.4,0,-0.2,0,63.8,-18.4,-0.4,0.3,76.9,16.8,0.9,-1.6,-115.7,48.8,1.2,-0.4,-40.9,-59.8,-0.9,0.9,14.9,10.9,0.3,0.7,-60.7,72.7,0.9,0.9,79.5,0,0,0,-77,-48.9,-0.1,0.6,-8.8,-14.4,-0.1,0.5,59.3,-1,0.5,-0.8,15.8,23.4,-0.1,0,2.5,-7.4,-0.8,-1,-11.1,-25.1,-0.8,0.6,14.2,-2.3,0.8,-0.2,23.2,0,-0.1,0,10.8,7.1,0.2,-0.2,-17.5,-12.6,0,0.5,2,11.4,0.5,-0.4,-21.7,-9.7,-0.1,0.4,16.9,12.7,0.3,-0.5,15,0.7,0.2,-0.6,-16.8,-5.2,0,0.3,0.9,3.9,0.2,0.2,4.6,0,0,0,7.8,-24.8,-0.1,-0.3,3,12.2,0.1,0.3,-0.2,8.3,0.3,-0.3,-2.5,-3.3,-0.3,0.3,-13.1,-5.2,0,0.2,2.4,7.2,0.3,-0.1,8.6,-0.6,-0.1,-0.2,-8.7,0.8,0.1,0.4,-12.9,10,-0.1,0.1,-1.3,0,0.1,0,-6.4,3.3,0,0,0.2,0,0.1,0,2,2.4,0.1,-0.2,-1,5.3,0,0.1,-0.6,-9.1,-0.3,-0.1,-0.9,0.4,0,0.1,1.5,-4.2,-0.1,0,0.9,-3.8,-0.1,-0.1,-2.7,0.9,0,0.2,-3.9,-9.1,0,0,2.9,0,0,0,-1.5,0,0,0,-2.5,2.9,0,0.1,2.4,-0.6,0,0,-0.6,0.2,0,0.1,-0.1,0.5,-0.1,0,-0.6,-0.3,0,0,-0.1,-1.2,0,0.1,1.1,-1.7,-0.1,0,-1,-2.9,-0.1,0,-0.2,-1.8,-0.1,0,2.6,-2.3,-0.1,0,-2,0,0,0,-0.2,-1.3,0,0,0.3,0.7,0,0,1.2,1,0,-0.1,-1.3,-1.4,0,0.1,0.6,0,0,0,0.6,0.6,0.1,0,0.5,-0.1,0,0,-0.1,0.8,0,0,-0.4,0.1,0,0,-0.2,-1,-0.1,0,-1.3,0.1,0,0,-0.7,0.2,-0.1,-0.1];

  function whole(d) { return ((Math.round(d) % 360) + 360) % 360; }
  function wrap(d) { return ((d % 360) + 360) % 360; }
  function turn(from, to) { var d = wrap(to - from); return d > 180 ? d - 360 : d; }   // short way round, right is plus
  var LONG = ["North", "North-east", "East", "South-east", "South", "South-west", "West", "North-west"], SHORT = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  function name(d) { var i = Math.round(wrap(d) / 45) % 8; return { short: SHORT[i], long: LONG[i] }; }
  function yearOf(date) { var y = date.getUTCFullYear(), a = Date.UTC(y, 0, 1); return y + (date - a) / (Date.UTC(y + 1, 0, 1) - a); }

  /* Earth's field at a place. declination: degrees from true north to magnetic north, east is plus. horizontal: nT, the part that turns a compass. */
  function field(lat, lon, km, year) {
    lat = Math.max(-89.9999, Math.min(89.9999, lat));
    var t = year - EPOCH, f = lat * RAD, l = lon * RAD, A = 6378.137, e2 = 0.0066943799901413165;
    var N = A / Math.sqrt(1 - e2 * Math.sin(f) * Math.sin(f)), p = (N + km) * Math.cos(f), z = (N * (1 - e2) + km) * Math.sin(f);
    var r = Math.sqrt(p * p + z * z), s = z / r, c = p / r, gc = Math.asin(s);   // from here on, measured from the Earth's centre
    var P = [[1]], D = [[0]], n, m, X = 0, Y = 0, Z = 0, i = 0;
    for (n = 1; n <= 12; n++) {   // Schmidt semi-normalised Legendre functions of sin(latitude), and their slope with colatitude
      P[n] = []; D[n] = [];
      for (m = 0; m <= n; m++) {
        if (m === n) { var k = n === 1 ? 1 : Math.sqrt(1 - 1 / (2 * n)); P[n][n] = k * c * P[n - 1][n - 1]; D[n][n] = k * (c * D[n - 1][n - 1] + s * P[n - 1][n - 1]); }
        else {
          var q = Math.sqrt(n * n - m * m), w = m <= n - 2 ? Math.sqrt((n - 1) * (n - 1) - m * m) : 0, p2 = w ? P[n - 2][m] : 0, d2 = w ? D[n - 2][m] : 0;
          P[n][m] = ((2 * n - 1) * s * P[n - 1][m] - w * p2) / q; D[n][m] = ((2 * n - 1) * (s * D[n - 1][m] - c * P[n - 1][m]) - w * d2) / q;
        }
      }
      var a = Math.pow(6371.2 / r, n + 2);
      for (m = 0; m <= n; m++, i += 4) {
        var g = WMM[i] + t * WMM[i + 2], h = WMM[i + 1] + t * WMM[i + 3], cm = Math.cos(m * l), sm = Math.sin(m * l);
        X += a * (g * cm + h * sm) * D[n][m]; Y += a * m * (g * sm - h * cm) * P[n][m] / c; Z -= (n + 1) * a * (g * cm + h * sm) * P[n][m];
      }
    }
    var psi = gc - f, north = X * Math.cos(psi) - Z * Math.sin(psi);
    return { declination: Math.atan2(Y, north) / RAD, horizontal: Math.sqrt(north * north + Y * Y) };
  }

  /* Phone angles to a heading. Flat: where the top of the screen points. Held up: where the back of the phone points. Between the two they blend, so it never jumps. */
  function pose(alpha, beta, gamma, screen) {
    if (![alpha, beta, gamma].every(function (v) { return typeof v === "number" && isFinite(v); })) return null;
    var a = alpha * RAD, b = beta * RAD, g = gamma * RAD, q = (screen || 0) * RAD, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cg = Math.cos(g), sg = Math.sin(g);
    var x = [ca * cg - sa * sb * sg, sa * cg + ca * sb * sg, -cb * sg], y = [-sa * cb, ca * cb, sb], back = [-(ca * sg + sa * sb * cg), -(sa * sg - ca * sb * cg), -cb * cg];
    var top = [0, 1, 2].map(function (i) { return y[i] * Math.cos(q) + x[i] * Math.sin(q); });
    var w = Math.max(0, Math.min(1, (top[2] - 0.6) / 0.3)); w = w * w * (3 - 2 * w);
    var E = top[0] * (1 - w) + back[0] * w, N = top[1] * (1 - w) + back[1] * w;
    return { heading: Math.sqrt(E * E + N * N) < 0.15 ? null : wrap(Math.atan2(E, N) / RAD), up: top[2] };
  }
  function angles(alpha, beta, gamma, screen) { var p = pose(alpha, beta, gamma, screen); return p && p.heading; }

  /* Browser motion events to a magnetic heading, or null when the phone has nothing trustworthy to say.
     iPhone: its angles are smooth but start from any direction, and its compass knows north but can flip when held up. So the compass, read while
     the phone is fairly flat, sets where the angles point, and is followed slowly. */
  function tracker() {
    var off = null, firm = false, last = 0;
    return { push: function (e, screen, ms) {
      if (typeof e.webkitCompassHeading === "number") {
        if (!(e.webkitCompassAccuracy >= 0)) return null;
        var p = pose(e.alpha, e.beta, e.gamma, 0); if (!p) return wrap(e.webkitCompassHeading + (screen || 0));
        if (p.heading !== null) {
          var flat = Math.abs(p.up) < 0.77, want = turn(p.heading, e.webkitCompassHeading);
          if (off === null || flat && !firm) { off = want; firm = flat; }
          else if (flat) off += turn(off, want) * (1 - Math.exp(-Math.min(200, Math.max(0, ms - last)) / 500));
        }
        last = ms; var h = angles(e.alpha, e.beta, e.gamma, screen); return h === null || off === null ? null : wrap(h + off);
      }
      return e.absolute === true ? angles(e.alpha, e.beta, e.gamma, screen) : null;
    } };
  }

  var api = { field: field, angles: angles, tracker: tracker, name: name, whole: whole, wrap: wrap, turn: turn, yearOf: yearOf, UNTIL: UNTIL };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Compass = api;
})(this);
