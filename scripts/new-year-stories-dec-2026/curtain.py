import sys;sys.path.insert(0,'/home/user/stories3d');from lib import *
S=setup(int(sys.argv[2]),int(sys.argv[3]),env=.05,dots=.0);op=float(sys.argv[4]) if len(sys.argv)>4 else .80;G=gold(.2)
im=bpy.data.images.load(HERE+'v3.jpg');M=bpy.data.materials.new('view');M.use_nodes=True;t=M.node_tree;t.nodes.clear();ti=t.nodes.new('ShaderNodeTexImage');ti.image=im;em=t.nodes.new('ShaderNodeEmission');em.inputs[1].default_value=1.45;ou=t.nodes.new('ShaderNodeOutputMaterial');t.links.new(ti.outputs[0],em.inputs[0]);t.links.new(em.outputs[0],ou.inputs[0])
bpy.ops.mesh.primitive_plane_add(size=1,location=(0,5,1.4),rotation=(math.pi/2,0,0));v=bpy.context.object;v.scale=(6.6,11.73,1);v.data.materials.append(M)
wp=mat('white',(.55,.54,.50),0,.4,coat=.2)
wall=mat('wall',(.012,.011,.010),0,.8)
z0,z1,hw=-2.3,5.2,2.25
box('l',(6,.5,18),(-hw-3,.6,0),wall,0);box('r',(6,.5,18),(hw+3,.6,0),wall,0);box('b',(2*hw+.2,.5,7),(0,.6,z0-3.5),wall,0);box('t',(2*hw+.2,.5,5),(0,.6,z1+2.5),wall,0)
for s in(-1,1): box('js',(.22,.42,z1-z0+.3),(s*hw,.40,(z0+z1)/2),wp,.03)
box('sill',(2*hw+.7,.9,.16),(0,.12,z0-.02),wp,.04);box('meet',(2*hw,.16,.17),(0,.62,1.55),wp,.02)
box('mu',(.075,.12,z1-z0),(0,.66,(z0+z1)/2),wp,.015)
for z in(-.40,3.40): box('mh',(2*hw,.12,.07),(0,.66,z),wp,.015)
V=mat('velvet',(.016,.0145,.0135),0,.72,sheen=.8)
def curtain(sd,seed):   # gathered cloth: folds tighten as it is drawn back
    R=random.Random(seed);ph=[R.uniform(0,6.28) for _ in range(5)];nu,nv=420,60;outer=hw+1.15;inner=(1-op)*0+op*(hw-.35);wd=outer-inner;K=9
    v=[];f=[]
    for j in range(nv+1):
        q=j/nv;z=6.4-q*(6.4+7.6);fl=.8+.5*q
        for i in range(nu+1):
            u=i/nu;x=inner+wd*u-(1-u)*.10*math.sin(q*3)+.03*math.sin(q*7+ph[0]);a=u*K*2*math.pi;y=-.30+.17*fl*math.sin(a+.35*math.sin(q*4+ph[1])+.5*math.sin(u*5+ph[2]))+.05*math.sin(a*2.03+ph[3]+q*2);v.append((sd*x,y,z))
    for j in range(nv):
        for i in range(nu):k=j*(nu+1)+i;f.append((k,k+1,k+nu+2,k+nu+1))
    me=bpy.data.meshes.new('c');me.from_pydata(v,[],f);me.materials.append(V);me.polygons.foreach_set('use_smooth',[True]*len(f));link(bpy.data.objects.new('c',me))
curtain(-1,1);curtain(1,2)
TR=mat('trim',(.80,.615,.335),1,.28)
for sd in(-1,1):   # a gold cord holding each side back
    pts=[(sd*(op*(hw-.35)-.02+1.62*k/40),-.62+.16*math.cos(k/40*math.pi*2)*.6,-1.15+.42*(k/40)**1.4) for k in range(41)];c=bpy.data.curves.new('cord','CURVE');c.dimensions='3D';c.bevel_depth=.055;c.bevel_resolution=4;sp=c.splines.new('POLY');sp.points.add(40)
    for q,z in zip(sp.points,pts):q.co=(*z,1)
    c.materials.append(TR);link(bpy.data.objects.new('cord',c))
area((0,3.2,2.2),(0,-4,-.6),3.6,900,(.86,.92,1),6);area((-6,-5,4),(0,0,0),2.2,820,(1,.72,.45));area((6,-5,2),(0,0,0),2.2,260,(1,.72,.45));area((1.6,3.0,4.5),(-2.2,-1,-2),.5,160,(1,.88,.7))
camera((0,-11.5,-.6),(0,0,-.95),50,11.6,1.0);shoot(sys.argv[1])
