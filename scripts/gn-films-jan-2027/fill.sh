#!/bin/bash
# fill.sh page outdir from to: render in short chunks, trying again until every frame exists
page=$1; out=$2; a=$3; z=$4; for t in 1 2 3 4; do node shoot.js $page 1920x1080 film $a:$z $out >> fill_$a.log 2>&1; n=0; for f in $(seq $a $((z-1))); do [ -f $out/$(printf %04d $f).jpg ] && n=$((n+1)); done; [ $n = $((z-a)) ] && exit 0; sleep 2; done; echo "$page $a:$z incomplete"
