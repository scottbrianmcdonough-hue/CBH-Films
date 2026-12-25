import cv2,numpy as np,sys
# makes the two layers: the photo with crisp depth edges, and what is behind things
SW,SH=2880,1620
def prep(n,rad=130,thr=.035,grow=0):
    im=cv2.imread(n+'.jpg');d=cv2.resize(np.load(n+'.npy'),(SW,SH),interpolation=1);k=np.ones((3,3),'u1')
    # snap the blurred edges to the near or far side
    lo=cv2.erode(d,k,iterations=6);hi=cv2.dilate(d,k,iterations=6);e=(hi-lo)>thr;near=(d-lo)>(hi-d)*.65;s=np.where(e,np.where(near,hi,lo),d);s=cv2.medianBlur(s.astype('f4'),5);s=np.where(e,s,d)
    if grow:   # an object keeps its own outline: grow it a little over the fringe, with a smooth edge
        up=cv2.dilate(s,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*grow+1,)*2));up=cv2.medianBlur(up.astype('f4'),5);g=(up-s)>thr;s=np.where(g,up,s).astype('f4')
    # far layer: pull the background in under anything nearer
    q=4;sm=cv2.resize(s,(SW//q,SH//q),interpolation=0);el=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*(rad//q)+1,)*2);far=cv2.erode(sm,el);far=cv2.dilate(far,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*(rad//q)-3,)*2));cov=(sm-far)>thr
    far=np.where(cov,0,sm).astype('f4');W=(~cov).astype('f4')
    acc=np.zeros_like(far);ww=np.zeros_like(far)
    for sg in(3,8,20,50):
        a=cv2.GaussianBlur(far*W,(0,0),sg);b=cv2.GaussianBlur(W,(0,0),sg);g=np.clip(b*3,0,1)*(1-ww);acc+=np.where(b>1e-4,a/np.maximum(b,1e-4),0)*g;ww+=g
    fb=np.where(cov,np.minimum(acc/np.maximum(ww,1e-4),sm-thr*.5),sm).astype('f4');fb=np.maximum(fb,0)
    big=cv2.dilate(cov.astype('u1'),k,iterations=1 if grow else 5);small=cv2.resize(im,(SW//q,SH//q),interpolation=3).astype('f4');w=(1-big).astype('f4');acc=np.zeros_like(small);ww=np.zeros_like(w)
    fd=np.where(cov,fb,sm)
    for sg in(2.5,6,14,32,70):   # nearest colours first, wider ones only where nothing is close
        a=cv2.GaussianBlur(small*w[...,None],(0,0),sg);b=cv2.GaussianBlur(w,(0,0),sg);g=np.clip(b*4,0,1)*(1-ww);acc+=a/np.maximum(b,1e-4)[...,None]*g[...,None];ww+=g
    fill=acc/np.maximum(ww,1e-4)[...,None];tel=cv2.inpaint(small.astype('u1'),big,5,cv2.INPAINT_TELEA).astype('f4');fill=.75*fill+.25*cv2.GaussianBlur(tel,(0,0),2);m=cv2.GaussianBlur(big.astype('f4'),(0,0),1.2)[...,None];bg=small*(1-m)+fill*m
    # carry the real texture on into the gap: mirror it across the nearest visible edge
    from scipy.ndimage import distance_transform_edt as edt
    hh,ww2=sm.shape;_,(iy,ix)=edt(big,return_indices=True);yy,xx=np.mgrid[0:hh,0:ww2];J=np.zeros((hh,ww2,2),'f4');J[...,0]=iy;J[...,1]=ix;J=cv2.GaussianBlur(J,(0,0),3);ry=np.clip(2*J[...,0]-yy,0,hh-1);rx=np.clip(2*J[...,1]-xx,0,ww2-1)
    mir=cv2.remap(small,rx.astype('f4'),ry.astype('f4'),1);ok=(cv2.remap(big.astype('f4'),rx.astype('f4'),ry.astype('f4'),1)<.2)&(cv2.remap(sm,rx.astype('f4'),ry.astype('f4'),1)<fb+.08);ok=cv2.GaussianBlur(ok.astype('f4'),(0,0),2)[...,None]
    low=lambda a:cv2.GaussianBlur(a,(0,0),9);tx=mir-low(mir);bg=bg*(1-m)+m*(fill*(1-ok*.6)+low(mir)*ok*.6+tx*ok);bg=np.clip(bg,0,255)
    R=np.random.default_rng(1);nz=cv2.GaussianBlur(R.normal(0,1,small.shape[:2]).astype('f4'),(0,0),1.0)*9;bg=np.clip(bg+(nz*big)[...,None]*(.25+bg.mean(2,keepdims=True)/255),0,255).astype('u1')
    cv2.imwrite(n+'_bg.png',cv2.resize(bg,(1920,1080),interpolation=2));np.savez(n+'_L.npz',s=s.astype('f4'),b=cv2.resize(fb,(1440,810),interpolation=1).astype('f4'));return cov.mean()
if __name__=='__main__':
    g=int(sys.argv[1])
    for n in sys.argv[2:]:print(n,round(float(prep(n,grow=g)),3))
