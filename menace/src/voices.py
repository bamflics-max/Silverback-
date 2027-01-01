import json,subprocess,numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
k=Kokoro('/tmp/tts/kokoro-v1.0.int8.onnx','/tmp/tts/voices-v1.0.bin')
L={
'idle':["I'm telling you, man. That bank has, like, zero security.","Nine dollars for two bananas? In this economy?","I left my legs at home. Wait. Do I have legs?","I finally paid off my car. Nothing can go wrong now.","I don't get why everybody's moving out of this city. It's so quiet here.","My landlord raised the rent again. I'd never say it to his face, though.",
 "I've been waiting for the bus for six years.","So I said to him, if you can fly, why are you always late?","My cousin got thrown into that building last week. He said the view was nice.","I don't even own a lot of stuff. It keeps turning to ash.","They fixed that wall yesterday. They fix that wall every day.","Is it weird that I know all my neighbors by their screams?","I walked past the pizza place. Then I walked back past the pizza place. Now I have pizza.","My therapist says I should go outside more. My therapist lives in a bunker.","He's not really gone. He's just on the roof. They usually end up on the roof.","You ever think we're all just walking in a circle around this block?"],
'see0':["Oh my god, it's Crowd Favorite! I love you!","Can I get a picture? My kid is obsessed with you!","Wait. Why are his eyes doing that?","You saved my mom's cat! Well. Most of it!","Smile! You're on my story!","I have your lunchbox! I'm forty one!","He looked at me! He looked right at me! Should he be looking at me?"],
'see1':["Oh no. It's the Landlord. Rent's not due till Friday!","Hide your car! Hide your car!","Sir, I already talked to you about the heater.","Is this about the dog? I don't have a dog.","My spoon just moved. Why did my spoon just move?","You can't evict me, I'm standing outside!"],
'see2':["Is that Half Off? Okay, nobody panic. It's only half of us.","Please don't snap. Please don't snap.","Hey, big fan of the discount, not a fan of the other thing.","I like those odds. No I don't. I hate those odds.","Quick, stand next to somebody you don't like!","My brother got half offed. He got better."],
'see3':["Is that Old Money? I heard he bought the moon.","Sir! Sir! Can you buy my house?","He's so mysterious. And so rich. Mostly rich.","Why does he only come out at night? Is it a tax thing?","I heard his car costs more than my whole street.","Wow. He smells like a library.","Old Money! Do the cape thing!"],
'hands':["Okay! Okay! Take it easy!","Whoa, whoa, whoa! They're up! My hands are up!","I have a family! And, like, forty bucks!","Is that loaded? Is your finger loaded?","I don't even have pockets, man!","Just so you know, this is a rental shirt!","Not again. This is the third time today."],
'robbed':["Take it! Just take it!","That was my lunch money!","You know what? Keep the change.","That was for my kid's birthday! Okay, it was for me.","Can I at least keep the bus card?","Joke's on you, that's my roommate's."],
'grab':["Put me down! Put me down!","This is so embarrassing.","Not the face! Not the face!","Okay, we can talk about this!","You have really big hands. Has anybody told you that?","My shoulder! That's my good shoulder!"],
'thrown':["Why me?","I can see my house from here!","I had plans tonight!","Tell my plants I love them!","Worst! Day! Ever!","I regret nothing! I regret everything!"],
'panic':["Run! Run, run, run!","Not again!","Somebody call somebody!","I just moved here!","Nope. Nope. Nope.","I knew it! I knew he was bad!","Every time! Every single time I go outside!","Leave the groceries! Leave them!","He was so nice on TV!","I'm too pretty for this!"],
'car':["Hey! I'm driving here!","That's a lease! That's a lease!","My insurance does not cover this!","I just got it washed!","Fine! It makes a weird noise anyway!","You know that's a stick shift, right?"],
'snap':["Is it me? It's me, isn't it.","Oh, come on.","Of course it's me.","Can I finish my sandwich?"],
'punch':["Ow! What was that for?","My jaw! I need that!","Did everybody see that?","Who does that?","Okay, I deserved that one."],
'head':["Hey! Hey! I was using that!","Oh, this is not good. This is not good.","Is that my body? Do I walk like that?","Don't drop me. Do not drop me.","I can't feel my anything.","Okay. Don't panic. I said don't panic!","Could you scratch my nose? I can't reach.","My back stopped hurting. So there's that."],
'headback':["Thank you. Not cool, though.","Wait. It's on backwards. No, it's fine.","Don't ever do that again."],
'coin':["Did he just throw gold at me? I'm keeping it!","Ow! Thank you!","I'm rich! Ow! I'm rich!"],
'praise':["You're my hero! Like, actually!","Did you see that? He got him!","Finally! Somebody did something!","Free coffee for life! I don't own a coffee shop!","I take back everything I posted about you!"],
'help':["Help! He took my bag!","Stop him! Somebody stop that guy!","My purse! My whole life is in that purse!","Thief! That one! The fast one!"],
'crook':["Ha! Too slow!","Mine now! All mine!","Nobody's catching me tonight!","Oh no. Not you. Anybody but you.","You'll never take me! You took me."],
'cop':["Police! Put the car down!","Freeze! I said freeze!","We need backup! And a bigger net!","Sir, step away from the building!","I don't get paid enough for this!","He's over there! No, don't shoot, he'll get mad!"],
'rival':["Perfect Attendance, reporting in. I have never missed a day.","You're late for justice. I'm not.","I'm going to need you to put that down, champ.","Is that all? I do that before breakfast.","This is going on your permanent record."],
'shop':["Welcome in! Please don't break anything. Please.","Two for one on hats. Nobody has two heads. Yet.","You break it, you buy it. That includes the wall.","Cash only. We've had some problems.","Nice! That looks way better on you than the last guy."],
'club':["You're on the list. You are the whole list.","This is my song! They're all my song!","I can't feel my legs! Oh wait.","I've been in here since Tuesday!","Is it morning? Don't tell me if it's morning!"]}
V=['am_michael','am_puck','af_heart','am_fenrir','af_bella','bm_george','am_adam','af_nova','bf_emma','am_onyx','af_kore']
out=[];idx={};t=0;n=0;SR=24000
for c,ls in L.items():
    idx[c]=[]
    for s in ls:
        v=V[n%len(V)];n+=1;fast=1.18 if c in('panic','hands','grab','thrown','car','punch','help','crook','cop') else 1.04
        a,sr=k.create(s,voice=v,speed=fast,lang='en-gb' if v[0]=='b' else 'en-us');a=np.asarray(a,np.float32).ravel()
        q=np.where(np.abs(a)>.012)[0];a=a[max(0,q[0]-400):q[-1]+1600];a=a/np.abs(a).max()*.9
        idx[c].append([round(t,3),round(len(a)/SR,3),s]);a=np.concatenate([a,np.zeros(int(SR*.25),np.float32)]);out.append(a);t+=len(a)/SR
sf.write('/tmp/tts/all.wav',np.concatenate(out),SR);subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/tts/all.wav','-ac','1','-b:a','48k','/home/claude/menace/site/data/voices.mp3'],check=True)
json.dump(idx,open('/home/claude/menace/site/data/voices.json','w'));print(round(t,1),'s',n,'lines')
