// node market_vr.js <page dir: market or camp> <out dir> [query]  — the bazaar (or the camp) in an emulated Quest 2: spawn, drops onto each place, the trail out
const path = require('path'), fs = require('fs'); const { chromium } = require('playwright');
const [,, which, outDir, sp] = process.argv, siteDir = '/home/claude/ext', NM = '/home/claude/silverback/node_modules';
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
  await page.route('https://sb.local/' + which + '/**', r => r.fulfill({ contentType: 'text/html', body: fs.readFileSync('/home/claude/ext/out_' + which + '/index.html') }));
  for (const other of ['camp', 'market', 'map2']) if (other !== which) await page.route('https://sb.local/' + other + '/**', r => r.fulfill({ contentType: 'text/html', body: '<html><body>' + other + ' stub</body></html>' }));
  await page.route('https://sb.local/models/ape.glb', r => r.fulfill({ contentType: 'model/gltf-binary', body: fs.readFileSync('/home/claude/silverback-/models/ape.glb') }));
  await page.goto('https://sb.local/' + which + '/index.html' + (sp || ''));
  await page.waitForSelector('.xr:not([hidden])', { timeout: 150000 });
  await page.waitForFunction(() => window.__ext && window.__ape && (window.__ape.ready || window.__ape.failed), null, { timeout: 90000 });
  await page.click('.xr');
  try { await page.waitForFunction(() => window.__xrg && window.__xrg.on && window.__xrg.aligned && window.__xrg.frames > 3, null, { timeout: 60000 }); }
  catch (e) { console.log('never got into VR'); console.log(errors.slice(0, 8).join('\n')); await browser.close(); return; }
  const frames = async (n) => { const f0 = await page.evaluate(() => window.__xrg.frames); await page.waitForFunction((t) => window.__xrg.frames >= t, f0 + n, { timeout: 180000 }); };
  await page.evaluate(() => { ['left', 'right'].forEach(s => { const c = window.__dev.controllers[s]; c.position.set(s === 'left' ? -0.25 : 0.25, 1.45, -0.25); }); });
  await frames(30);
  const head = () => page.evaluate(() => window.__xr.state().head.map(v => +v.toFixed(2)));
  const yawOf = () => page.evaluate(() => { const X = window.__xrg, f = new THREE.Vector3(0, 0, -1).applyQuaternion(X.headQ); const c = Math.cos(X.yaw), s = Math.sin(X.yaw); return Math.round(Math.atan2(f.x * c + f.z * s, -f.x * s + f.z * c) * 57.3); });
  console.log('spawn head', JSON.stringify(await head()), 'looking toward (deg, 0 = +z, 180 = -z):', await yawOf());
  await page.screenshot({ path: path.join(outDir, which + '_spawn.png') });
  const put = (x, y, z) => page.evaluate(([x, y, z]) => { const X = window.__xrg, h = window.__xr.state().head, d = [x - h[0], y - h[1], z - h[2]]; X.pos.x += d[0]; X.pos.y += d[1]; X.pos.z += d[2]; X.vel.set(0, 0, 0); X.hands.forEach(q => { [q.cur, q.last, q.prev].forEach(v => { v.x += d[0]; v.y += d[1]; v.z += d[2]; }); }); }, [x, y, z]);
  const spots = which === 'market' ? [['courtyard', 7, -1.8, 2], ['between stalls', 0, -1.8, 8.2], ['fountain rim', 3.15, -1.1, 0.4], ['fountain pool', 1.8, -1.7, 0.3], ['terrace', 19, 0, 3], ['temple stairs mid', 0, 0.6, -17.5], ['platform', 3, 3, -24], ['arcade', -24.3, 0.12, -2.4], ['gate', 0, 0, 24], ['trail', 0.5, 0, 40]]
    : [['campfire', -2, 0, -17], ['trail start', -9, 0, -17.6], ['trail mid', -24, 0, -13.8]];
  for (const s of spots) { await put(s[1], s[2] + 0.75, s[3]); await frames(50); const hd = await head(); console.log(s[0].padEnd(18), 'head', JSON.stringify(hd), 'above its floor by', (hd[1] - s[2]).toFixed(2)); }
  if (which === 'market') { await put(0, 3.75, -24); await page.evaluate(() => { window.__xrg.yaw = 0; }); await frames(20); await page.screenshot({ path: path.join(outDir, 'market_platform.png') }); }
  /* walk off down the trail */
  const end = which === 'market' ? [0.4, 0.75, 59] : [-45.5, 0.75, -10.5];
  await put(end[0], end[1], end[2]);
  try { await page.waitForURL(which === 'market' ? '**/camp/**' : '**/market/**', { timeout: 60000 }); console.log('the trail took you to', page.url()); } catch (e) { console.log('the trail went nowhere:', e.message.slice(0, 80)); }
  console.log('errors:', errors.length ? [...new Set(errors)].slice(0, 10).join('\n') : 'none'); await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
