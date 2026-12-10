# The small toolkit the gear models are built with (knives, food, head armor, small parts): meshes from curves, and their textures painted in the same space.
# Life size, in metres. The frame every piece is built in is a gun's: -z is forward (where a barrel or a blade points), +y is up, x is across.
import math, io, base64, json
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

TW = 256

class Mesh:
    """Points, texture coordinates and triangles, gathered part by part. Each part paints its own patch of the one texture."""
    def __init__(s, tw=TW, th=TW, base=(128, 128, 128)):
        s.V = []; s.UV = []; s.F = []; s.n = 0; s.tw = tw; s.th = th
        s.img = np.zeros((th, tw, 3), float); s.img[:] = base; s.next_v = 0.0; s.groups = {}; s.cur = None; s.g0 = 0
    def patch(s, frac, paint):
        """Take the next band of the texture (frac of its height), paint it, return (v0, v1) in texture coordinates (v up)."""
        y0 = int(round(s.next_v * s.th)); y1 = min(s.th, int(round((s.next_v + frac) * s.th))); s.next_v += frac
        h = y1 - y0; a = paint(h, s.tw); s.img[y0:y1] = np.clip(np.asarray(a, float)[:h], 0, 255)
        pad = 1.5 / s.th
        return (1 - y1 / s.th + pad, 1 - y0 / s.th - pad)
    def add(s, V, UV, F):
        V = np.asarray(V, float); F = np.asarray(F, int)
        s.V.append(V); s.UV.append(np.asarray(UV, float)); s.F.append(F + s.n); s.n += len(V)
    def group(s, name):
        """Everything added from here on belongs to the named moving part."""
        s.end_group(); s.cur = name; s.g0 = sum(len(f) for f in s.F)
    def end_group(s):
        if s.cur is not None: s.groups[s.cur] = [s.g0 * 3, (sum(len(f) for f in s.F) - s.g0) * 3]
        s.cur = None
    def arrays(s):
        s.end_group(); return np.concatenate(s.V), np.concatenate(s.UV), np.concatenate(s.F)
    def image(s): return Image.fromarray(np.clip(s.img, 0, 255).astype(np.uint8))

def noise(h, w, scale, seed):
    r = np.random.default_rng(seed); g = r.random((max(2, h // scale + 2), max(2, w // scale + 2)))
    return np.asarray(Image.fromarray((g * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC), float) / 255
def flat(h, w, col, seed=1, grain=0.06, blot=0.05):
    f = 1 + (noise(h, w, 1, seed) - 0.5) * grain + (noise(h, w, 9, seed + 3) - 0.5) * blot
    return np.clip(np.array(col, float)[None, None, :] * f[:, :, None], 0, 255)
def brushed(h, w, col, seed=1, amt=0.10):
    """Metal brushed along the piece: long fine streaks."""
    r = np.random.default_rng(seed); line = r.random((h, 1)) - 0.5; st = np.asarray(Image.fromarray(((line + 0.5) * 255).astype(np.uint8)).resize((w, h), Image.BILINEAR), float) / 255 - 0.5
    f = 1 + st * amt + (noise(h, w, 2, seed + 1) - 0.5) * 0.04
    return np.clip(np.array(col, float)[None, None, :] * f[:, :, None], 0, 255)
def wood(h, w, col, seed=1, dark=0.72):
    """Grain running along the piece (the texture's u)."""
    yy, xx = np.mgrid[0:h, 0:w]; n = noise(h, w, 14, seed); g = np.sin((yy / max(h, 1) * 9 + n * 5 + xx / w * 1.5) * 2 * math.pi) * 0.5 + 0.5
    f = dark + (1 - dark) * g ** 0.7 + (noise(h, w, 1, seed + 2) - 0.5) * 0.06
    return np.clip(np.array(col, float)[None, None, :] * f[:, :, None], 0, 255)
def draw_on(a, fn):
    im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)); fn(ImageDraw.Draw(im), im); return np.asarray(im, float)
def font(px, name='archivoblack/ArchivoBlack-Regular.ttf'):
    return ImageFont.truetype('/usr/share/fonts/truetype/google-fonts/ofl/' + name, px)

def rotx(P, a):
    P = np.asarray(P, float); c, s = math.cos(a), math.sin(a); out = P.copy(); out[..., 1] = P[..., 1] * c - P[..., 2] * s; out[..., 2] = P[..., 1] * s + P[..., 2] * c; return out
def roty(P, a):
    P = np.asarray(P, float); c, s = math.cos(a), math.sin(a); out = P.copy(); out[..., 0] = P[..., 0] * c + P[..., 2] * s; out[..., 2] = -P[..., 0] * s + P[..., 2] * c; return out
def rotz(P, a):
    P = np.asarray(P, float); c, s = math.cos(a), math.sin(a); out = P.copy(); out[..., 0] = P[..., 0] * c - P[..., 1] * s; out[..., 1] = P[..., 0] * s + P[..., 1] * c; return out

def grid_faces(nu, nv, flip=False, wrap_v=False):
    F = []; nvv = nv if wrap_v else nv - 1
    for i in range(nu - 1):
        for j in range(nvv):
            a = i * nv + j; b = i * nv + (j + 1) % nv; c = (i + 1) * nv + (j + 1) % nv; d = (i + 1) * nv + j
            F += [[a, b, c], [a, c, d]] if not flip else [[a, c, b], [a, d, c]]
    return F

def blade(M, spine, edge, thick, vb, vv, nv=7, taper=None, uvflip=False):
    """A blade from its two outlines in the side view. spine, edge: (n, 2) arrays of (z, y), meeting at the tip. thick: at the spine.
    vb: how far from spine to edge the grind starts (0..1). vv: the texture band (v0, v1), spine at v1... edge at v0."""
    S = np.asarray(spine, float); E = np.asarray(edge, float); n = len(S); tp = np.ones(n) if taper is None else np.asarray(taper, float)
    vs = np.linspace(0, 1, nv); vs = np.sort(np.unique(np.concatenate([vs, [vb]]))); nv = len(vs)
    for side in (-1, 1):
        V = []; UV = []
        for i in range(n):
            for v in vs:
                p = S[i] + (E[i] - S[i]) * v; h = thick / 2 * tp[i] * (1.0 if v <= vb else max(0.0, 1 - (v - vb) / (1 - vb)))
                V.append([side * h, p[1], p[0]]); UV.append([i / (n - 1), vv[1] + (vv[0] - vv[1]) * v])
        M.add(V, UV, grid_faces(n, nv, flip=(side < 0)))
    # the flat of the spine, and the butt end
    V = []; UV = []
    for i in range(n):
        h = thick / 2 * tp[i]; V += [[-h, S[i][1], S[i][0]], [h, S[i][1], S[i][0]]]; UV += [[i / (n - 1), vv[1]], [i / (n - 1), vv[1] - 0.02 * (vv[1] - vv[0])]]
    M.add(V, UV, grid_faces(n, 2))
    V = []; UV = []
    for v in vs:
        p = S[0] + (E[0] - S[0]) * v; h = thick / 2 * tp[0] * (1.0 if v <= vb else max(0.0, 1 - (v - vb) / (1 - vb)))
        V += [[-h, p[1], p[0]], [h, p[1], p[0]]]; UV += [[0, vv[1] + (vv[0] - vv[1]) * v]] * 2
    M.add(V, UV, grid_faces(nv, 2, flip=True))

def tube(M, path, ra, rb, vv, n=10, caps=True, up=None, closed=False, uscale=1.0):
    """A handle or a bar: an oval swept along a path. path: (m, 3). ra: half-width across (x-ish), rb: half-height (in the path's plane). vv: texture band.
    The texture's u runs along the path, v round it."""
    P = np.asarray(path, float); m = len(P); ra = np.broadcast_to(np.asarray(ra, float), (m,)); rb = np.broadcast_to(np.asarray(rb, float), (m,))
    T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None] + 1e-12
    if closed: T = (np.roll(P, -1, 0) - np.roll(P, 1, 0)); T /= np.linalg.norm(T, axis=1)[:, None]
    X = np.array([1.0, 0, 0]) if up is None else np.asarray(up, float)
    V = []; UV = []
    for i in range(m):
        a = X - T[i] * (X @ T[i]); a /= np.linalg.norm(a) + 1e-12; b = np.cross(T[i], a)
        for j in range(n):
            th = 2 * math.pi * j / n; V.append(P[i] + a * math.cos(th) * ra[i] + b * math.sin(th) * rb[i]); UV.append([i / (m - 1) * uscale, vv[0] + (vv[1] - vv[0]) * j / n])
    F = grid_faces(m, n, wrap_v=True)
    if closed:
        for j in range(n):
            a_ = (m - 1) * n + j; b_ = (m - 1) * n + (j + 1) % n; c_ = (j + 1) % n; d_ = j; F += [[a_, b_, c_], [a_, c_, d_]]
    M.add(V, UV, F)
    if caps and not closed:
        for end, i in ((0, 0), (1, m - 1)):
            c = len(V); Vc = [P[i]] + [V[i * n + j] for j in range(n)]; UVc = [[i / (m - 1) * uscale, (vv[0] + vv[1]) / 2]] * (n + 1)
            Fc = [[0, 1 + (j + 1) % n, 1 + j] if end == 0 else [0, 1 + j, 1 + (j + 1) % n] for j in range(n)]
            M.add(Vc, UVc, Fc)

def box(M, c, size, vv, rot=None, uu=(0.0, 1.0), bevel=0.0):
    """A block: centre, (x, y, z) size. Its long faces take the texture band; rot(P) turns it before it is put at c."""
    sx, sy, sz = [d / 2 for d in size]; V = []; UV = []; F = []
    faces = [((1, 0, 0), (0, 0, 1), (0, 1, 0), sx, sz, sy), ((-1, 0, 0), (0, 0, -1), (0, 1, 0), sx, sz, sy), ((0, 1, 0), (0, 0, 1), (-1, 0, 0), sy, sz, sx), ((0, -1, 0), (0, 0, 1), (1, 0, 0), sy, sz, sx),
             ((0, 0, 1), (1, 0, 0), (0, 1, 0), sz, sx, sy), ((0, 0, -1), (-1, 0, 0), (0, 1, 0), sz, sx, sy)]
    for nrm, ua, va, dn, du, dv in faces:
        nrm, ua, va = np.array(nrm, float), np.array(ua, float), np.array(va, float); k = len(V)
        if np.dot(np.cross(ua, va), nrm) < 0: ua = -ua
        for (a, b) in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
            V.append(nrm * dn + ua * a * du + va * b * dv); UV.append([uu[0] + (uu[1] - uu[0]) * (a + 1) / 2, vv[0] + (vv[1] - vv[0]) * (b + 1) / 2])
        F += [[k, k + 1, k + 2], [k, k + 2, k + 3]]
    V = np.array(V)
    if rot is not None: V = rot(V)
    M.add(V + np.asarray(c, float), UV, F)

def cyl(M, p0, p1, r0, r1, vv, n=14, caps=True, uu=(0.0, 1.0), cap_vv=None):
    """A round bar from p0 to p1 (radii r0, r1). The texture's u goes round it, v along it."""
    p0 = np.asarray(p0, float); p1 = np.asarray(p1, float); ax = p1 - p0; L = np.linalg.norm(ax); ax /= L
    a = np.cross(ax, [0, 1, 0]);
    if np.linalg.norm(a) < 1e-6: a = np.cross(ax, [1, 0, 0])
    a /= np.linalg.norm(a); b = np.cross(ax, a); V = []; UV = []
    for i, (p, r, t) in enumerate(((p0, r0, 0), (p1, r1, 1))):
        for j in range(n + 1):
            th = 2 * math.pi * j / n; V.append(p + (a * math.cos(th) + b * math.sin(th)) * r); UV.append([uu[0] + (uu[1] - uu[0]) * j / n, vv[0] + (vv[1] - vv[0]) * t])
    F = grid_faces(2, n + 1)
    M.add(V, UV, F)
    if caps:
        cv = cap_vv or vv
        for end, (p, r) in enumerate(((p0, r0), (p1, r1))):
            Vc = [p] + [p + (a * math.cos(2 * math.pi * j / n) + b * math.sin(2 * math.pi * j / n)) * r for j in range(n)]
            UVc = [[0.5, (cv[0] + cv[1]) / 2]] + [[0.5 + 0.45 * math.cos(2 * math.pi * j / n) * (uu[1] - uu[0]), (cv[0] + cv[1]) / 2 + 0.45 * math.sin(2 * math.pi * j / n) * (cv[1] - cv[0])] for j in range(n)]
            Fc = [[0, 1 + j, 1 + (j + 1) % n] if end == 0 else [0, 1 + (j + 1) % n, 1 + j] for j in range(n)]
            M.add(Vc, UVc, Fc)

def lathe(M, prof, vv, n=18, axis='y', centre=(0, 0, 0), uu=(0.0, 1.0)):
    """A shape turned on a lathe: prof is (k, 2) of (radius, height along the axis). The texture's u goes round, v up the profile."""
    prof = np.asarray(prof, float); k = len(prof); V = []; UV = []
    d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(prof, axis=0), axis=1))]; d /= d[-1] if d[-1] > 0 else 1
    for i in range(k):
        for j in range(n + 1):
            th = 2 * math.pi * j / n; r, h = prof[i]
            p = [r * math.cos(th), h, r * math.sin(th)] if axis == 'y' else [r * math.cos(th), r * math.sin(th), h]
            V.append(np.array(p) + np.asarray(centre, float)); UV.append([uu[0] + (uu[1] - uu[0]) * ((1 - j / n) if axis == 'y' else j / n), vv[0] + (vv[1] - vv[0]) * d[i]])      # (turned on y, the picture would read backwards from outside: its u is flipped)
    M.add(V, UV, grid_faces(k, n + 1, flip=(axis == 'y')))

def write_glb(path, V, UV, Fc, img):
    import trimesh
    m = trimesh.Trimesh(V, Fc, process=False); mat = trimesh.visual.material.PBRMaterial(baseColorTexture=img, metallicFactor=0.0, roughnessFactor=0.9, doubleSided=True)
    m.visual = trimesh.visual.TextureVisuals(uv=UV, image=img, material=mat); m.export(path)

def pack(V, UV, Fc, img, extra=None, quality=86):
    """One model as the page wants it: points as 16-bit steps of q metres, texture coordinates, triangles, and the picture."""
    V = np.asarray(V, float); q = max(1.0 / 20000, float(np.abs(V).max()) / 32000)
    buf = io.BytesIO(); img.convert('RGB').save(buf, 'JPEG', quality=quality)
    d = dict(q=q, p=base64.b64encode(np.round(V / q).astype('<i2').tobytes()).decode(), uv=base64.b64encode(np.round(np.clip(UV, 0, 1) * 65535).astype('<u2').tobytes()).decode(),
             i=base64.b64encode(np.asarray(Fc).astype('<u2').tobytes()).decode(), tex='data:image/jpeg;base64,' + base64.b64encode(buf.getvalue()).decode(), n=len(V), t=len(Fc))
    if extra: d.update(extra)
    return d
