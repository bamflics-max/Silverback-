// node pvs.js <page dir> <out json>: which of Sanctum's rooms can be seen from which, by rays between points an ape could stand at
const path = require('path'), fs = require('fs'); const { chromium } = require('playwright');
const [,, pageDir, outFile] = process.argv, NM = '/home/claude/silverback/node_modules';
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 400, height: 300 } })).newPage();
  await page.addInitScript(() => { window.__manual = true; });
  await page.route('**/cdnjs.cloudflare.com/**', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(NM + '/three/build/three.min.js') }));
  await page.route('**/fonts.googleapis.com/**', r => r.fulfill({ contentType: 'text/css', body: '' })); await page.route('**/fonts.gstatic.com/**', r => r.abort());
  await page.route('http://sb.local/**', r => r.fulfill({ body: fs.readFileSync(path.join(pageDir, 'index.html')), contentType: 'text/html' }));
  await page.goto('http://sb.local/index.html');
  await page.waitForFunction(() => window.__arena && window.__m2 && window.__m2.zones, null, { timeout: 200000 });
  const res = await page.evaluate(() => {
    const M = window.__m2, Z = M.zones; M.buildCollision(M.world);
    let seed = 12345; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const down = new THREE.Vector3(0, -1, 0), pts = Z.map((z, i) => {
      const out = []; if (!z.box) return out; const b = z.box;
      for (let k = 0; k < 140 && out.length < 26; k++) {
        const x = b.min.x + 0.3 + rnd() * Math.max(0.01, b.max.x - b.min.x - 0.6), zz = b.min.z + 0.3 + rnd() * Math.max(0.01, b.max.z - b.min.z - 0.6), top = new THREE.Vector3(x, b.max.y - 0.2, zz);
        const t = M.ray(top, down, b.max.y - b.min.y + 1); if (t > b.max.y - b.min.y + 0.5) continue; const fy = top.y - t;
        [0.45, 1.5].forEach(h => { const p = new THREE.Vector3(x, fy + h, zz); if (!M.nearest(p.x, p.y, p.z, 0.2).hit && p.y < b.max.y + 0.2) out.push(p); });
      }
      return out;
    });
    const n = Z.length, vis = Z.map((z, i) => [i]), d = new THREE.Vector3();
    let rays = 0;
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) {
      const A = Z[a].box, B = Z[b].box; if (!A || !B) continue;
      let ok = A.clone().expandByScalar(0.6).intersectsBox(B);
      for (let i = 0; !ok && i < pts[a].length; i++) for (let j = 0; !ok && j < pts[b].length; j++) {
        d.subVectors(pts[b][j], pts[a][i]); const L = d.length(); if (L > 95 || L < 0.01) continue; d.multiplyScalar(1 / L); rays++;
        if (M.ray(pts[a][i], d, L) >= L - 0.05) ok = true;
      }
      if (ok) { vis[a].push(b); vis[b].push(a); }
    }
    return { pvs: vis.map(v => v.sort((p, q) => p - q)), pts: pts.map(p => p.length), rays, n };
  });
  fs.writeFileSync(outFile, JSON.stringify(res.pvs));
  console.log('zones', res.n, 'samples', JSON.stringify(res.pts), 'rays', res.rays); console.log('visible per zone', JSON.stringify(res.pvs.map(v => v.length)));
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
