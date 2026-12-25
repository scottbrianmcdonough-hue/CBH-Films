# join.py   the cinematic track cut by the bar, then every loop saved with a little of itself either side so the page can repeat it with no gap
import numpy as np,subprocess as p
T,sp=27.7,48000;N=int(T*sp);M='/home/user/scottbrianmcdonough-hue/cbh-films/public/music/mixkit-driving-ambition-32.mp3'
bar=4*60/99.4;s=38.60-bar-.015;L=12*bar;r=L/T   # the big hit lands as you arrive in the library, 2.3 seconds in
rd=lambda a:np.frombuffer(p.run(['ffmpeg','-v','error']+a+['-ar','48000','-ac','2','-f','f32le','-'],capture_output=True).stdout,'f4').reshape(-1,2)
y=rd(['-i',M,'-ss',str(s-1),'-t',str(L+3),'-af',f'atempo={r}']);o=int(sp/r);z=y[o:o+N].copy();c=int(.12*sp);g=np.linspace(0,1,c)[:,None];z[-c:]=z[-c:]*np.cos(g*np.pi/2)+y[o-c:o]*np.sin(g*np.pi/2)
def m(v):
    e=p.run(['ffmpeg','-nostats','-f','f32le','-ar','48000','-ac','2','-i','-','-af','ebur128=peak=true:framelog=quiet','-f','null','-'],input=v.astype('f4').tobytes(),capture_output=True).stderr.decode();return [float(l.split()[1]) for l in e.split('\n') if l.strip().startswith(('I:','Peak:'))]
I,P=m(z);z=z*10**(min(-15.5-I,-1.5-P)/20);print('speed',round(r,3),'loud',m(z))
p.run(['ffmpeg','-v','error','-y','-f','f32le','-ar','48000','-ac','2','-i','-','cinematic.wav'],input=z.astype('f4').tobytes())
for n,f in dict(piano='../v3/loop.wav',cinematic='cinematic.wav',house='sunset.wav',soul='retro.wav').items():
    z=rd(['-i',f])[:N];h=sp//2;q=np.concatenate([z[-h:],z,z[:h]]);p.run(['ffmpeg','-v','error','-y','-f','f32le','-ar','48000','-ac','2','-i','-','-b:a','192k',f'site/{n}.mp3'],input=q.astype('f4').tobytes())
    e=[round(float(20*np.log10(np.sqrt((z[int(i*sp*.5):int((i+1)*sp*.5)]**2).mean())+1e-9)),0) for i in range(0,55,2)];w=np.concatenate([z[-960:],z[:960]]);print(n,len(z)/sp,'step at join',np.abs(z[0]-z[-1]).max().round(3),'usual',np.percentile(np.abs(np.diff(z[:,0])),99.9).round(3),e)
