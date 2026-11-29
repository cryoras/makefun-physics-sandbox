# TUMBLEWORKS — Physics Sandbox

[![make.fun · best-physics-sandbox-game-20261129-0300](https://make.fun/badge/best-physics-sandbox-game-20261129-0300.svg)](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300?utm_source=github&utm_medium=readme&utm_campaign=best-physics-sandbox-game-20261129-0300)
[![rank](https://make.fun/badge/best-physics-sandbox-game-20261129-0300/cryoras/makefun-physics-sandbox/rank.svg)](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-physics-sandbox-game-20261129-0300)
[![reward](https://make.fun/badge/best-physics-sandbox-game-20261129-0300/cryoras/makefun-physics-sandbox/reward.svg)](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300?utm_source=github&utm_medium=readme&utm_campaign=best-physics-sandbox-game-20261129-0300)

![License: MIT](https://img.shields.io/badge/license-MIT-536d53)

TUMBLEWORKS is an original 2D rigid-body physics sandbox game. Build structures
from wood, steel, stone, wheels and wrecking balls on a grid, then run the
simulation and watch them stand, wobble, or tumble. Free Build sandbox plus
three challenges: Tower, Bridge, and Wreck.

Built for [the make.fun "Make the best physics sandbox game" bounty](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300).

## Play locally

No install, build step, account or internet connection is needed. Serve the
`game/` folder with any static HTTP server, for example:

```sh
cd game && python3 -m http.server 8080
```

Open **http://localhost:8080**. Play with keyboard and mouse.

| Control | Action |
| --- | --- |
| Click a part in the toolbar, then click the grid | Place a part (grid snap + ghost preview) |
| R / right-click | Rotate the part being placed |
| Space or Run button | Start / pause the simulation |
| Ctrl+Z / Undo button | Undo the last placement |
| Clear button | Clear the build |

## Screenshots

Deterministic, rendered from the game's own code with `seed=1`:

- `1-cover.jpg` — mid-collapse action, toolbar visible
- `2-build.jpg` — build mode with toolbar, placed parts and ghost preview
- `3-start.jpg` — title screen
- `4-result.jpg` — results screen with score, height, parts used and rebuild button

## Tech

- Physics: matter-js, vendored locally as `game/vendor/matter.min.js`
- All assets local, zero network requests, system font stack only
- Source split by job: `game/src/physics.js`, `parts.js`, `build.js`,
  `render.js`, `input.js`, `audio.js`, `shots.js`, `main.js`, `config.js`
