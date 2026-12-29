(function (window) {
  "use strict";

  window.RhythmDuel = window.RhythmDuel || {};

  class AmbientParticle {
    constructor(x, y, radius, speedY, color, alpha) {
      this.x = x;
      this.y = y;
      this.radius = radius;
      this.speedY = speedY;
      this.color = color;
      this.alpha = alpha;
    }

    update(dt, height, width) {
      this.y -= this.speedY * dt;
      if (this.y < -10) {
        this.y = height + 10;
        this.x = Math.random() * width;
      }
    }

    draw(ctx) {
      ctx.save();
      ctx.globalAlpha = this.alpha;
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function createAmbientParticles(count, width, height, colors) {
    const list = [];
    for (let i = 0; i < count; i += 1) {
      const color = i % 2 === 0 ? colors.CYAN : colors.MAGENTA;
      list.push(
        new AmbientParticle(
          Math.random() * width,
          Math.random() * height,
          1.2 + Math.random() * 2.2,
          18 + Math.random() * 34,
          color,
          0.18 + Math.random() * 0.42
        )
      );
    }
    return list;
  }

  window.RhythmDuel.Entities = {
    AmbientParticle,
    createAmbientParticles
  };
})(window);
