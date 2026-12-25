# New Year Stories, December 2026

Four 3D pieces for Classic British Hotels, made in Blender (`bpy` 5.3) with real hotel photos and footage put in afterwards.

- **The Last Day of 2026, clock reel** (20.3 s, 31 December): `nyclock.py` renders the gold clock on a clear ground, `day.py` holds
  the timing, `comp.py` puts the footage inside the dial, `finish.sh` makes the film.
- **Bell, door hanger, curtains** (about 13 to 15 s each): `nybell.py`, `nydoor.py`, `nycurtain.py` render the layers, `three.py` edits
  all three over the footage, `three.json` holds the cuts, `snd.py` makes the sound, `fin3.sh` makes the films.

Paths point at `/home/user/stories3d`. Footage comes from `public/` on the blissful-turing branch and the hotel photo library.

Music: Late Night Big Band Swing by nickpanek (Pixabay 236168) on the clock, from 73.15 s to its end; Night Jazz Club on the bell
(plus a bell sound made in `snd.py`); Jazz Corporate Cafe by alex-morgan (Pixabay 556232) on the door; Upbeat Acoustic on the curtains.

Scott's notes: ordinary numbers, never Roman numerals; black and gold, no green; the CB centred in the ring; subtle bokeh.

## Do Not Disturb, second version

The sign now has its own picture for every frame, so it keeps moving until the door opens.
`nydoor.py` draws frames 0 to 48 and 75 to 119 into `door5/`. `nydoor4.py` draws 49 to 103 and
500 to 564 into `door5b/`. `three.py door` puts them together and `fin3.sh door "name"` makes the film.
