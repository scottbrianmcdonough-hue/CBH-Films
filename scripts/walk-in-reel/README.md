# Walk-in reel: four stills into one walk (Holdsworth House, "Saturday afternoon")

Flat photos become rooms you move through. No footage needed, three or four good stills of a hotel.

1. `dep.py`: reads depth (Depth Anything V2 Small, Apache 2.0, ONNX from fabio-sim's GitHub release, saved as `dyn.onnx`).
2. `sr.py`: sharpens the photo four times over (Real-ESRGAN general x4v3, BSD, `gen.pth`).
3. `prep.py 7 <names>`: splits each photo into the scene and what is behind things. 7 keeps outlines with their objects.
4. `walk.py a:b outdir`: the camera moves, doorway, look-rounds and end card. `words.py` adds the first two lines. `enc.sh` saves the film.

Copy: no lines about photos or walking in, and no Beatles (Scott). Keep moves near small things (cake stands) short and add a little zoom instead.
Music: Inspiring Uplifting Indie Rock by musicforcreators from 2.06s, so the lift lands on the doorway at 8.0s.
