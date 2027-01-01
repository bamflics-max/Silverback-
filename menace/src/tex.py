# the kit's textures, with its bump and shade maps painted in, as one stack of 1024 squares
from PIL import Image
import numpy as np,os
D="/tmp/assets/tilakverse-assets/quaternius/downtown-city-megakit/Exports/glTF (Godot)/"
O='/home/claude/menace/site/data/tex/';os.makedirs(O,exist_ok=True)
Z=1024
def im(n,m='RGB'): return np.asarray(Image.open(D+n).convert(m).resize((Z,Z),Image.LANCZOS)).astype(np.float32)/255
def bake(out,base,nrm,orm,ao=1.0,bump=.55,gain=1.0):
    b=im(base)**2.2
    if orm: a=im(orm)[...,0:1]; b*=1-ao*(1-a)
    if nrm:
        n=im(nrm)*2-1; l=np.array([.35,.62,.70]); l/=np.linalg.norm(l); d=(n*l).sum(-1,keepdims=True)/l[2]; b*=np.clip(1+bump*(d-1),.25,1.8)
    Image.fromarray((np.clip(b*gain,0,1)**(1/2.2)*255).astype(np.uint8)).save(O+out+'.webp',quality=82,method=6)
bake('0','T_RedBrick_BaseColor.png','T_RedBrick_Normal.png','T_RedBrick_ORM.png',1,.8,1.25)
bake('1','T_Trim_BaseColor.png','T_Trim_Normal.png','T_Trim_ORM.png',1,.8)
bake('2','T_MetalConcrete_BaseColor.png','T_MetalConcrete_Normal.png','T_MetalConcrete_ORM.png',1,.8,1.1)
bake('3','T_Concrete_BaseColor.png','T_Concrete_Normal.png','T_Concrete_ORM.png',1,.7)
bake('4','T_Concrete_Asphalt_BaseColor.png','T_Concrete_Normal.png',None,1,.6,1.35)
bake('5','T_RoofSlate_BaseColor.png','T_RoofSlate_Normal.png','T_RoofSlate_ORM.png',1,.8,1.2)
bake('6','T_Ornaments_BaseColor.png','T_Ornaments_Normal.png','T_Ornaments_ORM.png',1,.8)
bake('7','T_lit_interior_1.png',None,None);bake('8','T_lit_interior_2.png',None,None);bake('9','T_dark_interior.png',None,None)
bake('10','T_Dirt_BaseColor.png','T_Dirt_Normal.png','T_Dirt_ORM.png',1,.6)
Image.open(D+'T_Street_Decals.png').convert('RGBA').resize((Z,Z),Image.LANCZOS).save(O+'12.webp',quality=82,method=6)
print({f:os.path.getsize(O+f)//1024 for f in sorted(os.listdir(O))})
