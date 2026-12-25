# python3 shape.py: each photo's distances as one smooth surface (193 x 109 points), plus the photo for the page
import cv2,numpy as np,json,base64
SC=dict(trees=(.482,.60,9.,1.7,26,0),manor=(.50,.52,10.,.95,16,0),door=(.66,.50,1.6,.27,0,0),library=(.52,.55,2.6,.29,44,.16));out=[]
for n,(u,v,zf,far,sg,sq) in SC.items():
    d=cv2.resize(np.load(f'v2/{n}.npy').astype('f4'),(960,540),interpolation=3)
    if n=='manor':d=np.maximum(d,.125)   # the sky hangs just behind the house, so chimneys and gables stand straight
    if sq:d=d/(d+sq)
    if sg:d=cv2.GaussianBlur(cv2.copyMakeBorder(d,150,150,150,150,cv2.BORDER_REPLICATE),(0,0),sg)[150:-150,150:-150]
    d=(d-d.min())/(d.max()-d.min());yy,xx=np.mgrid[0:109,0:193].astype('f4');g=cv2.remap(d,xx*959/192,yy*539/108,1)
    im=cv2.imread(f'v2/{n}_4k.png');cv2.imwrite(f'site2/img/{n}.webp',cv2.resize(im,(2400,1350),interpolation=3),[cv2.IMWRITE_WEBP_QUALITY,80])
    out.append(dict(n=n,u=u,v=v,g0=1/zf,far=far,d=base64.b64encode((g*65535).round().astype('<u2').tobytes()).decode()))
    if n=='library':cv2.imwrite('site2/img/library-depth.webp',cv2.resize((cv2.resize(np.load('v2/library.npy').astype('f4'),(960,540),interpolation=3)**.5*255).astype('u1'),(960,540)),[cv2.IMWRITE_WEBP_QUALITY,82])
json.dump(out,open('shapes.json','w'))
