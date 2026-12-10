# The six knives of Idol Hands. Kitchen knife and hunting knife are free models (Godot Dojo XR Weapons pack, CC0; Vinrax on OpenGameArt, CC0), turned
# and sized here. The karambit, the butterfly knife, the kukri and the solid gold karambit are made here: no free model of them could be fetched.
# Every knife ends up in a gun's frame: the grip at the origin, the blade pointing forward (-z), the edge down. Run: python3 make_knives.py
import math, json, sys
import numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, '/home/claude/gear')
from gk import *

OUT = '/home/claude/gear/out/'

def smooth(pts, n):
    """A smooth curve through the points (Catmull-Rom), n points evenly spread along it."""
    P = np.asarray(pts, float); Q = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); out = []
    for i in range(len(P) - 1):
        p0, p1, p2, p3 = Q[i], Q[i + 1], Q[i + 2], Q[i + 3]
        for t in np.linspace(0, 1, 12, endpoint=False):
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    out.append(P[-1]); out = np.array(out); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(out, axis=0), axis=1))]
    s = np.linspace(0, d[-1], n); return np.stack([np.interp(s, d, out[:, 0]), np.interp(s, d, out[:, 1])], 1)

def blade_paint(coat, steel, vb, fuller=None, seed=3, edge=(236, 238, 242)):
    """The blade's patch: the flat (coated or satin), the ground bevel below it, the bright edge."""
    def paint(h, w):
        a = brushed(h, w, coat, seed, 0.09); k = int(h * vb)
        a[k:] = brushed(h - k, w, steel, seed + 1, 0.12)
        ramp = np.linspace(0.92, 1.12, h - k)[:, None, None]; a[k:] *= ramp
        a[k:k + 1] *= 0.72                                     # the grind line
        a[-2:] = np.array(edge, float)
        if fuller: f0, f1 = int(h * fuller[0]), int(h * fuller[1]); a[f0:f1, int(w * 0.08):int(w * 0.62)] *= 0.62
        return a
    return paint

# ------------------------------------------------------------------ karambit (and the gold one)
def karambit(gold=False):
    M = Mesh(base=(40, 40, 42)); Rc = 0.10; d2r = math.pi / 180
    g0 = 75 * d2r; c0 = np.array([Rc * math.cos(g0), Rc * math.sin(g0)]); tang = np.array([-math.sin(g0), math.cos(g0)]); al = math.atan2(0, -1) - math.atan2(tang[1], tang[0])
    ca, sa = math.cos(al), math.sin(al)
    def T(p):                                                  # the arc's points into the hand's frame: the grip at the origin, its line along z
        p = np.asarray(p, float) - c0; return np.stack([p[..., 0] * ca - p[..., 1] * sa, p[..., 0] * sa + p[..., 1] * ca], -1)
    def arc(phi, r): return np.stack([r * np.cos(phi), r * np.sin(phi)], -1)
    GOLD = (214, 168, 62); GOLD_HI = (255, 226, 128); GOLD_LO = (160, 114, 30)
    # the blade: a claw, wide at its root, the edge on the inside of the curve
    ph = np.linspace(104, 160, 22) * d2r; t = (ph - ph[0]) / (ph[-1] - ph[0])
    spine = T(arc(ph, Rc + 0.0165 * (1 - t ** 1.7) - 0.005 * t)); edge = T(arc(ph, Rc - 0.0150 * (1 - t ** 2.4) - 0.005 * t))
    vbl = M.patch(0.30, blade_paint(GOLD if gold else (34, 35, 38), GOLD_HI if gold else (176, 180, 186), 0.42, seed=5, edge=(255, 240, 170) if gold else (236, 238, 242)))
    blade(M, spine, edge, 0.0042, 0.42, vbl, taper=1 - 0.55 * t ** 2)
    # the handle: two scales on a full tang, with finger swells
    hp = np.linspace(44, 105, 20) * d2r; s = (hp - hp[0]) / (hp[-1] - hp[0]); cl = T(arc(hp, Rc + 0.0008))
    def hpaint(h, w):
        if gold:
            a = brushed(h, w, GOLD, 11, 0.07)
            def eng(d, im):                                    # engraved scrollwork: dark cut lines
                for r in range(-2, 9):
                    y = r * h / 6.0
                    for x in range(-20, w + 20, 22): d.arc([x, y, x + 26, y + h / 3.2], 200, 350, fill=GOLD_LO, width=1); d.arc([x + 9, y + 4, x + 20, y + 12], 20, 200, fill=GOLD_LO, width=1)
            a = draw_on(a, eng)
        else:
            a = flat(h, w, (26, 27, 29), 12, 0.10, 0.04); yy, xx = np.mgrid[0:h, 0:w]; a[((xx + yy) % 5 == 0) | ((xx - yy) % 5 == 0)] *= 1.55      # checkered G10
        def pins(d, im):
            for u in (0.2, 0.52, 0.84):
                for row in (0, h // 2, h):
                    x = u * w; d.ellipse([x - 4, row - 4, x + 4, row + 4], fill=GOLD_HI if gold else (150, 153, 158), outline=GOLD_LO if gold else (60, 62, 66))
        return draw_on(a, pins)
    vh = M.patch(0.30, hpaint)
    rb = 0.0128 + 0.0014 * np.sin(s * math.pi * 3.0 - 0.4) - 0.0012 * (s > 0.92); ra = np.full_like(s, 0.0074); ra[0] = ra[-1] = 0.0062
    P3 = np.stack([np.zeros(len(cl)), cl[:, 1], cl[:, 0]], 1); tube(M, P3, ra, rb, vh, n=12)
    # the ring at the butt
    vr = M.patch(0.10, lambda h, w: brushed(h, w, GOLD if gold else (46, 47, 50), 14, 0.10))
    rc_phi = (44 - (0.0175 + 0.004) / Rc / d2r) * d2r; rc = T(arc(np.array([rc_phi]), Rc + 0.0008))[0]; th = np.linspace(0, 2 * math.pi, 22, endpoint=False)
    ring = np.stack([np.zeros(22), rc[1] + 0.0172 * np.sin(th), rc[0] + 0.0172 * np.cos(th)], 1); tube(M, ring, 0.0040, 0.0046, vr, n=8, closed=True)
    # a steel collar where the blade leaves the handle
    vc = M.patch(0.06, lambda h, w: brushed(h, w, GOLD_HI if gold else (120, 123, 128), 15, 0.08))
    bp = T(arc(np.array([103.5, 105.5]) * d2r, Rc + 0.0008)); tube(M, np.stack([np.zeros(2), bp[:, 1], bp[:, 0]], 1), 0.0084, 0.0150, vc, n=12)
    return M

# ------------------------------------------------------------------ butterfly knife: a blade and two handles that swing round their pins
def butterfly():
    M = Mesh(base=(120, 122, 126)); zp = -0.056; L = 0.118; hw = 0.0052
    M.group('blade')
    zs = np.array([0.0, -0.030, -0.060, -0.080, -0.094, -0.103, -0.108]) + zp
    spine = smooth(np.stack([zs, [0.0098, 0.0100, 0.0100, 0.0092, 0.0066, 0.0030, -0.0010]], 1), 18)
    edge = smooth(np.stack([zs, [-0.0098, -0.0102, -0.0104, -0.0100, -0.0082, -0.0050, -0.0010]], 1), 18)
    vbl = M.patch(0.26, blade_paint((150, 154, 160), (206, 209, 214), 0.5, fuller=(0.16, 0.30), seed=21))
    blade(M, spine, edge, 0.0030, 0.5, vbl, taper=np.linspace(1, 0.5, 18))
    vt = M.patch(0.07, lambda h, w: brushed(h, w, (140, 143, 148), 22, 0.08))
    box(M, (0, 0, zp + 0.005), (0.0030, 0.0196, 0.014), vt)                                    # the tang, with the two pins through it
    vp = M.patch(0.07, lambda h, w: brushed(h, w, (188, 160, 92), 23, 0.08))
    for y in (hw + 0.0004, -hw - 0.0004): cyl(M, (-0.0066, y, zp), (0.0066, y, zp), 0.0030, 0.0030, vp, n=10)
    cyl(M, (-0.0042, 0, zp + 0.0085), (0.0042, 0, zp + 0.0085), 0.0017, 0.0017, vp, n=8)      # the tang pin the handles close against
    def hpaint(h, w):
        a = brushed(h, w, (96, 99, 104), 24, 0.10)
        def holes(d, im):
            for i in range(6):
                x = (0.16 + i * 0.135) * w; d.rounded_rectangle([x - 0.045 * w, h * 0.30, x + 0.045 * w, h * 0.70], radius=4, fill=(24, 25, 27))
            d.line([0, 2, w, 2], fill=(150, 153, 158)); d.line([0, h - 3, w, h - 3], fill=(60, 62, 66))
        return draw_on(a, holes)
    for name, sgn in (('a', 1), ('b', -1)):
        M.group(name); vh = M.patch(0.16, hpaint); yc = sgn * (hw + 0.0004)
        box(M, (0, yc, zp + L / 2 - 0.004), (0.0108, 2 * hw, L), vh)
        if name == 'b':                                                                          # the latch at the end of the bite handle
            vl = M.patch(0.05, lambda h, w: brushed(h, w, (70, 72, 76), 25, 0.08)); box(M, (0, yc + 0.0052, zp + L - 0.008), (0.0036, 0.0118, 0.006), vl)
    M.end_group(); M.piv = {'a': [hw + 0.0004, zp], 'b': [-hw - 0.0004, zp]}
    return M

# ------------------------------------------------------------------ kukri: the heavy forward-curved chopper
def kukri():
    M = Mesh(base=(120, 110, 96)); n = 26
    spine = smooth([(-0.056, 0.0165), (-0.110, 0.0215), (-0.165, 0.0215), (-0.215, 0.0090), (-0.265, -0.0120), (-0.305, -0.0350), (-0.332, -0.0560)], n)
    edge = smooth([(-0.056, -0.0125), (-0.085, -0.0150), (-0.135, -0.0190), (-0.190, -0.0330), (-0.245, -0.0550), (-0.295, -0.0680), (-0.332, -0.0560)], n)
    def bpaint(h, w):
        a = blade_paint((132, 134, 138), (204, 206, 210), 0.5, seed=31)(h, w)
        def marks(d, im):
            d.line([w * 0.05, h * 0.10, w * 0.50, h * 0.10], fill=(88, 90, 94), width=2); d.line([w * 0.05, h * 0.16, w * 0.44, h * 0.16], fill=(100, 102, 106), width=1)      # the two grooves along the spine
        return draw_on(a, marks)
    vb = M.patch(0.34, bpaint); blade(M, spine, edge, 0.0072, 0.5, vb, nv=8, taper=np.linspace(1, 0.42, n))
    # the cho: the small notch in the edge by the handle (a block of the blade's own steel, cut dark)
    vn = M.patch(0.05, lambda h, w: brushed(h, w, (60, 61, 64), 32, 0.08)); box(M, (0, -0.0142, -0.071), (0.0076, 0.0050, 0.0060), vn)
    zs = np.linspace(0.056, -0.052, 16); s = (0.056 - zs) / 0.108
    rb = 0.0165 + 0.0050 * np.exp(-((s - 0.0) / 0.10) ** 2) + 0.0016 * np.exp(-((s - 0.52) / 0.05) ** 2) - 0.0015 * np.sin(s * math.pi); ra = 0.0118 + 0.0022 * np.exp(-((s - 0.0) / 0.10) ** 2) + 0.0010 * np.exp(-((s - 0.52) / 0.05) ** 2)
    def hpaint(h, w):
        a = wood(h, w, (104, 60, 34), 33, 0.62)
        def rings(d, im):
            for u in (0.50, 0.545): d.line([u * w, 0, u * w, h], fill=(52, 28, 14), width=2)
        return draw_on(a, rings)
    vh = M.patch(0.30, hpaint); tube(M, np.stack([np.zeros(16), np.full(16, 0.0015), zs], 1), ra, rb, vh, n=12)
    vbr = M.patch(0.08, lambda h, w: brushed(h, w, (196, 158, 76), 34, 0.10))
    tube(M, np.array([[0, 0.0015, -0.050], [0, 0.0015, -0.0575]]), 0.0128, 0.0178, vbr, n=12)   # the brass bolster
    tube(M, np.array([[0, 0.0015, 0.0555], [0, 0.0015, 0.0600]]), 0.0142, 0.0218, vbr, n=12)    # the butt plate
    return M

# ------------------------------------------------------------------ the two free models
def from_glb(path):
    import trimesh
    m = trimesh.load(path, force='mesh', process=False); V = np.asarray(m.vertices, float); F = np.asarray(m.faces, int)
    uv = getattr(m.visual, 'uv', None); img = None
    try: img = m.visual.material.baseColorTexture
    except Exception: pass
    return V, F, (np.asarray(uv, float) if uv is not None else None), img

def kitchen():
    """Godot Dojo's kitchen knife: it comes plain, so its steel and its black riveted handle are painted here."""
    V, F, uv, img = from_glb('/home/claude/gear/opt/xr_kitchen_knife.glb')
    lo, hi = V.min(0), V.max(0); ax = int(np.argmax(hi - lo)); thin = int(np.argmin(hi - lo)); up = 3 - ax - thin
    P = np.stack([V[:, thin], V[:, up], V[:, ax]], 1); P -= (P.min(0) + P.max(0)) / 2
    L = P[:, 2].max() - P[:, 2].min(); P *= 0.315 / L
    # which end is the handle: the narrower-in-height, thicker end
    zs = P[:, 2]; front = P[zs < 0]; back = P[zs > 0]
    if (front[:, 0].max() - front[:, 0].min()) > (back[:, 0].max() - back[:, 0].min()): P[:, 2] *= -1; P[:, 0] *= -1      # the thick end is the handle: it goes to +z
    zs = P[:, 2]; hz0 = zs.max() - 0.118                                                        # the handle is the last 12 cm
    # edge down: the blade's belly (its lowest point) should be below the handle's line
    bl = P[zs < hz0]
    if abs(bl[:, 1].max()) > abs(bl[:, 1].min()): P[:, 1] *= -1; P[:, 0] *= -1
    P[:, 2] -= (hz0 + zs.max()) / 2; P[:, 1] -= np.median(P[P[:, 2] > -0.05][:, 1])
    M = Mesh(base=(150, 152, 156))
    def bpaint(h, w):
        a = brushed(h, w, (168, 171, 176), 41, 0.10); k = int(h * 0.62); a[k:] = brushed(h - k, w, (208, 210, 214), 42, 0.10); a[-2:] = (238, 240, 244); return a
    def hpaint(h, w):
        a = flat(h, w, (30, 30, 32), 43, 0.08, 0.05)
        def riv(d, im):
            for u in (0.2, 0.5, 0.8): d.ellipse([u * w - 5, h * 0.5 - 5, u * w + 5, h * 0.5 + 5], fill=(170, 172, 176), outline=(70, 72, 76))
        return draw_on(a, riv)
    vb = M.patch(0.5, bpaint); vh = M.patch(0.5, hpaint)
    ish = P[:, 2] > -0.059; zb = P[~ish][:, 2]; yb = P[~ish][:, 1]; zh = P[ish][:, 2]; yh = P[ish][:, 1]
    UV = np.zeros((len(P), 2))
    UV[~ish, 0] = (zb.max() - zb) / (zb.max() - zb.min() + 1e-9); UV[~ish, 1] = vb[0] + (vb[1] - vb[0]) * (yb - yb.min()) / (yb.max() - yb.min() + 1e-9)
    UV[ish, 0] = (zh.max() - zh) / (zh.max() - zh.min() + 1e-9); UV[ish, 1] = vh[0] + (vh[1] - vh[0]) * (yh - yh.min()) / (yh.max() - yh.min() + 1e-9)
    M.add(P, UV, F); return M

def hunting():
    """Vinrax's knife: the leather-wrapped hunting knife, with its own texture."""
    V, F, uv, img = from_glb('/home/claude/gear/opt/fc_knife.glb')
    lo, hi = V.min(0), V.max(0); ax = int(np.argmax(hi - lo)); thin = int(np.argmin(hi - lo)); up = 3 - ax - thin
    P = np.stack([V[:, thin], V[:, up], V[:, ax]], 1); P -= (P.min(0) + P.max(0)) / 2; P *= 0.29 / (P[:, 2].max() - P[:, 2].min())
    zs = P[:, 2]; a = P[zs < -0.03]; b = P[zs > 0.03]
    # the handle is the round end (thicker across x); the blade is the thin end
    if (a[:, 0].max() - a[:, 0].min()) > (b[:, 0].max() - b[:, 0].min()): P[:, 2] *= -1; P[:, 0] *= -1
    zs = P[:, 2]; hz0 = zs.max() - 0.115; bl = P[zs < hz0 - 0.03]
    # the edge is the long curved side: on a clip point the spine side has the dip near the tip, so the belly reaches further from the handle's line
    if bl[:, 1].max() - np.median(P[zs > hz0][:, 1]) > np.median(P[zs > hz0][:, 1]) - bl[:, 1].min(): P[:, 1] *= -1; P[:, 0] *= -1
    P[:, 2] -= (hz0 + zs.max()) / 2; P[:, 1] -= np.median(P[P[:, 2] > -0.05][:, 1])
    class Found: pass
    M = Found(); M.groups = {}; im = img.convert('RGB').resize((256, 256), Image.LANCZOS)
    M.arrays = lambda: (P, uv, F); M.image = lambda: im; return M

if __name__ == '__main__':
    import os; os.makedirs(OUT, exist_ok=True); data = {}
    for key, fn in (('kitchen', kitchen), ('hunting', hunting), ('karambit', karambit), ('butterfly', butterfly), ('kukri', kukri), ('gold', lambda: karambit(True))):
        M = fn(); V, UV, F = M.arrays(); img = M.image(); extra = {}
        if getattr(M, 'groups', None): extra['g'] = M.groups
        if getattr(M, 'piv', None): extra['piv'] = M.piv
        write_glb(OUT + 'knife_' + key + '.glb', V, UV, F, img); data['knife:' + key] = pack(V, UV, F, img, extra)
        print(key, len(V), 'verts', len(F), 'tris', 'z', V[:, 2].min().round(3), V[:, 2].max().round(3), 'y', V[:, 1].min().round(3), V[:, 1].max().round(3), 'x', V[:, 0].min().round(4), V[:, 0].max().round(4), 'KB', len(json.dumps(data['knife:' + key])) // 1024)
    json.dump(data, open(OUT + 'knives.json', 'w'))
