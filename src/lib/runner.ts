// Enhanced 3-lane pseudo-3D perspective runner simulation.
// Supports jumping low bars, sliding under overhead beams, collecting coins & shields, and speed combos.

export type ObstacleKind = 'block' | 'bar' | 'overhead' | 'coin' | 'shield';

export interface Obstacle {
  lane: number;
  z: number;
  kind: ObstacleKind;
  passed?: boolean;
}

export interface RunnerState {
  lane: number;          // 0, 1, 2 target lane
  laneX: number;         // eased horizontal position
  jumpT: number;         // >0 seconds remaining airborne
  slideT: number;        // >0 seconds remaining sliding/ducking
  shield: boolean;       // absorbs 1 crash
  invulnT: number;       // brief grace window after shield break
  obstacles: Obstacle[];
  speed: number;         // z units per second
  dist: number;
  coins: number;
  combo: number;
  score: number;
  over: boolean;
  spawnIn: number;
}

export function newRunner(): RunnerState {
  return {
    lane: 1,
    laneX: 1,
    jumpT: 0,
    slideT: 0,
    shield: false,
    invulnT: 0,
    obstacles: [],
    speed: 0.58,
    dist: 0,
    coins: 0,
    combo: 1,
    score: 0,
    over: false,
    spawnIn: 0.75,
  };
}

export function runnerLane(s: RunnerState, dir: -1 | 1): RunnerState {
  if (s.over) return s;
  return { ...s, lane: Math.min(2, Math.max(0, s.lane + dir)) };
}

export function runnerJump(s: RunnerState): RunnerState {
  if (s.over || s.jumpT > 0) return s;
  return { ...s, jumpT: 0.56, slideT: 0 };
}

export function runnerSlide(s: RunnerState): RunnerState {
  if (s.over) return s;
  // Triggering slide mid-air performs a snappy fast-drop into a slide.
  return { ...s, slideT: 0.56, jumpT: 0 };
}

export function stepRunner(prev: RunnerState, dt: number, pace = 1): RunnerState {
  if (prev.over) return prev;
  const s: RunnerState = { ...prev, obstacles: prev.obstacles.map(o => ({ ...o })) };
  s.speed = Math.min(1.65, 0.58 + s.dist * 0.014) * pace;
  const deltaDist = s.speed * dt;
  s.dist += deltaDist;
  s.score += Math.floor(deltaDist * 14 * s.combo);
  s.laneX += (s.lane - s.laneX) * Math.min(1, dt * 13);
  if (s.jumpT > 0) s.jumpT = Math.max(0, s.jumpT - dt);
  if (s.slideT > 0) s.slideT = Math.max(0, s.slideT - dt);
  if (s.invulnT > 0) s.invulnT = Math.max(0, s.invulnT - dt);

  s.spawnIn -= dt;
  if (s.spawnIn <= 0) {
    const lane = Math.floor(Math.random() * 3);
    const roll = Math.random();
    const kind: ObstacleKind = roll < 0.22 ? 'coin' : roll < 0.27 && !s.shield ? 'shield' : roll < 0.48 ? 'bar' : roll < 0.68 ? 'overhead' : 'block';
    s.obstacles.push({ lane, z: 1.08, kind });

    // Add a coin or secondary hazard in another lane for dynamic routing.
    const other = (lane + 1 + Math.floor(Math.random() * 2)) % 3;
    if (kind !== 'coin' && kind !== 'shield') {
      if (Math.random() < 0.48) {
        s.obstacles.push({ lane: other, z: 1.08, kind: 'coin' });
      } else if (s.speed > 0.78 && Math.random() < 0.42) {
        s.obstacles.push({ lane: other, z: 1.08, kind: Math.random() < 0.5 ? 'bar' : 'block' });
      }
    }
    s.spawnIn = Math.max(0.42, 1.24 - s.speed * 0.5) + Math.random() * 0.34;
  }

  for (const o of s.obstacles) {
    o.z -= s.speed * dt;
    if (!o.passed && o.z < 0.065) {
      o.passed = true;
      const inLane = Math.abs(s.laneX - o.lane) < 0.52;
      const jumping = s.jumpT > 0.08;
      const sliding = s.slideT > 0.08;
      if (inLane && o.z > -0.065) {
        if (o.kind === 'coin') {
          s.coins += 1;
          s.combo = Math.min(5, Math.floor(s.coins / 4) + 1);
          s.score += 25 * s.combo;
        } else if (o.kind === 'shield') {
          s.shield = true;
          s.score += 20;
        } else {
          const hit = o.kind === 'block' || (o.kind === 'bar' && !jumping) || (o.kind === 'overhead' && !sliding);
          if (hit) {
            if (s.invulnT > 0) {
              // Brief shield recovery grace
            } else if (s.shield) {
              s.shield = false;
              s.invulnT = 0.45;
              s.combo = 1;
            } else {
              s.over = true;
            }
          } else {
            s.score += 18;
          }
        }
      }
    }
  }
  s.obstacles = s.obstacles.filter(o => o.z > -0.22 && !(o.passed && (o.kind === 'coin' || o.kind === 'shield')));
  return s;
}
