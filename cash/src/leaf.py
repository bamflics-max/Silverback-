# leaves keep their colour out past the edge, so they don't go black from far away
from PIL import Image,ImageFilter;import numpy as np
P='/tmp/palm/';o=Image.new('RGBA',(1024,1024))
for f,x,y in[('PalmTree_Leaves',0,0),('PalmTree_Trunk',512,0),('Bush_Leaves',0,512),('Flowers',512,512)]:
    Image.MAX_IMAGE_PIXELS=None;a=np.asarray(Image.open(P+f+'.png').convert('RGBA').resize((1024,1024),Image.LANCZOS)).astype(float);al=a[...,3:]/255;m=(a[...,:3]*al).sum((0,1))/max(1,al.sum())
    c=a[...,:3]*al;w=al.copy();
    for r in(4,16,48):
        cb=np.asarray(Image.fromarray(np.clip(c,0,255).astype('uint8')).filter(ImageFilter.BoxBlur(r))).astype(float);wb=np.asarray(Image.fromarray((w[...,0]*255).astype('uint8')).filter(ImageFilter.BoxBlur(r))).astype(float)[...,None]/255;k=(w<.5)&(wb>.02);q=cb/np.maximum(wb,.02);c=np.where(k,q,c);w=np.where(k,1.,w)
    rgb=np.where(w>.5,np.where(al>.5,a[...,:3],c),m)
    if f=='Bush_Leaves':rgb*=np.array([.62,.62,.7])
    im=Image.fromarray(np.dstack([np.clip(rgb,0,255),a[...,3]]).astype('uint8'),'RGBA');z=np.asarray(im).reshape(512,2,512,2,4).astype(float).mean((1,3));o.paste(Image.fromarray(z.round().astype('uint8'),'RGBA'),(x,y))
o.save('/home/claude/cash/site/data/tex/13.webp',quality=82,alpha_quality=92,exact=True,method=6)
