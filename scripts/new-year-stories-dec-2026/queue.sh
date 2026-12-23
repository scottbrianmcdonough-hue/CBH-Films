cd /home/user/stories3d; export NT=1 TH=.06
{ for a in 0 8 16 24 32 40 48; do echo "nycurtain.py $a:$((a+8)) cur 62 12"; done; echo "nycurtain.py 60 curbig 100 20"
for a in 0 8 16 24 32 40; do echo "nydoor.py $a:$((a+8)) door 62 12"; done; echo "nydoor.py 48:75:3 door 62 14"
for a in 75 83 91 99 107 115; do echo "nydoor.py $a:$((a+8)) door 52 12"; done; } | xargs -P4 -L1 sh -c 'v/bin/python "$@" 2>&1 | grep --line-buffered -E "^F|Error|line [0-9]+"; true' _ > queue3.log; echo cur $(ls cur/*.png|wc -l) door $(ls door/*.png|wc -l); date
