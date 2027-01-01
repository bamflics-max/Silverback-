# mend the low edge of the sunset where the photo had rooftops
from PIL import Image;import numpy as np
p='/home/claude/cash/src/k0.webp';a=np.asarray(Image.open(p).convert('RGB')).astype(float).copy();H,W=a.shape[:2];r=int(H*(1-11/90))
base=a[r-26:r].mean(0);k=np.ones(121)/121;sm=np.stack([np.convolve(np.concatenate([base[-60:,c],base[:,c],base[:60,c]]),k,'valid') for c in range(3)],1)
for i in range(W):
    u=i/W;e=min(1,max(0,min((u-.33)/.03,(.52-u)/.03)));e=max(e,min(1,max(0,min((u-.76)/.02,(.87-u)/.02))))
    if e<=0: continue
    for y in range(r-10,H):
        t=min(1,(y-r+10)/24);g=sm[i]*(1+.10*(y-r)/(H-r));a[y,i]=a[y,i]*(1-e*t)+g*e*t
o=Image.fromarray(np.clip(a,0,255).astype('uint8'));o.save('/home/claude/cash/site/data/k0.webp',quality=86);o.resize((1400,350)).save('/tmp/k0.png')
