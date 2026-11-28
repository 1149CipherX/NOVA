// Complete Offline Ludo Engine — Classic, Quick Blitz, Master Capture & 2v2 Team Up.
// Includes safe start arrows + star squares, jodi pair blocks, 3-sixes rule, smart AI, and bot reactions.

export type LudoMode = 'classic' | 'quick' | 'master' | 'team';
export type LudoBotLevel = 'easy' | 'normal' | 'pro';
export type LudoEventType = 'none' | 'six' | 'triple-six' | 'capture' | 'home' | 'unlock' | 'no-move' | 'win';

export interface LudoPlayer {
  color: number;       // 0=Red (TL), 1=Green (TR), 2=Yellow (BR), 3=Blue (BL)
  isBot: boolean;
  name: string;
  avatar: string;
  team: 0 | 1;         // Used in 'team' mode: (Red+Yellow=0) vs (Green+Blue=1)
  tokens: number[];    // -1 base, 0–50 track, 51–55 home col, 56 finished
  captures: number;
  sixes: number;
  capturedAny: boolean;
}

export interface LudoState {
  mode: LudoMode;
  players: LudoPlayer[];
  turn: number;
  dice: number | null;
  sixChain: number;
  phase: 'roll' | 'move' | 'over';
  winner: number | null;
  winningTeam: number | null;
  message: string;
  lastMoved: { p: number; t: number } | null;
  lastEvent: LudoEventType;
  eventActor: number;
  rerollsUsed: number[];
  turnCount: number;
}

export const LUDO_COLORS = [
  { name: 'Red', hex: '#ef4444', rich: '#dc2626', light: '#fca5a5', base: '#7f1d1d' },
  { name: 'Green', hex: '#22c55e', rich: '#16a34a', light: '#86efac', base: '#14532d' },
  { name: 'Yellow', hex: '#eab308', rich: '#ca8a04', light: '#fde047', base: '#713f12' },
  { name: 'Blue', hex: '#3b82f6', rich: '#2563eb', light: '#93c5fd', base: '#1e3a8a' },
];

export const START_OFFSET = [0, 13, 26, 39];
// Colored start arrows (0, 13, 26, 39) + star squares (8, 21, 34, 47) are all safe!
export const SAFE_CELLS = new Set([0, 8, 13, 21, 26, 34, 39, 47]);
export const STAR_CELLS = new Set([8, 21, 34, 47]);
export const ARROW_START_CELLS = new Map<number, number>([
  [0, 0],
  [13, 1],
  [26, 2],
  [39, 3],
]);

// 52-cell loop on a 15×15 grid, [row, col]
export const LOOP: [number, number][] = [
  [6,1],[6,2],[6,3],[6,4],[6,5],[5,6],[4,6],[3,6],[2,6],[1,6],[0,6],[0,7],[0,8],
  [1,8],[2,8],[3,8],[4,8],[5,8],[6,9],[6,10],[6,11],[6,12],[6,13],[6,14],[7,14],[8,14],
  [8,13],[8,12],[8,11],[8,10],[8,9],[9,8],[10,8],[11,8],[12,8],[13,8],[14,8],[14,7],[14,6],
  [13,6],[12,6],[11,6],[10,6],[9,6],[8,5],[8,4],[8,3],[8,2],[8,1],[8,0],[7,0],[6,0],
];

export const HOME_COL: [number, number][][] = [
  [[7,1],[7,2],[7,3],[7,4],[7,5]],
  [[1,7],[2,7],[3,7],[4,7],[5,7]],
  [[7,13],[7,12],[7,11],[7,10],[7,9]],
  [[13,7],[12,7],[11,7],[10,7],[9,7]],
];

export const BASE_SLOTS: [number, number][][] = [
  [[1.85,1.85],[1.85,3.15],[3.15,1.85],[3.15,3.15]],
  [[1.85,10.85],[1.85,12.15],[3.15,10.85],[3.15,12.15]],
  [[10.85,10.85],[10.85,12.15],[12.15,10.85],[12.15,12.15]],
  [[10.85,1.85],[10.85,3.15],[12.15,1.85],[12.15,3.15]],
];

export const CENTER: [number, number] = [7, 7];

const BOT_NAMES = ['Zawar', 'Syed Shah', 'Areesha', 'Hamza', 'Zainab', 'Rayyan'];
const BOT_AVATARS = ['🦁', '👑', '⚡', '🦊', '🐯', '🎯'];

export interface NewLudoOptions {
  mode?: LudoMode;
  myColor?: number;       // 0..3; default 3 (Blue bottom-left)
  playerName?: string;
  playerAvatar?: string;
}

export function newLudo(humans: number, bots: number, opts: NewLudoOptions = {}): LudoState {
  const mode: LudoMode = opts.mode ?? 'classic';
  const total = mode === 'team' ? 4 : Math.min(4, Math.max(2, humans + bots));
  const cleanHumans = Math.min(total, Math.max(1, humans));
  const myColor = ((opts.myColor ?? 3) % 4 + 4) % 4;

  // Seat geometry:
  // 2P sits diagonally opposite (e.g. Blue BL vs Green TR) matching classic Ludo Star!
  // 3P / 4P seats clockwise starting from myColor.
  const seatColors = total === 2
    ? [myColor, (myColor + 2) % 4]
    : [...Array(total)].map((_, i) => (myColor + i) % 4);

  const initialTokens = (): number[] => (mode === 'quick' ? [0, 0, -1, -1] : [-1, -1, -1, -1]);

  let botCursor = 0;
  const players: LudoPlayer[] = seatColors.map((color, idx) => {
    const isBot = idx >= cleanHumans;
    const label = idx === 0
      ? (opts.playerName?.trim() || 'You')
      : isBot
        ? BOT_NAMES[(color + botCursor++) % BOT_NAMES.length]
        : `Player ${idx + 1}`;
    const avatar = idx === 0
      ? (opts.playerAvatar || '😎')
      : isBot
        ? BOT_AVATARS[color % BOT_AVATARS.length]
        : ['🌟', '🔥', '💎', '🎮'][color % 4];
    return {
      color,
      isBot,
      name: label,
      avatar,
      team: (color % 2) as 0 | 1, // Red(0)+Yellow(2) = Team 0; Green(1)+Blue(3) = Team 1
      tokens: initialTokens(),
      captures: 0,
      sixes: 0,
      capturedAny: false,
    };
  });

  return {
    mode,
    players,
    turn: 0,
    dice: null,
    sixChain: 0,
    phase: 'roll',
    winner: null,
    winningTeam: null,
    message: `${players[0].name} to roll`,
    lastMoved: null,
    lastEvent: 'none',
    eventActor: 0,
    rerollsUsed: players.map(() => 0),
    turnCount: 0,
  };
}

export const absCell = (color: number, progress: number): number => (progress + START_OFFSET[color]) % 52;

export function tokenCoord(p: LudoPlayer, t: number): [number, number] {
  const v = p.tokens[t];
  if (v === -1) return BASE_SLOTS[p.color][t];
  if (v === 56) {
    // Cluster neatly inside the player's own triangle quadrant of the center 3x3!
    const anchors: [number, number][] = [
      [7, 6.18],   // Red Left triangle
      [6.18, 7],   // Green Top triangle
      [7, 7.82],   // Yellow Right triangle
      [7.82, 7],   // Blue Bottom triangle
    ];
    const [r, c] = anchors[p.color] ?? CENTER;
    const dx = (t % 2 === 0 ? -0.17 : 0.17);
    const dy = (t < 2 ? -0.17 : 0.17);
    return [r + dy, c + dx];
  }
  if (v >= 51) return HOME_COL[p.color][v - 51];
  return LOOP[absCell(p.color, v)];
}

/** Resolves which player index owns the tokens movable during the active turn (supports Team Up helping!). */
export function activeMoverIndex(s: LudoState): number {
  const cur = s.players[s.turn];
  if (s.mode === 'team' && cur.tokens.every(v => v === 56)) {
    const partnerIdx = s.players.findIndex((pl, idx) => idx !== s.turn && pl.team === cur.team && pl.tokens.some(v => v < 56));
    if (partnerIdx >= 0) return partnerIdx;
  }
  return s.turn;
}

export function goalTargetForMode(mode: LudoMode): number {
  return mode === 'quick' ? 2 : 4;
}

export function playerFinishedCount(p: LudoPlayer): number {
  return p.tokens.filter(v => v === 56).length;
}

export function legalTokenMoves(s: LudoState): number[] {
  if (s.phase !== 'move' || s.dice == null) return [];
  const moverIdx = activeMoverIndex(s);
  const p = s.players[moverIdx];
  const maxTrack = s.mode === 'master' && !p.capturedAny ? 50 : 56;
  const out: number[] = [];
  p.tokens.forEach((v, t) => {
    if (v === 56) return;
    if (v === -1) {
      if (s.dice === 6) out.push(t);
      return;
    }
    if (v + s.dice! <= maxTrack) out.push(t);
  });
  return out;
}

function isPlayerDone(s: LudoState, p: LudoPlayer): boolean {
  return playerFinishedCount(p) >= goalTargetForMode(s.mode);
}

function advanceTurnIndex(s: LudoState): number {
  const n = s.players.length;
  for (let step = 1; step <= n; step++) {
    const idx = (s.turn + step) % n;
    const candidate = s.players[idx];
    if (!isPlayerDone(s, candidate)) return idx;
    if (s.mode === 'team') {
      const partnerOpen = s.players.some((pl, pi) => pi !== idx && pl.team === candidate.team && !isPlayerDone(s, pl));
      if (partnerOpen) return idx;
    }
  }
  return (s.turn + 1) % n;
}

function nextTurn(s: LudoState, extra: boolean, lastEvent: LudoEventType = s.lastEvent, eventActor = s.turn): LudoState {
  const turn = extra ? s.turn : advanceTurnIndex(s);
  const p = s.players[turn];
  return {
    ...s,
    turn,
    dice: null,
    phase: 'roll',
    sixChain: extra ? s.sixChain : 0,
    lastEvent,
    eventActor,
    turnCount: s.turnCount + (extra ? 0 : 1),
    message: `${p.name}${p.isBot ? ' (bot)' : ''} to roll`,
  };
}

export function rollDice(s: LudoState, value?: number): LudoState {
  if (s.phase !== 'roll') return s;
  const dice = value ?? 1 + Math.floor(Math.random() * 6);
  const players = s.players.map((pl, idx) =>
    idx === s.turn && dice === 6 ? { ...pl, sixes: pl.sixes + 1 } : pl,
  );
  const p = players[s.turn];
  const chain = dice === 6 ? s.sixChain + 1 : 0;
  if (chain === 3) {
    return {
      ...nextTurn({ ...s, players, sixChain: 0 }, false, 'triple-six', s.turn),
      message: `${p.name} rolled three 6s — turn forfeited!`,
    };
  }
  const moved: LudoState = {
    ...s,
    players,
    dice,
    sixChain: chain,
    phase: 'move',
    lastEvent: dice === 6 ? 'six' : 'none',
    eventActor: s.turn,
    message: `${p.name} rolled ${dice}`,
  };
  if (legalTokenMoves(moved).length === 0) {
    return {
      ...nextTurn(moved, false, 'no-move', s.turn),
      message: `${p.name} rolled ${dice} — no legal move`,
    };
  }
  return moved;
}

/** Allows re-rolling once per turn in exchange for 1 boost charge (used before moving a token). */
export function triggerReroll(s: LudoState, value?: number): LudoState {
  if (s.phase !== 'move') return s;
  const rerollsUsed = [...s.rerollsUsed];
  rerollsUsed[s.turn] = (rerollsUsed[s.turn] ?? 0) + 1;
  const resetToRoll: LudoState = { ...s, dice: null, phase: 'roll', rerollsUsed, lastEvent: 'none' };
  return rollDice(resetToRoll, value);
}

export function applyTokenMove(s: LudoState, t: number): LudoState {
  if (!legalTokenMoves(s).includes(t) || s.dice == null) return s;
  const moverIdx = activeMoverIndex(s);
  const players = s.players.map(p => ({ ...p, tokens: [...p.tokens] }));
  const p = players[moverIdx];
  const roller = players[s.turn];
  const dice = s.dice;
  let captured = false;
  const wasUnlocked = p.capturedAny;

  if (p.tokens[t] === -1) {
    p.tokens[t] = 0; // Start square is ALWAYS safe in SAFE_CELLS
  } else {
    p.tokens[t] += dice;
    if (p.tokens[t] <= 50) {
      const cell = absCell(p.color, p.tokens[t]);
      if (!SAFE_CELLS.has(cell)) {
        captured = captureAt(players, moverIdx, cell, s.mode === 'team');
      }
    }
  }

  if (captured) {
    roller.captures += 1;
    p.capturedAny = true;
    roller.capturedAny = true;
  }

  const finished = p.tokens[t] === 56;
  const justUnlocked = s.mode === 'master' && !wasUnlocked && p.capturedAny;
  const ev: LudoEventType = captured ? 'capture' : justUnlocked ? 'unlock' : finished ? 'home' : 'none';

  // Check victory condition
  if (s.mode === 'team') {
    const teamMembers = players.filter(pl => pl.team === roller.team);
    if (teamMembers.every(pl => playerFinishedCount(pl) >= 4)) {
      return {
        ...s,
        players,
        lastMoved: { p: moverIdx, t },
        phase: 'over',
        winner: s.turn,
        winningTeam: roller.team,
        dice: null,
        lastEvent: 'win',
        eventActor: s.turn,
        message: `Team ${roller.team === 0 ? 'Red & Yellow' : 'Green & Blue'} wins!`,
      };
    }
  } else if (isPlayerDone(s, p)) {
    return {
      ...s,
      players,
      lastMoved: { p: moverIdx, t },
      phase: 'over',
      winner: moverIdx,
      winningTeam: null,
      dice: null,
      lastEvent: 'win',
      eventActor: moverIdx,
      message: `${p.name} wins the match!`,
    };
  }

  let next: LudoState = {
    ...s,
    players,
    lastMoved: { p: moverIdx, t },
    lastEvent: ev,
    eventActor: s.turn,
    message: `${roller.name} moved${captured ? ' — CAPTURE!' : ''}${finished ? ' — HOME!' : ''}`,
  };
  const extra = dice === 6 || captured || finished;
  next = nextTurn(next, extra, ev, s.turn);
  if (extra) {
    next.message = `${roller.name} goes again${captured ? ' (capture!)' : finished ? ' (token home!)' : ' (rolled 6)'}`;
  }
  return next;
}

function captureAt(players: LudoPlayer[], mover: number, cell: number, teamMode: boolean): boolean {
  let captured = false;
  const moverTeam = players[mover].team;
  for (let i = 0; i < players.length; i++) {
    if (i === mover) continue;
    const q = players[i];
    if (teamMode && q.team === moverTeam) continue;
    const onCell = q.tokens.map((v, t) => ({ v, t })).filter(x => x.v >= 0 && x.v <= 50 && absCell(q.color, x.v) === cell);
    if (onCell.length === 1) {
      q.tokens[onCell[0].t] = -1;
      captured = true;
    } // 2+ tokens on same cell form an unbreakable jodi block!
  }
  return captured;
}

export function pickBotMove(s: LudoState, level: LudoBotLevel = 'normal'): number {
  const options = legalTokenMoves(s);
  if (!options.length) return -1;
  if (level === 'easy') return options[Math.floor(Math.random() * options.length)];
  const moverIdx = activeMoverIndex(s);
  const p = s.players[moverIdx];

  const scored = options.map(t => {
    const v = p.tokens[t];
    let score = 0;
    if (v === -1) {
      score = 62;
    } else {
      const nv = v + s.dice!;
      if (nv === 56) score = 125;
      else if (nv > 50) score = 78 + nv;
      else {
        const cell = absCell(p.color, nv);
        const alliesAlready = p.tokens.filter((tv, ti) => ti !== t && tv >= 0 && tv <= 50 && absCell(p.color, tv) === cell).length;
        if (!SAFE_CELLS.has(cell)) {
          for (let i = 0; i < s.players.length; i++) {
            if (i === moverIdx) continue;
            const q = s.players[i];
            if (s.mode === 'team' && q.team === p.team) continue;
            const enemies = q.tokens.filter(x => x >= 0 && x <= 50 && absCell(q.color, x) === cell).length;
            if (enemies === 1) score += level === 'pro' ? 110 : 92;
          }
        } else {
          score += 32;
        }
        // Forming a jodi double-stack safety block
        if (alliesAlready >= 1) score += level === 'pro' ? 38 : 20;
        // Breaking up our own safe stack when leaving an unsafe square
        if (v >= 0 && v <= 50 && !SAFE_CELLS.has(absCell(p.color, v))) {
          const stackNow = p.tokens.filter(tv => tv >= 0 && tv <= 50 && absCell(p.color, tv) === absCell(p.color, v)).length;
          if (stackNow === 2) score -= 18;
          else score += 14; // fleeing exposed single token
        }
        // Pro AI prefers positions 1..6 ahead of enemies only cautiously
        if (level === 'pro' && !SAFE_CELLS.has(cell)) {
          for (let i = 0; i < s.players.length; i++) {
            if (i === moverIdx) continue;
            const q = s.players[i];
            if (s.mode === 'team' && q.team === p.team) continue;
            const threat = q.tokens.some(et => {
              if (et < 0 || et > 50) return false;
              const ec = absCell(q.color, et);
              const dist = (cell - ec + 52) % 52;
              return dist >= 1 && dist <= 6;
            });
            if (threat && alliesAlready === 0) score -= 24;
          }
        }
        score += nv * 0.45;
      }
    }
    return { t, score: score + Math.random() * (level === 'pro' ? 2 : 5) };
  });
  scored.sort((a, b) => b.score - a.score);
  return scored[0].t;
}
