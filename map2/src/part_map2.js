/* ================================================================== */
/* Map two, part one: the middle and the west and north. Three levels  */
/* underground: the main floor (y 0), the garage (y -5) and the        */
/* Keeper's shrine (y -10). Notes: /home/claude/map2/DESIGN.md         */
/* ================================================================== */
var M2Y = { main: 0, gar: -5, shr: -10 }, M2CH = 3.4, M2A = 12, M2B = 15.5;
var L2 = {};
['hall', 'ringN', 'ringS', 'ringW', 'ringE', 'cin', 'aud', 'sto', 'dig', 'srv', 'ctl', 'lift', 'off', 'offR', 'stA', 'stB', 'garW', 'garE', 'vault', 'shaft', 'shr'].forEach(function (k) { L2[k] = lightSet([0.2, 0.198, 0.19], [0.13, 0.126, 0.118]); });
L2.aud = lightSet([0.09, 0.08, 0.075], [0.055, 0.048, 0.044]); L2.dig = lightSet([0.17, 0.155, 0.13], [0.11, 0.097, 0.08]); L2.shr = lightSet([0.05, 0.034, 0.032], [0.03, 0.02, 0.019]);
L2.srv = lightSet([0.16, 0.18, 0.21], [0.1, 0.112, 0.13]);
var M2WARM = [1.0, 0.86, 0.68], M2COOL = [0.84, 0.92, 1.0], M2WHITE = [1.0, 0.97, 0.92];
function m2AllMats() { var m = extMats(), n = m2Mats(); Object.keys(n).forEach(function (k) { m[k] = n[k]; }); return m; }
function m2zone(set, fn) { LK = null; useLights(set); fn(); fillLights(); finalize(EX.world, m2AllMats); }

/* ---------------- small building pieces ---------------- */
function wallX(key, x0, x1, z, y0, y1, face, ops) { wallF(key, [x0, z], [x1, z], y0, y1, [(x0 + x1) / 2, z + face], (ops || []).map(function (o) { return { u: o.x - x0, w: o.w, h: o.h, y: o.y }; })); }
function wallZ(key, z0, z1, x, y0, y1, face, ops) { wallF(key, [x, z0], [x, z1], y0, y1, [x + face, (z0 + z1) / 2], (ops || []).map(function (o) { return { u: o.z - z0, w: o.w, h: o.h, y: o.y }; })); }
function m2Frame(cx, y, cz, nx, nz, w, h) {                  /* a steel frame round a doorway, standing proud of the wall on both sides */
  var ry = Math.atan2(nx, nz), rx = nz, rz = -nx, t = 0.13, d = 0.26;
  box('m2Frame', V(cx - rx * (w / 2 + t / 2), y + h / 2, cz - rz * (w / 2 + t / 2)), t, h, d, ry); box('m2Frame', V(cx + rx * (w / 2 + t / 2), y + h / 2, cz + rz * (w / 2 + t / 2)), t, h, d, ry);
  box('m2Frame', V(cx, y + h + t / 2, cz), w + 2 * t, t, d, ry);
}
function m2Sign(key, cx, cy, cz, nx, nz, w, h) { panel(key, cx + nx * 0.03, cy, cz + nz * 0.03, nx, nz, w, h); }
function m2Tube(x, y, z, alongX, len, col, k, reach) { return tubeLight(x, y, z, alongX, len, col || M2WHITE, k || 0.9, reach || 7); }
function m2PanelLight(x, y, z, col, k, reach) {              /* a square ceiling panel */
  box('m2Frame', V(x, y - 0.02, z), 0.7, 0.04, 0.7, 0); box('m2Tube', V(x, y - 0.045, z), 0.6, 0.02, 0.6, 0);
  addLight(V(x, y - 0.3, z), col || M2WHITE, k || 0.8, 0, 0, reach || 6.5, 'none');
}
function m2Hanging(x, y, z, drop, col, k, reach) {           /* an industrial lamp on a cable: a dark shade, a warm bulb */
  box('m2Black', V(x, y - drop / 2, z), 0.03, drop, 0.03, 0); cyl('m2Frame', V(x, y - drop - 0.28, z), 0.32, 0.28, 10); box('m2Warm', V(x, y - drop - 0.3, z), 0.24, 0.04, 0.24, 0);
  addLight(V(x, y - drop - 0.6, z), col || M2WARM, k || 0.95, 0, 0, reach || 7, 'none');
}
function m2Rect(key, x0, x1, z0, z1, y, holes) {             /* a floor with square holes cut out: [x0, x1, z0, z1] each */
  if (!holes || !holes.length) { flr(key, x0, x1, z0, z1, y); return; }
  var h = holes[0], rest = holes.slice(1);
  m2Rect(key, x0, x1, z0, h[2], y, rest.filter(function (q) { return q[2] < h[2]; })); m2Rect(key, x0, x1, h[3], z1, y, rest.filter(function (q) { return q[3] > h[3]; }));
  flr(key, x0, h[0], h[2], h[3], y); flr(key, h[1], x1, h[2], h[3], y);
}
function m2Crate(x, y, z, ry, big) { armyCrate(x, y, z, ry, big, false); }
function m2AO(x0, x1, z0, z1, y, top) { aoBox(x0, x1, z0, z1, y + (top ? -0.005 : 0.005), top ? 0.7 : 0.85, !!top); }
var M2SPAWNS = [];

/* ---------------- the idol hall ---------------- */
function m2Hall() {
  var R = 10, S = 32, H = 9, i;
  flr('m2Slab', -R, R, -R, R, 0);
  roundRoom({ R: R, y0: 0, y1: 4.2, seg: S, wall: 'm2Stone', ao: true, doors: [{ k: 0, h: 3.2 }, { k: 8, h: 3.2 }, { k: 16, h: 3.2 }, { k: 24, h: 3.2 }] });
  roundRoom({ R: R, y0: 4.2, y1: H, seg: S, wall: 'm2Conc', ceil: 'm2Conc' });
  [0, 8, 16, 24].forEach(function (k) { ringDoor(R, S, k, 3.2, M2A, 'm2Stone', 'm2Slab'); });
  /* the idol on a round stepped base, its eyes lit */
  cyl('m2Stone', V(0, 0, 0), 3.9, 0.32, 28); cyl('m2Stone', V(0, 0.32, 0), 3.2, 0.48, 28); shadowF(0, 0, 10.6, 10.6, 0, 0);
  var I = bigIdol(0, 0.8, 0, 7.2, 0); if (buckets.xStone) { buckets.m2IdolS = buckets.xStone; delete buckets.xStone; }
  [-1, 1].forEach(function (s) { bulb(s * I.eyeX, I.eyeY, I.eyeZ + 0.1, [1.0, 0.22, 0.14], 0.45, 1.6, 0xff3a22, 0.2); });
  /* eight stone pilasters between the doorways; a lamp on every other one */
  for (i = 0; i < 8; i++) {
    var b = (i + 0.5) / 8 * Math.PI * 2, cx = Math.cos(b), sz = Math.sin(b), ry = Math.atan2(-cx, -sz);
    box('m2Stone', V(cx * (R - 0.22), H / 2, sz * (R - 0.22)), 1.3, H, 0.44, ry); box('m2Stone', V(cx * (R - 0.32), 0.4, sz * (R - 0.32)), 1.7, 0.8, 0.64, ry);
    if (i % 2 === 0) { box('m2Black', V(cx * (R - 0.6), 3.3, sz * (R - 0.6)), 0.36, 0.52, 0.18, ry); box('m2Warm', V(cx * (R - 0.7), 3.3, sz * (R - 0.7)), 0.24, 0.38, 0.05, ry); addLight(V(cx * (R - 1.6), 3.4, sz * (R - 1.6)), M2WARM, 0.62, 0, 0, 7.5, 'none'); }
  }
  for (i = 0; i < S; i++) { var e = (i + 0.5) / S * Math.PI * 2, rr = R * Math.cos(Math.PI / S) - 0.12; box('m2Stone', V(Math.cos(e) * rr, 4.2, Math.sin(e) * rr), 2 * R * Math.sin(Math.PI / S) + 0.06, 0.42, 0.26, Math.atan2(-Math.cos(e), -Math.sin(e))); }
  /* four lamps on the step shine up at it */
  [0, 1, 2, 3].forEach(function (q) { var c = Math.cos(q * Math.PI / 2 + Math.PI / 4), s = Math.sin(q * Math.PI / 2 + Math.PI / 4); box('m2Black', V(c * 3.62, 0.42, s * 3.62), 0.36, 0.2, 0.36, 0); box('m2Warm', V(c * 3.62, 0.53, s * 3.62), 0.26, 0.03, 0.26, 0); addLight(V(c * 4.2, 1.5, s * 4.2), M2WARM, 0.78, 0, 0, 6.5, 'none'); });
  addLight(V(0, H - 1, 0), M2COOL, 0.55, 0, 0, 13, 'none'); addLight(V(0, 2.2, 0), M2COOL, 0.25, 0, 0, 9, 'none');
  /* which way is which, over each doorway */
  m2Sign('m2sDig', 0, 3.75, -R + 0.32, 0, 1, 2.6, 0.65); m2Sign('m2sOffices', 0, 3.75, R - 0.32, 0, -1, 2.6, 0.65);
  m2Sign('m2sCinema', -R + 0.32, 3.75, 0, 1, 0, 2.6, 0.65); m2Sign('m2sServers', R - 0.32, 3.75, 0, -1, 0, 2.6, 0.65);
  /* six crates at its feet, each on its own, none in a doorway's path: [degrees, metres out, big] */
  [[34, 5.6, 1], [72, 6.4, 0], [146, 5.8, 0], [208, 6.2, 1], [252, 5.5, 0], [318, 6.3, 0]].forEach(function (c, j) { var a = c[0] * D2R; m2Crate(Math.cos(a) * c[1], 0, Math.sin(a) * c[1], -a + Math.PI / 2 + (hash3x(j, 3) - 0.5) * 0.5, !!c[2]); });
}

/* ---------------- the corridor that runs all the way round it ---------------- */
function m2RingSide(side) {
  var a = M2A, b = M2B, H = M2CH, mid = (a + b) / 2;
  if (side === 'n' || side === 's') {
    var sg = side === 'n' ? -1 : 1, zi = sg * a, zo = sg * b, zm = sg * mid;
    flr('m2Slab', -b, b, Math.min(zi, zo), Math.max(zi, zo), 0); clg('m2Conc', -b, b, Math.min(zi, zo), Math.max(zi, zo), H);
    wallX('m2Paint', -a, a, zi, 0, H, sg, [{ x: 0, w: 3.9, h: 3.2 }]);
    wallX('m2Paint', -b, b, zo, 0, H, -sg, side === 'n' ? [{ x: 0, w: 4.2, h: 3.2 }] : [{ x: 0, w: 4.0, h: 3.2 }]);
    wallZ('m2Paint', Math.min(zi, zo), Math.max(zi, zo), -b, 0, H, 1, [{ z: sg * 13.75, w: 2.6, h: 2.8 }]); wallZ('m2Paint', Math.min(zi, zo), Math.max(zi, zo), b, 0, H, -1, [{ z: sg * 13.75, w: 2.6, h: 2.8 }]);
    m2Frame(-b, 0, sg * 13.75, 1, 0, 2.6, 2.8); m2Frame(b, 0, sg * 13.75, -1, 0, 2.6, 2.8);
    [-12, -4, 4, 12].forEach(function (x) { m2Tube(x, H, zm, true, 1.5, M2WHITE, 0.8, 7.5); });
    aoStrip(-b, zo, b, zo, 0, -sg, 0.005, 0.8); aoStrip(-a, zi, a, zi, 0, sg, 0.005, 0.8);
  } else {
    var sx = side === 'w' ? -1 : 1, xi = sx * a, xo = sx * b, xm = sx * mid;
    flr('m2Slab', Math.min(xi, xo), Math.max(xi, xo), -a, a, 0); clg('m2Conc', Math.min(xi, xo), Math.max(xi, xo), -a, a, H);
    wallZ('m2Paint', -a, a, xi, 0, H, sx, [{ z: 0, w: 3.9, h: 3.2 }]);
    wallZ('m2Paint', -a, a, xo, 0, H, -sx, side === 'w' ? [{ z: 0, w: 3.2, h: 3.0 }] : [{ z: -5, w: 2.4, h: 2.8 }, { z: 5, w: 2.4, h: 2.8 }]);
    if (side === 'w') m2Frame(xo, 0, 0, 1, 0, 3.2, 3.0); else { m2Frame(xo, 0, -5, -1, 0, 2.4, 2.8); m2Frame(xo, 0, 5, -1, 0, 2.4, 2.8); }
    [-8, 0, 8].forEach(function (z) { m2Tube(xm, H, z, false, 1.5, M2WHITE, 0.8, 7.5); });
    aoStrip(xo, -a, xo, a, -sx, 0, 0.005, 0.8); aoStrip(xi, -a, xi, a, sx, 0, 0.005, 0.8);
  }
}

/* ---------------- the cinema: lobby and auditorium ---------------- */
function m2Lobby() {
  var x0 = -27, x1 = M2B, z0 = -7, z1 = 7, H = 4.6, i;
  roomBare({ x0: x0, x1: -M2B, z0: z0, z1: z1, y0: 0, y1: H, floor: 'm2Carpet', ceil: 'm2Ceil', wall: 'm2Block', e: [{ z: 0, w: 3.2, h: 3.0 }], w: [{ z: -5, w: 2.2, h: 2.6 }, { z: 5, w: 2.2, h: 2.6 }] });
  m2AO(x0, -M2B, z0, z1, 0); m2AO(x0, -M2B, z0, z1, H, true);
  /* a dark band round the room at hand height, and a skirting */
  [[x0, z0, -M2B, z0, 0, 1], [x0, z1, -M2B, z1, 0, -1]].forEach(function (w) { box('m2Red', V((w[0] + w[2]) / 2, 1.2, w[1] + w[5] * 0.03), Math.abs(w[2] - w[0]), 0.12, 0.06, 0); box('m2Black', V((w[0] + w[2]) / 2, 0.06, w[1] + w[5] * 0.02), Math.abs(w[2] - w[0]), 0.12, 0.04, 0); });
  /* the snack counter along the north wall, the ticket booth by the door, posters opposite */
  box('m2Red', V(-21, 0.55, z0 + 0.55), 6.0, 1.1, 1.0, 0); box('m2Black', V(-21, 1.13, z0 + 0.5), 6.2, 0.06, 1.2, 0); box('m2Frame', V(-21, 2.6, z0 + 0.06), 6.4, 1.1, 0.1, 0);
  box('m2Steel', V(-19.2, 1.55, z0 + 0.45), 0.7, 0.8, 0.6, 0); box('m2Warm', V(-19.2, 1.6, z0 + 0.76), 0.56, 0.6, 0.02, 0);                                        /* a popcorn machine */
  m2Sign('m2sMarquee', x0 + 0.04, 3.55, 0, 1, 0, 6.0, 1.5);
  box('m2Frame', V(-18.4, 1.25, z1 - 1.1), 1.8, 2.5, 0.12, 0); box('m2Frame', V(-17.6, 1.25, z1 - 0.55), 0.12, 2.5, 1.1, 0); box('m2Red', V(-18.4, 0.5, z1 - 1.6), 1.8, 1.0, 0.8, 0); box('m2Black', V(-18.4, 1.02, z1 - 1.6), 1.9, 0.05, 0.9, 0);
  ['xPoster1', 'xPoster2', 'xPoster3', 'xPoster4'].forEach(function (k, j) { var x = -25.2 + j * 2.3; box('m2Black', V(x, 2.15, z1 - 0.04), 1.5, 2.1, 0.06, 0); panel(k, x, 2.15, z1 - 0.08, 0, -1, 1.3, 1.9); });
  xprop('bench', -22.5, 0, 1.6, 0, 1); xprop('bench', -22.5, 0, -1.6, Math.PI, 1);
  for (i = 0; i < 3; i++) { m2PanelLight(-25 + i * 4, H, -3, M2WARM, 0.75, 6.5); m2PanelLight(-25 + i * 4, H, 3, M2WARM, 0.75, 6.5); }
  addLight(V(-19.2, 1.7, z0 + 1.4), [1.0, 0.75, 0.4], 0.5, 0, 0, 3.0, 'none');
  m2Crate(-25.6, 0, -1.5, 0.15, false);
  M2SPAWNS.push({ p: V(-21.5, 0, 2.5), yaw: -Math.PI / 2 });
}
function m2Auditorium() {
  var x0 = -41, x1 = -27, z0 = -10, z1 = 10, H = 6, yb = -2.1, i, j, k;
  /* the top platform, six tiers down toward the screen, and the floor in front of it */
  box('m2Carpet', V(-28.5, (0 + yb - 0.4) / 2, 0), 3, -(yb - 0.4), 20, 0);
  for (i = 1; i <= 6; i++) { var top = -0.35 * i, xc = -30 - 1.5 * (i - 0.5); box('m2Carpet', V(xc, (top + yb - 0.4) / 2, 0), 1.5, top - (yb - 0.4), 20, 0); flr('xPaintY', xc - 0.75, xc - 0.69, -7.5, 7.5, top + 0.006); }
  flr('m2Wood', x0, -39, z0, z1, yb);
  wallZ('m2ConcD', z0, z1, x1, 0, H, -1, [{ z: -5, w: 2.2, h: 2.6 }, { z: 5, w: 2.2, h: 2.6 }]);
  wallX('m2ConcD', x0, x1, z0, yb, H, 1, [{ x: -28.5, w: 2.2, h: 2.4, y: -yb }]); wallX('m2ConcD', x0, x1, z1, yb, H, -1);
  wallZ('m2ConcD', z0, z1, x0, yb, H, 1); clg('m2Black', x0, x1, z0, z1, H);
  m2Frame(x1, 0, -5, -1, 0, 2.2, 2.6); m2Frame(x1, 0, 5, -1, 0, 2.2, 2.6); m2Frame(-28.5, 0, z0, 0, 1, 2.2, 2.4);
  /* the screen, its frame and the curtains either side */
  box('m2Black', V(x0 + 0.06, 2.6, 0), 0.12, 6.0, 13.4, 0); panel('m2Screen', x0 + 0.13, 2.6, 0, 1, 0, 12.4, 5.2);
  [-1, 1].forEach(function (s) { quadUV('m2Curtain', V(x0 + 0.25, yb, s * 6.6), V(x0 + 0.25, yb, s * 9.9), V(x0 + 0.25, H, s * 9.9), V(x0 + 0.25, H, s * 6.6), 0, 0, 3.3, H - yb); });
  /* fabric panels down the side walls */
  for (j = 0; j < 4; j++) [-1, 1].forEach(function (s) { box('m2Red', V(-38.5 + j * 3, 2.5, s * (z1 - 0.08)), 2.2, 3.4, 0.08, 0); });
  /* a row of seats on every tier, aisles at both sides; red cushions and backs on dark frames */
  for (i = 1; i <= 6; i++) {
    var ty = -0.35 * i, sx = -30 - 1.5 * (i - 1) - 0.55;
    for (k = 0; k < 25; k++) { var z = -7.2 + k * 0.6; box('m2Black', V(sx, ty + 0.2, z), 0.42, 0.4, 0.06, 0); box('m2Red', V(sx, ty + 0.44, z), 0.46, 0.1, 0.5, 0); box('m2Red', V(sx + 0.24, ty + 0.78, z), 0.08, 0.62, 0.5, 0); }
  }
  /* low lights: step lights in the aisles, the screen's glow, two wall lamps at the back, the exit sign */
  for (i = 1; i <= 6; i++) [-8.75, 8.75].forEach(function (z) { box('m2Warm', V(-30 - 1.5 * (i - 1) - 0.1, -0.35 * i + 0.06, z), 0.05, 0.05, 0.25, 0); });
  addLight(V(-36, 2.5, 0), [0.62, 0.7, 0.95], 0.55, 0, 0, 12, 'none');
  addLight(V(-28.5, 3.2, -8.6), M2WARM, 0.6, 0, 0, 6, 'none'); addLight(V(-28.5, 3.2, 8.6), M2WARM, 0.6, 0, 0, 6, 'none');
  [-1, 1].forEach(function (s) { box('m2Black', V(-27.15, 3.2, s * 8.6), 0.12, 0.45, 0.32, 0); box('m2Warm', V(-27.22, 3.2, s * 8.6), 0.03, 0.32, 0.22, 0); });
  box('m2Lime', V(-28.5, 2.75, z0 + 0.05), 0.8, 0.22, 0.04, 0);
  addLight(V(-34, -0.6, -8.75), M2WARM, 0.25, 0, 0, 4, 'none'); addLight(V(-34, -0.6, 8.75), M2WARM, 0.25, 0, 0, 4, 'none');
  m2Crate(-40, yb, -8.4, 0.3, true);
  M2SPAWNS.push({ p: V(-28.6, 0, 7.5), yaw: Math.PI / 2 });
}

/* ---------------- the storage room off the north-west corner ---------------- */
function m2Storage() {
  var x0 = -31, x1 = -19, z0 = -26, z1 = -10, H = 5.2, i, j, k;
  doorX('m2Paint', x1, -M2B, -13.75, 2.6, 0, 2.8, 'm2Slab');
  roomBare({ x0: x0, x1: x1, z0: z0, z1: z1, y0: 0, y1: H, floor: 'm2Slab', ceil: 'm2ConcD', wall: 'm2ConcD', e: [{ z: -13.75, w: 2.6, h: 2.8 }], s: [{ x: -28.5, w: 2.2, h: 2.4 }] });
  m2AO(x0, x1, z0, z1, 0); m2Frame(x1, 0, -13.75, -1, 0, 2.6, 2.8); m2Frame(-28.5, 0, z1, 0, -1, 2.2, 2.4);
  /* two runs of pallet racking, neatly stacked with boxes */
  [-27.6, -22.6].forEach(function (xc) {
    for (j = 0; j < 4; j++) [-1, 1].forEach(function (s) { box('m2Yellow', V(xc + s * 0.55, 1.8, -23.6 + j * 2.6), 0.08, 3.6, 0.08, 0); });
    [0.15, 1.35, 2.55].forEach(function (y) { box('m2Frame', V(xc, y, -19.7), 1.2, 0.08, 7.9, 0); box('m2Yellow', V(xc + 0.56, y + 0.07, -19.7), 0.06, 0.12, 7.9, 0); box('m2Yellow', V(xc - 0.56, y + 0.07, -19.7), 0.06, 0.12, 7.9, 0); });
    for (j = 0; j < 3; j++) for (k = 0; k < 3; k++) if ((j + k + (xc > -25 ? 1 : 0)) % 4 !== 3) { var bh = 0.55 + ((j * 7 + k * 3) % 3) * 0.12; box('m2Card', V(xc, [0.19, 1.39, 2.59][j] + bh / 2, -22.6 + k * 2.9), 0.95, bh, 1.0, 0); }
  });
  for (i = 0; i < 2; i++) m2Hanging(-25, H, -21.5 + i * 7, 0.9, M2WARM, 0.95, 8);
  m2Hanging(-21, H, -12.2, 0.8, M2WARM, 0.7, 6);
  m2Crate(-29.6, 0, -11.6, 0.0, false); m2Crate(-20.2, 0, -24.6, Math.PI / 2, true);
  M2SPAWNS.push({ p: V(-25, 0, -12), yaw: 0 });
}

/* ---------------- the dig: a cavern broken into from the north corridor ---------------- */
var M2DIG = [[2.1, -18.5], [6, -19.2], [10, -20.6], [12.6, -23.6], [13.1, -28], [12.2, -32.6], [9.6, -36.6], [5, -39.2], [0, -40], [-5, -39.2], [-9.6, -36.6], [-12.3, -32.2], [-13.1, -27.6], [-12.6, -23], [-10, -20.4], [-6, -19.1], [-2.1, -18.5]];
function m2Dig() {
  var c = [0, -29], top = [], n = M2DIG.length, i;
  doorZ('m2Rock', -18.5, -M2B, 0, 4.2, 0, 3.2, 'm2Dirt');
  for (i = 0; i < n; i++) top.push(5.6 + hash3x(i, 4) * 1.6);
  for (i = 0; i < n - 1; i++) {
    var a = M2DIG[i], b = M2DIG[i + 1];
    tri('m2Dirt', V(c[0], 0, c[1]), V(a[0], 0, a[1]), V(b[0], 0, b[1]), V(c[0], -1, c[1]));
    tri('m2Rock', V(c[0], 8.6, c[1]), V(b[0], top[i + 1], b[1]), V(a[0], top[i], a[1]), V(c[0], 9.6, c[1]));
    wallF('m2Rock', a, b, 0, Math.min(top[i], top[i + 1]), c); var hi = top[i] > top[i + 1] ? a : b, lo = top[i] > top[i + 1] ? b : a;
    var ox = (a[0] + b[0]) - c[0], oz = (a[1] + b[1]) - c[1];
    tri('m2Rock', V(lo[0], Math.min(top[i], top[i + 1]), lo[1]), V(hi[0], Math.min(top[i], top[i + 1]), hi[1]), V(hi[0], Math.max(top[i], top[i + 1]), hi[1]), V(ox, 3, oz));
  }
  var a0 = M2DIG[n - 1], b0 = M2DIG[0]; tri('m2Dirt', V(c[0], 0, c[1]), V(a0[0], 0, a0[1]), V(b0[0], 0, b0[1]), V(c[0], -1, c[1]));
  tri('m2Rock', V(c[0], 8.6, c[1]), V(b0[0], top[0], b0[1]), V(a0[0], top[n - 1], a0[1]), V(c[0], 9.6, c[1]));
  wallF('m2Rock', a0, b0, 3.2, Math.min(top[0], top[n - 1]), c);                                    /* rock over the breach */
  /* where the idol came out of the ground: a roped-off square, an empty stone plinth, the marks it left */
  box('m2Stone', V(0, 0.35, -30.5), 2.0, 0.7, 1.4, 0.08); box('m2Stone', V(0, 0.78, -30.5), 1.5, 0.16, 1.0, 0.08); decalF('xShade', 0, -30.5, 5.5, 4.5, 0.08, 0.01);
  [[-2.6, -33], [2.6, -33], [2.6, -28], [-2.6, -28]].forEach(function (p, j, arr) { box('m2Frame', V(p[0], 0.55, p[1]), 0.08, 1.1, 0.08, 0); var q = arr[(j + 1) % 4]; rod('m2Yellow', V(p[0], 0.95, p[1]), V(q[0], 0.95, q[1]), 0.015, 4); });
  /* scaffolding up the east wall: two decks you can climb onto */
  for (i = 0; i < 4; i++) { var sz = -22.5 - i * 3; [9.0, 10.4].forEach(function (x) { box('m2Steel', V(x, 2.5, sz), 0.08, 5.0, 0.08, 0); }); }
  [2.3, 4.5].forEach(function (y) { box('m2Wood', V(9.7, y, -27), 1.5, 0.1, 9.4, 0); box('m2Steel', V(9.0, y + 0.95, -27), 0.05, 0.05, 9.4, 0); });
  for (i = 0; i < 8; i++) box('m2Steel', V(10.4, 0.4 + i * 0.55, -22.0), 0.06, 0.06, 0.5, 0);
  /* mine cart rails from the breach to the plinth, a cart left on them */
  for (i = 0; i < 18; i++) box('m2Wood', V(0, 0.04, -19.2 - i * 0.6), 1.3, 0.08, 0.22, 0);
  [-0.45, 0.45].forEach(function (x) { box('m2Steel', V(x, 0.12, -24.3), 0.07, 0.08, 10.6, 0); });
  box('m2Steel', V(0, 0.55, -23.2), 1.1, 0.7, 1.4, 0); box('m2Dark', V(0, 0.92, -23.2), 0.95, 0.06, 1.25, 0);
  /* work lights on tripods, and a string of bulbs along the west wall */
  [[-6.5, -24.5], [6.6, -33.5], [-7.2, -35]].forEach(function (p) {
    [0, 2.1, 4.2].forEach(function (a) { box('m2Black', V(p[0] + Math.cos(a) * 0.3, 0.85, p[1] + Math.sin(a) * 0.3), 0.04, 1.7, 0.04, a); });
    box('m2Black', V(p[0], 1.85, p[1]), 0.5, 0.36, 0.22, 0); box('m2Warm', V(p[0], 1.85, p[1] + 0.12), 0.4, 0.28, 0.02, 0); addLight(V(p[0], 2.2, p[1] + 0.6), [1.0, 0.86, 0.62], 1.25, 0, 0, 10, 'none');
  });
  [[-12, -24], [-12.4, -29], [-11.2, -34]].forEach(function (p) { bulb(p[0] + 0.4, 3.9, p[1], M2WARM, 0.45, 4.5, 0xffd8a0, 0.06); });
  /* the lift out, set in a concrete block in the north end */
  block('m2Conc', -2.2, 2.2, -40.6, -38.4, 0, 4.4); clg('m2Conc', -2.2, 2.2, -40.6, -38.4, 4.4);
  elevator(0, -38.4, 0, 1, 0);
  m2Crate(-9.8, 0, -27, 1.2, true); m2Crate(5.5, 0, -37.2, 0.4, false); m2Crate(9.7, 4.55, -29.4, Math.PI / 2, false);
  M2SPAWNS.push({ p: V(-8.5, 0, -31), yaw: Math.PI * 0.75 }); M2SPAWNS.push({ p: V(7.5, 0, -21.5), yaw: -Math.PI * 0.6 });
}
