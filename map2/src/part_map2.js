/* ================================================================== */
/* Map two, part one: the middle and the west and north. Three levels  */
/* underground: the main floor (y 0), the garage (y -5) and the        */
/* Keeper's shrine (y -10). Notes: /home/claude/map2/DESIGN.md         */
/* ================================================================== */
var M2Y = { main: 0, gar: -5, shr: -10 }, M2CH = 3.4, M2A = 12, M2B = 15.5;
/* Pass two: the whole map is built in the numbers below, then drawn at M2S of them. The ape's eyes sit about 0.55 m up, so at full size every */
/* door and ceiling was twice as tall for it as Underpoint's are (doors 2.5-3 times its eye height there). Loot crates stay their real size.  */
var M2S = 1.0;                                                 /* Dec 6 playtest: at 0.55 the ape felt like a giant; the camp's sizes felt right, and this is them */
var L2 = {};
/* The dark between the lamps is a cool grey-blue, the lamps warm: that is most of Underpoint's mood. */
['hall', 'ringN', 'ringS', 'ringW', 'ringE', 'cin', 'aud', 'sto', 'dig', 'srv', 'ctl', 'lift', 'off', 'offR', 'stA', 'stB', 'garW', 'garE', 'vault', 'shaft', 'shr'].forEach(function (k) { L2[k] = lightSet([0.085, 0.092, 0.105], [0.05, 0.054, 0.062]); });
['cin', 'ctl', 'off', 'offR', 'lift'].forEach(function (k) { L2[k] = lightSet([0.1, 0.1, 0.104], [0.06, 0.059, 0.06]); });
L2.aud = lightSet([0.06, 0.055, 0.056], [0.034, 0.031, 0.031]); L2.dig = lightSet([0.078, 0.071, 0.06], [0.047, 0.043, 0.036]); L2.shr = lightSet([0.05, 0.034, 0.032], [0.03, 0.02, 0.019]);
L2.srv = lightSet([0.085, 0.1, 0.12], [0.05, 0.06, 0.072]); L2.garW = lightSet([0.1, 0.105, 0.116], [0.06, 0.063, 0.07]); L2.garE = lightSet([0.1, 0.105, 0.116], [0.06, 0.063, 0.07]); L2.hall = lightSet([0.075, 0.077, 0.085], [0.046, 0.047, 0.052]);
var M2WARM = [1.0, 0.86, 0.68], M2COOL = [0.84, 0.92, 1.0], M2WHITE = [1.0, 0.97, 0.92], M2LAMP = [1.0, 0.8, 0.55];
function m2AllMats() { var m = extMats(), n = m2Mats(); Object.keys(n).forEach(function (k) { m[k] = n[k]; }); return m; }
var M2ZONE = null;                                          /* the light set of the room being built (crates remember it, to be built with their room's lamps) */
function m2zone(set, fn) {
  LK = null; useLights(set); M2ZONE = set; var n0 = EX.world.children.length;
  fn(); fillLights();
  for (var i = n0; i < EX.world.children.length; i++) { var o = EX.world.children[i]; o.position.multiplyScalar(M2S); o.scale.multiplyScalar(M2S); }      /* bulbs and their glows are meshes of their own */
  m2ScaleZone(); finalize(EX.world, m2AllMats);
  var z = M2ZONES.length, box = new THREE.Box3(), any = false;                    /* everything this room drew: the headset only draws the rooms you could see from where you are */
  for (i = n0; i < EX.world.children.length; i++) { var c = EX.world.children[i]; c.userData.zone = z; c.updateMatrixWorld(true); var b = new THREE.Box3().setFromObject(c); if (!b.isEmpty() && b.max.y > -60) { box.union(b); any = true; } }
  M2ZONES.push({ box: any ? box : null, objs: EX.world.children.slice(n0).filter(function (c) { return c.userData.key !== 'm2IdolS'; }) });      /* the idols are never hidden */
}
var M2ZONES = [], M2VIS = { at: -2, on: true };
function m2ZoneAt(p) {                                        /* the smallest room whose box holds p */
  var best = -1, bv = 1e18;
  for (var i = 0; i < M2ZONES.length; i++) { var b = M2ZONES[i].box; if (!b || p.x < b.min.x - 0.3 || p.x > b.max.x + 0.3 || p.y < b.min.y - 0.3 || p.y > b.max.y + 0.3 || p.z < b.min.z - 0.3 || p.z > b.max.z + 0.3) continue;
    var v = (b.max.x - b.min.x) * (b.max.y - b.min.y) * (b.max.z - b.min.z); if (v < bv) { bv = v; best = i; } }
  return best;
}
function m2Cull(p) {                                          /* draw the room you're in and the rooms you could see from it; somewhere unknown, draw everything */
  if (typeof M2PVS === 'undefined' || !M2VIS.on || M2PVS.length !== M2ZONES.length) return;      /* the table is for these rooms exactly: if they changed, draw everything */
  var z = m2ZoneAt(p); if (z === M2VIS.at) return; M2VIS.at = z;
  var see = z >= 0 && M2PVS[z] ? M2PVS[z] : null;
  M2ZONES.forEach(function (Z, i) { var on = !see || see.indexOf(i) >= 0 || !Z.box; Z.objs.forEach(function (o) { o.visible = on; }); });
}
function m2ScaleZone() {                                     /* everything this room built, and its lamps, drawn at M2S */
  Object.keys(buckets).forEach(function (k) { var p = buckets[k].pos; for (var i = 0; i < p.length; i++) p[i] *= M2S; });
  var P = LIGHTS.uLP.value, K = LIGHTS.uLK.value;
  for (var j = 0; j < P.length; j++) { var q = P[j].clone().multiplyScalar(M2S); P[j] = q; if (LAMPS[j]) LAMPS[j].pos = q; K[j] = K[j].clone(); K[j].z *= M2S; }
}
function m2Keep(ax, ay, az, fn) {                            /* build something at its real size: it is grown here by 1/M2S about (ax, ay, az), so drawing it at M2S gives it back */
  var before = {}; Object.keys(buckets).forEach(function (k) { before[k] = buckets[k].pos.length; });
  fn();
  var g = 1 / M2S;
  Object.keys(buckets).forEach(function (k) { var p = buckets[k].pos; for (var i = before[k] || 0; i + 2 < p.length; i += 3) { p[i] = ax + (p[i] - ax) * g; p[i + 1] = ay + (p[i + 1] - ay) * g; p[i + 2] = az + (p[i + 2] - az) * g; } });
}
function m2Wedge(key, a, b, c, nx, nz, D) {                  /* a three-sided block: the triangle a b c (on a wall), D deep through it */
  var o = D / 2, A0 = V(a[0] + nx * o, a[1], a[2] + nz * o), B0 = V(b[0] + nx * o, b[1], b[2] + nz * o), C0 = V(c[0] + nx * o, c[1], c[2] + nz * o);
  var A1 = V(a[0] - nx * o, a[1], a[2] - nz * o), B1 = V(b[0] - nx * o, b[1], b[2] - nz * o), C1 = V(c[0] - nx * o, c[1], c[2] - nz * o);
  var mid = V((a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3, (a[2] + b[2] + c[2]) / 3);
  tri(key, A0, B0, C0, mid); tri(key, A1, C1, B1, mid); quad(key, A0, B0, B1, A1, mid); quad(key, B0, C0, C1, B1, mid); quad(key, C0, A0, A1, C1, mid);
}

/* ---------------- small building pieces ---------------- */
function wallX(key, x0, x1, z, y0, y1, face, ops) { wallF(key, [x0, z], [x1, z], y0, y1, [(x0 + x1) / 2, z + face], (ops || []).map(function (o) { return { u: o.x - x0, w: o.w, h: o.h, y: o.y }; })); }
function wallZ(key, z0, z1, x, y0, y1, face, ops) { wallF(key, [x, z0], [x, z1], y0, y1, [x + face, (z0 + z1) / 2], (ops || []).map(function (o) { return { u: o.z - z0, w: o.w, h: o.h, y: o.y }; })); }
function m2Frame(cx, y, cz, nx, nz, w, h) {                  /* a thick concrete surround round a doorway, deep through the wall, its top corners cut off */
  var ry = Math.atan2(nx, nz), rx = nz, rz = -nx, J = 0.34, L = 0.38, D = 0.56, C = Math.min(0.34, w * 0.15);
  [-1, 1].forEach(function (s) {
    box('m2Surround', V(cx + s * rx * (w / 2 + J / 2), y + (h + L) / 2, cz + s * rz * (w / 2 + J / 2)), J, h + L, D, ry);
    var ex = cx + s * rx * w / 2, ez = cz + s * rz * w / 2;
    m2Wedge('m2Surround', [ex, y + h, ez], [ex - s * rx * C, y + h, ez - s * rz * C], [ex, y + h - C, ez], nx, nz, D);
    box('m2Frame', V(cx + s * rx * (w / 2 + 0.02), y + 0.11, cz + s * rz * (w / 2 + 0.02)), 0.05, 0.22, D + 0.02, ry);      /* steel kick plates at the foot */
  });
  box('m2Surround', V(cx, y + h + L / 2, cz), w + 2 * J, L, D, ry);
}
function m2WallLamp(x, y, z, nx, nz, col, k, reach) {        /* a caged bulkhead lamp on a wall: a warm pool under it, dark between */
  var ry = Math.atan2(nx, nz), rx = nz, rz = -nx;
  box('m2Black', V(x + nx * 0.04, y, z + nz * 0.04), 0.28, 0.36, 0.08, ry); box('m2Warm', V(x + nx * 0.11, y, z + nz * 0.11), 0.18, 0.24, 0.07, ry);
  [-0.06, 0.06].forEach(function (d) { box('m2Black', V(x + nx * 0.155, y + d, z + nz * 0.155), 0.22, 0.022, 0.022, ry); });
  box('m2Black', V(x + nx * 0.155, y, z + nz * 0.155), 0.022, 0.26, 0.022, ry);
  addLight(V(x + nx * 0.55, y - 0.15, z + nz * 0.55), col || M2LAMP, k || 1.0, 0, 0, reach || 4.6, 'none');
}
function m2Rib(cx, cz, alongX, half, H, y) {                 /* a concrete rib across a corridor: a pilaster on each wall and a beam under the ceiling */
  y = y || 0; var Pw = 0.5, Pd = 0.3, B = 0.36;
  if (alongX) { [-1, 1].forEach(function (s) { box('m2Surround', V(cx, y + H / 2, cz + s * (half - Pd / 2)), Pw, H, Pd, 0); }); box('m2Surround', V(cx, y + H - B / 2, cz), Pw, B, 2 * half, 0); }
  else { [-1, 1].forEach(function (s) { box('m2Surround', V(cx + s * (half - Pd / 2), y + H / 2, cz), Pd, H, Pw, 0); }); box('m2Surround', V(cx, y + H - B / 2, cz), 2 * half, B, Pw, 0); }
}
function m2Pallet(x, y, z, ry, tall) {                       /* a wrapped stack of boxes on a pallet, left in the way: cover about as high as an ape's eyes */
  var c = Math.cos(ry), s = Math.sin(ry), H = tall ? 1.1 : 0.82;
  function P(u, h, v) { return V(x + u * c + v * s, y + h, z - u * s + v * c); }
  [-0.52, 0, 0.52].forEach(function (u) { box('m2Wood', P(u, 0.055, 0), 0.12, 0.11, 1.0, ry); });
  box('m2Wood', P(0, 0.13, 0), 1.2, 0.04, 1.0, ry);
  box('m2Card', P(0, 0.15 + H / 2, 0), 1.1, H, 0.92, ry); box('m2Wrap', P(0, 0.15 + H * 0.52, 0), 1.13, H * 0.66, 0.95, ry);
}
function m2Cabinet(x, y, z, nx, nz, H) {                     /* a steel electrical cabinet on a wall, its conduit up into the ceiling */
  var ry = Math.atan2(nx, nz), rx = nz, rz = -nx;
  box('m2Cab', V(x + nx * 0.25, y + 0.95, z + nz * 0.25), 0.9, 1.9, 0.5, ry);
  box('m2Black', V(x + nx * 0.506, y + 0.97, z + nz * 0.506), 0.014, 1.76, 0.01, ry);
  [-1, 1].forEach(function (s) { box('m2Frame', V(x + nx * 0.515 + s * rx * 0.07, y + 1.0, z + nz * 0.515 + s * rz * 0.07), 0.03, 0.16, 0.03, ry); });
  box('m2Yellow', V(x + nx * 0.507 - rx * 0.22, y + 1.55, z + nz * 0.507 - rz * 0.22), 0.16, 0.12, 0.01, ry);
  for (var i = 0; i < 3; i++) box('m2Black', V(x + nx * 0.507 + rx * 0.22, y + 0.25 + i * 0.07, z + nz * 0.507 + rz * 0.22), 0.22, 0.025, 0.01, ry);
  box('m2Frame', V(x + nx * 0.18, y + (1.9 + H) / 2, z + nz * 0.18), 0.09, H - 1.9, 0.09, 0);
}
function m2Rail(ax, az, bx, bz, nx, nz, y, gaps) {           /* a painted pipe along a wall at an ape's eye height, on brackets, stopping short of doorways */
  var L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L, off = 0.13, ry = Math.atan2(nx, nz), cuts = (gaps || []).slice().sort(function (p, q) { return p[0] - q[0]; }), runs = [], u = 0;
  cuts.forEach(function (g) { if (g[0] > u + 0.4) runs.push([u, g[0]]); u = Math.max(u, g[1]); }); if (L > u + 0.4) runs.push([u, L]);
  function at(t, o) { return V(ax + ux * t + nx * o, y, az + uz * t + nz * o); }
  runs.forEach(function (r) {
    rod('m2Orange', at(r[0] + 0.1, off), at(r[1] - 0.1, off), 0.045, 8);
    rod('m2Orange', at(r[0] + 0.1, 0), at(r[0] + 0.1, off), 0.045, 8); rod('m2Orange', at(r[1] - 0.1, 0), at(r[1] - 0.1, off), 0.045, 8);
    for (var t = r[0] + 0.9; t < r[1] - 0.5; t += 1.7) box('m2Frame', at(t, off * 0.5), 0.05, 0.05, off, ry);
  });
}
function m2Boulder(x, z, r, seed, y) {                       /* a lump of fallen rock: a twenty-sided ball, knocked out of shape and sat into the ground */
  y = y || 0;
  var t = (1 + Math.sqrt(5)) / 2, L = Math.hypot(1, t), c = V(x, y + r * 0.4, z);
  var P = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]];
  var F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  var Q = P.map(function (p, i) { var j = 0.72 + 0.56 * hash3x(i + seed * 13, seed * 7 + 1); return V(x + p[0] / L * r * j, y + r * 0.4 + p[1] / L * r * 0.64 * j, z + p[2] / L * r * j * 0.88); });
  Q.forEach(function (q) { if (q.y < y - 0.04) q.y = y - 0.04; });
  F.forEach(function (f) { tri('m2Rock', Q[f[0]], Q[f[1]], Q[f[2]], c); });
}
function m2CeilPipes(ax, az, bx, bz, nx, nz, H, y) {         /* two pipes along a wall just under the ceiling, hung on rods */
  y = y || 0; var L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L;
  function at(t, o, h) { return V(ax + ux * t + nx * o, y + h, az + uz * t + nz * o); }
  rod('m2PipeG', at(0, 0.48, H - 0.24), at(L, 0.48, H - 0.24), 0.075, 10); rod('m2Orange', at(0, 0.7, H - 0.2), at(L, 0.7, H - 0.2), 0.045, 8);
  for (var t = 1.0; t < L - 0.4; t += 2.4) { box('m2Frame', at(t, 0.48, H - 0.08), 0.03, 0.16, 0.03, 0); box('m2Frame', at(t, 0.7, H - 0.07), 0.03, 0.14, 0.03, 0); }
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
function m2Crate(x, y, z, ry, big) { m2Keep(x, y, z, function () { armyCrate(x, y, z, ry, big, false); }); }      /* real size: a big one must hold a rifle */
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
    if (i % 2 === 0) { box('m2Black', V(cx * (R - 0.6), 3.3, sz * (R - 0.6)), 0.36, 0.52, 0.18, ry); box('m2Warm', V(cx * (R - 0.7), 3.3, sz * (R - 0.7)), 0.24, 0.38, 0.05, ry); addLight(V(cx * (R - 1.4), 3.2, sz * (R - 1.4)), M2LAMP, 0.62, 0, 0, 5.2, 'none'); }
  }
  for (i = 0; i < S; i++) { var e = (i + 0.5) / S * Math.PI * 2, rr = R * Math.cos(Math.PI / S) - 0.12; box('m2Stone', V(Math.cos(e) * rr, 4.2, Math.sin(e) * rr), 2 * R * Math.sin(Math.PI / S) + 0.06, 0.42, 0.26, Math.atan2(-Math.cos(e), -Math.sin(e))); }
  /* four lamps on the step shine up at it */
  [0, 1, 2, 3].forEach(function (q) { var c = Math.cos(q * Math.PI / 2 + Math.PI / 4), s = Math.sin(q * Math.PI / 2 + Math.PI / 4); box('m2Black', V(c * 3.62, 0.42, s * 3.62), 0.36, 0.2, 0.36, 0); box('m2Warm', V(c * 3.62, 0.53, s * 3.62), 0.26, 0.03, 0.26, 0); addLight(V(c * 4.2, 1.2, s * 4.2), M2WARM, 0.56, 0, 0, 5.2, 'none'); });
  addLight(V(0, H - 1, 0), M2COOL, 0.16, 0, 0, 12, 'none'); addLight(V(0, 2.2, 0), M2COOL, 0.07, 0, 0, 8, 'none');
  /* which way is which, over each doorway */
  m2Sign('m2sDig', 0, 3.75, -R + 0.32, 0, 1, 2.6, 0.65); m2Sign('m2sOffices', 0, 3.75, R - 0.32, 0, -1, 2.6, 0.65);
  m2Sign('m2sCinema', -R + 0.32, 3.75, 0, 1, 0, 2.6, 0.65); m2Sign('m2sServers', R - 0.32, 3.75, 0, -1, 0, 2.6, 0.65);
  /* six crates at its feet, each on its own, none in a doorway's path: [degrees, metres out, big] */
  [[34, 5.6, 1], [72, 6.4, 0], [146, 5.8, 0], [208, 6.2, 1], [252, 5.5, 0], [318, 6.3, 0]].forEach(function (c, j) { var a = c[0] * D2R; m2Crate(Math.cos(a) * c[1], 0, Math.sin(a) * c[1], -a + Math.PI / 2 + (hash3x(j, 3) - 0.5) * 0.5, !!c[2]); });
}

/* ---------------- the corridor that runs all the way round it ---------------- */
function m2RingSide(side) {
  var a = M2A, b = M2B, H = M2CH, mid = (a + b) / 2, J = 0.46;            /* J: a doorway's surround plus a little room, kept clear of the rails */
  function shift(list, by) { return list.map(function (g) { return [g[0] + by, g[1] + by]; }); }
  if (side === 'n' || side === 's') {
    var sg = side === 'n' ? -1 : 1, zi = sg * a, zo = sg * b, zm = sg * mid, wo = side === 'n' ? 4.2 : 4.0, cab = side === 'n' ? 9.2 : -9.5;
    flr('m2Slab', -b, b, Math.min(zi, zo), Math.max(zi, zo), 0); clg('m2Conc', -b, b, Math.min(zi, zo), Math.max(zi, zo), H);
    wallX('m2Paint', -a, a, zi, 0, H, sg, [{ x: 0, w: 3.9, h: 3.2 }]);
    wallX('m2Paint', -b, b, zo, 0, H, -sg, [{ x: 0, w: wo, h: 3.2 }]);
    wallZ('m2Paint', Math.min(zi, zo), Math.max(zi, zo), -b, 0, H, 1, [{ z: sg * 13.75, w: 2.6, h: 2.8 }]); wallZ('m2Paint', Math.min(zi, zo), Math.max(zi, zo), b, 0, H, -1, [{ z: sg * 13.75, w: 2.6, h: 2.8 }]);
    m2Frame(-b, 0, sg * 13.75, 1, 0, 2.6, 2.8); m2Frame(b, 0, sg * 13.75, -1, 0, 2.6, 2.8);
    m2Frame(0, 0, zi, 0, sg, 3.9, 3.2);                                           /* the way into the idol hall */
    if (side === 's') m2Frame(0, 0, zo, 0, -sg, wo, 3.2);                         /* the offices (the north one is the dig's broken wall, left raw) */
    /* two ribs split the long run; warm lamps on alternate walls with dark between them */
    [-7.5, 7.5].forEach(function (x) { m2Rib(x, zm, true, (b - a) / 2, H); });
    m2WallLamp(-10, 2.3, zo, 0, -sg); m2WallLamp(5.2, 2.3, zo, 0, -sg); m2WallLamp(-4.6, 2.3, zi, 0, sg); m2WallLamp(10.4, 2.3, zi, 0, sg);
    /* pipes under the ceiling along the outer wall, a painted rail along both walls */
    m2CeilPipes(-b, zo, b, zo, 0, -sg, H);
    var ribs = [[-7.85, -7.15], [7.15, 7.85]];
    m2Rail(-a, zi, a, zi, 0, sg, 1.3, shift(ribs.concat([[-1.95 - J, 1.95 + J], [cab - 0.6, cab + 0.6]]), a));
    m2Rail(-b, zo, b, zo, 0, -sg, 1.3, shift(ribs.concat([[-wo / 2 - J, wo / 2 + J]]), b));
    /* cover: a cabinet standing out from the inner wall, a pallet left on the outer side */
    m2Cabinet(cab, 0, zi, 0, sg, H);
    m2Pallet(side === 'n' ? -9.8 : 9.8, 0, zm + sg * 0.6, 0.06 * sg, side === 'n');
    aoStrip(-b, zo, b, zo, 0, -sg, 0.005, 0.8); aoStrip(-a, zi, a, zi, 0, sg, 0.005, 0.8);
  } else {
    var sx = side === 'w' ? -1 : 1, xi = sx * a, xo = sx * b, xm = sx * mid, rz = side === 'w' ? 7.5 : 8.5;
    var outer = side === 'w' ? [{ z: 0, w: 3.2, h: 3.0 }] : [{ z: -5, w: 2.4, h: 2.8 }, { z: 5, w: 2.4, h: 2.8 }];
    flr('m2Slab', Math.min(xi, xo), Math.max(xi, xo), -a, a, 0); clg('m2Conc', Math.min(xi, xo), Math.max(xi, xo), -a, a, H);
    wallZ('m2Paint', -a, a, xi, 0, H, sx, [{ z: 0, w: 3.9, h: 3.2 }]);
    wallZ('m2Paint', -a, a, xo, 0, H, -sx, outer);
    outer.forEach(function (o) { m2Frame(xo, 0, o.z, -sx, 0, o.w, o.h); });
    m2Frame(xi, 0, 0, sx, 0, 3.9, 3.2);
    [-rz, rz].forEach(function (z) { m2Rib(xm, z, false, (b - a) / 2, H); });
    m2WallLamp(xo, 2.3, -9.8, -sx, 0); m2WallLamp(xo, 2.3, 9.8, -sx, 0); m2WallLamp(xi, 2.3, -5, sx, 0); m2WallLamp(xi, 2.3, 5, sx, 0);
    m2CeilPipes(xo, -b, xo, b, -sx, 0, H);
    var ribs2 = [[-rz - 0.35, -rz + 0.35], [rz - 0.35, rz + 0.35]], cz = -sx * 9.8;
    m2Rail(xi, -a, xi, a, sx, 0, 1.3, shift(ribs2.concat([[-1.95 - J, 1.95 + J], [cz - 0.6, cz + 0.6]]), a));
    m2Rail(xo, -a, xo, a, -sx, 0, 1.3, shift(ribs2.concat(outer.map(function (o) { return [o.z - o.w / 2 - J, o.z + o.w / 2 + J]; })), a));
    m2Cabinet(xi, 0, cz, sx, 0, H);
    m2Pallet(sx * 14.65, 0, side === 'w' ? -4.6 : 0, Math.PI / 2, side === 'e');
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
  /* two columns hold the ceiling up (somewhere to stand behind), and a tall two-sided poster board stands between the benches */
  [-3.4, 3.4].forEach(function (z) { box('m2Surround', V(-19.6, H / 2, z), 0.8, H, 0.8, 0); box('m2Red', V(-19.6, 1.2, z), 0.84, 0.12, 0.84, 0); box('m2Black', V(-19.6, 0.07, z), 0.86, 0.14, 0.86, 0); });
  box('m2Black', V(-23.9, 1.3, 0), 0.14, 2.6, 1.7, 0); box('m2Black', V(-23.9, 0.05, 0), 0.7, 0.1, 1.2, 0);
  panel('xPoster2', -23.82, 1.45, 0, 1, 0, 1.4, 2.1); panel('xPoster4', -23.98, 1.45, 0, -1, 0, 1.4, 2.1);
  for (i = 0; i < 3; i++) { m2PanelLight(-25 + i * 4, H, -3, M2WARM, 0.48, 5.2); m2PanelLight(-25 + i * 4, H, 3, M2WARM, 0.48, 5.2); }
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
  addLight(V(-36, 2.5, 0), [0.62, 0.7, 0.95], 0.75, 0, 0, 12, 'none');
  addLight(V(-28.5, 3.2, -8.6), M2WARM, 0.6, 0, 0, 6, 'none'); addLight(V(-28.5, 3.2, 8.6), M2WARM, 0.6, 0, 0, 6, 'none');
  [-1, 1].forEach(function (s) { box('m2Black', V(-27.15, 3.2, s * 8.6), 0.12, 0.45, 0.32, 0); box('m2Warm', V(-27.22, 3.2, s * 8.6), 0.03, 0.32, 0.22, 0); });
  box('m2Lime', V(-28.5, 2.75, z0 + 0.05), 0.8, 0.22, 0.04, 0);
  addLight(V(-34, -0.6, -8.75), M2WARM, 0.25, 0, 0, 4, 'none'); addLight(V(-34, -0.6, 8.75), M2WARM, 0.25, 0, 0, 4, 'none');
  m2Crate(-39.2, yb, -8.3, 0.3, true);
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
    for (j = 0; j < 3; j++) for (k = 0; k < 3; k++) if ((j + k + (xc > -25 ? 1 : 0)) % 4 !== 3) { var pick = (j * 7 + k * 3) % 3; xprop(pick === 0 ? 'boxW' : pick === 1 ? 'pkg2' : 'pkg', xc, [0.19, 1.39, 2.59][j], -22.6 + k * 2.9, (j + k) * 0.35, 1); }      /* free models: wooden boxes and wrapped packages */
  });
  for (i = 0; i < 2; i++) m2Hanging(-25, H, -21.5 + i * 7, 0.9, M2LAMP, 0.85, 6.5);
  m2Hanging(-21, H, -12.2, 0.8, M2LAMP, 0.6, 5);
  m2Pallet(-20.8, 0, -16.8, Math.PI / 2, true);                                   /* something to duck behind just inside the door */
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
    box('m2Black', V(p[0], 1.85, p[1]), 0.5, 0.36, 0.22, 0); box('m2Warm', V(p[0], 1.85, p[1] + 0.12), 0.4, 0.28, 0.02, 0); addLight(V(p[0], 2.2, p[1] + 0.6), [1.0, 0.86, 0.62], 0.95, 0, 0, 8, 'none');
  });
  /* fallen rock left in heaps, and a stack of timber for the props: things to hide behind out in the open */
  m2Boulder(-4.2, -27.5, 0.95, 1); m2Boulder(-3.3, -26.6, 0.6, 2); m2Boulder(-4.9, -26.5, 0.5, 3);
  m2Boulder(4.6, -26.2, 0.85, 4); m2Boulder(5.4, -27.0, 0.55, 5);
  for (i = 0; i < 3; i++) box('m2Wood', V(-5.5, 0.12, -33.5 - 0.5 + i * 0.5), 2.6, 0.24, 0.24, 0.1);
  for (i = 0; i < 2; i++) box('m2Wood', V(-5.45, 0.36, -33.25 + i * 0.5 - 0.25), 2.6, 0.24, 0.24, 0.1);
  [[-12, -24], [-12.4, -29], [-11.2, -34]].forEach(function (p) { bulb(p[0] + 0.4, 3.9, p[1], M2WARM, 0.45, 4.5, 0xffd8a0, 0.06); });
  /* the lift out, set in a concrete block in the north end */
  block('m2Conc', -2.2, -1.25, -40.6, -38.4, 0, 4.4); block('m2Conc', 1.25, 2.2, -40.6, -38.4, 0, 4.4); block('m2Conc', -1.25, 1.25, -40.6, -39.78, 0, 4.4); block('m2Conc', -1.25, 1.25, -39.78, -38.4, 2.7, 4.4);      /* (hollowed for the lift's cabin; the cave's rock wall runs through the back of the block, so the cabin stops just short of it) */
  clg('m2Conc', -2.2, 2.2, -40.6, -38.4, 4.4);
  elevator(0, -39.78, 0, 1, 0);
  m2Crate(-9.8, 0, -27, 1.2, true); m2Crate(5.5, 0, -37.2, 0.4, false); m2Crate(9.7, 4.55, -29.4, Math.PI / 2, false);
  M2SPAWNS.push({ p: V(-8.5, 0, -31), yaw: Math.PI * 0.75 }); M2SPAWNS.push({ p: V(7.5, 0, -21.5), yaw: -Math.PI * 0.6 });
}
