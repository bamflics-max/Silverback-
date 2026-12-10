/* ===================================================================== */
/* The rest of the gear (Dec 9, 2026), on every page: knives, food and    */
/* gun attachments. (Helmets and face shields are worn: part_wear.js.)    */
/*                                                                         */
/*  Knives. Six of them. You hold one like anything else (squeeze grip);  */
/*  it rides on your left hip, the other side from your pistol. A stab or */
/*  a slash that reaches something hurts it: a plain knife 25 (four to    */
/*  kill an unarmoured player, his pick), with a short wait between hits  */
/*  so a hit never depends on swinging madly. A few have a small edge:    */
/*  the karambits are quicker, the kukri reaches further and hits harder. */
/*                                                                         */
/*  Food. A mango, a ration bar, a can of beans: hold it to your mouth,   */
/*  three bites, 25 health (his pick).                                    */
/*                                                                         */
/*  Attachments. A gun comes with its iron sights and nothing else (his   */
/*  pick, Dec 9: until now every gun had a red dot built in). You find or */
/*  buy: a red dot sight, a 2x and a 4x scope (real zoom, the same        */
/*  eyepiece the AWP's scope uses), a suppressor, a foregrip, a laser, a  */
/*  flashlight, a bigger magazine, and (crates only, 1 in 100) the switch */
/*  that makes a G17 fire full auto. Hold one to where it goes on a gun   */
/*  and let go: it snaps on, anywhere, any time. To pull one off, squeeze */
/*  grip and trigger on it. A gun keeps its attachments in your storage.  */
/*                                                                         */
/*  The models: gear_models.js (see gear/make_knives.py, make_parts.py).  */
/* ===================================================================== */
var GEAR = { geo: {}, knife: null, ghost: null, slot: {}, quiet: false, trig: [false, false], said: {}, laser: null, pool: null, ray: null, eat: [0, 0], bites: [0, 0] };
var GEAR_KNIFE = {       /* dmg: one hit; cool: the wait before the next hit counts; tip: the far end of the blade from the grip (up, forward), life size */
  kitchen:   { name: 'Kitchen knife',   dmg: 25, cool: 0.55, tip: [0.002, -0.256] },
  hunting:   { name: 'Hunting knife',   dmg: 25, cool: 0.50, tip: [0.008, -0.233] },
  karambit:  { name: 'Karambit',        dmg: 25, cool: 0.36, tip: [-0.092, -0.095] },
  butterfly: { name: 'Butterfly knife', dmg: 25, cool: 0.40, tip: [-0.001, -0.164] },
  kukri:     { name: 'Kukri',           dmg: 34, cool: 0.60, tip: [-0.056, -0.332] },
  gold:      { name: 'Gold karambit',   dmg: 28, cool: 0.34, tip: [-0.092, -0.095] }
};
var GEAR_FOOD = { fruit: { name: 'Mango' }, bar: { name: 'Ration bar' }, beans: { name: 'Can of beans' } }, GEAR_HEAL = 25;
var GEAR_ATT = {
  sight:  { name: 'Red dot sight', slot: 'top' },
  scope2: { name: '2x scope', slot: 'top', mag: 2, ret: 1, fwd: 0.015 },
  scope4: { name: '4x scope', slot: 'top', mag: 4, ret: 0, fwd: 0.075 },
  supp:   { name: 'Suppressor', slot: 'muz' },
  grip:   { name: 'Foregrip', slot: 'under' },
  laser:  { name: 'Laser', slot: 'rail' },
  light:  { name: 'Flashlight', slot: 'rail' },
  bigmag: { name: 'Bigger magazine', slot: 'mag' },
  'switch': { name: 'Switch', slot: 'sw' }
};
var GEAR_FITS = {
  noscope: ['g17', 'deagle', 'revolver', 'dbl'],        /* which guns each place exists on (top: every gun without a scope of its own; rail: every gun) */
  muz: ['g17', 'deagle', 'uzi', 'mac10', 'mp5', 'vector', 'ak47', 'm4', 'aug', 'awp'], under: ['mp5', 'vector', 'ak47', 'm4', 'pump', 'aa12', 'm249'],      /* (not the AUG: it is made with a foregrip of its own) */
  nomag: ['revolver', 'dbl', 'pump'], sw: ['g17']
};
var GEAR_BIG = 1.5, GEAR_AUTO = 18;                                 /* a bigger magazine: half as many rounds again from every magazine; the switch: 18 rounds a second */
var gvA = new THREE.Vector3(), gvB = new THREE.Vector3(), gvC = new THREE.Vector3(), gvD = new THREE.Vector3(), gqA = new THREE.Quaternion(), gqB = new THREE.Quaternion();
var GEAR_SIDE = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI / 2);      /* a knife lying on its side */

/* ---- the models: each one's points, picture and (for a few) moving parts, unpacked once ---- */
function gearParts(key) {
  if (GEAR.geo[key]) return GEAR.geo[key];
  var D = typeof GEAR_DATA !== 'undefined' ? GEAR_DATA[key] : null; if (!D) return null;
  var p = new Int16Array(b64buf(D.p)), uv = new Uint16Array(b64buf(D.uv)), pos = new Float32Array(p.length), u = new Float32Array(uv.length), ix = new Uint16Array(b64buf(D.i)), i;
  for (i = 0; i < p.length; i++) pos[i] = p[i] * D.q; for (i = 0; i < uv.length; i++) u[i] = uv[i] / 65535;
  var pa = new THREE.BufferAttribute(pos, 3), ua = new THREE.BufferAttribute(u, 2), full = new THREE.BufferGeometry();
  full.setAttribute('position', pa); full.setAttribute('uv', ua); full.setIndex(new THREE.BufferAttribute(ix, 1)); full.computeVertexNormals(); full.computeBoundingBox();
  var img = new Image(), tex = new THREE.Texture(img); img.onload = function () { tex.needsUpdate = true; }; img.src = D.tex;
  var gold = key === 'knife:gold', knife = /^knife:/.test(key);
  var mat = gold ? new THREE.MeshPhongMaterial({ map: tex, specular: 0xffe7a0, shininess: 80, emissive: 0x2a1a02, side: THREE.DoubleSide }) : knife ? new THREE.MeshPhongMaterial({ map: tex, specular: 0x3a3a3a, shininess: 36, side: THREE.DoubleSide }) : new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide });
  var G = GEAR.geo[key] = { D: D, full: full, mat: mat, part: {}, glass: null };
  if (D.g) Object.keys(D.g).forEach(function (n) {                 /* a moving part, or the glass of a face shield: its own share of the triangles */
    var g = new THREE.BufferGeometry(); g.setAttribute('position', pa); g.setAttribute('uv', ua); g.setAttribute('normal', full.attributes.normal); var sub = ix.subarray(D.g[n][0], D.g[n][0] + D.g[n][1]), bb = new THREE.Box3(), j; g.setIndex(new THREE.BufferAttribute(sub, 1));
    for (j = 0; j < sub.length; j++) bb.expandByPoint(gvA.fromArray(pos, sub[j] * 3)); g.boundingBox = bb; G.part[n] = g;      /* (its own box: a helmet without its chin strap stands on its rim) */
  });
  if (D.glass) G.glass = new THREE.MeshBasicMaterial({ color: new THREE.Color(D.glass[0], D.glass[1], D.glass[2]), transparent: true, opacity: D.glass[3], depthWrite: false, side: THREE.DoubleSide });
  return G;
}
/* one piece of gear as a thing. s: its size (a life-size model times the world's scale). lay: stood or laid the way it rests on a table, its foot at the group's origin;
   left out, it is in its own frame (a knife or an attachment as it sits in a hand or on a gun; a helmet as it sits on the ape's head) */
function gearThing(key, s, lay) {
  var G = gearParts(key), grp = new THREE.Group(), inner = new THREE.Group(), kind = key.split(':')[0], id = key.split(':')[1], m; if (!G) return null;
  if (key === 'knife:butterfly') {                                 /* the blade, and two handles that swing round their pins */
    inner.add(new THREE.Mesh(G.part.blade, G.mat)); grp.userData.fly = { c: 1 };
    ['a', 'b'].forEach(function (n) { var pv = new THREE.Group(), P = G.D.piv[n]; pv.position.set(0, P[0], P[1]); m = new THREE.Mesh(G.part[n], G.mat); m.position.set(0, -P[0], -P[1]); pv.add(m); inner.add(pv); grp.userData.fly[n] = pv; });
    gearFly(grp, 1);
  } else if (G.part.glass) { inner.add(new THREE.Mesh(G.part.frame, G.mat)); m = new THREE.Mesh(G.part.glass, G.glass); m.renderOrder = 4; inner.add(m); }
  else if (G.part.shell) { inner.add(new THREE.Mesh(G.part.shell, G.mat)); if (!lay) inner.add(new THREE.Mesh(G.part.strap, G.mat)); }      /* a helmet: on a head with its chin strap; standing on a table the strap is tucked inside */
  else inner.add(new THREE.Mesh(G.full, G.mat));
  inner.traverse(function (o) { if (o.isMesh) o.frustumCulled = false; });
  inner.scale.setScalar(s || 1); grp.add(inner); grp.userData.key = key; grp.userData.inner = inner;
  if (lay) {
    if (kind === 'food' && id === 'fruit') inner.rotation.z = Math.PI / 2;
    else if (kind === 'att') { if (id === 'grip') inner.rotation.x = Math.PI / 2; else if (id === 'laser' || id === 'light' || id === 'bigmag') inner.rotation.z = Math.PI; else if (id === 'switch') inner.rotation.x = -Math.PI / 2; }
    grp.updateMatrixWorld(true); var b = new THREE.Box3().setFromObject(inner); inner.position.set(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2);
  }
  return grp;
}
function gearFly(grp, c) { var F = grp.userData.fly; if (!F) return; F.c = c; F.a.rotation.x = -Math.PI * c; F.b.rotation.x = Math.PI * c; }      /* a butterfly knife: 1 shut, 0 open */
function gearName(kind, id) { return kind === 'knife' ? GEAR_KNIFE[id].name : kind === 'food' ? GEAR_FOOD[id].name : kind === 'att' ? GEAR_ATT[id].name : kind === 'helmet' ? 'Helmet Mk ' + ['I', 'II', 'III', 'IV'][id] : kind === 'shield' ? 'Face shield Mk ' + ['I', 'II', 'III', 'IV'][id] : kind; }
/* make one as a real thing you can pick up, resting at (x, y, z). A helmet's or shield's id here is its Mark, 0 to 3. */
function gearItem(kind, id, x, y, z, yaw) {
  var key = kind + ':' + (kind === 'helmet' || kind === 'shield' ? id + 1 : id), knife = kind === 'knife', head = kind === 'helmet' || kind === 'shield';
  var o = gearThing(key, head ? (typeof VEST !== 'undefined' ? VEST.ITEM : 1.2) : PG.k, !knife); if (!o) return null;
  if (knife) { o.quaternion.setFromAxisAngle(PG_Y, yaw || 0).multiply(GEAR_SIDE); o.position.set(x, y, z); o.updateMatrixWorld(true); var b = new THREE.Box3().setFromObject(o); o.position.y += y + 0.002 - b.min.y; }
  else { o.rotation.y = yaw || 0; o.position.set(x, y + 0.002, z); }
  EX.world.add(o); var it = crItemMake(kind, id, o, null); return it;
}

/* ================= knives ================= */
function gearKnifeAnchor() {                                       /* your left hip: where the pistol's spot is, mirrored */
  var A = PG.anchors; if (!A || !A.hip || typeof XRG === 'undefined') return null; var S = PG_SLOT.hip, k = PG.k;
  toWorld(XRG.headLocal, gvA); gvB.set(0, 0, -1).applyQuaternion(XRG.headQ).applyAxisAngle(PG_Y, XRG.yaw); gvB.y = 0; if (gvB.lengthSq() < 1e-4) gvB.set(0, 0, -1); gvB.normalize();
  A.knife = (A.knife || new THREE.Vector3()).set(gvA.x + gvB.x * S.f * k + gvB.z * S.r * k, gvA.y - S.d * k, gvA.z + gvB.z * S.f * k - gvB.x * S.r * k); return A.knife;
}
function gearKnifeTake(h) { var it = GEAR.knife; GEAR.knife = null; it.hand = h; it.state = 'held'; h.pgItem = it; buzz(h, 0.5); pgBeep(520, 0.03, 0.16, 'triangle', 760); }
function gearKnifeStow(h, it) { h.pgItem = null; it.hand = null; it.state = 'stow'; it.vel.set(0, 0, 0); it.w.set(0, 0, 0); GEAR.knife = it; gearFly(it.obj, 1); buzz(h, 0.5, 40); pgBeep(200, 0.05, 0.2, 'triangle'); }
function gearKnifeGhost(it, near) {                                /* the outline at your hip: small, low, and green just before it goes in */
  var G = GEAR.ghost;
  if (!it || GEAR.knife) { if (G) G.visible = false; return; }
  if (!G || G.userData.id !== it.tier) {
    if (G && G.parent) G.parent.remove(G);
    G = GEAR.ghost = new THREE.Mesh(gearParts('knife:' + it.tier).full, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.28, depthWrite: false })); G.userData.id = it.tier; G.scale.setScalar(PG.k * 0.8); G.frustumCulled = false; G.renderOrder = 7; EX.world.add(G);
  }
  G.visible = true; G.position.copy(PG.anchors.knife); G.quaternion.setFromAxisAngle(PG_Y, PG.anchors.yaw).multiply(PG_DOWN); G.material.color.setHex(near ? 0x66ff88 : 0xffffff); G.material.opacity = near ? 0.5 : 0.28;
}
function gearKnifeHit(it, K, P, dt) {                               /* the blade's end is at P and moving: has it reached anything? */
  var k = PG.k, i, dmg = K.dmg, done = false;
  if (PG.dummies && PG.dummies.length && typeof PG_DUMZ !== 'undefined' && it.tipLast && (it.tipLast.z > PG_DUMZ) !== (P.z > PG_DUMZ)) {      /* the base plate's dummies stand on one line: the blade went through it */
    for (i = 0; i < PG.dummies.length && !done; i++) {
      var dm = PG.dummies[i]; if (dm.down > 0) continue; var x = P.x - dm.x, y = P.y, S = PG_DS;
      var hd = x * x + (y - 1.36 * S) * (y - 1.36 * S) < 0.05 * S * S, bd = y > 0.42 * S && y < 1.16 * S && Math.abs(x) < 0.38 * S;
      if (hd || bd) { var d2 = dmg * (1 - dm.cut); dm.hp = Math.max(0, dm.hp - d2); pgText(dm.L, String(Math.ceil(dm.hp)), dm.hp > 35 ? '#ffffff' : '#ff6a4d', 36); gvD.copy(P); gvD.z = PG_DUMZ + 0.05; pgPop(gvD, '-' + (Math.round(d2 * 10) / 10), '#ffffff'); if (dm.hp <= 0) { dm.down = 2.4; pgBeep(180, 0.25, 0.25, 'sawtooth', 70); } done = true; }
    }
  }
  if (!done && typeof KP !== 'undefined' && KP.sph && KP.sph.length && KP.state !== 'dead') {      /* the Keeper: any of the spheres he is made of */
    for (i = 0; i < KP.sph.length; i++) { var s = KP.sph[i]; if (P.distanceTo(s.c) < s.r + 0.03) { kpDamage(dmg * (1 - (typeof KP_CUT !== 'undefined' ? KP_CUT : 0)), !!s.head, P); done = true; break; } }
  }
  if (!done && PG.steel) for (i = 0; i < PG.steel.length; i++) { var st = PG.steel[i]; if (Math.abs(P.z - st.z) < 0.06 && Math.hypot(P.x - st.x, P.y - st.y) < st.r) { st.flash = 0.12; st.m.material.color.setRGB(2, 2, 2); pgBeep(1900 + st.r * 900, 0.3, 0.2, 'sine', 1750 + st.r * 900); done = true; break; } }
  if (done) { it.cool = K.cool; if (it.hand) buzz(it.hand, 0.9, 50); pgBeep(150, 0.05, 0.22, 'square', 90); pgBeep(900, 0.02, 0.1, 'triangle', 500); GEAR.lastHit = { id: it.tier, dmg: dmg, t: typeof XRG !== 'undefined' ? XRG.time : 0 }; }
  return done;
}
function gearKnives(dt) {
  var k = PG.k, held = null, near = false, A = gearKnifeAnchor(), i;
  for (i = 0; i < 2; i++) {
    var h = XRG.hands[i], it = h.pgItem; if (!it || it.kind !== 'knife') continue;
    var K = GEAR_KNIFE[it.tier]; it.obj.position.copy(h.cur); pgAim(h, it.obj.quaternion);                    /* it points where a gun in that hand would */
    if (it.obj.userData.fly && it.obj.userData.fly.c > 0) gearFly(it.obj, Math.max(0, it.obj.userData.fly.c - dt / 0.28));      /* a butterfly knife flicks open in your hand */
    if (it.shop) continue;
    held = it; if (A && h.cur.distanceTo(A) < 0.16 * k) near = true;
    gvA.set(0, K.tip[0] * k, K.tip[1] * k).applyQuaternion(it.obj.quaternion).add(h.cur);
    it.cool = Math.max(0, (it.cool || 0) - dt);
    if (it.tipLast && dt > 0) {
      var sp = gvB.subVectors(gvA, it.tipLast).length() / dt - XRG.vel.length();
      var out = gvB.dot(gvC.subVectors(gvA, h.cur).normalize()) < -0.5 * gvB.length();      /* drawing the blade back out of something is not another hit */
      if (it.cool <= 0 && sp > 0.5 * k && !out) { if (!gearKnifeHit(it, K, gvA, dt)) { gvC.copy(gvA).lerp(h.cur, 0.4); gearKnifeHit(it, K, gvC, dt); } }      /* the tip, then a point further down the blade */
    }
    it.tipLast = (it.tipLast || new THREE.Vector3()).copy(gvA);
    if (!GEAR.said.knife) { GEAR.said.knife = 1; pgHint('knife', K.name, 'Stab or slash to hit. It rides on your left hip: let go of it there.'); }
  }
  if (A) gearKnifeGhost(held, near); else if (GEAR.ghost) GEAR.ghost.visible = false;
  var S = GEAR.knife;
  if (S) { if (CR.items.indexOf(S) < 0 || S.hand) GEAR.knife = null; else if (A) { S.obj.position.copy(A); S.obj.quaternion.setFromAxisAngle(PG_Y, PG.anchors.yaw).multiply(PG_DOWN); S.obj.visible = true; } }
}

/* ================= food ================= */
function gearEat(dt) {
  var k = PG.k, i; toWorld(XRG.headLocal, gvA); gqA.setFromAxisAngle(PG_Y, XRG.yaw).multiply(XRG.headQ); gvA.add(gvB.set(0, -0.075 * k, -0.045 * k).applyQuaternion(gqA));      /* your mouth */
  for (i = 0; i < 2; i++) {
    var h = XRG.hands[i], it = h.pgItem;
    if (!it || it.kind !== 'food' || it.shop || (typeof HL !== 'undefined' && HL.dead) || h.cur.distanceTo(gvA) > 0.13 * k) { GEAR.eat[i] = 0; if (!it || it.kind !== 'food') GEAR.bites[i] = 0; continue; }
    GEAR.eat[i] += dt;
    if (GEAR.eat[i] >= 0.32) {                                     /* a bite */
      GEAR.eat[i] = 0; GEAR.bites[i]++; buzz(h, 0.5, 40); pgBeep(240 + Math.random() * 80, 0.05, 0.2, 'sawtooth', 110); pgBeep(1400, 0.02, 0.08, 'square', 600);
      it.obj.userData.inner.scale.multiplyScalar(0.8);
      if (GEAR.bites[i] >= 3) {
        GEAR.bites[i] = 0; h.pgItem = null; it.hand = null; if (it.owned && typeof shDisown === 'function') shDisown(it); crKill(it);
        var had = typeof HL !== 'undefined' ? HL.hp : null; if (had != null) HL.hp = Math.min(HL.max, HL.hp + GEAR_HEAL);
        pgBeep(660, 0.1, 0.16, 'sine', 880); GEAR.ate = (GEAR.ate || 0) + 1;
        if (!GEAR.said.ate) { GEAR.said.ate = 1; toast('Eaten', 2.2, 'Food gives back ' + GEAR_HEAL + ' health.'); }
      }
    } else if (!GEAR.said.eat) { GEAR.said.eat = 1; toast('Eating', 1.6, 'Hold it at your mouth.'); }
  }
  for (i = 0; i < 2; i++) { var q = XRG.hands[i].pgItem; if (q && q.kind === 'food' && !q.shop && !GEAR.said.food) { GEAR.said.food = 1; pgHint('food', GEAR_FOOD[q.tier].name, 'Hold it to your mouth to eat it.'); } }
}

/* ================= attachments ================= */
function gearFits(g, kind) {
  var T = GEAR_ATT[kind], id = g.def.id, X = typeof PG_GUNX !== 'undefined' ? PG_GUNX[id] : null;
  if (T.slot === 'top') return !!(X && X.sight) && !PG_SCOPES[id] && !(T.mag && GEAR_FITS.noscope.indexOf(id) >= 0);      /* (a telescope on a pistol or a sawn-off looks like a toy: those take the red dot only) */
  if (T.slot === 'muz') return GEAR_FITS.muz.indexOf(id) >= 0;
  if (T.slot === 'under') return GEAR_FITS.under.indexOf(id) >= 0 && !!g.fore;
  if (T.slot === 'mag') return GEAR_FITS.nomag.indexOf(id) < 0;
  if (T.slot === 'sw') return GEAR_FITS.sw.indexOf(id) >= 0;
  return true;
}
function gearCast(g, ox, oy, oz, dx, dy, dz) {                      /* a ray in the gun's own frame against the gun's own model: where it first meets it (in that frame), or null */
  var body = g.obj.children[0]; g.obj.updateMatrixWorld(true);
  var O = gvA.set(ox, oy, oz).applyMatrix4(g.obj.matrixWorld), Dv = gvB.set(dx, dy, dz).transformDirection(g.obj.matrixWorld);
  GEAR.ray = GEAR.ray || new THREE.Raycaster(); GEAR.ray.set(O, Dv); GEAR.ray.near = 0; GEAR.ray.far = 2;
  var hits = GEAR.ray.intersectObject(body, true); if (!hits.length) return null;
  return g.obj.worldToLocal(hits[0].point.clone());
}
/* where each kind of attachment sits on each gun, found on the gun's own model the first time it's needed: the top of the receiver under the sight line,
   the muzzle, the underside of the handguard, a side of it (a pistol: under the barrel), the foot of the magazine, the back of a G17's slide */
function gearSlot(g, slot, fwd) {
  var id = g.def.id, k = PG.k, C = GEAR.slot[id] || (GEAR.slot[id] = {}), key = slot + (fwd ? ':' + fwd : ''), X = typeof PG_GUNX !== 'undefined' ? PG_GUNX[id] : null, h, z, P = null;
  if (C[key] !== undefined) return C[key];
  if (slot === 'top' && X && X.sight) {
    z = (X.sight[2] - (fwd || 0)) * k; h = gearCast(g, X.sight[0] * k, (X.sight[1] + 0.1) * k, z, 0, -1, 0);
    if (!h && fwd) { z = X.sight[2] * k; h = gearCast(g, X.sight[0] * k, (X.sight[1] + 0.1) * k, z, 0, -1, 0); }
    P = { x: X.sight[0] * k, y: h ? Math.min(h.y, X.sight[1] * k) : (X.sight[1] - 0.012) * k, z: z, rz: 0 };
  } else if (slot === 'muz') P = { x: g.muz.x, y: g.muz.y, z: g.muz.z, rz: 0 };
  else if (slot === 'under' && g.fore) { h = gearCast(g, 0, g.fore.y - 0.15 * k, g.fore.z, 0, 1, 0); P = { x: 0, y: h ? h.y : g.fore.y - 0.025 * k, z: g.fore.z, rz: 0 }; }
  else if (slot === 'rail') {
    if (g.fore) {                                                /* the side of the handguard, a little above its underside (the point a second hand holds is under the gun, not on it) */
      z = g.fore.z - 0.045 * k; var hb = gearCast(g, 0, g.fore.y - 0.15 * k, z, 0, 1, 0), yy = hb ? hb.y + 0.022 * k : g.fore.y; h = gearCast(g, 0.12 * k, yy, z, -1, 0, 0);
      P = { x: h ? h.x : 0.02 * k, y: yy, z: z, rz: Math.PI / 2 };
    }
    else { z = g.muz.z * 0.62; h = gearCast(g, 0, g.muz.y - 0.12 * k, z, 0, 1, 0); P = { x: 0, y: h ? h.y : g.muz.y - 0.02 * k, z: z, rz: 0 }; }
  } else if (slot === 'mag') {
    if (X && X.mag) { var z0 = X.mag.z[0]; P = { x: 0, y: X.mag.y0 * k, z: (z0[0] + z0[1]) / 2 * k, rz: 0 }; }
    else { h = gearCast(g, 0, g.mag.y - 0.12 * k, g.mag.z, 0, 1, 0); P = { x: 0, y: h ? h.y : g.mag.y, z: g.mag.z, rz: 0, small: true }; }
  } else if (slot === 'sw' && X && X.sight) { var y = (X.sight[1] - 0.019) * k; h = gearCast(g, 0, y, 0.25 * k, 0, 0, -1); P = { x: 0, y: y, z: h ? h.z : 0.03 * k, rz: 0 }; }
  C[key] = P; return P;
}
function gearSlotWorld(g, kind, out) { var T = GEAR_ATT[kind], P = gearSlot(g, T.slot, T.fwd); if (!P) return null; return out.set(P.x, P.y, P.z).applyQuaternion(g.obj.quaternion).add(g.obj.position); }
function gearFeel(g) {                                              /* how the gun kicks with what's on it: a foregrip steadies it */
  var B = pgFeelOf(g.def0 || g.def), F = {}, n; for (n in B) F[n] = B[n];
  if (g.att && g.att.under) { F.kick *= 0.68; F.yaw *= 0.6; F.push *= 0.8; }
  g.feel = F;
}
function gearScopeOn(g, rec, P, T, D) {                             /* a scope's glass: the eyepiece shows the zoomed view down the barrel (the code the AWP's own scope uses), the front lens is dark */
  var k = PG.k, E = D.m.ends, S = { x: P.x / k, y: P.y / k + E.rear.y, zr: P.z / k + E.rear.z, zf: P.z / k + E.front.z, r: E.rear.r * 0.82, rf: E.front.r * 0.86, mag: T.mag, ret: T.ret };
  if (!PG_SC.rt) { PG_SC.rt = new THREE.WebGLRenderTarget(512, 512); PG_SC.cam = new THREE.PerspectiveCamera(5, 1, 0.08 * k, 240); }
  var mat = new THREE.ShaderMaterial({ uniforms: { map: { value: PG_SC.rt.texture }, uOn: { value: 0 }, uEye: { value: new THREE.Vector2() }, uRet: { value: S.ret } }, vertexShader: PG_SCOPE_VS, fragmentShader: PG_SCOPE_FS, extensions: { derivatives: true } });
  var lens = new THREE.Mesh(new THREE.CircleGeometry(S.r * k, 40), mat); lens.position.set(S.x * k, S.y * k, (S.zr - 0.004) * k); g.obj.add(lens);
  var front = new THREE.Mesh(new THREE.CircleGeometry(S.rf * k, 32), new THREE.MeshBasicMaterial({ color: 0x0c1118 })); front.position.set(S.x * k, S.y * k, (S.zf + 0.004) * k); front.rotation.y = Math.PI; g.obj.add(front);
  g.scope = { S: S, lens: lens, mat: mat, c: new THREE.Vector3(S.x * k, S.y * k, S.zr * k), r: S.r * k, live: false }; rec.own.push(lens, front);
}
function gearAttach(g, kind, quiet) {                               /* put one on. quiet: the gun is being made as it was stored (no sound, and its rounds are already counted) */
  var T = GEAR_ATT[kind]; if (!T || !gearFits(g, kind)) return false;
  g.att = g.att || {}; if (g.att[T.slot]) return false;
  var P = gearSlot(g, T.slot, T.fwd), k = PG.k, D = GEAR_DATA['att:' + kind]; if (!P || !D) return false;
  var o = gearThing('att:' + kind, k * (P.small ? 0.82 : 1)); o.position.set(P.x, P.y, P.z); o.rotation.z = P.rz || 0; g.obj.add(o);
  var rec = g.att[T.slot] = { kind: kind, obj: o, own: [] }, E = D.m && D.m.ends;
  if (kind === 'sight') {                                          /* the dot only lights where your eye looks straight down the barrel, so it sits where the bullets go */
    var r = E.front.r * 0.80 * k, glass = new THREE.Mesh(new THREE.CircleGeometry(r, 24), new THREE.MeshBasicMaterial({ color: 0x8cc4e0, transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide })); glass.position.set(0, E.front.y * k, (E.front.z + 0.006) * k); glass.renderOrder = 5; o.add(glass);
    var pane = pgDotPane(new THREE.CircleGeometry(r, 24)); pane.position.set(0, E.front.y * k, (E.front.z + 0.008) * k); o.add(pane); g.dot = pane;
  } else if (T.mag) gearScopeOn(g, rec, P, T, D);
  else if (kind === 'bigmag') { g.capK = GEAR_BIG; if (!quiet && g.magIn) { g.ammo = Math.round(g.ammo * GEAR_BIG); pgAmmo(g); } }
  else if (kind === 'switch') { g.def0 = g.def; g.def = Object.create(g.def0); g.def.mode = 'auto'; g.def.rps = GEAR_AUTO; }
  else if (kind === 'laser') rec.emit = new THREE.Vector3(0, E.front.y * k, E.front.z * k).applyAxisAngle(gvA.set(0, 0, 1), P.rz || 0).add(gvB.set(P.x, P.y, P.z));
  else if (kind === 'light') rec.emit = new THREE.Vector3(0, D.m.lens[1] * k, D.m.lens[2] * k).applyAxisAngle(gvA.set(0, 0, 1), P.rz || 0).add(gvB.set(P.x, P.y, P.z));
  gearFeel(g);
  if (!quiet) { pgBeep(1100, 0.02, 0.2, 'square', 700); pgBeep(260, 0.05, 0.2, 'triangle', 180); if (g.owned && typeof shKeep === 'function') shKeep(g); }
  return true;
}
function gearDetach(g, slot) {                                      /* take one off: the gun is as it was; returns which kind it was */
  var rec = g.att && g.att[slot]; if (!rec) return null; delete g.att[slot];
  if (rec.obj.parent) rec.obj.parent.remove(rec.obj); rec.own.forEach(function (m) { if (m.parent) m.parent.remove(m); });
  if (rec.kind === 'sight') g.dot = null; else if (GEAR_ATT[rec.kind].mag) g.scope = null;
  else if (rec.kind === 'bigmag') { g.capK = 1; g.ammo = Math.floor(g.ammo / GEAR_BIG); pgAmmo(g); }
  else if (rec.kind === 'switch') { g.def = g.def0; g.def0 = null; }
  if (rec.spot && rec.spot.parent) rec.spot.parent.remove(rec.spot); if (rec.pool && rec.pool.parent) rec.pool.parent.remove(rec.pool);
  gearFeel(g); return rec.kind;
}
function gearList(g) { var out = []; if (g.att) ['top', 'muz', 'under', 'rail', 'mag', 'sw'].forEach(function (s) { if (g.att[s]) out.push(g.att[s].kind); }); return out; }
function gearKit(g) {                                               /* everything that fits, on: the vault's special crate hands its gun over like this */
  var tops = ['sight', 'scope2', 'scope4'].filter(function (kd) { return gearFits(g, kd); }), top = tops[Math.floor(Math.random() * tops.length)] || 'sight', n = 0;
  [top, 'supp', 'grip', Math.random() < 0.5 ? 'laser' : 'light', 'bigmag'].forEach(function (kd) { if (gearAttach(g, kd, true)) n++; });
  if (g.capK > 1 && g.magIn) { g.ammo = Math.round(g.def.cap * GEAR_BIG); pgAmmo(g); } return n;
}
function gearGunOk(g) { return !g.shop && !g.trader && (g.state === 'held' || g.state === 'stow' || g.state === 'rest' || g.state === 'free') && !(g.inCrate && typeof crOpen === 'function' && !crOpen(g.inCrate) && !g.inCrate.shopSpot); }
function gearSnap(h, it) {                                          /* you let go of an attachment: is it at its place on a gun? */
  var k = PG.k, kind = it.tier, T = GEAR_ATT[kind], best = null, bd = 0.11 * k, why = null;
  PG.guns.forEach(function (g) {
    if (!gearGunOk(g)) return; var near = pgPoint(g, g.mid, gvC).distanceTo(h.cur) < 0.6 * k; if (!near) return;
    if (!gearFits(g, kind)) { if (g.box && g.box.distanceToPoint(gvD.copy(h.cur).sub(g.obj.position).applyQuaternion(gqA.copy(g.obj.quaternion).invert())) < 0.06 * k) why = 'fit'; return; }
    var W = gearSlotWorld(g, kind, gvC); if (!W) return; var d = W.distanceTo(h.cur); if (d >= bd) return;
    if (g.att && g.att[T.slot]) { why = 'full'; return; }
    bd = d; best = g;
  });
  if (!best) { if (why === 'fit') pgSay('nofit', 'That doesn\'t go on this gun', T.name + ' has no place on it.'); else if (why === 'full') pgSay('attfull', 'Something is already there', 'Squeeze grip and trigger on it to pull it off first.'); return false; }
  h.pgItem = null; it.hand = null; if (it.owned && typeof shDisown === 'function') shDisown(it); crKill(it);
  gearAttach(best, kind); buzz(h, 0.8, 50); if (best.hand) buzz(best.hand, 0.5);
  pgSay('snap' + kind, T.name + ' on', kind === 'bigmag' ? 'Every magazine in this gun now holds half as much again.' : kind === 'switch' ? 'This G17 fires full auto now.' : kind === 'supp' ? 'Quieter, and no flash.' : kind === 'grip' ? 'It kicks less.' : T.mag ? 'Look through it for a ' + T.mag + 'x view.' : kind === 'sight' ? 'Look through it: the dot is where the bullet goes.' : 'It follows where the gun points.');
  return true;
}
function gearPull(h) {                                              /* grip and trigger squeezed on a part: it comes off into that hand */
  var k = PG.k, best = null, bs = null, bd = 0.085 * k;
  PG.guns.forEach(function (g) {
    if (!g.att || !gearGunOk(g) || g.hand === h) return;
    ['top', 'muz', 'under', 'rail', 'mag', 'sw'].forEach(function (s) { var rec = g.att[s]; if (!rec) return; g.obj.updateMatrixWorld(true); GEAR.box = (GEAR.box || new THREE.Box3()).setFromObject(rec.obj); var d = GEAR.box.distanceToPoint(h.cur) + 0.25 * GEAR.box.getCenter(gvC).distanceTo(h.cur); if (d < bd) { bd = d; best = g; bs = s; } });      /* (the hand on or near the part itself; nearer its middle wins) */
  });
  if (!best) return false;
  var kind = gearDetach(best, bs); if (h.pgSup) { h.pgSup.sup = null; h.pgSup = null; }
  var it = gearItem('att', kind, h.cur.x, h.cur.y, h.cur.z, 0); if (!it) return true;
  it.hand = h; it.state = 'held'; h.pgItem = it; buzz(h, 0.7, 40); pgBeep(700, 0.02, 0.2, 'square', 1000);
  if (best.owned && typeof shKeep === 'function') { shKeep(best); if (typeof shOwn === 'function') shOwn(it); }
  return true;
}
function gearRayLen(o, d, max) {                                    /* how far a beam from o along d goes before it meets the world */
  var t = max, i, u;
  if (typeof m2Ray === 'function' && typeof KP !== 'undefined') { t = Math.min(t, m2Ray(o, d, max)); u = KP.sph && KP.sph.length && KP.state !== 'dead' ? kpRay(o, d, t) : null; if (u) t = u.t; return t; }
  if (typeof mkRay === 'function' && typeof XRG !== 'undefined' && XRG.col) return Math.min(t, mkRay(o, d, max));      /* (the camp and the bazaar: the headset's own collision grid) */
  for (i = 1; i <= 80; i++) { u = i * 0.3; if (u > max) break; var y = o.y + d.y * u; if (y <= pgFloor(o.x + d.x * u, o.z + d.z * u, y + 0.3)) { t = u - 0.15; break; } }      /* (no walls known here: the floor, tables and crates) */
  if (PG.dummies && PG.dummies.length && d.z < -1e-4) { u = (PG_DUMZ - o.z) / d.z; if (u > 0 && u < t) { var x = o.x + d.x * u, yy = o.y + d.y * u; for (i = 0; i < PG.dummies.length; i++) { var dm = PG.dummies[i]; if (dm.down <= 0 && Math.abs(x - dm.x) < 0.36 * PG_DS && yy > 0.42 * PG_DS && yy < 1.5 * PG_DS) { t = u; break; } } } }
  return t;
}
function gearBeams() {                                              /* the laser's dot and the flashlight's pool of light, for the guns in your hands */
  PG.guns.forEach(function (g) {
    var rec = g.att && g.att.rail; if (!rec) return; var on = g.state === 'held';
    if (!on) { if (rec.spot) rec.spot.visible = false; if (rec.pool) rec.pool.visible = false; return; }
    gvA.copy(rec.emit).applyQuaternion(g.obj.quaternion).add(g.obj.position); gvB.set(0, 0, -1).applyQuaternion(g.obj.quaternion);
    var t = gearRayLen(gvA, gvB, 45);
    if (rec.kind === 'laser') {
      if (!rec.spot) { rec.spot = new THREE.Mesh(new THREE.CircleGeometry(1, 14), new THREE.MeshBasicMaterial({ color: 0xff2a1a, transparent: true, opacity: 0.95, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending })); rec.spot.renderOrder = 9; rec.spot.frustumCulled = false; EX.world.add(rec.spot); }
      rec.spot.visible = t < 44.5; rec.spot.position.copy(gvA).addScaledVector(gvB, t - 0.02); rec.spot.scale.setScalar(0.004 + t * 0.0016); rec.spot.lookAt(gvA);
    } else {
      if (!rec.pool) {
        if (!GEAR.poolTex) { var c = document.createElement('canvas'); c.width = c.height = 128; var x2 = c.getContext('2d'), gr = x2.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, 'rgba(255,246,214,1)'); gr.addColorStop(0.45, 'rgba(255,240,200,0.55)'); gr.addColorStop(1, 'rgba(255,236,190,0)'); x2.fillStyle = gr; x2.fillRect(0, 0, 128, 128); GEAR.poolTex = new THREE.CanvasTexture(c); }
        rec.pool = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map: GEAR.poolTex, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); rec.pool.renderOrder = 8; rec.pool.frustumCulled = false; EX.world.add(rec.pool);
      }
      rec.pool.visible = t < 30; rec.pool.position.copy(gvA).addScaledVector(gvB, Math.max(0.05, t - 0.05)); rec.pool.scale.setScalar(Math.max(0.12, t * 0.26)); rec.pool.lookAt(gvA); rec.pool.material.opacity = Math.max(0, Math.min(0.6, 0.75 - t / 40));
    }
  });
}
function gearAttStep(dt) {
  var k = PG.k, i;
  for (i = 0; i < 2; i++) {
    var h = XRG.hands[i], trig = h.tracked && button(h, 0) > 0.6, edge = trig && !GEAR.trig[i]; GEAR.trig[i] = trig;
    if (edge && h.pgGrip && !h.pgGun && !h.pgItem && !h.pgMag && !h.pgLid) gearPull(h);
    var it = h.pgItem;
    if (it && it.kind === 'att' && !it.shop && !GEAR.said['att' + it.tier]) { GEAR.said['att' + it.tier] = 1; var T = GEAR_ATT[it.tier]; pgHint('att' + it.tier, T.name, T.slot === 'top' ? 'Hold it over the top of a gun and let go.' : T.slot === 'muz' ? 'Hold it to the muzzle of a gun and let go.' : T.slot === 'under' ? 'Hold it under the front of a long gun and let go.' : T.slot === 'mag' ? 'Hold it to the foot of a gun\'s magazine and let go.' : T.slot === 'sw' ? 'Hold it to the back of a G17\'s slide and let go.' : 'Hold it to the side of a gun (under a pistol\'s barrel) and let go.'); }
  }
  PG.guns.forEach(function (g) { if (g.att && g.att.mag) g.att.mag.obj.visible = !!g.magIn; });
  gearBeams();
}

/* ================= what crates hold (his numbers, Dec 9) =================
   A big crate holds a piece of armor or a bag 1 time in 10. A small crate holds food 1 time in 3, an attachment 1 in 8, a knife 1 in 12.
   Any crate holds the G17's switch 1 time in 100. The Marks come as the idols do: mostly Mk I, Mk IV almost never. The gold karambit is never found: you buy it. */
var GEAR_LOOT = {
  food: [['fruit', 34], ['bar', 36], ['beans', 30]],
  att: [['sight', 22], ['grip', 16], ['laser', 14], ['light', 14], ['supp', 12], ['bigmag', 10], ['scope2', 8], ['scope4', 4]],
  knife: [['kitchen', 50], ['hunting', 32], ['karambit', 11], ['butterfly', 6], ['kukri', 1]],
  piece: [['armor', 40], ['helmet', 30], ['shield', 20], ['bag', 10]], mark: [[0, 60], [1, 28], [2, 10], [3, 2]], bag: [['small', 70], ['big', 30]]
};
function gearLoot(c, big, front, hasGun) {
  if (big) {
    if (Math.random() < 0.10) { var kd = crPick(GEAR_LOOT.piece); if ((kd === 'armor' && typeof vestThing !== 'function') || (kd === 'bag' && typeof mkPackThing !== 'function')) kd = 'helmet'; front.push({ gear: [kd, kd === 'bag' ? crPick(GEAR_LOOT.bag) : crPick(GEAR_LOOT.mark)] }); }
  } else {
    if (Math.random() < 1 / 3) front.push({ gear: ['food', crPick(GEAR_LOOT.food)] });
    if (Math.random() < 1 / 8) front.push({ gear: ['att', crPick(GEAR_LOOT.att)] });
    if (Math.random() < 1 / 12) { var kn = crPick(GEAR_LOOT.knife); front.push({ gear: ['knife', kn], back: !hasGun && gearWide('knife', kn) > 0.3 }); }
  }
  if (Math.random() < 0.01) front.push({ gear: ['att', 'switch'] });
}
function gearWide(kind, id) {                                       /* how much of a crate's length a thing takes, lying in it */
  var k = PG.k;
  if (kind === 'knife') return id === 'butterfly' ? 0.2 : (Math.hypot(GEAR_KNIFE[id].tip[0], GEAR_KNIFE[id].tip[1]) + 0.065) * k;
  if (kind === 'food') return id === 'fruit' ? 0.16 : id === 'beans' ? 0.12 : 0.09;
  if (kind === 'att') return 0.11;
  return kind === 'armor' ? 0.42 : kind === 'bag' ? (id === 'big' ? 0.4 : 0.3) : 0.28;
}
function gearInCrate(c, kind, id, u, v) {                           /* one of them lying in a crate, as the real thing */
  var it, o;
  if (kind === 'armor') { o = vestThing(id, VEST.ITEM); EX.world.add(o); it = crItemMake('armor', id, o, c); }
  else if (kind === 'bag') { var b = MK_BAGS[id]; o = mkPackThing('pack', b[0], b[1]); EX.world.add(o); it = crItemMake('bag', id, o, c); }
  else { it = gearItem(kind, id, 0, 0, 0, 0); if (!it) return null; it.inCrate = c; c.things.push(it); o = it.obj; }
  var lift = kind === 'knife' ? o.position.y : 0.002; crW(c, u, 0, v, o.position); o.position.y = c.y0 + c.floor + lift;
  if (kind === 'knife') o.quaternion.setFromAxisAngle(PG_Y, c.ry + Math.PI / 2).multiply(GEAR_SIDE); else o.rotation.y = c.ry + (kind === 'helmet' || kind === 'shield' || kind === 'armor' ? Math.PI : 0) + (Math.random() - 0.5) * 0.3;
  return it;
}

/* ================= the base plate's two tables: one of every attachment, knife and food; take one and another appears ================= */
GEAR.stock = [];
function gearStock(kind, id, x, y, z, yaw) { var S = { kind: kind, id: id, x: x, y: y, z: z, yaw: yaw || 0, it: null, t: 0, made: [] }; GEAR.stock.push(S); gearStockMake(S); return S; }
function gearStockMake(S) {
  var it = gearItem(S.kind, S.id, S.x, S.y, S.z, S.yaw); if (!it) return; S.it = it; S.t = 0; S.made.push(it);
  var loose = S.made.filter(function (q) { return CR.items.indexOf(q) >= 0 && !q.hand && q.state !== 'stow' && q !== it; });      /* at most two of a kind left lying about */
  while (loose.length > 2) crKill(loose.shift()); S.made = S.made.filter(function (q) { return CR.items.indexOf(q) >= 0; });
}
function gearStockStep(dt) {
  GEAR.stock.forEach(function (S) {
    var it = S.it, there = it && CR.items.indexOf(it) >= 0 && !it.hand && it.state !== 'stow' && Math.hypot(it.obj.position.x - S.x, it.obj.position.z - S.z) < 0.2;
    if (there) { S.t = 0; return; } S.t += dt; if (S.t > 1.5) gearStockMake(S);
  });
}
function gearPlateStock(top) {
  ['sight', 'scope2', 'scope4', 'supp', 'grip', 'laser', 'light', 'bigmag', 'switch'].forEach(function (id, i) { gearStock('att', id, -10.5 - 1.04 + i * 0.26, top, 0.02, 0); });
  ['kitchen', 'hunting', 'karambit', 'butterfly', 'kukri', 'gold'].forEach(function (id, i) { gearStock('knife', id, 10.5 - 1.08 + i * 0.24, top, 0.12, 0); });
  ['fruit', 'bar', 'beans'].forEach(function (id, i) { gearStock('food', id, 10.5 + 0.42 + i * 0.27, top, 0.02, 0); });
}

/* ---- the hooks into the gun code ---- */
var gearGrab0 = pgGrab;
pgGrab = function (h, o) {
  var A = PG.anchors;
  if (GEAR.knife && A && A.knife && h.cur.distanceTo(A.knife) < 0.15 * PG.k) { gearKnifeTake(h); return; }
  gearGrab0(h, o);
};
var gearLetGo0 = pgLetGo;
pgLetGo = function (h) {
  var it = h.pgItem, A = PG.anchors;
  if (it && it.item && !it.shop && !it.trader) {
    if (it.kind === 'knife' && !GEAR.knife && A && A.knife && h.cur.distanceTo(A.knife) < 0.16 * PG.k) { gearKnifeStow(h, it); return; }
    if (it.kind === 'att' && gearSnap(h, it)) return;
  }
  if (it && it.kind === 'knife') { it.tipLast = null; gearFly(it.obj, 1); }
  gearLetGo0(h);
};
var gearShoot0 = pgShoot;
pgShoot = function (g) { GEAR.quiet = !!(g.att && g.att.muz); gearShoot0(g); if (GEAR.quiet && g.flash) { g.flash.visible = false; g.flashT = 0; } GEAR.quiet = false; };
var gearPlay0 = pgPlay; pgPlay = function (key, rate, vol) { return GEAR.quiet ? gearPlay0(key, rate * 1.22, vol * 0.28) : gearPlay0(key, rate, vol); };
var gearThump0 = pgThump; pgThump = function (a) { if (!GEAR.quiet) gearThump0(a); };
var gearEcho0 = pgEcho; pgEcho = function (key, rate, a) { if (!GEAR.quiet) gearEcho0(key, rate, a); };
function gearStep(dt) {
  if (typeof XRG === 'undefined' || !XRG.on || !CR.ready) return;
  gearKnives(dt); gearEat(dt); gearAttStep(dt); if (GEAR.stock.length) gearStockStep(dt);
}
var gearStep0 = pgStep;
pgStep = function (dt) { gearStep0(dt); gearStep(dt || 0.016); };
if (window.__manual || window.__xrtest) window.__gear = { G: GEAR, item: gearItem, attach: gearAttach, detach: gearDetach, list: gearList, kit: gearKit, slot: gearSlot, slotWorld: gearSlotWorld, fits: gearFits, thing: gearThing, knives: GEAR_KNIFE, atts: GEAR_ATT, loot: gearLoot, inCrate: gearInCrate, wide: gearWide, anchor: gearKnifeAnchor };
