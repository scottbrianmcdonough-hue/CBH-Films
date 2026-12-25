import sys;sys.path.insert(0,'/home/user/stories3d');from lib import *
out,pct,spp=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);S=setup(pct,spp,env=.35,dots=.35,rot=-.3,clear=True);S.render.image_settings.color_mode='RGBA';S.cycles.denoising_quality='FAST';S.cycles.denoising_prefilter='FAST'
PH=HERE+'ph3d/'
def model(n,s,loc,rz=0,keep=None):
    k=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=f'{PH}{n}/{n}.gltf');new=[o for o in bpy.data.objects if o not in k];r=link(bpy.data.objects.new('r',None))
    for o in new:
        if keep is not None and not any(q in o.name for q in keep) and o.type=='MESH':o.hide_render=True;continue
        if o.parent is None:o.parent=r
    r.scale=(s,s,s);r.location=loc;r.rotation_euler=(0,0,rz);return new,r
c,r=model('chess_set',10,(0,0,0),math.radians(32));print('chess',len(c),[round(v,2) for v in c[0].dimensions],sorted({o.name.rsplit('_',1)[0] for o in c})[:12])
b,r2=model('brass_candleholders',5.2,(3.9,4.6,0),0,['03']);b2,r3=model('brass_candleholders',5.2,(-.6,4.2,0),0,['01'])
box('desk',(40,18,.4),(0,-3,-.2),mat('lacquer',(.0055,.0052,.0050),0,.20,coat=.22,spec=.35),.06)
im=bpy.data.images.load(HERE+'ph/oaklands-hall-fireplace.jpg');M=bpy.data.materials.new('v');M.use_nodes=True;t=M.node_tree;t.nodes.clear();ti=t.nodes.new('ShaderNodeTexImage');ti.image=im;em=t.nodes.new('ShaderNodeEmission');em.inputs[1].default_value=1.6;ou=t.nodes.new('ShaderNodeOutputMaterial');t.links.new(ti.outputs[0],em.inputs[0]);t.links.new(em.outputs[0],ou.inputs[0])
bpy.ops.mesh.primitive_plane_add(size=1,location=(0,9,5.5),rotation=(math.pi/2,0,0));v=bpy.context.object;v.scale=(12,15.2,1);v.data.materials.append(M);v.visible_camera=False
area((-5,-4,6),(0,0,.4),2.0,260,(1,.88,.72));area((4,6,4),(0,0,.4),2.5,420,(1,.62,.32));area((0,-7,3),(0,0,.5),3,40,(.85,.92,1))
camera((0,-9.6,4.4),(0,0,.9),40,8.7,.13);S.camera.data.shift_y=-.115;shoot(out)
