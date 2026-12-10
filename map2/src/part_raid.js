/* ===================================================================== */
/* Raids that count (Dec 8, 2026): Sanctum.                               */
/*  - What you carried on the zipline is on you when you arrive.          */
/*  - The three lifts are real cabins now. Step into one, any time: its   */
/*    gates close over 10 seconds and you're out, back at camp, with what */
/*    you carry. Step out before they shut and it waits for you again.    */
/*  - Getting out makes what you carry yours, and gives XP: 300 for       */
/*    getting out, 1 for every 50 coins your new loot is worth (1,200     */
/*    at most), 1,500 for killing the Keeper (as he falls).               */
/*  - Dying loses everything you took in and everything you found.        */
/*  - Leaving any other way (the page closes) is forgiving: what you took */
/*    in goes back to your storage, what you found stays behind.          */
/* ===================================================================== */
var RAID = { lifts: [], lift: null, t: 0, sec: -1, out: false, died: false, before: null, came: {}, carry0: (IH_S.carry || []).slice() };
function elevator(x, z, nx, nz, y) {                              /* (replaces the flat lift doors: a cabin that stands out from the wall, open at the front) */
  var ry = Math.atan2(nx, nz), rx = nz, rz = -nx, D = 1.5;
  function at(u, h, d) { return V(x + rx * u + nx * d, y + h, z + rz * u + nz * d); }
  box('xMetal', at(-1.2, 1.3, D / 2), 0.1, 2.6, D, ry); box('xMetal', at(1.2, 1.3, D / 2), 0.1, 2.6, D, ry); box('xMetal', at(0, 2.65, D / 2), 2.5, 0.1, D, ry);
  box('xMetal', at(0, 1.3, 0.04), 2.3, 2.6, 0.06, ry); box('xMetal', at(0, 0.012, D / 2), 2.3, 0.024, D, ry);
  box('xMetal', at(-1.15, 1.3, D), 0.2, 2.6, 0.12, ry); box('xMetal', at(1.15, 1.3, D), 0.2, 2.6, 0.12, ry); box('xMetal', at(0, 2.45, D), 2.5, 0.4, 0.12, ry);
  var s = at(0, 2.45, D + 0.07); panel('xExit', s.x, s.y, s.z, nx, nz, 1.0, 0.36);
  var b = at(1.15, 1.25, D + 0.07); box('xBlack', b, 0.12, 0.26, 0.03, ry); var g = at(1.15, 1.3, D + 0.09); box('xGreen', g, 0.05, 0.05, 0.02, ry);
  addLight(at(0, 2.3, D * 0.55), [0.45, 1.0, 0.6], 0.8, 0, 0, 3.4, 'none');
  var L = { x: x, z: z, nx: nx, nz: nz, rx: rx, rz: rz, y: y, ry: ry, D: D, gates: null, shut: 0 }; RAID.lifts.push(L); raidGates(L);      /* (made with the room, so they are drawn, and hidden, with it) */
}
function raidGates(L) {                                           /* two folding gates across the front; they draw shut as the lift gets ready to leave */
  var tex = RAID.gateT || (RAID.gateT = (function () { var c = document.createElement('canvas'); c.width = 128; c.height = 256; var g = c.getContext('2d'); g.clearRect(0, 0, 128, 256); g.strokeStyle = '#8f979c'; g.lineWidth = 7; for (var i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(8 + i * 28, 0); g.lineTo(8 + i * 28, 256); g.stroke(); } g.lineWidth = 4; for (var j = -1; j < 5; j++) { g.beginPath(); g.moveTo(8, j * 64); g.lineTo(120, j * 64 + 64); g.moveTo(120, j * 64); g.lineTo(8, j * 64 + 64); g.stroke(); } var t = new THREE.CanvasTexture(c); return t; })());
  var mat = RAID.gateM || (RAID.gateM = new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide }));
  L.gates = [-1, 1].map(function (sd) {
    var grp = new THREE.Group(), m = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 2.25), mat); m.position.x = -sd * 0.525; grp.add(m);
    grp.position.set(L.x + L.rx * sd * 1.05 + L.nx * (L.D - 0.02), L.y + 1.125, L.z + L.rz * sd * 1.05 + L.nz * (L.D - 0.02)); grp.rotation.y = L.ry; grp.scale.x = 0.1; EX.world.add(grp); return grp;
  });
}
function raidIn(L, p) { var dx = p.x - L.x, dz = p.z - L.z, u = dx * L.rx + dz * L.rz, d = dx * L.nx + dz * L.nz; return Math.abs(u) < 1.08 && d > 0.12 && d < L.D - 0.04 && p.y > L.y - 0.2 && p.y < L.y + 2.6; }
function raidExtract() {
  if (RAID.out) return; RAID.out = true;
  shLeave();                                                      /* what's on you is yours now, and comes along */
  var keep = {}, loot = 0, n = 0; (IH_S.carry || []).forEach(function (id) { keep[id] = 1; });
  wearIds().forEach(function (id) { keep[id] = 1; });
  IH_S.stash = IH_S.stash.filter(function (r) { return keep[r.id] || (RAID.before[r.id] && !RAID.came[r.id]); });      /* anything you took in, or found, and aren't leaving with stays in Sanctum */
  IH_S.stash.forEach(function (r) { if (!RAID.before[r.id]) { loot += ihRecWorth(r); n++; } });
  var xp = IH.xp.extract + Math.min(IH.xp.lootMax, Math.round(loot / IH.xp.per)); delete IH_S.raid;
  IH_S.last = { how: 'out', n: n, loot: loot, xp: xp, up: ihAddXp(xp), level: IH_S.level }; ihSave();
  toast('You\'re out', 2.5, n ? n + (n === 1 ? ' new thing' : ' new things') + ' worth ' + ihFmt(loot) + '. +' + ihFmt(xp) + ' XP.' : '+' + ihFmt(xp) + ' XP.');
  [0, 110, 220, 330].forEach(function (d, i) { setTimeout(function () { pgBeep(520 + i * 130, 0.09, 0.15, 'triangle'); }, d); });
  setTimeout(function () { location.href = '../camp/?from=raid'; }, 1100);
}
function raidDie() {                                              /* everything you took in and everything you found stays on your body */
  var n0 = IH_S.stash.length;
  IH_S.stash = IH_S.stash.filter(function (r) { return RAID.before[r.id] && !RAID.came[r.id]; });
  wearDie(); IH_S.carry = []; delete IH_S.raid; IH_S.last = { how: 'dead', n: n0 - IH_S.stash.length }; ihSave();
}
function raidStep(dt) {
  if (typeof XRG === 'undefined' || !XRG.on || !MKS.head || !CR.ready) return;
  if (!RAID.before) {                                             /* the raid starts once your gear is on you: note what you own and what you took in */
    if (!MKS.arrived || MKS.making.length || !WEAR.ready) return;
    RAID.before = {}; IH_S.stash.forEach(function (r) { RAID.before[r.id] = 1; });
    RAID.carry0.forEach(function (id) { RAID.came[id] = 1; }); wearIds().forEach(function (id) { RAID.came[id] = 1; });
    IH_S.raid = { had: Object.keys(RAID.before) }; ihSave();
  }
  if (typeof HL !== 'undefined' && HL.dead) { if (!RAID.died) { RAID.died = true; raidDie(); } return; }
  if (RAID.out) return;
  var H = MKS.head, inL = null;
  RAID.lifts.forEach(function (L) {
    if (!L.gates) raidGates(L);
    var here = raidIn(L, H); if (here) inL = L;
    var want = here ? Math.min(1, RAID.t / 10) : 0; L.shut += (want - L.shut) * Math.min(1, dt * (here ? 20 : 5));
    L.gates.forEach(function (g) { g.scale.x = 0.1 + 0.9 * L.shut; });
    if (!PG.hint.raidLift && Math.hypot(H.x - L.x - L.nx * 2.2, H.z - L.z - L.nz * 2.2) < 2.4 && Math.abs(H.y - L.y - 0.5) < 1.5) pgHint('raidLift', 'A lift out', 'Step in and stay 10 seconds. You leave with what you carry.');
  });
  if (inL) {
    if (RAID.lift !== inL) { RAID.lift = inL; RAID.t = 0; RAID.sec = -1; }
    RAID.t += dt; var left = Math.ceil(10 - RAID.t);
    if (left !== RAID.sec && left > 0) { RAID.sec = left; toast('Leaving in ' + left, 1.15, 'Step out to stay.'); pgBeep(left <= 3 ? 880 : 620, 0.06, 0.14, 'triangle'); }
    if (RAID.t >= 10) raidExtract();
  } else { RAID.lift = null; RAID.t = 0; RAID.sec = -1; }
}
var raidPg0 = pgStep;
pgStep = function (dt) { raidPg0(dt); raidStep(dt || 0.016); };
if (typeof kpDie === 'function') {                                 /* the Keeper gives XP as he falls (no coins: his gun and his idol are the prize) */
  var raidKp0 = kpDie;
  kpDie = function () { raidKp0(); var up = ihAddXp(IH.xp.keeper); setTimeout(function () { toast('+' + ihFmt(IH.xp.keeper) + ' XP', 3, up ? 'Level ' + IH_S.level + '!' : 'For the Keeper.'); }, 3200); };
}
if (window.__manual || window.__xrtest) { window.__raid = RAID; window.__own = { mks: MKS, ih: function () { return IH_S; }, make: shMake, onYou: shOnYou, extract: raidExtract, die: raidDie, hurt: function (d, part) { hlHurt(d, null, part); } }; }
