import sys;sys.path.insert(0,'/home/user/stories3d')
src=open('/home/user/stories3d/concept.py').read().split("if w=='house'")[0].replace("S=setup(pct,spp,env=.6,dots=.5,rot=.9 if w!='record' else -.3)","S=setup(pct,spp,env=.55,dots=.0 if w!='radio' else .5,rot=.9,clear=w!='radio')")
exec(src)
def catch():
    bpy.ops.mesh.primitive_plane_add(size=80,location=(0,0,0));o=bpy.context.object;o.data.materials.append(mat('gr',(.10,.12,.05),0,.9));o.is_shadow_catcher=True
def cam(h,hor,x=0):   # eye height, where the horizon sits (0 top to 1 bottom)
    c=bpy.data.cameras.new('c');c.lens=40;c.sensor_fit='VERTICAL';c.sensor_height=36;o=link(bpy.data.objects.new('c',c));o.location=(x,0,h);o.rotation_euler=(math.pi/2,0,0);c.shift_y=(hor-.5);S.camera=o
def sun(e,col,rot,ang):
    l=bpy.data.lights.new('s','SUN');l.energy=e;l.color=col;l.angle=ang;o=link(bpy.data.objects.new('s',l));o.rotation_euler=rot
if w=='door':
    D=6.6;B=mat('gloss',(.006,.0065,.006),0,.16,coat=1);ST=mat('stone',(.50,.45,.36),0,.75,bump=.35,bscale=14);catch();cam(1.62,.60)
    ow,oh=1.02,2.15
    for q in(-1,1):
        box('pil',(.26,.30,oh+.02),(q*(ow/2+.17),D,oh/2),ST,.015);box('ped',(.32,.36,.22),(q*(ow/2+.17),D,.11),ST,.015);box('cap',(.33,.37,.10),(q*(ow/2+.17),D,oh+.0),ST,.02);box('jamb',(.045,.16,oh),(q*(ow/2+.02),D+.02,oh/2),B,.006)
    r0=ow/2+.04;n=40;arc=lambda r,a0=0,a1=180:[(r*math.cos(math.radians(a0+(a1-a0)*k/n)),r*math.sin(math.radians(a0+(a1-a0)*k/n))) for k in range(n+1)]
    poly('arch',[arc(r0+.30)+arc(r0,180,0)],ST,.15,.012,(0,D,oh+.10));box('trans',(ow+.12,.18,.09),(0,D,oh+.055),B,.01)
    poly('ring',[arc(r0+.005)+arc(r0-.05,180,0)],B,.05,.004,(0,D,oh+.10))
    M=mat('fan',(1,.66,.30),0,.5,emit=2.2);poly('fanl',[arc(r0-.03)],M,.004,0,(0,D+.06,oh+.10));poly('hub',[arc(.13)],B,.03,.004,(0,D-.0,oh+.10))
    for a in range(30,180,30):
        c=math.radians(a);L=r0-.14;o=box('ray',(L,.035,.022),((.12+L/2)*math.cos(c),D,oh+.10+(.12+L/2)*math.sin(c)),B,.003,rot=(0,-c,0))
    box('key',(.17,.34,.36),(0,D-.02,oh+.10+r0+.14),ST,.02);box('step',(1.75,.75,.13),(0,D-.36,.065),ST,.02);box('step2',(2.05,1.15,.06),(0,D-.5,.03),ST,.02)
    # the room, seen only through the doorway
    pic('gfire',1.62,2.88,(0,D+1.5,1.30),1.25)
    for q in(-1,1):box('side',(.04,1.5,oh+.4),(q*(ow/2+.06),D+.82,oh/2),mat('wl',(.05,.035,.02),0,.8),0)
    box('flr',(ow+.1,1.5,.05),(0,D+.80,.11),mat('fl',(.10,.04,.015),0,.25,coat=.5),0)
    # the door, hinged on the left and swung in
    A=math.radians(62);e=bpy.data.objects.new('h',None);link(e);e.location=(-ow/2+.0,D+.07,.13);e.rotation_euler=(0,0,A);H=oh-.13
    pr=[box('leaf',(ow-.02,.05,H),((ow)/2,0,H/2),B,.006)]
    for x in(.28,.74):
        for z,h in((1.55,.62),(.88,.42),(.36,.40)):pr+=[box('pn',(.34,.075,h),(x,0,z),B,.02),box('pn2',(.25,.09,h-.09),(x,0,z),B,.02)]
    pr+=[lathe('kb',smooth([(0,0),(.035,0),(.03,.03),(.05,.06),(.045,.10),(0,.115)],6),G,50,(math.pi/2,0,0),(ow-.12,-.03,1.08))]
    for o in pr:o.parent=e
    l=bpy.data.lights.new('p','POINT');l.energy=95;l.color=(1,.62,.28);l.shadow_soft_size=.2;o=link(bpy.data.objects.new('p',l));o.location=(.1,D+.75,1.7);o.visible_camera=False;o.visible_glossy=False
    sun(2.6,(1,.80,.45),(math.radians(-62),0,math.radians(18)),.6);area((-3,1,5),(0,D,1.2),5,170,(.95,.90,.75));area((4,2,3),(0,D,1.2),3,55,(1,.9,.7))
if w=='cup':
    D=10.4;X=-.98;ch=mat('cup',(.82,.79,.72),0,.12,coat=1);catch();cam(1.62,.485);k=2.25;T=(X,D,.0)
    a=[lathe('sau',smooth([(0,.015),(.28,.015),(.52,.09),(.56,.112),(.52,.115),(.28,.05),(0,.05)],10),ch,200),lathe('cup',smooth([(0,.07),(.17,.07),(.18,.11),(.30,.22),(.375,.40),(.40,.55),(.385,.55),(.355,.40),(.28,.24),(.15,.13),(0,.12)],12),ch,220),lathe('cg',smooth([(.388,.548),(.402,.545),(.404,.565),(.388,.567),(.386,.55)],5),G,200),lathe('sg',smooth([(.545,.108),(.562,.106),(.566,.118),(.55,.122),(.544,.11)],5),G,200),lathe('band',smooth([(.392,.488),(.402,.500),(.403,.506),(.394,.508)],4),G,200),lathe('tea',[(0,.50),(.38,.50)],mat('tea',(.20,.060,.014),0,.04,coat=1),120)]
    c=bpy.data.curves.new('hd','CURVE');c.dimensions='3D';c.bevel_depth=.026;c.bevel_resolution=8;s=c.splines.new('NURBS');pts=[(-.365,.48),(-.46,.52),(-.60,.50),(-.63,.36),(-.52,.24),(-.40,.20),(-.29,.21)];s.points.add(len(pts)-1);s.use_endpoint_u=True;s.order_u=4
    for p,(x,z) in zip(s.points,pts):p.co=(x,0,z,1)
    c.materials.append(ch);a.append(link(bpy.data.objects.new('hd',c)));R=math.radians(28)
    a+=cb(G,.15,(.0,-.372,.335),.02,.001,(math.radians(76),0,0))
    e=bpy.data.objects.new('e',None);link(e)
    for o in a:o.parent=e
    e.location=T;e.scale=(k,k,k)
    sun(1.0,(1,.98,.94),(math.radians(28),math.radians(-14),0),1.6);area((-6,3,9),(X,D,1),8,900,(.92,.96,1));area((5,4,5),(X,D,1),5,260,(1,.98,.93))
if w=='radio':
    wd=wood((.022,.009,.004),(.17,.070,.028),.2,(.5,3,3));C=(0,0,0);cl=mat('cloth2',(.16,.10,.045),0,.9,bump=.6,bscale=120)
    def rr(a,b,r,n=16):
        p=[]
        for cx,cy,s in((a-r,b-r,0),(-a+r,b-r,90),(-a+r,-b+r,180),(a-r,-b+r,270)):
            for k in range(n+1):q=math.radians(s+90*k/n);p.append((cx+r*math.cos(q),cy+r*math.sin(q)))
        return p
    poly('case',[rr(2.02,2.75,1.15)],wd,.85,.10,(0,.85,2.85));poly('grg',[rr(1.62,1.18,.95),rr(1.56,1.12,.90)],G,.05,.02,(0,-.13,4.15));poly('gr',[rr(1.58,1.14,.9)],cl,.02,0,(0,-.105,4.15))
    for x in(-1.0,-.5,0,.5,1.0):
        h=1.13 if abs(x)<.7 else 1.06;box('sl',(.045,.05,2*h),(x,-.17,4.15),G,.015)
    poly('dg',[rr(1.66,.88,.22),rr(1.58,.80,.16)],G,.06,.02,(0,-.13,1.98));poly('dl',[rr(1.60,.82,.16)],mat('dial',(1,.60,.22),0,.5,emit=.72),.01,0,(0,-.115,1.98))
    ink=mat('ink',(.020,.010,.004),0,.6);L=[('Pitlochry','Edinburgh','Windermere'),('Halifax','Chester','Rutland'),('Windsor','Dartmoor','Sussex')]
    L[2]=('Cotswolds','Dartmoor','Sussex')
    for r,row in enumerate(L):
        z=2.46-.44*r
        for c0,t in enumerate(row):text(t,'CG6',.215,(-1.02+1.02*c0,-.135,z),ink,.001)
        box('ln',(3.0,.004,.008),(0,-.135,z-.20),ink,0)
        for k in range(31):box('tk',(.008,.004,.07 if k%5==0 else .035),(-1.5+.1*k,-.135,z-.20),ink,0)
    box('needle',(.022,.02,1.42),(.535,-.17,1.98),mat('red',(.55,.02,.01),0,.3,emit=.25),.004)
    for x in(-1.12,1.12):
        lathe('kn',smooth([(0,.0),(.30,.0),(.31,.05),(.27,.09),(.26,.26),(.22,.31),(0,.32)],7),G,120,(math.pi/2,0,0),(x,-.10,.66));box('mk',(.02,.02,.13),(x+.03,-.425,.80),ink,0)
    for o in cb(G,.36,(0,-.13,.68),.02,.006):pass
    box('t',(30,30,.2),(0,0,-.1),wood((.012,.006,.003),(.09,.036,.014),.2,(.35,5,1)),0);bokeh(130,(-9,9),(9,17),(0,14),9,.13,(3,9))
    area((-5,-6,8),(0,0,3),2.2,520);area((6,-3,4),(0,0,3),1.2,190,(1,.78,.5),4);area((0,-9,2),(0,0,2),3,60,(1,.9,.75));camera((-1.5,-15.2,3.9),(0,0,2.85),52,15,.4)
shoot(out)
