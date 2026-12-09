// node raids_vr.js <out dir> <part: wear | raid | die | left | lifts>  — "raids that count" in an emulated Quest 2: wearing a vest and a bag at camp, taking gear into Sanctum, the lifts, getting out, dying, leaving early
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
  for (const w of ['market', 'camp', 'map2']) await page.route('https://sb.local/' + w + '/**', r => r.fulfill({ contentType: 'text/html', body: fs.readFileSync('/home/claude/ext/out_' + w + '/index.html') }));
  await page.route('https://sb.local/seed', r => r.fulfill({ contentType: 'text/html', body: '<html><body>seed</body></html>' }));
  await page.route('https://sb.local/models/ape.glb', r => r.fulfill({ contentType: 'model/gltf-binary', body: fs.readFileSync('/home/claude/silverback-/models/ape.glb') }));
  const seed = async (save) => { await page.goto('https://sb.local/seed'); await page.evaluate((s) => localStorage.setItem('idolhands.save1', JSON.stringify(s)), save); };
  const frames = async (n) => { const f0 = await page.evaluate(() => window.__xrg.frames); await page.waitForFunction((t) => window.__xrg.frames >= t, f0 + n, { timeout: 300000 }); };
  const rest = () => page.evaluate(() => { ['left', 'right'].forEach(s => { const c = window.__dev.controllers[s]; c.position.set(s === 'left' ? -0.25 : 0.25, 1.45, -0.25); }); });
  const enter = async (site, query) => {          /* load a place and put the headset on (it has to be pressed again in every place, as on the real thing) */
    if (!page.url().includes('/' + site + '/')) await page.goto('https://sb.local/' + site + '/index.html' + (query || ''));
    await page.waitForSelector('.xr:not([hidden])', { timeout: 150000 });
    await page.waitForFunction(() => window.__ext && window.__ape && (window.__ape.ready || window.__ape.failed), null, { timeout: 90000 });
    await page.click('.xr');
    await page.waitForFunction(() => window.__xrg && window.__xrg.on && window.__xrg.aligned && window.__xrg.frames > 3, null, { timeout: 60000 });
    await rest(); await frames(20);
    await page.evaluate(() => { const W = window.__ext.EX.world; W.children.forEach(o => { const k = o.userData && o.userData.key; if (k === 'cFol' || k === 'cForest' || (o.material && o.material.type === 'ShaderMaterial' && !k)) o.visible = false; }); });
    await page.waitForFunction(() => window.__cr.ready, null, { timeout: 120000 });
  };
  const head = () => page.evaluate(() => window.__xr.state().head.map(v => +v.toFixed(2)));
  const put = (x, y, z) => page.evaluate(([x, y, z]) => { const X = window.__xrg, h = window.__xr.state().head, d = [x - h[0], y - h[1], z - h[2]]; X.pos.x += d[0]; X.pos.y += d[1]; X.pos.z += d[2]; X.vel.set(0, 0, 0); X.hands.forEach(q => { [q.cur, q.last, q.prev].forEach(v => { v.x += d[0]; v.y += d[1]; v.z += d[2]; }); }); }, [x, y, z]);
  const place = (side, w) => page.evaluate(([side, w]) => { const X = window.__xrg, c = Math.cos(X.yaw), s = Math.sin(X.yaw), dx = (w[0] - X.pos.x) / X.k, dz = (w[2] - X.pos.z) / X.k, d = window.__dev.controllers[side]; d.position.set(dx * c - dz * s, (w[1] - X.pos.y) / X.k, dx * s + dz * c); }, [side, w]);
  const nudge = (side, w) => page.evaluate(([side, w]) => { const X = window.__xrg, h = X.hands[side === 'left' ? 0 : 1], c = Math.cos(X.yaw), s = Math.sin(X.yaw), dx = (w[0] - h.cur.x) / X.k, dy = (w[1] - h.cur.y) / X.k, dz = (w[2] - h.cur.z) / X.k, d = window.__dev.controllers[side]; d.position.x += dx * c - dz * s; d.position.y += dy; d.position.z += dx * s + dz * c; return Math.hypot(w[0] - h.cur.x, w[1] - h.cur.y, w[2] - h.cur.z); }, [side, w]);
  const reachTo = async (side, w) => { await place(side, w); await frames(4); let e = 9; for (let i = 0; i < 6; i++) { e = await nudge(side, w); await frames(4); } return e; };
  const btn = (side, name, v) => page.evaluate(([side, name, v]) => window.__dev.controllers[side].updateButtonValue(name, v), [side, name, v]);
  const holds = (i) => page.evaluate((i) => { const h = window.__xrg.hands[i]; return h.pgGun ? 'gun ' + h.pgGun.def.id + ' (' + h.pgGun.ammo + ')' : h.pgItem ? h.pgItem.kind + ' ' + (h.pgItem.tier === undefined ? '' : h.pgItem.tier) : h.pgMag ? 'magazine ' + h.pgMag.kind + ' (' + h.pgMag.rounds + ')' : 'nothing'; }, i);
  const I = () => page.evaluate(() => { const S = JSON.parse(localStorage.getItem('idolhands.save1')); return { coins: S.coins, level: S.level, xp: S.xp, stash: S.stash.map(r => r.id + '=' + r.k + (r.n == null ? '' : '/' + r.n)).join(' '), carry: (S.carry || []).join(','), worn: JSON.stringify(S.worn), raid: S.raid ? S.raid.had.length : '-', last: JSON.stringify(S.last || null) }; });
  const W = () => page.evaluate(() => { const w = window.__wear; return { vest: w.vest ? 'Mk ' + (w.vest.tier + 1) : '-', bag: w.bag ? w.bag.size + ' ' + w.bag.items.length + '/' + w.bag.cap : '-', rig: w.rig ? 'on' : '-', pouches: window.__pg.slots.map(S => S.m ? S.m.kind + '(' + S.m.rounds + ')' : S.shells ? 'shells' : '.').join('') }; });
  const spots = () => page.evaluate(() => { const w = window.__wear; return { C: w.C.toArray(), B: w.B.toArray() }; });
  const toastNow = () => page.evaluate(() => { const t = document.querySelector('.toast, #toast'); return t ? t.textContent.trim().slice(0, 160) : (window.__xr && window.__xr.toast ? window.__xr.toast() : '?'); });
  /* a picture of you from outside (your own view can't show your back) */
  const outside = async (name, dx, dy, dz) => {
    const url = await page.evaluate(([dx, dy, dz]) => {
      const r = window.__ext.renderer, sc = window.__ext.scene, h = window.__xr.state().head, w = 720, hh = 620, cam = new THREE.PerspectiveCamera(40, w / hh, 0.05, 300), rt = new THREE.WebGLRenderTarget(w, hh), was = r.xr.enabled;
      cam.position.set(h[0] + dx, h[1] + dy, h[2] + dz); cam.lookAt(h[0], h[1] - 0.22, h[2]); cam.updateMatrixWorld(true);
      r.xr.enabled = false; r.setRenderTarget(rt); r.render(sc, cam); const px = new Uint8Array(w * hh * 4); r.readRenderTargetPixels(rt, 0, 0, w, hh, px); r.setRenderTarget(null); r.xr.enabled = was; rt.dispose();
      const c = document.createElement('canvas'); c.width = w; c.height = hh; const g = c.getContext('2d'), im = g.createImageData(w, hh);
      for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) { const a = ((hh - 1 - y) * w + x) * 4, b = (y * w + x) * 4; for (let q = 0; q < 3; q++) im.data[b + q] = px[a + q]; im.data[b + 3] = 255; }      /* (as the headset shows it: the game draws its colours straight) */
      g.putImageData(im, 0, 0); return c.toDataURL('image/png');
    }, [dx, dy, dz]);
    fs.writeFileSync(path.join(outDir, name + '.png'), Buffer.from(url.split(',')[1], 'base64'));
  };
  const EYE = 0.5;

  if (PART === 'wear') {      /* ---- the camp: a vest on, a bag on, pack it, take things back out, take the vest off and put it on again, stow a gun, ride off ---- */
    const F = 4.0;
    await seed(SAVE({ stash: [{ id: 'a1', k: 'gun:g17' }, { id: 'a2', k: 'mag:g17', n: 9 }, { id: 'a3', k: 'armor:2' }, { id: 'a4', k: 'bag:small' }, { id: 'a5', k: 'medkit' }, { id: 'a6', k: 'idol:wood' }, { id: 'a8', k: 'rig' }] }));
    await enter('camp');
    await put(-3.2, F + EYE, -5.9); await page.evaluate(() => { window.__xrg.yaw = 0; }); await frames(20);
    await page.waitForFunction(() => window.__ct.slots.filter(S => S.th).length >= 7, null, { timeout: 120000 }); await frames(20);
    console.log('storage laid out:', await page.evaluate(() => window.__ct.slots.filter(S => S.th).map(S => (S.th.def ? S.th.def.id : S.th.item ? S.th.kind + (S.th.tier === undefined ? '' : ':' + S.th.tier) : 'mag(' + S.th.rounds + ')')).join(' ')));
    const thingAt = (kind) => page.evaluate((kind) => { const S = window.__ct.slots.filter(S => S.th && (kind === 'gun' ? !!S.th.def : kind === 'mag' ? (!S.th.def && !S.th.item) : S.th.item && S.th.kind === kind))[0]; if (!S) return null; const t = S.th, v = t.def ? t.obj.position.clone() : t.item ? t.com.clone().applyQuaternion(t.obj.quaternion).add(t.obj.position) : t.obj.position.clone(); return v.toArray(); }, kind);
    const take = async (kind, side) => { const at = await thingAt(kind); if (!at) return 'not on the tray'; const hq = await head(); await place(side, [hq[0], hq[1] + 0.35, hq[2]]); await frames(4); await place(side, [at[0], at[1] + 0.3, at[2]]); await frames(5); const m = await reachTo(side, [at[0], at[1] + 0.07, at[2]]); await btn(side, 'squeeze', 1); await frames(8); await place(side, [at[0], at[1] + 0.4, at[2]]); await frames(6); return 'missed by ' + m.toFixed(3) + ', holds ' + await holds(side === 'left' ? 0 : 1); };
    const letGoAt = async (side, p) => { await place(side, p); await frames(8); await btn(side, 'squeeze', 0); await frames(14); await rest(); await frames(6); };
    console.log('the shop sells a rig:', await page.evaluate(() => { const M = window.__ext.mks, L = (M.shop || M.goods || M.entries || []).filter ? (M.shop || M.goods || M.entries || []) : Object.values(M.shop || {}); const e = L.filter(e => e.key === 'rig')[0]; return e ? JSON.stringify({ name: e.name, price: e.price, level: e.level, shelf: e.shelf }) : 'entry not found in ' + Object.keys(M).join(','); }));
    console.log('vest:', await take('armor', 'right')); let sp = await spots(); await letGoAt('right', sp.C);
    console.log('  let go at the chest ->', JSON.stringify(await W()));
    console.log('bag:', await take('bag', 'right')); sp = await spots(); await letGoAt('right', sp.B);
    console.log('  let go behind the shoulder ->', JSON.stringify(await W()));
    console.log('medkit:', await take('medkit', 'right')); sp = await spots(); await letGoAt('right', sp.B);
    console.log('  packed ->', JSON.stringify(await W()));
    console.log('wood idol:', await take('idol', 'left')); sp = await spots(); await letGoAt('left', sp.B);
    console.log('  packed ->', JSON.stringify(await W()), '| tray now:', await page.evaluate(() => window.__ct.slots.filter(S => S.th).length), 'things | save:', JSON.stringify(await I()));
    await frames(10); await outside('wear_front', 0.25, 0.15, 1.5); await outside('wear_back', -0.35, 0.2, -1.5); await outside('wear_side', 1.5, 0.1, 0.0);
    /* reach back and squeeze: the last thing packed (the wood idol) comes out; put it down in front */
    sp = await spots(); await place('right', sp.B); await frames(8); await btn('right', 'squeeze', 1); await frames(10);
    console.log('reached back and squeezed: holds', await holds(1), '|', JSON.stringify(await W()));
    const hq = await head(); await letGoAt('right', [hq[0] + 0.2, hq[1] - 0.1, hq[2] - 0.5]);
    console.log('  dropped it in front ->', JSON.stringify(await W()), '(it must not have been packed again)');
    /* a quick squeeze at the chest does nothing; a hold takes the vest off */
    sp = await spots(); await place('left', sp.C); await frames(8); await btn('left', 'squeeze', 1); await frames(2); await btn('left', 'squeeze', 0); await frames(6);
    console.log('quick squeeze at the chest:', JSON.stringify(await W()), 'holds', await holds(0));
    await btn('left', 'squeeze', 1); for (let i = 0; i < 12; i++) { await frames(6); if ((await holds(0)) !== 'nothing') break; }
    console.log('held grip at the chest: holds', await holds(0), '|', JSON.stringify(await W()));
    const hq2 = await head(); await place('left', [hq2[0] - 0.3, hq2[1] - 0.1, hq2[2] - 0.45]); await frames(8); sp = await spots(); await letGoAt('left', sp.C);
    console.log('  and on again ->', JSON.stringify(await W()));
    /* the G17: take it, let go at the chest (it stows; the vest must not swallow it), then the magazine into a slot by hand isn't needed: carry it in the other hand */
    console.log('G17:', await take('gun', 'right')); const hip = await page.evaluate(() => window.__pg.anchors.hip.toArray()); await place('right', hip); await frames(8); await btn('right', 'squeeze', 0); await frames(20); await rest(); await frames(6);
    console.log('  let go at the hip (a pistol\'s place) -> hip:', await page.evaluate(() => window.__pg.hip ? window.__pg.hip.def.id : '-'), '|', JSON.stringify(await W()));
    /* a magazine with no rig on: there's nowhere on you to put it. Then the rig on (let go at the chest), and the magazine into a pouch */
    console.log('magazine:', await take('mag', 'left')); let sl = await page.evaluate(() => window.__pg.anchors.slots[1].toArray()); await place('left', sl); await frames(8); await btn('left', 'squeeze', 0); await frames(14); await rest(); await frames(6);
    console.log('  let go at a pouch with no rig on ->', JSON.stringify(await W()), '(nothing may be in a pouch)');
    console.log('ammo rig:', await take('rig', 'right')); sp = await spots(); await letGoAt('right', sp.C); console.log('  let go at the chest ->', JSON.stringify(await W()));
    const mg = await page.evaluate(() => { const m = window.__pg.mags.filter(m => m.on !== false && m.kind === 'g17' && !m.shop && !m.hand && m.slot == null)[0]; return m ? m.obj.position.toArray() : null; });
    if (mg) { const hq4 = await head(); await place('left', [hq4[0], hq4[1] + 0.2, hq4[2]]); await frames(4); await place('left', [mg[0], mg[1] + 0.3, mg[2]]); await frames(5); await reachTo('left', [mg[0], mg[1] + 0.07, mg[2]]); await btn('left', 'squeeze', 1); await frames(8); console.log('picked the magazine up again: holds', await holds(0)); }
    sl = await page.evaluate(() => window.__pg.anchors.slots[1].toArray()); await place('left', [sl[0], sl[1] + 0.25, sl[2]]); await frames(5); await place('left', sl); await frames(8); await btn('left', 'squeeze', 0); await frames(14); await rest(); await frames(6);
    console.log('  let go at a pouch ->', JSON.stringify(await W()));
    /* a quick squeeze on a full pouch takes the magazine out; put it back; then a hold on the rig does nothing while it holds something */
    sl = await page.evaluate(() => window.__pg.anchors.slots[1].toArray()); await place('left', sl); await frames(8); await btn('left', 'squeeze', 1); await frames(8); console.log('squeezed the pouch: holds', await holds(0)); await btn('left', 'squeeze', 0); await frames(14);
    console.log('  and back in ->', JSON.stringify(await W()));
    sl = await page.evaluate(() => window.__pg.anchors.slots[3].toArray()); await place('right', sl); await frames(8); await btn('right', 'squeeze', 1); for (let i = 0; i < 12; i++) await frames(6); console.log('held grip on an empty pouch with a magazine still in another: holds', await holds(1), JSON.stringify(await W())); await btn('right', 'squeeze', 0); await rest(); await frames(6);
    await page.evaluate(() => window.__ext.leave());      /* (what the zipline does as it takes you; camp4_vr.js rides the real thing) */
    console.log('the save as you leave:', JSON.stringify(await I()));
  }

  const RAIDSAVE = () => SAVE({ stash: [{ id: 'a1', k: 'gun:g17', n: 12 }, { id: 'a2', k: 'mag:g17', n: 9 }, { id: 'a3', k: 'armor:2' }, { id: 'a4', k: 'bag:small' }, { id: 'a5', k: 'medkit' }, { id: 'a6', k: 'idol:wood' }, { id: 'a7', k: 'gun:ak47' }, { id: 'a8', k: 'rig' }], carry: ['a1', 'a2'], worn: { vest: 'a3', bag: 'a4', rig: 'a8', items: ['a5'] } });
  const arrive = async () => {
    await enter('map2', '?spawn=0'); await page.waitForFunction(() => window.__raid && window.__raid.before, null, { timeout: 120000 }); await frames(20);
    console.log('arrived in Sanctum: chest', await page.evaluate(() => window.__pg.chest ? window.__pg.chest.def.id + ' (' + window.__pg.chest.ammo + ' rounds)' : '-'), '| slots', await page.evaluate(() => window.__pg.slots.map(S => S.m ? S.m.kind + '(' + S.m.rounds + ')' : '-').join(' ')), '|', JSON.stringify(await W()), '| took in', await page.evaluate(() => Object.keys(window.__raid.came).join(',')), '| save:', JSON.stringify(await I()));
  };
  const loot = (key, dx) => page.evaluate(([key, dx]) => new Promise(res => { const h = window.__xr.state().head; window.__own.make(key, h[0] + dx, h[1] - 0.44, h[2] + 0.55, t => { if (t.item) t.state = 'rest'; res(t.item ? t.com.clone().applyQuaternion(t.obj.quaternion).add(t.obj.position).toArray() : t.obj.position.toArray()); }); }), [key, dx]);
  const grab = async (at, side) => { const hq = await head(); await place(side, [hq[0], hq[1] + 0.2, hq[2] + 0.3]); await frames(4); await place(side, [at[0], at[1] + 0.3, at[2]]); await frames(5); const m = await reachTo(side, [at[0], at[1] + 0.07, at[2]]); await btn(side, 'squeeze', 1); await frames(8); await place(side, [at[0], at[1] + 0.4, at[2]]); await frames(6); return 'missed by ' + m.toFixed(3) + ', holds ' + await holds(side === 'left' ? 0 : 1); };

  if (PART === 'raid') {      /* ---- into Sanctum with gear, a hit through the vest, loot into the bag and a hand, the lift (in, out, in again), out, and the news at camp ---- */
    await seed(RAIDSAVE()); await arrive();
    await page.screenshot({ path: path.join(outDir, 'raid_spawn.png') });
    await page.evaluate(() => window.__own.hurt(30)); await frames(4); console.log('a 30 hit through a Mk II vest leaves', await page.evaluate(() => +window.__hl.HL.hp.toFixed(1)), 'of 100 (23% off: 76.9)');
    await page.evaluate(() => { window.__hl.HL.hp = 100; });
    let at = await loot('idol:gold', 0.25); await frames(10); console.log('gold idol:', await grab(at, 'right')); let sp = await spots(); await place('right', sp.B); await frames(8); await btn('right', 'squeeze', 0); await frames(14); await rest(); await frames(6);
    console.log('  packed ->', JSON.stringify(await W()));
    at = await loot('idol:jade', -0.25); await frames(10); console.log('jade idol:', await grab(at, 'left'));
    at = await loot('idol:stone', 0.3); await frames(10); console.log('stone idol (will be left on the floor):', await grab(at, 'right')); const hq = await head(); await place('right', [hq[0] + 0.3, hq[1] - 0.2, hq[2] + 0.5]); await frames(6); await btn('right', 'squeeze', 0); await frames(10); await rest();
    /* the lift in the north end */
    const L = await page.evaluate(() => window.__raid.lifts.map(l => ({ x: l.x, z: l.z, nx: l.nx, nz: l.nz, y: l.y, D: l.D })));
    console.log('lifts:', JSON.stringify(L));
    const l0 = L[0];
    await put(l0.x + l0.nx * 3.2, l0.y + EYE, l0.z + l0.nz * 3.2); await page.evaluate(() => { window.__xrg.yaw = 0; }); await frames(25); await page.screenshot({ path: path.join(outDir, 'lift_outside.png') });
    await put(l0.x + l0.nx * 0.8, l0.y + EYE, l0.z + l0.nz * 0.8); await frames(4);
    const t0 = Date.now(); let seen = [];
    for (let i = 0; i < 60; i++) { await frames(3); const r = await page.evaluate(() => ({ t: +window.__raid.t.toFixed(1), sec: window.__raid.sec, shut: +window.__raid.lifts[0].shut.toFixed(2) })); if (seen.indexOf(r.sec) < 0) seen.push(r.sec); if (r.t > 4.5) { console.log('in the lift:', JSON.stringify(r), 'counted', seen.join(' '), 'after', ((Date.now() - t0) / 1000).toFixed(0), 's of real time'); break; } }
    await page.screenshot({ path: path.join(outDir, 'lift_inside.png') });
    await put(l0.x + l0.nx * 3.0, l0.y + EYE, l0.z + l0.nz * 3.0); await frames(12);
    console.log('stepped out:', JSON.stringify(await page.evaluate(() => ({ t: +window.__raid.t.toFixed(1), shut: +window.__raid.lifts[0].shut.toFixed(2), out: window.__raid.out }))));
    await page.screenshot({ path: path.join(outDir, 'lift_reopening.png') });
    await put(l0.x + l0.nx * 0.8, l0.y + EYE, l0.z + l0.nz * 0.8); await frames(4);
    try { await page.waitForURL('**/camp/**', { timeout: 280000 }); console.log('the lift left: now at', page.url().replace('https://sb.local', '')); } catch (e) { console.log('never left:', JSON.stringify(await page.evaluate(() => ({ t: window.__raid.t, out: window.__raid.out })))); }
    console.log('the save after getting out:', JSON.stringify(await I()));
    await enter('camp'); await frames(60);
    console.log('back at camp: board key', await page.evaluate(() => window.__ct.board), '| news seen:', await page.evaluate(() => JSON.stringify(window.__ext.ih().last)), '| holding', await holds(0), '/', await holds(1), '| chest', await page.evaluate(() => window.__pg.chest ? window.__pg.chest.def.id + ' (' + window.__pg.chest.ammo + ')' : '-'), '|', JSON.stringify(await W()));
    await page.screenshot({ path: path.join(outDir, 'camp_back.png') });
    await put(-3.2, 4.0 + EYE, -5.9); await page.evaluate(() => { window.__xrg.yaw = 0; }); await frames(60);
    console.log('on the storage tray (worn and packed things must not be here):', await page.evaluate(() => window.__ct.slots.filter(S => S.th).map(S => S.th.owned + '=' + (S.th.def ? S.th.def.id : S.th.item ? S.th.kind + (S.th.tier === undefined ? '' : ':' + S.th.tier) : 'mag')).join(' ')));
  }

  if (PART === 'die') {       /* ---- dying: everything you took in and everything you found is gone; storage is safe ---- */
    await seed(RAIDSAVE()); await arrive();
    let at = await loot('idol:gold', 0.25); await frames(10); console.log('gold idol:', await grab(at, 'right')); let sp = await spots(); await place('right', sp.B); await frames(8); await btn('right', 'squeeze', 0); await frames(14); await rest(); await frames(6);
    console.log('  packed ->', JSON.stringify(await W()), '| save:', JSON.stringify(await I()));
    await page.evaluate(() => window.__own.hurt(1000));
    try { await page.waitForURL('**/camp/**', { timeout: 200000 }); console.log('died: now at', page.url().replace('https://sb.local', '')); } catch (e) { console.log('never went to camp'); }
    console.log('the save after dying:', JSON.stringify(await I()));
    await enter('camp'); await frames(50); console.log('at camp:', JSON.stringify(await W()), '| chest', await page.evaluate(() => window.__pg.chest ? window.__pg.chest.def.id : '-'), '| news', await page.evaluate(() => JSON.stringify(window.__ext.ih().last)));
    await page.screenshot({ path: path.join(outDir, 'camp_dead.png') });
  }

  if (PART === 'left') {      /* ---- the page closes mid-raid: what you took in is back in storage, what you found stayed behind ---- */
    await seed(RAIDSAVE()); await arrive();
    let at = await loot('idol:gold', 0.25); await frames(10); console.log('gold idol:', await grab(at, 'right')); let sp = await spots(); await place('right', sp.B); await frames(8); await btn('right', 'squeeze', 0); await frames(14); await rest(); await frames(6);
    console.log('  packed ->', JSON.stringify(await W()), '| save:', JSON.stringify(await I()));
    await page.goto('https://sb.local/camp/index.html'); await page.waitForSelector('.xr:not([hidden])', { timeout: 150000 });
    console.log('opened the camp instead: save', JSON.stringify(await I()));
    await enter('camp'); await frames(50); console.log('at camp:', JSON.stringify(await W()), '| news', await page.evaluate(() => JSON.stringify(window.__ext.ih().last)));
  }

  if (PART === 'zip') {       /* ---- the last step of the camp's zipline: the countdown on the far deck ends, your gear is noted, and you leave for Sanctum ---- */
    await seed(SAVE({ stash: [{ id: 'a1', k: 'gun:ak47', n: 41 }, { id: 'a2', k: 'mag:ak47', n: 60 }, { id: 'a6', k: 'idol:wood' }, { id: 'a8', k: 'rig' }], carry: ['a1', 'a2'], worn: { vest: null, bag: null, rig: 'a8', items: [] } }));
    await enter('camp'); await page.waitForFunction(() => window.__pg.chest, null, { timeout: 120000 }); await frames(10);
    console.log('at camp: chest', await page.evaluate(() => window.__pg.chest.def.id + ' (' + window.__pg.chest.ammo + ')'), '| slots', await page.evaluate(() => window.__pg.slots.map(S => S.m ? S.m.kind + '(' + S.m.rounds + ')' : '-').join(' ')), '| save:', JSON.stringify(await I()));
    const D = await page.evaluate(() => { const C = window.__ext.camp, z = C.zips.filter(z => z.trolley)[0]; return { x: z.tree.x, z: z.tree.z, DT: z.DT, name: z.name }; });
    await put(D.x + 1.2, D.DT + EYE, D.z + 1.2); await frames(6);
    await page.evaluate(() => { const C = window.__ext.camp; C.dest = C.zips.filter(z => z.trolley)[0]; C.lastTick = 0; C.leaveAt = window.__xrg.time + 1.2; });
    try { await page.waitForURL('**/map2/**', { timeout: 200000 }); console.log('on the far deck (' + D.name + '): left for', page.url().replace('https://sb.local', '')); } catch (e) { console.log('never left:', JSON.stringify(await page.evaluate(() => ({ leaveAt: window.__ext.camp.leaveAt, t: window.__xrg.time })))); }
    console.log('the save as you leave:', JSON.stringify(await I()));
  }

  if (PART === 'rig') {       /* ---- the ammo rig: it only comes off empty, by a held grip on a pouch; and goes back on at the chest ---- */
    await seed(SAVE({ stash: [{ id: 'r1', k: 'rig' }, { id: 'm1', k: 'mag:ak47', n: 22 }], carry: ['m1'], worn: { vest: null, bag: null, rig: 'r1', items: [] } }));
    await enter('camp'); await put(-0.3, 4.0 + EYE, -6.6); await page.evaluate(() => { window.__xrg.yaw = 0; }); await frames(30);
    console.log('arrived:', JSON.stringify(await W()));
    const slot = (i) => page.evaluate((i) => window.__pg.anchors.slots[i].toArray(), i);
    const holdAt = async (side, p, n) => { const hq = await head(); await place(side, [hq[0], hq[1] - 0.1, hq[2] - 0.5]); await frames(5); await place(side, p); await frames(8); await btn(side, 'squeeze', 1); for (let i = 0; i < n; i++) await frames(6); };
    await holdAt('right', await slot(3), 14); console.log('held grip on an empty pouch while another holds a magazine: holds', await holds(1), '|', JSON.stringify(await W())); await btn('right', 'squeeze', 0); await rest(); await frames(8);
    await holdAt('left', await slot(0), 2); console.log('squeezed the full pouch: holds', await holds(0)); const hq = await head(); await place('left', [hq[0] - 0.5, hq[1] - 0.1, hq[2] - 1.0]); await frames(8); await btn('left', 'squeeze', 0); await frames(20); await rest(); await frames(6);
    console.log('  dropped it well away ->', JSON.stringify(await W()));
    await holdAt('right', await slot(3), 3); console.log('a short squeeze on an empty pouch: holds', await holds(1), '|', JSON.stringify(await W())); await btn('right', 'squeeze', 0); await rest(); await frames(8);
    await holdAt('right', await slot(3), 16); console.log('a long hold on an empty pouch, rig empty: holds', await holds(1), '|', JSON.stringify(await W()), '| save worn:', (await I()).worn);
    const hq2 = await head(); await place('right', [hq2[0] + 0.3, hq2[1] - 0.1, hq2[2] - 0.5]); await frames(8); const sp = await spots(); await place('right', sp.C); await frames(8); await btn('right', 'squeeze', 0); await frames(14); await rest(); await frames(6);
    console.log('  let go at the chest ->', JSON.stringify(await W()), '| save worn:', (await I()).worn);
  }

  if (PART === 'looks') {     /* ---- the ammo rig alone and on every vest, with magazines in it, from outside and in your own view looking down ---- */
    await seed(SAVE({ stash: [1, 2, 3, 4].map(n => ({ id: 'v' + n, k: 'armor:' + n })).concat([{ id: 'b1', k: 'bag:small' }, { id: 'b2', k: 'bag:big' }, { id: 'r1', k: 'rig' }, { id: 'm1', k: 'mag:ak47' }, { id: 'm2', k: 'mag:g17' }, { id: 'm3', k: 'mag:mp5' }]), carry: ['m1', 'm2', 'm3'], worn: { vest: null, bag: null, rig: 'r1', items: [] } }));
    await enter('camp'); await put(-0.3, 4.0 + EYE, -6.6); await page.evaluate(() => { window.__xrg.yaw = 0; }); await frames(30);
    const down = async (name, a) => { await page.evaluate((a) => { window.__pg.rigAlways = false; const q = window.__dev.quaternion; if (q.set) q.set(Math.sin(a / 2), 0, 0, Math.cos(a / 2)); else { q.x = Math.sin(a / 2); q.y = 0; q.z = 0; q.w = Math.cos(a / 2); } }, a || -1.15); await frames(14); await page.screenshot({ path: path.join(outDir, name + '.png') }); const sh = await page.evaluate(() => +window.__pg.rigShow.toFixed(2)); await page.evaluate(() => { window.__pg.rigAlways = true; const q = window.__dev.quaternion; if (q.set) q.set(0, 0, 0, 1); else { q.x = 0; q.y = 0; q.z = 0; q.w = 1; } }); await frames(8); return sh; };
    await page.evaluate(() => { window.__pg.rigAlways = true; }); await frames(8);      /* (for the pictures from outside: in your own view the pouches stay tucked away until you want them) */
    console.log('rig only:', JSON.stringify(await W())); await outside('rig_only_front', 0.3, 0.1, -0.95); await outside('rig_only_side', 0.95, 0.1, -0.3); console.log('your own view: glancing down 40 degrees, pouches shown', await down('own_glance_rig_only', -0.7), '| looking right down, shown', await down('own_down_rig_only'));
    for (const n of [1, 2, 3, 4]) {
      await page.evaluate((n) => { window.__wearOn.vest('v' + n, n - 1); }, n); await frames(6);
      console.log('Mk', n, JSON.stringify(await W())); await outside('mk' + n + '_front', 0.3, 0.1, -0.95); await outside('mk' + n + '_side', 0.95, 0.1, -0.3);
      if (n === 2 || n === 4) console.log('  your own view: glance', await down('own_glance_mk' + n, -0.7), '| right down', await down('own_down_mk' + n));
    }
    await page.screenshot({ path: path.join(outDir, 'own_view_ahead.png') });
  }

  if (PART === 'lifts') {     /* ---- a look at each lift, open and half shut ---- */
    await seed(SAVE({})); await enter('map2', '?spawn=0'); await frames(20);
    const L = await page.evaluate(() => window.__raid.lifts.map(l => ({ x: l.x, z: l.z, nx: l.nx, nz: l.nz, y: l.y })));
    for (let i = 0; i < L.length; i++) {
      const l = L[i], yaw = Math.atan2(l.nx, l.nz);      /* stand out in front, looking back at it */
      await put(l.x + l.nx * 4.2 + l.nz * 0.9, l.y + EYE + 0.5, l.z + l.nz * 4.2 - l.nx * 0.9);
      await page.evaluate(([l]) => { const X = window.__xrg, f = new THREE.Vector3(0, 0, -1).applyQuaternion(X.headQ); X.yaw += Math.atan2(-l.nx, -l.nz) - Math.atan2(f.x * Math.cos(X.yaw) + f.z * Math.sin(X.yaw), -f.x * Math.sin(X.yaw) + f.z * Math.cos(X.yaw)); }, [l]);
      await put(l.x + l.nx * 4.2 + l.nz * 0.9, l.y + EYE + 0.5, l.z + l.nz * 4.2 - l.nx * 0.9); await frames(25);
      console.log('lift', i, 'at', l.x, l.y, l.z, 'draw calls', await page.evaluate(() => window.__ext.renderer.info.render.calls)); await page.screenshot({ path: path.join(outDir, 'lift' + i + '_open.png') });
      /* step in, let the gates draw half shut and then nearly shut, and look at them from outside and from inside */
      await put(l.x + l.nx * 0.8, l.y + EYE, l.z + l.nz * 0.8); await frames(3);
      for (const [nm, t] of [['half', 4.6], ['shut', 9.3]]) {
        await page.evaluate((t) => { window.__raid.t = t; }, t); await frames(3);
        await outside('lift' + i + '_' + nm, l.nx * 3.6 + l.nz * 0.8, 0.45, l.nz * 3.6 - l.nx * 0.8);
        if (nm === 'shut') { await page.evaluate(([l]) => { const X = window.__xrg, f = new THREE.Vector3(0, 0, -1).applyQuaternion(X.headQ); X.yaw += Math.atan2(l.nx, l.nz) - Math.atan2(f.x * Math.cos(X.yaw) + f.z * Math.sin(X.yaw), -f.x * Math.sin(X.yaw) + f.z * Math.cos(X.yaw)); window.__raid.t = 9.3; }, [l]); await put(l.x + l.nx * 0.5, l.y + EYE, l.z + l.nz * 0.5); await page.evaluate(() => { window.__raid.t = 9.3; }); await frames(2); await page.screenshot({ path: path.join(outDir, 'lift' + i + '_from_inside.png') }); }
      }
      await put(l.x + l.nx * 4.2, l.y + EYE, l.z + l.nz * 4.2); await frames(3);
    }
  }
  console.log('errors:', errors.length ? [...new Set(errors)].slice(0, 10).join('\n') : 'none'); await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
