# Gobble Run — The Great Turkey Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/shadowmartin347-web/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/shadowmartin347-web/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

A turkey escape game for the make.fun bounty
[turkey-run-game-01](https://make.fun/bounty/turkey-run-game-01).

![make.fun entry](https://make.fun/favicon.ico) Built for make.fun · program/v1 · Node 22, no build step

Thanksgiving is coming and you are the main course. Play the turkey:
outrun the farmer across the farmyard and the barnyard, brave his kitchen
of glowing ovens and falling carving knives, and reach the forest gate
1,500 metres away. Every stumble lets the farmer close in — three hearts,
one turkey, no dinner.

## Play

```sh
node serve.ts          # serves game/ on http://localhost:8080
```

- **Space / ↑ / W or click** — jump; press again mid-air for a double jump
- **↓ / S** — duck under trouble
- **Enter or click** — start, and restart from the end screens
- Grab corn for score and breathing room; mud slows you down and the
  farmer knows it.

## Hand in

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts   # copies game/ + screenshots/ and writes dossier.json
```

The game is plain static files under `game/` (canvas 2D, ES modules,
synthesized WebAudio sounds, all art drawn in code — no assets, no
network). Screenshots under `screenshots/` are real renders of the game
taken with its deterministic `?shot=` scenes.
