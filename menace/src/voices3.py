import json,subprocess,numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
k=Kokoro('/tmp/tts/kokoro-v1.0.int8.onnx','/tmp/tts/voices-v1.0.bin')
L={
'stuck':["Hello? Down there? I came up to get a frisbee!","I'm stuck up here! Do not tell my wife!","The door locked behind me! I'm in socks!","Help! I am very high up and I hate it!","Somebody get me down! Gently! Gently is the key word!"],
'saved':["I can feel the ground! I love the ground!","You saved me! I'm naming my dog after you!","That was amazing. I threw up a little.","Put me down. Oh. You did. Thank you!"],
'slip':["Oh no, oh no, oh no!","I'm slipping! I'm slipping!"],
'fan':["Wait, wait, one more, my eyes were closed!","Say cheese! Say it! Say it or I'll cry!","This is going on the fridge!","Can you flex? Just a little one?","My mom is never going to believe this!","Okay now a silly one!","Can you sign my car? It's that one. It was that one."],
'goon':["It's him! Get him!","Boss didn't say anything about capes!","Hit him with everything! Why do we have so little?","I'm new! This is my first day!","Can we talk about this?","You got lucky! Again!","I have a dentist appointment, I should really go!"],
'swat':["He hit it back! Is he allowed to do that?","Stop throwing it at him! He likes it!"],
'rat':["You see that? Something big has been living in the sewer. It pays rent.","My cousin says there's a cave under the city. My cousin also eats chalk."],
'night':["Is the club open yet? I ironed my shirt!","I love this city at night. You can't see any of it.","Who's hungry? I could eat a taxi."],
'day':["Morning! Or afternoon. I lost my watch.","It's too bright out. Who do I talk to about that?","I'm late for work. I don't have a job, but I'm late."],
'buy':["Sold! No refunds! I don't know how refunds work!","Pleasure doing business! Please leave through the door this time!","That one's been sitting there since I opened!"],
'broke':["That's not enough money, buddy.","Come back when you rob somebody. I mean, get a job!"],
'steal':["Hey! Hey! That's stealing! That's the bad kind of shopping!","I'm calling somebody! I don't know who! Somebody!"],
'bouncer':["We open at eight. That's the sign. I'm the sign.","You're good. Nice gloves.","No fighting, no biting, no flying inside."]}
V=['am_michael','am_puck','af_heart','am_fenrir','af_bella','bm_george','am_adam','af_nova','bf_emma','am_onyx','af_kore']
out=[];idx={};t=0;n=0;SR=24000
for c,ls in L.items():
    idx[c]=[]
    for s in ls:
        v=V[n%len(V)];n+=1;fast=1.18 if c in('panic','hands','grab','thrown','car','punch','help','crook','cop') else 1.04
        a,sr=k.create(s,voice=v,speed=fast,lang='en-gb' if v[0]=='b' else 'en-us');a=np.asarray(a,np.float32).ravel()
        q=np.where(np.abs(a)>.012)[0];a=a[max(0,q[0]-400):q[-1]+1600];a=a/np.abs(a).max()*.9
        idx[c].append([round(t,3),round(len(a)/SR,3),s]);a=np.concatenate([a,np.zeros(int(SR*.25),np.float32)]);out.append(a);t+=len(a)/SR
sf.write('/tmp/tts/all3.wav',np.concatenate(out),SR);subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/tts/all3.wav','-ac','1','-b:a','48k','/home/claude/menace/site/data/voices3.mp3'],check=True)
json.dump(idx,open('/home/claude/menace/site/data/voices3.json','w'));print(round(t,1),'s',n,'lines')
