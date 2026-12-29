# Rhythm Duel

A plain JavaScript 2D canvas rhythm game rendered on a `960x600` canvas.

## Current Phase
- Delta-time loop capped at `0.033s`.
- Game states: `MENU`, `PLAYING`, `PAUSED`, `WIN`, `LOSE`.
- Input tracking: `D`, `F`, `J`, `K`, `Space`, `P`, `R` (and `Enter` to start/restart), ignores key repeat, prevents page scroll, and clears keys on window blur.
- Arena rendering: Canvas-drawn player, opponent, 4 lanes (`D`, `F`, `J`, `K` with press feedback), and glowing hit line.
- Audio timing: Notes are timed from `AudioContext.currentTime` using the level's BPM, initialized only after a click or key press.
- Attack patterns: Each level stores `{ beat, lane }` arrays in `js/levels.js` that spawn falling notes reaching the hit line on beat.
- Turn phases: Opponent plays the pattern during `LISTEN` (with Web Audio tones), then the player repeats it on beat during `COUNTER`.
- Timing judgement: `<= 60 ms` is `PERFECT`, `<= 120 ms` is `GOOD`, otherwise `MISS`. Each note is judged once.
- Combat & HP: Hits damage the opponent (boosted by `combo`), misses damage the player and reset combo. Reaching `0` HP triggers `WIN` or `LOSE`.
- HUD: Displays both HP bars, score, combo, level, match timer (`MM:SS`, stops while paused), and `LISTEN` / `COUNTER` phase.
- Overlays & reset: Styled `PAUSED`, `WIN`, and `LOSE` overlays. `R` resets HP, combo, score, notes, timer, and beat clock; pause/resume keeps notes in sync with the audio clock.
- Level 1 tuning: All patterns live in `js/levels.js`; Level 1 runs at `80 BPM` with 2 active lanes (`D`/`F`), a 4-note pattern, and on-screen key hints during `COUNTER`.
- Level 2 hazard: Runs at `90 BPM` with 4 lanes and a warned lane hazard that blocks the lane until cleared with `Space`.
- Level 3 syncopation: Runs at `105 BPM` with off-beat notes (`.5` beat offsets) and more frequent lane hazards.
- Level 4 overdrive: Runs at `120 BPM` with double notes and marked fake-out notes (`X`) that must not be pressed.
- Level 5 boss: Runs at `135 BPM` across 3 escalating stages with long patterns, multiple lane hazards, double notes, and fake-outs.
- Level select & save: Select unlocked levels on the menu (`←`/`→` or click). Unlock order and best scores persist in `localStorage` inside `try/catch`.
- Visual juice: Lane flashes, radial hit sparks, duelist attack/counter lunge & recoil animations, and a scaling combo pulse.
- Audio SFX & How to Play: Synthesized Web Audio beeps for `action`, `success`, `damage`, and `win` (unlocked on first user gesture), `M` to mute, and `H` on the menu for the How to Play screen.

## Project Structure
- `index.html` — Entry page containing the `960x600` `<canvas>`.
- `style.css` — Layout and dark neon arcade styling.
- `js/config.js` — Canvas dimensions, states, and color palette.
- `js/input.js` — Keyboard input manager.
- `js/entities.js` — Visual entities (ambient particles for the title screen).
- `js/levels.js` — Metadata for all 5 levels.
- `js/game.js` — Main game loop and title screen renderer.
- `js/main.js` — Application bootstrap.
- `RULES.md` — Project development rules.

## Run Locally
Open `index.html` directly in a browser, or serve the folder with any static HTTP server.
