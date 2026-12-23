# tween.py src dst : fills the gaps between rendered frames by following how each part of the picture moves
import cv2,numpy as np,glob,os,sys
src,dst=sys.argv[1:3];LIM=int(sys.argv[3]) if len(sys.argv)>3 else 300;os.makedirs(dst,exist_ok=True);cv2.setNumThreads(3)
K=sorted(int(os.path.basename(p)[:4]) for p in glob.glob(src+'/*.png'))
def rd(i):
    a=cv2.imread(f'{src}/{i:04d}.png',-1).astype('f4')/255;a=cv2.resize(a,(1080,1920),interpolation=cv2.INTER_CUBIC) if a.shape[0]!=1920 else a;a=a.clip(0,1);a[...,:3]*=a[...,3:];return a
gy=lambda a:(np.clip(a[...,:3]+(1-a[...,3:])*.12,0,1)**.6*255).astype('u1')
def wr(i,a):
    b=a.copy();al=np.maximum(b[...,3:],1e-4);b[...,:3]=b[...,:3]/al;cv2.imwrite(f'{dst}/{i:04d}.png',(b.clip(0,1)*255+.5).astype('u1'),[cv2.IMWRITE_PNG_COMPRESSION,1])
yy,xx=np.mgrid[0:1920,0:1080].astype('f4');D=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
w=lambda a,f,t:cv2.remap(a,xx+f[...,0]*t,yy+f[...,1]*t,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
for a,b in zip(K,K[1:]+[None]):
    if os.path.exists(f'{dst}/{a:04d}.png') and (b is None or b-a==1 or a>=LIM or os.path.exists(f'{dst}/{b-1:04d}.png')): continue
    A=rd(a);wr(a,A)
    if b is None or b-a==1 or a>=LIM or b-a>12: continue
    B=rd(b);ga,gb=[cv2.cvtColor(gy(v),cv2.COLOR_BGR2GRAY) for v in(A,B)];F=D.calc(ga,gb,None);G=D.calc(gb,ga,None)
    for i in range(a+1,b):
        t=(i-a)/(b-a);wr(i,w(A,F,-t).clip(0,1)*(1-t)+w(B,G,-(1-t)).clip(0,1)*t)
