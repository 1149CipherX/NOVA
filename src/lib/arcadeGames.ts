// Pure offline simulation helpers for new Arcade strategy/puzzle games:
// Minesweeper, Connect 4 (with minimax AI), and Sudoku (seeded 6x6 & 9x9).

import { rng } from './utils';

/* ── Minesweeper ─────────────────────────────────────────────────────────── */
export interface MineCell {
  mine: boolean;
  adj: number;
  open: boolean;
  flagged: boolean;
}
export interface MineBoard {
  size: number;
  mines: number;
  cells: MineCell[];
  seeded: boolean;
  status: 'play' | 'won' | 'lost';
}

export function newMines(size = 8, mines = 10): MineBoard {
  return {
    size,
    mines,
    seeded: false,
    status: 'play',
    cells: Array.from({ length: size * size }, () => ({ mine: false, adj: 0, open: false, flagged: false })),
  };
}

function neighbors(idx: number, size: number): number[] {
  const r = Math.floor(idx / size), c = idx % size, out: number[] = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = r + dr, nc = c + dc;
      if (nr >= 0 && nr < size && nc >= 0 && nc < size) out.push(nr * size + nc);
    }
  }
  return out;
}

export function revealMineCell(board: MineBoard, idx: number): MineBoard {
  if (board.status !== 'play') return board;
  const cells = board.cells.map(c => ({ ...c }));
  if (cells[idx].flagged || cells[idx].open) return board;

  let seeded = board.seeded;
  if (!seeded) {
    seeded = true;
    const excluded = new Set([idx, ...neighbors(idx, board.size)]);
    const pool = cells.map((_, i) => i).filter(i => !excluded.has(i));
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    pool.slice(0, board.mines).forEach(pos => { cells[pos].mine = true; });
    cells.forEach((cell, pos) => {
      if (!cell.mine) cell.adj = neighbors(pos, board.size).filter(n => cells[n].mine).length;
    });
  }

  if (cells[idx].mine) {
    cells.forEach(c => { if (c.mine) c.open = true; });
    return { ...board, cells, seeded, status: 'lost' };
  }

  const queue = [idx];
  while (queue.length) {
    const cur = queue.shift()!;
    if (cells[cur].open || cells[cur].flagged) continue;
    cells[cur].open = true;
    if (cells[cur].adj === 0) {
      for (const n of neighbors(cur, board.size)) {
        if (!cells[n].open && !cells[n].mine) queue.push(n);
      }
    }
  }

  const won = cells.every(c => c.mine || c.open);
  return { ...board, cells, seeded, status: won ? 'won' : 'play' };
}

export function toggleMineFlag(board: MineBoard, idx: number): MineBoard {
  if (board.status !== 'play' || board.cells[idx].open) return board;
  const cells = board.cells.map((c, i) => (i === idx ? { ...c, flagged: !c.flagged } : c));
  return { ...board, cells };
}

/* ── Connect 4 ───────────────────────────────────────────────────────────── */
export type C4Cell = 0 | 1 | 2; // 0 empty, 1 human, 2 AI
export const C4_ROWS = 6;
export const C4_COLS = 7;

export const newC4Board = (): C4Cell[][] => Array.from({ length: C4_ROWS }, () => Array<C4Cell>(C4_COLS).fill(0));

export function dropC4(board: C4Cell[][], col: number, who: 1 | 2): { next: C4Cell[][]; row: number } | null {
  for (let r = C4_ROWS - 1; r >= 0; r--) {
    if (board[r][col] === 0) {
      const next = board.map(line => [...line]);
      next[r][col] = who;
      return { next, row: r };
    }
  }
  return null;
}

export function findC4Winner(b: C4Cell[][]): { winner: 1 | 2; cells: [number, number][] } | null {
  const dirs: [number, number][] = [[0, 1], [1, 0], [1, 1], [1, -1]];
  for (let r = 0; r < C4_ROWS; r++) {
    for (let c = 0; c < C4_COLS; c++) {
      const who = b[r][c];
      if (!who) continue;
      for (const [dr, dc] of dirs) {
        const line: [number, number][] = [[r, c]];
        for (let k = 1; k < 4; k++) {
          const nr = r + dr * k, nc = c + dc * k;
          if (nr >= 0 && nr < C4_ROWS && nc >= 0 && nc < C4_COLS && b[nr][nc] === who) line.push([nr, nc]);
        }
        if (line.length === 4) return { winner: who, cells: line };
      }
    }
  }
  return null;
}

export function bestC4Col(board: C4Cell[][]): number {
  const valid = [3, 2, 4, 1, 5, 0, 6].filter(c => board[0][c] === 0);
  if (!valid.length) return -1;
  // 1. Immediate win
  for (const c of valid) {
    const move = dropC4(board, c, 2)!;
    if (findC4Winner(move.next)?.winner === 2) return c;
  }
  // 2. Immediate block
  for (const c of valid) {
    const move = dropC4(board, c, 1)!;
    if (findC4Winner(move.next)?.winner === 1) return c;
  }
  // 3. Heuristic score preferring center & avoiding giving opponent a winning top cell
  let bestCol = valid[0], bestScore = -1e9;
  for (const c of valid) {
    const move = dropC4(board, c, 2)!;
    let score = (3 - Math.abs(3 - c)) * 4;
    if (move.row > 0) {
      const reply = dropC4(move.next, c, 1);
      if (reply && findC4Winner(reply.next)?.winner === 1) score -= 500;
    }
    // Slight lookahead on two-in-a-row / three-in-a-row windows
    score += evalC4(move.next);
    if (score > bestScore) { bestScore = score; bestCol = c; }
  }
  return bestCol;
}

function evalC4(b: C4Cell[][]): number {
  let score = 0;
  const winScore = (win: C4Cell[]) => {
    const ai = win.filter(x => x === 2).length;
    const hu = win.filter(x => x === 1).length;
    if (ai === 3 && hu === 0) return 15;
    if (ai === 2 && hu === 0) return 3;
    if (hu === 3 && ai === 0) return -14;
    return 0;
  };
  for (let r = 0; r < C4_ROWS; r++) for (let c = 0; c <= C4_COLS - 4; c++) score += winScore([b[r][c], b[r][c+1], b[r][c+2], b[r][c+3]]);
  for (let c = 0; c < C4_COLS; c++) for (let r = 0; r <= C4_ROWS - 4; r++) score += winScore([b[r][c], b[r+1][c], b[r+2][c], b[r+3][c]]);
  return score;
}

/* ── Sudoku (Deterministic Seeded 6x6 & 9x9) ─────────────────────────────── */
export interface SudokuPuzzle {
  size: number;
  boxR: number;
  boxC: number;
  solution: number[];
  clues: number[];
}

export function generateSudoku(size: 6 | 9, seed: number, difficulty: 'easy' | 'medium'): SudokuPuzzle {
  const rand = rng(seed * 2654435761);
  const boxR = size === 9 ? 3 : 2;
  const boxC = 3;
  const bandCount = size / boxR;
  const stackCount = size / boxC;

  const pattern = (r: number, c: number) => ((boxC * (r % boxR) + Math.floor(r / boxR) + c) % size);
  const shuffle = <T>(arr: T[]): T[] => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };

  const rBands = shuffle(Array.from({ length: bandCount }, (_, i) => i));
  const cStacks = shuffle(Array.from({ length: stackCount }, (_, i) => i));
  const rows = rBands.flatMap(b => shuffle(Array.from({ length: boxR }, (_, i) => b * boxR + i)));
  const cols = cStacks.flatMap(s => shuffle(Array.from({ length: boxC }, (_, i) => s * boxC + i)));
  const nums = shuffle(Array.from({ length: size }, (_, i) => i + 1));

  const solution: number[] = [];
  for (const r of rows) for (const c of cols) solution.push(nums[pattern(r, c)]);

  const total = size * size;
  const clueCount = size === 9 ? (difficulty === 'easy' ? 40 : 32) : (difficulty === 'easy' ? 18 : 14);
  const keepIdx = new Set(shuffle(Array.from({ length: total }, (_, i) => i)).slice(0, clueCount));
  const clues = solution.map((val, idx) => (keepIdx.has(idx) ? val : 0));
  return { size, boxR, boxC, solution, clues };
}
