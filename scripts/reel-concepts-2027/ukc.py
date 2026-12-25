import cv2,numpy as np,sys
def comp(n,bg):
    b=cv2.imread(f'con/{bg}.png').astype('f4');h,w=b.shape[:2];r=cv2.resize(cv2.imread(f'con/{n}.png',-1).astype('f4'),(w,h),interpolation=2);a=r[...,3:]/255
    yy,xx=np.mgrid[0:h,0:w].astype('f4')
    if n.endswith('door'):   # light falling on the grass in front
        g=np.exp(-(((xx-.5*w)/(170+.35*np.clip(yy-1690,0,400)))**2))*np.clip((yy-1640)/60,0,1)*np.exp(-np.clip(yy-1690,0,None)/150);b=b*(1+g[...,None]*np.array([.25,.75,1.35]))
    o=b*(1-a)+r[...,:3]*a
    if n.endswith('door'):o=o+cv2.GaussianBlur(np.clip(o-205,0,None)*(a>.5),(0,0),38)*.9
    if n.endswith('cup'):
        t=np.clip((925-yy)/520,0,1);m=np.zeros((h,w),'f4')
        for x0,am,fr,ph,wd,st in((285,30,150,0,26,.5),(345,38,175,1.9,30,.6),(235,26,130,3.4,22,.4)):
            c=x0+am*np.sin(yy/fr*2.2+ph)*(.25+t);m+=st*np.exp(-((xx-c)/(wd*(.6+1.9*t)))**2)
        m=cv2.GaussianBlur(m*np.clip(t*9,0,1)*np.clip(1-t,0,1)**1.3,(0,0),7);m=np.clip(m,0,.62)[...,None];o=o*(1-m)+248*m
    return np.clip(o,0,255).astype('u1')
if __name__=='__main__':
    T=[comp(sys.argv[1]+'door','p_door'),comp(sys.argv[1]+'cup','p_cup'),cv2.resize(cv2.imread(f'con/{sys.argv[1]}radio.png'),(1080,1920),interpolation=2)]
    cv2.imwrite('/tmp/claude-0/s/529373177127/scratchpad/uk.jpg',cv2.resize(np.hstack(T),(2025,1200),interpolation=3))
