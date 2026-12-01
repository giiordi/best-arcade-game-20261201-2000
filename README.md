# DEBRIS DASH: Orbital Janitor

![Browser: Desktop Chrome](https://img.shields.io/badge/browser-desktop_Chrome-62dce5)
![License: MIT](https://img.shields.io/badge/license-MIT-f5ad49)
![Dependencies: Zero](https://img.shields.io/badge/dependencies-zero-83c79d)

The orbit is a mess. You're on cleanup duty. Fly a compact salvage tug through a moving debris field, grab cyan cargo, and take a calculated risk for the gold tucked beside the rocks. An original, code-drawn arcade game with synthesized sound and instant restarts.

## Play

Serve `game/` with any static server, for example `python3 -m http.server 8000 --directory game`, and open `localhost:8000`. There is no install or build step. Click or press Enter to start.

- **Steer:** mouse, WASD, or arrow keys. Keyboard direction takes priority while held.
- **Boost:** hold Space or the left mouse button.
- **Shield pulse:** Shift or right-click. Shatters the nearest rock within the pulse radius, costs 25 points, and recharges in 3 seconds. A pulse requires at least 25 points.
- **Pause / resume:** P or Escape. Switching tabs pauses automatically.
- **Restart:** R, instantly, including after game over.
- **Sound:** M or the sound button.

Cyan pods earn **10 points**, golden pods **50 points**. Every **20 pods** advances the wave, increasing rock count and speed and adding cargo. A collision removes one of three lives, briefly stuns the tug, and gives a short recovery shield. Gold pods spawn beside asteroids. Stay alive and choose your risks.

## Implementation

Everything visible is drawn by Canvas or native HTML/CSS; no image, font, or audio assets and no network calls. Five small JavaScript modules separate the loop/input, entities/collision, waves/scoring, rendering, and audio. The display fits the viewport with a fixed 1280 × 800 logical playfield.

`?shot=cover`, `?shot=wave`, `?shot=over`, and `?shot=title` select seeded, frozen game states for reproducible Chromium captures. Enter or click starts a fresh run; R always restarts. The same entities and renderer power both presets and live play.

Run `MAKEFUN_OUTPUT_DIR=out node main.ts` with Node 22 or newer to copy the static game and screenshots and generate the canonical dossier. The only vendored file is the unmodified make.fun dossier helper.

Competition: https://make.fun/c/best-arcade-game-20261201-2000

Referral code: v0wjehd6

MIT licensed. See LICENSE.
