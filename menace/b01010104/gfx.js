import * as THREE from './lib/three.module.min.js';
import * as C from './city.js';
export const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
export const G={T:{value:0},mods:null,bits:null,row:null};
const jget=u=>fetch(u).then(r=>{if(!r.ok)throw Error(u+' '+r.status);return r.json()}),bget=u=>fetch(u).then(r=>{if(!r.ok)throw Error(u+' '+r.status);return r.arrayBuffer()});
/* ---------- light and look, shared by everything ---------- */
export const U={uIn:{value:new THREE.Vector3(1.02,.82,.58)},uT:G.T,tL:{value:null},tA:{value:null},uDyn:{value:[new THREE.Vector4(0,-99,0,1),new THREE.Vector4(0,-99,0,1),new THREE.Vector4(0,-99,0,1)]},uDynC:{value:[V(),V(),V()]},uDim:{value:1},tS:{value:null},uZ:{value:V(.055,.075,.20)},uH:{value:V(.30,.20,.30)},uAmb:{value:V(.21,.26,.47)},uGnd:{value:V(.20,.15,.17)},uSun:{value:V(0,0,0)},uW:{value:1},uLK:{value:1},uWin:{value:.62},uNight:{value:1}};
export const LIT=`
precision highp float;precision highp sampler3D;precision highp sampler2DArray;
uniform vec3 uIn;uniform sampler3D tL;uniform vec4 uDyn[3];uniform vec3 uDynC[3];uniform float uT,uDim;uniform sampler3D tS;uniform vec3 uZ,uH,uAmb,uGnd,uSun;uniform float uW,uLK,uWin,uNight;const vec3 SD=vec3(-.5197,.6996,.4897);
vec3 skyc(vec3 d){float h=max(d.y,0.),w=max(0.,dot(normalize(vec3(d.x,0.,d.z)+1e-5),vec3(-.94,0.,.34)));
 vec3 c=mix(uH,uZ,smoothstep(0.,.5,h));c=mix(c,vec3(1.05,.42,.17),exp(-h*6.5)*(.18+.82*w*w)*uW);return c+vec3(.9,.28,.10)*pow(w,10.)*exp(-h*11.)*.7*uW;}
vec3 lit(vec3 a,vec3 p,vec3 n){vec3 q=(p+n*.85+vec3(98.,1.,83.))/vec3(196.,45.,166.);vec4 L=texture(tL,q);vec3 l=L.rgb*L.rgb*4.*vec3(1.42,1.38,1.42)*uLK;
 vec3 s=mix(uGnd,uAmb,n.y*.5+.5)+vec3(.85,.36,.16)*max(0.,dot(n,vec3(-.9,.22,.34)))*.8*uW;l+=s*(.34+1.05*L.a);l+=uSun*max(0.,dot(n,SD))*texture(tS,q).r;
 for(int i=0;i<3;i++){vec3 d=uDyn[i].xyz-p;float r=dot(d,d);l+=uDynC[i]*(max(0.,dot(n,d)*inversesqrt(r+.01))*.75+.25)/(1.+r*uDyn[i].w);}
 return a*l*uDim;}
vec3 fin(vec3 c,vec3 p){vec3 v=p-cameraPosition;float d=length(v);c=mix(c,skyc(vec3(v.x,max(v.y,0.)*.6,v.z)/max(d,.01))*uDim,1.-exp(-d*d*.000011));
 c=max(c,0.);c=(c*(2.51*c+.05))/(c*(2.43*c+.62)+.10);return pow(clamp(c,0.,1.),vec3(1./2.2));}
float h1(float n){return fract(sin(n*12.9898)*43758.5453);}
`;
export const LITR=LIT.replace('uniform float uT,uDim;','uniform float uT,uDim;uniform vec3 cameraPosition;');
const VS=`
precision highp float;precision highp sampler2D;
in vec3 position;in vec3 normal;in vec2 uv;in vec2 info;
uniform mat4 modelMatrix,viewMatrix,projectionMatrix;uniform vec3 pal[4];uniform float uT;
out vec3 vP,vN,vC;out vec3 vU;flat out float vS,vH;out float vK;
#ifdef BLD
in float mod;in vec3 ctr;uniform sampler2D tDie;
#ifdef PALT
uniform sampler2D tPal;
#endif
#ifdef ROWA
in float row;
#else
uniform float row;
#endif
#endif
#ifdef INST
in mat4 instanceMatrix;in vec4 iA;
#endif
#ifdef CAR
in vec3 ex;in vec4 iB;
#endif
out vec4 vQ;
float h1(float n){return fract(sin(n*12.9898)*43758.5453);}
void main(){vec3 p=position,n=normal;vS=info.y;vU=vec3(uv,info.x);vC=vec3(1.);vK=0.;vH=0.;vQ=vec4(0.);int s=int(info.y+.5);if(s>0&&s<5)vC=pal[s-1];
 #ifdef PALT
 if(s>0&&s<5)vC=texelFetch(tPal,ivec2(s-1,int(row+.5)),0).rgb;
 #endif

 #ifdef CAR
 if(ex.z>.5){float a=iB.x,c=cos(a),e=sin(a);vec2 q=p.yz-ex.xy;p.yz=ex.xy+vec2(q.x*c-q.y*e,q.x*e+q.y*c);n.yz=vec2(n.y*c-n.z*e,n.y*e+n.z*c);}
 vQ=iA;vH=iB.y;if(iB.z>0.)vK=clamp((uT-iB.z)/1.1,0.,1.);if(vK>0.){p*=1.-vK*vK;p.y+=vK*vK*1.5;}
 #endif
 #ifdef BLD
 float d=texelFetch(tDie,ivec2(int(mod+.5),int(row+.5)),0).r;
 #ifdef XFAR
 if(texelFetch(tDie,ivec2(1022,int(row+.5)),0).r>.5){gl_Position=vec4(2.,2.,2.,1.);vP=vN=vec3(0.);return;}
 #endif
vH=h1(mod*1.37+row*7.1);
 if(d>0.)vK=clamp((uT-d)/.75,0.,1.);if(vK>0.){p=mix(p,ctr,vK*vK);if(vK>=1.)p=ctr;}
 #endif
 #ifdef INST
 mat4 m=modelMatrix*instanceMatrix;
 #ifndef CAR
 vQ=iA;
 #endif
 #else
 mat4 m=modelMatrix;
 #endif
 vec4 w=m*vec4(p,1.);
 #ifdef BLD
 if(vK>0.)w.xyz+=vec3(1.6,.9,.7)*vK*vK;
 #endif
 #ifdef ROWA
 w.y-=texelFetch(tDie,ivec2(1023,int(row+.5)),0).r;
 #endif
 vP=w.xyz;vN=normalize(mat3(m)*n);gl_Position=projectionMatrix*viewMatrix*w;}`;
const FS=LITR+`
in vec3 vP,vN,vC;in vec3 vU;flat in float vS,vH;in float vK;in vec4 vQ;uniform sampler2DArray tA;out vec4 o;
vec3 room(vec2 u,vec3 v,vec3 n,float l){vec3 T=vec3(n.z,0.,-n.x);vec3 d=vec3(dot(v,T),-v.y,dot(v,-n));vec2 q=fract(u);vec3 p=vec3(q*2.-1.,-1.);float ds=1./(1.-.58)-1.;d.z*=ds;d.x+=1e-4;d.y+=1e-4;
 vec3 id=1./d,k=abs(id)-p*id;float m=min(min(k.x,k.y),k.z);p+=m*d;float e=p.z*.5+.5,z=clamp(e,0.,1.)/ds+1.;e=(1.-1./z)*(ds+1.);vec2 r=p.xy*mix(1.,.58,e);return texture(tA,vec3(r*.5+.5,l)).rgb;}
void main(){vec3 n=normalize(vN),c;int s=int(vS+.5);vec3 v=vP-cameraPosition;
 if(s==5){float h=h1(vH*91.7+floor(vU.x)*3.1);float on=step(h,uWin);vec3 r=room(vU.xy,v,n,on<.5?9.:fract(h*7.7)<.55?7.:8.);vec3 e=normalize(v);float f=pow(1.-abs(dot(e,n)),4.);
  c=r*(on>.5?vec3(1.35,1.12,.82)*(.65+.8*fract(h*17.3)):vec3(.32,.36,.5)+uAmb*.9)*uDim;c=mix(c*.92,skyc(reflect(e,n))*uDim,.06+f*.7);}
 else{vec4 t=texture(tA,vU);
  #ifdef CUT
  if(t.a<.42)discard;
  #endif
  vec3 a=t.rgb*vC;
  #ifdef CAR
  if(s==7){float y=dot(a,vec3(.3,.59,.11));float mx=max(a.r,max(a.g,a.b)),mn=min(a.r,min(a.g,a.b));float sat=(mx-mn)/(mx+.001);a=mix(a,vQ.rgb*(.25+mx*.95),vQ.a*smoothstep(.12,.4,sat));}
  #elif defined(INST)
  a*=vQ.rgb;
  #endif
  #ifdef INT
  if(s==10){vec2 g=vec2(vP.x*3.4,vP.z*.55);g.y+=h1(floor(g.x))*3.;float k=h1(floor(g.x)+floor(g.y)*7.3);a=vec3(.46,.25,.115)*(.72+.5*k)*(.45+.55*smoothstep(.0,.06,fract(g.x))*smoothstep(0.,.02,fract(g.y)));}if(s==11)a=vec3(.78,.75,.70);if(s==12)a=vec3(.72,.68,.62);if(s==13)a*=.72;if(s!=6){c=a*(uIn*(.60+.17*n.y+.13*n.x+.06*n.z)+uAmb*.35)+lit(a,vP,n)*.3;}else c=a*1.9;
  #else
  if(s==6)c=a*2.4*uDim;else if(s==9)c=lit(a,vP,n)*.5+a*.62*uDim;
  else{c=lit(a,vP,n);
   #ifdef CAR
   vec3 e=normalize(v);float f=pow(1.-max(0.,-dot(e,n)),3.);c+=skyc(reflect(e,n))*(.05+.3*f)*uDim;c=mix(c,a*.05+vec3(.9,.25,.04)*.25*step(.8,h1(floor(vP.y*9.)+floor(vP.x*7.))),vH);
   #endif
  }
  #endif
  #ifdef CAR
  if(s==6&&vH>.5)c=a*.05;
  #endif
 }
 if(vK>0.){c=mix(c,c*.22+lit(vec3(.05,.045,.04),vP,n),smoothstep(0.,.3,vK));c+=vec3(1.,.30,.05)*.55*smoothstep(0.,.08,vK)*(1.-smoothstep(.1,.6,vK));}
 o=vec4(fin(c,vP),1.);
 #ifdef DEC
 o.a=t0;
 #endif
}`;
export function mat(defs={},extra={}){let f=FS;if(defs.DEC)f=f.replace('else{vec4 t=texture(tA,vU);','else{vec4 t=texture(tA,vU);t0=t.a;').replace('void main(){vec3 n','float t0=1.;void main(){vec3 n');
 return new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:Object.keys(defs).map(k=>'#define '+k+'\n').join('')+VS,fragmentShader:Object.keys(defs).map(k=>'#define '+k+'\n').join('')+f,uniforms:{...U,pal:{value:C.PAL.rust.map(c=>V(...c))},...(extra.uniforms||{})},transparent:!!defs.DEC,depthWrite:!defs.DEC,polygonOffset:!!defs.DEC,polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:defs.CUT?THREE.DoubleSide:THREE.FrontSide})}
/* ---------- loading ---------- */
function pack(j,b){const P=new Int16Array(b,j.at[0],j.nv*4),N=new Int8Array(b,j.at[1],j.nv*4),UV=new Float32Array(b,j.at[2],j.nv*2),I=new Uint8Array(b,j.at[3],j.nv*2),X=new Uint16Array(b,j.at[4],j.ni);return{P,N,UV,I,X,ex:j.at[5]!==undefined?new Float32Array(b,j.at[5],j.nv*3):null,mods:j.mods,sw:j.sw}}
export async function load(ren,step){const Z=1024,NL=16;
 const [mj,mb,bj,bb,lb]=await Promise.all([jget('data/mods.json'),bget('data/mods.bin'),jget('data/bits.json'),bget('data/bits.bin'),bget('data/light.bin')]);G.mods=pack(mj,mb);G.bits=pack(bj,bb);step(.3);
 const raw=new Uint8Array(await new Response(new Blob([lb]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()),n=raw.length/5,L=new Uint8Array(n*4);for(let i=0;i<n;i++)for(let e=0;e<4;e++)L[i*4+e]=raw[e*n+i];const T3=(d,f)=>{const v=C.VOL,t=new THREE.Data3DTexture(d,v.nx,v.ny,v.nz);t.format=f;t.type=THREE.UnsignedByteType;t.minFilter=t.magFilter=THREE.LinearFilter;t.unpackAlignment=1;t.needsUpdate=true;return t};
 U.tL.value=T3(L,THREE.RGBAFormat);U.tS.value=T3(raw.slice(n*4),THREE.RedFormat);
 const D=new Uint8Array(Z*Z*4*NL);let done=0;const cv=document.createElement('canvas');cv.width=cv.height=Z;const g=cv.getContext('2d',{willReadFrequently:true});
 const ims=await Promise.all([...Array(NL).keys()].map(i=>fetch('data/tex/'+i+'.webp').then(r=>r.blob()).then(b=>createImageBitmap(b,{premultiplyAlpha:'none',colorSpaceConversion:'none'})).then(m=>{step(.3+.4*(++done/NL));return m})));
 ims.forEach((m,i)=>{g.clearRect(0,0,Z,Z);g.drawImage(m,0,0,Z,Z);D.set(g.getImageData(0,0,Z,Z).data,i*Z*Z*4);m.close()});
 const a=new THREE.DataArrayTexture(D,Z,Z,NL);a.format=THREE.RGBAFormat;a.type=THREE.UnsignedByteType;a.colorSpace=THREE.SRGBColorSpace;a.wrapS=a.wrapT=THREE.RepeatWrapping;a.minFilter=THREE.LinearMipmapLinearFilter;a.magFilter=THREE.LinearFilter;a.generateMipmaps=true;a.anisotropy=Math.min(4,ren.capabilities.getMaxAnisotropy());a.needsUpdate=true;a.onUpdate=()=>{a.image.data=null;a.onUpdate=null};U.tA.value=a;step(.8)}
/* ---------- joining pieces into one shape ---------- */
export class Join{constructor(){this.p=[];this.n=[];this.u=[];this.i=[];this.x=[];this.m=[];this.c=[];this.r=[];this.e=[]}
 get nv(){return this.p.length/3}
 // put a piece at x,y,z, turned by a (radians) about y
 add(S,rg,x=0,y=0,z=0,a=0,o={}){const ca=Math.cos(a),sa=Math.sin(a),sc=o.s||1,map=new Map();for(let k=rg[0];k<rg[0]+rg[1];k++){const v=S.X[k];let j=map.get(v);if(j===undefined){j=this.nv;map.set(v,j);const px=S.P[v*4]/2000*sc,py=S.P[v*4+1]/2000*sc*(o.sy||1),pz=S.P[v*4+2]/2000*sc,nx=S.N[v*4]/127,nz=S.N[v*4+2]/127;
   this.p.push(px*ca+pz*sa+x,py+y,-px*sa+pz*ca+z);this.n.push(nx*ca+nz*sa,S.N[v*4+1]/127,-nx*sa+nz*ca);this.u.push(S.UV[v*2],S.UV[v*2+1]);this.i.push(S.I[v*2],S.I[v*2+1]);if(o.mod!==undefined){this.m.push(o.mod);this.c.push(...o.c);this.r.push(o.row||0)}if(S.ex&&o.ex)this.e.push(S.ex[v*3],S.ex[v*3+1],S.ex[v*3+2])}this.x.push(j)}return this}
 quad(a,b,c,d,n,uv,l,s=0,o={}){const k=this.nv;[a,b,c,d].forEach((q,i)=>{this.p.push(...q);this.n.push(...n);this.u.push(...uv[i]);this.i.push(l,s);if(o.mod!==undefined){this.m.push(o.mod);this.c.push(...o.c);this.r.push(o.row||0)}});this.x.push(k,k+1,k+2,k,k+2,k+3);return this}
 box(x0,y0,z0,x1,y1,z1,l,s,uvf,o={}){const f=uvf||((u,v)=>[u,v]),q=(a,b,c,d,n,w,h)=>this.quad(a,b,c,d,n,[f(0,h),f(w,h),f(w,0),f(0,0)],l,s,o),X=x1-x0,Y=y1-y0,Z=z1-z0;
  q([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1],X,Y);q([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[0,0,-1],X,Y);q([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[1,0,0],Z,Y);q([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0],Z,Y);q([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],[0,1,0],X,Z);q([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[0,-1,0],X,Z);return this}
 geo(){const g=new THREE.BufferGeometry(),A=(n,a,s,T=Float32Array,nm=false)=>g.setAttribute(n,new THREE.BufferAttribute(new T(a),s,nm));A('position',this.p,3);A('normal',this.n.map(v=>v*127|0),3,Int8Array,true);A('uv',this.u,2);A('info',this.i,2,Uint8Array);if(this.m.length){A('mod',this.m,1);A('ctr',this.c,3);A('row',this.r,1)}if(this.e.length)A('ex',this.e,3);g.setIndex(new THREE.BufferAttribute(this.nv>65535?new Uint32Array(this.x):new Uint16Array(this.x),1));g.computeBoundingSphere();return g}}
/* ---------- the city ---------- */
export const CITY={B:[],types:{},die:null,solid:[],W:1024};
const ang=[0,Math.PI/2,Math.PI,-Math.PI/2];
function makeType(name){const t=C.TYPES[name],ps=C.pieces(t),[,W,D,F]=t,M=G.mods.mods,near=new Join(),far=new Join(),pc=[],boxes=[];
 ps.forEach(([n,x,y,z,q],i)=>{const m=M[n],a=ang[q],c=Math.cos(a),s=Math.sin(a),mid=[(m.mm[0][0]+m.mm[1][0])/2,(m.mm[0][1]+m.mm[1][1])/2,Math.max(m.mm[0][2],-.3)*.5],ctr=[x+mid[0]*c+mid[2]*s,y+mid[1],z-mid[0]*s+mid[2]*c];
  pc.push({n,c:ctr,q,w:m.mm[1][0]-m.mm[0][0],h:m.mm[1][1]-m.mm[0][1]});near.add(G.mods,m.n,x,y,z,a,{mod:i,c:ctr});far.add(G.mods,m.f,x,y,z,a,{mod:i,c:ctr});
  for(const b of m.b){const z0=Math.min(b[4]-.25,-.55),P=[[b[0],z0],[b[2],b[4]]].map(([u,v])=>[u*c+v*s+x,-u*s+v*c+z]);boxes.push([Math.min(P[0][0],P[1][0]),b[1]+y,Math.min(P[0][1],P[1][1]),Math.max(P[0][0],P[1][0]),b[3]+y,Math.max(P[0][1],P[1][1]),i])}});
 // behind the walls: one dark pane per bay, which goes away when the wall in front does and a real room takes its place; and the roof
 const hi=ps.length,H=F*C.FH,e=.62,bays=[];for(let q=0;q<4;q++){const w=(q%2?D:W)-e*2,d=(q%2?W:D)/2-e,a=ang[q],c=Math.cos(a),s=Math.sin(a),n=Math.round(w/4);for(let f=0;f<F;f++)for(let k=0;k<n;k++){const u0=-w/2+k*w/n,u1=u0+w/n,um=(u0+u1)/2;bays.push({q,f,u0,u1,d,c,s,m:[um*c+d*s,f*3+1.5,-um*s+d*c]})}}
 const roof=hi+bays.length;for(const J of[near,far]){bays.forEach((B,i)=>{const R=(u,y)=>[u*B.c+B.d*B.s,y,-u*B.s+B.d*B.c];J.quad(R(B.u0,B.f*3),R(B.u1,B.f*3),R(B.u1,B.f*3+3),R(B.u0,B.f*3+3),[B.s,0,B.c],[[0,1],[1,1],[1,0],[0,0]],9,9,{mod:hi+i,c:B.m})});
  J.quad([-W/2,H+.06,D/2],[W/2,H+.06,D/2],[W/2,H+.06,-D/2],[-W/2,H+.06,-D/2],[0,1,0],[[0,0],[W/4,0],[W/4,D/4],[0,D/4]],4,0,{mod:roof,c:[0,H*.5,0]})}
 const cells=new Map();boxes.forEach((b,i)=>{for(let a=Math.floor(b[0]/2);a<=Math.floor(b[3]/2);a++)for(let y=Math.floor(b[1]/2);y<=Math.floor(b[4]/2);y++)for(let z=Math.floor(b[2]/2);z<=Math.floor(b[5]/2);z++){const k=(a+64)*16384+(y+4)*128+z+64;let l=cells.get(k);if(!l)cells.set(k,l=[]);l.push(i)}});
 return{name,W,D,F,H,ps:pc,boxes,cells,nd:Math.max(9,Math.min(24,560000/(near.x.length/3))),near:near.geo(),far:far.geo(),hull:roof,hi,bays,sty:t[0],hb:[-W/2+e,0,-D/2+e,W/2-e,H+.06,D/2-e]}}
const WIN={};function winOf(n){if(n in WIN)return WIN[n];const S=G.mods,g=S.mods[n].n;let a=null;for(let k=g[0];k<g[0]+g[1];k++){const v=S.X[k];if(S.I[v*2+1]!==5)continue;const x=S.P[v*4]/2000,y=S.P[v*4+1]/2000;if(!a)a=[x,y,x,y];a[0]=Math.min(a[0],x);a[1]=Math.min(a[1],y);a[2]=Math.max(a[2],x);a[3]=Math.max(a[3],y)}if(a){const r=S.mods[n].b.filter(b=>b[4]<-.06&&b[3]-b[1]>.3);if(r.length){const q=[1e9,1e9,-1e9,-1e9];for(const b of r){q[0]=Math.min(q[0],b[0]);q[1]=Math.min(q[1],b[1]);q[2]=Math.max(q[2],b[2]);q[3]=Math.max(q[3],b[3])}a=[Math.max(a[0],q[0]),Math.max(a[1],q[1]),Math.min(a[2],q[2]),Math.min(a[3],q[3])]}}return WIN[n]=a}
function addFar(J,b){const t=b.t,Wp=(x,y,z)=>[b.x+x*b.c+z*b.s,y,b.z-x*b.s+z*b.c],ps=C.pieces(C.TYPES[t.name]),sl={metal:[2,4,(u,y)=>[u/6,.26]],cream:[1,2,(u,y)=>[u/4,.02+(y/3%1)*.3]]}[t.sty]||[0,1,(u,y)=>[u/3,y/3]],o=(m,c)=>({mod:m,row:b.i,c:Wp(c[0],c[1],c[2])}),PL=b.pal,rgb=i=>PL[i];
 for(let q=0;q<4;q++){const w=q%2?t.D:t.W,d=(q%2?t.W:t.D)/2,a=ang[q],c=Math.cos(a),s=Math.sin(a),R=(u,y,e=0)=>Wp(u*c+(d+e)*s,y,-u*s+(d+e)*c),n=[s*b.c+c*b.s,0,-s*b.s+c*b.c];
  for(let f=0;f<=t.F;f++){const m=ps.findIndex(p=>p[4]===q&&p[2]===f*3),y1=f===t.F?t.H+(t.sty==='cream'?3.1:1):f*3+3;const sc=f===0&&t.sty!=='brown'&&t.sty!=='cream'?[2,4,(u)=>[u/6,.26]]:f===t.F&&t.sty==='cream'?[5,0,(u,y)=>[u/3,y/3]]:sl;J.quad(R(-w/2,f*3),R(w/2,f*3),R(w/2,y1),R(-w/2,y1),n,[sc[2](0,f*3),sc[2](w,f*3),sc[2](w,y1-.01),sc[2](0,y1-.01)],sc[0],sc[1],o(Math.max(0,m),[d*s,f*3+1.5,d*c]))}
  ps.forEach((p,i)=>{if(p[4]!==q)return;const W0=winOf(p[0]);if(!W0)return;const u=p[1]*c-p[3]*s;J.quad(R(u+W0[0],p[2]+W0[1],.05),R(u+W0[2],p[2]+W0[1],.05),R(u+W0[2],p[2]+W0[3],.05),R(u+W0[0],p[2]+W0[3],.05),n,[[0,1],[1,1],[1,0],[0,0]],7,5,o(i,p.slice(1,4)))})}
 const h=t.H+.06;J.quad(Wp(-t.W/2,h,t.D/2),Wp(t.W/2,h,t.D/2),Wp(t.W/2,h,-t.D/2),Wp(-t.W/2,h,-t.D/2),[0,1,0],[[0,0],[t.W/4,0],[t.W/4,t.D/4],[0,t.D/4]],4,0,o(t.hull,[0,t.H/2,0]))}
let PT=null;function palTex(){if(PT)return PT;const d=new Float32Array(4*C.BUILD.length*4);C.BUILD.forEach((b,i)=>C.PAL[b[4]].forEach((c,k)=>d.set([...c,1],(i*4+k)*4)));PT=new THREE.DataTexture(d,4,C.BUILD.length,THREE.RGBAFormat,THREE.FloatType);PT.minFilter=PT.magFilter=THREE.NearestFilter;PT.needsUpdate=true;return PT}
export async function buildCity(scene,step){const T=CITY.types;const names=Object.keys(C.TYPES);for(let i=0;i<names.length;i++){T[names[i]]=makeType(names[i]);step(.8+.14*i/names.length);await new Promise(r=>setTimeout(r))}
 const W=CITY.W,die=CITY.die=new THREE.DataTexture(new Float32Array(W*C.BUILD.length),W,C.BUILD.length,THREE.RedFormat,THREE.FloatType);die.minFilter=die.magFilter=THREE.NearestFilter;die.needsUpdate=true;
 C.BUILD.forEach((b,i)=>{const t=T[b[0]],m=mat({BLD:1},{uniforms:{tDie:{value:die},row:{value:i},pal:{value:C.PAL[b[4]].map(c=>V(...c))}}}),near=new THREE.Mesh(t.near,m),far=new THREE.Mesh(t.far,m),g=new THREE.Group();g.add(near,far);g.position.set(b[1],0,b[2]);g.rotation.y=ang[b[3]];scene.add(g);const f=C.foot(b);
  CITY.B.push({i,t,g,near,far,x:b[1],z:b[2],q:b[3],c:Math.round(Math.cos(ang[b[3]])),s:Math.round(Math.sin(ang[b[3]])),f,pal:C.PAL[b[4]],gone:new Uint8Array(W),left:t.ps.length,down:false,rooms:[],q2:[]})});
 for(let k=0;k<4;k++){const J=new Join(),L=CITY.B.filter(b=>(b.x<0?0:1)+(b.z<0?0:2)===k);for(const b of L)addFar(J,b);const byPal={};J.cols=null;const m=new THREE.Mesh(J.geo(),mat({BLD:1,ROWA:1,XFAR:1,PALT:1},{uniforms:{tDie:{value:die},tPal:{value:palTex()}}}));scene.add(m)}
 CITY.cell=new Map();CITY.B.forEach((b,i)=>{for(let x=Math.floor((b.f.x0-2)/16);x<=Math.floor((b.f.x1+2)/16);x++)for(let z=Math.floor((b.f.z0-2)/16);z<=Math.floor((b.f.z1+2)/16);z++){const k=x*512+z;if(!CITY.cell.has(k))CITY.cell.set(k,[]);CITY.cell.get(k).push(b)}});
 // ground, in quarters
 const M=G.mods.mods,GJ=[0,1,2,3].map(()=>new Join()),J=(x,z)=>GJ[(x<0?0:1)+(z<0?0:2)],Q=(x0,z0,x1,z1,y,l,s=0,k=4)=>J((x0+x1)/2,(z0+z1)/2).quad([x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],[0,1,0],[[x0/k,z1/k],[x1/k,z1/k],[x1/k,z0/k],[x0/k,z0/k]],l,s);
 for(let x=-96;x<96;x+=12)for(let z=-81;z<81;z+=6){const cx=x+6,cz=z+3;if(C.inBlock(cx,cz)>=0&&C.inBlock(x+.1,z+.1)>=0&&C.inBlock(x+11.9,z+5.9)>=0)continue;Q(x,z,x+12,z+6,C.ROAD,4)}
 for(let i=0;i<C.GX;i++)for(let j=0;j<C.GZ;j++){if(!C.square(i,j))continue;const x=C.X0+i*3+1.5,z=C.Z0+j*3+1.5;if(C.inBlock(x,z)>=0)continue;
  const R=[C.square(i,j+1)===0,C.square(i+1,j)===0,C.square(i,j-1)===0,C.square(i-1,j)===0],n=R.filter(Boolean).length,g=J(x,z);
  if(n===0)g.add(G.mods,M.Sidewalk_NoCurb_3m.f,x,0,z,0);else if(n===1)g.add(G.mods,M.Sidewalk_Straight_3m.f,x,0,z,ang[R.indexOf(true)]);
  else{const k=[0,1,2,3].find(k=>R[k]&&R[(k+1)%4]);g.add(G.mods,M.Sidewalk_Corner_Round_3m.f,x,0,z,ang[k===undefined?0:k])}}
 // inside the blocks: alleys, courtyards, the park, the skate spot, the car lot; and a bare lot under every building
 C.BLOCKS.forEach(([x0,x1,z0,z1],i)=>{if(i===1){Q(9,-24,39,-6,0,3);for(let x=9;x<39;x+=3)for(let z=-6;z<24;z+=3)J(x,z).add(G.mods,M.Sidewalk_NoCurb_3m.f,x+1.5,.002,z+1.5,0)}else for(let x=x0;x<x1-.1;x+=(x1-x0)/(x1-x0>50?2:1))Q(x,z0,x+(x1-x0)/(x1-x0>50?2:1),z1,0,i===8?3:4,0,i===8?6:4)});
 for(const b of CITY.B)Q(b.f.x0,b.f.z0,b.f.x1,b.f.z1,.03,3,0,5);Q(-320,-320,320,-93,-.05,4);Q(-320,93,320,320,-.05,4);Q(-320,-93,-108,93,-.05,4);Q(108,-93,320,93,-.05,4);
 const gm=mat();for(const g of GJ)scene.add(new THREE.Mesh(g.geo(),gm));
 // paint on the road
 const P=new Join(),dec=(n,x,z,a)=>P.add(G.mods,M[n].n,x,n.includes('Crosswalk')?.012:n.includes('Yellow')?-.03:-.01,z,a),H2=Math.PI/2;
 for(let z=-21;z<=21;z+=6){dec('Decal_DoubleYellow_Straight',0,z,H2);dec('Decal_BrokenLine_Straight',-3,z,H2);dec('Decal_BrokenLine_Straight',3,z,H2)}
 for(const v of C.VX)for(let z=-69;z<=69;z+=6)if(C.HZ.every(h=>Math.abs(z-h)>7))dec('Decal_DoubleYellow_Straight',v,z,H2);
 for(const h of C.HZ)for(let x=-84;x<=84;x+=6)if(C.VX.every(v=>Math.abs(x-v)>7)&&!(Math.abs(h)<40&&Math.abs(x)<10))dec('Decal_DoubleYellow_Straight',x,h,0);
 for(const z of[-25.6,25.6]){dec('Decal_Crosswalk',-3,z,H2);dec('Decal_Crosswalk',3,z,H2)}for(const x of[-10.6,10.6])for(const z of[-30,30])dec('Decal_Crosswalk',x,z,0);
 for(const v of C.VX)for(const h of C.HZ){if(Math.abs(v)<90||Math.abs(h)<70||true){if(h>-70)dec('Decal_Crosswalk',v,h-4.4,H2);if(h<70)dec('Decal_Crosswalk',v,h+4.4,H2);if(v>-80)dec('Decal_Crosswalk',v-4.4,h,0);if(v<80)dec('Decal_Crosswalk',v+4.4,h,0)}}
 dec('Decal_ArrowStraight',-4.5,14,Math.PI);dec('Decal_ArrowStraight',4.5,-14,0);dec('Decal_Slow',-4.5,4,Math.PI);dec('Decal_Stop',-4.5,21,Math.PI);dec('Decal_Stop',4.5,-21,0);
 const pm=new THREE.Mesh(P.geo(),mat({DEC:1}));pm.renderOrder=2;scene.add(pm);step(.96)}
/* ---------- street things ---------- */
export function instanced(name,list,o={}){const J=new Join();J.add(G.bits,G.bits.mods[name].n,0,0,0,0,{ex:!!o.CAR});const g=new THREE.InstancedBufferGeometry(),b=J.geo();for(const k in b.attributes)g.setAttribute(k,b.attributes[k]);g.setIndex(b.index);const n=list.length||list;g.instanceCount=n;
 const im=new THREE.InstancedBufferAttribute(new Float32Array(n*16),16),ia=new THREE.InstancedBufferAttribute(new Float32Array(n*4).fill(1),4);im.setUsage(THREE.DynamicDrawUsage);g.setAttribute('instanceMatrix',im);g.setAttribute('iA',ia);if(o.CAR){const ib=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4);ib.setUsage(THREE.DynamicDrawUsage);g.setAttribute('iB',ib)}
 const m=new THREE.Mesh(g,mat({INST:1,...(o.CAR?{CAR:1}:{}),...(o.CUT?{CUT:1}:{})}));m.frustumCulled=false;const t=new THREE.Object3D();if(list.length)list.forEach((l,i)=>{t.position.set(l[0],l[1],l[2]);t.rotation.set(0,l[3]||0,0);t.scale.setScalar(l[4]||1);t.updateMatrix();t.matrix.toArray(im.array,i*16);if(l[5])ia.array.set(l[5],i*4)});m.userData={im,ia,ib:g.attributes.iB,box:G.bits.mods[name].mm};return m}
export function furnish(scene){const S=CITY.solid,add=(n,l,o)=>{const m=instanced(n,l,o);scene.add(m);const b=m.userData.box;if(!(o&&o.soft))for(const q of l){const r=Math.round((q[3]||0)/(Math.PI/2))&1,s=q[4]||1,bx=o&&o.box?o.box:[b[0][0],b[0][1],b[0][2],b[1][0],b[1][1],b[1][2]];const c=Math.cos(q[3]||0),sn=Math.sin(q[3]||0),P=[[bx[0],bx[2]],[bx[3],bx[5]]].map(([u,v])=>[u*c+v*sn,-u*sn+v*c]);S.push([q[0]+Math.min(P[0][0],P[1][0])*s,q[1]+bx[1]*s,q[2]+Math.min(P[0][1],P[1][1])*s,q[0]+Math.max(P[0][0],P[1][0])*s,q[1]+bx[4]*s,q[2]+Math.max(P[0][1],P[1][1])*s,1])}return m};
 add('lamp',C.LAMPS.map(([x,z,q])=>[x,0,z,[Math.PI,Math.PI/2,0,-Math.PI/2][q]]),{box:[-.1,0,-.1,.1,5.1,.1]});for(const[x,z,q]of C.LAMPS){const a=[[1,0],[0,1],[-1,0],[0,-1]][q];S.push([x+Math.min(0,a[0]*1.3)-.1,5.05,z+Math.min(0,a[1]*1.3)-.1,x+Math.max(0,a[0]*1.3)+.1,5.25,z+Math.max(0,a[1]*1.3)+.1,1])}
 add('signal',[[-6.4,0,-27.4,0],[6.4,0,-23.6,Math.PI],[-6.4,0,23.6,0],[6.4,0,27.4,Math.PI],...C.VX.filter(v=>Math.abs(v)<50).flatMap(v=>C.HZ.filter(h=>Math.abs(h)<50).flatMap(h=>[[v-3.5,0,h+3.6,0],[v+3.5,0,h-3.6,Math.PI]]))],{box:[-.12,0,-.12,.12,4.7,.12]});
 add('hydrant',[[-41.6,0,-9,0],[6.6,0,12,1],[-20,0,26.6,0],[41.6,0,-12,0],[-48.6,0,8,0],[48.6,0,-52,0],[-41.6,0,50,1],[20,0,-70.6,0],[-86.4,0,10,0],[86.4,0,-9,1],[-60,0,78.4,0]]);
 add('dumpster',[[-23.6,0,-21,Math.PI/2],[-37.6,0,-1,0],[-20.2,0,6,-Math.PI/2],[-20.2,0,9,-Math.PI/2],[-34,0,-56.2,Math.PI],[12,0,-49,0],[-12,0,56.2,Math.PI],[33,0,49,0],[-71.2,0,-6,Math.PI/2],[63.8,0,9,-Math.PI/2],[-64,0,-56.2,Math.PI]]);
 add('bag',[[-22,0,-19,.4],[-34.9,0,-2.6,1.2],[-21.9,0,4,2.2],[-20,0,11.3,.8],[-32,0,-55.4,.3],[14,0,-49.4,2],[-10,0,55.6,1],[-70.6,0,-4,1],[64.2,0,7,2]]);add('bag2',[[-22.5,0,-18,1],[-34.2,0,-2.9,0],[-22.3,0,4.8,.6]]);
 add('crate',[[-38,0,1.2,.1],[-38,.88,1.2,.3],[-37,0,1.2,-.1],[-8,0,-49.2,.1],[-9.1,0,-49.3,-.2],[-8.5,.88,-49.2,.3],[30,0,56,.1],[31.1,0,56,0],[-65,0,6,.2],[-65,.88,6,0],[70.8,0,-3,.1]]);
 add('bench',[[18,0,2.2,0],[30,0,2.2,0],[18,0,15.8,Math.PI],[30,0,15.8,Math.PI],[-80,0,58,Math.PI/2],[-80,0,52,Math.PI/2],[57,0,-54.6,0]].map(b=>[...b.slice(0,4),1.15]));
 const roofs=[['a1',-33,-17],['a3',-27,17],['x',-30,45],['x',30,-45],['x',-57,15],['x',57,-15],['x',-78,-15],['x',15,-63],['x',0,63],['x',-75,-63]];const N=new Join();for(const[t,x,z]of roofs){const b=CITY.B.find(b=>x>b.f.x0&&x<b.f.x1&&z>b.f.z0&&z<b.f.z1),y=b.t.H+.05;N.add(G.bits,G.bits.mods.tower.n,x,y,z,.3,{mod:b.t.hull,row:b.i,c:[x,y+2,z]});S.push([x-1.7,y+2,z-1.7,x+1.7,y+4.4,z+1.7,2,b.i]);for(const[u,v]of[[-1.3,-1.3],[1.3,-1.3],[-1.3,1.3],[1.3,1.3]])S.push([x+u-.12,y,z+v-.12,x+u+.12,y+2,z+v+.12,2,b.i])}
 // the park: trees in stone boxes round a square with the statue in the middle
 const tr=[[13,-1.5],[35,-1.5],[13,19.5],[35,19.5],[-81,39.5],[-54,39.5],[-81,65.5],[-54,65.5]],t2=[[24,20.5],[13,9],[35,9],[-67,65.5],[55,-57],[66,-57.5]];add('tree1',tr.map(([x,z],i)=>[x,.35,z,i*1.7,1,[.62,.52,.9,1]]),{CUT:1,box:[-.25,0,-.25,.25,3.2,.25]});add('tree2',t2.map(([x,z],i)=>[x,.35,z,i*2.1,.9,[.78,.50,.7,1]]),{CUT:1,box:[-.22,0,-.22,.22,3.4,.22]});add('bush',[[16.4,.3,20.4,0,.7],[31.6,.3,20.4,1,.7],[19,.3,21,2,.6],[29,.3,21,3,.6]],{CUT:1,soft:1});
 const J=new Join(),M=G.mods.mods,pb=M.Prop_Planter_Single;for(const[x,z]of[...tr,...t2,[17.5,20.6],[30.5,20.6]]){J.add(G.mods,pb.n,x,0,z,0);S.push([x-1,0,z-1,x+1,.58,z+1,0])}
 // the skate spot: ledges, a stair set, a pad
 for(const[x0,z0,x1,z1,h]of[[-75,46,-69,47.2,.5],[-66,44,-64.8,52,.75],[-76,56,-70,62,.3],[-74.5,57.5,-71.5,60.5,.6],[-62,55,-56,56.2,.5],[-60,46,-55,51,.45],[-59,47,-55,51,.9],[-58,48,-55,51,1.35]]){J.box(x0,0,z0,x1,h,z1,3,0,(u,v)=>[u/3,v/3]);S.push([x0,0,z0,x1,h,z1,0])}
 const tiers=[[2.6,.45],[1.9,.9],[1.3,2.0]];let y=0;for(const[r,h]of tiers){J.box(24-r,y,9-r,24+r,y+h,9+r,3,0,(u,v)=>[u/3,v/3]);S.push([24-r,y,9-r,24+r,y+h,9+r,0]);y+=h}CITY.plinth=y;
 for(const b of CITY.B)for(const[u,v]of[[-.25,.1],[.28,-.2]]){const t=b.t,x=b.x+u*(b.f.x1-b.f.x0),z=b.z+v*(b.f.z1-b.f.z0);if(t.name==='bank'||t.name==='lot'||Math.abs(b.x)>99||Math.abs(b.z)>84)continue;N.add(G.mods,M.Prop_ACUnit.n,x,t.H+.06,z,b.i*1.3,{s:2.4,mod:t.hull,row:b.i,c:[x,t.H+.8,z]});S.push([x-1.1,t.H,z-.9,x+1.1,t.H+1.4,z+.9,1,b.i])}
 for(const z of[-3.6,1.6])for(const x of[-9.3]){J.add(G.mods,M.Prop_Bollard.n,x,0,z,0);S.push([x-.12,0,z-.12,x+.12,.9,z+.12,1])}
 J.add(G.mods,M.Prop_ManholeCover.n,-4.5,C.ROAD+.01,-8,0);J.add(G.mods,M.Prop_ManholeCover.n,4.6,C.ROAD+.01,9,0);J.add(G.mods,M.Prop_ManholeCover.n,45,C.ROAD+.01,4,0);
 scene.add(new THREE.Mesh(J.geo(),mat()));
 // signs hang on the wall behind them, and go when it goes
 for(const[k,bx,bz,u,y,w]of C.SIGNS){const bi=C.at(bx,bz),b=CITY.B[bi],t=b.t,h=w/4,d=t.D/2+.34,X=(x,yy,zz)=>{const lx=u+x,lz=zz;return[b.x+lx*b.c+lz*b.s,yy,b.z-lx*b.s+lz*b.c]};let m=0,bd=1e9;t.ps.forEach((p,i)=>{const e=Math.hypot(p.c[0]-u,p.c[1]-y-h/2,p.c[2]-t.D/2);if(e<bd){bd=e;m=i}});const o={mod:m,row:bi,c:X(0,y+h/2,d-.3)},n=[b.s,0,b.c],U0=(k%2)*.5,V0=Math.floor(k/2)*.125,sw=G.bits.sw['#1b1d22'];
  N.quad(X(-w/2,y,d),X(w/2,y,d),X(w/2,y+h,d),X(-w/2,y+h,d),n,[[U0+.002,V0+.123],[U0+.498,V0+.123],[U0+.498,V0+.002],[U0+.002,V0+.002]],11,9,o);
  const f=[sw,sw,sw,sw],e=.06,z0=d-.4,z1=d-.01;N.quad(X(-w/2-e,y+h+e,z1),X(w/2+e,y+h+e,z1),X(w/2+e,y+h+e,z0),X(-w/2-e,y+h+e,z0),[0,1,0],f,14,0,o);N.quad(X(-w/2-e,y-e,z0),X(w/2+e,y-e,z0),X(w/2+e,y-e,z1),X(-w/2-e,y-e,z1),[0,-1,0],f,14,0,o);N.quad(X(w/2+e,y-e,z1),X(w/2+e,y-e,z0),X(w/2+e,y+h+e,z0),X(w/2+e,y+h+e,z1),[b.c,0,-b.s],f,14,0,o);N.quad(X(-w/2-e,y-e,z0),X(-w/2-e,y-e,z1),X(-w/2-e,y+h+e,z1),X(-w/2-e,y+h+e,z0),[-b.c,0,b.s],f,14,0,o);N.quad(X(-w/2-e,y-e,z1),X(w/2+e,y-e,z1),X(w/2+e,y+h+e,z1),X(-w/2-e,y+h+e,z1),n,f,14,0,o)}
 CITY.signs=new THREE.Mesh(N.geo(),mat({BLD:1,ROWA:1},{uniforms:{tDie:{value:CITY.die}}}));scene.add(CITY.signs)}
/* ---------- sky, far towers ---------- */
export function sky(scene){const g=new THREE.SphereGeometry(900,32,18),m=new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,side:THREE.BackSide,depthWrite:false,uniforms:U,vertexShader:'precision highp float;in vec3 position;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;out vec3 d;void main(){d=position;vec4 p=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);gl_Position=p.xyww;}',
  fragmentShader:LITR+`in vec3 d;out vec4 o;void main(){vec3 n=normalize(d);vec3 c=skyc(n);vec3 q=floor(n*190.);float s=fract(sin(dot(q,vec3(12.9,78.2,37.7)))*43758.5);c+=uNight*step(.9975,s)*smoothstep(.12,.5,n.y)*(.35+.65*fract(s*977.))*vec3(.8,.85,1.);
  vec3 M=normalize(vec3(.62,.52,-.55));float m=dot(n,M);c+=uNight*(smoothstep(.99935,.9995,m)*vec3(1.1,1.06,.92)+pow(max(m,0.),220.)*.16*vec3(.8,.85,1.));float su=dot(n,SD);c+=uSun*(smoothstep(.9990,.9994,su)*6.+pow(max(su,0.),90.)*.35);
  c*=uDim;c=(c*(2.51*c+.05))/(c*(2.43*c+.62)+.10);o=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);}`});
 const s=new THREE.Mesh(g,m);s.frustumCulled=false;s.renderOrder=-5;scene.add(s);
 const r=C.rng(5),J=new Join();for(let i=0;i<86;i++){const a=i/86*Math.PI*2+r()*.05,R=165+r()*120,x=Math.cos(a)*R*1.15,z=Math.sin(a)*R,w=16+r()*18,h=22+r()*r()*95+(Math.abs(a-4.7)<.5?24:0);J.box(x-w/2,-1,z-w/2,x+w/2,h,z+w/2,0,0,(u,v)=>[u,v])}
 const fm=new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,uniforms:U,vertexShader:'precision highp float;in vec3 position,normal;in vec2 uv;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;out vec3 p,n;out vec2 u;void main(){p=position;n=normal;u=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
  fragmentShader:LITR+`in vec3 p,n;in vec2 u;out vec4 o;void main(){vec2 c=vec2(u.x/2.2,p.y/3.2),f=fract(c),i=floor(c);float h=h1(dot(i,vec2(1.7,9.2))+floor(p.x/9.)*3.1+floor(p.z/9.));float w=step(.22,f.x)*step(f.x,.78)*step(.25,f.y)*step(f.y,.8)*(1.-abs(n.y));vec3 b=vec3(.050,.050,.085)*uNight+uAmb*.30+uSun*.22*max(0.,dot(n,SD))+vec3(.30,.11,.05)*max(0.,dot(n,vec3(-.94,0.,.34)))*uW;b=mix(b,h<uWin*.55?mix(vec3(1.,.62,.28),vec3(.6,.75,1.),step(.29,h))*.75:b*.6,w);o=vec4(fin(b*uDim,p),1.);}`});
 scene.add(new THREE.Mesh(J.geo(),fm));return s}
