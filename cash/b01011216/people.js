// everybody in Miami who isn't you: walking, filming, chasing your money, riding with you
import * as THREE from './lib/three.module.min.js';import {V,U,S as ST,L,Many,Join,mat,part} from './gfx.js';import * as W from './world.js';import {C} from './city.js';import {crowd as makeCrowd,CLIP,NF,lin} from './ape.js';import {ME,K,BALLS,CARS,nearest} from './phys.js';import * as X from './fx.js';import * as T from './cars.js';
const rnd=X.rnd,Y=V(0,1,0),t1=V(),t2=V(),t3=V(),q1=new THREE.Quaternion(),q2=new THREE.Quaternion(),m1=new THREE.Matrix4(),e1=new THREE.Euler();
const FUR=['#3a2a20','#211d1c','#5a3c28','#7c5e40','#31353f','#96764f','#4c271c','#18171a','#6a4c38','#463a34'].map(lin);
const SH=['#f2eee4','#17181c','#e8577f','#1f9fb0','#f2c14a','#2b3f8f','#c9302c','#7a58c4','#3f9a58','#ff8a4a','#e9dcc0','#3a3d45'].map(h=>{const c=lin(h);return[c.x,c.y,c.z]});
export const P=[],NW=74,NS=84;export let mesh=null;let phones=null;export const TALK={n:0};export const HOOK={bill:null};
let PATH=[];const at=(p,s,v)=>{s=((s%p.len)+p.len)%p.len;let i=0;while(s>p.L[i+1])i++;const a=p.p[i],b=p.p[(i+1)%p.p.length],u=(s-p.L[i])/(p.L[i+1]-p.L[i]);v.set(a[0]+(b[0]-a[0])*u,0,a[1]+(b[1]-a[1])*u);return Math.atan2(b[0]-a[0],b[1]-a[1])};
const floor=(x,z,y=1.5)=>{const g=W.groundY(x,z,y);return g<-3?0:g};
function mk(i){const b={x:0,y:-99,z:0,r:.36,on:false},p={i,p:V(0,-99,0),yaw:0,st:'off',clip:'idle',fr:rnd(NF),from:0,bl:1,sz:1.28+((i*7)%6)*.045,ball:b,v:V(),spin:V(),q:new THREE.Quaternion(),t:0,said:-99,look:0,off:0,dir:1,rate:1};b.npc=p;BALLS.push(b);P.push(p);const f=FUR[i%FUR.length],u=mesh.userData;u.col.array.set([f.x,f.y,f.z,0],i*4);const c=SH[(i*5+((i/12)|0))%SH.length];u.sh.array.set([c[0],c[1],c[2],i%9===4?0:i%5===1?2:i%4===2?3:1],i*4);if(i%3===0){u.wear[i]=2;u.tint.set(SH[(i*7+2)%SH.length],i*3)}return p}
export async function build(scene){const n=NW+NS;mesh=await makeCrowd(n);scene.add(mesh,mesh.userData.farMesh);mesh.layers.set(1);mesh.userData.farMesh.layers.set(1);for(const h of mesh.children)h.layers.set(1);PATH=C.walks.map(w=>{const L=[0];for(let i=0;i<w.p.length;i++)L.push(L[i]+Math.hypot(w.p[(i+1)%w.p.length][0]-w.p[i][0],w.p[(i+1)%w.p.length][1]-w.p[i][1]));let a=[1e9,1e9,-1e9,-1e9];for(const q of w.p)a=[Math.min(a[0],q[0]),Math.min(a[1],q[1]),Math.max(a[2],q[0]),Math.max(a[3],q[1])];return{p:w.p,L,len:L[w.p.length],b:a,c:w.c}});
 for(let i=0;i<n;i++){const p=mk(i);if(i<NW){if(i%4===0)p.seatr=true;respawn(p,true)}}
 const J=new Join(64);J.box(-.035,-.075,-.006,.035,.075,.006,'#15161a',L.WORDS,ST.GLOSS);J.quad([-.031,-.068,-.0075].map((v,k)=>k===0?-v:v),[-.031,-.068,-.0075],[-.031,.068,-.0075],[.031,.068,-.0075],[0,0,-1],[[.03,.03],[.03,.03],[.03,.03],[.03,.03]],'#bfe4ff',L.WORDS,ST.GLOW,5);phones=new Many(J.geo(),40);phones.m.layers.set(1);scene.add(phones.m)}
// a spare person for a job: shopkeeper, crew, dancer
let spare=NW;export function hire(role,x,y,z,yaw,clip='idle',o={}){if(spare>=NW+NS)return null;const p=P[spare++];p.role=role;p.p.set(x,y,z);p.yaw=p.yaw0=yaw;p.home=[x,y,z];set(p,'job');setClip(p,clip);p.base=clip;p.ball.on=o.ball!==false;const u=mesh.userData;if(o.shirt){const c=lin(o.shirt);u.sh.array.set([c.x,c.y,c.z,o.ty||1],p.i*4)}if(o.fur){const c=lin(o.fur);u.col.array.set([c.x,c.y,c.z,0],p.i*4)}u.wear[p.i]=o.hat||0;if(o.hat&&o.hatc){const c=lin(o.hatc);u.tint.set([c.x,c.y,c.z],p.i*3)}if(o.sz)p.sz=o.sz;return p}
export function setClip(p,c,f){if(c===p.clip)return;p.from=CLIP[p.clip]+((Math.floor(p.fr)%NF)+NF)%NF;p.clip=c;p.bl=0;p.fr=f??rnd(NF)}
const CL={walk:'walk',idle:'idle',talk:'talk',film:'film',run:'run',fetch:'run',pick:'grab',cheer:'cheer',dodge:'run',fly:'flail',down:'flail',hands:'hands',cower:'cower'};
export function set(p,s){if(p.st===s)return;p.st=s;p.t=0;if(CL[s])setClip(p,CL[s])}
export function respawn(p,first){const H=ME.HW;p.q.identity();p.tum=false;p.ball.on=true;p.role=p.role&&p.role!=='fan'?p.role:null;p.tgt=null;if(p.seatr&&C.seats.length){for(let k=0;k<12;k++){const s=C.seats[Math.random()*C.seats.length|0];const d=Math.hypot(s[0]-H.x,s[1]-H.z);if(d>(first?0:30)&&d<150&&!P.some(q=>q!==p&&q.seat===s)){p.seat=s;p.p.set(s[0],s[2]-.38,s[1]);const q=C.seats.find(t=>t!==s&&Math.hypot(t[0]-s[0],t[1]-s[1])<1.8);p.yaw=q?Math.atan2(q[0]-s[0],q[1]-s[1]):Math.PI/2;p.st='';set(p,'talk');return true}}}
 p.seat=null;let b=null;for(let k=0;k<18;k++){const q=PATH[Math.random()*PATH.length|0],dx=Math.max(q.b[0]-H.x,0,H.x-q.b[2]),dz=Math.max(q.b[1]-H.z,0,H.z-q.b[3]);if(Math.hypot(dx,dz)>120)continue;const s=rnd(q.len);at(q,s,t1);const d=Math.hypot(t1.x-H.x,t1.z-H.z);if(d<(first?6:46)||d>130)continue;b=[q,s];break}if(!b){p.st='off';p.p.y=-99;p.ball.on=false;p.t=0;return false}p.path=b[0];p.s=b[1];p.dir=Math.random()<.5?1:-1;p.off=rnd(1.1,-1.1);p.sp=rnd(1.5,.95);p.yaw=at(p.path,p.s,t1)+(p.dir<0?Math.PI:0);p.p.set(t1.x+Math.cos(p.yaw)*p.off,0,t1.z-Math.sin(p.yaw)*p.off);p.p.y=floor(p.p.x,p.p.z);p.st='';set(p,'walk');return true}
export function speak(p,cat,ch=1){const T=U.uT.value;if(!p||T-p.said<3||TALK.n>2||p.p.distanceTo(ME.HW)>26)return 0;t1.copy(p.p);t1.y+=.9;const v=X.say(cat,t1,ch);if(v){p.said=T;TALK.n++;setTimeout(()=>TALK.n--,v.d*1000)}return v}
// something worth looking at just happened
export function wow(pos,r,n=4,cat='see',st='film'){let k=0;for(const p of P.filter(p=>(p.st==='walk'||p.st==='film'&&p.t>2)&&!p.role).sort((a,b)=>a.p.distanceToSquared(pos)-b.p.distanceToSquared(pos))){if(p.p.distanceTo(pos)>r||k>=n)break;set(p,st);p.hold=rnd(7,3.5);if(k===0&&cat)setTimeout(()=>speak(p,cat,.8),200);k++}return k}
export function scatterFrom(pos,r){for(const p of P){if(p.role||p.st==='off'||p.st==='fly')continue;if(p.p.distanceTo(pos)<r){p.dg=t2.copy(pos).clone();set(p,'run')}}}
// money on the ground: who wants it
export function rain(pos,n){let k=0;for(const p of P.filter(p=>!p.role&&['walk','film','cheer','pick','talk','idle'].includes(p.st)).sort((a,b)=>a.p.distanceToSquared(pos)-b.p.distanceToSquared(pos))){const d=p.p.distanceTo(pos);if(d>34||k>=n)break;p.tgt=V(pos.x+rnd(2.2,-2.2),0,pos.z+rnd(2.2,-2.2));p.seat=null;set(p,'fetch');if(k<2)setTimeout(()=>speak(p,'rain',.9),k*900);k++}return k}
export function toss(p,v){if(p.role&&p.role!=='guard')return;p.v.copy(v);p.spin.set(rnd(5,-5),rnd(3,-3),rnd(5,-5));p.tum=true;p.seat=null;set(p,'fly')}
function slide(p,dx,dz){p.p.x+=dx;p.p.z+=dz;const y=p.p.y+.55;for(let k=0;k<2;k++){const q=nearest(p.p.x,y,p.p.z,.34,p.ball);if(!q.hit||q.ny>.7||q.ny<-.6)break;const u=.34-q.d;p.p.x+=q.nx*u;p.p.z+=q.nz*u}const g=floor(p.p.x,p.p.z,p.p.y+.7);p.p.y+=(g-p.p.y)*.3}
const turnTo=(p,a,dt,r=6)=>{let d=a-p.yaw;while(d>Math.PI)d-=6.2832;while(d<-Math.PI)d+=6.2832;p.yaw+=d*Math.min(1,dt*r)};
export const faceMe=(p,dt)=>turnTo(p,Math.atan2(ME.HW.x-p.p.x,ME.HW.z-p.p.z),dt);
export function walkTo(p,x,z,dt,sp=2.2){t2.set(x-p.p.x,0,z-p.p.z);const d=t2.length();if(d<.25)return true;turnTo(p,Math.atan2(t2.x,t2.z),dt,8);const v=Math.min(sp,d*3);slide(p,t2.x/d*v*dt,t2.z/d*v*dt);return d<.5}
const RATE={walk:26,run:46,idle:9,talk:13,film:10,cheer:22,hands:12,cower:12,flail:26,wave:16,dance:16,dj:16,sit:9,lean:8,grab:26};
export function tick(dt,eye,fw){const u=mesh.userData,A=u.im.array,F=u.fm.array,M=u.an.array,me=ME.car;
 for(const p of P){const i=p.i*16;p.t+=dt;p.bl=Math.min(1,p.bl+dt*6);p.fr+=dt*RATE[p.clip]*(p.clip==='walk'?(p.sp||1.2)/1.2:1)*p.rate;const d=p.p.distanceTo(eye);
  if(p.st==='off'){if(p.i<NW&&p.t>1){p.t=0;respawn(p)}A[i+5]=A[i+4]=A[i+6]=F[i+5]=F[i+4]=F[i+6]=0;for(let j=0;j<12;j++)A[i+j]=F[i+j]=0;continue}
  if(!p.role&&d>142){respawn(p);continue}
  if(me&&!p.role&&!['fly','down','dodge'].includes(p.st)&&d<16&&Math.abs(me.vf)>4){const dx=p.p.x-me.p.x,dz=p.p.z-me.p.z,f=(dx*me.sn+dz*me.cs)*Math.sign(me.vf),s=dx*me.cs-dz*me.sn;if(f>0&&f<Math.abs(me.vf)*.55+3&&Math.abs(s)<1.9){p.dg=V(me.cs*Math.sign(s||1),0,-me.sn*Math.sign(s||1));p.seat=null;set(p,'dodge');speak(p,'hey',.7)}}
  switch(p.st){
   case'walk':{p.s+=p.dir*p.sp*dt;const a=at(p.path,p.s,t1)+(p.dir<0?Math.PI:0);turnTo(p,a,dt,5);t3.set(t1.x+Math.cos(a)*p.off,0,t1.z-Math.sin(a)*p.off);const ox=t3.x-p.p.x,oz=t3.z-p.p.z,q=Math.hypot(ox,oz);if(q>.02){const v=Math.min(q,p.sp*dt*1.7);p.p.x+=ox/q*v;p.p.z+=oz/q*v}const g=floor(p.p.x,p.p.z);p.p.y+=(g-p.p.y)*Math.min(1,dt*9);if(d<9&&Math.random()<dt*.03)speak(p,'idle',.8);break}
   case'talk':if(d<8&&Math.random()<dt*.04)speak(p,'idle',.8);break;
   case'film':case'cheer':case'idle':faceMe(p,dt);if(p.t>(p.hold||5))rejoin(p);break;
   case'run':{t2.subVectors(p.p,p.dg||eye).setY(0).normalize();turnTo(p,Math.atan2(t2.x,t2.z),dt,8);slide(p,Math.sin(p.yaw)*4.6*dt,Math.cos(p.yaw)*4.6*dt);if(p.t>4.5)rejoin(p);break}
   case'dodge':{const k=Math.max(0,1-p.t*1.6);p.p.x+=p.dg.x*6.5*k*dt;p.p.z+=p.dg.z*6.5*k*dt;const g=floor(p.p.x,p.p.z);p.p.y=g+Math.sin(Math.min(1,p.t*1.7)*3.14)*.5;if(p.t>1.1)rejoin(p);break}
   case'fetch':if(walkTo(p,p.tgt.x,p.tgt.z,dt,5.2)||p.t>7){set(p,'pick');p.hold=rnd(5,3)}break;
   case'pick':if(Math.random()<dt*3&&HOOK.bill)HOOK.bill(p);if(p.t>p.hold){set(p,Math.random()<.6?'cheer':'film');p.hold=rnd(4,2)}break;
   case'hands':case'cower':if(p.hold&&p.t>p.hold)rejoin(p);break;
   case'fly':{p.v.y-=13*dt;p.p.addScaledVector(p.v,dt);e1.set(p.spin.x*dt,p.spin.y*dt,p.spin.z*dt);p.q.premultiply(q1.setFromEuler(e1));const g=floor(p.p.x,p.p.z,p.p.y+1);if(p.p.y<=g){p.p.y=g;if(Math.abs(p.v.y)>3){p.v.y*=-.35;p.v.x*=.6;p.v.z*=.6}else{set(p,'down')}}const q=nearest(p.p.x,p.p.y+.5,p.p.z,.34,p.ball);if(q.hit&&!q.ball&&q.ny<.6){p.p.x+=q.nx*(.34-q.d);p.p.z+=q.nz*(.34-q.d);const w=p.v.x*q.nx+p.v.z*q.nz;if(w<0){p.v.x-=1.4*w*q.nx;p.v.z-=1.4*w*q.nz}}break}
   case'down':p.q.slerp(q2.identity(),Math.min(1,dt*3));if(p.t>1.4){p.q.identity();p.tum=false;if(p.role){set(p,'job')}else{p.dg=ME.HW.clone();set(p,'run');speak(p,'hey',.6)}}break;
  }
  p.ball.x=p.p.x;p.ball.y=p.p.y+.52;p.ball.z=p.p.z;
  // draw: close up or simple
  const s=p.sz,far=d>17,O=far?F:A,N=far?A:F;for(let j=0;j<12;j++)N[i+j]=0;q1.setFromAxisAngle(Y,p.yaw+(p.turn||0));if(p.tum)q1.premultiply(p.q);t1.copy(p.p);if(p.tum)t1.y+=.35;m1.compose(t1,q1,t2.set(s,s,s));m1.toArray(O,i);N[i+12]=O[i+12];N[i+13]=O[i+13];N[i+14]=O[i+14];M[p.i*4]=p.from;M[p.i*4+1]=CLIP[p.clip]+((Math.floor(p.fr)%NF)+NF)%NF;M[p.i*4+2]=p.bl;M[p.i*4+3]=0;
  if(d<60&&!p.car)T.shade(p.p.x,p.p.y,p.p.z,0,.42*s*.8,.42*s*.8,.5);
  if(p.clip==='film'&&d<44){const c=Math.cos(p.yaw),q=Math.sin(p.yaw),x=-.155*s,z=.47*s;phones.put(p.p.x+x*c+z*q,p.p.y+.66*s,p.p.z-x*q+z*c,p.yaw,1.25)}}
 phones.done();u.pack(eye,fw);mesh.visible=true}
export function rejoin(p){if(p.role){set(p,'job');setClip(p,p.base);return}if(p.seatr&&!p.path){respawn(p);return}let b=1e9;for(const q of PATH){if(Math.max(q.b[0]-p.p.x,0,p.p.x-q.b[2])+Math.max(q.b[1]-p.p.z,0,p.p.z-q.b[3])>40)continue;for(let s=0;s<q.len;s+=5){at(q,s,t1);const d=Math.hypot(t1.x-p.p.x,t1.z-p.p.z);if(d<b){b=d;p.s=s;p.path=q}}}if(b>200){respawn(p);return}p.sp=p.sp||1.2;p.dir=p.dir||1;p.off=p.off||0;set(p,'walk')}
