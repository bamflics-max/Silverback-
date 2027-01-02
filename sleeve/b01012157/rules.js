// the big table: five seats, one deck, and every hand somebody might be told to cheat. nothing in here draws anything
const rnd=(a=1,b=0)=>b+Math.random()*(a-b),pick=a=>a[Math.random()*a.length|0];
export const rank=i=>i%13+1,val=i=>{const r=rank(i);return r===1?11:Math.min(10,r)},total=l=>{let t=0,a=0;for(const c of l){t+=val(c);if(rank(c)===1)a++}while(t>21&&a){t-=10;a--}return t},score=l=>{const t=total(l);return t>21?0:t};
export const USES={sleeve:1,ink:4,xray:9,sticky:1,swap:1,dark:1},UP=[1,1,1,2,2,2,2,4,4,4],HANDS=10,START=10000,TURN=28,MATCH=14,CALL=8,KIT=3;
// three different cheats, to last the whole game
export const kit=(n=KIT)=>Object.keys(USES).sort(()=>Math.random()-.5).slice(0,n);
// who gets what. you can't win more off anybody than you put in yourself, and anything nobody could match comes straight back.
// L: [{id, put, sc, out}]. sc 0 is over 21 or folded. dead: money left in from last time. pot: what's really in the middle
export function split(L,dead,pot,q=100){const win={};for(const p of L)win[p.id]=0;const top=Math.max(0,...L.map(p=>p.sc)),best=L.filter(p=>top&&p.sc===top);let prev=0,left=dead,back=null;
 for(const v of[...new Set(L.map(p=>p.put))].filter(v=>v>0).sort((a,b)=>a-b)){const l=L.filter(p=>p.put>=v),each=v-prev,amt=each*l.length+left;left=0;prev=v;if(l.length===1&&L.length>1){win[l[0].id]+=each;left=amt-each;back={id:l[0].id,v:each};continue}const hi=Math.max(...l.map(p=>p.sc));
  if(hi){const w=l.filter(p=>p.sc===hi);for(const p of w)win[p.id]+=amt/w.length}else if(top){for(const p of l)if(!p.out){win[p.id]+=each;continue}else left+=each}else left+=amt}
 if(left&&top){for(const p of best)win[p.id]+=left/best.length;left=0}
 const sum=Object.values(win).reduce((a,b)=>a+b,0)+left,k=sum?pot/sum:0;let used=0;for(const i in win){win[i]=Math.floor(win[i]*k/q)*q;used+=win[i]}left=top?0:pot-used;if(top&&best.length)win[best[0].id]+=pot-used;return{win,left:Math.max(0,left),back}}
// how likely it is that one of them, looking right at you, says something. and how often they're only guessing
const LOUD={sleeve:.13,ink:.03,xray:.07,sticky:.15,swap:.08},FELT={sticky:.14,swap:.07};
export class Game{
 constructor(out,o={}){this.out=out;this.three=o.three?1:0;this.sees=o.sees||(()=>.5);this.prize=o.prize||(()=>null);this.match=o.match||(id=>id);this.ice=[];this.s=Array(5).fill(null);this.t=0;this.ph='wait';this.end=2.5;this.hn=0;this.pot=0;this.ante=1000;this.deck=[];this.bag=[];this.last=-1;this.n=0}
 get cash(){return this.s.map(s=>s?s.cash:0)}
 put(i,d){const o=this.s[i];this.s[i]=Object.assign({cash:o?o.cash:START,hand:o?o.hand:[],done:o?o.done:this.ph!=='play',fold:o?o.fold:this.ph!=='play',put:o?o.put:0,k:o?o.k:null,uses:o?o.uses:0,used:o?o.used:0,slv:o?o.slv:null,blocked:0,dk:0,kit:o&&o.kit||(this.three?kit():null),calls:o&&o.calls!==undefined?o.calls:KIT,got:o?o.got||0:0},d,{i});if(d.bot)this.think(this.s[i]);this.out({t:'seat',s:i,d:this.info(i)})}
 info(i){const s=this.s[i];return s&&{n:s.n,bot:s.bot||null,look:s.look||null,cash:s.cash,pid:s.pid||null}}
 snap(i){const s=this.s[i];return{t:'snap',you:i,seats:this.s.map((_,k)=>this.info(k)),ph:this.ph,left:Math.max(0,(this.ph==='play'?this.bet&&this.bet.need?this.bet.end:this.tend:this.end)-this.t),turn:this.turn,bet:this.bet&&this.bet.need?{by:this.bet.by,amt:this.bet.amt,need:this.bet.need}:null,fold:this.s.map(s=>s&&s.fold?1:0),hn:this.hn,ante:this.ante,pot:this.pot,hands:this.s.map(s=>s?s.hand:[]),done:this.s.map(s=>s?s.done?1:0:0),ice:this.ice,kn:this.kn,role:s&&{k:s.k,uses:s.uses,slv:s.slv,kit:s.kit,calls:s.calls}}}
 get kn(){return this.s.map(s=>s?[s.kit?s.kit.length:0,s.calls]:null)}
 think(b){b.th=(b.brain||16)+pick([-1,0,0,0,1]);b.next=this.t+rnd(2,1);b.ca=this.t+rnd(26,7);b.acc=null;b.gr=0;b.mt=null;b.rb=0;b.rz=0;b.tried=0}
 /* ---------- a hand ---------- */
 start(){if(this.hn>=HANDS){this.hn=0;for(const s of this.s)if(s){s.cash=START;s.calls=KIT;s.got=0;if(this.three)s.kit=kit()}}this.hn++;this.ante=1000*UP[this.hn-1];const L=this.s.filter(Boolean),help=[];this.dead=this.pot;for(const s of L){if(s.cash<this.ante){s.cash+=this.ante*3;help.push(s.i)}s.cash-=this.ante;this.pot+=this.ante;Object.assign(s,{put:this.ante,hand:[],done:false,fold:false,bets:0,k:null,uses:0,used:0,slv:null,blocked:this.three&&s.calls<=0?1:0,dk:0,plan:null})}
  const d=[...Array(52).keys()];for(let i=51;i>0;i--){const j=Math.random()*(i+1)|0;[d[i],d[j]]=[d[j],d[i]]}this.deck=d;this.cheater=null;
  if(this.three)this.last=-1;else if(Math.random()>.2){let c=pick(L);if(c.i===this.last)c=pick(L);this.last=c.i;this.cheater=c.i;if(!this.bag.length)this.bag=Object.keys(USES).sort(()=>Math.random()-.5);c.k=this.bag.pop();c.uses=USES[c.k];if(c.k==='sleeve'){const q=d.findIndex(i=>rank(i)===1);c.slv=d.splice(q,1)[0]}}else this.last=-1;
  for(let r=0;r<2;r++)for(const s of L)s.hand.push(d.pop());this.ph='play';this.end=1e9;this.turn=-1;this.tend=1e9;this.bet=null;this.first=(this.hn-1+(this.off=this.off===undefined?Math.random()*5|0:this.off))%5;this.oi=0;this.wt=this.t+(this.hn===1?5.2:3.6);this.out({t:'hand',hn:this.hn,ante:this.ante,pot:this.pot,cash:this.cash,help,hands:this.s.map(s=>s?s.hand.slice():[]),kn:this.kn});for(const s of L){this.role(s);if(s.bot){this.think(s);
   // three cheats, ten hands: they spread them out, more or less
   if(this.three&&s.kit.length&&Math.random()<s.kit.length/(HANDS-this.hn+1.4))s.plan=this.t+rnd(9,5)}}}
 role(s){this.out({t:'role',k:s.k,uses:s.uses,slv:s.slv,...(this.three?{kit:s.kit,calls:s.calls}:{})},s.i)}
 // get one of your three ready. it isn't spent until you use it, and it's only one a hand
 arm(s,k){if(s.used||!s.kit||!s.kit.includes(k)||s.k===k)return;if(s.slv!==null){this.deck.unshift(s.slv);s.slv=null}s.k=k;s.uses=USES[k];if(k==='sleeve'){let b=0;this.deck.forEach((c,i)=>{if(val(c)>val(this.deck[b]))b=i});s.slv=this.deck.splice(b,1)[0]}this.role(s)}
 spent(s){if(this.three&&!s.used&&s.kit)s.kit=s.kit.filter(k=>k!==s.k);s.used=1}
 free(){return this.deck.filter(c=>!this.s.some(s=>s&&(s.hand.includes(c)||s.slv===c)))}
 /* ---------- what anybody can do ---------- */
 act(i,a){const s=this.s[i];if(!s)return;const live=this.ph==='play'&&!s.done;
  const mine=live&&this.turn===i&&!(this.bet&&this.bet.need);
  if(a.a==='hit'){if(!mine||this.bet||score(s.hand)===0||s.hand.length>=7)return;const c=this.deck.pop();if(c===undefined)return;s.hand.push(c);this.tend=Math.max(this.tend,this.t+14);this.out({t:'hit',s:i,c})}
  else if(a.a==='done'){if(!mine)return;if(this.bet){s.wd=1;return}s.done=true;this.out({t:'done',s:i});this.wt=this.t+.8;this.turn=-1}
  // every stack you put in within a second of the last one is the same raise
  else if(a.a==='raise'){if(!mine||s.cash<=0||s.bets>=6)return;const most=Math.max(0,...this.left.filter(q=>q!==s).map(q=>q.cash))-(this.bet?this.bet.amt:0),v=Math.min(s.cash,a.all?1e9:this.ante,most);if(v<=0)return;s.cash-=v;s.put+=v;this.pot+=v;s.bets++;const b=this.bet=this.bet||{by:i,amt:0,need:null};b.amt+=v;b.at=this.t+1.1;this.out({t:'chip',s:i,v,cash:this.cash,pot:this.pot})}
  else if(a.a==='match'){const b=this.bet;if(!b||!b.need||!b.need.includes(i))return;const v=Math.min(s.cash,b.amt);s.cash-=v;s.put+=v;this.pot+=v;b.need=b.need.filter(q=>q!==i);this.out({t:'match',s:i,v,cash:this.cash,pot:this.pot})}
  else if(a.a==='fold'){const b=this.bet,asked=b&&b.need&&b.need.includes(i);if(!asked&&(!mine||b))return;s.fold=s.done=true;if(asked)b.need=b.need.filter(q=>q!==i);this.out({t:'fold',s:i});if(!asked){this.wt=this.t+.8;this.turn=-1}}
  else if(a.a==='arm'){if(live&&this.three)this.arm(s,a.k)}
  else if(a.a==='cheat'){if(live&&s.k===a.k&&s.uses>0)this.cheat(s,a)}
  else if(a.a==='ice'){if(!live||typeof a.id!=='string'||this.ice.filter(q=>q.s===i).length>=3)return;this.ice.push({s:i,id:a.id});this.out({t:'ice',s:i,id:a.id});
   // somebody who works here always covers it, so there's something to win
   if(!s.bot){const l=this.s.filter(b=>b&&b.bot&&!b.mt).sort(()=>Math.random()-.5);l.forEach((b,k)=>{if(k&&Math.random()>.22)return;b.mt={at:this.t+rnd(3,1.1)+k*.8,id:this.match(a.id)}})}}
  else if(a.a==='glow'){if(s.k!=='xray'||!live&&a.on)return;if(a.on)this.spent(s);this.out({t:'glow',s:i,on:a.on?1:0});if(a.on)this.noticed(s,'xray')}
  else if(a.a==='grab'){if(this.t>s.dk||this.ph!=='play')return;if(a.who<0){if(this.pot<this.ante)return;this.pot-=this.ante}else{const q=this.s[a.who];if(!q||q===s||q.cash<this.ante)return;q.cash-=this.ante}s.cash+=this.ante;this.out({t:'grab',s:i,who:a.who,cash:this.cash,pot:this.pot})}
  else if(a.a==='accuse'){const w=this.s[a.who];if(!w||w===s||s.blocked||!['play','show','call'].includes(this.ph))return;this.back=[this.ph,Math.max(3,this.end-this.t)];this.hold=this.t;this.by=i;this.who=a.who;this.ph='trial';this.end=this.t+3.1;this.out({t:'accuse',by:i,who:a.who,why:a.why})}}
 cheat(s,a){const h=s.hand,w=this.s[a.who],E={t:'cheat',s:s.i,k:s.k};
  if(s.k==='sleeve'){const q=h.indexOf(a.o);if(q<0||s.slv===null)return;E.o=a.o;E.c=h[q]=s.slv;s.slv=null}
  else if(s.k==='ink'){const t=total(h);if(t>=21)return;let b=null;for(const c of h)for(const d of this.free())if(total([...h.filter(x=>x!==c),d])===t+1){const q=(d/13|0)===(c/13|0)?0:2;if(!b||q<b.q)b={c,d,q}}if(!b)return;h[h.indexOf(b.c)]=b.d;this.deck.splice(this.deck.indexOf(b.d),1);this.deck.unshift(b.c);E.o=b.c;E.c=b.d}
  else if(s.k==='sticky'){if(!w||w===s)return;E.who=w.i;E.w=a.w;if(a.w==='cash'){const f=Math.min(w.cash,this.ante*2);w.cash-=f;s.cash+=f;E.f=f}else{let b=null;for(const c of w.hand)for(const m of h){const v=score([...h.filter(x=>x!==m),c]);if(!b||v>b.v)b={c,m,v}}if(!b)return;h[h.indexOf(b.m)]=b.c;w.hand[w.hand.indexOf(b.c)]=b.m;E.o=b.m;E.c=b.c}E.cash=this.cash}
  else if(s.k==='swap'){if(!w||w===s)return;E.who=w.i;const q=s.hand;s.hand=w.hand;w.hand=q;E.h=[s.hand.slice(),w.hand.slice()]}
  else if(s.k==='dark'){s.dk=this.t+5.4;s.uses--;this.spent(s);this.out({t:'dark',by:this.three?s.i:undefined});for(const b of this.s)if(b&&b.bot&&b!==s&&Math.random()<.045)b.acc={at:this.t+rnd(9,6.5),who:this.anybody(b),why:'guess'};return}
  else return;s.uses--;this.spent(s);this.out(E);this.noticed(s,s.k,a.who)}
 anybody(b){return pick(this.s.filter(q=>q&&q!==b)).i}
 noticed(s,k,victim){for(const b of this.s.slice().sort(()=>Math.random()-.5)){if(!b||!b.bot||b===s||b.acc||b.blocked)continue;const v=victim===b.i,look=this.sees(b.i,s.i);if(Math.random()<LOUD[k]*look){b.acc={at:this.t+rnd(3.4,1.4),who:s.i,why:'saw'};return}
  // they know something happened to them. they don't know who did it
  if(v&&Math.random()<(FELT[k]||0)){b.acc={at:this.t+rnd(4.5,2),who:Math.random()<.5?s.i:this.anybody(b),why:'guess'};return}}}
 /* ---------- the ones nobody's playing ---------- */
 brain(b){if(b.mt&&this.t>b.mt.at){const id=b.mt.id;b.mt=null;if(this.ph==='play'){this.ice.push({s:b.i,id});this.out({t:'ice',s:b.i,id})}}if(b.acc&&this.t>b.acc.at){const w=b.acc.who,why=b.acc.why;b.acc=null;if(!b.blocked)return this.act(b.i,{a:'accuse',who:w,why})}if(this.ph!=='play'||b.done)return;
  if(b.dk>this.t&&this.t>b.gr){b.gr=this.t+rnd(1.7,1.0);const l=this.s.filter(q=>q&&q!==b&&q.cash>=this.ante);this.act(b.i,{a:'grab',who:Math.random()<.3?-1:l.length?pick(l).i:-1});return}
  if(b.plan&&this.t>b.plan){b.plan=null;this.arm(b,pick(b.kit));b.ca=this.t+rnd(2.5,.6)}
  if(b.k&&b.uses>0&&this.t>b.ca){const h=b.hand,t=total(h);b.ca=this.t+rnd(5,2);
   if(b.k==='sleeve'){let o=null,v=score(h);for(const c of h){const q=score(h.map(x=>x===c?b.slv:x));if(q>v){v=q;o=c}}if(o!==null)this.act(b.i,{a:'cheat',k:'sleeve',o})}
   else if(b.k==='ink'){if(t<21&&t>12)this.act(b.i,{a:'cheat',k:'ink'})}
   else if(b.k==='xray'){b.ca=1e9;this.act(b.i,{a:'glow',on:1});b.off=this.t+2.4}
   else if(b.k==='dark')this.act(b.i,{a:'cheat',k:'dark'});
   else if(t<20){const l=this.s.filter(q=>q&&q!==b&&q.hand.length),w=b.k==='swap'?l.filter(q=>q.done):l;if(w.length)this.act(b.i,{a:'cheat',k:b.k,who:pick(w).i,w:Math.random()<.35?'cash':'card'})}return}
  if(b.off&&this.t>b.off){b.off=0;this.act(b.i,{a:'glow',on:0})}
  if(this.turn!==b.i||this.bet||this.t<b.next)return;const t=total(b.hand);b.next=this.t+rnd(2.0,1.1);
  // cheat first, if there's any cheating left to do
  if(b.k&&b.uses>0&&b.ca<1e8&&b.ca>this.t&&b.k!=='xray'&&!b.tried){b.tried=1;b.ca=this.t;return}
  if(t<b.th&&t>0)return this.act(b.i,{a:'hit'});if(b.off)return;
  if(!b.rz&&b.cash>=this.ante&&Math.random()<(t>21?.07:t===21?.75:t===20?.55:t===19?.32:.06)){b.rz=1;this.act(b.i,{a:'raise'});if(t>19&&t<22&&Math.random()<.4)this.act(b.i,{a:'raise'});return}
  this.act(b.i,{a:'done'})}
 // somebody raised: are you in or not
 think2(b){const t=total(b.hand),q=Math.random(),big=this.bet.amt>this.ante*1.5,ok=t>21?q<.10:t>=19?true:t>=17?q<(big?.72:.88):t>=14?q<(big?.34:.55):b.done?q<.25:q<(big?.5:.72);this.act(b.i,{a:ok?'match':'fold'})}
 get left(){return this.s.filter(s=>s&&!s.fold)}
 // whose turn is it now
 go(){for(;this.oi<5;this.oi++){const i=(this.first+this.oi)%5,s=this.s[i];if(s&&!s.done&&!s.fold){this.oi++;this.turn=i;this.tend=this.t+TURN;s.wd=0;if(s.bot)s.next=this.t+rnd(2.1,1.0);this.out({t:'turn',s:i,left:TURN});return}}this.show()}
 show(){this.turn=-1;this.ph='show';this.end=this.t+2.6;this.out({t:'show',hands:this.s.map(s=>s&&!s.fold?s.hand.slice():[])})}
 table(){const b=this.bet;
  if(b){if(!b.need){if(this.t<b.at)return;b.need=this.left.filter(s=>s.i!==b.by&&s.cash>0).map(s=>s.i);b.end=this.t+MATCH;for(const i of b.need)if(this.s[i].bot)this.s[i].rb=this.t+rnd(3.2,.9);this.out({t:'raise',s:b.by,amt:b.amt,need:b.need,left:MATCH});return}
   for(const i of b.need){const s=this.s[i];if(s&&s.bot){s.rb=s.rb||this.t+rnd(2.5,.9);if(this.t>s.rb){s.rb=0;this.think2(s);return}}}
   if(this.t>b.end)for(const i of b.need.slice())this.act(i,{a:'fold'});if(b.need.length)return;const d=this.t-(b.end-MATCH);this.bet=null;this.tend=Math.max(this.tend+d,this.t+10);for(const s of this.s)if(s&&s.bot)s.next=Math.max(s.next,this.t+rnd(1.6,.8));this.out({t:'bet0',left:this.tend-this.t});
   const l=this.left;if(l.length<2){this.turn=-1;this.w=l.map(s=>s.i);this.ph='call';this.end=this.t+5;this.out({t:'call',w:this.w,hi:0,fold:1,sec:5});return}const s=this.s[this.turn];if(s&&s.wd){s.wd=0;this.act(s.i,{a:'done'})}return}
  if(this.left.length<2&&this.turn<0){const l=this.left;this.w=l.map(s=>s.i);this.ph='call';this.end=this.t+5;this.out({t:'call',w:this.w,hi:0,fold:1,sec:5});return}
  if(this.turn<0){if(this.t>this.wt)this.go()}else if(!this.s[this.turn]||this.s[this.turn].done){this.turn=-1;this.wt=this.t+.5}else if(this.t>this.tend)this.act(this.turn,{a:'done'})}
 /* ---------- time ---------- */
 tick(dt){this.t+=dt;for(const b of this.s)if(b&&b.bot)this.brain(b);if(this.ph==='play')return this.table();if(this.t<this.end)return;
  if(this.ph==='wait'||this.ph==='gap'){if(this.crown){const w=this.s.filter(Boolean).sort((a,b)=>b.cash-a.cash)[0];this.crown=0;this.end=this.t+9;this.out({t:'crown',s:w.i,prize:this.prize(),cash:this.cash,...(this.three?{got:this.s.map(s=>s?s.got||0:0)}:{})});return}return this.start()}
  if(this.ph==='show'){this.ph='call';this.end=this.t+CALL;const hi=Math.max(...this.s.map(s=>s&&!s.fold?score(s.hand):0));this.w=hi?this.s.filter(s=>s&&!s.fold&&score(s.hand)===hi).map(s=>s.i):[];this.out({t:'call',w:this.w,hi,sec:CALL});for(const b of this.s)if(b&&b.bot&&!b.blocked&&!b.acc){const c=this.three?pick(this.s.filter(q=>q&&q!==b&&q.used)):this.cheater!==null&&this.s[this.cheater];if(c&&c!==b&&c.used&&Math.random()<(this.w.includes(c.i)?.04:.012))b.acc={at:this.t+rnd(6,2),who:c.i,why:'guess'};else if(Math.random()<.016)b.acc={at:this.t+rnd(6,2),who:this.anybody(b),why:'guess'}}return}
  if(this.ph==='trial'){const w=this.s[this.who],b=this.s[this.by];if(w&&b&&w.used){let got=0;const fine=this.ante;for(const q of this.s)if(q&&q!==w){const f=Math.min(fine,w.cash);w.cash-=f;q.cash+=f;got+=f}b.cash+=this.pot;const p=this.pot,ice=this.ice;this.pot=0;this.ice=[];this.out({t:'verdict',by:this.by,who:this.who,ok:1,k:w.k,got:p,fine,cash:this.cash,ice});return this.over(6)}
   let f=0;if(w&&b){f=Math.min(b.cash,this.ante*2);b.cash-=f;w.cash+=f;b.blocked=1;if(this.three)b.calls--}this.out({t:'verdict',by:this.by,who:this.who,ok:0,f,cash:this.cash,left:this.three&&b?b.calls:undefined});this.ph=this.back[0];this.end=this.ph==='play'?1e9:this.t+this.back[1]+1.5;{const d=this.t-this.hold;this.tend+=d;this.wt+=d;if(this.bet){this.bet.end+=d;this.bet.at+=d}}for(const q of this.s)if(q&&q.bot){q.next=Math.max(q.next,this.t+2);if(q.acc)q.acc.at=Math.max(q.acc.at,this.t+2.5)}return}
  if(this.ph==='call'){const n=this.w.length,one=this.left.length<2,r=split(this.s.map((s,i)=>s&&{id:i,put:s.put||0,sc:s.fold?0:one?1:score(s.hand),out:s.fold}).filter(Boolean),this.dead||0,this.pot),win=this.s.map((s,i)=>r.win[i]||0),sh=n?win[this.w[0]]:0;this.s.forEach((s,i)=>{if(s)s.cash+=win[i]});this.pot=r.left;let ice=[],back=0;if(n===1){ice=this.ice;this.ice=[]}else if(this.hn>=HANDS){ice=this.ice;this.ice=[];back=1}const c=this.cheater!==null?this.s[this.cheater]:null;this.out({t:'pay',w:this.w,sh,win,cash:this.cash,pot:this.pot,ice,back,fold:this.left.length<2?1:0,rev:c?{s:c.i,k:c.k,used:c.used}:null,...this.away()});return this.over(6.5)}}
 // three cheats each: you hear how many of you did it. you don't hear who
 away(){if(!this.three)return{};let n=0;for(const s of this.s)if(s&&s.used){n++;s.got=(s.got||0)+1}return{n3:n}}
 over(s){this.ph='gap';this.end=this.t+s;if(this.hn>=HANDS)this.crown=1}}
