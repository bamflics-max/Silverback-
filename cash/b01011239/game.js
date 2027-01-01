import * as THREE from './lib/three.module.min.js';import {V,U,G,load,paint,skyDome,water,Mirror,timeOfDay} from './gfx.js';import * as W from './world.js';import * as C from './city.js';import {shops,PL} from './places.js';
import * as P from './phys.js';import * as X from './fx.js';import * as A from './audio.js';import * as AP from './ape.js';import * as PE from './people.js';import * as T from './cars.js';import * as F from './flex.js';import * as UI from './ui.js';import * as MO from './money.js';import {st,save,give,fans,money} from './state.js';import * as NAV from './nav.js';
const {ME,K,CARS}=P,$=i=>document.getElementById(i),rnd=X.rnd,buzz=F.buzz,toast=UI.toast;UI.SAY.f=t=>$('sub').textContent=t;
const ren=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});ren.setPixelRatio(Math.min(devicePixelRatio,2));ren.xr.enabled=true;ren.xr.setReferenceSpaceType('local-floor');document.body.prepend(ren.domElement);ren.info.autoReset=false;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(70,1,.07,3600),rig=new THREE.Group();cam.layers.enable(1);rig.add(cam);scene.add(rig);
const size=()=>{ren.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();X.pm.uniforms.uPx.value=innerHeight*ren.getPixelRatio()*1.3;if(C.C.halo)C.C.halo.material.uniforms.uPx.value=X.pm.uniforms.uPx.value};addEventListener('resize',size);
const t1=V(),t2=V(),t3=V(),q1=new THREE.Quaternion(),q2=new THREE.Quaternion(),yawQ=new THREE.Quaternion(),Y=V(0,1,0),eyeO=V(),eyeD=V(0,0,-1),eyeQ=new THREE.Quaternion();
let now=0,mir=null;// if the headset can't keep up, quietly draw a little less. it remembers for next time
let ql=0;try{ql=+(localStorage.getItem('allcash.q')||0)}catch(e){}const setQ=q=>{ql=q;C.Q.k=q>1?.55:q?.78:1;T.FAR.d=q>1?260:q?340:430;try{localStorage.setItem('allcash.q',q)}catch(e){}};let qm=0,qt=0;
function keepUp(ms){if(ms>60||ms<2)return;qm+=(ms-qm)*.02;qt=qm>16.2?qt+ms/1000:Math.max(0,qt-ms/2000);if(qt>6&&ql<2){qt=0;qm=13.9;setQ(ql+1)}}
export const CLOCK={t:.03,rate:1/1020};
/* fades */
const fm=new THREE.Mesh(new THREE.PlaneGeometry(4,4),new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:0,depthTest:false,depthWrite:false}));fm.position.z=-.3;fm.renderOrder=99;fm.visible=false;fm.frustumCulled=false;fm.layers.set(1);cam.add(fm);let fd=0,fa=0,ff=null;
MO.GAME.fade=(f,s=.16)=>{if(ff)return;ff=f;fd=1/s};
function fadeTick(dt){if(ff||fa>0){if(ff){fa=Math.min(1,fa+dt*fd);if(fa>=1){const f=ff;ff=null;f()}}else fa=Math.max(0,fa-dt*fd*.7);fm.visible=fa>.001;fm.material.opacity=fa}}
/* ---------- hands ---------- */
for(const h of ME.hands){h.ro=V();h.rd=V(0,0,-1);h.rq=new THREE.Quaternion();h.ray=V();h.pg=0;h.pt=0;h.pk=0}
function read(frame){const ref=ren.xr.getReferenceSpace(),vp=frame.getViewerPose(ref);if(!vp)return false;const t=vp.transform;ME.head.set(t.position.x,t.position.y,t.position.z);ME.hq.set(t.orientation.x,t.orientation.y,t.orientation.z,t.orientation.w);for(const h of ME.hands){h.pg=h.g>.5;h.pt=h.t>.5;h.pa=h.a>.5;h.pb=h.b>.5;h.tracked=false}
 for(const s of ren.xr.getSession().inputSources){if(!s.gripSpace||s.handedness==='none')continue;const h=ME.hands[s.handedness==='left'?0:1],p=frame.getPose(s.gripSpace,ref);if(!p)continue;h.src=s;h.tracked=true;h.local.copy(p.transform.position);h.q.copy(p.transform.orientation);const rp=s.targetRaySpace&&frame.getPose(s.targetRaySpace,ref);if(rp){(h.rp=h.rp||V()).copy(rp.transform.position);h.rq.copy(rp.transform.orientation)}const b=s.gamepad?s.gamepad.buttons:[],v=i=>b[i]?(b[i].value||(b[i].pressed?1:0)):0;h.t=v(0);h.g=v(1);h.a=v(4);h.b=v(5);h.st=v(3);h.ax=s.gamepad&&s.gamepad.axes.length>3?s.gamepad.axes[2]:0;h.ay=s.gamepad&&s.gamepad.axes.length>3?s.gamepad.axes[3]:0}return true}
function track(h,dt){t1.subVectors(h.vel,ME.vel);const s=t1.length()/ME.k;h.pk=(h.pk||0)*Math.exp(-dt*9);if(s>h.pk){h.pk=Math.min(11,s);(h.pd=h.pd||V()).copy(t1)}}
/* ---------- car doors: take the handle, pull, and you're in ---------- */
function doors(dt){let b=null,bd=9;for(const c of MO.mine){const d=P.carGap(c,ME.HW);if(d<bd&&Math.abs(c.p.y-ME.HW.y)<3){bd=d;b=c}}if(b!==T.hero&&!ME.car)T.setHero(b);const c=T.hero;if(!c||ME.car)return;
 if(c.swing){const w=c.swing-1;c.swT+=dt;c.door[w]+=(1.12-c.door[w])*Math.min(1,dt*9);if(c.swT>.34&&!c.swg){c.swg=true;MO.GAME.fade(()=>{c.swing=0;c.swg=false;for(const q of ME.hands)q.dr=null;T.getIn(c,w);st.cur=MO.mine.indexOf(c);save();c.up=false;if(c.p.y>40)elevatorOut(c)},.14)}return}
 for(const h of ME.hands){const i=h.arm>0?0:1;if(!h.tracked){h.dr=null;continue}
  if(h.dr){const{s}=h.dr,w=s>0?0:1;if(h.g<.4&&h.t<.4){h.dr=null;continue}const a=G.mods[c.n].parts[s>0?'doorL':'doorR'].at;T.local(c,a[0],a[1],a[2],t1);t2.subVectors(h.last,t1);const lx=(t2.x*c.cs-t2.z*c.sn)*s,lz=t2.x*c.sn+t2.z*c.cs;let an=Math.atan2(lx,-lz)-h.dr.a;if(an<-1.5)an+=6.2832;const to=W.clamp(an,0,1.25),was=c.door[w];if(Math.abs(to-was)>.012&&Math.random()<.35)buzz(h,.25,16);c.door[w]+=(to-was)*Math.min(1,dt*26);T.handle(c,s,t3);h.last.copy(t3);
   if(c.door[w]>.72){h.dr=null;const seat=s>0?0:1;if(seat===1&&!MO.crew.some(p=>p.follow)){toast('',['Nobody to drive. Bring one of your crew,','or get in on the other side.'],3.5);continue}c.swing=w+1;c.swT=0;buzz(h,.8,70);X.noise(t3,{g:.35,f:700,f2:300,d:.12,type:'bandpass',q:1.2,ref:3})}continue}
  if((h.g>.5||h.t>.5)&&!F.holding(i))for(const s of[1,-1]){T.handle(c,s,t1);if(h.last.distanceTo(t1)<.27){const a=G.mods[c.n].parts[s>0?'doorL':'doorR'].at;T.local(c,a[0],a[1],a[2],t3);t2.subVectors(h.last,t3);h.dr={s,a:Math.atan2((t2.x*c.cs-t2.z*c.sn)*s,-(t2.x*c.sn+t2.z*c.cs))-c.door[s>0?0:1]};buzz(h,.6,40);X.noise(h.last,{g:.3,f:1600,f2:500,d:.06,type:'bandpass',q:1.5,ref:2});break}}}
 for(const w of[0,1])if(!ME.hands.some(h=>h.dr&&(h.dr.s>0?0:1)===w)&&c.door[w]>0)c.door[w]=Math.max(0,c.door[w]-dt*1.1)}
// a car on the top floor goes down the car elevator
function elevatorOut(c){const p=PL.pent,q=p.pt(0,10);c.p.set(q[0],0,q[1]);c.yaw=p.a+Math.PI/2;T.face(c);T.ride(c);toast('',['Car elevator. Street level.'],2)}
/* ---------- in the car ---------- */
let rev=0;function cabin(c,dt){const R=ME.hands[1],L=ME.hands[0];
 if(c.shut>0)c.shut-=dt;else for(const w of[0,1])if(c.door[w]>0){c.door[w]=Math.max(0,c.door[w]-dt*3.4);if(!c.door[w]){A.door(c.p);ME.hands.forEach(h=>buzz(h,.5,45))}}
 for(const h of ME.hands){if(!h.tracked||h.onw)continue;const q=c.hero;if(!q)continue;
  // the radio
  t1.copy(h.last);q.ra.m.updateWorldMatrix(true,false);q.ra.m.worldToLocal(t1);if(Math.abs(t1.x)<.17&&Math.abs(t1.y)<.12&&Math.abs(t1.z)<.085){if(!h.ra){h.ra=true;buzz(h,.35,24);if(!A.radio.on)A.play(A.radio.i);else if(t1.x<-.05)A.skip(-1);else if(t1.x>.05)A.skip(1);else A.toggle()}}else if(Math.abs(t1.z)>.13||Math.abs(t1.x)>.24)h.ra=false;
  // the door, from inside
  const s0=ME.seat===1?-1:1,e=T.seatOf(c,ME.seat),da=G.mods[c.n].parts[s0>0?'doorL':'doorR'].at;T.local(c,da[0]-s0*.10,e[1]+.30,e[2]+.30,t2);if(h.dx){if(h.g<.4&&h.t<.4)h.dx=null;else{t3.subVectors(h.last,h.dx);const o=(t3.x*c.cs-t3.z*c.sn)*s0;if(o>.10){h.dx=null;out();return}}}else if((h.g>.5&&!h.pg||h.t>.5&&!h.pt&&c.nw)&&h.last.distanceTo(t2)<.24&&c.n!=='espectro'){h.dx=h.last.clone();buzz(h,.5,40)}}
 if(c.st==='mine'){if(L.onh||R.onh){if(!c.hk){c.hk=true;A.horn(c.p,c.id);PE.wow(c.p,14,2,null)}}else c.hk=false}
 if(R.b>.5&&!R.pb){out();return}
 if(c.wreck){c.wt=(c.wt||0)+dt;if(c.wt>7){c.wt=0;const n=Math.min(st.cash,MO.fixCost(c));MO.repair(c,n)}}else c.wt=0;
 if(c.wreck&&Math.abs(c.vf)<2.5&&R.a>.5&&!R.pa){const n=MO.fixCost(c);if(st.cash>=n)T.hero&&MO.repair(c,n);else toast('',['You need '+money(n)+'. Get it back to your garage.'],3)}
 // revving for people
 if(c.st==='mine'&&Math.abs(c.vf)<1.2&&R.t>.6&&R.a>.5){c.rpm=Math.min(1,c.rpm+dt*3);c.vf*=.5;rev+=dt;if(rev>.7){rev=-2.5;const n=PE.wow(c.p,24,5,c.n==='rastro'?'broke':'rev','film');fans(n*6*(c.n==='rastro'?.2:1))}}else rev=Math.max(rev,0)*0+Math.min(0,rev+dt);
 if(c.drift){c.dt=(c.dt||0)+dt;if(c.dt>.8){c.dt=-1.5;const n=PE.wow(c.p,34,5,'see','film');fans(n*5)}}else c.dt=Math.min(0,(c.dt||0)+dt)}
function out(){const c=ME.car;if(!c)return;if(Math.abs(c.vf)>24){toast('',['Slow down first.'],1.4);return}MO.GAME.fade(()=>{T.getOut();A.radio.src=c.p},.10)}
/* ---------- teaching it: one step at a time, and each one waits until you've done it ---------- */
const ring=new THREE.Mesh(new THREE.TorusGeometry(.10,.014,8,28),new THREE.MeshBasicMaterial({color:'#3dff8a',toneMapped:false,transparent:true}));ring.layers.set(1);ring.visible=false;scene.add(ring);
let step=-1,stT=0;const say=(n,a,b,s=900)=>{if(step===n)return;step=n;stT=0;toast(a,b,s,'#3dff8a')},hush=()=>{if(step>=0){step=-1;toast('',[],.01)}};
function teach(dt){const c=ME.car,h=T.hero,t=st.tut||0;stT+=dt;ring.visible=false;
 if(!c&&h&&!h.swing&&!ME.hands.some(q=>q.dr)&&h.p.distanceTo(ME.HW)<5.5){T.handle(h,1,t1);ring.visible=true;ring.position.copy(t1);ring.lookAt(ME.HW);ring.scale.setScalar(1+.16*Math.sin(now*5));if(t<1&&!MO.near())UI.sign({p:t1,up:.36,title:'Grab here and pull',big:38,sub:'Squeeze the grip on the handle,\nthen pull the door toward you.',act:' '},0)}
 if(t>=6)return;
 if(c&&ME.seat===0){if(t<1){st.tut=1;save();hush()}
  else if(t===1){say(1,'Grab the wheel',['Put both hands on it and squeeze the grips.']);if(ME.hands.some(q=>q.onw)&&stT>.6){st.tut=2;save()}}
  else if(t===2){say(2,'Right trigger is gas',['Left trigger is brake.']);if(Math.abs(c.vf)>5){st.tut=3;save()}}
  else if(t===3){say(3,'Follow the green arrows',['They go to the highway.'],6);if(NAV.onDeck(c.p.x,c.p.y,c.p.z)){st.tut=4;save()}}
  else if(t===4){say(4,'Pass cars as close as you can',['Every one you pass adds money. Crash and you lose it.'],9);if(MO.P.n>0&&stT>1.5){st.tut=5;save()}}
  else if(t===5){say(5,'Keep going',['When the bar runs out, the money is yours.'],6);if(st.goal>=2){st.tut=6;save();step=-1}}}
 else if(t>0&&step>=1&&step<3)hush()}
/* ---------- hitting people ---------- */
function shoveHands(){for(const h of ME.hands){if(!h.tracked||F.holding(h.arm>0?0:1)||now-(h.hitAt||0)<.25)continue;if((h.pk||0)<2.0||!h.pd)continue;for(const p of PE.P){if(p.role==='crew'||p.role==='keeper'||p.st==='off'||p.st==='fly'||!p.ball.on)continue;const dx=p.ball.x-h.last.x,dy=p.ball.y-h.last.y,dz=p.ball.z-h.last.z;if(dx*dx+dy*dy+dz*dz<.30&&dx*h.pd.x+dz*h.pd.z>-.1){h.hitAt=now;t1.copy(h.pd).normalize().multiplyScalar(5+h.pk*1.7);t1.y=2.6+h.pk*.35;const r=p.role;p.role=null;PE.toss(p,t1);p.role=r;X.smack(h.last,.7+h.pk*.08);X.burst(h.last,7,2.6,.3,.06,3,.8);buzz(h,1,80);PE.scatterFrom(p.p,7);break}}}}
PE.HOOK.bill=p=>X.puff(p.p.x+rnd(.4,-.4),p.p.y+.4,p.p.z+rnd(.4,-.4),rnd(.8,-.8),rnd(2.2,1),rnd(.8,-.8),1.2,.13,4);
T.HOOK.crash=MO.crash;T.HOOK.rammed=MO.rammed;T.HOOK.bump=(p,c)=>{if(['fly','down'].includes(p.st)||p.role)return;const s=Math.abs(c.vf);if(s<2.5){p.dg=c.p.clone();PE.set(p,'run');return}t1.set(c.sn*c.vf*.55+rnd(1.5,-1.5),3+s*.13,c.cs*c.vf*.55+rnd(1.5,-1.5));PE.toss(p,t1);X.smack(p.p,.8);PE.speak(p,'hey',1);ME.hands.forEach(h=>buzz(h,.7,60))};
let sink=false;T.HOOK.sink=c=>{if(sink)return;sink=true;X.noise(c.p,{g:1,f:900,f2:200,d:1,ref:10});MO.GAME.fade(()=>{sink=false;c.vf=c.vl=0;c.sunk=0;c.fall=0;const s=c.safe||[c.p.x<20?-192:300,0,c.p.z,0];c.p.set(s[0],s[1]+.1,s[2]);c.yaw=s[3];T.face(c);T.ride(c);const n=Math.min(st.cash,200);give(-n);toast('In the bay',[n?'Getting it pulled out cost you '+money(n)+'.':'Somebody owed you a favor.'],3.5,'#7adfff')},.3)};
T.HOOK.enter=(c,seat)=>{UI.phoneOpen(false);A.radio.src=c.p;if(st.goal===0)MO.next(true);if(!A.radio.on&&!c.rd){c.rd=1;A.play(A.radio.i)}};
const safe=V(-604,.2,-8);let sT=0,turnR=true,wetT=0;
/* ---------- every frame ---------- */
let last=0,mf=0,fc=0,ne=0;
// one bad moment should never freeze the whole game
function frame(ms,xf){try{const a=window.PROF?performance.now():0;frame1(ms,xf);if(a){PROF.n++;PROF.t+=performance.now()-a}}catch(e){if(ne++<12)console.error(e);window.ERRS=ne;try{ren.render(scene,cam)}catch(x){}}}
function frame1(ms,xf){if(ren.xr.isPresenting&&!window.SKIP&&!window.dev)keepUp(ms-last);let rt=Math.min(.05,(ms-last)/1000||.016);last=ms;if(MO.GAME.slow>0){MO.GAME.slow-=rt}const sl=MO.GAME.slow>0?.38:1;const dt=rt*sl;now+=dt;U.uT.value=now;CLOCK.t=(CLOCK.t+rt*CLOCK.rate)%1;timeOfDay(CLOCK.t);ren.info.reset();const on=ren.xr.isPresenting&&xf;ME.on=!!on;
 if(on){if(!read(xf))return;if(!ME.aligned){P.align();ME.aligned=true}yawQ.setFromAxisAngle(Y,ME.yaw);UI.phoneFrame(rt,yawQ);
  const c=ME.car;if(!c){const n=Math.max(1,Math.round(dt*72));for(let i=0;i<n;i++)P.step(dt/n);
   if(ME.wet){ME.wet=false;X.noise(ME.HW,{g:.8,f:1400,f2:300,d:.7,ref:6});for(let i=0;i<26;i++)X.puff(ME.HW.x+rnd(.5,-.5),W.WATER+.2,ME.HW.z+rnd(.5,-.5),rnd(2,-2),rnd(5,2),rnd(2,-2),rnd(1,.5),.18,0);MO.GAME.fade(()=>{ME.HW.copy(safe);ME.HW.y+=ME.R*K+.1;P.placeAround(ME.HW);ME.vel.set(0,0,0);P.unstick()},.2)}
   sT-=dt;if(sT<0&&ME.ground&&ME.HW.y>.2){sT=.6;const g=W.groundY(ME.HW.x,ME.HW.z,ME.HW.y);if(g>-.6)safe.set(ME.HW.x,Math.max(g,ME.HW.y-ME.R*K-.1),ME.HW.z)}
   const R=ME.hands[1],L=ME.hands[0];if(Math.abs(R.ax||0)>.6){if(turnR){turnR=false;P.turn(R.ax>0?-Math.PI/4:Math.PI/4)}}else if(Math.abs(R.ax||0)<.3)turnR=true;if(Math.abs(L.ay||0)>.5){ME.adj=W.clamp(ME.adj-L.ay*dt*.16,-.14,.34);P.dims();try{localStorage.setItem('allcash.ground',ME.adj)}catch(e){}}
   doors(dt);for(const h of ME.hands){track(h,dt);if(h.tracked&&h.g>.5&&!h.pg&&!h.dr)F.grab(h)}shoveHands()}
  else{const o=c.st==='ride'?(T.chauffeur(c,dt),{gas:.3,brk:0}):T.drive(c,dt,null);c.lastGas=o.gas;T.ride(c);for(const h of ME.hands){track(h,dt);if(h.onw&&h.rl){T.local(c,h.rl.x,h.rl.y,h.rl.z,h.rim);h.last.copy(h.rim)}if(h.tracked&&h.g>.5&&!h.pg&&!h.onw)F.grab(h)}cabin(c,dt);if(!ME.car){}else{A.radio.src=c.p;c.sv=(c.sv||0)-dt;if(c.sv<0){c.sv=1;if(W.landY(c.p.x,c.p.z)!==null||c.p.y>8)if(c.p.y>-.3)c.safe=[c.p.x-c.sn*2,c.p.y,c.p.z-c.cs*2,c.yaw]}}}
  yawQ.setFromAxisAngle(Y,ME.yaw);P.toWorld(ME.head,ME.HW);rig.position.copy(ME.pos);rig.quaternion.copy(yawQ);rig.scale.setScalar(ME.k);rig.updateMatrixWorld(true);eyeO.copy(ME.HW);eyeQ.copy(yawQ).multiply(ME.hq);eyeD.set(0,0,-1).applyQuaternion(eyeQ);AP.APE.root.visible=true;AP.poseMe(ME.k,ME.HW,ME.yaw,ME.hq,ME.hands,yawQ)}
 else flat(rt);
 const c=ME.car;
 // headlights
 const hl=U.uHd.value;if(c&&U.uNeon.value>.35&&c.p.y<60){T.local(c,0,.7,c.hz+c.zc,t1);hl[0].set(t1.x,t1.y,t1.z,1.25*Math.min(1,U.uNeon.value));hl[1].set(c.sn*.992,-.10,c.cs*.992,0)}else hl[0].w=0;
 T.tick(dt);T.draw(eyeO,eyeD,dt);MO.tick(dt);MO.missTick(dt,on?c:null);if(on)MO.crewTick(dt);PE.tick(dt,eyeO,eyeD);F.tick(dt,now);UI.tick(rt,eyeQ);if(on){teach(rt);NAV.tick(dt,eyeQ)}X.tick(dt,rt);T.flush();potTick(c);C.lod(eyeO);
 X.ears(eyeO,eyeD,Y);const cl=PL.club,inC=cl.in(ME.HW.x,ME.HW.z)&&ME.HW.y<8,cd=Math.hypot(cl.x-ME.HW.x,cl.z-ME.HW.z);A.club.near=inC?1:Math.max(0,1-cd/34);if(A.club.el){if(A.club.near>0&&A.club.el.paused)A.club.el.play().catch(()=>{});if(A.club.near===0&&!A.club.el.paused)A.club.el.pause();const t=X.S.ac.currentTime;A.club.g.gain.setTargetAtTime(inC?.6:A.club.near*.22,t,.2);A.club.lp.frequency.setTargetAtTime(inC?16000:320,t,.2);A.radio.duck=inC?.15:1}
 A.tick(rt,c,c?c.lastGas||0:0);if(inC){U.uDynC.value[0].set(1,.1,.6).multiplyScalar(4*U.uBeat.value+.6);U.uDyn.value[0].set(cl.x-8,3.6,cl.z,.12);U.uDynC.value[1].set(.1,.5,1).multiplyScalar(3*(1-U.uBeat.value)+.5);U.uDyn.value[1].set(cl.x-15,3.6,cl.z,.12)}
 insideLight();fadeTick(rt);
 // passers-by notice what you're wearing and what you pull up in
 wetT-=dt;if(wetT<0){wetT=3.2;if(!c||Math.abs(c.vf)<9){const v=F.wornValue()+(c?c.spec.p*.25:0);if(v>3500&&Math.random()<Math.min(.85,.2+v/140000)){const n=PE.wow(ME.HW,15,1+Math.min(4,v/50000|0),c?'see':'ice','film');fans(n*(2+v/18000))}}}
 fc++;const every=on?(c?3:9)*(ql+1):5;if(mir&&!window.SKIP&&fc%every===0){t1.copy(eyeO);if(c)t1.y=c.p.y+1.3;water_.visible=true;mir.face(scene,t1)}
 if(!window.SKIP)ren.render(scene,cam)}
let water_=null;function potTick(c){const o=MO.P;UI.pot(c&&o.n?c:null,{n:o.n,v:o.v,t:o.t/6.5});if(c&&o.n){const sw=G.mods[c.n].parts.steer.at,da=G.mods[c.n].dash||[0,.6,1.2,.86];const m=UI.potBoard.m;T.local(c,sw[0]-(c.n==='espectro'?0:.44),da[3]+.20,da[2]+.20,t1);m.position.copy(t1);m.rotation.set(-.15,c.yaw+Math.PI,0,'YXZ');m.scale.setScalar(1.15)}}
let inK=0;function insideLight(){let p=null;for(const q of C.C.places)if(q.in(eyeO.x,eyeO.z)&&eyeO.y<7.5){p=q;break}let l=p?p.sh.l:null;if(eyeO.y>MO.TOP.y-5&&Math.hypot(eyeO.x-MO.TOP.x,eyeO.z-MO.TOP.z)<60)l=[1.0,.86,.68];else if(!l){let b=null,d=46;for(const q of C.C.places){const e=Math.hypot(q.x-eyeO.x,q.z-eyeO.z);if(e<d){d=e;b=q}}l=b?b.sh.l:[1,.9,.75]}U.uIn.value.set(...l);const near=Math.abs(eyeO.y-MO.TOP.y)<70&&Math.hypot(eyeO.x-MO.TOP.x,eyeO.z-MO.TOP.z)<260;if(MO.TOP.m){MO.TOP.m[0].visible=true;MO.TOP.m[1].visible=MO.TOP.m[2].visible=near}}
/* ---------- on a phone or computer: just look around ---------- */
const SPOT=[[505,2.1,-88,2.95,.10],[-296,1.9,-84,3.34,.22],[60,26,30,1.75,.02],[512,2.4,62,1.05,.10],[-604,2.2,2,.12,.06],[262,13,-90,.1,.02],[-172,15,-110,1.25,.2]];let sp=0,fy=SPOT[0][3],fp=SPOT[0][4],down=false,lx=0,ly=0,drag=0,ft=0;
function flat(dt){ft+=dt;const s=SPOT[sp];if(drag<=0&&!down)fy+=dt*.018;rig.position.set(0,0,0);rig.quaternion.identity();rig.scale.setScalar(1);cam.position.set(s[0],s[1]+Math.sin(ft*.4)*.05,s[2]);cam.rotation.set(fp,fy,0,'YXZ');cam.updateMatrixWorld();cam.getWorldDirection(eyeD);cam.getWorldQuaternion(eyeQ);eyeO.copy(cam.position);ME.HW.copy(eyeO);AP.APE.root.visible=false}
const cv=ren.domElement;cv.addEventListener('pointerdown',e=>{X.wake();A.init();down=true;lx=e.clientX;ly=e.clientY});addEventListener('pointermove',e=>{if(!down)return;drag=1;fy+=(e.clientX-lx)*.005;fp=W.clamp(fp+(e.clientY-ly)*.005,-1.2,1.3);lx=e.clientX;ly=e.clientY});addEventListener('pointerup',()=>down=false);
/* ---------- start ---------- */
(async()=>{try{const bar=k=>{$('go').textContent='Loading '+Math.round(k*100)+'%'},rest=()=>new Promise(r=>setTimeout(r));await load(ren,bar);await AP.loadApe();AP.bakeMoves();bar(.62);await rest();C.buildCity(m=>scene.add(m),shops);bar(.82);await rest();T.build(scene);await PE.build(scene);MO.build(scene);F.build(scene);F.setExtra(MO.extraCash);UI.add(scene);NAV.add(scene);bar(.9);await rest();paint();skyDome(scene);water_=water(scene);P.buildSolid();scene.add(X.points);scene.add(AP.APE.root);AP.APE.root.traverse(o=>o.layers.set(1));scene.add(UI.potBoard.m);
 const g=PL.garage,w=g.pt(0,-1.8);ME.spawn.pos.set(w[0],g.y+.03,w[1]);ME.spawn.yaw=g.a+.42;const mc=MO.cur(),q=g.pt(3.2,-6.2);mc.p.set(q[0],g.y,q[1]);mc.yaw=g.a;T.face(mc);ME.adj=Math.min(.34,Math.max(-.14,+(localStorage.getItem('allcash.ground')||localStorage.getItem('menace.ground')||0)))||0;P.dims();AP.APE.hand.value.copy(AP.lin('#6a5242'));const su=AP.lin('#17181c');AP.APE.suit.value.set(su.x,su.y,su.z,1);
 mir=new Mirror(ren,256);size();timeOfDay(CLOCK.t);C.lod(ME.spawn.pos,true);MO.goalMark();
 window.__m={NAV,ren,scene,cam,rig,ME,P,T,PE,MO,F,UI,A,X,W,C,PL,U,uT:U.uT,CLOCK,G,st,AP,mir,THREE,setSpot(s,y,p,t){SPOT[0]=[...s,y,p];sp=0;fy=y;fp=p;drag=1;if(t!==undefined)CLOCK.t=t;ME.HW.set(...s);C.lod(ME.HW,true);for(let i=0;i<6;i++)mir.face(scene,ME.HW)}};
 ren.setAnimationLoop(frame);const go=$('go');const ok=navigator.xr&&await navigator.xr.isSessionSupported('immersive-vr').catch(()=>false);
 if(ok){go.disabled=false;go.textContent='Enter VR';$('sub').textContent='You move with your arms, like in Gorilla Tag.';go.onclick=async()=>{X.wake();A.init();try{qm=13.9;qt=0;setQ(ql);ren.xr.setFramebufferScaleFactor(ql>1?.84:ql?.92:1);const s=await navigator.xr.requestSession('immersive-vr',{requiredFeatures:['local-floor']});ren.xr.setFoveation(1);await ren.xr.setSession(s);ME.aligned=false;let px=1900;const l=ren.xr.getBaseLayer&&ren.xr.getBaseLayer();if(l&&(l.textureHeight||l.framebufferHeight))px=l.textureHeight||l.framebufferHeight;X.pm.uniforms.uPx.value=px;C.C.halo.material.uniforms.uPx.value=px;try{if(s.supportedFrameRates&&s.supportedFrameRates.includes(72))s.updateTargetFrameRate(72)}catch(e){}$('top').hidden=go.hidden=true;CLOCK.t=.03;setTimeout(()=>{if((st.tut||0)<1)toast('All Cash',['You\'ve got one car and no money. Walk up to the car.'],7,'#3dff8a');else toast('Welcome back',[money(st.cash)+', '+Math.round(st.fans).toLocaleString('en-US')+' followers','Press Y for your phone.'],6,'#7df0a0');MO.goalMark()},1500);s.addEventListener('end',()=>{if(ME.car)T.getOut();ME.on=false;$('top').hidden=go.hidden=false;size()})}catch(e){$('sub').textContent='VR did not start: '+e.message}}}
 else{go.hidden=true;$('ph').hidden=false;$('sub').textContent='Best in your headset. Drag to look around.';$('sp').onclick=()=>{sp=(sp+1)%SPOT.length;fy=SPOT[sp][3];fp=SPOT[sp][4];drag=0;C.lod(V(...SPOT[sp]),true)};$('td').onclick=()=>{CLOCK.t=(CLOCK.t+.22)%1};$('so').onclick=()=>{X.wake();A.init();if(A.radio.on)A.skip(1);else A.play(0);A.radio.src=ME.HW}}
}catch(e){console.error(e);$('sub').textContent='Something broke while loading: '+e.message}})();
