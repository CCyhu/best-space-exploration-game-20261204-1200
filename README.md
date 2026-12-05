[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/CCyhu/best-space-exploration-game-20261204-1200/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/CCyhu/best-space-exploration-game-20261204-1200/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

# STARDRIFT — Chart the Ember Reach

A complete, original space exploration game for the make.fun bounty
[Make the best space exploration game](https://make.fun/bounty/best-space-exploration-game-20261204-1200).

Fly a survey ship across the Ember Reach: thrust with WASD or arrows,
scan with SPACE, dock slow to harvest, and chart all ten planets plus
three lost relics — before the fuel runs out.

- Static files under `game/` — open `game/index.html` in desktop Chrome, no network.
- `main.ts` hands the game in: it copies `game/` and `screenshots/` to `/output`
  and writes `/output/dossier.json` with the kit's `vendor/makefun-game.ts`.
- Screenshots: `screenshots/` (1-start, 2-cruise, 3-scan, 4-complete),
  staged deterministically with `?shot=start|cruise|scan|complete&seed=1`.

Serve locally: `node serve.ts`, then open http://localhost:8080.
