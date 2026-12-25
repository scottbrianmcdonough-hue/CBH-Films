# cuts the four photos into the few real objects the walk needs, each with a clean edge and a filled background
import cv2,numpy as np
from PIL import Image
P='../v2/';gb=cv2.GaussianBlur;rs=lambda a,w,h,i=3:cv2.resize(a,(w,h),interpolation=i)
def save(n,im,a=None,q=82):
    im=np.clip(im,0,255).astype('u1')[...,::-1]
    if a is not None:im=np.dstack([im,(np.clip(a,0,1)*255).astype('u1')])
    Image.fromarray(im).save(f'site/img/{n}.webp',quality=q,method=4,exact=True)
def fill(im,m,q=4):   # smooth fill from whatever is nearest, with a little of the photo's own grain
    h,w=m.shape;s=rs(im,w//q,h//q).astype('f4');k=1-rs(m.astype('f4'),w//q,h//q,1);k=(k>.98).astype('f4');acc=np.zeros_like(s);ww=np.zeros_like(k)
    for sg in(2.5,6,14,32,70,140):
        a=gb(s*k[...,None],(0,0),sg);b=gb(k,(0,0),sg);g=np.clip(b*4,0,1)*(1-ww);acc+=a/np.maximum(b,1e-4)[...,None]*g[...,None];ww+=g
    f=rs(acc/np.maximum(ww,1e-4)[...,None],w,h,2);m=gb(m.astype('f4'),(0,0),2)[...,None];nz=gb(np.random.default_rng(1).normal(0,1,(h,w)).astype('f4'),(0,0),1.2)[...,None]*6
    return im*(1-m)+(f+nz*(f.mean(2,keepdims=True)/140))*m
yy,xx=np.mgrid[0:1,0:1]
# --- the house, cut from its sky
W,H=3200,1800;im=rs(cv2.imread(P+'manor_4k.png'),W,H).astype('f4');b,g,r=im.transpose(2,0,1);V,U=np.mgrid[0:H,0:W].astype('f4');V/=H;U/=W
d=rs(np.load(P+'manor.npy').astype('f4'),W,H,1)
blue=(b-r)/np.maximum(b,1);sky=((b>g*1.02)&(b>110)&(blue>.10)&(V<.5)&(d<.06)).astype('u1');sky=cv2.morphologyEx(sky,cv2.MORPH_OPEN,np.ones((3,3),'u1'))
n,l,st,_=cv2.connectedComponentsWithStats(sky);sky=np.isin(l,[i for i in range(1,n) if st[i,4]>40]).astype('u1')
near=cv2.dilate(cv2.morphologyEx(1-sky,cv2.MORPH_CLOSE,np.ones((61,61),'u1')),np.ones((13,13),'u1'));F=fill(im,near|(V>.5).astype('u1'),8);
save('sky',rs(F[:int(.62*H)],1600,int(1600/W*.62*H)))
dist=np.sqrt(((im-F)**2).sum(2));a=np.clip((dist-14)/70,0,1);solid=cv2.erode(1-sky,np.ones((7,7),'u1'));a=np.where((solid>0)|(V>.5),1,a);a=np.where(cv2.erode(sky,np.ones((9,9),'u1'))>0,0,a)
C=np.where((a>.05)[...,None],(im-(1-a[...,None])*F)/np.maximum(a,.05)[...,None],im);C=np.clip(C,0,255);bl=C*1;m=cv2.erode((a>.95).astype('u1'),np.ones((3,3),'u1'))[...,None];ex=fill(C,1-m[...,0],4);C=np.where(a[...,None]>.6,C,ex);save('house',C,a,80)
# --- the rose wall: longer and taller than the photo, with a real opening where the door is
w,h=1900,1069;im=rs(cv2.imread(P+'door_4k.png'),w,h).astype('f4');L,T=int(.45*w),int(.5*h);CW,CH=w+2*L,h+T
Y,X=np.mgrid[0:CH,0:CW].astype('f4');u=(X-L)/w;v=(Y-T)/h
def samp(u,v):return cv2.remap(im,(u*w).astype('f4'),(v*h).astype('f4'),1,borderMode=cv2.BORDER_REFLECT)
base=samp(np.clip(u,0,1),np.clip(v,0,1));
def tile(o,vv):   # more of the same wall, taken from the part with no door and never mirrored
    p=.53;A=(u+o)%p;B=(u+o+p/2)%p;k=np.clip(np.minimum(A,p-A)/.06,0,1)[...,None];return samp(.02+A,vv)*k+samp(.02+B,vv)*(1-k)
side=np.where((v<0)[...,None],tile(.37,np.clip(v+.56,0,1)),tile(.31,np.clip(v,0,1)));up=tile(.37,np.clip(v+.56,0,1));right=side
s=lambda a,b,x:np.clip((x-a)/(b-a),0,1)[...,None]
lay=np.where((u>.75)[...,None],right,side);o=base*1
o=o*(1-s(.02,-.02,u))+side*s(.02,-.02,u);o=o*(1-s(.95,1.,u))+right*s(.95,1.,u);t=s(.05,-.015,v);o=o*(1-t)+up*t
bb,gg,rr=o.transpose(2,0,1)
# the opening: the door's outline, less any roses and plants in front of it
poly=np.array([(.604,.10),(.838,.10),(.838,.885),(.604,.90)]);D=np.zeros((CH,CW),'u1');cv2.fillPoly(D,[(poly*[w,h]+[L,T]).astype('i4')],1)
hsv=cv2.cvtColor(np.clip(o,0,255).astype('u1'),cv2.COLOR_BGR2HSV);hu,sa,va=hsv.transpose(2,0,1)
pink=((hu>160)|(hu<3))&(sa>110)&(va>90);leaf=(hu>24)&(hu<85)&(sa>70)&(va>62)
fr=(pink|leaf).astype('u1');zone=(v<.27)|(v>.76);fr=fr*zone;fr=cv2.morphologyEx(fr,cv2.MORPH_CLOSE,np.ones((7,7),'u1'));fr=cv2.morphologyEx(fr,cv2.MORPH_OPEN,np.ones((3,3),'u1'))
n,l,st,_=cv2.connectedComponentsWithStats(fr);fr=np.isin(l,[i for i in range(1,n) if st[i,4]>260]).astype('u1');fr|=((v<.115)|(v>.875)).astype('u1')
hole=gb((D*(1-fr)).astype('f4'),(0,0),.9);a=1-hole
# leafy top edge
lum=gb(o.mean(2),(0,0),2);rag=(v+.5)/.10+(lum/255-.42)*1.6;a=np.minimum(a,np.clip((rag-.5)*6,0,1))
save('wall',o,a,80)
x0,x1,y0,y1=[int(t) for t in(.604*w,.838*w,.10*h,.90*h)];leafim=im[y0:y1,x0:x1];f=fr[T+y0:T+y1,L+x0:L+x1];leafim=fill(leafim,cv2.dilate(f,np.ones((9,9),'u1')),2);save('leaf',rs(leafim,512,1024),None,84)
np.save('relief.npy',rs(np.load(P+'door.npy').astype('f4'),160,90,1))
# --- the library: room, two armchairs, the sofa and the red chair in front
w,h=2400,1350;im=rs(cv2.imread(P+'library_4k.png'),w,h).astype('f4');d=rs(np.load(P+'library.npy').astype('f4'),w,h,1);V,U=np.mgrid[0:h,0:w].astype('f4');V/=h;U/=w;q=np.sqrt(np.clip(d,0,1))
def big(m):
    m=cv2.morphologyEx(m.astype('u1'),cv2.MORPH_OPEN,np.ones((5,5),'u1'));n,l,st,_=cv2.connectedComponentsWithStats(m);return (l==1+np.argmax(st[1:,4])).astype('u1')
sofa=big((q>.60)&(U<.45)&(V>.66));red=big((q>.62)&(U>.68)&(V>.76))
np.save('q.npy',rs(q,960,540,1))
def outline(pts):m=np.zeros((h,w),'u1');cv2.fillPoly(m,[(np.array(pts)*[w,h]).astype('i4')],1,cv2.LINE_AA);return m
def grab(m,it=3):   # settle a rough outline onto the real edge
    k=np.ones((3,3),'u1');s=rs(im,w//2,h//2).astype('u1');m=rs(m,w//2,h//2,0);g=np.where(cv2.dilate(m,k,iterations=9)==0,0,np.where(cv2.erode(m,k,iterations=9)>0,1,np.where(m>0,3,2))).astype('u1');cv2.grabCut(s,g,None,np.zeros((1,65)),np.zeros((1,65)),it,cv2.GC_INIT_WITH_MASK);r=((g==1)|(g==3)).astype('u1');r=big(r);r=cv2.morphologyEx(r,cv2.MORPH_CLOSE,np.ones((9,9),'u1'));return (gb(rs(r.astype('f4'),w,h,1),(0,0),4)>.5).astype('u1')
cl=grab(outline([(.350,.485),(.360,.478),(.462,.478),(.470,.50),(.470,.665),(.474,.68),(.474,.735),(.468,.76),(.350,.76),(.342,.74),(.340,.665),(.350,.64)]))
cr=grab(outline([(.572,.50),(.590,.487),(.690,.497),(.700,.51),(.685,.66),(.682,.80),(.676,.875),(.668,.875),(.662,.815),(.590,.815),(.586,.895),(.576,.895),(.570,.81),(.505,.785),(.494,.76),(.494,.68),(.505,.665),(.560,.655),(.585,.60),(.575,.55)]))
allm=sofa|red|cl|cr;Z=[('sofa',sofa),('red',red),('chairl',cl),('chairr',cr)]
bg=fill(im,cv2.dilate(allm,np.ones((9,9),'u1')),4);save('room',bg,None,80)
rest=im*1
for n,m in Z:
    e=cv2.erode(m,np.ones((5,5),'u1'));al=gb(e.astype('f4'),(0,0),1.2);col=fill(rest,1-e,4);ys,xs=np.where(m>0);print(n,round(xs.min()/w,4),round((xs.max()+1)/w,4),round(ys.min()/h,4),round((ys.max()+1)/h,4));s=np.s_[ys.min():ys.max()+1,xs.min():xs.max()+1];save(n,col[s],al[s],82)
