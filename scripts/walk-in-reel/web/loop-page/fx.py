# fx.py   quiet real sounds under the music: the feed bending, the roses, the door, the light switch (Mixkit free sound effects)
import subprocess as p,numpy as np
sp=48000;T=871/30;N=round(T*sp)
def rd(a,f=''):return np.frombuffer(p.run(['ffmpeg','-v','error','-i',a]+(['-af',f] if f else [])+['-ar','48000','-ac','2','-f','f32le','-'],capture_output=True).stdout,'f4').reshape(-1,2)
w=rd('soul.wav');w=np.pad(w,((0,max(0,N-len(w))),(0,0)))[:N].copy();fx=np.zeros((N,2))
def put(n,t,db,a=0,d=9,i=.01,o=.1,lp=0,hp=0,rate=1,pan=0):   # file, when, loudness of its loudest tenth, part to use, fades
    f=[f'asetrate={int(48000*rate)},aresample=48000'] if rate!=1 else [];f=['aresample=48000']+f+([f'lowpass=f={lp}'] if lp else [])+([f'highpass=f={hp}'] if hp else [])
    x=rd(f'fx/{n}.mp3',','.join(f))[int(a*sp):int((a+d)*sp)].astype('f8').copy();L=len(x);e=np.minimum(1,np.arange(L)/(i*sp))*np.minimum(1,(L-np.arange(L))/(o*sp));x*=(np.sin(e*np.pi/2)**2)[:,None]
    k=max(np.sqrt((x[j:j+4800]**2).mean()) for j in range(0,max(1,L-2400),1200));x*=10**(db/20)/k;x*=[1-max(0,pan),1+min(0,pan)];s=int(t*sp);x=x[:N-s];fx[s:s+len(x)]+=x
put('2380',.33,-35,lp=5000)                                      # the first nudge
put('337',.90,-34,lp=2200,rate=.72);put('2380',.98,-33,rate=.75)  # the big push
put('1925',1.36,-25,a=.1,d=2.75,i=.5,o=1.3);put('2430',1.78,-24)  # roses push out, then burst
put('1489',1.16,-27,lp=1500)
put('193',2.33,-23,o=.8,pan=.25);put('2428',2.82,-26,pan=.2)      # the old door, and the plants it brushes past
put('167',3.55,-26,d=1.9,i=.3,o=.8,lp=3000)                      # in we go
put('2585',21.02,-21)                                            # the light
put('163',24.72,-27,d=2.6,i=.4,o=.5,lp=2500,rate=1.4);put('2380',26.72,-32,rate=.9);put('2380',28.1,-35,rate=.8,o=.3)
def lv(v):
    e=p.run(['ffmpeg','-nostats','-f','f32le','-ar','48000','-ac','2','-i','-','-af','ebur128=peak=true:framelog=quiet','-f','null','-'],input=v.astype('f4').tobytes(),capture_output=True).stderr.decode();return [float(l.split()[1]) for l in e.split('\n') if l.strip().startswith(('I:','Peak:'))]
fx=np.tanh(fx/.20)*.20;m=w+fx;I,P=lv(m);g=10**(min(-15.5-I,-1.5-P)/20);m*=g;print('loud',lv(m))
p.run(['ffmpeg','-v','error','-y','-f','f32le','-ar','48000','-ac','2','-i','-','soul_fx.wav'],input=m.astype('f4').tobytes())
H=sp//2;q=np.concatenate([m[-H:],m,m[:H]]);p.run(['ffmpeg','-v','error','-y','-f','f32le','-ar','48000','-ac','2','-i','-','-b:a','192k','site/soul.mp3'],input=q.astype('f4').tobytes())
d=lambda v,t,e:20*np.log10(np.sqrt((v[int(t*sp):int((t+e)*sp)]**2).mean())+1e-6)
for a,b in((0,5.4),(7,8),(20.8,21.6),(24.8,29)):print(a,' '.join(f'{d(w,t,.2):.0f}/{d(fx,t,.2):.0f}' for t in np.arange(a,b-.01,.2)))
print('join',np.abs(m[0]-m[-1]).max().round(4))
