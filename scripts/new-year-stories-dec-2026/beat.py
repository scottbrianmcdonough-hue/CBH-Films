import sys,librosa,numpy as np
f=sys.argv[1];y,sr=librosa.load(f'mus/{f}.mp3',sr=22050,duration=75);t,b=librosa.beat.beat_track(y=y,sr=sr,units='time')
e=[round(float(20*np.log10(np.sqrt(np.mean(y[i*sr:(i+1)*sr]**2))+1e-6))) for i in range(int(len(y)/sr))]
o=librosa.onset.onset_strength(y=y,sr=sr);T=librosa.times_like(o,sr=sr);k=np.argsort(-o)[:14];print(f,'bpm',np.round(t,1),'len',round(len(y)/sr,1),'\n lev',e,'\n beats',np.round(b[:34],2).tolist(),'\n hits',sorted(round(float(T[i]),2) for i in k))
