# Turns chosen public-domain Quaternius models (GLB) into one small script part: flat-coloured, welded, sized in metres, sitting on the ground.
# Usage: python3 -I pack_convert.py <glb root> <out js>
import sys, json, base64, colorsys
import numpy as np, trimesh
root, out = sys.argv[1], sys.argv[2]
# name: (file, how to size it: h height | l longest side on the ground | m largest of all, metres, optional colour changes {from hex: to hex} or a tint)
PICK = {
  'tent': ('survival_pack/Tent.glb', 'l', 3.0), 'bonfire': ('survival_pack/Bonfire.glb', 'l', 1.15), 'pot': ('survival_pack/Pot.glb', 'l', 0.46), 'pan': ('survival_pack/Pan.glb', 'l', 0.5),
  'woodlog': ('survival_pack/WoodLog.glb', 'l', 0.62), 'can': ('survival_pack/Can_Closed.glb', 'h', 0.12), 'canopen': ('survival_pack/Can_Open.glb', 'h', 0.12), 'bottle': ('survival_pack/WaterBottle_1.glb', 'h', 0.25),
  'gascan': ('survival_pack/GasCan.glb', 'h', 0.44), 'propane': ('survival_pack/PropaneTank.glb', 'h', 0.52), 'radio': ('survival_pack/Radio.glb', 'l', 0.34), 'backpack': ('survival_pack/Backpack.glb', 'h', 0.58),
  'medkit': ('survival_pack/FirstAidKit_Hard.glb', 'l', 0.38), 'axe': ('survival_pack/Axe.glb', 'm', 0.78), 'shovel': ('survival_pack/Shovel.glb', 'm', 1.15), 'bin': ('survival_pack/Trashcan.glb', 'h', 1.05),
  'knife': ('survival_pack/Knife.glb', 'm', 0.3), 'pistol': ('survival_pack/Pistol_1.glb', 'm', 0.24), 'revolver': ('survival_pack/Revolver_1.glb', 'm', 0.27), 'shotgun': ('survival_pack/Shotgun_1.glb', 'm', 1.05),
  'chair': ('house_interior_pack/Chair_1.glb', 'h', 0.95), 'stool': ('house_interior_pack/Stool.glb', 'h', 0.7), 'table': ('house_interior_pack/Table_RoundSmall.glb', 'h', 0.74), 'carpet': ('house_interior_pack/Carpet_1.glb', 'l', 2.3),
  'crate': ('real_time_strategy_pack/Crate.glb', 'h', 0.7), 'crates': ('real_time_strategy_pack/Crate_Stack1.glb', 'h', 1.3), 'logs': ('real_time_strategy_pack/Logs.glb', 'l', 1.7),
  'rockA': ('nature_pack/Rock_1.glb', 'h', 1.0, 'sand'), 'rockB': ('nature_pack/Rock_4.glb', 'l', 1.4, 'sand'), 'tank': ('tank_pack/Tank2.glb', 'l', 6.6, 'rust'),
}
def recolour(rgb, how):
    r, g, b = [c / 255 for c in rgb]; h, s, v = colorsys.rgb_to_hsv(r, g, b)
    if how == 'sand': h, s, v = 0.09, 0.2, min(1, v * 1.02)   # grey rock to desert stone
    elif how == 'dry': h, s, v = 0.2, s * 0.55, v * 0.8       # green leaves to dry scrub
    elif how == 'rust': s, v = s * 0.9, v * 0.95              # a hull left out for years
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
js = '/* Public-domain (CC0) models by Quaternius, from quaternius.com: sized, welded and recoloured for this game by pack_convert.py. */\nvar PACK = ' + json.dumps(packs, separators=(',', ':')) + ';\nvar PACK_COLOURS = ' + json.dumps(sorted(colours)) + ';\n'
open(out, 'w').write(js); print(len(packs), 'models,', tris_all, 'triangles,', len(colours), 'colours,', round(len(js) / 1024), 'KB')
