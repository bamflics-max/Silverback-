# Food, the gun attachments and the small parts of Idol Hands.
# The attachments' bodies are free models (zees-games/fc-weapons, "own work", CC0): red dot, 3x prism (our 2x scope), long scope (our 4x), suppressor,
# vertical grip, laser, magazine extension. They come pale grey; here they are darkened to black anodised metal, sized, and their lenses measured.
# Made here because no free model could be fetched: the weapon light, the G17 switch, the can of beans, the ration bar, the mango.
# Frame: a gun's (-z forward, +y up). Each part's origin is where it meets the gun. Run: python3 make_parts.py
import math, json, sys
import numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, '/home/claude/gear')
from gk import *
from make_knives import from_glb

OUT = '/home/claude/gear/out/'

class Found:
    def __init__(s, P, uv, F, im, meta=None): s.P = P; s.uv = uv; s.F = F; s.im = im; s.groups = {}; s.meta = meta or {}
    def arrays(s): return s.P, s.uv, s.F
    def image(s): return s.im

def dark(img, lift=20, gain=52, tint=(1.0, 1.02, 1.07)):
    a = np.asarray(img.convert('RGB').resize((256, 256), Image.LANCZOS), float) / 255
    lum = a.mean(2, keepdims=True); out = (lift + (lum ** 1.5) * gain) * np.array(tint)[None, None, :]
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))

def ends(P):
    """How round the piece is at each end of its length (z): the radius of what is there, and the height of its middle."""
    z0, z1 = P[:, 2].min(), P[:, 2].max(); out = {}
    for name, sel in (('front', P[:, 2] < z0 + 0.004), ('rear', P[:, 2] > z1 - 0.004)):
        q = P[sel]; out[name] = dict(z=float(z0 if name == 'front' else z1), y=float((q[:, 1].min() + q[:, 1].max()) / 2), r=float(min(q[:, 1].max() - q[:, 1].min(), q[:, 0].max() - q[:, 0].min()) / 2))
    return out

def fc(name, length=None, origin='bottom', flip=False, lens=False):
    V, F, uv, img = from_glb('/home/claude/gear/opt/att_' + name + '.glb'); P = V.copy()
    if lens:                                                     # the model's own glass (painted pale blue, with a red reticle) is cut out: the page puts real glass there, to look through
        a = np.asarray(img.convert('RGB'), float); h, w = a.shape[:2]; c = uv[F].mean(1); px = a[np.clip(((1 - c[:, 1]) * h).astype(int), 0, h - 1), np.clip((c[:, 0] * w).astype(int), 0, w - 1)]
        glass = ((px[:, 2] - px[:, 0]) > 22) | ((px[:, 0] - px[:, 2]) > 60); print('  ', name, 'glass triangles cut:', int(glass.sum()), 'of', len(F)); F = F[~glass]
    if flip: P[:, 0] *= -1; P[:, 2] *= -1
    if length: P *= length / (P[:, 2].max() - P[:, 2].min())
    c = (P.min(0) + P.max(0)) / 2; P[:, 0] -= c[0]; P[:, 2] -= c[2]
    if origin == 'bottom': P[:, 1] -= P[:, 1].min()
    elif origin == 'top': P[:, 1] -= P[:, 1].max()
    elif origin == 'rear': P[:, 1] -= c[1]; P[:, 2] -= P[:, 2].max()
    else: P[:, 1] -= c[1]
    return Found(P, uv, F, dark(img))

# ------------------------------------------------------------------ the weapon light
def light():
    M = Mesh(base=(30, 31, 33))
    def knurl(h, w):
        a = flat(h, w, (30, 31, 34), 51, 0.08, 0.04); yy, xx = np.mgrid[0:h, 0:w]; band = (yy > h * 0.30) & (yy < h * 0.62); a[band & (((xx + yy) % 4 == 0) | ((xx - yy) % 4 == 0))] *= 1.7
        a[(yy > h * 0.64) & (yy < h * 0.66)] *= 1.5; a[(yy > h * 0.84) & (yy < h * 0.86)] *= 1.5; return a
    vb = M.patch(0.5, knurl)
    prof = [(0.0001, 0.046), (0.0118, 0.046), (0.0124, 0.044), (0.0124, 0.034), (0.0112, 0.032), (0.0112, -0.012), (0.0128, -0.016), (0.0166, -0.026), (0.0166, -0.044), (0.0150, -0.046), (0.0142, -0.043)]
    lathe(M, prof, vb, n=18, axis='z')
    vl = M.patch(0.14, lambda h, w: flat(h, w, (236, 232, 204), 52, 0.03, 0.03)); cyl(M, (0, 0, -0.0432), (0, 0, -0.0428), 0.0142, 0.0142, vl, n=18)      # the lens
    vc = M.patch(0.16, lambda h, w: flat(h, w, (36, 37, 40), 53, 0.08, 0.04))
    box(M, (0, 0.0152, 0.004), (0.016, 0.009, 0.034), vc); box(M, (0.0098, 0.0150, 0.004), (0.004, 0.012, 0.010), vc)                                      # the rail clamp and its thumb screw
    box(M, (0, 0, 0.0468), (0.012, 0.012, 0.002), M.patch(0.08, lambda h, w: flat(h, w, (60, 64, 60), 54, 0.05, 0.04)))                                    # the tail switch
    V, UV, F = M.arrays(); V = V.copy(); V[:, 1] -= 0.0197                                                                                                # origin: the top of the clamp, where it meets the gun
    f = Found(V, UV, F, M.image(), dict(lens=[0, -0.0197, -0.045], r=0.0142)); return f

# ------------------------------------------------------------------ the switch: the little auto sear that goes on the back of a G17's slide
def switch():
    M = Mesh(base=(28, 28, 30))
    def plate(h, w):
        a = flat(h, w, (30, 30, 33), 61, 0.10, 0.06)
        def marks(d, im): d.ellipse([w * 0.62, h * 0.55, w * 0.74, h * 0.80], fill=(150, 152, 156)); d.line([w * 0.2, h * 0.3, w * 0.5, h * 0.3], fill=(70, 72, 76), width=2)
        return draw_on(a, marks)
    vp = M.patch(0.5, plate); box(M, (0, 0, 0.0032), (0.0245, 0.0300, 0.0064), vp)
    vs = M.patch(0.25, lambda h, w: brushed(h, w, (58, 59, 62), 62, 0.10)); cyl(M, (0.0052, 0.0072, 0.0064), (0.0052, 0.0072, 0.0150), 0.0044, 0.0040, vs, n=10)      # the selector nub
    box(M, (-0.0040, -0.0030, 0.0080), (0.0090, 0.0150, 0.0034), vs)                                                                                         # the sear housing
    V, UV, F = M.arrays(); return Found(V * 1.15, UV, F, M.image())

# ------------------------------------------------------------------ food
def beans():
    M = Mesh(tw=512, th=256, base=(170, 172, 176)); R, H = 0.0372, 0.108
    def label(h, w):
        a = flat(h, w, (150, 34, 26), 71, 0.04, 0.05)
        def art(d, im):
            for x0 in (0, w // 2):
                d.rectangle([x0 + 12, h * 0.16, x0 + w // 2 - 12, h * 0.46], fill=(240, 226, 190)); d.rectangle([x0 + 12, h * 0.16, x0 + w // 2 - 12, h * 0.46], outline=(96, 20, 14), width=2)
                f = font(int(h * 0.20)); tw_ = d.textlength('BEANS', font=f); d.text((x0 + w // 4 - tw_ / 2, h * 0.19), 'BEANS', font=f, fill=(110, 24, 18))
                f2 = font(int(h * 0.075), 'firasans/FiraSans-SemiBold.ttf'); t2 = 'in tomato sauce'; tw2 = d.textlength(t2, font=f2); d.text((x0 + w // 4 - tw2 / 2, h * 0.50), t2, font=f2, fill=(246, 232, 200))
                r = np.random.default_rng(72)
                for i in range(26):                                                              # a heap of beans
                    bx = x0 + w // 4 + (r.random() - 0.5) * w * 0.26; by = h * 0.76 + (r.random() - 0.5) * h * 0.13 - abs(bx - x0 - w // 4) * 0.0; rr = h * 0.045
                    d.ellipse([bx - rr * 1.5, by - rr, bx + rr * 1.5, by + rr], fill=(176, 92, 46), outline=(110, 52, 24))
            d.rectangle([0, 0, w, h * 0.07], fill=(206, 164, 62)); d.rectangle([0, h * 0.93, w, h], fill=(206, 164, 62))
        return draw_on(a, art)
    vl = M.patch(0.62, label)
    lathe(M, [(R, -H / 2 + 0.006), (R, H / 2 - 0.006)], vl, n=24, axis='y')
    def tin(h, w):
        a = brushed(h, w, (186, 188, 192), 73, 0.08); yy, xx = np.mgrid[0:h, 0:w]; a[(yy % 7) < 1] *= 0.86; return a
    vt = M.patch(0.16, tin)
    lathe(M, [(R, H / 2 - 0.006), (R + 0.0012, H / 2 - 0.004), (R + 0.0012, H / 2), (R - 0.002, H / 2), (R - 0.003, H / 2 - 0.0025), (0.0001, H / 2 - 0.0025)], vt, n=24, axis='y')
    lathe(M, [(0.0001, -H / 2 + 0.0025), (R - 0.003, -H / 2 + 0.0025), (R - 0.002, -H / 2), (R + 0.0012, -H / 2), (R + 0.0012, -H / 2 + 0.004), (R, -H / 2 + 0.006)], vt, n=24, axis='y')
    return M

def bar():
    M = Mesh(tw=256, th=256, base=(120, 116, 84)); L = 0.128; n = 22; zs = np.linspace(-L / 2, L / 2, n); e = np.minimum(zs - zs[0], zs[-1] - zs) / 0.014
    rb = 0.0088 * np.clip(e, 0.06, 1) ** 0.6; rb[0] = rb[-1] = 0.0005; ra = np.full(n, 0.0225); ra[0] = ra[-1] = 0.0232
    def wrap(h, w):
        a = flat(h, w, (124, 120, 86), 81, 0.07, 0.10)
        def art(d, im):
            for x in list(range(0, int(w * 0.09), 3)) + list(range(int(w * 0.91), w, 3)): d.line([x, 0, x, h], fill=(96, 92, 64))      # the crimped ends
            f = font(int(h * 0.102)); f2 = font(int(h * 0.055), 'firasans/FiraSans-SemiBold.ttf'); ink = (44, 44, 34)
            y0 = h * 0.635                                                                     # (the top face of the bar is the band of rows round 0.75 of the way down)
            d.text((w * 0.17, y0), 'RATION BAR', font=f, fill=ink); d.text((w * 0.17, y0 + h * 0.135), 'oat and honey  ·  400 kcal', font=f2, fill=ink)
            d.rectangle([w * 0.14, y0 - 3, w * 0.86, y0 + h * 0.215], outline=ink, width=1)
            for i in range(5): d.line([w * 0.2, h * (0.14 + i * 0.05), w * (0.72 - (i % 2) * 0.1), h * (0.14 + i * 0.05)], fill=(88, 86, 62))
        return draw_on(a, art)[:, ::-1]                                                        # (the wrap's texture runs the other way along the bar: painted mirrored so it reads right)
    vw = M.patch(1.0, wrap)
    # the label sits on the top face: the texture's v runs round the bar starting at its side
    tube(M, np.stack([np.zeros(n), np.zeros(n), zs], 1), ra, rb, (vw[0], vw[1]), n=14)
    return M

def mango():
    M = Mesh(tw=256, th=256, base=(220, 160, 40)); nu, nv = 18, 22; V = []; UV = []
    def skin(h, w):
        yy, xx = np.mgrid[0:h, 0:w]; t = yy / h; u = xx / w
        g = np.array([96, 142, 44.0]); y = np.array([238, 184, 52.0]); r = np.array([206, 62, 40.0])
        a = g[None, None, :] * np.clip(1 - t * 2.4, 0, 1)[:, :, None] + y[None, None, :] * (1 - np.clip(1 - t * 2.4, 0, 1))[:, :, None]
        blush = np.clip(1 - np.abs(u - 0.3) * 3.2, 0, 1) * np.clip((t - 0.15) * 2, 0, 1) * np.clip((0.95 - t) * 4, 0, 1) * (0.55 + 0.45 * noise(h, w, 20, 91))
        a = a * (1 - blush[:, :, None]) + r[None, None, :] * blush[:, :, None]
        a *= (1 + (noise(h, w, 1, 92) - 0.5) * 0.05)[:, :, None]
        sp = np.random.default_rng(93).random((h, w)) > 0.992; a[sp] *= 0.72
        return a
    vs = M.patch(0.9, skin)
    for i in range(nu):
        th = math.pi * i / (nu - 1)
        for j in range(nv + 1):
            ph = 2 * math.pi * j / nv; s = math.sin(th); c = math.cos(th)
            x = 0.0345 * s * math.cos(ph); z = 0.0315 * s * math.sin(ph); y = 0.050 * c
            x += 0.0075 * (s ** 2) * (0.5 - 0.5 * c) + 0.004 * c * c * (1 if c < 0 else 0)             # the lopsided cheek and the little beak near the tip
            y -= 0.004 * math.cos(ph) * s
            V.append([x, y, z]); UV.append([j / nv, vs[1] + (vs[0] - vs[1]) * i / (nu - 1)])
    M.add(V, UV, grid_faces(nu, nv + 1, flip=True))
    vt = M.patch(0.1, lambda h, w: flat(h, w, (84, 60, 34), 94, 0.1, 0.08)); cyl(M, (0, 0.047, 0), (0.002, 0.056, 0), 0.0028, 0.0022, vt, n=7)
    return M

if __name__ == '__main__':
    import os; os.makedirs(OUT, exist_ok=True); data = {}
    jobs = [('att:sight', lambda: fc('red_dot', lens=True)), ('att:scope2', lambda: fc('prism_3x', lens=True)), ('att:scope4', lambda: fc('scope_6x', length=0.215, lens=True)), ('att:supp', lambda: fc('suppressor', origin='rear')),
            ('att:grip', lambda: fc('vertical_grip', origin='top')), ('att:laser', lambda: fc('laser', origin='top')), ('att:bigmag', lambda: fc('extended_mag', origin='top')),
            ('att:light', light), ('att:switch', switch), ('food:beans', beans), ('food:bar', bar), ('food:fruit', mango)]
    for key, fn in jobs:
        M = fn(); V, UV, F = M.arrays(); img = M.image(); extra = {}; meta = getattr(M, 'meta', {}) or {}
        if key in ('att:sight', 'att:scope2', 'att:scope4', 'att:supp', 'att:laser'): meta = dict(meta); meta['ends'] = ends(V)
        if meta: extra['m'] = meta
        write_glb(OUT + key.replace(':', '_') + '.glb', V, UV, F, img); data[key] = pack(V, UV, F, img, extra)
        print(key, len(V), 'verts', len(F), 'tris', 'x', V[:, 0].min().round(4), V[:, 0].max().round(4), 'y', V[:, 1].min().round(4), V[:, 1].max().round(4), 'z', V[:, 2].min().round(4), V[:, 2].max().round(4), json.dumps(meta)[:230], len(json.dumps(data[key])) // 1024, 'KB')
    json.dump(data, open(OUT + 'parts.json', 'w'))
