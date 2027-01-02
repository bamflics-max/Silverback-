// where you start: four tables, everything there is to win, a mirror, and something to throw
import * as THREE from './lib/three.module.min.js';import {V,Join,mat,L,S as ST,WHITE,rgb} from './gfx.js';import {ME} from './phys.js';import * as AP from './ape.js';import * as X from './fx.js';import * as UI from './ui.js';import {st,save,money,short} from './state.js';import {table,pendant} from './room.js';import {buzz} from './flex.js';import {ICE,isChain,geo as iceGeo} from './ice.js';import * as LK from './looks.js';import * as LG from './logo.js';import {TABLES,cardGeo} from './table.js';import * as CT from './throw.js';
const LX=7.6,ZF=-6.4,ZB=5.9,H=4.5,BR='#c69a4a',WD='#3b3029',GRN='#1d5340',t1=V(),t2=V(),t3=V(),Y=V(0,1,0),q1=new THREE.Quaternion(),q2=new THREE.Quaternion();
export const TS=1.25,TY=.24-.74*1.25; // the tables are low, the way you'd want them with no legs
export const SPAWN=V(0,0,4.4);
export const SPOTS=[{k:'climb',x:0,z:-3.7,t:'The Climb',s:'You against Pearl, Duke and Benny'},{k:'open',x:-4.2,z:-1.9,t:'The Big Table',s:'Five seats. One of you is cheating. Maybe.'},{k:'three',x:4.2,z:-1.9,t:'Three Cheats',s:'Everybody gets 3. They have to last 10 hands.'},{k:'friends',x:3.9,z:2.7,t:'Friends',s:'Same four numbers, same table'}];
// every sign turns to face where you come in
for(const q of SPOTS)q.a=Math.atan2(SPAWN.x-q.x,SPAWN.z-q.z);
const CZ=.9,M0=.10,M1=1.70,MZ=(M0+M1)/2;
export const HOOK={sit:null};
const P0=V(),RQ=new THREE.Quaternion(),RI=new THREE.Quaternion(),toR=(v,o=V())=>o.copy(v).applyQuaternion(RQ).add(P0),toLo=(v,o=V())=>o.copy(v).sub(P0).applyQuaternion(RI);
let G=null,scene=null,near=null,code='',sign=null,T=0;
/* ---------- a board you can poke, or point at and pull the trigger ---------- */
const PANELS=[];
class Panel{constructor(pw,ph,w,h,x,y,z,ry,rx=0){const b=UI.board(pw,ph,w,h,{order:4,depth:true,mip:true});Object.assign(this,{b,g:b.g,pw,ph,w,h,R:[],arm:[1,1],hv:null});b.m.position.set(x,y,z);b.m.rotation.set(rx,ry,0,'YXZ');b.m.visible=true;G.add(b.m);PANELS.push(this)}
 rect(x,y,w,h,f){this.R.push({x,y,w,h,f})}
 redraw(){this.R=[];this.g.clearRect(0,0,this.pw,this.ph);this.draw(this.g);this.b.t.needsUpdate=true}
 at(x,y){return this.R.find(r=>x>r.x&&x<r.x+r.w&&y>r.y&&y<r.y+r.h)||null}}
const rr=(g,x,y,w,h,r,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()},tx=(g,s,x,y,f,c,al='center',w=0)=>{g.textAlign=al;let z=f;g.font='700 '+z+'px '+UI.F;while(w&&g.measureText(s).width>w&&z>12)g.font='700 '+--z+'px '+UI.F;g.fillStyle=c;g.fillText(s,x,y)};
const INK='#f4eee4',DIM='#a79c8c',GOLD='#f0c061',CARD='#1b1716',BTN='#2c2624';
function press(h){buzz(h,.7,30);X.noise(h.last,{g:.3,f:2600,f2:1200,d:.05,type:'bandpass',q:2,ref:2})}
const inv=new THREE.Matrix4(),lo=V(),ld=V();let used=[0,0];
function panels(){used=[0,0];for(const p of PANELS){if(!p.b.m.visible)continue;inv.copy(p.b.m.matrixWorld).invert();let hv=null;for(let i=0;i<2;i++){const h=ME.hands[i];if(!h.tracked)continue;lo.copy(h.last).applyMatrix4(inv);const px=(lo.x/p.w+.5)*p.pw,py=(.5-lo.y/p.h)*p.ph,k=ME.k,r=p.at(px,py);
   if(lo.z>.15*k)p.arm[i]=1;if(r&&lo.z<.075*k&&lo.z>-.25*k&&p.arm[i]){p.arm[i]=0;used[i]=1;press(h);r.f(h);continue}if(Math.abs(lo.z)<.5*k&&Math.abs(lo.x)<p.w*.7&&Math.abs(lo.y)<p.h*.7)used[i]=1;
   // or from where you're standing
   ld.set(0,0,-1).applyQuaternion(q1.copy(yq).multiply(h.rq||h.q)).transformDirection(inv);if(ld.z<-.1&&lo.z>.1&&lo.z<3.2){const u=-lo.z/ld.z,x=(lo.x+ld.x*u)/p.w+.5,y=.5-(lo.y+ld.y*u)/p.h,q=p.at(x*p.pw,y*p.ph);if(x>0&&x<1&&y>0&&y<1){hv=hv||[x*p.pw,y*p.ph];used[i]=1}if(q&&h.t>.85&&!h.tq){h.tq=1;press(h);q.f(h)}}}
  const k=hv?1:0;p.dot=hv;p.cur=p.cur||cursor();p.cur.visible=!!k;if(k)p.cur.position.set((hv[0]/p.pw-.5)*p.w,(.5-hv[1]/p.ph)*p.h,.012),p.cur.parent!==p.b.m&&p.b.m.add(p.cur)}
 for(const h of ME.hands)if(h.t<.4)h.tq=0}
const cursor=()=>{const m=new THREE.Mesh(new THREE.RingGeometry(.009,.016,20),new THREE.MeshBasicMaterial({color:'#ffe2a6',depthTest:false,transparent:true}));m.renderOrder=22;m.layers.set(1);return m};
/* ---------- the room ---------- */
// the lamps, worked out once: every wall and tile is painted as bright as the light that gets to it
const LAMPS=[],glow=(x,y,z)=>{let l=.50;for(const[a,b,c,s,f]of LAMPS)l+=s/(1+((x-a)**2+(y-b)**2+(z-c)**2)*f);return l},shade=(C,l)=>[Math.min(255,C[0]*l*1.05),Math.min(255,C[1]*l),Math.min(255,C[2]*l*.90)];
// a piece of something flat, lit at its corners
function lq(I,a,b,c,d,n,uv,C,l,st=0){const P=[a,b,c,d],i=I.n;P.forEach((p,k)=>I.v(p[0],p[1],p[2],n[0],n[1],n[2],uv[k][0],uv[k][1],shade(C,glow(p[0],p[1],p[2])),l,st,0,0));I.x.push(i,i+1,i+2,i,i+2,i+3)}
const ringPts=(r,y,x,z,n=56)=>[...Array(n+1)].map((_,i)=>[x+Math.cos(i/n*6.28319)*r,y,z+Math.sin(i/n*6.28319)*r]);
export function room(R0){G=new THREE.Group();R0.add(G);const I=new Join(16384),A=new Join(1024);
 const SC=[];for(const z of[-5.0,-2.7,3.55])SC.push([LX,z,-1,0]);for(const z of[-5.0,-2.35])SC.push([-LX,z,1,0]);for(const x of[-5.3,-3.1,3.1,5.3])SC.push([x,ZB,0,-1]);
 for(const q of SPOTS)LAMPS.push([q.x,1.35,q.z,1.0,.55]);LAMPS.push([0,3.3,.9,1.25,.15],[-LX+1.0,2.9,CZ,.8,.5],[-LX+.9,2.7,CT.TZ,.9,.6],[0,3.2,ZB-.6,.7,.5]);for(const[x,z,dx,dz]of SC)LAMPS.push([x+dx*.25,2.55,z+dz*.25,1.15,1.5]);
 // the floor: black and bone marble, a brass line, and the carpet
 {const nx=16,nz=13,w=LX*2/nx,d=(ZB-ZF)/nz,A1=rgb('#201c1a'),B1=rgb('#a9a399');for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const x=-LX+i*w,z=ZF+j*d,u=(i*7+j*3)%5*.37,v=(i*3+j*5)%7*.29,k=.42,edge=!i||!j||i===nx-1||j===nz-1;lq(I,[x,0,z+d],[x+w,0,z+d],[x+w,0,z],[x,0,z],[0,1,0],[[u,v+k],[u+k,v+k],[u+k,v],[u,v]],edge||(i+j)%2?A1:B1,L.MARBLE,ST.GLOSS)}
  const br=(a,b,c,e,y=.006)=>I.box(a,0,b,c,y,e,BR,L.WORDS,ST.GLOSS,0,0,4,'u');br(-LX+w,ZF+d,LX-w,ZF+d+.03);br(-LX+w,ZB-d-.03,LX-w,ZB-d);br(-LX+w,ZF+d,-LX+w+.03,ZB-d);br(LX-w-.03,ZF+d,LX-w,ZB-d);
  const z0=-1.75,z1=ZB-.30,yc=.022,R1=rgb('#6a111d');for(let j=0;j<8;j++){const a=z0+(z1-z0)*j/8,b=z0+(z1-z0)*(j+1)/8;for(const[p,q]of[[-1.15,0],[0,1.15]])lq(I,[p,yc,b],[q,yc,b],[q,yc,a],[p,yc,a],[0,1,0],[[p,b],[q,b],[q,a],[p,a]].map(v=>v.map(n=>n/1.2)),R1,L.STUCCO)}for(const s of[-1,1])br(s*1.15-.02,z0-.02,s*1.15+.02,z1,.030);br(-1.17,z0-.02,1.17,z0+.02,.030)}
 // the ceiling: dark, with beams, and a strip of light all the way round
 {const C=rgb('#2a211b'),n=8,m=6;for(let i=0;i<n;i++)for(let j=0;j<m;j++){const x=-LX+i*LX*2/n,z=ZF+j*(ZB-ZF)/m,w=LX*2/n,d=(ZB-ZF)/m;lq(I,[x,H,z],[x+w,H,z],[x+w,H,z+d],[x,H,z+d],[0,-1,0],[[0,0],[1,0],[1,1],[0,1]],C,L.STUCCO)}
  for(let i=1;i<6;i++){const x=-LX+i*LX*2/6;I.box(x-.09,H-.20,ZF,x+.09,H,ZB,'#33271e',L.WOOD,0,0,0,1.4,'ft')}for(let j=1;j<5;j++){const z=ZF+j*(ZB-ZF)/5;I.box(-LX,H-.16,z-.09,LX,H,z+.09,'#33271e',L.WOOD,0,0,0,1.4,'t')}
  for(const[a,b,c,d]of[[-LX,ZF,LX,ZF+.5],[-LX,ZB-.5,LX,ZB],[-LX,ZF,-LX+.5,ZB],[LX-.5,ZF,LX,ZB]])I.box(a,H-.34,b,c,H-.24,d,'#3d3027',L.WOOD,0,0,0,1.2);const e=.52;I.tube([[-LX+e,H-.22,ZF+e],[LX-e,H-.22,ZF+e],[LX-e,H-.22,ZB-e],[-LX+e,H-.22,ZB-e],[-LX+e,H-.22,ZF+e]],.022,'#ffb870',ST.GLOW,5)}
 // one big ring of lights over the carpet
 {const x=0,z=.9,y=3.35;for(const[r,h]of[[1.30,0],[.78,.34]]){I.tube(ringPts(r,y+h,x,z),.026,BR,ST.GLOSS);const n=r>1?16:10;for(let i=0;i<n;i++){const a=i/n*6.28319,c=x+Math.cos(a)*r,d=z+Math.sin(a)*r;I.cyl(c,y+h+.02,d,.030,.035,BR,{n:10,st:ST.GLOSS});I.cyl(c,y+h+.055,d,.021,.11,'#ffe9c4',{n:9,st:ST.GLOW,k:5,r1:.014})}for(let i=0;i<4;i++){const a=i*Math.PI/2+.4,c=x+Math.cos(a)*r,d=z+Math.sin(a)*r;I.tube([[c,y+h,d],[x,y+(H-y)*.86,z]],.005,BR,ST.GLOSS)}}I.cyl(x,y+(H-y)*.84,z,.05,(H-y)*.16,BR,{n:14,st:ST.GLOSS})}
 // the walls: walnut up to your shoulder, green above it, thin brass between
 const wall=(x0,z0,x1,z1,dx,dz,y0=0)=>{const len=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(len/1.28)),p=(u,o)=>[x0+(x1-x0)*u+dx*o,z0+(z1-z0)*u+dz*o],N=[dx,0,dz],W0=rgb(WD),W1=rgb('#57463a'),GR=rgb(GRN),top=H-.34;
  const face=(u0,u1,a,b,C,l,o=0,sc=1.3,st=0,vert=0)=>{const[q,w]=p(u0,o),[e,r]=p(u1,o),s=1/sc;lq(I,[q,a,w],[e,a,r],[e,b,r],[q,b,w],N,l===L.WORDS?[WHITE,WHITE,WHITE,WHITE]:vert?[[a*s,u0*len*s],[a*s,u1*len*s],[b*s,u1*len*s],[b*s,u0*len*s]]:[[u0*len*s,-a*s],[u1*len*s,-a*s],[u1*len*s,-b*s],[u0*len*s,-b*s]],C,l,st)};
  const bar=(u0,u1,a,b,o=.014)=>{const[q,w]=p(u0,o),[e,r]=p(u1,o);I.wall(q,w,e,r,a,b,BR,L.WORDS,ST.GLOSS)};
  for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,m=.10/len;if(y0<.1){face(a,b,0,1.12,W0,L.WOOD,0,1.3,0,1);face(a+m,b-m,.30,.98,W1,L.WOOD,.012,1.1,0,1);bar(a+m,b-m,.975,.985,.016);bar(a+m,b-m,.295,.305,.016);face(a,b,0,.16,rgb('#1a120d'),L.WORDS,.022)}
   const g=Math.max(1.12,y0);for(let u=0;u<3;u++)for(let v=0;v<5;v++)face(a+(b-a)*u/3,a+(b-a)*(u+1)/3,g+(top-g)*v/5,g+(top-g)*(v+1)/5,GR,L.STUCCO,0,2.4);bar(a+.05/len,a+.062/len,g+.12,top-.12);bar(b-.062/len,b-.05/len,g+.12,top-.12);bar(a+.05/len,b-.05/len,top-.132,top-.12);if(y0<1.1)bar(a+.05/len,b-.05/len,g+.12,g+.132)}
  if(y0<.1)bar(0,1,1.11,1.14,.03)};
 const MH=2.15;wall(-LX,ZB,-LX,ZF,1,0);wall(LX,ZF,LX,M0,-1,0);wall(LX,M1,LX,ZB,-1,0);wall(LX,M0,LX,M1,-1,0,MH);wall(LX,ZB,-LX,ZB,0,-1);
 // a light on the wall: brass, and a tube of frosted glass
 for(const[x,z,dx,dz]of SC){const cx=x+dx*.10,cz=z+dz*.10;I.box(Math.min(x,x+dx*.03)-Math.abs(dz)*.06,2.28,Math.min(z,z+dz*.03)-Math.abs(dx)*.06,Math.max(x,x+dx*.03)+Math.abs(dz)*.06,2.72,Math.max(z,z+dz*.03)+Math.abs(dx)*.06,BR,L.WORDS,ST.GLOSS);I.cyl(cx,2.34,cz,.042,.32,'#ffe3b6',{n:14,st:ST.GLOW,k:5});for(const y of[2.32,2.65])I.cyl(cx,y,cz,.050,.025,BR,{n:14,st:ST.GLOSS})}
 // the window: the whole far side
 for(let i=0;i<=9;i++){const x=-LX+i*LX*2/9;I.box(x-.035,0,ZF-.05,x+.035,H,ZF+.05,'#0c0d10')}for(const[a,b]of[[0,.10],[H-.34,H]])I.box(-LX,a,ZF-.05,LX,b,ZF+.05,'#0c0d10');
 // what's on the other side of the glass: the same room, going the other way
 {const x0=LX+.02,x1=LX+4.4,z0=M0-1.7,z1=M1+1.7;I.flat(x0-.1,z0,x1,z1,0,'#2b2623',L.MARBLE,ST.GLOSS,0,0,2.4);wall(x1,z0,x1,z1,-1,0);wall(x0,z0,x1,z0,0,1);wall(x1,z1,x0,z1,0,-1);I.quad([x0,H-.35,z0],[x1,H-.35,z0],[x1,H-.35,z1],[x0,H-.35,z1],[0,-1,0],[WHITE,WHITE,WHITE,WHITE],'#2c211a');
  // the frame, with bulbs
  for(const z of[M0,M1])I.box(LX-.07,0,z-.05,LX+.03,MH+.05,z+.05,BR,L.WORDS,ST.GLOSS);I.box(LX-.07,MH-.03,M0-.05,LX+.03,MH+.07,M1+.05,BR,L.WORDS,ST.GLOSS);I.box(LX-.05,0,M0,LX+.02,.06,M1,BR,L.WORDS,ST.GLOSS);for(const z of[M0,M1])for(let i=0;i<7;i++)I.cyl(LX-.10,.26+i*.29,z,.030,.055,'#ffe6b8',{n:9,st:ST.GLOW,k:5});for(let i=1;i<6;i++)I.cyl(LX-.10,MH-.01,M0+(M1-M0)*i/6,.030,.055,'#ffe6b8',{n:9,st:ST.GLOW,k:5})}
 // the tables, sunk so you can reach them
 SPOTS.forEach((q,i)=>{I.at(q.x,TY,q.z,0,TS);table(I,{deck:i>0,...[{felt:29,rail:'#2b1610',wood:'#4a3626'},{felt:15,rail:'#17181c',wood:'#26282d'},{felt:13,rail:'#3a0d12',wood:'#2a1512'},{felt:14,rail:'#e9dfcf',wood:'#8a5f3a'}][i]});pendant(I,'#0f4a37',0,(H-TY)/TS);I.at(0,0,0,0,1);if(i)for(let n=0;n<5;n++){const a=q.a+(n+.5)*Math.PI*2/5,x=q.x+Math.sin(a)*1.34,z=q.z+Math.cos(a)*1.34;I.cyl(x,0,z,.27,.11,['','#5d0f19','#1b1a1e','#22507a'][i],{n:24,l:L.STUCCO,ru:4});I.cyl(x,.045,z,.276,.016,BR,{n:24,st:ST.GLOSS,open:1})}
  // its name, hung over it, turned to face the door
  I.at(q.x,0,q.z,q.a);for(const s of[-1,1])I.cyl(s*.78,3.34,.30,.006,H-3.34,BR,{n:5,st:ST.GLOSS,open:1});I.box(-1.08,2.76,.27,1.08,3.34,.31,'#14100f',L.WORDS,ST.GLOSS);for(const y of[2.755,3.335])I.box(-1.09,y,.265,1.09,y+.012,.32,BR,L.WORDS,ST.GLOSS);I.at(0,0,0,0,1);
  const b=UI.board(1024,272,2.10,.558,{order:3,depth:true,mip:true});b.m.position.set(q.x+Math.sin(q.a)*.318,3.05,q.z+Math.cos(q.a)*.318);b.m.rotation.y=q.a;b.m.visible=true;G.add(b.m);q.sb=b});
 // the name on the back wall, and the mark woven into the carpet
 {const y=2.42,q=UI.board(1600,700,3.5,1.531,{order:3,depth:true,mip:true});q.m.position.set(0,y,ZB-.06);q.m.rotation.y=Math.PI;q.m.visible=true;G.add(q.m);I.box(-1.92,y-.88,ZB-.05,1.92,y+.88,ZB-.015,'#120e0c',L.WORDS,ST.GLOSS);for(const o of[-.89,.87])I.box(-1.94,y+o,ZB-.055,1.94,y+o+.018,ZB-.01,BR,L.WORDS,ST.GLOSS);for(const x of[-1.94,1.922])I.box(x,y-.89,ZB-.055,x+.018,y+.888,ZB-.01,BR,L.WORDS,ST.GLOSS);I.box(-1.5,y+.96,ZB-.12,1.5,y+.99,ZB-.03,BR,L.WORDS,ST.GLOSS);I.box(-1.46,y+.95,ZB-.11,1.46,y+.96,ZB-.05,'#ffdca8',L.WORDS,ST.GLOW,5);
  const c=UI.board(900,900,1.75,1.75,{order:2,depth:true,mip:true});c.m.position.set(0,.027,1.55);c.m.rotation.x=-Math.PI/2;c.m.visible=true;G.add(c.m);LG.load().then(m=>{c.g.globalAlpha=.92;c.g.drawImage(LG.tint(m.hand,'#b9883c'),0,0,900,900);c.t.needsUpdate=true;LG.poster(q.g,1600,700);q.t.needsUpdate=true}).catch(()=>{})}
 // the case: everything there is to win, one shelf for every room
 I.box(-LX,.10,CZ-1.72,-LX+.05,2.72,CZ+1.72,'#171110',L.WORDS,ST.GLOSS);for(const z of[-1.74,1.74])I.box(-LX,.08,CZ+z-.03,-LX+.16,2.74,CZ+z+.03,BR,L.WORDS,ST.GLOSS);for(let r=0;r<6;r++)I.box(-LX,.10+r*.522-.012,CZ-1.72,-LX+(r&&r<6?.16:.17),.10+r*.522+.012,CZ+1.72,r===5||!r?BR:'#2a201a',L.WORDS,ST.GLOSS);for(let r=1;r<6;r++)I.box(-LX+.13,.10+r*.522-.022,CZ-1.66,-LX+.15,.10+r*.522-.014,CZ+1.66,'#ffe0b0',L.WORDS,ST.GLOW,5);
 // the keypad's stand
 {const q=SPOTS[3];I.at(q.x,0,q.z,q.a);I.box(-.06,0,1.66,.06,.34,1.76,'#17181c',L.WORDS,ST.GLOSS);I.at(0,0,0,0,1)}
 // two plants, one on each side of the view
 for(const s of[-1,1])I.model('plant',s*(LX-.75),0,ZF+.8,s,{s:1.55});
 CT.build(G,I,{LX,ZB,BR});
 const IM=mat({INT:1}),m=new THREE.Mesh(I.geo(),IM);m.layers.set(1);G.add(m);A.box(-LX-.3,-.6,ZF-.35,LX+4.7,-.02,ZB+.3,'#15171c');A.box(-LX-.3,H+.05,ZF-.35,LX+4.7,H+.5,ZB+.3,'#15171c');const e=new THREE.Mesh(A.geo(),mat({}));G.add(e);
 // the pieces themselves
 const by=[1,2,3,4,5].map(t=>Object.keys(ICE).filter(k=>ICE[k].t===t));CASE.by=by;by.forEach((l,r)=>l.forEach((id,i)=>{const g=iceGeo(id),c=isChain(id),q=new THREE.Mesh(g,IM);q.layers.set(1);const z=CZ-((i-(l.length-1)/2)*310+80)*.002;q.position.set(-LX+.12,.10+r*.522+(c?.372:.335),z);q.userData={c,z};if(c){q.rotation.set(0,Math.PI/2,0);q.scale.setScalar(.27)}else{q.rotation.set(.1,Math.PI/2,0);q.scale.setScalar(.215)}G.add(q);CASE.m.push(q);CASE.at[id]=[r,z]}));
 CASE.p=new Panel(1720,1306,3.44,2.61,-LX+.054,1.41,CZ,Math.PI/2);CASE.p.draw=drawCase;
 WR.p=new Panel(1024,1000,1.50,1.465,LX-.05,1.42,M1+1.05,-Math.PI/2);WR.p.draw=drawWear;
 {const q=SPOTS[3];KP.p=new Panel(600,860,.56,.80,q.x+Math.sin(q.a)*1.76,.60,q.z+Math.cos(q.a)*1.76,q.a,-.55)}KP.p.draw=drawKeys;
 sign=UI.board(640,112,1.0,.175,{order:19,depth:true,mip:true});G.add(sign.m);{const g=sign.g;rr(g,4,10,632,92,46,'rgba(10,10,12,.86)');tx(g,'Pull the trigger to sit down',320,68,38,'#ffe2a6')}sign.t.needsUpdate=true;G.visible=false;return G}
/* ---------- the case ---------- */
const CASE={p:null,m:[],at:{},by:[],ask:null,at0:0};
const count=id=>(st.ice||[]).filter(q=>q===id).length;
function drawCase(g){const S=500,R=1306;CASE.by.forEach((l,r)=>{const y0=R-r*261-14;tx(g,TABLES[r],22,y0-202,34,GOLD,'left');l.forEach((id,i)=>{const o=ICE[id],n=count(id),x=940+(i-(l.length-1)/2)*310,y=y0-76;tx(g,o.n+(n>1?'  x'+n:''),x,y+2,36,n?INK:'#c9bfb0','center',296);if(n){const a=CASE.ask===id;rr(g,x-124,y+12,248,54,27,a?'#c6402f':'#3a2f22');tx(g,a?'Sure?':'Sell '+short(pays(id)),x,y+50,32,a?'#fff':GOLD,'center',220);CASE.p.rect(x-130,y+4,260,66,()=>sell(id))}else tx(g,money(o.v),x,y+46,32,'#94897a','center',300)})});
 const own=Object.keys(ICE).filter(count).length;tx(g,own+' of '+Object.keys(ICE).length+' found',1696,60,34,GOLD,'right')}
// what somebody'll actually give you for it
const pays=id=>Math.round(ICE[id].v*.3/100)*100;
function sell(id){if(CASE.ask!==id){CASE.ask=id;CASE.at0=T;CASE.p.redraw();return}CASE.ask=null;const i=st.ice.indexOf(id);if(i<0)return;const l=st.ice.slice();l.splice(i,1);st.ice=l;st.bank+=pays(id);save();X.cash(ME.HW);UI.toast('+'+money(pays(id)),['You sold the '+ICE[id].n+'.'],2.6,'#7df0a0');refresh();reflect()}
/* ---------- the mirror, and what to put on ---------- */
const WR={p:null,l:{hat:0,suit:0,fur:0},c:null};
// type whatever you want to be called
const KB={on:false,s:'',m:''},KR=['1234567890','qwertyuiop','asdfghjkl','zxcvbnm_'];function drawKb(g){rr(g,0,0,1024,1000,44,CARD);tx(g,'Pick your username',512,76,46,GOLD);tx(g,KB.m||'Everybody at the table sees it, so don\'t use your real name.',512,122,28,KB.m?'#ff9a82':DIM,'center',940);rr(g,112,150,800,120,28,'#0d0b0b');tx(g,KB.s||'...',512,232,72,KB.s?INK:DIM,'center',740);
 KR.forEach((r,y)=>{const n=r.length,w=92,x0=512-n*w/2;[...r].forEach((c,i)=>{const x=x0+i*w,yy=300+y*108,C=KB.s.length?c:c.toUpperCase();rr(g,x+4,yy,w-8,98,20,BTN);tx(g,C,x+w/2,yy+66,50,INK);WR.p.rect(x,yy-4,w,106,()=>{if(KB.s.length<12){KB.s+=C;KB.m=''}WR.p.redraw()})})});
 const b=(x,w,t,c,f,k)=>{rr(g,x,756,w,110,30,c);tx(g,t,x+w/2,828,46,k||INK,'center',w-30);WR.p.rect(x-4,750,w+8,122,f)};b(60,210,'Delete',BTN,()=>{KB.s=KB.s.slice(0,-1);KB.m='';WR.p.redraw()});b(290,210,'Random',BTN,()=>{st.name=LK.rollName();KB.on=false;save();refresh()});b(520,180,'Back',BTN,()=>{KB.on=false;WR.p.redraw()});b(720,244,'Save','#e0b45a',()=>{if(KB.s.length<3)KB.m='Make it at least 3 letters.';else if(!LK.clean(KB.s))KB.m='Can\'t use that one. Try another.';else{st.name=KB.s;KB.on=false;save();X.cash(ME.HW)}refresh()},'#1a1206');
 tx(g,'3 to 12 letters or numbers',512,930,30,DIM)}
function drawWear(g){if(KB.on)return drawKb(g);rr(g,0,170,1024,640,44,CARD);tx(g,'Username',512,262,30,DIM);tx(g,st.name,512,360,84,INK,'center',900);rr(g,312,408,400,116,30,'#e0b45a');tx(g,'Change it',512,484,52,'#1a1206');WR.p.rect(300,396,424,140,()=>{KB.on=true;KB.s='';KB.m='';WR.p.redraw()});tx(g,money(st.bank||0),512,680,84,GOLD,'center',900);tx(g,'in the bank',512,730,30,DIM)}
function reflect(){if(!WR.c)return;LK.dress(WR.c,{h:WR.l.hat,s:WR.l.suit,f:WR.l.fur,i:LK.shine()},scene)}
const mq=(q,o)=>{o.copy(RI).multiply(q);o.set(o.x,-o.y,-o.z,o.w);return o.premultiply(RQ)},mp=(p,o)=>{toLo(p,o);o.x=2*LX-o.x;return toR(o.clone(),o)};
function mirror(ice){const c=WR.c;if(!c)return;toLo(ME.HW,t1);const on=ME.on&&Math.hypot(t1.x-LX,t1.z-MZ)<5.2;c.gone=!on;c.a.root.visible=on;if(c.hm)c.hm.visible=on;for(const g of c.gm||[])if(!on)g.m.visible=false;if(c.nt&&!on)c.nt.m.visible=false;if(!on)return;const H2=c.H;for(let i=0;i<2;i++){const s=ME.hands[1-i],d=H2[i];d.tracked=s.tracked;d.g=s.g;d.t=s.t;if(s.tracked){mp(s.last,d.last);mq(q1.copy(yq).multiply(s.q),d.q)}}
 AP.body(c.a,ME.k,mp(ME.HW,t2),mq(q1.copy(yq).multiply(ME.hq),q2),H2);if(!c.nt){c.nt=UI.board(512,112,.62,.136,{order:6,depth:true,mip:true});c.nt.m.layers.set(1);scene.add(c.nt.m)}if(c.nk!==st.name){c.nk=st.name;const g=c.nt.g;g.clearRect(0,0,512,112);let z=58;do g.font='700 '+z+'px '+UI.F;while(g.measureText(st.name).width>440&&--z>20);const w=g.measureText(st.name).width+70;g.fillStyle='rgba(8,9,12,.8)';g.beginPath();g.roundRect(256-w/2,12,w,88,44);g.fill();g.textAlign='center';g.fillStyle='#ffe2a6';g.fillText(st.name,256,76);c.nt.t.needsUpdate=true}c.nt.m.visible=true;c.nt.m.position.copy(t2);c.nt.m.position.y+=.30*ME.k;c.nt.m.lookAt(ME.HW);if(c.hm){c.hm.matrix.multiplyMatrices(c.a.skel.bones[c.hj].matrixWorld,c.a.skel.boneInverses[c.hj]);c.hm.matrixWorld.copy(c.hm.matrix)}ice(c,c.a,ME.k)}
/* ---------- four numbers ---------- */
let fr3=false;const KP={p:null};function drawKeys(g){rr(g,0,0,600,860,40,CARD);tx(g,code.length===4?'Tell your friends the same 4':'Pick any 4 numbers',300,56,36,GOLD,'center',540);for(let i=0;i<4;i++){rr(g,66+i*120,84,108,120,20,'#0d0b0b');if(code[i])tx(g,code[i],120+i*120,172,80,INK)}'123456789'.split('').concat(['','0','<']).forEach((d,i)=>{if(!d)return;const x=66+i%3*160,y=232+(i/3|0)*134;rr(g,x,y,148,122,26,BTN);if(d==='<'){g.strokeStyle=INK;g.lineWidth=9;g.lineCap='round';g.beginPath();g.moveTo(x+54,y+61);g.lineTo(x+100,y+61);g.moveTo(x+72,y+42);g.lineTo(x+52,y+61);g.lineTo(x+72,y+80);g.stroke()}else tx(g,d,x+74,y+84,64,INK);KP.p.rect(x-5,y-5,158,132,()=>{code=d==='<'?code.slice(0,-1):code.length<4?code+d:d;KP.p.redraw()})});['One cheater','3 cheats each'].forEach((t,i)=>{const on=fr3===!!i,x=66+i*240;rr(g,x,772,228,72,24,on?'#e0b45a':BTN);tx(g,t,x+114,819,34,on?'#1a1206':INK,'center',206);KP.p.rect(x-4,766,236,86,()=>{fr3=!!i;KP.p.redraw()})})}
export const getCode=()=>code,setCode=c=>{code=c;KP.p&&KP.p.redraw()};
function signs(){for(const q of SPOTS){const{g,t}=q.sb;g.clearRect(0,0,1024,272);tx(g,q.t,512,138,118,GOLD,'center',960);tx(g,q.k==='climb'?'Next up: '+TABLES[(st.lv||1)-1]:q.s,512,214,46,INK,'center',960);t.needsUpdate=true}}
export function refresh(){if(!G)return;for(const p of PANELS)p.redraw();signs()}
/* ---------- coming in ---------- */
export function place(p,q){P0.copy(p);RQ.copy(q);RI.copy(q).invert()}
export const tableAt=(i,o=V())=>toR(o.set(SPOTS[i].x,TY,SPOTS[i].z),o.clone());
export function solids(){const l=[],b=(x0,y0,z0,x1,y1,z1)=>{const a=toR(V(x0,y0,z0)),c=toR(V(x1,y1,z1));l.push([Math.min(a.x,c.x),a.y,Math.min(a.z,c.z),Math.max(a.x,c.x),c.y,Math.max(a.z,c.z),0])};b(CT.SX-.12,0,CT.TZ-.12,CT.SX+.12,CT.SY,CT.TZ+.12);b(-LX-1,-1,ZF-1,LX+1,0,ZB+1);b(-LX-1,H,ZF-1,LX+1,H+1,ZB+1);b(-LX-1,0,ZF-1,-LX+.05,H,ZB+1);b(LX-.05,0,ZF-1,LX+1,H,ZB+1);b(-LX-1,0,ZF-1,LX+1,H,ZF+.05);b(-LX-1,0,ZB-.02,LX+1,H,ZB+1);for(const q of SPOTS){b(q.x-.55,0,q.z-.80,q.x+.55,.24,q.z+.80);b(q.x-.80,0,q.z-.55,q.x+.80,.24,q.z+.55)}return l}
export async function start(sc){scene=sc;LK.ready();Object.assign(WR.l,st.look);LK.wearMine();const a=AP.makeActor({fur:'#4a3122',hand:'#6a5242',suit:'#14161b',cloth:1});a.root.traverse(o=>o.layers.set(1));sc.add(a.root);a.root.visible=false;WR.c={a,gm:[],hm:null,gone:true,H:[1,-1].map(s=>({arm:s,tracked:false,q:new THREE.Quaternion(),last:V(),t:0,g:0}))};reflect();refresh()}
export function enter(){G.visible=true;CT.reset();CASE.ask=null;Object.assign(WR.l,st.look);reflect();refresh();near=null}
export function leave(){G.visible=false;const c=WR.c;if(c){c.gone=true;c.a.root.visible=false;if(c.hm)c.hm.visible=false;for(const g of c.gm)g.m.visible=false}}
const yq=new THREE.Quaternion();
export function tick(dt,now,ice){if(!G||!G.visible)return;T=now;yq.setFromAxisAngle(Y,ME.yaw);for(const m of CASE.m){const s=Math.sin(now*.9+m.userData.z*2);if(!m.userData.c)m.rotation.y=Math.PI/2+s*.45;else m.rotation.y=Math.PI/2+s*.16}if(CASE.ask&&now-CASE.at0>4){CASE.ask=null;CASE.p.redraw()}
 if(!ME.on){sign.m.visible=false;return}mirror(ice);panels();CT.tick(dt,now,toR,toLo,RQ,used);toLo(ME.HW,t1);let b=null,bd=2.0;for(const q of SPOTS){const d=Math.hypot(t1.x-q.x,t1.z-q.z)-(q.k==='friends'?.8:0);if(d<bd){bd=d;b=q}}near=b;const ok=b&&(b.k!=='friends'||code.length===4);sign.m.visible=!!ok;if(!ok)return;sign.m.position.set(b.x,.62,b.z);sign.m.quaternion.copy(RI).multiply(q1.setFromAxisAngle(Y,Math.atan2(ME.HW.x-toR(t2.set(b.x,0,b.z),t3).x,ME.HW.z-t3.z)));
 for(let i=0;i<2;i++){const h=ME.hands[i];if(h.tracked&&h.t>.85&&!h.tq&&!used[i]){h.tq=1;press(h);HOOK.sit&&HOOK.sit(b.k,code,b.k==='friends'&&fr3);return}}}
export const dbg={PANELS,PANELS,WR,CASE,KP,toR,toLo,get near(){return near}};
