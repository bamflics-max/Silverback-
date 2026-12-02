/* ================================================================== */
/* Look test: apes with guns, two ways. The street that already       */
/* exists, dressed twice: a night raid (a helicopter over the low     */
/* roof, ropes down, goggles on a button) and a war zone (the same    */
/* street at dusk, wrecked and burning). First person, rifle in hand. */
/* ================================================================== */
var OPS = { mode: 'raid', nv: false, ready: false, t: 0, sets: [], electric: [], glows: [], puffs: [], fires: [], tracers: [], spin: [], strobes: [], envs: [], raidF: [], warF: [], specs: [], fit: null };
var WAR = { sky: [0.66, 0.53, 0.44], gnd: [0.3, 0.24, 0.21], fogC: [0.62, 0.45, 0.33], fogD: 0.027, sunPos: V(-170, 70, 10), sunCol: [1.15, 0.62, 0.3] };
var WAR_LOOK = { s: 0.6, key: [1.0, 0.72, 0.5], sky: [0.25, 0.21, 0.19], ground: [0.15, 0.125, 0.11], fog: WAR.fogD, fogC: WAR.fogC };
var GUN = { s: 1.05, pos: V(0.15, -0.4, -0.74), rot: new T.Quaternion().setFromEuler(new T.Euler(-0.02, Math.PI + 0.06, -0.05, 'YXZ')), gripR: V(0, -0.13, -0.13), gripL: V(0, -0.035, 0.3) };
var VM = { gun: null, laser: null, me: {}, eye: V(0, 0, 0), minv: new T.Matrix4() };

/* ---------------- textures of its own ---------------- */
function opsTextures() {
  var q = rand(951), k;
  function cv(w, h, fn, wrap) { var c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); var t = smoothTex(new T.CanvasTexture(c)); if (wrap) t.wrapS = t.wrapT = T.RepeatWrapping; t.userData = { w: w, h: h }; return t; }
  TEX.gear = cv(64, 64, function (g, w, h) {                /* olive cloth with a faded pattern */
    g.fillStyle = '#585c43'; g.fillRect(0, 0, w, h);
    for (k = 0; k < 46; k++) { g.fillStyle = ['#484c36', '#666a4c', '#3e422f', '#70745a'][k % 4]; g.globalAlpha = 0.5; g.beginPath(); g.ellipse(q() * w, q() * h, 3 + q() * 9, 2 + q() * 6, q() * 3, 0, 7); g.fill(); }
    g.globalAlpha = 0.1; g.fillStyle = '#000'; for (k = 0; k < h; k += 2) g.fillRect(0, k, w, 1);
  }, true);
  TEX.burlap = cv(64, 32, function (g, w, h) {              /* a sandbag's sacking */
    g.fillStyle = '#93815f'; g.fillRect(0, 0, w, h);
    for (k = 0; k < 280; k++) { g.fillStyle = q() < 0.5 ? 'rgba(60,48,30,0.18)' : 'rgba(225,205,160,0.13)'; g.fillRect(Math.floor(q() * w), Math.floor(q() * h), 1 + Math.floor(q() * 3), 1); }
    for (k = 0; k < 6; k++) { g.fillStyle = 'rgba(50,40,28,0.13)'; g.beginPath(); g.ellipse(q() * w, q() * h, 5 + q() * 8, 3 + q() * 4, 0, 0, 7); g.fill(); }
  }, true);
  TEX.stencil = cv(128, 40, function (g, w, h) { g.clearRect(0, 0, w, h); g.fillStyle = '#d2ad3c'; g.font = '400 24px "Black Ops One", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('AMMO 5.56', w / 2, h / 2 + 1); });
  var sc = document.createElement('canvas'); sc.width = sc.height = 128; var sg = sc.getContext('2d');      /* one puff of smoke */
  for (k = 0; k < 24; k++) { var pr = 14 + q() * 18, px = 64 + (q() - 0.5) * 2 * (58 - pr), py = 64 + (q() - 0.5) * 2 * (58 - pr), gr = sg.createRadialGradient(px, py, 0, px, py, pr); gr.addColorStop(0, 'rgba(255,255,255,0.24)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); sg.fillStyle = gr; sg.fillRect(0, 0, 128, 128); }
  TEX.smoke = new T.CanvasTexture(sc);
  var rc = document.createElement('canvas'); rc.width = rc.height = 256; var rg = rc.getContext('2d'), b, j;      /* five blades, smeared by their own speed */
  rg.translate(128, 128);
  for (b = 0; b < 5; b++) for (j = 0; j < 9; j++) { rg.save(); rg.rotate(b * 1.2566 + j * 0.045); rg.fillStyle = 'rgba(255,255,255,' + (0.05 + j * 0.024) + ')'; rg.fillRect(6, -5, 118, 10); rg.restore(); }
  rg.fillStyle = 'rgba(255,255,255,0.08)'; rg.beginPath(); rg.arc(0, 0, 124, 0, 7); rg.fill();
  TEX.rotor = new T.CanvasTexture(rc);
}
var opsMats_ = streetMats;
streetMats = function () {
  function mat(o) { o.snap = false; return roomMat(o); }
  var m = opsMats_();
  m.gunK = mat({ tex: TEX.steelK, tile: 0.5, color: 0x8b9199, gloss: 0.5, shine: 34, glow: 0.05 });
  m.gunP = mat({ color: 0x1b1c20, gloss: 0.3, shine: 22, two: true, glow: 0.03 });
  m.gunT = mat({ color: 0x6b5d47, gloss: 0.16, shine: 14, glow: 0.03 });
  m.lensB = mat({ color: 0x0c1a2a, gloss: 1.0, shine: 70 });
  m.heloK = mat({ tex: TEX.steelK, tile: 1.2, color: 0x5d646b, gloss: 0.4, shine: 26, two: true });
  m.heloG = mat({ color: 0x0a1118, gloss: 1.0, shine: 80 });
  m.gearO = mat({ tex: TEX.gear, tile: 0.3, two: true });
  m.gearT = mat({ tex: TEX.gear, tile: 0.3, color: 0xd9c08e });
  m.helmO = mat({ tex: TEX.gear, tile: 0.4, color: 0xc4c9a6, gloss: 0.1, two: true });
  m.nvLens = mat({ color: 0x4dff8a, glow: 1.4, two: true });
  m.chemG = mat({ color: 0x66ff88, glow: 3.0 });
  m.sandT = mat({ tex: TEX.burlap, tile: [0.6, 0.3], grime: 0.45 });
  m.rubT = mat({ tex: TEX.conc, tile: 1.1, color: 0xb5a999, grime: 0.6 });
  m.crateM = mat({ tex: TEX.paintG, tile: 0.8, color: 0x6a7354, gloss: 0.1, grime: 0.7 });
  m.ropeT = mat({ color: 0x45432f });
  return m;
};
function capture(M, fn) {                                /* run the street's own shape builders, but keep what they make as a thing of its own that can move */
  var keep = buckets, got; buckets = {};
  try { fn(); } finally { got = buckets; buckets = keep; }
  var g = new T.Group();
  Object.keys(got).forEach(function (k) {
    var b = got[k], n = b.pos.length / 3; if (!n || !M[k]) return;
    var geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(b.pos, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(b.nrm, 3));
    geo.setAttribute('uv', new T.Float32BufferAttribute(b.uv.length === n * 2 ? b.uv : new Array(n * 2).fill(0), 2));
    var mesh = new T.Mesh(geo, M[k]); mesh.userData.key = k; g.add(mesh);
  });
  return g;
}

/* ---------------- the rifle: muzzle along +z, built big enough for a gorilla's fists ---------------- */
function buildGun() {
  var k;
  box('gunK', V(0, 0.045, 0.02), 0.085, 0.085, 0.36, 0); box('gunK', V(0, -0.03, -0.02), 0.075, 0.07, 0.25, 0); box('gunK', V(0, -0.075, 0.08), 0.07, 0.1, 0.1, 0);      /* upper, lower, magazine well */
  box('dark', V(-0.0432, 0.05, 0.03), 0.004, 0.03, 0.09, 0); box('gunK', V(0, 0.085, -0.168), 0.075, 0.016, 0.03, 0);                                               /* ejection port, charging handle */
  obox('gunT', xf(0, -0.11, 0.085, 0.14, 0, 0), 0, -0.09, 0, 0.056, 0.2, 0.085); obox('gunT', xf(0, -0.3, 0.113, 0.34, 0, 0), 0, -0.04, 0, 0.056, 0.1, 0.085);     /* a curved magazine */
  obox('gunP', xf(0, -0.06, -0.115, -0.36, 0, 0), 0, -0.085, 0, 0.054, 0.17, 0.068);                                                                              /* the grip */
  box('gunK', V(0, -0.105, -0.035), 0.016, 0.01, 0.1, 0); obox('gunK', xf(0, -0.075, -0.04, 0.3, 0, 0), 0, 0, 0, 0.01, 0.045, 0.012);                              /* guard, trigger */
  rod('gunK', V(0, 0.03, -0.15), V(0, 0.03, -0.44), 0.026, 8);
  box('gunT', V(0, 0.0, -0.4), 0.06, 0.14, 0.2, 0); box('gunT', V(0, 0.055, -0.35), 0.066, 0.04, 0.26, 0); box('gunP', V(0, -0.005, -0.508), 0.066, 0.17, 0.018, 0);  /* the stock */
  rod('gunT', V(0, 0.04, 0.2), V(0, 0.04, 0.63), 0.052, 8, 'gunK');                                                                                               /* the handguard, with its slots */
  for (k = 0; k < 4; k++) [-1, 1].forEach(function (s) { box('dark', V(s * 0.0475, 0.04, 0.27 + k * 0.09), 0.006, 0.016, 0.05, 0); });
  box('gunK', V(0, 0.092, 0.23), 0.03, 0.012, 0.76, 0);
  for (k = 0; k < 25; k++) box('gunK', V(0, 0.103, -0.13 + k * 0.03), 0.034, 0.012, 0.015, 0);                                                                    /* the rail's teeth */
  rod('gunK', V(0, 0.04, 0.63), V(0, 0.04, 0.82), 0.017, 8); box('gunK', V(0, 0.045, 0.68), 0.04, 0.05, 0.04, 0);
  rod('gunK', V(0, 0.04, 0.8), V(0, 0.04, 1.08), 0.034, 12); rod('gunT', V(0, 0.04, 0.84), V(0, 0.04, 1.03), 0.039, 12, 'gunK');                                 /* the silencer in its cover */
  box('gunK', V(0, 0.122, -0.03), 0.04, 0.03, 0.03, 0); box('gunK', V(0, 0.122, 0.1), 0.04, 0.03, 0.03, 0);                                                       /* the scope on its mounts */
  rod('gunK', V(0, 0.165, -0.1), V(0, 0.165, 0.2), 0.024, 10); rod('gunK', V(0, 0.165, -0.16), V(0, 0.165, -0.08), 0.033, 12, 'lensB'); rod('gunK', V(0, 0.165, 0.17), V(0, 0.165, 0.26), 0.037, 12, 'lensB');
  rod('gunK', V(0, 0.165, 0.04), V(0, 0.222, 0.04), 0.02, 10); rod('gunK', V(0, 0.165, 0.04), V(-0.058, 0.165, 0.04), 0.018, 10);
  box('gunT', V(0, 0.128, 0.5), 0.062, 0.036, 0.1, 0); rod('lensB', V(-0.014, 0.13, 0.55), V(-0.014, 0.13, 0.556), 0.009, 8); rod('lensB', V(0.014, 0.13, 0.55), V(0.014, 0.13, 0.556), 0.009, 8);   /* the laser box */
  rod('gunK', V(0.072, 0.04, 0.46), V(0.072, 0.04, 0.6), 0.02, 10, 'lensB');                                                                                       /* a light */
}

/* ---------------- the helicopter: a small egg-shaped one, benches outside, the kind raids ride in on ---------------- */
function heloGroup(M, wreck, ropeS, ropeN) {
  var prof = [[0, 0], [0.3, 0.04], [0.55, 0.25], [0.72, 0.6], [0.78, 1.0], [0.76, 1.4], [0.66, 1.75], [0.48, 2.05], [0.25, 2.25], [0, 2.32]];
  var hull = capture(M, function () {
    lathe('heloK', V(0, -1.2, 0), prof, 16);
    lathe('heloG', V(0, -1.2, 0), prof.filter(function (p) { return p[1] >= 1.39; }).map(function (p) { return [p[0] * 1.015 + 0.004, p[1] + 0.004]; }), 16);      /* the glass nose */
  });
  hull.children.forEach(function (m) { m.geometry.rotateX(Math.PI / 2); m.geometry.scale(0.82, 0.95, 1); });
  var rest = capture(M, function () {
    [-1, 1].forEach(function (s) {
      box('dark', V(s * 0.612, -0.02, 0.1), 0.03, 0.74, 0.86, 0);                                                                         /* the open side */
      pipe('heloK', [V(s * 0.78, -1.02, 1.32), V(s * 0.78, -1.22, 1.08), V(s * 0.78, -1.26, 0.2), V(s * 0.78, -1.26, -1.05)], 0.04, 6);   /* a skid */
      [0.55, -0.45].forEach(function (z) { pipe('heloK', [V(s * 0.42, -0.62, z), V(s * 0.78, -1.26, z)], 0.035, 6); });
      box('heloK', V(s * 1.02, -0.74, 0.05), 0.5, 0.05, 1.7, 0);                                                                          /* the bench */
      [0.7, -0.6].forEach(function (z) { pipe('heloK', [V(s * 0.5, -0.74, z), V(s * 1.25, -0.74, z)], 0.025, 5); });
      pipe('heloK', [V(s * 0.5, 0.62, 0.1), V(s * 1.08, 0.6, 0.1)], 0.03, 6);                                                             /* the bar the rope hangs from */
      var len = s < 0 ? ropeS : ropeN;
      if (len) {
        pipe('ropeT', [V(s * 1.08, 0.6, 0.1), V(s * 1.1, 0.6 - len * 0.5, 0.13), V(s * 1.08, 0.6 - len, 0.1)], 0.028, 6);
        var coil = []; for (var c = 0; c <= 20; c++) coil.push(V(s * 1.08 + Math.cos(c * 0.7) * (0.1 + c * 0.012), 0.6 - len + 0.02 + c * 0.002, 0.1 + Math.sin(c * 0.7) * (0.1 + c * 0.012)));
        pipe('ropeT', coil, 0.028, 5);
      }
    });
    rod('heloK', V(0, 0.6, -0.85), V(0, 0.62, 0.1), 0.3, 10); rod('heloK', V(0, 0.56, -0.8), V(0, 0.5, -1.05), 0.1, 8, 'dark');           /* the engine and its exhaust */
    rod('heloK', V(0, 0.7, -0.1), V(0, 1.36, -0.1), 0.06, 8); rod('heloK', V(0, 1.3, -0.1), V(0, 1.43, -0.1), 0.17, 10);                 /* the mast */
    pipe('heloK', [V(0, 0.28, -0.95), V(0, 0.4, -2.6), V(0, 0.5, -4.3)], 0.125, 8);                                                     /* the tail */
    obox('heloK', xf(0, 0.45, -4.3, -0.45, 0, 0), 0, 0.5, 0, 0.05, 1.15, 0.42); obox('heloK', xf(0, 0.45, -4.3, 0.5, 0, 0), 0, -0.3, 0, 0.05, 0.6, 0.34);
    box('heloK', V(0, 1.5, -4.82), 1.35, 0.045, 0.36, 0); [-1, 1].forEach(function (s) { box('heloK', V(s * 0.675, 1.5, -4.82), 0.04, 0.42, 0.4, 0); });
    if (wreck) [0.4, 2.7, 4.4].forEach(function (a, k) { obox('heloK', xf(0, 1.44, -0.1, 0, a, k === 1 ? 0.5 : -0.12), 1.75, 0, 0, 3.5, 0.03, 0.24); });      /* blades, stopped and bent */
  });
  var g = new T.Group(); g.add(hull); g.add(rest);
  if (!wreck) {
    var rm = new T.MeshBasicMaterial({ map: TEX.rotor, color: 0x2c323c, transparent: true, depthWrite: false, side: T.DoubleSide }); OPS.rotorMat = rm;
    var disc = new T.Mesh(new T.CircleGeometry(4.05, 48), rm); disc.rotation.x = -Math.PI / 2; disc.position.set(0, 1.45, -0.1); g.add(disc); OPS.spin.push({ m: disc, w: 31 });
    var tail = new T.Mesh(new T.CircleGeometry(0.62, 24), rm); tail.rotation.y = Math.PI / 2; tail.position.set(0.17, 0.5, -4.32); g.add(tail); OPS.spin.push({ m: tail, w: 47 });
  }
  g.scale.setScalar(1.3);
  return g;
}

/* ---------------- kit for the squad: helmet, goggles, headset, plate carrier, rifle ---------------- */
function fitBody() {                                     /* where the gorilla's chest, back and head really are, read off its own shape */
  if (OPS.fit) return OPS.fit;
  var p = cached('torso', DATA.parts.torso).attributes.position, f = { zF: -9, zB: 9, top: -9 }, i, x, y, z;
  for (i = 0; i < p.count; i++) {
    x = p.getX(i); y = p.getY(i); z = p.getZ(i);
    if (y > 0.84 && y < 1.02 && Math.abs(x) < 0.2) { f.zF = Math.max(f.zF, z); f.zB = Math.min(f.zB, z); }
    if (Math.abs(Math.abs(x) - 0.2) < 0.05) f.top = Math.max(f.top, y);
  }
  if (f.zF < -8) { f.zF = 0.3; f.zB = -0.3; } if (f.top < 0) f.top = 1.2;
  var hg = cached('head', DATA.faces['new'].mesh); hg.computeBoundingBox(); f.head = hg.boundingBox;
  return (OPS.fit = f);
}
function gearUp(f, o, M) {
  var fit = fitBody(), F = DATA.faces['new'], hb = fit.head, ey = F.eye[1], ez = F.eye[2];
  function part(geo, mat, x, y, z, parent) { var m = new T.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; }
  var H = new T.Group(), cy = ey + 0.07, front = ez + 0.045, back = hb.min.z - 0.04, zc = (front + back) / 2, rz = (front - back) / 2, rx = Math.max(-hb.min.x, hb.max.x) * 0.95 + 0.02, ry = hb.max.y + 0.06 - cy;
  var dome = part(new T.SphereGeometry(1, 18, 10, 0, 6.2832, 0, 1.75), M.helmO, 0, cy, zc, H); dome.scale.set(rx, ry, rz);
  [-1, 1].forEach(function (s) {
    part(new T.BoxGeometry(0.022, 0.034, rz * 0.9), M.gunP, s * (rx - 0.002), cy + 0.012, zc, H);                                      /* the rail */
    var ear = part(new T.CylinderGeometry(0.06, 0.06, 0.05, 12), M.gunT, s * (rx * 0.97), cy - 0.085, zc - 0.01, H); ear.rotation.z = Math.PI / 2;      /* the headset */
  });
  part(new T.BoxGeometry(0.075, 0.05, 0.03), M.gunP, 0, cy + 0.03, front + 0.005, H); part(new T.BoxGeometry(0.11, 0.06, 0.04), M.gunT, 0, cy + 0.03, back - 0.01, H);
  var N = new T.Group(); N.position.set(0, cy + 0.035, front + 0.012); H.add(N);                                                       /* four-tube goggles on their arm */
  [[-0.118, -0.42], [-0.043, 0], [0.043, 0], [0.118, 0.42]].forEach(function (t) {
    var tube = new T.Group(); tube.position.set(t[0], ey + 0.004 - (cy + 0.035), 0.02); tube.rotation.y = t[1]; N.add(tube);
    var c = part(new T.CylinderGeometry(0.027, 0.031, 0.1, 10), M.gunP, 0, 0, 0.05, tube); c.rotation.x = Math.PI / 2;
    part(new T.CircleGeometry(0.021, 12), M.nvLens, 0, 0, 0.101, tube);
  });
  if (o.nv === 'up') N.rotation.x = -1.85;
  var st = new T.Sprite(new T.SpriteMaterial({ map: glowTex(), color: 0xd8ffe0, blending: T.AdditiveBlending, depthWrite: false, transparent: true })); st.scale.set(0.34, 0.34, 1); st.position.set(0, cy + ry + 0.02, zc - 0.04); st.visible = false; H.add(st);
  if (o.nv === 'down') OPS.strobes.push(st);
  f.head.add(H);
  var G = new T.Group(), zF = fit.zF - 0.02, zB = fit.zB + 0.02, mid = (zF + zB) / 2, sy = f.M.shoulder[1];
  var fp = part(new T.BoxGeometry(0.5, 0.36, 0.08), M.gearO, 0, 0.95, zF, G); fp.rotation.x = -0.1;
  [-0.16, 0, 0.16].forEach(function (x) { part(new T.BoxGeometry(0.12, 0.18, 0.065), M.gearT, x, 0.88, zF + 0.065, G); part(new T.BoxGeometry(0.124, 0.05, 0.07), M.gearO, x, 0.965, zF + 0.066, G); });
  part(new T.BoxGeometry(0.48, 0.38, 0.08), M.gearO, 0, 0.97, zB, G);
  var pack = part(new T.SphereGeometry(1, 12, 8), M.gearO, 0.04, 0.93, zB - 0.075, G); pack.scale.set(0.2, 0.24, 0.11);                               /* a small pack over the back plate */
  part(new T.BoxGeometry(0.13, 0.2, 0.07), M.gearT, -0.14, 1.02, zB - 0.065, G); part(new T.CylinderGeometry(0.006, 0.006, 0.34, 5), M.gunP, -0.19, 1.28, zB - 0.07, G);      /* the radio and its aerial */
  function strap(a, b) { var m = part(new T.BoxGeometry(0.07, 0.022, a.distanceTo(b)), M.gearO, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, G); m.lookAt(b); }
  [-1, 1].forEach(function (s) { var top = V(s * 0.2, fit.top + 0.012, mid); strap(V(s * 0.19, 1.12, zF - 0.01), top); strap(top, V(s * 0.19, 1.14, zB + 0.01)); });
  var gun = OPS.gun.clone(), m4 = new T.Matrix4(); gun.scale.setScalar(1.15);
  if (o.gun === 'hands') { m4.makeBasis(V(0, 0, -1), V(0, 1, 0), V(1, 0, 0)); gun.position.set(-0.45, sy - 0.05, 0.5); }                 /* across the chest, a fist at each end */
  else { m4.makeBasis(V(0, 0, -1), V(0.9, 0.42, 0).normalize(), V(0.42, -0.9, 0).normalize()); gun.position.set(-0.2, 1.22, zB - 0.11); }      /* slung across the back */
  gun.quaternion.setFromRotationMatrix(m4); G.add(gun);
  f.root.add(G);
}

/* ---------------- things a war leaves in a street ---------------- */
function sandbags(pts, rows, seed, y0) {
  var q = rand(seed), L = 0.6, segs = [], total = 0, i, r, n = 0;
  for (i = 0; i < pts.length - 1; i++) { var d = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); segs.push({ a: pts[i], b: pts[i + 1], d: d, s: total }); total += d; }
  function at(t) { for (var j = 0; j < segs.length; j++) { var g = segs[j]; if (t <= g.s + g.d || j === segs.length - 1) { var u = (t - g.s) / g.d; return { x: g.a[0] + (g.b[0] - g.a[0]) * u, z: g.a[1] + (g.b[1] - g.a[1]) * u, yaw: Math.atan2(-(g.b[1] - g.a[1]), g.b[0] - g.a[0]) }; } } }
  for (r = 0; r < rows; r++) for (var t = (r % 2) * L / 2 + r * 0.05 + L / 2; t <= total - L / 2 - r * 0.05 + 0.01; t += L) {
    var p = at(t); blob('sandT', V(p.x + (q() - 0.5) * 0.04, (y0 || 0) + r * 0.152, p.z + (q() - 0.5) * 0.04), 0.31, 0.105, 0.175, seed * 31 + n++, p.yaw + (q() - 0.5) * 0.14);
  }
}
function hedgehog(x, z, yaw) { for (var k = 0; k < 3; k++) obox('rustS', xf(x, 0.52, z, 0, yaw + k * 2.094, 0.615), 0, 0, 0, 1.7, 0.1, 0.1); shadow(x, z, 0, 0.8); }      /* three steel beams, crossed */
function razorWire(a, b, R, turns, key) {                     /* a coil of wire along the ground */
  var pts = [], n = turns * 14, d = b.clone().sub(a), ax = d.clone().normalize(), side = V(-ax.z, 0, ax.x), i;
  for (i = 0; i <= n; i++) { var u = i / n, ang = u * turns * 6.2832; pts.push(a.clone().addScaledVector(d, u).addScaledVector(side, Math.cos(ang) * R).add(V(0, Math.sin(ang) * R, 0))); }
  pipe(key || 'steelG', pts, 0.009, 4);
}
function rubble(x, z, r, seed, y) {                      /* a heap of broken wall: dust, bricks, slabs, bent bars */
  var q = rand(seed), k, n = Math.round(9 * r), keys = ['conc', 'brickR', 'conc', 'brickD', 'rubT']; y = y || 0;
  blob('rubT', V(x, y - 0.05, z), r, r * 0.3, r * 0.72, seed, q() * 3); blob('rubT', V(x + r * 0.5, y - 0.04, z + r * 0.3), r * 0.55, r * 0.2, r * 0.5, seed + 1, q() * 3);
  for (k = 0; k < n; k++) {
    var a = q() * 6.28, d = Math.sqrt(q()) * r * 1.25, s = 0.1 + q() * 0.3, h = Math.max(0, r * 0.42 * (1 - d * d / (r * r))) + 0.03;
    obox(keys[k % 5], xf(x + Math.cos(a) * d, y + h, z + Math.sin(a) * d * 0.75, q() * 1.2 - 0.6, q() * 6.28, q() * 1.2 - 0.6), 0, 0, 0, s * (1 + q()), s * (0.35 + q() * 0.5), s * (0.6 + q()));
  }
  for (k = 0; k < 3; k++) { var a2 = q() * 6.28, bx = x + Math.cos(a2) * r * 0.5, bz = z + Math.sin(a2) * r * 0.35, hh = r * 0.25; pipe('rustS', [V(bx, y + hh * 0.5, bz), V(bx + (q() - 0.5) * 0.3, y + hh + 0.5 + q() * 0.4, bz + (q() - 0.5) * 0.3), V(bx + (q() - 0.5) * 0.7, y + hh + 0.8 + q() * 0.5, bz + (q() - 0.5) * 0.7)], 0.012, 4); }
  obox('woodS', xf(x - r * 0.3, y + r * 0.22, z + 0.2, 0.2, q() * 3, 0.35), 0, 0, 0, 1.4 + q(), 0.035, 0.14);
}
function ammoCrate(x, y, z, yaw, open, plates) {
  var M = xf(x, y, z, 0, yaw, 0), k;
  obox('crateM', M, 0, 0.19, 0, 0.82, 0.38, 0.44); [-0.25, 0.25].forEach(function (lx) { obox('steelK', M, lx, 0.31, 0.225, 0.05, 0.07, 0.012); });
  [-0.33, 0.33].forEach(function (lx) { obox('woodS', M, lx, 0.19, 0.224, 0.07, 0.38, 0.014); obox('woodS', M, lx, 0.19, -0.224, 0.07, 0.38, 0.014); });      /* battens */
  [-1, 1].forEach(function (sd) { pipe('ropeT', [V(sd * 0.412, 0.26, -0.1).applyMatrix4(M), V(sd * 0.47, 0.17, 0).applyMatrix4(M), V(sd * 0.412, 0.26, 0.1).applyMatrix4(M)], 0.012, 5); });      /* rope handles */
  if (open) {
    obox('crateM', M.clone().multiply(xf(0, 0.38, -0.22, -1.15, 0, 0)), 0, 0.02, 0.22, 0.82, 0.04, 0.44); obox('dark', M, 0, 0.376, 0, 0.74, 0.012, 0.36);
    for (k = 0; k < 6; k++) obox('gunT', M, k * 0.1 - 0.25, 0.392, 0, 0.05, 0.03, 0.2);
  } else obox('crateM', M, 0, 0.4, 0, 0.84, 0.04, 0.46);
  plates.push([TEX.stencil, 0.42, 0.13, V(0, 0.2, 0.2215).applyMatrix4(M), V(0, 0, 1).transformDirection(M)]);
  shadow(x, z, y, 0.6);
}
function flames(group, x, y, z, s) {
  [[0xff5a10, 0.9, 1.5, 0.55, 0.8], [0xffa030, 0.6, 1.1, 0.45, 1.0], [0xffe6a0, 0.32, 0.55, 0.3, 0.8], [0xff7a1c, 1.9, 2.3, 0.7, 0.32]].forEach(function (f, k) {
    var sp = new T.Sprite(new T.SpriteMaterial({ map: glowTex(), color: f[0], blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: f[4] }));
    sp.position.set(x, y + f[3] * s, z); sp.scale.set(f[1] * s, f[2] * s, 1); sp.renderOrder = 3; group.add(sp); OPS.fires.push({ s: sp, w: f[1] * s, h: f[2] * s, ph: k * 1.7 + x });
  });
}
function smokeCol(group, x, y, z, o) {                   /* o: n puffs, h tall, s0 to s1 wide, col, op, speed, wx wz drift */
  for (var k = 0; k < o.n; k++) { var sp = new T.Sprite(new T.SpriteMaterial({ map: TEX.smoke, color: o.col, depthWrite: false, transparent: true, opacity: 0 })); group.add(sp); OPS.puffs.push({ s: sp, x: x, y: y, z: z, o: o, ph: k / o.n, r: k * 2.4 }); }
}
function tracerFire(group) {
  [[V(72, 7, 12), V(-0.12, 0.5, 0.86), 0xff8a50], [V(64, 6, 50), V(0.15, 0.55, -0.82), 0x9dffa8], [V(-14, 8, 62), V(0.78, 0.5, -0.2), 0xff8a50]].forEach(function (s, j) {
    var dir = s[1].clone().normalize(), mat = new T.MeshBasicMaterial({ color: s[2], blending: T.AdditiveBlending, transparent: true, depthWrite: false });
    for (var k = 0; k < 5; k++) { var b = new T.Mesh(new T.BoxGeometry(0.16, 0.16, 5), mat); b.quaternion.setFromUnitVectors(V(0, 0, 1), dir); group.add(b); OPS.tracers.push({ m: b, o: s[0], d: dir, ph: k * 0.11, j: j }); }
  });
}
function skyDome() {                                     /* the war's sky: haze glowing at the horizon, dark smoke overhead */
  var g = new T.SphereGeometry(70, 24, 14), p = g.attributes.position, c = [], i;
  for (i = 0; i < p.count; i++) { var a = Math.pow(Math.max(0, p.getY(i) / 70), 1.25); c.push(WAR.fogC[0] + (0.17 - WAR.fogC[0]) * a, WAR.fogC[1] + (0.15 - WAR.fogC[1]) * a, WAR.fogC[2] + (0.16 - WAR.fogC[2]) * a); }
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
  var m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, depthWrite: false, depthTest: false, fog: false })); m.renderOrder = -10; m.frustumCulled = false;
  return m;
}

/* ---------------- the two dressings ---------------- */
function raidDress(group, plates) {
  var R = 6;
  [[33.3, 22.6, 0.4], [35.0, 22.9, 2.1], [34.2, 21.0, 4.0]].forEach(function (c) {                 /* glow sticks marking where the rope comes down */
    rod('chemG', V(c[0], R + 0.016, c[1]), V(c[0] + Math.cos(c[2]) * 0.14, R + 0.016, c[1] + Math.sin(c[2]) * 0.14), 0.011, 6);
    var sp = new T.Sprite(new T.SpriteMaterial({ map: glowTex(), color: 0x66ff88, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.55 })); sp.position.set(c[0], R + 0.06, c[1]); sp.scale.set(0.7, 0.4, 1); sp.renderOrder = 3; group.add(sp);
  });
  blob('gearO', V(33.1, R, 21.6), 0.3, 0.2, 0.22, 961, 0.5); blob('gearO', V(36.3, R, 22.6), 0.26, 0.18, 0.2, 963, 2.0);      /* packs dropped on the roof */
  shadow(35.4, 22.3, R, 0.55); shadow(32.75, 19.6, R, 0.55); shadow(21.5, 28.3, 0, 0.55); shadow(22.6, 30.6, 0, 0.55);
}
function warDress(group, plates) {
  sandbags([[21.9, 25.9], [21.4, 27.4], [21.2, 29.2], [21.5, 30.9]], 4, 3); sandbags([[21.5, 30.9], [22.4, 32.0]], 2, 9);      /* a wall of sandbags across the street */
  sandbags([[33.6, 23.5], [36.6, 23.5]], 2, 17, 6);                                                                            /* and a few up on the roof */
  hedgehog(24.4, 27.0, 0.3); hedgehog(25.0, 30.9, 1.4); hedgehog(24.2, 33.0, 2.2); hedgehog(23.6, 24.9, 0.9);
  razorWire(V(23.4, 0.35, 25.2), V(25.2, 0.35, 28.9), 0.34, 9); razorWire(V(25.4, 0.35, 29.4), V(24.3, 0.35, 33.2), 0.34, 9);
  rubble(23.2, 33.3, 1.5, 3); rubble(29.6, 33.4, 1.8, 5); rubble(26.2, 24.7, 1.3, 7); rubble(27.8, 29.3, 2.3, 11); rubble(36.5, 27.8, 1.6, 13); rubble(9.5, 31.6, 1.7, 15); rubble(12.5, 25.0, 1.4, 19); rubble(34.0, 33.2, 1.2, 21);
  decal('blob', V(27.8, 0.02, 29.3), 8, 6.5, 0.4); decal('blob', V(27.8, 0.021, 29.3), 5, 4, 1.2); decal('blob', V(30.8, 0.02, 32.3), 3.6, 3.6, 0); decal('blob', V(9.5, 0.02, 31.5), 4, 3.4, 0);      /* scorched ground */
  tireStack(30.6, 32.5, 2); tire(31.3, 0, 31.9, 0.4); tire(30.0, 0, 31.8, 1.3);
  ammoCrate(20.1, 0, 29.0, 1.75, true, plates); ammoCrate(19.95, 0, 28.05, 1.5, false, plates); ammoCrate(19.95, 0.44, 28.05, 1.62, false, plates);
  blob('gearO', V(19.7, 0, 30.0), 0.42, 0.24, 0.26, 983, 1.1);
  decal('poolF', V(27.9, 0.012, 29.0), 7.5, 7.5, 0); decal('poolF', V(30.7, 0.012, 32.4), 4.6, 4.6, 0); decal('poolF', V(9.5, 0.012, 31.4), 4.6, 4.6, 0);
  rod('chemG', V(39.05, 6.03, 23.05), V(39.25, 6.03, 23.2), 0.02, 6);                                                          /* the flare that calls the helicopter in */
  shadow(20.4, 27.6, 0, 0.55); shadow(20.6, 30.4, 0, 0.55); shadow(35.4, 22.3, 6, 0.55);
  /* fire and smoke */
  flames(group, 27.7, 1.0, 28.7, 2.0); flames(group, 28.9, 0.5, 29.8, 1.0); flames(group, 30.7, 0.45, 32.4, 1.0); flames(group, 9.5, 0.4, 31.5, 0.9);
  smokeCol(group, 27.7, 2.0, 28.7, { n: 10, h: 26, s0: 2.2, s1: 12, col: 0x16130f, op: 0.85, speed: 0.045, wx: 0.1, wz: 0.42 });
  smokeCol(group, 30.7, 1.0, 32.4, { n: 7, h: 18, s0: 1.4, s1: 8, col: 0x0d0c0b, op: 0.8, speed: 0.055, wx: 0.16, wz: 0.36 });
  smokeCol(group, 9.5, 0.9, 31.5, { n: 6, h: 16, s0: 1.4, s1: 7, col: 0x1a1612, op: 0.7, speed: 0.05, wx: 0.1, wz: 0.4 });
  smokeCol(group, 39.15, 6.1, 23.1, { n: 9, h: 11, s0: 0.7, s1: 5.5, col: 0x4fc45a, op: 0.6, speed: 0.07, wx: -0.12, wz: 0.3 });      /* green: the way out */
  [[60, 2, 14, 30, 16], [14, 4, 66, 34, 18], [-30, 4, 50, 30, 16], [58, 2, -18, 28, 15]].forEach(function (f) { smokeCol(group, f[0], f[1], f[2], { n: 8, h: f[3], s0: 5, s1: f[4], col: 0x2b221c, op: 0.62, speed: 0.022, wx: 0.12, wz: 0.38 }); });      /* fires across the city */
  var fl = new T.Sprite(new T.SpriteMaterial({ map: glowTex(), color: 0x7dff8a, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.9 })); fl.position.set(39.15, 6.2, 23.1); fl.scale.set(1.1, 1.1, 1); fl.renderOrder = 3; group.add(fl);
  tracerFire(group);
  var sun = new T.Sprite(new T.SpriteMaterial({ map: glowTex(), color: 0xffa560, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.9 })); sun.scale.set(46, 46, 1); group.add(sun); OPS.sun = sun;
}

/* ---------------- the two moods: what the lamps, the sky and the air do in each ---------------- */
function opsSnapshot(world) {
  [NEAR_LIGHTS, FAR_LIGHTS, S1_LIGHTS, S2_LIGHTS, ROOF_LIGHTS].forEach(function (set) {
    var u = set.uni;
    OPS.sets.push({ set: set, sky: u.uAmbS.value.clone(), gnd: u.uAmbG.value.clone(), fogC: u.uFogC.value.clone(), fogD: u.uFogD.value,
      lamps: set.lamps.map(function (L, i) { return { base: L.base.clone(), pos: L.pos.clone(), K: u.uLK.value[i].clone(), bulb: L.bulb && L.bulb.material && L.bulb.material.color ? L.bulb.material.color.clone() : null }; }),
      war: [{ i: 0, pos: WAR.sunPos, col: WAR.sunCol, reach: 600 }] });                 /* in the war every set's first lamp becomes the low sun behind the smoke */
  });
  FAR_LIGHTS.lamps[6].keep = true; S2_LIGHTS.lamps[8].keep = true;                    /* the two barrel fires burn on either way */
  OPS.sets[3].war.push({ i: 1, pos: V(27.7, 1.8, 28.7), col: [3.4, 1.6, 0.5], reach: 8 }, { i: 2, pos: V(30.7, 1.0, 32.4), col: [1.8, 0.8, 0.25], reach: 4.5 });
  OPS.sets[2].war.push({ i: 1, pos: V(9.5, 1.0, 31.5), col: [1.8, 0.8, 0.25], reach: 4.5 });
  var keepAt = [FAR_LIGHTS.lamps[6].pos, S2_LIGHTS.lamps[8].pos];
  world.traverse(function (o) {                           /* everything electric: it goes dark when the power is out */
    var m = o.material; if (!m || Array.isArray(m)) return;
    var near = keepAt.some(function (p) { return Math.hypot(o.position.x - p.x, o.position.z - p.z) < 2.2; });
    if (o.userData.key === 'poolO' || (m.blending === T.AdditiveBlending && o.userData.key !== 'poolF' && !near) || (m.map && m.map === TEX.far)) OPS.electric.push(o);
  });
  ROOM_MATS.forEach(function (m) { if (m.uniforms.uGlow.value > 0) OPS.glows.push({ u: m.uniforms.uGlow, v: m.uniforms.uGlow.value }); });
  OPS.fogW = new T.Color(WAR.fogC[0], WAR.fogC[1], WAR.fogC[2]);
}
function ambient() {                                     /* the room light: dusk in the war; at night, lifted when the goggles are on */
  var war = OPS.mode === 'war', k = OPS.nv ? 2.4 : 1;
  OPS.sets.forEach(function (S) {
    var u = S.set.uni;
    if (war) { u.uAmbS.value.setRGB(WAR.sky[0], WAR.sky[1], WAR.sky[2]); u.uAmbG.value.setRGB(WAR.gnd[0], WAR.gnd[1], WAR.gnd[2]); }
    else { u.uAmbS.value.copy(S.sky).multiplyScalar(k); u.uAmbG.value.copy(S.gnd).multiplyScalar(k); }
  });
  OPS.envs.forEach(function (e) { e.s.value.copy(e.s0).multiplyScalar(k); e.g.value.copy(e.g0).multiplyScalar(k); });
}
function setMode(mode) {
  OPS.mode = mode; var war = mode === 'war';
  if (war) OPS.nv = false;
  OPS.sets.forEach(function (S) {
    var u = S.set.uni;
    S.set.lamps.forEach(function (L, i) {
      var z = S.lamps[i], k = war && !L.keep ? 0 : 1;
      L.base.copy(z.base).multiplyScalar(k); L.colour.copy(L.base); L.pos.copy(z.pos); u.uLK.value[i].copy(z.K);
      if (L.halo) L.halo.visible = k > 0;
      if (L.bulb && z.bulb) { L.bulb.material.color.copy(z.bulb).multiplyScalar(k ? 1 : 0.08); if (L.bulbBase) L.bulbBase.copy(L.bulb.material.color); }
    });
    if (war) S.war.forEach(function (w) { var L = S.set.lamps[w.i]; L.pos.copy(w.pos); L.base.setRGB(w.col[0], w.col[1], w.col[2]); L.colour.copy(L.base); u.uLK.value[w.i].set(-1.0, -1.01, w.reach); });
    u.uFogC.value.copy(war ? OPS.fogW : S.fogC); u.uFogD.value = war ? WAR.fogD : S.fogD;
  });
  OPS.electric.forEach(function (o) { o.visible = !war; });
  OPS.glows.forEach(function (g) { g.u.value = g.v * (war ? 0.1 : 1); });
  renderer.setClearColor(war ? OPS.fogW : new T.Color(SCENE.sky), 1);
  OPS.groups.raid.visible = !war; OPS.groups.war.visible = war; OPS.dome.visible = war;
  if (OPS.rotorMat) OPS.rotorMat.color.setHex(war ? 0x111315 : 0x2c323c);
  OPS.raidF.forEach(function (f) { f.root.visible = !war; }); OPS.warF.forEach(function (f) { f.root.visible = war; });
  if (VM.me.raid) { VM.me.raid.root.visible = !war; VM.me.war.root.visible = war; }
  setNV(OPS.nv);
}
function setNV(on) {                                      /* night-vision goggles: green, grainy at the edges, and they show the lasers nobody else can see */
  OPS.nv = !!on && OPS.mode === 'raid';
  $('view').style.filter = OPS.nv ? 'grayscale(1) brightness(1.55) contrast(1.2) sepia(1) hue-rotate(72deg) saturate(3.2)' : '';
  if (OPS.nvo) OPS.nvo.hidden = !OPS.nv;
  if (OPS.lasers) OPS.lasers.visible = OPS.nv;
  if (VM.laser) VM.laser.visible = OPS.nv;
  ambient(); opsSync();
}
function opsSync() {
  Array.prototype.forEach.call(document.querySelectorAll('#g-mode [data-mode]'), function (b) { b.setAttribute('aria-checked', String(b.dataset.mode === OPS.mode)); });
  var nv = $('nv'); if (nv) { nv.setAttribute('aria-checked', String(OPS.nv)); nv.style.display = OPS.mode === 'raid' ? '' : 'none'; }
  SCENE.sub = OPS.mode === 'raid' ? (OPS.nv ? 'Night raid · goggles on' : 'Night raid') : 'War zone';
  var el = document.querySelector('.sub'); if (el) el.textContent = SCENE.sub;
}
function opsUI() {
  var nav = document.querySelector('nav.picks'), row = document.createElement('div');
  row.className = 'row'; row.id = 'g-mode'; row.setAttribute('role', 'group'); row.setAttribute('aria-label', 'Which look test');
  row.innerHTML = '<span>Test</span><button class="opt" role="radio" aria-checked="true" data-mode="raid">Night raid</button><button class="opt" role="radio" aria-checked="false" data-mode="war">War zone</button><button class="opt" role="switch" aria-checked="false" id="nv">Goggles</button>';
  if (nav) nav.insertBefore(row, nav.firstChild);
  row.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if (b.id === 'nv') setNV(!OPS.nv); else setMode(b.dataset.mode); });
  var o = document.createElement('div'); o.id = 'nvo'; o.hidden = true; o.setAttribute('aria-hidden', 'true');
  o.style.cssText = 'position:absolute;left:0;top:0;right:0;bottom:0;pointer-events:none;background:radial-gradient(ellipse 80% 60% at 50% 48%,rgba(0,0,0,0) 56%,rgba(0,0,0,.55) 80%,rgba(0,0,0,.96) 100%)';
  var cvs = $('view'); cvs.parentNode.insertBefore(o, cvs.nextSibling); OPS.nvo = o;
}

/* ---------------- your own arms and rifle ---------------- */
var oS = V(0, 0, 0), oD = V(0, 0, 0), oE = V(0, 0, 0), oP = V(0, 0, 0), oA = V(0, 0, 0), oT = V(0, 0, 0), oX = V(0, 0, 0), oY = V(0, 0, 0), oZ = V(0, 0, 0), oTgt = V(0, 0, 0), oPole = V(0, 0, 0), oFace = V(0, 0, 0);
var FIST = 0.79;                                          /* elbow to knuckles on the gorilla's forearm, which ends in its fist */
function opsAim(mesh, from, axis, facing, st) {
  oY.copy(axis).negate(); oZ.copy(facing).addScaledVector(axis, -facing.dot(axis));
  if (oZ.lengthSq() < 0.04) { oZ.set(0, 1, 0).addScaledVector(axis, -axis.y); if (oZ.lengthSq() < 0.04) oZ.set(0, 0, 1).addScaledVector(axis, -axis.z); }
  oZ.normalize(); oX.crossVectors(oY, oZ); oY.multiplyScalar(st);
  mesh.matrix.makeBasis(oX, oY, oZ).setPosition(from); mesh.matrixWorldNeedsUpdate = true;
}
function opsReach(f, a, target, pole, face, past) {      /* shoulder to elbow to fist; past: how far through the target the knuckles go, so the fist sits round it */
  var M = f.M, s = a.side;
  oS.set(s * M.shoulder[0], M.shoulder[1], M.shoulder[2]); oD.subVectors(target, oS);
  var want = oD.length() + past, full = M.L1 + FIST, st = Math.min(1.5, Math.max(1, want / (full - 0.01))), L1 = M.L1 * st, L2 = FIST * st;
  var dist = Math.min(Math.max(want, Math.abs(L1 - L2) + 0.01), L1 + L2 - 0.004);
  oD.normalize();
  var along = (L1 * L1 - L2 * L2 + dist * dist) / (2 * dist), outw = Math.sqrt(Math.max(L1 * L1 - along * along, 0));
  oP.copy(pole).addScaledVector(oD, -pole.dot(oD)).normalize();
  oE.copy(oS).addScaledVector(oD, along).addScaledVector(oP, outw);
  oA.subVectors(oE, oS).normalize(); opsAim(a.upper, oS, oA, face, st);
  oT.copy(oS).addScaledVector(oD, dist); oA.subVectors(oT, oE).normalize(); opsAim(a.fore, oE, oA, face, st);
}
function poseView() {
  var me = VM.me[OPS.mode]; if (!me || !VM.gun) return;
  var yaw = view.yaw, c = Math.cos(yaw), s = Math.sin(yaw), e = VM.eye, sway = reduceMotion ? 0 : Math.sin(OPS.t * 1.3);
  me.root.rotation.set(0, yaw, 0);
  me.root.position.set(camera.position.x - (e.x * c + e.z * s), camera.position.y - e.y, camera.position.z - (-e.x * s + e.z * c));
  me.root.updateMatrixWorld(true); VM.minv.copy(me.root.matrixWorld).invert();
  VM.gun.position.set(GUN.pos.x, GUN.pos.y + sway * 0.004, GUN.pos.z).applyMatrix4(camera.matrixWorld);
  VM.gun.quaternion.copy(camera.quaternion).multiply(GUN.rot); VM.gun.updateMatrixWorld(true);
  me.arms.forEach(function (a) {
    var right = a.side < 0;
    oTgt.copy(right ? GUN.gripR : GUN.gripL).applyMatrix4(VM.gun.matrixWorld).applyMatrix4(VM.minv);
    oPole.set(a.side * 0.35, -1, -0.25);
    if (right) oFace.set(-1, 0.25, 0.1); else oFace.set(0.55, -0.82, 0.1);
    opsReach(me, a, oTgt, oPole, oFace, 0.08);
  });
}

/* ---------------- putting it together ---------------- */
function opsBuild(world) {
  opsSnapshot(world);
  useLights(S2_LIGHTS); var M = OPS.M = streetMats();
  OPS.gun = capture(M, buildGun);
  var groups = OPS.groups = { raid: new T.Group(), war: new T.Group() }; world.add(groups.raid); world.add(groups.war);
  function dress(group, fn) { var plates = []; useLights(S2_LIGHTS); fn(group, plates); plates.forEach(function (p) { stick(group, p[0], p[1], p[2], p[3], p[4], p[5], p[6]); }); finalize(group, streetMats); }
  dress(groups.raid, raidDress); dress(groups.war, warDress);
  var hy = 12.0, bar = hy + 0.6 * 1.3;
  OPS.helo = heloGroup(M, false, (bar - 6.03) / 1.3, (bar - 0.03) / 1.3); OPS.helo.position.set(33.6, hy, 24.7); OPS.helo.rotation.y = -Math.PI / 2; world.add(OPS.helo);
  var wreck = heloGroup(M, true); wreck.position.set(27.6, 0.8, 28.7); wreck.rotation.set(-0.2, -1.9, 1.2); groups.war.add(wreck);
  OPS.dome = skyDome(); OPS.dome.visible = false; scene.add(OPS.dome);
  var specs = OPS.specs;
  function add(mode, tag, pos, at, pose, nv, gun) { specs.push({ pos: pos, yaw: facing(pos, at), pose: pose, set: S2_LIGHTS, look: mode === 'war' ? WAR_LOOK : STREET_LOOK, tag: tag, mode: mode, gear: { nv: nv, gun: gun } }); }
  add('raid', 'r1', V(35.6, 6.66 - 0.26, 23.95), V(29, 0, 33), 'perch', 'down', 'back');            /* on the roof's edge, watching the street */
  add('raid', 'r2', V(35.4, 6, 22.3), V(27, 6, 31), 'box', 'down', 'hands');                        /* rifle up, covering the building across the way */
  add('raid', 'r3', V(32.75, 6, 19.6), V(20, 6, 19.6), 'stand', 'down', 'back');                    /* at the other wall, over the yard */
  add('raid', 'r4', V(33.9, hy - 0.74 * 1.3 + 0.03 - 0.26, 23.35), V(33.9, 0, 12), 'perch', 'down', 'back');      /* still on the bench, next down the rope */
  add('raid', 'r5', V(22.6, 0, 30.6), V(40, 0, 29.5), 'stand', 'down', 'back'); add('raid', 'r6', V(21.5, 0, 28.3), V(40, 0, 28), 'box', 'down', 'hands');      /* the two on the ground */
  add('war', 'w1', V(35.6, 6.66 - 0.26, 23.95), V(26, 0, 30), 'perch', 'up', 'back'); add('war', 'w2', V(35.4, 6, 22.3), V(27, 6, 31), 'box', 'up', 'hands');
  add('war', 'w3', V(20.4, 0, 27.6), V(31, 0, 28.6), 'box', 'up', 'hands'); add('war', 'w4', V(20.6, 0, 30.4), V(31, 0, 30), 'stand', 'up', 'back');           /* behind the sandbags */
  return specs;
}
function opsInit() {
  var M = OPS.M, F = DATA.faces['new'];
  OPS.specs.forEach(function (s) {
    var f = TAGGED[s.tag]; if (!f) return;
    f.head.rotation.x = s.pose === 'perch' ? 0.22 : 0;
    gearUp(f, s.gear, M); (s.mode === 'war' ? OPS.warF : OPS.raidF).push(f);
    if (s.mode === 'raid') { var un = f.torso.material.uniforms; OPS.envs.push({ s: un.uAmbS, s0: un.uAmbS.value.clone(), g: un.uAmbG, g0: un.uAmbG.value.clone() }); }
  });
  if (TAGGED.r4) OPS.helo.attach(TAGGED.r4.root);
  VM.eye.set(0, DATA.meta.head[1] + F.eye[1] + 0.22, DATA.meta.head[2] + F.eye[2] + 0.12);      /* your own shoulders sit low and back, so your arms come up from under the picture, not across it */
  VM.me.raid = makeFighter(V(0, 0, 0), 0, 'stand', 0, STREET_LOOK); VM.me.war = makeFighter(V(0, 0, 0), 0, 'stand', 0, WAR_LOOK);
  [VM.me.raid, VM.me.war].forEach(function (f) { f.head.visible = false; scene.add(f.root); });
  var mu = VM.me.raid.torso.material.uniforms; OPS.envs.push({ s: mu.uAmbS, s0: mu.uAmbS.value.clone(), g: mu.uAmbG, g0: mu.uAmbG.value.clone() });
  VM.gun = OPS.gun.clone(); VM.gun.scale.setScalar(GUN.s); scene.add(VM.gun);
  /* lasers only the goggles can see */
  var bg = new T.CylinderGeometry(0.011, 0.011, 1, 5, 1, true), bm = new T.MeshBasicMaterial({ color: 0xc8ffd6, blending: T.AdditiveBlending, transparent: true, opacity: 0.75, depthWrite: false });
  function beam(a, b) { var d = b.clone().sub(a), len = d.length(), m = new T.Mesh(bg, bm); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); m.scale.set(1, len, 1); return m; }
  OPS.lasers = new T.Group(); OPS.lasers.visible = false; OPS.groups.raid.add(OPS.lasers);
  [[V(35.5, 7.25, 24.3), V(27, 8.6, 34)], [V(35.1, 7.0, 22.8), V(22.5, 6.4, 34)], [V(21.9, 1.0, 28.4), V(37.5, 3.4, 34)], [V(33.9, 11.5, 23.2), V(30.5, 4.5, 34)]].forEach(function (l) { OPS.lasers.add(beam(l[0], l[1])); });
  VM.laser = new T.Mesh(bg, bm); VM.laser.rotation.x = Math.PI / 2; VM.laser.scale.set(0.8, 46, 0.8); VM.laser.position.set(-0.014, 0.13, 0.56 + 23); VM.laser.visible = false; VM.gun.add(VM.laser);
  opsUI(); setMode('raid');
}
function opsFrame(dt) {
  if (!OPS.ready) { OPS.ready = true; try { opsInit(); } catch (e) { problem('look test start', e); } }
  var t = (OPS.t += dt), war = OPS.mode === 'war';
  OPS.spin.forEach(function (s) { s.m.rotation.z += s.w * dt; });
  if (OPS.helo && !reduceMotion) { OPS.helo.position.y = 12.0 + Math.sin(t * 0.9) * 0.05; OPS.helo.rotation.z = Math.sin(t * 0.63) * 0.012; }
  if (war) {
    OPS.fires.forEach(function (f) { f.s.scale.set(f.w * (0.9 + 0.14 * Math.sin(t * 11 + f.ph)), f.h * (0.86 + 0.2 * Math.sin(t * 7.3 + f.ph * 2) + 0.09 * Math.sin(t * 17 + f.ph)), 1); });
    OPS.puffs.forEach(function (p) {
      var o = p.o, u = (p.ph + t * o.speed) % 1, h = u * o.h, size = o.s0 + (o.s1 - o.s0) * u;
      p.s.position.set(p.x + o.wx * u * u * o.h, p.y + h, p.z + o.wz * u * u * o.h); p.s.scale.set(size, size, 1);
      p.s.material.opacity = o.op * Math.min(1, u * 5) * Math.pow(1 - u, 0.8); p.s.material.rotation = p.r + t * 0.1;
    });
    OPS.tracers.forEach(function (r) {
      var on = r.j === 0 || Math.sin(t * 0.8 + r.j * 2.1) > -0.25, u = (t * 1.5 + r.ph + r.j * 0.3) % 1;
      r.m.visible = on; r.m.position.copy(r.o).addScaledVector(r.d, u * 78); r.m.position.y -= u * u * 9;
    });
    if (OPS.sun) OPS.sun.position.copy(camera.position).addScaledVector(oD.copy(WAR.sunPos).normalize(), 62);
    OPS.dome.position.copy(camera.position);
  }
  var blink = OPS.nv && (t * 1.6) % 1 < 0.16; OPS.strobes.forEach(function (s) { s.visible = blink; });
  poseView();
}
var SCENE = {
  what: 'look test', sub: 'Night raid', first: 'roof', sky: 0x0b0f19,
  spots: {
    roof: { pos: V(38.3, 7.36, 20.3), at: V(27.0, 9.6, 31.0) },                 /* on the low roof, the helicopter just overhead */
    street: { pos: V(16.5, 1.36, 29.8), at: V(31.0, 2.1, 27.6) }                /* down in the street, looking along it */
  },
  build: function (world, step) {
    step('alley textures', buildStreetTextures); step('look test textures', opsTextures);
    streetFighters = function () { return []; };            /* the lobby's gorillas stay home */
    buildStreet(world, step);
    this.flicker = [FAR_LIGHTS.lamps[6], NEAR_LIGHTS.lamps[8]];
    var list = [];
    step('look test', function () { list = opsBuild(world); });
    useLights(ARENA_LIGHTS);
    return list;
  },
  frame: function (dt) { opsFrame(dt || 0.016); renderWet(); }
};
if (window.__manual) window.__ops = { setMode: setMode, setNV: setNV, OPS: OPS, GUN: GUN };
