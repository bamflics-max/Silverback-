import json,subprocess,numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
k=Kokoro('/tmp/tts/kokoro-v1.0.int8.onnx','/tmp/tts/voices-v1.0.bin')
L={
'room':["Hello? I'm in the shower!","That was a load bearing wall!","Can somebody close the wall? It's freezing in here!","I pay nineteen hundred a month for this!","Occupied! It's occupied!","Oh, great. Open concept.","My security deposit!","Do you mind? I'm eating!","I just hung that picture!"],
'butler':["Welcome home, sir. You're dripping on the marble.","The car is waxed, sir. Again.","Shall I cancel your nine o'clock brooding?","There's trouble in the city, sir. There is always trouble in the city.","The money pile has been fluffed, sir.","You had one visitor today, sir. It was a pigeon."],
'win':["Nobody does it like Old Money!","He's going down! He's going down!","That's what I'm talking about!"],
'beat':["Ow! You hit me on a school night!","This is going in my report!","I'll be back tomorrow! I'm always back tomorrow!"],
'busted':["We got him! Somebody get the big handcuffs!","Book him! And take his cool gloves!"]}
V=['am_michael','am_puck','af_heart','am_fenrir','af_bella','bm_george','am_adam','af_nova','bf_emma','am_onyx','af_kore']
out=[];idx={};t=0;n=0;SR=24000
for c,ls in L.items():
    idx[c]=[]
    for s in ls:
        v=V[n%len(V)];n+=1;fast=1.18 if c in('panic','hands','grab','thrown','car','punch','help','crook','cop') else 1.04
        a,sr=k.create(s,voice=v,speed=fast,lang='en-gb' if v[0]=='b' else 'en-us');a=np.asarray(a,np.float32).ravel()
        q=np.where(np.abs(a)>.012)[0];a=a[max(0,q[0]-400):q[-1]+1600];a=a/np.abs(a).max()*.9
        idx[c].append([round(t,3),round(len(a)/SR,3),s]);a=np.concatenate([a,np.zeros(int(SR*.25),np.float32)]);out.append(a);t+=len(a)/SR
sf.write('/tmp/tts/all2.wav',np.concatenate(out),SR);subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/tts/all2.wav','-ac','1','-b:a','48k','/home/claude/menace/site/data/voices2.mp3'],check=True)
json.dump(idx,open('/home/claude/menace/site/data/voices2.json','w'));print(round(t,1),'s',n,'lines')
