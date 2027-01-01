import * as THREE from './lib/three.module.min.js';
export const F='"Space Grotesk","Helvetica Neue",sans-serif';
export function board(w,h,a,b,o={}){const c=document.createElement('canvas');c.width=w;c.height=h;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.generateMipmaps=!!o.mip;t.minFilter=o.mip?THREE.LinearMipmapLinearFilter:THREE.LinearFilter;const m=new THREE.Mesh(new THREE.PlaneGeometry(a,b),new THREE.MeshBasicMaterial({map:t,transparent:true,depthTest:!!o.depth,depthWrite:false,toneMapped:false,side:o.two?THREE.DoubleSide:THREE.FrontSide}));m.renderOrder=o.order||20;m.visible=false;m.layers.set(1);m.frustumCulled=false;return{c,g:c.getContext('2d'),t,m}}
// one line of subtitles over the table, and that's all there is to read
export const T=board(1024,300,1.10,.322);let tt=0,q=[];export const phone={on:false},gun={on:false};
function show([ti,l,s,c]){const{g}=T;g.clearRect(0,0,1024,300);const n=(ti?1:0)+l.length,h=40+(ti?62:0)+l.length*46;g.fillStyle='rgba(8,9,12,.80)';g.beginPath();g.roundRect(12,(300-h)/2,1000,h,26);g.fill();g.textAlign='center';let y=(300-h)/2+20;if(ti){g.font='700 52px '+F;g.fillStyle=c;y+=48;g.fillText(ti,512,y);y+=14}g.font='500 36px '+F;g.fillStyle='#f3eee6';for(const s of l){y+=38;let f=36;while(g.measureText(s).width>960&&f>20)g.font='500 '+--f+'px '+F;g.fillText(s,512,y);y+=8}T.t.needsUpdate=true;T.m.visible=true;tt=s}
export function toast(ti,l=[],s=4,c='#ffd98a',now=true){if(now){q=[];show([ti,l,s,c])}else q.push([ti,l,s,c])}
export function tick(dt){if(tt>0){tt-=dt;if(tt<=0){if(q.length)show(q.shift());else T.m.visible=false}}else if(q.length)show(q.shift())}
export const hide=()=>{q=[];tt=0;T.m.visible=false};
export const busy=()=>tt>0||q.length>0;
