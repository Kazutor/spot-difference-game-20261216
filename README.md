# The Star-Chart Room — spot 7 differences across 3 scenes in 90 seconds, 2 hints, -3s per miss

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![make.fun rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Kazutor/spot-difference-game-20261216/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![make.fun reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Kazutor/spot-difference-game-20261216/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

Two observatories. Seven lies among the stars. Find them before the candles die.

**The Star-Chart Room** is a complete spot-the-difference game:
**3 hand-drawn procedural scenes** (the star-chart room, the orrery hall,
the comet balcony at dawn), **7 programmed differences per scene — 21
finds in all** — clicked in **either picture**, with green rings and check
badges marking every find on both panels and a big counter up top always
showing how many are left. You start with **90 seconds** and **2 hints**;
a miss costs **−3 seconds**, clearing a scene pays **+12 seconds and
+1 hint**, and the score is **100 points per find + streak bonuses +
10 per second left + up to 500 for accuracy**. The lies are fair but
sneaky: Saturn losing its ring, a star joining the constellation, the
clock jumping an hour, a banner changing its zodiac sign, a comet's tail
shrinking, an owl closing its eyes.

## How to play

Open `game/index.html` in any desktop browser — no build, no network, no
libraries. Or serve the folder: `npx serve game`.

- **Click either picture** — a ring lands on both panels when you find one
- **H / HINT button** — a pulsing gold ring circles one unfound difference
- **P** pause · **R** restart · **M** mute
- **Arrow keys / WASD + Space** — move the magnifier and click by keyboard
- Time out and the unfound differences are revealed in dashed gold rings

## What's inside

- `game/index.html` — page shell
- `game/src/config.js` — every tunable number: 7 × 3, 90 s, 2 hints, −3 s
- `game/src/scenes.js` — the 3 procedural observatory scenes and their
  21 programmed differences, difficulty rising scene by scene
- `game/src/audio.js` — synthesized WebAudio chimes (no audio files)
- `game/src/main.js` — game loop, HUD counter, rings, hints, seeded RNG
  (`?seed=`), screenshot staging (`?shot=cover|start|orrery|end`)
- `main.ts` — entry program: copies `game/` + `screenshots/` to the output
  and writes `dossier.json` with the vendored make.fun library
- `screenshots/` — 4 real renders: cover (3 found, 4 left), title, orrery
  hint, and the Chart Master win screen
