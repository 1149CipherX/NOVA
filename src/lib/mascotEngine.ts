// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · MASCOT EMOTION ENGINE (`src/lib/mascotEngine.ts`)
// Turns the 10 transparent NOVA Mascot stickers into a living face that reacts
// to time of day, streak state, rewards, learned rhythm, battery and errors.
// ═════════════════════════════════════════════════════════════════════════════
import welcomeUrl from '@/assets/mascot-welcome.webp';
import happyUrl from '@/assets/mascot-happy.webp';
import excitedUrl from '@/assets/mascot-excited.webp';
import sadUrl from '@/assets/mascot-sad.webp';
import angryUrl from '@/assets/mascot-angry.webp';
import thinkingUrl from '@/assets/mascot-thinking.webp';
import sleepingUrl from '@/assets/mascot-sleeping.webp';
import surprisedUrl from '@/assets/mascot-surprised.webp';
import confidentUrl from '@/assets/mascot-confident.webp';
import confusedUrl from '@/assets/mascot-confused.webp';
import { getSettings, lsGet } from './storage';
import { getStreak, getTotalXp, levelOf, todayXp } from './xp';
import { previewProactiveStreakGuard, type StreakGuardianReport } from './novaEngine';
import { dayPartFor, getActivitySignals, getLearnedPatterns, type DayPart, type LearnedPatterns } from './activityBrain';

export type MascotEmotion =
  | 'welcome'
  | 'happy'
  | 'excited'
  | 'sad'
  | 'angry'
  | 'thinking'
  | 'sleeping'
  | 'surprised'
  | 'confident'
  | 'confused';

export interface MascotEmotionMeta {
  id: MascotEmotion;
  order: number;
  label: string;
  emoji: string;
  src: string;
  defaultLine: string;
  accent: string;
}

/** Sticker order matches the source sheet: 1 Welcome 👋 … 10 Confused 😵. */
export const MASCOT_EMOTIONS: Record<MascotEmotion, MascotEmotionMeta> = {
  welcome: { id: 'welcome', order: 1, label: 'Welcome', emoji: '👋', src: welcomeUrl, defaultLine: 'Welcome! I’m NOVA — let’s make today count.', accent: '#8b5cf6' },
  happy: { id: 'happy', order: 2, label: 'Happy', emoji: '😊', src: happyUrl, defaultLine: 'Good to see you — small steps every day add up.', accent: '#34d399' },
  excited: { id: 'excited', order: 3, label: 'Excited', emoji: '🤩', src: excitedUrl, defaultLine: 'Yes! That’s a win — I knew you had it in you.', accent: '#f59e0b' },
  sad: { id: 'sad', order: 4, label: 'Sad', emoji: '😢', src: sadUrl, defaultLine: 'We missed you. One tiny step restarts everything.', accent: '#60a5fa' },
  angry: { id: 'angry', order: 5, label: 'Angry', emoji: '😠', src: angryUrl, defaultLine: 'Our streak slipped! Let’s rebuild it right now.', accent: '#f43f5e' },
  thinking: { id: 'thinking', order: 6, label: 'Thinking', emoji: '🤔', src: thinkingUrl, defaultLine: 'Hmm — let me think of the best next step for you.', accent: '#a78bfa' },
  sleeping: { id: 'sleeping', order: 7, label: 'Sleeping', emoji: '😴', src: sleepingUrl, defaultLine: 'Rest matters too. A 2-minute review is plenty tonight.', accent: '#818cf8' },
  surprised: { id: 'surprised', order: 8, label: 'Surprised', emoji: '😮', src: surprisedUrl, defaultLine: 'Heads up! Our streak needs one quick session today.', accent: '#fb923c' },
  confident: { id: 'confident', order: 9, label: 'Confident', emoji: '😎', src: confidentUrl, defaultLine: 'You’re on a roll — I’ve got your back.', accent: '#22d3ee' },
  confused: { id: 'confused', order: 10, label: 'Confused', emoji: '😵', src: confusedUrl, defaultLine: 'Hmm, I couldn’t find that place — let’s head back home safely.', accent: '#94a3b8' },
};

export const MASCOT_EMOTION_IDS: MascotEmotion[] = (Object.keys(MASCOT_EMOTIONS) as MascotEmotion[])
  .sort((a, b) => MASCOT_EMOTIONS[a].order - MASCOT_EMOTIONS[b].order);

export function isMascotEmotion(value: unknown): value is MascotEmotion {
  return typeof value === 'string' && value in MASCOT_EMOTIONS;
}

export function getMascotEmotionMeta(emotion: MascotEmotion): MascotEmotionMeta {
  return MASCOT_EMOTIONS[emotion] ?? MASCOT_EMOTIONS.welcome;
}

export interface MascotContext {
  now?: Date;
  name?: string;
  streakCount?: number;
  streakStatus?: StreakGuardianReport['status'];
  todayXp?: number;
  level?: number;
  totalXp?: number;
  isFirstRun?: boolean;
  xpGain?: number;
  justUnlocked?: boolean;
  batteryPct?: number | null;
  charging?: boolean;
  lowBattery?: boolean;
  risk?: LearnedPatterns['risk'];
  daysSinceLastActive?: number;
  missionDone?: boolean;
  missionName?: string;
  batteryInsight?: string;
  returnWindowLabel?: string;
  /** Explicit override — bypasses inference. */
  emotion?: MascotEmotion;
  error?: boolean;
  unknownTarget?: boolean;
  emptyState?: 'search' | 'no-data' | 'offline' | 'none';
  customLine?: string;
}

/**
 * Priority-ordered emotion inference:
 *  - error / unknown target → confused
 *  - empty search / data → thinking
 *  - reward / unlock → excited or happy
 *  - streak at risk → surprised · broken/lost shield → angry (or sad for small runs)
 *  - lapsed absence → sad
 *  - rescued shield → confident
 *  - low battery / late night → sleeping
 *  - first run → welcome
 *  - safe streak / active day → confident, otherwise gentle day-part mood
 */
export function inferMascotEmotion(ctx: MascotContext = {}): MascotEmotion {
  if (ctx.emotion && isMascotEmotion(ctx.emotion)) return ctx.emotion;
  const now = ctx.now ?? new Date();
  const hour = now.getHours();
  const isNight = hour >= 22 || hour < 5;
  if (ctx.error || ctx.unknownTarget) return 'confused';
  if (ctx.emptyState === 'search' || ctx.emptyState === 'no-data' || ctx.emptyState === 'offline') return 'thinking';
  if (ctx.justUnlocked || (ctx.xpGain ?? 0) >= 25) return 'excited';
  if ((ctx.xpGain ?? 0) > 0) return 'happy';
  const status = ctx.streakStatus;
  if (status === 'protect-today' || ctx.risk === 'at-risk') return 'surprised';
  if (status === 'broken') {
    if ((ctx.streakCount ?? 0) >= 3 || ctx.risk === 'critical' || ctx.daysSinceLastActive === 2) return 'angry';
    return 'sad';
  }
  if (ctx.risk === 'lapsed' || ctx.risk === 'critical') return 'sad';
  if (status === 'shielded') return 'confident';
  const lowBattery = ctx.lowBattery ?? (ctx.batteryPct != null && ctx.batteryPct <= 20 && !ctx.charging);
  if (lowBattery) return 'sleeping';
  if (isNight) return 'sleeping';
  if (ctx.isFirstRun) return 'welcome';
  if (status === 'fresh' && (ctx.level ?? 1) <= 1 && (ctx.todayXp ?? 0) === 0) return 'welcome';
  if (ctx.missionDone) return 'happy';
  if (status === 'safe') return (ctx.streakCount ?? 0) >= 3 ? 'confident' : 'happy';
  if (hour >= 17) return (ctx.todayXp ?? 0) > 0 ? 'confident' : 'thinking';
  if (hour >= 12) return (ctx.todayXp ?? 0) > 0 ? 'happy' : 'thinking';
  return 'happy';
}

export function getMascotGreeting(name?: string, now = new Date()): string {
  const hour = now.getHours();
  const part = hour >= 5 && hour < 12 ? 'Good morning' : hour >= 12 && hour < 17 ? 'Good afternoon' : hour >= 17 && hour < 22 ? 'Good evening' : 'Still awake';
  const who = name && name.trim() && name.trim() !== 'Student' ? `, ${name.trim()}` : '';
  return `${part}${who}`;
}

export function getMascotLine(emotion: MascotEmotion, ctx: MascotContext = {}): string {
  if (ctx.customLine) return ctx.customLine;
  const who = ctx.name && ctx.name.trim() && ctx.name.trim() !== 'Student' ? ctx.name.trim() : '';
  switch (emotion) {
    case 'welcome':
      return ctx.isFirstRun
        ? 'Hi! I’m NOVA, your study buddy. Let’s set up your space together.'
        : `Welcome back${who ? `, ${who}` : ''}! Pick one small win for today.`;
    case 'happy':
      return ctx.missionDone && ctx.missionName
        ? `Discovery Mission cleared: ${ctx.missionName}! Every corner of NOVA counts.`
        : (ctx.xpGain ?? 0) > 0
          ? `+${ctx.xpGain} XP — lovely progress. Keep that rhythm going!`
          : (ctx.todayXp ?? 0) > 0
            ? `You’ve already earned ${ctx.todayXp} XP today. Keep it rolling!`
            : 'Good to see you — small steps every day add up.';
    case 'excited':
      return ctx.justUnlocked
        ? 'Unbelievable! Something new just unlocked — I’m thrilled for you.'
        : `+${ctx.xpGain ?? 0} XP in one go! That’s the energy we like.`;
    case 'sad':
      return (ctx.daysSinceLastActive ?? 0) >= 3
        ? `It’s been ${ctx.daysSinceLastActive} days. No guilt — one tiny step brings us back.`
        : 'We missed you. One tiny step restarts everything.';
    case 'angry':
      return (ctx.streakCount ?? 0) >= 3
        ? `Our ${ctx.streakCount}-day streak slipped! Let’s rebuild it right now — I’m not giving up.`
        : 'Our streak broke! Let’s start a fresh one right now.';
    case 'thinking':
      if (ctx.emptyState === 'search') return 'No matches yet. Try another word, or let me suggest something.';
      if (ctx.emptyState === 'offline') return 'We’re offline right now. Your offline tools & notes still work perfectly.';
      return ctx.todayXp === 0
        ? 'What should we tackle next? A 2-minute quiz is a great start.'
        : 'Thinking about your next best step — want a quick challenge?';
    case 'sleeping':
      if (ctx.lowBattery) return `Battery at ${ctx.batteryPct ?? '—'}% — let’s keep it light with a micro session.`;
      return 'Late night? Rest is part of learning. A 2-minute review is plenty.';
    case 'surprised':
      return `Oh! Our ${ctx.streakCount ?? ''}-day streak needs one short session today — protect it now!`.replace('  ', ' ');
    case 'confident':
      if (ctx.streakStatus === 'shielded') return 'Streak Shield saved us! One quick round today keeps it rolling.';
      return (ctx.streakCount ?? 0) >= 3
        ? `Day ${ctx.streakCount} of our streak — I’ve got your back. Let’s keep it.`
        : 'You’re on a roll — I’ve got your back. Let’s keep it.';
    case 'confused':
      if (ctx.unknownTarget) return 'That link doesn’t exist here — I’ve taken us back to Home.';
      return 'Something went sideways there. Your progress is safe — let’s recover together.';
    default:
      return MASCOT_EMOTIONS.happy.defaultLine;
  }
}

export function getMascotTimeOfDay(now = new Date()): DayPart {
  return dayPartFor(now.getHours());
}

/** Gathers a live snapshot of all local signals the mascot reacts to. */
export function buildMascotContext(now = new Date()): MascotContext {
  const settings = getSettings();
  const streak = getStreak();
  let guard: StreakGuardianReport | null = null;
  try { guard = previewProactiveStreakGuard(); } catch { guard = null; }
  let patterns: LearnedPatterns | null = null;
  try { patterns = getLearnedPatterns(now); } catch { patterns = null; }
  const battery = (() => { try { return getActivitySignals().lastBattery ?? null; } catch { return null; } })();
  const totalXp = getTotalXp();
  const onboardingDone = lsGet<boolean>('nova_onboarding_done', false);
  return {
    now,
    name: settings.name,
    streakCount: guard?.streak ?? streak.count,
    streakStatus: guard?.status ?? (streak.count > 0 ? 'protect-today' : 'fresh'),
    todayXp: todayXp(),
    level: levelOf(totalXp),
    totalXp,
    isFirstRun: !onboardingDone,
    batteryPct: battery?.pct ?? null,
    charging: battery?.charging ?? false,
    lowBattery: !!battery && battery.pct <= 20 && !battery.charging,
    risk: patterns?.risk ?? 'none',
    daysSinceLastActive: patterns?.daysSinceLastActive ?? 0,
    batteryInsight: patterns?.batteryInsight,
    returnWindowLabel: patterns?.nextBestWindow?.label,
  };
}

export interface MascotMood {
  emotion: MascotEmotion;
  meta: MascotEmotionMeta;
  label: string;
  line: string;
  salutation: string;
  timeOfDay: DayPart;
  timeOfDayLabel: string;
  context: MascotContext;
}

const TIME_LABELS: Record<DayPart, string> = { morning: 'Morning', afternoon: 'Afternoon', evening: 'Evening', night: 'Night' };

/** Resolved mascot state for a component: emotion, sticker, line and greeting. */
export function getMascotMood(overrides: Partial<MascotContext> = {}): MascotMood {
  const now = overrides.now ?? new Date();
  const context: MascotContext = { ...buildMascotContext(now), ...overrides };
  const timeOfDay = getMascotTimeOfDay(now);
  const emotion = inferMascotEmotion(context);
  const meta = getMascotEmotionMeta(emotion);
  return {
    emotion,
    meta,
    label: meta.label,
    line: getMascotLine(emotion, context),
    salutation: getMascotGreeting(context.name, now),
    timeOfDay,
    timeOfDayLabel: TIME_LABELS[timeOfDay],
    context,
  };
}
