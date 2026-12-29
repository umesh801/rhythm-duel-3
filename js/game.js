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
      this.state = this.config.STATES.MENU;
      this.currentLevelIndex = 0;

      this.elapsed = 0;
      this.lastTime = 0;
      this.rafId = null;

      this.audioCtx = null;
      this.songStartTime = 0;
      this.pauseStartTime = 0;
      this.songTime = 0;
      this.notes = [];
      this.turnPhase = this.config.PHASES.LISTEN;
      this.phaseEndTime = 0;
      this.laneFreqs = [261.63, 329.63, 392.0, 523.25];
      this.lastJudgement = null;
      this.judgementTimer = 0;

      this.playerHp = this.config.COMBAT.MAX_HP;
      this.opponentHp = this.config.COMBAT.MAX_HP;
      this.combo = 0;
      this.score = 0;
      this.matchTime = 0;
      this.hazard = null;
      this.hazards = [];
      this.bossStageIndex = 0;

      this.laneFlash = [0, 0, 0, 0];
      this.sparks = [];
      this.comboPulse = 0;

      this.muted = false;
      this.showHowToPlay = false;

      this.storageKey = "rhythm_duel_save_v1";
      this.unlockedLevel = 1;
      this.bestScores = {};
      this._loadProgress();

      this._onFirstGesture = this._handleFirstGesture.bind(this);
      this._onCanvasClick = this._handleCanvasClick.bind(this);

      this.particles = window.RhythmDuel.Entities.createAmbientParticles(
        38,
        this.config.WIDTH,
        this.config.HEIGHT,
        this.config.COLORS
      );

      this.player = new window.RhythmDuel.Entities.Duelist(
        164,
        380,
        1,
        this.config.COLORS.CYAN,
        this.config.COLORS.GOLD,
        "PLAYER"
      );

      this.opponent = new window.RhythmDuel.Entities.Duelist(
        796,
        380,
        -1,
        this.config.COLORS.MAGENTA,
        this.config.COLORS.GOLD,
        "OPPONENT"
      );

      this._loop = this._loop.bind(this);
    }

    _loadProgress() {
      try {
        const raw = window.localStorage.getItem(this.storageKey);
        if (!raw) {
          return;
        }
        const data = JSON.parse(raw);
        if (data && typeof data === "object") {
          const unlocked = Number(data.unlockedLevel);
          if (Number.isFinite(unlocked) && unlocked >= 1) {
            this.unlockedLevel = Math.min(this.config.TOTAL_LEVELS, Math.floor(unlocked));
          }
          if (data.bestScores && typeof data.bestScores === "object") {
            this.bestScores = data.bestScores;
          }
        }
      } catch (_err) {
        // Ignore storage errors (private mode, quota, disabled storage)
      }
    }

    _saveProgress() {
      try {
        window.localStorage.setItem(
          this.storageKey,
          JSON.stringify({
            unlockedLevel: this.unlockedLevel,
            bestScores: this.bestScores
          })
        );
      } catch (_err) {
        // Ignore storage errors
      }
    }

    _recordLevelWin() {
      const level = this.levels[this.currentLevelIndex] || this.levels[0];
      const prevBest = Number(this.bestScores[level.id]) || 0;
      if (this.score > prevBest) {
        this.bestScores[level.id] = this.score;
      }
      if (level.id >= this.unlockedLevel && level.id < this.config.TOTAL_LEVELS) {
        this.unlockedLevel = level.id + 1;
      }
      this._saveProgress();
    }

    _getLevelCardRects() {
      const count = this.levels.length;
      const cardW = 152;
      const cardH = 84;
      const gap = 14;
      const totalW = count * cardW + (count - 1) * gap;
      const startX = (this.config.WIDTH - totalW) * 0.5;
      const startY = 398;
      const rects = [];
      for (let i = 0; i < count; i += 1) {
        rects.push({
          index: i,
          x: startX + i * (cardW + gap),
          y: startY,
          w: cardW,
          h: cardH
        });
      }
      return rects;
    }

    _handleCanvasClick(event) {
      if (this.state !== this.config.STATES.MENU) {
        return;
      }
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) {
        return;
      }
      const x = ((event.clientX - rect.left) / rect.width) * this.config.WIDTH;
      const y = ((event.clientY - rect.top) / rect.height) * this.config.HEIGHT;
      const cards = this._getLevelCardRects();
      for (let i = 0; i < cards.length; i += 1) {
        const c = cards[i];
        if (x >= c.x && x <= c.x + c.w && y >= c.y && y <= c.y + c.h) {
          if (i + 1 <= this.unlockedLevel) {
            this.currentLevelIndex = i;
          }
          break;
        }
      }
    }

    start() {
      if (this.rafId !== null) {
        return;
      }
      this.input.attach();
      this.canvas.addEventListener("click", this._onCanvasClick);
      window.addEventListener("pointerdown", this._onFirstGesture);
      window.addEventListener("keydown", this._onFirstGesture);
      this.lastTime = performance.now();
      this.rafId = window.requestAnimationFrame(this._loop);
    }

    stop() {
      if (this.rafId !== null) {
        window.cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      this.canvas.removeEventListener("click", this._onCanvasClick);
      window.removeEventListener("pointerdown", this._onFirstGesture);
      window.removeEventListener("keydown", this._onFirstGesture);
      this.input.detach();
    }

    _ensureAudio() {
      if (!this.audioCtx) {
        const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextCtor) {
          return null;
        }
        this.audioCtx = new AudioContextCtor();
      }
      if (this.audioCtx.state === "suspended") {
        this.audioCtx.resume().catch(function () {});
      }
      return this.audioCtx;
    }

    _handleFirstGesture() {
      this._ensureAudio();
      window.removeEventListener("pointerdown", this._onFirstGesture);
      window.removeEventListener("keydown", this._onFirstGesture);
    }

    _playTone(lane, isOpponent) {
      const audioCtx = this.audioCtx;
      if (this.muted || !audioCtx || audioCtx.state !== "running") {
        return;
      }
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const freq = this.laneFreqs[lane] || 329.63;

      osc.type = isOpponent ? "sawtooth" : "triangle";
      osc.frequency.setValueAtTime(isOpponent ? freq * 0.75 : freq, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.12, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.18);
    }

    _playSfx(type) {
      const audioCtx = this.audioCtx;
      if (this.muted || !audioCtx || audioCtx.state !== "running") {
        return;
      }
      const now = audioCtx.currentTime;

      const beep = function (freq, startOffset, duration, wave, peakGain) {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = wave;
        osc.frequency.setValueAtTime(freq, now + startOffset);
        gain.gain.setValueAtTime(0.001, now + startOffset);
        gain.gain.exponentialRampToValueAtTime(peakGain, now + startOffset + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, now + startOffset + duration);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + startOffset);
        osc.stop(now + startOffset + duration + 0.02);
      };

      if (type === "action") {
        beep(520, 0, 0.08, "sine", 0.09);
      } else if (type === "success") {
        beep(587.33, 0, 0.08, "triangle", 0.1);
        beep(880, 0.06, 0.1, "triangle", 0.1);
      } else if (type === "damage") {
        beep(180, 0, 0.14, "sawtooth", 0.09);
        beep(130, 0.07, 0.14, "sawtooth", 0.08);
      } else if (type === "win") {
        beep(523.25, 0, 0.12, "triangle", 0.11);
        beep(659.25, 0.1, 0.12, "triangle", 0.11);
        beep(783.99, 0.2, 0.22, "triangle", 0.12);
      }
    }

    _startTurnPhase(phase) {
      const level = this.levels[this.currentLevelIndex] || this.levels[0];
      const secondsPerBeat = 60 / level.bpm;
      const activeStage =
        level.isBoss && Array.isArray(level.stages) && level.stages.length > 0
          ? level.stages[this.bossStageIndex % level.stages.length]
          : null;
      const pattern = activeStage
        ? activeStage.attackPattern
        : Array.isArray(level.attackPattern)
          ? level.attackPattern
          : [];
      const leadTime = 1.0 * secondsPerBeat;

      this.turnPhase = phase;
      this.notes = [];
      let maxTime = 0;

      for (let i = 0; i < pattern.length; i += 1) {
        const entry = pattern[i];
        const time = entry.beat * secondsPerBeat;
        if (time > maxTime) {
          maxTime = time;
        }
        this.notes.push({
          id: i,
          lane: entry.lane,
          beat: entry.beat,
          time: time,
          fake: Boolean(entry.fake),
          triggered: false,
          judged: false,
          judgement: null,
          hit: false
        });
      }

      this.phaseEndTime = maxTime + leadTime;

      this.hazards = [];
      if (level.hasHazard) {
        const list =
          activeStage && Array.isArray(activeStage.hazards)
            ? activeStage.hazards
            : Array.isArray(level.hazards)
              ? level.hazards
              : level.hazard
                ? [level.hazard]
                : [];
        for (let i = 0; i < list.length; i += 1) {
          this.hazards.push({
            lane: list[i].lane,
            warnTime: list[i].warnBeat * secondsPerBeat,
            activeTime: list[i].activeBeat * secondsPerBeat,
            warned: false,
            active: false,
            cleared: false
          });
        }
      }
      this.hazard = this.hazards[0] || null;

      const audioCtx = this._ensureAudio();
      this.songStartTime = audioCtx ? audioCtx.currentTime : this.elapsed;
      this.pauseStartTime = 0;
      this.songTime = 0;
    }

    _startSongClock() {
      this.playerHp = this.config.COMBAT.MAX_HP;
      this.opponentHp = this.config.COMBAT.MAX_HP;
      this.combo = 0;
      this.score = 0;
      this.matchTime = 0;
      this.hazard = null;
      this.hazards = [];
      this.bossStageIndex = 0;

      this.laneFlash = [0, 0, 0, 0];
      this.sparks = [];
      this.comboPulse = 0;

      this.showHowToPlay = false;
      this.lastJudgement = null;
      this.judgementTimer = 0;
      this._startTurnPhase(this.config.PHASES.LISTEN);
    }

    _updateSongTime() {
      if (this.state !== this.config.STATES.PLAYING) {
        return;
      }
      if (this.audioCtx && this.audioCtx.state === "running") {
        this.songTime = Math.max(0, this.audioCtx.currentTime - this.songStartTime);
      } else {
        this.songTime = Math.max(0, this.elapsed - this.songStartTime);
      }
    }

    _judgeNote(note, result) {
      if (!note || note.judged) {
        return;
      }
      const combat = this.config.COMBAT;
      const STATES = this.config.STATES;

      note.judged = true;
      note.judgement = result;
      note.hit = result !== "MISS";
      this.lastJudgement = result;
      this.judgementTimer = 0.65;

      if (result === "PERFECT") {
        this.combo += 1;
        this.comboPulse = 1;
        this.score += 300 + (this.combo - 1) * 50;
        const damage = combat.PERFECT_DAMAGE + Math.min(this.combo - 1, 10) * combat.COMBO_BONUS_PER_STACK;
        this.opponentHp = Math.max(0, this.opponentHp - damage);
        this.player.triggerAnim("attack", 0.22);
        this.opponent.triggerAnim("hurt", 0.22);
        this.laneFlash[note.lane] = 1;
        this._playSfx("success");
        this.sparks.push(
          ...window.RhythmDuel.Entities.spawnHitSparks(
            this.config.BOARD.START_X + note.lane * this.config.BOARD.LANE_WIDTH + this.config.BOARD.LANE_WIDTH * 0.5,
            this.config.BOARD.HIT_LINE_Y,
            this.config.COLORS.CYAN,
            12
          )
        );
      } else if (result === "GOOD") {
        this.combo += 1;
        this.comboPulse = 0.7;
        this.score += 150 + (this.combo - 1) * 25;
        const damage = combat.GOOD_DAMAGE + Math.min(this.combo - 1, 10) * combat.COMBO_BONUS_PER_STACK;
        this.opponentHp = Math.max(0, this.opponentHp - damage);
        this.player.triggerAnim("attack", 0.18);
        this.opponent.triggerAnim("hurt", 0.18);
        this.laneFlash[note.lane] = 0.8;
        this.sparks.push(
          ...window.RhythmDuel.Entities.spawnHitSparks(
            this.config.BOARD.START_X + note.lane * this.config.BOARD.LANE_WIDTH + this.config.BOARD.LANE_WIDTH * 0.5,
            this.config.BOARD.HIT_LINE_Y,
            this.config.COLORS.GOLD,
            8
          )
        );
      } else {
        this.combo = 0;
        this.comboPulse = 0;
        this.playerHp = Math.max(0, this.playerHp - combat.MISS_DAMAGE);
        this.player.triggerAnim("hurt", 0.22);
        this._playSfx("damage");
        this.sparks.push(
          ...window.RhythmDuel.Entities.spawnHitSparks(
            this.config.BOARD.START_X + note.lane * this.config.BOARD.LANE_WIDTH + this.config.BOARD.LANE_WIDTH * 0.5,
            this.config.BOARD.HIT_LINE_Y,
            this.config.COLORS.MAGENTA,
            8
          )
        );
      }

      if (this.opponentHp <= 0) {
        this._recordLevelWin();
        this._playSfx("win");
        this.setState(STATES.WIN);
      } else if (this.playerHp <= 0) {
        this.setState(STATES.LOSE);
      }
    }

    _updateTurnPhase() {
      if (this.state !== this.config.STATES.PLAYING) {
        return;
      }

      const PHASES = this.config.PHASES;
      const TIMING = this.config.TIMING;

      if (this.turnPhase === PHASES.LISTEN) {
        for (let i = 0; i < this.notes.length; i += 1) {
          const note = this.notes[i];
          if (!note.triggered && this.songTime >= note.time) {
            note.triggered = true;
            this._playTone(note.lane, true);
            this.laneFlash[note.lane] = 0.75;
            this.opponent.triggerAnim("attack", 0.2);
          }
        }
      } else if (this.turnPhase === PHASES.COUNTER) {
        const spacePressed = this.input.wasPressed("Space");
        for (let h = 0; h < this.hazards.length; h += 1) {
          const hz = this.hazards[h];
          if (hz.cleared) {
            continue;
          }
          if (this.songTime >= hz.warnTime) {
            hz.warned = true;
          }
          if (this.songTime >= hz.activeTime) {
            hz.active = true;
          }
          if (spacePressed && (hz.warned || hz.active)) {
            hz.cleared = true;
            hz.warned = false;
            hz.active = false;
            this._playSfx("action");
          }
        }

        const laneCodes = this.config.LANE_CODES;
        for (let lane = 0; lane < laneCodes.length; lane += 1) {
          if (this.input.wasPressed(laneCodes[lane])) {
            let blocked = false;
            for (let h = 0; h < this.hazards.length; h += 1) {
              const hz = this.hazards[h];
              if (!hz.cleared && hz.active && hz.lane === lane) {
                blocked = true;
                break;
              }
            }
            if (blocked) {
              continue;
            }
            this._playTone(lane, false);
            let candidate = null;
            let bestDiff = Infinity;

            for (let i = 0; i < this.notes.length; i += 1) {
              const note = this.notes[i];
              if (note.judged || note.lane !== lane) {
                continue;
              }
              const diff = Math.abs(note.time - this.songTime);
              if (diff < bestDiff) {
                bestDiff = diff;
                candidate = note;
              }
            }

            if (candidate) {
              if (candidate.fake) {
                if (bestDiff <= TIMING.GOOD) {
                  this._judgeNote(candidate, "MISS");
                }
              } else if (bestDiff <= TIMING.PERFECT) {
                this._judgeNote(candidate, "PERFECT");
              } else if (bestDiff <= TIMING.GOOD) {
                this._judgeNote(candidate, "GOOD");
              } else {
                this._judgeNote(candidate, "MISS");
              }
            }
          }
        }

        // Auto-miss any unjudged real notes that have passed the GOOD window;
        // safely discard unpressed fake-out notes with no penalty
        for (let i = 0; i < this.notes.length; i += 1) {
          const note = this.notes[i];
          if (!note.judged && this.songTime - note.time > TIMING.GOOD) {
            if (note.fake) {
              note.judged = true;
              note.judgement = "AVOIDED";
            } else {
              this._judgeNote(note, "MISS");
            }
          }
        }
      }

      if (this.phaseEndTime > 0 && this.songTime >= this.phaseEndTime) {
        const nextPhase = this.turnPhase === PHASES.LISTEN ? PHASES.COUNTER : PHASES.LISTEN;
        if (nextPhase === PHASES.LISTEN) {
          const level = this.levels[this.currentLevelIndex] || this.levels[0];
          if (level.isBoss && Array.isArray(level.stages) && level.stages.length > 0) {
            this.bossStageIndex = (this.bossStageIndex + 1) % level.stages.length;
          }
        }
        this._startTurnPhase(nextPhase);
      }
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

    setState(nextState) {
      const validStates = Object.values(this.config.STATES);
      if (validStates.indexOf(nextState) === -1) {
        return;
      }
      this.state = nextState;
    }

    _handleStateInput() {
      const STATES = this.config.STATES;

      if (this.input.wasPressed("KeyM")) {
        this.muted = !this.muted;
      }

      if (this.input.wasPressed("KeyH") && this.state === STATES.MENU) {
        this.showHowToPlay = !this.showHowToPlay;
        this._playSfx("action");
      }

      if (this.state === STATES.MENU && !this.showHowToPlay) {
        if (this.input.wasPressed("ArrowLeft")) {
          this.currentLevelIndex = Math.max(0, this.currentLevelIndex - 1);
          this._playSfx("action");
        }
        if (this.input.wasPressed("ArrowRight")) {
          const maxIndex = Math.max(0, Math.min(this.unlockedLevel, this.levels.length) - 1);
          this.currentLevelIndex = Math.min(maxIndex, this.currentLevelIndex + 1);
          this._playSfx("action");
        }
      }

      if (this.input.wasPressed("Enter")) {
        if (this.state === STATES.MENU && this.showHowToPlay) {
          this.showHowToPlay = false;
          this._playSfx("action");
          return;
        }
        if (
          this.state === STATES.MENU ||
          this.state === STATES.WIN ||
          this.state === STATES.LOSE
        ) {
          this.setState(STATES.PLAYING);
          this._startSongClock();
          this._playSfx("action");
        }
      }

      if (this.input.wasPressed("KeyP")) {
        if (this.state === STATES.PLAYING) {
          this.pauseStartTime =
            this.audioCtx && this.audioCtx.state === "running"
              ? this.audioCtx.currentTime
              : this.elapsed;
          this.setState(STATES.PAUSED);
        } else if (this.state === STATES.PAUSED) {
          const now =
            this.audioCtx && this.audioCtx.state === "running"
              ? this.audioCtx.currentTime
              : this.elapsed;
          this.songStartTime += now - this.pauseStartTime;
          this.pauseStartTime = 0;
          this.setState(STATES.PLAYING);
        }
      }

      if (this.input.wasPressed("KeyR")) {
        if (
          this.state === STATES.PLAYING ||
          this.state === STATES.PAUSED ||
          this.state === STATES.WIN ||
          this.state === STATES.LOSE
        ) {
          this.setState(STATES.PLAYING);
          this._startSongClock();
        }
      }
    }

    update(dt) {
      this._handleStateInput();

      if (this.state === this.config.STATES.PAUSED) {
        return;
      }

      this.elapsed += dt;
      if (this.state === this.config.STATES.PLAYING) {
        this.matchTime += dt;
      }
      if (this.judgementTimer > 0) {
        this.judgementTimer = Math.max(0, this.judgementTimer - dt);
      }
      if (this.comboPulse > 0) {
        this.comboPulse = Math.max(0, this.comboPulse - dt * 3.5);
      }
      for (let i = 0; i < this.laneFlash.length; i += 1) {
        if (this.laneFlash[i] > 0) {
          this.laneFlash[i] = Math.max(0, this.laneFlash[i] - dt * 3.8);
        }
      }
      for (let i = this.sparks.length - 1; i >= 0; i -= 1) {
        this.sparks[i].update(dt);
        if (this.sparks[i].life <= 0) {
          this.sparks.splice(i, 1);
        }
      }
      this.player.updateAnim(dt);
      this.opponent.updateAnim(dt);
      this._updateSongTime();
      this._updateTurnPhase();
      for (let i = 0; i < this.particles.length; i += 1) {
        this.particles[i].update(dt, this.config.HEIGHT, this.config.WIDTH);
      }
    }

    render() {
      const ctx = this.ctx;
      const width = this.config.WIDTH;
      const height = this.config.HEIGHT;
      const colors = this.config.COLORS;
      const STATES = this.config.STATES;

      const bg = ctx.createLinearGradient(0, 0, 0, height);
      bg.addColorStop(0, colors.BG_TOP);
      bg.addColorStop(1, colors.BG_BOTTOM);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      this._drawBackgroundGrid(ctx, width, height, colors);

      for (let i = 0; i < this.particles.length; i += 1) {
        this.particles[i].draw(ctx);
      }

      if (this.state === STATES.MENU) {
        this._drawTitleScreen(ctx, width, height, colors);
      } else if (this.state === STATES.PLAYING) {
        this._drawArenaScene(ctx, colors);
        this._drawPlayingHUD(ctx, width, height, colors);
      } else if (this.state === STATES.PAUSED) {
        this._drawArenaScene(ctx, colors);
        this._drawPlayingHUD(ctx, width, height, colors);
        this._drawStatusOverlay(
          ctx,
          width,
          height,
          colors,
          "PAUSED",
          "P: RESUME   •   R: RESTART",
          colors.GOLD
        );
      } else if (this.state === STATES.WIN) {
        this._drawArenaScene(ctx, colors);
        this._drawStatusOverlay(
          ctx,
          width,
          height,
          colors,
          "YOU WIN",
          "ENTER: PLAY AGAIN   •   R: RESTART",
          colors.CYAN
        );
      } else if (this.state === STATES.LOSE) {
        this._drawArenaScene(ctx, colors);
        this._drawStatusOverlay(
          ctx,
          width,
          height,
          colors,
          "YOU LOSE",
          "ENTER: RETRY   •   R: RESTART",
          colors.MAGENTA
        );
      }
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

      ctx.globalAlpha = 0.55 + 0.45 * pulse;
      ctx.font = "700 20px system-ui, -apple-system, Segoe UI, sans-serif";
      ctx.fillStyle = colors.CYAN;
      ctx.fillText("PRESS ENTER TO START", centerX, 340);
      ctx.globalAlpha = 1;

      const cards = this._getLevelCardRects();
      for (let i = 0; i < cards.length; i += 1) {
        const card = cards[i];
        const level = this.levels[i];
        const unlocked = level.id <= this.unlockedLevel;
        const selected = i === this.currentLevelIndex;
        const best = Number(this.bestScores[level.id]) || 0;

        ctx.fillStyle = selected
          ? "rgba(0, 229, 255, 0.16)"
          : "rgba(13, 10, 31, 0.85)";
        ctx.strokeStyle = !unlocked
          ? "rgba(158, 150, 194, 0.28)"
          : selected
            ? level.accent
            : "rgba(255, 255, 255, 0.22)";
        ctx.lineWidth = selected ? 3 : 1.5;
        ctx.beginPath();
        ctx.roundRect(card.x, card.y, card.w, card.h, 8);
        ctx.fill();
        ctx.stroke();

        ctx.textAlign = "center";
        ctx.font = "800 13px system-ui, -apple-system, Segoe UI, sans-serif";
        ctx.fillStyle = unlocked ? level.accent : colors.MUTED;
        ctx.fillText("LEVEL " + level.id, card.x + card.w * 0.5, card.y + 20);

        ctx.font = "600 12px system-ui, -apple-system, Segoe UI, sans-serif";
        ctx.fillStyle = unlocked ? colors.WHITE : colors.MUTED;
        ctx.fillText(level.name, card.x + card.w * 0.5, card.y + 42);

        ctx.font = "700 11px system-ui, -apple-system, Segoe UI, sans-serif";
        ctx.fillStyle = unlocked ? colors.GOLD : colors.MUTED;
        ctx.fillText(
          unlocked ? "BEST: " + best : "LOCKED",
          card.x + card.w * 0.5,
          card.y + 64
        );
      }

      ctx.font = "600 13px system-ui, -apple-system, Segoe UI, sans-serif";
      ctx.fillStyle = colors.MUTED;
      ctx.fillText(
        "← / → OR CLICK TO SELECT   •   H: HOW TO PLAY   •   M: " +
          (this.muted ? "UNMUTE" : "MUTE"),
        centerX,
        514
      );

      if (this.showHowToPlay) {
        this._drawHowToPlayOverlay(ctx, width, height, colors);
      }

      ctx.restore();
    }

    _drawHowToPlayOverlay(ctx, width, height, colors) {
      ctx.save();
      ctx.fillStyle = "rgba(9, 7, 20, 0.84)";
      ctx.fillRect(0, 0, width, height);

      const boxW = 540;
      const boxH = 310;
      const boxX = (width - boxW) * 0.5;
      const boxY = (height - boxH) * 0.5;

      ctx.fillStyle = "rgba(17, 12, 38, 0.96)";
      ctx.strokeStyle = colors.CYAN;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(boxX, boxY, boxW, boxH, 14);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "900 32px system-ui, -apple-system, Segoe UI, sans-serif";
      ctx.fillStyle = colors.WHITE;
      ctx.fillText("HOW TO PLAY", width * 0.5, boxY + 44);

      const rows = [
        ["D / F / J / K", "Play notes on beat"],
        ["SPACE", "Clear hazard"],
        ["P", "Pause / Resume"],
        ["R", "Restart"],
        ["M", "Mute / Unmute"]
      ];

      ctx.font = "700 17px system-ui, -apple-system, Segoe UI, sans-serif";
      for (let i = 0; i < rows.length; i += 1) {
        const ry = boxY + 100 + i * 34;
        ctx.textAlign = "right";
        ctx.fillStyle = colors.GOLD;
        ctx.fillText(rows[i][0], width * 0.5 - 16, ry);
        ctx.textAlign = "left";
        ctx.fillStyle = colors.WHITE;
        ctx.fillText(rows[i][1], width * 0.5 + 16, ry);
      }

      ctx.textAlign = "center";
      ctx.font = "700 14px system-ui, -apple-system, Segoe UI, sans-serif";
      ctx.fillStyle = colors.CYAN;
      ctx.fillText("PRESS H OR ENTER TO CLOSE", width * 0.5, boxY + boxH - 26);
      ctx.restore();
    }

    _drawArenaScene(ctx, colors) {
      const board = this.config.BOARD;
      window.RhythmDuel.Entities.drawArena(
        ctx,
        board,
        this.config.LANE_KEYS,
        this.config.LANE_CODES,
        colors,
        this.input
      );

      const approach = this.config.NOTE_APPROACH_TIME;
      const travelDistance = board.HIT_LINE_Y - board.LANE_TOP_Y;
      const laneColors = [colors.CYAN, colors.GOLD, colors.GOLD, colors.MAGENTA];

      for (let i = 0; i < this.laneFlash.length; i += 1) {
        if (this.laneFlash[i] <= 0) {
          continue;
        }
        const fx = board.START_X + i * board.LANE_WIDTH;
        ctx.save();
        ctx.globalAlpha = this.laneFlash[i] * 0.28;
        ctx.fillStyle = laneColors[i];
        ctx.fillRect(fx, board.LANE_TOP_Y, board.LANE_WIDTH, board.LANE_BOTTOM_Y - board.LANE_TOP_Y);
        ctx.restore();
      }

      if (this.turnPhase === this.config.PHASES.COUNTER) {
        for (let h = 0; h < this.hazards.length; h += 1) {
          const hz = this.hazards[h];
          if (hz.cleared || (!hz.warned && !hz.active)) {
            continue;
          }
          const hx = board.START_X + hz.lane * board.LANE_WIDTH;
          const hh = board.LANE_BOTTOM_Y - board.LANE_TOP_Y;
          ctx.save();
          ctx.fillStyle = hz.active
            ? "rgba(255, 45, 149, 0.34)"
            : "rgba(255, 209, 102, 0.2)";
          ctx.fillRect(hx + 2, board.LANE_TOP_Y + 2, board.LANE_WIDTH - 4, hh - 4);
          ctx.strokeStyle = hz.active ? colors.MAGENTA : colors.GOLD;
          ctx.lineWidth = 3;
          ctx.strokeRect(hx + 2, board.LANE_TOP_Y + 2, board.LANE_WIDTH - 4, hh - 4);
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.font = "800 12px system-ui, -apple-system, Segoe UI, sans-serif";
          ctx.fillStyle = hz.active ? colors.WHITE : colors.GOLD;
          ctx.fillText(
            hz.active ? "BLOCKED" : "WARN",
            hx + board.LANE_WIDTH * 0.5,
            board.LANE_TOP_Y + hh * 0.5 - 10
          );
          ctx.fillText(
            "SPACE",
            hx + board.LANE_WIDTH * 0.5,
            board.LANE_TOP_Y + hh * 0.5 + 10
          );
          ctx.restore();
        }
      }

      for (let i = 0; i < this.notes.length; i += 1) {
        const note = this.notes[i];
        if (note.hit) {
          continue;
        }
        const timeUntilHit = note.time - this.songTime;
        if (timeUntilHit > approach || timeUntilHit < -0.25) {
          continue;
        }
        const progress = 1 - timeUntilHit / approach;
        const y = board.LANE_TOP_Y + progress * travelDistance;
        if (y >= board.LANE_TOP_Y && y <= board.LANE_BOTTOM_Y) {
          window.RhythmDuel.Entities.drawNote(
            ctx,
            board,
            note.lane,
            y,
            laneColors[note.lane],
            note.fake
          );
        }
      }

      this.player.draw(ctx, this.elapsed);
      this.opponent.draw(ctx, this.elapsed);

      for (let i = 0; i < this.sparks.length; i += 1) {
        this.sparks[i].draw(ctx);
      }

      const level = this.levels[this.currentLevelIndex] || this.levels[0];
      if (level.keyHints && this.turnPhase === this.config.PHASES.COUNTER) {
        const activeCount = level.activeLanes || this.config.BOARD.LANE_COUNT;
        const activeKeys = this.config.LANE_KEYS.slice(0, activeCount).join(" / ");
        ctx.save();
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = "700 14px system-ui, -apple-system, Segoe UI, sans-serif";
        ctx.fillStyle = colors.CYAN;
        ctx.fillText(
          "KEY HINT: PRESS " + activeKeys + " ON BEAT",
          board.START_X + (board.LANE_COUNT * board.LANE_WIDTH) * 0.5,
          board.LANE_BOTTOM_Y + 24
        );
        ctx.restore();
      }

      this._drawHealthBar(
        ctx,
        this.player.x - 80,
        246,
        160,
        14,
        this.playerHp,
        this.config.COMBAT.MAX_HP,
        colors.CYAN,
        "HP"
      );
      this._drawHealthBar(
        ctx,
        this.opponent.x - 80,
        246,
        160,
        14,
        this.opponentHp,
        this.config.COMBAT.MAX_HP,
        colors.MAGENTA,
        "HP"
      );

      if (this.combo > 0) {
        const pulseScale = 1 + this.comboPulse * 0.35;
        ctx.save();
        ctx.translate(
          board.START_X + (board.LANE_COUNT * board.LANE_WIDTH) * 0.5,
          board.LANE_TOP_Y + 26
        );
        ctx.scale(pulseScale, pulseScale);
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = "800 18px system-ui, -apple-system, Segoe UI, sans-serif";
        ctx.fillStyle = colors.GOLD;
        ctx.fillText("COMBO " + this.combo + "x", 0, 0);
        ctx.restore();
      }

      if (this.judgementTimer > 0 && this.lastJudgement) {
        const jColor =
          this.lastJudgement === "PERFECT"
            ? colors.CYAN
            : this.lastJudgement === "GOOD"
              ? colors.GOLD
              : colors.MAGENTA;
        ctx.save();
        ctx.globalAlpha = Math.min(1, this.judgementTimer / 0.25);
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = "900 28px system-ui, -apple-system, Segoe UI, sans-serif";
        ctx.fillStyle = jColor;
        ctx.shadowColor = jColor;
        ctx.shadowBlur = 12;
        ctx.fillText(
          this.lastJudgement,
          board.START_X + (board.LANE_COUNT * board.LANE_WIDTH) * 0.5,
          board.HIT_LINE_Y - 56
        );
        ctx.restore();
      }
    }

    _drawHealthBar(ctx, x, y, width, height, current, max, color, label) {
      const ratio = max > 0 ? Math.max(0, Math.min(1, current / max)) : 0;

      ctx.save();
      ctx.fillStyle = "rgba(13, 10, 31, 0.85)";
      ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(x, y, width, height, 4);
      ctx.fill();
      ctx.stroke();

      if (ratio > 0) {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.roundRect(x + 2, y + 2, (width - 4) * ratio, height - 4, 3);
        ctx.fill();
      }

      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.font = "700 12px system-ui, -apple-system, Segoe UI, sans-serif";
      ctx.fillStyle = this.config.COLORS.WHITE;
      ctx.fillText(label + " " + current + " / " + max, x + width * 0.5, y - 4);
      ctx.restore();
    }

    _formatTime(seconds) {
      const total = Math.max(0, Math.floor(seconds));
      const mins = Math.floor(total / 60);
      const secs = total % 60;
      return String(mins).padStart(2, "0") + ":" + String(secs).padStart(2, "0");
    }

    _drawPlayingHUD(ctx, width, height, colors) {
      const level = this.levels[this.currentLevelIndex] || this.levels[0];

      ctx.save();
      ctx.fillStyle = colors.PANEL;
      ctx.fillRect(0, 0, width, 56);

      ctx.strokeStyle = "rgba(0, 229, 255, 0.25)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, 56);
      ctx.lineTo(width, 56);
      ctx.stroke();

      ctx.textBaseline = "middle";
      ctx.font = "700 14px system-ui, -apple-system, Segoe UI, sans-serif";

      ctx.textAlign = "left";
      ctx.fillStyle = level.accent;
      const stageLabel =
        level.isBoss && Array.isArray(level.stages)
          ? " • STAGE " + ((this.bossStageIndex % level.stages.length) + 1) + "/" + level.stages.length
          : "";
      ctx.fillText(
        "LVL " + level.id + ": " + level.name.toUpperCase() + " (" + level.bpm + " BPM)" + stageLabel,
        18,
        20
      );
      ctx.fillStyle = colors.WHITE;
      ctx.fillText(
        "SCORE: " + this.score + "   COMBO: " + this.combo + "x",
        18,
        40
      );

      ctx.textAlign = "center";
      ctx.font = "800 16px system-ui, -apple-system, Segoe UI, sans-serif";
      ctx.fillStyle =
        this.turnPhase === this.config.PHASES.LISTEN ? colors.MAGENTA : colors.CYAN;
      ctx.fillText(
        this.turnPhase === this.config.PHASES.LISTEN ? "LISTEN" : "COUNTER",
        width * 0.5,
        28
      );

      ctx.textAlign = "right";
      ctx.font = "700 14px system-ui, -apple-system, Segoe UI, sans-serif";
      ctx.fillStyle = colors.GOLD;
      ctx.fillText("TIME: " + this._formatTime(this.matchTime), width - 18, 20);
      ctx.fillStyle = colors.MUTED;
      ctx.fillText(
        "P: PAUSE  •  R: RESET  •  " + (this.muted ? "M: MUTED" : "M: MUTE"),
        width - 18,
        40
      );
      ctx.restore();
    }

    _drawStatusOverlay(ctx, width, height, colors, heading, subtext, accent) {
      ctx.save();
      ctx.fillStyle = "rgba(9, 7, 20, 0.72)";
      ctx.fillRect(0, 0, width, height);

      const boxW = 500;
      const boxH = 190;
      const boxX = (width - boxW) * 0.5;
      const boxY = (height - boxH) * 0.5;

      ctx.fillStyle = "rgba(17, 12, 38, 0.92)";
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(boxX, boxY, boxW, boxH, 14);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      ctx.font = "900 58px system-ui, -apple-system, Segoe UI, sans-serif";
      ctx.shadowColor = accent;
      ctx.shadowBlur = 18;
      ctx.fillStyle = colors.WHITE;
      ctx.fillText(heading, width * 0.5, boxY + 72);

      ctx.shadowBlur = 0;
      ctx.font = "700 18px system-ui, -apple-system, Segoe UI, sans-serif";
      ctx.fillStyle = accent;
      ctx.fillText(subtext, width * 0.5, boxY + 138);
      ctx.restore();
    }
  }

  window.RhythmDuel.Game = Game;
})(window);
