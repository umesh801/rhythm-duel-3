(function (window) {
  "use strict";

  window.RhythmDuel = window.RhythmDuel || {};

  window.RhythmDuel.LEVELS = Object.freeze([
    Object.freeze({
      id: 1,
      name: "Warmup Pulse",
      bpm: 96,
      accent: "#00e5ff"
    }),
    Object.freeze({
      id: 2,
      name: "Neon Stride",
      bpm: 112,
      accent: "#3df5b5"
    }),
    Object.freeze({
      id: 3,
      name: "Syncopate",
      bpm: 128,
      accent: "#ffd166"
    }),
    Object.freeze({
      id: 4,
      name: "Overdrive",
      bpm: 144,
      accent: "#ff7b54"
    }),
    Object.freeze({
      id: 5,
      name: "Final Encore",
      bpm: 160,
      accent: "#ff2d95"
    })
  ]);
})(window);
