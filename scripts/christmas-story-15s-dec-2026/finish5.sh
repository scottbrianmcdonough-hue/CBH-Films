#!/bin/bash
# finish2.sh framesdir out.mp4 : 450 frames, the band returns on frame 287
M=/home/user/scottbrianmcdonough-hue/cbh-films/public/campaigns/festive/christmas-jazz.mp3
ffmpeg -v error -y -framerate 30 -i $1/%04d.jpg -ss 12.73 -t 15 -i $M -filter_complex "[0:v]scale=out_color_matrix=bt709:in_color_matrix=bt601:in_range=pc:out_range=tv,noise=c0s=3:c0f=t,format=yuv420p,setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709:range=tv[v];[1:a]afade=t=in:d=0.2,afade=t=out:st=13.9:d=1.1,aresample=48000[a]" -map "[v]" -map "[a]" -c:v libx264 -preset slow -crf 17 -maxrate 18M -bufsize 30M -c:a aac -b:a 256k -movflags +faststart -t 15 "$2"
