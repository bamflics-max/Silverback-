// node shop_vr.js <out dir> <part: sell | buy | views>  — the bazaar's shop in an emulated Quest 2: open the practice crate, sell on the scale, buy at a bell, level gates, unpaid goods, selling back
const path = require('path'), fs = require('fs'); const { chromium } = require('playwright');
const [,, outDir, PART] = process.argv, NM = '/home/claude/silverback/node_modules';
const IWER = fs.readFileSync('/home/claude/xrtest/node_modules/iwer/build/iwer.min.js', 'utf8');
(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 1100, height: 620 }, ignoreHTTPSErrors: true })).newPage(), errors = [];
  page.on('pageerror', e => errors.push('PAGEERROR ' + e.message + ' ' + (e.stack || '').split('\n').slice(0, 3).join(' | ')));
  page.on('console', m => { if (m.type() === 'error' && !/GPU stall|GL Driver|Failed to load resource/.test(m.text())) errors.push('console: ' + m.text().slice(0, 300)); });
  await page.addInitScript({ content: IWER + '\n;(function(){ window.__xrtest = true; var d = new IWER.XRDevice(IWER.metaQuest2); d.installRuntime({ forceInstall: true }); d.position.set(0, 1.6, 0); window.__dev = d; })();' });
  await page.route('**/cdnjs.cloudflare.com/**', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(NM + '/three/build/three.min.js') }));
  await page.route('**/fonts.googleapis.com/**', r => r.fulfill({ contentType: 'text/css', body: '' })); await page.route('**/fonts.gstatic.com/**', r => r.abort());
  await page.route('https://sb.local/market/**', r => r.fulfill({ contentType: 'text/html', body: fs.readFileSync('/home/claude/ext/out_market/index.html') }));
  await page.route('https://sb.local/camp/**', r => r.fulfill({ contentType: 'text/html', body: '<html><body>camp stub</body></html>' }));
  await page.route('https://sb.local/models/ape.glb', r => r.fulfill({ contentType: 'model/gltf-binary', body: fs.readFileSync('/home/claude/silverback-/models/ape.glb') }));
  await page.goto('https://sb.local/market/index.html');
  await page.waitForSelector('.xr:not([hidden])', { timeout: 150000 });
  await page.waitForFunction(() => window.__ext && window.__ape && (window.__ape.ready || window.__ape.failed), null, { timeout: 90000 });
  await page.click('.xr');
  try { await page.waitForFunction(() => window.__xrg && window.__xrg.on && window.__xrg.aligned && window.__xrg.frames > 3, null, { timeout: 60000 }); }
  catch (e) { console.log('never got into VR'); console.log(errors.slice(0, 8).join('\n')); await browser.close(); return; }
  const frames = async (n) => { const f0 = await page.evaluate(() => window.__xrg.frames); await page.waitForFunction((t) => window.__xrg.frames >= t, f0 + n, { timeout: 240000 }); };
  const rest = () => page.evaluate(() => { ['left', 'right'].forEach(s => { const c = window.__dev.controllers[s]; c.position.set(s === 'left' ? -0.25 : 0.25, 1.45, -0.25); }); });
  await rest(); await frames(30);
  const head = () => page.evaluate(() => window.__xr.state().head.map(v => +v.toFixed(2)));
  const put = (x, y, z) => page.evaluate(([x, y, z]) => { const X = window.__xrg, h = window.__xr.state().head, d = [x - h[0], y - h[1], z - h[2]]; X.pos.x += d[0]; X.pos.y += d[1]; X.pos.z += d[2]; X.vel.set(0, 0, 0); X.hands.forEach(q => { [q.cur, q.last, q.prev].forEach(v => { v.x += d[0]; v.y += d[1]; v.z += d[2]; }); }); }, [x, y, z]);
  const place = (side, w) => page.evaluate(([side, w]) => { const X = window.__xrg, c = Math.cos(X.yaw), s = Math.sin(X.yaw), dx = (w[0] - X.pos.x) / X.k, dz = (w[2] - X.pos.z) / X.k, d = window.__dev.controllers[side]; d.position.set(dx * c - dz * s, (w[1] - X.pos.y) / X.k, dx * s + dz * c); }, [side, w]);
  const nudge = (side, w) => page.evaluate(([side, w]) => { const X = window.__xrg, h = X.hands[side === 'left' ? 0 : 1], c = Math.cos(X.yaw), s = Math.sin(X.yaw), dx = (w[0] - h.cur.x) / X.k, dy = (w[1] - h.cur.y) / X.k, dz = (w[2] - h.cur.z) / X.k, d = window.__dev.controllers[side]; d.position.x += dx * c - dz * s; d.position.y += dy; d.position.z += dx * s + dz * c; return Math.hypot(w[0] - h.cur.x, w[1] - h.cur.y, w[2] - h.cur.z); }, [side, w]);
  const reachTo = async (side, w) => { await place(side, w); await frames(4); let e = 9; for (let i = 0; i < 6; i++) { e = await nudge(side, w); await frames(4); } return e; };
  const btn = (side, name, v) => page.evaluate(([side, name, v]) => window.__dev.controllers[side].updateButtonValue(name, v), [side, name, v]);
  const hand = (i) => page.evaluate((i) => window.__xrg.hands[i].cur.toArray().map(v => +v.toFixed(2)), i);
  const S = () => page.evaluate(() => { const M = window.__ext.mks, I = window.__ext.ih(); return { coins: I.coins, stash: I.stash.map(s => s.k).join(' '), pan: Math.round(M.value), inPan: M.inPan.length, tilt: +M.tilt.toFixed(3), needle: Math.round(M.dial.deg), flying: Math.round(M.flying), coinsInAir: M.coins.length, away: M.shop.filter(e => e.away).map(e => e.key).join(' ') }; });
  const calls = () => page.evaluate(() => window.__ext.renderer.info.render.calls);
  const F = 3.0, EYE = 0.5;
  if (PART !== 'views') await page.evaluate(() => { const W = window.__ext.EX.world; W.children.forEach(o => { const k = o.userData && o.userData.key; if (k === 'cFol' || k === 'cForest' || (o.material && o.material.type === 'ShaderMaterial' && !k)) o.visible = false; }); });
  console.log('spawn head', JSON.stringify(await head()), 'calls', await calls());
  await page.waitForFunction(() => window.__cr.ready && window.__ext.mks.shop.every(e => e.th), null, { timeout: 120000 });
  await frames(80);
  console.log('at the gate: stock in', await page.evaluate(() => window.__ext.mks.shop.length), 'draw calls', await calls(), JSON.stringify(await S()));
  if (PART === 'views') { await put(0, -1.8 + EYE, 6); await page.evaluate(() => { window.__xrg.yaw = 0; }); await frames(30); console.log('courtyard, facing the temple: draw calls', await calls()); }
  if (PART === 'sell') {

  /* ---- up on the platform, in front of the practice crate ---- */
  await put(-3.75, F + EYE, -22.35); await page.evaluate(() => { window.__xrg.yaw = 0; }); await frames(40);
  console.log('by the crate: head', JSON.stringify(await head()), 'draw calls', await calls(), 'crate lid', await page.evaluate(() => { const c = window.__ext.mks.crate; return { a: +c.a.toFixed(2), open: c.open, things: c.things.filter(t => t.inCrate === c).length }; }));
  await page.screenshot({ path: path.join(outDir, 'crate_shut.png') });
  /* lift the lid: squeeze on its front edge, raise the hand up and back over the hinge */
  const lid = await page.evaluate(() => { const c = window.__ext.mks.crate; c.pivot.updateMatrixWorld(true); const p = c.pivot.localToWorld(new THREE.Vector3(0.2, c.Hl * 0.6, c.LW)), q = c.pivot.localToWorld(new THREE.Vector3(0.2, c.LW * 0.95, c.LW * 0.25)), r = c.pivot.localToWorld(new THREE.Vector3(0.2, c.LW * 0.9, -c.LW * 0.35)); return [p.toArray(), q.toArray(), r.toArray()]; });
  console.log('hand off the lid edge by', (await reachTo('right', lid[0])).toFixed(3)); await btn('right', 'squeeze', 1); await frames(6);
  await place('right', lid[1]); await frames(10); await place('right', lid[2]); await frames(10); await btn('right', 'squeeze', 0); await frames(40); await rest(); await frames(10);
  console.log('lid:', JSON.stringify(await page.evaluate(() => { const c = window.__ext.mks.crate; return { a: +c.a.toFixed(2), open: c.open }; })));
  await page.screenshot({ path: path.join(outDir, 'crate_open.png') });
  /* take things out of the crate and set them in the left pan */
  const carry = async (pick, label) => {
    const at = await page.evaluate((pick) => { const CR = window.__cr, PG = window.__pg, c = window.__ext.mks.crate; let t = null;
      if (pick === 'gun') t = PG.guns.filter(g => g.inCrate === c)[0]; else if (pick === 'mag') t = PG.mags.filter(m => m.inCrate === c)[0]; else t = CR.items.filter(i => i.inCrate === c && (pick === 'medkit' ? i.kind === 'medkit' : i.tier === pick))[0];
      if (!t) return null; const v = t.def ? t.mid.clone().applyQuaternion(t.obj.quaternion).add(t.obj.position) : t.item ? t.com.clone().applyQuaternion(t.obj.quaternion).add(t.obj.position) : t.obj.position.clone(); if (t.def) { v.x -= Math.sin(c.ry) * 0.06; v.z -= Math.cos(c.ry) * 0.06; } return v.toArray(); }, pick);      /* (a gun: its middle, a little toward the crate's back, away from the idols in front of it) */
    if (!at) { console.log(label, ': not in the crate'); return false; }
    await put(-3.75, F + EYE, -22.35); await frames(6);
    const hd = await head(); await place('right', [hd[0] + 0.1, hd[1] + 0.25, hd[2] - 0.2]); await frames(5); await place('right', [at[0], at[1] + 0.3, at[2]]); await frames(5);
    const miss = await reachTo('right', [at[0], at[1] + 0.09, at[2]]); await btn('right', 'squeeze', 1); await frames(8);      /* (not down into the crate's floor: a hand shoved into a floor throws you) */
    const held = await page.evaluate(() => { const h = window.__xrg.hands[1]; return h.pgGun ? 'gun ' + h.pgGun.def.id : h.pgItem ? h.pgItem.kind + ' ' + (h.pgItem.tier || '') : h.pgMag ? 'magazine ' + h.pgMag.kind : 'nothing'; });
    await place('right', [at[0], at[1] + 0.45, at[2]]); await frames(6);
    const pan = await page.evaluate(() => window.__ext.mks.pans[0]);
    await put(pan.x + 0.1, F + EYE, pan.z + 1.15); await frames(8);
    await place('right', [pan.x + (Math.random() - 0.5) * 0.5, pan.y + 0.28, pan.z + (Math.random() - 0.5) * 0.4]); await frames(10); await btn('right', 'squeeze', 0); await frames(70); await rest(); await frames(5);
    console.log((label + ':').padEnd(14), 'reach missed by', miss.toFixed(3), '| held', held.padEnd(16), '|', JSON.stringify(await S()));
    return true;
  };
  await carry('wood', 'wood idol');
  await page.screenshot({ path: path.join(outDir, 'pan_one.png') });
  await carry('mag', 'AK magazine'); await carry('gun', 'AK-47');
  /* the rest go in by themselves: dropped from just above the pan */
  await page.evaluate(() => { const c = window.__ext.mks.crate, P = window.__ext.mks.pans[0]; window.__cr.items.filter(i => i.inCrate === c && (i.kind === 'medkit' || i.tier !== 'wood')).forEach((it, n) => { it.inCrate = null; it.obj.visible = true; it.obj.position.set(P.x - 0.3 + n * 0.2, P.y + 0.25, P.z - 0.2 + (n % 2) * 0.3); it.state = 'free'; it.sleep = 0; it.vel.set(0, 0, 0); }); });
  await frames(70); console.log('stone, jade, gold, medkit dropped in:', JSON.stringify(await S()));
  await page.evaluate(() => { window.__xrg.yaw = 0.5; }); await frames(20); await page.screenshot({ path: path.join(outDir, 'pan_full.png') }); await page.evaluate(() => { window.__xrg.yaw = 0; });
  /* pull the lever */
  const lev = await page.evaluate(() => { const L = window.__ext.mks.lever, p = new THREE.Vector3(), k = new THREE.Vector3(); L.g.getWorldPosition(p); L.knob.getWorldPosition(k); return { p: p.toArray(), k: k.toArray() }; });
  await put(lev.p[0] + 0.05, F + EYE, lev.p[2] + 0.75); await frames(10);
  console.log('hand off the lever knob by', (await reachTo('right', lev.k)).toFixed(3)); await btn('right', 'squeeze', 1); await frames(6);
  console.log('lever in hand:', await page.evaluate(() => !!window.__ext.mks.lever.hand));
  for (const a of [0.3, 0.6, 0.9, 1.15, 1.3]) { await place('right', [lev.p[0], lev.p[1] + 0.42 * Math.cos(a), lev.p[2] + 0.42 * Math.sin(a)]); await frames(5); }
  console.log('pulled:', JSON.stringify(await page.evaluate(() => { const L = window.__ext.mks.lever; return { a: +L.a.toFixed(2), fired: L.fired }; })), JSON.stringify(await S()));
  await frames(12); await page.screenshot({ path: path.join(outDir, 'coins.png') });
  await btn('right', 'squeeze', 0); await rest(); await frames(150);
  console.log('after the coins land:', JSON.stringify(await S()), 'pouch shows', await page.evaluate(() => window.__ext.mks.pouch.shown), 'lever back at', await page.evaluate(() => +window.__ext.mks.lever.a.toFixed(2)));
  /* the crate fills again once it's shut empty */
  await page.evaluate(() => { const c = window.__ext.mks.crate; c.open = false; }); await frames(170);
  console.log('crate shut again: things inside', await page.evaluate(() => { const c = window.__ext.mks.crate; return c.things.filter(t => t.inCrate === c).length + ', lid ' + c.a.toFixed(2); }));

  }
  /* ---- the shop: take the G17 and ring the bench's bell ---- */
  const grabStock = async (key, side) => {
    const at = await page.evaluate((key) => { const e = window.__ext.mks.shop.filter(e => e.key === key)[0], t = e.th; const v = t.def ? t.obj.position.clone() : t.item ? t.com.clone().applyQuaternion(t.obj.quaternion).add(t.obj.position) : t.obj.position.clone(); return { p: v.toArray(), side: e.side || 0, xa: e.xa || 0 }; }, key);
    if (at.side) await put(at.xa - at.side * 0.45, F + EYE, at.p[2]); else await put(at.p[0], F + EYE, at.p[2] + 0.95);
    await page.evaluate((s) => { window.__xrg.yaw = s > 0 ? -Math.PI / 2 : s < 0 ? Math.PI / 2 : 0; }, at.side); await frames(12);
    const hd = await head(); await place(side, [hd[0], hd[1] + 0.3, hd[2]]); await frames(4); await place(side, [at.p[0], at.p[1] + 0.3, at.p[2]]); await frames(5);
    const miss = await reachTo(side, [at.p[0], at.p[1] + 0.07, at.p[2]]); await btn(side, 'squeeze', 1); await frames(8);
    await place(side, [at.p[0], at.p[1] + 0.4, at.p[2]]); await frames(6);
    return miss;
  };
  const ringNearest = async (side) => {
    const b = await page.evaluate((i) => { const h = window.__xrg.hands[i]; let best = null, bd = 1e9; window.__ext.mks.bells.forEach(B => { const d = B.p.distanceTo(h.cur); if (d < bd) { bd = d; best = B; } }); return best.p.toArray(); }, side === 'left' ? 0 : 1);
    await put(b[0] + (Math.abs(b[0]) > 4 ? -Math.sign(b[0]) * 0.5 : 0), F + EYE, b[2] + (Math.abs(b[0]) > 4 ? 0 : 0.9)); await frames(10);
    const other = side === 'left' ? 'right' : 'left';
    const dbg = async (w) => { if (PART === 'bag') console.log('    ', w, 'head', JSON.stringify(await head()), await page.evaluate((i) => { const h = window.__xrg.hands[i], r = v => v.toArray().map(x => +x.toFixed(2)).join(','); return 'cur ' + r(h.cur) + ' last ' + r(h.last) + ' coll ' + h.coll; }, other === 'left' ? 0 : 1)); };
    await dbg('standing');
    const hq = await head(); await place(other, [hq[0] + (other === 'left' ? -0.2 : 0.2), hq[1] + 0.4, hq[2] - 0.1]); await frames(5);      /* up first: a hand swung straight across would catch the counter's edge and shove you back */
    await place(other, [b[0], b[1] + 0.45, b[2]]); await frames(6); await dbg('above'); await place(other, [b[0], b[1] + 0.02, b[2]]); await frames(8); await dbg('down'); await place(other, [b[0], b[1] + 0.5, b[2]]); await frames(6); await dbg('up');      /* a slap down onto the bell's top, then away */
  };
  let miss = 0; if (PART === 'buy') {
  miss = await grabStock('gun:g17', 'right');
  console.log('G17: reach missed by', miss.toFixed(3), '| in hand', await page.evaluate(() => { const g = window.__xrg.hands[1].pgGun; return g ? g.def.id + ' ammo ' + g.ammo + ' shop ' + g.shop : 'nothing'; }), JSON.stringify(await S()));
  await page.screenshot({ path: path.join(outDir, 'g17_held.png') });
  await ringNearest('right'); await frames(30);
  console.log('rang the bell:', JSON.stringify(await S()), '| gun now', await page.evaluate(() => { const g = window.__xrg.hands[1].pgGun; return g ? 'ammo ' + g.ammo + ', owned ' + !!g.owned + ', shop ' + g.shop : 'not held'; }), '| a new G17 on the bench:', await page.evaluate(() => { const e = window.__ext.mks.shop.filter(e => e.key === 'gun:g17')[0]; return !!e.th && e.th.state; }));
  await page.screenshot({ path: path.join(outDir, 'bought.png') });
  /* its magazine, with the left hand, bought too */
  miss = await grabStock('mag:g17', 'left');
  console.log('G17 magazine: missed by', miss.toFixed(3), 'in hand', await page.evaluate(() => { const m = window.__xrg.hands[0].pgMag; return m ? m.kind + ' rounds ' + m.rounds + ' shop ' + m.shop : 'nothing'; }));
  await ringNearest('left'); await frames(30); console.log('rang:', JSON.stringify(await S()));
  const pan0 = await page.evaluate(() => window.__ext.mks.pans[0]);
  await put(pan0.x + 0.1, F + EYE, pan0.z + 1.15); await page.evaluate(() => { window.__xrg.yaw = 0; }); await frames(10);
  await place('left', [pan0.x - 0.3, pan0.y + 0.3, pan0.z + 0.1]); await frames(10); await btn('left', 'squeeze', 0); await frames(50);
  console.log('own magazine in the pan:', JSON.stringify(await S()));
  /* sell the G17 back on the scale: half price */
  const pan = await page.evaluate(() => window.__ext.mks.pans[0]);
  await put(pan.x + 0.1, F + EYE, pan.z + 1.15); await page.evaluate(() => { window.__xrg.yaw = 0; }); await frames(10);
  await place('right', [pan.x, pan.y + 0.3, pan.z]); await frames(10); await btn('right', 'squeeze', 0); await frames(80); await rest();
  console.log('own G17 in the pan:', JSON.stringify(await S()));
  await page.evaluate(() => window.__ext.sell()); await frames(150);
  console.log('sold it back:', JSON.stringify(await S()));

  /* ---- level gate: the AWP ---- */
  await page.evaluate(() => { window.__ext.ih().coins = 500000; });
  miss = await grabStock('gun:awp', 'right'); await ringNearest('right'); await frames(20);
  console.log('AWP at level 1 with 500,000 coins:', JSON.stringify(await S()), '| toast:', await page.evaluate(() => { const t = document.querySelector('.toast, #toast'); return t ? t.textContent : (window.__xrg.toast ? JSON.stringify(window.__xrg.toast) : '?'); }));
  /* ---- unpaid goods can't leave the platform ---- */
  await put(0, F + EYE, -21.0); await frames(20);
  console.log('walked off with it:', await page.evaluate(() => { const h = window.__xrg.hands[1], e = window.__ext.mks.shop.filter(e => e.key === 'gun:awp')[0]; return 'in hand ' + (h.pgGun ? h.pgGun.def.id : 'nothing') + ', AWP ' + e.th.state + ' at ' + e.th.obj.position.toArray().map(v => v.toFixed(2)).join(',') + ', away ' + e.away; }));
  await btn('right', 'squeeze', 0); await rest(); await frames(10);
  /* ---- not enough coins ---- */
  await page.evaluate(() => { window.__ext.ih().coins = 100; });
  miss = await grabStock('medkit', 'right'); console.log('medkit: missed by', miss.toFixed(3), 'in hand', await page.evaluate(() => { const i = window.__xrg.hands[1].pgItem; return i ? i.kind : 'nothing'; }));
  await ringNearest('right'); await frames(20); console.log('medkit with 100 coins:', JSON.stringify(await S()));
  await btn('right', 'squeeze', 0); await rest(); await frames(75);
  console.log('let go of it: back home?', await page.evaluate(() => { const e = window.__ext.mks.shop.filter(e => e.key === 'medkit')[0]; return 'away ' + e.away + ', ' + e.th.state + ', off home by ' + e.th.obj.position.distanceTo(e.home).toFixed(3); }));
  /* ---- a vest and a bag, with coins ---- */
  await page.evaluate(() => { window.__ext.ih().coins = 30000; });
  miss = await grabStock('armor:1', 'right'); await ringNearest('right'); await frames(20); console.log('vest Mk I:', JSON.stringify(await S()));
  await btn('right', 'squeeze', 0); await rest(); await frames(60);
  miss = await grabStock('bag:small', 'right'); await ringNearest('right'); await frames(20); console.log('small bag:', JSON.stringify(await S()));
  await btn('right', 'squeeze', 0); await rest(); await frames(60);
  }
  if (PART === 'refill') {      /* the practice crate: where its things lie, and that it shuts and fills itself again once you've walked off */
    await put(-3.75, F + EYE, -22.35); await frames(20);
    const where = () => page.evaluate(() => { const c = window.__ext.mks.crate, PG = window.__pg, CR = window.__cr, r = v => v.toArray().map(x => +x.toFixed(2)).join(','), B = new THREE.Box3(), out = { crate: [c.x, c.y0, c.z].join(','), lid: +c.a.toFixed(2), open: c.open, inside: c.things.filter(t => t.inCrate === c).length };
      PG.mags.filter(m => m.inCrate === c).forEach(m => { m.obj.updateMatrixWorld(true); B.setFromObject(m.obj); out.mag = 'origin ' + r(m.obj.position) + ' middle ' + r(B.getCenter(new THREE.Vector3())) + ' rounds ' + m.rounds; });
      PG.guns.filter(g => g.inCrate === c).forEach(g => { out.gun = g.def.id + ' at ' + r(g.obj.position); }); out.items = CR.items.filter(i => i.inCrate === c).map(i => (i.tier || i.kind)).join(' '); return out; });
    console.log('shut, full:', JSON.stringify(await where()));
    await page.evaluate(() => { const c = window.__ext.mks.crate; c.open = true; const it = window.__cr.items.filter(i => i.inCrate === c && i.tier === 'gold')[0]; window.__cr.items.splice(window.__cr.items.indexOf(it), 1); it.obj.parent.remove(it.obj); it.inCrate = null; }); await frames(40);
    console.log('opened, the gold idol taken:', JSON.stringify(await where()));
    await put(4.2, F + EYE, -26.4); await frames(140);
    console.log('after walking to the far bench:', JSON.stringify(await where()));
  }
  if (PART === 'bag') {
    await page.evaluate(() => { window.__ext.ih().coins = 30000; });
    for (const key of ['bag:small', 'bag:big']) {
      const m = await grabStock(key, 'right');
      console.log(key, 'missed by', m.toFixed(3), 'right hand holds', await page.evaluate(() => { const h = window.__xrg.hands[1]; return h.pgItem ? h.pgItem.kind + ':' + h.pgItem.tier + ' shop=' + h.pgItem.shop : h.pgGun ? 'gun' : h.pgMag ? 'mag' : 'nothing'; }), 'away', (await S()).away);
      await ringNearest('right'); await frames(20);
      console.log('  after the bell:', JSON.stringify(await S()), 'rings so far', await page.evaluate(() => window.__ext.mks.rang || 0), JSON.stringify(await page.evaluate(() => window.__ext.mks.lastRing || null)), 'hands', JSON.stringify(await hand(0)), JSON.stringify(await hand(1)), 'bells', await page.evaluate(() => JSON.stringify(window.__ext.mks.bells.map(B => B.p.toArray().map(v => +v.toFixed(2))))), 'right holds', await page.evaluate(() => { const h = window.__xrg.hands[1]; return h.pgItem ? h.pgItem.kind : 'nothing'; }));
      await btn('right', 'squeeze', 0); await rest(); await frames(50);
    }
  }
  /* ---- views and draw calls from where you'd stand ---- */
  if (PART === 'views')
  for (const v of [['facing the counter', 0, -25.6, 0], ['facing the west bench', -3.9, -26.4, Math.PI / 2], ['facing the east bench', 3.9, -26.4, -Math.PI / 2], ['at the scale', -1.2, -23.2, 0.25]]) {
    await put(v[1], F + EYE, v[2]); await page.evaluate((y) => { window.__xrg.yaw = y; }, v[3]); await frames(25);
    console.log(v[0].padEnd(24), 'draw calls', await calls(), 'head', JSON.stringify(await head())); await page.screenshot({ path: path.join(outDir, 'view_' + v[0].replace(/ /g, '_') + '.png') });
  }
  console.log('save:', await page.evaluate(() => localStorage.getItem('idolhands.save1')));
  console.log('errors:', errors.length ? [...new Set(errors)].slice(0, 10).join('\n') : 'none'); await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
