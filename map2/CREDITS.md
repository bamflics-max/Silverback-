# Sanctum (map two) — credits

- The ape: "Gorilla Tag type Chimp Player Model" by CartoonsFR (Sketchfab), CC BY 4.0. Shared with the base plate: `models/ape.glb` (credited in `models/CREDITS.md`).
- Cars: Kenney's Car Kit (kenney.nl), CC0. Furniture and other props: Quaternius (quaternius.com), CC0: chairs, bunks, benches (also the shrine's pews), tables, couch, bookshelf, drawers, fridge, the soda cooler (Quaternius' fridge, painted red), kitchen units and sink, bins, stacked air conditioners, tall shelves, wooden boxes and wrapped packages; `src/m2_pack.js` adds the newer ones, converted by `src/pack_convert_m2.py`.
- The vests and the ammo rig (Dec 9): made for this game, no outside model. `../market/src/make_vests.py` builds the four of them round the ape's own measured torso and paints their cloth, webbing and stitching; the result is `../market/src/vest_models.js`.
- The bag on your back (Dec 8): Quaternius' backpack (Survival pack), CC0, the same model the shop sells.
- The Keeper's stone armor: Quaternius' metal armor (RPG Items pack) and shoulder pads (Knight pack), CC0, recoloured as stone. His robe, hood and sleeves are drawn from code in `src/part_keeper_look.js`.
- The guns, magazines, crates and their loot are the base plate's (`plate/src/`, credited in `plate/CREDITS.md`).
- The rooms, textures and signs are drawn from code in `src/`. Which rooms can see which is worked out by `src/pvs.js`.
