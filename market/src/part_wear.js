/* ===================================================================== */
/* What you wear (Dec 8, 2026), on every page.                            */
/*  - A vest: let go of it against your chest and it's on. It cuts the    */
/*    damage you take by its Mark's share (13, 23, 33, 43%). Hold grip at */
/*    your chest with an empty hand for a moment to take it off (a hold,  */
/*    so reaching for a magazine never strips it by accident).            */
/*  - A bag: let go of it behind your shoulder and it's on your back.     */
/*    After that, anything you let go of behind your shoulder goes in     */
/*    (6 things in the small one, 12 in the big one). Reach back and      */
/*    squeeze grip to take the last thing out; hold grip there to take an */
/*    empty bag off.                                                      */
/*  - An ammo rig (Dec 9): four slim magazine pouches across your chest. */
/*    You buy it; without one a spare magazine rides in a hand or         */
/*    your bag. It goes on at your chest like a vest. To take it off,     */
/*    empty it and hold grip on one of its pouches.                       */
/*  - A helmet and a face shield (Dec 9): let go of a helmet at your     */
/*    head and it's on; a face shield clips onto a helmet (it needs one). */
/*    Both take their Mark's share off a hit to the head, one after the   */
/*    other; the vest only covers your body now. You can't see your own   */
/*    helmet (your own head is folded away, as in Gorilla Tag); a shield  */
/*    shows as a faint glass edge round your view. Hold grip at your head */
/*    to take the shield off, then the helmet.                            */
/*  What you wear and what's in your bag is yours (it's in your save),    */
/*  goes with you from place to place, and is lost if you die in a raid.  */
/* ===================================================================== */
var WEAR = { vest: null, bag: null, rig: null, helmet: null, shield: null, edge: null, gv: null, gb: null, ready: false, prev: [null, null], grip: [false, false], hold: [0, 0], holdK: [null, null], C: V(0, 0, 0), B: V(0, 0, 0), F: V(0, 0, -1), sh: null };
function wearRec(id) { return IH_S.stash.filter(function (r) { return r.id === id; })[0]; }
function wearSave() { IH_S.worn = { vest: WEAR.vest ? WEAR.vest.id : null, bag: WEAR.bag ? WEAR.bag.id : null, rig: WEAR.rig ? WEAR.rig.id : null, helmet: WEAR.helmet ? WEAR.helmet.id : null, shield: WEAR.shield ? WEAR.shield.id : null, items: WEAR.bag ? WEAR.bag.items.slice() : [] }; ihSave(); }
function wearIds() { var ids = []; if (WEAR.vest) ids.push(WEAR.vest.id); if (WEAR.rig) ids.push(WEAR.rig.id); if (WEAR.helmet) ids.push(WEAR.helmet.id); if (WEAR.shield) ids.push(WEAR.shield.id); if (WEAR.bag) { ids.push(WEAR.bag.id); ids = ids.concat(WEAR.bag.items); } return ids; }      /* everything you have on, and what's in the bag */
PG.rigOff = !(IH_S.worn && IH_S.worn.rig);                          /* (until the save says you have a rig on, there are no pouches) */
function wearShow(old, g) { if (old && old.parent) old.parent.remove(old); if (g) { g.visible = false; g.userData.hung = false; EX.world.add(g); } return g; }
function wearBody() {                                             /* your own ape body, once it has loaded: where its shoulders are (in its own space) */
  if (WEAR.sh || typeof APE === 'undefined' || !APE.ready || !APE.root || !APE.B) return WEAR.sh;
  var L = APE.B.Left_arm_start_05, R = APE.B.Right_Arm_Start_020; if (!L || !R) return null;
  APE.root.updateMatrixWorld(true);
  var a = APE.root.worldToLocal(L.getWorldPosition(new THREE.Vector3())), b = APE.root.worldToLocal(R.getWorldPosition(new THREE.Vector3()));
  WEAR.span = a.distanceTo(b); WEAR.sh = a.add(b).multiplyScalar(0.5); return WEAR.sh;
}
var WEAR_FIT = { bag: { small: 0.4, big: 0.52 } };      /* (the bag's size on the back) */
function wearHang(g, kind, what) {                                /* onto the body (it faces its own +z): the vest around the torso, the bag on the back, its top at the shoulders */
  var sh = wearBody(); if (!sh || !g || g.userData.hung) return !!(g && g.userData.hung);
  var m = g.children[0], F;
  if (kind === 'vest') { g.scale.setScalar(1); g.rotation.set(0, 0, 0); g.position.set(0, 0, 0); }                                  /* (the vests were built in this body's own space: they go on as they are) */
  else { F = WEAR_FIT.bag[what]; g.scale.setScalar(F); g.rotation.set(0, Math.PI, 0); g.position.set(0, Math.max(0.157, sh.y + 0.025 - 0.5 * F), -0.118 - 0.14 * F); }      /* (its foot no lower than the floor the ape stands sunk in: the big bag rises behind your head instead) */
  APE.root.add(g); g.userData.hung = true; g.visible = true; m.frustumCulled = false; return true;
}
function wearRig() {                                              /* the pouches follow what you wear: there at all only with a rig on; on the vest's front and in its cloth's colour when there's a vest under them */
  if (typeof PG === 'undefined') return; var on = !!WEAR.vest, col = on ? VEST.look[WEAR.vest.tier] : 0x6a6142, i;
  PG.rigOff = !WEAR.rig; PG.rigState = on ? WEAR.vest.tier + 1 : 0;
  for (i = 0; i < 4; i++) { var Pch = PG.slots[i] && PG.slots[i].pouch; if (Pch && Pch.children[0]) Pch.children[0].material.color.setHex(col); }
  PG.rimCol = on ? new THREE.Color(col).multiplyScalar(0.7).getHex() : 0;
  WEAR.rigSet = !!(PG.slots[0] && PG.slots[0].pouch);
}
function wearRigEmpty() { for (var i = 0; i < 4; i++) if (PG.slots[i].m || PG.slots[i].shells) return false; return true; }
function wearAtRig(p, r) { var A = PG.anchors; if (!A || !A.slots) return false; for (var i = 0; i < 4; i++) if (p.distanceTo(A.slots[i]) < r * XRG.k) return true; return false; }
function wearBack(p) {                                            /* is that point over your shoulder: behind your head, about shoulder to crown high */
  var H = MKS.head, k = XRG.k, dx = p.x - H.x, dz = p.z - H.z, back = -(dx * WEAR.F.x + dz * WEAR.F.z), dy = p.y - H.y;
  return back > 0.12 * k && dx * dx + dz * dz < 0.2 * k * k && dy > -0.24 * k && dy < 0.3 * k;
}
function wearVestOn(id, tier) { WEAR.vest = { id: id, tier: tier }; MKS.out[id] = true; WEAR.gv = wearShow(WEAR.gv, vestThing(tier)); wearRig(); }
function wearBagOn(id, size) { WEAR.bag = { id: id, size: size, items: [], cap: size === 'big' ? 12 : 6 }; MKS.out[id] = true; var b = MK_BAGS[size]; WEAR.gb = wearShow(WEAR.gb, mkPackThing('pack', 1, b[1])); WEAR.gb.userData.what = size; }
function wearRigOn(id) { WEAR.rig = { id: id }; MKS.out[id] = true; wearRig(); }
function wearHead(p) {                                            /* is that point at your head: round your eyes and crown, not behind you (that's the bag's place) */
  var H = MKS.head, k = XRG.k, dy = p.y - H.y; return !wearBack(p) && dy > -0.11 * k && dy < 0.22 * k && Math.hypot(p.x - H.x, p.z - H.z) < 0.2 * k;
}
function wearHelmetOn(id, tier) { WEAR.helmet = { id: id, tier: tier }; MKS.out[id] = true; }
function wearShieldOn(id, tier) { WEAR.shield = { id: id, tier: tier }; MKS.out[id] = true; wearEdge(); }
function wearEdge() {                                             /* a face shield in your own view: only a faint edge of glass, low and to the sides (his pick) */
  if (typeof XRG === 'undefined' || !XRG.cam) return;
  if (!WEAR.edge) {
    var pts = [], n = 40, i, w = 0.128, top = 0.035, low = -0.105, d = -0.135, r = 0.058, P = [], idx = [], pos = [];      /* (about 43 degrees out to each side and 31 down: at the rim of what a Quest shows, not across the middle of it) */
    for (i = 0; i <= n; i++) {                                     /* down one side, round under your eyes, up the other: a rounded U */
      var t = i / n, x, y;
      if (t < 0.25) { x = -w; y = top + (low + r - top) * (t / 0.25); } else if (t > 0.75) { x = w; y = low + r + (top - low - r) * ((t - 0.75) / 0.25); }
      else { var a = (t - 0.25) / 0.5, cx = -w + r + (2 * w - 2 * r) * Math.max(0, Math.min(1, (a - 0.14) / 0.72)); x = cx; y = low; if (a < 0.14) { var q = a / 0.14 * Math.PI / 2; x = -w + r - r * Math.cos(q); y = low + r - r * Math.sin(q); } else if (a > 0.86) { var q2 = (1 - a) / 0.14 * Math.PI / 2; x = w - r + r * Math.cos(q2); y = low + r - r * Math.sin(q2); } }
      P.push([x, y, d - 0.04 * (1 - Math.abs(x) / w)]);
    }
    for (i = 0; i <= n; i++) { var p0 = P[i], th = 0.0035; pos.push(p0[0] * 1.0, p0[1], p0[2], p0[0] * (1 - th / w * 1.6), p0[1] + th, p0[2]); if (i < n) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
    WEAR.edge = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xcfe6f2, transparent: true, opacity: 0.2, depthTest: false, depthWrite: false, side: THREE.DoubleSide })); WEAR.edge.renderOrder = 30; WEAR.edge.frustumCulled = false; XRG.cam.add(WEAR.edge);
  }
  WEAR.edge.visible = !!WEAR.shield;
}
function wearLoad() {                                            /* what the save says you have on */
  var W = IH_S.worn || {}, r;
  if (W.rig && (r = wearRec(W.rig)) && r.k === 'rig') wearRigOn(r.id); else wearRig();
  if (W.vest && (r = wearRec(W.vest)) && /^armor:/.test(r.k)) wearVestOn(r.id, +r.k.split(':')[1] - 1);
  if (W.helmet && (r = wearRec(W.helmet)) && /^helmet:/.test(r.k)) wearHelmetOn(r.id, +r.k.split(':')[1] - 1);
  if (WEAR.helmet && W.shield && (r = wearRec(W.shield)) && /^shield:/.test(r.k)) wearShieldOn(r.id, +r.k.split(':')[1] - 1);
  if (W.bag && (r = wearRec(W.bag)) && /^bag:/.test(r.k)) { wearBagOn(r.id, r.k.split(':')[1]); WEAR.bag.items = (W.items || []).filter(function (id) { return !!wearRec(id); }); WEAR.bag.items.forEach(function (id) { MKS.out[id] = true; }); }
}
function wearGone(t) { if (t.def || t.item) crKill(t); else pgKillMag(t); }
function wearGive(key, id, h) {                                   /* a stored thing, made real in that hand */
  var rec = wearRec(id);
  shMake(key, h.cur.x, h.cur.y, h.cur.z, function (t) {
    t.owned = id; MKS.out[id] = t;
    if (h.tracked && h.pgGrip && !h.pgGun && !h.pgItem && !h.pgMag) {
      if (t.def) pgTake(h, t); else if (t.item) { t.hand = h; t.state = 'held'; t.inCrate = null; h.pgItem = t; } else { t.hand = h; t.armed = false; t.rest = false; t.sleep = 0; t.life = 25; t.inCrate = null; h.pgMag = t; }
    } else if (t.def || t.item) t.state = 'free'; else t.rest = false;
  }, rec ? rec.n : undefined, rec ? rec.a : undefined);
}
function wearLetGo(th, h) {                                       /* something just left that hand: onto your chest, onto your back, or into your bag? */
  if (!th || mkGone(th) || th.shop || th.trader || th.coins || mkOnYou(th)) return;
  var p = h.cur, k = XRG.k;
  if (th.item && th.kind === 'armor' && p.distanceTo(WEAR.C) < 0.17 * k && !wearBack(p)) {
    var id = shOwn(th); if (!id) return; var old = WEAR.vest; wearGone(th); wearVestOn(id, th.tier);
    if (old) { delete MKS.out[old.id]; shMake('armor:' + (old.tier + 1), p.x, p.y, p.z, function (t) { t.owned = old.id; MKS.out[old.id] = t; t.state = 'free'; }); }      /* the one you had on drops */
    wearSave(); buzz(h, 0.6); pgBeep(420, 0.07, 0.16, 'triangle', 300); toast(MK_VESTS[th.tier][2] + ' on', 3.2, 'It takes ' + Math.round(IH.cut[th.tier] * 100) + '% off every hit. Hold grip at your chest to take it off.'); return;
  }
  if (th.item && th.kind === 'rig' && !wearBack(p) && (p.distanceTo(WEAR.C) < 0.17 * k || wearAtRig(p, 0.13))) {
    if (WEAR.rig) { pgSay('rigon', 'You already have a rig on', 'One is all you can wear.'); return; }
    var rid = shOwn(th); if (!rid) return; wearGone(th); wearRigOn(rid); wearSave(); buzz(h, 0.6); pgBeep(420, 0.07, 0.16, 'triangle', 300);
    toast('Ammo rig on', 3.4, 'Four pouches on your chest. Let go of a magazine over one to keep it there.'); return;
  }
  if (th.item && th.kind === 'helmet' && wearHead(p)) {
    var hid = shOwn(th); if (!hid) return; var oh = WEAR.helmet; wearGone(th); wearHelmetOn(hid, th.tier);
    if (oh) { delete MKS.out[oh.id]; shMake('helmet:' + (oh.tier + 1), p.x, p.y, p.z, function (t) { t.owned = oh.id; MKS.out[oh.id] = t; t.state = 'free'; }); }      /* the one you had on drops (a shield stays clipped on: it fits them all) */
    wearSave(); buzz(h, 0.6); pgBeep(420, 0.07, 0.16, 'triangle', 300); toast('Helmet Mk ' + ['I', 'II', 'III', 'IV'][th.tier] + ' on', 3.4, 'It takes ' + Math.round(IH.cut[th.tier] * 100) + '% off a hit to the head. Hold grip at your head to take it off.'); return;
  }
  if (th.item && th.kind === 'shield' && wearHead(p)) {
    if (!WEAR.helmet) { pgSay('needhelmet', 'A face shield clips onto a helmet', 'Put a helmet on first.'); return; }
    var sid = shOwn(th); if (!sid) return; var os = WEAR.shield; wearGone(th); wearShieldOn(sid, th.tier);
    if (os) { delete MKS.out[os.id]; shMake('shield:' + (os.tier + 1), p.x, p.y, p.z, function (t) { t.owned = os.id; MKS.out[os.id] = t; t.state = 'free'; }); }
    wearSave(); buzz(h, 0.6); pgBeep(420, 0.07, 0.16, 'triangle', 300); toast('Face shield Mk ' + ['I', 'II', 'III', 'IV'][th.tier] + ' on', 3.4, 'With your helmet, ' + Math.round((1 - (1 - IH.cut[WEAR.helmet.tier]) * (1 - IH.cut[th.tier])) * 100) + '% off a hit to the head.'); return;
  }
  if (!wearBack(p)) return;
  if (th.item && th.kind === 'bag') {
    if (WEAR.bag && WEAR.bag.items.length) { pgSay('bagfull', 'Empty the bag on your back first', 'Then you can swap bags.'); return; }
    var bid = shOwn(th); if (!bid) return; var ob = WEAR.bag; wearGone(th); wearBagOn(bid, th.tier);
    if (ob) { delete MKS.out[ob.id]; shMake('bag:' + ob.size, p.x, p.y, p.z, function (t) { t.owned = ob.id; MKS.out[ob.id] = t; t.state = 'free'; }); }
    wearSave(); buzz(h, 0.6); pgBeep(420, 0.07, 0.16, 'triangle', 300); toast(MK_BAGS[th.tier][2] + ' on your back', 3.2, 'Let go of things behind your shoulder to pack them. Reach back and grab to take one out.'); return;
  }
  var Bg = WEAR.bag; if (!Bg) return;
  if (Bg.items.length >= Bg.cap) { pgSay('bagfull', 'Your bag is full', Bg.cap + ' things is all it holds.'); pgBeep(200, 0.06, 0.14, 'square'); return; }
  var sid = shKeep(th); if (!sid) { if (!th.def && !th.item) pgSay('emptymag', 'That magazine is empty', 'It isn\'t worth packing.'); return; } var nm = shName(th); wearGone(th); MKS.out[sid] = true; Bg.items.push(sid); wearSave();
  buzz(h, 0.45); pgBeep(380, 0.05, 0.14, 'triangle', 280); pgSay('packed' + Bg.items.length, 'Packed: ' + nm, Bg.items.length + ' of ' + Bg.cap + ' in your bag.');
}
function wearGrab(h) {                                            /* an empty hand squeezing at your back: the last thing packed comes out */
  var Bg = WEAR.bag; if (!Bg || !Bg.items.length || !wearBack(h.cur)) return false;
  var id = Bg.items.pop(), r = wearRec(id); wearSave(); if (r) { MKS.out[id] = true; wearGive(r.k, id, h); buzz(h, 0.4); pgBeep(330, 0.03, 0.14, 'triangle'); } return true;
}
function wearHoldAt(h) {                                          /* what a held, empty-handed grip here would take off: an empty bag over your shoulder, an empty rig at its pouches, a vest at your chest */
  return WEAR.bag && !WEAR.bag.items.length && wearBack(h.cur) ? 'bag' : WEAR.rig && wearRigEmpty() && wearAtRig(h.cur, 0.075) ? 'rig' : WEAR.vest && h.cur.distanceTo(WEAR.C) < 0.15 * XRG.k ? 'vest' : WEAR.shield && wearHead(h.cur) ? 'shield' : WEAR.helmet && wearHead(h.cur) ? 'helmet' : null;      /* (at your head: the shield comes off before the helmet it's clipped to) */
}
function wearOff(what, h) {                                       /* held long enough: it comes off into that hand */
  if (what === 'vest') { var v = WEAR.vest; WEAR.vest = null; WEAR.gv = wearShow(WEAR.gv, null); wearRig(); MKS.out[v.id] = true; wearSave(); wearGive('armor:' + (v.tier + 1), v.id, h); }
  else if (what === 'shield') { var sd = WEAR.shield; WEAR.shield = null; wearEdge(); MKS.out[sd.id] = true; wearSave(); wearGive('shield:' + (sd.tier + 1), sd.id, h); }
  else if (what === 'helmet') { var hm = WEAR.helmet; WEAR.helmet = null; MKS.out[hm.id] = true; wearSave(); wearGive('helmet:' + (hm.tier + 1), hm.id, h); }
  else if (what === 'rig') { var rg = WEAR.rig; WEAR.rig = null; wearRig(); MKS.out[rg.id] = true; wearSave(); wearGive('rig', rg.id, h); }
  else { var bid = WEAR.bag.id, size = WEAR.bag.size; WEAR.bag = null; WEAR.gb = wearShow(WEAR.gb, null); MKS.out[bid] = true; wearSave(); wearGive('bag:' + size, bid, h); }
  buzz(h, 0.6); pgBeep(300, 0.06, 0.15, 'triangle', 420);
}
function wearDie() {                                              /* dead in a raid: what you had on, and what was in the bag, is gone */
  var ids = wearIds();
  IH_S.stash = IH_S.stash.filter(function (r) { return ids.indexOf(r.id) < 0; }); ids.forEach(function (id) { delete MKS.out[id]; });
  WEAR.vest = null; WEAR.bag = null; WEAR.rig = null; WEAR.helmet = null; WEAR.shield = null; wearEdge(); WEAR.gv = wearShow(WEAR.gv, null); WEAR.gb = wearShow(WEAR.gb, null); wearRig(); wearSave(); return ids.length;
}
function wearStep(dt) {
  if (typeof XRG === 'undefined' || !XRG.on || !CR.ready || !MKS.head) return;
  if (!WEAR.ready) { WEAR.ready = true; wearLoad(); }
  var H = MKS.head, k = XRG.k, f = WEAR.F.set(0, 0, -1).applyQuaternion(XRG.headQ).applyAxisAngle(PG_Y, XRG.yaw); f.y = 0; if (f.lengthSq() < 1e-4) f.set(0, 0, -1); f.normalize();
  var yaw = Math.atan2(f.x, f.z);
  if (PG.anchors && PG.anchors.chest) WEAR.C.copy(PG.anchors.chest); else WEAR.C.set(H.x + f.x * 0.13 * k, H.y - 0.25 * k, H.z + f.z * 0.13 * k);      /* your chest: where a gun stows, and where the vest goes on */
  WEAR.B.set(H.x - f.x * 0.22 * k, H.y - 0.02 * k, H.z - f.z * 0.22 * k);                                                                      /* over your shoulder: the middle of it */
  if (WEAR.gv && !wearHang(WEAR.gv, 'vest')) { WEAR.gv.visible = true; WEAR.gv.scale.setScalar(k); WEAR.gv.rotation.y = yaw; WEAR.gv.position.set(H.x - f.x * 0.093 * k, H.y - 0.493 * k, H.z - f.z * 0.093 * k); }      /* (no ape body loaded: it hangs under your eyes instead, where the body would be) */
  if (!WEAR.rigSet) wearRig(); if (WEAR.shield && !WEAR.edge) wearEdge();
  if (WEAR.gb && !wearHang(WEAR.gb, 'bag', WEAR.gb.userData.what)) { WEAR.gb.visible = true; WEAR.gb.scale.setScalar(0.45 * k); WEAR.gb.position.set(H.x - f.x * 0.19 * k, H.y - 0.42 * k, H.z - f.z * 0.19 * k); WEAR.gb.rotation.y = yaw + Math.PI; }
  XRG.hands.forEach(function (h, i) {
    var cur = h.pgGun || h.pgItem || h.pgMag || null, prev = WEAR.prev[i], grip = !!h.pgGrip, edge = grip && !WEAR.grip[i], o = XRG.hands[1 - i]; WEAR.grip[i] = grip;
    if (prev && cur !== prev && o.pgGun !== prev && o.pgItem !== prev && o.pgMag !== prev) wearLetGo(prev, h);
    if (cur && cur.item && !cur.shop && !cur.trader) { if (cur.kind === 'armor' && !WEAR.vest) pgHint('wearVest', 'A vest', 'Hold it to your chest and let go to put it on.'); else if (cur.kind === 'bag' && !WEAR.bag) pgHint('wearBag', 'A bag', 'Let go of it behind your shoulder to wear it on your back.'); else if (cur.kind === 'rig' && !WEAR.rig) pgHint('wearRig', 'An ammo rig', 'Hold it to your chest and let go to put it on.'); else if (cur.kind === 'helmet' && !WEAR.helmet) pgHint('wearHelmet', 'A helmet', 'Hold it to your head and let go to put it on.'); else if (cur.kind === 'shield' && !WEAR.shield) pgHint('wearShield', 'A face shield', WEAR.helmet ? 'Hold it to your face and let go: it clips onto your helmet.' : 'It clips onto a helmet. Put a helmet on first.'); }
    var free = grip && h.tracked && !cur && !h.pgLid && !h.pgSup && !(MKS.lever && MKS.lever.hand === h);
    if (edge && free && wearGrab(h)) { WEAR.holdK[i] = 'took'; }
    else if (free && WEAR.holdK[i] !== 'took') {
      var at = wearHoldAt(h);
      if (edge) { WEAR.holdK[i] = at; WEAR.hold[i] = 0; }                                      /* the hold has to start there, empty-handed */
      else if (at && at === WEAR.holdK[i]) { WEAR.hold[i] += dt; if (WEAR.hold[i] > 0.2) buzz(h, 0.12); if (WEAR.hold[i] >= (at === 'rig' ? 1.1 : 0.7)) { WEAR.holdK[i] = 'took'; wearOff(at, h); } }      /* (the rig takes a longer hold: reaching for a magazine that isn't there mustn't strip it) */
      else WEAR.holdK[i] = null;
    }
    if (!grip) { WEAR.holdK[i] = null; WEAR.hold[i] = 0; }
    WEAR.prev[i] = h.pgGun || h.pgItem || h.pgMag || null;
  });
}
if (typeof hlHurt === 'function') {                                /* where you can be hurt: a vest takes its share */
  var wearHurt0 = hlHurt;
  /* part: 'head' or 'body' (left out: your body). A helmet and a face shield each take their Mark's share off a hit to the head, one after the other (Mk IV and Mk IV together: about two thirds off); the vest covers your body only (Dec 9, his pick) */
  hlHurt = function (dmg, kick, part) {
    if (part === 'head') { if (WEAR.helmet) dmg *= 1 - IH.cut[WEAR.helmet.tier]; if (WEAR.shield) dmg *= 1 - IH.cut[WEAR.shield.tier]; }
    else if (WEAR.vest) dmg *= 1 - IH.cut[WEAR.vest.tier];
    return wearHurt0(dmg, kick, part);
  };
}
if (window.__manual || window.__xrtest) { window.__wear = WEAR; window.__wearOn = { vest: wearVestOn, bag: wearBagOn, rig: wearRigOn, rigOff: function () { WEAR.rig = null; wearRig(); }, helmet: wearHelmetOn, shield: wearShieldOn, head: wearHead }; }
