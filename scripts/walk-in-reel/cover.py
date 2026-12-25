from walk import *
p=cv2.imread('exterior_4k.png');h=2900;w=int(h*9/16);x=int(.452*p.shape[1]-w/2);o=cv2.resize(p[p.shape[0]-h-60:p.shape[0]-60,x:x+w],(W,H),interpolation=3).astype('f4');y=1280;yy,xx=np.mgrid[0:H,0:W];d=.62*np.exp(-((yy-y)/175)**2);o=o*(1-d[...,None]);c,m=txt([('WEST YORKSHIRE','OS6',32,1200,GO),('Holdsworth House','CG6',118,1290,CR)]);o=o*(1-m[...,None])+c*m[...,None]
cv2.imwrite('/home/user/cbh-games-sandbox/dist/Weekly reels 2027/Holdsworth House cover.jpg',np.clip(o,0,255).astype('u1'),[1,95])
