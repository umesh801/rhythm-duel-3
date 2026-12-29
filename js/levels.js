(function (window) {
  "use strict";

  window.RhythmDuel = window.RhythmDuel || {};

  window.RhythmDuel.LEVELS = Object.freeze([
    Object.freeze({
      id: 1,
      name: "Warmup Pulse",
      bpm: 96,
      accent: "#00e5ff",
      attackPattern: Object.freeze([
        { beat: 2, lane: 0 },
        { beat: 3, lane: 1 },
        { beat: 4, lane: 2 },
        { beat: 5, lane: 3 },
        { beat: 6, lane: 2 },
        { beat: 7, lane: 1 },
        { beat: 8, lane: 0 },
        { beat: 9, lane: 3 },
        { beat: 10, lane: 1 },
        { beat: 11, lane: 2 },
        { beat: 12, lane: 0 },
        { beat: 13, lane: 3 }
      ])
    }),
    Object.freeze({
      id: 2,
      name: "Neon Stride",
      bpm: 112,
      accent: "#3df5b5",
      attackPattern: Object.freeze([
        { beat: 2, lane: 0 },
        { beat: 2.5, lane: 1 },
        { beat: 3, lane: 2 },
        { beat: 4, lane: 3 },
        { beat: 4.5, lane: 2 },
        { beat: 5, lane: 1 },
        { beat: 6, lane: 0 },
        { beat: 6.5, lane: 3 },
        { beat: 7, lane: 1 },
        { beat: 8, lane: 2 },
        { beat: 8.5, lane: 0 },
        { beat: 9, lane: 3 },
        { beat: 10, lane: 1 },
        { beat: 10.5, lane: 2 }
      ])
    }),
    Object.freeze({
      id: 3,
      name: "Syncopate",
      bpm: 128,
      accent: "#ffd166",
      attackPattern: Object.freeze([
        { beat: 2, lane: 0 },
        { beat: 2.5, lane: 2 },
        { beat: 3, lane: 1 },
        { beat: 3.5, lane: 3 },
        { beat: 4, lane: 0 },
        { beat: 4.5, lane: 3 },
        { beat: 5, lane: 2 },
        { beat: 5.5, lane: 1 },
        { beat: 6, lane: 0 },
        { beat: 6.5, lane: 1 },
        { beat: 7, lane: 2 },
        { beat: 7.5, lane: 3 },
        { beat: 8, lane: 2 },
        { beat: 8.5, lane: 0 },
        { beat: 9, lane: 3 },
        { beat: 9.5, lane: 1 }
      ])
    }),
    Object.freeze({
      id: 4,
      name: "Overdrive",
      bpm: 144,
      accent: "#ff7b54",
      attackPattern: Object.freeze([
        { beat: 2, lane: 0 },
        { beat: 2.5, lane: 1 },
        { beat: 3, lane: 0 },
        { beat: 3.5, lane: 2 },
        { beat: 4, lane: 3 },
        { beat: 4.5, lane: 2 },
        { beat: 5, lane: 3 },
        { beat: 5.5, lane: 1 },
        { beat: 6, lane: 0 },
        { beat: 6.5, lane: 3 },
        { beat: 7, lane: 1 },
        { beat: 7.5, lane: 2 },
        { beat: 8, lane: 0 },
        { beat: 8.5, lane: 2 },
        { beat: 9, lane: 1 },
        { beat: 9.5, lane: 3 },
        { beat: 10, lane: 0 },
        { beat: 10.5, lane: 3 }
      ])
    }),
    Object.freeze({
      id: 5,
      name: "Final Encore",
      bpm: 160,
      accent: "#ff2d95",
      attackPattern: Object.freeze([
        { beat: 2, lane: 0 },
        { beat: 2.5, lane: 3 },
        { beat: 3, lane: 1 },
        { beat: 3.5, lane: 2 },
        { beat: 4, lane: 0 },
        { beat: 4.5, lane: 2 },
        { beat: 5, lane: 1 },
        { beat: 5.5, lane: 3 },
        { beat: 6, lane: 2 },
        { beat: 6.5, lane: 0 },
        { beat: 7, lane: 3 },
        { beat: 7.5, lane: 1 },
        { beat: 8, lane: 0 },
        { beat: 8.5, lane: 1 },
        { beat: 9, lane: 2 },
        { beat: 9.5, lane: 3 },
        { beat: 10, lane: 3 },
        { beat: 10.5, lane: 2 },
        { beat: 11, lane: 1 },
        { beat: 11.5, lane: 0 }
      ])
    })
  ]);
})(window);
