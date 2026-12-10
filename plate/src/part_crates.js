/* ================= crates with real loot (Dec 6, 2026) =================
   His picks: you open a crate by grabbing the front edge of its lid and lifting; once it's up it stays up, so you can tell from across a room that a
   crate's been looted. A gun comes loaded, with a spare magazine (or shells) beside it. About 1 crate in 6 is empty.
   From the loot plan: small crates hold pistols and SMGs, magazines, medkits; big crates a rifle, shotgun, sniper or LMG plus a magazine or a medkit;
   any crate holds an idol 1 time in 15 (wood 70, stone 25, jade 4, gold 1 in 100). Everything lies in the crate as the real thing you pick up.
   On the base plate: four crates behind where you start, and a button that closes them all and fills them again.
   Also here: the raid's four magazine slots across your chest (they replace the plate's endless pouch, his pick). */
var CR = { list: [], items: [], gen: 0, cool: 0, magBox: {}, idolGeo: null, ready: false, vr: false };
var CR_SIZE = { small: { L: 1.0, H: 0.4, W: 0.5 }, big: { L: 1.7, H: 0.52, W: 0.66 }, vault: { L: 1.95, H: 0.5, W: 0.9 } }, CR_T = 0.03, CR_FL = 0.05;      /* (vault: the special crate on the vault's plinth, in its own black and gold: any gun, with every attachment that fits it) */      /* a big one fits the AWP, a small one the MP5 */
var CR_SMALL = [['g17', 30], ['revolver', 18], ['deagle', 10], ['uzi', 16], ['mac10', 16], ['mp5', 12], ['vector', 8]];
var CR_BIG = [['ak47', 22], ['m4', 22], ['aug', 14], ['pump', 18], ['dbl', 14], ['aa12', 6], ['awp', 4], ['m249', 4]];
var CR_VAULT = [['ak47', 20], ['m4', 20], ['aug', 14], ['aa12', 14], ['awp', 12], ['m249', 12], ['vector', 8]];      /* the vault is the deepest room on the map: its crate is worth the walk */
var CR_IDOL = [['wood', 70], ['stone', 25], ['jade', 4], ['gold', 1]];
var crV1 = new THREE.Vector3(), crV2 = new THREE.Vector3(), crQ = new THREE.Quaternion();
function crPick(list) { var t = 0, i, r; list.forEach(function (e) { t += e[1]; }); r = Math.random() * t; for (i = 0; i < list.length; i++) { r -= list[i][1]; if (r <= 0) return list[i][0]; } return list[0][0]; }
function crDef(id) { return PLATE_GUNS.find(function (g) { return g.id === id; }); }
function crTable(id) { return PG.guns.find(function (g) { return g.def.id === id && !g.fromCrate; }); }
function crW(c, u, y, v, out) { return (out || new THREE.Vector3()).set(c.x + u * c.ca + v * c.sa, y + c.y0, c.z - u * c.sa + v * c.ca); }      /* crate (along, up, across) to the world */
function crL(c, x, z) { var dx = x - c.x, dz = z - c.z; return [dx * c.ca - dz * c.sa, dx * c.sa + dz * c.ca]; }
function crOpen(c) { return c.a > 0.5; }

/* ---- the crate: an open-topped body that stays put (you can stand on its rim, reach inside), and a lid on a hinge along its back edge ---- */
function crBuild(x, z, ry, size, peek, y0) {                 /* y0: the floor it stands on (a map with more than one level) */
  var S = CR_SIZE[size], L = S.L, W = S.W, Hb = S.H * 0.7, Hl = S.H * 0.3, t = CR_T, fl = Math.max(CR_FL, Hb * 0.55);      /* the loot sits on packing near the rim: you reach in, you don't climb in (Dec 6 playtest) */
  var c = { x: x, z: z, y0: y0 || 0, ry: ry, ca: Math.cos(ry), sa: Math.sin(ry), size: size, L: L, W: W, Hb: Hb, Hl: Hl, floor: fl, open: false, a: 0, va: 0, hand: null, things: [], peek: !!peek, gen: 0, rollAt: 0, special: size === 'vault' }, sk = size === 'vault' ? 'xVCrate' : 'xCrate';
  function P(u, y, v) { return crW(c, u, y, v); }
  shadowF(x, z, L + 0.5, W + 0.5, ry, c.y0);
  texBox(sk + 'F', sk + 'E', null, x, c.y0, z, L, Hb, W, ry, 0, 0.7);
  var l = L / 2 - t, w = W / 2 - t, ol = L / 2, ow = W / 2;
  quad('xCrateIn', P(-l, fl, -w), P(l, fl, -w), P(l, fl, w), P(-l, fl, w), P(0, fl - 1, 0));                                  /* the floor inside */
  quad('xCrateIn', P(-l, fl, w), P(l, fl, w), P(l, Hb, w), P(-l, Hb, w), P(0, Hb / 2, w + 1));                                /* the four walls, inside */
  quad('xCrateIn', P(-l, fl, -w), P(l, fl, -w), P(l, Hb, -w), P(-l, Hb, -w), P(0, Hb / 2, -w - 1));
  quad('xCrateIn', P(l, fl, -w), P(l, fl, w), P(l, Hb, w), P(l, Hb, -w), P(l + 1, Hb / 2, 0));
  quad('xCrateIn', P(-l, fl, -w), P(-l, fl, w), P(-l, Hb, w), P(-l, Hb, -w), P(-l - 1, Hb / 2, 0));
  quad('xCrateRim', P(-ol, Hb, w), P(ol, Hb, w), P(ol, Hb, ow), P(-ol, Hb, ow), P(0, Hb - 1, 0));                              /* the rim along the top of the walls */
  quad('xCrateRim', P(-ol, Hb, -ow), P(ol, Hb, -ow), P(ol, Hb, -w), P(-ol, Hb, -w), P(0, Hb - 1, 0));
  quad('xCrateRim', P(l, Hb, -w), P(ol, Hb, -w), P(ol, Hb, w), P(l, Hb, w), P(0, Hb - 1, 0));
  quad('xCrateRim', P(-ol, Hb, -w), P(-l, Hb, -w), P(-l, Hb, w), P(-ol, Hb, w), P(0, Hb - 1, 0));
  var LW = W + 0.05, LL = L + 0.05, pivot = new THREE.Group(), lid = new THREE.Mesh(crLidGeo(LL, Hl, LW), crLidMats(c.special));
  pivot.rotation.order = 'YXZ'; pivot.rotation.y = ry; pivot.position.copy(P(0, Hb, -LW / 2)); lid.position.set(0, Hl / 2, LW / 2); pivot.add(lid); EX.world.add(pivot);
  c.pivot = pivot; c.LW = LW; c.LL = LL; c.hinge = pivot.position.clone(); c.a0 = Math.atan2(Hl / 2, LW);
  CR.list.push(c); return c;
}
function crLidGeo(L, H, W) {                                /* a box whose sides show the top strip of the crate's painted sides */
  var g = new THREE.BoxGeometry(L, H, W), uv = g.attributes.uv, f, i;
  for (f = 0; f < 6; f++) { if (f === 2 || f === 3) continue; for (i = 0; i < 4; i++) uv.setY(f * 4 + i, 0.7 + 0.3 * uv.getY(f * 4 + i)); }
  uv.needsUpdate = true; return g;
}
function crLidMats(vault) {
  function M(t) { return new THREE.MeshLambertMaterial({ map: t, color: 0xb8b8b0 }); }
  if (vault) { if (!CR.lidMatsV) { var ve = M(TEX.xVCrateE), vf = M(TEX.xVCrateF); CR.lidMatsV = [ve, ve, M(TEX.xVCrateT), new THREE.MeshLambertMaterial({ color: 0x1c1a16 }), vf, vf]; } return CR.lidMatsV; }
  if (CR.lidMats) return CR.lidMats;
  var e = M(TEX.xCrateE), f = M(TEX.xCrateF), under = new THREE.MeshLambertMaterial({ color: 0x343d24 });
  CR.lidMats = [e, e, M(TEX.xCrateT), under, f, f]; return CR.lidMats;
}
/* the closed lid is solid to your hands (you can climb on it); open, or while a hand holds it, it isn't */
var crNearest0 = nearest;
nearest = function (px, py, pz, r) {
  var q = crNearest0(px, py, pz, r), best = q.hit ? q.d : r, i;
  for (i = 0; i < CR.list.length; i++) {
    var c = CR.list[i]; if (c.a > 0.02 || c.hand) continue;
    var dx = px - c.x, dz = pz - c.z, lx = dx * c.ca - dz * c.sa, lz = dx * c.sa + dz * c.ca, ly = py - c.y0 - (c.Hb + c.Hl / 2), hx = c.LL / 2, hy = c.Hl / 2, hz = c.LW / 2;
    var ex = lx - Math.max(-hx, Math.min(hx, lx)), ey = ly - Math.max(-hy, Math.min(hy, ly)), ez = lz - Math.max(-hz, Math.min(hz, lz)), d = Math.sqrt(ex * ex + ey * ey + ez * ez);
    if (d < best) {
      best = d; Q.hit = true; Q.d = d; Q.kind = 0;
      if (d > 1e-5) { Q.nx = (ex * c.ca + ez * c.sa) / d; Q.ny = ey / d; Q.nz = (-ex * c.sa + ez * c.ca) / d; } else { Q.nx = 0; Q.ny = 1; Q.nz = 0; }
    }
  }
  return Q;
};
/* things that fall land on a crate's floor inside it, on its rim, or on its closed lid */
var crFloor0 = pgFloor;
pgFloor = function (x, z, y) {
  var f = crFloor0(x, z, y), i;
  for (i = 0; i < CR.list.length; i++) {
    var c = CR.list[i], l = crL(c, x, z), u = Math.abs(l[0]), v = Math.abs(l[1]);
    if (u > c.LL / 2 || v > c.LW / 2) continue;
    var inside = u < c.L / 2 - CR_T && v < c.W / 2 - CR_T, lidUp = c.a > 0.25, yy = y - c.y0;
    if (!lidUp && yy > c.Hb - 0.02) f = Math.max(f, c.y0 + c.Hb + c.Hl);
    else if (inside && yy > c.floor - 0.25) f = Math.max(f, c.y0 + c.floor);
    else if (!inside && yy > c.Hb - 0.25) f = Math.max(f, c.y0 + c.Hb);
  }
  return f;
};

/* ---- opening: squeeze grip on the front edge of the lid and lift. Let go once it's well up and it swings back and stays open; lower, it drops shut ---- */
function crHingeAng(c, p) { var dx = p.x - c.hinge.x, dz = p.z - c.hinge.z; return Math.atan2(p.y - c.hinge.y, dx * c.sa + dz * c.ca); }
function crLidGrab(h) {
  var k = PG.k, best = null, bd = 1e9;
  CR.list.forEach(function (c) {
    if (c.open || c.hand) return;
    c.pivot.updateMatrixWorld(true); var q = c.pivot.worldToLocal(crV1.copy(h.cur));                     /* in the lid's own frame: x along it, z from the hinge to the front, y up */
    if (Math.abs(q.x) > c.LL / 2 + 0.06 * k || q.z < c.LW - 0.16 * k || q.z > c.LW + 0.12 * k || q.y < -0.1 * k || q.y > c.Hl + 0.12 * k) return;
    var d = Math.abs(q.z - c.LW) + Math.max(0, q.y - c.Hl); if (d < bd) { bd = d; best = c; }
  });
  if (!best) return false;
  best.hand = h; h.pgLid = best; best.va = 0; best.grabOff = best.a - (crHingeAng(best, h.cur) - best.a0);
  buzz(h, 0.4); pgBeep(170, 0.04, 0.16, 'triangle', 120); pgHint('lid', 'Lift it all the way', 'Once it is up, it stays up.');
  return true;
}
function crLidLetGo(h) {
  var c = h.pgLid; h.pgLid = null; if (!c) return; c.hand = null;
  if (c.a > 0.75) { c.open = true; buzz(h, 0.5); pgBeep(140, 0.07, 0.24, 'triangle', 80); }
}

/* ---- what lies inside: guns (loaded, a spare beside), magazines and shells, medkits, idols ---- */
function crMagBox(g) {                                       /* a magazine's own size, from its gun's template */
  if (CR.magBox[g.def.id]) return CR.magBox[g.def.id];
  var t = g.magTpl; t.updateMatrixWorld(true); var b = new THREE.Box3().setFromObject(t); CR.magBox[g.def.id] = b; return b;
}
function crLay(obj, c, u, v, yaw) {                          /* set obj down on the crate's floor at (u, v), on its side, turned along the crate */
  obj.quaternion.setFromAxisAngle(PG_Y, Math.PI / 2 + c.ry + (yaw || 0)).multiply(PG_FLAT);
  crW(c, u, 0, v, obj.position); obj.updateMatrixWorld(true);
  var b = new THREE.Box3().setFromObject(obj), cx = (b.min.x + b.max.x) / 2, cz = (b.min.z + b.max.z) / 2;
  obj.position.x += obj.position.x - cx; obj.position.z += obj.position.z - cz; obj.position.y += c.y0 + c.floor + 0.002 - b.min.y;      /* (c.y0: a crate that doesn't stand at height 0 used to get its magazines laid at height 0, far above or below it) */
}
function crMag(c, id, u, v) {
  var g = crTable(id); if (!g || !g.magTpl) return;
  if (g.magKind === 'shell') {                               /* shotguns: a handful of shells instead */
    for (var i = 0; i < 4; i++) { var s = pgMakeMag(g, 1); s.inCrate = c; s.rest = true; s.hand = null; crLay(s.obj, c, u - 0.06 + i * 0.04, v, 0); c.things.push(s); }
    return;
  }
  var m = pgMakeMag(g); m.inCrate = c; m.rest = true; crLay(m.obj, c, u, v, 0); c.things.push(m);
}
function crGun(c, id, u, v) {
  var def = crDef(id), gen = c.gen; if (!def) return;
  pgMakeGun(def, 0, c.floor, 0, { crate: c, ry: c.ry, dead: function () { return c.gen !== gen; } });
  /* the model loads a moment later: crGunPlace lays it in the crate when it arrives */
  c.wantGun = { u: u, v: v, gen: gen };
}
function crGunPlace(g) {                                     /* a crate gun has arrived: lay it along the back of its crate */
  var c = g.inCrate, w = c && c.wantGun; if (!w || w.gen !== c.gen) return;
  var len = g.box.max.z - g.box.min.z, room = c.L - 2 * CR_T - 0.04, u = Math.max(-room / 2 + len / 2, Math.min(room / 2 - len / 2, w.u));
  g.obj.quaternion.setFromAxisAngle(PG_Y, Math.PI / 2 + c.ry).multiply(PG_FLAT);
  pgV1.copy(g.mid).applyQuaternion(g.obj.quaternion); crW(c, u, 0, w.v, pgV2);
  g.obj.position.set(pgV2.x - pgV1.x, c.y0 + c.floor + g.thick / 2 + 0.004, pgV2.z - pgV1.z); g.home.copy(g.obj.position); g.homeQ.copy(g.obj.quaternion); g.placed = true;
  if (w.kit && typeof gearKit === 'function') gearKit(g);                                        /* the vault's crate: every attachment that fits, already on */
}
function crItemMake(kind, tier, obj, c) {
  obj.updateMatrixWorld(true);
  /* its centre and corners are kept in its own frame (turned with it, measured from its origin), the way the tumbling code and the grab read them */
  var b = new THREE.Box3().setFromObject(obj), d = b.getSize(new THREE.Vector3()), pts = [], i, iq = obj.quaternion.clone().invert();
  function loc(v) { return v.sub(obj.position).applyQuaternion(iq); }
  for (i = 0; i < 8; i++) pts.push(loc(new THREE.Vector3(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z)));
  var it = { item: true, kind: kind, tier: tier, obj: obj, com: loc(b.getCenter(new THREE.Vector3())), pts: pts, inv: new THREE.Vector3(12 / (d.y * d.y + d.z * d.z), 12 / (d.x * d.x + d.z * d.z), 12 / (d.x * d.x + d.y * d.y)),
    vel: new THREE.Vector3(), w: new THREE.Vector3(), state: 'rest', hand: null, inCrate: c, sleep: 0, hit: 0 };
  CR.items.push(it); if (c) c.things.push(it); return it;
}
function crMedkit(c, u, v) {                                  /* a red first-aid box with a white cross (it will heal you to full in 5 seconds once there's health to heal) */
  var k = PG.k;
  if (!CR.medMats) {
    var cv = document.createElement('canvas'); cv.width = 64; cv.height = 48; var g = cv.getContext('2d'); g.fillStyle = '#b3261e'; g.fillRect(0, 0, 64, 48); g.fillStyle = '#f2efe6'; g.fillRect(26, 8, 12, 32); g.fillRect(16, 18, 32, 12);
    var top = new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(cv) }), side = new THREE.MeshLambertMaterial({ color: 0xa8241c }), dark = new THREE.MeshLambertMaterial({ color: 0x6e1712 });
    CR.medMats = [side, side, top, dark, side, side];
  }
  var o = new THREE.Mesh(new THREE.BoxGeometry(0.15 * k, 0.055 * k, 0.1 * k), CR.medMats), grp = new THREE.Group(); grp.add(o);
  crW(c, u, c.floor + 0.0275 * k + 0.002, v, grp.position); grp.rotation.y = c.ry + (Math.random() - 0.5) * 0.4; EX.world.add(grp);
  return crItemMake('medkit', null, grp, c);
}
function crIdolGeo() {                                        /* the hall's idol, small enough to hold: about 20 cm */
  if (CR.idolGeo) return CR.idolGeo;
  var d = IDOL_BIG, q = new Uint16Array(b64buf(d.v)), nq = new Int8Array(b64buf(d.n)), idx = new Uint16Array(b64buf(d.i)), s = 0.21, n = q.length / 3, pos = new Float32Array(n * 3), nrm = new Float32Array(n * 3), i;
  for (i = 0; i < n; i++) {
    pos[i * 3] = (d.lo[0] + q[i * 3] / 65535 * (d.hi[0] - d.lo[0])) * s; pos[i * 3 + 1] = q[i * 3 + 1] / 65535 * (d.hi[1] - d.lo[1]) * s; pos[i * 3 + 2] = (d.lo[2] + q[i * 3 + 2] / 65535 * (d.hi[2] - d.lo[2])) * s;
    var x = nq[i * 3] / 127, y = nq[i * 3 + 1] / 127, z = nq[i * 3 + 2] / 127, l = Math.hypot(x, y, z) || 1; nrm[i * 3] = x / l; nrm[i * 3 + 1] = y / l; nrm[i * 3 + 2] = z / l;
  }
  var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1));
  CR.idolGeo = g; return g;
}
function crIdolMat(tier) {
  CR.idolMats = CR.idolMats || {
    wood: new THREE.MeshLambertMaterial({ color: 0x8b5a32 }), stone: new THREE.MeshLambertMaterial({ color: 0x8d8880 }),
    jade: new THREE.MeshPhongMaterial({ color: 0x2f8f5f, specular: 0x2a5a44, shininess: 50 }), gold: new THREE.MeshPhongMaterial({ color: 0xd9a63a, specular: 0xffe08a, shininess: 70, emissive: 0x2a1a00 })
  };
  return CR.idolMats[tier];
}
function crIdol(c, tier, u, v) {
  var m = new THREE.Mesh(crIdolGeo(), crIdolMat(tier)), grp = new THREE.Group(); grp.add(m);
  crW(c, u, c.floor + 0.002, v, grp.position); grp.rotation.y = c.ry + Math.PI + (Math.random() - 0.5) * 0.6; EX.world.add(grp);
  return crItemMake('idol', tier, grp, c);
}
function crKill(t) {                                         /* take away something that was left in a crate */
  if (t.def) { if (t.hand || t.state === 'stow' || t.state === 'held') return; if (t.obj.parent) t.obj.parent.remove(t.obj); var i = PG.guns.indexOf(t); if (i >= 0) PG.guns.splice(i, 1); if (t.ghost && t.ghost.parent) t.ghost.parent.remove(t.ghost); return; }
  if (t.item) { if (t.hand) return; if (t.obj.parent) t.obj.parent.remove(t.obj); var j = CR.items.indexOf(t); if (j >= 0) CR.items.splice(j, 1); return; }
  if (!t.hand && t.slot == null) pgKillMag(t);
}
function crRoll(c) {                                          /* fill a crate: about 1 in 6 stays empty */
  c.things.forEach(function (t) { if (t.inCrate === c) crKill(t); }); c.things = []; c.gen++; c.wantGun = null;
  if (c.special) {                                             /* the vault's crate is never empty: one of the big guns, fully kitted, and two spare magazines */
    var any = crPick(CR_VAULT);
    crGun(c, any, 0, -(c.W / 2 - CR_T) * 0.36); c.wantGun.kit = true; crMag(c, any, -0.2, (c.W / 2 - CR_T) * 0.5); crMag(c, any, 0.2, (c.W / 2 - CR_T) * 0.5); return;
  }
  if (Math.random() < 1 / 6) return;
  var big = c.size === 'big', gunId = null, n, front = [], i;
  if (big) { gunId = crPick(CR_BIG); n = 1 + (Math.random() < 0.5 ? 1 : 0); }
  else { if (Math.random() < 0.5) gunId = crPick(CR_SMALL); n = (gunId ? 1 : 2) + (Math.random() < 0.5 ? 1 : 0); }
  if (gunId) { crGun(c, gunId, -0.02, -(c.W / 2 - CR_T) * 0.42); front.push({ mag: gunId }); }                         /* the gun along the back, loaded; its spare in front of it */
  for (i = 0; i < n; i++) front.push(Math.random() < 0.6 ? { mag: Math.random() < 0.7 ? crPick(big ? CR_BIG : CR_SMALL) : crPick(big ? CR_SMALL : CR_BIG) } : { medkit: true });
  if (Math.random() < 1 / 15) front.push({ idol: crPick(CR_IDOL) });
  if (typeof gearLoot === 'function') gearLoot(c, big, front, !!gunId);                                               /* food, attachments and knives in small crates; armor and bags in big ones; the switch, rarely, in any */
  /* laid out along the front, each thing given the room it needs; what doesn't fit is left out, last come first */
  function wide(f) { return f.gear ? gearWide(f.gear[0], f.gear[1]) : f.medkit ? 0.22 : f.idol ? 0.17 : 0.13; }
  front.filter(function (f) { return f.back; }).slice(0, 1).forEach(function (f) { gearInCrate(c, f.gear[0], f.gear[1], 0, -(c.W / 2 - CR_T) * 0.42); });      /* (a long knife, in a crate with no gun: along the back, where the gun would lie) */
  front = front.filter(function (f) { return !f.back; }); if (!front.length) return;
  var room = c.L - 2 * CR_T - 0.08, tot = 0; front.forEach(function (f) { tot += wide(f); });
  while (tot > room && front.length > 1) tot -= wide(front.pop());
  var gap = (room - tot) / front.length, u = -room / 2, v = (c.W / 2 - CR_T) * 0.45;
  front.forEach(function (f) { var w = wide(f), at = u + gap / 2 + w / 2; if (f.mag) crMag(c, f.mag, at, v); else if (f.medkit) crMedkit(c, at, v); else if (f.gear) gearInCrate(c, f.gear[0], f.gear[1], at, v); else crIdol(c, f.idol, at, v); u += w + gap; });
}
function crRestock() {                                        /* every lid drops shut; each crate fills again once it's closed */
  var t = typeof XRG !== 'undefined' ? XRG.time : 0;
  CR.list.forEach(function (c) { if (c.hand) { c.hand.pgLid = null; c.hand = null; } c.open = false; c.va = 0; c.rollAt = t + 0.7; });
}

/* ---- picking things up out of a crate (or off the floor): medkits and idols. Guns and magazines use the gun code's own grab ---- */
function crItemGrab(h) {
  var k = PG.k, best = null, bd = 0.13 * k;
  CR.items.forEach(function (it) { if (it.hand || (it.inCrate && !crOpen(it.inCrate))) return; var d = pgV1.copy(it.com).applyQuaternion(it.obj.quaternion).add(it.obj.position).distanceTo(h.cur); if (d < bd) { bd = d; best = it; } });
  if (!best) return false;
  best.hand = h; best.state = 'held'; best.inCrate = null; h.pgItem = best; buzz(h, 0.35); pgBeep(330, 0.03, 0.16, 'triangle');
  if (best.kind === 'idol' && !best.keeper) pgSay('idol', best.tier.charAt(0).toUpperCase() + best.tier.slice(1) + ' idol', 'Extract with it to sell it.');
  return true;
}
function crItemLetGo(h) {
  var it = h.pgItem; h.pgItem = null; if (!it) return;
  it.hand = null; it.state = 'free'; it.vel.copy(h.pgVel || pgV1.set(0, 0, 0)); it.w.set((Math.random() - 0.5) * 3, (Math.random() - 0.5) * 2, (Math.random() - 0.5) * 3); it.sleep = 0;
}

/* ---- the ammo rig: four slim magazine pouches that follow the curve of your chest, in the colour of the vest they hang on (Dec 9: they used to be a
   stiff straight bar of boxes sticking out under your eyes). In your own view they stay tucked away until you reach for them, hold a magazine, or look
   right down at your chest. Let go of a magazine over an empty one and it goes in (shells stack, six to a slot); squeeze grip on one to take what's
   in it. Each shows the top of what it holds, so you can see it's loaded; outlines show where a held magazine would go.
   (They can't sit lower: the ape stands sunk in the floor to its belly, and a hand reaching any lower would slap the ground.)
   Where the game has a shop the rig is something you buy and wear (PG.rigOff is set while you have none); on the base plate you always have it. ---- */
PG.slots = [0, 1, 2, 3].map(function () { return { m: null, shells: 0, sg: null, pouch: null, vis: [], ghosts: {}, hot: false }; });
var CR_SLOT_SC = 0.36;
function pgPouchBuild(k, cloth, rim) {                            /* one pouch: a slim cloth sleeve a little narrower at the foot, a bound mouth, a pull strap down its front */
  var D = RIG_DATA.pouch, grp = new THREE.Group(), geo = new THREE.BoxGeometry(D[0] * k, D[1] * k, D[2] * k), pa = geo.attributes.position, i;
  for (i = 0; i < pa.count; i++) if (pa.getY(i) < 0) { pa.setX(i, pa.getX(i) * 0.84); pa.setZ(i, pa.getZ(i) * 0.8); }
  geo.computeVertexNormals(); grp.add(new THREE.Mesh(geo, cloth));
  var band = new THREE.Mesh(new THREE.BoxGeometry((D[0] + 0.003) * k, 0.006 * k, (D[2] + 0.003) * k), rim); band.position.y = (D[1] / 2 - 0.003) * k; grp.add(band);
  var strap = new THREE.Mesh(new THREE.BoxGeometry(0.009 * k, D[1] * 0.62 * k, 0.0025 * k), rim); strap.position.set(0, D[1] * 0.1 * k, D[2] / 2 * k); grp.add(strap);
  return grp;
}
function pgSlotPouch(i) {
  var S = PG.slots[i]; if (S.pouch) return S.pouch;
  var rim = new THREE.MeshLambertMaterial({ color: 0x3f3a28 }), grp = pgPouchBuild(PG.k, new THREE.MeshLambertMaterial({ color: 0x6a6142 }), rim);
  grp.userData.rim = rim; EX.world.add(grp); S.pouch = grp; return grp;
}
function pgSlotOff(g, out) {                                 /* where a magazine sits in a slot: small, upright, its top showing above the pouch */
  var b = crMagBox(g), k = PG.k;
  return out.set(-(b.min.x + b.max.x) / 2 * CR_SLOT_SC, (RIG_DATA.pouch[1] / 2 + 0.016) * k - b.max.y * CR_SLOT_SC, -(b.min.z + b.max.z) / 2 * CR_SLOT_SC);
}
function pgSlotAccepts(i, m) {
  var S = PG.slots[i];
  if (m.gun.magKind === 'shell') return (!S.m && !S.shells) || (S.shells > 0 && S.sg.def.id === m.kind && S.shells < 6);
  return !S.m && !S.shells;
}
function pgSlotFor(h, m) {
  var A = PG.anchors, k = PG.k, best = -1, bd = 0.07 * k, i;
  if (!A.slots || PG.rigOff) return -1;
  for (i = 0; i < 4; i++) { if (!pgSlotAccepts(i, m)) continue; var d = h.cur.distanceTo(A.slots[i]); if (d < bd) { bd = d; best = i; } }
  return best;
}
function pgSlotStore(h, m) {
  var i = pgSlotFor(h, m); if (i < 0) return false;
  var S = PG.slots[i];
  if (m.gun.magKind === 'shell') { S.shells++; S.sg = m.gun; h.pgMag = null; m.hand = null; pgKillMag(m); pgSlotVis(i); }
  else {
    S.m = m; m.slot = i; m.hand = null; m.rest = true; m.inCrate = null; h.pgMag = null;
    var P = pgSlotPouch(i); P.add(m.obj); m.obj.scale.setScalar(CR_SLOT_SC); m.obj.quaternion.identity(); pgSlotOff(m.gun, m.obj.position);
  }
  buzz(h, 0.45); pgBeep(380, 0.03, 0.18, 'triangle', 300); return true;
}
function pgSlotTake(h, i) {
  var S = PG.slots[i];
  if (S.m) {
    var m = S.m; S.m = null; m.slot = null; EX.world.add(m.obj); m.obj.scale.setScalar(1); m.obj.position.copy(h.cur);
    m.hand = h; h.pgMag = m; m.armed = false; m.rest = false; m.sleep = 0; m.life = 25; buzz(h, 0.4); pgBeep(420, 0.03, 0.18, 'triangle');
  } else if (S.shells > 0) { var g = S.sg; S.shells--; if (!S.shells) S.sg = null; pgSlotVis(i); pgHandMag(h, g); }
}
function pgSlotVis(i) {                                      /* a slot of shells shows up to three of them */
  var S = PG.slots[i], P = pgSlotPouch(i), k = PG.k;
  S.vis.forEach(function (o) { P.remove(o); }); S.vis = [];
  if (!S.shells || !S.sg) return;
  for (var j = 0; j < Math.min(3, S.shells); j++) { var o = S.sg.magTpl.clone(true); o.scale.setScalar(0.7); pgSlotOff(S.sg, o.position); o.position.multiplyScalar(0.7 / CR_SLOT_SC); o.position.x += (j - 1) * 0.016 * k; P.add(o); S.vis.push(o); }
}
function pgSlotGhost(i, g) {
  var S = PG.slots[i], id = g.def.id;
  if (!S.ghosts[id]) {
    var o = g.magTpl.clone(true); o.traverse(function (q) { q.visible = q.name !== 'round'; if (q.isMesh) { q.material = PG.ghostDim; q.renderOrder = 4; } });
    o.scale.setScalar(CR_SLOT_SC); pgSlotOff(g, o.position); o.visible = false; pgSlotPouch(i).add(o); S.ghosts[id] = o;
  }
  return S.ghosts[id];
}
function pgRigSlots(A) {                                           /* on your ape's body: each pouch where it was measured to sit, on the bare fur or on the vest you have on (PG.rigState: 0, or the vest's Mark) */
  if (typeof APE === 'undefined' || !APE.ready || !APE.root || !APE.root.visible) { A.rigOn = false; return; }
  var L = RIG_DATA.slots[PG.rigState || 0], R = APE.root, i; R.updateMatrixWorld(true);
  if (!A.rigQ) { A.rigQ = new THREE.Quaternion(); A.slotQ = [0, 1, 2, 3].map(function () { return new THREE.Quaternion(); }); }
  R.getWorldQuaternion(A.rigQ); A.rigOn = true;
  for (i = 0; i < 4; i++) { A.slots[i].set(L[i][0], L[i][1], L[i][2]); R.localToWorld(A.slots[i]); A.slotQ[i].setFromAxisAngle(PG_Y, L[i][3]).premultiply(A.rigQ); }
}
function pgBeltGeo() {
  if (PG.beltGeo) return PG.beltGeo;
  var D = RIG_DATA.belt, p = new Int16Array(b64buf(D.p)), pos = new Float32Array(p.length), i; for (i = 0; i < p.length; i++) pos[i] = p[i] * D.q;
  var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(b64buf(D.i)), 1)); g.computeVertexNormals(); PG.beltGeo = g; return g;
}
function pgRig() {                                         /* the belt the four pouches hang on (when there is a vest under them they hang on its webbing instead) */
  if (PG.rigObj) return PG.rigObj;
  var m = new THREE.Mesh(pgBeltGeo(), new THREE.MeshLambertMaterial({ color: 0x3f3a28, side: THREE.DoubleSide })); m.frustumCulled = false;
  var grp = new THREE.Group(); grp.add(m); APE.root.add(grp); PG.rigObj = grp; return grp;
}
function pgSlotsDraw(down) {
  if (typeof XRG === 'undefined') return;
  var A = PG.anchors, k = PG.k, H = XRG.hands, i, j, show = [{}, {}, {}, {}];
  var have = !PG.rigOff, look = pgV3.set(0, 0, -1).applyQuaternion(XRG.headQ).y < -0.77, near = false;
  for (j = 0; j < 2; j++) if (H[j].pgMag || H[j].cur.distanceTo(A.slots[1]) < 0.3 * k || H[j].cur.distanceTo(A.slots[2]) < 0.3 * k) near = true;
  PG.rigShow = (PG.rigShow || 0) + ((have && (look || near || PG.rigAlways) ? 1 : 0) - (PG.rigShow || 0)) * 0.35;      /* out of your view until you want them: they ease in as a hand comes near, with a magazine in your hand, or when you look right down */
  for (i = 0; i < 4; i++) { var P = pgSlotPouch(i); P.visible = have && PG.rigShow > 0.05; P.scale.setScalar(Math.max(0.05, PG.rigShow)); P.position.copy(A.slots[i]); if (A.rigOn) P.quaternion.copy(A.slotQ[i]); else P.quaternion.setFromAxisAngle(PG_Y, A.yaw); PG.slots[i].hot = false; }
  if (A.rigOn) pgRig().visible = have && !PG.rigState; else if (PG.rigObj) PG.rigObj.visible = false;
  if (!have) {                                               /* no rig on you: nowhere to put a spare magazine but a hand or a bag */
    for (j = 0; j < 2; j++) if (H[j].pgMag && !H[j].pgMag.shop && !PG.said.noRig) { PG.said.noRig = 1; pgHint('norig', 'No ammo rig on you', 'A spare magazine rides in your hand or your bag. The shop sells rigs.'); }
    for (i = 0; i < 4; i++) Object.keys(PG.slots[i].ghosts).forEach(function (id) { PG.slots[i].ghosts[id].visible = false; });
    return;
  }
  for (j = 0; j < 2; j++) {                                  /* a magazine in your hand, near your chest (or you looking down): where it can go, green where it will */
    var h = H[j], m = h.pgMag; if (!m || !m.gun.magTpl) continue;
    if (!down && h.cur.distanceTo(A.slots[1]) > 0.32 * k && h.cur.distanceTo(A.slots[2]) > 0.32 * k) continue;
    var hot = pgSlotFor(h, m); if (!PG.said.slotHint) { PG.said.slotHint = 1; pgHint('slots', 'Four pouches on your rig', 'Let go of a magazine over one to keep it there.'); }
    for (i = 0; i < 4; i++) if (pgSlotAccepts(i, m)) show[i][m.gun.def.id] = { g: m.gun, hot: i === hot };
  }
  for (i = 0; i < 4; i++) {
    var S = PG.slots[i];
    Object.keys(S.ghosts).forEach(function (id) { if (!show[i][id]) S.ghosts[id].visible = false; });
    Object.keys(show[i]).forEach(function (id) { var s = show[i][id], o = pgSlotGhost(i, s.g), mat = s.hot ? PG.ghostHot : PG.ghostDim; o.visible = true; o.traverse(function (q) { if (q.isMesh) q.material = mat; }); });
  }
  for (j = 0; j < 2; j++) {                                  /* an empty hand over a slot that holds something: its rim goes green (squeeze to take it) */
    var h2 = H[j]; if (h2.pgGun || h2.pgMag || h2.pgItem || h2.pgLid || h2.pgSup) continue;
    var bi = -1, bd = 0.06 * k; for (i = 0; i < 4; i++) { var S2 = PG.slots[i]; if (!S2.m && !S2.shells) continue; var d = h2.cur.distanceTo(A.slots[i]); if (d < bd) { bd = d; bi = i; } }
    if (bi >= 0) PG.slots[bi].hot = true;
  }
  for (i = 0; i < 4; i++) PG.slots[i].pouch.userData.rim.color.setHex(PG.slots[i].hot ? 0x5fd27f : PG.rimCol || 0x3f3a28);      /* (a vest gives the pouches its own colour: PG.rimCol) */
}

/* ---- every frame: lids, things in hands and falling, the restock button; crates fill once all the table guns have loaded ---- */
function crStep(dt) {
  var live = typeof XRG !== 'undefined' && XRG.on, t = typeof XRG !== 'undefined' ? XRG.time : 0, k = PG.k;
  if (!CR.ready) {
    if (PG.guns.filter(function (g) { return !g.fromCrate; }).length < PLATE_GUNS.length) return;
    CR.ready = true; CR.list.forEach(function (c) { crRoll(c); if (c.peek && !live) { c.a = 1.92; c.open = true; } });      /* in the look test two stand open so you can see inside */
  }
  if (live && !CR.vr) { CR.vr = true; crRestock(); }                                                          /* in the headset every crate starts shut */
  PG.guns.forEach(function (g) { if (g.fromCrate && !g.placed && g.inCrate) crGunPlace(g); });
  CR.list.forEach(function (c) {
    if (c.hand) {
      var h = c.hand; if (!h.tracked || h.cur.distanceTo(crW(c, 0, c.Hb, 0, crV2)) > 1.6 * k) { crLidLetGo(h); }
      else c.a = Math.max(0, Math.min(1.95, crHingeAng(c, h.cur) - c.a0 + c.grabOff));
    } else if (c.open) c.a += (1.92 - c.a) * Math.min(1, 7 * dt);
    else if (c.a > 0) { c.va -= 7 * dt; c.a = Math.max(0, c.a + c.va * dt); if (c.a === 0) { if (c.va < -1.2) pgBeep(105, 0.06, 0.2, 'triangle', 70); c.va = 0; } }
    if (c.rollAt && t >= c.rollAt && c.a === 0) { c.rollAt = 0; crRoll(c); }
    c.pivot.rotation.x = -c.a;
    var show = c.a > 0.01 || !!c.hand;                         /* a shut crate draws nothing inside it: the headset has fewer things to draw */
    for (var q = 0; q < c.things.length; q++) { var th = c.things[q]; if (th.inCrate === c && th.obj && th.obj.visible !== show) th.obj.visible = show; }
  });
  CR.items.slice().forEach(function (it) {
    if (it.state === 'held') { var h = it.hand; it.obj.position.copy(h.cur); it.obj.quaternion.setFromAxisAngle(PG_Y, XRG.yaw).multiply(h.q); }
    else if (it.state === 'free') {
      var touch = rbStep(it, dt);
      if (touch && it.vel.length() < 0.05 * k && it.w.length() < 0.8) { it.sleep += dt; if (it.sleep > 0.3) { it.state = 'rest'; it.vel.set(0, 0, 0); it.w.set(0, 0, 0); } } else it.sleep = 0;
      var p = it.obj.position; if (CR.lost ? CR.lost(p) : (Math.abs(p.x) > 24 || p.z > 12 || p.z < -60 || p.y < -2)) crKill(it);      /* fell off the world */
    }
  });
  if (!live) return;
  CR.cool -= dt; var B = CR.button;
  if (B) {
    B.press = Math.max(0, B.press - dt * 3); B.cap.position.y = B.y - 0.02 * B.press;
    XRG.hands.forEach(function (h) {                         /* a press: the hand has to come off the button before it counts again */
      var d = h.cur.distanceTo(crV1.set(B.x, B.y + 0.03, B.z)); if (d > 0.18 * k) h.crBtn = true;
      if (h.tracked && h.crBtn !== false && CR.cool <= 0 && d < 0.1 * k) { h.crBtn = false; CR.cool = 1.0; B.press = 1; buzz(h, 0.7); pgBeep(520, 0.06, 0.24, 'square', 260); crRestock(); pgSay('restock', 'Restocked', 'Every crate is shut and full again.'); }
    });
  }
  if (!PG.said.crateHint) { toWorld(XRG.headLocal, crV1); if (CR.list.some(function (c) { return Math.hypot(crV1.x - c.x, crV1.z - c.z) < 1.6; })) { PG.said.crateHint = 1; pgHint('crates', 'Grab the front of a lid and lift', 'Squeeze grip on its front edge.'); } }
}

/* ---- the crate yard on the base plate: behind where you start, with its name painted on the floor and the restock button at the back ---- */
var CR_YARD = [[-4.2, 6.1, Math.PI + 0.12, 'big', true], [-1.5, 5.3, Math.PI - 0.18, 'small', false], [1.6, 5.5, Math.PI + 0.22, 'small', true], [4.4, 6.3, Math.PI - 0.08, 'big', false]];      /* fronts (and lids' edges) toward where you start */
function crYard() {
  CR_YARD.forEach(function (y) { crBuild(y[0], y[1], y[2], y[3], y[4]); });
  quadUV('xHead_crates', V(0.75, 0.013, 3.75), V(-0.75, 0.013, 3.75), V(-0.75, 0.013, 4.01), V(0.75, 0.013, 4.01), 0, 0, 1, 1);      /* reads the right way round once you turn to face the crates */
  var bx = 0, bz = 7.5; box('xSteel', V(bx, 0.3, bz), 0.12, 0.6, 0.12, 0); panel('xRestock', bx, 0.42, bz - 0.062, 0, -1, 0.11, 0.055);
  var cap = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.05, 20), new THREE.MeshLambertMaterial({ color: 0xc2332b })); cap.position.set(bx, 0.625, bz); EX.world.add(cap);
  CR.button = { x: bx, y: 0.625, z: bz, cap: cap, press: 0 };
}
var crMats0 = extMats;
extMats = function () {
  var m = crMats0();
  if (!TEX.xHead_crates) { TEX.xHead_crates = plateSign(160, 28, 'CRATES', '#15181d', '#e8b53a', 20); TEX.xRestock = plateSign(96, 48, 'RESTOCK', '#f4efe6', '#b3261e', 15); }
  m.xCrateIn = roomMat({ color: 0x4a5532, grime: 0.25 }); m.xCrateRim = roomMat({ color: 0x5a6640 });
  m.xHead_crates = roomMat({ tex: TEX.xHead_crates, glow: 0.35, two: true }); m.xRestock = roomMat({ tex: TEX.xRestock, glow: 0.3, two: true });
  return m;
};
if (typeof SCENE !== 'undefined') { SCENE.spots.yard = { pos: V(0, 1.6, 2.6), at: V(0, 0.15, 6.4) }; SCENE.spots.crates = { pos: V(-3.2, 1.8, 4.4), at: V(-4.2, 0.1, 6.1) }; }
if (typeof NOHIT !== 'undefined') NOHIT.xHead_crates = 1;
if (window.__xrtest || window.__manual) { window.__cr = CR; window.__crf = { crW: crW, crRoll: crRoll, crRestock: crRestock, pgDropMag: pgDropMag, pgSlotFor: pgSlotFor, pgSlotStore: pgSlotStore }; }
