import json,subprocess,numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
k=Kokoro('/tmp/tts/kokoro-v1.0.int8.onnx','/tmp/tts/voices-v1.0.bin')
L={
'beef':["You said it was YOUR parking spot!","My mom is taller than your mom!","Give me back my sandwich!","I was in line first!","Say that to my face! My face!"]}
V=['am_michael','am_puck','af_heart','am_fenrir','af_bella','bm_george','am_adam','af_nova','bf_emma','am_onyx','af_kore']
out=[];idx={};t=0;n=0;SR=24000
for c,ls in L.items():
    idx[c]=[]
    for s in ls:
        v=V[n%len(V)];n+=1;fast=1.2 if c=='beef' else 1.18 if c in('panic','hands','grab','thrown','car','punch','help','crook','cop') else 1.04
        a,sr=k.create(s,voice=v,speed=fast,lang='en-gb' if v[0]=='b' else 'en-us');a=np.asarray(a,np.float32).ravel()
        q=np.where(np.abs(a)>.012)[0];a=a[max(0,q[0]-400):q[-1]+1600];a=a/np.abs(a).max()*.9
        idx[c].append([round(t,3),round(len(a)/SR,3),s]);a=np.concatenate([a,np.zeros(int(SR*.25),np.float32)]);out.append(a);t+=len(a)/SR
sf.write('/tmp/tts/all6.wav',np.concatenate(out),SR);subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/tts/all6.wav','-ac','1','-b:a','48k','/home/claude/menace/site/data/voices6.mp3'],check=True)
json.dump(idx,open('/home/claude/menace/site/data/voices6.json','w'));print(round(t,1),'s',n,'lines')
