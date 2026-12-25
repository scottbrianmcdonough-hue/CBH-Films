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
