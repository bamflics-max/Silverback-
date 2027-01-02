// real money in your hands: fan it, roll it down your arm, build a sleeve of bricks, riffle it, throw it all
import * as THREE from './lib/three.module.min.js';import {V,U,G,Many,Join,L,S as ST,WHITE} from './gfx.js';import {ME} from './phys.js';import {APE,SIDE} from './ape.js';import * as X from './fx.js';import * as PE from './people.js';import {st,give,fans,money,save} from './state.js';import * as UI from './ui.js';import * as W from './world.js';
const rnd=X.rnd,cl=W.clamp,t1=V(),t2=V(),t3=V(),t4=V(),t5=V(),Y=V(0,1,0),m1=new THREE.Matrix4(),q1=new THREE.Quaternion(),q2=new THREE.Quaternion(),FN=150;
export const ML=28,NB=44,NS=84;const BL=.172,BW=.0735,TH=.00085,SL=.0092; // how long and wide a bill is, how thick, how thick a slice of brick
let bill=null,slab=null,one=null,buzz=()=>{};export const setBuzz=f=>buzz=f;
// every bill sits a little crooked, always the same way
const JT=[...Array(128)].map((_,i)=>{const r=W.rng(i*7+3);return[r()-.5,r()-.5,r()-.5,r()]});
export function build(scene){
 // a bill: long way is x, printed face up, sagging at both ends (how much is up to whoever draws it)
 const J=new Join(128),n=8,F=[.004,.996,.006,.420],B=[.004,.996,.431,.846],C=[255,255,255];for(const s of[1,-1]){const b=J.n,T=s>0?F:B;for(let i=0;i<=n;i++){const u=i/n,x=u-.5,y=-4*x*x,nx=8*x*.25,l=Math.hypot(nx,1),U0=s>0?T[0]+(T[1]-T[0])*u:T[1]-(T[1]-T[0])*u;for(const z of[-.5,.5])J.v(x,y+s*.004,z,nx/l*s,s/l,0,U0,z<0?T[2]:T[3],C,ML,ST.LIT)}for(let i=0;i<n;i++){const a=b+i*2;if(s>0)J.x.push(a,a+1,a+3,a,a+3,a+2);else J.x.push(a,a+3,a+1,a,a+2,a+3)}}
 bill=new Many(J.geo(),NB*2+FN);bill.m.layers.set(1);scene.add(bill.m);
 // a slice of a brick: bills standing on their long edge. z is how thick, y is up off the arm
 const K=new Join(64),q=(a,b,c,d,nn,u0,u1,v0,v1)=>K.quad(a,b,c,d,nn,[[u0,v1],[u1,v1],[u1,v0],[u0,v0]],C,ML,ST.LIT);
 q([-.5,0,.5],[.5,0,.5],[.5,1,.5],[-.5,1,.5],[0,0,1],F[0],F[1],F[2],F[3]);q([.5,0,-.5],[-.5,0,-.5],[-.5,1,-.5],[.5,1,-.5],[0,0,-1],B[0],B[1],B[2],B[3]);
 q([-.5,1,.5],[.5,1,.5],[.5,1,-.5],[-.5,1,-.5],[0,1,0],.02,.5,.926,.998);for(const s of[-1,1])q([s*.5,0,s*.5],[s*.5,0,-s*.5],[s*.5,1,-s*.5],[s*.5,1,s*.5],[s,0,0],.02,.22,.926,.998);
 K.quad([-.085,1.012,.52],[.085,1.012,.52],[.085,1.012,-.52],[-.085,1.012,-.52],[0,1,0],[[.002,.919],[.002,.855],[.010,.855],[.010,.919]],C,ML,ST.LIT);
 slab=new Many(K.geo(),NS*2);slab.m.layers.set(1);scene.add(slab.m);const O=new Join(64);bundle(O,0,0,0,1,.43,.21);one=new Many(O.geo(),220);one.m.layers.set(1);scene.add(one.m);one.a.iA.array.fill(1);bill.a.iA.array.fill(1);slab.a.iA.array.fill(1)}
// one banded bundle: long way is z, printed side is y
function bundle(J,x,y,z,l,w,t){const C=[255,255,255],F=[.004,.996,.006,.420],B=[.004,.996,.431,.846],X0=x-w/2,X1=x+w/2,Y0=y-t/2,Y1=y+t/2,Z0=z-l/2,Z1=z+l/2,q=(a,b,c,d,n,T)=>J.quad(a,b,c,d,n,T,C,ML,ST.LIT);
 q([X0,Y1,Z1],[X1,Y1,Z1],[X1,Y1,Z0],[X0,Y1,Z0],[0,1,0],[[F[0],F[2]],[F[0],F[3]],[F[1],F[3]],[F[1],F[2]]]);q([X1,Y0,Z1],[X0,Y0,Z1],[X0,Y0,Z0],[X1,Y0,Z0],[0,-1,0],[[B[0],B[2]],[B[0],B[3]],[B[1],B[3]],[B[1],B[2]]]);
 const e0=.926,e1=.998;q([X1,Y0,Z1],[X1,Y0,Z0],[X1,Y1,Z0],[X1,Y1,Z1],[1,0,0],[[.02,e1],[.6,e1],[.6,e0],[.02,e0]]);q([X0,Y0,Z0],[X0,Y0,Z1],[X0,Y1,Z1],[X0,Y1,Z0],[-1,0,0],[[.02,e1],[.6,e1],[.6,e0],[.02,e0]]);q([X0,Y0,Z1],[X1,Y0,Z1],[X1,Y1,Z1],[X0,Y1,Z1],[0,0,1],[[.3,e1],[.6,e1],[.6,e0],[.3,e0]]);q([X1,Y0,Z0],[X0,Y0,Z0],[X0,Y1,Z0],[X1,Y1,Z0],[0,0,-1],[[.3,e1],[.6,e1],[.6,e0],[.3,e0]]);
 const g=.006*l,a=X0-g,b=X1+g,c=Y0-g,d=Y1+g,m=z-.085*l,n=z+.085*l,v0=.854,v1=.920;q([a,d,n],[b,d,n],[b,d,m],[a,d,m],[0,1,0],[[0,v1],[.25,v1],[.25,v0],[0,v0]]);q([b,c,n],[a,c,n],[a,c,m],[b,c,m],[0,-1,0],[[.25,v1],[.5,v1],[.5,v0],[.25,v0]]);q([b,c,n],[b,c,m],[b,d,m],[b,d,n],[1,0,0],[[0,v1],[0,v0],[.012,v0],[.012,v1]]);q([a,c,m],[a,c,n],[a,d,n],[a,d,m],[-1,0,0],[[0,v0],[0,v1],[.012,v1],[.012,v0]])}
// six bundles in a block, the size the old pile was built for
export function block(){const J=new Join(256);for(let i=0;i<6;i++)bundle(J,(i%2-.5)*.455,((i>>1)-1)*.256,((i*7)%3-1)*.012,1,.44,.25);return J.geo()}
/* ---------- the arm, as a road for money ---------- */
const bone=(n,o)=>APE.B[n].getWorldPosition(o);const A=[0,1].map(()=>({P:[V(),V(),V(),V()],L:[0,0,0,0],palm:V(),f:V(),n:V(),len:0}));
function armOf(i){const a=A[i],s=SIDE[i===0?'L':'R'],k=ME.k,h=ME.hands[i];bone(s.ha,a.P[1]);bone(s.fo,a.P[2]);bone(s.up,a.P[3]);a.f.set(0,1,0).applyQuaternion(APE.B[s.ha].getWorldQuaternion(q1));a.palm.copy(APE.B[s.ha].userData.palm).applyQuaternion(q1);a.P[0].copy(a.P[1]).addScaledVector(a.f,.115*k);a.L[0]=0;for(let j=1;j<4;j++)a.L[j]=a.L[j-1]+a.P[j].distanceTo(a.P[j-1]);a.len=a.L[3]-.05*k;return a}
const R0=[.020,.036,.050,.062];
// where you are s along it, from the palm: the spot, which way the road goes, which way is up
function spot(a,s,o,tan,up){const k=ME.k;s=cl(s,0,a.len);let j=s<a.L[1]?0:s<a.L[2]?1:2;const u=(s-a.L[j])/Math.max(1e-4,a.L[j+1]-a.L[j]);o.lerpVectors(a.P[j],a.P[j+1],u);tan.subVectors(a.P[j+1],a.P[j]).normalize();
 // soften the corner at the wrist and the elbow
 const d1=(s-a.L[j])/(.05*k),d2=(a.L[j+1]-s)/(.05*k);if(d1<1&&j>0){t5.subVectors(a.P[j],a.P[j-1]).normalize();tan.lerp(t5,.5*(1-d1)).normalize()}else if(d2<1&&j<2){t5.subVectors(a.P[j+2],a.P[j+1]).normalize();tan.lerp(t5,.5*(1-d2)).normalize()}
 // money lies on top of your arm, whichever way you turn it. in the palm it lies on the palm
 up.copy(Y).addScaledVector(tan,-tan.y);const steep=up.length();up.addScaledVector(a.palm,(j===0?1.1*Math.max(0,a.palm.y+.25):.25)+Math.max(0,.45-steep)*2);up.addScaledVector(tan,-up.dot(tan)).normalize();o.addScaledVector(up,(R0[j]+(R0[j+1]-R0[j])*u)*k);return o}
function nearest(a,p){let b=0,bd=1e9;for(let j=0;j<3;j++){t1.subVectors(a.P[j+1],a.P[j]);const l=t1.lengthSq(),u=cl(t2.subVectors(p,a.P[j]).dot(t1)/l,0,1),d=t2.copy(a.P[j]).addScaledVector(t1,u).distanceTo(p);if(d<bd){bd=d;b=a.L[j]+u*(a.L[j+1]-a.L[j])}}nearest.d=bd;return b}
/* ---------- what's in each hand ---------- */
export const H=[null,null];const eng=[null,null];
export const start=i=>{H[i]={n:0,m:'stack',f:0,s:new Float32Array(NB),v:new Float32Array(NB),go:new Float32Array(NB),M:0,Mw:0,fi:new Float32Array(NS),fv:new Float32Array(NS),t:0};return H[i]};
export const value=c=>!c?0:c.m==='brick'?Math.max(1,Math.round(c.M/9))*1000:1000;
export const spread=c=>!c?0:c.m==='fan'?c.f:c.m==='roll'?cl((c.top||0)/(.30*ME.k),0,1):c.m==='brick'?cl(c.M/40,.3,1.6):0;
const at=V();export function holdAt(i,o){const h=ME.hands[i],k=ME.k;q1.setFromAxisAngle(Y,ME.yaw).multiply(h.q);return o.set(0,-.02,-.055).multiplyScalar(k).applyQuaternion(q1).add(h.last)}
// is this hand about to touch the money in the other one
export function close(i){const c=H[1-i];if(!c||H[i])return false;const p=ME.hands[i].last,k=ME.k;if(c.m==='roll'||c.m==='brick'){nearest(A[1-i],p);return nearest.d<.19*k}return holdAt(1-i,at).distanceTo(p)<(.17+.10*c.f)*k}
export const busy=i=>!!H[i]||!!eng[i];
const tick1=(h,p,g=.13)=>{X.noise(p,{g,f:4600+rnd(1400),f2:2300,d:.028,type:'bandpass',q:1.3,ref:2})};
function tip(n,l,t=5){if((st.fx||0)>=n)return;st.fx=n;save();setTimeout(()=>UI.toast('Flex',l,t,'#7df0a0'),500)}
export function touch(i){const c=H[1-i],h=ME.hands[i];if(!c||!close(i))return false;const o=1-i,a=A[o],s=nearest(a,h.last);eng[i]={o,r0:V().subVectors(h.last,ME.hands[o].last),s0:s,f0:c.f,m:c.m==='stack'?null:c.m};buzz(h,.5,30);X.noise(h.last,{g:.2,f:3000,f2:1400,d:.07,type:'bandpass',q:1.4,ref:2});return true}
/* ---------- every frame ---------- */
let wowT=0,phT=0;export function tick(dt,now){const k=ME.k;bill.n=slab.n=0;for(let i=0;i<2;i++){const h=ME.hands[i],p=h.pv||(h.pv=V());p.multiplyScalar(Math.exp(-dt*7));if(h.vel.lengthSq()>p.lengthSq())p.copy(h.vel);h.flat=0;if(H[0]||H[1])armOf(i)}
 for(let i=0;i<2;i++){const e=eng[i];if(!e)continue;const h=ME.hands[i],c=H[e.o],ho=ME.hands[e.o];if(!c||!h.tracked||h.g<.35||H[i]){eng[i]=null;if(c&&c.m==='roll')c.free=now;continue}const a=A[e.o],s=nearest(a,h.last);
  // which way are you pulling
  if(!e.m){t1.subVectors(h.last,ho.last).sub(e.r0);t2.subVectors(a.P[2],a.P[1]).normalize();const al=t1.dot(t2),la=t3.copy(t1).addScaledVector(t2,-al).length();if(al>.045*k&&al>la*.8){e.m=c.m=h.t>.5?'brick':'roll';c.top=s;c.s.fill(0);c.M=0;c.mx=0}else if(la>.045*k&&la>=al*.8)e.m=c.m='fan'}
  if(e.m==='fan'){t1.subVectors(h.last,ho.last).sub(e.r0);const f=cl(e.f0+(t1.length()-.03*k)/(.17*k)*(e.f0>.6?-.9:1),0,1);setFan(c,f,ho)}
  if(e.m==='roll'){if(h.t>.6&&c.m==='roll'&&s>.05*k){e.m=c.m='brick';c.M=0}else{c.top=s;c.free=0;h.flat=ho.flat=1;let q=0;for(let j=0;j<NB;j++){const g=s*(j/(NB-1)),d=(g-c.s[j])*Math.min(1,dt*22),o0=Math.floor(c.s[j]/(.012*k));c.s[j]+=d;c.v[j]=0;if(Math.floor(c.s[j]/(.012*k))!==o0)q++}c.rt=(c.rt||0)-dt;if(q>2&&c.rt<0){c.rt=.03;tick1(h,h.last);buzz(h,.28,10);buzz(ho,.18,10)}}}
  if(e.m==='brick'){h.flat=ho.flat=1;const mx=Math.min(NS,Math.floor(Math.min(s+.03*k,a.len)/(SL*k)),9*Math.max(1,Math.floor(st.cash/1000)));if(h.t>.3){if(mx>c.M){c.at=(c.at||0)+dt*95;while(c.at>1&&c.M<mx){c.at--;c.fi[c.M]=.9;c.fv[c.M]=0;c.M++;if(c.M%9===1){X.thump(h.last,{g:.28,f:190,f2:90,d:.07,ref:2});tick1(h,h.last,.25);buzz(h,.6,26);buzz(ho,.5,26)}}}else if(mx<c.M-2&&mx<(c.mx||99))c.M=Math.max(6,mx);c.mx=mx}}}
 for(let i=0;i<2;i++){const c=H[i];if(!c)continue;const h=ME.hands[i],a=A[i],o=ME.hands[1-i];c.t+=dt;q1.setFromAxisAngle(Y,ME.yaw).multiply(h.q);
  if(c.m==='stack')stackAt(i);
  if(c.m==='roll'){h.flat=1;if(c.free)slide(c,a,dt,now,h);let mxs=0;for(let j=0;j<NB;j++)mxs=Math.max(mxs,c.s[j]);c.top=mxs;drawRoll(c,a);if(c.free&&mxs<.02*k&&now-c.free>.5){c.m='stack';c.top=0}}
  else if(c.m==='brick'){h.flat=1;riffle(c,a,dt,o,1-i,now);drawBrick(c,a)}
  else if(c.m==='fan'){if(c.f<.03&&!eng[1-i])c.m='stack';else drawFan(c,i,h,dt)}
  // swipe your other hand across it and it goes flying
  if((c.m==='stack'||c.m==='fan')&&!H[1-i]&&!eng[1-i]&&o.tracked&&o.g<.4&&st.cash>=20){holdAt(i,at);const d=at.distanceTo(o.last);t1.subVectors(o.vel,h.vel);const sp=t1.length();if(d<(.15+.08*c.f)*k&&sp>1.1*k){c.sw=(c.sw||0)+sp*dt/(.030*k);t1.normalize();while(c.sw>1&&st.cash>=20){c.sw--;t2.copy(t1);t2.y=Math.max(t2.y,.12);fly(at.x+rnd(.03,-.03),at.y+rnd(.03,-.03),at.z+rnd(.03,-.03),t2.x*rnd(5.6,3)+rnd(.6,-.6),t2.y*3+rnd(2.8,1.4),t2.z*rnd(5.6,3)+rnd(.6,-.6));give(-20);c.sn=(c.sn||0)+1;tick1(h,at,.22);buzz(o,.4,16);buzz(h,.25,12)}c.sr=(c.sr||0)-1;if(c.sn>4&&now>(c.sc||0)){c.sc=now+.8;t3.copy(ME.HW).addScaledVector(t1.setY(0).normalize(),3*k);t3.y=W.groundY(t3.x,t3.z,ME.HW.y);const q=PE.rain(t3,3+(c.sn>>3));fans(q*5+4);tip(4,['That\'s how you make it rain.'],3)}}else if(d>.3*k)c.sw=0}
  // money phone
  t1.copy(ME.HW);t2.set(i===0?-1:1,0,0).applyQuaternion(t4q.setFromAxisAngle(Y,ME.yaw).multiply(ME.hq));t1.addScaledVector(t2,.13*k);if(c.m==='stack'&&holdAt(i,at).distanceTo(t1)<.17*k){c.ph=(c.ph||0)+dt;if(c.ph>.7&&now>phT){phT=now+9;const q=PE.wow(ME.HW,14,4,'see','film');fans(30+q*14);UI.toast('Money phone',['+'+(30+q*14)+' followers'],2.2,'#7df0a0');buzz(h,.5,60)}}else c.ph=0;
  // people notice
  const sp=spread(c);if(sp>.45&&!ME.car&&now>wowT){wowT=now+2.6;const q=PE.wow(ME.HW,15,2+Math.round(sp*3),Math.random()<.5?'ice':'see','film');if(q){const w=Math.round(q*(7+sp*12));fans(w)}}}
 air(dt,now);bill.done();slab.done()}
export const begin=()=>{one.n=0},end=()=>one.done();
const t4q=new THREE.Quaternion();
function setFan(c,f,h){const a=Math.floor(c.f*26),b=Math.floor(f*26);c.f=f;if(a!==b){tick1(h,h.last,.16);buzz(h,.22,9);if(b>18)tip(2,['Now wave it around. Trigger sends them flying.','Next time pull up your arm, not sideways.'],6)}}
// tip your arm and they let go one by one
function slide(c,a,dt,now,h){const k=ME.k;let q=0,all=true;for(let j=0;j<NB;j++){const s=c.s[j];spot(a,s,t1,t2,t3);const g=t2.y; // >0: the elbow end is higher, so it runs to your hand
  const lo=0,hi=a.L[2]-.02*k;let ac=0;const was=c.go[j];if(g>.30)c.go[j]=Math.max(c.go[j],0)||now+j*.022;else if(g<-.38)c.go[j]=Math.min(c.go[j],0)||-(now+(NB-1-j)*.022);else c.go[j]=Math.abs(c.v[j])<.05*k?0:c.go[j];
  if(c.go[j]>0&&now>c.go[j])ac=-(g+.05)*7*k;else if(c.go[j]<0&&now>-c.go[j])ac=(-g+.05)*7*k;if(ac)c.v[j]+=ac*dt;else c.v[j]*=Math.exp(-dt*9);c.v[j]=cl(c.v[j],-1.5*k,1.5*k);const o=Math.floor(s/(.05*k));c.s[j]+=c.v[j]*dt;if(c.s[j]<lo){if(c.v[j]<-.2*k)q++;c.s[j]=lo;c.v[j]=0}if(c.s[j]>hi){if(c.v[j]>.2*k)q++;c.s[j]=hi;c.v[j]=0}if(Math.floor(c.s[j]/(.05*k))!==o)q+=.34}
 c.rt=(c.rt||0)-dt;if(q>.3&&c.rt<0){c.rt=.022;tick1(h,h.last,.12);buzz(h,.3,10);c.rn=(c.rn||0)+1;if(c.rn>24)tip(3,['Next: pull up your arm with the trigger','held too. That lays down whole bricks.'],6)}}
// a matrix from: across, up, along
function basis(ax,up,al,p,sx,sy,sz){const e=m1.elements;e[0]=ax.x*sx;e[1]=ax.y*sx;e[2]=ax.z*sx;e[3]=0;e[4]=up.x*sy;e[5]=up.y*sy;e[6]=up.z*sy;e[7]=0;e[8]=al.x*sz;e[9]=al.y*sz;e[10]=al.z*sz;e[11]=0;e[12]=p.x;e[13]=p.y;e[14]=p.z;e[15]=1;return m1}
const pp=V(),pt=V(),pu=V(),px=V();
function rot(v,w,a){const c=Math.cos(a),s=Math.sin(a),x=v.x,y=v.y,z=v.z;v.set(x*c+w.x*s,y*c+w.y*s,z*c+w.z*s);w.set(w.x*c-x*s,w.y*c-y*s,w.z*c-z*s)}
function drawRoll(c,a){const k=ME.k,bw=BW*k;for(let j=0;j<NB;j++){const s=c.s[j];let ht=0;for(let q=0;q<NB;q++)if(q!==j){const d=Math.abs(c.s[q]-s);if(d<bw&&(q>j))ht+=1-d/bw}spot(a,s+.004*k,pp,pt,pu);px.crossVectors(pu,pt).normalize();const J=JT[j],fl=Math.min(1,s/(.06*k));rot(px,pt,J[0]*.16*(.5+.5*fl));
  const lift=Math.min(1,Math.abs(c.v[j])/(.5*k));rot(pt,pu,-.10*fl-lift*.35*(c.v[j]>0?-1:1));pp.addScaledVector(pu,(ht*TH*1.15+lift*.012*(1+J[3]))*k).addScaledVector(px,J[1]*.008*k);bill.mat(basis(px,pu,pt,pp,BL*k,(.006+.020*fl+J[3]*.003)*k,bw))}}
function drawFan(c,i,h,dt){const k=ME.k,N=34,sg=i===0?1:-1;// q1 is your hand
 pu.set(0,.30,-1).normalize().applyQuaternion(q1);px.set(sg,0,0).applyQuaternion(q1);t5.crossVectors(px,pu).multiplyScalar(sg).normalize(); // out of the fist, across, and toward you
 holdAt(i,pp).addScaledVector(pu,-.050*k);const span=2.75*c.f,wv=c.wv||(c.wv={a:0,v:0});const la=t1.copy(h.vel).dot(px)/k;wv.v+=(-la*.9-wv.a*170-wv.v*11)*dt*1.;wv.a=cl(wv.a+wv.v*dt*6,-.35,.35);
 for(let n=0;n<N;n++){const u=n/(N-1)-.5,J=JT[n+50],an=u*span+J[0]*.03*c.f+wv.a*(.3+Math.abs(u))*.9;t2.copy(pu).multiplyScalar(Math.cos(an)).addScaledVector(px,Math.sin(an));t3.copy(px).multiplyScalar(Math.cos(an)).addScaledVector(pu,-Math.sin(an));t4.copy(pp).addScaledVector(t2,(BL*.5-.012)*k).addScaledVector(t5,(n-N/2)*TH*1.0*k+wv.a*.03*k*u);
  // long way points out of your fist; the face looks at you
  t1.copy(t5);t3.crossVectors(t2,t1);bill.mat(basis(t2,t1,t3,t4,BL*k,(.004+.010*Math.abs(wv.a)*3)*k,BW*k))}
 // the strap round the bottom
 }
const tx=V(),ty=V(),tz=V();
export function stackAt(i){const h=ME.hands[i],k=ME.k,sg=i===0?1:-1;q1.setFromAxisAngle(Y,ME.yaw).multiply(h.q);tz.set(0,.30,-1).normalize().applyQuaternion(q1);ty.set(sg,0,0).applyQuaternion(q1);tx.crossVectors(ty,tz).normalize();holdAt(i,pp).addScaledVector(tz,.020*k).addScaledVector(ty,-.010*k);one.mat(basis(tx,ty,tz,pp,BL*k,BL*k,BL*k))}
// one flying through the air
export const loose1=(p,q,s)=>{m1.compose(p,q,t1.setScalar(s));one.mat(m1)};
// what you carry, strapped up your arm like bracelets
export function strap(i,n){const a=armOf(i),k=ME.k;for(let j=0;j<n;j++){const s=(.190+j*.0515)*k;if(s>a.len)break;spot(a,s,pp,pt,pu);const jj=s<a.L[1]?0:s<a.L[2]?1:2,u=(s-a.L[jj])/Math.max(1e-4,a.L[jj+1]-a.L[jj]);pp.lerpVectors(a.P[jj],a.P[jj+1],u);pu.copy(a.palm).negate().addScaledVector(pt,a.palm.dot(pt)).normalize();pp.addScaledVector(pu,((R0[jj]+(R0[jj+1]-R0[jj])*u)*.86+.008)*k);px.crossVectors(pu,pt).normalize();const J=JT[j+20];rot(px,pt,J[0]*.10);/* bundle: width along the arm, long way across it */one.mat(basis(pt,pu,tx.crossVectors(pt,pu),pp,.108*k,.108*k,.108*k))}}
function riffle(c,a,dt,o,oi,now){const k=ME.k;let sB=-9;if(o.tracked&&!H[oi]){const s=nearest(a,o.last);if(nearest.d<.17*k&&!(eng[oi]&&eng[oi].m==='brick'&&o.t>.3))sB=s}const g=sB>0?Math.floor(sB/(SL*k)):-1;if(g!==c.rg&&g>=0&&c.rg>=0&&g<c.M&&now>(c.rr||0)){c.rr=now+.02;tick1(o,o.last,.2);buzz(o,.38,12);c.rq=(c.rq||0)+1;if(c.rq>30)tip(6,['Now swing that arm and let go.','It all goes.'],6)}c.rg=g;if(sB>0&&oi===oi)o.flat=1;
 for(let j=0;j<c.M;j++){const s=(j+.5)*SL*k;let t=0;if(sB>0){const d=(s-sB)/(.060*k);t=d<0?-1.15*Math.exp(-d*d*.9)*Math.min(1,-d*2.4):1.0*Math.exp(-d*d*.9)*Math.min(1,d*2.4);}c.fv[j]+=((t-c.fi[j])*260-c.fv[j]*15)*dt;c.fi[j]+=c.fv[j]*dt}}
function drawBrick(c,a){const k=ME.k;for(let j=0;j<c.M;j++){const s=(j+.5)*SL*k;spot(a,s,pp,pt,pu);px.crossVectors(pu,pt).normalize();const J=JT[j];rot(pt,pu,-c.fi[j]);const f=Math.floor(j/9),J2=JT[60+f];pp.addScaledVector(px,(J2[1]*.014+J[1]*.0022)*k);slab.mat(basis(px,pu,pt,pp,BL*k,(BW+J[0]*.0035+J2[0]*.004)*k,SL*1.02*k))}}
/* ---------- bills in the air: they tumble, slow down, and rock their way to the ground ---------- */
export const FLOOR={f:(x,z,y)=>W.groundY(x,z,y)};const AIR=[...Array(FN)].map(()=>({t:0,p:V(),v:V(),ax:V(),a:0,w:0,ph:0,g:0,gt:0,n:V()}));let ai=0;
export function fly(x,y,z,vx,vy,vz,life=6){const b=AIR[ai];ai=(ai+1)%FN;b.t=life;b.p.set(x,y,z);b.v.set(vx,vy,vz);b.ax.set(rnd(1,-1),rnd(.6,-.6),rnd(1,-1)).normalize();b.a=rnd(6.28);b.w=rnd(15,6)*(Math.random()<.5?-1:1);b.ph=rnd(6.28);b.g=FLOOR.f(x,z,y+.3);b.gt=rnd(.25);b.down=false;b.y=rnd(6.28)}
function air(dt,now){const k=ME.k;for(const b of AIR){if(b.t<=0)continue;b.t-=dt;if(!b.down){b.gt-=dt;if(b.gt<0){b.gt=.22;b.g=FLOOR.f(b.p.x,b.p.z,b.p.y+.3)}const d=Math.exp(-dt*1.5);b.v.x*=d;b.v.z*=d;b.v.y+=(-9.8*dt);if(b.v.y<-1.25*k)b.v.y+=(-1.25*k-b.v.y)*Math.min(1,dt*9);const sl=Math.min(1,Math.max(0,.6-b.v.y));const q=Math.sin(now*3.1+b.ph)*.9*sl*k;b.p.x+=(b.v.x+q*Math.cos(b.ph))*dt;b.p.z+=(b.v.z+q*Math.sin(b.ph))*dt;b.p.y+=b.v.y*dt;b.a+=b.w*dt*(.35+.65*Math.min(1,b.v.length()/(3*k)));if(b.p.y<b.g+.02){b.p.y=b.g+.012+b.ph*.002;b.down=true;b.t=Math.min(b.t,2.6+b.ph*.35)}
   q2.setFromAxisAngle(b.ax,b.a);t1.set(1,0,0).applyQuaternion(q2);t2.set(0,1,0).applyQuaternion(q2);t3.set(0,0,1).applyQuaternion(q2)}
  else{t1.set(Math.cos(b.y),0,Math.sin(b.y));t2.set(0,1,0);t3.set(-Math.sin(b.y),0,Math.cos(b.y))}
  const s=Math.min(1,b.t*2.5);bill.mat(basis(t1,t2,t3,b.p,BL*k*s,(b.down?.002:.018+.014*Math.sin(now*9+b.ph))*k,BW*k*s))}}
/* ---------- letting go ---------- */
export function pass(i){const e=eng[1-i];if(!e||!H[i]||H[i].m==='roll'||H[i].m==='brick')return false;H[1-i]=H[i];H[i]=null;eng[1-i]=null;buzz(ME.hands[1-i],.5,30);return true}
// what you had in that hand, when it flew. gives back how many bricks' worth
export function burst(i){const c=H[i],h=ME.hands[i],k=ME.k,a=A[i],v=value(c);if(!c)return 0;if(c.m==='roll'||c.m==='fan'){for(let j=0;j<NB;j++){if(c.m==='roll')spot(a,c.s[j],t1,t2,t3);else holdAt(i,t1);fly(t1.x,t1.y,t1.z,h.pv.x*rnd(1.3,.5)+rnd(1.2,-1.2),h.pv.y*rnd(.9,.4)+rnd(3.6,1.2),h.pv.z*rnd(1.3,.5)+rnd(1.2,-1.2))}}
 if(c.m==='brick')for(let j=0;j<c.M;j++){spot(a,(j+.5)*SL*k,t1,t2,t3);for(let q=0;q<3;q++)(q||j%5>3?X.puff:fly)(t1.x,t1.y,t1.z,h.pv.x*rnd(1.2,.4)+rnd(1.8,-1.8),h.pv.y*rnd(1,.4)+rnd(4.6,1.4),h.pv.z*rnd(1.2,.4)+rnd(1.8,-1.8),rnd(6,3.4),.15,4)}
 return v}
