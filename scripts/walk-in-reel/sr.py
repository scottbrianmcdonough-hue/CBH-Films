import zipfile,pickle,numpy as np,onnx,onnxruntime as ort,cv2,sys,os
from onnx import helper as H,numpy_helper as NH,TensorProto as TP
z=zipfile.ZipFile('gen.pth');root=[n for n in z.namelist() if n.endswith('data.pkl')][0][:-8]
class St:  # weights only: anything but plain float storage is refused
    pass
class U(pickle.Unpickler):
    def find_class(s,m,n):
        if (m,n)==('collections','OrderedDict'):
            import collections;return collections.OrderedDict
        if n in('FloatStorage','HalfStorage'):return {'FloatStorage':'<f4','HalfStorage':'<f2'}[n]
        if (m,n)==('torch._utils','_rebuild_tensor_v2'):
            def f(st,off,size,stride,*a):
                k=int(np.prod(size));return st[off:off+k].reshape(size).astype('f4')
            return f
        raise pickle.UnpicklingError(m+n)
    def persistent_load(s,p):return np.frombuffer(z.read(root+'data/'+p[2]),p[1])
d=U(z.open(root+'data.pkl')).load();d=d.get('params',d.get('params_ema',d));idx=sorted({int(k.split('.')[1]) for k in d});I=[];N=[];x='x'
for i in idx:
    w=d[f'body.{i}.weight'];I.append(NH.from_array(w.copy() if w.ndim>1 else w.reshape(-1,1,1).copy(),f'w{i}'))
    if w.ndim==4:I.append(NH.from_array(d[f'body.{i}.bias'].copy(),f'b{i}'));N.append(H.make_node('Conv',[x,f'w{i}',f'b{i}'],[f'o{i}'],pads=[1]*4))
    else:N.append(H.make_node('PRelu',[x,f'w{i}'],[f'o{i}']))
    x=f'o{i}'
N+=[H.make_node('DepthToSpace',[x],['ps'],blocksize=4,mode='CRD')];I.append(NH.from_array(np.array([1,1,4,4],'f4'),'sc'));N+=[H.make_node('Resize',['x','','sc'],['up'],mode='nearest',coordinate_transformation_mode='asymmetric',nearest_mode='floor'),H.make_node('Add',['ps','up'],['y'])]
m=H.make_model(H.make_graph(N,'g',[H.make_tensor_value_info('x',TP.FLOAT,[1,3,None,None])],[H.make_tensor_value_info('y',TP.FLOAT,[1,3,None,None])],I),opset_imports=[H.make_opsetid('',16)]);m.ir_version=8
o=ort.SessionOptions();o.intra_op_num_threads=int(os.environ.get('NT','4'));s=ort.InferenceSession(m.SerializeToString(),o)
def up(im):
    h,w=im.shape[:2];O=np.zeros((h*4,w*4,3),'f4');P=16;T=360
    for y in range(0,h,T):
        for a in range(0,w,T):
            y0,y1,a0,a1=max(0,y-P),min(h,y+T+P),max(0,a-P),min(w,a+T+P);r=s.run(None,{'x':(im[y0:y1,a0:a1,::-1].transpose(2,0,1)[None]/255).astype('f4')})[0][0].transpose(1,2,0)[...,::-1];ye,ae=min(h,y+T),min(w,a+T);O[y*4:ye*4,a*4:ae*4]=r[(y-y0)*4:(ye-y0)*4,(a-a0)*4:(ae-a0)*4]
    return (O.clip(0,1)*255).round().astype('u1')
if __name__=='__main__':
    for n in sys.argv[1:]:
        im=cv2.imread(n+'.jpg');u=up(im);b=cv2.resize(im,(u.shape[1],u.shape[0]),interpolation=2);u=cv2.addWeighted(u,.8,b,.2,0);cv2.imwrite(n+'_4k.png',cv2.resize(u,None,fx=.75,fy=.75,interpolation=3),[1,1]);print(n,u.shape,flush=True)
