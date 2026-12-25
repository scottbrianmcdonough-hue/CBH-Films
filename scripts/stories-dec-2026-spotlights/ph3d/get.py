import json,sys,subprocess,os
# get.py kind id res : hdri -> .hdr ; tex -> diffuse, rough, normal ; model -> gltf and its files
k,i,r=sys.argv[1:4];C=lambda u,o:(os.makedirs(os.path.dirname(o) or '.',exist_ok=True),subprocess.run(['curl','-s','-f','-m','60','-A','reel-tools/1.0','-o',o,u],check=True))
j=json.loads(subprocess.run(['curl','-s','-m','30','-A','reel-tools/1.0','https://api.polyhaven.com/files/'+i],capture_output=True).stdout)
if k=='hdri':C(j['hdri'][r]['hdr']['url'],f'{i}.hdr')
elif k=='tex':
    for n,s in(('Diffuse','diff'),('Rough','rough'),('nor_gl','nor')):C(j[n][r]['jpg']['url'],f'{i}_{s}.jpg')
else:
    g=j['gltf'][r]['gltf'];C(g['url'],f'{i}/{i}.gltf')
    for p,v in g['include'].items():
        assert '..' not in p and not p.startswith('/');C(v['url'],f'{i}/{p}')
print('ok',i)
