/* ================================================================== */
/* Extraction shooter, map one: an underground mix on three floors.    */
/*   Floor 1: a round idol hall in the middle with crates at the       */
/*            idol's feet, the cinema on one side, the server rooms    */
/*            on the other, and two arched tunnels closing the ring.   */
/*   Floor 2: the parking garage. A crawl pipe runs from each          */
/*            stairwell and comes up at the idol's feet.               */
/*   Floor 3: the bank vault, down a ramp from the garage.             */
/* The look is a texture pack: small, plain, tiling pixel textures.    */
/* Rooms are small, and full of the big pieces that belong in them.    */
/* Every piece has a job: cover, loot, a way to climb, or telling you  */
/* what the room is.                                                   */
/* ================================================================== */
var EX = { t: 0, world: null, flick: [], leds: [], blink: [] };
var F2 = -6, F3 = -11, GC = -2;                            /* floor 2, floor 3, and the garage's ceiling */
var HR = 9, HH = 9.5, HW = 9.6, TZ0 = 10.2, TZ1 = 12.8;    /* the idol hall's radius and height, where the rooms round it begin, and the tunnels' near and far walls */
var PR = 0.55, PY = -2.6;                                  /* the crawl pipes: radius, and the height they run at under the garage ceiling */

/* ---------------- lamps: each part of the map has its own thirteen ---------------- */
var L_HALL = lightSet([0.26, 0.24, 0.205], [0.175, 0.158, 0.132]), L_CIN = lightSet([0.25, 0.232, 0.2], [0.168, 0.152, 0.128]), L_SRV = lightSet([0.24, 0.237, 0.226], [0.16, 0.157, 0.15]);
var L_SCR = lightSet([0.13, 0.11, 0.1], [0.08, 0.07, 0.065]), L_TN = lightSet([0.25, 0.232, 0.2], [0.168, 0.152, 0.128]), L_TS = lightSet([0.25, 0.232, 0.2], [0.168, 0.152, 0.128]), L_GAR = lightSet([0.22, 0.218, 0.2], [0.147, 0.144, 0.132]), L_CR = lightSet([0.07, 0.06, 0.048], [0.042, 0.036, 0.03]), L_VLT = lightSet([0.23, 0.218, 0.198], [0.154, 0.145, 0.132]), L_SHR = lightSet([0.05, 0.034, 0.032], [0.03, 0.02, 0.019]);
var PLQ = ['Cinema', 'Servers', 'Store', 'Guard room', 'Office', 'Stairs', 'Idol hall', 'Vault'];      /* the names on the wooden signs by the doors */
var WARM = [1.0, 0.8, 0.52], COLD = [0.78, 0.88, 1.0], TUBE = [0.84, 1.0, 0.82], EMER = [1.0, 0.36, 0.16], WHITE = [1.0, 0.98, 0.94];

/* ---------------- the texture pack ---------------- */
function extTextures() {
  function tx(w, h, fn) { return pixTex(w, h, function (put) { for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) put(x, y, fn(x, y)); }); }
  function shade(c, k) { return [Math.min(255, c[0] * k), Math.min(255, c[1] * k), Math.min(255, c[2] * k)]; }
  var n4 = noise2(301, 4), n8 = noise2(302, 8), n16 = noise2(303, 16), n32 = noise2(304, 32), r = rand(77), i;
  function lumpy(x, y, N) { return 0.5 + (n4(x / N * 4, y / N * 4) - 0.5) * 0.6 + (n16(x / N * 16, y / N * 16) - 0.5) * 0.35 + (n32(x / N * 32, y / N * 32) - 0.5) * 0.25; }

  var conc = pal(['#5a5b58', '#676864', '#74756f', '#81827b', '#8e8f87']);
  TEX.xConc = tx(64, 64, function (x, y) {                 /* poured wall panels: a seam every 1.6 m and four tie holes in each */
    if (x % 32 === 0 || y % 32 === 0) return conc[0];
    var hx = x % 32, hy = y % 32; if ((hx === 8 || hx === 24) && (hy === 8 || hy === 24)) return [60, 60, 58];
    return pick(conc, lumpy(x, y, 64), x, y);
  });
  var flo = pal(['#6a6863', '#76746e', '#828079', '#8e8c84']);
  TEX.xFloor = tx(64, 64, function (x, y) { if (x % 32 === 0 || y % 32 === 0) return [86, 84, 80]; return pick(flo, lumpy(x + 13, y + 7, 64), x, y); });
  var asp = pal(['#343537', '#3e3f41', '#48494b', '#525355']);
  TEX.xAsph = tx(64, 64, function (x, y) { var v = lumpy(x + 31, y + 5, 64); return (n32(x / 2 + 9, y / 2) > 0.93) ? [112, 112, 108] : pick(asp, v - (n8(x / 8, y / 8) > 0.8 ? 0.35 : 0), x, y); });
  TEX.xTile = tx(32, 32, function (x, y) {                 /* the lobby floor: cream and maroon squares */
    if (x % 16 === 0 || y % 16 === 0) return [58, 46, 40];
    var dark = ((x >> 4) + (y >> 4)) % 2, k = 0.94 + n8(x / 4, y / 4) * 0.12; return shade(dark ? [122, 47, 42] : [207, 198, 174], k);
  });
  TEX.xCarpet = tx(32, 32, function (x, y) {               /* cinema carpet: red with gold diamonds */
    var a = Math.abs(((x + 8) % 16) - 8) + Math.abs(((y + 8) % 16) - 8), b = Math.abs((x % 16) - 8) + Math.abs((y % 16) - 8);
    if (b === 5 && ((x >> 4) + (y >> 4)) % 2 === 0) return [199, 154, 58];
    if (b < 2 && ((x >> 4) + (y >> 4)) % 2 === 1) return [168, 132, 47];
    return shade([110, 31, 36], 0.9 + bay(x, y) * 0.2 + (a === 8 ? 0.12 : 0));
  });
  var cur = pal(['#3c1013', '#4d1619', '#5f1c20', '#712327', '#83292e']);
  TEX.xCurtain = tx(32, 32, function (x, y) { return pick(cur, 0.5 + 0.48 * Math.sin(x / 32 * Math.PI * 8) + (y % 32 === 0 ? -0.3 : 0), x, y); });      /* heavy curtain folds */
  var pla = pal(['#aaa089', '#b6ab94', '#c1b79f', '#ccc2aa']);
  TEX.xPlaster = tx(64, 64, function (x, y) { return pick(pla, lumpy(x + 3, y + 40, 64), x, y); });
  var woo = pal(['#4f3220', '#5e3c26', '#6d462c', '#7c5033', '#8b5b3a']), grain = []; for (i = 0; i < 32; i++) grain.push(r());
  TEX.xWood = tx(32, 32, function (x, y) { if (y % 8 === 0) return woo[0]; var p = y >> 3; return pick(woo, 0.25 + grain[(p * 7) % 32] * 0.5 + (n16(x / 2 + p * 9, p) - 0.5) * 0.5, x, y); });      /* planks, four to a tile */
  var met = pal(['#50555b', '#5f656c', '#6e747c', '#7e858d', '#8e959d']);
  TEX.xMetal = tx(32, 32, function (x, y) {                /* a plate with a rivet in each corner */
    if (x === 0 || y === 0) return met[0]; if (x === 31 || y === 31) return met[4];
    var cx = Math.min(x, 31 - x), cy = Math.min(y, 31 - y); if (cx >= 3 && cx <= 4 && cy >= 3 && cy <= 4) return (cx === 3 && cy === 4) ? met[4] : met[0];
    return pick(met, 0.5 + (n8(x / 4, y / 4) - 0.5) * 0.5 + (n32(x, y * 0.2) - 0.5) * 0.25, x, y);
  });
  TEX.xRack = tx(32, 64, function (x, y) {                 /* the front of a server rack: rows of drives, each with its little light */
    if (x < 2 || x > 29 || y < 2 || y > 61) return [18, 19, 22];
    var row = Math.floor((y - 2) / 6), ry = (y - 2) % 6, vent = row % 4 === 3;
    if (ry === 5) return [14, 15, 17];
    if (vent) return (x % 2 === 0 && ry > 0 && ry < 4) ? [10, 10, 12] : [44, 46, 51];
    if (x === 4 && ry === 2) return hash3x(row, 7) > 0.25 ? [70, 255, 120] : [255, 176, 40];
    if (x >= 7 && x <= 27 && ry >= 1 && ry <= 3) return (x - 7) % 7 === 6 ? [24, 25, 28] : [58, 61, 67];
    return [34, 36, 40];
  });
  TEX.xRaised = tx(32, 32, function (x, y) { if (x === 0 || y === 0) return [70, 72, 76]; if (x % 4 === 2 && y % 4 === 2) return [116, 119, 124]; return shade([150, 154, 160], 0.95 + bay(x, y) * 0.1); });      /* a lift-out floor tile with its air holes */
  TEX.xCeil = tx(32, 32, function (x, y) { if (x === 0 || y === 0) return [96, 96, 92]; return hash3x(x * 31 + y, 3) > 0.9 ? [150, 150, 144] : shade([196, 195, 188], 0.96 + bay(x, y) * 0.08); });
  var bri = pal(['#40271f', '#4f3026', '#5e392d', '#6d4234', '#7c4b3b']), tone = []; for (i = 0; i < 64; i++) tone.push(r());
  TEX.xBrick = tx(64, 32, function (x, y) {                /* old brick, 40 by 20 cm */
    var row = y >> 3, sx = (x + (row % 2) * 8) % 64, col = sx >> 4; if (y % 8 === 0 || sx % 16 === 0) return [38, 34, 32];
    return pick(bri, 0.15 + tone[(row * 5 + col * 3) % 64] * 0.7 + (n32(x / 2, y / 2) - 0.5) * 0.3, x, y);
  });
  var ste = pal(['#666c74', '#757b83', '#848a92', '#9399a1', '#a2a8b0', '#b4bac2']);
  TEX.xVault = tx(64, 64, function (x, y) {                /* brushed steel plates with a rivet every 20 cm round the edge */
    var hx = x % 32, hy = y % 32; if (hx === 0 || hy === 0) return ste[0];
    if ((hx === 3 || hx === 28 || hy === 3 || hy === 28) && (hx % 8 === 3 || hx === 28) && (hy % 8 === 3 || hy === 28)) return ste[5];
    return pick(ste, 0.45 + (n32(x * 0.12, y) - 0.5) * 0.7, x, y);
  });
  TEX.xBoxes = tx(32, 32, function (x, y) {                /* a wall of safe-deposit boxes: a little door with a lock and a number plate, eight to the metre */
    var hx = x % 16, hy = y % 8; if (hx === 0 || hy === 0) return [46, 50, 56];
    if (hx === 12 && (hy === 3 || hy === 4)) return [214, 178, 76]; if (hx >= 3 && hx <= 7 && hy === 4) return [176, 182, 190];
    return shade([122, 128, 136], 0.92 + bay(x, y) * 0.12 + (hy === 1 ? 0.1 : hy === 7 ? -0.12 : 0));
  });
  var pip = pal(['#2a5236', '#346341', '#3e744c', '#488557']);
  TEX.xPipe = tx(32, 32, function (x, y) { if (hash3x(x * 17 + y * 3, 11) > 0.965) return [112, 76, 46]; return pick(pip, 0.5 + (n8(x / 4, y / 4) - 0.5) * 0.7, x, y); });      /* green paint, chipped to rust here and there */
  var sea = pal(['#5c121b', '#6e1822', '#801e29', '#922430']);
  TEX.xSeat = tx(16, 16, function (x, y) { return pick(sea, 0.5 + (n8(x / 2, y / 2) - 0.5) * 0.6, x, y); });
  TEX.xStripe = tx(32, 32, function (x, y) { return ((x + y) >> 3) % 2 ? [217, 176, 52] : [34, 32, 30]; });
  TEX.xDoor = tx(32, 64, function (x, y) {                 /* a lift door: brushed steel, darker at the edges */
    if (x === 0 || x === 31) return [52, 55, 60]; if (y < 2 || y > 61) return [66, 70, 76];
    return shade([150, 156, 164], 0.86 + (n32(x, y * 0.08) - 0.5) * 0.3 + (x === 1 ? -0.2 : x === 30 ? 0.12 : 0));
  });
  var sto = pal(['#676965', '#777975', '#878984', '#979994', '#a7a9a3']), crack = {};
  for (i = 0; i < 5; i++) { var cx = Math.floor(r() * 64), cy = Math.floor(r() * 64), len = 16 + Math.floor(r() * 22), dir = r() < 0.5 ? 1 : -1, k; for (k = 0; k < len; k++) { crack[((cx % 64 + 64) % 64) + ',' + ((cy % 64 + 64) % 64)] = 1; var t = r(); if (t < 0.55) cy++; else if (t < 0.85) cx += dir; else { cx += dir; cy++; } } }
  TEX.xStone = tx(64, 64, function (x, y) {                /* the idol's stone: the same basic texture as the stone idol you collect */
    if (crack[x + ',' + y]) return [70, 72, 69]; if (crack[((x + 63) % 64) + ',' + y]) return [184, 186, 180];
    return pick(sto, 0.5 + (n4(x / 16, y / 16) - 0.5) * 0.55 + (n8(x / 8, y / 8) - 0.5) * 0.3 + (hash3x(x * 64 + y, 5) - 0.5) * 0.3, x, y);
  });
  TEX.xScreen = pixTex(64, 32, function (put) {            /* what the projector is throwing: a blank reel, with the lamp's hot spot and scratches */
    var x, y; for (y = 0; y < 32; y++) for (x = 0; x < 64; x++) { var d = Math.hypot((x - 32) / 32, (y - 16) / 16), v = 1 - d * 0.42 + (bay(x, y) - 0.5) * 0.08; put(x, y, [214 * v, 226 * v, 240 * v]); }
    for (i = 0; i < 7; i++) { var sx = Math.floor(r() * 64), s0 = Math.floor(r() * 20), sl = 6 + Math.floor(r() * 12); for (y = s0; y < s0 + sl && y < 32; y++) put(sx, y, [120, 128, 140]); }
  }, true);
  /* every pack colour in one strip, so all the pack models are one surface. Their colours are stored dark (the files keep them that way), so they are lifted here.
     After them come the car paints (three shades each), rust and soot: a parked car takes its paint from here, not from the bright one it came with. */
  var cols = XPACK_COLOURS.map(function (hx) { var v = parseInt(hx, 16), f = function (c) { return Math.round(255 * Math.pow(c / 255, 1 / 2.2)); }; return [f(v >> 16 & 255), f(v >> 8 & 255), f(v & 255)]; });
  XPAL = {}; XPACK_COLOURS.forEach(function (hx, j) { XPAL[hx] = j; });
  Object.keys(XPAINT).forEach(function (name) { var v = XPAINT[name]; [0.8, 1.0, 1.13].forEach(function (k, lv) { XPAL[name + lv] = cols.length; cols.push([Math.min(255, (v >> 16 & 255) * k), Math.min(255, (v >> 8 & 255) * k), Math.min(255, (v & 255) * k)]); }); });
  var pc = document.createElement('canvas'), n = cols.length; pc.width = n; pc.height = 1; var pg = pc.getContext('2d');
  cols.forEach(function (c, j) { pg.fillStyle = 'rgb(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ')'; pg.fillRect(j, 0, 1, 1); });
  XPALN = n;
  TEX.xPack = new T.CanvasTexture(pc); TEX.xPack.magFilter = TEX.xPack.minFilter = T.NearestFilter; TEX.xPack.generateMipmaps = false; TEX.xPack.userData = { w: n, h: 1 };
  /* lettering, hardened into pixels */
  function sign(w, h, text, ink, back, font, size) {
    return signTex(w, h, function (g) { g.fillStyle = back; g.fillRect(0, 0, w, h); g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = size + 'px ' + (font || STENCIL); g.fillText(text, w / 2, h / 2 + size * 0.06); }, { levels: 6, seed: w + text.length });
  }
  TEX.xExit = sign(96, 40, 'EXIT', '#d8ffe0', '#0d3a1c', SIGN, 34);
  TEX.xCinema = sign(256, 56, 'CINEMA', '#ffe9a8', '#3a1012', SIGN, 50);
  TEX.xLevel = sign(128, 64, 'P2', '#f2f2ea', '#1d4f8f', SIGN, 56);
  TEX.xVaultSign = sign(160, 40, 'VAULT', '#22201e', '#d9b034', STENCIL, 30);
  TEX.xServer = sign(192, 40, 'SERVER ROOM', '#dfe8f2', '#1f2a36', STENCIL, 26);
  TEX.xTickets = sign(128, 28, 'TICKETS', '#ffe9a8', '#3a1012', SIGN, 24); TEX.xSnacks = sign(128, 32, 'SNACKS', '#3a1012', '#f0c44a', SIGN, 28);
  TEX.xTunnel = sign(128, 32, 'TUNNEL', '#e8e2d2', '#4a2a22', STENCIL, 22); TEX.xStairsA = sign(128, 40, 'STAIRS A', '#f2f2ea', '#245c38', SIGN, 30); TEX.xStairsB = sign(128, 40, 'STAIRS B', '#f2f2ea', '#245c38', SIGN, 30);
  TEX.xShutter = tx(32, 32, function (x, y) { if (y % 4 === 0) return [52, 55, 58]; return shade([126, 130, 134], 0.9 + (y % 4 === 1 ? -0.14 : y % 4 === 3 ? 0.1 : 0) + (n32(x, y * 0.1) - 0.5) * 0.25); });      /* a roll-down shutter: slats */
  TEX.xVent = tx(32, 16, function (x, y) { if (x < 1 || x > 30 || y < 1 || y > 14) return [70, 74, 80]; return y % 3 === 0 ? [28, 30, 34] : shade([150, 155, 162], y % 3 === 1 ? 1.05 : 0.86); });      /* louvres */
  TEX.xBand = tx(32, 8, function (x, y) { return hash3x(x * 9 + y * 5, 21) > 0.9 ? [118, 119, 112] : shade([196, 160, 44], 0.9 + bay(x, y) * 0.2); });      /* a painted yellow line, chipped */
  TEX.xPop = tx(16, 16, function (x, y) { if (x < 1 || x > 14 || y < 1 || y > 14) return [90, 20, 22]; var h = hash3x(x * 7 + y * 13, 4); return y < 9 && h > 0.35 ? (h > 0.7 ? [255, 244, 190] : [240, 200, 96]) : [255, 222, 140]; });      /* the popcorn machine's window */
  TEX.xPipeR = tx(16, 16, function (x, y) { return hash3x(x * 17 + y * 3, 12) > 0.94 ? [74, 50, 40] : shade([138, 44, 36], 0.86 + bay(x, y) * 0.26); });
  /* the army crate: one design in two sizes, the only loot container on the map */
  function olive(g, w, h, seed) {
    var rr = rand(seed), i; g.fillStyle = '#4c5b34'; g.fillRect(0, 0, w, h);
    for (i = 0; i < w * h * 0.4; i++) { g.fillStyle = rr() < 0.5 ? 'rgba(28,38,16,0.4)' : 'rgba(128,146,88,0.3)'; g.fillRect(Math.floor(rr() * w), Math.floor(rr() * h), rr() < 0.3 ? 2 : 1, 1); }
    g.fillStyle = '#2a331e'; g.fillRect(0, 0, w, 2); g.fillRect(0, h - 2, w, 2); g.fillRect(0, 0, 2, h); g.fillRect(w - 2, 0, 2, h);
  }
  function steel(g, x, y, w, h) { g.fillStyle = '#3a3e42'; g.fillRect(x, y, w, h); g.fillStyle = '#868c92'; g.fillRect(x + 1, y + 1, w - 2, h - 2); g.fillStyle = '#b4bac0'; g.fillRect(x + 1, y + 1, w - 2, 1); }
  TEX.xCrateF = signTex(64, 32, function (g, w, h) {           /* front and back: the lid's seam, two latches, steel corners and the stencil */
    olive(g, w, h, 41); g.fillStyle = '#20281a'; g.fillRect(2, 9, w - 4, 2);
    [[0, 0], [w - 6, 0], [0, h - 6], [w - 6, h - 6]].forEach(function (c) { steel(g, c[0], c[1], 6, 6); }); steel(g, 12, 5, 6, 10); steel(g, 46, 5, 6, 10);
    g.fillStyle = '#eceed8'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '12px ' + STENCIL; g.fillText('ARMORY', w / 2, 21.5);
  }, { levels: 9, seed: 41 });
  TEX.xCrateE = signTex(32, 32, function (g, w, h) {           /* the ends: a rope handle */
    olive(g, w, h, 42); g.fillStyle = '#20281a'; g.fillRect(2, 9, w - 4, 2); g.fillStyle = '#1c2216'; g.fillRect(8, 16, 16, 8); g.fillStyle = '#4c5b34'; g.fillRect(10, 16, 12, 6); g.fillStyle = '#a08a58'; g.fillRect(9, 21, 14, 2);
  }, { levels: 9, seed: 42 });
  TEX.xCrateT = signTex(64, 32, function (g, w, h) {           /* the lid: two painted bands and its number */
    olive(g, w, h, 43); [[0, 0], [w - 6, 0], [0, h - 6], [w - 6, h - 6]].forEach(function (c) { steel(g, c[0], c[1], 6, 6); });
    g.fillStyle = '#c2a02e'; g.fillRect(9, 2, 4, h - 4); g.fillRect(51, 2, 4, h - 4);
    g.fillStyle = '#d9dbc6'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '12px ' + STENCIL; g.fillText('No.7', w / 2, h / 2 + 1);
  }, { levels: 9, seed: 43 });
  /* film posters: famous films, remade with apes. The titles are the joke; the pictures are our own. */
  function ape(g, cx, cy, r, fur, skin) {                     /* a plain ape head: fur, ears, a paler face, eyes under the brow */
    function dot(x, y, rx, ry, c) { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 6.3); g.fill(); }
    dot(cx - r * 0.95, cy - r * 0.05, r * 0.3, r * 0.3, fur); dot(cx + r * 0.95, cy - r * 0.05, r * 0.3, r * 0.3, fur); dot(cx, cy, r, r, fur);
    dot(cx, cy + r * 0.3, r * 0.66, r * 0.58, skin); dot(cx - r * 0.34, cy - r * 0.16, r * 0.3, r * 0.26, skin); dot(cx + r * 0.34, cy - r * 0.16, r * 0.3, r * 0.26, skin);
    g.fillStyle = '#17110d'; var e = Math.max(1.5, r * 0.2); g.fillRect(cx - r * 0.34 - e / 2, cy - r * 0.2, e, e); g.fillRect(cx + r * 0.34 - e / 2, cy - r * 0.2, e, e);
    g.fillRect(cx - r * 0.3, cy + r * 0.55, r * 0.6, Math.max(1, r * 0.1)); g.fillRect(cx - r * 0.14, cy + r * 0.2, 1.5, 1.5); g.fillRect(cx + r * 0.14 - 1.5, cy + r * 0.2, 1.5, 1.5);
  }
  function poster(seed, back, draw, l1, l2, ink, s1, s2) {
    return signTex(64, 96, function (g, w, h) {
      g.fillStyle = back; g.fillRect(0, 0, w, h); draw(g, w, h); g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = (s1 || 10) + 'px ' + SIGN; g.fillText(l1, w / 2, 73); g.font = (s2 || 13) + 'px ' + SIGN; g.fillText(l2, w / 2, 86);
      g.fillStyle = '#16120f'; g.fillRect(0, 0, w, 2); g.fillRect(0, h - 2, w, 2); g.fillRect(0, 0, 2, h); g.fillRect(w - 2, 0, 2, h);
    }, { levels: 8, seed: seed });
  }
  var FUR = '#3d2b1f', SKIN = '#a67c5b';
  TEX.xPoster1 = poster(51, '#0e0d0c', function (g) {          /* a boss in a hat and bow tie */
    ape(g, 32, 40, 17, FUR, SKIN); g.fillStyle = '#2d2d33'; g.fillRect(12, 22, 40, 4); g.fillRect(19, 9, 26, 14); g.fillStyle = '#8c1c1c'; g.fillRect(19, 20, 26, 2);
    g.fillStyle = '#b01e1e'; g.beginPath(); g.moveTo(25, 58); g.lineTo(32, 61); g.lineTo(25, 64); g.fill(); g.beginPath(); g.moveTo(39, 58); g.lineTo(32, 61); g.lineTo(39, 64); g.fill();
  }, 'THE', 'APEFATHER', '#f2efe6', 9, 13);
  TEX.xPoster2 = poster(52, '#d9772e', function (g) {          /* an ape astronaut finds a planet with a human on it */
    g.fillStyle = '#ffd98a'; g.beginPath(); g.arc(46, 24, 12, 0, 6.3); g.fill(); g.fillStyle = '#3a1f14'; g.beginPath(); g.moveTo(0, 60); g.lineTo(26, 50); g.lineTo(64, 44); g.lineTo(64, 66); g.lineTo(0, 66); g.fill();
    g.fillStyle = '#140b08'; g.fillRect(49, 36, 2, 9); g.fillRect(48, 33, 4, 4); g.fillRect(46, 38, 8, 1.5);
    g.fillStyle = '#dfe6ee'; g.beginPath(); g.arc(19, 42, 15, 0, 6.3); g.fill(); g.fillStyle = '#28323c'; g.beginPath(); g.arc(19, 42, 13, 0, 6.3); g.fill(); ape(g, 19, 43, 9.5, FUR, SKIN);
  }, 'PLANET OF', 'THE HUMANS', '#fff1d0', 10, 12);
  TEX.xPoster3 = poster(53, '#161d2b', function (g) {          /* an ape at the wheel, at night */
    var k; g.fillStyle = '#3b3f46'; g.fillRect(0, 48, 64, 18); g.fillStyle = '#d9d9cf'; for (k = 0; k < 4; k++) g.fillRect(2 + k * 18, 56, 9, 2);
    g.fillStyle = '#e8ecf2'; for (k = 0; k < 5; k++) g.fillRect(2, 14 + k * 6, 14 - k * 2, 1);
    g.fillStyle = '#b3261e'; g.fillRect(14, 34, 44, 12); g.fillRect(24, 24, 24, 11); g.fillStyle = '#9fc4d8'; g.fillRect(27, 26, 18, 8); ape(g, 37, 30, 6, FUR, SKIN);
    g.fillStyle = '#111'; g.beginPath(); g.arc(24, 47, 6, 0, 6.3); g.fill(); g.beginPath(); g.arc(48, 47, 6, 0, 6.3); g.fill(); g.fillStyle = '#9aa0a8'; g.fillRect(22, 45, 4, 4); g.fillRect(46, 45, 4, 4); g.fillStyle = '#ffe07a'; g.fillRect(56, 37, 3, 3);
  }, 'FAST &', 'FURRIEST', '#f0c44a', 11, 14);
  TEX.xPoster4 = poster(54, '#1d4a2d', function (g) {          /* swinging through the trees */
    var k, rr = rand(54); g.fillStyle = '#153a22'; for (k = 0; k < 16; k++) { g.beginPath(); g.arc(rr() * 64, rr() * 30, 5 + rr() * 6, 0, 6.3); g.fill(); }
    g.strokeStyle = '#6b4a2a'; g.lineWidth = 2; g.beginPath(); g.moveTo(8, 0); g.quadraticCurveTo(14, 26, 34, 30); g.stroke();
    g.strokeStyle = FUR; g.lineWidth = 4; g.beginPath(); g.moveTo(34, 30); g.lineTo(40, 42); g.stroke(); g.beginPath(); g.moveTo(40, 52); g.lineTo(52, 62); g.stroke(); g.beginPath(); g.moveTo(38, 54); g.lineTo(30, 64); g.stroke();
    g.fillStyle = FUR; g.fillRect(34, 44, 12, 13); ape(g, 42, 42, 9, FUR, SKIN);
  }, 'LORD OF THE', 'SWINGS', '#f0e6b0', 10, 15);
  TEX.xPoster5 = poster(55, '#7a1418', function (g) {          /* lowered on a rope, banana in hand */
    var k; g.strokeStyle = 'rgba(255,220,220,0.5)'; g.lineWidth = 1; for (k = 0; k < 4; k++) { g.beginPath(); g.moveTo(0, 12 + k * 13); g.lineTo(64, 4 + k * 15); g.stroke(); }
    g.strokeStyle = '#e9e4d6'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(32, 0); g.lineTo(32, 24); g.stroke();
    g.fillStyle = '#17181c'; g.fillRect(25, 40, 14, 14); g.strokeStyle = '#17181c'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(26, 44); g.lineTo(14, 38); g.stroke(); g.beginPath(); g.moveTo(38, 44); g.lineTo(50, 38); g.stroke(); g.beginPath(); g.moveTo(28, 54); g.lineTo(24, 64); g.stroke(); g.beginPath(); g.moveTo(36, 54); g.lineTo(40, 64); g.stroke();
    ape(g, 32, 33, 9, FUR, SKIN); g.strokeStyle = '#f0c93a'; g.lineWidth = 3; g.beginPath(); g.arc(52, 31, 6, 0.3, 2.2); g.stroke();
  }, 'MISSION:', 'IMAPESSIBLE', '#f6f1e4', 10, 11);
  /* wear: stains, streaks, cracks and cobwebs laid over walls and floors. They are dithered, so they stay hard pixels like everything else. */
  function wear(w, h, fn, tiles) { return pixTex(w, h, function (put) { for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) { var c = fn(x, y); if (c) put(x, y, c, 255); else put(x, y, [0, 0, 0], 0); } }, !tiles); }
  /* dirt and shadow are the two things here that are soft on purpose: neither has hard pixels in life */
  function soft(w, h, col, fn) { return smoothTex(pixTex(w, h, function (put) { for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) put(x, y, col, Math.round(255 * Math.max(0, Math.min(1, fn(x, y))))); }, true)); }
  function sstep(v) { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }
  TEX.xStain = soft(32, 32, [30, 27, 25], function (x, y) { var d = Math.hypot(x - 15.5, y - 15.5) / 16; return 0.6 * sstep(1.15 - d * 1.35 + (n8(x / 4 + 3, y / 4) - 0.5) * 0.9); });
  TEX.xStreak = soft(16, 64, [34, 30, 26], function (x, y) { var t = y / 63; return 0.5 * sstep(t * 1.25 * (1.0 - Math.abs(x - 7.5) / 8) + (n16(x / 2, y / 8) - 0.5) * 0.35); });
  TEX.xRustS = soft(16, 64, [110, 62, 34], function (x, y) { var t = y / 63; return 0.6 * sstep(t * 1.25 * (1.0 - Math.abs(x - 7.5) / 7) + (n16(x / 2 + 5, y / 8) - 0.5) * 0.35); });
  TEX.xShade = soft(32, 32, [0, 0, 0], function (x, y) { var dx = Math.abs(x - 15.5) / 15.5, dy = Math.abs(y - 15.5) / 15.5; return 0.62 * (1 - sstep((Math.max(Math.max(dx, dy), Math.hypot(dx, dy) * 0.8) - 0.42) / 0.58)); });      /* what a thing does to the floor it stands on */
  TEX.xAO = soft(4, 16, [0, 0, 0], function (x, y) { return 0.52 * Math.pow(1 - y / 15, 1.7); });      /* and what a wall does to the floor and ceiling it meets */
  var blk = pal(['#6f6c63', '#7d7a70', '#8b887d', '#99958a', '#a6a296']);
  TEX.xBlock = tx(64, 32, function (x, y) {                    /* big stone blocks, two courses, each block its own shade */
    var row = y >> 4, xx = (x + row * 8) & 63, col = xx >> 4, e = (y & 15) === 0 || (xx & 15) === 0; if (e) return [58, 56, 52];
    return pick(blk, 0.18 + hash3x(col * 3 + row * 11, 5) * 0.5 + (n16(x / 3, y / 3) - 0.5) * 0.3 + ((y & 15) === 15 ? 0.12 : 0), x, y);
  });
  var crk = {}; (function () { var rr = rand(91), k, b; for (b = 0; b < 3; b++) { var cx = 6 + rr() * 20, cy = 2 + rr() * 6; for (k = 0; k < 70; k++) { crk[Math.round(cx) + ',' + Math.round(cy)] = 1; cy += 0.8; cx += (rr() - 0.5) * 2.2 + (b - 1) * 0.35; if (cx < 1 || cx > 62 || cy > 62) break; } } })();
  TEX.xCrack = wear(64, 64, function (x, y) { return crk[x + ',' + y] ? [26, 26, 26] : null; });
  TEX.xWeb = wear(32, 32, function (x, y) {                    /* a cobweb spun out of the top left corner */
    var dx = x, dy = 31 - y, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx) / (Math.PI / 2); if (r > 30) return null;
    var spoke = Math.abs(a * 5 - Math.round(a * 5)) < 0.05 + 0.5 / (r + 1), ring = Math.abs((r + Math.sin(a * 15.7) * 1.5) % 6 - 3) < 0.55 && r > 3;
    return spoke || ring ? [206, 206, 200] : null;
  });
  TEX.xPeel = wear(32, 32, function (x, y) { var d = Math.hypot(x - 15.5, y - 15.5) / 16 + (n8(x / 4, y / 4 + 7) - 0.5) * 0.7; return d < 0.62 ? [150, 138, 116] : d < 0.72 ? [108, 98, 82] : null; });
  TEX.xMesh = wear(16, 16, function (x, y) { return (x + y) % 8 === 0 || (x - y + 16) % 8 === 0 ? [150, 155, 160] : null; }, true);      /* chain-link */
  TEX.xPeg = tx(16, 16, function (x, y) { return (x % 8 === 4 && y % 8 === 4) ? [70, 56, 40] : shade([178, 152, 114], 0.94 + bay(x, y) * 0.12); });
  TEX.xCab = tx(16, 32, function (x, y) { var d = y % 16; if (x === 0 || x === 15 || d === 0) return [58, 62, 66]; if (d === 10 && x >= 5 && x <= 10) return [196, 200, 204]; if (d >= 5 && d <= 6 && x >= 6 && x <= 9) return [222, 220, 204]; return shade([128, 134, 126], 0.92 + bay(x, y) * 0.14); });
  TEX.xBoxC = tx(16, 16, function (x, y) { if (x === 0 || y === 0) return [104, 78, 50]; if (y >= 7 && y <= 8) return [196, 176, 132]; return shade([158, 122, 80], 0.9 + bay(x, y) * 0.18); });      /* a cardboard box, taped shut */
  TEX.xMon = tx(16, 16, function (x, y) { if (x < 1 || x > 14 || y < 1 || y > 14) return [20, 22, 24]; return (y % 3 === 0 && x > 2 && x < 3 + hash3x(y, 2) * 10) ? [120, 255, 170] : [18, 46, 40]; });
  TEX.xWhite = tx(32, 16, function (x, y) { if (x < 1 || x > 30 || y < 1 || y > 14) return [120, 124, 128]; return (y % 4 === 2 && x > 3 && x < 6 + hash3x(y, 9) * 22 && hash3x(x, y) > 0.25) ? [40, 60, 150] : [232, 234, 230]; });
  TEX.xLobby = tx(64, 64, function (x, y) {                    /* lobby walls: dark panelling below a rail, plaster above, a painted band under the ceiling */
    if (y < 18) return (x % 16 === 0 || y === 0) ? [58, 26, 24] : shade([104, 44, 40], 0.9 + bay(x, y) * 0.16 + (y === 17 ? 0.2 : 0));
    if (y < 20) return [176, 140, 70]; if (y > 59) return [122, 50, 44];
    return pick(pla, lumpy(x + 3, y + 40, 64), x, y);
  });
  TEX.xGlyph = signTex(32, 48, function (g, w, h) {            /* a carved stone panel: the idol, cut in outline */
    g.fillStyle = '#8b8d88'; g.fillRect(0, 0, w, h); g.fillStyle = '#5c5e5a'; g.fillRect(0, 0, w, 2); g.fillRect(0, h - 2, w, 2); g.fillRect(0, 0, 2, h); g.fillRect(w - 2, 0, 2, h);
    g.strokeStyle = '#4a4c48'; g.lineWidth = 1.5; g.beginPath(); g.arc(16, 15, 7, 0, 6.3); g.stroke(); g.strokeRect(8, 23, 16, 14); g.strokeRect(5, 37, 22, 6); g.fillStyle = '#4a4c48'; g.fillRect(12, 13, 2, 2); g.fillRect(18, 13, 2, 2); g.fillRect(13, 18, 6, 1);
  }, { levels: 7, seed: 71 });
  TEX.xApes = sign(160, 48, 'APES ONLY', '#1b1a17', '#d9b034', STENCIL, 30); TEX.xStorage = sign(128, 40, 'STORAGE', '#e8e2d2', '#33383d', STENCIL, 24); TEX.xGuard = sign(160, 40, 'GUARD ROOM', '#e8e2d2', '#33383d', STENCIL, 24); TEX.xOffice = sign(128, 40, 'OFFICE', '#e8e2d2', '#33383d', STENCIL, 24);
  TEX.xDirCL = sign(160, 40, '< CINEMA', '#f2f2ea', '#7a2a26', SIGN, 28); TEX.xDirCR = sign(160, 40, 'CINEMA >', '#f2f2ea', '#7a2a26', SIGN, 28); TEX.xDirSL = sign(160, 40, '< SERVERS', '#f2f2ea', '#26466e', SIGN, 28); TEX.xDirSR = sign(160, 40, 'SERVERS >', '#f2f2ea', '#26466e', SIGN, 28);
  ['A', 'B', 'C'].forEach(function (L) { TEX['xPil' + L] = sign(48, 48, L, '#f2f2ea', '#1d4f8f', SIGN, 40); });
  /* the vault's own crate: black steel bound in gold, lit from inside along the lid's seam */
  function vaultFace(g, w, h, seed) {
    var rr = rand(seed), i; g.fillStyle = '#17181c'; g.fillRect(0, 0, w, h);
    for (i = 0; i < w * h * 0.3; i++) { g.fillStyle = rr() < 0.5 ? 'rgba(0,0,0,0.5)' : 'rgba(78,82,94,0.5)'; g.fillRect(Math.floor(rr() * w), Math.floor(rr() * h), 1, 1); }
    g.fillStyle = '#c59a34'; g.fillRect(0, 0, w, 3); g.fillRect(0, h - 3, w, 3); g.fillRect(0, 0, 3, h); g.fillRect(w - 3, 0, 3, h); g.fillStyle = '#f3dc8e'; g.fillRect(1, 1, w - 2, 1); g.fillRect(1, 1, 1, h - 2);
    g.fillStyle = '#6e5216'; for (i = 5; i < w - 4; i += 6) { g.fillRect(i, 1, 1, 1); g.fillRect(i, h - 2, 1, 1); }
  }
  TEX.xVCrateF = signTex(128, 32, function (g, w, h) {            /* (four times as wide as it is tall, like the crate's front: Dec 9, when the crate grew long enough for a kitted AWP) */
    vaultFace(g, w, h, 61); g.fillStyle = '#c59a34'; g.fillRect(22, 3, 4, h - 6); g.fillRect(102, 3, 4, h - 6); g.fillStyle = '#fff0b0'; g.fillRect(3, 9, w - 6, 2);
    ape(g, 64, 20.5, 7.5, '#c59a34', '#f3dc8e');                                                        /* no lock to pick: an ape's face in gold */
  }, { levels: 10, seed: 61 });
  TEX.xVCrateE = signTex(64, 32, function (g, w, h) {
    vaultFace(g, w, h, 62); g.fillStyle = '#fff0b0'; g.fillRect(3, 9, w - 6, 2); g.strokeStyle = '#c59a34'; g.lineWidth = 2; g.beginPath(); g.arc(32, 20, 5, 0, 6.3); g.stroke();
  }, { levels: 10, seed: 62 });
  TEX.xVCrateT = signTex(64, 32, function (g, w, h) {           /* the lid: gold bands, and an ape's face in gold */
    vaultFace(g, w, h, 63); g.fillStyle = '#c59a34'; g.fillRect(10, 3, 4, h - 6); g.fillRect(50, 3, 4, h - 6); ape(g, 32, 16, 9, '#c59a34', '#f3dc8e');
  }, { levels: 10, seed: 63 });
  /* the Keeper's shrine: smooth black walls, a red carpet with a gold-edged runner up the middle, banners with a gold hand, and hand prints in gold paint */
  TEX.xBlackW = tx(64, 64, function (x, y) { return shade([11, 10, 12], 0.7 + lumpy(x + 11, y + 70, 64) * 0.55 + (n8(x / 8 + 5, y / 8) > 0.8 ? 0.1 : 0)); });
  TEX.xRedC = tx(32, 32, function (x, y) { return shade([98, 16, 21], 0.82 + bay(x, y) * 0.2 + (n8(x / 4 + 9, y / 4 + 2) - 0.5) * 0.24); });
  TEX.xRunner = tx(32, 32, function (x, y) {
    if (x < 2 || x > 29) return shade([90, 15, 19], 0.9 + bay(x, y) * 0.15);
    if (x === 2 || x === 3 || x === 28 || x === 29) return shade([176, 136, 50], 0.88 + bay(x, y) * 0.22);
    if (x === 5 || x === 26) return [150, 112, 40];
    var d = Math.abs(x - 15.5) + Math.abs(y - 15.5); if (d < 5.2 && d > 3.2) return [166, 126, 46];
    return shade([122, 21, 26], 0.88 + bay(x, y) * 0.2);
  });
  function handPrint(g, cx, cy, s, rot, col) {              /* an ape's hand print: a broad palm, four long fingers, a short thumb set low */
    g.save(); g.translate(cx, cy); g.rotate(rot); g.scale(s, s); g.fillStyle = col;
    g.beginPath(); g.moveTo(-4.6, -1.6); g.lineTo(4.6, -1.6); g.quadraticCurveTo(5.8, 2, 4.4, 6.4); g.quadraticCurveTo(0, 9.6, -4.2, 6.6); g.quadraticCurveTo(-5.8, 2, -4.6, -1.6); g.fill();
    [[-3.7, -0.2, 8.4], [-1.25, -0.06, 10.6], [1.25, 0.05, 10.2], [3.7, 0.2, 8.0]].forEach(function (f) { g.save(); g.translate(f[0], -1.9); g.rotate(f[1]); g.beginPath(); g.ellipse(0, -f[2] / 2 - 0.7, 1.05, f[2] / 2, 0, 0, 6.3); g.fill(); g.restore(); });
    g.save(); g.translate(-5.0, 3.4); g.rotate(-0.95); g.beginPath(); g.ellipse(0, -3.6, 1.35, 3.4, 0, 0, 6.3); g.fill(); g.restore();
    g.restore();
  }
  TEX.xBannerH = signTex(48, 96, function (g, w, h) {       /* red cloth, gold edging, a gold hand, a forked foot */
    g.fillStyle = '#560d11'; g.fillRect(0, 0, w, h); g.fillStyle = '#741318'; g.fillRect(5, 0, w - 10, h);
    g.fillStyle = '#b08a32'; g.fillRect(0, 0, w, 4); g.fillRect(2, 6, 2, h - 6); g.fillRect(w - 4, 6, 2, h - 6);
    handPrint(g, 24, 40, 1.55, 0, '#c39a3a');
    g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(0, h + 1); g.lineTo(24, h - 17); g.lineTo(w, h + 1); g.closePath(); g.fill(); g.globalCompositeOperation = 'source-over';
  }, { levels: 9, seed: 71 });
  TEX.xHands = signTex(64, 64, function (g, w, h) { handPrint(g, 15, 44, 1.12, -0.3, '#a8842e'); handPrint(g, 35, 28, 1.28, 0.1, '#9a782a'); handPrint(g, 52, 47, 1.02, 0.42, '#b08c34'); }, { levels: 9, seed: 73, wear: 0.3 });
  /* one look for the whole place: the same tan block on every wall and ceiling, pale slabs underfoot, orange wood for posts and door frames, a brighter red carpet in the idol hall */
  TEX.xTanB = tx(64, 32, function (x, y) {                  /* blocks 0.48 m by 0.24 m, laid like bricks, a thin dark joint, each one its own shade */
    var row = y >> 3, off = (row & 1) * 8, bx = (x + off) & 15, by = y & 7, id = row * 5 + (((x + off) & 63) >> 4) * 3;
    if (by === 0 || bx === 0) return shade([80, 68, 54], 0.9 + bay(x, y) * 0.2);
    return shade([152, 134, 110], 0.86 + hash3x(id, 3.7) * 0.2 + (n8(x / 8 + row, y / 8 + 2) - 0.5) * 0.12 + (by === 7 ? 0.06 : by === 1 ? -0.07 : 0) + bay(x, y) * 0.04);
  });
  TEX.xTanF = tx(64, 64, function (x, y) { var bx = x & 31, by = y & 31; if (bx === 0 || by === 0) return [112, 103, 90]; return shade([160, 151, 134], 0.9 + lumpy(x + 5, y + 9, 64) * 0.18 + (n8(x / 8, y / 8 + 3) > 0.82 ? -0.07 : 0)); });
  TEX.xWoodT = tx(16, 64, function (x, y) { return shade([172, 98, 40], 0.84 + (n8(x / 2 + 7, y / 16) - 0.5) * 0.3 + bay(x, y) * 0.08); });
  TEX.xRedH = tx(32, 32, function (x, y) { return shade([160, 26, 22], 0.7 + n8(x / 2 + 3, y / 2 + 11) * 0.4 + bay(x, y) * 0.1); });
  TEX.xLampP = soft(32, 32, [255, 229, 178], function (x, y) { var d = Math.hypot((x - 15.5) / 16, (y - 17.5) / 16); return 0.62 * sstep(1 - d); });      /* the pool of light a wall lamp throws on its wall */
  PLQ.forEach(function (n, i) { TEX['xPq_' + n.replace(/ /g, '')] = signTex(64, 20, function (g, w, h) { g.fillStyle = '#8a5124'; g.fillRect(0, 0, w, h); g.fillStyle = '#774420'; g.fillRect(0, 6, w, 1); g.fillRect(0, 14, w, 1); g.fillStyle = '#f6f1e4'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 11px "Urbanist", sans-serif'; g.fillText(n, w / 2, h / 2 + 1); }, { levels: 8, seed: 80 + i }); });
}
function hash3x(a, b) { var n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n); }

/* ---------------- the surfaces, made again for each part of the map so each uses its own lamps ---------------- */
function extMats() {
  var m = {};
  m.xConc = roomMat({ tex: TEX.xConc, tile: 3.2, grime: 0.3 }); m.xFloor = roomMat({ tex: TEX.xFloor, tile: 3.2, grime: 0.22 }); m.xAsph = roomMat({ tex: TEX.xAsph, tile: 3.2, grime: 0.25 });
  m.xTile = roomMat({ tex: TEX.xTile, tile: 1.2, gloss: 0.25, shine: 30 }); m.xCarpet = roomMat({ tex: TEX.xCarpet, tile: 1.6 }); m.xCurtain = roomMat({ tex: TEX.xCurtain, tile: 1.6 });
  m.xPlaster = roomMat({ tex: TEX.xPlaster, tile: 3.2, grime: 0.2 }); m.xLobby = roomMat({ tex: TEX.xLobby, tile: [3.2, 4.4], grime: 0.16 }); m.xWood = roomMat({ tex: TEX.xWood, tile: 1.6 }); m.xMetal = roomMat({ tex: TEX.xMetal, tile: 0.8, gloss: 0.2, shine: 20 });
  m.xRack = roomMat({ tex: TEX.xRack, glow: 0.16 }); m.xRackTop = roomMat({ color: 0x1c1d21 }); m.xRaised = roomMat({ tex: TEX.xRaised, tile: 0.6 }); m.xCeil = roomMat({ tex: TEX.xCeil, tile: 0.6 });
  m.xBrick = roomMat({ tex: TEX.xBrick, tile: [1.6, 0.8], grime: 0.3 }); m.xVault = roomMat({ tex: TEX.xVault, tile: 1.6, gloss: 0.45, shine: 28 }); m.xBoxes = roomMat({ tex: TEX.xBoxes, tile: 0.8, gloss: 0.3, shine: 24 });
  m.xPipe = roomMat({ tex: TEX.xPipe, tile: 1.2, two: true }); m.xSeat = roomMat({ tex: TEX.xSeat, tile: 0.4 }); m.xStripe = roomMat({ tex: TEX.xStripe, tile: 0.8 });
  m.xDoor = roomMat({ tex: TEX.xDoor, gloss: 0.3, shine: 22 }); m.xStone = roomMat({ tex: TEX.xStone, tile: 2.4 }); m.xScreen = roomMat({ tex: TEX.xScreen, glow: 1.25, snap: false });
  m.xDark = roomMat({ color: 0x050506 }); m.xBlack = roomMat({ color: 0x141416 }); m.xPaintW = roomMat({ color: 0xb9b9ae, offset: true }); m.xPaintY = roomMat({ color: 0xc9a227, offset: true });
  m.xTube = roomMat({ color: 0xf2f8ff, glow: 2.2 }); m.xWarm = roomMat({ color: 0xffd9a0, glow: 2.0 }); m.xRed = roomMat({ color: 0xff3a22, glow: 1.8 }); m.xGreen = roomMat({ color: 0x4dff7a, glow: 1.6 }); m.xBlue = roomMat({ color: 0x4aa8ff, glow: 1.4 });
  m.xGold = roomMat({ color: 0xd9a62e, gloss: 0.6, shine: 30 });
  m.pk = roomMat({ tex: TEX.xPack, snap: false, grime: 0.42 });
  ['xExit', 'xCinema', 'xLevel', 'xVaultSign', 'xServer', 'xTickets', 'xSnacks', 'xTunnel', 'xStairsA', 'xStairsB'].forEach(function (k) { m[k] = roomMat({ tex: TEX[k], glow: k === 'xCinema' || k === 'xExit' || k === 'xSnacks' ? 0.95 : 0.3, snap: false }); });
  m.xCrateF = roomMat({ tex: TEX.xCrateF }); m.xCrateE = roomMat({ tex: TEX.xCrateE }); m.xCrateT = roomMat({ tex: TEX.xCrateT });
  ['xPoster1', 'xPoster2', 'xPoster3', 'xPoster4', 'xPoster5'].forEach(function (k) { m[k] = roomMat({ tex: TEX[k], glow: 0.42 }); });
  m.xVCrateF = roomMat({ tex: TEX.xVCrateF, glow: 0.32, gloss: 0.5, shine: 30 }); m.xVCrateE = roomMat({ tex: TEX.xVCrateE, glow: 0.32, gloss: 0.5, shine: 30 }); m.xVCrateT = roomMat({ tex: TEX.xVCrateT, glow: 0.32, gloss: 0.5, shine: 30 });
  m.xShutter = roomMat({ tex: TEX.xShutter, tile: 0.8 }); m.xVent = roomMat({ tex: TEX.xVent }); m.xBand = roomMat({ tex: TEX.xBand, tile: [0.8, 0.2], offset: true }); m.xPop = roomMat({ tex: TEX.xPop, glow: 1.1 });
  ['xCrack', 'xPeel'].forEach(function (k) { m[k] = roomMat({ tex: TEX[k], cut: true, offset: true, snap: false }); });
  ['xStain', 'xStreak', 'xRustS', 'xShade', 'xAO'].forEach(function (k) { m[k] = roomMat({ tex: TEX[k], blend: true, offset: true, snap: false }); });
  m.xBlock = roomMat({ tex: TEX.xBlock, tile: [3.2, 1.6], grime: 0.34 });
  m.xWeb = roomMat({ tex: TEX.xWeb, cut: true, two: true, snap: false }); m.xMesh = roomMat({ tex: TEX.xMesh, tile: 0.5, cut: true, two: true });
  m.xPeg = roomMat({ tex: TEX.xPeg, tile: 0.4 }); m.xCab = roomMat({ tex: TEX.xCab }); m.xBoxC = roomMat({ tex: TEX.xBoxC }); m.xMon = roomMat({ tex: TEX.xMon, glow: 1.0 }); m.xWhite = roomMat({ tex: TEX.xWhite }); m.xGlyph = roomMat({ tex: TEX.xGlyph });
  ['xApes', 'xStorage', 'xGuard', 'xOffice', 'xDirCL', 'xDirCR', 'xDirSL', 'xDirSR', 'xPilA', 'xPilB', 'xPilC'].forEach(function (k) { m[k] = roomMat({ tex: TEX[k], glow: 0.3, snap: false }); });
  m.xPipeR = roomMat({ tex: TEX.xPipeR, tile: 0.4 }); m.xCandle = roomMat({ color: 0xd8cfa6 }); m.xSteel = roomMat({ color: 0x6c7278, gloss: 0.3, shine: 20 });
  m.xBlackW = roomMat({ tex: TEX.xBlackW, tile: 3.2, gloss: 0.35, shine: 26 }); m.xRedC = roomMat({ tex: TEX.xRedC, tile: 1.6 }); m.xRunner = roomMat({ tex: TEX.xRunner, offset: true });
  m.xBannerH = roomMat({ tex: TEX.xBannerH, cut: true, two: true, glow: 0.1 }); m.xHands = roomMat({ tex: TEX.xHands, cut: true, offset: true, snap: false, glow: 0.06 });
  /* one look for the whole place, after the walk round the lobby he sent: tan block walls and ceilings, pale slab floors, orange wood trim, wall lamps with their pools of light */
  ['xConc', 'xBrick', 'xBlock', 'xPlaster', 'xLobby', 'xCeil'].forEach(function (k) { m[k] = roomMat({ tex: TEX.xTanB, tile: [1.92, 0.96], grime: 0.1 }); });
  m.xFloor = roomMat({ tex: TEX.xTanF, tile: 3.0, grime: 0.1 }); m.xWoodT = roomMat({ tex: TEX.xWoodT, tile: [0.4, 1.6] }); m.xRedH = roomMat({ tex: TEX.xRedH, tile: 1.6 });
  m.xLampP = roomMat({ tex: TEX.xLampP, blend: true, offset: true, snap: false, glow: 1.0 }); m.xLampW = roomMat({ color: 0xfff4dc, glow: 2.4 });
  PLQ.forEach(function (n) { var k = 'xPq_' + n.replace(/ /g, ''); m[k] = roomMat({ tex: TEX[k], glow: 0.22 }); });
  ['xCrack', 'xPeel', 'xStreak', 'xRustS'].forEach(function (k) { m[k].visible = false; });      /* the walls are kept clean now: no cracks, peeling or rust runs */
  return m;
}

/* ---------------- building blocks ---------------- */
function flr(key, x0, x1, z0, z1, y) { quad(key, V(x0, y, z0), V(x1, y, z0), V(x1, y, z1), V(x0, y, z1), V((x0 + x1) / 2, y - 1, (z0 + z1) / 2)); }
function clg(key, x0, x1, z0, z1, y) { quad(key, V(x0, y, z0), V(x1, y, z0), V(x1, y, z1), V(x0, y, z1), V((x0 + x1) / 2, y + 1, (z0 + z1) / 2)); }
/* One face of a wall from a to b (each [x, z]), between y0 and y1, seen from the side eye is on. ops: openings as { u: middle, along the wall from a; w; h; y: sill height } */
function wallF(key, a, b, y0, y1, eye, ops) {
  var dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz), ux = dx / len, uz = dz / len, mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2;
  var side = (eye[0] - mx) * -uz + (eye[1] - mz) * ux, back = V(mx + (side > 0 ? uz : -uz), (y0 + y1) / 2, mz + (side > 0 ? -ux : ux));
  function P(u, y) { return V(a[0] + ux * u, y, a[1] + uz * u); }
  function rect(u0, u1, v0, v1) { if (u1 - u0 < 1e-4 || v1 - v0 < 1e-4) return; quad(key, P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1), back); }
  var u = 0; (ops || []).slice().sort(function (p, q) { return p.u - q.u; }).forEach(function (o) {
    var u0 = o.u - o.w / 2, u1 = o.u + o.w / 2, s = y0 + (o.y || 0), t = Math.min(y1, s + o.h); rect(u, u0, y0, y1); rect(u0, u1, y0, s); rect(u0, u1, t, y1); u = u1;
  });
  rect(u, len, y0, y1);
}
/* A room seen from inside. Openings are given where they are on the map: { x or z: middle, w, h, y } on the n, s, w and e walls. */
/* Lamps were set for dark walls. Now the walls are pale, every lamp outside the shrine is turned down and pulled towards warm white; only small accent lights keep their colour. */
var LK = null, addLightRaw = addLight;
addLight = function (pos, col, k, a, b, reach, sh) {
  if (LK === null || !col || reach < 3.5) return addLightRaw(pos, col, k, a, b, reach, sh);
  var g = (col[0] + col[1] + col[2]) / 3, t = 0.65; return addLightRaw(pos, [(col[0] + (g - col[0]) * t) * 1.0, (col[1] + (g - col[1]) * t) * 0.95, (col[2] + (g - col[2]) * t) * 0.86], k * LK, a, b, reach, sh);
};
/* The map's one kind of wall light: a dark frame, a glowing face, and the pool of light it throws on the wall. n is the way the wall faces. */
function wallLamp(x, y, z, nx, nz) {
  var ry = Math.atan2(nx, nz);
  panel('xLampP', x + nx * 0.012, y - 0.15, z + nz * 0.012, nx, nz, 2.9, 2.9);
  box('xBlack', V(x + nx * 0.04, y, z + nz * 0.04), 0.5, 0.26, 0.08, ry); panel('xLampW', x + nx * 0.085, y, z + nz * 0.085, nx, nz, 0.4, 0.17);
}
function doorFrame(cx, y0, cz, nx, nz, w, h) {              /* a wooden frame round a doorway, on the face of the wall that looks along n */
  var ry = Math.atan2(nx, nz), ux = nz, uz = -nx, j = w / 2 + 0.06, x = cx + nx * 0.04, z = cz + nz * 0.04;
  box('xWoodT', V(x - ux * j, y0 + h / 2, z - uz * j), 0.12, h, 0.1, ry); box('xWoodT', V(x + ux * j, y0 + h / 2, z + uz * j), 0.12, h, 0.1, ry); box('xWoodT', V(x, y0 + h + 0.06, z), w + 0.24, 0.12, 0.1, ry);
}
function plaque(name, x, y, z, nx, nz) {                    /* a small wooden sign with the room's name, beside its door */
  var ry = Math.atan2(nx, nz); box('xWoodT', V(x + nx * 0.015, y, z + nz * 0.015), 0.68, 0.25, 0.03, ry); panel('xPq_' + name.replace(/ /g, ''), x + nx * 0.034, y, z + nz * 0.034, nx, nz, 0.64, 0.2);
}
function roomTrim(o) {                                      /* what every ordinary room gets: a wooden post in each corner, a frame round each doorway, lamps along the walls */
  var H = o.y1 - o.y0, P = 0.16, ly = o.y0 + Math.min(2.5, H - 0.55);
  [[o.x0, o.z0], [o.x1, o.z0], [o.x0, o.z1], [o.x1, o.z1]].forEach(function (c) { box('xWoodT', V(c[0] + (c[0] === o.x0 ? P / 2 : -P / 2), o.y0 + H / 2, c[1] + (c[1] === o.z0 ? P / 2 : -P / 2)), P, H, P, 0); });
  function wall(on, ax, az, ux, uz, nx, nz, L, axis, base) {
    if (on === false) return; var ops = (on || []).map(function (d) { return { u: d[axis] - base, w: d.w, h: d.h, y: d.y }; }), n = Math.max(1, Math.round(L / 5)), i, u;
    ops.forEach(function (d) { if (!d.y && d.w <= 3.6 && d.h <= 3.4) doorFrame(ax + ux * d.u, o.y0, az + uz * d.u, nx, nz, d.w, d.h); });
    if (L < 2.4 || (o.noLamps || '').indexOf(axis === 'x' ? (nz > 0 ? 'n' : 's') : (nx > 0 ? 'w' : 'e')) >= 0) return;
    for (i = 0; i < n; i++) { u = L * (i + 0.5) / n; if (!ops.some(function (d) { return Math.abs(d.u - u) < d.w / 2 + 0.6; })) wallLamp(ax + ux * u, ly, az + uz * u, nx, nz); }
  }
  wall(o.n, o.x0, o.z0, 1, 0, 0, 1, o.x1 - o.x0, 'x', o.x0); wall(o.s, o.x0, o.z1, 1, 0, 0, -1, o.x1 - o.x0, 'x', o.x0);
  wall(o.w, o.x0, o.z0, 0, 1, 1, 0, o.z1 - o.z0, 'z', o.z0); wall(o.e, o.x1, o.z0, 0, 1, -1, 0, o.z1 - o.z0, 'z', o.z0);
}
function room(o) {
  roomBare(o); if (!o.plain) roomTrim(o); if (o.floor || o.ao) aoBox(o.x0, o.x1, o.z0, o.z1, o.y0 + 0.005, 0.85); if (o.ceil) aoBox(o.x0, o.x1, o.z0, o.z1, o.y1 - 0.005, 0.7, true);
}
function roomBare(o) {
  var mid = [(o.x0 + o.x1) / 2, (o.z0 + o.z1) / 2], W = o.wall;
  function ops(list, base, axis) { return (list || []).map(function (d) { return { u: d[axis] - base, w: d.w, h: d.h, y: d.y }; }); }
  if (o.floor) flr(o.floor, o.x0, o.x1, o.z0, o.z1, o.y0);
  if (o.ceil) clg(o.ceil, o.x0, o.x1, o.z0, o.z1, o.y1);
  if (o.n !== false) wallF(o.wallN || W, [o.x0, o.z0], [o.x1, o.z0], o.y0, o.y1, mid, ops(o.n, o.x0, 'x'));
  if (o.s !== false) wallF(o.wallS || W, [o.x0, o.z1], [o.x1, o.z1], o.y0, o.y1, mid, ops(o.s, o.x0, 'x'));
  if (o.w !== false) wallF(o.wallW || W, [o.x0, o.z0], [o.x0, o.z1], o.y0, o.y1, mid, ops(o.w, o.z0, 'z'));
  if (o.e !== false) wallF(o.wallE || W, [o.x1, o.z0], [o.x1, o.z1], o.y0, o.y1, mid, ops(o.e, o.z0, 'z'));
}
/* The inside of a doorway through a wall's thickness: along x (from x0 to x1, centred on z) or along z. */
function doorX(key, x0, x1, z, w, y, h, fkey) { var m = [(x0 + x1) / 2, z]; flr(fkey || key, x0, x1, z - w / 2, z + w / 2, y); clg(key, x0, x1, z - w / 2, z + w / 2, y + h); wallF(key, [x0, z - w / 2], [x1, z - w / 2], y, y + h, m); wallF(key, [x0, z + w / 2], [x1, z + w / 2], y, y + h, m); }
function doorZ(key, z0, z1, x, w, y, h, fkey) { var m = [x, (z0 + z1) / 2]; flr(fkey || key, x - w / 2, x + w / 2, z0, z1, y); clg(key, x - w / 2, x + w / 2, z0, z1, y + h); wallF(key, [x - w / 2, z0], [x - w / 2, z1], y, y + h, m); wallF(key, [x + w / 2, z0], [x + w / 2, z1], y, y + h, m); }
/* A solid block seen from outside (a lift shaft or sealed room standing in a bigger room). */
function block(key, x0, x1, z0, z1, y0, y1, e) { e = e || {}; wallF(key, [x0, z0], [x1, z0], y0, y1, [0, z0 - 9], e.n); wallF(key, [x0, z1], [x1, z1], y0, y1, [0, z1 + 9], e.s); wallF(key, [x0, z0], [x0, z1], y0, y1, [x0 - 9, 0], e.w); wallF(key, [x1, z0], [x1, z1], y0, y1, [x1 + 9, 0], e.e); }
/* A flat panel on a wall, facing (nx, nz), with its picture the right way round for someone standing in front of it. rep: how many times the picture repeats across. */
function panel(key, cx, cy, cz, nx, nz, w, h, rep) {
  var rx = nz, rz = -nx; quadUV(key, V(cx - rx * w / 2, cy - h / 2, cz - rz * w / 2), V(cx + rx * w / 2, cy - h / 2, cz + rz * w / 2), V(cx + rx * w / 2, cy + h / 2, cz + rz * w / 2), V(cx - rx * w / 2, cy + h / 2, cz - rz * w / 2), 0, 0, rep || 1, 1);
}
function ringFace(key, c, n, r0, r1, seg) {               /* a flat ring facing n: the collar round a pipe mouth or the vault's doorway */
  var up = Math.abs(n.y) > 0.9 ? V(1, 0, 0) : V(0, 1, 0), a = new T.Vector3().crossVectors(up, n).normalize(), b = new T.Vector3().crossVectors(n, a), back = c.clone().sub(n), i;
  function P(r, t) { return c.clone().addScaledVector(a, Math.cos(t) * r).addScaledVector(b, Math.sin(t) * r); }
  for (i = 0; i < seg; i++) { var t0 = i / seg * 6.2832, t1 = (i + 1) / seg * 6.2832; quad(key, P(r0, t0), P(r1, t0), P(r1, t1), P(r0, t1), back); }
}
function flight(key, x0, x1, zTop, dz, n, yTop, rise, tread, yBase) {      /* stairs going down along z from zTop; each step is solid down to yBase */
  for (var i = 0; i < n; i++) {
    var top = yTop - rise * (i + 1), edge = zTop + dz * tread * (i + 1); box(key, V((x0 + x1) / 2, (top + yBase) / 2, zTop + dz * tread * (i + 0.5)), x1 - x0, top - yBase, tread, 0);
    flr('xPaintY', x0 + 0.03, x1 - 0.03, Math.min(edge, edge - dz * 0.06), Math.max(edge, edge - dz * 0.06), top + 0.006);      /* a yellow edge on every step, so they can be read in poor light */
  }
}
function tubeLight(x, y, z, alongX, len, colour, strength, reach) {       /* a strip light under a ceiling, and the lamp it is */
  box('xTube', V(x, y - 0.05, z), alongX ? len : 0.16, 0.07, alongX ? 0.16 : len, 0); box('xBlack', V(x, y - 0.005, z), alongX ? len + 0.1 : 0.26, 0.03, alongX ? 0.26 : len + 0.1, 0);
  addLight(V(x, y - 0.25, z), colour, strength, 0, 0, reach, 'none'); return LAMPS[LAMPS.length - 1];
}
function bulb(x, y, z, colour, strength, reach, hex, size) {              /* a bare lamp with its glow */
  addLight(V(x, y, z), colour, strength, 0, 0, reach, 'none'); var L = LAMPS[LAMPS.length - 1];
  lampBulb(EX.world, V(x, y, z), size || 0.07, L, hex); lampHalo(EX.world, V(x, y, z), (size || 0.07) * 9, L, hex); return L;
}
/* pack models (CC0: cars from Kenney's Car Kit, the rest by Quaternius): melted into the scene, flat shaded.
   look: nothing (as the model came), or a paint name from XPAINT (a car's own paint is swapped for it: 'rust' and 'soot' make a wreck). */
var XPAINT = { red: 0x8c3a30, navy: 0x35445f, white: 0xbdbdb3, silver: 0x868c92, black: 0x2e3034, tan: 0xa5916a, green: 0x40594a, blue: 0x5a7f9f, maroon: 0x5c2a30, rust: 0x74452a, soot: 0x242221, yellow: 0xbf9b34 }, XPAL = null, XPALN = 1;
var XGEO = {}, _xa = new T.Vector3(), _xb = new T.Vector3(), _xc = new T.Vector3(), _xn = new T.Vector3(), _xe = new T.Vector3();
function xprop(name, x, y, z, ry, s, look, sy) {                 /* sy: an extra scale for height only, for a lower table */
  function bytes(t) { var b = atob(t), a = new Uint8Array(b.length), i; for (i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a.buffer; }
  var P = XPACK[name]; if (!P) throw new Error('no pack model called ' + name);
  if (P.size) shadowF(x, z, P.size[0] * (s || 1) + 0.55, P.size[2] * (s || 1) + 0.55, ry || 0, y);
  var G = XGEO[name] || (XGEO[name] = P.p.map(function (p) { return { c: p.c, pt: p.pt, v: new Int16Array(bytes(p.v)), i: p.w === 4 ? new Uint32Array(bytes(p.i)) : new Uint16Array(bytes(p.i)) }; }));
  var M = new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromAxisAngle(V(0, 1, 0), ry || 0), V(s || 1, (s || 1) * (sy || 1), s || 1)), q = P.q, b = bucket('pk');
  G.forEach(function (part, pi) {
    var v = part.v, ix = part.i, k, a, c, d, slot = XPAL[part.c];
    if (look && part.pt !== undefined) slot = XPAL[look + part.pt]; else if (look === 'soot') slot = XPAL['soot' + (pi % 3)];
    var u = (slot + 0.5) / XPALN;
    for (k = 0; k + 2 < ix.length; k += 3) {
      a = ix[k] * 3; c = ix[k + 1] * 3; d = ix[k + 2] * 3;
      _xa.set(v[a] * q, v[a + 1] * q, v[a + 2] * q).applyMatrix4(M); _xb.set(v[c] * q, v[c + 1] * q, v[c + 2] * q).applyMatrix4(M); _xc.set(v[d] * q, v[d + 1] * q, v[d + 2] * q).applyMatrix4(M);
      _xn.subVectors(_xb, _xa); _xe.subVectors(_xc, _xa); _xn.cross(_xe); if (_xn.lengthSq() < 1e-14) continue; _xn.normalize();
      b.pos.push(_xa.x, _xa.y, _xa.z, _xb.x, _xb.y, _xb.z, _xc.x, _xc.y, _xc.z); b.nrm.push(_xn.x, _xn.y, _xn.z, _xn.x, _xn.y, _xn.z, _xn.x, _xn.y, _xn.z); b.uv.push(u, 0.5, u, 0.5, u, 0.5);
    }
  });
}
/* A face with its own texture coordinates: p is three or four corners, uv one pair for each, and the face looks away from the point `away`. */
var _fa = new T.Vector3(), _fb = new T.Vector3(), _fn = new T.Vector3();
function faceUV(key, p, uv, away) {
  var b = bucket(key), order = p.length === 4 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2];
  _fa.subVectors(p[1], p[0]); _fb.subVectors(p[2], p[0]); _fn.crossVectors(_fa, _fb).normalize();
  _fa.subVectors(p[0], away); if (_fa.dot(_fn) < 0) { _fn.negate(); order = p.length === 4 ? [0, 2, 1, 0, 3, 2] : [0, 2, 1]; }
  order.forEach(function (i) { b.pos.push(p[i].x, p[i].y, p[i].z); b.nrm.push(_fn.x, _fn.y, _fn.z); b.uv.push(uv[i][0], uv[i][1]); });
}
/* A round room seen from inside: o = { R, y0, y1, seg, wall, ceil, doors: [{ k: the corner in the middle of the doorway, h }] }. Corner k is at k / seg of a turn, starting east and going round by south.
   Each doorway takes the two wall pieces either side of its corner. The floor is left to the caller. */
function ringPt(R, k, seg) { var a = k / seg * Math.PI * 2; return [Math.cos(a) * R, Math.sin(a) * R]; }
function roundRoom(o) {
  var step = 2 * o.R * Math.sin(Math.PI / o.seg), i;
  for (i = 0; i < o.seg; i++) {
    var a = ringPt(o.R, i, o.seg), b = ringPt(o.R, i + 1, o.seg), lo = o.y0;
    (o.doors || []).forEach(function (d) { if (i === (d.k - 1 + o.seg) % o.seg || i === d.k % o.seg) lo = o.y0 + d.h; });
    faceUV(o.wall, [V(a[0], lo, a[1]), V(b[0], lo, b[1]), V(b[0], o.y1, b[1]), V(a[0], o.y1, a[1])], [[i * step, lo], [(i + 1) * step, lo], [(i + 1) * step, o.y1], [i * step, o.y1]], V((a[0] + b[0]), (lo + o.y1) / 2, (a[1] + b[1])));
    if (o.ceil) { faceUV(o.ceil, [V(0, o.y1, 0), V(a[0], o.y1, a[1]), V(b[0], o.y1, b[1])], [[0, 0], [a[0], a[1]], [b[0], b[1]]], V(0, o.y1 + 1, 0)); aoStrip(a[0], a[1], b[0], b[1], -(a[0] + b[0]) / 2 / o.R, -(a[1] + b[1]) / 2 / o.R, o.y1 - 0.005, 1.0, true); }
    if (o.ao) aoStrip(a[0], a[1], b[0], b[1], -(a[0] + b[0]) / 2 / o.R, -(a[1] + b[1]) / 2 / o.R, o.y0 + 0.005, 1.1);
  }
}
/* The short passage from a round room's doorway (corner k) out to `end` metres from the middle: two walls, a ceiling, the floor past the room's own, and the sliver under the lintel. */
function ringDoor(R, seg, k, h, end, wall, floor) {
  var a = k / seg * Math.PI * 2, dx = Math.cos(a), dz = Math.sin(a), rx = -dz, rz = dx, hw = R * Math.sin(2 * Math.PI / seg), cd = R * Math.cos(2 * Math.PI / seg);
  function Q(d, s, y) { return V(dx * d + rx * s * hw, y, dz * d + rz * s * hw); }
  [-1, 1].forEach(function (s) { faceUV(wall, [Q(cd, s, 0), Q(end, s, 0), Q(end, s, h), Q(cd, s, h)], [[cd, 0], [end, 0], [end, h], [cd, h]], Q((cd + end) / 2, s * 2, h / 2)); });
  faceUV(wall, [Q(cd, -1, h), Q(cd, 1, h), Q(end, 1, h), Q(end, -1, h)], [[-hw, cd], [hw, cd], [hw, end], [-hw, end]], Q((cd + end) / 2, 0, h + 1));
  faceUV(wall, [Q(cd, -1, h), V(dx * R, h, dz * R), Q(cd, 1, h)], [[-hw, cd], [0, R], [hw, cd]], V(dx * cd, h + 1, dz * cd));
  var f = [Q(R, -1, 0), Q(R, 1, 0), Q(end, 1, 0), Q(end, -1, 0)]; faceUV(floor, f, f.map(function (p) { return [p.x, p.z]; }), Q((R + end) / 2, 0, -1));
}
/* A tunnel along x with a rounded roof: straight walls up to hs, then an arch `rise` high. opsN and opsS are openings in the north and south walls ({ x, w, h }). */
function archTunnel(x0, x1, zc, half, hs, rise, key, opsN, opsS) {
  var mid = [(x0 + x1) / 2, zc], n = 8, j, arc = 0, prev = null;
  function ops(list) { return (list || []).map(function (d) { return { u: d.x - x0, w: d.w, h: d.h }; }); }
  flr('xFloor', x0, x1, zc - half, zc + half, 0); aoBox(x0, x1, zc - half, zc + half, 0.005, 0.7);
  wallF(key, [x0, zc - half], [x1, zc - half], 0, hs, mid, ops(opsN)); wallF(key, [x0, zc + half], [x1, zc + half], 0, hs, mid, ops(opsS));
  wallF(key, [x0, zc - half], [x0, zc + half], 0, hs, mid); wallF(key, [x1, zc - half], [x1, zc + half], 0, hs, mid);
  for (j = 0; j <= n; j++) {
    var t = j / n * Math.PI, z = zc - half * Math.cos(t), y = hs + rise * Math.sin(t);
    if (prev) {
      var len = Math.hypot(z - prev.z, y - prev.y), out = V(mid[0], (y + prev.y) / 2 + (y + prev.y - 2 * hs) + 0.5, (z + prev.z) / 2 + ((z + prev.z) / 2 - zc));
      faceUV(key, [V(x0, prev.y, prev.z), V(x1, prev.y, prev.z), V(x1, y, z), V(x0, y, z)], [[x0, hs + arc], [x1, hs + arc], [x1, hs + arc + len], [x0, hs + arc + len]], out);
      [x0, x1].forEach(function (xe) { faceUV(key, [V(xe, hs, zc), V(xe, prev.y, prev.z), V(xe, y, z)], [[zc, hs], [prev.z, prev.y], [z, y]], V(xe + (xe - mid[0]), hs, zc)); });      /* the rounded top of each end wall */
      arc += len;
    }
    prev = { z: z, y: y };
  }
}
/* A box whose sides carry one picture each: front and back kF, ends kE, top kT. It is L long (along its own x), W deep, and stands on y0. v0..v1 is the part of the side pictures' height to show. */
function texBox(kF, kE, kT, cx, y0, cz, L, H, W, ry, v0, v1) {
  var ca = Math.cos(ry || 0), sa = Math.sin(ry || 0), y1 = y0 + H; v0 = v0 === undefined ? 0 : v0; v1 = v1 === undefined ? 1 : v1;
  function P(x, y, z) { return V(cx + x * ca + z * sa, y, cz - x * sa + z * ca); }
  var l = L / 2, w = W / 2;
  quadUV(kF, P(-l, y0, w), P(l, y0, w), P(l, y1, w), P(-l, y1, w), 0, v0, 1, v1); quadUV(kF, P(l, y0, -w), P(-l, y0, -w), P(-l, y1, -w), P(l, y1, -w), 0, v0, 1, v1);
  quadUV(kE, P(l, y0, w), P(l, y0, -w), P(l, y1, -w), P(l, y1, w), 0, v0, 1, v1); quadUV(kE, P(-l, y0, -w), P(-l, y0, w), P(-l, y1, w), P(-l, y1, -w), 0, v0, 1, v1);
  if (kT) quadUV(kT, P(-l, y1, w), P(l, y1, w), P(l, y1, -w), P(-l, y1, -w), 0, 0, 1, 1);
}
/* The army crate: the one loot container on the map, small or big. Its lid stands a little proud of the box. */
function armyCrate(x, y, z, ry, big, tight) {
  var L = big ? 1.25 : 0.8, H = big ? 0.62 : 0.45, W = big ? 0.6 : 0.46; shadowF(x, z, L + (tight ? 0.16 : 0.5), W + (tight ? 0.16 : 0.5), ry, y);
  texBox('xCrateF', 'xCrateE', null, x, y, z, L, H * 0.7, W, ry, 0, 0.7); texBox('xCrateF', 'xCrateE', 'xCrateT', x, y + H * 0.7, z, L + 0.05, H * 0.3, W + 0.05, ry, 0.7, 1);
  EX.crates = (EX.crates || 0) + 1;
}
/* A mark on a floor (a stain, a crack), w by d metres, turned by rot. */
function decalF(key, x, z, w, d, rot, y) {
  var ca = Math.cos(rot || 0), sa = Math.sin(rot || 0); function P(u, v) { return V(x + u * ca + v * sa, y, z - u * sa + v * ca); }
  quadUV(key, P(-w / 2, d / 2), P(w / 2, d / 2), P(w / 2, -d / 2), P(-w / 2, -d / 2), 0, 0, 1, 1);
}
/* The soft shadow of something w by d standing on a floor at height y. */
function shadowF(x, z, w, d, rot, y) { decalF('xShade', x, z, w, d, rot, y + 0.007); }
/* Where a wall meets a floor (or a ceiling, with down set) the corner is darker: a strip from a to b, fading out over w toward (nx, nz). */
function aoStrip(ax, az, bx, bz, nx, nz, y, w, down) {
  faceUV('xAO', [V(ax, y, az), V(bx, y, bz), V(bx + nx * w, y, bz + nz * w), V(ax + nx * w, y, az + nz * w)], [[0, 0], [1, 0], [1, 1], [0, 1]], V((ax + bx) / 2, y + (down ? 1 : -1), (az + bz) / 2));
}
function aoBox(x0, x1, z0, z1, y, w, down) {                 /* the same round the inside of a rectangular room */
  aoStrip(x0, z0, x1, z0, 0, 1, y, w, down); aoStrip(x0, z1, x1, z1, 0, -1, y, w, down); aoStrip(x0, z0, x0, z1, 1, 0, y, w, down); aoStrip(x1, z0, x1, z1, -1, 0, y, w, down);
}
/* A panel on a ceiling, facing down. */
function ceilPanel(key, x, y, z, w, d) { quadUV(key, V(x - w / 2, y, z - d / 2), V(x + w / 2, y, z - d / 2), V(x + w / 2, y, z + d / 2), V(x - w / 2, y, z + d / 2), 0, 0, 1, 1); }
/* A cobweb across the corner at (x, z), just under the ceiling at y. (dx, dz) points from the corner into the room. */
function web(x, y, z, dx, dz, size) {
  var s = size || 0.9, l = Math.hypot(dx, dz), nx = dx / l, nz = dz / l; panel('xWeb', x + nx * s * 0.34, y - s * 0.36, z + nz * s * 0.34, nx, nz, s, s * 0.75);
}
/* Steel shelving along z, `len` long, with cardboard boxes on it: what a store room is. */
function shelfUnit(x, z0, len, seed) {
  var zc = z0 + len / 2, k, j; shadowF(x, zc, 1.1, len + 0.5, 0, 0); [[-0.24, 0], [0.24, 0], [-0.24, len], [0.24, len]].forEach(function (c) { box('xSteel', V(x + c[0], 1.1, z0 + c[1]), 0.05, 2.2, 0.05, 0); });
  for (k = 0; k < 4; k++) {
    var y = 0.25 + k * 0.6; box('xMetal', V(x, y, zc), 0.54, 0.04, len, 0);
    for (j = 0; j < Math.floor(len / 0.62); j++) { var h = hash3x(seed + k * 3.1, j * 1.7); if (h < 0.62) texBox('xBoxC', 'xBoxC', 'xBoxC', x, y + 0.02, z0 + 0.34 + j * 0.62, 0.42, 0.3 + (h * 7 % 1) * 0.12, 0.46, Math.PI / 2 + (h - 0.3) * 0.2); }
  }
}
/* The vault's crate: bigger, black and gold, standing on gold feet, with light leaking from under its lid. There is one on the map. */
function vaultCrate(x, y, z, ry) {
  var L = 1.5, H = 0.8, W = 0.76, ca = Math.cos(ry || 0), sa = Math.sin(ry || 0), yb = y + 0.1;
  function P(px, py, pz) { return V(x + px * ca + pz * sa, py, z - px * sa + pz * ca); }
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (c) { box('xGold', P(c[0] * (L / 2 - 0.1), y + 0.05, c[1] * (W / 2 - 0.1)), 0.16, 0.1, 0.16, ry); });
  texBox('xVCrateF', 'xVCrateE', null, x, yb, z, L, H * 0.7, W, ry, 0, 0.7); texBox('xVCrateF', 'xVCrateE', 'xVCrateT', x, yb + H * 0.7, z, L + 0.06, H * 0.3, W + 0.06, ry, 0.7, 1);
  box('xWarm', P(0, yb + H * 0.7, 0), L + 0.03, 0.035, W + 0.03, ry);                                 /* the light under the lid */
  addLight(P(0, yb + H + 0.75, 0.5), [1.0, 0.8, 0.42], 0.85, 0, 0, 4.4, 'none');
}
/* The lift out: steel doors in a frame, a lit sign over them and a call button. (x, z) is the middle of the doorway on the wall; (nx, nz) points into the room. */
function elevator(x, z, nx, nz, y) {
  var ry = Math.atan2(nx, nz), rx = nz, rz = -nx;
  function at(u, h, d) { return V(x + rx * u + nx * d, y + h, z + rz * u + nz * d); }
  box('xMetal', at(-1.25, 1.3, 0.07), 0.3, 2.6, 0.14, ry); box('xMetal', at(1.25, 1.3, 0.07), 0.3, 2.6, 0.14, ry); box('xMetal', at(0, 2.75, 0.07), 2.8, 0.5, 0.14, ry);
  panel('xDoor', at(-0.55, 1.15, 0.03).x, y + 1.15, at(-0.55, 1.15, 0.03).z, nx, nz, 1.1, 2.3); panel('xDoor', at(0.55, 1.15, 0.03).x, y + 1.15, at(0.55, 1.15, 0.03).z, nx, nz, 1.1, 2.3);
  var s = at(0, 2.75, 0.15); panel('xExit', s.x, s.y, s.z, nx, nz, 1.0, 0.42);
  var b = at(1.62, 1.25, 0.05); box('xBlack', b, 0.16, 0.3, 0.06, ry); var g = at(1.62, 1.3, 0.085); box('xGreen', g, 0.05, 0.05, 0.02, ry);
  addLight(at(0, 2.5, 0.9), [0.45, 1.0, 0.6], 0.8, 0, 0, 3.4, 'none');
}
/* The giant idol: the stone idol you collect, ten times the size, with the same basic stone texture wrapped on. Its corners are smooth; the texture is laid on face by face. */
function bigIdol(cx, y0, cz, s, yaw) {
  function bytes(t) { var b = atob(t), a = new Uint8Array(b.length), i; for (i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a.buffer; }
  var d = IDOL_BIG, q = new Uint16Array(bytes(d.v)), nq = new Int8Array(bytes(d.n)), idx = new Uint16Array(bytes(d.i)), b = bucket('xStone'), ca = Math.cos(yaw), sa = Math.sin(yaw), k, j;
  function P(i) { var x = (d.lo[0] + q[i * 3] / 65535 * (d.hi[0] - d.lo[0])) * s, yy = q[i * 3 + 1] / 65535 * (d.hi[1] - d.lo[1]) * s, z = (d.lo[2] + q[i * 3 + 2] / 65535 * (d.hi[2] - d.lo[2])) * s; return [cx + x * ca + z * sa, y0 + yy, cz - x * sa + z * ca]; }
  function N(i) { var x = nq[i * 3] / 127, yy = nq[i * 3 + 1] / 127, z = nq[i * 3 + 2] / 127, l = Math.hypot(x, yy, z) || 1; return [(x * ca + z * sa) / l, yy / l, (-x * sa + z * ca) / l]; }
  for (k = 0; k < idx.length; k += 3) {
    var p = [P(idx[k]), P(idx[k + 1]), P(idx[k + 2])], n = [N(idx[k]), N(idx[k + 1]), N(idx[k + 2])];
    var ax = p[1][0] - p[0][0], ay = p[1][1] - p[0][1], az = p[1][2] - p[0][2], bx = p[2][0] - p[0][0], by = p[2][1] - p[0][1], bz = p[2][2] - p[0][2];
    var fx = ay * bz - az * by, fy = az * bx - ax * bz, fz = ax * by - ay * bx, fl = Math.hypot(fx, fy, fz) || 1, flat = Math.abs(fy / fl) > 0.7, hl = Math.hypot(fx, fz) || 1, tx = fz / hl, tz = -fx / hl;
    for (j = 0; j < 3; j++) { b.pos.push(p[j][0], p[j][1], p[j][2]); b.nrm.push(n[j][0], n[j][1], n[j][2]); if (flat) b.uv.push(p[j][0], p[j][2]); else b.uv.push(p[j][0] * tx + p[j][2] * tz, p[j][1]); }
  }
  return { top: (d.hi[1] - d.lo[1]) * s + y0, eyeY: y0 + (0.668 - d.lo[1]) * s, eyeX: 0.08 * s, eyeZ: 0.2 * s };
}
function zone(set, fn) { LK = set === L_SHR ? null : 0.68; useLights(set); fn(); fillLights(); finalize(EX.world, extMats); }
