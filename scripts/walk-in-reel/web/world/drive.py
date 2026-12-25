# run after cut.py: paints out the right-hand kerb, so the drive runs clear up to the rose wall
from PIL import Image
import numpy as np
p='site/img/house.webp';i=Image.open(p);a=np.asarray(i.convert('RGBA')).astype('f4').copy();s=1920+960;y0=1080+30
x=np.arange(s,a.shape[1]);m=np.clip((np.arange(y0,a.shape[0])-y0)/14,0,1)[:,None,None]
a[y0:,x]=a[y0:,x]*(1-m)+a[y0:,2*s-x]*m
Image.fromarray(a.round().astype('u1')).save(p,quality=90,method=5)
