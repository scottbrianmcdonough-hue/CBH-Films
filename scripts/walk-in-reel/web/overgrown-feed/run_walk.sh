cd /home/user/walk-demo/v3
while [ "$(ls feed_film/0[01]*.jpg | wc -l)" -lt 138 ]; do sleep 2; done
for i in 0 1 2; do node feed/walk.js $(seq -s, $((138+i)) 4 724) feed_plain & done; wait
