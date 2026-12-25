# run last: the rose wall. Your photo stays round the door, plain stone carries on either side,
# and every rose cluster and border plant is cut out on its own so the page can hang it off the wall
import cv2,numpy as np,json
from PIL import Image
gb=cv2.GaussianBlur;ss=lambda a,b,x:np.clip((x-a)/(b-a),0,1)
o=cv2.imread('../v2/door_o.jpg').astype('f4');OH,OW=o.shape[:2];K=OW/1100;YO=57   # the page uses a 16:9 cut of the photo, starting 57 down on this 1100-wide scale
def noise(h,w,s,seed):
    n=np.random.default_rng(seed).normal(0,1,(max(2,int(h/s))+2,max(2,int(w/s))+2)).astype('f4');n=cv2.resize(n,(w,h),interpolation=cv2.INTER_CUBIC);return n/n.std()
def plant(x0,y0,x1,y1,kind,seed):
    a=o[int(y0*K):int(y1*K),int(x0*K):int(x1*K)];h,w=a.shape[:2];b,g,r=gb(a,(0,0),1.1).transpose(2,0,1);mx=np.maximum(np.maximum(r,g),b);mn=np.minimum(np.minimum(r,g),b);sat=(mx-mn)/np.maximum(mx,1)
    pink=ss(.30,.48,(r-g)/np.maximum(r,1))*ss(-.05,.12,(b-g)/np.maximum(r,1))*ss(60,95,r)
    green=ss(-.01,.07,(g-r)/np.maximum(g,1))*ss(.22,.42,(g-b)/np.maximum(g,1))*ss(26,50,g)
    m=np.maximum(pink,green)
    if kind=='pale':m=np.maximum(m,ss(120,165,mn)*ss(.38,.24,sat))
    # keep whole leaves: close pinholes, drop specks
    q=cv2.morphologyEx((m>.45).astype('u1'),cv2.MORPH_CLOSE,np.ones((7,7),'u1'));n,l,st,_=cv2.connectedComponentsWithStats(q);keep=np.isin(l,[i for i in range(1,n) if st[i,4]>(260 if kind!='base' else 700)]);m=np.where(keep,np.maximum(m,q*.96),0);m=gb(m.astype('f4'),(0,0),.9);m=ss(.25,.75,m)
    Y,X=np.mgrid[0:h,0:w].astype('f4');X=X/w*2-1;Y=Y/h*2-1;nz=noise(h,w,min(h,w)/7,seed)*.09+noise(h,w,16,seed+50)*.05;cut=lambda m,win:ss(.36,.64,m-(1-win)*1.05)
    if kind in('base','pale'):
        solid=ss(-.1,.35,Y+nz*2);m=np.maximum(m,solid*ss(8,20,mx));e=np.maximum(np.abs(X),(Y-.0)*1.0*(Y>0));m=cut(m,ss(1.,.78,np.maximum(np.abs(X)**1.6,(Y>0)*Y**5)+nz))
    else:m=cut(m,ss(1.,.74,(np.abs(X)**2.6+np.abs(Y)**2.6)**(1/2.6)+nz))
    q=(m>.5).astype('u1');n,l,st,_=cv2.connectedComponentsWithStats(q);m=m*cv2.dilate(np.isin(l,[i for i in range(1,n) if st[i,4]>420]).astype('u1'),np.ones((5,5),'u1'))
    k=(m>.6).astype('f4');s=a*k[...,None];ww=k.copy()
    for sg in(3,8,22,60):
        A=gb(a*k[...,None],(0,0),sg);B=gb(k,(0,0),sg);t=(1-np.clip(ww,0,1));s+=A/np.maximum(B,1e-4)[...,None]*(t*np.clip(B*5,0,1))[...,None];ww=np.clip(ww+t*np.clip(B*5,0,1),0,1)
    return s,m
B=[('rose',195,35,290,170),('rose',105,165,340,325),('rose',345,95,490,215),('rose',525,55,640,150),('rose',285,0,560,125),('rose',300,285,500,470),('rose',285,325,385,500),('rose',390,380,560,520),('rose',655,85,880,200),('rose',875,85,1005,230),('rose',905,0,1100,130),('rose',0,140,130,320),('rose',525,215,615,310),
   ('base',0,470,250,733),('base',225,520,480,733),('pale',480,510,660,700),('base',630,545,905,733),('base',915,555,1100,733)]
AT=2560;atlas=np.zeros((AT,AT,4),'f4');x=y=6;row=0;R=[]
it=[(i,)+b for i,b in enumerate(B)];res={}
for i,kd,x0,y0,x1,y1 in sorted(it,key=lambda b:-(b[5]-b[3])):
    s,m=plant(x0,y0,x1,y1,kd,i+3);f=.96 if kd!='rose' else 1.0;k=2.35/K;w,h=int(s.shape[1]*k),int(s.shape[0]*k);s=cv2.resize(s,(w,h),interpolation=3);m=cv2.resize(m,(w,h),interpolation=3)
    if x+w+6>AT:x=6;y+=row+10;row=0
    assert y+h+6<=AT,(y,h);atlas[y:y+h,x:x+w,:3]=s;atlas[y:y+h,x:x+w,3]=m*255;res[i]=[round(v,5) for v in(x/AT,y/AT,(x+w)/AT,(y+h)/AT)]+[(x0+x1)/2/1100,((y0+y1)/2-YO)/618.75,(y1-y0)/618.75,0 if kd=='rose' else 1];x+=w+10;row=max(row,h)
print('used',y+row);use=min(AT,y+row+8)
R=[res[i] for i in range(len(B))]
for r in R:r[1]=round(r[1]*AT/use,5);r[3]=round(r[3]*AT/use,5)
Image.fromarray(np.clip(atlas[:use],0,255).astype('u1')[...,[2,1,0,3]]).save('site/img/roses.webp',quality=84,method=5,exact=True)
d=json.load(open('data.json'));d['S']=R;d['SA']=round(AT/use,4);json.dump(d,open('data.json','w'),separators=(',',':'))

# the stone: Poly Haven courses toned to the photo, with the photo itself round the door
W,H=3610,1603;PX=W/1.9;PY=H/1.5;V,U=np.mgrid[0:H,0:W].astype('f4');u=U/PX-.45;v=V/PY-.5
full=cv2.resize(o[int(YO*K):int((YO+618.75)*K)],(int(PX),int(PY)),interpolation=cv2.INTER_AREA);old=np.asarray(Image.open('wall_photo.webp').convert('RGBA')).astype('f4')[...,[2,1,0,3]]
t=cv2.imread('tex/rustic_stone_wall_02.jpg').astype('f4');n=int(.92*PY);t=cv2.resize(t,(n,n),interpolation=cv2.INTER_AREA)
pat=np.vstack([np.roll(np.hstack([t]*(W//n+2)),int(k*.37*n),1) for k in range(H//n+1)])[:H,:W]
ref=np.vstack([o[int(8*K):int(48*K),int(5*K):int(250*K)].reshape(-1,3),o[int(240*K):int(470*K),int(935*K):int(990*K)].reshape(-1,3)]);m,sd=pat.reshape(-1,3).mean(0),pat.std();st=(pat-m)/sd*ref.std()*1.0+ref.mean(0)*np.array([.98,1.05,1.09])
st*=(1+.07*noise(H,W,420,4)+.05*noise(H,W,150,5))[...,None]*(1-.30*ss(.55,1.0,v))[...,None]
nz=noise(H,W,70,8)*.022+noise(H,W,18,9)*.010;ed=np.minimum(np.minimum(u,1-u),v+.02)+nz;k=ss(.035,.065,ed)[...,None]
y0,x0=int(.5*PY),int(.45*PX);base=old[...,:3].copy();base[y0:y0+int(PY),x0:x0+int(PX)]=full[:H-y0];wall=base*k+st*(1-k);al=np.where(k[...,0]>.5,old[...,3]/255,1.)
top=-.205+noise(1,W,60,11)[0]*.004+noise(1,W,14,12)[0]*.0022;d=v-top[None];al=np.minimum(al,ss(0,.003,d));wall*=(1+.22*ss(.02,.004,d)-.22*ss(.018,.026,d)*ss(.045,.03,d))[...,None]
wall=np.where(d[...,None]<0,wall[np.clip((top+.5)*PY+4,0,H-1).astype(int),np.arange(W)][None],wall)
Image.fromarray(np.dstack([np.clip(wall,0,255),al*255]).astype('u1')[...,[2,1,0,3]]).save('site/img/wall.webp',quality=82,method=4,exact=True)
