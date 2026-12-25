# comp.py a:b[:s]|list clockdir outdir : real footage inside the 3D clock, soft and dark around it, then the words
import sys,os,json,math,glob,numpy as np,cv2
from PIL import Image,ImageDraw,ImageFont
import day
cv2.setNumThreads(1);W,H=1080,1920;C=day.CUT;MID=day.MID;E=day.ease
SH=[('p','ph/nailcote-hall-winter-snow.jpg',(.40,.50),'NAILCOTE HALL','The last day|of 2026'),
    ('v','b',(.5,.60),'ILSINGTON HOTEL','Breakfast in bed'),
    ('p','ph/langshott-manor-page2-langshott-fireside-tea.jpg',(.50,.50),'LANGSHOTT MANOR','Tea by the fire'),
    ('v','s',(.5,.47),'LOW WOOD BAY','The last sunset|of 2026'),
    ('v','d',(.5,.62),'HARDWICK HALL HOTEL','Dinner at eight'),
    ('v','q',(.52,.33),'LOW WOOD BAY','One more song')]
N={k:len(glob.glob(f'fx/{k}-*.jpg')) for k in 'bsdq'};CA={}
def src(i,f):
    k,p,c,_,_=SH[i]
    if k=='p':
        if p not in CA:CA[p]=cv2.imread(p)
        return CA[p]
    return cv2.imread(f'fx/{p}-{min(N[p],max(1,f-C[i]+9)):03d}.jpg')
S0=1000
def pair(i,f):   # the picture for the dial (square) and the soft surround
    im=src(i,f);h,w=im.shape[:2];cx,cy=SH[i][2];t=(f-C[i])/95.;z=1.0+.07*t
    side=min(w,h)*(1.0 if SH[i][0]=='p' else .98)/z;x0=min(max(cx*w-side/2,0),w-side);y0=min(max(cy*h-side/2,0),h-side)
    A=np.float32([[S0/side,0,-x0*S0/side],[0,S0/side,-y0*S0/side]]);d=cv2.warpAffine(im,A,(S0,S0),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    s=max(135/w,240/h)*1.08*z;q=cv2.warpAffine(im,np.float32([[s,0,67.5-cx*w*s if 0 else 67.5-w*s/2],[0,s,120-h*s/2]]),(135,240),borderMode=cv2.BORDER_REPLICATE)
    return d.astype('f4'),cv2.resize(cv2.GaussianBlur(q,(0,0),3.2),(W,H),interpolation=cv2.INTER_CUBIC).astype('f4')
yy,xx=np.mgrid[0:S0,0:S0];rr=np.hypot(xx-S0/2,yy-S0/2)/(S0/2);DM=np.clip((1-rr)*S0/2/2,0,1)
VG=1-.70*np.clip((rr-.42)/.30,0,1)**1.3*np.clip(DM,0,1);VG[rr>.985]*=.6
R=np.random.default_rng(4);LT=[(R.uniform(0,W),R.uniform(-40,H+40),R.uniform(12,40),R.uniform(.2,1)**1.5,R.uniform(0,6.3),R.choice(3)) for _ in range(64)]
SP=[(R.uniform(0,2*math.pi),R.uniform(5,19)*(1 if R.random()<.7 else 1.5),R.uniform(1.2,3.2),R.uniform(38,95)) for _ in range(260)]
COL=[(120,190,240),(90,165,222),(175,215,246)]
def lights(f):
    v=np.zeros((H//2,W//2,3),'f4')
    for x,y,r,a,ph,c in LT:
        k=a*(.75+.25*math.sin(f*.07+ph))*E((f-MID-abs(y-800)/90.)/16)
        if k<=0:continue
        m=np.zeros_like(v[...,0]);X,Y,Q=x/2,(y+ -.25*(f-MID))/2,r/2;x0,x1,y0,y1=int(max(0,X-Q-2)),int(min(W//2,X+Q+3)),int(max(0,Y-Q-2)),int(min(H//2,Y+Q+3))
        if x1<=x0 or y1<=y0:continue
        gy,gx=np.mgrid[y0:y1,x0:x1];d=np.hypot(gx-X,gy-Y);e=np.clip((Q-d)/(Q*.45)+.3,0,1);v[y0:y1,x0:x1]+=e[...,None]*np.float32(COL[c])*k*.30
    v=cv2.GaussianBlur(v,(0,0),3.5);yy=np.arange(H//2)*2.;xx=np.arange(W//2)*2.
    calm=1-.85*np.exp(-((yy-1490)/170.)**2)[:,None]*np.exp(-((xx-540)/400.)**4)[None]   # quiet behind the words
    return cv2.resize(v*calm[...,None],(W,H),interpolation=cv2.INTER_LINEAR)
def sparks(f):
    v=np.zeros((H,W,3),'f4');t=f-MID
    if t<0 or t>100:return v
    for a,sp,sz,life in SP:
        if t>life:continue
        q=lambda t:(540+math.cos(a)*(470+sp*13*(1-math.exp(-t/13.))),800+math.sin(a)*(470+sp*13*(1-math.exp(-t/13.)))+.022*t*t)
        k=(1-t/life)**1.4;p,o=q(t),q(max(0,t-1.6));cv2.line(v,tuple(int(z*8) for z in o),tuple(int(z*8) for z in p),(110*k*1.3,185*k*1.3,250*k*1.3),max(1,int(sz)),cv2.LINE_AA,3)
    return v+cv2.GaussianBlur(cv2.resize(v,(W//4,H//4),interpolation=cv2.INTER_AREA),(0,0),4).repeat(4,0).repeat(4,1)*1.6
FT={};
def font(n,s):return FT.setdefault((n,s),ImageFont.truetype(n+'.ttf',s))
def words(img,i,f):
    if f>=MID:eb,ln,st,en='','Happy|New Year',MID+6,99999
    else:eb,ln,st,en=SH[i][3],SH[i][4],(-99 if i==0 else C[i]-2),(C[i+1]-9 if i+1<len(C) else MID-5)
    L=ln.split('|');sz=112 if f<MID else 132;gap=int(sz*1.0);y=1462 if len(L)==2 else 1500
    if not eb and len(L)==2:y=1440
    lay=np.zeros((H,W),'f4');gl=np.zeros((H,W),'f4')
    def put(t,ft,yb,s,A):
        m=Image.new('L',(W,H),0);d=ImageDraw.Draw(m);wd=d.textlength(t,font=ft);d.text((540,yb),t,font=ft,fill=255,anchor='ms');m=np.asarray(m,'f4')/255
        p=(f-s)/15.;sw=np.clip((p*(wd+260)-(np.arange(W)-(540-wd/2)))/260,0,1);o=1-E((f-en)/8.);dy=int(round(16*(1-E((f-s)/16.))));m=np.roll(m,dy,0);np.maximum(A,m*sw[None]*o,out=A)
    if eb:put(eb,font('OS6',34),y-sz+2,st,gl)
    for k,t in enumerate(L):put(t,font('CG5L',sz),y+k*gap,st+3+4*k,lay)
    a=np.maximum(lay,gl);sh=cv2.resize(cv2.GaussianBlur(cv2.resize(a,(W//4,H//4),interpolation=cv2.INTER_AREA),(0,0),5),(W,H));img*=(1-.62*np.clip(sh*1.5,0,1))[...,None]
    img[:]=img*(1-lay[...,None])+np.float32((227,239,245))*lay[...,None];img[:]=img*(1-gl[...,None])+np.float32((119,171,199))*gl[...,None]
MK=json.load(open('mark.json'))
def cbmark(img,f,Hm):   # the official CB, flat, in the file's own gold
    a=E((f-MID-44)/24.)
    if a<=0:return
    k=(430+8*min(1,(f-MID)/130.))/452.;hi=np.zeros((S0*2,S0*2),'u1')
    for z in [q for s in MK for q in s]: hi^=cv2.fillPoly(np.zeros_like(hi),[np.round(np.float32([(S0/2+(x-267.4)*k,S0/2+(y-225.8)*k) for x,y in z])*2*16).astype('i4')],255,cv2.LINE_AA,4)
    m=cv2.resize(hi,(S0,S0),interpolation=cv2.INTER_AREA).astype('f4')/255;m=cv2.warpPerspective(m,Hm,(W,H),flags=cv2.INTER_LINEAR)*a;img[:]=img*(1-m[...,None])+np.float32((85,158,195))*m[...,None]
KS={}
def layer(d,f):
    if d not in KS:KS[d]=sorted(int(os.path.basename(p)[:4]) for p in glob.glob(d+'/*.png'))
    lo=max([k for k in KS[d] if k<=f],default=KS[d][0]);hi=min([k for k in KS[d] if k>=f],default=KS[d][-1])
    g=lambda k:(cv2.imread(f'{d}/{k:04d}.png',-1).astype('f4'),np.float32(json.load(open(f'{d}/{k:04d}.json'))))
    a,p=g(lo)
    if hi!=lo:t=(f-lo)/(hi-lo);b,q=g(hi);a=a*(1-t)+b*t;p=p*(1-t)+q*t
    return cv2.resize(a,(W,H),interpolation=cv2.INTER_CUBIC),p
FKS=[]
def FK():
    if not FKS:FKS.extend(sorted(int(os.path.basename(p)[:4]) for p in glob.glob('fc/*.png')))
    return FKS
def frame(f,cd):
    i=max(k for k in range(len(C)) if f>=C[k]);d,b=pair(i,f)
    if i+1<len(C) and f>C[i+1]-4 or 0:
        pass
    if i>0 and f-C[i]<5:   # a four frame dissolve while the hands are still flying
        t=(f-C[i]+1)/6.;d0,b0=pair(i-1,f);d=d0*(1-t)+d*t;b=b0*(1-t)+b*t
    n=E((f-MID+2)/14.);bg=b*(.40*(1-n));d=d*VG[...,None]*1.04
    if n>0:
        face=np.zeros_like(d)+np.float32((9,10,10));face+=np.clip(1-rr,0,1)[...,None]*np.float32((10,20,30));d=d*(1-n)+face*n;bg=bg+lights(f)*n+np.float32((6,7,8))*n
    if cd=='two':   # the face, warped exactly to this frame's pose from the nearest renders, with this frame's hands on top
        HL,P=layer('hd',f);K=FK();lo=max([k for k in K if k<=f],default=K[0]);hi=min([k for k in K if k>=f],default=K[-1]);t=0 if hi==lo else (f-lo)/(hi-lo);L=0
        for k,w in((lo,1-t),(hi,t)):
            if w>0:a,p=layer('fc',k);L=L+w*cv2.warpPerspective(a,cv2.getPerspectiveTransform(p,P),(W,H),flags=cv2.INTER_LINEAR)
        ha=HL[...,3:]/255;rgb=(HL[...,:3]*ha+L[...,:3]*(L[...,3:]/255)*(1-ha));A=ha+L[...,3:]/255*(1-ha);L=np.dstack([rgb/np.maximum(A,1e-4),A*255])
    else:L,P=layer(cd,f)
    if f>MID+34:u=E((f-MID-36)/22.);L=L*(1-u)+layer('rk',f)[0]*u   # numbers and hands melt away
    Hm=cv2.getPerspectiveTransform(np.float32([[0,0],[S0,0],[S0,S0],[0,S0]]),P)
    dm=cv2.warpPerspective(DM.astype('f4'),Hm,(W,H));img=bg;al=np.clip(L[...,3:]/255,0,1)
    dp=cv2.warpPerspective(d,Hm,(W,H),flags=cv2.INTER_LINEAR);full=np.maximum(al[...,0],dm);q=cv2.GaussianBlur(cv2.resize(full,(W//4,H//4),interpolation=cv2.INTER_AREA),(0,0),9);q=cv2.resize(cv2.warpAffine(q,np.float32([[1,0,3],[0,1,8]]),(W//4,H//4)),(W,H));img=img*(1-.6*q[...,None])
    img=img*(1-dm[...,None])+dp*dm[...,None]
    s=cv2.GaussianBlur(cv2.resize(al[...,0],(W//2,H//2),interpolation=cv2.INTER_AREA),(0,0),4);s=cv2.resize(cv2.warpAffine(s,np.float32([[1,0,5],[0,1,8]]),(W//2,H//2)),(W,H));img=img*(1-(.62*s*dm)[...,None])
    if f>=MID:cbmark(img,f,Hm)
    g=1+.28*math.exp(-max(0,f-MID)/9.) if f>=MID else 1;img=img*(1-al)+L[...,:3]*al*g
    if f>=MID-1:
        img+=sparks(f);k=math.exp(-max(0,f-MID)/6.)*.5 if f>=MID else .2;gl=np.exp(-((np.arange(H)-800)/520.)**2)[:,None]*np.exp(-((np.arange(W)-540)/520.)**2)[None];img+=gl[...,None]*np.float32((90,160,225))*k
    words(img,i,f);r=np.random.default_rng(f);img+=cv2.resize(r.normal(0,2.2,(H//2,W//2)).astype('f4'),(W,H))[...,None];return np.clip(img,0,255).astype('u1')
if __name__=='__main__':
    fr,cd,out=sys.argv[1:4];os.makedirs(out,exist_ok=True);L=list(range(*[int(v) for v in fr.split(':')])) if ':' in fr else [int(v) for v in fr.split(',')]
    for f in L:cv2.imwrite(f'{out}/{f:04d}.jpg',frame(f,cd),[1,96])
