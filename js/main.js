(function (window) {
  "use strict";

  function boot() {
    const canvas = document.getElementById("gameCanvas");
    if (!canvas) {
      return;
    }

    const game = new window.RhythmDuel.Game(canvas);
    game.start();
    window.RhythmDuel.instance = game;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})(window);
