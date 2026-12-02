const E = window.ChessEngine;

const boardEl = document.getElementById("board");
const gameStage = document.getElementById("gameStage");
const startOverlay = document.getElementById("startOverlay");
const promoOverlay = document.getElementById("promoOverlay");
const promoOptions = document.getElementById("promoOptions");
const gameOverOverlay = document.getElementById("gameOverOverlay");
const gameOverKicker = document.getElementById("gameOverKicker");
const gameOverTitle = document.getElementById("gameOverTitle");
const startButton = document.getElementById("startButton");
const restartButton = document.getElementById("restartButton");
const reviewButton = document.getElementById("reviewButton");
const newGameButton = document.getElementById("newGameButton");
const undoButton = document.getElementById("undoButton");
const muteButton = document.getElementById("muteButton");
const statusText = document.getElementById("statusText");
const winsValue = document.getElementById("winsValue");
const lossesValue = document.getElementById("lossesValue");
const drawsValue = document.getElementById("drawsValue");
const resultEmailLink = document.getElementById("resultEmailLink");
const sideButtons = document.querySelectorAll("[data-side]");
const levelButtons = document.querySelectorAll("[data-level]");

const FACE_IMAGE_PATH = "../assets/images/flappy-colin-face.webp";
const RECORD_KEY = "chess-colin-record";

// Calibrated with test matches against Stockfish's UCI_Elo limiter (Colin scored
// 50% vs. 1320 over 60 games) and engine-vs-engine matches for the rest.
// Roughly: Intern ~850, Senior ~1100, Colin ~1300, Chad ~2000.
const LEVELS = {
  intern: { label: "an intern", timeMs: 400, maxDepth: 3, noise: 200 },
  senior: { label: "a senior", timeMs: 600, maxDepth: 3, noise: 130 },
  colin: { label: "Colin", timeMs: 800, maxDepth: 3, noise: 80 },
  chad: { label: "Chad", timeMs: 1800, maxDepth: 64, noise: 0 }
};

// Even instant replies wait a beat, so it feels like Colin is considering it.
const MIN_THINK_MS = 450;
const DRAG_THRESHOLD = 6;

// ︎ keeps iOS from swapping the pawn for its emoji.
const GLYPHS = { 1: "♟︎", 2: "♞︎", 3: "♝︎", 4: "♜︎", 5: "♛︎" };
const PIECE_NAMES = { 1: "pawn", 2: "knight", 3: "bishop", 4: "rook", 5: "queen", 6: "king" };
const CROWN_SVG =
  '<svg class="cc-king-crown" viewBox="0 0 24 16" aria-hidden="true"><path d="M2 14 L3.5 4 L8.5 9 L12 2 L15.5 9 L20.5 4 L22 14 Z"></path></svg>';

let pos = E.fromFen(E.START_FEN);
let moveList = [];
let legal = [];
let playerSide = E.WHITE;
let chosenSide = "white";
let level = "senior";
let selected = 0;
let targets = new Map();
let lastMove = 0;
let thinking = false;
let choosingPromotion = false;
let started = false;
let gameOver = false;
let searchId = 0;
let drag = null;
let focusSq = E.sq(4, 1);
let muted = false;
let record = loadRecord();
// Which record bucket the finished game was counted in, so undo can take it back.
let countedResult = null;
let gameOverTimer = 0;
let cancelPromotion = null;

const squareEls = new Map();
const pendingSearches = new Map();
let worker = createWorker();

const audioCtx = window.AudioContext ? new window.AudioContext() : null;
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

/* ---------- Record ---------- */

function loadRecord() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(RECORD_KEY));
    if (saved && typeof saved.wins === "number") return saved;
  } catch (err) {
    // Private mode or corrupted value; start fresh.
  }
  return { wins: 0, losses: 0, draws: 0 };
}

function saveRecord() {
  try {
    window.localStorage.setItem(RECORD_KEY, JSON.stringify(record));
  } catch (err) {
    // Storage unavailable; the record just won't persist.
  }
}

function renderRecord() {
  winsValue.textContent = String(record.wins);
  lossesValue.textContent = String(record.losses);
  drawsValue.textContent = String(record.draws);
}

/* ---------- Engine worker ---------- */

function createWorker() {
  if (!window.Worker) return null;
  try {
    const w = new Worker("chess-worker.js?v=3");
    w.addEventListener("message", (event) => {
      const resolve = pendingSearches.get(event.data.id);
      if (!resolve) return;
      pendingSearches.delete(event.data.id);
      resolve(event.data.result);
    });
    w.addEventListener("error", () => {
      // Fall back to searching on the main thread (e.g. opened from file://).
      w.terminate();
      if (worker === w) worker = null;
      const waiting = [...pendingSearches.entries()];
      pendingSearches.clear();
      for (const [, resolve] of waiting) resolve(searchOnMainThread());
    });
    return w;
  } catch (err) {
    return null;
  }
}

function searchOnMainThread() {
  const copy = E.fromFen(E.START_FEN);
  for (const m of moveList) E.makeMove(copy, m);
  return E.search(copy, LEVELS[level]);
}

function runSearch(id) {
  if (worker) {
    return new Promise((resolve) => {
      pendingSearches.set(id, resolve);
      worker.postMessage({ id, fen: E.START_FEN, moves: moveList.slice(), options: LEVELS[level] });
    });
  }
  return new Promise((resolve) => {
    setTimeout(() => resolve(searchOnMainThread()), 30);
  });
}

function cancelSearch() {
  searchId++;
  if (thinking && worker) {
    // A busy worker can't be interrupted, so replace it.
    worker.terminate();
    pendingSearches.clear();
    worker = createWorker();
  }
  thinking = false;
}

/* ---------- Board building ---------- */

// Squares in on-screen order, top-left first, from the player's side of the board.
function displayOrder() {
  const order = [];
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const rank = playerSide === E.WHITE ? 7 - row : row;
      const file = playerSide === E.WHITE ? col : 7 - col;
      order.push(E.sq(file, rank));
    }
  }
  return order;
}

function buildBoard() {
  boardEl.textContent = "";
  squareEls.clear();
  const order = displayOrder();

  order.forEach((s, i) => {
    const row = Math.floor(i / 8);
    const col = i % 8;
    const el = document.createElement("button");
    el.type = "button";
    el.className = "cc-square";
    el.setAttribute("role", "gridcell");
    if ((E.fileOf(s) + E.rankOf(s)) % 2 === 0) el.classList.add("cc-dark");
    el.dataset.sq = String(s);
    el.tabIndex = -1;

    if (col === 0) {
      const rank = document.createElement("span");
      rank.className = "cc-coord cc-coord-rank";
      rank.textContent = String(E.rankOf(s) + 1);
      el.appendChild(rank);
    }
    if (row === 7) {
      const file = document.createElement("span");
      file.className = "cc-coord cc-coord-file";
      file.textContent = "abcdefgh"[E.fileOf(s)];
      el.appendChild(file);
    }

    boardEl.appendChild(el);
    squareEls.set(s, el);
  });
}

function createPieceEl(p) {
  const type = Math.abs(p);
  const el = document.createElement("span");
  el.className = `cc-piece ${p > 0 ? "cc-w" : "cc-b"}`;
  if (type === E.KING) {
    el.classList.add("cc-king");
    if (p * playerSide < 0) el.classList.add("cc-engine");
    el.innerHTML = CROWN_SVG;
    const img = document.createElement("img");
    img.className = "cc-king-face";
    img.src = FACE_IMAGE_PATH;
    img.alt = "";
    img.draggable = false;
    el.appendChild(img);
  } else {
    el.textContent = GLYPHS[type];
  }
  return el;
}

function describePiece(p) {
  return `${p > 0 ? "white" : "black"} ${PIECE_NAMES[Math.abs(p)]}${Math.abs(p) === E.KING ? " (Colin)" : ""}`;
}

/* ---------- Rendering ---------- */

function render() {
  const checkedKing = E.inCheck(pos, pos.side) ? pos.kings[pos.side === E.WHITE ? 0 : 1] : 0;
  const lastFrom = lastMove ? E.moveFrom(lastMove) : 0;
  const lastTo = lastMove ? E.moveTo(lastMove) : 0;
  const playerTurn = canInteract();

  for (const [s, el] of squareEls) {
    const p = pos.board[s];
    const key = String(p);
    if (el.dataset.piece !== key) {
      el.querySelector(".cc-piece")?.remove();
      if (p !== E.EMPTY) el.appendChild(createPieceEl(p));
      el.dataset.piece = key;
    }

    el.classList.toggle("cc-selected", s === selected);
    el.classList.toggle("cc-last", s === lastFrom || s === lastTo);
    el.classList.toggle("cc-target", targets.has(s));
    el.classList.toggle("cc-capture", targets.has(s) && (p !== E.EMPTY || isEpTarget(s)));
    el.classList.toggle("cc-check", s === checkedKing);
    el.classList.toggle("cc-movable", playerTurn && p * playerSide > 0 && legal.some((m) => E.moveFrom(m) === s));
    el.tabIndex = s === focusSq ? 0 : -1;

    const name = E.sqName(s);
    el.setAttribute("aria-label", p === E.EMPTY ? name : `${name}, ${describePiece(p)}`);
  }

  gameStage.classList.toggle("cc-thinking", thinking);
  undoButton.disabled = !started || moveList.length === 0 || choosingPromotion;
}

function isEpTarget(s) {
  const options = targets.get(s);
  return Boolean(options && E.moveFlags(options[0]) & E.FLAG_EP);
}

function setStatus(text, alert) {
  statusText.textContent = text;
  statusText.classList.toggle("cc-alert", Boolean(alert));
}

function updateStatus() {
  if (!started) {
    setStatus("Pick a side to begin.");
    return;
  }
  if (gameOver) return;
  const checked = E.inCheck(pos, pos.side);
  if (thinking) {
    setStatus(checked ? "Colin is in check. Colin is sweating…" : "Colin is thinking…", checked);
  } else if (pos.side === playerSide) {
    setStatus(checked ? "Check! Protect your Colin." : "Your move.", checked);
  }
}

/* ---------- Selection + moves ---------- */

function canInteract() {
  return started && !gameOver && !thinking && !choosingPromotion && pos.side === playerSide;
}

function select(s) {
  selected = s;
  targets = new Map();
  for (const m of legal) {
    if (E.moveFrom(m) !== s) continue;
    const to = E.moveTo(m);
    if (!targets.has(to)) targets.set(to, []);
    targets.get(to).push(m);
  }
  render();
}

function deselect() {
  selected = 0;
  targets = new Map();
  render();
}

async function commitPlayerMove(to) {
  const options = targets.get(to);
  if (!options) return;
  let move = options[0];

  if (options.length > 1) {
    const promo = await askPromotion();
    if (!promo) return; // Cancelled (Escape, or a new game started underneath).
    move = options.find((m) => E.movePromo(m) === promo) || options[0];
  }

  applyMove(move);
  if (!checkGameEnd()) requestEngineMove();
}

function applyMove(m) {
  const flags = E.moveFlags(m);
  E.makeMove(pos, m);
  moveList.push(m);
  lastMove = m;
  legal = E.legalMoves(pos);
  selected = 0;
  targets = new Map();

  if (E.inCheck(pos, pos.side)) playCheckSound();
  else if (flags & E.FLAG_CAPTURE) playCaptureSound();
  else playMoveSound();

  render();
  updateStatus();
}

function requestEngineMove() {
  thinking = true;
  render();
  updateStatus();

  const id = ++searchId;
  const startedAt = performance.now();

  runSearch(id).then((result) => {
    if (id !== searchId) return;
    const wait = Math.max(0, MIN_THINK_MS - (performance.now() - startedAt));
    setTimeout(() => {
      if (id !== searchId) return;
      thinking = false;
      if (result && result.move) {
        applyMove(result.move);
        checkGameEnd();
      } else {
        render();
        updateStatus();
      }
    }, wait);
  });
}

function askPromotion() {
  choosingPromotion = true;
  render();
  promoOptions.textContent = "";

  return new Promise((resolve) => {
    const close = (type) => {
      promoOverlay.classList.add("cc-hidden");
      choosingPromotion = false;
      cancelPromotion = null;
      resolve(type);
    };
    // Resolving with 0 abandons the move; the pawn stays where it was.
    cancelPromotion = () => close(0);

    [E.QUEEN, E.ROOK, E.BISHOP, E.KNIGHT].forEach((type) => {
      const button = document.createElement("button");
      button.type = "button";
      button.setAttribute("aria-label", PIECE_NAMES[type]);
      button.appendChild(createPieceEl(type * playerSide));
      button.addEventListener("click", () => close(type));
      promoOptions.appendChild(button);
    });
    promoOverlay.classList.remove("cc-hidden");
    promoOptions.firstChild.focus();
  });
}

// Drop anything left over from the previous game state: a search in flight,
// an open promotion picker, or a game-over overlay that hasn't appeared yet.
function clearPending() {
  cancelSearch();
  clearTimeout(gameOverTimer);
  if (cancelPromotion) cancelPromotion();
}

/* ---------- Game flow ---------- */

function checkGameEnd() {
  if (legal.length === 0) {
    if (E.inCheck(pos, pos.side)) finish(pos.side === playerSide ? "loss" : "win", "Checkmate");
    else finish("draw", "Stalemate");
    return true;
  }
  if (pos.half >= 100) {
    finish("draw", "Fifty-Move Rule");
    return true;
  }
  if (E.insufficientMaterial(pos)) {
    finish("draw", "Insufficient Material");
    return true;
  }
  if (E.repetitionCount(pos) >= 3) {
    finish("draw", "Threefold Repetition");
    return true;
  }
  return false;
}

function finish(outcome, reason) {
  gameOver = true;
  countedResult = outcome === "win" ? "wins" : outcome === "loss" ? "losses" : "draws";
  record[countedResult]++;
  saveRecord();
  renderRecord();

  gameOverKicker.textContent = reason;
  if (outcome === "win") {
    gameOverTitle.textContent = "You checkmated me. Clearly I should be on your team.";
    setStatus("You win. Colin has been dethroned.");
    playWinSound();
  } else if (outcome === "loss") {
    gameOverTitle.textContent = "Perhaps you don't have what it takes to be me, so maybe I should join your team?";
    setStatus("Colin wins. Long live Colin.", true);
    playLossSound();
  } else {
    gameOverTitle.textContent = "A draw. Let's settle this over a call.";
    setStatus(`Draw by ${reason.toLowerCase()}.`);
    playMoveSound();
  }

  updateResultEmailLink(outcome, reason);
  render();
  clearTimeout(gameOverTimer);
  gameOverTimer = setTimeout(() => {
    if (gameOver) gameOverOverlay.classList.remove("cc-hidden");
  }, 650);
}

function updateResultEmailLink(outcome, reason) {
  const moves = Math.ceil(moveList.length / 2);
  const verdict = outcome === "win" ? "I beat you" : outcome === "loss" ? "You beat me" : "We drew";
  const subject = encodeURIComponent(`Chess Colin: ${verdict}`);
  const body = encodeURIComponent(
    `Hey Colin,\n\n${verdict} at Chess Colin (${reason.toLowerCase()} in ${moves} moves, playing against ${LEVELS[level].label}).\n\n- Sent from Chess Colin`
  );
  resultEmailLink.href = `mailto:me@colinulmer.com?subject=${subject}&body=${body}`;
}

function startGame() {
  resumeAudio();
  clearPending();
  countedResult = null;
  if (chosenSide === "random") playerSide = Math.random() < 0.5 ? E.WHITE : E.BLACK;
  else playerSide = chosenSide === "white" ? E.WHITE : E.BLACK;

  pos = E.fromFen(E.START_FEN);
  moveList = [];
  legal = E.legalMoves(pos);
  lastMove = 0;
  selected = 0;
  targets = new Map();
  gameOver = false;
  started = true;
  focusSq = playerSide === E.WHITE ? E.sq(4, 1) : E.sq(4, 6);

  buildBoard();
  startOverlay.classList.add("cc-hidden");
  gameOverOverlay.classList.add("cc-hidden");
  render();

  if (pos.side !== playerSide) requestEngineMove();
  else updateStatus();
}

function openStartMenu() {
  clearPending();
  gameOverOverlay.classList.add("cc-hidden");
  startOverlay.classList.remove("cc-hidden");
  render();
  startButton.focus();
}

function undo() {
  if (!started || moveList.length === 0 || choosingPromotion) return;
  clearPending();
  if (gameOver && countedResult) {
    // The game is being reopened, so its result no longer stands.
    record[countedResult] = Math.max(0, record[countedResult] - 1);
    countedResult = null;
    saveRecord();
    renderRecord();
  }
  gameOver = false;
  gameOverOverlay.classList.add("cc-hidden");

  // Take back the engine's reply too, so it's the player's turn again.
  do {
    E.unmakeMove(pos);
    moveList.pop();
  } while (moveList.length && pos.side !== playerSide);

  lastMove = moveList[moveList.length - 1] || 0;
  legal = E.legalMoves(pos);
  selected = 0;
  targets = new Map();
  render();

  if (pos.side !== playerSide) requestEngineMove();
  else updateStatus();
}

/* ---------- Pointer input ---------- */

function squareAtPoint(x, y) {
  const rect = boardEl.getBoundingClientRect();
  const col = Math.floor(((x - rect.left) / rect.width) * 8);
  const row = Math.floor(((y - rect.top) / rect.height) * 8);
  if (col < 0 || col > 7 || row < 0 || row > 7) return 0;
  return displayOrder()[row * 8 + col];
}

function onPointerDown(e) {
  if (e.button !== 0 || !canInteract()) return;
  const s = squareAtPoint(e.clientX, e.clientY);
  if (!s) return;
  e.preventDefault();
  resumeAudio();
  focusSq = s;

  if (selected && targets.has(s)) {
    commitPlayerMove(s);
    return;
  }

  const p = pos.board[s];
  if (p * playerSide > 0) {
    const reselect = selected === s;
    select(s);
    drag = { from: s, x: e.clientX, y: e.clientY, active: false, ghost: null, reselect };
    boardEl.setPointerCapture(e.pointerId);
  } else {
    deselect();
  }
}

function onPointerMove(e) {
  if (!drag) return;
  if (!drag.active) {
    if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < DRAG_THRESHOLD) return;
    drag.active = true;
    const fromEl = squareEls.get(drag.from);
    const size = fromEl.getBoundingClientRect().width;
    const ghost = document.createElement("div");
    ghost.className = "cc-ghost";
    ghost.style.width = `${size}px`;
    ghost.style.height = `${size}px`;
    ghost.appendChild(createPieceEl(pos.board[drag.from]));
    document.body.appendChild(ghost);
    drag.ghost = ghost;
    drag.size = size;
    fromEl.classList.add("cc-dragging");
  }
  drag.ghost.style.left = `${e.clientX - drag.size / 2}px`;
  drag.ghost.style.top = `${e.clientY - drag.size / 2}px`;
}

function endDrag(e, commit) {
  if (!drag) return;
  const current = drag;
  drag = null;

  if (current.active) {
    current.ghost.remove();
    squareEls.get(current.from)?.classList.remove("cc-dragging");
    const to = commit ? squareAtPoint(e.clientX, e.clientY) : 0;
    if (to && targets.has(to)) commitPlayerMove(to);
  } else if (commit && current.reselect) {
    deselect();
  }
}

/* ---------- Keyboard input ---------- */

function onBoardKeyDown(e) {
  const s = Number(e.target.closest(".cc-square")?.dataset.sq);
  if (!s) return;

  const order = displayOrder();
  const i = order.indexOf(s);
  const moves = { ArrowUp: -8, ArrowDown: 8, ArrowLeft: -1, ArrowRight: 1 };

  if (e.key in moves) {
    e.preventDefault();
    const col = i % 8;
    if ((e.key === "ArrowLeft" && col === 0) || (e.key === "ArrowRight" && col === 7)) return;
    const next = order[i + moves[e.key]];
    if (!next) return;
    focusSq = next;
    render();
    squareEls.get(next).focus();
    return;
  }

  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    if (!canInteract()) return;
    resumeAudio();
    if (selected && targets.has(s)) commitPlayerMove(s);
    else if (pos.board[s] * playerSide > 0 && selected !== s) select(s);
    else deselect();
  } else if (e.key === "Escape") {
    deselect();
  }
}

/* ---------- Audio ---------- */

function resumeAudio() {
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
}

function playTone(frequency, duration, type, volume) {
  if (muted || !audioCtx || prefersReducedMotion.matches) return;
  resumeAudio();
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

function playMoveSound() {
  playTone(320, 0.07, "triangle", 0.2);
}

function playCaptureSound() {
  playTone(520, 0.08, "triangle", 0.22);
  setTimeout(() => playTone(260, 0.1, "sine", 0.14), 40);
}

function playCheckSound() {
  playTone(880, 0.09, "square", 0.08);
  setTimeout(() => playTone(660, 0.12, "triangle", 0.14), 70);
}

function playWinSound() {
  [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => playTone(f, 0.16, "triangle", 0.18), i * 110));
}

function playLossSound() {
  playTone(180, 0.32, "sawtooth", 0.16);
  setTimeout(() => playTone(92, 0.28, "sine", 0.11), 70);
}

function toggleMute() {
  muted = !muted;
  muteButton.setAttribute("aria-pressed", muted ? "true" : "false");
  muteButton.setAttribute("aria-label", muted ? "Unmute sound effects" : "Mute sound effects");
}

/* ---------- Setup ---------- */

function setupOptions() {
  sideButtons.forEach((button) => {
    button.addEventListener("click", () => {
      chosenSide = button.dataset.side;
      sideButtons.forEach((b) => b.setAttribute("aria-checked", b === button ? "true" : "false"));
    });
  });
  levelButtons.forEach((button) => {
    button.addEventListener("click", () => {
      level = button.dataset.level;
      levelButtons.forEach((b) => b.setAttribute("aria-checked", b === button ? "true" : "false"));
    });
  });
}

function init() {
  renderRecord();
  setupOptions();
  buildBoard();
  render();

  boardEl.addEventListener("pointerdown", onPointerDown);
  boardEl.addEventListener("pointermove", onPointerMove);
  boardEl.addEventListener("pointerup", (e) => endDrag(e, true));
  boardEl.addEventListener("pointercancel", (e) => endDrag(e, false));
  boardEl.addEventListener("keydown", onBoardKeyDown);
  boardEl.addEventListener("contextmenu", (e) => e.preventDefault());
  promoOverlay.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && cancelPromotion) {
      cancelPromotion();
      deselect();
    }
  });

  startButton.addEventListener("click", startGame);
  restartButton.addEventListener("click", startGame);
  newGameButton.addEventListener("click", openStartMenu);
  undoButton.addEventListener("click", undo);
  muteButton.addEventListener("click", toggleMute);
  reviewButton.addEventListener("click", () => gameOverOverlay.classList.add("cc-hidden"));
}

init();
