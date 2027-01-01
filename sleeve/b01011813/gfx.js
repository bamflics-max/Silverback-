// how everything is drawn: one big shader, the sky, the light map, mirrors of the city, and the join-it-all-up helper
import * as THREE from './lib/three.module.min.js';import * as W from './world.js';
export const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
export const S={LIT:0,ROOM:1,WALL:2,GLOW:3,PAINT:4,METAL:5,GLASS:6,HEAD:7,TAIL:8,LEAF:10,SIGN:11,SKIN:12,ICE:13,DECK:14,STREET:15,GLOSS:16,SCREEN:17};
export const L={STUCCO:0,PAVE:1,ROAD:2,GRASS:3,SAND:4,WOOD:5,TERR:6,ROOMA:7,ROOMB:8,DARK:9,MARBLE:10,SIGN:11,SIGN2:12,LEAF:13,CAR:14,CAR2:15,POST:16,P2:17,ITEM:18,WORDS:19,BILL:20,SIGN3:21,SIGN4:26,SIGN5:27};
export const MAP={x:-760,z:-520,w:1440,h:1040};
export const U={uT:{value:0},tA:{value:null},tK0:{value:null},tK1:{value:null},uK:{value:V(1,1,0)},tL:{value:null},tS:{value:null},tE:{value:null},uSD:{value:V(.64,.74,.2)},uSun:{value:V(1,.9,.7)},uSs:{value:0},uAmb:{value:V(.5,.55,.7)},uGnd:{value:V(.3,.25,.25)},uWin:{value:.4},uNeon:{value:1},uLamp:{value:1},uWet:{value:.4},uEnv:{value:0},uDim:{value:1},uDyn:{value:[new THREE.Vector4(0,-99,0,1),new THREE.Vector4(0,-99,0,1),new THREE.Vector4(0,-99,0,1)]},uDynC:{value:[V(),V(),V()]},uHd:{value:[new THREE.Vector4(0,-99,0,0),new THREE.Vector4(0,0,1,0)]},uIn:{value:V(1,.9,.75)},uBeat:{value:0},uLit:{value:1},uFog:{value:1}};
const HEAD=`precision highp float;precision highp sampler2DArray;precision highp samplerCube;
uniform vec3 cameraPosition,uK,uSD,uSun,uAmb,uGnd,uIn,uDynC[3];uniform vec4 uDyn[3],uHd[2];uniform float uT,uSs,uWin,uNeon,uLamp,uWet,uEnv,uDim,uBeat,uLit,uFog;uniform sampler2D tK0,tK1,tL,tS;uniform samplerCube tE;uniform sampler2DArray tA;
float h1(float n){return fract(sin(n*12.9898)*43758.5453);}float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
vec3 sky(vec3 d,float l){vec2 q=vec2(atan(d.x,-d.z)*.1591549+.5,1.-asin(clamp(d.y,0.,1.))*.6334);vec3 a=textureLod(tK0,q,l).rgb*uK.x;return uK.z<.004?a:mix(a,textureLod(tK1,q,l).rgb*uK.y,uK.z);}
vec3 env(vec3 r,float l){vec3 c=textureLod(tE,r,l).rgb;return c*c*2.4;}
const vec2 MO=vec2(${MAP.x}.,${MAP.z}.),MS=vec2(1./${MAP.w}.,1./${MAP.h}.);
vec3 lit(vec3 a,vec3 p,vec3 n,float hb){vec2 o=(p.xz-MO)*MS;vec4 s=texture(tS,o+n.xz*1.3*MS);vec3 m=texture(tL,o+n.xz*2.4*MS).rgb;float y=p.y-hb;
 vec3 l=mix(uGnd,uAmb,n.y*.5+.5)*(1.-.52*smoothstep(0.,15.,s.b*100.-p.y));l+=m*m*uLamp*exp(-max(0.,y)*.15)*(.72+.28*n.y);
 l+=uSun*max(0.,dot(n,uSD))*smoothstep(-1.5,-.2,p.y-mix(s.r,s.g,uSs)*200.);
 for(int i=0;i<3;i++){vec3 d=uDyn[i].xyz-p;float r=dot(d,d);l+=uDynC[i]*(max(0.,dot(n,d)*inversesqrt(r+.01))*.75+.25)/(1.+r*uDyn[i].w);}
 if(uHd[0].w>0.){vec3 d=p-uHd[0].xyz;float r=length(d),c=dot(d,uHd[1].xyz)/max(r,.01);l+=vec3(1.,.95,.86)*uHd[0].w*smoothstep(.80,.97,c)*exp(-r*.030)*(.35+.65*max(0.,-dot(n,d)/max(r,.01))*3.);}
 return a*l;}
vec3 fin(vec3 c,vec3 p){vec3 v=p-cameraPosition;float d=length(v);v/=max(d,.01);c*=uDim;float f=1.-exp(-d*d*7e-7*uFog-d*9e-5*uFog);c=mix(c,sky(normalize(vec3(v.x,abs(v.y)*.5+.03,v.z)),4.5)*uDim,f*.94);
 if(uEnv>.5)return sqrt(clamp(c/2.4,0.,1.));c=max(c,0.);c=(c*(2.51*c+.05))/(c*(2.43*c+.62)+.10);return pow(clamp(c,0.,1.),vec3(1./2.2));}
`;
export const LITR=HEAD+`vec3 lit(vec3 a,vec3 p,vec3 n){return lit(a,p,n,min(p.y-.4,22.));}vec3 skyc(vec3 d){return env(d,3.2);}
`;export const LIT=LITR.replace('uniform vec3 cameraPosition,uK','uniform vec3 uK').replace(/precision highp float;/,'');
const VS=`precision highp float;precision highp sampler2D;
in vec3 position;in vec3 normal;in vec2 uv;in vec4 color,info;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;uniform float uT;uniform vec3 cameraPosition;
out vec3 vP,vN;out vec4 vC;out vec2 vU;flat out vec4 vI;out vec4 vX;flat out float vH;
#ifdef INST
in vec4 m0,m1,m2;in vec4 iA,iB;
#endif
#ifdef PPL
in vec4 iC,iD;uniform vec3 uJ[3];
mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}mat3 ry(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}mat3 rz(float a){float c=cos(a),s=sin(a);return mat3(c,s,0.,-s,c,0.,0.,0.,1.);}
#endif
void main(){vec3 p=position,n=normal;vI=info;vU=uv;vC=color;vX=vec4(0.);vH=0.;
 #ifdef CAR
 if(info.w>50.&&info.w<220.){float a=iB.x,f=info.w<150.?1.:0.;vec3 w=vec3(sign(p.x)*${'WX'},${'WY'},f>.5?${'WF'}:${'WR'});vec3 q=p-w;float c=cos(a),s=sin(a);q.yz=vec2(q.y*c-q.z*s,q.y*s+q.z*c);n.yz=vec2(n.y*c-n.z*s,n.y*s+n.z*c);if(f>.5){c=cos(iB.y);s=sin(iB.y);q.xz=vec2(q.x*c+q.z*s,-q.x*s+q.z*c);n.xz=vec2(n.x*c+n.z*s,-n.x*s+n.z*c);}p=w+q;}
 #endif
 #ifdef PPL
 int k=int(info.z+.5);float w=info.w/255.;if(k==1){mat3 R=ry(iB.x)*rx(iB.y);vec3 q=R*(p-uJ[0])+uJ[0];p=mix(p,q,w);n=mix(n,R*n,w);}
 if(k>1){float sg=k==2?1.:-1.;vec4 A=k==2?iC:iD;vec3 s=uJ[1],e=uJ[2];s.x*=sg;e.x*=sg;float we=smoothstep(e.x*sg-.035,e.x*sg+.03,p.x*sg);mat3 B=ry(-sg*A.z);vec3 q=mix(p,B*(p-e)+e,we),m=mix(n,B*n,we);mat3 R=rx(-A.y)*rz(-sg*A.x)*ry(-sg*A.w);q=R*(q-s)+s;p=mix(p,q,w);n=mix(n,R*m,w);}
 {float a=iB.z;mat3 R=rx(a)*rz(iB.w);p=R*p;n=R*n;}
 #endif
 #ifdef INST
 mat4 m=mat4(m0.x,m1.x,m2.x,0.,m0.y,m1.y,m2.y,0.,m0.z,m1.z,m2.z,0.,m0.w,m1.w,m2.w,1.);vX=iA;vH=m1.w;
 #ifdef CAR
 vI.w=iB.z;vC.a=iB.w;
 #endif
 #else
 mat4 m=modelMatrix;
 #ifdef BASEY
 vH=modelMatrix[3].y;vX=vec4(position,0.);
 #endif
 #endif
 vec4 w4=m*vec4(p,1.);
 #ifdef LEAFY
 {float a=info.w/255.;w4.x+=sin(uT*1.1+w4.x*.35+w4.z*.2)*a*.20+sin(uT*3.7+w4.z+p.x*2.)*a*.05;w4.y+=sin(uT*1.7+w4.z*.3+p.z)*a*.12;}
 #endif
 #ifdef DECKY
 vH=w4.y-.4;
 #endif
 vP=w4.xyz;vN=mat3(m)*n;
 #ifdef BOARD
 vec3 r=normalize(cross(vec3(0.,1.,0.),cameraPosition-w4.xyz));
 #endif
 gl_Position=projectionMatrix*viewMatrix*w4;}`;
const FS=HEAD+`in vec3 vP,vN;in vec4 vC;in vec2 vU;flat in vec4 vI;in vec4 vX;flat in float vH;out vec4 o;uniform vec3 uP1,uP2,uP3,uP4;uniform float uBrk;
#ifdef BASEY
uniform vec4 uCut;
#endif
vec3 rooms(vec2 u,vec3 e,vec3 n,float l){vec3 T=normalize(vec3(n.z,0.,-n.x)+1e-5);vec3 d=vec3(dot(e,T),-e.y,dot(e,-n));vec2 q=fract(u);vec3 p=vec3(q*2.-1.,-1.);float ds=1./(1.-.58)-1.;d.z*=ds;d.x+=1e-4;d.y+=1e-4;vec3 id=1./d,k=abs(id)-p*id;float m=min(min(k.x,k.y),k.z);p+=m*d;float g=p.z*.5+.5,z=clamp(g,0.,1.)/ds+1.;g=(1.-1./z)*(ds+1.);vec2 r=p.xy*mix(1.,.58,g);return textureLod(tA,vec3(r*.5+.5,l),1.5).rgb;}
vec3 lamp(float h){return h<.60?vec3(1.25,.95,.62):h<.78?vec3(1.15,1.08,1.):h<.88?vec3(.55,.75,1.3):h<.95?vec3(1.3,.45,.95):vec3(.5,1.15,1.05);}
float ln(float x,float w,float a){return 1.-smoothstep(w-a,w+a,abs(x));}
// a whole wall of windows worked out on the spot: u across in metres, v up in metres
vec3 wall(vec3 e,vec3 n,float dist,int k){vec2 u=vU;float pw=k==3?1.3:k==4?3.3:k==6?5.2:k==5?2.6:1.7,fh=3.6;vec2 c=vec2(u.x/pw,u.y/fh),i=floor(c),f=c-i,aw=fwidth(c)*.75+1e-4;float far=smoothstep(.25,.9,max(aw.x,aw.y));
 vec3 tint=vC.rgb*vC.rgb;float sl,mu;vec3 fr;
 if(k==1){sl=1.-smoothstep(.17-aw.y,.17+aw.y,f.y);mu=ln(f.x-.5,.49,aw.x);mu=1.-mu;fr=vec3(.86,.86,.84);}
 else if(k==2){sl=1.-smoothstep(.06-aw.y,.06+aw.y,f.y);mu=1.-ln(f.x-.5,.475,aw.x);fr=vec3(.50,.36,.16);}
 else if(k==3){sl=(1.-smoothstep(.10-aw.y,.10+aw.y,f.y))*.5;mu=1.-ln(f.x-.5,.36,aw.x);fr=vec3(.82,.83,.84);}
 else if(k==4){sl=1.-ln(f.y-.52,.30,aw.y);mu=1.-ln(f.x-.5,.30,aw.x);fr=tint;tint=vec3(.05,.09,.12);}
 else if(k==5){sl=1.-ln(f.y-.52,.27,aw.y);mu=1.-ln(f.x-.5,.47,aw.x);fr=tint;tint=vec3(.05,.09,.12);}
 else if(k==6){sl=1.-smoothstep(.13-aw.y,.13+aw.y,f.y);mu=1.-ln(f.x-.5,.44,aw.x);fr=vec3(.90,.89,.86);}
 else{sl=1.-smoothstep(.05-aw.y,.05+aw.y,f.y);mu=1.-ln(f.x-.5,.475,aw.x);fr=vec3(.10,.11,.125);}
 float m=max(sl,mu);if(k!=4&&k!=5)m=mix(m,k==1||k==6?.24:k==3?.34:.10,far);else m=mix(m,.52,far);
 vec2 rm=vec2(floor(c.x/(k==4||k==6?1.:2.)),i.y);float h=h2(rm+vI.w*7.31+17.),fh2=h2(vec2(i.y*3.1,vI.w+4.)),on=step(h,uWin*(.35+1.1*fh2));vec3 r=reflect(e,n);float dk=clamp(uNeon*1.1-.15,0.,1.),F=mix(.40,.15,dk);F+=(1.-F)*pow(1.-max(0.,-dot(e,n)),4.);
 vec3 in_;if(dist<130.){vec2 q=k==4||k==6?vec2((f.x-.5)/(k==4?.64:.92)+.5,(f.y-.5)/.8+.5):vec2(fract(c.x*.5),(f.y-.06)/.94);q.y=1.-clamp(q.y,0.,.999);vec3 z=rooms(vec2(clamp(q.x,.001,.999),q.y),e,n,on<.5?9.:fract(h*7.7)<.55?7.:8.);vec3 fl=on*lamp(fract(h*23.7))*.55+.03;in_=mix(z*(on>.5?lamp(fract(h*23.7))*(.55+.75*fract(h*17.3)):vec3(.16,.19,.26)),fl*.55,smoothstep(70.,130.,dist));}
 else in_=(on*lamp(fract(h*23.7))*(.16+.55*fract(h*17.3)*fract(h*41.)))*.9+.010;
 in_=mix(in_,lamp(.3)*uWin*(.05+.16*fh2)+.01,far);
 in_*=mix(.45,1.,dk);vec3 g=in_*(k==0||k==2?.62:.85)+env(r,1.5)*F*(tint*1.9+.12)+lit(tint*.22,vP,n,0.);vec3 w=lit(fr*(k<4?.92:1.),vP,n,0.);if(k==2)w+=env(r,3.)*fr*.5;return mix(g,w,m);}
float ink(float x,float w,float aw){return clamp((w-abs(x))/aw+.5,0.,1.);}
vec3 road(vec3 a,float k){float d=vU.x,s=vU.y,ax=fwidth(d)+.001,as=fwidth(s)+.001;vec3 wh=vec3(.80),ye=vec3(.82,.55,.07);float m=0.,y=0.;
 #ifdef DECKY
 float q=abs(d);y=ink(q-2.3,.075,ax);m=max(ink(q-17.25,.085,ax),0.);float ds=clamp((3.1-abs(mod(s,12.)-6.))/as+.5,0.,1.);for(int i=1;i<4;i++)m=max(m,ink(q-2.25-3.75*float(i),.075,ax)*ds);m=max(m,0.);
 a*=mix(1.,.80,smoothstep(.9,.0,abs(mod(q-2.25,3.75)-1.87)-.25)*step(2.3,q)*step(q,17.2)*.55);
 #else
 float L=vI.w*2.,en=min(s,L-s),in1=step(7.2,en),ds=clamp((1.5-abs(mod(s,9.)-4.5))/as+.5,0.,1.);
 if(k<.5){y=max(ink(d-.16,.06,ax),ink(d+.16,.06,ax))*in1;}
 else if(k<1.5){y=max(ink(d-.16,.06,ax),ink(d+.16,.06,ax))*in1;m=max(ink(abs(d)-5.,.06,ax)*ds*in1,0.);}
 else if(k<2.5){y=ink(abs(d)-2.3,.06,ax)*in1;m=ink(abs(d)-6.3,.06,ax)*ds*in1;m=max(m,ink(abs(d)-10.2,.06,ax)*in1);}
 else{y=max(ink(d-.16,.06,ax),ink(d+.16,.06,ax))*in1;m=ink(abs(d)-4.5,.05,ax)*step(9.,en);m=max(m,ink(mod(s,6.)-3.,.05,as)*step(4.5,abs(d))*step(9.,en)*step(abs(d),6.9));}
 if(k<3.5){float cw=step(1.6,en)*step(en,4.6);m=max(m,cw*clamp((.28-abs(mod(d+.55,1.1)-.55))/ax+.5,0.,1.));m=max(m,ink(en-5.7,.16,as)*step(.3,s<L*.5?d:-d));}
 #endif
 m*=.55+.45*a.r*1.35;y*=.6+.4*a.r*1.35;return mix(mix(a,wh,m),ye,y);}
vec3 gloss(vec3 c,vec3 e,vec3 n,float amt){vec3 r=reflect(e,n);float F=pow(1.-max(0.,-dot(e,n)),4.);vec2 q=(vP.xz+r.xz/max(.12,r.y)*3.2-MO)*MS;vec3 m=texture(tL,q).rgb;return c+(env(r,3.5)*.55+m*m*uLamp*.55)*(.05+.75*F)*amt;}
void main(){
 #ifdef BASEY
 if(dot(uCut.xyz,vP)+uCut.w>0.)discard;
 #endif
 vec3 n=normalize(vN),c,v=vP-cameraPosition;float dist=length(v);vec3 e=v/max(dist,.001);int s=int(vI.y+.5),k=int(vI.z+.5);
 #ifdef TWO
 if(!gl_FrontFacing)n=-n;
 #endif
 if(s==2)c=wall(e,n,dist,k);
 else if(s==1){vec2 id=floor(vU);float h=h1(vI.w*3.17+id.x*7.1+id.y*13.7),on=step(h,uWin*1.15);vec3 z=rooms(vec2(vU.x,vU.y),e,n,on<.5?9.:fract(h*7.7)<.55?7.:8.);vec3 r=reflect(e,n);float F=.07+.8*pow(1.-max(0.,-dot(e,n)),4.);c=mix(z*(on>.5?lamp(fract(h*23.7))*(.7+.7*fract(h*17.)):vec3(.20,.24,.32)),env(r,1.),F);}
 else if(s==3){vec3 a=vC.rgb*vC.rgb;float g=1.;if(k==1)g=.15+.85*step(.5,fract(vU.x*.5-uT*1.6));if(k==2)g=.3+.7*pow(.5+.5*sin(vU.y*.12-uT*1.4),3.);if(k==3)g=.25+uBeat*1.6;if(k==4)g=.55+.45*sin(uT*.7+vI.w);c=a*uNeon*2.3*g+a*.10;if(k==5)c=a*1.25*uLit;if(k==6)c=uP4*(.9+uBeat*.8);}
 else{vec4 t=texture(tA,vec3(vU,vI.x));
  #ifdef LEAFY
  if(t.a<.42)discard;
  #endif
  vec3 a=t.rgb*vC.rgb*vC.rgb;
  #if defined(INST)&&!defined(CAR)&&!defined(PPL)
  a*=vX.rgb;
  #endif
  #ifdef CAR
  vec3 P1=vX.rgb,P2=vX.rgb*.0+vec3(vX.a);P2=vX.a<0.?vec3(.60,.43,.16):vec3(vX.a);vec3 P3=vec3(.55,.40,.28);
  #else
  vec3 P1=uP1,P2=uP2,P3=uP3;
  #endif
  if(s==0){if(k==3)a=P3*(vC.rgb*vC.rgb);
   #ifdef QUILT
   if(k==3){vec3 on=normalize(cross(dFdx(vX.xyz),dFdy(vX.xyz)));vec2 q=vec2(vX.x,vX.y*1.05-vX.z*.95)*9.;q=vec2(q.x+q.y,q.x-q.y);vec2 f=.5-abs(fract(q)-.5),w=fwidth(q)+1e-4;float h=min(f.x,f.y),fd=(1.-smoothstep(.25,.9,max(w.x,w.y)))*(1.-smoothstep(.45,.6,abs(on.x))),pf=smoothstep(0.,.24,h);vec2 g=f.x<f.y?vec2(sign(fract(q.x)-.5),0.):vec2(0.,sign(fract(q.y)-.5));a*=mix(1.,(.58+.50*pf)*(1.+.16*(1.-pf)*dot(g,vec2(.7,-.7))),fd);}
   #endif
   #ifdef INT
   c=a*(uIn*(.62+.17*n.y+.11*n.x+.07*n.z)+uAmb*.2);for(int i=0;i<3;i++){vec3 d=uDyn[i].xyz-vP;float r=dot(d,d);c+=a*uDynC[i]*(max(0.,dot(n,d)*inversesqrt(r+.01))*.75+.25)/(1.+r*uDyn[i].w);}
   #else
   c=lit(a,vP,n,vH);
   #endif
  }
  else if(s==4){if(k==9){float A=clamp(t.a*2.-1.,0.,1.),B=1.-abs(t.a*2.-1.);B=clamp(B,0.,1.);a=t.rgb*(1.-A-B)+t.rgb*(P1*A+P2*B);}else if(k==1)a=P1*vC.rgb;else if(k==2)a=P2*vC.rgb;
   vec3 r=reflect(e,n);float f=max(0.,-dot(e,n)),F=.045+.9*pow(1.-f,5.);
   #ifdef CAR
   float w=vC.a;
   #else
   float w=1.;
   #endif
   c=lit(a*(.55+.55*f),vP,n,vH)+env(r,.6)*(F+a*.30)*w;c+=uSun*pow(max(0.,dot(r,uSD)),260.)*3.*w;}
  else if(s==5){vec3 r=reflect(e,n);
   #ifdef INT
   c=env(r,2.5)*a*.35+a*uIn*(.45+.35*n.y+.25*smoothstep(-.3,.9,r.y)+.9*pow(max(0.,1.-abs(r.y-.35)*2.2),6.));
   #else
   c=env(r,1.6)*a*1.9+lit(a*.35,vP,n,vH)+uSun*pow(max(0.,dot(r,uSD)),60.)*a*.9;
   #endif
  }
  else if(s==6){vec3 r=reflect(e,n);float F=.07+.85*pow(1.-max(0.,-dot(e,n)),4.);c=env(r,.4)*F*1.1+vec3(.006,.008,.011);}
  else if(s==7)c=a*(1.1+2.2*uNeon);
  else if(s==8){float b=uBrk;
   #ifdef CAR
   b=vI.w;
   #endif
   c=a*(.22+.55*uNeon+2.6*b);}
  else if(s==10){vec3 m=normalize(mix(n,vec3(0.,1.,0.),k==1?.55:0.));c=lit(a*1.02,vP,m,vH);if(k==1)c+=a*uSun*.14;}
  else if(s==11)c=t.rgb*t.rgb*(.9+1.6*uNeon);
  else if(s==17)c=t.rgb*t.rgb*1.5;
  else if(s==12){a=t.rgb*t.rgb*1.35;
   #ifdef PPL
   if(vX.a>.5){float y=dot(t.rgb,vec3(.3,.59,.11));a=mix(a,y*y*1.5*vX.rgb,step(.5,vX.a));}
   #endif
   c=lit(a,vP,normalize(n+vec3(0.,.25,0.)),vH);float f=pow(1.-max(0.,-dot(e,n)),3.);c+=env(vec3(n.x,abs(n.y)+.3,n.z),4.5)*f*.22;
   #ifdef INT
   c+=a*uIn*.55;
   #endif
  }
  else if(s==13){a=t.rgb*t.rgb;float spk=1.;if(k>0){vec3 T=vC.rgb*vC.rgb;float mx=max(t.r,max(t.g,t.b)),mn=min(t.r,min(t.g,t.b)),L=dot(t.rgb,vec3(.4,.45,.15));if(k<3)a=mix(a,T*L*L*2.3,k==1?smoothstep(.12,.34,(mx-mn)/max(mx,.02))*step(t.b,t.r)*step(t.g,t.r+.02):1.);else if(k==4||k==5){vec2 g=vU*(k==4?46.:150.),f=fract(g+vec2(.5*mod(floor(g.y),2.),0.))-.5;float h=h2(floor(g+vec2(.5*mod(floor(g.y),2.),0.)));vec3 b=k==5?t.rgb*t.rgb:T;a=(k==5?mix(vec3(dot(b,vec3(.4))),T*(.35+.65*L),.85):T)*(.42+.58*(1.-smoothstep(.30,.50,length(f))))*(.45+.95*h)*.62;n=normalize(n+vec3(f.x,f.y,-f.x)*.8);}else{a=T*.58;spk=0.;}}vec3 r=reflect(e,n);c=lit(a*.9,vP,n,vH)+env(r,1.2)*(a*1.9+.05)+a*.10;
   #ifdef INT
   c+=a*uIn*(.9+.5*n.y)+uIn*pow(max(0.,r.y),12.)*(a+.06)*1.6;
   #endif
  vec2 g=floor(vU*230.);float h=h2(g),q=fract(h*9.+dot(e,vec3(21.,34.,17.))*1.7+uT*.02);float br=(k==4||k==5)?1.:dot(t.rgb,vec3(.33));c+=spk*vec3(1.4,1.45,1.6)*smoothstep(.94,1.,q)*step(.55,br)*step(.62,h)*2.4;}
  else if(s==14||s==15){a=road(t.rgb*vC.rgb*vC.rgb,vI.z);c=gloss(lit(a,vP,n,vH),e,n,uWet);}
  else if(s==16){c=lit(a,vP,n,vH);
   #ifdef INT
   c=a*(uIn*.8+uAmb*.2);
   #endif
   vec3 r=reflect(e,n);float F=.06+.6*pow(1.-max(0.,-dot(e,n)),4.);
   #ifdef INT
   {float ly=max(.05,r.y),g1=smoothstep(.55,1.,abs(fract((vP.x+r.x/ly*3.)*.24)-.5)*2.),g2=smoothstep(.8,1.,abs(fract((vP.z+r.z/ly*3.)*.24)-.5)*2.);c+=uIn*F*(.16+g1*g2*.34);}
   #else
   c+=env(r,2.5)*F;
   #endif
  }
  else c=a;
 }
 o=vec4(fin(c,vP),1.);
 #ifdef ADD
 vec3 t2=texture(tA,vec3(vU,vI.x)).rgb;o=vec4(t2*(.25+.95*min(1.,uNeon))*vC.rgb*exp(-dist*.0016),1.);
 #endif
 #ifdef GLASSY
 o.a=uBrk;
 #endif
}`;
export function mat(d={},o={}){const def=Object.keys(d).filter(k=>d[k]!==undefined&&!/^W[XYFR]$/.test(k)).map(k=>'#define '+k+' '+(d[k]===1?'':d[k])+'\n').join('');let vs=VS;for(const k of['WX','WY','WF','WR'])vs=vs.replaceAll(k,(+(d[k]||0)).toFixed(4));
 const m=new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:def+vs,fragmentShader:def+FS,uniforms:{...U,uP1:{value:V(1,1,1)},uP2:{value:V(.03,.03,.035)},uP3:{value:V(.5,.4,.3)},uP4:{value:V(1,.1,.5)},uBrk:{value:0},uCut:{value:new THREE.Vector4(0,0,0,-1)},uJ:{value:[V(0,.62,0),V(.17,.55,0),V(.325,.55,0)]},...(o.uniforms||{})},side:d.LEAFY||d.TWO?THREE.DoubleSide:THREE.FrontSide});
 if(d.ADD){m.transparent=true;m.depthWrite=false;m.blending=THREE.AdditiveBlending;m.side=THREE.DoubleSide}if(d.GLASSY){m.transparent=true;m.depthWrite=false}if(o.off){m.polygonOffset=true;m.polygonOffsetFactor=-o.off;m.polygonOffsetUnits=-o.off}return m}
/* ---------- joining shapes: everything goes in as corners, with a place to stand ---------- */
const hx={};export const rgb=c=>{if(typeof c!=='string')return c;let q=hx[c];if(!q)q=hx[c]=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));return q};
export const WHITE=[.03,.03];
export class Join{constructor(n=4096){this.cap=n;this.n=0;this.b=new ArrayBuffer(n*32);this.view();this.x=[];this.at(0,0,0,0)}
 view(){this.f=new Float32Array(this.b);this.i8=new Int8Array(this.b);this.u8=new Uint8Array(this.b)}
 grow(){this.cap*=2;const o=this.u8;this.b=new ArrayBuffer(this.cap*32);this.view();this.u8.set(o)}
 at(x,y,z,a=0,s=1){this.ox=x;this.oy=y;this.oz=z;this.c=Math.cos(a);this.s=Math.sin(a);this.k=s;return this}
 v(x,y,z,nx,ny,nz,u,v,C,l,st=0,k=0,w=0){if(this.n>=this.cap)this.grow();const i=this.n*8,b=this.n*32,q=this.k;this.f[i]=this.ox+(x*this.c+z*this.s)*q;this.f[i+1]=this.oy+y*q;this.f[i+2]=this.oz+(-x*this.s+z*this.c)*q;this.i8[b+12]=(nx*this.c+nz*this.s)*127;this.i8[b+13]=ny*127;this.i8[b+14]=(-nx*this.s+nz*this.c)*127;this.f[i+4]=u;this.f[i+5]=v;this.u8[b+24]=C[0];this.u8[b+25]=C[1];this.u8[b+26]=C[2];this.u8[b+27]=255;this.u8[b+28]=l;this.u8[b+29]=st;this.u8[b+30]=k;this.u8[b+31]=w;return this.n++}
 quad(a,b,c,d,n,t,C,l=L.WORDS,st=0,k=0,w=0){C=rgb(C);const i=this.v(a[0],a[1],a[2],n[0],n[1],n[2],t[0][0],t[0][1],C,l,st,k,w);this.v(b[0],b[1],b[2],n[0],n[1],n[2],t[1][0],t[1][1],C,l,st,k,w);this.v(c[0],c[1],c[2],n[0],n[1],n[2],t[2][0],t[2][1],C,l,st,k,w);this.v(d[0],d[1],d[2],n[0],n[1],n[2],t[3][0],t[3][1],C,l,st,k,w);this.x.push(i,i+1,i+2,i,i+2,i+3);return this}
 // a wall facing (nx,nz) from a to b, y0 to y1. uv in metres over sc
 wall(ax,az,bx,bz,y0,y1,C,l=0,st=0,k=0,w=0,sc=4,u0=0){const dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz)||1,n=[-dz/len,0,dx/len];const s=st===S.WALL?1:1/sc;if(l===L.WORDS&&st!==S.WALL)return this.quad([ax,y0,az],[bx,y0,bz],[bx,y1,bz],[ax,y1,az],n,[WHITE,WHITE,WHITE,WHITE],C,l,st,k,w);return this.quad([ax,y0,az],[bx,y0,bz],[bx,y1,bz],[ax,y1,az],n,[[u0*s,st===S.WALL?y0:-y0*s],[(u0+len)*s,st===S.WALL?y0:-y0*s],[(u0+len)*s,st===S.WALL?y1:-y1*s],[u0*s,st===S.WALL?y1:-y1*s]],C,l,st,k,w)}
 flat(x0,z0,x1,z1,y,C,l=0,st=0,k=0,w=0,sc=4){const s=1/sc;return this.quad([x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],[0,1,0],[[x0*s,z1*s],[x1*s,z1*s],[x1*s,z0*s],[x0*s,z0*s]],C,l,st,k,w)}
 box(x0,y0,z0,x1,y1,z1,C,l=L.WORDS,st=0,k=0,w=0,sc=4,no=''){C=rgb(C);const W=l===L.WORDS,s=1/sc,q=(a,b,c,d,n,u,v)=>this.quad(a,b,c,d,n,W?[WHITE,WHITE,WHITE,WHITE]:[[0,v*s],[u*s,v*s],[u*s,0],[0,0]],C,l,st,k,w),X=x1-x0,Y=y1-y0,Z=z1-z0;
  if(!no.includes('f'))q([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1],X,Y);if(!no.includes('b'))q([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[0,0,-1],X,Y);if(!no.includes('r'))q([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[1,0,0],Z,Y);if(!no.includes('l'))q([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0],Z,Y);if(!no.includes('t'))q([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],[0,1,0],X,Z);if(!no.includes('u'))q([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[0,-1,0],X,Z);return this}
 // walls round a plan (list of [x,z], clockwise from above), and a lid
 ring(P,y0,y1,C,l=0,st=0,k=0,w=0,sc=4,o={}){C=rgb(C);const n=P.length;let u=0;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],e=Math.hypot(b[0]-a[0],b[1]-a[1]);if(e<1e-4)continue;if(!o.skip||!o.skip(i))this.wall(b[0],b[1],a[0],a[1],y0,y1,C,l,st,k,w,sc,u);u+=e}return this}
 lid(P,y,C,l=0,st=0,k=0,w=0,sc=4,down=false){C=rgb(C);let cx=0,cz=0;for(const p of P){cx+=p[0];cz+=p[1]}cx/=P.length;cz/=P.length;const s=1/sc,ny=down?-1:1,c=this.v(cx,y,cz,0,ny,0,l===L.WORDS?.03:cx*s,l===L.WORDS?.03:cz*s,C,l,st,k,w),f=this.n;for(const p of P)this.v(p[0],y,p[1],0,ny,0,l===L.WORDS?.03:p[0]*s,l===L.WORDS?.03:p[1]*s,C,l,st,k,w);for(let i=0;i<P.length;i++){const a=f+i,b=f+(i+1)%P.length;if(down)this.x.push(c,a,b);else this.x.push(c,b,a)}return this}
 cyl(x,y,z,r,h,C,o={}){const n=o.n||10,l=o.l??L.WORDS,st=o.st||0,k=o.k||0,w=o.w||0,r1=o.r1??r;C=rgb(C);const b=this.n;for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,c=Math.cos(a),s=Math.sin(a),sl=(r-r1)/h;const u=l===L.WORDS?.03:i/n*(o.ru||1),v0=l===L.WORDS?.03:0,v1=l===L.WORDS?.03:(o.rv||1);this.v(x+c*r,y,z+s*r,c,sl,s,u,v0,C,l,st,k,w);this.v(x+c*r1,y+h,z+s*r1,c,sl,s,u,v1,C,l,st,k,w)}for(let i=0;i<n;i++){const a=b+i*2;this.x.push(a,a+1,a+3,a,a+3,a+2)}if(!o.open&&r1>.001){const P=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2;P.push([x+Math.cos(a)*r1,z+Math.sin(a)*r1])}this.lid(P,y+h,C,l,st,k,w)}return this}
 // a thin glowing tube through points
 tube(P,r,C,st=S.GLOW,k=0,w=0){C=rgb(C);let u=0;for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],e=Math.hypot(...d)||1,t=d.map(v=>v/e),up=Math.abs(t[1])>.9?[1,0,0]:[0,1,0],s=[t[1]*up[2]-t[2]*up[1],t[2]*up[0]-t[0]*up[2],t[0]*up[1]-t[1]*up[0]],q=Math.hypot(...s),S1=s.map(v=>v/q*r),S2=[S1[1]*t[2]-S1[2]*t[1],S1[2]*t[0]-S1[0]*t[2],S1[0]*t[1]-S1[1]*t[0]];const c=[S1,S2,S1.map(v=>-v),S2.map(v=>-v)];for(let j=0;j<4;j++){const A=c[j],B=c[(j+1)%4],n=A.map((v,m)=>(v+B[m])/r*.707);this.quad([a[0]+A[0],a[1]+A[1],a[2]+A[2]],[a[0]+B[0],a[1]+B[1],a[2]+B[2]],[b[0]+B[0],b[1]+B[1],b[2]+B[2]],[b[0]+A[0],b[1]+A[1],b[2]+A[2]],n,st===S.GLOW?[[u,u],[u,u],[u+e,u+e],[u+e,u+e]]:[WHITE,WHITE,WHITE,WHITE],C,L.WORDS,st,k,w)}u+=e}return this}
 // drop a packed model in
 model(name,x,y,z,a=0,o={}){const m=G.mods[name].parts[o.part||'all'].l,r=m[Math.min(o.lod||0,m.length-1)],D=G.D,c=Math.cos(a),s=Math.sin(a),k=o.s||1,t=o.tint?rgb(o.tint):null,b=this.n;for(let i=r[0];i<r[0]+r[1];i++){const p=D.P,n=D.N,X=p[i*3]*k*(o.sx||1),Y=p[i*3+1]*k*(o.sy||1),Z=p[i*3+2]*k,nx=n[i*4]/127,nz=n[i*4+2]/127,C=[D.C[i*4],D.C[i*4+1],D.C[i*4+2]];if(t)for(let e=0;e<3;e++)C[e]=C[e]*t[e]/255;this.v(X*c+Z*s+x,Y+y,-X*s+Z*c+z,nx*c+nz*s,n[i*4+1]/127,-nx*s+nz*c,D.U[i*2]/65535,D.U[i*2+1]/65535,C,D.I[i*4],o.st??D.I[i*4+1],D.I[i*4+2],D.I[i*4+3])}for(let i=r[2];i<r[2]+r[3];i++)this.x.push(b+D.X[i]);return this}
 geo(){const g=new THREE.BufferGeometry(),n=this.n,b=this.b.slice(0,n*32),F=new THREE.InterleavedBuffer(new Float32Array(b),8),I8=new THREE.InterleavedBuffer(new Int8Array(b),32),U8=new THREE.InterleavedBuffer(new Uint8Array(b),32);
  // one buffer for the card, seen three ways
  const pos=new Float32Array(n*3),nor=new Int8Array(n*4),uv=new Float32Array(n*2),col=new Uint8Array(n*4),inf=new Uint8Array(n*4);for(let i=0;i<n;i++){pos[i*3]=this.f[i*8];pos[i*3+1]=this.f[i*8+1];pos[i*3+2]=this.f[i*8+2];uv[i*2]=this.f[i*8+4];uv[i*2+1]=this.f[i*8+5]}for(let i=0;i<n;i++){const q=i*32;for(let k=0;k<4;k++){nor[i*4+k]=this.i8[q+12+k];col[i*4+k]=this.u8[q+24+k];inf[i*4+k]=this.u8[q+28+k]}}
  const A=(nm,a,s,z)=>{const t=new THREE.BufferAttribute(a,s,z);t.onUpload(function(){this.array=null});g.setAttribute(nm,t)};const bp=new THREE.BufferAttribute(pos,3);g.setAttribute('position',bp);A('normal',nor,4,true);A('uv',uv,2);A('color',col,4,true);A('info',inf,4,false);const ix=new THREE.BufferAttribute(n>65535?new Uint32Array(this.x):new Uint16Array(this.x),1);g.setIndex(ix);g.computeBoundingSphere();bp.onUpload(function(){this.array=null});ix.onUpload(function(){this.array=null});this.b=this.f=this.i8=this.u8=this.x=null;return g}}
/* ---------- loading ---------- */
export const G={mods:null,D:null};
const jget=u=>fetch(u).then(r=>{if(!r.ok)throw Error(u+' '+r.status);return r.json()}),bget=u=>fetch(u).then(r=>{if(!r.ok)throw Error(u+' '+r.status);return r.arrayBuffer()}),img=(u,o)=>fetch(u).then(r=>{if(!r.ok)throw Error(u);return r.blob()}).then(b=>createImageBitmap(b,o));
const NL=33,Z=1024,SKIP=new Set([13,14,15,17,22,23,24,25]);
export async function load(ren,step){const [mj,mb]=await Promise.all([jget('data/models.json'),bget('data/models.bin')]);const n=mj.nv,a=mj.at;const rd=(j,b)=>{const n=j.nv,a=j.at;return{P:new Float32Array(b,a[0],n*3),N:new Int8Array(b,a[1],n*4),U:new Uint16Array(b,a[2],n*2),C:new Uint8Array(b,a[3],n*4),I:new Uint8Array(b,a[4],n*4),X:new Uint16Array(b,a[5],j.ni)}},A=rd(mj,mb);G.mods=mj.mods;G.D={};for(const q in A)G.D[q]=A[q];step(.15);
 const D=new Uint8Array(Z*Z*4*NL);let done=0;const cv=document.createElement('canvas');cv.width=cv.height=Z;const g=cv.getContext('2d',{willReadFrequently:true});
 await Promise.all([...Array(NL).keys()].map(async i=>{if(SKIP.has(i)){done++;return}const m=await img('data/tex/'+i+'.webp',{premultiplyAlpha:'none',colorSpaceConversion:'none'});
  // car paint hides its colours under see-through pixels, so read it straight off the card instead of a canvas
  if(i>=13&&i<=15||i>=22&&i<=25){const gl=ren.getContext(),t=gl.createTexture(),f=gl.createFramebuffer();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,m);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);const q=new Uint8Array(Z*Z*4);gl.readPixels(0,0,Z,Z,gl.RGBA,gl.UNSIGNED_BYTE,q);D.set(q,i*Z*Z*4);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(f);gl.deleteTexture(t);ren.resetState()}
  else{g.clearRect(0,0,Z,Z);g.drawImage(m,0,0,Z,Z);D.set(g.getImageData(0,0,Z,Z).data,i*Z*Z*4)}m.close();step(.15+.35*(++done/NL))}));
 const t=new THREE.DataArrayTexture(D,Z,Z,NL);t.format=THREE.RGBAFormat;t.type=THREE.UnsignedByteType;t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=Math.min(4,ren.capabilities.getMaxAnisotropy());t.needsUpdate=true;t.onUpdate=()=>{t.image.data=null;t.onUpdate=null};U.tA.value=t;
 SKY.t=await Promise.all([0,1,2,3].map(async i=>{const m=await img('data/k'+i+'.webp',{colorSpaceConversion:'none'}),q=new THREE.Texture(m);q.flipY=false;q.colorSpace=THREE.SRGBColorSpace;q.wrapS=THREE.RepeatWrapping;q.minFilter=THREE.LinearMipmapLinearFilter;q.generateMipmaps=true;q.needsUpdate=true;return q}));U.tK0.value=SKY.t[0];U.tK1.value=SKY.t[1];step(.55)}
/* ---------- the sky and the time of day ---------- */
export const SKY={t:[]};
const hz=Math.PI/180,dir=(u,el)=>{const a=(u-.5)*2*Math.PI,c=Math.cos(el*hz);return V(Math.sin(a)*c,Math.sin(el*hz),-Math.cos(a)*c)};export const SUNSET=dir(.22,13),DAY=dir(.80,50);
// what each time of day is made of: sky picture, its strength, sun, light from above, light from below, windows lit, neon, street lights, wet road
const K=[['sunset',0,1.02,[2.5,1.0,.38],[.34,.27,.44],[.27,.16,.18],.34,.80,.62,.34,1],['dusk',1,.82,[.30,.12,.20],[.26,.22,.50],[.16,.11,.20],.50,1.0,1.1,.5,1],['night',2,1.0,[.0,.0,.0],[.085,.095,.21],[.055,.045,.085],.56,1.12,1.55,.62,1],['dawn',1,1.0,[.5,.3,.3],[.34,.32,.56],[.2,.16,.24],.28,.7,.5,.3,1],['day',3,1.35,[2.15,1.95,1.62],[.62,.72,.92],[.38,.35,.31],.06,.14,.0,.10,0]].map(k=>({n:k[0],t:k[1],e:k[2],sun:V(...k[3]),amb:V(...k[4]),gnd:V(...k[5]),win:k[6],neon:k[7],lamp:k[8],wet:k[9],ss:k[10]}));
export const PART=['sunset','dusk','night','dawn','day'];const SPAN=[[0,0,.20],[0,1,.06],[1,1,.10],[1,2,.05],[2,2,.34],[2,3,.05],[3,4,.05],[4,4,.10],[4,0,.05]];
export function timeOfDay(t){t=((t%1)+1)%1;let i=0,a=0;while(i<SPAN.length-1&&t>=a+SPAN[i][2])a+=SPAN[i++][2];const A=K[SPAN[i][0]],B=K[SPAN[i][1]],u=A===B?0:W.ss(0,1,(t-a)/SPAN[i][2]),f=(x,y)=>x+(y-x)*u;U.tK0.value=SKY.t[A.t];U.tK1.value=SKY.t[B.t];U.uK.value.set(A.e,B.e,u);U.uSun.value.copy(A.sun).lerp(B.sun,u);U.uAmb.value.copy(A.amb).lerp(B.amb,u);U.uGnd.value.copy(A.gnd).lerp(B.gnd,u);U.uWin.value=f(A.win,B.win);U.uNeon.value=f(A.neon,B.neon);U.uLamp.value=f(A.lamp,B.lamp)*3.;U.uWet.value=f(A.wet,B.wet);const ss=f(A.ss,B.ss);U.uSs.value=ss>.5?1:0;if(A.ss!==B.ss)U.uSun.value.multiplyScalar(Math.abs(u-.5)*2);U.uSD.value.copy(ss>.5?SUNSET:DAY);return PART[u<.5?SPAN[i][0]:SPAN[i][1]]}
export function skyDome(scene){const m=new THREE.Mesh(new THREE.SphereGeometry(2400,40,20),new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,side:THREE.BackSide,depthWrite:false,uniforms:U,vertexShader:'precision highp float;in vec3 position;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;out vec3 d;void main(){d=position;vec4 p=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);gl_Position=p.xyww;}',fragmentShader:HEAD+'in vec3 d;out vec4 o;void main(){vec3 n=normalize(d);vec3 c=sky(n,0.)*uDim;if(uEnv>.5){o=vec4(sqrt(clamp(c/2.4,0.,1.)),1.);return;}c=(c*(2.51*c+.05))/(c*(2.43*c+.62)+.10);o=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);}'}));m.frustumCulled=false;m.renderOrder=-5;scene.add(m);return m}
/* ---------- water ---------- */
export function water(scene){const J=new THREE.PlaneGeometry(5200,4200,40,32);J.rotateX(-Math.PI/2);const nt=NT||(NT=noiseTex());const m=new THREE.Mesh(J,new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,uniforms:{...U,tN:{value:nt}},vertexShader:'precision highp float;in vec3 position;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;out vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
 fragmentShader:HEAD+`in vec3 vP;uniform sampler2D tN;out vec4 o;void main(){vec3 v=vP-cameraPosition;float d=length(v);vec3 e=v/d;vec2 p=vP.xz;vec2 a=texture(tN,p*.021+uT*vec2(.006,.004)).xy-.5,b=texture(tN,p*.083-uT*vec2(.011,-.008)).xy-.5,g=texture(tN,p*.31+uT*vec2(.02,.03)).xy-.5;vec2 q=(a*1.1+b*.8+g*.5*exp(-d*.02))*mix(.34,.10,clamp(d*.0016,0.,1.));vec3 n=normalize(vec3(q.x,1.,q.y));vec3 r=reflect(e,n);r.y=abs(r.y)+.015;
 float F=.03+.97*pow(1.-max(0.,-dot(e,n)),5.);float sea=smoothstep(560.,760.,vP.x);vec3 deep=mix(vec3(.010,.070,.085),vec3(.008,.075,.105),sea);float sh=vP.x>500.?smoothstep(690.,600.,vP.x):0.;deep=mix(deep,vec3(.05,.24,.22),sh*.8);vec3 l=uAmb+uSun*.35*max(.15,uSD.y);vec3 c=deep*l*2.2+env(r,1.2+d*.002)*F*1.05;c+=uSun*pow(max(0.,dot(r,uSD)),420.)*5.;
 vec2 w=(vP.xz+r.xz/max(.14,r.y)*7.-MO)*MS;vec3 m=texture(tL,clamp(w,0.,1.)).rgb;c+=m*m*uLamp*.35*F;
 if(vP.x>590.){float u=vP.x+a.x*16.+sin(vP.z*.05)*3.,k=fract(u*.045+uT*.055);float f=smoothstep(.0,.05,k)*smoothstep(.34,.05,k)*smoothstep(690.,618.,vP.x)*(.45+.55*smoothstep(.45,.62,b.y+.5+g.x*.6));c=mix(c,(uAmb*1.1+uSun*.5)*.9,f*.75);}
 o=vec4(fin(c,vP),1.);}`}));m.position.set(200,W.WATER,0);m.frustumCulled=false;scene.add(m);return m}
let NT=null;
// the pool on the roof: tiles under moving water, lit from inside at night
export function pool(scene,x0,z0,x1,z1,y){NT=NT||noiseTex();const J=new THREE.PlaneGeometry(x1-x0,z1-z0);J.rotateX(-Math.PI/2);const m=new THREE.Mesh(J,new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,uniforms:{...U,tN:{value:NT}},vertexShader:'precision highp float;in vec3 position;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;out vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:HEAD+`in vec3 vP;uniform sampler2D tN;out vec4 o;void main(){vec3 v=vP-cameraPosition;float d=length(v);vec3 e=v/d;vec2 p=vP.xz;vec2 a=texture(tN,p*.045+uT*vec2(.016,.011)).xy-.5,b=texture(tN,p*.10-uT*vec2(.02,-.017)).xy-.5;vec2 q=(a+b*.6)*.24;vec3 n=normalize(vec3(q.x,1.,q.y)),r=reflect(e,n);r.y=abs(r.y)+.02;float F=.03+.97*pow(1.-max(0.,-dot(e,n)),5.);
 vec2 u=p+e.xz/max(.30,-e.y)*1.15+q*1.6;vec2 t=abs(fract(u*2.2)-.5),w=fwidth(u*2.2)+1e-3;float gr=max(smoothstep(.47-w.x,.47+w.x,t.x),smoothstep(.47-w.y,.47+w.y,t.y))*(1.-smoothstep(.3,1.,max(w.x,w.y)));
 float c1=texture(tN,u*.075+uT*.018).x,c2=texture(tN,u*.085-uT*.015+.37).y,ca=pow(clamp(1.-abs(c1-c2)*4.2,0.,1.),5.);vec3 L=uAmb*1.15+uSun*.30*max(.3,uSD.y)+vec3(.30,.95,1.05)*uNeon*.55;vec3 c=mix(vec3(.06,.52,.60),vec3(.20,.78,.80),gr*.6)*L*.85+ca*L*vec3(.5,.75,.7)*.55;c=mix(c,env(r,1.2),F)+uSun*pow(max(0.,dot(r,uSD)),300.)*3.;o=vec4(fin(c,vP),1.);}`}));m.position.set((x0+x1)/2,y,(z0+z1)/2);m.layers.set(1);scene.add(m);return m}
export function noiseTex(){const n=256,d=new Uint8Array(n*n*4),r=W.rng(5),g=[];for(const f of[8,16,32,64]){const a=new Float32Array(f*f*2).map(()=>r()-.5);g.push([f,a])}const s=(f,a,x,y,c)=>{const X=x/n*f,Y=y/n*f,i=Math.floor(X),j=Math.floor(Y),u=W.ss(0,1,X-i),v=W.ss(0,1,Y-j),q=(i,j)=>a[(((j%f)+f)%f*f+((i%f)+f)%f)*2+c];return(q(i,j)*(1-u)+q(i+1,j)*u)*(1-v)+(q(i,j+1)*(1-u)+q(i+1,j+1)*u)*v};for(let y=0;y<n;y++)for(let x=0;x<n;x++)for(let c=0;c<2;c++){let v=0,w=1;for(const[f,a]of g){v+=s(f,a,x,y,c)*w;w*=.62}d[(y*n+x)*4+c]=128+v*130;d[(y*n+x)*4+3]=255}const t=new THREE.DataTexture(d,n,n,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t}
/* ---------- light on the ground, and shadows, both painted once from above ---------- */
export const LAMPS=[],BLOBS=[],COLS=[];          // LAMPS: [x,z,r,colour,strength]; COLS: [x0,z0,x1,z1,h] things that cast shadows
export function paint(){const w=2048,h=1536,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),X=x=>(x-MAP.x)/MAP.w*w,Y=z=>(z-MAP.z)/MAP.h*h;g.fillStyle='#000';g.fillRect(0,0,w,h);g.globalCompositeOperation='lighter';
 for(const[x,z,r,col,s]of LAMPS){const a=X(x),b=Y(z),q=rgb(col),rr=r/MAP.w*w;g.save();g.translate(a,b);g.scale(1,(h/MAP.h)/(w/MAP.w));const k=g.createRadialGradient(0,0,0,0,0,rr),f=t=>`rgba(${q[0]},${q[1]},${q[2]},${t*s})`;k.addColorStop(0,f(.50));k.addColorStop(.3,f(.32));k.addColorStop(.65,f(.10));k.addColorStop(1,f(0));g.fillStyle=k;g.fillRect(-rr,-rr,rr*2,rr*2);g.restore()}
 const t=new THREE.CanvasTexture(c);t.flipY=false;t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;U.tL.value=t;
 // shadows: how high the shade reaches over every spot, for the day sun and the sunset
 const n=1024,m=740,sx=MAP.w/n,sz=MAP.h/m,H=new Float32Array(n*m),out=new Uint8Array(n*m*4);for(const[x0,z0,x1,z1,y]of COLS){const a=Math.max(0,Math.round((x0-MAP.x)/sx)),b=Math.min(n,Math.round((x1-MAP.x)/sx)),d=Math.max(0,Math.round((z0-MAP.z)/sz)),e=Math.min(m,Math.round((z1-MAP.z)/sz));for(let j=d;j<Math.max(e,d+1);j++)for(let i=a;i<Math.max(b,a+1);i++)if(j<m&&i<n)H[j*n+i]=Math.max(H[j*n+i],y)}
 [DAY,SUNSET].forEach((D,ch)=>{const P=new Float32Array(n*m),sg=D.x>0?1:-1,stepM=sx,slope=D.z/D.x*sg*sx/sz*1,drop=D.y/Math.abs(D.x)*sx;for(let q=1;q<n;q++){const i=sg>0?n-1-q:q,p=i+sg;for(let j=0;j<m;j++){const y=j+slope,a=Math.floor(y),f=y-a;const at=k=>k<0||k>=m?0:Math.max(H[k*n+p],P[k*n+p]);P[j*n+i]=Math.max(0,at(a)*(1-f)+at(a+1)*f-drop)}}for(let k=0;k<n*m;k++)out[k*4+ch]=Math.min(255,P[k]/200*255)});
 const B=new Float32Array(n*m),T=new Float32Array(n*m),R=7;for(let j=0;j<m;j++){let s=0;for(let i=-R;i<n;i++){if(i+R<n)s+=Math.min(60,H[j*n+i+R]);if(i-R-1>=0)s-=Math.min(60,H[j*n+i-R-1]);if(i>=0)T[j*n+i]=s/(2*R+1)}}for(let i=0;i<n;i++){let s=0;for(let j=-R;j<m;j++){if(j+R<m)s+=T[(j+R)*n+i];if(j-R-1>=0)s-=T[(j-R-1)*n+i];if(j>=0)B[j*n+i]=s/(2*R+1)}}for(let k=0;k<n*m;k++){out[k*4+2]=Math.min(255,B[k]/100*255);out[k*4+3]=255}
 const q=new THREE.DataTexture(out,n,m,THREE.RGBAFormat);q.minFilter=q.magFilter=THREE.LinearFilter;q.needsUpdate=true;U.tS.value=q}
/* ---------- a mirror of the city around you, for paint, glass and water ---------- */
export class Mirror{constructor(ren,n=256){this.r=ren;this.rt=new THREE.WebGLCubeRenderTarget(n,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,type:THREE.UnsignedByteType,colorSpace:THREE.NoColorSpace});this.c=new THREE.PerspectiveCamera(90,1,.5,3000);this.c.layers.set(0);this.f=0;this.p=V();U.tE.value=this.rt.texture;this.D=[[1,0,0,0,-1,0],[-1,0,0,0,-1,0],[0,1,0,0,0,1],[0,-1,0,0,0,-1],[0,0,1,0,-1,0],[0,0,-1,0,-1,0]]}
 face(scene,p){const r=this.r,x=r.xr.enabled,t=r.getRenderTarget(),d=this.D[this.f];r.xr.enabled=false;if(this.f===0)this.p.copy(p);this.c.position.copy(this.p);this.c.up.set(d[3],d[4],d[5]);this.c.lookAt(this.p.x+d[0],this.p.y+d[1],this.p.z+d[2]);this.c.scale.set(1,1,1);this.c.updateMatrixWorld(true);U.uEnv.value=1;this.rt.texture.generateMipmaps=this.f===5;const e=U.tE.value;U.tE.value=this.dummy||(this.dummy=blackCube());r.setRenderTarget(this.rt,this.f);r.clear();r.render(scene,this.c);U.tE.value=e;U.uEnv.value=0;r.setRenderTarget(t);r.xr.enabled=x;this.f=(this.f+1)%6}
 all(scene,p){this.f=0;for(let i=0;i<6;i++)this.face(scene,p)}}
function blackCube(){const d=()=>{const t=new THREE.DataTexture(new Uint8Array([46,46,58,255]),1,1);t.needsUpdate=true;return t};const c=new THREE.CubeTexture([0,1,2,3,4,5].map(d));c.needsUpdate=true;c.generateMipmaps=false;c.minFilter=THREE.NearestFilter;return c}
/* ---------- many copies of one thing ---------- */
// jewelry from the free models, in whatever metals you like
let JW=null;export async function loadJewels(){const j=await jget('data/jewels.json'),b=await bget('data/jewels.bin');let o=0;const P=new Float32Array(b,0,j.nv*3);o=j.nv*12;const X=new Uint16Array(b,o,j.ni);o+=j.ni*2;const N=new Int8Array(b,o,j.nv*3);o+=j.nv*3;JW={m:j.m,P,X,N,C:new Uint8Array(b,o,j.nv)}}
const geoOf=(p,n,u,c,i,x)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(n,4,true));g.setAttribute('uv',new THREE.BufferAttribute(u,2));g.setAttribute('color',new THREE.BufferAttribute(c,4,true));g.setAttribute('info',new THREE.BufferAttribute(i,4,false));g.setIndex(new THREE.BufferAttribute(x,1));return g};
export function jewel(name,cols,k){const[v,nv,x,nx]=JW.m[name],C=cols.map(rgb),p=JW.P.slice(v*3,(v+nv)*3),n=new Int8Array(nv*4),u=new Float32Array(nv*2),c=new Uint8Array(nv*4),i=new Uint8Array(nv*4);for(let q=0;q<nv;q++){const r=C[Math.min(C.length-1,JW.C[v+q])];for(let t=0;t<3;t++){n[q*4+t]=JW.N[(v+q)*3+t];c[q*4+t]=r[t]}c[q*4+3]=255;const ax=Math.abs(n[q*4]),az=Math.abs(n[q*4+2]);u[q*2]=.5+(ax>az?p[q*3+2]:p[q*3])*.9;u[q*2+1]=.5+p[q*3+1]*.9;i.set([18,13,k,0],q*4)}return geoOf(p,n,u,c,i,JW.X.slice(x,x+nx))}
// one of the ones we already had, in another metal
export function recolor(name,col,k){const g=part(name);if(!k)return g;const C=rgb(col),c=g.attributes.color.array,i=g.attributes.info.array;for(let q=0;q<c.length;q+=4){c[q]=C[0];c[q+1]=C[1];c[q+2]=C[2];i[q+2]=k}return g}
export function join2(a,b){const A=a.attributes,B=b.attributes,cat=(T,x,y)=>{const r=new T(x.length+y.length);r.set(x);r.set(y,x.length);return r},na=A.position.count,x=cat(Uint32Array,a.index.array,b.index.array);for(let i=a.index.count;i<x.length;i++)x[i]+=na;return geoOf(cat(Float32Array,A.position.array,B.position.array),cat(Int8Array,A.normal.array,B.normal.array),cat(Float32Array,A.uv.array,B.uv.array),cat(Uint8Array,A.color.array,B.color.array),cat(Uint8Array,A.info.array,B.info.array),x)}
export function part(name,pt='all',lod=0){const m=G.mods[name].parts[pt].l,r=m[Math.min(lod,m.length-1)],D=G.D,g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(D.P.slice(r[0]*3,(r[0]+r[1])*3),3));g.setAttribute('normal',new THREE.BufferAttribute(D.N.slice(r[0]*4,(r[0]+r[1])*4),4,true));const u=new Float32Array(r[1]*2);for(let i=0;i<r[1]*2;i++)u[i]=D.U[r[0]*2+i]/65535;g.setAttribute('uv',new THREE.BufferAttribute(u,2));g.setAttribute('color',new THREE.BufferAttribute(D.C.slice(r[0]*4,(r[0]+r[1])*4),4,true));g.setAttribute('info',new THREE.BufferAttribute(D.I.slice(r[0]*4,(r[0]+r[1])*4),4,false));g.setIndex(new THREE.BufferAttribute(D.X.slice(r[2],r[2]+r[3]),1));return g}
export function merge(gs){const g=new THREE.BufferGeometry();let n=0;const ix=[];for(const k of['position','normal','uv','color','info']){const a=gs.map(q=>q.attributes[k]),T=a[0].array.constructor,t=new T(a.reduce((s,q)=>s+q.array.length,0));let o=0;for(const q of a){t.set(q.array,o);o+=q.array.length}g.setAttribute(k,new THREE.BufferAttribute(t,a[0].itemSize,a[0].normalized))}for(const q of gs){for(const i of q.index.array)ix.push(i+n);n+=q.attributes.position.count}g.setIndex(ix);return g}
export class Many{constructor(geo,max,defs={},o={}){const g=new THREE.InstancedBufferGeometry();for(const k in geo.attributes)g.setAttribute(k,geo.attributes[k]);g.setIndex(geo.index);this.max=max;this.a={};for(const k of['m0','m1','m2','iA','iB',...(defs.PPL?['iC','iD']:[])]){const b=new THREE.InstancedBufferAttribute(new Float32Array(max*4),4);b.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,b);this.a[k]=b}this.a.iA.array.fill(1);g.instanceCount=0;g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e5);this.g=g;this.m=new THREE.Mesh(g,mat({INST:1,...defs},o));this.m.frustumCulled=false;this.n=0}
 // where, which way, how big; then colour and extras
 put(x,y,z,a=0,s=1,c=null,b=null){const i=this.n++*4,C=Math.cos(a)*s,Q=Math.sin(a)*s,{m0,m1,m2,iA,iB}=this.a;m0.array[i]=C;m0.array[i+1]=0;m0.array[i+2]=Q;m0.array[i+3]=x;m1.array[i]=0;m1.array[i+1]=s;m1.array[i+2]=0;m1.array[i+3]=y;m2.array[i]=-Q;m2.array[i+1]=0;m2.array[i+2]=C;m2.array[i+3]=z;if(c)iA.array.set(c,i);if(b)iB.array.set(b,i);return i}
 mat(M,c,b){const i=this.n++*4,e=M.elements,{m0,m1,m2,iA,iB}=this.a;m0.array[i]=e[0];m0.array[i+1]=e[4];m0.array[i+2]=e[8];m0.array[i+3]=e[12];m1.array[i]=e[1];m1.array[i+1]=e[5];m1.array[i+2]=e[9];m1.array[i+3]=e[13];m2.array[i]=e[2];m2.array[i+1]=e[6];m2.array[i+2]=e[10];m2.array[i+3]=e[14];if(c)iA.array.set(c,i);if(b)iB.array.set(b,i);return i}
 done(){this.g.instanceCount=this.n;this.m.visible=this.n>0;if(this.n)for(const k in this.a){const a=this.a[k];a.clearUpdateRanges();a.addUpdateRange(0,this.n*4);a.needsUpdate=true}this.n=0}}
