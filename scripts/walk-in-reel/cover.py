from walk import *
o=cv2.imread('out1/0092.jpg').astype('f4');y=1280;yy,xx=np.mgrid[0:H,0:W];d=.62*np.exp(-((yy-y)/175)**2);o=o*(1-d[...,None]);c,m=txt([('WEST YORKSHIRE','OS6',32,1200,GO),('Holdsworth House','CG6',118,1290,CR)]);o=o*(1-m[...,None])+c*m[...,None]
cv2.imwrite('/home/user/cbh-games-sandbox/dist/Weekly reels 2027/Holdsworth House cover.jpg',np.clip(o,0,255).astype('u1'),[1,95])
