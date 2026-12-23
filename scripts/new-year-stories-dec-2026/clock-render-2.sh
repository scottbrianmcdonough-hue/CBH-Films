cd /home/user/stories3d; export NT=1
A(){ PART=face TH=.06 v/bin/python nyclock.py $1 fc 58 12 2>&1 | grep -E "^F|Error|line [0-9]+"; }
H(){ PART=hands TH=.05 v/bin/python nyclock.py $1 hd 58 16 2>&1 | grep -E "^F|Error|line [0-9]+"; }
(until [ -f hd/0209.png ]; do sleep 1; done; A 420,410,400,390,380,370,360; H 0:30) > j1.log &
(until [ -f hd/0359.png ]; do sleep 1; done; A 490,480,470,460,450,440,430; H 30:60) > j2.log &
(until [ -f hd/0556.png ]; do sleep 1; done; A 560,550,540,530,520,510,500) > j3.log & wait
while pgrep -f "python nyclock.py" >/dev/null; do sleep 1; done
python3 - <<'P'
import os
need=[f'fc/{k:04d}.png' for k in range(0,561,10)]+[f'hd/{k:04d}.png' for k in list(range(501))+list(range(506,566,10))]
m=[p for p in need if not os.path.exists(p)];print('missing',m);raise SystemExit(bool(m))
P
[ $? = 0 ] && bash finish.sh; date
