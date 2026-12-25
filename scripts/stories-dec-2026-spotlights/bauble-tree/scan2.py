import cv2,sys,glob,numpy as np
from multiprocessing import Pool
cv2.setNumThreads(1)
def f(p):
    G=cv2.imread(p,cv2.IMREAD_REDUCED_GRAYSCALE_4).astype('f4');best=9;w=0
    for ax,g in((0,G[:,::4]),(1,G[::6].T)):
        s=g.std()
        for k in range(20,int(len(g)*.6)):
            v=abs(g[k:]-g[:-k]).mean()/s
            if v<best:best=v;w=k if ax==0 else -k
    return p[-8:-4],round(float(best),3),w
if __name__=='__main__':
    with Pool(4) as e:r=sorted(e.map(f,sorted(glob.glob(sys.argv[1]+'/*.jpg')),8),key=lambda x:x[1])
    for x in r[:20]:print(*x)
