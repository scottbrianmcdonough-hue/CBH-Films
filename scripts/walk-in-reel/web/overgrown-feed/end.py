# end.py   the walk shrinks back into the post as four photos, then one of them opens again: the first frame
import sys,cv2,numpy as np,os;from multiprocessing import Pool
rd=lambda p:cv2.imread(p).astype('f4');W,H=1080,1350;BX=(36.,269.8,1008.,653.4);G=8.;tw,th=(BX[2]-G)/2,(BX[3]-G)/2
R=[(BX[0]+i%2*(tw+G),BX[1]+i//2*(th+G),tw,th) for i in range(4)];D={}
def sm(a,b,x):x=min(1,max(0,(x-a)/(b-a)));return x*x*x*(x*(6*x-15)+10)
def load():
    first=rd('feed/first.jpg');x,y,w,h=BX;ui=cv2.resize(rd('feed/ui.png'),(W,H),interpolation=cv2.INTER_AREA)
    D.update(ui=ui,first=first,rose=cv2.warpAffine(first,np.float32([[1,0,-x],[0,1,-y]]),(1008,653),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)[1:-1,1:-1],wood=rd('film_plain/0000.jpg'),house=rd('film_clean/0300.jpg'),room=rd('film_clean/0790.jpg'))
def lay(im,src,r):   # a photo filling its box, never stretched
    x,y,w,h=r;sh,sw=src.shape[:2];s=max(w/sw,h/sh);S=src if s>.72 else cv2.GaussianBlur(src,(0,0),.40/s);ox=x+w/2-sw*s/2;oy=y+h/2-sh*s/2
    p=cv2.warpAffine(S,np.float32([[s,0,ox+(s-1)/2],[0,s,oy+(s-1)/2]]),(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    X=np.arange(W)+.5;Y=np.arange(H)+.5;mx=np.clip(np.minimum(X-x,x+w-X)+.5,0,1);my=np.clip(np.minimum(Y-y,y+h-Y)+.5,0,1);m=(my[:,None]*mx[None])[...,None].astype('f4');return im*(1-m)+p*m
def mix(a,b,k):   # sizes change by proportion so the speed feels even
    w,h=(np.exp(np.log(a[i])*(1-k)+np.log(b[i])*k) for i in(2,3));q=(h-a[3])/(b[3]-a[3]) if a[3]!=b[3] else k;cx=a[0]+a[2]/2+(b[0]+b[2]/2-a[0]-a[2]/2)*q;cy=a[1]+a[3]/2+(b[1]+b[3]/2-a[1]-a[3]/2)*q;return cx-w/2,cy-h/2,w,h
def one(f):
    cv2.setNumThreads(1)
    if not D:load()
    g=f-725;out=np.zeros((H,W,3),'f4');mv=0<g<42 or 72<g<105;N=14 if mv else 1;w=None
    if g<20:w=rd(f'feed_tail/{f:04d}.jpg')
    for j in range(N):
        t=g+((j-(N-1)/2)/N*.55 if mv else 0);a=sm(0,42,t);b=sm(73,104,t);im=D['ui']
        if a<1:
            r=mix((0,0,W,H),R[0],a);im=lay(im,D['house'],R[1]);im=lay(im,D['rose'],R[2]);im=lay(im,D['room'],R[3]);wood=D['wood']
            if w is not None:
                k=sm(1,15,t);big=wood.copy();p=cv2.resize(w,(864,1080),interpolation=cv2.INTER_AREA);big[:,528:1392]=p*(1-k)+big[:,528:1392]*k;wood=big
            im=lay(im,wood,r) if g else w
        elif b<1:
            for n,q in(('wood',0),('house',1),('room',3)):im=lay(im,D[n],R[q])
            im=lay(im,D['rose'],mix(R[2],BX,b))
        else:im=D['first']
        out+=np.clip(im,0,255)/N
    d=sys.argv[2] if len(sys.argv)>2 else 'feed_plain';cv2.imwrite(f'{d}/{f:04d}.jpg',np.clip(out+.5,0,255).astype('u1'),[1,97])
if __name__=='__main__':
    a=sys.argv[1];L=range(*map(int,a.split(':'))) if ':' in a else [int(x) for x in a.split(',')]
    with Pool(2) as p:p.map(one,L)
