import sys
src=open('/home/user/bauble-out/run2.py').read();head=src[:src.index("for k in range(12)")];exec(head)
import json
if sys.argv[1]=='keep':
    L=json.load(open(S+'l.json'))['list'];n=0
    for p in sorted(glob.glob(S+'rass0/*')):
        i=int(re.sub(r'\D','',os.path.basename(p)))
        if not bad(p):shutil.copy(p,f'{O}/{L[i]:04d}.jpg');n+=1
    print('kept',n);sys.exit()
w=int(sys.argv[1])
for k in range(40):
    left=[f for f in range(752) if not os.path.exists(f'{O}/{f:04d}.jpg')]
    mine=left[w::3] if len(left)>9 else left
    if not left:break
    if not mine:time.sleep(5);continue
    mine=mine[:70];J=S+f'l3_{w}.json';json.dump({'list':mine},open(J,'w'));T=S+f'w{w}_{int(time.time())}'
    subprocess.run(['npx','remotion','render',S+'bundle9','cbh-bauble-tree-pick',T,'--props='+J,f'--frames=0-{len(mine)-1}','--sequence','--image-format=jpeg','--jpeg-quality=97','--concurrency=2','--gl=swangle','--browser-executable=/opt/pw-browsers/chromium','--timeout=240000'],cwd='/home/user/bauble-reel',stdout=subprocess.DEVNULL,stderr=subprocess.STDOUT)
    g=0
    for p in sorted(glob.glob(T+'/*')):
        i=int(re.sub(r'\D','',os.path.basename(p)))
        if not bad(p):shutil.move(p,f'{O}/{mine[i]:04d}.jpg');g+=1
    print('part',w,'round',k,'asked',len(mine),'good',g,time.strftime('%T'),flush=True)
