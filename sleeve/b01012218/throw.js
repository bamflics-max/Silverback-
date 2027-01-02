// something to do while you wait: a stack of cards, and a target on the wall
import * as THREE from './lib/three.module.min.js';import {V,Join,mat,L,S as ST} from './gfx.js';import {ME} from './phys.js';import * as X from './fx.js';import * as UI from './ui.js';import {st,save} from './state.js';import {buzz} from './flex.js';import {cardGeo} from './table.js';import {deck} from './room.js';
// where the target is on the left wall, and where the cards are
export const TZ=4.35,TY=1.46,R=.74,SX=-4.95,SY=.46;const N=10,MAX=18,RING=[[.12,100],[.29,50],[.49,25],[R,10]];
const Y=V(0,1,0),t1=V(),t2=V(),t3=V(),q1=new THREE.Quaternion(),q2=new THREE.Quaternion(),m1=new THREE.Matrix4(),rnd=(a,b)=>a+Math.random()*(b-a);
let G=null,LX=7.6,ZB=5.9,bd=null,bk='',C=[],nx=0;const H=[{c:null,l:[]},{c:null,l:[]}],S={n:0,sum:0,last:0,lt:-9,end:0,best:0};
export function build(G0,I,o){G=G0;LX=o.LX;ZB=o.ZB;const BR=o.BR;
 // the stand, and the cards on it
 I.cyl(SX,0,TZ,.17,.03,BR,{n:28,st:ST.GLOSS});I.cyl(SX,.03,TZ,.035,SY-.07,'#1c1613',{n:16,st:ST.GLOSS,open:1});I.cyl(SX,SY-.05,TZ,.145,.035,'#3b2a20',{n:32,l:L.WOOD,ru:2});I.cyl(SX,SY-.018,TZ,.150,.012,BR,{n:32,st:ST.GLOSS});I.at(SX,SY-.006,TZ,Math.PI/2,1.45);deck(I,0,0,0);I.at(0,0,0,0,1);
 // the target: a slab of wood with a brass edge, painted
 const J=new Join(512);J.cyl(0,0,0,R+.045,.075,'#3b2a20',{n:56,l:L.WOOD,ru:6});J.cyl(0,.072,0,R+.050,.014,BR,{n:56,st:ST.GLOSS});const M=mat({INT:1}),m=new THREE.Mesh(J.geo(),M);m.layers.set(1);m.position.set(-LX+.01,TY,TZ);m.rotation.z=-Math.PI/2;G.add(m);
 const f=UI.board(1024,1024,R*2,R*2,{order:3,depth:true,mip:true}),g=f.g;f.m.position.set(-LX+.099,TY,TZ);f.m.rotation.y=Math.PI/2;f.m.visible=true;G.add(f.m);const PX=512/R,c=['#eee3cb','#8c1a26','#eee3cb','#1b1512'];for(let i=3;i>=0;i--){g.fillStyle=c[i];g.beginPath();g.arc(512,512,RING[i][0]*PX-(i===3?2:0),0,7);g.fill()}
 // the middle is a spade. everything else is how close you got
 g.fillStyle='#1b1512';g.save();g.translate(512,512);g.scale(1.5,1.5);g.beginPath();g.moveTo(0,-36);g.bezierCurveTo(8,-20,36,-6,36,14);g.bezierCurveTo(36,31,14,33,5,20);g.lineTo(12,39);g.lineTo(-12,39);g.lineTo(-5,20);g.bezierCurveTo(-14,33,-36,31,-36,14);g.bezierCurveTo(-36,-6,-8,-20,0,-36);g.fill();g.restore();
 g.textAlign='center';g.font='700 46px '+UI.F;for(const[i,col]of[[1,'#f4e7cc'],[2,'#1b1512'],[3,'#f4e7cc']]){const r=(RING[i][0]+RING[i-1][0])/2*PX;g.fillStyle=col;for(const s of[-1,1])g.fillText(RING[i][1],512+s*r,528)}
 // a little wear, so it looks like it's been up there a while
 g.globalAlpha=.30;g.strokeStyle='#1b1512';for(let i=0;i<46;i++){const a=rnd(0,7),r=Math.sqrt(Math.random())*470,x=512+Math.cos(a)*r,y=512+Math.sin(a)*r,b=rnd(-.3,.3);g.lineWidth=rnd(1.5,3.5);g.beginPath();g.moveTo(x-Math.cos(b)*22,y-Math.sin(b)*22);g.lineTo(x+Math.cos(b)*22,y+Math.sin(b)*22);g.stroke()}g.globalAlpha=1;f.t.needsUpdate=true;
 bd=UI.board(1024,300,1.64,.48,{order:3,depth:true,mip:true});bd.m.position.set(-LX+.06,TY+R+.44,TZ);bd.m.rotation.y=Math.PI/2;bd.m.visible=true;G.add(bd.m);
 const P=[...Array(52).keys()].sort(()=>Math.random()-.5);for(let i=0;i<MAX;i++){const k=new THREE.Mesh(cardGeo(P[i]),M);k.layers.set(1);k.visible=false;k.scale.setScalar(1.7);k.frustumCulled=false;G.add(k);C.push({m:k,s:'',v:V(),sp:0,n:V(),t:0})}S.best=st.thr||0}
export function reset(){for(const c of C){c.s='';c.m.visible=false}for(const h of H){h.c=null;h.l=[]}S.n=S.sum=0;S.end=0;S.last=0;S.lt=-9;bk=''}
function board(now){const live=S.n>0||S.end>0,k=[S.n,S.sum,S.best,S.end?1:0,now-S.lt<1.1?S.last:-1].join();if(k===bk)return;bk=k;bd.t.needsUpdate=true;const g=bd.g,F=UI.F;g.clearRect(0,0,1024,300);g.textAlign='center';const t=(s,x,y,z,c)=>{g.font='700 '+z+'px '+F;g.fillStyle=c;g.fillText(s,x,y)};
 if(!live){t('Throw a card',512,128,104,'#f0c061');t(S.best?'Your best is '+S.best+' with 10 cards':'Grab one off the stack. You get 10.',512,216,48,'#f4eee4');return}
 if(S.end){t(S.sum,512,140,150,'#f0c061');t(S.nb?'That\'s your new best!':'Your best is '+S.best,512,226,52,'#f4eee4');return}
 const hit=now-S.lt<1.1;t(hit?S.last?'+'+S.last:'Miss':S.sum,512,150,150,hit&&!S.last?'#a79c8c':'#f0c061');const left=N-S.n;t(left===1?'1 card left':left+' cards left',512,232,50,'#f4eee4')}
const grab=(i,h)=>{let c=C.find(c=>!c.s);if(!c){c=C.filter(c=>c.s==='floor').sort((a,b)=>a.t-b.t)[0];if(!c)return}c.s='hand';c.m.visible=true;H[i].c=c;H[i].l=[];buzz(h,.5,24);X.noise(h.last,{g:.25,f:3600,f2:1500,d:.05,type:'bandpass',q:1.3,ref:1.6})};
// how it sits between your fingers
function hold(c,h,RI,toLo){q1.copy(RI).multiply(q2.setFromAxisAngle(Y,ME.yaw)).multiply(h.q);toLo(h.last,t1);t2.set(0,.15,-1).normalize().applyQuaternion(q1);t3.set(1,0,0).applyQuaternion(q1);const n=V().crossVectors(t3,t2).normalize();c.m.position.copy(t1).addScaledVector(t2,.13);m1.makeBasis(t3,t2,n);c.m.quaternion.setFromRotationMatrix(m1);return c.m.position}
function score(c,r,now){const p=r<R?RING.find(q=>r<q[0])[1]:0;S.last=p;S.lt=now;S.sum+=p;return p}
function done(now){if(S.n>=N&&!S.end&&!C.some(c=>c.s==='fly'||c.s==='hand')){S.end=now+5;S.nb=S.sum>S.best;if(S.nb){S.best=st.thr=S.sum;save();X.cash(ME.HW)}}}
const RIQ=new THREE.Quaternion(),HWq=V();
export function tick(dt,now,toR,toLo,RQ,used){if(!G)return;RIQ.copy(RQ).invert();
 for(let i=0;i<2;i++){const h=ME.hands[i],o=H[i];if(!h.tracked){if(o.c){o.c.s='fall';o.c.v.set(0,0,0);o.c=null}continue}toLo(h.last,t1);
  const was=o.g||0;o.g=h.g;if(!o.c){if(h.g>.6&&was<=.6&&!S.end&&S.n<N&&Math.hypot(t1.x-SX,t1.z-TZ)<.26&&t1.y<SY+.30&&t1.y>SY-.22)grab(i,h);if(!o.c)continue}
  const c=o.c,p=hold(c,h,RIQ,toLo);used[i]=1;o.l.push([now,p.clone()]);while(o.l.length>12)o.l.shift();
  if(h.g<.35){ // let go: as fast as your hand was going at its fastest, just now
   let b=V(),bs=0;for(let k=2;k<o.l.length;k++){const[a,A]=o.l[k-2],[e,E]=o.l[k];if(now-e>.13||e-a<.004)continue;t2.subVectors(E,A).multiplyScalar(1/(e-a));const s=t2.length();if(s>bs){bs=s;b.copy(t2)}}o.c=null;
   if(bs<1.3){c.s='fall';c.v.copy(b).multiplyScalar(.6);continue}S.n++;c.s='fly';c.t=now;c.v.copy(b).setLength(Math.min(13,Math.max(5.5,bs*1.9)));
   // a bit of help, if you were close
   t3.set(-LX,TY+.04,TZ).sub(c.m.position);const d=t3.length();t3.normalize();t2.copy(c.v).normalize();const an=Math.acos(Math.max(-1,Math.min(1,t2.dot(t3))));if(an<.75){const k=.74*(1-an/1.3),s=c.v.length();t2.lerp(t3,k).normalize();c.v.copy(t2).multiplyScalar(s);c.v.y+=1.2*d/s}c.sp=rnd(26,34)*(i?1:-1);c.a=0;c.n.set(rnd(-.25,.25),1,rnd(-.25,.25)).normalize();buzz(h,.35,18);X.noise(h.last,{g:.3,f:900,f2:3800,d:.16,type:'bandpass',q:1.2,ref:1.6})}}
 for(const c of C){const p=c.m.position;if(c.s==='fly'){c.v.y-=2.4*dt;p.addScaledVector(c.v,dt);c.a+=c.sp*dt;t1.copy(c.v).setY(0).normalize();t3.crossVectors(t1,c.n).normalize();t2.crossVectors(c.n,t3).normalize();m1.makeBasis(t3,t2,c.n);c.m.quaternion.setFromRotationMatrix(m1).multiply(q2.setFromAxisAngle(t2.set(0,0,1),c.a));
   if(p.x<-LX+.15){const r=Math.hypot(p.y-TY,p.z-TZ),n=score(c,r,now);toR(p,t1);if(n){c.s='stuck';p.x=-LX+.145+rnd(0,.02);/* stuck in at a slant, so you can see which card it was */{const a=rnd(-1.1,1.1);t2.set(rnd(.55,.95),Math.cos(a),Math.sin(a)).normalize()}t1.set(-1,0,0).addScaledVector(t2,t2.x).normalize().applyAxisAngle(t2,rnd(-.45,.45));t3.crossVectors(t1,t2).normalize();m1.makeBasis(t3,t1,t2);c.m.quaternion.setFromRotationMatrix(m1);toR(p,t1);X.thump(t1,{g:.9,f:240,f2:90,d:.09,ref:3});X.noise(t1,{g:.35,f:2600,f2:900,d:.05,type:'bandpass',q:1.4,ref:3});if(n===100){X.burst(t1,40,1.3,1.1,.016,6,.8);X.glass(t1,.7);ME.hands.forEach(h=>buzz(h,1,140))}else ME.hands.forEach(h=>buzz(h,.35,30))}else{p.x=-LX+.16;c.s='fall';c.v.set(rnd(.5,1.1),rnd(-.2,.5),c.v.z*.2);c.sp*=.3;X.noise(t1,{g:.25,f:1500,f2:700,d:.05,type:'bandpass',q:1.2,ref:2.5})}}
   else if(p.y<.02||p.x>LX-.1||Math.abs(p.z)>6.3||p.z>ZB-.08||p.y>4.3||now-c.t>4){score(c,9,now);c.s='fall';c.v.set(-c.v.x*.15,0,-c.v.z*.15);p.z=Math.min(p.z,ZB-.1);p.x=Math.min(p.x,LX-.12);p.y=Math.max(.03,Math.min(4.25,p.y))}}
  else if(c.s==='fall'){c.v.y=Math.max(-1.7,c.v.y-4*dt);p.addScaledVector(c.v,dt);c.m.quaternion.multiply(q2.setFromAxisAngle(t2.set(.5,.6,.62).normalize(),dt*5));if(p.y<=.018){p.y=.018+Math.random()*.004;c.s='floor';c.t=now;c.m.quaternion.setFromAxisAngle(Y,rnd(0,6)).multiply(q2.setFromAxisAngle(t2.set(1,0,0),(Math.random()<.5?1:-1)*Math.PI/2))}}
  else if(c.s==='floor'&&now-c.t>9){c.s='';c.m.visible=false}}
 done(now);if(S.end&&now>S.end){S.end=0;S.n=S.sum=0;for(const c of C)if(c.s==='stuck'){c.s='fall';c.v.set(rnd(.2,.6),0,rnd(-.3,.3))}}board(now)}
export const dbg={S,C,H};
