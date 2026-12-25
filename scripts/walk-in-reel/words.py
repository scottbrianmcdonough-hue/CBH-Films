# puts the first two lines on, over the clean frames, and gathers the film in one folder
import os,sys,cv2,shutil;import walk as w;from walk import *
os.makedirs('film',exist_ok=True);miss=[]
for f in range(615):
    p=next((q for q in(f'out4/{f:04d}.jpg',f'out3/{f:04d}.jpg',f'out2/{f:04d}.jpg',f'out1/{f:04d}.jpg') if os.path.exists(q)),None)
    if not p:miss.append(f);continue
    if f<46 or 84<=f<178:
        o=cv2.imread(p).astype('f4')
        if f<46:o=lay(o,TX.setdefault('one',txt([(OPEN,'CG6',92,1340,CR)])),1-float(sm(28,44,f)))
        else:
            # a gentle dip in the light behind the line, then the line itself, growing only a little as you near the house
            a=float(sm(84,102,f))*(1-float(sm(152,172,f)));g=float(np.clip((f-84)/90,0,1));k=1+.10*g;y=1318+70*g
            c,m=TX.setdefault('ln',txt([(LINE,'CG6',104,H/2,CR)]));M=np.array([[k,0,W/2*(1-k)],[0,k,y-k*H/2]],'f4');m=cv2.warpAffine(m,M,(W,H),flags=2)*a
            yy,xx=np.mgrid[0:H,0:W];d=.40*a*np.exp(-((yy-y)/150)**2)*np.exp(-((xx-W/2)/560)**4);d=np.clip(d+cv2.GaussianBlur(m,(0,0),7)*.45+cv2.GaussianBlur(m,(0,0),24)*.5,0,.68);o=o*(1-d[...,None]);o=o*(1-m[...,None])+np.array(CR[::-1],'f4')*m[...,None]
        cv2.imwrite(f'film/{f:04d}.jpg',np.clip(o,0,255).astype('u1'),[1,97])
    else:shutil.copy(p,f'film/{f:04d}.jpg')
print('missing',len(miss),miss[:12])
