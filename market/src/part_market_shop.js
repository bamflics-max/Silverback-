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
/*  - What you sell is what you carried out of a raid (the practice       */
/*    crate that stood by the scale is gone now that raids pay).          */
/*  - The bazaar is a market: no shooting.                                */
/* ===================================================================== */
var SHP = null;      /* this page's shop: { y (its floor), scale { x, y, z, s, pan, yaw }, lever { x, z, yaw }, near(p), inside(p), floor(x, z, y), lost(p), hints(head) } */
var MK_BENCH = { xa: 5.3, z0: -23.9, z1: -28.9, w: { '-1': 1.4, '1': 2.1 } };      /* the benches' aisle edges (x = -5.3 and 5.3), their ends, and how wide each is (the long guns need more) */
var MK_ROWS = { '-1': ['g17', 'revolver', 'dbl', 'mac10', 'deagle', 'uzi', 'mp5', 'vector'], '1': ['pump', 'ak47', 'm4', 'aug', 'aa12', 'awp', 'm249'] };      /* cheapest nearest the stairs */

function mkCanvas(w, h, draw, old) { var c = old ? old.image : document.createElement('canvas'); if (!old) { c.width = w; c.height = h; } draw(c.getContext('2d'), w, h); if (old) { old.needsUpdate = true; return old; } var t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t; }
/* Price tags are paper tags written by hand in marker (his pick, Dec 9: the printed cards looked machine-made). The hand is Caveat Brush, carried in the page
   itself (tag_font.js) so it is there with no network; until it has loaded, and if it can't, the page's own face stands in. */
function mkFont(px, w) { return px + 'px "Caveat Brush", "Urbanist", "Segoe UI", system-ui, sans-serif'; }
(function () {
  if (typeof TAG_FONT_B64 === 'undefined' || typeof FontFace === 'undefined' || !document.fonts) return;
  try {
    new FontFace('Caveat Brush', 'url(data:font/woff;base64,' + TAG_FONT_B64 + ')').load().then(function (f) {
      document.fonts.add(f); MKS.fontOk = true; if (MKS.tagTex) mkTagsRedraw(); if (MKS.pouch) MKS.pouch.shown = -1;
    }, function () { });
  } catch (e) { }
})();
/* a paper tag on the canvas: brown paper with its corners clipped at the hole's end, the hole punched through, and twine tied through it. sign: a scrap of dark card written in pale paint marker */
function mkPaper(g, x, y, W, H, sign, seed) {
  var m = 7, c = 24, hx = x + m + 19, hy = y + H / 2, i, r = (seed * 9301 + 49297) % 233280;
  function rnd() { r = (r * 9301 + 49297) % 233280; return r / 233280; }
  g.clearRect(x, y, W, H);
  g.strokeStyle = sign ? '#3d2c1c' : '#6d4c2c'; g.lineWidth = 3.5; g.lineCap = 'round';                    /* the twine: a loop through the hole, off the tag's end */
  g.beginPath(); g.moveTo(hx, hy); g.quadraticCurveTo(x + 2, hy - 10, x + 3, y + 8); g.stroke(); g.beginPath(); g.moveTo(hx, hy); g.quadraticCurveTo(x + 6, hy + 14, x + 2, y + H - 16); g.stroke();
  g.beginPath(); g.moveTo(x + m + c, y + m); g.lineTo(x + W - m, y + m); g.lineTo(x + W - m, y + H - m); g.lineTo(x + m + c, y + H - m); g.lineTo(x + m, y + H - m - c); g.lineTo(x + m, y + m + c); g.closePath();
  g.fillStyle = sign ? '#5b4430' : '#d8c49c'; g.fill();
  g.save(); g.clip();
  for (i = 0; i < 90; i++) { g.fillStyle = 'rgba(' + (rnd() < 0.5 ? '70,50,30' : '255,244,214') + ',' + (0.04 + rnd() * 0.07) + ')'; g.fillRect(x + rnd() * W, y + rnd() * H, 1 + rnd() * 5, 1); }      /* fibres in the paper */
  g.fillStyle = 'rgba(60,40,20,0.10)'; g.fillRect(x, y + H - m - 5, W, 5);
  g.restore();
  g.lineWidth = 1.5; g.strokeStyle = sign ? '#3f2e1e' : '#b39c72'; g.stroke();
  g.beginPath(); g.arc(hx, hy, 9.5, 0, 6.283); g.fillStyle = sign ? '#7a624a' : '#efe3c6'; g.fill(); g.lineWidth = 1; g.strokeStyle = sign ? '#3f2e1e' : '#a89068'; g.stroke();      /* the reinforcing ring */
  g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(hx, hy, 4.5, 0, 6.283); g.fill(); g.restore();
  g.strokeStyle = sign ? '#3d2c1c' : '#6d4c2c'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(hx - 3, hy - 2); g.lineTo(hx + 2, hy + 2); g.stroke();                                    /* the twine where it passes through */
}
function mkCarve(px) { return '700 ' + px + 'px Georgia, "Times New Roman", serif'; }
function mkCoinIcon(g, x, y, r) {                                 /* the ape coin, drawn plainly: a gold disc, a darker rim, an ape's head in relief */
  g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fillStyle = '#d9a63a'; g.fill(); g.lineWidth = Math.max(2, r * 0.15); g.strokeStyle = '#8a6218'; g.stroke();
  g.fillStyle = '#a8781f'; g.beginPath(); g.arc(x, y - r * 0.06, r * 0.4, 0, 6.283); g.fill();
  g.beginPath(); g.arc(x - r * 0.42, y - r * 0.14, r * 0.15, 0, 6.283); g.fill(); g.beginPath(); g.arc(x + r * 0.42, y - r * 0.14, r * 0.15, 0, 6.283); g.fill();
  g.fillStyle = '#d9a63a'; g.beginPath(); g.ellipse(x, y + r * 0.12, r * 0.24, r * 0.17, 0, 0, 6.283); g.fill();
}
function mkStone(g, w, h, n) { g.fillStyle = '#b6a07a'; g.fillRect(0, 0, w, h); for (var i = 0; i < n; i++) { g.fillStyle = 'rgba(' + (Math.random() < 0.5 ? '60,45,30' : '240,225,190') + ',' + (0.05 + Math.random() * 0.08) + ')'; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } }
function mkCut(g, txt, x, y) { g.fillStyle = 'rgba(255,240,210,0.55)'; g.fillText(txt, x + 1.5, y + 2); g.fillStyle = '#3a2a1a'; g.fillText(txt, x, y); }      /* carved: the dark cut, a light lower edge */

/* a ring-shaped band from (r0, y0) to (r1, y1) round (cx, cz), seg pieces from angle a0 to a1 (0 is +z, turning toward +x);
   face: 'up', 'down', 'out' (away from the middle) or 'in'; skip(x, z) leaves a piece out */
function mkBand(key, cx, cz, r0, y0, r1, y1, seg, face, a0, a1, skip) {
  a0 = a0 || 0; a1 = a1 === undefined ? Math.PI * 2 : a1;
  for (var i = 0; i < seg; i++) {
    var t0 = a0 + (a1 - a0) * i / seg, t1 = a0 + (a1 - a0) * (i + 1) / seg, tm = (t0 + t1) / 2, rm = (r0 + r1) / 2;
    var P = [V(cx + Math.sin(t0) * r0, y0, cz + Math.cos(t0) * r0), V(cx + Math.sin(t1) * r0, y0, cz + Math.cos(t1) * r0), V(cx + Math.sin(t1) * r1, y1, cz + Math.cos(t1) * r1), V(cx + Math.sin(t0) * r1, y1, cz + Math.cos(t0) * r1)];
    var mx = cx + Math.sin(tm) * rm, mz = cz + Math.cos(tm) * rm;
    if (skip && skip(mx, mz)) continue;
    var dir = face === 'up' ? V(0, 1, 0) : face === 'down' ? V(0, -1, 0) : V(Math.sin(tm), 0, Math.cos(tm)).multiplyScalar(face === 'out' ? 1 : -1);
    var away = V(mx, (y0 + y1) / 2, mz).addScaledVector(dir, -0.5), uv;
    if (face === 'up' || face === 'down') uv = P.map(function (p) { return [p.x, p.z]; });
    else { var R = Math.max(r0, r1), L0 = t0 * R, L1 = t1 * R; uv = [[L0, y0], [L1, y0], [L1, y1], [L0, y1]]; }
    faceUV(key, P, uv, away);
  }
}
/* ---- the great scale: a pedestal, a post, a beam, two pans on long chains hanging at an ape's chest. SHP.scale says where, how big (s) and how high the pans' rims are ---- */
function mkScale() {
  var C = SHP.scale, s = C.s || 1, x = C.x, y = C.y, z = C.z;
  cyl(C.key || 'mkBlock', V(x, y, z), 0.9 * s, 0.45 * s, 12); mkBand(C.key || 'mkBlock', x, z, 0, y + 0.45 * s, 0.9 * s, y + 0.45 * s, 12, 'up');
  var brass = new THREE.MeshStandardMaterial({ color: 0xc89a3c, metalness: 0.75, roughness: 0.32, emissive: 0x3a2408 }), g = new THREE.Group(); g.position.set(x, y + 0.45 * s, z); g.scale.setScalar(s); g.rotation.y = C.yaw || 0; EX.world.add(g);
  var post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 2.6, 10), brass); post.position.y = 1.3; g.add(post);
  var knob = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), brass); knob.position.y = 2.66; g.add(knob);
  var beam = new THREE.Group(); beam.position.y = 2.55; g.add(beam);
  var bar = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.1, 0.1), brass); beam.add(bar);
  var panY = C.pan / s - 0.05 - 0.45 - 2.55, down = V(0, -1, 0);
  var pans = [-1, 1].map(function (sd) {
    var hang = new THREE.Group(); hang.position.x = sd * 1.9; beam.add(hang);
    for (var c = 0; c < 3; c++) {
      var a = c / 3 * Math.PI * 2 + 0.5, end = V(Math.sin(a) * 0.72, panY + 0.05, Math.cos(a) * 0.72), ch = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, end.length(), 4), brass);
      ch.position.copy(end).multiplyScalar(0.5); ch.quaternion.setFromUnitVectors(down, end.clone().normalize()); hang.add(ch);
    }
    var pan = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.62, 0.1, 24), brass); pan.position.y = panY; hang.add(pan);
    return hang;
  });
  MK.scale = { g: g, beam: beam, pans: pans, tilt: 0, panY: panY, s: s };
}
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
  var lev = new THREE.Group(); lev.position.set(SHP.lever.x, SHP.y + 0.2, SHP.lever.z); lev.rotation.order = 'YXZ'; lev.rotation.y = SHP.lever.yaw || 0; EX.world.add(lev);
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
  var lt = mkCanvas(256, 72, function () { }), lab = new THREE.Sprite(new THREE.SpriteMaterial({ map: lt, transparent: true, depthWrite: false })); lab.scale.set(0.17, 0.048, 1); lab.position.y = 0.115; lab.renderOrder = 12; g.add(lab);
  g.visible = false; EX.world.add(g); MKS.pouch = { g: g, lt: lt, shown: -1 }; MKS.pouchN = IH_S.coins;
}
function mkPouchDraw(n) {
  mkCanvas(256, 72, function (g, w, h) {
    var txt = ihFmt(n); g.font = mkFont(46); var tw = Math.min(w - 96, g.measureText(txt).width), W = Math.round(tw + 92);
    g.clearRect(0, 0, w, h); mkPaper(g, (w - W) / 2, 0, W, h, false, 5);                                      /* (Dec 9: a paper tag tied to the pouch, the count in marker; it was a dark rounded box) */
    mkCoinIcon(g, (w - W) / 2 + 56, 36, 15); g.fillStyle = '#26221e'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(txt, (w - W) / 2 + 76, 39, w - 96);
  }, MKS.pouch.lt);
}

/* ---- price cards: one picture with every card on it, one mesh of little cards leaning back on the bench ---- */
var MK_TAGS = [], MK_TW = 256, MK_TH = 128, MK_TC = 8, MK_TR = 12;
function mkTag(t) { MK_TAGS.push(t); return t; }
function mkTagsBuild() {
  MKS.tagTex = mkCanvas(MK_TW * MK_TC, MK_TH * MK_TR, mkTagsDraw); MKS.tagMeshes = {};
  var by = {};
  MK_TAGS.forEach(function (t, i) {
    var k = t.shelf == null ? 'all' : t.shelf, G = by[k] || (by[k] = { pos: [], uv: [], idx: [], n: 0 });
    var c = i % MK_TC, r = Math.floor(i / MK_TC), u0 = c / MK_TC, u1 = (c + 1) / MK_TC, v1 = 1 - r / MK_TR, v0 = 1 - (r + 1) / MK_TR;
    var jig = t.sign ? 0 : (((i * 37) % 11) - 5) / 5 * 0.09, w = t.w || 0.26, hh = w / 2, lean = 0.5, ca = Math.cos(t.yaw + jig), sa = Math.sin(t.yaw + jig);      /* (each tag set down a little askew, as a hand would) */
    function P(a, b) { var oy = b * Math.cos(lean), oz = -b * Math.sin(lean); return [t.x + a * ca + oz * sa, t.y + oy, t.z - a * sa + oz * ca]; }
    [P(-w / 2, 0), P(w / 2, 0), P(w / 2, hh), P(-w / 2, hh)].forEach(function (p) { G.pos.push(p[0], p[1], p[2]); });
    G.uv.push(u0, v0, u1, v0, u1, v1, u0, v1); G.idx.push(G.n, G.n + 1, G.n + 2, G.n, G.n + 2, G.n + 3); G.n += 4;
    {                                                             /* and its back, written the same: the stalls by the entrance are seen from behind as you walk in */
      [P(-w / 2, 0), P(w / 2, 0), P(w / 2, hh), P(-w / 2, hh)].forEach(function (p) { G.pos.push(p[0], p[1], p[2]); });
      G.uv.push(u1, v0, u0, v0, u0, v1, u1, v1); G.idx.push(G.n, G.n + 2, G.n + 1, G.n, G.n + 3, G.n + 2); G.n += 4;
    }
  });
  var mat = new THREE.MeshBasicMaterial({ map: MKS.tagTex, side: THREE.FrontSide, alphaTest: 0.5 });
  Object.keys(by).forEach(function (k) {
    var G = by[k], geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(G.pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(G.uv, 2)); geo.setIndex(G.idx);
    var m = new THREE.Mesh(geo, mat); m.frustumCulled = false; EX.world.add(m); MKS.tagMeshes[k] = m;
  });
  IH_WATCH.push(function () { if (MKS.tagLevel !== IH_S.level) mkTagsRedraw(); });
}
function mkTagsRedraw() { mkCanvas(0, 0, mkTagsDraw, MKS.tagTex); }
function mkTagsDraw(g) {
  MKS.tagLevel = IH_S.level; g.clearRect(0, 0, MK_TW * MK_TC, MK_TH * MK_TR);
  MK_TAGS.forEach(function (t, i) {
    var x = (i % MK_TC) * MK_TW, y = Math.floor(i / MK_TC) * MK_TH, W = MK_TW, H = MK_TH, locked = t.level > IH_S.level, x0 = x + 50;
    mkPaper(g, x, y, W, H, !!t.sign, i + 1);
    g.save(); g.translate(x + W / 2, y + H / 2); g.rotate((((i * 53) % 9) - 4) * 0.004); g.translate(-(x + W / 2), -(y + H / 2));      /* written a touch off the level */
    g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    if (t.sign) {
      g.fillStyle = '#f4ead4'; g.font = mkFont(36); g.fillText(typeof t.l1 === 'function' ? t.l1() : t.l1, x0, y + 56, W - 64);
      g.font = mkFont(23); g.fillStyle = '#dccba6'; g.fillText(typeof t.l3 === 'function' ? t.l3() : (t.l3 || ''), x0, y + 92, W - 64);
    } else {
      g.fillStyle = '#2b2622'; g.font = mkFont(31); g.fillText(t.l1, x0, y + 40, W - 62);
      mkCoinIcon(g, x0 + 15, y + 68, 14); g.font = mkFont(48); g.fillStyle = '#1f1b18'; g.fillText(ihFmt(t.price), x0 + 36, y + 86, W - 100);
      g.font = mkFont(22); g.fillStyle = '#4c4138';
      if (t.l3) { g.fillText(t.l3, x0, y + 113, locked ? 108 : W - 62); if (t.p3 != null && !locked) { var tw = Math.min(g.measureText(t.l3).width, W - 62); mkCoinIcon(g, x0 + tw + 15, y + 106, 8); g.fillText(ihFmt(t.p3), x0 + tw + 27, y + 113); } }
      if (locked) { g.font = mkFont(25); g.fillStyle = '#a3261c'; g.textAlign = 'right'; var lv = 'Level ' + t.level; g.fillText(lv, x + W - 14, y + 113); var lw = g.measureText(lv).width; g.strokeStyle = '#a3261c'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + W - 14 - lw, y + 118); g.lineTo(x + W - 12, y + 116); g.stroke(); }
    }
    g.restore();
  });
}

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
    MK_TABS.forEach(function (T) {                              /* (Dec 9: separate tables for the new goods, his pick: two corner stalls inside the entrance. Each bench's bell is a step away, so they have none of their own) */
      box('mkTable', V(T.x, MK_TOP + MK_CTR - 0.03, T.z), MK_TABL, 0.06, MK_TABD, T.f); box('mkBlock', V(T.x, MK_TOP + (MK_CTR - 0.06) / 2, T.z), MK_TABL - 0.22, MK_CTR - 0.06, MK_TABD - 0.2, T.f);
    });
    box('mkBlock', V(MK_LEVER.x, MK_TOP + 0.1, MK_LEVER.z), 0.26, 0.2, 0.26, 0);
  });
  mkTag({ sign: true, l1: 'The scale', l3: 'Left pan, then the lever', x: MK_LEVER.x + 0.42, y: MK_TOP, z: MK_LEVER.z + 0.05, yaw: 0 });
}
/* the four small tables: where each stands, and which way its goods face (f: 0 faces +z, the stairs). On one: a runs along it (to your right as you face it), b comes toward you */
/* (Two corner stalls just inside the entrance, one each side: two tables set in a V that opens into the hall, so you stand in the V with a table at each hand. The first try put two of them in the back corners, which shut off the far end of each gun bench, and two hard against the benches' bells.) */
var MK_TABS = [{ key: 'head', x: -4.45, z: -22.6, f: 3 * Math.PI / 4 }, { key: 'knives', x: 4.45, z: -22.6, f: -3 * Math.PI / 4 }, { key: 'parts', x: -2.45, z: -22.6, f: -3 * Math.PI / 4 }, { key: 'supplies', x: 2.45, z: -22.6, f: 3 * Math.PI / 4 }], MK_TABL = 1.7, MK_TABD = 0.8;
function mkTabAt(T, a, b) { var c = Math.cos(T.f), s = Math.sin(T.f); return [T.x + a * c + b * s, T.z - a * s + b * c]; }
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
      var ge = mkEntry({ kind: 'gun', key: 'gun:' + id, name: def.name, price: IH.guns[id][0], level: IH.guns[id][1], spot: spot, px: xa, pz: z, ix: s, iz: 0, y: top, def: def });
      ge.spawn = function () { pgMakeGun(def, 0, 0, 0, { crate: spot, ry: 0 }); };
      var me = mkEntry({ kind: 'mag', key: 'mag:' + id, name: (a === 'shell' ? 'four shells for the ' : id === 'revolver' ? 'a speedloader for the ' : 'a magazine for the ') + def.name, price: IH.ammo[a][0], level: IH.ammo[a][1], spot: mkSpot(xa, top, z), px: xa, pz: z, ix: s, iz: 0, y: top, def: def });
      mkTag({ l1: def.name, price: ge.price, level: ge.level, l3: a === 'shell' ? '4 shells' : id === 'revolver' ? 'speedloader' : 'magazine', p3: me.price, x: xa + s * 0.085, y: top, z: z - s * 0.11, yaw: -s * Math.PI / 2 });
    });
  });
  /* on the counter, left to right: four vests (Mk I to IV) and the two bags; its bell stands at x 2.55 */
  var top = MK_TOP + MK_CTR, zc = -27.98, cards = -27.56;
  MK_VESTS.forEach(function (m, i) {
    var x = -2.7 + i * 0.86, e = mkEntry({ kind: 'item', key: 'armor:' + (i + 1), name: m[2], price: IH.armor[i][0], level: IH.armor[i][1] });
    e.spawn = function () { var o = vestThing(i, VEST.ITEM); o.position.set(x, top + 0.002, zc); EX.world.add(o); var it = crItemMake('armor', i, o, null); mkItemIn(e, it); };
    mkTag({ l1: m[2], price: e.price, level: e.level, x: x, y: top, z: cards, yaw: 0 });
  });
  [['small', 0.44, 0xb88f5a, 'Small bag', 'holds 6'], ['big', 0.62, 0x6c7850, 'Big bag', 'holds 12']].forEach(function (b, i) {
    var x = 0.92 + i * 0.84, e = mkEntry({ kind: 'item', key: 'bag:' + b[0], name: b[3], price: IH.bags[b[0]][0], level: IH.bags[b[0]][1] });
    e.spawn = function () { var o = mkPackThing('pack', b[1], b[2]); o.position.set(x, top + 0.002, zc); EX.world.add(o); var it = crItemMake('bag', b[0], o, null); mkItemIn(e, it); };
    mkTag({ l1: b[3], price: e.price, level: e.level, l3: b[4], x: x, y: top, z: cards, yaw: 0 });
  });
  /* the four small tables (Dec 9). Each piece's tag stands just in front of it, tied to it */
  var T, MK4 = ['I', 'II', 'III', 'IV'];
  function gearOn(T, a, b, kind, id, name, price, level, note, tagB, tw) {
    var p = mkTabAt(T, a, b), q = mkTabAt(T, a, tagB), key = kind + ':' + (kind === 'helmet' || kind === 'shield' ? id + 1 : id), e = mkEntry({ kind: 'item', key: key, name: name, price: price, level: level });
    e.spawn = function () { var it = gearItem(kind, id, p[0], top, p[1], T.f); if (it) mkItemIn(e, it); };
    if (tagB != null) mkTag({ l1: name, price: price, level: level, l3: note, x: q[0], y: top, z: q[1], yaw: T.f, w: tw || 0.2 });
  }
  T = MK_TABS[0];                                              /* head armor: each Mark's helmet at the back, its face shield in front and half a step to the side, and one tag for the pair (your eyes are barely above the table: a tag standing behind a face shield could not be read) */
  [0, 1, 2, 3].forEach(function (i) {
    var a = -0.62 + i * 0.41, q = mkTabAt(T, a, 0.31);
    gearOn(T, a - 0.07, -0.22, 'helmet', i, 'Helmet Mk ' + MK4[i], IH.armor[i][0], IH.armor[i][1], null, null);
    gearOn(T, a + 0.07, 0.05, 'shield', i, 'Shield Mk ' + MK4[i], IH.armor[i][0], IH.armor[i][1], null, null);
    mkTag({ l1: 'Helmet Mk ' + MK4[i], price: IH.armor[i][0], level: IH.armor[i][1], l3: 'face shield', p3: IH.armor[i][0], x: q[0], y: top, z: q[1], yaw: T.f, w: 0.24 });
  });
  T = MK_TABS[1];                                              /* knives, cheapest to dearest, their grips toward you */
  ['kitchen', 'hunting', 'karambit', 'butterfly', 'kukri', 'gold'].forEach(function (id, i) {
    gearOn(T, -0.69 + i * 0.275, 0.08, 'knife', id, GEAR_KNIFE[id].name, IH.knives[id], ihLevelFor(IH.knives[id]), id === 'kukri' ? 'long reach, hits hard' : id === 'karambit' || id === 'gold' ? 'quick' : id === 'butterfly' ? 'flicks open' : null, 0.32, 0.2);
  });
  T = MK_TABS[2];                                              /* attachments: two rows of four */
  [['sight', 'on top of a gun'], ['scope2', 'on top of a gun'], ['scope4', 'on top of a gun'], ['supp', 'on the muzzle'], ['grip', 'under a long gun'], ['laser', 'on the side'], ['light', 'on the side'], ['bigmag', 'half as many again']].forEach(function (q, i) {
    var row = i < 4 ? 0 : 1, a = -0.6 + (i % 4) * 0.4;
    gearOn(T, a, row ? 0.13 : -0.26, 'att', q[0], GEAR_ATT[q[0]].name, IH.attach[q[0]], ihLevelFor(IH.attach[q[0]]), q[1], row ? 0.33 : -0.07, 0.2);
  });
  T = MK_TABS[3];                                              /* supplies: food, the medkit, the ammo rig */
  [['fruit', 'Mango'], ['bar', 'Ration bar'], ['beans', 'Can of beans']].forEach(function (q, i) { gearOn(T, -0.66 + i * 0.3, -0.05, 'food', q[0], q[1], IH.food[0], IH.food[1], 'gives back 25 health', 0.2, 0.2); });
  var mp = mkTabAt(T, 0.3, -0.05), mq = mkTabAt(T, 0.3, 0.2), ms = mkSpot(mp[0], top, mp[1]), em = mkEntry({ kind: 'item', key: 'medkit', name: 'Medkit', price: IH.medkit[0], level: IH.medkit[1] });
  em.spawn = function () { var it = crMedkit(ms, 0, 0); it.obj.rotation.y = T.f + 0.2; mkItemIn(em, it); };
  mkTag({ l1: 'Medkit', price: em.price, level: em.level, l3: 'heals you to full', x: mq[0], y: top, z: mq[1], yaw: T.f, w: 0.2 });
  var rp = mkTabAt(T, 0.64, -0.05), rq = mkTabAt(T, 0.64, 0.24), er = mkEntry({ kind: 'item', key: 'rig', name: 'Ammo rig', price: IH.rig[0], level: IH.rig[1] });
  er.spawn = function () { var o = rigThing(VEST.ITEM); o.position.set(rp[0], top + 0.002, rp[1]); o.rotation.y = T.f; EX.world.add(o); mkItemIn(er, crItemMake('rig', 0, o, null)); };
  mkTag({ l1: 'Ammo rig', price: er.price, level: er.level, l3: 'holds 4 magazines', x: rq[0], y: top, z: rq[1], yaw: T.f, w: 0.2 });
}
function mkItemIn(e, it) { it.inCrate = null; it.shop = e.key; it.state = 'rest'; e.th = it; e.home = it.obj.position.clone(); e.homeQ = it.obj.quaternion.clone(); }
function mkGunHome(e, g) {                                       /* a display gun on its bench: grip toward the aisle, no magazine in it */
  g.ammo = 0; g.magIn = false; g.magMeshes.forEach(function (q) { q.visible = false; }); pgAmmo(g);
  g.obj.quaternion.setFromAxisAngle(PG_Y, Math.atan2(-e.ix, -e.iz)).multiply(PG_FLAT);                              /* barrel into the bench */
  var len = g.box.max.z - g.box.min.z, d = (e.go || 0.44) + len / 2; mkV1.copy(g.mid).applyQuaternion(g.obj.quaternion);
  g.obj.position.set(e.px + e.ix * d - mkV1.x, e.y + g.thick / 2 + 0.004, e.pz + e.iz * d - mkV1.z);
  g.state = 'rest'; g.vel.set(0, 0, 0); g.w.set(0, 0, 0); g.inCrate = e.spot; g.placed = true; g.home.copy(g.obj.position); g.homeQ.copy(g.obj.quaternion);
  mkCullable(g, true);
}
function mkCullable(g, on) { g.obj.traverse(function (o) { if (o.isMesh) o.frustumCulled = on; }); }      /* lying on its bench a gun needn't be drawn when you're looking the other way; in your hand it always is */
function mkMagHome(e, m) {                                       /* its magazine beside it, by the aisle, lying along the bench's width */
  var o = m.obj, best = 0, bx = -1, i;
  if (o.parent !== EX.world) { EX.world.add(o); o.scale.setScalar(1); }
  for (i = 0; i < 2; i++) { o.quaternion.setFromAxisAngle(PG_Y, i * Math.PI / 2).multiply(PG_FLAT); o.position.set(0, 0, 0); o.updateMatrixWorld(true); mkB.setFromObject(o); var ext = Math.abs(e.ix) * (mkB.max.x - mkB.min.x) + Math.abs(e.iz) * (mkB.max.z - mkB.min.z); if (ext > bx) { bx = ext; best = i; } }
  o.quaternion.setFromAxisAngle(PG_Y, best * Math.PI / 2).multiply(PG_FLAT); o.updateMatrixWorld(true); mkB.setFromObject(o);
  var mo = e.mo || 0.3, mr = e.mr != null ? e.mr : 0.17;
  o.position.set(e.px + e.ix * mo - e.iz * mr - (mkB.min.x + mkB.max.x) / 2, e.y + 0.003 - mkB.min.y, e.pz + e.iz * mo + e.ix * mr - (mkB.min.z + mkB.max.z) / 2);
  m.hand = null; m.slot = null; m.rest = true; m.sleep = 0; m.vel.set(0, 0, 0); m.w.set(0, 0, 0); m.inCrate = e.spot; m.life = 25;
}
/* no shooting in the bazaar */
function pgShoot(g) { if (typeof MKT !== 'undefined' && MKT.pricing) { g.cool = 0.3; return; }      /* (at your own stall the trigger sets a price) */
  g.cool = 0.4; pgBeep(900, 0.03, 0.2, 'square'); if (g.hand) buzz(g.hand, 0.2); pgSay('noshoot', 'No shooting in the bazaar', 'It\'s a market. Sell it on the scale, or keep it.'); }

/* ---- where falling things land: a pan of the scale, a crate (the crate code adds those), or the first solid surface below ---- */
function pgFloor(x, z, y) {
  for (var i = 0; i < MKS.pans.length; i++) { var p = MKS.pans[i]; if ((x - p.x) * (x - p.x) + (z - p.z) * (z - p.z) < 0.6 * MK.scale.s * MK.scale.s && y > p.y - 0.12) return p.y; }
  if (typeof XRG !== 'undefined' && XRG.col) { mkV3.set(x, y + 0.05, z); var t = mkRay(mkV3, MKR.d, 40); return t >= 40 ? -100 : y + 0.05 - t; }
  return SHP.floor(x, z, y);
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
  CR.lost = SHP.lost;
  PG.hint.start = 1; PG.hint.take = 1; PG.reloads = 9;                                       /* the firing range's own hints don't belong here */
  mkShopFurniture(); mkScaleParts(); mkGoods(); if (typeof mkTradeTags === 'function') mkTradeTags(); mkPouch(); mkTagsBuild();
  if (typeof XRG !== 'undefined') XRG.col = null;                                           /* walls again, with the benches and the crate, when the headset comes on */
}

/* ---- every frame ---- */
function mkInPan(p, P) { var dx = p.x - P.x, dz = p.z - P.z, s = MK.scale.s; return dx * dx + dz * dz < 0.64 * s * s && p.y > P.y - 0.05 && p.y < P.y + 0.6; }
function mkShopStep(dt) {
  if (!MK.scale || !MKS.lever) return;
  var live = typeof XRG !== 'undefined' && XRG.on, t = live ? XRG.time : MK.t, k = typeof XRG !== 'undefined' ? XRG.k : 1.3, near = true;
  if (live) { toWorld(XRG.headLocal, mkV2); MKS.head = MKS.head || V(0, 0, 0); MKS.head.copy(mkV2); } else mkV2.copy(camera.position);
  near = SHP.near(mkV2);
  if (CR.ready) {
    if (!MKS.hidT) { MKS.hidT = true; PG.guns.forEach(function (g) { if (!g.fromCrate) g.obj.visible = false; }); }      /* the patterns are never drawn */
    MKS.shop.forEach(function (e) { mkEntryStep(e, t, live, near); });
    if (!live && !MKS.demoDone && MKS.pans.length) { MKS.demoDone = true; mkDemo(); }                                                    /* on a phone: something in the pan, so you can see the scale read it */
    if (live && MKS.demo.length) { MKS.demo.forEach(crKill); MKS.demo = []; }
  }
  if (MKS.tagMeshes) Object.keys(MKS.tagMeshes).forEach(function (k) { MKS.tagMeshes[k].visible = near && (k === 'all' || +k === MKS.shelf); });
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
    if (SHP.hints) SHP.hints(MKS.head);
  }
}
function mkDemo() {
  var P = MKS.pans[0]; if (!P) return; var c = mkSpot(P.x, P.y, P.z);
  [['jade', -0.2, 0.1], ['stone', 0.16, -0.12]].forEach(function (d) { var it = crIdol(c, d[0], d[1], d[2]); it.inCrate = null; MKS.demo.push(it); });
}
/* one piece of the shop's stock: make it if it's missing, send it home if it's left lying about, keep it on the platform until it's paid for */
function mkEntryStep(e, t, live, near) {
  var th = e.th;
  if (e.shelf != null && e.shelf !== MKS.shelf && (!th || !e.away)) {      /* a shop that shows one shelf at a time: the other shelves' stock is put away (and can't be taken) */
    if (th && !th.parked) { th.parked = true; th.obj.visible = false; th.inCrate = MKS.shut; }
    return;
  }
  if (th && th.parked) { th.parked = false; th.inCrate = th.item ? null : e.spot; }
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
    if (!SHP.inside(p)) { mkBack(e, th); pgSay('unpaid', 'That isn\'t paid for', 'Hold it and ring a bell before you walk off with it.'); return; }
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
      else { var ly = SHP.lever.yaw || 0; L.a = Math.max(-0.25, Math.min(1.4, Math.atan2((h.cur.x - mkV2.x) * Math.sin(ly) + (h.cur.z - mkV2.z) * Math.cos(ly), h.cur.y - mkV2.y))); }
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
  th.shop = null; th.owned = id; MKS.out[id] = th; e.th = null; e.away = false; e.dropAt = 0; e.wait = false;
  if (th.def) { th.ammo = th.def.cap; th.magIn = true; th.magMeshes.forEach(function (q) { q.visible = true; }); pgAmmo(th); }      /* a bought gun comes loaded */
  else if (!th.item && th.gun.magKind === 'shell') for (var i = 0; i < 3; i++) {                                                       /* shells come four to a handful: the other three, on the bench */
    var s = pgMakeMag(th.gun, 1); s.owned = id; s.obj.quaternion.copy(PG_FLAT); s.obj.position.set(e.px + e.ix * (0.22 + i * 0.04) - e.iz * 0.26, e.y + 0.02, e.pz + e.iz * (0.22 + i * 0.04) + e.ix * 0.26); s.rest = false; s.life = 60;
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
    if (th.owned) { IH_S.stash = IH_S.stash.filter(function (s) { return s.id !== th.owned; }); delete MKS.out[th.owned]; }
    if (th.def || th.item) crKill(th); else pgKillMag(th);
  });
  IH_S.coins += total; ihSave(); MKS.flying += total;
  toast('Sold for ' + ihFmt(total), 2.8, 'You have ' + ihFmt(IH_S.coins) + ' coins.');
  MK.scale.g.localToWorld(mkV1.set(0, -0.15, 1.0));
  var n = Math.min(34, 8 + Math.round(Math.log(Math.max(total, 10)) / Math.LN10 * 4)), each = total / n;
  for (var i = 0; i < n; i++) {
    var c = mkCoin(mkV1.x + (Math.random() - 0.5) * 0.12, mkV1.y, mkV1.z), a = (Math.random() - 0.5) * 1.6 + (SHP.scale.yaw || 0), sp = 0.6 + Math.random() * 1.3;
    c.v.set(Math.sin(a) * (sp + 0.3), 1.6 + Math.random() * 1.6, Math.cos(a) * (sp + 0.3)); c.delay = i * 0.03; c.home = 0.9 + Math.random() * 0.5 + i * 0.03; c.worth = each; c.to = null;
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

/* ---- the gun code's step runs first, then this page's own (the bazaar's water and torches, the camp's ziplines), then the shop's ---- */
var mkPg0 = pgStep;
pgStep = function (dt) { mkPg0(dt); mkStep(dt || 0.016); mkShopStep(dt || 0.016); if (typeof mkTradeStep === 'function') mkTradeStep(dt || 0.016); };
if (typeof MK_SPOTS !== 'undefined') {                             /* the bazaar's shop: up on the temple platform */
  SHP = { y: MK_TOP, scale: { x: 0, y: MK_TOP, z: -24.9, s: 1, pan: MK_PAN, yaw: 0 }, lever: { x: MK_LEVER.x, z: MK_LEVER.z, yaw: 0 }, 
    near: function (p) { return p.y > MK_TOP - 1.0 && Math.hypot(p.x, p.z + 26.5) < 17; },      /* from the courtyard the benches' tops are out of sight anyway: nothing on them is drawn */
    inside: function (p) { return !(p.z > -21.6 || Math.abs(p.x) > 9.6 || p.y < MK_TOP - 0.6); },
    floor: function (x, z, y) { if (Math.abs(x) < 9.2 && z < -21.8 && z > -31) return MK_TOP; var r = Math.hypot(x, z); return r < MK_R0 ? MK_F : r < MK_R1 ? MK_F + Math.min(5, Math.ceil((r - MK_R0) / 0.4)) * MK_STEP : 0; },
    lost: function (p) { return p.y < MK_F - 4 || Math.abs(p.x) > 70 || Math.abs(p.z) > 80; },
    hints: function (H) {
      if (!PG.hint.mkScale && Math.hypot(H.x + 1.2, H.z + 23.6) < 3.2 && H.y > MK_TOP - 0.3) pgHint('mkScale', 'The great scale', 'Set what you found in the left pan, then pull the lever.');
      else if (!PG.hint.mkShop && H.y > MK_TOP - 0.3 && ((Math.abs(H.x) > 3.6 && Math.abs(H.x) < 5.6 && H.z < -23.6) || H.z < -26.4)) pgHint('mkShop', 'The shop', 'Hold what you want and ring a bell to buy it.');
    } };
  MK_SPOTS.scale = { pos: V(-0.95, MK_TOP + 0.95, -22.2), at: V(-0.6, MK_TOP + 0.7, -24.9) };
  MK_SPOTS.guns = { pos: V(-4.0, MK_TOP + 0.95, -24.3), at: V(-6.0, MK_TOP + 0.3, -26.3) };
  MK_SPOTS.rifles = { pos: V(4.0, MK_TOP + 1.0, -24.2), at: V(6.3, MK_TOP + 0.3, -26.5) };
  MK_SPOTS.counter = { pos: V(-0.5, MK_TOP + 0.8, -26.2), at: V(-0.6, MK_TOP + 0.42, -28.0) };
  MK_TABS.forEach(function (T) { var p = mkTabAt(T, 0, 1.25), a = mkTabAt(T, 0, 0); MK_SPOTS['t_' + T.key] = { pos: V(p[0], MK_TOP + 0.95, p[1]), at: V(a[0], MK_TOP + 0.42, a[1]) }; });
}
if (window.__manual || window.__xrtest) { window.__ext = { EX: EX, renderer: renderer, scene: scene, mk: typeof MK !== 'undefined' ? MK : null, mks: MKS, ih: function () { return IH_S; }, sell: mkSell, ring: mkRing, worth: ihWorth, loose: mkLoose, make: shMake, own: shOwn, leave: shLeave, floor: function (x, z, y) { return pgFloor(x, z, y); } }; window.__pg = PG; window.__cr = CR; }
