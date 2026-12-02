// Loads the headset page without a headset and runs an expression; optional screenshots. Usage: node raid_xr_probe.js <page dir> '<expr using A, X (window.__xr), R>' [out png prefix] ['<json shots: [name, spot, t, xrLight]>']
const path = require('path'), fs = require('fs'); const { chromium } = require('playwright');
const pageDir = process.argv[2], expr = process.argv[3], outP = process.argv[4], shots = JSON.parse(process.argv[5] || '[]'), NM = '/home/claude/silverback/node_modules';
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1.5 })).newPage(), errors = [];
  page.on('pageerror', e => errors.push('PAGEERROR ' + e.message)); page.on('console', m => { if (m.type() === 'error' || (m.type() === 'warning' && /shader|program|WebGL/i.test(m.text()))) { if (!/GPU stall/.test(m.text())) errors.push(m.text().slice(0, 400)); } });
  await page.addInitScript(() => { window.__manual = true; window.__xrtest = true; });
  await page.route('**/cdnjs.cloudflare.com/**', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(NM + '/three/build/three.min.js') }));
  await page.route('**/fonts.googleapis.com/**', r => r.fulfill({ contentType: 'text/css', body: '' })); await page.route('**/fonts.gstatic.com/**', r => r.abort());
  await page.route('http://sb.local/**', r => { const u = new URL(r.request().url()), f = path.join(pageDir, u.pathname === '/' ? 'index.html' : decodeURIComponent(u.pathname.slice(1))); if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: 'x' }); r.fulfill({ body: fs.readFileSync(f), contentType: 'text/html' }); });
  const t0 = Date.now(); await page.goto('http://sb.local/index.html');
  await page.waitForFunction(() => window.__arena || (document.getElementById('note') && !document.getElementById('note').hidden), null, { timeout: 200000 });
  console.log('loaded in', Date.now() - t0, 'ms; problems:', await page.evaluate(() => window.__arena ? (window.__arena.problems.join(' | ') || 'none') : document.getElementById('note').textContent));
  if (expr) console.log(await page.evaluate(new Function(fs.readFileSync(expr, 'utf8'))));
  for (const s of shots) {
    await page.evaluate(([name, spot, t, xr]) => { const A = window.__arena, X = window.__xr, R = window.__ops.RD; X.light(!!xr); A.goTo(spot); A.tick(0.001); R.t = Math.max(0, t - 3); for (let i = 0; i < 60; i++) A.tick(0.05); A.tick(0.001); }, s);
    await page.screenshot({ path: outP + s[0] + '.png' });
  }
  console.log('errors:', errors.length ? [...new Set(errors)].slice(0, 6).join('\n') : 'none');
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
