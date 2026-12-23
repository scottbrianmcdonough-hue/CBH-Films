#!/bin/bash
cd /dev/shm/xm; export NODE_PATH=$(npm root -g) PAGE=final7.html CLEAN=clean4/0400.png
v/bin/python - <<'P'
import os,glob
K=sorted(int(p[-8:-4]) for p in glob.glob('r4/*.png'));c=[194,232,272,302,9999]
for j in range(4):
    os.makedirs(f'q{j}',exist_ok=True)
    for k in K:
        if c[j]<=k<=c[j+1]:
            q=f'q{j}/{k:04d}.png'
            if not os.path.lexists(q): os.symlink(os.path.realpath(f'r4/{k:04d}.png'),q)
P
for j in 0 1 2 3; do v/bin/python tween.py q$j i4 300 & done; wait
mkdir -p F6; cp F3/0*.jpg F6/ ; for p in 194:258 258:322 322:386 386:450; do node comp.js i4 F6 $p & done; wait
bash finish5.sh F6 X6.mp4; ls F6 | wc -l; ls i4 | wc -l
