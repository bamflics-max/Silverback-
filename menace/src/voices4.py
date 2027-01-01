import json,subprocess,numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
k=Kokoro('/tmp/tts/kokoro-v1.0.int8.onnx','/tmp/tts/voices-v1.0.bin')
L={
'bankhi':["Welcome to First Banana. Please form one line.","Are you depositing, or the other thing?","The vault? Oh, nobody goes in there. Except the sad man in the cape.","We do have a pen. It's on a chain. Don't ask."],
'hatlike':["Oh. Oh, this is my color.","I have a hat now! Everything's different!","Who put this on me? I love it.","Do I have to pay for this?"],
'high':["Do it again! Do it again!","I felt that in my teeth!","Nobody tell my insurance!"],
'web':["Get it off! It's in my fur!","I'm stuck! Is this a website?","This is so sticky! Why is it warm?","I did not accept these cookies!"],
'see4':["It's Web Designer! He did my cousin's website!","Hey! My page is still loading!","Do a flip! Do a flip off that building!","You said two weeks! It's been nine months!","Can you make the logo bigger?","He stuck my landlord to a bus. Legend."],
'ear_purse':["A purse thief, sir. How quaint.","Somebody has lost a handbag, sir. Do be stylish about it."],
'ear_heist':["A robbery, sir. Four of them. I'll put the kettle on.","They're robbing a store, sir. You could simply buy the store."],
'ear_roof':["Someone is stuck on a roof, sir. Gently, this time.","A rescue, sir. Please don't drop this one."],
'ear_car':["A getaway car, sir. Ours is faster.","They're driving badly, sir. I'm offended on behalf of the road."],
'ear_win':["Splendid, sir. Your cape is on backwards.","Well done, sir. Dinner is cold.","Another triumph, sir. The city sends a fruit basket."],
'ear_car2':["The car is on its way, sir.","Bringing it round, sir. I've adjusted your seat."]}
V=['am_michael','am_puck','af_heart','am_fenrir','af_bella','bm_george','am_adam','af_nova','bf_emma','am_onyx','af_kore']
out=[];idx={};t=0;n=0;SR=24000
for c,ls in L.items():
    idx[c]=[]
    for s in ls:
        v='bm_george' if c.startswith('ear') else V[n%len(V)];n+=1;fast=1.18 if c in('panic','hands','grab','thrown','car','punch','help','crook','cop') else 1.04
        a,sr=k.create(s,voice=v,speed=fast,lang='en-gb' if v[0]=='b' else 'en-us');a=np.asarray(a,np.float32).ravel()
        q=np.where(np.abs(a)>.012)[0];a=a[max(0,q[0]-400):q[-1]+1600];a=a/np.abs(a).max()*.9
        idx[c].append([round(t,3),round(len(a)/SR,3),s]);a=np.concatenate([a,np.zeros(int(SR*.25),np.float32)]);out.append(a);t+=len(a)/SR
sf.write('/tmp/tts/all4.wav',np.concatenate(out),SR);subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/tts/all4.wav','-ac','1','-b:a','48k','/home/claude/menace/site/data/voices4.mp3'],check=True)
json.dump(idx,open('/home/claude/menace/site/data/voices4.json','w'));print(round(t,1),'s',n,'lines')
