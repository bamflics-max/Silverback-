/* ================================================================== */
/* The camp's texture pack: bark, deck planks, beams, rope, leaves,     */
/* the jungle floor, thatch, and the painted wooden signs. Plain,       */
/* readable surfaces drawn from code, the same way as map two's.        */
/* ================================================================== */
var CAMP_SIGNS = [];
function campTextures() {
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

  /* bark: deep furrows running up the trunk between rough ridges, grey-brown, with moss in the low, damp places. The tile is 3 m round by 4 m up. */
  (function () {
    var warp = fb(101, 3, 3), rough = fb(107, 8, 3), moss = fb(113, 3, 3), fine = fb(119, 32, 2);
    TEX.cBark = tex(S, S, function (u, v) {
      var x = u * 13 + (warp(u, v) - 0.5) * 2.2, f = Math.abs(Math.sin(x * Math.PI)), ridge = Math.pow(f, 0.6);
      var k = 0.5 + ridge * 0.55 + (rough(u, v) - 0.5) * 0.22 + (fine(u, v) - 0.5) * 0.08;
      var c = mul(C(0x6e5e4c), k), m = ss(0.56, 0.72, moss(u, v)) * (1 - ridge * 0.4);
      return mix(c, mul(C(0x56653a), 0.75 + k * 0.35), m * 0.8);
    });
  })();
  /* deck planks: boards running along the deck, a dark gap between each, grain along the board, each board its own shade. The tile is 1.2 m. */
  (function () {
    var grain = fb(131, 2, 4), knot = fb(137, 6, 2), wear = fb(139, 3, 3);
    TEX.cPlank = tex(S, S, function (u, v) {
      var n = 8, b = Math.floor(v * n), fv = v * n - b, tint = 0.86 + hash(b, 3) * 0.24, off = hash(b, 9);
      var g = grain((u + off) % 1, v * 0.15 + b * 0.37), k = tint * (0.9 + (g - 0.5) * 0.35) * (1 - ss(0.62, 0.8, knot(u, v)) * 0.25);
      k *= 0.92 + wear(u, v) * 0.16;
      if (fv < 0.07 || fv > 0.95) k *= 0.38;                                                     /* the gap between boards */
      var end = ((u * 2 + off * 2) % 1); if (end < 0.012) k *= 0.45;                                 /* board ends */
      return mul(C(0x9b7149), k);
    });
  })();
  /* beams and posts: darker, straight grain */
  (function () {
    var grain = fb(151, 2, 4), fine = fb(157, 24, 2);
    TEX.cBeam = tex(S, S, function (u, v) { var k = 0.85 + (grain(u, v * 0.12) - 0.5) * 0.4 + (fine(u, v) - 0.5) * 0.1; return mul(C(0x5d4029), k); });
  })();
  /* rope: twisted strands */
  (function () {
    var n = fb(171, 8, 2);
    TEX.cRope = tex(128, 128, function (u, v) { var s = Math.abs(Math.sin((u * 6 + v * 6) * Math.PI)), k = 0.62 + Math.pow(s, 0.5) * 0.5 + (n(u, v) - 0.5) * 0.12; return mul(C(0xb3956a), k); });
  })();
  /* leaves, in grey: soft clumps of leaves, each lit on one side, with dark gaps between. The foliage takes its colour from each tree, so one texture serves every crown */
  (function () {
    var cv = document.createElement('canvas'), W = 256, g, seed = 7, i, k; cv.width = cv.height = W; g = cv.getContext('2d');
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    g.fillStyle = '#3c3c3c'; g.fillRect(0, 0, W, W);
    for (i = 0; i < 560; i++) {
      var x = rnd() * W, y = rnd() * W, r = 6 + rnd() * 12, b = 150 + rnd() * 95, m = Math.round(b * 0.62), bb = Math.round(b);
      for (k = 0; k < 9; k++) {
        var cx = x + (k % 3 - 1) * W, cy = y + (Math.floor(k / 3) - 1) * W; if (cx < -r || cx > W + r || cy < -r || cy > W + r) continue;
        var gr = g.createRadialGradient(cx - r * 0.3, cy - r * 0.35, r * 0.1, cx, cy, r);
        gr.addColorStop(0, 'rgb(' + bb + ',' + bb + ',' + bb + ')'); gr.addColorStop(0.8, 'rgb(' + m + ',' + m + ',' + m + ')'); gr.addColorStop(1, 'rgba(50,50,50,0)');
        g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r, 0, 6.2832); g.fill();
      }
    }
    var t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; t.userData = { w: W, h: W };
    TEX.cLeafL = t;
  })();
  /* cabin walls: long horizontal boards, a joint now and then, grain running along them, each board its own shade */
  (function () {
    var g = fb(281, 64, 2), w = fb(283, 4, 3);
    TEX.cBoards = tex(S, S, function (u, v) {
      var row = Math.floor(v * 8), rv = (v * 8) % 1, j = hash(row, 7) * 0.9 + 0.05, joint = Math.abs(u - j) < 0.006 || Math.abs(u - (j + 0.5) % 1) < 0.006 && row % 3 === 0;
      var grain = 0.9 + (g(u * 0.25, v * 2 + row) - 0.5) * 0.35, k = (0.82 + hash(row, 3) * 0.28) * grain * (rv < 0.07 ? 0.42 : rv > 0.93 ? 0.8 : 1) * (joint ? 0.45 : 1);
      return mul(mix(C(0x8a6440), C(0xa77d52), w(u, v)), k);
    });
  })();
  /* roof shingles: rows of split wooden shingles, each a little different, dark gaps between */
  (function () {
    var n = fb(271, 8, 3), g = fb(277, 24, 2);
    TEX.cShingle = tex(S, S, function (u, v) {
      var row = Math.floor(v * 8), rv = (v * 8) % 1, off = row % 2 ? 0.5 : 0, col = Math.floor(u * 6 + off), cu = (u * 6 + off) % 1;
      var k = 0.72 + hash(col, row) * 0.3 + (g(u, v) - 0.5) * 0.18, edge = cu < 0.05 || cu > 0.97 ? 0.45 : 1, low = rv < 0.14 ? 0.55 + rv * 3 : 1;
      return mul(mix(C(0x6b4a2f), C(0x8a6440), n(u, v)), k * edge * low);
    });
  })();
  /* the forest floor: dark earth, moss, short grass and fallen leaves, in soft patches small enough that the repeat doesn't show */
  (function () {
    var a = fb(311, 7, 4), b = fb(317, 18, 3), m = fb(323, 9, 3), d = fb(329, 44, 2);
    TEX.cForest = tex(S, S, function (u, v) {
      var soil = mul(C(0x4a3a28), 0.8 + (b(u, v) - 0.5) * 0.4), grass = mix(C(0x4e6b2c), C(0x6f8a3a), b(v, u)), moss = C(0x3f5a2a);
      var c = mix(mix(soil, grass, 0.35), grass, ss(0.4, 0.66, a(u, v)) * 0.75); c = mix(c, moss, ss(0.6, 0.8, m(u, v)) * 0.45);
      var leaf = ss(0.72, 0.8, d(u, v)); c = mix(c, mix(C(0x8a5a2a), C(0xa0742f), b(u * 3, v)), leaf * 0.55);
      return mul(c, 0.92 + (d(v, u) - 0.5) * 0.16);
    });
  })();
  /* thatch: rows of straw */
  (function () {
    var n = fb(241, 16, 2), w = fb(247, 3, 3);
    TEX.cThatch = tex(S, S, function (u, v) {
      var r = (v * 6) % 1, k = 0.7 + r * 0.45 + (n(u * 3, v) - 0.5) * 0.35; if (r < 0.06) k *= 0.55;
      return mul(mix(C(0xa8884e), C(0x8a7040), w(u, v)), k);
    });
  })();
}
/* a painted sign on old dark planks; redrawn once the fonts arrive */
function campSignTex(key, w, h, draw) {
  var cv = document.createElement('canvas'); cv.width = w; cv.height = h; var t = new THREE.CanvasTexture(cv); t.anisotropy = 4; t.userData = { w: w, h: h }; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; TEX[key] = t;
  function paint() {
    var g = cv.getContext('2d'), i; g.fillStyle = '#3b2a1c'; g.fillRect(0, 0, w, h);
    for (i = 0; i < h; i += Math.round(h / 4)) { g.fillStyle = i % 2 ? '#43301f' : '#382819'; g.fillRect(0, i, w, Math.round(h / 4) - 2); g.fillStyle = '#1d140c'; g.fillRect(0, i + Math.round(h / 4) - 2, w, 2); }
    g.globalAlpha = 0.08; for (i = 0; i < 40; i++) { g.fillStyle = i % 2 ? '#000' : '#fff'; g.fillRect(0, (i * 37) % h, w, 1); } g.globalAlpha = 1;
    draw(g, w, h); t.needsUpdate = true;
  }
  paint(); CAMP_SIGNS.push(paint); t.userData.paint = paint; return t;
}
function campFont(px, weight) { return (weight || '') + ' ' + px + 'px "Anton", "Black Ops One", Impact, sans-serif'; }
function campSignTextures() {
  function title(text, col) { return function (g, w, h) { g.fillStyle = col || '#efe2c2'; g.textAlign = 'center'; g.textBaseline = 'middle'; var px = Math.floor(h * 0.62); g.font = campFont(px); while (g.measureText(text).width > w * 0.9 && px > 8) { px--; g.font = campFont(px); } g.fillText(text, w / 2, h * 0.54); }; }
  campSignTex('cSTrade', 512, 96, title('TRADING POST'));
  campSignTex('cSStore', 256, 64, title('STORAGE'));
  campSignTex('cSLoad', 256, 64, title('LOADOUTS'));
  campSignTex('cSMap2', 256, 72, title('MAP TWO', '#ffe6a8'));
  campSignTex('cSSoon', 256, 72, title('SOON', '#8f7f66'));
  campSignTex('cSSell', 128, 48, title('SELL', '#ffd27a'));
  campSignTex('cSBazaar', 512, 96, title('TEMPLE BAZAAR', '#ffe6a8'));
  campSignTex('cSIdols', 512, 80, title('IDOLS'));
  campSignTex('cSCamp', 512, 512, function (g, w, h) {                 /* the camp board: your level, XP, coins and settings */
    g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = '#efe2c2'; g.font = campFont(64); g.fillText('CAMP', 36, 92);
    var S = typeof IH_S !== 'undefined' ? IH_S : { level: 1, xp: 0, coins: 0 }, has = typeof ihXpFor === 'function', lo = has ? ihXpFor(S.level) : 0, hi = has ? ihXpFor(S.level + 1) : 1, top = has && S.level >= IH.xp.maxLevel;
    function num(n) { return Math.round(n).toLocaleString('en-US'); }
    g.fillStyle = '#c9b48a'; g.font = campFont(40); g.fillText('LEVEL ' + S.level, 36, 176);      /* (your real level, XP and coins, redrawn when they change) */
    g.fillStyle = '#1b130b'; g.fillRect(36, 196, w - 72, 30); g.fillStyle = '#d9a63a'; g.fillRect(40, 200, Math.max(10, (w - 80) * (top ? 1 : Math.min(1, (S.xp - lo) / Math.max(1, hi - lo)))), 22);
    g.fillStyle = '#c9b48a'; g.font = campFont(28); g.fillText(top ? num(S.xp) + ' XP' : num(S.xp) + ' / ' + num(hi) + ' XP', 36, 262);
    g.beginPath(); g.arc(58, 330, 22, 0, 6.3); g.fillStyle = '#d9a63a'; g.fill(); g.strokeStyle = '#7a5a1c'; g.lineWidth = 4; g.stroke();
    g.fillStyle = '#efe2c2'; g.font = campFont(44); g.fillText(num(S.coins), 96, 346);
    g.fillStyle = '#1b130b'; g.fillRect(36, 404, w - 72, 68); g.fillStyle = '#efe2c2'; g.font = campFont(34); g.textAlign = 'center'; g.fillText('SETTINGS', w / 2, 452);
  });
  campSignTex('cSBoard', 768, 512, function (g, w, h) {                /* the leaderboard: coins, kills, rarest idol */
    g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#efe2c2'; g.font = campFont(70); g.fillText('LEADERBOARD', w / 2, 92);
    ['COINS', 'KILLS', 'RAREST IDOL'].forEach(function (t, i) {
      var cx = w * (i + 0.5) / 3; g.fillStyle = '#d9a63a'; g.font = campFont(36); g.fillText(t, cx, 160);
      g.fillStyle = '#c9b48a'; g.font = campFont(30); for (var r = 0; r < 5; r++) g.fillText((r + 1) + '.  —', cx, 226 + r * 56);
      if (i) { g.fillStyle = '#1b130b'; g.fillRect(w * i / 3 - 2, 128, 4, 340); }
    });
  });
  /* skins for sale: framed swatches of fur, each with its name. Examples for now, until the real skin list is picked */
  [['CHESTNUT', '#5e3519', '#a36a3c'], ['GOLDEN', '#9a6f2a', '#e2bb6c'], ['SHADOW', '#1c1916', '#4b433b'], ['FROST', '#a9a39a', '#f0ece4'], ['EMBER', '#6a1f12', '#d0602e'], ['MOSS', '#2f3b22', '#78894f']].forEach(function (f, i) {
    campSignTex('cSFur' + i, 160, 200, function (g, w, h) {
      var seed = 1 + i * 977, k, rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      g.fillStyle = f[1]; g.fillRect(12, 12, w - 24, 148); g.lineCap = 'round';
      for (k = 0; k < 1100; k++) {
        var x = 12 + rnd() * (w - 24), y = 10 + rnd() * 146, L = 6 + rnd() * 9, a = Math.PI / 2 + (rnd() - 0.5) * 0.8, m = rnd();
        g.strokeStyle = m < 0.5 ? f[1] : f[2]; g.globalAlpha = 0.35 + rnd() * 0.5; g.lineWidth = 1.5 + rnd() * 1.5;
        g.beginPath(); g.moveTo(x, y); g.lineTo(Math.max(12, Math.min(w - 12, x + Math.cos(a) * L)), Math.min(160, y + Math.sin(a) * L)); g.stroke();
      }
      g.globalAlpha = 1; g.strokeStyle = '#1d140c'; g.lineWidth = 4; g.strokeRect(12, 12, w - 24, 148);
      g.fillStyle = '#e8d9b4'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = campFont(26); g.fillText(f[0], w / 2, 181);
    });
  });
  campSignTex('cSPick', 768, 96, title('PICK A MAP  ·  JUMP THROUGH ITS WINDOW', '#efe2c2'));
  /* a wanted poster for the Keeper, on old paper */
  campSignTex('cSWanted', 384, 512, function (g, w, h) {
    var gr = g.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, w * 0.75); gr.addColorStop(0, '#e6d3a6'); gr.addColorStop(1, '#b89a63'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#5a3d1e'; g.lineWidth = 6; g.strokeRect(18, 18, w - 36, h - 36);
    g.fillStyle = '#3b2412'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = campFont(92); g.fillText('WANTED', w / 2, 92);
    g.fillStyle = '#2a1a0d'; g.beginPath(); g.ellipse(w / 2, 238, 74, 84, 0, 0, 6.2832); g.fill();
    g.fillStyle = '#e6d3a6'; g.beginPath(); g.ellipse(w / 2 - 26, 226, 11, 8, 0, 0, 6.2832); g.ellipse(w / 2 + 26, 226, 11, 8, 0, 0, 6.2832); g.fill();
    g.fillStyle = '#3b2412'; g.font = campFont(54); g.fillText('THE KEEPER', w / 2, 368);
    g.font = campFont(24); g.fillText('GUARDS THE SHRINE IN SANCTUM', w / 2, 414); g.font = campFont(30); g.fillText('REWARD: HIS IDOL', w / 2, 456);
  });
  /* a dartboard */
  campSignTex('cSDart', 256, 256, function (g, w, h) {
    g.fillStyle = '#1b130b'; g.fillRect(0, 0, w, h);
    var c = w / 2, R = 118, i;
    for (i = 0; i < 20; i++) { var a0 = (i - 0.5) / 20 * 6.2832 - 1.5708, a1 = a0 + 6.2832 / 20;
      [[R, i % 2 ? '#2a7a3a' : '#b82a2a'], [R * 0.9, i % 2 ? '#e9dcb8' : '#161412'], [R * 0.62, i % 2 ? '#2a7a3a' : '#b82a2a'], [R * 0.54, i % 2 ? '#e9dcb8' : '#161412']].forEach(function (r) { g.fillStyle = r[1]; g.beginPath(); g.moveTo(c, c); g.arc(c, c, r[0], a0, a1); g.closePath(); g.fill(); }); }
    g.fillStyle = '#2a7a3a'; g.beginPath(); g.arc(c, c, 16, 0, 6.2832); g.fill(); g.fillStyle = '#b82a2a'; g.beginPath(); g.arc(c, c, 7, 0, 6.2832); g.fill();
  });
  campSignTex('cSSoonW', 256, 96, title('COMING SOON', '#d9c9a3'));
  /* a map's window: the picture of it, its name on a board along the bottom */
  campSignTex('cSWinSanctum', 512, 448, function (g, w, h) {
    g.fillStyle = '#20160e'; g.fillRect(0, 0, w, h);
    var im = CAMP.picImg; if (im && im.complete && im.naturalWidth) g.drawImage(im, 0, 0, w, h - 96);
    g.fillStyle = '#3b2a1c'; g.fillRect(0, h - 96, w, 96); g.fillStyle = '#1d140c'; g.fillRect(0, h - 98, w, 4);
    g.fillStyle = '#f2e3bd'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = campFont(64); g.fillText('SANCTUM', w / 2, h - 46);
  });
  ['WOOD', 'STONE', 'JADE', 'GOLD', 'DIAMOND', 'THE MISTAKE', 'GHOST', 'RAINBOW'].forEach(function (n, i) { campSignTex('cSIdol' + i, 192, 48, title(n, '#e6d6b0')); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { CAMP_SIGNS.forEach(function (p) { p(); }); });
}
function campMats() {
  var m = {};
  m.cBark = roomMat({ tex: TEX.cBark, tile: [3, 4], snap: false, grime: 0.15, color: 0x8f7e6c }); m.cRoot = roomMat({ tex: TEX.cBark, tile: [3, 4], snap: false, grime: 0.25, color: 0xd8d0c4 });
  m.cPlank = roomMat({ tex: TEX.cPlank, tile: 1.2, snap: false, grime: 0.05 }); m.cBeam = roomMat({ tex: TEX.cBeam, tile: [2, 1], snap: false });
  m.cRope = roomMat({ tex: TEX.cRope, tile: 0.4, snap: false }); m.cThatch = roomMat({ tex: TEX.cThatch, tile: [1.6, 0.8], snap: false });
  m.cOlive = roomMat({ color: 0x4f5835 }); m.cCanvas = roomMat({ color: 0x8c7752 }); m.cStrap = roomMat({ color: 0x3a2e22 }); m.cChest = roomMat({ tex: TEX.cBeam, tile: [1.2, 0.6], snap: false, color: 0xc9a88a });
  m.cBrass = roomMat({ color: 0x6e5428, gloss: 0.35, shine: 30 }); m.cVine = roomMat({ tex: TEX.cRope, tile: 0.5, snap: false, color: 0x7f9a5a }); m.cIron = roomMat({ color: 0x3d3b39, gloss: 0.3, shine: 22 }); m.cChain = roomMat({ color: 0x4a4744, gloss: 0.3, shine: 22 }); m.cCloth = roomMat({ color: 0x7a3b2a });
  m.cLamp = roomMat({ color: 0xffd08a, glow: 2.0 }); m.cGlass = roomMat({ color: 0xffe7b8, glow: 1.2 });
  ['cSPick', 'cSSoonW', 'cSWinSanctum'].forEach(function (k) { m[k] = roomMat({ tex: TEX[k], glow: k === 'cSWinSanctum' ? 0.55 : 0.22, two: k === 'cSPick' }); });
  m.cSWanted = roomMat({ tex: TEX.cSWanted, glow: 0.12 }); m.cSDart = roomMat({ tex: TEX.cSDart, glow: 0.1 }); m.cTire = roomMat({ color: 0x26231f, gloss: 0.15, shine: 12 }); m.cBulb = roomMat({ color: 0xffe2a8, glow: 2.2 });
  [['cFlagR', 0xc0392b], ['cFlagY', 0xe0b12f], ['cFlagG', 0x3f8a3a], ['cFlagB', 0x2f6fb0], ['cFlagW', 0xe8e2d2]].forEach(function (f) { m[f[0]] = roomMat({ color: f[1], two: true }); });      /* a window's two sides each show their own copy the right way round */
  m.cShingle = roomMat({ tex: TEX.cShingle, tile: [2.4, 1.6], snap: false }); m.cForest = roomMat({ tex: TEX.cForest, tile: 14, snap: false }); m.cWall = roomMat({ tex: TEX.cBoards, tile: 1.6, snap: false });
  m.cFloor = roomMat({ tex: TEX.cPlank, tile: 1.4, snap: false, color: 0xb59a7c }); m.cHit = roomMat({ color: 0xff00ff });
  ['cSTrade', 'cSStore', 'cSLoad', 'cSMap2', 'cSSoon', 'cSSell', 'cSIdols', 'cSCamp', 'cSBoard', 'cSBazaar'].forEach(function (k) { m[k] = roomMat({ tex: TEX[k], glow: 0.22, two: true }); });
  for (var f = 0; f < 6; f++) m['cSFur' + f] = roomMat({ tex: TEX['cSFur' + f], glow: 0.1 });
  for (var i = 0; i < 8; i++) m['cSIdol' + i] = roomMat({ tex: TEX['cSIdol' + i], glow: 0.22, two: true });
  return m;
}
