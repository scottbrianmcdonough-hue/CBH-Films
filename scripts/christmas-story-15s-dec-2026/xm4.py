# xm.py frames outdir pct spp [layers]: the CB in gold among fir branches. Layers: a = everything 3D on clear
import warnings;warnings.filterwarnings('ignore')
import bpy,math,sys,json,random,os,time,numpy as np
from mathutils import Vector,Matrix,Euler
fr,out,pct,spp=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4])
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
S.render.engine='CYCLES';S.cycles.samples=spp;S.cycles.use_denoising=True;S.cycles.max_bounces=5;S.cycles.glossy_bounces=4;S.cycles.diffuse_bounces=1;S.cycles.adaptive_threshold=float(os.environ.get('TH','.03'));S.cycles.adaptive_min_samples=int(os.environ.get('MN','12'));S.cycles.seed=int(os.environ.get('SEED','0'));S.cycles.sample_clamp_indirect=4;S.cycles.caustics_reflective=False
S.cycles.denoising_input_passes='RGB_ALBEDO_NORMAL';S.render.use_persistent_data=True
S.render.resolution_x=1080;S.render.resolution_y=1920;S.render.resolution_percentage=pct;S.render.film_transparent=True;S.view_settings.view_transform='Standard'
S.render.image_settings.color_mode='RGBA';S.render.image_settings.compression=15
lin=lambda h:tuple(((int(h[i:i+2],16)/255+.055)/1.055)**2.4 for i in (1,3,5))
def link(o): S.collection.objects.link(o); return o
# --- gold
def gold():
    M=bpy.data.materials.new('gold');M.use_nodes=True;nt=M.node_tree;b=nt.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(.80,.615,.335,1);b.inputs['Metallic'].default_value=1;b.inputs['Roughness'].default_value=.17
    n=nt.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=2.2;n.inputs['Detail'].default_value=2;tc=nt.nodes.new('ShaderNodeTexCoord');nt.links.new(tc.outputs['Object'],n.inputs['Vector'])
    r=nt.nodes.new('ShaderNodeMapRange');r.inputs['To Min'].default_value=.11;r.inputs['To Max'].default_value=.24;nt.links.new(n.outputs['Fac'],r.inputs['Value']);nt.links.new(r.outputs['Result'],b.inputs['Roughness'])
    return M
G=gold();mark=json.load(open('mark.json'));CX,CY=267.4,225.8
def piece(subs,px,name):
    cu=bpy.data.curves.new(name,'CURVE');cu.dimensions='2D';cu.fill_mode='BOTH';cu.extrude=.17;cu.bevel_depth=.055;cu.bevel_resolution=4;cu.offset=-.055
    for z in subs:
        sp=cu.splines.new('POLY');sp.points.add(len(z)-1);sp.use_cyclic_u=True
        for p,(x,y) in zip(sp.points,z): p.co=((x-px)/100,(CY-y)/100,0,1)
    cu.materials.append(G);o=link(bpy.data.objects.new(name,cu));e=link(bpy.data.objects.new(name+'p',None));o.parent=e;o.rotation_euler=(math.pi/2,0,0);e['px']=(px-CX)/100
    return e
C=piece(mark[0],207.8,'C');B=piece(mark[1],354.4,'B')
# --- fir
def needles(seed,L=1.5,n=520,wid=.20):
    r=random.Random(seed);v=[];f=[]
    def prism(a,b,ra,rb,k=4):
        a=Vector(a);b=Vector(b);d=(b-a).normalized();u=d.cross(Vector((.3,.5,.81))).normalized();w=d.cross(u);i=len(v)
        for c,rr in((a,ra),(b,rb)):
            for q in range(k): t=2*math.pi*q/k;v.append(c+(u*math.cos(t)+w*math.sin(t))*rr)
        for q in range(k): f.append((i+q,i+(q+1)%k,i+k+(q+1)%k,i+k+q))
    bend=r.uniform(-.12,.12)
    P=lambda t:Vector((t*L,bend*math.sin(t*2),-.10*t*t*L))
    for i in range(8): prism(P(i/8),P((i+1)/8),.020*(1-i/9),.020*(1-(i+1)/9),5)
    stem=len(f)
    for i in range(n):
        t=(i+r.random())/n;ln=wid*(1-.45*t)*r.uniform(.8,1.15);a=r.uniform(0,2*math.pi);sw=r.uniform(.55,.95)
        side=Vector((0,math.cos(a),math.sin(a)*.62+.12));d=(side*1.0+Vector((sw,0,0))).normalized();p=P(t);prism(p,p+d*ln,.0065,.0018,3)
    me=bpy.data.meshes.new('tw');me.from_pydata(v,[],f);me.polygons.foreach_set('material_index',[0]*stem+[1]*(len(f)-stem));return me
bark=bpy.data.materials.new('bark');bark.use_nodes=True;bark.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.045,.026,.014,1)
def fir():
    M=bpy.data.materials.new('fir');M.use_nodes=True;nt=M.node_tree;b=nt.nodes['Principled BSDF'];b.inputs['Roughness'].default_value=.42
    ge=nt.nodes.new('ShaderNodeNewGeometry');sp=nt.nodes.new('ShaderNodeSeparateXYZ');nt.links.new(ge.outputs['Normal'],sp.inputs['Vector'])
    oi=nt.nodes.new('ShaderNodeObjectInfo');mx=nt.nodes.new('ShaderNodeMix');mx.data_type='RGBA';mx.inputs[6].default_value=(.014,.052,.030,1);mx.inputs[7].default_value=(.034,.088,.040,1);nt.links.new(oi.outputs['Random'],mx.inputs[0])
    n=nt.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=7;nt.links.new(ge.outputs['Position'],n.inputs['Vector'])
    m=nt.nodes.new('ShaderNodeMath');m.operation='MULTIPLY';nt.links.new(sp.outputs['Z'],m.inputs[0]);nt.links.new(n.outputs['Fac'],m.inputs[1]);mr=nt.nodes.new('ShaderNodeMapRange');mr.inputs['From Min'].default_value=.44;mr.inputs['From Max'].default_value=.70;nt.links.new(m.outputs[0],mr.inputs['Value'])
    fx=nt.nodes.new('ShaderNodeMix');fx.data_type='RGBA';fx.inputs[7].default_value=(.62,.68,.76,1);nt.links.new(mr.outputs['Result'],fx.inputs[0]);nt.links.new(mx.outputs[2],fx.inputs[6]);nt.links.new(fx.outputs[2],b.inputs['Base Color']);return M
FM=fir();TW=[needles(s) for s in range(4)]
for t in TW: t.materials.append(bark);t.materials.append(FM)
R=random.Random(11);BULB=[]
def branch(o,d,L,seed,scale=1.):   # one bough: a stem with twigs either side, getting shorter to the tip
    r=random.Random(seed);d=Vector(d).normalized();o=Vector(o);up=Vector((r.uniform(-.25,.25),-1,.45));side=d.cross(up).normalized();nrm=side.cross(d).normalized()
    n=int(L/.20)
    for i in range(n+1):
        t=i/n;p=o+d*(t*L)+Vector((0,0,-.10*(t*L)**2*.35))
        for sgn in ((-1,1) if i<n else (0,)):
            a=sgn*math.radians(r.uniform(44,60));dd=(d*math.cos(a)+side*math.sin(a)+nrm*r.uniform(-.12,.16)).normalized();s=(.98-.62*t)*r.uniform(.85,1.1)*scale
            z=nrm-dd*nrm.dot(dd);z.normalize();y=z.cross(dd);m=Matrix((dd,y,z)).transposed().to_4x4();ob=link(bpy.data.objects.new('t',r.choice(TW)));ob.matrix_world=Matrix.Translation(p)@m@Matrix.Rotation(r.uniform(-.5,.5),4,'X')@Matrix.Scale(s,4)
            if r.random()<.13: BULB.append((p+dd*1.5*s*r.uniform(.5,.95)+nrm*.07,r.random()))
        ob=link(bpy.data.objects.new('t',r.choice(TW)));z=nrm;m=Matrix((d,z.cross(d),z)).transposed().to_4x4();ob.matrix_world=Matrix.Translation(p)@m@Matrix.Scale(.55*scale,4)
BR=[((-3.9,.9,6.3),(.62,-.12,-1),3.0,1,1.15),((-2.4,1.5,6.9),(.34,-.1,-1),2.5,2,1.1),((-5.0,.4,4.9),(.9,-.12,-.75),2.5,3,1.1),((4.0,1.0,6.5),(-.66,-.12,-1),2.9,4,1.15),((2.3,1.6,7.0),(-.25,-.1,-1),2.2,5,1.1),((5.1,.5,5.2),(-.95,-.12,-.7),2.5,6,1.1),((0,2.0,7.3),(.05,-.1,-1),1.7,7,1.1),((-4.8,2.0,6.0),(.6,0,-1),2.6,8,1.2),((4.9,2.1,6.1),(-.6,0,-1),2.6,9,1.2),
    ((-4.6,.2,-7.6),(.55,-.1,1),2.5,10,1.15),((-2.6,.9,-8.4),(.3,-.1,1),2.2,11,1.1),((4.7,.3,-7.5),(-.6,-.1,1),2.6,12,1.15),((2.6,1.0,-8.4),(-.22,-.1,1),2.2,13,1.1),((0,1.4,-8.7),(.08,-.1,1),1.9,14,1.1),((-5.2,-.4,-6.2),(1,-.1,.25),1.7,15,1.1),((5.3,-.4,-6.0),(-1,-.1,.22),1.7,16,1.1)]
BR+=[((-15.6,.9,4.5),(.45,-.1,-1),2.5,21,1.15),((-14.4,1.5,4.9),(.1,-.1,-1),2.6,22,1.1),((-13.2,.5,4.7),(.02,-.05,-1),2.3,23,1.1),((-12.0,1.1,4.7),(-.2,-.1,-1),2.6,24,1.15),((-10.9,.7,4.6),(.15,-.1,-1),2.2,25,1.1),((-9.7,.6,4.8),(.0,-.05,-1),2.3,26,1.1),((-8.6,.9,4.5),(-.1,-.1,-1),2.4,27,1.1),((-7.4,1.1,4.6),(-.3,-.1,-1),2.7,28,1.15),
    ((-15.0,.2,-4.6),(.4,-.1,1),2.0,31,1.1),((-13.3,.6,-4.9),(.1,-.1,1),2.0,32,1.1),((-11.8,.3,-4.7),(-.2,-.1,1),2.0,33,1.1),((-10.3,.5,-4.9),(.2,-.1,1),2.0,34,1.1),((-8.6,.2,-4.7),(-.2,-.1,1),2.1,35,1.1),
    ((-6.1,-1.6,4.6),(.12,.05,-1),3.6,41,1.2),((-4.9,-.6,-4.6),(.1,0,1),3.2,42,1.2),((-3.7,-2.3,4.4),(-.1,.1,-1),2.8,43,1.1)]
for b in BR: branch(*b)
# --- baubles: ball, cap, ring and thread
def ball_mat(n,c,metal,rough,coat=0):
    M=bpy.data.materials.new(n);M.use_nodes=True;b=M.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Metallic'].default_value=metal;b.inputs['Roughness'].default_value=rough;b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.03;return M
BM=dict(gold=ball_mat('bg',(.82,.61,.31),1,.055),satin=ball_mat('bs',(.80,.60,.32),1,.27),green=ball_mat('bn',lin('#869674'),.55,.24,.8),cream=ball_mat('bc',lin('#F2F0F0'),.15,.30,1))
def bauble(x,y,z,rad,m,up=2.2):
    def ad(o,mt):
        o.data.materials.append(mt)
        for p in o.data.polygons: p.use_smooth=True
        return o
    bpy.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=64,radius=rad,location=(x,y,z));ad(bpy.context.object,BM[m])
    bpy.ops.mesh.primitive_cylinder_add(vertices=40,radius=rad*.17,depth=rad*.20,location=(x,y,z+rad*1.05));o=ad(bpy.context.object,BM['gold']);bv=o.modifiers.new('b','BEVEL');bv.width=rad*.02;bv.segments=3
    for i in range(14):
        a=i/14*2*math.pi;bpy.ops.mesh.primitive_cylinder_add(vertices=8,radius=rad*.016,depth=rad*.19,location=(x+math.cos(a)*rad*.172,y+math.sin(a)*rad*.172,z+rad*1.05));ad(bpy.context.object,BM['gold'])
    bpy.ops.mesh.primitive_torus_add(major_radius=rad*.10,minor_radius=rad*.016,location=(x,y,z+rad*1.23),rotation=(math.pi/2,0,.5));ad(bpy.context.object,BM['gold'])
    bpy.ops.mesh.primitive_cylinder_add(vertices=8,radius=.007,depth=up,location=(x,y,z+rad*1.32+up/2));ad(bpy.context.object,BM['satin'])
for b in [(-13.4,0,.82,.92,'gold'),(-14.75,1.7,1.55,.55,'green'),(-11.95,1.5,1.45,.5,'cream'),(-10.0,.05,1.0,.72,'green'),(-8.95,-.30,.42,.48,'gold'),(-7.6,1.6,1.5,.5,'satin'),(-4.6,-.9,1.3,.55,'gold'),
          (-2.72,.6,2.95,.40,'gold',1.4),(2.62,.7,3.0,.37,'green',1.4),(-1.15,1.6,4.25,.33,'green',1.2),(1.25,1.5,4.2,.33,'satin',1.2),(-2.35,.2,-5.55,.44,'green',.01),(2.05,.1,-5.75,.42,'gold',.01)]: bauble(*b)

bm=bpy.data.materials.new('bulb');bm.use_nodes=True;nt=bm.node_tree;nt.nodes.clear();em=nt.nodes.new('ShaderNodeEmission');em.inputs[0].default_value=(1,.62,.27,1);om=nt.nodes.new('ShaderNodeOutputMaterial');nt.links.new(em.outputs[0],om.inputs[0]);BE=em.inputs[1]
bpy.ops.mesh.primitive_uv_sphere_add(segments=12,ring_count=8,radius=.032);bo=bpy.context.object;me=bo.data;me.materials.append(bm);bpy.data.objects.remove(bo)
for p,_ in BULB: o=link(bpy.data.objects.new('b',me));o.location=p
# --- room
E=np.load('env.npz');wd=bpy.data.worlds.new('w');S.world=wd;wd.use_nodes=True;nt=wd.node_tree;nt.nodes.clear();tc=nt.nodes.new('ShaderNodeTexCoord');mp=nt.nodes.new('ShaderNodeMapping');nt.links.new(tc.outputs['Generated'],mp.inputs['Vector']);add=nt.nodes.new('ShaderNodeAddShader');STR={}
for i,k in enumerate(('base','dots')):
    a=E[k][::-1];h,w,_=a.shape;im=bpy.data.images.new(k,w,h,float_buffer=True);im.colorspace_settings.name='Linear Rec.709';im.pixels.foreach_set(np.dstack([a,np.ones((h,w),'f4')]).astype('f4').ravel());im.update();im.pack()
    t=nt.nodes.new('ShaderNodeTexEnvironment');t.image=im;nt.links.new(mp.outputs[0],t.inputs[0]);bg=nt.nodes.new('ShaderNodeBackground');nt.links.new(t.outputs[0],bg.inputs[0]);nt.links.new(bg.outputs[0],add.inputs[i]);STR[k]=bg.inputs[1]
wo=nt.nodes.new('ShaderNodeOutputWorld');nt.links.new(add.outputs[0],wo.inputs[0])
def area(loc,to,sx,sy,e,c):
    l=bpy.data.lights.new('a','AREA');l.shape='RECTANGLE';l.size=sx;l.size_y=sy;l.energy=e;l.color=c;o=link(bpy.data.objects.new('a',l));o.location=loc;o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler();return l
KEY=area((-6,-7,8),(0,0,0),3,6,900,(1,.95,.87));RIM=area((6,6,6),(0,0,0),2,6,700,(.72,.84,1));WARM=area((0,5.5,0),(0,-2,0),7,9,0,(1,.62,.30))
KEY2=area((-18.5,-6.5,6.5),(-12,0,0),3,6,620,(1,.95,.87));RIM2=area((-5.5,6,5),(-11.5,0,0),2,6,420,(.72,.84,1));WARM2=area((-11.5,5.8,0),(-11.5,-2,0),11,8,620,(1,.62,.30))
cam=bpy.data.cameras.new('c');cam.sensor_fit='HORIZONTAL';cam.sensor_width=36;cam.lens=50;cam.dof.use_dof=True;cam.dof.aperture_blades=0;co=link(bpy.data.objects.new('c',cam));S.camera=co
exec(open('move4.py').read())
def pose(f):
    s=state(f)
    for e,k in((C,'c'),(B,'b')):
        x,y,z,rx,ry,rz=s[k];n=s['top'];g=1-.45*n;e.location=(e['px']*g+x,y,z+1.62*n);e.scale=(g,g,g);e.rotation_euler=(rx,ry,rz)
    co.location=s['cam'];d=Vector(s['look'])-Vector(s['cam']);co.rotation_euler=d.to_track_quat('-Z','Y').to_euler();co.rotation_euler.rotate_axis('Z',s['roll']);cam.dof.focus_distance=s['focus'];cam.dof.aperture_fstop=s['fstop'];cam.lens=s['lens']
    mp.inputs['Rotation'].default_value=(0,0,s['env']);STR['base'].default_value=s['base'];STR['dots'].default_value=s['dots'];BE.default_value=s['bulb'];WARM.energy=s['warm'];KEY.energy=900*s['key'];RIM.energy=700*s['key'];KEY2.energy=1000*s['o'];RIM2.energy=900*s['o'];WARM2.energy=640*s['o']
def project():
    rr=random.Random(3);N=330;TR=[]
    for i in range(N):
        h=1-math.sqrt(rr.random()*.985+.012);a=i*2.399+rr.uniform(-.25,.25);rad=(1-h)*4.3+.08;TR.append((rad*math.cos(a),9+rad*math.sin(a)*.9,-6.0+h*13.2+rr.uniform(-.1,.1),h,rr.random()))
    for i in range(60): TR.append((rr.uniform(-9,9),rr.uniform(12,17),rr.uniform(-9,10),-1,rr.random()))
    for i in range(170): TR.append((rr.uniform(-23,-3),rr.uniform(7,15),rr.uniform(-7,8),-2,rr.random()))
    o=[];n=int(os.environ.get('FRAMES','468'))
    for f in range(n):
        s=state(f);co.location=s['cam'];d=Vector(s['look'])-Vector(s['cam']);co.rotation_euler=d.to_track_quat('-Z','Y').to_euler();co.rotation_euler.rotate_axis('Z',s['roll']);M=(Matrix.Translation(co.location)@co.rotation_euler.to_matrix().to_4x4()).inverted();k=s['lens']/36*1080;row=[]
        def pj(p): q=M@Vector(p);return [round(540+k*q.x/-q.z,1),round(960-k*q.y/-q.z,1),round(-q.z,2)] if q.z<-.3 else [0,0,-1]
        o.append(dict(focus=s['focus'],fstop=s['bf'],lens=s['lens'],t=[pj(t[:3]) for t in TR],b=[pj(p) for p,_ in BULB]))
    for o_ in (C,B,co): o_.animation_data_clear()
    json.dump(dict(tr=[[t[3],t[4]] for t in TR],bl=[q for _,q in BULB],f=o),open(os.environ.get('LIGHTS','lights4.json'),'w'))
project()
def keys():
    for f in range(0,470):
        pose(f)
        for o_ in (C,B,co):
            if o_ is co: co.rotation_mode='QUATERNION'; e=co.rotation_euler.copy()
            o_.keyframe_insert('location',frame=f)
            if o_ is not co: o_.keyframe_insert('rotation_euler',frame=f);o_.keyframe_insert('scale',frame=f)
    co.rotation_mode='XYZ';last=None
    for f in range(0,470):
        s=state(f);d=Vector(s['look'])-Vector(s['cam']);e=d.to_track_quat('-Z','Y').to_euler();e.rotate_axis('Z',s['roll'])
        if last: e.make_compatible(last)
        last=e.copy();co.rotation_euler=e;co.keyframe_insert('rotation_euler',frame=f)
keys();S.render.motion_blur_shutter=.45
if __name__=='__main__':
    for f in (range(*[int(v) for v in fr.split(':')]) if ':' in fr else [int(v) for v in fr.split(',')]):
        p=f'{out}/{f:04d}.png'
        if os.path.exists(p): continue
        t=time.time();S.cycles.seed=f
        if os.environ.get('CLEAN'):
            for o_ in S.objects:
                if o_.name in('C','B'): o_.hide_render=True
        S.render.use_motion_blur=f<S0+96;S.frame_set(f);pose(f);S.frame_set(f);S.render.filepath=p;bpy.ops.render.render(write_still=True);print('F',f,round(time.time()-t,2),flush=True)
