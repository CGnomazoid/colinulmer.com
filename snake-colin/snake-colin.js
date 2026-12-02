const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d", { alpha: true });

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
const gameStage = document.getElementById("gameStage");
const dpad = document.getElementById("dpad");

const FACE_IMAGE_PATH = "../assets/images/flappy-colin-face.webp";
const LOCAL_STORAGE_KEY = "snake-colin-best-score";

const COLS = 20;
const ROWS = 20;
const CELL = 32;
const logicalSize = COLS * CELL; // 640

let displayScale = 1;
let offsetX = 0;
let offsetY = 0;
let stageWidth = 640;
let stageHeight = 640;

const faceImage = new Image();
faceImage.src = FACE_IMAGE_PATH;

let muted = false;
let hasStarted = false;
let gameOver = false;
let paused = false;
let score = 0;
let bestScore = loadBestScore();
let moveInterval = 155;
let lastMoveTime = 0;

let snake = [];
let dir = { x: 1, y: 0 };
let nextDir = { x: 1, y: 0 };
// Up to two buffered turns, so a quick double swipe (a U-turn) isn't dropped
// when both land within one move tick.
let dirQueue = [];
const MAX_QUEUED_TURNS = 2;
let food = { x: 14, y: 10 };
let particles = [];

const audioCtx = window.AudioContext ? new window.AudioContext() : null;
const prefersCoarsePointer = window.matchMedia("(pointer: coarse)").matches;
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function isReducedMotion() {
  return prefersReducedMotion.matches;
}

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

function resizeCanvas() {
  const rect = gameStage.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;

  stageWidth = rect.width;
  stageHeight = rect.height;

  displayScale = Math.min(stageWidth / logicalSize, stageHeight / logicalSize);
  offsetX = Math.floor((stageWidth - logicalSize * displayScale) / 2);
  offsetY = Math.floor((stageHeight - logicalSize * displayScale) / 2);

  canvas.style.width = `${stageWidth}px`;
  canvas.style.height = `${stageHeight}px`;

  canvas.width = Math.round(stageWidth * dpr);
  canvas.height = Math.round(stageHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function resetGame() {
  hasStarted = false;
  gameOver = false;
  paused = false;
  score = 0;
  moveInterval = 155;
  lastMoveTime = 0;
  particles = [];

  initSnake();
  placeFood();

  scoreValue.textContent = "0";
  bestValue.textContent = String(bestScore);

  gameOverOverlay.classList.add("sc-hidden");
  startOverlay.classList.remove("sc-hidden");

  const helpText = prefersCoarsePointer
    ? "Swipe on the board or use the arrows to steer."
    : "Arrow keys or WASD to steer. Space to pause/resume. R to restart.";
  gameHelp.innerHTML = isReducedMotion()
    ? helpText + " <span style=\"opacity:0.6\">(reduced motion)</span>"
    : helpText;
  gameHelp.classList.remove("sc-help-hidden");

  updateScoreEmailLink();
}

function initSnake() {
  snake = [
    { x: 7, y: 10 },
    { x: 6, y: 10 },
    { x: 5, y: 10 },
    { x: 4, y: 10 }
  ];
  dir = { x: 1, y: 0 };
  nextDir = { x: 1, y: 0 };
  dirQueue = [];
}

// Pick uniformly from the free cells. (Random retries could give up on a long
// snake and drop the food underneath it.)
function placeFood() {
  const taken = new Set(snake.map((seg) => seg.y * COLS + seg.x));
  const free = [];
  for (let i = 0; i < COLS * ROWS; i++) {
    if (!taken.has(i)) free.push(i);
  }
  if (!free.length) return; // Board is full; leave the food where it is.
  const cell = free[Math.floor(Math.random() * free.length)];
  food = { x: cell % COLS, y: Math.floor(cell / COLS) };
}

function startGame() {
  if (gameOver) return;
  hasStarted = true;
  // Don't leave focus on a button inside the overlay that's about to hide.
  if (document.activeElement?.closest(".sc-overlay")) document.activeElement.blur();
  startOverlay.classList.add("sc-hidden");
  gameHelp.classList.add("sc-help-hidden");
  lastMoveTime = performance.now();
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
}

function restartGame() {
  resetGame();
  startGame();
}

function isOpposite(a, b) {
  return a.x === -b.x && a.y === -b.y;
}

function setDirection(newDir) {
  if (!hasStarted || gameOver || paused) return;
  const last = dirQueue.length ? dirQueue[dirQueue.length - 1] : dir;
  if (isOpposite(newDir, last) || (newDir.x === last.x && newDir.y === last.y)) return;
  if (dirQueue.length >= MAX_QUEUED_TURNS) return;
  dirQueue.push({ x: newDir.x, y: newDir.y });
}

function stepMove() {
  if (dirQueue.length) {
    nextDir = dirQueue.shift();
  }
  dir = { x: nextDir.x, y: nextDir.y };

  const head = snake[0];
  const nx = head.x + dir.x;
  const ny = head.y + dir.y;

  const willEat = food.x === nx && food.y === ny;

  // wall check
  if (nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS) {
    endGame();
    return;
  }

  // body check (ignore tail if not eating)
  const bodyLen = willEat ? snake.length : Math.max(0, snake.length - 1);
  for (let i = 0; i < bodyLen; i++) {
    if (snake[i].x === nx && snake[i].y === ny) {
      endGame();
      return;
    }
  }

  snake.unshift({ x: nx, y: ny });

  if (willEat) {
    score += 1;
    scoreValue.textContent = String(score);
    updateScoreEmailLink();

    placeFood();
    spawnParticles(nx * CELL + CELL / 2, ny * CELL + CELL / 2, 7, "rgba(246,179,108,0.92)");
    playEatSound();

    if (score % 3 === 0 && moveInterval > 82) {
      moveInterval = Math.max(82, moveInterval - 6);
    }
  } else {
    snake.pop();
  }
}

function endGame() {
  gameOver = true;
  const head = snake[0];
  const hx = head.x * CELL + CELL / 2;
  const hy = head.y * CELL + CELL / 2;

  if (score > bestScore) {
    bestScore = score;
    saveBestScore();
    bestValue.textContent = String(bestScore);
  }

  gameOverTitle.textContent = "Perhaps you don't have what it takes to be me, so maybe I should join your team?";

  updateScoreEmailLink();
  gameOverOverlay.classList.remove("sc-hidden");

  spawnParticles(hx, hy, 14, "rgba(255, 141, 116, 0.85)");
  playDeathSound();
}

function updateScoreEmailLink() {
  const subject = encodeURIComponent(`Snake-Colin creep: ${score}`);
  const body = encodeURIComponent(
    `Hey Colin,\n\nI just got a ${score}-long creep on Snake Colin. The scope got me.\n\n- Sent from Snake-Colin`
  );
  scoreEmailLink.href = `mailto:me@colinulmer.com?subject=${subject}&body=${body}`;
}

function getDirAngle(d) {
  if (d.x === 1) return 0;
  if (d.x === -1) return Math.PI;
  if (d.y === 1) return Math.PI / 2;
  if (d.y === -1) return -Math.PI / 2;
  return 0;
}

function spawnParticles(cx, cy, count, color) {
  if (isReducedMotion()) return;
  for (let i = 0; i < count; i++) {
    const ang = Math.random() * Math.PI * 2;
    const spd = 0.7 + Math.random() * 1.9;
    particles.push({
      x: cx,
      y: cy,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - 0.2,
      life: 260 + Math.random() * 240,
      maxLife: 520,
      size: 2.2 + Math.random() * 2.4,
      color
    });
  }
}

function updateAndDrawParticles() {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.018;
    p.life -= 15;
    if (p.life <= 0) {
      particles.splice(i, 1);
      continue;
    }
    const alpha = Math.max(0.08, p.life / p.maxLife);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function draw(timestamp) {
  ctx.clearRect(0, 0, stageWidth, stageHeight);

  // soft stage bg behind playfield (letterbox)
  ctx.fillStyle = "rgba(4, 8, 13, 0.45)";
  ctx.fillRect(0, 0, stageWidth, stageHeight);

  ctx.save();
  ctx.translate(offsetX, offsetY);
  ctx.scale(displayScale, displayScale);

  // playfield background
  ctx.fillStyle = "#0a111a";
  ctx.fillRect(0, 0, logicalSize, logicalSize);

  // subtle inset border
  ctx.strokeStyle = "rgba(255, 255, 255, 0.09)";
  ctx.lineWidth = 2;
  ctx.strokeRect(3, 3, logicalSize - 6, logicalSize - 6);

  // grid lines
  ctx.strokeStyle = "rgba(255, 255, 255, 0.045)";
  ctx.lineWidth = 1;
  for (let i = 0; i <= COLS; i++) {
    const x = i * CELL;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, logicalSize);
    ctx.stroke();
  }
  for (let i = 0; i <= ROWS; i++) {
    const y = i * CELL;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(logicalSize, y);
    ctx.stroke();
  }

  // food (glowing feature orb)
  const fx = food.x * CELL + CELL / 2;
  const fy = food.y * CELL + CELL / 2;
  const pulse = isReducedMotion() ? 0 : Math.sin((timestamp || 0) * 0.0055) * 1.8;

  ctx.fillStyle = "#f6b36c";
  ctx.beginPath();
  ctx.arc(fx, fy, 8.5 + pulse * 0.18, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgba(255, 250, 235, 0.95)";
  ctx.beginPath();
  ctx.arc(fx - 2.2, fy - 2.2, 3.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "rgba(137, 241, 255, 0.55)";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(fx, fy, 12 + pulse * 0.22, 0, Math.PI * 2);
  ctx.stroke();

  // snake
  for (let i = snake.length - 1; i >= 0; i--) {
    const seg = snake[i];
    const px = seg.x * CELL + CELL / 2;
    const py = seg.y * CELL + CELL / 2;

    if (i === 0) {
      // HEAD - circular masked face
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(getDirAngle(dir));

      // dark backing
      ctx.fillStyle = "rgba(10, 14, 20, 0.92)";
      ctx.beginPath();
      ctx.arc(0, 0, CELL * 0.475, 0, Math.PI * 2);
      ctx.fill();

      // clip + face
      ctx.beginPath();
      ctx.arc(0, 0, CELL * 0.425, 0, Math.PI * 2);
      ctx.clip();

      if (faceImage.complete && faceImage.naturalWidth > 0) {
        const s = CELL * 0.87;
        ctx.drawImage(faceImage, -s / 2, -s / 2, s, s);
      } else {
        ctx.fillStyle = "#f6b36c";
        ctx.beginPath();
        ctx.arc(0, 0, CELL * 0.36, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // head ring
      ctx.strokeStyle = "rgba(246, 179, 108, 0.9)";
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.arc(px, py, CELL * 0.475, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      // body segments - rounded squares with taper
      const progress = i / Math.max(1, snake.length);
      const base = CELL * 0.39;
      const br = Math.max(5.5, base - progress * 3.5);

      const bx = seg.x * CELL + (CELL - br * 2) / 2;
      const by = seg.y * CELL + (CELL - br * 2) / 2;

      ctx.fillStyle = i % 2 === 0 ? "#f4a15f" : "#e88f4a";
      ctx.beginPath();
      if (typeof ctx.roundRect === "function") {
        ctx.roundRect(bx, by, br * 2, br * 2, 6);
      } else {
        ctx.rect(bx, by, br * 2, br * 2);
      }
      ctx.fill();

      ctx.strokeStyle = "rgba(255,255,255,0.16)";
      ctx.lineWidth = 1.25;
      ctx.stroke();
    }
  }

  updateAndDrawParticles();

  // paused overlay text inside field
  if (paused) {
    ctx.fillStyle = "rgba(6, 10, 16, 0.78)";
    ctx.fillRect(72, 258, logicalSize - 144, 124);

    ctx.strokeStyle = "rgba(255,255,255,0.1)";
    ctx.lineWidth = 1;
    ctx.strokeRect(72, 258, logicalSize - 144, 124);

    ctx.fillStyle = "#f5efe3";
    ctx.font = "700 38px Montserrat, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("PAUSED", logicalSize / 2, 312);

    ctx.font = "500 13px Montserrat, sans-serif";
    ctx.fillStyle = "rgba(245,239,227,0.7)";
    ctx.fillText(prefersCoarsePointer ? "Tap to resume" : "Press P or Space to resume", logicalSize / 2, 345);
  }

  ctx.restore();

  // corner accent lines (outside scaled area for polish)
  ctx.strokeStyle = "rgba(246,179,108,0.12)";
  ctx.lineWidth = 1;
  const m = 14;
  ctx.beginPath();
  ctx.moveTo(m, m);
  ctx.lineTo(m + 28, m);
  ctx.moveTo(m, m);
  ctx.lineTo(m, m + 28);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(stageWidth - m, m);
  ctx.lineTo(stageWidth - m - 28, m);
  ctx.moveTo(stageWidth - m, m);
  ctx.lineTo(stageWidth - m, m + 28);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(m, stageHeight - m);
  ctx.lineTo(m + 28, stageHeight - m);
  ctx.moveTo(m, stageHeight - m);
  ctx.lineTo(m, stageHeight - m - 28);
  ctx.stroke();
}

function loop(timestamp) {
  window.requestAnimationFrame(loop);

  if (document.hidden) {
    return;
  }

  const now = timestamp || performance.now();

  if (hasStarted && !gameOver && !paused) {
    if (now - lastMoveTime >= moveInterval) {
      stepMove();
      lastMoveTime = now;
    }
  }

  draw(now);
}

function playTone(frequency, duration, type, volume) {
  if (muted || !audioCtx || isReducedMotion()) return;
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  const now = audioCtx.currentTime;
  osc.type = type || "sine";
  osc.frequency.setValueAtTime(frequency, now);
  gain.gain.setValueAtTime(volume || 0.2, now);
  gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + duration);
}

function playEatSound() {
  playTone(880, 0.09, "triangle", 0.22);
  setTimeout(() => playTone(1320, 0.06, "sine", 0.13), 38);
}

function playDeathSound() {
  playTone(180, 0.32, "sawtooth", 0.18);
  setTimeout(() => playTone(92, 0.28, "sine", 0.11), 70);
}

function toggleMute(event) {
  // After a mouse click, hand focus back so Space keeps controlling the game.
  if (event?.detail > 0) muteButton.blur();
  muted = !muted;
  muteButton.setAttribute("aria-pressed", muted ? "true" : "false");
  muteButton.setAttribute("aria-label", muted ? "Unmute sound effects" : "Mute sound effects");
}

function togglePause() {
  if (!hasStarted || gameOver) return;
  paused = !paused;
  if (!paused) {
    lastMoveTime = performance.now();
  }
}

// A button or link that is on screen (not left focused inside a faded-out overlay).
function isVisibleControl(target) {
  return Boolean(target.closest("button, a")) && !target.closest(".sc-hidden");
}

function handleKey(e) {
  // Leave browser shortcuts alone (Cmd+P, Ctrl+S, Cmd+D, ...).
  if (e.metaKey || e.ctrlKey || e.altKey) return;

  const k = e.key.toLowerCase();

  if (k === " " || k === "spacebar") {
    // Space on a focused button or link should activate it, not pause.
    if (isVisibleControl(e.target)) return;
    e.preventDefault();
    if (!hasStarted && !gameOver) {
      startGame();
    } else if (gameOver) {
      restartGame();
    } else {
      togglePause();
    }
    return;
  }

  if (k === "r") {
    e.preventDefault();
    if (gameOver) restartGame();
    else resetGame();
    return;
  }

  if (k === "p") {
    e.preventDefault();
    togglePause();
    return;
  }

  if (gameOver || paused) return;

  let nd = null;
  if (k === "arrowup" || k === "w") nd = { x: 0, y: -1 };
  else if (k === "arrowdown" || k === "s") nd = { x: 0, y: 1 };
  else if (k === "arrowleft" || k === "a") nd = { x: -1, y: 0 };
  else if (k === "arrowright" || k === "d") nd = { x: 1, y: 0 };

  if (nd) {
    e.preventDefault();
    if (!hasStarted) startGame();
    setDirection(nd);
  }
}

const SWIPE_THRESHOLD = 18;
let touchStart = null;
let swipedThisTouch = false;

function swipeDirection(dx, dy) {
  if (Math.abs(dx) > Math.abs(dy)) {
    return dx > 0 ? { x: 1, y: 0 } : { x: -1, y: 0 };
  }
  return dy > 0 ? { x: 0, y: 1 } : { x: 0, y: -1 };
}

function isUiTarget(target) {
  return Boolean(target.closest(".sc-overlay, button, a"));
}

function setupTouch() {
  // Buttons and overlay links must keep their default behavior; cancelling
  // their touches would swallow the click on iOS/Android.
  gameStage.addEventListener("touchstart", (e) => {
    if (isUiTarget(e.target) || e.touches.length !== 1) {
      touchStart = null;
      return;
    }
    const t = e.touches[0];
    touchStart = { x: t.clientX, y: t.clientY };
    swipedThisTouch = false;
    if (e.cancelable) e.preventDefault();
  }, { passive: false });

  // Turn as soon as the finger has travelled far enough rather than waiting
  // for touchend, and re-anchor so one continuous drag can chain turns.
  gameStage.addEventListener("touchmove", (e) => {
    if (!touchStart) return;
    if (e.cancelable) e.preventDefault();

    const t = e.touches[0];
    const dx = t.clientX - touchStart.x;
    const dy = t.clientY - touchStart.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_THRESHOLD) return;

    const nd = swipeDirection(dx, dy);
    if (!hasStarted && !gameOver) startGame();
    if (!gameOver) setDirection(nd);
    swipedThisTouch = true;
    touchStart = { x: t.clientX, y: t.clientY };
  }, { passive: false });

  gameStage.addEventListener("touchend", (e) => {
    if (!touchStart) return;
    if (e.cancelable) e.preventDefault();

    // A plain tap starts, restarts, or resumes. It never pauses mid-game:
    // short flicks register as taps and accidental pauses feel broken.
    if (!swipedThisTouch) {
      if (gameOver) restartGame();
      else if (!hasStarted) startGame();
      else if (paused) togglePause();
    }
    touchStart = null;
  }, { passive: false });

  gameStage.addEventListener("touchcancel", () => { touchStart = null; });
}

function setupDpad() {
  if (!dpad) return;

  const dirs = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 }
  };

  // pointerdown instead of click so turns land the instant a finger touches.
  dpad.addEventListener("pointerdown", (e) => {
    const button = e.target.closest("[data-dir]");
    if (!button) return;
    e.preventDefault();

    if (gameOver) {
      restartGame();
      return;
    }
    if (!hasStarted) startGame();
    if (paused) togglePause();
    setDirection(dirs[button.dataset.dir]);
  });

  dpad.addEventListener("contextmenu", (e) => e.preventDefault());
}

function setupPointerStart() {
  // Mouse click on stage to start/restart when idle or game over. Touch is
  // handled in setupTouch. Ignore UI so overlay buttons and links work.
  gameStage.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "touch" || isUiTarget(e.target)) {
      return;
    }
    if (gameOver) {
      restartGame();
    } else if (!hasStarted) {
      startGame();
    }
    // during play we rely on keyboard + swipe only
  });
}

function setupAutoPause() {
  // Switching apps or locking the phone mid-run shouldn't cost the game.
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && hasStarted && !gameOver && !paused) {
      togglePause();
    }
  });
}

function setupButtons() {
  startButton.addEventListener("click", startGame);
  restartButton.addEventListener("click", restartGame);
  muteButton.addEventListener("click", toggleMute);
}

function setupKeyboard() {
  window.addEventListener("keydown", handleKey, { passive: false });
}

function init() {
  bestValue.textContent = String(bestScore);
  resizeCanvas();
  window.addEventListener("resize", () => {
    resizeCanvas();
  });

  resetGame();
  setupButtons();
  setupKeyboard();
  setupTouch();
  setupDpad();
  setupPointerStart();
  setupAutoPause();

  window.requestAnimationFrame(loop);

  setTimeout(() => {
    if (!hasStarted && particles.length === 0) {
      const fx = food.x * CELL + CELL / 2;
      const fy = food.y * CELL + CELL / 2;
      for (let i = 0; i < 3; i++) {
        particles.push({
          x: fx + (Math.random() - 0.5) * 6,
          y: fy + (Math.random() - 0.5) * 6,
          vx: (Math.random() - 0.5) * 0.6,
          vy: (Math.random() - 0.5) * 0.6,
          life: 120 + Math.random() * 80,
          maxLife: 200,
          size: 1.6,
          color: "rgba(246,179,108,0.5)"
        });
      }
    }
  }, 420);
}

init();
