# Handover: the weather app film

Third in a set of personal LinkedIn films for Scott. Nothing is made yet. This is the idea, the rules and what has been learnt.

## The set
Every film starts with something everyone looks at daily, lets it come alive, and ends on its first picture so it loops. One dry line goes with it. The line never explains the film.

| Film | Post | State |
|---|---|---|
| The overgrown feed | It's bigger on the inside. | Finished |
| Somewhere warm | I typed two words and now there's sand in my keyboard. | Final version being drawn, 26 December 2026 |
| The weather app | Said it might drizzle. | To make |

## The idea
A plain weather app says light rain. The rain is real, it fills the phone like a fish tank, and a goldfish swims past the temperature.

## Suggested running order, about 15 seconds
Everything here is a proposal. Scott has only seen the one line idea.

1. **0 to 2.5 s.** An ordinary, made up weather app. A place name, 11°, "Light rain", a row of hours, a list of days. It must look real and dull.
2. **2.5 to 4 s.** A tap on the rain cloud. One drop falls out of the icon, lands on the 11° and makes it wobble.
3. **4 to 6.5 s.** Proper rain. The flat icons and numbers turn solid. Water gathers at the bottom of the screen and climbs.
4. **6.5 to 10 s.** The camera goes in through the glass. The numbers bob about, light ripples over everything, and a goldfish swims round the 11° and looks at you. This is the wow.
5. **10 to 13 s.** The water drains away in a swirl and everything settles back where it was.
6. **13 to 15 s.** The dull app again. One last drip. Same as the first picture.

Post: **Said it might drizzle.** Keep the word "drizzle" out of the film, so the line isn't said twice.

Reply when asked how: **Made in Blender. The goldfish is fine.**

## Rules from Scott
- Personal LinkedIn. No hotels, travel booking, work branding or credits. No black and gold.
- Big lettering in Gloock, the same as the other two. Plain interface text in Roboto.
- An invented app. No real brand, logo or copied layout.
- Few words on screen, understood at a glance. No jokes that need reading and nothing negative. Nothing a manager could read the wrong way.
- Nothing in the film that gives the trick away early.
- British English. No hashtags, dashes used as punctuation, comma splices or lists of three in the post.
- Smooth. No jumps, freezes, flicker, haze, smudges or jagged edges.
- Light, warm music, nothing dramatic. No bird sounds.
- He usually types on his phone, so short messages with typos are normal. Show a picture early and expect changes.

## How to build it
- Picture 1080 x 1350, 30 a second, H.264 with AAC sound, about minus 15.5 LUFS.
- Start from `scripts/walk-in-reel/web/somewhere-warm/` in the cbh-films repository, branch `claude/new-year-journey-wide`:
  - `film.py` draws the whole film in Blender (bpy 5.3) from one scene. Reuse the smooth timing (`pch`), camera, letter by letter objects, drops (`specks`, `burst`, `fling`) and the water surface.
  - `mixer.py` makes the sound. `join.py` puts the pictures and sound together. `beach.py` is the earlier version for stills.
- The scripts hold fixed paths to `/home/user/beach-demo` and `/home/user/stories3d`. A new session won't have those folders, so set up Blender with `pip install bpy` (needs a matching Python), fetch the fonts and change the paths.
- Gloock is in the google/fonts repository on GitHub. Skies and textures come from Poly Haven. Sounds and music come from Mixkit, whose free music licence allows social media posts. "Walking in the Park" is used in Somewhere warm, so pick another.
- Treat the phone as a shallow glass tank. A moving water surface is enough, so there's no need for a full liquid simulation.
- The goldfish is the biggest risk. Make one good still of it before anything else. If it looks like a toy, find a free model with a clear licence.

## Lessons that save time
- Order that worked: four stills, then a small rough cut with sound, then changes, then the full draw.
- Get the words agreed before the full draw. Changing one line means drawing everything again.
- There is no graphics card. A full quality picture took one to four minutes, four at a time.
- Never draw a preview and the final together. The memory ran out and stopped half of the final.
- Draw every eighth picture first, then fill in the gaps, so there's always something to look at.
- White letters vanish against a pale sky. Drops need to be round and bright or they look like dirt.
- Check the join from last picture to first, and look for jumps and still stretches.
- The sound can't be heard here, only measured. Ask Scott to listen on his phone.

## First step
Make two stills: the dull weather app, and the same screen underwater with the goldfish by the 11°. Send both before building anything that moves.
