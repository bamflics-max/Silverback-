// the handprint and the name, as real ink on real paper. load() first, then tint either one any colour
const im={};export const load=()=>im.p||(im.p=Promise.all(['hand','name','paper'].map(n=>new Promise((y,f)=>{const i=new Image();i.onload=()=>{im[n]=i;y()};i.onerror=f;i.src=new URL('data/'+n+'.webp',import.meta.url).href}))).then(()=>im));
export function tint(i,col){const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const g=c.getContext('2d');g.drawImage(i,0,0);g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,c.width,c.height);return c}
// the poster: paper, hand, name
export function poster(g,w,h){const{hand,name,paper}=im,k=Math.max(w/paper.width,h/paper.height);g.drawImage(paper,(w-paper.width*k)/2,(h-paper.height*k)/2,paper.width*k,paper.height*k);const s=h*.92;g.drawImage(hand,w*.02,h*.04,s,s);const nw=w*.50,nh=nw*name.height/name.width;g.drawImage(name,w*.475,(h-nh)/2,nw,nh)}
