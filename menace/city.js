// The map: where everything stands. No drawing here, so the light can be worked out ahead of time from the same numbers.
export const ROAD=-.15,FH=3;
export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// palettes: brick, trim, accent, metal
const C=(h,g=1)=>[(h>>16&255)/255*g,(h>>8&255)/255*g,(h&255)/255*g];
export const PAL={
 rust:[C(0xffffff),C(0xffffff),C(0x3a4150),C(0x6d7280)],
 cocoa:[C(0xd9a78c),C(0xffffff),C(0x2f5a4c),C(0x8a8f96)],
 tan:[C(0xffe0b8,1.15),C(0xffffff,1.1),C(0x7a2a2a),C(0x77736c)],
 slate:[C(0x8f95a8),C(0xc9d2e6),C(0x263248),C(0x5d6678)],
 cream:[C(0xffe6c9),C(0xffffff,1.15),C(0x274f63),C(0x8d8a80)],
 wine:[C(0xd97f7a),C(0xffe9d2),C(0x1f2430),C(0x4c4f59)],
 sage:[C(0xc8c8a6),C(0xe9f0dc),C(0x36503a),C(0x6f7a70)]};
// one wall: pieces left to right. kind: front (shops and windows) or plain (alley side)
function row(out,W,y,pick,z=0){let x=-W/2;while(x<W/2-.01){const left=W/2-x,[n,w]=pick(left,x);out.push([n,x+w/2,y,z]);x+=w}}
const STY={
 metal:{g:['Metal_FirstFloor_Window','Metal_FirstFloor_Window','Metal_FirstFloor_Wall'],door:['DoorFrame_Metal_Single','Door_2'],w4:'Metal_Window',w2:'Metal_Window_Half',cor:'Cornice_Metal_Center',col:1,corner:'Metal_Column',plain:'Metal_Plain_3',pw:'Metal_Window_Half'},
 trim:{g:['Trim_FirstFloor_Window_001','Trim_FirstFloor_Window_001','Trim_FirstFloor_Wall'],door:['DoorFrame_Trim','Door_3'],w2:'Brick_Window_Trim',cor:'Cornice_Trim_Center',col:1,corner:'Brick_CornerColumn',plain:'Brick_Plain_3',pw:'Brick_Window_Square_Single'},
 brown:{g4:'Brick_Inset_Window_Curved',g:['Brick_BottomTrim','Brick_Window_Trim_Single','Brick_BottomTrim'],door:['DoorFrame_Wooden','Door_1'],w4:'Brick_RedWhite_DoubleWindow',w2:'Brick_Window_Square_Single',w4b:'Brick_Inset_Window',cor:'Cornice_Brick_Center',plain:'Brick_Plain_3',pw:'Brick_Window_Square_Single'},
 cream:{g:['Trim_FirstFloor_Window_001','Trim_FirstFloor_Window_001','Trim_FirstFloor_Wall'],door:['DoorFrame_Trim','Door_3'],w2:'Trim_Window',corner:'Trim_Column',roof:1,plain:'Trim_Plain_3',pw:'Trim_Window'},
 curved:{g:['Metal_FirstFloor_Window','Trim_FirstFloor_Window_001','Metal_FirstFloor_Wall'],door:['DoorFrame_Metal_Single','Door_2'],w4:'Brick_Window_CurvedDouble',w2:'Brick_Window_Trim_Single',cor:'Cornice_Trim_Center',corner:'Brick_CornerColumn',plain:'Brick_Plain_3',pw:'Brick_Window_Square_Single'},
 walk:{g:['Metal_FirstFloor_Window','Metal_FirstFloor_Wall','Metal_FirstFloor_Window'],door:['DoorFrame_Metal_Single','Door_2'],w2:'Brick_Window_Trim_Single',w2b:'Brick_Plain_3',cor:'Cornice_Brick_Center',plain:'Brick_Plain_3',pw:'Brick_Window_Square_Single'}};
function wall(out,S,W,F,kind,seed){const r=rng(seed);
 if(kind==='front'){const nd=Math.round(W/2),doors=new Set(W>=16?[1,nd-3]:[Math.floor(nd/2)]);let k=0;
  row(out,W,0,(left)=>{const i=k++;if(doors.has(i))return[S.door[0],2];if(S.g4&&left>=4-.01&&!doors.has(i+1)){k++;return[S.g4,4]}return[S.g[i%S.g.length],2]});
  for(const o of out.filter(o=>o[2]===0&&o[0]===S.door[0]).slice())out.push([S.door[1],o[1]+.5,0,-.12]);
  for(let f=1;f<F;f++){let c=0;row(out,W,f*FH,(left)=>{const i=c++;if(S.w4&&left>=4-.01)return[S.w4b&&f%3===0?S.w4b:S.w4,4];return[S.w2b&&i%3===1?S.w2b:S.w2,2]})}
  if(S.col){const st=S.w4?4:Math.max(4,W/Math.round(W/5));for(let x=-W/2+st;x<W/2-.6;x+=st)for(let f=1;f<F;f++)out.push([f===1?'Brick_HalfColumn_Bottom':f===F-1?'Brick_HalfColumn_Top':'Brick_HalfColumn_Center',x,f*FH,0])}}
 else if(kind==='plain')for(let f=0;f<F;f++){let c=0;row(out,W,f*FH,()=>{const i=c++;return[f>0&&i%3===1&&i<W/2-1?S.pw:S.plain,2]})}
 else for(let f=0;f<F;f++)row(out,W,f*FH,()=>[S.plain,2]);   // blank: shared walls
 const H=F*FH;if(S.roof){let c=0;row(out,W,H,()=>{const i=c++;return[kind==='front'&&i%2===1?'Roof_SlateCornice_Window_1':'Roof_SlateCornice_Center',2]})}else row(out,W,H,()=>[S.cor,2])}
// a building type: [style, width, depth, floors, [front,right,back,left] kinds]
export function pieces(t){const[sn,W,D,F,K]=t,S=STY[sn],out=[];K.forEach((k,i)=>{const w=i%2?D:W,o=[];wall(o,S,w,F,k,i*7+W+F);const dz=i%2?W/2:D/2,c=[1,0,-1,0][i],s=[0,1,0,-1][i];   // turned 0, 90, 180, 270
  for(const[n,x,y,z]of o){const zz=z+dz;out.push([n,x*c+zz*s,y,-x*s+zz*c,i])}});
 if(S.corner){const sx=[1,1,-1,-1],sz=[1,-1,-1,1];for(let i=0;i<4;i++)for(let f=0;f<F;f++)if(f===0&&sn!=='trim'||true){const n=S.corner+(f===0?'_Bottom':f===F-1?'_Top':'_Center');out.push([n,sx[i]*W/2,f*FH,sz[i]*D/2,i])}}
 if(S.roof){const sx=[-1,1,1,-1],sz=[1,1,-1,-1];for(let i=0;i<4;i++)out.push(['Roof_SlateCornice_Corner',sx[i]*(W/2)-0*i,F*FH,sz[i]*D/2,i])}
 return out}
const f='front',p='plain',b='blank';
export const TYPES={
 a1:['brown',14,20,5,[p,p,f,f]],a2:['metal',12,20,7,[p,f,f,p]],a3:['trim',16,22,6,[f,p,p,f]],a4:['curved',10,22,8,[f,f,p,p]],
 bank:['cream',30,18,5,[f,f,f,f]],
 n1:['walk',18,12,5,[f,p,b,p]],n2:['metal',18,12,8,[f,p,b,p]],n3:['trim',18,12,6,[f,p,b,p]],n4:['cream',18,12,11,[f,p,p,p]],n5:['brown',18,12,7,[f,p,b,p]],n6:['curved',18,12,9,[f,p,b,p]]};
// [type, x, z, quarter turns (0 faces +z), palette]
export const BUILD=[
 ['a1',-32,-14,0,'tan'],['a2',-15,-14,0,'wine'],['a3',-31,13,0,'rust'],['a4',-14,13,0,'slate'],['bank',24,-15,0,'cream'],
 ['n1',-54,-42,0,'cocoa'],['n6',-36,-42,0,'rust'],['n3',-18,-42,0,'sage'],['n4',0,-42,0,'cream'],['n2',18,-42,0,'wine'],['n5',36,-42,0,'tan'],['n1',54,-42,0,'slate'],
 ['n5',-54,42,2,'rust'],['n2',-36,42,2,'slate'],['n1',-18,42,2,'tan'],['n6',0,42,2,'cocoa'],['n3',18,42,2,'rust'],['n2',36,42,2,'rust'],['n5',54,42,2,'sage'],
 ['n2',-57,-27,1,'rust'],['n5',-57,-9,1,'slate'],['n3',-57,9,1,'tan'],['n1',-57,27,1,'wine'],
 ['n3',57,-27,3,'cocoa'],['n1',57,-9,3,'rust'],['n6',57,9,3,'tan'],['n5',57,27,3,'wine']];
export function foot(B){const t=TYPES[B[0]],w=B[3]%2?t[2]:t[1],d=B[3]%2?t[1]:t[2];return{x0:B[1]-w/2,x1:B[1]+w/2,z0:B[2]-d/2,z1:B[2]+d/2,h:t[3]*FH+(t[0]==='cream'?3.1:1)}}
// ground, in 3 m squares: 0 road, 1 pavement, 2 plaza
export const GX=34,GZ=24;   // squares; x from -51, z from -36
export function square(i,j){const x=-51+i*3+1.5,z=-36+j*3+1.5;if(i<0||j<0||i>=GX||j>=GZ)return 1;const ax=Math.abs(x),az=Math.abs(z);
 if(ax<6&&az<33)return 0;if(ax>42&&ax<48&&az<33)return 0;if(az>27&&az<33&&ax<48)return 0;return 1}
// street lights: [x, z, which way the arm points]
export const LAMPS=[];
for(const z of[-20,-7,7,20]){LAMPS.push([-6.5,z,0],[6.5,z+(z<0?3.5:-3.5),2])}
for(const z of[-20,-2,16]){LAMPS.push([-48.5,z,0],[-41.5,z+9,2],[48.5,z,2],[41.5,z+9,0])}
for(const x of[-34,-20,20,34]){LAMPS.push([x,-33.5,1],[x+7,33.5,3])}
for(const x of[-27,-14,14,27]){LAMPS.push([x,-26.5,3],[x,26.5,1])}
export const LAMP_H=5.2;
// small warm lights: shop doors, alley lamps  [x,y,z,r,g,b,reach]
export const SPOTS=[[-23,3.4,-4.6,1,.55,.25,9],[-21,3.2,1.2,.55,.75,1,8],[-30,3.2,-1,1,.5,.2,9],[-12,3.2,-1,1,.45,.3,9],[24,4,3,1,.8,.55,10],[16,3,18,1,.75,.5,8],[32,3,18,1,.75,.5,8]];
// the big screen on the tower at the top of the avenue
export const SCREEN={x:0,y:21.5,z:-35.45,w:15,h:8.5};
// where cars drive: closed loops, keeping right
const loop=(pts,r=4)=>{const o=[];for(let i=0;i<pts.length;i++){const a=pts[(i+pts.length-1)%pts.length],b=pts[i],c=pts[(i+1)%pts.length],u=Math.hypot(a[0]-b[0],a[1]-b[1]),v=Math.hypot(c[0]-b[0],c[1]-b[1]),p0=[b[0]+(a[0]-b[0])/u*r,b[1]+(a[1]-b[1])/u*r],p1=[b[0]+(c[0]-b[0])/v*r,b[1]+(c[1]-b[1])/v*r];for(let k=0;k<=6;k++){const t=k/6,s=1-t;o.push([s*s*p0[0]+2*s*t*b[0]+t*t*p1[0],s*s*p0[1]+2*s*t*b[1]+t*t*p1[1]])}}return o};
export const LANES=[loop([[-4.4,-28.4],[-4.4,28.4],[-43.5,28.4],[-43.5,-28.4]]),loop([[4.4,28.4],[4.4,-28.4],[43.5,-28.4],[43.5,28.4]]),loop([[-46.5,-31.5],[-46.5,31.5],[46.5,31.5],[46.5,-31.5]],6)];

// shop signs: [which, building, metres along its front, height, width]
export const SIGNS=[[0,4,0,3.5,7.6],[1,2,-2,3.1,4.6],[2,7,-3,3.1,4.4],[3,13,2.5,3.1,4.8],[4,0,1,3.1,4.2],[5,1,0,3.1,4.6],[6,3,0,3.1,4.2],[7,9,2,3.1,4.4],[8,18,0,3.1,5],[9,21,-2,3.1,4.6],[10,24,2,3.1,4.6],[11,20,2,3.1,4],[13,16,-4,3.1,3.6],[14,25,-2,3.1,5],[15,19,2,3.1,4.8],[12,11,0,17.2,9],[12,13,0,12.4,8]];
