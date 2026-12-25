# three.py door|curtain|bell a:b|list outdir : the 3D layers over real hotel footage
import sys,os,math,glob,json,numpy as np,cv2
import comp;from comp import W,H,E,font,MK
from PIL import Image,ImageDraw
CR=np.float32((227,239,245));GO=np.float32((119,171,199));LG=np.float32((85,158,195));NN={};LC={}
SK={'xs':[29],'xq':[56,57]}   # repeated frames in the footage, skipped
def clip(k,n,z=1.0,c=(.5,.5)):
    if k in SK:n=int(n)+sum(int(n)+1>=x-i for i,x in enumerate(SK[k]))
    if k not in NN:NN[k]=len(glob.glob(f'fx/{k}-*.jpg'))
    im=cv2.imread(f'fx/{k}-{min(NN[k],max(1,int(n)+1)):03d}.jpg');return zoom(im,z,c)
def photo(p,z,c):
    im=LC.setdefault(p,cv2.imread(p));h,w=im.shape[:2];s=max(W/w,H/h)*z;x=min(0,max(W-w*s,W/2-c[0]*w*s));y=min(0,max(H-h*s,H/2-c[1]*h*s));return cv2.warpAffine(im,np.float32([[s,0,x],[0,s,y]]),(W,H),flags=cv2.INTER_CUBIC).astype('f4')
def zoom(im,z,c=(.5,.5)):
    if z==1:return im.astype('f4')
    return cv2.warpAffine(im,np.float32([[z,0,c[0]*W*(1-z)],[0,z,c[1]*H*(1-z)]]),(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).astype('f4')
def lay(p,z=1.0,c=(.5,.5),dy=0):   # a 3D layer with its see-through part, premultiplied
    if p not in LC:
        if len(LC)>14:LC.pop(next(iter(LC)))
        a=cv2.imread(p,-1).astype('f4');a[...,:3]*=a[...,3:]/255;LC[p]=a
    a=LC[p];s=W/a.shape[1]*z;return cv2.warpAffine(a,np.float32([[s,0,c[0]*W*(1-z)+(s-1)/2],[0,s,c[1]*H*(1-z)+(s-1)/2+dy]]),(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
def over(img,a):return img*(1-np.clip(a[...,3:]/255,0,1))+np.maximum(a[...,:3],0)
def say(img,f,eb,ln,st,en,y=1480,sz=112):
    if not st-1<=f<=en+9:return
    L=ln.split('|');A=np.zeros((H,W),'f4');G=np.zeros((H,W),'f4')
    def put(t,ft,yb,s,T):
        m=Image.new('L',(W,H),0);d=ImageDraw.Draw(m);wd=d.textlength(t,font=ft);d.text((540,yb),t,font=ft,fill=255,anchor='ms');m=np.asarray(m,'f4')/255;p=(f-s)/15.
        sw=np.clip((p*(wd+260)-(np.arange(W)-(540-wd/2)))/260,0,1);np.maximum(np.roll(m,int(round(16*(1-E((f-s)/16.)))),0)*sw[None]*(1-E((f-en)/8.)),T,out=T)
    if eb:put(eb,font('OS6',34),y-sz+2,st,G)
    for k,t in enumerate(L):put(t,font('CG5L',sz),y+k*int(sz),st+3+4*k,A)
    q=cv2.resize(cv2.GaussianBlur(cv2.resize(np.maximum(A,G),(W//4,H//4),interpolation=cv2.INTER_AREA),(0,0),6),(W,H));img*=(1-.66*np.clip(q*1.6,0,1))[...,None]
    img[:]=img*(1-A[...,None])+CR*A[...,None];img[:]=img*(1-G[...,None])+GO*G[...,None]
def cbm(img,y,h,a):   # the official CB, flat, in the file's own gold
    if a<=0:return
    k=h/451.6;m=np.zeros((H*2,W*2),'u1')
    for z in [q for s in MK for q in s]:m^=cv2.fillPoly(np.zeros_like(m),[np.round(np.float32([(540+(x-267.4)*k,y+(v-225.8)*k) for x,v in z])*32).astype('i4')],255,cv2.LINE_AA,4)
    m=cv2.resize(m,(W,H),interpolation=cv2.INTER_AREA).astype('f4')[...,None]/255*a;img[:]=img*(1-m)+LG*m
def low(img,a=.5):   # the bottom of the picture falls away a little behind the words
    img*=(1-a*np.clip((np.arange(H)-1050)/650.,0,1)**1.2)[:,None,None]
def golds(f,t0):comp.MID=t0;return comp.lights(f)+np.float32((6,7,8))
def mix(a,b,t):return a*(1-t)+b*t
T=json.load(open('three.json'))
def door(f):
    c=T['door']['c'];op,s2,s3,cl,end=c   # opens, bedroom two, breakfast, closes, end
    if f<op or f>=cl+44:
        k=min(f,72) if f<op else 72;z=1+.05*E(min(f,op)/(op*1.)) if f<op else 1.05
        if k<48:p=lay(f'door/{k:04d}.png',z,(.6,.42),-100)
        else:
            a=48+(k-48)//3*3;b=min(72,a+3);p=mix(lay(f'door/{a:04d}.png',z,(.6,.42),-100),lay(f'door/{b:04d}.png',z,(.6,.42),-100),(k-a)/3.)
        img=over(np.zeros((H,W,3),'f4'),p)
    else:
        d=min(f-op,44) if f<cl else cl+44-f;q=E(d/44.)
        if f<s2:room=clip('rbed',(f-op)*1.0,1.10-.06*q)
        elif f<s3:room=clip('hbed',f-s2+4)
        else:room=photo('ph/holdsworth-house-breakfast-in-bed.jpg',1.02+.05*(f-s3)/60.,(.46,.5))
        n=75+d;img=room.astype('f4')
        if not(op+44<=f<cl):img*=.55+.45*q;img=over(img,lay(f'door/{min(118,n):04d}.png',1.05+.25*q*(f<cl),(.6,.42),-100))
        elif f<cl:pass
        if op+20<f<cl+20:low(img,(.42+.34*E((f-s3+3)/8.))*E((f-op-20)/20.)*(1-E((f-cl)/20.)))
    if op+12<f<s3:img*=1-(.62*E((f-op-14)/16.)*(1-.25*(f>=s2))*np.exp(-((np.arange(H)-1445)/180.)**2))[:,None,None]
    if s3-3<f<cl+20:img*=1-(.55*E((f-s3+3)/8.)*(1-E((f-cl)/20.))*np.exp(-((np.arange(H)-1440)/170.)**2))[:,None,None]
    say(img,f,'RUTHIN CASTLE HOTEL','Back to bed',op+25,s2-9);say(img,f,'HAYCOCK MANOR','No alarm set',s2,s3-9);say(img,f,'HOLDSWORTH HOUSE','Breakfast in bed',s3,cl-4);say(img,f,'','See you in 2027',cl+36,9999,1555,96)
    return img
WH='ph/whisky-big.jpg'
def xmas(f):
    c=T['xmas']['c'];op,s2,s3,cl,end=c   # opens, bedroom two, breakfast, closes, end
    if f<op or f>=cl+44:
        k=min(f,72) if f<op else 72;z=1+.05*E(min(f,op)/(op*1.)) if f<op else 1.05
        if k<48:p=lay(f'xdoor/{k:04d}.png',z,(.6,.42),-100)
        else:
            a=48+(k-48)//3*3;b=min(72,a+3);p=mix(lay(f'xdoor/{a:04d}.png',z,(.6,.42),-100),lay(f'xdoor/{b:04d}.png',z,(.6,.42),-100),(k-a)/3.)
        img=over(np.zeros((H,W,3),'f4'),p)
    else:
        d=min(f-op,44) if f<cl else cl+44-f;q=E(d/44.)
        if f<s2:room=clip('xt',(f-op)*.9,1.0)
        elif f<s3:room=photo('ph/oaklands-hall-fireplace.jpg',1.03+.06*(f-s2)/60.,(.5,.56))
        else:room=cv2.warpAffine(photo(WH,1.0+.05*(f-s3)/60.,(.645,.5)),np.float32([[1,0,0],[0,1,-400]]),(W,H),borderMode=cv2.BORDER_REFLECT)
        n=75+d;img=room.astype('f4')
        if not(op+44<=f<cl):img*=.55+.45*q;img=over(img,lay(f'xdoor/{min(118,n):04d}.png',1.05+.25*q*(f<cl),(.6,.42),-100))
        elif f<cl:pass
        if op+20<f<cl+20:low(img,(.42+.34*E((f-s3+3)/8.))*E((f-op-20)/20.)*(1-E((f-cl)/20.)))
    if op+12<f<s3:img*=1-(.62*E((f-op-14)/16.)*(1-.25*(f>=s2))*np.exp(-((np.arange(H)-1445)/180.)**2))[:,None,None]
    if s3-3<f<cl+20:img*=1-(.55*E((f-s3+3)/8.)*(1-E((f-cl)/20.))*np.exp(-((np.arange(H)-1440)/170.)**2))[:,None,None]
    say(img,f,'RAMSIDE HALL','Presents go here',op+25,s2-9);say(img,f,'OAKLANDS HALL','Mind the fire',s2,s3-9);say(img,f,'HOGARTHS STONE MANOR','We left you this',s3,cl-4);say(img,f,'','Merry Christmas',cl+36,9999,1555,96)
    return img
def whisky(z):   # the photo lifted so the glasses clear the words, its table falling away to black
    m=cv2.warpAffine(photo(WH,z,(.645,1.)),np.float32([[1,0,0],[0,1,-430]]),(W,H));y=np.arange(H)
    return m*(1-E3((y-1180)/300.))[:,None,None]
E3=lambda t:(lambda t:t*t*(3-2*t))(np.clip(t,0,1))
def open_(f):
    c=T['open_']['c'];op,s2,s3,cl,end=c   # opens, bedroom two, breakfast, closes, end
    if f<op:
        z=1+.05*E(f/float(op));p=lay(f'ydoor3/{f:04d}.png',z,(.6,.42),-100)
        img=over(np.zeros((H,W,3),'f4'),p)
    else:
        d=min(f-op,44) if f<cl else 0;q=E(d/44.)
        if f<s2:room=clip('xs',f-op,1.0)
        elif f<s3:room=photo('ph/oaklands-hall-fireplace.jpg',1.03+.06*(f-s2)/60.,(.5,.56))
        elif f<cl:room=whisky(1.0+.05*(f-s3)/60.)
        else:room=clip('xq',44+f-cl,1.0)
        n=98+d;img=room.astype('f4')
        if f<op+44:img*=.55+.45*q;img=over(img,lay(f'ydoor3/{min(141,n):04d}.png',1.05+.25*q*(f<cl),(.6,.42),-100))
        elif f>=cl:
            g=f-cl
            p=lay(f'yend3/{min(g,128):04d}.png',1.30-.22*E(g/46.)+.035*g/129.,(.6,.42),-100)
            img=over(img,p)
        if op+20<f<cl+20:low(img,(.42+.34*E((f-s3+3)/8.))*E((f-op-20)/20.)*(1-E((f-cl)/20.)))
    if op+12<f<s3:img*=1-(.62*E((f-op-14)/16.)*(1-.25*(f>=s2))*np.exp(-((np.arange(H)-1445)/180.)**2))[:,None,None]
    if s3-3<f<cl+20:img*=1-(.55*E((f-s3+3)/8.)*(1-E((f-cl)/20.))*np.exp(-((np.arange(H)-1440)/170.)**2))[:,None,None]
    if f>=cl:img*=1-(.50*E((f-cl-26)/14.)*np.exp(-((np.arange(H)-1430)/230.)**2))[:,None,None]
    say(img,f,'RAMSIDE HALL','Room by the tree',op+25,s2-9);say(img,f,'OAKLANDS HALL','Room by the fire',s2,s3-9);say(img,f,'HOGARTHS STONE MANOR','And one for you',s3,cl-4);say(img,f,'MERRY CHRISTMAS','Our doors are|always open',cl+34,9999,1440,116)
    return img
def curtain(f):
    st,pu,s2,s3,go,end=T['curtain']['c']
    if f<s2:
        img=clip('jet',f*.62,1.0);n=max(0,min(55,f-st));p=E((f-pu)/26.)
        if p<1:
            z=1+2.3*p**1.6;pth=f'cur/{n:04d}.png' if f<st+56 else 'curbig/0060.png';a=lay(pth,z,(.565,.33));o=E(n/50.)
            pp=1-(1-min(1,p/.46))**2;k_=.84+.16*pp;v=cv2.warpAffine(img,np.float32([[k_,0,(540*.16+30)*(1-pp)],[0,k_,-150*(1-pp)]]),(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).astype('f4');img=v*(.75+.25*o)*(1.22-.22*p)
            a=a.copy()
            if p>.12:a=cv2.GaussianBlur(cv2.resize(a,(W//2,H//2),interpolation=cv2.INTER_AREA),(0,0),.5+13*p**1.5);a=cv2.resize(a,(W,H))*(1-E((p-.42)/.45))   # the frame slides past out of focus
            a[...,:3]*=(.46+.54*o);img=over(img,a)
            if o>0:   # daylight spilling round the opening
                g=cv2.GaussianBlur(cv2.resize(v*(1-np.clip(a[...,3:]/255,0,1)),(W//8,H//8),interpolation=cv2.INTER_AREA),(0,0),9);img+=cv2.resize(g,(W,H))*.34*o*(1-p)
        if f>pu:low(img,.42*p);img*=1-(.34*p*np.exp(-((np.arange(H)-1440)/190.)**2))[:,None,None]
    elif f<s3:img=clip('gis',f-s2);low(img,.35)
    elif f<go:img=clip('pool',f-s3);low(img,.4)
    else:
        img=mix(clip('pool',f-s3)*.6,golds(f,go-4),E((f-go+1)/12.));cbm(img,740,430+8*(f-go)/90.,E((f-go-8)/22.))
    say(img,f,'LOW WOOD BAY','Good morning|2027',st+34,s2-9,1455);say(img,f,'GISBOROUGH HALL','First light',s2,s3-9);say(img,f,'LOW WOOD BAY','First dip of the year',s3,go-9);say(img,f,'','Happy|New Year',go+12,9999,1300,132)
    return img
def bellv(k,f,t):   # what is behind the bell
    if k=='gold':return golds(f,t-6)
    im=clip(k,(f-t+6)*(.68 if k=='nail' else 1),1.0);return cv2.warpAffine(im.astype('f4'),np.float32([[1,0,0],[0,1,{'fren':-330,'hay':-300,'nail':-640}[k]]]),(W,H),borderMode=cv2.BORDER_REPLICATE)
def bell(f):
    D=T['bell']['c'];K=['gold','fren','hay','nail','gold'];i=sum(f>=d for d in D);now=K[i];t0=([-30]+D)[i]
    ds=min([abs(f-d+0) for d in D]);s={0:'100',1:'050'}.get(ds,'000');z=1+.012*math.exp(-min([f-d for d in D if f>=d],default=99)/5.)+.03*f/T['bell']['end'];c=(.5,.56)
    img=bellv(now,f,t0);L=lay(f'bell/{now}-{s}.png',z,c)
    if i and f-t0<16:   # each ring sends the next place outwards from the bell
        r=1500*E((f-t0+2)/19.)+30;yy,xx=np.mgrid[0:H,0:W];d=np.hypot(xx-540,yy-775);m=np.clip((r-d)/70+.5,0,1)[...,None].astype('f4');img=bellv(K[i-1],f,([-30]+D)[i-1])*(1-m)+img*m+np.exp(-((d-r)/26.)**2)[...,None].astype('f4')*np.float32((70,125,165))*(1-(f-t0)/16.)
        L=mix(lay(f'bell/{K[i-1]}-{s}.png',z,c),L,E((f-t0+1)/9.))
    img=over(img,L);low(img,.5);img*=1-.45*(np.clip((np.arange(H)-1040)/120.,0,1)[:,None]*np.clip((np.abs(np.arange(W)-540)-400)/140.,0,1)[None])[...,None]
    if i==4:
        k=f-t0;R=np.random.default_rng(5);v=np.zeros((H,W,3),'f4')
        for _ in range(240):
            a,sp,sz,life=R.uniform(0,2*math.pi),R.uniform(4,20),R.uniform(1.2,3),R.uniform(35,85)
            if k>life:continue
            q=lambda t:(540+math.cos(a)*(60+sp*20*(1-math.exp(-t/12.))),745+math.sin(a)*(60+sp*20*(1-math.exp(-t/12.)))+.03*t*t);b=(1-k/life)**1.4;o,p=q(max(0,k-1.6)),q(k);cv2.line(v,tuple(int(u*8) for u in o),tuple(int(u*8) for u in p),(143*b,240*b,325*b),max(1,int(sz)),cv2.LINE_AA,3)
        img+=v+cv2.resize(cv2.GaussianBlur(cv2.resize(v,(W//4,H//4),interpolation=cv2.INTER_AREA),(0,0),4),(W,H))*1.5;cbm(img,425,330,E((k-10)/22.))
    say(img,f,'','2027 is|checking in',-30,D[0]-7,1445);say(img,f,'FRENSHAM POND HOTEL','Come on in',D[0]+2,D[1]-9,1490);say(img,f,'HAYCOCK MANOR','Take a seat',D[1]+2,D[2]-9,1490);say(img,f,'NAILCOTE HALL','Stay for dinner',D[2]+2,D[3]-9,1490);say(img,f,'','Ring in|the New Year',D[3]+8,9999,1445)
    return img
if __name__=='__main__':
    w,fr,out=sys.argv[1:4];os.makedirs(out,exist_ok=True);cv2.setNumThreads(1)
    for f in(range(*[int(v) for v in fr.split(':')]) if ':' in fr else [int(v) for v in fr.split(',')]):
        img=globals()[w](f);r=np.random.default_rng(f);img=img+cv2.resize(r.normal(0,2.0,(H//2,W//2)).astype('f4'),(W,H))[...,None];cv2.imwrite(f'{out}/{f:04d}.jpg',np.clip(img,0,255).astype('u1'),[1,96])
