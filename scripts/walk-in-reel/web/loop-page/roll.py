import numpy as np,subprocess as p
sp=48000;T=27.7;N=int(T*sp)
rd=lambda f:np.frombuffer(p.run(['ffmpeg','-v','error','-i',f,'-ar','48000','-ac','2','-f','f32le','-'],capture_output=True).stdout,'f4').reshape(-1,2)[:N]
z=rd('sunset.wav');X=np.fft.rfft(z.mean(1));fr=np.fft.rfftfreq(N,1/sp);X[(fr>150)]=0;b=np.fft.irfft(X,N);h=480;e=np.sqrt((b[:N//h*h].reshape(-1,h)**2).mean(1));E=np.convolve(e,np.ones(40)/40,'same')
j=max(range(1200,2000),key=lambda i:e[i:i+60].mean()-e[i-120:i].mean());print('bass returns at',j/100);beat=T/56
k=round((19.9-j/100)/beat/4)*4*beat;print('turn by',round(k,2),'drop now at',round(j/100+k,2));z=np.roll(z,int(k*sp),0)
z.astype('f4').tofile('h.f32');p.run(['ffmpeg','-v','error','-y','-f','f32le','-ar','48000','-ac','2','-i','h.f32','house.wav'])
q=np.concatenate([z[-sp//2:],z,z[:sp//2]]);p.run(['ffmpeg','-v','error','-y','-f','f32le','-ar','48000','-ac','2','-i','-','-b:a','192k','site/house.mp3'],input=q.astype('f4').tobytes())
