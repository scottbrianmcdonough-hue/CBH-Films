cd /home/user/stories3d; export NT=1
H(){ PART=hands TH=.05 v/bin/python nyclock.py $1 hd 58 16 2>&1 | grep -E "^F|Error|line [0-9]+"; }
A(){ PART=face TH=.06 v/bin/python nyclock.py $1 fc 58 12 2>&1 | grep -E "^F|Error|line [0-9]+"; }
(A 0:561:10; H 0:60) > h1.log & (H 60:210) > h2.log & (H 210:360) > h3.log & (H 360:501; H 506:566:10) > h4.log & wait
