/* ================================================================== */
/* Map two: its own texture pack. Plain, recognisable surfaces (cast   */
/* concrete, painted walls, floor tiles, rock, carpet, tread plate),   */
/* smooth and finely drawn so they read cleanly in a headset, never    */
/* the speckled pixels of map one. Everything is drawn from code.      */
/* ================================================================== */
var M2SIGNS = [];
function m2Textures() {
  var S = 256;
  function C(h) { return [(h >> 16) & 255, (h >> 8) & 255, h & 255]; }
  function mul(c, k) { return [c[0] * k, c[1] * k, c[2] * k]; }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function cl(c) { return [Math.max(0, Math.min(255, c[0])), Math.max(0, Math.min(255, c[1])), Math.max(0, Math.min(255, c[2]))]; }
  function ss(a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
  function fb(seed, base, oct) {                       /* smooth noise that wraps round the tile: base cells across, oct layers each twice as fine */
    var ns = [], o; for (o = 0; o < oct; o++) ns.push(noise2(seed + o * 31, base << o));
    return function (u, v) { var s = 0, a = 1, t = 0; for (var q = 0; q < oct; q++) { s += ns[q](u * (base << q), v * (base << q)) * a; t += a; a *= 0.5; } return s / t; };
  }
  function hash(a, b) { var n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n); }
  function tex(w, h, fn) { return smoothTex(pixTex(w, h, function (put) { var x, y; for (y = 0; y < h; y++) for (x = 0; x < w; x++) put(x, y, cl(fn((x + 0.5) / w, (y + 0.5) / h, x, y))); })); }
  function seam(t, n, px) { var f = t * n - Math.round(t * n); return Math.abs(f) / n * S < px; }      /* within px pixels of one of n evenly spaced lines */
  var i;

  /* cast concrete: 1.2 m form panels, tie holes, soft mottling and water stains under the holes. The tile is 2.4 m. */
  function concrete(base, seed, holes) {
    var m = fb(seed, 4, 4), st = fb(seed + 3, 2, 3), fine = fb(seed + 7, 32, 2);
    return function (u, v) {
      var k = 0.93 + (m(u, v) - 0.5) * 0.24 + (fine(u, v) - 0.5) * 0.06, s = st(u, v);
      k *= 1 - ss(0.58, 0.78, s) * 0.11;
      var pu = (u * 2) % 1, pv = (v * 2) % 1;
      if (holes) {
        var hu = pu < 0.5 ? 0.2 : 0.8, hv = pv < 0.5 ? 0.2 : 0.8, du = (pu - hu) * 1.2, dv = (pv - hv) * 1.2, d = Math.hypot(du, dv) / 2.4 * S;
        if (d < 2.2) return mul(C(0x4b4a47), 0.9 + (m(u, v) - 0.5) * 0.2); if (d < 3.2) k *= 1.07;
        if (Math.abs(du) / 2.4 * S < 1.6 && dv < 0 && dv > -0.16) k *= 1 - (1 + dv / 0.16) * 0.09;      /* a stain runs down from the hole */
      }
      if (seam(u, 2, 1.1) || seam(v, 2, 1.1)) k *= 0.74; else if (seam(u, 2, 2.2) || seam(v, 2, 2.2)) k *= 1.05;
      return mul(base, k);
    };
  }
  TEX.m2Conc = tex(S, S, concrete(C(0x8f8d86), 11, true));
  TEX.m2ConcD = tex(S, S, concrete(C(0x6b7075), 41, false));
  /* polished floor slab, 3 m: saw cut joints, trowel swirls, a few scuffs */
  (function () {
    var m = fb(61, 4, 4), sw = fb(62, 2, 3), sc = fb(63, 8, 3);
    TEX.m2Slab = tex(S, S, function (u, v) {
      var k = 0.95 + (m(u, v) - 0.5) * 0.2 + (sw(u, v) - 0.5) * 0.08; k *= 1 - ss(0.68, 0.82, sc(u, v)) * 0.12;
      if (seam(u, 1, 1.2) || seam(v, 1, 1.2)) k *= 0.7;
      return mul(C(0x9c998f), k);
    });
  })();
  /* floor tiles: 60 cm, the tile covers four */
  (function () {
    var m = fb(71, 8, 3);
    TEX.m2Tile = tex(S, S, function (u, v) {
      if (seam(u, 2, 1.3) || seam(v, 2, 1.3)) return mul(C(0x8c8981), 0.95 + m(u, v) * 0.1);
      var t = hash(Math.floor(u * 2), Math.floor(v * 2)), k = 0.95 + (t - 0.5) * 0.07 + (m(u, v) - 0.5) * 0.08;
      return mul(C(0xbebbb2), k);
    });
  })();
  /* a painted corridor wall, 2 m across and 5 m tall from the floor: dark skirting, a dark lower band, a mustard stripe, pale paint above */
  (function () {
    var m = fb(81, 4, 3), roll = fb(82, 16, 2), sc = fb(83, 8, 3);
    TEX.m2Paint = tex(128, 320, function (u, v) {
      var y = v * 5, k = 1 + (m(u, v) - 0.5) * 0.08;
      if (y < 0.1) return mul(C(0x2b2d30), k);
      if (y < 1.05) return mul(C(0x3f4c48), k * (1 - ss(0.64, 0.8, sc(u, v)) * (1 - y) * 0.25));
      if (y < 1.15) return mul(C(0xc29b2c), k * (y < 1.06 || y > 1.14 ? 0.86 : 1));
      return mul(C(0xc7c4ba), k + (roll(u * 0.3, v * 3) - 0.5) * 0.06);
    });
  })();
  /* painted block wall: 40 x 20 cm blocks, the tile covers four by four */
  (function () {
    var m = fb(91, 16, 3);
    TEX.m2Block = tex(S, S, function (u, v) {
      var row = Math.floor(v * 4), uu = u + (row % 2) * 0.125;
      if (seam(uu, 4, 1.6) || seam(v, 4, 1.6)) return mul(C(0xa29d92), 0.96 + m(u, v) * 0.06);
      var t = hash(Math.floor(uu * 4), row), k = 0.96 + (t - 0.5) * 0.05 + (m(u, v) - 0.5) * 0.1;
      return mul(C(0xcdc8bd), k);
    });
  })();
  /* rock for the dig: broken into angular chunks (each its own shade, dark seams between them) over soft bands of sediment. 4 m */
  (function () {
    var N = 5, pts = [], m = fb(102, 8, 4), w = fb(101, 2, 3), pal = [C(0x7d6c56), C(0x8c7a62), C(0x6f6253), C(0x9a896f), C(0x655b4e)], gx, gy;
    for (gy = 0; gy < N; gy++) for (gx = 0; gx < N; gx++) pts.push([(gx + 0.15 + hash(gx, gy) * 0.7) / N, (gy + 0.15 + hash(gy + 9, gx + 3) * 0.7) / N, hash(gx * 3 + 1, gy * 5 + 2)]);
    TEX.m2Rock = tex(S, S, function (u, v) {
      var d1 = 9, d2 = 9, best = null, cx = Math.floor(u * N), cy = Math.floor(v * N), ox, oy;
      for (oy = -1; oy <= 1; oy++) for (ox = -1; ox <= 1; ox++) {
        var ix = ((cx + ox) % N + N) % N, iy = ((cy + oy) % N + N) % N, p = pts[iy * N + ix], px = p[0] + Math.floor((cx + ox) / N) * 1 + (cx + ox < 0 ? 0 : 0), py = p[1];
        var dx = u - (p[0] + (cx + ox - ix) / N), dy = v - (p[1] + (cy + oy - iy) / N), d = dx * dx + dy * dy;
        if (d < d1) { d2 = d1; d1 = d; best = p; } else if (d < d2) d2 = d;
      }
      var edge = Math.sqrt(d2) - Math.sqrt(d1), band = ((Math.floor(v * 6 + (w(u, v) - 0.5) * 2.4) % 5) + 5) % 5;
      var c = mix(pal[band], pal[Math.floor(best[2] * 5) % 5], 0.35), k = 0.84 + best[2] * 0.22 + (m(u, v) - 0.5) * 0.24;
      k *= 0.9 + Math.min(1, (u - best[0]) * 3 + 0.5) * 0.12;                                      /* each chunk lit a little from one side */
      if (edge < 0.0045) k *= 0.58; else if (edge < 0.01) k *= 0.84;
      return mul(c, k);
    });
  })();
  /* the garage floor: dark concrete, oil stains. 3 m */
  (function () {
    var m = fb(111, 4, 4), oil = fb(112, 4, 3);
    TEX.m2Garage = tex(S, S, function (u, v) {
      var k = 0.94 + (m(u, v) - 0.5) * 0.2, o = ss(0.6, 0.72, oil(u, v));
      if (seam(u, 1, 1.2) || seam(v, 1, 1.2)) k *= 0.72;
      return mix(mul(C(0x61625f), k), mul(C(0x34353a), k), o * 0.75);
    });
  })();
  /* cinema carpet: deep red, a gold lattice. 1.2 m */
  (function () {
    var m = fb(121, 32, 2);
    TEX.m2Carpet = tex(S, S, function (u, v) {
      var a = (u * 4 + v * 4) % 1, b = (u * 4 - v * 4 + 4) % 1, k = 0.94 + (m(u, v) - 0.5) * 0.12;
      if (Math.abs(a - 0.5) < 0.035 || Math.abs(b - 0.5) < 0.035) return mul(C(0xb38a3e), k);
      var cu = (u * 4) % 1, cv = (v * 4) % 1; if (Math.hypot(cu - 0.5, cv - 0.5) < 0.08) return mul(C(0xc79a45), k);
      return mul(C(0x6c1a21), k);
    });
  })();
  /* wooden planks: 20 cm planks along u, the tile 1.6 m along and 1.6 m across */
  (function () {
    var g = fb(131, 4, 3), m = fb(132, 16, 2);
    TEX.m2Wood = tex(S, S, function (u, v) {
      var p = Math.floor(v * 8), t = hash(p, 9), end = (u + t) % 1;
      if (seam(v, 8, 1.2) || end < 0.006) return C(0x3a281a);
      var k = 0.86 + t * 0.2 + Math.sin((v * 8 - p) * 9 + g(u * 0.5 + t, v) * 14) * 0.05 + (m(u, v) - 0.5) * 0.08;
      return mul(C(0x8a6240), k);
    });
  })();
  /* tread plate: raised bars in a herringbone, lit from above, fine scratches. 0.6 m */
  (function () {
    var m = fb(141, 8, 3), sc = fb(142, 64, 1);
    TEX.m2Plate = tex(S, S, function (u, v) {
      var cx = u * 6, cy = v * 6, ix = Math.floor(cx), iy = Math.floor(cy), fx = cx - ix - 0.5, fy = cy - iy - 0.5, alt = (ix + iy) % 2;
      var a = alt ? (fx + fy) * 0.707 : (fx - fy) * 0.707, b = alt ? (fx - fy) * 0.707 : (fx + fy) * 0.707, k = 0.9 + (m(u, v) - 0.5) * 0.16;
      if (Math.abs(a) < 0.34 && Math.abs(b) < 0.075) k *= 1.08 + (b < 0 ? 0.1 : -0.12);
      if (sc(u, v) > 0.8) k *= 1.04;
      return mul(C(0x8b9096), k);
    });
  })();
  /* a dropped ceiling: 60 cm tiles with fissures, set in a white grid. The tile covers four */
  (function () {
    var f = fb(151, 16, 3), m = fb(152, 8, 2);
    TEX.m2Ceil = tex(S, S, function (u, v) {
      if (seam(u, 2, 2.2) || seam(v, 2, 2.2)) return seam(u, 2, 1) || seam(v, 2, 1) ? C(0xc9c7c0) : C(0xdedcd5);
      var k = 0.95 + (m(u, v) - 0.5) * 0.06; if (Math.abs(f(u, v) - 0.5) < 0.018) k *= 0.88;
      return mul(C(0xd8d6ce), k);
    });
  })();
  /* carved sandstone blocks, 1.2 x 0.6, every other course shifted. The tile is 2.4 x 1.2 */
  (function () {
    var m = fb(161, 8, 4), ch = fb(162, 32, 2);
    TEX.m2Stone = tex(S, 128, function (u, v) {
      var row = Math.floor(v * 2), uu = (u + (row % 2) * 0.25) % 1, bu = Math.floor(uu * 2);
      var ju = Math.abs((uu * 2) % 1 - 0.5) * 2, jv = Math.abs((v * 2) % 1 - 0.5) * 2;
      if (ju > 0.985 || jv > 0.97) return mul(C(0x6f5f47), 0.95 + m(u, v) * 0.1);
      var t = hash(bu + row * 3, row), k = 0.9 + (t - 0.5) * 0.12 + (m(u, v) - 0.5) * 0.2 + (ch(u, v) - 0.5) * 0.1;
      if (ju > 0.94 || jv > 0.9) k *= 1.06;                                                       /* worn, lighter edges */
      return mul(C(0xb39e78), k);
    });
  })();
  /* the shrine: black lacquered panels with thin gold lines; a deep red carpet */
  (function () {
    var m = fb(171, 4, 3), w = fb(172, 64, 1);
    TEX.m2BlackW = tex(128, S, function (u, v) {
      if (seam(u * 2, 2, 1.1)) return C(0x8c6a2c);
      return mul(C(0x18151a), 0.9 + (m(u, v) - 0.5) * 0.3 + v * 0.12);
    });
    TEX.m2RedC = tex(128, 128, function (u, v) { var k = 0.92 + (w(u, v) - 0.5) * 0.14 + ((Math.floor(u * 64) + Math.floor(v * 64)) % 2) * 0.03; return mul(C(0x7c1616), k); });
  })();
  /* brushed steel for doors and frames, 1.2 m */
  (function () {
    var b = fb(181, 64, 2), m = fb(182, 4, 3);
    TEX.m2Steel = tex(S, S, function (u, v) { return mul(C(0x7a8086), 0.9 + (b(u * 0.1, v) - 0.5) * 0.12 + (m(u, v) - 0.5) * 0.12); });
  })();
  /* painted parking lines and arrows are drawn as separate pieces; this is their worn white paint */
  (function () { var m = fb(191, 16, 3); TEX.m2Line = tex(64, 64, function (u, v) { return mul(C(0xd9d6c8), 0.85 + m(u, v) * 0.2); }); })();
  /* packed earth for the dig: brown, pebbly, smooth. 3 m */
  (function () {
    var m = fb(201, 4, 4), pb = fb(202, 32, 2), dk = fb(203, 2, 3);
    TEX.m2Dirt = tex(S, S, function (u, v) {
      var k = 0.92 + (m(u, v) - 0.5) * 0.3, p = pb(u, v); if (p > 0.74) k *= 1.12; else if (p < 0.24) k *= 0.88;
      return mix(mul(C(0x7d6648), k), mul(C(0x5c4a35), k), ss(0.55, 0.75, dk(u, v)) * 0.6);
    });
  })();
  /* the idol's own stone: one rough grey-beige block, no joints. 2 m */
  (function () {
    var m = fb(211, 4, 4), f = fb(212, 32, 2);
    TEX.m2IdolS = tex(S, S, function (u, v) { return mul(C(0x9b9384), 0.88 + (m(u, v) - 0.5) * 0.34 + (f(u, v) - 0.5) * 0.12); });
  })();
  /* heavy stage curtain: dark red folds. 1.6 m across, 4 m tall */
  (function () {
    var m = fb(221, 8, 2);
    TEX.m2Curtain = tex(128, 128, function (u, v) { return mul(C(0x5e1218), 0.62 + 0.38 * Math.abs(Math.sin(u * Math.PI * 6)) + (m(u, v) - 0.5) * 0.08); });
  })();
  /* cardboard for boxes on shelves */
  (function () {
    var m = fb(231, 8, 2);
    TEX.m2Card = tex(64, 64, function (u, v) { var k = 0.95 + (m(u, v) - 0.5) * 0.12; if (Math.abs(v - 0.5) < 0.06) return mul(C(0x9c7a4c), k); return mul(C(0xb08c5c), k); });
  })();
  /* a soft round glow for under lamps, and a soft dark shadow */
  TEX.m2Glow = smoothTex(pixTex(64, 64, function (put) { for (var y = 0; y < 64; y++) for (var x = 0; x < 64; x++) { var d = Math.hypot(x - 31.5, y - 31.5) / 32, a = Math.max(0, 1 - d); put(x, y, [255, 236, 200], Math.round(a * a * 255)); } }, true));
  for (i = 0; i < M2SIGNS.length; i++) M2SIGNS[i].draw();
}
/* Signs: lettering drawn on a canvas. They are drawn again once the web fonts have arrived, so the first look never sticks. */
function m2SignTex(key, w, h, draw) {
  var c = document.createElement('canvas'); c.width = w; c.height = h;
  var t = new T.CanvasTexture(c); t.userData = { w: w, h: h }; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter;
  var s = { draw: function () { var g = c.getContext('2d'); g.clearRect(0, 0, w, h); draw(g, w, h); t.needsUpdate = true; } };
  M2SIGNS.push(s); TEX[key] = t; s.draw(); return t;
}
var M2_FONT = '"Black Ops One", "Anton", Impact, sans-serif', M2_BODY = '"Manrope", "Space Grotesk", sans-serif';
if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { M2SIGNS.forEach(function (s) { s.draw(); }); });
function m2SignTextures() {
  function plate(g, w, h, back, ink, text, px, font, sub) {
    g.fillStyle = back; g.fillRect(0, 0, w, h); g.strokeStyle = ink; g.lineWidth = Math.max(3, h * 0.05); g.strokeRect(h * 0.06, h * 0.06, w - h * 0.12, h - h * 0.12);
    g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = px + 'px ' + (font || M2_FONT);
    var tw = g.measureText(text).width; if (tw > w * 0.86) { px = Math.floor(px * w * 0.86 / tw); g.font = px + 'px ' + (font || M2_FONT); }
    g.fillText(text, w / 2, sub ? h * 0.42 : h * 0.54);
    if (sub) { g.font = Math.round(px * 0.36) + 'px ' + M2_BODY; g.fillText(sub, w / 2, h * 0.78); }
  }
  [['m2sCinema', 'CINEMA'], ['m2sServers', 'SERVERS'], ['m2sOffices', 'OFFICES'], ['m2sStorage', 'STORAGE'], ['m2sDig', 'EXCAVATION'], ['m2sGarage', 'GARAGE'], ['m2sVault', 'VAULT'],
   ['m2sStairsA', 'STAIRS A'], ['m2sStairsB', 'STAIRS B'], ['m2sIdol', 'IDOL HALL'], ['m2sControl', 'CONTROL'], ['m2sLockers', 'LOCKERS'], ['m2sBreak', 'BREAK ROOM'], ['m2sSecurity', 'SECURITY']].forEach(function (p) {
    m2SignTex(p[0], 512, 128, function (g, w, h) { plate(g, w, h, '#1d2124', '#e9e3cf', p[1], 78); });
  });
  m2SignTex('m2sLift', 512, 160, function (g, w, h) { plate(g, w, h, '#0e3b22', '#d9f7df', 'LIFT', 92, null, 'extraction'); });
  m2SignTex('m2sDanger', 512, 128, function (g, w, h) {
    g.fillStyle = '#d6a321'; g.fillRect(0, 0, w, h); g.fillStyle = '#1a1a1a'; for (var x = -h; x < w; x += 64) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + 32, h); g.lineTo(x + 32 + h, 0); g.lineTo(x + h, 0); g.fill(); }
    g.fillStyle = '#d6a321'; g.fillRect(w * 0.14, h * 0.18, w * 0.72, h * 0.64); g.fillStyle = '#1a1a1a'; g.font = '62px ' + M2_FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('KEEP OUT', w / 2, h * 0.53);
  });
  m2SignTex('m2sMarquee', 1024, 256, function (g, w, h) {
    var gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2a0d10'); gr.addColorStop(1, '#14070a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffd98a'; for (var x = 24; x < w; x += 40) { g.beginPath(); g.arc(x, 18, 7, 0, 6.3); g.fill(); g.beginPath(); g.arc(x, h - 18, 7, 0, 6.3); g.fill(); }
    g.font = '120px ' + M2_FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffe9b8'; g.fillText('NOW SHOWING', w / 2, h * 0.52);
  });
  m2SignTex('m2sMonitor', 256, 160, function (g, w, h) {
    g.fillStyle = '#0c1a26'; g.fillRect(0, 0, w, h); g.fillStyle = '#16324a'; g.fillRect(0, 0, w, 18); g.fillStyle = '#5fd0a0'; g.fillRect(8, 6, 46, 6);
    for (var r = 0; r < 6; r++) { g.fillStyle = r % 3 ? '#2f6f8f' : '#62c2e6'; g.fillRect(12, 30 + r * 20, 60 + ((r * 37) % 90), 7); }
    g.strokeStyle = '#5fd0a0'; g.lineWidth = 2; g.beginPath(); for (var x = 0; x < 90; x += 6) g.lineTo(150 + x, 120 - Math.abs(Math.sin(x * 0.11)) * 60 - x * 0.2); g.stroke();
  });
  m2SignTex('m2sCam', 256, 128, function (g, w, h) {
    var gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2a2f33'); gr.addColorStop(1, '#14181b'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#3c4247'; g.fillRect(30, 60, 80, 50); g.fillRect(150, 40, 60, 70); g.fillStyle = '#4a5157'; g.beginPath(); g.moveTo(0, h); g.lineTo(w * 0.4, h * 0.55); g.lineTo(w * 0.6, h * 0.55); g.lineTo(w, h); g.fill();
    g.fillStyle = '#e04a3a'; g.beginPath(); g.arc(18, 14, 5, 0, 6.3); g.fill(); g.fillStyle = '#cfd6dc'; g.font = '14px ' + M2_BODY; g.fillText('CAM', 28, 19);
  });
  m2SignTex('m2sMap', 512, 160, function (g, w, h) {
    g.fillStyle = '#081418'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3fbf9a'; g.lineWidth = 2; var cx = w / 2, cy = h / 2, k = 2.2;
    g.beginPath(); g.arc(cx, cy, 10 * k, 0, 6.3); g.stroke(); g.strokeRect(cx - 15.5 * k, cy - 15.5 * k, 31 * k, 31 * k); g.strokeRect(cx - 12 * k, cy - 12 * k, 24 * k, 24 * k);
    g.strokeRect(cx - 41 * k, cy - 10 * k, 14 * k, 20 * k); g.strokeRect(cx - 27 * k, cy - 7 * k, 11.5 * k, 14 * k); g.strokeRect(cx + 15.5 * k, cy - 9 * k, 15.5 * k, 18 * k);
    g.fillStyle = '#e8c35a'; g.beginPath(); g.arc(cx, cy, 3, 0, 6.3); g.fill(); g.fillStyle = '#3fbf9a'; g.font = '13px ' + M2_BODY; g.fillText('LEVEL 0', 12, 20);
  });
  m2SignTex('m2sArrowL', 256, 128, function (g, w, h) { g.fillStyle = '#e9e3cf'; g.beginPath(); g.moveTo(20, h / 2); g.lineTo(110, 14); g.lineTo(110, 44); g.lineTo(236, 44); g.lineTo(236, 84); g.lineTo(110, 84); g.lineTo(110, 114); g.closePath(); g.fill(); });
}
/* the materials for map two, made inside each zone so they are lit by that zone's lamps */
function m2Mats() {
  var m = {};
  m.m2Conc = roomMat({ tex: TEX.m2Conc, tile: 2.4, snap: false, grime: 0.34 }); m.m2ConcD = roomMat({ tex: TEX.m2ConcD, tile: 2.4, snap: false, grime: 0.38 });
  m.m2Slab = roomMat({ tex: TEX.m2Slab, tile: 3.0, snap: false, gloss: 0.12, shine: 18, grime: 0.32 }); m.m2Tile = roomMat({ tex: TEX.m2Tile, tile: 1.2, snap: false, gloss: 0.2, shine: 26, grime: 0.2, color: 0xc4c6c8 });
  m.m2Paint = roomMat({ tex: TEX.m2Paint, tile: [2, 5], snap: false, grime: 0.3, color: 0xc2c0bc }); m.m2Block = roomMat({ tex: TEX.m2Block, tile: [1.6, 0.8], snap: false, grime: 0.24, color: 0xbab6ae });
  m.m2Rock = roomMat({ tex: TEX.m2Rock, tile: 4, snap: false, grime: 0.2, color: 0xb3a998 }); m.m2Garage = roomMat({ tex: TEX.m2Garage, tile: 3.0, snap: false, grime: 0.34 });
  m.m2Carpet = roomMat({ tex: TEX.m2Carpet, tile: 1.2, snap: false, grime: 0.16 }); m.m2Wood = roomMat({ tex: TEX.m2Wood, tile: 1.6, snap: false, two: true });
  m.m2Plate = roomMat({ tex: TEX.m2Plate, tile: 0.6, snap: false, gloss: 0.3, shine: 22, grime: 0.22 }); m.m2Ceil = roomMat({ tex: TEX.m2Ceil, tile: 1.2, snap: false, grime: 0.22 });
  m.m2Stone = roomMat({ tex: TEX.m2Stone, tile: [2.4, 1.2], snap: false, grime: 0.3, color: 0xb2aca2 }); m.m2BlackW = roomMat({ tex: TEX.m2BlackW, tile: [1.2, 2.4], snap: false, gloss: 0.45, shine: 30 });
  m.m2RedC = roomMat({ tex: TEX.m2RedC, tile: 1.0, snap: false }); m.m2Steel = roomMat({ tex: TEX.m2Steel, tile: 1.2, snap: false, gloss: 0.25, shine: 20 });
  m.m2Line = roomMat({ tex: TEX.m2Line, tile: 1.0, snap: false, offset: true });
  m.m2Dark = roomMat({ color: 0x0b0b0c }); m.m2Black = roomMat({ color: 0x1a1b1d }); m.m2Frame = roomMat({ color: 0x2a2d31, gloss: 0.2, shine: 18 });
  m.m2DoorG = roomMat({ color: 0x3f5a4f, gloss: 0.2, shine: 18 }); m.m2Yellow = roomMat({ color: 0xc9a227 }); m.m2Red = roomMat({ color: 0x8e2a24 }); m.m2Rail = roomMat({ color: 0xb08b2c, gloss: 0.3, shine: 20 });
  m.m2Tube = roomMat({ color: 0xf4f8ff, glow: 2.2 }); m.m2Warm = roomMat({ color: 0xffdba6, glow: 2.0 }); m.m2Lime = roomMat({ color: 0x6dff8c, glow: 1.6 }); m.m2RedL = roomMat({ color: 0xff3524, glow: 1.8 });
  m.m2Screen = roomMat({ color: 0xcfd8e6, glow: 0.9 }); m.m2Server = roomMat({ color: 0x15171b, gloss: 0.3, shine: 24 }); m.m2Gold = roomMat({ color: 0xc9992f, gloss: 0.6, shine: 30 });
  m.m2Glow = roomMat({ tex: TEX.m2Glow, blend: true, offset: true, snap: false, glow: 1.0 });
  m.m2TileD = roomMat({ tex: TEX.m2Tile, tile: 1.2, snap: false, color: 0x868c93, gloss: 0.25, shine: 26, grime: 0.24 }); m.m2BlockD = roomMat({ tex: TEX.m2Block, tile: [1.6, 0.8], snap: false, color: 0x7a8189, grime: 0.24 });
  /* pass two: door surrounds and corridor ribs, painted pipes, cabinets, pallet wrap */
  m.m2Surround = roomMat({ tex: TEX.m2Conc, tile: 2.4, snap: false, grime: 0.32, color: 0xc2c0bb }); m.m2Orange = roomMat({ color: 0xa5562b, gloss: 0.22, shine: 18 });
  m.m2PipeG = roomMat({ tex: TEX.m2Steel, tile: 1.2, snap: false, color: 0x8a8f94, gloss: 0.3, shine: 20 }); m.m2Cab = roomMat({ tex: TEX.m2Steel, tile: 1.2, snap: false, color: 0x7b8480, gloss: 0.25, shine: 20, grime: 0.15 });
  m.m2Wrap = roomMat({ color: 0xb9bdc0, gloss: 0.35, shine: 26 });
  m.m2Dirt = roomMat({ tex: TEX.m2Dirt, tile: 3.0, snap: false, grime: 0.12 }); m.m2IdolS = roomMat({ tex: TEX.m2IdolS, tile: 2.0, snap: false }); m.m2Curtain = roomMat({ tex: TEX.m2Curtain, tile: [1.6, 4], snap: false, two: true }); m.m2Card = roomMat({ tex: TEX.m2Card, tile: 0.6, snap: false });
  M2SIGNS.forEach(function () {});
  Object.keys(TEX).forEach(function (k) { if (k.indexOf('m2s') === 0) m[k] = roomMat({ tex: TEX[k], snap: false, glow: k === 'm2sLift' ? 0.9 : k === 'm2sMarquee' ? 1.0 : (k === 'm2sMonitor' || k === 'm2sMap' || k === 'm2sCam') ? 0.75 : 0.35 }); });
  return m;
}
/* Pass two: the room shader's dirt is measured in the texture's metres instead of the world's, so it is drawn at the map's scale, and the soot */
/* along the bottom of a wall starts from each level's own floor (the levels sit every 5 m). */
(function () {
  var a = 'vec2 gp = up > 0.5 ? vW.xz : vec2(vW.x + vW.z, vW.y);', b = 'float low = (1.0 - smoothstep(0.0, 2.4, vW.y)) * (1.0 - up);';
  var a2 = 'vec2 gp = vUv;', b2 = 'float low = (1.0 - smoothstep(0.0, 1.9, mod(vUv.y, 5.0))) * (1.0 - up);';
  if (typeof ROOMF === 'string' && ROOMF.indexOf(a) >= 0) ROOMF = ROOMF.replace(a, a2).replace(b, b2);
  if (typeof ROOMF_PLAIN === 'string' && ROOMF_PLAIN.indexOf(a) >= 0) ROOMF_PLAIN = ROOMF_PLAIN.replace(a, a2).replace(b, b2);
})();
