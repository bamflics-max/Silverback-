// Miami, in numbers: where the land is, where the roads go, and how high anything is. No drawing in here.
export const clamp=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const SHORE=-172,ISLE=215,SAND=545,SEA=622,WATER=-1.15;
/* ---------- the highway: one big rounded square in the air ---------- */
export const HW={x0:-500,x1:70,z0:-300,z1:300,R:180,W:20.5,LANE:3.75};
const A=Math.PI/2*HW.R,DX=HW.x1-HW.x0,DZ=HW.z1-HW.z0,SEG=[DZ,A,DX,A,DZ,A,DX,A];
export const CUM=SEG.reduce((a,b)=>(a.push(a[a.length-1]+b),a),[0]),HL=CUM[8];
// s runs the way the outside lanes go: up the beach side, west over the north bridge, down Brickell, back east
export function hwAt(s,o={}){s=((s%HL)+HL)%HL;let k=0;while(s>=CUM[k+1])k++;const u=s-CUM[k],a=u/HW.R,R=HW.R;
 if(k===0){o.x=HW.x1+R;o.z=HW.z1-u;o.dx=0;o.dz=-1}else if(k===2){o.x=HW.x1-u;o.z=HW.z0-R;o.dx=-1;o.dz=0}else if(k===4){o.x=HW.x0-R;o.z=HW.z0+u;o.dx=0;o.dz=1}else if(k===6){o.x=HW.x0+u;o.z=HW.z1+R;o.dx=1;o.dz=0}
 else if(k===1){o.x=HW.x1+Math.cos(a)*R;o.z=HW.z0-Math.sin(a)*R;o.dx=-Math.sin(a);o.dz=-Math.cos(a)}else if(k===3){o.x=HW.x0-Math.sin(a)*R;o.z=HW.z0-Math.cos(a)*R;o.dx=-Math.cos(a);o.dz=Math.sin(a)}
 else if(k===5){o.x=HW.x0-Math.cos(a)*R;o.z=HW.z1+Math.sin(a)*R;o.dx=Math.sin(a);o.dz=Math.cos(a)}else{o.x=HW.x1+Math.sin(a)*R;o.z=HW.z1+Math.cos(a)*R;o.dx=Math.cos(a);o.dz=-Math.sin(a)}
 o.y=deckY(o.x,o.z);o.k=k;return o}
export function deckY(x,z){if(Math.abs(z)<330)return 10;const t=clamp(1-Math.abs(x-20)/205,0,1);return 10+10*t*t*(3-2*t)}
export function hwNear(x,z,o={}){const qx=clamp(x,HW.x0,HW.x1),qz=clamp(z,HW.z0,HW.z1),vx=x-qx,vz=z-qz,r=Math.hypot(vx,vz);if(r<1e-6){o.d=-999;o.s=0;return o}o.d=r-HW.R;let a;
 if(vx>0&&vz===0)o.s=HW.z1-z;else if(vx>0&&vz<0)o.s=CUM[1]+Math.atan2(-vz,vx)*HW.R;else if(vx===0&&vz<0)o.s=CUM[2]+HW.x1-x;else if(vx<0&&vz<0)o.s=CUM[3]+Math.atan2(-vx,-vz)*HW.R;else if(vx<0&&vz===0)o.s=CUM[4]+z-HW.z0;else if(vx<0&&vz>0)o.s=CUM[5]+Math.atan2(vz,-vx)*HW.R;else if(vx===0)o.s=CUM[6]+x-HW.x0;else o.s=CUM[7]+Math.atan2(vx,vz)*HW.R;return o}
// slip roads: [x, where it meets the street, where it meets the deck, how far the merge lane runs, side(+1 outside, -1 inside)]
export const RW=9.6,RAMPS=[[-705.5,-11,-118,-190,1],[-705.5,11,118,190,1],[-654.5,-11,-118,-190,-1],[-654.5,11,118,190,-1],[275.5,-11,-118,-190,1],[275.5,11,118,190,1],[224.5,-11,-118,-190,-1],[224.5,11,118,190,-1]].map(r=>({x:r[0],z0:r[1],z1:r[2],z2:r[3],o:r[4],g:Math.sign(r[1])}));
export function rampY(r,z){const t=clamp((z*r.g-Math.abs(r.z0))/(Math.abs(r.z1)-Math.abs(r.z0)),0,1);return 10*(t<.12?t*t/.2112:t>.88?1-(1-t)*(1-t)/.2112:(t-.06)/.88)}
// half its width there: the bottom opens out like a funnel so it's easy to swing into
export const rampW=(r,z)=>{const u=clamp((29-z*r.g)/18,0,1);return RW/2+u*u*5};
// the road is level from side to side, so go by the middle line
const H0={};export function hwY(x,z){hwNear(x,z,H0);return hwAt(H0.s,H0).y}
export function gapAt(s,side,o=hwAt(s)){if(Math.abs(Math.abs(o.dz)-1)>1e-6)return false;const e=o.x>0?4:0;for(let i=e;i<e+4;i++){const r=RAMPS[i];if(r.o===side&&o.z*r.g>Math.abs(r.z1)-2&&o.z*r.g<Math.abs(r.z2)+6)return true}return false}
/* ---------- streets ---------- */
export const AV=[[-550,7],[-420,7],[-290,13],[-192,6.5]],ST=[-360,-240,-120,0,120,240,360],AV2=[[300,6.5],[400,7],[500,7]],ST2=[-300,-200,-100,0,100,200,300],SH=z=>z===0?10:7,SW=4.5;
// every strip of road: x0,z0,x1,z1, and what kind
export const ROADS=[];for(const[x,h]of AV)ROADS.push({x0:x-h,x1:x+h,z0:-367,z1:367,ax:1,c:x,h,t:h>10?'blvd':'av',city:0});for(const z of ST)if(z)ROADS.push({x0:-557,x1:-185.5,z0:z-7,z1:z+7,ax:0,c:z,h:7,t:'st',city:0});
ROADS.push({x0:-712,x1:507,z0:-10,z1:10,ax:0,c:0,h:10,t:'main',city:2});
for(const[x,h]of AV2)ROADS.push({x0:x-h,x1:x+h,z0:-306.5,z1:306.5,ax:1,c:x,h,t:x===500?'ocean':'av',city:1});for(const z of ST2)if(z)ROADS.push({x0:293.5,x1:507,z0:z-6.5,z1:z+6.5,ax:0,c:z,h:6.5,t:'st',city:1});
const RG=new Map(),CELL=32;ROADS.forEach(r=>{for(let i=Math.floor(r.x0/CELL);i<=Math.floor(r.x1/CELL);i++)for(let j=Math.floor(r.z0/CELL);j<=Math.floor(r.z1/CELL);j++){const k=i*1024+j;if(!RG.has(k))RG.set(k,[]);RG.get(k).push(r)}});
export function isRoad(x,z){const l=RG.get(Math.floor(x/CELL)*1024+Math.floor(z/CELL));if(l)for(const r of l)if(x>r.x0&&x<r.x1&&z>r.z0&&z<r.z1)return true;return false}
export const MED=(x,z)=>Math.abs(x+290)<2&&Math.abs(z)<354&&ST.every(s=>Math.abs(z-s)>(s?13:16));   // the palms down the middle of Brickell
/* ---------- small islands in the bay ---------- */
export const KEY={x0:-42,x1:96,z0:-206,z1:-74,r:34},KEYR={x0:22,x1:34,z0:-190,z1:-8};
const inKey=(x,z)=>{const u=Math.max(KEY.x0+KEY.r-x,x-KEY.x1+KEY.r,0),v=Math.max(KEY.z0+KEY.r-z,z-KEY.z1+KEY.r,0);return u*u+v*v<KEY.r*KEY.r&&x>KEY.x0&&x<KEY.x1&&z>KEY.z0&&z<KEY.z1};
export const causeY=x=>{const t=clamp(1-Math.abs(x-126)/78,0,1);return 5*t*t*(3-2*t)};
export const CAUSE=15;
// the height of the land itself, or null over water
export function landY(x,z){if(x<SHORE)return 0;if(Math.abs(z)<CAUSE&&x<ISLE+1)return causeY(x);if(x>=ISLE&&Math.abs(z)<352){if(x<SAND+12)return 0;if(x<SEA+4)return-(x-SAND-12)/(SEA-SAND-12)*1.35;return null}if(inKey(x,z))return 0;if(x>KEYR.x0-3&&x<KEYR.x1+3&&z>KEYR.z0&&z<KEYR.z1)return 0;return null}
export const KERB=.15;
export function baseY(x,z){const l=landY(x,z);if(l===null)return null;if(x>507+SW+34||x<SHORE-400&&x<-645&&Math.abs(z)>10)return l;if(MED(x,z))return l+KERB;if(isRoad(x,z))return l;if(x>KEYR.x0&&x<KEYR.x1&&z>KEYR.z0&&z<KEYR.z1)return l;return l+KERB}
/* the highest ground at or under y. deck first, then ramps, then land */
const HN={};
export function groundY(x,z,y=1e3){let g=baseY(x,z);if(g===null)g=-9;
 if(Math.abs(z)<200)for(let i=x>0?4:0,e=i+4;i<e;i++){const r=RAMPS[i],q=z*r.g;if(q>10&&q<=Math.abs(r.z2)&&Math.abs(x-r.x)<rampW(r,z)+.2){const h=rampY(r,z);if(h<=y+1.4&&h>g)g=h}}
 hwNear(x,z,HN);if(Math.abs(HN.d)<=HW.W){const h=Math.abs(z)<300?10:hwY(x,z);if(h<=y+1.6&&h>g)g=h}return g}
/* ---------- rooftops, doors and other places you can stand are boxes: [x0,y0,z0,x1,y1,z1,kind] ---------- */
export const SOLID=[];
/* ---------- where cars drive in town: loops round the blocks, keeping right ---------- */
function loop(x0,z0,x1,z1,o,r=7){const p=[],X0=x0-o,X1=x1+o,Z0=z0-o,Z1=z1+o,arc=(cx,cz,a0)=>{for(let i=0;i<=6;i++){const a=a0-i/6*Math.PI/2;p.push([cx+Math.cos(a)*r,cz+Math.sin(a)*r])}};
 // block on the right-hand side: go round it clockwise seen from above with north up
 const line=(a,b)=>{const n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/12));for(let i=1;i<n;i++)p.push([a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n])};
 arc(X1-r,Z1-r,Math.PI/2);line([X1,Z1-r],[X1,Z0+r]);arc(X1-r,Z0+r,0);line([X1-r,Z0],[X0+r,Z0]);arc(X0+r,Z0+r,-Math.PI/2);line([X0,Z0+r],[X0,Z1-r]);arc(X0+r,Z1-r,Math.PI);line([X0+r,Z1],[X1-r,Z1]);return p.reverse()}
export const BLOCKS=[];{const xs=[[-645,-557],[-543,-427],[-413,-303],[-277,-198.5]];for(let i=0;i<4;i++)for(let j=0;j<6;j++)BLOCKS.push({x0:xs[i][0],x1:xs[i][1],z0:ST[j]+SH(ST[j]),z1:ST[j+1]-SH(ST[j+1]),c:'ABCD'[i]+(j+1),city:0});
 const x2=[[306.5,393],[407,493]];for(let i=0;i<2;i++)for(let j=0;j<6;j++)BLOCKS.push({x0:x2[i][0],x1:x2[i][1],z0:ST2[j]+(ST2[j]?6.5:10),z1:ST2[j+1]-(ST2[j+1]?6.5:10),c:'EF'[i]+(j+1),city:1})}
export const LANES=BLOCKS.filter(b=>b.c[0]!=='A').map(b=>loop(b.x0,b.z0,b.x1,b.z1,b.c[0]==='C'||b.c[0]==='D'?2.6:2.6));
// across the causeway and back
{const p=[];for(let x=-180;x<=490;x+=12)p.push([x,5]);for(let i=1;i<8;i++){const a=i/8*Math.PI;p.push([494+Math.sin(a)*5,Math.cos(a)*5])}for(let x=490;x>=-180;x-=12)p.push([x,-5]);for(let i=1;i<8;i++){const a=i/8*Math.PI;p.push([-184-Math.sin(a)*5,-Math.cos(a)*5])}LANES.push(p)}
