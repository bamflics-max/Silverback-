import sys,zlib,struct
from PIL import Image
b=b''.join(Image.open(f).convert('RGB').tobytes()[:470000] for f in sys.argv[2:]);n=struct.unpack('<I',b[:4])[0];d=zlib.decompress(b[4:4+n]);o=0
while o<len(d):
    a,c=struct.unpack('<II',d[o:o+8]);o+=8;nm=d[o:o+a].decode();o+=a;open(sys.argv[1]+'/'+nm,'wb').write(d[o:o+c]);o+=c;print(nm,c)
