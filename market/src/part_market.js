/* ================= the temple bazaar: Idol Hands' shared market town =================
   His picks (Dec 6, 2026): a crumbling jungle temple turned bazaar (stone steps, torches, carved idols), reached by a trail from the camp's
   campfire; golden sunset; a sunken courtyard about 50 m across with a stone fountain ringed by carved ape statues in the middle, rented stalls
   in a ring round it, the shop and its great scale up the temple steps, trade tables under the arches along one side.
   Layout (y up; the temple is to the north, -z; the gate and the trail home to the south, +z; the arcade west, the fallen colonnade east):
     the courtyard floor at y -1.8 out to 14 m, five steps up to the terrace (y 0) at 16 m, the terrace's paving out to 25.5 m, jungle beyond;
     the temple's stairs from the courtyard up to its platform (y 3) between z -14 and -22, the platform to z -31 with the scale, the shop counter
     and the temple's front (columns, half its lintel fallen); three arches at x -21.3 front an arcade with six trade tables; broken columns east;
     the gate at z 23 and the trail running south from it.
   Stalls, columns, the arch, wall chunks, banners, a cart: Quaternius (CC0). Trees and plants: Quaternius's Stylized Nature MegaKit (CC0). */
var MK = { torches: [], stalls: [], tables: [], uT: { value: 0 }, t: 0, leaving: false };
var MK_F = -1.8, MK_R0 = 14, MK_R1 = 16, MK_RT = 25.5, MK_TOP = 3.0, MK_STEP = 0.36;
var MK_SPOT = V(0, 0, 26.5);
var MK_CTR = 0.36, MK_TBL = 0.34, MK_PAN = 0.3, MK_ARM = 1.9;      /* an ape's eyes are about half a metre up: the counter, the gun benches and the scale's pans sit at its chest (the base plate's tables are this high) */

/* the sunset: the sun low in the east-north-east, behind the broken columns; warm haze (the camp's trees read all of these when they're made) */
CAMP_SUN.set(0.86, 0.15, -0.36).normalize(); CAMP_SUNC[0] = 1.0; CAMP_SUNC[1] = 0.64; CAMP_SUNC[2] = 0.38;
CAMP_L = lightSet([0.5, 0.42, 0.48], [0.3, 0.2, 0.15]);
CAMP_HAZE = [
  'vec3 campHaze(vec3 d) {                                   /* the haze low in the sky: dusty rose, gold toward the sun */',
  '  float g = pow(max(dot(normalize(d), uSun), 0.0), 2.5);',
  '  return mix(vec3(0.74, 0.52, 0.5), vec3(1.0, 0.7, 0.4), g);',
  '}'].join('\n');
var MK_L = CAMP_L;

function mkAllMats() { return campAllMats(); }      /* (the camp's materials now include the bazaar's) */
function mkZone(fn) { LK = null; useLights(MK_L); fn(); fillLights(); finalize(EX.world, mkAllMats); }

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
function mkStairs(x) { return Math.abs(x) < 5.3; }
function mkUnderTemple(x, z) { return (Math.abs(x) < 5.3 && z < -13.6) || (Math.abs(x) < 9.2 && z < -21.8); }

/* ---- the courtyard: its floor, the five steps all round it, the terrace ---- */
function mkCourt() {
  mkBand('mkPave', 0, 0, 3.4, MK_F, MK_R0, MK_F, 72, 'up');
  for (var k = 0; k < 5; k++) {
    var r = MK_R0 + k * 0.4, y = MK_F + k * MK_STEP;
    mkBand('mkBlock', 0, 0, r, y, r, y + MK_STEP, 96, 'in', 0, Math.PI * 2, function (x, z) { return z < 0 && mkStairs(x); });
    mkBand('mkPave', 0, 0, r, y + MK_STEP, r + 0.4, y + MK_STEP, 96, 'up', 0, Math.PI * 2, function (x, z) { return z < 0 && mkStairs(x); });
  }
  mkBand('mkPave', 0, 0, MK_R1, 0, MK_RT, 0, 96, 'up', 0, Math.PI * 2, mkUnderTemple);
  mkBand('mkBlock', 0, 0, MK_RT, -0.5, MK_RT, 0, 96, 'out', 0, Math.PI * 2, mkUnderTemple);       /* the terrace's edge, a little proud of the jungle floor */
}
/* ---- the temple: its stairs up from the courtyard, the platform, the shop's counter, the scale, the temple's front ---- */
function mkTemple() {
  var n = 12, rise = (MK_TOP - MK_F) / n, depth = 8 / n, i;
  for (i = 0; i < n; i++) {
    var top = MK_F + (i + 1) * rise, z0 = -14 - i * depth;
    box('mkBlock', V(0, (MK_F + top) / 2, z0 - depth / 2), 10.6, top - MK_F, depth, 0, 'mkPave');
    [-1, 1].forEach(function (s) { box('mkBlock', V(s * 5.75, (MK_F + top + 0.55) / 2, z0 - depth / 2), 0.9, top + 0.55 - MK_F, depth + 0.02, 0); });      /* the stepped walls either side */
  }
  box('mkBlock', V(0, MK_TOP / 2, -26.5), 18.4, MK_TOP, 9, 0, 'mkPave');                                    /* the platform */
  [-1, 1].forEach(function (s) { box('mkBlock', V(s * 7.6, MK_TOP + 0.3, -22.25), 2.8, 0.6, 0.5, 0); });       /* low walls along its front edge, either side of the stairs */
  /* the temple's front: six columns, the two on the right broken; the lintel over the four left ones; the back wall with its dark doorway */
  [-7.5, -4.5, -1.5, 1.5, 4.5, 7.5].forEach(function (x, j) {
    var h = j === 4 ? 3.1 : j === 5 ? 1.4 : 6.2;
    box('mkBlock', V(x, MK_TOP + 0.25, -29.8), 1.3, 0.5, 1.3, 0);
    cyl('mkBlock', V(x, MK_TOP + 0.5, -29.8), 0.5, h, 12);
    if (h > 6) box('mkBlock', V(x, MK_TOP + 0.5 + h + 0.2, -29.8), 1.25, 0.4, 1.25, 0);
  });
  box('mkBlock', V(-3, MK_TOP + 7.75, -29.8), 12.4, 0.9, 1.5, 0);
  box('mkBlock', V(0, MK_TOP + 3.6, -31.4), 19, 7.2, 1.0, 0);
  quadUV('xDark', V(-1.6, MK_TOP + 0.02, -30.88), V(1.6, MK_TOP + 0.02, -30.88), V(1.6, MK_TOP + 3.8, -30.88), V(-1.6, MK_TOP + 3.8, -30.88), 0, 0, 1, 1);
  xprop('mkColFall', 8.5, MK_TOP, -26.3, -0.1, 1); xprop('mkColFall', 9.6, 0, -18.6, 2.1, 0.8);
  [-1, 1].forEach(function (s) { xprop('mkBanner', s * 8.6, MK_TOP, -23.3, 0, 1); });
  /* the shop: a long low stone counter with a wooden top (armor, bags and medkits stand on it; the guns are on the benches either side of the scale) */
  box('mkBlock', V(0, MK_TOP + (MK_CTR - 0.06) / 2, -28.0), 6.4, MK_CTR - 0.06, 1.0, 0); box('mkTable', V(0, MK_TOP + MK_CTR - 0.03, -28.0), 6.6, 0.06, 1.15, 0);
  /* braziers at the top of the stairs */
  [-1, 1].forEach(function (s) { mkBrazier(s * 6.4, MK_TOP, -22.7); });
}
function mkBrazier(x, y, z) {                                    /* a stone bowl of fire on a short pillar */
  cyl('mkBlock', V(x, y, z), 0.35, 0.8, 8); mkBand('mkBlock', x, z, 0.35, y + 0.8, 0.62, y + 1.15, 10, 'out'); mkBand('mkSoot', x, z, 0.3, y + 0.95, 0.56, y + 1.12, 10, 'up');
  box('mkFire', V(x, y + 1.3, z), 0.34, 0.36, 0.34, 0.7); box('mkFire', V(x + 0.08, y + 1.5, z - 0.04), 0.18, 0.22, 0.18, 0.2);
  addLight(V(x, y + 1.7, z), [1.0, 0.58, 0.26], 1.15, 0, 0, 11, 'none'); var L = LAMPS[LAMPS.length - 1]; lampHalo(EX.world, V(x, y + 1.45, z), 1.6, L, 0xffa040); MK.torches.push(L);
}
function mkTorch(x, y, z) {                                      /* a torch on a wooden post: an iron basket of fire */
  campLimb('cBeam', V(x, y, z), V(x, y + 2.3, z), 0.07, 0.055, 6);
  box('cIron', V(x, y + 2.36, z), 0.3, 0.16, 0.3, 0.4); box('mkFire', V(x, y + 2.55, z), 0.18, 0.26, 0.18, 0.4);
  addLight(V(x, y + 2.8, z), [1.0, 0.6, 0.28], 0.95, 0, 0, 10, 'none'); var L = LAMPS[LAMPS.length - 1]; lampHalo(EX.world, V(x, y + 2.6, z), 1.2, L, 0xffa040); MK.torches.push(L);
}
/* ---- the fountain: a wide round basin, a stone column with a bowl that spills a curtain of water, six carved apes round it ---- */
function mkFountain() {
  var F = MK_F, i;
  mkBand('mkBlock', 0, 0, 3.4, F, 3.4, F + 0.7, 40, 'out'); mkBand('mkBlock', 0, 0, 2.95, F + 0.7, 3.4, F + 0.7, 40, 'up');
  mkBand('mkBlock', 0, 0, 2.95, F + 0.1, 2.95, F + 0.7, 40, 'in'); mkBand('mkBlock', 0, 0, 0.9, F + 0.1, 2.95, F + 0.1, 40, 'up');
  cyl('mkBlock', V(0, F + 0.1, 0), 0.9, 0.8, 12); mkBand('mkBlock', 0, 0, 0.45, F + 0.9, 0.9, F + 0.9, 12, 'up');
  cyl('mkBlock', V(0, F + 0.9, 0), 0.45, 1.3, 12);
  mkBand('mkBlock', 0, 0, 0.45, F + 2.15, 1.3, F + 2.55, 20, 'down'); mkBand('mkBlock', 0, 0, 1.3, F + 2.55, 1.3, F + 2.7, 20, 'out'); mkBand('mkBlock', 0, 0, 1.15, F + 2.7, 1.3, F + 2.7, 20, 'up');
  cyl('mkBlock', V(0, F + 2.55, 0), 0.32, 0.55, 10);                                                         /* the spout in the bowl's middle */
  /* the carved apes: the hall's idol in stone on plinths, looking out over the market */
  for (i = 0; i < 6; i++) { var a = (i + 0.5) / 6 * Math.PI * 2, x = Math.sin(a) * 5.3, z = Math.cos(a) * 5.3; xprop('mkPlinth', x, F, z, a, 1); bigIdol(x, F + 0.7, z, 2.0, a); }
}
function mkWaterMat(fall) {
  var vs = 'varying vec3 vW; varying vec2 vUv; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vUv = uv; gl_Position = projectionMatrix * viewMatrix * w; }';
  var fs = fall ? ['uniform float uT; varying vec2 vUv;',
      'void main(){ float s = sin(vUv.x * 140.0) * 0.5 + 0.5; float f = fract(vUv.y * 3.0 + uT * 1.7 + s * 0.35);',
      '  float a = 0.22 + 0.3 * smoothstep(0.55, 1.0, f) * (0.4 + 0.6 * s);',
      '  gl_FragColor = vec4(mix(vec3(0.62, 0.78, 0.82), vec3(1.0, 0.86, 0.7), s * 0.4), a); }'].join('\n')
    : ['uniform float uT; uniform vec3 uSun; varying vec3 vW;',
      'void main(){ vec2 p = vW.xz; float r = sin(length(p) * 8.0 - uT * 3.0) * 0.5 + sin(p.x * 5.3 + uT * 1.7) * 0.25 + sin(p.y * 6.1 - uT * 1.3) * 0.25;',
      '  vec3 v = normalize(vW - cameraPosition); float fr = pow(1.0 - abs(v.y), 2.5);',
      '  vec3 c = mix(vec3(0.06, 0.2, 0.21), vec3(0.95, 0.6, 0.42), clamp(fr * 0.85 + r * 0.05, 0.0, 1.0));',
      '  vec3 rv = reflect(v, normalize(vec3(r * 0.04, 1.0, r * 0.03))); c += vec3(1.0, 0.78, 0.45) * pow(max(dot(rv, uSun), 0.0), 40.0) * 0.9;',
      '  gl_FragColor = vec4(c + 0.035 * r, 0.9); }'].join('\n');
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uT: MK.uT, uSun: { value: CAMP_SUN } }, vertexShader: vs, fragmentShader: fs });
}
function mkWater() {                                             /* the pool, the bowl's water and the curtain spilling from it */
  var pool = new THREE.Mesh(new THREE.RingGeometry(0.9, 2.95, 48, 1), mkWaterMat(false)); pool.rotation.x = -Math.PI / 2; pool.position.y = MK_F + 0.55; pool.renderOrder = 2; EX.world.add(pool);
  var bowl = new THREE.Mesh(new THREE.CircleGeometry(1.15, 24), mkWaterMat(false)); bowl.rotation.x = -Math.PI / 2; bowl.position.y = MK_F + 2.62; bowl.renderOrder = 2; EX.world.add(bowl);
  var fall = new THREE.Mesh(new THREE.CylinderGeometry(1.32, 1.5, 2.1, 40, 1, true), mkWaterMat(true)); fall.position.y = MK_F + 0.55 + 1.05; fall.renderOrder = 3; EX.world.add(fall);
  MK.water = [pool, bowl, fall];
}
/* ---- the great scale: a tall brass balance on the platform. You'll put loot in the near pan; the beam tips and the coins drop ---- */
function mkScale() {
  var x = 0, y = MK_TOP, z = -24.9;
  cyl('mkBlock', V(x, y, z), 0.9, 0.45, 12); mkBand('mkBlock', x, z, 0.6, y + 0.45, 0.9, y + 0.45, 12, 'up');
  var brass = new THREE.MeshStandardMaterial({ color: 0xc89a3c, metalness: 0.75, roughness: 0.32, emissive: 0x3a2408 }), g = new THREE.Group(); g.position.set(x, y + 0.45, z); EX.world.add(g);
  var post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 2.6, 10), brass); post.position.y = 1.3; g.add(post);
  var knob = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), brass); knob.position.y = 2.66; g.add(knob);
  var beam = new THREE.Group(); beam.position.y = 2.55; g.add(beam);
  var bar = new THREE.Mesh(new THREE.BoxGeometry(MK_ARM * 2 + 0.2, 0.1, 0.1), brass); beam.add(bar);
  var panY = MK_PAN - 0.05 - 0.45 - 2.55, down = V(0, -1, 0);                                                  /* the pans hang low: their rims at an ape's chest */
  var pans = [-1, 1].map(function (s) {
    var hang = new THREE.Group(); hang.position.x = s * MK_ARM; beam.add(hang);
    for (var c = 0; c < 3; c++) {
      var a = c / 3 * Math.PI * 2 + 0.5, end = V(Math.sin(a) * 0.72, panY + 0.05, Math.cos(a) * 0.72), ch = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, end.length(), 4), brass);
      ch.position.copy(end).multiplyScalar(0.5); ch.quaternion.setFromUnitVectors(down, end.clone().normalize()); hang.add(ch);
    }
    var pan = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.62, 0.1, 24), brass); pan.position.y = panY; hang.add(pan);
    return hang;
  });
  MK.scale = { g: g, beam: beam, pans: pans, tilt: 0, panY: panY };
}
/* ---- the arcade along the west side: three arches, a stone roof behind them, six trade tables in the shade ---- */
function mkArcade() {
  [-5, 0, 5].forEach(function (z) { xprop('mkArch', -21.3, 0.12, z, Math.PI / 2, 1); });
  box('mkBlock', V(-24.1, 0.06, 0), 6.4, 0.12, 15.6, 0, 'mkPave');
  box('mkBlock', V(-24.3, 4.95, 0), 6.6, 0.5, 15.6, 0);
  box('mkBlock', V(-27.4, 2.55, 0), 0.6, 5.0, 15.6, 0);
  [-1, 1].forEach(function (s) { box('mkBlock', V(-24.3, 2.55, s * 7.55), 6.0, 5.0, 0.5, 0); });
  [-6.0, -3.6, -1.2, 1.2, 3.6, 6.0].forEach(function (z) { mkTable(-24.3, 0.12, z); MK.tables.push(V(-24.3, 0.12 + 0.76, z)); });
  [-1, 1].forEach(function (s) { mkWallTorch(-27.0, 2.7, s * 3.6); });
}
function mkTable(x, y, z) {                                      /* a trade table: two traders face each other across it, along x */
  box('mkTable', V(x, y + 0.72, z), 1.9, 0.08, 1.0, 0);
  [[-0.82, -0.4], [0.82, -0.4], [-0.82, 0.4], [0.82, 0.4]].forEach(function (p) { box('cBeam', V(x + p[0], y + 0.34, z + p[1]), 0.09, 0.68, 0.09, 0); });
}
function mkWallTorch(x, y, z) {
  box('cIron', V(x + 0.16, y, z), 0.32, 0.06, 0.06, 0); box('cIron', V(x + 0.32, y + 0.1, z), 0.16, 0.14, 0.16, 0); box('mkFire', V(x + 0.32, y + 0.28, z), 0.12, 0.2, 0.12, 0.3);
  addLight(V(x + 0.5, y + 0.4, z), [1.0, 0.6, 0.3], 0.8, 0, 0, 8, 'none'); var L = LAMPS[LAMPS.length - 1]; lampHalo(EX.world, V(x + 0.32, y + 0.34, z), 0.9, L, 0xffa040); MK.torches.push(L);
}
/* ---- rented stalls in a ring round the fountain, leaving the four ways in clear ---- */
function mkStalls() {
  for (var i = 0; i < 8; i++) {
    var a = (i + 0.5) / 8 * Math.PI * 2, x = Math.sin(a) * 10.2, z = Math.cos(a) * 10.2;
    xprop('mkStall', x, MK_F, z, a + Math.PI / 2, 1);      /* its long counter side toward the fountain (the model's counters run along its x) */ MK.stalls.push({ x: x, z: z, a: a });
  }
}
/* ---- the east side: a colonnade that fell long ago, two wall chunks, a market cart ---- */
function mkRuins() {
  [-8, -4, 0, 4, 8].forEach(function (z, i) { xprop('mkColStand', 20.6 + (i % 2) * 0.4, 0, z, i * 1.3, 1, null, i === 2 ? 0.6 : i === 4 ? 0.8 : 1); });
  xprop('mkColFall', 18.4, 0, 11.6, 0.8, 1);
  xprop('mkWallBit', 22.2, 0, -12.6, -0.4, 1); xprop('mkWallBit', 22.6, 0, 12.9, 0.5, 1);
  xprop('mkCart', 12.6, 0, 18.6, 2.5, 1);
}
/* ---- the gate to the south and the trail home ---- */
function mkGate() {
  xprop('mkArch', 0, 0, 23.3, 0, 1);
  [-1, 1].forEach(function (s) { xprop('mkBanner', s * 3.6, 0, 23.0, 0, 1); });
  mkTorch(-2.6, 0, 21.6);
}
var MK_TRAIL = [[0, 22], [0.4, 28], [-0.6, 34], [0.8, 41], [-0.4, 48], [0.6, 55], [0, 63]];
function mkTrailX(z) {                                         /* where the trail's middle is at z */
  for (var i = 0; i < MK_TRAIL.length - 1; i++) { var a = MK_TRAIL[i], b = MK_TRAIL[i + 1]; if (z >= a[1] && z <= b[1]) return a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]); }
  return 0;
}
function mkTrail() {
  for (var z = 23.5; z < 63; z += 1.5) {
    var x0 = mkTrailX(z), x1 = mkTrailX(z + 1.5), w0 = 1.3 + 0.2 * Math.sin(z * 0.7), w1 = 1.3 + 0.2 * Math.sin((z + 1.5) * 0.7);
    quadUV('mkDirt', V(x0 - w0, 0.012, z), V(x0 + w0, 0.012, z), V(x1 + w1, 0.012, z + 1.5), V(x1 - w1, 0.012, z + 1.5), x0 - w0, z, x1 + w1, z + 1.5);
  }
}
function mkGround() {                                             /* the jungle floor round the terrace: a band near it, tiles further out */
  mkBand('cForest', 0, 0, MK_RT - 0.1, -0.04, 42, -0.04, 64, 'up');
  for (var x = -128; x < 128; x += 8) for (var z = -128; z < 128; z += 8) {
    var far = Math.hypot(Math.abs(x + 4) + 4, Math.abs(z + 4) + 4), near = Math.hypot(Math.max(0, Math.abs(x + 4) - 4), Math.max(0, Math.abs(z + 4) - 4));
    if (far < 41 || near > 128) continue;
    quadUV('cForest', V(x, -0.07, z), V(x, -0.07, z + 8), V(x + 8, -0.07, z + 8), V(x + 8, -0.07, z), x, z, x + 8, z + 8);
  }
}
/* ---- the jungle: big trees you can climb round the ruins, ferns and big-leaved plants crowding the terrace's edge, the far trees as pictures ---- */
function mkJungle() {
  var plants = {}, near = [], far = [], NEAR = ['tree1', 'tree2', 'tree3', 'tree4', 'tree5'], i, j;
  function add(name, it) { (plants[name] = plants[name] || []).push(it); }
  function onTrail(x, z, w) { return z > 18 && Math.abs(x - mkTrailX(z)) < w; }
  for (i = -6; i <= 6; i++) for (j = -6; j <= 6; j++) {
    var x = i * 9 + (hash3x(i * 3.1, j * 1.7) - 0.5) * 5, z = j * 9 + (hash3x(i * 2.3, j * 4.9) - 0.5) * 5, d = Math.hypot(x, z);
    if (d < 30 || d > 54 || onTrail(x, z, 4.5) || (x < -26 && Math.abs(z) < 10) || (z < -29 && Math.abs(x) < 12)) continue;
    near.push([x, 0, z, hash3x(i * 4.4, j * 2.2) * 6.28, 2.0 + hash3x(i * 1.3, j * 9.1) * 0.8, Math.floor(hash3x(i * 7.7, j * 5.3) * 5)]);
  }
  near.forEach(function (t) {
    add(NEAR[t[5]], [t[0], 0, t[2], t[3], t[4], 0.85 + hash3x(t[0], t[2]) * 0.2]); c3BarkHit(NEAR[t[5]], t[0], t[2], t[3], t[4]);
    var a = hash3x(t[0] * 1.7, t[2]) * 6.28, r0 = 1.0 * t[4];
    add(hash3x(t[2], t[0]) < 0.5 ? 'plant' : 'fern', [t[0] + Math.cos(a) * r0, 0, t[2] + Math.sin(a) * r0, a, 1.4, 1]);
  });
  /* the jungle crowding in round the terrace: a ring of ferns, big leaves and bushes, gaps for the gate, the arcade and the temple */
  for (i = 0; i < 64; i++) {
    var aa = i / 64 * Math.PI * 2 + (hash3x(i, 3.3) - 0.5) * 0.06, rr = MK_RT + 1.2 + hash3x(i, 7.1) * 3.2, px = Math.sin(aa) * rr, pz = Math.cos(aa) * rr;
    if (onTrail(px, pz, 2.6) || (px < -21 && Math.abs(pz) < 8.5) || (pz < -21 && Math.abs(px) < 10)) continue;
    var pick = hash3x(i * 1.9, 5.5), nm = pick < 0.35 ? 'plant' : pick < 0.65 ? 'fern' : pick < 0.85 ? 'bush' : 'bushF';
    add(nm, [px, 0, pz, hash3x(i, 2.2) * 6.28, nm === 'plant' ? 1.5 + hash3x(i, 9) * 0.6 : 1.3 + hash3x(i, 9) * 0.5, 0.9 + hash3x(i, 4) * 0.2]);
  }
  /* ferns along the trail */
  for (var zt = 26; zt < 62; zt += 3.2) [-1, 1].forEach(function (s, n) { add(n ? 'fern' : 'plant', [mkTrailX(zt) + s * (2.3 + hash3x(zt, s) * 0.8), 0, zt + hash3x(s, zt), hash3x(zt * 2, s) * 6.28, 1.2 + hash3x(zt, 3) * 0.4, 1]); });
  /* a few grown into the ruins: grass in the courtyard's corners, a plant by the cart, moss-hidden rocks */
  add('grass', [11.5, MK_F, -6.2, 0.4, 0.8, 1]); add('grass', [-12.4, MK_F, 5.6, 1.9, 0.8, 1]); add('rock2', [16.2, -0.25, -15.5, 0.6, 0.9, 1]); add('rock1', [-15.8, -0.3, 15.2, 2.1, 0.7, 1]);
  for (i = -16; i <= 16; i++) for (j = -16; j <= 16; j++) {
    var fx = i * 7.5 + (hash3x(i * 5.1, j * 2.7) - 0.5) * 5, fz = j * 7.5 + (hash3x(i * 1.9, j * 6.3) - 0.5) * 5, fd = Math.hypot(fx, fz);
    if (fd < 54 || fd > 118 || onTrail(fx, fz, 5)) continue;
    far.push([fx, 0, fz, hash3x(i, j) * 6.28, 2.1 + hash3x(j * 2.1, i * 3.3) * 0.8, Math.floor(hash3x(i * 8.3, j * 1.1) * 3)]);
  }
  Object.keys(plants).forEach(function (nm) { c3Plant(nm, plants[nm], 'cFol'); });
  c3Impostors(['tree1', 'tree3', 'tree4'], far);
  MK.trees = near.length; MK.far = far.length;
}
/* ---- the sky at sunset: gold round the sun low on the horizon, rose and violet above, clouds lit from underneath ---- */
function mkSky(world) {
  var m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { uSun: { value: CAMP_SUN } },
    vertexShader: 'varying vec3 vD; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vD = w.xyz - cameraPosition; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: ['uniform vec3 uSun; varying vec3 vD;', CAMP_HAZE,
      'float ch(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }',
      'float cn(vec3 p){ vec3 i = floor(p); vec3 f = fract(p); f = f * f * (3.0 - 2.0 * f);',
      '  return mix(mix(mix(ch(i), ch(i + vec3(1.0, 0.0, 0.0)), f.x), mix(ch(i + vec3(0.0, 1.0, 0.0)), ch(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),',
      '             mix(mix(ch(i + vec3(0.0, 0.0, 1.0)), ch(i + vec3(1.0, 0.0, 1.0)), f.x), mix(ch(i + vec3(0.0, 1.0, 1.0)), ch(i + vec3(1.0, 1.0, 1.0)), f.x), f.y), f.z); }',
      'void main(){',
      '  vec3 d = normalize(vD); float h = d.y, g = max(dot(d, uSun), 0.0);',
      '  vec3 c = mix(campHaze(d), vec3(0.55, 0.38, 0.52), smoothstep(0.02, 0.32, h)); c = mix(c, vec3(0.2, 0.2, 0.42), smoothstep(0.3, 0.95, h));',
      '  c += vec3(1.0, 0.55, 0.22) * pow(g, 6.0) * 0.5 * (1.0 - smoothstep(0.0, 0.5, h));',
      '  if (h > 0.01) { vec3 q = d / max(h, 0.12) * vec3(1.6, 1.0, 1.6); float k = cn(q * 1.2) * 0.6 + cn(q * 2.9 + 7.7) * 0.3 + cn(q * 7.1) * 0.1;',
      '    float cl = smoothstep(0.5, 0.74, k) * smoothstep(0.01, 0.16, h);',
      '    vec3 lit = mix(vec3(0.86, 0.48, 0.5), vec3(1.0, 0.76, 0.46), pow(g, 3.0)); c = mix(c, lit - vec3(0.16, 0.12, 0.04) * smoothstep(0.6, 0.86, k), cl * 0.85); }',
      '  c += vec3(1.0, 0.86, 0.62) * (pow(g, 700.0) * 2.4 + pow(g, 40.0) * 0.25);',
      '  if (h < 0.0) c = mix(c, vec3(0.42, 0.3, 0.28), smoothstep(0.0, -0.2, h));',
      '  gl_FragColor = vec4(c, 1.0); }'].join('\n') });
  var sky = new THREE.Mesh(new THREE.SphereGeometry(400, 40, 20), m); sky.renderOrder = -10; sky.frustumCulled = false; world.add(sky); MK.sky = sky;
}
function mkBuild(world) {
  EX.world = world; FOG.uFogC.value.setRGB(0.76, 0.54, 0.46); FOG.uFogD.value = 0.011; if (MK_L.uni.uWrap) MK_L.uni.uWrap.value = 0.4;
  mkSky(world);
  mkZone(function () {
    addLight(CAMP_SUN.clone().multiplyScalar(600), CAMP_SUNC, 1.15, 0, 0, 4000, 'none');                                   /* the sun */
    mkGround(); mkCourt(); mkTemple(); mkFountain(); mkArcade(); mkStalls(); mkRuins(); mkGate(); mkTrail();
    [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(function (q) { mkTorch(q[0] * 12.2, 0, q[1] * 12.2 * (q[1] < 0 ? 1.04 : 1)); });      /* torches round the courtyard's rim */
    mkTorch(19.0, 0, -2.0);
    addLight(V(0, MK_F + 3.4, 0), [1.0, 0.7, 0.45], 0.45, 0, 0, 9, 'none');                                                /* the fountain catching the torchlight */
  });
  mkWater(); mkScale(); mkJungle();
  world.add(new THREE.HemisphereLight(0xffc8a2, 0x4a3226, 0.72)); var sun = new THREE.DirectionalLight(0xffb27a, 0.85); sun.position.copy(CAMP_SUN).multiplyScalar(50); world.add(sun);
}

/* ---- every frame: the water moves, the torches flicker; in the headset, the trail south takes you home ---- */
var MKV = V(0, 0, 0);
function mkStep(dt) {
  MK.t += dt || 0.016; MK.uT.value = MK.t;
  MK.torches.forEach(function (L, i) { var t = MK.t; L.colour.copy(L.base).multiplyScalar(0.82 + 0.12 * Math.sin(t * 9.1 + i * 1.7) + 0.08 * Math.sin(t * 23.7 + i * 2.3)); });
  if (typeof XRG === 'undefined' || !XRG.on) return;
  if (XRG.cam && XRG.cam.far < 420) { XRG.cam.far = 420; XRG.cam.updateProjectionMatrix(); }
  toWorld(XRG.headLocal, MKV);
  if (!MK.leaving && MKV.z > 57 && Math.abs(MKV.x - mkTrailX(57)) < 7) { MK.leaving = true; toast('Back to camp', 2, 'Following the trail home.'); setTimeout(function () { location.href = '../camp/?from=market'; }, 700); }
}
/* (the gun code's pgStep runs every frame; the shop part, loaded after this one, adds mkStep to it) */
if (typeof XRG !== 'undefined') {
  inStreet = function (x, z) { return Math.hypot(x, z) < 46 || (z > 18 && z < 64 && Math.abs(x - mkTrailX(z)) < 8); };
  XRG.spawn = { pos: MK_SPOT.clone(), yaw: Math.PI }; XRG.minY = MK_F - 3;
  ['mkFire'].forEach(function (k) { NOHIT[k] = 1; });
}

var MK_SPOTS = {
  arrive: { pos: V(0, 1.4, 28), at: V(0, 0.2, 0) },
  overview: { pos: V(17, 5.5, 21), at: V(0, -1.2, -2) },
  fountain: { pos: V(5.8, -0.4, 8.4), at: V(0, -0.6, 0) },
  stalls: { pos: V(0.4, -0.55, 7.6), at: V(6.8, -1.0, 6.0) },
  temple: { pos: V(0, 0.6, -7.5), at: V(0, 4.4, -26) },
  scale: { pos: V(3.2, 5.0, -20.6), at: V(0, 4.4, -25.4) },
  arcade: { pos: V(-16.5, 1.5, 6.5), at: V(-24.5, 0.9, -0.5) },
  ruins: { pos: V(11, 1.3, 5), at: V(21, 2.0, -1) },
  trail: { pos: V(1.6, 1.5, 44), at: V(0, 1.4, 22) }
};
var SCENE = {
  what: 'temple bazaar look test', sub: 'The market town', first: 'arrive', sky: 0xe0a080,
  spots: MK_SPOTS,
  build: function (world, step) {
    step('texture pack', function () { extTextures(); campTextures(); campSignTextures(); mkTextures(); plateTextures(); });
    step('the bazaar', function () { mkBuild(world); mkShopBuild(world); });
    this.flicker = []; useLights(ARENA_LIGHTS);
    return [];
  },
  frame: function (dt) { EX.t += dt || 0.016; if (camera.far !== 500) { camera.far = 500; camera.updateProjectionMatrix(); } if (!(typeof XRG !== 'undefined' && XRG.on)) pgStep(dt || 0.016); }
};
if (window.__manual || window.__xrtest) window.__ext = { EX: EX, renderer: renderer, scene: scene, mk: MK };
