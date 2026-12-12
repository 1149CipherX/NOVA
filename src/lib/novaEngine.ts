// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · ALIVE NOVA ENGINE (`src/lib/novaEngine.ts`)
// Keeps streaks alive with automatic weekly Streak Shields, evaluates daily
// streak-at-risk warnings cleanly, and generates multi-section "Beat Me"
// challenges tuned to real personal records across NOVA modules.
// ═════════════════════════════════════════════════════════════════════════════
import { getSettings, lsGet, lsSet } from './storage';
import { getAdaptiveActiveHours } from './usageTracker';
import { todayXp, type Streak } from './xp';
import { dayKey, yesterdayKey } from './utils';

export interface StreakShieldState {
  freezesUsed: number;
  lastFreezeDay?: string;
  protectedDays: string[];
}

const DEFAULT_SHIELD: StreakShieldState = { freezesUsed: 0, protectedDays: [] };

export function getStreakShieldState(): StreakShieldState {
  const raw = lsGet<Partial<StreakShieldState>>('nova_streak_shield', DEFAULT_SHIELD);
  return {
    freezesUsed: Math.max(0, Number(raw?.freezesUsed) || 0),
    lastFreezeDay: typeof raw?.lastFreezeDay === 'string' ? raw.lastFreezeDay : undefined,
    protectedDays: Array.isArray(raw?.protectedDays) ? raw.protectedDays.filter(x => typeof x === 'string').slice(-12) : [],
  };
}

function dayDiff(fromDay: string, toDay: string): number {
  const a = Date.parse(`${fromDay}T00:00:00Z`);
  const b = Date.parse(`${toDay}T00:00:00Z`);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return 999;
  return Math.round((b - a) / 86400000);
}

export interface StreakGuardianReport {
  streak: number;
  status: 'safe' | 'protect-today' | 'shielded' | 'broken' | 'fresh';
  shieldReady: boolean;
  shieldJustActivated: boolean;
  message: string;
  ctaModule: string;
  ctaLabel: string;
}

/**
 * Inspects daily streak state and applies up to 1 automatic Streak Shield freeze
 * every 7 days when a streak >= 2 missed exactly one day cleanly.
 */
export function runStreakGuardianCheck(applyFreeze = true): StreakGuardianReport {
  const today = dayKey();
  const yest = yesterdayKey();
  const shield = getStreakShieldState();
  const rawStreak = lsGet<Streak>('nova_daily_streak', { count: 0, last: '' });
  const count = Number.isInteger(rawStreak.count) && rawStreak.count >= 0 && rawStreak.count <= 2000 ? rawStreak.count : 0;
  const last = typeof rawStreak.last === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(rawStreak.last) && rawStreak.last <= today ? rawStreak.last : '';
  const shieldEnabled = getSettings().experimental?.streakShield !== false;
  const daysSinceFreeze = shield.lastFreezeDay ? dayDiff(shield.lastFreezeDay, today) : 99;
  const shieldReady = shieldEnabled && daysSinceFreeze >= 7;

  if (!last || count === 0) {
    return {
      streak: 0,
      status: 'fresh',
      shieldReady,
      shieldJustActivated: false,
      message: 'Start Day 1 today with 1 quick flashcard round or quiz.',
      ctaModule: 'dailyquest',
      ctaLabel: 'Start Day 1',
    };
  }

  const gap = dayDiff(last, today);
  if (gap === 0 && todayXp() > 0) {
    return {
      streak: count,
      status: 'safe',
      shieldReady,
      shieldJustActivated: false,
      message: `${count}-day streak locked in today.${shieldReady ? ' Weekly Streak Shield armed.' : ''}`,
      ctaModule: 'review',
      ctaLabel: 'Keep momentum',
    };
  }

  if (gap === 1 || (gap === 0 && todayXp() === 0)) {
    return {
      streak: count,
      status: 'protect-today',
      shieldReady,
      shieldJustActivated: false,
      message: `Your ${count}-day streak needs 1 short session today — protect it now.`,
      ctaModule: 'quickquiz',
      ctaLabel: 'Protect Streak',
    };
  }

  if (gap === 2 && count >= 2 && shieldReady) {
    if (applyFreeze) {
      lsSet('nova_daily_streak', { count, last: yest });
      const nextShield: StreakShieldState = {
        freezesUsed: shield.freezesUsed + 1,
        lastFreezeDay: today,
        protectedDays: [...shield.protectedDays, yest].slice(-12),
      };
      lsSet('nova_streak_shield', nextShield);
      window.dispatchEvent(new CustomEvent('nova:toast', {
        detail: {
          title: `Streak Shield activated · ${count}-day streak saved`,
          body: 'We protected yesterday cleanly. Earn XP in any drill today to continue!',
          moduleId: 'quickquiz',
          urgency: 'hard',
        },
      }));
    }
    return {
      streak: count,
      status: 'shielded',
      shieldReady: false,
      shieldJustActivated: applyFreeze,
      message: `Streak Shield saved your ${count}-day streak! Do 1 quick round today to extend to ${count + 1}.`,
      ctaModule: 'quickquiz',
      ctaLabel: 'Extend Streak',
    };
  }

  return {
    streak: 0,
    status: 'broken',
    shieldReady,
    shieldJustActivated: false,
    message: `Previous ${count}-day run ended — start a fresh streak today!`,
    ctaModule: 'dailyquest',
    ctaLabel: 'Rebuild Streak',
  };
}

export interface NovaChallenge {
  id: string;
  moduleId: string;
  target?: string;
  sectionLabel: string;
  title: string;
  prompt: string;
  goalText: string;
  accent: string;
  xpBonus: number;
}

/** Builds real personal-record "Beat Me" challenges across NOVA sections. */
export function getNovaChallenges(): NovaChallenge[] {
  const typing = lsGet<{ bestWpm?: number }>('nova_typing_stats', {});
  const typingGoal = Math.max(32, (Number(typing?.bestWpm) || 26) + 4);

  const speedRaw = lsGet<Record<string, { best?: number }>>('nova_speed_mastery', {});
  const speedBest = Object.values(speedRaw && typeof speedRaw === 'object' ? speedRaw : {}).reduce((mx, row) => Math.max(mx, Number(row?.best) || 0), 0);
  const speedGoal = Math.min(10, Math.max(6, (speedBest || 6) + 1));

  const puzzlesDone = lsGet<number[]>('nova_puzzles_done', []);
  const nextPuzzle = (Array.isArray(puzzlesDone) ? puzzlesDone.length % 60 : 0) + 1;

  const cyber = lsGet<{ count?: number; best?: number }>('nova_cyber_streak', {});
  const cyberGoal = Math.max(3, (Number(cyber?.best ?? cyber?.count) || 1) + 2);

  const pyDone = lsGet<string[]>('nova_python_done', []);
  const nextPy = (Array.isArray(pyDone) ? pyDone.length % 30 : 0) + 1;

  const arcade = lsGet<{ blockSmash?: number; snake?: number }>('nova_arcade_best', {});
  const blockGoal = Math.max(250, (Number(arcade?.blockSmash) || 120) + 100);

  return [
    {
      id: 'beat-speedmath',
      moduleId: 'speedcalc',
      sectionLabel: 'Speed Math',
      title: `Hit ${speedGoal}/10 on Speed Math`,
      prompt: `NOVA Engine pace set at ${speedGoal} sharp answers in Speed Math — step in and beat your record.`,
      goalText: `Target: ${speedGoal}/10`,
      accent: '#38bdf8',
      xpBonus: 15,
    },
    {
      id: 'beat-typing',
      moduleId: 'typing',
      sectionLabel: 'Typing Tutor',
      title: `Beat ${typingGoal} WPM clean pace`,
      prompt: `NOVA Engine Typing Challenge: surpass ${typingGoal} WPM with ≥ 94% accuracy.`,
      goalText: `Target: ${typingGoal} WPM`,
      accent: '#22d3ee',
      xpBonus: 15,
    },
    {
      id: 'beat-quickquiz',
      moduleId: 'quickquiz',
      sectionLabel: 'Quick Quiz',
      title: 'Score 5/5 under exam speed',
      prompt: 'Mixed HSSC-II & GK lightning round — can you sweep 5 out of 5 cleanly?',
      goalText: 'Target: 5/5 perfect',
      accent: '#8b5cf6',
      xpBonus: 15,
    },
    {
      id: 'beat-chess',
      moduleId: 'chess',
      target: 'puzzles',
      sectionLabel: 'Chess Puzzles',
      title: `Crack Mate-in-2 #${nextPuzzle}`,
      prompt: 'Find the forcing tactical sequence faster than NOVA’s 45-second par.',
      goalText: `Puzzle #${nextPuzzle}`,
      accent: '#f59e0b',
      xpBonus: 12,
    },
    {
      id: 'beat-python',
      moduleId: 'pythonlab',
      sectionLabel: 'Python Lab',
      title: `Solve Python Challenge #${nextPy}`,
      prompt: 'Trace edge cases mentally first and pass every assertion on run #1.',
      goalText: `Exercise #${nextPy}`,
      accent: '#a855f7',
      xpBonus: 15,
    },
    {
      id: 'beat-cyber',
      moduleId: 'cyber',
      sectionLabel: 'Cyber Hub',
      title: `Push Cyber streak past ${cyberGoal}`,
      prompt: 'Spot phishing, SQL injection & privilege pitfalls faster than your previous run.',
      goalText: `Streak ${cyberGoal}+`,
      accent: '#10b981',
      xpBonus: 12,
    },
    {
      id: 'beat-blocksmash',
      moduleId: 'arcade',
      target: 'blocksmash',
      sectionLabel: 'Block Smash',
      title: `Break ${blockGoal} pts in Block Smash`,
      prompt: 'Clear multi-line combos cleanly and claim a fresh high-score crown.',
      goalText: `Target: ${blockGoal} pts`,
      accent: '#fb7185',
      xpBonus: 10,
    },
    {
      id: 'beat-slo-concept',
      moduleId: 'quickquiz',
      target: 'slo',
      sectionLabel: 'FBISE SLO Concepts',
      title: 'Beat 5/5 Concept Traps (No Rote!)',
      prompt: 'Test core conceptual laws & reasoning twists required by FBISE 2026–27 SLOs.',
      goalText: 'Target: 5/5 conceptual',
      accent: '#22d3ee',
      xpBonus: 20,
    },
    {
      id: 'beat-dailyquest',
      moduleId: 'dailyquest',
      sectionLabel: 'Daily Quest',
      title: 'Sweep today’s 5-question Quest',
      prompt: 'Keep your streak alive by clearing today’s mixed HSSC-II SLO round.',
      goalText: '5/5 daily streak',
      accent: '#f59e0b',
      xpBonus: 15,
    },
    {
      id: 'beat-graph',
      moduleId: 'graphexplainer',
      sectionLabel: 'Concept Graphs',
      title: 'Probe 3 Chapter Curves visually',
      prompt: 'Adjust live Physics, Math or CS graph sliders and predict slope shifts first.',
      goalText: '3 curves probed',
      accent: '#34d399',
      xpBonus: 12,
    },
    {
      id: 'beat-skills',
      moduleId: 'skills',
      sectionLabel: 'Skills Studio',
      title: 'Master 1 Practical Scenario Drill',
      prompt: 'Apply Communication, Critical Thinking, or Tech habits in Scenario Arena.',
      goalText: '+1 skill scenario',
      accent: '#a855f7',
      xpBonus: 15,
    },
    {
      id: 'beat-exam',
      moduleId: 'exam',
      sectionLabel: 'Exam Hall',
      title: 'Score 80%+ in a Chapter Paper',
      prompt: 'Pick one focused chapter scope and complete a timed mock cleanly.',
      goalText: 'Target: >= 80%',
      accent: '#ec4899',
      xpBonus: 20,
    },
    {
      id: 'beat-mathlab',
      moduleId: 'mathlab',
      sectionLabel: 'Math Lab',
      title: 'Verify a Linear 2x2 or Calculus Check',
      prompt: 'Predict derivative values or solve Cramer determinants before checking steps.',
      goalText: '3 checks solved',
      accent: '#38bdf8',
      xpBonus: 12,
    },
    {
      id: 'beat-physicslab',
      moduleId: 'physicslab',
      sectionLabel: 'Physics Lab',
      title: 'Pass Ray Matrix & Linearise It',
      prompt: 'Predict real/virtual image size in 6-Pos Ray Matrix & match y = mx slope.',
      goalText: '100% lab match',
      accent: '#fb923c',
      xpBonus: 12,
    },
  ];
}

export function pickNovaChallenge(shift = 0): NovaChallenge {
  const all = getNovaChallenges();
  const daySeed = Math.floor(Date.now() / 86400000);
  const idx = (((daySeed + shift) % all.length) + all.length) % all.length;
  return all[idx];
}

/** Picks user's learned active notification clock time when Adaptive Timing is enabled. */
export function resolveAdaptiveTopicTime(fallbackHHMM: string, defaultHHMM: string, slotIndex = 0): string {
  if (fallbackHHMM !== defaultHHMM) return fallbackHHMM; // respect manual user time selection
  if (getSettings().experimental?.adaptiveTiming === false) return fallbackHHMM;
  const peaks = getAdaptiveActiveHours(3);
  if (!peaks.length) return fallbackHHMM;
  const pick = peaks[slotIndex % peaks.length];
  const minOffset = (slotIndex * 15) % 45;
  const hh = String(pick.hour).padStart(2, '0');
  const mm = String(Math.min(50, 5 + minOffset)).padStart(2, '0');
  return `${hh}:${mm}`;
}
