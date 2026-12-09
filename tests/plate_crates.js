// node plate_crates.js <site dir> <out dir>
// Crates on the base plate: they start shut in the headset, a lid lifts by its front edge and stays up, a loaded gun and its spare lie inside,
// the spare goes into a chest slot and back out, into the gun; the restock button shuts and refills every crate.
// Opens the base plate (site/plate/index.html, with site/models/ape.glb) in an emulated Quest 2, goes into VR and poses the controllers:
// free hands, fists, reach, hands on the ground, looking down, picking up a gun, a second hand on it, firing. First-person shots plus outside views.
const path = require('path'), fs = require('fs'); const { chromium } = require('playwright');
const [,, siteDir, outDir, only] = process.argv, NM = '/home/claude/silverback/node_modules';
const IWER = fs.readFileSync('/home/claude/xrtest/node_modules/iwer/build/iwer.min.js', 'utf8');
(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
  const page = await (await browser.newContext({ viewport: { width: 1100, height: 620 }, ignoreHTTPSErrors: true })).newPage(), log = [], errors = [];
  page.on('pageerror', e => errors.push('PAGEERROR ' + e.message + ' ' + (e.stack || '').split('\n').slice(0, 3).join(' | ')));
  page.on('console', m => { if (m.type() === 'error' && !/GPU stall|GL Driver|Failed to load resource/.test(m.text())) errors.push('console: ' + m.text().slice(0, 300)); });
  await page.addInitScript({ content: IWER + '\n;(function(){ window.__xrtest = true; var d = new IWER.XRDevice(IWER.metaQuest2); d.installRuntime({ forceInstall: true }); d.position.set(0, 1.6, 0); window.__dev = d; })();' });
  await page.route('**/cdnjs.cloudflare.com/**', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(NM + '/three/build/three.min.js') }));
  await page.route('**/fonts.googleapis.com/**', r => r.fulfill({ contentType: 'text/css', body: '' })); await page.route('**/fonts.gstatic.com/**', r => r.abort());
  await page.route('https://sb.local/plate/**', r => r.fulfill({ contentType: 'text/html', body: fs.readFileSync(path.join(siteDir, 'plate', 'index.html')) }));
  await page.route('https://sb.local/models/ape.glb', r => r.fulfill({ contentType: 'model/gltf-binary', body: fs.readFileSync(path.join(siteDir, 'models', 'ape.glb')) }));
  await page.goto('https://sb.local/plate/index.html');
  await page.waitForSelector('.xr:not([hidden])', { timeout: 150000 });
  await page.waitForFunction(() => window.__pg && window.__pg.guns.length === 15 && window.__ape && (window.__ape.ready || window.__ape.failed), null, { timeout: 90000 });
  log.push('ape: ' + JSON.stringify(await page.evaluate(() => ({ ready: window.__ape.ready, failed: window.__ape.failed, L1: +window.__ape.L1.toFixed(3), L2: +window.__ape.L2.toFixed(3), eye: window.__ape.eye.toArray().map(v => +v.toFixed(3)), index: window.__ape.index }))));
  await page.click('.xr');
  try { await page.waitForFunction(() => window.__xrg && window.__xrg.on && window.__xrg.aligned && window.__xrg.frames > 3, null, { timeout: 60000 }); }
  catch (e) { console.log('never got into VR'); console.log('errors: ' + errors.slice(0, 8).join('\n')); await browser.close(); return; }
  const frames = async (n) => { const f0 = await page.evaluate(() => window.__xrg.frames); await page.waitForFunction((t) => window.__xrg.frames >= t, f0 + n, { timeout: 180000 }); };
  const btn = (side, name, v) => page.evaluate(([side, name, v]) => window.__dev.controllers[side].updateButtonValue(name, v), [side, name, v]);
  // calibrate: where the grip ends up for a controller at the origin, unturned
  await page.evaluate(() => { ['left', 'right'].forEach(s => { const c = window.__dev.controllers[s]; c.position.set(s === 'left' ? -0.2 : 0.2, 1.35, -0.3); c.quaternion.set(0, 0, 0, 1); }); });
  await frames(3);
  await page.evaluate(() => {
    const X = window.__xrg, T = THREE; window.__off = {};
    [['left', 0], ['right', 1]].forEach(([s, i]) => { const h = X.hands[i]; window.__off[s] = { p: h.local.clone().sub(new T.Vector3(s === 'left' ? -0.2 : 0.2, 1.35, -0.3)), q: h.q.clone() }; });
    /* put a controller so that its GRIP sits at p (room metres, relative to the head: right, up, forward) with the arm running along arm and the thumb end of the grip along thumb */
    window.__grip = (s, p, arm, thumb) => {
      const d = window.__dev, o = window.__off[s], T = THREE;
      const P = new T.Vector3(d.position.x + p[0], d.position.y + p[1], d.position.z - p[2]);
      const Y = new T.Vector3(arm[0], arm[1], -arm[2]).normalize(), Zr = new T.Vector3(-thumb[0], -thumb[1], thumb[2]);
      Zr.addScaledVector(Y, -Zr.dot(Y)).normalize(); const Xv = new T.Vector3().crossVectors(Y, Zr);
      const qg = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(Xv, Y, Zr));
      const qr = qg.clone().multiply(o.q.clone().invert());
      const c = d.controllers[s]; c.quaternion.copy(qr); c.position.copy(P.clone().sub(o.p.clone().applyQuaternion(qr)));
    };
    window.__aim = (s, p, yaw, pitch) => {
      const d = window.__dev, o = window.__off[s], T = THREE, q = new T.Quaternion().setFromEuler(new T.Euler(pitch || 0, yaw || 0, 0, 'YXZ'));
      const P = new T.Vector3(d.position.x + p[0], d.position.y + p[1], d.position.z - p[2]), c = d.controllers[s];
      c.quaternion.copy(q); c.position.copy(P.clone().sub(o.p.clone().applyQuaternion(q)));
    };
    /* an outside view of yourself: a camera in front of the head looking back at the body (world metres are 1.3 x what you feel) */
    window.__outside = (fwd, side, up, look) => {
      const X = window.__xrg, R = window.__ext.renderer, S = window.__ext.scene, T = THREE, k = X.k;
      const H = new T.Vector3().fromArray(window.__xr.state().head);
      const q = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), X.yaw).multiply(X.headQ);
      const f = new T.Vector3(0, 0, -1).applyQuaternion(q); f.y = 0; f.normalize(); const r = new T.Vector3().crossVectors(f, new T.Vector3(0, 1, 0));
      const cam = new T.PerspectiveCamera(42, 1100 / 620, 0.02, 60);
      cam.position.copy(H).addScaledVector(f, fwd * k).addScaledVector(r, side * k).add(new T.Vector3(0, up * k, 0));
      cam.lookAt(H.clone().addScaledVector(f, (look || 0.15) * k).add(new T.Vector3(0, -0.22 * k, 0)));
      const sz = new T.Vector2(); R.getSize(sz); R.xr.enabled = false; R.setRenderTarget(null); R.setViewport(0, 0, sz.x, sz.y); cam.aspect = sz.x / sz.y; cam.updateProjectionMatrix();
      const hb = window.__ape && window.__ape.B.Head_Bone_03; if (hb) { hb.scale.setScalar(1); window.__ape.root.updateMatrixWorld(true); }      /* outside views show the head that other players see */
      R.render(S, cam); const url = R.domElement.toDataURL('image/png'); R.xr.enabled = true; if (hb) hb.scale.setScalar(0.0001); return url;
    };
  });
  const settle = async () => { await frames(2); await page.evaluate(() => { window.__xrg.aligned = false; }); await frames(4); };
  const shot = async (name) => { await frames(3); await page.screenshot({ path: path.join(outDir, name + '.png') }); };
  const outside = async (name, fwd, side, up, look) => { await frames(2); const url = await page.evaluate(([a, b, c, d]) => window.__outside(a, b, c, d), [fwd, side, up, look]); fs.writeFileSync(path.join(outDir, name + '.png'), Buffer.from(url.split(',')[1], 'base64')); };
  const grip = (s, p, arm, thumb) => page.evaluate(([s, p, a, t]) => window.__grip(s, p, a, t), [s, p, arm, thumb]);
  const state = () => page.evaluate(() => { const X = window.__xrg, A = window.__ape; return { k: X.k, hands: X.hands.map(h => ({ tracked: h.tracked, coll: h.coll, last: h.last.toArray().map(v => +v.toFixed(2)) })), fore: ['Left_arm_end_06', 'Right_Arm_End_021'].map(n => +(A.B[n].position.length() / A.REST[n].p.length()).toFixed(2)) }; });

  const place = (side, w) => page.evaluate(([side, w]) => { const X = window.__xrg, c = Math.cos(X.yaw), s = Math.sin(X.yaw), dx = (w[0] - X.pos.x) / X.k, dz = (w[2] - X.pos.z) / X.k, d = window.__dev.controllers[side]; d.position.set(dx * c - dz * s, (w[1] - X.pos.y) / X.k, dx * s + dz * c); }, [side, w]);
  await page.evaluate(() => { window.__look = (pos, at, fov) => { const R = window.__ext.renderer, S = window.__ext.scene, T = THREE; const cam = new T.PerspectiveCamera(fov || 30, 1100 / 620, 0.01, 80); cam.position.fromArray(pos); cam.lookAt(new T.Vector3().fromArray(at)); const sz = new T.Vector2(); R.getSize(sz); cam.aspect = sz.x / sz.y; cam.updateProjectionMatrix(); R.xr.enabled = false; R.setRenderTarget(null); R.setViewport(0, 0, sz.x, sz.y); R.render(S, cam); const u = R.domElement.toDataURL('image/png'); R.xr.enabled = true; return u; }; });
  const look = async (name, pos, at, fov) => { await frames(2); const u = await page.evaluate(([a, b, c]) => window.__look(a, b, c), [pos, at, fov]); fs.writeFileSync(path.join(outDir, name + '.png'), Buffer.from(u.split(',')[1], 'base64')); };

  const home = (id) => page.evaluate((id) => { const g = window.__pg.guns.find(g => g.def.id === id); if (g.hand) return; g.obj.position.copy(g.home); g.obj.quaternion.copy(g.homeQ); g.vel.set(0, 0, 0); g.w.set(0, 0, 0); g.state = 'rest'; }, id);
  const take = async (id, side) => {
    side = side || 'right';
    await page.evaluate(() => { window.__dev.quaternion.set(0, 0, 0, 1); window.__dev.position.set(0, 1.6, -0.62); }); await page.evaluate((s) => window.__aim(s, [s === 'right' ? 0.13 : -0.13, -0.02, 0.3], 0, 0), side); await frames(5);
    const at = await page.evaluate((id) => { const s = window.__xr.state(), PG = window.__pg; let b = null, bd = 9; PG.guns.forEach(g => { if (g.state !== 'rest') return; const d = Math.hypot(g.obj.position.x - s.head[0], g.obj.position.y - s.head[1], g.obj.position.z - s.head[2]); if (d < bd) { bd = d; b = g; } });
      const w = PG.guns.find(g => g.def.id === id); if (b !== w && w.state === 'rest') { const t = b.obj.position.clone(), tq = b.obj.quaternion.clone(); b.obj.position.copy(w.obj.position); b.obj.quaternion.copy(w.obj.quaternion); w.obj.position.copy(t); w.obj.quaternion.copy(tq); } return w.obj.position.toArray(); }, id);
    await place(side, [at[0], at[1] + 0.35, at[2] + 0.3]); await frames(4); await place(side, [at[0], at[1] + 0.2, at[2]]); await frames(4); await btn(side, 'squeeze', 1); await frames(4);
    return page.evaluate((id) => window.__pg.guns.find(g => g.def.id === id).state, id);
  };
  const say = (t) => { log.push(t); console.log(t); };
  const nudge = (side, d) => page.evaluate(([side, d]) => { const X = window.__xrg, c = Math.cos(X.yaw), s = Math.sin(X.yaw), dx = d[0] / X.k, dz = d[2] / X.k, p = window.__dev.controllers[side].position; p.x += dx * c - dz * s; p.y += d[1] / X.k; p.z += dx * s + dz * c; }, [side, d]);
  await page.evaluate(() => {
    const T = THREE;
    window.__w = (g, p) => { g.obj.updateMatrixWorld(true); return p.clone().applyMatrix4(g.obj.matrixWorld); };
    window.__gun = (id) => window.__pg.guns.find(g => g.def.id === id);
    /* the world step that takes a point to a spot: what = 'mid' (the held gun's middle), 'hand', 'well' (the gun's magazine well, for the other hand) */
    window.__to = (side, what, id, spot) => { const X = window.__xrg, PG = window.__pg, h = X.hands[side === 'left' ? 0 : 1], A = PG.anchors; let p, t;
      if (what === 'mid') p = window.__w(window.__gun(id), window.__gun(id).mid); else p = h.cur.clone();
      if (spot === 'chest' || spot === 'hip' || spot === 'pouch') t = A[spot]; else if (spot === 'magoff') t = window.__w(window.__gun(id), window.__gun(id).magOff); else if (spot === 'well') t = window.__w(window.__gun(id), window.__gun(id).well); else if (spot === 'chestgun') t = window.__w(PG.chest, PG.chest.mid); else if (spot === 'hipgun') t = PG.hip.obj.position.clone(); else t = new T.Vector3().fromArray(spot);
      return [t.x - p.x, t.y - p.y, t.z - p.z]; };
    window.__tp = (x, z) => { const X = window.__xrg, h = window.__xr.state().head, dx = x - h[0], dz = z - h[2]; X.pos.x += dx; X.pos.z += dz; X.vel.set(0, 0, 0); X.hands.forEach(q => { [q.cur, q.last, q.prev].forEach(v => { v.x += dx; v.z += dz; }); }); };
  });
  const to = async (side, what, id, spot, n) => { let d = [0, 0, 0]; for (let i = 0; i < (n || 3); i++) { d = await page.evaluate(([a, b, c, e]) => window.__to(a, b, c, e), [side, what, id, spot]); await nudge(side, d); await frames(4); } d = await page.evaluate(([a, b, c, e]) => window.__to(a, b, c, e), [side, what, id, spot]); return +Math.hypot(d[0], d[1], d[2]).toFixed(3); };

  const takeHere = async (id) => { await page.evaluate(() => { window.__dev.quaternion.set(0, 0, 0, 1); window.__dev.position.set(0, 1.6, -0.62); window.__aim('right', [0.13, -0.05, 0.32], 0, 0); }); await frames(5);
    await page.evaluate((id) => { const g = window.__gun(id), h = window.__xrg.hands[1]; g.state = 'rest'; g.vel.set(0, 0, 0); g.w.set(0, 0, 0); g.obj.position.copy(h.cur); g.obj.quaternion.set(0, 0, 0, 1); }, id); await frames(2);
    await btn('right', 'squeeze', 1); await frames(4); return page.evaluate((id) => window.__gun(id).state, id); };
  const st = () => page.evaluate(() => { const PG = window.__pg, X = window.__xrg; return { chest: PG.chest ? PG.chest.def.id : null, hip: PG.hip ? PG.hip.def.id : null, mags: PG.mags.map(m => (m.hand ? 'hand:' : 'loose:') + m.kind + '/' + m.rounds), held: X.hands.map(h => h.pgGun ? h.pgGun.def.id : (h.pgMag ? 'mag:' + h.pgMag.kind : null)) }; });
  const gunSt = (id) => page.evaluate((id) => { const g = window.__gun(id); return { ammo: g.ammo, cap: g.def.cap, magIn: g.magIn, shown: g.magMeshes.filter(q => q.visible).length + '/' + g.magMeshes.length, label: g.ammoS.visible }; }, id);
  const said = () => page.evaluate(() => Object.keys(window.__pg.said));

  await page.waitForFunction(() => window.__cr && window.__cr.ready && window.__cr.vr && window.__cr.list.every(c => c.a === 0 && !c.rollAt), null, { timeout: 60000 });
  await frames(40);
  const contents = () => page.evaluate(() => window.__cr.list.map((c, i) => i + ' ' + c.size + (c.things.length ? ': ' + c.things.map(t => t.def ? 'GUN ' + t.def.id + ' ' + t.ammo + '/' + t.def.cap + (t.placed ? '' : ' (unplaced)') : t.item ? t.kind + (t.tier ? ' ' + t.tier : '') : 'mag ' + t.kind + '/' + t.rounds).join(', ') : ': empty')));
  say('crates: ' + JSON.stringify(await contents(), null, 0));
  await frames(10); say('rig: ' + await page.evaluate(() => { const L = window.__pg.rigL, A = window.__pg.anchors, ap = window.__ape; if (!L) return 'none ' + (ap && ap.ready) + ' ' + (ap && ap.root && ap.root.visible); return 'p ' + L.p.toArray().map(v => v.toFixed(3)) + ' span ' + L.span.toFixed(3) + ' eye ' + ap.eye.toArray().map(v => v.toFixed(3)) + ' | slots ' + A.slots.map(s => s.toArray().map(v => v.toFixed(2)).join(',')).join(' / ') + ' | head ' + window.__xr.state().head.map(v => v.toFixed(2)); }));
  // make sure the first big crate has a gun in it for the test (a real roll each time, until one does)
  for (let i = 0; i < 12; i++) { const ok = await page.evaluate(() => { const c = window.__cr.list[0]; return !!c.wantGun; }); if (ok) break; await page.evaluate(() => window.__crf.crRoll(window.__cr.list[0])); await frames(2); }
  await page.waitForFunction(() => { const c = window.__cr.list[0]; return c.things.some(t => t.def && t.placed); }, null, { timeout: 30000 });
  say('crate 0 for the test: ' + (await contents())[0]);
  await page.evaluate(() => {
    window.__face = (x, z, pitch) => { const X = window.__xrg, h = window.__xr.state().head, dx = x - h[0], dz = z - h[2], c = Math.cos(-X.yaw), s = Math.sin(-X.yaw), ex = dx * c + dz * s, ez = -dx * s + dz * c;
      const th = Math.atan2(-ex, -ez), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch || 0, th, 0, 'YXZ')); window.__dev.quaternion.set(q.x, q.y, q.z, q.w); };
    window.__pitch = (p) => { const d = window.__dev.quaternion, e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion(d.x, d.y, d.z, d.w), 'YXZ'), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(p, e.y, 0, 'YXZ')); d.set(q.x, q.y, q.z, q.w); };
    window.__crPt = (i, u, y, v) => window.__crf.crW(window.__cr.list[i], u, y, v).toArray();
  });
  const C0 = await page.evaluate(() => { const c = window.__cr.list[0]; return { x: c.x, z: c.z, Hb: c.Hb, Hl: c.Hl, LW: c.LW, W: c.W, L: c.L }; });
  // stand in front of crate 0, a little back, and look at it
  const front = await page.evaluate(() => window.__crPt(0, 0, 0, 1.05));
  await page.evaluate(([x, z]) => window.__tp(x, z), [front[0], front[2]]); await frames(6);
  await page.evaluate(([x, z]) => window.__face(x, z, -0.55), [C0.x, C0.z]); await grip('right', [0.2, -0.25, 0.2], [0.1, -0.5, -1], [0, 1, 0.3]); await grip('left', [-0.2, -0.25, 0.2], [-0.1, -0.5, -1], [0, 1, 0.3]); await frames(6);
  await shot('1_crate_shut');
  // 1. lid: hand to its front edge, squeeze, lift up and back over the crate, let go
  const edge = await page.evaluate(() => { const c = window.__cr.list[0]; return window.__crPt(0, 0, c.Hb + c.Hl * 0.5, c.LW / 2 + 0.02); });
  say('to lid edge: ' + await to('right', 'hand', null, edge)); await btn('right', 'squeeze', 1); await frames(3);
  say('lid held: ' + await page.evaluate(() => !!window.__cr.list[0].hand));
  for (let i = 1; i <= 6; i++) { const p = await page.evaluate((i) => { const c = window.__cr.list[0], a = i * 0.3, r = c.LW; return [c.hinge.x + Math.sin(c.ry) * r * Math.cos(a), c.hinge.y + r * Math.sin(a) + c.Hl * 0.5, c.hinge.z + Math.cos(c.ry) * r * Math.cos(a)]; }, i); await to('right', 'hand', null, p, 2); }
  say('lid angle while held: ' + await page.evaluate(() => window.__cr.list[0].a.toFixed(2)));
  await shot('2_lid_lifting');
  await btn('right', 'squeeze', 0); await frames(30);
  say('after letting go: open ' + await page.evaluate(() => window.__cr.list[0].open + ' angle ' + window.__cr.list[0].a.toFixed(2)));
  await page.evaluate(([x, z]) => window.__face(x, z, -0.75), [C0.x, C0.z]); await grip('right', [0.2, -0.25, 0.2], [0.1, -0.5, -1], [0, 1, 0.3]); await frames(6);
  await shot('3_crate_open');
  await look('3b_inside', [C0.x + 0.1, 1.35, C0.z - 0.75], [C0.x, 0.1, C0.z], 46);
  // 2. step up to the crate (lean over it), then the gun inside: loaded
  const reach = async (side, p, over) => {          /* up, across, down: a hand into an open crate goes over its rim, not through its wall */
    const h = await page.evaluate((s) => window.__xrg.hands[s === 'left' ? 0 : 1].cur.toArray(), side), top = over || 0.75;
    await to(side, 'hand', null, [h[0], top, h[2]], 2); await to(side, 'hand', null, [p[0], top, p[2]], 3); return to(side, 'hand', null, p, 3); };
  const near = await page.evaluate(() => window.__crPt(0, 0, 0, 0.62)); await page.evaluate(([x, z]) => window.__tp(x, z), [near[0], near[2]]); await frames(6);
  const where = () => page.evaluate(() => 'head ' + window.__xr.state().head.map(v => v.toFixed(2)) + ' | hands ' + window.__xrg.hands.map(h => h.cur.toArray().map(v => v.toFixed(2)).join(',')).join(' / ') + ' | yaw ' + window.__xrg.yaw.toFixed(2));
  say('after near tp: ' + await where() + ' target ' + near.map(v => v.toFixed(2)));
  const gp = await page.evaluate(() => { const c = window.__cr.list[0], g = c.things.find(t => t.def); window.__cg = g; return window.__w(g, g.mid).toArray(); });
  say('to gun: ' + await reach('right', [gp[0], gp[1] + 0.1, gp[2]]) + ' ' + await where() + ' gun at ' + gp.map(v => v.toFixed(2))); await btn('right', 'squeeze', 1); await frames(4);
  say('right holds: ' + await page.evaluate(() => { const h = window.__xrg.hands[1]; return h.pgGun ? 'gun ' + h.pgGun.def.id : h.pgMag ? 'mag ' + h.pgMag.kind : h.pgItem ? h.pgItem.kind : 'nothing (hand ' + h.cur.toArray().map(v => v.toFixed(2)) + ')'; }));
  say('crate gun: ' + await page.evaluate(() => { const g = window.__cg; return g.def.id + ' state ' + g.state + ' ammo ' + g.ammo + '/' + g.def.cap + ' magIn ' + g.magIn + ' inCrate ' + !!g.inCrate; }));
  await page.evaluate(() => window.__aim('right', [0.12, -0.1, 0.38], 0, 0)); await frames(5);
  // 3. its spare: into a chest slot, and out again
  const spare = await page.evaluate(() => { const c = window.__cr.list[0], m = c.things.find(t => t.rounds !== undefined && t.inCrate && t.kind === window.__cg.def.id); window.__cm = m; return m ? m.obj.position.toArray() : null; });
  say('spare in crate: ' + JSON.stringify(spare && spare.map(v => +v.toFixed(2))));
  if (spare) {
    say('to spare: ' + await reach('left', [spare[0], spare[1] + 0.09, spare[2]]) + ' ' + await where()); await btn('left', 'squeeze', 1); await frames(4);
    say('left holds: ' + await page.evaluate(() => { const h = window.__xrg.hands[0]; return h.pgMag ? h.pgMag.kind + '/' + h.pgMag.rounds : 'nothing'; }));
    const slotGo = async (side, i) => { let r = 9; for (let n = 0; n < 4; n++) { const s = await page.evaluate((i) => window.__pg.anchors.slots[i].toArray(), i); r = await to(side, 'hand', null, s, 2); } return r; };
    const dSlot = () => page.evaluate(() => { const h = window.__xrg.hands[0], A = window.__pg.anchors; return A.slots.map(p => h.cur.distanceTo(p).toFixed(3)).join(' '); });
    await to('left', 'hand', null, await page.evaluate(() => { const h = window.__xrg.hands[0]; return [h.cur.x, 0.75, h.cur.z]; }), 2);
    await page.evaluate(() => window.__aim('right', [0.5, 0.15, 0.25], -0.8, 0)); await frames(4);      /* the gun out to the side, so the magazine doesn't pass its well on the way */
    await page.evaluate(() => window.__xrg.vel.set(0, 0, 0)); await frames(10); await page.evaluate(() => window.__xrg.vel.set(0, 0, 0));
    say('to slot 0: ' + await slotGo('left', 0) + ' | hand to slots ' + await dSlot() + ' | left holds ' + await page.evaluate(() => { const h = window.__xrg.hands[0]; return h.pgMag ? h.pgMag.kind : 'nothing'; }));
    const hs = () => page.evaluate(() => { const X = window.__xrg, A = window.__pg.anchors; return 'head ' + window.__xr.state().head.map(v => v.toFixed(2)) + ' headLocal ' + X.headLocal.toArray().map(v => v.toFixed(2)) + ' pos ' + X.pos.toArray().map(v => v.toFixed(2)) + ' slot0 ' + A.slots[0].toArray().map(v => v.toFixed(2)) + ' yawA ' + A.yaw.toFixed(2) + ' hand ' + X.hands[0].cur.toArray().map(v => v.toFixed(2)) + ' tracked ' + X.hands[0].tracked; });
    say('before pitch: ' + await hs());
    await page.evaluate(() => { window.__pitch(-1.0); }); await frames(2);
    say('after pitch: ' + await hs());
    say('just before letting go: ' + await dSlot() + ' | slotFor ' + await page.evaluate(() => { const h = window.__xrg.hands[0]; return h.pgMag ? window.__crf.pgSlotFor(h, h.pgMag) : 'no mag in hand'; }));
    await page.screenshot({ path: require('path').join(outDir, '4_mag_over_slot.png') });
    await btn('left', 'squeeze', 0); await frames(4);
    say('slots: ' + await page.evaluate(() => window.__pg.slots.map(S => S.m ? S.m.kind + '/' + S.m.rounds : S.shells ? S.shells + ' shells' : '-').join(' | ')));
    await shot('5_mag_in_slot'); await page.evaluate(() => window.__pitch(0)); await page.evaluate(() => window.__aim('left', [-0.3, -0.05, 0.25], 0, 0)); await frames(4);
    await outside('5_slot_outside', 0.55, -0.45, 0.05, 0.1); await outside('8_rig_front', 0.7, 0.05, -0.05, 0.1); await outside('8_rig_side', 0.15, 0.7, -0.02, 0.12);
    // empty the gun, drop its magazine, take the spare from the slot and push it in
    await page.evaluate(() => { const g = window.__cg; if (g.magKind !== 'shell') { g.ammo = 0; window.__crf.pgDropMag(g); } }); await frames(4);
    say('back to slot 0: ' + await slotGo('left', 0) + ' | ' + await dSlot()); await btn('left', 'squeeze', 1); await frames(4);
    say('took from slot: ' + await page.evaluate(() => { const h = window.__xrg.hands[0]; return (h.pgMag ? h.pgMag.kind + '/' + h.pgMag.rounds : 'nothing') + ' | slots ' + window.__pg.slots.map(S => S.m ? S.m.kind : '-').join(' '); }));
    await page.evaluate(() => window.__pitch(0)); await page.evaluate(() => window.__aim('right', [0.12, -0.1, 0.38], 0, 0)); await frames(4);
    await page.evaluate(() => window.__aim('left', [-0.2, -0.1, 0.3], 0, 0)); await frames(6);
    const well = await page.evaluate(() => window.__w(window.__cg, window.__cg.well).toArray()); await to('left', 'hand', null, well, 4); await frames(3);
    say('reloaded: ' + await page.evaluate(() => { const g = window.__cg; return g.def.id + ' ammo ' + g.ammo + '/' + g.def.cap + ' magIn ' + g.magIn; }));
    await btn('left', 'squeeze', 0); await frames(3);
  }
  // 4. a wrong magazine (from another crate or bin) says so; an idol and a medkit can be picked up
  const items = await page.evaluate(() => window.__cr.items.map(it => it.kind + (it.tier ? ' ' + it.tier : '')));
  say('items in crates: ' + JSON.stringify(items));
  // 5. restock: hand on the button; every lid drops and each crate fills again
  await btn('right', 'squeeze', 0); await frames(3);
  const gens = await page.evaluate(() => window.__cr.list.map(c => c.gen));
  const B = await page.evaluate(() => [window.__cr.button.x, window.__cr.button.y, window.__cr.button.z]);
  await page.evaluate(([x, z]) => window.__tp(x, z - 0.75), [B[0], B[2]]); await frames(5);
  await to('right', 'hand', null, [B[0], B[1] + 0.25, B[2]]); await to('right', 'hand', null, [B[0], B[1] + 0.01, B[2]], 3); await frames(6);
  say('pressed: ' + await page.evaluate(() => JSON.stringify(Object.keys(window.__pg.said).filter(k => k === 'restock'))));
  await frames(90);
  say('after restock: lids ' + await page.evaluate(() => window.__cr.list.map(c => c.a.toFixed(2) + (c.open ? ' open' : '')).join(', ')) + ' | gens ' + JSON.stringify(gens) + ' -> ' + JSON.stringify(await page.evaluate(() => window.__cr.list.map(c => c.gen))));
  say('crates now: ' + JSON.stringify(await contents()));
  await look('6_yard', [0, 1.9, 2.4], [0, 0.2, 6.3], 50);
  await look('7_open_crate_close', [C0.x + 0.15, 1.25, C0.z - 0.95], [C0.x, 0.15, C0.z], 48);
  console.log('errors:', errors.length ? [...new Set(errors)].slice(0, 10).join('\n') : 'none'); await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
