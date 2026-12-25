import cv2,sys,glob,numpy as np
from concurrent.futures import ThreadPoolExecutor as P
cv2.setNumThreads(1)
def t(p):
    g=cv2.imread(p,cv2.IMREAD_REDUCED_GRAYSCALE_2)
    if g is None:return p,9,0
    g=g.astype('f4');best=9
    for d in range(180,200):best=min(best,np.abs(g[d:]-g[:-d]).mean())
    return p,best,g.std()
with P(4) as e:r=list(e.map(t,sorted(glob.glob(sys.argv[1]+'/*'))))
v=np.array([x[1] for x in r]);s=np.array([x[2] for x in r]);b=[int(''.join(c for c in x[0].split('/')[-1] if c.isdigit())) for x in r if x[1]<.06*x[2]]
print(len(r),'bad',len(b),b);print(np.round(np.sort(v/s)[200:420:12],2));open('/tmp/claude-0/s/529373177127/scratchpad/bad.txt','w').write(','.join(map(str,b)))
