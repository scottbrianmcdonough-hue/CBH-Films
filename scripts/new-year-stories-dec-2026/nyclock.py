# nyclock.py frames(a:b[:s] or list) outdir pct spp : the gold clock on a clear ground, posed by day.py
import sys;sys.path.insert(0,'/home/user/stories3d');from lib import *;import day,time
fr,out,pct,spp=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4])
S=setup(pct,spp,env=.9,dots=.8,rot=.5,clear=True);S.render.image_settings.color_mode='RGBA';G=gold(.14)
F=(math.pi/2,0,0);root=link(bpy.data.objects.new('root',None))
def on(o):o.parent=root;return o
on(lathe('ring',smooth([(2.02,-.05),(2.03,.10),(2.08,.13),(2.12,.12),(2.14,.17),(2.2,.27),(2.30,.33),(2.40,.30),(2.46,.21),(2.47,.12),(2.52,.10),(2.56,.05),(2.56,-.2),(2.5,-.3)],8),G,220,F))
for i in range(60):
    a=math.pi/2-i*math.pi/30;big=i%5==0;r=1.90;o=on(box('m',(.04 if big else .015,.03,.11 if big else .07),(math.cos(a)*r,-.03,math.sin(a)*r),G,.004,2));o.rotation_euler=(0,-(a-math.pi/2),0)
for i in range(12):
    a=math.pi/2-i*math.pi/6;r=1.46;on(text(str(i or 12),'CG6L',.66,(math.cos(a)*r,-.05,math.sin(a)*r),G,.035,.010))
def hand(L,w,tail,y,ext=.018):
    n=48;q=[(w*(.30+.70*math.sin(math.pi*(k/n)**1.35)**1.5)*(1 if k<n*.8 else ((n-k)/(n*.2))**.8)+.004,-tail+(L+tail)*k/n) for k in range(n+1)];ring=q+[(-x,yy) for x,yy in reversed(q)]
    e=on(link(bpy.data.objects.new('e',None)));o=poly('hand',[ring],G,ext,.004,(0,y,0));o.parent=e;return e
H=hand(1.02,.105,.25,-.13);M=hand(1.70,.055,.32,-.19);Z=hand(1.80,.014,.55,-.24,.006)
on(lathe('cap',smooth([(0,.34),(.05,.34),(.085,.31),(.10,.26),(.10,.06)],6),G,60,F))
area((-4,-7,6),(0,0,0),3,420);area((6,-4,-1),(0,0,0),1.4,150,(1,.8,.55),5);area((0,-9,-6),(0,0,-.5),4,70,(.8,.9,1))
cam=camera((0,-14,0),(0,0,0),50,14,99);cam.data.dof.use_dof=False;cam.data.lens=36*14/(5.64*1920/1080);cam.data.shift_y=-160/1920
if os.environ.get('RING'):   # the ring and minute marks alone, for the logo at the end
    for o in list(S.collection.objects):
        if o.type in('FONT',) or o.name.startswith(('hand','cap')):o.hide_render=True
P_=os.environ.get('PART')   # 'face' = ring, marks and numbers; 'hands' = hands and cap only
if P_:
    for o in list(S.collection.objects):
        h=o.name.startswith(('hand','cap'))
        if o.type in('MESH','CURVE','FONT') and h!=(P_=='hands'):o.hide_render=True
if P_=='hands':S.cycles.use_denoising=False
S.render.use_motion_blur=True;S.render.motion_blur_shutter=.55
a=[int(v) for v in fr.split(':')] if ':' in fr else None;L=list(range(*a)) if a else [int(v) for v in fr.split(',')]
for f in range(min(L)-1,max(L)+2):
    p=day.pose(f)
    for o,k in((H,'hour'),(M,'min'),(Z,'sec')):o.rotation_euler=(0,math.radians(p[k]),0);o.keyframe_insert('rotation_euler',frame=f)
    y,x=math.radians(p['yaw']),math.radians(p['pitch']);D=14/p['zoom'];cam.location=(D*math.sin(y)*math.cos(x),-D*math.cos(y)*math.cos(x),D*math.sin(x));q=(-cam.location).to_track_quat('-Z','Y')
    cam.rotation_mode='QUATERNION';cam.rotation_quaternion=q;cam.keyframe_insert('location',frame=f);cam.keyframe_insert('rotation_quaternion',frame=f)
for o in(H,M,Z,cam):
    for l in o.animation_data.action.layers:
        for s in l.strips:
            for cb_ in s.channelbags:
                for c in cb_.fcurves:
                    for k in c.keyframe_points:k.interpolation='LINEAR'
from bpy_extras.object_utils import world_to_camera_view as wc
os.makedirs(out,exist_ok=True)
for f in L:
    fn=f'{out}/{f:04d}.png'
    if os.path.exists(fn):continue
    t=time.time();S.frame_set(f);bpy.context.view_layer.update();r=2.05;P=[wc(S,cam,Vector(v)) for v in((-r,.02,r),(r,.02,r),(r,.02,-r),(-r,.02,-r))]
    json.dump([[p.x*1080,(1-p.y)*1920] for p in P],open(f'{out}/{f:04d}.json','w'));shoot(fn);print('F',f,round(time.time()-t,1),flush=True)
