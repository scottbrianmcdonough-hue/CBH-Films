cd /home/user/stories3d; rm -rf fr.new; mkdir fr.new
for r in 0:152 152:304 304:456 456:608; do v/bin/python comp.py $r two fr.new & done; wait
n=$(ls fr.new/*.jpg | wc -l); echo frames $n; [ "$n" = 608 ] || exit 1
ffmpeg -v error -y -framerate 30 -i fr.new/%04d.jpg -i ny.wav -vf "scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -crf 17 -preset medium -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -b:a 256k -movflags +faststart -frames:v 608 "/home/user/cbh-games-sandbox/dist/New Year Stories 2026/CBH The Last Day of 2026, clock reel.mp4"
ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,duration -of csv=p=0 "/home/user/cbh-games-sandbox/dist/New Year Stories 2026/CBH The Last Day of 2026, clock reel.mp4"
