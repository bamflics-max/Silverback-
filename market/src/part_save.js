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
  medkit: [1500, 1], food: [300, 1],
  attach: { sight: 3000, scope: 8000, suppressor: 6000, bigmag: 5000, grip: 2000, laser: 2000, light: 2000 },
  knives: { kitchen: 1000, hunting: 3000, karambit: 15000, butterfly: 20000, special: 100000, crazy: 500000 },
  idols: { wood: 2000, stone: 10000, jade: 75000, gold: 500000, diamond: 1000000, mistake: 2500000, ghost: 5000000, rainbow: 15000000 },
  keeperDeagle: 25000, sellBack: 0.5, start: 5700, stallRent: 1000, tradeFee: 0.05
};
var IH_KEY = 'idolhands.save1';
function ihLoad() {
  try { var s = JSON.parse(localStorage.getItem(IH_KEY) || 'null'); if (s && typeof s.coins === 'number') { s.stash = s.stash || []; s.level = s.level || 1; s.xp = s.xp || 0; return s; } } catch (e) { }
  return { coins: IH.start, level: 1, xp: 0, stash: [] };                          /* a new player: enough for a G17, a small bag and a spare magazine */
}
var IH_S = ihLoad(), IH_WATCH = [];
function ihSave() { try { localStorage.setItem(IH_KEY, JSON.stringify(IH_S)); } catch (e) { } IH_WATCH.forEach(function (f) { f(); }); }
function ihFmt(n) { return Math.round(n).toLocaleString('en-US'); }
/* what the scale pays for something you found (the shop's own display pieces are worth nothing to it) */
function ihWorth(t) {
  if (!t || t.shop) return 0;
  if (t.item) {
    if (t.kind === 'idol') return IH.idols[t.tier] || 0;
    if (t.kind === 'medkit') return IH.medkit[0] * IH.sellBack;
    if (t.kind === 'bag') return (IH.bags[t.tier] || [0])[0] * IH.sellBack;
    if (t.kind === 'armor') return (IH.armor[t.tier] || [0])[0] * IH.sellBack;
    return 0;
  }
  if (t.def) { if (/Keeper/.test(t.def.name || '')) return IH.keeperDeagle; var p = IH.guns[t.def.id]; return p ? p[0] * IH.sellBack : 0; }
  if (t.gun && t.kind) {                                                             /* a magazine (worth what it still holds), or one shell */
    var a = IH.ammoOf[t.kind], per = a ? IH.ammo[a][0] : 0, cap = t.gun.def && t.gun.def.cap || 1;
    return Math.round((a === 'shell' ? (t.rounds > 0 ? per / 4 : 0) : per * Math.min(1, (t.rounds || 0) / cap)) * IH.sellBack);
  }
  return 0;
}
