// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · CALCULATED USER-CENTERED DAILY CURATOR (`src/lib/dailyCurator.ts`)
// Zero Math.random(): calculates daily flow, time-of-day navigation, personalized
// daily feed, calculated daily quiz, concepts & situational app icon directly from:
//  - User's allocated Study (HSSC-II ICS) / Learning / Fun time & type picks
//  - Weak subjects & logged exam mistakes (studyIntelligence)
//  - Evolving interests (interestEngine)
//  - Learned active hours, battery & streak guard (activityBrain / novaEngine)
// ═════════════════════════════════════════════════════════════════════════════
import { lsGet, lsSet, type ContentMode, type NovaSettings } from './storage';
import { brandText } from './brand';
import { getUsageHistory } from './usageTracker';
import { getLearnedPatterns } from './activityBrain';
import { getInterestSnapshot, scoreItemRelevance } from './interestEngine';
import { computeSmartStudyPrescription } from './studyIntelligence';
import { previewProactiveStreakGuard } from './novaEngine';
import { getMascotEmotionMeta, type EmoteId } from './mascotEngine';
import { isModuleAllowedInMode } from '@/modules/registry';
import { SUBJECTS, type Mcq } from '@/data/subjects/study';
import { GK_MCQS } from '@/data/knowledge/generalKnowledge';
import { FACTS, QUOTES } from '@/data/knowledge/dailyInspire';
import { GLOSSARY } from '@/data/subjects/glossary';
import { CHAPTER_GRAPHS } from '@/data/subjects/chapterGraphs';
import { FORMULA_TECHNIQUES } from '@/data/subjects/formulaLearning';
import { dayKey, hashStr } from './utils';

export const USER_PLAN_KEY = 'nova_user_plan';
export const MAX_DAILY_NOTIFICATIONS = 7;

export type PillarCategory = 'study' | 'learning' | 'fun';
export type LearningFocusId = 'languages' | 'coding' | 'hacking' | 'english';
export type FunFocusId = 'yt_media' | 'chess' | 'ludo' | 'arcade';

export interface UserDailyPlan {
  totalMinutes: number;
  studyPct: number;
  learningPct: number;
  funPct: number;
  studySubjects: string[];
  learningFocus: LearningFocusId[];
  funFocus: FunFocusId[];
  dailyNotifCap: number;
  configuredAt?: string;
}

export const LEARNING_FOCUS_OPTIONS: { id: LearningFocusId; label: string; moduleId: string; target?: string; topic: string }[] = [
  { id: 'coding', label: 'Coding (Python / CS)', moduleId: 'pythonlab', topic: 'computing' },
  { id: 'hacking', label: 'Hacking & Cyber', moduleId: 'cyber', target: 'lab', topic: 'cyber' },
  { id: 'languages', label: 'Languages (Lingua / Urdu)', moduleId: 'lingua', topic: 'languages' },
  { id: 'english', label: 'English & Writing', moduleId: 'english', topic: 'languages' },
];

export const FUN_FOCUS_OPTIONS: { id: FunFocusId; label: string; moduleId: string; target?: string }[] = [
  { id: 'yt_media', label: 'YT & Local Media', moduleId: 'media' },
  { id: 'chess', label: 'Chess', moduleId: 'chess' },
  { id: 'ludo', label: 'Ludo', moduleId: 'ludo' },
  { id: 'arcade', label: 'Snake & Arcade', moduleId: 'arcade', target: 'snake' },
];

export const DEFAULT_USER_PLAN: UserDailyPlan = {
  totalMinutes: 60,
  studyPct: 50,
  learningPct: 30,
  funPct: 20,
  studySubjects: ['cs', 'physics', 'math'],
  learningFocus: ['coding', 'english'],
  funFocus: ['yt_media', 'chess', 'arcade'],
  dailyNotifCap: MAX_DAILY_NOTIFICATIONS,
};

function clampPctTriple(study: number, learning: number, fun: number): [number, number, number] {
  const s = Math.max(0, Number(study) || 0);
  const l = Math.max(0, Number(learning) || 0);
  const f = Math.max(0, Number(fun) || 0);
  const sum = s + l + f;
  if (sum <= 0) return [50, 30, 20];
  const sp = Math.round((s / sum) * 100);
  const lp = Math.round((l / sum) * 100);
  const fp = Math.max(0, 100 - sp - lp);
  return [sp, lp, fp];
}

export function getUserDailyPlan(): UserDailyPlan {
  const raw = lsGet<Partial<UserDailyPlan> | null>(USER_PLAN_KEY, null);
  const goalFallback = Math.max(15, Math.min(360, Number(lsGet('nova_study_goal_minutes', 60)) || 60));
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_USER_PLAN, totalMinutes: goalFallback };
  }
  const [studyPct, learningPct, funPct] = clampPctTriple(
    raw.studyPct ?? DEFAULT_USER_PLAN.studyPct,
    raw.learningPct ?? DEFAULT_USER_PLAN.learningPct,
    raw.funPct ?? DEFAULT_USER_PLAN.funPct,
  );
  const validLearning = new Set<LearningFocusId>(['languages', 'coding', 'hacking', 'english']);
  const validFun = new Set<FunFocusId>(['yt_media', 'chess', 'ludo', 'arcade']);
  const learningFocus = Array.isArray(raw.learningFocus)
    ? raw.learningFocus.filter((x): x is LearningFocusId => validLearning.has(x as LearningFocusId))
    : DEFAULT_USER_PLAN.learningFocus;
  const funFocus = Array.isArray(raw.funFocus)
    ? raw.funFocus.filter((x): x is FunFocusId => validFun.has(x as FunFocusId))
    : DEFAULT_USER_PLAN.funFocus;
  const validSubs = new Set(SUBJECTS.map(s => s.id));
  const studySubjects = Array.isArray(raw.studySubjects)
    ? raw.studySubjects.filter(s => validSubs.has(s))
    : DEFAULT_USER_PLAN.studySubjects;
  return {
    totalMinutes: Math.max(15, Math.min(360, Number(raw.totalMinutes) || goalFallback)),
    studyPct,
    learningPct,
    funPct,
    studySubjects: studySubjects.length ? studySubjects : DEFAULT_USER_PLAN.studySubjects,
    learningFocus: learningFocus.length ? learningFocus : DEFAULT_USER_PLAN.learningFocus,
    funFocus: funFocus.length ? funFocus : DEFAULT_USER_PLAN.funFocus,
    dailyNotifCap: Math.max(1, Math.min(MAX_DAILY_NOTIFICATIONS, Number(raw.dailyNotifCap) || MAX_DAILY_NOTIFICATIONS)),
    configuredAt: typeof raw.configuredAt === 'string' ? raw.configuredAt : undefined,
  };
}

export function saveUserDailyPlan(plan: UserDailyPlan): UserDailyPlan {
  const [studyPct, learningPct, funPct] = clampPctTriple(plan.studyPct, plan.learningPct, plan.funPct);
  const clean: UserDailyPlan = {
    ...plan,
    totalMinutes: Math.max(15, Math.min(360, Math.round(Number(plan.totalMinutes) || 60))),
    studyPct,
    learningPct,
    funPct,
    dailyNotifCap: Math.max(1, Math.min(MAX_DAILY_NOTIFICATIONS, Math.round(Number(plan.dailyNotifCap) || MAX_DAILY_NOTIFICATIONS))),
    configuredAt: plan.configuredAt ?? new Date().toISOString(),
  };
  lsSet(USER_PLAN_KEY, clean);
  lsSet('nova_study_goal_minutes', clean.totalMinutes);
  return clean;
}

const STUDY_MODS = new Set([
  'subjects', 'exam', 'examprep', 'review', 'studylibrary', 'graphexplainer',
  'formulas', 'mathlab', 'physicslab', 'speedcalc', 'planner', 'notes', 'studyhub',
  'quran', 'glossary', 'timelines',
]);
const FUN_MODS = new Set([
  'media', 'chess', 'ludo', 'arcade', 'arroxy', 'worlddesk', 'browser', 'earth',
]);

export function moduleCategory(moduleId: string): PillarCategory {
  if (FUN_MODS.has(moduleId)) return 'fun';
  if (STUDY_MODS.has(moduleId)) return 'study';
  return 'learning';
}

export interface PillarProgress {
  study: { targetMin: number; doneMin: number; leftMin: number };
  learning: { targetMin: number; doneMin: number; leftMin: number };
  fun: { targetMin: number; doneMin: number; leftMin: number };
  totalTargetMin: number;
  totalDoneMin: number;
}

export function getTodayPillarProgress(plan = getUserDailyPlan(), now = new Date()): PillarProgress {
  const studyTarget = Math.max(5, Math.round((plan.totalMinutes * plan.studyPct) / 100));
  const learningTarget = Math.max(0, Math.round((plan.totalMinutes * plan.learningPct) / 100));
  const funTarget = Math.max(0, plan.totalMinutes - studyTarget - learningTarget);

  const today = dayKey(now);
  const daily = getUsageHistory().daily?.[today] ?? {};
  const secByCat: Record<PillarCategory, number> = { study: 0, learning: 0, fun: 0 };
  for (const [modId, sec] of Object.entries(daily)) {
    const s = Math.max(0, Number(sec) || 0);
    secByCat[moduleCategory(modId)] += s;
  }
  const doneS = Math.round((secByCat.study / 60) * 10) / 10;
  const doneL = Math.round((secByCat.learning / 60) * 10) / 10;
  const doneF = Math.round((secByCat.fun / 60) * 10) / 10;
  return {
    study: { targetMin: studyTarget, doneMin: Math.floor(doneS), leftMin: Math.max(0, Math.round(studyTarget - doneS)) },
    learning: { targetMin: learningTarget, doneMin: Math.floor(doneL), leftMin: Math.max(0, Math.round(learningTarget - doneL)) },
    fun: { targetMin: funTarget, doneMin: Math.floor(doneF), leftMin: Math.max(0, Math.round(funTarget - doneF)) },
    totalTargetMin: plan.totalMinutes,
    totalDoneMin: Math.floor(doneS + doneL + doneF),
  };
}

// ── Calculated Time-Aware Navigation Flow ────────────────────────────────────

export interface CalculatedFlowStep {
  order: number;
  pillar: PillarCategory;
  moduleId: string;
  target?: string;
  name: string;
  minutes: number;
  reason: string;
  done: boolean;
}

export interface CalculatedNavigationFlow {
  nowSlotLabel: string;
  summary: string;
  steps: CalculatedFlowStep[];
  nextStep: CalculatedFlowStep;
  progress: PillarProgress;
}

export function getCalculatedNavigationFlow(
  now = new Date(),
  mode: ContentMode = 'all',
  settings?: Partial<NovaSettings>,
): CalculatedNavigationFlow {
  const plan = getUserDailyPlan();
  const progress = getTodayPillarProgress(plan, now);
  const rx = computeSmartStudyPrescription();
  const guard = previewProactiveStreakGuard();
  const patterns = getLearnedPatterns(now);
  const hour = now.getHours();
  const daySeed = hashStr(dayKey(now));

  const weakSubId = rx.weakSubjects[0]?.id ?? plan.studySubjects[daySeed % plan.studySubjects.length] ?? 'physics';
  const weakSub = SUBJECTS.find(s => s.id === weakSubId) ?? SUBJECTS[0];

  const learnChoices = LEARNING_FOCUS_OPTIONS.filter(o => plan.learningFocus.includes(o.id));
  const learnPick = learnChoices.length
    ? learnChoices[daySeed % learnChoices.length]
    : LEARNING_FOCUS_OPTIONS[0];

  const funChoices = FUN_FOCUS_OPTIONS.filter(o => plan.funFocus.includes(o.id));
  const funPick = funChoices.length
    ? funChoices[(daySeed + Math.floor(hour / 4)) % funChoices.length]
    : FUN_FOCUS_OPTIONS[0];

  const studyStep: Omit<CalculatedFlowStep, 'order'> = guard.status === 'protect-today' && hour >= 20
    ? {
      pillar: 'study',
      moduleId: 'quickquiz',
      target: 'calculated',
      name: 'Calculated Streak Quiz',
      minutes: 3,
      reason: `Urgent evening lock-in (${progress.study.leftMin}m Study left) · targets ${weakSub.short}`,
      done: progress.study.leftMin === 0,
    }
    : {
      pillar: 'study',
      moduleId: hour < 12 ? 'subjects' : 'examprep',
      target: hour < 12 ? weakSub.id : undefined,
      name: hour < 12 ? `${weakSub.name} Focus` : 'Exam Weak Radar',
      minutes: Math.max(5, Math.min(25, progress.study.leftMin || progress.study.targetMin)),
      reason: `${rx.weakSubjects[0] ? `Lowest score (${rx.weakSubjects[0].name})` : 'Allocated HSSC-II target'} · ${progress.study.doneMin}/${progress.study.targetMin}m`,
      done: progress.study.targetMin > 0 && progress.study.leftMin === 0,
    };

  const learnStep: Omit<CalculatedFlowStep, 'order'> = {
    pillar: 'learning',
    moduleId: learnPick.moduleId,
    target: learnPick.target,
    name: learnPick.label,
    minutes: Math.max(5, Math.min(20, progress.learning.leftMin || progress.learning.targetMin)),
    reason: `Your Learning pick · ${progress.learning.doneMin}/${progress.learning.targetMin}m today`,
    done: progress.learning.targetMin > 0 && progress.learning.leftMin === 0,
  };

  const funStep: Omit<CalculatedFlowStep, 'order'> = {
    pillar: 'fun',
    moduleId: funPick.moduleId,
    target: funPick.target,
    name: funPick.label,
    minutes: Math.max(5, Math.min(20, progress.fun.leftMin || progress.fun.targetMin)),
    reason: progress.study.leftMin <= 5
      ? `Earned break from your ${funPick.label} pick (${progress.fun.doneMin}/${progress.fun.targetMin}m)`
      : `Scheduled after Study (${progress.study.leftMin}m Study left first)`,
    done: progress.fun.targetMin > 0 && progress.fun.leftMin === 0,
  };

  // Order deterministically by clock hour + device state
  const lowBat = !!(patterns.lastBattery && patterns.lastBattery.pct <= 22 && !patterns.lastBattery.charging);
  let ordered: Omit<CalculatedFlowStep, 'order'>[];
  let nowSlotLabel: string;
  if (lowBat) {
    nowSlotLabel = 'Low-Battery Calculated Route';
    ordered = [
      { pillar: 'study', moduleId: 'quickquiz', target: 'calculated', name: '2m Calculated Quiz', minutes: 2, reason: `Battery ${patterns.lastBattery?.pct}% — ultra-light quiz protects streak`, done: false },
      learnStep,
      funStep,
    ];
  } else if (hour >= 5 && hour < 12) {
    nowSlotLabel = 'Morning Deep Study Window';
    ordered = [studyStep, learnStep, funStep];
  } else if (hour >= 12 && hour < 17) {
    nowSlotLabel = 'Afternoon Skill & Concept Block';
    ordered = [learnStep, studyStep, funStep];
  } else if (hour >= 17 && hour < 21) {
    nowSlotLabel = 'Evening Streak & Earned Break';
    ordered = [studyStep.done ? funStep : studyStep, learnStep, studyStep.done ? studyStep : funStep];
  } else {
    nowSlotLabel = 'Late-Night Calm Consolidation';
    ordered = [
      { pillar: 'study', moduleId: 'review', name: 'Calm SRS Review', minutes: 5, reason: 'Nighttime consolidation boosts next-day recall', done: progress.study.leftMin === 0 },
      funStep,
      learnStep,
    ];
  }

  const allowed = ordered.filter(s => isModuleAllowedInMode(s.moduleId, mode, settings));
  const finalSteps = (allowed.length ? allowed : ordered).map((s, idx) => ({ ...s, order: idx + 1 }));
  const nextStep = finalSteps.find(s => !s.done) ?? finalSteps[0];
  return {
    nowSlotLabel,
    summary: `Based on ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} & your ${progress.study.targetMin}m/${progress.learning.targetMin}m/${progress.fun.targetMin}m plan`,
    steps: finalSteps,
    nextStep,
    progress,
  };
}

// ── Calculated Daily Feed (Zero Math.random) ─────────────────────────────────

export interface CalculatedFeedItem {
  id: string;
  kind: 'Fact' | 'Quote' | 'Term';
  tag: string;
  title: string;
  body: string;
  score: number;
  whyPicked: string;
  moduleId: string;
  target?: string;
}

export function getCalculatedDailyFeed(now = new Date()): { items: CalculatedFeedItem[]; basis: string } {
  const plan = getUserDailyPlan();
  const iSnap = getInterestSnapshot();
  const rx = computeSmartStudyPrescription();
  const day = dayKey(now);
  const weakShort = rx.weakSubjects[0]?.name ?? '';
  const boostWords = [
    ...plan.studySubjects.map(id => SUBJECTS.find(s => s.id === id)?.short.toLowerCase() ?? ''),
    ...plan.learningFocus.map(l => ({ coding: 'python', hacking: 'cyber', languages: 'word', english: 'grammar' }[l])),
    weakShort.toLowerCase(),
  ].filter(Boolean);

  const scoreExtra = (text: string, tag: string) => {
    let sc = scoreItemRelevance(text, tag, iSnap);
    const low = `${text} ${tag}`.toLowerCase();
    for (const w of boostWords) {
      if (w && low.includes(w)) sc += 8;
    }
    return sc;
  };

  const dayOffset = hashStr(day);
  const pickBest = <T,>(
    arr: T[],
    kind: CalculatedFeedItem['kind'],
    getId: (x: T) => string,
    getTitle: (x: T) => string,
    getBody: (x: T) => string,
    getTag: (x: T) => string,
    moduleId: string,
    target?: string,
  ): CalculatedFeedItem => {
    // Deterministic slice so daily rotation always brings fresh high-match picks
    const sampleSize = Math.min(36, arr.length);
    const start = dayOffset % arr.length;
    let best: CalculatedFeedItem | null = null;
    for (let k = 0; k < sampleSize; k++) {
      const item = arr[(start + k * 7) % arr.length];
      const title = brandText(getTitle(item));
      const body = brandText(getBody(item));
      const tag = brandText(getTag(item));
      const base = scoreExtra(`${title} ${body}`, tag);
      const tieBreak = (hashStr(day + getId(item)) % 100) / 100;
      const totalScore = Math.round((base + tieBreak) * 10) / 10;
      const whyPicked = base >= 8
        ? `Calculated for ${iSnap.top?.short ?? tag}${weakShort ? ` + ${weakShort}` : ''}`
        : `Scheduled from your ${tag} focus`;
      if (!best || totalScore > best.score) {
        best = { id: getId(item), kind, tag, title, body, score: totalScore, whyPicked, moduleId, target };
      }
    }
    return best!;
  };

  const items: CalculatedFeedItem[] = [
    pickBest(FACTS, 'Fact', f => f.id, f => f.topic, f => f.text, f => f.topic, 'inspire', 'facts'),
    pickBest(GLOSSARY, 'Term', g => g.t, g => g.t, g => g.d, g => g.s, 'glossary'),
    pickBest(QUOTES, 'Quote', q => q.id, q => q.by, q => q.text, q => q.theme, 'inspire', 'quotes'),
  ];
  const basis = iSnap.top
    ? `Ranked by ${iSnap.top.short}${weakShort ? ` & weak ${weakShort}` : ''} (0 random picks)`
    : `Ranked by your ${plan.studySubjects.slice(0, 2).join('/')} + ${plan.learningFocus[0] ?? 'coding'} plan`;
  return { items, basis };
}

// ── Calculated Daily Quiz (Deterministic User-Centered Selection) ────────────

export interface CalculatedMcq extends Mcq {
  subject: string;
  calculatedReason: string;
}

export function buildCalculatedDailyQuiz(now = new Date(), count = 6): {
  questions: CalculatedMcq[];
  focusSummary: string;
} {
  const plan = getUserDailyPlan();
  const rx = computeSmartStudyPrescription();
  const iSnap = getInterestSnapshot();
  const day = dayKey(now);
  const seed = hashStr(day);

  const subPriority = new Map<string, { score: number; reason: string }>();
  rx.weakSubjects.forEach((w, idx) => {
    subPriority.set(w.id, { score: 40 - idx * 8, reason: `Targets weak score (${w.name})` });
  });
  plan.studySubjects.forEach((id, idx) => {
    const prev = subPriority.get(id);
    const sScore = (prev?.score ?? 0) + (20 - idx * 3);
    subPriority.set(id, { score: sScore, reason: prev?.reason ?? 'Chosen HSSC-II ICS subject' });
  });
  if (iSnap.top) {
    const topicToSub: Record<string, string> = { computing: 'cs', physics: 'physics', math: 'math', languages: 'english', faith: 'tarjuma', world: 'pakstudies' };
    const mapped = topicToSub[iSnap.top.id];
    if (mapped) {
      const prev = subPriority.get(mapped);
      subPriority.set(mapped, { score: (prev?.score ?? 0) + 14, reason: prev?.reason ?? `Matches rising interest (${iSnap.top.short})` });
    }
  }

  const orderedSubs = [...SUBJECTS]
    .map(s => ({ sub: s, prio: subPriority.get(s.id)?.score ?? 1, reason: subPriority.get(s.id)?.reason ?? 'Core ICS reinforcement' }))
    .sort((a, b) => b.prio - a.prio || a.sub.id.localeCompare(b.sub.id));

  const picked: CalculatedMcq[] = [];
  const usedQ = new Set<string>();
  const targetIcs = plan.learningFocus.includes('languages') && GK_MCQS.length ? count - 1 : count;

  let slot = 0;
  while (picked.length < targetIcs && slot < 30) {
    const bucket = orderedSubs[slot % Math.min(3, orderedSubs.length)];
    const pool = bucket.sub.mcqs;
    if (pool.length) {
      const idx = (seed + slot * 11) % pool.length;
      const q = pool[idx];
      if (!usedQ.has(q.q)) {
        usedQ.add(q.q);
        picked.push({ ...q, subject: bucket.sub.short, calculatedReason: bucket.reason });
      }
    }
    slot++;
  }

  // Add 1 learning-focused GK MCQ when user selected Languages/World focus
  if (picked.length < count && GK_MCQS.length > 0) {
    const gk = GK_MCQS[seed % GK_MCQS.length];
    picked.push({ q: gk.q, o: gk.o, a: gk.a, why: gk.why, subject: gk.cat, calculatedReason: 'Matches your Learning focus' });
  }

  const focusNames = orderedSubs.slice(0, 2).map(x => x.sub.short).join(' + ');
  return {
    questions: picked,
    focusSummary: `Calculated from ${focusNames}${rx.weakSubjects[0] ? ` (weakness focus)` : ''}`,
  };
}

// ── Calculated Daily Concepts (Graphs, Tricks & Weak Units) ──────────────────

export interface CalculatedConceptPick {
  id: string;
  subjectShort: string;
  title: string;
  subtitle: string;
  rule: string;
  moduleId: string;
  target?: string;
  reason: string;
}

export function buildCalculatedDailyConcepts(now = new Date(), count = 3): CalculatedConceptPick[] {
  const plan = getUserDailyPlan();
  const rx = computeSmartStudyPrescription();
  const day = dayKey(now);
  const seed = hashStr(day);

  const preferredSubIds = new Set<string>([
    ...rx.weakSubjects.slice(0, 2).map(w => w.id),
    ...plan.studySubjects,
  ]);

  const scoredGraphs = CHAPTER_GRAPHS.map((g, idx) => {
    const isWeak = rx.weakSubjects.some(w => w.id === g.subjectId);
    const isPreferred = preferredSubIds.has(g.subjectId);
    const score = (isWeak ? 30 : 0) + (isPreferred ? 15 : 0) + ((seed + idx * 5) % 10);
    return {
      score,
      item: {
        id: g.id,
        subjectShort: g.subjectId.toUpperCase(),
        title: g.title,
        subtitle: `${g.chapter} · ${g.subtitle}`,
        rule: g.ruleBox,
        moduleId: 'graphexplainer',
        target: g.id,
        reason: isWeak ? `Boosts weak subject (${g.subjectId.toUpperCase()})` : `Aligned with ${g.subjectId.toUpperCase()} study plan`,
      } as CalculatedConceptPick,
    };
  }).sort((a, b) => b.score - a.score || a.item.id.localeCompare(b.item.id));

  const out: CalculatedConceptPick[] = scoredGraphs.slice(0, Math.max(1, count - 1)).map(x => x.item);

  // Add 1 calculated Formula Memory Technique
  if (FORMULA_TECHNIQUES.length > 0 && out.length < count) {
    const tech = FORMULA_TECHNIQUES[seed % FORMULA_TECHNIQUES.length];
    out.push({
      id: tech.id,
      subjectShort: tech.subject,
      title: tech.title,
      subtitle: `${tech.subject} Memory Trick`,
      rule: tech.pattern || tech.howItWorks,
      moduleId: 'formulas',
      target: 'tricks',
      reason: `Paired recall hook (${tech.subject})`,
    });
  }
  return out;
}

// ── Situational Home Screen / App Icon Engine ────────────────────────────────

export interface SituationalAppIcon {
  id: 'streak-danger' | 'streak-broken' | 'low-battery' | 'calm-night' | 'fun-arena' | 'learning-lab' | 'study-blitz' | 'royal-streak';
  label: string;
  shortTag: string;
  emotion: EmoteId;
  gradient: string;
  reason: string;
  moduleId: string;
  target?: string;
}

export function getSituationalAppIcon(now = new Date(), activeRoute = 'home'): SituationalAppIcon {
  const guard = previewProactiveStreakGuard();
  const patterns = getLearnedPatterns(now);
  const hour = now.getHours();
  const bat = patterns.lastBattery;
  const flow = getCalculatedNavigationFlow(now);

  if (guard.status === 'broken') {
    return {
      id: 'streak-broken',
      label: brandText('NOVA · Rebuild'),
      shortTag: 'Streak Broken',
      emotion: 'heartbroken',
      gradient: 'from-rose-600 via-red-500 to-orange-500',
      reason: 'Streak cracked — 1 short round restarts your run',
      moduleId: 'quickquiz',
      target: 'calculated',
    };
  }
  if (guard.status === 'protect-today' && hour >= 20) {
    return {
      id: 'streak-danger',
      label: brandText('NOVA · Save Streak'),
      shortTag: 'Streak Alert',
      emotion: 'panicked',
      gradient: 'from-amber-500 via-orange-600 to-rose-600',
      reason: 'Streak needs XP tonight before midnight',
      moduleId: 'quickquiz',
      target: 'calculated',
    };
  }
  if (bat && bat.pct <= 20 && !bat.charging) {
    return {
      id: 'low-battery',
      label: brandText('NOVA · Eco Mode'),
      shortTag: `${bat.pct}% Eco`,
      emotion: bat.pct <= 12 ? 'sick' : 'sleepy',
      gradient: 'from-emerald-600 via-teal-600 to-slate-700',
      reason: `Battery at ${bat.pct}% — Eco Micro Sprint active`,
      moduleId: 'quickquiz',
      target: 'calculated',
    };
  }
  if (hour >= 22 || hour < 5 || activeRoute === 'media' || activeRoute === 'quran') {
    return {
      id: 'calm-night',
      label: brandText('NOVA · Calm'),
      shortTag: activeRoute === 'media' ? 'Listening' : 'Night Mode',
      emotion: hour >= 23 || hour < 5 ? 'sleepy' : 'relaxed',
      gradient: 'from-indigo-600 via-violet-700 to-slate-800',
      reason: activeRoute === 'media' ? 'Audio & focus flow mode' : 'Calm night wind-down icon',
      moduleId: flow.nextStep.moduleId,
      target: flow.nextStep.target,
    };
  }
  if (moduleCategory(activeRoute) === 'fun' || (flow.nextStep.pillar === 'fun' && flow.progress.study.leftMin === 0)) {
    return {
      id: 'fun-arena',
      label: brandText('NOVA · Play'),
      shortTag: 'Game / Fun',
      emotion: activeRoute === 'chess' ? 'smug' : 'laughing',
      gradient: 'from-fuchsia-500 via-purple-600 to-cyan-500',
      reason: activeRoute === 'chess' ? 'Chess tactics mode' : 'Earned Fun & Play break',
      moduleId: flow.nextStep.moduleId,
      target: flow.nextStep.target,
    };
  }
  if (moduleCategory(activeRoute) === 'learning' || flow.nextStep.pillar === 'learning') {
    return {
      id: 'learning-lab',
      label: brandText('NOVA · Build'),
      shortTag: 'Skill Lab',
      emotion: 'deep_thinking',
      gradient: 'from-cyan-500 via-blue-600 to-indigo-600',
      reason: `${flow.nextStep.name} focus window`,
      moduleId: flow.nextStep.moduleId,
      target: flow.nextStep.target,
    };
  }
  if (guard.streak >= 7 && guard.status === 'safe') {
    return {
      id: 'royal-streak',
      label: brandText(`NOVA · ${guard.streak}d`),
      shortTag: `${guard.streak}-Day Crown`,
      emotion: 'proud',
      gradient: 'from-amber-400 via-orange-500 to-violet-600',
      reason: `${guard.streak}-day streak active & locked in today`,
      moduleId: flow.nextStep.moduleId,
      target: flow.nextStep.target,
    };
  }
  return {
    id: 'study-blitz',
    label: brandText('NOVA · Study'),
    shortTag: 'ICS Blitz',
    emotion: 'determined',
    gradient: 'from-violet-600 via-indigo-600 to-cyan-500',
    reason: flow.nextStep.reason,
    moduleId: flow.nextStep.moduleId,
    target: flow.nextStep.target,
  };
}

let lastFaviconEmotion = '';

/** Updates the WebView/browser document icon & apple-touch-icon dynamically from NOVA's current situation. */
export function syncDynamicAppIcon(now = new Date(), activeRoute = 'home'): SituationalAppIcon {
  const icon = getSituationalAppIcon(now, activeRoute);
  if (typeof document === 'undefined') return icon;
  try {
    if (icon.emotion !== lastFaviconEmotion) {
      lastFaviconEmotion = icon.emotion;
      const meta = getMascotEmotionMeta(icon.emotion);
      const fav = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
      const apple = document.querySelector<HTMLLinkElement>('link[rel="apple-touch-icon"]');
      if (fav && meta?.src) fav.href = meta.src;
      if (apple && meta?.src) apple.href = meta.src;
    }
    const w = window as unknown as {
      Android?: { setLauncherIconMode?: (id: string) => void };
      NovaNative?: { updateLauncherIcon?: (id: string, label: string) => void };
    };
    w.Android?.setLauncherIconMode?.(icon.id);
    w.NovaNative?.updateLauncherIcon?.(icon.id, icon.label);
  } catch { /* ignore in restricted environments */ }
  return icon;
}
