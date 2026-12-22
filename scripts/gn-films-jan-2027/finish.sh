#!/bin/bash
# finish.sh <frames dir> <film name> <out.mp4>: frames + sound, a touch of film grain so the navy never bands
set -e; T=$(mktemp -d /dev/shm/enc.XXXX)
ffmpeg -v error -y -framerate 30 -i $1/%04d.jpg -i $2.wav -vf "scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p,noise=c0s=4:c0f=t,lutyuv=y=val+1" -c:v libx264 -preset fast -crf 19 -maxrate 10M -bufsize 20M -profile:v high -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -movflags +faststart "$T/o.mp4"
mv "$T/o.mp4" "$3"; rmdir $T; ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames,duration -show_entries format=size,bit_rate -of compact "$3"
