/* ================================================================== */
/* The Keeper: a giant old silverback, five times your size, asleep on  */
/* his stone seat in the shrine. Lift his idol off its pedestal (or     */
/* hurt him) and he wakes: the candles flare and the chanting swells.   */
/* He never leaves his shrine. Up close he slams the floor or swats you */
/* away; at range he shoots his stone-and-gold Desert Eagle. Stone Mk   */
/* III armor all over: about 80 AK body shots, headshots count extra.   */
/* When he falls he drops his Deagle (a buffed one), for you to take.   */
/* ================================================================== */
var KP = { state: 'load', t: 0, st: 0, x: 0, z: -7.0, yaw: 0, hp: 0, max: 0, cool: 1, ph: 0, flinch: 0, rage: false, gun: null, gunT: null, idol: null, idolAt: null, loot: null,
  B: {}, REST: {}, holder: null, f0: null, SH0: 1, L1: 1, L2: 1, sph: [], au: null, lights: null, said: {}, shots: 0, lastPos: new THREE.Vector3(), stuck: 0, detour: null, hitAt: -9, gruntAt: -9 };
var KP_SIZE = 5, KP_ARM = 2.0, KP_R = 0.85, KP_CUT = 0.33, KP_Y = M2Y.shr * M2S;
var KP_AREA = { x0: -7.1, x1: 7.1, z0: -4.5, z1: 7.2 }, KP_PEWS = [[2.05, 6.15, -2.0, 5.25], [-6.15, -2.05, -2.0, 5.25]];
var KP_SIDE = { L: { up: 'Left_arm_start_05', fo: 'Left_arm_end_06', ha: 'Hand_07', s: 1 }, R: { up: 'Right_Arm_Start_020', fo: 'Right_Arm_End_021', ha: 'Right_hand_022', s: -1 } };
var kv = []; for (var kvi = 0; kvi < 24; kvi++) kv.push(new THREE.Vector3());
var kq = [new THREE.Quaternion(), new THREE.Quaternion(), new THREE.Quaternion(), new THREE.Quaternion()], KY = new THREE.Vector3(0, 1, 0);

/* ---- his body: the same ape as yours, grown five times, greyed with age ---- */
function kpInit() {
  if (typeof APE === 'undefined' || typeof fetch !== 'function') return;
  if (window.__APE_B64) {                                       /* a look-test page carries the model inside itself */
    try { new THREE.GLTFLoader().parse(b64buf(window.__APE_B64), '', kpSetup, function (e) { problem('keeper', e); }); kpIdol(); return; } catch (e) { problem('keeper', e); }
  }
  function get(u) { return fetch(u).catch(function () { return { ok: false, status: 0 }; }); }
  get(APE.url).then(function (r) { return r.ok ? r : get('models/ape.glb'); })            /* the game keeps the model a folder up; a look-test page keeps it beside itself */
    .then(function (r) { if (!r.ok) throw new Error('ape ' + r.status); return r.arrayBuffer(); })
    .then(function (buf) { new THREE.GLTFLoader().parse(buf, '', kpSetup, function (e) { problem('keeper', e); }); })
    .catch(function (e) { problem('keeper', e); });
  kpIdol();
}
function kpSetup(res) {
  var root = res.scene, holder = new THREE.Group(), B = KP.B;
  root.traverse(function (o) {
    if (o.isBone) B[o.name] = o;
    if (o.isMesh) {
      o.frustumCulled = false; var n = o.material.name, map = o.material.map; if (map) { map.encoding = THREE.LinearEncoding; map.needsUpdate = true; }
      o.material = new THREE.MeshStandardMaterial({ map: map, color: n === 'Main_Fur' ? 0x77787f : n === 'Other_Fur' ? 0xa4a6ad : 0xffffff, roughness: 0.95, metalness: 0, skinning: !!o.isSkinnedMesh });      /* his fur greyed with age; his face is your ape's, untouched */
      if (n !== 'Main_Fur' && n !== 'Other_Fur') KP.face = o;
    }
  });
  if (['Head_Bone_03'].concat(KP_SIDE.L.up, KP_SIDE.L.fo, KP_SIDE.L.ha, KP_SIDE.R.up, KP_SIDE.R.fo, KP_SIDE.R.ha).some(function (k) { return !B[k]; })) { problem('keeper', new Error('the ape model is missing bones')); return; }
  holder.add(root); EX.world.add(holder); KP.holder = holder; KP.root = root;
  function wp(k) { return B[k].getWorldPosition(new THREE.Vector3()); }
  holder.updateMatrixWorld(true);
  var raw = wp(KP_SIDE.L.up).distanceTo(wp(KP_SIDE.L.fo)) + wp(KP_SIDE.L.fo).distanceTo(wp(KP_SIDE.L.ha));
  holder.scale.setScalar(KP_ARM / raw); holder.updateMatrixWorld(true);
  KP.L1 = wp(KP_SIDE.L.up).distanceTo(wp(KP_SIDE.L.fo)); KP.L2 = wp(KP_SIDE.L.fo).distanceTo(wp(KP_SIDE.L.ha));
  Object.keys(B).forEach(function (k) { KP.REST[k] = { wq: B[k].getWorldQuaternion(new THREE.Quaternion()), p: B[k].position.clone() }; });
  KP.SH0 = (wp(KP_SIDE.L.up).y + wp(KP_SIDE.R.up).y) / 2; KP.HD0 = wp('Head_Bone_03').y;
  /* the model looks down +X (your own ape is turned a quarter for the same reason) */
  KP.f0 = new THREE.Vector3(1, 0, 0); KP.right0 = new THREE.Vector3(KP.f0.z, 0, -KP.f0.x);
  KP.fur = [];                                                  /* the candles' glow on him: his fur isn't drawn by the room's own lamps, and an extra light would cost the headset on every surface */
  root.traverse(function (o) { if (o.isMesh && o.material.map && o !== KP.face) { o.material.emissive = new THREE.Color(0xff9a50); o.material.emissiveMap = o.material.map; o.material.emissiveIntensity = 0.16; KP.fur.push(o.material); } });
  if (typeof kpDress === 'function') try { kpDress(); } catch (e) { problem('keeper look', e); }
  var ak = PLATE_GUNS.filter(function (g) { return g.id === 'ak47'; })[0];
  KP.max = KP.hp = Math.round(80 * (ak ? ak.dmg : 20) * (1 - KP_CUT));
  KP.state = 'sleep'; KP.st = 0;
}
/* his idol: on the pedestal in front of his seat. Lifting it off wakes him */
function kpIdol() {
  if (typeof crItemMake !== 'function') return;
  var m = new THREE.Mesh(crIdolGeo(), crIdolMat('stone')), obj = new THREE.Group(); m.scale.setScalar(2.4); obj.add(m);
  [-1, 1].forEach(function (s) { var e = new THREE.Mesh(new THREE.SphereGeometry(0.008, 6, 4), new THREE.MeshBasicMaterial({ color: 0xff3a22 })); e.position.set(s * 0.017, 0.142, 0.04); m.add(e); });
  obj.position.set(0, KP_Y + 1.17, -5.4); EX.world.add(obj);
  KP.idol = crItemMake('idol', 'stone', obj, null); KP.idol.keeper = true; KP.idolAt = obj.position.clone();
}

/* ---- posing him: each arm reaches for a point, as yours do ---- */
function kpSetWorldQuat(o, q) { o.parent.updateWorldMatrix(true, false); o.parent.getWorldQuaternion(kq[3]); o.quaternion.copy(kq[3].invert().multiply(q)); o.updateMatrixWorld(true); }
function kpAim(b, dir) {
  KP.holder.getWorldQuaternion(kq[0]); kq[1].copy(kq[0]).multiply(KP.REST[b.name].wq);
  kv[20].copy(KY).applyQuaternion(kq[1]); kq[2].setFromUnitVectors(kv[20], kv[21].copy(dir).normalize()).multiply(kq[1]);
  kpSetWorldQuat(b, kq[2]);
}
function kpArm(s, W, pole) {
  var S = KP_SIDE[s], B = KP.B, up = B[S.up], fo = B[S.fo];
  var Sh = up.getWorldPosition(kv[8]), D = kv[9].subVectors(W, Sh), len = D.length(), L1 = KP.L1, L2 = KP.L2;
  var d = Math.min(Math.max(len, Math.abs(L1 - L2) + 0.02), L1 + L2 - 0.01); D.normalize();
  var a = (L1 * L1 - L2 * L2 + d * d) / (2 * d), hh = Math.sqrt(Math.max(L1 * L1 - a * a, 0));
  var pp = kv[10].copy(pole).addScaledVector(D, -pole.dot(D)); if (pp.lengthSq() < 1e-8) pp.set(0, -1, 0); pp.normalize();
  var E = kv[11].copy(Sh).addScaledVector(D, a).addScaledVector(pp, hh), Wr = kv[12].copy(Sh).addScaledVector(D, d);
  kpAim(up, kv[13].subVectors(E, Sh)); kpAim(fo, kv[13].subVectors(Wr, E));
}
/* where he is and how he leans: y is where his shoulders should be; pitch leans him forward, roll tips him over */
function kpPlace(shY, pitch, roll) {
  var H = KP.holder, yawQ = kq[0].setFromAxisAngle(KY, KP.yaw - Math.atan2(KP.f0.x, KP.f0.z));
  H.quaternion.copy(yawQ).multiply(kq[1].setFromAxisAngle(KP.right0, pitch)).multiply(kq[2].setFromAxisAngle(KP.f0, roll || 0));
  H.position.set(KP.x, 0, KP.z); H.updateMatrixWorld(true);
  var sh = (KP.B[KP_SIDE.L.up].getWorldPosition(KPA).y + KP.B[KP_SIDE.R.up].getWorldPosition(KPB).y) / 2;
  H.position.y = shY - sh; H.updateMatrixWorld(true);
}
var KPA = new THREE.Vector3(), KPB = new THREE.Vector3();
function kpFwd(out) { return out.set(Math.sin(KP.yaw), 0, Math.cos(KP.yaw)); }
function kpRight(out) { return out.set(Math.cos(KP.yaw), 0, -Math.sin(KP.yaw)); }

/* ---- what he can be hit on: his head, his chest and belly, his arms ---- */
function kpSpheres() {
  var B = KP.B, sp = KP.sph; sp.length = 0; if (!KP.holder || KP.state === 'load') return;
  var hd = B.Head_Bone_03.getWorldPosition(kv[2]), shL = B[KP_SIDE.L.up].getWorldPosition(kv[3]), shR = B[KP_SIDE.R.up].getWorldPosition(kv[4]);
  var mid = kv[5].addVectors(shL, shR).multiplyScalar(0.5), f = kpFwd(kv[6]);
  sp.push({ c: hd.clone().addScaledVector(KY, 0.15).addScaledVector(f, 0.12), r: 0.42, head: true });
  sp.push({ c: mid.clone().addScaledVector(KY, -0.35).addScaledVector(f, 0.05), r: 0.78 });
  sp.push({ c: mid.clone().addScaledVector(KY, -1.1).addScaledVector(f, -0.1), r: 0.68 });
  ['L', 'R'].forEach(function (s) {
    var S = KP_SIDE[s], a = B[S.up].getWorldPosition(kv[7]), b = B[S.fo].getWorldPosition(kv[8]), c = B[S.ha].getWorldPosition(kv[9]);
    sp.push({ c: a.clone().lerp(b, 0.5), r: 0.3 }); sp.push({ c: b.clone().lerp(c, 0.5), r: 0.27 });
  });
  if (typeof KD !== 'undefined' && KD.on) { sp.push({ c: KD.c1.clone(), r: 0.62 }); sp.push({ c: KD.c2.clone(), r: 0.74 }); }      /* his robe: shots into it count as body shots */
}
function kpRay(o, d, maxT) {                                  /* the first of his spheres a bullet meets, before maxT */
  var best = maxT, which = null;
  KP.sph.forEach(function (s) {
    var ox = o.x - s.c.x, oy = o.y - s.c.y, oz = o.z - s.c.z, b = ox * d.x + oy * d.y + oz * d.z, c = ox * ox + oy * oy + oz * oz - s.r * s.r, h = b * b - c;
    if (h < 0) return; var t = -b - Math.sqrt(h); if (t > 0.01 && t < best) { best = t; which = s; }
  });
  return which ? { t: best, head: !!which.head } : null;
}
function kpDamage(dmg, head, at) {
  if (KP.state === 'dead' || KP.state === 'load') return;
  KP.hp -= dmg; KP.flinch = 0.16; KP.hitAt = KP.t;
  if (typeof pgBeep === 'function') pgBeep(head ? 1200 : 820, 0.03, 0.14, 'square', head ? 700 : 420);
  if (KP.t - KP.gruntAt > 1.2) { KP.gruntAt = KP.t; pgBeep(95 + Math.random() * 20, 0.25, 0.22, 'sawtooth', 70); }
  if (KP.state === 'sleep') kpWake('You hurt him');
  if (!KP.rage && KP.hp < KP.max * 0.3) { KP.rage = true; kpRoar(); toast('The Keeper is enraged', 2); }
  if (KP.hp <= 0) kpDie();
}

/* ---- sounds: the chanting that tells you he's near, his roar, his slam ---- */
function kpAudio() {
  if (KP.au || typeof SND === 'undefined' || !SND || !SND.ctx) return;
  try {
    var c = SND.ctx, g = c.createGain(), lp = c.createBiquadFilter(), lfo = c.createOscillator(), lg = c.createGain();
    lp.type = 'lowpass'; lp.frequency.value = 520; g.gain.value = 0; lfo.frequency.value = 0.21; lg.gain.value = 0.35;
    [98, 146.8, 196.4, 110.2].forEach(function (f, i) { var o = c.createOscillator(); o.type = i % 2 ? 'triangle' : 'sawtooth'; o.frequency.value = f; o.detune.value = (i - 1.5) * 7; var og = c.createGain(); og.gain.value = i % 2 ? 0.5 : 0.18; o.connect(og); og.connect(lp); o.start(); });
    lp.connect(g); g.connect(c.destination); lfo.connect(lg); lg.connect(g.gain); lfo.start();
    KP.au = { g: g, lp: lp };
  } catch (e) { KP.au = { g: null }; }
}
function kpRoar() { if (typeof pgBeep === 'function') { pgBeep(120, 0.9, 0.35, 'sawtooth', 45); setTimeout(function () { pgBeep(80, 0.7, 0.3, 'sawtooth', 38); }, 180); } }
function kpThud(v) { if (typeof pgBeep === 'function') { pgBeep(62, 0.45, v, 'sine', 28); pgBeep(240, 0.08, v * 0.5, 'square', 60); } }

/* ---- waking, dying ---- */
function kpWake(why) {
  if (KP.state !== 'sleep') return;
  KP.state = 'wake'; KP.st = 0; kpRoar(); toast('The Keeper wakes', 2.6, why || 'You took his idol.');
}
function kpDie() {
  KP.state = 'dead'; KP.st = 0; KP.hp = 0; kpRoar(); toast('The Keeper falls', 3, 'His Desert Eagle is yours to take.');
  setTimeout(function () { kpThud(0.5); }, 900);
  /* his gun: a real one, buffed, in stone and gold */
  var base = PLATE_GUNS.filter(function (g) { return g.id === 'deagle'; })[0]; if (!base) return;
  var def = Object.assign({}, base, { dmg: Math.round(base.dmg * 1.25), name: "The Keeper's Desert Eagle" }), drop = { things: [], gen: 0, wantGun: null, ry: 0 };
  KP.loot = drop; pgMakeGun(def, 0, 0, 0, { crate: drop, ry: 0 });
}
function kpSkin(obj) {                                         /* stone with gold edges: the lighter parts go gold */
  obj.traverse(function (o) {
    if (!o.isMesh || !o.material) return;
    o.material = o.material.clone(); var c = o.material.color || new THREE.Color(1, 1, 1), l = c.r * 0.3 + c.g * 0.59 + c.b * 0.11;
    if (l > 0.33) { o.material.color = new THREE.Color(0xc9a23a); if (o.material.emissive) o.material.emissive = new THREE.Color(0x3a2808); if ('metalness' in o.material) { o.material.metalness = 0.6; o.material.roughness = 0.35; } }
    else { o.material.color = new THREE.Color(0x8a857b); if ('metalness' in o.material) { o.material.metalness = 0.05; o.material.roughness = 0.9; } if (o.material.map) o.material.map = null; }
    o.material.needsUpdate = true;
  });
}

/* ---- his gun in his hand: the template Deagle, made big, in stone and gold ---- */
function kpGunReady() {
  if (KP.gun) return true;
  var tpl = PG.guns.filter(function (g) { return g.def.id === 'deagle' && !g.fromCrate; })[0]; if (!tpl) return false;
  var o = tpl.obj.clone(true); o.visible = true; kpSkin(o); o.scale.multiplyScalar(4.2); EX.world.add(o);
  KP.gun = o; KP.gunT = { muz: tpl.muz.clone(), mid: tpl.mid.clone(), axis: tpl.muz.clone().sub(tpl.mid).normalize() };
  return true;
}
function kpGunPose() {                                         /* along his forearm, out of his right hand */
  if (!KP.gun) return; var S = KP_SIDE.R, B = KP.B;
  var e = B[S.fo].getWorldPosition(kv[14]), w = B[S.ha].getWorldPosition(kv[15]), dir = kv[16].subVectors(w, e).normalize();
  KP.gun.quaternion.setFromUnitVectors(KP.gunT.axis, dir);
  kv[17].copy(KP.gunT.mid).multiply(KP.gun.scale).applyQuaternion(KP.gun.quaternion);
  KP.gun.position.copy(w).addScaledVector(dir, 0.18).sub(kv[17]); KP.gun.visible = KP.seen !== false && KP.state !== 'sleep' && KP.state !== 'load';
}
function kpMuzzle(out) { return out.copy(KP.gunT.muz).multiply(KP.gun.scale).applyQuaternion(KP.gun.quaternion).add(KP.gun.position); }

/* ---- moving: toward you, around the pews, never out of his shrine ---- */
function kpGround(x, z) { return Math.abs(x) < 2.2 && z > -7.6 && z < -5.0 ? KP_Y + 0.6 : KP_Y; }      /* the altar's top, or the floor */
function kpBlocked(x, z) { return KP_PEWS.some(function (p) { return x > p[0] - KP_R && x < p[1] + KP_R && z > p[2] - KP_R && z < p[3] + KP_R; }); }
function kpMove(tx, tz, speed, dt) {
  var dx = tx - KP.x, dz = tz - KP.z, d = Math.hypot(dx, dz); if (d < 0.05) return 0;
  var want = Math.atan2(dx, dz), turn = ((want - KP.yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
  KP.yaw += Math.max(-3.2 * dt, Math.min(3.2 * dt, turn));
  var step = Math.min(d, speed * dt) * Math.max(0, Math.cos(turn)), nx = KP.x + Math.sin(KP.yaw) * step, nz = KP.z + Math.cos(KP.yaw) * step;
  nx = Math.max(KP_AREA.x0, Math.min(KP_AREA.x1, nx)); nz = Math.max(KP_AREA.z0, Math.min(KP_AREA.z1, nz));
  if (!kpBlocked(nx, nz)) { KP.x = nx; KP.z = nz; }
  else if (!kpBlocked(nx, KP.z)) KP.x = nx; else if (!kpBlocked(KP.x, nz)) KP.z = nz;
  return step;
}
function kpGoal(px, pz) {                                      /* straight at you if the way is clear, else by the nearest aisle */
  var steps = 8, i, clear = true;
  for (i = 1; i <= steps; i++) { var x = KP.x + (px - KP.x) * i / steps, z = KP.z + (pz - KP.z) * i / steps; if (kpBlocked(x, z)) { clear = false; break; } }
  if (clear) return [px, pz];
  var lanes = [0, 7.0, -7.0], best = null, bd = 1e9;
  lanes.forEach(function (lx) { var c = Math.hypot(lx - KP.x, 0) + Math.hypot(lx - px, 0) * 0.5; if (c < bd) { bd = c; best = lx; } });
  var inLane = Math.abs(KP.x - best) < 0.5;
  if (!inLane) return [best, Math.max(KP_PEWS[0][2] - KP_R - 0.3, Math.min(KP.z, KP_AREA.z1))];      /* get to the lane at the front of the pews first */
  return [best, Math.max(KP_AREA.z0, Math.min(KP_AREA.z1, pz))];
}

/* ---- every frame ---- */
var KPV = new THREE.Vector3(), KPW = new THREE.Vector3(), KPD = new THREE.Vector3();
function kpStep(dt) {
  if (typeof XRG === 'undefined') return;
  KP.t += dt; KP.st += dt;
  if (KP.state === 'load' || !KP.holder) return;
  kpGunReady();
  var live = XRG.on, me = live ? toWorld(XRG.headLocal, KPV) : null;
  /* drawn only when his shrine can be seen from where you are, as the rooms are */
  var view = me || (typeof camera !== 'undefined' ? camera.position : null), seen = true;
  if (view && typeof M2PVS !== 'undefined' && M2VIS.on && M2PVS.length === M2ZONES.length) {
    if (KP.zone == null) KP.zone = m2ZoneAt(new THREE.Vector3(0, KP_Y + 1, 0));
    var zi = m2ZoneAt(view), see = zi >= 0 && M2PVS[zi] ? M2PVS[zi] : null; seen = !see || KP.zone < 0 || see.indexOf(KP.zone) >= 0;
  }
  KP.holder.visible = seen; KP.seen = seen;
  var inside = me && me.y < KP_Y + 6 && Math.abs(me.x) < 8.2 && me.z > -8.2 && me.z < 8.2;
  /* the chanting: faint from the passage while he sleeps, loud once he's up */
  kpAudio();
  if (KP.au && KP.au.g && me) { var dd = Math.hypot(me.x, me.y - KP_Y - 2, me.z), near = Math.max(0, 1 - dd / 24); KP.au.g.gain.setTargetAtTime(KP.state === 'dead' ? 0 : near * (KP.state === 'sleep' ? 0.035 : 0.11), SND.ctx.currentTime, 0.4); }
  /* the candles: steady while he sleeps, flaring once he's awake */
  if (!KP.lights && typeof L2 !== 'undefined' && L2.shr) KP.lights = L2.shr.uni.uLC.value.map(function (c) { return c.clone(); });
  if (KP.lights) { var awake = KP.state !== 'sleep' && KP.state !== 'dead'; L2.shr.uni.uLC.value.forEach(function (c, i) { var b = KP.lights[i]; c.copy(b).multiplyScalar(awake ? 1.55 + 0.35 * Math.sin(KP.t * 11 + i * 1.7) * Math.sin(KP.t * 5.3 + i) : 1); }); var gl = awake ? 0.34 + 0.06 * Math.sin(KP.t * 9) : 0.18; KP.fur.forEach(function (m) { m.emissiveIntensity = gl; }); }
  /* lifting his idol off the pedestal wakes him */
  if (KP.state === 'sleep' && KP.idol && (KP.idol.hand || KP.idol.obj.position.distanceTo(KP.idolAt) > 0.25)) kpWake();
  var f = kpFwd(kv[0]), r = kpRight(kv[1]), Fl = KP_Y, shY, pitch = 0.32, roll = 0, L, R, poleL, poleR;
  var phase = KP.ph, walk = 0;
  if (KP.state === 'sleep') {                                  /* slumped on his seat, breathing */
    KP.x = 0; KP.z = -7.0; KP.yaw = 0; shY = Fl + 2.45 + 0.04 * Math.sin(KP.t * 1.3); pitch = 0.42;
    kpPlace(shY, pitch, 0);
    L = kv[2].set(KP.x + 0.75, Fl + 1.25, KP.z + 0.95); R = kv[3].set(KP.x - 0.75, Fl + 1.25, KP.z + 0.95);
  } else if (KP.state === 'wake') {                            /* he rises off his seat and roars, arms wide; then leaps over the pedestal and lands in front of the altar */
    var RISE = 1.3, LEAP = 0.95, sw = KP.st;
    if (me && sw < RISE) KP.yaw += Math.max(-1.5 * dt, Math.min(1.5 * dt, ((Math.atan2(me.x - KP.x, Math.max(me.z, -4) - KP.z) - KP.yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI)) * 0.4;
    if (sw < RISE) {
      var u1 = sw / RISE, e1 = u1 * u1 * (3 - 2 * u1);
      shY = Fl + 2.45 + e1 * 0.5; pitch = 0.42 - 0.62 * e1; kpPlace(shY, pitch, 0); f = kpFwd(kv[0]); r = kpRight(kv[1]);
      var shL1 = KP.B[KP_SIDE.L.up].getWorldPosition(kv[4]), shR1 = KP.B[KP_SIDE.R.up].getWorldPosition(kv[5]);
      L = kv[2].copy(shL1).addScaledVector(r, 0.6 + 1.1 * e1).addScaledVector(KY, -0.9 + 1.5 * e1).addScaledVector(f, 0.6 - 0.3 * e1);
      R = kv[3].copy(shR1).addScaledVector(r, -0.6 - 1.1 * e1).addScaledVector(KY, -0.9 + 1.5 * e1).addScaledVector(f, 0.6 - 0.3 * e1);
    } else {
      var u2 = Math.min(1, (sw - RISE) / LEAP), x0 = KP.lx0 == null ? (KP.lx0 = KP.x) : KP.lx0, z0 = KP.lz0 == null ? (KP.lz0 = KP.z) : KP.lz0;
      KP.x = x0; KP.z = z0 + (-3.6 - z0) * u2; KP.yaw += Math.max(-3 * dt, Math.min(3 * dt, ((0 - KP.yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI));
      shY = Fl + 2.95 + (1.95 - 2.95) * u2 + 1.35 * Math.sin(Math.PI * u2); pitch = 0.2 + 0.25 * u2; kpPlace(shY, pitch, 0); f = kpFwd(kv[0]); r = kpRight(kv[1]);
      var shL2 = KP.B[KP_SIDE.L.up].getWorldPosition(kv[4]), shR2 = KP.B[KP_SIDE.R.up].getWorldPosition(kv[5]);
      L = kv[2].copy(shL2).addScaledVector(r, 0.6).addScaledVector(f, 1.3).addScaledVector(KY, -0.4 - 0.8 * u2); R = kv[3].copy(shR2).addScaledVector(r, -0.6).addScaledVector(f, 1.3).addScaledVector(KY, -0.4 - 0.8 * u2);
      if (u2 >= 1) { kpStrike('land', me, f, r); KP.state = 'hunt'; KP.st = 0; KP.cool = 0.9; KP.lx0 = KP.lz0 = null; }
    }
  } else if (KP.state === 'dead') {                            /* he topples onto his side and lies still */
    var kd = Math.min(1, KP.st / 1.3), ed = kd * kd;
    shY = Fl + 1.95 - ed * 1.25; pitch = 0.32 + ed * 0.2; roll = ed * 1.45; kpPlace(shY, pitch, roll);
    L = kv[2].copy(KP.B[KP_SIDE.L.up].getWorldPosition(kv[4])).addScaledVector(r, 1.4).setY(Fl + 0.1); R = kv[3].copy(KP.B[KP_SIDE.R.up].getWorldPosition(kv[5])).addScaledVector(f, 1.3).setY(Fl + 0.1);
    if (KP.loot && !KP.lootPlaced) {                           /* his gun arrives (it loads a moment later): it falls from his hand */
      var g = PG.guns.filter(function (q) { return q.inCrate === KP.loot; })[0];
      if (g) { KP.lootPlaced = true; g.inCrate = null; kpSkin(g.obj); g.obj.position.copy(KP.B[KP_SIDE.R.ha].getWorldPosition(kv[6])).addScaledVector(KY, 0.4); g.vel.set(0.6, 1.2, 0.4); g.state = 'free'; g.home.copy(g.obj.position); }
    }
  } else {                                                     /* awake: hunting you, or guarding his shrine if you've left it */
    KP.cool -= dt; KP.flinch = Math.max(0, KP.flinch - dt);
    var sp = KP.rage ? 2.5 : 1.75, px = inside ? me.x : 0, pz = inside ? me.z : -2.2, dist = me ? Math.hypot(me.x - KP.x, me.z - KP.z) : 99;
    if (KP.state === 'hunt') {
      var gl = kpGoal(px, pz), moved = dist > 1.6 || !inside ? kpMove(gl[0], gl[1], inside ? sp : 1.2, dt) : 0;
      if (!inside && Math.hypot(KP.x, KP.z + 2.2) < 0.6 && me) KP.yaw += Math.max(-2 * dt, Math.min(2 * dt, ((Math.atan2(me.x - KP.x, me.z - KP.z) - KP.yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI));
      walk = moved / Math.max(dt, 1e-4); KP.ph += moved * 1.6;
      var vy = me ? me.y - Fl : 0;
      if (me && inside && KP.cool <= 0 && dist < 3.1 && vy < 3.4) { KP.state = dist < 1.9 ? 'swat' : 'slam'; KP.st = 0; }
      else if (me && KP.cool <= 0 && dist > 3.4 && kpSees(me)) { KP.state = 'aim'; KP.st = 0; KP.shots = 0; if (typeof pgBeep === 'function') { pgBeep(1500, 0.025, 0.16, 'square', 900); setTimeout(function () { pgBeep(700, 0.04, 0.14, 'square', 380); }, 90); } }
    }
    if (me && (KP.state === 'slam' || KP.state === 'swat' || KP.state === 'aim' || KP.state === 'fire')) {      /* face you while he attacks */
      var want = Math.atan2(me.x - KP.x, me.z - KP.z), tn = ((want - KP.yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI; KP.yaw += Math.max(-2.6 * dt, Math.min(2.6 * dt, tn));
    }
    shY = Fl + 1.95 + 0.06 * Math.sin(KP.ph * 2) - KP.flinch * 0.6; pitch = 0.3 + Math.min(0.15, walk * 0.05) + KP.flinch * 0.8;
    if (KP.state === 'slam' || KP.state === 'swat') {               /* he rears back on the wind-up and throws his weight forward into the hit */
      var wnd = KP.state === 'slam' ? (KP.rage ? 0.5 : 0.7) : 0.35, sa = KP.st;
      if (sa < wnd) { var ua = sa / wnd; pitch -= (KP.state === 'slam' ? 0.35 : 0.15) * ua; shY += (KP.state === 'slam' ? 0.3 : 0.1) * ua; }
      else { var ub = Math.max(0, 1 - (sa - wnd) / 0.6); pitch += (KP.state === 'slam' ? 0.55 : 0.25) * ub; shY -= (KP.state === 'slam' ? 0.45 : 0.15) * ub; }
    }
    kpPlace(shY, pitch, 0); f = kpFwd(kv[0]); r = kpRight(kv[1]);
    var shL = KP.B[KP_SIDE.L.up].getWorldPosition(kv[4]), shR = KP.B[KP_SIDE.R.up].getWorldPosition(kv[5]);
    /* knuckle-walking: each hand plants ahead and swings back, opposite to the other */
    var aL = Math.sin(KP.ph), aR = Math.sin(KP.ph + Math.PI);
    L = kv[2].copy(shL).addScaledVector(r, 0.55).addScaledVector(f, 0.75 + 0.55 * aL); L.y = kpGround(L.x, L.z) + 0.08 + 0.35 * Math.max(0, Math.cos(KP.ph)) * Math.min(1, walk);
    R = kv[3].copy(shR).addScaledVector(r, -0.55).addScaledVector(f, 0.75 + 0.55 * aR); R.y = kpGround(R.x, R.z) + 0.08 + 0.35 * Math.max(0, Math.cos(KP.ph + Math.PI)) * Math.min(1, walk);
    if (KP.state === 'slam' || KP.state === 'swat') {
      var wind = KP.state === 'slam' ? (KP.rage ? 0.5 : 0.7) : 0.35, s = KP.st;
      if (s < wind) {                                          /* arms up: the warning */
        var u = s / wind;
        if (KP.state === 'slam') { L.copy(shL).addScaledVector(KY, 1.6 * u).addScaledVector(f, 0.3).addScaledVector(r, 0.4); R.copy(shR).addScaledVector(KY, 1.6 * u).addScaledVector(f, 0.3).addScaledVector(r, -0.4); }
        else { R.copy(shR).addScaledVector(r, -1.6 * u).addScaledVector(KY, 0.3 * u).addScaledVector(f, -0.3 * u); }
      } else if (s < wind + 0.12) {                            /* down */
        if (KP.state === 'slam') { L.copy(shL).addScaledVector(f, 1.6); L.y = kpGround(L.x, L.z) + 0.05; R.copy(shR).addScaledVector(f, 1.6); R.y = kpGround(R.x, R.z) + 0.05; }
        else { R.copy(shR).addScaledVector(r, 0.8).addScaledVector(f, 1.5).setY(Fl + 0.6); }
        if (!KP.hitDone) { KP.hitDone = true; kpStrike(KP.state, me, f, r); }
      } else if (s > wind + 0.8) { KP.state = 'hunt'; KP.st = 0; KP.hitDone = false; KP.cool = KP.rage ? 0.7 : 1.1; }
      else { if (KP.state === 'slam') { L.copy(shL).addScaledVector(f, 1.6); L.y = kpGround(L.x, L.z) + 0.05; R.copy(shR).addScaledVector(f, 1.6); R.y = kpGround(R.x, R.z) + 0.05; } }
    }
    if (KP.state === 'aim' || KP.state === 'fire') {          /* his right arm comes up and points the Deagle at you */
      var aimAt = me ? KPW.copy(me).addScaledVector(KY, -0.12) : KPW.copy(shR).addScaledVector(f, 3), ad = KPD.subVectors(aimAt, shR).normalize();
      R.copy(shR).addScaledVector(ad, (KP.L1 + KP.L2) * 0.97);
      var period = KP.rage ? 0.75 : 1.15;
      if (KP.state === 'aim' && KP.st > (KP.rage ? 0.45 : 0.65)) { KP.state = 'fire'; KP.st = period; }
      if (KP.state === 'fire' && KP.st >= period && KP.gun) { KP.st = 0; KP.shots++; kpShoot(me); }
      if (KP.state === 'fire' && (KP.shots >= 3 || !me || !kpSees(me) || dist < 2.6) && KP.st > 0.3) { KP.state = 'hunt'; KP.st = 0; KP.cool = KP.rage ? 0.9 : 1.6; }
    }
    poleL = KV(r, 1, f, -0.7); poleR = KV(r, -1, f, -0.7);
  }
  if (!poleL) { poleL = KV(r, 1, f, -0.5); poleR = KV(r, -1, f, -0.5); }
  kpArm('L', L, poleL); kpArm('R', R, poleR); kpGunPose(); if (typeof kdStep === 'function') kdStep(dt);
  if (me && KP.state !== 'dead' && typeof hlShift === 'function') {
    var pdx = me.x - KP.x, pdz = me.z - KP.z, pd = Math.hypot(pdx, pdz), top = shY + 0.5;
    if (pd < 1.0 && me.y < top && me.y > shY - 2.1) { if (pd < 1e-3) { pdx = Math.sin(KP.yaw); pdz = Math.cos(KP.yaw); pd = 1; } var push = Math.min(1.0 - pd, 4 * dt); hlShift(pdx / pd * push, 0, pdz / pd * push); }
  }
  kpSpheres();
}
function KV(a, ka, b, kb) { return new THREE.Vector3().addScaledVector(a, ka).addScaledVector(b, kb).add(new THREE.Vector3(0, -0.3, 0)); }
function kpSees(me) {                                          /* a clear line from his eyes to you */
  if (!KP.B.Head_Bone_03 || typeof m2Ray !== 'function') return false;
  var o = KP.B.Head_Bone_03.getWorldPosition(kv[23]).addScaledVector(KY, 0.2), d = KPD.subVectors(me, o), L = d.length(); d.multiplyScalar(1 / L);
  o.addScaledVector(d, 0.9); return m2Ray(o, d, L - 1.0) >= L - 1.05;
}
/* a slam: the floor in front of him heaves and throws you; a swat: a backhand that sends you sideways */
function kpStrike(kind, me, f, r) {
  kpThud(kind === 'swat' ? 0.35 : 0.55);
  if (!me || HL.dead) return;
  var body = KPW.copy(me).addScaledVector(KY, -0.25);
  if (kind === 'slam' || kind === 'land') {
    var c = KPD.set(KP.x, KP_Y, KP.z).addScaledVector(f, kind === 'land' ? 0.6 : 1.7), d = Math.min(c.distanceTo(me), c.distanceTo(body)), reach = kind === 'land' ? 3.0 : 3.5;
    if (d < reach) { var k = 1 - d / reach, away = new THREE.Vector3(me.x - c.x, 0, me.z - c.z); if (away.lengthSq() < 1e-4) away.copy(f); away.normalize(); hlHurt(Math.round(18 + 27 * k), away.multiplyScalar(5 + 3 * k).add(new THREE.Vector3(0, 5.5 * (0.5 + k), 0))); }
  } else {
    var dx = me.x - KP.x, dz = me.z - KP.z, dd = Math.hypot(dx, dz), inFront = (dx * f.x + dz * f.z) / Math.max(dd, 1e-3) > 0.2;
    if (dd < 2.6 && inFront) hlHurt(18, r.clone().multiplyScalar(-7.5).add(new THREE.Vector3(0, 3.5, 0)));
  }
}
/* one heavy shot at you: a little spread; walls stop it */
function kpShoot(me) {
  if (!me) return; var o = kpMuzzle(new THREE.Vector3()), aim = new THREE.Vector3().copy(me).addScaledVector(KY, -0.15).sub(o).normalize();
  var spr = (KP.rage ? 1.6 : 2.3) * Math.PI / 180, a = Math.random() * Math.PI * 2, m = Math.random() * spr;
  var t1 = new THREE.Vector3(aim.y, -aim.x, 0); if (t1.lengthSq() < 1e-6) t1.set(1, 0, 0); t1.normalize(); var t2 = new THREE.Vector3().crossVectors(aim, t1);
  aim.addScaledVector(t1, Math.cos(a) * m).addScaledVector(t2, Math.sin(a) * m).normalize();
  var wall = m2Ray(o, aim, 80), hit = null, head = false;
  [[me, 0.17], [new THREE.Vector3().copy(me).addScaledVector(KY, -0.22), 0.21]].forEach(function (s, si) {      /* your head, then your body */
    var ox = o.x - s[0].x, oy = o.y - s[0].y, oz = o.z - s[0].z, b = ox * aim.x + oy * aim.y + oz * aim.z, c = ox * ox + oy * oy + oz * oz - s[1] * s[1], h = b * b - c;
    if (h >= 0) { var t = -b - Math.sqrt(h); if (t > 0 && t < wall && (!hit || t < hit)) { hit = t; head = si === 0; } }
  });
  var end = new THREE.Vector3().copy(o).addScaledVector(aim, hit || wall); pgTrace(o, end);
  if (typeof pgPlay === 'function') pgPlay('heavyp', 0.72, 1.0);
  if (hit) hlHurt(head ? 45 : 30, null, head ? 'head' : 'body');      /* (Dec 9: a shot to the head hurts half as much again, and it's your helmet and face shield that stop it, not your vest) */
}

/* ---- your bullets: his spheres first, then the walls ---- */
var kpHit0 = pgHit;
pgHit = function (o, d, def, trace) {
  if (KP.sph.length && KP.state !== 'dead') {
    var wall = m2Ray(o, d, 140), h = kpRay(o, d, wall);
    if (h) {
      kpDamage(def.dmg * (h.head ? PG_HEAD : 1) * (1 - KP_CUT), h.head);
      pgV4.copy(o).addScaledVector(d, h.t); if (trace) pgTrace(o, pgV4); return;
    }
  }
  kpHit0(o, d, def, trace);
};
var kpStep0 = pgStep;
pgStep = function (dt) { kpStep0(dt); hlStep(dt || 0.016); kpStep(dt || 0.016); };
if (window.__manual || window.__xrtest) window.__kp = { KP: KP, KD: typeof KD !== 'undefined' ? KD : null, damage: kpDamage, wake: kpWake, guns: PLATE_GUNS, hit: function (o, d, def, tr) { return pgHit(o, d, def, tr); } };
