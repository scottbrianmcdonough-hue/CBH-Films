# The Grand Tour

A retro pixel road trip game for Classic British (Bianca, 10 Dec: "gamification ... for sales events").
Steer a vintage car from Dartmoor to Pitlochry, collect gold keys, stop overnight at Ilsington, Hatherley Manor and
Low Wood Bay (lives restored), finish at Atholl Palace. Hotel names to check against classicbritishhotels.com.

- `game.html`: the game (the published artifact's source). `out/grand-tour/the-grand-tour.html` is the same as a
  standalone file to send round.
- Trailer (9:16, 30s): `python3 mkrec.py` (a copy of the game with a recording hook), `node record.js` (an autopilot
  plays at 30 fps into /dev/shm/gt/frames + log.json), `python3 chiptune.py /dev/shm/gt/music.wav` (an original 8-bit
  track, 120 BPM), then `python3 trailer.py | ffmpeg ...` (see the command in the session notes: raw rgb24 1080x1920 30fps,
  music at -4.8 dB, about -15.8 LUFS). Needs Press Start 2P in /dev/shm/gt/font/. The cut is `CUTS` in trailer.py.
