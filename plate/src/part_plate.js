/* The base plate: a flat test ground for Idol Hands. Every gun lies on a table with its name; a row of test dummies and three steel targets stand down the range. */
/* On a phone it is a look test. In a headset you can pick the guns up, shoot, reload and carry them. All gun numbers here are first test values.                */
var L_PL = lightSet([0.62, 0.64, 0.68], [0.4, 0.39, 0.38]);
var PLATE_TABLES = [{ kind: 'pistol', x: -7.0, name: 'PISTOLS' }, { kind: 'smg', x: -3.5, name: 'SMGS' }, { kind: 'rifle', x: 0, name: 'RIFLES' }, { kind: 'shotgun', x: 3.5, name: 'SHOTGUNS' }, { kind: 'heavy', x: 7.0, name: 'SNIPER AND LMG' },
  { kind: 'parts', x: -10.5, name: 'ATTACHMENTS' }, { kind: 'blades', x: 10.5, name: 'KNIVES AND FOOD' }];      /* (the last two, Dec 9: every attachment, knife and food to try; a new one appears when you take one) */
var PLATE_SPOTS = { pistol: [[-0.8, 0], [0, 0], [0.8, 0]], smg: [[-0.62, -0.28], [0.62, -0.28], [-0.62, 0.3], [0.62, 0.3]], rifle: [[0, -0.4], [0, 0], [0, 0.4]], shotgun: [[0, -0.4], [0, 0], [0, 0.4]], heavy: [[0, -0.3], [0, 0.3]] };
var PG_CUT = [0, 0.13, 0.23, 0.33, 0.43], PG_ARMOR = ['NO ARMOR', 'MK I', 'MK II', 'MK III', 'MK IV'], PG_HEAD = 2.5;      /* how much each armor Mark cuts; a headshot's multiplier */
var PG_STEEL = [[-9, 0.95, -10, 0.3], [9, 1.0, -25, 0.4], [-1.5, 1.2, -50, 0.55]], PG_DUMZ = -12, PG_DS = 0.6;      /* the dummies are ape-sized: you are low to the ground in this game, eyes about 0.65 m up */
/* ---- the plate's own settings ---- */
/* The ground sits closer under your eyes than Gorilla Tag's 0.49 m: 0.42 after the first playtest (normal swings didn't reach it), 0.34 after the Dec 6 one ("too high,
   I still have to reach for the floor"), with the old saved setting dropped so nobody keeps a stale one. The ground rubs harder too (he found it slippery). The left stick still moves it, the
   toast says where it is, and the plate keeps its own setting (a fresh start, not the street's). Rumble can be short or long. */
if (typeof BODY !== 'undefined') { BODY.ground = 0.34; BODY.mu = 1.0; }
if (typeof loadGround === 'function') { loadGround = function () { try { var v = parseFloat(localStorage.getItem('idolhands.ground3')); XRG.groundAdj = isFinite(v) ? Math.min(0.3, Math.max(-0.25, v)) : 0; } catch (e) {} }; saveGround = function () { try { localStorage.setItem('idolhands.ground3', String(XRG.groundAdj)); } catch (e) {} }; }
if (typeof toast === 'function') { var pgToast0 = toast; toast = function (l1, secs, l2) { if (/^Ground (closer|further)/.test(l1) && typeof XRG !== 'undefined') l2 = Math.round(Math.min(0.8, Math.max(0.22, BODY.ground + XRG.groundAdj)) * 100) + ' cm under your eyes'; pgToast0(l1, secs, l2); }; }
if (typeof buzz === 'function') buzz = function (h, amount, ms) { try { var gp = h && h.src && h.src.gamepad, a = gp && gp.hapticActuators && gp.hapticActuators[0]; if (a && a.pulse) a.pulse(Math.min(1, amount), ms || 28); } catch (e) {} };
/* How each gun feels to fire: kick (radians the muzzle climbs), push (metres it shoves back into your hand), rec (how fast it settles), yaw (sideways jump),
   the rumble (strength, ms), flash size and time, loudness, a low boom under heavy guns (thump) and the range answering back (echo). */
var PG_FEEL = {
  pistol:   { kick: 0.10, push: 0.025, rec: 10, yaw: 0.02, hapA: 0.55, hapMs: 40, flash: 0.8, ft: 0.04, vol: 0.85, thump: 0, echo: 0.15 },
  deagle:   { kick: 0.32, push: 0.06, rec: 5, yaw: 0.04, hapA: 1.0, hapMs: 110, flash: 1.5, ft: 0.06, vol: 1.0, thump: 0.8, echo: 0.4 },
  revolver: { kick: 0.30, push: 0.055, rec: 5, yaw: 0.03, hapA: 1.0, hapMs: 100, flash: 1.4, ft: 0.06, vol: 1.0, thump: 0.7, echo: 0.4 },
  smg:      { kick: 0.035, push: 0.012, rec: 14, yaw: 0.03, hapA: 0.35, hapMs: 18, flash: 0.7, ft: 0.03, vol: 0.8, thump: 0, echo: 0.1 },
  ak47:     { kick: 0.06, push: 0.022, rec: 9, yaw: 0.035, hapA: 0.65, hapMs: 30, flash: 1.0, ft: 0.045, vol: 0.95, thump: 0.25, echo: 0.25 },
  rifle:    { kick: 0.045, push: 0.018, rec: 10, yaw: 0.025, hapA: 0.55, hapMs: 26, flash: 0.95, ft: 0.04, vol: 0.9, thump: 0.15, echo: 0.2 },
  pump:     { kick: 0.30, push: 0.08, rec: 4.5, yaw: 0.03, hapA: 1.0, hapMs: 160, flash: 1.9, ft: 0.07, vol: 1.0, thump: 1.0, echo: 0.5 },
  dbl:      { kick: 0.36, push: 0.09, rec: 4, yaw: 0.04, hapA: 1.0, hapMs: 170, flash: 2.1, ft: 0.07, vol: 1.0, thump: 1.0, echo: 0.55 },
  aa12:     { kick: 0.12, push: 0.04, rec: 8, yaw: 0.04, hapA: 0.8, hapMs: 60, flash: 1.6, ft: 0.05, vol: 1.0, thump: 0.6, echo: 0.35 },
  awp:      { kick: 0.28, push: 0.09, rec: 4, yaw: 0.02, hapA: 1.0, hapMs: 180, flash: 1.8, ft: 0.07, vol: 1.0, thump: 1.0, echo: 0.7 },
  m249:     { kick: 0.04, push: 0.02, rec: 11, yaw: 0.04, hapA: 0.6, hapMs: 30, flash: 1.1, ft: 0.045, vol: 0.95, thump: 0.3, echo: 0.25 }
};
function pgFeelOf(def) { return PG_FEEL[def.id] || PG_FEEL[def.kind === 'smg' ? 'smg' : def.kind === 'pistol' ? 'pistol' : 'rifle']; }
/* The three scopes (AWP, AUG, the M249's sight), measured on the models, in the gun's own frame at life size: the middle of the tube (x, y), the back of the
   eyepiece (zr) and the front lens (zf), the lens radii, magnification, and the crosshair (0 a fine cross with heavy posts and a red dot, 1 a ring and a dot). */
var PG_SCOPES = {
  awp:  { x: 0, y: 0.134, zr: -0.0105, zf: -0.3051, r: 0.0185, rf: 0.026, mag: 4, ret: 0 },
  aug:  { x: 0, y: 0.150, zr: 0.0216, zf: -0.2604, r: 0.0175, rf: 0.025, mag: 2, ret: 1 },
  m249: { x: -0.013, y: 0.252, zr: 0.0426, zf: -0.1761, r: 0.021, rf: 0.024, mag: 2.5, ret: 1 }
};
var PG_SC = { rt: null, cam: null };
PLATE_GUNS.forEach(function (g) { if (g.id !== 'dbl') g.cap *= 2; });      /* every magazine holds twice the real thing (Dec 5); the double barrel only has two barrels */
/* Each gun's magazine, traced on its side outline: slices every dy metres from y0 up, each the front and back (z) of the magazine; and the well (where a fresh one goes in).
   The sight: where the eye looks over the gun (a red dot appears there, see pgAddSight). Pistols, the revolver and the shotguns get made magazines, speedloaders and shells. */
var PG_GUNX = {"g17":{"sight":[0.0,0.0908,0.0108]},"revolver":{"sight":[0.0,0.0975,-0.0424]},"ak47":{"mag":{"y0":-0.0778,"dy":0.002,"z":[[-0.222,-0.222],[-0.224,-0.222],[-0.226,-0.222],[-0.228,-0.22],[-0.23,-0.218],[-0.23,-0.214],[-0.232,-0.212],[-0.234,-0.21],[-0.234,-0.208],[-0.236,-0.204],[-0.238,-0.202],[-0.238,-0.2],[-0.24,-0.198],[-0.242,-0.194],[-0.242,-0.192],[-0.244,-0.19],[-0.244,-0.188],[-0.246,-0.184],[-0.248,-0.182],[-0.248,-0.18],[-0.25,-0.178],[-0.252,-0.174],[-0.252,-0.172],[-0.254,-0.17],[-0.256,-0.168],[-0.256,-0.166],[-0.258,-0.166],[-0.26,-0.164],[-0.262,-0.162],[-0.264,-0.16],[-0.256,-0.158],[-0.254,-0.156],[-0.252,-0.156],[-0.248,-0.154],[-0.246,-0.152],[-0.244,-0.15],[-0.242,-0.148],[-0.24,-0.148],[-0.236,-0.146],[-0.234,-0.146],[-0.232,-0.144],[-0.23,-0.142],[-0.228,-0.142],[-0.226,-0.14],[-0.224,-0.14],[-0.222,-0.138],[-0.22,-0.138],[-0.22,-0.136],[-0.218,-0.134],[-0.216,-0.134],[-0.214,-0.132],[-0.212,-0.132],[-0.21,-0.13],[-0.21,-0.13],[-0.208,-0.128],[-0.206,-0.128],[-0.204,-0.128],[-0.204,-0.126],[-0.202,-0.126],[-0.202,-0.124],[-0.2,-0.124],[-0.2,-0.124],[-0.198,-0.122],[-0.198,-0.122],[-0.196,-0.122],[-0.196,-0.12],[-0.194,-0.12],[-0.194,-0.118],[-0.192,-0.118],[-0.192,-0.118],[-0.19,-0.116],[-0.19,-0.116],[-0.188,-0.116],[-0.188,-0.114],[-0.188,-0.114],[-0.186,-0.114],[-0.186,-0.092],[-0.186,-0.092],[-0.184,-0.092],[-0.184,-0.092],[-0.184,-0.092],[-0.182,-0.092],[-0.182,-0.092],[-0.182,-0.092],[-0.182,-0.092]],"well":[0.0,0.0902,-0.137]},"sight":[0.0,0.1562,-0.07]},"pump":{"sight":[0.0,0.0991,-0.068]},"dbl":{"sight":[0.0,0.0765,-0.069]},"uzi":{"mag":{"y0":-0.1128,"dy":0.002,"z":[[-0.0228,0.0072],[-0.0228,0.0072],[-0.0228,0.0072],[-0.0208,0.0072],[-0.0208,0.0072],[-0.0208,0.0072],[-0.0208,0.0072],[-0.0208,0.0072],[-0.0208,0.0072],[-0.0208,0.0072],[-0.0208,0.0072],[-0.0208,0.0072],[-0.0208,0.0072],[-0.0208,0.0072],[-0.0208,0.0072],[-0.0208,0.0072],[-0.0208,0.0072],[-0.0208,0.0072],[-0.0208,0.0072],[-0.0208,0.0072],[-0.0208,0.0072],[-0.0208,0.0072],[-0.0208,0.0072],[-0.0208,0.0072],[-0.0208,0.0072],[-0.0208,0.0072],[-0.0208,0.0072],[-0.0208,0.0072],[-0.0208,0.0072],[-0.0208,0.0072],[-0.0208,0.0072],[-0.0208,0.0072],[-0.0208,0.0072],[-0.0208,0.0072],[-0.0208,0.0072],[-0.0208,0.0072],[-0.0208,0.0072],[-0.0208,0.0072],[-0.0208,0.0112]],"well":[0.0,-0.0368,-0.0048]},"sight":[0.0,0.1332,0.0792]},"deagle":{"sight":[0.0,0.1032,0.0196]},"mac10":{"mag":{"y0":-0.1438,"dy":0.002,"z":[[-0.037,-0.001],[-0.037,-0.001],[-0.037,-0.001],[-0.037,-0.003],[-0.037,-0.003],[-0.037,-0.003],[-0.037,-0.003],[-0.037,-0.003],[-0.037,-0.003],[-0.037,-0.003],[-0.037,-0.003],[-0.037,-0.003],[-0.037,-0.003],[-0.037,-0.003],[-0.037,-0.003],[-0.037,-0.003],[-0.037,-0.003],[-0.037,-0.003],[-0.037,-0.003],[-0.037,-0.003],[-0.037,-0.003],[-0.037,-0.003],[-0.037,-0.003],[-0.037,-0.003],[-0.037,-0.003],[-0.037,-0.003],[-0.037,-0.003],[-0.037,-0.003],[-0.037,-0.003],[-0.037,-0.003],[-0.037,-0.003],[-0.037,-0.003],[-0.037,-0.003],[-0.035,-0.003],[-0.035,-0.003],[-0.035,-0.003],[-0.035,-0.003],[-0.035,-0.003],[-0.035,-0.003],[-0.035,-0.003],[-0.035,-0.003],[-0.035,-0.003],[-0.035,-0.003],[-0.035,-0.003],[-0.035,-0.003],[-0.035,-0.003],[-0.035,-0.003],[-0.035,-0.003],[-0.035,-0.003],[-0.035,-0.003],[-0.035,-0.003],[-0.035,-0.003],[-0.035,-0.003],[-0.035,-0.003],[-0.035,-0.003]],"well":[0.0,-0.0358,-0.019]},"sight":[0.0,0.1382,0.073]},"vector":{"mag":{"y0":-0.1678,"dy":0.002,"z":[[-0.1326,-0.1286],[-0.1326,-0.1266],[-0.1326,-0.1206],[-0.1346,-0.1146],[-0.1346,-0.1066],[-0.1346,-0.1006],[-0.1366,-0.0946],[-0.1366,-0.0906],[-0.1366,-0.0906],[-0.1386,-0.0926],[-0.1386,-0.0926],[-0.1386,-0.0926],[-0.1406,-0.0946],[-0.1406,-0.0946],[-0.1406,-0.0946],[-0.1426,-0.0946],[-0.1426,-0.0966],[-0.1426,-0.0966],[-0.1426,-0.0966],[-0.1446,-0.0986],[-0.1446,-0.0986],[-0.1446,-0.0986],[-0.1466,-0.1006],[-0.1466,-0.1006],[-0.1466,-0.1006],[-0.1486,-0.1026],[-0.1486,-0.1026],[-0.1486,-0.1026],[-0.1506,-0.1026],[-0.1506,-0.1046],[-0.1506,-0.1046],[-0.1526,-0.1046],[-0.1526,-0.1066],[-0.1526,-0.1066],[-0.1546,-0.1066],[-0.1546,-0.1086],[-0.1546,-0.1086],[-0.1566,-0.1086],[-0.1566,-0.1106],[-0.1566,-0.1106],[-0.1586,-0.1106],[-0.1586,-0.1106],[-0.1586,-0.1126],[-0.1606,-0.1126],[-0.1606,-0.1126],[-0.1606,-0.1146],[-0.1626,-0.1146],[-0.1626,-0.1146],[-0.1626,-0.1166],[-0.1646,-0.1166],[-0.1646,-0.1166],[-0.1646,-0.1166],[-0.1646,-0.1186],[-0.1666,-0.1186],[-0.1666,-0.1186],[-0.1666,-0.1206],[-0.1686,-0.1206],[-0.1686,-0.1206],[-0.1686,-0.1226],[-0.1706,-0.1226],[-0.1706,-0.1226],[-0.1706,-0.1246],[-0.1726,-0.1246],[-0.1726,-0.1246],[-0.1726,-0.1246],[-0.1746,-0.1266],[-0.1746,-0.1266]],"well":[0.0,-0.0358,-0.1506]},"sight":[0.0,0.1622,0.0074]},"mp5":{"mag":{"y0":-0.108,"dy":0.002,"z":[[-0.1778,-0.1778],[-0.1818,-0.1778],[-0.1838,-0.1758],[-0.1878,-0.1758],[-0.1918,-0.1758],[-0.1978,-0.1738],[-0.2018,-0.1738],[-0.2058,-0.1718],[-0.2098,-0.1718],[-0.2078,-0.1698],[-0.2118,-0.1698],[-0.2118,-0.1678],[-0.2098,-0.1678],[-0.2098,-0.1678],[-0.2078,-0.1658],[-0.2078,-0.1658],[-0.2058,-0.1638],[-0.2058,-0.1638],[-0.2058,-0.1618],[-0.2038,-0.1618],[-0.2038,-0.1618],[-0.2018,-0.1598],[-0.2018,-0.1598],[-0.1998,-0.1578],[-0.1998,-0.1578],[-0.1978,-0.1558],[-0.1978,-0.1558],[-0.1978,-0.1558],[-0.1958,-0.1538],[-0.1958,-0.1538],[-0.1938,-0.1538],[-0.1938,-0.1538],[-0.1918,-0.1518],[-0.1918,-0.1518],[-0.1918,-0.1518],[-0.1898,-0.1518],[-0.1898,-0.1498],[-0.1898,-0.1498],[-0.1878,-0.1498],[-0.1878,-0.1498],[-0.1878,-0.1478],[-0.1878,-0.1478],[-0.1858,-0.1478],[-0.1858,-0.1458],[-0.1858,-0.1458],[-0.1838,-0.1458],[-0.1838,-0.1458],[-0.1838,-0.1438],[-0.1818,-0.1438],[-0.1818,-0.1438],[-0.1818,-0.1438],[-0.1798,-0.1418],[-0.1798,-0.1418],[-0.1798,-0.1418],[-0.1798,-0.1418],[-0.1778,-0.1398],[-0.1778,-0.1398],[-0.1778,-0.1398],[-0.1758,-0.1398],[-0.1758,-0.1398],[-0.1758,-0.1378],[-0.1758,-0.1378],[-0.1758,-0.1378],[-0.1738,-0.1378],[-0.1738,-0.1358],[-0.1738,-0.1358],[-0.1738,-0.1358],[-0.1738,-0.1358],[-0.1738,-0.1358],[-0.1718,-0.1338],[-0.1718,-0.1338]],"well":[0.0,0.032,-0.1528]},"sight":[0.0,0.148,-0.0118]},"m4":{"mag":{"y0":-0.078,"dy":0.002,"z":[[-0.1228,-0.1208],[-0.1268,-0.1208],[-0.1348,-0.1188],[-0.1368,-0.1188],[-0.1528,-0.1188],[-0.1548,-0.1188],[-0.1588,-0.1168],[-0.1748,-0.1168],[-0.1768,-0.1168],[-0.1828,-0.1148],[-0.1828,-0.1148],[-0.1808,-0.1148],[-0.1808,-0.1128],[-0.1808,-0.1128],[-0.1788,-0.1128],[-0.1788,-0.1128],[-0.1788,-0.1108],[-0.1768,-0.1108],[-0.1768,-0.1108],[-0.1768,-0.1088],[-0.1768,-0.1088],[-0.1748,-0.1088],[-0.1748,-0.1088],[-0.1748,-0.1068],[-0.1728,-0.1068],[-0.1728,-0.1068],[-0.1728,-0.1048],[-0.1728,-0.1048],[-0.1708,-0.1048],[-0.1708,-0.1028],[-0.1708,-0.1028],[-0.1708,-0.1028],[-0.1688,-0.1028],[-0.1688,-0.1008],[-0.1688,-0.1008],[-0.1688,-0.1008],[-0.1688,-0.1008],[-0.1668,-0.1008],[-0.1668,-0.1008],[-0.1668,-0.1008],[-0.1668,-0.0988],[-0.1668,-0.0988],[-0.1668,-0.0988],[-0.1648,-0.0988],[-0.1648,-0.0988],[-0.1648,-0.0988],[-0.1648,-0.0988],[-0.1648,-0.0988],[-0.1648,-0.0988],[-0.1648,-0.0988],[-0.1648,-0.0988],[-0.1648,-0.0988],[-0.1648,-0.0988],[-0.1648,-0.0988],[-0.1648,-0.0988],[-0.1648,-0.0988],[-0.1648,-0.0988]],"well":[0.0,0.034,-0.1318]},"sight":[0.0,0.172,-0.0168]},"aug":{"mag":{"y0":-0.1089,"dy":0.002,"z":[[0.167,0.171],[0.163,0.173],[0.159,0.173],[0.155,0.173],[0.149,0.175],[0.143,0.175],[0.137,0.175],[0.131,0.173],[0.127,0.173],[0.121,0.173],[0.115,0.175],[0.109,0.175],[0.103,0.175],[0.103,0.175],[0.101,0.177],[0.101,0.177],[0.103,0.177],[0.103,0.179],[0.103,0.179],[0.107,0.179],[0.107,0.179],[0.109,0.181],[0.109,0.185],[0.109,0.185],[0.111,0.185],[0.111,0.185],[0.111,0.185],[0.113,0.185],[0.113,0.187],[0.113,0.187],[0.115,0.187],[0.113,0.187],[0.113,0.189],[0.115,0.189],[0.115,0.189],[0.117,0.189],[0.119,0.191],[0.119,0.193],[0.119,0.193],[0.121,0.193],[0.121,0.193],[0.121,0.191],[0.121,0.191],[0.123,0.193],[0.123,0.193],[0.121,0.193],[0.121,0.193],[0.123,0.195],[0.123,0.195],[0.123,0.195],[0.123,0.195],[0.125,0.197],[0.125,0.199],[0.125,0.199],[0.125,0.199],[0.125,0.199],[0.125,0.199],[0.127,0.199],[0.127,0.199],[0.125,0.199],[0.125,0.199],[0.127,0.199]],"well":[0.0,0.0131,0.163]}},"aa12":{"mag":{"y0":-0.1163,"dy":0.002,"z":[[-0.1498,-0.1178],[-0.1978,-0.1178],[-0.2038,-0.1178],[-0.2038,-0.1178],[-0.2038,-0.1178],[-0.2038,-0.1178],[-0.2038,-0.1178],[-0.2038,-0.1178],[-0.2018,-0.1178],[-0.2018,-0.1178],[-0.2018,-0.1138],[-0.2018,-0.1138],[-0.2018,-0.1138],[-0.2018,-0.1138],[-0.2018,-0.1138],[-0.2018,-0.1138],[-0.2018,-0.1058],[-0.2018,-0.1078],[-0.2018,-0.1078],[-0.2018,-0.1078],[-0.2018,-0.1078],[-0.2018,-0.1078],[-0.1998,-0.1078],[-0.1998,-0.1078],[-0.1998,-0.1078],[-0.1998,-0.1078],[-0.1998,-0.1058],[-0.1998,-0.1058],[-0.1998,-0.1058],[-0.1998,-0.1058],[-0.1998,-0.1058],[-0.1998,-0.1058],[-0.1998,-0.1058],[-0.1998,-0.1058],[-0.1998,-0.1058],[-0.1998,-0.1058],[-0.1998,-0.1058],[-0.1998,-0.1058],[-0.1978,-0.1058],[-0.1978,-0.1058],[-0.1978,-0.1058],[-0.1978,-0.1058],[-0.1978,-0.1058],[-0.1978,-0.1038],[-0.1978,-0.1038],[-0.1978,-0.1038],[-0.1978,-0.1038],[-0.1978,-0.1038],[-0.1978,-0.1038],[-0.1978,-0.1038],[-0.1978,-0.1038],[-0.1978,-0.1038],[-0.1978,-0.1038],[-0.1978,-0.1038],[-0.1978,-0.1038],[-0.1958,-0.1038],[-0.1958,-0.1038],[-0.1958,-0.1038],[-0.1958,-0.1038],[-0.1958,-0.1038],[-0.1958,-0.1038],[-0.1958,-0.1038],[-0.1958,-0.1038],[-0.1958,-0.1018],[-0.1958,-0.1018],[-0.1958,-0.1018],[-0.1958,-0.1018],[-0.1958,-0.1018],[-0.1958,-0.1018],[-0.1958,-0.1018],[-0.1958,-0.1018],[-0.1958,-0.1018]],"well":[0.0,0.0257,-0.1488]},"sight":[0.0,0.2717,0.0182]},"awp":{"mag":{"y0":-0.0205,"dy":0.002,"z":[[-0.174,-0.116],[-0.176,-0.114],[-0.178,-0.116],[-0.18,-0.116],[-0.178,-0.116],[-0.178,-0.116],[-0.178,-0.116],[-0.178,-0.116],[-0.178,-0.116],[-0.178,-0.116],[-0.178,-0.116],[-0.176,-0.116],[-0.176,-0.116],[-0.176,-0.116]],"well":[0.0,0.0055,-0.146]}},"m249":{"mag":{"y0":-0.0278,"dy":0.002,"z":[[-0.2168,-0.1688],[-0.2248,-0.1668],[-0.2268,-0.1588],[-0.2268,-0.1588],[-0.2268,-0.1588],[-0.2288,-0.1588],[-0.2288,-0.1588],[-0.2288,-0.1568],[-0.2288,-0.1568],[-0.2308,-0.1568],[-0.2308,-0.1568],[-0.2308,-0.1568],[-0.2308,-0.1588],[-0.2328,-0.1588],[-0.2328,-0.1588],[-0.2328,-0.1588],[-0.2328,-0.1588],[-0.2308,-0.1588],[-0.2308,-0.1588],[-0.2308,-0.1588],[-0.2288,-0.1588],[-0.2288,-0.1588],[-0.2288,-0.1588],[-0.2288,-0.1588],[-0.2288,-0.1588],[-0.2288,-0.1588],[-0.2288,-0.1588],[-0.2288,-0.1588],[-0.2288,-0.1588],[-0.2288,-0.1588],[-0.2288,-0.1588],[-0.2288,-0.1588],[-0.2308,-0.1588],[-0.2308,-0.1588],[-0.2308,-0.1588],[-0.2308,-0.1568],[-0.2308,-0.1568],[-0.2308,-0.1568],[-0.2288,-0.1568],[-0.2288,-0.1568],[-0.2288,-0.1568],[-0.2288,-0.1568],[-0.2328,-0.1528],[-0.2328,-0.1528],[-0.2328,-0.1528],[-0.2328,-0.1528],[-0.2328,-0.1528],[-0.2328,-0.1528],[-0.2328,-0.1528],[-0.2328,-0.1528],[-0.2328,-0.1528],[-0.2328,-0.1528],[-0.2328,-0.1528],[-0.2328,-0.1528],[-0.2308,-0.1548],[-0.2148,-0.1728],[-0.2168,-0.1708],[-0.2188,-0.1688]],"well":[0.0,0.0862,-0.1938]}}};
var PG_SCOPE_VS = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
var PG_SCOPE_FS = [
  'uniform sampler2D map; uniform float uOn; uniform vec2 uEye; uniform float uRet; varying vec2 vUv;',
  'float ink(float d, float w) { float px = fwidth(d) * 1.2; w = max(w, px); return 1.0 - smoothstep(w - px, w + px, d); }',
  'void main() {',
  '  vec2 p = vUv * 2.0 - 1.0; float r = length(p); if (r > 1.0) discard;',
  '  vec3 col;',
  '  if (uOn > 0.5) {',
  '    col = texture2D(map, vUv).rgb; float k = 0.0; float dot_ = 0.0;',
  '    if (uRet < 0.5) {',
  '      k = max(ink(abs(p.x), 0.0045) * step(abs(p.y), 0.5), ink(abs(p.y), 0.0045) * step(abs(p.x), 0.5));',
  '      k = max(k, max(ink(abs(p.x), 0.028) * step(0.5, abs(p.y)), ink(abs(p.y), 0.028) * step(0.5, abs(p.x))));',
  '      dot_ = ink(r, 0.014);',
  '    } else {',
  '      k = ink(abs(r - 0.24), 0.006);',
  '      k = max(k, max(ink(abs(p.x), 0.0045) * step(0.32, abs(p.y)) * step(abs(p.y), 0.85), ink(abs(p.y), 0.0045) * step(0.32, abs(p.x)) * step(abs(p.x), 0.85)));',
  '      dot_ = ink(r, 0.022);',
  '    }',
  '    col = mix(col, vec3(0.0), k); col = mix(col, vec3(0.95, 0.12, 0.08), dot_);',
  '    col *= (1.0 - smoothstep(0.80, 0.98, length(p - uEye))) * (1.0 - 0.3 * smoothstep(0.75, 1.0, r));',
  '  } else {',
  '    col = mix(vec3(0.015, 0.02, 0.03), vec3(0.10, 0.13, 0.17), smoothstep(-0.9, 0.9, p.y * 0.8 - p.x * 0.4)) * (1.0 - 0.5 * smoothstep(0.6, 1.0, r));',
  '  }',
  '  gl_FragColor = vec4(col, 1.0);',
  '}'].join('\n');
function plateSign(w, h, text, ink, back, size) {
  return signTex(w, h, function (g) { g.fillStyle = back; g.fillRect(0, 0, w, h); g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = size + 'px ' + SIGN; g.fillText(text, w / 2, h / 2 + size * 0.06); }, { levels: 8, seed: 5 });
}
function plateTextures() {
  TEX.xPlate = pixTex(64, 64, function (put, w, h) { var x, y; for (y = 0; y < h; y++) for (x = 0; x < w; x++) { var edge = x === 0 || y === 0, fine = x % 16 === 0 || y % 16 === 0, k = 0.94 + bay(x, y) * 0.1; put(x, y, edge ? [58, 61, 67] : fine ? [84 * k, 87 * k, 93 * k] : [98 * k, 101 * k, 107 * k]); } });
  PLATE_GUNS.forEach(function (gn) { TEX['xCard_' + gn.id] = plateSign(128, 24, gn.name.toUpperCase(), '#15181d', '#e9e6dc', 18); });
  PLATE_TABLES.forEach(function (t) { TEX['xHead_' + t.kind] = plateSign(160, 28, t.name, '#15181d', '#e8b53a', t.name.length > 14 ? 16 : 20); });
  ['10 M', '25 M', '50 M'].forEach(function (s, i) { TEX['xDist' + i] = plateSign(64, 24, s, '#15181d', '#e9e6dc', 17); });
  PG_ARMOR.forEach(function (s, i) { TEX['xArm' + i] = plateSign(96, 24, s, '#eef1f4', '#15181d', 17); });
}
var extMatsMap = extMats;
extMats = function () {
  var m = extMatsMap();
  m.xPlate = roomMat({ tex: TEX.xPlate, tile: 2 });
  PLATE_GUNS.forEach(function (gn) { m['xCard_' + gn.id] = roomMat({ tex: TEX['xCard_' + gn.id], glow: 0.35, offset: true }); });
  PLATE_TABLES.forEach(function (t) { m['xHead_' + t.kind] = roomMat({ tex: TEX['xHead_' + t.kind], glow: 0.35, two: true }); });
  [0, 1, 2].forEach(function (i) { m['xDist' + i] = roomMat({ tex: TEX['xDist' + i], glow: 0.3, two: true }); });
  PG_ARMOR.forEach(function (s, i) { m['xArm' + i] = roomMat({ tex: TEX['xArm' + i], glow: 0.35, two: true }); });
  return m;
};
function b64buf(t) { var b = atob(t), a = new Uint8Array(b.length), i; for (i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a.buffer; }

/* ================= the guns ================= */
/* A gun's own frame: the middle of its handle is the origin, the barrel points along -Z, +Y is up. You are 1.3 times life size in this world, so the guns are too. */
var PG = { k: typeof XRG !== 'undefined' ? XRG.k : 1.3, guns: [], test: false, snd: {}, sndReady: false, dummies: [], steel: [], tracers: [], pops: [], mags: [], chest: null, hip: null, hint: {}, top: 0.67, on: false,
  anchors: { chest: new THREE.Vector3(), hip: new THREE.Vector3(), yaw: 0 } };
var pgV1 = new THREE.Vector3(), pgV2 = new THREE.Vector3(), pgV3 = new THREE.Vector3(), pgV4 = new THREE.Vector3(), pgV5 = new THREE.Vector3(), pgQ1 = new THREE.Quaternion(), pgQ2 = new THREE.Quaternion(), pgM = new THREE.Matrix4();
var PG_X = new THREE.Vector3(1, 0, 0), PG_Y = new THREE.Vector3(0, 1, 0), PG_Z = new THREE.Vector3(0, 0, 1), PG_F = new THREE.Vector3(0, 0, -1);
var PG_FLAT = new THREE.Quaternion().setFromAxisAngle(PG_Z, -Math.PI / 2);                                    /* lying on its side */
var PG_DOWN = new THREE.Quaternion().setFromAxisAngle(PG_X, -Math.PI / 2);                                    /* barrel down, on your hip */
var PG_SLING = new THREE.Quaternion().setFromAxisAngle(PG_Z, 0.2).multiply(new THREE.Quaternion().setFromAxisAngle(PG_Y, Math.PI / 2)).multiply(new THREE.Quaternion().setFromAxisAngle(PG_Z, 0.6));      /* across your chest, nearly level, barrel a little down and to the left */
var PG_TILT = new THREE.Quaternion().setFromAxisAngle(PG_X, -0.6);                                            /* only used if the headset gives no pointing direction */
function pgLabel(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; var t = new THREE.CanvasTexture(c); t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; return { c: c, g: c.getContext('2d'), t: t }; }
function pgText(L, text, col, px) {
  var g = L.g; g.clearRect(0, 0, L.c.width, L.c.height); g.font = '800 ' + px + 'px "Urbanist", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = px / 5; g.strokeStyle = 'rgba(0,0,0,0.9)';
  g.strokeText(text, L.c.width / 2, L.c.height / 2); g.fillStyle = col; g.fillText(text, L.c.width / 2, L.c.height / 2); L.t.needsUpdate = true;
}
function pgSprite(L, w, h) { var s = new THREE.Sprite(new THREE.SpriteMaterial({ map: L.t, transparent: true, depthWrite: false })); s.scale.set(w, h, 1); return s; }
function pgAmmo(g) { pgText(g.ammoL, g.magIn ? String(g.ammo) : 'OUT', g.magIn && g.ammo > 0 ? '#ffffff' : '#ff6a4d', 34); }
function pgFlat(geo) {                                       /* one vertex per corner, so each face can carry its own colour; reads the models' interleaved vertex data one vertex at a time */
  var idx = geo.index, n = idx ? idx.count : geo.attributes.position.count, out = new THREE.BufferGeometry();
  ['position', 'normal', 'uv', 'color'].forEach(function (name) {
    var a = geo.attributes[name]; if (!a) return; var sz = a.itemSize, arr = new Float32Array(n * sz);
    for (var i = 0; i < n; i++) { var v = idx ? idx.getX(i) : i; arr[i * sz] = a.getX(v); if (sz > 1) arr[i * sz + 1] = a.getY(v); if (sz > 2) arr[i * sz + 2] = a.getZ(v); }
    out.setAttribute(name, new THREE.BufferAttribute(arr, sz));
  });
  return out;
}
function pgPick(geo, list) {                                 /* the triangles in list, from a flat geometry */
  var out = new THREE.BufferGeometry();
  ['position', 'normal', 'uv', 'color'].forEach(function (name) {
    var a = geo.attributes[name]; if (!a) return; var sz = a.itemSize, arr = new Float32Array(list.length * 3 * sz), o = 0;
    list.forEach(function (t) { for (var v = 0; v < 3; v++) { var i = t * 3 + v; arr[o++] = a.getX(i); if (sz > 1) arr[o++] = a.getY(i); if (sz > 2) arr[o++] = a.getZ(i); } });
    out.setAttribute(name, new THREE.BufferAttribute(arr, sz));
  });
  return out;
}
function pgIslands(geo) {                                   /* which triangles touch each other: the separate pieces a model is built from (a magazine is usually one) */
  var p = geo.attributes.position, n = Math.floor(p.count / 3), par = new Int32Array(n), seen = new Map(), t, v;
  for (t = 0; t < n; t++) par[t] = t;
  function find(a) { while (par[a] !== a) { par[a] = par[par[a]]; a = par[a]; } return a; }
  geo.computeBoundingBox(); var q = 1e5 / Math.max(1e-9, geo.boundingBox.max.distanceTo(geo.boundingBox.min));
  for (t = 0; t < n; t++) for (v = 0; v < 3; v++) {
    var i = t * 3 + v, key = Math.round(p.getX(i) * q) + ',' + Math.round(p.getY(i) * q) + ',' + Math.round(p.getZ(i) * q), o = seen.get(key);
    if (o === undefined) seen.set(key, t); else { var a = find(o), b = find(t); if (a !== b) par[a] = b; }
  }
  var out = new Int32Array(n); for (t = 0; t < n; t++) out[t] = find(t); return out;
}
function pgPaint(mesh) {                                     /* the Vector's colours were lost in its texture, so it gets a paint of its own: black polymer body, darker frame parts, steel on the small bits */
  var g = pgFlat(mesh.geometry), isl = pgIslands(g), p = g.attributes.position, n = Math.floor(p.count / 3), lo = {}, hi = {}, t, j, v = new THREE.Vector3();
  for (t = 0; t < n; t++) for (j = 0; j < 3; j++) { v.fromBufferAttribute(p, t * 3 + j); var I = isl[t]; if (!lo[I]) { lo[I] = v.clone(); hi[I] = v.clone(); } else { lo[I].min(v); hi[I].max(v); } }
  g.computeBoundingBox(); var D = g.boundingBox.max.distanceTo(g.boundingBox.min), col = new Float32Array(n * 9);
  function hex(h) { return [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255]; }
  var BODY = hex(0x2b2d31), FRAME = hex(0x202125), STEEL = hex(0x4a4d52);
  for (t = 0; t < n; t++) { var d = hi[isl[t]].distanceTo(lo[isl[t]]) / D, c = d > 0.3 ? BODY : d > 0.07 ? FRAME : STEEL; for (j = 0; j < 3; j++) { col[t * 9 + j * 3] = c[0]; col[t * 9 + j * 3 + 1] = c[1]; col[t * 9 + j * 3 + 2] = c[2]; } }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); mesh.geometry = g;
  return new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
}
function pgBake(mesh, mm) {                                 /* six of the models keep their colours as thousands of specks in one corner of the texture; in the headset those smear into noise, so each face takes its own colour instead */
  var img = mm.map && mm.map.image; if (!img || !img.width) return null;
  var W = img.width, H = img.height, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  var c2 = cv.getContext('2d'); c2.drawImage(img, 0, 0); var px = c2.getImageData(0, 0, W, H).data;
  var g = pgFlat(mesh.geometry), uv = g.attributes.uv; if (!uv) return null;
  var n = g.attributes.position.count, col = new Float32Array(n * 3), t, j, acc = [0, 0, 0], got = 0;
  function look(u, v) {                                      /* the colour there */
    var x = Math.min(W - 1, Math.max(0, Math.floor(u * W))), y = Math.min(H - 1, Math.max(0, Math.floor(v * H))), o = (y * W + x) * 4;
    acc[0] += px[o]; acc[1] += px[o + 1]; acc[2] += px[o + 2]; got++;
  }
  for (t = 0; t + 2 < n; t += 3) {
    var cu = (uv.getX(t) + uv.getX(t + 1) + uv.getX(t + 2)) / 3, cw = (uv.getY(t) + uv.getY(t + 1) + uv.getY(t + 2)) / 3;
    acc[0] = acc[1] = acc[2] = 0; got = 0; look(cu, cw);
    for (j = 0; j < 3; j++) look(cu + (uv.getX(t + j) - cu) * 0.6, cw + (uv.getY(t + j) - cw) * 0.6);      /* the face's own speck, sampled in four places and averaged */
    var r0 = got ? acc[0] / got / 255 : 0.12, g0 = got ? acc[1] / got / 255 : 0.12, b0 = got ? acc[2] / got / 255 : 0.12;
    for (j = 0; j < 3; j++) { col[(t + j) * 3] = r0; col[(t + j) * 3 + 1] = g0; col[(t + j) * 3 + 2] = b0; }
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); mesh.geometry = g;
  return new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
}
function pgHull(obj) {                                       /* the points a gun can land and rest on: its outermost points in 48 directions */
  var dirs = [], best = [], bd = [], i, v = new THREE.Vector3(), out = [];
  for (i = 0; i < 42; i++) { var y = 1 - (i + 0.5) * 2 / 42, r = Math.sqrt(1 - y * y), a = i * 2.39996; dirs.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r)); }
  [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].forEach(function (d) { dirs.push(new THREE.Vector3(d[0], d[1], d[2])); });
  for (i = 0; i < dirs.length; i++) { best.push(null); bd.push(-1e9); }
  obj.traverse(function (m) {
    if (!m.isMesh) return; var p = m.geometry.attributes.position, step = p.count > 9000 ? 2 : 1;
    for (var t = 0; t < p.count; t += step) { v.fromBufferAttribute(p, t).applyMatrix4(m.matrixWorld); for (var d = 0; d < dirs.length; d++) { var sd = v.dot(dirs[d]); if (sd > bd[d]) { bd[d] = sd; best[d] = v.clone(); } } }
  });
  best.forEach(function (p) { if (p && !out.some(function (q) { return q.distanceTo(p) < 0.004; })) out.push(p); });
  return out;
}
function pgAddScope(gun) {                                   /* a real scope: a solid front lens, and an eyepiece that shows a magnified view straight down the barrel */
  var S = PG_SCOPES[gun.def.id], k = PG.k; if (!S) return;
  if (!PG_SC.rt) { PG_SC.rt = new THREE.WebGLRenderTarget(512, 512); PG_SC.cam = new THREE.PerspectiveCamera(5, 1, 0.08 * k, 240); }
  var mat = new THREE.ShaderMaterial({ uniforms: { map: { value: PG_SC.rt.texture }, uOn: { value: 0 }, uEye: { value: new THREE.Vector2() }, uRet: { value: S.ret } }, vertexShader: PG_SCOPE_VS, fragmentShader: PG_SCOPE_FS, extensions: { derivatives: true } });
  var lens = new THREE.Mesh(new THREE.CircleGeometry(S.r * k, 40), mat); lens.position.set(S.x * k, S.y * k, (S.zr + 0.0015) * k); gun.obj.add(lens);
  var front = new THREE.Mesh(new THREE.CircleGeometry(S.rf * k, 32), new THREE.MeshBasicMaterial({ color: 0x0c1118 })); front.position.set(S.x * k, S.y * k, (S.zf - 0.0015) * k); front.rotation.y = Math.PI; gun.obj.add(front);
  gun.scope = { S: S, lens: lens, mat: mat, c: new THREE.Vector3(S.x * k, S.y * k, S.zr * k), r: S.r * k, live: false };
}
function pgMagKind(g) { return g.def.id === 'pump' || g.def.id === 'dbl' ? 'shell' : g.def.id === 'revolver' ? 'loader' : g.def.kind === 'pistol' ? 'pistol' : 'cut'; }
function pgSplitMag(gun, obj) {                              /* the gun's own magazine comes away from the model: it can drop out, and the well is empty until a new one goes in */
  var X = PG_GUNX[gun.def.id] || {}, k = PG.k, kind = pgMagKind(gun), tpl = new THREE.Group(), i;
  gun.magMeshes = []; gun.magKind = kind;
  if (kind === 'cut' && X.mag) {
    var M = X.mag, n = M.z.length, y0 = M.y0 * k, dy = M.dy * k, pad = 0.0025 * k, meshes = [], a = new THREE.Vector3(), b = new THREE.Vector3(), e = new THREE.Vector3(), ab = new THREE.Vector3(), ae = new THREE.Vector3();
    function inMag(y, z) { var si = Math.round((y - y0) / dy); return si >= 0 && si < n && z >= M.z[si][0] * k - pad && z <= M.z[si][1] * k + pad; }
    obj.updateMatrixWorld(true);
    obj.traverse(function (m) { if (m.isMesh && !Array.isArray(m.material) && m.geometry.attributes.position && m.parent) meshes.push(m); });
    meshes.forEach(function (m) {
      var geo = (m.geometry.index || m.geometry.attributes.position.isInterleavedBufferAttribute) ? pgFlat(m.geometry) : m.geometry, p = geo.attributes.position, nt = Math.floor(p.count / 3), keep = [], cut = [], t;
      var isl = pgIslands(geo), aIn = {}, aAll = {}, low = {}, inside = new Uint8Array(nt);
      for (t = 0; t < nt; t++) {
        a.fromBufferAttribute(p, t * 3).applyMatrix4(m.matrixWorld); b.fromBufferAttribute(p, t * 3 + 1).applyMatrix4(m.matrixWorld); e.fromBufferAttribute(p, t * 3 + 2).applyMatrix4(m.matrixWorld);
        var ar = ab.subVectors(b, a).cross(ae.subVectors(e, a)).length() / 2 + 1e-12, I = isl[t];
        inside[t] = inMag((a.y + b.y + e.y) / 3, (a.z + b.z + e.z) / 3) ? 1 : 0;
        aAll[I] = (aAll[I] || 0) + ar; if (inside[t]) aIn[I] = (aIn[I] || 0) + ar; low[I] = Math.min(low[I] === undefined ? 1e9 : low[I], a.y, b.y, e.y);
      }
      for (t = 0; t < nt; t++) {                              /* a piece that is mostly magazine, or reaches the magazine's floor, goes whole; a piece that only grazes it stays whole */
        var J = isl[t], r = (aIn[J] || 0) / aAll[J];
        if (r >= 0.3 || (r >= 0.1 && low[J] < y0 + 0.015 * k) || (r >= 0.1 && inside[t])) cut.push(t); else keep.push(t);
      }
      if (!cut.length) return;
      m.geometry = pgPick(geo, keep);
      var mg = pgPick(geo, cut), mm = new THREE.Mesh(mg, m.material); mm.position.copy(m.position); mm.quaternion.copy(m.quaternion); mm.scale.copy(m.scale); mm.frustumCulled = false; m.parent.add(mm); gun.magMeshes.push(mm);
      var tm = new THREE.Mesh(mg, m.material); m.matrixWorld.decompose(tm.position, tm.quaternion, tm.scale); tpl.add(tm);
    });
    gun.well = new THREE.Vector3(0, M.well[1] * k, M.well[2] * k);
  }
  if (!tpl.children.length) {                                /* made ones: a slim pistol magazine, a revolver speedloader, a shotgun shell */
    var dark = new THREE.MeshLambertMaterial({ color: 0x2b2c30 }), brass = new THREE.MeshLambertMaterial({ color: 0xc9a441 }), red = new THREE.MeshLambertMaterial({ color: 0xb0261e });
    if (kind === 'shell') { var hull = new THREE.Mesh(new THREE.CylinderGeometry(0.0095 * k, 0.0095 * k, 0.052 * k, 12), red), head = new THREE.Mesh(new THREE.CylinderGeometry(0.0099 * k, 0.0099 * k, 0.012 * k, 12), brass); head.position.y = -0.031 * k; tpl.add(hull); tpl.add(head); }
    else if (kind === 'loader') { for (i = 0; i < 6; i++) { var rd = new THREE.Mesh(new THREE.CylinderGeometry(0.0048 * k, 0.0048 * k, 0.03 * k, 8), brass), an = i / 6 * Math.PI * 2; rd.position.set(Math.cos(an) * 0.0115 * k, 0, Math.sin(an) * 0.0115 * k); tpl.add(rd); } var knob = new THREE.Mesh(new THREE.CylinderGeometry(0.007 * k, 0.007 * k, 0.02 * k, 10), dark); knob.position.y = -0.02 * k; tpl.add(knob); tpl.rotation.x = Math.PI / 2; var tg = new THREE.Group(); tg.add(tpl); tpl = tg; }
    else {                                                   /* a pistol magazine: polymer (the Deagle's is steel), a base pad, witness holes down the back, a round showing at the top */
      var st = gun.def.id === 'deagle', bm = new THREE.MeshLambertMaterial({ color: st ? 0x8a8d92 : 0x26272b }), pm = new THREE.MeshLambertMaterial({ color: 0x17181a }), tipM = new THREE.MeshLambertMaterial({ color: 0xb4703f });
      var Hh = st ? 0.124 : 0.104, Dd = st ? 0.036 : 0.031, Ww = st ? 0.019 : 0.021;
      tpl.add(new THREE.Mesh(new THREE.BoxGeometry(Ww * k, Hh * k, Dd * k), bm));
      var pad = new THREE.Mesh(new THREE.BoxGeometry((Ww + 0.004) * k, 0.009 * k, (Dd + 0.006) * k), pm); pad.position.set(0, -(Hh / 2 + 0.004) * k, -0.002 * k); tpl.add(pad);
      var rg = new THREE.Group(); rg.name = 'round'; tpl.add(rg);
      var rnd = new THREE.Mesh(new THREE.CylinderGeometry(0.0046 * k, 0.0046 * k, 0.018 * k, 10), brass); rnd.rotation.x = Math.PI / 2; rnd.position.set(0, (Hh / 2 + 0.0035) * k, 0.003 * k); rg.add(rnd);
      var tip = new THREE.Mesh(new THREE.ConeGeometry(0.0046 * k, 0.008 * k, 10), tipM); tip.rotation.x = -Math.PI / 2; tip.position.set(0, (Hh / 2 + 0.0035) * k, -0.010 * k); rg.add(tip);
      for (i = 0; i < 4; i++) { var hole = new THREE.Mesh(new THREE.CircleGeometry(0.0017 * k, 8), pm); hole.position.set(0, (Hh / 2 - 0.022 - i * 0.017) * k, (Dd / 2 + 0.0003) * k); tpl.add(hole); }
    }
    gun.well = gun.mag.clone();
  }
  tpl.updateMatrixWorld(true);
  var bb = new THREE.Box3().setFromObject(tpl), cen = bb.getCenter(new THREE.Vector3()), dim = bb.getSize(new THREE.Vector3());
  if (kind === 'cut') { tpl.children.forEach(function (c) { c.position.sub(cen); }); gun.magOff = cen; }
  else gun.magOff = gun.mag.clone().add(new THREE.Vector3(0, kind === 'pistol' ? 0.045 * k : 0, 0));
  tpl.updateMatrixWorld(true);
  tpl.userData.pts = pgHull(tpl);
  if (kind === 'cut') {                                      /* the top round, showing at the mouth of a magazine that still holds rounds: you can see whether it's loaded */
    var top = gun.well.clone().sub(gun.magOff), rr = Math.min(0.0056 * k, dim.x * 0.34), rl = Math.min(0.052 * k, dim.z * 0.55), rg2 = new THREE.Group(); rg2.name = 'round';
    var cas = new THREE.Mesh(new THREE.CylinderGeometry(rr, rr, rl * 0.72, 10), new THREE.MeshLambertMaterial({ color: 0xc9a441 })); cas.rotation.x = Math.PI / 2; cas.position.z = rl * 0.14; rg2.add(cas);
    var bul = new THREE.Mesh(new THREE.ConeGeometry(rr * 0.82, rl * 0.3, 10), new THREE.MeshLambertMaterial({ color: 0xb4703f })); bul.rotation.x = -Math.PI / 2; bul.position.z = -rl * 0.36; rg2.add(bul);
    rg2.position.set(top.x, top.y - rr * 0.6, top.z); tpl.add(rg2);
  } tpl.userData.inv = new THREE.Vector3(12 / (dim.y * dim.y + dim.z * dim.z + 1e-6), 12 / (dim.x * dim.x + dim.z * dim.z + 1e-6), 12 / (dim.x * dim.x + dim.y * dim.y + 1e-6));
  gun.magTpl = tpl;
}
var PG_DOT_VS = 'varying vec3 vW; varying vec3 vF; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vF = normalize((modelMatrix * vec4(0.0, 0.0, -1.0, 0.0)).xyz); gl_Position = projectionMatrix * viewMatrix * w; }';
var PG_DOT_FS = 'uniform vec3 uCol; varying vec3 vW; varying vec3 vF; void main() { vec3 v = normalize(vW - cameraPosition); vec3 f = normalize(vF); float s = length(cross(v, f)); if (dot(v, f) <= 0.0 || s > 0.0032) discard; float a = 1.0 - smoothstep(0.0019, 0.0031, s); gl_FragColor = vec4(uCol, a); }';
/* What each gun aims with. tube: a small red dot sight on a riser, over where its iron sights were; rmr: a little open red dot on a pistol slide;
   dot: the gun keeps its own sights and a red dot shows in the rear notch when you line them up. The scoped guns keep their scopes. */
var PG_OPTIC = { ak47: 'tube', uzi: 'tube', mac10: 'tube', vector: 'tube', mp5: 'tube', m4: 'tube', aa12: 'tube', pump: 'tube', g17: 'rmr', deagle: 'rmr', revolver: 'dot', dbl: 'dot' };
function pgDotPane(geo) { var m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: { uCol: { value: new THREE.Color(1.0, 0.13, 0.08) } }, vertexShader: PG_DOT_VS, fragmentShader: PG_DOT_FS, transparent: true, depthWrite: false })); m.renderOrder = 6; return m; }
function pgAddSight(gun) {                                   /* the dot only lights where your eye looks straight down the barrel, so it always sits where the bullets go */
  var X = PG_GUNX[gun.def.id], kind = PG_OPTIC[gun.def.id], k = PG.k; if (!X || !X.sight || gun.scope || !kind) return;
  var grp = new THREE.Group(), S = X.sight, black = new THREE.MeshLambertMaterial({ color: 0x18191c, side: THREE.DoubleSide }), body = new THREE.MeshLambertMaterial({ color: 0x24262a }),
    glass = new THREE.MeshBasicMaterial({ color: 0x8cc4e0, transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide }), lift = 0, pane;
  function box(w, h, d, x, y, z, m) { var b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m || body); b.position.set(x, y, z); grp.add(b); return b; }
  if (kind === 'tube') {                                   /* life size: a 2.9 cm tube, 5.2 cm long, its middle 2.4 cm over the old sight line */
    lift = 0.024; var R = 0.0145, L = 0.052, tube = new THREE.Mesh(new THREE.CylinderGeometry(R, R, L, 28, 1, true), black); tube.rotation.x = Math.PI / 2; grp.add(tube);
    [-L / 2, L / 2].forEach(function (z) { var rim = new THREE.Mesh(new THREE.RingGeometry(0.0112, R + 0.0006, 28), black); rim.position.z = z; grp.add(rim); });
    box(0.022, 0.048 - R, 0.04, 0, -(0.048 + R) / 2 + 0.001, 0.002);                  /* the riser, down over the old iron sight */
    var knob = new THREE.Mesh(new THREE.CylinderGeometry(0.0062, 0.0062, 0.009, 14), body); knob.rotation.z = Math.PI / 2; knob.position.set(R + 0.004, 0, 0.004); grp.add(knob);
    var cap = new THREE.Mesh(new THREE.CylinderGeometry(0.0058, 0.0058, 0.007, 14), body); cap.position.set(0, R + 0.003, 0.004); grp.add(cap);
    var lens = new THREE.Mesh(new THREE.CircleGeometry(0.0112, 28), glass); lens.position.z = -L / 2 + 0.002; lens.renderOrder = 5; grp.add(lens);
    pane = pgDotPane(new THREE.CircleGeometry(0.0112, 28)); pane.position.z = -L / 2 + 0.004;
  } else if (kind === 'rmr') {                             /* life size: a 2.4 cm wide body on the slide and a 2 x 1.5 cm window */
    lift = 0.013; box(0.024, 0.016, 0.042, 0, -0.013, 0.004);
    box(0.0032, 0.019, 0.009, 0.0114, 0.0005, -0.012); box(0.0032, 0.019, 0.009, -0.0114, 0.0005, -0.012); box(0.0262, 0.0036, 0.009, 0, 0.0102, -0.012);
    var win = new THREE.Mesh(new THREE.PlaneGeometry(0.0196, 0.0168), glass); win.position.z = -0.012; win.renderOrder = 5; grp.add(win);
    pane = pgDotPane(new THREE.PlaneGeometry(0.0196, 0.0168)); pane.position.z = -0.0105;
  } else { lift = gun.def.id === 'dbl' ? 0.006 : 0; pane = pgDotPane(new THREE.CircleGeometry(0.014, 24)); }
  grp.add(pane); grp.scale.setScalar(k); grp.position.set(S[0] * k, (S[1] + lift) * k, S[2] * k); gun.obj.add(grp); gun.dot = pane; gun.optic = grp;
}
function pgMakeGun(def, sx, sy, sz, opt) {                  /* load one gun, find its handle, size it, and lay it on its table (or, with opt, in a crate) */
  new THREE.GLTFLoader().parse(b64buf(def.b64), '', function (res) {
    var top = res.scene, b, s;
    top.traverse(function (m) {
      if (!m.isMesh) return;
      function conv(mm) { var n = new THREE.MeshLambertMaterial({ map: mm.map || null, color: mm.map ? 0xffffff : (mm.color ? mm.color.getHex() : 0x555555), side: THREE.DoubleSide }); if (n.map) { n.map.encoding = THREE.LinearEncoding; n.map.needsUpdate = true; } return n; }
      var one = Array.isArray(m.material) ? null : m.material, baked = def.id === 'vector' ? pgPaint(m) : one && /^atlas_/.test(one.name || '') ? pgBake(m, one) : null;
      m.material = baked || (Array.isArray(m.material) ? m.material.map(conv) : conv(m.material)); m.frustumCulled = false;
    });
    function measure() { top.updateMatrixWorld(true); b = new THREE.Box3().setFromObject(top); s = b.getSize(new THREE.Vector3()); }
    function wrap(axis, ang) { var g2 = new THREE.Group(); g2.add(top); g2.rotation[axis] = ang; top = g2; measure(); }
    measure(); if (s.z > s.x) wrap('y', Math.PI / 2); if (s.y > s.x) wrap('z', Math.PI / 2); if (def.flip) wrap('z', Math.PI);
    var sc = def.len / s.x * PG.k, inner = new THREE.Group(), obj = new THREE.Group(), sgn = def.left ? 1 : -1;
    top.position.sub(pgV1.set(b.min.x + def.grip[0] * s.x, b.min.y + def.grip[1] * s.y, (b.min.z + b.max.z) / 2));
    inner.add(top); inner.rotation.y = def.left ? -Math.PI / 2 : Math.PI / 2; inner.scale.setScalar(sc); obj.add(inner);
    obj.updateMatrixWorld(true); var box = new THREE.Box3().setFromObject(obj), dim = box.getSize(new THREE.Vector3());      /* the gun's own extent: where a second hand can hold it, and how its weight is spread */
    function P(uv) { return new THREE.Vector3(0, (uv[1] - def.grip[1]) * s.y * sc, sgn * (uv[0] - def.grip[0]) * s.x * sc); }
    var gun = { def: def, obj: obj, box: box, muz: P(def.muz), fore: def.fore ? P(def.fore) : null, mag: P(def.mag), mid: P([0.5, 0.5]), thick: s.z * sc, top: (1 - def.grip[1]) * s.y * sc,
      state: 'rest', hand: null, sup: null, ammo: def.cap, magIn: true, kick: 0, kickY: 0, push: 0, cool: 0, trig: false, rel: false, pump: 0, vel: new THREE.Vector3(), flashT: 0, home: new THREE.Vector3(), homeQ: new THREE.Quaternion(),
      feel: pgFeelOf(def), com: box.getCenter(new THREE.Vector3()), pts: pgHull(obj), inv: new THREE.Vector3(12 / (dim.y * dim.y + dim.z * dim.z), 12 / (dim.x * dim.x + dim.z * dim.z), 12 / (dim.x * dim.x + dim.y * dim.y)),
      w: new THREE.Vector3(), wHeld: new THREE.Vector3(), qPrev: new THREE.Quaternion(), sleep: 0, hit: 0 };
    if (gun.fore) gun.foreInv = new THREE.Quaternion().setFromUnitVectors(PG_F, pgV1.copy(gun.fore).normalize()).invert();
    pgSplitMag(gun, obj);
    obj.quaternion.setFromAxisAngle(PG_Y, Math.PI / 2 + (opt ? opt.ry : 0)).multiply(PG_FLAT);                 /* on the table: barrel to the left, top away from you */
    pgV1.copy(gun.mid).applyQuaternion(obj.quaternion); obj.position.set(sx - pgV1.x, sy + gun.thick / 2 + 0.003, sz - pgV1.z); gun.home.copy(obj.position); gun.homeQ.copy(obj.quaternion);
    var fl = new THREE.Mesh(new THREE.PlaneGeometry(0.17 * PG.k, 0.17 * PG.k), new THREE.MeshBasicMaterial({ map: PG.flashTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
    fl.position.copy(gun.muz); fl.position.z -= 0.05 * PG.k; fl.visible = false; obj.add(fl); gun.flash = fl;
    gun.ammoL = pgLabel(96, 48); gun.ammoS = pgSprite(gun.ammoL, 0.075 * PG.k, 0.0375 * PG.k); gun.ammoS.position.set(0, gun.top + 0.035 * PG.k, 0.035 * PG.k); gun.ammoS.visible = false; obj.add(gun.ammoS); pgAmmo(gun);
    pgAddScope(gun);                                             /* (a gun comes with its iron sights and nothing else, his pick of Dec 9: red dots and scopes are attachments now, part_gear.js. The AWP, AUG and M249 keep the scopes they are made with) */
    if (opt) { if (opt.dead && opt.dead()) return; gun.fromCrate = true; gun.inCrate = opt.crate; opt.crate.things.push(gun); }      /* (a crate restocked before this one finished loading: dropped) */
    EX.world.add(obj); PG.guns.push(gun); if (!opt) { gun.spot = [sx, sy, sz]; pgBuildBin(gun); }
  }, function (e) { problem('gun ' + def.id, e); });
}
function pgProps() {                                        /* the things that move or change: dummies, steel targets, tracers, damage numbers, magazines */
  var i, cv = document.createElement('canvas'), g; cv.width = 64; cv.height = 64; g = cv.getContext('2d');
  var gr = g.createRadialGradient(32, 32, 2, 32, 32, 30); gr.addColorStop(0, 'rgba(255,250,220,1)'); gr.addColorStop(0.35, 'rgba(255,190,80,0.8)'); gr.addColorStop(1, 'rgba(255,120,20,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); PG.flashTex = new THREE.CanvasTexture(cv);
  if (!PG.noRange) {                                          /* the range's targets (a map has none) */
  /* a plywood cut-out with a head and a body: 0.9 m wide, 1.6 m tall. The head circle and the body block are what count as hits */
  cv = document.createElement('canvas'); cv.width = 90; cv.height = 160; g = cv.getContext('2d'); g.fillStyle = '#b98a52'; g.strokeStyle = '#5f3f1f'; g.lineWidth = 3;
  g.fillRect(34, 116, 22, 44); g.strokeRect(34, 116, 22, 44);
  g.beginPath(); g.moveTo(9, 118); g.lineTo(9, 62); g.quadraticCurveTo(9, 44, 30, 44); g.lineTo(60, 44); g.quadraticCurveTo(81, 44, 81, 62); g.lineTo(81, 118); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.arc(45, 24, 20, 0, 6.3); g.fill(); g.stroke();
  g.strokeStyle = '#f3ecdc'; g.lineWidth = 2; [[45, 82, 26], [45, 82, 13], [45, 24, 10]].forEach(function (r) { g.beginPath(); g.arc(r[0], r[1], r[2], 0, 6.3); g.stroke(); });
  var board = new THREE.CanvasTexture(cv); board.magFilter = THREE.NearestFilter; board.minFilter = THREE.LinearFilter; board.generateMipmaps = false;
  for (i = 0; i < 5; i++) {
    var grp = new THREE.Group(), m = new THREE.Mesh(new THREE.PlaneGeometry(0.9 * PG_DS, 1.6 * PG_DS), new THREE.MeshBasicMaterial({ map: board, alphaTest: 0.5, side: THREE.DoubleSide })), L = pgLabel(128, 48), sp = pgSprite(L, 0.4, 0.15);
    grp.position.set(-6 + i * 3, 0, PG_DUMZ); m.position.y = 0.8 * PG_DS; grp.add(m); sp.position.set(0, 1.6 * PG_DS + 0.14, 0); grp.add(sp); EX.world.add(grp);
    var d = { x: -6 + i * 3, grp: grp, hp: 100, cut: PG_CUT[i], L: L, down: 0 }; pgText(L, '100', '#ffffff', 36); PG.dummies.push(d);
  }
  cv = document.createElement('canvas'); cv.width = 64; cv.height = 64; g = cv.getContext('2d');
  [[31, '#e9e6dc'], [23, '#c2332b'], [15, '#e9e6dc'], [7, '#c2332b']].forEach(function (r) { g.fillStyle = r[1]; g.beginPath(); g.arc(32, 32, r[0], 0, 6.3); g.fill(); });
  var rings = new THREE.CanvasTexture(cv); rings.magFilter = THREE.NearestFilter;
  PG_STEEL.forEach(function (c) { var m = new THREE.Mesh(new THREE.CircleGeometry(c[3], 24), new THREE.MeshBasicMaterial({ map: rings, side: THREE.DoubleSide })); m.position.set(c[0], c[1], c[2]); EX.world.add(m); PG.steel.push({ x: c[0], y: c[1], z: c[2], r: c[3], m: m, flash: 0 }); });
  }
  for (i = 0; i < 16; i++) { var geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3)); var ln = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0xffe9a8, transparent: true })); ln.frustumCulled = false; ln.visible = false; EX.world.add(ln); PG.tracers.push({ ln: ln, t: 0 }); }
  for (i = 0; i < 10; i++) { var PL = pgLabel(128, 64), ps = pgSprite(PL, 0.5, 0.25); ps.visible = false; ps.material.depthTest = false; ps.renderOrder = 15; EX.world.add(ps); PG.pops.push({ s: ps, L: PL, t: 0 }); }
}
/* ---- sound: real recorded shots, plus small made-up clicks and the ring of steel ---- */
function pgSndInit() { if (PG.sndReady || typeof SND === 'undefined' || !SND) return; PG.sndReady = true; Object.keys(PLATE_SND).forEach(function (k) { try { SND.ctx.decodeAudioData(b64buf(PLATE_SND[k]), function (buf) { PG.snd[k] = buf; }, function () {}); } catch (e) {} }); }
function pgPlay(k, rate, vol) { if (typeof SND === 'undefined' || !SND || !PG.snd[k]) return; try { var s = SND.ctx.createBufferSource(), g = SND.ctx.createGain(); s.buffer = PG.snd[k]; s.playbackRate.value = rate || 1; g.gain.value = vol || 1; s.connect(g); g.connect(SND.ctx.destination); s.start(); } catch (e) {} }
function pgBeep(f, len, vol, type, f2) {
  if (typeof SND === 'undefined' || !SND) return;
  try { var c = SND.ctx, o = c.createOscillator(), g = c.createGain(), t = c.currentTime; o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + len); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + len + 0.02); } catch (e) {}
}
function pgHint(key, l1, l2) { if (PG.hint[key] || typeof toast !== 'function') return; PG.hint[key] = 1; toast(l1, 6, l2); }
/* ---- where things are ---- */
/* Where things go on you, from your eyes (metres as you feel them: forward, down, right): the sling across your chest for a long gun, a holster on your
   right side for a pistol, and the magazine pouch high on the left of your chest. A gun only goes in when you let go of it on its outline. */
var PG_SLOT = { chest: { f: 0.13, d: 0.25, r: 0 }, hip: { f: 0.06, d: 0.26, r: 0.16 }, pouch: { f: 0.1, d: 0.17, r: -0.1 } }, PG_STOW = { chest: 0.16, hip: 0.13 };
var PG_SLOTS = [-0.09, -0.03, 0.03, 0.09].map(function (r) { return { f: 0.1, d: 0.3, r: r }; });      /* the four magazine pouches when there is no ape body to hang them on: low in front of you, out of sight until you look down, and still clear of the ground */
function pgAnchors() {                                      /* your chest, your right side and your pouch, in the world */
  toWorld(XRG.headLocal, pgV1); pgV2.set(0, 0, -1).applyQuaternion(XRG.headQ).applyAxisAngle(PG_Y, XRG.yaw); pgV2.y = 0; if (pgV2.lengthSq() < 1e-4) pgV2.set(0, 0, -1); pgV2.normalize();
  var A = PG.anchors, k = PG.k; A.yaw = Math.atan2(-pgV2.x, -pgV2.z); if (!A.pouch) A.pouch = new THREE.Vector3(); if (!A.slots) A.slots = PG_SLOTS.map(function () { return new THREE.Vector3(); });
  function put(out, S) { out.set(pgV1.x + pgV2.x * S.f * k - pgV2.z * S.r * k, pgV1.y - S.d * k, pgV1.z + pgV2.z * S.f * k + pgV2.x * S.r * k); }
  put(A.chest, PG_SLOT.chest); put(A.hip, PG_SLOT.hip); put(A.pouch, PG_SLOT.pouch); PG_SLOTS.forEach(function (S, i) { put(A.slots[i], S); }); pgRigSlots(A);      /* with your ape's body showing, the slots sit on its chest */
}
function pgStowPose(g, slot, outP, outQ) {                  /* how a gun hangs in a slot */
  var A = PG.anchors;
  if (slot === 'hip') { outQ.setFromAxisAngle(PG_Y, A.yaw).multiply(PG_DOWN); outP.copy(A.hip); }
  else { outQ.setFromAxisAngle(PG_Y, A.yaw).multiply(PG_SLING); outP.copy(g.mid).applyQuaternion(outQ); outP.subVectors(A.chest, outP); }
}
function pgSlotOf(g) { return g.def.kind === 'pistol' ? 'hip' : 'chest'; }
function pgSlotDist(g, h, slot) { return slot === 'hip' ? h.cur.distanceTo(PG.anchors.hip) : pgPoint(g, g.mid, pgV5).distanceTo(PG.anchors.chest); }
PG.ghostDim = new THREE.MeshBasicMaterial({ color: 0xd8ecff, transparent: true, opacity: 0.2, depthWrite: false });
PG.ghostHot = new THREE.MeshBasicMaterial({ color: 0x8dffad, transparent: true, opacity: 0.55, depthWrite: false });
PG.ghostOn = {};
var ghP = new THREE.Vector3(), ghQ = new THREE.Quaternion();
function pgGhostOf(src, key) {                               /* a see-through copy of a gun or a magazine */
  if (src[key]) return src[key];
  var grp = new THREE.Group(), body = key === 'magGhost' ? src.magTpl.clone(true) : src.obj.children[0].clone(true);
  body.traverse(function (m) { m.visible = true; if (m.isMesh) { m.material = PG.ghostDim; m.renderOrder = 4; } });
  grp.add(body); grp.visible = false; EX.world.add(grp); src[key] = grp; return grp;
}
function pgShow(slot, gh) { var was = PG.ghostOn[slot]; if (was && was !== gh) was.visible = false; PG.ghostOn[slot] = gh; if (gh) gh.visible = true; }
function pgGhostScale(g) { return Math.min(0.4, 0.3 * PG.k / Math.max(0.05, g.box.max.z - g.box.min.z)); }      /* outlines are a small copy: at most 30 cm long */
function pgGhostPose(g, slot, sc, outP, outQ) {             /* the small copy sits where the gun's middle (or a pistol's grip) will go */
  var A = PG.anchors;
  if (slot === 'hip') { outQ.setFromAxisAngle(PG_Y, A.yaw).multiply(PG_DOWN); outP.copy(A.hip); }
  else { outQ.setFromAxisAngle(PG_Y, A.yaw).multiply(PG_SLING); outP.copy(g.mid).multiplyScalar(sc).applyQuaternion(outQ); outP.subVectors(A.chest, outP); }
}
function pgNeeds(g) { return !!g.magTpl && (g.magKind === 'shell' ? g.ammo < g.def.cap : (!g.magIn || g.ammo < g.def.cap)); }
function pgPouch() {                                         /* the magazine pouch, high on the left of your chest */
  if (PG.pouchObj) return PG.pouchObj;
  var k = PG.k, grp = new THREE.Group(), cloth = new THREE.MeshLambertMaterial({ color: 0x4f5a36 }), dark = new THREE.MeshLambertMaterial({ color: 0x2a2d30 });
  grp.add(new THREE.Mesh(new THREE.BoxGeometry(0.056 * k, 0.07 * k, 0.03 * k), cloth));
  var flap = new THREE.Mesh(new THREE.BoxGeometry(0.06 * k, 0.016 * k, 0.034 * k), cloth); flap.position.set(0, 0.03 * k, 0.001 * k); grp.add(flap);
  var top = new THREE.Mesh(new THREE.BoxGeometry(0.026 * k, 0.014 * k, 0.017 * k), dark); top.position.set(0, 0.044 * k, -0.003 * k); grp.add(top);
  grp.userData.cloth = cloth; EX.world.add(grp); PG.pouchObj = grp; return grp;
}
function pgGhosts() {                                        /* small outlines: bring a gun down toward your body and its spot shows (green once letting go will put it there); look down to see the empty spots */
  if (typeof XRG === 'undefined') return;
  var H = XRG.hands, A = PG.anchors, k = PG.k, i, want = { chest: null, hip: null }, hot = { chest: false, hip: false }, pouchHot = false;
  toWorld(XRG.headLocal, pgV4); var eyeY = pgV4.y;
  pgV3.set(0, 0, -1).applyQuaternion(XRG.headQ); var down = pgV3.y < -0.5;
  for (i = 0; i < 2; i++) {
    var g = H[i].pgGun; if (!g || g.state !== 'held') continue;
    var slot = pgSlotOf(g), full = slot === 'hip' ? PG.hip : PG.chest, d = pgSlotDist(g, H[i], slot), y = slot === 'hip' ? H[i].cur.y : pgPoint(g, g.mid, pgV5).y;
    if (!full && (down || (d < 0.3 * k && y < eyeY - 0.12 * k))) { want[slot] = g; hot[slot] = d < PG_STOW[slot] * k; }
  }
  if (down) { if (!want.chest && !PG.chest) want.chest = PG.guns.find(function (q) { return q.def.id === 'ak47'; }) || null; if (!want.hip && !PG.hip) want.hip = PG.guns.find(function (q) { return q.def.id === 'g17'; }) || null; }
  ['chest', 'hip'].forEach(function (slot) {
    var g = want[slot]; if (!g) { pgShow(slot, null); return; }
    var gh = pgGhostOf(g, 'ghost'), sc = pgGhostScale(g); pgGhostPose(g, slot, sc, ghP, ghQ); gh.position.copy(ghP); gh.quaternion.copy(ghQ); gh.scale.setScalar(sc);
    var mat = hot[slot] ? PG.ghostHot : PG.ghostDim; gh.traverse(function (m) { if (m.isMesh) m.material = mat; }); pgShow(slot, gh);
  });
  pgSlotsDraw(down);
}
function pgAim(h, out) { out.setFromAxisAngle(PG_Y, XRG.yaw); if (h.rayOk) out.multiply(h.rayQ); else out.multiply(h.q).multiply(PG_TILT); return out; }      /* which way that hand points */
function pgPoint(g, p, out) { return out.copy(p).applyQuaternion(g.obj.quaternion).add(g.obj.position); }
function pgFloor(x, z, y) { var t, i; for (i = 0; i < PLATE_TABLES.length; i++) { t = PLATE_TABLES[i]; if (Math.abs(x - t.x) < 1.32 && Math.abs(z) < 0.64 && y > PG.top - 0.2) return PG.top; } return 0; }
/* ---- picking up, carrying, letting go ---- */
function pgTake(h, g) { g.inCrate = null; if (g.ghost) g.ghost.visible = false; g.state = 'held'; g.hand = h; g.sup = null; h.pgGun = g; g.trig = true; g.rel = true; g.kick = g.kickY = g.push = 0; g.qPrev.copy(g.obj.quaternion); g.wHeld.set(0, 0, 0); PG.hint.start = 1; buzz(h, 0.5); pgBeep(240, 0.04, 0.2, 'triangle'); pgHint('take', 'Trigger fires', 'Let go of grip to drop it. To carry it, let go on its outline: chest for long guns, right side for pistols.'); }
/* ---- magazines: each gun's own, carrying whatever rounds they still hold; one in a hand at a time; spares from the pouch on your chest (it never runs out on the plate) or the bin beside each gun; at most six lying about ---- */
PG.mags = []; PG.pouchN = 4; PG.pouchS = 12; PG.infinite = true; PG.said = {}; PG.reloads = 0;      /* on the plate the pouch never runs out */
function pgSay(key, l1, l2) { var t = typeof XRG !== 'undefined' ? XRG.time : 0; if (PG.said[key] && t - PG.said[key] < 4) return; PG.said[key] = t; toast(l1, 2.5, l2); }
function pgKillMag(m) { m.on = false; if (m.obj.parent) m.obj.parent.remove(m.obj); var i = PG.mags.indexOf(m); if (i >= 0) PG.mags.splice(i, 1); }
function pgMakeMag(g, rounds) {
  var t = g.magTpl, o = t.clone(true); EX.world.add(o);
  var m = { obj: o, kind: g.def.id, hand: null, gun: g, armed: false, rounds: rounds === undefined ? g.def.cap : rounds, vel: new THREE.Vector3(), w: new THREE.Vector3(), life: 25, rest: false, sleep: 0, hit: 0, com: new THREE.Vector3(), pts: t.userData.pts, inv: t.userData.inv, on: true };
  o.traverse(function (c) { if (c.name === 'round') c.visible = m.rounds > 0; });
  PG.mags.push(m); pgTidyMags(); return m;
}
function pgTidyMags() { var loose = PG.mags.filter(function (q) { return !q.hand && !q.inCrate && q.slot == null; }); while (loose.length > 6) pgKillMag(loose.shift()); }
function pgHandMag(h, g, rounds) { var m = pgMakeMag(g, rounds); m.hand = h; h.pgMag = m; m.obj.position.copy(h.cur); buzz(h, 0.4); pgBeep(420, 0.03, 0.18, 'triangle'); return m; }
function pgNewMag(h, g) {                                    /* from the pouch on your chest */
  var shell = g.magKind === 'shell';
  if (!PG.infinite && (shell ? PG.pouchS : PG.pouchN) <= 0) { pgSay('pouch', shell ? 'Out of shells' : 'Pouch empty', 'Refill it at the bin next to the gun.'); buzz(h, 0.15); return; }
  if (!PG.infinite) { if (shell) PG.pouchS--; else PG.pouchN--; } pgHandMag(h, g);
}
function pgPullMag(h, g) {                                    /* an empty gun: your free hand pulls its magazine straight out */
  g.magIn = false; var r = g.capK > 1 ? Math.floor(g.ammo / g.capK) : g.ammo; g.ammo = 0; g.magMeshes.forEach(function (q) { q.visible = false; }); pgHandMag(h, g, r); pgBeep(520, 0.03, 0.2, 'square'); buzz(g.hand, 0.3);
}
function pgGrab(h, o) {
  var k = PG.k, A = PG.anchors, g = o.pgGun, best = null, bd = 1e9, i;
  if (window.__xrtest) window.__pgGrabAt = { side: h.side, cur: h.cur.toArray(), bin: PG.bins.map(function (b) { return b.box.containsPoint(h.cur); }).indexOf(true) };
  for (i = 0; i < PG.bins.length; i++) if (PG.bins[i].box.containsPoint(h.cur)) { pgHandMag(h, PG.bins[i].gun); return; }      /* the bin beside a gun: one of its magazines */
  if (g && g.magIn && g.ammo <= 0 && (g.magKind === 'cut' || g.magKind === 'pistol') && h.cur.distanceTo(pgPoint(g, g.magOff, pgV1)) < 0.09 * k) { pgPullMag(h, g); return; }
  if (crLidGrab(h)) return;                                                                                   /* the front edge of a crate's lid */
  var dP = 9, si = -1; PG.slots.forEach(function (S, j) { if (!S.m && !S.shells) return; var d = h.cur.distanceTo(A.slots[j]) / 0.06; if (d < dP) { dP = d; si = j; } });      /* a magazine slot, or a carried gun: whichever the hand is nearest */
  var dC = PG.chest ? pgPoint(PG.chest, PG.chest.mid, pgV1).distanceTo(h.cur) / 0.22 : 9, dH = PG.hip ? h.cur.distanceTo(PG.hip.obj.position) / 0.17 : 9, m = Math.min(dP, dC, dH);
  if (m < k) { if (m === dP) pgSlotTake(h, si); else if (m === dC) { g = PG.chest; PG.chest = null; pgTake(h, g); } else { g = PG.hip; PG.hip = null; pgTake(h, g); } return; }
  if (g && !g.sup && pgSupport(h, g)) return;                                                                /* a second hand on the gun, wherever it takes hold */
  var lm = null, ld = 0.12 * k; PG.mags.forEach(function (q) { if (q.hand || !q.on || q.slot != null || (q.inCrate && !crOpen(q.inCrate))) return; var d = q.obj.position.distanceTo(h.cur); if (d < ld) { ld = d; lm = q; } });
  if (lm) { lm.hand = h; lm.armed = false; lm.rest = false; lm.sleep = 0; lm.life = 25; lm.inCrate = null; h.pgMag = lm; buzz(h, 0.3); return; }
  if (crItemGrab(h)) return;                                                                                  /* a medkit or an idol */                                    /* a magazine lying about, with whatever it still holds */
  PG.guns.forEach(function (c) { if ((c.state !== 'rest' && c.state !== 'free') || (c.inCrate && !crOpen(c.inCrate))) return; var d = Math.min(h.cur.distanceTo(c.obj.position), h.cur.distanceTo(pgPoint(c, c.mid, pgV1))); if (d < bd) { bd = d; best = c; } });
  if (best && bd < 0.34 * k) pgTake(h, best);
}
/* Only the trigger hand snaps (round the grip). The other hand holds on wherever it touches the gun: that spot is kept in the gun's own frame, */
/* and if it is far enough along the barrel, the gun turns so that spot stays toward your real hand (two-handed aim).                         */
function pgSupport(h, g) {
  var k = PG.k, L = pgV1.copy(h.cur).sub(g.obj.position).applyQuaternion(pgQ1.copy(g.obj.quaternion).invert());
  if (!g.box || g.box.distanceToPoint(L) > 0.09 * k) return false;
  g.box.clampPoint(L, L); L.x *= 0.5;                                                                           /* on the gun, a little in from its sides */
  g.supL = (g.supL || new THREE.Vector3()).copy(L);
  g.supQ = (g.supQ || new THREE.Quaternion()).copy(g.obj.quaternion).invert().multiply(pgQ2.setFromAxisAngle(PG_Y, XRG.yaw).multiply(h.q));      /* the hand keeps the turn it took hold with */
  g.supSteer = L.z < -0.12 * k;
  if (g.supSteer) g.supInv = (g.supInv || new THREE.Quaternion()).setFromUnitVectors(PG_F, pgV2.copy(L).normalize()).invert();
  g.sup = h; h.pgSup = g; buzz(h, 0.3); return true;
}
function pgLetGo(h) {
  var g = h.pgGun, k = PG.k, A = PG.anchors;
  if (h.pgSup) { h.pgSup.sup = null; h.pgSup = null; }
  if (h.pgLid) crLidLetGo(h);
  if (h.pgItem) crItemLetGo(h);
  if (h.pgMag && pgSlotStore(h, h.pgMag)) return;
  if (h.pgMag) { var hm = h.pgMag; hm.hand = null; hm.vel.copy(h.pgVel); hm.w.set((Math.random() - 0.5) * 3, (Math.random() - 0.5) * 2, (Math.random() - 0.5) * 3); hm.life = 25; hm.rest = false; hm.sleep = 0; h.pgMag = null; pgTidyMags(); }
  if (!g) return;
  h.pgGun = null; g.hand = null; if (g.sup) { g.sup.pgSup = null; g.sup = null; } g.trig = false; g.ammoS.visible = false; g.kick = 0;
  var slot = pgSlotOf(g);
  if (!(slot === 'hip' ? PG.hip : PG.chest) && pgSlotDist(g, h, slot) < PG_STOW[slot] * k) { g.state = 'stow'; if (slot === 'hip') PG.hip = g; else PG.chest = g; buzz(h, 0.5, 40); pgBeep(200, 0.05, 0.2, 'triangle'); return; }      /* let go on the outline: it goes in */
  g.state = 'free'; g.vel.copy(h.pgVel); g.sleep = 0;                                                         /* it leaves your hand with your hand's speed and spin, plus a little wobble, and tumbles from there */
  g.w.copy(g.wHeld); if (g.w.length() > 14) g.w.setLength(14); g.w.x += (Math.random() - 0.5) * 1.6; g.w.y += (Math.random() - 0.5) * 1.0; g.w.z += (Math.random() - 0.5) * 1.6;
}
/* ---- shooting ---- */
function pgPop(p, text, col) { var i, q = PG.pops[0]; for (i = 0; i < PG.pops.length; i++) if (PG.pops[i].t <= 0) { q = PG.pops[i]; break; } pgText(q.L, text, col, 44); q.s.position.copy(p); q.s.visible = true; q.s.material.opacity = 1; q.t = 0.9; }
function pgTrace(o, e) {                                     /* a tracer from o to e, gone in a moment */
  var tr = PG.tracers[0], i; for (i = 0; i < PG.tracers.length; i++) if (PG.tracers[i].t <= 0) { tr = PG.tracers[i]; break; }
  var a = tr.ln.geometry.attributes.position; a.setXYZ(0, o.x, o.y, o.z); a.setXYZ(1, e.x, e.y, e.z); a.needsUpdate = true; tr.ln.visible = true; tr.ln.material.opacity = 0.9; tr.t = 0.07;
}
function pgHit(o, d, def, trace) {                          /* one bullet or pellet: what does it hit first? */
  var best = 140, kind = null, what = null, head = false, t, i, x, y;
  if (d.y < -1e-4) { t = -o.y / d.y; if (t > 0 && t < best) { best = t; kind = 'ground'; } }
  if (d.z < -1e-4) {
    for (i = 0; i < PG.dummies.length; i++) {
      var dm = PG.dummies[i]; if (dm.down > 0) continue; t = (PG_DUMZ - o.z) / d.z; if (t <= 0 || t >= best) continue; x = o.x + d.x * t - dm.x; y = o.y + d.y * t;
      var S = PG_DS, hd = x * x + (y - 1.36 * S) * (y - 1.36 * S) < 0.04 * S * S, bd = y > 0.42 * S && y < 1.16 * S && Math.abs(x) < 0.36 * S; if (hd || bd) { best = t; kind = 'dummy'; what = dm; head = hd; }
    }
    for (i = 0; i < PG.steel.length; i++) { var st = PG.steel[i]; t = (st.z - o.z) / d.z; if (t <= 0 || t >= best) continue; x = o.x + d.x * t - st.x; y = o.y + d.y * t - st.y; if (x * x + y * y < st.r * st.r) { best = t; kind = 'steel'; what = st; } }
  }
  pgV4.copy(o).addScaledVector(d, best);
  if (trace) pgTrace(o, pgV4);
  if (kind === 'steel') { what.flash = 0.12; what.m.material.color.setRGB(2, 2, 2); pgBeep(1900 + what.r * 900, 0.5, 0.22, 'sine', 1750 + what.r * 900); }
  if (kind === 'dummy') {
    var dmg = def.dmg * (head ? PG_HEAD : 1) * (1 - what.cut); what.hp = Math.max(0, what.hp - dmg); pgText(what.L, String(Math.ceil(what.hp)), what.hp > 35 ? '#ffffff' : '#ff6a4d', 36);
    pgV4.z += 0.05; pgPop(pgV4, '-' + (Math.round(dmg * 10) / 10), head ? '#ffd23f' : '#ffffff'); pgBeep(head ? 620 : 300, 0.05, 0.16, 'square');
    if (what.hp <= 0) { what.down = 2.4; pgBeep(180, 0.25, 0.25, 'sawtooth', 70); }
  }
}
function pgShoot(g) {
  var d = g.def, F = g.feel, k = PG.k, two = !!g.sup, scoped = !!(g.scope && g.scope.live), i;
  var sp = d.spread * 0.01745 * (two ? 0.6 : (g.fore ? 1.5 : 1)) * (scoped ? 0.3 : 1);      /* a long gun in one hand is less steady; a second hand tightens it; looking through a scope tightens it more */
  g.ammo--; g.cool = 1 / d.rps; pgAmmo(g); pgPoint(g, g.muz, pgV1);
  for (i = 0; i < d.pellets; i++) { pgV2.set((Math.random() + Math.random() - 1) * sp, (Math.random() + Math.random() - 1) * sp, -1).normalize().applyQuaternion(g.obj.quaternion); pgHit(pgV1, pgV2, d, i === 0); }
  /* the kick, each gun its own: heavy ones throw your hand up and back and take a moment to settle; light ones just buzz */
  g.kick = Math.min(0.6, g.kick + F.kick * (two ? 0.45 : 1) * (0.85 + Math.random() * 0.3));
  g.kickY += (Math.random() * 2 - 1) * F.yaw * (two ? 0.5 : 1);
  g.push = Math.min(0.12 * k, g.push + F.push * k * (two ? 0.6 : 1));
  g.flash.visible = true; g.flash.rotation.z = Math.random() * 6.28; g.flash.scale.setScalar(F.flash * (0.85 + Math.random() * 0.3)); g.flashT = F.ft;
  pgPlay(d.snd, d.pitch * (0.97 + Math.random() * 0.06), 0.9 * F.vol); if (F.thump) pgThump(F.thump); if (F.echo) pgEcho(d.snd, d.pitch, F.echo);
  buzz(g.hand, F.hapA, F.hapMs); if (g.sup) buzz(g.sup, F.hapA * 0.6, F.hapMs * 0.8);
  if (d.mode === 'pump' || d.mode === 'bolt') g.pump = d.mode === 'pump' ? 0.3 : 0.5;
}
function pgThump(a) {                                        /* weight under a heavy shot: a short low boom */
  if (typeof SND === 'undefined' || !SND) return;
  try {
    var c = SND.ctx, t = c.currentTime, o = c.createOscillator(), gn = c.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(38, t + 0.2);
    gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(0.7 * a, t + 0.008); gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
    o.connect(gn); gn.connect(c.destination); o.start(t); o.stop(t + 0.3);
  } catch (e) {}
}
function pgEcho(key, rate, a) {                              /* the shot coming back off the range: later, quieter, duller */
  if (typeof SND === 'undefined' || !SND || !PG.snd[key]) return;
  try {
    var c = SND.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), gn = c.createGain();
    s.buffer = PG.snd[key]; s.playbackRate.value = rate * 0.9; f.type = 'lowpass'; f.frequency.value = 1300; gn.gain.value = 0.32 * a;
    s.connect(f); f.connect(gn); gn.connect(c.destination); s.start(c.currentTime + 0.11);
  } catch (e) {}
}
function pgEject(g) {                                         /* the magazine falls out of the gun, keeping whatever it still holds */
  var r = g.capK > 1 ? Math.floor(g.ammo / g.capK) : g.ammo; g.magIn = false; g.ammo = 0; g.magMeshes.forEach(function (q) { q.visible = false; }); pgBeep(520, 0.03, 0.2, 'square'); if (g.hand) buzz(g.hand, 0.3);      /* (capK: a bigger-magazine attachment on this gun makes every magazine go half as far again; the magazine itself keeps the plain count) */
  if (g.magKind === 'loader') { pgBeep(900, 0.02, 0.15, 'triangle', 600); return; }                         /* a revolver just tips out its empties */
  var m = pgMakeMag(g, r); g.obj.updateMatrixWorld(true);
  m.obj.position.copy(g.magOff).applyMatrix4(g.obj.matrixWorld); m.obj.quaternion.copy(g.obj.quaternion);
  m.vel.set(0, -0.6 * PG.k, 0); if (g.hand && g.hand.pgVel) m.vel.add(g.hand.pgVel);
  m.w.set((Math.random() - 0.5) * 5, (Math.random() - 0.5) * 2, (Math.random() - 0.5) * 3);
}
function pgDropMag(g) {
  if (g.magKind === 'shell' || !g.magTpl || !g.magIn) return;                                                /* shotguns load shells one by one; nothing drops out */
  pgEject(g);
  if (g.magKind === 'loader') pgHint('mag', 'Cylinder empty', 'Grab a speedloader from your chest (or the bin beside the gun) and push it into the cylinder.');
  else pgHint('mag', 'Magazine out', 'Grab one from your chest (or the bin beside the gun), then push it into the gun.');
}
/* ---- things that fall: a small rigid body each (gravity, spin, bounce, friction) against the plate and the table tops ---- */
/* B needs obj (its Object3D), com (centre of mass in obj's frame), pts (the points it can touch down on, in obj's frame), inv (1 / its turning inertia
   about its own axes, mass 1), vel and w (speed and spin, in the world). It lands, bounces a little, tips over, rolls and comes to rest however it falls. */
var rbQ = new THREE.Quaternion(), rbQ2 = new THREE.Quaternion(), rbC = new THREE.Vector3(), rbR = new THREE.Vector3(), rbP = new THREE.Vector3(), rbV = new THREE.Vector3(), rbT = new THREE.Vector3(),
    rbA = new THREE.Vector3(), rbB = new THREE.Vector3(), rbD = new THREE.Vector3(), rbN = new THREE.Vector3(0, 1, 0), rbHits = [];
(function () { for (var i = 0; i < 64; i++) rbHits.push({ r: new THREE.Vector3(), pen: 0 }); })();
function rbInvI(B, q, v, out) { rbQ2.copy(q).invert(); out.copy(v).applyQuaternion(rbQ2); out.x *= B.inv.x; out.y *= B.inv.y; out.z *= B.inv.z; return out.applyQuaternion(q); }
function rbStep(B, dt) {
  var k = PG.k, G = 9.8 * k, n = 3, h = dt / n, touching = false, q = B.obj.quaternion, s, i, it;
  B.hit = 0;
  for (s = 0; s < n; s++) {
    rbC.copy(B.com).applyQuaternion(q).add(B.obj.position);                                                  /* the centre of mass, in the world */
    B.vel.y -= G * h; rbC.addScaledVector(B.vel, h);
    var wl = B.w.length(); if (wl > 1e-6) { rbQ.setFromAxisAngle(rbA.copy(B.w).multiplyScalar(1 / wl), wl * h); q.premultiply(rbQ).normalize(); }
    var nh = 0, maxPen = 0;
    for (i = 0; i < B.pts.length && nh < rbHits.length; i++) {
      rbR.copy(B.pts[i]).sub(B.com).applyQuaternion(q); rbP.copy(rbC).add(rbR);
      var pen = pgFloor(rbP.x, rbP.z, rbP.y) - rbP.y;
      if (pen > 0) { rbHits[nh].r.copy(rbR); rbHits[nh].pen = pen; nh++; if (pen > maxPen) maxPen = pen; }
    }
    if (nh) {
      touching = true;
      for (it = 0; it < 3; it++) for (i = 0; i < nh; i++) {
        var r = rbHits[i].r;
        rbV.crossVectors(B.w, r).add(B.vel); var vn = rbV.y, jn = 0;
        if (vn < 0) {
          if (-vn > B.hit) B.hit = -vn;
          rbA.crossVectors(r, rbN); rbInvI(B, q, rbA, rbB); rbD.crossVectors(rbB, r); var kn = 1 + rbD.y;
          jn = -(1 + (vn < -1.2 * k ? 0.28 : 0)) * vn / kn;                                                    /* a hard landing bounces a little; a soft one doesn't */
          B.vel.y += jn; rbA.crossVectors(r, rbN).multiplyScalar(jn); B.w.add(rbInvI(B, q, rbA, rbB));
        }
        rbV.crossVectors(B.w, r).add(B.vel); rbV.y = 0; var vt = rbV.length();                              /* friction: the touching point stops sliding, as far as its grip allows */
        if (vt > 1e-5) {
          rbT.copy(rbV).multiplyScalar(-1 / vt); rbA.crossVectors(r, rbT); rbInvI(B, q, rbA, rbB); rbD.crossVectors(rbB, r);
          var kt = 1 + rbD.dot(rbT), jt = Math.min(vt / kt, 0.55 * Math.max(jn, G * h / nh));
          B.vel.addScaledVector(rbT, jt); rbA.crossVectors(r, rbT).multiplyScalar(jt); B.w.add(rbInvI(B, q, rbA, rbB));
        }
      }
      rbC.y += maxPen;                                                                                         /* never left inside the floor */
      B.w.multiplyScalar(Math.exp(-2.5 * h)); B.vel.x *= Math.exp(-1.2 * h); B.vel.z *= Math.exp(-1.2 * h);   /* rolling and scraping slow it down */
    } else B.w.multiplyScalar(Math.exp(-0.15 * h));
    B.obj.position.copy(rbC).sub(rbA.copy(B.com).applyQuaternion(q));
  }
  return touching;
}
var pgE = new THREE.Euler(0, 0, 0, 'XYZ');
function pgSpin(g, dt) {                                     /* how fast the gun is turning in your hand: it keeps that spin if you let go mid-swing */
  rbQ.copy(g.obj.quaternion).multiply(rbQ2.copy(g.qPrev).invert());
  var w = Math.min(1, Math.abs(rbQ.w)), ang = 2 * Math.acos(w), sn = Math.sqrt(Math.max(1e-12, 1 - rbQ.w * rbQ.w)), sg = rbQ.w < 0 ? -1 : 1;
  if (dt > 0 && ang > 1e-5) rbA.set(rbQ.x, rbQ.y, rbQ.z).multiplyScalar(sg / sn * ang / dt); else rbA.set(0, 0, 0);
  g.wHeld.lerp(rbA, 0.5); g.qPrev.copy(g.obj.quaternion);
}
function pgGun(g, dt) {
  var k = PG.k, A = PG.anchors, h = g.hand, F = g.feel, dk = Math.exp(-dt * F.rec);
  g.cool -= dt; g.kick *= dk; g.kickY *= dk; g.push *= Math.exp(-dt * F.rec * 1.5);
  if (g.flashT > 0) { g.flashT -= dt; if (g.flashT <= 0) g.flash.visible = false; }
  if (g.pump > 0) { g.pump -= dt; if (g.pump <= 0) { pgBeep(300, 0.05, 0.22, 'square', 160); if (h) buzz(h, 0.35); } }
  if (g.state === 'held') {
    pgAim(h, pgQ1);
    if (g.sup) {
      var s = g.sup;
      if (!s.tracked || s.cur.distanceTo(h.cur) > g.supL.length() + 0.4 * k) { s.pgSup = null; g.sup = null; }      /* the second hand wandered off */
      else if (g.supSteer) {
        pgV2.subVectors(s.cur, h.cur);
        if (pgV2.lengthSq() > 1e-5) {                                                                           /* the gun lies along the line from one hand to the other; the first hand sets which way is up */
          pgV2.normalize(); pgV4.copy(pgV2).negate(); pgV3.set(0, 1, 0).applyQuaternion(pgQ1); pgV5.crossVectors(pgV3, pgV4);
          if (pgV5.lengthSq() > 1e-6) { pgV5.normalize(); pgV3.crossVectors(pgV4, pgV5); pgM.makeBasis(pgV5, pgV3, pgV4); pgQ1.setFromRotationMatrix(pgM).multiply(g.supInv); }
        }
      }
    }
    pgQ2.setFromEuler(pgE.set(g.kick, g.kickY, 0)); g.obj.quaternion.copy(pgQ1).multiply(pgQ2);
    g.obj.position.copy(h.cur).addScaledVector(pgV4.set(0, 0, 1).applyQuaternion(g.obj.quaternion), g.push);      /* the kick shoves the gun back into your hand */
    pgSpin(g, dt);
    var trig = button(h, 0) > 0.5, rel = button(h, 4) > 0.5;
    if (trig && g.cool <= 0 && (g.def.mode === 'auto' || !g.trig)) {
      if (g.magIn && g.ammo > 0) pgShoot(g);
      else if (!g.trig) { pgBeep(900, 0.03, 0.2, 'square'); buzz(h, 0.2); if (PG.reloads < 3) pgSay('empty', 'Empty', g.magKind === 'shell' ? 'Push shells in one at a time. Keep spares on your chest.' : 'Grab a magazine from your chest and push it in. A or X drops the old one.'); }
    }
    g.trig = trig; if (rel && !g.rel && g.magIn) pgDropMag(g); g.rel = rel;
  } else if (g.state === 'stow') {
    pgStowPose(g, g === PG.hip ? 'hip' : 'chest', g.obj.position, g.obj.quaternion);
  } else if (g.state === 'free') {                                                                               /* falling: it tumbles, lands, bounces, rolls and rests however it ends up */
    var touch = rbStep(g, dt);
    if (g.hit > 0.9 * k && (typeof XRG === 'undefined' || XRG.time - (g.hitAt || 0) > 0.12)) { g.hitAt = typeof XRG !== 'undefined' ? XRG.time : 0; pgBeep(120 + Math.random() * 50, 0.06, Math.min(0.32, 0.08 + g.hit * 0.04 / k), 'triangle', 70); }
    if (touch && g.vel.length() < 0.06 * k && g.w.length() < 0.7) { g.sleep += dt; if (g.sleep > 0.3) { g.state = 'rest'; g.vel.set(0, 0, 0); g.w.set(0, 0, 0); } } else g.sleep = 0;
    if (typeof CR !== 'undefined' && CR.lost ? CR.lost(g.obj.position) : (Math.abs(g.obj.position.x) > 24 || g.obj.position.z > 12 || g.obj.position.z < -60 || g.obj.position.y < -2)) { if (g.fromCrate) { crKill(g); return; } g.obj.position.copy(g.home); g.obj.quaternion.copy(g.homeQ); g.vel.set(0, 0, 0); g.w.set(0, 0, 0); g.state = 'rest'; }      /* thrown off the plate: back on its table */
  }
}
function pgMags(dt) {
  PG.mags.slice().forEach(function (m) {
    if (!m.on || m.slot != null) return;
    if (m.hand) {
      var h = m.hand; m.obj.position.copy(h.cur); pgAim(h, m.obj.quaternion);
      var other = XRG.hands[XRG.hands[0] === h ? 1 : 0], og = other.pgGun, g = og && og.state === 'held' && og.well && og.def.id === m.kind ? og : null;      /* any gun of its kind, in your other hand */
      var dw = g ? h.cur.distanceTo(pgPoint(g, g.well, pgV1)) : 9; if (dw > 0.2 * PG.k) m.armed = true;
      if (m.armed && g && (g.magKind !== 'shell' || g.ammo < g.def.cap) && dw < 0.12 * PG.k) {      /* pushed home */
        if (g.magKind === 'shell') g.ammo++; else { if (g.magIn) pgEject(g); g.magIn = true; g.ammo = g.capK > 1 ? Math.round(m.rounds * g.capK) : m.rounds; g.magMeshes.forEach(function (q) { q.visible = true; }); PG.reloads++; }
        pgAmmo(g); h.pgMag = null; pgKillMag(m); pgBeep(700, 0.04, 0.25, 'square', 350); buzz(h, 0.7); if (g.hand) buzz(g.hand, 0.5);
      } else if (og && !g && og.state === 'held' && og.well && h.cur.distanceTo(pgPoint(og, og.well, pgV1)) < 0.1 * PG.k) pgSay('wrong', 'Wrong magazine', 'That one is for the ' + m.gun.def.name + '. Each gun takes its own. Look in crates or its bin.');
    } else {
      if (!m.rest) {
        var touch = rbStep(m, dt);
        if (m.hit > 0.8 * PG.k) pgBeep(260 + Math.random() * 60, 0.03, 0.12, 'square', 140);
        if (touch && m.vel.length() < 0.05 * PG.k && m.w.length() < 0.8) { m.sleep += dt; if (m.sleep > 0.25) m.rest = true; } else m.sleep = 0;
      }
      if (!m.inCrate) { m.life -= dt; if (m.life <= 0) pgKillMag(m); }
    }
  });
}
function pgEffects(dt) {
  PG.tracers.forEach(function (t) { if (t.t > 0) { t.t -= dt; t.ln.material.opacity = Math.max(0, t.t / 0.07) * 0.9; if (t.t <= 0) t.ln.visible = false; } });
  PG.pops.forEach(function (p) { if (p.t > 0) { p.t -= dt; p.s.position.y += dt * 0.5; p.s.material.opacity = Math.min(1, p.t * 2.5); if (p.t <= 0) p.s.visible = false; } });
  PG.steel.forEach(function (s) { if (s.flash > 0) { s.flash -= dt; if (s.flash <= 0) s.m.material.color.setRGB(1, 1, 1); } });
  PG.dummies.forEach(function (d) {
    if (d.down > 0) { d.down -= dt; d.grp.rotation.x = -Math.min(1.4, (2.4 - d.down) * 7); if (d.down <= 0) { d.hp = 100; d.grp.rotation.x = 0; pgText(d.L, '100', '#ffffff', 36); } }
  });
}
function pgStep(dt) {
  crStep(dt);
  if (!PG.guns.length && !PG.tracers.length) return;
  if (!(PG.test || (typeof XRG !== 'undefined' && XRG.on))) { pgEffects(dt); return; }
  if (!PG.on) { PG.on = true; PG.onAt = typeof XRG !== 'undefined' ? XRG.time : 0; }
  if (!PG.hint.start && typeof XRG !== 'undefined' && XRG.time - PG.onAt > 7) pgHint('start', 'Squeeze grip on a gun to pick it up', 'Keep squeezing to hold it. Trigger fires.');      /* after the movement hint has had its turn */
  pgSndInit(); pgAnchors();
  var H = XRG.hands, i, h, grip, edge;
  for (i = 0; i < 2; i++) {
    h = H[i]; if (!h.pgLast) { h.pgLast = h.cur.clone(); h.pgVel = new THREE.Vector3(); }
    h.pgVel.subVectors(h.cur, h.pgLast).multiplyScalar(dt > 0 ? 1 / dt : 0); h.pgLast.copy(h.cur);
    grip = h.tracked ? button(h, 1) : 0; edge = grip > 0.6 && !h.pgGrip; if (grip > 0.6) h.pgGrip = true; else if (grip < 0.3) h.pgGrip = false;
    if (edge && !h.pgGun && !h.pgMag && !h.pgSup && !h.pgItem && !h.pgLid) pgGrab(h, H[1 - i]);
    if (!h.pgGrip) pgLetGo(h);
  }
  PG.guns.slice().forEach(function (g) { pgGun(g, dt); });
  pgMags(dt); pgEffects(dt); pgGhosts(); pgScopes();
}
/* ---- the scope you hold: when one of your eyes is behind its eyepiece, the eyepiece shows the view straight down the barrel, magnified, with the crosshair.
   The picture is taken from the muzzle, so the middle of the crosshair is always where the bullet goes. Off to the side, the edge goes dark, as in a real scope. ---- */
var scV1 = new THREE.Vector3(), scV2 = new THREE.Vector3(), scV3 = new THREE.Vector3(), scEye = new THREE.Vector3(), scH = new THREE.Vector3(), scQ = new THREE.Quaternion();
function pgScopes() {
  var g = null, i, s;
  if (typeof XRG === 'undefined') return;
  for (i = 0; i < 2; i++) { var hg = XRG.hands[i].pgGun; if (hg && hg.state === 'held' && hg.scope) { g = hg; break; } }
  PG.guns.forEach(function (o) { if (o.scope && o !== g) { o.scope.mat.uniforms.uOn.value = 0; o.scope.live = false; } });
  if (!g) return;
  var sc = g.scope, k = PG.k; g.obj.updateMatrixWorld(true);
  var E = scV1.copy(sc.c).applyMatrix4(g.obj.matrixWorld), back = scV2.set(0, 0, 1).applyQuaternion(g.obj.quaternion);
  toWorld(XRG.headLocal, scH); scQ.setFromAxisAngle(PG_Y, XRG.yaw).multiply(XRG.headQ);
  var bestLat = 1e9, along = 0, lx = 0, ly = 0;
  for (s = -1; s <= 1; s += 2) {                                                                                  /* whichever eye is nearer the line of the scope */
    scEye.set(s * 0.032 * k, 0, 0).applyQuaternion(scQ).add(scH).sub(E);
    var a = scEye.dot(back); scEye.addScaledVector(back, -a); var lat = scEye.length();
    if (lat < bestLat) { bestLat = lat; along = a; lx = scEye.dot(scV3.set(1, 0, 0).applyQuaternion(g.obj.quaternion)); ly = scEye.dot(scV3.set(0, 1, 0).applyQuaternion(g.obj.quaternion)); }
  }
  var live = along > 0.004 * k && along < 0.42 * k && bestLat < sc.r * 3.2;
  sc.live = live; sc.mat.uniforms.uOn.value = live ? 1 : 0;
  if (!live) return;
  sc.mat.uniforms.uEye.value.set(-lx / (sc.r * 2.4), -ly / (sc.r * 2.4));
  var cam = PG_SC.cam; cam.fov = 2 * Math.atan(sc.r / along) / sc.S.mag * 180 / Math.PI; cam.updateProjectionMatrix();      /* true magnification: the view fills the lens at 1/mag of the angle the lens covers */
  pgPoint(g, g.muz, cam.position); cam.quaternion.copy(g.obj.quaternion); cam.updateMatrixWorld(true);
  var R = renderer, xrOn = R.xr.enabled, prev = R.getRenderTarget(), fl = g.flash.visible;
  PG.guns.forEach(function (o) { if (o.scope) o.scope.lens.visible = false; }); g.flash.visible = false;
  try { R.xr.enabled = false; R.setRenderTarget(PG_SC.rt); R.clear(); R.render(scene, cam); } catch (e) { problem('scope', e); }
  R.setRenderTarget(prev); R.xr.enabled = xrOn;
  PG.guns.forEach(function (o) { if (o.scope) o.scope.lens.visible = true; }); g.flash.visible = fl;
}
function propsStep(dt) { pgStep(dt); }                      /* the headset's own loop calls this every frame */

/* ---- a small bin beside every gun on its table, always holding that gun's own magazines (or shells, or speedloaders): reach in and take one ---- */
PG.bins = [];
function pgBinLabel(name) {
  var c = document.createElement('canvas'); c.width = 256; c.height = 64; var g = c.getContext('2d'), f = '"Black Ops One", "Anton", sans-serif', px = 34;
  g.fillStyle = '#1d1f22'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#ece6d2'; g.font = 'bold ' + px + 'px ' + f; g.textAlign = 'center'; g.textBaseline = 'middle';
  var w = g.measureText(name).width; if (w > 236) { px = Math.floor(px * 236 / w); g.font = 'bold ' + px + 'px ' + f; } g.fillText(name, 128, 34);
  var t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
}
function pgBuildBin(gun) {
  var k = PG.k, t = gun.magTpl; if (!t || !gun.spot) return;
  t.updateMatrixWorld(true); var bb = new THREE.Box3().setFromObject(t), sz = bb.getSize(new THREE.Vector3()), cen = bb.getCenter(new THREE.Vector3());
  var gap = 0.012 * k, wall = 0.005 * k, hw = 0.035 * k, base = 0.006 * k, n = 3 * sz.x + 4 * gap > 0.36 ? 2 : 3;
  var W = Math.max(n * sz.x + (n + 1) * gap, 0.12 * k), D = sz.z + 2 * gap, len = gun.box.max.z - gun.box.min.z;
  var x = gun.spot[0] + len / 2 + 0.05 * k + W / 2, y = gun.spot[1], z = gun.spot[2];
  var grp = new THREE.Group(), body = new THREE.MeshLambertMaterial({ color: 0x2c2f33 });
  function part(w, h, d, px, py, pz) { var b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), body); b.position.set(px, py, pz); grp.add(b); }
  part(W + 2 * wall, base, D + 2 * wall, 0, base / 2, 0);
  part(W + 2 * wall, hw, wall, 0, hw / 2, D / 2 + wall / 2); part(W + 2 * wall, hw, wall, 0, hw / 2, -D / 2 - wall / 2);
  part(wall, hw, D, W / 2 + wall / 2, hw / 2, 0); part(wall, hw, D, -W / 2 - wall / 2, hw / 2, 0);
  var label = new THREE.Mesh(new THREE.PlaneGeometry(W + 2 * wall, hw * 0.82), new THREE.MeshBasicMaterial({ map: pgBinLabel(gun.def.name) })); label.position.set(0, hw / 2, D / 2 + wall + 0.001); grp.add(label);
  var step = (W - 2 * gap - sz.x) / Math.max(1, n - 1);
  for (var i = 0; i < n; i++) { var m = t.clone(true); m.position.set(-W / 2 + gap + sz.x / 2 + i * step - cen.x, base + sz.y / 2 - cen.y, -cen.z); grp.add(m); }
  grp.position.set(x, y, z); EX.world.add(grp);
  PG.bins.push({ gun: gun, box: new THREE.Box3(new THREE.Vector3(x - W / 2 - wall, y - 0.03, z - D / 2 - wall), new THREE.Vector3(x + W / 2 + wall, y + base + sz.y + 0.05 * k, z + D / 2 + wall)) });
}
function plateBuild(world) {
  EX.world = world; FOG.uFogC.value.setRGB(0.6, 0.67, 0.74); FOG.uFogD.value = 0.006; L_PL.uni.uWrap.value = 0.5;
  var TOP = XPACK.workbench.h * 0.5; PG.top = TOP;                                                    /* half-height tables: the guns lie at chest height for an ape */
  zone(L_PL, function () {
    flr('xPlate', -24, 24, -60, 12, 0);
    flr('xStripe', -9.5, 9.5, -2.3, -2.1, 0.012);                                                       /* the firing line */
    PLATE_TABLES.forEach(function (t) {
      xprop('workbench', t.x, 0, 0, Math.PI / 2, 1, null, 0.5);
      quadUV('xHead_' + t.kind, V(t.x - 0.75, 0.013, 1.16), V(t.x + 0.75, 0.013, 1.16), V(t.x + 0.75, 0.013, 0.9), V(t.x - 0.75, 0.013, 0.9), 0, 0, 1, 1);      /* the table's name, painted on the plate in front of it */
      PLATE_GUNS.filter(function (g) { return g.kind === t.kind; }).forEach(function (gn, i) {
        var sp = PLATE_SPOTS[t.kind][i], gx = t.x + sp[0], cz = sp[1] + (t.kind === 'pistol' ? 0.25 : t.kind === 'smg' ? 0.2 : 0.2), w = 0.44, d = 0.083; if (t.kind === 'rifle' || t.kind === 'shotgun' || t.kind === 'heavy') gx = t.x + 1.02;
        quadUV('xCard_' + gn.id, V(gx - w / 2, TOP + 0.004, cz + d / 2), V(gx + w / 2, TOP + 0.004, cz + d / 2), V(gx + w / 2, TOP + 0.004, cz - d / 2), V(gx - w / 2, TOP + 0.004, cz - d / 2), 0, 0, 1, 1);
      });
    });
    PG_STEEL.forEach(function (c, i) { rod('xSteel', V(c[0], 0, c[2] - 0.03), V(c[0], c[1], c[2] - 0.03), 0.03, 6); panel('xDist' + i, c[0], 0.38, c[2] + 0.02, 0, 1, 0.5 + i * 0.2, 0.19 + i * 0.075); shadowF(c[0], c[2], 0.8, 0.5, 0, 0); });
    PG_ARMOR.forEach(function (s, i) { var x = -6 + i * 3; panel('xArm' + i, x, 0.1, PG_DUMZ + 0.45, 0, 1, 0.64, 0.16); shadowF(x, PG_DUMZ, 0.8, 0.35, 0, 0); });
    crYard();                                                                                           /* the crates, behind where you start */
    addLight(V(0, 7, 3), WHITE, 0.65, 0, 0, 26, 'none'); addLight(V(0, 7, -22), WHITE, 0.6, 0, 0, 30, 'none'); addLight(V(0, 7, -48), WHITE, 0.6, 0, 0, 30, 'none');
  });
  world.add(new THREE.HemisphereLight(0xffffff, 0x8a8f99, 0.95)); var sun = new THREE.DirectionalLight(0xffffff, 0.75); sun.position.set(2, 6, 4); world.add(sun);
  pgProps(); if (typeof gearPlateStock === 'function') gearPlateStock(TOP);
  PLATE_TABLES.forEach(function (t) { PLATE_GUNS.filter(function (g) { return g.kind === t.kind; }).forEach(function (gn, i) { var sp = PLATE_SPOTS[t.kind][i]; pgMakeGun(gn, t.x + sp[0], TOP, sp[1]); }); });
}
function extFrame(dt) { EX.t += dt; camera.far = 150; camera.updateProjectionMatrix(); pgStep(dt); }
/* ---- the headset: where you start, what your hands pass through, and which way each hand points ---- */
var STREET_LOOK = { s: 1.0, key: [1.0, 0.97, 0.92], sky: [0.5, 0.52, 0.56], ground: [0.33, 0.32, 0.31], fog: 0.006, fogC: [0.6, 0.67, 0.74] };      /* how your own gorilla body is lit out here: open daylight */
if (typeof XRG !== 'undefined') {
  XRG.spawn = { pos: V(0, 0, 1.9), yaw: Math.PI };
  inStreet = function () { return true; };
  ['xShade', 'xAO', 'xStripe', 'xStain'].forEach(function (k) { NOHIT[k] = 1; }); PLATE_GUNS.forEach(function (gn) { NOHIT['xCard_' + gn.id] = 1; });
  var pgReadPoses = readPoses;
  readPoses = function (frame) {
    pgReadPoses(frame);
    XRG.hands.forEach(function (h) {
      h.rayOk = false; if (!h.tracked || !h.src || !h.src.targetRaySpace) return; var p = frame.getPose(h.src.targetRaySpace, XRG.ref); if (!p) return;
      var o = p.transform.orientation; if (!h.rayQ) h.rayQ = new THREE.Quaternion(); h.rayQ.set(o.x, o.y, o.z, o.w); h.rayOk = true;
    });
  };
}
var SCENE = {
  what: 'base plate look test', sub: 'All 15 guns · pick them up on a Quest', first: 'tables', sky: 0x9cadbf,
  spots: {
    tables: { pos: V(0, 2.1, 5.0), at: V(0, 0.3, -0.4) },
    pistol: { pos: V(-7.0, 1.05, 0.95), at: V(-7.0, 0.34, 0.1) }, smg: { pos: V(-3.5, 1.15, 1.05), at: V(-3.5, 0.34, 0.06) }, rifle: { pos: V(0, 1.2, 1.1), at: V(0, 0.34, 0.03) },
    shotgun: { pos: V(3.5, 1.2, 1.1), at: V(3.5, 0.34, 0.03) }, heavy: { pos: V(7.0, 1.2, 1.1), at: V(7.0, 0.34, 0.03) },
    range: { pos: V(0, 0.7, -1.2), at: V(0, 0.6, -14) }
  },
  build: function (world, step) {
    step('texture pack', function () { extTextures(); plateTextures(); });
    step('base plate', function () { plateBuild(world); });
    this.flicker = []; useLights(ARENA_LIGHTS);
    return [];
  },
  frame: function (dt) { extFrame(dt || 0.016); }
};
if (window.__manual || window.__xrtest) { window.__ext = { EX: EX, renderer: renderer, scene: scene }; window.__pg = PG; window.__pgStep = pgStep; window.__pgX = typeof XRG !== 'undefined' ? XRG : null; }
