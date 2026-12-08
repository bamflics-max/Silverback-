/* ===================================================================== */
/* The bazaar's trade, step one (Dec 8, 2026).                            */
/* Everything you handle sits at an ape's chest, like the base plate's    */
/* tables: the scale's pans, the gun benches, the counter.                */
/*  - The great scale: set what you found in its left pan. The beam tips  */
/*    and the needle on the stone dial swings round to what it's worth    */
/*    (the exact sum is carved on the slab under it). Pull the lever by   */
/*    the pedestal: the loot is gone, coins spill out of the spout and    */
/*    fly to the pouch on your hip.                                       */
/*  - The shop: every gun on the two benches either side of the scale,    */
/*    its magazine beside it; vests, bags and medkits on the counter.     */
/*    Each has a price card (and the level it unlocks at). Hold what you  */
/*    want and ring a bell: it's paid for and it's yours, and it's saved  */
/*    to your storage. Unpaid things go back where they live, and can't   */
/*    leave the temple platform.                                          */
/*  - A practice crate by the scale, full of loot to sell, until raids    */
/*    bring loot here. It shuts and fills again once it's empty, or once  */
/*    you've walked away from it.                                         */
/*  - The bazaar is a market: no shooting.                                */
/* ===================================================================== */
var MKS = { shop: [], coins: [], pans: [], bells: [], lever: null, dial: null, pouch: null, pouchN: 0, flying: 0, shown: -1, tilt: 0, tiltV: 0, tiltPrev: 0, value: 0, inPan: [], crate: null, fillAt: 0, demo: [], seq: 1 };
var mkV1 = V(0, 0, 0), mkV2 = V(0, 0, 0), mkV3 = V(0, 0, 0), mkB = new THREE.Box3();
var MK_BENCH = { xa: 5.3, z0: -23.9, z1: -28.9, w: { '-1': 1.4, '1': 2.1 } };      /* the benches' aisle edges (x = -5.3 and 5.3), their ends, and how wide each is (the long guns need more) */
var MK_ROWS = { '-1': ['g17', 'revolver', 'dbl', 'mac10', 'deagle', 'uzi', 'mp5', 'vector'], '1': ['pump', 'ak47', 'm4', 'aug', 'aa12', 'awp', 'm249'] };      /* cheapest nearest the stairs */

function mkCanvas(w, h, draw, old) { var c = old ? old.image : document.createElement('canvas'); if (!old) { c.width = w; c.height = h; } draw(c.getContext('2d'), w, h); if (old) { old.needsUpdate = true; return old; } var t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t; }
function mkFont(px, w) { return (w || 600) + ' ' + px + 'px "Space Grotesk", "Manrope", "Segoe UI", system-ui, sans-serif'; }
function mkCarve(px) { return '700 ' + px + 'px Georgia, "Times New Roman", serif'; }
function mkCoinIcon(g, x, y, r) {                                 /* the ape coin, drawn plainly: a gold disc, a darker rim, an ape's head in relief */
  g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fillStyle = '#d9a63a'; g.fill(); g.lineWidth = Math.max(2, r * 0.15); g.strokeStyle = '#8a6218'; g.stroke();
  g.fillStyle = '#a8781f'; g.beginPath(); g.arc(x, y - r * 0.06, r * 0.4, 0, 6.283); g.fill();
  g.beginPath(); g.arc(x - r * 0.42, y - r * 0.14, r * 0.15, 0, 6.283); g.fill(); g.beginPath(); g.arc(x + r * 0.42, y - r * 0.14, r * 0.15, 0, 6.283); g.fill();
  g.fillStyle = '#d9a63a'; g.beginPath(); g.ellipse(x, y + r * 0.12, r * 0.24, r * 0.17, 0, 0, 6.283); g.fill();
}
function mkStone(g, w, h, n) { g.fillStyle = '#b6a07a'; g.fillRect(0, 0, w, h); for (var i = 0; i < n; i++) { g.fillStyle = 'rgba(' + (Math.random() < 0.5 ? '60,45,30' : '240,225,190') + ',' + (0.05 + Math.random() * 0.08) + ')'; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } }
function mkCut(g, txt, x, y) { g.fillStyle = 'rgba(255,240,210,0.55)'; g.fillText(txt, x + 1.5, y + 2); g.fillStyle = '#3a2a1a'; g.fillText(txt, x, y); }      /* carved: the dark cut, a light lower edge */

/* ---- the dial: 0 at the stop, then 100, 1K, 10K, 100K, 1M, 10M a quarter-turn apart ---- */
function mkDialDeg(v) { if (v <= 0) return -135; if (v < 100) return -135 + 22.5 * v / 100; return Math.min(135, -112.5 + 45 * (Math.log(v) / Math.LN10 - 2)); }      /* degrees clockwise from straight up */
function mkScaleParts() {
  var S = MK.scale, stone = new THREE.MeshLambertMaterial({ color: 0xb19b78 }), brass = S.pans[0].children[3].material, R = Math.PI / 180;
  var face = mkCanvas(512, 512, function (g, w, h) {
    mkStone(g, w, h, 2600);
    g.lineWidth = 10; g.strokeStyle = '#7a6448'; g.beginPath(); g.arc(256, 256, 238, 0, 6.283); g.stroke();
    g.lineWidth = 6; g.strokeStyle = '#6a5438'; g.beginPath(); g.arc(256, 256, 196, (-135 - 90) * R, (135 - 90) * R); g.stroke();
    g.textAlign = 'center'; g.textBaseline = 'middle';
    [['0', -135], ['100', -112.5], ['1K', -67.5], ['10K', -22.5], ['100K', 22.5], ['1M', 67.5], ['10M', 112.5]].forEach(function (m, i) {
      var a = m[1] * R, sx = Math.sin(a), sy = -Math.cos(a), rr = i === 0 ? 150 : i === 1 ? 126 : i === 3 || i === 4 ? 140 : 128;
      g.lineWidth = 8; g.strokeStyle = '#4e3c26'; g.beginPath(); g.moveTo(256 + sx * 174, 256 + sy * 174); g.lineTo(256 + sx * 214, 256 + sy * 214); g.stroke();
      g.font = mkCarve(i < 2 ? 27 : 31); mkCut(g, m[0], 256 + sx * rr, 256 + sy * rr);
    });
    [-90, -45, 0, 45, 90, 135].forEach(function (d) { var a = d * R; g.lineWidth = 4; g.strokeStyle = '#5e4a30'; g.beginPath(); g.moveTo(256 + Math.sin(a) * 184, 256 - Math.cos(a) * 184); g.lineTo(256 + Math.sin(a) * 206, 256 - Math.cos(a) * 206); g.stroke(); });
    mkCoinIcon(g, 256, 356, 32);
  });
  var dial = new THREE.Group(); dial.position.set(0, 0.64, 0.17); S.g.add(dial);
  var disc = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.1, 32), stone); disc.rotation.x = Math.PI / 2; disc.position.z = -0.05; dial.add(disc);
  var fm = new THREE.Mesh(new THREE.CircleGeometry(0.425, 40), new THREE.MeshLambertMaterial({ map: face })); fm.position.z = 0.002; dial.add(fm);
  var needle = new THREE.Group(); needle.position.z = 0.02; dial.add(needle);
  var nb = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.4, 0.012), brass); nb.position.y = 0.16; needle.add(nb);
  var tip = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.07, 4), brass); tip.position.y = 0.385; tip.scale.z = 0.25; needle.add(tip);
  var hub = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 16), brass); hub.rotation.x = Math.PI / 2; needle.add(hub);
  /* the slab under it, the exact sum carved in */
  var slabT = mkCanvas(512, 128, function (g, w, h) { mkStone(g, w, h, 700); }), slab = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.18, 0.07), stone), slabF = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.18), new THREE.MeshLambertMaterial({ map: slabT }));
  slab.position.set(0, 0.09, 0.2); S.g.add(slab); slabF.position.set(0, 0.09, 0.2365); S.g.add(slabF);
  /* brass weights in the far pan */
  var py = S.panY + 0.05;
  [0, 1, 2].forEach(function (i) { var r = 0.24 - i * 0.055, w = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.08, 16), brass); w.position.set(0.08, py + 0.04 + i * 0.08, -0.05); S.pans[1].add(w); });
  /* the spout the coins come out of, on the pedestal's front */
  var spout = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.09, 0.14), brass); spout.position.set(0, -0.15, 0.9); S.g.add(spout);
  var slot = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.03, 0.02), new THREE.MeshBasicMaterial({ color: 0x120a04 })); slot.position.set(0, -0.15, 0.972); S.g.add(slot);
  /* the lever: on its own stone block in front of the pedestal, between the pan and the dial; you pull it toward you and down */
  var lev = new THREE.Group(); lev.position.set(MK_LEVER.x, MK_TOP + 0.2, MK_LEVER.z); EX.world.add(lev);
  var arm = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 0.4, 8), brass); arm.position.y = 0.2; lev.add(arm);
  var knob = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 10), new THREE.MeshLambertMaterial({ color: 0x8a1c14 })); knob.position.y = 0.42; lev.add(knob);
  var mount = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.12, 10), brass); mount.rotation.z = Math.PI / 2; lev.add(mount);
  MKS.lever = { g: lev, knob: knob, a: -0.25, rest: -0.25, hand: null, fired: false };
  MKS.dial = { needle: needle, slabT: slabT, deg: -135 };
  mkSlab(0);
}
var MK_LEVER = { x: -0.72, z: -23.72 };
function mkSlab(v) {
  mkCanvas(512, 128, function (g, w, h) {
    mkStone(g, w, h, 700); var txt = v > 0 ? ihFmt(v) : '0'; g.font = mkCarve(78); g.textAlign = 'center'; g.textBaseline = 'middle';
    var tw = g.measureText(txt).width, x0 = 256 - (tw + 84) / 2; mkCoinIcon(g, x0 + 34, 64, 32); mkCut(g, txt, x0 + 84 + tw / 2, 68);
  }, MKS.dial.slabT);
}

/* ---- the pouch on your left hip, and what's in it ---- */
function mkPouch() {
  var g = new THREE.Group(), leather = new THREE.MeshLambertMaterial({ color: 0x6a4424 });
  var bag = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 10), leather); bag.scale.set(1, 1.15, 0.75); g.add(bag);
  var tie = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.036, 0.022, 10), new THREE.MeshLambertMaterial({ color: 0x3a2412 })); tie.position.y = 0.05; g.add(tie);
  var lt = mkCanvas(256, 72, function () { }), lab = new THREE.Sprite(new THREE.SpriteMaterial({ map: lt, transparent: true, depthWrite: false })); lab.scale.set(0.16, 0.045, 1); lab.position.y = 0.115; lab.renderOrder = 12; g.add(lab);
  g.visible = false; EX.world.add(g); MKS.pouch = { g: g, lt: lt, shown: -1 }; MKS.pouchN = IH_S.coins;
}
function mkPouchDraw(n) {
  mkCanvas(256, 72, function (g, w, h) {
    g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(24,16,10,0.78)'; g.beginPath(); g.moveTo(20, 6); g.lineTo(w - 20, 6); g.quadraticCurveTo(w - 4, 6, w - 4, 22); g.lineTo(w - 4, h - 22); g.quadraticCurveTo(w - 4, h - 6, w - 20, h - 6); g.lineTo(20, h - 6); g.quadraticCurveTo(4, h - 6, 4, h - 22); g.lineTo(4, 22); g.quadraticCurveTo(4, 6, 20, 6); g.fill();
    mkCoinIcon(g, 38, 36, 20); g.font = mkFont(36, 600); g.fillStyle = '#f3e3c0'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(ihFmt(n), 68, 38);
  }, MKS.pouch.lt);
}

/* ---- price cards: one picture with every card on it, one mesh of little cards leaning back on the bench ---- */
var MK_TAGS = [], MK_TW = 256, MK_TH = 128, MK_TC = 4, MK_TR = 8;
function mkTag(t) { MK_TAGS.push(t); return t; }
function mkTagsBuild() {
  MKS.tagTex = mkCanvas(MK_TW * MK_TC, MK_TH * MK_TR, mkTagsDraw);
  var pos = [], uv = [], idx = [], n = 0;
  MK_TAGS.forEach(function (t, i) {
    var c = i % MK_TC, r = Math.floor(i / MK_TC), u0 = c / MK_TC, u1 = (c + 1) / MK_TC, v1 = 1 - r / MK_TR, v0 = 1 - (r + 1) / MK_TR;
    var w = 0.26, hh = 0.13, lean = 0.5, ca = Math.cos(t.yaw), sa = Math.sin(t.yaw);
    function P(a, b) { var oy = b * Math.cos(lean), oz = -b * Math.sin(lean); return [t.x + a * ca + oz * sa, t.y + oy, t.z - a * sa + oz * ca]; }
    [P(-w / 2, 0), P(w / 2, 0), P(w / 2, hh), P(-w / 2, hh)].forEach(function (p) { pos.push(p[0], p[1], p[2]); });
    uv.push(u0, v0, u1, v0, u1, v1, u0, v1); idx.push(n, n + 1, n + 2, n, n + 2, n + 3); n += 4;
  });
  var geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
  var m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: MKS.tagTex, side: THREE.DoubleSide })); m.frustumCulled = false; EX.world.add(m); MKS.tagMesh = m;
  IH_WATCH.push(function () { if (MKS.tagLevel !== IH_S.level) mkCanvas(0, 0, mkTagsDraw, MKS.tagTex); });
}
function mkTagsDraw(g) {
  MKS.tagLevel = IH_S.level;
  MK_TAGS.forEach(function (t, i) {
    var x = (i % MK_TC) * MK_TW, y = Math.floor(i / MK_TC) * MK_TH, W = MK_TW, H = MK_TH, locked = t.level > IH_S.level;
    g.fillStyle = '#6e5232'; g.fillRect(x, y, W, H); g.fillStyle = t.sign ? '#3b2a1b' : '#e4d2a8'; g.fillRect(x + 5, y + 5, W - 10, H - 10);
    g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    if (t.sign) { g.fillStyle = '#f0dcae'; g.font = mkFont(30, 700); g.fillText(t.l1, x + 18, y + 52); g.font = mkFont(19, 500); g.fillStyle = '#d2bd92'; g.fillText(t.l3 || '', x + 18, y + 90); return; }
    g.fillStyle = '#4a3420'; g.font = mkFont(25, 600); g.fillText(t.l1, x + 16, y + 36);
    mkCoinIcon(g, x + 33, y + 67, 15); g.font = mkFont(38, 700); g.fillStyle = '#2a1c10'; g.fillText(ihFmt(t.price), x + 57, y + 81);
    g.font = mkFont(19, 500); g.fillStyle = '#5a442c';
    if (t.l3) { g.fillText(t.l3, x + 16, y + 112); if (t.p3 != null) { var tw = g.measureText(t.l3).width; mkCoinIcon(g, x + 16 + tw + 16, y + 105, 8); g.fillText(ihFmt(t.p3), x + 16 + tw + 29, y + 112); } }
    if (locked) { g.font = mkFont(19, 700); g.fillStyle = '#9a2a1a'; g.textAlign = 'right'; g.fillText('Level ' + t.level, x + W - 16, y + 112); }
  });
}

/* ---- a pack model as one small thing you can pick up (a vest, a bag), tinted ---- */
function mkPackThing(name, s, tint) {
  var P = XPACK[name]; if (!P) return null; var pos = [], col = [], tc = new THREE.Color(tint || 0xffffff), top = 0;
  function lum(hex) { var c = new THREE.Color('#' + hex); return Math.pow(0.3 * c.r + 0.59 * c.g + 0.11 * c.b, 0.45); }      /* (the pack keeps its colours dark; the map's own shader brightens them) */
  P.p.forEach(function (p) { top = Math.max(top, lum(p.c)); });
  P.p.forEach(function (p) {
    var v = new Int16Array(b64buf(p.v)), ix = p.w === 4 ? new Uint32Array(b64buf(p.i)) : new Uint16Array(b64buf(p.i)), f = 0.45 + 0.55 * lum(p.c) / (top || 1), k;
    for (k = 0; k < ix.length; k++) { var a = ix[k] * 3; pos.push(v[a] * P.q * s, v[a + 1] * P.q * s, v[a + 2] * P.q * s); col.push(tc.r * f, tc.g * f, tc.b * f); }
  });
  var geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  var grp = new THREE.Group(); grp.add(new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }))); return grp;
}
/* a place something of the shop's lives: shaped enough like a crate for the crate code's helpers, and always "open" so the gun code lets you take from it */
function mkSpot(x, y, z) { return { x: x, z: z, y0: y, ry: 0, ca: 1, sa: 0, floor: 0, things: [], gen: 0, L: 0.6, W: 0.6, wantGun: null, a: 1, shopSpot: true }; }

/* ---- the benches, the bells, the lever's block (solid, part of the map) ---- */
function mkShopFurniture() {
  mkZone(function () {
    [-1, 1].forEach(function (s) {
      var W = MK_BENCH.w[s], cx = s * (MK_BENCH.xa + W / 2), L = MK_BENCH.z0 - MK_BENCH.z1, zc = (MK_BENCH.z0 + MK_BENCH.z1) / 2;
      box('mkTable', V(cx, MK_TOP + MK_TBL - 0.03, zc), W, 0.06, L, 0);
      [-L / 2 + 0.45, 0, L / 2 - 0.45].forEach(function (dz) { box('mkBlock', V(cx, MK_TOP + (MK_TBL - 0.06) / 2, zc + dz), W - 0.16, MK_TBL - 0.06, 0.5, 0); });
      mkBell(s * (MK_BENCH.xa + 0.16), MK_TOP + MK_TBL, MK_BENCH.z0 - 0.15, s > 0 ? -Math.PI / 2 : Math.PI / 2, s * (MK_BENCH.xa + 0.085), MK_BENCH.z0 - 0.42);
    });
    mkBell(2.55, MK_TOP + MK_CTR, -27.95, 0, 2.95, -27.56);
    box('mkBlock', V(MK_LEVER.x, MK_TOP + 0.1, MK_LEVER.z), 0.26, 0.2, 0.26, 0);
    MKS.crate = crBuild(-3.9, -23.3, 0.22, 'big', true, MK_TOP); MKS.crate.practice = true;
  });
  mkTag({ sign: true, l1: 'Practice loot', l3: 'Sell it on the scale', x: -3.9, y: MK_TOP, z: -22.72, yaw: 0.22 });
  mkTag({ sign: true, l1: 'The scale', l3: 'Left pan, then the lever', x: MK_LEVER.x + 0.42, y: MK_TOP, z: MK_LEVER.z + 0.05, yaw: 0 });
}
function mkBell(x, y, z, yaw, sx, sz) {
  xprop('bell', x, y, z, yaw, 0.7); MKS.bells.push({ p: V(x, y + 0.11, z), cool: 0 });
  mkTag({ sign: true, l1: 'Ring to pay', l3: 'Hold what you want first', x: sx, y: y, z: sz, yaw: yaw });
}

/* ---- the goods. Each entry knows how to make its piece, where it lives and what it costs ---- */
function mkEntry(e) { e.th = null; e.away = false; e.dropAt = 0; MKS.shop.push(e); return e; }
function mkGoods() {
  var defs = {}; PLATE_GUNS.forEach(function (d) { defs[d.id] = d; });
  [-1, 1].forEach(function (s) {
    var list = MK_ROWS[s], pitch = (MK_BENCH.z0 - 0.85 - (MK_BENCH.z1 + 0.3)) / (list.length - 1);
    list.forEach(function (id, i) {
      var def = defs[id]; if (!def) return; var z = MK_BENCH.z0 - 0.85 - i * pitch, xa = s * MK_BENCH.xa, top = MK_TOP + MK_TBL, a = IH.ammoOf[id], spot = mkSpot(xa, top, z);
      var ge = mkEntry({ kind: 'gun', key: 'gun:' + id, name: def.name, price: IH.guns[id][0], level: IH.guns[id][1], spot: spot, side: s, xa: xa, z: z, def: def });
      ge.spawn = function () { pgMakeGun(def, 0, 0, 0, { crate: spot, ry: 0 }); };
      var me = mkEntry({ kind: 'mag', key: 'mag:' + id, name: (a === 'shell' ? 'four shells for the ' : id === 'revolver' ? 'a speedloader for the ' : 'a magazine for the ') + def.name, price: IH.ammo[a][0], level: IH.ammo[a][1], spot: mkSpot(xa, top, z), side: s, xa: xa, z: z, def: def });
      mkTag({ l1: def.name, price: ge.price, level: ge.level, l3: a === 'shell' ? '4 shells' : id === 'revolver' ? 'speedloader' : 'magazine', p3: me.price, x: xa + s * 0.085, y: top, z: z - s * 0.11, yaw: -s * Math.PI / 2 });
    });
  });
  /* on the counter, left to right: four vests (Mk I to IV), the two bags, a medkit */
  var top = MK_TOP + MK_CTR, zc = -27.98, cards = -27.56;
  [['armor', 0xa8744a, 'Vest Mk I'], ['armor', 0x6f7a48, 'Vest Mk II'], ['armorM', 0xa9b0b6, 'Vest Mk III'], ['armorM', 0x3c3f47, 'Vest Mk IV']].forEach(function (m, i) {
    var x = -2.6 + i * 0.7, e = mkEntry({ kind: 'item', key: 'armor:' + (i + 1), name: m[2], price: IH.armor[i][0], level: IH.armor[i][1] });
    e.spawn = function () { var o = mkPackThing(m[0], 0.42, m[1]); o.position.set(x, top + 0.002, zc); EX.world.add(o); var it = crItemMake('armor', i, o, null); mkItemIn(e, it); };
    mkTag({ l1: m[2], price: e.price, level: e.level, x: x, y: top, z: cards, yaw: 0 });
  });
  [['small', 0.44, 0xb88f5a, 'Small bag', 'holds 6'], ['big', 0.62, 0x6c7850, 'Big bag', 'holds 12']].forEach(function (b, i) {
    var x = 0.35 + i * 0.72, e = mkEntry({ kind: 'item', key: 'bag:' + b[0], name: b[3], price: IH.bags[b[0]][0], level: IH.bags[b[0]][1] });
    e.spawn = function () { var o = mkPackThing('pack', b[1], b[2]); o.position.set(x, top + 0.002, zc); EX.world.add(o); var it = crItemMake('bag', b[0], o, null); mkItemIn(e, it); };
    mkTag({ l1: b[3], price: e.price, level: e.level, l3: b[4], x: x, y: top, z: cards, yaw: 0 });
  });
  var ms = mkSpot(1.8, top, zc), em = mkEntry({ kind: 'item', key: 'medkit', name: 'Medkit', price: IH.medkit[0], level: IH.medkit[1] });
  em.spawn = function () { var it = crMedkit(ms, 0, 0); it.obj.rotation.y = 0.2; mkItemIn(em, it); };
  mkTag({ l1: 'Medkit', price: em.price, level: em.level, l3: 'heals you to full', x: 1.8, y: top, z: cards, yaw: 0 });
}
function mkItemIn(e, it) { it.inCrate = null; it.shop = e.key; it.state = 'rest'; e.th = it; e.home = it.obj.position.clone(); e.homeQ = it.obj.quaternion.clone(); }
function mkGunHome(e, g) {                                       /* a display gun on its bench: grip toward the aisle, no magazine in it */
  g.ammo = 0; g.magIn = false; g.magMeshes.forEach(function (q) { q.visible = false; }); pgAmmo(g);
  g.obj.quaternion.setFromAxisAngle(PG_Y, -e.side * Math.PI / 2).multiply(PG_FLAT);
  var len = g.box.max.z - g.box.min.z; mkV1.copy(g.mid).applyQuaternion(g.obj.quaternion);
  g.obj.position.set(e.xa + e.side * (0.44 + len / 2) - mkV1.x, MK_TOP + MK_TBL + g.thick / 2 + 0.004, e.z - mkV1.z);
  g.state = 'rest'; g.vel.set(0, 0, 0); g.w.set(0, 0, 0); g.inCrate = e.spot; g.placed = true; g.home.copy(g.obj.position); g.homeQ.copy(g.obj.quaternion);
  mkCullable(g, true);
}
function mkCullable(g, on) { g.obj.traverse(function (o) { if (o.isMesh) o.frustumCulled = on; }); }      /* lying on its bench a gun needn't be drawn when you're looking the other way; in your hand it always is */
function mkMagHome(e, m) {                                       /* its magazine beside it, by the aisle, lying along the bench's width */
  var o = m.obj, best = 0, bx = -1, i;
  if (o.parent !== EX.world) { EX.world.add(o); o.scale.setScalar(1); }
  for (i = 0; i < 2; i++) { o.quaternion.setFromAxisAngle(PG_Y, i * Math.PI / 2).multiply(PG_FLAT); o.position.set(0, 0, 0); o.updateMatrixWorld(true); mkB.setFromObject(o); if (mkB.max.x - mkB.min.x > bx) { bx = mkB.max.x - mkB.min.x; best = i; } }
  o.quaternion.setFromAxisAngle(PG_Y, best * Math.PI / 2).multiply(PG_FLAT); o.updateMatrixWorld(true); mkB.setFromObject(o);
  o.position.set(e.xa + e.side * 0.3 - (mkB.min.x + mkB.max.x) / 2, MK_TOP + MK_TBL + 0.003 - mkB.min.y, e.z + e.side * 0.17 - (mkB.min.z + mkB.max.z) / 2);
  m.hand = null; m.slot = null; m.rest = true; m.sleep = 0; m.vel.set(0, 0, 0); m.w.set(0, 0, 0); m.inCrate = e.spot; m.life = 25;
}
/* the practice crate's fill: an AK-47 and its magazine, two wood idols, a stone, a jade and a gold one, a medkit */
var mkRoll0 = crRoll;
crRoll = function (c) {
  if (!c.practice) return mkRoll0(c);
  c.things.forEach(function (t) { if (t.inCrate === c) crKill(t); }); c.things = []; c.gen++; c.wantGun = null;
  crGun(c, 'ak47', -0.02, -(c.W / 2 - CR_T) * 0.42);
  var front = ['wood', 'wood', 'stone', 'jade', 'gold', 'medkit', 'mag'], room = c.L - 2 * CR_T - 0.1, step = room / front.length, u = -room / 2 + step / 2, v = (c.W / 2 - CR_T) * 0.45;
  front.forEach(function (f) { if (f === 'medkit') crMedkit(c, u, v); else if (f === 'mag') crMag(c, 'ak47', u, v); else crIdol(c, f, u, v); u += step; });
  MKS.fillAt = typeof XRG !== 'undefined' ? XRG.time : 0;
};
/* no shooting in the bazaar */
function pgShoot(g) { g.cool = 0.4; pgBeep(900, 0.03, 0.2, 'square'); if (g.hand) buzz(g.hand, 0.2); pgSay('noshoot', 'No shooting in the bazaar', 'It\'s a market. Sell it on the scale, or keep it.'); }

/* ---- where falling things land: a pan of the scale, a crate (the crate code adds those), or the first solid surface below ---- */
function pgFloor(x, z, y) {
  for (var i = 0; i < MKS.pans.length; i++) { var p = MKS.pans[i]; if ((x - p.x) * (x - p.x) + (z - p.z) * (z - p.z) < 0.6 && y > p.y - 0.12) return p.y; }
  if (typeof XRG !== 'undefined' && XRG.col) { mkV3.set(x, y + 0.05, z); var t = mkRay(mkV3, MKR.d, 40); return t >= 40 ? -100 : y + 0.05 - t; }
  if (Math.abs(x) < 9.2 && z < -21.8 && z > -31) return MK_TOP;
  var r = Math.hypot(x, z); return r < MK_R0 ? MK_F : r < MK_R1 ? MK_F + Math.min(5, Math.ceil((r - MK_R0) / 0.4)) * MK_STEP : 0;
}
/* the first solid triangle along a ray: a walk through the headset's collision grid, cell by cell, each triangle tested once */
var MKR = { e1: V(0, 0, 0), e2: V(0, 0, 0), p: V(0, 0, 0), q: V(0, 0, 0), t: V(0, 0, 0), d: V(0, -1, 0) };
function mkRay(o, d, maxT) {
  var c = XRG.col; if (!c) return maxT;
  c.stamp++; if (c.stamp > 2000000000) { c.seen.fill(0); c.stamp = 1; }
  var ix = Math.floor(o.x / CELL), iy = Math.floor(o.y / CELL), iz = Math.floor(o.z / CELL), sx = d.x > 0 ? 1 : -1, sy = d.y > 0 ? 1 : -1, sz = d.z > 0 ? 1 : -1;
  var tdx = Math.abs(CELL / (d.x || 1e-9)), tdy = Math.abs(CELL / (d.y || 1e-9)), tdz = Math.abs(CELL / (d.z || 1e-9));
  var tx = ((sx > 0 ? ix + 1 : ix) * CELL - o.x) / (d.x || 1e-9), ty = ((sy > 0 ? iy + 1 : iy) * CELL - o.y) / (d.y || 1e-9), tz = ((sz > 0 ? iz + 1 : iz) * CELL - o.z) / (d.z || 1e-9);
  var best = maxT, T = c.tri, tEnter = 0, guard = 0;
  while (tEnter < best && guard++ < 400) {
    var cell = c.cells.get(cellKey(ix, iy, iz));
    if (cell) for (var j = cell[0]; j < cell[0] + cell[1]; j++) {
      var t9 = c.items[j]; if (c.seen[t9] === c.stamp) continue; c.seen[t9] = c.stamp; var b = t9 * 9;
      MKR.e1.set(T[b + 3] - T[b], T[b + 4] - T[b + 1], T[b + 5] - T[b + 2]); MKR.e2.set(T[b + 6] - T[b], T[b + 7] - T[b + 1], T[b + 8] - T[b + 2]);
      MKR.p.crossVectors(d, MKR.e2); var det = MKR.e1.dot(MKR.p); if (Math.abs(det) < 1e-10) continue;
      var inv = 1 / det; MKR.t.set(o.x - T[b], o.y - T[b + 1], o.z - T[b + 2]); var u = MKR.t.dot(MKR.p) * inv; if (u < 0 || u > 1) continue;
      MKR.q.crossVectors(MKR.t, MKR.e1); var v = d.dot(MKR.q) * inv; if (v < 0 || u + v > 1) continue;
      var tt = MKR.e2.dot(MKR.q) * inv; if (tt > 1e-4 && tt < best) best = tt;
    }
    if (tx < ty && tx < tz) { tEnter = tx; tx += tdx; ix += sx; } else if (ty < tz) { tEnter = ty; ty += tdy; iy += sy; } else { tEnter = tz; tz += tdz; iz += sz; }
  }
  return best;
}

/* ---- building it ---- */
function mkShopBuild(world) {
  PG.noRange = true; pgProps();
  PLATE_GUNS.forEach(function (def, i) { pgMakeGun(def, -3000 + i * 2.5, -600, -3000); });      /* the patterns the shop's guns and magazines are copied from: far past where the eye reaches out here (the sky is 400 m off), so they and their magazine bins are never drawn */
  CR.lost = function (p) { return p.y < MK_F - 4 || Math.abs(p.x) > 70 || Math.abs(p.z) > 80; };
  PG.hint.start = 1; PG.hint.take = 1; PG.reloads = 9;                                       /* the firing range's own hints don't belong here */
  mkScaleParts(); mkShopFurniture(); mkGoods(); mkPouch(); mkTagsBuild();
  if (typeof XRG !== 'undefined') XRG.col = null;                                           /* walls again, with the benches and the crate, when the headset comes on */
}

/* ---- every frame ---- */
function mkAt(t, out) {                                          /* where a thing's middle is */
  if (t.def) return out.copy(t.mid).applyQuaternion(t.obj.quaternion).add(t.obj.position);
  if (t.item) return out.copy(t.com).applyQuaternion(t.obj.quaternion).add(t.obj.position);
  return t.obj.getWorldPosition(out);                           /* (a magazine in a chest slot hangs off its pouch) */
}
function mkOnYou(t) { return t.def ? (t.state === 'held' || t.state === 'stow') : t.item ? !!t.hand : (!!t.hand || t.slot != null); }
function mkGone(t) { return t.def ? PG.guns.indexOf(t) < 0 : t.item ? CR.items.indexOf(t) < 0 : !t.on; }
function mkInPan(p, P) { var dx = p.x - P.x, dz = p.z - P.z; return dx * dx + dz * dz < 0.64 && p.y > P.y - 0.05 && p.y < P.y + 0.6; }
function mkLoose() {                                            /* everything that's yours and lying about: guns, idols, medkits, vests, bags, magazines */
  var out = [];
  PG.guns.forEach(function (g) { if (g.fromCrate && !g.inCrate && !mkOnYou(g) && !g.shop) out.push(g); });
  CR.items.forEach(function (it) { if (!it.inCrate && !it.hand && !it.shop) out.push(it); });
  PG.mags.forEach(function (m) { if (m.on && !m.hand && m.slot == null && !m.inCrate && !m.shop) out.push(m); });
  return out;
}
function mkShopStep(dt) {
  if (!MK.scale || !MKS.lever) return;
  var live = typeof XRG !== 'undefined' && XRG.on, t = live ? XRG.time : MK.t, k = typeof XRG !== 'undefined' ? XRG.k : 1.3, near = true;
  if (live) { toWorld(XRG.headLocal, mkV2); MKS.head = MKS.head || V(0, 0, 0); MKS.head.copy(mkV2); } else mkV2.copy(camera.position);
  near = mkV2.y > MK_TOP - 1.0 && Math.hypot(mkV2.x, mkV2.z + 26.5) < 17;                                          /* from the courtyard the benches' tops are out of sight anyway: nothing on them is drawn */
  if (CR.ready) {
    if (!MKS.hidT) { MKS.hidT = true; PG.guns.forEach(function (g) { if (!g.fromCrate) g.obj.visible = false; }); }      /* the patterns are never drawn */
    MKS.shop.forEach(function (e) { mkEntryStep(e, t, live, near); });
    if (!live && !MKS.demoDone && MKS.pans.length) { MKS.demoDone = true; mkDemo(); }                                                    /* on a phone: something in the pan, so you can see the scale read it */
    if (live && MKS.demo.length) { MKS.demo.forEach(crKill); MKS.demo = []; }
  }
  if (MKS.tagMesh) MKS.tagMesh.visible = near;
  mkScaleStep(dt, live, t, k);
  mkCoinsStep(dt, live);
  mkPouchStep(dt, live);
  if (live) {
    MKS.bells.forEach(function (B) {
      B.cool -= dt;
      XRG.hands.forEach(function (h, i) {
        if (!h.tracked) return; var key = 'mkBell' + MKS.bells.indexOf(B), touch = h.coll && h.last.distanceTo(B.p) < 0.25;      /* the bell is solid: your hand lands on it (or on the bench right beside it) */
        if (!touch) h[key] = true;
        else if (h[key] && B.cool <= 0) { h[key] = false; B.cool = 0.5; mkRing(h, B); }
      });
    });
    var H = MKS.head;
    if (!PG.hint.mkScale && Math.hypot(H.x + 1.2, H.z + 23.6) < 3.2 && H.y > MK_TOP - 0.3) pgHint('mkScale', 'The great scale', 'Set what you found in the left pan, then pull the lever.');
    else if (!PG.hint.mkShop && H.y > MK_TOP - 0.3 && ((Math.abs(H.x) > 3.6 && Math.abs(H.x) < 5.6 && H.z < -23.6) || H.z < -26.4)) pgHint('mkShop', 'The shop', 'Hold what you want and ring a bell to buy it.');
  }
  /* the practice crate: a looted crate's lid stays up (that's the rule in raids), so this one shuts and fills itself again once it's empty, or once you've walked off */
  var C = MKS.crate;
  if (C && CR.ready && live && C.open && !C.hand) {
    var empty = !C.things.some(function (q) { return q.inCrate === C; });
    MKS.emptyAt = empty ? (MKS.emptyAt || t) : 0;
    if ((empty && t - MKS.emptyAt > 3) || Math.hypot(MKS.head.x - C.x, MKS.head.z - C.z) > 6) { C.open = false; C.va = 0; C.rollAt = t + 1.2; MKS.emptyAt = 0; }
  }
}
function mkDemo() {
  var P = MKS.pans[0]; if (!P) return; var c = mkSpot(P.x, P.y, P.z);
  [['jade', -0.2, 0.1], ['stone', 0.16, -0.12]].forEach(function (d) { var it = crIdol(c, d[0], d[1], d[2]); it.inCrate = null; MKS.demo.push(it); });
}
/* one piece of the shop's stock: make it if it's missing, send it home if it's left lying about, keep it on the platform until it's paid for */
function mkEntryStep(e, t, live, near) {
  var th = e.th;
  if (!th) {
    if (e.kind === 'gun') {
      var g = PG.guns.filter(function (q) { return q.inCrate === e.spot && !q.shop; })[0];
      if (g) { g.shop = e.key; e.th = g; mkGunHome(e, g); e.wait = false; } else if (!e.wait) { e.wait = true; e.spawn(); }
    } else if (e.kind === 'mag') {
      var tpl = crTable(e.def.id); if (!tpl || !tpl.magTpl) return;
      var m = pgMakeMag(tpl, tpl.magKind === 'shell' ? 1 : undefined); m.shop = e.key; e.th = m; mkMagHome(e, m);
    } else e.spawn();
    return;
  }
  if (mkGone(th)) { mkUnpaidGone(e, th); e.th = null; e.away = false; e.dropAt = 0; return; }
  var out = mkOnYou(th), o = th.obj;
  if (out) { if (!e.away && th.def) mkCullable(th, false); e.away = true; e.dropAt = 0; e.hand = th.hand || e.hand; if (!o.visible) o.visible = true; }
  if (e.away) {
    var p = mkAt(th, mkV1);
    if (p.z > -21.6 || Math.abs(p.x) > 9.6 || p.y < MK_TOP - 0.6) { mkBack(e, th); pgSay('unpaid', 'That isn\'t paid for', 'Hold it and ring a bell before you leave the temple.'); return; }
    if (!out) { if (!e.dropAt) e.dropAt = t + 0.9; else if (t >= e.dropAt) mkBack(e, th); }
  } else if (o.visible !== near) o.visible = near;
}
function mkBack(e, th) {                                           /* a piece of the shop's stock back where it lives */
  if (th.def) {
    if (th.hand) pgLetGo(th.hand); if (PG.chest === th) PG.chest = null; if (PG.hip === th) PG.hip = null;
    th.hand = null; if (th.sup) { th.sup.pgSup = null; th.sup = null; } mkGunHome(e, th);
  } else if (th.item) {
    if (th.hand) { th.hand.pgItem = null; th.hand = null; }
    th.obj.position.copy(e.home); th.obj.quaternion.copy(e.homeQ); th.state = 'rest'; th.vel.set(0, 0, 0); th.w.set(0, 0, 0);
  } else {
    if (th.hand) { th.hand.pgMag = null; th.hand = null; }
    if (th.slot != null) { PG.slots[th.slot].m = null; th.slot = null; }
    mkMagHome(e, th);
  }
  e.away = false; e.dropAt = 0;
}
function mkUnpaidGone(e, th) {                                     /* an unpaid magazine that went into a gun or a chest slot doesn't stay there */
  if (e.kind !== 'mag') return;
  var h = e.hand, other = h && typeof XRG !== 'undefined' ? XRG.hands[XRG.hands[0] === h ? 1 : 0] : null, g = other && other.pgGun, took = false;
  if (g && !g.shop && g.def.id === th.kind) {
    if (g.magKind === 'shell') g.ammo = Math.max(0, g.ammo - 1); else { g.magIn = false; g.ammo = 0; g.magMeshes.forEach(function (q) { q.visible = false; }); }
    pgAmmo(g); took = true;
  } else PG.slots.forEach(function (S, i) { if (!took && S.shells > 0 && S.sg && S.sg.def.id === th.kind) { S.shells--; if (!S.shells) S.sg = null; pgSlotVis(i); took = true; } });
  if (took) pgSay('unpaid', 'That isn\'t paid for', 'Hold it and ring a bell first.');
}
/* ---- the scale: what's in the left pan, how far the beam tips, where the needle points; the lever ---- */
function mkScaleStep(dt, live, t, k) {
  var S = MK.scale, PN = MKS.pans, L = MKS.lever;
  S.pans.forEach(function (hang, i) { hang.children[3].getWorldPosition(mkV3); PN[i] = PN[i] || {}; PN[i].x = mkV3.x; PN[i].y = mkV3.y + 0.05; PN[i].z = mkV3.z; });
  var inPan = [], total = 0;
  mkLoose().forEach(function (th) { if (mkInPan(mkAt(th, mkV1), PN[0])) { inPan.push(th); total += ihWorth(th); if (th.life !== undefined) th.life = 25; } });
  MKS.inPan = inPan; MKS.value = total;
  var deg = mkDialDeg(total), want = total > 0 ? 0.0105 + 0.063 * (deg + 135) / 270 : 0;
  MKS.tiltV += ((want - MKS.tilt) * 30 - MKS.tiltV * 7) * dt; MKS.tilt += MKS.tiltV * dt;
  var moved = Math.abs(MKS.tilt - MKS.tiltPrev) > 0.0002; MKS.tiltPrev = MKS.tilt;
  S.beam.rotation.z = MKS.tilt; S.pans.forEach(function (hang) { hang.rotation.z = -MKS.tilt; });
  if (moved) inPan.forEach(function (th) { if (th.state === 'rest') { th.state = 'free'; th.sleep = 0; } else if (th.rest === true) { th.rest = false; th.sleep = 0; } });      /* what's in the pan rides it down */
  MKS.dial.deg += (deg - MKS.dial.deg) * Math.min(1, dt * 4.5); MKS.dial.needle.rotation.z = -MKS.dial.deg * Math.PI / 180;
  if (Math.round(total) !== MKS.shown) { MKS.shown = Math.round(total); mkSlab(total); if (live && total > 0) pgBeep(500 + 60 * (deg + 135) / 45, 0.05, 0.1, 'triangle'); }
  if (live) {
    L.g.getWorldPosition(mkV2);
    if (!L.hand) XRG.hands.forEach(function (h) {
      if (L.hand || !h.tracked || h.pgGun || h.pgItem || h.pgMag || h.pgLid || h.pgSup) return;
      if (button(h, 1) < 0.5) { h.mkArm = true; return; }
      if (!h.mkArm) return; h.mkArm = false;                                                                       /* a fresh squeeze, on the knob */
      L.knob.getWorldPosition(mkV1); if (h.cur.distanceTo(mkV1) < 0.17 * k) { L.hand = h; buzz(h, 0.3); pgBeep(300, 0.03, 0.12, 'triangle'); }
    });
    if (L.hand) {
      var h = L.hand;
      if (!h.tracked || button(h, 1) < 0.4 || h.cur.distanceTo(mkV2) > 1.2 * k) { L.hand = null; L.fired = false; }
      else L.a = Math.max(-0.25, Math.min(1.4, Math.atan2(h.cur.z - mkV2.z, h.cur.y - mkV2.y)));
    }
  }
  if (!L.hand) L.a += (L.rest - L.a) * Math.min(1, dt * 7);
  L.g.rotation.x = L.a;
  if (L.hand && L.a > 1.0 && !L.fired) { L.fired = true; buzz(L.hand, 0.7); pgBeep(160, 0.08, 0.22, 'triangle', 90); mkSell(); }
}
function mkPouchStep(dt, live) {
  var P = MKS.pouch; if (!P) return;
  P.g.visible = live;
  if (live) {
    var hy = XRG.yaw, f = mkV3.set(0, 0, -1).applyQuaternion(XRG.headQ), yaw = Math.atan2(f.x * Math.cos(hy) + f.z * Math.sin(hy), -f.x * Math.sin(hy) + f.z * Math.cos(hy));
    MKS.bodyYaw = MKS.bodyYaw == null ? yaw : MKS.bodyYaw + Math.atan2(Math.sin(yaw - MKS.bodyYaw), Math.cos(yaw - MKS.bodyYaw)) * Math.min(1, dt * 3);
    var fx = Math.sin(MKS.bodyYaw), fz = Math.cos(MKS.bodyYaw), H = MKS.head;
    P.g.position.set(H.x + fz * 0.17 + fx * 0.05, H.y - 0.27, H.z - fx * 0.17 + fz * 0.05); P.g.rotation.y = MKS.bodyYaw;
  }
  MKS.pouchN += (IH_S.coins - MKS.pouchN) * Math.min(1, dt * 6); if (Math.abs(IH_S.coins - MKS.pouchN) < 1) MKS.pouchN = IH_S.coins;
  var n = Math.max(0, Math.round(MKS.pouchN - MKS.flying)); if (n !== P.shown) { P.shown = n; mkPouchDraw(n); }
}
/* ---- buying: ring a bell while you hold it (or carry it) ---- */
function mkRing(h, B) {
  pgBeep(1318, 0.5, 0.2, 'sine', 1310); setTimeout(function () { pgBeep(1975, 0.35, 0.08, 'sine', 1960); }, 15); buzz(h, 0.5);
  var list = MKS.shop.filter(function (e) { return e.th && e.away && mkOnYou(e.th); });
  MKS.rang = (MKS.rang || 0) + 1; MKS.lastRing = { held: list.map(function (e) { return e.key; }) };
  if (!list.length) { pgSay('bell', 'Hold what you want, then ring', 'The price is on its card.'); return; }
  var done = [], spent = 0, why = null;
  list.forEach(function (e) { var r = mkBuy(e); if (r === true) { done.push(e.name); spent += e.price; } else why = why || r; });
  if (done.length) {
    toast('Bought: ' + (done.length === 1 ? done[0] : done.length + ' things'), 3, '−' + ihFmt(spent) + ' coins. Yours now, and saved to your storage.');
    [0, 80, 160].forEach(function (d, i) { setTimeout(function () { pgBeep(880 + i * 220, 0.07, 0.14, 'triangle'); }, d); });
    mkCoinsFly(Math.min(14, 4 + Math.round(Math.log(spent) / Math.LN10 * 2)), B.p);
  } else if (why) { toast(why[0], 2.6, why[1]); pgBeep(180, 0.15, 0.2, 'square', 120); }
}
function mkBuy(e) {
  var th = e.th;
  if (IH_S.level < e.level) return ['Unlocks at level ' + e.level, 'You\'re level ' + IH_S.level + '. Raids give XP.'];
  if (IH_S.coins < e.price) return ['Not enough coins', e.name + ' costs ' + ihFmt(e.price) + '. You have ' + ihFmt(IH_S.coins) + '.'];
  var id = Date.now().toString(36) + '-' + (MKS.seq++);
  IH_S.coins -= e.price; IH_S.stash.push({ id: id, k: e.key, at: Date.now() }); ihSave();
  th.shop = null; th.owned = id; e.th = null; e.away = false; e.dropAt = 0; e.wait = false;
  if (th.def) { th.ammo = th.def.cap; th.magIn = true; th.magMeshes.forEach(function (q) { q.visible = true; }); pgAmmo(th); }      /* a bought gun comes loaded */
  else if (!th.item && th.gun.magKind === 'shell') for (var i = 0; i < 3; i++) {                                                       /* shells come four to a handful: the other three, on the bench */
    var s = pgMakeMag(th.gun, 1); s.owned = id; s.obj.quaternion.copy(PG_FLAT); s.obj.position.set(e.xa + e.side * (0.22 + i * 0.04), MK_TOP + MK_TBL + 0.02, e.z + e.side * 0.26); s.rest = false; s.life = 60;
  }
  return true;
}
/* ---- selling: the loot goes, the coins come ---- */
function mkSell() {
  var list = MKS.inPan || [], total = 0;
  if (!list.length) { pgSay('pan', 'The left pan is empty', 'Set what you found in it, then pull.'); return; }
  list.forEach(function (th) { total += ihWorth(th); });
  if (total <= 0) { pgSay('nothing', 'The scale won\'t pay for that', 'Sell what you found in raids.'); return; }
  list.forEach(function (th) {
    if (th.owned) IH_S.stash = IH_S.stash.filter(function (s) { return s.id !== th.owned; });
    if (th.def || th.item) crKill(th); else pgKillMag(th);
  });
  IH_S.coins += total; ihSave(); MKS.flying += total;
  toast('Sold for ' + ihFmt(total), 2.8, 'You have ' + ihFmt(IH_S.coins) + ' coins.');
  MK.scale.g.localToWorld(mkV1.set(0, -0.15, 1.0));
  var n = Math.min(34, 8 + Math.round(Math.log(Math.max(total, 10)) / Math.LN10 * 4)), each = total / n;
  for (var i = 0; i < n; i++) {
    var c = mkCoin(mkV1.x + (Math.random() - 0.5) * 0.12, mkV1.y, mkV1.z), a = (Math.random() - 0.5) * 1.6, sp = 0.6 + Math.random() * 1.3;
    c.v.set(Math.sin(a) * sp, 1.6 + Math.random() * 1.6, Math.cos(a) * sp + 0.3); c.delay = i * 0.03; c.home = 0.9 + Math.random() * 0.5 + i * 0.03; c.worth = each; c.to = null;
  }
  pgBeep(1500, 0.04, 0.12, 'triangle', 1400);
}
var MK_COIN = null;
function mkCoin(x, y, z) {
  if (!MK_COIN) MK_COIN = { geo: new THREE.CylinderGeometry(0.026, 0.026, 0.007, 12), mat: new THREE.MeshLambertMaterial({ color: 0xe0ae3c, emissive: 0x3a2604 }) };
  var m = new THREE.Mesh(MK_COIN.geo, MK_COIN.mat); m.position.set(x, y, z); EX.world.add(m);
  var c = { m: m, v: V(0, 0, 0), w: V(Math.random() * 18, Math.random() * 18, Math.random() * 18), age: 0, delay: 0, home: 0, worth: 0, to: null }; MKS.coins.push(c); return c;
}
function mkCoinsFly(n, to) {                                       /* coins out of your pouch to the bell you rang */
  var P = MKS.pouch; if (!P) return;
  for (var i = 0; i < n; i++) { var c = mkCoin(P.g.position.x, P.g.position.y + 0.04, P.g.position.z); c.to = to; c.delay = i * 0.04; c.home = 0; c.m.visible = false; }
}
function mkCoinsStep(dt, live) {
  var pouch = live && MKS.pouch ? MKS.pouch.g.position : null;
  for (var i = MKS.coins.length - 1; i >= 0; i--) {
    var c = MKS.coins[i], p = c.m.position, target = c.to || (c.age > c.home ? pouch : null);
    if (c.delay > 0) { c.delay -= dt; c.m.visible = false; continue; }
    c.m.visible = true; c.age += dt;
    if (target) {
      mkV3.subVectors(target, p); var d = mkV3.length(), sp = 2.2 + c.age * 5;
      if (d < 0.07 || d < sp * dt) { mkCoinDone(c, i); if (Math.random() < 0.6) pgBeep(1700 + Math.random() * 500, 0.03, 0.05, 'triangle', 1500); continue; }
      p.addScaledVector(mkV3, sp * dt / d);
    } else {
      c.v.y -= 9.8 * dt; p.addScaledVector(c.v, dt);
      var fl = pgFloor(p.x, p.z, p.y + 0.1);
      if (p.y < fl + 0.005) { p.y = fl + 0.005; if (c.v.y < -0.8) pgBeep(2300 + Math.random() * 700, 0.015, 0.04, 'triangle', 2000); c.v.y = Math.abs(c.v.y) * 0.35; c.v.x *= 0.6; c.v.z *= 0.6; c.w.multiplyScalar(0.6); }
      if (!pouch && c.age > 3) { mkCoinDone(c, i); continue; }
    }
    c.m.rotation.x += c.w.x * dt; c.m.rotation.y += c.w.y * dt; c.m.rotation.z += c.w.z * dt;
  }
}
function mkCoinDone(c, i) { EX.world.remove(c.m); MKS.coins.splice(i, 1); MKS.flying = Math.max(0, MKS.flying - c.worth); if (!MKS.coins.some(function (q) { return q.worth > 0; })) MKS.flying = 0; }

/* ---- the gun code's step runs first, then the bazaar's own (water, torches, the trail home), then the shop's ---- */
var mkPg0 = pgStep;
pgStep = function (dt) { mkPg0(dt); mkStep(dt || 0.016); mkShopStep(dt || 0.016); };
MK_SPOTS.scale = { pos: V(-0.95, MK_TOP + 0.95, -22.2), at: V(-0.6, MK_TOP + 0.7, -24.9) };
MK_SPOTS.guns = { pos: V(-4.0, MK_TOP + 0.95, -24.3), at: V(-6.0, MK_TOP + 0.3, -26.3) };
MK_SPOTS.rifles = { pos: V(4.0, MK_TOP + 1.0, -24.2), at: V(6.3, MK_TOP + 0.3, -26.5) };
MK_SPOTS.counter = { pos: V(-0.5, MK_TOP + 0.8, -26.2), at: V(-0.6, MK_TOP + 0.42, -28.0) };
if (window.__manual || window.__xrtest) { window.__ext = { EX: EX, renderer: renderer, scene: scene, mk: MK, mks: MKS, ih: function () { return IH_S; }, sell: mkSell, ring: mkRing, worth: ihWorth, loose: mkLoose, floor: function (x, z, y) { return pgFloor(x, z, y); } }; window.__pg = PG; window.__cr = CR; }
