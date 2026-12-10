/* ================================================================== */
/* Idol Hands' prices and your save, shared by every page.             */
/* Prices are Aryeh's picks (Dec 7-8, 2026). Each [price, level] pair  */
/* is what the shop charges and the level it unlocks at. What you sell */
/* to the scale: idols at their full worth, the Keeper's Desert Eagle  */
/* at 25,000, everything else at half its shop price.                  */
/* The save lives in this browser (your Quest's) until the game goes   */
/* online: coins, level, XP, and your stash (what waits in your camp   */
/* storage).                                                           */
/* ================================================================== */
var IH = {
  guns: { g17: [2500, 1], revolver: [6000, 1], deagle: [9000, 1], mac10: [8000, 5], uzi: [9000, 5], mp5: [14000, 5], vector: [22000, 5],
    dbl: [7000, 5], pump: [12000, 5], aa12: [45000, 25], ak47: [25000, 10], m4: [30000, 10], aug: [38000, 10], awp: [100000, 25], m249: [100000, 25] },
  ammoOf: { g17: 'light', revolver: 'light', deagle: 'light', mac10: 'light', uzi: 'light', mp5: 'light', vector: 'light', dbl: 'shell', pump: 'shell', aa12: 'shell', ak47: 'heavy', m4: 'heavy', aug: 'heavy', awp: 'heavy', m249: 'heavy' },
  ammo: { light: [200, 1], heavy: [400, 1], shell: [300, 1] },                    /* one full magazine (shotguns: a handful of four shells) */
  armor: [[4000, 1], [15000, 5], [45000, 10], [120000, 25]],                       /* one piece (vest, helmet or face shield), Mk I to Mk IV */
  bags: { small: [3000, 1], big: [20000, 1] },
  medkit: [1500, 1], food: [300, 1], rig: [1500, 1],                 /* (the ammo rig: four magazine pouches. Not something everyone just has: you buy it. Dec 9) */
  attach: { sight: 3000, scope2: 5000, scope4: 8000, supp: 6000, bigmag: 5000, grip: 2000, laser: 2000, light: 2000 },      /* (the 2x scope's 5,000 is mine; the rest are his. The switch is never sold: crates only, 1 in 100) */
  switchWorth: 25000,                                                                   /* what the scale pays for a switch */
  knives: { kitchen: 1000, hunting: 3000, karambit: 15000, butterfly: 20000, kukri: 100000, gold: 500000 },      /* (his picks for the two dear ones, Dec 9: the kukri and the solid gold karambit) */
  idols: { wood: 2000, stone: 10000, jade: 75000, gold: 500000, diamond: 1000000, mistake: 2500000, ghost: 5000000, rainbow: 15000000 },
  keeperDeagle: 25000, cut: [0.13, 0.23, 0.33, 0.43], sellBack: 0.5, start: 5700, stallRent: 1000, tradeFee: 0.05
};
/* the shop's level for knives and attachments goes by price, like the guns' (his pick, Dec 9): under 5,000 level 1, then 5, then 10 from 15,000, then 25 from 50,000 */
function ihLevelFor(price) { return price >= 50000 ? 25 : price >= 15000 ? 10 : price >= 5000 ? 5 : 1; }
var IH_KEY = 'idolhands.save1';
function ihLoad() {
  try {
    var s = JSON.parse(localStorage.getItem(IH_KEY) || 'null');
    if (s && typeof s.coins === 'number') {
      s.stash = s.stash || []; s.level = s.level || 1; s.xp = s.xp || 0; s.worn = s.worn || { vest: null, bag: null, items: [] }; s.carry = s.carry || [];
      if (!s.v || s.v < 2) { s.coins = IH.start; s.v = 2; }
      if (s.raid) {                                                /* a raid you never came back from (the page was closed, or the headset quit): what you brought in is back in storage, what you found stayed behind */
        var had = s.raid.had || [];
        s.stash = s.stash.filter(function (r) { return had.indexOf(r.id) >= 0; });
        if (had.indexOf(s.worn.vest) < 0) s.worn.vest = null;
        if (had.indexOf(s.worn.rig) < 0) s.worn.rig = null;
        if (had.indexOf(s.worn.helmet) < 0) s.worn.helmet = null;
        if (had.indexOf(s.worn.shield) < 0 || !s.worn.helmet) s.worn.shield = null;
        if (had.indexOf(s.worn.bag) < 0) { s.worn.bag = null; s.worn.items = []; }
        s.worn.items = s.worn.items.filter(function (id) { return had.indexOf(id) >= 0; });
        s.carry = []; s.last = { how: 'left' }; delete s.raid; IH_FIX = true;
      }      /* raids pay now: the coins the bazaar's practice crate handed out are reset, once, to a new player's 5,700 (his pick, Dec 8) */
      return s;
    }
  } catch (e) { }
  return { v: 2, coins: IH.start, level: 1, xp: 0, stash: [], carry: [], worn: { vest: null, bag: null, items: [] } };      /* a new player: enough for a G17, a small bag and a spare magazine */
}
var IH_FIX = false, IH_S = ihLoad(), IH_WATCH = [];
function ihSave() { try { localStorage.setItem(IH_KEY, JSON.stringify(IH_S)); } catch (e) { } IH_WATCH.forEach(function (f) { f(); }); }
if (IH_FIX) ihSave();
function ihFmt(n) { return Math.round(n).toLocaleString('en-US'); }
/* levels. "Quick" (his pick): level 5 after about 3 good raids, 10 after about 10, 25 after about 40, a good raid being about 1,000 XP.
   XP comes from getting out alive (300), from what you carry out (1 for every 50 coins the scale would pay for it, 1,200 a raid at most: a good haul of two guns, medkits and a stone idol is about 700) and from killing the Keeper (1,500). */
IH.xp = { extract: 300, per: 50, lootMax: 1200, keeper: 1500, maxLevel: 50 };
function ihXpFor(level) { return level <= 1 ? 0 : Math.round(383 * Math.pow(level - 1, 1.485) / 50) * 50; }      /* total XP a level needs */
function ihAddXp(n) { IH_S.xp += Math.max(0, Math.round(n)); var up = 0; while (IH_S.level < IH.xp.maxLevel && IH_S.xp >= ihXpFor(IH_S.level + 1)) { IH_S.level++; up++; } ihSave(); return up; }
function ihKeyWorth(k) {                                           /* what the scale would pay for a stored thing, from its key alone */
  var p = k.split(':'), a;
  if (p[0] === 'idol') return IH.idols[p[1]] || 0;
  if (p[0] === 'gun') return p[1] === 'keeper' ? IH.keeperDeagle : Math.round((IH.guns[p[1]] || [0])[0] * IH.sellBack);
  if (p[0] === 'mag') { a = IH.ammoOf[p[1]]; return a ? Math.round((a === 'shell' ? IH.ammo[a][0] / 4 : IH.ammo[a][0]) * IH.sellBack) : 0; }
  if (p[0] === 'armor') return Math.round((IH.armor[+p[1] - 1] || [0])[0] * IH.sellBack);
  if (p[0] === 'bag') return Math.round((IH.bags[p[1]] || [0])[0] * IH.sellBack);
  if (p[0] === 'helmet' || p[0] === 'shield') return Math.round((IH.armor[+p[1] - 1] || [0])[0] * IH.sellBack);
  if (p[0] === 'knife') return Math.round((IH.knives[p[1]] || 0) * IH.sellBack);
  if (p[0] === 'food') return Math.round(IH.food[0] * IH.sellBack);
  if (p[0] === 'att') return p[1] === 'switch' ? IH.switchWorth : Math.round((IH.attach[p[1]] || 0) * IH.sellBack);
  return p[0] === 'medkit' ? Math.round(IH.medkit[0] * IH.sellBack) : p[0] === 'rig' ? Math.round(IH.rig[0] * IH.sellBack) : 0;
}
function ihRecWorth(r) { var w = ihKeyWorth(r.k); (r.a || []).forEach(function (a) { w += ihKeyWorth('att:' + a); }); return w; }      /* a stored thing with what's on it: a gun and its attachments */
/* what the scale pays for something you found (the shop's own display pieces are worth nothing to it) */
function ihWorth(t) {
  if (!t || t.shop) return 0;
  if (t.item) {
    if (t.kind === 'idol') return IH.idols[t.tier] || 0;
    if (t.kind === 'medkit') return IH.medkit[0] * IH.sellBack;
    if (t.kind === 'bag') return (IH.bags[t.tier] || [0])[0] * IH.sellBack;
    if (t.kind === 'armor') return (IH.armor[t.tier] || [0])[0] * IH.sellBack;
    if (t.kind === 'rig') return IH.rig[0] * IH.sellBack;
    if (t.kind === 'helmet' || t.kind === 'shield') return (IH.armor[t.tier] || [0])[0] * IH.sellBack;
    if (t.kind === 'knife' || t.kind === 'food' || t.kind === 'att') return ihKeyWorth(t.kind + ':' + t.tier);
    return 0;
  }
  if (t.def) { var on = 0; if (t.att) Object.keys(t.att).forEach(function (s) { on += ihKeyWorth('att:' + t.att[s].kind); }); if (/Keeper/.test(t.def.name || '')) return IH.keeperDeagle + on; var p = IH.guns[t.def.id]; return (p ? p[0] * IH.sellBack : 0) + on; }      /* a gun, and whatever is on it */
  if (t.gun && t.kind) {                                                             /* a magazine (worth what it still holds), or one shell */
    var a = IH.ammoOf[t.kind], per = a ? IH.ammo[a][0] : 0, cap = t.gun.def && t.gun.def.cap || 1;
    return Math.round((a === 'shell' ? (t.rounds > 0 ? per / 4 : 0) : per * Math.min(1, (t.rounds || 0) / cap)) * IH.sellBack);
  }
  return 0;
}
