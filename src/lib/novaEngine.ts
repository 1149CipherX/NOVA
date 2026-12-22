// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · ALIVE NOVA ENGINE (`src/lib/novaEngine.ts`)
// Keeps streaks alive with automatic weekly Streak Shields, evaluates daily
// streak-at-risk warnings cleanly, and generates multi-section "Beat Me"
// challenges tuned to real personal records across NOVA modules.
// ═════════════════════════════════════════════════════════════════════════════
import { getSettings, lsGet, lsSet } from './storage';
import { brandText } from './brand';
import { getAdaptiveActiveHours } from './usageTracker';
import { todayXp, type Streak } from './xp';
import { dayKey, yesterdayKey } from './utils';
import { getActivitySignals, getLearnedPatterns, getOptimalReturnTime } from './activityBrain';
import { isModuleAllowedInMode, moduleById } from '@/modules/registry';
import { hiddenFreezeBonus, hiddenRepairBonus } from './hiddenPerks';
import type { ContentMode, NovaSettings } from './storage';

/** Standard streak-freeze pool plus any silently activated bonus capacity. */
export const MAX_STREAK_FREEZES = 3;
const FREEZE_REPLENISH_DAYS = 7;

function freezeCapacity(): number {
  return MAX_STREAK_FREEZES + hiddenFreezeBonus();
}

export function repairCapacity(): number {
  return 2 + hiddenRepairBonus();
}

/** Current weekly streak-freeze pool without mutating storage (safe for UI/widgets). */
export function getFreezePoolStatus(): { remaining: number; max: number; replenishInDays: number } {
  const today = dayKey();
  const shield = getStreakShieldState();
  const max = freezeCapacity();
  const hasReplenish = typeof shield.lastReplenishDay === 'string';
  const daysSince = hasReplenish ? dayDiff(shield.lastReplenishDay as string, today) : 0;
  const refilled = hasReplenish && daysSince >= FREEZE_REPLENISH_DAYS;
  const remaining = refilled ? max : Math.max(0, Math.min(max, shield.freezesRemaining ?? max));
  const replenishInDays = refilled || !hasReplenish ? 0 : Math.max(0, FREEZE_REPLENISH_DAYS - Math.max(0, daysSince));
  return { remaining, max, replenishInDays };
}

export interface StreakShieldState {
  freezesUsed: number;
  lastFreezeDay?: string;
  protectedDays: string[];
  /** Remaining automatic freezes in the current weekly pool. */
  freezesRemaining?: number;
  /** Local day the weekly freeze pool was last topped up. */
  lastReplenishDay?: string;
}

const DEFAULT_SHIELD: StreakShieldState = { freezesUsed: 0, protectedDays: [] };

export function getStreakShieldState(): StreakShieldState {
  const raw = lsGet<Partial<StreakShieldState>>('nova_streak_shield', DEFAULT_SHIELD);
  const capacity = freezeCapacity();
  const hasPoolField = Number.isFinite(Number(raw?.freezesRemaining));
  const rawRemaining = Number(raw?.freezesRemaining);
  const lastFreezeDay = typeof raw?.lastFreezeDay === 'string' ? raw.lastFreezeDay : undefined;
  // Legacy records (saved before the 3-freeze pool existed) keep their old
  // weekly cooling window until the pool is next initialised/refilled.
  const legacyCooling = !hasPoolField && !!lastFreezeDay && dayDiff(lastFreezeDay, dayKey()) < FREEZE_REPLENISH_DAYS;
  return {
    freezesUsed: Math.max(0, Number(raw?.freezesUsed) || 0),
    lastFreezeDay,
    protectedDays: Array.isArray(raw?.protectedDays) ? raw.protectedDays.filter(x => typeof x === 'string').slice(-12) : [],
    freezesRemaining: hasPoolField
      ? Math.max(0, Math.min(capacity, Math.trunc(rawRemaining)))
      : legacyCooling ? 0 : capacity,
    lastReplenishDay: typeof raw?.lastReplenishDay === 'string' ? raw.lastReplenishDay : undefined,
  };
}

export interface StreakGuardState {
  tokensAwarded: number; // lifetime Repair Tokens earned (1 per 7 streak days)
  repairTokens: number;  // banked tokens (max 2)
  tokensUsed: number;    // lifetime tokens spent on rescues
  shieldSaves: number;
  repairSaves: number;
  rescueLog: { day: string; kind: 'shield' | 'repair'; streak: number }[];
  lastRescueReminderDay?: string;
  lastTokenDay?: string;
}

const DEFAULT_STREAK_GUARD: StreakGuardState = {
  tokensAwarded: 0,
  repairTokens: 0,
  tokensUsed: 0,
  shieldSaves: 0,
  repairSaves: 0,
  rescueLog: [],
};

export function getStreakGuardState(): StreakGuardState {
  const raw = lsGet<Partial<StreakGuardState>>('nova_streak_guard', DEFAULT_STREAK_GUARD);
  const rescueLog = Array.isArray(raw?.rescueLog)
    ? raw.rescueLog
      .filter(x => x && typeof x.day === 'string' && (x.kind === 'shield' || x.kind === 'repair'))
      .map(x => ({ day: x.day, kind: x.kind as 'shield' | 'repair', streak: Math.max(0, Number(x.streak) || 0) }))
      .slice(-20)
    : [];
  return {
    tokensAwarded: Math.max(0, Number(raw?.tokensAwarded) || 0),
    repairTokens: Math.max(0, Math.min(repairCapacity(), Number(raw?.repairTokens) || 0)),
    tokensUsed: Math.max(0, Number(raw?.tokensUsed) || 0),
    shieldSaves: Math.max(0, Number(raw?.shieldSaves) || 0),
    repairSaves: Math.max(0, Number(raw?.repairSaves) || 0),
    rescueLog,
    lastRescueReminderDay: typeof raw?.lastRescueReminderDay === 'string' ? raw.lastRescueReminderDay : undefined,
    lastTokenDay: typeof raw?.lastTokenDay === 'string' ? raw.lastTokenDay : undefined,
  };
}

export function saveStreakGuardState(state: StreakGuardState): void {
  lsSet('nova_streak_guard', {
    ...state,
    repairTokens: Math.max(0, Math.min(repairCapacity(), state.repairTokens)),
    rescueLog: state.rescueLog.slice(-20),
  });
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
  rescueKind?: 'shield' | 'repair' | 'none';
  repairTokens?: number;
  tokensAwarded?: number;
  /** Remaining automatic freezes in the current weekly pool. */
  freezesRemaining?: number;
  /** Total freeze capacity (standard + silently activated bonus). */
  freezesMax?: number;
  /** Whole days until the weekly pool tops up (0 = already available). */
  freezeReplenishInDays?: number;
  /** A freeze was consumed by this exact check. */
  freezeJustUsed?: boolean;
  /** Minutes until the current local day ends (when the streak would break). */
  streakBreakInMinutes?: number;
  /** Friendly countdown label such as `7h 12m left today`. */
  streakBreakLabel?: string;
  /** XP already earned today (0 means today still needs a session). */
  todayXp?: number;
  /** Maximum banked Repair Tokens (base + any silently activated bonus). */
  repairTokensMax?: number;
}

/** Minutes remaining until the local day rolls over and today's streak window closes. */
export function getStreakBreakCountdown(now = new Date()): { minutes: number; label: string } {
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
  const minutes = Math.max(0, Math.round((midnight.getTime() - now.getTime()) / 60000));
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  const label = h > 0 ? `${h}h ${String(m).padStart(2, '0')}m left today` : `${m}m left today`;
  return { minutes, label };
}

/**
 * Inspects daily streak state and applies up to 3 automatic Streak Shield freezes
 * per weekly pool (one per cleanly missed day, streak >= 2) before the streak breaks.
 */
export function runStreakGuardianCheck(applyFreeze = true): StreakGuardianReport {
  const today = dayKey();
  const yest = yesterdayKey();
  const shield = getStreakShieldState();
  const rawStreak = lsGet<Streak>('nova_daily_streak', { count: 0, last: '' });
  const count = Number.isInteger(rawStreak.count) && rawStreak.count >= 0 && rawStreak.count <= 2000 ? rawStreak.count : 0;
  const last = typeof rawStreak.last === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(rawStreak.last) && rawStreak.last <= today ? rawStreak.last : '';
  const shieldEnabled = getSettings().experimental?.streakShield !== false;

  // Weekly freeze pool: 3 freezes, topped back up every 7 days.
  const pool = getFreezePoolStatus();
  const capacity = pool.max;
  const freezesBefore = pool.remaining;
  const freezeReplenishInDays = pool.replenishInDays;
  const hasReplenish = typeof shield.lastReplenishDay === 'string';
  const daysSinceReplenish = hasReplenish ? dayDiff(shield.lastReplenishDay as string, today) : 0;
  const poolRefilled = hasReplenish && daysSinceReplenish >= FREEZE_REPLENISH_DAYS;
  const shieldReady = shieldEnabled && freezesBefore > 0;
  const breakInfo = getStreakBreakCountdown();
  const xpToday = todayXp();
  const poolBase = {
    freezesRemaining: freezesBefore,
    freezesMax: capacity,
    freezeReplenishInDays,
    streakBreakInMinutes: breakInfo.minutes,
    streakBreakLabel: breakInfo.label,
    todayXp: xpToday,
  };

  if (!last || count === 0) {
    return {
      ...poolBase,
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
  if (gap === 0 && xpToday > 0) {
    return {
      ...poolBase,
      streak: count,
      status: 'safe',
      shieldReady,
      shieldJustActivated: false,
      message: `${count}-day streak locked in today.${shieldReady ? ` ${freezesBefore} streak freeze${freezesBefore === 1 ? '' : 's'} ready.` : ''}`,
      ctaModule: 'review',
      ctaLabel: 'Keep momentum',
    };
  }

  if (gap === 1 || (gap === 0 && xpToday === 0)) {
    return {
      ...poolBase,
      streak: count,
      status: 'protect-today',
      shieldReady,
      shieldJustActivated: false,
      message: `Your ${count}-day streak needs 1 short session today — ${breakInfo.label}.`,
      ctaModule: 'quickquiz',
      ctaLabel: 'Protect Streak',
    };
  }

  if (gap === 2 && count >= 2 && shieldReady) {
    const freezesAfter = applyFreeze ? Math.max(0, freezesBefore - 1) : freezesBefore;
    if (applyFreeze) {
      lsSet('nova_daily_streak', { count, last: yest });
      const nextShield: StreakShieldState = {
        freezesUsed: shield.freezesUsed + 1,
        lastFreezeDay: today,
        protectedDays: [...shield.protectedDays, yest].slice(-12),
        freezesRemaining: freezesAfter,
        lastReplenishDay: poolRefilled ? today : (shield.lastReplenishDay ?? today),
      };
      lsSet('nova_streak_shield', nextShield);
      window.dispatchEvent(new CustomEvent('nova:toast', {
        detail: {
          title: `Streak Shield activated · ${count}-day streak saved`,
          body: `We protected yesterday cleanly (${freezesAfter} freeze${freezesAfter === 1 ? '' : 's'} left). Earn XP in any drill today to continue!`,
          moduleId: 'quickquiz',
          urgency: 'hard',
          mascot: 'confident',
        },
      }));
    }
    return {
      ...poolBase,
      freezesRemaining: freezesAfter,
      streak: count,
      status: 'shielded',
      shieldReady: false,
      shieldJustActivated: applyFreeze,
      freezeJustUsed: applyFreeze,
      message: `Streak Shield saved your ${count}-day streak! Do 1 quick round today to extend to ${count + 1}.`,
      ctaModule: 'quickquiz',
      ctaLabel: 'Extend Streak',
      rescueKind: applyFreeze ? 'shield' : 'none',
      repairTokens: getStreakGuardState().repairTokens,
    };
  }

  return {
    ...poolBase,
    streak: 0,
    status: 'broken',
    shieldReady,
    shieldJustActivated: false,
    message: `Previous ${count}-day run ended — start a fresh streak today!`,
    ctaModule: 'dailyquest',
    ctaLabel: 'Rebuild Streak',
    rescueKind: 'none',
    repairTokens: getStreakGuardState().repairTokens,
  };
}

/**
 * Proactive streak protection layer:
 *  - Runs the weekly Streak Shield exactly as before.
 *  - Awards 1 bankable Repair Token every 7 consecutive streak days (max 2 banked).
 *  - Spends a Repair Token automatically on the first missed day when the weekly
 *    shield is still cooling down, so a healthy streak never silently dies.
 *  - Logs every rescue so Home / Activity / Mascot can celebrate and learn.
 */
export function runProactiveStreakGuard(applyFreeze = true): StreakGuardianReport {
  const today = dayKey();
  const yest = yesterdayKey();
  const guard = getStreakGuardState();
  const rawStreak = lsGet<Streak>('nova_daily_streak', { count: 0, last: '' });
  const count = Number.isInteger(rawStreak.count) && rawStreak.count >= 0 && rawStreak.count <= 2000 ? rawStreak.count : 0;
  const last = typeof rawStreak.last === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(rawStreak.last) && rawStreak.last <= today ? rawStreak.last : '';

  // Award Repair Tokens as the streak passes each 7-day threshold.
  const desiredTokens = Math.floor(count / 7);
  let guardChanged = false;
  if (last && count >= 7 && desiredTokens > guard.tokensAwarded) {
    const newly = desiredTokens - guard.tokensAwarded;
    const cap = repairCapacity();
    guard.tokensAwarded = desiredTokens;
    guard.repairTokens = Math.min(cap, guard.repairTokens + newly);
    guard.lastTokenDay = today;
    guardChanged = true;
    if (applyFreeze) {
      window.dispatchEvent(new CustomEvent('nova:toast', {
        detail: {
          title: `Repair Token earned · ${count}-day streak`,
          body: `Banked up to ${repairCapacity()} tokens — we can automatically rescue a future missed day.`,
          urgency: 'soft',
          mascot: 'confident',
        },
      }));
    }
  }

  const preview = runStreakGuardianCheck(false);
  const experimental = getSettings().experimental;
  const streakShieldEnabled = experimental?.streakShield !== false;
  const streakRescueEnabled = experimental?.streakRescue !== false;
  let report: StreakGuardianReport = preview;

  if (preview.status === 'shielded') {
    report = applyFreeze ? runStreakGuardianCheck(true) : preview;
    if (applyFreeze && report.shieldJustActivated) {
      guard.shieldSaves += 1;
      guard.rescueLog = [...guard.rescueLog, { day: today, kind: 'shield' as const, streak: report.streak }].slice(-20);
      guardChanged = true;
    }
    report.rescueKind = applyFreeze && report.shieldJustActivated ? 'shield' : (report.rescueKind ?? 'none');
  } else if (preview.status === 'broken' && streakShieldEnabled && streakRescueEnabled && last && count >= 2) {
    const gap = dayDiff(last, today);
    if (gap === 2 && guard.repairTokens > 0) {
      if (applyFreeze) {
        lsSet('nova_daily_streak', { count, last: yest });
        guard.repairTokens -= 1;
        guard.tokensUsed += 1;
        guard.repairSaves += 1;
        guard.rescueLog = [...guard.rescueLog, { day: today, kind: 'repair' as const, streak: count }].slice(-20);
        guardChanged = true;
        window.dispatchEvent(new CustomEvent('nova:toast', {
          detail: {
            title: `Comeback Repair saved your ${count}-day streak`,
            body: 'A Repair Token from your 7-day rhythm protected yesterday. Earn XP today to keep it rolling!',
            moduleId: 'quickquiz',
            urgency: 'hard',
            mascot: 'confident',
          },
        }));
        report = {
          ...preview,
          status: 'shielded',
          shieldReady: false,
          shieldJustActivated: true,
          message: `Comeback Repair saved your ${count}-day streak! 1 quick round today extends it to ${count + 1}.`,
          ctaModule: 'quickquiz',
          ctaLabel: 'Extend Streak',
          rescueKind: 'repair',
        };
      } else {
        report = {
          ...preview,
          status: 'shielded',
          shieldReady: false,
          shieldJustActivated: false,
          message: `Your ${count}-day streak earned a Repair Token — it will be used automatically to save yesterday.`,
          ctaModule: 'quickquiz',
          ctaLabel: 'Protect Streak',
          rescueKind: 'repair',
        };
      }
    }
  }

  // Preview mode (applyFreeze=false) must stay side-effect free so render code can read it.
  if (guardChanged && applyFreeze) saveStreakGuardState(guard);
  return {
    ...report,
    repairTokens: guard.repairTokens,
    repairTokensMax: repairCapacity(),
    tokensAwarded: guard.tokensAwarded,
  };
}

/** Pure, side-effect free view of the proactive streak guardian for UI display. */
export function previewProactiveStreakGuard(): StreakGuardianReport {
  return runProactiveStreakGuard(false);
}

/** Resolves a fast 1-tap module to protect/extend/rebuild the streak in any active mode. */
export function getStreakSaverAction(
  mode: ContentMode = 'all',
  settings?: Partial<NovaSettings>,
): { moduleId: string; label: string; hint: string } {
  const order = ['quickquiz', 'dailyquest', 'review', 'speedcalc', 'typing', 'chess', 'arcade'];
  const picked = order.find(id => isModuleAllowedInMode(id, mode, settings)) ?? 'home';
  const mod = moduleById(picked);
  return {
    moduleId: picked,
    label: `1-Min ${mod?.name ?? 'Quick Quiz'}`,
    hint: 'One short round locks in today’s XP & keeps your streak unbroken.',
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
      prompt: brandText(`NOVA Engine pace set at ${speedGoal} sharp answers in Speed Math — step in and beat your record.`),
      goalText: `Target: ${speedGoal}/10`,
      accent: '#38bdf8',
      xpBonus: 15,
    },
    {
      id: 'beat-typing',
      moduleId: 'typing',
      sectionLabel: 'Typing Tutor',
      title: `Beat ${typingGoal} WPM clean pace`,
      prompt: brandText(`NOVA Engine Typing Challenge: surpass ${typingGoal} WPM with ≥ 94% accuracy.`),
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
      prompt: brandText('Find the forcing tactical sequence faster than NOVA’s 45-second par.'),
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
  const signals = getActivitySignals();
  const hasOpenRhythm = signals.opens.length > 0 || signals.sessions.length > 0;
  const peaks = getAdaptiveActiveHours(3);
  if (!hasOpenRhythm && !peaks.length) return fallbackHHMM;
  const learned = getOptimalReturnTime();
  const learnedHours = hasOpenRhythm ? getLearnedPatterns().topHours : [];
  const hour = learnedHours.length > 0
    ? learnedHours[slotIndex % learnedHours.length].hour
    : hasOpenRhythm
      ? learned.hour
      : peaks[slotIndex % peaks.length].hour;
  const minOffset = (slotIndex * 15) % 45;
  const hh = String(hour).padStart(2, '0');
  const mm = String(Math.min(50, 5 + minOffset)).padStart(2, '0');
  return `${hh}:${mm}`;
}
