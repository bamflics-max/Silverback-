import json,subprocess,numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
k=Kokoro('/tmp/tts/kokoro-v1.0.int8.onnx','/tmp/tts/voices-v1.0.bin')
# the crew: Marco, Luz and Tate. everyone else is the city
C={'m':('am_michael',1.08),'l':('af_bella',1.06),'t':('am_onyx',1.02)}
L={
'in_m':["Alright. Let's ride.","Where we going, boss?"],'in_l':["Finally. Drive.","Okay. Show me something."],'in_t':["I'm in.","Go ahead. I got you."],
'close_m':["Oh! That was paint!","Again. Do it again!","You're crazy, you know that?","Inches, bro. Inches!"],'close_l':["Don't lift. Do not lift!","Thread it. Thread it!","I love this car.","Too close. Do it again."],'close_t':["Smooth.","Hm. Nice.","Keep it steady.","They didn't even see us."],
'hot_m':["Nobody drives like this! Nobody!","Somebody's filming, I know somebody's filming!"],'hot_l':["Oh my god. Keep going, keep going!","This is the one. This is the run!"],'hot_t':["Okay. Now you're showing off.","Bring it home. Don't get greedy."],
'bank_m':["That's money! That's money!","Count it!"],'bank_l':["And that's how you do that.","Pay us."],'bank_t':["Clean.","That's a good night's work."],
'crash_m':["No, no, no! The car!","Man. We were so close."],'crash_l':["Are you serious right now?","Okay. That's going to cost you."],'crash_t':["Everybody good? Everybody good.","Well. It was a nice car."],
'plan_m':["I've been watching this place for a month.","In and out. Ninety seconds."],'plan_l':["Nobody gets hurt. We take the ice and we leave.","I'll say when."],'plan_t':["Keep the car running.","Stay close to me."],
'go_m':["Go, go, go!","Grab everything!"],'go_l':["Cases first! Smash the cases!","Move! Clock's running!"],'go_t':["Alarm's on. Get the bags.","Thirty seconds. Don't get cute."],
'run_m':["Cops! Get to the highway!","Lose them, lose them!"],'run_l':["They're right behind us! Drive!","Take the ramp. Take the ramp!"],'run_t':["Two cars behind us. Relax. Drive.","They can't keep up with this. Go."],
'done_m':["We did it! Oh my god, we did it!","Drinks on him!"],'done_l':["I told you. Ninety seconds.","Split it. Evenly."],'done_t':["That's how it's done.","Good driving, boss."],
'see':["Yo. Who is that?","Look at that car. Look at it!","Film this. Film this!","That's him. I told you that's him.","Oh, he's up.","Is that real? That's real."],
'ice':["Look at the watch. Look at his wrist!","That chain is stupid. I love it.","I can hear that chain from here."],
'rain':["He's throwing money! Go!","It's raining! It's actually raining!","Get it, get it, get it!","I love this city!"],
'rev':["Rev it! Rev it!","Oh, that sounds disgusting. Do it again!"],
'broke':["Nice car. Does it start?","Is that thing street legal?"],
'hey':["Hey! Watch it!","Whoa! Back up!","Easy, easy!"],
'scared':["Oh no. No, no, no.","Everybody down!","Just take it!"],
'shop_hi':["You want in on this place? Put the money on the counter.","Business is good. It could be yours."],
'shop_yes':["Then we're family. Come by whenever.","Done. First bag's on the counter tonight."],
'shop_pay':["It's all there. You can count it.","Good week, boss. Here.","For the family."],
'deal_hi':["Cash only. But you knew that.","You don't test drive these. You buy them."],
'deal_yes':["She's yours. Keys are in it.","Good choice. Drive it like you mean it."],
'deal_no':["Come back with a bag.","Looking is free."],
'jewel_hi':["Try it on. Everybody tries it on.","That one just came in."],'jewel_yes':["Oh, that's you. That is you.","Wear it out the door."],
'valet':["Pulling her around now.","Right out front, boss."],
'cop':["Pull over! Now!","Stop the vehicle!","Unit two, he's running!"],
'club':["Boss is here! Boss is here!","Your table's ready.","Put your hands up!"],
'pent':["Top floor. It's all you.","Welcome home, boss."],
'idle':["Two in the morning and it's eighty degrees. I'm never leaving.","My cousin said this place was dead in the nineties.","Meet me at the Solana. No, the pink one.","You see the boats tonight?","I'm telling you, he started with a hatchback.","Rent went up again.","Somebody bought the whole top floor. Cash."]}
V=['am_puck','af_heart','am_fenrir','af_nova','am_adam','bf_emma','am_echo','af_kore','am_eric','af_sarah'];fix={'shop':'am_eric','deal':'bm_george','jewel':'af_kore','valet':'am_puck','cop':'am_fenrir','pent':'bm_george','club':'am_echo'}
out=[];idx={};t=0;n=0;SR=24000
for c,ls in L.items():
    idx[c]=[]
    for s in ls:
        cr=C.get(c.split('_')[-1]) if '_' in c and c.split('_')[-1] in C else None;v,sp=cr if cr else (fix.get(c.split('_')[0],V[n%len(V)]),1.06);n+=1
        if c.split('_')[0] in('close','hot','go','run','rain','scared','cop','crash','rev'):sp*=1.10
        a,sr=k.create(s,voice=v,speed=sp,lang='en-gb' if v[0]=='b' else 'en-us');a=np.asarray(a,np.float32).ravel();q=np.where(np.abs(a)>.012)[0];a=a[max(0,q[0]-400):q[-1]+1600];a=a/np.abs(a).max()*.9
        idx[c].append([round(t,3),round(len(a)/SR,3),s]);a=np.concatenate([a,np.zeros(int(SR*.25),np.float32)]);out.append(a);t+=len(a)/SR
sf.write('/tmp/tts/cash.wav',np.concatenate(out),SR);subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/tts/cash.wav','-ac','1','-b:a','48k','/home/claude/cash/site/data/voices.mp3'],check=True)
json.dump(idx,open('/home/claude/cash/site/data/voices.json','w'));print(round(t,1),'s',n,'lines')
