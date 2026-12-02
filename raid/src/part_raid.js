/* ================================================================== */
/* Night raid, look test 2. Nothing here is Silverback's street: a     */
/* walled compound in the desert, a big helicopter that flies in,      */
/* lands outside the walls and leaves again, and new apes: lean and    */
/* simple, each with its own kit.                                      */
/* ================================================================== */
var RD = { t: 1, T: 40, bare: true, hands: false, ready: false, nv: false, spot: '', spin: [], dust: [], puffs: [], beams: [], strobes: [], strobeAt: [], heli: null, yaw: -0.05, pitch: 0, roll: 0, out: V(-13.6, 1.1, 35.2), sky: null, vm: null, laser: null, lasers: null, fade: null, beacon: null, M: null, gun: null, sky0: null, gnd0: null };
var APE = { A: 1.2, U: 0.34, F: 0.36, gs: 0.71, gripR: V(0, -0.13, -0.13), gripL: V(0, -0.035, 0.3) };
var RAID_LIGHTS = (function () {
  var s = lightSet([0.1, 0.125, 0.2], [0.06, 0.055, 0.05]), warm = [1.0, 0.74, 0.44];
  s.uni.uFogC = { value: new T.Color(0.035, 0.05, 0.085) }; s.uni.uFogD = { value: 0.0048 }; s.uni.uWrap.value = 0.25;
  useLights(s);
  addLight(V(-220, 300, 160), [0.62, 0.74, 1.0], 0.66, 0, 0, 1400, 'none');          /* 0 the moon */
  addLight(V(17.5, 7.0, 13.5), [0.9, 0.95, 1.0], 3.4, 7, 12, 50, 'none');             /* 1, 2 the towers' searchlights */
  addLight(V(-17.5, 7.0, -13.5), [0.9, 0.95, 1.0], 3.4, 7, 12, 50, 'none');
  addLight(V(-2.9, 4.5, 16.5), warm, 1.5, 0, 0, 5.5, 'none'); addLight(V(2.9, 4.5, 16.5), warm, 1.5, 0, 0, 5.5, 'none');      /* 3, 4 the gate */
  addLight(V(-1.8, 3.3, -3.2), warm, 1.25, 0, 0, 5.5, 'none'); addLight(V(1.3, 6.4, -4.0), warm, 1.15, 0, 0, 5, 'none'); addLight(V(-8.9, 2.75, -1.25), warm, 1.1, 0, 0, 4.5, 'none');      /* 5, 6, 7 the house */
  addLight(V(13, 2.2, -4.2), [1.0, 0.86, 0.62], 1.4, 0, 0, 4.5, 'none');             /* 8 the generator's bulb */
  addLight(V(6.5, 1.0, 6.5), [1.0, 0.55, 0.2], 1.9, 0, 0, 5.5, 'none');              /* 9 the fire */
  addLight(V(0, -99, 0), [1.0, 0.16, 0.1], 0.55, 0, 0, 2.6, 'none');                  /* 10 the helicopter's cabin light, which travels with it */
  addLight(V(-11.1, 1.9, 5), [0.75, 1.0, 0.8], 0.9, 0, 0, 3.5, 'none');              /* 11 the bunker door */
  addLight(V(-8, 4.3, 8), warm, 1.3, 0, 0, 6, 'none');                               /* 12 the yard's pole lamp */
  fillLights(); useLights(ARENA_LIGHTS);
  return s;
})();

/* ---------------- the ground: flat where things are built, dunes everywhere else ---------------- */
function gh(x, z) {
  var dx = Math.max(-34 - x, x - 30, 0), dz = Math.max(-26 - z, z - 54, 0), m = Math.min(1, Math.hypot(dx, dz) / 55); m = m * m * (3 - 2 * m);
  function ridge(u) { return 1 - Math.abs(Math.sin(u)); }
  return m * (5.5 * Math.pow(ridge(x * 0.018 + z * 0.006 + 0.7), 1.7) + 3.6 * Math.pow(ridge(z * 0.021 - x * 0.009 + 2.1), 1.5) + 2.0 * Math.pow(ridge(x * 0.045 - z * 0.03), 2) + 1.2 * Math.sin(x * 0.05 + 1) * Math.sin(z * 0.043) + 0.8);
}
function raidTextures() {
  var q = rand(1201), k, x;
  function cv(w, h, fn, wrap) { var c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); var t = smoothTex(new T.CanvasTexture(c)); if (wrap) t.wrapS = t.wrapT = T.RepeatWrapping; t.userData = { w: w, h: h }; return t; }
  function speck(g, w, h, n, a, b) { for (var i = 0; i < n; i++) { g.fillStyle = q() < 0.5 ? a : b; g.fillRect(Math.floor(q() * w), Math.floor(q() * h), 1 + Math.floor(q() * 2), 1); } }
  TEX.sand = cv(128, 128, function (g, w, h) {              /* sand, combed into ripples by the wind */
    g.fillStyle = '#b39669'; g.fillRect(0, 0, w, h); speck(g, w, h, 900, 'rgba(90,70,40,0.1)', 'rgba(240,220,170,0.1)');
    g.lineWidth = 1.2; for (k = 0; k < 16; k++) { g.strokeStyle = k % 2 ? 'rgba(70,52,28,0.16)' : 'rgba(250,232,190,0.12)'; g.beginPath(); for (x = 0; x <= w; x += 4) { var y = k * 8 + 2 + Math.sin(x / w * 12.566 + k) * 2.2; if (x) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke(); }
  }, true);
  TEX.adobe = cv(128, 128, function (g, w, h) {             /* mud plaster, patched, with the bricks showing where it has fallen off */
    g.fillStyle = '#a5825a'; g.fillRect(0, 0, w, h);
    for (k = 0; k < 26; k++) { g.fillStyle = ['rgba(120,92,60,0.17)', 'rgba(190,160,118,0.14)', 'rgba(140,108,72,0.17)'][k % 3]; g.beginPath(); g.ellipse(q() * w, q() * h, 8 + q() * 22, 5 + q() * 14, q() * 3, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(50,36,22,0.3)'; g.lineWidth = 1; for (k = 0; k < 3; k++) { var cx = q() * w, cy = q() * h; g.beginPath(); g.moveTo(cx, cy); for (x = 0; x < 6; x++) { cx += (q() - 0.5) * 12; cy += 4 + q() * 8; g.lineTo(cx, cy); } g.stroke(); }
    speck(g, w, h, 500, 'rgba(60,44,26,0.14)', 'rgba(230,205,160,0.1)');
  }, true);
  TEX.patch = cv(128, 128, function (g, w, h) {             /* where the plaster has fallen away: the mud bricks under it, with a ragged edge */
    g.fillStyle = '#7a5a3a'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(48,33,20,0.8)'; g.lineWidth = 1.6;
    for (var r = 0; r * 13 < h; r++) { g.beginPath(); g.moveTo(0, r * 13); g.lineTo(w, r * 13); g.stroke(); for (x = (r % 2) * 14 - 4 + q() * 4; x < w; x += 28) { g.beginPath(); g.moveTo(x, r * 13); g.lineTo(x, r * 13 + 13); g.stroke(); if (q() < 0.3) { g.fillStyle = 'rgba(150,116,80,0.35)'; g.fillRect(x + 2, r * 13 + 2, 24, 9); } } }
    speck(g, w, h, 300, 'rgba(40,28,16,0.25)', 'rgba(190,160,120,0.2)');
    g.globalCompositeOperation = 'destination-in'; g.beginPath(); for (k = 0; k <= 40; k++) { var a = k / 40 * 6.2832, rr = 40 + 14 * Math.sin(a * 3 + 1) + 9 * Math.sin(a * 7 + 2) + (q() - 0.5) * 9; if (k) g.lineTo(64 + Math.cos(a) * rr * 1.15, 64 + Math.sin(a) * rr); else g.moveTo(64 + Math.cos(a) * rr * 1.15, 64 + Math.sin(a) * rr); } g.closePath(); g.fill(); g.globalCompositeOperation = 'source-over';
  });
  TEX.dirt = cv(64, 64, function (g, w, h) { g.fillStyle = '#86704f'; g.fillRect(0, 0, w, h); speck(g, w, h, 420, 'rgba(50,38,24,0.12)', 'rgba(200,180,140,0.09)'); for (k = 0; k < 14; k++) { g.fillStyle = 'rgba(60,48,32,0.09)'; g.beginPath(); g.ellipse(q() * w, q() * h, 3 + q() * 7, 2 + q() * 4, q() * 3, 0, 7); g.fill(); } }, true);
  TEX.road = cv(64, 64, function (g, w, h) {                /* a track worn into the sand: two ruts, soft at the edges */
    g.clearRect(0, 0, w, h); var gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(112,92,64,0)'); gr.addColorStop(0.2, 'rgba(112,92,64,0.85)'); gr.addColorStop(0.8, 'rgba(112,92,64,0.85)'); gr.addColorStop(1, 'rgba(112,92,64,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    [0.31, 0.69].forEach(function (u) { var r2 = g.createLinearGradient((u - 0.09) * w, 0, (u + 0.09) * w, 0); r2.addColorStop(0, 'rgba(70,56,38,0)'); r2.addColorStop(0.5, 'rgba(70,56,38,0.7)'); r2.addColorStop(1, 'rgba(70,56,38,0)'); g.fillStyle = r2; g.fillRect((u - 0.09) * w, 0, 0.18 * w, h); });
  }, true);
  TEX.rock = cv(64, 64, function (g, w, h) { g.fillStyle = '#7d705e'; g.fillRect(0, 0, w, h); speck(g, w, h, 500, 'rgba(40,34,26,0.22)', 'rgba(210,196,170,0.14)'); g.strokeStyle = 'rgba(40,32,24,0.4)'; for (k = 0; k < 6; k++) { g.beginPath(); g.moveTo(q() * w, q() * h); g.lineTo(q() * w, q() * h); g.stroke(); } }, true);
  TEX.bark = cv(32, 32, function (g, w, h) { g.fillStyle = '#5c4a36'; g.fillRect(0, 0, w, h); for (k = 0; k < 4; k++) { g.fillStyle = 'rgba(30,22,14,0.5)'; g.fillRect(0, k * 8, w, 2); g.fillStyle = 'rgba(150,126,92,0.3)'; g.fillRect(0, k * 8 + 2, w, 2); } speck(g, w, h, 80, 'rgba(30,22,14,0.3)', 'rgba(170,146,110,0.2)'); }, true);
  TEX.frond = cv(64, 128, function (g, w, h) {              /* one palm leaf, its stem at the bottom */
    g.clearRect(0, 0, w, h); g.strokeStyle = '#4a4a26'; g.lineWidth = 3; g.beginPath(); g.moveTo(w / 2, h); g.lineTo(w / 2, 2); g.stroke();
    for (k = 0; k < 30; k++) { var yy = h - 6 - k * 4, len = (4 + 26 * Math.sin(Math.min(1, (k + 2) / 26) * Math.PI * 0.86)); [-1, 1].forEach(function (s) { g.fillStyle = k % 3 ? '#3d4a22' : '#56602c'; g.beginPath(); g.moveTo(w / 2, yy); g.lineTo(w / 2 + s * len, yy - 9); g.lineTo(w / 2, yy - 3.4); g.closePath(); g.fill(); }); }
  });
  TEX.bush = cv(64, 64, function (g, w, h) { g.clearRect(0, 0, w, h); for (k = 0; k < 46; k++) { var a = -Math.PI / 2 + (q() - 0.5) * 2.3, l = 18 + q() * 40; g.strokeStyle = ['#5d5a3a', '#77704a', '#46442c'][k % 3]; g.lineWidth = 1 + q() * 1.4; g.beginPath(); g.moveTo(w / 2 + (q() - 0.5) * 8, h); g.quadraticCurveTo(w / 2 + Math.cos(a) * l * 0.5, h + Math.sin(a) * l * 0.7, w / 2 + Math.cos(a) * l, h + Math.sin(a) * l); g.stroke(); } });
  TEX.furT = cv(64, 64, function (g, w, h) {                /* fur: short strokes all lying one way, pale so each ape can have its own colour */
    g.fillStyle = '#a2a2a2'; g.fillRect(0, 0, w, h); g.lineWidth = 1;
    for (k = 0; k < 300; k++) { g.strokeStyle = q() < 0.55 ? 'rgba(0,0,0,0.13)' : 'rgba(255,255,255,0.1)'; var fx = q() * w, fy = q() * h; g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx + (q() - 0.5) * 2, fy + 3 + q() * 5); g.stroke(); }
  }, true);
  TEX.coy = cv(64, 64, function (g, w, h) {                 /* desert kit: sand-brown cloth, faded in patches, with a weave */
    g.fillStyle = '#9c8662'; g.fillRect(0, 0, w, h);
    for (k = 0; k < 9; k++) { g.fillStyle = k % 2 ? 'rgba(70,58,40,0.2)' : 'rgba(196,176,136,0.16)'; g.beginPath(); g.ellipse(q() * w, q() * h, 6 + q() * 12, 4 + q() * 8, q() * 3, 0, 7); g.fill(); }
    for (k = 0; k < h; k += 2) { g.fillStyle = 'rgba(40,30,18,0.07)'; g.fillRect(0, k, w, 1); }
  }, true);
  var rc = document.createElement('canvas'); rc.width = rc.height = 256; var rg = rc.getContext('2d'), b, j;      /* four blades, smeared by their speed */
  rg.translate(128, 128); for (b = 0; b < 4; b++) for (j = 0; j < 10; j++) { rg.save(); rg.rotate(b * 1.5708 + j * 0.05); rg.fillStyle = 'rgba(255,255,255,' + (0.05 + j * 0.024) + ')'; rg.fillRect(5, -4.5, 120, 9); rg.restore(); }
  rg.fillStyle = 'rgba(255,255,255,0.07)'; rg.beginPath(); rg.arc(0, 0, 125, 0, 7); rg.fill(); TEX.rotor4 = new T.CanvasTexture(rc);
  var mc = document.createElement('canvas'); mc.width = mc.height = 64; var mg = mc.getContext('2d'), gm = mg.createRadialGradient(32, 32, 0, 32, 32, 30);      /* the moon */
  gm.addColorStop(0, 'rgba(238,240,232,1)'); gm.addColorStop(0.86, 'rgba(226,230,224,1)'); gm.addColorStop(1, 'rgba(226,230,224,0)'); mg.fillStyle = gm; mg.fillRect(0, 0, 64, 64);
  mg.fillStyle = 'rgba(150,158,165,0.45)'; [[24, 24, 8], [38, 30, 6], [30, 42, 7], [44, 20, 4]].forEach(function (c) { mg.beginPath(); mg.arc(c[0], c[1], c[2], 0, 7); mg.fill(); }); TEX.moon = new T.CanvasTexture(mc);
}
var raidMats_ = streetMats;
streetMats = function () {
  function mat(o) { o.snap = false; return roomMat(o); }
  var m = raidMats_();
  m.sandG = mat({ tex: TEX.sand, tile: 3.6 }); m.adobe = mat({ tex: TEX.adobe, tile: 2.4, grime: 0.5 }); m.adobeH = mat({ tex: TEX.adobe, tile: 2.4, color: 0xe6d6b8, grime: 0.35 }); m.adobeTop = mat({ tex: TEX.adobe, tile: 2.4, color: 0xb9a78a, grime: 0.25 });
  m.patchB = mat({ tex: TEX.patch, blend: true, offset: true, two: true }); m.dirtY = mat({ tex: TEX.dirt, tile: 3.0, offset: true }); m.roadD = mat({ tex: TEX.road, blend: true, offset: true, two: true });
  m.rockT = mat({ tex: TEX.rock, tile: 1.6, grime: 0.3 }); m.bark = mat({ tex: TEX.bark, tile: [0.6, 0.5] }); m.frond = mat({ tex: TEX.frond, cut: true, two: true }); m.bush = mat({ tex: TEX.bush, cut: true, two: true });
  m.concB = mat({ tex: TEX.conc, tile: 1.6, color: 0xc9c2b4, grime: 0.6 }); m.corr = mat({ tex: TEX.shutter, tile: [0.8, 0.8], color: 0xa9927a, gloss: 0.2, two: true, grime: 0.6 });
  m.gateS = mat({ tex: TEX.paintG, tile: 0.8, color: 0x7aa0a0, gloss: 0.2, grime: 0.7, two: true }); m.genY = mat({ color: 0xb48a2a, gloss: 0.2, grime: 0.7 }); m.canR = mat({ color: 0x7c2a20, gloss: 0.2, grime: 0.5 });
  m.furA = mat({ tex: TEX.furT, tile: 0.2, color: 0x3d342c }); m.furB = mat({ tex: TEX.furT, tile: 0.2, color: 0x6e4c34 }); m.furC = mat({ tex: TEX.furT, tile: 0.2, color: 0x5c5e62 });
  m.coyC = mat({ tex: TEX.coy, tile: 0.35, two: true }); m.coyP = mat({ tex: TEX.coy, tile: 0.35, color: 0xc9b894 }); m.coyH = mat({ tex: TEX.coy, tile: 0.4, color: 0xe6dac0, gloss: 0.12, two: true });
  m.gearK2 = mat({ tex: TEX.gear, tile: 0.3, color: 0x7b7b80 }); m.nvG = mat({ color: 0x2fd468, glow: 0.75, two: true }); m.heloM = mat({ color: 0x4f5653, gloss: 0.3, shine: 18, two: true });
  m.gunKv = mat({ tex: TEX.steelK, tile: 0.5, color: 0x8b9199, gloss: 0.5, shine: 34, glow: 0.17 }); m.gunPv = mat({ color: 0x25272c, gloss: 0.3, shine: 22, two: true, glow: 0.16 }); m.gunTv = mat({ color: 0x6b5d47, gloss: 0.16, shine: 14, glow: 0.15 });
  m.gloveV = mat({ color: 0x74654a, glow: 0.2 }); m.furV = mat({ tex: TEX.furT, tile: 0.2, color: 0x3d342c, glow: 0.2 });
  m.razorW = m.steelG; m.navR = mat({ color: 0xff2a1e, glow: 2.4 }); m.navG = mat({ color: 0x2aff6a, glow: 2.0 }); m.skinA = mat({ color: 0x8a6448 }); m.gloveT = mat({ color: 0x64563e }); m.gloveK = mat({ color: 0x1c1c1e });
  m.gearK = mat({ tex: TEX.gear, tile: 0.3, color: 0x55555a, two: true }); m.eyeW = mat({ color: 0xffffff, glow: 0.5 }); m.redC = mat({ color: 0x9a2a22 });
  m.redE = mat({ color: 0xff3524, glow: 2.2 }); m.heloF = mat({ tex: TEX.steelK, tile: 0.6, color: 0x55595d, gloss: 0.15, two: true });
  return m;
};

/* ---------------- building blocks: any shape, put anywhere, melted into the scene ---------------- */
var UG = null;
function ug() { return UG || (UG = { box: new T.BoxGeometry(1, 1, 1), sph: new T.SphereGeometry(1, 8, 6), ico: new T.IcosahedronGeometry(1, 1), tap: new T.CylinderGeometry(1, 0.7, 1, 8, 1, false, Math.PI / 8), vst: new T.CylinderGeometry(1, 0.84, 1, 8, 1, false, Math.PI / 8), hup: new T.SphereGeometry(1, 8, 3, 0, 6.2832, 0, 1.5708), hlo: new T.SphereGeometry(1, 8, 3, 0, 6.2832, 1.5708, 1.5708), cyl: new T.CylinderGeometry(1, 1, 1, 8, 1), dome: new T.SphereGeometry(1, 10, 5, 0, 6.2832, 0, 1.75) }); }
function put(key, geo, M, flat) {
  var g = geo.index ? geo.toNonIndexed() : geo.clone(); g.applyMatrix4(M); if (flat) g.computeVertexNormals();
  var b = bucket(key), p = g.attributes.position.array, n = g.attributes.normal.array, i, k;
  for (i = 0; i + 8 < p.length; i += 9) {
    var nx = n[i] + n[i + 3] + n[i + 6], ny = n[i + 1] + n[i + 4] + n[i + 7], nz = n[i + 2] + n[i + 5] + n[i + 8], l = Math.hypot(nx, ny, nz) || 1, fl = Math.abs(ny / l) > 0.7, hl = Math.hypot(nx, nz) || 1, tx = nz / hl, tz = -nx / hl;
    for (k = 0; k < 9; k += 3) { b.pos.push(p[i + k], p[i + k + 1], p[i + k + 2]); b.nrm.push(n[i + k], n[i + k + 1], n[i + k + 2]); if (fl) b.uv.push(p[i + k], p[i + k + 2]); else b.uv.push(p[i + k] * tx + p[i + k + 2] * tz, p[i + k + 1]); }
  }
  g.dispose();
}
function mx(M, x, y, z, sx, sy, sz, rx, ry, rz) { return M.clone().multiply(new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx || 0, ry || 0, rz || 0)), V(sx === undefined ? 1 : sx, sy === undefined ? 1 : sy, sz === undefined ? 1 : sz))); }
function limb(key, M, a, b, r0, r1, n) {                   /* a tapered stick from a to b */
  var d = b.clone().sub(a), len = d.length(), q = new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize());
  put(key, new T.CylinderGeometry(r1, r0, len, n || 6, 1), M.clone().multiply(new T.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), q, V(1, 1, 1))), true);
}
function slabB(key, x0, x1, y0, y1, z0, z1, top) { box(key, V((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), Math.abs(x1 - x0), y1 - y0, Math.abs(z1 - z0), 0, top); }
function loft(key, M, secs, K, pick, cap) {               /* a skin stretched over a row of rounded-box outlines: a fuselage */
  function ring(s) { var pts = [], k; for (k = 0; k < K; k++) { var a = k / K * 6.2832, c = Math.cos(a), sn = Math.sin(a), e = 2 / (s.n || 4); pts.push(V(Math.sign(c) * Math.pow(Math.abs(c), e) * s.w / 2, s.y + Math.sign(sn) * Math.pow(Math.abs(sn), e) * s.h / 2, s.z).applyMatrix4(M)); } return pts; }
  var rings = secs.map(ring), i, k;
  for (i = 0; i < rings.length - 1; i++) for (k = 0; k < K; k++) {
    var k2 = (k + 1) % K, mid = V(0, (secs[i].y + secs[i + 1].y) / 2, (secs[i].z + secs[i + 1].z) / 2).applyMatrix4(M);
    quad((pick && pick(i, (k + 0.5) / K)) || key, rings[i][k], rings[i][k2], rings[i + 1][k2], rings[i + 1][k], mid);
  }
  if (cap) { var L = secs[secs.length - 1], last = rings[rings.length - 1], c0 = V(0, L.y, L.z).applyMatrix4(M), inn = V(0, L.y, secs[secs.length - 2].z).applyMatrix4(M); for (k = 0; k < K; k++) tri(key, c0, last[k], last[(k + 1) % K], inn); }
}

/* ---------------- the apes: lean, long in the arm, simple; every one kitted differently ---------------- */
var KIT = {
  a: { head: 'helmet', nvg: 'down', mask: true, vest: true, pack: true, fur: 'A' }, b: { head: 'helmet', nvg: 'down', vest: true, fur: 'B' }, c: { head: 'cap', scarf: true, vest: true, pack: true, fur: 'A' },
  d: { head: 'helmet', nvg: 'up', vest: true, fur: 'C' }, e: { head: 'none', scarf: true, vest: true, fur: 'B' },
  x: { head: 'band', vest: true, dark: true, fur: 'A' }, y: { head: 'none', scarf: true, vest: true, dark: true, fur: 'C' }, z: { head: 'cap', dark: true, fur: 'B' }
};
var APE_POSE = {
  walk: { hip: 0.32, lean: 0.46, gun: { P: V(-0.27, 0.64, 0.22), d: V(0.04, 0.95, 0.3), up: V(0, 0.2, -1), hands: 1 }, L: V(0.2, 0.12, 0.4) },      /* one fist down, rifle held up out of the way */
  ready: { hip: 0.46, lean: 0.28, gun: { P: V(-0.13, 0.62, 0.3), d: V(0.32, -0.3, 0.9), up: V(0, 1, 0.2), hands: 2 } },
  aim: { hip: 0.46, lean: 0.3, headX: 0.05, gun: { P: V(-0.15, 0.86, 0.3), d: V(0, -0.04, 1), up: V(0, 1, 0), hands: 2 } },
  sit: { hip: 0.1, lean: 0.12, gun: { P: V(-0.14, 0.3, 0.26), d: V(0.9, 0.2, 0.36), up: V(0, 1, 0), hands: 2 } },
  climb: { hip: 0.5, lean: -0.08, gun: 'back', L: V(0.2, 1.42, 0.22), R: V(-0.2, 1.3, 0.22), curl: 1.1, palmL: V(0, -0.3, 1), palmR: V(0, -0.3, 1) },
  stand: { hip: 0.33, lean: 0.5, gun: 'chest', L: V(0.21, 0.12, 0.4), R: V(-0.21, 0.12, 0.36) },
  warm: { hip: 0.46, lean: 0.3, gun: 'back', L: V(0.14, 0.72, 0.42), R: V(-0.14, 0.72, 0.42), curl: 0.3 }
};
function glove(Hm, s, key, curl) {                        /* a three-fingered glove at the end of an arm: cuff, palm, fingers, thumb */
  var U = ug();
  function G(M, x, y, z, sx, sy, sz) { put(key, U.box, mx(M, x, y, z, sx, sy, sz), true); }
  G(Hm, 0, 0.012, 0, 0.076, 0.036, 0.064); G(Hm, 0, 0.058, 0, 0.09, 0.07, 0.044);
  [-0.03, 0, 0.03].forEach(function (fx) { var Mk = mx(Hm, fx, 0.094, 0, 1, 1, 1, curl, 0, 0); G(Mk, 0, 0.032, 0, 0.026, 0.064, 0.03); G(mx(Mk, 0, 0.064, 0, 1, 1, 1, curl * 0.8, 0, 0), 0, 0.022, 0, 0.025, 0.044, 0.028); });
  G(mx(Hm, s * 0.054, 0.05, 0.014, 1, 1, 1, 0.3, 0, -s * 0.5), 0, 0.025, 0, 0.028, 0.055, 0.03);
}
function gunAt(base, pos, dir, up, gs) {                  /* the rifle's place: its grip at pos, its muzzle along dir */
  var z = dir.clone().normalize(), x = up.clone().cross(z).normalize(), y = z.clone().cross(x), R = new T.Matrix4().makeBasis(x, y, z), g = APE.gripR.clone().multiplyScalar(gs).applyMatrix4(R);
  return base.clone().multiply(R.setPosition(pos.clone().sub(g)).scale(V(gs, gs, gs)));
}
function ape(o) {
  var U = ug(), A = APE.A, P = APE_POSE[o.pose || 'walk'], kit = o.kit || {}, fur = 'fur' + (kit.fur || 'A'), glv = kit.dark ? 'gloveK' : 'gloveT', cloth = kit.dark ? 'gearK' : 'coyC', pouch = kit.dark ? 'gearK2' : 'coyP';
  var M0 = new T.Matrix4().compose(o.pos, new T.Quaternion().setFromAxisAngle(V(0, 1, 0), o.yaw || 0), V(A, A, A));
  var Tl = xf(0, P.hip, 0, P.lean, 0, 0), Mt = M0.clone().multiply(Tl), Mh = M0.clone().multiply(Tl.clone().multiply(xf(0, 0.56, 0.05, -P.lean * 0.85 + (P.headX || 0), o.look || 0, 0)));
  function G(g, key, M, x, y, z, sx, sy, sz, rx, ry, rz) { put(key, U[g], mx(M, x, y, z, sx, sy, sz, rx, ry, rz), true); }
  G('tap', fur, Mt, 0, 0.25, 0, 0.24, 0.42, 0.16); G('hlo', fur, Mt, 0, 0.04, 0, 0.168, 0.1, 0.112); G('hup', fur, Mt, 0, 0.46, 0, 0.24, 0.11, 0.16);                /* the body: no legs, like the apes these games are known for */
  G('ico', fur, Mh, 0, 0, 0, 0.143, 0.15, 0.158); G('sph', 'skinA', Mh, 0, 0, 0.1, 0.105, 0.095, 0.06); G('ico', 'skinA', Mh, 0, -0.055, 0.135, 0.086, 0.062, 0.074);    /* head, bare face, muzzle */
  G('box', fur, Mh, 0, 0.066, 0.135, 0.2, 0.04, 0.06, 0.3); G('box', 'dark', Mh, 0, -0.088, 0.2, 0.075, 0.007, 0.012);
  [-1, 1].forEach(function (s) { G('sph', 'dark', Mh, s * 0.045, 0.024, 0.152, 0.02, 0.02, 0.012); G('sph', 'eyeW', Mh, s * 0.04, 0.03, 0.163, 0.0055, 0.0055, 0.004); G('cyl', 'skinA', Mh, s * 0.152, 0.005, 0, 0.056, 0.018, 0.056, 0, s * 0.45, s * Math.PI / 2); });
  if (kit.head === 'helmet') {
    G('dome', kit.dark ? 'gearK' : 'coyH', Mh, 0, 0.03, -0.008, 0.168, 0.165, 0.182); G('box', 'gunP', Mh, 0, 0.1, 0.175, 0.06, 0.04, 0.025); G('box', 'gunT', Mh, 0, 0.07, -0.19, 0.09, 0.05, 0.035);
    [-1, 1].forEach(function (s) { G('box', 'gunP', Mh, s * 0.165, 0.035, 0, 0.018, 0.03, 0.13); G('cyl', 'gunT', Mh, s * 0.158, -0.02, -0.012, 0.05, 0.035, 0.05, 0, 0, s * Math.PI / 2); });
    if (kit.nvg) {
      var Mn = mx(Mh, 0, 0.1, 0.19, 1, 1, 1, kit.nvg === 'up' ? -1.9 : 0, 0, 0); G('box', 'gunP', Mn, 0, -0.03, 0.01, 0.2, 0.03, 0.03);
      [[-0.105, -0.4], [-0.04, 0], [0.04, 0], [0.105, 0.4]].forEach(function (t) { var Mb = mx(Mn, t[0], -0.075, 0.015, 1, 1, 1, 0, t[1], 0); G('cyl', 'gunP', Mb, 0, 0, 0.045, 0.026, 0.09, 0.026, Math.PI / 2); G('cyl', 'nvG', Mb, 0, 0, 0.092, 0.017, 0.004, 0.017, Math.PI / 2); });
    }
  } else if (kit.head === 'cap') {
    G('dome', cloth, Mh, 0, 0.055, -0.005, 0.152, 0.11, 0.165); G('box', cloth, Mh, 0, 0.075, 0.2, 0.15, 0.012, 0.11, 0.2); G('box', 'gunP', Mh, 0, 0.165, 0, 0.3, 0.014, 0.03);
    [-1, 1].forEach(function (s) { G('cyl', 'gunP', Mh, s * 0.16, 0, 0, 0.055, 0.04, 0.055, 0, 0, s * Math.PI / 2); });
  } else if (kit.head === 'band') { G('cyl', 'redC', Mh, 0, 0.075, 0, 0.152, 0.036, 0.165); G('box', 'redC', Mh, 0.03, 0.03, -0.17, 0.03, 0.1, 0.012, 0.3, 0, 0.3); }
  if (kit.mask) G('ico', 'gearK', Mh, 0, -0.058, 0.125, 0.1, 0.075, 0.09);
  if (kit.scarf) { G('tap', kit.dark ? 'redC' : 'gearO', Mh, 0, -0.15, 0, 0.2, 0.1, 0.19, Math.PI); G('box', kit.dark ? 'redC' : 'gearO', Mt, 0, 0.37, 0.165, 0.16, 0.15, 0.02, -0.15, 0, 0.78); }
  if (kit.vest) {                                           /* a carrier wrapped round the chest, fur showing above and below it */
    G('vst', cloth, Mt, 0, 0.28, 0, 0.253, 0.25, 0.176);
    [[-0.156, 0.117, -0.6], [0, 0.166, 0], [0.156, 0.117, 0.6]].forEach(function (c) { G('box', pouch, Mt, c[0], 0.225, c[1], 0.076, 0.12, 0.04, -0.05, c[2], 0); G('box', cloth, Mt, c[0], 0.278, c[1] + 0.004 * (c[2] ? 0 : 1), 0.08, 0.028, 0.045, -0.05, c[2], 0); });
    G('box', pouch, Mt, 0.02, 0.36, 0.165, 0.12, 0.05, 0.02, -0.06);
    if (!kit.pack) { G('box', pouch, Mt, -0.07, 0.3, -0.175, 0.09, 0.13, 0.04, 0.05); G('cyl', 'gunP', Mt, -0.11, 0.52, -0.18, 0.005, 0.3, 0.005); }
    [-1, 1].forEach(function (s) { G('box', cloth, Mt, s * 0.12, 0.47, 0, 0.05, 0.018, 0.3, 0, 0, s * -0.25); });
  }
  if (kit.pack) { G('sph', cloth, Mt, 0, 0.27, -0.24, 0.14, 0.16, 0.1); G('sph', pouch, Mt, 0, 0.41, -0.215, 0.1, 0.055, 0.07); G('cyl', 'gunP', Mt, -0.11, 0.56, -0.2, 0.005, 0.3, 0.005); }
  G('tap', 'gunP', Mt, 0, 0.03, 0, 0.2, 0.05, 0.135); G('box', 'gunP', Mt, -0.2, -0.02, 0.03, 0.04, 0.13, 0.08); G('box', 'gunT', Mt, -0.205, 0.07, 0.01, 0.03, 0.06, 0.045, -0.3); G('box', pouch, Mt, 0.2, -0.01, 0, 0.05, 0.11, 0.1);      /* belt, a pistol in its holster, a pouch */
  function arm(s, W, palm, curl) {
    var S = V(s * 0.25, 0.44, 0).applyMatrix4(Tl), d = W.clone().sub(S), dist = Math.min(Math.max(d.length(), 0.08), APE.U + APE.F - 0.004); d.normalize();
    var along = (APE.U * APE.U - APE.F * APE.F + dist * dist) / (2 * dist), outw = Math.sqrt(Math.max(APE.U * APE.U - along * along, 0)), pole = V(s * 0.7, -0.5, -0.6); pole.addScaledVector(d, -pole.dot(d)).normalize();
    var E = S.clone().addScaledVector(d, along).addScaledVector(pole, outw), Wr = S.clone().addScaledVector(d, dist), f = Wr.clone().sub(E).normalize();
    limb(fur, M0, S, E, 0.068, 0.058, 7); limb(fur, M0, E, Wr, 0.058, 0.05, 7);
    var z = palm.clone().addScaledVector(f, -palm.dot(f)); if (z.lengthSq() < 1e-4) z.set(0, 0, 1).addScaledVector(f, -f.z); z.normalize();
    glove(M0.clone().multiply(new T.Matrix4().makeBasis(f.clone().cross(z), f, z).setPosition(Wr).scale(V(1.12, 1.12, 1.12))), s, glv, curl);
  }
  var gun = P.gun, gs = APE.gs, Mg, curl = P.curl === undefined ? 1.4 : P.curl;
  if (gun.P) {
    var Lg = gunAt(new T.Matrix4(), gun.P, gun.d, gun.up, gs), xg = V(1, 0, 0).transformDirection(Lg), yg = V(0, 1, 0).transformDirection(Lg), zg = V(0, 0, 1).transformDirection(Lg); Mg = M0.clone().multiply(Lg);
    arm(-1, gun.P.clone().addScaledVector(zg, -0.06).addScaledVector(yg, -0.02).addScaledVector(xg, -0.03), xg, 1.35);
    if (gun.hands === 2) arm(1, APE.gripL.clone().applyMatrix4(Lg).addScaledVector(yg, -0.05).addScaledVector(xg, 0.06), yg, 1.2); else arm(1, P.L, V(0, -1, 0.3), 1.4);
  } else {
    arm(1, P.L, P.palmL || V(0, -1, 0.3), curl); arm(-1, P.R, P.palmR || V(0, -1, 0.3), curl);
    var back = gun === 'back', R4 = back ? new T.Matrix4().makeBasis(V(0, 0, -1), V(0.9, 0.42, 0).normalize(), V(0.42, -0.9, 0).normalize()) : new T.Matrix4().makeBasis(V(0, 0, -1), V(0.83, 0.55, 0).normalize(), V(0.55, -0.83, 0).normalize());
    Mg = Mt.clone().multiply(R4.setPosition(back ? V(-0.12, 0.5, kit.pack ? -0.4 : -0.26) : V(-0.14, 0.44, 0.27)).scale(V(gs, gs, gs)));
  }
  RD.gun.children.forEach(function (c) { put(c.userData.key, c.geometry, Mg, false); });
  if (o.strobe) RD.strobeAt.push(V(0, 0.22, -0.05).applyMatrix4(Mh));
  if (o.shadow !== false) shadow(o.pos.x, o.pos.z, o.pos.y - (o.drop || 0), 0.5);
}

/* ---------------- the compound ---------------- */
function adobeWall(x0, z0, x1, z1, h, seed, wire) {      /* a run of mud wall, built in stretches of uneven height, buttressed */
  var q = rand(seed), len = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(len / 4.5)), ry = Math.atan2(-(z1 - z0), x1 - x0), i;
  for (i = 0; i < n; i++) {
    var u = (i + 0.5) / n, cx = x0 + (x1 - x0) * u, cz = z0 + (z1 - z0) * u, hh = h + (q() - 0.5) * 0.3;
    box('adobe', V(cx, hh / 2, cz), len / n + 0.02, hh, 0.5, ry); box('adobeTop', V(cx, hh + 0.05, cz), len / n + 0.06, 0.1, 0.62, ry);
    if (i % 2 === 0) box('adobe', V(cx, (hh - 0.6) / 2, cz), 0.8, hh - 0.6, 0.95, ry);
  }
  if (wire) razorWire(V(x0, h + 0.5, z0), V(x1, h + 0.5, z1), 0.3, Math.round(len / 1.3), 'razorW');
}
function ruinWall(x0, z0, x1, z1, hs) {                   /* a stretch of wall whose top has broken to a ragged line: one piece, not a row of blocks */
  var n = hs.length - 1, dx = x1 - x0, dz = z1 - z0, len = Math.hypot(dx, dz), px = -dz / len * 0.25, pz = dx / len * 0.25, i;
  function P(i, s, y) { return V(x0 + dx * i / n + px * s, y, z0 + dz * i / n + pz * s); }
  for (i = 0; i < n; i++) {
    var mid = V(x0 + dx * (i + 0.5) / n, 0.2, z0 + dz * (i + 0.5) / n);
    quad('adobe', P(i, 1, -0.1), P(i + 1, 1, -0.1), P(i + 1, 1, hs[i + 1]), P(i, 1, hs[i]), mid); quad('adobe', P(i, -1, -0.1), P(i + 1, -1, -0.1), P(i + 1, -1, hs[i + 1]), P(i, -1, hs[i]), mid);
    quad('adobeTop', P(i, 1, hs[i]), P(i + 1, 1, hs[i + 1]), P(i + 1, -1, hs[i + 1]), P(i, -1, hs[i]), mid);
  }
  quad('adobe', P(0, 1, -0.1), P(0, -1, -0.1), P(0, -1, hs[0]), P(0, 1, hs[0]), V(x0 + dx * 0.5, 0.2, z0 + dz * 0.5)); quad('adobe', P(n, 1, -0.1), P(n, -1, -0.1), P(n, -1, hs[n]), P(n, 1, hs[n]), V(x0 + dx * 0.5, 0.2, z0 + dz * 0.5));
}
function win(x, y, z, nx, nz, w, h, lit, shut) {         /* a small barred window on a wall facing (nx, nz) */
  var tx = -nz, tz = nx, ry = Math.atan2(-tz, tx), k;
  function at(a, b, o) { return V(x + tx * a + nx * o, y + b, z + tz * a + nz * o); }
  quadUV(lit ? 'winLit' : 'winDark', at(w / 2, -h / 2, 0.02), at(-w / 2, -h / 2, 0.02), at(-w / 2, h / 2, 0.02), at(w / 2, h / 2, 0.02), 0, 0, 1, 1);
  box('woodS', at(0, h / 2 + 0.06, 0.04), w + 0.3, 0.12, 0.14, ry); box('woodS', at(0, -h / 2 - 0.04, 0.05), w + 0.16, 0.07, 0.16, ry);
  [-1, 1].forEach(function (s) { box('woodS', at(s * (w / 2 + 0.03), 0, 0.03), 0.06, h, 0.1, ry); });
  for (k = 1; k < 4; k++) pipe('steelK', [at(-w / 2 + w * k / 4, -h / 2, 0.07), at(-w / 2 + w * k / 4, h / 2, 0.07)], 0.012, 4);
  if (shut) box('boards', at(shut * (w / 2 + w * 0.27), 0, 0.06), w * 0.5, h, 0.04, ry);
}
function patch(x, y, z, nx, nz, w, h) {                 /* one place where a wall shows its bricks */
  var tx = -nz, tz = nx; function at(a, b) { return V(x + tx * a + nx * 0.012, y + b, z + tz * a + nz * 0.012); }
  quadUV('patchB', at(w / 2, -h / 2), at(-w / 2, -h / 2), at(-w / 2, h / 2), at(w / 2, h / 2), 0, 0, 1, 1);
}
function ringWall(x0, x1, z0, z1, y, key) { slabB(key, x0, x1, y, y + 0.5, z0, z0 + 0.3, 'adobeTop'); slabB(key, x0, x1, y, y + 0.5, z1 - 0.3, z1, 'adobeTop'); slabB(key, x0, x0 + 0.3, y, y + 0.5, z0, z1, 'adobeTop'); slabB(key, x1 - 0.3, x1, y, y + 0.5, z0, z1, 'adobeTop'); }
function tower(x, z, seed) {                             /* a watchtower: four posts, a deck with sandbags, a tin roof, a ladder */
  var y = 5.2, c = [[-1, -1], [1, -1], [1, 1], [-1, 1]], k;
  c.forEach(function (p, i) { var n = c[(i + 1) % 4]; box('woodS', V(x + p[0] * 1.1, (y + 2.3) / 2, z + p[1] * 1.1), 0.18, y + 2.3, 0.18, 0); pipe('woodS', [V(x + p[0] * 1.1, 0.3, z + p[1] * 1.1), V(x + n[0] * 1.1, 2.7, z + n[1] * 1.1)], 0.045, 5); pipe('woodS', [V(x + n[0] * 1.1, 2.7, z + n[1] * 1.1), V(x + p[0] * 1.1, 5.0, z + p[1] * 1.1)], 0.045, 5); });
  box('boards', V(x, y, z), 2.8, 0.12, 2.8, 0); box('corr', V(x, y + 2.42, z), 3.3, 0.05, 3.3, 0.06);
  sandbags([[x - 1.25, z - 1.3], [x + 1.25, z - 1.3]], 3, seed, y + 0.06); sandbags([[x - 1.25, z + 1.3], [x + 1.25, z + 1.3]], 3, seed + 1, y + 0.06); sandbags([[x + (x > 0 ? 1.3 : -1.3), z - 1.2], [x + (x > 0 ? 1.3 : -1.3), z + 1.2]], 3, seed + 2, y + 0.06);
  var lx = x + (x > 0 ? -1.42 : 1.42);
  [-0.22, 0.22].forEach(function (o) { pipe('woodS', [V(lx, 0, z + o), V(lx, y + 0.9, z + o)], 0.035, 5); }); for (k = 0; k < 15; k++) pipe('woodS', [V(lx, 0.35 + k * 0.36, z - 0.22), V(lx, 0.35 + k * 0.36, z + 0.22)], 0.025, 4);
  pipe('steelK', [V(x, y + 0.06, z), V(x, y + 1.6, z)], 0.04, 6);                                     /* the searchlight's post */
}
function adobeRubble(x, z, r, seed) { var q = rand(seed), k; blob('adobe', V(x, -0.05, z), r, r * 0.3, r * 0.7, seed, q() * 3); for (k = 0; k < Math.round(8 * r); k++) { var a = q() * 6.28, d = Math.sqrt(q()) * r * 1.2, s = 0.12 + q() * 0.3; obox(k % 3 ? 'adobe' : 'adobeTop', xf(x + Math.cos(a) * d, Math.max(0, r * 0.4 * (1 - d * d / (r * r))) + 0.04, z + Math.sin(a) * d * 0.8, q() - 0.5, q() * 6.28, q() - 0.5), 0, 0, 0, s * (1 + q()), s * 0.6, s * (0.7 + q())); } }
function jerry(x, z, ry, down) {                         /* a fuel can: pressed steel, three handles, a cap on its spout */
  var M = down ? xf(x, 0.09, z, Math.PI / 2, ry, 0) : xf(x, 0, z, 0, ry, 0);
  obox('canR', M, 0, 0.2, 0, 0.34, 0.4, 0.16); obox('canR', M, 0, 0.42, 0, 0.3, 0.05, 0.13); obox('canR', M, 0, 0.2, 0, 0.26, 0.3, 0.175);
  [-0.045, 0, 0.045].forEach(function (o) { obox('canR', M, -0.03, 0.475, o, 0.2, 0.02, 0.018); }); obox('canR', M, -0.13, 0.46, 0, 0.02, 0.04, 0.11); obox('canR', M, 0.07, 0.46, 0, 0.02, 0.04, 0.11);
  obox('steelK', M, 0.125, 0.465, 0, 0.055, 0.05, 0.055);
}
function gateLeaf(M, s) {                                 /* one leaf of the gate, hinged at its local origin and reaching s * 2.48 along x: plate steel on a frame, braced, studded */
  var w = 2.46, cx = s * w / 2, k, j;
  obox('gateS', M, cx, 1.71, 0, w, 3.18, 0.05);
  [-1, 1].forEach(function (f) {
    var z = f * 0.045;
    [0.2, 1.71, 3.22].forEach(function (y) { obox('steelK', M, cx, y, z, w, 0.14, 0.05); }); [0.07, w - 0.07].forEach(function (x) { obox('steelK', M, s * x, 1.71, z, 0.14, 3.18, 0.05); });
    [[0.27, 1.64], [1.78, 3.15]].forEach(function (p) { [1, -1].forEach(function (d) { var a = V(s * 0.14, d > 0 ? p[0] : p[1], z * 1.3).applyMatrix4(M), b = V(s * (w - 0.14), d > 0 ? p[1] : p[0], z * 1.3).applyMatrix4(M); pipe('steelK', [a, b], 0.03, 4); }); });
    for (k = 0; k < 6; k++) for (j = 0; j < 3; j++) obox('steelG', M, s * (0.07 + k * (w - 0.14) / 5), [0.2, 1.71, 3.22][j], z * 1.7, 0.045, 0.045, 0.02);
  });
  [0.55, 1.71, 2.85].forEach(function (y) { obox('steelK', M, s * 0.02, y, 0, 0.12, 0.22, 0.12); });
  obox('woodS', M, s * (w - 0.5), 1.2, 0.1, 0.9, 0.12, 0.08);
}
function compound(group, plates) {
  var L = RAID_LIGHTS.lamps, k;
  quad('dirtY', V(-19.8, 0.012, -15.8), V(19.8, 0.012, -15.8), V(19.8, 0.012, 15.8), V(-19.8, 0.012, 15.8), V(0, -5, 0));
  /* the walls, the breach, the gate */
  adobeWall(-20, -16, 20, -16, 3.7, 31, true); adobeWall(-20, -16, -20, 16, 3.6, 33); adobeWall(20, -16, 20, 16, 3.6, 35, true);
  adobeWall(-20, 16, -3.3, 16, 3.6, 37); adobeWall(3.3, 16, 10.6, 16, 3.6, 39); adobeWall(14, 16, 20, 16, 3.6, 41);
  ruinWall(10.55, 16, 14.05, 16, [3.6, 2.9, 2.1, 1.5, 1.15, 1.3, 1.0, 1.7, 2.6, 3.1, 3.6]);      /* where the wall has come down: the low way in */
  adobeRubble(12.3, 17.4, 1.5, 51); adobeRubble(12.5, 14.9, 1.1, 53);
  [-2.9, 2.9].forEach(function (x, i) { box('adobe', V(x, 2.15, 16), 0.85, 4.3, 0.85, 0, 'adobeTop'); lampBulb(group, V(x, 4.5, 16.5), 0.07, L[3 + i], 0xffd9a0); lampHalo(group, V(x, 4.5, 16.5), 1.5, L[3 + i], 0xffb870); box('steelK', V(x, 4.42, 16.28), 0.1, 0.1, 0.46, 0); decal('poolO', V(x, 0.02, 17.6), 6, 5, 0); });
  gateLeaf(xf(-2.48, 0, 16, 0, 0, 0), 1); gateLeaf(xf(2.48, 0, 16, 0, -0.62, 0), -1);      /* one leaf of the gate stands open */
  /* the house, and what the warlord keeps round it: see part_villa.js */
  villa(group, plates); fortYard(group, plates); villaWear(); fortProps(group, plates);
  patch(-9.5, 0.9, 16.25, 0, 1, 2.2, 1.5); patch(6.4, 2.2, 16.25, 0, 1, 1.5, 1.1); patch(16.6, 1.1, 16.25, 0, 1, 1.9, 1.4); patch(-14.5, 2.9, 15.75, 0, -1, 1.6, 0.9); patch(19.75, 1.2, 6, -1, 0, 2.1, 1.4); patch(-19.75, 1.6, -9, 1, 0, 1.8, 1.3); patch(5, 1.3, -15.75, 0, 1, 2.3, 1.5);
  /* the towers */
  tower(17.5, 13.5, 61); tower(-17.5, -13.5, 65);
  /* the generator in its shed: the thing that keeps every light here on */
  slabB('concB', 11, 15, 0, 2.5, -6, -5.8); slabB('concB', 11, 11.2, 0, 2.5, -6, -2.6); slabB('concB', 14.8, 15, 0, 2.5, -6, -2.6); obox('corr', xf(13, 2.62, -4.2, 0.1, 0, 0), 0, 0, 0, 4.5, 0.05, 3.9);
  slabB('steelK', 11.9, 14.3, 0.06, 0.2, -5.42, -4.18); [-5.3, -4.3].forEach(function (z) { rod('steelK', V(11.75, 0.1, z), V(14.45, 0.1, z), 0.05, 6); });      /* the skid it was dragged in on */
  slabB('genY', 12.0, 13.5, 0.2, 1.22, -5.3, -4.3); obox('genY', xf(12.75, 1.22, -4.8, 0, 0, 0), 0, 0.05, 0, 1.4, 0.1, 0.84); [0.42, 0.62, 0.82, 1.02].forEach(function (y) { slabB('dark', 12.25, 13.25, y, y + 0.09, -4.305, -4.29); });
  slabB('steelK', 13.5, 14.15, 0.2, 0.95, -5.15, -4.45); [13.62, 13.8, 13.98].forEach(function (x) { slabB('steelG', x, x + 0.06, 0.95, 1.12, -5.1, -4.5); }); rod('steelK', V(14.15, 0.6, -4.8), V(14.25, 0.6, -4.8), 0.22, 10);      /* the engine, finned, with its flywheel */
  rod('rustS', V(12.2, 1.48, -4.8), V(13.2, 1.48, -4.8), 0.2, 10); slabB('steelK', 12.5, 12.56, 1.25, 1.35, -4.84, -4.76); slabB('steelK', 12.9, 12.96, 1.25, 1.35, -4.84, -4.76);
  slabB('steelK', 11.98, 12.0, 0.6, 1.1, -5.1, -4.5); slabB('nvLens', 11.965, 11.98, 0.96, 1.02, -4.72, -4.62); slabB('redE', 11.965, 11.98, 0.96, 1.02, -4.92, -4.86); slabB('dark', 11.965, 11.98, 0.7, 0.86, -5.0, -4.6);
  pipe('rustS', [V(13.85, 1.1, -4.9), V(13.85, 1.9, -4.9), V(13.7, 2.5, -5.0), V(13.7, 3.3, -5.0)], 0.055, 6); lampBulb(group, V(13, 2.3, -4.0), 0.05, L[8], 0xffe2b0); lampHalo(group, V(13, 2.3, -4.0), 1.0, L[8], 0xffc27a); pipe('wire', [V(13, 2.56, -4.0), V(13, 2.35, -4.0)], 0.006, 3);
  drum(15.7, -3.0, 'drumR'); drum(16.3, -3.6, 'drumR'); drum(15.6, -4.0, 'drumK'); jerry(11.5, -2.2, 0.15); jerry(11.95, -2.05, -0.3); jerry(12.5, -2.4, 1.3, true);
  slabB('steelK', 10.86, 11, 1.1, 1.7, -3.6, -3.2); slabB('redE', 10.84, 10.86, 1.5, 1.56, -3.44, -3.38); pipe('redC', [V(10.83, 1.3, -3.4), V(10.7, 1.52, -3.4)], 0.016, 5);      /* the main switch */
  pipe('woodS', [V(11.1, 0, -2.5), V(11.1, 4.4, -2.5)], 0.06, 6);
  [[V(6.05, 6.5, -8.5), 0.5], [V(17.5, 6.8, 12.4), 0.9], [V(2.9, 4.4, 15.6), 0.8]].forEach(function (c) { pipe('wire', sagPts(V(11.1, 4.35, -2.5), c[0], c[1], 14), 0.012, 3); }); pipe('wire', sagPts(V(-2.9, 4.4, 15.6), V(-8, 4.5, 8), 0.6, 14), 0.012, 3);      /* its cables, out to everything it feeds */
  pipe('wire', sagPts(V(-8, 4.5, 8), V(-17.5, 6.8, -12.4), 1.0, 14), 0.012, 3); pipe('wire', sagPts(V(-8, 4.5, 8), V(-11.4, 2.0, 5), 0.3, 8), 0.012, 3);
  /* the bunker: a concrete hump under the sand, a steel door, air pipes */
  slabB('concB', -15.2, -11.4, 0, 1.75, 3.2, 6.8); obox('concB', xf(-13.3, 1.75, 5, 0, 0, 0.12), 0, 0.1, 0, 4.0, 0.22, 3.9); blob('sandG', V(-13.6, 1.5, 5), 2.5, 0.55, 2.2, 71, 0.3);
  slabB('gateS', -11.4, -11.3, 0.05, 1.5, 4.45, 5.55); slabB('steelK', -11.3, -11.26, 0.7, 0.82, 5.3, 5.42); slabB('concB', -11.4, -10.9, 0, 1.62, 4.15, 4.4); slabB('concB', -11.4, -10.9, 0, 1.62, 5.6, 5.85); slabB('concB', -11.4, -10.85, 1.55, 1.75, 4.15, 5.85);
  lampBulb(group, V(-11.2, 1.92, 5), 0.05, L[11], 0xc8ffd8); lampHalo(group, V(-11.2, 1.92, 5), 0.9, L[11], 0x9effc0);
  [[-14.4, 3.9], [-12.6, 6.2]].forEach(function (p) { pipe('steelG', [V(p[0], 1.7, p[1]), V(p[0], 2.7, p[1])], 0.07, 6); turned('steelG', V(p[0], 2.7, p[1]), [[0.16, 0], [0.16, 0.04], [0, 0.16]], 8, 0); });
  sandbags([[-10.6, 3.6], [-9.9, 4.6], [-9.9, 5.5], [-10.6, 6.4]], 2, 75); ammoCrate(-10.3, 0, 7.6, 0.4, false, plates); ammoCrate(-10.2, 0.44, 7.55, 0.6, true, plates);
  /* the yard */
  pipe('woodS', [V(-8, 0, 8), V(-8, 4.6, 8)], 0.07, 6); pipe('steelK', [V(-8, 4.5, 8), V(-7.5, 4.5, 8)], 0.02, 5); turned('steelK', V(-7.5, 4.3, 8), [[0.06, 0.2], [0.3, 0], [0.32, 0]], 10, 0);
  lampBulb(group, V(-7.5, 4.28, 8), 0.06, L[12], 0xffd9a0); lampHalo(group, V(-7.5, 4.28, 8), 1.5, L[12], 0xffb870); lightCone(group, V(-7.5, 4.4, 8), 2.6, 4.4, 0xffc070, 0.16); decal('poolO', V(-7.5, 0.02, 8), 7, 7, 0);
  drum(6.5, 6.5, 'drumK', 0, true); fireOn(group, 6.5, 0, 6.5, L[9]); couch(8.6, 6.3, -Math.PI / 2, 7); crate(V(6.3, 0, 8.3), 0.45, 0.3); crate(V(5.0, 0, 5.4), 0.5, 0.8); bottle(8.2, 7.6, 0, 0.6); bottle(6.25, 8.25, 0.466);
  turned('rockT', V(-6, 0, 10.5), [[0.62, 0], [0.9, 0], [0.92, 0.7], [0.62, 0.74], [0.62, 0.1]], 12, 0); [-0.95, 0.95].forEach(function (o) { pipe('woodS', [V(-6 + o, 0, 10.5), V(-6 + o, 1.9, 10.5)], 0.05, 5); }); pipe('woodS', [V(-7.05, 1.85, 10.5), V(-4.95, 1.85, 10.5)], 0.045, 5); pipe('ropeT', [V(-6, 1.85, 10.5), V(-6, 1.0, 10.5)], 0.012, 4); turned('galv', V(-6, 0.78, 10.5), [[0.1, 0], [0.13, 0.22]], 8, 0);      /* the well */
  sandbags([[3.6, 13.6], [4.4, 12.6], [5.6, 12.2], [6.8, 12.6]], 3, 81); tireStack(16.6, -6.2, 3); drum(-18.6, -3, 'drumB'); drum(-18.7, -2.1, 'drumK'); drum(-18.4, -4, 'drumB');
  [0, 1].forEach(function (s) { pipe('woodS', [V(18.9 + s * 0.45, 0, 2.6), V(19.55 + s * 0.02, 3.5, 2.6 + s * 0.45)], 0.035, 5); }); crate(V(17.8, 0, 9.5), 0.6, 0.1); crate(V(-17.5, 0, 12.5), 0.6, 0.4); crate(V(-16.7, 0, 12.9), 0.5, 0.9);
  palm(-8.5, 12.4, 6.4, 91); palm(-3.6, 13.3, 5.2, 93); palm(11.5, -10.5, 7, 95); palm(16.6, 3.4, 5.6, 97);
}
function palm(x, z, h, seed) {
  var q = rand(seed), y0 = gh(x, z) - 0.1, lean = (q() - 0.5) * 2, la = q() * 6.28, pts = [], i;
  for (i = 0; i <= 6; i++) { var u = i / 6; pts.push(V(x + Math.cos(la) * lean * u * u, y0 + h * u, z + Math.sin(la) * lean * u * u)); }
  pipe('bark', pts, 0.16, 7); var top = pts[6]; blob('bark', V(top.x, top.y - 0.3, top.z), 0.3, 0.22, 0.3, seed, 0);
  for (i = 0; i < 12; i++) frond(top, i / 12 * 6.2832 + q() * 0.4, 2.7 + q() * 1.0, 0.45 + q() * 0.6);
}
function frond(c, ang, len, droop) {                     /* one arching leaf: a ribbon that rises a little, then hangs */
  var n = 6, dx = Math.cos(ang), dz = Math.sin(ang), prev = null, i;
  for (i = 0; i <= n; i++) {
    var u = i / n, r = len * u, y = c.y + 0.55 * Math.sin(u * 1.9) - droop * len * 0.45 * u * u, wd = 0.55, a = V(c.x + dx * r + dz * wd, y, c.z + dz * r - dx * wd), b = V(c.x + dx * r - dz * wd, y, c.z + dz * r + dx * wd);
    if (prev) quadUV('frond', prev.a, prev.b, b, a, 0, (i - 1) / n, 1, i / n);
    prev = { a: a, b: b };
  }
}
function bush(x, z, s) { var y = gh(x, z) - 0.04, a = hash2(x, z, 3) * 3.14, k; for (k = 0; k < 2; k++) { var ca = Math.cos(a + k * 1.57) * s * 0.6, sa = Math.sin(a + k * 1.57) * s * 0.6; quadUV('bush', V(x - ca, y, z - sa), V(x + ca, y, z + sa), V(x + ca, y + s, z + sa), V(x - ca, y + s, z - sa), 0, 0, 1, 1); } }
function outside(group, plates) {
  var q = rand(1301), k, i;
  var road = [[0, 16.4], [0, 24], [1.5, 34], [6, 46], [14, 60], [26, 78], [42, 100], [64, 128], [92, 156]], pts = [];      /* the track from the gate out into the dunes */
  for (i = 0; i < road.length - 1; i++) { var n = Math.ceil(Math.hypot(road[i + 1][0] - road[i][0], road[i + 1][1] - road[i][1]) / 3); for (k = 0; k < n; k++) pts.push([road[i][0] + (road[i + 1][0] - road[i][0]) * k / n, road[i][1] + (road[i + 1][1] - road[i][1]) * k / n]); }
  for (i = 0; i < pts.length - 1; i++) {
    var a = pts[i], b = pts[i + 1], dl = Math.hypot(b[0] - a[0], b[1] - a[1]), px = -(b[1] - a[1]) / dl * 1.9, pz = (b[0] - a[0]) / dl * 1.9;
    function P(p, s) { return V(p[0] + px * s, gh(p[0] + px * s, p[1] + pz * s) + 0.035, p[1] + pz * s); }
    quadUV('roadD', P(a, -1), P(a, 1), P(b, 1), P(b, -1), 0, i * 0.9, 1, (i + 1) * 0.9);
  }
  [[-23.4, 43.0, 1.3, 0.9, 1.0], [-21.3, 44.3, 0.9, 0.6, 0.8], [-25.6, 42.3, 0.8, 0.75, 0.7], [-22.4, 41.2, 0.5, 0.35, 0.5], [-19.6, 43.6, 0.6, 0.4, 0.5]].forEach(function (r, j) { blob('rockT', V(r[0], -0.12, r[1]), r[2], r[3], r[4], 1320 + j, j); });      /* rocks to hide behind, by where the helicopter lands */
  for (k = 0; k < 70; k++) { var ang = q() * 6.28, d = 30 + q() * 190, x = Math.cos(ang) * d, z = Math.sin(ang) * d + 6, s = 0.4 + q() * q() * 2.2; if (Math.abs(x + 14) < 12 && Math.abs(z - 38) < 9) continue; blob('rockT', V(x, gh(x, z) - s * 0.2, z), s * (0.8 + q() * 0.6), s * (0.4 + q() * 0.4), s * (0.7 + q() * 0.5), 1400 + k, q() * 3); }
  for (k = 0; k < 110; k++) { var a2 = q() * 6.28, d2 = 23 + q() * 150, x2 = Math.cos(a2) * d2, z2 = Math.sin(a2) * d2 + 6; if (Math.abs(x2) < 21.5 && Math.abs(z2) < 17.5) continue; bush(x2, z2, 0.5 + q() * 0.9); }
  palm(-27, 10, 6.5, 111); palm(-30.5, 13.5, 5.4, 113); palm(25, 20, 6.8, 115); palm(27.5, 23.4, 5.2, 117); palm(-29, 49, 6, 119); palm(-23.6, 12.6, 4.4, 121);
  ruinWall(-21.6, 30.4, -16.2, 29.4, [0.9, 1.7, 1.95, 1.6, 1.75, 1.05, 1.2, 0.6, 0.7, 0.25, 0.05]);
  adobeRubble(-15.6, 29.2, 1.1, 133); adobeRubble(-19.5, 31.1, 0.8, 135);                       /* what is left of an old wall, between the landing and the gate */
  drum(4.6, 22.5, 'drumR'); tire(5.4, 0, 23.2, 0.5); pipe('woodS', [V(-3.6, 0, 27), V(-3.6, 2.1, 27)], 0.05, 5); box('boards', V(-3.6, 1.8, 27.03), 0.9, 0.45, 0.04, 0.2);
  rod('rustS', V(-30.2, 0.55, -2.4), V(-28.6, 0.75, -1.6), 0.6, 10, 'dark'); blob('rockT', V(-30.6, -0.1, -0.9), 1.2, 0.9, 0.9, 141, 0.4); blob('rockT', V(-29.4, -0.1, -3.4), 1.0, 0.7, 0.9, 143, 1.2);      /* the tunnel's far end, hidden in the rocks */
}
function squads(group) {
  var toLZ = Math.atan2(-14 - 17.9, 38 - 14);
  /* your squad, already on the ground by the landing rocks */
  ape({ pos: V(-23.0, 0, 44.6), yaw: Math.atan2(13, -28), pose: 'walk', kit: KIT.a, strobe: true }); ape({ pos: V(-20.9, 0, 45.6), yaw: Math.atan2(15, -29), pose: 'ready', kit: KIT.c, strobe: true }); ape({ pos: V(-25.3, 0, 43.9), yaw: Math.atan2(40, -30), pose: 'aim', kit: KIT.b, strobe: true });
  /* two already at the wall: one going over, one waiting below */
  ape({ pos: V(8.8, 1.94, 16.62), yaw: Math.PI, pose: 'climb', kit: KIT.d, strobe: true, shadow: false }); ape({ pos: V(10.2, 0, 17.6), yaw: Math.PI - 0.5, pose: 'walk', kit: KIT.e, strobe: true });
  /* the ones holding the compound */
  ape({ pos: V(17.5, 5.26, 14.0), yaw: toLZ, pose: 'aim', kit: KIT.x, shadow: false }); ape({ pos: V(-17.5, 5.26, -13.8), yaw: -1.9, pose: 'ready', kit: KIT.y, shadow: false });
  ape({ pos: V(-1.8, 4.1, -2.95), yaw: 0.25, pose: 'aim', kit: KIT.y, shadow: false }); ape({ pos: V(8.35, 0.4, 6.3), yaw: -Math.PI / 2, pose: 'sit', kit: KIT.z, shadow: false }); ape({ pos: V(5.3, 0, 6.9), yaw: Math.PI / 2 + 0.2, pose: 'warm', kit: KIT.x }); ape({ pos: V(-1.3, 0, 12.6), yaw: 0.25, pose: 'ready', kit: KIT.x });
}

/* ---------------- the helicopter ---------------- */
function raidHeli(M) {
  var I = new T.Matrix4(), g = new T.Group(), U = ug();
  g.add(capture(M, function () {
    loft('heloM', I, [{ z: 1.7, w: 2.3, h: 1.75, y: 1.5, n: 5 }, { z: 2.5, w: 2.28, h: 1.72, y: 1.49, n: 4.5 }, { z: 3.3, w: 2.1, h: 1.5, y: 1.4, n: 3.5 }, { z: 3.95, w: 1.65, h: 1.05, y: 1.2, n: 3 }, { z: 4.35, w: 0.95, h: 0.55, y: 1.06, n: 2.5 }], 14,
      function (i, a) { return (i === 2 && a > 0.04 && a < 0.46) || (i === 1 && ((a > 0.03 && a < 0.17) || (a > 0.33 && a < 0.47))) ? 'heloG' : null; }, true);      /* the nose, with its glass */
    slabB('heloF', -1.15, 1.15, 0.62, 0.75, -1.9, 1.7); slabB('heloM', -1.1, 1.1, 0.42, 0.62, -1.85, 1.65); slabB('heloM', -1.15, 1.15, 2.2, 2.38, -1.9, 1.7); slabB('heloM', -1.15, 1.15, 0.75, 2.2, -1.98, -1.9);      /* cabin floor, belly, roof, back wall */
    [-1, 1].forEach(function (s) {
      slabB('heloM', s * 1.09, s * 1.15, 0.75, 2.2, 0.95, 1.7); slabB('heloG', s * 1.152, s * 1.16, 1.35, 1.85, 1.08, 1.56); slabB('heloM', s * 1.09, s * 1.15, 0.75, 2.2, -1.9, -1.5);
      slabB('heloM', s * 1.17, s * 1.21, 0.8, 2.15, -3.2, -1.55); slabB('heloG', s * 1.212, s * 1.218, 1.35, 1.85, -2.9, -1.9);                         /* the door, slid back */
      slabB('hazardS', s * 1.02, s * 1.15, 0.75, 0.765, -1.5, 0.95); pipe('steelK', [V(s * 1.05, 2.12, -1.4), V(s * 1.05, 2.12, 0.9)], 0.02, 5);
      slabB('heloM', s * 0.45, s * 1.1, 0.75, 2.2, 1.62, 1.7); slabB('gearK', s * 0.28, s * 0.78, 0.9, 1.95, 2.25, 2.35); put('helmO', U.sph, mx(I, s * 0.53, 2.02, 2.42, 0.15, 0.15, 0.16), true);      /* the wall behind each pilot, a seat, a helmet */
      rod('heloM', V(s * 0.52, 2.62, -1.9), V(s * 0.52, 2.62, 0.5), 0.36, 10, 'dark'); rod('dark', V(s * 0.75, 2.62, -1.7), V(s * 1.0, 2.72, -2.25), 0.16, 8);        /* an engine and its exhaust */
      pipe('heloM', [V(s * 1.12, 0.9, 1.25), V(s * 1.42, 0.3, 1.2)], 0.05, 6); put('rubberS', U.cyl, mx(I, s * 1.47, 0.27, 1.2, 0.27, 0.14, 0.27, 0, 0, Math.PI / 2), false);      /* a wheel */
    });
    slabB('nvLens', -0.5, 0.5, 1.45, 1.53, 3.2, 3.22); slabB('navG', -1.2, -1.16, 1.0, 1.06, 1.2, 1.3); slabB('navR', 1.16, 1.2, 1.0, 1.06, 1.2, 1.3); pipe('gunP', [V(0.3, 2.38, 1.2), V(0.3, 2.75, 1.05)], 0.012, 4); pipe('gunP', [V(0, 2.5, -6.2), V(0, 2.95, -6.4)], 0.012, 4); slabB('redE', -0.12, 0.12, 2.185, 2.2, -0.6, 0.2);                                                    /* the instruments' glow, the cabin's red light */
    slabB('clothC', -1.0, 1.0, 1.02, 1.08, -1.86, -1.42); slabB('clothC', -1.0, 1.0, 1.08, 1.9, -1.9, -1.86); [-0.98, 0, 0.98].forEach(function (x) { pipe('steelK', [V(x, 0.75, -1.44), V(x, 1.04, -1.44)], 0.018, 5); });
    loft('heloM', I, [{ z: -1.98, w: 2.3, h: 1.75, y: 1.5, n: 5 }, { z: -3.2, w: 1.75, h: 1.5, y: 1.62, n: 4 }, { z: -4.6, w: 0.95, h: 1.0, y: 1.9, n: 3 }, { z: -7.2, w: 0.5, h: 0.62, y: 2.2, n: 2.6 }, { z: -9.0, w: 0.32, h: 0.46, y: 2.45, n: 2.5 }], 12, null, true);      /* the tail */
    obox('heloM', xf(0, 2.5, -8.9, -0.5, 0, 0), 0, 1.0, 0, 0.14, 2.2, 0.95); slabB('heloM', -1.4, 1.4, 2.28, 2.35, -9.65, -8.9);
    slabB('heloM', -0.35, 0.35, 2.38, 2.95, -1.2, 0.7); rod('heloM', V(0, 2.95, 0), V(0, 3.4, 0), 0.1, 8); rod('heloM', V(0, 3.32, 0), V(0, 3.46, 0), 0.28, 10);
    pipe('heloM', [V(0, 1.5, -5.6), V(0, 0.24, -5.9)], 0.045, 5); put('rubberS', U.cyl, mx(I, 0, 0.2, -5.9, 0.2, 0.1, 0.2, 0, 0, Math.PI / 2), false);
  }));
  RD.riders = capture(M, function () {                      /* the squad riding in: one beside you in the door, two in the far door, one on the bench. They are gone from it once it is down */
    ape({ pos: V(-0.8, 0.75, -0.95), yaw: -Math.PI / 2, pose: 'sit', kit: KIT.a, shadow: false }); ape({ pos: V(0.8, 0.75, 0.3), yaw: Math.PI / 2, pose: 'sit', kit: KIT.b, shadow: false });
    ape({ pos: V(0.8, 0.75, -0.8), yaw: Math.PI / 2, pose: 'sit', kit: KIT.c, shadow: false }); ape({ pos: V(0.15, 1.08, -1.6), yaw: 0, pose: 'sit', kit: KIT.d, shadow: false });
  });
  g.add(RD.riders);
  var rm = new T.MeshBasicMaterial({ map: TEX.rotor4, color: 0x2a303a, transparent: true, depthWrite: false, side: T.DoubleSide });
  var disc = new T.Mesh(new T.CircleGeometry(6.6, 48), rm); disc.rotation.x = -Math.PI / 2; disc.position.set(0, 3.47, 0); g.add(disc); RD.spin.push({ m: disc, w: 27 });
  var tail = new T.Mesh(new T.CircleGeometry(1.15, 24), rm); tail.rotation.y = Math.PI / 2; tail.position.set(-0.24, 4.05, -9.8); g.add(tail); RD.spin.push({ m: tail, w: 43 });
  RD.beacon = new T.Sprite(new T.SpriteMaterial({ map: glowTex(), color: 0xd8ffe0, blending: T.AdditiveBlending, depthWrite: false, transparent: true })); RD.beacon.scale.set(1.6, 1.6, 1); RD.beacon.position.set(0, 4.7, -9.9); RD.beacon.visible = false; g.add(RD.beacon);
  return g;
}
var HPATH = [[0, 100, 50, -190], [5, 96, 40, -110], [9, 88, 30, -45], [12.5, 72, 21, 8], [15, 50, 15, 34], [17, 26, 10, 40], [19, 4, 5, 39], [21.5, -14, 0, 38, 1], [27, -14, 0, 38, 1], [29, -17, 2.6, 38], [32, -50, 15, 30], [36, -140, 38, 0], [40, -270, 64, -40]];
function heliPos(t, out) {                               /* where the helicopter is, t seconds into its run: in over the dunes, down outside the walls, away again */
  var K = HPATH, i = 0, c; while (i < K.length - 2 && t > K[i + 1][0]) i++;
  var a = K[i], b = K[i + 1], dt = b[0] - a[0], u = Math.min(1, Math.max(0, (t - a[0]) / dt)), u2 = u * u, u3 = u2 * u;
  function tan(j, c) { if (K[j][4]) return 0; var p = K[Math.max(0, j - 1)], n = K[Math.min(K.length - 1, j + 1)]; return (n[c] - p[c]) / (n[0] - p[0]); }
  for (c = 1; c <= 3; c++) out.setComponent(c - 1, (2 * u3 - 3 * u2 + 1) * a[c] + (u3 - 2 * u2 + u) * dt * tan(i, c) + (-2 * u3 + 3 * u2) * b[c] + (u3 - u2) * dt * tan(i + 1, c));
  out.y = Math.max(0, out.y); return out;
}
var hA = V(0, 0, 0), hB = V(0, 0, 0), hC = V(0, 0, 0), hD = V(0, 0, 0);
function flyHeli(dt) {
  var t = RD.t, H = RD.heli, L = RAID_LIGHTS.lamps[10];
  heliPos(t, H.position); heliPos(t - 0.25, hA); heliPos(t + 0.25, hB); heliPos(t - 0.75, hC); heliPos(t + 0.75, hD);
  var vx = (hB.x - hA.x) * 2, vz = (hB.z - hA.z) * 2, sp = Math.hypot(vx, vz), sp0 = Math.hypot(hA.x - hC.x, hA.z - hC.z) * 2, sp1 = Math.hypot(hD.x - hB.x, hD.z - hB.z) * 2, acc = sp1 - sp0;
  if (sp > 1.5) { var want = Math.atan2(vx, vz), dy = Math.atan2(Math.sin(want - RD.yaw), Math.cos(want - RD.yaw)), k = t < 0.3 ? 1 : Math.min(1, dt * 3); RD.roll += (Math.max(-0.35, Math.min(0.35, -dy * 1.6)) - RD.roll) * Math.min(1, dt * 2.5); RD.yaw += dy * k; } else RD.roll *= Math.max(0, 1 - dt * 3);
  RD.pitch += (Math.max(-0.2, Math.min(0.16, 0.0022 * sp + 0.022 * acc)) - RD.pitch) * Math.min(1, dt * 2.5);
  var wob = reduceMotion ? 0 : 1, air = Math.min(1, H.position.y / 1.5);
  H.rotation.set(RD.pitch * air + wob * air * 0.012 * Math.sin(t * 1.7), RD.yaw, RD.roll * air + wob * air * 0.015 * Math.sin(t * 1.3 + 1));
  if (!reduceMotion) H.position.y += air * 0.06 * Math.sin(t * 2.1);
  H.updateMatrixWorld(true); L.pos.set(0, 2.0, -0.2).applyMatrix4(H.matrixWorld);
  RD.spin.forEach(function (s) { s.m.rotation.z += s.w * dt; });
  RD.riders.visible = t < (view.spot === 'ride' ? 25.9 : 24.4);
  /* the sand it throws up when it is low */
  var gy = gh(H.position.x, H.position.z), low = Math.max(0, 1 - (H.position.y - gy) / 9) * (t > 21.5 && t < 27 ? 0.75 : 1);
  RD.dust.forEach(function (d, i) {
    var u = (d.ph + t * 0.45) % 1, a = d.a + t * 0.5, r = 3 + 11 * u, s = 3.5 + 6 * u;
    d.s.visible = low > 0.02; d.s.position.set(H.position.x + Math.cos(a) * r, gy + 0.5 + 2.2 * u, H.position.z + Math.sin(a) * r); d.s.scale.set(s, s * 0.7, 1); d.s.material.opacity = low * 0.5 * Math.min(1, u * 4) * (1 - u); d.s.material.rotation = d.a + t * 0.3;
  });
}

/* ---------------- sky, searchlights, the things that move ---------------- */
function raidSky() {
  var G = new T.Group(), g = new T.SphereGeometry(1500, 24, 12), p = g.attributes.position, c = [], i, q = rand(1501);
  for (i = 0; i < p.count; i++) { var a = Math.pow(Math.max(0, p.getY(i) / 1500), 0.55); c.push(0.05 + (0.006 - 0.05) * a, 0.07 + (0.012 - 0.07) * a, 0.115 + (0.036 - 0.115) * a); }
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
  var dome = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, depthWrite: false, fog: false })); dome.renderOrder = -10; dome.frustumCulled = false; G.add(dome);
  var sp = [], sc = [];
  for (i = 0; i < 900; i++) { var u = q() * 6.2832, y = 0.03 + q() * 0.97, r = Math.sqrt(1 - y * y), b = 0.25 + q() * q() * 0.75; sp.push(Math.cos(u) * r * 1400, y * 1400, Math.sin(u) * r * 1400); sc.push(b, b, b * (0.85 + q() * 0.3)); }
  var sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(sp, 3)); sg.setAttribute('color', new T.Float32BufferAttribute(sc, 3));
  var stars = new T.Points(sg, new T.PointsMaterial({ size: 1.7, sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false, fog: false })); stars.frustumCulled = false; stars.renderOrder = -9; G.add(stars);
  var md = RAID_LIGHTS.lamps[0].pos.clone().normalize();
  var moon = new T.Sprite(new T.SpriteMaterial({ map: TEX.moon, depthWrite: false, transparent: true, fog: false })); moon.position.copy(md).multiplyScalar(1300); moon.scale.set(75, 75, 1); moon.renderOrder = -8; G.add(moon);
  var halo = new T.Sprite(new T.SpriteMaterial({ map: glowTex(), color: 0x8fa8d8, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.5, fog: false })); halo.position.copy(md).multiplyScalar(1290); halo.scale.set(420, 420, 1); halo.renderOrder = -8; G.add(halo);
  var mp = [], n = 120;                                    /* far hills, darker than the sky behind them */
  for (i = 0; i < n; i++) { var a0 = i / n * 6.2832, a1 = (i + 1) / n * 6.2832, h0 = 40 + 55 * Math.abs(Math.sin(i * 0.37) * Math.sin(i * 0.11 + 1)) + 18 * hash2(i, 3, 1), h1 = 40 + 55 * Math.abs(Math.sin((i + 1) * 0.37) * Math.sin((i + 1) * 0.11 + 1)) + 18 * hash2((i + 1) % n, 3, 1), R = 1150; if (i === n - 1) h1 = 40 + 55 * Math.abs(Math.sin(0) * Math.sin(1)) + 18 * hash2(0, 3, 1); mp.push(Math.cos(a0) * R, -30, Math.sin(a0) * R, Math.cos(a1) * R, -30, Math.sin(a1) * R, Math.cos(a1) * R, h1, Math.sin(a1) * R, Math.cos(a0) * R, -30, Math.sin(a0) * R, Math.cos(a1) * R, h1, Math.sin(a1) * R, Math.cos(a0) * R, h0, Math.sin(a0) * R); }
  var mg = new T.BufferGeometry(); mg.setAttribute('position', new T.Float32BufferAttribute(mp, 3));
  var hills = new T.Mesh(mg, new T.MeshBasicMaterial({ color: 0x0a0e17, side: T.DoubleSide, fog: false, depthWrite: false })); hills.renderOrder = -7; hills.frustumCulled = false; G.add(hills);
  return G;
}
function buildTerrain(group, M) {
  var N = 150, S = 760, half = S / 2, pos = [], nrm = [], uv = [], i, j, n = V(0, 0, 0);
  function vtx(x, z) { var e = 1.2; n.set(gh(x - e, z) - gh(x + e, z), 2 * e, gh(x, z - e) - gh(x, z + e)).normalize(); pos.push(x, gh(x, z), z); nrm.push(n.x, n.y, n.z); uv.push(x, z); }
  for (j = 0; j < N; j++) for (i = 0; i < N; i++) { var x0 = -half + i * S / N, x1 = x0 + S / N, z0 = -half + j * S / N, z1 = z0 + S / N; vtx(x0, z0); vtx(x0, z1); vtx(x1, z1); vtx(x0, z0); vtx(x1, z1); vtx(x1, z0); }
  var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nrm, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  group.add(new T.Mesh(g, M.sandG));
}
function searchlight(group, M, i, sweep) {               /* the lamp on a tower: a drum that turns, a beam in the dusty air, and real light where it lands */
  var L = RAID_LIGHTS.lamps[i], head = capture(M, function () { rod('steelK', V(0, 0.22, 0), V(0, -0.3, 0), 0.24, 12, 'steelK'); rod('eyeW', V(0, -0.3, 0), V(0, -0.31, 0), 0.2, 12); pipe('steelK', [V(-0.3, 0, 0), V(0.3, 0, 0)], 0.03, 5); });
  head.position.copy(L.pos); group.add(head);
  var beam = new T.Group(); beam.position.copy(L.pos); group.add(beam); lightCone(beam, V(0, -0.3, 0), 0.2, 1, 0xdfe8ff, 0.5);
  var glow = new T.Sprite(new T.SpriteMaterial({ map: glowTex(), color: 0xe8f0ff, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.9 })); glow.position.copy(L.pos); glow.scale.set(2.2, 2.2, 1); glow.renderOrder = 3; group.add(glow);
  RD.beams.push({ i: i, head: head, beam: beam, sweep: sweep, to: V(0, 0, 0), dir: V(0, -1, 0) });
}
function fpHand(M, s, thumb, E, W, y, palm, curl, hs, k) {  /* a forearm and its gloved hand, each end placed outright */
  limb('furV', M, E, W, 0.062 * k, 0.05 * k, 7); y = y.clone().normalize(); var z = palm.clone().addScaledVector(y, -palm.dot(y)).normalize();
  limb('gloveV', M, W.clone().addScaledVector(W.clone().sub(E).normalize(), -0.1 * k), W, 0.056 * k, 0.054 * k, 7);      /* the glove's cuff, up the wrist */
  glove(M.clone().multiply(new T.Matrix4().makeBasis(y.clone().cross(z), y, z).setPosition(W).scale(V(hs, hs, hs))), thumb, 'gloveV', curl);
}
function raidCarry(on, quiet) { RD.carry = !!on; }
function raidHands(on) { RD.hands = !!on; RD.bare = !RD.hands || !!(SCENE.spots[view.spot] && SCENE.spots[view.spot].watch); var b = $('gunup'); if (b) b.setAttribute('aria-checked', String(RD.hands)); }
function raidNV(on) {                                     /* night-vision goggles */
  RD.nv = !!on; var u = RAID_LIGHTS.uni, k = RD.nv ? 2.6 : 1;
  u.uAmbS.value.copy(RD.sky0).multiplyScalar(k); u.uAmbG.value.copy(RD.gnd0).multiplyScalar(k);
  $('view').style.filter = RD.nv ? 'grayscale(1) brightness(1.5) contrast(1.2) sepia(1) hue-rotate(72deg) saturate(3.2)' : '';
  if (RD.nvo) RD.nvo.hidden = !RD.nv; if (RD.lasers) RD.lasers.visible = RD.nv; if (RD.laser) RD.laser.visible = RD.nv;
  var b = $('nv'); if (b) b.setAttribute('aria-checked', String(RD.nv));
  SCENE.sub = RD.nv ? 'Desert compound · goggles on' : 'Desert compound'; var el = document.querySelector('.sub'); if (el) el.textContent = SCENE.sub;
}
function raidUI() {
  var nav = document.querySelector('nav.picks'), row = document.createElement('div'); row.className = 'row'; row.id = 'g-mode';
  row.innerHTML = '<span>Kit</span><button class="opt" role="switch" aria-checked="false" id="nv">Goggles</button><button class="opt" role="switch" aria-checked="false" id="gunup">Stand-in hands</button>';
  if (nav) nav.insertBefore(row, nav.firstChild); row.addEventListener('click', function (e) { if (e.target.closest('#nv')) raidNV(!RD.nv); if (e.target.closest('#gunup')) raidHands(!RD.hands); });
  var cvs = $('view'), o = document.createElement('div'); o.hidden = true; o.setAttribute('aria-hidden', 'true');
  o.style.cssText = 'position:absolute;left:0;top:0;right:0;bottom:0;pointer-events:none;background:radial-gradient(ellipse 80% 60% at 50% 48%,rgba(0,0,0,0) 56%,rgba(0,0,0,.55) 80%,rgba(0,0,0,.96) 100%)'; cvs.parentNode.insertBefore(o, cvs.nextSibling); RD.nvo = o;
  var tg = document.createElement('p'); tg.hidden = true; tg.textContent = 'You are down \u00b7 watching your squadmate'; tg.style.cssText = 'position:absolute;left:0;right:0;top:22%;margin:0;text-align:center;font-size:15px;color:rgba(246,247,249,.78);pointer-events:none;text-shadow:0 1px 8px rgba(0,0,0,.8)'; cvs.parentNode.insertBefore(tg, cvs.nextSibling); RD.tag = tg;
  var f = document.createElement('div'); f.setAttribute('aria-hidden', 'true'); f.style.cssText = 'position:absolute;left:0;top:0;right:0;bottom:0;pointer-events:none;background:#000;opacity:0'; cvs.parentNode.insertBefore(f, cvs.nextSibling); RD.fade = f;
}
function raidBuild(world) {
  useLights(RAID_LIGHTS); var M = RD.M = streetMats(), plates = [], U = ug(), i;
  RD.sky0 = RAID_LIGHTS.uni.uAmbS.value.clone(); RD.gnd0 = RAID_LIGHTS.uni.uAmbG.value.clone();
  RD.gun = capture(M, buildGun);
  buildTerrain(world, M); compound(world, plates); outside(world, plates); squads(world);
  plates.forEach(function (p) { stick(world, p[0], p[1], p[2], p[3], p[4], p[5], p[6]); });
  finalize(world, streetMats);
  RD.heli = raidHeli(M); RD.heli.rotation.order = 'YXZ'; world.add(RD.heli);
  searchlight(world, M, 1, function (t, o) { o.set(2 + 17 * Math.sin(t * 0.33), 0, 28 + 10 * Math.sin(t * 0.21 + 1)); });
  searchlight(world, M, 2, function (t, o) { o.set(-27 + 9 * Math.sin(t * 0.27 + 2), 0, -3 + 15 * Math.sin(t * 0.19)); });
  for (i = 0; i < 16; i++) { var d = new T.Sprite(new T.SpriteMaterial({ map: TEX.smoke, color: 0x5f5544, depthWrite: false, transparent: true, opacity: 0 })); d.visible = false; world.add(d); RD.dust.push({ s: d, a: i / 16 * 6.2832 + (i % 3) * 0.3, ph: (i * 0.618) % 1 }); }
  for (i = 0; i < 5; i++) { var pf = new T.Sprite(new T.SpriteMaterial({ map: TEX.smoke, color: 0x15171b, depthWrite: false, transparent: true, opacity: 0 })); world.add(pf); RD.puffs.push({ s: pf, ph: i / 5 }); }      /* the generator's exhaust */
  RD.mast = new T.Sprite(new T.SpriteMaterial({ map: glowTex(), color: 0xff3a2a, blending: T.AdditiveBlending, depthWrite: false, transparent: true })); RD.mast.position.set(6.3, 15.1, -4.2); RD.mast.scale.set(1.3, 1.3, 1); world.add(RD.mast);
  RD.sky = raidSky(); scene.add(RD.sky);
  RD.strobeAt.forEach(function (p) { var s = new T.Sprite(new T.SpriteMaterial({ map: glowTex(), color: 0xd8ffe0, blending: T.AdditiveBlending, depthWrite: false, transparent: true })); s.position.copy(p); s.scale.set(0.45, 0.45, 1); s.visible = false; world.add(s); RD.strobes.push(s); });
  /* lasers only the goggles can see */
  var bg = new T.CylinderGeometry(0.012, 0.012, 1, 5, 1, true), bm = new T.MeshBasicMaterial({ color: 0xc8ffd6, blending: T.AdditiveBlending, transparent: true, opacity: 0.75, depthWrite: false });
  RD.lasers = new T.Group(); RD.lasers.visible = false; world.add(RD.lasers);
  [[V(-23.3, 1.25, 44.9), V(17.5, 6.3, 14.2)], [V(-20.7, 0.85, 46), V(-1.2, 1.2, 15.9)], [V(-25.1, 1.05, 44.3), V(-1.8, 5.0, -2.9)], [V(10.0, 1.5, 17.8), V(13, 3.2, 16.2)]].forEach(function (l) { var dd = l[1].clone().sub(l[0]), len = dd.length(), m = new T.Mesh(bg, bm); m.position.copy(l[0]).addScaledVector(dd, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), dd.normalize()); m.scale.set(1, len, 1); RD.lasers.add(m); });
  /* your own rifle and gloved hands, two ways: shouldered, and carried in one hand with the other free to climb */
  var I = new T.Matrix4(), Ma = new T.Matrix4().compose(V(0.16, -0.225, -0.48), VMQ, V(0.85, 0.85, 0.85));
  RD.vm = capture(M, function () {
    RD.gun.children.forEach(function (c) { put(M[c.userData.key + 'v'] ? c.userData.key + 'v' : c.userData.key, c.geometry, Ma, false); });
    fpHand(Ma, -1, -1, V(-0.2, -0.56, -0.6), V(-0.04, -0.2, -0.235), V(0, 0.3, 0.95), V(1, 0, 0), 1.35, 1.41, 1);
    fpHand(Ma, 1, 1, V(0.44, -0.5, 0.04), V(0.13, -0.045, 0.34), V(-1, 0.1, 0.1), V(0, 1, 0), 1.15, 1.41, 1);
  });
  var Mc = gunAt(I, V(0.165, -0.31, -0.55), V(-0.05, 0.9, -0.42), V(0.25, 0.42, 0.87), 0.85), inv = new T.Matrix4().copy(Mc).invert();
  RD.vm2 = capture(M, function () {
    RD.gun.children.forEach(function (c) { put(M[c.userData.key + 'v'] ? c.userData.key + 'v' : c.userData.key, c.geometry, Mc, false); });
    fpHand(Mc, -1, -1, V(0.3, -0.76, -0.3).applyMatrix4(inv), V(-0.04, -0.2, -0.235), V(0, 0.3, 0.95), V(1, 0, 0), 1.35, 1.41, 1);
    fpHand(I, 1, -1, V(-0.36, -0.78, -0.3), V(-0.15, -0.32, -0.62), V(0.12, 0.72, -0.68), V(0, -0.68, -0.72), 0.45, 1.2, 0.85);
  });
  RD.vm2.visible = false; scene.add(RD.vm); scene.add(RD.vm2);
  var lg = new T.Group(); lg.matrixAutoUpdate = false; lg.matrix.copy(Ma); RD.vm.add(lg);
  RD.laser = new T.Mesh(bg, bm); RD.laser.rotation.x = Math.PI / 2; RD.laser.scale.set(0.8, 60, 0.8); RD.laser.position.set(-0.014, 0.13, 0.56 + 30); RD.laser.visible = false; lg.add(RD.laser);
}
var VMQ = new T.Quaternion().setFromEuler(new T.Euler(-0.03, Math.PI + 0.07, -0.04, 'YXZ')), rT = V(0, 0, 0), rQ = new T.Quaternion(), rDown = V(0, -1, 0), SEAT = V(-0.84, 1.6, 0.25);
function rideSeat(t) {                                    /* where you are on the ride: in the door, then stepping off once it is down */
  var S = SCENE.spots.ride, u = Math.min(1, Math.max(0, (t - 25.6) / 1.2)); u = u * u * (3 - 2 * u);
  rT.copy(SEAT).applyMatrix4(RD.heli.matrixWorld); S.pos.copy(rT).lerp(RD.out, u); S.pos.y += Math.sin(u * Math.PI) * 0.5; return u;
}
function rideOff() {                                      /* how far round from the nose you look: at the compound, as far as the door's frame lets you */
  var H = RD.heli.position, a = Math.atan2(1 - H.x, 3 - H.z) - RD.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); if (a > 1) a -= 6.2832;
  return Math.max(-2.05, Math.min(-0.8, a));
}
function heliYaw(t) { heliPos(t - 0.25, hA); heliPos(t + 0.25, hB); return Math.atan2(hB.x - hA.x, hB.z - hA.z); }
function rideLook() { RD.off = rideOff(); view.yaw = RD.yaw + RD.off; view.pitch = -0.2; }
var goTo_ = goTo;
goTo = function (name) {                                  /* choosing the ride starts the helicopter's run from the top */
  if (RD.heli && SCENE.spots[name]) { raidCarry(name === 'wall', true); if (!RD.hands) RD.bare = true; else RD.bare = !!SCENE.spots[name].watch; }      /* at the wall you are about to climb: rifle up in one hand, the other free. Watching views show no rifle */
  if (name === 'ride' && RD.heli) { RD.t = 1; RD.yaw = heliYaw(1); RD.pitch = RD.roll = 0; flyHeli(0); rideSeat(RD.t); goTo_(name); rideLook(); return; }
  goTo_(name);
};
function raidAnimate(t) {                                  /* what moves by itself whoever is looking: searchlights, the generator's smoke, the mast's light */
  RD.beams.forEach(function (b) {
    var L = RAID_LIGHTS.lamps[b.i]; b.sweep(t + 20, b.to); b.dir.subVectors(b.to, L.pos); var len = b.dir.length(); b.dir.normalize();
    RAID_LIGHTS.uni.uLD.value[b.i].copy(b.dir); rQ.setFromUnitVectors(rDown, b.dir); b.head.quaternion.copy(rQ); b.beam.quaternion.copy(rQ); b.beam.scale.setScalar(len * 1.03);
  });
  RD.puffs.forEach(function (p) { var u2 = (p.ph + t * 0.28) % 1; p.s.position.set(13.7 + u2 * u2 * 0.9, 3.35 + u2 * 2.8, -5.0 + u2 * 0.6); p.s.scale.set(0.4 + u2 * 1.6, 0.4 + u2 * 1.6, 1); p.s.material.opacity = 0.5 * Math.min(1, u2 * 5) * (1 - u2); });
  RD.mast.visible = (t * 0.8) % 1 < 0.5;
  var blink = RD.nv && (t * 1.6) % 1 < 0.16; RD.strobes.forEach(function (s) { s.visible = blink; }); RD.beacon.visible = blink;
}
function raidFrame(dt) {
  if (!RD.ready) { RD.ready = true; try { raidUI(); raidNV(false); } catch (e) { problem('look test start', e); } }
  var ride = view.spot === 'ride', end = ride ? 33 : RD.T, t = (RD.t = (RD.t + dt) % end), yaw0 = RD.yaw;
  flyHeli(dt);
  if (ride) {                                               /* in the door on the way in; once it has landed you are out and on the sand, watching it leave */
    if (t < dt * 1.5) { RD.yaw = heliYaw(t); flyHeli(0); rideSeat(t); rideLook(); }      /* the run starts over: face the same way out of the door again */
    var u = rideSeat(t);
    if (u < 1) { var off = RD.off + (rideOff() - RD.off) * Math.min(1, dt * 2.5); view.yaw += Math.atan2(Math.sin(RD.yaw - yaw0), Math.cos(RD.yaw - yaw0)) + off - RD.off; RD.off = off; }
    if (u > 0 && u < 1) { var S = SCENE.spots.ride, want = Math.atan2(1 - S.pos.x, 16 - S.pos.z); view.yaw += Math.atan2(Math.sin(want - view.yaw), Math.cos(want - view.yaw)) * Math.min(1, dt * 4); view.pitch += (0.07 - view.pitch) * Math.min(1, dt * 4); }      /* stepping off, you turn to face the gate */
    if (RD.fade) RD.fade.style.opacity = String(Math.max(0, 1 - Math.min(t, end - t) / 0.7));
  } else if (RD.fade) RD.fade.style.opacity = '0';
  raidAnimate(t);
  updateCamera(); camera.near = 0.05; camera.far = 2600; camera.updateProjectionMatrix();
  RD.sky.position.set(camera.position.x, 0, camera.position.z);
  [RD.vm, RD.vm2].forEach(function (g, i) { g.visible = !RD.hideVM && !RD.bare && (i === 1) === !!RD.carry; g.position.set(0, reduceMotion ? 0 : Math.sin(t * 1.3) * 0.003, 0).applyMatrix4(camera.matrixWorld); g.quaternion.copy(camera.quaternion); });
  RD.laser.visible = RD.nv;
  if (RD.tag) RD.tag.hidden = view.spot !== 'spec';
}
SCENE = {
  what: 'night raid look test', sub: 'Desert compound', first: 'ride', sky: 0x05070c,
  spots: {
    ride: { pos: V(200, 40, 90), at: V(200, 40, 91) },                      /* in the helicopter's door: the place moves with it */
    lz: { pos: V(-36, 2.2, 58), at: V(-7.7, 5.0, 37.4), watch: true },                   /* with the squad at the landing rocks */
    wall: { pos: V(12.2, 1.1, 22.4), at: V(8.2, 2.5, 16.4) },                  /* under the wall, by the gate and the breach */
    yard: { pos: V(4.5, 1.1, 11.5), at: V(-3.2, 4.0, -4.2) },                    /* inside, between the fire and the house */
    tower: { pos: V(16.45, 6.38, 13.05), at: V(-2, 2.0, -3) },
    spec: { pos: V(12.5, 1.75, 20.9), at: V(9.3, 1.75, 16.6), watch: true }                 /* down and out: watching a squadmate from over their shoulder */                 /* up a watchtower, the way a guard sees it */
  },
  build: function (world, step) {
    step('borrowed textures', buildStreetTextures); step('kit textures', opsTextures); step('desert textures', raidTextures); step('villa textures', villaTextures); step('pack textures', packTextures);
    step('night raid', function () { raidBuild(world); });
    this.flicker = [RAID_LIGHTS.lamps[9]];
    useLights(ARENA_LIGHTS);
    return [];
  },
  frame: function (dt) { raidFrame(dt || 0.016); }
};
if (window.__manual) window.__ops = { setMode: function (t) { if (typeof t === 'number') RD.t = t; }, setNV: raidNV, OPS: { electric: [], glows: [], raidF: [], warF: [] }, RD: RD, renderer: renderer, scene: scene };
