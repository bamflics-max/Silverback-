/* ===================================================================== */
/* What's yours, on every page (Dec 8, 2026): the camp, the bazaar and    */
/* Sanctum share this. Your storage (the save's stash) is the record;     */
/* things in the world that are yours carry their line's id. Here too:    */
/* making a real thing from a storage key, laying it down, and carrying   */
/* what's on you from one place to the next.                              */
/* ===================================================================== */
var MKS = { shelf: 0, shut: { a: 0 }, making: [], out: {}, shop: [], coins: [], pans: [], bells: [], lever: null, dial: null, pouch: null, pouchN: 0, flying: 0, shown: -1, tilt: 0, tiltV: 0, tiltPrev: 0, value: 0, inPan: [], crate: null, fillAt: 0, demo: [], seq: 1 };
var mkV1 = V(0, 0, 0), mkV2 = V(0, 0, 0), mkV3 = V(0, 0, 0), mkB = new THREE.Box3();
var MK_VESTS = [['armor', 0xa8744a, 'Vest Mk I'], ['armor', 0x6f7a48, 'Vest Mk II'], ['armorM', 0xa9b0b6, 'Vest Mk III'], ['armorM', 0x3c3f47, 'Vest Mk IV']], MK_BAGS = { small: [0.44, 0xb88f5a, 'Small bag', 'holds 6'], big: [0.62, 0x6c7850, 'Big bag', 'holds 12'] };
/* ---- the vests: four tactical vests made for this game, built round the ape's own measured torso (vest_models.js). Mk I is a soft vest, II a plate carrier, III adds side plates and padded straps, IV a collar and a belly flap. ---- */
var VEST = { geo: [], mat: [], look: [0x70777e, 0x6b754b, 0xaa9066, 0x34373b], ITEM: 1.2 };      /* (look: each one's cloth colour, for the magazine pouches that hang on it; ITEM: a vest in your hand, against its size on the body's own scale) */
function vestParts(tier) {
  if (VEST.geo[tier]) return;
  var D = VEST_DATA[tier + 1], p = new Int16Array(b64buf(D.p)), uv = new Uint16Array(b64buf(D.uv)), pos = new Float32Array(p.length), u = new Float32Array(uv.length), i;
  for (i = 0; i < p.length; i++) pos[i] = p[i] * D.q; for (i = 0; i < uv.length; i++) u[i] = uv[i] / 65535;
  var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(b64buf(D.i)), 1)); g.computeVertexNormals(); g.computeBoundingBox();
  var img = new Image(), tex = new THREE.Texture(img); img.onload = function () { tex.needsUpdate = true; }; img.src = D.tex;
  VEST.geo[tier] = g; VEST.mat[tier] = new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide });
}
function vestThing(tier, s) {                                     /* a vest. s: its size as a thing, standing on its own bottom edge; left out, it is exactly as worn, in the ape body's own space */
  vestParts(tier); var grp = new THREE.Group(), m = new THREE.Mesh(VEST.geo[tier], VEST.mat[tier]), b = VEST.geo[tier].boundingBox;
  if (s) { m.scale.setScalar(s); m.position.set(-(b.min.x + b.max.x) / 2 * s, -b.min.y * s, -(b.min.z + b.max.z) / 2 * s); }
  grp.add(m); return grp;
}
function rigThing(s) {                                            /* an ammo rig as a thing: its belt and four pouches, standing on a shelf or in your hand */
  var grp = new THREE.Group(), inner = new THREE.Group(), D = RIG_DATA, L = D.slots[0], cloth = new THREE.MeshLambertMaterial({ color: 0x6a6142 }), rim = new THREE.MeshLambertMaterial({ color: 0x3f3a28, side: THREE.DoubleSide }), i;
  inner.add(new THREE.Mesh(pgBeltGeo(), rim));
  for (i = 0; i < 4; i++) { var P = pgPouchBuild(1, cloth, rim); P.position.set(L[i][0], L[i][1], L[i][2]); P.rotation.y = L[i][3]; inner.add(P); }
  inner.scale.setScalar(s); inner.position.set(0, -(D.y - D.pouch[1] / 2 - 0.002) * s, 0.003 * s); grp.add(inner); return grp;
}
/* ---- a pack model as one small thing you can pick up (a bag), tinted ---- */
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

function mkAt(t, out) {                                          /* where a thing's middle is */
  if (t.def) return out.copy(t.mid).applyQuaternion(t.obj.quaternion).add(t.obj.position);
  if (t.item) return out.copy(t.com).applyQuaternion(t.obj.quaternion).add(t.obj.position);
  return t.obj.getWorldPosition(out);                           /* (a magazine in a chest slot hangs off its pouch) */
}
function mkOnYou(t) { return t.def ? (t.state === 'held' || t.state === 'stow') : t.item ? (!!t.hand || t.state === 'stow') : (!!t.hand || t.slot != null); }      /* (an item that is stowed: the knife on your hip) */
function mkGone(t) { return t.def ? PG.guns.indexOf(t) < 0 : t.item ? CR.items.indexOf(t) < 0 : !t.on; }
function mkLoose() {                                            /* everything that's yours and lying about: guns, idols, medkits, vests, bags, magazines */
  var out = [];
  PG.guns.forEach(function (g) { if (g.fromCrate && !g.inCrate && !mkOnYou(g) && !g.shop) out.push(g); });
  CR.items.forEach(function (it) { if (!it.inCrate && !it.hand && !it.shop && !it.coins) out.push(it); });
  PG.mags.forEach(function (m) { if (m.on && !m.hand && m.slot == null && !m.inCrate && !m.shop) out.push(m); });
  return out;
}
/* ---- what's yours. Your storage (IH_S.stash) is the record: every thing you own has a line there, { id, k } with k like 'gun:g17', 'mag:ak47',
   'armor:2', 'bag:small', 'medkit', 'idol:jade', 'gun:keeper'. A thing in the world that is yours carries that line's id (thing.owned). ---- */
function shKey(t) {
  if (t.def) return /Keeper/.test(t.def.name || '') ? 'gun:keeper' : 'gun:' + t.def.id;
  if (t.item) return t.kind === 'idol' ? 'idol:' + t.tier : t.kind === 'armor' ? 'armor:' + (t.tier + 1) : t.kind === 'bag' ? 'bag:' + t.tier : t.kind === 'medkit' ? 'medkit' : t.kind === 'rig' ? 'rig' : t.kind === 'helmet' || t.kind === 'shield' ? t.kind + ':' + (t.tier + 1) : t.kind === 'knife' || t.kind === 'food' || t.kind === 'att' ? t.kind + ':' + t.tier : null;      /* (Dec 9: 'helmet:2', 'shield:4', 'knife:kukri', 'food:beans', 'att:sight'; a gun's line also lists what is on it, a: ['sight', 'supp']) */
  return t.gun ? 'mag:' + t.kind : null;
}
function shOwn(t) { if (t.owned || t.shop || t.trader) return t.owned; var k = shKey(t); if (!k) return null; t.owned = Date.now().toString(36) + '-' + (MKS.seq++); IH_S.stash.push({ id: t.owned, k: k, at: Date.now() }); ihSave(); MKS.out[t.owned] = t; return t.owned; }
function shKeep(t) {                                              /* yours, with the rounds it holds noted down; an empty magazine isn't worth keeping */
  if (!t.def && !t.item && t.gun && t.gun.magKind !== 'shell' && t.rounds <= 0) { if (t.owned) shDisown(t); return null; }
  var id = shOwn(t); if (!id) return null;
  var r = IH_S.stash.filter(function (s) { return s.id === id; })[0];
  if (r) { if (t.def) { r.n = (t.magIn || t.magKind === 'shell') ? t.ammo : -1; var on = typeof gearList === 'function' ? gearList(t) : []; if (on.length) r.a = on; else delete r.a; } else if (!t.item) r.n = t.rounds; }
  return id;
}
function shDisown(t) { if (!t.owned) return; var id = t.owned; IH_S.stash = IH_S.stash.filter(function (s) { return s.id !== id; }); delete MKS.out[id]; t.owned = null; ihSave(); }
function shValue(t) {                                             /* what a thing is worth in a trade: idols their worth, gear its shop price, coins their count */
  if (t.coins) return t.coins;
  if (t.item) return t.kind === 'idol' ? IH.idols[t.tier] || 0 : t.kind === 'medkit' ? IH.medkit[0] : t.kind === 'bag' ? IH.bags[t.tier][0] : t.kind === 'armor' || t.kind === 'helmet' || t.kind === 'shield' ? IH.armor[t.tier][0] : t.kind === 'rig' ? IH.rig[0] : t.kind === 'knife' ? IH.knives[t.tier] || 0 : t.kind === 'food' ? IH.food[0] : t.kind === 'att' ? (t.tier === 'switch' ? IH.switchWorth * 2 : IH.attach[t.tier] || 0) : 0;
  if (t.def) { var on = 0; if (t.att) Object.keys(t.att).forEach(function (sl) { var kd = t.att[sl].kind; on += kd === 'switch' ? IH.switchWorth * 2 : IH.attach[kd] || 0; }); return (/Keeper/.test(t.def.name || '') ? IH.keeperDeagle : (IH.guns[t.def.id] || [0])[0]) + on; }
  return ihWorth(t) * 2;
}
function shName(t) { return t.coins ? ihFmt(t.coins) + ' coins' : t.def ? t.def.name : t.item ? (t.kind === 'idol' ? t.tier + ' idol' : t.kind === 'armor' ? MK_VESTS[t.tier][2] : t.kind === 'bag' ? MK_BAGS[t.tier][2] : t.kind === 'rig' ? 'ammo rig' : typeof gearName === 'function' && /^(helmet|shield|knife|food|att)$/.test(t.kind) ? gearName(t.kind, t.tier) : t.kind) : (t.gun.magKind === 'shell' ? 'shell' : t.gun.def.name + ' magazine'); }
function shKeeperDef() { var d = crDef('deagle'), o = {}; Object.keys(d).forEach(function (k) { o[k] = d[k]; }); o.name = "The Keeper's Desert Eagle"; o.dmg = Math.round(d.dmg * 1.25); return o; }
/* make the real thing for a storage key, lying at (x, y, z); cb(thing) once it exists (a gun's model arrives a moment later) */
function shMake(key, x, y, z, cb, n, a) {                        /* n: the rounds it holds (a gun's: -1 for no magazine in it); left out, it's full. a: the attachments on a gun */
  var p = key.split(':'), kind = p[0], id = p[1], spot = mkSpot(x, y, z), t = null, o;
  if (kind === 'gun') { var def = id === 'keeper' ? shKeeperDef() : crDef(id); if (!def) return; pgMakeGun(def, x, y, z, { crate: spot, ry: 0 }); MKS.making.push({ spot: spot, cb: cb, n: n, a: a }); return; }
  if (kind === 'mag') { var tpl = crTable(id); if (!tpl || !tpl.magTpl) return; t = pgMakeMag(tpl, tpl.magKind === 'shell' ? 1 : n == null ? undefined : n); t.obj.quaternion.copy(PG_FLAT); t.obj.position.set(x, y + 0.03, z); t.rest = false; t.life = 90; }
  else if (kind === 'rig') { o = rigThing(VEST.ITEM); o.position.set(x, y + 0.002, z); EX.world.add(o); t = crItemMake('rig', 0, o, null); }
  else if (kind === 'armor') { o = vestThing(+id - 1, VEST.ITEM); o.position.set(x, y + 0.002, z); EX.world.add(o); t = crItemMake('armor', +id - 1, o, null); }
  else if (kind === 'bag') { var b = MK_BAGS[id]; o = mkPackThing('pack', b[0], b[1]); o.position.set(x, y + 0.002, z); EX.world.add(o); t = crItemMake('bag', id, o, null); }
  else if (kind === 'medkit') { t = crMedkit(spot, 0, 0); t.inCrate = null; }
  else if (kind === 'idol') { t = crIdol(spot, id, 0, 0); t.inCrate = null; }
  else if (kind === 'helmet' || kind === 'shield') t = gearItem(kind, +id - 1, x, y, z, 0);
  else if (kind === 'knife' || kind === 'food' || kind === 'att') t = gearItem(kind, id, x, y, z, 0);
  if (t && cb) cb(t);
}
/* ---- lay a thing down flat at a spot (a gun on its side, an idol standing) ---- */
function shLay(t, x, y, z, yaw) {
  if (t.def) { t.obj.quaternion.setFromAxisAngle(PG_Y, yaw || 0).multiply(PG_FLAT); mkV1.copy(t.mid).applyQuaternion(t.obj.quaternion); t.obj.position.set(x - mkV1.x, y + t.thick / 2 + 0.004, z - mkV1.z); t.state = 'rest'; t.vel.set(0, 0, 0); t.w.set(0, 0, 0); return; }
  var o = t.obj; if (!t.item) o.quaternion.setFromAxisAngle(PG_Y, yaw || 0).multiply(PG_FLAT);
  o.position.set(0, 0, 0); o.updateMatrixWorld(true); mkB.setFromObject(o);
  o.position.set(x - (mkB.min.x + mkB.max.x) / 2, y + 0.003 - mkB.min.y, z - (mkB.min.z + mkB.max.z) / 2); if (t.item) t.state = 'rest'; else t.rest = true; t.vel.set(0, 0, 0); t.w.set(0, 0, 0);
}
function shOnYou() {                                              /* what you're carrying: in your hands, on your chest and hip, in your magazine slots */
  var out = []; if (PG.chest) out.push(PG.chest); if (PG.hip) out.push(PG.hip); if (typeof GEAR !== 'undefined' && GEAR.knife) out.push(GEAR.knife);
  XRG.hands.forEach(function (h) { if (h.pgGun) out.push(h.pgGun); if (h.pgItem) out.push(h.pgItem); if (h.pgMag) out.push(h.pgMag); });
  PG.slots.forEach(function (S) { if (S.m) out.push(S.m); });
  return out.filter(function (t, i) { return !t.shop && !t.trader && !t.coins && out.indexOf(t) === i; });
}
function shLeave() {                                              /* walking off to another place: what you carry is yours, and comes with you */
  if (typeof XRG === 'undefined' || !XRG.on) return;
  IH_S.carry = shOnYou().map(function (t) { return shKeep(t); }).filter(function (id) { return !!id; }); ihSave();
}
function shArrive() {                                             /* ...and here it is again: guns where you carry them, magazines in your slots, the rest at your feet */
  var list = IH_S.carry || [], A = { x: MKS.head.x, y: MKS.head.y - 0.44, z: MKS.head.z, yaw: MKS.bodyYaw || 0 }, n = 0; IH_S.carry = []; if (list.length) ihSave();
  list.forEach(function (id) {
    var r = IH_S.stash.filter(function (s) { return s.id === id; })[0]; if (!r || MKS.out[id]) return; MKS.out[id] = true;      /* (on its way: nothing else should make it meanwhile) */
    var u = (n % 4 - 1.5) * 0.3, v = 0.7 + Math.floor(n / 4) * 0.3; n++;
    shMake(r.k, A.x + Math.sin(A.yaw) * v + Math.cos(A.yaw) * u, A.y, A.z + Math.cos(A.yaw) * v - Math.sin(A.yaw) * u, function (t) {
      t.owned = id; MKS.out[id] = t;
      if (t.def) { var slot = pgSlotOf(t); if (!(slot === 'hip' ? PG.hip : PG.chest)) { t.state = 'stow'; if (slot === 'hip') PG.hip = t; else PG.chest = t; } }
      else if (t.item && t.kind === 'knife' && typeof GEAR !== 'undefined' && !GEAR.knife) { t.state = 'stow'; GEAR.knife = t; }      /* (a knife: back on your left hip) */
      else if (!t.item && t.gun.magKind !== 'shell' && IH_S.worn && IH_S.worn.rig) {      /* (magazines into your rig's pouches, if you have a rig on) */
        for (var i = 0; i < 4; i++) { var S = PG.slots[i]; if (S.m || S.shells) continue; S.m = t; t.slot = i; t.rest = true; var P = pgSlotPouch(i); P.add(t.obj); t.obj.scale.setScalar(CR_SLOT_SC); t.obj.quaternion.identity(); pgSlotOff(t.gun, t.obj.position); break; }
      }
    }, r.n, r.a);
  });
  if (list.length && !/from=(raid|dead)/.test(location.search)) toast('You brought ' + list.length + (list.length === 1 ? ' thing' : ' things') + ' with you', 3, 'Guns where you carry them, the rest at your feet.');
}
function shStep(dt) {
  if (!CR.ready) return;
  for (var i = MKS.making.length - 1; i >= 0; i--) {                /* guns ordered by shMake that have arrived */
    var M = MKS.making[i], g = PG.guns.filter(function (q) { return q.inCrate === M.spot; })[0]; if (!g) continue;
    g.inCrate = null; g.placed = true; g.state = 'rest'; MKS.making.splice(i, 1);
    if (M.a && typeof gearAttach === 'function') M.a.forEach(function (kd) { gearAttach(g, kd, true); });      /* what was on it when it was stored (before its rounds: they were counted with a bigger magazine on) */
    if (M.n != null) { if (M.n < 0) { g.magIn = false; g.ammo = 0; g.magMeshes.forEach(function (q) { q.visible = false; }); } else g.ammo = M.n; }
    if (M.cb) M.cb(g);
  }
  if (typeof XRG !== 'undefined' && XRG.on && !MKS.arrived) { MKS.arrived = true; shArrive(); }
}

/* ---- every frame, after the gun code: where your head is and which way your body faces (the pouch, your vest and bag hang off these), then the arrivals ---- */
function ownStep(dt) {
  if (typeof XRG !== 'undefined' && XRG.on) {
    MKS.head = MKS.head || V(0, 0, 0); toWorld(XRG.headLocal, MKS.head);
    var hy = XRG.yaw, f = mkV3.set(0, 0, -1).applyQuaternion(XRG.headQ), yaw = Math.atan2(f.x * Math.cos(hy) + f.z * Math.sin(hy), -f.x * Math.sin(hy) + f.z * Math.cos(hy));
    MKS.bodyYaw = MKS.bodyYaw == null ? yaw : MKS.bodyYaw + Math.atan2(Math.sin(yaw - MKS.bodyYaw), Math.cos(yaw - MKS.bodyYaw)) * Math.min(1, dt * 3);
  }
  shStep(dt); if (typeof wearStep === 'function') wearStep(dt);
}
var ownPg0 = pgStep;
pgStep = function (dt) { ownPg0(dt); ownStep(dt || 0.016); };
