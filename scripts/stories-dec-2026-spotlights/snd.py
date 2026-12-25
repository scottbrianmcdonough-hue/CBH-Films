import json,numpy as np,librosa,soundfile as sf,sys
from scipy.signal import resample_poly
T=json.load(open('three.json'));sr=48000
for k,v in T.items():
    if len(sys.argv)>1 and k not in sys.argv[1:]:continue
    n=int(v['end']/30*sr);y,_=librosa.load(f"mus/{v['mus']}.mp3",sr=sr,mono=False,offset=v['s'],duration=n/sr);y=np.atleast_2d(y);y=np.repeat(y,2,0) if y.shape[0]==1 else y;y=np.pad(y,((0,0),(0,max(0,n-y.shape[1]))))[:,:n]
    t=np.arange(n)/sr;y=y*np.minimum(1,t/.03)*np.clip((n/sr-t)/1.0,0,1);y*=.16/np.sqrt(np.mean(y**2))
    if k=='bell':   # a brass reception bell on each ring, made from its own overtones
        for j,f in enumerate(v['c']):
            u=t-f/30;m=u>=0;d=np.zeros(n);w=u[m]
            for r,a,dc in((1,1,1.1),(1.003,.6,1.0),(2.02,.35,.55),(2.98,.5,.42),(4.16,.28,.25),(5.43,.22,.16),(6.8,.12,.09)):d[m]+=a*np.sin(2*np.pi*1980*r*w)*np.exp(-w/dc)
            d[m]*=np.minimum(1,w/.0015);y+=d*(.075 if j<3 else .10)
    sf.write(f'snd_{k}0.wav',np.clip(y,-1,1).T,sr)
