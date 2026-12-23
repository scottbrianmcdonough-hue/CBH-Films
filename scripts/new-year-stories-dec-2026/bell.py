import sys;sys.path.insert(0,'/home/user/stories3d');from lib import *
S=setup(int(sys.argv[2]),int(sys.argv[3]),env=.9,dots=.9,rot=-.3);G=gold(.10);G2=gold(.25)
# the bell: turned base, domed shell, plunger
lathe('base',smooth([(0,0),(1.30,0),(1.40,.03),(1.42,.09),(1.38,.14),(1.27,.17),(1.22,.22),(1.12,.25),(.5,.27)],8),mat('ebony',(.012,.009,.007),0,.22,coat=1),180)
lathe('lip',smooth([(1.05,.30),(1.16,.30),(1.20,.335),(1.185,.38),(1.15,.42),(1.12,.50),(1.05,.68),(.92,.86),(.72,1.02),(.46,1.13),(.20,1.18),(.10,1.185)],10),G,220)
lathe('collar',smooth([(.0,1.17),(.17,1.17),(.18,1.20),(.13,1.23),(.10,1.26),(.075,1.30),(.07,1.42)],8),G2,80)
lathe('push',smooth([(0,1.40),(.10,1.40),(.17,1.43),(.185,1.47),(.16,1.51),(.09,1.54),(0,1.55)],8),G,80)
w=mat('wood',(.045,.020,.010),0,.30,coat=.0,spec=.22);t=w.node_tree;b=t.nodes['Principled BSDF'];tc=t.nodes.new('ShaderNodeTexCoord');mp=t.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(.35,5,1);n=t.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=2.2;n.inputs['Detail'].default_value=8;n.inputs['Distortion'].default_value=1.2;r=t.nodes.new('ShaderNodeMix');r.data_type='RGBA';r.inputs[6].default_value=(.010,.004,.002,1);r.inputs[7].default_value=(.085,.036,.015,1);t.links.new(tc.outputs['Object'],mp.inputs[0]);t.links.new(mp.outputs[0],n.inputs['Vector']);t.links.new(n.outputs['Fac'],r.inputs[0]);t.links.new(r.outputs[2],b.inputs['Base Color'])
box('desk',(30,18,.4),(0,-3.2,-.2),w,.06)
bokeh(200,(-9,9),(9,17),(.2,14),9,.13,(4,12))
area((-4,-3,5),(0,0,.6),2.0,150);area((4.5,-.5,2.2),(0,0,.6),.8,70,(1,.78,.5),3);area((0,-6,2),(0,0,.5),3,26,(.85,.92,1))
camera((.0,-8.6,3.3),(0,0,.12),58,8.75,.17);shoot(sys.argv[1])
