import cv2,numpy as np,sys
d,n=sys.argv[1],int(sys.argv[2]);L=[cv2.resize(cv2.imread(f'{d}/{f:04d}.png',-1)[...,:3],(216,384),interpolation=3).astype('f4') for f in range(n)]
r=[]
for i in range(1,n-1):
    a,b,c=[np.abs(p-q).reshape(16,24,9,24).mean((1,3)) if 0 else np.abs(p-q).mean(2).reshape(16,24,9,24).mean((1,3)) for p,q in((L[i],L[i-1]),(L[i],L[i+1]),(L[i+1],L[i-1]))]
    r.append((round(float((np.minimum(a,b)/(c+2)).max()),2),i))
print(sorted(r)[::-1][:12])
