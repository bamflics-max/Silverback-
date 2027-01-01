// what you own, saved on your headset
const KEY='allcash.v1';export const st={cash:0,fans:12,cars:[{n:'rastro',paint:'primer',trim:.03}],cur:0,shops:{},gems:{},pent:false,jobs:{},goal:0,best:0,banked:0,songs:0};
try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s)Object.assign(st,s)}catch(e){}
let t=0;export const save=()=>{clearTimeout(t);t=setTimeout(()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}},250)};
export const wipe=()=>{try{localStorage.removeItem(KEY)}catch(e){}};
export const money=n=>'$'+Math.round(n).toLocaleString('en-US'),short=n=>n>=1e6?(n/1e6).toFixed(n>=1e7?0:1)+'M':n>=1e4?(n/1e3).toFixed(0)+'K':Math.round(n).toLocaleString('en-US');
export const HOOK={cash:null};
export function give(n){st.cash=Math.max(0,Math.round(st.cash+n));save();HOOK.cash&&HOOK.cash(n)}
export function fans(n){st.fans+=Math.round(n);save()}
