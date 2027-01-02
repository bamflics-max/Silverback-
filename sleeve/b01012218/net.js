// real people. everybody at a table is connected to one little server that passes messages along (server/rooms.ts). one headset deals
import {V} from './gfx.js';import * as X from './fx.js';import * as PT from './party.js';import * as T from './table.js';import * as LK from './looks.js';import {st,save} from './state.js';
export const N={on:false,host:false,pub:false,code:'',room:'',place:0,me:null,hostId:null,ws:null,guests:new Map(),q:[],early:[],mic:null,muted:false,calls:new Map(),mu:new Set(),votes:new Map(),lost:null,kick:null,wait:null,t:0,log:[]};
const log=(...a)=>{N.log.push(a.join(' '));if(N.log.length>60)N.log.shift();if(window.NETLOG)console.log('NET',...a)},wait=ms=>new Promise(y=>setTimeout(y,ms));
const base=()=>window.ROOMS||(location.protocol==='https:'?'wss://':'ws://')+location.host+'/room/';
const tok=()=>{if(!st.tok){st.tok=[...crypto.getRandomValues(new Uint8Array(8))].map(b=>b.toString(16).padStart(2,'0')).join('');save()}return st.tok};
const raw=s=>{if(N.ws&&N.ws.readyState===1)try{N.ws.send(s)}catch(e){}},send=(to,d)=>raw(to+'|'+JSON.stringify(d));
const hi=()=>({hi:LK.mine()});
// call a table. gives back who you are there, {full:1}, or nothing if it can't be reached
function dial(room){return new Promise(y=>{let ws,d=0;const end=r=>{if(d)return;d=1;clearTimeout(t);y(r)},t=setTimeout(()=>{end(null);try{ws.close()}catch(e){}},8000);try{ws=new WebSocket(base()+room+'?tk='+tok())}catch(e){return end(null)}ws.binaryType='arraybuffer';ws.onerror=()=>end(null);ws.onclose=()=>{end(null);if(N.ws===ws)cut()};
 ws.onmessage=m=>{if(typeof m.data!=='string'){if(N.ws===ws)hear(m.data);return}const s=m.data;if(s[0]==='{'){const c=JSON.parse(s);if(c.id)return end({ws,...c});if(c.full||c.pong||c.out)return end(c);if(N.ws===ws)news(c);return}if(N.ws!==ws)return;const k=s.indexOf('|');msg(s.slice(0,k),JSON.parse(s.slice(k+1)))}})}
// can you get to the server from this wi-fi
export async function check(){const r=await dial('ping');return r&&r.pong?2:0}
/* ---------- finding a table ---------- */
export async function find(kind,code,three){await close();N.pub=kind!=='friends';N.three=!!three;for(let k=1;k<=(N.pub?9:1);k++){const room=N.pub?(three?'three':'open')+k:(three?'g':'f')+code,r=await dial(room);if(!r){log('no answer',room);break}if(r.out)return{out:1};if(r.full){log('full',room);if(N.pub)continue;return{full:1}}
  Object.assign(N,{on:true,ws:r.ws,me:{id:r.id},hostId:r.host,host:r.host===r.id,code,room,q:[],early:[],t:performance.now()});if(N.host){log('hosting',room);return{host:true}}
  const w=await sit();if(w.host){log('hosting',room);return{host:true}}if(w.place!==undefined){N.place=w.place;log('in',room);return{host:false,place:w.place}}log(w.full?'full':'nobody home',room);await close(true);if(!N.pub&&w.full)return{full:1}}
 await close();return{host:true,alone:1}}
// say hi to whoever's dealing and wait for a seat
function sit(){return new Promise(y=>{const t1=setTimeout(()=>raw('!x|'),5000),t2=setTimeout(()=>end({}),11000),end=r=>{clearTimeout(t1);clearTimeout(t2);N.wait=null;y(r)};N.wait=end;send('h',hi())})}
/* ---------- things people say ---------- */
function msg(from,d){if(N.host){if(d.hi)return guest(from,d.hi);const g=N.guests.get(from);if(!g)return;g.t=performance.now();if(d.a)PT.fromSeat(from,d.a);if(d.mu)vote(from,d.mu,d.on);if(d.p){const s=PT.seatBy(from);if(s>=0)PT.gotPose(s,d.p)}return}
 if(from!==N.hostId)return;N.t=performance.now();if(N.wait){if(d.w)N.wait({place:d.w.place});else if(d.full)N.wait({full:1});return}if(d.w)return;if(d.full){N.lost&&N.lost();return}if(!PT.P.on){N.q.push(d);if(N.q.length>400)N.q.splice(1,200);return}if(d.e)PT.on(d.e);if(d.f)PT.gotFrames(d.f)}
// things the server says
function news(c){if(c.kick){const u=N.ws;N.ws=null;try{u.close()}catch(e){}N.kick&&N.kick();return}if(c.left){hang(c.left);if(N.host){out(c.left);return}if(c.host&&c.host!==N.hostId){const old=N.hostId;N.hostId=c.host;N.t=performance.now();log('new host');if(c.host===N.me.id){N.host=true;if(N.wait)return N.wait({host:true});if(PT.P.on)mine(old)}else if(N.wait)send('h',hi());else send('h',hi())}}}
/* ---------- when it's your table ---------- */
function guest(pid,h){if(!PT.P.on||!PT.P.G){N.early=N.early.filter(q=>q[0]!==pid);N.early.push([pid,h]);return}const i=PT.join(pid,h);if(i<0)return send(pid,{full:1});send(pid,{w:{place:N.place}});send(pid,{e:PT.snapFor(i)});N.guests.set(pid,{t:performance.now()});log('guest in seat',i)}
// if most of the real people there have muted somebody, they're out
function vote(by,who,on){if(!N.pub||by===who)return;const v=N.votes.get(who)||new Set();on?v.add(by):v.delete(by);N.votes.set(who,v);const all=[N.me.id,...N.guests.keys()].filter(p=>p!==who),n=[...v].filter(p=>all.includes(p)).length;if(N.guests.has(who)&&n>=2&&n*2>=all.length){log('voted out');raw('!k|'+who);out(who)}}
function out(pid){if(!N.guests.delete(pid))return;N.votes.delete(pid);hang(pid);PT.drop(pid);log('guest left')}
// whoever was dealing got up, so now it's you
function mine(old){const P=PT.P,carry={hn:P.hn,seats:P.seats.map(d=>d?{...d}:null)};P.seats.forEach((d,i)=>{if(!d)return;const a=i===P.me?null:PT.dbg.op(i);carry.seats[i].cash=a?a.money:st.cash;if(d.pid===old)carry.seats[i]=null});N.guests.clear();PT.takeOver(carry)}
// the line went dead
function cut(){if(!N.on)return;N.ws=null;log('cut off');for(const p of[...N.calls.keys()])hang(p);if(!N.host){N.on=false;N.lost&&N.lost();return}for(const p of[...N.guests.keys()])out(p);again()}
// keep your table going with the regulars, and open the door again when the wi-fi comes back
async function again(){const room=N.room;while(N.on&&N.host&&N.room===room&&!N.ws){await wait(4000);if(!N.on||N.ws||N.room!==room)return;const r=await dial(room);if(!r||!r.id)continue;if(r.host!==r.id||!N.on||N.room!==room){try{r.ws.close()}catch(e){}return}const P=PT.P;N.ws=r.ws;N.me={id:r.id};N.hostId=r.id;if(P.G&&P.G.s[P.me])P.G.s[P.me].pid=r.id;if(P.seats[P.me])P.seats[P.me].pid=r.id;log('door open again')}}
/* ---------- what party.js talks to ---------- */
export const wire={get id(){return N.me?N.me.id:null},all(e){if(N.guests.size)send('*',{e})},one(pid,e){if(N.guests.has(pid))send(pid,{e})},up(m){send('h',m)},pose(){if(!N.on)return;if(N.host){if(N.guests.size)send('*',{f:PT.frames()})}else send('h',{p:PT.myPose()})}};
export function flush(){const q=N.q,e=N.early;N.q=[];N.early=[];if(N.host)for(const[p,h]of e)guest(p,h);else for(const d of q){if(d.e)PT.on(d.e);if(d.f)PT.gotFrames(d.f)}}
/* ---------- talking. only ever if you turned your mic on ---------- */
export async function mic(on){if(!on){if(N.mic)N.mic.getTracks().forEach(t=>t.stop());N.mic=null;if(N.cap){N.cap.forEach(n=>{try{n.disconnect()}catch(e){}});N.cap=null}return false}try{N.mic=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});return true}catch(e){N.mic=null;return false}}
export function mute(m=!N.muted){N.muted=m;return m}
// tell the door about somebody. three different people in a week and they can't get into the open tables
export function report(pid){if(!N.mu.has(pid))hush(pid);raw('!r|'+pid)}
export const quiet=pid=>N.mu.has(pid);
export function hush(pid){const on=!N.mu.has(pid);on?N.mu.add(pid):N.mu.delete(pid);const o=N.calls.get(pid);if(o)o.g.gain.value=on?0:1.6;if(N.host)vote(N.me.id,pid,on);else send('h',{mu:pid,on});return on}
// four bits a sample: 8 kilobytes a second, and only while you're talking
const SZ=[7,8,9,10,11,12,13,14,16,17,19,21,23,25,28,31,34,37,41,45,50,55,60,66,73,80,88,97,107,118,130,143,157,173,190,209,230,253,279,307,337,371,408,449,494,544,598,658,724,796,876,963,1060,1166,1282,1411,1552,1707,1878,2066,2272,2499,2749,3024,3327,3660,4026,4428,4871,5358,5894,6484,7132,7845,8630,9493,10442,11487,12635,13899,15289,16818,18500,20350,22385,24623,27086,29794,32767],IX=[-1,-1,-1,-1,2,4,6,8],E={p:0,i:0};
const lim=(v,a,b)=>v<a?a:v>b?b:v,stepd=(s,n)=>{const z=SZ[s.i];let d=z>>3;if(n&1)d+=z>>2;if(n&2)d+=z>>1;if(n&4)d+=z;s.p=lim(s.p+(n&8?-d:d),-32768,32767);s.i=lim(s.i+IX[n&7],0,88)};
function pack(x){const o=new Uint8Array(3+x.length/2);o[0]=E.i;o[1]=E.p&255;o[2]=E.p>>8&255;for(let k=0;k<x.length;k++){let d=x[k]-E.p,n=0,z=SZ[E.i];if(d<0){n=8;d=-d}if(d>=z){n|=4;d-=z}z>>=1;if(d>=z){n|=2;d-=z}z>>=1;if(d>=z)n|=1;stepd(E,n);o[3+(k>>1)]|=k&1?n<<4:n}return o}
function unpack(b){const s={i:lim(b[0],0,88),p:(b[1]|b[2]<<8)<<16>>16},o=new Float32Array((b.length-3)*2);let m=0;for(let k=0;k<o.length;k++){const c=b[3+(k>>1)];stepd(s,k&1?c>>4:c&15);o[k]=s.p/32768;m=Math.max(m,Math.abs(o[k]))}return[o,m]}
let wk=null;const work=()=>wk||(wk=X.S.ac.audioWorklet.addModule(new URL('voice.js',import.meta.url).href).catch(e=>{wk=null;throw e}));
let hold=0,busy=0;async function cap(){if(N.cap||busy||!N.mic||!X.S.ac)return;busy=1;try{await work();const a=X.S.ac,s=a.createMediaStreamSource(N.mic),f=a.createBiquadFilter(),n=new AudioWorkletNode(a,'mic-in',{numberOfInputs:1,numberOfOutputs:1}),z=a.createGain();f.type='lowpass';f.frequency.value=7000;z.gain.value=0;s.connect(f).connect(n).connect(z).connect(a.destination);n.port.onmessage=m=>{if(!N.on||N.muted||!N.ws||N.host&&!N.guests.size)return;const t=performance.now();if(m.data.e>.006)hold=t+450;if(t<hold&&N.ws.bufferedAmount<2e4)N.ws.send(pack(m.data.d))};N.cap=[s,f,n,z]}catch(e){log('mic',e.message)}busy=0}
// somebody's talking: it comes from where their head is
async function hear(buf){const u=new Uint8Array(buf);if(u.length<8||!X.S.ac)return;const pid=String.fromCharCode(...u.subarray(0,6));let o=N.calls.get(pid);if(!o){if(!PT.P.seats.some(d=>d&&d.pid===pid))return;o={lv:0,pk:0};N.calls.set(pid,o);try{await work()}catch(e){N.calls.delete(pid);return}if(N.calls.get(pid)!==o)return;const a=X.S.ac,n=new AudioWorkletNode(a,'spk-out',{numberOfInputs:0,outputChannelCount:[1]}),g=a.createGain(),p=a.createPanner();g.gain.value=N.mu.has(pid)?0:1.6;p.panningModel='HRTF';p.distanceModel='inverse';p.refDistance=1.4;p.rolloffFactor=.7;n.connect(g).connect(p).connect(X.S.out);Object.assign(o,{n,g,pn:p});log('hearing',pid)}
 if(!o.n)return;const[x,m]=unpack(u.subarray(6));o.pk=Math.max(o.pk,m);o.n.port.postMessage(x,[x.buffer])}
function hang(pid){const o=N.calls.get(pid);if(!o)return;N.calls.delete(pid);try{o.n&&o.n.disconnect();o.pn&&o.pn.disconnect()}catch(e){}}
const w=V();export function tick(){if(!N.on)return;if(N.mic&&!N.cap)cap();const now=performance.now();if(N.host){for(const[p,g]of N.guests)if(now-g.t>7000){raw('!d|'+p);out(p)}}else if(PT.P.on&&now-N.t>6000){N.t=now;raw('!x|')}
 for(const a of T.OP){a.vo=0;a.mu=!!(PT.P.on&&a.human&&a.pid&&N.mu.has(a.pid))}for(const[pid,o]of N.calls){if(!o.pn)continue;const s=PT.P.seats.findIndex(d=>d&&d.pid===pid);if(s<0||s===PT.P.me)continue;const a=PT.dbg.op(s);o.lv+=(o.pk-o.lv)*(o.pk>o.lv?.5:.12);o.pk*=.86;a.vo=o.lv;T.toW(w.copy(a.wp||a.seat),w);if(Number.isFinite(w.x)){o.pn.positionX.value=w.x;o.pn.positionY.value=w.y;o.pn.positionZ.value=w.z}}}
export async function close(keep){N.on=false;N.host=false;N.hostId=null;N.wait=null;N.q=[];N.early=[];N.votes.clear();N.guests.clear();for(const p of[...N.calls.keys()])hang(p);const u=N.ws;N.ws=null;try{u&&u.close()}catch(e){}if(!keep)N.room=''}
