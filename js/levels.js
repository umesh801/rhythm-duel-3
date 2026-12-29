(function (window) {
  "use strict";

  window.RhythmDuel = window.RhythmDuel || {};

  window.RhythmDuel.LEVELS = Object.freeze([
    Object.freeze({
      id: 1,
      name: "Warmup Pulse",
      bpm: 80,
      accent: "#00e5ff",
      activeLanes: 2,
      keyHints: true,
      attackPattern: Object.freeze([
        { beat: 2, lane: 0 },
        { beat: 3, lane: 1 },
        { beat: 4, lane: 0 },
        { beat: 5, lane: 1 }
      ])
    }),
    Object.freeze({
      id: 2,
      name: "Neon Stride",
      bpm: 90,
      accent: "#3df5b5",
      activeLanes: 4,
      keyHints: false,
      hasHazard: true,
      hazard: Object.freeze({
        warnBeat: 1.5,
        activeBeat: 3,
        lane: 2
      }),
      attackPattern: Object.freeze([
        { beat: 2, lane: 0 },
        { beat: 3, lane: 1 },
        { beat: 4, lane: 2 },
        { beat: 5, lane: 3 },
        { beat: 6, lane: 1 },
        { beat: 7, lane: 2 },
        { beat: 8, lane: 0 },
        { beat: 9, lane: 3 }
      ])
    }),
    Object.freeze({
      id: 3,
      name: "Syncopate",
      bpm: 105,
      accent: "#ffd166",
      activeLanes: 4,
      keyHints: false,
      hasHazard: true,
      hazards: Object.freeze([
        Object.freeze({ warnBeat: 1.5, activeBeat: 2.5, lane: 1 }),
        Object.freeze({ warnBeat: 5, activeBeat: 6, lane: 3 })
      ]),
      attackPattern: Object.freeze([
        { beat: 2, lane: 0 },
        { beat: 2.5, lane: 2 },
        { beat: 3.5, lane: 1 },
        { beat: 4, lane: 3 },
        { beat: 4.5, lane: 0 },
        { beat: 5.5, lane: 3 },
        { beat: 6, lane: 2 },
        { beat: 6.5, lane: 1 },
        { beat: 7.5, lane: 0 },
        { beat: 8, lane: 2 },
        { beat: 8.5, lane: 3 },
        { beat: 9, lane: 1 }
      ])
    }),
    Object.freeze({
      id: 4,
      name: "Overdrive",
      bpm: 120,
      accent: "#ff7b54",
      activeLanes: 4,
      keyHints: false,
      attackPattern: Object.freeze([
        { beat: 2, lane: 0 },
        { beat: 2, lane: 3 },
        { beat: 3, lane: 1 },
        { beat: 3.5, lane: 2, fake: true },
        { beat: 4, lane: 1 },
        { beat: 4, lane: 2 },
        { beat: 5, lane: 0, fake: true },
        { beat: 5.5, lane: 3 },
        { beat: 6, lane: 0 },
        { beat: 6, lane: 2 },
        { beat: 7, lane: 3, fake: true },
        { beat: 7.5, lane: 1 },
        { beat: 8, lane: 1 },
        { beat: 8, lane: 3 },
        { beat: 9, lane: 0 },
        { beat: 9, lane: 2 }
      ])
    }),
    Object.freeze({
      id: 5,
      name: "Final Encore",
      bpm: 135,
      accent: "#ff2d95",
      activeLanes: 4,
      keyHints: false,
      isBoss: true,
      hasHazard: true,
      stages: Object.freeze([
        Object.freeze({
          name: "Stage 1: Opening Volley",
          hazards: Object.freeze([
            Object.freeze({ warnBeat: 2, activeBeat: 3.5, lane: 1 })
          ]),
          attackPattern: Object.freeze([
            { beat: 2, lane: 0 },
            { beat: 2.5, lane: 3 },
            { beat: 3, lane: 1 },
            { beat: 3.5, lane: 2, fake: true },
            { beat: 4, lane: 0 },
            { beat: 4.5, lane: 2 },
            { beat: 5, lane: 1 },
            { beat: 5, lane: 3 },
            { beat: 6, lane: 2 },
            { beat: 6.5, lane: 0 },
            { beat: 7, lane: 3, fake: true },
            { beat: 7.5, lane: 1 },
            { beat: 8, lane: 0 },
            { beat: 8.5, lane: 1 },
            { beat: 9, lane: 2 },
            { beat: 9.5, lane: 3 }
          ])
        }),
        Object.freeze({
          name: "Stage 2: Crossfire",
          hazards: Object.freeze([
            Object.freeze({ warnBeat: 1.5, activeBeat: 2.5, lane: 0 }),
            Object.freeze({ warnBeat: 5.5, activeBeat: 6.5, lane: 3 })
          ]),
          attackPattern: Object.freeze([
            { beat: 2, lane: 1 },
            { beat: 2, lane: 2 },
            { beat: 3, lane: 0, fake: true },
            { beat: 3.5, lane: 3 },
            { beat: 4, lane: 2 },
            { beat: 4.5, lane: 1 },
            { beat: 5, lane: 0 },
            { beat: 5, lane: 3 },
            { beat: 6, lane: 1 },
            { beat: 6.5, lane: 2, fake: true },
            { beat: 7, lane: 0 },
            { beat: 7.5, lane: 2 },
            { beat: 8, lane: 3 },
            { beat: 8.5, lane: 1 },
            { beat: 9, lane: 0 },
            { beat: 9, lane: 2 },
            { beat: 10, lane: 1 },
            { beat: 10.5, lane: 3 }
          ])
        }),
        Object.freeze({
          name: "Stage 3: Encore Barrage",
          hazards: Object.freeze([
            Object.freeze({ warnBeat: 1.5, activeBeat: 2.5, lane: 2 }),
            Object.freeze({ warnBeat: 5, activeBeat: 6, lane: 1 }),
            Object.freeze({ warnBeat: 8, activeBeat: 9, lane: 3 })
          ]),
          attackPattern: Object.freeze([
            { beat: 2, lane: 0 },
            { beat: 2, lane: 3 },
            { beat: 2.5, lane: 1 },
            { beat: 3, lane: 2, fake: true },
            { beat: 3.5, lane: 0 },
            { beat: 4, lane: 1 },
            { beat: 4, lane: 3 },
            { beat: 4.5, lane: 2 },
            { beat: 5, lane: 0, fake: true },
            { beat: 5.5, lane: 3 },
            { beat: 6, lane: 1 },
            { beat: 6.5, lane: 2 },
            { beat: 7, lane: 0 },
            { beat: 7, lane: 2 },
            { beat: 7.5, lane: 3 },
            { beat: 8, lane: 1, fake: true },
            { beat: 8.5, lane: 0 },
            { beat: 9, lane: 2 },
            { beat: 9, lane: 3 },
            { beat: 9.5, lane: 1 },
            { beat: 10, lane: 0 },
            { beat: 10, lane: 3 }
          ])
        })
      ]),
      attackPattern: Object.freeze([
        { beat: 2, lane: 0 },
        { beat: 2.5, lane: 3 },
        { beat: 3, lane: 1 },
        { beat: 3.5, lane: 2, fake: true }
      ])
    })
  ]);
})(window);
