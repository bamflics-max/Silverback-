import json,subprocess,numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
k=Kokoro('/tmp/tts/kokoro-v1.0.int8.onnx','/tmp/tts/voices-v1.0.bin')
W={'duke':('am_onyx',.94),'pearl':('bf_emma',.97),'benny':('am_puck',1.10)}
L={'duke':{'deal':["Same game as always.","Here we go."],'eye':["Hands on the felt, please.","Do that again. Slower.","What was that?"],'cash':["Well, look at that.","Is that real?","Now that's a stack."],'in':["I'll see that.","Alright. I'm in."],'out':["Not for that.","Too rich for me."],'win':["That's how my father played it.","Pass it here. All of it."],'lose':["Again?","You're having a night."],'show':["Roll up your sleeve.","Give me your wrist."],'sorry':["Huh. Nothing. My mistake.","Well. Now I feel bad."],'got':["I knew it.","Get him out of here."],'hit':["Card.","One more."],'stay':["I'm good.","That'll do."]},
'pearl':{'deal':["Don't bend them, darling.","Oh, lovely. Terrible cards."],'eye':["You're sweating, darling.","I've been cheated by better.","Careful."],'cash':["How much is that, exactly?","Oh, do that again.","Don't wave it, darling. Alright, wave it."],'in':["Call.","Oh, why not."],'out':["Fold.","Not tonight."],'win':["Mine, I think.","My third boat, right there."],'lose':["Lucky boy.","Beginner's luck. Every hand."],'show':["Show me your wrist.","What's in the sleeve, darling?"],'sorry':["Oh. How embarrassing for me.","I owe you a drink."],'got':["There it is.","Shame. I liked you."],'hit':["Another.","Yes, one."],'stay':["I'll stay.","Perfect."]},
'benny':{'deal':["Okay okay okay. Let's go.","Wait, what are we at?"],'eye':["Bro, what are you doing?","Why's your hand down there?","Hold on."],'cash':["Is that all hundreds?","Yo. Yo!","Let me smell it."],'in':["I'm in. I'm so in.","Yeah, call."],'out':["Nah. Nah, I'm out.","I got rent. I'm kidding. I'm out."],'win':["Let's go!","Pay me! Pay me!"],'lose':["Every time. Every single time.","How? How!"],'show':["He's got something! Look at his arm!","Check his sleeve!"],'sorry':["Oh. Never mind.","My bad. My bad."],'got':["I told you!","No way. No way!"],'hit':["Hit me.","Gimme one."],'stay':["I'm staying.","I'm good, I'm good."],'phone':["Sorry. It's my mom.","One sec. Crypto thing.","I have to take this."]}}
out=[];idx={};t=0;n=0;SR=24000
for w,c in L.items():
    v,sp=W[w]
    for m,ls in c.items():
        idx[w+'_'+m]=[]
        for s in ls:
            a,sr=k.create(s,voice=v,speed=sp*(1.07 if m in('got','lose','win','show') and w=='benny' else 1),lang='en-gb' if v[0]=='b' else 'en-us');a=np.asarray(a,np.float32).ravel();q=np.where(np.abs(a)>.012)[0];a=a[max(0,q[0]-400):q[-1]+1600];a=a/np.abs(a).max()*.9
            idx[w+'_'+m].append([round(t,3),round(len(a)/SR,3),s]);a=np.concatenate([a,np.zeros(int(SR*.25),np.float32)]);out.append(a);t+=len(a)/SR;n+=1
sf.write('/tmp/tts/sleeve.wav',np.concatenate(out),SR);subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/tts/sleeve.wav','-ac','1','-b:a','56k','/home/claude/sleeve/site/data/voices.mp3'],check=True)
json.dump(idx,open('/home/claude/sleeve/site/data/voices.json','w'));print(round(t,1),'s',n,'lines')
