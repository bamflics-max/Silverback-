// what you look like: a hat, a suit, some fur, and a name nobody picked for you
import * as THREE from './lib/three.module.min.js';import {mat} from './gfx.js';import * as AP from './ape.js';import {st,save} from './state.js';import {ICE,isChain,geo as iceGeo} from './ice.js';
// [name, price, which hat, colour]
export const HATS=[['Nothing',0],['Red cap',0,'cap','#e8352a'],['Black cap',5e3,'cap','#17181c'],['Cowboy',2e4,'cowboy','#d9cbb0'],['Black cowboy',35e3,'cowboy','#1a1a1e'],['Party hat',5e4,'party','#ff4fa0'],['Top hat',12e4,'tophat','#15151a'],['Wizard',3e5,'wizard','#4a2fb0'],['Knight',8e5,'knight','#c9ced6'],['Bear head',2e6,'bear','#8a5a34'],['Gold top hat',5e6,'tophat','#e8ab35']];
// [name, price, colour, cloth]
export const SUITS=[['Black suit',0,'#14161b',1],['White tee',0,'#f1efe9',1],['Lifeguard',2e3,'#ff3d3d',2],['Two-tone',5e3,'#18b5c9',3],['Bunch tee, pink',15e3,'#ff2f8a',7],['"SHIRT"',3e4,'#ffffff',8],['Fang hoodie',6e4,'#111111',9],['Double G knit',12e4,'#c9b28a',5],['Vine monogram',3e5,'#5a3420',4],['Gold baroque',9e5,'#d9a24a',6],['Royal plum',25e5,'#4a0a6a',3],['All white silk',6e6,'#ffffff',1]];
// [name, price, fur, hands]
export const FURS=[['Brown',0,'#4a3122','#6a5242'],['Black',0,'#1d1a18','#4a392e'],['Chestnut',0,'#6e3b1e','#8a5f45'],['Gray',8e3,'#8d8378','#a08c7c'],['Blond',25e3,'#c79a5a','#b98d6a'],['Snow',1e5,'#e9e6df','#c9b3a2'],['Blue',4e5,'#2f6fd8','#8fb0dc'],['Red',4e5,'#c02a22','#d88a78'],['Pink',9e5,'#ff7fb4','#ffc2d6'],['Solid gold',1e7,'#e8ab35','#f6d98a']];
export const ROWS=[['Hat','hat',HATS],['Suit','suit',SUITS],['Fur','fur',FURS]];
const A1=['Lucky','Slick','Diamond','Silent','Velvet','Crooked','Golden','Smooth','Sneaky','Dizzy','Big','Little','Fast','Sleepy','Shady','Fancy','Salty','Spicy','Iron','Midnight'],A2=['Lenny','Rosa','Vince','Dolores','Frankie','Tony','Gloria','Sal','Mickey','Pepper','Hank','Ruby','Otis','Dot','Gus','Lola','Ziggy','Mabel','Rocco','Penny'];
export const rollName=()=>A1[Math.random()*A1.length|0]+' '+A2[Math.random()*A2.length|0];
// names only ever come off those two lists, no matter what somebody's headset says
export const okName=n=>{const[a,b,c]=String(n||'').split(' ');return!c&&A1.includes(a)&&A2.includes(b)?a+' '+b:'A Stranger'};
const num=(v,l)=>Number.isInteger(v)&&v>=0&&v<l.length?v:0;export const okLook=l=>({h:num(l.h,HATS),s:num(l.s,SUITS),f:num(l.f,FURS),i:(Array.isArray(l.i)?l.i:[]).filter(q=>typeof q==='string'&&ICE[q]).slice(0,4)});
export function ready(){st.look=Object.assign({hat:0,suit:0,fur:0},st.look||{});st.own=st.own||{};if(st.up&&st.up.length){st.ice=[...(st.ice||[]),...st.up];st.up=[]}if(!st.name)st.name=rollName();if(st.bank===undefined)st.bank=Math.max(0,Math.round((st.best||0)/1000)*1000);save()}
export const owns=(k,i)=>{const r=ROWS.find(r=>r[1]===k);return !r[2][i][1]||!!st.own[k+i]};
// the best of what you've won, for other people to look at
export const shine=()=>{const o=(st.ice||[]).filter(q=>ICE[q]),by=(a,b)=>ICE[b].v-ICE[a].v;return[...o.filter(q=>!isChain(q)).sort(by).slice(0,3),...o.filter(isChain).sort(by).slice(0,1)]};
export const mine=()=>({n:st.name,h:st.look.hat,s:st.look.suit,f:st.look.fur,i:shine()});
const hats={};const hatMesh=async i=>{const h=HATS[i];if(!h||!h[2])return null;const k=i;if(!hats[k])hats[k]=AP.hatGeo(h[2],h[3],[3,4,6,10].includes(i)?1:0);return hats[k]};
export const suitOf=i=>{const q=SUITS[i]||SUITS[0],c=AP.lin(q[2]);return[c.x,c.y,c.z,q[3]]};
// dress somebody: a = {a: actor, hm, hj, gm}
export function dress(a,l,scene){const u=a.a.un,f=FURS[l.f]||FURS[0];u.uFurC.value.copy(AP.lin(f[2]));u.uHand.value.copy(AP.lin(f[3]));u.uEar.value.copy(AP.lin(f[3]));u.uSuit.value.set(...suitOf(l.s));hat(a,l.h,scene);jewels(a,l.i||[],scene)}
export function hat(a,i,scene){a.hw=i;if(a.hm){a.hm.parent&&a.hm.parent.remove(a.hm);a.hm=null}hatMesh(i).then(h=>{if(!h||a.hw!==i)return;const m=new THREE.Mesh(h.g,mat({INT:1,TWO:1}));m.layers.set(1);m.frustumCulled=false;m.matrixAutoUpdate=false;m.visible=!a.gone;scene.add(m);if(a.hm)a.hm.parent.remove(a.hm);a.hm=m;a.hj=h.jt})}
const IM=mat({INT:1});export function jewels(a,l,scene){for(const g of a.gm||[])scene.remove(g.m);let w=0;a.gm=l.filter(q=>ICE[q]).map(q=>{const m=new THREE.Mesh(iceGeo(q),IM);m.layers.set(1);m.frustumCulled=false;m.visible=false;scene.add(m);return isChain(q)?{m,i:-1,z:.2,n:q}:{m,i:w%2,j:w++>>1,z:.100,n:q}})}
export function wearMine(){const q=suitOf(st.look.suit),f=FURS[st.look.fur];AP.APE.suit.value.set(...q);AP.APE.fur.value.copy(AP.lin(f[2]));AP.APE.hand.value.copy(AP.lin(f[3]))}
