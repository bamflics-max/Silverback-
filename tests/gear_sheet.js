// Usage: node gear_sheet.js <out.png> <cell w> <cell h> <glb>[=label] ...   Each model in a row of four views (front, three-quarter, side, back), with its size and triangle count.
const path = require('path'), fs = require('fs'); const { chromium } = require('playwright');
const [,, out, cwS, chS, ...items] = process.argv, NM = '/home/claude/silverback/node_modules';
const cw = +cwS, ch = +chS, cols = process.env.VIEWS ? JSON.parse(process.env.VIEWS).length : 4, rows = items.length;
const list = items.map(s => { const i = s.lastIndexOf('='); return i > 0 ? { file: s.slice(0, i), label: s.slice(i + 1) } : { file: s, label: path.basename(s).replace(/\.glb$/i, '') }; });
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: cols * cw, height: rows * ch }, deviceScaleFactor: 1 })).newPage();
  const errors = []; page.on('pageerror', e => errors.push('PAGEERROR ' + e.message));
  await page.route('http://g.local/**', r => {
    const u = new URL(r.request().url()), p = decodeURIComponent(u.pathname);
    if (p === '/') return r.fulfill({ contentType: 'text/html', body: '<!doctype html><body style="margin:0;background:#3a3e45;overflow:hidden"><canvas id="c"></canvas></body>' });
    if (p === '/three.js') return r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(NM + '/three/build/three.min.js') });
    if (p === '/gltf.js') return r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(NM + '/three/examples/js/loaders/GLTFLoader.js') });
    if (p.startsWith('/m/')) { const [k, n] = p.slice(3).split('_').map(Number); return r.fulfill({ contentType: 'model/gltf-binary', body: fs.readFileSync(list[k].file.split('+')[n || 0]) }); }
    r.abort();
  });
  await page.goto('http://g.local/'); await page.addScriptTag({ url: 'http://g.local/three.js' }); await page.addScriptTag({ url: 'http://g.local/gltf.js' });
  const info = await page.evaluate(async ({ list, cols, cw, ch, rows, crop, views }) => {
    const W = cols * cw, H = rows * ch, c = document.getElementById('c');
    const R = new THREE.WebGLRenderer({ canvas: c, antialias: true, preserveDrawingBuffer: true }); R.setSize(W, H, false); R.setClearColor(0x3a3e45); R.outputEncoding = THREE.sRGBEncoding; R.clear(); R.setScissorTest(true);
    const loader = new THREE.GLTFLoader(), res = [];
    for (let k = 0; k < list.length; k++) {
      let g; try { const parts = list[k].file.split('+'), gs = []; for (let n = 0; n < parts.length; n++) gs.push(await new Promise((ok, no) => loader.load('http://g.local/m/' + k + '_' + n, ok, null, no))); g = { scene: new THREE.Group() }; gs.forEach(q => g.scene.add(q.scene)); } catch (e) { res.push(list[k].label + ': LOAD FAILED ' + (e && e.message)); continue; }
      const scene = new THREE.Scene(); scene.add(new THREE.HemisphereLight(0xffffff, 0x50545c, 0.9)); const d = new THREE.DirectionalLight(0xffffff, 0.9); scene.add(d);
      const o = g.scene; scene.add(o); o.updateMatrixWorld(true);
      let tris = 0, tex = 0, mats = {}; o.traverse(m => { if (m.isMesh) { const ge = m.geometry; tris += (ge.index ? ge.index.count : ge.attributes.position.count) / 3; (Array.isArray(m.material) ? m.material : [m.material]).forEach(mm => { if (mm.map) tex++; mats[mm.name || '?'] = '#' + mm.color.getHexString(); mm.side = THREE.DoubleSide; }); } });
      let b = new THREE.Box3().setFromObject(o); if (crop) b = new THREE.Box3(new THREE.Vector3(crop[0], crop[1], crop[2]), new THREE.Vector3(crop[3], crop[4], crop[5])); const s = b.getSize(new THREE.Vector3()), ctr = b.getCenter(new THREE.Vector3()), rad = s.length() / 2;
      (views || [[0, 0.12], [0.7, 0.25], [Math.PI / 2, 0.12], [Math.PI, 0.12]]).forEach((v, col) => {
        const cam = new THREE.PerspectiveCamera(30, cw / (ch - 24), 0.01, 1000), dist = rad / Math.sin(15 * Math.PI / 180) * 1.02;
        cam.position.set(ctr.x + Math.sin(v[0]) * Math.cos(v[1]) * dist, ctr.y + Math.sin(v[1]) * dist, ctr.z + Math.cos(v[0]) * Math.cos(v[1]) * dist); cam.lookAt(ctr); d.position.copy(cam.position).add(new THREE.Vector3(rad, rad * 2, 0));
        const x = col * cw, y = H - (k + 1) * ch + 24; R.setViewport(x, y, cw, ch - 24); R.setScissor(x, y, cw, ch - 24); R.render(scene, cam);
      });
      const lab = document.createElement('div'); lab.textContent = list[k].label + '  ·  ' + Math.round(tris) + ' tris' + (tex ? '  ·  textured' : '') + '  ·  ' + [s.x, s.y, s.z].map(v => v.toFixed(2)).join(' x ') + '   (front, three-quarter, side, back)';
      lab.style.cssText = 'position:absolute;left:8px;top:' + ((k + 1) * ch - 22) + 'px;font:600 13px system-ui,sans-serif;color:#f0f2f5'; document.body.appendChild(lab);
      res.push(list[k].label + ': ' + Math.round(tris) + ' tris, size ' + [s.x, s.y, s.z].map(v => v.toFixed(3)).join(' x ') + ', min ' + [b.min.x, b.min.y, b.min.z].map(v => v.toFixed(2)).join(',') + (tex ? ', textured x' + tex : '') + ', materials ' + JSON.stringify(mats).slice(0, 260));
    }
    return res;
  }, { list, cols, cw, ch, rows, crop: process.env.CROP ? process.env.CROP.split(',').map(Number) : null, views: process.env.VIEWS ? JSON.parse(process.env.VIEWS) : null });
  await page.screenshot({ path: out }); console.log(info.join('\n')); console.log('errors:', errors.length ? errors.slice(0, 5).join('\n') : 'none'); await browser.close();
})();
