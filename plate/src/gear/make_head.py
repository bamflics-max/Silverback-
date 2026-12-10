# Helmets Mk I to IV and their face shields, built round the ape's own measured head (the same way the vests are built round its torso).
# No free model could be fetched, and none would fit this head: a chimp's ears stand out from the skull at eye height, so every helmet is cut
# high over the ears and comes down again in front of and behind them. In the body's own space (the ape's root, life size): y up, +z the face.
# Run: python3 make_head.py
import math, json, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
sys.path.insert(0, '/home/claude/gear')
from gk import *

D = '/home/claude/vest/'; OUT = '/home/claude/gear/out/'
BV = np.load(D + 'body_v.npy'); BF = np.load(D + 'body_f.npy'); DOM = np.array(json.load(open(D + 'body_dom.json')))
HEADV = DOM == 'Head_Bone_03'; hf = BF[HEADV[BF].sum(1) >= 2]; HT = BV[hf]
C = np.array([0.0, 0.470, 0.014])                              # the middle of the skull: the shell is measured out from here

def ray_hits(orig, dirs, tris):
    a, b, c = tris[:, 0], tris[:, 1], tris[:, 2]; e1 = b - a; e2 = c - a; out = np.full(len(dirs), np.nan)
    for i in range(len(dirs)):
        d = dirs[i]; p = np.cross(d, e2); det = (e1 * p).sum(1); ok = np.abs(det) > 1e-12; inv = np.where(ok, 1.0 / np.where(ok, det, 1), 0)
        s = orig - a; u = (s * p).sum(1) * inv; q = np.cross(s, e1); v = (q @ d) * inv; t = (e2 * q).sum(1) * inv
        hit = ok & (u >= -1e-6) & (v >= -1e-6) & (u + v <= 1 + 1e-6) & (t > 1e-6)
        if hit.any():
            ts = t[hit]; pts = orig + d[None, :] * ts[:, None]; keep = ~((np.abs(pts[:, 0]) > 0.071) & (pts[:, 1] < 0.536))      # (not the ears: the shell goes over the skull, the ears stay out)
            if keep.any(): out[i] = ts[keep].max()
    return out

NT, NP = 30, 72; TH = np.linspace(0.0, 2.05, NT); PH = np.linspace(-math.pi, math.pi, NP, endpoint=False)
def dirv(th, ph): return np.stack([np.sin(th) * np.sin(ph), np.cos(th), np.sin(th) * np.cos(ph)], -1)
RH = np.zeros((NT, NP))
for i, th in enumerate(TH): RH[i] = ray_hits(C, dirv(np.full(NP, th), PH), HT)
base = 1 / np.sqrt((np.sin(TH)[:, None] * np.sin(PH)[None, :] / 0.070) ** 2 + (np.cos(TH)[:, None] / 0.098) ** 2 + (np.sin(TH)[:, None] * np.cos(PH)[None, :] / 0.074) ** 2)
RH = np.where(np.isnan(RH), base, RH); RH = np.minimum(RH, base * 1.35)
def blur(a, k=2):
    for _ in range(k): a = (np.roll(a, 1, 1) + np.roll(a, -1, 1) + a * 2) / 4; a[1:-1] = (a[:-2] + a[2:] + a[1:-1] * 2) / 4
    return a
RS = blur(np.maximum.reduce([RH, np.roll(RH, 1, 1), np.roll(RH, -1, 1)]), 3)
def rhead(th, ph):
    th = np.asarray(th, float); ph = np.asarray(ph, float); fi = np.clip(th / TH[-1] * (NT - 1), 0, NT - 1.001); fj = ((ph + math.pi) / (2 * math.pi) * NP) % NP
    i0 = np.floor(fi).astype(int); j0 = np.floor(fj).astype(int); a = fi - i0; b = fj - j0; j1 = (j0 + 1) % NP
    return RS[i0, j0] * (1 - a) * (1 - b) + RS[i0 + 1, j0] * a * (1 - b) + RS[i0, j1] * (1 - a) * b + RS[i0 + 1, j1] * a * b

# where the rim runs, as a height at each angle round the head (0 is the brow, 90 degrees the ear): down at the temples, up over the ears, down at the nape
RIM = [(0, 0.5195), (35, 0.5150), (58, 0.5060), (72, 0.5200), (90, 0.5400), (112, 0.5330), (128, 0.4950), (150, 0.4740), (180, 0.4690)]
def rim_y(ph):
    a = np.abs(np.degrees(np.asarray(ph, float))); xs = [p[0] for p in RIM]; ys = [p[1] for p in RIM]
    fine = np.linspace(0, 180, 181); y = np.interp(fine, xs, ys)
    for _ in range(6): y[1:-1] = (y[:-2] + y[2:] + 2 * y[1:-1]) / 4
    return np.interp(a, fine, y)
def shell_pt(th, ph, pad): return C + dirv(th, ph) * (rhead(th, ph) + pad)[..., None]
def rim_th(ph, pad):
    """The angle down from the crown at which the shell reaches the rim's height, at each angle round."""
    ph = np.asarray(ph, float); lo = np.full(ph.shape, 0.2); hi = np.full(ph.shape, 2.0); yr = rim_y(ph)
    for _ in range(30):
        mid = (lo + hi) / 2; y = shell_pt(mid, ph, pad)[..., 1]; up = y > yr; lo = np.where(up, mid, lo); hi = np.where(up, hi, mid)
    return (lo + hi) / 2

LOOK = {
    1: dict(name='Mk I', paint=(98, 104, 100), dark=(66, 70, 68), strap=(60, 56, 46), pad=0.0075, camo=None, glass=(0.80, 0.90, 0.96, 0.22)),
    2: dict(name='Mk II', paint=(86, 94, 60), dark=(56, 62, 40), strap=(58, 62, 42), pad=0.0090, camo=None, glass=(0.78, 0.90, 0.92, 0.24)),
    3: dict(name='Mk III', paint=(142, 122, 88), dark=(92, 76, 54), strap=(96, 82, 58), pad=0.0090, camo=[(146, 124, 88), (112, 104, 68), (90, 74, 52), (166, 148, 112)], glass=(0.86, 0.84, 0.74, 0.26)),
    4: dict(name='Mk IV', paint=(40, 42, 46), dark=(22, 23, 26), strap=(24, 25, 28), pad=0.0115, camo=None, glass=(0.55, 0.70, 0.78, 0.34)),
}
def camo(h, w, cols, seed):
    a = noise(h, w, 22, seed); b = noise(h, w, 9, seed + 5); f = a * 0.7 + b * 0.3; out = np.zeros((h, w, 3)); cuts = np.quantile(f, [0.34, 0.62, 0.84])
    for i, c in enumerate(cols): out[(f >= ([0] + list(cuts))[i]) & (f < (list(cuts) + [2])[i])] = c
    return np.asarray(Image.fromarray(out.astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6)), float)

def helmet(mark):
    L = LOOK[mark]; pad = L['pad']; M = Mesh(tw=512, th=256, base=L['paint']); nph, nth = 64, 14
    phs = np.linspace(-math.pi, math.pi, nph + 1); tr = rim_th(phs, pad)
    def shell_paint(h, w):
        a = camo(h, w, L['camo'], 40 + mark) if L['camo'] else flat(h, w, L['paint'], 40 + mark, 0.07, 0.10)
        a *= (1 + (noise(h, w, 3, 50 + mark) - 0.5) * 0.10)[:, :, None]
        sc = np.random.default_rng(60 + mark)
        def marks(d, im):
            for i in range(26 if mark != 3 else 10):               # scuffs: short pale scratches
                x = sc.random() * w; y = sc.random() * h; ln = 4 + sc.random() * 14; an = sc.random() * 3.14
                d.line([x, y, x + math.cos(an) * ln, y + math.sin(an) * ln * 0.4], fill=tuple(int(min(255, c * 1.35 + 14)) for c in L['paint']), width=1)
            def patch(ph0, ph1, t0, t1, col):                    # a rectangle on the shell, given as angles round (degrees) and how far down from the crown (0..1)
                d.rectangle([(ph0 + 180) / 360 * w, t0 * h, (ph1 + 180) / 360 * w, t1 * h], fill=col)
            vel = tuple(int(c * 0.62) for c in L['paint'])
            if mark >= 2:                                         # hook-and-loop squares: back, both sides, the crown
                patch(150, 180, 0.42, 0.72, vel); patch(-180, -150, 0.42, 0.72, vel); patch(-60, -28, 0.36, 0.62, vel); patch(28, 60, 0.36, 0.62, vel)
                if mark == 3: patch(-180, 180, 0.0, 0.10, vel)
            if mark == 4:                                         # the heavy one: a welded seam round the crown
                d.line([0, h * 0.30, w, h * 0.30], fill=(70, 72, 78), width=2); d.line([0, h * 0.30 + 2, w, h * 0.30 + 2], fill=(16, 16, 18), width=1)
            if mark == 1:                                         # the old steel pot: a painted stripe worn thin
                d.line([0, h * 0.86, w, h * 0.86], fill=(120, 126, 120), width=2)
        a = draw_on(a, marks)
        a[int(h * 0.94):] *= 0.78                                 # the rim's rolled edge
        return a
    vs = M.patch(0.62, shell_paint)
    M.group('shell')
    V = []; UV = []
    for i in range(nth):
        f = i / (nth - 1)
        for j in range(nph + 1):
            th = tr[j] * f; p = shell_pt(np.array(th), np.array(phs[j]), pad); V.append(p); UV.append([j / nph, vs[1] + (vs[0] - vs[1]) * f])
    M.add(V, UV, grid_faces(nth, nph + 1))
    # the rim: a rolled lip, and the shell's thickness turned in under it
    vr = M.patch(0.06, lambda h, w: flat(h, w, L['dark'], 70 + mark, 0.08, 0.06)); lip = 0.0026 if mark != 1 else 0.0040; tk = 0.0050 if mark < 4 else 0.0072
    V = []; UV = []
    for j in range(nph + 1):
        p0 = shell_pt(np.array(tr[j]), np.array(phs[j]), pad); out = dirv(np.array(tr[j]), np.array(phs[j])); dn = np.array([0, -1.0, 0])
        ring = [p0, p0 + out * lip + dn * 0.0015, p0 + dn * 0.0050, p0 - out * tk + dn * 0.0030, p0 - out * tk + np.array([0, 0.012, 0])]
        for k, q in enumerate(ring): V.append(q); UV.append([j / nph, vr[0] + (vr[1] - vr[0]) * k / 4])
    V2 = np.array(V).reshape(nph + 1, 5, 3).transpose(1, 0, 2).reshape(-1, 3); UV2 = np.array(UV).reshape(nph + 1, 5, 2).transpose(1, 0, 2).reshape(-1, 2)
    M.add(V2, UV2, grid_faces(5, nph + 1))
    def frame(th, ph):                                           # a point on the shell and its own directions: out, up the shell, round the shell
        p = shell_pt(np.array(th), np.array(ph), pad); n = dirv(np.array(th), np.array(ph)); e = 1e-3
        up = shell_pt(np.array(th - e), np.array(ph), pad) - p; up /= np.linalg.norm(up); rd = np.cross(up, n); return p, n, up, rd
    def onshell(th, ph, size, lift, vv, tilt=0.0):               # a block lying on the shell: size (round, up, out)
        p, n, up, rd = frame(th, ph); R = np.stack([rd, up, n], 1)
        box(M, p + n * (lift + size[2] / 2 - 0.001), size, vv, rot=lambda Q: Q @ R.T)
    vd = M.patch(0.08, lambda h, w: flat(h, w, (26, 27, 30), 80 + mark, 0.10, 0.06)); vm = M.patch(0.06, lambda h, w: brushed(h, w, (120, 122, 126), 81, 0.08))
    brow = float(rim_th(np.array([0.0]), pad)[0])
    if mark >= 2:                                                # the shroud on the brow, for a night-vision mount
        onshell(brow - 0.20, 0.0, (0.036, 0.030, 0.0050), 0.0, vd); onshell(brow - 0.20, 0.0, (0.016, 0.014, 0.0080), 0.0, vd)
        for sx in (-1, 1): onshell(brow - 0.20, sx * 0.20, (0.0050, 0.0050, 0.0016), 0.0052, vm)
    if mark >= 3:                                                # side rails over each ear
        for sx in (-1, 1):
            for k, a in enumerate(np.radians([62, 78, 94, 110, 124])):
                t = float(rim_th(np.array([sx * a]), pad)[0]); onshell(t - 0.17, sx * a, (0.023, 0.013, 0.0062), 0.0, vd)
            t = float(rim_th(np.array([sx * math.radians(92)]), pad)[0]); onshell(t - 0.17, sx * math.radians(92), (0.060, 0.0040, 0.0086), 0.0, vd)
    if mark == 4:                                                # the heavy one: a raised brow plate and the bosses the visor swings on
        for a in np.radians(np.linspace(-46, 46, 9)):
            t = float(rim_th(np.array([a]), pad)[0]); onshell(t - 0.10, a, (0.016, 0.022, 0.0042), 0.0, vd)
    if mark != 1:
        for sx in (-1, 1):                                       # the bolts that hold the harness, and the visor's pivot
            for a, dt in ((40, 0.26), (140, 0.30)):
                t = float(rim_th(np.array([sx * math.radians(a)]), pad)[0]); onshell(t - dt, sx * math.radians(a), (0.0056, 0.0056, 0.0022), 0.0, vm)
    # the chin strap: from each temple down the cheek and under the jaw (its own part: a helmet standing on a table is drawn without it)
    M.group('strap')
    vst = M.patch(0.08, lambda h, w: flat(h, w, L['strap'], 90 + mark, 0.12, 0.06))
    for sx in (-1, 1):
        a = sx * math.radians(57); t = float(rim_th(np.array([a]), pad)[0]); top = shell_pt(np.array(t), np.array(a), pad - 0.004) + np.array([0, 0.004, 0])
        pts = np.array([top, [sx * 0.064, 0.470, 0.050], [sx * 0.061, 0.425, 0.052], [sx * 0.045, 0.385, 0.056], [sx * 0.018, 0.3695, 0.058], [0, 0.3675, 0.058]])
        s = np.linspace(0, 1, 14); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))]; d /= d[-1]; path = np.stack([np.interp(s, d, pts[:, k]) for k in range(3)], 1)
        tube(M, path, 0.0058, 0.0011, vst, n=6, up=(0, 0, 1), caps=False)
    box(M, (0.030, 0.3760, 0.058), (0.012, 0.010, 0.004), vd, rot=lambda Q: rotz(Q, 0.5))      # the buckle
    M.end_group()
    return M

def shield(mark):
    """A face shield for its helmet: a curved visor from the brow to under the chin, hung from the temples. Groups: 'frame' (solid) and 'glass'."""
    L = LOOK[mark]; pad = L['pad']; M = Mesh(tw=256, th=256, base=L['dark']); nph, ny = 30, 12
    span = math.radians(78 if mark < 4 else 84); phs = np.linspace(-span, span, nph + 1); ytop, ybot = 0.5170, 0.3860
    def vis(y, ph, lift=0.0):                                    # the visor's surface: over the brow it sits just proud of the helmet's rim, and it bulges to clear the muzzle
        f = (ytop - y) / (ytop - ybot); rf = 0.094 + pad + 0.006 + 0.026 * math.sin(min(1.0, f * 1.15) * math.pi * 0.62) - 0.006 * max(0.0, f - 0.8) / 0.2; rs = 0.079 + pad + 0.004 - 0.004 * f
        r = 1 / math.sqrt((math.cos(ph) / rf) ** 2 + (math.sin(ph) / rs) ** 2) + lift
        return np.array([r * math.sin(ph), y, C[2] - 0.004 + r * math.cos(ph)])
    def edge_y(ph):                                              # the lower edge sweeps up toward the temples
        a = abs(ph) / span; return ybot + (0.468 - ybot) * a ** 2.6
    def sheet(vv, y_of, lift=0.0, ph0=-span, ph1=span, n=nph):
        V = []; UV = []; ps = np.linspace(ph0, ph1, n + 1)
        for i in range(ny + 1):
            for j, ph in enumerate(ps):
                y0, y1 = y_of(ph); y = y0 + (y1 - y0) * i / ny; V.append(vis(y, ph, lift)); UV.append([j / n, vv[1] + (vv[0] - vv[1]) * i / ny])
        M.add(V, UV, grid_faces(ny + 1, n + 1, flip=True))
    M.group('frame')
    vf = M.patch(0.30, lambda h, w: (camo(h, w, L['camo'], 140 + mark) if L['camo'] else flat(h, w, L['paint'], 140 + mark, 0.08, 0.08)))
    vd = M.patch(0.12, lambda h, w: flat(h, w, (26, 27, 30), 141, 0.10, 0.06))
    if mark == 4:                                                # the steel mask: all of it solid but for a window across the eyes
        win = (0.513, 0.462); wspan = math.radians(52)
        sheet(vf, lambda ph: (ytop + 0.004, win[0]), 0.0012); sheet(vf, lambda ph: (win[1], edge_y(ph)), 0.0012)
        for sgn in (-1, 1): sheet(vf, lambda ph: (win[0], win[1]), 0.0012, sgn * wspan, sgn * span, 6)
        for a in np.radians(np.linspace(-66, 66, 7)):            # breathing slots painted as dark bars low on the mask
            p = vis(0.415, a, 0.0020); box(M, p, (0.0040, 0.020, 0.0016), vd, rot=lambda Q, a=a: roty(Q, a))
    else:                                                        # a band along the top (the part bolted to the hinge) and, on the heavier ones, a frame down the sides and along the foot
        bw = (0.0, 0.012, 0.016, 0.0)[mark - 1] if mark > 1 else 0.008
        sheet(vf, lambda ph: (ytop + 0.004, ytop - bw), 0.0016)
        if mark >= 2:
            for sgn in (-1, 1): sheet(vf, lambda ph: (ytop - bw, edge_y(ph)), 0.0016, sgn * (span - math.radians(7)), sgn * span, 2)
        if mark == 3: sheet(vf, lambda ph: (edge_y(ph) + 0.010, edge_y(ph)), 0.0016)
    for sx in (-1, 1):                                           # the hinge at each temple
        p = vis(ytop - 0.004, sx * span, 0.004); cyl(M, p - np.array([sx * 0.004, 0, 0]), p + np.array([sx * 0.004, 0, 0]), 0.0080, 0.0080, vd, n=10)
    M.group('glass')
    vg = M.patch(0.2, lambda h, w: flat(h, w, tuple(int(c * 255) for c in L['glass'][:3]), 142, 0.02, 0.03))
    if mark == 4: sheet(vg, lambda ph: (0.513, 0.462), 0.0, -math.radians(52), math.radians(52), 16)
    else: sheet(vg, lambda ph: (ytop, edge_y(ph)), 0.0)
    M.end_group(); M.glass = L['glass']
    return M

if __name__ == '__main__':
    import os; os.makedirs(OUT, exist_ok=True); data = {}
    for mk in (1, 2, 3, 4):
        for kind, fn in (('helmet', helmet), ('shield', shield)):
            M = fn(mk); V, UV, F = M.arrays(); img = M.image(); extra = {}
            if M.groups: extra['g'] = M.groups
            if getattr(M, 'glass', None): extra['glass'] = M.glass
            write_glb(OUT + '%s_mk%d.glb' % (kind, mk), V, UV, F, img); data['%s:%d' % (kind, mk)] = pack(V, UV, F, img, extra)
            print(kind, mk, len(V), 'verts', len(F), 'tris', 'x', V[:, 0].min().round(3), V[:, 0].max().round(3), 'y', V[:, 1].min().round(3), V[:, 1].max().round(3), 'z', V[:, 2].min().round(3), V[:, 2].max().round(3), len(json.dumps(data['%s:%d' % (kind, mk)])) // 1024, 'KB')
    json.dump(data, open(OUT + 'head.json', 'w'))
