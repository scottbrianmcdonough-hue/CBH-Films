cd /home/user/walk-demo/v3; PY=/home/user/stories3d/v/bin/python; N(){ printf %04d $1; }
have(){ for i in $(seq $2 $3); do [ -s $1/$(N $i).jpg ] || return 1; done; }
put(){ [ -s "$1" ] || { echo "ERROR missing $1"; exit 1; }; ln -s "../$1" "$S/$(N $n).jpg"; n=$((n+1)); }
row(){ S=$1; rm -rf $S; mkdir $S; n=0; for i in $(seq 0 53); do put feed_pre2/$(N $i).jpg; done; for i in $(seq 14 72); do put feed_open2/$(N $i).jpg; done; for i in $(seq 73 87); do put feed_film/$(N $i).jpg; done; for i in $(seq 88 $2); do put feed_words/$(N $i).jpg; done; }
C="-colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -movflags +faststart"; V="scale=out_color_matrix=bt709:out_range=tv,format=yuv420p"
node feed/film.js $(seq -s, 88 137) feed_words
until have feed_pre2 0 53 && have feed_open2 14 72; do sleep 2; done; sleep 2
row feed_open 137; ffmpeg -v error -y -framerate 30 -i feed_open/%04d.jpg -vf $V -c:v libx264 -crf 19 -preset fast -maxrate 14M -bufsize 28M $C ../loop/pre/walk.mp4; echo PREVIEW $n
$PY feed/end.py 725:831; echo ENDDONE
for k in 0 1 2 3; do node feed/film.js $(seq -s, $((138+k)) 4 830) feed_words & done; wait
row feed_seq 830
enc(){ ffmpeg -v error -y -framerate 30 -i feed_seq/%04d.jpg -i ../loop/soul.wav -map 0:v -map 1:a -ar 48000 -c:a aac -b:a 256k -vf $V -c:v libx264 $1 -preset medium $C -t 29.0333 "$2"; }
enc "-crf 17 -maxrate 24M -bufsize 48M" "out/The overgrown feed.mp4" & enc "-crf 21 -maxrate 8M -bufsize 16M" ../loop/site/walk_new.mp4 & wait
echo FINISHED $n
