/* ================================================================== */
/* The warlord's villa, and what he has filled his fort with.          */
/* Walls here are built with real openings: arches you can see into,   */
/* windows set back in the thickness of the wall.                      */
/* ================================================================== */
function villaTextures() {
  var q = rand(1701), k;
  function cv(w, h, fn, wrap) { var c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); var t = smoothTex(new T.CanvasTexture(c)); if (wrap) t.wrapS = t.wrapT = T.RepeatWrapping; t.userData = { w: w, h: h }; return t; }
  TEX.streak = cv(32, 128, function (g, w, h) {             /* where rain has run down a wall from a spout */
    g.clearRect(0, 0, w, h);
    for (k = 0; k < 7; k++) { var x = 6 + q() * 20, len = h * (0.35 + q() * 0.65), gr = g.createLinearGradient(0, 0, 0, len); gr.addColorStop(0, 'rgba(46,32,20,0.5)'); gr.addColorStop(1, 'rgba(46,32,20,0)'); g.fillStyle = gr; g.fillRect(x, 0, 2 + q() * 4, len); }
  });
  TEX.net = cv(64, 64, function (g, w, h) {                 /* a camouflage net: knotted strands with rags tied in */
    g.clearRect(0, 0, w, h); g.strokeStyle = '#4a4630'; g.lineWidth = 1.6;
    for (k = -64; k < 64; k += 8) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + 64, 64); g.stroke(); g.beginPath(); g.moveTo(k + 64, 0); g.lineTo(k, 64); g.stroke(); }
    for (k = 0; k < 46; k++) { g.fillStyle = ['#6b6240', '#857a52', '#4d4a30', '#978b62'][k % 4]; g.save(); g.translate(q() * w, q() * h); g.rotate(q() * 3.14); g.fillRect(-5, -2.5, 10 + q() * 5, 5); g.restore(); }
  }, true);
  TEX.canvasT = cv(64, 64, function (g, w, h) {             /* old tent canvas */
    g.fillStyle = '#7d7658'; g.fillRect(0, 0, w, h);
    for (k = 0; k < 10; k++) { g.fillStyle = k % 2 ? 'rgba(50,46,30,0.2)' : 'rgba(170,160,120,0.16)'; g.beginPath(); g.ellipse(q() * w, q() * h, 6 + q() * 14, 4 + q() * 8, q() * 3, 0, 7); g.fill(); }
    for (k = 0; k < w; k += 3) { g.fillStyle = 'rgba(30,26,16,0.08)'; g.fillRect(k, 0, 1, h); }
    g.strokeStyle = 'rgba(40,34,22,0.45)'; g.lineWidth = 1; g.strokeRect(20, 30, 12, 10); g.beginPath(); g.moveTo(20, 30); g.lineTo(32, 40); g.stroke();      /* a patch sewn on */
  }, true);
}
var villaMats_ = streetMats;
streetMats = function () {
  function mat(o) { o.snap = false; return roomMat(o); }
  var m = villaMats_();
  m.streakD = mat({ tex: TEX.streak, blend: true, offset: true, two: true }); m.netC = mat({ tex: TEX.net, tile: 0.9, cut: true, two: true }); m.tentC = mat({ tex: TEX.canvasT, tile: 1.1, two: true });
  m.plinth = mat({ tex: TEX.adobe, tile: 2.4, color: 0x9a8a72, grime: 0.7 }); m.redC2 = mat({ color: 0x8c261e, two: true });
  return m;
};

/* ---------------- a wall with openings in it ---------------- */
/* o: p [x, z] where the outer face starts, n [nx, nz] the way it faces, len, y0, y1, t thickness, key, ops.            */
/* An opening: u (its middle, along the wall), w, y (its foot), h, arch, kind 'open' | 'win' | 'door' | 'slit' | 'niche', */
/* and lit, bars, shut (-1, 1 or 2), sill.                                                                               */
function facade(o) {
  var px = o.p[0], pz = o.p[1], nx = o.n[0], nz = o.n[1], tx = nz, tz = -nx, t = o.t || 0.4, key = o.key || 'adobeH', y0 = o.y0, y1 = o.y1, ry = Math.atan2(-tz, tx), u = 0;
  var ops = (o.ops || []).slice().sort(function (a, b) { return a.u - b.u; });
  function P(uu, y, d) { return V(px + tx * uu - nx * d, y, pz + tz * uu - nz * d); }
  function solid(u0, u1, ya, yb, k, d0, d1) { if (u1 - u0 < 0.005 || yb - ya < 0.005) return; d0 = d0 || 0; d1 = d1 === undefined ? t : d1; box(k || key, P((u0 + u1) / 2, (ya + yb) / 2, (d0 + d1) / 2), u1 - u0, yb - ya, d1 - d0, ry, o.top); }
  ops.forEach(function (op) {
    var a = op.u - op.w / 2, b = op.u + op.w / 2, top = op.y + op.h, r = op.w / 2, ys = op.arch ? top - r : top, k, n = 8;
    function arcY(uu) { return op.arch ? ys + Math.sqrt(Math.max(0, r * r - (uu - op.u) * (uu - op.u))) : top; }
    solid(u, a, y0, y1); u = b; solid(a, b, y0, op.y);
    if (op.arch) {                                         /* the masonry over an arch: a fan of pieces from the curve up to the top of the wall */
      for (k = 0; k < n; k++) {
        var a0 = Math.PI * k / n, a1 = Math.PI * (k + 1) / n, am = (a0 + a1) / 2, ua = op.u + r * Math.cos(a0), ub = op.u + r * Math.cos(a1), ya = ys + r * Math.sin(a0), yb = ys + r * Math.sin(a1);
        var mid = P((ua + ub) / 2, (ya + y1) / 2, t / 2);
        quad(key, P(ua, ya, 0), P(ub, yb, 0), P(ub, y1, 0), P(ua, y1, 0), mid); quad(key, P(ua, ya, t), P(ub, yb, t), P(ub, y1, t), P(ua, y1, t), mid);
        quad(key, P(ua, ya, 0), P(ub, yb, 0), P(ub, yb, t), P(ua, ya, t), P(op.u + (r + 0.2) * Math.cos(am), ys + (r + 0.2) * Math.sin(am), t / 2));
      }
      quad(o.top || key, P(a, y1, 0), P(b, y1, 0), P(b, y1, t), P(a, y1, t), P(op.u, y1 - 0.3, t / 2));
    } else solid(a, b, top, y1);
    if (op.kind === 'win' || op.kind === 'slit') {
      var pk = op.lit ? 'winLit' : (op.kind === 'slit' ? 'dark' : 'winDark'), d = t - 0.03;
      quadUV(pk, P(a, op.y, d), P(b, op.y, d), P(b, top, d), P(a, top, d), 0, 0, 1, 1);
      if (op.kind === 'win') {
        box('woodS', P(op.u, (op.y + top) / 2, t - 0.07), 0.055, op.h, 0.05, ry); if (op.arch) box('woodS', P(op.u, ys, t - 0.07), op.w, 0.055, 0.05, ry);
        if (op.sill !== false) box('adobeTop', P(op.u, op.y - 0.05, -0.02), op.w + 0.26, 0.1, 0.22, ry);
        if (op.bars) for (k = 1; k < 4; k++) { var bu = a + op.w * k / 4; pipe('steelK', [P(bu, op.y, 0.13), P(bu, arcY(bu), 0.13)], 0.014, 4); }
        if (op.shut) [-1, 1].forEach(function (s) { if (op.shut === 2 || op.shut === s) box('boards', P(op.u + s * (op.w * 0.75 + 0.02), (op.y + ys) / 2, -0.03), op.w / 2, ys - op.y, 0.04, ry); });
      }
    } else if (op.kind === 'door') {
      box('boards', P(op.u, (op.y + ys) / 2, t - 0.1), op.w, ys - op.y, 0.07, ry); box('steelK', P(op.u + op.w * 0.32, op.y + 1.05, t - 0.15), 0.05, 0.16, 0.03, ry);
      [0.35, 1.45].forEach(function (h) { if (op.y + h < ys) box('steelK', P(op.u, op.y + h, t - 0.14), op.w, 0.07, 0.015, ry); });      /* iron straps */
      if (op.arch) { quadUV(op.lit ? 'winLit' : 'winDark', P(a, ys, t - 0.06), P(b, ys, t - 0.06), P(b, top, t - 0.06), P(a, top, t - 0.06), 0, 0, 1, 0.6); box('woodS', P(op.u, ys, t - 0.09), op.w, 0.1, 0.1, ry); [-0.5, 0, 0.5].forEach(function (f) { pipe('woodS', [P(op.u, ys, t - 0.1), P(op.u + r * Math.sin(f) * 0.98, ys + r * Math.cos(f) * 0.98, t - 0.1)], 0.02, 4); }); }
    } else if (op.kind === 'niche') solid(a, b, op.y, top, o.nicheKey || 'adobe', 0.16, t);
  });
  solid(u, o.len, y0, y1);
}
function wallP(p, n) { var tx = n[1], tz = -n[0]; return function (u, y, out) { return V(p[0] + tx * u + n[0] * (out || 0), y, p[1] + tz * u + n[1] * (out || 0)); }; }
function merlons(p, n, len, y, t, key, seed, w, gap) {     /* the teeth along a parapet, weathered: some low, some gone */
  var P = wallP(p, n), q = rand(seed), ry = Math.atan2(n[0], n[1]), u;
  for (u = 0.12; u + w <= len - 0.08; u += w + gap) { var h = 0.34 + q() * 0.16, r = q(); if (r < 0.1) continue; if (r < 0.24) h *= 0.45; box(key, P(u + w / 2, y + h / 2, -t / 2), w, h, t, ry, 'adobeTop'); }
}
function buttress(p, n, u, w, d0, d1, h, key) {            /* a pier against a wall, thick at the foot and leaning in */
  var P = wallP(p, n), a = u - w / 2, b = u + w / 2, inn = P(u, h * 0.4, -0.3);
  quad(key, P(a, -0.1, d0), P(b, -0.1, d0), P(b, h, d1), P(a, h, d1), inn); quad('adobeTop', P(a, h, d1), P(b, h, d1), P(b, h + 0.28, 0), P(a, h + 0.28, 0), inn);
  quad(key, P(a, -0.1, 0), P(a, -0.1, d0), P(a, h, d1), P(a, h + 0.28, 0), inn); quad(key, P(b, -0.1, 0), P(b, -0.1, d0), P(b, h, d1), P(b, h + 0.28, 0), inn);
}
function vigas(p, n, u0, u1, y, step, out) { var P = wallP(p, n), u; for (u = u0; u <= u1 + 0.01; u += step) rod('woodS', P(u, y, -0.05), P(u, y, out), 0.075, 6); }      /* roof beams' ends, sticking out of a wall */
function course(p, n, u0, u1, y, h, out, key) { var P = wallP(p, n); box(key || 'adobeTop', P((u0 + u1) / 2, y + h / 2, out / 2 - 0.02), u1 - u0, h, out + 0.04, Math.atan2(n[0], n[1])); }      /* a band of brick standing proud of the wall */
function spout(p, n, u, y, len) {                          /* a wooden gutter through the parapet, and the stain under it */
  var P = wallP(p, n); rod('woodS', P(u, y, -0.2), P(u, y - 0.06, 0.5), 0.07, 6);
  quadUV('streakD', P(u - 0.3, y - len, 0.014), P(u + 0.3, y - len, 0.014), P(u + 0.3, y - 0.05, 0.014), P(u - 0.3, y - 0.05, 0.014), 0, 0, 1, 1);
}
function sagSheet(key, c, nu, nv, sag, su, sv) {           /* cloth or net hung from four corners, sagging in the middle. c: four corners, round the edge */
  function at(u, v) { var a = c[0].clone().lerp(c[1], u), b = c[3].clone().lerp(c[2], u), p = a.lerp(b, v); p.y -= sag * Math.sin(Math.PI * u) * Math.sin(Math.PI * v) + sag * 0.35 * (Math.sin(Math.PI * u) * (v < 0.02 || v > 0.98 ? 1 : 0) + Math.sin(Math.PI * v) * (u < 0.02 || u > 0.98 ? 1 : 0)); return p; }
  var i, j; for (i = 0; i < nu; i++) for (j = 0; j < nv; j++) quadUV(key, at(i / nu, j / nv), at((i + 1) / nu, j / nv), at((i + 1) / nu, (j + 1) / nv), at(i / nu, (j + 1) / nv), i / nu * su, j / nv * sv, (i + 1) / nu * su, (j + 1) / nv * sv);
}
function lattice(cx, y0, cz, h, r0, r1) {                   /* a radio mast: three legs laced together */
  var n = 8, j, k; function L(j, u) { var r = r0 + (r1 - r0) * u, a = (j % 3) * 2.0944 + 0.5; return V(cx + Math.sin(a) * r, y0 + h * u, cz + Math.cos(a) * r); }
  for (j = 0; j < 3; j++) { pipe('steelK', [L(j, 0), L(j, 1)], 0.024, 4); for (k = 0; k < n; k++) { pipe('steelK', [L(j, k / n), L(j + 1, (k + 1) / n)], 0.011, 3); pipe('steelK', [L(j, (k + 1) / n), L(j + 1, (k + 1) / n)], 0.011, 3); } }
  pipe('steelK', [V(cx, y0 + h, cz), V(cx, y0 + h + 1.7, cz)], 0.012, 4); [0.55, 0.8].forEach(function (u) { pipe('steelK', [V(cx - 0.5, y0 + h * u, cz), V(cx + 0.5, y0 + h * u, cz)], 0.012, 4); });
}
function tent(x, z, ry, len, wid, h) {                     /* a ridge tent: door flaps parted, a bedroll inside, ropes pegged out */
  var M = xf(x, 0, z, 0, ry, 0), hl = len / 2, hw = wid / 2; function W(lx, ly, lz) { return V(lx, ly, lz).applyMatrix4(M); }
  var mid = W(0, 0.3, 0);
  quad('tentC', W(-hl, 0, hw), W(hl, 0, hw), W(hl, h, 0), W(-hl, h, 0), mid); quad('tentC', W(-hl, 0, -hw), W(hl, 0, -hw), W(hl, h, 0), W(-hl, h, 0), mid); tri('tentC', W(-hl, 0, hw), W(-hl, 0, -hw), W(-hl, h, 0), mid);
  tri('tentC', W(hl, 0, hw), W(hl, 0, hw * 0.3), W(hl, h, 0), mid); tri('tentC', W(hl, 0, -hw), W(hl, 0, -hw * 0.3), W(hl, h, 0), mid);
  [hl + 0.03, -hl - 0.03].forEach(function (lx) { pipe('woodS', [W(lx, 0, 0), W(lx, h + 0.14, 0)], 0.03, 5); });
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(function (c) { pipe('ropeT', [W(c[0] * hl, h, 0), W(c[0] * (hl + 0.95), 0.03, c[1] * 0.55)], 0.008, 3); pipe('woodS', [W(c[0] * (hl + 0.95), 0, c[1] * 0.55), W(c[0] * (hl + 1.02), 0.16, c[1] * 0.58)], 0.016, 4); });
  rod('clothC', W(-0.6, 0.1, 0.12), W(0.6, 0.1, 0.12), 0.1, 7); box('clothA', W(0, 0.02, -0.3), 1.5, 0.03, 0.6, ry); shadow(x, z, 0, len * 0.75);
}
function leanGun(x, z, ry, tilt) { var M = gunAt(xf(x, 0, z, 0, ry, 0), V(0, 0.32, 0), V(0, 0.95, -tilt), V(0, tilt, 0.95), 0.6); RD.gun.children.forEach(function (c) { put(c.userData.key, c.geometry, M, false); }); }      /* a rifle stood on its butt, leaning on something */

/* ---------------- the villa ---------------- */
function villa(group, plates) {
  var L = RAID_LIGHTS.lamps, k, WN = 1.0;
  function aw(u, y, lit, extra) { var o = { u: u, w: WN, y: y, h: 1.55, arch: true, kind: 'win', lit: lit }; if (extra) Object.keys(extra).forEach(function (e) { o[e] = extra[e]; }); return o; }
  /* the main block: two floors, a roof you can stand on behind a toothed parapet */
  slabB('dark', -7.6, 5.6, 0, 7.0, -12.6, -4.9, 'adobeTop');
  var F = [-8, -4.5], Fn = [0, 1], Bk = [6, -13], Bn = [0, -1], Lf = [-8, -13], Ln = [-1, 0], Rt = [6, -4.5], Rn = [1, 0];
  var AX = [-5.97, -3.88, 0.28, 2.37];                     /* where the porch's arches leave the front windows in view */
  facade({ p: F, n: Fn, len: 14, y0: 0, y1: 4.0, ops: [{ u: 6.2, w: 1.5, y: 0.3, h: 2.75, arch: true, kind: 'door', lit: true }].concat(AX.map(function (x, i) { return aw(x + 8, 1.3, i !== 1, { bars: true, h: 1.6 }); })) });
  facade({ p: F, n: Fn, len: 14, y0: 4.0, y1: 7.8, ops: [{ u: 6.2, w: 1.3, y: 4.1, h: 2.35, arch: true, kind: 'door', lit: false }].concat(AX.map(function (x, i) { return aw(x + 8, 4.85, i === 1 || i === 2, { shut: i === 0 ? 1 : i === 3 ? -1 : 0 }); })) });
  facade({ p: Bk, n: Bn, len: 14, y0: 0, y1: 4.0, ops: [1.6, 6.75, 9.3].map(function (u) { return { u: u, w: 0.24, y: 1.7, h: 0.85, kind: 'slit' }; }) });
  facade({ p: Bk, n: Bn, len: 14, y0: 4.0, y1: 7.8, ops: [3, 5.5, 8, 10.5].map(function (u, i) { return aw(u, 4.85, i === 2, { shut: i === 0 ? 2 : 0 }); }) });
  facade({ p: Lf, n: Ln, len: 8.5, y0: 0, y1: 4.0, ops: [{ u: 2.4, w: 0.8, y: 1.6, h: 1.0, kind: 'win', bars: true, lit: true }, { u: 5.0, w: 0.8, y: 1.6, h: 1.0, kind: 'win', bars: true }] });
  facade({ p: Lf, n: Ln, len: 8.5, y0: 4.0, y1: 7.8, ops: [aw(2.4, 4.85, false, { shut: 1 }), aw(5.0, 4.85, true)] });
  facade({ p: Rt, n: Rn, len: 8.5, y0: 0, y1: 4.0, ops: [] });
  facade({ p: Rt, n: Rn, len: 8.5, y0: 4.0, y1: 7.8, ops: [aw(3.0, 4.85, true), aw(5.0, 4.85, false, { shut: -1 }), { u: 7.0, w: 1.0, y: 4.0, h: 2.1, kind: 'door' }] });
  merlons(F, Fn, 14, 7.8, 0.4, 'adobeH', 201, 0.8, 0.75); merlons(Bk, Bn, 14, 7.8, 0.4, 'adobeH', 203, 0.8, 0.75); merlons(Lf, Ln, 8.5, 7.8, 0.4, 'adobeH', 205, 0.8, 0.75); merlons(Rt, Rn, 8.5, 7.8, 0.4, 'adobeH', 207, 0.8, 0.75);
  course(Bk, Bn, 0, 14, 3.92, 0.16, 0.08); course(Lf, Ln, 0, 8.5, 3.92, 0.16, 0.08); course(Rt, Rn, 1.6, 8.5, 3.92, 0.16, 0.08); course(F, Fn, 11.6, 14, 3.92, 0.16, 0.08);
  course(F, Fn, 0, 14, 6.86, 0.12, 0.06); course(Bk, Bn, 0, 14, 6.86, 0.12, 0.06); course(Lf, Ln, 0, 8.5, 6.86, 0.12, 0.06); course(Rt, Rn, 0, 8.5, 6.86, 0.12, 0.06);
  vigas(F, Fn, 0.9, 13.3, 6.6, 0.95, 0.32); vigas(Bk, Bn, 0.9, 13.3, 6.6, 0.95, 0.32); vigas(Lf, Ln, 0.7, 6.3, 6.6, 0.95, 0.3); vigas(Rt, Rn, 2.2, 8, 6.6, 0.95, 0.3);
  spout(Bk, Bn, 4.3, 7.0, 3.2); spout(Bk, Bn, 11.6, 7.0, 2.6); spout(Lf, Ln, 3.7, 7.0, 3.4); spout(Rt, Rn, 4.0, 7.0, 2.2); spout(F, Fn, 12.9, 7.0, 2.4);
  buttress(Bk, Bn, 6.9, 13.8, 0.34, 0.03, 0.95, 'plinth'); buttress(Lf, Ln, 3.4, 6.8, 0.34, 0.03, 0.95, 'plinth');       /* the wall's foot, splayed */
  buttress(Bk, Bn, 4.2, 1.1, 1.0, 0.35, 5.2, 'adobeH'); buttress(Bk, Bn, 11.9, 1.1, 1.0, 0.35, 5.2, 'adobeH'); buttress(Lf, Ln, 0.9, 1.1, 0.95, 0.35, 4.6, 'adobeH');
  patch(1.8, 2.9, -13, 0, -1, 1.6, 1.1); patch(-5.8, 1.6, -13, 0, -1, 1.8, 1.3); patch(-8, 2.9, -6.6, -1, 0, 1.5, 1.1); patch(6, 5.9, -8.5, 1, 0, 0.8, 0.7);

  /* the porch: five arches on thick piers, lamplit inside, its roof the balcony */
  slabB('plinth', -7.4, 3.8, 0, 0.3, -4.5, -1.75, 'adobeTop'); slabB('plinth', -3.2, -0.4, 0, 0.2, -1.75, -1.4, 'adobeTop'); slabB('plinth', -3.4, -0.2, 0, 0.1, -1.4, -1.05, 'adobeTop');
  var PA = [], pw = (10.8 - 5 * 1.7) / 6; for (k = 0; k < 5; k++) PA.push({ u: pw + 0.85 + k * (1.7 + pw), w: 1.7, y: 0.3, h: 2.95, arch: true, kind: 'open' });
  facade({ p: [-7.2, -2.0], n: [0, 1], len: 10.8, y0: 0.3, y1: 3.9, t: 0.5, ops: PA });
  facade({ p: [3.6, -2.0], n: [1, 0], len: 2.5, y0: 0.3, y1: 3.9, t: 0.5, ops: [{ u: 1.25, w: 1.5, y: 0.3, h: 2.85, arch: true, kind: 'open' }] });
  for (k = 0; k < 6; k++) course([-7.2, -2.0], [0, 1], k * (1.7 + pw) - 0.03, k * (1.7 + pw) + pw + 0.03, 2.35, 0.1, 0.07);      /* a ledge on each pier, where the arches spring */
  course([-7.2, -2.0], [0, 1], 0, 10.8, 3.56, 0.12, 0.07);
  slabB('adobeH', -7.2, 3.85, 3.9, 4.1, -4.5, -1.72, 'adobeTop'); for (k = 0; k < 12; k++) rod('woodS', V(-6.7 + k * 0.92, 3.8, -4.5), V(-6.7 + k * 0.92, 3.8, -1.52), 0.07, 6);
  lampBulb(group, V(-1.8, 3.42, -3.2), 0.06, L[5], 0xffd9a0); lampHalo(group, V(-1.8, 3.42, -3.2), 1.2, L[5], 0xffb870); pipe('wire', [V(-1.8, 3.74, -3.2), V(-1.8, 3.47, -3.2)], 0.006, 3); decal('poolO', V(-1.8, 0.32, -3.1), 6, 2.4, 0); decal('poolO', V(-1.8, 0.02, -0.4), 7, 3, 0);
  box('boards', V(1.3, 0.55, -4.0), 1.5, 0.06, 0.45, 0); [0.65, 1.95].forEach(function (x) { box('woodS', V(x, 0.42, -4.0), 0.07, 0.24, 0.4, 0); }); turned('galv', V(-5.4, 0.3, -4.0), [[0.2, 0], [0.26, 0.5], [0.22, 0.56], [0, 0.56]], 9, 0); bottle(1.0, -4.0, 0.58); bottle(1.6, -3.95, 0.58, 0.4);      /* a bench, a water jar */
  crate(V(4.5, 0, -1.0), 0.55, 0.2); crate(V(5.1, 0, -1.25), 0.5, 0.5); crate(V(4.7, 0.56, -1.1), 0.45, 0.4);

  /* the balcony: a rail of posts, rugs thrown over it, a sandbagged gun position, an awning over the door */
  var by = 4.1, rail = [[-7.1, -1.85], [3.72, -1.85], [3.72, -4.4]];
  for (k = 0; k < 10; k++) box('woodS', V(-7.1 + k * 1.2, by + 0.5, -1.85), 0.08, 1.0, 0.08, 0); [-2.7, -3.55].forEach(function (z) { box('woodS', V(3.72, by + 0.5, z), 0.08, 1.0, 0.08, 0); });
  [1.0, 0.55].forEach(function (h, i) { pipe('woodS', [V(rail[0][0], by + h, rail[0][1]), V(rail[1][0], by + h, rail[1][1]), V(rail[2][0], by + h, rail[2][1])], i ? 0.022 : 0.036, 5); });
  [['clothA', -6.3, 1.0], ['clothC', 1.9, 1.2]].forEach(function (c) { quad(c[0], V(c[1], by + 1.04, -1.9), V(c[1] + c[2], by + 1.04, -1.9), V(c[1] + c[2], by + 0.25, -1.78), V(c[1], by + 0.3, -1.78), V(c[1], by, -4)); quad(c[0], V(c[1], by + 1.04, -1.9), V(c[1] + c[2], by + 1.04, -1.9), V(c[1] + c[2], by + 0.6, -2.0), V(c[1], by + 0.62, -2.0), V(c[1], by + 3, 2)); });
  sandbags([[-3.4, -2.12], [-0.2, -2.12]], 4, 211, by); sandbags([[-3.5, -2.2], [-3.5, -3.0]], 3, 213, by); ammoCrate(0.6, by, -2.6, 0.3, true, plates);
  [-3.5, -0.1].forEach(function (x) { pipe('woodS', [V(x, by, -2.5), V(x, by + 2.1, -2.5)], 0.035, 5); }); sagSheet('tentC', [V(-3.6, by + 2.12, -2.45), V(0, by + 2.12, -2.45), V(0, by + 2.75, -4.5), V(-3.6, by + 2.75, -4.5)], 4, 3, 0.16, 3, 1.5);
  lampBulb(group, V(1.3, 6.5, -4.22), 0.06, L[6], 0xffd9a0); lampHalo(group, V(1.3, 6.5, -4.22), 1.2, L[6], 0xffb870); box('steelK', V(1.3, 6.62, -4.36), 0.08, 0.08, 0.3, 0);

  /* the stair tower: the tall corner, an open lookout under a dome, his flag on top */
  var TX0 = -10.6, TX1 = -7.2, TZ0 = -5.0, TZ1 = -1.6, TCX = -8.9, TCZ = -3.3, tf = [TX0, TZ1], tb = [TX1, TZ0], tl = [TX0, TZ0], tr = [TX1, TZ1], TH = 10.8;
  slabB('dark', TX0 + 0.35, TX1 - 0.35, 0, 8.3, TZ0 + 0.35, TZ1 - 0.35, 'adobeTop');
  facade({ p: tf, n: [0, 1], len: 3.4, y0: 0, y1: 3.7, t: 0.35, ops: [{ u: 1.7, w: 1.1, y: 0, h: 2.45, arch: true, kind: 'door', lit: true }] });
  facade({ p: tf, n: [0, 1], len: 3.4, y0: 3.7, y1: 8.3, t: 0.35, ops: [{ u: 1.7, w: 0.9, y: 5.0, h: 1.5, arch: true, kind: 'win', lit: true }] });
  facade({ p: tl, n: [-1, 0], len: 3.4, y0: 0, y1: 8.3, t: 0.35, ops: [{ u: 1.1, w: 0.24, y: 2.0, h: 0.9, kind: 'slit' }, { u: 2.3, w: 0.24, y: 5.3, h: 0.9, kind: 'slit', lit: true }] });
  facade({ p: tb, n: [0, -1], len: 3.4, y0: 0, y1: 8.3, t: 0.35, ops: [{ u: 1.7, w: 0.24, y: 5.6, h: 0.9, kind: 'slit' }] }); facade({ p: tr, n: [1, 0], len: 3.4, y0: 0, y1: 3.7, t: 0.35, ops: [] }); facade({ p: tr, n: [1, 0], len: 3.4, y0: 3.7, y1: 8.3, t: 0.35, ops: [{ u: 1.6, w: 0.9, y: 4.1, h: 2.0, kind: 'door' }] });
  [[tf, [0, 1]], [tl, [-1, 0]], [tb, [0, -1]], [tr, [1, 0]]].forEach(function (f, i) {
    facade({ p: f[0], n: f[1], len: 3.4, y0: 8.3, y1: TH, t: 0.35, ops: [{ u: 1.7, w: 1.7, y: 8.95, h: 1.5, arch: true, kind: 'open' }] });
    course(f[0], f[1], 0, 3.4, 8.2, 0.16, 0.1); course(f[0], f[1], -0.08, 3.48, TH - 0.02, 0.16, 0.12); vigas(f[0], f[1], 0.5, 2.9, 7.85, 0.8, 0.26);
    if (i < 3) buttress(f[0], f[1], 1.7, 3.3, 0.3, 0.03, 0.95, 'plinth');
  });
  turned('adobeH', V(TCX, TH + 0.14, TCZ), [[1.72, 0], [1.7, 0.25], [1.5, 0.75], [1.12, 1.15], [0.62, 1.42], [0.2, 1.52], [0, 1.54]], 16, 0);
  [[TX0, TZ0], [TX1, TZ0], [TX0, TZ1], [TX1, TZ1]].forEach(function (c) { var sx = c[0] === TX0 ? 0.22 : -0.22, sz = c[1] === TZ0 ? 0.22 : -0.22; box('adobeH', V(c[0] + sx, TH + 0.4, c[1] + sz), 0.44, 0.5, 0.44, 0, 'adobeTop'); turned('adobeTop', V(c[0] + sx, TH + 0.65, c[1] + sz), [[0.2, 0], [0.12, 0.2], [0, 0.34]], 6, 0); });
  pipe('woodS', [V(TCX, TH + 1.6, TCZ), V(TCX, TH + 4.3, TCZ)], 0.03, 5);
  quad('redC2', V(TCX + 0.02, TH + 4.2, TCZ), V(TCX + 1.4, TH + 4.12, TCZ - 0.2), V(TCX + 1.38, TH + 3.3, TCZ - 0.16), V(TCX + 0.02, TH + 3.4, TCZ), V(TCX + 1, TH + 3.7, TCZ - 5)); tri('redC2', V(TCX + 1.4, TH + 4.12, TCZ - 0.2), V(TCX + 2.0, TH + 3.95, TCZ - 0.08), V(TCX + 1.39, TH + 3.72, TCZ - 0.18), V(TCX + 1, TH + 3.7, TCZ - 5)); tri('redC2', V(TCX + 1.39, TH + 3.72, TCZ - 0.18), V(TCX + 1.95, TH + 3.42, TCZ - 0.04), V(TCX + 1.38, TH + 3.3, TCZ - 0.16), V(TCX + 1, TH + 3.7, TCZ - 5));
  lampBulb(group, V(TCX, 2.78, TZ1 + 0.26), 0.06, L[7], 0xffd9a0); lampHalo(group, V(TCX, 2.78, TZ1 + 0.26), 1.2, L[7], 0xffb870); box('steelK', V(TCX, 2.9, TZ1 + 0.12), 0.08, 0.08, 0.28, 0); decal('poolO', V(TCX, 0.02, TZ1 + 1.5), 4.5, 3.5, 0);
  patch(-8.9, 7.35, TZ1, 0, 1, 1.4, 0.7); patch(TX0, 3.95, TCZ, -1, 0, 1.6, 1.2); spout(tl, [-1, 0], 0.7, 8.3, 3.0);
  box('gearK', V(TCX, 8.48, TCZ + 0.6), 0.5, 0.36, 0.3, 0.2); pipe('steelK', [V(TCX - 0.15, 8.66, TCZ + 0.6), V(TCX - 0.15, 9.5, TCZ + 0.6)], 0.006, 3);      /* a radio left on the lookout's floor */

  /* the round bastion on the other corner, with the radio mast */
  var CX = 6.3, CZ = -4.2;
  turned('adobeH', V(CX, -0.1, CZ), [[2.3, 0], [2.05, 1.5], [1.92, 8.3], [2.08, 8.5], [2.08, 9.25], [1.74, 9.25], [1.74, 8.6], [0, 8.6]], 18, 0);
  for (k = 0; k < 9; k++) { var ma = k / 9 * 6.2832 + 0.2; if (k !== 6) box('adobeH', V(CX + Math.sin(ma) * 1.91, 9.3 + (k % 4 === 1 ? 0.1 : 0.2), CZ + Math.cos(ma) * 1.91), 0.66, k % 4 === 1 ? 0.2 : 0.42, 0.34, ma, 'adobeTop'); }
  [[0.5, 2.4, 0], [-0.5, 5.2, 1], [1.5, 5.9, 0], [2.4, 3.0, 0], [0.9, 7.3, 0], [2.9, 6.2, 1]].forEach(function (s) { var r = 2.05 - (s[1] - 1.4) * 0.0191 + 0.012; obox(s[2] ? 'winLit' : 'dark', xf(CX + Math.sin(s[0]) * r, s[1], CZ + Math.cos(s[0]) * r, 0, s[0], 0), 0, 0, 0, 0.2, 0.85, 0.03); obox('adobeTop', xf(CX + Math.sin(s[0]) * r, s[1] - 0.47, CZ + Math.cos(s[0]) * r, 0, s[0], 0), 0, 0, 0, 0.34, 0.07, 0.1); });
  for (k = 0; k < 14; k++) { var va = k / 14 * 6.2832; rod('woodS', V(CX + Math.sin(va) * 1.8, 8.05, CZ + Math.cos(va) * 1.8), V(CX + Math.sin(va) * 2.25, 8.05, CZ + Math.cos(va) * 2.25), 0.065, 6); }
  lattice(CX, 8.6, CZ, 6.4, 0.62, 0.14); [[3.0, 7.9, -6.0], [5.4, 7.9, -11], [8.6, 0.1, -1.3]].forEach(function (g) { pipe('wire', [V(CX, 13.6, CZ), V(g[0], g[1], g[2])], 0.007, 3); });
  sandbags([[CX - 1.2, CZ + 0.9], [CX - 0.2, CZ + 1.45], [CX + 0.9, CZ + 1.2]], 2, 221, 8.6);
  patch(CX + Math.sin(1.0) * 2.0, 3.6, CZ + Math.cos(1.0) * 2.0, Math.sin(1.0), Math.cos(1.0), 1.2, 1.0);

  /* the stair up the side of the house, to a door on the upper floor */
  for (k = 0; k < 14; k++) slabB('adobeH', 6, 7.25, 0, (k + 1) * 0.2857, -6.5 - (k + 1) * 0.3, -6.5 - k * 0.3 + 0.01, 'adobeTop');
  slabB('adobeH', 6, 7.25, 0, 4.0, -12.4, -10.7, 'adobeTop');
  var sm = V(7.35, 2, -9);                                 /* a low wall up its open side */
  quad('adobeH', V(7.25, 0, -6.5), V(7.25, 4.0, -10.7), V(7.25, 4.85, -10.7), V(7.25, 0.85, -6.5), V(9, 2, -9)); quad('adobeH', V(7.5, 0, -6.5), V(7.5, 0, -10.7), V(7.5, 4.85, -10.7), V(7.5, 0.85, -6.5), V(6, 2, -9));
  quad('adobeTop', V(7.25, 0.85, -6.5), V(7.5, 0.85, -6.5), V(7.5, 4.85, -10.7), V(7.25, 4.85, -10.7), V(7.35, 0, -9)); quad('adobeH', V(7.25, 0, -6.5), V(7.5, 0, -6.5), V(7.5, 0.85, -6.5), V(7.25, 0.85, -6.5), sm);
  slabB('adobeH', 7.25, 7.5, 0, 4.85, -12.4, -10.7, 'adobeTop'); slabB('adobeH', 6, 7.5, 0, 4.85, -12.65, -12.4, 'adobeTop');

  /* on the roof: a domed hut over the inside stair, a water tank on a stand, a shaded radio post, sandbags, washing, a dish */
  var ry0 = 7.0;
  facade({ p: [2.4, -9.9], n: [0, 1], len: 2.4, y0: ry0, y1: ry0 + 2.1, t: 0.25, ops: [{ u: 1.2, w: 0.9, y: ry0, h: 1.8, arch: true, kind: 'door' }] });
  slabB('adobeH', 2.4, 4.8, ry0, ry0 + 2.1, -12.5, -10.15, 'adobeTop'); turned('adobeH', V(3.6, ry0 + 2.1, -11.2), [[1.18, 0], [1.1, 0.3], [0.82, 0.62], [0.42, 0.82], [0, 0.88]], 14, 0);
  [[-6.4, -11.9], [-4.8, -11.9], [-6.4, -10.4], [-4.8, -10.4]].forEach(function (c) { box('woodS', V(c[0], ry0 + 0.7, c[1]), 0.1, 1.4, 0.1, 0); }); box('boards', V(-5.6, ry0 + 1.43, -11.15), 2.0, 0.07, 1.9, 0);
  pipe('woodS', [V(-6.4, ry0 + 0.2, -11.9), V(-4.8, ry0 + 1.2, -11.9)], 0.03, 4); pipe('woodS', [V(-6.4, ry0 + 0.2, -10.4), V(-4.8, ry0 + 1.2, -10.4)], 0.03, 4);
  turned('rustS', V(-5.6, ry0 + 1.47, -11.15), [[0, 0], [0.8, 0], [0.84, 0.06], [0.84, 1.3], [0.8, 1.36], [0.3, 1.5], [0, 1.52]], 14, 0); [0.35, 0.95].forEach(function (h) { turned('steelK', V(-5.6, ry0 + 1.47 + h, -11.15), [[0.85, 0], [0.86, 0.04], [0.85, 0.08]], 14, 0); });
  var sp = [V(-0.6, ry0 + 2.15, -8.6), V(2.0, ry0 + 2.3, -8.6), V(2.0, ry0 + 2.05, -6.0), V(-0.6, ry0 + 2.2, -6.0)];
  sp.forEach(function (c) { pipe('woodS', [V(c.x, ry0, c.z), V(c.x, c.y + 0.06, c.z)], 0.032, 5); }); sagSheet('tentC', sp, 4, 4, 0.22, 2.4, 2.4);
  box('boards', V(0.7, ry0 + 0.72, -7.9), 1.5, 0.05, 0.7, 0); ammoCrate(0.2, ry0, -7.9, 0, false, plates); ammoCrate(1.2, ry0, -7.9, 0.05, false, plates);
  box('gearK', V(0.5, ry0 + 0.93, -7.95), 0.5, 0.34, 0.3, 0); slabB('nvLens', 0.3, 0.4, ry0 + 0.98, ry0 + 1.02, -7.8, -7.795); pipe('steelK', [V(0.7, ry0 + 1.1, -8.05), V(0.72, ry0 + 2.0, -8.05)], 0.006, 3); box('gunP', V(1.1, ry0 + 0.79, -7.85), 0.2, 0.08, 0.14, 0.4);
  sandbags([[5.25, -6.4], [5.25, -9.2]], 3, 231, ry0); sandbags([[-7.2, -9.4], [-7.2, -7.2]], 2, 233, ry0);
  pipe('woodS', [V(-3.6, ry0, -5.3), V(-3.6, ry0 + 1.9, -5.3)], 0.03, 5); pipe('wire', sagPts(V(-3.6, ry0 + 1.85, -5.3), V(2.5, ry0 + 1.9, -9.95), 0.25, 10), 0.007, 3);
  [['clothA', 0.2, 0.7], ['clothC', 0.36, 0.5], ['clothB', 0.52, 0.8], ['clothA', 0.68, 0.55]].forEach(function (c) { var a = V(-3.6, ry0 + 1.85, -5.3).lerp(V(2.5, ry0 + 1.9, -9.95), c[1]), b = V(-3.6, ry0 + 1.85, -5.3).lerp(V(2.5, ry0 + 1.9, -9.95), c[1] + 0.09); a.y -= 0.2; b.y -= 0.21; quad(c[0], a, b, V(b.x, b.y - c[2], b.z), V(a.x, a.y - c[2], a.z), V(a.x + 3, a.y, a.z + 3)); });
  pipe('steelK', [V(-2.6, ry0, -11.6), V(-2.6, ry0 + 0.8, -11.6)], 0.035, 5); put('galv', ug().hlo, mx(new T.Matrix4(), -2.6, ry0 + 1.15, -11.75, 0.6, 0.2, 0.6, -0.95, 0.3, 0), true); pipe('steelK', [V(-2.6, ry0 + 0.95, -11.6), V(-2.75, ry0 + 1.5, -11.2)], 0.012, 4);
  [[-1.4, -5.6], [0.3, -5.6]].forEach(function (c) { obox('heloG', xf(c[0], ry0 + 0.5, c[1], -0.5, 0, 0), 0, 0, 0, 1.5, 0.04, 0.95); obox('steelK', xf(c[0], ry0 + 0.48, c[1], -0.5, 0, 0), 0, 0, 0, 1.56, 0.03, 1.01); [-0.6, 0.6].forEach(function (o) { pipe('steelK', [V(c[0] + o, ry0, c[1] - 0.38), V(c[0] + o, ry0 + 0.7, c[1] - 0.38)], 0.014, 4); }); });
}

/* ---------------- the gate, and what stands in the yard ---------------- */
function gatehouse(group) {
  var k, P = wallP([-3.3, 16.3], [0, 1]);
  facade({ p: [-3.3, 16.3], n: [0, 1], len: 6.6, y0: 0, y1: 5.4, t: 0.6, key: 'adobe', top: 'adobeTop', ops: [{ u: 3.3, w: 5.0, y: 0, h: 4.75, arch: true, kind: 'open' }] });
  merlons([-3.3, 16.3], [0, 1], 6.6, 5.4, 0.6, 'adobe', 241, 0.75, 0.7); course([-3.3, 16.3], [0, 1], 0, 6.6, 5.2, 0.14, 0.08);
  pipe('steelK', [V(-2.45, 3.36, 16.0), V(2.45, 3.36, 16.0)], 0.03, 5); for (k = -4; k <= 4; k++) pipe('steelK', [V(k * 0.52, 3.36, 16.0), V(k * 0.52, 2.25 + Math.sqrt(6.25 - k * k * 0.2704) - 0.03, 16.0)], 0.018, 4);      /* bars in the arch over the gates */
  [-2.9, 2.9].forEach(function (x, i) {                      /* his colour, hung on each pillar */
    quad('redC2', V(x - 0.3, 3.9, 16.45), V(x + 0.3, 3.9, 16.45), V(x + 0.3, 1.7, 16.47), V(x - 0.3, 1.7, 16.47), V(x, 3, 10)); tri('redC2', V(x - 0.3, 1.7, 16.47), V(x - 0.02, 1.7, 16.47), V(x - 0.3, 1.25 + i * 0.1, 16.47), V(x, 3, 10)); tri('redC2', V(x + 0.3, 1.7, 16.47), V(x + 0.02, 1.7, 16.47), V(x + 0.3, 1.3, 16.47), V(x, 3, 10)); pipe('woodS', [V(x - 0.36, 3.93, 16.46), V(x + 0.36, 3.93, 16.46)], 0.02, 4);
  });
}
function fireStep(x0, x1, seed) {                          /* a plank walk along the inside of the wall, to shoot over it from */
  var y = 2.3, n = Math.round((x1 - x0) / 2.4), k, q = rand(seed);
  box('boards', V((x0 + x1) / 2, y, 15.14), x1 - x0, 0.07, 1.16, 0);
  for (k = 0; k <= n; k++) { var x = x0 + 0.12 + (x1 - x0 - 0.24) * k / n; box('woodS', V(x, (y - 0.04) / 2, 14.64), 0.12, y - 0.04, 0.12, 0); pipe('woodS', [V(x, y - 0.1, 14.64), V(x, y - 0.1, 15.7)], 0.045, 5); if (k < n) pipe('woodS', [V(x, 1.1, 14.64), V(x + 1.0, y - 0.12, 14.64)], 0.035, 5); if (k > 0) pipe('woodS', [V(x, 1.1, 14.64), V(x - 1.0, y - 0.12, 14.64)], 0.035, 5); }
  for (k = 0; k <= n; k++) { var xr = x0 + 0.12 + (x1 - x0 - 0.24) * k / n; pipe('woodS', [V(xr, y, 14.6), V(xr, y + 0.9, 14.6)], 0.03, 5); } pipe('ropeT', sagPts(V(x0 + 0.12, y + 0.86, 14.6), V(x1 - 0.12, y + 0.86, 14.6), 0.05, 12), 0.012, 4);
}
function ladder(x, z0, z1, h) { var k, n = Math.round(h / 0.34); [-0.22, 0.22].forEach(function (o) { pipe('woodS', [V(x + o, 0, z0), V(x + o, h + 0.5, z1 + (z1 - z0) * 0.5 / h)], 0.032, 5); }); for (k = 1; k <= n; k++) { var u = k / (n + 0.5); pipe('woodS', [V(x - 0.22, h * u, z0 + (z1 - z0) * u), V(x + 0.22, h * u, z0 + (z1 - z0) * u)], 0.022, 4); } }
function fortYard(group, plates) {
  var k, I = new T.Matrix4();
  gatehouse(group);
  fireStep(-19.4, -4.4, 251); ladder(-5.2, 13.4, 14.5, 2.3); fireStep(4.3, 10.2, 253); ladder(4.9, 13.5, 14.5, 2.3);
  sandbags([[-13.5, 15.45], [-11.3, 15.45]], 2, 255, 2.34); ammoCrate(-15.2, 2.34, 15.1, 1.5, false, plates); sandbags([[6.4, 15.45], [8.2, 15.45]], 2, 257, 2.34);
  /* the broken stretch of wall, shored up */
  pipe('woodS', [V(10.0, 0, 14.0), V(10.5, 2.7, 15.72)], 0.06, 5); pipe('woodS', [V(14.6, 0, 14.1), V(14.2, 2.6, 15.72)], 0.06, 5); obox('corr', xf(15.4, 0.95, 15.3, 0.32, 0, 0), 0, 0, 0, 1.7, 1.9, 0.04); obox('corr', xf(16.9, 0.9, 15.35, 0.3, 0, 0.05), 0, 0, 0, 1.2, 1.8, 0.04);
  /* his stockpile, under a net: crates, drums, a rack of rifles */
  var nc = [V(-18.9, 2.7, -5.4), V(-13.2, 2.45, -5.2), V(-13.0, 2.6, 0.4), V(-18.9, 2.35, 0.2)];
  nc.forEach(function (c) { pipe('woodS', [V(c.x, 0, c.z), V(c.x, c.y + 0.1, c.z)], 0.045, 5); }); pipe('woodS', [V(-16, 0, -2.5), V(-16, 3.05, -2.5)], 0.05, 5);
  sagSheet('netC', nc, 6, 6, 0.3, 6, 6); nc.forEach(function (c, i) { var o = [[-1, -1], [1, -1], [1, 1], [-1, 1]][i]; pipe('ropeT', [c.clone().setY(c.y + 0.05), V(c.x + o[0] * 1.2, 0.03, c.z + o[1] * 1.1)], 0.008, 3); });
  [[-17.9, 0, -4.6, 0.05], [-17.0, 0, -4.55, -0.04], [-17.5, 0.44, -4.6, 0.1], [-16.0, 0, -4.5, 0.02], [-14.3, 0, -4.4, 1.5], [-14.3, 0, -3.3, 1.62], [-14.25, 0.44, -3.9, 1.5]].forEach(function (c, i) { ammoCrate(c[0], c[1], c[2], c[3], i === 4, plates); });
  [[-17.6, -1.2, 0.1], [-17.5, -0.6, -0.05]].forEach(function (c, i) { var M = xf(c[0], 0, c[1], 0, c[2], 0); obox('crateM', M, 0, 0.2 + i * 0, 0, 1.7, 0.4, 0.5); obox('woodS', M, -0.55, 0.2, 0.255, 0.08, 0.4, 0.014); obox('woodS', M, 0.55, 0.2, 0.255, 0.08, 0.4, 0.014); });
  obox('crateM', xf(-17.55, 0.4, -0.9, 0, 0.3, 0), 0, 0.2, 0, 1.7, 0.4, 0.5);
  [-15.9, -14.1].forEach(function (x) { box('woodS', V(x, 0.55, -0.6), 0.09, 1.1, 0.09, 0); }); pipe('woodS', [V(-15.95, 1.0, -0.6), V(-14.05, 1.0, -0.6)], 0.035, 5); pipe('woodS', [V(-15.95, 0.2, -0.75), V(-14.05, 0.2, -0.75)], 0.03, 5);
  [-15.6, -15.2, -14.8, -14.4].forEach(function (x, i) { leanGun(x, -0.3 + (i % 2) * 0.03, (i - 1.5) * 0.06, 0.3); });
  /* a mortar dug in behind sandbags */
  var mp = []; for (k = 0; k <= 9; k++) { var a = -2.2 + k / 9 * 4.4; mp.push([12.6 + Math.sin(a) * 1.35, 9.6 + Math.cos(a) * 1.35]); } sandbags(mp, 3, 261);
  turned('gunP', V(12.6, 0, 9.6), [[0, 0], [0.3, 0], [0.3, 0.04], [0.1, 0.07], [0, 0.07]], 10, 0); rod('gunP', V(12.6, 0.06, 9.6), V(12.45, 1.2, 10.15), 0.055, 8, 'dark'); pipe('gunP', [V(12.47, 0.95, 10.03), V(12.15, 0, 10.5)], 0.016, 4); pipe('gunP', [V(12.47, 0.95, 10.03), V(12.85, 0, 10.55)], 0.016, 4);
  ammoCrate(13.3, 0, 9.1, 0.9, true, plates); for (k = 0; k < 3; k++) rod('gearO', V(11.85 + k * 0.17, 0.02, 9.0), V(11.85 + k * 0.17, 0.34, 9.0), 0.04, 6, 'gunP');
  /* where his men sleep */
  turned('gunP', V(13.9, 0.5, -11.6), [[0.16, 0], [0.2, 0.2], [0.17, 0.24]], 8, 0);      /* a pot hung over the cold fire */
  [[0, 0.5], [2.1, 0.5], [4.2, 0.5]].forEach(function (c) { pipe('woodS', [V(13.9 + Math.sin(c[0]) * c[1], 0, -11.6 + Math.cos(c[0]) * c[1]), V(13.9, 0.95, -11.6)], 0.018, 4); });
}
