// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · 25-EXPRESSION MASCOT & PERSONALITY ENGINE (`src/lib/mascotEngine.ts`)
// Powers NOVA's living face across the 5×5 Emote Sticker Grid (1..25),
// inferring mood from user activity, streaks, battery, time of day, section
// context and real-time in-app events (Chess, Arcade, Quizzes, Media, Backups).
// ═════════════════════════════════════════════════════════════════════════════
import e01 from '@/assets/emotes/emote-01-love.webp';
import e02 from '@/assets/emotes/emote-02-angry.webp';
import e03 from '@/assets/emotes/emote-03-confused.webp';
import e04 from '@/assets/emotes/emote-04-thinking.webp';
import e05 from '@/assets/emotes/emote-05-shocked.webp';
import e06 from '@/assets/emotes/emote-06-amazed.webp';
import e07 from '@/assets/emotes/emote-07-playful.webp';
import e08 from '@/assets/emotes/emote-08-shy.webp';
import e09 from '@/assets/emotes/emote-09-crying.webp';
import e10 from '@/assets/emotes/emote-10-sleepy.webp';
import e11 from '@/assets/emotes/emote-11-sick.webp';
import e12 from '@/assets/emotes/emote-12-dizzy.webp';
import e13 from '@/assets/emotes/emote-13-embarrassed.webp';
import e14 from '@/assets/emotes/emote-14-proud.webp';
import e15 from '@/assets/emotes/emote-15-cool.webp';
import e16 from '@/assets/emotes/emote-16-deep_thinking.webp';
import e17 from '@/assets/emotes/emote-17-annoyed.webp';
import e18 from '@/assets/emotes/emote-18-determined.webp';
import e19 from '@/assets/emotes/emote-19-laughing.webp';
import e20 from '@/assets/emotes/emote-20-worried.webp';
import e21 from '@/assets/emotes/emote-21-affectionate.webp';
import e22 from '@/assets/emotes/emote-22-heartbroken.webp';
import e23 from '@/assets/emotes/emote-23-panicked.webp';
import e24 from '@/assets/emotes/emote-24-relaxed.webp';
import e25 from '@/assets/emotes/emote-25-smug.webp';

import { getSettings, lsGet } from './storage';
import { brandText } from './brand';
import { getStreak, getTotalXp, levelOf, todayXp } from './xp';
import { previewProactiveStreakGuard, type StreakGuardianReport } from './novaEngine';
import { dayPartFor, getActivitySignals, getLearnedPatterns, type DayPart, type LearnedPatterns } from './activityBrain';

export type EmoteId =
  | 'love'
  | 'angry'
  | 'confused'
  | 'thinking'
  | 'shocked'
  | 'amazed'
  | 'playful'
  | 'shy'
  | 'crying'
  | 'sleepy'
  | 'sick'
  | 'dizzy'
  | 'embarrassed'
  | 'proud'
  | 'cool'
  | 'deep_thinking'
  | 'annoyed'
  | 'determined'
  | 'laughing'
  | 'worried'
  | 'affectionate'
  | 'heartbroken'
  | 'panicked'
  | 'relaxed'
  | 'smug';

/** Legacy aliases mapped cleanly onto the 25-sticker grid. */
export type LegacyMascotEmotion =
  | 'welcome'
  | 'happy'
  | 'excited'
  | 'sad'
  | 'sleeping'
  | 'surprised'
  | 'confident';

export type MascotEmotion = EmoteId | LegacyMascotEmotion;

export interface MascotEmotionMeta {
  id: EmoteId;
  order: number;
  label: string;
  emoji: string;
  src: string;
  defaultLine: string;
  accent: string;
}

const LEGACY_MAP: Record<LegacyMascotEmotion, EmoteId> = {
  welcome: 'affectionate',
  happy: 'shy',
  excited: 'amazed',
  sad: 'heartbroken',
  sleeping: 'sleepy',
  surprised: 'shocked',
  confident: 'cool',
};

/** Exact 1..25 sticker order matching NOVA Emote Sticker Grid.png (Left to Right, Top to Bottom). */
export const MASCOT_EMOTIONS: Record<EmoteId, MascotEmotionMeta> = {
  love: { id: 'love', order: 1, label: 'Love / Heart Eyes', emoji: '❤️', src: e01, defaultLine: 'Adoring this energy! You’re crushing your favorites today.', accent: '#f472b6' },
  angry: { id: 'angry', order: 2, label: 'Angry', emoji: '😤', src: e02, defaultLine: 'Hey! We don’t let streaks quit on our watch — show up right now!', accent: '#f43f5e' },
  confused: { id: 'confused', order: 3, label: 'Confused', emoji: '🤔', src: e03, defaultLine: 'Wait — that route didn’t add up. Let’s steer back safely.', accent: '#a78bfa' },
  thinking: { id: 'thinking', order: 4, label: 'Thinking', emoji: '💭', src: e04, defaultLine: 'Hmm — sizing up your next smartest win.', accent: '#818cf8' },
  shocked: { id: 'shocked', order: 5, label: 'Shocked', emoji: '😱', src: e05, defaultLine: 'Whoa! That twist caught even me off guard!', accent: '#fb923c' },
  amazed: { id: 'amazed', order: 6, label: 'Amazed / Starstruck', emoji: '🤩', src: e06, defaultLine: 'Starstruck! Look at that unlock — keep raising the bar!', accent: '#fbbf24' },
  playful: { id: 'playful', order: 7, label: 'Playful / Winking', emoji: '😉', src: e07, defaultLine: 'Bet you can’t beat your own high score today 😉', accent: '#38bdf8' },
  shy: { id: 'shy', order: 8, label: 'Shy / Blushing', emoji: '😊', src: e08, defaultLine: 'Glad you stopped by — every quiet step counts.', accent: '#fb7185' },
  crying: { id: 'crying', order: 9, label: 'Crying Loudly', emoji: '😭', src: e09, defaultLine: 'You’ve been away so long! One quick round dries these tears!', accent: '#60a5fa' },
  sleepy: { id: 'sleepy', order: 10, label: 'Sleepy', emoji: '😴', src: e10, defaultLine: 'Late hours or low juice — keep it light with a 2-minute drill.', accent: '#818cf8' },
  sick: { id: 'sick', order: 11, label: 'Sick / Unwell', emoji: '🤒', src: e11, defaultLine: 'Battery’s nearly flat or storage’s stressed — switch to Eco Sprint & back up!', accent: '#4ade80' },
  dizzy: { id: 'dizzy', order: 12, label: 'Dizzy', emoji: '😵‍💫', src: e12, defaultLine: 'Whoa, my circuits spun there — your data is safe, catching my balance.', accent: '#94a3b8' },
  embarrassed: { id: 'embarrassed', order: 13, label: 'Embarrassed', emoji: '🥺', src: e13, defaultLine: 'Okay, slight slip! Let’s polish that right back up together.', accent: '#f472b6' },
  proud: { id: 'proud', order: 14, label: 'Proud / Royal', emoji: '👑', src: e14, defaultLine: 'Royalty status! Look at that streak & XP crown.', accent: '#f59e0b' },
  cool: { id: 'cool', order: 15, label: 'Cool / Confident', emoji: '😎', src: e15, defaultLine: 'Locked in and fearless — we’ve got this handled.', accent: '#22d3ee' },
  deep_thinking: { id: 'deep_thinking', order: 16, label: 'Deep Thinking', emoji: '🧐', src: e16, defaultLine: 'Calculating three moves ahead… check every variable.', accent: '#8b5cf6' },
  annoyed: { id: 'annoyed', order: 17, label: 'Annoyed / Frustrated', emoji: '😒', src: e17, defaultLine: 'You opened me earlier without scoring XP yet — give me 60 seconds!', accent: '#f97316' },
  determined: { id: 'determined', order: 18, label: 'Determined', emoji: '💪', src: e18, defaultLine: 'Headband on. One sharp blitz right now beats scrolling all day!', accent: '#ef4444' },
  laughing: { id: 'laughing', order: 19, label: 'Excited / Laughing', emoji: '😂', src: e19, defaultLine: 'Hitting combos and making it look effortless!', accent: '#facc15' },
  worried: { id: 'worried', order: 20, label: 'Worried / Scared', emoji: '😰', src: e20, defaultLine: 'Careful — your streak is hanging by a thread today!', accent: '#38bdf8' },
  affectionate: { id: 'affectionate', order: 21, label: 'Affectionate / Hugging', emoji: '❤️', src: e21, defaultLine: 'Welcome back! I saved your spot — let’s win today together.', accent: '#ec4899' },
  heartbroken: { id: 'heartbroken', order: 22, label: 'Heartbroken', emoji: '💔', src: e22, defaultLine: 'Oof, our streak cracked… one win today starts an even bigger run.', accent: '#60a5fa' },
  panicked: { id: 'panicked', order: 23, label: 'Panicked', emoji: '😨', src: e23, defaultLine: 'Clock’s ticking fast! Lock in XP before midnight resets everything!', accent: '#38bdf8' },
  relaxed: { id: 'relaxed', order: 24, label: 'Relaxed / Peaceful', emoji: '🎵', src: e24, defaultLine: 'Smooth focus mode — breathe, listen, and absorb cleanly.', accent: '#34d399' },
  smug: { id: 'smug', order: 25, label: 'Smug / Mischievous', emoji: '😏', src: e25, defaultLine: 'Think you can outsmart NOVA’s engine? Prove it right now 😏', accent: '#c084fc' },
};

export const MASCOT_EMOTION_IDS: EmoteId[] = (Object.keys(MASCOT_EMOTIONS) as EmoteId[])
  .sort((a, b) => MASCOT_EMOTIONS[a].order - MASCOT_EMOTIONS[b].order);

export function normalizeMascotEmotion(value: unknown): EmoteId {
  if (typeof value === 'string') {
    if (value in MASCOT_EMOTIONS) return value as EmoteId;
    if (value in LEGACY_MAP) return LEGACY_MAP[value as LegacyMascotEmotion];
  }
  return 'affectionate';
}

export function isMascotEmotion(value: unknown): value is MascotEmotion {
  return typeof value === 'string' && (value in MASCOT_EMOTIONS || value in LEGACY_MAP);
}

export function getMascotEmotionMeta(emotion: MascotEmotion): MascotEmotionMeta {
  return MASCOT_EMOTIONS[normalizeMascotEmotion(emotion)] ?? MASCOT_EMOTIONS.affectionate;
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

/** Priority-ordered inference mapping app state to one of the 25 transparent NOVA emotes. */
export function inferMascotEmotion(ctx: MascotContext = {}): EmoteId {
  if (ctx.emotion && isMascotEmotion(ctx.emotion)) return normalizeMascotEmotion(ctx.emotion);
  const now = ctx.now ?? new Date();
  const hour = now.getHours();
  const isNight = hour >= 22 || hour < 5;
  if (ctx.error) return 'dizzy';
  if (ctx.unknownTarget) return 'confused';
  if (ctx.emptyState === 'offline') return 'sick';
  if (ctx.emptyState === 'search' || ctx.emptyState === 'no-data') return 'thinking';
  if (ctx.justUnlocked) return 'amazed';
  if ((ctx.xpGain ?? 0) >= 30) return 'proud';
  if ((ctx.xpGain ?? 0) >= 20) return 'laughing';
  if ((ctx.xpGain ?? 0) > 0) return 'shy';

  const status = ctx.streakStatus;
  if (status === 'broken') {
    if ((ctx.daysSinceLastActive ?? 0) >= 4) return 'crying';
    if ((ctx.streakCount ?? 0) >= 3) return 'angry';
    return 'heartbroken';
  }
  if (ctx.risk === 'lapsed') return 'crying';
  if (ctx.risk === 'critical') return 'heartbroken';
  if (status === 'protect-today' || ctx.risk === 'at-risk') {
    if (hour >= 21) return 'panicked';
    return (ctx.streakCount ?? 0) >= 3 ? 'worried' : 'annoyed';
  }
  if (status === 'shielded') return 'determined';

  const critBattery = ctx.batteryPct != null && ctx.batteryPct <= 12 && !ctx.charging;
  if (critBattery) return 'sick';
  const lowBattery = ctx.lowBattery ?? (ctx.batteryPct != null && ctx.batteryPct <= 20 && !ctx.charging);
  if (lowBattery) return 'sleepy';
  if (isNight) return 'relaxed';

  if (ctx.isFirstRun) return 'affectionate';
  if (status === 'fresh' && (ctx.level ?? 1) <= 1 && (ctx.todayXp ?? 0) === 0) return 'affectionate';
  if (ctx.missionDone) return 'proud';
  if (status === 'safe') {
    if ((ctx.streakCount ?? 0) >= 7) return 'proud';
    if ((ctx.streakCount ?? 0) >= 3) return 'cool';
    return 'love';
  }
  if (hour >= 17) return (ctx.todayXp ?? 0) > 0 ? 'cool' : 'determined';
  if (hour >= 12) return (ctx.todayXp ?? 0) > 0 ? 'playful' : 'thinking';
  return 'affectionate';
}

export function getMascotGreeting(name?: string, now = new Date()): string {
  const hour = now.getHours();
  const part = hour >= 5 && hour < 12 ? 'Good morning' : hour >= 12 && hour < 17 ? 'Good afternoon' : hour >= 17 && hour < 22 ? 'Good evening' : 'Late-night focus';
  const who = name && name.trim() && name.trim() !== 'Student' ? `, ${name.trim()}` : '';
  return `${part}${who}`;
}

export function getMascotLine(emotion: MascotEmotion, ctx: MascotContext = {}): string {
  if (ctx.customLine) return ctx.customLine;
  const id = normalizeMascotEmotion(emotion);
  const who = ctx.name && ctx.name.trim() && ctx.name.trim() !== 'Student' ? ctx.name.trim() : '';
  switch (id) {
    case 'affectionate':
      return ctx.isFirstRun
        ? brandText('Hey! I’m NOVA — I’ll learn your rhythm, challenge you daily, and guard your streak.')
        : `Good to see you${who ? `, ${who}` : ''}! Ready for today’s first win?`;
    case 'love':
      return ctx.missionDone && ctx.missionName
        ? `Cleared ${ctx.missionName}! You’re making steady mastery look easy.`
        : 'Showing up daily builds unstoppable momentum ❤️';
    case 'angry':
      return (ctx.streakCount ?? 0) >= 3
        ? `Our ${ctx.streakCount}-day streak broke?! Headband on — reclaim it right now!`
        : 'Nope — we do not quit after one miss. One quick round starts the comeback!';
    case 'heartbroken':
      return (ctx.daysSinceLastActive ?? 0) >= 3
        ? `${ctx.daysSinceLastActive} days away hurt a little… one 2-minute session fixes everything.`
        : 'That streak cracked — let’s forge a stronger one today.';
    case 'crying':
      return `I missed our check-ins (${ctx.daysSinceLastActive ?? 3}+ days quiet)! Do one tiny task to cheer me back up!`;
    case 'worried':
      return `Careful! Our ${ctx.streakCount ?? ''}-day streak still needs XP today — lock it in now!`.replace('  ', ' ');
    case 'panicked':
      return `Midnight’s close! Protect your ${ctx.streakCount ?? ''}-day streak with one 60-second blitz right now!`.replace('  ', ' ');
    case 'annoyed':
      return 'You’re here — now earn at least +10 XP so today actually counts!';
    case 'amazed':
      return ctx.justUnlocked
        ? 'Whoa!! New unlock! You keep raising the ceiling!'
        : `+${ctx.xpGain ?? 25} XP! That focus hit different!`;
    case 'proud':
      return (ctx.streakCount ?? 0) >= 7
        ? `${ctx.streakCount}-day royal streak & climbing — I’m genuinely proud of you 👑`
        : 'Clean execution! Keep stacking wins like that.';
    case 'cool':
      return (ctx.streakCount ?? 0) >= 3
        ? `Day ${ctx.streakCount} locked in. Let’s take on an extra challenge.`
        : 'Shield armed, focus sharp — let’s crush one more section.';
    case 'determined':
      return ctx.streakStatus === 'shielded'
        ? 'Streak Shield saved yesterday — now earn XP today to seal the deal!'
        : 'Push a little harder today — 2 focused minutes beats an hour of scrolling.';
    case 'smug':
      return brandText('Think you can outscore my Beat-NOVA challenge today? Show me 😏');
    case 'playful':
      return 'Psst — pick a new section and race the timer for bonus XP 😉';
    case 'shy':
      return (ctx.todayXp ?? 0) > 0
        ? `Already +${ctx.todayXp} XP today — nice rhythm! Want one more quick drill?`
        : 'Nice to see you! Pick one easy warm-up to get rolling.';
    case 'laughing':
      return 'That combo energy! Keep rolling before the momentum cools down!';
    case 'thinking':
      if (ctx.emptyState === 'search') return 'No matches yet — try another keyword or check Library filters.';
      return 'Let me pick your smartest 2-minute move right now.';
    case 'deep_thinking':
      return 'Break the problem into small pieces — zero guesswork needed.';
    case 'sleepy':
      return ctx.lowBattery
        ? `Battery ${ctx.batteryPct ?? 'low'}% — keep it light with a zero-drain Micro Sprint.`
        : 'Winding down? A calm 2-minute flashcard recap seals the day.';
    case 'sick':
      return ctx.batteryPct != null && ctx.batteryPct <= 15
        ? `Battery critical (${ctx.batteryPct}%)! Grab a Micro Sprint and back up your progress.`
        : 'Feeling rough offline/low-power — core offline vaults still run fine.';
    case 'dizzy':
      return 'Whoa, small hiccup — I caught it cleanly so nothing was lost!';
    case 'confused':
      return ctx.unknownTarget
        ? 'Hmm, that link doesn’t exist — brought you straight back home safely.'
        : 'Something looked off — let’s reset that cleanly.';
    case 'shocked':
      return 'Whoa! Big move — did not see that coming!';
    case 'embarrassed':
      return 'Oops, minor bump! Shake it off and try again.';
    case 'relaxed':
      return 'Calm nights still count — review 5 cards or listen cleanly.';
    default:
      return MASCOT_EMOTIONS.affectionate.defaultLine;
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
  emotion: EmoteId;
  meta: MascotEmotionMeta;
  label: string;
  line: string;
  salutation: string;
  timeOfDay: DayPart;
  timeOfDayLabel: string;
  context: MascotContext;
}

const TIME_LABELS: Record<DayPart, string> = { morning: 'Morning', afternoon: 'Afternoon', evening: 'Evening', night: 'Night' };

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

// ── Section Personalities & Challenges (every section gets its own face) ────

export interface SectionPersonality {
  emotion: EmoteId;
  line: string;
  challenge: string;
}

const SECTION_PERSONALITIES: Record<string, { emotion: EmoteId; lines: string[]; challenge: string }> = {
  subjects: { emotion: 'deep_thinking', lines: ['Master 1 weak unit today — zero guesswork in the hall.'], challenge: 'Clear 5 explained MCQs' },
  exam: { emotion: 'determined', lines: ['Timed exam posture: precision first, pace second!'], challenge: 'Aim for 80%+ zero-hint' },
  examprep: { emotion: 'determined', lines: ['Turn red weak topics green one chapter at a time.'], challenge: 'Clear 1 weak chapter' },
  review: { emotion: 'thinking', lines: ['Active recall beats passive re-reading every single day.'], challenge: 'Clear all due cards' },
  studylibrary: { emotion: 'love', lines: ['Your personal library — pin the gems you’ll revise before exams.'], challenge: 'Bookmark 2 key topics' },
  graphexplainer: { emotion: 'amazed', lines: ['See how concepts connect — visual memory lasts 3× longer!'], challenge: 'Trace 1 full graph' },
  formulas: { emotion: 'deep_thinking', lines: ['Symbols, signs & memory hooks — lock these in cold!'], challenge: 'Test 5 formulas' },
  mathlab: { emotion: 'deep_thinking', lines: ['Clean steps beat fast mistakes — trace every sign.'], challenge: 'Solve 2 systems cleanly' },
  physicslab: { emotion: 'amazed', lines: ['Wave curves, circuits & constants in motion!'], challenge: 'Run 1 ray simulation' },
  speedcalc: { emotion: 'smug', lines: ['Fingers fast, brain faster — show me what speed looks like!'], challenge: 'Beat your 10Q record' },
  pythonlab: { emotion: 'cool', lines: ['Zero syntax errors, clean loops — build something sharp!'], challenge: 'Solve 1 coding exercise' },
  terminal: { emotion: 'cool', lines: ['Command line superpowers — test scripts completely offline.'], challenge: 'Run 3 commands' },
  network: { emotion: 'thinking', lines: ['Subnets, DNS & local telemetry without noise.'], challenge: 'Audit 1 tool' },
  cyber: { emotion: 'determined', lines: ['Spot the phish, harden the hash — defense mindset on!'], challenge: 'Pass 1 Test Lab scenario' },
  chess: { emotion: 'smug', lines: ['I’m watching every diagonal — can you break my defense?'], challenge: 'Play tight & win material' },
  ludo: { emotion: 'laughing', lines: ['Roll smart, block rivals, bring every token home!'], challenge: 'Win a clean match' },
  arcade: { emotion: 'playful', lines: ['Warm up those reflexes — push past your old high score!'], challenge: 'Set 1 new PB' },
  brainteasers: { emotion: 'confused', lines: ['Lateral thinking time — spot the trap in 30 seconds!'], challenge: 'Crack 2 riddles' },
  media: { emotion: 'relaxed', lines: ['Plug in, flow cleanly — audio stays steady even minimized.'], challenge: 'Queue your focus mix' },
  arroxy: { emotion: 'cool', lines: ['Command builder & media saves ready when you’re online.'], challenge: 'Prep 1 clean save' },
  worlddesk: { emotion: 'thinking', lines: ['Weather, world headlines & calm Wikipedia dives.'], challenge: 'Read 1 summary offline' },
  browser: { emotion: 'relaxed', lines: ['Clean research view without rabbit holes.'], challenge: 'Open 1 study lookup' },
  earth: { emotion: 'amazed', lines: ['Real-time planetary pulse — look at the scale of Earth!'], challenge: 'Inspect 2 domains' },
  worldmap: { emotion: 'amazed', lines: ['195 countries, capitals, flags & habitats — roam the globe!'], challenge: 'Score 80%+ Flag Quiz' },
  gk: { emotion: 'thinking', lines: ['Quick facts & world capitals — test your breadth!'], challenge: 'Finish an 8Q round' },
  quran: { emotion: 'relaxed', lines: ['Reflect with peace and clarity — read carefully today.'], challenge: 'Read 3 verses / reflection' },
  ethics: { emotion: 'affectionate', lines: ['Character under pressure defines everything else.'], challenge: 'Solve 1 ethics case' },
  lingua: { emotion: 'playful', lines: ['A few phrases a day unlocks whole cultures!'], challenge: 'Master 3 phrases' },
  skills: { emotion: 'determined', lines: ['Real-world habits practiced step by step.'], challenge: 'Finish 1 skill scenario' },
  books: { emotion: 'love', lines: ['Decades of wisdom distilled into crisp bullet points.'], challenge: 'Finish 1 book brief' },
  careers: { emotion: 'proud', lines: ['Map universities, aid & future skills with a plan.'], challenge: 'Explore 1 career path' },
  lifeos: { emotion: 'affectionate', lines: ['Milestones, routines & voice notes safe on this device.'], challenge: 'Tick 1 routine today' },
  planner: { emotion: 'determined', lines: ['Small scheduled blocks crush big backlogs.'], challenge: 'Clear 1 task today' },
  health: { emotion: 'determined', lines: ['Strong body, rested mind — water, movement & sleep count!'], challenge: 'Log 1 healthy set' },
  notes: { emotion: 'thinking', lines: ['Capture the thought before it slips away.'], challenge: 'Pin 1 key note' },
  docs: { emotion: 'thinking', lines: ['Clean definitions & offline Urdu/English clarity.'], challenge: 'Look up 2 terms' },
  writinglab: { emotion: 'deep_thinking', lines: ['Structure first, sharper phrasing second!'], challenge: 'Draft 1 blueprint' },
  english: { emotion: 'deep_thinking', lines: ['Grammar traps hate clean rules — nail every transformation.'], challenge: 'Ace 5 grammar drills' },
  glossary: { emotion: 'thinking', lines: ['Precise terms earn full examiner marks.'], challenge: 'Review 5 definitions' },
  timelines: { emotion: 'amazed', lines: ['Connect the sequence — dates make sense when linked.'], challenge: 'Trace 1 era' },
  achievements: { emotion: 'proud', lines: ['Every unlocked badge here was actually earned by you!'], challenge: 'Push toward the next badge' },
  dailyquest: { emotion: 'determined', lines: ['One Daily Quest locks your streak and sparks momentum!'], challenge: 'Complete today’s Quest' },
  learningpaths: { emotion: 'determined', lines: ['Follow the checkpoints — small wins build deep mastery.'], challenge: 'Clear 1 checkpoint' },
  quickquiz: { emotion: 'smug', lines: ['5 fast questions. No hesitating — lock that streak in!'], challenge: 'Score 4/5 or 5/5' },
  cinema: { emotion: 'playful', lines: ['Public-domain classics, MP4 downloads & magnet inspector ready.'], challenge: 'Bookmark 1 open film' },
  qr: { emotion: 'cool', lines: ['Encode or scan offline without tracking.'], challenge: 'Generate or scan 1 code' },
  image: { emotion: 'playful', lines: ['Resize, inspect & compress locally on-device.'], challenge: 'Optimize 1 asset' },
  mapvault: { emotion: 'thinking', lines: ['Drop offline pins, bearings & coordinates anywhere.'], challenge: 'Check 1 bearing' },
  links: { emotion: 'cool', lines: ['Verified official portals only — zero guesswork.'], challenge: 'Open 1 verified resource' },
  toolbox: { emotion: 'deep_thinking', lines: ['29 crisp offline tools right in your pocket.'], challenge: 'Try a new utility' },
  customize: { emotion: 'love', lines: ['Tune NOVA’s colors, radius & custom study packs your way!'], challenge: 'Personalize 1 accent' },
  system: { emotion: 'cool', lines: ['Focus timer, habits & your learned Activity Brain live here.'], challenge: 'Check your Activity Brain' },
  settings: { emotion: 'cool', lines: ['Encrypted backups, App Lock, 47 experiments & full control.'], challenge: 'Keep a verified backup' },
};

export function getSectionPersonality(moduleId: string, now = new Date()): SectionPersonality {
  const ctx = buildMascotContext(now);
  const spec = SECTION_PERSONALITIES[moduleId];
  // Urgent streak/battery overrides gently take the wheel so NOVA stays honest
  if (ctx.batteryPct != null && ctx.batteryPct <= 12 && !ctx.charging) {
    return { emotion: 'sick', line: getMascotLine('sick', ctx), challenge: '2m low-drain finish & save' };
  }
  if (ctx.streakStatus === 'broken' && (moduleId === 'quickquiz' || moduleId === 'dailyquest')) {
    return { emotion: 'angry', line: getMascotLine('angry', ctx), challenge: 'Finish 1 round to restart streak' };
  }
  if (ctx.streakStatus === 'protect-today' && now.getHours() >= 21) {
    return { emotion: 'panicked', line: getMascotLine('panicked', ctx), challenge: 'Earn XP now before midnight!' };
  }
  if (spec) {
    return {
      emotion: spec.emotion,
      line: spec.lines[Math.floor(now.getHours() / 6) % spec.lines.length],
      challenge: spec.challenge,
    };
  }
  const mood = getMascotMood({ now });
  return { emotion: mood.emotion, line: mood.line, challenge: 'Finish 1 quick action for XP' };
}

// ── Live In-App Event Bus (drives Header Logo & Section Faces in real time) ─

export interface MascotLiveEvent {
  emotion: EmoteId;
  line: string;
  source?: string;
  expiresAt: number;
}

let activeEvent: MascotLiveEvent | null = null;
const EVENT_NAME = 'nova:mascot-event';

export function emitMascotEvent(emotion: MascotEmotion, line: string, source?: string, durationMs = 6500): MascotLiveEvent {
  const normalized = normalizeMascotEmotion(emotion);
  const ev: MascotLiveEvent = {
    emotion: normalized,
    line,
    source,
    expiresAt: Date.now() + Math.max(1500, durationMs),
  };
  activeEvent = ev;
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: ev }));
  }
  return ev;
}

export function getActiveMascotEvent(): MascotLiveEvent | null {
  if (activeEvent && Date.now() < activeEvent.expiresAt) return activeEvent;
  activeEvent = null;
  return null;
}
