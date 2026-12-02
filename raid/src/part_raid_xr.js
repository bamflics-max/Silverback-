/* ================================================================== */
/* The night raid in a headset. The arm movement is the code in        */
/* part4_xr.js, which follows Gorilla Tag's own open-source rules;     */
/* this part gives it the raid's world: Gorilla Tag's true body size,  */
/* the dunes as solid ground, the ride in on the helicopter, plain     */
/* gloves for hands, and lighting cheap enough for a Quest 2 to keep   */
/* its full frame rate.                                                 */
/* ================================================================== */
/* Gorilla Tag puts the ground 0.49 m under your eyes. The fort is built for an ape whose eyes are 1.1 m up (the height every view in the look test */
/* was taken from), so everything about you is 2.25 times Gorilla Tag's: reach, speed, gravity. Scaled together like that it feels exactly the same. */
BODY.k = 2.25; XRG.k = 2.25; G = 9.8 * 2.25; HAND.scale = 1.12;
['poolO', 'blob', 'strip', 'roadD', 'pathD', 'streakD', 'patchB', 'wire', 'razorW', 'netC', 'frond', 'bush', 'ropeT', 'redC2', 'tentC', 'clothA', 'clothB', 'clothC'].forEach(function (k) { NOHIT[k] = 1; });      /* marks, wires, cloth and leaves: a hand goes through them */
['corr', 'gateS', 'genY', 'canR', 'gunK', 'gunP'].forEach(function (k) { KIND[k] = 1; }); ['sandT', 'coyC', 'coyP', 'gearO', 'gearK', 'furA', 'furB', 'furC', 'sandG', 'driftD'].forEach(function (k) { KIND[k] = 3; });
var VRR = { mode: 'off', L0: V(0, 1.4, 0), yawPrev: 0, fade: 0, fadeDir: 0, then: null, held: {}, fpsT: 0, fpsN: 0, fps: 0, meter: null, meterC: null, shade: null, rotor: null, vol: 0, baked: false, lightOn: false };

/* ---------------- the dunes are solid: the ground is a formula, so it needs no triangles ---------------- */
var nearestWalls = nearest;
nearest = function (px, py, pz, r) {
  var q = nearestWalls(px, py, pz, r), up = py - gh(px, pz);
  if (up < r + 0.7) {
    var e = 0.35, nx = gh(px - e, pz) - gh(px + e, pz), nz = gh(px, pz - e) - gh(px, pz + e), ny = 2 * e, l = Math.sqrt(nx * nx + ny * ny + nz * nz), d = up * ny / l;
    if (d < r && (!q.hit || d < q.d)) { q.hit = true; q.d = d; q.nx = nx / l; q.ny = ny / l; q.nz = nz / l; q.kind = 3; }
  }
  return q;
};
var buildWalls = buildCollision;
buildCollision = function (world) {                       /* things that move (the helicopter, the searchlights' lamps) are not part of the solid world */
  var out = [RD.heli].concat(RD.beams.map(function (b) { return b.head; })), par = out.map(function (o) { return o.parent; });
  out.forEach(function (o, i) { if (par[i]) par[i].remove(o); });
  var n = buildWalls(world);
  out.forEach(function (o, i) { if (par[i]) par[i].add(o); });
  return n;
};
inStreet = function () { return true; };
var toastAll = toast;
toast = function (a, secs, b) { toastAll(/elevator/.test(a) ? 'Back to the landing' : a, secs, b); };      /* the one message the shared movement code words for Silverback */
/* The apes in the look test are stand-ins made of blocks. Up close in a headset they would be the first thing you see, so this build has none: */
/* the fort is empty until the real ape is designed.                                                                                            */
squads = function () {};
var raidBuildAll = raidBuild;
raidBuild = function (world) { var r = raidBuildAll(world); if (RD.riders && RD.riders.parent) RD.riders.parent.remove(RD.riders); return r; };
var raidUIAll = raidUI;
raidUI = function () { raidUIAll(); var row = $('g-mode'); if (row) row.style.display = 'none'; };

/* ---------------- lighting a Quest 2 can afford ---------------- */
/* The look-around page lights every pixel from all 13 lamps. In the headset the lamps that never change are worked out once, per corner, and kept  */
/* with the shape; only the four that move or flicker (two searchlights, the fire, the helicopter's cabin) are worked out live, and per corner too.  */
/* So that light still pools properly round a lamp, big flat faces near one are cut into smaller pieces first.                                       */
var XR_NEAR = [[3, 5.5], [4, 5.5], [5, 5.5], [6, 5], [7, 4.5], [8, 4.5], [9, 5.5], [11, 3.5], [12, 6]], XR_FIXED = [0, 3, 4, 5, 6, 7, 8, 11, 12];
var REFINE_SKIP = { poolO: 1, blob: 1, strip: 1, roadD: 1, pathD: 1, streakD: 1, patchB: 1, netC: 1, frond: 1, bush: 1 };
function refineBuckets() {
  var lamps = XR_NEAR.map(function (e) { var p = RAID_LIGHTS.lamps[e[0]].pos; return [p.x, p.y, p.z, e[1] * 1.7]; }), before = 0, after = 0;
  function longest(a, b) {                                 /* how long an edge may be: short near a lamp, where light changes quickly */
    var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, mz = (a[2] + b[2]) / 2, len = Math.sqrt((a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1]) + (a[2] - b[2]) * (a[2] - b[2])), i;
    for (i = 0; i < lamps.length; i++) { var L = lamps[i], dx = mx - L[0], dy = my - L[1], dz = mz - L[2], reach = L[3] + len * 0.5; if (dx * dx + dy * dy + dz * dz < reach * reach) return len > 1.3; }
    return len > 6.5;
  }
  function mid(a, b) { var nx = a[3] + b[3], ny = a[4] + b[4], nz = a[5] + b[5], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, nx / l, ny / l, nz / l, (a[6] + b[6]) / 2, (a[7] + b[7]) / 2]; }
  Object.keys(buckets).forEach(function (key) {
    var bk = buckets[key], n = bk.pos.length / 9; if (!n || REFINE_SKIP[key]) return;
    var uvs = bk.uv.length === n * 6, P = [], N = [], U = [], stack = [], t, v;
    function vert(i) { return [bk.pos[i * 3], bk.pos[i * 3 + 1], bk.pos[i * 3 + 2], bk.nrm[i * 3], bk.nrm[i * 3 + 1], bk.nrm[i * 3 + 2], uvs ? bk.uv[i * 2] : 0, uvs ? bk.uv[i * 2 + 1] : 0]; }
    before += n;
    for (t = 0; t < n; t++) {
      stack.push([vert(t * 3), vert(t * 3 + 1), vert(t * 3 + 2)]);
      while (stack.length) {
        var T3 = stack.pop(), a = T3[0], b = T3[1], c = T3[2], f0 = longest(a, b), f1 = longest(b, c), f2 = longest(c, a);
        if (!f0 && !f1 && !f2) { for (v = 0; v < 3; v++) { var w = T3[v]; P.push(w[0], w[1], w[2]); N.push(w[3], w[4], w[5]); U.push(w[6], w[7]); } after++; continue; }
        var m0 = f0 ? mid(a, b) : null, m1 = f1 ? mid(b, c) : null, m2 = f2 ? mid(c, a) : null;
        if (f0 && f1 && f2) stack.push([a, m0, m2], [m0, b, m1], [m2, m1, c], [m0, m1, m2]);
        else if (f0 && f1) stack.push([m0, b, m1], [a, m0, m1], [a, m1, c]);
        else if (f1 && f2) stack.push([m1, c, m2], [b, m1, m2], [b, m2, a]);
        else if (f2 && f0) stack.push([m2, a, m0], [c, m2, m0], [c, m0, b]);
        else if (f0) stack.push([a, m0, c], [m0, b, c]);
        else if (f1) stack.push([b, m1, a], [m1, c, a]);
        else stack.push([c, m2, b], [m2, a, b]);
      }
    }
    bk.pos = P; bk.nrm = N; bk.uv = U;
  });
  VRR.refined = [before, after];
}
var finalizeWhole = finalize;
finalize = function (group, mats) { try { refineBuckets(); } catch (e) { problem('headset lighting', e); } return finalizeWhole(group, mats); };

var XRV_HEAD = [
  'uniform vec3 uLP[13]; uniform vec3 uLD[13]; uniform vec3 uLC[13]; uniform vec3 uLK[13];',
  'uniform vec3 uAmbS; uniform vec3 uAmbG; uniform float uFogD; uniform float uWrap; uniform float uTwo; uniform vec2 uRep;',
  'varying vec3 vL; varying float vFog; varying vec2 vUv; varying vec3 vW; varying vec3 vN;',
  'vec3 lamp(vec3 P, vec3 D, vec3 C, vec3 K, vec3 w, vec3 n) {',
  '  vec3 d = P - w; float dist = length(d); vec3 l = d / dist;',
  '  float fall = smoothstep(K.y, K.x, dot(-l, D)) / (1.0 + dist * dist / (K.z * K.z));',
  '  float nd = dot(n, l); if (uTwo > 0.5) nd = abs(nd);',
  '  return C * (max((nd + uWrap) / (1.0 + uWrap), 0.0) * fall);',
  '}'].join('\n');
var XRV_TAIL = '  vL = L; vW = w.xyz; vN = n; vFog = exp(-length(w.xyz - cameraPosition) * uFogD); vUv = uv * uRep; gl_Position = projectionMatrix * viewMatrix * w;\n}';
var XRV_BAKED = 'attribute vec3 lit;\n' + XRV_HEAD + '\nvoid main(){\n  vec4 w = modelMatrix * vec4(position, 1.0); vec3 n = normalize(mat3(modelMatrix) * normal);\n  vec3 L = lit;\n' +
  [9, 10].map(function (i) { return '  L += lamp(uLP[' + i + '], uLD[' + i + '], uLC[' + i + '], uLK[' + i + '], w.xyz, n);'; }).join('\n') + '\n' + XRV_TAIL;
var XRV_FULL = XRV_HEAD + '\nvoid main(){\n  vec4 w = modelMatrix * vec4(position, 1.0); vec3 n = normalize(mat3(modelMatrix) * normal);\n  vec3 L = mix(uAmbG, uAmbS, n.y * 0.5 + 0.5);\n  for (int i = 0; i < 13; i++) L += lamp(uLP[i], uLD[i], uLC[i], uLK[i], w.xyz, n);\n' + XRV_TAIL;
function xrFrag(beams) {                                  /* the two searchlights sweep, so on fixed surfaces they are worked out per pixel: a moving pool of light needs a clean edge */
  return [
    'precision highp float;',
    'uniform vec3 uColor; uniform vec3 uFogC; uniform sampler2D uMap; uniform float uUseMap; uniform float uCut; uniform float uGlow; uniform float uWrap; uniform float uTwo;',
    'uniform vec3 uLP[13]; uniform vec3 uLD[13]; uniform vec3 uLC[13]; uniform vec3 uLK[13];',
    'varying vec3 vL; varying float vFog; varying vec2 vUv; varying vec3 vW; varying vec3 vN;',
    'vec3 beam(vec3 P, vec3 D, vec3 C, vec3 K, vec3 n) {',
    '  vec3 d = P - vW; float d2 = dot(d, d); vec3 l = d * inversesqrt(d2);',
    '  float nd = dot(n, l); if (uTwo > 0.5) nd = abs(nd);',
    '  return C * (max((nd + uWrap) / (1.0 + uWrap), 0.0) * smoothstep(K.y, K.x, dot(-l, D)) / (1.0 + d2 / (K.z * K.z)));',
    '}',
    'void main(){',
    '  vec3 base = uColor; float alpha = 1.0;',
    '  if (uUseMap > 0.5) { vec4 t = texture2D(uMap, vUv); if (uCut > 0.5 && t.a < 0.5) discard; base *= t.rgb; alpha = t.a; }',
    '  if (alpha < 0.004) discard;',
    '  vec3 L = vL;',
    beams ? '  vec3 n = normalize(vN); L += beam(uLP[1], uLD[1], uLC[1], uLK[1], n) + beam(uLP[2], uLD[2], uLC[2], uLK[2], n);' : '',
    '  gl_FragColor = vec4(mix(uFogC, base * (L + uGlow), vFog), alpha);',
    '}'].join('\n');
}
var XRF_BAKED = xrFrag(true), XRF_FULL = xrFrag(false);
function liveCopy(m) {                                    /* the same surface for something that moves: lit live by every lamp, since it has no fixed place to work light out for */
  var c = new T.ShaderMaterial({ vertexShader: m.vertexShader, fragmentShader: m.fragmentShader, uniforms: m.uniforms, side: m.side, transparent: m.transparent, depthWrite: m.depthWrite, extensions: { derivatives: true } });
  c.userData.live = true; ROOM_MATS.push(c); return c;
}
var bakeI = new T.Matrix4();
function xrBake() {
  if (VRR.baked) return; VRR.baked = true;
  var copies = new Map();
  [RD.heli].concat(RD.beams.map(function (b) { return b.head; })).forEach(function (root) { root.traverse(function (o) { if (o.isMesh && o.material && o.material.uniforms && o.material.uniforms.uLP) { if (!copies.has(o.material)) copies.set(o.material, liveCopy(o.material)); o.material = copies.get(o.material); } }); });
  var U = RAID_LIGHTS.uni, wrap = U.uWrap.value, as = RD.sky0, ag = RD.gnd0, count = 0;
  var lamps = XR_FIXED.map(function (i) { var p = U.uLP.value[i], d = U.uLD.value[i], c = U.uLC.value[i], k = U.uLK.value[i]; return [p.x, p.y, p.z, d.x, d.y, d.z, c.r, c.g, c.b, k.x, k.y, k.z]; });
  scene.traverse(function (o) {
    if (!o.isMesh || !o.material || !o.material.uniforms || !o.material.uniforms.uLP || o.material.userData.live) return;
    var g = o.geometry, pos = g.attributes.position, nor = g.attributes.normal; if (!pos || !nor || g.attributes.lit) return;
    o.updateWorldMatrix(true, false); var e = o.matrixWorld.elements, moved = !o.matrixWorld.equals(bakeI);
    var two = o.material.side === T.DoubleSide, P = pos.array, N = nor.array, n = pos.count, lit = new Float32Array(n * 3), i, j;
    for (i = 0; i < n; i++) {
      var x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], nx = N[i * 3], ny = N[i * 3 + 1], nz = N[i * 3 + 2];
      if (moved) { var X0 = x, Y0 = y, Z0 = z, A = nx, B = ny, C = nz, nl; x = e[0] * X0 + e[4] * Y0 + e[8] * Z0 + e[12]; y = e[1] * X0 + e[5] * Y0 + e[9] * Z0 + e[13]; z = e[2] * X0 + e[6] * Y0 + e[10] * Z0 + e[14]; nx = e[0] * A + e[4] * B + e[8] * C; ny = e[1] * A + e[5] * B + e[9] * C; nz = e[2] * A + e[6] * B + e[10] * C; nl = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; nx /= nl; ny /= nl; nz /= nl; }
      var h = ny * 0.5 + 0.5, r = ag.r + (as.r - ag.r) * h, gg = ag.g + (as.g - ag.g) * h, b = ag.b + (as.b - ag.b) * h;
      for (j = 0; j < lamps.length; j++) {
        var L = lamps[j], dx = L[0] - x, dy = L[1] - y, dz = L[2] - z, d2 = dx * dx + dy * dy + dz * dz, kk = L[11] * L[11]; if (d2 > kk * 60) continue;
        var dist = Math.sqrt(d2) || 1e-6, lx = dx / dist, ly = dy / dist, lz = dz / dist, cone = (-(lx * L[3] + ly * L[4] + lz * L[5]) - L[10]) / (L[9] - L[10]); cone = cone < 0 ? 0 : cone > 1 ? 1 : cone; cone = cone * cone * (3 - 2 * cone);
        var nd = nx * lx + ny * ly + nz * lz; if (two && nd < 0) nd = -nd; var f = (nd + wrap) / (1 + wrap); if (f <= 0) continue; f *= cone / (1 + d2 / kk);
        r += L[6] * f; gg += L[7] * f; b += L[8] * f;
      }
      lit[i * 3] = r; lit[i * 3 + 1] = gg; lit[i * 3 + 2] = b;
    }
    g.setAttribute('lit', new T.BufferAttribute(lit, 3)); count += n;
  });
  VRR.bakedVerts = count;
}
function xrLight(on) {                                     /* swap every surface to its headset version, or back */
  if (on === VRR.lightOn) return; VRR.lightOn = on;
  if (on) xrBake();
  ROOM_MATS.forEach(function (m) {
    if (on) { if (!m.userData.v0) { m.userData.v0 = m.vertexShader; m.userData.f0 = m.fragmentShader; } m.uniforms.uTwo = { value: m.side === T.DoubleSide ? 1 : 0 }; m.vertexShader = m.userData.live ? XRV_FULL : XRV_BAKED; m.fragmentShader = m.userData.live ? XRF_FULL : XRF_BAKED; }
    else if (m.userData.v0) { m.vertexShader = m.userData.v0; m.fragmentShader = m.userData.f0; }
    m.needsUpdate = true;
  });
}

/* ---------------- your hands: plain gloves, the right size, fingers that close with the triggers ---------------- */
makeMe = function () {
  var glove = roomMat({ color: 0x8c7a58, glow: 0.3 }), cuff = roomMat({ color: 0x4a4034, glow: 0.22 }); glove.userData.live = cuff.userData.live = true;      /* a little of their own light, so you can always find your hands in the dark */
  XRG.handsVis = [makeHand(glove, cuff, true), makeHand(glove, cuff, false)];
  XRG.handsVis.forEach(function (hp) { hp.group.visible = false; scene.add(hp.group); curlHand(hp, 0.2, 0.2, 0.2); });
  XRG.me = { root: new T.Group() };
};
var handW = V(0, 0, 0);
poseMe = function () {
  var hs = HAND.scale * XRG.k; YQ.setFromAxisAngle(YAX, XRG.yaw);
  XRG.hands.forEach(function (h, i) {
    var hp = XRG.handsVis[i]; hp.group.visible = h.tracked; if (!h.tracked) return;
    GQ.copy(YQ).multiply(h.q); h.wq.copy(GQ);
    hp.group.position.copy(VRR.mode === 'free' && XRG.aligned ? h.last : toWorld(h.local, handW)); hp.group.quaternion.copy(GQ); hp.group.scale.set(hp.side * hs, hs, hs);
    var grip = button(h, 1), trig = button(h, 0); curlHand(hp, 0.15 + 0.85 * trig, 0.15 + 0.85 * grip, 0.15 + 0.85 * Math.max(grip, trig) * 0.9);
  });
};

/* ---------------- what you hear and read ---------------- */
function rotorSound() {                                   /* the helicopter: low rumble chopped at the rate its blades pass */
  if (!SND || VRR.rotor) return;
  try {
    var c = SND.ctx, n = c.sampleRate * 2, buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0), seed = 11, i;
    for (i = 0; i < n; i++) { seed = (seed * 16807) % 2147483647; d[i] = seed / 1073741823.5 - 1; }
    var src = c.createBufferSource(); src.buffer = buf; src.loop = true;
    var lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 210; lp.Q.value = 0.7;
    var chop = c.createGain(); chop.gain.value = 0.6; var lfo = c.createOscillator(); lfo.type = 'sawtooth'; lfo.frequency.value = 17.2; var depth = c.createGain(); depth.gain.value = 0.4; lfo.connect(depth); depth.connect(chop.gain);
    var hiss = c.createBiquadFilter(); hiss.type = 'bandpass'; hiss.frequency.value = 1500; hiss.Q.value = 0.6; var hg = c.createGain(); hg.gain.value = 0.05;
    var out = c.createGain(); out.gain.value = 0;
    src.connect(lp); lp.connect(chop); chop.connect(out); src.connect(hiss); hiss.connect(hg); hg.connect(out); out.connect(c.destination); src.start(); lfo.start();
    VRR.rotor = out;
  } catch (e) { VRR.rotor = null; }
}
function sign(name, w, h, x, y, z, pw) {                  /* a small card that rides with your head */
  var cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  var tex = new T.CanvasTexture(cv); tex.minFilter = T.LinearFilter; tex.generateMipmaps = false;
  var m = new T.Mesh(new T.PlaneGeometry(pw, pw * h / w), new T.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, fog: false }));
  m.position.set(x, y, z); m.renderOrder = 21; XRG.cam.add(m); VRR[name] = m; VRR[name + 'C'] = cv; return m;
}
function meterShow() {
  if (!VRR.meter) sign('meter', 256, 96, 0, -0.3, -0.8, 0.1);
  var g = VRR.meterC.getContext('2d'); g.clearRect(0, 0, 256, 96); g.font = '650 60px "Urbanist", sans-serif'; g.textBaseline = 'middle'; g.shadowColor = 'rgba(0,0,0,0.9)'; g.shadowBlur = 10;
  g.textAlign = 'center'; g.fillStyle = VRR.fps >= 68 ? '#bfe8c9' : VRR.fps >= 55 ? '#ecd9a0' : '#f0a79c'; g.fillText(VRR.fps + ' fps', 128, 50); VRR.meter.material.map.needsUpdate = true;
}
function shade(a) {                                       /* black over everything, for the moment you are moved */
  if (!VRR.shade) { VRR.shade = new T.Mesh(new T.PlaneGeometry(2, 2), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false })); VRR.shade.position.set(0, 0, -0.12); VRR.shade.renderOrder = 30; XRG.cam.add(VRR.shade); }
  VRR.shade.material.opacity = a; VRR.shade.visible = a > 0.003;
}
function blink(then) { VRR.fadeDir = 1; VRR.then = then; }  /* fade to black, do it, fade back */

/* ---------------- the ride in, and the ground after ---------------- */
function rideBegin() {
  VRR.mode = 'ride'; RD.t = 1; RD.yaw = heliYaw(1); RD.pitch = RD.roll = 0; RD.heli.visible = true; flyHeli(0);
  VRR.L0.copy(XRG.headLocal); FWD.set(0, 0, -1).applyQuaternion(XRG.headQ);
  XRG.yaw = RD.yaw + rideOff() - Math.atan2(FWD.x, FWD.z); VRR.yawPrev = RD.yaw;      /* whichever way you are facing in your room becomes out of the door, toward the compound */
  XRG.vel.set(0, 0, 0); XRG.aligned = false; rideSit(); if (VRR.fade > 0 && VRR.fadeDir === 0) VRR.fadeDir = -1;
  toast('Riding in', 7, 'A or X skips the ride');
}
var seatW = V(0, 0, 0), SEATV = V(-0.84, 1.85, 0.25);      /* in the door, with the cabin floor as far under your eyes as the ground will be */
function rideSit() {                                      /* keep you in the open door as the helicopter moves and turns: your own head movement still counts */
  XRG.yaw += Math.atan2(Math.sin(RD.yaw - VRR.yawPrev), Math.cos(RD.yaw - VRR.yawPrev)); VRR.yawPrev = RD.yaw;
  seatW.copy(SEATV).applyMatrix4(RD.heli.matrixWorld);
  var c = Math.cos(XRG.yaw), s = Math.sin(XRG.yaw), k = XRG.k, l = VRR.L0;
  XRG.pos.set(seatW.x - k * (l.x * c + l.z * s), seatW.y - k * l.y, seatW.z - k * (-l.x * s + l.z * c));
}
function landSpot() { RD.heli.updateMatrixWorld(true); var p = V(-3.3, 0, 0.25).applyMatrix4(RD.heli.matrixWorld); XRG.spawn.pos.set(p.x, 0, p.z); XRG.spawn.yaw = Math.atan2(1 - p.x, 16 - p.z); XRG.aligned = false; XRG.vel.set(0, 0, 0); }      /* straight out of the door you rode in, clear of the skids, facing the gate */
function getOff() {                                       /* onto the sand beside the helicopter */
  VRR.mode = 'free'; landSpot();
  toast('Push off the ground with your hands', 7, 'Right stick turns · B or Y rides in again');
}
function raidPad() {
  var L = XRG.hands[0], R = XRG.hands[1], sx = stickX(R), a = pressed(L, 4) || pressed(R, 4), b = pressed(L, 5) || pressed(R, 5), home = pressed(L, 3);
  if (!XRG.held.turn && Math.abs(sx) > 0.7) { XRG.held.turn = true; if (VRR.mode === 'free' && XRG.aligned) turn(sx > 0 ? -Math.PI / 4 : Math.PI / 4); else XRG.yaw += sx > 0 ? -Math.PI / 4 : Math.PI / 4; }
  else if (XRG.held.turn && Math.abs(sx) < 0.3) XRG.held.turn = false;
  if (VRR.fadeDir === 0) {
    if (a && !VRR.held.a && VRR.mode === 'ride') blink(function () { RD.t = 22.4; RD.yaw = heliYaw(22.4); RD.pitch = RD.roll = 0; flyHeli(0); getOff(); });
    if (b && !VRR.held.b && VRR.mode === 'free') blink(rideBegin);
    if (home && !VRR.held.home && VRR.mode === 'free') blink(function () { XRG.aligned = false; XRG.vel.set(0, 0, 0); });
  }
  VRR.held.a = a; VRR.held.b = b; VRR.held.home = home;
}
xrFrameTick = function (dt, frame) {
  XRG.frames = (XRG.frames || 0) + 1;
  try {
    if (frame && XRG.ref && XRG.session) readPoses(frame);
    var sdt = Math.min(dt, 1 / 30);
    if (XRG.poseSeen) {
      if (VRR.mode === 'wait') rideBegin();
      if (VRR.mode === 'ride' || RD.t < 39.6) RD.t = Math.min(39.7, RD.t + sdt);
      RD.heli.visible = RD.t < 39.6; flyHeli(sdt); raidAnimate(RD.t);
      raidPad();
      if (VRR.mode === 'ride') { rideSit(); if (RD.t >= 22.4 && VRR.fadeDir === 0) blink(getOff); }
      else if (VRR.mode === 'free') {
        if (!XRG.aligned) xrAlign();
        xrStep(sdt); toWorld(XRG.headLocal, HW);
        if (Math.hypot(HW.x, HW.z - 6) > 340 || HW.y < -30) { XRG.aligned = false; XRG.vel.set(0, 0, 0); }
      }
      poseMe();
    }
    if (VRR.fadeDir) { VRR.fade += VRR.fadeDir * dt / 0.22; if (VRR.fade >= 1) { VRR.fade = 1; VRR.fadeDir = -1; var fn = VRR.then; VRR.then = null; if (fn) fn(); } else if (VRR.fade <= 0) { VRR.fade = 0; VRR.fadeDir = 0; } shade(VRR.fade); }
    if (XRG.toastT > 0) { XRG.toastT -= dt; if (XRG.toastT <= 0 && XRG.toast) XRG.toast.visible = false; }
    var now = performance.now(); VRR.fpsN++; if (!VRR.fpsT) { VRR.fpsT = now; VRR.fpsN = 0; } else if (now - VRR.fpsT >= 1000) { VRR.fps = Math.round(VRR.fpsN * 1000 / (now - VRR.fpsT)); VRR.fpsT = now; VRR.fpsN = 0; meterShow(); }      /* real frames in the last real second */
    if (VRR.rotor) { toWorld(XRG.headLocal, HW); var far = HW.distanceTo(RD.heli.position), want = !RD.heli.visible ? 0 : VRR.mode === 'ride' ? 0.34 : 0.34 / (1 + far * far / 500); VRR.vol += (want - VRR.vol) * Math.min(1, dt * 3); VRR.rotor.gain.value = VRR.vol; }
  } catch (e) { if (!XRG.failed) { XRG.failed = true; problem('headset', e); } }
  XRG.rig.position.copy(XRG.pos); XRG.rig.rotation.set(0, XRG.yaw, 0); XRG.rig.scale.setScalar(XRG.k);
  toWorld(XRG.headLocal, HW); RD.sky.position.set(HW.x, 0, HW.z);
  renderer.render(scene, XRG.cam);
};
xrEnter = function () {
  XRG.on = true; XRG.aligned = false; XRG.poseSeen = false; XRG.failed = false;
  if (!XRG.col) buildCollision(XRG.world);
  xrDims(); XRG.groundAdj = 0;
  if (!XRG.handsVis) makeMe();
  xrLight(true); RD.hideVM = true; RD.vm.visible = RD.vm2.visible = false; if (RD.nv) raidNV(false);
  VRR.mode = 'wait'; VRR.fade = 1; VRR.fadeDir = 0; VRR.then = null; VRR.fpsT = 0; VRR.fpsN = 0; shade(1);      /* dark until the headset says where your head is, then the ride fades in */
  rotorSound();
  if (XRG.button) XRG.button.textContent = 'Exit VR';
};
xrExit = function () {
  XRG.on = false; XRG.session = null; XRG.ref = null; VRR.mode = 'off';
  xrLight(false); RD.hideVM = false; RD.heli.visible = true;
  if (VRR.rotor) { VRR.vol = 0; VRR.rotor.gain.value = 0; }
  (XRG.handsVis || []).forEach(function (hp) { hp.group.visible = false; });
  if (XRG.button) XRG.button.textContent = 'Enter VR';
  resize();
};
xrSetup = function (world) {
  XRG.world = world;
  XRG.rig = new T.Group(); XRG.cam = new T.PerspectiveCamera(70, 1, 0.05, 2600); XRG.rig.add(XRG.cam); scene.add(XRG.rig);
  for (var i = 0; i < 6; i++) XRG.hist.push(V(0, 0, 0));
  xrDims();
  xrButton();
  var n = document.querySelector('.xrnote'); if (n) n.textContent = 'To play it, open this page in your Quest’s browser.';
  if (navigator.xr) setTimeout(function () { try { if (XRG.button && !XRG.button.hidden) xrBake(); } catch (e) { problem('headset lighting', e); } }, 900);      /* work the fixed light out before anyone presses the button */
  if (window.__xrtest) window.__xrg = XRG;
  if (window.__manual || window.__xrtest) window.__xr = {
    build: function () { return buildCollision(world); }, size: function () { xrDims(); return XRG.D; }, vrr: VRR, RD: RD,
    spawn: function (x, z, yaw, headY, y) { VRR.mode = 'free'; XRG.spawn.pos.set(x, y || 0, z); XRG.spawn.yaw = yaw || 0; XRG.headLocal.set(0, headY || 1.6, 0); XRG.headQ.set(0, 0, 0, 1); xrAlign(); return xrState(); },
    step: function (dt, head, L, R, n) {
      for (var k = 0; k < (n || 1); k++) {
        if (head) XRG.headLocal.set(head[0], head[1], head[2]);
        [L, R].forEach(function (p, j) { var h = XRG.hands[j]; h.tracked = !!p; if (p) { h.local.set(p[0], p[1], p[2]); h.q.set(0, 0, 0, 1); h.wq.setFromAxisAngle(YAX, XRG.yaw); h.testB = null; } });
        xrStep(dt);
      }
      return xrState();
    },
    state: function () { return xrState(); },
    clear: function (x, y, z, r) { return !nearest(x, y, z, r).hit; },
    info: function () { var i = renderer.info.render, m = 0; scene.traverse(function (o) { if (o.isMesh && o.visible) m++; }); return { calls: i.calls, tris: i.triangles, meshes: m, refined: VRR.refined, baked: VRR.bakedVerts, solid: XRG.col ? XRG.col.n : 0 }; },
    light: xrLight
  };
};
