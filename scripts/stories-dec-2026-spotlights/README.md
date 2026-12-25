# Christmas Eve Story, bauble tree finishing and the weekly spotlight

- `spdoor.py`: the black door with a hotel's name on the hanger. Set `CARD="Rowton|Hall|near Chester"`, then `spdoor.py 0:90 outdir 72 12`.
- `spot.py` and `spots.json`: the weekly hotel spotlight. The door opens on the hotel, then its own clips, cut to the beat. A new hotel needs a new entry in `spots.json`, a door render and its clips as frames in `rw/`. Repeated frames in the clips are taken out.
- `ydoor.py`, `yend.py`, `three.py open_`: "Our doors are always open". `fin3.sh` puts it together.
- `bauble-tree/`: finishing for the bauble tree reel (branch `claude/bauble-tree-brighter`). `scan2.py` finds broken frames at any repeat spacing.

After a door render, check the brass knob on every frame. Blender now and then gives one frame the wrong reflection just as the door stops. Render that frame again on its own.
