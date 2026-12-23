import sys;sys.path.insert(0,'/home/user/stories3d');from lib import *
tag,ref,states,out,pct,spp=sys.argv[1],sys.argv[2],[float(v) for v in sys.argv[3].split(',')],sys.argv[4],int(sys.argv[5]),int(sys.argv[6]);S=setup(pct,spp,env=.45,dots=.45,rot=-.3,clear=True);S.render.image_settings.color_mode='RGBA';G=gold(.07);G2=gold(.25)
# the bell: turned base, domed shell, plunger
lathe('base',smooth([(0,0),(1.30,0),(1.40,.03),(1.42,.09),(1.38,.14),(1.27,.17),(1.22,.22),(1.12,.25),(.5,.27)],8),mat('ebony',(.012,.009,.007),0,.22,coat=1),180)
lathe('lip',smooth([(1.05,.30),(1.16,.30),(1.20,.335),(1.185,.38),(1.15,.42),(1.12,.50),(1.05,.68),(.92,.86),(.72,1.02),(.46,1.13),(.20,1.18),(.10,1.185)],10),G,220)
lathe('collar',smooth([(.0,1.17),(.17,1.17),(.18,1.20),(.13,1.23),(.10,1.26),(.075,1.30),(.07,1.42)],8),G2,80)
lathe('push',smooth([(0,1.40),(.10,1.40),(.17,1.43),(.185,1.47),(.16,1.51),(.09,1.54),(0,1.55)],8),G,80)
w=mat('lacquer',(.0055,.0052,.0050),0,.20,coat=.22,spec=.35)
box('desk',(30,14,.4),(0,-3.6,-.2),w,.06)
area((-4,-3,5),(0,0,.6),2.0,150);area((4.5,-.5,2.2),(0,0,.6),.8,70,(1,.78,.5),3);area((0,-6,2),(0,0,.5),3,26,(.85,.92,1))

os.makedirs(out,exist_ok=True)
im=bpy.data.images.load(ref);M=bpy.data.materials.new('v');M.use_nodes=True;t=M.node_tree;t.nodes.clear();ti=t.nodes.new('ShaderNodeTexImage');ti.image=im;em=t.nodes.new('ShaderNodeEmission');em.inputs[1].default_value=1.5;ou=t.nodes.new('ShaderNodeOutputMaterial');t.links.new(ti.outputs[0],em.inputs[0]);t.links.new(em.outputs[0],ou.inputs[0])
def pl(loc,rot,w,h):   # the real room, seen only in the reflections
    bpy.ops.mesh.primitive_plane_add(size=1,location=loc,rotation=rot);v=bpy.context.object;v.scale=(w,h,1);v.data.materials.append(M);v.visible_camera=False;v.visible_diffuse=True
pl((0,9,5.2),(math.pi/2,0,0),7.6,13.5);pl((-3,-15,5),(-math.pi/2,math.pi,0),11,19)
P=bpy.data.objects['push'];col=P.location.z
camera((.0,-9.2,2.35),(0,0,1.62),50,9.2,.10);bpy.context.scene.camera.data.shift_y=-225/1920
for s in states:
    P.location.z=col-.11*s;shoot(f'{out}/{tag}-{int(s*100):03d}.png');print('B',tag,s,flush=True)
