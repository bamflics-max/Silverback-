# the club's song: real recorded drums, upright bass and electric guitar (Sonic Pi's CC0 samples), chopped and played by hand
import numpy as np,soundfile as sf,subprocess,random
D='/tmp/hatsrc/sp/etc/samples/';SR=44100;random.seed(7)
def L(n):
    a,r=sf.read(D+n+'.flac',dtype='float32');a=a.mean(1) if a.ndim>1 else a;return a/np.abs(a).max()
def pitch(a,st):
    r=2**(st/12);i=np.arange(0,len(a)-1,r);return np.interp(i,np.arange(len(a)),a).astype(np.float32)
def env(a,dur,rel=.04,att=0):
    n=min(len(a),int(dur*SR));b=a[:n].copy();k=min(n,int(rel*SR));b[-k:]*=np.linspace(1,0,k)**1.5
    if att:m=int(att*SR);b[:m]*=np.linspace(0,1,m)
    return b
BPM=118;S=60/BPM/4;BARS=16;N=int(BARS*16*S*SR);buf=np.zeros(N+SR*3,np.float32);side=np.zeros(N+SR*3,np.float32);duck=np.ones(N+SR*3,np.float32)
def put(a,st,g=1,pan=0,j=.004):
    t=st*S+(S*.14 if int(st)%2==1 and st==int(st) else 0)+random.gauss(0,j);i=max(0,int(t*SR));g*=random.uniform(.92,1.05);buf[i:i+len(a)]+=a*g;side[i:i+len(a)]+=a*g*pan
kick,bdh=L('drum_heavy_kick'),L('bd_haus');sn,sns,snap=L('drum_snare_hard'),L('drum_snare_soft'),L('perc_snap');hc,ho,hp=L('drum_cymbal_closed'),L('drum_cymbal_open'),L('drum_cymbal_pedal');cow=L('drum_cowbell');toms=[L('drum_tom_hi_hard'),L('drum_tom_mid_hard'),L('drum_tom_lo_hard')];cr=L('drum_splash_hard');ba=L('bass_woodsy_c');gt=L('guit_em9');gs=L('guit_e_slide');gh=L('guit_harmonics')
# bass notes, in semitones from C: E minor
E1,G1,A1,B1,D2,E2=4-12,7-12,9-12,11-12,2,4
lineA=[(0,E1,3),(3,E1,1),(6,G1,2),(8,A1,2),(11,A1,1),(12,B1,2),(14,D2,2)];lineB=[(0,E1,3),(3,E2,1),(5,D2,1),(6,B1,2),(8,A1,2),(10,G1,2),(13,G1,1),(14,A1,2)];lineC=[(0,A1,3),(3,A1,1),(6,E2,2),(8,D2,2),(10,B1,2),(12,G1,2),(14,A1,2)]
for b in range(BARS):
    o=b*16;sec=b//4;full=sec>0
    for q in range(4):
        put(kick,o+q*4,.95,0,.001);put(bdh,o+q*4,.5,0,.001);i=int((o+q*4)*S*SR);n=int(.17*SR);duck[i:i+n]=np.minimum(duck[i:i+n],.45+.55*np.linspace(0,1,n)**.7)
    if b%4==3 and b>0:put(kick,o+14.5,.6)
    for q in(4,12):put(sn,o+q,.62,.05);put(snap,o+q,.5,-.2)
    if b%2==1:put(sns,o+9,.22);put(sns,o+15,.28)
    for s in range(16):
        if s%4==2:put(env(ho,.16,.06),o+s,.42,.3)
        elif full or s%2==0:put(env(hc,.07),o+s,.30 if s%4==0 else .16,.35)
    if sec in(1,3):
        for s in(0,3,6,10,12):put(env(cow,.12),o+s,.13,-.45)
    ln=(lineA,lineB,lineA,lineC)[b%4] if sec!=2 else (lineC,lineA,lineC,lineB)[b%4]
    for s,n,d in ln:put(env(pitch(ba,n),d*S*.92,.05),o+s,.85,0,.005)
    if sec>=1:
        for s,d in((2,1.3),(5,.8),(7,.6),(10,1.3),(13,.8),(15,.6)):
            st=int((.35+.02*(s%3))*SR);c=gt[st:];c=c if ln is not lineC else pitch(c,5);put(env(c,d*S,.05,.004),o+s,.55,.5 if s%2 else -.5,.006)
    if sec==0 and b%2==0:put(env(gt,S*15,.5,.01),o,.5,-.2)
    if sec==2 and b%4==3:put(env(gs,S*14,.2),o,.4,.4)
    if b%4==0:put(cr,o,.34,.3)
    if b%8==7:
        for k,(s,t) in enumerate(((10,0),(11,0),(12,1),(13,1),(14,2),(15,2))):put(toms[t],o+s,.55+.05*k,.5-t*.5)
mix=np.stack([buf+side*.6,buf-side*.6],1)*duck[:,None]**.35
mix[:SR*3]+=mix[N:N+SR*3];mix=mix[:N]   # the tail wraps round, so it loops clean
mix=np.tanh(mix*1.15/np.percentile(np.abs(mix),99.7)*.8);mix=mix/np.abs(mix).max()*.92
sf.write('/tmp/hatsrc/club.wav',mix,SR);subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/hatsrc/club.wav','-b:a','96k','/home/claude/menace/site/data/club.mp3'],check=True);print(N/SR,'s loop')
