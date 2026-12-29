(function (window) {
  "use strict";

  window.RhythmDuel = window.RhythmDuel || {};

  class Game {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.config = window.RhythmDuel.CONFIG;
      this.levels = window.RhythmDuel.LEVELS;
      this.input = new window.RhythmDuel.InputManager();
      this.state = this.config.STATES.TITLE;

      this.elapsed = 0;
      this.lastTime = 0;
      this.rafId = null;

      this.particles = window.RhythmDuel.Entities.createAmbientParticles(
        38,
        this.config.WIDTH,
        this.config.HEIGHT,
        this.config.COLORS
      );

      this._loop = this._loop.bind(this);
    }

    start() {
      this.input.attach();
      this.lastTime = performance.now();
      this.rafId = window.requestAnimationFrame(this._loop);
    }

    stop() {
      if (this.rafId !== null) {
        window.cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      this.input.detach();
    }

    _loop(now) {
      const rawDt = (now - this.lastTime) / 1000;
      const dt = Math.min(Math.max(rawDt, 0), this.config.FIXED_MAX_DT);
      this.lastTime = now;

      this.update(dt);
      this.render();
      this.input.endFrame();

      this.rafId = window.requestAnimationFrame(this._loop);
    }

    update(dt) {
      this.elapsed += dt;
      for (let i = 0; i < this.particles.length; i += 1) {
        this.particles[i].update(dt, this.config.HEIGHT, this.config.WIDTH);
      }
    }

    render() {
      const ctx = this.ctx;
      const width = this.config.WIDTH;
      const height = this.config.HEIGHT;
      const colors = this.config.COLORS;

      const bg = ctx.createLinearGradient(0, 0, 0, height);
      bg.addColorStop(0, colors.BG_TOP);
      bg.addColorStop(1, colors.BG_BOTTOM);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      this._drawBackgroundGrid(ctx, width, height, colors);

      for (let i = 0; i < this.particles.length; i += 1) {
        this.particles[i].draw(ctx);
      }

      this._drawTitleScreen(ctx, width, height, colors);
    }

    _drawBackgroundGrid(ctx, width, height, colors) {
      const horizonY = height * 0.62;
      const scroll = (this.elapsed * 28) % 40;

      ctx.save();
      ctx.strokeStyle = colors.GRID;
      ctx.lineWidth = 1;

      for (let y = horizonY + scroll; y < height; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      const centerX = width * 0.5;
      for (let i = -6; i <= 6; i += 1) {
        ctx.beginPath();
        ctx.moveTo(centerX + i * 56, horizonY);
        ctx.lineTo(centerX + i * 165, height);
        ctx.stroke();
      }

      ctx.strokeStyle = "rgba(255, 45, 149, 0.28)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      ctx.lineTo(width, horizonY);
      ctx.stroke();
      ctx.restore();
    }

    _drawTitleScreen(ctx, width, height, colors) {
      const centerX = width * 0.5;
      const centerY = height * 0.44;
      const pulse = 0.5 + 0.5 * Math.sin(this.elapsed * 3.2);

      ctx.save();

      const glowLeft = ctx.createRadialGradient(
        centerX - 180,
        centerY,
        10,
        centerX - 180,
        centerY,
        220
      );
      glowLeft.addColorStop(0, "rgba(0, 229, 255, 0.22)");
      glowLeft.addColorStop(1, "rgba(0, 229, 255, 0)");
      ctx.fillStyle = glowLeft;
      ctx.fillRect(0, 0, width, height);

      const glowRight = ctx.createRadialGradient(
        centerX + 180,
        centerY,
        10,
        centerX + 180,
        centerY,
        220
      );
      glowRight.addColorStop(0, "rgba(255, 45, 149, 0.22)");
      glowRight.addColorStop(1, "rgba(255, 45, 149, 0)");
      ctx.fillStyle = glowRight;
      ctx.fillRect(0, 0, width, height);

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      ctx.font = "900 78px system-ui, -apple-system, Segoe UI, sans-serif";
      ctx.shadowColor = colors.CYAN;
      ctx.shadowBlur = 18 + pulse * 10;
      ctx.fillStyle = colors.WHITE;
      ctx.fillText("RHYTHM DUEL", centerX, centerY);

      ctx.shadowBlur = 0;
      ctx.font = "600 18px system-ui, -apple-system, Segoe UI, sans-serif";
      ctx.fillStyle = colors.MUTED;
      ctx.fillText("5 LEVELS  •  2D ARCADE", centerX, centerY + 62);

      ctx.restore();
    }
  }

  window.RhythmDuel.Game = Game;
})(window);
