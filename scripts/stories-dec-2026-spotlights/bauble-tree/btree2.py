import cv2,sys,os,numpy as np
from PIL import Image,ImageDraw,ImageFont
cv2.setNumThreads(1);os.chdir('/home/user/stories3d');W,H=1080,1920;B='/home/user/bauble-out/b2';FT={}
font=lambda n,s:FT.setdefault((n,s),ImageFont.truetype(n+'.ttf',s))
bar=lambda n:round(n*69.66);E=lambda t:(lambda t:t*t*(3-2*t))(np.clip(t,0,1))
LB=[('LLANDUDNO, NORTH WALES','The Imperial Hotel'),('OAKLEY, HAMPSHIRE','Oakley Hall Hotel'),('COTSWOLDS','Hatherley Manor|Hotel & Spa'),('COVENTRY, WARWICKSHIRE','Coombe Abbey Hotel'),('HYTHE, KENT','Hythe Imperial Hotel,|Golf & Spa'),('EDINBURGH','Dalmahoy Hotel|& Country Club')]
Y=np.arange(H,dtype='f4');SH=np.exp(-((Y-1500)/215.)**2)*.62
yy,xx=np.mgrid[0:H//4,0:W//4].astype('f4')*4;BK=np.zeros((H//4,W//4,3),'f4')
for x,y,r,o,c in((70,1010,62,.16,(120,175,210)),(1010,880,48,.12,(120,175,210)),(955,330,40,.10,(70,60,140)),(110,420,44,.10,(70,60,140)),(1035,1330,58,.10,(120,175,210)),(60,1560,50,.08,(70,60,140))):BK+=np.exp(-(((xx-x)**2+(yy-y)**2)/(r*r))**1.6)[...,None]*np.array(c,'f4')*o*1.5
BK=cv2.resize(BK,(W,H),interpolation=cv2.INTER_CUBIC)
def txt(img,f,t,ft,xy,anc,st,en,col):   # wipes in from the left, as on the Stories
    m=Image.new('L',(W,H),0);d=ImageDraw.Draw(m);x0,_,x1,_=d.textbbox(xy,t,font=ft,anchor=anc);d.text(xy,t,font=ft,fill=255,anchor=anc);m=np.asarray(m,'f4')/255
    sw=np.clip(((f-st)/15.*(x1-x0+260)-(np.arange(W)-x0))/260,0,1);m=m*sw[None]*(1-E((f-en)/8.))
    y0,y1=max(0,int(xy[1])-180),min(H,int(xy[1])+80);s=cv2.GaussianBlur(m[y0:y1],(0,0),9)[...,None];q=img[y0:y1];q*=1-.45*np.clip(s*1.5,0,1);k=m[y0:y1,:,None];img[y0:y1]=q*(1-k)+np.array(col,'f4')*k
GOLD,CR=(119,171,199),(227,239,245)
for f in(range(*map(int,sys.argv[1].split(':'))) if ':' in sys.argv[1] else map(int,sys.argv[1].split(','))):
    img=cv2.imread(f'{B}/{f:04d}.jpg').astype('f4')
    img*=1-(SH*(1-E((f-bar(6)+30)/20.)))[:,None,None]
    k=E((f-bar(6))/40.)
    if k>0:img+=BK*k*(1-np.clip(cv2.GaussianBlur(cv2.resize(img.max(2),(W//4,H//4)),(0,0),7).repeat(4,0).repeat(4,1)/40.,0,1))[...,None]
    for i,(p,n) in enumerate(LB):
        st=6 if i==0 else bar(i)-8;en=(bar(i+1)-24) if i<5 else bar(6)-18
        if st<=f<=en+9:
            txt(img,f,p,font('OS6',33),(80,1430),'ls',st,en,GOLD)
            for j,l in enumerate(n.split('|')):txt(img,f,l,font('CG5L',80),(80,1508+j*80),'ls',st+3+3*j,en,CR)
    a=bar(8.35)
    if f>=a:txt(img,f,'Merry Christmas',font('CG5L',122),(540,1500),'ms',a,9999,CR);txt(img,f,'from our houses to yours',font('CGi',70),(540,1586),'ms',a+8,9999,CR)
    r=np.random.default_rng(f);img+=cv2.resize(r.normal(0,1.6,(H//2,W//2)).astype('f4'),(W,H))[...,None]
    os.makedirs(sys.argv[2],exist_ok=True);cv2.imwrite(f'{sys.argv[2]}/{f:04d}.jpg',np.clip(img,0,255).astype('u1'),[1,96])
