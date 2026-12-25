# door.py   replaces the painted-out patches on the door with planks from the clean part of the same door
import cv2,numpy as np
a=cv2.imread('old/leaf_smudged.webp',-1);al=a[...,3:] if a.shape[2]==4 else None;im=a[...,:3].astype('f4');H,W=im.shape[:2];o=im.copy();rng=np.random.default_rng(4)
def ramp(lo,hi,wob):   # soft, slightly uneven join
    n=cv2.GaussianBlur(rng.normal(size=(H,W)).astype('f4'),(0,0),14);n/=abs(n).max();y=np.arange(H)[:,None]/H+n*wob;return np.clip((y-lo)/(hi-lo),0,1)[...,None].astype('f4')
# bottom: the planks just above, turned over so the lines run straight on
m=int(.825*H);low=im.copy();n=H-m;low[m:]=im[m-n:m][::-1]
k=ramp(.832,.852,.004);k[:m]=0;o=o*(1-k)+low*k
# top: clean planks from the lower half, in the shade of the roses above
top=im.copy();h=int(.27*H);src=im[int(.535*H):int(.535*H)+h];lum=cv2.GaussianBlur(cv2.cvtColor(src/255,cv2.COLOR_BGR2GRAY),(0,0),40)[...,None]
top[:h]=src*(.20/np.maximum(lum,.05))**.9*np.linspace(.42,.62,h)[:,None,None]
k=1-ramp(.185,.235,.02);k[h:]=0;o=o*(1-k)+top*k
# stray red marks
hsv=cv2.cvtColor(np.clip(o,0,255).astype('u1'),cv2.COLOR_BGR2HSV);red=((hsv[...,0]<6)|(hsv[...,0]>168))&(hsv[...,1]>120)&(hsv[...,2]>45);red=cv2.dilate(red.astype('u1')*255,np.ones((7,7)));o=cv2.inpaint(np.clip(o,0,255).astype('u1'),red,5,cv2.INPAINT_TELEA)
cv2.imwrite('site/img/leaf.webp',np.dstack([o,al]) if al is not None else o,[cv2.IMWRITE_WEBP_QUALITY,93]);cv2.imwrite('/tmp/claude-0/s/529373177127/scratchpad/leaf_new.png',o)
