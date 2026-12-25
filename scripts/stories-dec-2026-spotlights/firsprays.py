# lifts whole side branches off the Poly Haven fir sapling (CC0): twig segments and, for each needle, its foot, tip, flat side and colour
import bpy,numpy as np,cv2,json
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from scipy.spatial import cKDTree
D='/home/user/stories3d/ph3d/fir_sapling/'
tex=cv2.imread(D+'textures/fir_sapling_twigs_diff_2k.jpg')[:,:,::-1].astype('f4')/255;tex=np.where(tex<=.04045,tex/12.92,((tex+.055)/1.055)**2.4)
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=D+'fir_sapling.gltf')
out=[]
for o in [o for o in bpy.data.objects if o.type=='MESH']:
    m=o.data;n=len(m.vertices);v=np.empty(n*3,'f4');m.vertices.foreach_get('co',v);v=v.reshape(-1,3)
    _,w=np.unique(np.round(v,5),axis=0,return_inverse=True);w=w.ravel();e=np.empty(len(m.edges)*2,'i4');m.edges.foreach_get('vertices',e);e=w[e.reshape(-1,2)]
    k=w.max()+1;nc,l=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(k,k)));lv=l[w]
    lo=np.empty(len(m.loops),'i4');m.loops.foreach_get('vertex_index',lo);uv=np.empty(len(lo)*2,'f4');m.uv_layers[0].data.foreach_get('uv',uv);uv=uv.reshape(-1,2)
    vuv=np.zeros((n,2),'f4');vuv[lo]=uv
    ls=np.empty(len(m.polygons),'i4');m.polygons.foreach_get('loop_start',ls);mi=np.empty(len(m.polygons),'i4');m.polygons.foreach_get('material_index',mi);pc=lv[lo[ls]];fc=np.bincount(pc,minlength=nc);mt=np.zeros(nc,'i4');mt[pc]=mi
    order=np.argsort(lv,kind='stable');idx=np.split(order,np.cumsum(np.bincount(lv,minlength=nc))[:-1])
    needles=[];tw=[]
    for c in range(nc):
        if mt[c]==0:continue
        p=v[idx[c]]
        if fc[c]==8:needles.append(c)
        elif fc[c]>=20:tw.append(c)
    # twig centre lines: slice the tube along its main axis
    T=[]
    for c in tw:
        p=v[idx[c]];q=p-p.mean(0);a=np.linalg.svd(q,full_matrices=False)[2][0];t=q@a
        s=np.round((t-t.min())/(np.ptp(t)+1e-9)*max(3,fc[c]//10)).astype(int);line=np.array([p[s==i].mean(0) for i in np.unique(s)])
        T.append(line)
    # foot of each twig: the end nearer to another twig or to the trunk; laterals start by the trunk's axis
    allp=np.vstack(T);own=np.repeat(np.arange(len(T)),[len(t) for t in T]);tree=cKDTree(allp);par=[-1]*len(T)
    for i,t in enumerate(T):
        r=[np.hypot(*t[0][:2]),np.hypot(*t[-1][:2])]
        d=[]
        for en in(t[0],t[-1]):
            dd,ii=tree.query(en,k=60);g=[(x,own[j]) for x,j in zip(dd,ii) if own[j]!=i];d.append(g[0] if g else(9,-1))
        if min(r)<.035:
            if r[1]<r[0]:T[i]=t[::-1]
        else:
            if d[1][0]<d[0][0]:T[i]=t[::-1];d=d[::-1]
            par[i]=int(d[0][1])
    def root(i,s=0):return i if par[i]<0 or s>8 else root(par[i],s+1)
    rt=np.array([root(i) for i in range(len(T))])
    dense=[];do=[]
    for i,t in enumerate(T):
        for a,b in zip(t[:-1],t[1:]):
            for f in np.linspace(0,1,6)[:-1]:dense.append(a+(b-a)*f);do.append(i)
    dt=cKDTree(np.array(dense));do=np.array(do);N=[]
    for c in needles:
        p=v[idx[c]];q=p-p.mean(0);u,s,vt=np.linalg.svd(q,full_matrices=False);t=q@vt[0];a=p[t<=np.quantile(t,.12)].mean(0);b=p[t>=np.quantile(t,.88)].mean(0)
        da,ia=dt.query(a);db,ib=dt.query(b)
        if db<da:a,b=b,a;ia=ib;da=db
        x=vuv[idx[c]];col=tex[np.clip(((1-x[:,1])*2047).astype(int),0,2047),np.clip((x[:,0]*2047).astype(int),0,2047)].mean(0)
        N.append((rt[do[ia]],a,b,vt[1],col,np.ptp(q@vt[1]),da))
    for r in np.unique(rt):
        if par[r]>=0:continue
        nd=[x for x in N if x[0]==r and x[6]<.02];L=T[r];ln=np.linalg.norm(L[-1]-L[0])
        if len(nd)<250 or ln<.12:continue
        d=(L[-1]-L[0])/ln;side=np.cross([0,0,1],d);side/=np.linalg.norm(side);up=np.cross(d,side);R=np.stack([side,up,d]);f=lambda p:(R@(p-L[0]))/ln
        segs=[[f(a),f(b)] for i in np.where(rt==r)[0] for a,b in zip(T[i][:-1],T[i][1:])]
        out.append(dict(tree=o.name,len=round(float(ln),3),n=[[round(float(z),3) for z in (*f(x[1]),*f(x[2]),*(R@x[3]),*x[4])] for x in nd],t=[[round(float(z),3) for z in(*a,*b)] for a,b in segs],w=float(np.median([x[5] for x in nd])/ln)))
out.sort(key=lambda s:-len(s['n']))
for i,s in enumerate(out):
    a=np.array(s['n']);print(i,s['tree'],s['len'],'needles',len(a),'twigs',len(s['t']),'width',round(s['w'],4),'needle len',round(float(np.median(np.linalg.norm(a[:,3:6]-a[:,:3],axis=1))),3),'spread',np.percentile(a[:,3],[2,98]).round(2),np.percentile(a[:,4],[2,98]).round(2),np.percentile(a[:,5],[2,98]).round(2),'col',a[:,9:].mean(0).round(3))
json.dump(out,open('/home/user/stories3d/sprays_all.json','w'),separators=(',',':'))
