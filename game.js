(() => {
  "use strict";

  // ==================== CONSTANTS ====================

  const WORLD_H = 720;
  const GROUND_Y = 582;
  const GRAVITY = 1950;
  const ZONE_LENGTH = 2650;
  const DASH_ENERGY_PER_DASH = 100;
  const DASH_COMBO_MULTIPLIER_STEP = 0.25;
  const MAX_DASH_COMBO_MULTIPLIER = 3;
  const getDashComboMultiplier = (hitCount) =>
    Math.min(MAX_DASH_COMBO_MULTIPLIER, 1 + (hitCount - 1) * DASH_COMBO_MULTIPLIER_STEP);
  const STORAGE_BEST = "blade_dash_astral_best_v1";
  const STORAGE_ZONE = "blade_dash_astral_zone_v1";
  const STORAGE_MUTE = "blade_dash_astral_mute_v1";
  const STORAGE_VOLUME = "blade_dash_astral_volume_v1";

  const ZONES = [
    {
      name: "SHATTERED VIADUCT",
      boss: "RIFT WARDEN",
      sub: "ARCHON OF THE VOID",
      gapChance: 0.3,
      gapMin: 120,
      gapMax: 160,
      segmentMin: 500,
      segmentMax: 740,
      platformCount: 1,
      platformWidth: [160, 230],
      platformHeight: [128, 168],
      platformChance: 0.78,
      enemyMin: 1,
      enemyMax: 2,
      enemies: ["stalker", "stalker", "acolyte"],
      hazardChance: 0,
      palette: {
        sky: ["#03030c", "#08061c", "#160b35", "#1a0e42", "#070416"],
        primary: "34, 211, 238",
        secondary: "168, 85, 247",
        tertiary: "56, 189, 248",
        primaryBloom: "rgba(34, 211, 238, 0.2)",
        secondaryBloom: "rgba(168, 85, 247, 0.26)",
        farBuilding: "#120c2c",
        midBuilding: "#100a28",
        ground: "#191536",
        platform: "#161134",
        danger: "#f43f5e",
        windowA: "rgba(103, 243, 255, 0.52)",
        windowB: "rgba(192, 132, 252, 0.42)",
        haze: "rgba(88, 28, 135, 0.16)",
      },
    },
    {
      name: "ASTRAL SANCTUM",
      boss: "VEXRA THE HOLLOW",
      sub: "WEAVER OF ECLIPSE",
      gapChance: 0.4,
      gapMin: 130,
      gapMax: 175,
      segmentMin: 480,
      segmentMax: 700,
      platformCount: 2,
      platformWidth: [145, 205],
      platformHeight: [120, 166],
      platformChance: 0.96,
      enemyMin: 1,
      enemyMax: 3,
      enemies: ["stalker", "acolyte", "acolyte", "sentinel"],
      hazardChance: 0.12,
      palette: {
        sky: ["#050518", "#10103a", "#202064", "#292878", "#07051d"],
        primary: "129, 140, 248",
        secondary: "192, 132, 252",
        tertiary: "56, 189, 248",
        primaryBloom: "rgba(99, 102, 241, 0.25)",
        secondaryBloom: "rgba(192, 132, 252, 0.24)",
        farBuilding: "#11163b",
        midBuilding: "#0d1234",
        ground: "#171b43",
        platform: "#17183e",
        danger: "#fb7185",
        windowA: "rgba(165, 180, 252, 0.55)",
        windowB: "rgba(216, 180, 254, 0.48)",
        haze: "rgba(79, 70, 229, 0.2)",
      },
    },
    {
      name: "SPIRE OF ECHOES",
      boss: "MALAKOR, RIFT KNIGHT",
      sub: "SCION OF OBSIDIAN",
      gapChance: 0.46,
      gapMin: 140,
      gapMax: 185,
      segmentMin: 460,
      segmentMax: 680,
      platformCount: 2,
      platformWidth: [125, 185],
      platformHeight: [122, 176],
      platformChance: 1,
      enemyMin: 2,
      enemyMax: 3,
      enemies: ["stalker", "sentinel", "acolyte"],
      hazardChance: 0.24,
      palette: {
        sky: ["#100511", "#29091f", "#451027", "#651b2c", "#10050d"],
        primary: "251, 113, 133",
        secondary: "249, 115, 22",
        tertiary: "244, 63, 94",
        primaryBloom: "rgba(225, 29, 72, 0.25)",
        secondaryBloom: "rgba(249, 115, 22, 0.2)",
        farBuilding: "#30101f",
        midBuilding: "#210b19",
        ground: "#29111e",
        platform: "#28111d",
        danger: "#fb923c",
        windowA: "rgba(251, 113, 133, 0.58)",
        windowB: "rgba(251, 146, 60, 0.48)",
        haze: "rgba(190, 24, 93, 0.19)",
      },
    },
    {
      name: "NEBULA CITADEL",
      boss: "SERAPH OF ASH",
      sub: "FALLING STARBORN",
      gapChance: 0.52,
      gapMin: 150,
      gapMax: 190,
      segmentMin: 440,
      segmentMax: 660,
      platformCount: 3,
      platformWidth: [112, 172],
      platformHeight: [118, 184],
      platformChance: 1,
      enemyMin: 2,
      enemyMax: 4,
      enemies: ["acolyte", "acolyte", "sentinel", "stalker"],
      hazardChance: 0.34,
      palette: {
        sky: ["#021018", "#062535", "#0b3b4a", "#10545a", "#031017"],
        primary: "45, 212, 191",
        secondary: "56, 189, 248",
        tertiary: "74, 222, 128",
        primaryBloom: "rgba(20, 184, 166, 0.22)",
        secondaryBloom: "rgba(56, 189, 248, 0.23)",
        farBuilding: "#0b2833",
        midBuilding: "#071c28",
        ground: "#0e2732",
        platform: "#0b2630",
        danger: "#facc15",
        windowA: "rgba(94, 234, 212, 0.56)",
        windowB: "rgba(125, 211, 252, 0.5)",
        haze: "rgba(13, 148, 136, 0.2)",
      },
    },
    {
      name: "ABYSSAL THRONE",
      boss: "SOVEREIGN NULL",
      sub: "CROWN OF THE RIFT",
      gapChance: 0.58,
      gapMin: 160,
      gapMax: 200,
      segmentMin: 420,
      segmentMax: 640,
      platformCount: 3,
      platformWidth: [100, 158],
      platformHeight: [124, 188],
      platformChance: 1,
      enemyMin: 3,
      enemyMax: 4,
      enemies: ["sentinel", "sentinel", "acolyte", "stalker"],
      hazardChance: 0.5,
      palette: {
        sky: ["#08040f", "#180816", "#310b1d", "#491021", "#08040d"],
        primary: "251, 191, 36",
        secondary: "244, 63, 94",
        tertiary: "251, 113, 133",
        primaryBloom: "rgba(225, 29, 72, 0.26)",
        secondaryBloom: "rgba(251, 191, 36, 0.19)",
        farBuilding: "#260d19",
        midBuilding: "#190914",
        ground: "#211018",
        platform: "#241019",
        danger: "#fbbf24",
        windowA: "rgba(251, 191, 36, 0.56)",
        windowB: "rgba(251, 113, 133, 0.46)",
        haze: "rgba(153, 27, 27, 0.22)",
      },
    },
  ];

  const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
  const toRoman = (n) => ROMAN[n - 1] || String(n);

  const RANKS = [
    { label: "D", min: 0 },
    { label: "C", min: 3 },
    { label: "B", min: 6 },
    { label: "A", min: 10 },
    { label: "S", min: 15 },
    { label: "SS", min: 22 },
  ];

  const RELICS = [
    {
      id: "twin_fang",
      icon: "✦",
      name: "Twin Fang",
      desc: "+1 max Dash charge and instantly refill all dashes.",
      apply: (p) => {
        p.maxDashes = Math.min(4, p.maxDashes + 1);
        p.maxDashEnergy = p.maxDashes * DASH_ENERGY_PER_DASH;
        p.dashEnergy = p.maxDashEnergy;
      },
    },
    {
      id: "void_stride",
      icon: "»",
      name: "Void Stride",
      desc: "+20% Blade Dash range and 22% faster recharge.",
      apply: (p) => {
        p.dashSpeed *= 1.2;
        p.dashCooldown *= 0.78;
      },
    },
    {
      id: "soul_reaver",
      icon: "⚔",
      name: "Soul Reaver",
      desc: "+35% Slash damage and wider neon arc reach.",
      apply: (p) => {
        p.damage *= 1.35;
        p.slashRange *= 1.18;
      },
    },
    {
      id: "aether_core",
      icon: "◈",
      name: "Aether Core",
      desc: "+45% Rift Nova charge gain and +45% immediate charge.",
      apply: (p) => {
        p.manaGain *= 1.45;
        p.mana = Math.min(100, p.mana + 45);
      },
    },
    {
      id: "starlit_ward",
      icon: "❖",
      name: "Starlit Ward",
      desc: "+30 Max Vitality and restore 50 Vitality immediately.",
      apply: (p) => {
        p.maxHp += 30;
        p.hp = Math.min(p.maxHp, p.hp + 50);
      },
    },
    {
      id: "tempest_edge",
      icon: "⚡",
      name: "Tempest Edge",
      desc: "+18% move speed and faster 3-hit combo execution.",
      apply: (p) => {
        p.speed *= 1.18;
        p.attackCdMult *= 0.82;
      },
    },
  ];

  // ==================== UTILITIES ====================

  const clamp = (v, min, max) => (v < min ? min : v > max ? max : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const rand = (min, max) => min + Math.random() * (max - min);
  const randInt = (min, max) => Math.floor(rand(min, max + 1));

  function readStore(k, fb) {
    try {
      const v = localStorage.getItem(k);
      return v === null ? fb : v;
    } catch {
      return fb;
    }
  }
  function writeStore(k, v) {
    try {
      localStorage.setItem(k, String(v));
    } catch {}
  }

  function rectsOverlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function getRank(hits) {
    let r = RANKS[0];
    for (const item of RANKS) if (hits >= item.min) r = item;
    return r.label;
  }

  // ==================== DOM ====================

  const $ = (id) => document.getElementById(id);
  const canvas = $("gameCanvas");
  const ctx = canvas.getContext("2d");

  const ui = {
    hud: $("hud"),
    playerFrame: $("hud").querySelector(".player-frame"),
    zoneNumBadge: $("zoneNumBadge"),
    hpText: $("hpText"),
    hpMeter: $("hpMeter"),
    hpFill: $("hpFill"),
    hpTrail: $("hpTrail"),
    manaMeter: $("manaMeter"),
    manaText: $("manaText"),
    manaFill: $("manaFill"),
    dashMeter: $("dashMeter"),
    dashFill: $("dashFill"),
    dashEnergyText: $("dashEnergyText"),
    chainHint: $("comboChainHint"),
    zoneName: $("zoneName"),
    zoneProgress: $("zoneProgress"),
    zoneBossPin: $("zoneBossPin"),
    zoneStatus: $("zoneStatus"),
    scoreValue: $("scoreValue"),
    bestValue: $("bestValue"),
    soulsValue: $("soulsValue"),
    comboBadge: $("comboBadge"),
    comboRank: $("comboRank"),
    comboHits: $("comboHits"),
    comboFill: $("comboFill"),
    dashComboBadge: $("dashComboBadge"),
    dashComboCount: $("dashComboCount"),
    dashComboMultiplier: $("dashComboMultiplier"),
    dashComboFill: $("dashComboFill"),
    bossHud: $("bossHud"),
    bossTitle: $("bossTitle"),
    bossSub: $("bossSub"),
    bossFill: $("bossFill"),
    bossTrail: $("bossTrail"),
    banner: $("banner"),
    bannerEyebrow: $("bannerEyebrow"),
    bannerTitle: $("bannerTitle"),
    bannerSub: $("bannerSub"),
    touchControls: $("touchControls"),
    titleScreen: $("titleScreen"),
    titleBestValue: $("titleBestValue"),
    titleBestZone: $("titleBestZone"),
    pauseScreen: $("pauseScreen"),
    levelCompleteScreen: $("levelCompleteScreen"),
    levelCompleteTitle: $("levelCompleteTitle"),
    levelCompleteScore: $("levelCompleteScore"),
    levelCompleteKills: $("levelCompleteKills"),
    levelCompleteCombo: $("levelCompleteCombo"),
    levelCompleteTime: $("levelCompleteTime"),
    relicScreen: $("relicScreen"),
    relicChoices: $("relicChoices"),
    gameOverScreen: $("gameOverScreen"),
    victoryScreen: $("victoryScreen"),
    victoryScore: $("victoryScore"),
    victoryKills: $("victoryKills"),
    victoryCombo: $("victoryCombo"),
    victoryTime: $("victoryTime"),
    newBestTag: $("newBestTag"),
    finalScore: $("finalScore"),
    finalBest: $("finalBest"),
    finalZone: $("finalZone"),
    finalRank: $("finalRank"),
    finalKills: $("finalKills"),
    finalBosses: $("finalBosses"),
    soundOnIcon: $("soundOnIcon"),
    soundOffIcon: $("soundOffIcon"),
    titleSoundOnIcon: $("titleSoundOnIcon"),
    titleSoundOffIcon: $("titleSoundOffIcon"),
    muteBtn: $("muteBtn"),
    titleMuteBtn: $("titleMuteBtn"),
    instructionsScreen: $("instructionsScreen"),
    settingsScreen: $("settingsScreen"),
    exitScreen: $("exitScreen"),
    masterVolume: $("masterVolume"),
    masterVolumeValue: $("masterVolumeValue"),
    settingsMuteBtn: $("settingsMuteBtn"),
    exitStatus: $("exitStatus"),
  };

  // ==================== PROCEDURAL AUDIO ====================

  class SoundFX {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.noise = null;
      this.musicInterval = null;
      this.musicStep = 0;
      this.muted = readStore(STORAGE_MUTE, "0") === "1";
      const savedVolume = Number(readStore(STORAGE_VOLUME, "70"));
      this.volume = Number.isFinite(savedVolume) ? clamp(savedVolume, 0, 100) / 100 : 0.7;
      this.syncIcons();
    }

    unlock() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        this.ctx = new AC();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.muted ? 0 : this.volume;
        this.masterGain.connect(this.ctx.destination);
        const len = this.ctx.sampleRate * 0.5;
        this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const d = this.noise.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      }
      if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
      if (!this.muted) this.startMusic();
    }

    toggle() {
      this.muted = !this.muted;
      writeStore(STORAGE_MUTE, this.muted ? "1" : "0");
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.015);
      }
      if (this.muted) this.stopMusic();
      else this.startMusic();
      this.syncIcons();
    }

    setVolume(percent) {
      this.volume = clamp(Number(percent), 0, 100) / 100;
      writeStore(STORAGE_VOLUME, Math.round(this.volume * 100));
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.02);
      }
      this.syncIcons();
    }

    syncIcons() {
      [ui.soundOnIcon, ui.titleSoundOnIcon].forEach((e) => e && e.classList.toggle("hidden", this.muted));
      [ui.soundOffIcon, ui.titleSoundOffIcon].forEach((e) => e && e.classList.toggle("hidden", !this.muted));
      const label = this.muted ? "Unmute Audio" : "Mute Audio";
      [ui.muteBtn, ui.titleMuteBtn].forEach((button) => {
        if (!button) return;
        button.setAttribute("aria-label", label);
        button.setAttribute("aria-pressed", String(this.muted));
        button.title = `${label} (M)`;
      });
      if (ui.settingsMuteBtn) {
        ui.settingsMuteBtn.textContent = this.muted ? "UNMUTE AUDIO" : "MUTE AUDIO";
        ui.settingsMuteBtn.setAttribute("aria-pressed", String(this.muted));
      }
      if (ui.masterVolume) ui.masterVolume.value = String(Math.round(this.volume * 100));
      if (ui.masterVolumeValue) ui.masterVolumeValue.textContent = `${Math.round(this.volume * 100)}%`;
    }

    ok() {
      return !this.muted && this.ctx && this.ctx.state === "running";
    }

    tone(f0, f1, dur, vol, type = "triangle", delay = 0) {
      if (!this.ok()) return;
      const t = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(f0, t);
      osc.frequency.exponentialRampToValueAtTime(Math.max(28, f1), t + dur);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    }

    whoosh(dur, f0, f1, vol, type = "bandpass", q = 1.8) {
      if (!this.ok() || !this.noise) return;
      const t = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noise;
      const flt = this.ctx.createBiquadFilter();
      flt.type = type;
      flt.Q.setValueAtTime(q, t);
      flt.frequency.setValueAtTime(f0, t);
      flt.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + dur);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(flt);
      flt.connect(g);
      g.connect(this.masterGain);
      src.start(t);
      src.stop(t + dur + 0.02);
    }

    startMusic() {
      if (this.musicInterval || this.muted || !this.ctx) return;
      this.musicStep = 0;
      this.musicInterval = setInterval(() => this.playMusicStep(), 300);
    }

    stopMusic() {
      if (!this.musicInterval) return;
      clearInterval(this.musicInterval);
      this.musicInterval = null;
    }

    playMusicStep() {
      if (!this.ok()) return;
      const chords = [
        { bass: 73.42, notes: [146.83, 174.61, 220] },
        { bass: 58.27, notes: [116.54, 146.83, 174.61] },
        { bass: 87.31, notes: [174.61, 220, 261.63] },
        { bass: 65.41, notes: [130.81, 164.81, 196] },
      ];
      const melody = [
        293.66, null, 349.23, 440, null, 392, 349.23, null,
        261.63, null, 349.23, 392, null, 349.23, 293.66, null,
      ];
      const step = this.musicStep;
      if (step % 4 === 0) {
        const chord = chords[Math.floor(step / 4)];
        this.tone(chord.bass, chord.bass * 0.995, 1.12, 0.018, "sine");
        for (const note of chord.notes) this.tone(note, note * 0.998, 1.12, 0.009, "triangle");
      }
      if (melody[step] !== null) {
        this.tone(melody[step], melody[step] * 1.005, 0.24, 0.022, "sine");
      }
      this.musicStep = (step + 1) % melody.length;
    }

    slash(step) {
      const m = 1 + step * 0.14;
      this.whoosh(0.12, 3200 * m, 520, 0.13, "bandpass", 1.9);
      this.tone(420 * m, 140, 0.09, 0.055, "sawtooth");
    }
    dash() {
      this.whoosh(0.19, 2800, 260, 0.16, "bandpass", 1.4);
      this.tone(540, 120, 0.16, 0.075, "triangle");
    }
    jump(isDouble) {
      this.tone(isDouble ? 340 : 210, isDouble ? 620 : 390, 0.12, 0.06, "sine");
    }
    hit(heavy = false) {
      this.tone(heavy ? 180 : 310, 72, heavy ? 0.16 : 0.1, heavy ? 0.11 : 0.07, "sawtooth");
      this.whoosh(0.08, 1900, 420, 0.09, "highpass", 1.5);
    }
    kill(combo) {
      const p = Math.min(2.0, 1 + combo * 0.045);
      this.tone(440 * p, 780 * p, 0.14, 0.07, "triangle");
      this.tone(220 * p, 110, 0.12, 0.055, "sine");
    }
    deflect() {
      this.tone(1180, 1960, 0.18, 0.1, "triangle");
      this.tone(2360, 1720, 0.22, 0.06, "sine");
    }
    hurt() {
      this.tone(140, 46, 0.26, 0.16, "sawtooth");
      this.whoosh(0.2, 650, 140, 0.15, "lowpass", 1);
    }
    orb(type = "soul") {
      if (type === "heal") {
        this.tone(440, 880, 0.2, 0.055, "sine");
        this.tone(660, 990, 0.18, 0.035, "triangle", 0.07);
      } else {
        this.tone(660, 990, 0.13, 0.05, "sine");
        this.tone(990, 1320, 0.16, 0.035, "triangle", 0.08);
      }
    }
    nova() {
      this.whoosh(0.55, 3600, 180, 0.22, "bandpass", 1.0);
      this.tone(110, 36, 0.65, 0.16, "sawtooth");
      for (let i = 0; i < 4; i++) {
        this.tone(640 + i * 240, 1280 + i * 280, 0.18, 0.05, "triangle", i * 0.06);
      }
    }
    bossSpawn() {
      this.tone(82, 54, 0.95, 0.16, "sawtooth");
      this.tone(164, 110, 0.85, 0.08, "triangle", 0.05);
    }
    relic() {
      this.tone(523, 659, 0.2, 0.07, "triangle", 0);
      this.tone(659, 784, 0.24, 0.07, "triangle", 0.09);
      this.tone(784, 1046, 0.36, 0.08, "sine", 0.18);
    }
    gameOver() {
      this.whoosh(0.75, 620, 48, 0.16, "lowpass", 0.9);
      this.tone(220, 55, 0.8, 0.13, "sawtooth");
      this.tone(440, 110, 0.9, 0.065, "triangle", 0.06);
    }
    victory() {
      this.tone(392, 523, 0.28, 0.075, "triangle");
      this.tone(523, 659, 0.32, 0.08, "triangle", 0.18);
      this.tone(659, 1046, 0.48, 0.09, "sine", 0.4);
    }
  }

  // ==================== MAIN GAME CLASS ====================

  class BladeDashAstral {
    constructor() {
      this.sfx = new SoundFX();
      this.state = "title"; // title | playing | paused | levelcomplete | relic | gameover | victory
      this.menuPanel = null;
      this.menuReturnFocus = null;
      this.time = 0;
      this.lastTs = 0;
      this.runElapsedMs = 0;
      this.runSegmentStartedAt = null;
      this.zoneStartElapsedMs = 0;
      this.bossDefeatTimer = null;
      this.pendingBossCompletion = false;
      this.scale = 1;
      this.viewW = 1280;
      this.viewH = WORLD_H;

      this.hitstop = 0;
      this.shakeMag = 0;
      this.shakeX = 0;
      this.shakeY = 0;
      this.flashAlpha = 0;
      this.flashColor = "#22d3ee";

      // Persistent stats
      this.bestScore = parseInt(readStore(STORAGE_BEST, "0"), 10) || 0;
      this.bestZone = parseInt(readStore(STORAGE_ZONE, "1"), 10) || 1;

      // Input
      this.keys = new Set();
      this.touch = { left: false, right: false };
      this.jumpBuf = 0;
      this.slashBuf = 0;
      this.dashBuf = 0;
      this.prevJumpDown = false;

      // Camera & world
      this.camX = 0;
      this.camY = 0;
      this.genX = -400;
      this.zone = 1;
      this.zoneStartX = 0;
      this.bossArenaActive = false;
      this.bossLockMinX = 0;
      this.bossLockMaxX = 0;
      this.boss = null;
      this.bossHpTrail = 1;
      this.bossKilledCount = 0;

      // Progression & scores
      this.score = 0;
      this.souls = 0;
      this.kills = 0;
      this.deflects = 0;
      this.combo = 0;
      this.maxCombo = 0;
      this.comboTimer = 0;
      this.comboDur = 3.4;
      this.dashCombo = 0;
      this.dashComboTimer = 0;
      this.dashComboDur = 3.4;
      this.hpTrail = 1;
      this.relicChoices = [];

      // World arrays
      this.ground = [];
      this.platforms = [];
      this.props = [];
      this.crystals = [];
      this.hazards = [];
      this.enemies = [];
      this.projectiles = [];
      this.pickups = [];
      this.slashArcs = [];
      this.afterimages = [];
      this.dashTrails = [];
      this.particles = [];
      this.rings = [];
      this.pillars = [];
      this.novaLines = [];
      this.popups = [];
      this.embers = this.makeEmbers(46);
      this.stars = this.makeStars(80);
      this.rain = this.makeRain(85);
      this.traffic = this.makeTraffic(18);
      this.player = this.makePlayer();
      this.resetWorld(true);
      this.syncTitleMeta();
      this.bindEvents();
      this.resize();

      requestAnimationFrame((ts) => this.loop(ts));
    }

    makeStars(count) {
      return Array.from({ length: count }, () => ({
        x: Math.random() * 1800,
        y: Math.random() * 440,
        r: rand(0.6, 2.0),
        p: Math.random() * Math.PI * 2,
        sp: rand(1, 2.8),
        c: Math.random() > 0.4 ? "#dbeafe" : "#e9d5ff",
      }));
    }

    makeEmbers(count) {
      return Array.from({ length: count }, () => ({
        x: Math.random() * 1800,
        y: Math.random() * WORLD_H,
        vx: rand(-26, -8),
        vy: rand(-42, -14),
        s: rand(1.4, 3.2),
        a: rand(0.28, 0.78),
        c: Math.random() > 0.45 ? "#22d3ee" : "#c084fc",
      }));
    }

    makeRain(count) {
      return Array.from({ length: count }, () => ({
        x: Math.random() * 1800,
        y: Math.random() * WORLD_H,
        len: rand(14, 28),
        sp: rand(520, 760),
        a: rand(0.08, 0.24),
        c: Math.random() > 0.35 ? "#67e8f9" : "#d8b4fe",
      }));
    }

    makeTraffic(count) {
      return Array.from({ length: count }, () => {
        const dir = Math.random() > 0.4 ? 1 : -1;
        return {
          x: Math.random() * 2200,
          y: rand(195, 455),
          sp: rand(75, 210) * dir,
          len: rand(22, 54),
          h: rand(1.6, 2.8),
          c: dir > 0 ? "#22d3ee" : "#e879f9",
          a: rand(0.45, 0.9),
        };
      });
    }

    cityHash(n) {
      const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
      return x - Math.floor(x);
    }

    makePlayer() {
      const cape = Array.from({ length: 10 }, (_, i) => ({ x: 140 - i * 8, y: GROUND_Y - 40 }));
      const cape2 = Array.from({ length: 9 }, (_, i) => ({ x: 140 - i * 7, y: GROUND_Y - 38 }));
      return {
        x: 140,
        y: GROUND_Y - 52,
        w: 30,
        h: 52,
        vx: 0,
        vy: 0,
        facing: 1,
        onGround: true,
        wasOnGround: true,
        coyote: 0,
        jumpsLeft: 2,
        dropThroughTimer: 0,
        lastSafeX: 140,
        lastSafeY: GROUND_Y - 52,
        // Stats
        hp: 100,
        maxHp: 100,
        mana: 20,
        manaGain: 1,
        speed: 350,
        damage: 28,
        slashRange: 96,
        attackCdMult: 1,
        // Dash
        maxDashes: 2,
        maxDashEnergy: 2 * DASH_ENERGY_PER_DASH,
        dashEnergy: 2 * DASH_ENERGY_PER_DASH,
        dashCost: DASH_ENERGY_PER_DASH,
        dashCooldown: 1.05,
        dashSpeed: 980,
        dashTime: 0,
        dashDir: 1,
        dashHits: new Set(),
        dashResetDone: false,
        // Combat timers
        slashStep: 0,
        slashTimer: 0,
        slashResetTimer: 0,
        invuln: 0,
        hitFlash: 0,
        // Animation state
        anim: 0,
        idleTime: 0,
        stepSign: 1,
        squashX: 1,
        squashY: 1,
        flipTimer: 0,
        flipDuration: 0.34,
        animState: "idle",
        lastSlashStep: 0,
        pose: {
          hipY: 0,
          torsoLean: 0.08,
          headTilt: -0.04,
          lThigh: -0.26,
          lKnee: 0.42,
          rThigh: 0.24,
          rKnee: 0.36,
          lShoulder: 0.35,
          lElbow: -0.65,
          rShoulder: -0.2,
          rElbow: -0.5,
          swordAngle: 0.35,
          flipAngle: 0,
          dashFlare: 0,
        },
        cape,
        cape2,
      };
    }

    resetWorld(isTitle = false) {
      this.ground = [];
      this.platforms = [];
      this.props = [];
      this.crystals = [];
      this.hazards = [];
      this.enemies = [];
      this.projectiles = [];
      this.pickups = [];
      this.slashArcs = [];
      this.afterimages = [];
      this.dashTrails = [];
      this.particles = [];
      this.rings = [];
      this.pillars = [];
      this.novaLines = [];
      this.popups = [];

      this.zone = 1;
      this.zoneStartX = 0;
      this.genX = -400;
      this.bossArenaActive = false;
      this.boss = null;
      this.bossHpTrail = 1;
      this.bossKilledCount = 0;

      this.score = 0;
      this.souls = 0;
      this.kills = 0;
      this.deflects = 0;
      this.combo = 0;
      this.maxCombo = 0;
      this.comboTimer = 0;
      this.dashCombo = 0;
      this.dashComboTimer = 0;
      this.hpTrail = 1;

      this.player = this.makePlayer();
      this.camX = 0;
      this.camY = 0;

      // Safe starting viaduct deck
      this.ground.push({ x: -420, y: GROUND_Y, w: 1220, h: 220 });
      this.props.push(
        { type: "brazier", x: 70, y: GROUND_Y },
        { type: "arch", x: 260, y: GROUND_Y },
        { type: "banner", x: 460, y: GROUND_Y, hue: "cyan" },
        { type: "brazier", x: 640, y: GROUND_Y }
      );
      this.genX = 800;
      this.generateAhead(isTitle ? 2400 : 1800);
    }

    // ==================== PROCEDURAL WORLD GEN ====================

    generateAhead(targetX) {
      while (this.genX < targetX) {
        const distInZone = this.genX - this.zoneStartX;
        const zoneDef = ZONES[(this.zone - 1) % ZONES.length];

        // Build Boss Sanctum arena deck at end of zone
        if (distInZone >= ZONE_LENGTH && !this.bossArenaActive) {
          const sanctumW = 1480;
          this.ground.push({ x: this.genX, y: GROUND_Y, w: sanctumW, h: 240, sanctum: true });
          // Two floating side ledges for vertical boss dodging
          this.platforms.push(
            { x: this.genX + 260, y: GROUND_Y - 145, w: 190, h: 18, level: this.zone },
            { x: this.genX + sanctumW - 450, y: GROUND_Y - 145, w: 190, h: 18, level: this.zone }
          );
          this.props.push(
            { type: "arch", x: this.genX + 180, y: GROUND_Y },
            { type: "brazier", x: this.genX + 120, y: GROUND_Y },
            { type: "banner", x: this.genX + sanctumW / 2 - 220, y: GROUND_Y, hue: "purple" },
            { type: "banner", x: this.genX + sanctumW / 2 + 220, y: GROUND_Y, hue: "cyan" },
            { type: "brazier", x: this.genX + sanctumW - 120, y: GROUND_Y },
            { type: "arch", x: this.genX + sanctumW - 180, y: GROUND_Y }
          );
          this.bossLockMinX = this.genX + 30;
          this.bossLockMaxX = this.genX + sanctumW - 30;
          this.bossTriggerX = this.genX + 290;
          this.genX += sanctumW;
          break;
        }

        // Standard viaduct segment + optional astral chasm gap
        const gap = Math.random() < zoneDef.gapChance
          ? randInt(zoneDef.gapMin, zoneDef.gapMax)
          : 0;
        const startX = this.genX + gap;
        const segW = randInt(zoneDef.segmentMin, zoneDef.segmentMax);
        this.ground.push({ x: startX, y: GROUND_Y, w: segW, h: 220 });

        // Props along bridge
        this.props.push({ type: "brazier", x: startX + 70, y: GROUND_Y });
        if (Math.random() < 0.65) {
          this.props.push({ type: "arch", x: startX + segW * 0.48, y: GROUND_Y });
        }
        this.props.push({
          type: "banner",
          x: startX + segW - 95,
          y: GROUND_Y,
          hue: Math.random() > 0.5 ? "cyan" : "purple",
        });

        // Floating platform layouts become narrower and more vertical each level.
        if (Math.random() < zoneDef.platformChance) {
          const platformCount = Math.min(
            zoneDef.platformCount,
            Math.max(1, Math.floor((segW - 100) / 150))
          );
          const margin = 50;
          const gapBetween = 14;
          const usableWidth = segW - margin * 2 - gapBetween * (platformCount - 1);
          const slotWidth = usableWidth / platformCount;
          for (let i = 0; i < platformCount; i++) {
            const maxWidth = Math.min(zoneDef.platformWidth[1], slotWidth);
            const minWidth = Math.min(zoneDef.platformWidth[0], maxWidth);
            const pw = randInt(minWidth, maxWidth);
            const px = startX + margin + i * (slotWidth + gapBetween) + rand(0, slotWidth - pw);
            const py = GROUND_Y - randInt(zoneDef.platformHeight[0], zoneDef.platformHeight[1]);
            this.platforms.push({ x: px, y: py, w: pw, h: 18, level: this.zone });
            if (Math.random() < 0.48) {
              this.crystals.push({
                x: px + pw * 0.5,
                y: py - 24,
                hp: 1,
                color: zoneDef.palette.windowA,
              });
            }
          }
        }

        // Destructible crystal cluster on ground
        if (Math.random() < 0.58) {
          this.crystals.push({
            x: startX + rand(110, segW - 110),
            y: GROUND_Y - 26,
            hp: 1,
            color: Math.random() > 0.4 ? "#a855f7" : "#22d3ee",
          });
        }

        if (Math.random() < zoneDef.hazardChance) {
          const w = randInt(42, 72);
          this.hazards.push({
            x: startX + rand(100, segW - w - 80),
            y: GROUND_Y - 22,
            w,
            h: 22,
            triggered: false,
          });
        }

        // Spawn enemy squad on this segment (skip during title demo)
        if (this.state === "playing") {
          const count = randInt(zoneDef.enemyMin, zoneDef.enemyMax);
          for (let i = 0; i < count; i++) {
            const ex = startX + 90 + ((i + 0.5) / count) * (segW - 180) + rand(-24, 24);
            const type = zoneDef.enemies[randInt(0, zoneDef.enemies.length - 1)];
            this.spawnEnemy(type, ex, type === "acolyte" ? GROUND_Y - rand(130, 200) : GROUND_Y - 56);
          }
        }

        this.genX = startX + segW;
      }
    }

    spawnEnemy(type, x, y) {
      const zScale = 1 + (this.zone - 1) * 0.24;
      const e = {
        id: Math.random().toString(36).slice(2),
        type,
        x,
        y,
        w: 32,
        h: 52,
        vx: 0,
        vy: 0,
        facing: -1,
        onGround: false,
        hp: 45 * zScale,
        maxHp: 45 * zScale,
        hitFlash: 0,
        state: "idle", // idle | telegraph | attack | recover
        timer: rand(0.4, 1.2),
        aimDir: -1,
        bob: Math.random() * Math.PI * 2,
        armor: false,
        dead: false,
      };
      if (type === "stalker") {
        e.hp = e.maxHp = 40 * zScale;
        e.speed = 175;
        e.score = 120;
        e.mana = 12;
      } else if (type === "acolyte") {
        e.w = 30;
        e.h = 54;
        e.hp = e.maxHp = 55 * zScale;
        e.speed = 95;
        e.score = 160;
        e.mana = 14;
      } else if (type === "sentinel") {
        e.w = 42;
        e.h = 68;
        e.y = GROUND_Y - 68;
        e.hp = e.maxHp = 120 * zScale;
        e.speed = 68;
        e.armor = true;
        e.score = 260;
        e.mana = 20;
      }
      this.enemies.push(e);
    }

    spawnBoss() {
      const zDef = ZONES[(this.zone - 1) % ZONES.length];
      const maxHp = 460 + (this.zone - 1) * 190;
      const cx = (this.bossLockMinX + this.bossLockMaxX) * 0.5 + 180;
      this.boss = {
        x: cx,
        y: GROUND_Y - 190,
        w: 68,
        h: 92,
        vx: 0,
        vy: 0,
        facing: -1,
        hp: maxHp,
        maxHp,
        name: zDef.boss,
        sub: zDef.sub,
        hitFlash: 0,
        state: "float", // float | volley_tel | charge_tel | charge | pillar_tel | recover
        timer: 1.5,
        patternIdx: 0,
        chargeY: GROUND_Y - 96,
        chargeDir: -1,
        bob: 0,
        dead: false,
      };
      this.bossArenaActive = true;
      this.bossHpTrail = 1;
      ui.bossTitle.textContent = zDef.boss;
      ui.bossSub.textContent = zDef.sub;
      ui.bossHud.classList.remove("hidden");
      ui.zoneBossPin.classList.add("active");
      this.showBanner(`ZONE ${toRoman(this.zone)}`, zDef.boss, zDef.sub);
      this.sfx.bossSpawn();
      this.shake(12);
      this.spawnRing(cx, GROUND_Y - 150, 20, 190, "#e879f9", 0.65, 5);
    }

    // ==================== INPUT & FLOW ====================

    bindEvents() {
      window.addEventListener("resize", () => this.resize());
      if (window.visualViewport) window.visualViewport.addEventListener("resize", () => this.resize());

      window.addEventListener("keydown", (e) => {
        const k = e.key.toLowerCase();
        const code = e.code;
        const focusedControl = e.target instanceof HTMLElement && e.target.matches("button, input");
        const allowControlKeys = focusedControl && (
          this.state === "title" || this.state === "paused" || this.state === "levelcomplete" ||
          this.state === "gameover" || this.state === "victory" || this.menuPanel
        );
        if ([" ", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k) && !allowControlKeys) {
          e.preventDefault();
        }
        this.sfx.unlock();

        if (k === "m" && !e.repeat) {
          this.sfx.toggle();
          return;
        }
        if (this.menuPanel) {
          if (k === "escape" && !e.repeat) {
            e.preventDefault();
            this.closeMenuPanel();
          }
          if (k === "tab") {
            const activePanel = {
              instructions: ui.instructionsScreen,
              settings: ui.settingsScreen,
              exit: ui.exitScreen,
            }[this.menuPanel];
            const focusable = Array.from(activePanel.querySelectorAll("button:not(:disabled), input:not(:disabled)"));
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (e.shiftKey && document.activeElement === first) {
              e.preventDefault();
              last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
              e.preventDefault();
              first.focus();
            }
          }
          return;
        }
        if (this.state === "paused" && k === "tab") {
          const focusable = Array.from(ui.pauseScreen.querySelectorAll("button:not(:disabled), input:not(:disabled)"));
          const first = focusable[0];
          const last = focusable[focusable.length - 1];
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
        if (this.state === "levelcomplete" && k === "tab") {
          e.preventDefault();
          $("levelCompleteContinueBtn").focus();
        }
        if (this.state === "victory" && k === "tab") {
          e.preventDefault();
          $("victoryRetryBtn").focus();
        }
        if (this.state === "title" && (k === "enter" || k === " ") && !e.repeat && !focusedControl) {
          this.startGame();
          return;
        }
        if (this.state === "levelcomplete" && (k === "enter" || k === " ") && !e.repeat && !focusedControl) {
          this.openRelics();
          return;
        }
        if (this.state === "gameover" && (k === "enter" || k === " ") && !e.repeat && !focusedControl) {
          this.startGame();
          return;
        }
        if (this.state === "victory" && (k === "enter" || k === " ") && !e.repeat && !focusedControl) {
          this.startGame();
          return;
        }
        if (this.state === "relic" && !e.repeat && ["1", "2", "3"].includes(k)) {
          this.pickRelic(parseInt(k, 10) - 1);
          return;
        }
        if ((k === "p" || k === "escape") && !e.repeat) {
          if (this.state === "playing") this.setPaused(true);
          else if (this.state === "paused") this.setPaused(false);
          return;
        }

        this.keys.add(k);
        this.keys.add(code);

        if (this.state === "playing" && !e.repeat) {
          if (code === "KeyW" || code === "ArrowUp") this.jumpBuf = 0.13;
          else if (code === "KeyS" || code === "ArrowDown") this.player.dropThroughTimer = 0.24;
          else if (k === " " || code === "KeyJ" || code === "KeyZ") this.slashBuf = 0.14;
          else if (k === "shift" || code === "KeyK" || code === "KeyX") this.dashBuf = 0.14;
          else if (code === "KeyQ" || code === "KeyE" || code === "KeyC") this.tryRiftNova();
        }
      });

      window.addEventListener("keyup", (e) => {
        this.keys.delete(e.key.toLowerCase());
        this.keys.delete(e.code);
      });
      window.addEventListener("blur", () => {
        this.keys.clear();
        this.touch.left = false;
        this.touch.right = false;
        if (this.state === "playing") this.setPaused(true);
      });

      canvas.addEventListener("mousedown", (e) => {
        this.sfx.unlock();
        if (this.state !== "playing") return;
        if (e.button === 0) this.slashBuf = 0.14;
        else if (e.button === 2) this.dashBuf = 0.14;
      });
      canvas.addEventListener("contextmenu", (e) => e.preventDefault());

      // On-screen controls
      const bindHold = (id, key) => {
        const el = $(id);
        if (!el) return;
        el.addEventListener("pointerdown", (e) => {
          if (e.button !== 0) return;
          e.preventDefault();
          if (this.state !== "playing") return;
          this.sfx.unlock();
          this.touch[key] = true;
          el.setPointerCapture(e.pointerId);
        });
        const release = (e) => {
          if (e.cancelable) e.preventDefault();
          this.touch[key] = false;
          if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
        };
        el.addEventListener("pointerup", release);
        el.addEventListener("pointercancel", release);
        el.addEventListener("lostpointercapture", () => { this.touch[key] = false; });
      };
      bindHold("touchLeft", "left");
      bindHold("touchRight", "right");
      const bindTap = (id, fn) => {
        const el = $(id);
        if (!el) return;
        el.addEventListener("pointerdown", (e) => {
          if (e.button !== 0) return;
          e.preventDefault();
          if (this.state !== "playing") return;
          this.sfx.unlock();
          fn();
        });
        el.addEventListener("click", (e) => {
          if (e.detail !== 0 || this.state !== "playing") return;
          this.sfx.unlock();
          fn();
        });
      };
      bindTap("touchJump", () => { this.jumpBuf = 0.14; });
      bindTap("touchSlash", () => { this.slashBuf = 0.14; });
      bindTap("touchDash", () => { this.dashBuf = 0.14; });
      bindTap("touchNova", () => { this.tryRiftNova(); });

      // Buttons
      $("playBtn").addEventListener("click", () => { this.sfx.unlock(); this.startGame(); });
      $("instructionsBtn").addEventListener("click", () => this.openMenuPanel("instructions"));
      $("settingsBtn").addEventListener("click", () => this.openMenuPanel("settings"));
      $("exitBtn").addEventListener("click", () => this.openMenuPanel("exit"));
      $("closeInstructionsBtn").addEventListener("click", () => this.closeMenuPanel());
      $("closeInstructionsFooterBtn").addEventListener("click", () => this.closeMenuPanel());
      $("closeSettingsBtn").addEventListener("click", () => this.closeMenuPanel());
      $("closeSettingsFooterBtn").addEventListener("click", () => this.closeMenuPanel());
      $("closeExitBtn").addEventListener("click", () => this.closeMenuPanel());
      $("cancelExitBtn").addEventListener("click", () => this.closeMenuPanel());
      $("confirmExitBtn").addEventListener("click", () => this.exitGame());
      $("masterVolume").addEventListener("input", (e) => this.sfx.setVolume(e.currentTarget.value));
      $("settingsMuteBtn").addEventListener("click", () => { this.sfx.unlock(); this.sfx.toggle(); });
      $("resumeBtn").addEventListener("click", () => this.setPaused(false));
      $("restartBtn").addEventListener("click", () => this.startGame());
      $("pauseSettingsBtn").addEventListener("click", () => this.openMenuPanel("settings", $("pauseSettingsBtn")));
      $("mainMenuBtn").addEventListener("click", () => this.returnToTitle());
      $("retryBtn").addEventListener("click", () => { this.sfx.unlock(); this.startGame(); });
      $("levelCompleteContinueBtn").addEventListener("click", () => this.openRelics());
      $("victoryRetryBtn").addEventListener("click", () => { this.sfx.unlock(); this.startGame(); });
      $("pauseBtn").addEventListener("click", () => {
        if (this.state === "playing") this.setPaused(true);
        else if (this.state === "paused") this.setPaused(false);
      });
      $("muteBtn").addEventListener("click", () => { this.sfx.unlock(); this.sfx.toggle(); });
      $("titleMuteBtn").addEventListener("click", () => { this.sfx.unlock(); this.sfx.toggle(); });
    }

    openMenuPanel(panel, returnFocus = null) {
      this.closeMenuPanel(false);
      const screens = {
        instructions: ui.instructionsScreen,
        settings: ui.settingsScreen,
        exit: ui.exitScreen,
      };
      const screen = screens[panel];
      if (!screen) return;
      this.menuPanel = panel;
      this.menuReturnFocus = returnFocus;
      if (returnFocus) ui.pauseScreen.setAttribute("aria-hidden", "true");
      screen.classList.remove("hidden");
      const firstButton = screen.querySelector("button");
      if (firstButton) firstButton.focus();
    }

    closeMenuPanel(restoreFocus = true) {
      ui.instructionsScreen.classList.add("hidden");
      ui.settingsScreen.classList.add("hidden");
      ui.exitScreen.classList.add("hidden");
      const previousPanel = this.menuPanel;
      const returnFocus = this.menuReturnFocus;
      this.menuPanel = null;
      this.menuReturnFocus = null;
      if (returnFocus) ui.pauseScreen.removeAttribute("aria-hidden");
      if (!restoreFocus || !previousPanel) return;
      const trigger = returnFocus || {
        instructions: $("instructionsBtn"),
        settings: $("settingsBtn"),
        exit: $("exitBtn"),
      }[previousPanel];
      if (trigger) trigger.focus();
    }

    returnToTitle() {
      this.closeMenuPanel(false);
      clearTimeout(this.bossDefeatTimer);
      this.bossDefeatTimer = null;
      this.pendingBossCompletion = false;
      this.freezeRunClock();
      this.state = "title";
      this.keys.clear();
      this.sfx.stopMusic();
      ui.pauseScreen.classList.add("hidden");
      ui.levelCompleteScreen.classList.add("hidden");
      ui.relicScreen.classList.add("hidden");
      ui.gameOverScreen.classList.add("hidden");
      ui.victoryScreen.classList.add("hidden");
      ui.bossHud.classList.add("hidden");
      this.setTouchControlsVisible(false);
      ui.hud.classList.add("hidden");
      ui.banner.classList.add("hidden");
      ui.zoneBossPin.classList.remove("active");
      ui.titleScreen.classList.remove("hidden");
      this.syncTitleMeta();
      $("playBtn").focus();
    }

    exitGame() {
      if (window.opener) {
        this.sfx.stopMusic();
        window.close();
        if (!window.closed) {
          ui.exitStatus.textContent = "Your browser blocked the close request. Close this tab or window to exit.";
        }
        return;
      }
      ui.exitStatus.textContent = "This browser does not allow the game to close its own tab. Close this tab or window to exit.";
    }

    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const viewport = window.visualViewport;
      const useVisualViewport = viewport && Math.abs(viewport.scale - 1) < 0.01;
      const cw = useVisualViewport ? viewport.width : window.innerWidth;
      const ch = useVisualViewport ? viewport.height : window.innerHeight;
      canvas.width = Math.floor(cw * dpr);
      canvas.height = Math.floor(ch * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      this.scale = ch / WORLD_H;
      this.viewW = cw / this.scale;
      this.viewH = WORLD_H;
    }

    startGame() {
      this.closeMenuPanel(false);
      clearTimeout(this.bossDefeatTimer);
      this.bossDefeatTimer = null;
      this.pendingBossCompletion = false;
      this.runElapsedMs = 0;
      this.runSegmentStartedAt = performance.now();
      this.zoneStartElapsedMs = 0;
      this.state = "playing";
      this.resetWorld(false);
      this.sfx.startMusic();
      ui.titleScreen.classList.add("hidden");
      ui.pauseScreen.classList.add("hidden");
      ui.levelCompleteScreen.classList.add("hidden");
      ui.relicScreen.classList.add("hidden");
      ui.gameOverScreen.classList.add("hidden");
      ui.victoryScreen.classList.add("hidden");
      ui.bossHud.classList.add("hidden");
      ui.hud.classList.remove("hidden");
      this.setTouchControlsVisible(true);
      ui.zoneBossPin.classList.remove("active");
      this.showBanner("ZONE I", ZONES[0].name, "SLASH · DASH TO RESET · Q FOR NOVA");
      this.updateHUD();
    }

    setPaused(paused) {
      this.state = paused ? "paused" : "playing";
      ui.pauseScreen.classList.toggle("hidden", !paused);
      this.setTouchControlsVisible(!paused);
      if (paused) this.freezeRunClock();
      this.keys.clear();
      if (!paused && this.pendingBossCompletion) {
        this.pendingBossCompletion = false;
        this.finishBossDefeat();
        return;
      }
      if (!paused) this.resumeRunClock();
      $(paused ? "resumeBtn" : "pauseBtn").focus();
    }

    setTouchControlsVisible(visible) {
      ui.touchControls.classList.toggle("hidden", !visible);
      ui.touchControls.setAttribute("aria-hidden", String(!visible));
      if (!visible) {
        this.touch.left = false;
        this.touch.right = false;
      }
    }

    getRunElapsedMs() {
      return this.runElapsedMs + (
        this.runSegmentStartedAt === null ? 0 : performance.now() - this.runSegmentStartedAt
      );
    }

    freezeRunClock() {
      if (this.runSegmentStartedAt === null) return;
      this.runElapsedMs += performance.now() - this.runSegmentStartedAt;
      this.runSegmentStartedAt = null;
    }

    resumeRunClock() {
      if (this.runSegmentStartedAt === null) this.runSegmentStartedAt = performance.now();
    }

    formatDuration(milliseconds) {
      const totalSeconds = Math.floor(milliseconds / 1000);
      const hours = Math.floor(totalSeconds / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;
      const twoDigits = (value) => String(value).padStart(2, "0");
      return hours > 0
        ? `${hours}:${twoDigits(minutes)}:${twoDigits(seconds)}`
        : `${twoDigits(minutes)}:${twoDigits(seconds)}`;
    }

    gameOver() {
      this.freezeRunClock();
      this.state = "gameover";
      this.sfx.stopMusic();
      this.sfx.gameOver();
      const isNew = this.score > this.bestScore;
      if (isNew) {
        this.bestScore = this.score;
        writeStore(STORAGE_BEST, this.bestScore);
      }
      if (this.zone > this.bestZone) {
        this.bestZone = this.zone;
        writeStore(STORAGE_ZONE, this.bestZone);
      }
      this.syncTitleMeta();
      ui.bossHud.classList.add("hidden");
      this.setTouchControlsVisible(false);
      ui.levelCompleteScreen.classList.add("hidden");
      ui.newBestTag.classList.toggle("hidden", !isNew);
      ui.finalScore.textContent = this.score.toLocaleString();
      ui.finalBest.textContent = this.bestScore.toLocaleString();
      ui.finalZone.textContent = toRoman(this.zone);
      ui.finalRank.textContent = getRank(this.maxCombo);
      ui.finalKills.textContent = String(this.kills);
      ui.finalBosses.textContent = String(this.bossKilledCount);
      ui.gameOverScreen.classList.remove("hidden");
    }

    gameComplete() {
      this.freezeRunClock();
      this.state = "victory";
      this.sfx.stopMusic();
      this.sfx.victory();
      if (this.score > this.bestScore) {
        this.bestScore = this.score;
        writeStore(STORAGE_BEST, this.bestScore);
      }
      if (this.zone > this.bestZone) {
        this.bestZone = this.zone;
        writeStore(STORAGE_ZONE, this.bestZone);
      }
      this.syncTitleMeta();
      ui.victoryScore.textContent = this.score.toLocaleString();
      ui.victoryKills.textContent = String(this.kills);
      ui.victoryCombo.textContent = String(this.maxCombo);
      ui.victoryTime.textContent = this.formatDuration(this.getRunElapsedMs());
      ui.bossHud.classList.add("hidden");
      ui.hud.classList.add("hidden");
      this.setTouchControlsVisible(false);
      ui.levelCompleteScreen.classList.add("hidden");
      ui.victoryScreen.classList.remove("hidden");
      $("victoryRetryBtn").focus();
    }

    showLevelComplete() {
      this.freezeRunClock();
      this.state = "levelcomplete";
      this.setTouchControlsVisible(false);
      ui.levelCompleteTitle.textContent = `LEVEL ${toRoman(this.zone)} COMPLETE`;
      ui.levelCompleteScore.textContent = this.score.toLocaleString();
      ui.levelCompleteKills.textContent = String(this.kills);
      ui.levelCompleteCombo.textContent = String(this.maxCombo);
      ui.levelCompleteTime.textContent = this.formatDuration(
        this.getRunElapsedMs() - this.zoneStartElapsedMs
      );
      ui.levelCompleteScreen.classList.remove("hidden");
      $("levelCompleteContinueBtn").focus();
    }

    finishBossDefeat() {
      if (this.zone >= ZONES.length) this.gameComplete();
      else this.showLevelComplete();
    }

    syncTitleMeta() {
      ui.titleBestValue.textContent = this.bestScore.toLocaleString();
      ui.titleBestZone.textContent = toRoman(this.bestZone);
      ui.bestValue.textContent = this.bestScore.toLocaleString();
    }

    showBanner(eyebrow, title, sub) {
      ui.bannerEyebrow.textContent = eyebrow;
      ui.bannerTitle.textContent = title;
      ui.bannerSub.textContent = sub;
      ui.banner.classList.remove("hidden");
      ui.banner.style.animation = "none";
      void ui.banner.offsetWidth;
      ui.banner.style.animation = "";
      clearTimeout(this.bannerTimer);
      this.bannerTimer = setTimeout(() => ui.banner.classList.add("hidden"), 2450);
    }

    openRelics() {
      this.freezeRunClock();
      this.state = "relic";
      this.setTouchControlsVisible(false);
      ui.levelCompleteScreen.classList.add("hidden");
      const pool = [...RELICS];
      this.relicChoices = [];
      while (this.relicChoices.length < 3 && pool.length) {
        this.relicChoices.push(pool.splice(randInt(0, pool.length - 1), 1)[0]);
      }
      ui.relicChoices.innerHTML = "";
      this.relicChoices.forEach((r, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "relic-item";
        b.innerHTML = `
          <span class="relic-key"><kbd>${i + 1}</kbd></span>
          <div class="relic-icon">${r.icon}</div>
          <div class="relic-name">${r.name}</div>
          <div class="relic-desc">${r.desc}</div>
        `;
        b.addEventListener("click", () => this.pickRelic(i));
        ui.relicChoices.appendChild(b);
      });
      ui.relicScreen.classList.remove("hidden");
      const firstChoice = ui.relicChoices.querySelector("button");
      if (firstChoice) firstChoice.focus();
    }

    pickRelic(idx) {
      const r = this.relicChoices[idx];
      if (!r) return;
      r.apply(this.player);
      this.sfx.relic();
      ui.relicScreen.classList.add("hidden");
      ui.zoneBossPin.classList.remove("active");

      // Advance to next Zone
      this.zone += 1;
      if (this.zone > this.bestZone) {
        this.bestZone = this.zone;
        writeStore(STORAGE_ZONE, this.bestZone);
      }
      this.zoneStartX = this.player.x;
      this.bossArenaActive = false;
      this.bossTriggerX = null;
      this.state = "playing";
      this.zoneStartElapsedMs = this.getRunElapsedMs();
      this.resumeRunClock();
      this.setTouchControlsVisible(true);
      const zDef = ZONES[(this.zone - 1) % ZONES.length];
      this.generateAhead(this.player.x + 2000);
      this.showBanner(`ZONE ${toRoman(this.zone)}`, zDef.name, `RELIC CLAIMED: ${r.name.toUpperCase()}`);
      this.spawnRing(this.player.x + 15, this.player.y + 26, 14, 120, "#22d3ee", 0.5, 4);
      this.updateHUD();
    }

    // ==================== COMBAT ====================

    trySlash() {
      const p = this.player;
      if (p.slashTimer > 0 || p.dashTime > 0) return;

      const step = p.slashStep;
      const isFinisher = step === 2;
      p.lastSlashStep = step;
      p.slashStep = (step + 1) % 3;
      p.slashTimer = (isFinisher ? 0.3 : 0.19) * p.attackCdMult;
      p.slashResetTimer = 0.65;

      // Slight forward lunge & air stall for crisp game feel
      p.vx += p.facing * (isFinisher ? 220 : 110);
      if (!p.onGround) p.vy = Math.min(p.vy, 65);

      const cx = p.x + p.w * 0.5 + p.facing * (p.slashRange * 0.56);
      const cy = p.y + p.h * 0.45;
      const hitBox = {
        x: p.facing > 0 ? p.x + 4 : p.x + p.w - p.slashRange - 8,
        y: p.y - 26,
        w: p.slashRange + 14,
        h: p.h + 44,
      };

      this.slashArcs.push({
        x: p.x + p.w * 0.5 + p.facing * 12,
        y: p.y + p.h * 0.48,
        facing: p.facing,
        step,
        radius: p.slashRange * (isFinisher ? 1.15 : 0.96),
        life: isFinisher ? 0.24 : 0.18,
        maxLife: isFinisher ? 0.24 : 0.18,
      });

      this.sfx.slash(step);
      this.shake(isFinisher ? 5.5 : 2.6);
      this.burst(cx, cy, isFinisher ? 7 : 4, isFinisher ? "#e879f9" : "#22d3ee", 150, 0.2, 2.2);

      // Deflect enemy projectiles
      for (const proj of this.projectiles) {
        if (proj.deflected) continue;
        if (Math.hypot(proj.x - cx, proj.y - cy) <= p.slashRange * 0.85) {
          this.deflectOrb(proj);
        }
      }

      // Break spectral crystals
      for (let i = this.crystals.length - 1; i >= 0; i--) {
        const cr = this.crystals[i];
        if (Math.hypot(cr.x - cx, cr.y - cy) <= p.slashRange * 0.78) {
          this.shatterCrystal(i);
        }
      }

      // Damage enemies
      const dmg = p.damage * (isFinisher ? 1.55 : 1);
      for (const e of this.enemies) {
        if (!e.dead && rectsOverlap(hitBox, e)) {
          this.damageEnemy(e, dmg, p.facing, isFinisher);
        }
      }

      // Damage Boss
      if (this.boss && !this.boss.dead && rectsOverlap(hitBox, this.boss)) {
        this.damageBoss(dmg, p.facing);
      }
    }

    tryDash() {
      const p = this.player;
      if (p.dashEnergy < p.dashCost || p.dashTime > 0) return;

      p.dashEnergy -= p.dashCost;
      p.dashTime = 0.17;
      p.dashDir = p.facing;
      p.dashHits.clear();
      p.dashResetDone = false;
      p.dashAttackWindow = p.slashTimer > 0 || p.slashResetTimer > 0;
      p.invuln = Math.max(p.invuln, 0.25);
      p.vy = 0;
      p.vx = p.dashDir * p.dashSpeed;

      this.sfx.dash();
      this.shake(5);
      this.burst(p.x + p.w * 0.5, p.y + p.h * 0.5, 10, "#22d3ee", 200, 0.3, 3.2);
    }

    grantDashReset() {
      const p = this.player;
      if (p.dashResetDone) return;
      p.dashResetDone = true;
      p.dashEnergy = Math.min(p.maxDashEnergy, p.dashEnergy + DASH_ENERGY_PER_DASH);
      ui.chainHint.classList.remove("hidden");
      clearTimeout(this.chainTimer);
      this.chainTimer = setTimeout(() => ui.chainHint.classList.add("hidden"), 550);
      this.spawnRing(p.x + p.w * 0.5, p.y + p.h * 0.5, 10, 56, "#67f3ff", 0.28, 2.5);
    }

    triggerPhantomStrike(x, y, bonusPts) {
      this.score += bonusPts;
      this.bumpCombo();
      this.hitstop = Math.max(this.hitstop, 0.055);
      this.flashAlpha = Math.max(this.flashAlpha, 0.22);
      this.flashColor = "#e879f9";
      this.shake(9);
      this.sfx.deflect();

      // Dual crisscrossing neon slash arcs
      this.slashArcs.push(
        { x, y, facing: 1, step: 2, radius: 68, life: 0.26, maxLife: 0.26 },
        { x, y, facing: -1, step: 0, radius: 68, life: 0.26, maxLife: 0.26 }
      );
      this.spawnRing(x, y, 10, 96, "#e879f9", 0.34, 3.5);
      this.burst(x, y, 18, "#67f3ff", 280, 0.4, 3.6);
      this.addPopup(x, y - 34, `PHANTOM STRIKE +${bonusPts}`, "#e879f9", 16);
    }

    tryRiftNova() {
      const p = this.player;
      if (p.mana < 100 || this.state !== "playing") return;

      p.mana = 0;
      p.invuln = Math.max(p.invuln, 0.9);
      p.dashEnergy = p.maxDashEnergy;
      this.hitstop = 0.085;
      this.flashAlpha = 0.55;
      this.flashColor = "#d8b4fe";
      this.shake(16);
      this.sfx.nova();

      const cx = p.x + p.w * 0.5;
      const cy = p.y + p.h * 0.5;
      this.spawnRing(cx, cy, 24, 520, "#22d3ee", 0.55, 6);
      this.spawnRing(cx, cy, 12, 420, "#e879f9", 0.48, 4);
      this.addPopup(cx, cy - 52, "RIFT NOVA", "#67f3ff", 24);

      this.novaLines = Array.from({ length: 10 }, () => {
        const a = rand(0, Math.PI * 2);
        const rx = cx + rand(-340, 340);
        const ry = cy + rand(-180, 180);
        return {
          x1: rx - Math.cos(a) * 320,
          y1: ry - Math.sin(a) * 320,
          x2: rx + Math.cos(a) * 320,
          y2: ry + Math.sin(a) * 320,
          life: 0.45,
          maxLife: 0.45,
          c: Math.random() > 0.5 ? "#67f3ff" : "#e879f9",
        };
      });

      // Clear enemy orbs
      for (const proj of this.projectiles) {
        if (!proj.deflected) this.burst(proj.x, proj.y, 7, "#e879f9", 180, 0.35, 3);
      }
      this.projectiles = this.projectiles.filter((proj) => proj.deflected);

      // Blast visible enemies & boss
      for (const e of this.enemies) {
        if (!e.dead && Math.abs(e.x - cx) < 650) {
          this.damageEnemy(e, p.damage * 4.2, Math.sign(e.x - cx) || 1, true);
        }
      }
      if (this.boss && !this.boss.dead && Math.abs(this.boss.x - cx) < 760) {
        this.damageBoss(p.damage * 4.0, Math.sign(this.boss.x - cx) || 1);
      }
    }

    deflectOrb(proj) {
      proj.deflected = true;
      proj.life = 2.4;
      proj.speed = 760;
      this.deflects += 1;
      this.bumpCombo();

      // Home gently toward boss or nearest enemy
      let tx = proj.x + this.player.facing * 500;
      let ty = proj.y;
      if (this.boss && !this.boss.dead) {
        tx = this.boss.x + this.boss.w * 0.5;
        ty = this.boss.y + this.boss.h * 0.45;
      } else {
        let best = Infinity;
        for (const e of this.enemies) {
          if (e.dead) continue;
          const d = Math.hypot(e.x - proj.x, e.y - proj.y);
          if (d < best && d < 620) {
            best = d;
            tx = e.x + e.w * 0.5;
            ty = e.y + e.h * 0.5;
          }
        }
      }
      const a = Math.atan2(ty - proj.y, tx - proj.x);
      proj.vx = Math.cos(a) * proj.speed;
      proj.vy = Math.sin(a) * proj.speed;

      this.player.mana = Math.min(100, this.player.mana + 15 * this.player.manaGain);
      this.score += 120;
      this.hitstop = Math.max(this.hitstop, 0.045);
      this.shake(7);
      this.sfx.deflect();
      this.spawnRing(proj.x, proj.y, 8, 56, "#67f3ff", 0.3, 3);
      this.burst(proj.x, proj.y, 12, "#67f3ff", 240, 0.35, 3);
      this.addPopup(proj.x, proj.y - 24, "DEFLECT!", "#67f3ff", 16);
    }

    shatterCrystal(i) {
      const cr = this.crystals[i];
      this.crystals.splice(i, 1);
      this.sfx.hit(false);
      this.burst(cr.x, cr.y, 14, cr.color, 210, 0.4, 3.5);
      const count = randInt(2, 3);
      for (let k = 0; k < count; k++) {
        this.pickups.push({
          x: cr.x,
          y: cr.y - 8,
          vx: rand(-120, 120),
          vy: rand(-260, -140),
          type: k === 0 && this.player.hp < this.player.maxHp * 0.65 && Math.random() < 0.45 ? "heal" : "soul",
          life: 10,
        });
      }
    }

    damageEnemy(e, dmg, dir, heavy = false) {
      if (e.dead) return;
      if (e.armor && !heavy && this.player.dashTime <= 0) {
        dmg *= 0.6;
        this.addPopup(e.x + e.w * 0.5, e.y - 12, "ARMOR", "#c084fc", 12);
      } else if (e.armor && (heavy || this.player.dashTime > 0)) {
        e.armor = false;
        this.addPopup(e.x + e.w * 0.5, e.y - 24, "BREAK!", "#67f3ff", 15);
        this.spawnRing(e.x + e.w * 0.5, e.y + e.h * 0.5, 10, 74, "#67f3ff", 0.3, 3.5);
      }

      e.hp -= dmg;
      e.hitFlash = 0.14;
      e.vx = dir * (heavy ? 280 : 150);
      if (e.type !== "acolyte") e.vy = Math.min(e.vy, heavy ? -190 : -90);
      if (this.player.dashTime > 0 && e.hp > 0) {
        e.state = "recover";
        e.timer = 0.45;
      }
      this.bumpCombo();

      const ex = e.x + e.w * 0.5;
      const ey = e.y + e.h * 0.45;
      this.burst(ex, ey, heavy ? 12 : 7, heavy ? "#67f3ff" : "#e879f9", 210, 0.32, 3);
      this.addPopup(ex, e.y - 6, `${Math.round(dmg)}`, heavy ? "#67f3ff" : "#f3f0ff", heavy ? 17 : 13);

      if (e.hp <= 0) {
        e.dead = true;
        this.kills += 1;
        const pts = Math.round(e.score * (1 + Math.min(2, this.combo * 0.12)));
        this.score += pts;
        this.player.mana = Math.min(100, this.player.mana + e.mana * this.player.manaGain);
        this.hitstop = Math.max(this.hitstop, 0.036);
        this.shake(7);
        this.sfx.kill(this.combo);
        this.burst(ex, ey, 16, e.type === "acolyte" ? "#22d3ee" : "#c084fc", 250, 0.44, 3.8);
        this.spawnRing(ex, ey, 8, 66, "#e879f9", 0.32, 2.6);

        // Drop soul orb(s)
        this.pickups.push({
          x: ex,
          y: ey,
          vx: rand(-90, 90),
          vy: rand(-240, -140),
          type: this.player.hp < this.player.maxHp * 0.7 && Math.random() < 0.24 ? "heal" : "soul",
          life: 9,
        });
      } else {
        this.hitstop = Math.max(this.hitstop, 0.022);
        this.sfx.hit(heavy);
      }
    }

    damageBoss(dmg, dir) {
      const b = this.boss;
      if (!b || b.dead) return;
      b.hp -= dmg;
      b.hitFlash = 0.12;
      this.bumpCombo();
      this.player.mana = Math.min(100, this.player.mana + 5 * this.player.manaGain);
      const bx = b.x + b.w * 0.5;
      const by = b.y + b.h * 0.45;
      this.burst(bx, by, 10, "#67f3ff", 240, 0.34, 3.4);
      this.addPopup(bx + rand(-18, 18), b.y - 10, `${Math.round(dmg)}`, "#67f3ff", 16);
      this.sfx.hit(true);
      this.shake(5);

      if (b.hp <= 0) {
        b.hp = 0;
        b.dead = true;
        this.bossKilledCount += 1;
        this.kills += 1;
        this.score += 1200 * this.zone;
        this.hitstop = 0.12;
        this.flashAlpha = 0.65;
        this.flashColor = "#22d3ee";
        this.shake(18);
        this.sfx.nova();
        this.spawnRing(bx, by, 20, 320, "#67f3ff", 0.7, 6);
        this.spawnRing(bx, by, 10, 240, "#e879f9", 0.6, 5);
        this.burst(bx, by, 44, "#e879f9", 360, 0.85, 5);
        this.burst(bx, by, 28, "#22d3ee", 300, 0.75, 4);
        ui.bossHud.classList.add("hidden");
        // Heal slightly + clear enemy projectiles
        this.player.hp = Math.min(this.player.maxHp, this.player.hp + 25);
        this.projectiles = [];
        clearTimeout(this.bossDefeatTimer);
        this.bossDefeatTimer = setTimeout(() => {
          this.bossDefeatTimer = null;
          if (this.state === "paused") {
            this.pendingBossCompletion = true;
            return;
          }
          if (this.state !== "playing") return;
          this.finishBossDefeat();
        }, 850);
      }
    }

    damagePlayer(amount, srcX) {
      const p = this.player;
      if (p.invuln > 0 || this.state !== "playing") return;
      p.hp = Math.max(0, p.hp - amount);
      p.invuln = 1.05;
      p.hitFlash = 0.28;
      p.vx = Math.sign(p.x - srcX || -p.facing) * 280;
      p.vy = -240;
      this.combo = 0;
      this.comboTimer = 0;
      this.dashCombo = 0;
      this.dashComboTimer = 0;
      this.hitstop = 0.065;
      this.flashAlpha = 0.34;
      this.flashColor = "#f43f5e";
      this.shake(12);
      this.sfx.hurt();
      this.burst(p.x + p.w * 0.5, p.y + p.h * 0.5, 16, "#f43f5e", 220, 0.42, 3.6);
      this.addPopup(p.x + p.w * 0.5, p.y - 12, `-${amount}`, "#fda4af", 18);
      if (p.hp <= 0) this.gameOver();
    }

    bumpCombo() {
      this.combo += 1;
      if (this.combo > this.maxCombo) this.maxCombo = this.combo;
      this.comboTimer = this.comboDur;
      ui.comboBadge.classList.remove("bump");
      void ui.comboBadge.offsetWidth;
      ui.comboBadge.classList.add("bump");
    }

    rewardDashAttack(x, y, basePoints) {
      this.dashCombo += 1;
      this.dashComboTimer = this.dashComboDur;
      const multiplier = getDashComboMultiplier(this.dashCombo);
      const points = Math.round(basePoints * multiplier);
      this.score += points;
      this.addPopup(x, y, `DASH +${points} · ${multiplier.toFixed(2)}x`, "#67f3ff", 16);
      ui.dashComboBadge.classList.remove("bump");
      void ui.dashComboBadge.offsetWidth;
      ui.dashComboBadge.classList.add("bump");
    }

    // ==================== FX HELPERS ====================

    shake(mag) {
      this.shakeMag = Math.max(this.shakeMag, mag);
    }
    burst(x, y, n, color, speed, life, size = 3) {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = rand(speed * 0.25, speed);
        this.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, color, life: rand(life * 0.5, life), maxLife: life, size: rand(size * 0.6, size * 1.3) });
      }
    }
    spawnRing(x, y, r0, r1, color, life, width = 2.5) {
      this.rings.push({ x, y, r0, r1, color, life, maxLife: life, width });
    }
    addPopup(x, y, text, color = "#f3f0ff", size = 14) {
      this.popups.push({ x, y, text, color, size, life: 0.72, maxLife: 0.72 });
    }

    // ==================== LOOP & UPDATE ====================

    loop(ts) {
      if (!this.lastTs) this.lastTs = ts;
      const dt = Math.min(0.05, Math.max(0.001, (ts - this.lastTs) / 1000));
      this.lastTs = ts;
      this.time += dt;

      this.updateEmbers(dt);

      if (this.state === "title") {
        // Live drifting atmospheric citadel showcase behind title card
        this.camX += 42 * dt;
        if (this.genX < this.camX + this.viewW + 1000) this.generateAhead(this.genX + 1600);
        this.player.x = this.camX + this.viewW * 0.68;
        this.player.y = GROUND_Y - 52;
        this.player.vx = 0;
        this.player.vy = 0;
        this.player.onGround = true;
        this.player.facing = 1;
        this.updatePlayerAnimation(dt);
        this.updateCape(dt);
      } else if (this.state === "playing") {
        if (this.hitstop > 0) this.hitstop -= dt;
        else this.updatePlay(dt);
        this.updateFX(dt);
        this.updateHUD();
      }

      // Decay shake & screen flash
      if (this.shakeMag > 0.1) {
        this.shakeX = rand(-this.shakeMag, this.shakeMag);
        this.shakeY = rand(-this.shakeMag, this.shakeMag);
        this.shakeMag *= Math.pow(0.001, dt);
      } else {
        this.shakeMag = this.shakeX = this.shakeY = 0;
      }
      if (this.flashAlpha > 0) this.flashAlpha = Math.max(0, this.flashAlpha - dt * 1.9);

      this.render();
      requestAnimationFrame((t) => this.loop(t));
    }

    updateEmbers(dt) {
      for (const e of this.embers) {
        e.x += e.vx * dt;
        e.y += e.vy * dt;
        if (e.x < -10) e.x = this.viewW + 10;
        if (e.y < -10) {
          e.y = WORLD_H + 10;
          e.x = rand(0, this.viewW + 80);
        }
      }
      // Cyber-rain update
      for (const r of this.rain) {
        r.x -= r.sp * 0.24 * dt;
        r.y += r.sp * dt;
        if (r.y > WORLD_H + 20) {
          r.y = -r.len - rand(0, 80);
          r.x = rand(-40, this.viewW + 240);
        }
        if (r.x < -60) r.x = this.viewW + 160;
      }
      // Flying aerial traffic lanes
      const wrapW = this.viewW + 400;
      for (const tr of this.traffic) {
        tr.x += tr.sp * dt;
        if (tr.sp > 0 && tr.x > wrapW) tr.x = -120;
        else if (tr.sp < 0 && tr.x < -120) tr.x = wrapW;
      }
    }

    updateCape(dt) {
      const p = this.player;
      const anchorX = p.x + p.w * 0.5 - p.facing * 4;
      const anchorY = p.y + 13 + p.pose.hipY * 0.6;
      const windX = p.dashTime > 0
        ? -p.facing * 360
        : -p.facing * (78 + Math.abs(p.vx) * 0.72);
      const windY = p.dashTime > 0
        ? 4
        : p.onGround
          ? 24
          : clamp(-p.vy * 0.34, -140, 140);

      const updateRibbon = (nodes, segLen, freq, amp, yBias) => {
        nodes[0].x = anchorX;
        nodes[0].y = anchorY;
        for (let i = 1; i < nodes.length; i++) {
          const prev = nodes[i - 1];
          const cur = nodes[i];
          const wave = Math.sin(this.time * freq + i * 0.68) * amp * (p.dashTime > 0 ? 0.35 : 1);
          cur.x += windX * dt;
          cur.y += (windY + yBias + wave) * dt;
          const dx = cur.x - prev.x;
          const dy = cur.y - prev.y;
          const d = Math.hypot(dx, dy) || 0.001;
          if (d > segLen) {
            cur.x = prev.x + (dx / d) * segLen;
            cur.y = prev.y + (dy / d) * segLen;
          }
        }
      };

      updateRibbon(p.cape, 6.4, 6.2, 26, 0);
      updateRibbon(p.cape2, 5.5, 8.1, 34, 18);
    }

    updatePlayerAnimation(dt) {
      const p = this.player;
      const target = {
        hipY: 0,
        torsoLean: 0.08,
        headTilt: -0.05,
        lThigh: -0.26,
        lKnee: 0.42,
        rThigh: 0.24,
        rKnee: 0.36,
        lShoulder: 0.35,
        lElbow: -0.65,
        rShoulder: -0.22,
        rElbow: -0.52,
        swordAngle: 0.38,
        flipAngle: 0,
        dashFlare: 0,
      };

      // Squash & stretch springs cleanly back to (1, 1)
      p.squashX = lerp(p.squashX, 1, clamp(14 * dt, 0, 1));
      p.squashY = lerp(p.squashY, 1, clamp(14 * dt, 0, 1));

      if (p.dashTime > 0) {
        // ---- DASH ANIMATION: low aerodynamic phantom lunge ----
        p.animState = "dash";
        target.hipY = 7;
        target.torsoLean = 0.96;
        target.headTilt = -0.68;
        target.rThigh = -1.05;
        target.rKnee = 1.45;
        target.lThigh = 1.08;
        target.lKnee = 0.14;
        target.lShoulder = 1.38;
        target.lElbow = -0.15;
        target.rShoulder = 1.18;
        target.rElbow = -0.25;
        target.swordAngle = -0.95;
        target.dashFlare = 1;
        p.squashX = lerp(p.squashX, 1.2, 18 * dt);
        p.squashY = lerp(p.squashY, 0.84, 18 * dt);
      } else if (!p.onGround) {
        // ---- JUMP / FALL / DOUBLE-JUMP FLIP ANIMATION ----
        if (p.flipTimer > 0) {
          p.flipTimer -= dt;
          const prog = 1 - Math.max(0, p.flipTimer) / p.flipDuration;
          p.animState = "flip";
          target.flipAngle = prog * Math.PI * 2;
          target.hipY = 4;
          target.torsoLean = 0.4;
          target.lThigh = -1.1;
          target.lKnee = 1.6;
          target.rThigh = -0.8;
          target.rKnee = 1.5;
          target.lShoulder = 0.8;
          target.lElbow = -1.1;
          target.rShoulder = -0.5;
          target.rElbow = -0.8;
          target.swordAngle = -0.4;
        } else if (p.vy < -90) {
          // Rising leap pose
          p.animState = "jump";
          target.hipY = -1;
          target.torsoLean = 0.22;
          target.headTilt = -0.12;
          target.rThigh = -0.82;
          target.rKnee = 1.38;
          target.lThigh = 0.46;
          target.lKnee = 0.56;
          target.lShoulder = 0.92;
          target.lElbow = -0.4;
          target.rShoulder = -0.48;
          target.rElbow = -0.52;
          target.swordAngle = -0.35;
        } else if (p.vy > 90) {
          // Controlled descent pose
          p.animState = "fall";
          target.hipY = 1;
          target.torsoLean = 0.14;
          target.headTilt = 0.08;
          target.rThigh = -0.42;
          target.rKnee = 0.88;
          target.lThigh = 0.55;
          target.lKnee = 0.42;
          target.lShoulder = -0.55;
          target.lElbow = -0.45;
          target.rShoulder = 0.82;
          target.rElbow = -0.42;
          target.swordAngle = 0.25;
        } else {
          // Apex poised tuck
          p.animState = "apex";
          target.hipY = 2;
          target.torsoLean = 0.28;
          target.rThigh = -0.68;
          target.rKnee = 1.2;
          target.lThigh = 0.25;
          target.lKnee = 0.95;
          target.lShoulder = 0.72;
          target.lElbow = -0.55;
          target.rShoulder = -0.1;
          target.rElbow = -0.7;
          target.swordAngle = 0.1;
        }
      } else if (Math.abs(p.vx) > 34) {
        // ---- RUNNING ANIMATION: sleek ninja sprint cycle ----
        p.animState = "run";
        const speedNorm = clamp(Math.abs(p.vx) / p.speed, 0.35, 1.3);
        const s = Math.sin(p.anim);
        const c = Math.cos(p.anim);

        // Emit subtle footstep cyan sparks on stride contacts
        if (Math.sign(s) !== p.stepSign && Math.abs(p.vx) > 120) {
          p.stepSign = Math.sign(s) || 1;
          this.burst(p.x + p.w * 0.5, p.y + p.h - 2, 2, "#22d3ee", 70, 0.18, 2);
        }

        target.hipY = (1 - Math.abs(s)) * 3.8 + 1.5;
        target.torsoLean = 0.36 + speedNorm * 0.12;
        target.headTilt = -0.26;
        target.rThigh = s * 0.82;
        target.rKnee = Math.max(0.12, -c * 0.78 + 0.42);
        target.lThigh = -s * 0.82;
        target.lKnee = Math.max(0.12, c * 0.78 + 0.42);
        // Classic swept-back cyber-ninja arms
        target.lShoulder = 1.05 + s * 0.22;
        target.lElbow = -0.25;
        target.rShoulder = 0.76 - s * 0.16;
        target.rElbow = -0.35;
        target.swordAngle = -0.82;
      } else {
        // ---- IDLE ANIMATION: breathing cyber-ninja combat stance ----
        p.animState = "idle";
        p.idleTime += dt;
        const br = Math.sin(p.idleTime * 2.8);
        const br2 = Math.sin(p.idleTime * 1.4);
        target.hipY = br * 1.8 + 1.2;
        target.torsoLean = 0.1 + br * 0.025;
        target.headTilt = -0.06 + br2 * 0.03;
        target.lThigh = -0.28;
        target.lKnee = 0.44 + br * 0.05;
        target.rThigh = 0.24;
        target.rKnee = 0.38 + br * 0.05;
        target.lShoulder = 0.28 + br * 0.06;
        target.lElbow = -0.78;
        target.rShoulder = -0.26 - br * 0.05;
        target.rElbow = -0.58;
        target.swordAngle = 0.42 + br * 0.06;
      }

      // Overlay crisp 3-hit combo slash sword-arm motion when attacking
      if (p.slashTimer > 0) {
        if (p.lastSlashStep === 0) {
          target.torsoLean += 0.24;
          target.rShoulder = -0.85;
          target.rElbow = -0.1;
          target.swordAngle = 0.2;
        } else if (p.lastSlashStep === 1) {
          target.torsoLean -= 0.1;
          target.rShoulder = -1.6;
          target.rElbow = -0.15;
          target.swordAngle = -0.35;
        } else {
          target.torsoLean += 0.42;
          target.rShoulder = -0.55;
          target.rElbow = -0.05;
          target.swordAngle = 0.05;
        }
      }

      // Smoothly blend pose joints (frame-rate independent lerp)
      const rate = p.dashTime > 0 ? 28 : 16;
      const alpha = clamp(rate * dt, 0, 1);
      for (const key of Object.keys(p.pose)) {
        if (key === "flipAngle") {
          p.pose.flipAngle = p.flipTimer > 0 ? target.flipAngle : 0;
        } else {
          p.pose[key] = lerp(p.pose[key], target[key], alpha);
        }
      }
    }

    updatePlay(dt) {
      const p = this.player;

      // Cooldowns & buffers
      if (p.invuln > 0) p.invuln -= dt;
      if (p.hitFlash > 0) p.hitFlash -= dt;
      if (p.slashTimer > 0) p.slashTimer -= dt;
      if (p.slashResetTimer > 0) {
        p.slashResetTimer -= dt;
        if (p.slashResetTimer <= 0) p.slashStep = 0;
      }
      if (this.jumpBuf > 0) this.jumpBuf -= dt;
      if (this.slashBuf > 0) this.slashBuf -= dt;
      if (this.dashBuf > 0) this.dashBuf -= dt;

      if (this.comboTimer > 0) {
        this.comboTimer -= dt;
        if (this.comboTimer <= 0) this.combo = 0;
      }
      if (this.dashComboTimer > 0) {
        this.dashComboTimer -= dt;
        if (this.dashComboTimer <= 0) this.dashCombo = 0;
      }

      p.dashEnergy = Math.min(
        p.maxDashEnergy,
        p.dashEnergy + (DASH_ENERGY_PER_DASH / p.dashCooldown) * dt
      );

      // Horizontal & vertical input (WASD + Arrow keys + Touch)
      let move = 0;
      if (this.keys.has("KeyA") || this.keys.has("ArrowLeft") || this.touch.left) move -= 1;
      if (this.keys.has("KeyD") || this.keys.has("ArrowRight") || this.touch.right) move += 1;
      const downHeld = this.keys.has("KeyS") || this.keys.has("ArrowDown");
      const jumpDown = this.keys.has("KeyW") || this.keys.has("ArrowUp");
      if (p.dropThroughTimer > 0) p.dropThroughTimer -= dt;

      if (move !== 0 && p.dashTime <= 0) p.facing = move;

      // Consume buffered actions
      if (this.dashBuf > 0 && p.dashEnergy >= p.dashCost && p.dashTime <= 0) {
        this.dashBuf = 0;
        this.tryDash();
      }
      if (this.slashBuf > 0 && p.slashTimer <= 0 && p.dashTime <= 0) {
        this.slashBuf = 0;
        this.trySlash();
      }

      // Dash physics & swept hits
      if (p.dashTime > 0) {
        const prevDashX = p.x;
        p.dashTime -= dt;
        p.vx = p.dashDir * p.dashSpeed;
        p.vy = 0;
        this.afterimages.push({
          x: p.x,
          y: p.y,
          facing: p.facing,
          pose: { ...p.pose },
          life: 0.26,
          maxLife: 0.26,
          c: this.combo >= 6 ? "#e879f9" : "#22d3ee",
        });
        this.dashTrails.push({
          x1: prevDashX + p.w * 0.5,
          y1: p.y + p.h * 0.5,
          x2: prevDashX + p.w * 0.5 + p.dashDir * 44,
          y2: p.y + p.h * 0.5,
          life: 0.28,
          maxLife: 0.28,
          c: this.combo >= 6 ? "#e879f9" : "#22d3ee",
        });

        const dashBox = { x: p.x - 10, y: p.y - 6, w: p.w + 20, h: p.h + 12 };
        for (const e of this.enemies) {
          if (!e.dead && !p.dashHits.has(e.id) && rectsOverlap(dashBox, e)) {
            p.dashHits.add(e.id);
            this.rewardDashAttack(e.x + e.w * 0.5, e.y - 28, 100);
            if (p.dashAttackWindow) {
              this.damageEnemy(e, p.damage * 1.65, p.dashDir, true);
              this.triggerPhantomStrike(e.x + e.w * 0.5, e.y + e.h * 0.45, 250);
            } else {
              this.damageEnemy(e, p.damage * 1.15, p.dashDir, true);
            }
            this.grantDashReset();
          }
        }
        if (this.boss && !this.boss.dead && !p.dashHits.has("boss") && rectsOverlap(dashBox, this.boss)) {
          p.dashHits.add("boss");
          this.rewardDashAttack(this.boss.x + this.boss.w * 0.5, this.boss.y - 28, 250);
          if (p.dashAttackWindow) {
            this.damageBoss(p.damage * 1.7, p.dashDir);
            this.triggerPhantomStrike(this.boss.x + this.boss.w * 0.5, this.boss.y + this.boss.h * 0.45, 400);
          } else {
            this.damageBoss(p.damage * 1.2, p.dashDir);
          }
          this.grantDashReset();
        }
        for (const proj of this.projectiles) {
          if (!proj.deflected && Math.hypot(proj.x - (p.x + p.w * 0.5), proj.y - (p.y + p.h * 0.5)) < 48) {
            this.deflectOrb(proj);
            this.grantDashReset();
          }
        }
        for (let i = this.crystals.length - 1; i >= 0; i--) {
          if (Math.hypot(this.crystals[i].x - (p.x + p.w * 0.5), this.crystals[i].y - (p.y + p.h * 0.5)) < 48) {
            this.shatterCrystal(i);
          }
        }
      } else {
        // ---- Smooth Running Kinematics (Accel / Turn-around / Friction) ----
        const targetVx = move * p.speed;
        const reversing = move !== 0 && p.vx !== 0 && Math.sign(move) !== Math.sign(p.vx);
        const rate = p.onGround
          ? move === 0
            ? 2400
            : reversing
              ? 3400
              : 2150
          : move === 0
            ? 620
            : reversing
              ? 2000
              : 1500;
        const stepVx = rate * dt;
        if (Math.abs(targetVx - p.vx) <= stepVx) p.vx = targetVx;
        else p.vx += Math.sign(targetVx - p.vx) * stepVx;

        // ---- Asymmetric Gravity (apex hang, snappy fall, fast-fall & terminal cap) ----
        let gravMult = 1.0;
        if (!p.onGround) {
          if (downHeld && p.vy > 0) gravMult = 1.65;
          else if (Math.abs(p.vy) < 95) gravMult = 0.82;
          else if (p.vy > 0) gravMult = 1.32;
        }
        p.vy = Math.min(980, p.vy + GRAVITY * gravMult * dt);
      }

      // Coyote time & variable jump
      if (p.onGround) {
        p.coyote = 0.12;
        p.jumpsLeft = 2;
      } else if (p.coyote > 0) {
        p.coyote -= dt;
      }

      if (this.jumpBuf > 0) {
        if (p.coyote > 0) {
          p.vy = -715;
          p.onGround = false;
          p.coyote = 0;
          p.jumpsLeft = 1;
          p.squashX = 0.86;
          p.squashY = 1.18;
          this.jumpBuf = 0;
          this.sfx.jump(false);
          this.burst(p.x + p.w * 0.5, p.y + p.h, 8, "#22d3ee", 130, 0.28, 2.6);
        } else if (p.jumpsLeft > 0) {
          p.vy = -665;
          p.jumpsLeft -= 1;
          p.flipTimer = p.flipDuration;
          p.squashX = 0.9;
          p.squashY = 1.12;
          this.jumpBuf = 0;
          this.sfx.jump(true);
          this.spawnRing(p.x + p.w * 0.5, p.y + p.h, 8, 46, "#c084fc", 0.28, 2.8);
          this.burst(p.x + p.w * 0.5, p.y + p.h, 8, "#e879f9", 150, 0.26, 2.4);
        }
      }
      // Short-hop cut when releasing jump early
      if (!jumpDown && this.prevJumpDown && p.vy < -280) p.vy *= 0.58;
      this.prevJumpDown = jumpDown;

      // ---- Full Swept AABB Collision Resolution (Horizontal then Vertical) ----
      const prevX = p.x;
      p.x += p.vx * dt;

      // Resolve horizontal collisions against solid bridge side walls
      for (const g of this.ground) {
        const horizOverlap = p.x + p.w - 3 > g.x && p.x + 3 < g.x + g.w;
        const belowDeck = p.y + p.h > g.y + 12 && p.y < g.y + g.h;
        if (horizOverlap && belowDeck) {
          // Ledge step-up forgiveness when barely clipping the top lip
          if (p.y + p.h <= g.y + 22 && p.vy >= -120) {
            p.y = g.y - p.h;
            p.vy = 0;
            p.onGround = true;
          } else if (prevX + p.w - 3 <= g.x) {
            p.x = g.x - p.w + 3;
            if (p.vx > 0) p.vx = 0;
          } else if (prevX + 3 >= g.x + g.w) {
            p.x = g.x + g.w - 3;
            if (p.vx < 0) p.vx = 0;
          }
        }
      }

      // Arena & camera left boundary clamp
      if (this.bossArenaActive) {
        p.x = clamp(p.x, this.bossLockMinX, this.bossLockMaxX - p.w);
      } else {
        if (p.x < this.camX + 4) {
          p.x = this.camX + 4;
          if (p.vx < 0) p.vx = 0;
        }
      }

      // Vertical move & floor/platform landing collision
      const prevBottom = p.y + p.h;
      p.y += p.vy * dt;
      p.onGround = false;

      if (p.vy >= 0) {
        for (const g of this.ground) {
          if (p.x + p.w - 4 > g.x && p.x + 4 < g.x + g.w && prevBottom <= g.y + 20 && p.y + p.h >= g.y) {
            p.y = g.y - p.h;
            p.vy = 0;
            p.onGround = true;
            // Store safe respawn inset from bridge edges
            p.lastSafeX = clamp(p.x, g.x + 28, g.x + g.w - p.w - 28);
            p.lastSafeY = p.y;
            break;
          }
        }
        if (!p.onGround && !downHeld && p.dropThroughTimer <= 0) {
          for (const pl of this.platforms) {
            if (p.x + p.w - 4 > pl.x && p.x + 4 < pl.x + pl.w && prevBottom <= pl.y + 16 && p.y + p.h >= pl.y) {
              p.y = pl.y - p.h;
              p.vy = 0;
              p.onGround = true;
              break;
            }
          }
        }
      }

      // Astral chasm safety respawn (never cheap instant death)
      if (p.y > WORLD_H + 80) {
        this.damagePlayer(15, p.x);
        if (this.state === "playing") {
          p.x = p.lastSafeX;
          p.y = p.lastSafeY - 30;
          p.vx = 0;
          p.vy = 0;
          this.spawnRing(p.x + p.w * 0.5, p.y + p.h * 0.5, 10, 70, "#c084fc", 0.35, 3);
        }
      }
      this.updateHazards();

      // Landing squash & dust burst
      if (p.onGround && !p.wasOnGround) {
        p.squashX = 1.18;
        p.squashY = 0.82;
        p.flipTimer = 0;
        this.burst(p.x + p.w * 0.5, p.y + p.h - 2, 7, "#22d3ee", 105, 0.22, 2.2);
      }
      p.wasOnGround = p.onGround;

      if (Math.abs(p.vx) > 25 && p.onGround) p.anim += dt * Math.abs(p.vx) * 0.036;
      this.updatePlayerAnimation(dt);
      this.updateCape(dt);

      // Camera smooth tracking
      if (this.bossArenaActive) {
        const target = clamp((this.bossLockMinX + this.bossLockMaxX - this.viewW) * 0.5, this.bossLockMinX - 80, this.bossLockMaxX);
        this.camX = lerp(this.camX, target, 4.5 * dt);
      } else {
        const target = p.x - this.viewW * 0.34 + p.facing * 65;
        this.camX = lerp(this.camX, Math.max(this.camX, target), 5.5 * dt);
      }

      // World generation & boss trigger
      if (!this.bossArenaActive && this.genX < this.camX + this.viewW + 1000) {
        this.generateAhead(this.genX + 1600);
      }
      if (this.bossTriggerX && !this.bossArenaActive && p.x >= this.bossTriggerX) {
        this.bossTriggerX = null;
        this.spawnBoss();
      }

      this.updateEnemies(dt);
      this.updateBoss(dt);
      this.updateProjectiles(dt);
      this.updatePickups(dt);
      this.updatePillars(dt);

      // Smooth HUD trails
      this.hpTrail = lerp(this.hpTrail, p.hp / p.maxHp, clamp(3.5 * dt, 0, 1));
      if (this.boss) {
        this.bossHpTrail = lerp(this.bossHpTrail, this.boss.hp / this.boss.maxHp, clamp(3.5 * dt, 0, 1));
      }
    }

    updateEnemies(dt) {
      const p = this.player;
      let hasDeadEnemy = false;
      for (const e of this.enemies) {
        if (e.dead) {
          hasDeadEnemy = true;
          continue;
        }
        if (e.hitFlash > 0) e.hitFlash -= dt;
        const dx = p.x - e.x;
        const dy = p.y - e.y;
        const d = Math.hypot(dx, dy);
        if (d > 1150) continue; // Sleep far offscreen
        e.bob += dt * 3.5;

        if (e.type === "stalker") {
          if (e.state === "idle") {
            e.facing = dx >= 0 ? 1 : -1;
            if (d < 440) {
              e.vx = lerp(e.vx, e.facing * 145, 5 * dt);
              if (d < 190 && Math.abs(dy) < 90) {
                e.state = "telegraph";
                e.timer = 0.48;
                e.aimDir = e.facing;
                e.vx *= 0.2;
              }
            }
          } else if (e.state === "telegraph") {
            e.vx *= 0.85;
            e.timer -= dt;
            if (e.timer <= 0) {
              e.state = "attack";
              e.timer = 0.28;
              e.vx = e.aimDir * 490;
            }
          } else if (e.state === "attack") {
            e.timer -= dt;
            if (rectsOverlap(e, p)) this.damagePlayer(14, e.x);
            if (e.timer <= 0) { e.state = "recover"; e.timer = 0.55; }
          } else {
            e.vx *= 0.86;
            e.timer -= dt;
            if (e.timer <= 0) e.state = "idle";
          }
          e.vy += GRAVITY * dt;
        } else if (e.type === "acolyte") {
          e.facing = dx >= 0 ? 1 : -1;
          e.y += Math.sin(e.bob) * 18 * dt;
          if (e.state === "idle") {
            e.vx = lerp(e.vx, d < 280 ? -e.facing * 80 : d > 440 ? e.facing * 80 : 0, 4 * dt);
            e.timer -= dt;
            if (e.timer <= 0 && d < 560) {
              e.state = "telegraph";
              e.timer = 0.65;
              e.vx = 0;
            }
          } else if (e.state === "telegraph") {
            e.timer -= dt;
            if (e.timer <= 0) {
              const a = Math.atan2(p.y + p.h * 0.5 - (e.y + 24), p.x + p.w * 0.5 - (e.x + 15));
              this.projectiles.push({
                x: e.x + 15,
                y: e.y + 24,
                vx: Math.cos(a) * 360,
                vy: Math.sin(a) * 360,
                r: 9,
                deflected: false,
                life: 3.4,
                dmg: 14,
              });
              e.state = "idle";
              e.timer = rand(1.6, 2.5);
            }
          }
        } else if (e.type === "sentinel") {
          if (e.state === "idle") {
            e.facing = dx >= 0 ? 1 : -1;
            e.vx = lerp(e.vx, e.facing * 82, 4 * dt);
            if (d < 120) {
              e.state = "telegraph";
              e.timer = 0.68;
              e.aimDir = e.facing;
              e.vx = 0;
            }
          } else if (e.state === "telegraph") {
            e.timer -= dt;
            if (e.timer <= 0) {
              e.state = "attack";
              e.timer = 0.25;
              const cleave = { x: e.aimDir > 0 ? e.x + 10 : e.x - 68, y: e.y - 10, w: 96, h: e.h + 12 };
              this.spawnRing(e.x + e.w * 0.5 + e.aimDir * 44, e.y + e.h, 8, 72, "#22d3ee", 0.3, 3.5);
              this.shake(6);
              if (rectsOverlap(cleave, p)) this.damagePlayer(20, e.x);
            }
          } else {
            e.timer -= dt;
            if (e.timer <= 0) { e.state = "idle"; e.timer = 0.7; }
          }
          e.vy += GRAVITY * dt;
        } else if (e.type === "wisp") {
          e.facing = dx >= 0 ? 1 : -1;
          const a = Math.atan2(dy, dx);
          e.vx = lerp(e.vx, Math.cos(a) * 165, 2.5 * dt);
          e.vy = lerp(e.vy, Math.sin(a) * 145 + Math.sin(e.bob * 2) * 50, 2.5 * dt);
          if (rectsOverlap(e, p)) this.damagePlayer(12, e.x);
        }

        e.x += e.vx * dt;
        e.y += e.vy * dt;

        // Ground collision for walking enemies
        if (e.type === "stalker" || e.type === "sentinel") {
          for (const g of this.ground) {
            if (e.x + e.w > g.x && e.x < g.x + g.w && e.y + e.h >= g.y && e.y + e.h <= g.y + 42 && e.vy >= 0) {
              e.y = g.y - e.h;
              e.vy = 0;
              break;
            }
          }
          if (e.y > WORLD_H + 120) e.dead = true;
        }

        if (e.type !== "wisp" && rectsOverlap(e, p) && e.state !== "telegraph") {
          this.damagePlayer(12, e.x);
        }
        if (e.dead) hasDeadEnemy = true;
      }
      if (hasDeadEnemy) this.enemies = this.enemies.filter((e) => !e.dead);
    }

    updateHazards() {
      const p = this.player;
      const playerBox = { x: p.x + 4, y: p.y + 4, w: p.w - 8, h: p.h - 8 };
      for (const hazard of this.hazards) {
        if (rectsOverlap(playerBox, hazard)) {
          if (!hazard.triggered) {
            hazard.triggered = true;
            this.damagePlayer(12 + (this.zone - 3) * 4, hazard.x + hazard.w * 0.5);
          }
        } else {
          hazard.triggered = false;
        }
      }
    }

    updateBoss(dt) {
      const b = this.boss;
      if (!b || b.dead) return;
      const p = this.player;
      b.bob += dt * 2.6;
      if (b.hitFlash > 0) b.hitFlash -= dt;

      const midX = (this.bossLockMinX + this.bossLockMaxX) * 0.5;
      b.facing = p.x >= b.x ? 1 : -1;

      if (b.state === "float") {
        b.y = lerp(b.y, GROUND_Y - 195 + Math.sin(b.bob) * 28, 3.5 * dt);
        b.x = lerp(b.x, midX + Math.sin(b.bob * 0.7) * 260, 2.2 * dt);
        b.timer -= dt;
        if (b.timer <= 0) {
          const pat = b.patternIdx % 3;
          b.patternIdx += 1;
          if (pat === 0) {
            b.state = "volley_tel";
            b.timer = 0.65;
          } else if (pat === 1) {
            b.state = "charge_tel";
            b.chargeDir = p.x < b.x ? -1 : 1;
            b.chargeY = GROUND_Y - 108;
            b.x = b.chargeDir < 0 ? this.bossLockMaxX - 130 : this.bossLockMinX + 60;
            b.y = b.chargeY;
            b.timer = 0.72;
          } else {
            b.state = "pillar_tel";
            b.timer = 0.55;
            for (let i = 0; i < 3; i++) {
              const px = clamp(p.x + (i - 1) * 210 + rand(-40, 40), this.bossLockMinX + 80, this.bossLockMaxX - 80);
              this.pillars.push({ x: px, w: 66, warn: 0.78, active: 0, maxActive: 0.34, hit: false });
            }
          }
        }
      } else if (b.state === "volley_tel") {
        b.timer -= dt;
        if (b.timer <= 0) {
          const n = b.hp < b.maxHp * 0.5 ? 5 : 3;
          const base = Math.atan2(p.y + 20 - (b.y + 45), p.x + 15 - (b.x + b.w * 0.5));
          for (let i = 0; i < n; i++) {
            const a = base + (i - (n - 1) / 2) * 0.24;
            this.projectiles.push({
              x: b.x + b.w * 0.5,
              y: b.y + 45,
              vx: Math.cos(a) * 380,
              vy: Math.sin(a) * 380,
              r: 10,
              deflected: false,
              life: 3.5,
              dmg: 16,
            });
          }
          this.shake(6);
          b.state = "float";
          b.timer = 1.65;
        }
      } else if (b.state === "charge_tel") {
        b.timer -= dt;
        if (b.timer <= 0) {
          b.state = "charge";
          b.timer = 0.56;
          b.vx = b.chargeDir * 1020;
          this.shake(8);
          this.sfx.dash();
        }
      } else if (b.state === "charge") {
        b.x += b.vx * dt;
        this.afterimages.push({ x: b.x, y: b.y, facing: b.chargeDir, life: 0.2, maxLife: 0.2, c: "#e879f9", boss: true });
        if (rectsOverlap(b, p)) this.damagePlayer(18, b.x);
        b.timer -= dt;
        if (b.timer <= 0 || b.x < this.bossLockMinX + 10 || b.x > this.bossLockMaxX - b.w - 10) {
          b.vx = 0;
          b.state = "float";
          b.timer = 1.45;
        }
      } else if (b.state === "pillar_tel") {
        b.timer -= dt;
        if (b.timer <= 0) {
          b.state = "float";
          b.timer = 1.55;
        }
      }
    }

    updatePillars(dt) {
      const p = this.player;
      for (let i = this.pillars.length - 1; i >= 0; i--) {
        const pl = this.pillars[i];
        if (pl.warn > 0) {
          pl.warn -= dt;
          if (pl.warn <= 0) {
            pl.active = pl.maxActive;
            this.shake(9);
            this.sfx.hit(true);
          }
        } else {
          pl.active -= dt;
          if (!pl.hit && p.x + p.w > pl.x - pl.w * 0.4 && p.x < pl.x + pl.w * 0.4) {
            pl.hit = true;
            this.damagePlayer(18, pl.x);
          }
          if (pl.active <= 0) this.pillars.splice(i, 1);
        }
      }
    }

    updateProjectiles(dt) {
      const p = this.player;
      for (let i = this.projectiles.length - 1; i >= 0; i--) {
        const pr = this.projectiles[i];
        pr.x += pr.vx * dt;
        pr.y += pr.vy * dt;
        pr.life -= dt;
        if (pr.life <= 0) { this.projectiles.splice(i, 1); continue; }

        if (pr.deflected) {
          let hit = false;
          for (const e of this.enemies) {
            if (!e.dead && Math.hypot(pr.x - (e.x + e.w * 0.5), pr.y - (e.y + e.h * 0.5)) < 36) {
              this.damageEnemy(e, p.damage * 2.5, Math.sign(pr.vx) || 1, true);
              hit = true;
              break;
            }
          }
          if (!hit && this.boss && !this.boss.dead && Math.hypot(pr.x - (this.boss.x + this.boss.w * 0.5), pr.y - (this.boss.y + this.boss.h * 0.5)) < 56) {
            this.damageBoss(p.damage * 2.6, Math.sign(pr.vx) || 1);
            hit = true;
          }
          if (hit) this.projectiles.splice(i, 1);
        } else if (Math.hypot(pr.x - (p.x + p.w * 0.5), pr.y - (p.y + p.h * 0.5)) < 24) {
          this.damagePlayer(pr.dmg, pr.x);
          this.projectiles.splice(i, 1);
        }
      }
    }

    updatePickups(dt) {
      const p = this.player;
      for (let i = this.pickups.length - 1; i >= 0; i--) {
        const pk = this.pickups[i];
        pk.life -= dt;
        pk.vy += 640 * dt;
        pk.x += pk.vx * dt;
        pk.y += pk.vy * dt;
        for (const g of this.ground) {
          if (pk.x > g.x && pk.x < g.x + g.w && pk.y > g.y - 10 && pk.y < g.y + 30 && pk.vy > 0) {
            pk.y = g.y - 10;
            pk.vy *= -0.35;
            pk.vx *= 0.65;
          }
        }
        const d = Math.hypot(p.x + p.w * 0.5 - pk.x, p.y + p.h * 0.5 - pk.y);
        if (d < 150) {
          pk.x = lerp(pk.x, p.x + p.w * 0.5, 9 * dt);
          pk.y = lerp(pk.y, p.y + p.h * 0.5, 9 * dt);
        }
        if (d < 34) {
          this.sfx.orb(pk.type);
          if (pk.type === "heal") {
            p.hp = Math.min(p.maxHp, p.hp + 18);
            this.addPopup(pk.x, pk.y - 14, "+18 HP", "#67f3ff", 14);
          } else {
            this.souls += 1;
            this.score += 45;
            p.mana = Math.min(100, p.mana + 8 * p.manaGain);
          }
          this.pickups.splice(i, 1);
          continue;
        }
        if (pk.life <= 0) this.pickups.splice(i, 1);
      }
    }

    updateEffectArray(arr, dt, kind = 0) {
      for (let i = arr.length - 1; i >= 0; i--) {
        const effect = arr[i];
        effect.life -= dt;
        if (kind === 1) {
          effect.x += effect.vx * dt;
          effect.y += effect.vy * dt;
          effect.vx *= Math.pow(0.08, dt);
          effect.vy *= Math.pow(0.08, dt);
        } else if (kind === 2) {
          effect.y -= 42 * dt;
        }
        if (effect.life <= 0) arr.splice(i, 1);
      }
    }

    updateFX(dt) {
      this.updateEffectArray(this.particles, dt, 1);
      this.updateEffectArray(this.slashArcs, dt);
      this.updateEffectArray(this.afterimages, dt);
      this.updateEffectArray(this.dashTrails, dt);
      this.updateEffectArray(this.rings, dt);
      this.updateEffectArray(this.novaLines, dt);
      this.updateEffectArray(this.popups, dt, 2);
    }

    // ==================== HUD SYNC ====================

    updateHUD() {
      const p = this.player;
      ui.zoneNumBadge.textContent = toRoman(this.zone);
      const currentHp = Math.ceil(p.hp);
      const healthRatio = clamp(p.hp / p.maxHp, 0, 1);
      ui.hpText.textContent = `${currentHp} / ${p.maxHp}`;
      ui.hpMeter.setAttribute("aria-valuenow", String(currentHp));
      ui.hpMeter.setAttribute("aria-valuetext", `${currentHp} of ${p.maxHp} health`);
      ui.hpMeter.classList.toggle("is-low", healthRatio <= 0.5);
      ui.hpMeter.classList.toggle("is-critical", healthRatio <= 0.25);
      ui.hpMeter.classList.toggle("is-damaged", p.hitFlash > 0);
      ui.playerFrame.classList.toggle("is-invulnerable", p.invuln > 0);
      ui.hpFill.style.width = `${healthRatio * 100}%`;
      ui.hpTrail.style.width = `${clamp(this.hpTrail * 100, 0, 100)}%`;

      ui.manaText.textContent = `${Math.floor(p.mana)}%`;
      ui.manaFill.style.width = `${clamp(p.mana, 0, 100)}%`;
      ui.manaMeter.classList.toggle("ready", p.mana >= 100);

      const dashEnergyRatio = clamp(p.dashEnergy / p.maxDashEnergy, 0, 1);
      const dashReady = p.dashEnergy >= p.dashCost;
      ui.dashFill.style.width = `${dashEnergyRatio * 100}%`;
      ui.dashMeter.setAttribute("aria-valuemax", String(p.maxDashEnergy));
      ui.dashMeter.setAttribute("aria-valuenow", String(Math.floor(p.dashEnergy)));
      ui.dashMeter.setAttribute(
        "aria-valuetext",
        dashReady
          ? `${Math.floor(p.dashEnergy)} of ${p.maxDashEnergy} energy, ready to dash`
          : `${Math.floor(p.dashEnergy)} of ${p.maxDashEnergy} energy, ${Math.ceil(p.dashCost - p.dashEnergy)} more needed to dash`
      );
      ui.dashMeter.classList.toggle("is-ready", dashReady);
      ui.dashEnergyText.textContent = `${Math.floor(p.dashEnergy)} / ${p.maxDashEnergy}`;

      const zDef = ZONES[(this.zone - 1) % ZONES.length];
      ui.zoneName.textContent = zDef.name;
      const distM = Math.max(0, Math.floor((p.x - this.zoneStartX) / 28));
      const prog = this.bossArenaActive ? 100 : clamp(((p.x - this.zoneStartX) / ZONE_LENGTH) * 100, 0, 100);
      ui.zoneProgress.style.width = `${prog}%`;
      ui.zoneStatus.textContent = this.bossArenaActive ? `BOSS ENCOUNTER` : `ZONE ${this.zone} · ${distM}M`;

      ui.scoreValue.textContent = this.score.toLocaleString();
      ui.bestValue.textContent = Math.max(this.bestScore, this.score).toLocaleString();
      ui.soulsValue.textContent = String(this.souls);

      if (this.combo >= 2 && this.comboTimer > 0) {
        const rank = getRank(this.combo);
        ui.comboBadge.classList.remove("hidden");
        ui.comboRank.textContent = rank;
        ui.comboRank.classList.toggle("rank-s", rank === "S");
        ui.comboRank.classList.toggle("rank-ss", rank === "SS");
        ui.comboHits.textContent = `${this.combo} HIT`;
        ui.comboFill.style.width = `${clamp((this.comboTimer / this.comboDur) * 100, 0, 100)}%`;
      } else {
        ui.comboBadge.classList.add("hidden");
      }

      if (this.dashCombo > 0 && this.dashComboTimer > 0) {
        ui.dashComboBadge.classList.remove("hidden");
        ui.dashComboCount.textContent = `${this.dashCombo} HIT`;
        ui.dashComboMultiplier.textContent = `${getDashComboMultiplier(this.dashCombo).toFixed(2)}x`;
        ui.dashComboFill.style.width =
          `${clamp((this.dashComboTimer / this.dashComboDur) * 100, 0, 100)}%`;
      } else {
        ui.dashComboBadge.classList.add("hidden");
      }

      if (this.boss && !this.boss.dead) {
        ui.bossFill.style.width = `${clamp((this.boss.hp / this.boss.maxHp) * 100, 0, 100)}%`;
        ui.bossTrail.style.width = `${clamp(this.bossHpTrail * 100, 0, 100)}%`;
      }
    }

    // ==================== RENDERING ====================

    render() {
      ctx.save();
      ctx.scale(this.scale, this.scale);

      this.drawSkyAndParallax();

      ctx.save();
      ctx.translate(-this.camX + this.shakeX, -this.camY + this.shakeY);

      this.drawProps();
      this.drawTerrain();
      this.drawHazards();
      this.drawCrystals();
      this.drawPickups();
      this.drawPillars();
      this.drawDashTrails();
      this.drawAfterimages();
      this.drawEnemies();
      this.drawBoss();
      this.drawPlayer();
      this.drawSlashArcs();
      this.drawProjectiles();
      this.drawNovaLines();
      this.drawRings();
      this.drawParticles();
      this.drawPopups();

      ctx.restore();

      this.drawEmbers();
      this.drawForegroundParallax();
      this.drawVignette();

      if (this.flashAlpha > 0.01) {
        ctx.fillStyle = this.flashColor;
        ctx.globalAlpha = this.flashAlpha;
        ctx.fillRect(0, 0, this.viewW, WORLD_H);
        ctx.globalAlpha = 1;
      }

      ctx.restore();
    }

    drawSkyAndParallax() {
      const palette = ZONES[(this.zone - 1) % ZONES.length].palette;
      // ---- LAYER 0: Midnight cyberpunk sky & horizon bloom ----
      const sky = ctx.createLinearGradient(0, 0, 0, WORLD_H);
      sky.addColorStop(0, palette.sky[0]);
      sky.addColorStop(0.32, palette.sky[1]);
      sky.addColorStop(0.64, palette.sky[2]);
      sky.addColorStop(0.86, palette.sky[3]);
      sky.addColorStop(1, palette.sky[4]);
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, this.viewW, WORLD_H);

      // Soft horizon neon atmospheric blooms
      const neb1 = ctx.createRadialGradient(this.viewW * 0.22, 440, 20, this.viewW * 0.22, 440, 480);
      neb1.addColorStop(0, palette.secondaryBloom);
      neb1.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = neb1;
      ctx.fillRect(0, 0, this.viewW, WORLD_H);

      const neb2 = ctx.createRadialGradient(this.viewW * 0.76, 390, 20, this.viewW * 0.76, 390, 500);
      neb2.addColorStop(0, palette.primaryBloom);
      neb2.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = neb2;
      ctx.fillRect(0, 0, this.viewW, WORLD_H);

      if (this.zone === 2) {
        ctx.save();
        ctx.strokeStyle = `rgba(${palette.secondary}, 0.22)`;
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 12, 24, 12]);
        ctx.beginPath();
        ctx.ellipse(this.viewW * 0.68, 148, 260, 100, -0.22, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      } else if (this.zone === 4) {
        ctx.save();
        ctx.globalAlpha = 0.22;
        ctx.lineWidth = 46;
        ctx.lineCap = "round";
        ctx.strokeStyle = palette.primaryBloom;
        for (let i = 0; i < 3; i++) {
          const y = 110 + i * 58;
          ctx.beginPath();
          ctx.moveTo(-80, y);
          ctx.bezierCurveTo(
            this.viewW * 0.22,
            y - 100 + Math.sin(this.time * 0.32 + i) * 28,
            this.viewW * 0.62,
            y + 100 + Math.cos(this.time * 0.24 + i) * 24,
            this.viewW + 80,
            y - 18
          );
          ctx.stroke();
        }
        ctx.restore();
      }

      // Twinkling stars (0.03x parallax)
      for (const s of this.stars) {
        const sx = ((s.x - this.camX * 0.03) % (this.viewW + 120) + this.viewW + 120) % (this.viewW + 120) - 60;
        const a = 0.18 + 0.6 * (0.5 + 0.5 * Math.sin(this.time * s.sp + s.p));
        ctx.fillStyle = s.c;
        ctx.globalAlpha = a;
        ctx.beginPath();
        ctx.arc(sx, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Sweeping skyline searchlights
      const beamSpecs = [
        { bx: this.viewW * 0.18, col: `rgba(${palette.primary}, 0.085)`, phase: 0, speed: 0.34, amp: 0.28 },
        { bx: this.viewW * 0.54, col: `rgba(${palette.secondary}, 0.085)`, phase: 2.1, speed: 0.27, amp: 0.32 },
        { bx: this.viewW * 0.84, col: `rgba(${palette.tertiary}, 0.075)`, phase: 4.0, speed: 0.3, amp: 0.26 },
      ];
      for (const bm of beamSpecs) {
        const ang = -Math.PI * 0.5 + Math.sin(this.time * bm.speed + bm.phase) * bm.amp;
        const tipX = bm.bx + Math.cos(ang) * 760;
        const tipY = GROUND_Y + Math.sin(ang) * 760;
        const perpX = -Math.sin(ang);
        const perpY = Math.cos(ang);
        ctx.fillStyle = bm.col;
        ctx.beginPath();
        ctx.moveTo(bm.bx - 8, GROUND_Y);
        ctx.lineTo(bm.bx + 8, GROUND_Y);
        ctx.lineTo(tipX + perpX * 88, tipY + perpY * 88);
        ctx.lineTo(tipX - perpX * 88, tipY - perpY * 88);
        ctx.closePath();
        ctx.fill();
      }

      // Futuristic orbital cyber-eclipse moon
      const mx = this.viewW * 0.68;
      const my = 148;
      const corona = ctx.createRadialGradient(mx, my, 46, mx, my, 215);
      corona.addColorStop(0, palette.primaryBloom);
      corona.addColorStop(0.35, palette.secondaryBloom);
      corona.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = corona;
      ctx.beginPath();
      ctx.arc(mx, my, 215, 0, Math.PI * 2);
      ctx.fill();

      // Outer segmented HUD orbital ring
      ctx.save();
      ctx.translate(mx, my);
      ctx.rotate(this.time * 0.04);
      ctx.strokeStyle = `rgba(${palette.primary}, 0.26)`;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([28, 18, 8, 18]);
      ctx.beginPath();
      ctx.arc(0, 0, 82, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      ctx.strokeStyle = `rgba(${palette.primary}, 0.72)`;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(mx, my, 62, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = palette.sky[0];
      ctx.beginPath();
      ctx.arc(mx, my, 59.5, 0, Math.PI * 2);
      ctx.fill();

      // ---- LAYER 1: Far Megastructure Skyline (0.10x parallax) ----
      const farP = this.camX * 0.1;
      const farStep = 132;
      const farIdx0 = Math.floor(farP / farStep) - 2;
      const farIdx1 = Math.ceil((farP + this.viewW) / farStep) + 2;
      for (let i = farIdx0; i <= farIdx1; i++) {
        const h1 = this.cityHash(i * 3.17);
        const h2 = this.cityHash(i * 7.41);
        const h3 = this.cityHash(i * 11.23);
        const bw = 72 + h1 * 88;
        const bh = 210 + h2 * 255;
        const bx = i * farStep - farP;
        const by = GROUND_Y - bh + 20;

        // Building silhouette
        const bGrad = ctx.createLinearGradient(0, by, 0, GROUND_Y + 40);
        bGrad.addColorStop(0, palette.farBuilding);
        bGrad.addColorStop(0.65, "#0d0923");
        bGrad.addColorStop(1, "#09061b");
        ctx.fillStyle = bGrad;
        ctx.fillRect(bx, by, bw, bh + 180);

        // Stepped sci-fi crown or spire antenna
        if (h3 > 0.55) {
          ctx.fillRect(bx + bw * 0.2, by - 26, bw * 0.6, 26);
          ctx.fillRect(bx + bw * 0.48, by - 88, 3, 62);
          // Blinking rooftop beacon
          const blink = 0.35 + 0.65 * Math.sin(this.time * 2.8 + i * 1.9);
          ctx.fillStyle = h1 > 0.5 ? `rgba(232, 121, 249, ${blink})` : `rgba(34, 211, 238, ${blink})`;
          ctx.beginPath();
          ctx.arc(bx + bw * 0.48 + 1.5, by - 89, 2.8, 0, Math.PI * 2);
          ctx.fill();
        } else if (h3 < 0.28) {
          // Slanted futuristic roof
          ctx.fillStyle = "#120c2c";
          ctx.beginPath();
          ctx.moveTo(bx, by);
          ctx.lineTo(bx + bw, by - 36);
          ctx.lineTo(bx + bw, by + 2);
          ctx.closePath();
          ctx.fill();
        }

        // Subtle vertical neon edge trim on megatowers
        if (h2 > 0.52) {
          ctx.fillStyle = h1 > 0.5
            ? `rgba(${palette.primary}, 0.24)`
            : `rgba(${palette.secondary}, 0.26)`;
          ctx.fillRect(bx + 4, by + 16, 2, bh - 40);
          if (h3 > 0.45) ctx.fillRect(bx + bw - 6, by + 16, 2, bh - 40);
        }

        // Distant faint window bands
        ctx.fillStyle = h1 > 0.45
          ? `rgba(${palette.tertiary}, 0.14)`
          : `rgba(${palette.secondary}, 0.14)`;
        for (let wy = by + 28; wy < GROUND_Y - 12; wy += 22) {
          if (this.cityHash(i * 19 + wy * 0.13) > 0.42) {
            ctx.fillRect(bx + 12, wy, bw - 24, 3);
          }
        }
      }

      // Atmospheric haze separating far skyline from mid city
      const haze1 = ctx.createLinearGradient(0, GROUND_Y - 260, 0, GROUND_Y + 40);
      haze1.addColorStop(0, "rgba(18, 10, 42, 0)");
      haze1.addColorStop(0.75, palette.haze);
      haze1.addColorStop(1, `rgba(${palette.primary}, 0.2)`);
      ctx.fillStyle = haze1;
      ctx.fillRect(0, GROUND_Y - 260, this.viewW, 300);

      // ---- LAYER 2: Aerial Flying Traffic Lanes (0.18x parallax) ----
      for (const tr of this.traffic) {
        const tx = ((tr.x - this.camX * 0.18) % (this.viewW + 400) + this.viewW + 400) % (this.viewW + 400) - 140;
        const grad = ctx.createLinearGradient(tr.sp > 0 ? tx - tr.len : tx + tr.len, 0, tx, 0);
        grad.addColorStop(0, "rgba(0,0,0,0)");
        grad.addColorStop(1, tr.c);
        ctx.save();
        ctx.globalAlpha = tr.a;
        ctx.fillStyle = grad;
        ctx.fillRect(tr.sp > 0 ? tx - tr.len : tx, tr.y, tr.len, tr.h);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(tx - 1, tr.y - 0.5, 3, tr.h + 1);
        ctx.restore();
      }

      // ---- LAYER 3: Mid Cyberpunk City & Glowing Billboards (0.26x parallax) ----
      const midP = this.camX * 0.26;
      const midStep = 195;
      const midIdx0 = Math.floor(midP / midStep) - 2;
      const midIdx1 = Math.ceil((midP + this.viewW) / midStep) + 2;
      for (let i = midIdx0; i <= midIdx1; i++) {
        const r1 = this.cityHash(i * 4.71 + 9);
        const r2 = this.cityHash(i * 8.13 + 3);
        const r3 = this.cityHash(i * 13.37 + 5);
        const bw = 110 + r1 * 105;
        const bh = 160 + r2 * 225;
        const bx = i * midStep - midP;
        const by = GROUND_Y - bh + 35;

        const mGrad = ctx.createLinearGradient(0, by, 0, GROUND_Y + 60);
        mGrad.addColorStop(0, palette.midBuilding);
        mGrad.addColorStop(1, palette.sky[4]);
        ctx.fillStyle = mGrad;
        ctx.fillRect(bx, by, bw, bh + 180);

        // Glowing roofline neon bar
        const roofCol = r3 > 0.5
          ? `rgba(${palette.primary}, 0.55)`
          : `rgba(${palette.secondary}, 0.5)`;
        ctx.fillStyle = roofCol;
        ctx.fillRect(bx, by, bw, 2.5);

        // Detailed lit cyber window grid
        const cols = Math.floor((bw - 24) / 16);
        for (let wy = by + 18; wy < GROUND_Y - 10; wy += 16) {
          for (let c = 0; c < cols; c++) {
            const wHash = this.cityHash(i * 31 + c * 17 + wy * 0.37);
            if (wHash > 0.58) {
              ctx.fillStyle =
                wHash > 0.87
                  ? palette.windowA
                  : wHash > 0.72
                    ? palette.windowB
                    : `rgba(${palette.tertiary}, 0.32)`;
              ctx.fillRect(bx + 12 + c * 16, wy, 9, 5);
            }
          }
        }

        // Animated holographic neon billboard on select mid-towers
        if (r2 > 0.56) {
          const signW = Math.min(82, bw - 28);
          const signH = 38;
          const sx = bx + (bw - signW) * 0.5;
          const sy = by + 34 + r3 * 55;
          const isCyan = r1 > 0.45;
          const flicker = 0.84 + 0.16 * Math.sin(this.time * 5.2 + i * 2.7);

          // Soft billboard glow wash
          const bGlow = ctx.createRadialGradient(sx + signW * 0.5, sy + signH * 0.5, 4, sx + signW * 0.5, sy + signH * 0.5, 68);
          bGlow.addColorStop(0, isCyan
            ? `rgba(${palette.primary}, ${0.22 * flicker})`
            : `rgba(${palette.secondary}, ${0.22 * flicker})`);
          bGlow.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = bGlow;
          ctx.beginPath();
          ctx.arc(sx + signW * 0.5, sy + signH * 0.5, 68, 0, Math.PI * 2);
          ctx.fill();

          // Frame
          ctx.fillStyle = isCyan ? "rgba(8, 51, 68, 0.78)" : "rgba(59, 7, 100, 0.78)";
          ctx.fillRect(sx, sy, signW, signH);
          ctx.strokeStyle = isCyan
            ? `rgba(${palette.primary}, ${0.8 * flicker})`
            : `rgba(${palette.secondary}, ${0.8 * flicker})`;
          ctx.lineWidth = 1.6;
          ctx.strokeRect(sx, sy, signW, signH);

          // Minimal futuristic glyph bars & scanline
          ctx.fillStyle = isCyan ? palette.windowA : palette.windowB;
          ctx.fillRect(sx + 10, sy + 10, signW * 0.58, 3.5);
          ctx.fillRect(sx + 10, sy + 18, signW * 0.36, 3);
          ctx.fillRect(sx + 10, sy + 26, signW * 0.7, 2.5);
          const scanY = sy + ((this.time * 26 + i * 17) % signH);
          ctx.fillStyle = "rgba(255, 255, 255, 0.25)";
          ctx.fillRect(sx + 1, scanY, signW - 2, 2);
        }
      }

      // ---- LAYER 4: Near Skybridges & Cyber Transit Pylons (0.48x parallax) ----
      const nearP = this.camX * 0.48;
      const nearStep = 460;
      const nearStart = Math.floor(nearP / nearStep) * nearStep - nearStep;
      for (let x = nearStart; x < nearP + this.viewW + nearStep; x += nearStep) {
        const sx = x - nearP;
        // Heavy background steel pylon
        ctx.fillStyle = "#0b071e";
        ctx.fillRect(sx, 270, 34, WORLD_H);
        ctx.fillRect(sx + 34, 412, nearStep - 34, 18);

        // Glowing recessed transit monorail line
        ctx.fillStyle = `rgba(${palette.primary}, 0.24)`;
        ctx.fillRect(sx + 34, 414, nearStep - 34, 2.5);
        ctx.fillStyle = `rgba(${palette.secondary}, 0.3)`;
        ctx.fillRect(sx + 15, 282, 4, WORLD_H - 282);

        // Occasional sleek glowing transit pod streaking across mid-bridge
        const podX = sx + ((this.time * 260 + Math.abs(x) * 0.4) % (nearStep * 2)) - 80;
        if (podX > sx - 40 && podX < sx + nearStep + 40) {
          ctx.fillStyle = palette.windowA;
          ctx.fillRect(podX, 405, 58, 6);
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(podX + 46, 406, 10, 4);
        }
      }

      if (this.zone === 3 || this.zone === 5) {
        const step = this.zone === 3 ? 250 : 205;
        const offset = (this.camX * 0.08) % step;
        const first = Math.floor(this.camX * 0.08 / step);
        ctx.save();
        ctx.fillStyle = this.zone === 3 ? "rgba(16, 5, 14, 0.72)" : "rgba(9, 4, 11, 0.82)";
        ctx.strokeStyle = `rgba(${palette.secondary}, 0.32)`;
        ctx.lineWidth = 1.5;
        for (let i = -1; i < Math.ceil(this.viewW / step) + 2; i++) {
          const x = i * step - offset;
          const h = 170 + this.cityHash(first + i * 2.3) * 190;
          const w = 34 + this.cityHash(first + i * 5.1) * 48;
          ctx.beginPath();
          ctx.moveTo(x - w, GROUND_Y + 20);
          ctx.lineTo(x - w * 0.3, GROUND_Y - h * 0.78);
          ctx.lineTo(x, GROUND_Y - h);
          ctx.lineTo(x + w * 0.35, GROUND_Y - h * 0.7);
          ctx.lineTo(x + w, GROUND_Y + 20);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }

      // Glowing abyssal city floor mist rising between skyway gaps
      const mist = ctx.createLinearGradient(0, GROUND_Y - 120, 0, WORLD_H);
      mist.addColorStop(0, `rgba(${palette.secondary}, 0)`);
      mist.addColorStop(0.55, palette.haze);
      mist.addColorStop(1, `rgba(${palette.primary}, 0.26)`);
      ctx.fillStyle = mist;
      ctx.fillRect(0, GROUND_Y - 120, this.viewW, WORLD_H - GROUND_Y + 120);
    }

    drawProps() {
      for (const pr of this.props) {
        if (pr.x < this.camX - 240 || pr.x > this.camX + this.viewW + 240) continue;
        if (pr.type === "arch") {
          // Futuristic neon overhead cyber gantry gate
          ctx.fillStyle = "#110c26";
          ctx.fillRect(pr.x - 62, pr.y - 215, 16, 215);
          ctx.fillRect(pr.x + 46, pr.y - 215, 16, 215);
          // Angled overhead truss beam
          ctx.beginPath();
          ctx.moveTo(pr.x - 68, pr.y - 215);
          ctx.lineTo(pr.x - 42, pr.y - 244);
          ctx.lineTo(pr.x + 42, pr.y - 244);
          ctx.lineTo(pr.x + 68, pr.y - 215);
          ctx.lineTo(pr.x + 56, pr.y - 204);
          ctx.lineTo(pr.x - 56, pr.y - 204);
          ctx.closePath();
          ctx.fill();

          const pulse = 0.72 + Math.sin(this.time * 3.5 + pr.x * 0.01) * 0.28;
          ctx.strokeStyle = `rgba(168, 85, 247, ${0.42 * pulse})`;
          ctx.lineWidth = 2;
          ctx.stroke();

          // Glowing cyan light bar on inner struts
          ctx.fillStyle = `rgba(34, 211, 238, ${0.55 * pulse})`;
          ctx.fillRect(pr.x - 50, pr.y - 200, 2.5, 175);
          ctx.fillRect(pr.x + 47.5, pr.y - 200, 2.5, 175);
          ctx.fillRect(pr.x - 36, pr.y - 212, 72, 2.8);
        } else if (pr.type === "brazier") {
          // Sleek cyberpunk plasma street lamp casting volumetric cone
          ctx.fillStyle = "#161130";
          ctx.fillRect(pr.x - 4, pr.y - 82, 8, 82);
          ctx.fillRect(pr.x - 10, pr.y - 8, 20, 8);
          ctx.fillRect(pr.x - 4, pr.y - 86, 22, 6);

          const f = 0.88 + Math.sin(this.time * 7 + pr.x) * 0.12;
          const lampX = pr.x + 14;
          const lampY = pr.y - 80;
          // Volumetric cone onto wet deck
          const cone = ctx.createLinearGradient(lampX, lampY, lampX, pr.y);
          cone.addColorStop(0, "rgba(103, 243, 255, 0.24)");
          cone.addColorStop(1, "rgba(34, 211, 238, 0.015)");
          ctx.fillStyle = cone;
          ctx.beginPath();
          ctx.moveTo(lampX - 6, lampY);
          ctx.lineTo(lampX + 6, lampY);
          ctx.lineTo(lampX + 46, pr.y);
          ctx.lineTo(lampX - 46, pr.y);
          ctx.closePath();
          ctx.fill();

          const glow = ctx.createRadialGradient(lampX, lampY, 2, lampX, lampY, 34 * f);
          glow.addColorStop(0, "rgba(165, 243, 252, 0.8)");
          glow.addColorStop(0.5, "rgba(34, 211, 238, 0.22)");
          glow.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(lampX, lampY, 34 * f, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "#ecfeff";
          ctx.fillRect(lampX - 6, lampY - 2, 12, 3.5);
          // Specular wet puddle reflection on ground
          ctx.fillStyle = "rgba(34, 211, 238, 0.22)";
          ctx.fillRect(lampX - 30, pr.y + 1, 60, 2.5);
        } else if (pr.type === "banner") {
          // Floating vertical holographic neon street banner
          const isCyan = pr.hue === "cyan";
          ctx.fillStyle = "#161130";
          ctx.fillRect(pr.x - 2.5, pr.y - 152, 5, 152);
          const bx = pr.x - 16;
          const by = pr.y - 142;
          const flicker = 0.82 + Math.sin(this.time * 6 + pr.x * 0.05) * 0.18;
          ctx.fillStyle = isCyan ? `rgba(8, 145, 178, ${0.32 * flicker})` : `rgba(126, 34, 206, ${0.34 * flicker})`;
          ctx.fillRect(bx, by, 32, 74);
          ctx.strokeStyle = isCyan ? `rgba(103, 243, 255, ${0.78 * flicker})` : `rgba(232, 121, 249, ${0.78 * flicker})`;
          ctx.lineWidth = 1.6;
          ctx.strokeRect(bx, by, 32, 74);

          ctx.fillStyle = isCyan ? "#a5f3fc" : "#f5d0fe";
          ctx.fillRect(bx + 7, by + 12, 18, 3);
          ctx.fillRect(bx + 7, by + 22, 11, 3);
          ctx.fillRect(bx + 7, by + 32, 18, 3);
          ctx.fillRect(bx + 7, by + 44, 14, 18);
          // Moving scanline
          const sy = by + ((this.time * 38 + pr.x) % 72);
          ctx.fillStyle = "rgba(255, 255, 255, 0.32)";
          ctx.fillRect(bx + 1, sy, 30, 2);
        }
      }
    }

    drawTerrain() {
      const palette = ZONES[(this.zone - 1) % ZONES.length].palette;
      // Solid futuristic skyway deck segments
      for (const g of this.ground) {
        if (g.x + g.w < this.camX - 40 || g.x > this.camX + this.viewW + 40) continue;
        const grad = ctx.createLinearGradient(0, g.y, 0, g.y + g.h);
        grad.addColorStop(0, palette.ground);
        grad.addColorStop(0.18, palette.midBuilding);
        grad.addColorStop(1, "#05030e");
        ctx.fillStyle = grad;
        ctx.fillRect(g.x, g.y, g.w, g.h);

        // Glowing neon curb LED strip
        const edgeGrad = ctx.createLinearGradient(g.x, 0, g.x + g.w, 0);
        edgeGrad.addColorStop(0, `rgb(${palette.primary})`);
        edgeGrad.addColorStop(0.5, `rgb(${palette.secondary})`);
        edgeGrad.addColorStop(1, `rgb(${palette.primary})`);
        ctx.fillStyle = edgeGrad;
        ctx.fillRect(g.x, g.y, g.w, 4);

        // Soft downward ambient glow just below curb
        ctx.fillStyle = `rgba(${palette.primary}, 0.12)`;
        ctx.fillRect(g.x, g.y + 4, g.w, 12);

        // High-tech deck armor panel seams & recessed lights
        ctx.strokeStyle = "rgba(6, 4, 18, 0.78)";
        ctx.lineWidth = 2;
        for (let sx = g.x + 64; sx < g.x + g.w; sx += 64) {
          ctx.beginPath();
          ctx.moveTo(sx, g.y + 4);
          ctx.lineTo(sx, g.y + 44);
          ctx.stroke();
          // Structural diagonal steel truss
          ctx.strokeStyle = "rgba(49, 46, 129, 0.34)";
          ctx.beginPath();
          ctx.moveTo(sx - 64, g.y + 44);
          ctx.lineTo(sx, g.y + 92);
          ctx.stroke();
          ctx.strokeStyle = "rgba(6, 4, 18, 0.78)";

          if (Math.abs(Math.round(sx)) % 128 === 0) {
            ctx.fillStyle = Math.abs(Math.round(sx)) % 256 === 0
              ? `rgba(${palette.primary}, 0.45)`
              : `rgba(${palette.secondary}, 0.45)`;
            ctx.fillRect(sx - 44, g.y + 18, 22, 3.5);
          }
        }

        // Bottom girder beam
        ctx.fillStyle = `rgba(${palette.primary}, 0.15)`;
        ctx.fillRect(g.x, g.y + 44, g.w, 2);

        // Glowing hazard trim at chasm edges
        ctx.fillStyle = `rgb(${palette.secondary})`;
        ctx.fillRect(g.x, g.y + 4, 10, 6);
        ctx.fillRect(g.x + g.w - 10, g.y + 4, 10, 6);
      }

      // Elevated futuristic grav-hover platforms
      for (const pl of this.platforms) {
        if (pl.x + pl.w < this.camX - 40 || pl.x > this.camX + this.viewW + 40) continue;
        const pulse = 0.75 + Math.sin(this.time * 5 + pl.x * 0.02) * 0.25;

        // Downward thruster glow cones
        const thrX = [pl.x + 28, pl.x + pl.w - 28];
        for (const tx of thrX) {
          const tGlow = ctx.createLinearGradient(tx, pl.y + pl.h, tx, pl.y + pl.h + 44);
          tGlow.addColorStop(0, `rgba(${palette.primary}, ${0.46 * pulse})`);
          tGlow.addColorStop(0.5, `rgba(${palette.secondary}, ${0.2 * pulse})`);
          tGlow.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = tGlow;
          ctx.beginPath();
          ctx.moveTo(tx - 12, pl.y + pl.h);
          ctx.lineTo(tx + 12, pl.y + pl.h);
          ctx.lineTo(tx + 24, pl.y + pl.h + 44);
          ctx.lineTo(tx - 24, pl.y + pl.h + 44);
          ctx.closePath();
          ctx.fill();
        }

        // Sleek chamfered steel hover deck
        ctx.fillStyle = palette.platform;
        ctx.beginPath();
        ctx.moveTo(pl.x, pl.y);
        ctx.lineTo(pl.x + pl.w, pl.y);
        ctx.lineTo(pl.x + pl.w - 12, pl.y + pl.h + 4);
        ctx.lineTo(pl.x + 12, pl.y + pl.h + 4);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = `rgba(${palette.secondary}, 0.55)`;
        ctx.lineWidth = 1.4;
        ctx.stroke();

        // Top cyan energy deck edge
        ctx.fillStyle = `rgb(${palette.primary})`;
        ctx.fillRect(pl.x, pl.y, pl.w, 3.5);
        // Center status lights
        ctx.fillStyle = `rgba(${palette.secondary}, 0.75)`;
        ctx.fillRect(pl.x + pl.w * 0.5 - 18, pl.y + 9, 36, 3);
      }
    }

    drawHazards() {
      const palette = ZONES[(this.zone - 1) % ZONES.length].palette;
      ctx.save();
      ctx.fillStyle = palette.danger;
      ctx.strokeStyle = palette.danger;
      ctx.lineWidth = 1.5;
      ctx.shadowColor = palette.danger;
      ctx.shadowBlur = 12;
      for (const hazard of this.hazards) {
        if (hazard.x + hazard.w < this.camX - 40 || hazard.x > this.camX + this.viewW + 40) continue;
        const spikeWidth = 14;
        for (let x = hazard.x; x < hazard.x + hazard.w; x += spikeWidth) {
          ctx.beginPath();
          ctx.moveTo(x, hazard.y + hazard.h);
          ctx.lineTo(Math.min(x + spikeWidth * 0.5, hazard.x + hazard.w), hazard.y);
          ctx.lineTo(Math.min(x + spikeWidth, hazard.x + hazard.w), hazard.y + hazard.h);
          ctx.closePath();
          ctx.fill();
        }
        ctx.globalAlpha = 0.75;
        ctx.fillRect(hazard.x, hazard.y + hazard.h - 2, hazard.w, 3);
        ctx.globalAlpha = 1;
      }
      ctx.restore();
    }

    drawCrystals() {
      for (const cr of this.crystals) {
        const g = ctx.createRadialGradient(cr.x, cr.y, 2, cr.x, cr.y, 30);
        g.addColorStop(0, cr.color);
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.globalAlpha = 0.45;
        ctx.beginPath();
        ctx.arc(cr.x, cr.y, 30, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;

        ctx.fillStyle = cr.color;
        ctx.beginPath();
        ctx.moveTo(cr.x, cr.y - 22);
        ctx.lineTo(cr.x + 11, cr.y + 4);
        ctx.lineTo(cr.x + 6, cr.y + 24);
        ctx.lineTo(cr.x - 7, cr.y + 24);
        ctx.lineTo(cr.x - 11, cr.y + 2);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,0.65)";
        ctx.beginPath();
        ctx.moveTo(cr.x, cr.y - 20);
        ctx.lineTo(cr.x + 3, cr.y + 6);
        ctx.lineTo(cr.x - 4, cr.y + 4);
        ctx.closePath();
        ctx.fill();
      }
    }

    drawPickups() {
      for (const pk of this.pickups) {
        const col = pk.type === "heal" ? "#22d3ee" : "#d8b4fe";
        const bob = Math.sin(this.time * 6 + pk.x) * 3;
        const glow = ctx.createRadialGradient(pk.x, pk.y + bob, 1, pk.x, pk.y + bob, 18);
        glow.addColorStop(0, col);
        glow.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(pk.x, pk.y + bob, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(pk.x, pk.y + bob, pk.type === "heal" ? 5.5 : 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    drawPillars() {
      for (const pl of this.pillars) {
        if (pl.warn > 0) {
          ctx.fillStyle = "rgba(232, 121, 249, 0.16)";
          ctx.fillRect(pl.x - pl.w * 0.5, 0, pl.w, GROUND_Y);
          ctx.strokeStyle = "#e879f9";
          ctx.lineWidth = 2;
          ctx.strokeRect(pl.x - pl.w * 0.5, GROUND_Y - 12, pl.w, 12);
        } else {
          const t = pl.active / pl.maxActive;
          ctx.fillStyle = `rgba(103, 243, 255, ${t * 0.85})`;
          ctx.fillRect(pl.x - pl.w * 0.5 * t, 0, pl.w * t, GROUND_Y);
          ctx.fillStyle = `rgba(255, 255, 255, ${t})`;
          ctx.fillRect(pl.x - pl.w * 0.18 * t, 0, pl.w * 0.36 * t, GROUND_Y);
        }
      }
    }

    drawDashTrails() {
      if (this.dashTrails.length === 0) return;
      ctx.save();
      ctx.lineCap = "round";
      for (const tr of this.dashTrails) {
        const t = tr.life / tr.maxLife;
        // Outer glowing neon motion-blur wake
        ctx.globalAlpha = t * 0.45;
        ctx.strokeStyle = tr.c;
        ctx.lineWidth = 28 * t + 4;
        ctx.beginPath();
        ctx.moveTo(tr.x1, tr.y1);
        ctx.lineTo(tr.x2, tr.y2);
        ctx.stroke();

        // Inner bright plasma core
        ctx.globalAlpha = t * 0.85;
        ctx.strokeStyle = "#e0f9ff";
        ctx.lineWidth = 7 * t + 1.5;
        ctx.beginPath();
        ctx.moveTo(tr.x1, tr.y1);
        ctx.lineTo(tr.x2, tr.y2);
        ctx.stroke();
      }
      ctx.restore();
    }

    drawAfterimages() {
      for (const a of this.afterimages) {
        const t = a.life / a.maxLife;
        ctx.save();
        if (a.boss) {
          ctx.globalAlpha = t * 0.45;
          ctx.fillStyle = a.c;
          ctx.fillRect(a.x, a.y, 68, 92);
        } else if (a.pose) {
          ctx.translate(a.x + 15, a.y + 52);
          ctx.scale(a.facing, 1);
          ctx.globalAlpha = t * 0.56;
          this.drawNinjaFigure(a.pose, { ghost: true, ghostColor: a.c, hitFlash: false });
        } else {
          ctx.globalAlpha = t * 0.45;
          ctx.fillStyle = a.c;
          ctx.fillRect(a.x + 2, a.y + 4, 26, 46);
        }
        ctx.restore();
      }
    }

    drawEnemies() {
      for (const e of this.enemies) {
        const cx = e.x + e.w * 0.5;
        const flash = e.hitFlash > 0;
        ctx.save();
        ctx.translate(cx, e.y + e.h);

        // Ground shadow
        if (e.type === "stalker" || e.type === "sentinel") {
          ctx.fillStyle = "rgba(0,0,0,0.5)";
          ctx.beginPath();
          ctx.ellipse(0, 0, e.w * 0.65, 6, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.scale(e.facing, 1);

        if (e.type === "stalker") {
          const walkBob = Math.abs(Math.sin(e.bob * 2.2)) * (Math.abs(e.vx) > 20 ? 3.5 : 1);
          ctx.translate(0, -walkBob);
          ctx.fillStyle = flash ? "#fff" : "#2e1065";
          ctx.beginPath();
          ctx.moveTo(-14, 0);
          ctx.lineTo(-10, -40);
          ctx.lineTo(0, -54);
          ctx.lineTo(12, -38);
          ctx.lineTo(16, 0);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = "#c084fc";
          ctx.lineWidth = 1.8;
          ctx.stroke();
          // Glowing eye & animated lunge blade
          ctx.fillStyle = "#e879f9";
          ctx.fillRect(3, -40, 7, 3);
          ctx.save();
          ctx.translate(8, -24);
          ctx.rotate(e.state === "telegraph" ? -0.45 : e.state === "attack" ? 0.15 : 0);
          ctx.fillStyle = e.state === "telegraph" ? "#fff" : "#22d3ee";
          ctx.fillRect(0, -2, 26, 3.5);
          ctx.restore();
        } else if (e.type === "acolyte") {
          ctx.fillStyle = flash ? "#fff" : "#0e2b44";
          ctx.beginPath();
          ctx.moveTo(0, -56);
          ctx.lineTo(16, -24);
          ctx.lineTo(12, 0);
          ctx.lineTo(-12, 0);
          ctx.lineTo(-16, -24);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = "#22d3ee";
          ctx.lineWidth = 2;
          ctx.stroke();
          if (e.state === "telegraph") {
            ctx.strokeStyle = "rgba(232, 121, 249, 0.85)";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(0, -34, 13 + Math.sin(this.time * 18) * 3, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.fillStyle = e.state === "telegraph" ? "#e879f9" : "#67f3ff";
          ctx.beginPath();
          ctx.arc(0, -34, e.state === "telegraph" ? 7 : 4.5, 0, Math.PI * 2);
          ctx.fill();
        } else if (e.type === "sentinel") {
          const marchBob = Math.abs(Math.sin(e.bob * 1.4)) * (Math.abs(e.vx) > 15 ? 2.5 : 0);
          ctx.translate(0, -marchBob);
          if (e.armor) {
            ctx.strokeStyle = "rgba(168, 85, 247, 0.72)";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(0, -34, 42, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.fillStyle = flash ? "#fff" : "#1e1b3a";
          ctx.fillRect(-18, -58, 36, 58);
          ctx.strokeStyle = e.armor ? "#a855f7" : "#22d3ee";
          ctx.lineWidth = 2.4;
          ctx.strokeRect(-18, -58, 36, 58);
          // Horned helm & animated greatsword cleave
          ctx.fillStyle = "#22d3ee";
          ctx.fillRect(2, -52, 10, 4);
          ctx.save();
          ctx.translate(14, -36);
          ctx.rotate(e.state === "telegraph" ? -0.85 : e.state === "attack" ? 1.15 : 0);
          ctx.fillStyle = e.state === "telegraph" ? "#fff" : "#c084fc";
          ctx.fillRect(0, -36, 6, 48);
          ctx.restore();
        }

        // HP bar if injured
        ctx.scale(e.facing, 1);
        if (e.hp < e.maxHp) {
          const bw = 36;
          ctx.fillStyle = "rgba(0,0,0,0.7)";
          ctx.fillRect(-bw / 2, -e.h - 14, bw, 4);
          ctx.fillStyle = "#e879f9";
          ctx.fillRect(-bw / 2, -e.h - 14, bw * clamp(e.hp / e.maxHp, 0, 1), 4);
        }
        ctx.restore();
      }
    }

    drawBoss() {
      const b = this.boss;
      if (!b || b.dead) return;
      const cx = b.x + b.w * 0.5;
      const cy = b.y + b.h * 0.5;

      // Charge beam telegraph
      if (b.state === "charge_tel") {
        ctx.fillStyle = "rgba(232, 121, 249, 0.22)";
        ctx.fillRect(this.bossLockMinX, b.chargeY, this.bossLockMaxX - this.bossLockMinX, b.h);
        ctx.strokeStyle = "#e879f9";
        ctx.lineWidth = 2;
        ctx.strokeRect(this.bossLockMinX, b.chargeY, this.bossLockMaxX - this.bossLockMinX, b.h);
      }

      ctx.save();
      ctx.translate(cx, cy);

      // Massive aura glow
      const aura = ctx.createRadialGradient(0, 0, 16, 0, 0, 120);
      aura.addColorStop(0, "rgba(232, 121, 249, 0.42)");
      aura.addColorStop(0.55, "rgba(34, 211, 238, 0.16)");
      aura.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, 120, 0, Math.PI * 2);
      ctx.fill();

      ctx.scale(b.facing, 1);

      // Spectral wing-blades
      const flap = Math.sin(this.time * 4) * 10;
      ctx.fillStyle = "rgba(168, 85, 247, 0.55)";
      ctx.beginPath();
      ctx.moveTo(-12, -10);
      ctx.lineTo(-96, -54 + flap);
      ctx.lineTo(-68, 12 + flap);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "rgba(34, 211, 238, 0.55)";
      ctx.beginPath();
      ctx.moveTo(-8, -22);
      ctx.lineTo(-82, -74 - flap);
      ctx.lineTo(-42, -12);
      ctx.closePath();
      ctx.fill();

      // Obsidian Archon torso
      ctx.fillStyle = b.hitFlash > 0 ? "#ffffff" : "#120a2b";
      ctx.beginPath();
      ctx.moveTo(0, -48);
      ctx.lineTo(32, -20);
      ctx.lineTo(22, 42);
      ctx.lineTo(0, 56);
      ctx.lineTo(-24, 42);
      ctx.lineTo(-32, -20);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = b.state === "volley_tel" ? "#67f3ff" : "#e879f9";
      ctx.lineWidth = 3;
      ctx.stroke();

      // Crown horns & visor
      ctx.fillStyle = "#67f3ff";
      ctx.fillRect(6, -26, 16, 6);
      ctx.fillStyle = "#e879f9";
      ctx.beginPath();
      ctx.moveTo(-12, -44);
      ctx.lineTo(-24, -76);
      ctx.lineTo(0, -52);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(12, -44);
      ctx.lineTo(26, -78);
      ctx.lineTo(6, -50);
      ctx.fill();

      ctx.restore();
    }

    drawNinjaRibbon(nodes, baseWidth, colorCore, colorEdge) {
      if (!nodes || nodes.length < 2) return;
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (let i = 0; i < nodes.length - 1; i++) {
        const t = 1 - i / nodes.length;
        // Soft neon outer aura
        ctx.strokeStyle = colorEdge;
        ctx.globalAlpha = 0.55 * t + 0.15;
        ctx.lineWidth = baseWidth * t + 3.5;
        ctx.beginPath();
        ctx.moveTo(nodes[i].x, nodes[i].y);
        ctx.lineTo(nodes[i + 1].x, nodes[i + 1].y);
        ctx.stroke();

        // Crisp core ribbon
        ctx.strokeStyle = colorCore;
        ctx.globalAlpha = 0.9 * t + 0.1;
        ctx.lineWidth = Math.max(1.5, baseWidth * t);
        ctx.beginPath();
        ctx.moveTo(nodes[i].x, nodes[i].y);
        ctx.lineTo(nodes[i + 1].x, nodes[i + 1].y);
        ctx.stroke();
      }
      ctx.restore();
    }

    drawNinjaFigure(pose, opts = {}) {
      const ghost = !!opts.ghost;
      const hitFlash = !!opts.hitFlash;
      const accent = ghost ? opts.ghostColor : "#22d3ee";
      const accentAlt = ghost ? opts.ghostColor : "#c084fc";
      const armorDark = ghost ? opts.ghostColor : hitFlash ? "#fda4af" : "#120d26";
      const armorMid = ghost ? opts.ghostColor : hitFlash ? "#fecdd3" : "#1f193d";
      const armorLight = ghost ? opts.ghostColor : hitFlash ? "#ffffff" : "#312863";

      const drawLeg = (thighA, kneeA, isFront) => {
        ctx.save();
        ctx.translate(isFront ? 2 : -3, 0);
        ctx.rotate(thighA);
        // Thigh armor
        ctx.fillStyle = isFront ? armorMid : armorDark;
        ctx.beginPath();
        ctx.moveTo(-4.5, -1);
        ctx.lineTo(4.5, -1);
        ctx.lineTo(3.5, 13);
        ctx.lineTo(-3.5, 13);
        ctx.closePath();
        ctx.fill();
        if (!ghost && isFront) {
          ctx.strokeStyle = accent;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(3.5, 1);
          ctx.lineTo(2.8, 12);
          ctx.stroke();
        }
        // Knee joint & shin greave
        ctx.translate(0, 12.5);
        ctx.rotate(kneeA);
        ctx.fillStyle = isFront ? armorLight : armorMid;
        ctx.beginPath();
        ctx.moveTo(-3.8, -1);
        ctx.lineTo(3.8, -1);
        ctx.lineTo(3.2, 13);
        ctx.lineTo(-4.4, 13);
        ctx.closePath();
        ctx.fill();
        // Glowing knee guard
        if (!ghost) {
          ctx.fillStyle = isFront ? accent : accentAlt;
          ctx.fillRect(-1, -1.5, 4.5, 3);
        }
        // Cyber ninja boot
        ctx.fillStyle = ghost ? accent : "#0b081b";
        ctx.beginPath();
        ctx.moveTo(-4, 11);
        ctx.lineTo(3.5, 11);
        ctx.lineTo(8.5, 14.5);
        ctx.lineTo(-5, 14.5);
        ctx.closePath();
        ctx.fill();
        if (!ghost) {
          ctx.fillStyle = isFront ? accent : accentAlt;
          ctx.fillRect(-3.5, 13, 10, 1.8);
          // Heel thruster flare during dash
          if (pose.dashFlare > 0.25) {
            ctx.fillStyle = "rgba(103, 243, 255, 0.8)";
            ctx.beginPath();
            ctx.moveTo(-5, 12);
            ctx.lineTo(-5 - 26 * pose.dashFlare, 13);
            ctx.lineTo(-5, 15.5);
            ctx.closePath();
            ctx.fill();
          }
        }
        ctx.restore();
      };

      const drawArm = (shoulderA, elbowA, isFront) => {
        ctx.save();
        ctx.translate(isFront ? 2.5 : -2.5, -17);
        ctx.rotate(shoulderA);
        // Upper arm
        ctx.fillStyle = isFront ? armorMid : armorDark;
        ctx.beginPath();
        ctx.roundRect(-3.2, -2, 6.4, 13, 2.5);
        ctx.fill();
        // Forearm gauntlet
        ctx.translate(0, 10.5);
        ctx.rotate(elbowA);
        ctx.fillStyle = isFront ? armorLight : armorMid;
        ctx.beginPath();
        ctx.moveTo(-3, -1);
        ctx.lineTo(3, -1);
        ctx.lineTo(2.4, 11);
        ctx.lineTo(-2.6, 11);
        ctx.closePath();
        ctx.fill();
        if (!ghost && isFront) {
          ctx.strokeStyle = accent;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(2.5, 1);
          ctx.lineTo(2, 10);
          ctx.stroke();
        }
        // Hand grip
        ctx.fillStyle = ghost ? accent : "#090717";
        ctx.beginPath();
        ctx.arc(0, 11.5, 2.8, 0, Math.PI * 2);
        ctx.fill();

        // High-frequency neon katana on front arm
        if (isFront) {
          ctx.save();
          ctx.translate(0, 11.5);
          ctx.rotate(pose.swordAngle);
          // Handle grip
          if (!ghost) {
            ctx.fillStyle = "#16122e";
            ctx.fillRect(-10, -2, 11, 4);
            // Glowing tsuba guard
            ctx.fillStyle = accentAlt;
            ctx.fillRect(0.5, -5.5, 2.8, 11);
          }
          // Plasma blade aura
          ctx.strokeStyle = ghost ? accent : "rgba(34, 211, 238, 0.45)";
          ctx.lineWidth = ghost ? 3.5 : 8;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(3, 0);
          ctx.lineTo(44, -1.5);
          ctx.stroke();
          // Blade core
          ctx.fillStyle = ghost ? accent : "#e6fbff";
          ctx.beginPath();
          ctx.moveTo(3, -2.4);
          ctx.lineTo(40, -1.8);
          ctx.lineTo(48, -0.6);
          ctx.lineTo(39, 1.4);
          ctx.lineTo(3, 2);
          ctx.closePath();
          ctx.fill();
          if (!ghost) {
            // Secondary violet plasma spine
            ctx.strokeStyle = "#a855f7";
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(4, 1.2);
            ctx.lineTo(38, 0.7);
            ctx.stroke();
          }
          ctx.restore();
        }
        ctx.restore();
      };

      // Root hip pivot sits cleanly so boots touch y = 0 in standing stance
      ctx.save();
      ctx.translate(0, -26 + pose.hipY);
      if (pose.flipAngle) ctx.rotate(pose.flipAngle);

      // Back leg & back arm
      drawLeg(pose.lThigh, pose.lKnee, false);
      ctx.save();
      ctx.rotate(pose.torsoLean);
      drawArm(pose.lShoulder, pose.lElbow, false);

      // Back jetpack / cyber scabbard core
      if (!ghost) {
        ctx.fillStyle = "#110d24";
        ctx.beginPath();
        ctx.moveTo(-10, -18);
        ctx.lineTo(-4, -19);
        ctx.lineTo(-5, -3);
        ctx.lineTo(-11, -5);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = accentAlt;
        ctx.fillRect(-10.5, -14, 2, 7);
        // Back dash thruster burst
        if (pose.dashFlare > 0.2) {
          const flareLen = 28 + Math.random() * 14;
          const grad = ctx.createLinearGradient(-10, -12, -10 - flareLen, -12);
          grad.addColorStop(0, "rgba(103, 243, 255, 0.95)");
          grad.addColorStop(0.5, "rgba(168, 85, 247, 0.55)");
          grad.addColorStop(1, "rgba(0, 0, 0, 0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(-10, -17);
          ctx.lineTo(-10 - flareLen * pose.dashFlare, -11);
          ctx.lineTo(-10, -5);
          ctx.closePath();
          ctx.fill();
        }
      }

      // Tapered cyber-ninja torso
      ctx.fillStyle = armorMid;
      ctx.beginPath();
      ctx.moveTo(-6, 1);
      ctx.lineTo(6.5, 1);
      ctx.lineTo(9.5, -19);
      ctx.lineTo(-8.5, -19);
      ctx.closePath();
      ctx.fill();
      if (!ghost) {
        ctx.strokeStyle = "rgba(34, 211, 238, 0.55)";
        ctx.lineWidth = 1.2;
        ctx.stroke();
        // Glowing waist belt core
        ctx.fillStyle = "#0b081b";
        ctx.fillRect(-6.5, -2.5, 13.5, 4);
        ctx.fillStyle = accentAlt;
        ctx.fillRect(-1.5, -2, 5, 3);
        // Chest reactor emblem
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.moveTo(2, -14);
        ctx.lineTo(6.5, -11.5);
        ctx.lineTo(2, -9);
        ctx.lineTo(-1, -11.5);
        ctx.closePath();
        ctx.fill();
      }

      // Shoulder pauldron
      ctx.fillStyle = armorLight;
      ctx.beginPath();
      ctx.moveTo(-8, -20.5);
      ctx.lineTo(8, -21);
      ctx.lineTo(10, -14);
      ctx.lineTo(-7, -15);
      ctx.closePath();
      ctx.fill();
      if (!ghost) {
        // High tech collar
        ctx.fillStyle = accent;
        ctx.fillRect(-5, -21.5, 11, 2.2);
      }

      // Futuristic Ninja Head & Visor
      ctx.save();
      ctx.translate(1, -24);
      ctx.rotate(pose.headTilt);

      // Sleek helmet shell
      ctx.fillStyle = armorDark;
      ctx.beginPath();
      ctx.moveTo(-8.5, 1);
      ctx.lineTo(-9, -7.5);
      ctx.lineTo(-1.5, -12.5);
      ctx.lineTo(7.5, -9.5);
      ctx.lineTo(9.5, -2.5);
      ctx.lineTo(6, 3);
      ctx.lineTo(-5, 3.5);
      ctx.closePath();
      ctx.fill();

      if (!ghost) {
        ctx.strokeStyle = "rgba(168, 85, 247, 0.72)";
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Angled cyber ear-fin / antenna
        ctx.fillStyle = armorLight;
        ctx.beginPath();
        ctx.moveTo(-4, -9.5);
        ctx.lineTo(-12.5, -16);
        ctx.lineTo(-7.5, -6.5);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = accentAlt;
        ctx.beginPath();
        ctx.moveTo(-6, -9);
        ctx.lineTo(-12, -15);
        ctx.lineTo(-7.5, -7.5);
        ctx.closePath();
        ctx.fill();

        // Glowing razor-thin visor strip (pulses softly!)
        const vPulse = 0.8 + Math.sin(this.time * 6) * 0.2;
        ctx.fillStyle = `rgba(103, 243, 255, ${vPulse})`;
        ctx.beginPath();
        ctx.moveTo(-1, -5.8);
        ctx.lineTo(9.2, -4.6);
        ctx.lineTo(8.5, -1.6);
        ctx.lineTo(-0.5, -2.6);
        ctx.closePath();
        ctx.fill();
        // Visor highlight
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(1.5, -4.6, 5.5, 1.2);
      }

      ctx.restore(); // head
      ctx.restore(); // torso lean

      // Front leg & front sword arm rendered cleanly over body
      drawLeg(pose.rThigh, pose.rKnee, true);
      ctx.save();
      ctx.rotate(pose.torsoLean);
      drawArm(pose.rShoulder, pose.rElbow, true);
      ctx.restore();

      ctx.restore(); // hip root
    }

    drawPlayer() {
      const p = this.player;
      const blink = p.invuln > 0 && Math.floor(this.time * 18) % 2 === 0;

      // Dual flowing neon energy scarf ribbons behind ninja
      this.drawNinjaRibbon(p.cape2, 6, "#a855f7", "rgba(232, 121, 249, 0.5)");
      this.drawNinjaRibbon(p.cape, 9, "#22d3ee", "rgba(59, 130, 246, 0.55)");

      ctx.save();
      ctx.translate(p.x + p.w * 0.5, p.y + p.h);
      if (blink) ctx.globalAlpha = 0.45;

      // Ground contact shadow (shrinks naturally as ninja jumps higher!)
      if (p.onGround) {
        ctx.fillStyle = "rgba(0, 0, 0, 0.52)";
        ctx.beginPath();
        ctx.ellipse(0, 1, 20 * p.squashX, 5.5, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Subtle dash horizontal speed streaks
      if (p.dashTime > 0) {
        ctx.save();
        ctx.scale(p.facing, 1);
        ctx.strokeStyle = "rgba(103, 243, 255, 0.7)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-18, -38);
        ctx.lineTo(-78, -38);
        ctx.moveTo(-10, -22);
        ctx.lineTo(-92, -22);
        ctx.moveTo(-24, -10);
        ctx.lineTo(-68, -10);
        ctx.stroke();
        ctx.restore();
      }

      ctx.scale(p.facing * p.squashX, p.squashY);
      this.drawNinjaFigure(p.pose, { ghost: false, hitFlash: p.hitFlash > 0 });
      ctx.restore();
    }

    drawSlashArcs() {
      for (const s of this.slashArcs) {
        const t = s.life / s.maxLife;
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.scale(s.facing, 1);
        ctx.globalAlpha = t;
        const col = s.step === 2 ? "#e879f9" : s.step === 1 ? "#a855f7" : "#22d3ee";
        ctx.strokeStyle = col;
        ctx.lineWidth = (s.step === 2 ? 22 : 15) * t;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(-8, 0, s.radius, s.step === 1 ? -1.1 : -0.95, s.step === 1 ? 0.75 : 0.95);
        ctx.stroke();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 4 * t;
        ctx.stroke();
        ctx.restore();
      }
    }

    drawProjectiles() {
      for (const pr of this.projectiles) {
        const col = pr.deflected ? "#22d3ee" : "#e879f9";
        const g = ctx.createRadialGradient(pr.x, pr.y, 1, pr.x, pr.y, 20);
        g.addColorStop(0, col);
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(pr.x, pr.y, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(pr.x, pr.y, pr.r * 0.65, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    drawNovaLines() {
      for (const nl of this.novaLines) {
        const t = nl.life / nl.maxLife;
        ctx.save();
        ctx.globalAlpha = t;
        ctx.strokeStyle = nl.c;
        ctx.lineWidth = 8 * t;
        ctx.beginPath();
        ctx.moveTo(nl.x1, nl.y1);
        ctx.lineTo(nl.x2, nl.y2);
        ctx.stroke();
        ctx.restore();
      }
    }

    drawRings() {
      for (const r of this.rings) {
        const t = 1 - r.life / r.maxLife;
        ctx.save();
        ctx.globalAlpha = 1 - t;
        ctx.strokeStyle = r.color;
        ctx.lineWidth = r.width * (1 - t * 0.65);
        ctx.beginPath();
        ctx.arc(r.x, r.y, lerp(r.r0, r.r1, 1 - Math.pow(1 - t, 3)), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    drawParticles() {
      for (const pt of this.particles) {
        const a = pt.life / pt.maxLife;
        ctx.globalAlpha = a;
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size * a + 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    drawPopups() {
      ctx.save();
      ctx.textAlign = "center";
      for (const pp of this.popups) {
        ctx.globalAlpha = clamp((pp.life / pp.maxLife) * 1.4, 0, 1);
        ctx.font = `800 ${pp.size}px Georgia, serif`;
        ctx.fillStyle = "rgba(0,0,0,0.72)";
        ctx.fillText(pp.text, pp.x + 1, pp.y + 1.5);
        ctx.fillStyle = pp.color;
        ctx.fillText(pp.text, pp.x, pp.y);
      }
      ctx.restore();
    }

    drawEmbers() {
      // Slanted cyberpunk rain streaks across glowing neon atmosphere
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineWidth = 1.2;
      for (const r of this.rain) {
        ctx.globalAlpha = r.a;
        ctx.strokeStyle = r.c;
        ctx.beginPath();
        ctx.moveTo(r.x, r.y);
        ctx.lineTo(r.x - r.len * 0.24, r.y + r.len);
        ctx.stroke();
      }
      ctx.restore();

      // Rising neon plasma embers
      for (const e of this.embers) {
        ctx.globalAlpha = e.a;
        ctx.fillStyle = e.c;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.s, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    drawForegroundParallax() {
      // Fast-moving dark silhouette struts across lower edge (1.28x parallax)
      const fgP = this.camX * 1.28;
      const fgStep = 980;
      const fgStart = Math.floor(fgP / fgStep) * fgStep - fgStep;
      ctx.save();
      for (let x = fgStart; x < fgP + this.viewW + fgStep; x += fgStep) {
        const sx = x - fgP;
        ctx.fillStyle = "rgba(4, 2, 12, 0.72)";
        ctx.beginPath();
        ctx.moveTo(sx, WORLD_H);
        ctx.lineTo(sx + 18, WORLD_H - 96);
        ctx.lineTo(sx + 48, WORLD_H - 96);
        ctx.lineTo(sx + 66, WORLD_H);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "rgba(34, 211, 238, 0.25)";
        ctx.fillRect(sx + 28, WORLD_H - 86, 3, 70);
      }
      ctx.restore();
    }

    drawVignette() {
      const v = ctx.createRadialGradient(this.viewW * 0.5, WORLD_H * 0.48, WORLD_H * 0.34, this.viewW * 0.5, WORLD_H * 0.5, this.viewW * 0.72);
      v.addColorStop(0, "rgba(0,0,0,0)");
      v.addColorStop(1, "rgba(4, 2, 12, 0.52)");
      ctx.fillStyle = v;
      ctx.fillRect(0, 0, this.viewW, WORLD_H);
    }
  }

  window.bladeDashAstral = new BladeDashAstral();
})();
