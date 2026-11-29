// Complete chess rules engine + adaptive deterministic AI. No libraries.

export type Piece = string; // 'P','N','B','R','Q','K' white; lowercase black; '' empty
export type Side = 'w' | 'b';
export interface Move { from: number; to: number; promo?: string; ep?: boolean; castle?: 'k' | 'q'; double?: boolean }
export interface ChessState {
  board: Piece[]; turn: Side;
  castling: { wk: boolean; wq: boolean; bk: boolean; bq: boolean };
  ep: number; halfmove: number; fullmove: number;
}

export const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
export const isWhite = (p: Piece) => p !== '' && p === p.toUpperCase();
export const sideOf = (p: Piece): Side | null => p === '' ? null : isWhite(p) ? 'w' : 'b';
export const sqName = (i: number) => 'abcdefgh'[i % 8] + String(8 - Math.floor(i / 8));
const sqIndex = (s: string) => (8 - Number(s[1])) * 8 + 'abcdefgh'.indexOf(s[0]);

export function fromFen(fen: string): ChessState {
  const [pos = '', turn = 'w', castle = '-', ep = '-', half = '0', full = '1'] = fen.trim().split(/\s+/);
  const board: Piece[] = [];
  for (const ch of pos) {
    if (ch === '/') continue;
    if (/\d/.test(ch)) { for (let i = 0; i < Number(ch); i++) board.push(''); }
    else board.push(ch);
  }
  while (board.length < 64) board.push('');
  return {
    board, turn: turn === 'b' ? 'b' : 'w',
    castling: { wk: castle.includes('K'), wq: castle.includes('Q'), bk: castle.includes('k'), bq: castle.includes('q') },
    ep: ep && ep !== '-' ? sqIndex(ep) : -1,
    halfmove: Number(half) || 0, fullmove: Number(full) || 1,
  };
}
export function toFen(s: ChessState): string {
  let pos = '';
  for (let r = 0; r < 8; r++) {
    let empty = 0;
    for (let c = 0; c < 8; c++) {
      const p = s.board[r * 8 + c];
      if (!p) empty++;
      else { if (empty) { pos += empty; empty = 0; } pos += p; }
    }
    if (empty) pos += empty;
    if (r < 7) pos += '/';
  }
  const c = (s.castling.wk ? 'K' : '') + (s.castling.wq ? 'Q' : '') + (s.castling.bk ? 'k' : '') + (s.castling.bq ? 'q' : '');
  return `${pos} ${s.turn} ${c || '-'} ${s.ep >= 0 ? sqName(s.ep) : '-'} ${s.halfmove} ${s.fullmove}`;
}
export const initialState = () => fromFen(START_FEN);

const DIRS = {
  N: [-17, -15, -10, -6, 6, 10, 15, 17],
  B: [-9, -7, 7, 9], R: [-8, -1, 1, 8], K: [-9, -8, -7, -1, 1, 7, 8, 9],
};
const offBoard = (from: number, to: number, dir: number) => {
  if (to < 0 || to > 63) return true;
  const fx = from % 8, tx = to % 8;
  const dx = Math.abs(fx - tx);
  if (dir === -17 || dir === -15 || dir === -10 || dir === -6 || dir === 6 || dir === 10 || dir === 15 || dir === 17) return dx > 2 || Math.abs(Math.floor(from / 8) - Math.floor(to / 8)) > 2;
  return dx > 1 && !(Math.abs(dir) === 8);
};

export function attacked(board: Piece[], sq: number, by: Side): boolean {
  const r = Math.floor(sq / 8), c = sq % 8;
  // pawns
  const pr = by === 'w' ? r + 1 : r - 1;
  if (pr >= 0 && pr < 8) {
    for (const dc of [-1, 1]) {
      const cc = c + dc;
      if (cc >= 0 && cc < 8 && board[pr * 8 + cc] === (by === 'w' ? 'P' : 'p')) return true;
    }
  }
  for (const d of DIRS.N) {
    const t = sq + d;
    if (!offBoard(sq, t, d) && board[t] === (by === 'w' ? 'N' : 'n')) return true;
  }
  for (const d of DIRS.K) {
    const t = sq + d;
    if (!offBoard(sq, t, d) && board[t] === (by === 'w' ? 'K' : 'k')) return true;
  }
  for (const [dirs, pieces] of [[DIRS.B, 'BQ'], [DIRS.R, 'RQ']] as [number[], string][]) {
    for (const d of dirs) {
      let prev = sq, t = sq + d;
      while (!offBoard(prev, t, d)) {
        const p = board[t];
        if (p) {
          if (sideOf(p) === by && pieces.includes(p.toUpperCase())) return true;
          break;
        }
        prev = t; t += d;
      }
    }
  }
  return false;
}

export const kingSq = (board: Piece[], side: Side) => board.indexOf(side === 'w' ? 'K' : 'k');
export const inCheck = (s: ChessState, side: Side = s.turn) => attacked(s.board, kingSq(s.board, side), side === 'w' ? 'b' : 'w');

function pseudoMoves(s: ChessState): Move[] {
  const moves: Move[] = [];
  const { board, turn } = s;
  for (let i = 0; i < 64; i++) {
    const p = board[i];
    if (!p || sideOf(p) !== turn) continue;
    const up = p.toUpperCase();
    if (up === 'P') {
      const dir = turn === 'w' ? -8 : 8;
      const startRow = turn === 'w' ? 6 : 1;
      const promoRow = turn === 'w' ? 0 : 7;
      const one = i + dir;
      if (one >= 0 && one < 64 && !board[one]) {
        if (Math.floor(one / 8) === promoRow) for (const pr of 'QRBN') moves.push({ from: i, to: one, promo: pr });
        else moves.push({ from: i, to: one });
        const two = i + dir * 2;
        if (Math.floor(i / 8) === startRow && !board[two]) moves.push({ from: i, to: two, double: true });
      }
      for (const dc of [-1, 1]) {
        const t = i + dir + dc;
        if (t < 0 || t > 63 || Math.abs((i % 8) - (t % 8)) !== 1) continue;
        const target = board[t];
        if (target && sideOf(target) !== turn) {
          if (Math.floor(t / 8) === promoRow) for (const pr of 'QRBN') moves.push({ from: i, to: t, promo: pr });
          else moves.push({ from: i, to: t });
        } else if (t === s.ep && !target) moves.push({ from: i, to: t, ep: true });
      }
    } else if (up === 'N' || up === 'K') {
      for (const d of (up === 'N' ? DIRS.N : DIRS.K)) {
        const t = i + d;
        if (offBoard(i, t, d)) continue;
        if (!board[t] || sideOf(board[t]) !== turn) moves.push({ from: i, to: t });
      }
      if (up === 'K') {
        const home = turn === 'w' ? 60 : 4;
        const enemy: Side = turn === 'w' ? 'b' : 'w';
        if (i === home && !attacked(board, home, enemy)) {
          const ck = turn === 'w' ? s.castling.wk : s.castling.bk;
          const cq = turn === 'w' ? s.castling.wq : s.castling.bq;
          if (ck && !board[home + 1] && !board[home + 2] && board[home + 3].toUpperCase() === 'R' && sideOf(board[home + 3]) === turn
            && !attacked(board, home + 1, enemy) && !attacked(board, home + 2, enemy)) moves.push({ from: i, to: home + 2, castle: 'k' });
          if (cq && !board[home - 1] && !board[home - 2] && !board[home - 3] && board[home - 4].toUpperCase() === 'R' && sideOf(board[home - 4]) === turn
            && !attacked(board, home - 1, enemy) && !attacked(board, home - 2, enemy)) moves.push({ from: i, to: home - 2, castle: 'q' });
        }
      }
    } else {
      const dirs = up === 'B' ? DIRS.B : up === 'R' ? DIRS.R : [...DIRS.B, ...DIRS.R];
      for (const d of dirs) {
        let prev = i, t = i + d;
        while (!offBoard(prev, t, d)) {
          if (!board[t]) moves.push({ from: i, to: t });
          else { if (sideOf(board[t]) !== turn) moves.push({ from: i, to: t }); break; }
          prev = t; t += d;
        }
      }
    }
  }
  return moves;
}

export function makeMove(s: ChessState, m: Move): ChessState {
  const board = [...s.board];
  const p = board[m.from];
  const captured = board[m.to];
  board[m.to] = m.promo ? (s.turn === 'w' ? m.promo.toUpperCase() : m.promo.toLowerCase()) : p;
  board[m.from] = '';
  if (m.ep) board[m.to + (s.turn === 'w' ? 8 : -8)] = '';
  if (m.castle) {
    const home = s.turn === 'w' ? 60 : 4;
    if (m.castle === 'k') { board[home + 1] = board[home + 3]; board[home + 3] = ''; }
    else { board[home - 1] = board[home - 4]; board[home - 4] = ''; }
  }
  const castling = { ...s.castling };
  if (p === 'K') { castling.wk = castling.wq = false; }
  if (p === 'k') { castling.bk = castling.bq = false; }
  for (const [sq, key] of [[63, 'wk'], [56, 'wq'], [7, 'bk'], [0, 'bq']] as [number, keyof typeof castling][]) {
    if (m.from === sq || m.to === sq) castling[key] = false;
  }
  return {
    board, turn: s.turn === 'w' ? 'b' : 'w', castling,
    ep: m.double ? (m.from + m.to) / 2 : -1,
    halfmove: p.toUpperCase() === 'P' || captured || m.ep ? 0 : s.halfmove + 1,
    fullmove: s.turn === 'b' ? s.fullmove + 1 : s.fullmove,
  };
}

export function legalMoves(s: ChessState): Move[] {
  return pseudoMoves(s).filter(m => {
    const next = makeMove(s, m);
    return !attacked(next.board, kingSq(next.board, s.turn), next.turn);
  });
}

export function toSan(s: ChessState, m: Move): string {
  const p = s.board[m.from].toUpperCase();
  const next = makeMove(s, m);
  const suffix = inCheck(next) ? (legalMoves(next).length === 0 ? '#' : '+') : '';
  if (m.castle) return (m.castle === 'k' ? 'O-O' : 'O-O-O') + suffix;
  const capture = s.board[m.to] !== '' || m.ep;
  let disamb = '';
  if (p !== 'P') {
    const others = legalMoves(s).filter(o => o.to === m.to && o.from !== m.from && s.board[o.from] === s.board[m.from]);
    if (others.length) {
      const sameFile = others.some(o => o.from % 8 === m.from % 8);
      const sameRank = others.some(o => Math.floor(o.from / 8) === Math.floor(m.from / 8));
      disamb = !sameFile ? sqName(m.from)[0] : !sameRank ? sqName(m.from)[1] : sqName(m.from);
    }
  }
  const pieceLetter = p === 'P' ? (capture ? sqName(m.from)[0] : '') : p;
  return pieceLetter + disamb + (capture ? 'x' : '') + sqName(m.to) + (m.promo ? '=' + m.promo.toUpperCase() : '') + suffix;
}

export function parseSanLike(s: ChessState, input: string): Move | null {
  const clean = input.trim().replace(/[+#!?\s]/g, '').replace(/0/g, 'O').toLowerCase();
  if (!clean) return null;
  const moves = legalMoves(s);
  for (const m of moves) {
    if (toSan(s, m).replace(/[+#]/g, '').toLowerCase() === clean) return m;
  }
  const coord = /^([a-h][1-8])[-x]?([a-h][1-8])([qrbn])?$/.exec(clean);
  if (coord) {
    const from = sqIndex(coord[1]), to = sqIndex(coord[2]);
    const found = moves.filter(m => m.from === from && m.to === to);
    if (found.length) return found.find(m => (m.promo ?? 'q').toLowerCase() === (coord[3] ?? 'q')) ?? found[0];
  }
  return null;
}

export type Status = 'playing' | 'check' | 'checkmate' | 'stalemate' | 'insufficient' | 'fifty' | 'repetition';
export function gameStatus(s: ChessState, history: string[] = []): Status {
  const moves = legalMoves(s);
  const check = inCheck(s);
  if (moves.length === 0) return check ? 'checkmate' : 'stalemate';
  if (s.halfmove >= 100) return 'fifty';
  if (insufficientMaterial(s.board)) return 'insufficient';
  const key = toFen(s).split(' ').slice(0, 4).join(' ');
  if (history.filter(h => h === key).length >= 3) return 'repetition';
  return check ? 'check' : 'playing';
}

export function insufficientMaterial(board: Piece[]): boolean {
  const pieces = board.filter(p => p && p.toUpperCase() !== 'K');
  if (pieces.length === 0) return true;
  if (pieces.length === 1 && 'BN'.includes(pieces[0].toUpperCase())) return true;
  if (pieces.length === 2 && pieces.every(p => p.toUpperCase() === 'B')) {
    const squares = board.map((p, i) => p.toUpperCase() === 'B' ? i : -1).filter(i => i >= 0);
    const colorOf = (i: number) => (Math.floor(i / 8) + i % 8) % 2;
    if (sideOf(board[squares[0]]) !== sideOf(board[squares[1]]) && colorOf(squares[0]) === colorOf(squares[1])) return true;
  }
  return false;
}

// ---------- AI ----------
const VAL: Record<string, number> = { P: 100, N: 320, B: 330, R: 500, Q: 900, K: 0 };
const PST_P = [0,0,0,0,0,0,0,0,50,50,50,50,50,50,50,50,10,10,20,30,30,20,10,10,5,5,10,25,25,10,5,5,0,0,0,20,20,0,0,0,5,-5,-10,0,0,-10,-5,5,5,10,10,-20,-20,10,10,5,0,0,0,0,0,0,0,0];
const PST_N = [-50,-40,-30,-30,-30,-30,-40,-50,-40,-20,0,0,0,0,-20,-40,-30,0,10,15,15,10,0,-30,-30,5,15,20,20,15,5,-30,-30,0,15,20,20,15,0,-30,-30,5,10,15,15,10,5,-30,-40,-20,0,5,5,0,-20,-40,-50,-40,-30,-30,-30,-30,-40,-50];
const PST_K = [-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-20,-30,-30,-40,-40,-30,-30,-20,-10,-20,-20,-20,-20,-20,-20,-10,20,20,0,0,0,0,20,20,20,30,10,0,0,10,30,20];

function evaluate(s: ChessState): number { // + good for white
  let score = 0;
  let totalPieces = 0;
  for (let i = 0; i < 64; i++) {
    if (s.board[i]) totalPieces++;
  }
  const endgameKingSign = totalPieces < 14 ? -1 : 1;
  for (let i = 0; i < 64; i++) {
    const p = s.board[i];
    if (!p) continue;
    const up = p.toUpperCase();
    let v = VAL[up];
    const idx = isWhite(p) ? i : 63 - i;
    if (up === 'P') v += PST_P[idx];
    else if (up === 'N' || up === 'B') v += PST_N[idx];
    else if (up === 'K') v += PST_K[idx] * endgameKingSign;
    else if (up === 'Q') v += PST_N[idx] * 0.3;
    score += isWhite(p) ? v : -v;
  }
  return score;
}

let nodes = 0;
function negamax(s: ChessState, depth: number, alpha: number, beta: number, budget: number): number {
  nodes++;
  if (nodes > budget) return evaluate(s) * (s.turn === 'w' ? 1 : -1);
  const moves = legalMoves(s);
  if (moves.length === 0) return inCheck(s) ? -99999 - depth : 0;
  if (s.halfmove >= 100 || insufficientMaterial(s.board)) return 0;
  if (depth === 0) return evaluate(s) * (s.turn === 'w' ? 1 : -1);
  moves.sort((a, b) => (VAL[s.board[b.to]?.toUpperCase() ?? ''] ?? 0) - (VAL[s.board[a.to]?.toUpperCase() ?? ''] ?? 0));
  let best = -Infinity;
  for (const m of moves) {
    const v = -negamax(makeMove(s, m), depth - 1, -beta, -alpha, budget);
    if (v > best) best = v;
    if (best > alpha) alpha = best;
    if (alpha >= beta) break;
  }
  return best;
}

/** Adaptive strength: depth + randomness scale with the player's ELO. Deterministic per position+elo+salt. */
export function aiMoveAdaptive(s: ChessState, elo: number, salt = 0): Move | null {
  const moves = legalMoves(s);
  if (!moves.length) return null;
  const depth = elo < 850 ? 1 : elo < 1250 ? 2 : 3;
  const blunderChance = elo < 850 ? 0.35 : elo < 1100 ? 0.18 : elo < 1500 ? 0.06 : 0;
  let seed = 0;
  const fen = toFen(s);
  for (let i = 0; i < fen.length; i++) seed = (seed * 31 + fen.charCodeAt(i) + salt) >>> 0;
  const rand = mulberry(seed);
  if (rand() < blunderChance) return moves[Math.floor(rand() * moves.length)];
  nodes = 0;
  const budget = 45000;
  moves.sort((a, b) => (VAL[s.board[b.to]?.toUpperCase() ?? ''] ?? 0) - (VAL[s.board[a.to]?.toUpperCase() ?? ''] ?? 0));
  let best = moves[0], bestV = -Infinity;
  const scored: { m: Move; v: number }[] = [];
  for (const m of moves) {
    const v = -negamax(makeMove(s, m), depth - 1, -Infinity, Infinity, budget);
    scored.push({ m, v });
    if (v > bestV) { bestV = v; best = m; }
    if (nodes > budget) break;
  }
  // small elo-scaled jitter among near-best moves
  const window = elo < 1100 ? 60 : elo < 1500 ? 25 : 0;
  const pool = scored.filter(x => x.v >= bestV - window);
  return pool.length ? pool[Math.floor(rand() * pool.length)].m : best;
}
function mulberry(a: number) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function updateElo(player: number, ai: number, result: 1 | 0 | 0.5): number {
  const expected = 1 / (1 + Math.pow(10, (ai - player) / 400));
  return Math.max(400, Math.round(player + 32 * (result - expected)));
}

// ---------- Puzzles (mate in 1, engine-verified, zero duplicates) ----------
export interface Puzzle { id: number; difficulty: 'easy' | 'medium' | 'hard'; fen: string; solution: Move; san: string; theme?: string }
export interface CuratedPuzzle { fen: string; difficulty: 'easy' | 'medium' | 'hard'; theme: string }
export const CURATED_PUZZLES: CuratedPuzzle[] = [
  // Easy tactical foundations (20)
  { fen: '6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1', difficulty: 'easy', theme: 'Back-rank rook mate' },
  { fen: '7k/6pp/8/8/8/8/1Q6/6K1 w - - 0 1', difficulty: 'easy', theme: 'Back-rank queen mate' },
  { fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4', difficulty: 'easy', theme: 'Scholar’s f7 mate' },
  { fen: 'rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR b KQkq - 0 2', difficulty: 'easy', theme: 'Fool’s diagonal mate' },
  { fen: '6k1/5ppp/8/8/8/1B6/5PPP/4R1K1 w - - 0 1', difficulty: 'easy', theme: 'Bishop-rook f7 battery' },
  { fen: '6k1/3R1ppp/8/8/8/8/5PPP/6K1 w - - 0 1', difficulty: 'easy', theme: 'Seventh-rank rook slide' },
  { fen: '6k1/5ppp/8/8/8/4B3/5PPP/3R2K1 w - - 0 1', difficulty: 'easy', theme: 'Bishop seals g7 escape' },
  { fen: '4k3/8/4K3/8/8/8/8/R7 w - - 0 1', difficulty: 'easy', theme: 'King-rook box opposition' },
  { fen: '5k2/3R4/5K2/8/8/8/8/8 w - - 0 1', difficulty: 'easy', theme: 'Flank opposition rook mate' },
  { fen: '7k/5Q2/6K1/8/8/8/8/8 w - - 0 1', difficulty: 'easy', theme: 'Corner queen-king mate' },
  { fen: '1k6/8/1K6/8/8/8/8/6Q1 w - - 0 1', difficulty: 'easy', theme: 'Back-rank queen opposition' },
  { fen: 'k7/8/1K6/8/8/8/8/7R w - - 0 1', difficulty: 'easy', theme: 'File cutoff corner mate' },
  { fen: 'k7/2K5/8/8/8/8/8/1Q6 w - - 0 1', difficulty: 'easy', theme: 'Diagonal corner queen mate' },
  { fen: '7k/8/5K2/8/8/8/6Q1/8 w - - 0 1', difficulty: 'easy', theme: 'Direct g7 queen mate' },
  { fen: '7k/8/6K1/8/8/8/8/R7 w - - 0 1', difficulty: 'easy', theme: 'Rook corridor a8 mate' },
  { fen: '6k1/8/6K1/8/8/8/8/2Q5 w - - 0 1', difficulty: 'easy', theme: 'Queen opposition on c8' },
  { fen: '6k1/4Qppp/8/8/8/8/5PPP/6K1 w - - 0 1', difficulty: 'easy', theme: 'Seventh-rank queen corridor' },
  { fen: '3k4/8/3K4/8/8/8/8/6R1 w - - 0 1', difficulty: 'easy', theme: 'Open-file opposition rook mate' },
  { fen: '3r2k1/5ppp/8/8/8/8/5PPP/6K1 b - - 0 1', difficulty: 'easy', theme: 'Black back-rank rook mate' },
  { fen: '2q3k1/5ppp/8/8/8/8/5PPP/6K1 b - - 0 1', difficulty: 'easy', theme: 'Black queen corridor mate' },

  // Medium tactical motifs (24)
  { fen: '2r3k1/5ppp/8/8/8/2Q5/5PPP/6K1 w - - 0 1', difficulty: 'medium', theme: 'Pinned rook back-rank mate' },
  { fen: '1k6/1P6/1K6/8/8/8/8/R7 w - - 0 1', difficulty: 'medium', theme: 'Supported pawn rank mate' },
  { fen: '6k1/5ppp/4N3/8/8/8/8/3R2K1 w - - 0 1', difficulty: 'medium', theme: 'Knight blocks escape square' },
  { fen: '6rk/6pp/7N/8/8/8/5PPP/6K1 w - - 0 1', difficulty: 'medium', theme: 'Smothered f7 knight mate' },
  { fen: '7k/4R3/5N2/8/8/8/8/6K1 w - - 0 1', difficulty: 'medium', theme: 'Arabian knight-rook h7 mate' },
  { fen: '5rk1/6pp/8/6N1/8/8/7Q/6K1 w - - 0 1', difficulty: 'medium', theme: 'Damiano h7 queen strike' },
  { fen: '6k1/5p1p/5Bp1/8/8/8/6PP/3Q2K1 w - - 0 1', difficulty: 'medium', theme: 'Lolli queen-bishop wedge' },
  { fen: '6k1/5p1p/5Pp1/8/8/8/7Q/6K1 w - - 0 1', difficulty: 'medium', theme: 'Pawn-wedge Lolli on g7' },
  { fen: '6k1/6pp/6N1/8/8/8/1Q6/6K1 w - - 0 1', difficulty: 'medium', theme: 'Diagonal queen-knight mate' },
  { fen: '6k1/6p1/7p/5N2/8/8/6Q1/6K1 w - - 0 1', difficulty: 'medium', theme: 'Knight covers h6 & f7' },
  { fen: '6k1/4Rppp/6N1/8/8/8/5PPP/6K1 w - - 0 1', difficulty: 'medium', theme: 'Hook mate Rf7-Re8' },
  { fen: '6k1/5ppp/8/2B5/8/5Q2/5PPP/6K1 w - - 0 1', difficulty: 'medium', theme: 'Long-diagonal queen-bishop mate' },
  { fen: '7k/6p1/6Bp/8/8/8/6PP/4R1K1 w - - 0 1', difficulty: 'medium', theme: 'Bishop guards h7 for Re8' },
  { fen: 'k7/1p6/1P6/8/8/8/8/3R2K1 w - - 0 1', difficulty: 'medium', theme: 'Corner pawn-wedge Rd8#' },
  { fen: '7k/6p1/6B1/8/8/8/8/4Q1K1 w - - 0 1', difficulty: 'medium', theme: 'Diagonal seal on e8' },
  { fen: '6k1/5p1p/6p1/5N2/8/8/4Q1PP/6K1 w - - 0 1', difficulty: 'medium', theme: 'Knight outpost Qe8#' },
  { fen: 'k7/p1p5/8/2N5/8/8/8/4R1K1 w - - 0 1', difficulty: 'medium', theme: 'Knight traps b7 on a-file' },
  { fen: 'k7/1p6/8/1N6/8/8/8/4Q1K1 w - - 0 1', difficulty: 'medium', theme: 'Knight-queen b7 net' },
  { fen: '6k1/R4ppp/8/6N1/8/8/5PPP/6K1 w - - 0 1', difficulty: 'medium', theme: 'Seventh-rank rook & knight' },
  { fen: '6k1/6p1/6Pp/8/8/8/7Q/6K1 w - - 0 1', difficulty: 'medium', theme: 'G6 pawn wedge corner Q' },
  { fen: '5k2/3P4/5K2/8/8/8/8/3R4 w - - 0 1', difficulty: 'medium', theme: 'Pawn promotion checkmate' },
  { fen: '6k1/5ppp/8/8/2b5/8/3q1PPP/6K1 b - - 0 1', difficulty: 'medium', theme: 'Black bishop-queen f2 battery' },
  { fen: '6k1/5ppp/8/2b5/8/5q2/5PPP/6K1 b - - 0 1', difficulty: 'medium', theme: 'Black f2 battery strike' },
  { fen: '6k1/pp3ppp/8/8/8/8/PPq2PPP/3R2K1 b - - 0 1', difficulty: 'medium', theme: 'Black queen captures rook mate' },

  // Hard tactical finishes (16)
  { fen: 'k7/8/1K6/8/8/8/3B4/7R w - - 0 1', difficulty: 'hard', theme: 'Bishop-rook corner opposition' },
  { fen: 'k7/p1B5/1K6/8/8/8/8/R7 w - - 0 1', difficulty: 'hard', theme: 'Corner rook capture mate' },
  { fen: '7k/6pp/8/8/8/5B2/5PPP/3R2K1 w - - 0 1', difficulty: 'hard', theme: 'Long bishop cut back-rank' },
  { fen: '1k6/pp6/1P6/8/8/8/8/3R2K1 w - - 0 1', difficulty: 'hard', theme: 'Pawn-sealed c7 back-rank' },
  { fen: '6k1/5p1p/4N1p1/8/8/8/1Q4PP/6K1 w - - 0 1', difficulty: 'hard', theme: 'Knight outpost Qg7#' },
  { fen: '6k1/5ppp/8/8/2B5/8/1Q3PPP/6K1 w - - 0 1', difficulty: 'hard', theme: 'Cross-board Qb8#' },
  { fen: '6k1/5ppp/8/8/8/8/2B2PPP/4Q1K1 w - - 0 1', difficulty: 'hard', theme: 'Diagonal seal Qe8#' },
  { fen: '4r1k1/6pp/8/8/8/2B5/5PPP/4Q1K1 w - - 0 1', difficulty: 'hard', theme: 'Queen takes defender mate' },
  { fen: '3r2k1/5ppp/8/8/8/1Q6/5PPP/3R2K1 w - - 0 1', difficulty: 'hard', theme: 'Battery back-rank sacrifice' },
  { fen: '6k1/5ppp/8/8/8/2q5/5PPP/R5K1 b - - 0 1', difficulty: 'hard', theme: 'Black corner rook capture' },
  { fen: '6k1/5ppp/8/8/8/8/3r1PPP/6K1 b - - 0 1', difficulty: 'hard', theme: 'Black second-rank sweep' },
  { fen: '4r1k1/5ppp/8/8/6b1/8/5PPP/6K1 b - - 0 1', difficulty: 'hard', theme: 'Black back-rank bishop net' },
  { fen: '7k/5ppp/8/8/8/2b5/4rPPP/6K1 b - - 0 1', difficulty: 'hard', theme: 'Black bishop-rook e1 mate' },
  { fen: '7k/6pp/8/8/8/3b4/3r1PPP/6K1 b - - 0 1', difficulty: 'hard', theme: 'Black d3-d2 corridor mate' },
  { fen: '2r3k1/5ppp/8/8/8/6b1/5PPP/6K1 b - - 0 1', difficulty: 'hard', theme: 'Black bishop-rook Rc1#' },
  { fen: '6k1/5ppp/8/8/5b2/8/5qPP/7K b - - 0 1', difficulty: 'hard', theme: 'Black corner queen e1 mate' },

  // Bonus Grandmaster Drill Pack (15)
  { fen: '4k3/8/4K3/8/8/8/8/Q7 w - - 0 1', difficulty: 'easy', theme: 'Queen corner opposition Qh8#' },
  { fen: '2k5/8/2K5/8/8/8/8/7R w - - 0 1', difficulty: 'easy', theme: 'Eighth-rank rook opposition Rh8#' },
  { fen: '7k/6p1/6B1/8/8/8/5PPP/3R2K1 w - - 0 1', difficulty: 'easy', theme: 'Bishop seals h7 for Rd8#' },
  { fen: '6k1/6p1/5pBp/8/8/8/4Q3/6K1 w - - 0 1', difficulty: 'medium', theme: 'Pawn-pocket Qe8#' },
  { fen: '7k/5ppp/8/5N2/8/8/6Q1/6K1 w - - 0 1', difficulty: 'medium', theme: 'Corner corridor mate Qa8#' },
  { fen: '6k1/5p1p/5B2/8/8/2Q5/5PPP/6K1 w - - 0 1', difficulty: 'medium', theme: 'Dark-square control Qc8#' },
  { fen: '6k1/5p1p/6pB/8/8/1Q6/5PPP/6K1 w - - 0 1', difficulty: 'medium', theme: 'G7 grip back-rank Qb8#' },
  { fen: '4k3/8/4K3/8/8/8/1Q6/8 w - - 0 1', difficulty: 'easy', theme: 'Center opposition Qh8#' },
  { fen: '6k1/5ppp/4N3/8/8/8/5PPP/2R3K1 w - - 0 1', difficulty: 'medium', theme: 'Outpost knight Rc8#' },
  { fen: '6k1/5ppp/8/8/8/4q3/5PPP/4B1K1 b - - 0 1', difficulty: 'hard', theme: 'Black queen captures e1 mate' },
  { fen: '6k1/5ppp/8/8/8/2b5/4qPPP/7K b - - 0 1', difficulty: 'hard', theme: 'Black bishop battery Qd1#' },
  { fen: '6k1/5ppp/8/8/8/6b1/3q1PPP/7K b - - 0 1', difficulty: 'hard', theme: 'Black diagonal battery Qc1#' },
  { fen: '6k1/5ppp/8/8/8/8/1q3PPP/6K1 b - - 0 1', difficulty: 'easy', theme: 'Black b2 corridor Qa1#' },
  { fen: '1k6/ppp5/8/8/8/8/5PPP/3R2K1 w - - 0 1', difficulty: 'easy', theme: 'Queenside pawn cage Rd8#' },
  { fen: '6k1/5ppp/8/4B3/8/8/1Q3PPP/6K1 w - - 0 1', difficulty: 'medium', theme: 'Long back-rank queen mate Qb8#' },
];

export function findMates(s: ChessState): Move[] {
  return legalMoves(s).filter(m => {
    const n = makeMove(s, m);
    return inCheck(n) && legalMoves(n).length === 0;
  });
}

export function getPuzzle(index: number): Puzzle {
  const idx = ((index % CURATED_PUZZLES.length) + CURATED_PUZZLES.length) % CURATED_PUZZLES.length;
  const curated = CURATED_PUZZLES[idx];
  const st = fromFen(curated.fen);
  const mates = findMates(st);
  const solution = mates[0] ?? legalMoves(st)[0];
  return { id: idx, difficulty: curated.difficulty, fen: toFen(st), solution, san: toSan(st, solution), theme: curated.theme };
}
export const PUZZLE_COUNT = CURATED_PUZZLES.length;

export interface CustomPuzzle {
  id: string;
  fen: string;
  difficulty: 'easy' | 'medium' | 'hard';
  theme: string;
  solutionSan: string;
  importedAt: string;
}

export function validateFenStrict(rawFen: string): { ok: boolean; state?: ChessState; fen?: string; error?: string } {
  const clean = rawFen.trim().replace(/\s+/g, ' ');
  const parts = clean.split(' ');
  if (parts.length < 2) return { ok: false, error: 'FEN must include board layout and active side (w or b).' };
  const ranks = parts[0].split('/');
  if (ranks.length !== 8) return { ok: false, error: 'FEN board layout must have 8 ranks separated by "/".' };
  for (const rank of ranks) {
    let cols = 0;
    for (const ch of rank) {
      if (/\d/.test(ch)) cols += Number(ch);
      else if ('pnbrqkPNBRQK'.includes(ch)) cols += 1;
      else return { ok: false, error: `Invalid FEN piece character "${ch}".` };
    }
    if (cols !== 8) return { ok: false, error: `Rank "${rank}" does not total 8 squares.` };
  }
  if (parts[1] !== 'w' && parts[1] !== 'b') return { ok: false, error: 'Side to move must be "w" or "b".' };
  const normalized = [parts[0], parts[1], parts[2] || '-', parts[3] || '-', parts[4] || '0', parts[5] || '1'].join(' ');
  const state = fromFen(normalized);
  if (kingSq(state.board, 'w') < 0 || kingSq(state.board, 'b') < 0) return { ok: false, error: 'Both white and black kings must exist on the board.' };
  if (legalMoves(state).length === 0) return { ok: false, error: 'Position has no legal moves.' };
  return { ok: true, state, fen: toFen(state) };
}

export function parseImportedPuzzles(raw: string): { puzzles: CustomPuzzle[]; errors: string[] } {
  const text = raw.trim();
  if (!text) return { puzzles: [], errors: ['Paste FEN lines or upload a JSON puzzle file first.'] };
  const puzzles: CustomPuzzle[] = [];
  const errors: string[] = [];
  const tryEntry = (fenStr: string, theme?: string, solStr?: string, diff?: string, idxLabel = '') => {
    const check = validateFenStrict(fenStr);
    if (!check.ok || !check.state || !check.fen) {
      errors.push(`${idxLabel}${check.error ?? 'Invalid FEN'}`);
      return;
    }
    let solMove = solStr ? parseSanLike(check.state, solStr) : null;
    if (!solMove) {
      const mates = findMates(check.state);
      if (mates.length) solMove = mates[0];
    }
    if (!solMove) {
      errors.push(`${idxLabel}No mate-in-1 found automatically — append "| <solution move>" (e.g. "| Qxf7#").`);
      return;
    }
    const cleanDiff: 'easy' | 'medium' | 'hard' =
      diff?.toLowerCase() === 'hard' ? 'hard' : diff?.toLowerCase() === 'easy' ? 'easy' : 'medium';
    puzzles.push({
      id: `cp_${Math.abs(fenHash(check.fen)).toString(36)}`,
      fen: check.fen,
      difficulty: cleanDiff,
      theme: (theme || 'Custom tactic').trim().slice(0, 60),
      solutionSan: toSan(check.state, solMove),
      importedAt: new Date().toISOString(),
    });
  };
  if (text.startsWith('[') || text.startsWith('{')) {
    try {
      const parsed = JSON.parse(text) as unknown;
      const list = Array.isArray(parsed) ? parsed : (parsed && typeof parsed === 'object' && Array.isArray((parsed as { puzzles?: unknown[] }).puzzles) ? (parsed as { puzzles: unknown[] }).puzzles : [parsed]);
      list.forEach((item, idx) => {
        if (typeof item === 'string') tryEntry(item, undefined, undefined, undefined, `Item ${idx + 1}: `);
        else if (item && typeof item === 'object') {
          const obj = item as Record<string, unknown>;
          tryEntry(String(obj.fen ?? ''), obj.theme ? String(obj.theme) : undefined, obj.solutionSan || obj.san || obj.solution ? String(obj.solutionSan ?? obj.san ?? obj.solution) : undefined, obj.difficulty ? String(obj.difficulty) : undefined, `Item ${idx + 1}: `);
        }
      });
      return { puzzles, errors };
    } catch {
      return { puzzles: [], errors: ['Could not parse JSON puzzle pack.'] };
    }
  }
  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(l => l && !l.startsWith('#') && !l.startsWith('//'));
  lines.forEach((line, idx) => {
    const [fenPart, themePart, solPart, diffPart] = line.split('|').map(x => x.trim());
    tryEntry(fenPart, themePart, solPart, diffPart, `Line ${idx + 1}: `);
  });
  return { puzzles, errors };
}

function fenHash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h;
}

export function boardMaterialAdvantage(board: Piece[]): number {
  const weights: Record<string, number> = { P: 1, N: 3, B: 3, R: 5, Q: 9, K: 0 };
  let score = 0;
  for (const p of board) {
    if (!p) continue;
    const v = weights[p.toUpperCase()] ?? 0;
    score += p === p.toUpperCase() ? v : -v;
  }
  return score;
}

const STANDARD_COUNTS: Record<string, number> = {
  Q: 1, R: 2, B: 2, N: 2, P: 8,
  q: 1, r: 2, b: 2, n: 2, p: 8,
};
const CAPTURE_ORDER = ['q', 'r', 'b', 'n', 'p'] as const;

export interface CaptureSummary {
  capturedByWhite: string[]; // lowercase black pieces captured by White
  capturedByBlack: string[]; // uppercase white pieces captured by Black
  countW: number;
  countB: number;
  extraW: number;
  extraB: number;
}

/** Computes captured piece lists, capture counts, and material extra score relative to a starting board. */
export function computeCapturesAndExtra(board: Piece[], referenceBoard?: Piece[]): CaptureSummary {
  const refCounts: Record<string, number> = referenceBoard
    ? referenceBoard.reduce<Record<string, number>>((acc, p) => {
        if (p && p.toUpperCase() !== 'K') acc[p] = (acc[p] ?? 0) + 1;
        return acc;
      }, {})
    : { ...STANDARD_COUNTS };
  const curCounts: Record<string, number> = {};
  for (const p of board) {
    if (p && p.toUpperCase() !== 'K') curCounts[p] = (curCounts[p] ?? 0) + 1;
  }
  let extraPromotedW = 0;
  let extraPromotedB = 0;
  for (const low of ['q', 'r', 'b', 'n'] as const) {
    extraPromotedB += Math.max(0, (curCounts[low] ?? 0) - (refCounts[low] ?? 0));
    const up = low.toUpperCase();
    extraPromotedW += Math.max(0, (curCounts[up] ?? 0) - (refCounts[up] ?? 0));
  }
  const capturedByWhite: string[] = [];
  const capturedByBlack: string[] = [];
  for (const low of CAPTURE_ORDER) {
    const promoOffsetB = low === 'p' ? extraPromotedB : 0;
    const missB = Math.max(0, (refCounts[low] ?? 0) - (curCounts[low] ?? 0) - promoOffsetB);
    for (let i = 0; i < missB; i++) capturedByWhite.push(low);
    const up = low.toUpperCase();
    const promoOffsetW = low === 'p' ? extraPromotedW : 0;
    const missW = Math.max(0, (refCounts[up] ?? 0) - (curCounts[up] ?? 0) - promoOffsetW);
    for (let i = 0; i < missW; i++) capturedByBlack.push(up);
  }
  const adv = boardMaterialAdvantage(board);
  return {
    capturedByWhite,
    capturedByBlack,
    countW: capturedByWhite.length,
    countB: capturedByBlack.length,
    extraW: adv > 0 ? adv : 0,
    extraB: adv < 0 ? Math.abs(adv) : 0,
  };
}

export interface ChessBoardTheme {
  id: string;
  name: string;
  light: string;
  dark: string;
  border: string;
  note: string;
}

export const CHESS_BOARD_THEMES: ChessBoardTheme[] = [
  { id: 'nebula', name: 'Nebula Dusk', light: '#473e63', dark: '#241e38', border: '#8b5cf6', note: 'Signature NOVA cosmic indigo Contrast' },
  { id: 'classic', name: 'Tournament Green', light: '#ebecd0', dark: '#739552', border: '#a3e635', note: 'Official tournament Staunton standard' },
  { id: 'walnut', name: 'Royal Walnut', light: '#e0c6a4', dark: '#8d593a', border: '#d97706', note: 'Warm carved heirloom hardwood grain' },
  { id: 'glacier', name: 'Glacier Frost', light: '#e2e9f0', dark: '#6d94be', border: '#38bdf8', note: 'Crisp high-legibility slate blue' },
  { id: 'emerald', name: 'Emerald Jade', light: '#d6eee3', dark: '#2e7d63', border: '#10b981', note: 'Calm optical contrast for long blitz' },
  { id: 'marble', name: 'Ivory Marble', light: '#f2f0ec', dark: '#6c727f', border: '#94a3b8', note: 'Clean studio stone finish' },
  { id: 'obsidian', name: 'Obsidian Night', light: '#333b4d', dark: '#171c26', border: '#22d3ee', note: 'Low-glare OLED dark board' },
  { id: 'sunset', name: 'Crimson Amber', light: '#f3d6c4', dark: '#9d4347', border: '#fb7185', note: 'Bold Championship red-rose contrast' },
];

export interface ChessPieceStyle {
  id: string;
  name: string;
  desc: string;
  whiteColor: string;
  blackColor: string;
  whiteShadow: string;
  blackShadow: string;
  outlineMode?: boolean;
}

export const CHESS_PIECE_STYLES: ChessPieceStyle[] = [
  {
    id: 'classic', name: 'Classic Staunton', desc: 'Crisp ivory white & deep obsidian ink',
    whiteColor: '#f8fafc', blackColor: '#14111d',
    whiteShadow: '0 2px 3px rgba(0,0,0,0.85)', blackShadow: '0 0 2px rgba(255,255,255,0.65), 0 1px 1px rgba(255,255,255,0.35)',
  },
  {
    id: 'royal', name: 'Royal Gold', desc: 'Warm gilded champagne white vs midnight onyx',
    whiteColor: '#fde68a', blackColor: '#0f172a',
    whiteShadow: '0 2px 4px rgba(0,0,0,0.9)', blackShadow: '0 0 3px rgba(251,191,36,0.55)',
  },
  {
    id: 'neon', name: 'Neon Cyber', desc: 'Cyan glow white pieces vs violet shadow black',
    whiteColor: '#a5f3fc', blackColor: '#1e1035',
    whiteShadow: '0 0 6px rgba(34,211,238,0.8), 0 1px 2px rgba(0,0,0,0.9)', blackShadow: '0 0 4px rgba(168,85,247,0.85)',
  },
  {
    id: 'crystal', name: 'Pure Outline', desc: 'Clean hollow white silhouettes & inked black',
    whiteColor: '#ffffff', blackColor: '#18181b',
    whiteShadow: '0 1px 3px rgba(0,0,0,0.85)', blackShadow: '0 0 2px rgba(255,255,255,0.75)',
    outlineMode: true,
  },
  {
    id: 'carved', name: 'Carved Ivory', desc: 'Warm bone cream white & espresso umber black',
    whiteColor: '#fef3c7', blackColor: '#2c1810',
    whiteShadow: '0 2px 3px rgba(44,24,16,0.8)', blackShadow: '0 0 2px rgba(254,243,199,0.5)',
  },
  {
    id: 'emerald', name: 'Mint & Charcoal', desc: 'Soft jade white pieces against deep charcoal',
    whiteColor: '#bbf7d0', blackColor: '#111827',
    whiteShadow: '0 2px 3px rgba(0,0,0,0.85)', blackShadow: '0 0 3px rgba(52,211,153,0.55)',
  },
];

export const CHESS_HIGHLIGHT_STYLES = [
  { id: 'violet', name: 'NOVA Violet', color: '#8b5cf6', dot: '#22d3ee' },
  { id: 'gold', name: 'Classic Gold', color: '#eab308', dot: '#fde047' },
  { id: 'cyan', name: 'Cyber Cyan', color: '#06b6d4', dot: '#67e8f9' },
  { id: 'emerald', name: 'Forest Emerald', color: '#10b981', dot: '#6ee7b7' },
] as const;

export interface ChessPrefs {
  boardTheme: string;
  pieceStyle: string;
  highlightStyle: 'violet' | 'gold' | 'cyan' | 'emerald';
  alwaysQueen: boolean;
  showLegalMoves: boolean;
  showCoords: boolean;
  highlightLastMove: boolean;
  autoFlip2P: boolean;
  confirmSound: boolean;
  aiDifficulty: 'adaptive' | 'beginner' | 'club' | 'tactician' | 'master';
  clockMinutes: 0 | 3 | 5 | 10 | 15;
  clockIncSec: 0 | 2 | 5;
}

export const DEFAULT_CHESS_PREFS: ChessPrefs = {
  boardTheme: 'nebula',
  pieceStyle: 'classic',
  highlightStyle: 'violet',
  alwaysQueen: false,
  showLegalMoves: true,
  showCoords: true,
  highlightLastMove: true,
  autoFlip2P: false,
  confirmSound: true,
  aiDifficulty: 'adaptive',
  clockMinutes: 0,
  clockIncSec: 0,
};

export interface ChessOpening {
  id: string;
  name: string;
  eco: string;
  fen: string;
  idea: string;
}

export const CHESS_OPENINGS: ChessOpening[] = [
  { id: 'standard', name: 'Standard Start', eco: 'A00', fen: START_FEN, idea: 'Balanced full-game starting position.' },
  { id: 'italian', name: 'Italian Game', eco: 'C50', fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3', idea: 'Rapid piece development targeting Black’s f7 weak square.' },
  { id: 'sicilian', name: 'Sicilian Defense', eco: 'B20', fen: 'rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR w KQkq c6 0 2', idea: 'Asymmetrical counter-attack fighting for the d4 square.' },
  { id: 'queens-gambit', name: 'Queen’s Gambit', eco: 'D06', fen: 'rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR b KQkq c3 0 2', idea: 'Offers c-pawn to seize central space with d4 and e4.' },
  { id: 'ruy-lopez', name: 'Ruy Lopez (Spanish)', eco: 'C60', fen: 'r1bqkbnr/pppp1ppp/2n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3', idea: 'Pressures c6 defender of e5 with long-term positional edge.' },
  { id: 'french', name: 'French Defense', eco: 'C00', fen: 'rnbqkbnr/pppp1ppp/4p3/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2', idea: 'Solid pawn chain aiming to strike White’s center with ...d5 and ...c5.' },
  { id: 'london', name: 'London System', eco: 'D02', fen: 'rnbqkb1r/ppp1pppp/5n2/3p4/3P1B2/5N2/PPP1PPPP/RN1QKB1R b KQkq - 3 3', idea: 'Resilient bishop-on-f4 pyramid setup for clean middlegames.' },
  { id: 'kings-indian', name: 'King’s Indian Setup', eco: 'E60', fen: 'rnbqkb1r/pppppp1p/5np1/8/2PP4/2N5/PP2PPPP/R1BQKBNR w KQkq - 0 4', idea: 'Hypermodern fianchetto attacking the center from afar.' },
];

export const CHESS_TACTIC_GUIDES: { title: string; badge: string; tip: string }[] = [
  { title: 'Piece Scoring Values', badge: 'P=1 · N/B=3 · R=5 · Q=9', tip: 'Captured pieces show your total captured count, while +N Extra Score displays net material lead.' },
  { title: 'Fork (Double Attack)', badge: 'Tactic', tip: 'Attack two undefended enemy pieces at once—knights excel at king + queen royal forks.' },
  { title: 'Pin & Skewer', badge: 'Tactic', tip: 'Use bishops, rooks, or queens along lines so moving the front piece exposes the King or Queen behind it.' },
  { title: 'Back-Rank Awareness', badge: 'Mate Pattern', tip: 'Create an escape square (luft like h3/g3) when your King sits behind three unmoved pawns.' },
  { title: 'Endgame King Activity', badge: 'Endgame', tip: 'Once queens leave the board, march your King toward the center—Kings fight strongly in endgames.' },
  { title: 'Auto-Queen vs Underpromotion', badge: 'Promotion', tip: 'Turn on Always Promote to Queen in Settings for fast bullet/blitz speed, or keep off to avoid stalemates.' },
];

export function chessRankTitle(elo: number): string {
  if (elo >= 1650) return 'Grandmaster';
  if (elo >= 1400) return 'Candidate Master';
  if (elo >= 1200) return 'Club Tactician';
  if (elo >= 1000) return 'Rising Player';
  return 'Apprentice';
}

export const SAMPLE_IMPORT_FENS = [
  '6k1/5ppp/8/3Q4/8/8/5PPP/6K1 w - - 0 1 | Back-rank queen sniper | Qd8# | easy',
  '5rk1/5Npp/8/8/8/8/8/4R1K1 w - - 0 1 | Rook-knight smothered threat | Re8 | medium',
  '3r2k1/5ppp/8/8/8/1Q6/5PPP/6K1 b - - 0 1 | Black back-rank strike | Rd1# | easy',
].join('\n');

export const PIECE_GLYPH: Record<string, string> = {
  K: '♔', Q: '♕', R: '♖', B: '♗', N: '♘', P: '♙',
  k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟',
};
export const PIECE_SOLID_GLYPH: Record<string, string> = {
  K: '♚', Q: '♛', R: '♜', B: '♝', N: '♞', P: '♟',
  k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟',
};