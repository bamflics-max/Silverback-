#!/bin/sh
# builds the night raid look test, then gives it its own heading
set -e
cd /home/claude/club
mkdir -p out_raid_vr
python3 build_page.py /home/claude/silverback-beta/index.html out_raid_vr/index.html fighter.json page_raid_vr.json >/dev/null
python3 - <<'PY'
p = 'out_raid_vr/index.html'; s = open(p).read()
for a, b in [('<h1 class="logo">Silverback</h1>', '<h1 class="logo">Night raid</h1>'), ('3D view of the Silverback night raid', '3D view of the night raid'),
             ('</style>', ':root{--accent:#4fd97f;--accent-deep:#0d3a20}\n.logo{font-family:var(--body);font-weight:650;font-size:clamp(22px,6vw,30px);letter-spacing:-.02em;-webkit-text-stroke:0;text-shadow:0 1px 10px rgba(0,0,0,.7)}\n.hint{top:16px}\n.picks{background:linear-gradient(to top,rgba(8,10,14,.78),rgba(8,10,14,0))}\n.xr{background:var(--accent) !important;color:#06210f !important}\n</style>')]:
    assert s.count(a) >= 1, a
    s = s.replace(a, b, 1)
open(p, 'w').write(s)
PY
node -e "
const fs=require('fs');const h=fs.readFileSync('out_raid_vr/index.html','utf8');const all=[...h.matchAll(/<script>\n([\s\S]*?)<\/script>/g)];const m=all[all.length-1];try{new Function(m[1]);console.log('parses', Math.round(h.length/1024)+' KB')}catch(e){console.log('SYNTAX',e.message)}"
