// the big table: five seats, one deck, and every hand somebody might be told to cheat. nothing in here draws anything
const rnd=(a=1,b=0)=>b+Math.random()*(a-b),pick=a=>a[Math.random()*a.length|0];
export const rank=i=>i%13+1,val=i=>{const r=rank(i);return r===1?11:Math.min(10,r)},total=l=>{let t=0,a=0;for(const c of l){t+=val(c);if(rank(c)===1)a++}while(t>21&&a){t-=10;a--}return t},score=l=>{const t=total(l);return t>21?0:t};
export const USES={sleeve:1,ink:4,xray:9,sticky:1,swap:1,dark:1},UP=[1,1,1,2,2,2,2,4,4,4],HANDS=10,START=10000,PLAY=40,CALL=8;
// how likely somebody who's looking right at you is to say something
const LOUD={sleeve:.30,ink:.12,xray:.20,sticky:.38,swap:.38};
export class Game{
 constructor(out,o={}){this.out=out;this.sees=o.sees||(()=>.5);this.prize=o.prize||(()=>null);this.match=o.match||(id=>id);this.ice=[];this.s=Array(5).fill(null);this.t=0;this.ph='wait';this.end=2.5;this.hn=0;this.pot=0;this.ante=1000;this.deck=[];this.bag=[];this.last=-1;this.n=0}
 get cash(){return this.s.map(s=>s?s.cash:0)}
 put(i,d){const o=this.s[i];this.s[i]=Object.assign({cash:o?o.cash:START,hand:o?o.hand:[],done:o?o.done:this.ph!=='play',k:o?o.k:null,uses:o?o.uses:0,used:o?o.used:0,slv:o?o.slv:null,blocked:0,dk:0},d,{i});if(d.bot)this.think(this.s[i]);this.out({t:'seat',s:i,d:this.info(i)})}
 info(i){const s=this.s[i];return s&&{n:s.n,bot:s.bot||null,look:s.look||null,cash:s.cash,pid:s.pid||null}}
 snap(i){const s=this.s[i];return{t:'snap',you:i,seats:this.s.map((_,k)=>this.info(k)),ph:this.ph,left:Math.max(0,this.end-this.t),hn:this.hn,ante:this.ante,pot:this.pot,hands:this.s.map(s=>s?s.hand:[]),done:this.s.map(s=>s?s.done?1:0:0),ice:this.ice,role:s&&{k:s.k,uses:s.uses,slv:s.slv}}}
 think(b){b.th=(b.brain||16)+pick([-1,0,0,0,1]);b.next=this.t+(this.ph==='play'?rnd(3,1):rnd(7,3.6));b.ca=this.t+rnd(15,5);b.acc=null;b.gr=0;b.mt=null}
 /* ---------- a hand ---------- */
 start(){if(this.hn>=HANDS){this.hn=0;for(const s of this.s)if(s)s.cash=START}this.hn++;this.ante=1000*UP[this.hn-1];const L=this.s.filter(Boolean),help=[];for(const s of L){if(s.cash<this.ante){s.cash+=this.ante*3;help.push(s.i)}s.cash-=this.ante;this.pot+=this.ante;Object.assign(s,{hand:[],done:false,k:null,uses:0,used:0,slv:null,blocked:0,dk:0})}
  const d=[...Array(52).keys()];for(let i=51;i>0;i--){const j=Math.random()*(i+1)|0;[d[i],d[j]]=[d[j],d[i]]}this.deck=d;this.cheater=null;
  if(Math.random()>.2){let c=pick(L);if(c.i===this.last)c=pick(L);this.last=c.i;this.cheater=c.i;if(!this.bag.length)this.bag=Object.keys(USES).sort(()=>Math.random()-.5);c.k=this.bag.pop();c.uses=USES[c.k];if(c.k==='sleeve'){const q=d.findIndex(i=>rank(i)===1);c.slv=d.splice(q,1)[0]}}else this.last=-1;
  for(let r=0;r<2;r++)for(const s of L)s.hand.push(d.pop());this.ph='play';this.end=this.t+PLAY+3;this.out({t:'hand',hn:this.hn,ante:this.ante,pot:this.pot,cash:this.cash,help,hands:this.s.map(s=>s?s.hand.slice():[])});for(const s of L){this.out({t:'role',k:s.k,uses:s.uses,slv:s.slv},s.i);if(s.bot)this.think(s)}}
 free(){return this.deck.filter(c=>!this.s.some(s=>s&&(s.hand.includes(c)||s.slv===c)))}
 /* ---------- what anybody can do ---------- */
 act(i,a){const s=this.s[i];if(!s)return;const live=this.ph==='play'&&!s.done;
  if(a.a==='hit'){if(!live||score(s.hand)===0||s.hand.length>=7)return;const c=this.deck.pop();if(c===undefined)return;s.hand.push(c);this.out({t:'hit',s:i,c})}
  else if(a.a==='done'){if(!live)return;s.done=true;this.out({t:'done',s:i});if(this.s.every(q=>!q||q.done))this.end=Math.min(this.end,this.t+1.1)}
  else if(a.a==='cheat'){if(live&&s.k===a.k&&s.uses>0)this.cheat(s,a)}
  else if(a.a==='ice'){if(!live||typeof a.id!=='string'||this.ice.filter(q=>q.s===i).length>=3)return;this.ice.push({s:i,id:a.id});this.out({t:'ice',s:i,id:a.id});
   // somebody who works here always covers it, so there's something to win
   if(!s.bot){const l=this.s.filter(b=>b&&b.bot&&!b.mt).sort(()=>Math.random()-.5);l.forEach((b,k)=>{if(k&&Math.random()>.22)return;b.mt={at:this.t+rnd(3,1.1)+k*.8,id:this.match(a.id)}})}}
  else if(a.a==='glow'){if(s.k!=='xray'||!live&&a.on)return;if(a.on)s.used=1;this.out({t:'glow',s:i,on:a.on?1:0});if(a.on)this.noticed(s,'xray')}
  else if(a.a==='grab'){if(this.t>s.dk||this.ph!=='play')return;if(a.who<0){if(this.pot<this.ante)return;this.pot-=this.ante}else{const q=this.s[a.who];if(!q||q===s||q.cash<this.ante)return;q.cash-=this.ante}s.cash+=this.ante;this.out({t:'grab',s:i,who:a.who,cash:this.cash,pot:this.pot})}
  else if(a.a==='accuse'){const w=this.s[a.who];if(!w||w===s||s.blocked||!['play','show','call'].includes(this.ph))return;this.back=[this.ph,Math.max(3,this.end-this.t)];this.by=i;this.who=a.who;this.ph='trial';this.end=this.t+3.1;this.out({t:'accuse',by:i,who:a.who})}}
 cheat(s,a){const h=s.hand,w=this.s[a.who],E={t:'cheat',s:s.i,k:s.k};
  if(s.k==='sleeve'){const q=h.indexOf(a.o);if(q<0||s.slv===null)return;E.o=a.o;E.c=h[q]=s.slv;s.slv=null}
  else if(s.k==='ink'){const t=total(h);if(t>=21)return;let b=null;for(const c of h)for(const d of this.free())if(total([...h.filter(x=>x!==c),d])===t+1){const q=(d/13|0)===(c/13|0)?0:2;if(!b||q<b.q)b={c,d,q}}if(!b)return;h[h.indexOf(b.c)]=b.d;this.deck.splice(this.deck.indexOf(b.d),1);this.deck.unshift(b.c);E.o=b.c;E.c=b.d}
  else if(s.k==='sticky'){if(!w||w===s)return;E.who=w.i;E.w=a.w;if(a.w==='cash'){const f=Math.min(w.cash,this.ante*2);w.cash-=f;s.cash+=f;E.f=f}else{let b=null;for(const c of w.hand)for(const m of h){const v=score([...h.filter(x=>x!==m),c]);if(!b||v>b.v)b={c,m,v}}if(!b)return;h[h.indexOf(b.m)]=b.c;w.hand[w.hand.indexOf(b.c)]=b.m;E.o=b.m;E.c=b.c}E.cash=this.cash}
  else if(s.k==='swap'){if(!w||w===s)return;E.who=w.i;const q=s.hand;s.hand=w.hand;w.hand=q;E.h=[s.hand.slice(),w.hand.slice()]}
  else if(s.k==='dark'){s.dk=this.t+5.4;s.uses--;s.used=1;this.out({t:'dark'});for(const b of this.s)if(b&&b.bot&&b!==s&&Math.random()<.09)b.acc={at:this.t+rnd(9,6.5),who:this.anybody(b)};return}
  else return;s.uses--;s.used=1;this.out(E);this.noticed(s,s.k,a.who)}
 anybody(b){return pick(this.s.filter(q=>q&&q!==b)).i}
 noticed(s,k,victim){for(const b of this.s){if(!b||!b.bot||b===s||b.acc||b.blocked)continue;const p=LOUD[k]*this.sees(b.i,s.i)+(victim===b.i?.28:0);if(Math.random()<p)b.acc={at:this.t+rnd(2.6,.9),who:s.i}}}
 /* ---------- the ones nobody's playing ---------- */
 brain(b){if(b.mt&&this.t>b.mt.at){const id=b.mt.id;b.mt=null;if(this.ph==='play'){this.ice.push({s:b.i,id});this.out({t:'ice',s:b.i,id})}}if(b.acc&&this.t>b.acc.at){const w=b.acc.who;b.acc=null;if(!b.blocked)return this.act(b.i,{a:'accuse',who:w})}if(this.ph!=='play'||b.done)return;
  if(b.dk>this.t&&this.t>b.gr){b.gr=this.t+rnd(1.7,1.0);const l=this.s.filter(q=>q&&q!==b&&q.cash>=this.ante);this.act(b.i,{a:'grab',who:Math.random()<.3?-1:l.length?pick(l).i:-1});return}
  if(b.k&&b.uses>0&&this.t>b.ca){const h=b.hand,t=total(h);b.ca=this.t+rnd(5,2);
   if(b.k==='sleeve'){let o=null,v=score(h);for(const c of h){const q=score(h.map(x=>x===c?b.slv:x));if(q>v){v=q;o=c}}if(o!==null)this.act(b.i,{a:'cheat',k:'sleeve',o})}
   else if(b.k==='ink'){if(t<21&&t>12)this.act(b.i,{a:'cheat',k:'ink'})}
   else if(b.k==='xray'){b.ca=1e9;this.act(b.i,{a:'glow',on:1});b.off=this.t+2.4}
   else if(b.k==='dark')this.act(b.i,{a:'cheat',k:'dark'});
   else if(t<20){const l=this.s.filter(q=>q&&q!==b&&q.hand.length),w=b.k==='swap'?l.filter(q=>q.done):l;if(w.length)this.act(b.i,{a:'cheat',k:b.k,who:pick(w).i,w:Math.random()<.35?'cash':'card'})}return}
  if(b.off&&this.t>b.off){b.off=0;this.act(b.i,{a:'glow',on:0})}
  if(this.t<b.next)return;b.next=this.t+rnd(4.2,1.5);if(b.k&&b.uses>0&&b.k!=='xray'&&b.ca<1e8&&this.end-this.t>14)return;const t=total(b.hand);if(t<b.th&&t>0)this.act(b.i,{a:'hit'});else if(!b.off)this.act(b.i,{a:'done'})}
 /* ---------- time ---------- */
 tick(dt){this.t+=dt;for(const b of this.s)if(b&&b.bot)this.brain(b);if(this.t<this.end)return;
  if(this.ph==='wait'||this.ph==='gap'){if(this.crown){const w=this.s.filter(Boolean).sort((a,b)=>b.cash-a.cash)[0];this.crown=0;this.end=this.t+9;this.out({t:'crown',s:w.i,prize:this.prize(),cash:this.cash});return}return this.start()}
  if(this.ph==='play'){for(const s of this.s)if(s&&!s.done){s.done=true;this.out({t:'done',s:s.i})}this.ph='show';this.end=this.t+2.6;this.out({t:'show',hands:this.s.map(s=>s?s.hand.slice():[])});return}
  if(this.ph==='show'){this.ph='call';this.end=this.t+CALL;const hi=Math.max(...this.s.map(s=>s?score(s.hand):0));this.w=hi?this.s.filter(s=>s&&score(s.hand)===hi).map(s=>s.i):[];this.out({t:'call',w:this.w,hi,sec:CALL});for(const b of this.s)if(b&&b.bot&&!b.blocked&&!b.acc){const c=this.cheater!==null&&this.s[this.cheater];if(c&&c!==b&&c.used&&Math.random()<(this.w.includes(c.i)?.09:.03))b.acc={at:this.t+rnd(6,2),who:c.i};else if(Math.random()<.035)b.acc={at:this.t+rnd(6,2),who:this.anybody(b)}}return}
  if(this.ph==='trial'){const w=this.s[this.who],b=this.s[this.by];if(w&&b&&w.used){let got=0;const fine=this.ante;for(const q of this.s)if(q&&q!==w){const f=Math.min(fine,w.cash);w.cash-=f;q.cash+=f;got+=f}b.cash+=this.pot;const p=this.pot,ice=this.ice;this.pot=0;this.ice=[];this.out({t:'verdict',by:this.by,who:this.who,ok:1,k:w.k,got:p,fine,cash:this.cash,ice});return this.over(6)}
   let f=0;if(w&&b){f=Math.min(b.cash,this.ante*2);b.cash-=f;w.cash+=f;b.blocked=1}this.out({t:'verdict',by:this.by,who:this.who,ok:0,f,cash:this.cash});this.ph=this.back[0];this.end=this.t+this.back[1]+1.5;for(const q of this.s)if(q&&q.bot){q.next=Math.max(q.next,this.t+2);if(q.acc)q.acc.at=Math.max(q.acc.at,this.t+2.5)}return}
  if(this.ph==='call'){const n=this.w.length,sh=n?Math.floor(this.pot/n/100)*100:0;for(const i of this.w)if(this.s[i])this.s[i].cash+=sh;if(n)this.pot=0;let ice=[],back=0;if(n===1){ice=this.ice;this.ice=[]}else if(this.hn>=HANDS){ice=this.ice;this.ice=[];back=1}const c=this.cheater!==null?this.s[this.cheater]:null;this.out({t:'pay',w:this.w,sh,cash:this.cash,pot:this.pot,ice,back,rev:c?{s:c.i,k:c.k,used:c.used}:null});return this.over(6.5)}}
 over(s){this.ph='gap';this.end=this.t+s;if(this.hn>=HANDS)this.crown=1}}
