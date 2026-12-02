// Usage: node raid_iwer.js <page dir> <out dir>
// Opens the night raid headset page with an emulated Quest 2 (Meta's IWER), presses Enter VR, rides in, gets off, moves, turns, rides again, leaves.
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const [,, pageDir, outDir] = process.argv;
const NM = '/home/claude/silverback/node_modules';
const IWER = fs.readFileSync('/home/claude/xrtest/node_modules/iwer/build/iwer.min.js', 'utf8');
(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 640 }, ignoreHTTPSErrors: true })).newPage(), errors = [], log = [];
  page.on('pageerror', e => errors.push('PAGEERROR ' + e.message));
  page.on('console', m => { if ((m.type() === 'error' || m.type() === 'warning') && !/GL Driver|GPU stall|swiftshader/i.test(m.text())) errors.push(m.type() + ': ' + m.text().slice(0, 300)); });
  await page.addInitScript({ content: IWER + '\n;(function(){ window.__xrtest = true; var d = new IWER.XRDevice(IWER.metaQuest2); d.installRuntime({ forceInstall: true }); d.position.set(0, 1.6, 0); window.__dev = d; })();' });
  await page.route('**/cdnjs.cloudflare.com/**', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(NM + '/three/build/three.min.js') }));
  await page.route('**/fonts.googleapis.com/**', r => r.fulfill({ contentType: 'text/css', body: '' }));
  await page.route('**/fonts.gstatic.com/**', r => r.abort());
  await page.route('https://sb.local/**', r => { const u = new URL(r.request().url()), f = path.join(pageDir, u.pathname === '/' ? 'index.html' : u.pathname.slice(1)); if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: 'missing' }); r.fulfill({ contentType: 'text/html', body: fs.readFileSync(f) }); });
  await page.goto('https://sb.local/index.html');
  await page.waitForSelector('.xr:not([hidden])', { timeout: 150000 });
  log.push('button: ' + await page.textContent('.xr') + ' | rows: ' + await page.evaluate(() => [...document.querySelectorAll('nav.picks .row')].filter(r => getComputedStyle(r).display !== 'none').map(r => r.innerText.replace(/\s+/g, ' ')).join(' / ')));
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(outDir, '0_page.png') });
  await page.click('.xr');
  await page.waitForFunction(() => window.__xrg && window.__xrg.on && window.__xr.vrr.mode === 'ride' && window.__xrg.frames > 3, null, { timeout: 120000 });
  const frames = async (n) => { const f0 = await page.evaluate(() => window.__xrg.frames); await page.waitForFunction((t) => window.__xrg.frames >= t, f0 + n, { timeout: 240000 }); };
  const st = () => page.evaluate(() => { const s = window.__xr.state(), X = window.__xrg, V = window.__xr.vrr, R = window.__xr.RD, seat = R.heli.localToWorld(R.heli.position.clone().set(-0.84, 1.85, 0.25)); return { mode: V.mode, t: +R.t.toFixed(2), head: s.head, seat: [+seat.x.toFixed(3), +seat.y.toFixed(3), +seat.z.toFixed(3)], heli: R.heli.visible, yaw: +X.yaw.toFixed(3), fade: +V.fade.toFixed(2), hands: X.handsVis.map(h => h.group.visible), L: s.L.coll, R: s.R.coll, vel: s.vel, fps: V.fps, toast: !!(X.toast && X.toast.visible), failed: !!X.failed }; });
  const t0 = Date.now(); await frames(10); log.push('ms per frame (software renderer, both eyes): ' + Math.round((Date.now() - t0) / 10));
  log.push('riding: ' + JSON.stringify(await st()));
  await page.screenshot({ path: path.join(outDir, '1_ride.png') });
  // lean your head 20 cm out of the door and look down: you should move in the door, not drag the helicopter
  await page.evaluate(() => { const d = window.__dev; d.position.set(0.2, 1.5, -0.1); d.controllers.left.position.set(-0.25, 1.2, -0.3); d.controllers.right.position.set(0.25, 1.2, -0.3); });
  await frames(4); log.push('leaning: ' + JSON.stringify(await st()));
  // jump ahead to the turn round the tower, then to just before touchdown
  await page.evaluate(() => { window.__xr.RD.t = 14.5; }); await frames(4); log.push('at the turn: ' + JSON.stringify(await st())); await page.screenshot({ path: path.join(outDir, '2_turn.png') });
  await page.evaluate(() => { window.__dev.position.set(0, 1.6, 0); window.__xr.RD.t = 22.0; }); await frames(6); log.push('touching down: ' + JSON.stringify(await st())); await page.screenshot({ path: path.join(outDir, '3_down.png') });
  await page.waitForFunction(() => window.__xr.vrr.mode === 'free' && window.__xr.vrr.fadeDir === 0 && window.__xrg.aligned, null, { timeout: 240000 });
  await frames(4); log.push('got off by itself: ' + JSON.stringify(await st())); await page.screenshot({ path: path.join(outDir, '4_ground.png') });
  // hands to the ground and pull back: you should slide forward
  await page.evaluate(() => { const d = window.__dev; d.controllers.left.position.set(-0.25, 1.6 - 0.52, -0.4); d.controllers.right.position.set(0.25, 1.6 - 0.52, -0.4); });
  await frames(6); const a = await st(); log.push('hands on sand: ' + JSON.stringify(a));
  for (let i = 1; i <= 8; i++) { await page.evaluate((z) => { const d = window.__dev; d.controllers.left.position.set(-0.25, 1.6 - 0.54, z); d.controllers.right.position.set(0.25, 1.6 - 0.54, z); }, -0.4 + 0.45 * i / 8); await frames(1); }
  const b = await st(); log.push('after pull: moved ' + Math.hypot(b.head[0] - a.head[0], b.head[2] - a.head[2]).toFixed(2) + ' m ' + JSON.stringify(b));
  await page.evaluate(() => { const d = window.__dev; d.controllers.left.position.set(-0.3, 1.25, -0.2); d.controllers.right.position.set(0.3, 1.25, -0.2); }); await frames(10);
  const yaw0 = (await st()).yaw;
  await page.evaluate(() => window.__dev.controllers.right.updateAxes('thumbstick', 1, 0)); await frames(3);
  await page.evaluate(() => window.__dev.controllers.right.updateAxes('thumbstick', 0, 0)); await frames(3);
  log.push('turned by ' + (((await st()).yaw - yaw0) * 180 / Math.PI).toFixed(1) + ' degrees');
  // look down at your hands, grip closed
  await page.evaluate(() => { const d = window.__dev; d.quaternion.set(-0.3827, 0, 0, 0.9239); d.controllers.left.position.set(-0.2, 1.2, -0.42); d.controllers.right.position.set(0.2, 1.15, -0.4); d.controllers.right.updateButtonValue('squeeze', 1); d.controllers.right.updateButtonValue('trigger', 1); });
  await frames(5); await page.screenshot({ path: path.join(outDir, '5_hands.png') });
  await page.evaluate(() => { const d = window.__dev; d.controllers.left.position.set(-0.11, 1.38, -0.3); d.controllers.right.position.set(0.11, 1.36, -0.3); }); await frames(4); await page.screenshot({ path: path.join(outDir, '5b_hands_close.png') });
  await page.evaluate(() => { const d = window.__dev; d.quaternion.set(0, 0.9239, 0, 0.3827); }); await frames(3); await page.screenshot({ path: path.join(outDir, '5c_look_back.png') });
  await page.evaluate(() => { const d = window.__dev; d.quaternion.set(0, 0, 0, 1); d.controllers.right.updateButtonValue('squeeze', 0); d.controllers.right.updateButtonValue('trigger', 0); });
  // B: ride in again. Then A: skip it.
  await page.evaluate(() => window.__dev.controllers.right.updateButtonValue('b-button', 1)); await frames(3);
  await page.evaluate(() => window.__dev.controllers.right.updateButtonValue('b-button', 0));
  await page.waitForFunction(() => window.__xr.vrr.mode === 'ride' && window.__xr.vrr.fadeDir === 0, null, { timeout: 240000 }); await frames(3);
  log.push('after B: ' + JSON.stringify(await st())); await page.screenshot({ path: path.join(outDir, '6_ride_again.png') });
  await page.evaluate(() => window.__dev.controllers.left.updateButtonValue('x-button', 1)); await frames(3);
  await page.evaluate(() => window.__dev.controllers.left.updateButtonValue('x-button', 0));
  await page.waitForFunction(() => window.__xr.vrr.mode === 'free' && window.__xr.vrr.fadeDir === 0 && window.__xrg.aligned, null, { timeout: 240000 }); await frames(3);
  log.push('after X (skip): ' + JSON.stringify(await st())); await page.screenshot({ path: path.join(outDir, '7_skipped.png') });
  await page.evaluate(() => { window.__xr.RD.t = 30; }); await frames(4); log.push('helicopter leaving: ' + JSON.stringify(await st())); await page.screenshot({ path: path.join(outDir, '8_leaving.png') });
  await page.evaluate(() => { window.__xr.RD.t = 39.5; }); await frames(8); log.push('helicopter gone: ' + JSON.stringify(await st()));
  await page.evaluate(() => window.__xrg.session.end()); await page.waitForTimeout(3000);
  log.push('after exit: ' + JSON.stringify(await page.evaluate(() => ({ on: window.__xrg.on, button: document.querySelector('.xr').textContent, note: document.getElementById('note').hidden ? null : document.getElementById('note').innerText, sub: document.querySelector('.sub').textContent }))));
  await page.screenshot({ path: path.join(outDir, '9_after_exit.png') });
  console.log(log.join('\n'));
  console.log('errors:', errors.length ? [...new Set(errors)].slice(0, 12).join('\n') : 'none');
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
