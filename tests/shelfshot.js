// one picture of the camp shop's gear shelf, waiting for its stock to arrive
const path = require('path'), fs = require('fs'); const { chromium } = require('playwright');
const NM = '/home/claude/silverback/node_modules', pageDir = process.argv[2], out = process.argv[3];
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1.5 })).newPage(); const errors = [];
  page.on('pageerror', e => errors.push('PAGEERROR ' + e.message));
  await page.addInitScript(() => { window.__manual = true; });
  await page.route('**/cdnjs.cloudflare.com/**', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(NM + '/three/build/three.min.js') }));
  await page.route('**/fonts.googleapis.com/**', r => r.fulfill({ contentType: 'text/css', body: '' })); await page.route('**/fonts.gstatic.com/**', r => r.abort());
  await page.route('http://sb.local/**', r => r.fulfill({ body: fs.readFileSync(path.join(pageDir, 'index.html')), contentType: 'text/html' }));
  await page.route('http://sb.local/models/ape.glb', r => r.fulfill({ body: fs.readFileSync('/home/claude/silverback-/models/ape.glb'), contentType: 'model/gltf-binary' }));
  await page.goto('http://sb.local/index.html'); await page.waitForFunction(() => window.__arena, null, { timeout: 200000 });
  const wait = async () => { for (let i = 0; i < 160; i++) { const ok = await page.evaluate(() => { const A = window.__arena; for (let k = 0; k < 5; k++) A.tick(0.016); const S = window.__ext.mks; return S.shop.length > 0 && S.shop.filter(e => e.shelf == null || e.shelf === S.shelf).every(e => e.th) && window.__cr.ready; }); if (ok) return true; await page.waitForTimeout(250); } return false; };
  await wait(); const SH = +(process.argv[4] || 5); await page.evaluate((i) => window.__ct.showShelf(i), SH); console.log('shelf', SH, 'stocked:', await wait());
  await page.evaluate(() => { const A = window.__arena, sp = A.spots.shop; sp.pos.set(3.8, 5.0, -10.5); sp.at.set(3.8, 4.4, -12.0); A.goTo('shop'); for (let i = 0; i < 30; i++) A.tick(0.016); });
  await page.screenshot({ path: out }); console.log('errors:', errors.length ? errors.join('\n') : 'none'); await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
