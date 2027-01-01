import json,subprocess,numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
k=Kokoro('/tmp/tts/kokoro-v1.0.int8.onnx','/tmp/tts/voices-v1.0.bin')
L={
'idle':["I'm telling you, man. That bank has, like, zero security.","Nine dollars for two bananas? In this economy?","I left my legs at home. Wait. Do I have legs?","I finally paid off my car. Nothing can go wrong now.","I don't get why everybody's moving out of this city. It's so quiet here.","My landlord raised the rent again. I'd never say it to his face, though."],
'see0':["Oh my god, it's Crowd Favorite! I love you!","Can I get a picture? My kid is obsessed with you!","Wait. Why are his eyes doing that?"],
'see1':["Oh no. It's the Landlord. Rent's not due till Friday!","Hide your car! Hide your car!","Sir, I already talked to you about the heater."],
'see2':["Is that Half Off? Okay, nobody panic. It's only half of us.","Please don't snap. Please don't snap.","Hey, big fan of the discount, not a fan of the other thing."],
'hands':["Okay! Okay! Take it easy!","Whoa, whoa, whoa! They're up! My hands are up!","I have a family! And, like, forty bucks!","Is that loaded? Is your finger loaded?"],
'robbed':["Take it! Just take it!","That was my lunch money!","You know what? Keep the change."],
'grab':["Put me down! Put me down!","This is so embarrassing.","Not the face! Not the face!"],
'thrown':["Why me?","I can see my house from here!","I had plans tonight!"],
'panic':["Run! Run, run, run!","Not again!","Somebody call somebody!","I just moved here!","Nope. Nope. Nope."],
'car':["Hey! I'm driving here!","That's a lease! That's a lease!","My insurance does not cover this!"],
'snap':["Is it me? It's me, isn't it.","Oh, come on."]}
V=['am_michael','am_puck','af_heart','am_fenrir','af_bella','bm_george','am_adam','af_nova','bf_emma','am_onyx','af_kore']
out=[];idx={};t=0;n=0;SR=24000
for c,ls in L.items():
    idx[c]=[]
    for s in ls:
        v=V[n%len(V)];n+=1;fast=1.18 if c in('panic','hands','grab','thrown','car') else 1.04
        a,sr=k.create(s,voice=v,speed=fast,lang='en-gb' if v[0]=='b' else 'en-us');a=np.asarray(a,np.float32).ravel()
        q=np.where(np.abs(a)>.012)[0];a=a[max(0,q[0]-400):q[-1]+1600];a=a/np.abs(a).max()*.9
        idx[c].append([round(t,3),round(len(a)/SR,3),s]);a=np.concatenate([a,np.zeros(int(SR*.25),np.float32)]);out.append(a);t+=len(a)/SR
sf.write('/tmp/tts/all.wav',np.concatenate(out),SR);subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/tts/all.wav','-ac','1','-b:a','48k','/home/claude/menace/site/data/voices.mp3'],check=True)
json.dump(idx,open('/home/claude/menace/site/data/voices.json','w'));print(round(t,1),'s',n,'lines')
