# fin3.sh door|curtain|bell "file name"
cd /home/user/stories3d; k=$1; n=$(python3 -c "import json;print(json.load(open('three.json'))['$k']['end'])"); d=out_$k; mkdir -p $d; q=$(( (n+3)/4 ))
for i in 0 1 2 3; do a=$((i*q)); b=$((a+q)); [ $b -gt $n ] && b=$n; v/bin/python three.py $k $a:$b $d & done; wait
c=$(ls $d/*.jpg | wc -l); echo $k frames $c of $n; [ "$c" = "$n" ] || exit 1
o="/home/user/cbh-games-sandbox/dist/New Year Stories 2026/$2.mp4"
ffmpeg -v error -y -framerate 30 -i $d/%04d.jpg -i snd_$k.wav -vf "scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -crf 17 -preset medium -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -b:a 256k -movflags +faststart -frames:v $n "$o"; ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,duration -of csv=p=0 "$o"
