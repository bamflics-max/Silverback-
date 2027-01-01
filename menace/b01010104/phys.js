// What's solid, and moving with your arms. The movement follows Gorilla Tag's open-source GorillaLocomotion (MIT, Another Axiom), with the base plate's settings.
import * as THREE from './lib/three.module.min.js';
import * as C from './city.js';import {V,CITY} from './gfx.js';
export const K=2;                                   // how much bigger the city's numbers are than your room's
export const BALLS=[];                              // people: {x,y,z,r,on}
export const CARS=[];                               // {p,c,s,hx,hz,h,...} boxes that can turn
const Q={hit:false,d:0,nx:0,ny:1,nz:0,kind:0,car:null,ball:null};
const grid=new Map();export const DEEP=[];export const CAVE=-62;   // everything under the bank
export function buildSolid(){grid.clear();CITY.solid.forEach((b,i)=>{for(let x=Math.floor(b[0]/4);x<=Math.floor(b[3]/4);x++)for(let z=Math.floor(b[2]/4);z<=Math.floor(b[5]/4);z++){const k=x*4096+z;let l=grid.get(k);if(!l)grid.set(k,l=[]);l.push(i)}})}
let best,bnx,bny,bnz,bk,bc,bb;
function boxTest(px,py,pz,x0,y0,z0,x1,y1,z1,kind){const cx=px<x0?x0:px>x1?x1:px,cy=py<y0?y0:py>y1?y1:py,cz=pz<z0?z0:pz>z1?z1:pz;let dx=px-cx,dy=py-cy,dz=pz-cz;const d2=dx*dx+dy*dy+dz*dz;
 if(d2>1e-10){const d=Math.sqrt(d2);if(d<best){best=d;bnx=dx/d;bny=dy/d;bnz=dz/d;bk=kind;bc=bb=null;return true}return false}
 const a=px-x0,b=x1-px,c=py-y0,e=y1-py,f=pz-z0,g=z1-pz,m=Math.min(a,b,c,e,f,g);if(-m<best){best=-m;bnx=bny=bnz=0;if(m===a)bnx=-1;else if(m===b)bnx=1;else if(m===c)bny=-1;else if(m===e)bny=1;else if(m===f)bnz=-1;else bnz=1;bk=kind;bc=bb=null;return true}return false}
function groundY(x,z,y){if(y<-25)return CAVE;const i=Math.floor((x-C.X0)/3),j=Math.floor((z-C.Z0)/3);return C.square(i,j)?0:C.ROAD}
export {groundY};
export function nearest(px,py,pz,r,skip){best=r;let hit=false;
 if(py<-25){if(py-CAVE<best){best=py-CAVE;bnx=0;bny=1;bnz=0;bk=0;bc=bb=null;hit=true}for(const b of DEEP)if(px+r>b[0]&&px-r<b[3]&&py+r>b[1]&&py-r<b[4]&&pz+r>b[2]&&pz-r<b[5]&&boxTest(px,py,pz,b[0],b[1],b[2],b[3],b[4],b[5],0))hit=true}else{
 // the ground: road, pavement, and the kerb between them
 if(py-r<.2){if(py<0){const i=Math.floor((px-C.X0)/3),j=Math.floor((pz-C.Z0)/3);if(!C.square(i,j)){if(py-C.ROAD<best){best=py-C.ROAD;bnx=0;bny=1;bnz=0;bk=0;bc=bb=null;hit=true}for(const[u,v]of[[1,0],[-1,0],[0,1],[0,-1]])if(C.square(i+u,j+v)){const x0=C.X0+(i+u)*3,z0=C.Z0+(j+v)*3;if(boxTest(px,py,pz,x0,-1,z0,x0+3,0,z0+3,0))hit=true}}else if(py<best){best=py;bnx=0;bny=1;bnz=0;bk=0;bc=bb=null;hit=true}}
  else{const g=groundY(px,pz);if(py-g<best){best=py-g;bnx=0;bny=1;bnz=0;bk=0;bc=bb=null;hit=true}if(g<0){const i=Math.floor((px-C.X0)/3),j=Math.floor((pz-C.Z0)/3);for(const[u,v]of[[1,0],[-1,0],[0,1],[0,-1]])if(C.square(i+u,j+v)){const x0=C.X0+(i+u)*3,z0=C.Z0+(j+v)*3;if(boxTest(px,py,pz,x0,-1,z0,x0+3,0,z0+3,0))hit=true}}}}
 // buildings: real window ledges, trims and doors, minus the walls that are gone
 const BL=CITY.cell.get(Math.floor(px/16)*512+Math.floor(pz/16))||[];for(const b of BL){if(b.down)continue;const f=b.f;if(px+r<f.x0-.8||px-r>f.x1+.8||pz+r<f.z0-.8||pz-r>f.z1+.8||py-r>f.h+1)continue;const dx=px-b.x,dz=pz-b.z,lx=dx*b.c-dz*b.s,lz=dx*b.s+dz*b.c,t=b.t,h=t.hb;let w=false,rm=null;for(const q of b.rooms)if(lx>q.a[0]&&lx<q.a[3]&&py>q.a[1]&&py<q.a[4]&&lz>q.a[2]&&lz<q.a[5]){rm=q;break}
  if(rm){for(const q of rm.w)if(boxTest(lx,py,lz,q[0],q[1],q[2],q[3],q[4],q[5],2))w=true}else if(boxTest(lx,py,lz,h[0],h[1],h[2],h[3],h[4],h[5],0))w=true;
  const x0=Math.floor((lx-r)/2),x1=Math.floor((lx+r)/2),y0=Math.floor((py-r)/2),y1=Math.floor((py+r)/2),z0=Math.floor((lz-r)/2),z1=Math.floor((lz+r)/2);for(let a=x0;a<=x1;a++)for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++){const l=t.cells.get((a+64)*16384+(y+4)*128+z+64);if(!l)continue;for(const i of l){const q=t.boxes[i];if(b.gone[q[6]])continue;if(boxTest(lx,py,lz,q[0],q[1],q[2],q[3],q[4],q[5],0))w=true}}
  if(w){hit=true;const nx=bnx*b.c+bnz*b.s,nz=-bnx*b.s+bnz*b.c;bnx=nx;bnz=nz}}
 const gx0=Math.floor((px-r)/4),gx1=Math.floor((px+r)/4),gz0=Math.floor((pz-r)/4),gz1=Math.floor((pz+r)/4);for(let x=gx0;x<=gx1;x++)for(let z=gz0;z<=gz1;z++){const l=grid.get(x*4096+z);if(l)for(const i of l){const b=CITY.solid[i];if(b[7]!==undefined&&CITY.B[b[7]].down)continue;if(boxTest(px,py,pz,b[0],b[1],b[2],b[3],b[4],b[5],b[6]))hit=true}}
 }for(const c of CARS){if(!c.solid||c===skip)continue;const dx=px-c.p.x,dz=pz-c.p.z;if(dx*dx+dz*dz>(3.2+r)**2||py-r>c.p.y+2.2)continue;const lx=dx*c.cs-dz*c.sn,lz=dx*c.sn+dz*c.cs,y=py-c.p.y;let w=boxTest(lx,y,lz,-c.hx,.15,-c.hz,c.hx,c.h*.62,c.hz,1);if(boxTest(lx,y,lz,-c.hx*.82,c.h*.5,-c.hz*c.rb,c.hx*.82,c.h,c.hz*c.rf,1))w=true;if(w){hit=true;const nx=bnx*c.cs+bnz*c.sn,nz=-bnx*c.sn+bnz*c.cs;bnx=nx;bnz=nz;bc=c}}
 for(const s of BALLS){if(!s.on||s===skip)continue;const dx=px-s.x,dy=py-s.y,dz=pz-s.z,d2=dx*dx+dy*dy+dz*dz,m=s.r+best;if(d2>m*m||m<0)continue;const d=Math.sqrt(d2)||1e-4;best=d-s.r;bnx=dx/d;bny=dy/d;bnz=dz/d;bk=3;bc=null;bb=s;hit=true}
 Q.hit=hit;Q.d=best;Q.nx=bnx;Q.ny=bny;Q.nz=bnz;Q.kind=bk;Q.car=bc;Q.ball=bb;return Q}
export function carGap(c,p){const dx=p.x-c.p.x,dz=p.z-c.p.z,lx=Math.abs(dx*c.cs-dz*c.sn)-c.hx,lz=Math.abs(dx*c.sn+dz*c.cs)-c.hz,ly=Math.max(0,p.y-c.p.y-c.h);return Math.hypot(Math.max(0,lx),Math.max(0,lz),ly)}
/* a straight look through the city: what does it meet first? */
const RH={d:0,kind:'',b:null,i:-1,car:null,ball:null,p:V(),n:V()};
function slab(o,d,x0,y0,z0,x1,y1,z1,max){let t0=0,t1=max,ax=-1,sg=0;for(let k=0;k<3;k++){const p=k===0?o.x:k===1?o.y:o.z,v=k===0?d.x:k===1?d.y:d.z,a=k===0?x0:k===1?y0:z0,b=k===0?x1:k===1?y1:z1;if(Math.abs(v)<1e-8){if(p<a||p>b)return null;continue}let u=(a-p)/v,w=(b-p)/v,s=-1;if(u>w){const q=u;u=w;w=q;s=1}if(u>t0){t0=u;ax=k;sg=s}if(w<t1)t1=w;if(t0>t1)return null}return ax<0?null:[t0,ax,sg]}
const LO=V(),LD=V();
export function ray(o,d,max=200,skipCar,skipBall){RH.d=max;RH.kind='';RH.b=RH.car=RH.ball=null;const hitN=(x,y,z)=>RH.n.set(x,y,z);
 if(d.y<0){const t=(0-o.y)/d.y;if(t>0&&t<RH.d){const x=o.x+d.x*t,z=o.z+d.z*t,g=groundY(x,z);RH.d=g<0?(g-o.y)/d.y:t;RH.kind='ground';hitN(0,1,0)}}
 for(const b of CITY.B){if(b.down)continue;const f=b.f,h=slab(o,d,f.x0,0,f.z0,f.x1,b.t.H+.06,f.z1,RH.d);if(!h)continue;let p=o.x+d.x*h[0],y=o.y+d.y*h[0],z=o.z+d.z*h[0],t=h[0];
  const i=pieceAt(b,p,y,z);let t2=t;if(i<0){LO.set((o.x-b.x)*b.c-(o.z-b.z)*b.s,o.y,(o.x-b.x)*b.s+(o.z-b.z)*b.c);LD.set(d.x*b.c-d.z*b.s,d.y,d.x*b.s+d.z*b.c);const hb=b.t.hb,q=slab(LO,LD,hb[0],hb[1],hb[2],hb[3],hb[4],hb[5],RH.d);if(!q)continue;t2=q[0]}RH.d=t2;RH.kind='wall';RH.b=b;RH.i=i;hitN(h[1]===0?h[2]:0,h[1]===1?h[2]:0,h[1]===2?h[2]:0)}
 for(const b of CITY.solid){if(b[7]!==undefined&&CITY.B[b[7]].down)continue;const h=slab(o,d,b[0],b[1],b[2],b[3],b[4],b[5],RH.d);if(h){RH.d=h[0];RH.kind='thing';RH.b=null;hitN(h[1]===0?h[2]:0,h[1]===1?h[2]:0,h[1]===2?h[2]:0)}}
 if(o.y<-25){for(const b of DEEP){const h=slab(o,d,b[0],b[1],b[2],b[3],b[4],b[5],RH.d);if(h){RH.d=h[0];RH.kind='thing';RH.b=null;hitN(h[1]===0?h[2]:0,h[1]===1?h[2]:0,h[1]===2?h[2]:0)}}if(d.y<0){const t=(CAVE-o.y)/d.y;if(t<RH.d){RH.d=t;RH.kind='ground';hitN(0,1,0)}}}
 for(const c of CARS){if(!c.solid||c===skipCar)continue;const x=c.p.x-o.x,y=c.p.y+c.h*.5-o.y,z=c.p.z-o.z,t=x*d.x+y*d.y+z*d.z;if(t<0||t>RH.d+2)continue;const m=x*x+y*y+z*z-t*t;if(m>2.9)continue;const u=Math.max(.1,t-Math.sqrt(Math.max(0,2.9-m))*.8);if(u<RH.d){RH.d=u;RH.kind='car';RH.car=c;RH.ball=RH.b=null;hitN(-d.x,-d.y,-d.z)}}
 for(const s of BALLS){if(!s.on||s===skipBall)continue;const x=s.x-o.x,y=s.y-o.y,z=s.z-o.z,t=x*d.x+y*d.y+z*d.z;if(t<0||t>RH.d)continue;const m=x*x+y*y+z*z-t*t,r=s.r*1.15;if(m>r*r)continue;RH.d=Math.max(.05,t-r*.6);RH.kind='ball';RH.ball=s;RH.car=RH.b=null;hitN(-d.x,-d.y,-d.z)}
 RH.p.copy(o).addScaledVector(d,RH.d);return RH}
export function pieceAt(b,x,y,z){const dx=x-b.x,dz=z-b.z,lx=dx*b.c-dz*b.s,lz=dx*b.s+dz*b.c,t=b.t;let bi=-1,bd=1e9;for(let i=0;i<t.ps.length;i++){const p=t.ps[i];if(b.gone[i]||p.h<2)continue;const c=p.c,d=Math.max(Math.abs(c[1]-y)/p.h,Math.hypot(c[0]-lx,c[2]-lz)/p.w);if(d<.56&&d<bd){bd=d;bi=i}}return bi}
/* ---------- moving ---------- */
const GR=.34,MU=1;
export const ME={k:K,g:9.8*K,pos:V(0,0,0),yaw:0,vel:V(),ground:false,time:0,head:V(0,1.5,0),hq:new THREE.Quaternion(),adj:0,on:false,aligned:false,HW:V(),fly:null,hover:0,
 hands:['left','right'].map(s=>({side:s,arm:s==='left'?1:-1,local:V(0,0,0),q:new THREE.Quaternion(),cur:V(),last:V(),prev:V(),was:false,coll:false,kind:0,tracked:false,seen:false,tapAt:0,src:null,t:0,g:0,a:0,b:0,held:null,snap:0,vel:V()})),spawn:{pos:V(1.5,C.ROAD,31),yaw:Math.PI},onTap:null,D:null};
const hist=[...Array(24)].map(()=>V()),ht=new Float32Array(24);let hi=0;
export function dims(){const k=K,R=Math.min(.8,Math.max(.22,GR+ME.adj));ME.R=R;ME.D={rHand:.05*k,rHead:.15*k,rBody:.15*k,drop:(R-.15)*k,maxArm:1.5*k,unstick:k,velLimit:.4*k,maxJump:6.5*k,jump:1.1,window:8/72}}
const BW=V(),TMP=V(),MOVE=V(),TR=V(),ST=V(),AVG=V(),CP=V(),F1=[V(),V()],CAST={hit:false,pos:V(),kind:0,car:null,ball:null};
export function toWorld(l,o){const c=Math.cos(ME.yaw),s=Math.sin(ME.yaw),k=K;return o.set(ME.pos.x+k*(l.x*c+l.z*s),ME.pos.y+k*l.y,ME.pos.z+k*(-l.x*s+l.z*c))}
export function placeAround(H){const c=Math.cos(ME.yaw),s=Math.sin(ME.yaw),k=K,l=ME.head;ME.pos.set(H.x-k*(l.x*c+l.z*s),H.y-k*l.y,H.z-k*(-l.x*s+l.z*c))}
function pushOut(p,r,ph){const q=nearest(p.x,p.y,p.z,r);if(!q.hit)return false;const u=Math.min(r-q.d+.001,.6);ME.pos.x+=q.nx*u;ME.pos.y+=q.ny*u;ME.pos.z+=q.nz*u;if(ph){const v=ME.vel.x*q.nx+ME.vel.y*q.ny+ME.vel.z*q.nz;if(v<0){ME.vel.x-=q.nx*v;ME.vel.y-=q.ny*v;ME.vel.z-=q.nz*v;if(-v>ME.hitV)ME.hitV=-v}if(q.ny>.55)ME.ground=true}return true}
function settle(ph){const D=ME.D,H=ME.HW;for(let i=0;i<6;i++){toWorld(ME.head,H);if(pushOut(H,D.rHead,ph))continue;BW.set(H.x,H.y-D.drop,H.z);if(pushOut(BW,D.rBody,ph))continue;BW.set(H.x,H.y-D.drop*.5,H.z);if(pushOut(BW,D.rBody,ph))continue;break}}
function body(x,y,z,ph){const l=Math.hypot(x,y,z),n=Math.min(40,Math.max(1,Math.ceil(l/(.3*ME.D.rHead))));for(let i=0;i<n;i++){ME.pos.x+=x/n;ME.pos.y+=y/n;ME.pos.z+=z/n;settle(ph)}}
function cast(a,m,r,skip){const l=m.length(),n=Math.min(40,Math.max(1,Math.ceil(l/(r*.4))));let q;CAST.hit=false;for(let i=1;i<=n;i++){CP.copy(a).addScaledVector(m,i/n);q=nearest(CP.x,CP.y,CP.z,r,skip);if(q.hit){for(let t=0;t<4&&q.hit;t++){const u=r-q.d+.0005;CP.x+=q.nx*u;CP.y+=q.ny*u;CP.z+=q.nz*u;CAST.kind=q.kind;CAST.car=q.car;CAST.ball=q.ball;q=nearest(CP.x,CP.y,CP.z,r,skip)}CAST.hit=true;CAST.pos.copy(CP);return CAST}}CAST.pos.copy(CP);q=nearest(CP.x,CP.y,CP.z,r+.003,skip);if(q.hit){CAST.hit=true;CAST.kind=q.kind;CAST.car=q.car;CAST.ball=q.ball}return CAST}
function target(h,o){toWorld(h.local,o);const d=o.distanceTo(ME.HW),m=ME.D.maxArm;if(d>m)o.sub(ME.HW).multiplyScalar(m/d).add(ME.HW);return o}
const skipOf=h=>h.held&&(h.held.ball||h.held.car)||null;
function fromHead(h){target(h,h.cur);cast(ME.HW,TMP.subVectors(h.cur,ME.HW),ME.D.rHand,skipOf(h));h.last.copy(CAST.pos);h.prev.copy(h.cur);h.was=h.coll=false}
export function unstick(){toWorld(ME.head,ME.HW);for(const h of ME.hands)if(h.tracked){fromHead(h);h.seen=true}else{h.seen=false;h.was=h.coll=false}}
export function align(){dims();TMP.set(0,0,-1).applyQuaternion(ME.hq);ME.yaw=ME.spawn.yaw-Math.atan2(TMP.x,TMP.z);ME.HW.set(ME.spawn.pos.x,ME.spawn.pos.y+ME.R*K+.02,ME.spawn.pos.z);placeAround(ME.HW);ME.vel.set(0,0,0);hist.forEach(v=>v.set(0,0,0));settle(false);unstick();ME.aligned=true}
export function turn(d){toWorld(ME.head,ME.HW);ME.yaw+=d;placeAround(ME.HW);unstick()}
export function step(dt){const D=ME.D,H=ME.hands,G=ME.g;ME.time+=dt;ST.copy(ME.pos);ME.ground=false;ME.hitV=0;
 if(ME.fly){ME.vel.lerp(ME.fly,1-Math.exp(-dt*4.5))}else if(ME.hover>0){ME.vel.multiplyScalar(Math.exp(-dt*2.2));ME.vel.y-=1.2*dt}else ME.vel.y-=G*dt;
 body(ME.vel.x*dt,ME.vel.y*dt,ME.vel.z*dt,true);
 if(ME.ground){const s=Math.hypot(ME.vel.x,ME.vel.z),c=MU*G*dt,f=s>c?(s-c)/s:0;ME.vel.x*=f;ME.vel.z*=f}
 toWorld(ME.head,ME.HW);
 for(let i=0;i<2;i++){const h=H[i];h.coll=false;F1[i].set(0,0,0);if(!h.tracked){h.seen=false;h.was=false;continue}if(!h.seen){fromHead(h);h.seen=true}target(h,h.cur);if(ME.fly){h.last.copy(h.cur);h.was=false;continue}TR.subVectors(h.cur,h.last);TR.y-=2*G*dt*dt;if(cast(h.last,TR,D.rHand,skipOf(h)).hit){if(h.was)F1[i].subVectors(h.last,h.cur);else F1[i].subVectors(CAST.pos,h.cur);ME.vel.set(0,0,0);ME.hover=0;h.coll=true;h.kind=CAST.kind}}
 MOVE.copy(F1[0]).add(F1[1]);if((H[0].coll||H[0].was)&&(H[1].coll||H[1].was))MOVE.multiplyScalar(.5);if(MOVE.lengthSq()>0)body(MOVE.x,MOVE.y,MOVE.z,false);
 toWorld(ME.head,ME.HW);
 for(const h of H){if(!h.tracked)continue;target(h,h.cur);if(ME.fly){h.last.copy(h.cur);continue}TR.subVectors(h.cur,h.last);if(cast(h.last,TR,D.rHand,skipOf(h)).hit){h.last.copy(CAST.pos);h.coll=true;h.kind=CAST.kind}else h.last.copy(h.cur)}
 const v=hist[hi];v.set((ME.pos.x-ST.x)/dt,(ME.pos.y-ST.y)/dt,(ME.pos.z-ST.z)/dt);ht[hi]=dt;let j=hi,ts=0;hi=(hi+1)%24;AVG.set(0,0,0);for(let i=0;i<24&&ts<D.window-1e-4;i++){const w=ht[j];if(!w)break;AVG.addScaledVector(hist[j],w);ts+=w;j=(j+23)%24}AVG.multiplyScalar(1/Math.max(ts,D.window));
 if((H[0].coll||H[1].coll)&&AVG.length()>D.velLimit&&!ME.fly){ME.vel.copy(AVG).multiplyScalar(D.jump);const s=ME.vel.length();if(s>D.maxJump)ME.vel.multiplyScalar(D.maxJump/s)}
 for(const h of H){if(h.coll&&h.cur.distanceTo(h.last)>D.unstick&&!cast(ME.HW,TMP.subVectors(h.cur,ME.HW),D.rHand*.9,skipOf(h)).hit){h.last.copy(h.cur);h.coll=false}const sp=h.cur.distanceTo(h.prev)/dt/K;if(h.coll&&!h.was&&sp>.25&&ME.time-h.tapAt>.07){h.tapAt=ME.time;ME.onTap&&ME.onTap(h,sp)}h.vel.subVectors(h.cur,h.prev).multiplyScalar(1/dt);h.prev.copy(h.cur);h.was=h.coll}
 toWorld(ME.head,ME.HW);if(ME.HW.y<-6&&ME.HW.y>-30||Math.abs(ME.HW.x)>290||Math.abs(ME.HW.z)>290)ME.aligned=false}
