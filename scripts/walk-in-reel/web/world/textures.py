# run after cut.py and before drive.py: bark, leaves and gravel from Poly Haven, and the taller library photo
import cv2,numpy as np
from PIL import Image
P='../v2/';W=lambda n,i,q=80:cv2.imwrite(f'site/img/{n}.webp',np.clip(i,0,255).astype('u1'),[cv2.IMWRITE_WEBP_QUALITY,q])
b=cv2.resize(cv2.imread('t_tree_bark_03.jpg'),(1024,1024),interpolation=3).astype('f4');l=cv2.GaussianBlur(b,(0,0),40);W('bark',(b-l)*1.9+l*.45+42)
b=cv2.imread('t_forest_leaves_03.jpg').astype('f4');g=b.mean(2,keepdims=True);W('leaves',(b*.6+g*.4)*np.array([.85,1.12,.98])*1.12,72)
g=cv2.imread('t_gravel_floor_02.jpg').astype('f4');W('gravel',(g-g.mean((0,1)))*.55+np.array([122,126,130]),74)
# the library photo carries on above the crop, so the shelves reach the ceiling
o=cv2.imread(P+'library_o.jpg');h,w=o.shape[:2];H=int(w*9/16);y=int(max(0,min(h-H,.62*h-H/2)));top=cv2.resize(o[:y],(2400,int(y/H*1350)),interpolation=3)
r=np.asarray(Image.open('site/img/room.webp').convert('RGB'))[...,::-1];W('room',np.vstack([top,r]))
