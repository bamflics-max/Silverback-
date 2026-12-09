/* ================================================================== */
/* Your health in a raid: 100, and no number anywhere. You feel it:     */
/* the edges of your view redden and a heartbeat speeds up as you get   */
/* hurt. A medkit heals you to full over 5 seconds of holding its       */
/* trigger (let go early and you keep what it gave). Die and you wake   */
/* up back at camp; your gear stays where you fell.                     */
/* ================================================================== */
var HL = { hp: 100, max: 100, dead: false, flash: 0, heal: 0, beatAt: 0, said: {}, vig: null, black: null, deathAt: 0, hurtAt: -9, kb: new THREE.Vector3(), kbT: 0 };
function hlTex() {                                            /* a red that only lives at the edges of your view */
  var c = document.createElement('canvas'), g; c.width = c.height = 256; g = c.getContext('2d');
  var gr = g.createRadialGradient(128, 128, 40, 128, 128, 128); gr.addColorStop(0, 'rgba(150,0,0,0)'); gr.addColorStop(0.55, 'rgba(150,0,0,0.25)'); gr.addColorStop(1, 'rgba(110,0,0,1)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  var t = new THREE.CanvasTexture(c); t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; return t;
}
function hlMake() {
  if (HL.vig || typeof XRG === 'undefined' || !XRG.cam) return;
  var m = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.3), new THREE.MeshBasicMaterial({ map: hlTex(), transparent: true, opacity: 0, depthTest: false, depthWrite: false }));
  m.position.set(0, 0, -0.2); m.renderOrder = 40; m.frustumCulled = false; XRG.cam.add(m); HL.vig = m;
  var b = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0, depthTest: false, depthWrite: false }));
  b.position.set(0, 0, -0.19); b.renderOrder = 41; b.frustumCulled = false; XRG.cam.add(b); HL.black = b;
}
function hlThump(f, vol) { if (typeof pgBeep === 'function') pgBeep(f, 0.09, vol, 'sine', f * 0.7); }
/* something hurts you: how much, and from where (for the knock, if any) */
function hlHurt(dmg, kick) {
  if (HL.dead || typeof XRG === 'undefined' || !XRG.on) return;
  HL.hp = Math.max(0, HL.hp - dmg); HL.flash = Math.min(1, HL.flash + 0.35 + dmg / 80); HL.hurtAt = XRG.time;
  XRG.hands.forEach(function (h) { buzz(h, Math.min(1, 0.4 + dmg / 60)); });
  hlThump(70, 0.35); if (typeof pgBeep === 'function') pgBeep(140, 0.05, 0.18, 'square', 90);
  if (kick) { HL.kb.copy(kick); HL.kbT = 0.35; }
  if (HL.hp <= 0) hlDie();
}
function hlDie() {                                            /* back to the treehouse; everything you carried stays here */
  if (HL.dead) return; HL.dead = true; HL.deathAt = XRG.time;
  toast('You died', 3, 'Your gear stays where you fell.');
  if (typeof pgBeep === 'function') { pgBeep(110, 0.6, 0.3, 'sawtooth', 40); }
  if (typeof PG !== 'undefined') XRG.hands.forEach(function (h, i) { try { if (h.pgGun && typeof pgLetGo === 'function') pgLetGo(h); } catch (e) {} });
}
function hlShift(dx, dy, dz) {                                /* move you, hands and all (so your grip doesn't pull you back), walls still stopping you */
  var x0 = XRG.pos.x, y0 = XRG.pos.y, z0 = XRG.pos.z; moveBody(dx, dy, dz, true);
  var mx = XRG.pos.x - x0, my = XRG.pos.y - y0, mz = XRG.pos.z - z0;
  XRG.hands.forEach(function (q) { [q.cur, q.last, q.prev].forEach(function (v) { v.x += mx; v.y += my; v.z += mz; }); });
}
function hlStep(dt) {
  if (typeof XRG === 'undefined' || !XRG.on) return;
  hlMake(); var t = XRG.time;
  /* knocked flying: carried along for a moment, hands and all, walls still stop you */
  if (HL.kbT > 0) {
    HL.kbT -= dt; hlShift(HL.kb.x * dt, HL.kb.y * dt, HL.kb.z * dt);
    HL.kb.y -= G * dt; XRG.vel.copy(HL.kb).multiplyScalar(0.6); if (HL.kbT <= 0) HL.kb.set(0, 0, 0);
  }
  /* a medkit in your hand: hold its trigger and it heals you to full over 5 seconds */
  XRG.hands.forEach(function (h) {
    var it = h.pgItem; if (!it || it.kind !== 'medkit' || HL.dead) { if (h.hlHeal) h.hlHeal = 0; return; }
    if (button(h, 0) > 0.6) {
      if (!h.hlHeal) { h.hlHeal = 0.0001; h.hlFrom = HL.hp; if (!HL.said.heal) { HL.said.heal = 1; toast('Healing', 2, 'Keep holding the trigger.'); } }
      it.juice = it.juice === undefined ? 5 : it.juice;
      var step = Math.min(dt, it.juice); it.juice -= step; h.hlHeal += step;
      HL.hp = Math.min(HL.max, HL.hp + (HL.max - h.hlFrom) / 5 * step);
      if (Math.floor((h.hlHeal - step) * 2) !== Math.floor(h.hlHeal * 2)) { pgBeep(520 + h.hlHeal * 60, 0.05, 0.1, 'sine', 640 + h.hlHeal * 60); buzz(h, 0.15); }
      if (it.juice <= 0.0001 || HL.hp >= HL.max - 0.01) {     /* used up: gone from your hand */
        HL.hp = Math.min(HL.max, HL.hp); h.pgItem = null; it.hand = null; if (typeof crKill === 'function') crKill(it); h.hlHeal = 0;
        pgBeep(780, 0.12, 0.16, 'sine', 1040); toast('Healed', 1.5);
      }
    } else h.hlHeal = 0;
  });
  /* how you feel it: red at the edges, worse the lower you are, a flash when hit; and the heartbeat under 60 */
  HL.flash = Math.max(0, HL.flash - dt * 1.6);
  var low = 1 - HL.hp / HL.max, base = Math.pow(Math.max(0, low - 0.15) / 0.85, 1.1) * 0.85;
  if (HL.vig) HL.vig.material.opacity = Math.min(1, base + HL.flash * 0.7);
  if (HL.hp < 60 && !HL.dead && t >= HL.beatAt) {
    var period = 0.45 + (HL.hp / 60) * 0.55, vol = 0.12 + (1 - HL.hp / 60) * 0.28; HL.beatAt = t + period;
    hlThump(58, vol); setTimeout(function () { hlThump(50, vol * 0.75); }, 140);
  }
  if (HL.dead) {
    var k = Math.min(1, (t - HL.deathAt) / 1.2); if (HL.black) HL.black.material.opacity = k;
    if (t - HL.deathAt > 2.4 && !HL.left) { HL.left = true; location.href = '../camp/?from=dead'; }
  }
}
if (window.__manual || window.__xrtest) window.__hl = { HL: HL, hurt: hlHurt };
