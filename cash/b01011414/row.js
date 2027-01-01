// streets need walls: rows of little shops with flats on top, shoulder to shoulder, no gaps
import {S,L,WHITE,rgb} from './gfx.js';import * as W from './world.js';import {name,glow,solid,plain,win,plan} from './build.js';import {mural,ART} from './places.js';
const PI=Math.PI,H2=PI/2,G=4.1,FH=3.3;
const PAL=[['#f2b49a','#fff6ea','#1f8f8a'],['#f6dca0','#ffffff','#c9482f'],['#a9d8cf','#fffaf0','#e0603f'],['#f3eee2','#2b3a55','#d9483a'],['#e79aa8','#fff4ee','#3a4f8f'],['#cfd9ee','#ffffff','#2a6fc8'],['#2c313c','#e9dcc0','#ffb347'],['#f0c9d8','#ffffff','#7a3fb0'],['#d9e6b8','#ffffff','#3f8a4a'],['#f59a6a','#fff2dc','#24414f'],['#e9e4da','#c9bda9','#1c1f26'],['#8fc4d8','#ffffff','#f2703a']];
const NE=['#ff3d9a','#25e0ff','#ffd23d','#3dffa2','#ff8a2a','#b06bff'];
const SIGNS=[64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,59,60,62,44,36,38,29,40,56];
// the street side of a shop: glass, a door, a dark band with a neon name, and a striped awning
export function shopface(J,A,w,c,sign,sd,o={}){const z=o.z||0,k=Math.max(2,Math.round((w-1)/2.9)),e=(w-1)/k,dr=sd%k;plain(J,-w/2+.35,z+.02,w/2-.35,z+.02,.12,3.35,'#191b20');
 for(let i=0;i<k;i++){const x=-w/2+.5+i*e;if(i===dr){const m=x+e/2;win(J,x+.1,z+.04,m-.62,z+.04,.55,3.15,sd*7+i);win(J,m+.62,z+.04,x+e-.1,z+.04,.55,3.15,sd*7+i+3);J.box(m-.56,.12,z,m+.56,2.55,z+.07,c[2]);win(J,m-.38,z+.08,m+.38,z+.08,.7,2.3,sd+i*5);J.box(m+.30,1.15,z+.07,m+.36,1.5,z+.13,'#e9dcc0',L.WORDS,S.METAL);win(J,m-.5,z+.04,m+.5,z+.04,2.65,3.15,sd*7+i+6)}else win(J,x+.1,z+.04,x+e-.1,z+.04,.55,3.15,sd*7+i)}
 J.box(-w/2+.35,.10,z,w/2-.35,.5,z+.10,c[2]);J.box(-w/2+.2,3.35,z,w/2-.2,4.08,z+.20,'#15171c');const nw=Math.min(w*.74,5.4);name(A,sign,0,3.715,z+.23,nw);J.tube([[-w/2+.2,3.33,z+.22],[w/2-.2,3.33,z+.22]],.035,NE[sd%6]);
 if(o.awn!==false){const m=Math.max(4,Math.round(w/1.05)),s=(w-.8)/m,y0=3.28,y1=2.62,D=1.35;for(let i=0;i<m;i++){const x=-w/2+.4+i*s,C=i%2?c[1]:c[2];J.quad([x,y1,z+D],[x+s,y1,z+D],[x+s,y0,z+.12],[x,y0,z+.12],[0,.88,.47],[WHITE,WHITE,WHITE,WHITE],C);J.quad([x,y0,z+.12],[x+s,y0,z+.12],[x+s,y1,z+D],[x,y1,z+D],[0,-.88,-.47],[WHITE,WHITE,WHITE,WHITE],C);J.quad([x,y1-.24,z+D],[x+s,y1-.24,z+D],[x+s,y1,z+D],[x,y1,z+D],[0,0,1],[WHITE,WHITE,WHITE,WHITE],C)}}
 glow(J,0,z+1.7,7.5,'#ffdcb0',.5)}
// one building. x,z is the middle of its front, a the way it faces
export function house(B,x,z,a,o){const{n,f}=B,{w,d,F}=o,c=o.c||PAL[o.seed%12],sd=o.seed*13&255,k=o.k??o.seed%5,H=G+F*FH,P=plan(w,d,0),at=(dy=0)=>B.at(x,W.KERB+dy,z,a);at();
 n.ring(P,0,H,c[0],L.STUCCO,0,0,0,3);f.ring(P,0,G,'#3a3d42');f.ring(P,G,H,c[0],0,S.WALL,4,sd);for(const J of[n,f]){J.lid(P,H,'#b5b0a6');J.box(-w/2,H,-.35,w/2,H+.75,.05,c[0]);J.box(-w/2,H,-d,w/2,H+.55,-d+.3,c[0])}n.box(-w/2-.04,H+.75,-.42,w/2+.04,H+.90,.16,c[1]);solid(n,-w/2,0,-d,w/2,H+.7,0);
 shopface(n,B.a,w,c,o.sign,o.seed,{awn:k!==2&&k!==3});n.box(-w/2,G-.02,0,w/2,G+.16,.14,c[1]);
 const sideWin=(s,y,m)=>{for(let i=0;i<m;i++){const v=-(i+.5)*d/m,X=s*(w/2+.03);s>0?win(n,X,v+.7,X,v-.7,y,y+1.6,sd+i*3+60):win(n,X,v-.7,X,v+.7,y,y+1.6,sd+i*3+90)}};
 if(k===2){B.at(x,W.KERB+G+.2,z,a);mural(n,w-.5,F*FH-.35,.0,ART[(o.seed*5+1)%6],o.seed);at()}
 else for(let q=0;q<F;q++){const y=G+q*FH+.62;
  if(k===0){const m=Math.max(2,Math.round(w/3.3)),e=w/m;for(let i=0;i<m;i++)win(n,-w/2+i*e+.5,.03,-w/2+(i+1)*e-.5,.03,y-.22,y+2.05,sd+q*5+i*3);n.box(-w/2+.35,y-.46,0,w/2-.35,y-.28,1.2,c[1]);for(let i=0;i<=m*3;i++){const X=-w/2+.4+i*(w-.8)/(m*3);plain(n,X-.025,1.15,X+.025,1.15,y-.28,y+.62,c[2])}n.box(-w/2+.35,y+.62,1.10,w/2-.35,y+.70,1.20,c[2])}
  else if(k===1){const m=Math.max(2,Math.round(w/2.9)),e=w/m;for(let i=0;i<m;i++){const X=-w/2+(i+.5)*e;win(n,X-.62,.03,X+.62,.03,y,y+1.75,sd+q*5+i*3);for(const s of[-1,1])plain(n,X+s*.86-.21,.04,X+s*.86+.21,.04,y-.02,y+1.77,c[2]);n.box(X-.78,y-.14,0,X+.78,y-.02,.20,c[1])}}
  else if(k===3){const m=Math.max(2,Math.round(w/2.6)),e=(w-.7)/m;for(let i=0;i<m;i++)win(n,-w/2+.35+i*e+.04,.04,-w/2+.35+(i+1)*e-.04,.04,y-.1,y+1.95,sd+q*5+i);plain(n,-w/2+.25,.02,w/2-.25,.02,y-.22,y+2.07,'#17191e');n.box(-w/2,y+2.12,0,w/2,y+2.3,.5,c[1])}
  else{const m=Math.max(2,Math.round(w/3.1)),e=w/m;for(let i=0;i<m;i++){const X=-w/2+(i+.5)*e;n.box(X-.95,y-.10,0,X+.95,y+2.0,.06,c[1]);win(n,X-.78,.07,X-.03,.07,y+.05,y+1.85,sd+q*5+i*3);win(n,X+.03,.07,X+.78,.07,y+.05,y+1.85,sd+q*5+i*3+1)}for(let i=1;i<m;i++)n.box(-w/2+i*e-.13,G+.16,0,-w/2+i*e+.13,H-.1,.18,c[2])}}
 if(k===4){n.box(-w*.24,H+.9,-.4,w*.24,H+1.75,.05,c[0]);n.box(-w*.25,H+1.75,-.45,w*.25,H+1.9,.12,c[1]);f.box(-w*.24,H+.7,-.4,w*.24,H+1.8,.05,c[0])}
 if(k===3&&F>1||o.top){const nw=Math.min(w*.8,7.5);for(const s of[-1,1])n.cyl(s*nw*.36,H+.7,-.9,.05,1.3+nw*.2,'#3a3d42',{n:4,open:1});name(B.a,o.sign,0,H+1.5+nw/8,-.8,nw)}
 if(k===1||k===3)n.tube([[-w/2,H+.82,.2],[w/2,H+.82,.2]],.05,NE[(o.seed+2)%6]),f.tube([[-w/2,H+.82,.2],[w/2,H+.82,.2]],.12,NE[(o.seed+2)%6]);
 // sides you can actually see get finished like the front
 for(const[s,on]of[[-1,o.l],[1,o.r]]){if(!on)for(let q=Math.max(0,(o.nb||0));q<F;q++){if(d>8)sideWin(s,G+q*FH+.7,Math.max(1,Math.floor(d/5)))}else{const p=[x+Math.cos(a)*s*w/2-Math.sin(a)*d/2,z-Math.sin(a)*s*w/2-Math.cos(a)*d/2];B.at(p[0],W.KERB,p[1],a+s*H2);if(on===2){mural(n,d-.4,H-.4,.02,ART[(o.seed+s+6)%6],o.seed+1)}else shopface(n,B.a,d,c,SIGNS[(o.seed*3+7)%SIGNS.length],o.seed+4);at();if(on!==2)for(let q=0;q<F;q++)sideWin(s,G+q*FH+.62,Math.max(2,Math.round(d/3.4)))}}
 // and the back is never just a blank wall
 if(o.back){B.at(x-Math.sin(a)*d,W.KERB,z-Math.cos(a)*d,a+PI);mural(n,w-.3,H-.3,.02,ART[(o.seed+3)%6],o.seed+2);f.box(-w/2+.2,.1,0,w/2-.2,H-.2,.05,ART[(o.seed+3)%6][o.seed%3]);at()}
 return H}
// fill a line from one corner to the other. a: which way the fronts face
export function row(B,x0,z0,x1,z1,a,o={}){const len=Math.hypot(x1-x0,z1-z0);if(len<3)return;const r=W.rng((o.seed||1)*7919),dx=(x1-x0)/len,dz=(z1-z0)/len,sg=dx*Math.cos(a)-dz*Math.sin(a)>0?1:-1,n=Math.max(1,Math.round(len/(o.size||12.5))),ws=[...Array(n)].map(()=>.8+r()*.45),T=ws.reduce((p,q)=>p+q,0),[lo,hi]=o.F||[1,4];let u=0,pk=-1,pc=-1,pf=-1;
 for(let i=0;i<n;i++){const w=ws[i]/T*len,m=u+w/2;u+=w;let k=r()*5|0;if(k===pk)k=(k+1)%5;pk=k;let ci=r()*12|0;if(ci===pc)ci=(ci+5)%12;pc=ci;let F=lo+(r()*(hi-lo+1)|0);if(F===pf)F=F>lo?F-1:F+1;pf=F;const first=i===0?o.s||0:0,last=i===n-1?o.e||0:0;
  house(B,x0+dx*m,z0+dz*m,a,{w:w-.02,d:o.d||15,F,k,c:PAL[ci],seed:(r()*200|0)+1,sign:SIGNS[r()*SIGNS.length|0],l:sg>0?first:last,r:sg>0?last:first,back:o.back,top:o.top&&i%3===1})}}
