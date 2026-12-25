# python3 slice.py out.json name=src.jpg:cx:cy:zfar ...   photo -> depth -> a stack of cut-outs for the page
import sys,json,cv2,numpy as np,os
sys.path.insert(0,'/home/user/stories3d/walk');M='/home/user/stories3d/walk/dyn.onnx'
import onnxruntime as ort
from scipy.ndimage import distance_transform_edt as edt
o=ort.SessionOptions();o.intra_op_num_threads=2;S=ort.InferenceSession(M,o);I=S.get_inputs()[0].name
def inf(im,L=924):
    h,w=im.shape[:2];k=L/max(h,w);hh,ww=round(h*k/14)*14,round(w*k/14)*14;x=cv2.resize(im,(ww,hh),interpolation=3)[...,::-1].astype('f4')/255;x=(x-[.485,.456,.406])/[.229,.224,.225];d=S.run(None,{I:x.transpose(2,0,1)[None].astype('f4')})[0].squeeze();return cv2.resize(d,(w,h),interpolation=2)
N=8
def cut(n,src,cx,cy,zf,flat=0,tall=0):   # flat: a wall or a hedge. Follow its gentle shape and never cut round single flowers
    N=10 if flat else 12 if tall else 8
    im=cv2.imread(src);h,w=im.shape[:2];k=2200/max(h,w)
    if k<1:im=cv2.resize(im,None,fx=k,fy=k,interpolation=3);h,w=im.shape[:2]
    d=inf(im)+inf(im[:,::-1])[:,::-1];q0=1700/max(h,w);WW,HH=int(w*q0)//4*4,int(h*q0)//4*4;im=cv2.resize(im,(WW,HH),interpolation=3);d=cv2.resize(d,(WW,HH),interpolation=1);a,b=np.percentile(d,.3),np.percentile(d,99.7);d=np.clip((d-a)/(b-a),0,1).astype('f4')
    kn=np.ones((3,3),'u1')
    if tall:   # chimneys and spires belong to the roof below them, not to the sky
        b0,b1=np.percentile(d,2),np.percentile(d,99);d=np.where(d<b0+.10*(b1-b0),cv2.dilate(d,np.ones((tall,13),'u1'),anchor=(6,0)),d).astype('f4')
    if flat:
        d=cv2.GaussianBlur(cv2.resize(d,(WW//8,HH//8),interpolation=3),(0,0),flat/8);d=(d-d.min())/(d.max()-d.min());d=cv2.resize(d,(WW,HH),interpolation=2).astype('f4').clip(0,1)
    lo=cv2.erode(d,kn,iterations=5);hi=cv2.dilate(d,kn,iterations=5);e=(hi-lo)>.05;d=np.where(e,np.where((d-lo)>(hi-d)*.6,hi,lo),d);d=cv2.medianBlur(d.astype('f4'),5)
    iz=1/zf+(1-1/zf)*d            # 1/distance, nearest = 1
    q=np.quantile(iz,np.linspace(0,1,N+1));ev=np.linspace(iz.min(),iz.max(),N+1);ed=.5*q+.5*ev
    L=[];os.makedirs('site/img',exist_ok=True)
    cv2.imwrite(f'site/img/{n}-photo.webp',cv2.resize(im,None,fx=.45,fy=.45,interpolation=3),[cv2.IMWRITE_WEBP_QUALITY,80]);cv2.imwrite(f'site/img/{n}-depth.webp',cv2.resize((d*255).astype('u1'),None,fx=.45,fy=.45),[cv2.IMWRITE_WEBP_QUALITY,80])
    for i in range(N):
        inn=(iz>=ed[i])&((iz<ed[i+1]) if i<N-1 else True);near=iz>=ed[i+1] if i<N-1 else np.zeros_like(inn)
        if inn.mean()<.004:continue
        # what is hidden behind nearer things is filled from its own surroundings
        ql=4;sm=cv2.resize(im,(WW//ql,HH//ql),interpolation=3);kp=cv2.resize(inn.astype('u1'),(WW//ql,HH//ql),interpolation=0);kp=cv2.erode(kp,kn);f=sm.astype('f4');ac=np.zeros_like(f);ww=np.zeros(kp.shape,'f4')
        for sg in(2,5,12,30,80):
            A=cv2.GaussianBlur(f*kp[...,None],(0,0),sg);B=cv2.GaussianBlur(kp.astype('f4'),(0,0),sg);g=np.clip(B*4,0,1)*(1-ww);ac+=A/np.maximum(B,1e-4)[...,None]*g[...,None];ww+=g
        fill=ac/np.maximum(ww,1e-4)[...,None];fill=np.where(ww[...,None]>.02,fill,sm)
        r=np.random.default_rng(2);fill=cv2.resize(fill.astype('f4'),(WW,HH),interpolation=2)+cv2.GaussianBlur(r.normal(0,1,(HH,WW)).astype('f4'),(0,0),1.3)[...,None]*14
        # no blurry patches: carry the real texture on, mirrored across the nearest visible edge
        if not flat:
            hw,hh=WW//2,HH//2;ih=cv2.resize(inn.astype('u1'),(hw,hh),interpolation=0);ih=cv2.erode(ih,kn,iterations=3);im2=cv2.resize(im,(hw,hh),interpolation=3).astype('f4')
            if ih.any():
                _,(iy,ix)=edt(ih==0,return_indices=True);yy,xx=np.mgrid[0:hh,0:hw];J=cv2.GaussianBlur(np.dstack([iy,ix]).astype('f4'),(0,0),4);ry=np.clip(2*J[...,0]-yy,0,hh-1).astype('f4');rx=np.clip(2*J[...,1]-xx,0,hw-1).astype('f4')
                lw=cv2.GaussianBlur(im2,(0,0),14);ww2=cv2.GaussianBlur(ih.astype('f4'),(0,0),14)[...,None];lw=cv2.GaussianBlur(im2*ih[...,None],(0,0),14)/np.maximum(ww2,1e-3)
                ok=cv2.GaussianBlur((cv2.remap(ih.astype('f4'),rx,ry,1)>.8).astype('f4'),(0,0),2)[...,None];tx=(cv2.remap(im2,rx,ry,1)-cv2.remap(lw.astype('f4'),rx,ry,1))*ok;
                if tall:tx=tx*np.clip((np.arange(hh)[:,None,None]/hh-.45)/.08,0,1)   # leave an open sky clean
                fill=fill+cv2.resize(tx.astype('f4'),(WW,HH),interpolation=2)
            # lawns, paths and floors run on underneath the next layer: there the photo itself is right
            nx=(iz>=ed[i+1])&(iz<ed[min(i+3,N)]) if i<N-1 else np.zeros_like(inn);j=((inn|nx)&~cv2.dilate(e.astype('u1'),kn,iterations=4).astype(bool)).astype('u1');sj=cv2.resize(j,(WW//4,HH//4),interpolation=0);_,lb=cv2.connectedComponents(sj);si=cv2.resize(inn.astype('u1'),(WW//4,HH//4),interpolation=0)*sj;keep=np.isin(lb,np.unique(lb[si>0]))&(lb>0);kf=cv2.GaussianBlur(cv2.resize(keep.astype('f4'),(WW,HH),interpolation=1),(0,0),4)[...,None];fill=fill*(1-kf)+im*kf
        else:fill=im.astype('f4')
        m=cv2.GaussianBlur((inn|(iz<ed[i])).astype('f4'),(0,0),1.6)[...,None];rgb=im*m+fill*(1-m)
        if i==0:al=np.ones((HH,WW),'f4')
        else:
            R=130;ds=cv2.distanceTransform((~inn).astype('u1'),cv2.DIST_L2,5);under=near&(ds<R);al=(inn|under).astype('f4');al=cv2.GaussianBlur(al,(0,0),1.3)
            rim=np.clip((R-ds)/50,0,1);al=np.where(under,al*rim,al)
            # a little overlap on to the layer behind, so floors join up
            if flat:al=cv2.GaussianBlur((inn|under).astype('f4'),(0,0),9)
            back=np.zeros_like(inn) if flat else (iz<ed[i])&(iz>=ed[i]-(ed[i]-ed[i-1])*.35);dd=cv2.GaussianBlur(back.astype('f4'),(0,0),1.3);al=np.maximum(al,dd*np.clip((iz-(ed[i]-(ed[i]-ed[i-1])*.35))/((ed[i]-ed[i-1])*.35),0,1))
        out=np.dstack([np.clip(rgb,0,255),al*255]).astype('u1');fn=f'img/{n}-{len(L)}.webp';cv2.imwrite('site/'+fn,out,[cv2.IMWRITE_WEBP_QUALITY,78]);L.append(dict(src=fn,z=round(float(1/np.median(iz[inn])),3)))
    return dict(asp=round(WW/HH,4),fx=cx,fy=cy,layers=L)
out=json.load(open(sys.argv[1])) if os.path.exists(sys.argv[1]) else {}
for a in sys.argv[2:]:
    n,r=a.split('=');p=r.split(':');out[n]=cut(n,p[0],float(p[1]),float(p[2]),float(p[3]),float(p[4]) if len(p)>4 else 0,int(p[5]) if len(p)>5 else 0);print(n,[l['z'] for l in out[n]['layers']],flush=True)
json.dump(out,open(sys.argv[1],'w'))
