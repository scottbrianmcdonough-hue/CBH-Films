import numpy as np,cv2
from numba import njit,prange
@njit(fastmath=True,cache=True)
def bil(a,u,v):
    h,w=a.shape;x=min(max(u*w-.5,0.),w-1.001);y=min(max(v*h-.5,0.),h-1.001);i=int(x);j=int(y);x-=i;y-=j
    return (a[j,i]*(1-x)+a[j,i+1]*x)*(1-y)+(a[j+1,i]*(1-x)+a[j+1,i+1]*x)*y
@njit(fastmath=True,cache=True)
def nea(a,u,v):
    h,w=a.shape;return a[min(max(int(v*h),0),h-1),min(max(int(u*w),0),w-1)]
@njit(fastmath=True,cache=True)
def col(t,u,v,o):
    h,w=t.shape[:2];x=min(max(u*w-.5,0.),w-1.001);y=min(max(v*h-.5,0.),h-1.001);i=int(x);j=int(y);x-=i;y-=j
    for c in range(3):o[c]=(t[j,i,c]*(1-x)+t[j,i+1,c]*x)*(1-y)+(t[j+1,i,c]*(1-x)+t[j+1,i+1,c]*x)*y
@njit(parallel=True,fastmath=True,cache=True)
def march(D,B,T,G,W,H,k,sx,sy,cx,cy,cz,yaw,pit,roll,g0,g1,asp,steps):
    # disparity d (0..1) stands for 1/Z = g0 + g1*d. k is picture heights per screen height, asp the photo's shape
    O=np.zeros((H,W,3),np.float32);Q=np.zeros((H,W),np.float32);dm=g0+g1
    cyw,syw,cp,sp,cr,sr=np.cos(yaw),np.sin(yaw),np.cos(pit),np.sin(pit),np.cos(roll),np.sin(roll)
    for r in prange(H):
        o=np.zeros(3,np.float32)
        for q in range(W):
            x0=(q+.5-W/2)/H/k+sx;y0=(r+.5-H/2)/H/k+sy;x1=x0*cr-y0*sr;y1=x0*sr+y0*cr
            yy=y1*cp-sp*FOC;zz=y1*sp+cp*FOC;xx=x1*cyw+zz*syw;zz=-x1*syw+zz*cyw
            X=xx/zz*FOC;Y=yy/zz*FOC   # on the photo's own plane
            i0=min(dm*1.02,1./(cz+.04));st=(i0-g0*.98)/steps;hit=0;pf=-1.;u=v=0.;w=i0
            for s in range(steps+1):
                w=i0-st*s;Z=1./w;z=Z-cz;u=(cx+z*X)/Z/asp+.5;v=(cy+z*Y)/Z+.5
                f=g0+g1*nea(D,u,v)-w
                if f>=0:
                    if s==0 or f<st*2.2+.012*g1:
                        # tighten up on the surface
                        a=w;b=w+st
                        for _ in range(6):
                            m=.5*(a+b);Z=1./m;z=Z-cz;uu=(cx+z*X)/Z/asp+.5;vv=(cy+z*Y)/Z+.5
                            if g0+g1*bil(D,uu,vv)>=m:a=m
                            else:b=m
                        Z=1./a;z=Z-cz;u=(cx+z*X)/Z/asp+.5;v=(cy+z*Y)/Z+.5;w=a;hit=1;break
                    if g0+g1*bil(B,u,v)>=w:hit=2;break
            Q[r,q]=1./w-cz
            if u<0 or u>1 or v<0 or v>1:
                Q[r,q]=-1.
                if u*asp>-BO and (u-1)*asp<BO and v>-BO and v-1<BO:O[r,q,0]=228;O[r,q,1]=239;O[r,q,2]=245
                continue
            if hit==2:col(G,u,v,o)
            else:col(T,u,v,o)
            O[r,q,0]=o[0];O[r,q,1]=o[1];O[r,q,2]=o[2]
    return O,Q
BO=.022   # the photo's pale border
FOC=1.15   # focal length in photo heights
class Scene:
    def __init__(s,n,zn,zf):
        import os;z=np.load(n+'_L.npz');s.D,s.B=z['s'],z['b'];p=n+'_4k.png';s.T=cv2.imread(p if os.path.exists(p) else n+'.jpg');s.G=cv2.imread(n+'_bg.png');s.g0=1/zf;s.g1=1/zn-1/zf;s.asp=s.T.shape[1]/s.T.shape[0]
    def view(s,u=.5,v=.5,k=1.,z=0.,x=0.,y=0.,Zt=1e9,px=0.,py=0.):
        # frame on (u,v), walk z towards it, step x,y aside but keep looking at the target Zt away; px,py slide the picture on screen
        X=(u-.5)*s.asp;Y=v-.5;x*=FOC;y*=FOC;return dict(k=k,sx=X-x/(Zt-z)-px,sy=Y-y/(Zt-z)-py,cx=z*X+x,cy=z*Y+y,cz=z)
    def shot(s,V,W=1080,H=1920,ss=1.6,steps=72,T=None,G=None):
        T=s.T if T is None else T;m=min(1.,max(.25,V['k']*1.2*ss*H/3072*(1 if H>1000 else 1)))
        if m<.97:T=cv2.resize(T,None,fx=m,fy=m,interpolation=3)
        o,q=march(s.D,s.B,T,s.G if G is None else G,int(W*ss),int(H*ss),V['k'],V['sx'],V['sy'],V['cx'],V['cy'],V['cz'],0.,0.,0.,s.g0,s.g1,s.asp,steps)
        if ss!=1:o=cv2.resize(o,(W,H),interpolation=3);q=cv2.resize(q,(W,H),interpolation=3)
        return o,q
    def Z(s,u,v):return 1/(s.g0+s.g1*float(s.D[int(v*s.D.shape[0]),int(u*s.D.shape[1])]))
