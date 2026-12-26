# beach.py   a search for "somewhere warm" turns into a beach
import bpy,numpy as np,sys,math
from mathutils import Vector,noise
MO=sys.argv[1];OUT=sys.argv[2];RW=int(sys.argv[3]);SP=int(sys.argv[4])
D='/home/user/beach-demo/'
P=dict( # line: the sand has reached down to this y    front: the tide's edge    cam: place, look, lens
 page=dict(ex=.004,line=99,front=99,sunel=70,cam=((0,0,40),(0,0,0),0),env=1.0,sun=0),
 light=dict(ex=.05,line=-.42,front=99,sunel=17,cam=((0,0,40),(0,0,0),0),env=.55,sun=9.5),
 low=dict(ex=.11,line=-99,front=6.3,sunel=7,cam=((-1.15,-4.7,1.6),(-.75,4.0,1.42),33.5),env=.62,sun=3.6),
 wash=dict(ex=.11,line=-99,front=.2,sunel=9,cam=((-2.6,-5.3,3.7),(-.75,2.9,.75),30),env=.62,sun=3.8),
)[MO]
STAND=MO in('low','wash')
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;S.render.engine='CYCLES';C=S.cycles;C.device='CPU';C.samples=SP;C.use_denoising=True;C.denoiser='OPENIMAGEDENOISE';C.adaptive_threshold=.03;C.max_bounces=8;C.transmission_bounces=6;C.transparent_max_bounces=12;C.caustics_reflective=False;C.sample_clamp_indirect=6
S.render.resolution_x=RW;S.render.resolution_y=RW*5//4;S.view_settings.view_transform='Standard' if MO=='page' else 'AgX'
S.view_settings.exposure=.28 if MO=='light' else 0
if MO!='page':S.view_settings.look='AgX - Punchy' if STAND else 'AgX - Medium High Contrast'
def mat(n):
    m=bpy.data.materials.new(n);m.use_nodes=True;N=m.node_tree;return m,N,N.nodes,N.links,N.nodes['Principled BSDF'] if 'Principled BSDF' in N.nodes else N.nodes.new('ShaderNodeBsdfPrincipled')
def img(N,f,cs='sRGB',sc=1,co=None):
    t=N.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(D+'tex/'+f,check_existing=True);t.image.colorspace_settings.name=cs;m=N.nodes.new('ShaderNodeMapping');m.inputs['Scale'].default_value=(sc,sc,sc);c=N.nodes.new('ShaderNodeTexCoord');N.links.new(c.outputs['Object'],m.inputs[0]);N.links.new(m.outputs[0],t.inputs[0]);return t
def solid(n,col,rough=.45,sand=0):
    m,N,_,L,b=mat(n);b.inputs['Base Color'].default_value=(*col,1);b.inputs['Roughness'].default_value=rough;return m
# ---- sky
W=bpy.data.worlds.new('w');S.world=W;W.use_nodes=True;N=W.node_tree;n=N.nodes;L=N.links;bg=n.get('Background') or n.new('ShaderNodeBackground');wo=n.get('World Output') or n.new('ShaderNodeOutputWorld');L.new(bg.outputs[0],wo.inputs[0])
if MO=='page':bg.inputs[0].default_value=(1,1,1,1);bg.inputs[1].default_value=1
else:
    e=n.new('ShaderNodeTexEnvironment');e.image=bpy.data.images.load(D+'hdri/sun4k.hdr');mp=n.new('ShaderNodeMapping');tc=n.new('ShaderNodeTexCoord');L.new(tc.outputs['Generated'],mp.inputs[0]);L.new(mp.outputs[0],e.inputs[0]);L.new(e.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=P['env']
    mp.inputs['Rotation'].default_value=(0,0,math.radians(-126.04-(float(sys.argv[5]) if len(sys.argv)>5 else -3)))
if P['sun']:
    l=bpy.data.lights.new('sun','SUN');l.energy=P['sun'];l.angle=.012;l.color=(1,.72,.46) if STAND else (1,.86,.68);o=bpy.data.objects.new('sun',l);S.collection.objects.link(o);a=math.radians(P['sunel']);o.rotation_euler=Vector((-.05 if STAND else -.35,-math.cos(a),-math.sin(a))).to_track_quat('-Z','Y').to_euler()
# ---- the ground
QY=4.05  # the line the letters stand on
rng=np.random.default_rng(4)
def smooth(a,r):
    from numpy.fft import rfft2,irfft2,fftfreq,rfftfreq
    fy=fftfreq(a.shape[0])[:,None];fx=rfftfreq(a.shape[1])[None];return irfft2(rfft2(a)*np.exp(-2*(np.pi*r)**2*(fx**2+fy**2)),a.shape)
def grid(name,xs,ys,z,at={}):
    nx,ny=len(xs),len(ys);X,Y=np.meshgrid(xs,ys);v=np.stack([X,Y,z],-1).reshape(-1,3);i=np.arange(nx*ny).reshape(ny,nx);f=np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4)
    me=bpy.data.meshes.new(name);me.vertices.add(len(v));me.vertices.foreach_set('co',v.astype('f4').ravel());me.loops.add(f.size);me.loops.foreach_set('vertex_index',f.ravel().astype('i4'));me.polygons.add(len(f));me.polygons.foreach_set('loop_start',np.arange(0,f.size,4,dtype='i4'));me.polygons.foreach_set('use_smooth',np.ones(len(f),bool));me.update()
    for k,a in at.items():me.attributes.new(k,'FLOAT','POINT').data.foreach_set('value',a.astype('f4').ravel())
    o=bpy.data.objects.new(name,me);S.collection.objects.link(o);return o
def rise(y):return -.045*np.clip(y-5.5,0,None)-.0*y      # the beach falls away to the sea past the words
xs=np.concatenate([np.linspace(-60,-5.4,60)[:-1],np.linspace(-5.4,5.4,1201),np.linspace(5.4,60,60)[1:]]);ys=np.concatenate([np.linspace(-30,-7,30)[:-1],np.linspace(-7,8,1601),np.linspace(8,40,60)[1:]])
X,Y=np.meshgrid(xs,ys);R=lambda r:(lambda a:a/a.std())(smooth(rng.normal(size=X.shape),r*2.2))
def edge(x,t=0):return P['front']+.42*np.sin(x*.62+1.1+t)+.20*np.sin(x*1.55+2.3)+.09*np.sin(x*3.7+.6)+.035*np.sin(x*8.1+1.9)
ss=lambda a:(lambda t:t*t*(3-2*t))(np.clip(a,0,1))
sd=ss((Y-P['line']+  .10*R(30)+.06*R(9)+.03*R(2.5)+.05*R(.7))/.30+.5)                     # where the page has turned to sand
wt=1/(1+np.exp(np.clip(-(Y-edge(X)+.75)*7,-50,50))) if P['front']<50 else 0*X   # where the tide has been
from PIL import Image,ImageDraw,ImageFont
PX=150;im=Image.new('L',(int(10.8*PX),int(15*PX)));dr_=ImageDraw.Draw(im);tp=lambda x,y:((x+5.4)*PX,(8-y)*PX)   # the page, drawn once to be pressed into the sand
def ptxt(t,x,y,sz,f='r500'):dr_.text(tp(x,y),t,fill=255,font=ImageFont.truetype(D+f'tex/{f}.ttf',int(sz*PX)),anchor='ls')
def pbox(x0,y0,x1,y1,rd,w=.045):dr_.rounded_rectangle([*tp(x0,y1),*tp(x1,y0)],rd*PX,outline=255,width=int(w*PX))
pbox(-4.75,3.55,4.75,4.95,.70) if not STAND else None
for t,x in(('All',-4.5),('Images',-3.55),('Maps',-1.9),('News',-.55)):ptxt(t,x,2.62,.42)
pbox(-4.75,-.05,4.75,1.75,.30);ptxt('Weather where you are',-4.35,1.18,.38);ptxt('4°C',-4.35,.30,.84);ptxt('Rain, then more rain',-2.35,.38,.44)
RES=(('The Thermostat','Who keeps turning the heating down?','Ask your dad.'),('Desk Life','How to look busy while looking at beaches','Keep a spreadsheet open in the other tab.'),('Small Mysteries','Why is there still sand in my shoes?','Because part of you never came home.'))
for i,(a,t_,s1) in enumerate(RES):y=-1.0-i*1.95;ptxt(t_,-4.5,y-.55,.54);ptxt(s1,-4.5,y-1.02,.36)
pm=np.asarray(im,'f4')[::-1]/255;ix=np.clip(((X+5.4)*PX).astype(int),0,pm.shape[1]-1);iy=np.clip(((Y+7)*PX).astype(int),0,pm.shape[0]-1);pr=pm[iy,ix]*((abs(X)<5.39)&(Y>-6.99)&(Y<7.99))
p1=smooth(pr,2.2);p2=smooth(pr,6);press=(-.055*p1+.045*np.clip(p2-p1*.9,0,1))*(1-wt)*sd
lump=.013*R(26)+.004*R(7)+.008*np.sin(Y*7+1.4*R(40))*np.clip(.5+.5*R(60),0,1)
gz=rise(Y)+sd*lump*(1-.7*wt)+press+.014*np.exp(-((sd-.5)/.3)**2)*(P['line']>-50)*(P['line']<50)
g=grid('ground',xs,ys,gz,dict(sd=sd,wet=wt))
m,N,n,L,b=mat('ground');t=img(N,'dense_sand_diff.jpg',sc=.42);d=img(N,'dense_sand_disp.jpg','Non-Color',.42);mx=n.new('ShaderNodeMix');mx.data_type='RGBA';sa=n.new('ShaderNodeAttribute');sa.attribute_name='sd';L.new(sa.outputs['Fac'],mx.inputs[0]);mx.inputs[6].default_value=(.93,.93,.93,1)
hs=n.new('ShaderNodeHueSaturation');hs.inputs['Value'].default_value=2.35;hs.inputs['Saturation'].default_value=1.0;hs.inputs['Hue'].default_value=.485;L.new(t.outputs[0],hs.inputs['Color']);tn=n.new('ShaderNodeMix');tn.data_type='RGBA';tn.blend_type='MULTIPLY';tn.inputs[0].default_value=1;tn.inputs[7].default_value=(1.0,.89,.72,1);L.new(hs.outputs[0],tn.inputs[6]);L.new(tn.outputs[2],mx.inputs[7])
wet=n.new('ShaderNodeAttribute');wet.attribute_name='wet';wm=n.new('ShaderNodeMix');wm.data_type='RGBA';wm.blend_type='MULTIPLY';wm.inputs[7].default_value=(.42,.38,.36,1);L.new(wet.outputs['Fac'],wm.inputs[0]);L.new(mx.outputs[2],wm.inputs[6]);L.new(wm.outputs[2],b.inputs['Base Color'])
rr=n.new('ShaderNodeMapRange');rr.inputs[3].default_value=.95;rr.inputs[4].default_value=.16;L.new(wet.outputs['Fac'],rr.inputs[0]);L.new(rr.outputs[0],b.inputs['Roughness'])
bu=n.new('ShaderNodeBump');L.new(sa.outputs['Fac'],bu.inputs['Strength']);bu.inputs['Distance'].default_value=.05;L.new(d.outputs[0],bu.inputs['Height']);L.new(bu.outputs[0],b.inputs['Normal']);g.data.materials.append(m)
# ---- the tide
if P['front']<50:
    wx=np.linspace(-60,60,2);wx=np.concatenate([-np.geomspace(900,9,90)[:-1],np.linspace(-9,9,1001),np.geomspace(9,900,90)[1:]]);wy=np.concatenate([np.linspace(P['front']-1.2,14,1001),np.geomspace(14,1500,220)[1:]]);A,B=np.meshgrid(wx,wy);u=B-edge(A);r2=lambda r:(lambda a:a/a.std())(smooth(rng.normal(size=A.shape),r))
    dep=.055*(1-np.exp(-np.clip(u,0,None)*5))+.012*np.clip(u,0,6);base=np.interp(B,ys,gz[:,gz.shape[1]//2]);bd=smooth(np.random.default_rng(1).normal(size=A.shape),14)
    near=np.clip(u/1.2,0,1)*np.clip(1.6-B/60,0,1);w=near*(.008*r2(9)+.013*r2(24)*np.clip(u/2,0,1))+.05*np.clip((B-8)/6,0,1)*np.clip(1.6-B/60,0,1)*np.sin(B*1.15+.5*np.sin(A*.35)+r2(60)*.5)
    roll=lambda c,h,s:h*np.exp(-((B-c-.5*np.sin(A*.23+c)-.25*np.sin(A*.6))/s)**2)
    sea=np.maximum(base,-.30);z=sea+dep+w+roll(11.5,.32,.55)+roll(19,.45,.9)+roll(31,.5,1.4);z=np.where(u<0,base-.05,z)
    wa=grid('water',wx,wy,z,dict(u=u,crest=roll(11.4,1,.42)+roll(18.8,1,.8)+roll(30.6,1,1.2)));m,N,n,L,b=mat('water')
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
    tc=n.new('ShaderNodeTexCoord');ns=n.new('ShaderNodeTexNoise');ns.inputs['Scale'].default_value=1.3;ns.inputs['Detail'].default_value=5;L.new(tc.outputs['Object'],ns.inputs['Vector']);vm=n.new('ShaderNodeVectorMath');vm.operation='MULTIPLY_ADD';L.new(ns.outputs['Color'],vm.inputs[0]);vm.inputs[1].default_value=(.9,.9,0);L.new(tc.outputs['Object'],vm.inputs[2])
    def web(s,th):
        v=n.new('ShaderNodeTexVoronoi');v.feature='DISTANCE_TO_EDGE';v.inputs['Scale'].default_value=s;L.new(vm.outputs[0],v.inputs['Vector']);return rng_(v.outputs['Distance'],0,th,1,0)
    patch=n.new('ShaderNodeTexNoise');patch.inputs['Scale'].default_value=.75;patch.inputs['Detail'].default_value=3;L.new(tc.outputs['Object'],patch.inputs['Vector'])
    lace=M('MAXIMUM',web(2.3,.17),M('MULTIPLY',web(6.5,.16),.8));fade=rng_(U.outputs['Fac'],.1,5.5,1,.0);pa=rng_(patch.outputs['Fac'],.36,.62,0,1)
    f=M('MULTIPLY',M('MULTIPLY',lace,fade),pa);lip=M('MULTIPLY',rng_(U.outputs['Fac'],.0,.05,0,1),rng_(U.outputs['Fac'],.10,.42,1,0));fine=n.new('ShaderNodeTexNoise');fine.inputs['Scale'].default_value=14;fine.inputs['Detail'].default_value=6;L.new(tc.outputs['Object'],fine.inputs['Vector']);lip=M('MULTIPLY',lip,rng_(fine.outputs['Fac'],.34,.52,.25,1))
    cr=M('MULTIPLY',rng_(K.outputs['Fac'],.12,.6,0,1),rng_(fine.outputs['Fac'],.22,.42,0,1));F=M('MINIMUM',M('ADD',M('MAXIMUM',f,lip),cr),1.0)
    b.inputs['Base Color'].default_value=(.55,.86,.88,1);b.inputs['Roughness'].default_value=.04;b.inputs['IOR'].default_value=1.33
    L.new(rng_(U.outputs['Fac'],1.5,9,1,.10),b.inputs['Transmission Weight']);dc=n.new('ShaderNodeMix');dc.data_type='RGBA';dc.inputs[6].default_value=(.90,.97,.96,1);dc.inputs[7].default_value=(.05,.24,.29,1);L.new(rng_(U.outputs['Fac'],.5,10,0,1),dc.inputs[0]);L.new(dc.outputs[2],b.inputs['Base Color'])
    b2=n.new('ShaderNodeTexNoise');b2.inputs['Scale'].default_value=5;b2.inputs['Detail'].default_value=4;L.new(tc.outputs['Object'],b2.inputs['Vector']);wb=n.new('ShaderNodeBump');wb.inputs['Strength'].default_value=.22;wb.inputs['Distance'].default_value=.05;L.new(b2.outputs['Fac'],wb.inputs['Height']);L.new(wb.outputs[0],b.inputs['Normal'])
    fo=n.new('ShaderNodeBsdfPrincipled');fo.inputs['Base Color'].default_value=(.93,.94,.94,1);fo.inputs['Roughness'].default_value=.6;fb=n.new('ShaderNodeBump');fb.inputs['Strength'].default_value=.7;fb.inputs['Distance'].default_value=.03;L.new(F,fb.inputs['Height']);L.new(fb.outputs[0],fo.inputs['Normal'])
    ms=n.new('ShaderNodeMixShader');L.new(F,ms.inputs[0]);L.new(b.outputs[0],ms.inputs[1]);L.new(fo.outputs[0],ms.inputs[2])
    lp=n.new('ShaderNodeLightPath');tr=n.new('ShaderNodeBsdfTransparent');tr.inputs[0].default_value=(.86,.95,.95,1);sh=n.new('ShaderNodeMixShader');L.new(M('MULTIPLY',lp.outputs['Is Shadow Ray'],M('SUBTRACT',1.0,F)),sh.inputs[0]);L.new(ms.outputs[0],sh.inputs[1]);L.new(tr.outputs[0],sh.inputs[2])
    dr=n.new('ShaderNodeMixShader');L.new(M('LESS_THAN',U.outputs['Fac'],.0),dr.inputs[0]);L.new(sh.outputs[0],dr.inputs[1]);t2=n.new('ShaderNodeBsdfTransparent');L.new(t2.outputs[0],dr.inputs[2]);L.new(dr.outputs[0],[q for q in n if q.type=='OUTPUT_MATERIAL'][0].inputs[0]);wa.data.materials.append(m)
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
FG=bpy.data.fonts.load(D+'tex/gl.ttf')
if STAND:
    base=-.05                                        # a sign: somewhere stands on top of warm, both the same width
    for t,wd,mm,d in(('warm',5.3,amb,.55),('somewhere',5.0,chalk,.34)):
        o=text(t,0,0,1,mm,FG,0,'CENTER');bpy.context.view_layer.update();sz=wd/o.dimensions.x;o.data.size=sz;o.data.extrude=d/2;o.data.bevel_depth=.016;o.data.bevel_resolution=3;o.data.resolution_u=16;o.rotation_euler=(math.radians(90),0,0);bpy.context.view_layer.update();lo=min(q[1] for q in o.bound_box);hi=max(q[1] for q in o.bound_box);o.location=(-.75,4.1,base-lo);base+=hi-lo-.035
else:
    B=lambda y:y<P['line'] or P['line']>50        # still page here, so the words still stand on it
    if B(4.2):rrect(-4.75,3.55,4.75,4.95,.70,line,0,.016)
    ring(-4.02,4.29,.17,grey,.030);k=rrect(-.03,-.12,.03,.12,.029,grey,.03+P['ex']);k.location=(-3.83,4.09,(.03+P['ex'])/2);k.rotation_euler=(0,0,math.radians(45))
    text('somewhere warm',-3.42,QY-.02,.92,ink,FG,ex=max(P['ex'],.004)*(2.2 if MO=='light' else 1))
    y=2.62
    if B(y):text('All',-4.5,y,.40,blue,F5);text('Images',-3.55,y,.40,grey);text('Maps',-1.9,y,.40,grey);text('News',-.55,y,.40,grey);rrect(-4.5,y-.30,-3.98,y-.25,.024,blue,.02+P['ex'])
    if B(.8):rrect(-4.75,-.05,4.75,1.75,.30,line,0,.012);text('Weather where you are',-4.35,1.18,.36,grey);text('4°C',-4.35,.30,.80,ink);text('Rain, then more rain',-2.35,.38,.42,grey)
    for i,(a,t_,s1) in enumerate(RES):y=-1.0-i*1.95;text(a,-4.5,y,.29,grey,ex=min(P['ex'],.014));text(t_,-4.5,y-.55,.50,blue);text(s1,-4.5,y-1.02,.335,grey,ex=min(P['ex'],.014))
# ---- camera
cd=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cd);S.collection.objects.link(co);S.camera=co;p,lk,le=P['cam'];co.location=p
if le==0:co.rotation_euler=(0,0,0);cd.sensor_fit='VERTICAL';cd.angle=2*math.atan(6.75/p[2])
else:co.rotation_euler=(Vector(lk)-Vector(p)).to_track_quat('-Z','Y').to_euler();cd.sensor_fit='VERTICAL';cd.sensor_height=30;cd.lens=le;cd.dof.use_dof=True;cd.dof.focus_distance=(Vector(lk)-Vector(p)).length;cd.dof.aperture_fstop=8
cd.clip_end=1000;S.render.filepath=OUT;S.render.image_settings.file_format='PNG';bpy.ops.render.render(write_still=True)
