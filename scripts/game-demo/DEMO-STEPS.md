# Live demo: make a game with Claude Code

The same eight steps as the explainer, rebuilding the prize wheel from scratch. Paste each prompt as it is.
Claude's results differ on every run, so it won't match the video exactly. That's fine: it's the process you're showing.

## Before the class (about 10 minutes)

1. On GitHub, create a new private repository called `cbh-games` (tick "Add a README file").
2. Unzip the kit. Upload its contents to the repo: Add file, Upload files, drag in `CLAUDE.md` and the `brand` folder.
   Commit.
3. Open claude.ai/code, choose the `cbh-games` repository, and start a session. Connect GitHub if it asks.
4. Keep the finished `CBH-Prize-Wheel.html` open in another tab as a fallback.

## 1 Set up the project

Show the repo on GitHub: `CLAUDE.md` (the house rules) and `brand/` (logo and fonts). Then paste:

> Read CLAUDE.md and the brand folder. In five short bullets, tell me the rules you'll follow on this project.

## 2 Context first

> Build a spin to win prize wheel for our event stand. Follow the brand rules and guardrails in CLAUDE.md, and put the
> CB monogram from brand/ in the centre of the wheel. Ten prizes, weighted by odds (the number is how often it comes
> up): A night for two (1), So close! (3), A biscuit (5), A bottle of fizz (3), Late checkout (4), Afternoon tea for
> two (3), Spin again (4), A spa treat (2), A room upgrade (4), Breakfast in bed (3). Three spins a player. When it
> lands, show the prize and its small print. It must work on a phone.

## 3 Build and review

While it writes the files, talk through what it's doing. Then:

> Review what you built against CLAUDE.md, rule by rule. Fix anything that breaks a rule, then commit.

## 4 Test it

> Take screenshots at phone size (390 wide) and laptop size (1366 wide): before a spin, mid spin, and after it lands.
> Show me them.

If screenshots don't come through, ask it to bundle the file early (step 8), download it and open it in a browser.
Point out what's wrong out loud before you write the note.

## 5 Iterate

Pick two or three. Each one is a real note from building the wheel:

> The labels on the left half of the wheel read upside down. Turn them so every label reads from the rim inwards.

> Make it feel like a game show: celebrations scaled to the prize (a small sparkle for a biscuit, gold confetti for a
> night for two), and gold line icons on each segment instead of emoji.

> Give the spin a proper wind up: fast at first, then slowing, with a small tick past each peg. Land in the middle of
> the segment.

> The small print reads like a demo. Write it as real terms for each prize, one short line each.

## 6 Every screen

> It's cut off on my laptop. On wide screens, put the wheel beside the buttons so it fills the screen. Check 390, 1366
> and 1920 wide with screenshots.

## 7 Live data (talk it through, don't run it live)

Show this step in the video. It needs hosting and signed in screens, so it takes too long for the room. This is the
prompt behind it:

> For events with several screens: limit A night for two to 2 wins and the spa treat to 5 across every screen, using a
> shared database, with a staff panel to change the limits and reset the stock.

## 8 Ship it

> Bundle it into one self contained HTML file called CBH-Prize-Wheel.html, with the fonts and logo inlined, that opens
> offline in any browser. Commit and push.

Download it from GitHub, right click, open with a browser, and spin it for the room.

## If something goes wrong

That's the lesson: say what's wrong as a precise note and paste it in. If time runs out, switch to the finished file.
