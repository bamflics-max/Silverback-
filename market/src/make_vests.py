# Idol Hands: the four vests (Mk I to IV), built around the ape's own measured torso.
# Each is made in the torso's "unwrapped" space (angle round the body, height), so it follows the fur exactly,
# and its texture is painted in that same space, so webbing, stitching and panels line up with the shapes.
# Out: vest_mkN.glb (previews), vests.json (for the game's vest_models.js).
import json, math, base64, io, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

D = '/home/claude/vest/'
BV = np.load(D + 'body_v.npy'); BF = np.load(D + 'body_f.npy'); DOM = json.load(open(D + 'body_dom.json'))
TORSO = np.array([d in ('Bottom_bone_01', 'Chest_bone_02') for d in DOM]); HEAD = np.array(['ead' in d for d in DOM])
ZC = -0.003                                              # the torso's axis runs up through (0, y, ZC)
rng = np.random.default_rng(7)

# ---------------------------------------------------------------- rays against the body
def ray_hits(orig, dirs, tris):
    """orig (n,3), dirs (n,3), tris (m,3,3) -> t (n,m) with inf where there is no hit"""
    a, b, c = tris[:, 0], tris[:, 1], tris[:, 2]; e1 = b - a; e2 = c - a
    out = np.full((len(orig), len(tris)), np.inf)
    for i in range(len(orig)):
        d = dirs[i]; p = np.cross(d, e2); det = (e1 * p).sum(1); ok = np.abs(det) > 1e-12; inv = np.where(ok, 1.0 / np.where(ok, det, 1), 0)
        s = orig[i] - a; u = (s * p).sum(1) * inv; q = np.cross(s, e1); v = (q @ d) * inv; t = (e2 * q).sum(1) * inv
        hit = ok & (u >= -1e-6) & (v >= -1e-6) & (u + v <= 1 + 1e-6) & (t > 1e-6); out[i, hit] = t[hit]
    return out

tor_f = BF[TORSO[BF].sum(1) >= 2]; TT = BV[tor_f]                                  # the torso's own triangles
NTH, NY = 120, 64; THS = np.linspace(-math.pi, math.pi, NTH, endpoint=False); YS = np.linspace(0.085, 0.40, NY)
RB = np.full((NY, NTH), np.nan)
for iy, y in enumerate(YS):
    o = np.tile([0.0, y, ZC], (NTH, 1)); d = np.stack([np.sin(THS), np.zeros(NTH), np.cos(THS)], 1)
    t = ray_hits(o, d, TT); t[~np.isfinite(t)] = -1; m = t.max(1); RB[iy] = np.where(m > 0, m, np.nan)
# rows the rays missed in places (the armholes, the neck): an ellipse through what they did hit, else the row below
for iy in range(NY):
    row = RB[iy]; bad = ~np.isfinite(row)
    if bad.all(): RB[iy] = RB[iy - 1] * 0.97 if iy else 0.06; continue
    if bad.any():
        good = ~bad; fr = np.nanmax(np.where(np.abs(THS) < 0.6, row, np.nan)) if np.isfinite(np.where(np.abs(THS) < 0.6, row, np.nan)).any() else np.nanmean(row)
        bk = np.nanmax(np.where(np.abs(THS) > math.pi - 0.6, row, np.nan)) if np.isfinite(np.where(np.abs(THS) > math.pi - 0.6, row, np.nan)).any() else fr
        below = RB[iy - 1] if iy else np.full(NTH, np.nanmean(row))
        RB[iy] = np.where(bad, np.minimum(below, np.maximum(fr, bk) * 1.05), row)
for _ in range(2):                                                                 # a light smoothing, round the body and up it
    RB = (np.roll(RB, 1, 1) + 2 * RB + np.roll(RB, -1, 1)) / 4
    RB[1:-1] = (RB[:-2] + 2 * RB[1:-1] + RB[2:]) / 4
def rbody(th, y):
    th = np.asarray(th, float); y = np.asarray(y, float)
    fx = ((th + math.pi) % (2 * math.pi)) / (2 * math.pi) * NTH; i0 = np.floor(fx).astype(int) % NTH; i1 = (i0 + 1) % NTH; a = fx - np.floor(fx)
    fy = np.clip((y - YS[0]) / (YS[-1] - YS[0]) * (NY - 1), 0, NY - 1.001); j0 = np.floor(fy).astype(int); b = fy - j0
    return (RB[j0, i0] * (1 - a) + RB[j0, i1] * a) * (1 - b) + (RB[j0 + 1, i0] * (1 - a) + RB[j0 + 1, i1] * a) * b
def P(th, y, r):                                                                   # a point: angle round the body, height, distance out from the axis
    return np.stack([np.sin(th) * r, y, np.cos(th) * r + ZC], -1)

# how high the shoulders are (for the straps): straight down from above, onto everything but the head
sh_f = BF[(~HEAD[BF]).all(1)]; ST = BV[sh_f]
def top_y(x, z):
    t = ray_hits(np.array([[x, 0.6, z]]), np.array([[0.0, -1.0, 0.0]]), ST)[0]; t = t[np.isfinite(t)]
    return 0.6 - t.min() if len(t) else None

# ---------------------------------------------------------------- mesh building
class Mesh:
    def __init__(self): self.v = []; self.uv = []; self.f = []; self.n = 0
    def add(self, V, UV, Fc):
        V = np.asarray(V, float).reshape(-1, 3); UV = np.asarray(UV, float).reshape(-1, 2); self.v.append(V); self.uv.append(UV); self.f.append(np.asarray(Fc, int).reshape(-1, 3) + self.n); self.n += len(V)
    def grid(self, V, UV, flip=False, mask=None):
        """V (ny, nx, 3), UV (ny, nx, 2): a sheet of quads"""
        ny, nx = V.shape[:2]; idx = np.arange(ny * nx).reshape(ny, nx); a = idx[:-1, :-1]; b = idx[:-1, 1:]; c = idx[1:, 1:]; d = idx[1:, :-1]
        if mask is not None: keep = mask[:-1, :-1] & mask[:-1, 1:] & mask[1:, 1:] & mask[1:, :-1]
        else: keep = np.ones(a.shape, bool)
        t1 = np.stack([a, b, c], -1)[keep]; t2 = np.stack([a, c, d], -1)[keep]; Fc = np.concatenate([t1, t2])
        if flip: Fc = Fc[:, ::-1]
        self.add(V.reshape(-1, 3), UV.reshape(-1, 2), Fc)
    def done(self): return np.concatenate(self.v), np.concatenate(self.uv), np.concatenate(self.f)

# the texture: the lower 62% is the body unwrapped (u: once round, front in the middle; v: height); the strip above holds straps and trim
TW, TH = 512, 512; Y0, Y1 = 0.085, 0.405; VBODY = 0.62
def uv_body(th, y): return np.stack([(np.asarray(th) + math.pi) / (2 * math.pi), (np.asarray(y) - Y0) / (Y1 - Y0) * VBODY], -1)
STRIPS = {'strap': (0.66, 0.74), 'trim': (0.76, 0.80), 'pad': (0.82, 0.92), 'buckle': (0.94, 0.99)}
def uv_strip(name, s, t):                                                          # s along (0..1, repeats), t across (0..1)
    v0, v1 = STRIPS[name]; return np.stack([np.asarray(s, float), v0 + (v1 - v0) * np.asarray(t, float)], -1)

def panel(M, yb, yt, wfun, ofun, thc=None, ny=22, nx=20, tc=0.0, gap=0.0015, rim='trim'):
    """A panel of the vest. wfun(y) -> its half width (radians) at that height; ofun(th, y) -> how far its outside stands off the fur.
       tc: the angle of its middle (0 front, pi back). A rim joins its edge to the fur."""
    ys = np.linspace(yb, yt, ny); us = np.linspace(-1, 1, nx); W = np.array([wfun(y) for y in ys])
    TH_ = tc + W[:, None] * us[None, :]; YY = np.repeat(ys[:, None], nx, 1)
    R = rbody(TH_, YY) + ofun(TH_, YY); Vo = P(TH_, YY, R); M.grid(Vo, uv_body(TH_, YY))
    # the rim: round the edge, from the outside down to the fur
    loop_th = np.concatenate([TH_[0, :], TH_[1:, -1], TH_[-1, -2::-1], TH_[-2:0:-1, 0]]); loop_y = np.concatenate([YY[0, :], YY[1:, -1], YY[-1, -2::-1], YY[-2:0:-1, 0]])
    loop_o = np.concatenate([Vo[0, :], Vo[1:, -1], Vo[-1, -2::-1], Vo[-2:0:-1, 0]]); loop_i = P(loop_th, loop_y, rbody(loop_th, loop_y) + gap)
    n = len(loop_th); s = np.arange(n + 1) / 8.0; lo = np.concatenate([loop_o, loop_o[:1]]); li = np.concatenate([loop_i, loop_i[:1]])
    M.grid(np.stack([lo, li]), np.stack([uv_strip(rim, s, np.zeros(n + 1)), uv_strip(rim, s, np.ones(n + 1))]), flip=True)
def uv_back(th, y):                                                                # the back sits across the seam: split it so each half keeps its own side of the picture
    t = ((np.asarray(th) + math.pi) % (2 * math.pi)) - math.pi; return uv_body(t, y)

def back_panel(M, yb, yt, wfun, ofun, ny=22, nx=20, gap=0.0015, rim='trim'):
    """the same, at the back; built as two halves so the texture's seam falls down its middle"""
    for side in (-1, 1):
        ys = np.linspace(yb, yt, ny); us = np.linspace(0, 1, nx // 2 + 1); W = np.array([wfun(y) for y in ys])
        TH_ = side * (math.pi - W[:, None] * us[None, :]); YY = np.repeat(ys[:, None], len(us), 1)      # from the seam (us 0) out to the panel's edge
        R = rbody(TH_, YY) + ofun(TH_, YY); Vo = P(TH_, YY, R)
        tt = np.where(us[None, :] == 0, side * (math.pi - 1e-6), TH_)
        M.grid(Vo, uv_body(tt, YY), flip=(side > 0))
        e_th = np.concatenate([TH_[0, :], TH_[1:, -1], TH_[-1, -2::-1]]); e_y = np.concatenate([YY[0, :], YY[1:, -1], YY[-1, -2::-1]])
        e_o = np.concatenate([Vo[0, :], Vo[1:, -1], Vo[-1, -2::-1]]); e_i = P(e_th, e_y, rbody(e_th, e_y) + gap); n = len(e_th); s = np.arange(n) / 8.0
        M.grid(np.stack([e_o, e_i]), np.stack([uv_strip(rim, s, np.zeros(n)), uv_strip(rim, s, np.ones(n))]), flip=(side < 0))

def band(M, yb, yt, th0, th1, off, ny=5, nx=26, gap=0.0015, rim='trim', ofun=None):
    """a strip round the side of the body, from angle th0 to th1 (th0 < th1, both on one side)"""
    ys = np.linspace(yb, yt, ny); ths = np.linspace(th0, th1, nx); TH_, YY = np.meshgrid(ths, ys)
    R = rbody(TH_, YY) + (ofun(TH_, YY) if ofun else off); Vo = P(TH_, YY, R); M.grid(Vo, uv_body(TH_, YY))
    for row, fl in ((0, False), (-1, True)):
        lo = Vo[row]; li = P(TH_[row], YY[row], rbody(TH_[row], YY[row]) + gap); s = np.arange(nx) / 8.0
        M.grid(np.stack([lo, li]), np.stack([uv_strip(rim, s, np.zeros(nx)), uv_strip(rim, s, np.ones(nx))]), flip=fl)

def ribbon(M, pts, width, thick, name='strap', across=(1.0, 0.0, 0.0)):
    """a flat strap along a path of points, lying width-wise along 'across', with a little thickness"""
    pts = np.asarray(pts, float); n = len(pts); ax = np.asarray(across, float); tang = np.gradient(pts, axis=0); tang /= np.linalg.norm(tang, axis=1)[:, None]
    up = np.cross(tang, ax); up /= np.linalg.norm(up, axis=1)[:, None]; up *= np.sign((up * (pts - np.array([0, 0.24, ZC]))).sum(1))[:, None]      # away from the body's middle
    L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))]); s = L / 0.05
    a = pts - ax * width / 2 + up * thick; b = pts + ax * width / 2 + up * thick; a0 = pts - ax * width / 2; b0 = pts + ax * width / 2
    M.grid(np.stack([a, b]), np.stack([uv_strip(name, s, np.zeros(n)), uv_strip(name, s, np.ones(n))]))
    M.grid(np.stack([a, a0]), np.stack([uv_strip('trim', s, np.zeros(n)), uv_strip('trim', s, np.ones(n))]), flip=True)
    M.grid(np.stack([b, b0]), np.stack([uv_strip('trim', s, np.zeros(n)), uv_strip('trim', s, np.ones(n))]))

def shoulder_path(xs, zf, yf, zb, yb, off, n=15):
    """from the top of the front panel, over the shoulder, to the top of the back panel, a little off the fur"""
    out = []
    for i in range(n):
        t = i / (n - 1); z = zf + (zb - zf) * t; h = top_y(xs, z); base = yf + (yb - yf) * t
        y = min(max(h + off if h is not None else base, base), 0.379 + off) if 0 < i < n - 1 else base
        out.append([xs, y, z])
    out = np.array(out)
    for _ in range(5): out[1:-1, 1] = (out[:-2, 1] + 2 * out[1:-1, 1] + out[2:, 1]) / 4     # no kinks
    return out

# a plate: a stiff slab laid on the chest (or the back). It keeps its own gentle curve and only leans to follow the body.
def plate_off(yb, yt, wmax, tc, min_off, stiff):
    ys = np.linspace(yb, yt, 14); ths = tc + np.linspace(-wmax, wmax, 15); TH_, YY = np.meshgrid(ths, ys); R = rbody(TH_, YY); pt = P(TH_, YY, R).reshape(-1, 3)
    sgn = 1.0 if abs(tc) < 1 else -1.0; zz = (pt[:, 2] - ZC) * sgn; A = np.stack([np.ones(len(pt)), pt[:, 1], pt[:, 0] ** 2], 1); co, *_ = np.linalg.lstsq(A, zz, rcond=None)
    res = zz - A @ co; co[0] += res.max() + min_off                                 # everywhere at least min_off clear of the fur
    def ofun(th, y):
        r = rbody(th, y); s_, c_ = np.sin(th), np.cos(th) * sgn                     # along the ray, z' = r c, x = r s: solve c0 + c1 y + c2 (r s)^2 = r c for r
        a2 = co[2] * s_ ** 2; b2 = -c_; c2 = co[0] + co[1] * y; disc = np.maximum(b2 ** 2 - 4 * a2 * c2, 0)
        rp = np.where(np.abs(a2) > 1e-9, (-b2 - np.sqrt(disc)) / np.where(np.abs(a2) > 1e-9, 2 * a2, 1), c2 / np.maximum(c_, 1e-6))
        rp = np.where(np.isfinite(rp) & (rp > 0), rp, r + min_off)
        return np.maximum(min_off, stiff * (rp - r) + (1 - stiff) * min_off)
    return ofun

def shape(wtop, wmid, wbot, yb, yt, cut=0.3, foot=0.12):
    """a panel's half width up its height: full across the middle, cut in toward the top (the shoulders), a little toward the bottom"""
    def w(y):
        t = (y - yb) / (yt - yb)
        if t > 1 - cut: return wmid + (wtop - wmid) * ((t - (1 - cut)) / cut) ** 1.5
        if t < foot: return wbot + (wmid - wbot) * (t / foot) ** 0.6
        return wmid
    return w

# ---------------------------------------------------------------- the four vests
def build(mark):
    M = Mesh(); info = {'mark': mark}
    if mark == 1:        # a soft vest: two padded panels that wrap well round the sides, thin straps. No plates.
        fy = (0.128, 0.345); fw = shape(0.34, 1.12, 0.95, *fy, cut=0.36); bw = shape(0.36, 1.12, 0.95, 0.128, 0.352, cut=0.34)
        panel(M, *fy, fw, lambda th, y: 0.007 + 0 * th); back_panel(M, 0.128, 0.352, bw, lambda th, y: 0.007 + 0 * th)
        for sd in (-1, 1):
            band(M, 0.150, 0.178, sd * 1.06 if sd > 0 else -math.pi + 1.06, sd * (math.pi - 1.06) if sd > 0 else -1.06, 0.0095, nx=10)
            band(M, 0.205, 0.233, sd * 1.06 if sd > 0 else -math.pi + 1.06, sd * (math.pi - 1.06) if sd > 0 else -1.06, 0.0095, nx=10)
        strap = (0.026, 0.004, 0.046); info.update(front=(fy, 'soft'), back=((0.128, 0.352), 'soft'))
    else:
        st = {2: 0.55, 3: 0.6, 4: 0.6}[mark]; mo = {2: 0.011, 3: 0.013, 4: 0.015}[mark]; hw = {2: 0.70, 3: 0.78, 4: 0.84}[mark]
        fy = (0.142, 0.350); by = (0.142, 0.356); fw = shape(0.33, hw, hw * 0.9, *fy, cut=0.30); bw = shape(0.36, hw, hw * 0.9, *by, cut=0.26)
        # the cummerbund goes on first (the plates sit over its ends)
        cy = {2: (0.158, 0.222), 3: (0.150, 0.232), 4: (0.146, 0.240)}[mark]
        for sd in (-1, 1):
            a, b = (hw - 0.10, math.pi - hw + 0.10) if sd > 0 else (-math.pi + hw - 0.10, -hw + 0.10)
            band(M, cy[0], cy[1], a, b, 0.0065)
            if mark >= 3:    # side plates in their pockets
                c = sd * math.pi / 2; band(M, cy[0] + 0.006, cy[1] - 0.006, c - 0.30, c + 0.30, 0.0135, nx=9)
        panel(M, *fy, fw, plate_off(*fy, hw, 0.0, mo, st)); back_panel(M, *by, bw, plate_off(*by, hw, math.pi, mo, st))
        if mark == 4:        # the heavy one: a flap over the belly, a collar round the neck
            panel(M, 0.098, 0.150, shape(0.52, 0.52, 0.30, 0.098, 0.150, cut=0.01, foot=0.45), lambda th, y: 0.0085 + 0 * th, ny=8, nx=12)
            ys = np.linspace(0.352, 0.398, 6)
            for sd in (-1, 1):
                ths = np.linspace(0.62, math.pi - 1e-4, 16) * sd; TH_, YY = np.meshgrid(ths, ys); t = (YY - ys[0]) / (ys[-1] - ys[0])
                ease = np.clip((np.abs(TH_) - 0.62) / 0.55, 0, 1); ease = ease * ease * (3 - 2 * ease); YY = ys[0] + (YY - ys[0]) * (0.35 + 0.65 * ease)
                R = (rbody(TH_, np.full_like(YY, 0.352)) + 0.010) * (1 - t) + 0.071 * t; Vo = P(TH_, YY, R)
                M.grid(Vo, uv_strip('pad', np.abs(TH_) * 1.2, t), flip=(sd < 0))
                Vi = P(TH_, YY, R - 0.009); M.grid(Vi, uv_strip('pad', np.abs(TH_) * 1.2, t), flip=(sd > 0))
                M.grid(np.stack([Vo[-1], Vi[-1]]), np.stack([uv_strip('trim', np.abs(ths) * 3, np.zeros(16)), uv_strip('trim', np.abs(ths) * 3, np.ones(16))]), flip=(sd > 0))
                M.grid(np.stack([Vo[:, 0], Vi[:, 0]]), np.stack([uv_strip('trim', t[:, 0], np.zeros(6)), uv_strip('trim', t[:, 0], np.ones(6))]), flip=(sd < 0))
        strap = {2: (0.024, 0.0045, 0.047), 3: (0.034, 0.008, 0.050), 4: (0.042, 0.011, 0.052)}[mark]
        info.update(front=(fy, 'plate'), back=(by, 'plate'), cummerbund=cy)
    # shoulder straps, front panel to back panel
    wd, thk, xs = strap; yf = fy[1] - 0.006; yb_ = (0.352 if mark == 1 else by[1]) - 0.006
    for sd in (-1, 1):
        thf = math.atan2(sd * xs, 0.09); zf = float(P(np.array(thf), np.array(yf), rbody(thf, yf) + 0.008)[2]); thb = math.atan2(sd * xs, -0.09); zb = float(P(np.array(thb), np.array(yb_), rbody(thb, yb_) + 0.008)[2])
        ribbon(M, shoulder_path(sd * xs, zf, yf, zb, yb_, 0.004), wd, thk, name='pad' if mark >= 3 else 'strap')
    V, UV, Fc = M.done(); return V, UV, Fc, info

# ---------------------------------------------------------------- the textures
def noise(h, w, scale, seed):
    r = np.random.default_rng(seed); g = r.random((max(2, h // scale + 2), max(2, w // scale + 2)))
    im = Image.fromarray((g * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC); return np.asarray(im, float) / 255
def fabric(h, w, base, seed, grain=0.10, weave=0.05):
    n = noise(h, w, 1, seed) - 0.5; n2 = noise(h, w, 6, seed + 1) - 0.5; yy, xx = np.mgrid[0:h, 0:w]
    wv = (((xx + yy) % 3 == 0).astype(float) - 0.33) * weave
    f = 1 + n * grain + n2 * 0.10 + wv; return np.clip(np.array(base, float)[None, None, :] * f[:, :, None], 0, 255)
def camo(h, w, cols, seed):
    a = noise(h, w, 22, seed); b = noise(h, w, 9, seed + 5); f = a * 0.7 + b * 0.3; out = np.zeros((h, w, 3)); cuts = np.quantile(f, [0.34, 0.62, 0.84])
    for i, c in enumerate(cols): out[(f >= ([0] + list(cuts))[i]) & (f < (list(cuts) + [2])[i])] = c
    g = Image.fromarray(out.astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6)); return np.asarray(g, float)
LOOK = {
    1: dict(name='Mk I', fab=(92, 98, 104), fab2=(74, 80, 86), web=(60, 64, 70), trim=(44, 47, 52), stitch=(150, 156, 160), velcro=(52, 56, 62), camo=None),
    2: dict(name='Mk II', fab=(88, 96, 62), fab2=(76, 84, 54), web=(66, 73, 46), trim=(46, 51, 33), stitch=(132, 140, 100), velcro=(54, 60, 40), camo=None),
    3: dict(name='Mk III', fab=(140, 118, 84), fab2=(124, 104, 74), web=(112, 94, 66), trim=(78, 64, 44), stitch=(176, 158, 124), velcro=(96, 80, 56), camo=[(146, 124, 88), (112, 104, 68), (90, 74, 52), (166, 148, 112)]),
    4: dict(name='Mk IV', fab=(46, 48, 52), fab2=(38, 40, 44), web=(30, 32, 35), trim=(20, 21, 23), stitch=(96, 100, 106), velcro=(28, 29, 32), camo=None),
}
def texture(mark, info):
    gain = 1.15 if mark == 4 else 1.22                                                              # a little brighter than life, so they still read in Sanctum's gloom
    L = {k: (tuple(min(255, int(c * gain)) for c in v) if isinstance(v, tuple) else [tuple(min(255, int(c * gain)) for c in q) for q in v] if isinstance(v, list) else v) for k, v in LOOK[mark].items()}; hb = int(TH * VBODY); body = fabric(hb, TW, L['fab2'], 10 + mark)
    if L['camo']: body = camo(hb, TW, L['camo'], 40) * (fabric(hb, TW, (255, 255, 255), 12, grain=0.08, weave=0.04) / 255)
    im = Image.fromarray(body.astype(np.uint8)); dr = ImageDraw.Draw(im)
    def px(th, y): return ((th + math.pi) / (2 * math.pi) * TW, (1 - (y - Y0) / (Y1 - Y0)) * hb)      # (the picture's rows run downward)
    def rect(th0, th1, y0, y1, col):
        a = px(th0, y1); b = px(th1, y0); dr.rectangle([a[0], a[1], b[0], b[1]], fill=tuple(int(c) for c in col))
    def webbing(th0, th1, y0, y1, pitch=0.021, tall=0.0125, cell=0.105):
        """rows of sewn webbing: a strip, its shadow, and a bar tack at every loop"""
        y = y1 - tall
        while y >= y0:
            rect(th0, th1, y - 0.0018, y, tuple(c * 0.55 for c in L['trim'])); rect(th0, th1, y, y + tall, L['web'])
            rect(th0, th1, y + tall - 0.0016, y + tall, tuple(min(255, c * 1.22) for c in L['web']))
            t = th0 + cell / 2
            while t < th1: a = px(t, y + tall); b = px(t, y); dr.line([a[0], a[1] + 1, b[0], b[1] - 1], fill=L['stitch'], width=1); t += cell
            y -= pitch
    def stitch_box(th0, th1, y0, y1, inset=0.004, ti=0.028):
        a = px(th0 + ti, y1 - inset); b = px(th1 - ti, y0 + inset)
        for x in range(int(a[0]), int(b[0]), 5): dr.line([x, a[1], x + 2, a[1]], fill=L['stitch']); dr.line([x, b[1], x + 2, b[1]], fill=L['stitch'])
        for y in range(int(a[1]), int(b[1]), 5): dr.line([a[0], y, a[0], y + 2], fill=L['stitch']); dr.line([b[0], y, b[0], y + 2], fill=L['stitch'])
    for where, tc in (('front', 0.0), ('back', math.pi)):
        (yb, yt), kind = info[where]
        for half in ((-1, 1) if tc else (0,)):
            lo, hi = (-0.95, 0.95) if not tc else ((math.pi - 0.95, math.pi) if half > 0 else (-math.pi, -math.pi + 0.95))
            if kind == 'plate':
                mid = yb + (yt - yb) * 0.50
                if not L['camo']:
                    fb = fabric(hb, TW, L['fab'], 20 + mark); a = px(lo, yt); b = px(hi, yb); box = (int(a[0]), int(a[1]), int(b[0]), int(b[1])); im.paste(Image.fromarray(fb.astype(np.uint8)).crop(box), box[:2]); dr = ImageDraw.Draw(im)
                if tc: webbing(lo, hi, yb + 0.010, mid - 0.004); vy0, vy1 = mid + 0.012, yt - 0.030; vw = 0.36      # the back: webbing low, a loop field above
                else:                                                                                # the front: webbing low, a plain stitched field where the four magazine pouches sit, a loop field above
                    webbing(lo, hi, yb + 0.010, 0.222); stitch_box(-0.60, 0.60, 0.226, 0.287, inset=0.003, ti=0.0); vy0, vy1 = 0.294, yt - 0.020; vw = 0.34
                if tc: v0, v1 = (math.pi - vw, math.pi) if half > 0 else (-math.pi, -math.pi + vw)
                else: v0, v1 = -vw, vw
                rect(v0, v1, vy0, vy1, L['velcro']); a = px(v0, vy1); b = px(v1, vy0)
                vn = (noise(int(b[1] - a[1]) + 1, int(b[0] - a[0]) + 1, 1, 77) - 0.5) * 26
                patch = np.asarray(im.crop((int(a[0]), int(a[1]), int(a[0]) + vn.shape[1], int(a[1]) + vn.shape[0])), float) + vn[:, :, None]; im.paste(Image.fromarray(np.clip(patch, 0, 255).astype(np.uint8)), (int(a[0]), int(a[1]))); dr = ImageDraw.Draw(im)
                if tc and half > 0 or not tc:                                                        # a drag handle on the back, a name tape on the front
                    if tc: rect(math.pi - 0.16, math.pi, yt - 0.024, yt - 0.012, L['trim'])
                    else: pass
                if tc and half < 0: rect(-math.pi, -math.pi + 0.16, yt - 0.024, yt - 0.012, L['trim'])
            else:                                                                                    # the soft vest: quilted panels
                for q in range(1, 5):
                    y = yb + (yt - yb) * q / 5; a = px(lo, y); b = px(hi, y)
                    for x in range(int(a[0]), int(b[0]), 4): dr.point((x, a[1]), fill=L['stitch'])
                    dr.line([a[0], a[1] + 1, b[0], b[1] + 1], fill=tuple(int(c * 0.8) for c in L['fab2']))
    if 'cummerbund' in info:
        cy = info['cummerbund']
        for lo, hi in ((0.55, math.pi - 0.55), (-math.pi + 0.55, -0.55)):
            fb = fabric(hb, TW, L['fab'] if not L['camo'] else L['fab2'], 30 + mark)
            if not L['camo']: a = px(lo, cy[1]); b = px(hi, cy[0]); box = (int(a[0]), int(a[1]), int(b[0]), int(b[1])); im.paste(Image.fromarray(fb.astype(np.uint8)).crop(box), box[:2]); dr = ImageDraw.Draw(im)
            webbing(lo, hi, cy[0] + 0.004, cy[1] - 0.003, pitch=0.0215)
            if mark >= 3:
                c = (lo + hi) / 2; rect(c - 0.30, c + 0.30, cy[0] + 0.006, cy[1] - 0.006, L['fab'] if not L['camo'] else L['camo'][2]); stitch_box(c - 0.30, c + 0.30, cy[0] + 0.006, cy[1] - 0.006, inset=0.005, ti=0.03)
    else:                                                                                            # the soft vest's side straps: webbing with a hook-and-loop end
        for lo, hi in ((1.0, math.pi - 1.0), (-math.pi + 1.0, -1.0)):
            for y0, y1 in ((0.150, 0.178), (0.205, 0.233)): rect(lo, hi, y0, y1, L['web']); rect(lo, lo + 0.22, y0 + 0.003, y1 - 0.003, L['velcro']); stitch_box(lo, hi, y0, y1, inset=0.004, ti=0.02)
    # a little shade toward every edge of the unwrapped body, so panels read as padded
    out = Image.new('RGB', (TW, TH), tuple(L['trim'])); out.paste(im, (0, TH - hb)); dr = ImageDraw.Draw(out)
    def strip(name, painter):
        v0, v1 = STRIPS[name]; y0 = int(TH * (1 - v1)); y1 = int(TH * (1 - v0)); painter(y0, y1)
    def p_strap(y0, y1):
        out.paste(Image.fromarray(fabric(y1 - y0, TW, L['web'], 50, grain=0.07, weave=0.09).astype(np.uint8)), (0, y0)); d2 = ImageDraw.Draw(out)
        for yy in (y0 + 3, y1 - 4):
            for x in range(0, TW, 5): d2.line([x, yy, x + 2, yy], fill=L['stitch'])
    def p_trim(y0, y1): out.paste(Image.fromarray(fabric(y1 - y0, TW, L['trim'], 51, grain=0.06, weave=0.03).astype(np.uint8)), (0, y0))
    def p_pad(y0, y1):
        out.paste(Image.fromarray((fabric(y1 - y0, TW, L['fab'], 52) if not L['camo'] else camo(y1 - y0, TW, L['camo'], 41)).astype(np.uint8)), (0, y0)); d2 = ImageDraw.Draw(out)
        for yy in (y0 + 4, y1 - 5):
            for x in range(0, TW, 5): d2.line([x, yy, x + 2, yy], fill=L['stitch'])
        for x in range(0, TW, 26): d2.line([x, y0 + 4, x, y1 - 5], fill=tuple(int(c * 0.82) for c in L['fab']))
    def p_buckle(y0, y1): d2 = ImageDraw.Draw(out); d2.rectangle([0, y0, TW, y1], fill=(24, 25, 27))
    strip('strap', p_strap); strip('trim', p_trim); strip('pad', p_pad); strip('buckle', p_buckle)
    return out

# ---------------------------------------------------------------- out
def write_glb(path, V, UV, Fc, img):
    import trimesh
    m = trimesh.Trimesh(V, Fc, process=False); mat = trimesh.visual.material.PBRMaterial(baseColorTexture=img, metallicFactor=0.0, roughnessFactor=0.95, doubleSided=True)
    m.visual = trimesh.visual.TextureVisuals(uv=UV, image=img, material=mat); m.export(path)
# ---------------------------------------------------------------- the ammo rig: four slim magazine pouches on a strap, following the chest's curve
# (The ape stands sunk in the floor to about 0.15 up its own body, and a hand is 0.05 across, so the pouches can't go lower than about 0.24: any lower and reaching for one slaps the ground.)
RIG_Y = 0.25; RIG_TH = [-0.57, -0.19, 0.19, 0.57]; RIG_POUCH = (0.032, 0.044, 0.018)      # their height on the body; where round it each pouch sits; a pouch's width, height, depth
def rig_slots(V=None):
    """where the four pouches sit: on the fur, or on the front of a vest (V: that vest's points)"""
    out = []
    for th in RIG_TH:
        r = float(rbody(th, RIG_Y))
        if V is not None:
            ang = np.arctan2(V[:, 0], V[:, 2] - ZC); near = (np.abs(ang - th) < 0.17) & (np.abs(V[:, 1] - RIG_Y) < 0.03)
            if near.any(): r = max(r, float(np.hypot(V[near, 0], V[near, 2] - ZC).max()))
        c = P(np.array(th), np.array(RIG_Y), r + RIG_POUCH[2] / 2 - 0.002); out.append([round(float(c[0]), 4), round(float(c[1]), 4), round(float(c[2]), 4), round(th, 4)])
    return out
def rig_belt(n=56, tall=0.017, off=0.0035):
    """the belt the pouches hang on when there is no vest under them: once round the belly"""
    ths = np.linspace(-math.pi, math.pi, n + 1); lo = P(ths, np.full(n + 1, RIG_Y - tall / 2), rbody(ths, np.full(n + 1, RIG_Y - tall / 2)) + off); hi = P(ths, np.full(n + 1, RIG_Y + tall / 2), rbody(ths, np.full(n + 1, RIG_Y + tall / 2)) + off)
    V = np.concatenate([lo, hi]); i = np.arange(n); Fc = np.concatenate([np.stack([i, i + 1, i + n + 2], 1), np.stack([i, i + n + 2, i + n + 1], 1)]); return V, Fc

if __name__ == '__main__':
    marks = [int(a) for a in sys.argv[1:]] or [1, 2, 3, 4]; out = {}
    for mk in marks:
        V, UV, Fc, info = build(mk); img = texture(mk, info); img.save(D + 'vest_mk%d.png' % mk); write_glb(D + 'vest_mk%d.glb' % mk, V, UV, Fc, img)
        buf = io.BytesIO(); img.save(buf, 'JPEG', quality=84); q = 1.0 / 20000
        out[mk] = dict(q=q, p=base64.b64encode(np.round(V / q).astype('<i2').tobytes()).decode(), uv=base64.b64encode(np.round(np.clip(UV, 0, 1) * 65535).astype('<u2').tobytes()).decode(),
                       i=base64.b64encode(Fc.astype('<u2').tobytes()).decode(), tex='data:image/jpeg;base64,' + base64.b64encode(buf.getvalue()).decode(), n=len(V), t=len(Fc))
        print('Mk', mk, len(V), 'verts', len(Fc), 'tris', 'texture', len(buf.getvalue()) // 1024, 'KB', 'bounds', V.min(0).round(3), V.max(0).round(3))
    json.dump(out, open(D + 'vests.json', 'w'))
    if len(marks) == 4:
        slots = {0: rig_slots()}
        for mk in marks: slots[mk] = rig_slots(build(mk)[0])
        BVt, BFt = rig_belt(); q = 1.0 / 20000
        rig = dict(y=RIG_Y, pouch=RIG_POUCH, slots=slots, belt=dict(q=q, p=base64.b64encode(np.round(BVt / q).astype('<i2').tobytes()).decode(), i=base64.b64encode(BFt.astype('<u2').tobytes()).decode()))
        json.dump(rig, open(D + 'rig.json', 'w')); print('rig slots', json.dumps(slots)[:400])
