# spot.py hotel a:b|list outdir : the weekly spotlight. The door opens on one hotel, then its own footage, cut to the beat.
from three import *
C=json.load(open('spots.json'))[sys.argv[1]] if __name__=='__main__' else None;UU={};TH={'pool-4s':2.2}   # some clips also have half repeats
def uniq(c):   # the clip without its repeated frames
    if c not in UU:
        j=f'rw/{c}.uniq.json'
        if not os.path.exists(j):
            L=sorted(glob.glob(f'rw/{c}-*.jpg'));p=None;u=[]
            for q in L:
                g=cv2.resize(cv2.imread(q),(270,480),interpolation=3).astype('f4')
                if p is None or abs(g-p).mean()>TH.get(c,.45):u.append(q)
                p=g
            json.dump(u,open(j+str(os.getpid()),'w'));os.replace(j+str(os.getpid()),j)
        UU[c]=json.load(open(j))
    return UU[c]
def shot(c,k,n,s0):   # frame k of n; slowed a touch with in between frames when the clip is short
    u=uniq(c)[s0:];r=min(1.,(len(u)-1)/float(max(1,n-1)));x=k*r;i=int(x);t=x-i;a=cv2.imread(u[min(i,len(u)-1)]).astype('f4')
    if t<.02 or i+1>=len(u):return a
    b=cv2.imread(u[i+1]).astype('f4')
    if abs(a-b).mean()>25:return a if t<.5 else b
    ga,gb=[cv2.resize(cv2.cvtColor(v.astype('u1'),cv2.COLOR_BGR2GRAY),(540,960),interpolation=3) for v in(a,b)];D=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
    f1,f2=[cv2.resize(D.calc(p,q,None),(W,H))*2 for p,q in((ga,gb),(gb,ga))];X,Y=np.meshgrid(np.arange(W,dtype='f4'),np.arange(H,dtype='f4'))
    w=lambda im,fl,s:cv2.remap(im,X-fl[...,0]*s,Y-fl[...,1]*s,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    return w(a,f1,t)*(1-t)+w(b,f2,1-t)*t
def frame(f):
    op=C['open'];d=C['door'];zl=1+.04*min(f,op+44)/44.
    if f<op:img=over(np.zeros((H,W,3),'f4'),lay(f'{d}/{f:04d}.png',zl,(.5,.42),0))
    else:
        c,a,b,s0,ln,ty=(next(s for s in C['shots'] if s[1]<=f<s[2])+[1400])[:6];img=zoom(shot(c,f-a,b-a,s0),1.0+.035*(f-a)/float(b-a),(.5,.5))
        if f<op+46:q=E((f-op)/44.);img*=.5+.5*q;img=over(img,lay(f'{d}/{min(f,89):04d}.png',zl+.22*q,(.5,.42),0))
        if ln:
            st=a+4 if a>op else op+36;v=E((f-st)/10.) if a==op else 1.;ty==1400 and low(img,.45*v);img*=(1-.36*v*np.exp(-((np.arange(H)-ty+30)/105.)**2))[:,None,None];say(img,f,'',ln,st-2,b-9,ty,108)
        else:
            low(img,.35);k=f-a;img*=1-.30*E(k/30.)*np.clip((760-np.arange(H))/420.,0,1)[:,None,None];cbm(img,395,210,E((k-18)/20.));say(img,f,C['caps'],C['name'],a+22,9999,1330,132);say(img,f,'',C['cta'],a+44,9999,1425,60)
    return img
if __name__=='__main__':
    fr,out=sys.argv[2:4];os.makedirs(out,exist_ok=True);cv2.setNumThreads(1)
    for f in(range(*[int(v) for v in fr.split(':')]) if ':' in fr else [int(v) for v in fr.split(',')]):
        img=frame(f);r=np.random.default_rng(f);img=img+cv2.resize(r.normal(0,1.6,(H//2,W//2)).astype('f4'),(W,H))[...,None];cv2.imwrite(f'{out}/{f:04d}.jpg',np.clip(img,0,255).astype('u1'),[1,96])
