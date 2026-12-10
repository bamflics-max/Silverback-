/* ===================================================================== */
/* The camp's trading post, working (Dec 8, 2026): the bazaar's scale and */
/* shop, smaller, on the porch beside the stall; and your storage, by the */
/* storage trunk downstairs. Everything you handle is at an ape's chest.  */
/*  - The scale: loot in the left pan, pull the lever, coins to your      */
/*    pouch. Same worths as the bazaar's.                                 */
/*  - The shop bench shows one shelf at a time (pistols, SMGs, shotguns,  */
/*    rifles, the heavy guns, gear): slap the shelf's card for the next.  */
/*    Hold what you want and slap the bell to pay.                        */
/*  - Storage: what you own lies on the long tray in front of the trunk   */
/*    (three guns and ten smaller things at a time; slap its card for the */
/*    next lot). Take what you want; lay a thing on the tray to keep it.  */
/*    What you carry when you walk the trail comes with you.              */
/* ===================================================================== */
var MK = { t: 0, scale: null };                                   /* (the shop part's own name for its page's clock and scale) */
function mkStep(dt) { MK.t += dt || 0.016; campStep(dt); }
function mkZone(fn) { campZone(CAMP_L, fn); }
var CT = { top: C3.F1 + 0.34, bx: 2.1, bz: -11.6, stand: { x: 1.6, z: -11.8 }, sx: -4.9, sz: -6.7, slots: [], og: 0, os: 0, count: 0, card: null, shelfCard: null };
var CAMP_SHELVES = [{ name: 'Pistols', rows: [['g17', 'revolver', 'deagle']] }, { name: 'SMGs', rows: [['mac10', 'uzi'], ['mp5', 'vector']] }, { name: 'Shotguns', rows: [['dbl', 'pump'], ['aa12']] }, { name: 'Rifles', rows: [['ak47'], ['m4'], ['aug']] }, { name: 'Heavy guns', rows: [['awp'], ['m249']] }, { name: 'Gear' }, { name: 'Head armor' }, { name: 'Knives and food' }, { name: 'Attachments' }];      /* (the last three, Dec 9) */
SHP = { y: C3.F1, scale: { x: -0.35, y: C3.F1, z: -11.95, s: 0.5, pan: 0.28, yaw: 0, key: 'cBeam' }, lever: { x: -0.78, z: -11.32, yaw: 0 },
  near: function (p) { return p.y > C3.F1 - 0.8 && p.y < C3.F2 - 0.2 && p.z < -4 && p.z > C3.PZ - 1.5 && Math.abs(p.x) < 9; },      /* downstairs or on the porch: from the forest floor none of it can be seen */
  inside: function (p) { return p.y > C3.F1 - 0.5 && p.y < C3.F2 && p.z < C3.Z0 + 0.2 && p.z > C3.PZ - 0.3 && p.x > -8 && p.x < 8.4; },      /* unpaid things stay on the porch */
  floor: function (x, z, y) { return y > C3.F1 - 0.4 && z > C3.PZ - 0.1 && z < C3.Z1 + 0.6 && Math.abs(x) < 8.2 ? C3.F1 : 0; },
  lost: function (p) { return p.y < -6 || Math.abs(p.x) > 90 || Math.abs(p.z) > 90; },
  hints: function (H) {
    if (H.y < C3.F1 - 0.3 || H.y > C3.F2) return;
    if (!PG.hint.mkScale && Math.hypot(H.x + 0.4, H.z + 11.2) < 2.2) pgHint('mkScale', 'The scale', 'Set what you found in the left pan, then pull the lever.');
    else if (!PG.hint.mkShop && H.x > 1.2 && H.z < -10.2) pgHint('mkShop', 'The camp shop', 'Slap the shelf\'s card for the next shelf. Hold what you want and slap the bell.');
    else if (!PG.hint.ctStore && Math.hypot(H.x + 3.2, H.z + 6.2) < 2.2) pgHint('ctStore', 'Your storage', 'Take what you want. Lay a thing on the tray to keep it.');
  } };

/* ---- what stands there: the scale, the shop bench and its stand, the storage tray ---- */
function mkShopFurniture() {
  var F = C3.F1, top = CT.top;
  mkZone(function () {
    mkScale(); box('cBeam', V(SHP.lever.x, F + 0.1, SHP.lever.z), 0.26, 0.2, 0.26, 0);
    box('cPlank', V(CT.bx + 1.7, top - 0.03, CT.bz - 0.5), 3.4, 0.06, 1.0, 0); [0.3, 1.7, 3.1].forEach(function (u) { box('cBeam', V(CT.bx + u, F + (0.34 - 0.06) / 2, CT.bz - 0.5), 0.3, 0.28, 0.8, 0); });
    box('cBeam', V(CT.stand.x, F + 0.17, CT.stand.z), 0.72, 0.34, 0.38, 0);
    mkBell(CT.stand.x - 0.18, top, CT.stand.z - 0.06, 0, CT.stand.x - 0.18, CT.stand.z + 0.14);
    box('cPlank', V(CT.sx + 1.7, top - 0.03, CT.sz - 0.5), 3.4, 0.06, 1.0, 0); [0.3, 1.7, 3.1].forEach(function (u) { box('cBeam', V(CT.sx + u, F + (0.34 - 0.06) / 2, CT.sz - 0.5), 0.3, 0.28, 0.8, 0); });
  });
  mkTag({ sign: true, l1: 'The scale', l3: 'Left pan, then the lever', x: SHP.lever.x + 0.42, y: F, z: SHP.lever.z + 0.1, yaw: 0 });
  CT.shelfCard = V(CT.stand.x + 0.18, top + 0.05, CT.stand.z + 0.14);
  mkTag({ sign: true, l1: function () { return CAMP_SHELVES[MKS.shelf].name; }, l3: function () { return 'Shelf ' + (MKS.shelf + 1) + ' of ' + CAMP_SHELVES.length + ': slap for the next'; }, x: CT.shelfCard.x, y: top, z: CT.shelfCard.z, yaw: 0 });
  CT.card = V(CT.sx + 3.22, top + 0.05, CT.sz - 0.1);
  mkTag({ sign: true, l1: 'Your storage', l3: function () { return CT.count ? CT.count + (CT.count === 1 ? ' thing' : ' things') + (CT.count > CT.shown ? ': slap for more' : '') : 'Lay things here to keep them'; }, x: CT.card.x, y: top, z: CT.card.z, yaw: 0 });
  /* the tray's places: three guns along its length, one behind the other; ten smaller things in two rows at its right end */
  [0, 1, 2].forEach(function (r) { CT.slots.push({ gun: true, x: CT.sx + 0.12, z: CT.sz - 0.2 - r * 0.3, rec: null, th: null, wait: false }); });
  [0, 1].forEach(function (r) { [0, 1, 2, 3, 4].forEach(function (i) { CT.slots.push({ gun: false, x: CT.sx + 1.95 + i * 0.26, z: CT.sz - 0.42 - r * 0.34, rec: null, th: null, wait: false }); }); });
}
function mkGoods() {
  var defs = {}, top = CT.top; PLATE_GUNS.forEach(function (d) { defs[d.id] = d; });
  CAMP_SHELVES.forEach(function (S, si) {
    if (!S.rows) return;
    S.rows.forEach(function (row, ri) {
      var x = CT.bx + 0.06, z = CT.bz - 0.2 - ri * 0.3;
      row.forEach(function (id) {
        var def = defs[id]; if (!def) return; var a = IH.ammoOf[id], spot = mkSpot(x, top, z), x0 = x;
        var ge = mkEntry({ kind: 'gun', key: 'gun:' + id, name: def.name, price: IH.guns[id][0], level: IH.guns[id][1], spot: spot, px: x0, pz: z, ix: 1, iz: 0, y: top, def: def, shelf: si, go: 0.56 });
        ge.spawn = function () { pgMakeGun(def, 0, 0, 0, { crate: spot, ry: 0 }); };
        var me = mkEntry({ kind: 'mag', key: 'mag:' + id, name: (a === 'shell' ? 'four shells for the ' : id === 'revolver' ? 'a speedloader for the ' : 'a magazine for the ') + def.name, price: IH.ammo[a][0], level: IH.ammo[a][1], spot: mkSpot(x0, top, z), px: x0, pz: z, ix: 1, iz: 0, y: top, def: def, shelf: si, mo: 0.41, mr: 0.02 });
        mkTag({ l1: def.name, price: ge.price, level: ge.level, l3: a === 'shell' ? '4 shells' : id === 'revolver' ? 'speedloader' : 'magazine', p3: me.price, x: x0 + 0.13, y: top, z: z + 0.07, yaw: 0, shelf: si });
        x += 0.56 + def.len * PG.k + 0.1;
      });
    });
  });
  var gi = CAMP_SHELVES.map(function (S) { return S.name; }).indexOf('Gear'), zc = CT.bz - 0.42, cards = CT.bz - 0.1, n = 0;
  function at() { return CT.bx + 0.26 + (n++) * 0.41; }
  MK_VESTS.forEach(function (m, i) {
    var x = at(), e = mkEntry({ kind: 'item', key: 'armor:' + (i + 1), name: m[2], price: IH.armor[i][0], level: IH.armor[i][1], shelf: gi });
    e.spawn = function () { var o = vestThing(i, VEST.ITEM); o.position.set(x, top + 0.002, zc); EX.world.add(o); mkItemIn(e, crItemMake('armor', i, o, null)); };
    mkTag({ l1: m[2], price: e.price, level: e.level, x: x, y: top, z: cards, yaw: 0, shelf: gi });
  });
  ['small', 'big'].forEach(function (k) {
    var b = MK_BAGS[k], x = at(), e = mkEntry({ kind: 'item', key: 'bag:' + k, name: b[2], price: IH.bags[k][0], level: IH.bags[k][1], shelf: gi });
    e.spawn = function () { var o = mkPackThing('pack', b[0], b[1]); o.position.set(x, top + 0.002, zc); EX.world.add(o); mkItemIn(e, crItemMake('bag', k, o, null)); };
    mkTag({ l1: b[2], price: e.price, level: e.level, l3: b[3], x: x, y: top, z: cards, yaw: 0, shelf: gi });
  });
  var rx = at(), er = mkEntry({ kind: 'item', key: 'rig', name: 'Ammo rig', price: IH.rig[0], level: IH.rig[1], shelf: gi });
  er.spawn = function () { var o = rigThing(VEST.ITEM); o.position.set(rx, top + 0.002, zc); EX.world.add(o); mkItemIn(er, crItemMake('rig', 0, o, null)); };
  mkTag({ l1: 'Ammo rig', price: er.price, level: er.level, l3: 'holds 4 magazines', x: rx, y: top, z: cards, yaw: 0, shelf: gi });
  var mx = at(), ms = mkSpot(mx, top, zc), em = mkEntry({ kind: 'item', key: 'medkit', name: 'Medkit', price: IH.medkit[0], level: IH.medkit[1], shelf: gi });
  em.spawn = function () { var it = crMedkit(ms, 0, 0); it.obj.rotation.y = 0.2; mkItemIn(em, it); };
  mkTag({ l1: 'Medkit', price: em.price, level: em.level, l3: 'heals you to full', x: mx, y: top, z: cards, yaw: 0, shelf: gi });
  /* the three new shelves (Dec 9): head armor, knives and food, attachments */
  var MK4 = ['I', 'II', 'III', 'IV'];
  function gearOn(shelf, x, z, kind, id, name, price, level, note, tz, tw) {
    var key = kind + ':' + (kind === 'helmet' || kind === 'shield' ? id + 1 : id), e = mkEntry({ kind: 'item', key: key, name: name, price: price, level: level, shelf: shelf });
    e.spawn = function () { var it = gearItem(kind, id, x, top, z, 0); if (it) mkItemIn(e, it); };
    mkTag({ l1: name, price: price, level: level, l3: note, x: x, y: top, z: tz, yaw: 0, shelf: shelf, w: tw || 0.22 });
  }
  [0, 1, 2, 3].forEach(function (i) {                           /* each Mark's helmet at the back, its face shield in front of it */
    var x = CT.bx + 0.5 + i * 0.8;
    gearOn(gi + 1, x - 0.14, CT.bz - 0.72, 'helmet', i, 'Helmet Mk ' + MK4[i], IH.armor[i][0], IH.armor[i][1], Math.round(IH.cut[i] * 100) + '% off head hits', CT.bz - 0.52, 0.2);
    gearOn(gi + 1, x + 0.16, CT.bz - 0.34, 'shield', i, 'Shield Mk ' + MK4[i], IH.armor[i][0], IH.armor[i][1], 'clips to a helmet', CT.bz - 0.12, 0.2);
  });
  ['kitchen', 'hunting', 'karambit', 'butterfly', 'kukri', 'gold'].forEach(function (id, i) {
    gearOn(gi + 2, CT.bx + 0.24 + i * 0.36, CT.bz - 0.36, 'knife', id, GEAR_KNIFE[id].name, IH.knives[id], ihLevelFor(IH.knives[id]), id === 'kukri' ? 'long reach, hits hard' : id === 'karambit' || id === 'gold' ? 'quick' : id === 'butterfly' ? 'flicks open' : null, CT.bz - 0.1, 0.22);
  });
  [['fruit', 'Mango'], ['bar', 'Ration bar'], ['beans', 'Can of beans']].forEach(function (q, i) { gearOn(gi + 2, CT.bx + 2.42 + i * 0.34, CT.bz - 0.4, 'food', q[0], q[1], IH.food[0], IH.food[1], '25 health', CT.bz - 0.1, 0.22); });
  [['sight', 'on top of a gun'], ['scope2', 'on top of a gun'], ['scope4', 'on top of a gun'], ['supp', 'on the muzzle'], ['grip', 'under a long gun'], ['laser', 'on the side'], ['light', 'on the side'], ['bigmag', 'half as many again']].forEach(function (q, i) {
    gearOn(gi + 3, CT.bx + 0.26 + i * 0.41, CT.bz - 0.42, 'att', q[0], GEAR_ATT[q[0]].name, IH.attach[q[0]], ihLevelFor(IH.attach[q[0]]), q[1], CT.bz - 0.1, 0.24);
  });
}

/* ---- every frame: the shelf's card, your storage ---- */
function ctSlap(p, key, fn) {                                     /* a hand landing on (or right by) a card */
  XRG.hands.forEach(function (h) { var touch = h.tracked && h.coll && h.last.distanceTo(p) < 0.22; if (!touch) { h[key] = true; return; } if (!h[key]) return; h[key] = false; buzz(h, 0.5); fn(h); });
}
function ctRecords() {                                            /* what's in storage and not out in the world: guns first, dearest first */
  function worth(r) { var p = r.k.split(':'); return p[0] === 'gun' ? 1e9 + (p[1] === 'keeper' ? IH.keeperDeagle : (IH.guns[p[1]] || [0])[0]) : p[0] === 'idol' ? IH.idols[p[1]] || 0 : p[0] === 'armor' ? IH.armor[+p[1] - 1][0] : p[0] === 'bag' ? IH.bags[p[1]][0] : p[0] === 'medkit' ? IH.medkit[0] : 100; }
  var W = IH_S.worn || {}, carry = (IH_S.carry || []).concat(W.items || [], [W.vest, W.bag, W.rig, W.helmet, W.shield]);      /* (what you carried in is on you, or about to be, and so is what you wear and what's in your bag: not on the tray) */
  return IH_S.stash.filter(function (r) { var o = MKS.out[r.id]; return carry.indexOf(r.id) < 0 && (!o || (o !== true && (mkGone(o) || o.stored))); }).sort(function (a, b) { return worth(b) - worth(a); });
}
function ctClear() { CT.slots.forEach(function (S) { if (S.th && !mkOnYou(S.th)) { S.th.stored = null; delete MKS.out[S.th.owned]; if (S.th.def || S.th.item) crKill(S.th); else pgKillMag(S.th); } S.th = null; S.rec = null; S.wait = false; }); }
function ctStep(dt, live) {
  if (!CR.ready) return;
  var top = CT.top, recs = ctRecords(), guns = recs.filter(function (r) { return /^gun:/.test(r.k); }), small = recs.filter(function (r) { return !/^gun:/.test(r.k); });
  /* a thing let go on the tray is kept: it goes into storage, and comes back out in its place */
  mkLoose().forEach(function (th) {
    if (th.stored || th.coins) return; var p = mkAt(th, mkV1);
    if (p.x > CT.sx - 0.05 && p.x < CT.sx + 3.45 && p.z < CT.sz + 0.05 && p.z > CT.sz - 1.05 && p.y > top - 0.05 && p.y < top + 0.45 && (th.state === 'rest' || th.rest === true)) {
      var id = shKeep(th); if (!id) { if (!th.def && !th.item && live) pgSay('emptymag', 'That magazine is empty', 'It isn\'t worth storing.'); return; } ihSave(); delete MKS.out[id]; th.owned = null; if (th.def || th.item) crKill(th); else pgKillMag(th);
      if (live) { pgBeep(520, 0.05, 0.14, 'triangle', 380); pgSay('stored', 'Stored', 'It\'s in your storage now.'); }
    }
  });
  var taken = {}; CT.slots.forEach(function (S) { if (S.rec) taken[S.rec.id] = 1; });
  CT.slots.forEach(function (S) {
    if (S.th) {
      if (mkGone(S.th)) { S.th = null; S.rec = null; }                                                            /* sold from the tray, or gone some other way */
      else if (mkOnYou(S.th)) { S.th.stored = null; MKS.out[S.th.owned] = S.th; S.th = null; S.rec = null; }      /* taken out: it's with you now */
    }
    if (S.rec && !IH_S.stash.some(function (r) { return r.id === S.rec.id; })) { if (S.th) { S.th.stored = null; if (S.th.def || S.th.item) crKill(S.th); else pgKillMag(S.th); S.th = null; } S.rec = null; }
    if (!S.rec && !S.wait) {
      var list = S.gun ? guns : small, r = null;
      for (var i = S.gun ? CT.og : CT.os; i < list.length; i++) { if (!taken[list[i].id]) { r = list[i]; break; } }
      if (r) { S.rec = r; taken[r.id] = 1; }
    }
    if (S.rec && !S.th && !S.wait) {
      S.wait = true; var rec = S.rec;
      shMake(rec.k, S.x, top, S.z, function (t) {
        S.wait = false; if (S.rec !== rec) { if (t.def || t.item) crKill(t); else pgKillMag(t); return; }
        t.owned = rec.id; t.stored = S; MKS.out[rec.id] = t; S.th = t;
        if (t.def) shLay(t, S.x + (t.box.max.z - t.box.min.z) / 2, top, S.z, -Math.PI / 2); else shLay(t, S.x, top, S.z, 0);
      }, rec.n, rec.a);
    }
  });
  var n = recs.length, shown = CT.slots.filter(function (S) { return S.rec; }).length;
  if (n !== CT.count || shown !== CT.shown) { CT.count = n; CT.shown = shown; mkTagsRedraw(); }
  if (!live) return;
  ctSlap(CT.shelfCard, 'ctShelf', function () { MKS.shelf = (MKS.shelf + 1) % CAMP_SHELVES.length; mkTagsRedraw(); pgBeep(620, 0.05, 0.16, 'triangle', 760); });
  ctSlap(CT.card, 'ctPage', function () {
    if (CT.count <= CT.shown) { pgSay('nomore', 'That\'s all of it', 'Everything you own is on the tray.'); return; }
    ctClear(); CT.og += 3; if (CT.og >= guns.length) CT.og = 0; CT.os += 10; if (CT.os >= small.length) CT.os = 0; pgBeep(620, 0.05, 0.16, 'triangle', 760);
  });
}
/* ---- the camp board follows your save; and once you're back in the headset, the news from your last raid ---- */
CT.board = '';
function ctBoard() { var k = IH_S.level + '/' + IH_S.xp + '/' + Math.round(IH_S.coins), t = typeof TEX !== 'undefined' && TEX.cSCamp; if (k === CT.board || !t || !t.userData.paint) return; CT.board = k; t.userData.paint(); }
IH_WATCH.push(ctBoard);
function ctNews() {
  var L = IH_S.last; if (!L || L.seen) return; L.seen = true; ihSave();
  if (L.how === 'out') { toast(L.up ? 'Level ' + L.level + '!' : 'You made it out', 6, '+' + ihFmt(L.xp) + ' XP' + (L.n ? '. ' + L.n + (L.n === 1 ? ' new thing' : ' new things') + ' worth ' + ihFmt(L.loot) + '.' : '.')); if (L.up) [0, 130, 260, 420].forEach(function (d, i) { setTimeout(function () { pgBeep(520 + i * 140, 0.12, 0.16, 'triangle'); }, d); }); }
  else if (L.how === 'dead') toast('You died in Sanctum', 6, L.n ? 'What you took in is gone. Your storage is safe.' : 'You had nothing on you to lose.');
  else toast('You left the raid early', 6, 'What you took in is back in storage. What you found stayed behind.');
}
var ctShop0 = mkShopStep;
mkShopStep = function (dt) {
  var live = typeof XRG !== 'undefined' && XRG.on; ctShop0(dt); ctStep(dt, live);
  if (live && MKS.arrived && !CT.news) { CT.newsT = (CT.newsT || 0) + dt; if (CT.newsT > 0.8) { CT.news = true; ctNews(); } }
};
CAMP_SPOTS.scale = { pos: V(-0.6, C3.F1 + 0.8, -10.3), at: V(-0.4, C3.F1 + 0.5, -11.95) };
CAMP_SPOTS.shop = { pos: V(3.4, C3.F1 + 0.95, -10.35), at: V(3.7, C3.F1 + 0.3, -12.0) };
CAMP_SPOTS.storage = { pos: V(-3.0, C3.F1 + 1.0, -5.3), at: V(-3.3, C3.F1 + 0.3, -7.3) };
if (window.__manual || window.__xrtest) { window.__ext.camp = typeof CAMP !== 'undefined' ? CAMP : null; window.__ct = CT; window.__ct.showShelf = function (i) { MKS.shelf = i; mkTagsRedraw(); }; }
