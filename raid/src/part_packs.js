/* ================================================================== */
/* Free models from asset packs (data in packs/pack_data.js), and the  */
/* small stuff that makes the fort look lived in: things left where    */
/* people use them, sand blown against the walls, paths worn by feet.  */
/* ================================================================== */
var packMats_ = streetMats;
function packTextures() {
  var c = document.createElement('canvas'), q = rand(2001), k; c.width = 64; c.height = 128; var g = c.getContext('2d');
  for (k = 0; k < 60; k++) { var x = 32 + (q() + q() + q() - 1.5) * 26, y = q() * 128, r = 5 + q() * 9, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(84,66,44,0.2)'); gr.addColorStop(1, 'rgba(84,66,44,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
  TEX.path = smoothTex(new T.CanvasTexture(c)); TEX.path.wrapS = TEX.path.wrapT = T.RepeatWrapping; TEX.path.userData = { w: 64, h: 128 };
  var pc = document.createElement('canvas'), n = PACK_COLOURS.length; pc.width = n; pc.height = 1; var pg = pc.getContext('2d');      /* every pack colour in one strip, so all the pack models are one surface and one draw */
  PACK_COLOURS.forEach(function (hx, i) { pg.fillStyle = '#' + hx; pg.fillRect(i, 0, 1, 1); });
  TEX.pack = new T.CanvasTexture(pc); TEX.pack.magFilter = TEX.pack.minFilter = T.NearestFilter; TEX.pack.generateMipmaps = false; TEX.pack.userData = { w: n, h: 1 };
}
streetMats = function () { var m = packMats_(); m.pathD = roomMat({ tex: TEX.path, blend: true, offset: true, two: true, snap: false }); m.driftD = roomMat({ tex: TEX.dirt, tile: 3.0, snap: false }); m.pk = roomMat({ tex: TEX.pack, gloss: 0.08, snap: false }); return m; };
var PACK_GEO = {}, _pa = new T.Vector3(), _pb = new T.Vector3(), _pc = new T.Vector3(), _pn = new T.Vector3(), _pe = new T.Vector3();
function packGeo(name) {                                  /* a model's corners and triangles, unpacked the first time it is asked for */
  if (PACK_GEO[name]) return PACK_GEO[name];
  function bytes(s) { var b = atob(s), a = new Uint8Array(b.length), i; for (i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a.buffer; }
  var P = PACK[name]; if (!P) throw new Error('no pack model called ' + name);
  return (PACK_GEO[name] = { q: P.q, h: P.h, parts: P.p.map(function (p) { return { u: (PACK_COLOURS.indexOf(p.c) + 0.5) / PACK_COLOURS.length, v: new Int16Array(bytes(p.v)), i: p.w === 4 ? new Uint32Array(bytes(p.i)) : new Uint16Array(bytes(p.i)) }; }) });
}
function prop(name, M) {                                   /* one pack model, melted into the scene. M places it: the model stands on its own origin, sized in metres */
  var G = packGeo(name), q = G.q;
  G.parts.forEach(function (part) {
    var b = bucket('pk'), v = part.v, ix = part.i, u = part.u, k, a, c, d;
    for (k = 0; k + 2 < ix.length; k += 3) {
      a = ix[k] * 3; c = ix[k + 1] * 3; d = ix[k + 2] * 3;
      _pa.set(v[a] * q, v[a + 1] * q, v[a + 2] * q).applyMatrix4(M); _pb.set(v[c] * q, v[c + 1] * q, v[c + 2] * q).applyMatrix4(M); _pc.set(v[d] * q, v[d + 1] * q, v[d + 2] * q).applyMatrix4(M);
      _pn.subVectors(_pb, _pa); _pe.subVectors(_pc, _pa); _pn.cross(_pe); if (_pn.lengthSq() < 1e-14) continue; _pn.normalize();
      b.pos.push(_pa.x, _pa.y, _pa.z, _pb.x, _pb.y, _pb.z, _pc.x, _pc.y, _pc.z); b.nrm.push(_pn.x, _pn.y, _pn.z, _pn.x, _pn.y, _pn.z, _pn.x, _pn.y, _pn.z); b.uv.push(u, 0.5, u, 0.5, u, 0.5);
    }
  });
}
function put1(name, x, y, z, ry, s, rx, rz) { var M = xf(x, y, z, rx || 0, ry || 0, rz || 0); if (s && s !== 1) M.scale(V(s, s, s)); prop(name, M); }      /* stood on the ground or a surface */
function drift(x0, z0, x1, z1, seed, key, big) {            /* sand the wind has banked up along the foot of a wall */
  var q = rand(seed), len = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(len / 2.1)), yaw = Math.atan2(-(z1 - z0), x1 - x0), i;
  for (i = 0; i < n; i++) { var u = (i + 0.2 + q() * 0.6) / n, r = (0.9 + q() * 0.9) * (big || 1); blob(key || 'sandG', V(x0 + (x1 - x0) * u, -0.2 - q() * 0.06, z0 + (z1 - z0) * u), r, 0.2 + q() * 0.12, 0.42 + q() * 0.3, seed * 17 + i, yaw + (q() - 0.5) * 0.3); }
}
function footpath(pts, half, seed) {                       /* ground worn darker where feet go */
  var q = rand(seed), out = [], i, k;
  for (i = 0; i < pts.length - 1; i++) { var n = Math.ceil(Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]) / 1.6); for (k = 0; k < n; k++) out.push([pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k / n + (q() - 0.5) * 0.25, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k / n + (q() - 0.5) * 0.25]); }
  out.push(pts[pts.length - 1]);
  for (i = 0; i < out.length - 1; i++) {
    var a = out[i], b = out[i + 1], p = out[Math.max(0, i - 1)], nx = out[Math.min(out.length - 1, i + 2)], d0 = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1, d1 = Math.hypot(nx[0] - a[0], nx[1] - a[1]) || 1;
    var ax = -(b[1] - p[1]) / d0 * half, az = (b[0] - p[0]) / d0 * half, bx2 = -(nx[1] - a[1]) / d1 * half, bz2 = (nx[0] - a[0]) / d1 * half, y = 0.022 + (seed % 5) * 0.001;
    quadUV('pathD', V(a[0] - ax, y, a[1] - az), V(a[0] + ax, y, a[1] + az), V(b[0] + bx2, y, b[1] + bz2), V(b[0] - bx2, y, b[1] - bz2), 0, i * 0.5, 1, (i + 1) * 0.5);
  }
}
function pebbles(x0, x1, z0, z1, n, seed, skip) { var q = rand(seed), i; for (i = 0; i < n; i++) { var x = x0 + q() * (x1 - x0), z = z0 + q() * (z1 - z0), s = 0.04 + q() * q() * 0.16; if (skip && skip(x, z)) continue; blob('rockT', V(x, -s * 0.35, z), s * (1 + q() * 0.6), s * 0.7, s * (0.8 + q() * 0.5), seed * 13 + i, q() * 3); } }
function sillStain(p, n, u, y, w, h) { var P = wallP(p, n); quadUV('streakD', P(u - w / 2, y - h, 0.013), P(u + w / 2, y - h, 0.013), P(u + w / 2, y, 0.013), P(u - w / 2, y, 0.013), 0, 0, 1, 1); }

function fortProps(group, plates) {
  var k, q = rand(1901), PI = Math.PI;
  /* ---- the ground: paths, drifts, stones, stains ---- */
  footpath([[0.6, 15.4], [0.2, 9], [-1.2, 3.5], [-1.8, -0.9]], 0.95, 301); footpath([[-0.6, 6.5], [-5, 5.6], [-10.6, 5.0]], 0.6, 302); footpath([[0.4, 7.5], [5.5, 3.2], [10.4, -1.2], [12.6, -2.6]], 0.6, 303);
  footpath([[12.8, -2.2], [14.6, -7.2], [15.0, -10.2]], 0.5, 304); footpath([[-1.6, 2.5], [-8, 0.2], [-13.2, -1.6]], 0.55, 305); footpath([[1.2, 9], [5.2, 7.4]], 0.5, 306); footpath([[-2.6, 0.4], [-7.4, -0.4], [-8.9, -1.5]], 0.45, 307);
  drift(-19.6, -15.5, -19.6, -6.2, 311, 'driftD'); drift(-19.6, 6.6, -19.6, 15.4, 312, 'driftD'); drift(19.6, -15.4, 19.6, -1, 313, 'driftD'); drift(19.6, 4.2, 19.6, 11, 314, 'driftD'); drift(-19.4, -15.6, -11, -15.6, 315, 'driftD'); drift(-3, -15.6, 10.5, -15.6, 316, 'driftD');
  drift(-7.6, -13.25, 5.6, -13.25, 317, 'driftD', 0.8); drift(-10.85, -4.8, -10.85, -1.8, 318, 'driftD', 0.7); drift(-8.25, -12.8, -8.25, -5.4, 319, 'driftD', 0.7); drift(-19.4, 15.5, -9, 15.5, 320, 'driftD', 0.7);
  drift(-20.5, 16.6, -4, 16.6, 321); drift(4, 16.6, 10, 16.6, 322); drift(14.5, 16.6, 20.5, 16.6, 323); drift(20.5, -16, 20.5, 16, 324); drift(-20.5, -16, -20.5, 16, 325); drift(-20, -16.6, 20, -16.6, 326, null, 1.2);
  pebbles(-19, 19, -15, 15, 90, 331, function (x, z) { return (x > -11 && x < 8.8 && z > -13.6 && z < -1) || (Math.abs(x) < 1.6 && z > -1); }); pebbles(-26, 26, 17, 30, 40, 333);
  [[12.9, -3.4, 1.5], [13.9, -4.4, 0.9], [6.5, 6.5, 1.5], [15.9, -3.4, 0.9], [-16, -2.4, 1.6], [12.6, 9.6, 1.1], [13.9, -11.6, 0.9]].forEach(function (s) { shadow(s[0], s[1], 0.004, s[2]); });      /* oil, ash, spills */
  /* ---- round the fire in the yard ---- */
  put1('stool', 5.1, 0, 7.9, 0.4); put1('chair', 7.5, 0, 8.6, 2.5); put1('logs', 3.9, 0, 4.4, 0.5); put1('woodlog', 5.0, 0, 5.0, 1.9); put1('woodlog', 5.5, 0, 4.5, 0.4); put1('woodlog', 7.3, 0, 5.2, 2.6, 1, 0, 0.1);
  put1('axe', 4.5, 0.02, 5.1, 0.3, 1, 0.42, 0); put1('pot', 7.6, 0, 7.3, 0.2); put1('pan', 7.0, 0.01, 7.7, 1.1); put1('canopen', 6.2, 0.9, 8.3, 0.3); put1('can', 6.45, 0.9, 8.2, 1.2); put1('can', 5.7, 0, 7.4, 0, 1, PI / 2, 0.7); put1('canopen', 8.9, 0, 7.9, 2, 1, PI / 2, 2.2);
  put1('bottle', 5.3, 0, 8.4, 0); put1('bottle', 9.6, 0.02, 5.5, 0.6, 1, PI / 2, 0); put1('backpack', 9.3, 0, 7.2, 2.2);
  /* ---- the porch and balcony: somebody lives here ---- */
  put1('carpet', -1.8, 0.305, -3.25, PI / 2); put1('table', -5.2, 0.3, -3.3, 0); put1('chair', -5.9, 0.3, -3.9, 0.9); put1('chair', -4.4, 0.3, -3.0, -2.0); put1('radio', -5.25, 1.04, -3.35, 0.5); put1('pistol', -5.0, 1.07, -3.1, 1.2, 1, 0, PI / 2); put1('bottle', -5.45, 1.04, -3.05, 0);
  put1('backpack', -0.4, 0.3, -4.1, 0.3); put1('shotgun', 0.25, 0.3, -4.38, 0, 1, -0.12, PI / 2); put1('crates', 3.0, 0.3, -3.9, 0.2, 0.75); put1('can', 3.0, 0.3, -2.9, 0); put1('stool', 2.3, 0.3, -2.75, 0);
  put1('carpet', 1.9, 4.105, -3.2, 0, 0.75); put1('chair', 2.6, 4.1, -3.7, -0.6); put1('stool', 1.1, 4.1, -3.5, 0); put1('bottle', 1.1, 4.8, -3.5, 0); put1('backpack', -4.6, 4.1, -4.0, 1.0); put1('can', -3.9, 4.1, -2.5, 0);
  /* ---- on the roof, under the shade ---- */
  put1('stool', 0.1, 7.0, -7.0, 0); put1('stool', 1.3, 7.0, -6.9, 0.7); put1('gascan', 1.75, 7.0, -8.3, 0.4); put1('backpack', -0.35, 7.0, -8.3, 2.0); put1('can', 0.95, 7.745, -7.75, 0); put1('medkit', 4.9, 7.0, -9.3, 0.3);
  /* ---- the stockpile under the net ---- */
  put1('crates', -18.2, 0, -2.3, 0.1); put1('crates', -16.6, 0, -3.2, 1.7, 0.9); put1('crate', -15.4, 0, -2.4, 0.5); put1('crate', -15.3, 0, -3.5, 0.2, 0.85); put1('gascan', -13.8, 0, -1.9, 0.8); put1('gascan', -13.6, 0, -2.4, 0.2); put1('gascan', -14.1, 0, -2.5, 2.4);
  put1('propane', -13.7, 0, -0.9, 0); put1('propane', -13.9, 0, 0.0, 1); put1('medkit', -15.4, 0.7, -2.4, 0.4); put1('shotgun', -16.05, 0, -3.25, 1.7, 1, -0.2, PI / 2); put1('backpack', -17.1, 0, -1.9, 0.9); put1('can', -16.2, 0, -1.2, 0);
  /* ---- the generator shed, the bunker door, the mortar, the gate ---- */
  put1('gascan', 14.4, 0, -3.0, 0.5); put1('gascan', 14.5, 0, -2.5, 1.9, 1, PI / 2, 0); put1('bin', 16.6, 0, -2.4, -0.4); put1('propane', 11.5, 0, -5.4, 0); put1('canopen', 12.2, 1.24, -4.5, 0);
  put1('medkit', -10.6, 0, 3.9, 0.7); put1('backpack', -10.3, 0, 6.8, 2.6); put1('crate', -9.4, 0, 7.4, 0.3, 0.8); put1('can', -9.5, 0.56, 7.4, 0);
  put1('shovel', 11.0, -0.12, 8.9, 0.4, 1, 0.1, 0.12); put1('crate', 13.9, 0, 10.9, 0.6, 0.8); put1('bottle', 13.0, 0, 10.7, 0);
  put1('chair', 4.9, 0, 11.2, 2.9); put1('stool', 5.9, 0, 11.0, 0); put1('radio', 5.9, 0.7, 11.0, 2.6); put1('can', 4.4, 0, 12.0, 0); put1('bottle', 6.5, 0.47, 12.55, 0); put1('backpack', 7.4, 0, 12.0, 0.4);
  put1('backpack', -12.4, 2.34, 14.9, 1.4); put1('can', -10.8, 2.34, 14.8, 0); put1('bottle', -9.9, 2.34, 15.2, 0); put1('stool', -8.6, 2.34, 14.9, 0); put1('can', 7.3, 2.34, 14.9, 0); put1('medkit', 5.4, 2.34, 15.2, 1.2);
  /* ---- where his men sleep ---- */
  put1('tent', 16.9, 0, -9.9, PI / 2 + 0.06); put1('tent', 17.0, 0, -13.2, PI / 2 - 0.1); put1('bonfire', 13.9, 0.02, -11.6, 0.4, 0.8); put1('stool', 12.9, 0, -12.4, 0); put1('woodlog', 13.2, 0, -10.6, 1.0); put1('backpack', 15.1, 0, -9.2, 1.3); put1('backpack', 15.3, 0, -12.2, -0.5); put1('can', 14.6, 0, -11.2, 0); put1('canopen', 14.3, 0, -12.3, 1, 1, PI / 2, 0.3); put1('pan', 13.4, 0.02, -12.0, 2);
  /* ---- stones and scrub against the walls, and an old tank left to the sand outside ---- */
  [[-18.8, 9.2, 'rockB', 0.8], [-18.6, 10.6, 'rockA', 0.7], [18.7, -8.2, 'rockB', 0.9], [18.9, 12.3, 'rockA', 0.6], [-3.8, 11.6, 'rockB', 0.55], [9.6, -13.9, 'rockB', 1.0], [-12.5, -14.6, 'rockA', 0.9], [-24, 20, 'rockB', 1.5], [-22.4, 21, 'rockA', 1.2], [23.5, 5, 'rockB', 1.6], [8, 24, 'rockB', 1.1], [-8, 26, 'rockA', 0.9], [24, -12, 'rockA', 1.5]].forEach(function (r, i) { put1(r[2], r[0], -0.12 * r[3], r[1], i * 1.7, r[3]); });
  put1('tank', -31, -0.45, 26, 0.7, 1, 0.05, -0.07); put1('rockB', -27.4, -0.15, 27.6, 1, 1.2); put1('rockA', -33.4, -0.2, 24.6, 2, 1.1);
}
function villaWear() {                                     /* stains under the sills, cables on the walls, pots by the door: what years do to a house */
  var F = [-8, -4.5], Bk = [6, -13], Lf = [-8, -13], Rt = [6, -4.5], AX = [-5.97, -3.88, 0.28, 2.37];
  AX.forEach(function (x, i) { sillStain(F, [0, 1], x + 8, 4.8, 1.1, 0.9 + (i % 2) * 0.5); }); [3, 5.5, 8, 10.5].forEach(function (u, i) { sillStain(Bk, [0, -1], u, 4.8, 1.1, 1.1 + (i % 3) * 0.6); });
  [2.4, 5.0].forEach(function (u) { sillStain(Lf, [-1, 0], u, 4.8, 1.1, 1.4); sillStain(Lf, [-1, 0], u, 1.55, 0.9, 0.8); }); [3.0, 5.0].forEach(function (u) { sillStain(Rt, [1, 0], u, 4.8, 1.1, 1.3); });
  pipe('wire', [V(6.02, 6.5, -8.5), V(6.02, 6.55, -6.3)], 0.012, 3); pipe('wire', sagPts(V(4.6, 6.6, -4.48), V(1.3, 6.7, -4.44), 0.12, 8), 0.01, 3); pipe('wire', [V(-7.15, 3.6, -4.46), V(-7.15, 6.9, -4.46)], 0.012, 3); pipe('wire', sagPts(V(-7.15, 3.62, -4.46), V(-1.8, 3.78, -3.2), 0.08, 8), 0.008, 3);
  pipe('rustS', [V(5.9, 7.0, -12.96), V(5.9, 0.2, -12.96), V(5.9, 0.1, -13.3)], 0.05, 6); pipe('rustS', [V(-7.9, 7.0, -12.96), V(-7.9, 4.2, -12.96)], 0.05, 6);
  [[-2.9, -2.4, 0.3, 1], [-0.7, -2.4, 0.3, 0.8], [-9.9, -1.2, 0, 1.1], [3.2, -1.5, 0.3, 0.9]].forEach(function (c) { turned('adobe', V(c[0], c[2], c[1]), [[0.14 * c[3], 0], [0.24 * c[3], 0.2 * c[3]], [0.26 * c[3], 0.42 * c[3]], [0.16 * c[3], 0.58 * c[3]], [0.19 * c[3], 0.64 * c[3]], [0.15 * c[3], 0.64 * c[3]]], 10, 0); });      /* clay jars */
  ladder(-6.4, -0.6, -1.74, 4.1);                           /* a ladder left against the balcony */
}
