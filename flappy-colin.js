const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const startOverlay = document.getElementById("startOverlay");
const gameOverOverlay = document.getElementById("gameOverOverlay");
const startButton = document.getElementById("startButton");
const restartButton = document.getElementById("restartButton");
const scoreValue = document.getElementById("scoreValue");
const bestValue = document.getElementById("bestValue");
const statusValue = document.getElementById("statusValue");
const gameOverTitle = document.getElementById("gameOverTitle");
const gameOverSummary = document.getElementById("gameOverSummary");
const muteButton = document.getElementById("muteButton");
const scoreEmailLink = document.getElementById("scoreEmailLink");
const gameHelp = document.getElementById("gameHelp");

const FACE_IMAGE_PATH = "assets/images/flappy-colin-face.webp";
const BUILDING_IMAGE_PATHS = [
  "assets/images/flappy-colin-buildings/01.webp",
  "assets/images/flappy-colin-buildings/02.webp",
  "assets/images/flappy-colin-buildings/03.webp",
  "assets/images/flappy-colin-buildings/04.webp",
  "assets/images/flappy-colin-buildings/05.webp",
  "assets/images/flappy-colin-buildings/06.webp",
  "assets/images/flappy-colin-buildings/07.webp",
  "assets/images/flappy-colin-buildings/08.webp",
  "assets/images/flappy-colin-buildings/09.webp"
];
const LOCAL_STORAGE_KEY = "flappy-colin-best-score";
const STATUS_LINES = [
  "Blocking out the run",
  "In production",
  "Show control is stable",
  "Somehow ahead of schedule",
  "Absolutely flying"
];
const GAME_WIDTH = 1400;
const GAME_HEIGHT = 960;
const GROUND_HEIGHT = 96;

canvas.width = GAME_WIDTH;
canvas.height = GAME_HEIGHT;

const faceImage = new Image();
faceImage.src = FACE_IMAGE_PATH;
const buildingSprites = BUILDING_IMAGE_PATHS.map((src) => createSpriteAsset(src));

let faceSpriteBounds = null;
let displayScaleX = 1;
let displayScaleY = 1;

let muted = false;
let animationFrame = 0;
let lastFrameTime = 0;
let hasStarted = false;
let gameOver = false;
let score = 0;
let bestScore = Number(window.localStorage.getItem(LOCAL_STORAGE_KEY) || 0);

const gameState = {
  bird: {
    x: 320,
    y: GAME_HEIGHT * 0.42,
    radius: 35.7,
    velocity: 0,
    gravity: 0.46,
    flapPower: -10.5,
    tilt: 0
  },
  pipes: [],
  particles: [],
  skyline: [],
  pipeSpeed: 4.6,
  spawnInterval: 1500,
  lastPipeAt: 0,
  gapRange: {
    easyMin: 220,
    easyMax: 280,
    hardMin: 165,
    hardMax: 220
  }
};

const audioCtx = window.AudioContext ? new window.AudioContext() : null;
const prefersCoarsePointer = window.matchMedia("(pointer: coarse)").matches;

faceImage.addEventListener("load", () => {
  faceSpriteBounds = getOpaqueImageBounds(faceImage);
});

function resizeCanvas() {
  const stage = document.getElementById("gameStage");
  const rect = stage.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  displayScaleX = rect.width / GAME_WIDTH;
  displayScaleY = rect.height / GAME_HEIGHT;

  canvas.style.width = `${rect.width}px`;
  canvas.style.height = `${rect.height}px`;

  canvas.width = Math.round(GAME_WIDTH * dpr);
  canvas.height = Math.round(GAME_HEIGHT * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function createSkyline() {
  gameState.skyline = [];
  let x = 0;

  while (x < GAME_WIDTH + 160) {
    const width = randomBetween(60, 130);
    const height = randomBetween(120, 340);
    gameState.skyline.push({
      x,
      width,
      height,
      windows: Math.max(2, Math.floor(width / 18))
    });
    x += width - randomBetween(12, 28);
  }
}

function resetGame() {
  hasStarted = false;
  gameOver = false;
  score = 0;
  lastFrameTime = 0;

  gameState.bird.y = GAME_HEIGHT * 0.42;
  gameState.bird.velocity = 0;
  gameState.bird.tilt = 0;
  gameState.pipes = [];
  gameState.particles = [];
  gameState.lastPipeAt = 0;
  gameState.pipeSpeed = 4.6;
  gameState.spawnInterval = 1500;

  scoreValue.textContent = "0";
  bestValue.textContent = String(bestScore);
  statusValue.textContent = "Warming up";
  gameOverOverlay.classList.add("fc-hidden");
  startOverlay.classList.remove("fc-hidden");
  gameHelp.innerHTML = prefersCoarsePointer
    ? "Tap anywhere to flap. Tap <kbd>Try Again</kbd> after a crash."
    : "Press <kbd>Space</kbd>, click, or tap to flap. Press <kbd>R</kbd> to restart.";
  gameHelp.classList.remove("fc-help-hidden");
  updateScoreEmailLink();
}

function startGame() {
  if (gameOver) {
    return;
  }

  hasStarted = true;
  startOverlay.classList.add("fc-hidden");
  gameHelp.classList.add("fc-help-hidden");
  statusValue.textContent = STATUS_LINES[0];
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
  const margin = 180;
  const gapY = randomBetween(margin, GAME_HEIGHT - GROUND_HEIGHT - margin - gapHeight);
  const width = randomBetween(112, 133);

  return {
    x: GAME_WIDTH + width,
    width,
    gapY,
    gapHeight,
    passed: false,
    buildingSprite: buildingSprites[Math.floor(Math.random() * buildingSprites.length)],
    topBuildingSprite: buildingSprites[Math.floor(Math.random() * buildingSprites.length)]
  };
}

function updatePipes(timestamp) {
  if (timestamp - gameState.lastPipeAt >= gameState.spawnInterval) {
    gameState.pipes.push(makePipe());
    gameState.lastPipeAt = timestamp;
  }

  gameState.pipes = gameState.pipes.filter((pipe) => pipe.x + pipe.width > -60);

  gameState.pipes.forEach((pipe) => {
    pipe.x -= gameState.pipeSpeed;

    if (!pipe.passed && pipe.x + pipe.width < gameState.bird.x) {
      pipe.passed = true;
      score += 1;
      scoreValue.textContent = String(score);
      statusValue.textContent = STATUS_LINES[Math.min(STATUS_LINES.length - 1, Math.floor(score / 3))];
      gameState.pipeSpeed = Math.min(6.6, 4.6 + score * 0.045);
      gameState.spawnInterval = Math.max(1080, 1500 - score * 18);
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

function triggerGameOver(reason) {
  if (gameOver) {
    return;
  }

  gameOver = true;
  hasStarted = false;
  statusValue.textContent = "Needs another pass";

  if (score > bestScore) {
    bestScore = score;
    window.localStorage.setItem(LOCAL_STORAGE_KEY, String(bestScore));
    bestValue.textContent = String(bestScore);
  }

  const summaries = [
    `You shipped ${score} deliverable${score === 1 ? "" : "s"} before impact.`,
    "The timeline slipped, but the vibe remained excellent.",
    "The next run probably just needs fewer client notes."
  ];

  gameOverTitle.textContent = reason;
  gameOverSummary.textContent = summaries[Math.min(summaries.length - 1, Math.floor(score / 4))];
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

  if (bird.y + bird.radius >= GAME_HEIGHT - GROUND_HEIGHT - 8) {
    bird.y = GAME_HEIGHT - GROUND_HEIGHT - 8 - bird.radius;
    triggerGameOver("Colin face-planted into the venue floor.");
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
    triggerGameOver("You were defeated by beautifully presented scope creep.");
  }
}

function drawBackground(timestamp) {
  const skyGradient = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);
  skyGradient.addColorStop(0, "#102334");
  skyGradient.addColorStop(0.45, "#173750");
  skyGradient.addColorStop(1, "#081018");
  ctx.fillStyle = skyGradient;
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  const drift = timestamp * 0.02;
  for (let i = 0; i < 4; i += 1) {
    const x = (GAME_WIDTH * 0.2 * i + drift * (0.3 + i * 0.08)) % (GAME_WIDTH + 260) - 180;
    const y = 140 + i * 120;
    drawCloud(x, y, 1 + i * 0.2);
  }

  ctx.globalAlpha = 0.24;
  gameState.skyline.forEach((building, index) => {
    const shift = (timestamp * 0.012 * (index % 2 === 0 ? 1 : -1)) % (GAME_WIDTH + 200);
    const x = ((building.x - shift) % (GAME_WIDTH + 200)) - 120;

    ctx.fillStyle = "rgba(7, 14, 23, 0.95)";
    roundRect(ctx, x, GAME_HEIGHT - GROUND_HEIGHT - building.height, building.width, building.height, 18, true);

    ctx.fillStyle = "rgba(246, 179, 108, 0.18)";
    for (let row = 0; row < building.height / 28; row += 1) {
      for (let column = 0; column < building.windows; column += 1) {
        if ((row + column + index) % 3 !== 0) {
          continue;
        }

        ctx.fillRect(
          x + 12 + column * 16,
          GAME_HEIGHT - GROUND_HEIGHT - building.height + 14 + row * 20,
          6,
          10
        );
      }
    }
  });
  ctx.globalAlpha = 1;

  const floorGradient = ctx.createLinearGradient(0, GAME_HEIGHT - GROUND_HEIGHT, 0, GAME_HEIGHT);
  floorGradient.addColorStop(0, "#7d848d");
  floorGradient.addColorStop(0.18, "#666d75");
  floorGradient.addColorStop(1, "#474d54");
  ctx.fillStyle = floorGradient;
  ctx.fillRect(0, GAME_HEIGHT - GROUND_HEIGHT, GAME_WIDTH, GROUND_HEIGHT);

  ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
  ctx.fillRect(0, GAME_HEIGHT - GROUND_HEIGHT, GAME_WIDTH, 6);

  ctx.strokeStyle = "rgba(37, 42, 48, 0.42)";
  ctx.lineWidth = 3;
  for (let x = 0; x <= GAME_WIDTH; x += 170) {
    const seamX = x - (timestamp * 0.08) % 170;
    ctx.beginPath();
    ctx.moveTo(seamX, GAME_HEIGHT - GROUND_HEIGHT);
    ctx.lineTo(seamX, GAME_HEIGHT);
    ctx.stroke();
  }

  ctx.strokeStyle = "rgba(255, 255, 255, 0.06)";
  ctx.lineWidth = 2;
  for (let y = GAME_HEIGHT - GROUND_HEIGHT + 26; y < GAME_HEIGHT; y += 28) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(GAME_WIDTH, y);
    ctx.stroke();
  }

  for (let i = 0; i < 90; i += 1) {
    const noiseX = (i * 173) % GAME_WIDTH;
    const noiseY = GAME_HEIGHT - GROUND_HEIGHT + ((i * 29) % GROUND_HEIGHT);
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
  const topHeight = pipe.gapY;
  const bottomY = pipe.gapY + pipe.gapHeight;
  const bottomHeight = GAME_HEIGHT - GROUND_HEIGHT - bottomY;
  drawTopBuildingObstacle(pipe.x, pipe.width, topHeight, pipe.topBuildingSprite);
  drawBottomBuildingObstacle(pipe.x, pipe.width, bottomY, bottomHeight, pipe.buildingSprite);
}

function drawBird(timestamp) {
  const bird = gameState.bird;
  const bob = !hasStarted && !gameOver ? Math.sin(timestamp * 0.004) * 12 : 0;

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

function drawHud() {
  if (hasStarted || gameOver) {
    return;
  }

  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(245, 239, 227, 0.9)";
  ctx.font = "700 58px Cormorant Garamond";
  ctx.fillText("Tap To Flap", GAME_WIDTH / 2, GAME_HEIGHT * 0.24);
  ctx.font = "700 24px Montserrat";
  ctx.fillStyle = "rgba(245, 239, 227, 0.65)";
  ctx.fillText("No stakeholders were harmed in the making of this prototype.", GAME_WIDTH / 2, GAME_HEIGHT * 0.24 + 42);
}

function render(timestamp) {
  ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  drawBackground(timestamp);
  gameState.pipes.forEach(drawPipe);
  drawParticles();
  drawBird(timestamp);
  drawHud();
}

function loop(timestamp) {
  const delta = timestamp - lastFrameTime;
  lastFrameTime = timestamp;

  if (delta < 60) {
    update(timestamp);
  }

  render(timestamp);
  animationFrame = window.requestAnimationFrame(loop);
}

function playTone(frequency, duration, type, volume) {
  if (muted || !audioCtx) {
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

function toggleMute() {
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

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const alpha = data[(y * width + x) * 4 + 3];

      if (alpha <= 8) {
        continue;
      }

      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);
    }
  }

  if (maxX < minX || maxY < minY) {
    return null;
  }

  return {
    x: minX,
    y: minY,
    width: maxX - minX + 1,
    height: maxY - minY + 1
  };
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
  const height = GAME_HEIGHT - GROUND_HEIGHT - y;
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
  if (event.code === "Space" || event.code === "ArrowUp") {
    onPrimaryAction(event);
  }

  if (event.key.toLowerCase() === "r") {
    event.preventDefault();
    restartGame();
  }
});

canvas.addEventListener("pointerdown", onPrimaryAction);
startButton.addEventListener("click", startGame);
restartButton.addEventListener("click", restartGame);
muteButton.addEventListener("click", toggleMute);

createSkyline();
resizeCanvas();
bestValue.textContent = String(bestScore);
resetGame();
animationFrame = window.requestAnimationFrame(loop);

window.addEventListener("beforeunload", () => {
  window.cancelAnimationFrame(animationFrame);
});
