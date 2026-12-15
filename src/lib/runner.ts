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
  jumpsUsed: number;     // supports double-jump in 2D/3D runner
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
  eventSeq?: number;
  lastEvent?: { text: string; color: string; sfx: 'orb' | 'shield' | 'dodge' | 'break' | 'crash' };
}

export function newRunner(): RunnerState {
  return {
    lane: 1,
    laneX: 1,
    jumpT: 0,
    jumpsUsed: 0,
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
  if (s.over || s.jumpsUsed >= 2) return s;
  return { ...s, jumpT: s.jumpsUsed === 0 ? 0.56 : 0.48, jumpsUsed: s.jumpsUsed + 1, slideT: 0 };
}

export function runnerSlide(s: RunnerState): RunnerState {
  if (s.over) return s;
  // Triggering slide mid-air performs a snappy fast-drop into a slide.
  return { ...s, slideT: 0.56, jumpT: 0, jumpsUsed: 0 };
}

export function stepRunner(prev: RunnerState, dt: number, pace = 1, singleLane2d = false): RunnerState {
  if (prev.over) return prev;
  const s: RunnerState = { ...prev, obstacles: prev.obstacles.map(o => ({ ...o })) };
  s.speed = Math.min(1.65, 0.58 + s.dist * 0.014) * pace;
  const deltaDist = s.speed * dt;
  const prevDistTicks = Math.floor(prev.dist * 14);
  s.dist += deltaDist;
  const nextDistTicks = Math.floor(s.dist * 14);
  s.score += Math.max(0, nextDistTicks - prevDistTicks) * s.combo;
  s.laneX += (s.lane - s.laneX) * Math.min(1, dt * 13);
  if (s.jumpT > 0) {
    s.jumpT = Math.max(0, s.jumpT - dt);
    if (s.jumpT === 0) s.jumpsUsed = 0;
  }
  if (s.slideT > 0) s.slideT = Math.max(0, s.slideT - dt);
  if (s.invulnT > 0) s.invulnT = Math.max(0, s.invulnT - dt);

  s.spawnIn -= dt;
  if (s.spawnIn <= 0) {
    const lane = singleLane2d ? 1 : Math.floor(Math.random() * 3);
    const roll = Math.random();
    const kind: ObstacleKind = roll < 0.22 ? 'coin' : roll < 0.27 && !s.shield ? 'shield' : roll < 0.50 ? 'bar' : roll < 0.72 ? 'overhead' : 'block';
    if (kind === 'coin' && Math.random() < 0.55) {
      // Trail of 3 glowing orbs along a safe lane
      s.obstacles.push({ lane, z: 1.06, kind: 'coin' });
      s.obstacles.push({ lane, z: 1.18, kind: 'coin' });
      s.obstacles.push({ lane, z: 1.30, kind: 'coin' });
    } else {
      s.obstacles.push({ lane, z: 1.08, kind });
      if (!singleLane2d) {
        // Add a coin or secondary hazard in another lane without creating a solid 3-lane wall
        const other = (lane + 1 + Math.floor(Math.random() * 2)) % 3;
        const nearbyCount = s.obstacles.filter(o => o.z > 0.72 && o.kind !== 'coin' && o.kind !== 'shield').length;
        if (kind !== 'coin' && kind !== 'shield') {
          if (Math.random() < 0.50) {
            s.obstacles.push({ lane: other, z: 1.08, kind: 'coin' });
          } else if (nearbyCount < 2 && s.speed > 0.78 && Math.random() < 0.36) {
            s.obstacles.push({ lane: other, z: 1.08, kind: Math.random() < 0.5 ? 'bar' : 'overhead' });
          }
        }
      }
    }
    s.spawnIn = Math.max(0.45, 1.24 - s.speed * 0.48) + Math.random() * 0.34;
  }

  for (const o of s.obstacles) {
    const prevZ = o.z;
    o.z -= s.speed * dt;
    // Continuous Z sweep check prevents tunneling through thin obstacles/orbs at fast speed
    if (!o.passed && prevZ >= -0.05 && o.z <= 0.068) {
      o.passed = true;
      const inLane = singleLane2d || Math.abs(s.laneX - o.lane) < 0.39;
      const jumping = s.jumpT > 0.06;
      const highJump = s.jumpT > 0.14;
      const sliding = s.slideT > 0.06;
      if (inLane) {
        if (o.kind === 'coin') {
          s.coins += 1;
          s.combo = Math.min(5, Math.floor(s.coins / 4) + 1);
          const bonus = 25 * s.combo;
          s.score += bonus;
          s.eventSeq = (s.eventSeq ?? 0) + 1;
          s.lastEvent = { text: `+${bonus}${s.combo > 1 ? ` ×${s.combo}` : ''}`, color: '#22d3ee', sfx: 'orb' };
        } else if (o.kind === 'shield') {
          s.shield = true;
          s.score += 20;
          s.eventSeq = (s.eventSeq ?? 0) + 1;
          s.lastEvent = { text: 'SHIELD ON!', color: '#34d399', sfx: 'shield' };
        } else {
          const hit = (o.kind === 'block' && (!singleLane2d || !highJump)) || (o.kind === 'bar' && !jumping) || (o.kind === 'overhead' && !sliding);
          if (hit) {
            if (s.invulnT > 0) {
              // Brief shield recovery grace
            } else if (s.shield) {
              s.shield = false;
              s.invulnT = 0.55;
              s.combo = 1;
              s.eventSeq = (s.eventSeq ?? 0) + 1;
              s.lastEvent = { text: 'SHIELD SAVED!', color: '#fbbf24', sfx: 'break' };
            } else {
              s.over = true;
              s.eventSeq = (s.eventSeq ?? 0) + 1;
              s.lastEvent = { text: 'CRASH!', color: '#f87171', sfx: 'crash' };
            }
          } else {
            s.score += 18;
            s.eventSeq = (s.eventSeq ?? 0) + 1;
            s.lastEvent = { text: 'CLEAN +18', color: '#a855f7', sfx: 'dodge' };
          }
        }
      }
    }
  }
  s.obstacles = s.obstacles.filter(o => o.z > -0.22 && !(o.passed && (o.kind === 'coin' || o.kind === 'shield')));
  return s;
}
