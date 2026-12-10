/* ================================================================== */
/* Map two, part two: the east and south, the stairs down, the garage, */
/* the vault and the shrine; then how the page builds it all.          */
/* ================================================================== */
/* ---------------- the server hall, its control room and the lift lobby ---------------- */
function m2Servers() {
  var x0 = M2B, x1 = 31, z0 = -9, z1 = 9, H = 4.2, i, k;
  roomBare({ x0: x0, x1: x1, z0: z0, z1: z1, y0: 0, y1: H, floor: 'm2TileD', ceil: 'm2Ceil', wall: 'm2BlockD', w: [{ z: -5, w: 2.4, h: 2.8 }, { z: 5, w: 2.4, h: 2.8 }], n: [{ x: 29.5, w: 2.2, h: 2.6 }] });
  m2AO(x0, x1, z0, z1, 0); m2Frame(29.5, 0, z0, 0, 1, 2.2, 2.6);
  /* three rows of racks, fronts turned to alternate aisles, each with its own pattern of lights; cable trays over them */
  [-5.6, 0, 5.6].forEach(function (zc, r) {
    var face = r === 1 ? 1 : (zc < 0 ? 1 : -1);
    for (k = 0; k < 12; k++) {
      var x = 19.6 + k * 0.64; box('m2Server', V(x, 1.05, zc), 0.6, 2.1, 1.05, 0);
      for (i = 0; i < 5; i++) if (hash3x(k * 5 + i, r * 3 + 1) > 0.35) box(hash3x(k + i, r) > 0.8 ? 'm2RedL' : 'm2Lime', V(x - 0.18 + hash3x(i, k) * 0.3, 0.4 + i * 0.36, zc + face * 0.53), 0.06, 0.02, 0.01, 0);
    }
    box('m2Frame', V(23.1, 3.35, zc), 7.9, 0.05, 0.5, 0); box('m2Frame', V(23.1, 3.42, zc - 0.24), 7.9, 0.12, 0.03, 0); box('m2Frame', V(23.1, 3.42, zc + 0.24), 7.9, 0.12, 0.03, 0);
    for (i = 0; i < 3; i++) box('m2Black', V(19.8 + i * 2.6, 3.8, zc), 0.03, 0.8, 0.03, 0);
  });
  /* cooling units along the far wall */
  [-6.5, -2.2, 2.2, 6.5].forEach(function (z) { xprop('acUnit', x1 - 0.56, 0, z, -Math.PI / 2, 1); });      /* free model: Quaternius' stacked air conditioners */
  [-2.8, 2.8].forEach(function (z) { [19.5, 24.5].forEach(function (x) { m2Tube(x, H, z, true, 2.2, M2COOL, 0.5, 5.8); }); });
  m2Tube(17.2, H, 0, false, 2.2, M2COOL, 0.42, 5.2); m2Tube(28.8, H, 0, false, 2.2, M2COOL, 0.42, 5.2);
  addLight(V(23, 1.2, -2.8), [0.4, 1.0, 0.55], 0.14, 0, 0, 5, 'none'); addLight(V(23, 1.2, 2.8), [0.4, 1.0, 0.55], 0.14, 0, 0, 5, 'none');
  m2Crate(17.2, 0, -7.9, 0.1, false); m2Crate(29.6, 0, 7.6, 1.5, true);
  M2SPAWNS.push({ p: V(27.5, 0, 2.8), yaw: Math.PI / 2 });
}
function m2Control() {
  var x0 = 26, x1 = 33, z0 = -17, z1 = -9, H = 3.6, i;
  roomBare({ x0: x0, x1: x1, z0: z0, z1: z1, y0: 0, y1: H, floor: 'm2Tile', ceil: 'm2Ceil', wall: 'm2Paint', w: [{ z: -13.5, w: 2.2, h: 2.6 }], s: [{ x: 29.5, w: 2.2, h: 2.6 }] });
  m2AO(x0, x1, z0, z1, 0); m2Frame(x0, 0, -13.5, 1, 0, 2.2, 2.6);
  /* the desk under a wall of screens */
  box('m2Frame', V(29.5, 0.42, z0 + 0.6), 6.2, 0.84, 1.0, 0); box('m2Black', V(29.5, 0.86, z0 + 0.6), 6.3, 0.05, 1.1, 0);
  for (i = 0; i < 4; i++) { var x = 27.4 + i * 1.4; box('m2Black', V(x, 1.25, z0 + 0.42), 1.1, 0.7, 0.06, 0); panel('m2sMonitor', x, 1.25, z0 + 0.46, 0, 1, 0.98, 0.58); xprop('chair', x, 0, z0 + 1.6, Math.PI, 0.95); }
  box('m2Black', V(29.5, 2.55, z0 + 0.05), 4.6, 1.6, 0.08, 0); panel('m2sMap', 29.5, 2.55, z0 + 0.1, 0, 1, 4.4, 1.4);
  xprop('console', x1 - 0.7, 0, -11, -Math.PI / 2, 1);
  /* an island desk in the middle of the room: cover from both doors */
  box('m2Frame', V(29.2, 0.45, -12.9), 2.4, 0.9, 0.9, 0); box('m2Black', V(29.2, 0.92, -12.9), 2.5, 0.05, 1.0, 0);
  [-0.6, 0.6].forEach(function (d) { box('m2Black', V(29.2 + d, 1.2, -13.2), 0.8, 0.48, 0.05, 0); panel('m2sMonitor', 29.2 + d, 1.2, -13.23, 0, -1, 0.7, 0.4); });
  m2PanelLight(28, H, -11.4, M2WHITE, 0.55, 5); m2PanelLight(31, H, -11.4, M2WHITE, 0.55, 5); addLight(V(29.5, 1.6, z0 + 1.6), [0.7, 0.8, 1.0], 0.45, 0, 0, 4.5, 'none');
  M2SPAWNS.push({ p: V(31, 0, -10.6), yaw: 0 });
}
function m2LiftLobby() {
  var x0 = 19, x1 = 26, z0 = -17, z1 = -10, H = 3.6;
  doorX('m2Paint', M2B, x0, -13.75, 2.6, 0, 2.8, 'm2Slab');
  roomBare({ x0: x0, x1: x1, z0: z0, z1: z1, y0: 0, y1: H, floor: 'm2Slab', ceil: 'm2Conc', wall: 'm2Conc', w: [{ z: -13.75, w: 2.6, h: 2.8 }], e: [{ z: -13.5, w: 2.2, h: 2.6 }], n: [{ x: 19.85, w: 1.3, h: 2.4 }] });      /* the way into the back rooms, beside the lift */
  m2AO(x0, x1, z0, z1, 0); m2Frame(x0, 0, -13.75, 1, 0, 2.6, 2.8); m2Frame(x1, 0, -13.5, -1, 0, 2.2, 2.6);
  elevator(22.5, z0, 0, 1, 0);
  flr('xPaintY', 20.6, 24.4, -16.6, -16.45, 0.006); flr('xPaintY', 20.6, 24.4, -14.35, -14.2, 0.006);
  m2PanelLight(22.5, H, -12, M2WHITE, 0.6, 5);
}

/* ---------------- the back rooms: five small rooms north of the lift lobby, open doorways from one to the next (a loop of four, one dead end) ---------------- */
function m2Warren() {
  var H = 3.0, D = { w: 1.6, h: 2.4 };
  function op(k, v) { var o = { w: D.w, h: D.h }; o[k] = v; return o; }
  /* [x0, x1, z0, z1, openings]: n is the z0 side, s the z1 side */
  var R = [
    [19, 23.5, -22, -17, { s: [{ x: 19.85, w: 1.3, h: 2.4 }], e: [op('z', -19.5)], n: [op('x', 21.25)] }],          /* in from the lift lobby, beside the lift */
    [23.5, 28, -22, -17, { w: [op('z', -19.5)], e: [op('z', -19.5)], n: [op('x', 25.75)] }],           /* the middle */
    [28, 33, -22, -17, { w: [op('z', -19.5)] }],                                                        /* the dead end */
    [23.5, 28, -27, -22, { s: [op('x', 25.75)], w: [op('z', -24.5)] }],
    [19, 23.5, -27, -22, { s: [op('x', 21.25)], e: [op('z', -24.5)] }]];
  R.forEach(function (r) {
    var o = { x0: r[0], x1: r[1], z0: r[2], z1: r[3], y0: 0, y1: H, floor: 'm2Tile', ceil: 'm2Ceil', wall: 'm2Block' };
    ['n', 's', 'w', 'e'].forEach(function (k) { if (r[4][k]) o[k] = r[4][k]; });
    roomBare(o); m2AO(r[0], r[1], r[2], r[3], 0); m2PanelLight((r[0] + r[1]) / 2, H, (r[2] + r[3]) / 2, M2WHITE, 0.42, 4.2);
  });
  /* the doorways' frames, once each (they go right through the wall) */
  m2Frame(23.5, 0, -19.5, -1, 0, 1.6, 2.4); m2Frame(28, 0, -19.5, -1, 0, 1.6, 2.4);
  m2Frame(21.25, 0, -22, 0, -1, 1.6, 2.4); m2Frame(25.75, 0, -22, 0, -1, 1.6, 2.4); m2Frame(23.5, 0, -24.5, -1, 0, 1.6, 2.4);
  /* what's in them: a shelf, a bunk, cover in the middle room, loot in the far ones */
  xprop('shelfTall', 19.35, 0, -19.6, Math.PI / 2, 1); xprop('shelfTall', 32.65, 0, -18.4, -Math.PI / 2, 1);
  m2Pallet(24.8, 0, -18.1, 0.25, false); xprop('pkg2', 27.3, 0, -21.4, 0.4, 1);
  xprop('bunk', 19.75, 0, -25.6, 0, 1); xprop('boxW', 27.4, 0, -26.4, 0.2, 1);
  m2Crate(31.6, 0, -21.2, 0, false); m2Crate(26.6, 0, -23.0, 0, true); m2Crate(22.4, 0, -26.3, 0.1, false);
  M2SPAWNS.push({ p: V(21.25, 0, -24.5), yaw: Math.PI });
}
/* ---------------- the offices: a corridor, an office, a break room, the lockers, a security room ---------------- */
function m2Offices() {
  var H = 3.2, i;
  roomBare({ x0: -2, x1: 2, z0: M2B, z1: 33, y0: 0, y1: H, floor: 'm2Tile', ceil: 'm2Ceil', wall: 'm2Paint', n: false, w: [{ z: 20, w: 1.8, h: 2.4 }, { z: 29, w: 1.8, h: 2.4 }], e: [{ z: 20, w: 1.8, h: 2.4 }, { z: 29, w: 1.8, h: 2.4 }] });
  m2AO(-2, 2, M2B, 33, 0); [20, 29].forEach(function (z) { m2Frame(-2, 0, z, 1, 0, 1.8, 2.4); m2Frame(2, 0, z, -1, 0, 1.8, 2.4); });
  [18.5, 25.4, 31.2].forEach(function (z) { m2PanelLight(0, H, z, M2WHITE, 0.5, 4.8); });
  /* the front desk juts out from the west wall by the way in; a dolly of boxes stands out from the east wall further down; a rib between */
  box('m2Wood', V(-1.25, 0.52, 17.6), 1.5, 1.04, 0.6, 0); box('m2Black', V(-1.25, 1.06, 17.6), 1.6, 0.05, 0.7, 0); box('m2Frame', V(-1.25, 0.52, 17.92), 1.5, 0.9, 0.03, 0);
  box('m2Black', V(-1.4, 1.3, 17.5), 0.5, 0.32, 0.04, 0); panel('m2sMonitor', -1.4, 1.3, 17.47, 0, -1, 0.44, 0.26);
  box('m2Steel', V(1.3, 0.06, 25.9), 0.95, 0.06, 0.75, 0); box('m2Steel', V(1.3, 0.75, 26.25), 0.95, 1.4, 0.04, 0); xprop('pkg2', 1.3, 0.09, 25.85, 0.1, 0.8); xprop('boxW', 1.25, 0.69, 25.85, 0.25, 0.9);
  m2Rib(0, 23, false, 2, H);
  xprop('cooler', 0, 0, 32.58, Math.PI, 1); xprop('binTall', 0.85, 0, 32.66, 0.3, 1); addLight(V(0, 1.3, 31.6), [1.0, 0.6, 0.5], 0.3, 0, 0, 3, 'none');      /* a soda cooler at the end (free model: Quaternius' fridge, painted red), a bin beside it */
  /* the office */
  roomBare({ x0: -14, x1: -2, z0: 16, z1: 24.5, y0: 0, y1: H, floor: 'm2Tile', ceil: 'm2Ceil', wall: 'm2Block', e: [{ z: 20, w: 1.8, h: 2.4 }], s: [{ x: -8, w: 1.8, h: 2.4 }] });
  m2AO(-14, -2, 16, 24.5, 0); m2Frame(-8, 0, 24.5, 0, -1, 1.8, 2.4);
  [[-11.5, 18.4], [-6.5, 18.4], [-11.5, 22], [-6.5, 22]].forEach(function (d, j) {
    box('m2Wood', V(d[0], 0.74, d[1]), 1.8, 0.06, 0.9, 0); [-1, 1].forEach(function (s) { box('m2Frame', V(d[0] + s * 0.84, 0.36, d[1]), 0.06, 0.72, 0.8, 0); });
    box('m2Black', V(d[0], 1.05, d[1] - 0.3), 0.6, 0.38, 0.05, 0); panel('m2sMonitor', d[0], 1.05, d[1] - 0.27, 0, 1, 0.52, 0.3); xprop('chair', d[0], 0, d[1] + 0.75, (j % 2 ? 0.2 : -0.15), 0.95);
  });
  xprop('bookshelf', -13.4, 0, 20, Math.PI / 2, 1); xprop('drawers', -13.5, 0, 23.4, Math.PI / 2, 1);
  m2PanelLight(-9, H, 18.4, M2WHITE, 0.5, 4.8); m2PanelLight(-9, H, 22.2, M2WHITE, 0.5, 4.8);
  m2Crate(-3.4, 0, 23.4, 0.2, false);
  /* the break room */
  roomBare({ x0: -14, x1: -2, z0: 24.5, z1: 33, y0: 0, y1: H, floor: 'm2Tile', ceil: 'm2Ceil', wall: 'm2Block', e: [{ z: 29, w: 1.8, h: 2.4 }], n: [{ x: -8, w: 1.8, h: 2.4 }] });
  m2AO(-14, -2, 24.5, 33, 0);
  xprop('tableL', -9.5, 0, 28.6, 0, 1); [-10.4, -8.6].forEach(function (x) { xprop('chair', x, 0, 27.6, 0, 0.95); xprop('chair', x, 0, 29.6, Math.PI, 0.95); });
  xprop('couch', -3.3, 0, 31.4, -Math.PI / 2, 1); xprop('fridge', -13.4, 0, 31.9, Math.PI / 2, 1);
  [[26.9, 'kDrawers'], [27.48, 'kDrawers'], [28.1, 'kSink'], [28.72, 'kDrawers'], [29.3, 'kDrawers']].forEach(function (u) { xprop(u[1], -13.66, 0, u[0], Math.PI / 2, 1); });      /* free models: kitchen units and a sink */
  xprop('binTall', -13.3, 0, 25.2, 0.4, 1); m2Crate(-4.0, 0, 25.4, 0.15, false);
  m2PanelLight(-9, H, 27, M2WARM, 0.5, 4.8); m2PanelLight(-9, H, 31, M2WARM, 0.5, 4.8);
  M2SPAWNS.push({ p: V(-8.5, 0, 19.8), yaw: Math.PI / 2 });
}
function m2OfficesEast() {
  var H = 3.2, i, j;
  /* the lockers */
  roomBare({ x0: 2, x1: 14, z0: 16, z1: 24.5, y0: 0, y1: H, floor: 'm2Tile', ceil: 'm2Ceil', wall: 'm2Block', w: [{ z: 20, w: 1.8, h: 2.4 }], s: [{ x: 8, w: 1.8, h: 2.4 }] });
  m2AO(2, 14, 16, 24.5, 0); m2Frame(8, 0, 24.5, 0, -1, 1.8, 2.4);
  [16.35, 24.15].forEach(function (z, r) {
    for (i = 0; i < 12; i++) { var x = 3.2 + i * 0.5; if (r === 1 && Math.abs(x - 8) < 1.3) continue; box('m2DoorG', V(x, 0.95, z), 0.48, 1.9, 0.5, 0); for (j = 0; j < 3; j++) box('m2Black', V(x, 1.6 + j * 0.06, z + (r ? -0.255 : 0.255)), 0.3, 0.02, 0.01, 0); }
  });
  xprop('bench', 6, 0, 20.2, 0, 1); xprop('bench', 11, 0, 20.2, 0, 1); m2Crate(13.0, 0, 18.4, Math.PI / 2, false);
  m2PanelLight(5.5, H, 20.2, M2WHITE, 0.5, 4.8); m2PanelLight(10.5, H, 20.2, M2WHITE, 0.5, 4.8);
  /* the security room: bunks, a desk of camera screens, an empty gun rack */
  roomBare({ x0: 2, x1: 14, z0: 24.5, z1: 33, y0: 0, y1: H, floor: 'm2Tile', ceil: 'm2Ceil', wall: 'm2Block', w: [{ z: 29, w: 1.8, h: 2.4 }], n: [{ x: 8, w: 1.8, h: 2.4 }] });
  m2AO(2, 14, 24.5, 33, 0);
  xprop('bunk', 12.9, 0, 27, Math.PI / 2, 1); xprop('bunk', 12.9, 0, 31, Math.PI / 2, 1);
  box('m2Frame', V(6, 0.42, 32.4), 4.2, 0.84, 0.9, 0); box('m2Black', V(6, 0.86, 32.4), 4.3, 0.05, 1.0, 0);
  for (i = 0; i < 3; i++) for (j = 0; j < 2; j++) { box('m2Black', V(4.6 + i * 1.4, 1.25 + j * 0.62, 32.78), 1.2, 0.56, 0.05, 0); panel('m2sCam', 4.6 + i * 1.4, 1.25 + j * 0.62, 32.74, 0, -1, 1.08, 0.46); }
  xprop('chair', 6, 0, 31.3, Math.PI, 0.95);
  box('m2Frame', V(2.12, 1.3, 27.2), 0.12, 1.6, 2.2, 0); for (i = 0; i < 5; i++) box('m2Steel', V(2.25, 0.9, 26.3 + i * 0.45), 0.12, 0.08, 0.08, 0);
  m2PanelLight(5.5, H, 28.8, M2WHITE, 0.5, 4.8); m2PanelLight(10.5, H, 28.8, M2WHITE, 0.5, 4.8); addLight(V(6, 1.5, 31.6), [0.7, 0.8, 1.0], 0.35, 0, 0, 4, 'none');
  m2Crate(3.6, 0, 26.6, 1.4, true);
  M2SPAWNS.push({ p: V(8.5, 0, 21.8), yaw: -Math.PI / 2 });
}

/* ---------------- the two stairwells down to the garage ---------------- */
function m2Stairs(sx) {                                       /* sx -1: stairs A in the south-west; +1: stairs B in the south-east */
  var xo = sx * 27, xi = sx * 19, xm = sx * 23, z0 = 10, z1 = 22, yT = 3.4, yG = M2Y.gar, xa = Math.min(xo, xi), xb = Math.max(xo, xi), i;
  doorX('m2Paint', Math.min(xi, sx * M2B), Math.max(xi, sx * M2B), 13.75, 2.6, 0, 2.8, 'm2Slab');
  wallX('m2ConcD', xa, xb, z0, yG, yT, 1); wallX('m2ConcD', xa, xb, z1, yG, yT, -1); wallZ('m2ConcD', z0, z1, xo, yG, yT, -sx);
  wallZ('m2ConcD', z0, z1, xi, yG, yT, sx, [{ z: 11, w: 1.8, h: 2.8, y: 0 }, { z: 13.75, w: 2.6, h: 2.8, y: -yG }]);
  m2Frame(xi, 0, 13.75, -sx, 0, 2.6, 2.8); m2Frame(xi, yG, 11, -sx, 0, 1.8, 2.8);
  clg('m2ConcD', xa, xb, z0, z1, yT);
  /* the top landing over the way out at the bottom, with a rail along its open side */
  var tx0 = Math.min(xm, xi), tx1 = Math.max(xm, xi);
  flr('m2Plate', tx0, tx1, z0, 15.5, 0); clg('m2ConcD', tx0, tx1, z0, 15.5, -0.18); wallZ('m2ConcD', z0, 15.5, xm, -0.18, 0, -sx);
  for (i = 0; i < 4; i++) box('m2Rail', V(xm - sx * 0.06, 0.5, z0 + 0.4 + i * 1.55), 0.06, 1.0, 0.06, 0); box('m2Rail', V(xm - sx * 0.06, 1.0, 12.75), 0.07, 0.07, 5.5, 0);
  /* down along +z on the inner half, a landing at the far end, back along -z on the outer half */
  flight('m2Plate', tx0, tx1, 15.5, 1, 10, 0, 0.25, 0.42, yG);
  box('m2ConcD', V((xa + xb) / 2, (yG - 2.5) / 2, 20.85), 8, 2.5, 2.3, 0, 'm2Plate');
  var ox0 = Math.min(xo, xm), ox1 = Math.max(xo, xm); flight('m2Plate', ox0, ox1, 19.7, -1, 10, -2.5, 0.25, 0.42, yG);
  flr('m2Slab', xa, xb, z0, 15.5, yG);
  /* a painted handrail down the open middle of both flights, posts at the ends */
  var h1 = xm + (xi > xm ? 0.1 : -0.1), h2 = xm + (xo > xm ? 0.1 : -0.1);
  rod('m2Orange', V(h1, 0.9, 15.5), V(h1, -2.5 + 0.9, 19.7), 0.04, 8); rod('m2Orange', V(h2, -2.5 + 0.9, 19.7), V(h2, yG + 0.9, 15.5), 0.04, 8);
  [[h1, 0, 15.5], [h1, -2.5, 19.7], [h2, -2.5, 19.7], [h2, yG, 15.5]].forEach(function (p) { box('m2Frame', V(p[0], p[1] + 0.45, p[2]), 0.05, 0.9, 0.05, 0); });
  /* lamps on each landing, and the signs */
  [[xm, 2.6, z0 + 0.12, 0, 1], [(xa + xb) / 2, 0.2, z1 - 0.12, 0, -1], [xm, -2.6, z0 + 0.12, 0, 1]].forEach(function (L) { box('m2Black', V(L[0], L[1], L[2]), 0.42, 0.24, 0.12, 0); box('m2Warm', V(L[0], L[1] - 0.06, L[2] + L[4] * 0.05), 0.34, 0.1, 0.03, 0); addLight(V(L[0], L[1] - 0.2, L[2] + L[4] * 1.2), M2LAMP, 0.72, 0, 0, 5.2, 'none'); });
  m2Sign(sx < 0 ? 'm2sStairsA' : 'm2sStairsB', xi - sx * 0.02, 3.1, 13.75, -sx, 0, 1.6, 0.4);
  m2Sign('m2sGarage', xi - sx * 0.02, yG + 3.1, 11, -sx, 0, 1.6, 0.4);
}

/* ---------------- the garage ---------------- */
function m2Garage(half) {                                     /* half -1: the west end (x -19..0), +1: the east end */
  var y = M2Y.gar, Hc = y + 3.4, xa = half < 0 ? -19 : 0, xb = half < 0 ? 0 : 19, z0 = 10, z1 = 34, i;
  m2Rect('m2Garage', xa, xb, z0, z1, y, [half < 0 ? [-0.9, 0, 11.1, 12.9] : [0, 0.9, 11.1, 12.9]]);
  clg('m2ConcD', xa, xb, z0, z1, Hc);
  wallX('m2ConcD', xa, xb, z0, y, Hc, 1); wallX('m2ConcD', xa, xb, z1, y, Hc, -1);
  if (half < 0) wallZ('m2ConcD', z0, z1, -19, y, Hc, 1, [{ z: 11, w: 1.8, h: 2.8 }]); else wallZ('m2ConcD', z0, z1, 19, y, Hc, -1, [{ z: 11, w: 1.8, h: 2.8 }, { z: 29, w: 2.4, h: 2.6 }]);
  /* a painted band round the walls, beams across the ceiling, pillars with hazard paint */
  [[xa, z0 + 0.02, xb, z0 + 0.02], [xa, z1 - 0.02, xb, z1 - 0.02]].forEach(function (w) { box('m2Yellow', V((w[0] + w[2]) / 2, y + 0.9, w[1]), xb - xa, 0.12, 0.02, 0); });
  for (i = 0; i < 3; i++) box('m2ConcD', V(xa + (xb - xa) * (i + 0.5) / 3, Hc - 0.25, 22), 0.5, 0.5, 24, 0);
  (half < 0 ? [-12, -4] : [4, 12]).forEach(function (x) { [18, 26].forEach(function (z) { box('m2ConcD', V(x, y + 1.7, z), 0.7, 3.4, 0.7, 0); box('m2Yellow', V(x, y + 0.3, z), 0.74, 0.6, 0.74, 0); box('m2Black', V(x, y + 0.65, z), 0.75, 0.1, 0.75, 0); }); });
  /* parking bays along both long walls: white lines, a few cars left behind */
  for (i = 0; i <= 7; i++) { var lx = xa + 0.5 + i * ((xb - xa - 1) / 7); flr('m2Line', lx - 0.06, lx + 0.06, z0 + 0.3, z0 + 5.2, y + 0.008); flr('m2Line', lx - 0.06, lx + 0.06, z1 - 5.2, z1 - 0.3, y + 0.008); }
  var cars = half < 0 ? [['sedan', -16.3, 12.8, 0, null], ['van', -6.5, 13.0, 0, 'white'], ['suv', -12.75, 31.2, Math.PI, 'soot'], ['hatch', -1.9, 31.4, Math.PI, 'rust']]
                      : [['pickup', 5.8, 12.9, 0, 'rust'], ['taxi', 13.6, 12.8, 0, null], ['delivery', 8.4, 31.2, Math.PI, null], ['police', 16.4, 31.4, Math.PI + 0.2, 'soot']];
  cars.forEach(function (c) { xprop(c[0], c[1], y, c[2], c[3], 1, c[4] || undefined); shadowF(c[1], c[2], 2.4, 5, c[3], y); });
  for (i = 0; i < 3; i++) m2Tube(xa + (xb - xa) * (i + 0.5) / 3, Hc, 16, true, 2.2, M2WHITE, 0.72, 6);
  for (i = 0; i < 3; i++) m2Tube(xa + (xb - xa) * (i + 0.5) / 3, Hc, 28, true, 2.2, M2WHITE, 0.72, 6);
  if (half < 0) {
    elevator(-10, z1, 0, -1, y);
    /* the hatch: an open square in the floor with a steel rim, half hidden by the van; a ladder goes down */
    [[0, 11.0, 2.0, 0.1], [0, 13.0, 2.0, 0.1], [-1.0, 12, 0.1, 2.1], [1.0, 12, 0.1, 2.1]].forEach(function (r) { box('m2Steel', V(r[0], y + 0.05, r[1]), r[2], 0.1, r[3], 0); });
    decalF('xHands', -1.6, 12.2, 0.6, 0.6, 0.4, y + 0.012);
    m2Crate(-17.4, y, 22, Math.PI / 2, false); m2Crate(-8.2, y, 24.6, 0.4, true);
    M2SPAWNS.push({ p: V(-14.5, y, 25), yaw: Math.PI });
  } else {
    box('m2Steel', V(11, y + 1.6, z1 - 0.06), 5.2, 3.2, 0.12, 0); for (i = 0; i < 12; i++) box('m2Frame', V(11, y + 0.15 + i * 0.27, z1 - 0.13), 5.2, 0.04, 0.02, 0);      /* a roller door, shut for good */
    m2Crate(17.6, y, 22.5, Math.PI / 2, false); m2Crate(9.4, y, 20.5, -0.3, false);
    M2SPAWNS.push({ p: V(14.5, y, 16.5), yaw: -Math.PI / 2 });
  }
}

/* ---------------- the vault, off the garage's east wall ---------------- */
function m2Vault() {
  var y = M2Y.gar, x0 = 23, x1 = 33, z0 = 23, z1 = 35, Hv = y + 3.6, i, j;
  doorX('m2Steel', 19, x0, 29, 2.4, y, 2.6, 'm2Plate');
  roomBare({ x0: x0, x1: x1, z0: z0, z1: z1, y0: y, y1: Hv, floor: 'm2Plate', ceil: 'm2Steel', wall: 'm2Steel', w: [{ z: 29, w: 2.4, h: 2.6 }] });
  m2AO(x0, x1, z0, z1, y);
  /* the round door frame, and the door itself swung open against the wall */
  ringFace('m2Steel', V(x0 + 0.03, y + 1.4, 29), V(1, 0, 0), 1.3, 1.75, 28); ringFace('m2Steel', V(18.97, y + 1.4, 29), V(-1, 0, 0), 1.3, 1.75, 28);
  rod('m2Steel', V(x0 + 0.1, y + 1.65, 31.9), V(x0 + 0.75, y + 1.65, 31.9), 1.5, 28); for (i = 0; i < 8; i++) { var a = i / 8 * 6.283; rod('m2Gold', V(x0 + 0.76, y + 1.65 + Math.sin(a) * 1.15, 31.9 + Math.cos(a) * 1.15), V(x0 + 0.86, y + 1.65 + Math.sin(a) * 1.15, 31.9 + Math.cos(a) * 1.15), 0.09, 8); }
  /* deposit boxes on the long walls */
  [z0 + 0.15, z1 - 0.15].forEach(function (z) { for (i = 0; i < 8; i++) for (j = 0; j < 5; j++) box(((i + j) % 3) ? 'm2Steel' : 'm2Frame', V(24.6 + i * 1.0, y + 0.45 + j * 0.6, z), 0.94, 0.54, 0.3, 0); });
  /* the special crate on a raised plinth in the middle, two crates either side */
  /* (Dec 9: it is a real crate now. Lift its lid: any gun, with every attachment that fits it. It stands on four gold feet, turned so its lid's edge faces the door.) */
  m2Keep(28.6, y, 29, function () {
    box('m2Steel', V(28.6, y + 0.3, 29), 2.3, 0.6, 2.4, 0);      /* (long enough for the crate: a kitted AWP is 1.77 from end to end, and low enough that you look down into it from the plinth) */
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (c) { box('xGold', V(28.6 + c[0] * 0.34, y + 0.65, 29 + c[1] * 0.86), 0.16, 0.1, 0.16, 0); });
    addLight(V(28.1, y + 2.45, 29), [1.0, 0.8, 0.42], 0.85, 0, 0, 4.4, 'none');
  });
  m2Crate(28.6, y + 0.7, 29, -Math.PI / 2, 'vault');      /* (its front, where the lid lifts, toward the round door in the west wall) */
  [[28.6, 26.4], [26.2, 26.4], [28.6, 31.6], [26.2, 31.6]].forEach(function (p, k) { m2Crate(p[0] + 1.2, y, p[1], (k % 2 ? 0.1 : -0.1), false); });
  m2PanelLight(25.5, Hv, 29, M2COOL, 0.5, 5.5); m2PanelLight(31.5, Hv, 29, M2COOL, 0.5, 5.5); addLight(V(28.6, y + 2.6, 29), M2WARM, 0.5, 0, 0, 5, 'none');
  box('m2RedL', V(x0 + 0.1, Hv - 0.3, 26.6), 0.06, 0.16, 0.16, 0); addLight(V(x0 + 0.6, Hv - 0.4, 26.6), [1.0, 0.2, 0.15], 0.35, 0, 0, 4, 'none');
  m2Sign('m2sVault', 19.02, y + 3.0, 29, -1, 0, 1.6, 0.4);
}

/* ---------------- the shaft under the hatch, and the Keeper's shrine under the idol ---------------- */
function m2Shaft() {
  var yS = M2Y.shr, yG = M2Y.gar, i;
  wallX('m2ConcD', -0.9, 0.9, 11.1, yS + 2.8, yG, 1); wallX('m2ConcD', -0.9, 0.9, 12.9, yS, yG, -1);
  wallZ('m2ConcD', 11.1, 12.9, -0.9, yS + 2.8, yG, 1); wallZ('m2ConcD', 11.1, 12.9, 0.9, yS + 2.8, yG, -1);
  for (i = 0; i < 14; i++) box('m2Steel', V(0, yS + 0.4 + i * 0.35, 12.78), 0.5, 0.05, 0.05, 0); [-0.27, 0.27].forEach(function (x) { box('m2Steel', V(x, (yS + yG) / 2, 12.8), 0.05, 5, 0.05, 0); });
  /* the passage north to the shrine: the red runner starts here */
  flr('m2BlackW', -1.5, 1.5, 8, 12.9, yS); flr('m2RedC', -0.6, 0.6, 8, 12.9, yS + 0.004);
  clg('m2Black', -1.5, 1.5, 8, 11.1, yS + 2.8); clg('m2Black', -1.5, -0.9, 11.1, 12.9, yS + 2.8); clg('m2Black', 0.9, 1.5, 11.1, 12.9, yS + 2.8);
  wallZ('m2BlackW', 8, 12.9, -1.5, yS, yS + 2.8, 1); wallZ('m2BlackW', 8, 12.9, 1.5, yS, yS + 2.8, -1); wallX('m2BlackW', -1.5, 1.5, 12.9, yS, yS + 2.8, -1);
  [9.2, 11.6].forEach(function (z) { [-1.3, 1.3].forEach(function (x) { xprop('candleM', x, yS, z, hash3x(x, z) * 6, 0.8); box('xWarm', V(x, yS + 0.3, z), 0.03, 0.06, 0.03, 0); }); });
  addLight(V(0, yS + 1.6, 10.4), [1.0, 0.62, 0.32], 0.55, 0, 0, 5, 'none');
}
function m2Shrine() {
  var yS = M2Y.shr, Hs = yS + 5, i;
  roomBare({ x0: -8, x1: 8, z0: -8, z1: 8, y0: yS, y1: Hs, floor: 'm2Slab', ceil: 'm2Black', wall: 'm2BlackW', s: [{ x: 0, w: 2.2, h: 2.6 }] });
  m2AO(-8, 8, -8, 8, yS);
  flr('m2RedC', -1.0, 1.0, -6.2, 8, yS + 0.004); flr('m2Gold', -1.08, -1.0, -6.2, 8, yS + 0.005); flr('m2Gold', 1.0, 1.08, -6.2, 8, yS + 0.005);
  /* pews either side of the runner */
  for (i = 0; i < 4; i++) [-1, 1].forEach(function (s) { var z = 4.8 - i * 2.1; [-1.0, 1.0].forEach(function (d) { xprop('bench', s * 4.1 + d, yS, z, Math.PI, 1); }); });      /* pews: free benches, two to a row, facing the altar */
  /* his seat and altar at the north end, straight under the idol; banners and candles round it; gold hand prints on the walls */
  box('m2Stone', V(0, yS + 0.3, -6.3), 4.4, 0.6, 2.6, 0); box('m2Stone', V(0, yS + 0.9, -6.9), 1.8, 0.6, 1.0, 0); box('m2Stone', V(0, yS + 1.9, -7.4), 1.8, 2.4, 0.4, 0);
  box('m2Gold', V(0, yS + 3.2, -7.45), 1.2, 0.12, 0.3, 0);
  /* his own idol stands on a pedestal in front of his seat (part_keeper.js): lift it off and he wakes */
  xprop('pedestal', 0, yS + 0.6, -5.4, 0, 1, null, 0.6);
  [-3.2, 3.2].forEach(function (x) { xprop('bannerW', x, yS, -7.75, 0, 1.2); xprop('candelabraT', x * 0.75, yS + 0.6, -5.6, 0, 1); });
  for (i = 0; i < 6; i++) { var cx = (i % 2 ? 1 : -1) * 7.2, cz = -4.5 + Math.floor(i / 2) * 4.5; xprop('candelabra', cx, yS, cz, Math.PI / 2, 1); bulb(cx, yS + 1.15, cz, [1.0, 0.62, 0.3], 0.55, 4.5, 0xffb060, 0.05); }
  [[-7.95, 1.6, 1, 0], [7.95, -2.4, -1, 0], [-7.95, -4.8, 1, 0], [7.95, 3.6, -1, 0]].forEach(function (h) { panel('xHands', h[0] + h[2] * 0.02, yS + 1.8, h[1], h[2], h[3], 1.2, 1.2); });
  addLight(V(0, yS + 3.2, -4.8), [1.0, 0.55, 0.28], 0.8, 0, 0, 7, 'none'); addLight(V(0, yS + 2.5, 2), [0.9, 0.3, 0.2], 0.35, 0, 0, 9, 'none');
}

/* ---------------- building it all ---------------- */
function m2Build(world) {
  EX.world = world; FOG.uFogC.value.setRGB(0.012, 0.013, 0.016); FOG.uFogD.value = 0.022; M2SPAWNS.length = 0;
  world.add(new THREE.HemisphereLight(0xaab0b8, 0x40403e, 0.55)); var key = new THREE.DirectionalLight(0xfff0dc, 0.22); key.position.set(1, 5, 2); world.add(key);      /* what lights your own ape: the rooms' lamps are drawn by the room shader, which the ape doesn't use */
  m2zone(L2.hall, m2Hall);
  m2zone(L2.ringN, function () { m2RingSide('n'); }); m2zone(L2.ringS, function () { m2RingSide('s'); });
  m2zone(L2.ringW, function () { m2RingSide('w'); }); m2zone(L2.ringE, function () { m2RingSide('e'); });
  m2zone(L2.cin, m2Lobby); m2zone(L2.aud, m2Auditorium); m2zone(L2.sto, m2Storage); m2zone(L2.dig, m2Dig);
  m2zone(L2.srv, m2Servers); m2zone(L2.ctl, m2Control); m2zone(L2.lift, m2LiftLobby);
  m2zone(L2.off, m2Offices); m2zone(L2.offR, m2OfficesEast);
  m2zone(L2.stA, function () { m2Stairs(-1); }); m2zone(L2.stB, function () { m2Stairs(1); });
  m2zone(L2.garW, function () { m2Garage(-1); }); m2zone(L2.garE, function () { m2Garage(1); });
  m2zone(L2.vault, m2Vault); m2zone(L2.shaft, m2Shaft); m2zone(L2.shr, m2Shrine);
  m2zone(L2.warren || (L2.warren = lightSet([0.085, 0.09, 0.1], [0.05, 0.053, 0.06])), m2Warren);
  M2SPAWNS.forEach(function (s) { s.p.multiplyScalar(M2S); });
  m2PlaceCrates();
}
var M2_SPOTS = {
  hall: { pos: V(-2.4, 1.1, 9.2), at: V(0.2, 4.4, 0) }, ring: { pos: V(-13.75, 1.1, 10.5), at: V(-13.75, 1.0, -8) },
  lobby: { pos: V(-17, 1.2, -5), at: V(-24, 1.4, 2) }, cinema: { pos: V(-27.8, 1.3, -8.2), at: V(-40, 0.2, 1) },
  storage: { pos: V(-20, 1.3, -11.2), at: V(-28, 1.4, -24) }, dig: { pos: V(0, 1.2, -16.5), at: V(1, 2.2, -32) },
  servers: { pos: V(16.5, 1.2, -2.8), at: V(30, 1.2, -2.6) }, control: { pos: V(27, 1.2, -9.8), at: V(30, 1.2, -16.5) },
  offices: { pos: V(0, 1.1, 14), at: V(0, 1.0, 32) }, stairs: { pos: V(-20, 1.1, 14.6), at: V(-24, -2.5, 19) },
  garage: { pos: V(-17.5, M2Y.gar + 1.2, 11.5), at: V(6, M2Y.gar + 0.8, 26) }, vault: { pos: V(20, M2Y.gar + 1.2, 29), at: V(30, M2Y.gar + 0.6, 29) },
  shrine: { pos: V(0, M2Y.shr + 1.2, 7.4), at: V(0, M2Y.shr + 1.6, -6) },
  cameras: { pos: V(7.2, 1.45, 29.8), at: V(6, 1.5, 33) },
  backrooms: { pos: V(21.0, 1.2, -17.8), at: V(26.5, 0.9, -20.5) },
  lift1: { pos: V(1.3, 1.0, -33.6), at: V(0, 1.25, -39.5) }, lift2: { pos: V(24.3, 1.0, -11.6), at: V(22.5, 1.25, -17) }, lift3: { pos: V(-7.9, M2Y.gar + 1.0, 28.4), at: V(-10, M2Y.gar + 1.25, 34) }      /* the three ways out (Dec 8) */
};
Object.keys(M2_SPOTS).forEach(function (k) { M2_SPOTS[k].pos.multiplyScalar(M2S); M2_SPOTS[k].at.multiplyScalar(M2S); });      /* the look test sees from about an ape's eye height */
/* the page: on a phone a look test from fixed spots; in a headset you start at a random spawn (?spawn=N picks one) */
if (typeof XRG !== 'undefined') {
  inStreet = function () { return true; };
  ['xShade', 'xAO', 'xStripe', 'xStain', 'xHands', 'm2Glow', 'm2Line', 'xPaintY'].forEach(function (k) { NOHIT[k] = 1; });
  if (typeof BODY !== 'undefined') { BODY.ground = 0.34; BODY.mu = 1.0; }
  if (typeof toast === 'function') { var m2Toast0 = toast; toast = function (l1, secs, l2) { if (/^Ground (closer|further)/.test(l1)) l2 = Math.round(Math.min(0.8, Math.max(0.22, BODY.ground + XRG.groundAdj)) * 100) + ' cm under your eyes'; m2Toast0(l1, secs, l2); }; }
  if (typeof loadGround === 'function') { loadGround = function () { try { var v = parseFloat(localStorage.getItem('idolhands.ground3')); XRG.groundAdj = isFinite(v) ? Math.min(0.3, Math.max(-0.25, v)) : 0; } catch (e) {} }; saveGround = function () { try { localStorage.setItem('idolhands.ground3', String(XRG.groundAdj)); } catch (e) {} }; }
  XRG.spawn = { pos: V(-21.5 * M2S, 0, 2.5 * M2S), yaw: -Math.PI / 2 };
  XRG.minY = -13 * M2S;                                             /* the shrine is ten metres down: only below it are you lost */
}
/* ---- guns and crates: the base plate's guns, loaded once as patterns out of sight under the map, and real crates in the rooms you can open ---- */
/* which rooms can be seen from which (rays between points an ape could stand at, worked out by src/pvs.js; run it again whenever the rooms change) */
var M2PVS = [[0,1,2,3,4,5,6,7,8,10,11,12,13,14,15,21,22,25,26,27,29,33],[0,1,2,3,4,7,8,10,11,22,25,26],[0,1,2,3,4,12,13,14,15,22,28],[0,1,2,3,4,5,6,7,8,10,11,12,14,22,25],[0,1,2,3,4,8,9,11,13,14,15,22,27],[0,3,5,6,7,10,11,12,13,21,22,23,25,26,27,33],[0,3,5,6,7,10,11,12,13,14,21,22,23,24,25,26,27,33],[0,1,3,5,6,7,10,11,12,13,21,22,25,26,27,33],[0,1,3,4,8,15,26],[4,9,10,26,27],[0,1,3,5,6,7,9,10,11,12,13,14,21,22,25,26,27,33],[0,1,3,4,5,6,7,10,11,12,13,14,21,22,25,26,27,33],[0,2,3,5,6,7,10,11,12,13,14,15,21,22,25,26,27,28,29,33],[0,2,4,5,6,7,10,11,12,13,14,15,21,22,25,26,27,29,33],[0,2,3,4,6,10,11,12,13,14,15,16,22,27,30],[0,2,4,8,12,13,14,15,17,18,31],[14,16,17,18,19,30,31,32],[15,16,17,18,19,30,31,32],[15,16,17,18,30,32],[16,17,19,20],[19,20],[0,5,6,7,10,11,12,13,21,22,25,26,27,33],[0,1,2,3,4,5,6,7,10,11,12,13,14,21,22,25,26,27,29,33],[5,6,23],[6,24],[0,1,3,5,6,7,10,11,12,13,21,22,25,26,27,33],[0,1,5,6,7,8,9,10,11,12,13,21,22,25,26,27,33],[0,4,5,6,7,9,10,11,12,13,14,21,22,25,26,27,33],[2,12,28,29],[0,12,13,22,28,29],[14,16,17,18,30,31,32],[15,16,17,30,31,32],[16,17,18,30,31,32],[0,5,6,7,10,11,12,13,21,22,25,26,27,33]];
var M2CRATES = [];
function m2Crate(x, y, z, ry, big) { M2CRATES.push({ x: x * M2S, y: y * M2S, z: z * M2S, ry: ry, big: !!big, size: big === 'vault' ? 'vault' : big ? 'big' : 'small', set: M2ZONE }); }      /* noted with its room; built once every wall stands */
function m2PlaceCrates() {                                    /* each crate turned so its front (the edge you lift) faces open floor, built with its own room's lamps */
  if (!M2CRATES.length || typeof buildCollision !== 'function') return;
  buildCollision(EX.world);
  var groups = [];
  M2CRATES.forEach(function (c) {
    var S = CR_SIZE[c.size];
    function open(r) { var ca = Math.cos(r), sa = Math.sin(r), n = 0; [0.55, 1.0].forEach(function (dv) { [-0.35, 0, 0.35].forEach(function (u) { var px = c.x + u * S.L * ca + (S.W / 2 + dv) * sa, pz = c.z - u * S.L * sa + (S.W / 2 + dv) * ca; if (!nearest(px, c.y + 0.35, pz, 0.22).hit) n++; }); }); return n; }
    var ry = open(c.ry + Math.PI) > open(c.ry) ? c.ry + Math.PI : c.ry, g = groups.filter(function (q) { return q.set === c.set; })[0];
    if (!g) { g = { set: c.set, list: [] }; groups.push(g); }
    g.list.push([c.x, c.z, ry, c.size, c.y]);
  });
  groups.forEach(function (g) { m2zone(g.set, function () { g.list.forEach(function (c) { crBuild(c[0], c[1], c[2], c[3], false, c[4]); }); }); });
  XRG.col = null;                                             /* walls again, with the crates, when the headset comes on */
}
function m2Guns() {
  PG.noRange = true; pgProps();
  PLATE_GUNS.forEach(function (def, i) { pgMakeGun(def, -400 + i * 2.5, -40, -400); });      /* the patterns the crates' guns and magazines are copied from, far out of sight */
  CR.lost = function (p) { return p.y < -14 || Math.abs(p.x) > 90 || Math.abs(p.z) > 90; };
}
/* a bullet stops at the first wall, floor or crate it meets: a walk through the walls' grid, cell by cell, testing each triangle once */
var M2R = { o: V(0, 0, 0), e1: V(0, 0, 0), e2: V(0, 0, 0), p: V(0, 0, 0), q: V(0, 0, 0), t: V(0, 0, 0) };
function m2Ray(o, d, maxT) {
  var c = XRG.col; if (!c) return maxT;
  c.stamp++; if (c.stamp > 2000000000) { c.seen.fill(0); c.stamp = 1; }
  var ix = Math.floor(o.x / CELL), iy = Math.floor(o.y / CELL), iz = Math.floor(o.z / CELL), sx = d.x > 0 ? 1 : -1, sy = d.y > 0 ? 1 : -1, sz = d.z > 0 ? 1 : -1;
  var tdx = Math.abs(CELL / (d.x || 1e-9)), tdy = Math.abs(CELL / (d.y || 1e-9)), tdz = Math.abs(CELL / (d.z || 1e-9));
  var tx = ((sx > 0 ? ix + 1 : ix) * CELL - o.x) / (d.x || 1e-9), ty = ((sy > 0 ? iy + 1 : iy) * CELL - o.y) / (d.y || 1e-9), tz = ((sz > 0 ? iz + 1 : iz) * CELL - o.z) / (d.z || 1e-9);
  var best = maxT, T = c.tri, tEnter = 0, guard = 0;
  while (tEnter < best && guard++ < 2000) {
    var cell = c.cells.get(cellKey(ix, iy, iz));
    if (cell) for (var j = cell[0]; j < cell[0] + cell[1]; j++) {
      var t9 = c.items[j]; if (c.seen[t9] === c.stamp) continue; c.seen[t9] = c.stamp; var b = t9 * 9;
      M2R.e1.set(T[b + 3] - T[b], T[b + 4] - T[b + 1], T[b + 5] - T[b + 2]); M2R.e2.set(T[b + 6] - T[b], T[b + 7] - T[b + 1], T[b + 8] - T[b + 2]);
      M2R.p.crossVectors(d, M2R.e2); var det = M2R.e1.dot(M2R.p); if (Math.abs(det) < 1e-10) continue;
      M2R.t.set(o.x - T[b], o.y - T[b + 1], o.z - T[b + 2]); var u = M2R.t.dot(M2R.p) / det; if (u < 0 || u > 1) continue;
      M2R.q.crossVectors(M2R.t, M2R.e1); var v = d.dot(M2R.q) / det; if (v < 0 || u + v > 1) continue;
      var tt = M2R.e2.dot(M2R.q) / det; if (tt > 1e-4 && tt < best) best = tt;
    }
    if (tx < ty && tx < tz) { tEnter = tx; tx += tdx; ix += sx; } else if (ty < tz) { tEnter = ty; ty += tdy; iy += sy; } else { tEnter = tz; tz += tdz; iz += sz; }
  }
  return best;
}
function pgHit(o, d, def, trace) {                            /* Sanctum: no targets yet, but shots stop at walls, floors and closed crates */
  var best = m2Ray(o, d, 140);
  for (var i = 0; i < CR.list.length; i++) { var c = CR.list[i]; if (c.a > 0.02) continue; var l = crL(c, o.x, o.z), dl = [d.x * c.ca - d.z * c.sa, d.x * c.sa + d.z * c.ca], t0 = 0, t1 = best, lo = [-c.LL / 2, c.y0, -c.LW / 2], hi = [c.LL / 2, c.y0 + c.Hb + c.Hl, c.LW / 2], org = [l[0], o.y, l[1]], dir = [dl[0], d.y, dl[1]], k, ok = true;
    for (k = 0; k < 3 && ok; k++) { if (Math.abs(dir[k]) < 1e-9) { if (org[k] < lo[k] || org[k] > hi[k]) ok = false; continue; } var a1 = (lo[k] - org[k]) / dir[k], a2 = (hi[k] - org[k]) / dir[k]; t0 = Math.max(t0, Math.min(a1, a2)); t1 = Math.min(t1, Math.max(a1, a2)); if (t0 > t1) ok = false; }
    if (ok && t0 > 1e-4 && t0 < best) best = t0; }
  pgV4.copy(o).addScaledVector(d, best);
  if (trace) pgTrace(o, pgV4);
}
/* ---- the security room's six screens: live pictures from cameras round the map, a few frames a second like real CCTV, only while you're near them ---- */
var M2FEED = { rt: null, cams: [], i: 0, n: 0, at: V(6, 1.5, 31.5), mat: null, t: 0 };
var M2FEED_SPOTS = [['CAM 1  IDOL HALL', [7.5, 5.2, 7.5], [0, 1.2, 0]], ['CAM 2  LOBBY', [-15.5, 3.0, -7.5], [-24, 0.6, 1]], ['CAM 3  STORAGE', [-18.5, 3.0, -12.5], [-27, 0.4, -22]],
  ['CAM 4  SERVERS', [16.8, 3.0, -1.6], [28, 0.4, -3.2]], ['CAM 5  GARAGE', [-19.5, -2.0, 10.5], [2, -5, 24]], ['CAM 6  OFFICES', [0.5, 3.0, 13.4], [0, 0.4, 30]]];
function m2Feeds() {
  var W = 256, H = 112, cv = document.createElement('canvas'), g; cv.width = 768; cv.height = 224; g = cv.getContext('2d');
  M2FEED.rt = new THREE.WebGLRenderTarget(W * 3, H * 2, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false });
  M2FEED_SPOTS.forEach(function (s, k) {
    var c = new THREE.PerspectiveCamera(72, W / H, 0.1, 60); c.position.set(s[1][0] * M2S, s[1][1] * M2S, s[1][2] * M2S); c.lookAt(s[2][0] * M2S, s[2][1] * M2S, s[2][2] * M2S); c.updateMatrixWorld(true);
    var tx = k % 3, ty = 1 - Math.floor(k / 3); M2FEED.cams.push({ cam: c, x: tx * W, y: ty * H });
    g.font = '600 15px "Urbanist", sans-serif'; g.fillStyle = 'rgba(0,0,0,0.55)'; g.fillRect(tx * W + 6, (1 - ty) * H + 6, g.measureText(s[0]).width + 30, 22);
    g.fillStyle = '#e6ece6'; g.fillText(s[0], tx * W + 24, (1 - ty) * H + 22); g.fillStyle = '#e0322a'; g.beginPath(); g.arc(tx * W + 15, (1 - ty) * H + 17, 4, 0, 6.3); g.fill();
  });
  var lab = new THREE.CanvasTexture(cv); lab.minFilter = THREE.LinearFilter; lab.generateMipmaps = false;
  M2FEED.mat = new THREE.ShaderMaterial({ uniforms: { uMap: { value: M2FEED.rt.texture }, uLab: { value: lab }, uT: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: ['uniform sampler2D uMap; uniform sampler2D uLab; uniform float uT; varying vec2 vUv;',
      'float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }',
      'void main(){ vec3 c = texture2D(uMap, vUv).rgb; float l = dot(c, vec3(0.3, 0.59, 0.11));',
      '  vec3 col = mix(vec3(l), c, 0.35) * vec3(0.9, 1.0, 0.92) * 1.6 + 0.03;                                /* washed-out, a little green, brightened like a cheap camera */',
      '  col *= 0.88 + 0.12 * sin(vUv.y * 900.0); col += (h(vUv * 300.0 + uT) - 0.5) * 0.06;                  /* scan lines and grain */',
      '  vec4 L = texture2D(uLab, vUv); col = mix(col, L.rgb, L.a);',
      '  gl_FragColor = vec4(col, 1.0); }'].join('\n') });
  for (var i = 0; i < 3; i++) for (var j = 0; j < 2; j++) {
    var k = (1 - j) * 3 + (2 - i), f = M2FEED.cams[k], geo = new THREE.PlaneGeometry(1.04, 0.44), uv = geo.attributes.uv;
    for (var q = 0; q < uv.count; q++) uv.setXY(q, (f.x + uv.getX(q) * W) / (W * 3), (f.y + uv.getY(q) * H) / (H * 2));
    var m = new THREE.Mesh(geo, M2FEED.mat); m.position.set((4.6 + i * 1.4) * M2S, (1.25 + j * 0.62) * M2S, (32.74 - 0.012) * M2S); m.rotation.y = Math.PI; m.scale.setScalar(M2S); EX.world.add(m);
  }
}
function m2FeedStep(p, dt) {                                  /* one camera's picture per few frames, only with you in the room */
  if (!M2FEED.rt || p.distanceTo(M2FEED.at) > 11) return;
  M2FEED.t += dt; M2FEED.mat.uniforms.uT.value = M2FEED.t % 10;
  if (++M2FEED.n % 3) return;
  var f = M2FEED.cams[M2FEED.i = (M2FEED.i + 1) % M2FEED.cams.length], R = renderer, xrOn = R.xr.enabled, prev = R.getRenderTarget(), rt = M2FEED.rt;
  M2VIS.at = -2; m2Cull(f.cam.position);
  try { R.xr.enabled = false; rt.viewport.set(f.x, f.y, 256, 112); rt.scissor.set(f.x, f.y, 256, 112); rt.scissorTest = true; R.setRenderTarget(rt); R.clear(); R.render(scene, f.cam); } catch (e) { problem('cameras', e); }
  rt.scissorTest = false; R.setRenderTarget(prev); R.xr.enabled = xrOn;
  M2VIS.at = -2; m2Cull(p);
}
var M2HID = false, m2Step0 = pgStep, M2CP = V(0, 0, 0);
pgStep = function (dt) {
  m2Step0(dt); if (!M2HID && CR.ready) { M2HID = true; PG.guns.forEach(function (g) { if (!g.fromCrate) g.obj.visible = false; }); }      /* the patterns are never drawn */
  var me = typeof XRG !== 'undefined' && XRG.on ? toWorld(XRG.headLocal, M2CP) : camera.position; m2Cull(me); m2FeedStep(me, dt || 0.016);
};
function pgFloor(x, z, y) {                                   /* Sanctum: the first solid surface straight under a falling thing */
  if (!XRG.col) return y < -50 ? y : 0;
  M2R.o.set(x, y + 0.05, z); var t = m2Ray(M2R.o, M2R.d || (M2R.d = V(0, -1, 0)), 40); return t >= 40 ? -100 : y + 0.05 - t;
}
function m2PickSpawn() {
  if (typeof XRG === 'undefined' || !M2SPAWNS.length) return;
  var q = /[?&]spawn=(\d+)/.exec(location.search), i = q ? Math.min(M2SPAWNS.length - 1, +q[1]) : Math.floor(Math.random() * M2SPAWNS.length), s = M2SPAWNS[i];
  XRG.spawn = { pos: s.p.clone(), yaw: s.yaw }; window.__m2spawn = i;
}
var SCENE = {
  what: 'Sanctum look test', sub: 'Underground, three levels', first: 'hall', sky: 0x020203,
  spots: M2_SPOTS,
  build: function (world, step) {
    step('texture pack', function () { extTextures(); m2Textures(); m2SignTextures(); plateTextures(); });
    step('map two', function () { m2Build(world); m2PickSpawn(); m2Guns(); m2Feeds(); if (typeof kpInit === 'function') kpInit(); if (window.__m2) window.__m2.world = world; });
    this.flicker = []; useLights(ARENA_LIGHTS);
    return [];
  },
  frame: function (dt) { EX.t += dt || 0.016; camera.far = 150; camera.updateProjectionMatrix(); pgStep(dt || 0.016); }
};
if (window.__manual || window.__xrtest) { window.__m2at = m2ZoneAt; window.__m2pvs = M2PVS; }
if (window.__manual || window.__xrtest) window.__m2 = { zones: M2ZONES, ray: m2Ray, nearest: function (x, y, z, r) { return nearest(x, y, z, r); }, buildCollision: buildCollision, world: null };
if (window.__manual || window.__xrtest) { window.__ext = { EX: EX, renderer: renderer, scene: scene, spawns: M2SPAWNS, S: M2S, cr: CR, pg: PG }; window.__pg = PG; window.__pgX = typeof XRG !== 'undefined' ? XRG : null; }
