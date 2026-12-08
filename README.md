# Silverback

A 1v1 gorilla fight club for VR, where you move with your arms like in Gorilla Tag. This playable test is the street, the game's main lobby: the alley with the freight elevator, the street it opens onto, and every roof around them.

## Play it

1. Put on your Quest and open the Quest browser.
2. Go to **https://bamflics-max.github.io/Silverback-/**
3. Press **Enter VR**.

On a phone or computer the same page lets you look around the street instead.

## Controls

- **Move:** push the ground with your hands. Anything solid works: walls, ladders, crates, dumpsters, the fence. A hand that touches something stays put, so pushing it moves you. Let go mid-swing to fly. Walls can be climbed hand over hand, so every roof can be reached by climbing.
- **Grab and throw:** close your whole fist (grip and trigger together) on a bottle, a can, the basketball, a trash bag or the boombox. Open your hand to let go; swing first to throw.
- **Turn:** right stick left or right, 45 degrees at a time.
- **Ground too far or too close:** push the left stick up or down. The game remembers your setting.
- **Back to the elevator:** press the left stick in.

Your hands in the game are exactly where your real hands are. How hard a push throws you, gravity, and how low you sit are Gorilla Tag's own numbers, taken from its open-source movement code. At rest the ground sits about half a metre under your eyes; the left stick moves it.

## What's in it, and what isn't yet

In: the whole street (alley, cosmetics shop, three booths, wall of champions, practice yard, hoop), roofs on every building with ladders, stair huts and a few places to sit, arm movement, your own gorilla arms and hands, things you can knock over, pick up and throw (glass bottles smash and come back later; the ball goes through the hoop), the elevator's call button, and a boombox you can carry and play. Tap sounds change with the surface (stone, metal, wood, soft, glass), and the controllers rumble when your hand lands.

Not yet: other players, fighting, voting, and the elevator ride down to the locker room. The gorillas standing around are stand-ins for other players.

## Music for the boombox

The boombox plays whatever is in the `music` folder. Put audio files there (MP4, M4A or MP3 all work in the Quest browser) and list them in `music/list.json`, for example:

```json
["first beat.mp4", "second beat.m4a"]
```

They play in that order and loop round. Press the red key on the boombox's top to start and stop it.

## Night raid (a second game, same movement)

A squad shooter test in the same engine: you fly in on a helicopter, land outside a warlord's fort in the desert, and go in on your hands.

1. In the Quest browser go to **https://bamflics-max.github.io/Silverback-/raid/**
2. Press **Enter VR**. You ride in sitting in the helicopter's open door; it lands and you are put on the sand beside it.

- **Move:** the same arm movement as the street. Walls, towers, crates, the villa's balcony and roof can all be climbed.
- **Turn:** right stick, 45 degrees at a time.
- **Skip the ride:** A or X. **Ride in again:** B or Y. **Back to the landing:** press the left stick in.
- A small number under the middle of your view is frames per second. On a Quest 2 it should read 72.

In: the ride in, the fort (villa, towers, gatehouse, yard, bunker, tents), solid dunes, sweeping searchlights. Not yet: other apes, guns in your hands, night-vision goggles. The gloves are placeholders until the ape is designed.

Your eyes sit 1.1 m above the ground here, the height the fort was built for. That is 2.25 times Gorilla Tag's 0.49 m, with reach, speed and gravity scaled by the same amount, so the movement feels the same as Gorilla Tag's.

To keep a Quest 2 at full frame rate, light from lamps that never change is worked out once and stored with the shapes; only the two searchlights are worked out per pixel.

The props around the yard (tents, crates, cooking gear, the wrecked tank and others) are from [Quaternius](https://quaternius.com)'s free packs, released under CC0. `raid/src/pack_convert.py` turns them into the compact form in `pack_data.js`.

Source for the raid's own parts is in `raid/src`; it is built with `src/build_page.py` on top of the shared parts in `src`.

## Base plate (Idol Hands)

A flat test ground for Idol Hands' guns: **https://bamflics-max.github.io/Silverback-/plate/**, then **Enter VR**. You are the Idol Hands ape (`models/ape.glb`, CartoonsFR's chimp, CC BY 4.0, credited in `models/CREDITS.md`). Squeeze grip on a gun to pick it up: your trigger hand snaps round its grip. Your other hand can take hold anywhere on the gun and stays where it grabbed; held far enough along the barrel, it steers the aim. Trigger fires. To carry a gun, bring it to its spot on your body (rifles across your chest, pistols on your right side): a small see-through outline of it shows there, turns green when it will go in, and letting go puts it there; let go anywhere else and it drops. Looking down shows the empty spots. Magazines hold twice the real thing (the double barrel still takes two), and nothing shows how many rounds are left: an empty gun clicks, and a magazine that still holds rounds shows its top round. A or X drops the magazine, and your free hand can pull an empty gun's magazine straight out. Every gun has its own magazine, cut from its model (pistols get a made one, the revolver dumps its empties and takes a speedloader, the shotguns load one shell at a time). Your chest rig has four magazine slots, as in a raid: let go of a magazine over an empty slot and it stays there (shells stack, six to a slot), and squeeze grip on a slot to take what's in it. The bin beside each gun on its table never runs out; pushing a magazine into a gun knocks the old one out, and any magazine fits any gun of its own kind. Magazines lying about keep their rounds and can be picked up again, and tidy themselves away. Every gun kicks, rumbles and flashes its own way. The AWP, the AUG and the M249's sight are real scopes: put an eye behind the eyepiece for a magnified view whose crosshair centre is exactly where the bullet goes. The guns that only had small iron sights carry a red dot sight instead (a small open one on the pistols); the dot always sits where the bullets go. Dropped guns and magazines tumble and come to rest however they land. The ground sits 0.42 m under your eyes (the left stick moves it, and the plate remembers its own setting).

**Crates.** Four army crates stand behind where you start (two big, two small). Squeeze grip on the front edge of a lid and lift it; let go once it's well up and it swings back and stays open, so a looted crate shows from across a room. Inside lies the real thing: a gun comes loaded with a spare magazine (or shells) beside it, plus magazines and medkits, and 1 crate in 15 holds an idol (wood, stone, jade or gold). About 1 crate in 6 is empty. Small crates hold pistols and SMGs, big ones a rifle, shotgun, sniper or LMG. Hit the red **Restock** button behind the crates to shut and refill them all. (Medkits don't heal yet: there's no health to heal.)

**Feel (Dec 6).** On the plate, Sanctum and the camp you sit lower than before: the ground is 34 cm under your eyes (it was 42), so normal swings reach it, and the ground grips harder after a push. Your old ground setting is dropped. In VR, push the left stick up or down to move the ground further or closer; the popup says how far under your eyes it is. Crates are lower and their loot sits near the rim, so you reach in instead of climbing in. Marks painted on floors and walls (shading in corners, stains, lines) no longer show through walls when you look along the floor.

## Sanctum (map two, Idol Hands)

The redone first map, now called Sanctum: **https://bamflics-max.github.io/Silverback-/map2/**, then **Enter VR**. Three levels underground; you start at a random spawn each time (add `?spawn=0` to `11` to pick one). It is drawn at the camp's sizes now (it was shrunk before, which made you feel like a giant), so doorways and rooms are big. The 30 crates are the base plate's real crates: lift a lid by its front edge for loaded guns, spare magazines, medkits and sometimes an idol, then pretend-shoot (shots stop at walls). Five small back rooms sit behind the lift, joined by open doorways in a loop with one dead end. The security room's six screens show live camera pictures from round the map, a few frames a second, while you're in there. Props are free models wherever one exists (see `map2/CREDITS.md`), and the headset only draws the rooms you could see from where you stand. On a phone it is a look test from fixed spots. Built from `map2/src/` on top of the shared map pieces and the plate's guns and crates.

**The Keeper (Dec 6).** Sanctum's boss: a giant old silverback, about five times your size, asleep on his stone throne in the shrine at the bottom of the shaft. He wears a floor-length crimson robe trimmed in gold that hangs and swings as he moves, a black hood with a gold rim round his face, wide bell sleeves, carved-stone Mk III armor (a breastplate and shoulder pads) and a gold idol on his chest; his face is the ape's own. His idol stands on a pedestal on the altar in front of him; climb the altar and lift it off (or shoot him) and he wakes: the candles flare, the chanting swells, he rises roaring and leaps down off the altar. He never leaves his shrine. Up close he rears back and slams the floor (it throws you) or swats you sideways; further off he aims his giant stone-and-gold Desert Eagle (you'll hear the hammer click) and fires three heavy shots. Stone armor all over: about 80 AK body shots drop him, headshots count extra, and below 30% he's enraged and faster. When he falls he drops his Desert Eagle, which hits 25% harder than a normal one. You have 100 health now, shown with no number: red creeps in from the edges as you get hurt and a heartbeat thumps under 60. Hold a medkit and keep its trigger pulled to heal to full over 5 seconds. If you die the screen fades to black and you're back at camp, without whatever you were carrying (it stays where you fell). Medkits and idols in Sanctum's crates can be picked up now (they couldn't before). The Keeper is drawn only when his shrine can be seen from where you are. `tests/keeper_vr.js` plays the whole fight in an emulated Quest 2.

## Camp (Idol Hands)

Idol Hands' home base: **https://bamflics-max.github.io/Silverback-/camp/**, then **Enter VR**. A two-floor wooden treehouse in a thick forest under a blue sky. You arrive downstairs, facing the camp board on the tree's trunk (level, XP, coins, settings), with three loadout racks, the storage trunk, the idol shelf and the leaderboard (coins, kills, rarest idol) around the room, plus the squad table, a dartboard and the Keeper's wanted poster. The trading post is the camp's shop: a market stall on the porch, its skins and gear hung on the wall behind it, where you'll sell loot and buy things alone or with friends; trading with other players is a separate thing still to come. Upstairs there's a couch, a radio and strings of flags, and each map has a window with a picture of it: jump through **Sanctum**'s onto the balcony (lit with string lights), squeeze grip on its zipline bar and hold on: you ride the cable down over the forest to a deck round a far tree, and once you land the squad leaves in 5 seconds (walk the deck while it counts; drop off it and the trip is cancelled). Let go mid-ride and you fall into the forest. The other two windows are boarded up until their maps exist. Drop off the porch and you land on the forest floor, by a campfire with log seats, a tent and a tire swing. Every tree's trunk and branches are solid, and six climbing trees stand close round the treehouse with limbs a reach apart all the way up, one of them reaching for the deck; or take the ladder back up. Wander too far and you're back in the treehouse. The boards, racks, trunk and shop are only looks for now. Built from `camp/src/`; credits in `camp/CREDITS.md`.

## Temple bazaar (Idol Hands)

The market town: **https://bamflics-max.github.io/Silverback-/market/**, then **Enter VR**, or walk there from camp: a dirt trail leaves the forest floor beside the campfire, past the tent, with a "Temple bazaar" signpost; follow it to its end. A crumbling jungle temple at golden sunset: a sunken courtyard about 50 m across with a stone fountain in the middle (a column spilling a curtain of water, six carved ape statues round it), eight market stalls in a ring for players to rent, the temple's stairs up to its platform with the great brass scale and the shop's counter, an arcade of three arches on the west side with six trade tables in the shade, a fallen colonnade to the east, and the gate to the south where the trail home begins (walk it to its end and you're back at camp, at the trail's far end). Everything you can see is solid and climbable, including the jungle trees. The selling, buying, coin pouch, stall renting and trading come next; trading with other players needs the game to go online first. Built from `market/src/` on top of the camp's pieces; credits in `market/CREDITS.md`.

**The shop and the scale (Dec 8).** Up the temple steps everything you handle sits at an ape's chest, like the base plate's tables. *Selling:* set what you found in the great scale's left pan; the beam tips, the needle on the stone dial swings round to what it's worth (0, 100, 1K, 10K, 100K, 1M, 10M a quarter-turn apart) and the exact sum is carved on the slab under it. Pull the lever in front of the pedestal and the loot is gone: coins spill out of the spout and fly to the pouch on your left hip, which shows how many you have. Idols sell for their full worth (wood 2,000, stone 10,000, jade 75,000, gold 500,000); guns, magazines, medkits, vests and bags for half their shop price. *Buying:* all 15 guns lie on the two benches either side of the scale (pistols and SMGs on the left, long guns on the right), each with its magazine beside it and a price card that also shows the level it unlocks at (pistols 1, SMGs and shotguns 5, rifles 10, the AWP, M249 and AA-12 25); vests Mk I to IV, the two bags and a medkit stand on the counter at the back. Hold what you want (or carry it) and slap one of the three bells: it's paid for, it's yours (a bought gun comes loaded), and it is written to your save. Unpaid things go back to their place when you put them down, and can't leave the temple platform. The bazaar is a market: guns don't fire here. *Practice loot:* a crate by the scale holds an AK-47, its magazine, two wood idols, a stone, a jade and a gold one and a medkit, so there is something to sell before raids bring loot here; it shuts and fills again once it's empty or you've walked off. *The save* (`src/part_save.js`, meant for every page): coins, level, XP and what you've bought, kept in the browser's own storage on your headset under `idolhands.save1`; a new player starts with 5,700 coins. Prices are in the same file. Checked in an emulated Quest 2 by `tests/shop_vr.js` (parts `sell`, `buy`, `bag`, `refill`, `views`); `tests/shop_view.js` takes the look test's pictures. *Fixed on the way (the crates' shared code, so Sanctum too):* a crate that didn't stand at height 0 had its spare magazines laid at height 0, so on Sanctum's upper and lower levels they hung metres above or below their crate (12 of 57 in one check); they now lie in the crate.

## How it's made

- three.js r128 and WebXR, in one page (`index.html`) with no build tools needed to play.
- The movement works like Gorilla Tag's open-source GorillaLocomotion (MIT license, Another Axiom), rewritten in JavaScript for this game. It lives in `src/part4_xr.js`. The loose things have their own small physics in `src/part5_props.js`, and the roofs are in `src/part2e_roofs.js`.
- Everything is drawn from code; there are no model or image files.
- `src/` has every part. Run `python3 build_page.py base_preview.html ../index.html fighter.json page_vr.json` inside `src/` to rebuild `index.html`.
- `tests/` has the checks used while building it: the movement by numbers (`feel1.js` and `feel2.js`, run with `xr_dbg.js`: launches, running and wall climbing checked against Gorilla Tag's own figures), the loose things (`xr_props.js`) and runs in an emulated Quest 2 (`xr_iwer.js`, `xr_roofs.js`, using Meta's IWER). They were written for the machine that built this, so their paths need changing to run elsewhere.
