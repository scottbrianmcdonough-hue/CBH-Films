"""Best Loved carousel, New Year's Day 2027 (CBH-169). python3 build.py [slide number ...] makes only those slides.
Each entry in slides.json: photo, scale, x and y (the photo pixel at the slide's top left), the words. To swap a hotel, change its entry and run its number."""
import json,sys,os,subprocess
from PIL import Image,ImageFilter,ImageOps
H=os.path.dirname(os.path.abspath(__file__)); PUB=os.path.join(H,'../../public'); W,T=1080,1350
S=json.load(open(f'{H}/slides.json')); want=[int(a) for a in sys.argv[1:]] or range(1,len(S)+1); os.makedirs(f'{H}/out',exist_ok=True); jobs=[]
cb=open(f'{PUB}/brand/cbh-logo-cb-only.svg').read(); cb=cb[cb.index('<svg'):]
for n in want:
    s=S[n-1]; im=Image.open(f"{H}/photos/{s['photo']}").convert('RGB'); k=s['scale']; h=min(im.height-s['y'],round(T/k)); crop=im.crop((s['x'],s['y'],s['x']+round(W/k),s['y']+h)).resize((W,min(T,round(h*k))),Image.LANCZOS)
    assert s['x']+W/k<=im.width+1,(n,'too wide')
    pl=Image.new('RGB',(W,T)); b=crop.height
    if b<T:   # the photo ends above the foot of the slide: carry its own tones down, softly, under the fade
        r=ImageOps.flip(crop).crop((0,0,W,T-b+0)); c=Image.new('RGB',(W,T)); c.paste(crop,(0,0)); c.paste(r,(0,b)); bl=c.filter(ImageFilter.GaussianBlur(38))
        m=Image.linear_gradient('L').resize((W,110)); mask=Image.new('L',(W,T),255); mask.paste(0,(0,0,W,b-110)); mask.paste(m,(0,b-110)); pl=Image.composite(bl,c,mask)
    else: pl.paste(crop,(0,0))
    if s.get('tone'): pl=pl.point([round(255*(v/255)**(1/s['tone'])) for v in range(256)]*3)   # a touch deeper, so white reads on a pale sky
    if k>1: pl=pl.filter(ImageFilter.UnsharpMask(1.1,45,2))
    if s.get('sky'):   # smooth the compression marks out of a plain sky, down to this row; buildings and branches keep their detail
        import numpy as np
        A=np.asarray(pl,float); g=np.asarray(pl.filter(ImageFilter.GaussianBlur(16)),float); e=np.abs(np.asarray(pl.filter(ImageFilter.GaussianBlur(1.5)),float)-g).max(2)
        e=np.asarray(Image.fromarray(np.clip(e*10,0,255).astype('uint8')).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(5)),float)/10
        m=np.clip((9-e)/4,0,1)*np.clip((s['sky']-np.arange(T))/40,0,1)[:,None]; m*=np.clip((g[...,2]-150)/30,0,1)
        pl=Image.fromarray(np.clip(A*(1-m[...,None])+(g+np.random.default_rng(1).normal(0,1.1,(T,W,1)))*m[...,None],0,255).round().astype('uint8'))
    pl.save(f'{H}/out/.p{n}.png'); f=s.get('fade',1); a=lambda v:min(.97,v*f)
    esc=lambda t:t.replace('&','&amp;')
    html=f'''<!doctype html><meta charset=utf-8><style>@font-face{{font-family:CG;font-weight:300 700;src:url(file://{PUB}/fonts/CormorantGaramond.woff2)}}@font-face{{font-family:CG;font-style:italic;font-weight:300 700;src:url(file://{PUB}/fonts/CormorantGaramond-Italic.woff2)}}@font-face{{font-family:OS;font-weight:300 800;src:url(file://{PUB}/fonts/OpenSans.woff2)}}
*{{margin:0;box-sizing:border-box}}body{{width:{W}px;height:{T}px;position:relative;overflow:hidden;background:url(file://{H}/out/.p{n}.png);color:#fff}}
#f{{position:absolute;inset:0;background:linear-gradient(180deg,rgba(8,8,9,0) 50%,rgba(8,8,9,{a(.30)}) 60%,rgba(8,8,9,{a(.66)}) 69%,rgba(8,8,9,{a(.84)}) 79%,rgba(8,8,9,{a(.92)}) 100%)}}
#t{{position:absolute;inset:0;background:linear-gradient(180deg,rgba(8,8,9,.60) 0,rgba(8,8,9,.56) 8%,rgba(8,8,9,.49) 14%,rgba(8,8,9,.37) 20%,rgba(8,8,9,.24) 26%,rgba(8,8,9,.13) 32%,rgba(8,8,9,.05) 38%,rgba(8,8,9,0) 44%)}}
#k{{position:absolute;left:72px;top:150px;font:600 38px/1 OS;letter-spacing:.04em;text-shadow:0 0 18px rgba(0,0,0,.35)}}
#n{{position:absolute;left:72px;bottom:{T-1036}px;font:600 88px/.98 CG;letter-spacing:-.005em;white-space:nowrap}}#n.c{{bottom:{T-1060}px;font-size:120px;letter-spacing:-.01em}}
#p{{position:absolute;left:74px;top:1048px;font:600 27px/1 OS;letter-spacing:.06em}}#r{{position:absolute;left:74px;top:1093px;width:84px;height:3px;background:#C5AA75}}
#o{{position:absolute;left:72px;top:1108px;font:italic 600 76px/1 CG;font-variant-numeric:lining-nums;color:#C5AA75;white-space:nowrap}}#m{{position:absolute;right:72px;bottom:{T-1024}px;width:84px}}#m svg{{display:block;width:100%;height:auto}}#m *{{fill:#fff!important}}</style>
<div id=f></div><div id=t></div><div id=k>BEST LOVED</div><div id=n class="{'c' if s.get('cover') else ''}">{'<br>'.join(esc(x) for x in s['name'])}</div><div id=p>{esc(s['place'])}</div><div id=r></div><div id=o>{esc(s['offer'])}</div><div id=m>{cb}</div>'''
    open(f'{H}/out/.s{n}.html','w').write(html); jobs.append((n,s['file']))
js='''const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const J=JSON.parse(process.argv[1]),H=process.argv[2];await Promise.all(J.map(async([n,f])=>{const p=await b.newPage({viewport:{width:1080,height:1350}});await p.goto('file://'+H+'/out/.s'+n+'.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(250);console.log(f,JSON.stringify(await p.evaluate(()=>Object.fromEntries(['k','n','p','o','m'].map(i=>{const e=document.getElementById(i),g=document.createRange();g.selectNodeContents(e);const r=(i=='m'?e:g).getBoundingClientRect();return [i,[r.left,r.top,r.right,r.bottom].map(Math.round)]})))));await p.screenshot({path:H+'/out/.f'+n+'.png'})}));await b.close()})()'''
env=dict(os.environ,NODE_PATH=subprocess.check_output(['npm','root','-g'],text=True).strip()); subprocess.run(['node','-e',js,json.dumps(jobs),H],check=True,env=env)
for n,f in jobs: Image.open(f'{H}/out/.f{n}.png').convert('RGB').save(f'{H}/out/{f}.jpg',quality=94,subsampling=0,dpi=(72,72)); [os.remove(f'{H}/out/.{x}') for x in(f'f{n}.png',f's{n}.html',f'p{n}.png')]
