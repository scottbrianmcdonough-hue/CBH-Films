# pick.py name file  finds the best 27.7 second loop in a track, nudges its speed a touch to fit, and joins the end to the start
import numpy as np,subprocess as p,sys
name,M=sys.argv[1:3];T=27.7;sr=16000;h=160;n=2048
x=np.frombuffer(p.run(['ffmpeg','-v','error','-i',M,'-t','130','-ar',str(sr),'-ac','1','-f','f32le','-'],capture_output=True).stdout,'f4')
w=np.hanning(n);S=np.array([np.abs(np.fft.rfft(x[i:i+n]*w)) for i in range(0,len(x)-n,h)]);f=np.fft.rfftfreq(n,1/sr);k=(f>80)&(f<5000)
pc=(np.round(12*np.log2(np.maximum(f,1)/440))%12).astype(int);C=np.stack([np.log1p(S[:,k&(pc==q)]).sum(1) for q in range(12)],1);C-=C.mean(1,keepdims=True);C/=np.linalg.norm(C,axis=1,keepdims=True)+1e-6
O=np.maximum(np.diff(np.log1p(30*S),axis=0),0).sum(1);O=np.append((O-O.mean())/O.std(),0);E=np.log(np.convolve((S**2).sum(1),np.ones(60)/60,'same')+1e-6)
hit=np.array([O[max(0,i-2):i+3].max() for i in range(len(O))]);best=[]
for L in range(2690,2851,1):
    N=len(O)-L-10
    a=np.convolve((C[:N]*C[L:L+N]).sum(1),np.ones(300)/300,'same');b=np.convolve(np.clip(O[:N],-2,4)*np.clip(O[L:L+N],-2,4),np.ones(300)/300,'same')
    q=a*2+b+.25*np.minimum(hit[:N],4)+.25*np.minimum(hit[L:L+N],4)-.5*np.abs(E[:N]-E[L:L+N])
    q[:200]=-9;q[-160:]=-9;i=int(q.argmax());best.append((q[i],i,L,a[i],b[i]))
best.sort(reverse=True);q,i,L,a,b=best[0];i=max(range(i-5,i+6),key=lambda j:O[j]);s=i/100+n/2/sr-.02;L/=100;r=L/T
print(name,'start',round(s,2),'length',L,'speed',round(r,4),'match',round(float(a),2),round(float(b),2))
sp=48000;y=np.frombuffer(p.run(['ffmpeg','-v','error','-i',M,'-ss',str(s-1),'-t',str(L+3),'-af',f'atempo={r}','-ar','48000','-ac','2','-f','f32le','-'],capture_output=True).stdout,'f4').reshape(-1,2)
o=int(1/r*sp);N=int(T*sp);z=y[o:o+N].copy();c=int(.12*sp);g=np.linspace(0,1,c)[:,None];z[-c:]=z[-c:]*np.cos(g*np.pi/2)+y[o-c:o]*np.sin(g*np.pi/2)
def m(v):
    e=p.run(['ffmpeg','-nostats','-f','f32le','-ar','48000','-ac','2','-i','-','-af','ebur128=peak=true:framelog=quiet','-f','null','-'],input=v.astype('f4').tobytes(),capture_output=True).stderr.decode();return [float(l.split()[1]) for l in e.split('\n') if l.strip().startswith(('I:','Peak:'))]
I,P=m(z);z*=10**(min(-15.5-I,-1.5-P)/20);print('  loud',m(z),'seconds',len(z)/sp)
p.run(['ffmpeg','-v','error','-y','-f','f32le','-ar','48000','-ac','2','-i','-',f'{name}.wav'],input=z.astype('f4').tobytes())
