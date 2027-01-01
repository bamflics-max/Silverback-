// the gun, and later the new cars, in a file of their own
import {Soup,emit,write,WHITE,W19,S,fl} from './soup.mjs';import {fbx} from '/home/claude/menace/tools/fbx.mjs';
const d='/tmp/assets/FreeAssetsByKenneyNLandQuaternius/FreeModels by Quaternius[Patreon]/FPS/Animated FPS Guns - Jun 2018/FBX/';
{const C={Magazine:[[30,30,33],S.METAL],Metal:[[62,64,70],S.METAL],Wood:[[72,44,27],0],Muzzle:[[20,20,22],S.METAL],'Material.003':[[90,92,98],S.METAL],DarkerMetal:[[44,46,51],S.METAL]},k=.222/974,fr=new Soup(),sl=new Soup();
 for(const q of fbx(d+'Pistol.fbx')){const[c,st]=C[q.m]||[[50,50,54],S.METAL],to=/DarkerMetal|Muzzle/.test(q.m)?sl:fr;for(let i=0;i<q.P.length;i+=3){const x=(q.P[i]+292)*k,y=(q.P[i+1]+40)*k,z=q.P[i+2]*k;to.v.push([z,y,-x,q.N[i+2],q.N[i+1],-q.N[i],...WHITE,...c,255,W19,st,0,0])}}
 emit('pistol',{all:{l:[[fl(fr),0]]},slide:{l:[[fl(sl),0]]}})}
if(process.argv[2]!=='guns')await import('./newcars.mjs').catch(e=>{console.log('no cars yet',e.stack);process.exit(1)});
write('site/data/extra');
