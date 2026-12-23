# makes the full height (lining) figures the font's normal figures
from fontTools.ttLib import TTFont
for n in('CG5','CG6'):
    f=TTFont(n+'.ttf');g=f['GSUB'].table;m={}
    for fr in g.FeatureList.FeatureRecord:
        if fr.FeatureTag=='lnum':
            for i in fr.Feature.LookupListIndex:
                for st in g.LookupList.Lookup[i].SubTable:
                    st=getattr(st,'ExtSubTable',st);m.update(getattr(st,'mapping',{}))
    k=0
    for t in f['cmap'].tables:
        for c in range(48,58):
            if c in t.cmap and t.cmap[c] in m:t.cmap[c]=m[t.cmap[c]];k+=1
    print(n,len(m),k);f.save(n+'L.ttf')
