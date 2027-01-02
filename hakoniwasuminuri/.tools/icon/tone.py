import numpy as np,sys
from PIL import Image
S=int(sys.argv[3]);a=np.fromfile(sys.argv[1],np.float32).reshape(S,S,8)[...,:3]*float(sys.argv[4] if len(sys.argv)>4 else .62)
c=(a*(2.51*a+.03))/(a*(2.43*a+.59)+.14);c=np.clip(c,0,1)**(1/2.2)
l=c.mean(-1,keepdims=True);c=np.clip(l+(c-l)*1.12,0,1)
Image.fromarray((c*255+.5).astype(np.uint8)).save(sys.argv[2])
