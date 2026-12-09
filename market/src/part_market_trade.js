/* ===================================================================== */
/* The bazaar's trade, step two (Dec 8, 2026).                            */
/*  - Coins in your hand: squeeze grip on the pouch at your left hip and  */
/*    you pull out a tied bundle of coins. Trigger makes it bigger, A or  */
/*    X smaller. Coins only leave your pouch when a trade is shaken on;   */
/*    a bundle left lying about goes back by itself.                      */
/*  - Trade tables under the arches: each trader lays up to six things    */
/*    on their own side (six squares each), then they shake hands over    */
/*    the middle and hold for two seconds. Coins lose a 5% fee on the     */
/*    way. Until the game is online a practice trader stands at the       */
/*    third table, with a new offer each time.                            */
/*  - Stalls round the fountain: slap a stall's card twice to rent it     */
/*    for 1,000 coins, once, for good. Lay what you want to sell on its   */
/*    low bench; hold a thing near your stall and trigger / A or X set    */
/*    its asking price. Stand at it and practice customers come by: they  */
/*    buy what's fairly priced (5% fee), and tell you when it isn't.      */
/* ===================================================================== */
var MKT = { bundles: [], T: null, C: null, broker: null, cust: null, deal: 0, labels: [], held: null, stallSlap: {}, pricing: false };
var MK_STEPS = [100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000, 200000, 500000, 1000000, 2000000, 5000000, 10000000];
var MK_ASK = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8];
var MK_DEALS = [['idol:jade'], ['gun:mp5', 'mag:mp5'], ['coins:20000'], ['gun:pump', 'mag:pump', 'mag:pump'], ['idol:stone', 'medkit'], ['coins:150000'], ['armor:2', 'bag:small'], ['gun:ak47', 'mag:ak47']];
var NPC_SIDE = { L: { up: 'Left_arm_start_05', fo: 'Left_arm_end_06', ha: 'Hand_07' }, R: { up: 'Right_Arm_Start_020', fo: 'Right_Arm_End_021', ha: 'Right_hand_022' } };
var mtV1 = V(0, 0, 0), mtV2 = V(0, 0, 0), mtQ = new THREE.Quaternion(), mtQ2 = new THREE.Quaternion();

function mktKill(t) { if (t.owned) shDisown(t); if (t.coins) { var i = MKT.bundles.indexOf(t); if (i >= 0) MKT.bundles.splice(i, 1); } if (t.hand) { if (t.def) pgLetGo(t.hand); else if (t.item) { t.hand.pgItem = null; t.hand = null; } else { t.hand.pgMag = null; t.hand = null; } } t.inCrate = null; if (t.def || t.item) crKill(t); else pgKillMag(t); }
function mktLabel(w, h) { var t = mkCanvas(256, 72, function () { }), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); s.scale.set(w || 0.17, h || 0.048, 1); s.renderOrder = 12; return { s: s, t: t, text: null }; }
function mktLabelSet(L, text, sub) {
  var key = text + '|' + (sub || ''); if (L.text === key) return; L.text = key;
  mkCanvas(256, 72, function (g, w, h) {
    g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(24,16,10,0.8)'; g.beginPath(); g.moveTo(20, 6); g.lineTo(w - 20, 6); g.quadraticCurveTo(w - 4, 6, w - 4, 22); g.lineTo(w - 4, h - 22); g.quadraticCurveTo(w - 4, h - 6, w - 20, h - 6); g.lineTo(20, h - 6); g.quadraticCurveTo(4, h - 6, 4, h - 22); g.lineTo(4, 22); g.quadraticCurveTo(4, 6, 20, 6); g.fill();
    g.textBaseline = 'middle'; g.textAlign = 'left';
    if (sub) { g.font = mkFont(20, 600); g.fillStyle = '#d2bd92'; g.fillText(sub, 18, 38); var sw = g.measureText(sub).width; mkCoinIcon(g, 18 + sw + 24, 36, 15); g.font = mkFont(32, 700); g.fillStyle = '#f3e3c0'; g.fillText(text, 18 + sw + 46, 38); }
    else { mkCoinIcon(g, 38, 36, 20); g.font = mkFont(36, 600); g.fillStyle = '#f3e3c0'; g.fillText(text, 68, 38); }
  }, L.t);
}

/* ---- coin bundles ---- */
function mktFree(except) { var out = IH_S.coins; MKT.bundles.forEach(function (b) { if (b !== except) out -= b.coins; }); return Math.max(0, out); }
function mktBundle(amount, x, y, z, his) {
  var g = new THREE.Group(), M = MKT.mats || (MKT.mats = { sack: new THREE.MeshLambertMaterial({ color: 0x8f6234 }), tie: new THREE.MeshLambertMaterial({ color: 0xd9a63a, emissive: 0x2a1a00 }) });
  var sack = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), M.sack); sack.scale.set(1, 0.85, 1); sack.position.y = 0.046; g.add(sack);
  var tie = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.032, 0.03, 8), M.tie); tie.position.y = 0.1; g.add(tie);
  g.position.set(x, y, z); EX.world.add(g);
  var it = crItemMake('coins', null, g, null); it.coins = amount; it.idle = 0;
  it.lab = mktLabel(); it.lab.s.position.y = 0.19; g.add(it.lab.s); mktLabelSet(it.lab, ihFmt(amount));
  if (his) it.trader = true; else MKT.bundles.push(it); return it;
}
function mktBundleStep(dt, live, t, k) {
  if (!live || !MKS.pouch) return;
  XRG.hands.forEach(function (h) {
    var grip = !!h.pgGrip, edge = grip && !h.mktGrip, trig = button(h, 0) > 0.5, a = button(h, 4) > 0.5, tEdge = trig && !h.mktTrig, aEdge = a && !h.mktA; h.mktGrip = grip; h.mktTrig = trig; h.mktA = a;
    if (edge && h.tracked && !h.pgGun && !h.pgItem && !h.pgMag && !h.pgLid && !h.pgSup && h.cur.distanceTo(MKS.pouch.g.position) < 0.17 * k) {
      var free = mktFree(null); if (free < 100) { pgSay('nocoins', 'Your pouch is empty', 'Sell something on the scale first.'); return; }
      var it = mktBundle(Math.min(1000, free), h.cur.x, h.cur.y, h.cur.z); it.hand = h; it.state = 'held'; h.pgItem = it; buzz(h, 0.4); pgBeep(1500, 0.04, 0.1, 'triangle', 1400);
      pgHint('mkBundle', 'A bundle of coins', 'Trigger: more. A or X: less. Set it on your side of a trade table.');
    }
    var b = h.pgItem;
    if (b && b.coins && !b.trader && (tEdge || aEdge)) {
      var cap = mktFree(b), v = b.coins, i;
      if (tEdge) { for (i = 0; i < MK_STEPS.length && MK_STEPS[i] <= v; i++) { } v = Math.min(cap, i < MK_STEPS.length ? MK_STEPS[i] : cap); }
      else { for (i = MK_STEPS.length - 1; i >= 0 && MK_STEPS[i] >= v; i--) { } v = i >= 0 ? MK_STEPS[i] : 100; }
      if (v !== b.coins) { b.coins = v; mktLabelSet(b.lab, ihFmt(v)); pgBeep(tEdge ? 900 : 600, 0.03, 0.12, 'triangle'); buzz(h, 0.25); } else { pgBeep(200, 0.05, 0.12, 'square'); if (tEdge) pgSay('allcoins', 'That\'s all your coins', ihFmt(cap) + ' in the bundle.'); }
    }
  });
  MKT.bundles.slice().forEach(function (b) {                       /* a bundle let go next to your pouch, or left lying, goes back in */
    if (b.hand) { b.idle = 0; return; }
    if (b.obj.position.distanceTo(MKS.pouch.g.position) < 0.24 * k) { mktKill(b); pgBeep(1300, 0.04, 0.1, 'triangle', 1500); return; }
    if (b.onTable) { b.idle = 0; b.onTable = false; return; }
    b.idle += dt; if (b.idle > 25) mktKill(b);
  });
}

/* ---- the bazaar's two traders: your own ape's model, each with their own look ---- */
function npcBuf(cb) {
  if (MKT.buf) { cb(MKT.buf); return; }
  if (window.__APE_B64) { MKT.buf = b64buf(window.__APE_B64); cb(MKT.buf); return; }
  function get(u) { return fetch(u).catch(function () { return { ok: false }; }); }
  get(APE.url).then(function (r) { return r.ok ? r : get('models/ape.glb'); }).then(function (r) { if (!r.ok) throw new Error('ape model'); return r.arrayBuffer(); }).then(function (b) { MKT.buf = b; cb(b); }).catch(function (e) { problem('traders', e); });
}
function npcMake(look, cb) {
  npcBuf(function (buf) {
    new THREE.GLTFLoader().parse(buf.slice(0), '', function (res) {
      var root = res.scene, holder = new THREE.Group(), B = {}, N = { B: B, holder: holder, t: 0 };
      root.traverse(function (o) {
        if (o.isBone) B[o.name] = o;
        if (o.isMesh) { o.frustumCulled = false; var n = o.material.name, map = o.material.map; if (map) { map.encoding = THREE.LinearEncoding; map.needsUpdate = true; }
          o.material = new THREE.MeshLambertMaterial({ map: map, color: n === 'Main_Fur' ? look.fur : n === 'Other_Fur' ? look.fur2 : 0xffffff, skinning: !!o.isSkinnedMesh }); }      /* the face is your ape's own, untouched */
      });
      if (!B.Head_Bone_03 || !B[NPC_SIDE.L.up] || !B[NPC_SIDE.R.ha]) { problem('traders', new Error('the ape model is missing bones')); return; }
      holder.add(root); EX.world.add(holder); holder.updateMatrixWorld(true);
      function wp(k) { return B[k].getWorldPosition(new THREE.Vector3()); }
      var raw = wp(NPC_SIDE.L.up).distanceTo(wp(NPC_SIDE.L.fo)) + wp(NPC_SIDE.L.fo).distanceTo(wp(NPC_SIDE.L.ha)); N.k = 0.42 / raw; holder.scale.setScalar(N.k); holder.updateMatrixWorld(true);
      ['L', 'R'].forEach(function (s) {                             /* each arm as it rests, measured with the model standing at the origin, unturned */
        var S = NPC_SIDE[s], b = B[S.up]; N[s] = { bone: b, hand: B[S.ha], sh: wp(S.up), dir: wp(S.ha).sub(wp(S.up)).normalize(), wq: b.getWorldQuaternion(new THREE.Quaternion()), pq: b.parent.getWorldQuaternion(new THREE.Quaternion()), lq: b.quaternion.clone(), to: V(0, 0, 0), amt: 0 };
      });
      N.head = wp('Head_Bone_03'); N.shMid = N.L.sh.clone().add(N.R.sh).multiplyScalar(0.5); N.top = B.Head_Bone_end_035 ? wp('Head_Bone_end_035').y : N.head.y + 0.13;
      N.foot = N.shMid.y - 0.335;      /* these apes have no legs: the body hangs with its shoulders about a third of a metre off the ground, like yours */
      look.dress(N); cb(N);
    }, function (e) { problem('traders', e); });
  });
}
function npcAdd(N, m, x, y, z) { m.position.set(x / N.k, y / N.k, z / N.k); m.scale.multiplyScalar(1 / N.k); N.holder.add(m); return m; }      /* (x, y, z in metres on the body: it faces +x, its right side is +z) */
function npcPlace(N, x, y, z, dx, dz) { N.holder.position.set(x, y - N.foot, z); N.holder.rotation.y = Math.atan2(-dz, dx); }
function npcArms(N, dt) {                                          /* each arm swings toward where it's meant to point (a straight reach from the shoulder) */
  N.holder.updateMatrixWorld(true);
  ['L', 'R'].forEach(function (s) {
    var A = N[s]; if (A.amt <= 0.001 && !A.on) { A.bone.quaternion.copy(A.lq); return; }
    A.amt += ((A.on ? 1 : 0) - A.amt) * Math.min(1, dt * 7);
    mtV1.copy(A.to); N.holder.worldToLocal(mtV1).multiplyScalar(N.k).sub(A.sh); if (mtV1.lengthSq() < 1e-6) return; mtV1.normalize();
    mtQ.setFromUnitVectors(A.dir, mtV1).multiply(A.wq); mtQ2.copy(A.pq).invert().multiply(mtQ);
    A.bone.quaternion.copy(A.lq).slerp(mtQ2, A.amt);
  });
}
function npcHand(N, s, out) { return N[s].hand.getWorldPosition(out); }
function mktBroker(N) {                                           /* the practice trader: sandy old fur, a straw hat, a pack of goods on his back, a string of coins */
  var straw = new THREE.MeshLambertMaterial({ color: 0xd9b867 }), band = new THREE.MeshLambertMaterial({ color: 0x9a2a1e }), gold = new THREE.MeshLambertMaterial({ color: 0xd9a63a, emissive: 0x2a1a00 });
  npcAdd(N, new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.09, 18), straw), N.head.x, N.top + 0.03, N.head.z);
  npcAdd(N, new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.125, 0.022, 18), band), N.head.x, N.top + 0.0, N.head.z);
  var pack = mkPackThing('pack', 0.58, 0x7a5a3a); if (pack) { pack.rotation.y = -Math.PI / 2; npcAdd(N, pack, N.shMid.x - 0.2, N.shMid.y - 0.2, N.shMid.z); }
  var roll = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.3, 10), band); roll.rotation.x = Math.PI / 2; npcAdd(N, roll, N.shMid.x - 0.2, N.shMid.y + 0.13, N.shMid.z);
  for (var i = 0; i < 5; i++) { var c = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.006, 10), gold); c.rotation.z = Math.PI / 2; npcAdd(N, c, N.shMid.x + 0.115 - Math.abs(i - 2) * 0.012, N.shMid.y - 0.05 - (2 - Math.abs(i - 2)) * 0.018, N.shMid.z + (i - 2) * 0.042); }
}
function mktCustomer(N) {                                         /* a passer-by: slate fur, a red scarf, a little satchel */
  var red = new THREE.MeshLambertMaterial({ color: 0xb0352a });
  var scarf = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.028, 8, 16), red); scarf.rotation.x = Math.PI / 2; npcAdd(N, scarf, N.shMid.x + 0.01, N.shMid.y + 0.045, N.shMid.z);
  var tail = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.13, 0.05), red); npcAdd(N, tail, N.shMid.x + 0.1, N.shMid.y - 0.04, N.shMid.z + 0.04);
  var bag = mkPackThing('pack', 0.26, 0x8a6a40); if (bag) npcAdd(N, bag, N.shMid.x - 0.02, N.shMid.y - 0.3, N.shMid.z - 0.17);
}

/* ---- trade tables: squares painted on all six, the practice trader at the third ---- */
var MK_SQ = [-0.75, -0.45, -0.15, 0.15, 0.45, 0.75];
function mktTables() {
  var tex = mkCanvas(512, 256, function (g, w, h) {
    g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(40,28,16,0.55)'; g.lineWidth = 5; g.beginPath(); g.moveTo(10, h / 2); g.lineTo(w - 10, h / 2); g.stroke();
    g.lineWidth = 3; g.strokeStyle = 'rgba(250,236,200,0.5)';
    MK_SQ.forEach(function (u) { [-0.26, 0.26].forEach(function (v) { g.strokeRect((u + 0.95) / 1.9 * w - 31, (v + 0.5) * h - 31, 62, 62); }); });
  });
  var pos = [], uv = [], idx = [], n = 0;
  MK.tables.forEach(function (T) { [[-0.95, -0.5, 0, 1], [0.95, -0.5, 1, 1], [0.95, 0.5, 1, 0], [-0.95, 0.5, 0, 0]].forEach(function (c) { pos.push(T.x + c[0], T.y + 0.003, T.z + c[1]); uv.push(c[2], c[3]); }); idx.push(n, n + 2, n + 1, n, n + 3, n + 2); n += 4; });
  var geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
  EX.world.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })));
  var T0 = MK.tables[2], T = MKT.T = { x: T0.x, z: T0.z, top: T0.y, his: [], state: 'idle', shake: 0, at: 0, away: 0, text: null, making: 0 };
  /* the slate at the table's end: what each side is worth, and what's still missing */
  var post = new THREE.Mesh(new THREE.BoxGeometry(0.05, T.top + 0.2 - 0.12, 0.05), new THREE.MeshLambertMaterial({ color: 0x4a3423 })); post.position.set(T.x - 1.2, (T.top + 0.2 + 0.12) / 2, T.z + 0.05); EX.world.add(post);
  T.slateT = mkCanvas(512, 256, function () { }); var sl = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.28), new THREE.MeshBasicMaterial({ map: T.slateT, side: THREE.DoubleSide })); sl.position.set(T.x - 1.2, T.top + 0.32, T.z + 0.05); sl.rotation.y = 0.9; EX.world.add(sl);
  mktSlate(['Practice trader', 'Lay your offer on your side', 'of the table: up to six things.']);
  npcMake({ fur: 0xcaa56c, fur2: 0xead9b0, dress: mktBroker }, function (N) { MKT.broker = N; npcPlace(N, T.x, 0.24, T.z - 0.64, 0, 1); });
  var stool = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.12, 0.3), new THREE.MeshLambertMaterial({ color: 0x5a3f28 })); stool.position.set(T.x, 0.18, T.z - 0.66); EX.world.add(stool);      /* he stands on a box, so more of him shows over the table */
}
function mktSlate(lines) {
  var T = MKT.T, key = lines.join('|'); if (T.text === key) return; T.text = key;
  mkCanvas(512, 256, function (g, w, h) {
    g.fillStyle = '#2b2620'; g.fillRect(0, 0, w, h); g.strokeStyle = '#6e5232'; g.lineWidth = 12; g.strokeRect(6, 6, w - 12, h - 12);
    g.textAlign = 'left'; g.textBaseline = 'middle';
    lines.forEach(function (l, i) { g.font = mkFont(i === 2 ? 34 : 36, i === 2 ? 700 : 500); g.fillStyle = i === 2 ? (/^Shake/.test(l) ? '#9be08a' : '#f0c36a') : '#efe6d2'; g.fillText(l, 30, 58 + i * 70); });
  }, T.slateT);
}
function mktHisSpot(i) { var T = MKT.T; return [T.x + MK_SQ[i], T.z - 0.26]; }
function mktOffer() {                                              /* he lays out his next offer */
  var T = MKT.T, keys = MK_DEALS[MKT.deal % MK_DEALS.length], at = 0; T.state = 'laying'; T.making = keys.length;
  keys.forEach(function (key) {
    var gun = /^gun:/.test(key), i = at; at += gun ? 3 : 1; var p = mktHisSpot(gun ? i + 1 : i);
    function got(t) { t.trader = true; t.inCrate = MKS.shut; shLay(t, p[0], T.top, p[1], Math.PI / 2); T.his.push(t); T.making--; }
    if (/^coins:/.test(key)) got(mktBundle(+key.split(':')[1], p[0], T.top, p[1], true)); else shMake(key, p[0], T.top, p[1], got);
  });
}
function mktClear() { var T = MKT.T; T.his.forEach(function (t) { t.trader = false; mktKill(t); }); T.his = []; T.state = 'idle'; T.shake = 0; }
function mktTradeStep(dt, live, t, k) {
  var T = MKT.T, N = MKT.broker; if (!T || !N) return;
  var H = live ? MKS.head : camera.position, d = Math.hypot(H.x - T.x, H.z - T.z), here = live ? d < 2.8 && H.y < 3 : true;      /* (on a phone his offer is always laid out, so you can see a table in use) */
  N.holder.visible = d < 30; if (!N.holder.visible) return;
  N.t += dt; N.holder.position.y = 0.24 - N.foot + Math.sin(N.t * 1.7) * 0.006;
  if (T.state === 'idle') { if (here && t >= T.at && CR.ready) mktOffer(); }
  if (!here && T.state !== 'idle') { T.away += dt; if (T.away > 25) { mktClear(); T.at = 0; mktSlate(['Practice trader', 'Lay your offer on your side', 'of the table: up to six things.']); } } else T.away = 0;
  if (T.state === 'laying' && T.making <= 0) T.state = 'offer';
  var mine = [], mineV = 0, hisV = 0, ok = false;
  if (T.state === 'offer' || T.state === 'ready') {
    mkLoose().concat(MKT.bundles.filter(function (b) { return !b.hand; })).forEach(function (th) {
      var p = mkAt(th, mkV1); if (Math.abs(p.x - T.x) < 0.98 && p.z > T.z + 0.01 && p.z < T.z + 0.56 && p.y > T.top - 0.05 && p.y < T.top + 0.4) { mine.push(th); mineV += shValue(th); if (th.coins) th.onTable = true; else if (th.life !== undefined) th.life = 25; }
    });
    T.his.forEach(function (th) { hisV += shValue(th); });
    var need = Math.ceil(hisV * 0.9); ok = mine.length > 0 && mine.length <= 6 && mineV >= need; T.mine = mine; T.state = ok ? 'ready' : 'offer';
    mktSlate(['Yours: ' + ihFmt(mineV), 'His: ' + ihFmt(hisV), mine.length > 6 ? 'Six things at most' : ok ? 'Shake on it: hold 2 seconds' : mine.length ? 'He wants ' + ihFmt(need - mineV) + ' more' : 'Lay your offer on your side']);
  }
  /* his arms: resting on the table's edge, or his right hand out over the middle once he's happy */
  N.L.on = N.R.on = true; N.L.to.set(T.x - 0.2, T.top + 0.04, T.z - 0.48); N.R.to.set(T.x + 0.2, T.top + 0.04, T.z - 0.48);
  if (T.state === 'ready') N.R.to.set(T.x + 0.12, T.top + 0.3 + (T.shake > 0 ? Math.sin(t * 14) * 0.03 : 0), T.z + 0.2);
  npcArms(N, dt);
  if (T.state === 'ready' && live) {
    npcHand(N, 'R', mtV2); var held = false;
    XRG.hands.forEach(function (h) { if (h.tracked && !h.pgGun && !h.pgItem && !h.pgMag && h.cur.distanceTo(mtV2) < 0.17 * k) { held = true; if (Math.floor((T.shake + dt) * 2) > Math.floor(T.shake * 2)) { buzz(h, 0.5); pgBeep(500 + T.shake * 200, 0.05, 0.14, 'triangle'); } } });
    T.shake = held ? T.shake + dt : Math.max(0, T.shake - dt * 2);
    if (T.shake >= 2) mktDeal();
  } else if (T.state !== 'ready') T.shake = 0;
  if (live && !PG.hint.mkTrade && here) pgHint('mkTrade', 'A trade table', 'Lay up to six things on your side. When he\'s happy, shake his hand and hold.');
}
function mktDeal() {                                               /* shaken on: his things are yours, yours are his; coins lose 5% on the way */
  var T = MKT.T, paid = 0, got = 0, names = [];
  T.mine.forEach(function (th) { if (th.coins) { paid += th.coins; } mktKill(th); });
  T.his.forEach(function (th) {
    th.trader = false; th.inCrate = null;
    if (th.coins) { got += th.coins; var p = th.obj.position.clone(); mktKill(th); mktCoinsToPouch(p, Math.round(th.coins * (1 - IH.tradeFee))); }
    else { shOwn(th); names.push(shName(th)); if (!th.item && !th.def) { th.rest = false; th.life = 90; } }
  });
  T.his = []; IH_S.coins += Math.round(got * (1 - IH.tradeFee)) - paid; ihSave(); MKT.deal++; T.state = 'done'; T.shake = 0; T.at = (typeof XRG !== 'undefined' ? XRG.time : 0) + 5; T.state = 'idle';
  var fee = Math.round((got + paid) * IH.tradeFee);
  toast('Trade done', 3.2, (names.length ? 'You got: ' + names.join(', ') + '. ' : '') + (got ? '+' + ihFmt(Math.round(got * (1 - IH.tradeFee))) + ' coins. ' : '') + (fee ? 'The 5% fee on coins: ' + ihFmt(fee) + '.' : ''));
  [0, 90, 180, 270].forEach(function (d, i) { setTimeout(function () { pgBeep(660 + i * 165, 0.08, 0.14, 'triangle'); }, d); });
  mktSlate(['Trade done', 'A new offer in a moment', '']);
}
function mktCoinsToPouch(p, total) {
  var n = Math.min(24, 6 + Math.round(Math.log(Math.max(total, 10)) / Math.LN10 * 3)); MKS.flying += total;
  for (var i = 0; i < n; i++) { var c = mkCoin(p.x + (Math.random() - 0.5) * 0.1, p.y + 0.05, p.z + (Math.random() - 0.5) * 0.1); c.worth = total / n; c.delay = i * 0.03; c.home = 0; }
}

/* ---- stalls ---- */
function mktStallCard(i) { var S = MK.stalls[i], a = S.a; return V(S.bx + Math.cos(a) * 0.9 - Math.sin(a) * 0.28, MK_F + MK_TBL, S.bz - Math.sin(a) * 0.9 - Math.cos(a) * 0.28); }
function mkTradeTags() {                                           /* called while the price cards are being gathered */
  MK.stalls.forEach(function (S, i) {
    var p = mktStallCard(i);
    mkTag({ sign: true, l1: function () { return IH_S.stall === i ? 'Your stall' : 'For rent'; }, l3: function () { return IH_S.stall === i ? 'Lay out what you sell' : IH_S.stall != null ? 'You already rent one' : '1,000 coins: slap twice'; }, x: p.x, y: p.y, z: p.z, yaw: S.a + Math.PI });
  });
}
function mktAskStep(v, up) { var e = Math.pow(10, Math.floor(Math.log(Math.max(v, 1)) / Math.LN10 + 1e-9)), m = v / e, i; if (up) { for (i = 0; i < MK_ASK.length && MK_ASK[i] <= m * 1.001; i++) { } return Math.round(i < MK_ASK.length ? MK_ASK[i] * e : 10 * e); } for (i = MK_ASK.length - 1; i >= 0 && MK_ASK[i] >= m * 0.999; i--) { } return Math.max(100, Math.round(i >= 0 ? MK_ASK[i] * e : 0.8 * e)); }
function mktOnBench(S, p) { var dx = p.x - S.bx, dz = p.z - S.bz, u = dx * Math.cos(S.a) - dz * Math.sin(S.a), v = dx * Math.sin(S.a) + dz * Math.cos(S.a); return Math.abs(u) < 1.12 && Math.abs(v) < 0.42 && p.y > MK_F + MK_TBL - 0.05 && p.y < MK_F + MK_TBL + 0.4; }
function mktStallStep(dt, live, t, k) {
  var top = MK_F + MK_TBL, mineI = IH_S.stall, S = mineI != null ? MK.stalls[mineI] : null, H = live ? MKS.head : camera.position;
  if (live) MK.stalls.forEach(function (St, i) {                   /* renting: two slaps on the stall's card */
    var p = mktStallCard(i); p.y += 0.05;
    XRG.hands.forEach(function (h) {
      var key = 'mkStall' + i, touch = h.tracked && h.coll && h.last.distanceTo(p) < 0.24; if (!touch) { h[key] = true; return; } if (!h[key]) return; h[key] = false;
      if (IH_S.stall === i) { pgSay('mystall', 'This is your stall', 'Lay what you want to sell on the bench.'); return; }
      if (IH_S.stall != null) { pgSay('onestall', 'You already rent a stall', 'One stall each.'); return; }
      if (!(MKT.stallSlap.i === i && t - MKT.stallSlap.t < 4)) { MKT.stallSlap = { i: i, t: t }; toast('Rent this stall for 1,000 coins?', 3.5, 'Slap its card again. It\'s yours for good.'); pgBeep(700, 0.05, 0.14, 'triangle'); buzz(h, 0.4); return; }
      if (IH_S.coins < IH.stallRent) { toast('Not enough coins', 2.6, 'A stall costs ' + ihFmt(IH.stallRent) + '. You have ' + ihFmt(IH_S.coins) + '.'); pgBeep(180, 0.15, 0.2, 'square', 120); return; }
      IH_S.coins -= IH.stallRent; IH_S.stall = i; ihSave(); mkTagsRedraw(); MKT.stallSlap = {}; buzz(h, 0.8);
      toast('The stall is yours', 3.5, 'Lay things on its bench. Trigger and A or X set a held thing\'s price.'); [0, 100, 200].forEach(function (d, j) { setTimeout(function () { pgBeep(660 + j * 220, 0.09, 0.15, 'triangle'); }, d); });
    });
  });
  var sale = [], near = !!S && Math.hypot(H.x - S.bx, H.z - S.bz) < 3.6;
  if (S) mkLoose().forEach(function (th) { if (sale.length < 6 && mktOnBench(S, mkAt(th, mkV1))) { if (th.ask == null) th.ask = shValue(th); if (th.life !== undefined) th.life = 25; sale.push(th); } });
  MKT.sale = sale;
  /* asking prices: a little label over each thing on your bench, and over what you hold near your stall */
  MKT.pricing = false;
  if (S && live && near) XRG.hands.forEach(function (h) {
    var th = h.pgGun || h.pgItem || h.pgMag; if (!th || th.shop || th.trader || th.coins) return; MKT.pricing = true;
    if (th.ask == null) th.ask = shValue(th);
    var trig = button(h, 0) > 0.5, a = button(h, 4) > 0.5; if (trig && !h.mktPT) { th.ask = mktAskStep(th.ask, true); pgBeep(900, 0.03, 0.12, 'triangle'); buzz(h, 0.25); } if (a && !h.mktPA) { th.ask = mktAskStep(th.ask, false); pgBeep(600, 0.03, 0.12, 'triangle'); buzz(h, 0.25); } h.mktPT = trig; h.mktPA = a;
    sale.push(th);
    pgHint('mkAsk', 'Set its price', 'Trigger: higher. A or X: lower. Then lay it on your bench.');
  });
  for (var i = 0; i < Math.max(sale.length, MKT.labels.length); i++) {
    var L = MKT.labels[i]; if (!L) { L = MKT.labels[i] = mktLabel(0.2, 0.056); EX.world.add(L.s); }
    var th = sale[i]; L.s.visible = !!th && (near || !live); if (!th) continue;
    mkAt(th, mkV1); L.s.position.set(mkV1.x, mkV1.y + 0.2, mkV1.z); mktLabelSet(L, ihFmt(th.ask), 'Ask');
  }
  mktCustStep(dt, live, t, S, near, sale.filter(function (th) { return !mkOnYou(th); }));
}
/* ---- practice customers: one comes by while you stand at your stall with something laid out ---- */
function mktCustStep(dt, live, t, S, near, sale) {
  var C = MKT.C || (MKT.C = { state: 'away', next: 0, u: 0 }), N = MKT.cust;
  if (!N) { if (S && !MKT.custAsked) { MKT.custAsked = true; npcMake({ fur: 0x5a6672, fur2: 0x8f9ba8, dress: mktCustomer }, function (n) { MKT.cust = n; n.holder.visible = false; }); } return; }
  if (!S || !live) { N.holder.visible = false; C.state = 'away'; return; }
  var a = S.a, rx = Math.sin(a), rz = Math.cos(a), tx = Math.cos(a), tz = -Math.sin(a), stand = [S.bx - rx * 0.78, S.bz - rz * 0.78], from = [S.bx - rx * 3.4 + tx * 1.6, S.bz - rz * 3.4 + tz * 1.6];
  function at(u, hop) { npcPlace(N, from[0] + (stand[0] - from[0]) * u, MK_F + Math.abs(Math.sin(u * Math.PI * 4)) * 0.1 * (hop ? 1 : 0), from[1] + (stand[1] - from[1]) * u, rx, rz); }
  N.t += dt; N.L.on = N.R.on = false;
  if (C.state === 'away') { N.holder.visible = false; if (!C.next) C.next = t + 6 + Math.random() * 5; if (near && sale.length && t >= C.next) { C.state = 'coming'; C.u = 0; N.holder.visible = true; } if (!near || !sale.length) C.next = 0; }
  else if (C.state === 'coming') { C.u = Math.min(1, C.u + dt / 1.5); at(C.u, true); if (C.u >= 1) { C.state = 'looking'; C.at = t + 1.1; } }
  else if (C.state === 'looking') { at(1, false); if (!sale.length || !near) { C.state = 'leaving'; } else if (t >= C.at) { C.pick = sale[Math.floor(Math.random() * sale.length)]; C.state = 'pointing'; C.at = t + 1.2; } }
  else if (C.state === 'pointing') {
    at(1, false); var th = C.pick; if (!th || sale.indexOf(th) < 0) { C.state = 'leaving'; }
    else { N.R.on = true; mkAt(th, N.R.to); if (t >= C.at) {
      var fair = shValue(th), nm = shName(th);
      if (th.ask <= fair * 1.15) { var net = Math.round(th.ask * (1 - IH.tradeFee)); mkAt(th, mtV2); var p = mtV2.clone(); mktKill(th); IH_S.coins += net; ihSave(); mktCoinsToPouch(p, net); toast('Sold: ' + nm + ' for ' + ihFmt(th.ask), 3.2, '+' + ihFmt(net) + ' coins after the 5% fee.'); [0, 90, 180].forEach(function (d, j) { setTimeout(function () { pgBeep(880 + j * 220, 0.07, 0.14, 'triangle'); }, d); }); }
      else { toast('Too pricey for him', 3, nm + ' at ' + ihFmt(th.ask) + '. He\'d pay about ' + ihFmt(mktAskStep(fair * 1.15, false)) + '.'); pgBeep(240, 0.12, 0.14, 'square', 180); }
      C.state = 'leaving'; } }
  }
  if (C.state === 'leaving') { C.u = Math.max(0, C.u - dt / 1.3); at(C.u, true); N.holder.rotation.y += Math.PI; if (C.u <= 0) { C.state = 'away'; C.next = t + 7 + Math.random() * 6; N.holder.visible = false; } }
  if (N.holder.visible) npcArms(N, dt);
}

/* ---- building and stepping ---- */
function mkTradeBuild() { mktTables(); }
function mkTradeStep(dt) {
  if (!MKT.T) return;
  var live = typeof XRG !== 'undefined' && XRG.on, t = live ? XRG.time : MK.t, k = typeof XRG !== 'undefined' ? XRG.k : 1.3;
  if (live && !MKS.head) return;
  mktBundleStep(dt, live, t, k); mktTradeStep(dt, live, t, k); mktStallStep(dt, live, t, k);
}
MK_SPOTS.arcade = { pos: V(-22.5, 1.0, 0.75), at: V(-24.35, 0.56, -1.35) };
if (window.__manual || window.__xrtest) window.__mkt = { MKT: MKT, bundle: mktBundle, deal: mktDeal, free: mktFree, ask: mktAskStep, card: mktStallCard, hand: function (s) { return MKT.broker ? npcHand(MKT.broker, s, new THREE.Vector3()).toArray() : null; } };
