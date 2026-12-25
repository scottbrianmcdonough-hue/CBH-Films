cd /home/user/walk-demo/v3; PY=/home/user/stories3d/v/bin/python
($PY feed/end.py 725:831; echo ENDDONE; node feed/film.js $(seq -s, 558 2 830) feed_film & node feed/film.js $(seq -s, 559 2 830) feed_film & wait; echo WORDSDONE) &
node feed/film.js 0:54 feed_pre2 & node feed/film.js $(seq -s, 14 2 72) feed_open2 & node feed/film.js $(seq -s, 15 2 72) feed_open2 & wait
sleep 1; rm -rf feed_seq; mkdir feed_seq; n=0
put(){ [ -s "$1" ] || { echo "ERROR missing $1"; exit 1; }; ln -s "../$1" "feed_seq/$(printf %04d $n).jpg"; n=$((n+1)); }
for i in $(seq 0 53); do put feed_pre2/$(printf %04d $i).jpg; done
for i in $(seq 14 72); do put feed_open2/$(printf %04d $i).jpg; done
for i in $(seq 73 830); do put feed_film/$(printf %04d $i).jpg; done
enc(){ ffmpeg -v error -y -framerate 30 -i feed_seq/%04d.jpg -i ../loop/soul.wav -map 0:v -map 1:a -ar 48000 -c:a aac -b:a 256k -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -c:v libx264 $1 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -movflags +faststart -t 29.0333 "$2"; }
enc "-crf 17 -preset medium -maxrate 24M -bufsize 48M" "out/The overgrown feed.mp4"; enc "-crf 21 -preset medium -maxrate 8M -bufsize 16M" ../loop/site/walk_new.mp4
echo FINISHED $n
