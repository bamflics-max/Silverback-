# filler songs for the radio: real recorded drums, 808, bass, cowbell and guitar (Sonic Pi's CC0 samples), chopped by hand. no synths.
import numpy as np,soundfile as sf,subprocess,random
D='/tmp/hatsrc/sp/etc/samples/';SR=44100
def L(n):
    a,r=sf.read(D+n+'.flac',dtype='float32');a=a.mean(1) if a.ndim>1 else a
    if r!=SR:a=np.interp(np.arange(0,len(a),r/SR),np.arange(len(a)),a).astype(np.float32)
    return a/np.abs(a).max()
def P(a,st):
    r=2**(st/12);i=np.arange(0,len(a)-1,r);return np.interp(i,np.arange(len(a)),a).astype(np.float32)
def E(a,d,rel=.04,att=0):
    n=min(len(a),int(d*SR));b=a[:n].copy();k=min(n,int(rel*SR));b[-k:]*=np.linspace(1,0,k)**1.5
    if att:m=int(att*SR);b[:m]*=np.linspace(0,1,m)
    return b
def dist(a,g):return np.tanh(a*g)/np.tanh(g)
def lp(a,f):
    k=1-np.exp(-2*np.pi*f/SR);o=np.empty_like(a);y=0.
    from scipy.signal import lfilter
    return lfilter([k],[1,-(1-k)],a).astype(np.float32)
class T:
    def __init__(s,bpm,bars,sw=0):s.S=60/bpm/4;s.N=int(bars*16*s.S*SR);s.b=np.zeros(s.N+SR*5,np.float32);s.s=np.zeros(s.N+SR*5,np.float32);s.d=np.ones(s.N+SR*5,np.float32);s.sw=sw;s.low=np.zeros(s.N+SR*5,np.float32)
    def put(s,a,st,g=1,pan=0,j=.003,low=False):
        t=st*s.S+(s.S*s.sw if int(st)%2==1 and st==int(st) else 0)+random.gauss(0,j);i=max(0,int(t*SR));g*=random.uniform(.93,1.05)
        if low:s.low[i:i+len(a)]+=a*g;return
        s.b[i:i+len(a)]+=a*g;s.s[i:i+len(a)]+=a*g*pan
    def duck(s,st,d=.16,f=.35):i=int(st*s.S*SR);n=int(d*SR);s.d[i:i+n]=np.minimum(s.d[i:i+n],f+(1-f)*np.linspace(0,1,n)**.7)
    def out(s,name,br='96k'):
        m=np.stack([s.b+s.s*.6,s.b-s.s*.6],1)*s.d[:,None]**.5+(s.low*s.d)[:,None]
        m[:SR*5]+=m[s.N:s.N+SR*5];m=m[:s.N];m=np.tanh(m*1.25/np.percentile(np.abs(m),99.6)*.85);m=m/np.abs(m).max()*.93
        sf.write('/tmp/hatsrc/x.wav',m,SR);subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/hatsrc/x.wav','-b:a',br,f'/home/claude/cash/site/data/music/{name}.mp3'],check=True);print(name,round(s.N/SR,1),'s')
k808,kh,kb=L('bd_808'),L('drum_heavy_kick'),L('bd_boom');sn,sns,snap,rim=L('drum_snare_hard'),L('drum_snare_soft'),L('perc_snap'),L('perc_snap2');hc,ho,hp=L('drum_cymbal_closed'),L('drum_cymbal_open'),L('drum_cymbal_pedal');cow=L('drum_cowbell');cr=L('drum_splash_hard');ba=L('bass_woodsy_c');gt=L('guit_em9');gs=L('guit_e_slide');gh=L('guit_harmonics');gf=L('guit_e_fifths');pn=L('ambi_piano');toms=[L('drum_tom_hi_hard'),L('drum_tom_mid_hard'),L('drum_tom_lo_hard')];tun=[L('tabla_tun1'),L('tabla_ghe2'),L('tabla_na'),L('tabla_te1')]
# a long, round 808 out of the real boom drum
def e8(st,d):
    a=P(kb,st);n=int(d*SR);r=np.zeros(n,np.float32);m=min(n,len(a));r[:m]=a[:m];return E(dist(r,2.2),d,.06)
def trap():
    random.seed(3);t=T(142,16);ln=[[(0,4,5),(6,4,3),(10,7,3),(14,2,2)],[(0,-1,6),(7,-1,2),(10,2,5)],[(0,0,5),(6,0,3),(11,4,4)],[(0,-1,4),(5,2,3),(8,-1,3),(12,-3,4)]]
    for b in range(16):
        o=b*16;sec=b//4
        if sec or b>1:
            for s,n,d in ln[b%4]:t.put(e8(n,d*t.S*.95),o+s,.95,low=True);t.put(kh,o+s,.5);t.duck(o+s,.1,.6)
        t.put(sn,o+8,.55,.05);t.put(snap,o+8,.75,-.15);t.put(rim,o+8.05,.35,.3)
        for s in range(0,16,2):t.put(E(hc,.05),o+s,.34 if s%4==0 else .24,.3)
        r=random.Random(b)
        if b%2:
            for q in range(6):t.put(E(P(hc,q*.4),.035),o+12+q*.3333*2/2,.16+.03*q,.3,.001)
        if b%4==2:
            for q in range(8):t.put(E(P(hc,-q*.5),.03),o+6+q*.25,.14+.02*q,-.3,.001)
        if b%4==3:t.put(E(ho,.22,.08),o+14,.32,.25)
        # the guitar: chopped bells of it, pitched round E minor
        for s,n,d in(((0,0,3),(3,7,3),(6,3,2),(8,0,3),(11,10,3),(14,7,2)) if b%2==0 else ((0,-2,3),(3,5,3),(6,3,2),(8,-5,4),(13,3,3))):
            if sec!=2 or b%2==0:t.put(E(P(gh,n+(0 if s%2 else 12)),d*t.S*1.5,.12,.002),o+s,.42,.5 if s%2 else -.4,.006)
        if b%4==0:t.put(E(P(gt,0),t.S*14,.6,.02),o,.28,-.25);t.put(cr,o,.28,.3)
        if sec==3 and b%2==0:t.put(E(P(gs,0),t.S*12,.3),o+4,.28,.4)
    t.out('a')
def drift():
    random.seed(8);t=T(152,16);mel=[(0,0),(2,0),(3,3),(5,0),(6,-2),(8,0),(10,0),(11,5),(13,3),(14,-2)];mel2=[(0,-4),(2,-4),(3,-1),(5,-4),(6,-5),(8,-2),(10,-2),(11,3),(13,1),(14,-2)]
    for b in range(16):
        o=b*16;sec=b//4;M=mel if b%4<2 else mel2;rt=(0,0,-4,-2)[b%4]
        for s in(0,3,6,10) if b%2==0 else (0,3,6,8,11):
            if sec or b>=2:t.put(e8(rt-3,2.6*t.S),o+s,1,low=True);t.put(dist(kh,2.5),o+s,.62);t.duck(o+s,.12,.4)
        for s in(4,12):t.put(dist(sn,1.8),o+s,.5);t.put(snap,o+s,.55,.2)
        for s in range(16):t.put(E(hc if s%2==0 else hp,.04),o+s,.24 if s%4==2 else .14,.35)
        for s in(2,6,10,14):t.put(E(ho,.1,.04),o+s,.26,-.3)
        for s,n in M:
            c=E(dist(P(cow,n-5),3.),.20,.09);t.put(c,o+s,.34,.25 if s%2 else -.25,.001);t.put(E(P(cow,n+7),.12,.05),o+s,.12,-.5,.001)
            if sec>=2:t.put(E(dist(P(cow,n-17),2.),.25,.1),o+s,.24,0,.001)
        if b%4==3:
            for q in range(8):t.put(E(sns,.09),o+12+q*.5,.10+.05*q)
        if b%4==0:t.put(cr,o,.34,.2)
        if sec%2==1:t.put(E(P(gf,rt),t.S*15,.3,.01),o,.20,-.3)
    t.out('b')
def latin():
    random.seed(5);t=T(97,16,.06);ch=[0,-4,3,-2]
    for b in range(16):
        o=b*16;sec=b//4;r=ch[b%4]
        for s in(0,4,8,12):t.put(kh,o+s,.85);t.put(k808,o+s,.55);t.duck(o+s,.13,.45)
        for s in(3,6,11,14):t.put(sn if s in(6,14) else sns,o+s,.42,.1);t.put(rim,o+s,.38,-.3)
        for s in range(16):t.put(E(hc,.05),o+s,.16 if s%2 else .24,.35)
        for s,k in((1,2),(2,3),(5,2),(7,0),(9,2),(10,3),(13,1),(15,2)):t.put(tun[k],o+s,.26,(-.5,.5,.2,-.2)[k])
        for s,n,d in((0,0,3),(3,0,2),(6,7,2),(8,0,3),(11,5,2),(14,7,2)):
            if sec or b>1:t.put(E(P(ba,4+r+n-(12 if n else 12)),d*t.S*.95,.05),o+s,.95,low=True)
        for s,d in((2,1.6),(5,1.1),(7,.8),(10,1.6),(13,1.1)):
            if sec:t.put(E(P(gt[int(.36*SR):],r),d*t.S,.05,.004),o+s,.46,.5 if s%2 else -.5,.006)
        for s,n in((0,12),(3,15),(6,10),(8,12),(12,7)):
            if sec in(1,3):t.put(E(P(gh,n+r-12),t.S*3,.1),o+s,.30,-.3,.006)
        if b%4==0:t.put(cr,o,.26,.3)
        if b%8==7:
            for k in range(4):t.put(toms[min(2,k)],o+12+k,.5,.4-k*.3)
    t.out('c')
trap();drift();latin();subprocess.run(['cp','/home/claude/menace/site/data/club.mp3','/home/claude/cash/site/data/music/d.mp3'])
