const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const startOverlay = document.getElementById("startOverlay");
const gameOverOverlay = document.getElementById("gameOverOverlay");
const startButton = document.getElementById("startButton");
const restartButton = document.getElementById("restartButton");
const scoreValue = document.getElementById("scoreValue");
const bestValue = document.getElementById("bestValue");
const gameOverTitle = document.getElementById("gameOverTitle");
const muteButton = document.getElementById("muteButton");
const scoreEmailLink = document.getElementById("scoreEmailLink");
const gameHelp = document.getElementById("gameHelp");

const FACE_IMAGE_PATH = "../assets/images/flappy-colin-face.webp";
const BUILDING_IMAGE_PATHS = [
  "../assets/images/flappy-colin-buildings/01.webp",
  "../assets/images/flappy-colin-buildings/02.webp",
  "../assets/images/flappy-colin-buildings/03.webp",
  "../assets/images/flappy-colin-buildings/04.webp",
  "../assets/images/flappy-colin-buildings/05.webp",
  "../assets/images/flappy-colin-buildings/06.webp",
  "../assets/images/flappy-colin-buildings/07.webp",
  "../assets/images/flappy-colin-buildings/08.webp",
  "../assets/images/flappy-colin-buildings/09.webp"
];
const LOCAL_STORAGE_KEY = "flappy-colin-best-score";
const LANDSCAPE_VIEWPORT = {
  width: 1400,
  height: 960,
  groundHeight: 96,
  birdX: 320,
  birdRadius: 35.7,
  gravity: 0.46,
  flapPower: -10.5,
  pipeSpeed: 4.6,
  maxPipeSpeed: 6.6,
  spawnInterval: 1500,
  minSpawnInterval: 1080,
  pipeWidthMin: 112,
  pipeWidthMax: 133,
  gapRange: {
    easyMin: 220,
    easyMax: 280,
    hardMin: 165,
    hardMax: 220
  }
};
const PORTRAIT_VIEWPORT = {
  width: 900,
  height: 1280,
  groundHeight: 112,
  birdX: 214,
  birdRadius: 34,
  gravity: 0.52,
  flapPower: -11.7,
  pipeSpeed: 3.9,
  maxPipeSpeed: 5.7,
  spawnInterval: 1650,
  minSpawnInterval: 1200,
  pipeWidthMin: 90,
  pipeWidthMax: 108,
  gapRange: {
    easyMin: 255,
    easyMax: 330,
    hardMin: 205,
    hardMax: 270
  }
};

let gameWidth = LANDSCAPE_VIEWPORT.width;
let gameHeight = LANDSCAPE_VIEWPORT.height;
let groundHeight = LANDSCAPE_VIEWPORT.groundHeight;
let stageWidth = LANDSCAPE_VIEWPORT.width;
let stageHeight = LANDSCAPE_VIEWPORT.height;
let viewportScale = 1;
let viewportOffsetX = 0;
let viewportOffsetY = 0;
let viewportMode = "landscape";
let viewportConfig = LANDSCAPE_VIEWPORT;

canvas.width = stageWidth;
canvas.height = stageHeight;

const faceImage = new Image();
faceImage.src = FACE_IMAGE_PATH;
const buildingSprites = BUILDING_IMAGE_PATHS.map((src) => createSpriteAsset(src));

let faceSpriteBounds = null;
let displayScaleX = 1;
let displayScaleY = 1;

let muted = false;
let lastFrameTime = 0;
let hasStarted = false;
let gameOver = false;
let score = 0;
let bestScore = loadBestScore();
const spriteBoundsCache = new Map();

// localStorage throws when storage is blocked (private mode, strict cookie
// settings); the game should still run, just without a saved best.
function loadBestScore() {
  try {
    return Number(window.localStorage.getItem(LOCAL_STORAGE_KEY)) || 0;
  } catch {
    return 0;
  }
}

function saveBestScore() {
  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, String(bestScore));
  } catch {
    // Not persisted; nothing else to do.
  }
}

const gameState = {
  bird: {
    x: LANDSCAPE_VIEWPORT.birdX,
    y: LANDSCAPE_VIEWPORT.height * 0.42,
    radius: LANDSCAPE_VIEWPORT.birdRadius,
    velocity: 0,
    gravity: LANDSCAPE_VIEWPORT.gravity,
    flapPower: LANDSCAPE_VIEWPORT.flapPower,
    tilt: 0
  },
  pipes: [],
  particles: [],
  skyline: [],
  pipeSpeed: LANDSCAPE_VIEWPORT.pipeSpeed,
  spawnInterval: LANDSCAPE_VIEWPORT.spawnInterval,
  lastPipeAt: 0,
  gapRange: { ...LANDSCAPE_VIEWPORT.gapRange }
};

const audioCtx = window.AudioContext ? new window.AudioContext() : null;
const prefersCoarsePointer = window.matchMedia("(pointer: coarse)").matches;
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function isReducedMotion() {
  return prefersReducedMotion.matches;
}

faceImage.addEventListener("load", () => {
  faceSpriteBounds = getOpaqueImageBounds(faceImage);
});

function resizeCanvas() {
  const stage = document.getElementById("gameStage");
  const rect = stage.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  const nextMode = rect.height > rect.width ? "portrait" : "landscape";
  const modeChanged = nextMode !== viewportMode;

  viewportMode = nextMode;
  viewportConfig = nextMode === "portrait" ? PORTRAIT_VIEWPORT : LANDSCAPE_VIEWPORT;
  gameWidth = viewportConfig.width;
  gameHeight = viewportConfig.height;
  groundHeight = viewportConfig.groundHeight;
  stageWidth = rect.width;
  stageHeight = rect.height;
  viewportScale = Math.min(rect.width / gameWidth, rect.height / gameHeight);
  viewportOffsetX = (rect.width - gameWidth * viewportScale) / 2;
  viewportOffsetY = (rect.height - gameHeight * viewportScale) / 2;
  displayScaleX = viewportScale;
  displayScaleY = viewportScale;

  canvas.style.width = `${rect.width}px`;
  canvas.style.height = `${rect.height}px`;

  canvas.width = Math.round(rect.width * dpr);
  canvas.height = Math.round(rect.height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  if (modeChanged || gameState.skyline.length === 0) {
    syncViewportState();
  }
}

function syncViewportState() {
  createSkyline();
  resetGame();
}

function createSkyline() {
  gameState.skyline = [];
  let x = 0;
  const widthScale = gameWidth / LANDSCAPE_VIEWPORT.width;
  const heightScale = gameHeight / LANDSCAPE_VIEWPORT.height;

  while (x < gameWidth + 160 * widthScale) {
    const width = randomBetween(60, 130) * widthScale;
    const height = randomBetween(120, 340) * heightScale;
    gameState.skyline.push({
      x,
      width,
      height,
      windows: Math.max(2, Math.floor(width / 18))
    });
    x += width - randomBetween(12, 28) * widthScale;
  }
}

function resetGame() {
  hasStarted = false;
  gameOver = false;
  score = 0;
  lastFrameTime = 0;

  gameState.bird.x = viewportConfig.birdX;
  gameState.bird.y = gameHeight * 0.42;
  gameState.bird.radius = viewportConfig.birdRadius;
  gameState.bird.gravity = viewportConfig.gravity;
  gameState.bird.flapPower = viewportConfig.flapPower;
  gameState.bird.velocity = 0;
  gameState.bird.tilt = 0;
  gameState.pipes = [];
  gameState.particles = [];
  gameState.lastPipeAt = 0;
  gameState.pipeSpeed = viewportConfig.pipeSpeed;
  gameState.spawnInterval = viewportConfig.spawnInterval;
  gameState.gapRange = { ...viewportConfig.gapRange };

  scoreValue.textContent = "0";
  bestValue.textContent = String(bestScore);
  gameOverOverlay.classList.add("fc-hidden");
  startOverlay.classList.remove("fc-hidden");
  if (isReducedMotion()) {
    gameHelp.innerHTML = prefersCoarsePointer
      ? "Tap anywhere to flap. Animations and sound reduced."
      : "Press <kbd>Space</kbd>, click, or tap to flap. Animations and sound reduced.";
  } else {
    gameHelp.innerHTML = prefersCoarsePointer
      ? "Tap anywhere to flap. Tap <kbd>Play Again</kbd> after a crash."
      : "Press <kbd>Space</kbd>, click, or tap to flap. Press <kbd>R</kbd> to restart.";
  }
  gameHelp.classList.remove("fc-help-hidden");
  updateScoreEmailLink();
}

function startGame() {
  if (gameOver) {
    return;
  }

  hasStarted = true;
  // Don't leave focus on a button inside the overlay that's about to hide.
  if (document.activeElement?.closest(".fc-overlay")) document.activeElement.blur();
  startOverlay.classList.add("fc-hidden");
  gameHelp.classList.add("fc-help-hidden");
  flap();
}

function restartGame() {
  resetGame();
  startGame();
}

function flap() {
  if (!hasStarted) {
    startGame();
    return;
  }

  if (gameOver) {
    restartGame();
    return;
  }

  gameState.bird.velocity = gameState.bird.flapPower;
  spawnBurst(gameState.bird.x - 18, gameState.bird.y + 18, 6, "rgba(137, 241, 255, 0.7)");
  playTone(620, 0.06, "triangle", 0.03);
}

function spawnBurst(x, y, count, color) {
  if (isReducedMotion()) return; // Respect reduced motion - no particles
  for (let i = 0; i < count; i += 1) {
    gameState.particles.push({
      x,
      y,
      vx: randomBetween(-1.8, 1.6),
      vy: randomBetween(-1.2, 1.6),
      life: randomBetween(18, 34),
      size: randomBetween(4, 10),
      color
    });
  }
}

function updateParticles() {
  gameState.particles = gameState.particles.filter((particle) => particle.life > 0);

  gameState.particles.forEach((particle) => {
    particle.x += particle.vx;
    particle.y += particle.vy;
    particle.life -= 1;
    particle.vy += 0.02;
  });
}

function makePipe() {
  const difficulty = clamp(score / 18, 0, 1);
  const gapMin = lerp(gameState.gapRange.easyMin, gameState.gapRange.hardMin, difficulty);
  const gapMax = lerp(gameState.gapRange.easyMax, gameState.gapRange.hardMax, difficulty);
  const gapHeight = randomBetween(gapMin, gapMax);
  const margin = gameHeight * 0.18;
  const gapY = randomBetween(margin, gameHeight - groundHeight - margin - gapHeight);
  const width = randomBetween(viewportConfig.pipeWidthMin, viewportConfig.pipeWidthMax);

  return {
    x: gameWidth + width,
    width,
    gapY,
    gapHeight,
    passed: false,
    alpha: 0,
    buildingSprite: buildingSprites[Math.floor(Math.random() * buildingSprites.length)],
    topBuildingSprite: buildingSprites[Math.floor(Math.random() * buildingSprites.length)]
  };
}

function updatePipes(timestamp) {
  if (timestamp - gameState.lastPipeAt >= gameState.spawnInterval) {
    gameState.pipes.push(makePipe());
    gameState.lastPipeAt = timestamp;
  }

  gameState.pipes = gameState.pipes.filter((pipe) => pipe.x + pipe.width > -80 || (pipe.alpha || 0) > 0.02);

  gameState.pipes.forEach((pipe) => {
    pipe.x -= gameState.pipeSpeed;

    if (pipe.alpha === undefined) pipe.alpha = 0;
    if (pipe.x > gameWidth - 100) {
      pipe.alpha = lerp(pipe.alpha, clamp((gameWidth + 180 - pipe.x) / 280, 0, 1), 0.22);
    } else if (pipe.x < 180) {
      pipe.alpha = lerp(pipe.alpha, clamp((pipe.x + pipe.width + 100) / 190, 0, 1), 0.25);
    } else {
      pipe.alpha = lerp(pipe.alpha, 1, 0.18);
    }

    if (!pipe.passed && pipe.x + pipe.width < gameState.bird.x) {
      pipe.passed = true;
      score += 1;
      scoreValue.textContent = String(score);
      gameState.pipeSpeed = Math.min(viewportConfig.maxPipeSpeed, viewportConfig.pipeSpeed + score * 0.045);
      gameState.spawnInterval = Math.max(viewportConfig.minSpawnInterval, viewportConfig.spawnInterval - score * 18);
      spawnBurst(pipe.x + pipe.width / 2, pipe.gapY + pipe.gapHeight / 2, 10, "rgba(246, 179, 108, 0.66)");
      playTone(880, 0.05, "sine", 0.025);
    }
  });
}

function intersectsPipe(pipe) {
  const bird = gameState.bird;
  const left = bird.x - bird.radius * 0.7;
  const right = bird.x + bird.radius * 0.7;
  const top = bird.y - bird.radius * 0.7;
  const bottom = bird.y + bird.radius * 0.7;

  const topRect = getTopBuildingRect(pipe);
  const topHitsX = right > topRect.x && left < topRect.x + topRect.width;
  const hitsTop = topHitsX && top < topRect.y + topRect.height;

  const bottomRect = getBottomBuildingRect(pipe);
  const bottomHitsX = right > bottomRect.x && left < bottomRect.x + bottomRect.width;
  const hitsBottom = bottomHitsX && bottom > bottomRect.y;

  return hitsTop || hitsBottom;
}

function triggerGameOver() {
  if (gameOver) {
    return;
  }

  gameOver = true;
  hasStarted = false;

  if (score > bestScore) {
    bestScore = score;
    saveBestScore();
    bestValue.textContent = String(bestScore);
  }

  gameOverTitle.textContent = "Perhaps you don't have what it takes to be me, so maybe I should join your team?";
  updateScoreEmailLink();
  gameOverOverlay.classList.remove("fc-hidden");
  spawnBurst(gameState.bird.x, gameState.bird.y, 20, "rgba(255, 141, 116, 0.78)");
  playTone(160, 0.22, "sawtooth", 0.04);
}

function updateBird() {
  if (!hasStarted || gameOver) {
    gameState.bird.tilt += (-0.12 - gameState.bird.tilt) * 0.08;
    return;
  }

  const bird = gameState.bird;
  bird.velocity += bird.gravity;
  bird.y += bird.velocity;
  bird.tilt = clamp(bird.velocity / 12, -0.95, 1.25);

  if (bird.y + bird.radius >= gameHeight - groundHeight - 8) {
    bird.y = gameHeight - groundHeight - 8 - bird.radius;
    triggerGameOver();
  }

  if (bird.y - bird.radius <= 0) {
    bird.y = bird.radius;
    bird.velocity = 0;
  }
}

function update(timestamp) {
  updateBird();
  updateParticles();

  if (!hasStarted || gameOver) {
    return;
  }

  updatePipes(timestamp);

  if (gameState.pipes.some(intersectsPipe)) {
    triggerGameOver();
  }
}

function drawBackground(timestamp) {
  const motionScale = isReducedMotion() ? 0.08 : 1;
  const drift = timestamp * 0.02 * motionScale;
  for (let i = 0; i < 4; i += 1) {
    const x = (gameWidth * 0.2 * i + drift * (0.3 + i * 0.08)) % (gameWidth + 260) - 180;
    const y = 140 + i * 120;
    drawCloud(x, y, 1 + i * 0.2);
  }

  ctx.globalAlpha = 0.24;
  gameState.skyline.forEach((building, index) => {
    // Wrap with a positive modulo so buildings re-enter from the far edge
    // instead of drifting off-screen (JS % keeps the sign of the dividend).
    const span = gameWidth + 200;
    const shift = timestamp * 0.012 * motionScale * (index % 2 === 0 ? 1 : -1);
    const x = ((((building.x - shift) % span) + span) % span) - 120;

    ctx.fillStyle = "rgba(7, 14, 23, 0.95)";
    roundRect(ctx, x, gameHeight - groundHeight - building.height, building.width, building.height, 18, true);

    ctx.fillStyle = "rgba(246, 179, 108, 0.18)";
    for (let row = 0; row < building.height / 28; row += 1) {
      for (let column = 0; column < building.windows; column += 1) {
        if ((row + column + index) % 3 !== 0) {
          continue;
        }

        ctx.fillRect(
          x + 12 + column * 16,
          gameHeight - groundHeight - building.height + 14 + row * 20,
          6,
          10
        );
      }
    }
  });
  ctx.globalAlpha = 1;

  const floorGradient = ctx.createLinearGradient(0, gameHeight - groundHeight, 0, gameHeight);
  floorGradient.addColorStop(0, "#7d848d");
  floorGradient.addColorStop(0.18, "#666d75");
  floorGradient.addColorStop(1, "#474d54");
  ctx.fillStyle = floorGradient;
  ctx.fillRect(0, gameHeight - groundHeight, gameWidth, groundHeight);

  ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
  ctx.fillRect(0, gameHeight - groundHeight, gameWidth, 6);

  ctx.strokeStyle = "rgba(37, 42, 48, 0.42)";
  ctx.lineWidth = 3;
  const bgSeamMotion = isReducedMotion() ? 0.015 : 0.08;
  for (let x = 0; x <= gameWidth; x += 170) {
    const seamX = x - (timestamp * bgSeamMotion) % 170;
    ctx.beginPath();
    ctx.moveTo(seamX, gameHeight - groundHeight);
    ctx.lineTo(seamX, gameHeight);
    ctx.stroke();
  }

  ctx.strokeStyle = "rgba(255, 255, 255, 0.06)";
  ctx.lineWidth = 2;
  for (let y = gameHeight - groundHeight + 26; y < gameHeight; y += 28) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(gameWidth, y);
    ctx.stroke();
  }

  for (let i = 0; i < 90; i += 1) {
    const noiseX = (i * 173) % gameWidth;
    const noiseY = gameHeight - groundHeight + ((i * 29) % groundHeight);
    const shade = i % 2 === 0 ? "rgba(255, 255, 255, 0.045)" : "rgba(25, 28, 34, 0.08)";
    ctx.fillStyle = shade;
    ctx.fillRect(noiseX, noiseY, 6 + (i % 5), 3 + (i % 4));
  }
}

function drawCloud(x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = "rgba(255, 255, 255, 0.09)";
  ctx.beginPath();
  ctx.arc(0, 20, 34, 0, Math.PI * 2);
  ctx.arc(32, 0, 42, 0, Math.PI * 2);
  ctx.arc(72, 18, 30, 0, Math.PI * 2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawPipe(pipe) {
  const alpha = pipe.alpha !== undefined ? clamp(pipe.alpha, 0.02, 1) : 1;
  ctx.globalAlpha = alpha;
  const topHeight = pipe.gapY;
  const bottomY = pipe.gapY + pipe.gapHeight;
  const bottomHeight = gameHeight - groundHeight - bottomY;
  drawTopBuildingObstacle(pipe.x, pipe.width, topHeight, pipe.topBuildingSprite);
  drawBottomBuildingObstacle(pipe.x, pipe.width, bottomY, bottomHeight, pipe.buildingSprite);
  ctx.globalAlpha = 1;
}

function drawBird(timestamp) {
  const bird = gameState.bird;
  const bobAmount = isReducedMotion() ? 0 : 12;
  const bob = !hasStarted && !gameOver ? Math.sin(timestamp * 0.004) * bobAmount : 0;

  ctx.save();
  ctx.translate(bird.x, bird.y + bob);
  ctx.rotate(bird.tilt);

  if (faceImage.complete && faceImage.naturalWidth > 0) {
    const source = faceSpriteBounds || {
      x: 0,
      y: 0,
      width: faceImage.naturalWidth,
      height: faceImage.naturalHeight
    };
    const maxSize = bird.radius * 2.45;
    const aspectRatio = (source.width / source.height) * (displayScaleY / displayScaleX);
    let drawWidth = maxSize;
    let drawHeight = drawWidth / aspectRatio;

    if (drawHeight > maxSize) {
      drawHeight = maxSize;
      drawWidth = drawHeight * aspectRatio;
    }

    ctx.drawImage(
      faceImage,
      source.x,
      source.y,
      source.width,
      source.height,
      -drawWidth / 2,
      -drawHeight / 2,
      drawWidth,
      drawHeight
    );
  } else {
    ctx.fillStyle = "#f6b36c";
    ctx.beginPath();
    ctx.arc(0, 0, bird.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawParticles() {
  gameState.particles.forEach((particle) => {
    ctx.globalAlpha = Math.max(0, particle.life / 34);
    ctx.fillStyle = particle.color;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.size * 0.5, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
}

function render(timestamp) {
  ctx.clearRect(0, 0, stageWidth, stageHeight);

  const skyGradient = ctx.createLinearGradient(0, 0, 0, stageHeight);
  skyGradient.addColorStop(0, "#102334");
  skyGradient.addColorStop(0.45, "#173750");
  skyGradient.addColorStop(1, "#081018");
  ctx.fillStyle = skyGradient;
  ctx.fillRect(0, 0, stageWidth, stageHeight);

  const groundY = viewportOffsetY + (gameHeight - groundHeight) * viewportScale;
  const floorGradient = ctx.createLinearGradient(0, groundY, 0, stageHeight);
  floorGradient.addColorStop(0, "#7d848d");
  floorGradient.addColorStop(0.18, "#666d75");
  floorGradient.addColorStop(1, "#474d54");
  ctx.fillStyle = floorGradient;
  ctx.fillRect(0, groundY, stageWidth, stageHeight - groundY);

  ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
  ctx.fillRect(0, groundY, stageWidth, 6);

  const seamMotion = isReducedMotion() ? 0.015 : 0.08;
  ctx.strokeStyle = "rgba(37, 42, 48, 0.42)";
  ctx.lineWidth = 3;
  for (let x = 0; x <= stageWidth; x += 170) {
    const seamX = x - (timestamp * seamMotion % 170);
    ctx.beginPath();
    ctx.moveTo(seamX, groundY);
    ctx.lineTo(seamX, stageHeight);
    ctx.stroke();
  }

  ctx.strokeStyle = "rgba(255, 255, 255, 0.06)";
  ctx.lineWidth = 2;
  for (let y = groundY + 26; y < stageHeight; y += 28) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(stageWidth, y);
    ctx.stroke();
  }

  for (let i = 0; i < 90; i += 1) {
    const noiseX = (i * 173) % stageWidth;
    const noiseY = groundY + ((i * 29) % (stageHeight - groundY));
    const shade = i % 2 === 0 ? "rgba(255, 255, 255, 0.045)" : "rgba(25, 28, 34, 0.08)";
    ctx.fillStyle = shade;
    ctx.fillRect(noiseX, noiseY, 6 + (i % 5), 3 + (i % 4));
  }

  ctx.save();
  ctx.translate(viewportOffsetX, viewportOffsetY);
  ctx.scale(viewportScale, viewportScale);
  drawBackground(timestamp);
  gameState.pipes.forEach(drawPipe);
  drawParticles();
  drawBird(timestamp);
  ctx.restore();
}

// Physics constants are tuned per 60fps frame. Step the simulation on a fixed
// clock so the game plays at the same speed on 30fps (iOS Low Power Mode) and
// 90/120Hz displays instead of running at half or double speed.
const SIM_STEP = 1000 / 60;
const MAX_STEPS_PER_FRAME = 5;
let simAccumulator = 0;
let simClock = 0;

function loop(timestamp) {
  window.requestAnimationFrame(loop);

  if (document.hidden) {
    lastFrameTime = 0;
    return;
  }

  const elapsed = lastFrameTime ? timestamp - lastFrameTime : SIM_STEP;
  lastFrameTime = timestamp;
  simAccumulator = Math.min(simAccumulator + elapsed, SIM_STEP * MAX_STEPS_PER_FRAME);

  while (simAccumulator >= SIM_STEP) {
    simClock += SIM_STEP;
    update(simClock);
    simAccumulator -= SIM_STEP;
  }

  render(timestamp);
}

function playTone(frequency, duration, type, volume) {
  if (muted || !audioCtx || isReducedMotion()) {
    return;
  }

  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }

  const oscillator = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  const now = audioCtx.currentTime;

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, now);
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  oscillator.connect(gain);
  gain.connect(audioCtx.destination);
  oscillator.start(now);
  oscillator.stop(now + duration);
}

function toggleMute(event) {
  // After a mouse click, hand focus back so Space keeps controlling the game.
  if (event?.detail > 0) muteButton.blur();
  muted = !muted;
  muteButton.setAttribute("aria-pressed", muted ? "true" : "false");
  muteButton.setAttribute("aria-label", muted ? "Unmute sound effects" : "Mute sound effects");
}

function updateScoreEmailLink() {
  const subject = encodeURIComponent(`Flappy-Colin score: ${score}`);
  const body = encodeURIComponent(
    `Hey Colin,\n\nI just scored ${score} on Flappy-Colin and figured I'd say let's chat.\n\n- Sent from Flappy-Colin`
  );
  scoreEmailLink.href = `mailto:me@colinulmer.com?subject=${subject}&body=${body}`;
}

function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function lerp(start, end, amount) {
  return start + (end - start) * amount;
}

function getOpaqueImageBounds(image) {
  const cacheKey = image.src;
  if (spriteBoundsCache.has(cacheKey)) {
    return spriteBoundsCache.get(cacheKey);
  }

  const sampleCanvas = document.createElement("canvas");
  sampleCanvas.width = image.naturalWidth;
  sampleCanvas.height = image.naturalHeight;

  const sampleContext = sampleCanvas.getContext("2d", { willReadFrequently: true });
  sampleContext.drawImage(image, 0, 0);

  const { data, width, height } = sampleContext.getImageData(0, 0, sampleCanvas.width, sampleCanvas.height);
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;

  const step = 2;
  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      const alpha = data[(y * width + x) * 4 + 3];
      if (alpha > 8) {
        minX = Math.min(minX, x);
        minY = Math.min(minY, y);
        maxX = Math.max(maxX, x + step - 1);
        maxY = Math.max(maxY, y + step - 1);
      }
    }
  }

  let bounds = null;
  if (maxX >= minX && maxY >= minY) {
    bounds = {
      x: minX,
      y: minY,
      width: maxX - minX + 1,
      height: maxY - minY + 1
    };
  }
  spriteBoundsCache.set(cacheKey, bounds);
  return bounds;
}

function createSpriteAsset(src) {
  const image = new Image();
  const asset = { image, bounds: null };
  image.src = src;
  image.addEventListener("load", () => {
    asset.bounds = getOpaqueImageBounds(image);
  });
  return asset;
}

function drawBottomBuildingObstacle(x, width, y, height, spriteAsset) {
  const rect = getFittedSpriteRect(x, y, width, height, spriteAsset, "bottom");
  if (rect.height <= 0) {
    return;
  }

  const spriteImage = spriteAsset?.image;
  const spriteBounds = spriteAsset?.bounds;

  if (!spriteImage?.complete || !spriteBounds) {
    ctx.fillStyle = "rgba(225, 229, 234, 0.92)";
    roundRect(ctx, rect.x, rect.y, rect.width, rect.height, 18, true);
    return;
  }

  ctx.drawImage(
    spriteImage,
    spriteBounds.x,
    spriteBounds.y,
    spriteBounds.width,
    spriteBounds.height,
    rect.x,
    rect.y,
    rect.width,
    rect.height
  );
}

function drawTopBuildingObstacle(x, width, height, spriteAsset) {
  if (height <= 0) {
    return;
  }

  const spriteImage = spriteAsset?.image;
  const spriteBounds = spriteAsset?.bounds;

  if (!spriteImage?.complete || !spriteBounds) {
    ctx.fillStyle = "rgba(225, 229, 234, 0.92)";
    roundRect(ctx, x, 0, width, height, 18, true);
    return;
  }

  const rect = getTopBuildingRect({
    x,
    width,
    gapY: height,
    topBuildingSprite: spriteAsset
  });

  ctx.save();
  ctx.translate(rect.x + rect.width / 2, rect.y + rect.height / 2);
  ctx.scale(1, -1);
  ctx.drawImage(
    spriteImage,
    spriteBounds.x,
    spriteBounds.y,
    spriteBounds.width,
    spriteBounds.height,
    -rect.width / 2,
    -rect.height / 2,
    rect.width,
    rect.height
  );
  ctx.restore();
}

function getBottomBuildingRect(pipe) {
  const y = pipe.gapY + pipe.gapHeight;
  const height = gameHeight - groundHeight - y;
  return getFittedSpriteRect(pipe.x, y, pipe.width, height, pipe.buildingSprite, "bottom");
}

function getTopBuildingRect(pipe) {
  return getFittedSpriteRect(pipe.x, 0, pipe.width, pipe.gapY, pipe.topBuildingSprite, "top");
}

function getFittedSpriteRect(x, y, width, height, spriteAsset, anchor) {
  const spriteImage = spriteAsset?.image;
  const spriteBounds = spriteAsset?.bounds;

  if (!spriteImage?.complete || !spriteBounds || height <= 0) {
    return {
      x,
      y,
      width,
      height
    };
  }

  const aspectRatio = spriteBounds.width / spriteBounds.height;
  let drawWidth = width;
  let drawHeight = drawWidth / aspectRatio;

  if (drawHeight > height) {
    drawHeight = height;
    drawWidth = drawHeight * aspectRatio;
  }

  return {
    x: x + (width - drawWidth) / 2,
    y: anchor === "top" ? y : y + (height - drawHeight),
    width: drawWidth,
    height: drawHeight
  };
}

function roundRect(context, x, y, width, height, radius, fill = false, stroke = false) {
  const r = Math.min(radius, width / 2, height / 2);
  context.beginPath();
  context.moveTo(x + r, y);
  context.arcTo(x + width, y, x + width, y + height, r);
  context.arcTo(x + width, y + height, x, y + height, r);
  context.arcTo(x, y + height, x, y, r);
  context.arcTo(x, y, x + width, y, r);
  context.closePath();

  if (fill) {
    context.fill();
  }

  if (stroke) {
    context.stroke();
  }
}

function onPrimaryAction(event) {
  if (event) {
    event.preventDefault();
  }

  flap();
}

window.addEventListener("resize", resizeCanvas);

window.addEventListener("keydown", (event) => {
  // Leave browser shortcuts alone (Cmd/Ctrl+R used to restart the game
  // instead of reloading the page).
  if (event.metaKey || event.ctrlKey || event.altKey) {
    return;
  }

  if (event.code === "Space" || event.code === "ArrowUp") {
    // Space on a focused button or link should activate it, not flap.
    if (event.code === "Space" && event.target.closest("button, a") && !event.target.closest(".fc-hidden")) {
      return;
    }
    event.preventDefault();
    // A held key auto-repeats; one press is one flap.
    if (!event.repeat) {
      flap();
    }
    return;
  }

  if (event.key.toLowerCase() === "r" && !event.repeat) {
    event.preventDefault();
    restartGame();
  }
});

canvas.addEventListener("pointerdown", onPrimaryAction);
startButton.addEventListener("click", startGame);
restartButton.addEventListener("click", restartGame);
muteButton.addEventListener("click", toggleMute);

resizeCanvas();
window.requestAnimationFrame(loop);
