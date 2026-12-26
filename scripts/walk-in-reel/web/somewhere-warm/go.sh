cd /home/user/beach-demo; PY=/home/user/stories3d/v/bin/python
for i in 0 1 2 3; do KIND=p $PY film.py out/fin 1080 20 .5 $i 4 1 > out/finp$i.log 2>&1 & done; wait
for i in 0 1 2 3; do (for k in 1 2 3; do KIND=l $PY film.py out/fin 900 10 1 $i 4 1 >> out/finl$i.log 2>&1; grep -q "PART DONE" out/finl$i.log && break; done) & done; wait; echo ALL DONE > out/fin.done
