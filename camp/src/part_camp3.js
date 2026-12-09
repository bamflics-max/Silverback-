/* ================= the camp, take three: a real wooden treehouse in a thick green forest, under a bright blue sky =================
   His vision (Dec 6, 2026, after seeing the sunset camp): an actual treehouse with a roof, walls, windows and a balcony, so many trees around it you
   can barely see it, a bright blue sky, free models instead of shapes built from code. A picture of each map in a window: jump through it onto the
   balcony and that map's zipline. Poll: two floors (stations downstairs; upstairs the map windows open onto the balcony); you can drop to the forest
   floor and climb the trees, with a ladder back up; free models for everything; the map we have is called Sanctum.
   From before: storage is a big trunk, loadout racks you take pieces from, a trading post with a counter and skins and gear on show, a leaderboard
   (coins, kills, rarest idol), an idol shelf, one plain camp board (level, XP, coins, settings), and the first grab of a map's zipline starts a
   5 second countdown for the whole squad.
   Trees, bushes, ferns, rocks: Quaternius's Stylized Nature MegaKit (CC0). Chest, market stall, barrels, armor, bags, couch: Quaternius packs (CC0).
   Layout (x across the front, z from the front of the cabin back to the trunk; the ape's eyes are 0.44 m up):
     the giant tree at (0, 0); the cabin from x -5.6 to 5.6, z -9.6 to 0.6, its back wall through the trunk;
     floor 1 at 4.0 m: camp board on the trunk, racks on the left wall, the trunk (storage) by the front window, idol shelf and stairs on the right;
     the porch in front at 4.0 m with the trading stall and the ladder down; floor 2 at 7.2 m: Sanctum's window and two boarded ones in the front
     wall, a balcony outside them over the porch, the ziplines leaving from its edge. */
var CAMP = { leaveAt: 0, lastTick: 0, spheres: [], zips: [] };
var C3 = { F1: 4.0, F2: 7.2, TOP: 10.0, PEAK: 12.6, X0: -5.6, X1: 5.6, Z0: -9.6, Z1: 0.6, WT: 0.16, PZ: -13.0 };
var CAMP_SUN = new THREE.Vector3(-0.35, 0.8, -0.5).normalize(), CAMP_SUNC = [1.0, 0.95, 0.86];
var CAMP_L = lightSet([0.55, 0.62, 0.76], [0.3, 0.27, 0.21]);
CAMP.picImg = new Image(); CAMP.picImg.onload = function () { CAMP_SIGNS.forEach(function (p) { p(); }); }; CAMP.picImg.src = CAMP_PICS.sanctum;
function campAllMats() { var m = extMats(), n = campMats(); if (typeof mkMats === 'function') { var q = mkMats(); Object.keys(q).forEach(function (k) { m[k] = q[k]; }); } n.cBarkK = roomMat({ tex: c3Tex('Bark_NormalTree'), tile: [2.4, 3.0], snap: false, color: 0x9c8a7a }); Object.keys(n).forEach(function (k) { m[k] = n[k]; }); return m; }
function campZone(set, fn) { LK = null; useLights(set); fn(); fillLights(); finalize(EX.world, campAllMats); }

/* a flat face (a convex outline) with its own texture coordinates, turned to face away from inside */
var cE1 = new THREE.Vector3(), cE2 = new THREE.Vector3(), cN = new THREE.Vector3();
function campFace(key, P, U, inside) {
  cE1.subVectors(P[1], P[0]); cE2.subVectors(P[2], P[0]); cN.crossVectors(cE1, cE2).normalize();
  if (inside && cE1.subVectors(P[0], inside).dot(cN) < 0) { P = P.slice().reverse(); U = U.slice().reverse(); cN.negate(); }
  var b = bucket(key), i, order;
  for (i = 1; i + 1 < P.length; i++) { order = [0, i, i + 1]; for (var j = 0; j < 3; j++) { var p = P[order[j]]; b.pos.push(p.x, p.y, p.z); b.nrm.push(cN.x, cN.y, cN.z); b.uv.push(U[order[j]][0], U[order[j]][1]); } }
}
function campLimb(key, p, q, r0, r1, seg) {                    /* a tapered limb, post or beam from p to q */
  seg = seg || 8; var d = q.clone().sub(p), L = d.length(); d.normalize();
  var ax = Math.abs(d.y) < 0.9 ? V(0, 1, 0) : V(1, 0, 0), u = ax.clone().cross(d).normalize(), w = d.clone().cross(u), mid = p.clone().add(q).multiplyScalar(0.5), i;
  function R(t, c, r) { return c.clone().addScaledVector(u, Math.cos(t) * r).addScaledVector(w, Math.sin(t) * r); }
  for (i = 0; i < seg; i++) { var t0 = i / seg * 2 * Math.PI, t1 = (i + 1) / seg * 2 * Math.PI, c0 = 2 * Math.PI * r0; campFace(key, [R(t0, p, r0), R(t1, p, r0), R(t1, q, r1), R(t0, q, r1)], [[i / seg * c0, 0], [(i + 1) / seg * c0, 0], [(i + 1) / seg * c0, L], [i / seg * c0, L]], mid); }
}

/* ---- the giant tree: a thick trunk up through the cabin, limbs above the roof, and a crown of the kit's leaves ---- */
function c3TrunkR(y) { return y < 1.2 ? 2.35 - y * 0.55 : y < 18 ? 1.69 - (y - 1.2) * 0.04 : 1.0 - (y - 18) * 0.06; }
function c3TrunkPt(a, y) { var r = c3TrunkR(y) * (1 + 0.06 * Math.sin(6 * a + 0.4 * y) + 0.04 * Math.sin(11 * a - 0.9 * y + 1.3)); return V(Math.cos(a) * r, y, Math.sin(a) * r); }
function c3Trunk() {
  var NS = 26, ys = [], y, i, j;
  for (y = 0; y < 21; y += 0.8) ys.push(y); ys.push(21.5);
  for (j = 0; j + 1 < ys.length; j++) for (i = 0; i < NS; i++) {
    var a0 = i / NS * 2 * Math.PI, a1 = (i + 1) / NS * 2 * Math.PI, y0 = ys[j], y1 = ys[j + 1], U = 2 * Math.PI * 1.6;
    campFace('cBarkK', [c3TrunkPt(a0, y0), c3TrunkPt(a1, y0), c3TrunkPt(a1, y1), c3TrunkPt(a0, y1)], [[i / NS * U, y0], [(i + 1) / NS * U, y0], [(i + 1) / NS * U, y1], [i / NS * U, y1]], V(0, (y0 + y1) / 2, 0));
  }
  for (i = 0; i < 6; i++) {                                      /* roots flaring into the ground */
    var a = i / 6 * 2 * Math.PI + 0.4, p = c3TrunkPt(a, 0.9), q = V(Math.cos(a) * 4.2, -0.3, Math.sin(a) * 4.2);
    campLimb('cBarkK', p.multiplyScalar(0.8).setY(1.2), q, 0.75, 0.25, 7);
  }
  [[0.6, 16.5, 7.5, 20.5], [2.2, 17.2, 7.0, 22.0], [3.5, 15.8, 7.8, 19.6], [4.7, 17.8, 6.5, 22.6], [5.6, 16.2, 7.2, 20.8]].forEach(function (l) {      /* limbs out to the crown */
    var a = l[0], p = c3TrunkPt(a, l[1]).multiplyScalar(0.6).setY(l[1]), q = V(Math.cos(a) * l[2], l[3], Math.sin(a) * l[2]);
    campLimb('cBarkK', p, q, 0.55, 0.22, 7);
  });
}

/* ---- the kit's trees and plants, many of each drawn at once; their own soft light, faded into the sky's haze ---- */
var CAMP_HAZE = [
  'vec3 campHaze(vec3 d) {                                   /* the haze low in the sky: pale blue, a little brighter toward the sun */',
  '  return mix(vec3(0.68, 0.79, 0.9), vec3(0.86, 0.9, 0.93), pow(max(dot(normalize(d), uSun), 0.0), 3.0) * 0.6);',
  '}'].join('\n');
var C3GEO = {}, C3TEX = {};
var C3WAIT = { n: 0, then: [] };
function c3Tex(name) {
  if (C3TEX[name]) return C3TEX[name];
  C3WAIT.n++;
  var t = new THREE.TextureLoader().load(CTREE_TEX[name], function () { if (--C3WAIT.n === 0) { var f = C3WAIT.then; C3WAIT.then = []; f.forEach(function (g) { g(); }); } });
  t.flipY = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; t.userData = { w: 512, h: 512 };
  C3TEX[name] = t; return t;
}
function c3WhenTex(f) { if (C3WAIT.n === 0) f(); else C3WAIT.then.push(f); }
function c3Geo(name) {
  if (C3GEO[name]) return C3GEO[name];
  function bytes(t) { var b = atob(t), a = new Uint8Array(b.length), i; for (i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a.buffer; }
  var M = CTREE[name];
  C3GEO[name] = M.parts.map(function (p) {
    var pq = new Int16Array(bytes(p.p)), nq = new Int8Array(bytes(p.n)), uq = new Uint16Array(bytes(p.u)), cq = p.c ? new Uint8Array(bytes(p.c)) : null, ii = p.w === 4 ? new Uint32Array(bytes(p.i)) : new Uint16Array(bytes(p.i));
    var n = pq.length / 3, pos = new Float32Array(n * 3), nrm = new Float32Array(n * 3), uv = new Float32Array(n * 2), col = new Float32Array(n * 3), k;
    for (k = 0; k < n * 3; k++) { pos[k] = pq[k] * M.q; nrm[k] = nq[k] / 127; col[k] = cq ? cq[k] / 255 : 1; }
    for (k = 0; k < n; k++) { uv[k * 2] = p.ur[0] + uq[k * 2] / 65535 * p.ur[2]; uv[k * 2 + 1] = p.ur[1] + uq[k * 2 + 1] / 65535 * p.ur[3]; }
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(new THREE.BufferAttribute(ii, 1)); g.computeBoundingSphere();
    return { g: g, t: p.t, a: p.a };
  });
  return C3GEO[name];
}
var C3MAT = {};
function c3IsLeaf(part) { return /Lea|Grass|Flower/.test(part.t); }          /* every part of the kit is marked see-through; only leaves, grass and flowers really are */
function c3Mat(tname, leaf) {
  var key = tname + (leaf ? 'L' : 'B'); if (C3MAT[key]) return C3MAT[key];
  C3MAT[key] = new THREE.ShaderMaterial({ vertexColors: true, side: leaf ? THREE.DoubleSide : THREE.FrontSide, alphaToCoverage: !!leaf, extensions: { derivatives: true },
    uniforms: { uMap: { value: c3Tex(tname) }, uSun: { value: CAMP_SUN }, uSunC: { value: new THREE.Color(CAMP_SUNC[0], CAMP_SUNC[1], CAMP_SUNC[2]) }, uAmbS: CAMP_L.uni.uAmbS, uAmbG: CAMP_L.uni.uAmbG, uFogD: FOG.uFogD, uLeaf: { value: leaf ? 1 : 0 } },
    vertexShader: ['varying vec3 vW; varying vec3 vN; varying vec3 vC; varying vec2 vUv;',
      'void main(){',
      '  mat4 m = modelMatrix;',
      '#ifdef USE_INSTANCING',
      '  m = m * instanceMatrix;',
      '#endif',
      '  vec4 w = m * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(m) * normal); vC = color; vUv = uv;',
      '#ifdef USE_INSTANCING_COLOR',
      '  vC *= instanceColor;',
      '#endif',
      '  gl_Position = projectionMatrix * viewMatrix * w; }'].join('\n'),
    fragmentShader: ['uniform sampler2D uMap; uniform vec3 uSun; uniform vec3 uSunC; uniform vec3 uAmbS; uniform vec3 uAmbG; uniform float uFogD; uniform float uLeaf;',
      'varying vec3 vW; varying vec3 vN; varying vec3 vC; varying vec2 vUv;', CAMP_HAZE,
      'void main(){',
      '  vec4 t = texture2D(uMap, vUv); float a = 1.0;',
      '  if (uLeaf > 0.5) { a = clamp((t.a - 0.5) / max(fwidth(t.a), 0.0001) + 0.5, 0.0, 1.0); if (a < 0.01) discard; }      /* a leaf\'s edge covers part of a pixel instead of flickering on and off */',
      '  vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;',
      '  vec3 v = vW - cameraPosition; float dist = length(v); v /= dist;',
      '  float sun = max((dot(n, uSun) + 0.35) / 1.35, 0.0);',
      '  if (uLeaf > 0.5) sun = mix(sun, 0.8, 0.4) + pow(max(dot(v, uSun), 0.0), 5.0) * 0.45;',
      '  vec3 col = t.rgb * vC * (mix(uAmbG, uAmbS, n.y * 0.5 + 0.5) + uSunC * sun);',
      '  gl_FragColor = vec4(mix(campHaze(v), col, exp(-dist * uFogD)), a); }'].join('\n') });
  return C3MAT[key];
}
/* place many of one model: list of [x, y, z, rotY, scale, tint] */
function c3Plant(name, list, key, only) {                         /* many of one model, in 32 m patches so the headset skips the patches behind you */
  if (!list.length) return [];
  var cells = {}, out = [], M = CTREE[name], rad = Math.hypot(M.r, M.h);
  list.forEach(function (it) { var c = Math.floor(it[0] / 32) + ',' + Math.floor(it[2] / 32); (cells[c] = cells[c] || []).push(it); });
  c3Geo(name).filter(function (part) { return !only || only(part); }).forEach(function (part) {
    Object.keys(cells).forEach(function (c) {
      var items = cells[c], g = new THREE.BufferGeometry(), cx = 0, cz = 0, sc = 0, mx = 0;
      Object.keys(part.g.attributes).forEach(function (an) { g.setAttribute(an, part.g.attributes[an]); }); g.setIndex(part.g.index);
      items.forEach(function (it) { cx += it[0]; cz += it[2]; sc = Math.max(sc, it[4]); }); cx /= items.length; cz /= items.length;
      items.forEach(function (it) { mx = Math.max(mx, Math.hypot(it[0] - cx, it[2] - cz)); });
      g.boundingSphere = new THREE.Sphere(V(cx, M.h * sc * 0.5, cz), mx + rad * sc);
      var m = new THREE.InstancedMesh(g, c3Mat(part.t, c3IsLeaf(part)), items.length), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), col = new THREE.Color();
      items.forEach(function (it, i) { Q.setFromAxisAngle(V(0, 1, 0), it[3]); M4.compose(V(it[0], it[1], it[2]), Q, V(it[4], it[4], it[4])); m.setMatrixAt(i, M4); col.setScalar(it[5] || 1); m.setColorAt(i, col); });
      m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; m.frustumCulled = true; m.userData.key = key || 'cFol';
      EX.world.add(m); out.push(m);
    });
  });
  return out;
}
/* far trees: a picture of each tree, drawn once at load, on two crossed cards */
function c3Impostors(names, list) {
  var rt = new THREE.WebGLRenderTarget(1024, 512, { minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true }), sc = new THREE.Scene(), cams = [], i;
  names.forEach(function (nm, k) {
    var g = c3Geo(nm), M = CTREE[nm], grp = new THREE.Group();
    g.forEach(function (part) { grp.add(new THREE.Mesh(part.g, c3Mat(part.t, c3IsLeaf(part)))); });
    grp.position.set(k * 100, 0, 0); sc.add(grp); cams.push({ x: k * 100, h: M.h, r: M.r });
  });
  c3WhenTex(function () {                                      /* drawn once every texture has arrived, so the leaves are in the picture */
    var fog0 = FOG.uFogD.value; FOG.uFogD.value = 0;
    var old = renderer.getRenderTarget(), oc = new THREE.Color(), oa = renderer.getClearAlpha(), xr = renderer.xr.enabled; renderer.getClearColor(oc); renderer.xr.enabled = false;
    renderer.setRenderTarget(rt); renderer.setClearColor(0x6f8a5a, 0); renderer.clear(true, true, true);
    cams.forEach(function (c, k) {
      var cam = new THREE.OrthographicCamera(-c.h * 0.26, c.h * 0.26, c.h * 1.02, -c.h * 0.02, 0.1, 60);
      cam.position.set(c.x - 12, 0, -18); cam.lookAt(c.x, 0, 0); cam.updateProjectionMatrix();
      rt.viewport.set(256 * k, 0, 256, 512); rt.scissor.set(256 * k, 0, 256, 512); rt.scissorTest = true; renderer.setRenderTarget(rt); renderer.render(sc, cam);
    });
    rt.scissorTest = false; renderer.setRenderTarget(old); renderer.setClearColor(oc, oa); renderer.xr.enabled = xr; FOG.uFogD.value = fog0; CAMP.farReady = true;
  });
  var mat = new THREE.ShaderMaterial({ side: THREE.DoubleSide, alphaToCoverage: true, extensions: { derivatives: true }, uniforms: { uMap: { value: rt.texture }, uSun: { value: CAMP_SUN }, uFogD: FOG.uFogD, uN: { value: names.length } },
    vertexShader: 'attribute float aKind; varying vec2 vUv; varying vec3 vW; void main(){ mat4 m = modelMatrix * instanceMatrix; vec4 w = m * vec4(position, 1.0); vW = w.xyz; vUv = vec2((uv.x + aKind) * 0.25, uv.y); gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: ['uniform sampler2D uMap; uniform vec3 uSun; uniform float uFogD; varying vec2 vUv; varying vec3 vW;', CAMP_HAZE,
      'void main(){ vec4 t = texture2D(uMap, vUv); float a = clamp((t.a - 0.5) / max(fwidth(t.a), 0.0001) + 0.5, 0.0, 1.0); if (a < 0.01) discard; vec3 v = vW - cameraPosition; float d = length(v); gl_FragColor = vec4(mix(campHaze(v / d), t.rgb * 0.92, exp(-d * uFogD)), a); }'].join('\n') });
  var byKind = names.map(function () { return []; }); list.forEach(function (it) { byKind[it[5] % names.length].push(it); });
  byKind.forEach(function (items, k) {
    if (!items.length) return;
    var h = CTREE[names[k]].h, w = h * 0.52, pos = [], uv = [];
    [0, Math.PI / 2].forEach(function (a) { var c = Math.cos(a) * w / 2, s = Math.sin(a) * w / 2; pos.push(-c, 0, -s, c, 0, s, c, h, s, -c, 0, -s, c, h, s, -c, h, -s); uv.push(0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1); });
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setAttribute('aKind', new THREE.Float32BufferAttribute(new Array(12).fill(k), 1));
    var m = new THREE.InstancedMesh(g, mat, items.length), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion();
    items.forEach(function (it, i) { Q.setFromAxisAngle(V(0, 1, 0), it[3]); M4.compose(V(it[0], it[1], it[2]), Q, V(it[4], it[4], it[4])); m.setMatrixAt(i, M4); });
    m.frustumCulled = false; m.userData.key = 'cFol'; EX.world.add(m);
  });
}
function c3Hit(p, q, r) {                                          /* something solid you can't see: a tree trunk to climb */
  var d = q.clone().sub(p), L = d.length(), g = new THREE.CylinderGeometry(r * 0.8, r, L, 8, 1, true);
  var m = new THREE.Mesh(g, new THREE.MeshBasicMaterial()); m.position.copy(p).add(q).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
  m.visible = false; m.userData.key = 'cTrunkHit'; EX.world.add(m);
}

/* ---- the forest: who stands where. Trees keep off the cabin, the ladder's path and the ziplines' line ---- */
/* the trail to the temple bazaar: from beside the campfire, past the tent, west into the forest */
var CAMP_TRAIL = [[-5.8, -18.2], [-11.5, -17.0], [-17.5, -15.6], [-24, -13.8], [-31, -12.4], [-38.5, -11.2], [-46, -10.4]];
function c3TrailDist(x, z) {
  var best = 1e9;
  for (var i = 0; i < CAMP_TRAIL.length - 1; i++) {
    var a = CAMP_TRAIL[i], b = CAMP_TRAIL[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)));
    best = Math.min(best, Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t));
  }
  return best;
}
function c3Trail() {                                              /* packed dirt along the line, a signpost where it leaves the clearing */
  for (var i = 0; i < CAMP_TRAIL.length - 1; i++) {
    var a = CAMP_TRAIL[i], b = CAMP_TRAIL[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), nx = -dz / L, nz = dx / L, n = Math.ceil(L / 1.5), k;
    for (k = 0; k < n; k++) {
      var t0 = k / n, t1 = (k + 1) / n, w0 = 1.15 + 0.18 * Math.sin((i * 7 + k) * 0.9), w1 = 1.15 + 0.18 * Math.sin((i * 7 + k + 1) * 0.9);
      var x0 = a[0] + dx * t0, z0 = a[1] + dz * t0, x1 = a[0] + dx * t1, z1 = a[1] + dz * t1;
      quadUV('mkDirt', V(x0 - nx * w0, 0.012, z0 - nz * w0), V(x0 + nx * w0, 0.012, z0 + nz * w0), V(x1 + nx * w1, 0.012, z1 + nz * w1), V(x1 - nx * w1, 0.012, z1 - nz * w1), 0, 0, w0 + w1, L / n);
    }
  }
  var px = -7.4, pz = -16.6;
  campLimb('cBeam', V(px, 0, pz), V(px, 2.1, pz), 0.07, 0.06, 6);
  box('cPlank', V(px, 1.75, pz), 0.06, 0.42, 1.9, 0); panel('cSBazaar', px + 0.035, 1.75, pz, 1, 0, 1.8, 0.34); panel('cSBazaar', px - 0.035, 1.75, pz, -1, 0, 1.8, 0.34);
}
function c3Clear(x, z, r) {
  if (c3TrailDist(x, z) < 3.4 + r * 0.2) return false;                                          /* the trail to the bazaar */
  if (Math.hypot(x, z + 5) < 11 + r * 0.3) return false;                                        /* the treehouse */
  if (x > 1 && x < 11 && z < -11 && z > -24) return false;                                      /* the way to the ladder */
  if (z < -11 && z > -70) for (var i = 0; i < 3; i++) { var a = (i - 1) * 0.24, gx = (i - 1) * 3.6, t = -(z + 12.55) / Math.cos(a), lx = gx + Math.sin(a) * t * 1.0 + gx * Math.min(1, t / 54); if (Math.abs(x - lx) < 4.2 + r * 0.2) return false; }      /* a lane under each zipline */
  return true;
}
/* where each kit tree's trunk splits into its crown, in the model's own units; below that it is one trunk */
var C3FORK = { tree1: 2.8, tree2: 2.3, tree3: 3.4, tree4: 3.8, tree5: 2.4 }, C3TRUNK = {};
function c3TrunkAt(name, y) {                                    /* the middle of a kit tree's trunk at height y (model units) and how thick it is there, read off its bark */
  if (!C3TRUNK[name]) {
    var rows = [], f = C3FORK[name], k;
    for (k = 0; k <= Math.floor(f / 0.25); k++) rows.push([0, 0, 0, 0]);
    c3Geo(name).forEach(function (part) {
      if (c3IsLeaf(part)) return;
      var P = part.g.attributes.position.array, v;
      for (v = 0; v < P.length; v += 3) { var yy = P[v + 1]; if (yy < 0.2 || yy > f) continue; var r = rows[Math.round(yy / 0.25)]; if (!r) continue; r[0] += P[v]; r[1] += P[v + 2]; r[3]++; }
    });
    rows.forEach(function (r) { if (r[3]) { r[0] /= r[3]; r[1] /= r[3]; } });
    c3Geo(name).forEach(function (part) {
      if (c3IsLeaf(part)) return;
      var P = part.g.attributes.position.array, v;
      for (v = 0; v < P.length; v += 3) { var yy = P[v + 1]; if (yy < 0.2 || yy > f) continue; var r = rows[Math.round(yy / 0.25)]; if (!r || !r[3]) continue; r[2] = Math.max(r[2], Math.hypot(P[v] - r[0], P[v + 2] - r[1])); }
    });
    C3TRUNK[name] = rows;
  }
  var rows = C3TRUNK[name], i = Math.max(1, Math.min(rows.length - 1, Math.round(y / 0.25))); while (i > 0 && !rows[i][3]) i--;
  return rows[i];
}
/* extra limbs up a climbing tree's trunk, a hand's reach apart, so you can climb it the way you'd climb a real one; leaves at their ends */
function c3Limbs(name, x, z, ry, s, toward, clumps) {
  var top = Math.max(C3FORK[name] * s - 0.5, C3.F1 + 0.6), cr = Math.cos(ry), sr = Math.sin(ry), n = 0, y, phase = hash3x(x, z) * 6.28, aimed = false;
  for (y = 1.0; y < top; y += 0.95 + hash3x(x + y, z) * 0.25, n++) {
    var T = c3TrunkAt(name, y / s), cx = x + (T[0] * cr + T[1] * sr) * s, cz = z + (-T[0] * sr + T[1] * cr) * s, tr = T[2] * s * 0.85;
    var aim = !aimed && y > C3.F1 - 0.3, th = aim ? toward : phase + n * 2.4, d = V(Math.cos(th), 0, Math.sin(th)); if (aim) aimed = true;      /* the first limb above the deck's height reaches for the treehouse */
    var L = 1.7 + hash3x(y, x) * 0.9 + (aim ? 0.7 : 0), r0 = Math.min(0.2, 0.14 + tr * 0.12), up1 = aim ? 0.16 : 0.38 + hash3x(z, y) * 0.18;
    var root = V(cx, y, cz).addScaledVector(d, tr * 0.35), mid = root.clone().addScaledVector(d, L * 0.55).add(V(0, L * 0.55 * up1, 0));
    var th2 = th + (hash3x(y * 3.1, z) - 0.5) * 0.5, d2 = V(Math.cos(th2), 0, Math.sin(th2)), tip = mid.clone().addScaledVector(d2, L * 0.45).add(V(0, L * 0.45 * (up1 + 0.22), 0));
    campLimb('cBarkK', root, mid, r0, r0 * 0.66, 7); campLimb('cBarkK', mid, tip, r0 * 0.66, 0.05, 6);
    if (hash3x(tip.x, tip.z) < 0.8) clumps.push([tip.x, tip.y - 0.35, tip.z, th * 1.7, 0.55 + hash3x(tip.z, tip.x) * 0.2, 0.95]);
    CAMP.limbs.push([root, mid, tip]);
  }
}
/* climbing trees close round the treehouse, about three metres off its decks: limbs all the way up, one reaching for the deck. [x, z, scale, kind] */
var C3CLIMB = [[-10.6, -9.6, 1.65, 3], [-10.8, -1.0, 1.6, 1], [11.2, -8.6, 1.6, 0], [10.8, 0.6, 1.7, 2], [-3.4, 5.4, 1.55, 4], [4.2, 5.6, 1.65, 3]];
function c3ClimbLimbs() {
  var NEAR = ['tree1', 'tree2', 'tree3', 'tree4', 'tree5']; CAMP.limbs = []; CAMP.climb = []; CAMP.clumps = [];
  C3CLIMB.forEach(function (c) {
    var nm = NEAR[c[3]], ry = hash3x(c[0], c[1]) * 6.28, toward = Math.atan2(-5 - c[1], 0 - c[0]);
    c3Limbs(nm, c[0], c[1], ry, c[2], toward, CAMP.clumps);
    CAMP.climb.push({ x: c[0], z: c[1], name: nm, ry: ry, s: c[2] });
  });
}
function c3Forest() {
  var near = [], far = [], plants = {}, i, j, NEAR = ['tree1', 'tree2', 'tree3', 'tree4', 'tree5'], clumps = [];
  function add(name, it) { (plants[name] = plants[name] || []).push(it); }
  /* the climbing trees round the treehouse (their limbs were built with the treehouse) */
  var CLIMB = C3CLIMB;
  CAMP.climb.forEach(function (c) { add(c.name, [c.x, 0, c.z, c.ry, c.s, 1]); c3BarkHit(c.name, c.x, c.z, c.ry, c.s); });
  clumps = CAMP.clumps;
  /* near trees on a jittered grid, 10 m apart, out to 36 m */
  for (i = -4; i <= 4; i++) for (j = -4; j <= 4; j++) {
    var x = i * 10 + (hash3x(i * 3.1, j * 1.7) - 0.5) * 6, z = j * 10 - 5 + (hash3x(i * 2.3, j * 4.9) - 0.5) * 6, d = Math.hypot(x, z + 5);
    if (d > 29 || !c3Clear(x, z, 0) || CLIMB.some(function (c) { return Math.hypot(x - c[0], z - c[1]) < 5; })) continue;
    var kh = hash3x(i * 7.7, j * 5.3), k = kh < 0.3 ? 2 : kh < 0.6 ? 4 : kh < 0.8 ? 3 : kh < 0.9 ? 0 : 1, s = 1.75 + hash3x(i * 1.3, j * 9.1) * 0.7, ry = hash3x(i * 4.4, j * 2.2) * 6.28;
    near.push([x, 0, z, ry, s, k]);
  }
  /* round the live zipline's landing deck: real trees to climb, beyond it and to its sides */
  var LAND = V(0, 0, C3.PZ + 0.45 - 54), lw = [0, 0.95, -0.95, 1.85, -1.85];
  lw.forEach(function (ang, n) { var x = LAND.x + Math.sin(ang) * (7.5 + n % 2), z = LAND.z - Math.cos(ang) * (7.5 + n % 2); near.push([x, 0, z, hash3x(x, z) * 6.28, 1.9 + hash3x(z, x) * 0.4, n % 5]); });
  [0.5, -0.5, 1.4, -1.4, 2.3, -2.3].forEach(function (ang, n) { var r = 15 + (n % 3), x = LAND.x + Math.sin(ang) * r, z = LAND.z - Math.cos(ang) * r; if (c3Clear(x, z, 0)) near.push([x, 0, z, hash3x(z, x) * 6.28, 1.8 + hash3x(x, z) * 0.5, (n + 2) % 5]); });
  /* far trees, pictures only, from 29 m to 105 m */
  for (i = -14; i <= 14; i++) for (j = -14; j <= 14; j++) {
    var fx = i * 8 + (hash3x(i * 5.1, j * 2.7) - 0.5) * 6, fz = j * 8 - 5 + (hash3x(i * 1.9, j * 6.3) - 0.5) * 6, fd = Math.hypot(fx, fz + 5);
    if (fd < 29 || fd > 105 || !c3Clear(fx, fz, 0) || Math.hypot(fx - LAND.x, fz - LAND.z) < 21) continue;
    far.push([fx, 0, fz, hash3x(i, j) * 6.28, 1.8 + hash3x(j * 2.1, i * 3.3) * 0.8, Math.floor(hash3x(i * 8.3, j * 1.1) * 3)]);
  }
  near.forEach(function (t) {
    add(NEAR[t[5]], [t[0], 0, t[2], t[3], t[4], 0.9 + hash3x(t[0], t[2]) * 0.2]);
    var s = t[4];
    c3BarkHit(NEAR[t[5]], t[0], t[2], t[3], s);                                                       /* its trunk and branches are solid: climb them */
    /* a little undergrowth at its foot: a fern or a bush, sometimes a rock or mushrooms */
    var a = hash3x(t[0] * 1.7, t[2]) * 6.28, r0 = 0.9 * s, px = t[0] + Math.cos(a) * r0, pz = t[2] + Math.sin(a) * r0, pick = hash3x(t[2], t[0] * 2.3);
    if (pick < 0.45) add('fern', [px, 0, pz, a, 1.1, 1]); else if (pick < 0.75) add('bush', [px, 0, pz, a, 1.0, 1]); else if (pick < 0.92) add('rock1', [px, -0.1, pz, a, 0.55, 1]); else add('shroom', [px, 0, pz, a, 1.2, 1]);
    if (hash3x(t[0], t[2] * 3.3) < 0.5) add('wisp', [t[0] + Math.cos(a + 2.4) * r0 * 1.2, 0, t[2] + Math.sin(a + 2.4) * r0 * 1.2, a, 1.0, 1]);
  });
  /* the clearing under the treehouse: grass and flowers round the ladder's foot, a big rock with mushrooms, ferns along the cabin's sides */
  [[3.6, -15.8, 1.0], [7.4, -15.2, 0.9], [-2.5, -15.0, 1.1], [-7.8, -12.5, 1.0]].forEach(function (g, n) { add('grass', [g[0], 0, g[1], n * 1.7, g[2], 1]); });
  [[1.2, -16.4], [-4.8, -16.8], [8.6, -17.4]].forEach(function (f, n) { add('flowers', [f[0], 0, f[1], n * 2.1, 0.9, 1]); });
  add('rock2', [-9.0, -0.15, -15.5, 0.6, 0.8, 1]); add('shroom', [-7.9, 0, -14.6, 1.1, 1.1, 1]);
  [[-9.5, -4], [-9.8, 3], [9.6, -6], [9.2, 2.5], [3.5, 6.5], [-4, 7]].forEach(function (f, n) { add(n % 2 ? 'fern' : 'bushF', [f[0], 0, f[1], n * 1.3, 1.1, 1]); });
  Object.keys(plants).forEach(function (nm) { c3Plant(nm, plants[nm], 'cFol'); });
  c3Plant('bushF', clumps, 'cFol', function (part) { return part.t === 'Leaves_NormalTree_C'; });              /* leaves at the ends of the climbing limbs */
  c3Impostors(['tree1', 'tree3', 'tree4'], far);
  CAMP.trees = near.length; CAMP.far = far.length;
}
/* the giant tree's crown: the kit's leaves from two of its trees, made huge, over the roof */
function c3Crown() {
  c3Geo('tree1').forEach(function (part) { if (!c3IsLeaf(part)) return; var m = new THREE.Mesh(part.g, c3Mat(part.t, 1)); m.scale.setScalar(3.1); m.position.set(0.4, 8.2, -0.6); m.rotation.y = 0.5; m.userData.key = 'cFol'; EX.world.add(m); });
  c3Geo('tree2').forEach(function (part) { if (!c3IsLeaf(part)) return; var m = new THREE.Mesh(part.g, c3Mat(part.t, 1)); m.scale.setScalar(2.9); m.position.set(-0.8, 9.6, 1.4); m.rotation.y = 2.6; m.userData.key = 'cFol'; EX.world.add(m); });
}

/* ---- the treehouse ---- */
function c3Wall(axis, fixed, a0, a1, y0, y1, holes) {          /* a plank wall along x (at z = fixed) or along z (at x = fixed), with doors and windows cut out: holes [{ c, w, b, t, door }] */
  var T = C3.WT, cur = a0;
  function piece(s0, s1, b, t) { var c = (s0 + s1) / 2, L = s1 - s0, H = t - b; if (L < 0.005 || H < 0.005) return; if (axis === 'x') box('cWall', V(c, (b + t) / 2, fixed), L, H, T, 0); else box('cWall', V(fixed, (b + t) / 2, c), T, H, L, 0); }
  (holes || []).slice().sort(function (p, q) { return p.c - q.c; }).forEach(function (h) {
    var h0 = h.c - h.w / 2, h1 = h.c + h.w / 2; piece(cur, h0, y0, y1); if (h.b > y0) piece(h0, h1, y0, h.b); if (h.t < y1) piece(h0, h1, h.t, y1); cur = h1; c3Frame(axis, fixed, h);
  });
  piece(cur, a1, y0, y1);
}
function c3Frame(axis, fixed, h) {                             /* trim round a door or window, standing a little proud of the wall on both sides */
  var f = 0.11, d = C3.WT + 0.08, e = 0.012, h0 = h.c - h.w / 2, h1 = h.c + h.w / 2;
  function bx(c, y, L, H) { if (axis === 'x') box('cBeam', V(c, y, fixed), L, H, d, 0); else box('cBeam', V(fixed, y, c), d, H, L, 0); }
  bx(h0 - f / 2 + e, (h.b + h.t) / 2, f, h.t - h.b + (h.door ? f : 2 * f)); bx(h1 + f / 2 - e, (h.b + h.t) / 2, f, h.t - h.b + (h.door ? f : 2 * f));
  bx(h.c, h.t + f / 2 - e, h.w + 2 * f, f); if (!h.door) bx(h.c, h.b - f / 2 + e, h.w + 2 * f, f);
}
function c3Slab(x0, x1, z0, z1, y, holes, key) {               /* a plank floor with its top at y; holes: [x0, x1, z0, z1] cut out */
  var xs = [x0, x1], zs = [z0, z1]; (holes || []).forEach(function (h) { xs.push(h[0], h[1]); zs.push(h[2], h[3]); });
  xs = xs.filter(function (v, i, a) { return a.indexOf(v) === i; }).sort(function (a, b) { return a - b; }); zs = zs.filter(function (v, i, a) { return a.indexOf(v) === i; }).sort(function (a, b) { return a - b; });
  for (var i = 0; i + 1 < xs.length; i++) for (var j = 0; j + 1 < zs.length; j++) {
    var cx = (xs[i] + xs[i + 1]) / 2, cz = (zs[j] + zs[j + 1]) / 2;
    if ((holes || []).some(function (h) { return cx > h[0] && cx < h[1] && cz > h[2] && cz < h[3]; })) continue;
    box(key || 'cFloor', V(cx, y - 0.1, cz), xs[i + 1] - xs[i], 0.2, zs[j + 1] - zs[j], 0);
  }
}
function c3Rail(p, q, gaps) {                                   /* a wooden railing from p to q at the height of p (posts, a top rail, a middle rail); gaps: [from, to] fractions */
  var L = p.distanceTo(q), n = Math.max(1, Math.round(L / 1.3)), k, ry = Math.atan2(q.x - p.x, q.z - p.z);
  function open(t) { return (gaps || []).some(function (g) { return t > g[0] && t < g[1]; }); }
  for (k = 0; k <= n; k++) { var t = k / n; if (open(t)) continue; var s = p.clone().lerp(q, t); box('cBeam', V(s.x, p.y + 0.36, s.z), 0.1, 0.72, 0.1, ry); }
  var cuts = [0].concat((gaps || []).reduce(function (a, g) { return a.concat(g); }, [])).concat([1]);
  for (k = 0; k + 1 < cuts.length; k += 2) {
    var a = p.clone().lerp(q, cuts[k]), b = p.clone().lerp(q, cuts[k + 1]), c = a.clone().add(b).multiplyScalar(0.5), len = a.distanceTo(b);
    if (len < 0.05) continue;
    box('cBeam', V(c.x, p.y + 0.72, c.z), 0.08, 0.08, len, ry); box('cBeam', V(c.x, p.y + 0.38, c.z), 0.05, 0.06, len, ry);
  }
}
function campLantern(x, y, z, top) {                         /* a caged lantern on a rope: a warm light indoors */
  tube('cRope', V(x, top, z), V(x, y + 0.2, z), 0.015, 4);
  box('cIron', V(x, y + 0.18, z), 0.2, 0.04, 0.2, 0); box('cIron', V(x, y - 0.16, z), 0.18, 0.04, 0.18, 0);
  [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (c) { box('cIron', V(x + c[0] * 0.08, y + 0.01, z + c[1] * 0.08), 0.025, 0.32, 0.025, 0); });
  box('cLamp', V(x, y + 0.01, z), 0.11, 0.2, 0.11, 0);
  addLight(V(x, y - 0.05, z), [1.0, 0.8, 0.55], 0.7, 0, 0, 5.0, 'none');
}
function c3House() {
  var F1 = C3.F1, F2 = C3.F2, X0 = C3.X0, X1 = C3.X1, Z0 = C3.Z0, Z1 = C3.Z1, PZ = C3.PZ, T = C3.WT;
  /* the platform: under the cabin, the porch in front, a walkway down the right side; log posts to the ground, braces to the trunk */
  c3Slab(-7.6, 8.2, PZ, -6.0, F1); c3Slab(-7.6, 7.6, -6.0, Z1 + 0.6, F1);
  [[-7.4, PZ + 0.2], [7.4, PZ + 0.2], [-7.4, Z1 + 0.4], [7.4, Z1 + 0.4], [-7.4, -6], [8.0, -6], [0, PZ + 0.2], [-3.6, PZ + 0.2], [3.6, PZ + 0.2]].forEach(function (p) {
    campLimb('cBarkK', V(p[0], -0.3, p[1]), V(p[0], F1 - 0.2, p[1]), 0.24, 0.2, 7);
  });
  [0.5, 2.1, 3.7, 5.3].forEach(function (a) { var q = c3TrunkPt(a, 1.6); campLimb('cBarkK', V(q.x * 0.9, 1.6, q.z * 0.9), V(Math.cos(a) * 5.8, F1 - 0.25, Math.sin(a) * 5.8), 0.18, 0.16, 6); });
  for (var zb = PZ + 0.6; zb < Z1; zb += 1.6) box('cBeam', V(0, F1 - 0.3, zb), 15.0, 0.2, 0.22, 0);                      /* joists */
  /* floor 1 walls: a door and a window in front, solid sides (racks on the left, stairs on the right), the back wall meets the trunk */
  c3Wall('x', Z0, X0, X1, F1, F2, [{ c: 2.4, w: 1.6, b: F1, t: F1 + 2.4, door: true }, { c: -0.9, w: 1.4, b: F1 + 0.85, t: F1 + 2.05 }]);
  c3Wall('z', X0, Z0, Z1, F1, F2, [{ c: -1.2, w: 1.2, b: F1 + 1.0, t: F1 + 2.0 }]);
  c3Wall('z', X1, Z0, Z1, F1, F2, [{ c: -8.0, w: 1.2, b: F1 + 2.02, t: F1 + 2.72 }]);
  c3Wall('x', Z1, X0, -1.15, F1, C3.TOP); c3Wall('x', Z1, 1.15, X1, F1, C3.TOP);
  /* floor 2: its floor (with the stairwell), walls with the three map windows in front, side windows */
  c3Slab(X0, X1, Z0, Z1, F2, [[4.05, X1 - T / 2, -4.25, -2.0]]);
  CAMP.wins = [{ x: -3.6, live: false }, { x: 0, live: true, name: 'Sanctum', key: 'cSWinSanctum' }, { x: 3.6, live: false }];
  c3Wall('x', Z0, X0, X1, F2, C3.TOP, CAMP.wins.map(function (w) { return { c: w.x, w: 1.75, b: F2 + 0.3, t: F2 + 2.15 }; }));
  c3Wall('z', X0, Z0, Z1, F2, C3.TOP, [{ c: -4.8, w: 1.4, b: F2 + 0.8, t: F2 + 2.0 }]);
  c3Wall('z', X1, Z0, Z1, F2, C3.TOP, [{ c: -6.8, w: 1.4, b: F2 + 0.8, t: F2 + 2.0 }]);
  /* corner posts, a beam at each floor */
  [[X0, Z0], [X1, Z0], [X0, Z1], [X1, Z1]].forEach(function (c) { box('cBeam', V(c[0], (F1 + C3.TOP) / 2, c[1]), 0.28, C3.TOP - F1, 0.28, 0); });
  [F2 - 0.1, C3.TOP - 0.1].forEach(function (y) { box('cBeam', V(0, y, Z0), X1 - X0 + 0.3, 0.2, 0.26, 0); box('cBeam', V(X0, y, (Z0 + Z1) / 2), 0.26, 0.2, Z1 - Z0 + 0.3, 0); box('cBeam', V(X1, y, (Z0 + Z1) / 2), 0.26, 0.2, Z1 - Z0 + 0.3, 0); });
  /* the gable roof: shingles over a ridge running across, the gable ends boarded; the trunk goes up through it */
  var zr = (Z0 + Z1) / 2, ov = 0.6, eL = X0 - ov, eR = X1 + ov, ef = Z0 - ov, eb = Z1 + ov, yE = C3.TOP - 0.25, yR = C3.PEAK;
  [[V(eL, yE, ef), V(eR, yE, ef), V(eR, yR, zr), V(eL, yR, zr)], [V(eR, yE, eb), V(eL, yE, eb), V(eL, yR, zr), V(eR, yR, zr)]].forEach(function (f) {
    var U = [[0, 0], [eR - eL, 0], [eR - eL, 6.2], [0, 6.2]]; campFace('cShingle', f, U, V(0, C3.TOP - 3, zr)); campFace('cShingle', f.map(function (p) { return p.clone().setY(p.y - 0.12); }), U, V(0, C3.PEAK + 3, zr));
  });
  [X0, X1].forEach(function (x) { campFace('cWall', [V(x, C3.TOP, Z0), V(x, C3.TOP, Z1), V(x, yR - 0.1, zr)], [[0, 0], [Z1 - Z0, 0], [(Z1 - Z0) / 2, yR - C3.TOP]], V(0, C3.TOP + 1, zr)); campFace('cWall', [V(x, C3.TOP, Z0), V(x, C3.TOP, Z1), V(x, yR - 0.1, zr)], [[0, 0], [Z1 - Z0, 0], [(Z1 - Z0) / 2, yR - C3.TOP]], V(x * 3, C3.TOP + 1, zr)); });
  box('cBeam', V(0, yR - 0.02, zr), eR - eL + 0.2, 0.18, 0.22, 0);
  c3Slab(X0, X1, Z0, Z1, C3.TOP + 0.01, null, 'cFloor');                                                                         /* the attic floor: a ceiling for floor 2 */
  /* the stairs: up the right wall from the front half to the stairwell */
  var n = 16, sx0 = 4.1, sx1 = X1 - T / 2, sz0 = -6.2, sz1 = -2.2, i;
  for (i = 0; i < n; i++) { var y = F1 + (F2 - F1) * (i + 1) / n, z = sz0 + (sz1 - sz0) * (i + 0.5) / n; box('cFloor', V((sx0 + sx1) / 2, y - 0.08, z), sx1 - sx0, 0.16, (sz1 - sz0) / n + 0.04, 0); }
  campLimb('cBeam', V(sx0, F1 - 0.05, sz0), V(sx0, F2 - 0.2, sz1), 0.07, 0.07, 6);
  c3Rail(V(sx0 - 0.04, F2, -4.25), V(sx0 - 0.04, F2, -2.0));                                                                              /* round the stairwell upstairs */
  c3Rail(V(sx0 - 0.04, F2, -4.25), V(X1 - 0.2, F2, -4.25));
  /* the porch's railings (a gap for the ladder) and the walkway's; the balcony above the porch with the ziplines along its edge */
  c3Rail(V(-7.55, F1, PZ + 0.05), V(8.15, F1, PZ + 0.05), [[0.84, 0.91]]);
  c3Rail(V(-7.55, F1, PZ + 0.05), V(-7.55, F1, Z1 + 0.55)); c3Rail(V(8.15, F1, PZ + 0.05), V(8.15, F1, -6.05)); c3Rail(V(7.55, F1, -6.05), V(8.15, F1, -6.05)); c3Rail(V(7.55, F1, -6.05), V(7.55, F1, Z1 + 0.55));
  c3Rail(V(-7.55, F1, Z1 + 0.55), V(7.55, F1, Z1 + 0.55), [[0.41, 0.59]]);
  c3Slab(X0 - 0.2, X1 + 0.2, PZ + 0.4, Z0 - 0.08, F2);
  for (i = 0; i < 4; i++) box('cBeam', V(X0 - 0.1 + i * (X1 - X0 + 0.2) / 3, (F1 + F2) / 2, PZ + 0.55), 0.24, F2 - F1, 0.24, 0);                       /* the balcony's posts */
  c3Rail(V(X0 - 0.15, F2, PZ + 0.45), V(X0 - 0.15, F2, Z0)); c3Rail(V(X1 + 0.15, F2, PZ + 0.45), V(X1 + 0.15, F2, Z0));
  var bw = X1 - X0 + 0.3, gaps = CAMP.wins.map(function (w) { var c = (w.x - (X0 - 0.15)) / bw, g = 0.85 / bw; return [c - g, c + g]; });
  c3Rail(V(X0 - 0.15, F2, PZ + 0.45), V(X1 + 0.15, F2, PZ + 0.45), gaps);
  /* the ladder down to the forest floor */
  var lx = 6.15, lz = PZ - 0.25;
  [-0.38, 0.38].forEach(function (o) { box('cBeam', V(lx + o, F1 / 2 + 0.4, lz), 0.11, F1 + 0.8, 0.11, 0); });
  for (i = 0; i < 13; i++) rod('cBeam', V(lx - 0.36, 0.3 + i * 0.3, lz), V(lx + 0.36, 0.3 + i * 0.3, lz), 0.035, 6);
  /* light: a lantern in each room and one on the porch */
  campLantern(-1.2, F1 + 2.4, -5.6, F2 - 0.2); campLantern(1.0, F2 + 2.2, -5.4, C3.TOP - 0.05); campLantern(4.8, F1 + 2.2, PZ + 0.9, F2 - 0.22);
}
/* ---- downstairs: the camp board on the trunk, the racks, the storage trunk, the idol shelf, the leaderboard; the trading stall on the porch ---- */
function c3Board() {
  var y = C3.F1, z = -c3TrunkR(y + 1) - 0.18;
  box('cBeam', V(0, y + 1.05, z + 0.06), 1.3, 1.3, 0.1, 0); panel('cSCamp', 0, y + 1.05, z, 0, -1, 1.18, 1.18);
}
function c3Racks() {                                           /* three loadout racks on the left wall: pegs for a gun, a hanger for armor, a hook for a bag, a shelf for magazines */
  var x = C3.X0 + C3.WT / 2, y = C3.F1;
  [-7.9, -5.6, -3.3].forEach(function (z) {
    function at(u, h, o) { return V(x + o, y + h, z + u); }
    box('cPlank', at(0, 0.66, 0.035), 0.03, 1.0, 0.78, 0);
    [-0.42, 0.42].forEach(function (u) { box('cBeam', at(u, 0.6, 0.06), 0.08, 1.2, 0.08, 0); });
    box('cBeam', at(0, 1.18, 0.07), 0.1, 0.08, 0.94, 0); box('cBeam', at(0, 0.12, 0.2), 0.3, 0.05, 0.92, 0);
    [-0.25, 0.25].forEach(function (u) { [0.78, 0.5].forEach(function (h) { rod('cIron', at(u, h, 0.06), at(u, h, 0.24), 0.016, 6); }); });
    rod('cIron', at(0, 1.1, 0.08), at(0, 1.1, 0.24), 0.014, 6); rod('cIron', at(-0.17, 1.02, 0.24), at(0.17, 1.02, 0.24), 0.014, 6);
    rod('cIron', at(0.36, 0.95, 0.06), at(0.36, 0.95, 0.19), 0.014, 6);
  });
  panel('cSLoad', x + 0.04, y + 1.65, -5.6, 1, 0, 1.1, 0.27);
}
function c3Storage() {                                         /* the storage trunk by the front window: the kit's chest, big */
  xprop('chest', -3.4, C3.F1, C3.Z0 + 0.95, 0, 1); panel('cSStore', -3.4, C3.F1 + 0.18, C3.Z0 + 1.66, 0, 1, 0.6, 0.15);
}
function c3Leaderboard() {
  var y = C3.F1, z = C3.Z1 - C3.WT / 2 - 0.03;
  box('cBeam', V(-3.7, y + 1.15, z + 0.0), 2.2, 1.5, 0.06, 0); panel('cSBoard', -3.7, y + 1.15, z - 0.04, 0, -1, 2.0, 1.33);
}
function c3IdolShelf() {                                       /* eight niches on the right wall, a name under each; an outline of each idol waits there until you've found one */
  var x = C3.X1 - C3.WT / 2, y = C3.F1, zc = -8.05, W = 2.6, H = 1.45, D = 0.42, i;
  function at(u, h, o) { return V(x - o, y + h, zc + u); }
  box('cBeam', at(0, H / 2 + 0.05, 0.03), 0.06, H, W, 0);
  [0.05, 0.75, 1.47].forEach(function (h) { box('cBeam', at(0, h, D / 2), D, 0.06, W + 0.06, 0); });
  for (i = 0; i <= 4; i++) box('cBeam', at(-W / 2 + i * W / 4, H / 2 + 0.06, D / 2), D, H, 0.05, 0);
  var mat = new THREE.MeshBasicMaterial({ color: 0xffe6b8, transparent: true, opacity: 0.18, depthWrite: false });
  for (i = 0; i < 8; i++) {
    var col = i % 4, row = i < 4 ? 1 : 0, u = -W / 2 + (col + 0.5) * W / 4, h = row ? 0.78 : 0.08;
    var pl = at(u, h - 0.02, D + 0.005); panel('cSIdol' + i, pl.x, pl.y, pl.z, -1, 0, 0.5, 0.11);
    var g = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), c3GhostMat()), q = at(u, h + 0.29, D * 0.6); g.position.copy(q); g.rotation.y = -Math.PI / 2; g.renderOrder = 3; EX.world.add(g);
  }
  var sp = at(0, H + 0.36, 0.08); panel('cSIdols', sp.x, sp.y, sp.z, -1, 0, 1.4, 0.22);
}
function c3GhostMat() {                                       /* the idol's outline, drawn once to a small picture */
  if (CAMP.ghost) return CAMP.ghost;
  var rt = new THREE.WebGLRenderTarget(128, 128), sc = new THREE.Scene(), cam = new THREE.OrthographicCamera(-0.17, 0.17, 0.32, -0.02, 0.1, 10);
  sc.add(new THREE.Mesh(campIdolGeo(), new THREE.MeshBasicMaterial({ color: 0xffffff }))); cam.position.set(0, 0, 3); cam.lookAt(0, 0.15, 0); cam.updateProjectionMatrix();
  var old = renderer.getRenderTarget(), oc = new THREE.Color(), oa = renderer.getClearAlpha(); renderer.getClearColor(oc);
  renderer.setRenderTarget(rt); renderer.setClearColor(0x000000, 0); renderer.clear(true, true, true); renderer.render(sc, cam); renderer.setRenderTarget(old); renderer.setClearColor(oc, oa);
  CAMP.ghost = new THREE.MeshBasicMaterial({ map: rt.texture, color: 0xffe6b8, transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide }); return CAMP.ghost;
}
function campIdolGeo() {                                        /* the hall's idol, small: about 20 cm */
  if (CAMP.idolGeo) return CAMP.idolGeo;
  function bytes(t) { var b = atob(t), a = new Uint8Array(b.length), i; for (i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a.buffer; }
  var d = IDOL_BIG, q = new Uint16Array(bytes(d.v)), nq = new Int8Array(bytes(d.n)), idx = new Uint16Array(bytes(d.i)), s = 0.23, n = q.length / 3, pos = new Float32Array(n * 3), nrm = new Float32Array(n * 3), i;
  for (i = 0; i < n; i++) {
    pos[i * 3] = (d.lo[0] + q[i * 3] / 65535 * (d.hi[0] - d.lo[0])) * s; pos[i * 3 + 1] = q[i * 3 + 1] / 65535 * (d.hi[1] - d.lo[1]) * s; pos[i * 3 + 2] = (d.lo[2] + q[i * 3 + 2] / 65535 * (d.hi[2] - d.lo[2])) * s;
    var x = nq[i * 3] / 127, yy = nq[i * 3 + 1] / 127, z = nq[i * 3 + 2] / 127, l = Math.hypot(x, yy, z) || 1; nrm[i * 3] = x / l; nrm[i * 3 + 1] = yy / l; nrm[i * 3 + 2] = z / l;
  }
  var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1));
  CAMP.idolGeo = g; return g;
}
function c3Stall() {                                           /* the trading post: the kit's market stall on the porch, its back to the cabin wall, counter facing the porch; skins and gear hung on the wall behind it */
  var x = -4.3, y = C3.F1, zw = C3.Z0 - C3.WT / 2, z = zw - 1.2, i;
  xprop('stall', x, y, z, Math.PI, 1);
  box('cPlank', V(x, y + 1.35, zw - 0.04), 3.9, 2.1, 0.06, 0);                                                  /* the board on the wall */
  for (i = 0; i < 6; i++) { var u = ((i % 3) - 1) * 0.6, h = i < 3 ? 1.9 : 1.32; box('cBeam', V(x + u, y + h, zw - 0.09), 0.48, 0.58, 0.03, 0); panel('cSFur' + i, x + u, y + h, zw - 0.11, 0, -1, 0.42, 0.52); }
  xprop('armor', x - 1.5, y + 1.0, zw - 0.3, Math.PI, 1); xprop('armorM', x + 1.5, y + 1.0, zw - 0.3, Math.PI, 1); xprop('pack', x + 1.5, y + 1.75, zw - 0.25, Math.PI, 1); xprop('pack', x - 1.5, y + 1.75, zw - 0.25, Math.PI, 0.8);
  xprop('barrel', x + 2.15, y, z - 0.9, 0.3, 1); xprop('barrel', x + 2.6, y, z - 0.45, 1.1, 1); xprop('bags', x - 2.2, y, z - 0.7, 0.4, 1);
  xprop('bell', x + 0.55, y + 0.84, z - 0.3, 0, 1);
  panel('cSTrade', x, y + 2.75, zw - 0.08, 0, -1, 2.4, 0.42);
}
/* ---- the little things that make it someone's camp: a table to hang out at, a rug, plants, a dartboard, a wanted poster, flags upstairs,
   lights along the balcony, a bench and firewood on the porch, and down on the forest floor a campfire with log seats, a tent and a tire swing ---- */
function c3Bunting(a, b, sag) {                                   /* a string of little flags from a to b, sagging in the middle */
  var n = Math.round(a.distanceTo(b) / 0.42), keys = ['cFlagR', 'cFlagY', 'cFlagG', 'cFlagB', 'cFlagW'], prev = null, d = b.clone().sub(a).normalize(), side = V(-d.z, 0, d.x), i;
  for (i = 0; i <= n; i++) {
    var t = i / n, p = a.clone().lerp(b, t); p.y -= sag * 4 * t * (1 - t);
    if (prev) { tube('cRope', prev, p, 0.012, 4); var m = prev.clone().add(p).multiplyScalar(0.5); campFace(keys[i % 5], [prev.clone().addScaledVector(d, 0.04).setY(prev.y - 0.01), p.clone().addScaledVector(d, -0.04).setY(p.y - 0.01), m.clone().setY(m.y - 0.28)], [[0, 1], [1, 1], [0.5, 0]], m.clone().add(side)); }
    prev = p;
  }
}
function c3Decor() {
  var F1 = C3.F1, F2 = C3.F2, i;
  /* downstairs: a rug under where you arrive; the squad's table in front of the leaderboard (a book, a lantern); a dartboard; the Keeper's wanted poster over the storage trunk; plants; mushrooms round the tree's foot */
  xprop('carpet', 0, F1 + 0.005, -5.0, 0, 1);
  xprop('table', -3.5, F1, -1.9, 0, 1, null, 0.71); xprop('chair', -4.45, F1, -1.9, Math.PI / 2, 1); xprop('chair', -2.55, F1, -1.9, -Math.PI / 2, 1); xprop('chair', -3.5, F1, -2.85, 0, 1);
  xprop('book', -3.3, F1 + 0.55, -1.8, 0.4, 1);
  box('cIron', V(-3.8, F1 + 0.56, -2.05), 0.13, 0.02, 0.13, 0); box('cLamp', V(-3.8, F1 + 0.64, -2.05), 0.07, 0.14, 0.07, 0); box('cIron', V(-3.8, F1 + 0.72, -2.05), 0.13, 0.02, 0.13, 0);
  addLight(V(-3.8, F1 + 0.66, -2.05), [1.0, 0.78, 0.5], 0.45, 0, 0, 2.4, 'none');
  box('cBeam', V(2.85, F1 + 1.35, C3.Z1 - C3.WT / 2 - 0.03), 0.74, 0.74, 0.04, 0); panel('cSDart', 2.85, F1 + 1.35, C3.Z1 - C3.WT / 2 - 0.06, 0, -1, 0.64, 0.64);
  box('cBeam', V(-3.4, F1 + 1.75, C3.Z0 + C3.WT / 2 + 0.02), 0.86, 1.1, 0.03, 0); panel('cSWanted', -3.4, F1 + 1.75, C3.Z0 + C3.WT / 2 + 0.045, 0, 1, 0.78, 1.02);
  xprop('plantBig', -4.85, F1, -9.0, 0.7, 1); xprop('plantBig', 4.85, F1, -0.25, 2.1, 1); xprop('plantTall', -5.0, F1, 0.0, 0, 1);
  campLantern(-3.9, F1 + 2.45, -5.6, F2 - 0.2);
  /* upstairs: a low table in front of the couch with the radio on it, plants by the map windows, two strings of flags under the ceiling */
  xprop('table', -2.6, F2, -2.55, 0, 0.8, null, 0.55); xprop('radio', -2.6, F2 + 0.335, -2.55, Math.PI, 1);
  xprop('plantTall', -5.0, F2, -9.0, 0, 1); xprop('plantTall', 5.0, F2, -9.0, 1.3, 1); xprop('plantBig', -4.9, F2, -5.9, 0.4, 1);
  c3Bunting(V(-3.4, C3.TOP - 0.2, C3.Z0 + 0.2), V(-3.4, C3.TOP - 0.2, C3.Z1 - 0.2), 0.4); c3Bunting(V(2.9, C3.TOP - 0.2, C3.Z0 + 0.2), V(2.9, C3.TOP - 0.2, -2.3), 0.35);
  /* the balcony: a string of warm bulbs from post to post along its front */
  var yb = F2 + 2.2, zb = C3.PZ + 0.45, xs = [C3.X0 - 0.15, -4.32, -2.88, -0.72, 0.72, 2.88, 4.32, C3.X1 + 0.15];
  for (i = 0; i + 1 < xs.length; i++) {
    var a = V(xs[i], yb, zb), b = V(xs[i + 1], yb, zb), n = Math.max(2, Math.round(a.distanceTo(b) / 0.38)), prev = a, k;
    for (k = 1; k <= n; k++) { var t = k / n, p = a.clone().lerp(b, t); p.y -= 0.28 * 4 * t * (1 - t); tube('cRope', prev, p, 0.01, 4); if (k < n) box('cBulb', V(p.x, p.y - 0.05, p.z), 0.05, 0.07, 0.05, 0); prev = p; }
  }
  xprop('plantTall', C3.X0 + 0.25, F2, -10.2, 0.5, 1); xprop('plantTall', C3.X1 - 0.25, F2, -10.2, 2.0, 1);
  /* the porch: a bench under the window, a plant by the door, a pile of firewood on the walkway */
  xprop('bench', 0.75, F1, -10.05, 0, 1); xprop('plantBig', 3.75, F1, -10.1, 1.0, 1);
  xprop('log', 7.0, F1, -7.4, 0.08, 1); xprop('log', 7.05, F1, -7.95, -0.05, 1); xprop('log', 7.02, F1 + 0.38, -7.67, 0.02, 1);
  /* the forest floor: a campfire with log seats round it, a tent, a tire swing hanging under the porch */
  var fx = -3.6, fz = -19.2;
  xprop('fire', fx, 0, fz, 0.3, 1); CAMP.fire = addLight(V(fx, 0.9, fz), [1.0, 0.58, 0.28], 1.3, 0, 0, 6.5, 'none') || LAMPS[LAMPS.length - 1];
  [0.4, 2.5, 4.6].forEach(function (a) { xprop('log', fx + Math.cos(a) * 2.0, 0, fz + Math.sin(a) * 2.0, -a + Math.PI / 2, 1); });
  xprop('tent', -9.2, 0, -21.5, 0.9, 1);
  var sx = -1.6, sz = -11.6;
  [-0.18, 0.18].forEach(function (o) { tube('cRope', V(sx + o, F1 - 0.22, sz), V(sx + o * 0.6, 1.25, sz), 0.02, 4); });
  for (i = 0; i < 12; i++) { var a0 = i / 12 * 2 * Math.PI, a1 = (i + 1) / 12 * 2 * Math.PI; tube('cTire', V(sx + Math.cos(a0) * 0.32, 0.95 + Math.sin(a0) * 0.32, sz), V(sx + Math.cos(a1) * 0.32, 0.95 + Math.sin(a1) * 0.32, sz), 0.09, 6); }
  /* mushrooms growing at the foot of the tree inside the cabin */
  c3Plant('shroom', [[c3TrunkPt(4.2, F1).x * 1.04, F1, c3TrunkPt(4.2, F1).z * 1.04, 1.0, 0.7, 1], [c3TrunkPt(5.3, F1).x * 1.04, F1, c3TrunkPt(5.3, F1).z * 1.04, 2.2, 0.55, 1]], 'cFol');
}
/* ---- upstairs: a rug and a couch facing the map windows; the windows themselves ---- */
function c3Upstairs() {
  xprop('carpet', -0.6, C3.F2 + 0.005, -5.6, 0, 1); xprop('couch', -2.6, C3.F2, -1.1, Math.PI, 1); xprop('plant', -4.8, C3.F2, -0.6, 0, 1);
  panel('cSPick', 0, C3.F2 + 2.5, C3.Z0 + 0.1, 0, 1, 3.4, 0.42);
  CAMP.wins.forEach(function (w) {
    var z = C3.Z0, yb = C3.F2 + 0.3, yt = C3.F2 + 2.15;
    if (w.live) { panel(w.key, w.x, (yb + yt) / 2, z + 0.01, 0, 1, 1.74, (yt - yb)); panel(w.key, w.x, (yb + yt) / 2, z - 0.01, 0, -1, 1.74, (yt - yb)); return; }
    for (var k = 0; k < 4; k++) box('cPlank', V(w.x, yb + 0.25 + k * 0.45, z), 1.9, 0.3, 0.06, 0);                  /* boarded up */
    panel('cSSoonW', w.x, yb + 0.95, z + 0.05, 0, 1, 1.2, 0.45); panel('cSSoonW', w.x, yb + 0.95, z - 0.05, 0, -1, 1.2, 0.45);
  });
}
function c3Zips() {                                             /* from the balcony's edge, one line per window, out over the forest to a deck round a tree far off */
  var y = C3.F2, ze = C3.PZ + 0.45;
  CAMP.zips = [];
  CAMP.wins.forEach(function (w, i) {
    var top = 2.25, gw = 0.72, DT = 1.6;
    box('cBeam', V(w.x - gw, y + top / 2, ze), 0.14, top, 0.14, 0); box('cBeam', V(w.x + gw, y + top / 2, ze), 0.14, top, 0.14, 0); box('cBeam', V(w.x, y + top, ze), 2 * gw + 0.25, 0.14, 0.16, 0);
    var a = (i - 1) * 0.24, dir = V(Math.sin(a), 0, -Math.cos(a)), tree = V(w.x * 2 + dir.x * 54, 0, ze + dir.z * 54), start = V(w.x, y + top - 0.09, ze);
    var anchor = V(tree.x - dir.x * 0.55, DT + 2.44, tree.z - dir.z * 0.55), d3 = anchor.clone().sub(start), len = d3.length(); d3.normalize();
    rod('cIron', start, anchor, 0.02, 5); box('cIron', anchor, 0.16, 0.2, 0.16, a);                                     /* the cable, made fast to the far tree's trunk */
    var z = { live: w.live, name: w.live ? w.name : null, start: start, dir: d3, flat: dir, a: a, len: len, L: len - 1.0, s: 0, v: 0, idleAt: 0, tree: tree, DT: DT, bar: V(0, 0, 0), axis: V(Math.cos(a), 0, -Math.sin(a)) };
    box('cIron', start.clone().addScaledVector(d3, z.L + 0.16), 0.1, 0.1, 0.1, a);                                     /* the stop the trolley runs into */
    if (w.live) { z.trolley = c3Trolley(a); EX.world.add(z.trolley); }
    else {                                                                                                             /* not ready yet: its bar chained to the gate */
      var trolley = start.clone(), bar = V(start.x, y + 1.02, start.z);
      box('cIron', V(trolley.x, trolley.y - 0.06, trolley.z), 0.08, 0.12, 0.18, 0); tube('cRope', V(trolley.x, trolley.y - 0.12, trolley.z), V(bar.x, bar.y + 0.02, bar.z), 0.012, 4);
      rod('cIron', V(bar.x - 0.24, bar.y, bar.z), V(bar.x + 0.24, bar.y, bar.z), 0.03, 8); tube('cChain', V(bar.x + 0.22, bar.y, bar.z), V(w.x + gw, y + 0.95, ze), 0.012, 4);
    }
    /* the landing: a plank deck round the far tree, on four posts */
    box('cPlank', V(tree.x, DT - 0.1, tree.z), 4.6, 0.2, 4.6, a);
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (c) { var cx = c[0] * 2.1, cz = c[1] * 2.1, px = tree.x + cx * Math.cos(a) + cz * Math.sin(a), pz = tree.z - cx * Math.sin(a) + cz * Math.cos(a); box('cBeam', V(px, (DT - 0.2) / 2, pz), 0.18, DT - 0.2, 0.18, a); });
    var kind = ['tree3', 'tree5', 'tree4'][i]; c3Plant(kind, [[tree.x, 0, tree.z, a * 3 + 1, 2.3, 1]], 'cFol'); c3BarkHit(kind, tree.x, tree.z, a * 3 + 1, 2.3);
    c3ZipBar(z); CAMP.zips.push(z);
  });
}
function c3Trolley(a) {                                           /* the trolley that runs on the cable, its rope and the bar you hold */
  var g = new THREE.Group(), iron = new THREE.MeshLambertMaterial({ color: 0x3a3a40 }), brass = new THREE.MeshLambertMaterial({ color: 0xb08a3e }), rope = new THREE.MeshLambertMaterial({ color: 0x8c7552 });
  var body = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 0.24), iron); body.position.y = -0.07; g.add(body);
  [-0.07, 0.07].forEach(function (zz) { var wh = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.04, 10), iron); wh.rotation.z = Math.PI / 2; wh.position.set(0, -0.005, zz); g.add(wh); });
  var r = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.0, 5), rope); r.position.y = -0.63; g.add(r);
  var b = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.48, 10), brass); b.rotation.z = Math.PI / 2; b.position.y = -1.14; g.add(b);
  g.rotation.y = a; return g;
}
function c3ZipBar(z) {                                            /* where the bar is now, and the trolley drawn there */
  var p = z.start.clone().addScaledVector(z.dir, z.s);
  if (z.trolley) z.trolley.position.copy(p);
  z.bar.set(p.x, p.y - 1.14, p.z);
}
var BARK_HIT = null;
function c3BarkHit(name, x, z, ry, s) {                           /* a tree's own trunk and branches, solid (but never drawn twice): you climb what you see */
  BARK_HIT = BARK_HIT || new THREE.MeshBasicMaterial();
  c3Geo(name).forEach(function (part) {
    if (c3IsLeaf(part)) return;
    var m = new THREE.Mesh(part.g, BARK_HIT); m.position.set(x, 0, z); m.rotation.y = ry; m.scale.setScalar(s); m.visible = false; m.userData.key = 'cTrunkHit'; EX.world.add(m);
  });
}
function c3Ground() {                                           /* the forest floor, in tiles so the hands' grid stays small */
  for (var x = -128; x < 128; x += 8) for (var z = -133; z < 123; z += 8) {
    if (Math.hypot(x + 4, z + 4 + 5) > 125) continue;
    quadUV('cForest', V(x, 0, z), V(x, 0, z + 8), V(x + 8, 0, z + 8), V(x + 8, 0, z), x, z, x + 8, z + 8);
  }
}
function campSky(world) {                                       /* a bright blue sky: deeper overhead, pale at the horizon, soft white clouds, the sun high up */
  var m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { uSun: { value: CAMP_SUN } },
    vertexShader: 'varying vec3 vD; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vD = w.xyz - cameraPosition; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: ['uniform vec3 uSun; varying vec3 vD;', CAMP_HAZE,
      'float ch(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }',
      'float cn(vec3 p){ vec3 i = floor(p); vec3 f = fract(p); f = f * f * (3.0 - 2.0 * f);',
      '  return mix(mix(mix(ch(i), ch(i + vec3(1.0, 0.0, 0.0)), f.x), mix(ch(i + vec3(0.0, 1.0, 0.0)), ch(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),',
      '             mix(mix(ch(i + vec3(0.0, 0.0, 1.0)), ch(i + vec3(1.0, 0.0, 1.0)), f.x), mix(ch(i + vec3(0.0, 1.0, 1.0)), ch(i + vec3(1.0, 1.0, 1.0)), f.x), f.y), f.z); }',
      'void main(){',
      '  vec3 d = normalize(vD); float h = d.y, g = max(dot(d, uSun), 0.0);',
      '  vec3 c = mix(campHaze(d), vec3(0.35, 0.58, 0.92), smoothstep(0.0, 0.35, h)); c = mix(c, vec3(0.2, 0.42, 0.85), smoothstep(0.3, 0.95, h));',
      '  if (h > 0.02) { vec3 q = d / max(h, 0.15) * vec3(1.6, 1.0, 1.6); float k = cn(q * 1.3) * 0.6 + cn(q * 3.1 + 7.7) * 0.3 + cn(q * 7.3) * 0.1;',
      '    float cl = smoothstep(0.52, 0.72, k) * smoothstep(0.02, 0.18, h); c = mix(c, vec3(0.97, 0.98, 1.0) - vec3(0.12, 0.1, 0.06) * smoothstep(0.6, 0.85, k), cl * 0.9); }',
      '  c += vec3(1.0, 0.95, 0.8) * (pow(g, 900.0) * 2.0 + pow(g, 12.0) * 0.18);',
      '  gl_FragColor = vec4(c, 1.0); }'].join('\n') });
  var sky = new THREE.Mesh(new THREE.SphereGeometry(400, 40, 20), m); sky.renderOrder = -10; sky.frustumCulled = false; world.add(sky); CAMP.sky = sky;
}
function campBuild(world) {
  EX.world = world; FOG.uFogC.value.setRGB(0.7, 0.8, 0.9); FOG.uFogD.value = 0.012; if (CAMP_L.uni.uWrap) CAMP_L.uni.uWrap.value = 0.4;
  campSky(world);
  campZone(CAMP_L, function () {
    addLight(CAMP_SUN.clone().multiplyScalar(600), CAMP_SUNC, 1.05, 0, 0, 4000, 'none');                                 /* the sun */
    c3Ground(); c3Trail(); c3Trunk(); c3House(); c3Board(); c3Racks(); c3Storage(); c3Leaderboard(); c3IdolShelf(); c3Stall(); c3Upstairs(); c3Zips(); c3Decor(); c3ClimbLimbs();
  });
  c3Crown(); c3Forest();
  world.add(new THREE.HemisphereLight(0xcfe0f5, 0x5a4a35, 0.8)); var sun = new THREE.DirectionalLight(0xfff2dc, 0.8); sun.position.copy(CAMP_SUN).multiplyScalar(50); world.add(sun);
}

/* ---- the headset: you arrive downstairs facing the camp board; hold Sanctum's zipline bar, ride it to the far deck, and the squad leaves 5 seconds after you land ---- */
if (typeof XRG !== 'undefined') {
  inStreet = function (x, z) { if (Math.hypot(x, z + 5) < 78) return true; for (var i = 0; i < CAMP.zips.length; i++) if (Math.hypot(x - CAMP.zips[i].tree.x, z - CAMP.zips[i].tree.z) < 9) return true; return false; };      /* wander too far into the forest and you're back in the treehouse (the far decks count as camp) */
  ['xShade', 'xAO', 'xStripe', 'xStain', 'cFol', 'cChain', 'cSWinSanctum'].forEach(function (k) { NOHIT[k] = 1; });           /* leaves aren't solid (their crowns are, as balls); you jump through a map's picture */
  if (typeof BODY !== 'undefined') { BODY.ground = 0.34; BODY.mu = 1.0; }
  if (typeof loadGround === 'function') {
    loadGround = function () { try { var v = parseFloat(localStorage.getItem('idolhands.ground3')); XRG.groundAdj = isFinite(v) ? Math.min(0.3, Math.max(-0.25, v)) : 0; } catch (e) {} };
    saveGround = function () { try { localStorage.setItem('idolhands.ground3', String(XRG.groundAdj)); } catch (e) {} };
  }
  XRG.spawn = /from=market/.test(location.search) ? { pos: V(-41.5, 0, -10.9), yaw: Math.PI / 2 + 0.1 } : { pos: V(-0.3, C3.F1, -4.8), yaw: 0 }; XRG.minY = -3;      /* back from the bazaar: at the trail's end, facing home */
  var campDims0 = xrDims; xrDims = function () { campDims0(); XRG.spheres = XRG.spheres.concat(CAMP.spheres); };
}
if (typeof toast === 'function') { var campToast0 = toast; toast = function (a, b, c) { a = a === 'Back to the elevator' ? 'Back to camp' : a; if (/^Ground (closer|further)/.test(a) && typeof XRG !== 'undefined') c = Math.round(Math.min(0.8, Math.max(0.22, BODY.ground + XRG.groundAdj)) * 100) + ' cm under your eyes'; CAMP.lastToast = a; return campToast0(a, b, c); }; }
function campBeep(f) { try { if (typeof SND === 'undefined' || !SND) return; var o = SND.ctx.createOscillator(), g = SND.ctx.createGain(); o.frequency.value = f; o.type = 'triangle'; g.gain.value = 0.15; g.gain.exponentialRampToValueAtTime(0.001, SND.ctx.currentTime + 0.18); o.connect(g); g.connect(SND.ctx.destination); o.start(); o.stop(SND.ctx.currentTime + 0.2); } catch (e) {} }
var ZIPC = V(0, 0, 0), ZIPD = V(0, 0, 0);
function zipNear(h, z) {                                          /* how far a hand is from a zipline's bar (a short rod, not a point) */
  ZIPD.subVectors(h.cur, z.bar); var u = Math.max(-0.24, Math.min(0.24, ZIPD.dot(z.axis)));
  return ZIPD.addScaledVector(z.axis, -u).length();
}
function zipShift(dx, dy, dz) {                                   /* carry you, and both your hands, along with the trolley */
  XRG.pos.x += dx; XRG.pos.y += dy; XRG.pos.z += dz;
  XRG.hands.forEach(function (q) { [q.cur, q.last, q.prev].forEach(function (v) { v.x += dx; v.y += dy; v.z += dz; }); });
}
function campStep(dt) {
  if (typeof XRG === 'undefined' || !XRG.on) return;
  var k = XRG.k, t = XRG.time;
  if (XRG.cam && XRG.cam.far < 420) { XRG.cam.far = 420; XRG.cam.updateProjectionMatrix(); }          /* far enough for the sky and its clouds */
  XRG.hands.forEach(function (h) {
    var grip = h.tracked ? button(h, 1) : 0, edge = grip > 0.6 && !h.campGrip; h.campGrip = grip > 0.6 ? true : grip < 0.3 ? false : h.campGrip;
    if (!edge || CAMP.ride) return;
    CAMP.zips.forEach(function (z) {
      if (CAMP.ride || zipNear(h, z) > 0.2 * k) return;
      buzz(h, 0.6);
      if (!z.live) { toast('Not ready yet', 2.2, 'This map is still being built.'); return; }
      if (CAMP.leaveAt) return;
      CAMP.ride = { z: z, h: h, v: Math.max(1.5, Math.min(4, XRG.vel.dot(z.dir))) };                 /* you take hold and push off; a running jump gives you a head start */
      toast('Hold on!', 1.4, 'Let go and you drop into the forest.');
    });
  });
  var R = CAMP.ride;
  if (R) {                                                        /* riding: the trolley runs down the cable, you hang from its bar */
    var z = R.z, h = R.h;
    if (!h.tracked || button(h, 1) < 0.3) {                       /* let go: you fly on with the trolley's speed, then fall */
      XRG.vel.copy(z.dir).multiplyScalar(R.v); CAMP.ride = null; z.idleAt = t;
    } else {
      var acc = Math.max(G * -z.dir.y, 1.7) - 0.017 * R.v * R.v, left = z.L - z.s, vmax = Math.sqrt(1.44 + 10 * Math.max(0, left));
      R.v = Math.max(0, R.v + acc * dt); if (R.v > vmax) R.v = Math.max(vmax, R.v - 7 * dt);       /* the brake, the last few metres */
      z.s = Math.min(z.L, z.s + Math.max(R.v, 0.3) * dt); c3ZipBar(z);
      zipShift(z.bar.x - h.cur.x, z.bar.y - h.cur.y, z.bar.z - h.cur.z);
      XRG.vel.copy(z.dir).multiplyScalar(R.v);
      if (z.s >= z.L - 1e-3) {                                    /* the far deck: let go onto it, and the trip starts */
        CAMP.ride = null; XRG.vel.set(0, 0, 0); z.idleAt = t;
        CAMP.leaveAt = t + 5; CAMP.lastTick = 0; CAMP.dest = z; campBeep(660);
      }
    }
  }
  CAMP.zips.forEach(function (z) { if (z.s > 0 && CAMP.ride === null && !CAMP.leaveAt && t - z.idleAt > 2.5) { z.s = 0; c3ZipBar(z); } });
  toWorld(XRG.headLocal, ZIPC); var te = CAMP_TRAIL[CAMP_TRAIL.length - 1];
  if (!CAMP.toBazaar && Math.hypot(ZIPC.x - te[0], ZIPC.z - te[1]) < 3.5 && ZIPC.y < 3) { CAMP.toBazaar = true; toast('To the temple bazaar', 2, 'Following the trail.'); setTimeout(function () { if (typeof shLeave === 'function') shLeave(); location.href = '../market/'; }, 700); }      /* an empty trolley goes back to the balcony */
  if (CAMP.leaveAt) {
    var D = CAMP.dest; toWorld(XRG.headLocal, ZIPC);
    if (ZIPC.y < D.DT - 0.9 || Math.hypot(ZIPC.x - D.tree.x, ZIPC.z - D.tree.z) > 3.6) { CAMP.leaveAt = 0; D.idleAt = t; toast('Trip cancelled', 2.5, 'Ride the zipline again to go.'); return; }
    var left = Math.ceil(CAMP.leaveAt - t);
    if (left > 0 && left !== CAMP.lastTick) { CAMP.lastTick = left; toast('Leaving for ' + D.name + ' in ' + left, 1.05, 'The whole squad goes together.'); campBeep(440 + (5 - left) * 60); }
    if (t >= CAMP.leaveAt) { CAMP.leaveAt = 0; toast('Off you go!', 2, 'Press Enter VR again on the map.'); campBeep(880); if (typeof shLeave === 'function') shLeave(); setTimeout(function () { location.href = '../map2/'; }, 700); }      /* (what's on you rides along) */
  }
}
CAMP.ride = null;
/* (the gun code's pgStep runs every frame; the shop part adds campStep to it, as mkStep) */

var CAMP_SPOTS = {
  outside: { pos: V(12, 6.5, -27), at: V(0, 7.5, -4) },
  arrive: { pos: V(-0.3, C3.F1 + 0.9, -6.2), at: V(-0.3, C3.F1 + 0.9, 0) },
  racks: { pos: V(1.2, C3.F1 + 1.05, -6.2), at: V(-5.4, C3.F1 + 0.6, -5.4) },
  idols: { pos: V(2.3, C3.F1 + 1.0, -6.2), at: V(5.4, C3.F1 + 0.6, -8.2) },
  trade: { pos: V(-3.4, C3.F1 + 1.15, -12.75), at: V(-4.3, C3.F1 + 1.25, -9.7) },
  windows: { pos: V(1.6, C3.F2 + 1.3, -1.6), at: V(0, C3.F2 + 1.1, -9.6) },
  balcony: { pos: V(4.8, C3.F2 + 1.3, -10.2), at: V(-1.5, C3.F2 + 0.6, -14) },
  zip: { pos: V(0.3, C3.F2 + 1.0, -11.6), at: V(0, 5.5, -60) },
  ground: { pos: V(9, 1.2, -20), at: V(0, 5.5, -6) },
  fire: { pos: V(1.2, 1.6, -24.5), at: V(-4.5, 0.6, -18.5) },
  climb: { pos: V(-16.5, 1.4, -17.5), at: V(-10.6, 3.6, -9.6) },
  landing: { pos: V(4.6, 3.4, -59.8), at: V(0, 2.2, -66.5) },
  trail: { pos: V(-2.2, 1.5, -21.6), at: V(-24, 0.6, -13.6) }
};
var SCENE = {
  what: 'camp look test', sub: 'A treehouse in the forest', first: 'outside', sky: 0x9cc4e8,
  spots: CAMP_SPOTS,
  build: function (world, step) {
    step('texture pack', function () { extTextures(); campTextures(); campSignTextures(); if (typeof mkTextures === 'function') mkTextures(); plateTextures(); });
    step('the camp', function () { campBuild(world); mkShopBuild(world); });
    this.flicker = []; useLights(ARENA_LIGHTS);
    return [];
  },
  frame: function (dt) { EX.t += dt || 0.016; if (camera.far !== 500) { camera.far = 500; camera.updateProjectionMatrix(); } if (!(typeof XRG !== 'undefined' && XRG.on)) pgStep(dt || 0.016);
    var f = CAMP.fire; if (f && f.base) { var t = EX.t; f.colour.copy(f.base).multiplyScalar(0.82 + 0.12 * Math.sin(t * 9.1) + 0.08 * Math.sin(t * 23.7 + 1.3)); } }
};
if (window.__manual || window.__xrtest) window.__ext = { EX: EX, renderer: renderer, scene: scene, camp: CAMP };
