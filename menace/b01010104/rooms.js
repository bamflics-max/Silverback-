// what's behind the walls: break one and there's somebody's actual apartment
import * as THREE from './lib/three.module.min.js';import {V,G,U,CITY,Join,mat} from './gfx.js';
const N=44,F=4,FN=14,o=new THREE.Object3D();let shell,sets=[],ri=0;const fi=[0,0,0,0],RO=[];
const WALL=[[.95,.78,.52],[.55,.72,.78],[.82,.52,.46],[.62,.75,.55],[.86,.80,.74],[.60,.55,.78],[.92,.70,.72]].map(c=>c.map(v=>Math.pow(v,2.2)*.95));
function inst(geo,n){const g=new THREE.InstancedBufferGeometry();for(const k in geo.attributes)g.setAttribute(k,geo.attributes[k]);g.setIndex(geo.index);g.instanceCount=n;const im=new THREE.InstancedBufferAttribute(new Float32Array(n*16),16),ia=new THREE.InstancedBufferAttribute(new Float32Array(n*4).fill(1),4);im.setUsage(THREE.DynamicDrawUsage);g.setAttribute('instanceMatrix',im);g.setAttribute('iA',ia);const m=new THREE.Mesh(g,mat({INST:1,INT:1}));m.frustumCulled=false;m.userData={im,ia};return m}
export function build(scene){const J=new Join();   // 1 wide, 1 high, 1 deep, open at the front
 J.quad([-.5,0,0],[.5,0,0],[.5,0,-1],[-.5,0,-1],[0,1,0],[[0,2],[2,2],[2,0],[0,0]],3,10);J.quad([-.5,1,-1],[.5,1,-1],[.5,1,0],[-.5,1,0],[0,-1,0],[[0,1],[1,1],[1,0],[0,0]],3,11);
 const w=G.bits.sw['#ffffff'],u=[w,w,w,w],wall=(A,B,n)=>{const q=(y0,y1,l)=>J.quad([A[0],y0,A[1]],[B[0],y0,B[1]],[B[0],y1,B[1]],[A[0],y1,A[1]],n,u,14,l);q(0,.045,12);q(.045,.34,13);q(.34,1,0)};
 wall([-.5,-1],[.5,-1],[0,0,1]);wall([-.5,0],[-.5,-1],[1,0,0]);wall([.5,-1],[.5,0],[-1,0,0]);
 shell=inst(J.geo(),N);scene.add(shell);for(let k=0;k<F;k++){const Q=new Join();Q.add(G.bits,G.bits.mods['room'+k].n,0,0,0,0);const m=inst(Q.geo(),FN);scene.add(m);sets.push(m)}for(let i=0;i<N;i++)RO.push(null)}
export const ROOMS=RO;export const onOpen={f:null};
export function open(b,bi,quiet){const t=b.t,y=t.bays[bi],id=t.hi+bi;if(b.gone[id])return null;b.gone[id]=1;CITY.die.image.data[b.i*CITY.W+id]=.001;CITY.die.needsUpdate=true;
 const dep=Math.min(4.1,((y.q%2?t.W:t.D)/2-.62)*2-.5),w=y.u1-y.u0,um=(y.u0+y.u1)/2,y0=y.f*3+.04,yaw=Math.atan2(b.s,b.c)+Math.atan2(y.s,y.c);
 const lx=um*y.c+y.d*y.s,lz=-um*y.s+y.d*y.c,x=b.x+lx*b.c+lz*b.s,z=b.z-lx*b.s+lz*b.c,kind=(b.i*7+bi*5+((bi/3)|0))%F,wc=WALL[(b.i*3+bi)%WALL.length];
 const R=(u,d)=>[u*y.c+d*y.s,-u*y.s+d*y.c],bx=(u0,u1,Y0,Y1,d0,d1)=>{const p=R(u0,d0),q=R(u1,d1);return[Math.min(p[0],q[0]),Y0,Math.min(p[1],q[1]),Math.max(p[0],q[0]),Y1,Math.max(p[1],q[1])]},D=y.d,B=D-dep,T=.5,me=bx(y.u0+.2,y.u1-.2,y0,y0+2.9,B+.2,D-.2);
 for(const q of b.rooms)if(q.me[0]<me[3]&&me[0]<q.me[3]&&q.me[2]<me[5]&&me[2]<q.me[5]&&Math.abs(q.me[1]-me[1])<1)return null;   // a corner room that's already open: this just gives it a second view
 const old=RO[ri];if(old)close(old);
 o.position.set(x,y0,z);o.rotation.set(0,yaw,0);o.scale.set(w,2.94,dep);o.updateMatrix();o.matrix.toArray(shell.userData.im.array,ri*16);shell.userData.ia.array.set([...wc,1],ri*4);shell.userData.im.needsUpdate=shell.userData.ia.needsUpdate=true;
 const s=sets[kind],k=fi[kind];fi[kind]=(k+1)%FN;o.scale.set(Math.min(1,w/4.1),1,dep/4.3);o.updateMatrix();o.matrix.toArray(s.userData.im.array,k*16);s.userData.im.needsUpdate=true;
 const r={me,b,bi,id,i:ri,kind,set:s,k,a:bx(y.u0,y.u1,y0-.1,y0+3,B-.1,D+1.4),w:[bx(y.u0-T,y.u1+T,y0-T,y0,B-T,D),bx(y.u0-T,y.u1+T,y0+2.94,y0+3.3,B-T,D),bx(y.u0-T,y.u1+T,y0-T,y0+3.3,B-T,B),bx(y.u0-T,y.u0,y0-T,y0+3.3,B-T,D),bx(y.u1,y.u1+T,y0-T,y0+3.3,B-T,D)],p:V(x-Math.sin(yaw)*dep*.45,y0,z-Math.cos(yaw)*dep*.45),yaw};
 RO[ri]=r;b.rooms.push(r);ri=(ri+1)%N;if(!quiet&&onOpen.f)onOpen.f(r);return r}
export function close(r){if(r.hall){r.b.rooms=r.b.rooms.filter(q=>q!==r);return}const b=r.b;RO[r.i]=null;b.rooms=b.rooms.filter(q=>q!==r);b.gone[r.id]=0;CITY.die.image.data[b.i*CITY.W+r.id]=0;CITY.die.needsUpdate=true;zero(shell,r.i);if(r.set)zero(r.set,r.k)}
function zero(m,i){m.userData.im.array.fill(0,i*16,i*16+16);m.userData.im.needsUpdate=true}
export function behind(b,i){const t=b.t,p=t.ps[i],c=p.c,f=Math.max(0,Math.min(t.F-1,Math.floor(c[1]/3)));let bd=1e9,bi=-1;t.bays.forEach((y,k)=>{if(y.q!==p.q||y.f!==f)return;const d=Math.hypot(y.m[0]-c[0],y.m[2]-c[2]);if(d<bd){bd=d;bi=k}});return bi}
export function clear(){for(const r of RO)if(r)close(r)}
