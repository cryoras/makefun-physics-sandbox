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
| R / Shift+R | Rotate 15° / 90° |
| Right-click a placed part | Remove it |
| G / 1–6 | Toggle snap / select a part |
| Space or Run button | Start / pause the simulation |
| Z / Undo button | Undo the last placement |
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


Bridge steel girders bolt automatically when their ends meet within 16 pixels.
Ends resting on either ledge (near floor height) anchor to the workshop. Try
six horizontal girders at x=464,592,720,848,976,1104 and y=648. Tower parts
remain unanchored. In Wreck, run first, then click in the arena to fire each
of three balls. Rebuild restores the last pre-simulation blueprint.

## Export and capture

With Node 22+ (TypeScript support) or Bun:

```sh
MAKEFUN_OUTPUT_DIR=/tmp/tumbleworks-output node main.ts
```

The exporter copies `game/`, `screenshots/`, and writes the official dossier.
The unchanged kit library is `vendor/makefun-game.ts`.

`tools/capture.cjs` starts its own local static server and uses Playwright
Chromium at 1280×800, JPEG quality 88, to save the four unedited captures.
It waits for `window.__shotReady` on the routes in `shots.json`. Set
`PLAYWRIGHT_MODULE` to an installed Playwright package path if needed.
All scenes use the real placement, launch, fixed-step physics and scoring code.

Matter.js 0.20.0 is the supplied official minified build (MIT), SHA-256
`72d30be0f579eb02ce1e0b6f9d359a4f392e6837e5a26ba8be5dbee7f88e24ae`.
