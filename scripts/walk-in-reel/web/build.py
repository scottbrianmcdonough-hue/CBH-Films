import json
S=json.load(open('scenes.json'));T=dict(trees=('Follow the path',1.7),manor=('The house comes into view',.68),door=('Roses round the door',.40),library=('Pull up a chair',.95))
out=''
for i,(k,v) in enumerate(S.items()):
    L=''.join(f'\n      <img src="{l["src"]}" alt="" style="--z:{l["z"]};--j:{round(j*7/(len(v['layers'])-1),2)}">' for j,l in enumerate(v['layers']))
    tag='h1' if i==0 else 'h2'
    out+=f'''
    <section class="scene" style="--i:{i};--go:{T[k][1]};--asp:{v['asp']};--fx:{v['fx']};--fy:{v['fy']}">
      <div class="world">{L}
      </div>
      <{tag}>{T[k][0]}</{tag}>
    </section>'''
open('site/index.html','w').write(open('page.html').read().replace('<!--SCENES-->',out))
