import sys;sys.path.insert(0,'/home/user/stories3d');from lib import *
w,out,pct,spp=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4])
S=setup(pct,spp,env=.6,dots=.5,rot=.9 if w!='record' else -.3);G=gold(.12);G2=gold(.28);K=mat('blk',(.010,.0105,.010),0,.30,coat=.5)
def pic(n,W0,H0,loc,e=1.,rot=(math.pi/2,0,0)):
    im=bpy.data.images.load(f'/home/user/stories3d/con/{n}.jpg');bpy.ops.mesh.primitive_plane_add(size=1,location=loc);o=bpy.context.object;o.scale=(W0,H0,1);o.rotation_euler=rot
    M=bpy.data.materials.new(n);M.use_nodes=True;t=M.node_tree;t.nodes.clear();i=t.nodes.new('ShaderNodeTexImage');i.image=im;m=t.nodes.new('ShaderNodeEmission');m.inputs[1].default_value=e;u=t.nodes.new('ShaderNodeOutputMaterial');t.links.new(i.outputs[0],m.inputs[0]);t.links.new(m.outputs[0],u.inputs[0]);o.data.materials.append(M);return o
def wood(a,b,r=.3,sc=(.35,5,1)):
    M=mat('wd',a,0,r,coat=.3,spec=.3);t=M.node_tree;p=t.nodes['Principled BSDF'];tc=t.nodes.new('ShaderNodeTexCoord');mp=t.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=sc;n=t.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=2.2;n.inputs['Detail'].default_value=8;n.inputs['Distortion'].default_value=1.2;x=t.nodes.new('ShaderNodeMix');x.data_type='RGBA';x.inputs[6].default_value=(*a,1);x.inputs[7].default_value=(*b,1)
    t.links.new(tc.outputs['Object'],mp.inputs[0]);t.links.new(mp.outputs[0],n.inputs['Vector']);t.links.new(n.outputs[0],x.inputs[0]);t.links.new(x.outputs[2],p.inputs['Base Color']);return M
if w=='house':
    rw,rh,d=1.95,1.72,.75;R=[('bed','bath'),('bar','fire'),('pie','pool')]
    for r,row in enumerate(R):
        z=.32+(2-r)*(rh+.12)+rh/2
        for c,n in enumerate(row):
            x=(c-.5)*(rw+.12);pic(n,rw,rh,(x,d,z),1.05);area((x,.1,z+rh*.42),(x,d,z-.2),.5,5,(1,.80,.55))
            for q in(-1,1):box('fr',(.022,.03,rh),(x+q*rw/2,-.31,z),G,0);box('fr',(rw,.03,.022),(x,-.31,z+q*rh/2),G,0)
    H0=3*(rh+.12)+.2;W0=2*rw+.36
    box('back',(W0,.06,H0),(0,d+.05,.2+H0/2),K,.01)
    for x in(-W0/2+.06,0,W0/2-.06):box('w',(.12,1.1,H0),(x,.25,.2+H0/2),K,.012)
    for i in range(4):box('fl',(W0,1.1,.12),(0,.25,.26+i*(rh+.12)),K,.012)
    box('base',(W0+.5,1.6,.2),(0,.2,.10),K,.03);box('baseg',(W0+.52,.03,.03),(0,-.60,.2),G,.005);box('corn',(W0+.34,1.4,.12),(0,.2,H0+.24),K,.03);box('corng',(W0+.36,.03,.03),(0,-.51,H0+.30),G,.005)
    t=H0+.30;hw=W0/2+.10;poly('roof',[[(-hw,0),(hw,0),(hw-.9,1.25),(-hw+.9,1.25)]],mat('slate',(.014,.015,.015),0,.5,bump=.2,bscale=8),.45,.02,(0,.25,t))
    for x in(-1.25,1.25):box('ch',(.34,.4,1.0),(x,.5,t+1.45),K,.02);box('chg',(.40,.46,.05),(x,.5,t+1.95),G,.01)
    for o in cb(G,.62,(0,-.24,t+.62),.02,.006):pass
    box('floor',(40,40,.1),(0,0,-.05),mat('fl',(.012,.012,.011),0,.22,coat=.3),0);bokeh(120,(-9,9),(9,16),(0,14),4,.12,(3,9))
    area((-5,-7,9),(0,0,4),2.5,520);area((6,-5,3),(0,0,3),1.5,120,(1,.8,.55));camera((-1.7,-17.5,4.9),(0,0,4.0),51,17.4,.5)
if w=='cloche':
    si=mat('silver',(.86,.84,.80),1,.07,vary=.03);z0=1.05
    lathe('plate',smooth([(0,.03),(1.25,.03),(1.5,.07),(2.02,.16),(2.06,.19),(2.0,.20),(1.5,.11),(1.2,.07),(0,.07)],8),mat('china',(.018,.018,.017),0,.12,coat=1),200);lathe('pr',[(1.99,.196),(2.05,.205),(2.07,.19)],G,200)
    r=(math.radians(-13),math.radians(16),0);L=(.42,.1,z0+.15)
    c=lathe('dome',smooth([(1.62,0),(1.66,.02),(1.62,.06),(1.585,.12),(1.57,.45),(1.46,.85),(1.22,1.22),(.85,1.47),(.4,1.60),(0,1.63)],10),si,240,r,L);lathe('in',smooth([(1.58,.03),(1.55,.45),(1.44,.83),(1.20,1.2),(.83,1.44),(0,1.6)],10),mat('sin',(.8,.7,.5),1,.25),200,r,L)
    lathe('rimg',smooth([(1.60,-.02),(1.69,0),(1.69,.05),(1.60,.07)],6),G,240,r,L);lathe('kn',smooth([(0,1.6),(.10,1.62),(.08,1.72),(.17,1.80),(.19,1.92),(.12,2.02),(0,2.04)],8),G,90,r,L)
    box('t',(30,30,.2),(0,0,-.1),mat('cloth',(.010,.010,.010),0,.35,coat=.2),0);bokeh(220,(-9,9),(9,17),(.0,14),9,.13,(4,12))
    l=bpy.data.lights.new('p','POINT');l.energy=170;l.color=(1,.70,.36);l.shadow_soft_size=.25;o=link(bpy.data.objects.new('p',l));o.location=(.15,-.1,.75);o.visible_camera=False
    area((-4,-4,6),(0,0,1),2.2,260);area((5,-1,3),(0,0,1),.9,120,(1,.78,.5),3);camera((0,-11.5,3.0),(0.1,0,1.45),58,11.4,.25)
if w=='train':
    wd=wood((.020,.008,.004),(.16,.065,.026),.22,(4,.5,.35));pic('moor',11.5,6.47,(-.3,3.2,2.6),1.0)
    def rr(a,b,r,n=12):
        p=[]
        for cx,cy,s in((a-r,b-r,0),(-a+r,b-r,90),(-a+r,-b+r,180),(a-r,-b+r,270)):
            for k in range(n+1):q=math.radians(s+90*k/n);p.append((cx+r*math.cos(q),cy+r*math.sin(q)))
        return p
    C=(0,0,2.75);poly('wall',[[(-5,-7),(5,-7),(5,7),(-5,7)],rr(1.72,2.15,.34)],wd,.10,.02,C);poly('fr1',[rr(1.86,2.29,.42),rr(1.70,2.13,.33)],G,.05,.025,(0,-.13,2.75));poly('fr2',[rr(1.64,2.07,.30),rr(1.58,2.01,.27)],K,.08,.01,(0,.1,2.75))
    box('rail',(9,.10,.09),(0,-.16,5.55),G,.03);box('rail2',(9,.10,.05),(0,-.16,5.75),G,.02)
    box('tab',(9,3.2,.14),(0,-1.65,-.10),wd,.05);box('tabg',(9.02,.05,.10),(0,-3.27,-.10),G,.02)
    X=1.22;lathe('lb',smooth([(0,0),(.36,0),(.37,.05),(.30,.09),(.10,.13),(.055,.25),(.05,.95),(.07,1.0)],8),G,90,None,(X,-1.4,-.03));lathe('sh',[(.50,.86),(.28,1.46)],mat('shade',(1,.62,.28),0,.8,emit=1.7),90,None,(X,-1.4,-.03));lathe('sg',[(.505,.85),(.515,.885)],G,90,None,(X,-1.4,-.03))
    l=bpy.data.lights.new('p','POINT');l.energy=34;l.color=(1,.68,.36);l.shadow_soft_size=.12;o=link(bpy.data.objects.new('p',l));o.location=(X,-1.4,1.55);o.visible_camera=False
    ch=mat('cup',(.80,.77,.70),0,.18,coat=1);T=(-.62,-1.75,-.03);lathe('sau',smooth([(0,.02),(.30,.02),(.52,.09),(.54,.105),(.50,.11),(.28,.05),(0,.05)],8),ch,120,None,T);lathe('cup',smooth([(0,.07),(.16,.07),(.18,.10),(.30,.24),(.355,.44),(.36,.47),(.335,.45),(.28,.25),(.15,.12),(0,.11)],8),ch,120,None,T);lathe('cg',[(.352,.462),(.364,.475),(.345,.47)],G,120,None,T);lathe('tea',[(0,.38),(.318,.38)],mat('tea',(.12,.035,.008),0,.05,coat=1),90,None,T)
    bpy.ops.mesh.primitive_torus_add(major_radius=.12,minor_radius=.026,location=(T[0]-.40,T[1],.25),rotation=(math.pi/2,0,0));bpy.context.object.data.materials.append(ch)
    area((-3,-6,5),(0,0,2),2.5,170,(1,.85,.65));area((0,2.4,3),(0,-2,0),3,60,(.75,.88,1));camera((.0,-12.3,3.0),(0,0,2.45),50,12.2,.45)
if w=='record':
    v=mat('vinyl',(.006,.006,.006),0,.28,coat=.4);pr=[(0,.05)];r=1.02
    while r<3.0:pr+=[(r,.05),(r+.010,.038),(r+.020,.05)];r+=.020 if not any(abs(r-q)<.03 for q in(1.5,2.05,2.55)) else .055
    lathe('rec',pr+[(3.05,.045),(3.07,.03),(3.05,.0)],v,360);lathe('lab',[(0,.056),(.99,.056),(1.0,.05)],mat('lab',(.60,.42,.19),.55,.42),180);lathe('sp',smooth([(0,.24),(.05,.23),(.06,.18),(.06,.05)],5),G,40)
    ink=mat('ink',(.012,.011,.010),0,.5);A=math.radians(-6);RZ=(0,0,A)
    def at(x,y,z=.062):return (x*math.cos(A)-y*math.sin(A),x*math.sin(A)+y*math.cos(A),z)
    for o in cb(ink,.42,at(0,.52),.001,.0,(0,0,A)):pass
    text('Rowton Hall','CG6',.27,at(0,-.36),ink,.001,0,rot=RZ);text('Side A','CGi',.18,at(0,-.63),ink,.001,0,rot=RZ)
    lathe('plat',smooth([(0,-.25),(3.2,-.25),(3.24,-.2),(3.24,-.05),(3.2,-.01),(0,-.01)],5),G2,260);box('deck',(16,30,.5),(0,3,-.55),wood((.010,.005,.003),(.075,.030,.012),.22,(1.6,.22,1)),.12)
    px,py=2.55,3.55;lathe('piv',smooth([(0,.55),(.30,.55),(.36,.50),(.36,.1),(.5,.05),(.52,-.3)],6),G,90,None,(px,py,0))
    e=Vector((1.62,-1.45,.24));p=Vector((px,py,.48));u=e-p;bpy.ops.mesh.primitive_cylinder_add(radius=.055,depth=u.length,location=(e+p)/2,rotation=u.to_track_quat('Z','Y').to_euler(),vertices=32);o=bpy.context.object;o.data.materials.append(G);[setattr(q,'use_smooth',True) for q in o.data.polygons]
    box('head',(.26,.62,.12),(e.x-.05,e.y-.18,.20),K,.03,rot=(0,0,math.atan2(u.x,-u.y)));lathe('cw',smooth([(0,-.3),(.24,-.3),(.26,-.25),(.26,.25),(.24,.3),(0,.3)],5),G,60,(math.radians(80),0,math.atan2(u.x,-u.y)),(px+.12,py+.62,.5))
    area((-4,4,7),(0,0,0),1.6,420);area((5,-2,4),(0,0,0),1.2,130,(1,.78,.5),4);area((0,8,5),(0,1,0),3,200,(1,.88,.7));camera((0,-7.6,12.2),(0,.15,0),50,14.2,.5)
shoot(out)
