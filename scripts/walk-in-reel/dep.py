import onnxruntime as ort,numpy as np,cv2,sys
o=ort.SessionOptions();o.intra_op_num_threads=4;s=ort.InferenceSession('dyn.onnx',o);I=s.get_inputs()[0];print(I.shape,[x.shape for x in s.get_outputs()])
def inf(im,L):
    h,w=im.shape[:2];k=L/max(h,w);hh,ww=max(14,round(h*k/14)*14),max(14,round(w*k/14)*14);x=cv2.resize(im,(ww,hh),interpolation=3)[...,::-1].astype('f4')/255;x=(x-[.485,.456,.406])/[.229,.224,.225];d=s.run(None,{I.name:x.transpose(2,0,1)[None].astype('f4')})[0].squeeze();return cv2.resize(d,(w,h),interpolation=2)
for n in sys.argv[1:]:
    im=cv2.imread(n+'.jpg');a=inf(im,924)+inf(im[:,::-1],924)[:,::-1];a=(a-a.min())/(a.max()-a.min());np.save(n+'.npy',a.astype('f4'));cv2.imwrite(n+'_d.png',(a*255).astype('u1'))
