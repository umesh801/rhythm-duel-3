(function (window) {
  "use strict";

  window.RhythmDuel = window.RhythmDuel || {};

  window.RhythmDuel.CONFIG = Object.freeze({
    WIDTH: 960,
    HEIGHT: 600,
    FIXED_MAX_DT: 0.033,
    TOTAL_LEVELS: 5,
    NOTE_APPROACH_TIME: 1.6,
    TIMING: Object.freeze({
      PERFECT: 0.06,
      GOOD: 0.12
    }),
    COMBAT: Object.freeze({
      MAX_HP: 100,
      PERFECT_DAMAGE: 10,
      GOOD_DAMAGE: 6,
      MISS_DAMAGE: 12,
      COMBO_BONUS_PER_STACK: 1
    }),
    LANE_KEYS: Object.freeze(["D", "F", "J", "K"]),
    LANE_CODES: Object.freeze(["KeyD", "KeyF", "KeyJ", "KeyK"]),
    BOARD: Object.freeze({
      LANE_COUNT: 4,
      LANE_WIDTH: 76,
      LANE_TOP_Y: 82,
      LANE_BOTTOM_Y: 548,
      HIT_LINE_Y: 472,
      START_X: 328
    }),
    STATES: Object.freeze({
      MENU: "MENU",
      PLAYING: "PLAYING",
      PAUSED: "PAUSED",
      WIN: "WIN",
      LOSE: "LOSE"
    }),
    PHASES: Object.freeze({
      LISTEN: "LISTEN",
      COUNTER: "COUNTER"
    }),
    COLORS: Object.freeze({
      BG_TOP: "#0b081a",
      BG_BOTTOM: "#1a0f33",
      GRID: "rgba(0, 229, 255, 0.12)",
      CYAN: "#00e5ff",
      MAGENTA: "#ff2d95",
      GOLD: "#ffd166",
      WHITE: "#f4f1ff",
      MUTED: "#9e96c2",
      PANEL: "rgba(13, 10, 31, 0.72)"
    })
  });
})(window);
