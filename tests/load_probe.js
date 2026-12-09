// node load_probe.js <page dir> [seconds]  — loads a look-test page and prints what went wrong, if anything, while it loads
const path = require('path'), fs = require('fs'); const { chromium } = require('playwright');
const [,, pageDir, secs] = process.argv, NM = '/home/claude/silverback/node_modules';
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
  page.on('pageerror', e => console.log('PAGEERROR', e.message, (e.stack || '').split('\n').slice(1, 4).join(' | ')));
  page.on('console', m => { if (m.type() === 'error' && !/GPU stall|GL Driver/.test(m.text())) console.log('console:', m.text().slice(0, 300)); });
  await page.addInitScript(() => { window.__manual = true; });
  await page.route('**/cdnjs.cloudflare.com/**', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(NM + '/three/build/three.min.js') }));
  await page.route('**/fonts.googleapis.com/**', r => r.fulfill({ contentType: 'text/css', body: '' })); await page.route('**/fonts.gstatic.com/**', r => r.abort());
  await page.route('http://sb.local/**', r => r.fulfill({ body: fs.readFileSync(path.join(pageDir, 'index.html')), contentType: 'text/html' }));
  await page.route('http://sb.local/models/ape.glb', r => r.fulfill({ body: fs.readFileSync('/home/claude/silverback-/models/ape.glb'), contentType: 'model/gltf-binary' }));
  page.goto('http://sb.local/index.html').catch(e => console.log('goto', e.message.slice(0, 100)));
  await new Promise(r => setTimeout(r, (+secs || 25) * 1000));
  const st = await Promise.race([page.evaluate(() => ({ arena: !!window.__arena, note: document.getElementById('note') ? document.getElementById('note').textContent.slice(0, 300) : null, problems: window.__arena ? window.__arena.problems.join(' | ') : null })), new Promise(r => setTimeout(() => r('the page is not answering (stuck in a loop?)'), 8000))]);
  console.log(JSON.stringify(st)); await browser.close(); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
