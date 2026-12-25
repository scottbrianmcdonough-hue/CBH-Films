import sys,os,subprocess,tempfile
from cam import *
from scipy.interpolate import PchipInterpolator as PC
from PIL import Image,ImageDraw,ImageFont
W,H=1080,1920;F='/home/user/stories3d/'
TEXT=0;OPEN='Saturday afternoon';LINE='Just in time for tea'
DOOR,T1,T2,OUT,END=240,360,450,510,615
S={n:Scene(n,1.,zf) for n,zf in(('exterior',14.),('tea-by-the-fire',6.),('main-hall',6.),('afternoon-tea',6.))}
def grade(n,g,gain=1.):
    lut=(np.clip((np.arange(256)/255.)**g*gain,0,1)*255).astype('u1');S[n].T=cv2.LUT(S[n].T,lut);S[n].G=cv2.LUT(S[n].G,lut)
grade('tea-by-the-fire',.84,1.04);
for A in('T','G'):
    a=getattr(S['tea-by-the-fire'],A).astype('f4');y=a.mean(2,keepdims=True);w=np.clip(1.25-y/200,0,1);a=a*(1-w)+a*np.array([.90,.93,1.14],'f4')*w;setattr(S['tea-by-the-fire'],A,np.clip(a,0,255).astype('u1'))
grade('afternoon-tea',.92)
sm=lambda a,b,x:(lambda t:t*t*t*(t*(6*t-15)+10))(np.clip((x-a)/(b-a),0,1))
def key(*p):
    f,v=zip(*p);return PC(f,v,extrapolate=False) if len(p)>2 else (lambda x:np.interp(x,f,v))
def at(c,f):
    return float(c(np.clip(f,c.x[0],c.x[-1]))) if hasattr(c,'x') else float(c(f))
def ez(f,*p):   # eased between points
    for (a,x),(b,y) in zip(p,p[1:]):
        if f<=b:return x+(y-x)*float(sm(a,b,f))
    return p[-1][1]
K0=.2755;PY=-.045
zE=PC([0,52,75,100,140,178,200,220,238,262],[0,0,.10,.55,1.85,3.1,4.05,5.3,6.5,6.9]);bob=lambda f,a=1:a*.012*np.sin(f*2*np.pi/30.)
BED=np.zeros((1080,1920),'u1');cv2.fillPoly(BED,[np.array([(268,250),(258,300),(236,330),(185,365),(125,425),(82,490),(100,575),(165,600),(50,630),(30,700),(1100,700),(1100,60),(560,20),(360,100),(330,190),(290,215)])+(820,380)],255);BED=cv2.dilate(BED,np.ones((15,15),'u1'));BED=np.dstack([BED]*3)
def soft(o,V,f):   # the flower bed you brush past falls out of focus, as it would for a real lens
    g=float(sm(66,120,f))
    if g<=0 or f>172:return o
    m,_=S['exterior'].shot(V,W=270,H=480,ss=2,T=BED,G=BED,steps=60);m=cv2.dilate(np.clip(m[...,0]/255,0,1),np.ones((9,9),'u1'));m=cv2.GaussianBlur(m,(0,0),5);m=np.clip(cv2.resize(m,(W,H),interpolation=1)*1.15,0,1)[...,None]
    if m.max()<.02:return o
    p=cv2.resize(o,(W//4,H//4),interpolation=3);M=cv2.resize(m,(W//4,H//4),interpolation=3)[...,None]
    s1=max(.5,(2+17*g)/4);b=cv2.GaussianBlur(p*M,(0,0),s1)/np.maximum(cv2.GaussianBlur(M,(0,0),s1),1e-3)[...,None];b=cv2.resize(b,(W,H),interpolation=3)   # only the bed's own colours, no halo
    t=m*min(1,g*4);return o*(1-t)+b*t
def ext(f):
    z=float(zE(min(f,262)));k=K0*(1/K0)**float(sm(26,96,f));q=(k-K0)/(1-K0);return S['exterior'].view(u=.5+(.465-.5)*float(sm(40,130,f)),v=.5+.0*q,k=k,z=z,x=.13*float(sm(90,190,f))*(1-.75*float(sm(205,250,f))),y=bob(f,float(sm(80,120,f))*(1-float(sm(200,240,f)))),Zt=6.96,py=PY*(1-float(sm(26,96,f))))
def fire(f):
    t=f-DOOR;z=.05+1.45*float(sm(-70,150,t));p=float(sm(T1-DOOR-9,T1-DOOR+9,t));return S['tea-by-the-fire'].view(u=.45,v=.5,z=z,y=bob(f,.35*(1-p)),Zt=3.6,px=-.62*p)
def hall(f):
    t=f-T1;p=1-float(sm(-9,11,t));q=float(sm(T2-T1-9,T2-T1+9,t));return S['main-hall'].view(u=.5,v=.5,z=.02+1.05*float(sm(-25,120,t)),y=bob(f,.3*(1-p)*(1-q)),Zt=4.1,px=.62*p-.62*q)
def tea(f):
    t=f-T2;p=1-float(sm(-9,12,t));o=float(sm(OUT-T2-4,OUT-T2+52,t));k=(1+.20*float(sm(-14,64,t)))**(1-o)*K0**o;z=.115*float(sm(-20,62,t))*(1-float(sm(OUT-T2-10,OUT-T2+44,t)));return S['afternoon-tea'].view(u=.625+(.5-.625)*o,v=.52+(.5-.52)*o,k=k,z=z,Zt=1.6,px=.62*p,py=PY*o,x=.02*np.sin(max(t,0)/38.)*(1-o))
# living flames: the fire's own pixels ripple upwards and its light breathes
FT=S['tea-by-the-fire'].T;fh,fw=FT.shape[:2];fx0,fx1,fy0,fy1=[int(a) for a in(.455*fw,.53*fw,.42*fh,.60*fh)];FS=FT[fy0:fy1,fx0:fx1].copy();yy,xx=np.mgrid[0:fy1-fy0,0:fx1-fx0].astype('f4');fm=np.exp(-(((xx-.5*(fx1-fx0))/(.33*(fx1-fx0)))**2+((yy-.52*(fy1-fy0))/(.36*(fy1-fy0)))**2)**2)
FIRE=0   # Scott: no fire effect, the photo's own fire is enough
def flames(f):
    if not FIRE:return 1.
    a=fm*np.clip(1.15-yy/(fy1-fy0),.1,1);d=a*(11*np.sin(yy/46.+f*.42)+7*np.sin(yy/21.+f*.71+xx/60.));e=a*(14*np.sin(xx/38.+f*.33)+9*np.sin(yy/70.+f*.53));g=1+.10*np.sin(f*.47)+.07*np.sin(f*1.13+1)
    r=cv2.remap(FS,xx+d.astype('f4'),yy+e.astype('f4'),1,borderMode=2).astype('f4');FT[fy0:fy1,fx0:fx1]=np.clip(r*(1+(g-1)*fm[...,None]),0,255).astype('u1');return g
# the open doorway, as a shape on the photo, so it tracks with the walk
P=np.array([(270,300),(340,277),(430,267),(540,267),(620,284),(680,315),(675,948),(490,945),(486,840),(465,815),(400,800),(340,775),(272,770)])*.6*.5+np.array([1180,615]);DM=np.zeros((1620,2880,3),'u1');cv2.fillPoly(DM,[P.astype('i4')],(255,)*3);DM=cv2.GaussianBlur(DM,(0,0),1.5);DG=np.zeros((1080,1920,3),'u1')
CG={}
def font(n,s):
    if (n,s) not in CG:CG[n,s]=ImageFont.truetype(F+n+'.ttf',s)
    return CG[n,s]
def txt(lines):   # (text, font, size, y, colour): returns a flat colour and alpha layer
    im=Image.new('RGBA',(W,H),(245,239,227,0));al=np.zeros((H,W),'f4');co=np.zeros((H,W,3),'f4')
    for t,fn,s,y,c in lines:
        m=Image.new('L',(W,H),0);ImageDraw.Draw(m).text((W/2,y),t,font=font(fn,s),fill=255,anchor='mm');m=np.asarray(m).astype('f4')/255;co=co*(1-m[...,None])+np.array(c[::-1],'f4')*m[...,None];al=np.maximum(al,m)
    return co/np.maximum(al,1e-3)[...,None],al
CR=(245,239,227);GO=(199,171,119)
def lay(o,L,a,wipe=None):
    c,m=L;m=m*a
    if wipe is not None:m=m*np.clip((wipe*(W+260)-130-np.arange(W)+0)/130,0,1)[None]
    return o*(1-m[...,None])+c*m[...,None]
def shade(o,y,a,h=95,w=430,st=.45):
    g=st*a*np.exp(-((np.arange(H)[:,None]-y)/h)**2)*np.exp(-((np.arange(W)[None]-W/2)/w)**4);return o*(1-g[...,None])
def word(o,q,V,s,size,Zw,v0,a,u0=.0,occ=0):   # a line standing in the scene at depth Zw: nearer things pass in front of it
    if a<=0 or Zw-V['cz']<.12:return o
    c,m=txt([(s,'CG6',int(size*1.7),H/2,CR)]) if (s,size) not in TX else TX[s,size];TX[s,size]=(c,m);k0=1
    # where the board sits on screen: it was laid out for the view at the scene's start
    zz=Zw-V['cz'];X0,Y0=u0,v0;k=Zw/zz/1.7*V['k'];cxs=((X0*Zw-V['cx'])/zz-V['sx'])*V['k'];cys=((Y0*Zw-V['cy'])/zz-V['sy'])*V['k'];M=np.array([[k,0,W/2+cxs*H-k*W/2],[0,k,H/2+cys*H-k*H/2]],'f4')
    m2=cv2.warpAffine(m,M,(W,H),flags=2)*a*(np.clip((q-zz)/.10+.5,0,1) if occ else 1);sh=cv2.GaussianBlur(m2,(0,0),34)*(2.0 if occ==0 and size>80 else .75);sh=np.clip(sh+cv2.GaussianBlur(m2,(0,0),5)*.35,0,.62);o=o*(1-sh[...,None]);return o*(1-m2[...,None])+np.array(CR[::-1],'f4')*m2[...,None]
TX={}
def end(o,f):
    a=float(sm(OUT+44,OUT+66,f))
    if a<=0:return o
    from_=OUT+44
    L=TX.get('end') or txt([('WEST YORKSHIRE','OS6',30,1290,GO),('Holdsworth House','CG6',104,1372,CR),('Book your stay','CGi',50,1462,CR)]);TX['end']=L;o=lay(o,L,1,wipe=float(sm(from_,from_+34,f)))
    cr=TX.get('cr')
    if cr is None:
        import json;q=np.zeros((1808,2140),'u1')
        for subs in json.load(open(F+'mark.json')):cv2.fillPoly(q,[np.round(np.array(z)*4).astype('i4') for z in subs],255)
        ys,xs=np.where(q>0);q=q[ys.min():ys.max()+1,xs.min():xs.max()+1];q=cv2.resize(q,(int(150*q.shape[1]/q.shape[0]),150),interpolation=3);cr=np.dstack([np.full_like(q,v) for v in(0x55,0x9E,0xC3)]+[q]);TX['cr']=cr
    h,w=cr.shape[:2];y,x=395-h//2,(W-w)//2;m=cr[...,3:].astype('f4')/255*a;o[y:y+h,x:x+w]=o[y:y+h,x:x+w]*(1-m)+cr[...,:3]*m;return o
def one(f):
    n='exterior' if f<DOOR+12 else 'x'
    def E(f):
        V=ext(f);o,q=S['exterior'].shot(V);o=soft(o,V,f)
        a=float(sm(14,26,f))*0
        o=word(o,q,V,LINE if TEXT else '',90,6.1,.125,float(sm(84,102,f))*(1-float(sm(158,176,f))),u0=(.465-.5)*S['exterior'].asp)
        g=float(sm(120,205,f))
        if g>0:
            m,_=S['exterior'].shot(V,ss=1,T=DM,G=DG,steps=60);m=np.clip(m[...,0]/255,0,1);ys,xs=np.where(m>.5)
            i=I(f)
            if len(xs):
                # the room sits inside the doorway and grows with it
                w=max(xs.max()-xs.min(),1);cx,cy=(xs.max()+xs.min())/2,(ys.max()+ys.min())/2;b=float(sm(208,238,f));full=float(np.clip((w-300)/760,0,1));s=max(w*1.55/W,(ys.max()-ys.min())*1.05/H);s=min(1.,s);s=s+(1-s)*b;cx=cx*(1-b)+W/2*b;cy=cy*(1-b)+H/2*b;i=cv2.warpAffine(i,np.array([[s,0,cx-s*W/2],[0,s,cy-s*H/2]],'f4'),(W,H),flags=3 if s>.6 else 1,borderMode=1)
                m=np.maximum(m,float(sm(216,240,f)));gl=cv2.GaussianBlur(m,(0,0),30)*(1-m)*.35*g*FIRE;o=o*(1+gl[...,None]*np.array([.2,.6,1.1]));m=(m*g)[...,None];o=o*(1-m)+i*m
        b=.15*float(sm(184,208,f))*(1-float(sm(226,DOOR+2,f)))
        if b>.004:   # rush of the last few steps, sharp in the middle where the fire is
            a=o.astype('f4');c=a.copy();n=9
            for j in range(1,n):
                z=1+b*j/n;c+=cv2.warpAffine(a,np.array([[z,0,W/2*(1-z)],[0,z,H*.5*(1-z)]],'f4'),(W,H),flags=1)
            yy,xx=np.mgrid[0:H,0:W];w=np.clip((np.hypot((xx-W/2)/W,(yy-H*.5)/H)-.12)/.16,0,1)[...,None].astype('f4');o=a*(1-w)+c/n*w
        if f<70:
            a=1-float(sm(28,44,f));o=lay(o,TX.setdefault('one',txt([(OPEN if TEXT else '','CG6',88,1340,CR)])),a)
        return o
    def I(f):
        flames(f);V=fire(f);o,q=S['tea-by-the-fire'].shot(V);g=flames(f);return word(o,q,V,'Warm up by the fire',66,3.5,.185,float(sm(262,284,f))*(1-float(sm(T1-14,T1-4,f))),u0=(.45-.5)*S['tea-by-the-fire'].asp)
    def J(f):
        V=hall(f);o,q=S['main-hall'].shot(V);return word(o,q,V,'Take a seat',92,2.35,.155,float(sm(T1+14,T1+34,f))*(1-float(sm(T2-14,T2-4,f))),u0=0.)
    def TT(f):
        V=tea(f);o,q=S['afternoon-tea'].shot(V);return end(o,f)
    def whip(A,B,f,c):
        t=(f-c)/9.;d=int(150*np.exp(-(t*1.5)**2));w=float(np.clip((f-c+2.5)/5.,0,1));o=A(f)*(1-w) if w<1 else 0
        if w>0:o=o+B(f)*w
        return cv2.blur(cv2.blur(o.astype('f4'),(d|1,1)),(max(d//2,0)|1,1)) if d>2 else o
    if f<DOOR+8:o=E(f)
    elif f<T1-12:o=I(f)
    elif f<=T1+12:o=whip(I,J,f,T1)
    elif f<T2-12:o=J(f)
    elif f<=T2+12:o=whip(J,TT,f,T2)
    else:o=TT(f)
    r=np.random.default_rng(f);o=o+cv2.resize(r.normal(0,1.5,(H//2,W//2)).astype('f4'),(W,H))[...,None]*(o.mean(2,keepdims=True)>3)
    return np.clip(o,0,255).astype('u1')
if __name__=='__main__':
    out=sys.argv[2];os.makedirs(out,exist_ok=True);a=sys.argv[1];fr=range(*map(int,a.split(':'))) if ':' in a else map(int,a.split(','))
    for f in fr:
        if not os.path.exists(f'{out}/{f:04d}.jpg') or ':' not in a:cv2.imwrite(f'{out}/{f:04d}.jpg',one(f),[1,96])
