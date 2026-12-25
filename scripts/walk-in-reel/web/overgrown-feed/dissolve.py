# dissolve.py   the library melts into the woods over 14 frames instead of a hard cut
import cv2,numpy as np
L=cv2.imread('feed/last.jpg').astype('f4');H,W=L.shape[:2]
for i in range(14):
    f=138+i;x=(i+1)/15;k=x*x*(3-2*x);s=1+.0009*(i+1);a=cv2.warpAffine(L,np.float32([[s,0,(1-s)*W/2],[0,s,(1-s)*H/2]]),(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    b=cv2.imread(f'old/plain_cut/{f:04d}.jpg').astype('f4');cv2.imwrite(f'feed_plain/{f:04d}.jpg',np.clip(a*(1-k)+b*k+.5,0,255).astype('u1'),[1,97])
