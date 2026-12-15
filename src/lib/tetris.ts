export const TW = 10, TH = 20;
// 7 tetrominoes × 4 rotations, each = 4 [x,y] cells
const SHAPES: number[][][][] = [
  [[[0,1],[1,1],[2,1],[3,1]],[[2,0],[2,1],[2,2],[2,3]],[[0,2],[1,2],[2,2],[3,2]],[[1,0],[1,1],[1,2],[1,3]]], // I
  [[[1,0],[0,1],[1,1],[2,1]],[[1,0],[1,1],[2,1],[1,2]],[[0,1],[1,1],[2,1],[1,2]],[[1,0],[0,1],[1,1],[1,2]]], // T
  [[[0,0],[0,1],[1,1],[2,1]],[[1,0],[2,0],[1,1],[1,2]],[[0,1],[1,1],[2,1],[2,2]],[[1,0],[1,1],[0,2],[1,2]]], // J
  [[[2,0],[0,1],[1,1],[2,1]],[[1,0],[1,1],[1,2],[2,2]],[[0,1],[1,1],[2,1],[0,2]],[[0,0],[1,0],[1,1],[1,2]]], // L
  [[[1,0],[2,0],[0,1],[1,1]],[[1,0],[1,1],[2,1],[2,2]],[[1,1],[2,1],[0,2],[1,2]],[[0,0],[0,1],[1,1],[1,2]]], // S
  [[[0,0],[1,0],[1,1],[2,1]],[[2,0],[1,1],[2,1],[1,2]],[[0,1],[1,1],[1,2],[2,2]],[[1,0],[0,1],[1,1],[0,2]]], // Z
  [[[1,0],[2,0],[1,1],[2,1]],[[1,0],[2,0],[1,1],[2,1]],[[1,0],[2,0],[1,1],[2,1]],[[1,0],[2,0],[1,1],[2,1]]], // O
];
export const T_COLORS = ['#22d3ee', '#c084fc', '#60a5fa', '#fb923c', '#4ade80', '#f87171', '#facc15'];

export interface TetrisState {
  grid: number[][]; // 0 empty, 1–7 colour
  type: number; rot: number; x: number; y: number;
  bag: number[]; next: number;
  hold: number | null; canHold: boolean;
  score: number; lines: number; level: number;
  over: boolean;
}
function refill(bag: number[]): number[] {
  const b = [...bag];
  while (b.length < 7) {
    const seven = [0,1,2,3,4,5,6];
    for (let i = 6; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [seven[i], seven[j]] = [seven[j], seven[i]]; }
    b.push(...seven);
  }
  return b;
}
export const cellsOf = (type: number, rot: number, x: number, y: number) => SHAPES[type][rot].map(([cx, cy]) => [x + cx, y + cy]);

export function newTetris(): TetrisState {
  let bag = refill([]);
  const type = bag[0]; bag = refill(bag.slice(1));
  return {
    grid: Array.from({ length: TH }, () => Array(TW).fill(0)),
    type, rot: 0, x: 3, y: -1, bag, next: bag[0],
    hold: null, canHold: true,
    score: 0, lines: 0, level: 1, over: false,
  };
}
export function holdTetris(s: TetrisState): TetrisState {
  if (s.over || !s.canHold) return s;
  if (s.hold === null) {
    const bag = refill(s.bag.slice(1));
    const type = s.next;
    const next = bag[0];
    return { ...s, hold: s.type, type, next, bag, rot: 0, x: 3, y: -1, canHold: false };
  }
  return { ...s, hold: s.type, type: s.hold, rot: 0, x: 3, y: -1, canHold: false };
}
export function collides(s: TetrisState, type = s.type, rot = s.rot, x = s.x, y = s.y): boolean {
  return cellsOf(type, rot, x, y).some(([cx, cy]) => cx < 0 || cx >= TW || cy >= TH || (cy >= 0 && s.grid[cy][cx] !== 0));
}
export function moveTetris(s: TetrisState, dx: number): TetrisState {
  if (s.over || collides(s, s.type, s.rot, s.x + dx, s.y)) return s;
  return { ...s, x: s.x + dx };
}
export function rotateTetris(s: TetrisState): TetrisState {
  if (s.over) return s;
  const rot = (s.rot + 1) % 4;
  for (const kick of [0, -1, 1, -2, 2]) {
    if (!collides(s, s.type, rot, s.x + kick, s.y)) return { ...s, rot, x: s.x + kick };
  }
  return s;
}
function lock(s: TetrisState): TetrisState {
  const grid = s.grid.map(r => [...r]);
  let over = false;
  for (const [cx, cy] of cellsOf(s.type, s.rot, s.x, s.y)) {
    if (cy < 0) { over = true; continue; }
    grid[cy][cx] = s.type + 1;
  }
  let cleared = 0;
  for (let y = TH - 1; y >= 0; y--) {
    if (grid[y].every(v => v !== 0)) { grid.splice(y, 1); grid.unshift(Array(TW).fill(0)); cleared++; y++; }
  }
  const lines = s.lines + cleared;
  const level = 1 + Math.floor(lines / 10);
  const score = s.score + [0, 100, 300, 500, 800][cleared] * s.level;
  let bag = refill(s.bag.slice(1));
  const type = s.next;
  const next = bag[0];
  const ns: TetrisState = { ...s, grid, lines, level, score, bag, type, next, rot: 0, x: 3, y: -1, canHold: true, over };
  if (!over && collides(ns)) return { ...ns, over: true };
  return ns;
}
export function dropTetris(s: TetrisState, hard = false): TetrisState {
  if (s.over) return s;
  if (hard) {
    let y = s.y;
    while (!collides(s, s.type, s.rot, s.x, y + 1)) y++;
    return lock({ ...s, y, score: s.score + (y - s.y) * 2 });
  }
  if (!collides(s, s.type, s.rot, s.x, s.y + 1)) return { ...s, y: s.y + 1, score: s.score + 1 };
  return lock(s);
}
export const tetrisInterval = (level: number) => Math.max(90, 650 - (level - 1) * 60);