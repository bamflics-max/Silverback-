# the new cars' skins: alpha says where the owner's paint goes (255 paint, 0 as drawn)
import numpy as np
from PIL import Image,ImageFilter
S=1024
def blur(a,r):return np.asarray(Image.fromarray(np.clip(a,0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(r))).astype(float)
def skin(n,rust=False,light=0,lo=.14,hi=.30):
    a=np.asarray(Image.open(f'/home/claude/cash/src/gen/{n}.webp').convert('RGB').resize((S,S),Image.LANCZOS)).astype(float);R,G,B=a[...,0],a[...,1],a[...,2]
    g=(G-np.maximum(R,B))/np.maximum(G,30);al=np.clip((g-lo)/(hi-lo),0,1);lum=a@np.array([.3,.59,.11])
    # keep only the crisp dark lines between panels, not the picture's own shading
    d=np.clip(lum/np.maximum(blur(lum,14),1),.0,1);line=np.clip((d-.55)/.35,0,1);rgb=np.where((al>.5)[...,None],255*(.30+.70*line)[...,None],a)
    sat=(a.max(2)-a.min(2));dark=al<.5;k=np.clip(a*1.0,0,255);gray=dark&(sat<46)
    rgb=np.where(gray[...,None],np.repeat(np.clip(lum*(1.0+light),0,255)[...,None],3,2),rgb)
    al=np.asarray(Image.fromarray((al*255).astype('uint8')).filter(ImageFilter.MedianFilter(5))).astype(float)/255
    if rust:
        r=np.random.default_rng(7);N=lambda q:np.asarray(Image.fromarray((r.random((q,q))*255).astype('uint8')).resize((S,S),Image.BICUBIC)).astype(float)/255
        n1,n2,n3=N(22),N(70),N(260);q=n1*.52+n2*.33+n3*.15;m=(q>.615)&(al>.6);e=(q>.585)&(al>.6)&~m;c=np.stack([104+74*n2,52+34*n3,28+18*n3],2);rgb=np.where(m[...,None],c,rgb);al=np.where(m,0,al);rgb=np.where(e[...,None],rgb*.55,rgb)
        sc=(N(400)>.86)&(al>.6);rgb=np.where(sc[...,None],rgb*.72,rgb)
    return Image.fromarray(np.dstack([np.clip(rgb,0,255),al*255]).astype('uint8'),'RGBA')
for i,(n,o) in {14:('lux',dict(lo=.05,hi=.13)),22:('hyp',dict(lo=.07,hi=.16)),23:('suv',{}),24:('mus',{}),25:('mus',dict(rust=True))}.items():
    im=skin(n,**o);im.save(f'/home/claude/cash/site/data/tex/{i}.webp',quality=88,exact=True,method=5);print(i,n)
s=Image.new('RGB',(1600,800))
for j,i in enumerate([14,22,23,25]):
    a=np.asarray(Image.open(f'/home/claude/cash/site/data/tex/{i}.webp')).astype(float);al=a[...,3:]/255;o=a[...,:3]*(1-al)+a[...,:3]/255*np.array([150,30,200.])*al;s.paste(Image.fromarray(o.astype('uint8')).resize((400,400)),((j%4)*400,0));s.paste(Image.fromarray(a[...,3].astype('uint8')).convert('RGB').resize((400,400)),((j%4)*400,400))
s.save('/home/claude/cash/t/skins.png')
