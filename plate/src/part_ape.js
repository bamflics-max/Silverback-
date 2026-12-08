
/* ================================================================== */
/* You: the Idol Hands ape. CartoonsFR's "Gorilla Tag type Chimp      */
/* Player Model" (CC BY 4.0), with its own face, in classic brown,    */
/* takes the place of the Silverback gorilla. As in Gorilla Tag your  */
/* head folds away, the arms reach your real hands on the ape's own   */
/* bones, and the fingers follow trigger and grip. Holding a gun, the */
/* trigger hand snaps round the grip; the other hand stays wherever   */
/* it took hold (pgSupport in the plate).                             */
/* The model is its own file (models/ape.glb), so every game can use  */
/* the same ape.                                                       */
/* ================================================================== */
var APE = {
  url: '../models/ape.glb', ready: false, failed: false, root: null, B: {}, REST: {}, FING: { L: [], R: [] }, index: { L: 1, R: 0 },
  arm: 0.5, eyeY: 0.493, eye: V(0, 0, 0), L1: 0.22, L2: 0.28, stretch: 1.6,      /* shoulder to wrist, and eye height at rest, in metres as you feel them (Gorilla Tag's 0.49) */
  fur: '#4a3122', skin: '#5e4637', ear: '#93746d',                                  /* classic brown fur; the hands a smoother brown; inside the ears, bare skin in the face's own tone */
  fist: { up: 0.075, back: 0.035, grip: 0.06 }                                     /* the wrist from the middle of the fist: up the arm, toward the back of the hand; and how far up a gun's grip the fist sits */
};
var APE_SIDE = { L: { up: 'Left_arm_start_05', fo: 'Left_arm_end_06', ha: 'Hand_07', sx: 1 }, R: { up: 'Right_Arm_Start_020', fo: 'Right_Arm_End_021', ha: 'Right_hand_022', sx: -1 } };
var APE_CHAINS = { L: [['Bone007_08', 'Bone008_09', 'Bone009_010', 'Bone010_011'], ['Bone011_012', 'Bone012_013', 'Bone013_014', 'Bone014_015'], ['Bone015_016', 'Bone016_017', 'Bone017_00', 'Bone018_018']],
                   R: [['Bone023_023', 'Bone024_024', 'Bone025_025', 'Bone026_026'], ['Bone027_027', 'Bone028_028', 'Bone029_029', 'Bone030_030'], ['Bone031_031', 'Bone032_032', 'Bone033_033', 'Bone034_034']] };   /* two fingers and a thumb (the third) */
var APE_GRIP_UP = V(0, 0.95, -0.31).normalize();                                   /* up a gun's grip, in the gun's frame: grips lean back about 18 degrees */
var APE_Y = V(0, 1, 0), aqW = new THREE.Quaternion(), aqR = new THREE.Quaternion(), aqA = new THREE.Quaternion(), aqH = new THREE.Quaternion(), aqC = new THREE.Quaternion(), aqG = new THREE.Quaternion(), amA = new THREE.Matrix4(), amB = new THREE.Matrix4();
var av = []; (function () { for (var i = 0; i < 16; i++) av.push(V(0, 0, 0)); })();

function apeLin(h) { return new THREE.Color(h).convertSRGBToLinear(); }
/* This page draws without colour conversion; the ape was made (and approved) seen with it, so its two materials convert at the end themselves. */
function apeFur(map, U, part) {                              /* the fur map is a grey grain, tinted by the fur colour; the hands (main fur) and the inner ears (other fur) get skin */
  map.encoding = THREE.LinearEncoding; map.needsUpdate = true;
  var m = new THREE.MeshStandardMaterial({ map: map, roughness: 0.95, metalness: 0, skinning: true });      /* your own body is one-sided: the folded-away head leaves nothing in your view (other players' apes will be two-sided, as CartoonsFR made it) */
  m.onBeforeCompile = function (sh) {
    sh.uniforms.uFur = U.uFur; sh.uniforms.uHand = U.uHand; sh.uniforms.uEar = U.uEar;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vHand; varying float vPy;')
      .replace('#include <skinbase_vertex>', [
        '#include <skinbase_vertex>',
        'vHand = 0.0; vPy = position.y;',
        '#ifdef USE_SKINNING',
        'vec4 hb = vec4(skinIndex.x > 7.5 && skinIndex.x < 23.5 || skinIndex.x > 26.5 && skinIndex.x < 42.5 ? 1.0 : 0.0,',
        '               skinIndex.y > 7.5 && skinIndex.y < 23.5 || skinIndex.y > 26.5 && skinIndex.y < 42.5 ? 1.0 : 0.0,',
        '               skinIndex.z > 7.5 && skinIndex.z < 23.5 || skinIndex.z > 26.5 && skinIndex.z < 42.5 ? 1.0 : 0.0,',
        '               skinIndex.w > 7.5 && skinIndex.w < 23.5 || skinIndex.w > 26.5 && skinIndex.w < 42.5 ? 1.0 : 0.0);',
        'vHand = dot(hb, skinWeight);',
        '#endif'].join('\n'));
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uFur; uniform vec3 uHand; uniform vec3 uEar;\nvarying float vHand; varying float vPy;')
      .replace('#include <map_fragment>', part === 'main'
        ? 'float fd = texture2D( map, vUv ).r / 0.412; float hm = smoothstep( 0.35, 0.8, vHand );\n diffuseColor.rgb *= mix( uFur, uHand, hm ) * mix( fd, 1.0, 0.55 * hm );'
        : 'float fd = texture2D( map, vUv ).r / 0.412; float em = smoothstep( 1.0, 1.3, vPy );\n diffuseColor.rgb *= mix( uFur * fd, uEar * mix( fd, 1.0, 0.75 ), em );')
      .replace('#include <encodings_fragment>', 'gl_FragColor = LinearTosRGB( gl_FragColor );');
  };
  m.customProgramCacheKey = function () { return 'ape-fur-' + part; };
  return m;
}
function apeFace(map) {                                      /* the face exactly as CartoonsFR made it */
  var m = new THREE.MeshStandardMaterial({ map: map, roughness: 1, metalness: 0, skinning: true });
  m.onBeforeCompile = function (sh) { sh.fragmentShader = sh.fragmentShader.replace('#include <encodings_fragment>', 'gl_FragColor = LinearTosRGB( gl_FragColor );'); };
  m.customProgramCacheKey = function () { return 'ape-face'; };
  return m;
}
function apeLoad() {
  if (!window.fetch || !THREE.GLTFLoader) { APE.failed = true; problem('ape', 'no model loader'); return; }
  (window.__APE_B64 ? Promise.resolve((function (t) { var b = atob(t), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; })(window.__APE_B64)) :      /* a look-test page carries the model inside itself */
   fetch(APE.url).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); }))
    .then(function (buf) { new THREE.GLTFLoader().parse(buf, '', apeSetup, function (e) { APE.failed = true; problem('ape', e); }); })
    .catch(function (e) { APE.failed = true; problem('ape model', e); });
}
function apePalmAxis(hand) {                                 /* the hand bone's own axis that points out of the palm: at rest the palms face the ground */
  var wq = APE.REST[hand.name].wq, best = null, bd = -2;
  [V(1, 0, 0), V(-1, 0, 0), V(0, 0, 1), V(0, 0, -1)].forEach(function (a) { var d = a.clone().applyQuaternion(wq).y * -1; if (d > bd) { bd = d; best = a; } });
  return best;
}
function apeSetup(res) {
  try {
    var model = res.scene, root = new THREE.Group(), holder = new THREE.Group(), B = APE.B, REST = APE.REST, face = null, i;
    var U = { uFur: { value: apeLin(APE.fur) }, uHand: { value: apeLin(APE.skin) }, uEar: { value: apeLin(APE.ear) } };
    holder.add(model); holder.rotation.y = -Math.PI / 2; root.add(holder);       /* the model looks down +X; turned, it faces +Z as the gorillas did */
    model.traverse(function (o) {
      if (o.isBone) B[o.name] = o;
      if (o.isMesh) {
        o.frustumCulled = false; o.castShadow = o.receiveShadow = false;
        var n = o.material.name, map = o.material.map;
        if (n === 'Main_Fur') o.material = apeFur(map, U, 'main'); else if (n === 'Other_Fur') o.material = apeFur(map, U, 'other'); else { o.material = apeFace(map); face = o; }
      }
    });
    var need = ['Head_Bone_03'], s;
    for (s in APE_SIDE) need.push(APE_SIDE[s].up, APE_SIDE[s].fo, APE_SIDE[s].ha);
    if (!face || need.some(function (k) { return !B[k]; })) throw new Error('the ape model is missing parts');
    function wp(k) { return B[k].getWorldPosition(V(0, 0, 0)); }
    root.updateMatrixWorld(true);
    var raw = wp('Left_arm_start_05').distanceTo(wp('Left_arm_end_06')) + wp('Left_arm_end_06').distanceTo(wp('Hand_07'));
    holder.scale.setScalar(APE.arm / raw); root.updateMatrixWorld(true);
    APE.L1 = wp('Left_arm_start_05').distanceTo(wp('Left_arm_end_06')); APE.L2 = wp('Left_arm_end_06').distanceTo(wp('Hand_07'));
    /* where the eyes are: the face's points in the eye band */
    var pa = face.geometry.attributes.position, e = V(0, 0, 0), t = V(0, 0, 0), n = 0; face.geometry.computeBoundingBox();
    var fb = face.geometry.boundingBox, fy0 = fb.min.y + 0.67 * (fb.max.y - fb.min.y), fy1 = fb.min.y + 0.84 * (fb.max.y - fb.min.y);      /* the eye band: two thirds up the face plate */
    for (i = 0; i < pa.count; i++) { var y = pa.getY(i), z = Math.abs(pa.getZ(i)); if (y > fy0 && y < fy1 && z > 0.18 && z < 0.42) { face.boneTransform(i, t); e.add(t.applyMatrix4(face.matrixWorld)); n++; } }
    e.divideScalar(Math.max(n, 1));
    holder.position.y += APE.eyeY - e.y; root.updateMatrixWorld(true); e.y = APE.eyeY; APE.eye.copy(e);
    Object.keys(B).forEach(function (k) { var b = B[k]; REST[k] = { q: b.quaternion.clone(), p: b.position.clone(), wq: b.getWorldQuaternion(new THREE.Quaternion()) }; });
    ['L', 'R'].forEach(function (s) {                          /* fingers curl about the axis across them, toward the palm */
      var hand = B[APE_SIDE[s].ha], palm = apePalmAxis(hand), palmW = palm.clone().applyQuaternion(REST[hand.name].wq);
      hand.userData.palm = palm;
      APE_CHAINS[s].forEach(function (ch) {
        APE.FING[s].push(ch.filter(function (k) { return B[k]; }).map(function (k, j) {
          var d = V(0, 1, 0).applyQuaternion(REST[k].wq), ax = V(0, 0, 0).crossVectors(d, palmW).normalize();
          return { b: B[k], axis: ax.applyQuaternion(REST[k].wq.clone().invert()), base: j === 0 };
        }));
      });
      var tip = function (ch) { return wp(ch[ch.length - 1]); }, th = tip(APE_CHAINS[s][2]);
      APE.index[s] = tip(APE_CHAINS[s][0]).distanceTo(th) < tip(APE_CHAINS[s][1]).distanceTo(th) ? 0 : 1;      /* the finger nearer the thumb is the trigger finger */
    });
    root.visible = false; scene.add(root); APE.root = root; APE.ready = true;
    if (XRG.me) { XRG.me.root.visible = false; XRG.me.root = root; root.visible = XRG.on; }      /* you went into the headset before the ape had loaded */
  } catch (err) { APE.failed = true; problem('ape', err); }
}
/* the headset asks for your body when you go in; the Silverback gorilla's arms and hands are no longer made */
makeMe = function () { XRG.handsVis = []; XRG.me = { root: APE.root || new THREE.Group() }; if (!APE.root) scene.add(XRG.me.root); };
poseMe = function () {};
propsStep = function (dt) { pgStep(dt); apePose(); };        /* the guns move first, so a hand on a gun is drawn where the gun is this frame */

function apeSetWorldQuat(o, q) { o.parent.updateWorldMatrix(true, false); o.parent.getWorldQuaternion(aqW); o.quaternion.copy(aqW.invert().multiply(q)); o.updateMatrixWorld(true); }
function apeAim(b, dir) {                                    /* turn a bone from its rest so that its +Y runs along dir */
  aqR.copy(APE.root.quaternion).multiply(APE.REST[b.name].wq);
  av[14].copy(APE_Y).applyQuaternion(aqR);
  aqA.setFromUnitVectors(av[14], av[15].copy(dir).normalize()).multiply(aqR);
  apeSetWorldQuat(b, aqA);
}
function apeHandTo(hand, F, P) {                             /* F: wrist to fingers. P: the way the palm faces */
  var f = av[13].copy(F).normalize(), p = av[14].copy(P).addScaledVector(f, -P.dot(f)).normalize(), b3 = av[15].crossVectors(f, p);
  amA.makeBasis(APE_Y, hand.userData.palm, av[7].crossVectors(APE_Y, hand.userData.palm));
  amB.makeBasis(f, p, b3).multiply(amA.transpose());
  aqH.setFromRotationMatrix(amB); apeSetWorldQuat(hand, aqH);
}
function apeArm(s, W, pole, F, P) {                          /* shoulder, elbow, wrist; past its reach an arm stretches a little, as Gorilla Tag's do */
  var S = APE_SIDE[s], B = APE.B, R = APE.REST, up = B[S.up], fo = B[S.fo], ha = B[S.ha], k = XRG.k;
  var Sh = up.getWorldPosition(av[8]), D = av[9].subVectors(W, Sh), len = D.length(), L1 = APE.L1 * k, L2 = APE.L2 * k;
  var st = Math.min(APE.stretch, Math.max(1, len / ((L1 + L2) * 0.985)));
  if (st > 1.0005) { fo.position.copy(R[S.fo].p).multiplyScalar(st); ha.position.copy(R[S.ha].p).multiplyScalar(st); L1 *= st; L2 *= st; }
  var d = Math.min(Math.max(len, Math.abs(L1 - L2) + 0.01 * k), L1 + L2 - 0.003 * k); D.normalize();
  var a = (L1 * L1 - L2 * L2 + d * d) / (2 * d), hh = Math.sqrt(Math.max(L1 * L1 - a * a, 0));
  var pp = av[10].copy(pole).addScaledVector(D, -pole.dot(D)); if (pp.lengthSq() < 1e-8) pp.set(0, -1, 0); pp.normalize();
  var E = av[11].copy(Sh).addScaledVector(D, a).addScaledVector(pp, hh), Wr = av[12].copy(Sh).addScaledVector(D, d);
  apeAim(up, av[13].subVectors(E, Sh)); apeAim(fo, av[13].subVectors(Wr, E)); apeHandTo(ha, F, P);
}
function apeCurl(s, ci, co, ct) {                            /* 0 open to 1 closed: the trigger finger, the other finger, the thumb */
  var R = APE.REST, ix = APE.index[s];
  APE.FING[s].forEach(function (ch, n) {
    var c = n === 2 ? ct : n === ix ? ci : co;
    ch.forEach(function (j) { j.b.quaternion.copy(R[j.b.name].q).multiply(aqC.setFromAxisAngle(j.axis, (j.base ? 0.15 : 0.62) * c * (n === 2 ? 1.1 : 1.35))); });
  });
}
function apeHand(s, h, yaw) {
  var S = APE_SIDE[s], k = XRG.k, sg = -S.sx, c = Math.cos(yaw), sn = Math.sin(yaw), root = APE.root;      /* sg: +1 right hand, -1 left: which way the back of the hand faces in the grip space */
  var W = av[0], F = av[1], P = av[2], pole = av[3], X = av[4], Y = av[5], C = av[6];
  pole.set(S.sx * c * 0.6 - sn * 0.25, -1, -S.sx * sn * 0.6 - c * 0.25);                                  /* elbows out to the side, down, a little back */
  var g = h.pgGun && h.pgGun.state === 'held' && h.pgGun.hand === h ? h.pgGun : null;
  var sup = !g && h.pgSup && h.pgSup.sup === h && h.pgSup.state === 'held' && h.pgSup.supL ? h.pgSup : null;
  if (g) {                                                   /* the trigger hand: snapped round the grip, palm across it, fingers round the front */
    var gq = g.obj.quaternion; Y.copy(APE_GRIP_UP).applyQuaternion(gq);
    P.set(-sg, 0, 0).applyQuaternion(gq);
    F.set(0, 0, -1).applyQuaternion(gq); F.addScaledVector(Y, -F.dot(Y)).normalize();
    C.copy(g.obj.position).addScaledVector(Y, APE.fist.grip * k);
    W.copy(C).addScaledVector(P, -APE.fist.back * k).addScaledVector(F, -APE.fist.up * k);
    apeArm(s, W, pole, F, P); apeCurl(s, 0.45 + 0.3 * button(h, 0), 1.0, 0.75);
    return;
  }
  if (!h.tracked && !sup) {                                  /* no controller: the arm rests on the ground beside you */
    W.set(S.sx * 0.23, 0.035, 0.03).applyMatrix4(root.matrixWorld);
    F.set(S.sx * 0.25, -0.05, 1).applyQuaternion(root.quaternion); P.set(0, -1, 0.03).applyQuaternion(root.quaternion);
    pole.set(S.sx, 0.3, -0.7).applyQuaternion(root.quaternion);
    apeArm(s, W, pole, F, P); apeCurl(s, 0.12, 0.12, 0.1);
    return;
  }
  if (sup) { C.copy(sup.supL).applyQuaternion(sup.obj.quaternion).add(sup.obj.position); aqG.copy(sup.obj.quaternion).multiply(sup.supQ); }      /* the other hand: stays where it took hold of the gun */
  else { C.copy(h.last); aqG.copy(YQ).multiply(h.q); }      /* a free hand: exactly where your real hand is, turned as it is */
  Y.copy(APE_Y).applyQuaternion(aqG); X.set(1, 0, 0).applyQuaternion(aqG);         /* the grip space: +Y up your arm, +X out of the back of a right hand */
  F.copy(Y).negate(); P.copy(X).multiplyScalar(-sg);
  W.copy(C).addScaledVector(Y, APE.fist.up * k).addScaledVector(X, sg * APE.fist.back * k);
  apeArm(s, W, pole, F, P);
  if (sup) apeCurl(s, 0.85, 0.85, 0.6);
  else { var tr = button(h, 0), gr = button(h, 1); apeCurl(s, 0.12 + 0.7 * tr, 0.12 + 0.7 * gr, 0.1 + 0.6 * Math.max(tr, gr)); }
}
function apePose() {
  if (!APE.ready || !XRG.on || !XRG.aligned) return;
  var k = XRG.k, B = APE.B, REST = APE.REST, root = APE.root, n;
  root.visible = true;
  toWorld(XRG.headLocal, HW);
  YQ.setFromAxisAngle(YAX, XRG.yaw); MQ.copy(YQ).multiply(XRG.headQ);
  FWD.set(0, 0, -1).applyQuaternion(MQ); UPV.set(0, 1, 0).applyQuaternion(MQ);
  var yaw = Math.atan2(FWD.x - UPV.x * FWD.y, FWD.z - UPV.z * FWD.y), c = Math.cos(yaw), sn = Math.sin(yaw), e = APE.eye;      /* the body turns with the head, even when you look straight down */
  root.rotation.set(0, yaw, 0); root.scale.setScalar(k);
  root.position.set(HW.x - k * (e.x * c + e.z * sn), HW.y - k * e.y, HW.z - k * (-e.x * sn + e.z * c));      /* your eyes are the ape's eyes */
  for (n in REST) { B[n].quaternion.copy(REST[n].q); B[n].position.copy(REST[n].p); }
  B.Head_Bone_03.scale.setScalar(0.0001);                    /* your own head folds away, as in Gorilla Tag */
  root.updateMatrixWorld(true);
  apeHand('L', XRG.hands[0], yaw); apeHand('R', XRG.hands[1], yaw);
}
apeLoad();
if (window.__manual || window.__xrtest) window.__ape = APE;
