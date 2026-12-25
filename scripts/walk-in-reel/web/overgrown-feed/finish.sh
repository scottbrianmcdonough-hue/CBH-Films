cd /home/user/walk-demo/v3; N(){ printf %04d $1; }
node feed/film.js $(seq -s, 138 151) feed_words
until [ "$(ls feed_door | wc -l)" -ge 79 ] && ! pgrep -f "film.js.*feed_door" >/dev/null; do sleep 2; if grep -q Error feed/d?.log; then echo ERROR; exit 1; fi; done
S=feed_seq2; rm -rf $S; mkdir $S; n=0; put(){ [ -s "$1" ] || { echo "ERROR missing $1"; exit 1; }; ln -s "../$1" "$S/$(N $n).jpg"; n=$((n+1)); }
for i in $(seq 0 53); do put feed_pre2/$(N $i).jpg; done; for i in $(seq 14 33); do put feed_open2/$(N $i).jpg; done; for i in $(seq 34 112); do put feed_door/$(N $i).jpg; done; for i in $(seq 113 830); do put feed_words/$(N $i).jpg; done
C="-colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -movflags +faststart"
enc(){ ffmpeg -v error -y -framerate 30 -i $S/%04d.jpg -i ../loop/soul_fx.wav -map 0:v -map 1:a -ar 48000 -c:a aac -b:a 256k -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -c:v libx264 $1 -preset medium $C -t 29.0333 "$2"; }
enc "-crf 18 -maxrate 14M -bufsize 28M" "out/The overgrown feed, final.mp4" & enc "-crf 21 -maxrate 8M -bufsize 16M" ../loop/site/walk_new.mp4 & wait
cp ../loop/site/walk_new.mp4 ../loop/site/walk.mp4; for i in 33 112; do echo -n "seam $i "; done
/home/user/stories3d/v/bin/python feed/check.py "out/The overgrown feed, final.mp4" 2>&1 | head -c 900; echo; (cd ../loop && node t7.js); P=/tmp/claude-0/s/529373177127/scratchpad
montage $S/00{74,80,84,88,92,96}.jpg $S/0{100,104,108,112,116,122}.jpg -tile 6x -geometry 420x+3+3 $P/w28.jpg; montage $S/0{176,178,181,184,187,192}.jpg -tile 6x -geometry 420x+3+3 $P/w29.jpg; echo ALLDONE $n
