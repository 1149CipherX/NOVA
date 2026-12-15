// Pure offline engine for Arcade -> Block Smash (8x8 polyomino line-smash puzzle).
export const BS_SIZE = 8;

export interface BlockShape {
  id: string;
  cells: [number, number][]; // relative [row, col]
  color: string;
  label: string;
}

export const BLOCK_SHAPES: BlockShape[] = [
  { id: 'dot', cells: [[0, 0]], color: '#38bdf8', label: '1×1' },
  { id: 'h2', cells: [[0, 0], [0, 1]], color: '#22d3ee', label: '1×2' },
  { id: 'v2', cells: [[0, 0], [1, 0]], color: '#22d3ee', label: '2×1' },
  { id: 'h3', cells: [[0, 0], [0, 1], [0, 2]], color: '#8b5cf6', label: '1×3' },
  { id: 'v3', cells: [[0, 0], [1, 0], [2, 0]], color: '#8b5cf6', label: '3×1' },
  { id: 'h4', cells: [[0, 0], [0, 1], [0, 2], [0, 3]], color: '#ec4899', label: '1×4' },
  { id: 'v4', cells: [[0, 0], [1, 0], [2, 0], [3, 0]], color: '#ec4899', label: '4×1' },
  { id: 'sq2', cells: [[0, 0], [0, 1], [1, 0], [1, 1]], color: '#f59e0b', label: '2×2' },
  { id: 'sq3', cells: [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2]], color: '#ef4444', label: '3×3' },
  { id: 'l3a', cells: [[0, 0], [1, 0], [1, 1]], color: '#34d399', label: 'L-3' },
  { id: 'l3b', cells: [[0, 0], [0, 1], [1, 0]], color: '#34d399', label: 'L-3' },
  { id: 'l4a', cells: [[0, 0], [1, 0], [2, 0], [2, 1]], color: '#a855f7', label: 'L-4' },
  { id: 'l4b', cells: [[0, 1], [1, 1], [2, 1], [2, 0]], color: '#a855f7', label: 'J-4' },
  { id: 't4', cells: [[0, 0], [0, 1], [0, 2], [1, 1]], color: '#fb7185', label: 'T-4' },
  { id: 'r23', cells: [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2]], color: '#14b8a6', label: '2×3' },
];

export type BlockGrid = (string | null)[][];

export function emptyBlockGrid(): BlockGrid {
  return Array.from({ length: BS_SIZE }, () => Array<string | null>(BS_SIZE).fill(null));
}

/** Rotates a polyomino 90 degrees clockwise and normalizes coordinates to (0, 0). */
export function rotateBlockShape(shape: BlockShape): BlockShape {
  const maxR = Math.max(...shape.cells.map(c => c[0]));
  const rotated = shape.cells.map(([r, c]): [number, number] => [c, maxR - r]);
  const minR = Math.min(...rotated.map(c => c[0]));
  const minC = Math.min(...rotated.map(c => c[1]));
  const norm = rotated.map(([r, c]): [number, number] => [r - minR, c - minC]);
  return { ...shape, cells: norm };
}

export function drawBlockTray(): BlockShape[] {
  return Array.from({ length: 3 }, () => BLOCK_SHAPES[Math.floor(Math.random() * BLOCK_SHAPES.length)]);
}

/** Draws a 3-piece tray guaranteeing at least one fitting piece when space exists on the board. */
export function drawSmartTray(grid: BlockGrid): BlockShape[] {
  const picked = drawBlockTray();
  if (anyMoveLeft(grid, picked)) return picked;
  const fitting = BLOCK_SHAPES.filter(shape => {
    for (let r = 0; r < BS_SIZE; r++) {
      for (let c = 0; c < BS_SIZE; c++) {
        if (canPlaceBlock(grid, shape, r, c)) return true;
      }
    }
    return false;
  });
  if (fitting.length > 0) {
    picked[0] = fitting[Math.floor(Math.random() * fitting.length)];
  }
  return picked;
}

export function canPlaceBlock(grid: BlockGrid, shape: BlockShape, row: number, col: number): boolean {
  for (const [dr, dc] of shape.cells) {
    const r = row + dr;
    const c = col + dc;
    if (r < 0 || r >= BS_SIZE || c < 0 || c >= BS_SIZE) return false;
    if (grid[r][c] !== null) return false;
  }
  return true;
}

export function getClearPreview(
  grid: BlockGrid,
  shape: BlockShape,
  row: number,
  col: number,
): { valid: boolean; cells: Set<string>; clearRows: Set<number>; clearCols: Set<number> } {
  const valid = canPlaceBlock(grid, shape, row, col);
  const cells = new Set<string>();
  const clearRows = new Set<number>();
  const clearCols = new Set<number>();
  for (const [dr, dc] of shape.cells) {
    const r = row + dr;
    const c = col + dc;
    if (r >= 0 && r < BS_SIZE && c >= 0 && c < BS_SIZE) cells.add(`${r}:${c}`);
  }
  if (!valid) return { valid, cells, clearRows, clearCols };
  for (let r = 0; r < BS_SIZE; r++) {
    let full = true;
    for (let c = 0; c < BS_SIZE; c++) {
      if (grid[r][c] === null && !cells.has(`${r}:${c}`)) { full = false; break; }
    }
    if (full) clearRows.add(r);
  }
  for (let c = 0; c < BS_SIZE; c++) {
    let full = true;
    for (let r = 0; r < BS_SIZE; r++) {
      if (grid[r][c] === null && !cells.has(`${r}:${c}`)) { full = false; break; }
    }
    if (full) clearCols.add(c);
  }
  return { valid, cells, clearRows, clearCols };
}

export function anyMoveLeft(grid: BlockGrid, tray: (BlockShape | null)[]): boolean {
  for (const shape of tray) {
    if (!shape) continue;
    for (let r = 0; r < BS_SIZE; r++) {
      for (let c = 0; c < BS_SIZE; c++) {
        if (canPlaceBlock(grid, shape, r, c)) return true;
      }
    }
  }
  return false;
}

export function placeBlockOnGrid(
  grid: BlockGrid,
  shape: BlockShape,
  row: number,
  col: number,
  combo: number,
): { nextGrid: BlockGrid; points: number; clearedLines: number; clearedRows: number[]; clearedCols: number[]; nextCombo: number } | null {
  if (!canPlaceBlock(grid, shape, row, col)) return null;
  const nextGrid = grid.map(line => [...line]);
  for (const [dr, dc] of shape.cells) {
    nextGrid[row + dr][col + dc] = shape.color;
  }

  const fullRows: number[] = [];
  const fullCols: number[] = [];
  for (let r = 0; r < BS_SIZE; r++) {
    if (nextGrid[r].every(cell => cell !== null)) fullRows.push(r);
  }
  for (let c = 0; c < BS_SIZE; c++) {
    if (nextGrid.every(line => line[c] !== null)) fullCols.push(c);
  }

  for (const r of fullRows) {
    for (let c = 0; c < BS_SIZE; c++) nextGrid[r][c] = null;
  }
  for (const c of fullCols) {
    for (let r = 0; r < BS_SIZE; r++) nextGrid[r][c] = null;
  }

  const clearedLines = fullRows.length + fullCols.length;
  const nextCombo = clearedLines > 0 ? combo + 1 : 0;
  const lineBonus = clearedLines > 0 ? clearedLines * 20 * nextCombo + (clearedLines > 1 ? 15 * clearedLines : 0) : 0;
  const points = shape.cells.length * 2 + lineBonus;

  return { nextGrid, points, clearedLines, clearedRows: fullRows, clearedCols: fullCols, nextCombo };
}
