/**
 * Chess Colin engine: board representation, legal move generation, game rules,
 * and a small alpha-beta search. Loaded on the page (for rules) and inside
 * chess-worker.js (for search), so it has no DOM dependencies.
 *
 * Board is a 10x12 mailbox: index = 21 + file + rank * 10, rank 0 = White's back rank.
 * Pieces are signed ints: positive = White, negative = Black.
 */
(function (root) {
  "use strict";

  const EMPTY = 0;
  const OFF = 99;
  const PAWN = 1;
  const KNIGHT = 2;
  const BISHOP = 3;
  const ROOK = 4;
  const QUEEN = 5;
  const KING = 6;
  const WHITE = 1;
  const BLACK = -1;

  const FLAG_CAPTURE = 1;
  const FLAG_EP = 2;
  const FLAG_CASTLE = 4;
  const FLAG_DOUBLE = 8;

  const START_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

  const KNIGHT_STEPS = [-21, -19, -12, -8, 8, 12, 19, 21];
  const KING_STEPS = [-11, -10, -9, -1, 1, 9, 10, 11];
  const BISHOP_DIRS = [-11, -9, 9, 11];
  const ROOK_DIRS = [-10, -1, 1, 10];

  const SQUARES = [];
  for (let r = 0; r < 8; r++) {
    for (let f = 0; f < 8; f++) {
      SQUARES.push(21 + f + r * 10);
    }
  }

  function sq(file, rank) {
    return 21 + file + rank * 10;
  }

  function fileOf(s) {
    return (s - 21) % 10;
  }

  function rankOf(s) {
    return Math.floor((s - 21) / 10);
  }

  function sqName(s) {
    return "abcdefgh"[fileOf(s)] + (rankOf(s) + 1);
  }

  // Castling rights: 1 = White O-O, 2 = White O-O-O, 4 = Black O-O, 8 = Black O-O-O.
  const CASTLE_MASK = new Uint8Array(120).fill(15);
  CASTLE_MASK[25] = 12;
  CASTLE_MASK[21] = 13;
  CASTLE_MASK[28] = 14;
  CASTLE_MASK[95] = 3;
  CASTLE_MASK[91] = 7;
  CASTLE_MASK[98] = 11;

  function encode(from, to, promo, flags) {
    return from | (to << 7) | (promo << 14) | (flags << 17);
  }

  function moveFrom(m) {
    return m & 127;
  }

  function moveTo(m) {
    return (m >> 7) & 127;
  }

  function movePromo(m) {
    return (m >> 14) & 7;
  }

  function moveFlags(m) {
    return (m >> 17) & 15;
  }

  // Zobrist keys from a fixed seed so the page and the worker agree.
  let seed = 0x2545f491;
  function rand32() {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return seed | 0;
  }

  const Z_PIECE = [];
  for (let p = 0; p < 13; p++) {
    const keys = new Int32Array(120);
    for (const s of SQUARES) keys[s] = rand32();
    Z_PIECE.push(keys);
  }
  const Z_SIDE = rand32();
  const Z_CASTLE = new Int32Array(16);
  for (let i = 0; i < 16; i++) Z_CASTLE[i] = rand32();
  const Z_EP = new Int32Array(120);
  for (const s of SQUARES) Z_EP[s] = rand32();

  function computeHash(pos) {
    let h = 0;
    for (const s of SQUARES) {
      const p = pos.board[s];
      if (p !== EMPTY) h ^= Z_PIECE[p + 6][s];
    }
    if (pos.side === BLACK) h ^= Z_SIDE;
    h ^= Z_CASTLE[pos.castle];
    if (pos.ep) h ^= Z_EP[pos.ep];
    return h;
  }

  function fromFen(fen) {
    const board = new Int8Array(120).fill(OFF);
    for (const s of SQUARES) board[s] = EMPTY;

    const [placement, side, castling = "-", ep = "-", half = "0", full = "1"] = fen.trim().split(/\s+/);
    const rows = placement.split("/");
    const kings = [0, 0];

    for (let i = 0; i < 8; i++) {
      const rank = 7 - i;
      let file = 0;
      for (const ch of rows[i]) {
        if (ch >= "1" && ch <= "8") {
          file += Number(ch);
          continue;
        }
        const type = "pnbrqk".indexOf(ch.toLowerCase()) + 1;
        const color = ch === ch.toUpperCase() ? WHITE : BLACK;
        const s = sq(file, rank);
        board[s] = type * color;
        if (type === KING) kings[color === WHITE ? 0 : 1] = s;
        file++;
      }
    }

    let castle = 0;
    if (castling.includes("K")) castle |= 1;
    if (castling.includes("Q")) castle |= 2;
    if (castling.includes("k")) castle |= 4;
    if (castling.includes("q")) castle |= 8;

    const pos = {
      board,
      side: side === "b" ? BLACK : WHITE,
      castle,
      ep: ep !== "-" ? sq(ep.charCodeAt(0) - 97, Number(ep[1]) - 1) : 0,
      half: Number(half) || 0,
      full: Number(full) || 1,
      kings,
      hash: 0,
      undo: [],
      hashes: []
    };
    pos.hash = computeHash(pos);
    return pos;
  }

  function isAttacked(pos, s, by) {
    const b = pos.board;

    if (by === WHITE) {
      if (b[s - 9] === PAWN || b[s - 11] === PAWN) return true;
    } else if (b[s + 9] === -PAWN || b[s + 11] === -PAWN) {
      return true;
    }

    const knight = KNIGHT * by;
    for (const d of KNIGHT_STEPS) {
      if (b[s + d] === knight) return true;
    }

    const king = KING * by;
    for (const d of KING_STEPS) {
      if (b[s + d] === king) return true;
    }

    const bishop = BISHOP * by;
    const rook = ROOK * by;
    const queen = QUEEN * by;

    for (const d of BISHOP_DIRS) {
      let t = s + d;
      while (b[t] === EMPTY) t += d;
      if (b[t] === bishop || b[t] === queen) return true;
    }

    for (const d of ROOK_DIRS) {
      let t = s + d;
      while (b[t] === EMPTY) t += d;
      if (b[t] === rook || b[t] === queen) return true;
    }

    return false;
  }

  function inCheck(pos, color) {
    return isAttacked(pos, pos.kings[color === WHITE ? 0 : 1], -color);
  }

  function addPromotions(moves, from, to, flags, queenOnly) {
    moves.push(encode(from, to, QUEEN, flags));
    if (queenOnly) return;
    moves.push(encode(from, to, ROOK, flags));
    moves.push(encode(from, to, BISHOP, flags));
    moves.push(encode(from, to, KNIGHT, flags));
  }

  function addCastles(pos, moves) {
    const b = pos.board;
    if (pos.side === WHITE) {
      if (
        pos.castle & 1 &&
        b[26] === EMPTY && b[27] === EMPTY && b[28] === ROOK &&
        !isAttacked(pos, 25, BLACK) && !isAttacked(pos, 26, BLACK) && !isAttacked(pos, 27, BLACK)
      ) {
        moves.push(encode(25, 27, 0, FLAG_CASTLE));
      }
      if (
        pos.castle & 2 &&
        b[24] === EMPTY && b[23] === EMPTY && b[22] === EMPTY && b[21] === ROOK &&
        !isAttacked(pos, 25, BLACK) && !isAttacked(pos, 24, BLACK) && !isAttacked(pos, 23, BLACK)
      ) {
        moves.push(encode(25, 23, 0, FLAG_CASTLE));
      }
    } else {
      if (
        pos.castle & 4 &&
        b[96] === EMPTY && b[97] === EMPTY && b[98] === -ROOK &&
        !isAttacked(pos, 95, WHITE) && !isAttacked(pos, 96, WHITE) && !isAttacked(pos, 97, WHITE)
      ) {
        moves.push(encode(95, 97, 0, FLAG_CASTLE));
      }
      if (
        pos.castle & 8 &&
        b[94] === EMPTY && b[93] === EMPTY && b[92] === EMPTY && b[91] === -ROOK &&
        !isAttacked(pos, 95, WHITE) && !isAttacked(pos, 94, WHITE) && !isAttacked(pos, 93, WHITE)
      ) {
        moves.push(encode(95, 93, 0, FLAG_CASTLE));
      }
    }
  }

  // Pseudo-legal moves (may leave the king in check). capturesOnly also keeps queen promotions.
  function generateMoves(pos, capturesOnly) {
    const moves = [];
    const b = pos.board;
    const us = pos.side;
    const fwd = us === WHITE ? 10 : -10;
    const startRank = us === WHITE ? 1 : 6;
    const lastRank = us === WHITE ? 7 : 0;

    for (const from of SQUARES) {
      const p = b[from];
      if (p === EMPTY || p * us < 0) continue;
      const type = p * us;

      if (type === PAWN) {
        const one = from + fwd;
        if (b[one] === EMPTY) {
          if (rankOf(one) === lastRank) {
            addPromotions(moves, from, one, 0, capturesOnly);
          } else if (!capturesOnly) {
            moves.push(encode(from, one, 0, 0));
            if (rankOf(from) === startRank && b[one + fwd] === EMPTY) {
              moves.push(encode(from, one + fwd, 0, FLAG_DOUBLE));
            }
          }
        }
        for (let k = -1; k <= 1; k += 2) {
          const to = one + k;
          const t = b[to];
          if (t !== OFF && t * us < 0) {
            if (rankOf(to) === lastRank) addPromotions(moves, from, to, FLAG_CAPTURE, false);
            else moves.push(encode(from, to, 0, FLAG_CAPTURE));
          } else if (pos.ep && to === pos.ep) {
            moves.push(encode(from, to, 0, FLAG_CAPTURE | FLAG_EP));
          }
        }
        continue;
      }

      if (type === KNIGHT || type === KING) {
        const steps = type === KNIGHT ? KNIGHT_STEPS : KING_STEPS;
        for (const d of steps) {
          const to = from + d;
          const t = b[to];
          if (t === EMPTY) {
            if (!capturesOnly) moves.push(encode(from, to, 0, 0));
          } else if (t !== OFF && t * us < 0) {
            moves.push(encode(from, to, 0, FLAG_CAPTURE));
          }
        }
        if (type === KING && !capturesOnly) addCastles(pos, moves);
        continue;
      }

      const dirs = type === BISHOP ? BISHOP_DIRS : type === ROOK ? ROOK_DIRS : KING_STEPS;
      for (const d of dirs) {
        let to = from + d;
        while (b[to] === EMPTY) {
          if (!capturesOnly) moves.push(encode(from, to, 0, 0));
          to += d;
        }
        const t = b[to];
        if (t !== OFF && t * us < 0) moves.push(encode(from, to, 0, FLAG_CAPTURE));
      }
    }

    return moves;
  }

  function castleRookSquares(to) {
    if (to === 27) return [28, 26];
    if (to === 23) return [21, 24];
    if (to === 97) return [98, 96];
    return [91, 94];
  }

  function makeMove(pos, m) {
    const b = pos.board;
    const from = m & 127;
    const to = (m >> 7) & 127;
    const promo = (m >> 14) & 7;
    const flags = (m >> 17) & 15;
    const us = pos.side;
    const p = b[from];

    let captured = b[to];
    let capSq = to;
    if (flags & FLAG_EP) {
      capSq = to - 10 * us;
      captured = b[capSq];
    }

    pos.undo.push({ m, captured, castle: pos.castle, ep: pos.ep, half: pos.half, hash: pos.hash });
    pos.hashes.push(pos.hash);

    let h = pos.hash;
    if (captured !== EMPTY) {
      h ^= Z_PIECE[captured + 6][capSq];
      b[capSq] = EMPTY;
    }

    const placed = promo ? promo * us : p;
    h ^= Z_PIECE[p + 6][from];
    b[from] = EMPTY;
    b[to] = placed;
    h ^= Z_PIECE[placed + 6][to];

    if (flags & FLAG_CASTLE) {
      const [rf, rt] = castleRookSquares(to);
      const rook = b[rf];
      b[rf] = EMPTY;
      b[rt] = rook;
      h ^= Z_PIECE[rook + 6][rf] ^ Z_PIECE[rook + 6][rt];
    }

    if (p * us === KING) pos.kings[us === WHITE ? 0 : 1] = to;

    h ^= Z_CASTLE[pos.castle];
    pos.castle &= CASTLE_MASK[from] & CASTLE_MASK[to];
    h ^= Z_CASTLE[pos.castle];

    if (pos.ep) h ^= Z_EP[pos.ep];
    // Only record an en passant square when an enemy pawn could actually take.
    // Otherwise the hash differs from an identical later position and
    // threefold repetition goes undetected.
    pos.ep =
      flags & FLAG_DOUBLE && (b[to - 1] === -PAWN * us || b[to + 1] === -PAWN * us)
        ? (from + to) >> 1
        : 0;
    if (pos.ep) h ^= Z_EP[pos.ep];

    pos.half = p * us === PAWN || captured !== EMPTY ? 0 : pos.half + 1;
    if (us === BLACK) pos.full++;
    pos.side = -us;
    h ^= Z_SIDE;
    pos.hash = h;
  }

  function unmakeMove(pos) {
    const u = pos.undo.pop();
    pos.hashes.pop();
    const m = u.m;
    const from = m & 127;
    const to = (m >> 7) & 127;
    const promo = (m >> 14) & 7;
    const flags = (m >> 17) & 15;
    const us = -pos.side;
    const b = pos.board;

    pos.side = us;
    if (us === BLACK) pos.full--;

    b[from] = promo ? PAWN * us : b[to];
    b[to] = EMPTY;
    if (flags & FLAG_EP) b[to - 10 * us] = u.captured;
    else b[to] = u.captured;

    if (flags & FLAG_CASTLE) {
      const [rf, rt] = castleRookSquares(to);
      b[rf] = b[rt];
      b[rt] = EMPTY;
    }

    if (b[from] * us === KING) pos.kings[us === WHITE ? 0 : 1] = from;

    pos.castle = u.castle;
    pos.ep = u.ep;
    pos.half = u.half;
    pos.hash = u.hash;
  }

  function legalMoves(pos) {
    const us = pos.side;
    const legal = [];
    for (const m of generateMoves(pos, false)) {
      makeMove(pos, m);
      if (!inCheck(pos, us)) legal.push(m);
      unmakeMove(pos);
    }
    return legal;
  }

  // How many times the current position has occurred (same side to move), including now.
  function repetitionCount(pos) {
    const hs = pos.hashes;
    const stop = Math.max(0, hs.length - pos.half);
    let count = 1;
    for (let i = hs.length - 2; i >= stop; i -= 2) {
      if (hs[i] === pos.hash) count++;
    }
    return count;
  }

  function insufficientMaterial(pos) {
    let minors = 0;
    for (const s of SQUARES) {
      const t = Math.abs(pos.board[s]);
      if (t === PAWN || t === ROOK || t === QUEEN) return false;
      if (t === KNIGHT || t === BISHOP) minors++;
    }
    return minors <= 1;
  }

  /* ---------- Evaluation ---------- */

  const VALUE = [0, 100, 320, 330, 500, 900, 0];

  // Piece-square tables from White's view, rank 8 first (Simplified Evaluation Function).
  const PST_SRC = {
    [PAWN]: [
      0, 0, 0, 0, 0, 0, 0, 0,
      50, 50, 50, 50, 50, 50, 50, 50,
      10, 10, 20, 30, 30, 20, 10, 10,
      5, 5, 10, 25, 25, 10, 5, 5,
      0, 0, 0, 20, 20, 0, 0, 0,
      5, -5, -10, 0, 0, -10, -5, 5,
      5, 10, 10, -20, -20, 10, 10, 5,
      0, 0, 0, 0, 0, 0, 0, 0
    ],
    [KNIGHT]: [
      -50, -40, -30, -30, -30, -30, -40, -50,
      -40, -20, 0, 0, 0, 0, -20, -40,
      -30, 0, 10, 15, 15, 10, 0, -30,
      -30, 5, 15, 20, 20, 15, 5, -30,
      -30, 0, 15, 20, 20, 15, 0, -30,
      -30, 5, 10, 15, 15, 10, 5, -30,
      -40, -20, 0, 5, 5, 0, -20, -40,
      -50, -40, -30, -30, -30, -30, -40, -50
    ],
    [BISHOP]: [
      -20, -10, -10, -10, -10, -10, -10, -20,
      -10, 0, 0, 0, 0, 0, 0, -10,
      -10, 0, 5, 10, 10, 5, 0, -10,
      -10, 5, 5, 10, 10, 5, 5, -10,
      -10, 0, 10, 10, 10, 10, 0, -10,
      -10, 10, 10, 10, 10, 10, 10, -10,
      -10, 5, 0, 0, 0, 0, 5, -10,
      -20, -10, -10, -10, -10, -10, -10, -20
    ],
    [ROOK]: [
      0, 0, 0, 0, 0, 0, 0, 0,
      5, 10, 10, 10, 10, 10, 10, 5,
      -5, 0, 0, 0, 0, 0, 0, -5,
      -5, 0, 0, 0, 0, 0, 0, -5,
      -5, 0, 0, 0, 0, 0, 0, -5,
      -5, 0, 0, 0, 0, 0, 0, -5,
      -5, 0, 0, 0, 0, 0, 0, -5,
      0, 0, 0, 5, 5, 0, 0, 0
    ],
    [QUEEN]: [
      -20, -10, -10, -5, -5, -10, -10, -20,
      -10, 0, 0, 0, 0, 0, 0, -10,
      -10, 0, 5, 5, 5, 5, 0, -10,
      -5, 0, 5, 5, 5, 5, 0, -5,
      0, 0, 5, 5, 5, 5, 0, -5,
      -10, 5, 5, 5, 5, 5, 0, -10,
      -10, 0, 5, 0, 0, 0, 0, -10,
      -20, -10, -10, -5, -5, -10, -10, -20
    ],
    [KING]: [
      -30, -40, -40, -50, -50, -40, -40, -30,
      -30, -40, -40, -50, -50, -40, -40, -30,
      -30, -40, -40, -50, -50, -40, -40, -30,
      -30, -40, -40, -50, -50, -40, -40, -30,
      -20, -30, -30, -40, -40, -30, -30, -20,
      -10, -20, -20, -20, -20, -20, -20, -10,
      20, 20, 0, 0, 0, 0, 20, 20,
      20, 30, 10, 0, 0, 10, 30, 20
    ]
  };

  const KING_END_SRC = [
    -50, -40, -30, -20, -20, -30, -40, -50,
    -30, -20, -10, 0, 0, -10, -20, -30,
    -30, -10, 20, 30, 30, 20, -10, -30,
    -30, -10, 30, 40, 40, 30, -10, -30,
    -30, -10, 30, 40, 40, 30, -10, -30,
    -30, -10, 20, 30, 30, 20, -10, -30,
    -30, -30, 0, 0, 0, 0, -30, -30,
    -50, -30, -30, -30, -30, -30, -30, -50
  ];

  // [colorIndex][type][sq120], material included. colorIndex 0 = White, 1 = Black.
  function buildTables(src, withValue) {
    const tables = [[], []];
    for (let type = PAWN; type <= KING; type++) {
      const data = src[type] || src;
      const w = new Int16Array(120);
      const bl = new Int16Array(120);
      for (const s of SQUARES) {
        const f = fileOf(s);
        const r = rankOf(s);
        const v = withValue ? VALUE[type] : 0;
        w[s] = data[(7 - r) * 8 + f] + v;
        bl[s] = data[r * 8 + f] + v;
      }
      tables[0][type] = w;
      tables[1][type] = bl;
    }
    return tables;
  }

  const PST = buildTables(PST_SRC, true);
  const KING_END = buildTables(KING_END_SRC, false);
  const START_NPM = 2 * (2 * VALUE[KNIGHT] + 2 * VALUE[BISHOP] + 2 * VALUE[ROOK] + VALUE[QUEEN]);

  function centerDistance(s) {
    const f = fileOf(s);
    const r = rankOf(s);
    return Math.max(3 - f, f - 4) + Math.max(3 - r, r - 4);
  }

  // Static evaluation in centipawns from the side to move's point of view.
  function evaluate(pos) {
    const b = pos.board;
    let score = 0;
    let npm = 0;
    let wMat = 0;
    let bMat = 0;
    let wBishops = 0;
    let bBishops = 0;

    for (const s of SQUARES) {
      const p = b[s];
      if (p === EMPTY) continue;
      if (p > 0) {
        if (p !== KING) score += PST[0][p][s];
        if (p > PAWN && p < KING) npm += VALUE[p];
        wMat += VALUE[p];
        if (p === BISHOP) wBishops++;
      } else {
        const t = -p;
        if (t !== KING) score -= PST[1][t][s];
        if (t > PAWN && t < KING) npm += VALUE[t];
        bMat += VALUE[t];
        if (t === BISHOP) bBishops++;
      }
    }

    if (wBishops >= 2) score += 30;
    if (bBishops >= 2) score -= 30;

    // Blend middlegame and endgame king safety by remaining material.
    const phase = Math.min(1, npm / START_NPM);
    const wk = pos.kings[0];
    const bk = pos.kings[1];
    score += Math.round(PST[0][KING][wk] * phase + KING_END[0][KING][wk] * (1 - phase));
    score -= Math.round(PST[1][KING][bk] * phase + KING_END[1][KING][bk] * (1 - phase));

    // Mop-up: when clearly winning late, herd the lone king to the edge.
    const diff = wMat - bMat;
    if (phase < 0.5 && Math.abs(diff) >= 300) {
      const winner = diff > 0 ? WHITE : BLACK;
      const loserKing = winner === WHITE ? bk : wk;
      const kingGap = Math.abs(fileOf(wk) - fileOf(bk)) + Math.abs(rankOf(wk) - rankOf(bk));
      const bonus = 10 * centerDistance(loserKing) + 4 * (14 - kingGap);
      score += winner * bonus;
    }

    return score * pos.side;
  }

  /* ---------- Search ---------- */

  const MATE = 100000;
  const INF = 1000000;
  const MAX_PLY = 96;
  const TT_SIZE = 1 << 18;

  const ttKey = new Int32Array(TT_SIZE);
  const ttMove = new Int32Array(TT_SIZE);
  const killers = [];
  for (let i = 0; i < MAX_PLY; i++) killers.push([0, 0]);
  const history = new Int32Array(120 * 120);

  let nodes = 0;
  let deadline = 0;
  let aborted = false;

  function isRepetition(pos) {
    const hs = pos.hashes;
    const stop = Math.max(0, hs.length - pos.half);
    for (let i = hs.length - 2; i >= stop; i -= 2) {
      if (hs[i] === pos.hash) return true;
    }
    return false;
  }

  function scoreMoves(pos, moves, ply, hashMove) {
    const b = pos.board;
    const scores = new Int32Array(moves.length);
    const killer = killers[ply];
    for (let i = 0; i < moves.length; i++) {
      const m = moves[i];
      if (m === hashMove) {
        scores[i] = 3000000;
        continue;
      }
      const from = m & 127;
      const to = (m >> 7) & 127;
      const flags = (m >> 17) & 15;
      let s;
      if (flags & FLAG_CAPTURE) {
        const victim = flags & FLAG_EP ? PAWN : Math.abs(b[to]);
        s = 1000000 + victim * 100 - Math.abs(b[from]);
      } else if (m === killer[0]) {
        s = 900000;
      } else if (m === killer[1]) {
        s = 800000;
      } else {
        s = history[from * 120 + to];
      }
      if (((m >> 14) & 7) === QUEEN) s += 950000;
      scores[i] = s;
    }
    return scores;
  }

  function pickNext(moves, scores, start) {
    let best = start;
    for (let j = start + 1; j < moves.length; j++) {
      if (scores[j] > scores[best]) best = j;
    }
    if (best !== start) {
      const m = moves[start];
      moves[start] = moves[best];
      moves[best] = m;
      const s = scores[start];
      scores[start] = scores[best];
      scores[best] = s;
    }
  }

  function tick() {
    if ((++nodes & 2047) === 0 && Date.now() > deadline) aborted = true;
    return aborted;
  }

  function quiesce(pos, alpha, beta, ply) {
    if (tick()) return 0;
    const stand = evaluate(pos);
    if (stand >= beta || ply >= MAX_PLY - 1) return stand;
    if (stand > alpha) alpha = stand;

    const us = pos.side;
    const moves = generateMoves(pos, true);
    const scores = scoreMoves(pos, moves, ply, 0);
    let best = stand;

    for (let i = 0; i < moves.length; i++) {
      pickNext(moves, scores, i);
      makeMove(pos, moves[i]);
      if (inCheck(pos, us)) {
        unmakeMove(pos);
        continue;
      }
      const score = -quiesce(pos, -beta, -alpha, ply + 1);
      unmakeMove(pos);
      if (aborted) return 0;
      if (score > best) {
        best = score;
        if (score > alpha) {
          alpha = score;
          if (alpha >= beta) break;
        }
      }
    }
    return best;
  }

  function negamax(pos, depth, alpha, beta, ply) {
    if (tick()) return 0;
    if (pos.half >= 100 || isRepetition(pos)) return 0;

    const us = pos.side;
    const checked = inCheck(pos, us);
    if (checked) depth++;
    if (depth <= 0) return quiesce(pos, alpha, beta, ply);
    if (ply >= MAX_PLY - 1) return evaluate(pos);

    const idx = pos.hash & (TT_SIZE - 1);
    const hashMove = ttKey[idx] === pos.hash ? ttMove[idx] : 0;
    const moves = generateMoves(pos, false);
    const scores = scoreMoves(pos, moves, ply, hashMove);

    let best = -INF;
    let bestMove = 0;
    let legal = 0;

    for (let i = 0; i < moves.length; i++) {
      pickNext(moves, scores, i);
      const m = moves[i];
      makeMove(pos, m);
      if (inCheck(pos, us)) {
        unmakeMove(pos);
        continue;
      }
      legal++;
      const score = -negamax(pos, depth - 1, -beta, -alpha, ply + 1);
      unmakeMove(pos);
      if (aborted) return 0;

      if (score > best) {
        best = score;
        bestMove = m;
        if (score > alpha) {
          alpha = score;
          if (alpha >= beta) {
            if (!(((m >> 17) & 15) & FLAG_CAPTURE)) {
              const killer = killers[ply];
              if (killer[0] !== m) {
                killer[1] = killer[0];
                killer[0] = m;
              }
              const hi = (m & 127) * 120 + ((m >> 7) & 127);
              history[hi] += depth * depth;
              if (history[hi] > 700000) history.fill(0);
            }
            break;
          }
        }
      }
    }

    if (legal === 0) return checked ? -MATE + ply : 0;

    ttKey[idx] = pos.hash;
    ttMove[idx] = bestMove;
    return best;
  }

  /**
   * Iterative deepening search.
   * options: { timeMs, maxDepth, noise } — noise adds a fixed random offset (in
   * centipawns) per root move so weaker levels play less precisely.
   */
  function search(pos, options) {
    const opts = options || {};
    const timeMs = opts.timeMs || 1000;
    const maxDepth = opts.maxDepth || 64;
    const noise = opts.noise || 0;
    const started = Date.now();

    nodes = 0;
    aborted = false;
    deadline = started + timeMs;
    for (const k of killers) {
      k[0] = 0;
      k[1] = 0;
    }
    history.fill(0);

    const root = legalMoves(pos).map((m) => ({
      m,
      jitter: noise ? Math.round((Math.random() * 2 - 1) * noise) : 0
    }));
    if (!root.length) return null;
    if (root.length === 1) return { move: root[0].m, score: 0, depth: 0, nodes: 0 };

    let bestMove = root[0].m;
    let bestScore = 0;
    let completed = 0;

    for (let depth = 1; depth <= maxDepth; depth++) {
      let alpha = -INF;
      let iterBest = 0;
      let iterScore = -INF;

      for (const entry of root) {
        makeMove(pos, entry.m);
        // Noisy levels need exact scores for every root move, so they skip pruning here.
        let score = -negamax(pos, depth - 1, -INF, noise ? INF : -alpha, 1);
        unmakeMove(pos);
        if (aborted) break;
        score += entry.jitter;
        if (score > iterScore) {
          iterScore = score;
          iterBest = entry.m;
          if (score > alpha) alpha = score;
        }
      }

      // A partial iteration still searched the previous best first, so its winner is safe to use.
      if (iterBest) {
        bestMove = iterBest;
        bestScore = iterScore;
      }
      if (aborted) break;
      completed = depth;

      const i = root.findIndex((entry) => entry.m === bestMove);
      root.unshift(root.splice(i, 1)[0]);

      if (Math.abs(bestScore) > MATE - MAX_PLY) break;
      if (Date.now() - started > timeMs * 0.55) break;
    }

    return { move: bestMove, score: bestScore, depth: completed, nodes };
  }

  function perft(pos, depth) {
    if (depth === 0) return 1;
    const us = pos.side;
    let count = 0;
    for (const m of generateMoves(pos, false)) {
      makeMove(pos, m);
      if (!inCheck(pos, us)) count += perft(pos, depth - 1);
      unmakeMove(pos);
    }
    return count;
  }

  root.ChessEngine = {
    START_FEN,
    WHITE,
    BLACK,
    EMPTY,
    PAWN,
    KNIGHT,
    BISHOP,
    ROOK,
    QUEEN,
    KING,
    FLAG_CAPTURE,
    FLAG_EP,
    FLAG_CASTLE,
    SQUARES,
    sq,
    fileOf,
    rankOf,
    sqName,
    moveFrom,
    moveTo,
    movePromo,
    moveFlags,
    fromFen,
    generateMoves,
    legalMoves,
    makeMove,
    unmakeMove,
    inCheck,
    repetitionCount,
    insufficientMaterial,
    evaluate,
    search,
    perft
  };
})(typeof globalThis !== "undefined" ? globalThis : self);
