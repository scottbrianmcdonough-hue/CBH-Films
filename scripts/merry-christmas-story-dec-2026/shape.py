import re,json
from svgpathtools import parse_path,Line
s=open('logo-new-gold.svg').read();P=re.findall(r'<path class="cls-2" d="([^"]+)"',s)[:2];o=[]
for d in P:
    subs=[]
    for sub in parse_path(d).continuous_subpaths():
        pts=[]
        for g in sub:
            n=max(1,int(g.length()/5)) if isinstance(g,Line) else max(3,min(22,int(g.length()/3)))
            pts+=[g.point(i/n) for i in range(n)]
        q=[]
        for p in pts:
            if not q or abs(p-q[-1])>.25: q.append(p)
        if abs(q[0]-q[-1])<.25: q.pop()
        subs.append([[p.real,p.imag] for p in q])
    o.append(subs);xs=[p[0] for z in subs for p in z];ys=[p[1] for z in subs for p in z];print(len(subs),[len(z) for z in subs],min(xs),max(xs),min(ys),max(ys))
json.dump(o,open('mark.json','w'))
