// the gun, and later the new cars, in a file of their own
import {Soup,emit,write,WHITE,W19,S,fl} from './soup.mjs';import {fbx} from '/home/claude/menace/tools/fbx.mjs';
const d='/tmp/assets/FreeAssetsByKenneyNLandQuaternius/FreeModels by Quaternius[Patreon]/FPS/Animated FPS Guns - Jun 2018/FBX/';
{const C={Magazine:[[30,30,33],S.METAL],Metal:[[62,64,70],S.METAL],Wood:[[72,44,27],0],Muzzle:[[20,20,22],S.METAL],'Material.003':[[90,92,98],S.METAL],DarkerMetal:[[44,46,51],S.METAL]},k=.222/974,fr=new Soup(),sl=new Soup();
 for(const q of fbx(d+'Pistol.fbx')){const[c,st]=C[q.m]||[[50,50,54],S.METAL],to=/DarkerMetal|Muzzle/.test(q.m)?sl:fr;for(let i=0;i<q.P.length;i+=3){const x=(q.P[i]+292)*k,y=(q.P[i+1]+40)*k,z=q.P[i+2]*k;to.v.push([z,y,-x,q.N[i+2],q.N[i+1],-q.N[i],...WHITE,...c,255,W19,st,0,0])}}
 emit('pistol',{all:{l:[[fl(fr),0]]},slide:{l:[[fl(sl),0]]}})}
// the rest of the rack, same free pack. each one is turned so the barrel points away from you and your hand sits at 0,0,0
const M=(c,st=S.METAL)=>[c,st],DK=M([24,24,27]),GM=M([64,66,72]),BR=M([170,112,40]),WD=[[74,40,22],0];
for(const[n,f,k,o,C,cut]of[['revolver','Revolver.fbx',.00030,[0,-95,322],{Metal:M([176,180,188]),Black:M([150,154,162]),Wood:WD},1],['smg','P90.fbx',.00046,[0,-78,-130],{'Material.001':M([38,40,45],0),'Material.004':M([30,31,35]),'Material.003':M([110,112,118])}],['shotgun','Shotgun.fbx',.00092,[0,-24,-62],{Black:WD,DarkMetal:GM,Barrels:M([46,48,54]),Trigger:DK,BulletRed:M([170,24,22],0),BulletYellow:BR}],['rifle','Rifle.fbx',.00092,[0,-8,238],{Black:GM,Metal:M([92,95,102]),LightWood:[[96,56,28],0],DarkWood:WD,Barrels:M([52,54,60]),BulletYellow:BR,BulletOrange:BR}]]){const s=new Soup();for(const q of fbx(d+f)){const[c,st]=C[q.m]||DK;if(cut&&/Bullet/.test(q.m))continue;for(let i=0;i<q.P.length;i+=9){if(cut&&[0,3,6].every(e=>q.P[i+e]>74))continue;for(let e=0;e<9;e+=3)s.v.push([(q.P[i+e]-o[0])*k,(q.P[i+e+1]-o[1])*k,(q.P[i+e+2]-o[2])*k,q.N[i+e],q.N[i+e+1],q.N[i+e+2],...WHITE,...c,255,W19,st,0,0])}}emit(n,{all:{l:[[fl(s),0]]}})}
if(process.argv[2]!=='guns')await import('./newcars.mjs').catch(e=>{console.log('no cars yet',e.stack);process.exit(1)});
write('site/data/extra');
