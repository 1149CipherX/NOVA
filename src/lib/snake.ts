export type SnakeEdgeMode = 'walls' | 'wrap';
export type SnakeSpeedPreset = 'relaxed' | 'classic' | 'fast';

export interface SnakeState {
  w: number;
  h: number;
  edgeMode: SnakeEdgeMode;
  snake: number[]; // head first, cell = y*w+x
  dir: number;     // 0 up, 1 right, 2 down, 3 left
  pendingDir: number;
  food: number;
  score: number;
  dead: boolean;
}

export function newSnake(w = 18, h = 18, edgeMode: SnakeEdgeMode = 'walls'): SnakeState {
  const mid = Math.floor(h / 2) * w + Math.floor(w / 2);
  const state: SnakeState = { w, h, edgeMode, snake: [mid, mid - 1, mid - 2], dir: 1, pendingDir: 1, food: 0, score: 0, dead: false };
  state.food = spawnFood(state);
  return state;
}

function spawnFood(state: SnakeState): number {
  const free: number[] = [];
  for (let i = 0; i < state.w * state.h; i++) if (!state.snake.includes(i)) free.push(i);
  return free[Math.floor(Math.random() * free.length)] ?? 0;
}

export function setSnakeDir(state: SnakeState, dir: number) {
  if ((dir + 2) % 4 === state.dir) return;
  state.pendingDir = dir;
}

export function stepSnake(previous: SnakeState): SnakeState {
  if (previous.dead) return previous;
  const state = { ...previous, snake: [...previous.snake], dir: previous.pendingDir };
  const head = state.snake[0];
  const x = head % state.w, y = Math.floor(head / state.w);
  let nx = x + (state.dir === 1 ? 1 : state.dir === 3 ? -1 : 0);
  let ny = y + (state.dir === 2 ? 1 : state.dir === 0 ? -1 : 0);
  if (state.edgeMode === 'wrap') {
    nx = (nx + state.w) % state.w;
    ny = (ny + state.h) % state.h;
  } else if (nx < 0 || ny < 0 || nx >= state.w || ny >= state.h) {
    return { ...state, dead: true };
  }
  const next = ny * state.w + nx;
  const eating = next === state.food;
  const body = eating ? state.snake : state.snake.slice(0, -1);
  if (body.includes(next)) return { ...state, dead: true };
  state.snake = [next, ...body];
  if (eating) { state.score += 10; state.food = spawnFood(state); }
  return state;
}

const SPEEDS: Record<SnakeSpeedPreset, { start: number; floor: number; step: number }> = {
  relaxed: { start: 220, floor: 145, step: 8 },
  classic: { start: 160, floor: 80, step: 12 },
  fast: { start: 125, floor: 55, step: 10 },
};

export const snakeSpeed = (score: number, preset: SnakeSpeedPreset = 'classic') => {
  const settings = SPEEDS[preset];
  return Math.max(settings.floor, settings.start - Math.floor(score / 30) * settings.step);
};
