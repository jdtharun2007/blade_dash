(() => {
  "use strict";

  // ==================== CONSTANTS & ARENA ====================

  const WORLD_W = 1280;
  const WORLD_H = 760;
  const ARENA = { x: 100, y: 92, w: 1080, h: 596 };
  const ARENA_CX = ARENA.x + ARENA.w / 2;
  const ARENA_CY = ARENA.y + ARENA.h / 2;
  const STORAGE_BEST = "blade_dash_best_score_v1";
  const STORAGE_MUTE = "blade_dash_muted_v1";

  const BOON_POOL = [
    {
      id: "twin_edge",
      icon: "✦",
      name: "Twin Edge",
      desc: "+1 max Dash charge and refill all charges.",
      apply: (p) => {
        p.maxDashes = Math.min(4, p.maxDashes + 1);
        p.dashes = p.maxDashes;
        p.dashRecharge = 0;
      },
    },
    {
      id: "gale_step",
      icon: "»",
      name: "Gale Step",
      desc: "+18% Dash distance and 20% faster Dash recharge.",
      apply: (p) => {
        p.dashDist *= 1.18;
        p.dashCooldown *= 0.8;
      },
    },
    {
      id: "mirror_steel",
      icon: "◐",
      name: "Mirror Steel",
      desc: "Wider Parry Slash arc and 20% larger deflect reach.",
      apply: (p) => {
        p.parryRadius *= 1.2;
        p.parryArc = Math.min(Math.PI * 1.45, p.parryArc * 1.18);
        p.parryCooldown *= 0.82;
      },
    },
    {
      id: "stormheart",
      icon: "⚡",
      name: "Stormheart",
      desc: "+40% Blade Storm charge gain and +30% instant charge.",
      apply: (p) => {
        p.stormGain *= 1.4;
        p.storm = Math.min(100, p.storm + 30);
      },
    },
    {
      id: "blood_petal",
      icon: "❖",
      name: "Blood Petal",
      desc: "+1 max Vitality seal and restore up to 2 Vitality.",
      apply: (p) => {
        p.maxHp = Math.min(6, p.maxHp + 1);
        p.hp = Math.min(p.maxHp, p.hp + 2);
      },
    },
    {
      id: "swift_foot",
      icon: "➤",
      name: "Swift Foot",
      desc: "+18% movement speed and tighter turn agility.",
      apply: (p) => {
        p.moveSpeed *= 1.18;
      },
    },
    {
      id: "ironfang",
      icon: "⚔",
      name: "Ironfang",
      desc: "Blade Dash slices clean through Brute armor in one hit.",
      apply: (p) => {
        p.armorBreak = true;
      },
    },
    {
      id: "crimson_reap",
      icon: "✺",
      name: "Crimson Reap",
      desc: "Multi-kills in one dash grant bonus score & Storm surge.",
      apply: (p) => {
        p.reapBonus += 1;
      },
    },
  ];

  // ==================== DOM REFERENCES ====================

  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const hudEl = document.getElementById("hud");
  const hpBarEl = document.getElementById("hpBar");
  const dashPipsEl = document.getElementById("dashPips");
  const stormWrapEl = document.querySelector(".storm-wrap");
  const stormFillEl = document.getElementById("stormFill");
  const waveLabelEl = document.getElementById("waveLabel");
  const enemyCountEl = document.getElementById("enemyCount");
  const scoreValueEl = document.getElementById("scoreValue");
  const bestValueEl = document.getElementById("bestValue");
  const comboBadgeEl = document.getElementById("comboBadge");
  const comboValueEl = document.getElementById("comboValue");
  const comboFillEl = document.getElementById("comboFill");

  const waveBannerEl = document.getElementById("waveBanner");
  const waveBannerTitleEl = document.getElementById("waveBannerTitle");
  const waveBannerSubEl = document.getElementById("waveBannerSub");

  const titleScreenEl = document.getElementById("titleScreen");
  const titleBestValueEl = document.getElementById("titleBestValue");
  const pauseScreenEl = document.getElementById("pauseScreen");
  const boonScreenEl = document.getElementById("boonScreen");
  const boonChoicesEl = document.getElementById("boonChoices");
  const gameOverScreenEl = document.getElementById("gameOverScreen");

  const newBestTagEl = document.getElementById("newBestTag");
  const finalScoreEl = document.getElementById("finalScore");
  const finalBestEl = document.getElementById("finalBest");
  const finalWaveEl = document.getElementById("finalWave");
  const finalComboEl = document.getElementById("finalCombo");
  const finalKillsEl = document.getElementById("finalKills");
  const finalDeflectsEl = document.getElementById("finalDeflects");

  const playBtn = document.getElementById("playBtn");
  const resumeBtn = document.getElementById("resumeBtn");
  const restartFromPauseBtn = document.getElementById("restartFromPauseBtn");
  const retryBtn = document.getElementById("retryBtn");
  const pauseBtn = document.getElementById("pauseBtn");
  const muteBtn = document.getElementById("muteBtn");
  const titleMuteBtn = document.getElementById("titleMuteBtn");

  // ==================== UTILITIES ====================

  const clamp = (v, min, max) => (v < min ? min : v > max ? max : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const dist = (x1, y1, x2, y2) => Math.hypot(x2 - x1, y2 - y1);
  const rand = (min, max) => min + Math.random() * (max - min);
  const randInt = (min, max) => Math.floor(rand(min, max + 1));

  function pointToSegmentDist(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq < 0.0001) return Math.hypot(px - x1, py - y1);
    const t = clamp(((px - x1) * dx + (py - y1) * dy) / lenSq, 0, 1);
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }

  function angleDiff(a, b) {
    let d = a - b;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return d;
  }

  function readStorage(key, fallback) {
    try {
      const v = localStorage.getItem(key);
      return v === null ? fallback : v;
    } catch {
      return fallback;
    }
  }

  function writeStorage(key, val) {
    try {
      localStorage.setItem(key, String(val));
    } catch {
      // Ignore storage quota or sandbox errors
    }
  }

  // ==================== AUDIO ENGINE (WEB AUDIO API) ====================

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = readStorage(STORAGE_MUTE, "0") === "1";
      this.noiseBuffer = null;
      this.syncIcons();
    }

    unlock() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
        this.buildNoiseBuffer();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
    }

    buildNoiseBuffer() {
      const len = this.ctx.sampleRate * 0.6;
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buf;
    }

    toggleMute() {
      this.muted = !this.muted;
      writeStorage(STORAGE_MUTE, this.muted ? "1" : "0");
      this.syncIcons();
    }

    syncIcons() {
      const onIcons = [
        document.getElementById("soundOnIcon"),
        document.getElementById("titleSoundOnIcon"),
      ];
      const offIcons = [
        document.getElementById("soundOffIcon"),
        document.getElementById("titleSoundOffIcon"),
      ];
      onIcons.forEach((el) => el && el.classList.toggle("hidden", this.muted));
      offIcons.forEach((el) => el && el.classList.toggle("hidden", !this.muted));
    }

    ready() {
      return !this.muted && this.ctx && this.ctx.state === "running";
    }

    noiseBurst(duration, freqStart, freqEnd, gainPeak, type = "bandpass", q = 2.5) {
      if (!this.ready() || !this.noiseBuffer) return;
      const now = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = type;
      filter.Q.setValueAtTime(q, now);
      filter.frequency.setValueAtTime(freqStart, now);
      filter.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(now);
      src.stop(now + duration + 0.02);
    }

    tone(freqStart, freqEnd, duration, gainPeak, type = "triangle", delay = 0) {
      if (!this.ready()) return;
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), now + duration);
      }
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainPeak, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    dash() {
      this.noiseBurst(0.16, 2600, 380, 0.16, "bandpass", 1.8);
      this.tone(420, 140, 0.12, 0.07, "sine");
    }

    slash() {
      this.noiseBurst(0.11, 3400, 900, 0.14, "highpass", 1.2);
      this.tone(680, 220, 0.09, 0.055, "triangle");
    }

    kill(combo) {
      const pitch = Math.min(2.1, 1 + (combo - 1) * 0.07);
      this.noiseBurst(0.12, 2200 * pitch, 600, 0.12, "bandpass", 2.8);
      this.tone(520 * pitch, 780 * pitch, 0.13, 0.085, "triangle");
      this.tone(260 * pitch, 180, 0.09, 0.06, "sine");
    }

    armorCrack() {
      this.noiseBurst(0.14, 1800, 420, 0.17, "bandpass", 4);
      this.tone(220, 95, 0.15, 0.12, "sawtooth");
      this.tone(880, 520, 0.12, 0.06, "square");
    }

    deflect() {
      this.tone(1320, 1880, 0.18, 0.11, "triangle");
      this.tone(2640, 1980, 0.22, 0.07, "sine");
      this.noiseBurst(0.08, 4200, 1800, 0.09, "highpass", 2);
    }

    playerHit() {
      this.tone(150, 52, 0.26, 0.18, "sawtooth");
      this.noiseBurst(0.18, 700, 160, 0.18, "lowpass", 1);
    }

    waveGong() {
      this.tone(146.8, 142, 0.9, 0.11, "sine");
      this.tone(220.4, 214, 0.72, 0.07, "triangle");
      this.tone(293.6, 286, 0.55, 0.04, "sine");
    }

    storm() {
      this.noiseBurst(0.42, 3200, 260, 0.2, "bandpass", 1.1);
      this.tone(196, 55, 0.55, 0.16, "sawtooth");
      for (let i = 0; i < 4; i++) {
        this.tone(880 + i * 240, 1500 + i * 260, 0.12, 0.06, "triangle", i * 0.055);
      }
    }

    orb() {
      this.tone(660, 990, 0.16, 0.06, "sine");
      this.tone(880, 1320, 0.14, 0.045, "triangle", 0.05);
    }

    boon() {
      this.tone(440, 554, 0.22, 0.07, "triangle", 0);
      this.tone(554, 659, 0.25, 0.07, "triangle", 0.08);
      this.tone(659, 880, 0.34, 0.08, "sine", 0.16);
    }
  }

  // ==================== OFF-SCREEN FLOOR TEXTURE ====================

  function createCourtyardTexture() {
    const off = document.createElement("canvas");
    off.width = ARENA.w;
    off.height = ARENA.h;
    const g = off.getContext("2d");

    // Warm dark cedar/stone dojo base gradient
    const base = g.createRadialGradient(
      ARENA.w / 2,
      ARENA.h / 2,
      40,
      ARENA.w / 2,
      ARENA.h / 2,
      ARENA.w * 0.65
    );
    base.addColorStop(0, "#292731");
    base.addColorStop(0.55, "#211f28");
    base.addColorStop(1, "#181620");
    g.fillStyle = base;
    g.fillRect(0, 0, ARENA.w, ARENA.h);

    // Subtle stone tiles grid
    const tileW = 90;
    const tileH = 74.5;
    g.strokeStyle = "rgba(10, 9, 14, 0.42)";
    g.lineWidth = 1.5;
    for (let y = 0; y < ARENA.h + tileH; y += tileH) {
      const row = Math.round(y / tileH);
      const offset = row % 2 === 0 ? 0 : tileW / 2;
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(ARENA.w, y);
      g.stroke();

      for (let x = -offset; x < ARENA.w + tileW; x += tileW) {
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x, y + tileH);
        g.stroke();

        // Slight tone variation per stone slab
        if (((row * 13 + Math.round(x / tileW) * 7) & 3) === 0) {
          g.fillStyle = "rgba(255, 240, 220, 0.022)";
          g.fillRect(x + 2, y + 2, tileW - 4, tileH - 4);
        } else if (((row * 5 + Math.round(x / tileW) * 11) & 5) === 0) {
          g.fillStyle = "rgba(0, 0, 0, 0.08)";
          g.fillRect(x + 2, y + 2, tileW - 4, tileH - 4);
        }
      }
    }

    // Center sacred dojo crest ring (subtle etched geometry)
    g.save();
    g.translate(ARENA.w / 2, ARENA.h / 2);
    g.strokeStyle = "rgba(240, 190, 103, 0.09)";
    g.lineWidth = 2;
    g.beginPath();
    g.arc(0, 0, 138, 0, Math.PI * 2);
    g.stroke();
    g.lineWidth = 1;
    g.beginPath();
    g.arc(0, 0, 122, 0, Math.PI * 2);
    g.stroke();

    // Inner compass ticks
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      g.beginPath();
      g.moveTo(Math.cos(a) * 112, Math.sin(a) * 112);
      g.lineTo(Math.cos(a) * 144, Math.sin(a) * 144);
      g.stroke();
    }

    // Diamond emblem
    g.strokeStyle = "rgba(224, 60, 69, 0.08)";
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(0, -68);
    g.lineTo(68, 0);
    g.lineTo(0, 68);
    g.lineTo(-68, 0);
    g.closePath();
    g.stroke();
    g.restore();

    // Fine surface speckle grain
    for (let i = 0; i < 900; i++) {
      const px = Math.random() * ARENA.w;
      const py = Math.random() * ARENA.h;
      const alpha = Math.random() * 0.05;
      g.fillStyle = Math.random() > 0.5
        ? `rgba(255,244,225,${alpha})`
        : `rgba(0,0,0,${alpha * 1.4})`;
      g.fillRect(px, py, 2, 2);
    }

    return off;
  }

  // ==================== GAME CLASS ====================

  class BladeDashGame {
    constructor() {
      this.sound = new SoundEngine();
      this.floorTex = createCourtyardTexture();

      this.state = "title"; // title | playing | paused | boon | gameover
      this.time = 0;
      this.lastFrame = 0;
      this.hitstop = 0;
      this.flashAlpha = 0;
      this.flashColor = "#ffffff";
      this.shakeMag = 0;
      this.shakeX = 0;
      this.shakeY = 0;

      // View transform (computed on resize)
      this.scale = 1;
      this.offsetX = 0;
      this.offsetY = 0;
      this.viewW = window.innerWidth;
      this.viewH = window.innerHeight;

      // Input state
      this.keys = new Set();
      this.mouseWorld = { x: ARENA_CX + 120, y: ARENA_CY };
      this.mouseActive = false;
      this.dashBuffer = 0;
      this.parryBuffer = 0;

      // Progression & scores
      this.bestScore = parseInt(readStorage(STORAGE_BEST, "0"), 10) || 0;
      this.score = 0;
      this.wave = 1;
      this.kills = 0;
      this.deflects = 0;
      this.combo = 0;
      this.maxCombo = 1;
      this.comboTimer = 0;
      this.comboDuration = 3.2;
      this.wavePauseTimer = 0;
      this.spawnQueue = [];
      this.spawnTimer = 0;
      this.activeBoons = [];
      this.stormCutTimer = 0;
      this.stormLines = [];

      // Entities & FX
      this.player = this.createPlayer();
      this.enemies = [];
      this.projectiles = [];
      this.orbs = [];
      this.particles = [];
      this.afterimages = [];
      this.slashRibbons = [];
      this.parryArcs = [];
      this.scars = [];
      this.rings = [];
      this.floatingTexts = [];
      this.petals = this.createPetals(34);
      this.stars = this.createStars(48);

      // Build initial HUD displays
      this.syncBestUI();
      this.bindEvents();
      this.resize();
      requestAnimationFrame((t) => this.loop(t));
    }

    createStars(count) {
      const arr = [];
      for (let i = 0; i < count; i++) {
        arr.push({
          x: Math.random() * WORLD_W,
          y: Math.random() * 240,
          r: rand(0.7, 1.9),
          phase: Math.random() * Math.PI * 2,
          speed: rand(0.8, 2.2),
        });
      }
      return arr;
    }

    createPetals(count) {
      const arr = [];
      for (let i = 0; i < count; i++) {
        arr.push({
          x: Math.random() * WORLD_W,
          y: Math.random() * WORLD_H,
          vx: rand(-26, -10),
          vy: rand(14, 34),
          size: rand(3, 6.2),
          rot: Math.random() * Math.PI * 2,
          vrot: rand(-2.2, 2.2),
          sway: Math.random() * Math.PI * 2,
          tint: Math.random() > 0.25 ? "#f5b8c1" : "#f7d99c",
          alpha: rand(0.35, 0.78),
        });
      }
      return arr;
    }

    createPlayer() {
      const scarf = [];
      for (let i = 0; i < 10; i++) {
        scarf.push({ x: ARENA_CX - i * 5, y: ARENA_CY });
      }
      return {
        x: ARENA_CX,
        y: ARENA_CY,
        vx: 0,
        vy: 0,
        radius: 15,
        angle: 0,
        moveSpeed: 290,
        hp: 4,
        maxHp: 4,
        invuln: 0,
        // Dash stats
        maxDashes: 2,
        dashes: 2,
        dashCooldown: 1.05,
        dashRecharge: 0,
        dashDist: 235,
        dashActive: 0,
        dashDirX: 1,
        dashDirY: 0,
        dashStartX: ARENA_CX,
        dashStartY: ARENA_CY,
        dashHits: new Set(),
        dashKills: 0,
        dashResetAwarded: false,
        // Parry slash stats
        parryCooldown: 0.42,
        parryTimer: 0,
        parryRadius: 88,
        parryArc: Math.PI * 0.92,
        // Storm
        storm: 0,
        stormGain: 1,
        // Perks
        armorBreak: false,
        reapBonus: 0,
        // Visuals
        scarf,
        walkBob: 0,
        hitFlash: 0,
        swordSide: 1,
      };
    }

    // ==================== INPUT & EVENTS ====================

    bindEvents() {
      window.addEventListener("resize", () => this.resize());

      window.addEventListener("keydown", (e) => {
        const key = e.key.toLowerCase();
        if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) {
          e.preventDefault();
        }
        this.sound.unlock();

        if (key === "m" && !e.repeat) {
          this.sound.toggleMute();
          return;
        }

        if (this.state === "title") {
          if ((key === "enter" || key === " ") && !e.repeat) {
            this.startGame();
          }
          return;
        }

        if (this.state === "gameover") {
          if ((key === "enter" || key === " ") && !e.repeat) {
            this.startGame();
          }
          return;
        }

        if (this.state === "boon") {
          if ((key === "1" || key === "2" || key === "3") && !e.repeat) {
            const idx = parseInt(key, 10) - 1;
            if (this.activeBoons[idx]) this.selectBoon(idx);
          }
          return;
        }

        if ((key === "p" || key === "escape") && !e.repeat) {
          if (this.state === "playing") this.setPaused(true);
          else if (this.state === "paused") this.setPaused(false);
          return;
        }

        this.keys.add(key);

        if (this.state === "playing" && !e.repeat) {
          if (key === " " || key === "shift") {
            this.dashBuffer = 0.14;
          } else if (key === "e" || key === "j" || key === "k") {
            this.parryBuffer = 0.14;
          } else if (key === "q" || key === "f") {
            this.tryBladeStorm();
          }
        }
      });

      window.addEventListener("keyup", (e) => {
        this.keys.delete(e.key.toLowerCase());
      });

      window.addEventListener("blur", () => {
        this.keys.clear();
        if (this.state === "playing") this.setPaused(true);
      });

      canvas.addEventListener("mousemove", (e) => {
        this.updateMouseWorld(e.clientX, e.clientY);
        this.mouseActive = true;
      });

      canvas.addEventListener("mousedown", (e) => {
        this.sound.unlock();
        this.updateMouseWorld(e.clientX, e.clientY);
        this.mouseActive = true;
        if (this.state !== "playing") return;
        if (e.button === 0) {
          this.dashBuffer = 0.14;
        } else if (e.button === 2) {
          this.parryBuffer = 0.14;
        }
      });

      canvas.addEventListener("contextmenu", (e) => e.preventDefault());

      // Touch support (tap to dash toward finger)
      canvas.addEventListener(
        "touchstart",
        (e) => {
          this.sound.unlock();
          if (this.state !== "playing") return;
          const t = e.touches[0];
          if (!t) return;
          this.updateMouseWorld(t.clientX, t.clientY);
          this.mouseActive = true;
          this.dashBuffer = 0.14;
        },
        { passive: true }
      );

      // UI buttons
      playBtn.addEventListener("click", () => {
        this.sound.unlock();
        this.startGame();
      });
      resumeBtn.addEventListener("click", () => this.setPaused(false));
      restartFromPauseBtn.addEventListener("click", () => this.startGame());
      retryBtn.addEventListener("click", () => {
        this.sound.unlock();
        this.startGame();
      });
      pauseBtn.addEventListener("click", () => {
        if (this.state === "playing") this.setPaused(true);
        else if (this.state === "paused") this.setPaused(false);
      });
      muteBtn.addEventListener("click", () => {
        this.sound.unlock();
        this.sound.toggleMute();
      });
      titleMuteBtn.addEventListener("click", () => {
        this.sound.unlock();
        this.sound.toggleMute();
      });
    }

    updateMouseWorld(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      const sx = clientX - rect.left;
      const sy = clientY - rect.top;
      this.mouseWorld.x = (sx - this.offsetX) / this.scale;
      this.mouseWorld.y = (sy - this.offsetY) / this.scale;
    }

    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.viewW = window.innerWidth;
      this.viewH = window.innerHeight;
      canvas.width = Math.floor(this.viewW * dpr);
      canvas.height = Math.floor(this.viewH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      this.scale = Math.min(this.viewW / WORLD_W, this.viewH / WORLD_H);
      this.offsetX = (this.viewW - WORLD_W * this.scale) * 0.5;
      this.offsetY = (this.viewH - WORLD_H * this.scale) * 0.5;
    }

    // ==================== GAME FLOW ====================

    startGame() {
      this.player = this.createPlayer();
      this.enemies = [];
      this.projectiles = [];
      this.orbs = [];
      this.particles = [];
      this.afterimages = [];
      this.slashRibbons = [];
      this.parryArcs = [];
      this.scars = [];
      this.rings = [];
      this.floatingTexts = [];
      this.stormLines = [];
      this.stormCutTimer = 0;

      this.score = 0;
      this.wave = 1;
      this.kills = 0;
      this.deflects = 0;
      this.combo = 0;
      this.maxCombo = 1;
      this.comboTimer = 0;
      this.dashBuffer = 0;
      this.parryBuffer = 0;
      this.hitstop = 0;
      this.shakeMag = 0;
      this.flashAlpha = 0;
      this.spawnQueue = [];
      this.spawnTimer = 0;
      this.wavePauseTimer = 0;
      this.keys.clear();

      titleScreenEl.classList.add("hidden");
      pauseScreenEl.classList.add("hidden");
      boonScreenEl.classList.add("hidden");
      gameOverScreenEl.classList.add("hidden");
      hudEl.classList.remove("hidden");

      this.state = "playing";
      this.buildHudPips();
      this.startWave(1);
      this.updateHUD();
    }

    setPaused(paused) {
      this.state = paused ? "paused" : "playing";
      pauseScreenEl.classList.toggle("hidden", !paused);
      this.keys.clear();
    }

    gameOver() {
      this.state = "gameover";
      const isNewBest = this.score > this.bestScore;
      if (isNewBest) {
        this.bestScore = this.score;
        writeStorage(STORAGE_BEST, this.bestScore);
        this.syncBestUI();
      }

      newBestTagEl.classList.toggle("hidden", !isNewBest);
      finalScoreEl.textContent = this.score.toLocaleString();
      finalBestEl.textContent = this.bestScore.toLocaleString();
      finalWaveEl.textContent = String(this.wave);
      finalComboEl.textContent = `x${this.maxCombo}`;
      finalKillsEl.textContent = String(this.kills);
      finalDeflectsEl.textContent = String(this.deflects);

      gameOverScreenEl.classList.remove("hidden");
    }

    syncBestUI() {
      const formatted = this.bestScore.toLocaleString();
      bestValueEl.textContent = formatted;
      titleBestValueEl.textContent = formatted;
    }

    showWaveBanner(title, sub) {
      waveBannerTitleEl.textContent = title;
      waveBannerSubEl.textContent = sub;
      waveBannerEl.classList.remove("hidden");
      waveBannerEl.style.animation = "none";
      // Trigger reflow so the CSS animation replays reliably
      void waveBannerEl.offsetWidth;
      waveBannerEl.style.animation = "";
      clearTimeout(this.bannerTimeout);
      this.bannerTimeout = setTimeout(() => {
        waveBannerEl.classList.add("hidden");
      }, 2150);
    }

    startWave(num) {
      this.wave = num;
      this.spawnQueue = [];
      const runnerCount = 3 + Math.floor(num * 1.45);
      const archerCount = num >= 2 ? Math.min(5, Math.floor((num + 0.5) * 0.7)) : 0;
      const bruteCount = num >= 3 ? Math.min(4, Math.floor((num - 1) * 0.65)) : 0;
      const phantomCount = num >= 3 ? Math.min(4, Math.floor((num - 1.5) * 0.6)) : 0;

      for (let i = 0; i < runnerCount; i++) this.spawnQueue.push("runner");
      for (let i = 0; i < archerCount; i++) this.spawnQueue.push("archer");
      for (let i = 0; i < bruteCount; i++) this.spawnQueue.push("brute");
      for (let i = 0; i < phantomCount; i++) this.spawnQueue.push("phantom");

      // Shuffle lightly while ensuring early waves start with approachable runners
      for (let i = this.spawnQueue.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [this.spawnQueue[i], this.spawnQueue[j]] = [this.spawnQueue[j], this.spawnQueue[i]];
      }

      // Immediately spawn opening vanguard
      const burst = Math.min(num === 1 ? 3 : 4, this.spawnQueue.length);
      for (let i = 0; i < burst; i++) {
        this.spawnEnemy(this.spawnQueue.shift());
      }
      this.spawnTimer = 0.9;

      let sub = "CHAIN DASHES TO RESET";
      if (num === 2) sub = "DEFLECT KUNAI WITH DASH OR PARRY";
      else if (num === 3) sub = "IRON BRUTES & GALE PHANTOMS";
      else if (num % 2 === 0) sub = "HOLD YOUR EDGE";
      else sub = "PRESS Q WHEN STORM IS FULL";

      this.showWaveBanner(`WAVE ${num}`, sub);
      this.sound.waveGong();
      this.updateHUD();
    }

    openBoonChoice() {
      this.state = "boon";
      const pool = [...BOON_POOL];
      const picks = [];
      while (picks.length < 3 && pool.length > 0) {
        const idx = Math.floor(Math.random() * pool.length);
        picks.push(pool.splice(idx, 1)[0]);
      }
      this.activeBoons = picks;
      boonChoicesEl.innerHTML = "";
      picks.forEach((boon, i) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "boon-card";
        btn.innerHTML = `
          <span class="boon-key"><kbd>${i + 1}</kbd></span>
          <div class="boon-icon">${boon.icon}</div>
          <div class="boon-name">${boon.name}</div>
          <div class="boon-desc">${boon.desc}</div>
        `;
        btn.addEventListener("click", () => this.selectBoon(i));
        boonChoicesEl.appendChild(btn);
      });
      boonScreenEl.classList.remove("hidden");
    }

    selectBoon(index) {
      const boon = this.activeBoons[index];
      if (!boon) return;
      boon.apply(this.player);
      this.sound.boon();
      this.buildHudPips();
      this.updateHUD();
      boonScreenEl.classList.add("hidden");
      this.state = "playing";
      this.addFloatingText(this.player.x, this.player.y - 38, boon.name.toUpperCase(), "#f0be67", 17);
      this.spawnRing(this.player.x, this.player.y, 12, 95, "#f0be67", 0.45, 3);
      this.startWave(this.wave + 1);
    }

    // ==================== SPAWNING ====================

    spawnEnemy(type) {
      let x = ARENA_CX;
      let y = ARENA_CY;
      // Pick spawn along inner edge with safe distance from player
      for (let attempt = 0; attempt < 20; attempt++) {
        const side = randInt(0, 3);
        if (side === 0) {
          x = rand(ARENA.x + 36, ARENA.x + ARENA.w - 36);
          y = ARENA.y + 30;
        } else if (side === 1) {
          x = ARENA.x + ARENA.w - 30;
          y = rand(ARENA.y + 36, ARENA.y + ARENA.h - 36);
        } else if (side === 2) {
          x = rand(ARENA.x + 36, ARENA.x + ARENA.w - 36);
          y = ARENA.y + ARENA.h - 30;
        } else {
          x = ARENA.x + 30;
          y = rand(ARENA.y + 36, ARENA.y + ARENA.h - 36);
        }
        if (dist(x, y, this.player.x, this.player.y) > 210) break;
      }

      const speedScale = 1 + Math.min(0.45, (this.wave - 1) * 0.045);

      const base = {
        id: Math.random().toString(36).slice(2),
        type,
        x,
        y,
        vx: 0,
        vy: 0,
        angle: Math.atan2(this.player.y - y, this.player.x - x),
        spawnAnim: 0.45,
        hitFlash: 0,
        state: "chase", // chase | telegraph | attack | recover
        stateTimer: rand(0.55, 1.2),
        aimAngle: 0,
        dead: false,
      };

      if (type === "runner") {
        Object.assign(base, {
          radius: 15,
          hp: 1,
          maxHp: 1,
          speed: 132 * speedScale,
          scoreVal: 100,
          stormVal: 12,
        });
      } else if (type === "archer") {
        Object.assign(base, {
          radius: 15,
          hp: 1,
          maxHp: 1,
          speed: 104 * speedScale,
          stateTimer: rand(1.1, 1.8),
          scoreVal: 150,
          stormVal: 15,
        });
      } else if (type === "brute") {
        Object.assign(base, {
          radius: 22,
          hp: 2,
          maxHp: 2,
          speed: 82 * speedScale,
          stateTimer: rand(1.4, 2.2),
          scoreVal: 260,
          stormVal: 22,
          slamRadius: 96,
        });
      } else if (type === "phantom") {
        Object.assign(base, {
          radius: 14,
          hp: 1,
          maxHp: 1,
          speed: 140 * speedScale,
          stateTimer: rand(0.9, 1.5),
          dashTargetX: x,
          dashTargetY: y,
          scoreVal: 220,
          stormVal: 18,
        });
      }

      this.enemies.push(base);
      this.spawnRing(x, y, 4, base.radius * 2.2, type === "archer" ? "#59cbb7" : type === "phantom" ? "#c084fc" : "#e03c45", 0.38, 2.5);
      this.spawnBurst(x, y, 7, "#f0be67", 95, 0.32, 2.5);
    }

    // ==================== COMBAT ACTIONS ====================

    getMoveVector() {
      let mx = 0;
      let my = 0;
      if (this.keys.has("w") || this.keys.has("arrowup")) my -= 1;
      if (this.keys.has("s") || this.keys.has("arrowdown")) my += 1;
      if (this.keys.has("a") || this.keys.has("arrowleft")) mx -= 1;
      if (this.keys.has("d") || this.keys.has("arrowright")) mx += 1;
      const len = Math.hypot(mx, my);
      if (len > 0) {
        mx /= len;
        my /= len;
      }
      return { x: mx, y: my };
    }

    getAimAngle(moveVec) {
      if (this.mouseActive) {
        return Math.atan2(this.mouseWorld.y - this.player.y, this.mouseWorld.x - this.player.x);
      }
      if (moveVec.x !== 0 || moveVec.y !== 0) {
        return Math.atan2(moveVec.y, moveVec.x);
      }
      return this.player.angle;
    }

    tryDash(moveVec) {
      const p = this.player;
      if (p.dashes <= 0 || p.dashActive > 0) return;

      // Choose dash direction: cursor if mouse active, else move vector, else facing
      let angle = this.getAimAngle(moveVec);
      if (!this.mouseActive && (moveVec.x !== 0 || moveVec.y !== 0)) {
        angle = Math.atan2(moveVec.y, moveVec.x);
      }
      const dx = Math.cos(angle);
      const dy = Math.sin(angle);

      const startX = p.x;
      const startY = p.y;
      const endX = clamp(startX + dx * p.dashDist, ARENA.x + p.radius + 4, ARENA.x + ARENA.w - p.radius - 4);
      const endY = clamp(startY + dy * p.dashDist, ARENA.y + p.radius + 4, ARENA.y + ARENA.h - p.radius - 4);

      p.dashes -= 1;
      p.dashActive = 0.14;
      p.invuln = Math.max(p.invuln, 0.2);
      p.angle = angle;
      p.dashDirX = dx;
      p.dashDirY = dy;
      p.dashStartX = startX;
      p.dashStartY = startY;
      p.dashHits.clear();
      p.dashKills = 0;
      p.dashResetAwarded = false;
      p.swordSide *= -1;
      p.x = endX;
      p.y = endY;
      p.vx = dx * 220;
      p.vy = dy * 220;

      // Dash visual ribbon + ghosts + floor scar
      const ghostCount = 6;
      for (let i = 0; i < ghostCount; i++) {
        const t = i / ghostCount;
        this.afterimages.push({
          x: lerp(startX, endX, t),
          y: lerp(startY, endY, t),
          angle,
          life: 0.26 + t * 0.08,
          maxLife: 0.34,
          color: this.combo >= 4 ? "#f0be67" : "#d8e5f3",
        });
      }

      this.slashRibbons.push({
        x1: startX,
        y1: startY,
        x2: endX,
        y2: endY,
        life: 0.28,
        maxLife: 0.28,
        width: 24,
        color: this.combo >= 5 ? "#f0be67" : "#eef6ff",
      });

      this.scars.push({
        x1: startX,
        y1: startY,
        x2: endX,
        y2: endY,
        life: 7.5,
        maxLife: 7.5,
      });

      this.spawnDirectionalSparks(startX, startY, angle + Math.PI, 8, "#d8e5f3", 190);
      this.shake(5.5);
      this.sound.dash();

      // Immediate swept collision check across the whole dash segment (zero tunneling!)
      const dashHitRadius = p.radius + 14;

      // Deflect projectiles along dash path
      for (const proj of this.projectiles) {
        if (proj.deflected) continue;
        const d = pointToSegmentDist(proj.x, proj.y, startX, startY, endX, endY);
        if (d <= dashHitRadius + proj.radius + 10) {
          this.deflectProjectile(proj, angle);
          this.grantDashReset("DEFLECT!");
        }
      }

      // Slice enemies along dash path
      let hitCount = 0;
      for (const e of this.enemies) {
        if (e.dead || e.spawnAnim > 0.2) continue;
        const d = pointToSegmentDist(e.x, e.y, startX, startY, endX, endY);
        if (d <= dashHitRadius + e.radius) {
          hitCount++;
          const dmg = p.armorBreak && e.type === "brute" ? 2 : 1;
          this.damageEnemy(e, dmg, dx, dy, "dash");
        }
      }

      if (hitCount > 0) {
        this.grantDashReset(hitCount >= 2 ? `CHAIN x${hitCount}!` : null);
        if (p.dashKills >= 2 && p.reapBonus > 0) {
          const bonus = 120 * p.reapBonus * p.dashKills;
          this.score += bonus;
          p.storm = Math.min(100, p.storm + 14 * p.reapBonus);
          this.addFloatingText(endX, endY - 34, `REAP +${bonus}`, "#ff7076", 15);
        }
      }

      // Keep scarf attached energetically across the dash
      for (let i = 1; i < p.scarf.length; i++) {
        const t = i / p.scarf.length;
        p.scarf[i].x = lerp(endX, startX, Math.min(1, t * 0.72));
        p.scarf[i].y = lerp(endY, startY, Math.min(1, t * 0.72));
      }

      this.updateHUD();
    }

    grantDashReset(label) {
      const p = this.player;
      if (p.dashResetAwarded) return;
      p.dashResetAwarded = true;
      p.dashes = Math.min(p.maxDashes, p.dashes + 1);
      p.dashRecharge = 0;
      if (label) {
        this.addFloatingText(p.x, p.y - 30, label, "#d8e5f3", 15);
      }
      this.spawnRing(p.x, p.y, 12, 54, "#d8e5f3", 0.28, 2);
    }

    tryParrySlash(moveVec) {
      const p = this.player;
      if (p.parryTimer > 0) return;

      const angle = this.getAimAngle(moveVec);
      p.angle = angle;
      p.parryTimer = p.parryCooldown;
      p.swordSide *= -1;

      this.parryArcs.push({
        x: p.x,
        y: p.y,
        angle,
        arc: p.parryArc,
        radius: p.parryRadius,
        life: 0.22,
        maxLife: 0.22,
      });

      this.sound.slash();

      // Deflect projectiles in the arc
      let deflected = 0;
      for (const proj of this.projectiles) {
        if (proj.deflected) continue;
        const d = dist(p.x, p.y, proj.x, proj.y);
        if (d <= p.parryRadius + proj.radius + 14) {
          const aToProj = Math.atan2(proj.y - p.y, proj.x - p.x);
          if (Math.abs(angleDiff(aToProj, angle)) <= p.parryArc * 0.65 || d < 36) {
            this.deflectProjectile(proj, angle);
            deflected++;
          }
        }
      }

      if (deflected > 0) {
        this.grantDashReset(null);
      }

      // Slice enemies in the arc
      let struck = false;
      for (const e of this.enemies) {
        if (e.dead || e.spawnAnim > 0.2) continue;
        const d = dist(p.x, p.y, e.x, e.y);
        if (d <= p.parryRadius + e.radius) {
          const aToE = Math.atan2(e.y - p.y, e.x - p.x);
          if (Math.abs(angleDiff(aToE, angle)) <= p.parryArc * 0.62) {
            const nx = Math.cos(aToE);
            const ny = Math.sin(aToE);
            this.damageEnemy(e, 1, nx, ny, "parry");
            // Knockback slightly on surviving brutes
            if (!e.dead) {
              e.vx += nx * 240;
              e.vy += ny * 240;
            }
            struck = true;
          }
        }
      }

      if (struck && !p.dashResetAwarded) {
        p.dashRecharge = Math.max(0, p.dashRecharge - 0.35);
      }
    }

    tryBladeStorm() {
      const p = this.player;
      if (p.storm < 100 || this.state !== "playing") return;

      p.storm = 0;
      p.invuln = Math.max(p.invuln, 0.85);
      p.dashes = p.maxDashes;
      this.hitstop = 0.08;
      this.flashAlpha = 0.62;
      this.flashColor = "#fff6de";
      this.shake(15);
      this.stormCutTimer = 0.48;
      this.sound.storm();

      // Clear enemy projectiles in dramatic sparks
      for (const proj of this.projectiles) {
        if (!proj.deflected) {
          this.spawnBurst(proj.x, proj.y, 7, "#f0be67", 170, 0.35, 3);
        }
      }
      this.projectiles = this.projectiles.filter((proj) => proj.deflected);

      // Build crisscrossing sumi-e lightning-blade cuts
      this.stormLines = [];
      for (let i = 0; i < 9; i++) {
        const a = rand(0, Math.PI * 2);
        const cx = rand(ARENA.x + 120, ARENA.x + ARENA.w - 120);
        const cy = rand(ARENA.y + 90, ARENA.y + ARENA.h - 90);
        const len = rand(360, 720);
        this.stormLines.push({
          x1: cx - Math.cos(a) * len,
          y1: cy - Math.sin(a) * len,
          x2: cx + Math.cos(a) * len,
          y2: cy + Math.sin(a) * len,
          life: 0.48,
          maxLife: 0.48,
          width: rand(4, 14),
        });
      }

      // Slice every active enemy across the courtyard!
      const targets = [...this.enemies];
      for (const e of targets) {
        if (e.dead) continue;
        this.stormLines.push({
          x1: e.x - 95,
          y1: e.y - 50,
          x2: e.x + 95,
          y2: e.y + 50,
          life: 0.55,
          maxLife: 0.55,
          width: 7,
        });
        this.damageEnemy(e, 3, Math.cos(rand(0, Math.PI * 2)), Math.sin(rand(0, Math.PI * 2)), "storm");
      }

      this.spawnRing(p.x, p.y, 20, 420, "#f0be67", 0.55, 5);
      this.addFloatingText(p.x, p.y - 44, "BLADE STORM", "#f0be67", 24);
      this.updateHUD();
    }

    deflectProjectile(proj, aimAngle) {
      proj.deflected = true;
      proj.life = 2.6;
      this.deflects += 1;
      this.bumpCombo();

      // Aim smoothly toward nearest enemy if roughly ahead, else reflect along aim angle
      let targetAngle = aimAngle;
      let bestScore = Infinity;
      for (const e of this.enemies) {
        if (e.dead) continue;
        const d = dist(proj.x, proj.y, e.x, e.y);
        if (d < 620) {
          const a = Math.atan2(e.y - proj.y, e.x - proj.x);
          const diff = Math.abs(angleDiff(a, aimAngle));
          if (diff < 0.75 && d * (0.6 + diff) < bestScore) {
            bestScore = d * (0.6 + diff);
            targetAngle = a;
          }
        }
      }

      const speed = 720;
      proj.vx = Math.cos(targetAngle) * speed;
      proj.vy = Math.sin(targetAngle) * speed;
      proj.angle = targetAngle;

      this.player.storm = Math.min(100, this.player.storm + 14 * this.player.stormGain);
      this.score += 75 * Math.max(1, this.combo);
      this.hitstop = Math.max(this.hitstop, 0.045);
      this.shake(7);
      this.sound.deflect();

      this.spawnRing(proj.x, proj.y, 6, 52, "#f0be67", 0.3, 3);
      this.spawnBurst(proj.x, proj.y, 12, "#fff2c6", 240, 0.35, 3);
      this.addFloatingText(proj.x, proj.y - 20, "DEFLECT!", "#f0be67", 15);
    }

    damageEnemy(e, amount, dirX, dirY, source) {
      if (e.dead) return;
      e.hp -= amount;
      e.hitFlash = 0.14;

      if (e.hp > 0) {
        // Armor cracked on brute
        this.sound.armorCrack();
        this.hitstop = Math.max(this.hitstop, 0.04);
        this.shake(8);
        e.vx = dirX * 260;
        e.vy = dirY * 260;
        e.state = "recover";
        e.stateTimer = 0.45;
        this.spawnBurst(e.x, e.y, 16, "#f0be67", 230, 0.4, 4);
        this.spawnRing(e.x, e.y, 12, 62, "#f0be67", 0.32, 3);
        this.addFloatingText(e.x, e.y - 28, "ARMOR BREAK!", "#f0be67", 14);
        return;
      }

      // Enemy slain!
      e.dead = true;
      this.kills += 1;
      if (source === "dash") this.player.dashKills += 1;

      this.bumpCombo();
      const mult = 1 + (this.combo - 1) * 0.25;
      const pts = Math.round(e.scoreVal * mult);
      this.score += pts;

      if (source !== "storm") {
        this.player.storm = Math.min(100, this.player.storm + e.stormVal * this.player.stormGain);
      }

      this.hitstop = Math.max(this.hitstop, source === "storm" ? 0.02 : 0.036);
      this.shake(source === "storm" ? 10 : 7.5);
      this.sound.kill(this.combo);

      const sparkColor =
        e.type === "archer"
          ? "#59cbb7"
          : e.type === "brute"
          ? "#f0be67"
          : e.type === "phantom"
          ? "#c084fc"
          : "#ff5b61";

      // Dramatic katana cross-slash + directional ember burst
      const slashAngle = Math.atan2(dirY, dirX);
      this.slashRibbons.push({
        x1: e.x - Math.cos(slashAngle) * 44,
        y1: e.y - Math.sin(slashAngle) * 44,
        x2: e.x + Math.cos(slashAngle) * 44,
        y2: e.y + Math.sin(slashAngle) * 44,
        life: 0.24,
        maxLife: 0.24,
        width: 11,
        color: "#fff7e8",
      });
      this.spawnDirectionalSparks(e.x, e.y, slashAngle, 16, sparkColor, 260);
      this.spawnBurst(e.x, e.y, 10, "#fff4df", 140, 0.45, 2.5);
      this.spawnRing(e.x, e.y, 8, e.radius * 2.8, sparkColor, 0.34, 2.5);

      this.addFloatingText(e.x, e.y - 22, `+${pts}`, this.combo >= 4 ? "#f0be67" : "#f4efe4", 14);

      // Chance to drop spirit orb (higher if player is hurt)
      const dropChance = this.player.hp < this.player.maxHp ? 0.2 : 0.08;
      if (Math.random() < dropChance) {
        this.orbs.push({
          x: e.x,
          y: e.y,
          radius: 9,
          life: 9.0,
          heal: this.player.hp < this.player.maxHp && Math.random() < 0.65,
          pulse: Math.random() * Math.PI * 2,
        });
      }
    }

    damagePlayer(srcX, srcY) {
      const p = this.player;
      if (p.invuln > 0 || this.state !== "playing") return;

      p.hp -= 1;
      p.invuln = 1.15;
      p.hitFlash = 0.28;
      this.combo = 0;
      this.comboTimer = 0;

      const a = Math.atan2(p.y - srcY, p.x - srcX);
      p.vx = Math.cos(a) * 320;
      p.vy = Math.sin(a) * 320;

      this.hitstop = 0.07;
      this.shake(14);
      this.flashAlpha = 0.38;
      this.flashColor = "#e03c45";
      this.sound.playerHit();
      this.spawnBurst(p.x, p.y, 18, "#ff5b61", 230, 0.45, 3.5);
      this.spawnRing(p.x, p.y, 14, 92, "#ff5b61", 0.35, 3);

      this.updateHUD();
      if (p.hp <= 0) {
        this.gameOver();
      }
    }

    bumpCombo() {
      this.combo += 1;
      if (this.combo > this.maxCombo) this.maxCombo = this.combo;
      this.comboTimer = this.comboDuration;
      if (this.combo >= 2) {
        comboBadgeEl.classList.remove("bump");
        void comboBadgeEl.offsetWidth;
        comboBadgeEl.classList.add("bump");
      }
    }

    // ==================== FX HELPERS ====================

    shake(amount) {
      this.shakeMag = Math.max(this.shakeMag, amount);
    }

    spawnBurst(x, y, count, color, speed, life, size = 3) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = rand(speed * 0.25, speed);
        this.particles.push({
          x,
          y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          color,
          life: rand(life * 0.55, life),
          maxLife: life,
          size: rand(size * 0.6, size * 1.3),
        });
      }
    }

    spawnDirectionalSparks(x, y, angle, count, color, speed) {
      for (let i = 0; i < count; i++) {
        const a = angle + rand(-0.62, 0.62);
        const sp = rand(speed * 0.35, speed);
        const life = rand(0.2, 0.44);
        this.particles.push({
          x,
          y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          color,
          life,
          maxLife: life,
          size: rand(2.2, 4.4),
        });
      }
    }

    spawnRing(x, y, r0, r1, color, life, width = 2) {
      this.rings.push({ x, y, r0, r1, color, life, maxLife: life, width });
    }

    addFloatingText(x, y, text, color = "#f4efe4", size = 14) {
      this.floatingTexts.push({ x, y, text, color, size, life: 0.78, maxLife: 0.78 });
    }

    // ==================== HUD ====================

    buildHudPips() {
      hpBarEl.innerHTML = "";
      for (let i = 0; i < this.player.maxHp; i++) {
        const el = document.createElement("div");
        el.className = "hp-seal";
        hpBarEl.appendChild(el);
      }

      dashPipsEl.innerHTML = "";
      for (let i = 0; i < this.player.maxDashes; i++) {
        const pip = document.createElement("div");
        pip.className = "dash-pip";
        const fill = document.createElement("div");
        fill.className = "dash-pip-fill";
        pip.appendChild(fill);
        dashPipsEl.appendChild(pip);
      }
    }

    updateHUD() {
      const p = this.player;
      const seals = hpBarEl.children;
      if (seals.length !== p.maxHp) this.buildHudPips();
      for (let i = 0; i < seals.length; i++) {
        seals[i].classList.toggle("filled", i < p.hp);
      }

      const pips = dashPipsEl.children;
      for (let i = 0; i < pips.length; i++) {
        const fill = pips[i].firstElementChild;
        if (i < p.dashes) {
          pips[i].classList.add("ready");
          fill.style.width = "100%";
        } else if (i === p.dashes) {
          pips[i].classList.remove("ready");
          const pct = clamp(1 - p.dashRecharge / p.dashCooldown, 0, 1) * 100;
          fill.style.width = `${pct}%`;
        } else {
          pips[i].classList.remove("ready");
          fill.style.width = "0%";
        }
      }

      stormFillEl.style.width = `${clamp(p.storm, 0, 100)}%`;
      stormWrapEl.classList.toggle("ready", p.storm >= 100);

      waveLabelEl.textContent = `WAVE ${this.wave}`;
      const remaining = this.enemies.length + this.spawnQueue.length;
      enemyCountEl.textContent = `${remaining} ${remaining === 1 ? "FOE" : "FOES"}`;

      scoreValueEl.textContent = this.score.toLocaleString();
      bestValueEl.textContent = Math.max(this.bestScore, this.score).toLocaleString();

      if (this.combo >= 2 && this.comboTimer > 0) {
        comboBadgeEl.classList.remove("hidden");
        comboValueEl.textContent = `x${this.combo}`;
        comboFillEl.style.width = `${clamp(this.comboTimer / this.comboDuration, 0, 1) * 100}%`;
      } else {
        comboBadgeEl.classList.add("hidden");
      }
    }

    // ==================== MAIN LOOP & UPDATE ====================

    loop(now) {
      if (!this.lastFrame) this.lastFrame = now;
      const rawDt = Math.min(0.05, Math.max(0.001, (now - this.lastFrame) / 1000));
      this.lastFrame = now;

      this.time += rawDt;
      this.updatePetals(rawDt);

      if (this.state === "title") {
        // Gentle living courtyard animation behind the title card
        this.updateScarfIdle(rawDt);
        this.updateFX(rawDt);
      } else if (this.state === "playing") {
        if (this.hitstop > 0) {
          this.hitstop -= rawDt;
        } else {
          this.updateGame(rawDt);
        }
        this.updateFX(rawDt);
        this.updateHUD();
      }

      // Decay screen shake & flash even during brief hitstop
      if (this.shakeMag > 0.1) {
        this.shakeX = rand(-this.shakeMag, this.shakeMag);
        this.shakeY = rand(-this.shakeMag, this.shakeMag);
        this.shakeMag *= Math.pow(0.0012, rawDt);
      } else {
        this.shakeMag = 0;
        this.shakeX = 0;
        this.shakeY = 0;
      }

      if (this.flashAlpha > 0) {
        this.flashAlpha = Math.max(0, this.flashAlpha - rawDt * 1.9);
      }

      this.render();
      requestAnimationFrame((t) => this.loop(t));
    }

    updatePetals(dt) {
      for (const p of this.petals) {
        p.sway += dt * 1.4;
        p.x += (p.vx + Math.sin(p.sway) * 14) * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;
        if (p.x < -20) p.x = WORLD_W + 20;
        if (p.y > WORLD_H + 20) {
          p.y = -20;
          p.x = rand(0, WORLD_W + 120);
        }
      }
    }

    updateScarfIdle(dt) {
      const p = this.player;
      p.x = ARENA_CX;
      p.y = ARENA_CY + Math.sin(this.time * 1.8) * 3;
      p.angle = -0.35 + Math.sin(this.time * 0.9) * 0.08;
      p.scarf[0].x = p.x - 4;
      p.scarf[0].y = p.y;
      for (let i = 1; i < p.scarf.length; i++) {
        const prev = p.scarf[i - 1];
        const curr = p.scarf[i];
        curr.x += (-46 + Math.sin(this.time * 3.1 + i * 0.5) * 12) * dt;
        curr.y += (Math.sin(this.time * 3.8 + i * 0.7) * 26) * dt;
        const dx = curr.x - prev.x;
        const dy = curr.y - prev.y;
        const d = Math.hypot(dx, dy) || 0.001;
        const seg = 6.2;
        if (d > seg) {
          curr.x = prev.x + (dx / d) * seg;
          curr.y = prev.y + (dy / d) * seg;
        }
      }
    }

    updateGame(dt) {
      const p = this.player;
      const moveVec = this.getMoveVector();

      // Timers
      if (p.invuln > 0) p.invuln -= dt;
      if (p.hitFlash > 0) p.hitFlash -= dt;
      if (p.parryTimer > 0) p.parryTimer -= dt;
      if (p.dashActive > 0) p.dashActive -= dt;
      if (this.dashBuffer > 0) this.dashBuffer -= dt;
      if (this.parryBuffer > 0) this.parryBuffer -= dt;

      if (this.comboTimer > 0) {
        this.comboTimer -= dt;
        if (this.comboTimer <= 0) this.combo = 0;
      }

      // Recharge dashes
      if (p.dashes < p.maxDashes) {
        p.dashRecharge += dt;
        if (p.dashRecharge >= p.dashCooldown) {
          p.dashRecharge = 0;
          p.dashes += 1;
          this.spawnRing(p.x, p.y, 10, 34, "#d8e5f3", 0.22, 1.5);
        }
      } else {
        p.dashRecharge = 0;
      }

      // Buffered combat inputs
      if (this.dashBuffer > 0 && p.dashes > 0 && p.dashActive <= 0) {
        this.dashBuffer = 0;
        this.tryDash(moveVec);
      }
      if (this.parryBuffer > 0 && p.parryTimer <= 0) {
        this.parryBuffer = 0;
        this.tryParrySlash(moveVec);
      }

      // Player movement
      const targetVx = moveVec.x * p.moveSpeed;
      const targetVy = moveVec.y * p.moveSpeed;
      const accel = moveVec.x !== 0 || moveVec.y !== 0 ? 15 : 13;
      p.vx = lerp(p.vx, targetVx, clamp(accel * dt, 0, 1));
      p.vy = lerp(p.vy, targetVy, clamp(accel * dt, 0, 1));

      p.x = clamp(p.x + p.vx * dt, ARENA.x + p.radius + 4, ARENA.x + ARENA.w - p.radius - 4);
      p.y = clamp(p.y + p.vy * dt, ARENA.y + p.radius + 4, ARENA.y + ARENA.h - p.radius - 4);

      if (p.dashActive <= 0) {
        p.angle = this.getAimAngle(moveVec);
      }

      const speedNow = Math.hypot(p.vx, p.vy);
      if (speedNow > 25) {
        p.walkBob += dt * (speedNow * 0.04);
      }

      // Update flowing crimson scarf
      p.scarf[0].x = p.x - Math.cos(p.angle) * 5;
      p.scarf[0].y = p.y - Math.sin(p.angle) * 5;
      for (let i = 1; i < p.scarf.length; i++) {
        const prev = p.scarf[i - 1];
        const curr = p.scarf[i];
        curr.x += (-28 + Math.sin(this.time * 4.5 + i * 0.6) * 14) * dt;
        curr.y += (Math.cos(this.time * 3.8 + i * 0.5) * 16) * dt;
        const dx = curr.x - prev.x;
        const dy = curr.y - prev.y;
        const d = Math.hypot(dx, dy) || 0.001;
        const seg = 5.6;
        if (d > seg) {
          curr.x = prev.x + (dx / d) * seg;
          curr.y = prev.y + (dy / d) * seg;
        }
      }

      // Spawn enemies from wave queue
      if (this.spawnQueue.length > 0) {
        this.spawnTimer -= dt;
        const maxActive = Math.min(12, 4 + Math.floor(this.wave * 1.2));
        if (this.spawnTimer <= 0 && this.enemies.length < maxActive) {
          this.spawnEnemy(this.spawnQueue.shift());
          this.spawnTimer = Math.max(0.45, 1.35 - this.wave * 0.06);
        }
      }

      // Update enemies
      this.updateEnemies(dt);
      this.enemies = this.enemies.filter((e) => !e.dead);

      // Update projectiles
      this.updateProjectiles(dt);

      // Update spirit orbs
      for (let i = this.orbs.length - 1; i >= 0; i--) {
        const orb = this.orbs[i];
        orb.life -= dt;
        orb.pulse += dt * 4.5;
        const d = dist(p.x, p.y, orb.x, orb.y);
        if (d < 130) {
          const pull = (1 - d / 130) * 340 * dt;
          orb.x += ((p.x - orb.x) / (d || 1)) * pull;
          orb.y += ((p.y - orb.y) / (d || 1)) * pull;
        }
        if (d < p.radius + orb.radius + 6) {
          this.sound.orb();
          if (orb.heal && p.hp < p.maxHp) {
            p.hp += 1;
            this.addFloatingText(orb.x, orb.y - 18, "+1 HP", "#ff757c", 15);
            this.spawnBurst(orb.x, orb.y, 12, "#ff757c", 130, 0.35, 3);
          } else {
            p.storm = Math.min(100, p.storm + 22 * p.stormGain);
            this.score += 100;
            this.addFloatingText(orb.x, orb.y - 18, "+STORM", "#f0be67", 14);
            this.spawnBurst(orb.x, orb.y, 10, "#f0be67", 130, 0.35, 3);
          }
          this.orbs.splice(i, 1);
          continue;
        }
        if (orb.life <= 0) this.orbs.splice(i, 1);
      }

      // Wave completion check
      if (this.enemies.length === 0 && this.spawnQueue.length === 0) {
        this.wavePauseTimer += dt;
        if (this.wavePauseTimer >= 1.15) {
          this.wavePauseTimer = 0;
          if (this.wave % 2 === 0) {
            this.openBoonChoice();
          } else {
            this.startWave(this.wave + 1);
          }
        }
      }
    }

    updateEnemies(dt) {
      const p = this.player;

      for (const e of this.enemies) {
        if (e.dead) continue;
        if (e.spawnAnim > 0) {
          e.spawnAnim -= dt;
          continue;
        }
        if (e.hitFlash > 0) e.hitFlash -= dt;

        const dx = p.x - e.x;
        const dy = p.y - e.y;
        const d = Math.hypot(dx, dy) || 0.001;
        const angleToP = Math.atan2(dy, dx);

        if (e.type === "runner") {
          if (e.state === "chase") {
            e.angle = angleToP;
            e.vx = lerp(e.vx, (dx / d) * e.speed, 6 * dt);
            e.vy = lerp(e.vy, (dy / d) * e.speed, 6 * dt);
            if (d < 210) {
              e.stateTimer -= dt;
              if (e.stateTimer <= 0) {
                e.state = "telegraph";
                e.stateTimer = 0.42;
                e.aimAngle = angleToP;
                e.vx *= 0.2;
                e.vy *= 0.2;
              }
            }
          } else if (e.state === "telegraph") {
            e.vx *= 0.85;
            e.vy *= 0.85;
            e.stateTimer -= dt;
            if (e.stateTimer <= 0) {
              e.state = "attack";
              e.stateTimer = 0.26;
              e.vx = Math.cos(e.aimAngle) * 510;
              e.vy = Math.sin(e.aimAngle) * 510;
              this.spawnDirectionalSparks(e.x, e.y, e.aimAngle + Math.PI, 6, "#ff5b61", 120);
            }
          } else if (e.state === "attack") {
            e.stateTimer -= dt;
            if (e.stateTimer <= 0) {
              e.state = "recover";
              e.stateTimer = 0.36;
            }
          } else if (e.state === "recover") {
            e.vx *= 0.88;
            e.vy *= 0.88;
            e.stateTimer -= dt;
            if (e.stateTimer <= 0) {
              e.state = "chase";
              e.stateTimer = rand(0.9, 1.5);
            }
          }
        } else if (e.type === "archer") {
          e.angle = angleToP;
          if (e.state === "chase") {
            // Maintain preferred distance
            let mx = 0;
            let my = 0;
            if (d < 250) {
              mx = -dx / d;
              my = -dy / d;
            } else if (d > 400) {
              mx = dx / d;
              my = dy / d;
            } else {
              // Strafe slowly
              mx = -dy / d;
              my = dx / d;
            }
            e.vx = lerp(e.vx, mx * e.speed, 5 * dt);
            e.vy = lerp(e.vy, my * e.speed, 5 * dt);
            e.stateTimer -= dt;
            if (e.stateTimer <= 0) {
              e.state = "telegraph";
              e.stateTimer = 0.68;
              e.aimAngle = angleToP;
              e.vx *= 0.2;
              e.vy *= 0.2;
            }
          } else if (e.state === "telegraph") {
            e.vx *= 0.86;
            e.vy *= 0.86;
            // Track gently during first half of telegraph
            if (e.stateTimer > 0.28) e.aimAngle = angleToP;
            e.stateTimer -= dt;
            if (e.stateTimer <= 0) {
              const projSpeed = 420 + Math.min(120, this.wave * 10);
              this.projectiles.push({
                x: e.x + Math.cos(e.aimAngle) * 20,
                y: e.y + Math.sin(e.aimAngle) * 20,
                vx: Math.cos(e.aimAngle) * projSpeed,
                vy: Math.sin(e.aimAngle) * projSpeed,
                angle: e.aimAngle,
                radius: 7,
                deflected: false,
                life: 3.2,
              });
              this.spawnBurst(e.x + Math.cos(e.aimAngle) * 18, e.y + Math.sin(e.aimAngle) * 18, 5, "#59cbb7", 120, 0.25, 2.5);
              e.state = "recover";
              e.stateTimer = rand(0.95, 1.55);
            }
          } else if (e.state === "recover") {
            e.vx *= 0.9;
            e.vy *= 0.9;
            e.stateTimer -= dt;
            if (e.stateTimer <= 0) {
              e.state = "chase";
              e.stateTimer = rand(0.8, 1.4);
            }
          }
        } else if (e.type === "brute") {
          e.angle = angleToP;
          if (e.state === "chase") {
            e.vx = lerp(e.vx, (dx / d) * e.speed, 4 * dt);
            e.vy = lerp(e.vy, (dy / d) * e.speed, 4 * dt);
            if (d < 115) {
              e.state = "telegraph";
              e.stateTimer = 0.72;
              e.vx *= 0.15;
              e.vy *= 0.15;
            }
          } else if (e.state === "telegraph") {
            e.vx *= 0.85;
            e.vy *= 0.85;
            e.stateTimer -= dt;
            if (e.stateTimer <= 0) {
              // Ground slam shockwave
              this.shake(8);
              this.spawnRing(e.x, e.y, 16, e.slamRadius, "#f0be67", 0.34, 4);
              this.spawnBurst(e.x, e.y, 14, "#f0be67", 190, 0.38, 3.2);
              if (dist(p.x, p.y, e.x, e.y) <= e.slamRadius + p.radius * 0.4) {
                this.damagePlayer(e.x, e.y);
              }
              e.state = "recover";
              e.stateTimer = 0.72;
            }
          } else if (e.state === "recover") {
            e.vx *= 0.86;
            e.vy *= 0.86;
            e.stateTimer -= dt;
            if (e.stateTimer <= 0) {
              e.state = "chase";
              e.stateTimer = 1.0;
            }
          }
        } else if (e.type === "phantom") {
          if (e.state === "chase") {
            e.angle = angleToP;
            e.vx = lerp(e.vx, (dx / d) * e.speed, 6 * dt);
            e.vy = lerp(e.vy, (dy / d) * e.speed, 6 * dt);
            e.stateTimer -= dt;
            if (e.stateTimer <= 0) {
              // Blink to flanking line
              const flankAngle = angleToP + (Math.random() < 0.5 ? 1 : -1) * rand(0.9, 1.8);
              e.x = clamp(p.x + Math.cos(flankAngle) * 235, ARENA.x + 36, ARENA.x + ARENA.w - 36);
              e.y = clamp(p.y + Math.sin(flankAngle) * 235, ARENA.y + 36, ARENA.y + ARENA.h - 36);
              e.aimAngle = Math.atan2(p.y - e.y, p.x - e.x);
              e.dashTargetX = clamp(e.x + Math.cos(e.aimAngle) * 440, ARENA.x + 26, ARENA.x + ARENA.w - 26);
              e.dashTargetY = clamp(e.y + Math.sin(e.aimAngle) * 440, ARENA.y + 26, ARENA.y + ARENA.h - 26);
              e.vx = 0;
              e.vy = 0;
              e.state = "telegraph";
              e.stateTimer = 0.64;
              this.spawnBurst(e.x, e.y, 8, "#c084fc", 120, 0.28, 2.5);
            }
          } else if (e.state === "telegraph") {
            e.stateTimer -= dt;
            if (e.stateTimer <= 0) {
              const prevX = e.x;
              const prevY = e.y;
              e.x = e.dashTargetX;
              e.y = e.dashTargetY;
              this.slashRibbons.push({
                x1: prevX,
                y1: prevY,
                x2: e.x,
                y2: e.y,
                life: 0.24,
                maxLife: 0.24,
                width: 14,
                color: "#c084fc",
              });
              // Check hit against player along phantom streak
              if (pointToSegmentDist(p.x, p.y, prevX, prevY, e.x, e.y) <= p.radius + 12) {
                this.damagePlayer(prevX, prevY);
              }
              this.spawnBurst(e.x, e.y, 10, "#c084fc", 160, 0.3, 2.5);
              e.state = "recover";
              e.stateTimer = 0.7;
            }
          } else if (e.state === "recover") {
            e.vx *= 0.88;
            e.vy *= 0.88;
            e.stateTimer -= dt;
            if (e.stateTimer <= 0) {
              e.state = "chase";
              e.stateTimer = rand(1.1, 1.8);
            }
          }
        }

        // Soft separation between enemies so silhouettes stay readable
        for (const other of this.enemies) {
          if (other === e || other.dead) continue;
          const sx = e.x - other.x;
          const sy = e.y - other.y;
          const sd = Math.hypot(sx, sy);
          const minD = e.radius + other.radius + 8;
          if (sd > 0.01 && sd < minD) {
            const push = ((minD - sd) / minD) * 140 * dt;
            e.x += (sx / sd) * push;
            e.y += (sy / sd) * push;
          }
        }

        e.x = clamp(e.x + e.vx * dt, ARENA.x + e.radius + 4, ARENA.x + ARENA.w - e.radius - 4);
        e.y = clamp(e.y + e.vy * dt, ARENA.y + e.radius + 4, ARENA.y + ARENA.h - e.radius - 4);

        // Contact damage with player
        if (dist(e.x, e.y, p.x, p.y) <= e.radius + p.radius - 3) {
          this.damagePlayer(e.x, e.y);
        }
      }
    }

    updateProjectiles(dt) {
      const p = this.player;
      for (let i = this.projectiles.length - 1; i >= 0; i--) {
        const proj = this.projectiles[i];
        proj.x += proj.vx * dt;
        proj.y += proj.vy * dt;
        proj.life -= dt;

        // Arena wall removal
        if (
          proj.life <= 0 ||
          proj.x < ARENA.x - 16 ||
          proj.x > ARENA.x + ARENA.w + 16 ||
          proj.y < ARENA.y - 16 ||
          proj.y > ARENA.y + ARENA.h + 16
        ) {
          this.spawnBurst(proj.x, proj.y, 4, proj.deflected ? "#f0be67" : "#59cbb7", 80, 0.2, 2);
          this.projectiles.splice(i, 1);
          continue;
        }

        if (proj.deflected) {
          let hit = false;
          for (const e of this.enemies) {
            if (e.dead) continue;
            if (dist(proj.x, proj.y, e.x, e.y) <= proj.radius + e.radius + 6) {
              this.damageEnemy(e, 2, Math.cos(proj.angle), Math.sin(proj.angle), "deflect");
              hit = true;
              break;
            }
          }
          if (hit) {
            this.projectiles.splice(i, 1);
          }
        } else {
          if (dist(proj.x, proj.y, p.x, p.y) <= proj.radius + p.radius - 2) {
            this.damagePlayer(proj.x, proj.y);
            this.projectiles.splice(i, 1);
          }
        }
      }
    }

    updateFX(dt) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.life -= dt;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vx *= Math.pow(0.08, dt);
        pt.vy *= Math.pow(0.08, dt);
        if (pt.life <= 0) this.particles.splice(i, 1);
      }

      for (let i = this.afterimages.length - 1; i >= 0; i--) {
        this.afterimages[i].life -= dt;
        if (this.afterimages[i].life <= 0) this.afterimages.splice(i, 1);
      }

      for (let i = this.slashRibbons.length - 1; i >= 0; i--) {
        this.slashRibbons[i].life -= dt;
        if (this.slashRibbons[i].life <= 0) this.slashRibbons.splice(i, 1);
      }

      for (let i = this.parryArcs.length - 1; i >= 0; i--) {
        this.parryArcs[i].life -= dt;
        if (this.parryArcs[i].life <= 0) this.parryArcs.splice(i, 1);
      }

      for (let i = this.scars.length - 1; i >= 0; i--) {
        this.scars[i].life -= dt;
        if (this.scars[i].life <= 0) this.scars.splice(i, 1);
      }

      for (let i = this.rings.length - 1; i >= 0; i--) {
        this.rings[i].life -= dt;
        if (this.rings[i].life <= 0) this.rings.splice(i, 1);
      }

      for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
        const ft = this.floatingTexts[i];
        ft.life -= dt;
        ft.y -= 34 * dt;
        if (ft.life <= 0) this.floatingTexts.splice(i, 1);
      }

      for (let i = this.stormLines.length - 1; i >= 0; i--) {
        this.stormLines[i].life -= dt;
        if (this.stormLines[i].life <= 0) this.stormLines.splice(i, 1);
      }
      if (this.stormCutTimer > 0) this.stormCutTimer -= dt;
    }

    // ==================== RENDERING ====================

    render() {
      // Full-viewport twilight backdrop
      const bg = ctx.createLinearGradient(0, 0, 0, this.viewH);
      bg.addColorStop(0, "#101423");
      bg.addColorStop(0.45, "#191c2b");
      bg.addColorStop(1, "#0d0f17");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, this.viewW, this.viewH);

      ctx.save();
      ctx.translate(this.offsetX + this.shakeX, this.offsetY + this.shakeY);
      ctx.scale(this.scale, this.scale);

      this.drawBackdrop();
      this.drawArena();
      this.drawScars();
      this.drawOrbs();
      this.drawTelegraphs();
      this.drawAfterimages();
      this.drawEnemies();
      this.drawPlayer();
      this.drawProjectiles();
      this.drawParryArcs();
      this.drawSlashRibbons();
      this.drawRings();
      this.drawParticles();
      this.drawStormLines();
      this.drawFloatingTexts();
      this.drawPetals();

      ctx.restore();

      // Screen flash (Blade Storm / Hit)
      if (this.flashAlpha > 0.01) {
        ctx.fillStyle = this.flashColor;
        ctx.globalAlpha = this.flashAlpha;
        ctx.fillRect(0, 0, this.viewW, this.viewH);
        ctx.globalAlpha = 1;
      }

      // Soft cinematic vignette
      const vig = ctx.createRadialGradient(
        this.viewW / 2,
        this.viewH / 2,
        Math.min(this.viewW, this.viewH) * 0.34,
        this.viewW / 2,
        this.viewH / 2,
        Math.max(this.viewW, this.viewH) * 0.72
      );
      vig.addColorStop(0, "rgba(0,0,0,0)");
      vig.addColorStop(1, "rgba(4,6,12,0.5)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, this.viewW, this.viewH);
    }

    drawBackdrop() {
      // Twinkling night stars
      for (const s of this.stars) {
        const a = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(this.time * s.speed + s.phase));
        ctx.fillStyle = `rgba(244, 239, 228, ${a})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Giant pale-gold harvest moon
      const mx = WORLD_W * 0.5;
      const my = 128;
      const moonGlow = ctx.createRadialGradient(mx, my, 48, mx, my, 240);
      moonGlow.addColorStop(0, "rgba(255, 232, 180, 0.28)");
      moonGlow.addColorStop(0.5, "rgba(224, 150, 110, 0.08)");
      moonGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = moonGlow;
      ctx.beginPath();
      ctx.arc(mx, my, 240, 0, Math.PI * 2);
      ctx.fill();

      const moonGrad = ctx.createRadialGradient(mx - 12, my - 12, 10, mx, my, 76);
      moonGrad.addColorStop(0, "#fff8e6");
      moonGrad.addColorStop(0.75, "#f0d49b");
      moonGrad.addColorStop(1, "#d9ae6d");
      ctx.fillStyle = moonGrad;
      ctx.beginPath();
      ctx.arc(mx, my, 76, 0, Math.PI * 2);
      ctx.fill();

      // Misty ridge silhouette behind dojo courtyard
      ctx.fillStyle = "#161826";
      ctx.beginPath();
      ctx.moveTo(-40, 260);
      ctx.lineTo(140, 140);
      ctx.lineTo(310, 195);
      ctx.lineTo(480, 118);
      ctx.lineTo(660, 178);
      ctx.lineTo(840, 112);
      ctx.lineTo(1030, 185);
      ctx.lineTo(1200, 130);
      ctx.lineTo(1320, 220);
      ctx.lineTo(1320, 420);
      ctx.lineTo(-40, 420);
      ctx.closePath();
      ctx.fill();
    }

    drawArena() {
      // Drop shadow beneath courtyard
      ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
      ctx.fillRect(ARENA.x - 10, ARENA.y + 8, ARENA.w + 20, ARENA.h + 18);

      // Floor texture
      ctx.drawImage(this.floorTex, ARENA.x, ARENA.y);

      // Crisp stone border + subtle crimson trim
      ctx.strokeStyle = "#3a3544";
      ctx.lineWidth = 10;
      ctx.strokeRect(ARENA.x - 5, ARENA.y - 5, ARENA.w + 10, ARENA.h + 10);

      ctx.strokeStyle = "rgba(240, 190, 103, 0.25)";
      ctx.lineWidth = 2;
      ctx.strokeRect(ARENA.x, ARENA.y, ARENA.w, ARENA.h);

      // Corner glowing dojo lanterns
      const corners = [
        [ARENA.x, ARENA.y],
        [ARENA.x + ARENA.w, ARENA.y],
        [ARENA.x, ARENA.y + ARENA.h],
        [ARENA.x + ARENA.w, ARENA.y + ARENA.h],
      ];
      const pulse = 0.92 + Math.sin(this.time * 3.1) * 0.08;
      for (const [cx, cy] of corners) {
        const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 95 * pulse);
        glow.addColorStop(0, "rgba(255, 182, 92, 0.34)");
        glow.addColorStop(0.45, "rgba(224, 92, 58, 0.1)");
        glow.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(cx, cy, 95 * pulse, 0, Math.PI * 2);
        ctx.fill();

        // Lantern pillar cap
        ctx.fillStyle = "#19151e";
        ctx.fillRect(cx - 11, cy - 11, 22, 22);
        ctx.fillStyle = "#ffcb78";
        ctx.beginPath();
        ctx.arc(cx, cy, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    drawScars() {
      ctx.save();
      ctx.lineCap = "round";
      for (const s of this.scars) {
        const t = s.life / s.maxLife;
        ctx.strokeStyle = `rgba(10, 8, 12, ${t * 0.45})`;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(s.x1, s.y1);
        ctx.lineTo(s.x2, s.y2);
        ctx.stroke();

        ctx.strokeStyle = `rgba(216, 229, 243, ${t * 0.09})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(s.x1, s.y1);
        ctx.lineTo(s.x2, s.y2);
        ctx.stroke();
      }
      ctx.restore();
    }

    drawOrbs() {
      for (const orb of this.orbs) {
        const bob = Math.sin(orb.pulse) * 3;
        const color = orb.heal ? "#ff6c75" : "#f0be67";
        const glow = ctx.createRadialGradient(orb.x, orb.y + bob, 2, orb.x, orb.y + bob, 22);
        glow.addColorStop(0, color);
        glow.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(orb.x, orb.y + bob, 22, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#fff9ed";
        ctx.beginPath();
        ctx.arc(orb.x, orb.y + bob, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    drawTelegraphs() {
      ctx.save();
      for (const e of this.enemies) {
        if (e.state !== "telegraph" || e.spawnAnim > 0) continue;
        if (e.type === "runner") {
          const p = 1 - e.stateTimer / 0.42;
          ctx.strokeStyle = `rgba(255, 91, 97, ${0.35 + p * 0.5})`;
          ctx.lineWidth = 2.5;
          ctx.setLineDash([8, 6]);
          ctx.beginPath();
          ctx.moveTo(e.x, e.y);
          ctx.lineTo(e.x + Math.cos(e.aimAngle) * 155, e.y + Math.sin(e.aimAngle) * 155);
          ctx.stroke();
          ctx.setLineDash([]);
        } else if (e.type === "archer") {
          const p = 1 - e.stateTimer / 0.68;
          ctx.strokeStyle = `rgba(89, 203, 183, ${0.28 + p * 0.65})`;
          ctx.lineWidth = 1.6 + p * 1.4;
          ctx.beginPath();
          ctx.moveTo(e.x, e.y);
          ctx.lineTo(e.x + Math.cos(e.aimAngle) * 520, e.y + Math.sin(e.aimAngle) * 520);
          ctx.stroke();
        } else if (e.type === "brute") {
          const p = 1 - e.stateTimer / 0.72;
          ctx.fillStyle = `rgba(240, 190, 103, ${0.08 + p * 0.16})`;
          ctx.beginPath();
          ctx.arc(e.x, e.y, e.slamRadius * p, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = `rgba(240, 190, 103, ${0.45 + p * 0.5})`;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(e.x, e.y, e.slamRadius, 0, Math.PI * 2);
          ctx.stroke();
        } else if (e.type === "phantom") {
          const p = 1 - e.stateTimer / 0.64;
          ctx.strokeStyle = `rgba(192, 132, 252, ${0.3 + p * 0.7})`;
          ctx.lineWidth = 2 + p * 5;
          ctx.beginPath();
          ctx.moveTo(e.x, e.y);
          ctx.lineTo(e.dashTargetX, e.dashTargetY);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    drawAfterimages() {
      for (const a of this.afterimages) {
        const alpha = (a.life / a.maxLife) * 0.45;
        ctx.save();
        ctx.translate(a.x, a.y);
        ctx.rotate(a.angle);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = a.color;
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(6, -2.5, 28, 5);
        ctx.restore();
      }
    }

    drawEnemies() {
      for (const e of this.enemies) {
        ctx.save();
        ctx.translate(e.x, e.y);

        // Spawn pop scale
        const s = e.spawnAnim > 0 ? lerp(1, 0.3, e.spawnAnim / 0.45) : 1;
        ctx.scale(s, s);
        if (e.spawnAnim > 0) ctx.globalAlpha = 1 - e.spawnAnim / 0.55;

        // Ground shadow
        ctx.fillStyle = "rgba(0,0,0,0.45)";
        ctx.beginPath();
        ctx.ellipse(0, 7, e.radius * 0.95, e.radius * 0.52, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.rotate(e.angle);

        const flash = e.hitFlash > 0;

        if (e.type === "runner") {
          // Crimson Ashigaru runner
          ctx.fillStyle = flash ? "#ffffff" : "#8f2430";
          ctx.beginPath();
          ctx.arc(0, 0, e.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = flash ? "#ffffff" : "#ff6b71";
          ctx.lineWidth = 2;
          ctx.stroke();

          // Helmet rim / horns
          ctx.fillStyle = flash ? "#fff" : "#241920";
          ctx.beginPath();
          ctx.arc(0, 0, 8.5, 0, Math.PI * 2);
          ctx.fill();

          // Short blade pointing forward
          ctx.fillStyle = e.state === "telegraph" ? "#fff1bd" : "#d9e1eb";
          ctx.beginPath();
          ctx.moveTo(10, -3);
          ctx.lineTo(28, 0);
          ctx.lineTo(10, 3);
          ctx.closePath();
          ctx.fill();
        } else if (e.type === "archer") {
          // Jade Shuriken Monk
          ctx.fillStyle = flash ? "#ffffff" : "#1f5a5c";
          ctx.beginPath();
          ctx.arc(0, 0, e.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = flash ? "#ffffff" : "#59cbb7";
          ctx.lineWidth = 2;
          ctx.stroke();

          // Wide conical hood
          ctx.fillStyle = flash ? "#ffffff" : "#2b7975";
          ctx.beginPath();
          ctx.moveTo(14, 0);
          ctx.lineTo(-10, -12);
          ctx.lineTo(-10, 12);
          ctx.closePath();
          ctx.fill();

          // Glowing eye visor
          ctx.fillStyle = "#b8fff0";
          ctx.fillRect(5, -4, 4, 8);
        } else if (e.type === "brute") {
          // Armored Iron Brute
          if (e.hp >= 2) {
            ctx.strokeStyle = "rgba(240, 190, 103, 0.7)";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(0, 0, e.radius + 6, 0, Math.PI * 2);
            ctx.stroke();
          }

          ctx.fillStyle = flash ? "#ffffff" : "#2d2f4e";
          ctx.beginPath();
          ctx.arc(0, 0, e.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = flash ? "#fff" : e.hp >= 2 ? "#f0be67" : "#b86b54";
          ctx.lineWidth = 3;
          ctx.stroke();

          // Heavy shoulder pauldrons
          ctx.fillStyle = flash ? "#ffffff" : "#444672";
          ctx.fillRect(-10, -e.radius - 2, 16, 8);
          ctx.fillRect(-10, e.radius - 6, 16, 8);

          // War mask / gold horns
          ctx.fillStyle = e.hp >= 2 ? "#f0be67" : "#ff8b66";
          ctx.beginPath();
          ctx.moveTo(14, -7);
          ctx.lineTo(24, -12);
          ctx.lineTo(18, -3);
          ctx.closePath();
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(14, 7);
          ctx.lineTo(24, 12);
          ctx.lineTo(18, 3);
          ctx.closePath();
          ctx.fill();
        } else if (e.type === "phantom") {
          // Violet Gale Phantom
          ctx.fillStyle = flash ? "#ffffff" : "#3a2256";
          ctx.beginPath();
          ctx.moveTo(18, 0);
          ctx.lineTo(-10, -14);
          ctx.lineTo(-6, 0);
          ctx.lineTo(-10, 14);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = flash ? "#fff" : "#c084fc";
          ctx.lineWidth = 2;
          ctx.stroke();

          ctx.fillStyle = "#f2d6ff";
          ctx.fillRect(4, -3.5, 4, 7);
        }

        // Telegraph glint star
        if (e.state === "telegraph") {
          const pulse = 0.7 + Math.sin(this.time * 32) * 0.3;
          ctx.fillStyle = "#fff8dd";
          ctx.beginPath();
          ctx.arc(16, 0, 4.5 * pulse, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }
    }

    drawPlayer() {
      const p = this.player;
      const blink = p.invuln > 0 && Math.floor(this.time * 16) % 2 === 0;

      // Subtle aim direction tick during gameplay
      if (this.state === "playing") {
        const ax = p.x + Math.cos(p.angle) * 44;
        const ay = p.y + Math.sin(p.angle) * 44;
        const bx = p.x + Math.cos(p.angle) * Math.min(p.dashDist, 145);
        const by = p.y + Math.sin(p.angle) * Math.min(p.dashDist, 145);
        ctx.save();
        ctx.strokeStyle = p.dashes > 0 ? "rgba(216, 229, 243, 0.24)" : "rgba(216, 229, 243, 0.08)";
        ctx.lineWidth = 1.6;
        ctx.setLineDash([5, 6]);
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = p.dashes > 0 ? "rgba(240, 190, 103, 0.65)" : "rgba(244, 239, 228, 0.2)";
        ctx.beginPath();
        ctx.arc(ax, ay, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Diegetic dash charge dots softly orbiting under player
      if (this.state === "playing") {
        for (let i = 0; i < p.maxDashes; i++) {
          const offset = (i - (p.maxDashes - 1) / 2) * 12;
          const ready = i < p.dashes;
          ctx.fillStyle = ready ? "#eef6ff" : "rgba(244, 239, 228, 0.2)";
          ctx.beginPath();
          ctx.arc(p.x + offset, p.y + 27, ready ? 3.1 : 2.3, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Storm ready golden aura ring
      if (p.storm >= 100 && this.state === "playing") {
        const pulse = 1 + Math.sin(this.time * 8) * 0.1;
        ctx.strokeStyle = "rgba(240, 190, 103, 0.72)";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 26 * pulse, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Flowing crimson scarf
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (let i = 0; i < p.scarf.length - 1; i++) {
        const t = 1 - i / p.scarf.length;
        ctx.strokeStyle = p.hitFlash > 0 ? "#ffffff" : i < 2 ? "#e8434c" : "#c82632";
        ctx.lineWidth = 9 * t + 1.5;
        ctx.beginPath();
        ctx.moveTo(p.scarf[i].x, p.scarf[i].y);
        ctx.lineTo(p.scarf[i + 1].x, p.scarf[i + 1].y);
        ctx.stroke();
      }
      ctx.restore();

      // Player body
      ctx.save();
      ctx.translate(p.x, p.y);
      if (blink) ctx.globalAlpha = 0.45;

      // Ground shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.48)";
      ctx.beginPath();
      ctx.ellipse(0, 8, 15, 8.5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.rotate(p.angle);

      // Katana blade held at ready side
      const side = p.swordSide;
      ctx.save();
      ctx.translate(2, side * 12);
      ctx.rotate(side * -0.18);
      // Blade glow when dash is hot / combo high
      if (this.combo >= 4) {
        ctx.strokeStyle = "rgba(240, 190, 103, 0.5)";
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(36, 0);
        ctx.stroke();
      }
      ctx.strokeStyle = "#e8f2fc";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-2, 0);
      ctx.lineTo(35, 0);
      ctx.stroke();
      // Guard (tsuba)
      ctx.fillStyle = "#f0be67";
      ctx.fillRect(-3, -4.5, 4, 9);
      ctx.restore();

      // Ivory ronin cloak shoulders
      ctx.fillStyle = p.hitFlash > 0 ? "#ff6c75" : "#ebe5d8";
      ctx.beginPath();
      ctx.arc(0, 0, 13.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#262532";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Conical bamboo kasa hat (iconic sharp silhouette!)
      const hatGrad = ctx.createRadialGradient(-2, -2, 1, 0, 0, 13);
      hatGrad.addColorStop(0, "#fff5dc");
      hatGrad.addColorStop(0.6, "#cfaf76");
      hatGrad.addColorStop(1, "#8f6f3e");
      ctx.fillStyle = p.hitFlash > 0 ? "#ffffff" : hatGrad;
      ctx.beginPath();
      ctx.arc(0, 0, 11.5, 0, Math.PI * 2);
      ctx.fill();

      // Hat weave cross lines
      ctx.strokeStyle = "rgba(55, 40, 20, 0.35)";
      ctx.lineWidth = 1;
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * -10, Math.sin(a) * -10);
        ctx.lineTo(Math.cos(a) * 10, Math.sin(a) * 10);
        ctx.stroke();
      }
      ctx.fillStyle = "#e03c45";
      ctx.beginPath();
      ctx.arc(0, 0, 2.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    drawProjectiles() {
      for (const proj of this.projectiles) {
        ctx.save();
        ctx.translate(proj.x, proj.y);
        ctx.rotate(proj.angle);

        const col = proj.deflected ? "#f0be67" : "#59cbb7";
        const glow = ctx.createRadialGradient(0, 0, 1, 0, 0, 18);
        glow.addColorStop(0, col);
        glow.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, 0, 18, 0, Math.PI * 2);
        ctx.fill();

        // Sharp kunai silhouette
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.moveTo(14, 0);
        ctx.lineTo(-8, -5);
        ctx.lineTo(-4, 0);
        ctx.lineTo(-8, 5);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }

    drawParryArcs() {
      for (const a of this.parryArcs) {
        const t = a.life / a.maxLife;
        ctx.save();
        ctx.translate(a.x, a.y);
        ctx.strokeStyle = `rgba(240, 246, 255, ${t * 0.92})`;
        ctx.lineWidth = 14 * t + 2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(0, 0, a.radius * (1.06 - t * 0.14), a.angle - a.arc / 2, a.angle + a.arc / 2);
        ctx.stroke();

        ctx.strokeStyle = `rgba(240, 190, 103, ${t * 0.7})`;
        ctx.lineWidth = 4 * t;
        ctx.beginPath();
        ctx.arc(0, 0, a.radius * 0.92, a.angle - a.arc * 0.45, a.angle + a.arc * 0.45);
        ctx.stroke();
        ctx.restore();
      }
    }

    drawSlashRibbons() {
      ctx.save();
      ctx.lineCap = "round";
      for (const s of this.slashRibbons) {
        const t = s.life / s.maxLife;
        ctx.globalAlpha = t;
        ctx.strokeStyle = s.color;
        ctx.lineWidth = s.width * t;
        ctx.beginPath();
        ctx.moveTo(s.x1, s.y1);
        ctx.lineTo(s.x2, s.y2);
        ctx.stroke();

        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = Math.max(1.5, s.width * t * 0.4);
        ctx.beginPath();
        ctx.moveTo(s.x1, s.y1);
        ctx.lineTo(s.x2, s.y2);
        ctx.stroke();
      }
      ctx.restore();
    }

    drawRings() {
      ctx.save();
      for (const r of this.rings) {
        const t = 1 - r.life / r.maxLife;
        const radius = lerp(r.r0, r.r1, 1 - Math.pow(1 - t, 3));
        ctx.globalAlpha = 1 - t;
        ctx.strokeStyle = r.color;
        ctx.lineWidth = r.width * (1 - t * 0.7);
        ctx.beginPath();
        ctx.arc(r.x, r.y, radius, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    drawParticles() {
      ctx.save();
      for (const pt of this.particles) {
        const alpha = pt.life / pt.maxLife;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size * alpha + 0.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    drawStormLines() {
      if (this.stormLines.length === 0) return;
      ctx.save();
      for (const sl of this.stormLines) {
        const t = sl.life / sl.maxLife;
        ctx.globalAlpha = t;
        ctx.strokeStyle = t > 0.5 ? "#fff7de" : "#f0be67";
        ctx.lineWidth = sl.width * t;
        ctx.beginPath();
        ctx.moveTo(sl.x1, sl.y1);
        ctx.lineTo(sl.x2, sl.y2);
        ctx.stroke();
      }
      ctx.restore();
    }

    drawFloatingTexts() {
      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (const ft of this.floatingTexts) {
        const t = ft.life / ft.maxLife;
        ctx.globalAlpha = clamp(t * 1.4, 0, 1);
        ctx.font = `800 ${ft.size}px Georgia, serif`;
        ctx.fillStyle = "rgba(0,0,0,0.65)";
        ctx.fillText(ft.text, ft.x + 1, ft.y + 1.5);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, ft.x, ft.y);
      }
      ctx.restore();
    }

    drawPetals() {
      ctx.save();
      for (const p of this.petals) {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.tint;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.48, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }
  }

  // Boot the game
  window.bladeDashGame = new BladeDashGame();
})();
