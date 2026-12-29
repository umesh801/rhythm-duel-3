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

  class HitSpark {
    constructor(x, y, vx, vy, color, size, life) {
      this.x = x;
      this.y = y;
      this.vx = vx;
      this.vy = vy;
      this.color = color;
      this.size = size;
      this.life = life;
      this.maxLife = life;
    }

    update(dt) {
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.vy += 180 * dt;
      this.life -= dt;
    }

    draw(ctx) {
      if (this.life <= 0) {
        return;
      }
      ctx.save();
      ctx.globalAlpha = Math.max(0, this.life / this.maxLife);
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function spawnHitSparks(x, y, color, count) {
    const sparks = [];
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = 90 + Math.random() * 140;
      sparks.push(
        new HitSpark(
          x,
          y,
          Math.cos(angle) * speed,
          Math.sin(angle) * speed - 40,
          color,
          2 + Math.random() * 2.5,
          0.25 + Math.random() * 0.2
        )
      );
    }
    return sparks;
  }

  class Duelist {
    constructor(x, y, facing, primaryColor, accentColor, label) {
      this.x = x;
      this.y = y;
      this.facing = facing; // 1 = right (player), -1 = left (opponent)
      this.primaryColor = primaryColor;
      this.accentColor = accentColor;
      this.label = label;
      this.animTimer = 0;
      this.animType = null;
    }

    triggerAnim(type, duration) {
      this.animType = type;
      this.animTimer = duration || 0.22;
    }

    updateAnim(dt) {
      if (this.animTimer > 0) {
        this.animTimer = Math.max(0, this.animTimer - dt);
        if (this.animTimer === 0) {
          this.animType = null;
        }
      }
    }

    draw(ctx, elapsed) {
      const bob = Math.sin(elapsed * 4 + (this.facing > 0 ? 0 : Math.PI)) * 5;
      let offsetX = 0;
      if (this.animTimer > 0 && this.animType === "attack") {
        offsetX = this.facing * 26 * (this.animTimer / 0.22);
      } else if (this.animTimer > 0 && this.animType === "hurt") {
        offsetX = -this.facing * 14 * (this.animTimer / 0.22);
      }
      const cx = this.x + offsetX;
      const cy = this.y + bob;

      ctx.save();

      // Floor shadow / spotlight ring
      ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
      ctx.beginPath();
      ctx.ellipse(this.x, this.y + 82, 54, 14, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = this.primaryColor;
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.5;
      ctx.beginPath();
      ctx.ellipse(this.x, this.y + 82, 46, 10, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;

      ctx.translate(cx, cy);
      ctx.scale(this.facing, 1);

      // Legs
      ctx.fillStyle = "#1f1938";
      ctx.fillRect(-20, 34, 14, 44);
      ctx.fillRect(6, 34, 14, 44);

      // Boots
      ctx.fillStyle = this.primaryColor;
      ctx.fillRect(-22, 68, 20, 10);
      ctx.fillRect(4, 68, 22, 10);

      // Torso
      ctx.fillStyle = "#261f47";
      ctx.beginPath();
      ctx.roundRect(-26, -18, 52, 56, 10);
      ctx.fill();
      ctx.strokeStyle = this.primaryColor;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Chest core
      ctx.fillStyle = this.accentColor;
      ctx.beginPath();
      ctx.moveTo(0, -4);
      ctx.lineTo(12, 8);
      ctx.lineTo(0, 20);
      ctx.lineTo(-12, 8);
      ctx.closePath();
      ctx.fill();

      // Arms
      ctx.fillStyle = "#1f1938";
      ctx.beginPath();
      ctx.roundRect(-40, -10, 14, 40, 6);
      ctx.fill();
      ctx.beginPath();
      ctx.roundRect(24, -14, 16, 40, 6);
      ctx.fill();
      ctx.strokeStyle = this.accentColor;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Head
      ctx.fillStyle = "#2c2352";
      ctx.beginPath();
      ctx.arc(0, -42, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = this.primaryColor;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Visor
      ctx.fillStyle = this.accentColor;
      ctx.beginPath();
      ctx.roundRect(2, -50, 18, 12, 4);
      ctx.fill();

      ctx.restore();

      // Label
      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "700 13px system-ui, -apple-system, Segoe UI, sans-serif";
      ctx.fillStyle = this.primaryColor;
      ctx.fillText(this.label, this.x, this.y + 108);
      ctx.restore();
    }
  }

  function drawArena(ctx, board, laneKeys, laneCodes, colors, input) {
    const totalWidth = board.LANE_COUNT * board.LANE_WIDTH;
    const laneHeight = board.LANE_BOTTOM_Y - board.LANE_TOP_Y;
    const laneColors = [colors.CYAN, colors.GOLD, colors.GOLD, colors.MAGENTA];

    ctx.save();

    // Board background
    ctx.fillStyle = "rgba(13, 10, 31, 0.84)";
    ctx.fillRect(board.START_X, board.LANE_TOP_Y, totalWidth, laneHeight);

    // Individual lanes
    for (let i = 0; i < board.LANE_COUNT; i += 1) {
      const lx = board.START_X + i * board.LANE_WIDTH;
      const isPressed = input && input.isDown(laneCodes[i]);

      if (isPressed) {
        const laneGrad = ctx.createLinearGradient(0, board.LANE_TOP_Y, 0, board.LANE_BOTTOM_Y);
        laneGrad.addColorStop(0, "rgba(255, 255, 255, 0.02)");
        laneGrad.addColorStop(1, "rgba(0, 229, 255, 0.22)");
        ctx.fillStyle = laneGrad;
        ctx.fillRect(lx, board.LANE_TOP_Y, board.LANE_WIDTH, laneHeight);
      }

      // Lane divider
      ctx.strokeStyle = "rgba(158, 150, 194, 0.24)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(lx, board.LANE_TOP_Y);
      ctx.lineTo(lx, board.LANE_BOTTOM_Y);
      ctx.stroke();

      // Hit receptor
      const receptorX = lx + 10;
      const receptorW = board.LANE_WIDTH - 20;
      const receptorY = board.HIT_LINE_Y - 12;
      ctx.fillStyle = isPressed ? laneColors[i] : "rgba(255, 255, 255, 0.06)";
      ctx.strokeStyle = laneColors[i];
      ctx.lineWidth = isPressed ? 3 : 2;
      ctx.beginPath();
      ctx.roundRect(receptorX, receptorY, receptorW, 24, 6);
      ctx.fill();
      ctx.stroke();

      // Key label below hit line
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "800 18px system-ui, -apple-system, Segoe UI, sans-serif";
      ctx.fillStyle = isPressed ? colors.WHITE : laneColors[i];
      ctx.fillText(laneKeys[i], lx + board.LANE_WIDTH * 0.5, board.HIT_LINE_Y + 42);
    }

    // Right outer border
    ctx.strokeStyle = "rgba(158, 150, 194, 0.35)";
    ctx.lineWidth = 2;
    ctx.strokeRect(board.START_X, board.LANE_TOP_Y, totalWidth, laneHeight);

    // Hit line
    ctx.strokeStyle = colors.WHITE;
    ctx.lineWidth = 3;
    ctx.shadowColor = colors.CYAN;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(board.START_X - 10, board.HIT_LINE_Y);
    ctx.lineTo(board.START_X + totalWidth + 10, board.HIT_LINE_Y);
    ctx.stroke();

    ctx.restore();
  }

  function drawNote(ctx, board, lane, y, color, isFake) {
    const x = board.START_X + lane * board.LANE_WIDTH + 10;
    const width = board.LANE_WIDTH - 20;
    const height = 18;

    ctx.save();
    if (isFake) {
      ctx.fillStyle = "rgba(40, 10, 26, 0.9)";
      ctx.strokeStyle = "#ff2d55";
      ctx.lineWidth = 2.5;
      ctx.setLineDash([5, 3]);
      ctx.beginPath();
      ctx.roundRect(x, y - height * 0.5, width, height, 6);
      ctx.fill();
      ctx.stroke();

      ctx.setLineDash([]);
      ctx.strokeStyle = "#ff2d55";
      ctx.lineWidth = 2;
      const cx = x + width * 0.5;
      ctx.beginPath();
      ctx.moveTo(cx - 7, y - 5);
      ctx.lineTo(cx + 7, y + 5);
      ctx.moveTo(cx + 7, y - 5);
      ctx.lineTo(cx - 7, y + 5);
      ctx.stroke();
      ctx.restore();
      return;
    }

    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.roundRect(x, y - height * 0.5, width, height, 6);
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
    ctx.beginPath();
    ctx.roundRect(x + 6, y - height * 0.5 + 3, width - 12, 5, 3);
    ctx.fill();
    ctx.restore();
  }

  window.RhythmDuel.Entities = {
    AmbientParticle,
    createAmbientParticles,
    HitSpark,
    spawnHitSparks,
    Duelist,
    drawArena,
    drawNote
  };
})(window);
