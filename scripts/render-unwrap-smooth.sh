#!/usr/bin/env bash
# Render a `smooth` unwrap film with real motion blur on the ribbon and the paper: every frame of each
# unwrap is drawn SAMPLES times with the paper moved on a fraction of a frame (the film's `shift` prop),
# then averaged, like a camera shutter. The rest of the film is rendered once.
# PUBLIC_DIR=<folder> bundles only the files the film needs (the whole of public/ is over 2 GB).
# Usage: TMPDIR=/dev/shm/x scripts/render-unwrap-smooth.sh <film-id> <out.mp4> <first-last> [first-last ...]
#   the ranges are the frames where a ribbon or the paper moves (land - peel/2 - ribbon to land + peel/2 + 2)
set -euo pipefail
id="$1"; out="$2"; shift 2
SAMPLES=${SAMPLES:-12}
SHUTTER=${SHUTTER:-0.6} # of a frame
w=$(mktemp -d); trap 'rm -rf "$w"' EXIT
npx remotion bundle ${PUBLIC_DIR:+--public-dir="$PUBLIC_DIR"} --out-dir "$w/bundle" --log=error >/dev/null
r() { npx remotion render "$w/bundle" "$id" "$@" --log=error; }
r "$w/base.mp4" --crf=8
sample() { # one shutter moment, over every range
  echo "{\"shift\": $(python3 -c "print(round($1/$SAMPLES*$SHUTTER, 4))")}" > "$w/p$1.json"
  local g
  for g in "${ranges[@]}"; do
    r "$w/s$1/$g" --sequence --image-format=png --frames="$g" --props="$w/p$1.json" --concurrency=1
  done
  echo "sample $(($1 + 1))/$SAMPLES"
}
ranges=("$@")
for ((i = 0; i < SAMPLES; i += 4)); do
  pids=()
  for ((j = i; j < i + 4 && j < SAMPLES; j++)); do sample "$j" & pids+=($!); done
  for p in "${pids[@]}"; do wait "$p"; done
done
python3 - "$w" "$SAMPLES" "$@" <<'PY'
import glob, os, re, sys
from multiprocessing import Pool
import numpy as np
from PIL import Image
w, n, gs = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
os.makedirs(f"{w}/mix", exist_ok=True)
def one(a):
    g, name = a
    m = sum(np.asarray(Image.open(f"{w}/s{i}/{g}/{name}").convert("RGB"), np.float32) for i in range(n)) / n
    f = int(re.findall(r"\d+", name)[-1])
    Image.fromarray((m + 0.5).astype("uint8")).save(f"{w}/mix/{f:05d}.png", compress_level=1)
if __name__ == "__main__":
    with Pool(4) as p:
        p.map(one, [(g, os.path.basename(f)) for g in gs for f in sorted(glob.glob(f"{w}/s0/{g}/*.png"))])
PY
# lay each averaged run over the base film at its own frames
args=(-i "$w/base.mp4"); fc=""; prev="0:v"; k=0
for g in "$@"; do
  k=$((k + 1)); a=${g%-*}; b=${g#*-}
  args+=(-framerate 30 -start_number "$a" -i "$w/mix/%05d.png")
  fc+="[$k:v]trim=end_frame=$((b - a + 1)),setpts=PTS-STARTPTS+$a/30/TB[m$k];[$prev][m$k]overlay=eof_action=pass:format=gbrp:enable='between(n,$a,$b)'[v$k];"
  prev="v$k"
done
ffmpeg -v error -y "${args[@]}" -filter_complex "${fc%;}" -map "[$prev]" -map 0:a -c:v libx264 -crf 8 -preset fast -pix_fmt yuvj420p -color_range pc -c:a copy "$w/joined.mp4"
"$(dirname "$0")/to-mp4.sh" "$w/joined.mp4" "$out"
echo "Rendered $out"
