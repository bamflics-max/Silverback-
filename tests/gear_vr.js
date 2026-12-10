// node gear_vr.js <out dir> <part>   The rest of the gear, in an emulated Quest 2.
//   kit    (base plate) every attachment that fits, on every gun, with a picture of each gun from its side
//   use    (base plate) snap a red dot onto a held G17 by hand, pull it off, the switch, the bigger magazine, the suppressor, a scope's zoomed view
//   knife  (base plate) take a knife off the table, four stabs put a dummy down, it rides on your left hip and comes back off it; the kukri takes three
//   food   (Sanctum)    hurt, then eat a ration bar at your mouth: 25 health back
//   head   (camp)       a helmet goes on at your head, a face shield only clips onto a helmet, both come off again; then in Sanctum a hit to the head is cut by both
//   loot   (base plate) what crates hold, counted over many crates, and a crate laid out with gear for a picture
//   vault  (Sanctum)    the vault's crate is a real crate holding a fully kitted gun
//   carry  (camp, Sanctum) a gun keeps its attachments and a knife stays on your hip from storage to the camp to Sanctum
//   buy    (bazaar)     buy a knife and a helmet at the new tables
const path = require('path'), fs = require('fs'); const { chromium } = require('playwright');
const [,, outDir, PART] = process.argv, NM = '/home/claude/silverback/node_modules';
const IWER = fs.readFileSync('/home/claude/xrtest/node_modules/iwer/build/iwer.min.js', 'utf8');
const SAVE = (o) => Object.assign({ v: 2, coins: 5700, level: 1, xp: 0, stash: [], carry: [], worn: { vest: null, bag: null, items: [] } }, o);
(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 1100, height: 620 }, ignoreHTTPSErrors: true })).newPage(), errors = [];
  page.on('pageerror', e => errors.push('PAGEERROR ' + e.message + ' ' + (e.stack || '').split('\n').slice(0, 3).join(' | ')));
  page.on('console', m => { if (m.type() === 'error' && !/GPU stall|GL Driver|Failed to load resource/.test(m.text())) errors.push('console: ' + m.text().slice(0, 300)); });
  await page.addInitScript({ content: IWER + '\n;(function(){ window.__xrtest = true; var d = new IWER.XRDevice(IWER.metaQuest2); d.installRuntime({ forceInstall: true }); d.position.set(0, 1.6, 0); window.__dev = d; })();' });
  await page.route('**/cdnjs.cloudflare.com/**', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(NM + '/three/build/three.min.js') }));
  await page.route('**/fonts.googleapis.com/**', r => r.fulfill({ contentType: 'text/css', body: '' })); await page.route('**/fonts.gstatic.com/**', r => r.abort());
  for (const w of ['market', 'camp', 'map2', 'plate']) await page.route('https://sb.local/' + w + '/**', r => r.fulfill({ contentType: 'text/html', body: fs.readFileSync('/home/claude/ext/out_' + w + '/index.html') }));
  await page.route('https://sb.local/seed', r => r.fulfill({ contentType: 'text/html', body: '<html><body>seed</body></html>' }));
  await page.route('https://sb.local/models/ape.glb', r => r.fulfill({ contentType: 'model/gltf-binary', body: fs.readFileSync('/home/claude/silverback-/models/ape.glb') }));
  const seed = async (save) => { await page.goto('https://sb.local/seed'); await page.evaluate((s) => localStorage.setItem('idolhands.save1', JSON.stringify(s)), save); };
  const frames = async (n) => { const f0 = await page.evaluate(() => window.__xrg.frames); await page.waitForFunction((t) => window.__xrg.frames >= t, f0 + n, { timeout: 300000 }); };
  const rest = () => page.evaluate(() => { ['left', 'right'].forEach(s => { const c = window.__dev.controllers[s]; c.position.set(s === 'left' ? -0.25 : 0.25, window.__restY || 1.45, -0.25); }); });
  const enter = async (site, query) => {
    if (!page.url().includes('/' + site + '/')) await page.goto('https://sb.local/' + site + '/index.html' + (query || ''));
    await page.waitForSelector('.xr:not([hidden])', { timeout: 150000 });
    await page.waitForFunction(() => window.__pg && window.__cr && window.__gear && window.__ape && (window.__ape.ready || window.__ape.failed), null, { timeout: 120000 });
    await page.click('.xr');
    await page.waitForFunction(() => window.__xrg && window.__xrg.on && window.__xrg.aligned && window.__xrg.frames > 3, null, { timeout: 60000 });
    await rest(); await frames(20);
    await page.evaluate(() => { const W = window.__ext.EX.world; W.children.forEach(o => { const k = o.userData && o.userData.key; if (k === 'cFol' || k === 'cForest' || (o.material && o.material.type === 'ShaderMaterial' && !k)) o.visible = false; }); });
    await page.waitForFunction(() => window.__cr.ready, null, { timeout: 120000 });
  };
  const head = () => page.evaluate(() => window.__xr.state().head.map(v => +v.toFixed(3)));
  const put = (x, y, z) => page.evaluate(([x, y, z]) => { const X = window.__xrg, h = window.__xr.state().head, d = [x - h[0], y - h[1], z - h[2]]; X.pos.x += d[0]; X.pos.y += d[1]; X.pos.z += d[2]; X.vel.set(0, 0, 0); X.hands.forEach(q => { [q.cur, q.last, q.prev].forEach(v => { v.x += d[0]; v.y += d[1]; v.z += d[2]; }); }); }, [x, y, z]);
  const place = (side, w) => page.evaluate(([side, w]) => { const X = window.__xrg, c = Math.cos(X.yaw), s = Math.sin(X.yaw), dx = (w[0] - X.pos.x) / X.k, dz = (w[2] - X.pos.z) / X.k, d = window.__dev.controllers[side]; d.position.set(dx * c - dz * s, (w[1] - X.pos.y) / X.k, dx * s + dz * c); }, [side, w]);
  const nudge = (side, w) => page.evaluate(([side, w]) => { const X = window.__xrg, h = X.hands[side === 'left' ? 0 : 1], c = Math.cos(X.yaw), s = Math.sin(X.yaw), dx = (w[0] - h.cur.x) / X.k, dy = (w[1] - h.cur.y) / X.k, dz = (w[2] - h.cur.z) / X.k, d = window.__dev.controllers[side]; d.position.x += dx * c - dz * s; d.position.y += dy; d.position.z += dx * s + dz * c; return Math.hypot(w[0] - h.cur.x, w[1] - h.cur.y, w[2] - h.cur.z); }, [side, w]);
  const reachTo = async (side, w) => { await place(side, w); await frames(4); let e = 9; for (let i = 0; i < 6; i++) { e = await nudge(side, w); await frames(4); } return e; };
  const btn = (side, name, v) => page.evaluate(([side, name, v]) => window.__dev.controllers[side].updateButtonValue(name, v), [side, name, v]);
  const holds = (i) => page.evaluate((i) => { const h = window.__xrg.hands[i]; return h.pgGun ? 'gun ' + h.pgGun.def.id + ' (' + h.pgGun.ammo + ')' : h.pgItem ? h.pgItem.kind + ' ' + (h.pgItem.tier === undefined ? '' : h.pgItem.tier) : h.pgMag ? 'magazine ' + h.pgMag.kind + ' (' + h.pgMag.rounds + ')' : 'nothing'; }, i);
  const I = () => page.evaluate(() => { const S = JSON.parse(localStorage.getItem('idolhands.save1')); return { coins: S.coins, stash: S.stash.map(r => r.id + '=' + r.k + (r.n == null ? '' : '/' + r.n) + (r.a ? '+' + r.a.join('+') : '')).join(' '), carry: (S.carry || []).join(','), worn: JSON.stringify(S.worn) }; });
  /* a picture from anywhere, looking anywhere (the game draws its colours straight) */
  const shot = async (name, pos, at, w, hh, fov) => {
    const url = await page.evaluate(([pos, at, w, hh, fov]) => {
      const r = window.__ext.renderer, sc = window.__ext.scene, cam = new THREE.PerspectiveCamera(fov || 40, w / hh, 0.02, 300), rt = new THREE.WebGLRenderTarget(w, hh), was = r.xr.enabled;
      cam.position.set(pos[0], pos[1], pos[2]); cam.lookAt(at[0], at[1], at[2]); cam.updateMatrixWorld(true);
      r.xr.enabled = false; r.setRenderTarget(rt); r.render(sc, cam); const px = new Uint8Array(w * hh * 4); r.readRenderTargetPixels(rt, 0, 0, w, hh, px); r.setRenderTarget(null); r.xr.enabled = was; rt.dispose();
      const c = document.createElement('canvas'); c.width = w; c.height = hh; const g = c.getContext('2d'), im = g.createImageData(w, hh);
      for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) { const a = ((hh - 1 - y) * w + x) * 4, b = (y * w + x) * 4; for (let q = 0; q < 3; q++) im.data[b + q] = px[a + q]; im.data[b + 3] = 255; }
      g.putImageData(im, 0, 0); return c.toDataURL('image/png');
    }, [pos, at, w || 720, hh || 620, fov || 40]);
    fs.writeFileSync(path.join(outDir, name + '.png'), Buffer.from(url.split(',')[1], 'base64'));
  };
  const itemAt = (kind, tier) => page.evaluate(([kind, tier]) => { const hd = window.__xr.state().head, far = (q) => Math.hypot(q.obj.position.x - hd[0], q.obj.position.y - hd[1], q.obj.position.z - hd[2]); const it = window.__cr.items.filter(q => q.kind === kind && (tier == null || q.tier === tier) && !q.hand && q.state !== 'stow').sort((a, b) => far(a) - far(b))[0]; if (!it) return null; return it.com.clone().applyQuaternion(it.obj.quaternion).add(it.obj.position).toArray(); }, [kind, tier]);
  const take = async (side, at) => { const hq = await head(); await place(side, [hq[0] + (side === 'left' ? -0.2 : 0.2), hq[1] + 0.25, hq[2] - 0.2]); await frames(4); await place(side, [at[0], at[1] + 0.25, at[2]]); await frames(5); const m = await reachTo(side, [at[0], at[1] + 0.04, at[2]]); await btn(side, 'squeeze', 1); await frames(8); await place(side, [at[0], at[1] + 0.35, at[2]]); await frames(6); return m; };
  const EYE = 0.5;

  if (PART === 'dbg') {      /* the knife on your hip: from outside, and looking down at yourself */
    await enter('plate'); await page.evaluate(() => { window.__restY = 1.72; }); await rest(); await frames(30);
    for (const id of (process.env.KNIVES || 'kukri').split(',')) {
      const at = await itemAt('knife', id); await put(at[0], EYE, at[2] + 0.95); await page.evaluate(() => { window.__xrg.yaw = 0; }); await frames(15);
      await take('right', at); await rest(); await frames(10); await put(-4.5, EYE, -6); await frames(30);
      const A = await page.evaluate(() => window.__gear.anchor().toArray()); await reachTo('right', A); await btn('right', 'squeeze', 0); await frames(12); await rest(); await frames(20);
      const h = await head();
      await shot('hip_' + id + '_front', [h[0] - 0.55, h[1] - 0.1, h[2] - 0.85], [h[0] - 0.12, h[1] - 0.3, h[2]], 720, 620, 40);
      await shot('hip_' + id + '_side', [h[0] - 1.0, h[1] - 0.15, h[2] - 0.1], [h[0] - 0.1, h[1] - 0.3, h[2] - 0.05], 720, 620, 40);
      await page.evaluate(() => { window.__dev.quaternion.set(Math.sin(-0.55), 0, 0, Math.cos(-0.55)); }); await frames(10); await page.screenshot({ path: path.join(outDir, 'hip_' + id + '_lookdown.png') });
      await page.evaluate(() => { window.__dev.quaternion.set(0, 0, 0, 1); }); await frames(6);
      const A2 = await page.evaluate(() => window.__gear.anchor().toArray()); await reachTo('right', A2); await btn('right', 'squeeze', 1); await frames(8);
      await place('right', [(await head())[0] + 0.5, 0.7, (await head())[2] + 0.5]); await frames(6); await btn('right', 'squeeze', 0); await rest(); await frames(20);
    }
  }
  if (PART === 'tables') {      /* the base plate's two new tables */
    await enter('plate'); await frames(40);
    const top = await page.evaluate(() => window.__pg.top);
    await shot('plate_attachments', [-10.5, top + 0.62, 1.15], [-10.5, top + 0.02, 0.0], 1000, 520, 62);
    await shot('plate_knives', [10.5, top + 0.62, 1.15], [10.5, top + 0.02, 0.05], 1000, 520, 62);
    await shot('plate_row', [0, top + 2.6, 9.5], [0, top + 0.2, 0], 1200, 480, 62);
  }
  if (PART === 'stalls') {      /* clean pictures of the bazaar's corner stalls (no page lettering over them) */
    await seed(SAVE({ coins: 5700 })); await enter('market'); await frames(30);
    await page.waitForFunction(() => window.__ext.mks.shop.every(e => e.th), null, { timeout: 150000 }).catch(() => {}); await frames(20);
    await put(-3.45, 3.5, -24.4); await frames(20);
    await shot('stall_left', [-2.5, 4.3, -24.7], [-3.55, 3.3, -22.45], 1100, 620, 58);
    await shot('table_head', [-3.63, 3.98, -23.42], [-4.45, 3.38, -22.6], 1000, 600, 60);
    await shot('table_parts', [-3.27, 3.98, -23.42], [-2.45, 3.38, -22.6], 1000, 600, 60);
    await put(3.45, 3.5, -24.4); await frames(20);
    await shot('stall_right', [2.5, 4.3, -24.7], [3.55, 3.3, -22.45], 1100, 620, 58);
    await shot('table_knives', [3.63, 3.98, -23.42], [4.45, 3.38, -22.6], 1000, 600, 60);
    await shot('table_supplies', [3.27, 3.98, -23.42], [2.45, 3.38, -22.6], 1000, 600, 60);
    await put(0, 3.5, -21.0); await frames(20);
    await shot('walk_in', [0, 3.8, -20.2], [0, 3.3, -25.0], 1200, 620, 70);
  }
  if (PART === 'kit') {
    await enter('plate'); await frames(30);
    const rows = await page.evaluate(() => {
      const G = window.__gear, out = [];
      window.__pg.guns.filter(g => !g.fromCrate).forEach((g, i) => {
        const kinds = Object.keys(G.atts).filter(k => G.fits(g, k)), got = [];
        ['scope4', 'sight', 'scope2', 'supp', 'grip', 'light', 'laser', 'bigmag', 'switch'].forEach(k => { if (G.attach(g, k, true)) got.push(k); });
        const P = {}; ['top', 'muz', 'under', 'rail', 'mag', 'sw'].forEach(s => { const a = g.att && g.att[s]; if (a) { const p = a.obj.position; P[s] = [p.x, p.y, p.z].map(v => +(v / window.__pg.k).toFixed(3)); } });
        g.__keep = { p: g.obj.position.clone(), q: g.obj.quaternion.clone() };
        out.push({ id: g.def.id, fits: kinds.join(' '), on: got.join(' '), at: JSON.stringify(P), ammo: g.ammo, mode: g.def.mode, rps: g.def.rps });
      });
      return out;
    });
    rows.forEach(r => console.log(r.id.padEnd(9), 'on:', r.on.padEnd(46), '| ammo', r.ammo, r.mode, r.rps, '|', r.at));
    for (let i = 0; i < rows.length; i++) {      /* each gun stood up in the air, seen from its right and from above-behind */
      const c = await page.evaluate((i) => { const g = window.__pg.guns.filter(g => !g.fromCrate)[i]; g.obj.position.set(30, 3, 20); g.obj.quaternion.set(0, 0, 0, 1); g.obj.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(g.obj); return { c: b.getCenter(new THREE.Vector3()).toArray(), s: b.getSize(new THREE.Vector3()).toArray() }; }, i);
      const d = Math.max(c.s[2], c.s[1] * 1.6) * 1.25 + 0.25;
      await shot('gun_' + rows[i].id + '_side', [c.c[0] + d, c.c[1] + 0.04, c.c[2]], c.c, 640, 400, 34);
      if (process.env.FRONT) await shot('gun_' + rows[i].id + '_front', [c.c[0] + d * 0.5, c.c[1] + d * 0.12, c.c[2] - d * 0.75], [c.c[0], c.c[1], c.c[2] - c.s[2] * 0.2], 640, 400, 26);
      await shot('gun_' + rows[i].id + '_back', [c.c[0] - d * 0.45, c.c[1] + d * 0.4, c.c[2] + d * 0.8], c.c, 640, 400, 34);
      await page.evaluate((i) => { const g = window.__pg.guns.filter(g => !g.fromCrate)[i]; g.obj.position.copy(g.__keep.p); g.obj.quaternion.copy(g.__keep.q); }, i);
    }
    /* pull everything off again: every gun is as it was */
    console.log('after taking it all off:', await page.evaluate(() => { const G = window.__gear; return window.__pg.guns.filter(g => !g.fromCrate).map(g => { ['top', 'muz', 'under', 'rail', 'mag', 'sw'].forEach(s => G.detach(g, s)); return g.def.id + ':' + G.list(g).length + '/' + g.ammo + '/' + g.def.mode + (g.scope && !/awp|aug|m249/.test(g.def.id) ? '/SCOPE LEFT' : '') + (g.dot ? '/DOT LEFT' : ''); }).join(' '); }));
  }

  if (PART === 'use') {
    await enter('plate'); await page.evaluate(() => { window.__restY = 1.72; }); await rest(); await frames(30);
    const tops = await page.evaluate(() => ({ top: window.__pg.top, parts: window.__gear.G.stock.filter(S => S.kind === 'att').map(S => [S.id, S.x, S.y, S.z]), g17: window.__pg.guns.filter(g => g.def.id === 'g17' && !g.fromCrate)[0].obj.position.toArray(), dot: !!window.__pg.guns.filter(g => g.def.id === 'g17')[0].dot }));
    console.log('a plain G17 has a red dot built in:', tops.dot, '(must be false) | attachments on their table:', tops.parts.length);
    /* the G17 in the right hand */
    await put(tops.g17[0], EYE, tops.g17[2] + 0.95); await page.evaluate(() => { window.__xrg.yaw = 0; }); await frames(15);
    console.log('  head after put:', JSON.stringify(await head()), 'g17 at', JSON.stringify(tops.g17.map(v => +v.toFixed(2))), 'yaw', await page.evaluate(() => window.__xrg.yaw.toFixed(2)), 'pos', await page.evaluate(() => window.__xrg.pos.toArray().map(v => +v.toFixed(2))));
    const mg = await take('right', tops.g17); console.log('right hand:', await holds(1), '| reach missed by', mg.toFixed(3), '| hand at', await page.evaluate(() => window.__xrg.hands[1].cur.toArray().map(v => +v.toFixed(2))), 'tracked', await page.evaluate(() => window.__xrg.hands[1].tracked));
    /* the red dot from its table in the left hand, carried to the gun's top */
    const sightAt = await itemAt('att', 'sight'); await put(sightAt[0], EYE, sightAt[2] + 0.95); await frames(15);
    await page.evaluate(() => { const c = window.__dev.controllers.right; c.position.set(0.3, 1.72, -0.3); }); await frames(6);
    console.log('reach missed the sight by', (await take('left', sightAt)).toFixed(3), '| left hand:', await holds(0));
    const slot = await page.evaluate(() => { const g = window.__xrg.hands[1].pgGun; return window.__gear.slotWorld(g, 'sight', new THREE.Vector3()).toArray(); });
    console.log('carried to the top of the gun: off by', (await reachTo('left', slot)).toFixed(3)); await btn('left', 'squeeze', 0); await frames(12);
    console.log('let go there -> on the gun:', await page.evaluate(() => { const g = window.__xrg.hands[1].pgGun; return window.__gear.list(g).join(',') + ' | dot pane ' + !!g.dot + ' | left hand holds ' + (window.__xrg.hands[0].pgItem ? 'something' : 'nothing'); }));
    await page.screenshot({ path: path.join(outDir, 'g17_dot.png') });
    /* something that doesn't fit: a foregrip on a pistol */
    await rest(); await frames(5);
    /* pull it off again: grip and trigger on the part */
    const partAt = await page.evaluate(() => { const g = window.__xrg.hands[1].pgGun, b = new THREE.Box3().setFromObject(g.att.top.obj); return b.getCenter(new THREE.Vector3()).toArray(); });
    await reachTo('left', partAt); await btn('left', 'squeeze', 1); await frames(6);
    console.log('grip alone on the part:', await holds(0), '| still on the gun:', await page.evaluate(() => window.__gear.list(window.__xrg.hands[1].pgGun).join(',')));
    await btn('left', 'trigger', 1); await frames(6); await btn('left', 'trigger', 0); await frames(4);
    console.log('grip and trigger on the part:', await holds(0), '| on the gun:', await page.evaluate(() => window.__gear.list(window.__xrg.hands[1].pgGun).join(',') || 'nothing'));
    await btn('left', 'squeeze', 0); await rest(); await frames(20);
    /* the switch, the bigger magazine, the suppressor (put on by the test), fired */
    console.log('G17 as made:', await page.evaluate(() => { const g = window.__xrg.hands[1].pgGun; return 'ammo ' + g.ammo + ', ' + g.def.mode + ' ' + g.def.rps + '/s'; }));
    console.log('bigger magazine on:', await page.evaluate(() => { const g = window.__xrg.hands[1].pgGun; window.__gear.attach(g, 'bigmag'); return 'ammo ' + g.ammo; }));
    console.log('switch on:', await page.evaluate(() => { const g = window.__xrg.hands[1].pgGun; window.__gear.attach(g, 'switch'); window.__gear.attach(g, 'supp'); return g.def.mode + ' ' + g.def.rps + '/s, id still ' + g.def.id + ', suppressor ' + !!(g.att && g.att.muz); }));
    await page.evaluate(() => { const c = window.__dev.controllers.right; c.position.set(0.25, 1.4, -0.45); }); await frames(8);
    const a0 = await page.evaluate(() => window.__xrg.hands[1].pgGun.ammo); await btn('right', 'trigger', 1); await frames(30);
    const mid = await page.evaluate(() => { const g = window.__xrg.hands[1].pgGun; return { ammo: g.ammo, flash: g.flash.visible }; }); await btn('right', 'trigger', 0); await frames(6);
    console.log('trigger held for 30 frames: fired', a0 - mid.ammo, 'rounds (full auto fires many) | muzzle flash showing with the suppressor on:', mid.flash);
    await btn('right', 'a-button', 1); await frames(4); await btn('right', 'a-button', 0); await frames(20);
    console.log('magazine dropped:', await page.evaluate(() => { const g = window.__xrg.hands[1].pgGun, m = window.__pg.mags.filter(q => q.kind === 'g17' && !q.inCrate && !q.hand).slice(-1)[0]; return 'gun ammo ' + g.ammo + ', magIn ' + g.magIn + ' | the magazine on the floor holds ' + (m ? m.rounds : '?') + ' (the gun showed ' + 'half as many again)'; }));
    await btn('right', 'squeeze', 0); await rest(); await frames(30);
    /* a 4x scope on the AK: look through it */
    const ak = await page.evaluate(() => { const g = window.__pg.guns.filter(g => g.def.id === 'ak47' && !g.fromCrate)[0]; window.__gear.attach(g, 'scope4'); return g.obj.position.toArray(); });
    await put(ak[0], EYE, ak[2] + 0.95); await frames(15); await take('right', ak); console.log('right hand:', await holds(1), '| scope on it:', await page.evaluate(() => !!window.__xrg.hands[1].pgGun.scope));
    await page.evaluate(() => { window.__aimAt = function () { const c = window.__dev.controllers.right; c.position.set(0.16, 1.5, -0.3); c.quaternion.set(0, 0, 0, 1); }; window.__aimAt(); }); await frames(10);
    for (let k = 0; k < 5; k++) {      /* bring your right eye up behind the eyepiece */
      await page.evaluate(() => {
        const X = window.__xrg, g = X.hands[1].pgGun, sc = g.scope; g.obj.updateMatrixWorld(true);
        const E = sc.c.clone().applyMatrix4(g.obj.matrixWorld), back = new THREE.Vector3(0, 0, 1).applyQuaternion(g.obj.quaternion), want = E.addScaledVector(back, 0.085 * X.k);
        const h = window.__xr.state().head, q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), X.yaw).multiply(X.headQ), eye = new THREE.Vector3(0.032 * X.k, 0, 0).applyQuaternion(q).add(new THREE.Vector3(h[0], h[1], h[2]));
        const d = want.sub(eye), c = window.__dev.controllers.right; c.position.x -= d.x / X.k; c.position.y -= d.y / X.k; c.position.z -= d.z / X.k;
      }); await frames(6);
    }
    console.log('eye behind the 4x scope: live', await page.evaluate(() => { const g = window.__xrg.hands[1].pgGun; return g.scope.live + ', magnification ' + g.scope.S.mag + ', lens radius ' + g.scope.r.toFixed(4); }));
    await page.screenshot({ path: path.join(outDir, 'ak_scope4.png') });
    await btn('right', 'squeeze', 0); await rest(); await frames(10);
  }

  if (PART === 'knife') {
    await enter('plate'); await page.evaluate(() => { window.__restY = 1.72; }); await rest(); await frames(30);
    const info = await page.evaluate(() => ({ dum: window.__pg.dummies.map(d => [d.x, d.cut, d.hp]), top: window.__pg.top }));
    console.log('dummies (x, armor cut, hp):', JSON.stringify(info.dum));
    const stab = async (side, dm, n) => {      /* n stabs through the dummy's chest, a beat apart */
      const out = [];
      for (let i = 0; i < n; i++) {
        await place(side, [dm[0] + 0.05, 0.5, -12 + 0.5]); await frames(10); await place(side, [dm[0] + 0.05, 0.5, -12 + 0.12]); await frames(3); await place(side, [dm[0] + 0.05, 0.5, -12 - 0.1]); await frames(4);
        out.push(await page.evaluate((x) => { const d = window.__pg.dummies.filter(q => q.x === x)[0]; return d.down > 0 ? 'down' : Math.round(d.hp); }, dm[0])); await frames(36);
      }
      return out;
    };
    for (const id of ['kitchen', 'kukri', 'karambit']) {
      const at = await itemAt('knife', id); await put(at[0], EYE, at[2] + 0.95); await page.evaluate(() => { window.__xrg.yaw = 0; }); await frames(15);
      console.log(id + ': reach missed by', (await take('right', at)).toFixed(3), '| holds', await holds(1)); await rest(); await frames(8);
      const dm = info.dum[0]; await put(dm[0], EYE, -12 + 0.75); await frames(40);      /* (wait for the dummy to stand up again) */
      await page.waitForFunction((x) => { const d = window.__pg.dummies.filter(q => q.x === x)[0]; return d.down <= 0 && d.hp === 100; }, dm[0], { timeout: 60000 }).catch(() => {});
      console.log('  stabs at the unarmoured dummy, its health after each:', (await stab('right', dm, id === 'kukri' ? 3 : 4)).join(' '), '| still holds', await holds(1)); await rest(); await frames(8); await put(dm[0] + 1.5, EYE, -12 + 3); await frames(20);
      if (id === 'kitchen') {
        await page.screenshot({ path: path.join(outDir, 'knife_held.png') });
        const A = await page.evaluate(() => window.__gear.anchor().toArray());
        await reachTo('right', A); await page.screenshot({ path: path.join(outDir, 'knife_at_hip.png') }); await btn('right', 'squeeze', 0); await frames(12);
        console.log('  let go at the left hip: on the hip', await page.evaluate(() => { const k = window.__gear.G.knife; return k ? k.tier + ' (' + k.state + ')' : 'no'; }), '| hand', await holds(1));
        await rest(); await frames(20);
        const A2 = await page.evaluate(() => window.__gear.anchor().toArray()); await reachTo('right', A2); await btn('right', 'squeeze', 1); await frames(8);
        console.log('  squeezed grip at the hip: hand', await holds(1), '| on the hip', await page.evaluate(() => !!window.__gear.G.knife));
      }
      await place('right', [(await head())[0] + 0.3, 0.6, (await head())[2] + 0.6]); await frames(6); await btn('right', 'squeeze', 0); await rest(); await frames(30);
    }
    console.log('a new one of each on the table:', await page.evaluate(() => window.__gear.G.stock.filter(S => S.kind === 'knife').map(S => S.id + ':' + (S.it && window.__cr.items.indexOf(S.it) >= 0 && !S.it.hand && Math.hypot(S.it.obj.position.x - S.x, S.it.obj.position.z - S.z) < 0.2 ? 'there' : 'gone')).join(' ')));
  }

  if (PART === 'food') {
    await seed(SAVE({})); await enter('map2'); await frames(40);
    const h = await head(); const at = [h[0] + 0.25, h[1] - 0.3, h[2] - 0.35];
    await page.evaluate((at) => { window.__gear.item('food', 'bar', at[0], at[1] - 0.2, at[2], 0).state = 'rest'; window.__own.hurt(40); }, at); await frames(10);
    const where = await itemAt('food', 'bar'); console.log('hurt by 40: health', await page.evaluate(() => Math.round(window.__hl.HL.hp)), '| a ration bar lies at', where.map(v => v.toFixed(2)).join(','));
    console.log('head', JSON.stringify(await head()), '| reach missed by', (await take('right', where)).toFixed(3), '| right hand:', await holds(1), '| hand at', await page.evaluate(() => { const c = window.__xrg.hands[1].cur; return [c.x, c.y, c.z].map(v => v.toFixed(2)).join(','); }));
    await frames(40);      /* (picking it up off the floor pushed you up a little: land first) */
    const mouthNow = () => page.evaluate(() => { const X = window.__xrg, hh = window.__xr.state().head, q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), X.yaw).multiply(X.headQ); return new THREE.Vector3(0, -0.075 * X.k, -0.045 * X.k).applyQuaternion(q).add(new THREE.Vector3(hh[0], hh[1], hh[2])).toArray(); });
    let off = 9; for (let j = 0; j < 3; j++) off = await reachTo('right', await mouthNow());
    console.log('carried to the mouth: off by', off.toFixed(3), '| health', await page.evaluate(() => Math.round(window.__hl.HL.hp)));
    for (let i = 0; i < 5; i++) { await frames(12); console.log('  ...health', await page.evaluate(() => Math.round(window.__hl.HL.hp)), '| holds', await holds(1), '| bites', await page.evaluate(() => window.__gear.G.bites[1]), process.env.DBG ? await page.evaluate(() => { const X = window.__xrg, h = X.hands[1], it = h.pgItem, hh = window.__xr.state().head, q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), X.yaw).multiply(X.headQ), m = new THREE.Vector3(0, -0.075 * X.k, -0.045 * X.k).applyQuaternion(q).add(new THREE.Vector3(hh[0], hh[1], hh[2])); return JSON.stringify({ eat: window.__gear.G.eat, shop: it && it.shop, dead: window.__hl.HL.dead, d: +h.cur.distanceTo(m).toFixed(3), hl: [X.headLocal.x, X.headLocal.y, X.headLocal.z].map(v => +v.toFixed(2)), on: X.on, ready: window.__cr.ready, said: window.__gear.G.said }); }) : ''); if ((await holds(1)) === 'nothing') break; }
    await btn('right', 'squeeze', 0); await rest(); await frames(10);
  }

  if (PART === 'head') {
    const F = 4.0;
    await seed(SAVE({ stash: [{ id: 'h2', k: 'helmet:2' }, { id: 's3', k: 'shield:3' }, { id: 'h4', k: 'helmet:4' }] }));
    await enter('camp'); await put(-3.2, F + EYE, -5.9); await page.evaluate(() => { window.__xrg.yaw = 0; }); await frames(20);
    await page.waitForFunction(() => window.__ct.slots.filter(S => S.th).length >= 3, null, { timeout: 120000 }); await frames(20);
    const WH = () => page.evaluate(() => { const w = window.__wear; return 'helmet ' + (w.helmet ? 'Mk ' + (w.helmet.tier + 1) : '-') + ', shield ' + (w.shield ? 'Mk ' + (w.shield.tier + 1) : '-') + ', glass edge ' + (w.edge ? w.edge.visible : false); });
    const headPt = async () => { const hq = await head(); return [hq[0], hq[1] + 0.06, hq[2] - 0.12]; };
    const trayAt = (kind, tier) => page.evaluate(([kind, tier]) => { const S = window.__ct.slots.filter(S => S.th && S.th.item && S.th.kind === kind && S.th.tier === tier)[0]; if (!S) return null; const t = S.th; return t.com.clone().applyQuaternion(t.obj.quaternion).add(t.obj.position).toArray(); }, [kind, tier]);
    console.log('on the storage tray:', await page.evaluate(() => window.__ct.slots.filter(S => S.th).map(S => S.th.kind + ':' + S.th.tier).join(' ')));
    /* the shield first: it needs a helmet */
    let at = await trayAt('shield', 2); console.log('shield: missed by', (await take('right', at)).toFixed(3), await holds(1)); await reachTo('right', await headPt()); await btn('right', 'squeeze', 0); await frames(14);
    console.log('  let go at the head with no helmet on ->', await WH()); await rest(); await frames(40);
    at = await trayAt('helmet', 1); console.log('helmet Mk II: missed by', (await take('left', at)).toFixed(3), await holds(0)); await reachTo('left', await headPt()); await page.screenshot({ path: path.join(outDir, 'helmet_at_head.png') }); await btn('left', 'squeeze', 0); await frames(14);
    console.log('  let go at the head ->', await WH(), '| save', (await I()).worn); await rest(); await frames(20);
    at = await itemAt('shield', 2); console.log('shield again (from where it fell): missed by', (await take('right', at)).toFixed(3), await holds(1)); await reachTo('right', await headPt()); await btn('right', 'squeeze', 0); await frames(14);
    console.log('  let go at the head ->', await WH(), '| save', (await I()).worn); await rest(); await frames(10);
    await page.screenshot({ path: path.join(outDir, 'glass_edge.png') });
    await page.evaluate(() => { window.__dev.quaternion.set(Math.sin(-0.25), 0, 0, Math.cos(-0.25)); }); await frames(8); await page.screenshot({ path: path.join(outDir, 'glass_edge_down.png') }); await page.evaluate(() => { window.__dev.quaternion.set(0, 0, 0, 1); }); await frames(8);
    /* a second helmet: the old one drops, the shield stays */
    at = await trayAt('helmet', 3); console.log('helmet Mk IV: missed by', (await take('left', at)).toFixed(3), await holds(0)); await reachTo('left', await headPt()); await btn('left', 'squeeze', 0); await frames(20);
    console.log('  let go at the head ->', await WH(), '| the Mk II now lies loose:', !!(await itemAt('helmet', 1))); await rest(); await frames(10);
    /* off again: hold grip at the head, empty-handed: the shield first, then the helmet */
    for (const what of ['first', 'second']) {
      await reachTo('right', await headPt()); await btn('right', 'squeeze', 1); for (let i = 0; i < 14; i++) { await frames(6); if ((await holds(1)) !== 'nothing') break; }
      console.log('held grip at the head (' + what + '): holds', await holds(1), '|', await WH()); const hq = await head(); await place('right', [hq[0] + 0.35, hq[1] - 0.2, hq[2] - 0.4]); await frames(6); await btn('right', 'squeeze', 0); await frames(10); await rest(); await frames(10);
    }
    /* in Sanctum: a hit to the head through a Mk II helmet and a Mk III shield */
    await seed(SAVE({ stash: [{ id: 'h2', k: 'helmet:2' }, { id: 's3', k: 'shield:3' }, { id: 'v1', k: 'armor:1' }], worn: { vest: 'v1', bag: null, rig: null, helmet: 'h2', shield: 's3', items: [] } }));
    await enter('map2'); await frames(40);
    console.log('Sanctum, wearing:', await WH(), '| vest', await page.evaluate(() => window.__wear.vest ? 'Mk ' + (window.__wear.vest.tier + 1) : '-'));
    const hp = () => page.evaluate(() => +window.__hl.HL.hp.toFixed(1));
    await page.evaluate(() => window.__own.hurt(40, 'head')); console.log('a 40 hit to the head leaves', await hp(), '(Mk II 23% then Mk III 33%: 40 x 0.77 x 0.67 = 20.6 off)');
    await page.evaluate(() => { window.__hl.HL.hp = 100; window.__own.hurt(40, 'body'); }); console.log('a 40 hit to the body leaves', await hp(), '(Mk I vest, 13%: 34.8 off)');
    await page.evaluate(() => { window.__hl.HL.hp = 100; window.__own.hurt(40); }); console.log('a 40 hit with no place given leaves', await hp(), '(counts as the body)');
  }

  if (PART === 'loot') {
    await enter('plate'); await frames(20);
    const tally = await page.evaluate(() => {
      const G = window.__gear, T = { small: {}, big: {} }, N = 60000; const fake = { W: 0.5 };
      for (const big of [false, true]) { const t = T[big ? 'big' : 'small']; for (let i = 0; i < N; i++) { const f = []; G.loot(fake, big, f, i % 2 === 0); f.forEach(q => { const k = q.gear[0] + (q.gear[0] === 'att' && q.gear[1] === 'switch' ? ':switch' : ''); t[k] = (t[k] || 0) + 1; const kk = q.gear[0] + ':' + q.gear[1]; t[kk] = (t[kk] || 0) + 1; }); } }
      const fmt = (t) => Object.keys(t).sort().map(k => k + ' 1 in ' + (N / t[k]).toFixed(1)).join(' | ');
      return { small: fmt(T.small), big: fmt(T.big) };
    });
    console.log('small crates:', tally.small); console.log('big crates:', tally.big);
    /* a small and a big crate, opened and filled by hand for a look */
    const cr = await page.evaluate(() => {
      const C = window.__cr.list, G = window.__gear, out = [];
      [[C.filter(c => c.size === 'small')[0], [['food', 'beans'], ['food', 'bar'], ['food', 'fruit'], ['att', 'sight'], ['att', 'switch']], [['knife', 'kukri']]], [C.filter(c => c.size === 'big')[0], [['helmet', 2], ['shield', 3], ['knife', 'karambit'], ['att', 'scope4']], []]].forEach(([c, front, back]) => {
        c.things.forEach(t => { if (t.inCrate === c) { if (t.def) { t.obj.visible = false; } } }); c.things.filter(t => !t.def).forEach(t => window.__crf && 0); c.open = true; c.a = 1.92; c.pivot.rotation.x = -1.92;
        let room = c.L - 0.14, tot = 0; front.forEach(f => tot += G.wide(f[0], f[1])); const gap = (room - tot) / front.length; let u = -room / 2;
        front.forEach(f => { const w = G.wide(f[0], f[1]); G.inCrate(c, f[0], f[1], u + gap / 2 + w / 2, (c.W / 2 - 0.03) * 0.45); u += w + gap; });
        back.forEach(f => G.inCrate(c, f[0], f[1], 0, -(c.W / 2 - 0.03) * 0.42));
        out.push({ x: c.x, z: c.z, y: c.y0 + c.Hb, ca: c.ca, sa: c.sa, n: c.things.length });
      });
      return out;
    });
    await frames(20);
    for (let i = 0; i < cr.length; i++) { const c = cr[i]; await shot('crate_' + (i ? 'big' : 'small'), [c.x + c.sa * 0.9, c.y + 0.95, c.z + c.ca * 0.9], [c.x, c.y - 0.15, c.z], 760, 560, 42); }
    console.log('crates dressed for the pictures:', JSON.stringify(cr.map(c => c.n)));
    /* and one honest restock: every crate rolled by the game itself, nothing left hanging */
    console.log('a real restock:', await page.evaluate(async () => { window.__crf.crRestock(); return 'asked'; })); await frames(120);
    const contents = () => page.evaluate(() => window.__cr.list.map(c => c.size + ':' + c.things.map(t => t.def ? t.def.id : t.item ? t.kind + (t.tier == null ? '' : '.' + t.tier) : 'mag').join(',')).join(' | '));
    console.log('  contents:', await contents());
    /* restock until a big crate holds head armor of its own accord, and photograph that one as the game laid it out */
    for (let n = 0; n < 40; n++) {
      const hit = await page.evaluate(() => { const c = window.__cr.list.filter(c => c.size === 'big' && c.things.some(t => t.item && (t.kind === 'helmet' || t.kind === 'shield')))[0]; if (!c) return null; c.open = true; c.a = 1.92; c.pivot.rotation.x = -1.92; return { x: c.x, z: c.z, y: c.y0 + c.Hb, ca: c.ca, sa: c.sa }; });
      if (hit) { await frames(10); await shot('crate_big_real', [hit.x + hit.sa * 1.05, hit.y + 1.0, hit.z + hit.ca * 1.05], [hit.x, hit.y - 0.15, hit.z], 820, 560, 44); console.log('  after', n, 'more restocks a big crate rolled head armor:', await contents()); break; }
      await page.evaluate(() => window.__crf.crRestock()); await frames(70);
    }
  }

  if (PART === 'vault') {
    await seed(SAVE({})); await enter('map2'); await frames(60);
    const v = await page.evaluate(() => { const c = window.__cr.list.filter(c => c.special)[0]; if (!c) return null; return { x: c.x, z: c.z, y0: c.y0, ry: c.ry, L: c.L, W: c.W, Hb: c.Hb, things: c.things.length }; });
    console.log('the vault crate:', JSON.stringify(v));
    console.log('big crates in Sanctum, over 60,000:', await page.evaluate(() => { const G = window.__gear, t = {}, N = 60000; for (let i = 0; i < N; i++) { const f = []; G.loot({ W: 0.5 }, true, f, true); f.forEach(q => { if (q.gear[0] === 'att') return; t[q.gear[0]] = (t[q.gear[0]] || 0) + 1; }); } return Object.keys(t).sort().map(k => k + ' 1 in ' + (N / t[k]).toFixed(0)).join(' | '); }));
    await page.waitForFunction(() => { const c = window.__cr.list.filter(c => c.special)[0]; return c && c.things.some(t => t.def && t.placed); }, null, { timeout: 120000 }); await frames(10);
    console.log('inside it:', await page.evaluate(() => { const c = window.__cr.list.filter(c => c.special)[0]; return c.things.map(t => t.def ? t.def.id + ' with ' + (window.__gear.list(t).join('+') || 'NOTHING ON IT') + ', ' + t.ammo + ' rounds' : t.item ? t.kind : 'magazine ' + t.kind).join(' | '); }));
    await page.evaluate(() => { const c = window.__cr.list.filter(c => c.special)[0]; c.open = true; c.a = 1.92; c.pivot.rotation.x = -1.92; c.things.forEach(t => { if (t.obj) t.obj.visible = true; }); }); await frames(10);
    await put(v.x - 2.4, v.y0 - 0.7 + EYE, v.z + 0.5); await page.evaluate(() => { window.__xrg.yaw = -Math.PI / 2; }); await frames(40); await page.screenshot({ path: path.join(outDir, 'vault_eyes.png') });      /* (Sanctum only draws the rooms you can see from where you stand) */
    await shot('vault_crate', [v.x - 1.7, v.y0 + 1.5, v.z + 1.0], [v.x, v.y0 + 0.25, v.z], 820, 600, 50);
    await shot('vault_on_plinth', [v.x - 0.95, v.y0 - 0.1 + EYE, v.z], [v.x, v.y0 + 0.3, v.z], 820, 600, 80);      /* what you see standing on the plinth in front of it */
    await shot('vault_room', [v.x - 4.6, v.y0 + 0.6, v.z + 0.4], [v.x, v.y0 + 0.2, v.z], 820, 600, 55);
    /* stand on the plinth and lift the lid by its front edge, as a player would */
    console.log('lid front edge at:', await page.evaluate(() => { const c = window.__cr.list.filter(c => c.special)[0]; c.open = false; c.a = 0; c.pivot.rotation.x = 0; const p = window.__crf.crW(c, 0, c.Hb + c.Hl * 0.5, c.LW / 2); return p.toArray().map(v => +v.toFixed(2)).join(','); }));
  }

  if (PART === 'carry') {
    const F = 4.0;
    await seed(SAVE({ stash: [{ id: 'g1', k: 'gun:g17', n: 40, a: ['sight', 'bigmag', 'switch'] }, { id: 'k1', k: 'knife:karambit' }, { id: 'r1', k: 'gun:ak47', n: 60, a: ['scope4', 'supp', 'grip', 'light'] }, { id: 'f1', k: 'food:beans' }, { id: 'a1', k: 'att:laser' }], carry: ['g1', 'k1', 'r1'] }));
    await enter('camp'); await put(-3.2, F + EYE, -5.9); await frames(60);
    const on = () => page.evaluate(() => { const P = window.__pg, G = window.__gear; const g = (x) => x ? x.def.id + '[' + G.list(x).join('+') + '] ' + x.ammo + ' ' + x.def.mode : '-'; return 'hip ' + g(P.hip) + ' | chest ' + g(P.chest) + ' | knife on hip ' + (G.G.knife ? G.G.knife.tier : '-'); });
    console.log('at camp, carried in:', await on());
    console.log('on the storage tray:', await page.evaluate(() => window.__ct.slots.filter(S => S.th).map(S => S.th.def ? S.th.def.id : S.th.kind + ':' + S.th.tier).join(' ')));
    await put(-3.2, F + EYE, -4.4); await frames(30); { const h = await head();
      await shot('carry_camp', [h[0] - 0.75, h[1] + 0.05, h[2] - 0.95], [h[0] - 0.05, h[1] - 0.22, h[2]], 720, 620, 40);        /* from your front left: the knife is on that hip */
      await shot('carry_camp_right', [h[0] + 0.8, h[1] + 0.05, h[2] - 0.9], [h[0] + 0.05, h[1] - 0.22, h[2]], 720, 620, 40); }
    await page.evaluate(() => window.__ext.leave()); console.log('left for Sanctum; the save:', JSON.stringify(await I()));
    await page.goto('https://sb.local/map2/index.html'); await enter('map2'); await frames(60);
    console.log('in Sanctum:', await on());
    await page.evaluate(() => window.__own.extract()); await page.waitForURL(/camp/, { timeout: 30000 }).catch(() => {}); console.log('out again; the save:', JSON.stringify(await I()));
  }

  if (PART === 'buy') {
    const F = 3.0;
    await seed(SAVE({ coins: 40000 })); await enter('market'); await frames(40);
    const S = () => page.evaluate(() => { const I = window.__ext.ih(); return I.coins + ' coins, owns: ' + (I.stash.map(s => s.k).join(' ') || 'nothing'); });
    const grabStock = async (key, side) => {
      const at = await page.evaluate((key) => { const e = window.__ext.mks.shop.filter(e => e.key === key)[0], t = e.th; return { p: t.com.clone().applyQuaternion(t.obj.quaternion).add(t.obj.position).toArray(), home: e.home.toArray() }; }, key);
      const T = await page.evaluate((p) => { let best = null, bd = 9; [[-4.45, -22.6, 3 * Math.PI / 4], [4.45, -22.6, -3 * Math.PI / 4], [-2.45, -22.6, -3 * Math.PI / 4], [2.45, -22.6, 3 * Math.PI / 4]].forEach(t => { const d = Math.hypot(p[0] - t[0], p[2] - t[1]); if (d < bd) { bd = d; best = t; } }); return best; }, at.p);
      await put(T[0] + Math.sin(T[2]) * 0.8, F + EYE, T[1] + Math.cos(T[2]) * 0.8); await page.evaluate((f) => { window.__xrg.yaw = f; }, T[2]); await frames(14);
      const m = await take(side, at.p); return m;
    };
    const ring = async (side) => {
      const b = await page.evaluate((i) => { const h = window.__xrg.hands[i]; let best = null, bd = 1e9; window.__ext.mks.bells.forEach(B => { const d = B.p.distanceTo(h.cur); if (d < bd) { bd = d; best = B; } }); return best.p.toArray(); }, side === 'left' ? 0 : 1);
      await page.evaluate((b) => { const h = window.__xrg.hands.filter(q => q.pgItem)[0] || window.__xrg.hands[1]; window.__ext.ring(h, window.__ext.mks.bells.filter(B => Math.abs(B.p.x - b[0]) < 0.01 && Math.abs(B.p.z - b[2]) < 0.01)[0]); }, b); await frames(20);
    };
    for (const [key, side] of [['knife:kitchen', 'right'], ['helmet:1', 'left'], ['shield:1', 'right'], ['att:grip', 'right'], ['att:scope2', 'left'], ['food:fruit', 'left'], ['knife:karambit', 'right']]) {
      const m = await grabStock(key, side); const hd = await holds(side === 'left' ? 0 : 1); await ring(side);
      console.log(key.padEnd(15), 'reach missed by', m.toFixed(3), '| in hand:', hd.padEnd(18), '| rang ->', await S());
      await btn(side, 'squeeze', 0); await rest(); await frames(40);
    }
    await page.screenshot({ path: path.join(outDir, 'bazaar_after.png') });
  }

  console.log('errors:', errors.length ? [...new Set(errors)].slice(0, 12).join('\n') : 'none');
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
