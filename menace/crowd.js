// the people: walking, gossiping, putting their hands up, running for it
import * as THREE from './lib/three.module.min.js';import {V,U,CITY} from './gfx.js';import * as C from './city.js';
import {crowd as makeCrowd,CLIP,NF,lin} from './ape.js';import {ME,K,BALLS,nearest,groundY,toWorld} from './phys.js';import * as X from './fx.js';
const rnd=X.rnd,Y=V(0,1,0),o=new THREE.Object3D(),t1=V(),t2=V(),q1=new THREE.Quaternion();
const PATH=[[[-8,25],[-8,-25],[-40,-25],[-40,25]],[[8,25],[8,-25],[40,-25],[40,25]],[[-50,-35],[50,-35],[50,35],[-50,35]]].map(p=>{const L=[0];for(let i=0;i<4;i++)L.push(L[i]+Math.hypot(p[(i+1)%4][0]-p[i][0],p[(i+1)%4][1]-p[i][1]));return{p,L,len:L[4]}});
const at=(P,s,v)=>{s=((s%P.len)+P.len)%P.len;let i=0;while(s>P.L[i+1])i++;const a=P.p[i],b=P.p[(i+1)%4],u=(s-P.L[i])/(P.L[i+1]-P.L[i]);v.set(a[0]+(b[0]-a[0])*u,0,a[1]+(b[1]-a[1])*u);return Math.atan2(b[0]-a[0],b[1]-a[1])};
const FUR=['#4a3122','#2b2523','#6b4a30','#8a6a48','#3a3f4a','#a88a63','#5a2f22','#1e1c20','#7a5a44','#54463c'].map(lin);
export const P=[];export let mesh;export const TALK={n:0};const SPOTS=[[20.6,5.2,1.57],[22.4,5.2,-1.57],[27.3,13.6,1.3],[29,13.9,-1.8],[-23.9,-12,1.6],[-22.3,-12,-1.6],[-11.2,-25,.6],[33,6,2.6]];
export let heat={v:0};
const size=i=>K*(.94+((i*7)%5)*.035);
export async function build(scene,n=26){mesh=await makeCrowd(n+1);scene.add(mesh);const u=mesh.userData;
 for(let i=0;i<n;i++){const b={x:0,y:0,z:0,r:.40,on:true},p={i,p:V(),yaw:0,st:'walk',clip:'walk',fr:rnd(NF),from:CLIP.walk,bl:1,sz:size(i),ball:b,v:V(),spin:V(),q:new THREE.Quaternion(),t:0,cash:10+(rnd(14)|0)*5,die:0,said:-99,seen:-1,voice:null,home:null};b.npc=p;BALLS.push(b);P.push(p);const f=FUR[i%FUR.length];u.col.array.set([f.x,f.y,f.z,0],i*4);respawn(p,i)}
 // the statue the city put up of its favourite
 const s=n*16,sc=K*1.9;o.position.set(24,CITY.plinth-.12,9);o.rotation.set(0,Math.PI,0);o.scale.setScalar(sc);o.updateMatrix();o.matrix.toArray(u.im.array,s);u.col.array.set([.32,.21,.09,1],n*4);u.an.array.set([CLIP.hero,CLIP.hero,1,0],n*4);CITY.solid.push([23.5,CITY.plinth,8.6,24.5,CITY.plinth+.75*sc,9.4,1]);u.col.needsUpdate=true}
export function respawn(p,i=p.i,far=false){p.die=0;p.ball.on=true;p.q.identity();p.v.set(0,0,0);p.cash=10+(rnd(14)|0)*5;p.seen=-1;p.held=null;
 if(i<SPOTS.length&&!far){const s=SPOTS[i];p.home=s;p.p.set(s[0],groundY(s[0],s[1]),s[1]);p.yaw=s[2];set(p,i===6||i===7?'idle':'talk')}
 else{p.home=null;p.path=PATH[i%5<2?0:i%5<4?1:2];p.dir=i%2?1:-1;p.off=rnd(.55,-.55);for(let k=0;k<12;k++){p.s=rnd(p.path.len);at(p.path,p.s,p.p);if(!far||p.p.distanceTo(ME.HW)>34)break}p.yaw=at(p.path,p.s,p.p)+(p.dir<0?Math.PI:0);set(p,'walk')}}
const CL={walk:'walk',idle:'idle',talk:'talk',hands:'hands',cower:'cower',run:'run',held:'flail',fly:'flail',down:'flail',wave:'wave',stop:'idle'};
export function set(p,st){if(p.st===st)return;p.st=st;p.t=0;const c=CL[st];if(c!==p.clip){p.from=CLIP[p.clip]+Math.floor(p.fr)%NF;p.clip=c;p.bl=0;p.fr=rnd(NF)}}
export function speak(p,cat,chance=1){const T=U.uT.value;if(T-p.said<2.2||TALK.n>3||p.p.distanceTo(ME.HW)>30)return;t1.copy(p.p);t1.y+=.9;const v=X.say(cat,t1,chance);if(v){p.said=T;p.voice=v;TALK.n++;setTimeout(()=>{TALK.n--;p.voice=null},v.d*1000)}}
export function scare(pos,r,hard=false){heat.v=Math.min(1,heat.v+(hard?.5:.2));for(const p of P){if(p.die||['held','fly','down'].includes(p.st))continue;const d=p.p.distanceTo(pos);if(d<r){p.danger=t2.copy(pos).clone();if(p.st!=='run'){set(p,Math.random()<.12?'cower':'run');setTimeout(()=>p.die||speak(p,'panic',.6),rnd(700))}p.t=0}}}
export function ash(p,delay=0){if(p.die)return;if(p.held){p.held.held=null;p.held=null}p.die=U.uT.value+delay;p.ball.on=false;setTimeout(()=>{t1.copy(p.p);t1.y+=.7;for(let i=0;i<26;i++)X.puff(t1.x+rnd(.5,-.5),t1.y+rnd(.7,-.6),t1.z+rnd(.5,-.5),rnd(1.5,-.4),rnd(1.2,.1),rnd(1,-.6),rnd(2.6,1.4),rnd(.13,.05),2)},delay*1000+120)}
export function knock(pos,r,pow){for(const p of P){if(p.die||p.st==='held')continue;const d=p.p.distanceTo(pos);if(d<r){t1.subVectors(p.p,pos).setY(0).normalize().multiplyScalar(pow*(1-d/r*.6));t1.y=pow*.55*(1-d/r*.5);hurl(p,t1)}}}
export function hurl(p,v){p.v.copy(v);p.spin.set(rnd(7,-7),rnd(4,-4),rnd(7,-7));p.air=0;set(p,'fly')}
function slide(p,dx,dz){p.p.x+=dx;p.p.z+=dz;const g=groundY(p.p.x,p.p.z),r=.42;for(let k=0;k<2;k++){const q=nearest(p.p.x,g+.62,p.p.z,r,p.ball);if(!q.hit||q.ny>.8)break;const u=r-q.d;p.p.x+=q.nx*u;p.p.z+=q.nz*u;p.bump=true}p.p.y+=(groundY(p.p.x,p.p.z)-p.p.y)*.3}
export function tick(dt,T,eye,aims,vil){heat.v=Math.max(0,heat.v-dt*.02);const u=mesh.userData,A=u.im.array,M=u.an.array;
 for(const p of P){p.t+=dt;p.bl=Math.min(1,p.bl+dt*5);const i=p.i;
  if(p.die){if(T>p.die+14){respawn(p,i,true)}else{M[i*4+3]=p.die;put(p,A,M);continue}}
  const d=p.p.distanceTo(eye);let aimed=false;if(d<15&&!['held','fly','down'].includes(p.st))for(const a of aims){t1.copy(p.p);t1.y+=.7;t1.sub(a.o);const l=t1.length();if(l<13&&t1.dot(a.d)/l>(l<4?.86:.955)){aimed=true;break}}
  if(aimed){if(p.st!=='hands'){set(p,'hands');speak(p,'hands')}p.t=0;heat.v=Math.max(heat.v,.12)}
  const face=(x,z,k=6)=>{const w=Math.atan2(x-p.p.x,z-p.p.z);let e=w-p.yaw;e=Math.atan2(Math.sin(e),Math.cos(e));p.yaw+=e*Math.min(1,dt*k);return e};
  switch(p.st){
   case'walk':{const sp=1.9*(.9+(i%4)*.07);p.s+=sp*dt*p.dir;const w=at(p.path,p.s,t1)+(p.dir<0?Math.PI:0),nx=Math.cos(w),nz=-Math.sin(w);t1.x+=nx*p.off;t1.z+=nz*p.off;slide(p,(t1.x-p.p.x)*Math.min(1,dt*6),(t1.z-p.p.z)*Math.min(1,dt*6));face(p.p.x+Math.sin(w),p.p.z+Math.cos(w),5);p.fr+=sp*dt/(1.82*p.sz/K)*NF;
    if(d<8.5&&p.seen!==vil&&!aimed){p.seen=vil;if(heat.v>.3){p.danger=eye.clone();set(p,'run');speak(p,'panic',.7)}else if(Math.random()<.5){set(p,vil===0?'wave':'stop');speak(p,'see'+vil)}}break}
   case'wave':case'stop':face(eye.x,eye.z);p.fr+=dt*NF*.5;if(p.t>3.6||heat.v>.5)set(p,heat.v>.5?'run':'walk'),p.danger=eye.clone();break;
   case'talk':case'idle':p.fr+=dt*NF*(p.st==='talk'?.28:.2);if(d<14&&p.t>4+i%3*3){p.t=0;speak(p,'idle',.35)}if(d<6&&p.seen!==vil){p.seen=vil;speak(p,heat.v>.3?'panic':'see'+vil);if(heat.v>.3){p.danger=eye.clone();set(p,'run')}}break;
   case'hands':face(eye.x,eye.z,8);p.fr+=dt*NF*.35;if(p.t>2.6){p.danger=eye.clone();set(p,'run');speak(p,'panic',.4)}break;
   case'cower':p.fr+=dt*NF*.3;if(p.t>6)set(p,'run');break;
   case'run':{const sp=6.2;if(!p.danger)p.danger=eye.clone();const ax=p.p.x-p.danger.x,az=p.p.z-p.danger.z;if(p.hd===undefined||p.bump||p.t<.05){let w=Math.atan2(ax,az);if(p.bump)w=p.yaw+(Math.random()<.5?1:-1)*rnd(1.9,.7);p.hd=w;p.bump=false}const e=face(p.p.x+Math.sin(p.hd),p.p.z+Math.cos(p.hd),7);slide(p,Math.sin(p.yaw)*sp*dt*(1-Math.min(.7,Math.abs(e)*.4)),Math.cos(p.yaw)*sp*dt*(1-Math.min(.7,Math.abs(e)*.4)));p.fr+=sp*dt/(3.3*p.sz/K)*NF;
    if(Math.abs(p.p.x)>50.6||Math.abs(p.p.z)>35.6){p.p.x=Math.max(-50.5,Math.min(50.5,p.p.x));p.p.z=Math.max(-35.5,Math.min(35.5,p.p.z));p.bump=true}
    if(p.t>7&&(d>16||p.t>12)){p.hd=undefined;if(!p.path){p.path=PATH[i%3];p.dir=1;p.off=0}let b=1e9;for(let s=0;s<p.path.len;s+=3){at(p.path,s,t1);const q=t1.distanceTo(p.p);if(q<b){b=q;p.s=s}}set(p,'walk')}break}
   case'held':{const h=p.held;p.fr+=dt*NF*.9;if(!h){hurl(p,V());break}t1.copy(h.last);p.p.set(t1.x,t1.y-.62*p.sz*.5-.25,t1.z);p.yaw+=dt*.6;break}
   case'fly':{p.air+=dt;p.v.y-=17*dt;const n=Math.max(1,Math.ceil(p.v.length()*dt/.3));for(let k=0;k<n;k++){p.p.addScaledVector(p.v,dt/n);const q=nearest(p.p.x,p.p.y+.55,p.p.z,.45,p.ball);if(q.hit){const w=p.v.x*q.nx+p.v.y*q.ny+p.v.z*q.nz,e=Math.min(.6,.45-q.d);p.p.x+=q.nx*e;p.p.y+=q.ny*e;p.p.z+=q.nz*e;if(w<0){p.v.x-=q.nx*w*1.35;p.v.y-=q.ny*w*1.35;p.v.z-=q.nz*w*1.35;p.v.multiplyScalar(.72);p.spin.multiplyScalar(.6);if(w<-6){X.thump(p.p,{g:.7,f:150,f2:60,d:.16,ref:6});X.burst(t1.copy(p.p).setY(p.p.y+.3),5,1.8,.5,.5,0)}if(q.ny>.6&&p.v.length()<2.6)set(p,'down')}}}
    p.fr+=dt*NF;q1.setFromEuler(new THREE.Euler(p.spin.x*dt,p.spin.y*dt,p.spin.z*dt));p.q.premultiply(q1);if(p.p.y<-8||p.air>14)respawn(p,i,true);break}
   case'down':{p.fr+=dt*4;const g=nearest(p.p.x,p.p.y+.4,p.p.z,.7,p.ball);if(!g.hit){p.v.set(0,0,0);set(p,'fly');p.air=0;break}if(p.t>1.6){p.q.slerp(q1.identity(),Math.min(1,dt*7));if(p.t>2.3){p.q.identity();p.danger=eye.clone();if(p.p.y>1){p.v.set(Math.sin(p.yaw)*5,6,Math.cos(p.yaw)*5);p.spin.set(0,0,0);set(p,'fly');p.air=0}else set(p,'run')}}break}}
  p.voice&&p.voice.move(p.p);M[i*4+3]=0;put(p,A,M)}
 u.im.needsUpdate=u.an.needsUpdate=true}
function put(p,A,M){const i=p.i;o.position.copy(p.p);o.quaternion.copy(p.q);o.scale.setScalar(p.sz);if(p.st==='fly'||p.st==='down'||p.st==='held'){t2.set(0,.3*p.sz,0);o.position.add(t2).sub(t2.applyQuaternion(p.q))}q1.setFromAxisAngle(Y,p.yaw);o.quaternion.multiply(q1);o.updateMatrix();o.matrix.toArray(A,i*16);const f=CLIP[p.clip]+((Math.floor(p.fr)%NF)+NF)%NF;M[i*4]=p.from;M[i*4+1]=f;M[i*4+2]=p.bl;const b=p.ball;b.x=p.p.x;b.y=p.p.y+.36*p.sz;b.z=p.p.z}
