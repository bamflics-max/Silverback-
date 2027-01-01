# hats and capes: four hats made with Higgsfield, the rest from KayKit's Adventurers (CC0) -> one small file, sat on the ape's head
import json,struct,io,math,sys
import numpy as np
from PIL import Image
R='/tmp/assets/KayKit-Character-Pack-Adventures-1.0/addons/kaykit_character_pack_adventures/Characters/gltf/'
j=json.load(open('site/data/ape.json'));b=open('site/data/ape.bin','rb').read();nv=j['nv'];P=np.frombuffer(b,np.float32,nv*3,j['at'][0]).reshape(-1,3);J=np.frombuffer(b,np.uint8,nv*4,j['at'][3]).reshape(-1,4);W=np.frombuffer(b,np.uint8,nv*4,j['at'][4]).reshape(-1,4)/255.;T=np.frombuffer(b,np.uint8,nv,j['at'][5])
hd=((J==3)*W).sum(1)>.6
if len(sys.argv)>1:
    for y in np.arange(1.8,2.9,.1):
        s=P[hd&(T!=1)&(abs(P[:,1]-y)<.07)]
        if len(s):print(round(y,2),len(s),s.min(0).round(2),s.max(0).round(2))
    print('torso',P[((J==1)*W).sum(1)>.5].min(0),P[((J==1)*W).sum(1)>.5].max(0))
def glb(f,node):
    d=open(R+f+'.glb','rb').read();n=struct.unpack('<I',d[12:16])[0];g=json.loads(d[20:20+n]);B=d[28+n:]
    def acc(i):
        a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];c={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']];t={5126:np.float32,5125:np.uint32,5123:np.uint16}[a['componentType']];o=v.get('byteOffset',0)+a.get('byteOffset',0);assert not v.get('byteStride') or v['byteStride']==c*np.dtype(t).itemsize;return np.frombuffer(B,t,a['count']*c,o).reshape(-1,c)
    nd=[x for x in g['nodes'] if x['name']==node][0];p=g['meshes'][nd['mesh']]['primitives'][0];V=acc(p['attributes']['POSITION']);U=acc(p['attributes']['TEXCOORD_0']);I=acc(p['indices']).reshape(-1,3);im=g['images'][g['textures'][g['materials'][p['material']]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']];v=g['bufferViews'][im['bufferView']];T=np.asarray(Image.open(io.BytesIO(B[v.get('byteOffset',0):][:v['byteLength']])).convert('RGB'));H,Wd,_=T.shape
    uv=U[I].mean(1);c=T[(uv[:,1]%1*H).astype(int)%H,(uv[:,0]%1*Wd).astype(int)%Wd]/255.;return V[I].astype(float),c,[nd.get('translation'),nd.get('rotation')]
out=[]
def add(name,tri,col,joint,tint=None):   # tri: n,3,3 in the ape's own resting space, colours per triangle
    n=np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]);n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9);out.append((name,tri,np.repeat(n[:,None],3,1),np.repeat((np.asarray(col)**2.2)[:,None],3,1),joint,np.repeat((np.zeros(len(tri)) if tint is None else tint)[:,None],3,1)));print(name,len(tri),tri.min((0,1)).round(2),tri.max((0,1)).round(2))
hx=lambda h:np.array([int(h[i:i+2],16)/255 for i in(1,3,5)])
H={(round(h['x'],1),round(h['z'],1)):h for h in json.load(open('assets/hats5.json'))}
def higgs(k,turn,sc,at,tilt=0):   # turn: which way its front points before it's turned to +x
    h=H[k];V=np.array(h['p']).reshape(-1,3)/5000.;t=V[np.array(h['i']).reshape(-1,3)];t=t-[0,V[:,1].min(),0];raw=t.copy()
    c,s=math.cos(turn),math.sin(turn);t=np.stack([t[...,0]*c+t[...,2]*s,t[...,1],-t[...,0]*s+t[...,2]*c],-1)*sc
    c,s=math.cos(tilt),math.sin(tilt);t=np.stack([t[...,0]*c-t[...,1]*s,t[...,0]*s+t[...,1]*c,t[...,2]],-1);return t+at,raw
N=lambda n,c:np.repeat(hx(c)[None],n,0)
def mid(r):return r.mean(1)
q=math.pi/2
# party hat: stripes going round it, pom pom on top
t,r=higgs((-.3,-.4),0,10.4,[.18,2.52,0],.10);m=mid(r);a=np.arctan2(m[:,2],m[:,0])/(2*math.pi);c=np.where((((m[:,1]*19+a)%1)<.42)[:,None],hx('#f4c52f'),hx('#129aa0'));c=np.where((m[:,1]>.140)[:,None],hx('#f6cf3c'),c);add('party',t,c,3)
# cap: front was -z
t,r=higgs((.3,-.3),-q,10.6,[.34,2.26,0],.06);m=mid(r);br=m[:,2]<-.052;c=np.where(br[:,None],hx('#dedede'),hx('#ffffff'));add('cap',t,c,3,np.ones(len(t)))
# cowboy and top hat
t,r=higgs((0,.3),-q,8.6,[.26,2.22,0],.05);m=mid(r);rad=np.hypot(m[:,0],m[:,2]);band=(m[:,1]>.030)&(m[:,1]<.052)&(rad<.088);c=np.where(band[:,None],hx('#3b2417'),hx('#8a5a34'));add('cowboy',t,c,3)
t,r=higgs((-.3,.3),0,9.4,[.16,2.32,0],.07);m=mid(r);rad=np.hypot(m[:,0],m[:,2]);band=(m[:,1]>.012)&(m[:,1]<.042)&(rad<.096);c=np.where(band[:,None],hx('#8f1f28'),hx('#1b1c21'));add('tophat',t,c,3)
for f,nd,nm,sc,at in(('Mage','Mage_Hat','wizard',2.05,[.2,2.05,0]),('Knight','Knight_Helmet','knight',1.95,[.12,1.72,0]),('Barbarian','Barbarian_Hat','bear',1.95,[.12,1.95,0])):
    V,c,tr=glb(f,nd);print(nm,'raw',V.min((0,1)).round(2),V.max((0,1)).round(2),tr);cy=V[...,1].min();t=np.stack([V[...,2],V[...,1]-cy,-V[...,0]],-1)*sc+at;add(nm,t,c,3)
for f,nd,nm in(('Knight','Knight_Cape','cape'),):
    V,c,tr=glb(f,nd);print(nm,'raw',V.min((0,1)).round(2),V.max((0,1)).round(2),tr);y1=V[...,1].max();t=np.stack([V[...,2]*1.3-.58-(y1-V[...,1])*.62,(V[...,1]-y1)*2.5+.95,-V[...,0]*(1.9+(y1-V[...,1])*.9)],-1);add(nm,t,np.ones_like(c),1,np.ones(len(t)))
meta=[];P0=[];N0=[];C0=[];o=0
for nm,t,n,c,jt,ti in out:
    meta.append([nm,o,len(t)*3,jt]);o+=len(t)*3;P0.append(t.reshape(-1,3));N0.append(n.reshape(-1,3));C0.append(np.concatenate([np.clip(c.reshape(-1,3),0,1),ti.reshape(-1,1)],1))
P0=np.concatenate(P0);N0=np.concatenate(N0);C0=np.concatenate(C0);print(P0.shape)
blob=(P0*1000).round().astype(np.int16).tobytes();blob+=b'\0'*(-len(blob)%4);a1=len(blob);blob+=np.concatenate([(N0*127).round().astype(np.int8),np.zeros((len(N0),1),np.int8)],1).tobytes();a2=len(blob);blob+=(C0*255).round().astype(np.uint8).tobytes()
open('site/data/hats.bin','wb').write(blob);json.dump({'n':len(P0),'at':[0,a1,a2],'hats':meta},open('site/data/hats.json','w'));print(len(blob)//1024,'KB')
