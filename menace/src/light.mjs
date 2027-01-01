// works out the lamp light, how much sky, and whether the sun reaches, for every metre of air
import * as C from '../site/city.js';import fs from 'fs';import zlib from 'zlib';
const {x:X0,y:Y0,z:Z0,nx:NX,ny:NY,nz:NZ,sy}=C.VOL,all=C.BUILD.map(b=>{const f=C.foot(b);return[f.x0,0,f.z0,f.x1,f.h,f.z1]});let box=all;
const inside=(x,y,z)=>box.some(b=>x>b[0]&&x<b[3]&&y<b[4]&&z>b[2]&&z<b[5]);
function hit(ox,oy,oz,dx,dy,dz,max){const ix=1/(dx||1e-9),iy=1/(dy||1e-9),iz=1/(dz||1e-9);for(const b of box){let a=(b[0]-ox)*ix,c=(b[3]-ox)*ix,t0=Math.min(a,c),t1=Math.max(a,c);a=-oy*iy;c=(b[4]-oy)*iy;t0=Math.max(t0,Math.min(a,c));t1=Math.min(t1,Math.max(a,c));a=(b[2]-oz)*iz;c=(b[5]-oz)*iz;t0=Math.max(t0,Math.min(a,c),1e-3);t1=Math.min(t1,Math.max(a,c),max);if(t0<=t1)return true}return false}
const ND=32,dirs=[];for(let i=0;i<ND;i++){const y=(i+.5)/ND,r=Math.sqrt(1-y*y),a=i*2.399963;dirs.push([Math.cos(a)*r,y,Math.sin(a)*r])}
const L0=C.LAMPS.map(([x,z,q])=>{const a=[[1,0],[0,1],[-1,0],[0,-1]][q];return[x+a[0]*1.5,C.LAMP_H-.3,z+a[1]*1.5,1,.72,.42,15,2.6]}).concat(C.SPOTS);
for(const b of C.BUILD){const t=C.TYPES[b[0]];t[4].forEach((k,i)=>{if(k!=='front')return;const w=i%2?t[2]:t[1],d=(i%2?t[1]:t[2])/2+.9,a=(b[3]+i)*Math.PI/2;for(let x=-w/2+3;x<w/2;x+=4.5)L0.push([b[1]+x*Math.cos(a)+d*Math.sin(a),1.7,b[2]-x*Math.sin(a)+d*Math.cos(a),1,.76,.5,6,.55])})}
L0.push([0,C.SCREEN.y,C.SCREEN.z+4,.5,.62,1,42,5]);
const D=new Float32Array(NX*NY*NZ*4),SU=new Float32Array(NX*NY*NZ),S=new Uint8Array(NX*NY*NZ);
for(let k=0;k<NZ;k++)for(let i=0;i<NX;i++){const x=X0+i+.5,z=Z0+k+.5,dist=b=>Math.hypot(Math.max(b[0]-x,0,x-b[3]),Math.max(b[2]-z,0,z-b[5]));box=all.map(b=>[dist(b),b]).filter(a=>a[0]<46).sort((a,b)=>a[0]-b[0]).map(a=>a[1]);const ls=L0.filter(l=>Math.abs(l[0]-x)<l[6]&&Math.abs(l[2]-z)<l[6]);
 for(let j=0;j<NY;j++){const y=Y0+(j+.5)*sy,n=(k*NY+j)*NX+i,yy=Math.max(y,.05);if(inside(x,yy,z)){S[n]=1;continue}
  let r=0,g=0,b=0;for(const L of ls){const dx=L[0]-x,dy=L[1]-yy,dz=L[2]-z,d=Math.hypot(dx,dy,dz);if(d>L[6])continue;if(d>.6&&hit(x,yy,z,dx/d,dy/d,dz/d,d-.2))continue;const f=(1-(d/L[6])**2)**2*L[7]/(1+d*d*.09);r+=L[3]*f;g+=L[4]*f;b+=L[5]*f}
  let v=0;for(const d of dirs)if(!hit(x,yy,z,d[0],d[1],d[2],120))v++;D[n*4]=r;D[n*4+1]=g;D[n*4+2]=b;D[n*4+3]=v/ND;let q=0;for(const[u,w]of[[0,0],[.35,.35],[-.35,.35],[.35,-.35],[-.35,-.35]])if(!hit(x+u,yy,z+w,...C.SUN,160))q++;SU[n]=q/5}}
for(let it=0;it<2;it++){const S2=S.slice();for(let k=0;k<NZ;k++)for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const n=(k*NY+j)*NX+i;if(!S[n])continue;let c=0,a=[0,0,0,0,0];for(const[u,v,w]of[[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,1,0]]){const p=i+u,q=j+v,s=k+w;if(p<0||q<0||s<0||p>=NX||q>=NY||s>=NZ)continue;const m=(s*NY+q)*NX+p;if(S[m])continue;c++;for(let e=0;e<4;e++)a[e]+=D[m*4+e];a[4]+=SU[m]}if(c){for(let e=0;e<4;e++)D[n*4+e]=a[e]/c;SU[n]=a[4]/c;S2[n]=0}}S.set(S2)}
const nn=NX*NY*NZ,Q=Buffer.alloc(nn*5);for(let n=0;n<nn;n++){for(let e=0;e<4;e++)Q[e*nn+n]=Math.round(255*Math.min(1,e<3?Math.sqrt(D[n*4+e]/4):D[n*4+e]));Q[4*nn+n]=Math.round(255*SU[n])}
const gz=zlib.gzipSync(Q,{level:9});fs.writeFileSync('site/data/light.bin',gz);console.log('lights',L0.length,'lamps',C.LAMPS.length,'buildings',C.BUILD.length,(gz.length/1024|0)+'KB');
