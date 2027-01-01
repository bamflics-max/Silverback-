// works out the street light and how much sky each metre of air can see
import * as C from '../site/city.js';import fs from 'fs';import zlib from 'zlib';
const X0=-66,Y0=-1,Z0=-51,NX=132,NY=40,NZ=102;
const box=C.BUILD.map(b=>{const f=C.foot(b);return[f.x0,0,f.z0,f.x1,f.h,f.z1]});
const inside=(x,y,z)=>box.some(b=>x>b[0]&&x<b[3]&&y<b[4]&&z>b[2]&&z<b[5]);
function hit(ox,oy,oz,dx,dy,dz,max){for(const b of box){let t0=1e-3,t1=max;const o=[ox,oy,oz],d=[dx,dy,dz];let ok=true;for(let k=0;k<3;k++){if(Math.abs(d[k])<1e-9){if(o[k]<b[k]||o[k]>b[k+3]){ok=false;break}continue}let a=(b[k]-o[k])/d[k],c=(b[k+3]-o[k])/d[k];if(a>c)[a,c]=[c,a];t0=Math.max(t0,a);t1=Math.min(t1,c);if(t0>t1){ok=false;break}}if(ok)return true}return false}
const dirs=[];for(let i=0;i<40;i++){const y=(i+.5)/40,r=Math.sqrt(1-y*y),a=i*2.399963;dirs.push([Math.cos(a)*r,y,Math.sin(a)*r])}
const lights=C.LAMPS.map(([x,z,q])=>{const a=[[1,0],[0,1],[-1,0],[0,-1]][q];return[x+a[0]*1.5,C.LAMP_H-.3,z+a[1]*1.5,1,.72,.42,15,2.6]}).concat(C.SPOTS.map(s=>[...s,1.3]));
// shop windows throw light on the pavement; the big screen on the top of the avenue
for(const b of C.BUILD){const t=C.TYPES[b[0]];t[4].forEach((k,i)=>{if(k!=='front')return;const w=i%2?t[2]:t[1],d=(i%2?t[1]:t[2])/2+.9,a=(b[3]+i)*Math.PI/2;for(let x=-w/2+3;x<w/2;x+=4.5){const wx=b[1]+x*Math.cos(a)+d*Math.sin(a),wz=b[2]-x*Math.sin(a)+d*Math.cos(a);lights.push([wx,1.7,wz,1,.76,.5,6,.55])}})}
lights.push([0,C.SCREEN.y,C.SCREEN.z+4,.5,.62,1,42,5]);
const D=new Float32Array(NX*NY*NZ*4),S=new Uint8Array(NX*NY*NZ);
for(let k=0;k<NZ;k++)for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const x=X0+i+.5,y=Y0+j+.5,z=Z0+k+.5,n=(k*NY+j)*NX+i;const yy=Math.max(y,.05);if(inside(x,yy,z)){S[n]=1;continue}
 let r=0,g=0,b=0;for(const L of lights){const dx=L[0]-x,dy=L[1]-yy,dz=L[2]-z,d=Math.hypot(dx,dy,dz);if(d>L[6])continue;if(d>.6&&hit(x,yy,z,dx/d,dy/d,dz/d,d-.2))continue;const f=(1-(d/L[6])**2)**2*L[7]/(1+d*d*.09);r+=L[3]*f;g+=L[4]*f;b+=L[5]*f}
 let v=0;for(const d of dirs)if(!hit(x,yy,z,d[0],d[1],d[2],200))v++;D[n*4]=r;D[n*4+1]=g;D[n*4+2]=b;D[n*4+3]=v/dirs.length}
for(let it=0;it<2;it++){const S2=S.slice();for(let k=0;k<NZ;k++)for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const n=(k*NY+j)*NX+i;if(!S[n])continue;let c=0,a=[0,0,0,0];for(const[u,v,w]of[[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,1,0]]){const p=i+u,q=j+v,s=k+w;if(p<0||q<0||s<0||p>=NX||q>=NY||s>=NZ)continue;const m=(s*NY+q)*NX+p;if(S[m])continue;c++;for(let e=0;e<4;e++)a[e]+=D[m*4+e]}if(c){for(let e=0;e<4;e++)D[n*4+e]=a[e]/c;S2[n]=0}}S.set(S2)}
const O=Buffer.alloc(NX*NY*NZ*4);let mx=0;for(let n=0;n<D.length;n++){mx=Math.max(mx,n%4<3?D[n]:0);O[n]=Math.round(255*Math.min(1,n%4<3?Math.sqrt(D[n]/4):D[n]))}
// planes kept apart pack smaller
const Q=Buffer.alloc(O.length),nn=O.length/4;for(let n=0;n<nn;n++)for(let e=0;e<4;e++)Q[e*nn+n]=O[n*4+e];
const gz=zlib.gzipSync(Q,{level:9});fs.writeFileSync('site/data/light.bin',gz);console.log('max',mx.toFixed(2),'lights',lights.length,(gz.length/1024|0)+'KB');
