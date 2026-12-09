// Usage: node shop_view.js <page dir> <out dir> '<json shots>'   pictures of the bazaar's shop once every piece of stock has arrived
// a shot: [name, spot, yawDeg, pitchDeg, landscape, [px,py,pz, ax,ay,az] (optional own view), code (optional, run first)]
const path = require('path'), fs = require('fs'); const { chromium } = require('playwright');
const [,, pageDir, outDir, shotsJ] = process.argv, shots = JSON.parse(shotsJ), NM = '/home/claude/silverback/node_modules';
(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] });
  const errors = [];
  for (const land of [false, true]) {
    const mine = shots.filter(s => !!s[4] === land); if (!mine.length) continue;
    const page = await (await browser.newContext({ viewport: land ? { width: 844, height: 390 } : { width: 390, height: 844 }, deviceScaleFactor: 1.5 })).newPage();
    page.on('pageerror', e => errors.push('PAGEERROR ' + e.message)); page.on('console', m => { if ((m.type() === 'error' || m.type() === 'warning') && !/GPU stall|GL Driver/.test(m.text())) errors.push(m.text().slice(0, 400)); });
    await page.addInitScript(() => { window.__manual = true; });
    await page.route('**/cdnjs.cloudflare.com/**', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(NM + '/three/build/three.min.js') }));
    await page.route('**/fonts.googleapis.com/**', r => r.fulfill({ contentType: 'text/css', body: '' })); await page.route('**/fonts.gstatic.com/**', r => r.abort());
    await page.route('http://sb.local/**', r => r.fulfill({ body: fs.readFileSync(path.join(pageDir, 'index.html')), contentType: 'text/html' }));
    await page.route('http://sb.local/models/ape.glb', r => r.fulfill({ body: fs.readFileSync('/home/claude/silverback-/models/ape.glb'), contentType: 'model/gltf-binary' }));
    const t0 = Date.now(); await page.goto('http://sb.local/index.html');
    await page.waitForFunction(() => window.__arena || (document.getElementById('note') && !document.getElementById('note').hidden), null, { timeout: 200000 });
    console.log((land ? 'wide' : 'tall') + ': loaded in', Date.now() - t0, 'ms; problems:', await page.evaluate(() => window.__arena ? (window.__arena.problems.join(' | ') || 'none') : document.getElementById('note').textContent));
    for (let i = 0; i < 120; i++) {
      const ok = await page.evaluate(() => { const A = window.__arena; for (let k = 0; k < 5; k++) A.tick(0.016); const S = window.__ext.mks; return S.shop.length > 0 && S.shop.filter(e => e.shelf == null || e.shelf === S.shelf).every(e => e.th) && window.__cr.ready; });
      if (ok) break; await page.waitForTimeout(250);
    }
    await page.evaluate(() => { const A = window.__arena; for (let k = 0; k < 90; k++) A.tick(0.016); });
    console.log('stock:', await page.evaluate(() => { const S = window.__ext.mks; return JSON.stringify({ entries: S.shop.length, there: S.shop.filter(e => e.th).length, ready: window.__cr.ready, guns: window.__pg.guns.length, mags: window.__pg.mags.length, items: window.__cr.items.length, pan: Math.round(S.value), tilt: +S.tilt.toFixed(4), coins: window.__ext.ih().coins }); }));
    for (const s of mine) {
      await page.evaluate(([name, spot, yaw, pitch, land, own, code]) => {
        const A = window.__arena; if (code) (0, eval)(code); if (own) { const sp = A.spots[spot]; sp.pos.set(own[0], own[1], own[2]); sp.at.set(own[3], own[4], own[5]); }
        A.goTo(spot); A.view.yaw += (yaw || 0) * Math.PI / 180; A.view.pitch += (pitch || 0) * Math.PI / 180; for (let i = 0; i < 4; i++) A.tick(0.016);
      }, s);
      await page.screenshot({ path: path.join(outDir, s[0] + '.png') });
      console.log(s[0], await page.evaluate(() => { const i = window.__ext.renderer.info.render; return 'calls ' + i.calls + ' tris ' + i.triangles; }));
    }
    await page.close();
  }
  console.log('errors:', errors.length ? [...new Set(errors)].slice(0, 10).join('\n') : 'none');
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
