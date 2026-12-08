/* ================================================================== */
/* The temple bazaar's own textures, drawn from code: big weathered    */
/* sandstone flagstones with moss in the joints, the temple's carved   */
/* blocks (mossier near the ground), a packed-dirt jungle trail, and   */
/* plain painted wood for the trade tables.                            */
/* ================================================================== */
function mkTextures() {
  var S = 256;
  function C(h) { return [(h >> 16) & 255, (h >> 8) & 255, h & 255]; }
  function mul(c, k) { return [c[0] * k, c[1] * k, c[2] * k]; }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function cl(c) { return [Math.max(0, Math.min(255, c[0])), Math.max(0, Math.min(255, c[1])), Math.max(0, Math.min(255, c[2]))]; }
  function ss(a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
  function fb(seed, base, oct) {
    var ns = [], o; for (o = 0; o < oct; o++) ns.push(noise2(seed + o * 31, base << o));
    return function (u, v) { var s = 0, a = 1, t = 0; for (var q = 0; q < oct; q++) { s += ns[q](u * (base << q), v * (base << q)) * a; t += a; a *= 0.5; } return s / t; };
  }
  function hash(a, b) { var n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n); }
  function tex(w, h, fn) { return smoothTex(pixTex(w, h, function (put) { var x, y; for (y = 0; y < h; y++) for (x = 0; x < w; x++) put(x, y, cl(fn((x + 0.5) / w, (y + 0.5) / h, x, y))); })); }
  var MOSS = C(0x56662f);
  /* flagstones: a 3 m tile of uneven slabs (three rows of two or three, their joints wandering), each slab its own warm tone, moss and grit in the joints */
  (function () {
    var m = fb(301, 4, 4), fine = fb(302, 32, 2), wob = fb(303, 4, 2), moss = fb(304, 8, 3);
    TEX.mkPave = tex(S, S, function (u, v) {
      var row = Math.floor((v + (wob(u, v) - 0.5) * 0.04) * 3), rv = (v * 3) % 1, cut = row % 2 ? [0.0, 0.5] : [0.0, 0.33, 0.66], i, bu = 0, du = 1;
      var uu = (u + (wob(v, u) - 0.5) * 0.03 + row * 0.17) % 1;
      for (i = 0; i < cut.length; i++) { var d = Math.abs(uu - cut[i]); d = Math.min(d, 1 - d); if (d < du) du = d; if (uu >= cut[i]) bu = i; }
      var dv = Math.min(rv, 1 - rv) / 3, joint = Math.min(du, dv) * S, t = hash(bu + row * 7, row);
      var base = mix(C(0xb89c74), C(0x9c8a6c), t), k = 0.9 + (m(u, v) - 0.5) * 0.22 + (fine(u, v) - 0.5) * 0.08;
      if (joint < 2.2) { var mm = moss(u, v); return mix(mul(C(0x4a3f30), 0.9 + fine(u, v) * 0.2), MOSS, ss(0.4, 0.7, mm) * 0.8); }
      var c = mul(base, k * (joint < 4 ? 0.93 : 1));
      var mz = ss(0.62, 0.8, moss(u * 1.3, v * 1.3)) * ss(10, 2, joint) * 0.7; c = mix(c, MOSS, mz);       /* moss creeping out of the joints */
      return c;
    });
  })();
  /* the temple's carved blocks: 1.2 x 0.6 m courses, chipped edges, weathering streaks, the tile 2.4 x 1.2 */
  (function () {
    var m = fb(311, 8, 4), ch = fb(312, 32, 2), st = fb(313, 4, 3), moss = fb(314, 8, 3);
    TEX.mkBlock = tex(S, 128, function (u, v) {
      var row = Math.floor(v * 2), uu = (u + (row % 2) * 0.25) % 1, bu = Math.floor(uu * 2);
      var ju = Math.abs((uu * 2) % 1 - 0.5) * 2, jv = Math.abs((v * 2) % 1 - 0.5) * 2;
      if (ju > 0.985 || jv > 0.965) return mix(mul(C(0x5c4c38), 0.95 + m(u, v) * 0.1), MOSS, ss(0.5, 0.75, moss(u, v)) * 0.6);
      var t = hash(bu + row * 3, row), k = 0.88 + (t - 0.5) * 0.14 + (m(u, v) - 0.5) * 0.2 + (ch(u, v) - 0.5) * 0.1;
      if (ju > 0.93 || jv > 0.88) k *= 1.07;
      k *= 1 - ss(0.55, 0.75, st(u * 0.5, v)) * 0.12;                                              /* rain streaks */
      var c = mul(mix(C(0xc2a47a), C(0xae9470), t), k);
      return mix(c, MOSS, ss(0.66, 0.84, moss(u, v)) * 0.55);
    });
  })();
  /* a trodden jungle trail: packed reddish dirt, small stones, a few dark leaves */
  (function () {
    var m = fb(321, 4, 4), fine = fb(322, 32, 2), leaf = fb(323, 16, 2);
    TEX.mkDirt = tex(S, S, function (u, v) {
      var k = 0.9 + (m(u, v) - 0.5) * 0.3 + (fine(u, v) - 0.5) * 0.12, c = mul(C(0x7a5a3e), k);
      if (hash(Math.floor(u * 40), Math.floor(v * 40)) > 0.93) c = mul(C(0x9a8a72), 0.9 + fine(u, v) * 0.2);
      return mix(c, C(0x3e4a22), ss(0.72, 0.86, leaf(u, v)) * 0.7);
    });
  })();
  /* old painted wood for the trade tables: faded teal planks with worn edges */
  (function () {
    var g = fb(331, 2, 3), fine = fb(332, 64, 1);
    TEX.mkTable = tex(128, 128, function (u, v) {
      var plank = Math.floor(u * 4), pu = (u * 4) % 1, k = 0.9 + (g(u * 0.3, v * 4 + plank) - 0.5) * 0.25 + (fine(u, v) - 0.5) * 0.08;
      if (pu < 0.04 || pu > 0.96) return mul(C(0x2a2016), 1);
      var wear = ss(0.55, 0.85, g(u * 2 + plank, v * 2));
      return mul(mix(C(0x3f7a74), C(0x8a6a48), wear), k);
    });
  })();
}
function mkMats() {
  var m = {};
  m.mkPave = roomMat({ tex: TEX.mkPave, tile: 3.0, snap: false, grime: 0.18 });
  m.mkBlock = roomMat({ tex: TEX.mkBlock, tile: [2.4, 1.2], snap: false, grime: 0.22 });
  m.mkDirt = roomMat({ tex: TEX.mkDirt, tile: 2.4, snap: false });
  m.mkTable = roomMat({ tex: TEX.mkTable, tile: 1.0, snap: false });
  m.mkFire = roomMat({ color: 0xffb04a, glow: 2.6 }); m.mkSoot = roomMat({ color: 0x2b2420 });
  m.mkBrass = roomMat({ color: 0xb08a3a, gloss: 0.55, shine: 40 }); m.mkGoldT = roomMat({ color: 0xd9a62e, gloss: 0.6, shine: 30, glow: 0.12 });
  m.mkCloth = roomMat({ color: 0x8a2a20, two: true }); m.mkRope = roomMat({ tex: TEX.cRope, tile: 0.4, snap: false });
  return m;
}
