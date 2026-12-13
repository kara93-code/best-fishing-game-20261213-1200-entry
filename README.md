# DAWN LEDGER — 12 Species, 3 Tides, One Harbor

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/kara93-code/best-fishing-game-20261213-1200-entry/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/kara93-code/best-fishing-game-20261213-1200-entry/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

Entered in [Make the best fishing game](https://make.fun/bounty/best-fishing-game-20261213-1200) on make.fun.

A dawn harbor fishing game in plain canvas JavaScript. No build step, no
network: open `game/index.html` in a desktop browser, or run `node serve.ts`
and visit http://localhost:8080.

## The loop

Cast, read the bite, reel against line tension, weigh the fish, log it in
today's ledger, spend the coins in the shop, and reach deeper water where
rarer fish pay more. Every catch changes the next cast.

- **3 spots** — The Pier, Reed Edge, Deep Channel (the channel needs the
  Harbor Rod).
- **3 tides** — Dawn, Morning, Ebb. The tide turns every four casts and
  different species bite.
- **12 species** — from Ember Sprat to the dawn-only First-Light Koi, each
  with its own spots, tides, weight range and price per kilo.
- **Read the bite** — quick dips mean a small fish, a long slow pull means a
  big one. Press SPACE the moment the bobber dives.
- **Tension reeling** — hold to reel, release while the fish runs, or the
  line snaps at full tension.
- **Gear** — three rods (cast distance, depth, line strength) and three
  baits (small fish, bottom fish, valuable fish).
- **Day target** — log 240 coins of fish before the day is done.

## Controls

- Hold and release SPACE (or mouse) — charge and throw the cast
- SPACE when the bobber dives — hook the fish
- Hold SPACE to reel, release during a run — land it without snapping
- 1 / 2 / 3 — choose spot · B — switch bait · T — log/shop tab
- Click the shop panel to buy rods and bait

## Layout

- `game/src/species.js` — the twelve species and how a catch is picked/weighed
- `game/src/world.js` — spots, tides, rods, bait, day target
- `game/src/render.js` — all drawing: sky, water, angler, line, fish, panel
- `game/src/main.js` — game state, input, the cast/bite/reel loop
- `main.ts` — hands game/ + screenshots/ to /output with a dossier
- `screenshots/` — four real renders of the game (cover first)

MIT licensed. All names, art and species are original.
