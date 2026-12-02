/* Runs Colin's move search off the main thread so the board stays responsive. */
importScripts("chess-engine.js?v=2");

self.onmessage = (event) => {
  const { id, fen, moves, options } = event.data;
  const pos = self.ChessEngine.fromFen(fen);
  for (const m of moves) self.ChessEngine.makeMove(pos, m);
  const result = self.ChessEngine.search(pos, options);
  self.postMessage({ id, result });
};
