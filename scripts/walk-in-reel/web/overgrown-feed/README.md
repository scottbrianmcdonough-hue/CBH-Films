# The overgrown feed

A 29 second LinkedIn film, 1080 x 1350, that ends on its own first frame.
A post sits in a feed. The letters and roses jump out of its photo, the roses grow over the whole feed, the door swings towards you and you walk in. At the end the walk shrinks back into the post as four photos.

It uses the engine, photos and frames from `../world/`. Keep these files in a `feed` folder beside `walk.js`.

- `feed.html` is the feed and `ui.js` turns it into a picture. It needs a square profile photo saved as `me.png` and Roboto as `roboto.woff2`. Neither is kept here.
- `scene.js` holds the page with the hole in it, the 3D letters, the falling roses and the overgrowth. `make.py` adds it to the engine.
- `door.py` repairs the door picture with its own planks.
- `film.js` draws the opening and puts the 3D words on every other frame. `film.js first` draws the first frame without words. Wording and timing are in the `S` list.
- `walk.js` draws the walk in the tall shape. Frames 725 to 744 go in `feed_tail`.
- `end.py 725:831` draws the return to four photos.
- `finish.sh` waits for the frames, adds the words and the music, and saves the film.

Music is Soul Funky Vibes, fitted by `../loop-page/soul.py`. The band drops in as the roses burst and stops on the four photos.

## The bend

The feed bulges before the roses come out. `film.js` numbers those 54 extra frames separately (`node feed/film.js 0:54 feed_pre2`), and the main film then carries on from frame 14. The bulge is the `bend` uniform added in `make.py`, and `peek` lets the roses at the top of the photo out first.

The post underneath is an invented news page, The Weekday Courier. Keep it invented: no real news brand and no real person.

## Door, dissolve and sounds

The plants at the foot of the door are drawn again over it and lean aside as it swings (`brush` in `make.py`), so the door never cuts them. `dissolve.py` melts the library into the woods. `loop-page/fx.py` lays quiet real sounds under the music, from Mixkit's free sound effects (ids 163, 167, 193, 337, 1489, 1925, 2380, 2428, 2430 and 2585). The sound files are not kept here.
