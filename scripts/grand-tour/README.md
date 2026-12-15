# The Grand Tour

A retro pixel road trip game for Classic British (Bianca, 10 Dec: "gamification ... for sales events").
Steer a vintage car from Dartmoor to Pitlochry, collect gold keys, stop overnight at Ilsington, Hatherley Manor and
Low Wood Bay (lives restored), finish at Atholl Palace. Hotel names to check against classicbritishhotels.com.

- `src/`: the tidy source, the one to edit: `index.html`, `style.css` (grouped under headings, colours named),
  `game.js` (sections marked, colours in `COL`, sprites as pixel strings), `images/cb-monogram.svg`, the hotels'
  photos `images/photo-*.jpg` and the fonts `fonts/*.woff2` (Press Start 2P, Cormorant Garamond, OFL; carried so the
  text never falls back to a serif when Google Fonts is blocked).
- `python3 make_postcards.py` makes the hotel photos (each hotel's own photo from `public/`, cropped to 16:9, up to
  1280 wide; `photo-*.jpg`). At each
  overnight stop an HTML card (`#stop`) shows the real photo developing from blocks to sharp, then place, name,
  treat, miles and hearts, and waits for its START LEVEL button (or Space; Bianca, 10 Dec). Atholl Palace's photo
  sits behind the result at the end.
- The hosted folder (`site/`, for Netlify or Lee) opens on a code screen, code SCENIC (the GN folder WILDATLANTIC; set in build.py), remembered
  in the browser once right, and asks search engines not to list it. `site-open/` is the same folder with no code
  screen (it still asks search engines not to list it). The single files have no code.
- Tour mode: type CBH at any time, or on a phone hold the CB on the title or pause screen for two seconds (or tap it five times quickly); crashes cost nothing, N (or the SKIP
  button by PAUSE) skips to the next stop, and its scores never count as a
  best. `the-grand-tour-test.html` starts with it on.
- `python3 build.py` builds from `src/`: `game.html` (the published Artifact page, and what mkrec.py copies),
  `out/grand-tour/the-grand-tour.html` (one standalone file to send round) and `out/grand-tour/site/` and `site-open/` + their zips (the
  tidy folders to host, with and without the code). Never edit `game.html` by hand.
- Phones held upright (both editions; Bianca, 15 Dec: a right thumb steering on the screen covered the hazards coming in
  from the right): a steering pad under the screen (`#pad`), its thirds the three lanes, a gold mark following the car;
  steering on the road still works. Hidden on desktops and in landscape.
- Opening ident (both editions, Scott 15 Dec): the mark develops from big pixels to sharp, the name types in,
  "presents", then the title, about four seconds, with its own sound made live (chip notes climbing the chord as the
  pixels sharpen, a thump, ping, ringing chord and sparkle as it lands, a tick a letter, two bells on "presents"; GN in
  D, CBH in A). Browsers keep sound asleep until a tap, so where it is asleep the ident first shows CLICK / TAP TO ENTER;
  after the code screen the PLAY press wakes it. A tap or key during it skips to the title (the sound fades with it).
- Levels: `STAGE_LEN` in game.js (3900, about 40 seconds a region, 2.5 minutes a full run); two set pieces a region
  (`EVENT_AT`). Miles to go are real road miles a leg (`LEGS`).
- Trailer (9:16, 30s): `python3 mkrec.py` (a copy of the game with a recording hook), `node record.js` (an autopilot
  plays at 30 fps into /dev/shm/gt/frames + log.json), `python3 chiptune.py /dev/shm/gt/music.wav` (an original 8-bit
  track, 120 BPM), then `python3 trailer.py | ffmpeg ...` (see the command in the session notes: raw rgb24 1080x1920 30fps,
  music at -4.8 dB, about -15.8 LUFS). Needs Press Start 2P in /dev/shm/gt/font/. The cut is `CUTS` in trailer.py, timed on the old 2600 level length: re-time it after a new recording.

## Great National edition (gn-src/)

Scott, 11 Dec: GN saw the game on a call with Bianca and want their own. `gn-src/` is a copy of `src/` reskinned, built
by the same build.py (`the-grand-tour-gn.html`, `-test.html`, `site-gn/` and `site-gn-open/` + zips). GN navy and
lime, Source Serif 4, the GN roundel (hold it for tour mode; or type GNH). The Wild Atlantic Way, Kerry to Mayo, in
km: Ballyroe Lodge (Tralee), Temple Gate Hotel (Ennis), Lady Gregory Hotel (Gort), finishing at Great National Hotel
Ballina; each hotel drawn from its photo (`public/campaigns/gn-key/hotels/`). Kerry's cottages under the Reeks with
fuchsia hedges, the Burren's limestone and a dolmen in Clare, a Connemara lough and turf in Galway's rain, tower
houses under the northern lights in Mayo; a blue car, a red tractor, white wrapped bales, blackface sheep, Hereford
cattle on the road. Four new tunes: a reel (Kerry), a jig (Clare), a slow air (Galway), a driving A dorian (Mayo).
Its own best score and code memory in the browser. It opens on an ident (Scott, 15 Dec: "GN presents, like EA"; the CBH edition
has its own, "Classic British Hotels presents" with the CB): see "Opening ident" below. Names and places to check on greatnationalhotels.com.
Changes to the game itself made in src/ need copying across by hand.

GN launch trailer (Scott, 15 Dec; 9:16, 31.3s, `out/grand-tour/the-wild-atlantic-tour-trailer.mp4` + `-silent`): `python3
mkrec.py gn` (rec-gn.html from the built GN single file), `node record.js gn` (the autopilot, pressing START LEVEL at
each stop, into /dev/shm/gt-gn), `node music-gn.js` (the game's own Kerry reel, all sixteen bars, rendered offline by
its own engine), then `python3 trailer-gn.py | ffmpeg -f rawvideo -pix_fmt rgb24 -s 1080x1920 -r 30 -i - -i
/dev/shm/gt-gn/music.wav ...` with the audio at `volume=14.2dB,alimiter=limit=0.84:level=false` (-16 LUFS). Needs
Press Start 2P and Source Serif 4 Italic as TTFs in /dev/shm/gt-gn/font (fontTools from gn-src/fonts) and the roundel
as /dev/shm/gt-gn/roundel.png. Cuts on the reel's bars (`CUTS`), ends on PLAY NOW.
