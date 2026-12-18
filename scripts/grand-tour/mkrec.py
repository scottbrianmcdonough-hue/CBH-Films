"""Makes the recording copy of the game: python3 mkrec.py (CBH edition, game.html -> rec.html) or python3 mkrec.py gn
(the Great National edition, out/grand-tour/the-grand-tour-gn.html -> rec-gn.html)."""
import sys, os
HERE=os.path.dirname(os.path.abspath(__file__))
GN=sys.argv[1:]==['gn']
src=os.path.join(HERE,'../../out/grand-tour/the-grand-tour-gn.html') if GN else os.path.join(HERE,'game.html')
s=open(src).read()
a='requestAnimationFrame(loop); // start (mkrec.py swaps this line for a recording hook)\n'
assert s.count(a)==1
s=s.replace(a,"window.__G={SONGS,play,setAc(v){ac=v;noise=null},get S(){return S},set target(v){target=v},get target(){return target},get mode(){return mode},start,skipStop,step(dt){update(dt);draw()},draw,STAGE_LEN,LANES,W,H,HAZ,sprite};\nif(!window.__REC)requestAnimationFrame(loop);\n")
open(os.path.join(HERE,'rec-gn.html' if GN else 'rec.html'),'w').write(s)
