# Night earth textures: Natural Earth coasts, roads and towns, NASA city lights and terrain (all public domain)
import json,struct,sys,numpy as np
from PIL import Image,ImageDraw
from scipy.ndimage import gaussian_filter as gf, zoom, map_coordinates
Image.MAX_IMAGE_PIXELS=None
D=json.load(open('bake.json')); IMG='dl/tg/x_three-globe-2.45.7/package/example/img/'
topo=np.asarray(Image.open(IMG+'earth-topology.png').convert('L')).astype(np.float32)
night=np.asarray(Image.open(IMG+'earth-night.jpg').convert('RGB')).astype(np.float32)/255
def shp(p,types):   # rings/lines of a shapefile
    b=open(p,'rb').read(); i=100; out=[]
    while i<len(b):
        n=struct.unpack('>i',b[i+4:i+8])[0]*2; r=b[i+8:i+8+n]; i+=8+n
        if struct.unpack('<i',r[:4])[0] not in types: out.append([]); continue
        np_,npt=struct.unpack('<2i',r[36:44]); parts=list(struct.unpack(f'<{np_}i',r[44:44+4*np_]))+[npt]; pts=np.frombuffer(r,'<f8',npt*2,44+4*np_).reshape(-1,2)
        out.append([pts[parts[k]:parts[k+1]] for k in range(np_)])
    return out
def bake(name,W,H,lo0,lo1,la0,la1,land,near):
    sx,sy=W/(lo1-lo0),H/(la1-la0); X=lambda p:[((a-lo0)*sx,(la1-b)*sy) for a,b in p]
    seen=lambda p:(lambda q:q[:,0].max()>=lo0 and q[:,0].min()<=lo1 and q[:,1].max()>=la0 and q[:,1].min()<=la1)(np.asarray(p)[:,:2])
    def mask(ps,s=2):
        im=Image.new('L',(W*s,H*s)) if W*H*s*s<2e8 else None
        if im is None: s=1; im=Image.new('L',(W,H))
        d=ImageDraw.Draw(im)
        if not near:   # shapes that cross the date line are drawn once on each side
            q=[]
            for p in ps:
                r=[np.asarray([c[:2] for c in h],float) for h in p]
                for h in r: h[:,0]=np.degrees(np.unwrap(np.radians(h[:,0])))
                if abs(r[0][-1,0]-r[0][0,0])>180: # a ring round the pole
                    a=r[0]; r=[np.vstack([a,[[a[-1,0],-90],[a[0,0],-90]]])]
                for o in ((0,) if r[0][:,0].min()>=-180 and r[0][:,0].max()<=180 else (-360,0,360)): q.append([h+np.array([o,0]) for h in r])
            ps=q
        for p in ps:
            if not seen(p[0]): continue
            d.polygon([(a*s,b*s) for a,b in X([q[:2] for q in p[0]])],fill=255)
            for h in p[1:]: d.polygon([(a*s,b*s) for a,b in X([q[:2] for q in h])],fill=0)
        return np.asarray(im.resize((W,H),Image.BOX) if s>1 else im).astype(np.float32)/255
    def strokes(ls,w,val=255):
        im=Image.new('L',(W,H)); d=ImageDraw.Draw(im)
        for l in ls:
            if len(l)>1 and seen(l): d.line(X([q[:2] for q in l]),fill=val,width=w)
        return np.asarray(im).astype(np.float32)/255
    M=mask(land); LK=mask(D['lakes']) if D['lakes'] else 0*M; M=np.clip(M-LK,0,1); print(name,'land',M.mean(),flush=True)
    u=1 if not near else 3.2
    def blur(a,s):   # wide blurs at low resolution
        k=max(1,int(s//4)); 
        if k==1: return gf(a,s)
        q=np.asarray(Image.fromarray(a).resize((W//k,H//k),Image.BOX)); q=gf(q,s/k); return np.asarray(Image.fromarray(q).resize((W,H),Image.BICUBIC))
    g1,g2,g3=blur(M,2.2*u),blur(M,8*u),blur(M,30*u)
    # terrain, softly lit from the north west
    ys=np.linspace((90-la1)/180*topo.shape[0],(90-la0)/180*topo.shape[0],H,endpoint=False); xs=np.linspace((lo0+180)/360*topo.shape[1],(lo1+180)/360*topo.shape[1],W,endpoint=False)
    y0,y1,x0,x1=int(max(0,ys[0]-6)),int(min(topo.shape[0],ys[-1]+7)),int(max(0,xs[0]-6)),int(min(topo.shape[1],xs[-1]+7))
    t=gf(topo[y0:y1,x0:x1],.6 if not near else .9); gy,gx=np.gradient(t); hs=np.clip((gx+gy)*(-.045 if not near else -.10),-1,1)
    def up(a):
        yy=np.clip(ys-y0-.5,0,a.shape[0]-1); xx=np.clip(xs-x0-.5,0,a.shape[1]-1)
        c=zoom(a,1,order=1); return map_coordinates(c,np.meshgrid(yy,xx,indexing='ij'),order=3,mode='nearest',output=np.float32,prefilter=True)
    hs=-up(hs); el=up(t)/255
    rng=np.random.default_rng(5); grain=blur(rng.standard_normal((H,W)).astype(np.float32),5*u); grain=grain/(grain.std()+1e-6); g0=blur(rng.standard_normal((H,W)).astype(np.float32),26*u); g0=g0/(g0.std()+1e-6)
    C=lambda h:np.array([int(h[i:i+2],16)/255 for i in (1,3,5)],np.float32)
    lum=np.clip(.92+hs*.62+el*.42+grain*.030+g0*.05,.45,1.9)
    landc=C('#294a61')[None,None]*lum[...,None]*np.array([1,1.0,1.0],np.float32)
    if near:
        I=mask([q for q in D['ie']]); landc=landc*(1+I[...,None]*np.array([.20,.22,.20],np.float32)); 
    inner=np.clip((1-g2)*1.5,0,1)*M; landc=landc+inner[...,None]*C('#5f8ba3')*.38
    seac=C('#0c2030')[None,None]+(np.clip(g3*1.7,0,1)**1.1)[...,None]*(C('#1b4760')-C('#0c2030'))+(np.clip(g2*1.5,0,1)**2)[...,None]*C('#2f6d87')*.50+(np.clip(g1*1.4,0,1)**2)[...,None]*C('#5fa3bd')*.40
    seac=seac*(1+g0[...,None]*.045)
    img=seac*(1-M[...,None])+landc*M[...,None]
    e=np.clip(gf(M,.9*max(1,u*.55))*(1-gf(M,.9*max(1,u*.55)))*4,0,1)**1.3
    img=img*(1-e[...,None]*.62)+C('#cfe8f3')*e[...,None]*.62
    bl=[l for l in D['bord']]; b=strokes(bl,1 if not near else 2)*M
    img+=b[...,None]*.045
    if near: r=strokes(D['riv'],5)*M; img=img*(1-r[...,None]*.45)+C('#123247')*r[...,None]*.45
    Image.fromarray((np.clip(img,0,1)*255).astype(np.uint8)).save(f'map/{name}_base.jpg',quality=94)
    # the lights
    if not near:
        n=night[...,0]*.6+night[...,1]*.4; n=np.clip((n-np.clip(night[...,2],0,.35)*.55-.10)*2.6,0,1)
        q=np.asarray(Image.fromarray(n.astype(np.float32)).resize((W,H),Image.BICUBIC)); q=np.clip(q,0,1)**1.05*np.clip(gf(M,2)*1.6,0,1); spark=np.clip(rng.random((H,W)).astype(np.float32)*1.5,0,1.5)
        L=q*(.75+.75*spark)
    else:
        roads=[l for r in shp('dl/ne/ne_10m_roads.shp',(3,13,23)) for l in r]; rd=strokes(roads,3)*M; print('roads',(rd>0).mean(),flush=True)
        ur=mask([[r] for s in shp('dl/ne/ne_10m_urban_areas.shp',(5,15,25)) for r in s]); 
        sp=(rng.random((H,W))>.955).astype(np.float32)*rng.random((H,W)).astype(np.float32); sp=gf(sp,1.15)*5
        um=gf(ur,3); L=um*(.10+sp*1.25)
        # streets thin out from each town's middle; small places get a small cluster
        pts=np.zeros((H,W),np.float32)
        for lo,la,p in D['pl']:
            if not(lo0<lo<lo1 and la0<la<la1): continue
            s=max(5,min(90,(p**.42)*.42)); k=int(min(900,8+p**.52)); a=rng.normal(0,s,(k,2)); X_=((lo-lo0)*sx+a[:,0]*.92).astype(int); Y_=((la1-la)*sy+a[:,1]*.8).astype(int); ok=(X_>2)&(X_<W-3)&(Y_>2)&(Y_<H-3); np.add.at(pts,(Y_[ok],X_[ok]),rng.random(ok.sum()).astype(np.float32)*.9+.15)
        # a light every so often along the roads
        rl=rd*(rng.random((H,W))>.972)*(.35+.65*rng.random((H,W)))
        pop=blur(um+gf(pts,9)*6,34); pop=np.clip(pop*2.2,0,1)
        L=L+gf(np.clip(pts,0,2)*M,1.25)*5.2+gf(rl.astype(np.float32),1.2)*4.5*(.20+.8*pop)+gf(rd,1.6)*(.035+.20*pop)
        L=L*M
    core=np.clip(L,0,1.4); hal=blur(core,3.2*u**.7)*.9+blur(core,11*u**.8)*.9
    if not near: hal=blur(core,2.2)*.85+blur(core,7)*.75
    T=core[...,None]*np.array([1.0,.90,.70],np.float32)+hal[...,None]*np.array([1.0,.76,.46],np.float32)
    Image.fromarray((np.clip(T,0,1)*255).astype(np.uint8)).save(f'map/{name}_light.jpg',quality=93); print(name,'done',flush=True)
if sys.argv[1]=='far': bake('far',8192,4096,-180,180,-90,90,D['land'],False)
else: bake('near',8184,5760,-16,6,48,60,D['land10'],True)
