// You and everyone else: CartoonsFR's chimp (CC BY 4.0), posed by where the hands are
import * as THREE from './lib/three.module.min.js';
import {GLTFLoader} from './lib/loaders/GLTFLoader.js';
import {V,U,LIT,LITR,G} from './gfx.js';
const Q=()=>new THREE.Quaternion(),Y=V(0,1,0);
const SIDE={L:{up:'Left_arm_start_05',fo:'Left_arm_end_06',ha:'Hand_07',sx:1},R:{up:'Right_Arm_Start_020',fo:'Right_Arm_End_021',ha:'Right_hand_022',sx:-1}};
const CH={L:[['Bone007_08','Bone008_09','Bone009_010','Bone010_011'],['Bone011_012','Bone012_013','Bone013_014','Bone014_015'],['Bone015_016','Bone016_017','Bone017_00','Bone018_018']],R:[['Bone023_023','Bone024_024','Bone025_025','Bone026_026'],['Bone027_027','Bone028_028','Bone029_029','Bone030_030'],['Bone031_031','Bone032_032','Bone033_033','Bone034_034']]};
const lin=h=>{const c=new THREE.Color(h);return V(c.r,c.g,c.b)};
export const APE={B:{},R:{},F:{L:[],R:[]},ix:{L:1,R:0},arm:.5,eyeY:.493,eye:V(),L1:.22,L2:.28,root:null,fur:{value:lin('#4a3122')},hand:{value:lin('#5e4637')},suit:{value:new THREE.Vector4(0,0,0,0)}};
const AVS=LIT.replace(/precision highp sampler2DArray;/,'')+`
#include <common>
#include <skinning_pars_vertex>
`;
const FRG=`
in vec3 vQ;
float bx(vec2 p,vec2 b,float a){vec2 d=abs(p)-b;return 1.-smoothstep(-a,a,max(d.x,d.y));}
vec3 cloth(int t,vec3 c,vec3 p){float u=p.z,v=p.y,a=max(fwidth(v)+fwidth(u),.001);
 if(t==4){vec2 q=vec2(u,v)*6.5,i=floor(q),f=fract(q)-.5;float k=mod(i.x+i.y,2.),w=a*6.5,r=length(f),m;if(k<.5){float d=abs(f.x)+abs(f.y);m=(1.-smoothstep(.34-w,.34+w,d))*smoothstep(.20-w,.20+w,d)+1.-smoothstep(.09-w,.09+w,d);}else{float an=atan(f.y,f.x);float pt=.16+.20*abs(cos(an*2.));m=(1.-smoothstep(pt-w,pt+w,r))*smoothstep(.07-w,.07+w,r);}return mix(vec3(.060,.022,.010),vec3(.74,.46,.13),clamp(m,0.,1.)*(1.-smoothstep(.35,1.,w)*.5));}
 if(t==5){vec2 q=vec2(u,v)*7.5;q.x+=.5*mod(floor(q.y),2.);vec2 f=fract(q)-.5;float w=a*7.5,m=max(1.-smoothstep(.035,.035+w,abs(length(f-vec2(.13,0.))-.20)),1.-smoothstep(.035,.035+w,abs(length(f+vec2(.13,0.))-.20)));vec3 b=mix(vec3(.72,.62,.44),vec3(.24,.12,.04),m*.9);float s=abs(u);b=mix(b,vec3(.01,.16,.06),1.-smoothstep(.115,.115+a,s));return mix(b,vec3(.55,.01,.015),1.-smoothstep(.04,.04+a,s));}
 if(t==6){float x=u*15.,y=v*15.;float g=sin(x+1.9*sin(y*.8))*sin(y+1.9*sin(x*.8)),w=fwidth(g)+.02;float m=smoothstep(.18-w,.18+w,abs(g))*(1.-smoothstep(.62-w,.62+w,abs(g)));float bd=step(.5,fract(v*1.35+.1))*0.;vec3 b=mix(vec3(.008,.008,.012),vec3(.80,.50,.10),m);float k=abs(fract(v*1.6)-.5);return mix(b,mix(vec3(.80,.50,.10),vec3(.01),step(.5,fract(u*9.))*step(.43,k)),smoothstep(.40,.41,k));}
 if(t==7){vec2 q=vec2(u,v)*5.;q.x+=.5*mod(floor(q.y),2.);vec2 f=fract(q)-.5;float an=mod(floor(q.x)+floor(q.y)*2.,3.)*1.1-.9,cs=cos(an),sn=sin(an);f=mat2(cs,sn,-sn,cs)*f;float w=a*5.;float m=(1.-smoothstep(.30-w,.30+w,length(f)))*smoothstep(.27-w,.27+w,length(f-vec2(0.,.15)));return mix(c,vec3(.95,.68,.03),m);}
 if(t==8){float s=smoothstep(.5-a*5.,.5+a*5.,abs(fract((u+v)*5.)*2.-1.));float arm=smoothstep(.30,.34,abs(u));vec3 b=mix(vec3(.78),mix(vec3(.02),vec3(.78),s),arm);float bar=bx(vec2(u,v-.74),vec2(.20,.05),a);return mix(b,vec3(.95,.22,.01),bar);}
 if(t==9){vec2 q=vec2(u,v)*6.;vec2 i=floor(q),f=fract(q)-.5;float w=a*6.,k=mod(i.x+i.y,2.);float cr=max(bx(f,vec2(.055,.34),w),bx(f-vec2(0.,.06),vec2(.24,.055),w)),fg=(1.-smoothstep(-w,w,abs(f.x)-(.18-(f.y+.25)*-.0-max(0.,.25-f.y)*.36)))*step(-.25,f.y)*step(f.y,.25);return mix(vec3(.012),vec3(.62,.66,.72),mix(cr,fg,k));}
 return c;}
in vec3 vP,vN;in vec2 vU;in float vH;flat in float vT;flat in vec4 vC;in float vK,vY,vSh;flat in vec4 vS;uniform sampler2D tFace,tFur;uniform vec3 uHand,uEar;out vec4 o;
void main(){vec3 n=normalize(vN);vec3 a;int t=int(vT+.5);if(t==2){a=texture(tFace,vU).rgb;if(vC.a>.5)a=vec3(dot(a,vec3(.3,.6,.1)))*vC.rgb*1.6;}
 else{float f=texture(tFur,vU).r/.412;vec3 h=vC.a>.5?vC.rgb:uHand;if(t==0){float m=smoothstep(.35,.8,vH);a=mix(vC.rgb,h,m)*mix(f,1.,.55*m);}else{float e=smoothstep(1.,1.3,vY);a=mix(vC.rgb*f,(vC.a>.5?vC.rgb:uEar)*mix(f,1.,.75),e);}
  if(vS.w>.5&&(t==0||vS.w>3.5&&vY<1.)){float q=smoothstep(.46,.54,vSh);vec3 c=vS.rgb;int ty=int(vS.w+.5);if(ty==2)c=mix(c,vec3(.85),step(.5,fract(vY*3.1)));if(ty==3)c*=vY>.62?.45:1.;if(ty>3)c=cloth(ty,c,vQ*.5);a=mix(a,c*(.86+.14*f)*(1.-.35*(1.-smoothstep(.54,.62,vSh))),q);}}
 vec3 e=normalize(vP-cameraPosition);vec3 c=lit(a,vP,n);c+=skyc(reflect(e,n))*pow(1.-max(0.,-dot(e,n)),3.)*(vC.a>.5?.5:.12)*uDim;
 if(vK>0.){c=mix(c,lit(vec3(.3,.27,.25),vP,n),smoothstep(0.,.3,vK));c+=vec3(1.,.36,.08)*1.3*smoothstep(0.,.06,vK)*(1.-smoothstep(.06,.5,vK));}
 o=vec4(fin(c,vP),1.);}`;
const texs={};
async function img(u,srgb,rep){const b=await(await fetch(u)).blob(),m=await createImageBitmap(b,{colorSpaceConversion:'none',premultiplyAlpha:'none'}),t=new THREE.Texture(m);t.flipY=false;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=2;t.needsUpdate=true;return t}
function handOf(j,w){const h=i=>i>7.5&&i<23.5||i>26.5&&i<42.5?1:0;return h(j[0])*w[0]+h(j[1])*w[1]+h(j[2])*w[2]+h(j[3])*w[3]}
const TOR=new Set([0,1,2,5,24]),UPA=new Set([6,25]),FOA=new Set([7,26]);function shirtOf(j,w,long){let s=0;for(let i=0;i<4;i++)if(TOR.has(j[i])||UPA.has(j[i])||long&&FOA.has(j[i]))s+=w[i];return s}
export async function loadApe(){[texs.face,texs.fur]=await Promise.all([img('data/tex/face.webp',true),img('data/tex/fur.webp',false,true)]);
 const g=await new GLTFLoader().loadAsync('models/ape.glb'),model=g.scene,root=new THREE.Group(),hold=new THREE.Group(),B=APE.B,R=APE.R;let face=null;hold.add(model);hold.rotation.y=-Math.PI/2;root.add(hold);
 const ms=[];model.traverse(o=>{if(o.isBone)B[o.name]=o;if(o.isSkinnedMesh)ms.push(o)});
 for(const o of ms){const n=o.material.name,t=n==='Main_Fur'?0:n==='Other_Fur'?1:2;if(t===2)face=o;o.frustumCulled=false;const J=o.geometry.attributes.skinIndex,W=o.geometry.attributes.skinWeight,h=new Float32Array(J.count),sv=new Float32Array(J.count);for(let i=0;i<J.count;i++)sv[i]=shirtOf([J.getX(i),J.getY(i),J.getZ(i),J.getW(i)],[W.getX(i),W.getY(i),W.getZ(i),W.getW(i)],true);o.geometry.setAttribute('slv',new THREE.BufferAttribute(sv,1));for(let i=0;i<J.count;i++)h[i]=handOf([J.getX(i),J.getY(i),J.getZ(i),J.getW(i)],[W.getX(i),W.getY(i),W.getZ(i),W.getW(i)]);o.geometry.setAttribute('hnd',new THREE.BufferAttribute(h,1));
  o.material=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,uniforms:{...U,uFurC:APE.fur,uHand:APE.hand,uEar:{value:lin('#93746d')},tFace:{value:texs.face},tFur:{value:texs.fur},uPart:{value:t},uSuit:APE.suit},
   vertexShader:`#include <common>\n#include <skinning_pars_vertex>\nin float hnd,slv;uniform vec4 uSuit;uniform vec3 uFurC;uniform float uPart;out vec3 vP,vN;out vec2 vU;out float vH;flat out float vT;flat out vec4 vC;out float vK,vY,vSh;out vec3 vQ;flat out vec4 vS;
   void main(){vQ=position;vSh=slv;vS=uSuit;vU=uv;vH=hnd;vT=uPart;vC=vec4(uFurC,0.);vK=0.;vY=position.y;vec3 objectNormal=normal;vec3 transformed=position;
   #include <skinbase_vertex>
   #include <skinnormal_vertex>
   #include <skinning_vertex>
   vec4 w=modelMatrix*vec4(transformed,1.);vP=w.xyz;vN=mat3(modelMatrix)*objectNormal;gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:LIT+FRG})}
 const wp=k=>B[k].getWorldPosition(V());root.updateMatrixWorld(true);const raw=wp(SIDE.L.up).distanceTo(wp(SIDE.L.fo))+wp(SIDE.L.fo).distanceTo(wp(SIDE.L.ha));hold.scale.setScalar(APE.arm/raw);root.updateMatrixWorld(true);
 APE.L1=wp(SIDE.L.up).distanceTo(wp(SIDE.L.fo));APE.L2=wp(SIDE.L.fo).distanceTo(wp(SIDE.L.ha));
 const pa=face.geometry.attributes.position,e=V(),t=V();let n=0;face.geometry.computeBoundingBox();const fb=face.geometry.boundingBox,f0=fb.min.y+.67*(fb.max.y-fb.min.y),f1=fb.min.y+.84*(fb.max.y-fb.min.y);face.skeleton.update();
 for(let i=0;i<pa.count;i++){const y=pa.getY(i),z=Math.abs(pa.getZ(i));if(y>f0&&y<f1&&z>.18&&z<.42){t.fromBufferAttribute(pa,i);face.applyBoneTransform(i,t);e.add(t.applyMatrix4(face.matrixWorld));n++}}
 e.divideScalar(Math.max(n,1));hold.position.y+=APE.eyeY-e.y;root.updateMatrixWorld(true);e.y=APE.eyeY;APE.eye.copy(e);
 for(const k in B)R[k]={q:B[k].quaternion.clone(),p:B[k].position.clone(),wq:B[k].getWorldQuaternion(Q())};
 for(const s of['L','R']){const ha=B[SIDE[s].ha],wq=R[ha.name].wq;let best=null,bd=-2;for(const a of[V(1,0,0),V(-1,0,0),V(0,0,1),V(0,0,-1)]){const d=-a.clone().applyQuaternion(wq).y;if(d>bd){bd=d;best=a}}ha.userData.palm=best;const pw=best.clone().applyQuaternion(wq);
  CH[s].forEach(c=>APE.F[s].push(c.filter(k=>B[k]).map((k,j)=>{const d=V(0,1,0).applyQuaternion(R[k].wq),ax=V().crossVectors(d,pw).normalize();return{b:B[k],ax:ax.applyQuaternion(R[k].wq.clone().invert()),base:j===0}})));
  const tip=c=>wp(c.filter(k=>B[k]).pop()),th=tip(CH[s][2]);APE.ix[s]=tip(CH[s][0]).distanceTo(th)<tip(CH[s][1]).distanceTo(th)?0:1}
 APE.skel=face.skeleton;APE.root=root;return root}
/* ---------- posing ---------- */
const a=[...Array(16)].map(()=>V()),qW=Q(),qR=Q(),qA=Q(),qH=Q(),qC=Q(),mA=new THREE.Matrix4(),mB=new THREE.Matrix4();
function setWQ(o,q){o.parent.updateWorldMatrix(true,false);o.parent.getWorldQuaternion(qW);o.quaternion.copy(qW.invert().multiply(q));o.updateMatrixWorld(true)}
function aim(b,d){qR.copy(APE.root.quaternion).multiply(APE.R[b.name].wq);a[14].copy(Y).applyQuaternion(qR);qA.setFromUnitVectors(a[14],a[15].copy(d).normalize()).multiply(qR);setWQ(b,qA)}
function handTo(h,F,P){const f=a[13].copy(F).normalize(),p=a[14].copy(P).addScaledVector(f,-P.dot(f)).normalize(),b=a[15].crossVectors(f,p);mA.makeBasis(Y,h.userData.palm,a[7].crossVectors(Y,h.userData.palm));mB.makeBasis(f,p,b).multiply(mA.transpose());qH.setFromRotationMatrix(mB);setWQ(h,qH)}
export function arm(s,W,pole,F,P,k){const S=SIDE[s],B=APE.B,R=APE.R,up=B[S.up],fo=B[S.fo],ha=B[S.ha];const Sh=up.getWorldPosition(a[8]),D=a[9].subVectors(W,Sh),len=D.length();let L1=APE.L1*k,L2=APE.L2*k;const st=Math.min(1.6,Math.max(1,len/((L1+L2)*.985)));if(st>1.0005){fo.position.copy(R[S.fo].p).multiplyScalar(st);ha.position.copy(R[S.ha].p).multiplyScalar(st);L1*=st;L2*=st}
 const d=Math.min(Math.max(len,Math.abs(L1-L2)+.01*k),L1+L2-.003*k);D.normalize();const q=(L1*L1-L2*L2+d*d)/(2*d),hh=Math.sqrt(Math.max(L1*L1-q*q,0)),pp=a[10].copy(pole).addScaledVector(D,-pole.dot(D));if(pp.lengthSq()<1e-8)pp.set(0,-1,0);pp.normalize();
 const E=a[11].copy(Sh).addScaledVector(D,q).addScaledVector(pp,hh),Wr=a[12].copy(Sh).addScaledVector(D,d);aim(up,a[13].subVectors(E,Sh));aim(fo,a[13].subVectors(Wr,E));handTo(ha,F,P)}
export function curl(s,ci,co,ct){APE.F[s].forEach((ch,n)=>{const c=n===2?ct:n===APE.ix[s]?ci:co;ch.forEach(j=>j.b.quaternion.copy(APE.R[j.b.name].q).multiply(qC.setFromAxisAngle(j.ax,(j.base?.15:.62)*c*(n===2?1.1:1.35))))})}
export function rest(){for(const n in APE.R){APE.B[n].quaternion.copy(APE.R[n].q);APE.B[n].position.copy(APE.R[n].p);APE.B[n].scale.setScalar(1)}}
/* your own body: eyes where yours are, hands where yours are */
const mF=V(),mU=V(),mq=Q(),W=V(),F=V(),P=V(),pole=V(),X=V(),Yv=V(),gq=Q();
export function poseMe(k,HW,yaw0,headQ,hands,yawQ){const root=APE.root;mq.copy(yawQ).multiply(headQ);mF.set(0,0,-1).applyQuaternion(mq);mU.set(0,1,0).applyQuaternion(mq);const yaw=Math.atan2(mF.x-mU.x*mF.y,mF.z-mU.z*mF.y),c=Math.cos(yaw),s=Math.sin(yaw),e=APE.eye;
 root.rotation.set(0,yaw,0);root.scale.setScalar(k);root.position.set(HW.x-k*(e.x*c+e.z*s),HW.y-k*e.y,HW.z-k*(-e.x*s+e.z*c));rest();APE.B.Head_Bone_03.scale.setScalar(.0001);root.updateMatrixWorld(true);
 for(const h of hands){const S=h.arm>0?'L':'R',sx=SIDE[S].sx,sg=-sx;pole.set(sx*c*.6-s*.25,-1,-sx*s*.6-c*.25);
  if(!h.tracked){W.set(sx*.23,.035,.03).applyMatrix4(root.matrixWorld);F.set(sx*.25,-.05,1).applyQuaternion(root.quaternion);P.set(0,-1,.03).applyQuaternion(root.quaternion);arm(S,W,pole,F,P,k);curl(S,.12,.12,.1);continue}
  if(h.gunq){X.set(1,0,0).applyQuaternion(h.gunq);F.set(0,-.10,-1).applyQuaternion(h.gunq).normalize();P.copy(X).negate();W.copy(h.gunp).addScaledVector(F,-.080*k).addScaledVector(X,.006*k);arm(S,W,pole,F,P,k);curl(S,.25+.5*h.t,1,.55);continue}
  gq.copy(yawQ).multiply(h.q);Yv.copy(Y).applyQuaternion(gq);X.set(1,0,0).applyQuaternion(gq);F.copy(Yv).negate();P.copy(X).multiplyScalar(-sg);W.copy(h.last).addScaledVector(Yv,.075*k).addScaledVector(X,sg*.035*k);arm(S,W,pole,F,P,k);
  if(h.flat)curl(S,.10,.12,.15);else if(h.snap>0)curl(S,.45,.62,.8);else curl(S,.12+.7*h.t,.12+.7*h.g,.1+.6*Math.max(h.t,h.g));if(APE.big>1)APE.B[SIDE[S].ha].scale.setScalar(APE.big)}}
/* ---------- the crowd ---------- */
// every move is worked out once on your own skeleton, then all of them are drawn together
const N=32;const sm=x=>x*x*(3-2*x);
const MOVES={ // t 0..1 -> {L:[x,y,z],R:[..] wrists in the ape's own space (+z ahead, +x its left), y: height, p: lean, r: roll, h:[turn,nod]}
 idle:t=>{const b=Math.sin(t*6.283);return{L:[.25,.05,.06],R:[-.25,.05,.06],y:b*.008,p:.02,r:0,h:[Math.sin(t*6.283)*.5,b*.04]}},
 walk:t=>{const f=u=>{u=((u%1)+1)%1;return u<.55?[.05,.30-u/.55*.5]:[.05+Math.sin((u-.55)/.45*3.1416)*.16,-.2+sm((u-.55)/.45)*.5]},l=f(t),r=f(t+.5);return{L:[.22,l[0],l[1]],R:[-.22,r[0],r[1]],y:Math.abs(Math.sin(t*6.283))*.03,p:.1,r:Math.sin(t*6.283)*.07,h:[0,-.05]}},
 run:t=>{const f=u=>{u=((u%1)+1)%1;return u<.4?[.05,.38-u/.4*.66]:[.05+Math.sin((u-.4)/.6*3.1416)*.3,-.28+sm((u-.4)/.6)*.66]},l=f(t),r=f(t+.42);return{L:[.24,l[0],l[1]],R:[-.24,r[0],r[1]],y:.03+Math.abs(Math.sin(t*6.283+.6))*.1,p:.34,r:Math.sin(t*6.283)*.1,h:[0,-.25]}},
 hands:t=>{const q=Math.sin(t*6.283*8)*.012;return{L:[.27+q,.80,.10],R:[-.27+q,.80-q,.10],y:q*.3,p:-.08,r:q,h:[Math.sin(t*6.283)*.1,.05],o:1}},
 cower:t=>{const q=Math.sin(t*6.283*9)*.01;return{L:[.10+q,.56,.16],R:[-.10+q,.55,.16],y:-.10+q*.4,p:.45,r:q,h:[0,.5],o:1}},
 talk:t=>{const s=Math.sin(t*6.283*2),c=Math.cos(t*6.283*3);return{L:[.25,.05,.06],R:[-.26-c*.05,.46+s*.07,.30+c*.04],y:.006*s,p:.02,r:-.04,h:[s*.12,c*.07],o:1}},
 flail:t=>{const s=Math.sin(t*6.283*3),c=Math.cos(t*6.283*3);return{L:[.34,.55+s*.25,c*.2],R:[-.34,.55-s*.25,-c*.2],y:0,p:0,r:0,h:[s*.3,c*.3],o:1}},
 wave:t=>{const s=Math.sin(t*6.283*3);return{L:[.25,.05,.06],R:[-.22+s*.11,.84,.12],y:.01*Math.abs(s),p:-.04,r:.03*s,h:[.05*s,-.06],o:1}},
 dance:t=>{const s=Math.sin(t*6.283),c=Math.cos(t*6.283*2),u=Math.sin(t*6.283+1.1);return{L:[.27+s*.05,.58+u*.20,.18],R:[-.27+s*.05,.58-u*.20,.18],y:Math.abs(c)*.05,p:.04+c*.05,r:s*.16,h:[s*.25,c*.16],o:1}},
 dj:t=>{const c=Math.cos(t*6.283*2),s=Math.sin(t*6.283);return{L:[.20,.10+Math.max(0,s)*.05,.36],R:s>0?[-.20,.12,.36]:[-.22,.76-c*.06,.16],y:Math.abs(c)*.03,p:.10+c*.04,r:0,h:[s*.1,.16+c*.14],o:1}},
 film:t=>{const s=Math.sin(t*6.283),c=Math.cos(t*6.283*2);return{L:[.25,.05,.06],R:[-.13+s*.012,.60+c*.008,.40],y:.005*s,p:.0,r:.02*s,h:[-.05,-.04],o:1}},
 cheer:t=>{const s=Math.sin(t*6.283*2),c=Math.abs(Math.cos(t*6.283*2));return{L:[.27,.78+s*.08,.10],R:[-.27,.78-s*.08,.10],y:c*.07,p:-.05,r:s*.05,h:[s*.1,-.15],o:1}},
 sit:t=>{const s=Math.sin(t*6.283);return{L:[.17,.33+s*.006,.38],R:[-.17,.33-s*.006,.38],y:0,p:-.04,r:0,h:[s*.10,0],o:1}},
 lean:t=>{const s=Math.sin(t*6.283);return{L:[.30,.20+s*.01,.20],R:[-.24,.12,.24],y:0,p:-.10,r:.05,h:[s*.45,.02],o:1}},
 grab:t=>{const s=Math.sin(t*6.283);return{L:[.20,.04+Math.max(0,s)*.35,.34],R:[-.20,.04+Math.max(0,-s)*.35,.34],y:-.04,p:.42,r:s*.06,h:[s*.2,.2]}},
 press:t=>{const u=.5-.5*Math.cos(t*6.283),h=.44+.40*u;return{L:[.25,h,.13],R:[-.25,h,.13],y:-.03+u*.03,p:-.05,r:Math.sin(t*6.283)*.02,h:[0,-.12+u*.1],o:1,fist:1}},
 curl:t=>{const l=.5-.5*Math.cos(t*6.283),r=1-l;return{L:[.26,.14+.36*l,.20+.08*Math.sin(l*3.14)],R:[-.26,.14+.36*r,.20+.08*Math.sin(r*3.14)],y:.006,p:-.02,r:(l-.5)*.06,h:[(l-.5)*-.5,.12],o:1,fist:1}},
 flex:t=>{const q=Math.sin(t*6.283*4)*.008,k=t<.5?1:0,s=Math.sin(t*6.283);return k?{L:[.33,.72+q,.03],R:[-.33,.72-q,.03],y:.01,p:-.06,r:s*.10,h:[s*.5,-.08],o:1,fist:1}:{L:[.15,.34+q,.30],R:[-.15,.34-q,.30],y:-.02,p:.20,r:s*.06,h:[s*.3,.05],o:1,fist:1}},
 pushup:t=>{const u=.5-.5*Math.cos(t*6.283);return{L:[.27,.02,.42],R:[-.27,.02,.42],y:-.16+.14*u,p:1.02,r:0,h:[0,-.75],fist:1}},
 pullup:t=>{const u=.5-.5*Math.cos(t*6.283);return{L:[.27,.86,.03],R:[-.27,.86,.03],y:.03+.26*u,p:-.06,r:0,h:[0,-.25*u],o:1,fist:1}},
 box:t=>{const a=Math.max(0,Math.sin(t*6.283*2)),b=Math.max(0,-Math.sin(t*6.283*2));return{L:[.13-.05*a,.46,.20+.34*a],R:[-.13+.05*b,.46,.20+.34*b],y:.02*Math.abs(Math.cos(t*12.566)),p:.12,r:(a-b)*.10,h:[(a-b)*-.15,.05],o:1,fist:1}},
 sun:t=>{const s=Math.sin(t*6.283);return{L:[.24,.16,-.34],R:[-.24,.16,-.34],y:-.10+s*.004,p:-1.38,r:0,h:[s*.15,.35],o:1}},
 skate:t=>{const s=Math.sin(t*6.283);return{L:[.34,.30+s*.10,s*.24],R:[-.34,.30-s*.10,-s*.24],y:.10,p:.26,r:s*.16,h:[s*.1,-.18]}},
 sip:t=>{const u=Math.max(0,Math.sin(t*6.283));return{L:[.25,.05,.06],R:[-.14-.06*(1-u),.28+.26*u,.30-.06*u],y:.004,p:-.05*u,r:0,h:[Math.sin(t*6.283*2)*.15*(1-u),-.15*u],o:1}},
 hero:()=>({L:[.20,.16,.02],R:[-.20,.80,.16],y:0,p:-.05,r:0,h:[.18,-.18],fist:1})};
export const CLIP={};Object.keys(MOVES).forEach((k,i)=>CLIP[k]=i*N);
let poseTex=null;
export function bakeMoves(){const names=Object.keys(MOVES),nb=APE.skel.bones.length,D=new Float32Array(nb*3*names.length*N*4),root=APE.root,m=new THREE.Matrix4();root.position.set(0,0,0);root.rotation.set(0,0,0);root.scale.setScalar(1);const hold=root.children[0],hp=hold.position.clone(),hq=hold.quaternion.clone(),eu=new THREE.Euler(),tq=Q();
 const save={};names.forEach((nm,c)=>{for(let f=0;f<N;f++){const o=MOVES[nm](f/N);rest();eu.set(o.p,0,o.r);tq.setFromEuler(eu);hold.quaternion.copy(tq).multiply(hq);hold.position.copy(hp).sub(V(0,.25,0)).applyQuaternion(tq).add(V(0,.25+o.y,0));root.updateMatrixWorld(true);
   const H=APE.B.Head_Bone_03;H.getWorldQuaternion(qW);eu.set(o.h[1],o.h[0],0);qA.setFromEuler(eu).multiply(qW);setWQ(H,qA);
   for(const s of['L','R']){const sx=SIDE[s].sx,w=o[s];W.set(...w);const high=w[1]>.3;pole.set(sx*.7,high?-.6:.3,high?-.1:-.8);if(high){F.set(sx*.1,1,.1);P.set(0,0,1);if(nm==='press'||nm==='pullup'){F.set(0,1,.25);P.set(0,.2,1)}if(nm==='curl'){F.set(0,.7,.7);P.set(0,.7,-.7)}if(nm==='flex'){F.set(-sx*.7,.6,0);P.set(-sx*.5,-.6,0)}if(nm==='box'){F.set(0,.25,1);P.set(0,-1,.2)}if(nm==='sip'){F.set(sx*.5,.3,.8);P.set(-sx,0,.2)}if(nm==='cower'){F.set(-sx*.5,.8,-.3);P.set(0,-.3,-1)}if(nm==='talk'){F.set(sx*.2,.5,.8);P.set(-sx*.3,.9,0)}}else{F.set(sx*.25,-.05,1);P.set(0,-1,.03)}arm(s,W,pole,F,P,1);curl(s,o.fist?1:.12,o.fist?1:.14,o.fist?.8:.1)}
   root.updateMatrixWorld(true);APE.skel.bones.forEach((b,i)=>{m.multiplyMatrices(b.matrixWorld,APE.skel.boneInverses[i]);const e=m.elements,q=((c*N+f)*nb*3+i*3)*4;for(let r=0;r<3;r++){D[q+r*4]=e[r];D[q+r*4+1]=e[4+r];D[q+r*4+2]=e[8+r];D[q+r*4+3]=e[12+r]}})}});
 hold.position.copy(hp);hold.quaternion.copy(hq);rest();root.updateMatrixWorld(true);poseTex=new THREE.DataTexture(D,nb*3,names.length*N,THREE.RGBAFormat,THREE.FloatType);poseTex.minFilter=poseTex.magFilter=THREE.NearestFilter;poseTex.needsUpdate=true}
export async function crowd(n){const j=await(await fetch('data/ape.json')).json(),b=await(await fetch('data/ape.bin')).arrayBuffer(),A=(T,i,c)=>new T(b,j.at[i],j.nv*c),g=new THREE.InstancedBufferGeometry(),J=A(Uint8Array,3,4),Wt=A(Uint8Array,4,4),h=new Float32Array(j.nv*3),T=A(Uint8Array,5,1);for(let i=0;i<j.nv;i++){const jj=J.subarray(i*4,i*4+4),ww=[...Wt.subarray(i*4,i*4+4)].map(v=>v/255);h[i*3]=handOf(jj,ww);h[i*3+1]=T[i];h[i*3+2]=shirtOf(jj,ww,false);}
 g.setAttribute('position',new THREE.BufferAttribute(A(Float32Array,0,3),3));g.setAttribute('normal',new THREE.BufferAttribute(A(Float32Array,1,3),3));g.setAttribute('uv',new THREE.BufferAttribute(A(Float32Array,2,2),2));g.setAttribute('jt',new THREE.BufferAttribute(J,4));g.setAttribute('wt',new THREE.BufferAttribute(Wt,4,true));g.setAttribute('hp',new THREE.BufferAttribute(h,3));g.setIndex(new THREE.BufferAttribute(new Uint16Array(b,j.at[6],j.ni),1));
 const at=c=>{const q=new THREE.InstancedBufferAttribute(new Float32Array(n*c),c);q.setUsage(THREE.DynamicDrawUsage);return q};const im=at(16,'instanceMatrix'),col=at(4,'iC'),an=at(4,'iM'),sh=at(4,'iS');const neck=new THREE.Vector3().setFromMatrixPosition(APE.skel.boneInverses[3].clone().invert());g.instanceCount=n;   // iM: from frame, to frame, blend, when it turned to ash
 const m=new THREE.Mesh(g,new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,uniforms:{...U,tPose:{value:poseTex},uHand:{value:lin('#5e4637')},uEar:{value:lin('#93746d')},tFace:{value:texs.face},tFur:{value:texs.fur},uNeck:{value:neck}},
  vertexShader:`precision highp float;precision highp sampler2D;in vec3 position,normal,hp;in vec2 uv;in vec4 iS;uniform vec3 uNeck;flat out vec4 vS;out float vSh;in vec4 jt,wt;in mat4 instanceMatrix;in vec4 iC,iM;uniform mat4 viewMatrix,projectionMatrix;uniform sampler2D tPose;uniform float uT;out vec3 vP,vN;out vec2 vU;out vec3 vQ;out float vH;flat out float vT;flat out vec4 vC;out float vK,vY;
  mat4x3 bn(float f){ivec2 b;mat4 m=mat4(0.);vec4 x=vec4(0.),y=vec4(0.),z=vec4(0.);int r=int(f+.5);for(int i=0;i<4;i++){float w=wt[i];if(w<.004)continue;int c=int(jt[i]+.5)*3;x+=texelFetch(tPose,ivec2(c,r),0)*w;y+=texelFetch(tPose,ivec2(c+1,r),0)*w;z+=texelFetch(tPose,ivec2(c+2,r),0)*w;}return transpose(mat3x4(x,y,z));}
  void main(){mat4x3 m=bn(iM.y);if(iM.z<.99){mat4x3 q=bn(iM.x);m=q*(1.-iM.z)+m*iM.z;}vec3 p=m*vec4(position,1.),n=mat3(m)*normal;vec4 hj=step(vec4(2.5),jt)*step(jt,vec4(4.5));float hd=dot(hj,wt);int md=int(iS.w*.1+.01);vS=vec4(iS.rgb,mod(iS.w,10.));vSh=hp.z;if(md==1&&hd>.5||md==2&&hd<=.5)p=m*vec4(uNeck,1.);vU=uv;vH=hp.x;vT=hp.y;vC=iC;vY=position.y;vQ=position;vK=iM.w>0.?clamp((uT-iM.w)/.9,0.,1.):0.;if(vK>0.){p*=1.-vK*vK;p.y+=vK*vK*.5;}
  vec4 w=instanceMatrix*vec4(p,1.);vP=w.xyz;vN=mat3(instanceMatrix)*n;gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:LITR+FRG}));m.frustumCulled=false;const fg=new THREE.InstancedBufferGeometry();for(const k in g.attributes)fg.setAttribute(k,g.attributes[k]);const fm=new THREE.InstancedBufferAttribute(new Float32Array(n*16),16);fm.setUsage(THREE.DynamicDrawUsage);fg.setIndex(new THREE.BufferAttribute(new Uint16Array(await(await fetch('data/apefar.bin')).arrayBuffer()),1));fg.instanceCount=n;const farMesh=new THREE.Mesh(fg,m.material);farMesh.frustumCulled=false;const fg2=new THREE.InstancedBufferGeometry();for(const k in g.attributes)fg2.setAttribute(k,g.attributes[k]);fg2.setIndex(new THREE.BufferAttribute(new Uint16Array(await(await fetch('data/apefar2.bin')).arrayBuffer()),1));fg2.instanceCount=0;const farMesh2=new THREE.Mesh(fg2,m.material);farMesh2.frustumCulled=false;farMesh.add(farMesh2);farMesh2.layers.set(1);
 // hats and capes ride along on one bone
 const hj=await(await fetch('data/hats.json')).json(),hb=await(await fetch('data/hats.bin')).arrayBuffer(),hP=new THREE.BufferAttribute(new Int16Array(hb,hj.at[0],hj.n*3),3),hN=new THREE.BufferAttribute(new Int8Array(hb,hj.at[1],hj.n*4),4,true),hC=new THREE.BufferAttribute(new Uint8Array(hb,hj.at[2],hj.n*4),4,true),wear=new Uint8Array(n),cape=new Uint8Array(n),tint=new Float32Array(n*3).fill(1),HN=n+14,prop=[];
 const HT=hj.hats.map(([name,st,ct,jt])=>{const q=new THREE.InstancedBufferGeometry();q.setAttribute('position',hP);q.setAttribute('normal',hN);q.setAttribute('hc',hC);q.setDrawRange(st,ct);const A={};for(const[k,c]of[['instanceMatrix',16],['iM',4],['iS',4]]){const t=new THREE.InstancedBufferAttribute(new Float32Array(HN*c),c);t.setUsage(THREE.DynamicDrawUsage);q.setAttribute(k,t);A[k]=t}q.instanceCount=0;
  const h=new THREE.Mesh(q,new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,side:THREE.DoubleSide,uniforms:{...U,tPose:{value:poseTex},uJ:{value:jt}},vertexShader:`precision highp float;precision highp sampler2D;in vec3 position,normal;in vec4 hc;in mat4 instanceMatrix;in vec4 iM,iS;uniform mat4 viewMatrix,projectionMatrix;uniform sampler2D tPose;uniform float uT;uniform int uJ;out vec3 vP,vN,vC;out float vK;
   mat4x3 bn(float f){int c=uJ*3,r=int(f+.5);return transpose(mat3x4(texelFetch(tPose,ivec2(c,r),0),texelFetch(tPose,ivec2(c+1,r),0),texelFetch(tPose,ivec2(c+2,r),0)));}
   void main(){mat4x3 m=bn(iM.y);if(iM.z<.99)m=bn(iM.x)*(1.-iM.z)+m*iM.z;vec3 q=position*.001,p,N;if(iS.w>90.){float s=length(m[0]);p=(q-vec3(.2,2.3,0.)).zyx*vec3(-1.,1.,1.)*s;N=normal.zyx*vec3(-1.,1.,1.);}else{p=m*vec4(q,1.);N=mat3(m)*normal;int md=int(iS.w*.1+.01);if(uJ==3&&md==1||uJ!=3&&md==2)p=m*vec4(.2,2.,0.,1.);}
   vC=mix(hc.rgb,hc.rgb*iS.rgb,hc.a);vK=iM.w>0.?clamp((uT-iM.w)/.9,0.,1.):0.;if(vK>0.){p*=1.-vK*vK;p.y+=vK*vK*.5;}vec4 w=instanceMatrix*vec4(p,1.);vP=w.xyz;vN=mat3(instanceMatrix)*N;gl_Position=projectionMatrix*viewMatrix*w;}`,
   fragmentShader:LITR+`in vec3 vP,vN,vC;in float vK;out vec4 o;void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;vec3 c=lit(vC,vP,n);if(vK>0.)c=mix(c,lit(vec3(.3,.27,.25),vP,n),smoothstep(0.,.3,vK));o=vec4(fin(c,vP),1.);}`}));h.frustumCulled=false;h.name=name;m.add(h);return{name,h,q,A,k:0}});
 const don=(t,S,a,ms,R,i,w)=>{const k=t.k++;if(k>=HN)return;for(let j=0;j<16;j++)t.A.instanceMatrix.array[k*16+j]=S[a+j];for(let j=0;j<4;j++)t.A.iM.array[k*4+j]=ms[i*4+j];t.A.iS.array[k*4]=R[i*3];t.A.iS.array[k*4+1]=R[i*3+1];t.A.iS.array[k*4+2]=R[i*3+2];t.A.iS.array[k*4+3]=w};
 // only send the ones you could actually see to the headset
 const mk=G=>{const o={};for(const[k,c]of[['instanceMatrix',16],['iC',4],['iM',4],['iS',4]])G.setAttribute(k,o[k]=at(c));return o},pn=mk(g),pf=mk(fg),pf2=mk(fg2);
 const pack=(eye,fw)=>{for(const t of HT)t.k=0;for(const[S,Q,Ge,r0,r1]of[[im.array,pn,g,0,1e9],[fm.array,pf,fg,0,1764],[fm.array,pf2,fg2,1764,16900]]){let k=0;for(let i=0;i<n;i++){const a=i*16;if(S[a+5]===0&&S[a+4]===0&&S[a+6]===0)continue;const x=S[a+12]-eye.x,y=S[a+13]-eye.y,z=S[a+14]-eye.z,f=x*fw.x+y*fw.y+z*fw.z,D2=x*x+y*y+z*z;if(D2<r0||D2>=r1)continue;if(S!==im.array||x*x+y*y+z*z>9){if(f<0||f*f<(x*x+y*y+z*z)*.14)continue}
   for(let j=0;j<16;j++)Q.instanceMatrix.array[k*16+j]=S[a+j];for(let j=0;j<4;j++){Q.iC.array[k*4+j]=col.array[i*4+j];Q.iM.array[k*4+j]=an.array[i*4+j];Q.iS.array[k*4+j]=sh.array[i*4+j]}if(x*x+z*z<2600&&(r0===0)){if(wear[i])don(HT[wear[i]-1],S,a,an.array,tint,i,sh.array[i*4+3]);if(cape[i])don(HT[HT.length-1],S,a,an.array,tint,i,sh.array[i*4+3])}k++}Ge.instanceCount=k;for(const q in Q)Q[q].needsUpdate=true}
  for(const p of prop)if(p.on)don(HT[p.hat-1],p.m.elements,0,PZ,p.tint,0,99);for(const t of HT){t.q.instanceCount=Math.min(HN,t.k);t.h.visible=t.k>0;if(t.k)for(const q in t.A)t.A[q].needsUpdate=true}};const PZ=new Float32Array([0,0,1,0]);
 m.userData={im,col,an,sh,fm,farMesh,pack,wear,cape,tint,prop,hats:hj.hats.map(h=>h[0])};return m}
export const NF=N;export {lin,SIDE};
// where a bone has taken somebody in the crowd: from one frame to another, u of the way
export function boneAt(r0,r1,u,j,m){const D=poseTex.image.data,W=poseTex.image.width*4,a=Math.round(r0)*W+j*12,b=Math.round(r1)*W+j*12,e=m.elements;for(let r=0;r<3;r++)for(let c=0;c<4;c++){const p=D[a+r*4+c],q=D[b+r*4+c];e[c*4+r]=p+(q-p)*u}e[3]=e[7]=e[11]=0;e[15]=1;return m}
