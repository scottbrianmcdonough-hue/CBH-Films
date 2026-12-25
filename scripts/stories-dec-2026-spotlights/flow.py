import cv2,glob,sys,numpy as np
L=sorted(glob.glob(f'fx/{sys.argv[1]}-*.jpg'));p=None;d=[(0,0)]
for q in L:
    g=cv2.resize(cv2.imread(q,0),(540,960),interpolation=3)
    if p is not None:
        a=cv2.goodFeaturesToTrack(p,400,.01,8);b,s,_=cv2.calcOpticalFlowPyrLK(p,g,a,None);m=(b-a)[s==1].reshape(-1,2);d.append(tuple(np.median(m,0)*2))
    p=g
print(sys.argv[1],len(L));d=np.array(d)
for i in range(0,len(L),12):print(i+1,*(f'{x:.1f},{y:.1f}' for x,y in d[i:i+12]))
