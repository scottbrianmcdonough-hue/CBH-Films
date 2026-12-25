import cv2,sys,numpy as np
cv2.setNumThreads(1);c=cv2.VideoCapture(sys.argv[1]);p=None;d=[]
while 1:
    ok,f=c.read()
    if not ok:break
    g=cv2.resize(f[::4,::4],(108,192),interpolation=3).astype('f4');d.append(0 if p is None else abs(g-p).mean());p=g
d=np.array(d);print(len(d),[(int(i),round(float(d[i]),1)) for i in np.argsort(-d)[:14]])
