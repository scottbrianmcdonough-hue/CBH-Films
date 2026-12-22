#!/usr/bin/env python3
"""Sound for the three GN films (Jan 2027): soft key taps, dry ticks, paper, a warm low pad that swells on the reveal.
All synthesised here, so there are no rights to clear. Timings are read from each film's page. sfx.py film1|film2|film3"""
import json,sys,wave,subprocess,re,numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
SR=48000; name=sys.argv[1]; KEY=.10; J=json.load(open(f'T_{name}.json')); T=J['T']; DUR=J['FRAMES']/30; N=int(DUR*SR); tt=np.arange(N)/SR; rng=np.random.default_rng(16); sec=lambda f:f/30
bp=lambda x,lo,hi,o=2:sosfilt(butter(o,[lo,hi],'band',fs=SR,output='sos'),x); lp=lambda x,hi,o=2:sosfilt(butter(o,hi,'low',fs=SR,output='sos'),x)
L=np.zeros(N);R=np.zeros(N)
def put(x,f,pan=0.):
    i=int(sec(f)*SR)
    if i<0: x=x[-i:]; i=0
    x=x[:max(0,N-i)]; L[i:i+len(x)]+=x*(1-max(0,pan)); R[i:i+len(x)]+=x*(1+min(0,pan))
nz=lambda s:rng.standard_normal(int(s*SR)); E=lambda n,d:np.exp(-np.arange(n)/SR/d)
def detent(g): n=int(.025*SR); return g*(bp(rng.standard_normal(n),2000,6000)*E(n,.0008)+lp(rng.standard_normal(n),700)*E(n,.003)*.35)
def tap(g): n=int(.045*SR); v=rng.uniform(.75,1.15); return g*v*(bp(rng.standard_normal(n),900,3600)*E(n,.0022)+lp(rng.standard_normal(n),420)*E(n,.006)*.6)
def felt(g): n=int(.12*SR); x=lp(rng.standard_normal(n),380,4)*E(n,.012); return g*x/np.max(np.abs(x))
def clack(g): n=int(.09*SR); return g*(bp(rng.standard_normal(n),1400,4200)*E(n,.0016)+lp(rng.standard_normal(n),520,3)*E(n,.009)*1.6)   # clicks into place
def air(s,g,lo=300,hi=3200): n=int(s*SR); t=np.arange(n)/n; x=bp(rng.standard_normal(n),lo,hi,3); return g*x*np.sin(np.pi*t)**2/np.max(np.abs(x))
def rise(s,g): n=int(s*SR); t=np.arange(n)/n; x=bp(rng.standard_normal(n),120,900,2); return g*x/np.max(np.abs(x))*t**2.2*np.clip((1-t)*9,0,1)
def bloom(g,s=1.9): n=int(s*SR); t=np.arange(n)/SR; return g*np.sin(2*np.pi*55*t)*(1-np.exp(-t/.04))*np.exp(-t/.6)
def glow(g,note=220.,s=1.7,a=.22):   # a light coming on: a warm hum that swells and fades, with a little breath; no attack, so never a click or a chime
    n=int(s*SR); t=np.arange(n)/SR; e=(1-np.exp(-(t/a)**2))*np.exp(-np.maximum(0,t-a)/(s*.24))*np.clip((s-t)/.2,0,1)
    x=np.sin(2*np.pi*note*t)+.55*np.sin(2*np.pi*note*1.0035*t+1)+.35*np.sin(2*np.pi*note/2*t+.4)
    b=lp(rng.standard_normal(n),700,2); return 1.25*g*e*(x*.5+.35*b/np.max(np.abs(b)))
KL=np.zeros(N);KR=np.zeros(N)   # the keyboard, kept close and dry so the keys stay separate
def res(x,f,q): 
    from scipy.signal import iirpeak,lfilter
    b,a=iirpeak(f,q,fs=SR); return lfilter(b,a,x)
def keypress(g,space=False):   # one key: the finger lands and the cap bottoms out, then a lighter click as it comes back up
    n=int(.16*SR); y=np.zeros(n); v=rng.uniform(.94,1.07)*(.62 if space else 1)
    def hit(at,a,bright,d):
        m=int(.045*SR); e=rng.standard_normal(m)*E(m,.0011); i=int(at*SR)
        c=2.6*res(e,310*v,2.2)*1.5+3.2*res(e,1180*v,3.5)+2.4*res(e,2450*v,5)*bright+.30*bp(rng.standard_normal(m),3200,7600)*E(m,.0007)*bright
        c*=np.minimum(1,np.arange(m)/(.0004*SR))*E(m,d); y[i:i+m]+=a*c[:n-i]
    hit(0,.35,1.,.006); hit(.007+rng.uniform(0,.003),1.,.8,.011 if space else .0085); hit(rng.uniform(.062,.088),.30,1.25,.005)
    return g*y
def typing(text,start,per,g,pan):   # uneven like a person: quick inside words, a beat between them; the space bar is deeper
    i=0; last=-9
    for i,ch in enumerate(text):
        f=start+i*per; gap=(f-last)/30
        if f<0: continue
        if ch==' ':
            if gap>.060: x=keypress(g*.95,True); last=f
            else: continue
        elif gap>=rng.choice([.085,.10,.125,.155]): x=keypress(g*rng.uniform(.66,1.05)); last=f
        else: continue
        at=int((sec(f)+rng.uniform(-.008,.012))*SR); at=max(0,at); x=x[:N-at]; p=pan+rng.uniform(-.12,.12); KL[at:at+len(x)]+=x*(1-max(0,p)); KR[at:at+len(x)]+=x*(1+min(0,p))
def head(g): return keypress(g*rng.uniform(.75,1.05),rng.random()<.3)   # the printer crossing a line: one crisp mechanical tick
def tear(g): n=int(.23*SR); t=np.arange(n)/n; teeth=(rng.random(n)>.985).astype(float); x=bp(rng.standard_normal(n)*.5+np.convolve(teeth,E(260,.0008),'same')*2.2,1100,7500); return g*x*np.sin(np.pi*t**.6)**.7
def pad(fs):
    x=np.zeros(N)
    for i,(f,g) in enumerate(fs):   # each note breathes slowly and on its own, so the bed never pulses
        x+=g*2*np.sin(2*np.pi*f*tt+rng.random()*6.28)*(.86+.14*np.sin(2*np.pi*(.047+.019*i)*tt+i*1.7))
    return lp(x+.06*lp(rng.standard_normal(N),500),900,4)
LOW=pad([(73.42,.5),(110,.4),(146.83,.32),(164.81,.18),(220,.14)]); WARM=pad([(73.42,.35),(146.83,.3),(185.0,.24),(220,.22),(293.66,.12)])
def bed(x,pts):
    x=x*.55
    c=np.interp(tt,*zip(*pts)); k=np.ones(int(.25*SR));k/=k.size; c=fftconvolve(np.pad(c,(len(k),len(k)),'edge'),k,'same')[len(k):-len(k)]; L[:]+=x*c; R[:]+=x*c
if name=='film1':
    typing('dog friendly hotel near the sea with a good restaurant',T['T0'],T['PER'],KEY,.12)
    put(clack(.15),T['SEND'])
    for i,f in enumerate(T['CARDS']): put(felt(.09),f+3)
    put(rise(3.3,.075),T['PULL']+4); put(air(5.4,.055,200,1800),T['PULL'])
    for i,f in enumerate(T['LIME']): put(glow(.085,(164.81,220.,146.83)[i],2.1,.24),f-3,(-.35,.35,0)[i])   # three hotels light up: three warm swells
    put(bloom(.11),T['LIME'][0]); put(air(3.6,.034,200,1500),470); put(felt(.07),T['LAB']+4)
    for i,f in enumerate(T['FACT']): put(clack(.062),f-1,-.25); put(glow(.075,(146.83,196.,164.81,220.,146.83)[i],2.,.26),f+1,.2)   # the fact seats softly, its windows warm up
    put(bloom(.15,2.2),T['FACT'][-1]+4); put(bloom(.10,2.2),T['END']+34)
    bed(LOW,[(0,.02),(1.2,.042),(sec(T['PULL']),.05),(sec(345),.092),(sec(400),.078),(sec(590),.056),(sec(T['FACT'][-1]),.05),(sec(850),.045),(DUR-1.1,.05),(DUR,0)])
    bed(WARM,[(0,0),(sec(T['FACT'][0]),0)]+[(sec(f+14),.016*(i+1)) for i,f in enumerate(T['FACT'])]+[(sec(T['H3']+20),.092),(sec(T['END']),.07),(DUR-1.1,.05),(DUR,0)])
if name=='film2':
    typing('Where should we stay on the west coast of Ireland?',-16,1.62,KEY,-.15); typing('Quiet hotel near Galway with parking?',84,1.55,KEY,.2)
    put(air(2.6,.03,400,2200),66,-.3); put(glow(.05,146.83,2.),136,.1)      # the first arc crosses and lands
    for v in (4,8,11,13,15,16): put(detent(.075),250+62*(1-(1-v/16)**(1/2.2)))
    put(glow(.07,110,2.2,.3),340); put(rise(6.4,.085),T['RIDE']-4); put(air(6.8,.06,220,2000),T['RIDE']-8); put(bloom(.2,2.6),T['LAND'])
    for i,n,p in((0,196.,-.45),(4,146.83,-.2),(8,220.,.05),(12,164.81,.25),(16,110.,.45)): put(glow(.075,n,1.9,.2+.03*(i%3)),T['HOT']+i*T['HSTEP']-3,p)
    put(air(1.9,.04,250,1800),T['OPEN']-4); put(bloom(.14,2.4),T['OPEN']+20); put(glow(.06,146.83,2.4,.4),T['END']+26)
    bed(LOW,[(0,.02),(1.2,.045),(sec(T['RIDE']),.055),(sec(T['LAND']),.10),(sec(T['HOT']+20),.07),(sec(T['OPEN']),.055),(DUR-1.1,.05),(DUR,0)])
    bed(WARM,[(0,0),(sec(T['HOT']),0),(sec(T['OPEN']),.05),(sec(T['OPEN']+45),.10),(sec(T['END']),.075),(DUR-1.1,.05),(DUR,0)])
if name=='film3':
    k=2
    while k<=43:
        if k<=26:
            f=(k-1.6)*T['F26']/24.4; put(head(.05),f-1+rng.uniform(-.5,.5),-.38)
        else: f=T['F26']+(k-26)*(T['F43']-T['F26'])/17
        put(head(.055),f+rng.uniform(-.4,.4),.38 if k<=26 else .22); k+=1
    put(tear(.085),T['TL']-3,-.35); put(clack(.10),T['TL']-3,-.35); put(tear(.095),T['TR']-3,.2); put(clack(.11),T['TR']-3,.2)
    put(air(1.4,.028,300,1800),T['TL']+8,-.5); put(air(1.4,.03,300,1800),T['TR']+8,.5)
    put(bloom(.15,2.2),T['TR']); put(air(3.2,.034,220,1700),352); put(felt(.13),450)
    put(air(1.7,.065,350,3200),T['AWAY']); put(bloom(.13,2.2),T['PHO']+20); put(felt(.10),T['L1']+4); put(felt(.13),T['L2']+4); put(bloom(.10,2.2),T['END']+24)
    bed(LOW,[(0,.02),(1,.038),(sec(T['F26']),.045),(sec(T['TR']),.085),(sec(T['LAST']),.065),(sec(T['AWAY']),.05),(DUR-1.1,.04),(DUR,0)])
    bed(WARM,[(0,0),(sec(T['AWAY']),0),(sec(T['L1']),.075),(sec(T['L2']+20),.10),(sec(T['END']),.075),(DUR-1.1,.05),(DUR,0)])
def room(x,decay=.9,wet=.22): n=int(SR*decay*2); ir=bp(rng.standard_normal(n)*np.exp(-np.arange(n)/(SR*decay/6.9)),150,4500); ir/=np.sqrt(np.sum(ir**2)); return x+wet*fftconvolve(x,ir)[:len(x)]
m=np.stack([room(L)+room(KL,.12,.10),room(R)+room(KR,.12,.10)],1); m=np.tanh(m*1.3/np.max(np.abs(m)))
def write(x):
    with wave.open(f'{name}.wav','wb') as w: w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(x,-1,1)*32767).astype(np.int16).tobytes())
def lufs(): return float(re.findall(r'I:\s+(-?[\d.]+) LUFS',subprocess.run(['ffmpeg','-hide_banner','-i',f'{name}.wav','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr)[-1])
m*=.5/np.max(np.abs(m)); write(m); m*=10**((-22-lufs())/20); m*=min(1,10**(-2/20)/np.max(np.abs(m))); write(m); print(name,round(DUR,2),'s',lufs(),'LUFS peak',round(20*np.log10(np.max(np.abs(m))),1))
