// everything you can win off somebody: what it is, what it's worth, and what it's made of
import * as THREE from './lib/three.module.min.js';import {V,part,recolor,jewel,join2} from './gfx.js';
const GOLD='#f2ae3a',ROSE='#ff9f86',PLAT='#dfe6ee',DK='#17181c',ST='#b9bec8';
export const ICE={
 i_chain:{n:'Gold Rope',v:8e3,c:[null]},i_goldwatch:{n:'Green Face',v:12e3,w:()=>part('i_goldwatch')},i_icewatch:{n:'Ice Watch',v:15e3,w:()=>part('i_icewatch')},
 duck:{n:'Diamond Duck',v:60e3,c:['#ffd24a',1],p:['duck','#ffe14a',4,0]},chrono:{n:'Gold Chronograph',v:75e3,w:()=>jewel('chrono',[GOLD,DK,ST,'#1d2026'],6)},blue:{n:'Blue Ice',v:90e3,w:()=>recolor('i_icewatch','#3f8cff',5)},
 car:{n:'Ruby Coupe',v:3e5,c:[ROSE,1],p:['car','#ff2f4d',4,1]},deep:{n:'Platinum Diver',v:35e4,w:()=>jewel('chrono',[PLAT,'#0f2f6b','#eef3f8','#123a86'],6)},green:{n:'Emerald Ice',v:4e5,w:()=>recolor('i_icewatch','#1fd67a',5)},
 skull:{n:'Frozen Skull',v:12e5,c:['#eef4ff',2],p:['skull','#f4f8ff',4,0]},frost:{n:'All-Diamond Gold',v:135e4,w:()=>recolor('i_goldwatch','#ffe9a8',5)},black:{n:'Black Ice',v:15e5,w:()=>recolor('i_icewatch','#4a4d5c',5)},
 monkey:{n:'The Monkey',v:6e6,c:['#fff3cf',2],p:['monkey','#ffffff',4,0]},red:{n:'Red Gold Chronograph',v:7e6,w:()=>jewel('chrono',['#ff7a5c','#7a0a16','#ffd9a0','#a10f22'],6)},rainbow:{n:'Rainbow Ice',v:8e6,w:rainbow}};
// who bets what, at each table: pearl, duke, benny
export const BETS=[['i_chain','i_goldwatch','i_icewatch'],['duck','chrono','blue'],['car','deep','green'],['skull','frost','black'],['monkey','red','rainbow']];
export const isChain=id=>!!(ICE[id]&&ICE[id].c);
function rainbow(){const g=recolor('i_icewatch','#ffffff',5),p=g.attributes.position.array,c=g.attributes.color.array,k=new THREE.Color();for(let i=0;i<p.length/3;i++){k.setHSL(((Math.atan2(p[i*3+1],p[i*3+2])/6.283+1)*1.5+p[i*3]*.35)%1,.95,.56);c[i*4]=k.r*255;c[i*4+1]=k.g*255;c[i*4+2]=k.b*255}return g}
// a rope with something hanging off it. lying flat; wear.js hangs it on somebody
function chain(id){const{c,p}=ICE[id];let g=c[0]?recolor('i_chain',c[0],c[1]):part('i_chain');if(!p)return g;const P=g.attributes.position.array,X=g.index.array,keep=[];for(let i=0;i<X.length;i+=3)if(P[X[i]*3+1]>-.245&&P[X[i+1]*3+1]>-.245&&P[X[i+2]*3+1]>-.245)keep.push(X[i],X[i+1],X[i+2]);
 // drop the old medallion, points and all
 const map=new Map(),A=g.attributes,ix=new Uint32Array(keep.map(j=>{if(!map.has(j))map.set(j,map.size);return map.get(j)})),pick=(a,n)=>{const r=new a.array.constructor(map.size*n);for(const[o,t]of map)for(let q=0;q<n;q++)r[t*n+q]=a.array[o*n+q];return r},h=new THREE.BufferGeometry();h.setAttribute('position',new THREE.BufferAttribute(pick(A.position,3),3));h.setAttribute('normal',new THREE.BufferAttribute(pick(A.normal,4),4,true));h.setAttribute('uv',new THREE.BufferAttribute(pick(A.uv,2),2));h.setAttribute('color',new THREE.BufferAttribute(pick(A.color,4),4,true));h.setAttribute('info',new THREE.BufferAttribute(pick(A.info,4),4,false));h.setIndex(new THREE.BufferAttribute(ix,1));
 const[name,col,k,side]=p,d=jewel(name,[col],k),q=d.attributes.position.array,m=d.attributes.normal.array;let lo=[9,9,9],hi=[-9,-9,-9];if(side)for(let i=0;i<q.length/3;i++){const x=q[i*3];q[i*3]=q[i*3+2];q[i*3+2]=-x;const u=m[i*4];m[i*4]=m[i*4+2];m[i*4+2]=-u}for(let i=0;i<q.length;i++){lo[i%3]=Math.min(lo[i%3],q[i]);hi[i%3]=Math.max(hi[i%3],q[i])}
 const s=.31/Math.max(hi[0]-lo[0],hi[1]-lo[1]),z=s*.70;for(let i=0;i<q.length/3;i++){q[i*3]*=s;q[i*3+1]=-.196+(q[i*3+1]-hi[1])*s;q[i*3+2]=.045+(q[i*3+2]-lo[2])*z}const r=join2(h,d);r.userData.rig=map.size;return r}
const made={};export const geo=id=>made[id]||(made[id]=isChain(id)?chain(id):ICE[id].w());
