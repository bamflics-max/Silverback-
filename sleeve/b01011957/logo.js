// the mark: an ace sliding out of a sleeve. drawn from nothing, so it can go on a card, a wall or a web page
// (x,y) is the middle, s is how tall it is. bg is whatever's behind it, for the little gaps
export function spade(g){g.beginPath();g.moveTo(0,-50);g.bezierCurveTo(6,-36,36,-22,36,2);g.bezierCurveTo(36,17,20,24,6,14);g.quadraticCurveTo(7,27,15,34);g.lineTo(-15,34);g.quadraticCurveTo(-7,27,-6,14);g.bezierCurveTo(-20,24,-36,17,-36,2);g.bezierCurveTo(-36,-22,-6,-36,0,-50);g.closePath()}
export function mark(g,x,y,s,C={}){const{card='#fbf3df',ink='#15181d',cuff='#ffffff',link='#15181d',arm='#e0a83c',btn='#15181d',bg='#0b0a09',tilt=.30}=C,k=s/220;g.save();g.translate(x,y);g.scale(k,k);g.rotate(tilt);g.translate(0,4);
 const rr=(x0,y0,w,h,r)=>{g.beginPath();g.roundRect(x0,y0,w,h,r)},band=(a,y0,b,y1,q)=>{g.beginPath();g.moveTo(-a,y0);g.quadraticCurveTo(0,y0+q,a,y0);g.lineTo(b,y1);g.quadraticCurveTo(0,y1+q,-b,y1);g.closePath()};
 // the card
 g.save();g.translate(0,-38);g.fillStyle=card;rr(-43,-68,86,140,11);g.fill();g.save();g.translate(0,-15);g.scale(.86,.86);g.fillStyle=ink;spade(g);g.fill();g.restore();g.restore();
 // the shirt cuff, then the jacket
 g.fillStyle=bg;band(56,3,58,34,10);g.fill();g.fillStyle=cuff;band(52,8,53,32,10);g.fill();g.fillStyle=link;g.beginPath();g.arc(33,25.5,5.4,0,7);g.fill();
 g.fillStyle=bg;band(66,28,70,44,10);g.fill();g.fillStyle=arm;g.beginPath();g.moveTo(-62,34);g.quadraticCurveTo(0,44,62,34);g.lineTo(70,104);g.quadraticCurveTo(0,116,-70,104);g.closePath();g.fill();g.fillStyle=btn;for(let i=0;i<3;i++){g.beginPath();g.arc(48+i*1.5,54+i*14,4.2,0,7);g.fill()}g.restore()}
// the same thing in one colour, with the gaps cut right through. gives back a canvas
export function stamp(col,px){const c=document.createElement('canvas');c.width=c.height=px;const g=c.getContext('2d');const K='#000001';mark(g,px*.52,px*.48,px*.84,{card:col,cuff:col,arm:col,ink:K,link:K,btn:K,bg:K});const d=g.getImageData(0,0,px,px),p=d.data;const n=parseInt(col.slice(1),16),R=n>>16,G=n>>8&255,B=n&255;for(let i=0;i<p.length;i+=4){const a=p[i+3];if(!a)continue;const v=p[i]/Math.max(1,R);p[i+3]=a*Math.min(1,v);p[i]=R;p[i+1]=G;p[i+2]=B}g.putImageData(d,0,0);return c}
// the name, next to the mark. w is how wide the whole thing ends up
export const NAME=['Up Your','Sleeve'];
export function lockup(g,x,y,w,C={}){const f=w*.27,big=C.mark||w*.40;mark(g,x+big*.40,y,big,C);g.fillStyle=C.text||'#fbf3df';g.textAlign='left';g.textBaseline='alphabetic';let z=f;g.font=`${z}px brand`;const m=()=>Math.max(...NAME.map(t=>g.measureText(t).width));while(m()>w-big*.84||z>big*.48)g.font=`${z*=.97}px brand`;NAME.forEach((t,i)=>g.fillText(t,x+big*.80+(i?-.02*z:0),y+z*(-.16+i*1.01)))}
