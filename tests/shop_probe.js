// Usage: node shop_probe.js <page dir> '<js expression>'   loads the bazaar look test, waits for the stock, prints the expression's value
const path = require('path'), fs = require('fs'); const { chromium } = require('playwright');
const [,, pageDir, expr] = process.argv, NM = '/home/claude/silverback/node_modules';
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errors = [];
  page.on('pageerror', e => errors.push('PAGEERROR ' + e.message));
  await page.addInitScript(() => { window.__manual = true; });
  await page.route('**/cdnjs.cloudflare.com/**', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(NM + '/three/build/three.min.js') }));
  await page.route('**/fonts.googleapis.com/**', r => r.fulfill({ contentType: 'text/css', body: '' })); await page.route('**/fonts.gstatic.com/**', r => r.abort());
  await page.route('http://sb.local/**', r => r.fulfill({ body: fs.readFileSync(path.join(pageDir, 'index.html')), contentType: 'text/html' }));
  await page.route('http://sb.local/models/ape.glb', r => r.fulfill({ body: fs.readFileSync('/home/claude/silverback-/models/ape.glb'), contentType: 'model/gltf-binary' }));
  await page.goto('http://sb.local/index.html');
  await page.waitForFunction(() => window.__arena, null, { timeout: 200000 });
  for (let i = 0; i < 120; i++) { const ok = await page.evaluate(() => { const A = window.__arena; for (let k = 0; k < 5; k++) A.tick(0.016); const S = window.__ext.mks; return S.shop.length > 0 && S.shop.filter(e => e.shelf == null || e.shelf === S.shelf).every(e => e.th) && window.__cr.ready; }); if (ok) break; await page.waitForTimeout(250); }
  await page.evaluate(() => { const A = window.__arena; for (let k = 0; k < 60; k++) A.tick(0.016); });
  console.log(await page.evaluate(expr)); if (errors.length) console.log('errors:', errors.join('\n'));
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
