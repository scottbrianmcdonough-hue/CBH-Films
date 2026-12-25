# words.py "making of|host" "file name"   lays the words over the clean film, with the music
import sys,subprocess,json,numpy as np,cv2;from multiprocessing import Pool
k,name=sys.argv[1:3];DG=.0012837;L=[[-1,-.5,.165,.205],[.265,.305,.425,.465],[.525,.565,.69,.735],[.93,.97,1.034,1.052],[1.039+16*DG,1.039+32*DG,1.039+78*DG,1.039+90*DG]]
def ease(a,b,x):x=min(1,max(0,(x-a)/(b-a)));return x*x*x*(x*(6*x-15)+10)
def P(u):
    E=.05;u=min(1,max(0,u));v=1/(1-E);return v*u*u/2/E if u<E else 1-v*(1-u)*(1-u)/2/E if u>1-E else v*(u-E/2)
Q=lambda f:P(f/820) if f<779 else .97368+(f-779)/820/.95
BX=json.load(open('words/boxes.json'));WD={}
def rd4(p):
    a=cv2.imread(p,-1).astype('f4');a[...,:3]*=a[...,3:]/255;return a
for n in BX:WD[n]=(rd4(f'words/{n}.png'),rd4(f'words/{n}-box.png'))
def say(im,n,o,p,dy=0):   # o how solid the words are, p how far on the box is: it snaps in from slightly larger
    if o<.002:return im
    a,b=WD[n]
    if dy:a=cv2.warpAffine(a,np.float32([[1,0,0],[0,1,dy]]),(1920,1080),flags=cv2.INTER_LINEAR)
    im=im*(1-a[...,3:]/255*o)+a[...,:3]*o
    if p>.002:
        q=1+.22*(1-p)**2;x,y,_=BX[n]
        if q>1.0005 or dy:b=cv2.warpAffine(b,np.float32([[q,0,x*(1-q)],[0,q,y*(1-q)+dy]]),(1920,1080),flags=cv2.INTER_LINEAR)
        k=o*min(1,p*1.6);im=im*(1-b[...,3:]/255*k)+b[...,:3]*k
    return im
HOOK=132   # four seconds first: a bright photo, the door opens, and you are through it
def way(h):   # which moment of the walk each frame of the opening shows
    K=[(0,597),(26,611),(44,640),(62,708),(76,745),(92,765),(120,784),(132,790)];x=[a for a,_ in K];y=[b for _,b in K];n=len(K);d=[(y[i+1]-y[i])/(x[i+1]-x[i]) for i in range(n-1)];m=[d[0]]+[2*d[i-1]*d[i]/(d[i-1]+d[i]) for i in range(1,n-1)]+[d[-1]]
    i=max(j for j in range(n-1) if h>=x[j]) if h>0 else 0;l=x[i+1]-x[i];u=(h-x[i])/l;return y[i]*(2*u**3-3*u*u+1)+l*m[i]*(u**3-2*u*u+u)+y[i+1]*(3*u*u-2*u**3)+l*m[i+1]*(u**3-u*u)
def hook(h):
    cv2.setNumThreads(1);im=cv2.imread(f'film_open/{h:04d}.jpg').astype('f4')
    im=say(im,'hook-5',1-ease(27,38,h),1);im=say(im,'hook-6',ease(66,76,h),ease(74,84,h))
    return np.clip(im+.5,0,255).astype('u1').tobytes()
PULL=(1008,1048,1090,1122)   # pull back to the four photos, wait, then dive into the roses
GAP=70;SP=(1920+GAP,1080+GAP);PH={}
def sm(a,b,x):x=min(1,max(0,(x-a)/(b-a)));return x*x*x*(x*(6*x-15)+10)
def view(f):   # scale and the point of the big sheet in the middle of the screen
    a,b=sm(PULL[0],PULL[1],f),sm(PULL[2],PULL[3]-1,f);far=.385+.010*(f-PULL[1])/40;c0=np.array([960.,540]);cm=np.array([960+SP[0]/2,540+SP[1]/2+175]);c1=np.array([960.,540+SP[1]])
    def mid(k,p,q,s0,s1):
        s=np.exp(np.log(s0)*(1-k)+np.log(s1)*k);w=(1/s-1/s0)/(1/s1-1/s0) if s0!=s1 else k;return s,p*(1-w)+q*w
    return mid(b,cm,c1,far,1.) if b>0 else mid(a,c0,cm,1.,far)
def photos(f):
    if not PH:
        rd=lambda p:cv2.imread(p).astype('f4');PH.update(plain=rd('film_plain/0000.jpg'),house=rd('film_clean/0300.jpg'),rose=rd('film_open/0000.jpg'),room=rd('film_clean/0790.jpg'))
    w=cv2.imread(f'film_ice/{min(f,1027):04d}.jpg').astype('f4');k=sm(PULL[0]+14,PULL[1]+4,f);w=w*(1-k)+PH['plain']*k
    out=np.zeros((1080,1920,3),'f4');N=1 if PULL[1]<f<PULL[2] else 14
    for j in range(N):
        s,c=view(f+(j-(N-1)/2)/N*.55 if PULL[0]<f<PULL[3]-1 else f);im=np.zeros((1080,1920,3),'f4')
        for q,p in enumerate((w,PH['house'],PH['rose'],PH['room'])):
            o=np.array([(q%2)*SP[0],(q//2)*SP[1]]);x,y=(o-c)*s+(960,540)
            if x>1920 or y>1080 or x+1920*s<0 or y+1080*s<0:continue
            if s==1 and abs(x)+abs(y)<1e-6:im=p.copy();continue
            src=p if s>.75 else cv2.GaussianBlur(p,(0,0),.42/s)
            im+=cv2.warpAffine(src,np.float32([[s,0,x+(s-1)/2],[0,s,y+(s-1)/2]]),(1920,1080),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT)
        out+=np.clip(im,0,255)/N
    out=say(out,'end',sm(PULL[1]-8,PULL[1]+4,f)*(1-sm(PULL[2]-4,PULL[2]+7,f)),sm(PULL[1]+2,PULL[1]+12,f))
    out=say(out,'hook-5',sm(PULL[3]-11,PULL[3]-2,f),sm(PULL[3]-7,PULL[3]-1,f))
    return np.clip(out+.5,0,255).astype('u1').tobytes()
def one(f):
    if f<HOOK:return hook(f)
    f-=HOOK;cv2.setNumThreads(1)
    if f>=PULL[0]:return photos(f)
    im=cv2.imread(f'film_ice/{min(f,1027):04d}.jpg').astype('f4');t=Q(f)
    for n,(a,b,c,d) in enumerate(L):
        q=ease(a,b,t);on=1 if a<0 else ease(b-.008,b+.008,t);im=say(im,f'ice-{n}',q*(1-ease(c,d,t)),on,14*(1-q))
    return np.clip(im+.5,0,255).astype('u1').tobytes()
M='/home/user/scottbrianmcdonough-hue/cbh-films/public/hotels/ruthin-castle/autumn-piano-mastered.mp3'
c=['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1920x1080','-r','30','-i','-','-ss','5.66','-i',M,'-map','0:v','-map','1:a','-af','atrim=0:41.8,asetpts=PTS-STARTPTS,loudnorm=I=-16:TP=-1.5,afade=t=in:d=0.04,afade=t=out:st=39.4:d=2.3','-ar','48000','-c:a','aac','-b:a','256k','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-crf','17','-preset','medium','-maxrate','24M','-bufsize','48M','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv','-movflags','+faststart','-t','41.8',f'out/{name}.mp4']
if __name__=='__main__':
    if len(sys.argv)>3:
        for f in map(int,sys.argv[3].split(',')):cv2.imwrite(f'words/try-{f:04d}.jpg',np.frombuffer(one(f),'u1').reshape(1080,1920,3))
        sys.exit()
    p=subprocess.Popen(c,stdin=subprocess.PIPE)
    with Pool(3) as o:
        for b in o.imap(one,range(PULL[3]+HOOK),chunksize=4):p.stdin.write(b)
    p.stdin.close();print(name,p.wait())
