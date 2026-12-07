// node map2_vr.js <site dir> <out dir> [spawn]  — map two in an emulated Quest 2: spawn, then drop into each room and check you stand on its floor
const path = require('path'), fs = require('fs'); const { chromium } = require('playwright');
const [,, siteDir, outDir, sp] = process.argv, NM = '/home/claude/silverback/node_modules';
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
  await page.route('https://sb.local/map2/**', r => r.fulfill({ contentType: 'text/html', body: fs.readFileSync(path.join(siteDir, 'map2', 'index.html')) }));
  await page.route('https://sb.local/camp/**', r => r.fulfill({ contentType: 'text/html', body: '<html><body>camp stub</body></html>' }));
  await page.route('https://sb.local/models/ape.glb', r => r.fulfill({ contentType: 'model/gltf-binary', body: fs.readFileSync(path.join(siteDir, 'models', 'ape.glb')) }));
  await page.goto('https://sb.local/map2/index.html' + (sp ? '?spawn=' + sp : ''));
  await page.waitForSelector('.xr:not([hidden])', { timeout: 150000 });
  await page.waitForFunction(() => window.__ext && window.__ape && (window.__ape.ready || window.__ape.failed), null, { timeout: 90000 });
  await page.click('.xr');
  try { await page.waitForFunction(() => window.__xrg && window.__xrg.on && window.__xrg.aligned && window.__xrg.frames > 3, null, { timeout: 60000 }); }
  catch (e) { console.log('never got into VR'); console.log(errors.slice(0, 8).join('\n')); await browser.close(); return; }
  const frames = async (n) => { const f0 = await page.evaluate(() => window.__xrg.frames); await page.waitForFunction((t) => window.__xrg.frames >= t, f0 + n, { timeout: 180000 }); };
  await page.evaluate(() => { ['left', 'right'].forEach(s => { const c = window.__dev.controllers[s]; c.position.set(s === 'left' ? -0.25 : 0.25, 1.45, -0.25); }); });
  await frames(30);
  const head = () => page.evaluate(() => window.__xr.state().head.map(v => +v.toFixed(2)));
  console.log('spawn', await page.evaluate(() => window.__m2spawn), 'of', await page.evaluate(() => window.__ext.spawns.length), 'head', JSON.stringify(await head()));
  await page.screenshot({ path: path.join(outDir, 'spawn.png') });
  const put = (x, y, z) => page.evaluate(([x, y, z]) => { const X = window.__xrg, h = window.__xr.state().head, d = [x - h[0], y - h[1], z - h[2]]; X.pos.x += d[0]; X.pos.y += d[1]; X.pos.z += d[2]; X.vel.set(0, 0, 0); X.hands.forEach(q => { [q.cur, q.last, q.prev].forEach(v => { v.x += d[0]; v.y += d[1]; v.z += d[2]; }); }); }, [x, y, z]);
  const place = (side, w) => page.evaluate(([side, w]) => { const X = window.__xrg, c = Math.cos(X.yaw), s = Math.sin(X.yaw), dx = (w[0] - X.pos.x) / X.k, dz = (w[2] - X.pos.z) / X.k, d = window.__dev.controllers[side]; d.position.set(dx * c - dz * s, (w[1] - X.pos.y) / X.k, dx * s + dz * c); }, [side, w]);
  const nudge = (side, w) => page.evaluate(([side, w]) => { const X = window.__xrg, h = X.hands[side === 'left' ? 0 : 1], c = Math.cos(X.yaw), s = Math.sin(X.yaw), dx = (w[0] - h.cur.x) / X.k, dy = (w[1] - h.cur.y) / X.k, dz = (w[2] - h.cur.z) / X.k, d = window.__dev.controllers[side]; d.position.x += dx * c - dz * s; d.position.y += dy; d.position.z += dx * s + dz * c; return Math.hypot(w[0] - h.cur.x, w[1] - h.cur.y, w[2] - h.cur.z); }, [side, w]);
  const reachTo = async (side, w) => { await place(side, w); await frames(4); let e = 9; for (let i = 0; i < 6; i++) { e = await nudge(side, w); await frames(4); } return e; };
  const btn = (side, name, v) => page.evaluate(([side, name, v]) => window.__dev.controllers[side].updateButtonValue(name, v), [side, name, v]);
  const rest = () => page.evaluate(() => { ['left', 'right'].forEach(s => { const c = window.__dev.controllers[s]; c.position.set(s === 'left' ? -0.25 : 0.25, 1.45, -0.25); }); });
  const st = () => page.evaluate(() => { const K = window.__kp.KP, H = window.__hl.HL; return { kp: K.state, hp: Math.round(K.hp) + '/' + K.max, at: [+K.x.toFixed(2), +K.z.toFixed(2)], me: Math.round(H.hp), dead: H.dead, sph: K.sph.length, gun: !!K.gun }; });
  await page.waitForFunction(() => window.__kp && window.__kp.KP.state === 'sleep', null, { timeout: 60000 });
  const F = -10;
  console.log('asleep:', JSON.stringify(await st()));
  await rest(); await put(0.62, F + 0.6 + 0.44, -5.4); await page.evaluate(() => { window.__xrg.yaw = Math.PI / 2; }); await frames(30);
  console.log('on the altar, head at', JSON.stringify(await head()));
  const idol = await page.evaluate(() => { const o = window.__kp.KP.idol; o.obj.updateMatrixWorld(true); const c = o.com.clone().applyMatrix4(o.obj.matrixWorld); return [c.x, c.y, c.z]; });
  const hd0 = await head(); await place('right', [hd0[0] - 0.1, hd0[1] + 0.6, hd0[2]]); await frames(6); await place('right', [idol[0], idol[1] + 0.3, idol[2]]); await frames(6);      /* up first, then over the pedestal, then down onto the idol */
  const miss = await reachTo('right', idol); console.log('hand off the idol by', miss.toFixed(3)); await btn('right', 'squeeze', 1); await frames(8);
  console.log('grabbed the idol:', await page.evaluate(() => !!window.__kp.KP.idol.hand), JSON.stringify(await st()), 'idol at', idol.map(v => v.toFixed(2)).join(','), 'hand', await page.evaluate(() => window.__xrg.hands[1].cur.toArray().map(v => v.toFixed(2)).join(',')));
  await frames(90); console.log('after waking:', JSON.stringify(await st()));
  await page.screenshot({ path: path.join(outDir, 'awake.png') });
  await btn('right', 'squeeze', 0); await rest(); await put(0, F + 0.44, 5.5); await page.evaluate(() => { window.__xrg.yaw = 0; });
  for (let i = 0; i < 8; i++) { await frames(30); const s1 = await st(); if (s1.me < 100) { console.log('he shot you:', JSON.stringify(s1)); break; } if (i === 7) console.log('no shot hit in 240 frames:', JSON.stringify(s1)); }
  await page.screenshot({ path: path.join(outDir, 'shooting.png') });
  const kpAt = await page.evaluate(() => [window.__kp.KP.x, window.__kp.KP.z]);
  await page.evaluate(() => { window.__hl.HL.hp = 100; }); await put(kpAt[0], F + 0.44, kpAt[1] + 2.2); const before = await st();
  for (let i = 0; i < 8; i++) { await frames(20); const s2 = await st(); if (s2.me < before.me) { console.log('hit up close:', JSON.stringify(s2), 'head', JSON.stringify(await head())); break; } if (i === 7) console.log('no slam:', JSON.stringify(s2)); }
  await page.screenshot({ path: path.join(outDir, 'close.png') });
  await page.evaluate(() => { window.__kp.KP.cool = 999; window.__kp.KP.state = 'hunt'; const H = window.__hl.HL; H.dead = false; H.hp = 40; }); await put(-6.8, F + 0.44, 7.0); await frames(10);
  await btn('right', 'squeeze', 1); await frames(3);
  const got = await page.evaluate(() => { const it = window.__cr.items.filter(i => i.kind === 'medkit' && !i.hand)[0]; if (!it) return false; const h = window.__xrg.hands[1]; it.inCrate = null; it.hand = h; it.state = 'held'; h.pgItem = it; return true; });
  await btn('right', 'trigger', 1); await frames(60); const mid = await st(); await frames(150); const after = await st(); await btn('right', 'trigger', 0); await btn('right', 'squeeze', 0);
  console.log('medkit:', got, 'hp 40 ->', mid.me, '->', after.me, 'medkit still held?', await page.evaluate(() => !!window.__xrg.hands[1].pgItem));
  const shot = await page.evaluate(() => { const K = window.__kp.KP, c = K.sph[1].c, o = c.clone().add(new THREE.Vector3(Math.sin(K.yaw) * 3, 0, Math.cos(K.yaw) * 3)), d = c.clone().sub(o).normalize(), h0 = K.hp, def = window.__kp.guns.filter(g => g.id === 'ak47')[0]; window.__kp.hit(o, d, def, true); return [Math.round(h0), Math.round(K.hp)]; });
  console.log('one AK body shot: his hp', shot[0], '->', shot[1], '(80 of those should drop him)');
  await page.evaluate(() => { for (let i = 0; i < 200 && window.__kp.KP.state !== 'dead'; i++) window.__kp.damage(20, false); });
  await frames(120); console.log('dead?', JSON.stringify(await st()), 'loot gun:', await page.evaluate(() => { const g = window.__pg.guns.filter(q => q.def.name === "The Keeper's Desert Eagle")[0]; return g ? g.state + ' at ' + g.obj.position.toArray().map(v => v.toFixed(2)).join(',') + ' dmg ' + g.def.dmg : 'none'; }));
  await page.screenshot({ path: path.join(outDir, 'fallen.png') });
  await page.evaluate(() => window.__hl.hurt(500));
  try { await page.waitForURL('**/camp/**', { timeout: 120000 }); console.log('after dying went to', page.url()); } catch (e) { console.log('never went to camp:', e.message.slice(0, 100)); }
  console.log('errors:', errors.length ? [...new Set(errors)].slice(0, 10).join('\n') : 'none'); await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
