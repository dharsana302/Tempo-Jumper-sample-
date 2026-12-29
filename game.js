// Tempo Jumper — Colourful 2D Rhythm Platformer
(() => {
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');

  // UI Elements
  const hud = document.getElementById('hud');
  const beatBar = document.getElementById('beat-bar');
  const startScreen = document.getElementById('start-screen');
  const pauseScreen = document.getElementById('pause-screen');
  const victoryScreen = document.getElementById('victory-screen');
  const gameoverScreen = document.getElementById('gameover-screen');

  const scoreVal = document.getElementById('score-val');
  const bestVal = document.getElementById('best-val');
  const energyFill = document.getElementById('energy-fill');
  const energyNum = document.getElementById('energy-num');
  const comboWrap = document.getElementById('combo-wrap');
  const comboVal = document.getElementById('combo-val');
  const multVal = document.getElementById('mult-val');
  const judgmentEl = document.getElementById('judgment');
  const bpmVal = document.getElementById('bpm-val');
  const bpmDot = document.getElementById('bpm-dot');
  const beatRing = document.getElementById('beat-ring');
  const beatPulseLeft = document.querySelector('.beat-pulse-left');
  const beatPulseRight = document.querySelector('.beat-pulse-right');

  const trackButtons = Array.from(document.querySelectorAll('.track-btn'));
  const startBtn = document.getElementById('start-btn');
  const pauseBtn = document.getElementById('pause-btn');
  const resumeBtn = document.getElementById('resume-btn');
  const restartPauseBtn = document.getElementById('restart-pause-btn');
  const menuPauseBtn = document.getElementById('menu-pause-btn');
  const retryBtn = document.getElementById('retry-btn');
  const menuBtn = document.getElementById('menu-btn');
  const nextLevelBtn = document.getElementById('next-level-btn');
  const vicMenuBtn = document.getElementById('vic-menu-btn');
  const muteBtn = document.getElementById('mute-btn');

  const victoryMsg = document.getElementById('victory-msg');
  const victoryScore = document.getElementById('victory-score');
  const vicBest = document.getElementById('vic-best');
  const vicCombo = document.getElementById('vic-combo');
  const vicPerfects = document.getElementById('vic-perfects');
  const vicOrbs = document.getElementById('vic-orbs');

  const goScore = document.getElementById('gameover-score');
  const goBest = document.getElementById('go-best');
  const goCombo = document.getElementById('go-combo');
  const goPerfects = document.getElementById('go-perfects');
  const goOrbs = document.getElementById('go-orbs');

  const audio = new window.RhythmAudio();

  // Track themes with colourful palettes
  const TRACKS = [
    {
      name: 'Neon Sunrise',
      bpm: 110,
      speed: 350,
      skyTop: '#24144c',
      skyMid: '#72286f',
      skyBottom: '#ff7b54',
      sunColor: '#ffd166',
      mountain1: '#3a1c5e',
      mountain2: '#23133d',
      platformColors: ['#06d6a0', '#4cc9f0', '#ffd166', '#ff6b6b'],
      playerColor: '#ffd166',
      playerAccent: '#ff4fd8',
      orbColor: '#4cc9f0',
      hazardColor: '#ff3864',
      eqColors: ['#ffd166', '#ff6b6b', '#4cc9f0', '#06d6a0']
    },
    {
      name: 'Electric Jungle',
      bpm: 128,
      speed: 410,
      skyTop: '#0b2239',
      skyMid: '#144b52',
      skyBottom: '#00c49a',
      sunColor: '#9ef01a',
      mountain1: '#0e3744',
      mountain2: '#07222c',
      platformColors: ['#00e5a3', '#9ef01a', '#00bbf9', '#9b5de5'],
      playerColor: '#9ef01a',
      playerAccent: '#00bbf9',
      orbColor: '#ffd166',
      hazardColor: '#ff477e',
      eqColors: ['#00e5a3', '#9ef01a', '#00bbf9', '#fee440']
    },
    {
      name: 'Hyper Pulse',
      bpm: 146,
      speed: 470,
      skyTop: '#160936',
      skyMid: '#480ca8',
      skyBottom: '#f72585',
      sunColor: '#4cc9f0',
      mountain1: '#2a0c58',
      mountain2: '#14052f',
      platformColors: ['#ff4fd8', '#4cc9f0', '#fee440', '#7209b7'],
      playerColor: '#4cc9f0',
      playerAccent: '#fee440',
      orbColor: '#fee440',
      hazardColor: '#ff2a6d',
      eqColors: ['#ff4fd8', '#4cc9f0', '#fee440', '#00f5d4']
    },
    {
      name: 'Candy Prism',
      bpm: 156,
      speed: 495,
      skyTop: '#240046',
      skyMid: '#7b2cbf',
      skyBottom: '#ff85a1',
      sunColor: '#72efdd',
      mountain1: '#3c096c',
      mountain2: '#1b0036',
      platformColors: ['#72efdd', '#ff85a1', '#fee440', '#c77dff'],
      playerColor: '#fee440',
      playerAccent: '#72efdd',
      orbColor: '#ff85a1',
      hazardColor: '#ff006e',
      eqColors: ['#72efdd', '#ff85a1', '#fee440', '#c77dff']
    }
  ];

  // State
  let selectedTrack = 0;
  let state = 'menu'; // 'menu' | 'playing' | 'paused' | 'gameover'
  let width = 1280;
  let height = 720;
  let dpr = 1;

  let score = 0;
  let bestScore = parseInt(localStorage.getItem('tempo_jumper_best') || '0', 10);
  let combo = 0;
  let maxCombo = 0;
  let perfects = 0;
  let orbsCollected = 0;
  let energy = 100;
  const MAX_ENERGY = 100;
  const SWITCH_COST = 35;
  const ORB_ENERGY = 20;

  let elapsedTime = 0;
  let lastFrameTime = 0;
  let beatTimer = 0;
  let beatNumber = 0;
  let beatPulse = 0; // 1 on beat, decays to 0
  let currentBpm = 110;
  let currentSpeed = 350;
  let platformSpeedMult = 1;
  let lastRhythmMode = -1;
  let shakeTime = 0;
  let shakeStrength = 0;
  let judgmentTimer = 0;

  // Player
  const player = {
    x: 200,
    y: 0,
    vx: 0,
    vy: 0,
    size: 46,
    rotation: 0,
    grounded: false,
    jumpsLeft: 2,
    coyoteTime: 0,
    jumpBuffer: 0,
    squashX: 1,
    squashY: 1,
    runPhase: 0,
    landAnim: 0,
    doubleFlip: 0,
    blinkTimer: 2.2,
    isBlinking: false,
    scarf: [],
    trail: []
  };

  // Input state for left/right movement
  const keys = {
    left: false,
    right: false
  };

  // World entities
  let platforms = [];
  let spikes = [];
  let orbs = [];
  let pads = [];
  let switches = [];
  let switchStates = {};
  let particles = [];
  let shockwaves = [];
  let eqBars = [];
  let stars = [];
  let worldX = 0;
  let nextSpawnX = 0;
  let lastPlatY = 0;

  const GRAVITY = 2100;
  const JUMP_FORCE = -740;
  const DOUBLE_JUMP_FORCE = -660;
  const BOUNCE_FORCE = -1020;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    player.x = Math.min(Math.max(width * 0.2, 110), 260);
    initStars();
  }

  function initStars() {
    stars = [];
    for (let i = 0; i < 65; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height * 0.65,
        r: Math.random() * 2 + 0.8,
        speed: Math.random() * 14 + 6,
        twinkle: Math.random() * Math.PI * 2
      });
    }
    eqBars = [];
    const barCount = 28;
    for (let i = 0; i < barCount; i++) {
      eqBars.push({
        height: 30 + Math.random() * 60,
        target: 40 + Math.random() * 80
      });
    }
  }

  function getTrack() {
    return TRACKS[selectedTrack];
  }

  function resetGame() {
    const track = getTrack();
    score = 0;
    combo = 0;
    maxCombo = 0;
    perfects = 0;
    orbsCollected = 0;
    energy = MAX_ENERGY;
    elapsedTime = 0;
    beatTimer = 0;
    beatNumber = 0;
    beatPulse = 1;
    currentBpm = track.bpm;
    currentSpeed = track.speed;
    platformSpeedMult = 1;
    lastRhythmMode = 0;
    shakeTime = 0;
    judgmentTimer = 0;
    worldX = 0;

    platforms = [];
    spikes = [];
    orbs = [];
    pads = [];
    switches = [];
    switchStates = { A: false };
    particles = [];
    shockwaves = [];

    const groundY = height * 0.72;
    lastPlatY = groundY;

    // Starting wide runway platform (steady, no movement)
    platforms.push({
      x: -100,
      y: groundY,
      w: 620,
      h: 44,
      color: track.platformColors[0],
      pulseOffset: 0,
      beatParity: 0,
      moveAmp: 0,
      swayAmp: 0,
      visited: true
    });

    // Welcome orbs on runway
    for (let i = 0; i < 3; i++) {
      orbs.push({
        x: 310 + i * 95,
        y: groundY - 58,
        r: 13,
        collected: false,
        phase: i * 0.8
      });
    }

    // Gentle, slowly moving tutorial platforms to teach the rhythm mechanic
    const tutPlatforms = [
      { x: 630, y: groundY - 10, w: 220, moveAmp: 12, swayAmp: 0, parity: 0, speedScale: 0.5, tag: '½× SLOW' },
      { x: 950, y: groundY - 45, w: 210, moveAmp: 16, swayAmp: 0, parity: 1, speedScale: 0.5, tag: '½× STEP' },
      { x: 1265, y: groundY - 70, w: 205, moveAmp: 14, swayAmp: 14, parity: 0, speedScale: 0.5, tag: '½× SWAY' }
    ];
    tutPlatforms.forEach((tp, idx) => {
      platforms.push({
        x: tp.x,
        y: tp.y,
        w: tp.w,
        h: 36,
        color: track.platformColors[(idx + 1) % track.platformColors.length],
        pulseOffset: 0,
        beatParity: tp.parity,
        moveAmp: tp.moveAmp,
        swayAmp: tp.swayAmp,
        speedScale: tp.speedScale,
        rhythmTag: tp.tag,
        challengeMsg: idx === 0 ? 'TUTORIAL: RIDE THE ½× BEAT' : null
      });
      orbs.push({
        x: tp.x + tp.w * 0.5,
        y: tp.y - 60,
        r: 13,
        collected: false,
        phase: idx * 0.9
      });
    });

    // Guided Challenge sequence: rhythm-changing platforms (½× -> 1× -> 2×)
    const challenges = [
      { x: 1580, y: groundY - 55, w: 195, moveAmp: 22, swayAmp: 0, parity: 0, speedScale: 1, tag: '1× ON-BEAT', msg: 'CHALLENGE 1: 1× ON-BEAT!' },
      { x: 1885, y: groundY - 95, w: 185, moveAmp: 26, swayAmp: 0, parity: 1, speedScale: 1, tag: '1× ALT', msg: null },
      { x: 2180, y: groundY - 65, w: 190, moveAmp: 18, swayAmp: 26, parity: 0, speedScale: 0.75, tag: '¾× SWAY', msg: 'CHALLENGE 2: HIT SWITCH [A]!', hasSwitch: 'A' },
      { x: 2495, y: groundY - 105, w: 185, moveAmp: 20, swayAmp: 0, parity: 1, speedScale: 2, tag: 'SWITCH [A]', msg: null, switchGroup: 'A' },
      { x: 2790, y: groundY - 75, w: 195, moveAmp: 22, swayAmp: 18, parity: 0, speedScale: 2, tag: '2× ALT BLINK', msg: null, blinkGroup: 1 }
    ];
    challenges.forEach((ch, idx) => {
      platforms.push({
        x: ch.x,
        y: ch.y,
        w: ch.w,
        h: 34,
        color: ch.switchGroup ? '#00f5d4' : (ch.speedScale >= 2 ? '#ff4fd8' : track.platformColors[(idx + 2) % track.platformColors.length]),
        pulseOffset: 0,
        beatParity: ch.parity,
        moveAmp: ch.moveAmp,
        swayAmp: ch.swayAmp,
        speedScale: ch.speedScale,
        blinkGroup: ch.blinkGroup,
        switchGroup: ch.switchGroup,
        rhythmTag: ch.tag,
        challengeMsg: ch.msg
      });
      if (ch.hasSwitch) {
        switches.push({
          x: ch.x + ch.w * 0.5,
          y: ch.y,
          group: ch.hasSwitch,
          cooldown: 0,
          plat: platforms[platforms.length - 1]
        });
      }
      orbs.push({
        x: ch.x + ch.w * 0.5,
        y: ch.y - 62,
        r: 13,
        collected: false,
        phase: idx * 0.7
      });
    });

    // Additional Tempo Gauntlet sequence before the Finish Platform (changing tempo + mixed mechanics)
    let finishX = 3090;
    const gauntletStart = selectedTrack >= 2 ? 3095 : 3090;
    const gauntlet = [
      { x: gauntletStart, y: groundY - 105, w: 175, moveAmp: 18, swayAmp: 20, parity: 0, speedScale: 0.5, tag: '½× CALM', msg: 'TEMPO GAUNTLET: ½× → 2.5×!' },
      { x: gauntletStart + 270, y: groundY - 135, w: 165, moveAmp: 22, swayAmp: 28, parity: 1, speedScale: 1, tag: '1× SWAY', msg: null },
      { x: gauntletStart + 545, y: groundY - 90, w: 160, moveAmp: 16, swayAmp: 0, parity: 0, speedScale: 1.5, crumbleDuration: 1.15, tag: '1.5× TEMP!', msg: 'FAST TEMP! KEEP MOVING!' },
      { x: gauntletStart + 810, y: groundY - 140, w: 170, moveAmp: 20, swayAmp: 0, parity: 1, speedScale: 2, blinkGroup: 0, tag: '2× BLINK', msg: null },
      { x: gauntletStart + 1085, y: groundY - 100, w: 175, moveAmp: 24, swayAmp: 26, parity: 0, speedScale: 2.5, tag: '2.5× HYPER', msg: 'FINAL PUSH: 2.5× HYPER!' }
    ];
    gauntlet.forEach((gt, idx) => {
      platforms.push({
        x: gt.x,
        y: gt.y,
        w: gt.w,
        h: 32,
        color: gt.crumbleDuration ? '#ff9e00' : (gt.speedScale >= 2 ? '#ff4fd8' : (gt.speedScale <= 0.5 ? '#4cc9f0' : '#06d6a0')),
        pulseOffset: 0,
        beatParity: gt.parity,
        moveAmp: gt.moveAmp,
        swayAmp: gt.swayAmp,
        speedScale: gt.speedScale,
        blinkGroup: gt.blinkGroup,
        crumbleDuration: gt.crumbleDuration,
        rhythmTag: gt.tag,
        challengeMsg: gt.msg
      });
      orbs.push({
        x: gt.x + gt.w * 0.5,
        y: gt.y - 60,
        r: 13,
        collected: false,
        phase: idx * 0.65
      });
    });
    finishX = gauntletStart + 1370;

    // Finish Platform right after the Tempo Gauntlet
    const finishY = groundY - 65;
    platforms.push({
      x: finishX,
      y: finishY,
      w: 360,
      h: 44,
      color: '#ffd166',
      pulseOffset: 0,
      beatParity: 0,
      moveAmp: 0,
      swayAmp: 0,
      isFinish: true,
      rhythmTag: '★ FINISH ★'
    });

    nextSpawnX = finishX + 460;
    lastPlatY = finishY;
    while (nextSpawnX < width + 1200) {
      spawnChunk();
    }

    player.x = Math.min(Math.max(width * 0.22, 110), 260);
    player.y = groundY - player.size;
    player.vx = 0;
    player.vy = 0;
    keys.left = false;
    keys.right = false;
    player.rotation = 0;
    player.grounded = true;
    player.jumpsLeft = 2;
    player.coyoteTime = 0.1;
    player.jumpBuffer = 0;
    player.squashX = 1;
    player.squashY = 1;
    player.runPhase = 0;
    player.landAnim = 0;
    player.doubleFlip = 0;
    player.blinkTimer = 2.2;
    player.isBlinking = false;
    player.scarf = [];
    for (let i = 0; i < 6; i++) {
      player.scarf.push({ x: player.x - i * 8, y: player.y + 18 });
    }
    player.trail = [];

    bpmVal.textContent = track.bpm;
    bestVal.textContent = bestScore;
    updateHUD();
    judgmentEl.textContent = '';

    audio.init();
    audio.reset(selectedTrack, track.bpm);
    audio.playBeat(0);
  }

  function spawnChunk() {
    const track = getTrack();
    const beatDur = 60 / track.bpm;
    const beatDist = track.speed * beatDur;

    const minY = height * 0.36;
    const maxY = height * 0.78;

    const pattern = Math.random();
    const color = track.platformColors[Math.floor(Math.random() * track.platformColors.length)];

    // Gap scaled to track speed so it's always jumpable
    const gap = Math.max(95, Math.min(200, beatDist * (0.45 + Math.random() * 0.32)));
    const x = nextSpawnX + gap;

    let y = lastPlatY + (Math.random() - 0.48) * 140;
    y = Math.max(minY, Math.min(maxY, y));

    if (pattern < 0.28) {
      // Standard platform with optional spike in the middle + arc of orbs
      const w = 260 + Math.random() * 190;
      platforms.push({ x, y, w, h: 38, color, pulseOffset: 0, beatParity: 0, moveAmp: 10, swayAmp: 0 });

      if (w > 310 && Math.random() < 0.7) {
        const sx = x + w * 0.52;
        spikes.push({ x: sx, y, size: 30 });
        orbs.push({ x: sx, y: y - 92, r: 13, collected: false, phase: Math.random() * 6 });
      } else {
        orbs.push({ x: x + w * 0.5, y: y - 55, r: 13, collected: false, phase: Math.random() * 6 });
      }

      lastPlatY = y;
      nextSpawnX = x + w;
    } else if (pattern < 0.54) {
      // Stepping rhythm platforms
      const count = 2 + Math.floor(Math.random() * 2);
      let cx = x;
      let cy = y;
      for (let i = 0; i < count; i++) {
        const pw = 140 + Math.random() * 55;
        const pColor = track.platformColors[(i + selectedTrack) % track.platformColors.length];
        platforms.push({ x: cx, y: cy, w: pw, h: 36, color: pColor, pulseOffset: 0, beatParity: i % 2, moveAmp: 22, swayAmp: 0 });
        orbs.push({ x: cx + pw * 0.5, y: cy - 58, r: 13, collected: false, phase: i * 0.9 });
        cx += pw + Math.max(95, beatDist * 0.5);
        cy = Math.max(minY, Math.min(maxY, cy + (Math.random() - 0.5) * 95));
      }
      lastPlatY = cy;
      nextSpawnX = cx - beatDist * 0.45;
    } else if (pattern < 0.72) {
      // Multi-tier floating platforms (lower + upper parallel routes)
      const lowY = Math.min(maxY, height * 0.76);
      const midY = Math.max(minY + 40, lowY - 135 - Math.random() * 35);
      const lowW = 200 + Math.random() * 110;
      const highW = 150 + Math.random() * 90;
      const highOffset = 70 + Math.random() * 60;

      platforms.push({ x, y: lowY, w: lowW, h: 32, color, pulseOffset: 0, beatParity: 0, moveAmp: 14, swayAmp: 0 });
      orbs.push({ x: x + lowW * 0.5, y: lowY - 52, r: 13, collected: false, phase: 0.4 });

      const hColor = track.platformColors[(selectedTrack + 2) % track.platformColors.length];
      platforms.push({ x: x + highOffset, y: midY, w: highW, h: 28, color: hColor, pulseOffset: 0, beatParity: 1, moveAmp: 24, swayAmp: 22 });
      orbs.push({ x: x + highOffset + highW * 0.35, y: midY - 50, r: 13, collected: false, phase: 1.1 });
      orbs.push({ x: x + highOffset + highW * 0.72, y: midY - 50, r: 13, collected: false, phase: 1.9 });

      // Follow-up floating island (temporary disappearing platform!)
      const fX = x + Math.max(lowW, highOffset + highW) + 95 + Math.random() * 75;
      const fY = Math.max(minY, Math.min(maxY, (lowY + midY) * 0.5 + (Math.random() - 0.5) * 90));
      const fW = 145 + Math.random() * 70;
      platforms.push({
        x: fX,
        y: fY,
        w: fW,
        h: 30,
        color: '#ff9e00',
        pulseOffset: 0.5,
        beatParity: 1,
        moveAmp: 12,
        swayAmp: 0,
        crumbleDuration: 1.15,
        rhythmTag: 'TEMP!'
      });
      orbs.push({ x: fX + fW * 0.5, y: fY - 55, r: 13, collected: false, phase: 2.5 });

      lastPlatY = fY;
      nextSpawnX = fX + fW;
    } else if (pattern < 0.88) {
      // Bounce pad launch to elevated floating platform cluster
      const lowY = Math.min(maxY, height * 0.74);
      const padPlatW = 180;
      platforms.push({ x, y: lowY, w: padPlatW, h: 34, color, pulseOffset: 0 });
      pads.push({ x: x + padPlatW - 64, y: lowY, w: 50, h: 14, bounceAnim: 0 });

      const highX = x + padPlatW + 155 + Math.random() * 55;
      const highY = Math.max(minY, lowY - 155 - Math.random() * 35);
      const highW = 175 + Math.random() * 110;
      const hColor = track.platformColors[(selectedTrack + 2) % track.platformColors.length];
      platforms.push({ x: highX, y: highY, w: highW, h: 30, color: hColor, pulseOffset: 1 });

      // Secondary lower floating safety platform underneath
      const subW = 130;
      const subX = highX + 35 + Math.random() * 40;
      const subY = Math.min(maxY, lowY - 10 + Math.random() * 25);
      platforms.push({ x: subX, y: subY, w: subW, h: 28, color: track.platformColors[3 % track.platformColors.length], pulseOffset: 2.4 });

      // Arc orbs between bounce pad and high platform
      for (let i = 0; i < 3; i++) {
        const t = (i + 1) / 4;
        orbs.push({
          x: x + padPlatW - 39 + (highX + 40 - (x + padPlatW - 39)) * t,
          y: lowY - 60 - Math.sin(t * Math.PI) * 185,
          r: 13,
          collected: false,
          phase: i * 0.5
        });
      }

      lastPlatY = highY;
      nextSpawnX = highX + highW;
    } else {
      // Long colourful highway with double rhythm spikes
      const w = 480 + Math.random() * 180;
      platforms.push({ x, y, w, h: 40, color, pulseOffset: 0.4 });
      spikes.push({ x: x + w * 0.34, y, size: 28 });
      spikes.push({ x: x + w * 0.72, y, size: 28 });
      orbs.push({ x: x + w * 0.34, y: y - 92, r: 13, collected: false, phase: 0 });
      orbs.push({ x: x + w * 0.53, y: y - 55, r: 13, collected: false, phase: 1.2 });
      orbs.push({ x: x + w * 0.72, y: y - 92, r: 13, collected: false, phase: 2.4 });
      lastPlatY = y;
      nextSpawnX = x + w;
    }
  }

  function getMultiplier() {
    return 1 + Math.min(4, Math.floor(combo / 5));
  }

  function showJudgment(text, color) {
    judgmentEl.textContent = text;
    judgmentEl.style.color = color;
    judgmentEl.style.transform = 'scale(1.22)';
    judgmentTimer = 0.55;
  }

  function spawnParticles(x, y, color, count = 12, speed = 260) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const spd = (0.35 + Math.random() * 0.85) * speed;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 60,
        r: 3 + Math.random() * 4.5,
        color,
        life: 0.38 + Math.random() * 0.32,
        maxLife: 0.7
      });
    }
  }

  function spawnShockwave(x, y, color, maxR = 90) {
    shockwaves.push({ x, y, r: 12, maxR, color, alpha: 0.9 });
  }

  function evaluateBeatTiming() {
    const track = getTrack();
    const beatDur = 60 / track.bpm;
    const distToBeat = Math.min(beatTimer, beatDur - beatTimer);
    const ratio = distToBeat / (beatDur * 0.5); // 0 = exact beat, 1 = exact off-beat

    if (ratio < 0.24) {
      // PERFECT! Restores energy for switches
      combo++;
      perfects++;
      maxCombo = Math.max(maxCombo, combo);
      energy = Math.min(MAX_ENERGY, energy + 12);
      const pts = 100 * getMultiplier();
      score += pts;
      showJudgment('PERFECT! +' + pts + '  +12%⚡', '#ffd166');
      spawnShockwave(player.x + player.size / 2, player.y + player.size / 2, '#ffd166', 110);
      spawnParticles(player.x + player.size / 2, player.y + player.size, '#ffd166', 14, 280);
      audio.playPerfect();
    } else if (ratio < 0.44) {
      // GREAT! Restores a bit of energy
      combo++;
      maxCombo = Math.max(maxCombo, combo);
      energy = Math.min(MAX_ENERGY, energy + 6);
      const pts = 50 * getMultiplier();
      score += pts;
      showJudgment('GREAT! +' + pts + '  +6%⚡', '#06d6a0');
      spawnShockwave(player.x + player.size / 2, player.y + player.size / 2, '#06d6a0', 80);
      spawnParticles(player.x + player.size / 2, player.y + player.size, '#06d6a0', 9, 210);
    } else {
      // Neutral jump (doesn't break combo immediately if small, just no bonus)
      spawnParticles(player.x + player.size / 2, player.y + player.size, '#ffffff', 6, 140);
    }
    updateHUD();
  }

  function performJump() {
    if (player.grounded || player.coyoteTime > 0) {
      player.vy = JUMP_FORCE;
      player.grounded = false;
      player.coyoteTime = 0;
      player.jumpsLeft = 1;
      player.squashX = 0.72;
      player.squashY = 1.32;
      audio.playJump(false);
      evaluateBeatTiming();
      return true;
    } else if (player.jumpsLeft > 0) {
      player.vy = DOUBLE_JUMP_FORCE;
      player.jumpsLeft--;
      player.squashX = 0.72;
      player.squashY = 1.32;
      player.doubleFlip = 1;
      audio.playJump(true);
      spawnShockwave(player.x + player.size / 2, player.y + player.size / 2, getTrack().playerAccent, 76);
      evaluateBeatTiming();
      return true;
    }
    return false;
  }

  function triggerJumpInput() {
    if (state === 'menu') return;
    if (state === 'gameover') {
      startGame();
      return;
    }
    if (state !== 'playing') return;

    if (!performJump()) {
      player.jumpBuffer = 0.14;
    }
  }

  function updateHUD() {
    scoreVal.textContent = score;
    if (score > bestScore) {
      bestScore = score;
      bestVal.textContent = bestScore;
    }
    if (combo >= 2) {
      comboWrap.classList.remove('hidden');
      comboVal.textContent = combo;
      multVal.textContent = 'x' + getMultiplier();
    } else {
      comboWrap.classList.add('hidden');
    }
    const pct = Math.max(0, Math.min(100, Math.round(energy)));
    if (energyFill) {
      energyFill.style.width = pct + '%';
      energyFill.style.background = pct < SWITCH_COST
        ? 'linear-gradient(90deg, #ff3864, #ff9e00)'
        : 'linear-gradient(90deg, #00f5d4, #4cc9f0)';
    }
    if (energyNum) {
      energyNum.textContent = pct + '%';
      energyNum.style.color = pct < SWITCH_COST ? '#ff6b6b' : '#00f5d4';
    }
  }

  function winLevel() {
    if (state === 'victory') return;
    state = 'victory';
    audio.playPerfect();
    spawnShockwave(player.x + player.size / 2, player.y + player.size / 2, '#ffd166', 160);
    spawnParticles(player.x + player.size / 2, player.y, '#ffd166', 28, 340);
    spawnParticles(player.x + player.size / 2, player.y, '#06d6a0', 22, 300);

    score += 500;
    if (score >= bestScore) {
      bestScore = score;
      localStorage.setItem('tempo_jumper_best', String(bestScore));
    }

    const track = getTrack();
    const isLast = selectedTrack === TRACKS.length - 1;
    victoryMsg.textContent = isLast
      ? `You mastered ${track.name} and beat all levels!`
      : `Awesome rhythm! You cleared ${track.name}!`;
    nextLevelBtn.textContent = isLast ? 'PLAY AGAIN' : 'NEXT LEVEL';

    victoryScore.textContent = score;
    vicBest.textContent = bestScore;
    vicCombo.textContent = maxCombo;
    vicPerfects.textContent = perfects;
    vicOrbs.textContent = orbsCollected;

    hud.classList.add('hidden');
    beatBar.classList.add('hidden');
    victoryScreen.classList.remove('hidden');
  }

  function startNextLevel() {
    selectedTrack = (selectedTrack + 1) % TRACKS.length;
    trackButtons.forEach((b, i) => b.classList.toggle('active', i === selectedTrack));
    startGame();
  }

  function endGame() {
    if (state === 'gameover') return;
    state = 'gameover';
    audio.playGameOver();
    shakeTime = 0.3;
    shakeStrength = 12;

    if (score >= bestScore) {
      bestScore = score;
      localStorage.setItem('tempo_jumper_best', String(bestScore));
    }

    goScore.textContent = score;
    goBest.textContent = bestScore;
    goCombo.textContent = maxCombo;
    goPerfects.textContent = perfects;
    goOrbs.textContent = orbsCollected;

    hud.classList.add('hidden');
    beatBar.classList.add('hidden');
    gameoverScreen.classList.remove('hidden');
  }

  function startGame() {
    startScreen.classList.add('hidden');
    victoryScreen.classList.add('hidden');
    gameoverScreen.classList.add('hidden');
    pauseScreen.classList.add('hidden');
    hud.classList.remove('hidden');
    beatBar.classList.remove('hidden');
    resetGame();
    state = 'playing';
  }

  function togglePause() {
    if (state === 'playing') {
      state = 'paused';
      pauseScreen.classList.remove('hidden');
    } else if (state === 'paused') {
      state = 'playing';
      pauseScreen.classList.add('hidden');
      lastFrameTime = performance.now();
    }
  }

  function backToMenu() {
    state = 'menu';
    hud.classList.add('hidden');
    beatBar.classList.add('hidden');
    pauseScreen.classList.add('hidden');
    victoryScreen.classList.add('hidden');
    gameoverScreen.classList.add('hidden');
    startScreen.classList.remove('hidden');
  }

  function getBeatPhase() {
    const beatDur = 60 / currentBpm;
    return (beatNumber + beatTimer / beatDur) * platformSpeedMult;
  }

  function getPlatformVisibility(plat) {
    // Temporary crumbling platforms (disappear shortly after player lands on them)
    if (plat.crumbled) {
      return { solid: false, alpha: 0.14, warning: false };
    }
    // Switch-controlled platforms
    if (plat.switchGroup) {
      const isOn = !!switchStates[plat.switchGroup];
      return { solid: isOn, alpha: isOn ? 1 : 0.22, warning: false };
    }
    if (plat.blinkGroup === undefined || plat.blinkGroup === null) {
      return { solid: true, alpha: 1, warning: false };
    }
    const barBeat = beatNumber % 4;
    const isOn = plat.blinkGroup === 0 ? barBeat < 2 : barBeat >= 2;
    const beatDur = 60 / currentBpm;
    const progress = beatTimer / beatDur;
    const isLastOnBeat = (plat.blinkGroup === 0 && barBeat === 1) || (plat.blinkGroup === 1 && barBeat === 3);

    if (isOn) {
      const warning = isLastOnBeat && progress > 0.45;
      const alpha = warning ? 0.55 + Math.sin(elapsedTime * 34) * 0.35 : 1;
      return { solid: true, alpha, warning };
    }
    // Ghost outline while invisible so the player can anticipate its return
    return { solid: false, alpha: 0.18 + Math.sin(elapsedTime * 12) * 0.05, warning: false };
  }

  function getPlatformX(plat) {
    if (!plat.swayAmp) return plat.x - worldX;
    const scale = plat.speedScale || 1;
    const phase = getBeatPhase() * scale * Math.PI * 0.5 + (plat.pulseOffset || 0);
    return plat.x - worldX + Math.sin(phase) * plat.swayAmp;
  }

  function getPlatformY(plat) {
    const scale = plat.speedScale || 1;
    const phase = getBeatPhase() * scale;
    const polarity = plat.beatParity ? 1 : -1;
    // Rhythmic vertical wave locked to the music beat + crisp beat kick
    const beatWave = Math.sin(phase * Math.PI + (plat.pulseOffset || 0)) * (plat.moveAmp || 8) * polarity;
    const beatKick = beatPulse * (plat.moveAmp === 0 ? 0 : (plat.beatParity ? -6 : 4));
    return plat.y + beatWave + beatKick;
  }

  function update(dt) {
    const track = getTrack();

    elapsedTime += dt;

    // Gradually ramp up tempo and cycle platform rhythm between SLOW, MEDIUM, and FAST every 8 beats
    const RHYTHM_MODES = [
      { label: 'SLOW', mult: 0.65, color: '#4cc9f0' },
      { label: 'MEDIUM', mult: 1.0, color: '#06d6a0' },
      { label: 'FAST', mult: 1.45, color: '#ff4fd8' }
    ];
    if (state === 'playing') {
      const ramp = Math.min(1, elapsedTime / 90); // full ramp over ~90s
      currentBpm = track.bpm + ramp * 36;
      currentSpeed = track.speed * (1 + ramp * 0.45);
      const modeIdx = Math.floor(beatNumber / 8) % RHYTHM_MODES.length;
      const mode = RHYTHM_MODES[modeIdx];
      if (modeIdx !== lastRhythmMode) {
        lastRhythmMode = modeIdx;
        showJudgment(`RHYTHM: ${mode.label}!`, mode.color);
      }
      platformSpeedMult = (1 + ramp * 0.3) * mode.mult;
      audio.bpm = currentBpm;
      bpmVal.textContent = Math.round(currentBpm);
    } else {
      currentBpm = track.bpm;
      currentSpeed = track.speed;
      platformSpeedMult = 1;
    }

    const beatDur = 60 / currentBpm;

    // Gentle beat animation even on menu screen
    beatTimer += dt;
    if (beatTimer >= beatDur) {
      beatTimer -= beatDur;
      beatNumber++;
      beatPulse = 1;
      if (state === 'playing') {
        audio.playBeat(beatNumber);
        score += 5 * getMultiplier();
        updateHUD();
      }
      // Kick equalizer bars
      eqBars.forEach((b, idx) => {
        b.target = 35 + Math.random() * 115 + (idx % 3 === 0 ? 35 : 0);
      });
    }

    beatPulse = Math.max(0, beatPulse - dt * 4.5);

    // Update bottom beat bar visual
    const progress = beatTimer / beatDur; // 0 -> 1
    const offset = (1 - progress) * 120;
    beatPulseLeft.style.transform = `translateX(${-offset}px)`;
    beatPulseRight.style.transform = `translateX(${offset}px)`;
    beatRing.style.transform = `scale(${1 + beatPulse * 0.35})`;
    bpmDot.style.transform = `scale(${1 + beatPulse * 0.7})`;

    // Equalizer easing
    eqBars.forEach((b) => {
      b.height += (b.target - b.height) * Math.min(1, dt * 10);
      b.target = Math.max(18, b.target - dt * 95);
    });

    // Stars drift
    stars.forEach((s) => {
      s.x -= s.speed * dt * (state === 'playing' ? 1.5 : 0.4);
      if (s.x < -10) s.x = width + 10;
    });

    if (state !== 'playing') return;

    // Decay timers
    if (judgmentTimer > 0) {
      judgmentTimer -= dt;
      if (judgmentTimer <= 0) {
        judgmentEl.textContent = '';
      } else if (judgmentTimer < 0.42) {
        judgmentEl.style.transform = 'scale(1)';
      }
    }
    if (shakeTime > 0) shakeTime = Math.max(0, shakeTime - dt);

    // Scroll world
    const dx = currentSpeed * dt;
    worldX += dx;

    // Spawn new platforms ahead
    while (nextSpawnX - worldX < width + 1200) {
      spawnChunk();
    }

    // Horizontal left/right keyboard movement
    const moveDir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    const targetVx = moveDir * 320;
    player.vx += (targetVx - player.vx) * Math.min(1, dt * 14);
    player.x += player.vx * dt;
    const minX = 24;
    const maxX = Math.max(minX, width - player.size - 24);
    if (player.x < minX) {
      player.x = minX;
      player.vx = 0;
    } else if (player.x > maxX) {
      player.x = maxX;
      player.vx = 0;
    }

    // Player physics
    const prevY = player.y;
    player.vy += GRAVITY * dt;
    player.y += player.vy * dt;

    player.coyoteTime = Math.max(0, player.coyoteTime - dt);
    if (player.jumpBuffer > 0) {
      player.jumpBuffer -= dt;
      if (player.grounded) {
        performJump();
        player.jumpBuffer = 0;
      }
    }

    // Check platform landings (rock-solid swept collision preventing tunneling through moving platforms)
    let landed = false;
    const footInset = 8;
    const pLeft = player.x + footInset;
    const pRight = player.x + player.size - footInset;
    const pBottom = player.y + player.size;
    const prevBottom = prevY + player.size;

    for (const plat of platforms) {
      const vis = getPlatformVisibility(plat);
      if (!vis.solid) continue;

      const sx = getPlatformX(plat);
      const prevSx = plat.lastX !== undefined ? plat.lastX : sx;
      plat.lastX = sx;
      const py = getPlatformY(plat);
      const prevPy = plat.lastY !== undefined ? plat.lastY : py;
      plat.lastY = py;

      const horizOverlap = pRight > sx && pLeft < sx + plat.w;
      if (!horizOverlap) continue;

      const platDeltaY = Math.abs(py - prevPy);
      const maxPenetration = Math.max(32, Math.abs(player.vy * dt) + platDeltaY + 18);

      // Swept top-surface crossing: catches fast falls AND platforms rising upward into the player
      const wasAbove = prevBottom <= prevPy + 14;
      const crossedTop = pBottom >= py - 2 && pBottom <= py + maxPenetration;

      // Grounded stickiness: keeps feet glued when a moving platform dips downward
      const stickGrounded = player.grounded && prevBottom >= prevPy - 16 && prevBottom <= prevPy + 22 && player.vy >= 0;

      if (player.vy >= 0 && ((wasAbove && crossedTop) || stickGrounded)) {
        // Carry player horizontally with rhythm-driven moving platforms
        if (player.grounded && plat.swayAmp) {
          player.x += (sx - prevSx) + dx;
          const minX = 24;
          const maxX = Math.max(minX, width - player.size - 24);
          player.x = Math.max(minX, Math.min(maxX, player.x));
        }
        player.y = py - player.size;
        player.vy = 0;
        // Start crumble countdown when landing on a temporary platform
        if (plat.crumbleDuration && plat.crumbleTimer === undefined) {
          plat.crumbleTimer = plat.crumbleDuration;
          showJudgment('HURRY! PLATFORM FADING!', '#ff9e00');
        }

        if (!player.grounded) {
          player.squashX = 1.3;
          player.squashY = 0.72;
          player.landAnim = 1;
          player.doubleFlip = 0;
          spawnParticles(player.x + player.size / 2, py, plat.color, 8, 150);
          spawnParticles(player.x + player.size / 2, py, '#ffffff', 5, 110);

          // Trigger victory when landing on the finish platform
          if (plat.isFinish) {
            winLevel();
            return;
          }

          // Award points whenever the player lands on a new platform
          if (!plat.visited) {
            plat.visited = true;
            combo++;
            maxCombo = Math.max(maxCombo, combo);
            const pts = 50 * getMultiplier();
            score += pts;
            showJudgment(plat.challengeMsg || ('+' + pts + ' LANDED!'), plat.color);
            spawnShockwave(player.x + player.size / 2, py, plat.color, 68);
            updateHUD();
          }
        }
        landed = true;
        player.jumpsLeft = 2;
        player.coyoteTime = 0.1;
        break;
      }
    }
    player.grounded = landed;

    // Squash & stretch recovery
    player.squashX += (1 - player.squashX) * Math.min(1, dt * 13);
    player.squashY += (1 - player.squashY) * Math.min(1, dt * 13);

    // Smooth landing dip recovery
    player.landAnim = Math.max(0, player.landAnim - dt * 5.2);

    // Run cycle synced to track speed + player horizontal movement
    if (player.grounded) {
      const moveSpeed = Math.max(120, track.speed + player.vx * 0.55);
      player.runPhase += dt * (moveSpeed / 28);
      // Slight rhythmic forward lean while running (reacts to left/right input)
      const targetRot = 0.08 + player.vx * 0.00045 + Math.sin(player.runPhase) * 0.04;
      player.rotation += (targetRot - player.rotation) * Math.min(1, dt * 14);
    } else {
      if (player.doubleFlip > 0) {
        player.doubleFlip = Math.max(0, player.doubleFlip - dt * 3.1);
        player.rotation = (1 - player.doubleFlip) * Math.PI * 2;
      } else {
        // Smooth pitch based on vertical velocity
        const targetRot = Math.max(-0.28, Math.min(0.32, player.vy * 0.00038));
        player.rotation += (targetRot - player.rotation) * Math.min(1, dt * 10);
      }
    }

    // Natural eye blink
    player.blinkTimer -= dt;
    if (player.blinkTimer <= 0) {
      if (player.isBlinking) {
        player.isBlinking = false;
        player.blinkTimer = 1.8 + Math.random() * 2.6;
      } else {
        player.isBlinking = true;
        player.blinkTimer = 0.11;
      }
    }

    // Flowing scarf physics
    const scarfAnchorX = player.x + player.size * 0.42;
    const scarfAnchorY = player.y + player.size * 0.46 + (player.grounded ? Math.abs(Math.sin(player.runPhase)) * -3 : 0);
    if (player.scarf.length === 0) {
      for (let i = 0; i < 6; i++) {
        player.scarf.push({ x: scarfAnchorX - i * 8, y: scarfAnchorY });
      }
    }
    player.scarf[0].x = scarfAnchorX;
    player.scarf[0].y = scarfAnchorY;
    for (let i = 1; i < player.scarf.length; i++) {
      const prev = player.scarf[i - 1];
      const curr = player.scarf[i];
      curr.x += (prev.x - 10 - curr.x) * Math.min(1, dt * 20);
      const wave = Math.sin(elapsedTime * 16 - i * 0.85) * (2.5 + beatPulse * 3);
      curr.y += (prev.y + wave - (player.vy * 0.008) - curr.y) * Math.min(1, dt * 16);
    }

    // Player trail
    player.trail.push({
      x: player.x + player.size / 2,
      y: player.y + player.size / 2,
      size: player.size * 0.75,
      alpha: 0.65,
      color: combo >= 5 ? track.eqColors[beatNumber % track.eqColors.length] : track.playerAccent
    });
    if (player.trail.length > 16) player.trail.shift();
    player.trail.forEach((t) => {
      t.x -= dx;
      t.alpha -= dt * 2.2;
      t.size *= 0.96;
    });

    // Switches collision (touch to toggle linked platforms; tracks moving platform)
    for (const sw of switches) {
      if (sw.cooldown > 0) sw.cooldown = Math.max(0, sw.cooldown - dt);
      const sx = sw.plat ? getPlatformX(sw.plat) + sw.plat.w * 0.5 : sw.x - worldX;
      const sy = sw.plat ? getPlatformY(sw.plat) : sw.y;
      const pCx = player.x + player.size / 2;
      const pCy = player.y + player.size * 0.65;
      const touching = Math.abs(pCx - sx) < 42 && Math.abs(pCy - (sy - 14)) < 38;
      if (sw.cooldown <= 0 && touching) {
        sw.cooldown = 0.65;
        const beatDur = 60 / currentBpm;
        const distToBeat = Math.min(beatTimer, beatDur - beatTimer);
        const onBeat = distToBeat / (beatDur * 0.5) < 0.35;
        const cost = onBeat ? 20 : SWITCH_COST;
        if (energy < cost) {
          showJudgment(`LOW ENERGY! NEED ${cost}%`, '#ff3864');
          shakeTime = 0.14;
          shakeStrength = 6;
          spawnParticles(sx, sy - 14, '#ff3864', 8, 160);
        } else {
          energy = Math.max(0, energy - cost);
          const nextState = !switchStates[sw.group];
          switchStates[sw.group] = nextState;
          audio.playOrb(nextState ? 10 : 2);
          spawnShockwave(sx, sy - 14, nextState ? '#00f5d4' : '#ff6b6b', 95);
          spawnParticles(sx, sy - 14, nextState ? '#00f5d4' : '#ff6b6b', 14, 240);
          const bonusTag = onBeat ? ' (ON-BEAT!)' : '';
          showJudgment(`SWITCH [${sw.group}] ${nextState ? 'ON' : 'OFF'}! -${cost}%⚡${bonusTag}`, nextState ? '#00f5d4' : '#ff6b6b');
          updateHUD();
        }
      }
    }

    // Update temporary platforms countdown
    for (const plat of platforms) {
      if (plat.crumbleTimer !== undefined && !plat.crumbled) {
        plat.crumbleTimer -= dt;
        if (plat.crumbleTimer <= 0) {
          plat.crumbled = true;
          const sx = getPlatformX(plat);
          const py = getPlatformY(plat);
          spawnParticles(sx + plat.w / 2, py + plat.h / 2, '#ff9e00', 18, 220);
        }
      }
    }

    // Bounce pads collision
    for (const pad of pads) {
      const px = pad.x - worldX;
      if (pad.bounceAnim > 0) pad.bounceAnim = Math.max(0, pad.bounceAnim - dt * 4);
      if (
        pRight > px &&
        pLeft < px + pad.w &&
        pBottom >= pad.y - pad.h - 4 &&
        pBottom <= pad.y + 18 &&
        player.vy >= -50
      ) {
        player.vy = BOUNCE_FORCE;
        player.grounded = false;
        player.jumpsLeft = 1;
        player.squashX = 0.66;
        player.squashY = 1.42;
        pad.bounceAnim = 1;
        audio.playBounce();
        spawnShockwave(px + pad.w / 2, pad.y, '#00f5d4', 95);
        spawnParticles(px + pad.w / 2, pad.y, '#00f5d4', 12, 260);
      }
    }

    // Orbs collision
    for (const orb of orbs) {
      if (orb.collected) continue;
      const ox = orb.x - worldX;
      const oy = orb.y + Math.sin(elapsedTime * 5 + orb.phase) * 8;
      const dist = Math.hypot(player.x + player.size / 2 - ox, player.y + player.size / 2 - oy);
      if (dist < player.size * 0.65 + orb.r) {
        orb.collected = true;
        orbsCollected++;
        energy = Math.min(MAX_ENERGY, energy + ORB_ENERGY);
        combo++;
        maxCombo = Math.max(maxCombo, combo);
        const pts = 75 * getMultiplier();
        score += pts;
        audio.playOrb(combo);
        spawnParticles(ox, oy, track.orbColor, 10, 220);
        updateHUD();
      }
    }

    // Spikes collision (forgiving hitbox)
    for (const sp of spikes) {
      const sx = sp.x - worldX;
      const sTop = sp.y - sp.size;
      const cx = player.x + player.size / 2;
      const cy = player.y + player.size / 2;
      if (
        Math.abs(cx - sx) < sp.size * 0.52 + player.size * 0.3 &&
        cy + player.size * 0.34 > sTop + 8 &&
        cy - player.size * 0.3 < sp.y
      ) {
        spawnParticles(cx, cy, track.hazardColor, 28, 360);
        endGame();
        return;
      }
    }

    // Fell off screen
    if (player.y > height + 90) {
      endGame();
      return;
    }

    // Cleanup old entities
    const cutoff = worldX - 300;
    platforms = platforms.filter((p) => p.x + p.w > cutoff);
    spikes = spikes.filter((s) => s.x + 60 > cutoff);
    orbs = orbs.filter((o) => !o.collected && o.x + 60 > cutoff);
    pads = pads.filter((p) => p.x + p.w > cutoff);
    switches = switches.filter((sw) => sw.x + 60 > cutoff);

    // Update particles & shockwaves
    particles.forEach((pt) => {
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 520 * dt;
      pt.life -= dt;
    });
    particles = particles.filter((pt) => pt.life > 0);

    shockwaves.forEach((sw) => {
      sw.r += (sw.maxR - sw.r) * Math.min(1, dt * 11);
      sw.alpha -= dt * 2.8;
    });
    shockwaves = shockwaves.filter((sw) => sw.alpha > 0);
  }

  function drawBackground(track) {
    // Dynamic gradient sky
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, track.skyTop);
    sky.addColorStop(0.56, track.skyMid);
    sky.addColorStop(1, track.skyBottom);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    // Twinkling stars
    stars.forEach((s) => {
      const alpha = 0.4 + 0.55 * Math.sin(elapsedTime * 2.5 + s.twinkle);
      ctx.fillStyle = `rgba(255,255,255,${alpha})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Pulsing retro sun
    const sunX = width * 0.68;
    const sunY = height * 0.34;
    const sunR = Math.min(width, height) * 0.14 * (1 + beatPulse * 0.08);
    const sunGlow = ctx.createRadialGradient(sunX, sunY, sunR * 0.2, sunX, sunY, sunR * 2.2);
    sunGlow.addColorStop(0, track.sunColor + 'aa');
    sunGlow.addColorStop(0.5, track.sunColor + '28');
    sunGlow.addColorStop(1, 'transparent');
    ctx.fillStyle = sunGlow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR * 2.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = track.sunColor;
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
    ctx.fill();

    // Sun horizontal slice lines
    ctx.fillStyle = track.skyMid;
    for (let i = 0; i < 4; i++) {
      const sy = sunY + sunR * (0.1 + i * 0.21);
      ctx.fillRect(sunX - sunR, sy, sunR * 2, 4 + i * 2);
    }

    // Parallax geometric mountains (layer 1)
    ctx.fillStyle = track.mountain1;
    ctx.beginPath();
    ctx.moveTo(0, height);
    const m1Step = 220;
    const m1Offset = -(worldX * 0.08) % m1Step;
    for (let x = m1Offset - m1Step; x < width + m1Step; x += m1Step) {
      ctx.lineTo(x, height * 0.62);
      ctx.lineTo(x + m1Step * 0.5, height * 0.44 - beatPulse * 12);
      ctx.lineTo(x + m1Step, height * 0.62);
    }
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();

    // Live audio-visual equalizer bars in background
    const barW = width / eqBars.length;
    eqBars.forEach((b, i) => {
      const color = track.eqColors[i % track.eqColors.length];
      ctx.fillStyle = color + '38';
      const bh = b.height * (height / 720);
      ctx.fillRect(i * barW + 4, height - bh, barW - 8, bh);
    });

    // Parallax mountains (layer 2)
    ctx.fillStyle = track.mountain2;
    ctx.beginPath();
    ctx.moveTo(0, height);
    const m2Step = 170;
    const m2Offset = -(worldX * 0.16) % m2Step;
    for (let x = m2Offset - m2Step; x < width + m2Step; x += m2Step) {
      ctx.lineTo(x, height * 0.78);
      ctx.lineTo(x + m2Step * 0.45, height * 0.62 - beatPulse * 6);
      ctx.lineTo(x + m2Step, height * 0.78);
    }
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();
  }

  function drawRoundedRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function drawLimb(x, y, angle, length, thickness, color, shoeColor = null) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.lineCap = 'round';
    ctx.strokeStyle = color;
    ctx.lineWidth = thickness;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, length);
    ctx.stroke();

    if (shoeColor) {
      ctx.fillStyle = shoeColor;
      drawRoundedRect(-thickness * 0.55, length - 2, thickness * 1.9, 7, 3.5);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawPlayerCharacter(track) {
    const cx = player.x + player.size / 2;
    const bottomY = player.y + player.size;

    // Ground contact shadow when close to ground
    if (player.grounded) {
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.beginPath();
      ctx.ellipse(cx, bottomY + 1, 18 * player.squashX, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Dynamic bobbing & crouch for run/landing
    const runBob = player.grounded ? Math.abs(Math.sin(player.runPhase)) * -4.5 : 0;
    const crouchY = player.landAnim * 6;

    // Limb angles based on movement state
    let leftLeg = 0;
    let rightLeg = 0;
    let leftArm = 0;
    let rightArm = 0;

    if (player.grounded) {
      const swing = Math.sin(player.runPhase);
      leftLeg = swing * 0.82;
      rightLeg = -swing * 0.82;
      leftArm = -swing * 0.72;
      rightArm = swing * 0.72;
      // Blend toward crouch on landing
      if (player.landAnim > 0.05) {
        leftLeg = leftLeg * (1 - player.landAnim) - 0.55 * player.landAnim;
        rightLeg = rightLeg * (1 - player.landAnim) + 0.55 * player.landAnim;
        leftArm = leftArm * (1 - player.landAnim) + 0.85 * player.landAnim;
        rightArm = rightArm * (1 - player.landAnim) - 0.85 * player.landAnim;
      }
    } else if (player.vy < 0) {
      // Rising jump pose (energetic knee tuck & arms up)
      leftLeg = -0.65;
      rightLeg = 0.78;
      leftArm = -1.6;
      rightArm = -1.1;
    } else {
      // Falling pose (arms out, legs ready to land)
      leftLeg = 0.48;
      rightLeg = -0.38;
      leftArm = -2.0;
      rightArm = -0.65;
    }

    ctx.save();
    // Pivot near feet for crisp squash-and-stretch on landing
    ctx.translate(cx, bottomY);
    ctx.scale(player.squashX, player.squashY);
    ctx.translate(0, -player.size * 0.5 + runBob + crouchY);
    ctx.rotate(player.rotation);

    const bodyColor = track.playerColor;
    const accentColor = track.playerAccent;

    // Back arm & back leg
    drawLimb(-2, 6, leftLeg, 15, 6.5, '#1e1945', accentColor);
    drawLimb(-3, -5, leftArm, 13, 5.5, '#2b245c');

    // Torso / Jacket
    ctx.save();
    ctx.shadowColor = bodyColor;
    ctx.shadowBlur = 16 + beatPulse * 10;
    ctx.fillStyle = accentColor;
    drawRoundedRect(-11, -7, 22, 19, 8);
    ctx.fill();
    ctx.restore();

    // Glowing rhythm core on chest
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(3, 2, 3.2 + beatPulse * 1.4, 0, Math.PI * 2);
    ctx.fill();

    // Front leg
    drawLimb(2, 6, rightLeg, 15, 6.5, '#2e2763', bodyColor);

    // Head
    ctx.save();
    ctx.translate(1, -15);
    ctx.shadowColor = bodyColor;
    ctx.shadowBlur = 14;
    ctx.fillStyle = '#fff8f0';
    ctx.beginPath();
    ctx.arc(0, 0, 12.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Headphone band & ear cup
    ctx.save();
    ctx.translate(1, -15);
    ctx.strokeStyle = bodyColor;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, -1, 13.5, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();

    ctx.fillStyle = accentColor;
    ctx.beginPath();
    ctx.ellipse(-8.5, 1, 4.5, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-8.5, 1, 1.8 + beatPulse * 0.8, 0, Math.PI * 2);
    ctx.fill();

    // Eyes (blink / happy jump squint / normal)
    ctx.fillStyle = '#181438';
    ctx.strokeStyle = '#181438';
    ctx.lineWidth = 2;
    if (player.isBlinking) {
      ctx.beginPath();
      ctx.moveTo(1, -1);
      ctx.lineTo(5, -1);
      ctx.moveTo(7.5, -1);
      ctx.lineTo(11, -1);
      ctx.stroke();
    } else if (!player.grounded && player.vy < -150) {
      // Happy upward arcs when jumping
      ctx.beginPath();
      ctx.arc(3, 0, 2.2, Math.PI, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(9, 0, 2.2, Math.PI, 0);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(3, -1, 2.3, 0, Math.PI * 2);
      ctx.arc(9, -1, 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(3.8, -1.8, 0.9, 0, Math.PI * 2);
      ctx.arc(9.8, -1.8, 0.9, 0, Math.PI * 2);
      ctx.fill();
    }

    // Rosy cheek
    ctx.fillStyle = 'rgba(255, 107, 150, 0.55)';
    ctx.beginPath();
    ctx.ellipse(2, 4, 2.6, 1.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Smile
    ctx.strokeStyle = '#181438';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(6.5, 3, 2.8, 0.15, Math.PI - 0.15);
    ctx.stroke();
    ctx.restore();

    // Front arm
    drawLimb(3, -4, rightArm, 13, 5.5, bodyColor);

    ctx.restore();
  }

  function draw() {
    const track = getTrack();

    ctx.save();
    if (shakeTime > 0) {
      const sx = (Math.random() - 0.5) * shakeStrength;
      const sy = (Math.random() - 0.5) * shakeStrength;
      ctx.translate(sx, sy);
    }

    drawBackground(track);

    // Draw platforms
    for (const plat of platforms) {
      const sx = getPlatformX(plat);
      if (sx + plat.w < -40 || sx > width + 40) continue;

      const py = getPlatformY(plat) + (plat.crumbleTimer !== undefined && !plat.crumbled ? Math.sin(elapsedTime * 55) * 2.5 : 0);
      const vis = getPlatformVisibility(plat);

      // Draw glowing horizontal rail showing full beat-synchronized sway range
      if (plat.swayAmp) {
        const railLeft = plat.x - worldX - plat.swayAmp + 16;
        const railRight = plat.x - worldX + plat.w + plat.swayAmp - 16;
        const railY = py + plat.h * 0.5;
        ctx.save();
        ctx.strokeStyle = plat.color + '44';
        ctx.lineWidth = 3;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(railLeft, railY);
        ctx.lineTo(railRight, railY);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = plat.color + '88';
        ctx.beginPath();
        ctx.arc(railLeft, railY, 4, 0, Math.PI * 2);
        ctx.arc(railRight, railY, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.save();
      ctx.globalAlpha = vis.alpha;
      if (!vis.solid) {
        // Dashed ghost wireframe when disappeared
        ctx.setLineDash([8, 6]);
        ctx.strokeStyle = plat.color;
        ctx.lineWidth = 2.5;
        drawRoundedRect(sx, py, plat.w, plat.h, 12);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
        continue;
      }

      // Glow underneath
      ctx.save();
      ctx.shadowColor = vis.warning ? '#ffffff' : plat.color;
      ctx.shadowBlur = 16 + beatPulse * 14;
      ctx.fillStyle = '#141132';
      drawRoundedRect(sx, py, plat.w, plat.h, 12);
      ctx.fill();
      ctx.restore();

      // Bright top neon strip (or shrinking countdown bar for crumbling platforms)
      ctx.fillStyle = plat.color;
      if (plat.crumbleDuration && plat.crumbleTimer !== undefined && !plat.crumbled) {
        const ratio = Math.max(0, plat.crumbleTimer / plat.crumbleDuration);
        drawRoundedRect(sx, py, plat.w * ratio, 10, 6);
      } else {
        drawRoundedRect(sx, py, plat.w, 10, 6);
      }
      ctx.fill();

      // Subtle glossy highlight border
      ctx.strokeStyle = plat.color;
      ctx.lineWidth = 2.5;
      drawRoundedRect(sx, py, plat.w, plat.h, 12);
      ctx.stroke();

      ctx.restore();

      // Beat equalizer dots along platform side
      const dotCount = Math.floor(plat.w / 38);
      for (let i = 1; i < dotCount; i++) {
        ctx.fillStyle = plat.color + (i % 2 === beatNumber % 2 ? 'cc' : '44');
        ctx.beginPath();
        ctx.arc(sx + i * 38, py + 24, 3.2 + beatPulse * 1.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Finish archway banner on the finish platform
      if (plat.isFinish) {
        ctx.save();
        ctx.strokeStyle = '#ffd166';
        ctx.lineWidth = 6;
        ctx.shadowColor = '#ffd166';
        ctx.shadowBlur = 22;
        ctx.beginPath();
        ctx.moveTo(sx + 60, py);
        ctx.lineTo(sx + 60, py - 115);
        ctx.moveTo(sx + plat.w - 60, py);
        ctx.lineTo(sx + plat.w - 60, py - 115);
        ctx.stroke();

        // Checkered flag strip across arch
        const bannerW = plat.w - 120;
        const sq = 16;
        for (let bx = 0; bx < bannerW; bx += sq) {
          const isGold = Math.floor(bx / sq) % 2 === 0;
          ctx.fillStyle = isGold ? '#ffd166' : '#141132';
          ctx.fillRect(sx + 60 + bx, py - 120, Math.min(sq, bannerW - bx), 18);
          ctx.fillStyle = isGold ? '#141132' : '#ffd166';
          ctx.fillRect(sx + 60 + bx, py - 102, Math.min(sq, bannerW - bx), 18);
        }
        ctx.restore();
      }

      // Guided rhythm tag badge beneath rhythm-changing platforms
      if (plat.rhythmTag) {
        ctx.save();
        ctx.font = '800 11px Segoe UI, system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const tagW = ctx.measureText(plat.rhythmTag).width + 16;
        const tagX = sx + plat.w / 2;
        const tagY = py + plat.h + 13;
        ctx.fillStyle = 'rgba(14, 11, 36, 0.82)';
        drawRoundedRect(tagX - tagW / 2, tagY - 9, tagW, 18, 9);
        ctx.fill();
        ctx.strokeStyle = plat.color;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = plat.color;
        ctx.fillText(plat.rhythmTag, tagX, tagY + 0.5);
        ctx.restore();
      }
    }

    // Draw switches
    for (const sw of switches) {
      const sx = sw.plat ? getPlatformX(sw.plat) + sw.plat.w * 0.5 : sw.x - worldX;
      const sy = sw.plat ? getPlatformY(sw.plat) : sw.y;
      const isOn = !!switchStates[sw.group];
      const swColor = isOn ? '#00f5d4' : '#ff6b6b';
      ctx.save();
      // Base pad
      ctx.fillStyle = '#1b1640';
      drawRoundedRect(sx - 22, sy - 10, 44, 10, 5);
      ctx.fill();
      // Glowing button top
      ctx.shadowColor = swColor;
      ctx.shadowBlur = 16;
      ctx.fillStyle = swColor;
      drawRoundedRect(sx - 16, sy - (isOn ? 14 : 20), 32, isOn ? 8 : 12, 4);
      ctx.fill();
      // Label
      ctx.shadowBlur = 0;
      ctx.font = '800 10px Segoe UI, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(sw.group, sx, sy - 26);
      ctx.restore();
    }

    // Draw bounce pads
    for (const pad of pads) {
      const px = pad.x - worldX;
      const h = pad.h + pad.bounceAnim * 12;
      ctx.save();
      ctx.shadowColor = '#00f5d4';
      ctx.shadowBlur = 16;
      ctx.fillStyle = '#00f5d4';
      drawRoundedRect(px, pad.y - h, pad.w, h, 7);
      ctx.fill();
      ctx.restore();

      // Upward chevron
      ctx.strokeStyle = '#141132';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(px + 14, pad.y - h * 0.3);
      ctx.lineTo(px + pad.w / 2, pad.y - h * 0.72);
      ctx.lineTo(px + pad.w - 14, pad.y - h * 0.3);
      ctx.stroke();
    }

    // Draw spikes
    for (const sp of spikes) {
      const sx = sp.x - worldX;
      if (sx < -50 || sx > width + 50) continue;
      ctx.save();
      ctx.shadowColor = track.hazardColor;
      ctx.shadowBlur = 14 + beatPulse * 10;
      ctx.fillStyle = track.hazardColor;
      ctx.beginPath();
      ctx.moveTo(sx, sp.y - sp.size);
      ctx.lineTo(sx - sp.size * 0.62, sp.y);
      ctx.lineTo(sx + sp.size * 0.62, sp.y);
      ctx.closePath();
      ctx.fill();

      // Inner white core triangle
      ctx.fillStyle = '#ffe5ec';
      ctx.beginPath();
      ctx.moveTo(sx, sp.y - sp.size * 0.62);
      ctx.lineTo(sx - sp.size * 0.24, sp.y - 4);
      ctx.lineTo(sx + sp.size * 0.24, sp.y - 4);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Draw beat orbs
    for (const orb of orbs) {
      if (orb.collected) continue;
      const ox = orb.x - worldX;
      if (ox < -40 || ox > width + 40) continue;
      const oy = orb.y + Math.sin(elapsedTime * 5 + orb.phase) * 8;
      const r = orb.r * (1 + beatPulse * 0.22);

      ctx.save();
      ctx.shadowColor = track.orbColor;
      ctx.shadowBlur = 18;
      ctx.fillStyle = track.orbColor;
      ctx.beginPath();
      ctx.arc(ox, oy, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ox, oy, r * 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Draw shockwaves
    for (const sw of shockwaves) {
      ctx.save();
      ctx.strokeStyle = sw.color;
      ctx.globalAlpha = Math.max(0, sw.alpha);
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Draw player trail
    for (const t of player.trail) {
      if (t.alpha <= 0) continue;
      ctx.save();
      ctx.globalAlpha = t.alpha;
      ctx.fillStyle = t.color;
      drawRoundedRect(t.x - t.size / 2, t.y - t.size / 2, t.size, t.size, 8);
      ctx.fill();
      ctx.restore();
    }

    // Draw flowing scarf trail behind player
    if (player.scarf.length > 1) {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let i = 0; i < player.scarf.length - 1; i++) {
        const a = player.scarf[i];
        const b = player.scarf[i + 1];
        ctx.strokeStyle = i % 2 === 0 ? track.playerAccent : track.playerColor;
        ctx.lineWidth = Math.max(3, 11 - i * 1.4);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Draw articulated animated character
    drawPlayerCharacter(track);

    // Draw particles
    for (const pt of particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - lastFrameTime) / 1000 || 0.016);
    lastFrameTime = now;

    update(dt);
    draw();

    requestAnimationFrame(loop);
  }

  // Event Listeners
  trackButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      trackButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      selectedTrack = parseInt(btn.dataset.track, 10);
      bpmVal.textContent = getTrack().bpm;
    });
  });

  startBtn.addEventListener('click', startGame);
  retryBtn.addEventListener('click', startGame);
  restartPauseBtn.addEventListener('click', startGame);
  pauseBtn.addEventListener('click', togglePause);
  resumeBtn.addEventListener('click', togglePause);
  menuBtn.addEventListener('click', backToMenu);
  menuPauseBtn.addEventListener('click', backToMenu);
  nextLevelBtn.addEventListener('click', startNextLevel);
  vicMenuBtn.addEventListener('click', backToMenu);

  muteBtn.addEventListener('click', () => {
    const muted = audio.toggleMute();
    muteBtn.textContent = muted ? '🔇' : '🔊';
  });

  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    triggerJumpInput();
  });

  window.addEventListener('keydown', (e) => {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
      keys.left = true;
    } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
      keys.right = true;
    } else if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
      e.preventDefault();
      if (!e.repeat) {
        triggerJumpInput();
      }
    } else if (e.code === 'KeyP' || e.code === 'Escape') {
      if (state === 'playing' || state === 'paused') {
        togglePause();
      }
    } else if (e.code === 'KeyM') {
      const muted = audio.toggleMute();
      muteBtn.textContent = muted ? '🔇' : '🔊';
    } else if (e.code === 'KeyR' && state === 'gameover') {
      startGame();
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
      keys.left = false;
    } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
      keys.right = false;
    }
  });

  window.addEventListener('resize', resize);

  // Boot
  resize();
  bestVal.textContent = bestScore;
  lastFrameTime = performance.now();
  requestAnimationFrame(loop);
})();
