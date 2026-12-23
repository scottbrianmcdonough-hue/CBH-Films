# the room the gold reflects: near black, tall soft windows, and hundreds of warm fairy lights
import numpy as np;from PIL import Image
from scipy.ndimage import gaussian_filter as gf
import warnings;warnings.filterwarnings('ignore')
W,H=2048,1024;r=np.random.default_rng(5);yy,xx=np.mgrid[0:H,0:W]
base=np.zeros((H,W,3));g=np.exp(-((yy-H*.62)/260.)**2);base+=g[...,None]*np.array([.030,.021,.013]);base+=np.exp(-((yy-H*.1)/200.)**2)[...,None]*np.array([.012,.016,.024])
def soft(cx,cy,w,h,c,s):
    m=((abs(xx-cx)<w/2)&(abs(yy-cy)<h/2)).astype(float);return gf(m,s,mode='wrap')[...,None]*np.array(c)
base+=soft(W*.33,H*.40,120,560,[3.4,3.0,2.5],16)+soft(W*.70,H*.44,60,620,[2.2,1.8,1.35],10)+soft(W*.5,H*.07,620,70,[2.6,2.4,2.1],18)+soft(W*.06,H*.45,190,420,[1.1,1.25,1.5],40)

for cx in (W*.75,): base+=(np.exp(-((xx-cx)/330.)**2-((yy-H*.40)/250.)**2))[...,None]*np.array([.98,.90,.78])*.78
L=np.zeros((H,W));
for i in range(420):
    x=r.integers(0,W);y=int(np.clip(r.normal(H*.52,H*.17),60,H-60));L[y,x]+=r.uniform(.5,1.4)*(.12 if abs(x-W*.75)<260 else 1)
dots=gf(L,3.2,mode='wrap')*2*np.pi*3.2**2*9+gf(L,13,mode='wrap')*2*np.pi*13**2*.25
np.savez('env.npz',base=base.astype('f4'),dots=(dots[...,None]*np.array([1.,.78,.52])).astype('f4'))
