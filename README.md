# Rhythm Duel

A plain JavaScript 2D Canvas rhythm battle game rendered on a fixed `960x600` canvas with zero external libraries.

## Controls
- **`D` / `F` / `J` / `K`** — Play notes on beat during `COUNTER`
- **`Space`** — Clear warned or active lane hazard
- **`P`** — Pause / Resume (keeps beat clock and notes in sync)
- **`R`** — Restart current level (resets HP, combo, score, notes, timer, and beat clock)
- **`M`** — Mute / Unmute synthesized Web Audio sound effects
- **`H`** — Toggle How to Play overlay on the menu
- **`Enter`** — Start selected level / restart from `WIN` or `LOSE`
- **`←` / `→` or Click** — Select unlocked level on the menu

## Levels
| Level | Name | BPM | Features |
| :--- | :--- | :---: | :--- |
| 1 | Warmup Pulse | 80 | 2 active lanes (`D`/`F`), 4-note patterns, key hints |
| 2 | Neon Stride | 90 | 4 lanes, warned lane hazard (`Space` to clear) |
| 3 | Syncopate | 105 | Off-beat notes (`.5` offsets), more frequent lane hazards |
| 4 | Overdrive | 120 | Double notes, marked fake-out notes (`X`) that must not be pressed |
| 5 | Final Encore | 135 | 3-stage boss battle with long patterns, hazards, double notes, and fake-outs |

## How to Run
Open `index.html` directly in any modern web browser, or serve this folder using a local static HTTP server. Audio unlocks automatically after the first click or key press.

## Project Structure
- `index.html` — Entry page with the `960x600` `<canvas>`
- `style.css` — Centered dark neon arcade layout
- `js/config.js` — Dimensions, states, phases, timing windows, combat constants, and colors
- `js/input.js` — Keyboard input manager (ignores key repeat, prevents scroll, clears on blur)
- `js/entities.js` — Ambient particles, hit sparks, duelist sprites/animations, lane board, and notes
- `js/levels.js` — All 5 level definitions, attack patterns, hazards, and boss stages
- `js/game.js` — Single `requestAnimationFrame` delta-time loop (capped at `0.033s`), audio clock, combat, HUD, overlays, and `localStorage` save inside `try/catch`
- `js/main.js` — Application bootstrap
- `RULES.md` — Project rules
