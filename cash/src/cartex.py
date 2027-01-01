# paint textures for the cars: alpha says how much of the owner's paint shows (255 = paint, 128 = second colour, 0 = as drawn)
from PIL import Image,ImageDraw,ImageFilter
import numpy as np
D='/tmp/assets/cars/textures_hd/';S=2048;Q=S/700
def load(n):return np.asarray(Image.open(D+n+'_body.webp').convert('RGB')).astype(int)
def make(n,modern=False,clean=True,two=None,rust=False,gr=None,er=()):
    a=load(n);flat=a.reshape(-1,3);u,c=np.unique(flat//8,axis=0,return_counts=True);pc=u[c.argmax()]*8+4
    d=np.abs(a-pc).sum(2);lum=a@np.array([.3,.59,.11]);y=np.arange(S)[:,None]/S;x=np.arange(S)[None,:]/S
    paint=d<70;pl=pc@np.array([.3,.59,.11]);dark=lum<min(62,.48*pl)
    side=(y>.25)
    if clean: paint=np.where(side&~dark,True,paint)
    al=np.where(paint,255,0).astype(float);rgb=np.where(paint[...,None],255,a).astype(float)
    sh=np.clip(lum/max(1,(pc@np.array([.3,.59,.11]))),.0,1.);
    # soft panel lines: thin dark lines on paint become a darker paint rather than black
    thin=dark&side;big=np.asarray(Image.fromarray((thin*255).astype('uint8')).filter(ImageFilter.MinFilter(25)).filter(ImageFilter.MaxFilter(25)))>128
    line=thin&~big&~((y>.71)&(y<.75))&~(y>.96);al=np.where(line,255,al);rgb=np.where(line[...,None],46,rgb)
    if modern:   # long rub strips down the side go back to being paint, just a touch darker
        hz=np.asarray(Image.fromarray((line*255).astype('uint8')).resize((S//16,S),Image.BOX).filter(ImageFilter.Kernel((5,5),[0]*10+[1]*5+[0]*10,5)).resize((S,S),Image.NEAREST))>90;rgb=np.where((line&hz)[...,None],196,rgb)
    for ex,ey,rx,ry in er:
        q=((np.arange(S)[None,:]/4-ex)/rx)**2+((np.arange(S)[:,None]/4-ey)/ry)**2<1;al=np.where(q,255,al);rgb=np.where(q[...,None],255,rgb)
    im=Image.fromarray(np.dstack([np.clip(rgb,0,255),al]).astype('uint8'),'RGBA');g=ImageDraw.Draw(im)
    def box(l,t,r,b,c,rad=8):g.rounded_rectangle([l*Q,t*Q,r*Q,b*Q],rad*Q,fill=c)
    K=(14,15,18,0);CH=(205,210,220,0)
    if modern:
        nz=~paint&~dark|(~paint&(y<.215))
        f=(~paint)&(y<.212)&(x<.47)&(y>.11);ys,xs=np.where(f)
        if len(xs):
            l,r,t,b=xs.min()/Q,xs.max()/Q,ys.min()/Q,ys.max()/Q;g.rectangle([(l-6)*Q,(t-4)*Q,(r+6)*Q,(b+3)*Q],fill=(255,255,255,255));box(l-3,t,r+3,t+(b-t)*.62,K,9)
            if gr=='slats':
                m=(l+r)/2;w=(r-l)*.20;box(m-w,t-6,m+w,b+1,CH,5)
                for i in range(15):
                    q=m-w+4+i*(2*w-8)/14;g.rectangle([(q-1.1)*Q,(t-2)*Q,(q+1.1)*Q,(b-3)*Q],fill=K)
            elif gr=='hex':
                for i in range(9):
                    for j in range(3):
                        q=l+(r-l)*(.22+.07*i+(j%2)*.035);g.ellipse([(q-3)*Q,(t+5+j*7)*Q,(q+3)*Q,(t+9+j*7)*Q],fill=(38,40,46,0))
        f=(~paint)&(y<.20)&(x>.5)&(y>.08);ys,xs=np.where(f)
        if len(xs):
            l,r,t,b=xs.min()/Q,xs.max()/Q,ys.min()/Q,ys.max()/Q;g.rectangle([(l-5)*Q,(t-3)*Q,(r+5)*Q,(b+3)*Q],fill=(255,255,255,255));box(l,t+1,r,t+(b-t)*.66,K,6);m=(l+r)/2;box(m-32,t+(b-t)*.72,m+32,t+(b-t)*.72+13,(240,240,236,0),2)
            g.rectangle([(m-26)*Q,(t+(b-t)*.72+5)*Q,(m+26)*Q,(t+(b-t)*.72+8)*Q],fill=(40,44,70,0))
    im2=np.asarray(im).copy()
    if two is not None:   # second colour below this line on the side, and on the nose and tail
        yy=np.arange(S)[:,None]*np.ones((1,S))/S;s1=(yy>two[0])&(yy<.72);s2=(yy>two[0]+.25)&(yy<.965);s3=(yy>two[1])&(yy<.21);m=(s1|s2|s3)&(im2[...,3]>200);im2[...,3]=np.where(m,128,im2[...,3])
    if rust:
        r=np.random.default_rng(4);n1=np.asarray(Image.fromarray((r.random((40,40))*255).astype('uint8')).resize((S,S),Image.BICUBIC)).astype(float)/255;n2=np.asarray(Image.fromarray((r.random((260,260))*255).astype('uint8')).resize((S,S),Image.BICUBIC)).astype(float)/255
        q=n1*.72+n2*.28+np.clip((yy_:=np.arange(S)[:,None]/S*np.ones((1,S)))*0,0,1);low=np.maximum(np.clip((yy_-.62)/.12,0,1)*(yy_<.75),np.clip((yy_-.87)/.1,0,1));m=(q+low*.22>.70);p=im2[...,3]>200
        rc=np.stack([122+70*n2,62+34*n2,34+18*n2],2);im2[...,:3]=np.where((m&p)[...,None],rc,im2[...,:3]);im2[...,3]=np.where(m&p,0,im2[...,3]);e=(q+low*.22>.655)&p&~m;im2[...,:3]=np.where(e[...,None],(im2[...,:3]*.62).astype('uint8'),im2[...,:3])
    return Image.fromarray(im2,'RGBA')
def half(im):
    a=np.asarray(im).astype(float);return Image.fromarray(a.reshape(512,4,512,4,4).mean((1,3)).round().astype('uint8'),'RGBA')
C=[('rally_exotic_vibora',dict(modern=True,gr='hex')),('rally_sedan_decano',dict(modern=True,two=(.645,.155),gr='slats')),('street_coupe_dengo',dict(modern=True,gr='hex')),('rally_van_lajedo',dict(modern=True,gr='slats',er=((214,354,24,18),(214,483,24,18),(342,192,34,20),(86,175,16,10),(86,209,16,10)))),('street_hatchback_rastilho',dict(rust=True,clean=True)),('rally_sedan_trovador',dict(modern=True,gr='hex',er=((190,347,26,20),(190,475,26,20)))),('rally_van_correio',dict(er=((222,356,24,18),(222,484,24,18)))),('rally_truck_cargueiro',dict(clean=False))]
L=[Image.new('RGBA',(1024,1024)),Image.new('RGBA',(1024,1024))]
for i,(n,o) in enumerate(C):L[i//4].paste(half(make(n,**o)),((i%4%2)*512,(i%4//2)*512))
for i in range(2):L[i].save(f'/home/claude/cash/site/data/tex/{14+i}.webp',lossless=True,exact=True)
s=Image.new('RGB',(2048,1024))
for i in range(2):
    a=np.asarray(L[i]).astype(float);al=a[...,3:]/255;p=np.array([150,30,200.]);b=np.array([40,200,120.]);A=np.clip(al*2-1,0,1);Bm=1-np.abs(al*2-1);o=a[...,:3]*(1-A-Bm)+a[...,:3]/255*(p*A+b*Bm);s.paste(Image.fromarray(np.clip(o,0,255).astype('uint8')),(i*1024,0))
s.save('/tmp/ct.png')
