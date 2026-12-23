import warnings;warnings.filterwarnings('ignore')
import bpy,math,json,random,os,numpy as np
from mathutils import Vector,Matrix,Euler
HERE='/home/user/stories3d/'
lin=lambda h:tuple(((int(h[i:i+2],16)/255+.055)/1.055)**2.4 for i in (1,3,5))
def setup(pct,spp,bg=(.002,.0022,.002),env=1.,dots=1.,rot=0.,clear=False):
    bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;c=S.cycles;S.render.engine='CYCLES'
    c.samples=spp;c.use_denoising=True;c.denoising_input_passes='RGB_ALBEDO_NORMAL';c.max_bounces=6;c.glossy_bounces=4;c.diffuse_bounces=2;c.adaptive_threshold=float(os.environ.get('TH','.03'));c.sample_clamp_indirect=4;c.caustics_reflective=False;c.caustics_refractive=False
    S.render.use_persistent_data=True;S.render.resolution_x=1080;S.render.resolution_y=1920;S.render.resolution_percentage=pct;S.view_settings.view_transform='Standard';S.render.film_transparent=clear
    S.render.image_settings.file_format='PNG';S.render.threads_mode='FIXED';S.render.threads=int(os.environ.get('NT','4'))
    z=np.load(HERE+'env.npz');a=z['base']*env+z['dots']*dots;h,w=a.shape[:2];im=bpy.data.images.new('env',w,h,float_buffer=True);im.colorspace_settings.name='Linear Rec.709'
    px=np.ones((h,w,4),'f4');px[...,:3]=a[::-1];im.pixels.foreach_set(px.ravel());im.pack()
    W=bpy.data.worlds.new('w');S.world=W;W.use_nodes=True;n=W.node_tree;n.nodes.clear();N=n.nodes.new
    t=N('ShaderNodeTexEnvironment');t.image=im;tc=N('ShaderNodeTexCoord');mp=N('ShaderNodeMapping');mp.inputs['Rotation'].default_value=(0,0,rot);n.links.new(tc.outputs['Generated'],mp.inputs[0]);n.links.new(mp.outputs[0],t.inputs[0])
    b1=N('ShaderNodeBackground');n.links.new(t.outputs[0],b1.inputs[0]);b2=N('ShaderNodeBackground');b2.inputs[0].default_value=(*bg,1);lp=N('ShaderNodeLightPath');m=N('ShaderNodeMixShader');o=N('ShaderNodeOutputWorld')
    n.links.new(lp.outputs['Is Camera Ray'],m.inputs[0]);n.links.new(b1.outputs[0],m.inputs[1]);n.links.new(b2.outputs[0],m.inputs[2]);n.links.new(m.outputs[0],o.inputs[0]);return S
def link(o): bpy.context.scene.collection.objects.link(o);return o
def mat(n,c,metal=0,rough=.5,coat=0,vary=0,bump=0,bscale=60,spec=.5,sheen=0,emit=0):
    M=bpy.data.materials.new(n);M.use_nodes=True;t=M.node_tree;b=t.nodes['Principled BSDF'];I=b.inputs;I['Base Color'].default_value=(*c,1);I['Metallic'].default_value=metal;I['Roughness'].default_value=rough;I['Coat Weight'].default_value=coat;I['Coat Roughness'].default_value=.05;I['Specular IOR Level'].default_value=spec;I['Sheen Weight'].default_value=sheen
    if emit: I['Emission Color'].default_value=(*c,1);I['Emission Strength'].default_value=emit
    if vary:
        n1=t.nodes.new('ShaderNodeTexNoise');n1.inputs['Scale'].default_value=2.4;tc=t.nodes.new('ShaderNodeTexCoord');t.links.new(tc.outputs['Object'],n1.inputs['Vector']);r=t.nodes.new('ShaderNodeMapRange');r.inputs['To Min'].default_value=max(.02,rough-vary);r.inputs['To Max'].default_value=rough+vary;t.links.new(n1.outputs['Fac'],r.inputs['Value']);t.links.new(r.outputs['Result'],I['Roughness'])
    if bump:
        n2=t.nodes.new('ShaderNodeTexNoise');n2.inputs['Scale'].default_value=bscale;n2.inputs['Detail'].default_value=4;tc=t.nodes.new('ShaderNodeTexCoord');t.links.new(tc.outputs['Object'],n2.inputs['Vector']);bp=t.nodes.new('ShaderNodeBump');bp.inputs['Strength'].default_value=bump;bp.inputs['Distance'].default_value=.02;t.links.new(n2.outputs['Fac'],bp.inputs['Height']);t.links.new(bp.outputs['Normal'],I['Normal'])
    return M
def gold(r=.16): return mat('gold',(.80,.615,.335),1,r,vary=.05)
def lathe(name,prof,m,seg=160,rot=None,loc=(0,0,0)):   # prof: (radius, height) pairs, round corners put in by the profile itself
    v=[];f=[];n=len(prof)
    for i in range(seg):
        a=2*math.pi*i/seg
        for r,h in prof: v.append((r*math.cos(a),r*math.sin(a),h))
    for i in range(seg):
        j=(i+1)%seg
        for k in range(n-1): f.append((i*n+k,j*n+k,j*n+k+1,i*n+k+1))
    me=bpy.data.meshes.new(name);me.from_pydata(v,[],f);me.materials.append(m);me.polygons.foreach_set('use_smooth',[True]*len(f));o=link(bpy.data.objects.new(name,me));o.location=loc
    if rot:o.rotation_euler=rot
    return o
def smooth(pts,n=10):   # rounds a coarse profile with a Catmull curve
    P=[Vector((*p,0)) for p in pts];P=[P[0]]+P+[P[-1]];out=[]
    for i in range(1,len(P)-2):
        for k in range(n):
            t=k/n;a,b,c,d=P[i-1:i+3];q=.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3);out.append((max(0,q.x),q.y))
    out.append((P[-1].x,P[-1].y));return out
def box(name,size,loc,m,bev=.02,seg=3,rot=None):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.name=name;o.scale=size;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bev: b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=seg
    o.data.materials.append(m)
    if rot:o.rotation_euler=rot
    for p in o.data.polygons:p.use_smooth=False
    return o
FN={}
def text(s,font,size,loc,m,ext=.0,bev=.0,align='CENTER',rot=(math.pi/2,0,0),ls=1.,sp=1.):
    if font not in FN: FN[font]=bpy.data.fonts.load(HERE+font+'.ttf')
    c=bpy.data.curves.new(s[:8],'FONT');c.body=s;c.font=FN[font];c.size=size;c.align_x=align;c.align_y='CENTER';c.extrude=ext;c.bevel_depth=bev;c.bevel_resolution=3;c.space_line=ls;c.space_character=sp;c.materials.append(m);o=link(bpy.data.objects.new(s[:8],c));o.location=loc;o.rotation_euler=rot;return o
def poly(name,rings,m,ext,bev,loc=(0,0,0),rot=(math.pi/2,0,0)):
    c=bpy.data.curves.new(name,'CURVE');c.dimensions='2D';c.fill_mode='BOTH';c.extrude=ext;c.bevel_depth=bev;c.bevel_resolution=4;c.offset=-bev
    for z in rings:
        s=c.splines.new('POLY');s.points.add(len(z)-1);s.use_cyclic_u=True
        for p,(x,y) in zip(s.points,z):p.co=(x,y,0,1)
    c.materials.append(m);o=link(bpy.data.objects.new(name,c));o.location=loc;o.rotation_euler=rot;return o
MARK=json.load(open(HERE+'mark.json'))
def cb(m,h,loc,ext=.01,bev=.004,rot=(math.pi/2,0,0)):   # the official CB shape, h tall
    k=h/452;return [poly('cb%d'%i,[[((x-267.4)*k,(225.8-y)*k) for x,y in z] for z in subs],m,ext,bev,loc,rot) for i,subs in enumerate(MARK)]
def area(loc,to,size,power,col=(1,.86,.68),sy=None):
    l=bpy.data.lights.new('a','AREA');l.energy=power;l.color=col;l.size=size
    if sy:l.shape='RECTANGLE';l.size_y=sy
    o=link(bpy.data.objects.new('a',l));o.location=loc;o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler();o.visible_camera=False;return o
def camera(loc,to,lens,focus,fstop,roll=0):
    c=bpy.data.cameras.new('c');c.lens=lens;c.sensor_fit='VERTICAL';c.sensor_height=36;c.dof.use_dof=True;c.dof.focus_distance=focus;c.dof.aperture_fstop=fstop;o=link(bpy.data.objects.new('c',c));o.location=loc;q=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y');o.rotation_euler=(q.to_matrix()@Matrix.Rotation(roll,3,'Z')).to_euler();bpy.context.scene.camera=o;return o
def bokeh(n,xr,yr,zr,seed,r=.035,s=(6,26)):
    R=random.Random(seed);ms=[mat('l%d'%i,c,emit=e) for i,(c,e) in enumerate(((lin('#F0C883'),s[1]),(lin('#E0A85A'),s[1]*.6),(lin('#F6DDB0'),s[0])))]
    bpy.ops.mesh.primitive_uv_sphere_add(segments=12,ring_count=8,radius=r);b=bpy.context.object;b.location=(0,-500,0);me=[b.data.copy() for _ in ms]
    for q,m in zip(me,ms):q.materials.clear();q.materials.append(m)
    for i in range(n):
        o=link(bpy.data.objects.new('bk',R.choice(me)));o.location=(R.uniform(*xr),R.uniform(*yr),R.uniform(*zr));o.scale=[R.uniform(.6,1.2)]*3
def shoot(path): bpy.context.scene.render.filepath=path;bpy.ops.render.render(write_still=True)
