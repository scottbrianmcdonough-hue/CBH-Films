cd /home/user/walk-demo/v3
while [ "$(ls feed_plain/*.jpg | wc -l)" -lt 693 ]; do sleep 3; done; sleep 3
for i in 0 1 2 3; do node feed/film.js $(seq -s, $((138+i)) 4 830) feed_film & done; wait
ls feed_film | wc -l
ffmpeg -v error -y -framerate 30 -i feed_film/%04d.jpg -i ../loop/soul.wav -map 0:v -map 1:a -ar 48000 -c:a aac -b:a 256k -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -c:v libx264 -crf 17 -preset medium -maxrate 24M -bufsize 48M -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -movflags +faststart -t 27.7 "out/The overgrown feed.mp4"
echo FINISHED
