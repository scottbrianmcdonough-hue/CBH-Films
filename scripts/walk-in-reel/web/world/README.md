# The 3D walk

Use this version. Four photos become three shots that crossfade: the wood, the house, then the roses and the door, which opens into the library.

Run these in order:

1. `cut.py` cuts the house, door and furniture out of the photos and fills in behind them. Copy its `site/img/wall.webp` to `wall_photo.webp`.
2. `textures.py` makes the bark, leaves, gravel and the taller library photo.
3. `drive.py` clears the kerb on the right of the drive.
4. `roses.py` builds the stone wall and cuts out each rose cluster and border plant.
5. `build.py` makes the page.

`walk.js` stands everything up and moves the camera. `PATHS` holds the route for each shot and `FADES` the crossfades.
`film.js 0:840` draws it frame by frame for an MP4. `film_grid.js` draws the parts with the gold grid (`0:126` and `430:584`) from a copy of the page in `site2/`.

Photos are from Pexels and textures from Poly Haven. Neither is kept here.
The film uses Autumn Piano by leberch (Pixabay), from 5.66 seconds in.

## The ending

After "Pull up a chair" the evening draws in, the gold lines come back and the lamp goes out.
`film_end.js` draws the 33 second film and `end.sh` finishes it with the music.
Run `film_grid.js` first, as the opening frames come from there.

## The loop

The latest film runs 42 seconds and ends on its own first frame.
It opens on the roses, walks the route, then the lamp goes out and the camera is pulled back down the path. `REW` in `walk.js` holds that return trip.
The wood shrinks to a flat photo beside the other three, then the camera dives into the roses.

- Lines are ice blue `#4DE3FF` and words are Gloock, with a selection box on the key word.
- `film_clean.js` draws the plain frames, `film_ice.js` the ones with lines, `film_open.js` the opening and `film_plain.js` the flat photo of the wood.
- `words.json` holds the wording. `words.js` turns it into see-through pictures and `words.py ice "file name"` lays them on, adds the four photos ending and the music. New wording only needs those two.
- `loop.sh` draws the lined frames and the opening, then finishes the film.

## The 27.7 second loop (use this one on LinkedIn)

LinkedIn loops videos under 30 seconds, so this cut walks at a brisker pace and ends on its first frame.
`short.json` says which moment of the walk each frame shows and `film_short.js` draws them. The pull back comes from the longer film's frames.
`loop_music.py` cuts 20 bars of the piano so the music repeats without a gap. `short.py` adds the words and the ending, and `short.sh` runs the lot.

The film to post is now `../overgrown-feed/`. This wide cut stays as a spare.

Its last music was Driving Ambition (Mixkit 32), 12 bars from just before the big hit at 38.60 seconds, 4.6% faster so it fits. The hit lands as you arrive in the library.
`../loop-page/join.py` cuts it, `pick.py` finds loops in other tracks and `index.html` is the page that compares them.
