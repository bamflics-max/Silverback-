from PIL import Image,ImageDraw,ImageFont
import json,os,numpy as np
A='/tmp/assets/';O='/home/claude/menace/site/data/tex/';T=A+'cars/textures_hd/'
B=json.load(open('/home/claude/menace/site/data/bits.json'))
C=['street_coupe_dengo','street_wagon_rapadura','street_hatchback_bombom','rally_sedan_decano','rally_van_correio','rally_exotic_vibora']
def body(n): return Image.open(T+n+'_body.webp').convert('RGB').resize((512,512),Image.LANCZOS)
s=Image.new('RGB',(1024,1024))
for i in range(4): s.paste(body(C[i]),((i%2)*512,(i//2)*512))
s.save(O+'13.webp',quality=86,method=6)
s=Image.new('RGB',(1024,1024));s.paste(body(C[4]),(0,0));s.paste(body(C[5]),(512,0))
k=[os.path.join(r,f) for r,_,fs in os.walk(A+'kcity') for f in fs if f=='citybits_texture.png'][0];s.paste(Image.open(k).convert('RGB').resize((512,512),Image.LANCZOS),(0,512))
for i,n in enumerate(C): s.paste(Image.open(T+n+'_wheel.webp').convert('RGB').resize((128,64),Image.LANCZOS),(512+(i%4)*128,512+(i//4)*64))
d=ImageDraw.Draw(s)
for h,(u,v) in B['sw'].items(): x,y=int(u*1024)-16,int(v*1024)-16;d.rectangle([x,y,x+31,y+31],fill=h)
s.save(O+'14.webp',lossless=True)
L=A+'tilakverse-assets/quaternius/stylized-nature-megakit/glTF/'
s=Image.new('RGBA',(1024,1024),(60,90,40,0))
for i,f in enumerate(['Leaves_NormalTree_C.png','Leaves_TwistedTree_C.png']):
    m=Image.open(L+f).convert('RGBA').resize((512,512),Image.LANCZOS);a=np.asarray(m).copy();print(f,a[a[...,3]>128][:,:3].mean(0))
    c=a[a[...,3]>200][:,:3].mean(0).astype(np.uint8);a[a[...,3]<8,:3]=c;s.paste(Image.fromarray(a),(i*512,0))
s.save(O+'10.webp',quality=88,method=6,exact=True)
import glob
def find(n): return glob.glob(A+'KayKit-*/**/'+n,recursive=True)
s=Image.new('RGB',(1024,1024),(90,90,90))
for i,n in enumerate(['restaurantbits_texture.png','barbarian_texture.png','mage_texture.png','knight_texture.png']):
    f=find(n)
    if f: s.paste(Image.open(f[0]).convert('RGB').resize((512,512),Image.LANCZOS),((i%2)*512,(i//2)*512))
    else: print('missing',n)
s.save(O+'15.webp',quality=90,method=6)
print({f:os.path.getsize(O+f)//1024 for f in sorted(os.listdir(O))})
for i in range(3): m=Image.open(f'{A}ape_{i}.png');print(i,m.size,m.mode)
