// one private room at the edge of the tower, with Miami in the window
import * as THREE from './lib/three.module.min.js';import {V,U,Join,mat,L,S as ST,WHITE,rgb} from './gfx.js';
export const TBL=.74,RT=.60; // how high the felt is, how big the table is
const W0=3.7,ZW=-3.5,ZB=2.9,H=3.15;
// spin an outline round the middle
function lathe(J,P,C,o={}){const n=o.n||48,l=o.l??L.WORDS;C=rgb(C);const N=P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],q=Math.hypot(dx,dy)||1;return[-dy/q,dx/q].map(v=>v*(o.f||1))}),b=J.n;for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,c=Math.cos(a),s=Math.sin(a);for(let j=0;j<P.length;j++)J.v((o.x||0)+c*P[j][0],(o.y||0)+P[j][1],(o.z||0)+s*P[j][0],c*N[j][0],N[j][1],s*N[j][0],l===L.WORDS?.03:i/n*(o.ru||6),l===L.WORDS?.03:j/P.length,C,l,o.st||0,o.k||0,0)}const m=P.length;for(let i=0;i<n;i++)for(let j=0;j<m-1;j++){const a=b+i*m+j,d=a+m;if((o.f||1)>0)J.x.push(a,d,d+1,a,d+1,a+1);else J.x.push(a,d+1,d,a,a+1,d+1)}}
export function room(G0){const I=new Join(4096),A=new Join(1024);
 // floor, rug, ceiling with a warm strip of light round it
 I.flat(-W0,ZW,W0,ZB,0,'#3a332d',L.MARBLE,ST.GLOSS,0,0,2.2);I.cyl(0,.0,0,2.05,.012,'#3b1018',{n:56,l:L.STUCCO,ru:20});I.cyl(0,.002,0,2.10,.008,'#8a6a34',{n:56});
 I.quad([-W0,H,ZW],[W0,H,ZW],[W0,H,ZB],[-W0,H,ZB],[0,-1,0],[WHITE,WHITE,WHITE,WHITE],'#2c211a');
 for(const[a,b,c,d]of[[-W0,ZW,W0,ZW+.5],[-W0,ZB-.5,W0,ZB],[-W0,ZW,-W0+.5,ZB],[W0-.5,ZW,W0,ZB]])I.box(a,H-.20,b,c,H-.12,d,'#40362c',L.WOOD,0,0,0,1.2);
 for(const P of[[[-W0+.52,H-.10,ZW+.52],[W0-.52,H-.10,ZW+.52],[W0-.52,H-.10,ZB-.52],[-W0+.52,H-.10,ZB-.52],[-W0+.52,H-.10,ZW+.52]]])I.tube(P,.018,'#ffb870',ST.GLOW,5);
 // walls: walnut with thin brass
 const WD='#5c5044',BR='#c69a4a',wall=(x0,z0,x1,z1,dx,dz)=>{const len=Math.hypot(x1-x0,z1-z0),n=Math.round(len/.92);for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,p=(u,o)=>[x0+(x1-x0)*u+dx*o,z0+(z1-z0)*u+dz*o],[ax,az]=p(a,0),[bx,bz]=p(b,0);I.wall(ax,az,bx,bz,0,H,WD,L.WOOD,0,0,0,1.35);const g=.05/len*1;for(const[u0,u1,y0,y1]of[[a+g,b-g,.34,.36],[a+g,b-g,2.50,2.52]]){const[q,w]=p(u0,.012),[e,r]=p(u1,.012);I.wall(q,w,e,r,y0,y1,BR,L.WORDS,ST.GLOSS)}const[q,w]=p(a+.004,.010),[e,r]=p(a+.004+.014/len,.010);I.wall(q,w,e,r,.34,2.52,BR,L.WORDS,ST.GLOSS)}const[q,w]=[x0+dx*.02,z0+dz*.02],[e,r]=[x1+dx*.02,z1+dz*.02];I.wall(q,w,e,r,0,.13,'#1c120c')};
 wall(-W0,ZB,-W0,ZW,1,0);wall(W0,ZW,W0,ZB,-1,0);wall(W0,ZB,-W0,ZB,0,-1);
 // the window: floor to ceiling, thin black frames
 for(let i=0;i<=5;i++){const x=-W0+i*W0*2/5;I.box(x-.03,0,ZW-.05,x+.03,H,ZW+.05,'#0c0d10')}for(const y of[0,H-.22])I.box(-W0,y,ZW-.05,W0,y+(y?.22:.08),ZW+.05,'#0c0d10');
 // the picture wall on the left, three of them lit from above
 const pic=(c,z,y,s)=>{const u0=(c%4)*.25+.002,v0=(c>>2)*.25+.002,e=.246,m=s/2,x=-W0+.05;I.box(-W0,y-m-.045,z-m-.045,x,y+m+.045,z+m+.045,BR,L.WORDS,ST.GLOSS);I.quad([x+.004,y-m,z+m],[x+.004,y-m,z-m],[x+.004,y+m,z-m],[x+.004,y+m,z+m],[1,0,0],[[u0,v0+e],[u0+e,v0+e],[u0+e,v0],[u0,v0]],'#ffffff',L.POST);I.box(-W0,y+m+.14,z-.20,-W0+.16,y+m+.165,z+.20,BR,L.WORDS,ST.GLOSS);I.box(-W0+.10,y+m+.130,z-.17,-W0+.15,y+m+.14,z+.17,'#ffe0b0',L.WORDS,ST.GLOW,5)};pic(15,-1.9,1.55,.92);pic(5,-.35,1.55,.92);pic(8,1.2,1.55,.92);
 // the bar on the right: a lit shelf of bottles
 {const x=W0-.34,z0=-2.3,z1=1.1;I.box(x,0,z0,W0,1.02,z1,'#332a22',L.WOOD,0,0,0,1);I.box(x-.05,1.02,z0-.05,W0,1.06,z1+.05,'#17171b',L.MARBLE,ST.GLOSS,0,0,1.4);I.box(W0-.03,1.2,z0+.1,W0-.01,2.36,z1-.1,'#ffca86',L.WORDS,ST.GLOW,5);const C=['#c8792a','#2c6a3f','#e9dcc0','#7a1f24','#d9a441','#3a5a7c','#b5532a','#f0e7d0'];for(let r=0;r<3;r++){const y=1.24+r*.40;I.box(W0-.20,y-.025,z0+.1,W0-.02,y,z1-.1,'#15161a',L.WORDS,ST.GLOSS);for(let i=0;i<16;i++){const z=z0+.24+i*.19,k=(i*7+r*5)%8,h=.17+((i*5+r*3)%4)*.022;I.cyl(W0-.11,y,z,.033,h,C[k],{n:9,st:ST.GLOSS});I.cyl(W0-.11,y+h,z,.013,.065,C[(k+3)%8],{n:6})}}}
 // the lamp over the table
 lathe(I,[[.06,2.06],[.16,2.04],[.27,1.98],[.335,1.90],[.345,1.865]],'#0f4a37',{st:ST.GLOSS,n:44});lathe(I,[[.05,2.03],[.15,2.01],[.26,1.95],[.325,1.885],[.338,1.865]],'#ffe7c0',{st:ST.GLOW,k:5,f:-1,n:44});lathe(I,[[.338,1.862],[.352,1.868],[.350,1.882],[.338,1.884]],BR,{st:ST.GLOSS,f:-1,n:44});I.cyl(0,2.06,0,.022,H-2.06,BR,{n:10,st:ST.GLOSS,open:1});I.cyl(0,1.93,0,.055,.06,'#fff3da',{n:14,st:ST.GLOW,k:5});
 // the table: felt you can read, a padded rail, a heavy foot
 {const n=56,b=I.n,C=[255,255,255];I.v(0,TBL,0,0,1,0,.5,.5,C,29,0);for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,x=Math.cos(a)*(RT+.01),z=Math.sin(a)*(RT+.01);I.v(x,TBL,z,0,1,0,x/1.24+.5,z/1.24+.5,C,29,0)}for(let i=0;i<n;i++)I.x.push(b,b+i+2,b+i+1);
  lathe(I,[[.598,TBL-.004],[.606,TBL+.018],[.624,TBL+.034],[.655,TBL+.041],[.690,TBL+.034],[.712,TBL+.012],[.716,TBL-.016],[.704,TBL-.040]],'#2b1610',{st:ST.GLOSS,n:64});lathe(I,[[.704,TBL-.040],[.708,TBL-.052],[.690,TBL-.058]],BR,{st:ST.GLOSS,n:64});lathe(I,[[.690,TBL-.058],[.680,TBL-.13],[.60,TBL-.145],[.20,TBL-.15],[.13,TBL-.20],[.105,.34],[.14,.20],[.34,.08],[.36,.03],[.36,0]],'#4a3626',{l:L.WOOD,n:40,ru:3})}
 // the deck
 I.box(.335-.042,TBL,.345-.0525,.335+.042,TBL+.017,.345+.0525,'#e9e2d0',L.WORDS);{const u=.4,v=.5,W=.2,Hh=.25;I.quad([.335-.042,TBL+.0174,.345+.0525],[.335+.042,TBL+.0174,.345+.0525],[.335+.042,TBL+.0174,.345-.0525],[.335-.042,TBL+.0174,.345-.0525],[0,1,0],[[u+.004,v+Hh-.004],[u+W-.004,v+Hh-.004],[u+W-.004,v+.004],[u+.004,v+.004]],'#ffffff',32)}
 // a glass of something for the two who drink
 for(const[x,z]of[[-.47,-.30],[.15,-.50]]){lathe(I,[[.026,TBL+.003],[.030,TBL+.004],[.033,TBL+.075],[.030,TBL+.075],[.027,TBL+.01]],'#d9d2c4',{st:ST.GLOSS,n:18,f:-1,x,z});I.cyl(x*0+x,TBL+.006,z,.0285,.034,'#c0742a',{n:16,st:ST.GLOSS})}
 const m=new THREE.Mesh(I.geo(),mat({INT:1}));m.layers.set(1);G0.add(m);
 // what the building looks like from in here looking down: a ledge
 A.box(-W0-.3,-.5,ZW-.35,W0+.3,-.02,ZB+.3,'#15171c');A.box(-W0-.3,H+.05,ZW-.35,W0+.3,H+.5,ZB+.3,'#15171c');const e=new THREE.Mesh(A.geo(),mat({}));G0.add(e)}
export const WIN=V(0,1.3,-9);
