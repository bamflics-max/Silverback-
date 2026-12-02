const X = window.__xr, G = window.__xrg, R = X.RD, e = 1.5, out = {}, DT = 1 / 72;
out.solid = X.build(); const D = X.size(), k = G.k; out.k = k;
const LX = R.out.x, LZ = R.out.z + 0.4;
function rest(x, z, y, dt) { X.spawn(x, z, 0, e, y || 0); X.step(dt || DT, [0, e, 0], null, null, Math.round(0.9 / (dt || DT))); return X.state().head; }
out.restLanding = rest(LX, LZ); out.eyeAboveGround = +(out.restLanding[1]).toFixed(3); out.eyeFeel = +(out.restLanding[1] / k).toFixed(3);
function push(speed, dt) {
  dt = dt || DT; const h0 = rest(LX, LZ, 0, dt); let y = e - 0.49 + 0.10, maxY = h0[1], s;
  while (y > e - 0.78) { y -= speed * dt; s = X.step(dt, [0, e, 0], [-0.2, y, -0.15], [0.2, y, -0.15]); maxY = Math.max(maxY, s.head[1]); }
  for (let i = 0; i < Math.round(0.08 / dt); i++) { y += 3 * dt; s = X.step(dt, [0, e, 0], [-0.2, y, -0.15], [0.2, y, -0.15]); maxY = Math.max(maxY, s.head[1]); }
  for (let i = 0; i < Math.round(1.6 / dt); i++) { s = X.step(dt, [0, e, 0], [-0.2, e - 0.3, -0.2], [0.2, e - 0.3, -0.2]); maxY = Math.max(maxY, s.head[1]); }
  return { handSpeed: speed, fps: Math.round(1 / dt), riseFeel: +((maxY - h0[1]) / k).toFixed(3), riseWorld: +(maxY - h0[1]).toFixed(2), gorillaTag: +(0.78 - 0.49 + Math.pow(1.1 * speed, 2) / 19.6).toFixed(3) };
}
out.push = [push(1.5), push(2.5), push(3.5), push(2.5, 1 / 36)];
// a dune well outside: does the formula ground hold you up where the sand rises?
let dune = null; for (let x = -60; x > -200 && !dune; x -= 7) for (let z = 60; z < 200; z += 7) { X.spawn(x, z, 0, e, 22); const s = X.step(DT, [0, e, 0], null, null, 330); if (s.head[1] > 3.2) { dune = { at: [x, z], head: s.head, vel: s.vel }; break; } }
out.dune = dune;
// what is solid: just under the sand, inside the south wall, open air in the yard
function firstHit(x, y, z0, z1) { for (let z = z0; z > z1; z -= 0.01) if (!X.clear(x, y, z, 0.05)) return +z.toFixed(2); return null; }
const WX = 15.2; const wallZ = firstHit(WX, 1.5, 21, 14); out.southWallFace = wallZ;
out.clear = { underSand: X.clear(LX, -0.2, LZ, 0.05), yardAir: X.clear(4.5, 1.2, 11.5, 0.1), gateBars: X.clear(0, 1.2, firstHit(0, 1.2, 21, 14) - 0.02, 0.03), wallTop: (() => { for (let y = 1; y < 9; y += 0.02) if (X.clear(WX, y, wallZ - 0.25, 0.05)) return +y.toFixed(2); return null; })() };
function localFor(W) { const c = Math.cos(G.yaw), s = Math.sin(G.yaw); const dx = (W[0] - G.pos.x) / k, dy = (W[1] - G.pos.y) / k, dz = (W[2] - G.pos.z) / k; return [dx * c - dz * s, dy, dx * s + dz * c]; }
function climb(strokes, speed) {      // hand over hand up the outside of the south wall
  const face = wallZ - 0.05; X.spawn(WX, face + 0.5 * k, 0, e); let s = X.step(DT, [0, e, 0], null, null, 50); const y0 = s.head[1], r = D.rHand, top = 0.25, bot = -0.42, n = Math.round((top - bot) / (speed * DT)); let maxY = y0, touched = 0, a;
  for (let st = 0; st < strokes; st++) for (let i = 0; i <= n; i++) {
    const h = X.state().head, t = i / n, side = (st % 2 ? 0.2 : -0.2) * k;
    if (i === 0) a = localFor([h[0] + side, h[1], face + r - 0.015]);
    const b = localFor([h[0] - side, h[1], face + r + 0.2 * k]);
    a[1] = e + top + (bot - top) * t; b[1] = e + bot + (top - bot) * t;
    s = st % 2 ? X.step(DT, [0, e, 0], b, a.slice()) : X.step(DT, [0, e, 0], a.slice(), b); maxY = Math.max(maxY, s.head[1]); if (s.L.coll || s.R.coll) touched++;
  }
  return { strokes, handSpeed: speed, gain: +(X.state().head[1] - y0).toFixed(2), top: +(maxY - y0).toFixed(2), touchedFrames: touched, of: strokes * (n + 1), head: X.state().head };
}
out.climb = [climb(6, 2.0), climb(22, 2.5), climb(22, 1.5)];
// run across the sand: alternate hands pushing back along the ground, toward the gate
function run(strokes, speed) {
  X.spawn(LX, LZ, Math.atan2(1 - LX, 16 - LZ), e); let s = X.step(DT, [0, e, 0], null, null, 40); const p0 = s.head.slice(); let vmax = 0;
  const n = Math.round(0.5 / (speed * DT));
  for (let st = 0; st < strokes; st++) for (let i = 0; i <= n; i++) { const t = i / n, z = -0.35 + 0.5 * t, yDown = e - 0.56, up = [st % 2 ? -0.2 : 0.2, e - 0.3, -0.3], dn = [st % 2 ? 0.2 : -0.2, yDown, z]; s = st % 2 ? X.step(DT, [0, e, 0], up, dn) : X.step(DT, [0, e, 0], dn, up); vmax = Math.max(vmax, Math.hypot(s.vel[0], s.vel[2])); }
  s = X.step(DT, [0, e, 0], [-0.2, e - 0.3, -0.3], [0.2, e - 0.3, -0.3], 30);
  return { strokes, handSpeed: speed, movedWorld: +Math.hypot(s.head[0] - p0[0], s.head[2] - p0[2]).toFixed(2), topSpeedFeel: +(vmax / k).toFixed(2), head: s.head };
}
out.run = [run(8, 2.0), run(8, 3.5)];
return JSON.stringify(out).replace(/\},\{/g, '},\n  {').replace(/,"(\w+)":/g, ',\n "$1":');
