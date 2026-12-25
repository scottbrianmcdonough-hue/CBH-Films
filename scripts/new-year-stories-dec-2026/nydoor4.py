import sys;sys.path.insert(0,'/home/user/stories3d');from lib import *;import time
fr,out=sys.argv[1:3];S=setup(int(sys.argv[3]),int(sys.argv[4]),env=.55,dots=.35,rot=.9,clear=True);S.render.image_settings.color_mode='RGBA';S.cycles.denoising_quality='FAST';S.cycles.denoising_prefilter='FAST';G=gold(.13)
P=mat('paint',(.0065,.0062,.0060),0,.30,coat=.35,bump=.04,bscale=22)
box('door',(9,.3,14),(-1.6,.3,0),P,.0)
def panel(cx,cz,w,h):   # a raised, moulded panel
    for k,(d,y,b) in enumerate(((0,.115,.03),(.10,.135,.045))):
        for s in(-1,1): box('v',(.12,.12,h-2*d),(cx+s*(w/2-d),y,cz),P,b,4);box('h',(w-2*d,.12,.12),(cx,y,cz+s*(h/2-d)),P,b,4)
    box('f',(w-.75,.12,h-.75),(cx,.13,cz),P,.055,5)
panel(-2.75,3.9,2.9,5.0);panel(-2.75,-3.3,2.9,7.2)
box('jamb',(2.6,.7,14),(4.25,.1,0),P,.05,4);box('gap',(.05,.4,14),(2.93,.2,0),mat('k',(.003,.003,.003),0,.9),0)
X,Z=.95,2.15;F=(math.pi/2,0,0)
lathe('rose',smooth([(0,-.12),(.62,-.12),(.66,-.05),(.60,.02),(.50,.04),(.44,.09),(.30,.12),(.17,.14),(.155,.34)],8),G,120,F,(X,.03,Z))
lathe('knob',smooth([(.15,.42),(.16,.70),(.24,.76),(.42,.84),(.52,1.0),(.52,1.14),(.42,1.30),(.24,1.38),(.10,1.40),(0,1.40)],8),G,140,F,(X,.03,Z))
# the hanger: a pale card with a round hole for the knob
sw=0;card=mat('card',(.80,.77,.70),0,.62,bump=.03,bscale=90);ink=mat('ink',(.010,.010,.010),0,.5);au=mat('au',lin('#A9853F'),.6,.34)
W2,T,Bt,rc=.98,.62,-4.1,.16;c=[]
for cx,cz,a0 in((W2-.62,T-.62+.1,0),(-(W2-.62),T-.62+.1,90),):
    for k in range(17):a=math.radians(a0+k*90/16);c.append((cx+.62*math.cos(a),cz+.62*math.sin(a)))
for cx,cz,a0 in((-(W2-rc),Bt+rc,180),(W2-rc,Bt+rc,270)):
    for k in range(9):a=math.radians(a0+k*90/8);c.append((cx+rc*math.cos(a),cz+rc*math.sin(a)))
hole=[(.30*math.cos(2*math.pi*k/64),-.12+.30*math.sin(2*math.pi*k/64)) for k in range(64)]
root=link(bpy.data.objects.new('root',None));root.location=(X,-.22,Z+.02);root.rotation_euler=(math.radians(-2.5),sw,0)
def on(o):o.parent=root;return o
on(poly('card',[c,hole],card,.012,.006))
b=[(x*.90,(z+1.75)*.955-1.75) for x,z in c]
for k in range(len(b)):   # fine gold keyline
    p,q=Vector((*b[k],0)),Vector((*b[(k+1)%len(b)],0));d=q-p
    if d.length>.001: o=on(box('kl',(d.length+.004,.004,.012),((p.x+q.x)/2,-.021,(p.y+q.y)/2),au,0));o.rotation_euler=(0,-math.atan2(d.y,d.x),0)
def tx(s,f,z,y,m): return on(text(s,f,z,(0,-.022,y),m,.002,0))
tx('Do not','CG6',.50,-.95,ink);tx('disturb','CG6',.50,-1.38,ink)
for i,s in enumerate(['until someone','works out what','day it is']):tx(s,'CGi',.265,-2.12-i*.30,ink)
for o in cb(au,.40,(0,-.021,-3.45),.002,.0):on(o)
area((-5,-5,4.5),(.6,0,.5),1.3,560,(1,.88,.72));area((4,-6,-3),(.8,0,-1),3,95,(1,.86,.68))
camera((.35,-11.2,.35),(.62,0,.05),50,11.0,.35)

E=lambda t:(lambda t:t*t*t*(t*(6*t-15)+10))(min(1,max(0,t)))
hinge=link(bpy.data.objects.new('hinge',None));hinge.location=(-6.1,.3,0);bpy.context.view_layer.update()
for o in list(S.collection.objects):
    if o.type in('MESH','CURVE','FONT') and o.parent is None and not o.name.startswith(('jamb','gap')) or o is root:
        w=o.matrix_world.copy();o.parent=hinge;o.matrix_parent_inverse=hinge.matrix_world.inverted();o.matrix_world=w
OPEN=75   # the frame the door starts to open
def swing(f):   # degrees: knocked, then settling; it trails behind when the door moves
    a=1.4+11*math.exp(-f/26.)*math.cos(f*2*math.pi/27.)
    if f>OPEN:a+=5.5*E((f-OPEN)/9.)*math.exp(-(f-OPEN)/30.)*math.cos((f-OPEN-6)*2*math.pi/27.)
    return a
# the sign never stops dead: it goes on settling until the door opens (frames 49 to 103), and again after it shuts (500 on)
w75=swing(75)
def still(f):
    if f<200:
        a=1.4+11*math.exp(-f/26.)*math.cos(f*2*math.pi/27.)+(.55*math.sin((f-48)*2*math.pi/54.)*E((f-48)/20.));k=E((f-84)/20.);return a*(1-k)+w75*k
    t=f-500;return w75+2.6*E(t/7.)*math.exp(-t/34.)*math.sin(t*2*math.pi/27.)+.35*E((t-20)/30.)*math.sin(t*2*math.pi/54.)
for f in list(range(46,106))+list(range(498,570)):
    root.rotation_euler=(math.radians(-2.5),math.radians(still(f)),0);root.keyframe_insert('rotation_euler',frame=f)
print([round(still(f),2) for f in range(48,105,4)],round(w75,2),[round(still(f),2) for f in range(500,566,5)],flush=True)
S.render.use_motion_blur=True;S.render.motion_blur_shutter=.5;os.makedirs(out,exist_ok=True)
L=list(range(*[int(v) for v in fr.split(':')])) if ':' in fr else [int(v) for v in fr.split(',')]
for f in L:
    fn=f'{out}/{f:04d}.png'
    if os.path.exists(fn):continue
    t=time.time();S.frame_set(f);shoot(fn);print('F',f,round(time.time()-t,1),flush=True)
