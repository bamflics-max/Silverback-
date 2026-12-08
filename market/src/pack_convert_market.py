# Turns chosen public-domain Quaternius models (GLB) into one small script part: flat-coloured, welded, sized in metres, sitting on the ground.
# Usage: python3 -I pack_convert.py <glb root> <out js>
import sys, json, base64, colorsys
import numpy as np, trimesh
root, out = sys.argv[1], sys.argv[2]
# name: (file, how to size it: h height | l longest side on the ground | m largest of all, metres, optional colour changes {from hex: to hex} or a tint)
PICK = {
  'mkStall': ('medieval_village_pack/MarketStand_1.glb', 'h', 2.7), 'mkCart': ('medieval_village_pack/Cart.glb', 'h', 2.2),
  'mkColFall': ('modular_dungeon_pack/Column_Broken.glb', 'l', 3.4, 'sand'), 'mkColStand': ('modular_dungeon_pack/Column_Broken2.glb', 'h', 3.6, 'sand'),
  'mkArch': ('modular_dungeon_1/Arch.glb', 'h', 4.6), 'mkWallBit': ('modular_dungeon_1/Decorative_Wall.glb', 'h', 2.0),
  'mkBanner': ('modular_dungeon_1/Banner.glb', 'h', 4.2), 'mkPlinth': ('modular_dungeon_pack/ModularColumn_bottom.glb', 'h', 0.7, 'sand'),
}
def recolour(rgb, how):
    r, g, b = [c / 255 for c in rgb]; h, s, v = colorsys.rgb_to_hsv(r, g, b)
    if how == 'sand': h, s, v = 0.09, 0.2, min(1, v * 1.02)   # grey rock to desert stone
    elif how == 'dry': h, s, v = 0.2, s * 0.55, v * 0.8       # green leaves to dry scrub
    elif how == 'rust': s, v = s * 0.9, v * 0.95              # a hull left out for years
    elif how == 'iron' and 0.55 < h < 0.9: s = s * 0.15                # purple-blue metal to plain dark iron
    elif how == 'cola' and s < 0.35 and v > 0.35: h, s, v = 0.995, 0.78, min(1, v * 0.8)    # a white fridge painted soda-machine red
    return [int(round(c * 255)) for c in colorsys.hsv_to_rgb(h, s, v)]
packs, colours, tris_all = {}, set(), 0
for name, spec in PICK.items():
    f, mode, size = spec[0], spec[1], spec[2]; how = spec[3] if len(spec) > 3 else None
    sc = trimesh.load(root + '/' + f, force='scene'); meshes = sc.dump(concatenate=False)
    V = np.vstack([m.vertices for m in meshes]); lo, hi = V.min(0), V.max(0); ext = hi - lo
    k = size / (ext[1] if mode == 'h' else max(ext[0], ext[2]) if mode == 'l' else ext.max())
    off = np.array([(lo[0] + hi[0]) / 2, lo[1], (lo[2] + hi[2]) / 2])
    by = {}
    for m in meshes:
        mat = getattr(m.visual, 'material', None); col = None
        if mat is not None: col = getattr(mat, 'baseColorFactor', None)
        if col is None: col = getattr(mat, 'main_color', [150, 150, 150, 255]) if mat is not None else [150, 150, 150, 255]
        col = [int(c) for c in list(col)[:3]]
        if how: col = recolour(col, how)
        hx = '%02x%02x%02x' % tuple(col); d = by.setdefault(hx, {'v': [], 'f': [], 'n': 0})
        d['f'].append(np.asarray(m.faces) + d['n']); d['v'].append((np.asarray(m.vertices) - off) * k); d['n'] += len(m.vertices)
    parts = []; e2 = ext * k; q = max(e2.max(), 1e-6) / 32000.0
    for hx, d in by.items():
        v = np.vstack(d['v']); fcs = np.vstack(d['f']); qi = np.round(v / q).astype(np.int64)
        uniq, inv = np.unique(qi, axis=0, return_inverse=True); fcs = inv.reshape(-1)[fcs]
        fcs = fcs[(fcs[:, 0] != fcs[:, 1]) & (fcs[:, 1] != fcs[:, 2]) & (fcs[:, 0] != fcs[:, 2])]
        big = len(uniq) > 65535
        parts.append({'c': hx, 'v': base64.b64encode(uniq.astype('<i2').tobytes()).decode(), 'i': base64.b64encode(fcs.astype('<u4' if big else '<u2').tobytes()).decode(), 'w': 4 if big else 2}); colours.add(hx); tris_all += len(fcs)
    packs[name] = {'q': round(q, 8), 'h': round(float(e2[1]), 3), 'p': parts}
js = '/* Public-domain (CC0) models by Quaternius (quaternius.com) for the temple bazaar, added to the shared pack: sized, welded and recoloured by pack_convert_market.py. */\n(function () { var add = ' + json.dumps(packs, separators=(',', ':')) + ', cols = ' + json.dumps(sorted(colours)) + ';\n  Object.keys(add).forEach(function (k) { XPACK[k] = add[k]; }); cols.forEach(function (c) { if (XPACK_COLOURS.indexOf(c) < 0) XPACK_COLOURS.push(c); }); })();\n'
open(out, 'w').write(js); print(len(packs), 'models,', tris_all, 'triangles,', len(colours), 'colours,', round(len(js) / 1024), 'KB')
