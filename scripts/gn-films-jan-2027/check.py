#!/usr/bin/env python3
"""check.py film.mp4: frame to frame change, to find jumps (jerks, flashes) and dead time"""
import sys,subprocess,numpy as np
f=sys.argv[1]; w,h=(192,108) if len(sys.argv)<3 else (108,135)
d=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-vf',f'scale={w}:{h}:flags=area,format=gray','-f','rawvideo','-'],capture_output=True).stdout,np.uint8).reshape(-1,h,w).astype(float)
c=np.abs(np.diff(d,axis=0)).mean((1,2)); n=len(d); print(n,'frames; first/last mean',d[0].mean().round(1),d[-1].mean().round(1))
med=np.array([np.median(c[max(0,i-6):i+7]) for i in range(len(c))])
print('jumps (frame, change, usual):',[(i+1,round(c[i],2),round(med[i],2)) for i in range(len(c)) if c[i]>max(3*med[i],1.2)])
s=0
for i in range(len(c)+1):
    if i==len(c) or c[i]>.12:
        if i-s>40: print(f'still {s/30:.1f}s to {i/30:.1f}s')
        s=i+1
