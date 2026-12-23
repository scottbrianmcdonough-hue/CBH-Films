# nycurtain.py frames outdir pct spp : black velvet curtains with a gold edge, drawn back; the window itself is left clear for real footage
import sys;sys.path.insert(0,'/home/user/stories3d');from lib import *;import time
fr,out,pct,spp=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]);S=setup(pct,spp,env=.05,dots=.0,clear=True);S.render.image_settings.color_mode='RGBA';S.cycles.denoising_quality='FAST';S.cycles.denoising_prefilter='FAST'
wp=mat('white',(.55,.54,.50),0,.4,coat=.2);wall=mat('wall',(.012,.011,.010),0,.8);z0,z1,hw=-2.3,5.2,2.25
box('l',(6,.5,18),(-hw-3,.6,0),wall,0);box('r',(6,.5,18),(hw+3,.6,0),wall,0);box('b',(2*hw+.2,.5,7),(0,.6,z0-3.5),wall,0);box('t',(2*hw+.2,.5,5),(0,.6,z1+2.5),wall,0)
for s in(-1,1): box('js',(.22,.42,z1-z0+.3),(s*hw,.40,(z0+z1)/2),wp,.03)
box('sill',(2*hw+.1,.42,.16),(0,.32,z0-.02),wp,.04);box('meet',(2*hw,.16,.17),(0,.62,1.55),wp,.02);box('mu',(.075,.12,z1-z0),(0,.66,(z0+z1)/2),wp,.015)
for z in(-.40,3.40): box('mh',(2*hw,.12,.07),(0,.66,z),wp,.015)
V=mat('velvet',(.020,.018,.0165),0,.70,sheen=.9);T=mat('trim',(.80,.615,.335),1,.30);E=lambda t:(lambda t:t*t*t*(t*(6*t-15)+10))(min(1,max(0,t)));made=[]
def curtain(sd,seed,f):
    R=random.Random(seed);ph=[R.uniform(0,6.28) for _ in range(5)];nu,nv=420,60;outer=hw+1.15;K=9;v=[];fc=[];edge=[]
    for j in range(nv+1):
        q=j/nv;z=6.4-q*14.0;fl=.8+.5*q;op=.80*E((f-9*q)/46.);sw=.10*math.sin((f-9*q)/46.*math.pi)*(1 if 0<f-9*q<46 else 0)*q;inner=op*(hw-.35)-.03*(1-op)-sw;wd=outer-inner
        for i in range(nu+1):
            u=i/nu;x=inner+wd*u-(1-u)*.10*math.sin(q*3)*op+.03*math.sin(q*7+ph[0])*op;a=u*K*2*math.pi;y=-.30+.17*fl*math.sin(a+.35*math.sin(q*4+ph[1])+.5*math.sin(u*5+ph[2]))+.05*math.sin(a*2.03+ph[3]+q*2);v.append((sd*x,y,z))
            if i==0:edge.append((sd*x,y-.02,z))
    for j in range(nv):
        for i in range(nu):k=j*(nu+1)+i;fc.append((k,k+1,k+nu+2,k+nu+1))
    me=bpy.data.meshes.new('c');me.from_pydata(v,[],fc);me.materials.append(V);me.polygons.foreach_set('use_smooth',[True]*len(fc));made.append(link(bpy.data.objects.new('c',me)))
    c=bpy.data.curves.new('cord','CURVE');c.dimensions='3D';c.bevel_depth=.045;c.bevel_resolution=3;sp=c.splines.new('POLY');sp.points.add(nv)
    for q,z in zip(sp.points,edge):q.co=(*z,1)
    c.materials.append(T);made.append(link(bpy.data.objects.new('cord',c)))
area((0,3.2,2.2),(0,-4,-.6),3.6,900,(.86,.92,1),6);area((-6,-5,4),(0,0,0),2.2,820,(1,.72,.45));area((6,-5,2),(0,0,0),2.2,360,(1,.72,.45));area((1.6,3.0,4.5),(-2.2,-1,-2),.5,160,(1,.88,.7))
camera((0,-11.5,-.6),(0,0,-.95),50,11.6,1.0);os.makedirs(out,exist_ok=True)
L=list(range(*[int(v) for v in fr.split(':')])) if ':' in fr else [int(v) for v in fr.split(',')]
for f in L:
    fn=f'{out}/{f:04d}.png'
    if os.path.exists(fn):continue
    t=time.time()
    for o in made:bpy.data.objects.remove(o)
    made.clear();curtain(-1,1,f);curtain(1,2,f);shoot(fn);print('F',f,round(time.time()-t,1),flush=True)
