// what you own, saved on your headset
const KEY='sleeve.v1';export const st={cash:10000,fans:0,best:0,tip:0,fx:99,lv:1,tk:{},h:{},ice:[]};
// coming from another address with your stuff: it's in the link. it never replaces a save that's already here
try{const m=location.hash.match(/^#s=([\w-]+)$/);if(m){const d=JSON.parse(atob(m[1].replace(/-/g,'+').replace(/_/g,'/'))),h=JSON.parse(localStorage.getItem(KEY)||'null');if(d&&typeof d==='object'&&(!h||!(h.ice||[]).length&&(h.bank||0)<=(d.bank||0)))localStorage.setItem(KEY,JSON.stringify(d));history.replaceState(null,'',location.pathname)}}catch(e){}
try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s)Object.assign(st,s)}catch(e){}
export const pack=()=>btoa(JSON.stringify(st)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
let t=0;export const save=()=>{clearTimeout(t);t=setTimeout(()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}},250)};
export const wipe=()=>{try{localStorage.removeItem(KEY)}catch(e){}};
export const money=n=>'$'+Math.round(n).toLocaleString('en-US'),short=n=>n>=1e6?(n/1e6).toFixed(n>=1e7?0:1)+'M':n>=1e4?(n/1e3).toFixed(0)+'K':Math.round(n).toLocaleString('en-US');
export const HOOK={cash:null};
export function give(n){st.cash=Math.max(0,Math.round(st.cash+n));save();HOOK.cash&&HOOK.cash(n)}
export function fans(n){st.fans+=Math.round(n);save()}
