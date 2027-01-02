// one private room at the edge of the tower, with Miami in the window
import * as THREE from './lib/three.module.min.js';import {V,U,Join,mat,L,S as ST,WHITE,rgb} from './gfx.js';
export const TBL=.74,RT=.60; // how high the felt is, how big the table is
const W0=3.7,ZW=-3.5,ZB=2.9,H=3.15;
// spin an outline round the middle
function lathe(J,P,C,o={}){const n=o.n||48,l=o.l??L.WORDS;C=rgb(C);const N=P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],q=Math.hypot(dx,dy)||1;return[-dy/q,dx/q].map(v=>v*(o.f||1))}),b=J.n;for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,c=Math.cos(a),s=Math.sin(a);for(let j=0;j<P.length;j++)J.v((o.x||0)+c*P[j][0],(o.y||0)+P[j][1],(o.z||0)+s*P[j][0],c*N[j][0],N[j][1],s*N[j][0],l===L.WORDS?.03:i/n*(o.ru||6),l===L.WORDS?.03:j/P.length,C,l,o.st||0,o.k||0,0)}const m=P.length;for(let i=0;i<n;i++)for(let j=0;j<m-1;j++){const a=b+i*m+j,d=a+m;if((o.f||1)>0)J.x.push(a,d,d+1,a,d+1,a+1);else J.x.push(a,d+1,d,a,a+1,d+1)}}
const BR='#c69a4a';
export function pendant(I,c='#0f4a37',y0=0,H=3.15){
 // the lamp over the table
 lathe(I,[[.06,2.06],[.16,2.04],[.27,1.98],[.335,1.90],[.345,1.865]],'#0f4a37',{st:ST.GLOSS,n:44});lathe(I,[[.05,2.03],[.15,2.01],[.26,1.95],[.325,1.885],[.338,1.865]],'#ffe7c0',{st:ST.GLOW,k:5,f:-1,n:44});lathe(I,[[.338,1.862],[.352,1.868],[.350,1.882],[.338,1.884]],BR,{st:ST.GLOSS,f:-1,n:44});I.cyl(0,2.06,0,.022,H-2.06,BR,{n:10,st:ST.GLOSS,open:1});I.cyl(0,1.93,0,.055,.06,'#fff3da',{n:14,st:ST.GLOW,k:5});
}
export function deck(I,x,y,z){I.box(x-.042,y,z-.0525,x+.042,y+.017,z+.0525,'#e9e2d0',L.WORDS);const u=.4,v=.5,W=.2,Hh=.25;I.quad([x-.042,y+.0174,z+.0525],[x+.042,y+.0174,z+.0525],[x+.042,y+.0174,z-.0525],[x-.042,y+.0174,z-.0525],[0,1,0],[[u+.004,v+Hh-.004],[u+W-.004,v+Hh-.004],[u+W-.004,v+.004],[u+.004,v+.004]],'#ffffff',32)}
export function table(I,o){
 // the table: felt you can read, a padded rail, a heavy foot
 {const n=56,b=I.n,C=[255,255,255];I.v(0,TBL,0,0,1,0,.5,.5,C,o.felt,0);for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,x=Math.cos(a)*(RT+.01),z=Math.sin(a)*(RT+.01);I.v(x,TBL,z,0,1,0,x/1.24+.5,z/1.24+.5,C,o.felt,0)}for(let i=0;i<n;i++)I.x.push(b,b+i+2,b+i+1);
  lathe(I,[[.598,TBL-.004],[.606,TBL+.018],[.624,TBL+.034],[.655,TBL+.041],[.690,TBL+.034],[.712,TBL+.012],[.716,TBL-.016],[.704,TBL-.040]],o.rail,{st:ST.GLOSS,n:64});lathe(I,[[.704,TBL-.040],[.708,TBL-.052],[.690,TBL-.058]],BR,{st:ST.GLOSS,n:64});lathe(I,[[.690,TBL-.058],[.680,TBL-.13],[.60,TBL-.145],[.20,TBL-.15],[.13,TBL-.20],[.105,.34],[.14,.20],[.34,.08],[.36,.03],[.36,0]],o.wood,{l:o.wl??L.WOOD,n:40,ru:3})}
 // the deck. in a real room it's its own piece, because it moves over when there are five of you
 if(o.deck)deck(I,.335,TBL,.345);
 // a glass of something for the two who drink
 for(const[x,z]of[[-.47,-.30],[.15,-.50]]){lathe(I,[[.026,TBL+.003],[.030,TBL+.004],[.033,TBL+.075],[.030,TBL+.075],[.027,TBL+.01]],'#d9d2c4',{st:ST.GLOSS,n:18,f:-1,x,z});I.cyl(x*0+x,TBL+.006,z,.0285,.034,'#c0742a',{n:16,st:ST.GLOSS})}
}
function aurora(G0){const I=new Join(4096),A=new Join(1024);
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
 pendant(I);
 table(I,{felt:29,rail:'#2b1610',wood:'#4a3626'});
 const m=new THREE.Mesh(I.geo(),mat({INT:1}));m.layers.set(1);G0.add(m);
 // what the building looks like from in here looking down: a ledge
 A.box(-W0-.3,-.5,ZW-.35,W0+.3,-.02,ZB+.3,'#15171c');A.box(-W0-.3,H+.05,ZW-.35,W0+.3,H+.5,ZB+.3,'#15171c');const e=new THREE.Mesh(A.geo(),mat({}));G0.add(e)}


const done=(G0,I,A)=>{const m=new THREE.Mesh(I.geo(),mat({INT:1}));m.layers.set(1);G0.add(m);if(A){const e=new THREE.Mesh(A.geo(),mat({}));G0.add(e);e.layers.enable(1)}};
const circle=(r,y,n=40,x=0,z=0)=>[...Array(n+1)].map((_,i)=>[x+Math.cos(i/n*6.2832)*r,y,z+Math.sin(i/n*6.2832)*r]);
// the penthouse: white marble, glass on three sides, and a pool that runs off the edge of the building
function penthouse(G0){const I=new Join(4096),A=new Join(2048),W=4.0,Z=-3.5,B=3.0,T=3.1,WT='#f0ebe2',M='#e4ddd1';
 I.flat(-W,Z,W,B,0,M,L.MARBLE,ST.GLOSS,0,0,2.4);I.cyl(0,0,0,1.75,.014,'#c9b79c',{n:56,l:L.STUCCO,ru:18});
 I.quad([-W,T,Z-.5],[W,T,Z-.5],[W,T,B],[-W,T,B],[0,-1,0],[WHITE,WHITE,WHITE,WHITE],WT);I.box(-W-.5,T,Z-.6,W+.5,T+.25,B,WT);I.tube(circle(1.5,T-.02,48),.022,'#ffd9a6',ST.GLOW,5);
 // thin white frames. the glass itself is so clean you can't see it
 for(let i=0;i<=3;i++){const x=-W+i*W*2/3;I.box(x-.02,0,Z-.02,x+.02,T,Z+.02,'#f7f4ee')}for(const s of[-1,1])for(const z of[-1.35,.8,B])I.box(s*W-.02,0,z-.02,s*W+.02,T,z+.02,'#f7f4ee');for(const s of[-1,1])I.box(s*W-.03,0,Z,s*W+.03,.05,B,'#f7f4ee');I.box(-W,0,Z-.03,W,.05,Z+.03,'#f7f4ee');
 // behind you: marble, and two gold lines
 I.wall(W,B,-W,B,0,T,'#d9cfbf',L.MARBLE,ST.GLOSS,0,0,2.2);for(const x of[-1.6,1.6])I.box(x-.02,0,B-.03,x+.02,T,B-.005,BR,L.WORDS,ST.GLOSS);
 I.model('sofa',-3.05,0,.55,Math.PI/2,{s:.66,tint:'#fff6ea'});for(const s of[-1,1])I.model('plant',s*3.55,0,-3.05,s,{s:1.25});
 // a gold ring of light on two wires
 I.tube(circle(.50,1.98,48),.017,'#ffdba0',ST.GLOW,5);I.tube(circle(.50,2.003,48),.019,BR,ST.GLOSS);for(const x of[-.5,.5])I.cyl(x,2,0,.004,T-2,BR,{n:5,st:ST.GLOSS,open:1});
 table(I,{felt:13,rail:'#f1e8da',wood:'#2a2422',wl:L.MARBLE});
 // the terrace, the pool, two places to lie down
 A.flat(-7.4,Z-4.2,7.4,Z,-.03,'#d8cdbd',L.PAVE,0,0,0,2.2);for(const s of[-1,1])A.flat(s>0?W:-7.4,Z,s>0?7.4:-W,B+.4,-.03,'#d8cdbd',L.PAVE,0,0,0,2.2);A.box(-7.5,-60,Z-4.3,7.5,-.04,B+.5,'#b9b1a6',L.STUCCO);
 A.box(-4.6,-.05,Z-4.3,4.6,.10,Z-1.0,'#efe8dc');const w=[[0,0],[2,0],[2,1],[0,1]];I.quad([-4.45,.085,Z-1.12],[4.45,.085,Z-1.12],[4.45,.085,Z-4.29],[-4.45,.085,Z-4.29],[0,1,0],w,'#1fb6c4',L.WORDS,ST.GLOSS);I.quad([-4.45,.088,Z-4.24],[4.45,.088,Z-4.24],[4.45,.088,Z-4.29],[-4.45,.088,Z-4.29],[0,1,0],w,'#8ff0f2',L.WORDS,ST.GLOW,5);
 for(const s of[-1,1]){A.model('lounger',s*5.9,-.02,Z-2.2,s>0?-.25:.25,{s:.66});A.box(s*7.34-.02,0,Z-4.2,s*7.34+.02,.95,B+.4,'#9fb8c0')}done(G0,I,A)}
// the yacht: the front deck, no walls, no roof, Miami coming up the water
function yacht(G0){const I=new Join(4096),A=new Join(2048),E=[[-3.0,3.2],[-3.0,-.9],[-2.35,-2.7],[-1.25,-4.0],[0,-4.9],[1.25,-4.0],[2.35,-2.7],[3.0,-.9],[3.0,3.2]];
 // the deck, in strips of teak
 const at=z=>{for(let i=0;i<4;i++)if(z<=E[i][1]&&z>=E[i+1][1]){const u=(z-E[i][1])/(E[i+1][1]-E[i][1]);return-(E[i][0]+(E[i+1][0]-E[i][0])*u)}return 3.0};for(let i=0;i<54;i++){const z0=-4.9+i*.15,z1=z0+.143,a=at(z0),b=at(z1);I.quad([-b,0,z1],[b,0,z1],[a,0,z0],[-a,0,z0],[0,1,0],[[0,i*.13],[b*.7,i*.13],[a*.7,i*.13+.03],[0,i*.13+.03]],i%5===2?'#b98a5a':'#c79a68',L.WOOD,0)}I.flat(-3.0,-4.9,3.0,3.2,-.012,'#2a1c12');
 // the hull, a gold line, a rail with a light under it
 for(let i=0;i<8;i++){const[a,b]=[E[i],E[i+1]];A.quad([b[0]*.82,-3.2,b[1]*.9],[a[0]*.82,-3.2,a[1]*.9],[a[0],.06,a[1]],[b[0],.06,b[1]],[(a[1]-b[1])/1,0,-(a[0]-b[0])].map((v,k,q)=>-v/Math.hypot(...q)),[WHITE,WHITE,WHITE,WHITE],'#f3f1ec');I.tube([[a[0],.07,a[1]],[b[0],.07,b[1]]],.045,'#f6f3ec');I.tube([[a[0]*.985,.02,a[1]*.985],[b[0]*.985,.02,b[1]*.985]],.014,'#7fd8ff',ST.GLOW,5);for(const y of[.50,.86])I.tube([[a[0],y,a[1]],[b[0],y,b[1]]],y>.6?.020:.010,y>.6?BR:'#d6dbe0',ST.GLOSS);I.cyl(a[0],.06,a[1],.013,.80,'#d6dbe0',{n:7,st:ST.GLOSS,open:1})}
 // behind you: the saloon, doors open, lights on
 {const Z=3.14,W=3.0,Hh=2.06,D=3.1,wd='#7a5636';I.flat(-W,Z,W,Z+D,.004,'#b98a5a',L.WOOD,0,0,0,1.6);I.wall(W,Z+D,-W,Z+D,0,Hh,wd,L.WOOD,0,0,0,1.5);I.wall(-W,Z+D,-W,Z,0,Hh,'#efe6d8',L.WORDS);I.wall(W,Z,W,Z+D,0,Hh,'#efe6d8',L.WORDS);I.quad([-W,Hh,Z],[W,Hh,Z],[W,Hh,Z+D],[-W,Hh,Z+D],[0,-1,0],[WHITE,WHITE,WHITE,WHITE],'#f3ebdf');
  for(const s of[-1,1])I.box(s*1.55-.012,Hh-.012,Z+.3,s*1.55+.012,Hh-.002,Z+D-.3,'#ffe0b0',L.WORDS,ST.GLOW,5);
  // a small lit bar at the far end
  I.box(-1.35,0,Z+D-.62,1.35,1.0,Z+D-.20,'#3a2a20',L.WOOD,0,0,0,1);I.box(-1.42,1.0,Z+D-.68,1.42,1.045,Z+D-.16,'#f1e8da',L.MARBLE,ST.GLOSS,0,0,1.4);I.box(-1.3,1.22,Z+D-.03,1.3,1.86,Z+D-.012,'#ffcf92',L.WORDS,ST.GLOW,5);const C=['#c8792a','#2c6a3f','#e9dcc0','#7a1f24','#d9a441','#3a5a7c'];for(let r=0;r<2;r++){I.box(-1.3,1.20+r*.33,Z+D-.16,1.3,1.222+r*.33,Z+D-.01,'#2a1c14',L.WORDS,ST.GLOSS);for(let i=0;i<13;i++){const k=(i*5+r*3)%6,h=.14+((i*7+r)%3)*.022;I.cyl(-1.2+i*.2,1.222+r*.33,Z+D-.09,.028,h,C[k],{n:8,st:ST.GLOSS});I.cyl(-1.2+i*.2,1.222+r*.33+h,Z+D-.09,.011,.05,C[(k+2)%6],{n:6})}}
  for(const s of[-1,1]){I.model('plant',s*2.55,0,Z+D-.55,s,{s:.85});I.box(s*3.0-.10,0,Z-.05,s*3.0+.10,Hh,Z+.07,'#f6f3ec');}
  I.box(-3.1,Hh,1.75,3.1,Hh+.16,Z+D+.2,'#f6f3ec');I.box(-3.12,Hh+.05,1.73,3.12,Hh+.075,1.76,BR,L.WORDS,ST.GLOSS);I.box(-2.9,Hh-.015,1.85,2.9,Hh-.002,1.89,'#ffd7a0',L.WORDS,ST.GLOW,5)}
 // one long gold arm holding the lamp
 {const P=[];for(let i=0;i<=22;i++){const u=i/22,a=u*Math.PI*.62;P.push([-1.75+Math.sin(a)*1.88,Math.sin(u*Math.PI/1.55)*2.32,1.15-u*1.15])}I.tube(P,.018,BR,ST.GLOSS);const q=P[22];I.cyl(-1.75,0,1.15,.19,.05,BR,{n:24,st:ST.GLOSS});lathe(I,[[.03,q[1]+.02],[.13,q[1]],[.25,q[1]-.09],[.30,q[1]-.19]],'#f4efe6',{st:ST.GLOSS,n:40,x:q[0],z:q[2]});lathe(I,[[.03,q[1]+.005],[.12,q[1]-.015],[.24,q[1]-.10],[.29,q[1]-.19]],'#ffe7c0',{st:ST.GLOW,k:5,f:-1,n:40,x:q[0],z:q[2]})}
 table(I,{felt:14,rail:'#e9dfcf',wood:'#8a5f3a'});done(G0,I,A)}
// the roof: a helipad on the tallest tower, nothing round the edge but lights
function roof(G0){const I=new Join(4096),A=new Join(2048),R=5.4,C='#6f747b';
 {const n=64,q=L.STUCCO;for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,p=(r,t,y=0)=>[Math.cos(t)*r,y,Math.sin(t)*r],uv=v=>[v[0]*.4,v[2]*.4];for(const[r0,r1,c]of[[0,3.55,C],[3.55,3.75,'#f2f2ee'],[3.75,4.95,C],[4.95,5.1,'#f5c542'],[5.1,R,C]]){const k=[p(r0,a),p(r0,b),p(r1,b),p(r1,a)];I.quad(k[3],k[2],k[1],k[0],[0,1,0],[uv(k[3]),uv(k[2]),uv(k[1]),uv(k[0])],c,q)}const s=[Math.cos((a+b)/2),0,Math.sin((a+b)/2)];A.quad(p(R,a,-1.1),p(R,b,-1.1),p(R,b),p(R,a),s,[WHITE,WHITE,WHITE,WHITE],'#4a4f57');A.quad(p(R*.62,a,-3.2),p(R*.62,b,-3.2),p(R,b,-1.1),p(R,a,-1.1),[s[0]*.7,-.7,s[2]*.7],[WHITE,WHITE,WHITE,WHITE],'#3c4047');if(i%4===0){I.cyl(s[0]*(R-.12),0,s[2]*(R-.12),.045,.07,'#22262b',{n:10});I.cyl(s[0]*(R-.12),.07,s[2]*(R-.12),.035,.035,i%8?'#35ff8a':'#ff3b3b',{n:10,st:ST.GLOW,k:5})}}}
 // a big H you're sitting on
 for(const s of[-1,1])I.flat(s*2.15-.28,-2.5,s*2.15+.28,2.5,.004,'#f2f2ee',L.STUCCO);I.flat(-1.87,-.28,1.87,.28,.0035,'#f2f2ee',L.STUCCO);
 // the tower under it, and the door you came out of
 A.box(-2.2,-14,-2.2,2.2,-3.2,2.2,'#39414c',L.WORDS);I.box(-.95,0,4.1,.95,2.3,5.0,'#3a3f47');I.box(-.5,0,4.06,.5,2.05,4.11,'#14171c',L.WORDS,ST.GLOSS);I.box(-.95,2.3,3.85,.95,2.38,5.05,'#22262b');I.box(-.6,2.275,3.95,.6,2.295,4.02,'#ffd7a0',L.WORDS,ST.GLOW,5);
 for(const s of[-1,1]){I.cyl(s*1.75,0,-.95,.14,.03,'#15171b',{n:18});I.cyl(s*1.75,.03,-.95,.014,1.95,'#15171b',{n:7,open:1})}I.tube([[-1.75,1.98,-.95],[-.9,1.80,-.5],[0,1.74,0],[.9,1.80,-.5],[1.75,1.98,-.95]],.006,'#15171b');for(let i=0;i<=8;i++){const u=i/8*2-1,y=1.74+.24*u*u-.04;I.cyl(u*1.75,y-.05,-.95*Math.abs(u),.024,.05,'#ffdf9e',{n:8,st:ST.GLOW,k:5})}
 table(I,{felt:15,rail:'#17181c',wood:'#26282d'});done(G0,I,A)}
// the vault: gold on both sides, and a door that took two men to open
function vault(G0){const I=new Join(8192),W=3.5,Z=-3.0,B=3.0,T=2.9,S='#8c929b',GD='#e8ab35',gold=(x,y,z,a,l=.30,w=.13,h=.075)=>{const c=Math.cos(a),s=Math.sin(a),p=(u,v,t)=>[x+u*c+v*s,y+t,z-u*s+v*c],q=.82,L0=[[-l/2,-w/2],[l/2,-w/2],[l/2,w/2],[-l/2,w/2]],b=L0.map(([u,v])=>p(u,v,0)),t=L0.map(([u,v])=>p(u*.92,v*q,h)),uv=[[.1,.1],[.3,.1],[.3,.2],[.1,.2]],nn=(u,v)=>[u*c+v*s,.3,-u*s+v*c];I.quad(t[3],t[2],t[1],t[0],[0,1,0],uv,GD,L.ITEM,ST.ICE,6);I.quad(b[3],b[2],t[2],t[3],nn(0,1),uv,GD,L.ITEM,ST.ICE,6);I.quad(b[1],b[0],t[0],t[1],nn(0,-1),uv,GD,L.ITEM,ST.ICE,6);I.quad(b[2],b[1],t[1],t[2],nn(1,0),uv,GD,L.ITEM,ST.ICE,6);I.quad(b[0],b[3],t[3],t[0],nn(-1,0),uv,GD,L.ITEM,ST.ICE,6)};
 I.flat(-W,Z,W,B,0,'#1d1c20',L.MARBLE,ST.GLOSS,0,0,2.2);I.cyl(0,0,0,1.7,.012,'#5a0f18',{n:56,l:L.STUCCO,ru:18});I.cyl(0,.001,0,1.75,.008,BR,{n:56,st:ST.GLOSS});I.quad([-W,T,Z],[W,T,Z],[W,T,B],[-W,T,B],[0,-1,0],[WHITE,WHITE,WHITE,WHITE],'#3a3d43');
 for(const x of[-2.3,2.3])I.box(x-.05,T-.03,Z+.3,x+.05,T-.01,B-.3,'#fff0d2',L.WORDS,ST.GLOW,5);
 // walls of little locked doors
 for(const s of[-1,1]){I.wall(s*W,s>0?Z:B,s*W,s>0?B:Z,0,T,'#5c6068',L.WORDS,0);for(let r=0;r<9;r++)for(let i=0;i<14;i++){const z=Z+.28+i*.405,y=.16+r*.30,x=s*(W-.035);I.box(Math.min(x,s*W),y,z,Math.max(x,s*W),y+.27,z+.37,(i*7+r*3)%5?S:'#a3a9b2',L.WORDS,ST.GLOSS);I.cyl(s*(W-.05),y+.12,z+.185,.018,.02,GD,{n:8,st:ST.GLOSS})}}
 I.wall(W,B,-W,B,0,T,'#5c6068',L.WORDS,0);I.wall(-W,Z,W,Z,0,T,'#62666e',L.WORDS,0);
 // the door
 {const q=Z+.02,disc=(r,d,c,st=ST.GLOSS,n=56)=>{const b=I.n,C=rgb(c);I.v(0,1.50,q+d,0,0,1,.03,.03,C,L.WORDS,st,0);for(let i=0;i<=n;i++){const a=i/n*6.2832;I.v(Math.cos(a)*r,1.50+Math.sin(a)*r,q+d,0,0,1,.03,.03,C,L.WORDS,st,0)}for(let i=0;i<n;i++)I.x.push(b,b+i+1,b+i+2);for(let i=0;i<n;i++){const a=i/n*6.2832,e=(i+1)/n*6.2832,p=(t,z)=>[Math.cos(t)*r,1.5+Math.sin(t)*r,z];I.quad(p(a,q+d-.10),p(a,q+d),p(e,q+d),p(e,q+d-.10),[Math.cos(a),Math.sin(a),0],[WHITE,WHITE,WHITE,WHITE],c,L.WORDS,st)}};disc(1.36,.08,'#4a4e55');disc(1.24,.20,'#aab0b9');disc(1.06,.26,'#7c828b');disc(.80,.31,'#b6bcc5');disc(.30,.36,BR);
  for(let i=0;i<18;i++){const a=i/18*6.2832;I.box(Math.cos(a)*1.15-.045,1.5+Math.sin(a)*1.15-.045,q+.19,Math.cos(a)*1.15+.045,1.5+Math.sin(a)*1.15+.045,q+.25,GD,L.WORDS,ST.GLOSS)}for(let i=0;i<5;i++){const a=i/5*6.2832+.3;I.tube([[0,1.5,q+.44],[Math.cos(a)*.56,1.5+Math.sin(a)*.56,q+.44]],.022,BR,ST.GLOSS)}const W1=[...Array(41)].map((_,i)=>[Math.cos(i/40*6.2832)*.56,1.5+Math.sin(i/40*6.2832)*.56,q+.44]);I.tube(W1,.030,BR,ST.GLOSS)}
 // gold, stacked the way they really stack it: crossed, layer on layer
 for(const[x0,z0,n]of[[-2.45,-2.1,8],[2.45,-2.1,10],[-2.75,-.9,5],[2.75,-.75,6]]){I.box(x0-.50,.0,z0-.36,x0+.50,.10,z0+.36,'#6b4b2c',L.WOOD,0,0,0,1);for(let y=0;y<n;y++)for(let i=0;i<(y%2?6:10);i++)y%2?gold(x0-.36+i*.145,.10+y*.077,z0+(i%2?.16:-.16)*0,Math.PI/2,.60,.125):gold(x0+(i%2?.165:-.165),.10+y*.077,z0-.27+(i>>1)*.135,0,.31,.125)}
 pendant(I,'#15171b',0,T);table(I,{felt:15,rail:'#1a1113',wood:'#2c2320'});done(G0,I)}
// five rooms in one place. only the one you're in is there
export function rooms(G0){const R=[aurora,penthouse,yacht,roof,vault].map(f=>{const g=new THREE.Group();f(g);G0.add(g);g.visible=false;return g});return lv=>R.forEach((g,i)=>g.visible=i===lv)}
export const WIN=V(0,1.3,-9);
