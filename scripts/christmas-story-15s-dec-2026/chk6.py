import subprocess,numpy as np
a=np.frombuffer(subprocess.run('ffmpeg -v error -i X6.mp4 -vf scale=180:320,format=gray -f rawvideo -'.split(),capture_output=True).stdout,'u1').reshape(-1,320,180).astype(float)
d=np.abs(np.diff(a,axis=0)).mean((1,2));print(len(a),'frames; biggest changes',[(int(i)+1,round(d[i],2)) for i in np.argsort(-d)[:6]])
print('jumps',[(i+1,round(d[i],2)) for i in range(3,len(d)-3) if d[i]>1.6*np.median(d[i-3:i+4])+.35])
p=np.frombuffer(subprocess.run('ffmpeg -v error -i X6.mp4 -ac 1 -ar 22050 -f f32le -'.split(),capture_output=True).stdout,'f4');e=[20*np.log10(np.sqrt(np.mean(p[int(t*22050):int((t+.05)*22050)]**2))+1e-6) for t in np.arange(9.2,9.9,.05)];print('music 9.2s to 9.9s',[int(v) for v in e])
