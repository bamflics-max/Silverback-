/* ================================================================== */
/* The Keeper's look. Over his grey fur: a floor-length crimson robe    */
/* trimmed in gold that hangs with its own weight and swings behind him */
/* as he moves, a black hood and cowl over his head and shoulders with  */
/* a gold rim round his face, wide bell sleeves, his carved-stone Mk III */
/* armor (a chest plate and shoulder pads: free CC0 models by Quaternius, */
/* recoloured as stone) and a gold idol hung on his chest. His face is  */
/* the ape's own, untouched.                                            */
/* All sizes are metres on his body, measured with him upright: his     */
/* shoulders at 0, his face looking down +X, his right side toward +Z.  */
/* ================================================================== */
var KD = { on: false, sk: null, trail: new THREE.Vector3(), px: 0, pz: 0, c1: new THREE.Vector3(), c2: new THREE.Vector3() };
var KD_A = -0.55, KD_L = 1.43, KD_NK = 12, KD_NJ = 36;                 /* where the robe starts to hang, how far it falls, its rings and their points */
var KD_RIGID = [[0.24, 0.32, 0.38], [0.05, 0.40, 0.50], [-0.22, 0.40, 0.48], [KD_A, 0.44, 0.50]];      /* y, depth radius, width radius: the robe round his chest, tucked in under the stone plate */
var KD_EYE = [0.43, 0.69, 0.085];                                             /* where his eyes are: forward, up, and out to each side (metres on his body) */
var KD_HOOD = [                                                          /* y, depth radius, width radius, centre forward, half-width of the face opening (degrees) */
  [1.12, 0.03, 0.03, -0.20, 0], [1.07, 0.20, 0.22, -0.10, 0], [0.99, 0.37, 0.40, -0.03, 0], [0.89, 0.47, 0.48, 0.02, 36],
  [0.73, 0.51, 0.52, 0.03, 55], [0.53, 0.50, 0.53, 0.02, 60], [0.37, 0.49, 0.55, 0.0, 63], [0.22, 0.53, 0.63, -0.01, 69],
  [0.07, 0.61, 0.75, -0.01, 74], [-0.11, 0.66, 0.81, -0.01, 78]];
function kdRand(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function kdCanvas(w, h, draw) { var c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); var t = new THREE.CanvasTexture(c); t.anisotropy = 4; t.wrapS = THREE.RepeatWrapping; return t; }
function kdWeave(g, W, H, amp) {                                         /* a coarse woven grain, so the cloth doesn't read as flat paint */
  var img = g.getImageData(0, 0, W, H), d = img.data, x, y, i, n;
  for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
    i = (y * W + x) * 4; n = (((x >> 1) + (y >> 1)) % 2 ? amp : -amp) + (kdRand(x * 7.3 + y * 13.1) - 0.5) * amp * 2.4;
    d[i] = Math.max(0, Math.min(255, d[i] + n)); d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + n * 0.55)); d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + n * 0.55));
  }
  g.putImageData(img, 0, 0);
}
function kdFolds(g, W, H, n, a0, a1, seed) {                             /* soft dark streaks where the cloth folds */
  for (var k = 0; k < n; k++) {
    var x0 = kdRand(k + seed) * W, w = 6 + kdRand(k + seed + 50) * 24, a = a0 + kdRand(k + seed + 9) * (a1 - a0), gr = g.createLinearGradient(x0 - w, 0, x0 + w, 0);
    gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.5, 'rgba(0,0,0,' + a.toFixed(3) + ')'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x0 - w, 0, w * 2, H);
  }
}
function kdGold(g, x, y, w, h, vertical) {                               /* a woven gold band: bright edges, a darker middle with a chain of diamonds */
  g.fillStyle = '#a57a20'; g.fillRect(x, y, w, h);
  g.fillStyle = '#e2bb4e'; if (vertical) { g.fillRect(x, y, 4, h); g.fillRect(x + w - 4, y, 4, h); } else { g.fillRect(x, y, w, 4); g.fillRect(x, y + h - 4, w, 4); }
  var step = vertical ? w : h, n = Math.ceil((vertical ? h : w) / step), s = step * 0.27, i, cx, cy;
  for (i = 0; i < n; i++) {
    cx = vertical ? x + w / 2 : x + step * (i + 0.5); cy = vertical ? y + step * (i + 0.5) : y + h / 2;
    g.fillStyle = '#5e420f'; g.beginPath(); g.moveTo(cx, cy - s); g.lineTo(cx + s, cy); g.lineTo(cx, cy + s); g.lineTo(cx - s, cy); g.closePath(); g.fill();
    g.fillStyle = '#e8c35a'; g.fillRect(cx - 1.5, cy - 1.5, 3, 3);
  }
}
function kdRobeTex() {                                                   /* deep crimson; a gold band down the front (u = 0.5) and round the hem (the bottom) */
  return kdCanvas(512, 1024, function (g, W, H) {
    var gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#5e1118'); gr.addColorStop(1, '#43090f'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    kdWeave(g, W, H, 7); kdFolds(g, W, H, 30, 0.10, 0.30, 3);
    kdGold(g, W / 2 - 20, 0, 40, H, true);
    kdGold(g, 0, H - 62, W, 46, false); g.fillStyle = '#c99a32'; g.fillRect(0, H - 92, W, 6); g.fillStyle = '#2a0508'; g.fillRect(0, H - 16, W, 16);
  });
}
function kdHoodTex() {                                                   /* near-black wool, faint folds */
  return kdCanvas(256, 256, function (g, W, H) { g.fillStyle = '#2a2224'; g.fillRect(0, 0, W, H); kdWeave(g, W, H, 7); kdFolds(g, W, H, 14, 0.15, 0.35, 77); });
}
/* a free model from the pack, as plain triangles in metres (flat-shaded, sitting on its base) */
function kdPack(name) {
  if (typeof XPACK === 'undefined' || !XPACK[name]) return null;
  var P = XPACK[name], q = P.q, pos = [];
  P.p.forEach(function (p) {
    var v = new Int16Array(b64buf(p.v)), ix = p.w === 4 ? new Uint32Array(b64buf(p.i)) : new Uint16Array(b64buf(p.i));
    for (var k = 0; k < ix.length; k++) { var a = ix[k] * 3; pos.push(v[a] * q, v[a + 1] * q, v[a + 2] * q); }
  });
  var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
}
/* a surface through rings: each ring [y, depth radius, width radius, centre forward, opening half-angle]; points go round from the opening's edge,
   past his back, to its other edge (no opening: all the way round, the seam at his back). u runs round, v down. */
function kdRingGeo(rings, NJ, vTop, vBot, fold) {
  var pos = [], uv = [], idx = [], NR = rings.length, r, j, hood = rings.some(function (R) { return (R[4] || 0) > 0; });      /* a hood: every ring starts at the front, so open and closed rings line up */
  for (r = 0; r < NR; r++) {
    var R = rings[r], A = (R[4] || 0) * Math.PI / 180, open = hood, t = r / (NR - 1);
    for (j = 0; j <= NJ; j++) {
      var az = open ? A + (2 * Math.PI - 2 * A) * j / NJ : -Math.PI + 2 * Math.PI * j / NJ, f = fold ? 1 + fold * t * Math.sin(az * 7 + 1.3) : 1;
      pos.push((R[3] || 0) + R[1] * Math.cos(az) * f, R[0], R[2] * Math.sin(az) * f);
      uv.push(open ? j / NJ : (az + Math.PI) / (2 * Math.PI), vTop + (vBot - vTop) * t);
    }
  }
  for (r = 0; r < NR - 1; r++) for (j = 0; j < NJ; j++) { var a = r * (NJ + 1) + j, b = a + NJ + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function kdSleeve(bone, r0, r1, from, len, mat, uvFn) {                 /* a cloth tube along a bone (its +Y runs down the arm), from..from+len metres */
  var g = new THREE.CylinderGeometry(r1, r0, len, 16, 3, true), uv = g.attributes.uv;
  for (var i = 0; i < uv.count; i++) { var w = uvFn(uv.getX(i), uv.getY(i)); uv.setXY(i, w[0], w[1]); }
  var m = new THREE.Mesh(g, mat), s = bone.getWorldScale(new THREE.Vector3()).x;
  m.scale.setScalar(1 / s); m.position.set(0, (from + len / 2) / s, 0); m.frustumCulled = false; bone.add(m); return m;
}
function kpDress() {
  var H = KP.holder; if (!H) return;
  H.updateMatrixWorld(true);
  var g = new THREE.Group(); g.scale.setScalar(1 / H.scale.x); H.add(g); KD.g = g;              /* inside him: metres, his own axes */
  var glow = function (m) { m.emissive = new THREE.Color(0xff9a50); m.emissiveMap = m.map; m.emissiveIntensity = 0.18; KP.fur.push(m); return m; };
  var robeT = kdRobeTex(), hoodT = kdHoodTex();
  var mRobe = glow(new THREE.MeshStandardMaterial({ map: robeT, roughness: 0.9, metalness: 0, side: THREE.DoubleSide }));
  var mHood = glow(new THREE.MeshStandardMaterial({ map: hoodT, roughness: 0.95, metalness: 0, side: THREE.DoubleSide }));
  var mStone = new THREE.MeshStandardMaterial({ color: 0x67625a, roughness: 0.95, metalness: 0, flatShading: true, emissive: 0x1a110b, side: THREE.DoubleSide });      /* (the plate's model is wound inside out: both sides drawn) */
  var mGold = new THREE.MeshStandardMaterial({ color: 0xc9a23a, roughness: 0.35, metalness: 0.75, emissive: 0x3a2608 });
  KD.mats = [mRobe, mHood, mStone, mGold];
  /* the robe round his chest, under the cowl and the plate */
  var up = new THREE.Mesh(kdRingGeo(KD_RIGID.map(function (r) { return [r[0], r[1], r[2], -0.01, 0]; }), KD_NJ, 1.0, 0.93, 0), mRobe); g.add(up);      /* (the canvas's bottom is v = 0: the hem) */
  /* the skirt: its rings are worked out every frame so it hangs and swings (see kdStep) */
  var sk = kdRingGeo((function () { var a = []; for (var k = 0; k <= KD_NK; k++) a.push([KD_A - KD_L * k / KD_NK, 0.44, 0.5, -0.01, 0]); return a; })(), KD_NJ, 0.93, 0.0, 0);
  sk.attributes.position.setUsage(THREE.DynamicDrawUsage); KD.sk = new THREE.Mesh(sk, mRobe); KD.sk.frustumCulled = false; g.add(KD.sk);
  /* the hood and cowl, with a gold rim round the opening */
  var hood = new THREE.Mesh(kdRingGeo(KD_HOOD, 30, 0, 1, 0), mHood); g.add(hood);
  /* his eyes: two red coals under the hood, lit only once he's awake (Dec 8) */
  var eyeM = new THREE.MeshBasicMaterial({ color: 0xff2a14 }), glowT = kdCanvas(64, 64, function (c, w, h) { var gr = c.createRadialGradient(32, 32, 1, 32, 32, 31); gr.addColorStop(0, 'rgba(255,130,90,1)'); gr.addColorStop(0.3, 'rgba(255,40,20,0.5)'); gr.addColorStop(1, 'rgba(255,20,10,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  KD.eyes = new THREE.Group(); KD.eyes.visible = false; g.add(KD.eyes);
  [-1, 1].forEach(function (sd) {
    var e = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), eyeM); e.position.set(KD_EYE[0], KD_EYE[1], sd * KD_EYE[2]); KD.eyes.add(e);
    var gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); gl.scale.set(0.36, 0.36, 1); gl.position.copy(e.position); gl.position.x += 0.04; KD.eyes.add(gl);
  });
  H.updateMatrixWorld(true); KP.B.Head_Bone_03.attach(KD.eyes);                                        /* they ride on his head, wherever it turns */
  var hp = hood.geometry.attributes.position, NJh = 30, edge = [], r;
  for (r = KD_HOOD.length - 1; r >= 3; r--) edge.push(new THREE.Vector3().fromBufferAttribute(hp, r * (NJh + 1)));
  edge.push(new THREE.Vector3().fromBufferAttribute(hp, 2 * (NJh + 1)));
  for (r = 3; r < KD_HOOD.length; r++) edge.push(new THREE.Vector3().fromBufferAttribute(hp, r * (NJh + 1) + NJh));
  edge.forEach(function (p) { p.x += 0.012; });
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(edge), 80, 0.032, 6, false), mGold));
  /* his stone Mk III armor: the chest plate over the robe, the pads on his shoulders */
  var ch = kdPack('kArmor');
  var front = 0.55;
  if (ch) { var cm = new THREE.Mesh(ch, mStone); cm.rotation.y = Math.PI / 2; cm.scale.set(1.55, 1.25, 3.0); cm.position.set(0.03, -0.74, 0); g.add(cm); KD.chest = cm;
    cm.updateMatrix(); ch.computeBoundingBox(); front = ch.boundingBox.clone().applyMatrix4(cm.matrix).max.x; }
  var pd = kdPack('kPads');
  if (pd) { var pm = new THREE.Mesh(pd, mStone); pm.rotation.y = Math.PI / 2; pm.scale.setScalar(1.8); pm.position.set(-0.02, 0.02, 0); g.add(pm); KD.pads = pm; }
  /* the gold idol on his chest */
  var med = new THREE.Mesh(crIdolGeo(), crIdolMat('gold')); med.scale.setScalar(1.35); med.rotation.y = Math.PI / 2; med.position.set(front - 0.1, -0.36, 0); g.add(med); KD.med = med;
  /* wide sleeves: close on the upper arm, opening into a gold-hemmed bell past the elbow */
  [KP_SIDE.L, KP_SIDE.R].forEach(function (S) {
    kdSleeve(KP.B[S.up], 0.27, 0.29, -0.02, KP.L1 * 0.98, mRobe, function (u, v) { return [u * 0.4, 0.3 + v * 0.4]; });
    kdSleeve(KP.B[S.fo], 0.28, 0.43, -0.06, 0.7, mRobe, function (u, v) { return [u * 0.4, (1 - v) * 0.4]; });      /* its open end gets the hem's gold band */
  });
  KD.on = true; KD.px = KP.x; KD.pz = KP.z;
}
/* where the robe's hem can rest: his seat while he sits on it, else the altar or the floor */
function kdFloor(x, z) {
  var seated = KP.state === 'sleep' || (KP.state === 'wake' && KP.st < 1.3);
  if (seated && Math.abs(x) < 0.95 && z > -7.45 && z < -6.38) return KP_Y + 1.2;
  return kpGround(x, z);
}
var kdM = new THREE.Matrix4(), kdI = new THREE.Matrix4(), kdP = new THREE.Vector3(), kdQ = new THREE.Vector3(), kdC = new THREE.Vector3(), kdF = new THREE.Vector3(), kdS = new THREE.Vector3();
function kdStep(dt) {
  if (!KD.on || !KD.sk) return;
  if (KD.eyes) KD.eyes.visible = KP.state !== 'sleep' && KP.state !== 'load' && KP.state !== 'dead';
  /* how fast he's going: the hem trails behind him */
  var vx = (KP.x - KD.px) / Math.max(dt, 1e-3), vz = (KP.z - KD.pz) / Math.max(dt, 1e-3); KD.px = KP.x; KD.pz = KP.z;
  var k = 1 - Math.exp(-dt * 4); KD.trail.x += (Math.max(-0.5, Math.min(0.5, -vx * 0.22)) - KD.trail.x) * k; KD.trail.z += (Math.max(-0.5, Math.min(0.5, -vz * 0.22)) - KD.trail.z) * k;
  if (KP.seen === false) return;
  KD.g.updateMatrixWorld(true); kdM.copy(KD.g.matrixWorld); kdI.copy(kdM).invert();
  kdC.set(-0.01, KD_A, 0).applyMatrix4(kdM);                                    /* where the skirt hangs from */
  kdF.set(Math.sin(KP.yaw), 0, Math.cos(KP.yaw)); kdS.set(-Math.cos(KP.yaw), 0, Math.sin(KP.yaw));      /* his forward and his right, level */
  var P = KD.sk.geometry.attributes.position, sway = 0.025 * Math.sin(KP.t * 1.3), r, j, n = 0;
  for (r = 0; r <= KD_NK; r++) {
    var t = r / KD_NK, d = KD_L * t, rx = 0.44 + 0.38 * Math.sqrt(t) * (0.6 + 0.4 * t), rz = 0.5 + 0.38 * Math.sqrt(t) * (0.6 + 0.4 * t), fold = 0.09 * t, w = Math.min(1, d / 0.55), hang = Math.pow(t, 1.3), ww = w * w * (3 - 2 * w);
    for (j = 0; j <= KD_NJ; j++, n++) {
      var az = -Math.PI + 2 * Math.PI * j / KD_NJ, f = 1 + fold * Math.sin(az * 7 + 1.3 + t * 2), cx = Math.cos(az) * rx * f, cz = Math.sin(az) * rz * f;
      kdP.set(-0.01 + cx, KD_A - d, cz).applyMatrix4(kdM);                        /* held stiff by his body */
      kdQ.copy(kdC).addScaledVector(kdF, cx).addScaledVector(kdS, cz); kdQ.y -= d;  /* hanging straight down */
      kdQ.x += (KD.trail.x + sway * kdF.x) * hang; kdQ.z += (KD.trail.z + sway * kdF.z) * hang;
      kdP.lerp(kdQ, ww);
      var fl = kdFloor(kdP.x, kdP.z) + 0.02;
      if (kdP.y < fl) { var ex = fl - kdP.y, ox = kdP.x - kdC.x, oz = kdP.z - kdC.z, ol = Math.hypot(ox, oz) || 1; kdP.y = fl; kdP.x += ox / ol * ex * 0.35; kdP.z += oz / ol * ex * 0.35; }      /* it piles where it meets the floor */
      if (r === Math.round(KD_NK * 0.45) && j === 0) KD.c1.copy(kdC).addScaledVector(kdF, 0).setY(kdP.y);
      if (r === Math.round(KD_NK * 0.8) && j === 0) KD.c2.copy(kdC).setY(kdP.y);
      kdP.applyMatrix4(kdI); P.setXYZ(n, kdP.x, kdP.y, kdP.z);
    }
  }
  P.needsUpdate = true; KD.sk.geometry.computeVertexNormals();
}

if (window.__kp) window.__kp.KD = KD;
