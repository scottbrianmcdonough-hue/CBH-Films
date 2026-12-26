# join.py FOLDER STEP OUT.mp4 [WIDTH]   puts the drawn pictures in order, melting the page into the sunlight and back, and adds the sound
import sys,os,subprocess as p,numpy as np
from PIL import Image
d,st,out=sys.argv[1],int(sys.argv[2]),sys.argv[3];W=int(sys.argv[4]) if len(sys.argv)>4 else 1080;H=W*5//4
src=open('/home/user/beach-demo/film.py').read();ns={'Q':'somewhere warm'}
exec(src[src.index("T0,T1="):src.index("LINE=")],ns);exec(src[src.index("def pagekey"):src.index("jobs=[]")],ns);c={}
def im(n):
    f=f'{d}/{n}.png'
    if not os.path.exists(f):return None
    if n[0]=='l' or n not in c:
        a=Image.open(f).convert('RGB');a=a if a.width==W else a.resize((W,H),Image.LANCZOS);a=np.asarray(a,'f4')
        if n[0]=='l':return a
        c[n]=a
    return c[n]
ff=p.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(30//st),'-i','-','-i','/home/user/beach-demo/snd/mix.wav','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-preset','slow','-crf','18','-maxrate','14M','-bufsize','28M','-r','30','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','256k','-movflags','+faststart','-t','15',out],stdin=p.PIPE)
miss=[]
for f in range(0,450,st):
    t=f/30;s=lambda a,b:(lambda x:x*x*(3-2*x))(min(max((t-a)/(b-a),0),1));q=s(ns['L0'],ns['L1'])-s(ns['E0'],ns['E1'])
    k=ns['pagekey'](t);P=im(f'p_{k[0]}_{int(k[1])}_{int(k[2])}') if q<1 else 0;L=im(f'l_{f:03d}') if q>0 else 0
    if P is None or L is None:miss.append(f);a=last
    else:a=P*(1-q)+L*q
    last=a;ff.stdin.write(np.clip(a+.5,0,255).astype('u1').tobytes())
ff.stdin.close();ff.wait();print('missing',miss)
