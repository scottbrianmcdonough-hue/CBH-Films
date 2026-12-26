# film.py OUT WIDTH SAMPLES DETAIL PART PARTS STEP   the whole of "somewhere warm", drawn from one scene
import bpy,numpy as np,sys,math,os,time
from mathutils import Vector,Matrix
OUT=sys.argv[1];RW,SP=int(sys.argv[2]),int(sys.argv[3]);GD=float(sys.argv[4]);PART,PARTS,STEP=map(int,sys.argv[5:8]);ONLY=[int(x) for x in sys.argv[8].split(',')] if len(sys.argv)>8 else None
D='/home/user/beach-demo/';FPS=30;NF=450;os.makedirs(OUT,exist_ok=True)
ss=lambda a:(lambda t:t*t*(3-2*t))(np.clip(a,0,1))
def pch(t,ks):                                             # a smooth line through the keys that never overshoots
    x=np.array([k[0] for k in ks],float);y=np.array([np.atleast_1d(k[1]) for k in ks],float);t=min(max(t,x[0]),x[-1]);h=np.diff(x)[:,None];d=np.diff(y,axis=0)/h;m=np.zeros_like(y)
    for i in range(1,len(x)-1):
        w1,w2=2*h[i]+h[i-1],h[i]+2*h[i-1];ok=d[i-1]*d[i]>0;m[i]=np.where(ok,(w1+w2)/(w1/np.where(ok,d[i-1],1)+w2/np.where(ok,d[i],1)),0)
    i=min(np.searchsorted(x,t,'right')-1,len(x)-2);u=(t-x[i])/h[i,0];r=(2*u**3-3*u**2+1)*y[i]+(u**3-2*u**2+u)*h[i]*m[i]+(-2*u**3+3*u**2)*y[i+1]+(u**3-u**2)*h[i]*m[i+1];return float(r[0]) if len(r)==1 else r
# ---- what happens when
Q='somewhere warm';T0,T1=.35,1.5;TR=1.72;L0,L1=3.7,4.3;E0,E1=13.85,14.4;SW=12.5
LINE=[(4.45,8.3),(6.35,-8.4)]
FRONT=[(0,11),(6.0,11),(8.0,6.4),(8.8,5.7),(9.35,6.1),(10.6,.3),(11.1,.75),(12.4,-10.5),(12.65,-10.7),(14.1,11),(15,13)]
BORE=[(9.4,0),(10.2,.07),(11.0,.05),(11.7,.30),(12.4,.22),(12.9,0)];COVER=[(11.15,0),(12.05,.95),(12.5,1.1),(13.0,.45),(13.6,0)]
CAM=[ # when, target, distance, height of view, up angle, side angle
 (3.8,(0,0,0,math.log(40),13.5,90,0)),(5.7,(0,.2,0,math.log(14),13.1,88,0)),(7.0,(-.5,2.9,.8,math.log(9.6),9.4,34,-5)),(8.3,(-.75,4.0,1.42,math.log(8.75),7.9,1.4,-3)),(9.5,(-.75,4.0,1.40,math.log(8.2),7.4,2.6,-3.6)),(11.1,(-.75,2.9,.75,math.log(8.9),8.9,20,-12.5)),(12.5,(0,0,0,math.log(14),13.5,90,0)),(13.85,(0,0,0,math.log(40),13.5,90,0))]
SUN=[ # elevation, power, side lean, sky, exposure, colour
 (3.7,(62,6.2,-.30,1.0,1.55,1,.97,.94)),(5.0,(19,10.5,-.35,.72,1.05,1,.88,.72)),(6.4,(15,8.0,-.25,.62,.32,1,.82,.60)),(8.3,(7,3.6,-.05,.62,0,1,.72,.46)),(11.1,(9,3.8,-.05,.62,0,1,.72,.46)),(12.6,(48,5.6,-.2,.9,1.25,1,.94,.88)),(13.85,(62,6.2,-.30,1.0,1.55,1,.97,.94))]
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;S.render.engine='CYCLES';C=S.cycles;C.device='CPU';C.samples=SP;C.use_denoising=True;C.denoiser='OPENIMAGEDENOISE';C.adaptive_threshold=.045;C.max_bounces=6;C.transmission_bounces=5;C.transparent_max_bounces=9;C.caustics_reflective=False;C.sample_clamp_indirect=5
S.render.resolution_x=RW;S.render.resolution_y=RW*5//4;S.render.image_settings.file_format='PNG';S.render.threads_mode='FIXED';S.render.threads=1 if PARTS>1 else 4;S.render.use_motion_blur=True;S.render.motion_blur_shutter=.45
def mat(n):
    m=bpy.data.materials.new(n);m.use_nodes=True;N=m.node_tree;return m,N,N.nodes,N.links,N.nodes['Principled BSDF'] if 'Principled BSDF' in N.nodes else N.nodes.new('ShaderNodeBsdfPrincipled')
def img(N,f,cs='sRGB',sc=1,co=None):
    t=N.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(D+'tex/'+f,check_existing=True);t.image.colorspace_settings.name=cs;m=N.nodes.new('ShaderNodeMapping');m.inputs['Scale'].default_value=(sc,sc,sc);c=N.nodes.new('ShaderNodeTexCoord');N.links.new(c.outputs['Object'],m.inputs[0]);N.links.new(m.outputs[0],t.inputs[0]);return t
def solid(n,col,rough=.45,sand=0):
    m,N,_,L,b=mat(n);b.inputs['Base Color'].default_value=(*col,1);b.inputs['Roughness'].default_value=rough;return m
W=bpy.data.worlds.new('w');S.world=W;W.use_nodes=True;N=W.node_tree;n=N.nodes;L=N.links;bg=n.get('Background') or n.new('ShaderNodeBackground');wo=n.get('World Output') or n.new('ShaderNodeOutputWorld');L.new(bg.outputs[0],wo.inputs[0])
e=n.new('ShaderNodeTexEnvironment');e.image=bpy.data.images.load(D+'hdri/sun4k.hdr');mp=n.new('ShaderNodeMapping');tc=n.new('ShaderNodeTexCoord');L.new(tc.outputs['Generated'],mp.inputs[0]);L.new(mp.outputs[0],e.inputs[0]);mp.inputs['Rotation'].default_value=(0,0,math.radians(-123.04));SKY=n.new('ShaderNodeMix');SKY.data_type='RGBA';SKY.inputs[6].default_value=(1,1,1,1);L.new(e.outputs[0],SKY.inputs[7]);L.new(SKY.outputs[2],bg.inputs[0])
sl=bpy.data.lights.new('sun','SUN');sl.angle=.012;so=bpy.data.objects.new('sun',sl);S.collection.objects.link(so)
QY=4.05;rng=np.random.default_rng(4)
def smooth(a,r):
    from numpy.fft import rfft2,irfft2,fftfreq,rfftfreq
    fy=fftfreq(a.shape[0])[:,None];fx=rfftfreq(a.shape[1])[None];return irfft2(rfft2(a)*np.exp(-2*(np.pi*r)**2*(fx**2+fy**2)),a.shape)
def grid(name,xs,ys,z,at={}):
    nx,ny=len(xs),len(ys);X,Y=np.meshgrid(xs,ys);v=np.stack([X,Y,z],-1).reshape(-1,3);i=np.arange(nx*ny).reshape(ny,nx);f=np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4)
    me=bpy.data.meshes.new(name);me.vertices.add(len(v));me.vertices.foreach_set('co',v.astype('f4').ravel());me.loops.add(f.size);me.loops.foreach_set('vertex_index',f.ravel().astype('i4'));me.polygons.add(len(f));me.polygons.foreach_set('loop_start',np.arange(0,f.size,4,dtype='i4'));me.polygons.foreach_set('use_smooth',np.ones(len(f),bool));me.update()
    for k,a in at.items():me.attributes.new(k,'FLOAT','POINT').data.foreach_set('value',a.astype('f4').ravel())
    o=bpy.data.objects.new(name,me);S.collection.objects.link(o);return o
def rise(y):return -.045*np.clip(y-5.5,0,None)-.0*y      # the beach falls away to the sea past the words
GN=lambda k:int(k*GD)//2*2+1
xs=np.concatenate([np.linspace(-60,-5.4,60)[:-1],np.linspace(-5.4,5.4,GN(1200)),np.linspace(5.4,60,60)[1:]]);ys=np.concatenate([np.linspace(-30,-7,30)[:-1],np.linspace(-7,8,GN(1600)),np.linspace(8,40,60)[1:]])
X,Y=np.meshgrid(xs,ys);R=lambda r:(lambda a:a/a.std())(smooth(rng.normal(size=X.shape),r*2.2*GD))
def edge(x,t=0):return .42*np.sin(x*.62+1.1+t*.35)+.20*np.sin(x*1.55+2.3-t*.5)+.09*np.sin(x*3.7+.6+t*.6)+.035*np.sin(x*8.1+1.9)
from PIL import Image,ImageDraw,ImageFont
PX=150;im=Image.new('L',(int(10.8*PX),int(15*PX)));dr_=ImageDraw.Draw(im);tp=lambda x,y:((x+5.4)*PX,(8-y)*PX)   # the page, drawn once to be pressed into the sand
def ptxt(t,x,y,sz,f='r500'):dr_.text(tp(x,y),t,fill=255,font=ImageFont.truetype(D+f'tex/{f}.ttf',int(sz*PX)),anchor='ls')
def pbox(x0,y0,x1,y1,rd,w=.045):dr_.rounded_rectangle([*tp(x0,y1),*tp(x1,y0)],rd*PX,outline=255,width=int(w*PX))
pbox(-4.75,3.55,4.75,4.95,.70)
for t,x in(('All',-4.5),('Images',-3.55),('Maps',-1.9),('News',-.55)):ptxt(t,x,2.62,.42)
DM=ImageFont.truetype(D+'tex/r500.ttf',int(.48*PX)).getlength('Did you mean: ')/PX
ptxt('Did you mean:',-4.5,1.62,.48);ptxt('the beach',-4.5+DM,1.62,.48)
pbox(-4.75,-.85,4.75,.95,.30);ptxt('Weather where you are',-4.35,.38,.38);ptxt('4°C',-4.35,-.50,.84);ptxt('Rain, then more rain',-2.35,-.42,.44)
ptxt('Nearest beach',-4.5,-1.98,.62);ptxt('0 miles away',-4.5,-3.02,.96);ptxt('Open now',-4.5,-3.72,.44)
pm=np.asarray(im,'f4')[::-1]/255;ix=np.clip(((X+5.4)*PX).astype(int),0,pm.shape[1]-1);iy=np.clip(((Y+7)*PX).astype(int),0,pm.shape[0]-1);pr=pm[iy,ix]*((abs(X)<5.39)&(Y>-6.99)&(Y<7.99))
p1=smooth(pr,2.2*GD);p2=smooth(pr,6*GD);PR=-.055*p1+.045*np.clip(p2-p1*.9,0,1);JAG=.10*R(30)+.06*R(9)+.03*R(2.5)+.05*R(.7);LUMP=.013*R(26)+.004*R(7)+.008*np.sin(Y*7+1.4*R(40))*np.clip(.5+.5*R(60),0,1)
g=grid('ground',xs,ys,rise(Y),dict(sd=0*X,wet=0*X))
m,N,n,L,b=mat('ground');t=img(N,'dense_sand_diff.jpg',sc=.42);d=img(N,'dense_sand_disp.jpg','Non-Color',.42);mx=n.new('ShaderNodeMix');mx.data_type='RGBA';sa=n.new('ShaderNodeAttribute');sa.attribute_name='sd';L.new(sa.outputs['Fac'],mx.inputs[0]);mx.inputs[6].default_value=(.93,.93,.93,1)
hs=n.new('ShaderNodeHueSaturation');hs.inputs['Value'].default_value=2.35;hs.inputs['Saturation'].default_value=1.0;hs.inputs['Hue'].default_value=.485;L.new(t.outputs[0],hs.inputs['Color']);tn=n.new('ShaderNodeMix');tn.data_type='RGBA';tn.blend_type='MULTIPLY';tn.inputs[0].default_value=1;tn.inputs[7].default_value=(1.0,.89,.72,1);L.new(hs.outputs[0],tn.inputs[6]);L.new(tn.outputs[2],mx.inputs[7])
wet=n.new('ShaderNodeAttribute');wet.attribute_name='wet';wm=n.new('ShaderNodeMix');wm.data_type='RGBA';wm.blend_type='MULTIPLY';wm.inputs[7].default_value=(.42,.38,.36,1);L.new(wet.outputs['Fac'],wm.inputs[0]);L.new(mx.outputs[2],wm.inputs[6]);L.new(wm.outputs[2],b.inputs['Base Color'])
rr=n.new('ShaderNodeMapRange');rr.inputs[3].default_value=.95;rr.inputs[4].default_value=.16;L.new(wet.outputs['Fac'],rr.inputs[0]);L.new(rr.outputs[0],b.inputs['Roughness'])
bu=n.new('ShaderNodeBump');L.new(sa.outputs['Fac'],bu.inputs['Strength']);bu.inputs['Distance'].default_value=.05;L.new(d.outputs[0],bu.inputs['Height']);L.new(bu.outputs[0],b.inputs['Normal']);g.data.materials.append(m)
FT=np.arange(0,15.01,1/60);FV=np.array([pch(t,FRONT) for t in FT]);FM=np.minimum.accumulate(FV)
def push(o,z,at,y=None):
    me=o.data;v=np.empty(len(me.vertices)*3,'f4');me.vertices.foreach_get('co',v);v=v.reshape(-1,3);v[:,2]=z.ravel()
    if y is not None:v[:,1]=y.ravel()
    me.vertices.foreach_set('co',v.ravel())
    for k,a in at.items():me.attributes[k].data.foreach_set('value',a.astype('f4').ravel())
    me.update()
def ground(t,page):
    if page:push(g,rise(Y),dict(sd=0*X,wet=0*X));return
    ln=pch(t,LINE);sd=ss((Y-ln+JAG)/.30+.5) if t>LINE[0][0] else 0*X;fm=np.interp(t,FT,FM);q=Y-fm-edge(X,t);wt=1/(1+np.exp(np.clip(-(q+.12)*9,-50,50)));er=1/(1+np.exp(np.clip(-(q-.5)*5,-50,50)))
    push(g,rise(Y)+sd*LUMP*(1-.7*er)+PR*(1-er)*sd+.014*np.exp(-((sd-.5)/.3)**2)*(t<LINE[1][0]),dict(sd=sd,wet=wt))
wx=np.concatenate([-np.geomspace(900,9,90)[:-1],np.linspace(-9,9,GN(1000)),np.geomspace(9,900,90)[1:]]);WN=GN(1000);far=np.geomspace(14,1500,220)[1:]
wyf=lambda f:np.concatenate([np.linspace(f-1.2,14,WN),far]);A,B=np.meshgrid(wx,wyf(6));wa=grid('water',wx,wyf(6),0*A,dict(u=0*A,crest=0*A));m,N,n,L,b=mat('water')
rw=np.random.default_rng(9);CH=[(lambda l,a:(2*math.pi/l*math.sin(a),2*math.pi/l*math.cos(a),6/math.sqrt(l*3),rw.uniform(0,6.28),l))(l,rw.uniform(-1.5,1.5)) for l in np.geomspace(.16,.62,9)];WV=[(lambda l,a:(2*math.pi/l*math.sin(a),2*math.pi/l*math.cos(a),math.sqrt(9.8*2*math.pi/l*.12),rw.uniform(0,6.28),l))(l,rw.normal(0,.75)) for l in np.geomspace(.45,3.6,16)]
at=lambda k:(lambda a:(setattr(a,'attribute_name',k),a)[1])(n.new('ShaderNodeAttribute'));U=at('u');K=at('crest')
def M(op,a,c=None,e=None):
    q=n.new('ShaderNodeMath');q.operation=op
    for i,v in enumerate((a,c,e)):
        if v is None:continue
        if isinstance(v,(int,float)):q.inputs[i].default_value=v
        else:L.new(v,q.inputs[i])
    return q.outputs[0]
def rng_(v,a,c,p,q,st='SMOOTHSTEP'):
    r=n.new('ShaderNodeMapRange');r.interpolation_type=st;L.new(v,r.inputs[0])
    for i,k in zip((1,2,3,4),(a,c,p,q)):r.inputs[i].default_value=k
    return r.outputs[0]
tc_=n.new('ShaderNodeTexCoord');FO=n.new('ShaderNodeMapping');L.new(tc_.outputs['Object'],FO.inputs[0]);CV=n.new('ShaderNodeValue');N4=[];ns=n.new('ShaderNodeTexNoise');ns.noise_dimensions='4D';N4.append(ns);ns.inputs['Scale'].default_value=1.3;ns.inputs['Detail'].default_value=5;L.new(FO.outputs[0],ns.inputs['Vector']);vm=n.new('ShaderNodeVectorMath');vm.operation='MULTIPLY_ADD';L.new(ns.outputs['Color'],vm.inputs[0]);vm.inputs[1].default_value=(.9,.9,0);L.new(FO.outputs[0],vm.inputs[2])
def web(s,th):
    v=n.new('ShaderNodeTexVoronoi');v.feature='DISTANCE_TO_EDGE';v.inputs['Scale'].default_value=s;L.new(vm.outputs[0],v.inputs['Vector']);return rng_(v.outputs['Distance'],0,th,1,0)
patch=n.new('ShaderNodeTexNoise');patch.noise_dimensions='4D';N4.append(patch);patch.inputs['Scale'].default_value=.75;patch.inputs['Detail'].default_value=3;L.new(FO.outputs[0],patch.inputs['Vector'])
lace=M('MAXIMUM',web(2.3,.17),M('MULTIPLY',web(6.5,.16),.8));fade=rng_(U.outputs['Fac'],.1,5.5,1,.0);pa=rng_(patch.outputs['Fac'],.36,.62,0,1)
f=M('MULTIPLY',M('MULTIPLY',lace,fade),pa);lip=M('MULTIPLY',rng_(U.outputs['Fac'],.0,.05,0,1),rng_(U.outputs['Fac'],.10,.42,1,0));fine=n.new('ShaderNodeTexNoise');fine.inputs['Scale'].default_value=14;fine.inputs['Detail'].default_value=6;L.new(FO.outputs[0],fine.inputs['Vector']);lip=M('MULTIPLY',lip,rng_(fine.outputs['Fac'],.34,.52,.25,1))
cr=M('MULTIPLY',rng_(M('ADD',K.outputs['Fac'],M('MULTIPLY',M('SUBTRACT',fine.outputs['Fac'],.5),1.1)),.22,.62,0,1),rng_(fine.outputs['Fac'],.30,.50,.45,1));cvr=rng_(M('ADD',M('ADD',M('MULTIPLY',lace,.3),M('MULTIPLY',fine.outputs['Fac'],.45)),CV.outputs[0]),.80,1.25,0,1);F=M('MINIMUM',M('ADD',M('MAXIMUM',M('MAXIMUM',f,lip),cvr),cr),1.0)
b.inputs['Base Color'].default_value=(.55,.86,.88,1);b.inputs['Roughness'].default_value=.04;b.inputs['IOR'].default_value=1.33
L.new(rng_(U.outputs['Fac'],1.5,9,1,.10),b.inputs['Transmission Weight']);dc=n.new('ShaderNodeMix');dc.data_type='RGBA';dc.inputs[6].default_value=(.90,.97,.96,1);dc.inputs[7].default_value=(.05,.24,.29,1);L.new(rng_(U.outputs['Fac'],.5,10,0,1),dc.inputs[0]);L.new(dc.outputs[2],b.inputs['Base Color'])
b2=n.new('ShaderNodeTexNoise');b2.noise_dimensions='4D';N4.append(b2);b2.inputs['Scale'].default_value=5;b2.inputs['Detail'].default_value=4;L.new(FO.outputs[0],b2.inputs['Vector']);wb=n.new('ShaderNodeBump');wb.inputs['Strength'].default_value=.22;wb.inputs['Distance'].default_value=.05;L.new(b2.outputs['Fac'],wb.inputs['Height']);L.new(wb.outputs[0],b.inputs['Normal'])
fo=n.new('ShaderNodeBsdfPrincipled');fo.inputs['Base Color'].default_value=(.93,.94,.94,1);fo.inputs['Roughness'].default_value=.6;fb=n.new('ShaderNodeBump');fb.inputs['Strength'].default_value=.7;fb.inputs['Distance'].default_value=.03;L.new(F,fb.inputs['Height']);L.new(fb.outputs[0],fo.inputs['Normal'])
ms=n.new('ShaderNodeMixShader');L.new(F,ms.inputs[0]);L.new(b.outputs[0],ms.inputs[1]);L.new(fo.outputs[0],ms.inputs[2])
lp=n.new('ShaderNodeLightPath');tr=n.new('ShaderNodeBsdfTransparent');tr.inputs[0].default_value=(.86,.95,.95,1);sh=n.new('ShaderNodeMixShader');L.new(M('MULTIPLY',lp.outputs['Is Shadow Ray'],M('SUBTRACT',1.0,F)),sh.inputs[0]);L.new(ms.outputs[0],sh.inputs[1]);L.new(tr.outputs[0],sh.inputs[2])
dr=n.new('ShaderNodeMixShader');L.new(M('LESS_THAN',U.outputs['Fac'],.0),dr.inputs[0]);L.new(sh.outputs[0],dr.inputs[1]);t2=n.new('ShaderNodeBsdfTransparent');L.new(t2.outputs[0],dr.inputs[2]);L.new(dr.outputs[0],[q for q in n if q.type=='OUTPUT_MATERIAL'][0].inputs[0]);wa.data.materials.append(m)
def water(t):
    f=pch(t,FRONT);wa.hide_render=f>10.4
    if wa.hide_render:return
    B=np.meshgrid(wx,wyf(min(f,11.5)))[1].astype('f4');A_=A.astype('f4');u=B-f-edge(A_,t).astype('f4');fd=np.clip(1.6-B/60,0,1)
    w=0*A_
    for kx,ky,om,ph,l in WV:w+=(.0016+.0042*(l>1.2))*np.sin(kx*A_+ky*B+om*t+ph)*(1 if l<1.2 else np.clip(u/2,0,1))
    z=np.maximum(rise(B),-.30)+.055*(1-np.exp(-np.clip(u,0,None)*5))+.012*np.clip(u,0,6)+np.clip(u/1.2,0,1)*fd*w+.05*np.clip((B-8)/6,0,1)*fd*np.sin(B*1.15+.5*np.sin(A_*.35)+.9*np.sin(A_*.13+B*.21)+1.2*t)
    cr=0*A_
    for k in range(6):
        c=9+(k*7.5+3.2-1.05*t)%45;wd=.42+.032*(c-9);q=np.exp(-((B-c-.5*np.sin(A_*.23+k*2.1)-.25*np.sin(A_*.6+k))/wd)**2);z+=np.interp(c,[9,11.5,19,31,50,54],[0,.30,.45,.5,.5,0])*q;cr+=np.interp(c,[9,11,50,54],[0,1,1,0])*q**1.6
    if 10.2<t<12.2:c=4.1+(11.08-t)*8.5;hh=pch(t,[(10.2,0),(10.95,.62),(11.35,.42),(12.2,0)]);q=np.exp(-((B-c-.35*np.sin(A_*.5+.4)-.12*np.sin(A_*1.7))/(.42+.3*(B>c)))**2);z+=hh*q;cr+=min(1,hh*2.2)*q**1.4
    hb=pch(t,BORE);q=np.exp(-((u-.8)/.42)**2);z+=hb*q;cr+=min(1,hb*4)*q
    ch=0*A_
    for kx,ky,om,ph,l in CH:ch+=np.sin(kx*A_+ky*B+om*t+ph)
    z+=np.clip(cr,0,1)*fd*(.050*np.tanh(ch/3.2)+.018*np.sin(1.7*A_+2.9*B+1.3*t)*np.sin(4.3*A_-1.1*B))*(B<13)
    z=np.where(u<0,rise(B)-.05,z);push(wa,z,dict(u=u,crest=cr),B);FO.inputs['Location'].default_value=(0,-.8*f,0);CV.outputs[0].default_value=pch(t,COVER)
    for q in N4:q.inputs['W'].default_value=t*.22
# ---- the words
F4=bpy.data.fonts.load(D+'tex/r400.ttf');F5=bpy.data.fonts.load(D+'tex/r500.ttf')
ink=solid('ink',(.014,.015,.017),.35);grey=solid('grey',(.11,.115,.125));blue=solid('blue',(.010,.005,.40),.35);line=solid('line',(.70,.71,.73));pale=solid('pale',(.86,.89,.95))
chalk=solid('teal',(.004,.115,.15),.3);q=chalk.node_tree.nodes['Principled BSDF'];q.inputs['Emission Color'].default_value=(.0,.10,.14,1);q.inputs['Emission Strength'].default_value=.35;amb,N,n,L,b=mat('coral');b.inputs['Base Color'].default_value=(1,.045,.085,1);b.inputs['Roughness'].default_value=.12;b.inputs['Transmission Weight'].default_value=.25;b.inputs['Subsurface Weight'].default_value=.6;b.inputs['Subsurface Radius'].default_value=(.5,.16,.03);b.inputs['Emission Color'].default_value=(1,.03,.06,1);b.inputs['Emission Strength'].default_value=.75
def text(s,x,y,size,m,font=F4,ex=None,al='LEFT',z=0):
    c=bpy.data.curves.new(s,'FONT');c.body=s;c.font=font;c.size=size;c.align_x=al;c.extrude=(P['ex'] if ex is None else ex)/2;c.bevel_depth=min(.006,c.extrude*.3);c.bevel_resolution=2;c.resolution_u=8;o=bpy.data.objects.new(s,c);S.collection.objects.link(o);o.location=(x,y,z+c.extrude);c.materials.append(m);return o
def rrect(x0,y0,x1,y1,r,m,h,w=None):  # a rounded box, or its outline
    c=bpy.data.curves.new('r','CURVE');c.dimensions='2D' if w is None else '3D';s=c.splines.new('POLY');pts=[]
    for cx,cy,a in((x1-r,y1-r,0),(x0+r,y1-r,90),(x0+r,y0+r,180),(x1-r,y0+r,270)):pts+=[(cx+r*math.cos(math.radians(a+k*6)),cy+r*math.sin(math.radians(a+k*6))) for k in range(16)]
    s.points.add(len(pts)-1);[setattr(p,'co',(*q,0,1)) for p,q in zip(s.points,pts)];s.use_cyclic_u=True
    if w is None:c.fill_mode='BOTH';c.extrude=h/2
    else:c.bevel_depth=w;c.bevel_resolution=3
    o=bpy.data.objects.new('r',c);S.collection.objects.link(o);o.location=(0,0,h/2 if w is None else 0);c.materials.append(m);return o
def ring(x,y,r,m,w):rrect(x-r,y-r,x+r,y+r,r*.999,m,0,w)
FG=bpy.data.fonts.load(D+'tex/gl.ttf');gw,_,_,_,gb=mat('w1');gc,_,_,_,cb=mat('w2')
for b_ in(gb,cb):b_.inputs['Subsurface Radius'].default_value=(.5,.16,.03)
probe=bpy.data.curves.new('p','FONT');probe.font=FG;po=bpy.data.objects.new('p',probe);S.collection.objects.link(po)
def width(q):probe.body=q+'|';bpy.context.view_layer.update();a=po.dimensions.x;probe.body='|';bpy.context.view_layer.update();return a-po.dimensions.x
AD=[width(Q[:i]) if i else 0 for i in range(len(Q)+1)];FS=.92
def ext(w_):probe.body=w_;bpy.context.view_layer.update();b_=np.array(po.bound_box);return b_.min(0),b_.max(0)
(l1,h1),(l0,h0)=ext('warm'),ext('somewhere');bpy.data.objects.remove(po);K1=5.3/(h1[0]-l1[0]);K0=5.0/(h0[0]-l0[0]);BZ=(-.05+K1*(h1[1]-l1[1])-.035,-.05)
LT=[];SC={10:(-2.7,1.0,18),11:(-.3,-1.7,-24),12:(2.0,.7,14),13:(2.9,-3.2,-12),0:(-4.0,4.3,-20),1:(-4.1,-1.6,10),2:(-1.7,3.7,15),3:(-2.3,-4.2,30),4:(.3,2.5,-14),5:(1.7,4.6,22),6:(.6,-5.0,-35),7:(4.1,3.2,-18),8:(-4.2,-4.9,12)}   # where the sea scatters them
rl=np.random.default_rng(11)
for i,ch in enumerate(Q):
    if ch==' ':continue
    big=i>9;c=bpy.data.curves.new('L%d'%i,'FONT');c.body=ch;c.font=FG;c.size=1;c.extrude=.48;c.bevel_depth=.007;c.bevel_resolution=3;c.resolution_u=14;c.materials.append(gc if big else gw);o=bpy.data.objects.new('L%d'%i,c);S.collection.objects.link(o);bpy.context.view_layer.update();bb=np.array(o.bound_box);ce=(bb.min(0)+bb.max(0))/2
    k1,lo,hi,a0,bz,th=(K1,l1,h1,AD[10],BZ[1],.55) if big else (K0,l0,h0,0,BZ[0],.34);st,du=(5.55+.13*(i-10),1.12) if big else (6.12+.09*i,1.18)
    LT.append(dict(o=o,c=Vector((ce[0],ce[1],0)),big=big,k=k1,th=th,st=st,en=st+du,flat=Vector((-3.42+(AD[i]+ce[0])*FS,QY-.02+ce[1]*FS,0)),up=Vector((-.75-k1*(lo[0]+hi[0])/2+k1*(AD[i]-a0+ce[0]),4.1,bz+k1*(ce[1]-lo[1]))),sc=SC[i],hit=11.02+rl.uniform(0,.12)+(0 if big else .05),r=rl.uniform(-1,1,4)))
# loose sand and spray: little grains thrown along curved paths
OC=[np.array(q,float) for q in((1,0,0),(-1,0,0),(0,1,0),(0,-1,0),(0,0,1),(0,0,-1))];OF=[]
def _mid(a,b):
    q=OC[a]+OC[b];q=q/np.linalg.norm(q)
    for i_,e_ in enumerate(OC):
        if np.allclose(e_,q):return i_
    OC.append(q);return len(OC)-1
for a,b,c in((0,2,4),(2,1,4),(1,3,4),(3,0,4),(2,0,5),(1,2,5),(3,1,5),(0,3,5)):x_,y_,z_=_mid(a,b),_mid(b,c),_mid(c,a);OF+=[(a,x_,z_),(x_,b,y_),(z_,y_,c),(x_,y_,z_)]
OC=np.array(OC)
def specks(name,m_,n):
    me=bpy.data.meshes.new(name);NV=len(OC);v=np.zeros((n*NV,3),'f4');f=np.array(OF);f=(f[None]+np.arange(n)[:,None,None]*NV).reshape(-1,3);me.from_pydata(v.tolist(),[],f.tolist());me.polygons.foreach_set('use_smooth',np.ones(len(f),bool));me.materials.append(m_);o=bpy.data.objects.new(name,me);S.collection.objects.link(o);return o
def burst(rg,n,x,y,z,sx,sy,vx,vy,vz,t0,dt,r0,r1):P0=np.stack([x+rg.uniform(-sx,sx,n),y+rg.normal(0,sy,n),np.full(n,z)],1);V=np.stack([rg.normal(0,vx,n),rg.normal(vy,abs(vy)*.5+.35,n),np.minimum(abs(rg.normal(vz,vz*.45,n)),vz*1.55)],1);return P0,V,t0+rg.uniform(0,dt,n),r0*(r1/r0)**rg.uniform(0,1,n)**2.2
rs=np.random.default_rng(3);join_=lambda L_:[np.concatenate(q) for q in zip(*L_)]
SA=join_([burst(rs,260,l['up'].x,4.05,.02,.5,.12,.75,-.7,1.5,l['en']-.05,.05,.006,.024) for l in LT if l['big']]);XS=[l['up'].x for l in LT if l['big']]
WS=join_([burst(rs,700,x,4.15,.08,.55,.15,.6,-.9,2.0,9.78,.22,.006,.034) for x in XS]+[burst(rs,2300,x,4.2,.35,.72,.25,1.0,-2.1,3.7,10.96,.30,.005,.036) for x in XS])
sg=solid('sandgrain',(.86,.68,.48),.9);q_=sg.node_tree.nodes['Principled BSDF'];q_.inputs['Emission Color'].default_value=(.95,.70,.46,1);q_.inputs['Emission Strength'].default_value=.38;sp_=solid('spray',(.93,.96,.97),.12);q_=sp_.node_tree.nodes['Principled BSDF'];q_.inputs['Emission Color'].default_value=(1,.95,.90,1);q_.inputs['Emission Strength'].default_value=.55;SO,DO=specks('grains',sg,len(SA[2])),specks('drops',sp_,len(WS[2]))
def fling(o,B_,t,g_,floor):
    P0,V,t0,rad=B_;a=t-t0;p_=P0+V*np.clip(a,0,None)[:,None];p_[:,2]-=.5*g_*np.clip(a,0,None)**2;on=(a>0)&(p_[:,2]>floor);rad=rad*np.clip((1.15-a)/.55,0,1)**.7;on&=rad>1e-4;o.hide_render=not on.any()
    if o.hide_render:return
    vel=V.copy();vel[:,2]-=g_*a;sp__=np.linalg.norm(vel,axis=1)[:,None]+1e-6;d_=vel/sp__;loc=OC[None]*(rad*on)[:,None,None];al=(loc*d_[:,None]).sum(2,keepdims=True);loc=loc+al*d_[:,None]*np.minimum(sp__*.012/rad[:,None],2.6)[:,None]   # stretched along the way it flies
    o.data.vertices.foreach_set('co',(p_[:,None]+loc).astype('f4').ravel());o.data.update()
TY=text('x',-3.42,QY-.02,FS,ink,FG,ex=.004);cur=rrect(-.018,-.32,.018,.44,.017,ink,.01)
rrect(-4.75,3.55,4.75,4.95,.70,line,0,.016);BOX=S.collection.objects[-1];MG=[]
ring(-4.02,4.29,.17,grey,.030);MG.append(S.collection.objects[-1]);k=rrect(-.03,-.12,.03,.12,.029,grey,.04);k.location=(-3.83,4.09,.02);k.rotation_euler=(0,0,math.radians(45));MG.append(k)
FL=[]                                                       # everything else on the page: (object, y, thickness)
def add(o,y,ex):FL.append((o,y,ex))
for t_,x,mm,f_ in(('All',-4.5,blue,F5),('Images',-3.55,grey,F4),('Maps',-1.9,grey,F4),('News',-.55,grey,F4)):add(text(t_,x,2.62,.40,mm,f_,ex=.05),2.62,.05)
add(rrect(-4.5,2.32,-3.98,2.37,.024,blue,.03),2.35,.03);green=solid('green',(.012,.20,.06))
a_=text('Did you mean:',-4.5,1.62,.46,grey,ex=.03);add(a_,1.62,.03);bpy.context.view_layer.update();add(text('the beach',-4.5+a_.dimensions.x+.13,1.62,.46,blue,ex=.05),1.62,.05)
add(rrect(-4.75,-.85,4.75,.95,.30,line,0,.012),-.2,0);add(text('Weather where you are',-4.35,.38,.36,grey,ex=.02),.38,.02);add(text('4°C',-4.35,-.50,.80,ink,ex=.05),-.5,.05);add(text('Rain, then more rain',-2.35,-.42,.42,grey,ex=.03),-.42,.03)
add(text('Nearest beach',-4.5,-1.98,.58,blue,ex=.05),-1.98,.05);add(text('0 miles away',-4.5,-3.02,.92,ink,ex=.05),-3.02,.05);add(text('Open now',-4.5,-3.72,.42,green,ex=.03),-3.72,.03)
from mathutils import Euler
mix=lambda a,b,q:a+(b-a)*q
def pose(t):                                                # lying in the box, flipped up into the sand, knocked loose, floating out to sea
    ex=.004+.105*float(ss((t-3.9)/1.1));out=[]
    for l in LT:
        p=float(ss((t-l['st'])/(l['en']-l['st'])));k=mix(FS,l['k'],p);th=mix(ex,l['th'],p);fl_=l['flat'].copy();fl_.z=ex/2;C_=fl_.lerp(l['up'],p);ar=(1.0 if l['big'] else 1.7)*math.sin(math.pi*p);C_.z+=ar;C_.y-=.55*math.sin(math.pi*p)
        a=t-l['en'];rx=math.pi/2*p;rz=.35*l['r'][0]*math.sin(math.pi*p);ry=.0
        if a>0:e_=math.exp(-7*a);C_.z+=.10*e_*abs(math.sin(13*a));rx+=.13*e_*math.sin(15*a)*(1 if l['big'] else .7)
        h=t-l['hit']
        if h>0:
            sx,sy,yaw=l['sc'];e1=1-math.exp(-(h/.44)**1.55);e2=min(1,(h/.62)**2);E_=float(ss(h/.75));bob=math.sin(4.1*t+3*l['r'][1]);tide=.86*max(0,pch(t,FRONT)-pch(12.62,FRONT)) if t>12.62 else 0
            C_=Vector((mix(l['up'].x,sx,e1)+.10*math.sin(2.2*t+5*l['r'][2]),mix(l['up'].y,sy,e1)-.22*h+tide,mix(l['up'].z,.20+.05*bob,e2)+.45*math.sin(math.pi*min(1,h/.6))));rx=mix(math.pi/2,.10*bob,E_);ry=.10*math.sin(3.3*t+4*l['r'][3])*E_;rz=math.radians(yaw)*e1*1.1+.10*math.sin(1.7*t+l['r'][1])*e1
        R_=Euler((rx,ry,rz)).to_matrix();c_=l['c'];out.append((l['o'],C_-R_@Vector((c_.x*k,c_.y*k,0)),(rx,ry,rz),(k,k,th),C_.y))
    return out
cd=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cd);S.collection.objects.link(co);S.camera=co;cd.sensor_fit='VERTICAL';cd.clip_end=2000;co.rotation_mode='QUATERNION'
def cam(t):
    x,y,z,ld,h,el,az=pch(t,CAM);d=math.exp(ld);el,az=math.radians(el),math.radians(az);r=Vector((math.cos(az),math.sin(-az)*-1,0));b_=Vector((math.sin(az)*math.cos(el),-math.cos(az)*math.cos(el),math.sin(el)));up=b_.cross(r);M=Matrix((r,up,b_)).transposed();return Vector((x,y,z))+b_*d,M.to_quaternion(),2*math.atan(h/2/d)
def keyed(o,t,f):                                           # three keys, so fast moves blur the way a camera would
    for k in(0,1,2):f(o,t+(k-1)/FPS,k)
def kc(o,t,k):p,q,_=cam(t);o.location=p;o.rotation_quaternion=q;o.keyframe_insert('location',frame=k);o.keyframe_insert('rotation_quaternion',frame=k)
def col(b_,a,z,q):b_.inputs['Base Color'].default_value=(*[mix(i,j,q) for i,j in zip(a,z)],1)
def state(t,page,n=None,curs=False,res=None):
    S.view_settings.view_transform='Standard' if page else 'AgX';S.view_settings.look='None' if page else 'AgX - Punchy';late=t>SW
    el,pw,lean,sky,exp,cr_,cg,cb_=pch(t,SUN);S.view_settings.exposure=0 if page else exp;SKY.inputs[0].default_value=0 if page else 1;bg.inputs[1].default_value=1 if page else sky;so.hide_render=page;sl.energy=pw;sl.color=(cr_,cg,cb_);a=math.radians(el);so.rotation_euler=Vector((lean*math.cos(a)*1.0,-math.cos(a),-math.sin(a))).to_track_quat('-Z','Y').to_euler()
    ground(t,page or late)
    if page:wa.hide_render=True
    else:water(t)
    TY.hide_render=not(page and n);cur.hide_render=not(page and curs)
    if page and n:TY.data.body=Q[:n]
    if page:cur.location=(-3.42+AD[n]*FS+(.07 if n else 0),QY-.02,.005)
    ln=pch(t,LINE) if t>LINE[0][0] else 99;grow=float(ss((t-3.9)/1.1))
    for i,(o,y,ex) in enumerate(FL):
        o.hide_render=not res if page else(late or y>ln-.02)
        if ex:k=1 if False else (.08 if page else .08+.92*grow);o.scale.z=k;o.location.z=ex/2*k-(0 if page else (ex+.01)*float(ss((y-ln+.35)/.33)))
    gone=not page and not late and ln<4.2;BOX.hide_render=gone
    for o in MG:o.hide_render=gone and t>5.2;
    if page:
        for l in LT:l['o'].hide_render=True
        SO.hide_render=DO.hide_render=True
    else:
        fling(SO,SA,t,5.2,-.02);fling(DO,WS,t,8.0,.02)
        q=float(ss((t-5.6)/1.6));col(gb,(.014,.015,.017),(.004,.115,.15),q);col(cb,(.014,.015,.017),(1,.045,.085),q);gb.inputs['Roughness'].default_value=.33+.2*float(ss((t-11.2)/.8));gb.inputs['Emission Color'].default_value=(0,.10,.14,1);gb.inputs['Emission Strength'].default_value=.35*q+.45*float(ss((t-11.4)/.9))
        cb.inputs['Roughness'].default_value=mix(.35,.12,q);cb.inputs['Transmission Weight'].default_value=.25*q;cb.inputs['Subsurface Weight'].default_value=.6*q;cb.inputs['Emission Color'].default_value=(1,.03,.06,1);cb.inputs['Emission Strength'].default_value=.75*q+.85*q*math.exp(-((t-8.12)/.16)**2)
        for k in(0,1,2):
            for o,l_,r_,s_,cy in pose(t+(k-1)/FPS):o.hide_render=cy>9.5;o.location=l_;o.rotation_euler=r_;o.scale=s_;[o.keyframe_insert(c_,frame=k) for c_ in('location','rotation_euler','scale')]
    keyed(co,t,kc);cd.angle=cam(t)[2];S.frame_set(1)
def draw(p):
    if os.path.exists(p):return
    S.render.filepath=p;a=time.time();bpy.ops.render.render(write_still=True);print('DREW',os.path.basename(p),round(time.time()-a,1),flush=True)
def pagekey(t):                                             # which still page belongs to this moment
    bl=lambda t:(t%1.0)<.55
    if t<T0:return 0,bl(t),False
    if t<TR:n=min(len(Q),1+int((t-T0)/(T1-T0)*len(Q)));return n,n<len(Q) or True,False
    if t<E0:return len(Q),False,True
    return 0,True if t<14.75 else True,False
jobs=[]
for f in(ONLY or range(0,NF,STEP)):
    t=f/FPS
    if t<=L1 or t>=E0:jobs.append(('p',)+pagekey(t))
    if L0<t<E1:jobs.append(('l',f))
jobs=list(dict.fromkeys(jobs));K_=os.environ.get('KIND');jobs=[j for j in jobs if not K_ or j[0]==K_];jobs.sort(key=lambda j:(0,0) if j[0]=='p' else (min(k for k,q in enumerate((8,4,2,1)) if j[1]%q==0),j[1]))
if __name__=='__main__':
    for j in jobs[PART::PARTS]:
        if j[0]=='p':
            p=f"{OUT}/p_{j[1]}_{int(j[2])}_{int(j[3])}.png"
            if not os.path.exists(p):state(1.0,True,j[1],j[2],j[3]);draw(p)
        else:
            p=f"{OUT}/l_{j[1]:03d}.png"
            if not os.path.exists(p):state(j[1]/FPS,False);draw(p)
    print('PART DONE',flush=True)
