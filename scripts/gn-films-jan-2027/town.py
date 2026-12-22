import warnings;warnings.filterwarnings('ignore')
import bpy,math,sys,random
from mathutils import Vector
a=sys.argv; frames=a[1]; out=a[2]; pct=int(a[3]); spp=int(a[4])
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene
S.render.engine='CYCLES';S.cycles.samples=spp;S.cycles.use_denoising=True;S.cycles.max_bounces=4;S.cycles.sample_clamp_indirect=4
S.render.resolution_x=1920;S.render.resolution_y=1080;S.render.resolution_percentage=pct
S.view_settings.view_transform='Standard'
R=random.Random(11)
def lin(h): return tuple(((int(h[i:i+2],16)/255+.055)/1.055)**2.4 for i in (1,3,5))
def mat(n,c,r=.6,m=0,e=None,noise=0):
    M=bpy.data.materials.new(n);M.use_nodes=True;nt=M.node_tree;b=nt.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m
    if e: b.inputs['Emission Color'].default_value=(*e[0],1);b.inputs['Emission Strength'].default_value=e[1]
    if noise:
        t=nt.nodes.new('ShaderNodeTexCoord');n1=nt.nodes.new('ShaderNodeTexNoise');n1.inputs['Scale'].default_value=1.6;n1.inputs['Detail'].default_value=9;n1.inputs['Roughness'].default_value=.65
        nt.links.new(t.outputs['Object'],n1.inputs['Vector']);mx=nt.nodes.new('ShaderNodeMapRange');mx.inputs['From Min'].default_value=.25;mx.inputs['From Max'].default_value=.75;mx.inputs['To Min'].default_value=1-noise;mx.inputs['To Max'].default_value=1+noise
        nt.links.new(n1.outputs['Fac'],mx.inputs['Value']);v=nt.nodes.new('ShaderNodeVectorMath');v.operation='SCALE';v.inputs[0].default_value=c;nt.links.new(mx.outputs['Result'],v.inputs['Scale']);nt.links.new(v.outputs['Vector'],b.inputs['Base Color'])
        n2=nt.nodes.new('ShaderNodeTexNoise');n2.inputs['Scale'].default_value=22;n2.inputs['Detail'].default_value=5;nt.links.new(t.outputs['Object'],n2.inputs['Vector'])
        bp=nt.nodes.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.25;bp.inputs['Distance'].default_value=.02;nt.links.new(n2.outputs['Fac'],bp.inputs['Height']);nt.links.new(bp.outputs['Normal'],b.inputs['Normal'])
    return M
walls=[mat(f'w{i}',tuple(x*k for x in lin('#54718a')),.85,0,None,.22) for i,k in enumerate((.62,.78,.95,1.15))]
trim=mat('trim',lin('#8fa5b6'),.6);frame=mat('frame',lin('#a9bbc8'),.45);glass=mat('glass',lin('#0a1721'),.12);roofm=mat('roof',lin('#1c2f3e'),.75,0,None,.3);cur=mat('cur',lin('#31495b'),.9)
warm=mat('warm',lin('#AFBD37'),.5,0,(lin('#c3d23f'),1.0))
class B:   # one mesh per material: fast for thousands of boxes
    def __init__(s): s.v={};s.f={}
    def box(s,x0,x1,y0,y1,z0,z1,m):
        v=s.v.setdefault(m,[]);f=s.f.setdefault(m,[]);k=len(v)
        v+=[(x0,y0,z0),(x1,y0,z0),(x1,y1,z0),(x0,y1,z0),(x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1)]
        f+=[(k,k+3,k+2,k+1),(k+4,k+5,k+6,k+7),(k,k+1,k+5,k+4),(k+1,k+2,k+6,k+5),(k+2,k+3,k+7,k+6),(k+3,k,k+4,k+7)]
    def poly(s,pts,m):
        v=s.v.setdefault(m,[]);f=s.f.setdefault(m,[]);k=len(v);v+=pts;f.append(tuple(range(k,k+len(pts))))
    def done(s):
        for m in s.v:
            me=bpy.data.meshes.new(m.name);me.from_pydata(s.v[m],[],s.f[m]);me.materials.append(m);o=bpy.data.objects.new(m.name,me);S.collection.objects.link(o)
G=B(); WINS=[]; LIT=[]; HOT=[]; CHATI=186; CHATK='chat'; GL={}; CU={}
def window(cx,cz,y,w,h,kind=None,cols=2,rows=4):
    # an opening at the wall's face y (facing -y): reveal, sash bars, glass, half drawn curtains, sill
    x0,x1,z0,z1=cx-w/2,cx+w/2,cz-h/2,cz+h/2; d=.16
    idx=len(WINS); R=random.Random(idx*7+3); kind=kind or (CHATK if idx==CHATI else None)
    if kind!='chat':
        g=GL[kind][idx%3] if kind in GL else glass; G.box(x0,x1,y+d,y+d+.02,z0,z1,g)
        if True:
            q=R.random() if kind is None else 0
            
            if q<.55:
                k=R.uniform(.12,.3)*w if kind is None else R.choice([.16,.2,.25])*w; 
                for a0,a1 in ((x0,x0+k),(x1-k,x1)):
                    if kind in CU:
                        for t in range(6): G.box(a0+(a1-a0)*t/6,a0+(a1-a0)*(t+1)/6,y+d-.010-(.012 if t%2 else 0),y+d,z0,z1,CU[kind][t%2])
                    else: G.box(a0,a1,y+d-.012,y+d,z0,z1,cur)
            elif q<.8: G.box(x0,x1,y+d-.012,y+d,z1-R.uniform(.25,.6)*h,z1,cur)
        t=.028
        for i in range(cols+1):
            X=x0+(x1-x0)*i/cols; tt=t*1.5 if i in(0,cols) else t*.7; G.box(X-tt/1,X+tt/1,y+d-.05,y+d-.012,z0,z1,frame)
        for i in range(rows+1):
            Z=z0+(z1-z0)*i/rows; tt=t*1.5 if i in(0,rows,rows//2) else t*.7; G.box(x0,x1,y+d-.055,y+d-.012,Z-tt,Z+tt,frame)
    G.box(x0-.09,x1+.09,y-.09,y+.05,z0-.09,z0,trim)                       # sill
    G.box(x0-.1,x1+.1,y-.05,y+.02,z1,z1+.13,trim)                         # lintel
    WINS.append((cx,cz,y,w,h,kind))
    if kind: LIT.append((cx,cz,y,w,h,kind))
def wall(x0,x1,z0,z1,y,holes,m):
    # a wall with rectangular openings, as strips
    xs=sorted({x0,x1,*[h[0]-h[2]/2 for h in holes],*[h[0]+h[2]/2 for h in holes]});zs=sorted({z0,z1,*[h[1]-h[3]/2 for h in holes],*[h[1]+h[3]/2 for h in holes]})
    for i in range(len(xs)-1):
        run=None
        for j in range(len(zs)-1):
            X=(xs[i]+xs[i+1])/2;Z=(zs[j]+zs[j+1])/2
            hole=any(abs(X-h[0])<h[2]/2 and abs(Z-h[1])<h[3]/2 for h in holes)
            if not hole: run=run if run is not None else zs[j]
            if (hole or j==len(zs)-2) and run is not None:
                G.box(xs[i],xs[i+1],y,y+.17,run,zs[j] if hole else zs[j+1],m); run=None
CH=dict(x=0,z=0,w=1.12,h=1.5)
def hotel(x0,nb,nf,zb,y,style,all=None,pitch=1.95,fh=2.35,w=1.02,h=1.52,special={}):
    m=R.choice(WALLS); W=nb*pitch+.5; holes=[];ws=[]
    for f in range(nf):
        for b in range(nb):
            cx=x0+.25+pitch*(b+.5); cz=zb+1.25+f*fh; hh=h*(1 if f<nf-1 else .82)
            k=special.get((b,f)) or (all(b,f) if callable(all) else all); holes.append((cx,cz,w,hh)); ws.append((cx,cz,hh,k))
    top=zb+nf*fh+.15; wall(x0,x0+W,zb-.2,top,y,holes,m)
    for cx,cz,hh,k in ws: window(cx,cz,y,w,hh,k)
    G.box(x0-.08,x0+W+.08,y-.16,y+.2,top,top+.2,trim)
    for f in range(1,nf): 
        if style!=2: G.box(x0,x0+W,y-.045,y+.02,zb+f*fh-.06,zb+f*fh+.05,trim)
    r=1.35 if style==0 else 2.1
    if style==1:  # a gable
        G.poly([(x0,y,top+.2),(x0+W,y,top+.2),(x0+W/2,y,top+.2+W*.30)],m); G.poly([(x0-.1,y-.1,top+.15),(x0+W/2,y-.1,top+.28+W*.30),(x0+W/2,y+6,top+.28+W*.30),(x0-.1,y+6,top+.15)],roofm);G.poly([(x0+W+.1,y-.1,top+.15),(x0+W+.1,y+6,top+.15),(x0+W/2,y+6,top+.28+W*.30),(x0+W/2,y-.1,top+.28+W*.30)],roofm)
    else:
        G.poly([(x0,y,top+.2),(x0+W,y,top+.2),(x0+W-.4,y+1.5,top+.2+r),(x0+.4,y+1.5,top+.2+r)],roofm);G.box(x0+.4,x0+W-.4,y+1.5,y+5,top,top+.2+r,roofm)
        if style==0:
            for b in range(nb):
                if b%2==(nb//2)%2:
                    cx=x0+.25+pitch*(b+.5);z=top+.75; G.box(cx-.5,cx+.5,y+.25,y+1.5,top+.25,z+.55,m);G.poly([(cx-.6,y+.2,z+.55),(cx+.6,y+.2,z+.55),(cx,y+.2,z+1.0)],m);G.poly([(cx-.62,y+.15,z+.53),(cx,y+.15,z+1.03),(cx,y+1.6,z+1.03),(cx-.62,y+1.6,z+.53)],roofm);G.poly([(cx+.62,y+.15,z+.53),(cx+.62,y+1.6,z+.53),(cx,y+1.6,z+1.03),(cx,y+.15,z+1.03)],roofm)
                    G.box(cx-.32,cx+.32,y+.235,y+.25,z-.32,z+.42,glass);G.box(cx-.015,cx+.015,y+.22,y+.235,z-.32,z+.42,frame);G.box(cx-.32,cx+.32,y+.22,y+.235,z+.03,z+.06,frame)
    for c in (x0+.7,x0+W-1.1): G.box(c,c+.75,y+1.7,y+2.5,top,top+r+1.4,m);[G.box(c+.12+i*.3,c+.3+i*.3,y+1.9,y+2.1,top+r+1.4,top+r+1.75,trim) for i in range(2)]
    G.box(x0,x0+W,y+.18,y+6,zb-8,top,m)   # the body behind (behind the glass)
    HOT.append((x0,x0+W,zb,top+r,y,nb,nf)); return x0+W


def emit(n,c,e0,mul):
    M=mat(n,(.02,.02,.02),.5,0,(lin(c),0)); M.cycles.emission_sampling='NONE'; M['mul']=mul; return M
GROUPS={}
for k in ('lime0','lime1','lime2'):
    GL[k]=[emit(k+str(i),c,0,m) for i,(c,m) in enumerate((('#b6c63c',.98),('#aebd37',.86),('#c0cf4c',1.05)))]; CU[k]=[emit(k+'a','#8f9d2c',0,.62),emit(k+'b','#7c8926',0,.48)]
for k in range(5):
    k=f'you{k}'; GL[k]=[emit(k+str(i),c,0,m) for i,(c,m) in enumerate((('#ffdca0',1.02),('#ffd48e',.92),('#ffe5b8',1.06)))]; CU[k]=[emit(k+'a','#e0ad66',0,.62),emit(k+'b','#c8954f',0,.5)]
LAST={}
def glow(k,v):
    if LAST.get(k)==round(v,4): return
    LAST[k]=round(v,4)
    for M in GL[k]+CU[k]: M.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=v*M['mul']
    for l,e in GROUPS.get(k,[]): l.energy=max(e*v,1e-6)
    for o in S.collection.objects:
        if o.type=='LIGHT' and any(o.data==l for l,e in GROUPS.get(k,[])): o.hide_render=v<=0
def tinted(k,fog):
    o=[]
    for i,j in enumerate((.66,.82,.98,1.16)):
        c=tuple(x*j*k for x in lin('#5f7f99')); M=mat(f'w{k}{i}',c,.85,0,None,.22); b=M.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value=(*lin('#24475f'),1); b.inputs['Emission Strength'].default_value=fog; o.append(M)
    return o
SETS=[tinted(1.05,.02),tinted(.95,.10),tinted(.84,.20),tinted(.70,.34),tinted(.55,.50)]
LIMEH={(3,3):'lime0',(2,5):'lime1',(3,7):'lime2'}   # (row, hotel)
YX,YNB,YNF,YZ=3.6,7,4,-14.3
def yourlight(b,f):   # which fact brings which windows on, spread over the front
    return 'you%d'%[[0,3,1,4,2,0,3],[2,4,0,3,1,4,2],[1,0,3,2,4,1,0],[3,2,4,0,3,1,4]][f][b]
def town():
    global G,WINS,LIT,R,WALLS,HOT
    G=B();WINS=[];LIT=[];HOT=[]
    for q,(y,z0,slope,xs,xe,seed) in enumerate(((0,YZ,0,-41,34,5),(8,-12.6,.22,-40,42,23),(17,-7.5,.32,-46,50,31),(27,-2.5,.42,-52,60,47),(38,3.2,.50,-52,70,59))):
        R=random.Random(seed);WALLS=SETS[q];x=xs;n=0
        while x<xe:
            nb=R.choice([3,4,5,5,6,7]);nf=R.choice([3,4,4,5]);st=R.choice([0,0,1,2]) if nb<6 else R.choice([0,2])
            if q==0:
                nf=3 if n%2 else 2; st=0
                if x>YX-22 and x<YX-.1:   # the street runs up to your hotel
                    nb=max(3,min(6,int((YX-.9-x)//1.95)))
                    if (YX-.9-x)/1.95<3.2: 
                        x=YX
            if q==0 and abs(x-YX)<.01:
                keep=R; x=hotel(x,YNB,YNF,YZ,0,0,all=yourlight); HOT[-1]=HOT[-1]+('YOU',); x+=1.1; n+=1; continue
            x=hotel(x,nb,nf,z0+slope*(x+nb)+(R.uniform(-.6,.6) if q else 0),y,st,all=LIMEH.get((q,n)))+R.choice([0,0,0,.9]); HOT[-1]=HOT[-1]+((q,n),); n+=1
CAM=(0,-46,0); LENS=32
def proj(cx,cz,y,C=CAM):
    f=LENS/36*1920; dz=y-C[1]; return (960+(cx-C[0])/dz*f, 540-(cz-C[2])/dz*f)
town()
if frames=='map':
    for h in HOT:
        a0=proj(h[0],h[3],h[4]);b0=proj(h[1],h[2],h[4])
        if b0[0]>0 and a0[0]<1920: print('H',h[-1],[round(v) for v in (*a0,*b0)],'bays',h[5],'floors',h[6])
    for i,w in enumerate(WINS):
        p=proj(*w[:3])
        if 700<p[0]<1300 and 380<p[1]<680 and w[2]==8: print('W',i,[round(v) for v in p])
    sys.exit()

# ---- the scene
print('CHATWIN',WINS[186][:6]);YOU=next(h for h in HOT if h[-1]=='YOU'); W0=WINS[186]; CH=(W0[0],W0[2]-.012,W0[1])
yx0,yx1,yz0,yz1=YOU[:4]; YC=(yx0+yx1)/2
# the front door: steps, columns, a pediment, a fanlight, bay trees. It lights with the last fact.
D=B(); stone=mat('stone',lin('#8ba0b1'),.7,0,None,.12); door=mat('door',lin('#1d3547'),.4); pot=mat('pot',lin('#22333f'),.6); leaf=mat('leaf',lin('#2c4a41'),.9,0,None,.4)
def patch_door():
    dx=YC; z=YZ
    G.box(dx-.95,dx+.95,-.02,.16,z,z+2.25,stone)
    for i in range(3): G.box(dx-1.35+i*.12,dx+1.35-i*.12,-1.05+i*.22,0,z-.02+i*.11,z+.11+i*.11,stone)
    zz=z+.33
    G.box(dx-.62,dx+.62,-.06,-.02,zz,zz+1.5,door); G.box(dx-.012,dx+.012,-.075,-.06,zz,zz+1.5,frame)
    for a in (-.32,.32):
        G.box(dx+a-.2,dx+a+.2,-.085,-.06,zz+.72,zz+1.38,GL['you4'][0]); G.box(dx+a-.2,dx+a+.2,-.08,-.06,zz+.14,zz+.58,frame)
    G.box(dx-.62,dx+.62,-.085,-.06,zz+1.56,zz+1.86,GL['you4'][1])
    for i in range(1,5): G.box(dx-.62+i*.248-.012,dx-.62+i*.248+.012,-.1,-.08,zz+1.56,zz+1.86,frame)
    for a in (-.98,.98):
        G.box(dx+a-.12,dx+a+.12,-.62,-.38,zz-.1,zz+1.95,stone); G.box(dx+a-.17,dx+a+.17,-.67,-.33,zz+1.9,zz+2.0,trim)
        G.box(dx+a*1.62-.09,dx+a*1.62+.09,-.2,-.05,zz+1.35,zz+1.68,GL['you4'][2]); G.box(dx+a*1.62-.11,dx+a*1.62+.11,-.22,0,zz+1.68,zz+1.74,pot)
    G.box(dx-1.25,dx+1.25,-.75,0,zz+2.0,zz+2.18,trim); G.poly([(dx-1.3,-.76,zz+2.18),(dx+1.3,-.76,zz+2.18),(dx,-.76,zz+2.72)],trim); G.poly([(dx-1.32,-.8,zz+2.18),(dx,-.8,zz+2.76),(dx,0,zz+2.76),(dx-1.32,0,zz+2.18)],roofm); G.poly([(dx+1.32,-.8,zz+2.18),(dx+1.32,0,zz+2.18),(dx,0,zz+2.76),(dx,-.8,zz+2.76)],roofm)
patch_door(); G.done()
for a in (-1.95,1.95):
    bpy.ops.mesh.primitive_cone_add(vertices=24,radius1=.2,radius2=.27,depth=.42,location=(YC+a,-.75,YZ+.21)); bpy.context.object.data.materials.append(pot)
    for zc,rr in ((.86,.40),(1.42,.27)):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=5,radius=rr,location=(YC+a,-.75,YZ+zc)); o=bpy.context.object; t=bpy.data.textures.new('n','CLOUDS'); t.noise_scale=.09; m=o.modifiers.new('d','DISPLACE'); m.texture=t; m.strength=.11; o.data.materials.append(leaf)
# the street: a pavement, a kerb and damp stone setts that pick up the light
me=bpy.data.meshes.new('road');me.from_pydata([(-80,-60,YZ-.14),(80,-60,YZ-.14),(80,-2.6,YZ-.14),(-80,-2.6,YZ-.14)],[],[(0,1,2,3)]);o=bpy.data.objects.new('road',me);S.collection.objects.link(o)
M=mat('road',lin('#243a4a'),.36);nt=M.node_tree;b=nt.nodes['Principled BSDF'];tc=nt.nodes.new('ShaderNodeTexCoord');br=nt.nodes.new('ShaderNodeTexBrick');br.inputs['Scale'].default_value=1.9;br.inputs['Mortar Size'].default_value=.028;br.inputs['Color1'].default_value=(*lin('#2c4557'),1);br.inputs['Color2'].default_value=(*lin('#223848'),1);br.inputs['Mortar'].default_value=(*lin('#101d27'),1)
nt.links.new(tc.outputs['Object'],br.inputs['Vector']);nt.links.new(br.outputs['Color'],b.inputs['Base Color']);bp=nt.nodes.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.5;bp.inputs['Distance'].default_value=.03;bp.invert=True;nt.links.new(br.outputs['Fac'],bp.inputs['Height']);nt.links.new(bp.outputs['Normal'],b.inputs['Normal']);me.materials.append(M)
P=B();P.box(-80,80,-2.6,.2,YZ-.3,YZ,mat('pave',lin('#4a6273'),.7,0,None,.15));P.done()
# the chat window
cx,cy,cz=CH; me=bpy.data.meshes.new('chat');w,h=W0[3],W0[4];me.from_pydata([(cx-w/2,cy,cz-h/2),(cx+w/2,cy,cz-h/2),(cx+w/2,cy,cz+h/2),(cx-w/2,cy,cz+h/2)],[],[(0,1,2,3)]);u=me.uv_layers.new(name='UVMap');u.data.foreach_set('uv',[0,0,1,0,1,1,0,1]);o=bpy.data.objects.new('chat',me);S.collection.objects.link(o)
M=bpy.data.materials.new('chat');M.use_nodes=True;nt=M.node_tree;nt.nodes.clear();e=nt.nodes.new('ShaderNodeEmission');t=nt.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load('/dev/shm/gn3d/tex/chat.png');t.extension='EXTEND';nt.links.new(t.outputs[0],e.inputs[0]);e.inputs[1].default_value=1;ou=nt.nodes.new('ShaderNodeOutputMaterial');nt.links.new(e.outputs[0],ou.inputs[0]);me.materials.append(M);M.cycles.emission_sampling='NONE'
def area(loc,to,sx,sy,e,c,key=None):
    l=bpy.data.lights.new('a','AREA');l.shape='RECTANGLE';l.size=sx;l.size_y=sy;l.energy=e;l.color=c;o=bpy.data.objects.new('a',l);o.location=loc;o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler();S.collection.objects.link(o);o.visible_camera=False;o.visible_glossy=False
    if key: GROUPS.setdefault(key,[]).append((l,e))
cc=(.86,.95,1); area((cx,cy-.1,cz),(cx,cy-5,cz-1),w,h,60,cc); area((cx,cy-1.6,cz-.2),(cx,cy,cz-.3),1.2,1.5,34,cc)
LC=lin('#cadb52')
for k,q in LIMEH.items():
    H=next(h for h in HOT if h[-1]==k); x0,x1,z0,z1,y=H[:5]; mx,mz=(x0+x1)/2,(z0+z1)/2
    area((mx,y-.4,mz),(mx,y-6,mz-2.5),x1-x0,z1-z0,700,LC,q); area((mx,y-3.2,mz-.6),(mx,y,mz-.6),x1-x0,(z1-z0)*.8,420,LC,q)
WC=(1,.74,.40)
for g in range(5):
    k=f'you{g}'; mz=(yz0+yz1)/2-1; xx=yx0+(g+.5)*(yx1-yx0)/5
    area((YC,-.9,mz),(YC,-7,mz-5.5),yx1-yx0,8.5,520,WC,k); area((xx,-3.0,mz),(xx,0,mz),5,8,300,WC,k)
area((YC,-1.3,YZ+2.0),(YC,-1.6,YZ),2.4,.8,120,WC,'you4')
sun=bpy.data.lights.new('m','SUN');sun.energy=3.7;sun.color=(.74,.87,1);sun.angle=.03;so=bpy.data.objects.new('m',sun);so.rotation_euler=Vector((.62,.55,-.62)).to_track_quat('-Z','Y').to_euler();S.collection.objects.link(so)
wd=bpy.data.worlds.new('w');S.world=wd;wd.use_nodes=True;bg=wd.node_tree.nodes['Background'];bg.inputs[0].default_value=(*lin('#5b86a6'),1);bg.inputs[1].default_value=.62
S.render.film_transparent=True
# ---- the camera: one path from the chat window, out over the town, down to your hotel
F=LENS/36*1920
def ss(t): t=max(0,min(1,t)); return t*t*t*(t*(6*t-15)+10)
def eio(t,a=2.2): t=max(0,min(1,t)); return t**a/(t**a+(1-t)**a)
P0,P1,G0,G1,END=225,385,462,585,905
def camat(f):
    # out from the window: distance grows by the same factor each moment, so the pull never slows until it settles
    e=eio((f-P0)/(P1-P0),2.0); d0=h*F/972; d1=CH[1]+46
    d=d0*(d1/d0)**e; e2=e**1.3; sx=1330+(887-1330)*e2; sy=540+(637-540)*e2
    A=Vector((CH[0]-(sx-960)/F*d, CH[1]-d, CH[2]+(sy-540)/F*d))
    A.y+=.9*ss((f-P1+30)/(G0-P1+60))           # it never quite stops
    q=ss((f-G0)/(G1-G0)); dd=35-10.5*ss((f-G1+45)/(END-G1+60)*.94)
    if q<=0: return A
    Bc=Vector((YC-(1255-960)/F*dd, -dd, (yz0+yz1)/2+.15+(600-540)/F*dd)); return A.lerp(Bc,q)
def lamp(f,t0,n=12): return ss((f-t0)/n)
LIME_AT=(343,357,371); FACT_AT=(612,654,696,738,780)
def lights(f):
    for i,t in enumerate(LIME_AT): glow(f'lime{i}',lamp(f,t))
    for i,t in enumerate(FACT_AT): glow(f'you{i}',lamp(f,t,16))
c=bpy.data.cameras.new('c');c.sensor_width=36;c.lens=LENS;c.clip_start=.05;c.clip_end=400;co=bpy.data.objects.new('c',c);S.collection.objects.link(co);S.camera=co;co.rotation_euler=(math.pi/2,0,0)
S.render.fps=30;S.render.use_motion_blur=True;S.render.motion_blur_shutter=.4;S.render.use_persistent_data=True;S.cycles.denoising_input_passes='RGB_ALBEDO_NORMAL';S.cycles.adaptive_threshold=.03
S.render.image_settings.file_format='PNG';S.render.image_settings.compression=20
# GNOPT speed settings
import os
O=os.environ.get('OPT','')
if 'b' in O: S.cycles.max_bounces=2;S.cycles.diffuse_bounces=1;S.cycles.glossy_bounces=2;S.cycles.transmission_bounces=0;S.cycles.transparent_max_bounces=2
if 'n' in O:
    for M in bpy.data.materials:
        for n in M.node_tree.nodes:
            if n.type=='TEX_NOISE': n.inputs['Detail'].default_value=min(3,n.inputs['Detail'].default_value)
if 'm' in O: S.render.use_motion_blur=False
if 't' in O: S.cycles.adaptive_threshold=.08
if 'd' in O: S.cycles.use_denoising=False
a0=[int(v) for v in frames.split(':')]; todo=range(*a0) if len(a0)>1 else a0
if ',' in frames: pass
for f in sorted({g for t in todo for g in (t-1,t,t+1)}):
    co.location=camat(f); co.keyframe_insert('location',frame=f)
import time,json
if out=='proj':   # where things sit on screen, for the words laid over the picture
    o=[]
    for f in todo:
        C=camat(f); o.append([f]+[round(v,2) for p in ((yx0,yz1,0),(yx1,yz0,0),(YC,yz1,0),(CH[0]-w/2,CH[2]+h/2,CH[1]),(CH[0]+w/2,CH[2]-h/2,CH[1])) for v in proj(p[0],p[1],p[2],C)])
    json.dump(o,open('/dev/shm/gn3d/f1proj.json','w')); sys.exit()
import os
for f in todo:
    p=f'{out}/{f:04d}.png'
    if os.path.exists(p): continue
    t=time.time(); lights(f); S.frame_set(f); S.render.filepath=p; bpy.ops.render.render(write_still=True); print('F',f,round(time.time()-t,2),flush=True)
