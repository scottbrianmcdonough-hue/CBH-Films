import sys
s=open(__import__('os').path.join(__import__('os').path.dirname(__file__),'game.html')).read()
a='requestAnimationFrame(loop); // start (mkrec.py swaps this line for a recording hook)\n'
assert s.count(a)==1
s=s.replace(a,"window.__G={SONGS,play,setAc(v){ac=v;noise=null},get S(){return S},set target(v){target=v},get target(){return target},get mode(){return mode},start,step(dt){update(dt);draw()},draw,STAGE_LEN,LANES,W,H,HAZ,sprite};\nif(!window.__REC)requestAnimationFrame(loop);\n")
open(__import__('os').path.join(__import__('os').path.dirname(__file__),'rec.html'),'w').write(s)
