# mixer.py   sound for "somewhere warm": typing, a tune on a laptop that opens up with the sun, sand, sea   (Mixkit free music 529 and sound effects)
import subprocess as p,numpy as np
sp=48000;T=15.;N=int(T*sp);tt=np.arange(N)/sp
def rd(a,f=''):return np.frombuffer(p.run(['ffmpeg','-v','error','-i',a]+(['-af',f] if f else [])+['-ar','48000','-ac','2','-f','f32le','-'],capture_output=True).stdout,'f4').reshape(-1,2).astype('f8')
env=lambda ks:np.interp(tt,[k[0] for k in ks],[k[1] for k in ks])[:,None];s2=lambda a:np.sin(np.clip(a,0,1)*np.pi/2)**2
F='/home/user/walk-demo/loop/fx/';fx=np.zeros((N,2))
def put(f,t,db,a=0,d=9,i=.005,o=.08,lp=0,hp=0,rate=1,pan=0):
    q=(['aresample=48000',f'asetrate={int(48000*rate)}','aresample=48000'] if rate!=1 else [])+([f'lowpass=f={lp}'] if lp else [])+([f'highpass=f={hp}'] if hp else []);x=rd(f,','.join(q))[int(a*sp):int((a+d)*sp)].copy();L=len(x);x*=(s2(np.arange(L)/(i*sp))*s2((L-np.arange(L))/(o*sp)))[:,None]
    k=max(np.sqrt((x[j:j+2400]**2).mean()) for j in range(0,max(1,L-1200),600));x*=10**(db/20)/k;x*=[1-max(0,pan),1+min(0,pan)];s=int(t*sp);x=x[:N-s];fx[s:s+len(x)]+=x
# the tune: small and thin on the page, full on the beach, washed out by the last wave
A0=6.95;mu=lambda f:rd('snd/m529.mp3',f)[int(A0*sp):int(A0*sp)+N]
thin=mu('highpass=f=420,lowpass=f=2600,pan=stereo|c0=.5*c0+.5*c1|c1=.5*c0+.5*c1');full=mu('');deep=mu('lowpass=f=500')
op=s2((tt-3.75)/.9)[:,None];un=s2((tt-11.0)/.55)[:,None]
m=thin*.55*(1-op)*env([(0,0),(.25,0),(1.2,1)])+full*op*(1-un)+deep*un*env([(11.0,1),(12.3,.9),(13.6,0)])
rng=np.random.default_rng(5);Q='somewhere warm';g=(1.5-.35)/len(Q)
for i,c in enumerate(Q):put(f"snd/{'2541' if i%3==1 else '2542'}.mp3",.35+i*g-.02,-25+rng.uniform(-3,1)+(2 if c==' ' else 0),rate=rng.uniform(.92,1.1)*(.82 if c==' ' else 1),pan=rng.uniform(-.25,.25))
put('snd/2542.mp3',1.68,-20,rate=.85)                                                     # enter
sea=rd('snd/1195.mp3')[int(3.5*sp):int(3.5*sp)+N];sea/=np.sqrt((sea**2).mean())
hiss=rd('snd/1195.mp3','highpass=f=3200')[int(18*sp):];hiss=np.resize(hiss,(N,2));hiss/=np.sqrt((hiss**2).mean())
fx+=hiss*env([(4.25,0),(4.7,.030),(5.9,.034),(6.6,0)])                                      # sand running down the page
put(F+'2380.mp3',5.65,-30,rate=.7,o=.3)
for j in range(4):t=5.55+.13*j;put(F+'2380.mp3',t+.1,-31,rate=.95+.08*j,o=.2,pan=-.3+.2*j);put(F+'1489.mp3',t+1.10,-21-(j<3),lp=800,rate=.62+.05*j,pan=-.3+.2*j)   # w a r m thud into the sand
for i in range(9):t=6.12+.09*i;put('snd/2542.mp3',t+1.17,-25+(i==8)*3,lp=2600,rate=.55+.035*i,pan=-.4+.1*i)                        # s o m e w h e r e tap down on top
put(F+'1489.mp3',8.07,-22,lp=700,rate=.6)
put('snd/1202.mp3',9.72,-24,i=.08,o=.9,rate=1.05);put('snd/1202.mp3',10.72,-15.5,i=.28,o=1.1,rate=.85);put(F+'1489.mp3',11.0,-18,lp=500,rate=.5)      # the wave reaches the sign, then hits it
fx+=sea*env([(5.6,0),(7.8,.045),(9.6,.055),(10.5,.085),(11.05,.19),(11.5,.16),(12.2,.19),(12.8,.14),(13.7,.05),(14.5,0)])
def lv(v):
    e=p.run(['ffmpeg','-nostats','-f','f32le','-ar','48000','-ac','2','-i','-','-af','ebur128=peak=true:framelog=quiet','-f','null','-'],input=v.astype('f4').tobytes(),capture_output=True).stderr.decode();return [float(l.split()[1]) for l in e.split('\n') if l.strip().startswith(('I:','Peak:'))]
m*=10**(-19/20)/np.sqrt((full**2).mean());x=m+fx;x*=10**((-15.5-lv(x)[0])/20);x=np.tanh(x/.72)*.72;x*=10**((-15.5-lv(x)[0])/20);print('loudness, peak',lv(x))
p.run(['ffmpeg','-v','error','-y','-f','f32le','-ar','48000','-ac','2','-i','-','snd/mix.wav'],input=x.astype('f4').tobytes())
d=lambda v,t:20*np.log10(np.sqrt((v[int(t*sp):int((t+.5)*sp)]**2).mean())+1e-5)
print('  '.join(f'{t:.1f}:{d(m,t):.0f}/{d(fx,t):.0f}' for t in np.arange(0,15,.5)),'\nends',abs(x[0]).max().round(4),abs(x[-1]).max().round(4))
