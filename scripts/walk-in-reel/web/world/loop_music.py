# loop_music.py   27.7 seconds of the piano (20 bars) whose last half second melts into the bars just before its start, so it repeats without a gap
import numpy as np,subprocess as p
M='/home/user/scottbrianmcdonough-hue/cbh-films/public/hotels/ruthin-castle/autumn-piano-mastered.mp3'
x=np.frombuffer(p.run(['ffmpeg','-v','error','-i',M,'-t','40','-ar','48000','-ac','2','-f','f32le','-'],capture_output=True).stdout,'f4').reshape(-1,2)
s,n,f=int(5.66*48000),int(27.7*48000),int(.5*48000);y=x[s:s+n].copy();k=np.linspace(0,1,f)[:,None];k=k*k*(3-2*k);y[-f:]=y[-f:]*(1-k)+x[s-f:s]*k
def lufs(z):
    e=p.run(['ffmpeg','-nostats','-f','f32le','-ar','48000','-ac','2','-i','-','-af','ebur128=peak=true:framelog=quiet','-f','null','-'],input=z.astype('f4').tobytes(),capture_output=True).stderr.decode();return [float(l.split()[1]) for l in e.split('\n') if l.strip().startswith(('I:','Peak:'))]
i,pk=lufs(y);g=min(-15.5-i,-1.5-pk);y*=10**(g/20);print('before',i,pk,'gain',round(g,2),'after',lufs(y),'join step',np.abs(y[0]-y[-1]).max())
p.run(['ffmpeg','-v','error','-y','-f','f32le','-ar','48000','-ac','2','-i','-','loop.wav'],input=y.astype('f4').tobytes())
