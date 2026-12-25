# soul.py   Soul Funky Vibes fitted to the 27.7 second loop: the drop lands as the roses burst, the stop lands on the four photos
import subprocess as p,numpy as np,sys
M='/home/user/scottbrianmcdonough-hue/cbh-films/public/music/soundoffreedom-soul-funky-vibes-578186.mp3';sp=48000;T=27.7;N=int(T*sp);DROP=112.025;r=28/T;S=DROP-.52*r
rd=lambda a:np.frombuffer(p.run(['ffmpeg','-v','error']+a+['-ar','48000','-ac','2','-f','f32le','-'],capture_output=True).stdout,'f4').reshape(-1,2)
x=rd(['-i',M]);m=x.mean(1)
def chroma(t,d=2.):
    a=m[int(t*sp):int((t+d)*sp)];F=np.abs(np.fft.rfft(a*np.hanning(len(a))));f=np.fft.rfftfreq(len(a),1/sp);k=(f>65)&(f<1800);c=np.zeros(12);np.add.at(c,np.round(12*np.log2(f[k]/440)).astype(int)%12,F[k]**1.0);return c/np.linalg.norm(c)
best=[]
for b in range(2,13):      # after b bars of the full band, step back 14 bars so the stop comes round again
    t=DROP+2*b;s=np.mean([chroma(t+o)@chroma(t-28+o) for o in(-2,0,2)]);best.append((round(float(s),3),b))
print(sorted(best)[::-1]);b=int(sys.argv[1]) if len(sys.argv)>1 else max(best)[1]
c=int((DROP+2*b-.012)*sp);a=int(S*sp);f=int(.012*sp);g=np.linspace(0,1,f)[:,None];A=x[a:c+f].copy();B=x[c-28*sp:a+3*sp].copy()
A[-f:]=A[-f:]*np.cos(g*np.pi/2)+B[:f]*np.sin(g*np.pi/2);z=np.concatenate([x[a-sp:a],A,B[f:]])   # a second spare at each end for the stretch
y=np.frombuffer(p.run(['ffmpeg','-v','error','-f','f32le','-ar','48000','-ac','2','-i','-','-af',f'atempo={r}','-f','f32le','-'],input=z.astype('f4').tobytes(),capture_output=True).stdout,'f4').reshape(-1,2)
o=int(sp/r);w=y[o:o+N].copy();q=int(.03*sp);h=np.linspace(0,1,q)[:,None];w[-q:]=w[-q:]*np.cos(h*np.pi/2)+y[o-q:o]*np.sin(h*np.pi/2)
def lv(v):
    e=p.run(['ffmpeg','-nostats','-f','f32le','-ar','48000','-ac','2','-i','-','-af','ebur128=peak=true:framelog=quiet','-f','null','-'],input=v.astype('f4').tobytes(),capture_output=True).stderr.decode();return [float(l.split()[1]) for l in e.split('\n') if l.strip().startswith(('I:','Peak:'))]
I,P=lv(w);w=w*10**(min(-15.5-I,-1.5-P)/20);print('bars before the step',b,'speed',round(r,4),'loud',lv(w))
p.run(['ffmpeg','-v','error','-y','-f','f32le','-ar','48000','-ac','2','-i','-','soul.wav'],input=w.astype('f4').tobytes())
H=sp//2;q=np.concatenate([w[-H:],w,w[:H]]);p.run(['ffmpeg','-v','error','-y','-f','f32le','-ar','48000','-ac','2','-i','-','-b:a','192k','site/soul.mp3'],input=q.astype('f4').tobytes())
d=lambda t,e=.1:20*np.log10(np.sqrt((w[int(t*sp):int((t+e)*sp)]**2).mean())+1e-9)
print('start',[round(d(i/10)) for i in range(12)],'end',[round(d(24.7+i/10*2,.2)) for i in range(15)]);print('join',np.abs(w[0]-w[-1]).max().round(3),'usual',np.percentile(np.abs(np.diff(w[:,0])),99.9).round(3))
