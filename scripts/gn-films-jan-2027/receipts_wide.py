import warnings;warnings.filterwarnings('ignore')
import bpy,math,sys,random
from mathutils import Vector
a=sys.argv; frames=a[1]; out=a[2]; pct=int(a[3]); spp=int(a[4])
W=1.0; HEAD=.56; ROW=.056; GAP=.26
S=bpy.context.scene
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene
S.render.engine='CYCLES'; S.cycles.samples=spp; S.cycles.use_denoising=True; S.cycles.max_bounces=int(a[5]) if len(a)>5 else 5; S.cycles.adaptive_threshold=float(a[6]) if len(a)>6 else .01; S.cycles.adaptive_min_samples=int(a[7]) if len(a)>7 else 0
S.render.resolution_x=1920;S.render.resolution_y=1080;S.render.resolution_percentage=pct
S.render.film_transparent=True; S.view_settings.view_transform='Standard'; S.render.threads_mode='AUTO'
def mat(n,c,r=.5,m=0,e=None):
    M=bpy.data.materials.new(n);M.use_nodes=True;b=M.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m
    if e: b.inputs['Emission Color'].default_value=(*e[0],1);b.inputs['Emission Strength'].default_value=e[1]
    return M
def lin(h): return tuple(((int(h[i:i+2],16)/255+.055)/1.055)**2.4 for i in (1,3,5))

NX,NY=36,300
class Paper:
    def __init__(p,name,x0,rows,seed):
        p.x0,p.rows,p.seed=x0,rows,seed; p.full=HEAD+rows*ROW
        f=[(j*(NX+1)+i,(j+1)*(NX+1)+i,(j+1)*(NX+1)+i+1,j*(NX+1)+i+1) for j in range(NY) for i in range(NX)]
        me=p.me=bpy.data.meshes.new(name); me.from_pydata([(i/NX,-j/NY,0) for j in range(NY+1) for i in range(NX+1)],[],f); me.polygons.foreach_set('use_smooth',[True]*len(f)); p.ul=me.uv_layers.new(name='UVMap'); p.f=[k for q in f for k in q]
        o=bpy.data.objects.new(name,me); S.collection.objects.link(o)
        M=mat(name,(1,1,1),.62);me.materials.append(M);nt=M.node_tree;b=nt.nodes['Principled BSDF']
        t=nt.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(f'/dev/shm/gn3d/tex/{name}.png');t.interpolation='Cubic';t.extension='EXTEND';nt.links.new(t.outputs['Color'],b.inputs['Base Color'])
        uvn=nt.nodes.new('ShaderNodeUVMap');sp=nt.nodes.new('ShaderNodeSeparateXYZ');nt.links.new(uvn.outputs['UV'],sp.inputs['Vector'])
        n=nt.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=150;n.inputs['Detail'].default_value=3;nt.links.new(uvn.outputs['UV'],n.inputs['Vector'])
        bp=nt.nodes.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.05;bp.inputs['Distance'].default_value=.004;nt.links.new(n.outputs['Fac'],bp.inputs['Height']);nt.links.new(bp.outputs['Normal'],b.inputs['Normal'])
        def m(op,x,y=None):
            q=nt.nodes.new('ShaderNodeMath');q.operation=op
            for i,z in enumerate((x,y)):
                if z is None: continue
                if isinstance(z,(int,float)): q.inputs[i].default_value=z
                else: nt.links.new(z,q.inputs[i])
            return q
        saw=m('MULTIPLY',m('PINGPONG',m('MULTIPLY',sp.outputs['X'],34).outputs[0],.5).outputs[0],.034/p.full).outputs[0]
        al=m('LESS_THAN',m('ADD',sp.outputs['Y'],saw).outputs[0],1.0).outputs[0]
        p.cut=m('GREATER_THAN',m('SUBTRACT',sp.outputs['Y'],saw).outputs[0],-1.0)
        nt.links.new(m('MULTIPLY',al,p.cut.outputs[0]).outputs[0],b.inputs['Alpha'])
    def set(p,shown,torn):   # rows out so far; 0 = in the printer, 1 = torn off and settled
        L=HEAD+shown*ROW; v=[]; uv=[]; sd=p.seed; sq=math.sqrt
        for j in range(NY+1):
            s=j/NY*L; top=min(1,s/.5); e=L-s
            base=.006+.012*math.sin(s*2.1+sd)**2+.13*(1-top)**2.6; slot=.115*(1-min(1,e/.38))**2; curl=.075*max(0,1-e/.30)**2; sag=.012*math.sin(s*1.3+sd*2)*.6
            for i in range(NX+1):
                u=i/NX; v+=(p.x0+u*W+sag,HEAD-s,base+.010*(abs(u-.5)*2)**3+slot*(1-torn)+curl*(.7+.6*u)*torn); uv.append((u,1-s/p.full))
        p.me.vertices.foreach_set('co',v); p.ul.data.foreach_set('uv',[c for k in p.f for c in uv[k]]); p.me.update()
        p.cut.inputs[1].default_value=(1-L/p.full) if torn>0 else -1.0
def box(loc,dim,M,bev=.04,seg=6):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.dimensions=dim;bpy.ops.object.transform_apply(location=False,scale=True)
    b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=seg;o.data.materials.append(M);bpy.ops.object.shade_smooth();return o
body=mat('body',lin('#22394b'),.42);dark=mat('dark',lin('#0b1822'),.35);steel=mat('steel',(.62,.66,.7),.28,1);led=mat('led',lin('#AFBD37'),.4,0,(lin('#c4d83a'),5));ledw=mat('ledw',(.8,.8,.8),.4,0,((.8,.88,1),1.2))
def printer(x0,yend=0,on=True):
    before=set(S.collection.objects)
    cx=x0+W/2; w=W+.2; d=.62; h=.27; y=yend-.05
    box((cx,y-d/2,h/2-.02),(w,d,h),body,.075,8)
    box((cx,y-.045,.135),(W+.06,.10,.10),dark,.012,3)           # the slot
    box((cx,y-d*.54,h-.005),(w-.12,d*.58,.035),mat('lid',lin('#2b4558'),.36),.03,5)
    # cutter
    n=40;v=[];f=[]
    for i in range(n+1):
        X=x0-.02+(W+.04)*i/n; v+=[(X,y-.03,h-.035),(X,y+.028-(.022 if i%2 else 0),h-.05)]
    for i in range(n): f.append((2*i,2*i+1,2*i+3,2*i+2))
    me=bpy.data.meshes.new('cut');me.from_pydata(v,[],f);o=bpy.data.objects.new('cut',me);S.collection.objects.link(o);me.materials.append(steel);so=o.modifiers.new('s','SOLIDIFY');so.thickness=.008
    box((cx+w/2-.17,y-.125,h-.012),(.085,.026,.03),led if on else ledw,.01,4)
    box((cx-w/2+.2,y-.125,h-.014),(.13,.05,.03),dark,.02,4)
    e=bpy.data.objects.new('p',None); S.collection.objects.link(e)
    for o in set(S.collection.objects)-before-{e}: o.parent=e
    return e

xL=-(W+GAP/2); xR=GAP/2
PL=Paper('ota',xL,26,1.3); PR=Paper('own',xR,43,2.4); QL=printer(xL); QR=printer(xR)
# printers were made by primitives in the default collection of the view layer: gather anything loose
bpy.ops.mesh.primitive_plane_add(size=60);g=bpy.context.object;g.is_shadow_catcher=True;g.data.materials.append(mat('desk',lin('#152C3D'),.7))
RIG=bpy.data.objects.new('rig',None);S.collection.objects.link(RIG)
def area(loc,to,size,e,c=(1,1,1)):
    l=bpy.data.lights.new('a','AREA');l.size=size;l.energy=e;l.color=c;o=bpy.data.objects.new('a',l);o.location=loc;o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler();S.collection.objects.link(o);o.parent=RIG
area((-4.6,2.6,4.6),(.2,0,0),1.6,400,(1,.985,.95)); area((3.5,-1.5,4),(0,0,0),4,60,(.85,.93,1))
wd=bpy.data.worlds.new('w');S.world=wd;wd.use_nodes=True;wd.node_tree.nodes['Background'].inputs[0].default_value=(.55,.68,.85,1);wd.node_tree.nodes['Background'].inputs[1].default_value=.42
c=bpy.data.cameras.new('c');c.lens=50;c.sensor_fit='VERTICAL';c.sensor_height=36;co=bpy.data.objects.new('c',c);S.collection.objects.link(co);S.camera=co
def ss(t): t=max(0,min(1,t)); return t*t*t*(t*(6*t-15)+10)
def key(f,ks):   # monotone cubic through (frame, value) keys: moves ease into each other, no stops and starts
    if f<=ks[0][0]: return ks[0][1]
    if f>=ks[-1][0]: return ks[-1][1]
    n=len(ks); d=[(ks[i+1][1]-ks[i][1])/(ks[i+1][0]-ks[i][0]) for i in range(n-1)]
    t=[0]+[0 if d[i-1]*d[i]<=0 else 2*d[i-1]*d[i]/(d[i-1]+d[i]) for i in range(1,n-1)]+[0]
    for i in range(n-1):
        a,b=ks[i],ks[i+1]
        if f<=b[0]:
            h=b[0]-a[0];u=(f-a[0])/h
            return (2*u**3-3*u*u+1)*a[1]+(u**3-2*u*u+u)*h*t[i]+(-2*u**3+3*u*u)*b[1]+(u**3-u*u)*h*t[i+1]
F26,F43,TL,TR=168,300,176,308
def feed(f):   # rows out: steady, with a slight push on each line
    r=1.6+(26-1.6)*f/F26 if f<=F26 else 26+17*(f-F26)/(F43-F26); r=max(1.6,min(43,r)); n=math.floor(r); u=r-n; return n+.6*u+.4*ss(u*1.5)
def pose(f):
    rl,rr=min(26,feed(f)),feed(f); tl=ss((f-TL)/9)*(1+.18*math.sin(min(1,max(0,(f-TL)/26))*math.pi*2)*(1-min(1,max(0,(f-TL)/26)))) if f>TL else 0; tr=ss((f-TR)/9)*(1+.18*math.sin(min(1,max(0,(f-TR)/26))*math.pi*2)*(1-min(1,max(0,(f-TR)/26)))) if f>TR else 0
    PL.set(rl,max(0,tl)); PR.set(rr,max(0,tr))
    aL=ss((f-TL-6)/44); aR=ss((f-TR-6)/44)
    QL.location=(-3.2*aL-(20 if f>240 else 0),-rl*ROW-.35*ss((f-TL)/20),0); QR.location=(3.2*aR,-rr*ROW-.35*ss((f-TR)/20),0)
    # the camera: where it looks, how far, how steep
    x=key(f,[(0,0),(190,0),(300,.60),(352,.64),(440,0)]); off=key(f,[(0,.76),(168,.86),(208,.72),(300,.12),(352,.10),(440,1.12)])   # off: how far right of centre they sit, done with lens shift so the paper stays upright
    y=key(f,[(0,-.10),(60,-.24),(168,-.90),(208,-1.16),(300,-2.29),(352,-2.40),(440,-.93)])
    d=key(f,[(0,3.55),(168,3.95),(208,3.55),(300,2.02),(352,1.84),(440,4.72)]); a=math.radians(key(f,[(0,22),(168,25),(300,28),(352,25),(440,3)]))
    T=Vector((x,y,0)); co.location=T+Vector((0,-math.sin(a)*d,math.cos(a)*d)); co.rotation_euler=(a,0,0); c.shift_x=-off/(d*.72); RIG.location=(x*.6,y+.35,0)
import os,time
S.render.use_persistent_data=True;S.cycles.denoising_input_passes='RGB_ALBEDO_NORMAL';S.render.image_settings.compression=20;S.render.image_settings.color_mode='RGBA'
a0=[int(v) for v in frames.split(':')]
for f in (range(*a0) if len(a0)>1 else a0):
    p=f'{out}/{f:04d}.png'
    if os.path.exists(p): continue
    t=time.time(); pose(f); S.frame_set(f); S.render.filepath=p; bpy.ops.render.render(write_still=True); print('F',f,round(time.time()-t,2),flush=True)
