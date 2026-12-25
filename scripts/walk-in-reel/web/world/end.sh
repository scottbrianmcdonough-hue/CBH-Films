cd /home/user/walk-demo/v3
for r in 690:728 728:766 766:804 804:842 842:880 880:918 918:956 956:996; do echo film_end.js $r; done | xargs -P4 -L1 node > end.log 2>&1
ls film_end | wc -l
ffmpeg -v error -y -framerate 30 -i film_end/%04d.jpg -ss 5.66 -i /home/user/scottbrianmcdonough-hue/cbh-films/public/hotels/ruthin-castle/autumn-piano-mastered.mp3 -map 0:v -map 1:a -af "atrim=0:33.2,asetpts=PTS-STARTPTS,loudnorm=I=-16:TP=-1.5,afade=t=in:d=0.04,afade=t=out:st=31.2:d=2" -ar 48000 -c:a aac -b:a 256k -vf scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv,format=yuv420p -c:v libx264 -crf 17 -preset medium -maxrate 24M -bufsize 48M -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -movflags +faststart -t 33.2 "out/A walk to the house, lights out.mp4"
echo FINISHED
