// node camp_assets.mjs <kit glTF folder> <out js> : the camp's trees and ground plants from Quaternius's Stylized Nature MegaKit (CC0),
// trunks and branches thinned (the leaves are kept whole), packed small, with their textures shrunk for a headset.
import { NodeIO } from '@gltf-transform/core';
import { MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';
import fs from 'fs'; import path from 'path';
const [,, kit, out] = process.argv; const io = new NodeIO(); await MeshoptSimplifier.ready;
const PICK = { tree1: ['CommonTree_1', 0.3], tree2: ['CommonTree_2', 0.3], tree3: ['CommonTree_3', 0.45], tree4: ['CommonTree_4', 0.4], tree5: ['CommonTree_5', 0.45], pine: ['Pine_1', 0.35],
  bush: ['Bush_Common', 1], bushF: ['Bush_Common_Flowers', 1], fern: ['Fern_1', 1], plant: ['Plant_1_Big', 1], grass: ['Grass_Common_Tall', 1], wisp: ['Grass_Wispy_Tall', 1], flowers: ['Flower_3_Group', 1],
  shroom: ['Mushroom_Common', 1], rock1: ['Rock_Medium_1', 1], rock2: ['Rock_Medium_2', 1], clover: ['Clover_1', 1] };
const TEXSIZE = { Bark_NormalTree: [512, 'jpg'], Leaves_NormalTree_C: [512, 'png'], Leaves_TwistedTree_C: [512, 'png'], Leaf_Pine_C: [256, 'png'], Leaves: [256, 'png'], Grass: [256, 'png'], Flowers: [256, 'png'], Mushrooms: [256, 'jpg'], Rocks_Diffuse: [512, 'jpg'] };
const b64 = (ta) => Buffer.from(ta.buffer, ta.byteOffset, ta.byteLength).toString('base64');
const models = {}, texUsed = {}; let total = 0;
for (const [name, [file, keep]] of Object.entries(PICK)) {
  const doc = await io.read(path.join(kit, file + '.gltf')); const parts = []; let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) {
    const P = p.getAttribute('POSITION').getArray(); for (let i = 0; i < P.length; i += 3) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], P[i + k]); hi[k] = Math.max(hi[k], P[i + k]); }
  }
  const q = Math.max(...hi.map((h, k) => Math.max(Math.abs(h), Math.abs(lo[k])))) / 32000;
  for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) {
    const mat = p.getMaterial(), tex = mat.getBaseColorTexture(), tname = tex ? path.basename(tex.getURI(), '.png') : null; if (tname) texUsed[tname] = tex;
    const P = p.getAttribute('POSITION').getArray(), N = p.getAttribute('NORMAL').getArray(), U = p.getAttribute('TEXCOORD_0').getArray(), C = p.getAttribute('COLOR_0') ? p.getAttribute('COLOR_0').getArray() : null;
    let I = Uint32Array.from(p.getIndices().getArray());
    const bark = /Bark/.test(mat.getName());
    if (bark && keep < 1) {                       /* weld by position first (the bark is split at every texture seam), thin, then each corner keeps the first copy's texture spot */
      const key = new Map(), canon = new Uint32Array(P.length / 3); for (let v = 0; v < canon.length; v++) { const k = Math.round(P[v * 3] * 1e4) + ',' + Math.round(P[v * 3 + 1] * 1e4) + ',' + Math.round(P[v * 3 + 2] * 1e4); if (!key.has(k)) key.set(k, v); canon[v] = key.get(k); }
      const Iw = I.map(v => canon[v]), target = Math.floor(I.length * keep / 3) * 3; I = MeshoptSimplifier.simplify(Iw, P, 3, target, 0.05, [])[0]; }
    const used = new Int32Array(P.length / 3).fill(-1), order = []; for (const v of I) if (used[v] < 0) { used[v] = order.length; order.push(v); }
    const n = order.length, pq = new Int16Array(n * 3), nq = new Int8Array(n * 3), uq = new Uint16Array(n * 2), cq = C ? new Uint8Array(n * 3) : null, ii = n > 65535 ? new Uint32Array(I.length) : new Uint16Array(I.length);
    let umin = [1e9, 1e9], umax = [-1e9, -1e9]; order.forEach(v => { for (let k = 0; k < 2; k++) { umin[k] = Math.min(umin[k], U[v * 2 + k]); umax[k] = Math.max(umax[k], U[v * 2 + k]); } });
    const ur = [Math.max(1e-6, umax[0] - umin[0]), Math.max(1e-6, umax[1] - umin[1])], cs = C ? (p.getAttribute('COLOR_0').getElementSize()) : 0;
    order.forEach((v, j) => { for (let k = 0; k < 3; k++) { pq[j * 3 + k] = Math.round(P[v * 3 + k] / q); nq[j * 3 + k] = Math.round(N[v * 3 + k] * 127); }
      for (let k = 0; k < 2; k++) uq[j * 2 + k] = Math.round((U[v * 2 + k] - umin[k]) / ur[k] * 65535);
      if (C) for (let k = 0; k < 3; k++) cq[j * 3 + k] = Math.round(Math.min(1, Math.max(0, C[v * cs + k])) * 255); });
    for (let k = 0; k < I.length; k++) ii[k] = used[I[k]];
    parts.push({ t: tname, a: mat.getAlphaMode() === 'MASK' ? 1 : 0, p: b64(pq), n: b64(nq), u: b64(uq), ur: [umin[0], umin[1], ur[0], ur[1]].map(v => +v.toFixed(5)), c: cq ? b64(cq) : null, i: b64(ii), w: ii.BYTES_PER_ELEMENT });
    total += I.length / 3;
  }
  models[name] = { q: +q.toExponential(4), h: +(hi[1] - lo[1]).toFixed(3), r: +Math.max(hi[0] - lo[0], hi[2] - lo[2]).toFixed(3) / 2, parts };
  console.log(name.padEnd(8), file.padEnd(20), 'tris', parts.map(p => p.t + ':' + (Buffer.from(p.i, 'base64').length / p.w / 3)).join(' '));
}
const tex = {};
for (const [t] of Object.entries(texUsed)) {
  const [size, fmt] = TEXSIZE[t] || [256, 'png']; const src = path.join(kit, t + '.png');
  const img = sharp(src).resize(size, size); const buf = fmt === 'jpg' ? await img.jpeg({ quality: 82 }).toBuffer() : await img.png({ compressionLevel: 9, palette: false }).toBuffer();
  tex[t] = 'data:image/' + (fmt === 'jpg' ? 'jpeg' : 'png') + ';base64,' + buf.toString('base64'); console.log('tex', t, size, fmt, Math.round(buf.length / 1024) + ' KB');
}
const js = '/* The camp\'s trees and plants: Quaternius\'s Stylized Nature MegaKit (quaternius.com), CC0. Branches thinned and packed small for a headset by camp_assets.mjs. */\nvar CTREE = ' + JSON.stringify(models) + ';\nvar CTREE_TEX = ' + JSON.stringify(tex) + ';\n';
fs.writeFileSync(out, js); console.log('total tris (one of each):', total, 'file', Math.round(js.length / 1024), 'KB');
