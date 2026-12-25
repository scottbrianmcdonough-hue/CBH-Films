cd /home/user/walk-demo/v3
for a in $(seq 0 28 440); do echo film_short.js $a:$((a+28)); done | xargs -P4 -L1 node > short.log 2>&1
ls film_short | wc -l
/home/user/stories3d/v/bin/python short.py ice "A walk to the house, LinkedIn, 28 second loop"
echo FINISHED
