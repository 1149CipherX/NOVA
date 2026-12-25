import { useDailyLogo } from '@/lib/dailyLogo';
import { Trophy, Brain, ArrowRight, BarChart2, BookOpen, BookOpenCheck, Crown, Download, Flame, Globe, Layers, Lightbulb, MoonStar, Network, QrCode, ScanSearch, Sparkles, TerminalSquare, Timer, Wrench, Settings2, CalendarClock, ShieldCheck, FunctionSquare, Compass, Zap, Globe2, Link2, Target, AlertTriangle, Gamepad2, Dices, Music, Sigma, Atom, Code2, BookOpenText, Palette, Lock, Sliders, BarChart3, TrendingUp, Shuffle } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { applySettings, getSettings, lsGet, saveSettings, storageQuotaStatus, type ExamSeasonMode } from '@/lib/storage';
import { useBrand } from '@/lib/brand';
import { SUBJECTS } from '@/data/subjects/study';
import { PUZZLE_COUNT } from '@/lib/chess';
import { LEARNING_PATHS } from '@/data/knowledge/learningPaths';
import { dueCards, type SrsCard } from '@/lib/srs';
import {
  activateExamSeasonMode, checkExamLifecycleAlerts, currentExamYear,
  EXAM_PHASE_BY_ID, EXAM_PHASE_LIST, findNextPaper, openInAppWebSearch, sendStudyUpdateToOthers,
} from '@/lib/examModes';
import { computeSmartStudyPrescription } from '@/lib/studyIntelligence';
import { computeUsageInsights, formatDurationShort } from '@/lib/usageTracker';
import { getInterestSnapshot, type InterestTopicId } from '@/lib/interestEngine';
import { getStreakSaverAction, pickNovaChallenge, previewProactiveStreakGuard } from '@/lib/novaEngine';
import { getRetentionSnapshot } from '@/lib/activityBrain';
import { enableProactiveRetentionAlerts, getSmartNudgePrefs } from '@/lib/reminders';
import { getMascotMood, type MascotEmotion } from '@/lib/mascotEngine';
import {
  buildCalculatedDailyConcepts,
  buildCalculatedDailyQuiz,
  getCalculatedDailyFeed,
  getCalculatedNavigationFlow,
  getSituationalAppIcon,
} from '@/lib/dailyCurator';
import { MascotMoodChip, MascotMoodTray, NovaMascot } from '@/components/NovaMascot';
import {
  applyCelebrationColors,
  dismissCelebrationBanner,
  fetchCelebrationOnlineData,
  getActiveCelebration,
  type CelebrationOnlineData,
} from '@/lib/celebrations';
import { playCelebrationMelody, sfx } from '@/lib/sfx';
import { openExternalUrl } from '@/lib/androidBridge';
import { isOnlineNow } from '@/lib/netClient';
import { searchYouTubeCatalog } from '@/lib/ytSearch';
import { ytMusic } from '@/lib/ytMusicPlayer';
import { DotMatrixReveal, MorphIcon } from '@/components/SkillsUI';
import { cn } from '@/utils/cn';
import { FACTS, QUOTES, SAVED_KEY } from '@/data/knowledge/dailyInspire';
import { getStreak, todayXp } from '@/lib/xp';
import { dayKey, daysUntil, fmtBytes, timeAgo, toast } from '@/lib/utils';
import { isModuleAllowedInMode, moduleById, MODULES, NOVA_PILLARS, PURPOSE_GROUPS } from './registry';
import { Btn, Chip, Section, useLocalState, type ModuleProps } from '@/components/ui';
import { OnboardingCard } from '@/components/OnboardingModal';
import { FeatureStudio, RetentionPrompts } from '@/components/FeatureStudio';
import DailyInspire from './DailyInspire';
import DailyBriefing from './DailyBriefing';
import DailyBrief from './DailyBrief';

interface LastOpen { id: string; target?: string; at: string }
interface HomeQuestRecord { score: number; total: number }
interface HomePathProgress { completedSteps: number[]; passed: boolean }

const TOPIC_GRAPH_ICONS: Record<InterestTopicId, typeof Sparkles> = {
  computing: Code2,
  physics: Atom,
  math: Sigma,
  world: Globe,
  languages: BookOpen,
  cyber: ShieldCheck,
  faith: MoonStar,
};

const HERO_LINES = {
  all: [
    { eyebrow: 'everything you need', title: 'Nothing you don’t.', sub: 'offline-first learning · optional online features' },
    { eyebrow: 'BUILT FOR CLARITY', title: 'Learn faster. Stay ready.', sub: 'everything you need, nothing you don’t' },
    { eyebrow: 'OFFLINE SUPER-APP', title: 'Your pocket study lab.', sub: '7 ICS vaults · tools · zero tracking' },
    { eyebrow: 'STEADY PROGRESS', title: 'Show up every day.', sub: 'small daily sessions compound into mastery' },
  ],
  study: [
    { eyebrow: 'STUDY MODE', title: 'ICS Focus Active.', sub: 'study material only' },
    { eyebrow: 'BOARD READINESS', title: 'Deep revision mode.', sub: 'distractions hidden · syllabus SLOs ahead' },
    { eyebrow: 'CONCEPT MASTERY', title: 'Read, test & retain.', sub: 'visual guides · flashcards · exam simulator' },
  ],
  tools: [
    { eyebrow: 'TOOLS WORKBENCH', title: 'Utilities, code & network.', sub: 'Offline developer, math, Wi-Fi/LAN & document tools.' },
    { eyebrow: 'BUILT FOR BUILDERS', title: 'Measure, convert & ship.', sub: '26 utilities · Python lab · local network diagnostics' },
  ],
  entertainment: [
    { eyebrow: 'ENTERTAINMENT', title: 'Games, music & leisure.', sub: 'Study sections hidden. Arroxy, Media, Games & Web ready.' },
    { eyebrow: 'RECHARGE MODE', title: 'Play, listen & unwind.', sub: 'Offline arcade, chess puzzles, Ludo & saved media bar' },
  ],
} as const;

export default function Home({ onNavigate }: ModuleProps) {
  const b = useBrand();
  const { src: emblemUrl } = useDailyLogo();
  const total = useLocalState('nova_xp_total', 0)[0];
  const cards = useLocalState<SrsCard[]>('nova_srs_cards', [])[0];
  const last = useLocalState<LastOpen[]>('nova_last_open', [])[0];
  const questHistory = useLocalState<Record<string, HomeQuestRecord>>('nova_daily_quest_history', {})[0];
  const pathProgress = useLocalState<Record<string, HomePathProgress>>('nova_learning_paths', {})[0];
  const examResults = useLocalState<{ subject?: string; pct?: number; date?: string }[]>('nova_exam_result', [])[0];
  const examMistakes = useLocalState<{ subject?: string; topic?: string }[]>('nova_examprep_mistakes', [])[0];
  const health = useLocalState<{ week: string; pushups: number; squats: number; water: number; sleep: number; steps: number }>('nova_health_progress', { week: '', pushups: 0, squats: 0, water: 0, sleep: 0, steps: 0 })[0];
  const goals = useLocalState('nova_health_goals', { pushups: 100, squats: 120, water: 56, sleep: 56, steps: 42000 })[0];
  const favs = useLocalState<string[]>('nova_favs', [])[0];
  const freq = useLocalState<Record<string, number>>('nova_freq', {})[0];
  const [settings, setSettings] = useState(getSettings);
  const [quota, setQuota] = useState(storageQuotaStatus);
  const [heroLineIdx, setHeroLineIdx] = useState(0);
  const [challengeShift, setChallengeShift] = useState(0);
  const [missionShift, setMissionShift] = useState(0);
  const [showMoodTray, setShowMoodTray] = useState(false);
  const [previewEmotion, setPreviewEmotion] = useState<MascotEmotion | null>(null);
  const [brainTick, setBrainTick] = useState(0);
  const [nudgePrefsTick, setNudgePrefsTick] = useState(0);
  const [showFlowSteps, setShowFlowSteps] = useState(false);
  const [userPlan] = useLocalState('nova_user_plan', null);
  const [celebDismissed, setCelebDismissed] = useState(false);
  const [celebExpanded, setCelebExpanded] = useState(false);
  const [celebOnline, setCelebOnline] = useState<CelebrationOnlineData | null>(null);
  const [celebLoading, setCelebLoading] = useState(false);
  const [celebPlayingUrl, setCelebPlayingUrl] = useState('');
  const activeCelebration = settings.experimental?.celebrationBanner !== false && !celebDismissed ? getActiveCelebration() : null;
  const activeCelebrationId = activeCelebration?.id ?? '';

  useEffect(() => {
    if (activeCelebration && settings.celebrationAuraAuto !== false) {
      applyCelebrationColors(activeCelebration);
    } else {
      applyCelebrationColors(null);
      applySettings(getSettings());
    }
    return () => {
      applyCelebrationColors(null);
      applySettings(getSettings());
    };
  }, [activeCelebrationId, settings.celebrationAuraAuto]);

  useEffect(() => {
    if (!celebExpanded || !activeCelebration || celebOnline || celebLoading || !isOnlineNow()) return;
    let alive = true;
    setCelebLoading(true);
    void fetchCelebrationOnlineData(activeCelebration).then(data => {
      if (!alive) return;
      setCelebOnline(data);
      setCelebLoading(false);
    }).catch(() => {
      if (alive) setCelebLoading(false);
    });
    return () => { alive = false; };
  }, [celebExpanded, activeCelebrationId]);
  useLocalState('nova_activity_signals', {});
  useLocalState('nova_exploration', {});
  useLocalState('nova_streak_guard', {});
  const [showOnboarding, setShowOnboarding] = useState(() => !lsGet<boolean>('nova_onboarding_done', false));
  useEffect(() => {
    let t: number | undefined;
    const syncSettings = () => { setSettings(getSettings()); setQuota(storageQuotaStatus()); setShowOnboarding(!lsGet<boolean>('nova_onboarding_done', false)); };
    const syncQuota = () => {
      if (t) window.clearTimeout(t);
      t = window.setTimeout(() => setQuota(storageQuotaStatus()), 350);
    };
    const syncBrain = () => setBrainTick(x => x + 1);
    window.addEventListener('nova:settings', syncSettings);
    window.addEventListener('nova:ls', syncQuota);
    window.addEventListener('nova:battery', syncBrain);
    return () => {
      if (t) window.clearTimeout(t);
      window.removeEventListener('nova:settings', syncSettings);
      window.removeEventListener('nova:ls', syncQuota);
      window.removeEventListener('nova:battery', syncBrain);
    };
  }, []);
  const streak = getStreak();
  const due = useMemo(() => dueCards(cards).length, [cards]);
  const examDays = daysUntil(settings.examDate);
  const todayQuest = questHistory[dayKey()];
  const smartPrescription = useMemo(
    () => (settings.experimental?.smartWeakRadar !== false ? computeSmartStudyPrescription() : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [examResults, examMistakes, cards, settings.examDate, settings.experimental?.smartWeakRadar],
  );
  const usageAndInterest = useMemo(() => {
    if (settings.experimental?.adaptiveHomeFeed === false) return null;
    const insights = computeUsageInsights(settings.contentMode, settings);
    const savedIds = lsGet<string[]>(SAVED_KEY, []);
    const savedThemes = [
      ...QUOTES.filter(q => savedIds.includes(q.id)).map(q => q.theme),
      ...FACTS.filter(f => savedIds.includes(f.id)).map(f => f.topic),
    ];
    return { insights, iSnap: getInterestSnapshot(savedThemes) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings, last, freq, favs]);
  const challengeData = useMemo(() => {
    if (settings.experimental?.novaChallenges === false) return null;
    return {
      guard: previewProactiveStreakGuard(),
      candidates: Array.from({ length: 14 }, (_, offset) => pickNovaChallenge(challengeShift + offset)),
    };
  }, [challengeShift, settings.experimental?.novaChallenges]);
  const companionData = useMemo(() => {
    if (settings.experimental?.novaMascot === false || settings.purposeLock) return null;
    try {
      const guard = previewProactiveStreakGuard();
      const retention = getRetentionSnapshot(settings.contentMode, settings, new Date(), missionShift);
      const battery = retention.patterns.lastBattery;
      const mood = getMascotMood({
        name: settings.name,
        streakCount: guard.streak,
        streakStatus: guard.status,
        risk: retention.patterns.risk,
        daysSinceLastActive: retention.patterns.daysSinceLastActive,
        batteryPct: battery?.pct ?? null,
        charging: battery?.charging ?? false,
        batteryInsight: retention.patterns.batteryInsight,
        returnWindowLabel: retention.patterns.nextBestWindow.label,
        missionDone: retention.missionDoneToday,
        missionName: retention.mission.name,
        isFirstRun: showOnboarding,
      });
      const streakSaver = getStreakSaverAction(settings.contentMode, settings);
      const prefs = getSmartNudgePrefs();
      const alertsArmed = !!(prefs['streak-guard']?.enabled && prefs['discovery-mission']?.enabled);
      return { mood, guard, retention, streakSaver, alertsArmed };
    } catch {
      return null;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings, total, last, showOnboarding, missionShift, brainTick, nudgePrefsTick, b]);

  const curatorData = useMemo(() => {
    try {
      const now = new Date();
      const flow = getCalculatedNavigationFlow(now, settings.contentMode, settings);
      const feed = getCalculatedDailyFeed(now);
      const quiz = buildCalculatedDailyQuiz(now, 6);
      const concepts = buildCalculatedDailyConcepts(now, 3);
      const appIcon = getSituationalAppIcon(now, 'home');
      return { flow, feed, quiz, concepts, appIcon };
    } catch {
      return null;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings, total, last, showOnboarding, brainTick, userPlan]);
  const nextPath = useMemo(() => LEARNING_PATHS.find(path => !pathProgress[path.id]?.passed), [pathProgress]);
  const nextPathProgress = nextPath ? pathProgress[nextPath.id] : undefined;
  const nextStepIndex = nextPath ? nextPath.steps.findIndex((_, index) => !(nextPathProgress?.completedSteps ?? []).includes(index)) : -1;
  const nextStep = nextPath && nextStepIndex >= 0 ? nextPath.steps[nextStepIndex] : undefined;
  const weakRadar = useMemo(() => {
    const scoreBySub = new Map<string, { sum: number; n: number; misses: number }>();
    for (const r of examResults) {
      if (!r?.subject || typeof r.pct !== 'number') continue;
      const cur = scoreBySub.get(r.subject) ?? { sum: 0, n: 0, misses: 0 };
      cur.sum += r.pct;
      cur.n += 1;
      scoreBySub.set(r.subject, cur);
    }
    for (const m of examMistakes) {
      if (!m?.subject) continue;
      const cur = scoreBySub.get(m.subject) ?? { sum: 0, n: 0, misses: 0 };
      cur.misses += 1;
      scoreBySub.set(m.subject, cur);
    }
    return [...scoreBySub.entries()]
      .map(([sub, s]) => ({
        sub,
        avg: s.n ? Math.round(s.sum / s.n) : null,
        misses: s.misses,
        priority: (s.n ? 100 - s.sum / s.n : 20) + s.misses * 8,
      }))
      .filter(x => (x.avg !== null && x.avg < 75) || x.misses > 0)
      .sort((a, b) => b.priority - a.priority)
      .slice(0, 3);
  }, [examResults, examMistakes]);
  void total;

  const mode = settings.contentMode;
  const isVisible = (id: string) => isModuleAllowedInMode(id, mode, settings);
  const purposeSpec = settings.purposeLock ? PURPOSE_GROUPS[settings.purposeLock] : null;
  const quick: { id: string; label: string; icon: typeof Layers; note?: string }[] = (
    purposeSpec
      ? MODULES.filter(m => m.id !== 'home' && m.id !== 'more' && m.id !== 'settings' && purposeSpec.moduleIds.has(m.id))
        .slice(0, 9)
        .map(m => ({ id: m.id, label: m.name.replace(/ Gallery| Offline| Arena| Grandmaster/g, ''), icon: m.icon }))
      : mode === 'entertainment'
        ? [
          { id: 'arcade', label: 'Arcade · 17', icon: Gamepad2 },
          { id: 'chess', label: 'Chess', icon: Crown },
          { id: 'ludo', label: 'Ludo Star', icon: Dices },
          { id: 'arroxy', label: 'YT Download', icon: Download },
          { id: 'media', label: 'Media Player', icon: Music },
          { id: 'worlddesk', label: 'World Desk', icon: Globe2 },
          { id: 'browser', label: 'Browser', icon: Link2 },
          { id: 'earth', label: 'Live Earth', icon: Globe },
        ]
        : mode === 'tools'
          ? [
            { id: 'toolbox', label: 'Toolbox · 29', icon: Wrench },
            { id: 'network', label: 'Network & Wi-Fi', icon: Network },
            { id: 'pythonlab', label: 'Python Lab', icon: Code2 },
            { id: 'terminal', label: 'Terminal', icon: TerminalSquare },
            { id: 'qr', label: 'QR Studio', icon: QrCode },
            { id: 'image', label: 'Image EXIF', icon: ScanSearch },
            { id: 'docs', label: 'Doc & Urdu', icon: BookOpenText },
            { id: 'cyber', label: 'Cyber Sandbox', icon: ShieldCheck },
          ]
          : mode === 'study'
            ? [
              { id: 'review', label: 'Review', icon: Layers, note: due > 0 ? `${due} due` : 'all clear' },
              { id: 'subjects', label: 'Subjects', icon: BookOpen, note: `${SUBJECTS.length} ICS` },
              { id: 'exam', label: 'Exam Hall', icon: Timer },
              { id: 'formulas', label: 'Formulas', icon: FunctionSquare },
              { id: 'brainteasers', label: 'Riddles', icon: Brain },
              { id: 'psych', label: 'Psych Lab', icon: Sparkles },
              { id: 'mathlab', label: 'Math Lab', icon: Sigma },
              { id: 'physicslab', label: 'Physics Lab', icon: Atom },
              { id: 'pythonlab', label: 'Python Lab', icon: Code2 },
            ]
            : ([
              { id: 'review', label: 'Review', icon: Layers, note: due > 0 ? `${due} due` : 'all clear' },
              { id: 'exam', label: 'Exam Hall', icon: Timer },
              { id: 'chess', label: 'Chess', icon: Crown },
              { id: 'quran', label: 'Quran', icon: MoonStar },
              { id: 'system', label: 'Pomodoro', icon: Settings2 },
              { id: 'toolbox', label: 'Toolbox', icon: Wrench },
              { id: 'worlddesk', label: 'World Desk', icon: Globe2 },
              { id: 'browser', label: 'Browser', icon: Link2 },
              { id: 'cyber', label: 'Cyber Hub', icon: ShieldCheck },
            ] as { id: string; label: string; icon: typeof Layers; note?: string }[])
  ).filter(q => isVisible(q.id));
  const recent = last.filter(l => l.id !== 'home' && isVisible(l.id)).slice(0, 3);
  const targetLabel = (target?: string) => target ? ({ daily: 'Daily challenge', arena: 'Formula arena', reminders: 'Reminders', new: 'New item' }[target] ?? target.replace(/[-_]+/g, ' ').replace(/\b\w/g, ch => ch.toUpperCase())) : '';

  const dockTiles = [
    { label: 'Themes', icon: Palette, tint: 'from-violet-500 to-fuchsia-500', go: ['settings', 'theme'] as [string, string?] },
    { label: 'Backup', icon: ShieldCheck, tint: 'from-emerald-500 to-teal-500', go: ['settings', 'backup'] as [string, string?] },
    ...(isVisible('arroxy')
      ? [{ label: 'YT Video/MP3', icon: Download, tint: 'from-rose-500 to-orange-500', go: ['arroxy', undefined] as [string, string?] }]
      : isVisible('examprep')
        ? [{ label: 'Exam Date', icon: CalendarClock, tint: 'from-amber-500 to-orange-500', go: ['examprep', undefined] as [string, string?] }]
        : []),
    { label: 'App Lock', icon: Lock, tint: 'from-cyan-500 to-blue-500', go: ['settings', 'applock'] as [string, string?] },
    ...(!purposeSpec
      ? [{ label: 'Modes', icon: Sliders, tint: 'from-indigo-500 to-purple-500', go: ['settings', 'modes'] as [string, string?] }]
      : [{ label: 'Directory', icon: BarChart3, tint: 'from-indigo-500 to-purple-500', go: ['more', undefined] as [string, string?] }]),
  ];

  return (
    <div className="anim-fade px-3 pb-6 pt-2">
      {showOnboarding && <OnboardingCard onDone={() => setShowOnboarding(false)} onNavigate={onNavigate} />}

      {activeCelebration && (
        <div
          className="bento-hero anim-rise relative mb-3 overflow-hidden p-3.5"
          style={{
            borderColor: `${activeCelebration.accentA}80`,
            boxShadow: `0 16px 36px -18px ${activeCelebration.accentA}90`,
            background: `linear-gradient(135deg, ${activeCelebration.accentA}2e, ${activeCelebration.accentB}22 52%, ${activeCelebration.accentC}1a, var(--surface))`,
          }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full opacity-40 blur-2xl"
            style={{ background: activeCelebration.accentA }}
          />
          <div className="relative flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <p className="micro flex items-center gap-1.5 font-bold" style={{ color: activeCelebration.accentA }}>
                <span>{activeCelebration.emoji}</span>
                <span>{activeCelebration.badge}</span>
              </p>
              <p className="mt-0.5 text-[14px] font-bold leading-snug">{activeCelebration.greeting}</p>
              <p className="mt-0.5 text-[10px] leading-relaxed text-[var(--muted)]">{activeCelebration.subline}</p>
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/25 px-2 py-0.5 text-[8.5px] font-semibold">
                  <span className="h-2 w-2 rounded-full" style={{ background: activeCelebration.accentA }} />
                  <span className="h-2 w-2 rounded-full" style={{ background: activeCelebration.accentB }} />
                  <span className="h-2 w-2 rounded-full" style={{ background: activeCelebration.accentC }} />
                  Event Colors
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const nextAura = settings.celebrationAuraAuto === false;
                    const updated = { ...settings, celebrationAuraAuto: nextAura };
                    saveSettings(updated);
                    setSettings(updated);
                    sfx('toggle', true);
                    toast(nextAura ? 'Event colors applied across NOVA' : 'Restored default theme colors');
                  }}
                  className="rounded-full border border-white/15 bg-black/25 px-2 py-0.5 text-[8.5px] font-bold text-[var(--ink)] hover:border-white/30"
                >
                  {settings.celebrationAuraAuto !== false ? '🎨 Aura On' : 'Apply Day Colors'}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    setCelebExpanded(true);
                    playCelebrationMelody(activeCelebration.melodyKind);
                    if (!isOnlineNow()) {
                      toast('Played festive chime', { body: 'Go online to stream live celebration music.' });
                      return;
                    }
                    const res = await searchYouTubeCatalog(activeCelebration.onlineMusicQuery, 'music').catch(() => ({ results: [] }));
                    const items = res.results ?? [];
                    const top = items.find(i => i.kind === 'video') || items[0];
                    if (top) {
                      ytMusic.playPlaylist({
                        id: top.id,
                        kind: top.kind === 'playlist' ? 'playlist' : 'video',
                        title: top.title,
                        author: top.author || activeCelebration.title,
                        vibe: `${activeCelebration.emoji} ${activeCelebration.title}`,
                        url: top.url,
                      });
                      toast(`${activeCelebration.emoji} Playing online music`, { body: top.title });
                    }
                  }}
                  className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/25 px-2 py-0.5 text-[8.5px] font-bold text-[var(--ink)] hover:border-white/30"
                >
                  <Music size={10} /> Play Celebration Music
                </button>
              </div>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1">
              <button
                type="button"
                onClick={() => {
                  playCelebrationMelody(activeCelebration.melodyKind);
                  window.dispatchEvent(new CustomEvent('nova:confetti', { detail: { colors: activeCelebration.confettiColors } }));
                  setCelebExpanded(v => !v);
                  toast(`${activeCelebration.emoji} ${activeCelebration.title}`, { body: activeCelebration.greeting, mascot: activeCelebration.mascotEmotion });
                }}
                className="rounded-lg px-2.5 py-1.5 text-[10px] font-bold text-white shadow"
                style={{ background: `linear-gradient(135deg, ${activeCelebration.accentA}, ${activeCelebration.accentB})` }}
              >
                Celebrate ✦
              </button>
              <button
                type="button"
                onClick={() => {
                  const n = new Date();
                  const stamp = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`;
                  dismissCelebrationBanner(stamp);
                  setCelebDismissed(true);
                }}
                className="text-[9px] font-semibold text-[var(--muted)]"
              >
                Dismiss
              </button>
            </div>
          </div>

          {celebExpanded && (
            <div className="relative mt-2.5 space-y-2 rounded-xl border border-white/15 bg-black/25 p-2.5 text-[10px]">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold" style={{ color: activeCelebration.accentA }}>
                  {activeCelebration.emoji} Online Celebration Spotlight
                </span>
                <button type="button" onClick={() => onNavigate('customize')} className="text-[9px] font-semibold text-[var(--accent-2)]">
                  Birthday / Day Settings →
                </button>
              </div>
              {!isOnlineNow() ? (
                <p className="text-[var(--muted)]">Offline chime active — connect to internet for live Wikipedia heritage card &amp; Archive.org / YouTube celebration streams.</p>
              ) : celebLoading ? (
                <p className="text-[var(--muted)]">Loading online greeting story &amp; festive music…</p>
              ) : (
                <>
                  {celebOnline?.wikiSummary && (
                    <div className="flex gap-2">
                      {celebOnline.wikiThumb && <img src={celebOnline.wikiThumb} alt="" className="h-12 w-12 shrink-0 rounded-lg object-cover" />}
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-3 leading-relaxed text-[var(--muted)]">{celebOnline.wikiSummary}</p>
                        {celebOnline.wikiUrl && (
                          <button type="button" onClick={() => void openExternalUrl(celebOnline.wikiUrl!)} className="mt-1 inline-flex items-center gap-1 text-[9px] font-bold text-[var(--accent-2)]">
                            <Link2 size={10} /> Read more on Wikipedia
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                  {celebOnline?.audioUrl && (
                    <div className="rounded-lg border border-white/10 bg-black/30 p-2">
                      <p className="truncate font-semibold">{celebOnline.audioTitle || `${activeCelebration.title} Audio`}</p>
                      <p className="mb-1 text-[8.5px] text-[var(--muted)]">{celebOnline.audioCreator || 'Internet Archive · Public Domain'}</p>
                      <audio
                        controls
                        src={celebOnline.audioUrl}
                        autoPlay={celebPlayingUrl === celebOnline.audioUrl}
                        onPlay={() => setCelebPlayingUrl(celebOnline.audioUrl!)}
                        className="h-8 w-full"
                      />
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      )}

      {/* Graphical Quick Dock — strictly visible/core items only */}
      <div className={`mb-3 grid gap-1.5 ${dockTiles.length >= 5 ? 'grid-cols-5' : 'grid-cols-4'}`} role="navigation" aria-label="Graphical quick controls">
        {dockTiles.map(tile => (
          <button
            key={tile.label}
            type="button"
            onClick={() => onNavigate(tile.go[0], tile.go[1])}
            aria-label={tile.label}
            className="bento bento-tile flex flex-col items-center gap-1 py-2 px-1"
          >
            <span className={`grid h-8 w-8 place-items-center rounded-xl bg-gradient-to-br ${tile.tint} text-white shadow-md`}>
              <tile.icon size={15} />
            </span>
            <span className="truncate w-full text-center text-[8.5px] font-bold text-[var(--muted)]">{tile.label}</span>
          </button>
        ))}
      </div>

      {!purposeSpec && !showOnboarding && <RetentionPrompts onNavigate={onNavigate} />}

      {!purposeSpec && mode === 'all' && (
        <Section title="Your Features · Pick What You Use" right={<span className="text-[8.5px] font-semibold text-[var(--muted)]">Level unlocks by XP</span>}>
          <div className="bento p-3" data-testid="home-feature-studio">
            <FeatureStudio compact />
          </div>
        </Section>
      )}

      {/* Hero */}
      {purposeSpec && !['studies', 'entertainment', 'tools'].includes(purposeSpec.id) ? (
        <div className="bento-hero anim-rise mb-3 p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="micro mb-1 text-[var(--accent-2)]">{b('NOVA ✦')} · {purposeSpec.shortName}</p>
              <h1 className="text-[21px] leading-tight">{purposeSpec.name}</h1>
              <p className="mt-1 text-[11px] text-[var(--muted)]">{purposeSpec.tagline}</p>
            </div>
            <Compass size={26} className="shrink-0 text-[var(--accent-2)]" />
          </div>
        </div>
      ) : mode === 'entertainment' ? (
        <div className="bento-hero anim-rise mb-3 p-4">
          {(() => {
            const h = HERO_LINES.entertainment[heroLineIdx % HERO_LINES.entertainment.length];
            return (
              <div className="flex items-start justify-between gap-2">
                <button type="button" onClick={() => setHeroLineIdx(i => i + 1)} className="text-left" aria-label="Cycle hero tagline">
                  <p className="micro mb-1 text-[var(--accent-2)]">{b('NOVA ✦')} · {h.eyebrow}</p>
                  <h1 className="text-[22px] leading-tight">{h.title}</h1>
                  <p className="mt-1 text-[11px] text-[var(--muted)]">{h.sub}</p>
                </button>
                <Gamepad2 size={28} className="shrink-0 text-[var(--accent-2)]" />
              </div>
            );
          })()}
          <div className="mt-3 grid grid-cols-3 gap-2">
            <button onClick={() => onNavigate('arcade')} className="bento bento-tile p-2 text-left">
              <p className="text-[16px] font-bold tabular">17</p>
              <p className="text-[8px] font-semibold uppercase tracking-[.1em] text-[var(--muted)]">arcade games</p>
            </button>
            <button onClick={() => onNavigate('chess', 'puzzles')} className="bento bento-tile p-2 text-left">
              <p className="text-[16px] font-bold tabular">{PUZZLE_COUNT}</p>
              <p className="text-[8px] font-semibold uppercase tracking-[.1em] text-[var(--muted)]">chess puzzles</p>
            </button>
            <button onClick={() => onNavigate('ludo')} className="bento bento-tile p-2 text-left">
              <p className="text-[16px] font-bold tabular">2–4p</p>
              <p className="text-[8px] font-semibold uppercase tracking-[.1em] text-[var(--muted)]">ludo &amp; bots</p>
            </button>
          </div>
        </div>
      ) : mode === 'tools' ? (
        <div className="bento-hero anim-rise mb-3 p-4">
          {(() => {
            const h = HERO_LINES.tools[heroLineIdx % HERO_LINES.tools.length];
            return (
              <div className="flex items-start justify-between gap-2">
                <button type="button" onClick={() => setHeroLineIdx(i => i + 1)} className="text-left" aria-label="Cycle hero tagline">
                  <p className="micro mb-1 text-[var(--accent-2)]">{b('NOVA ✦')} · {h.eyebrow}</p>
                  <h1 className="text-[22px] leading-tight">{h.title}</h1>
                  <p className="mt-1 text-[11px] text-[var(--muted)]">{h.sub}</p>
                </button>
                <Wrench size={26} className="shrink-0 text-[var(--accent-2)]" />
              </div>
            );
          })()}
          <div className="mt-3 grid grid-cols-3 gap-2">
            <button onClick={() => onNavigate('toolbox')} className="bento bento-tile p-2 text-left">
              <p className="text-[16px] font-bold tabular">26</p>
              <p className="text-[8px] font-semibold uppercase tracking-[.1em] text-[var(--muted)]">utilities</p>
            </button>
            <button onClick={() => onNavigate('pythonlab')} className="bento bento-tile p-2 text-left">
              <p className="text-[16px] font-bold tabular">40</p>
              <p className="text-[8px] font-semibold uppercase tracking-[.1em] text-[var(--muted)]">python drills</p>
            </button>
            <button onClick={() => onNavigate('network')} className="bento bento-tile p-2 text-left">
              <p className="text-[16px] font-bold tabular">LAN</p>
              <p className="text-[8px] font-semibold uppercase tracking-[.1em] text-[var(--muted)]">net &amp; wi-fi</p>
            </button>
          </div>
        </div>
      ) : (
        <div className="bento-hero anim-rise mb-3 p-4">
          {(() => {
            const pool = mode === 'study' ? HERO_LINES.study : HERO_LINES.all;
            const h = pool[heroLineIdx % pool.length];
            return (
              <div className="flex items-start justify-between gap-2">
                <button type="button" onClick={() => setHeroLineIdx(i => i + 1)} className="text-left" aria-label="Cycle hero tagline">
                  <p className="micro mb-1">{b('NOVA ✦')} · {h.eyebrow}</p>
                  <h1 className="text-[22px] leading-tight">{h.title}</h1>
                  <p className="mt-1 text-[11px] text-[var(--muted)]">{settings.bio} · {h.sub}</p>
                </button>
                <div className="text-right">
                  <p className="grad-text text-[30px] font-bold leading-none tabular">{examDays}</p>
                  <p className="text-[8.5px] font-semibold uppercase tracking-[.12em] text-[var(--muted)]">days to boards</p>
                </div>
              </div>
            );
          })()}
          <div className="mt-3 grid grid-cols-3 gap-2">
            <button onClick={() => onNavigate('review')} className="bento bento-tile p-2 text-left">
              <p className="text-[16px] font-bold tabular">{due}</p>
              <p className="text-[8px] font-semibold uppercase tracking-[.1em] text-[var(--muted)]">reviews due</p>
            </button>
            <div className="bento p-2">
              <p className="flex items-center gap-1 text-[16px] font-bold tabular"><Flame size={13} className="text-[var(--warn)]" />{streak.count}</p>
              <p className="text-[8px] font-semibold uppercase tracking-[.1em] text-[var(--muted)]">day streak</p>
            </div>
            <div className="bento p-2">
              <p className="text-[16px] font-bold tabular">{todayXp()}</p>
              <p className="text-[8px] font-semibold uppercase tracking-[.1em] text-[var(--muted)]">XP today</p>
            </div>
          </div>
        </div>
      )}

      {companionData && (() => {
        const { mood, guard, retention, streakSaver, alertsArmed } = companionData;
        const { patterns, coverage, mission, missionDoneToday, batteryPick } = retention;
        const pillarRows = Object.values(coverage.byPillar);
        const shownEmotion = previewEmotion ?? mood.emotion;
        const needsStreakAction = guard.status === 'protect-today' || guard.status === 'shielded' || guard.status === 'broken';
        return (
          <div className="bento anim-rise mb-3 overflow-hidden" style={{ borderColor: `${mood.meta.accent}55` }} data-testid="nova-companion-card">
            <div className="flex flex-col items-center gap-2 p-3 text-center" style={{ background: `linear-gradient(135deg, ${mood.meta.accent}22, transparent 65%)` }}>
              <NovaMascot
                emotion={shownEmotion}
                size={76}
                className="mx-auto shrink-0"
                onClick={() => setShowMoodTray(s => !s)}
              />
              <div className="w-full min-w-0">
                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  <span className="micro text-[var(--accent-2)]">{mood.salutation}</span>
                  <MascotMoodChip mood={mood} />
                  <button
                    type="button"
                    onClick={() => setShowMoodTray(s => !s)}
                    className="min-h-7 rounded-full border border-white/10 bg-white/[.04] px-2.5 py-1 text-[9px] font-semibold text-[var(--muted)] hover:text-[var(--ink)]"
                  >
                    {showMoodTray ? 'Hide moods' : '25 moods'}
                  </button>
                </div>
                <p className="mt-1 text-[12px] font-bold leading-snug">{b(mood.line)}</p>
                <p className="mt-1 text-[9.5px] leading-snug text-[var(--muted)]">{guard.message}</p>
                <p className="mt-1 text-[9px] leading-snug text-[var(--muted)]" data-testid="streak-freeze-status">
                  <ShieldCheck size={10} className="mr-1 inline align-[-1px] text-[var(--accent-2)]" />
                  {guard.freezesRemaining ?? 0} of {guard.freezesMax ?? 3} streak freezes ready
                  {guard.streakBreakLabel ? ` · ${guard.streakBreakLabel}` : ''} · Earning any XP today extends your streak.
                </p>
              </div>
            </div>
            <div className="space-y-2.5 border-t border-white/[.06] p-3">
              {showMoodTray && (
                <MascotMoodTray mood={mood} selected={previewEmotion} onSelect={setPreviewEmotion} />
              )}
              {needsStreakAction && (
                <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--warn)]/45 bg-[color-mix(in_srgb,var(--warn)_10%,transparent)] p-2.5">
                  <div className="min-w-0">
                    <p className="flex items-center gap-1 text-[10px] font-bold text-[var(--warn)]">
                      <ShieldCheck size={12} /> {guard.status === 'broken' ? 'Restart streak in 1 minute' : guard.status === 'shielded' ? 'Shield saved yesterday — lock today in!' : `Protect your ${guard.streak}-day streak today`}
                    </p>
                    <p className="line-clamp-2 text-[9px] leading-snug text-[var(--muted)]">{streakSaver.hint}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate(streakSaver.moduleId)}
                    className="grad shrink-0 rounded-lg px-2.5 py-1.5 text-[9.5px] font-bold text-white shadow-sm"
                  >
                    {streakSaver.label}
                  </button>
                </div>
              )}
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                <div className="rounded-lg border border-white/10 bg-white/[.03] p-2">
                  <p className="micro">Rhythm</p>
                  <p className="text-[10.5px] font-bold leading-snug">{patterns.persona.label}</p>
                </div>
                <div className="rounded-lg border border-white/10 bg-white/[.03] p-2">
                  <p className="micro">Best window</p>
                  <p className="text-[10.5px] font-bold leading-snug">{patterns.nextBestWindow.label}</p>
                </div>
                <div className="rounded-lg border border-white/10 bg-white/[.03] p-2">
                  <p className="micro">Avg session</p>
                  <p className="text-[10.5px] font-bold leading-snug">{patterns.avgSessionSeconds > 0 ? formatDurationShort(patterns.avgSessionSeconds) : 'Collecting…'}</p>
                </div>
                <div className="rounded-lg border border-white/10 bg-white/[.03] p-2">
                  <p className="micro">Repair tokens</p>
                  <p className="text-[10.5px] font-bold leading-snug">
                    {guard.repairTokens ?? 0}/{guard.repairTokensMax ?? 2} · {guard.freezesRemaining ?? 0} freeze{(guard.freezesRemaining ?? 0) === 1 ? '' : 's'} · {guard.streak > 0 ? `${guard.streak % 7}/7d` : 'earn at 7d'}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[.03] px-2.5 py-2">
                <div className="flex items-center gap-1.5">
                  <span className="text-[9px] font-bold text-[var(--muted)]">7-day visits</span>
                  <div className="flex items-center gap-1" aria-label="7 day open rhythm">
                    {patterns.weekRhythm.map(day => (
                      <span
                        key={day.day}
                        title={day.day}
                        className={`grid h-5 w-5 place-items-center rounded-full text-[8px] font-bold ${
                          day.active
                            ? 'grad text-white shadow-sm'
                            : day.isToday
                              ? 'border border-[var(--accent-2)]/60 text-[var(--accent-2)]'
                              : 'border border-white/10 text-[var(--muted)] opacity-60'
                        }`}
                      >
                        {day.label}
                      </span>
                    ))}
                  </div>
                </div>
                <span className="text-[9px] font-bold text-[var(--accent-2)]">
                  {patterns.visitStreak > 0 ? `${patterns.visitStreak}d check-in streak` : 'First check-in logged'}
                </span>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[.03] p-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1 text-[10px] font-bold text-[var(--accent-2)]">
                    <Compass size={12} /> Daily Discovery Mission · +{mission.xp} XP
                  </span>
                  <div className="flex items-center gap-1.5">
                    {!missionDoneToday && coverage.unexplored.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setMissionShift(s => s + 1)}
                        className="min-h-7 rounded-md border border-white/10 px-2 py-1 text-[9px] font-semibold text-[var(--muted)] hover:text-[var(--ink)]"
                      >
                        Another
                      </button>
                    )}
                    {missionDoneToday ? <Chip tone="ok">Done today</Chip> : <span className="text-[8.5px] font-semibold text-[var(--muted)]">{b(mission.pillarName)}</span>}
                  </div>
                </div>
                {missionDoneToday ? (
                  <p className="mt-1 text-[10px] text-[var(--muted)]">
                    Cleared <b className="text-[var(--ink)]">{b(mission.name)}</b> — every corner of {b('NOVA')} counts. Come back tomorrow for a new mission.
                  </p>
                ) : (
                  <>
                    <p className="mt-1 text-[11px] font-bold">{b(mission.name)}</p>
                    <p className="text-[9.5px] leading-snug text-[var(--muted)]">{b(mission.reason)}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onNavigate(mission.moduleId)}
                        className="grad inline-flex min-h-8 items-center gap-1 rounded-lg px-3 text-[10px] font-bold text-white"
                      >
                        Explore {b(mission.name)} <ArrowRight size={11} />
                      </button>
                      {coverage.unexplored.length > 0 && (
                        <button
                          type="button"
                          onClick={() => onNavigate('more')}
                          className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-white/10 bg-white/[.04] px-2.5 text-[9.5px] font-semibold text-[var(--muted)] hover:text-[var(--ink)]"
                        >
                          {coverage.unexplored.length} unexplored →
                        </button>
                      )}
                    </div>
                  </>
                )}
              </div>
              <div>
                <div className="mb-1 flex items-center justify-between text-[9.5px]">
                  <span className="font-semibold text-[var(--muted)]">Exploration coverage · {coverage.visitedCount}/{coverage.total} sections</span>
                  <span className="font-bold text-[var(--accent-2)] tabular">{coverage.pct}%</span>
                </div>
                <div
                  className="h-2 overflow-hidden rounded-full bg-white/10"
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={coverage.pct}
                  aria-label="Exploration coverage"
                >
                  <div className="grad h-full rounded-full transition-all" style={{ width: `${Math.max(2, coverage.pct)}%` }} />
                </div>
                <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                  {pillarRows.map(p => (
                    <div key={p.name} className="min-w-0">
                      <div className="flex items-center justify-between text-[8.5px]">
                        <span className="truncate font-semibold">{p.shortName}</span>
                        <span className="text-[var(--muted)] tabular">{p.visited}/{p.total}</span>
                      </div>
                      <div className="mt-0.5 h-1 overflow-hidden rounded-full bg-white/10">
                        <div className="h-full rounded-full" style={{ width: `${p.pct}%`, background: p.accent }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-white/[.02] px-2.5 py-2">
                <div className="min-w-0">
                  <p className="flex items-center gap-1 text-[9.5px] font-bold">
                    <Zap size={11} className="shrink-0 text-[var(--warn)]" /> {batteryPick.modeLabel} · {batteryPick.name} ({batteryPick.minutes}m)
                  </p>
                  <p className="text-[9px] leading-snug text-[var(--muted)]">{batteryPick.reason}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate(batteryPick.moduleId)}
                  className="min-h-7 shrink-0 rounded-lg border border-[var(--accent-2)]/40 bg-[var(--accent)]/15 px-2.5 py-1 text-[9px] font-bold text-[var(--accent-2)]"
                >
                  Open
                </button>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <p className="text-[9px] leading-snug text-[var(--muted)]">{patterns.batteryInsight}</p>
                {!alertsArmed && (
                  <button
                    type="button"
                    onClick={() => {
                      enableProactiveRetentionAlerts();
                      setNudgePrefsTick(x => x + 1);
                      toast('Smart check-in alerts armed', {
                        body: `Daily streak guard timed for ${patterns.nextBestWindow.label}.`,
                        mascot: 'confident',
                      });
                    }}
                    className="min-h-7 rounded-lg border border-white/10 bg-white/[.04] px-2.5 py-1.5 text-[9px] font-bold text-[var(--accent-2)]"
                  >
                    Remind at best time
                  </button>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {mode === 'all' && !settings.purposeLock && (
        <div className="mb-3 grid grid-cols-2 gap-2" role="navigation" aria-label="NOVA three pillars">
          {NOVA_PILLARS.map((pillar, idx) => (
            <button
              key={pillar.id}
              type="button"
              onClick={() => onNavigate('more', pillar.id)}
              className={cn(
                'bento bento-tile p-3 text-left',
                idx === NOVA_PILLARS.length - 1 && NOVA_PILLARS.length % 2 === 1 && 'col-span-2',
              )}
              style={{ borderColor: `${pillar.accent}44` }}
            >
              <p className="text-[11px] font-extrabold leading-tight" style={{ color: pillar.accent }}>{b(pillar.name)}</p>
              <p className="mt-1 line-clamp-2 text-[10px] leading-snug text-[var(--muted)]">{b(pillar.desc)}</p>
            </button>
          ))}
        </div>
      )}

      {mode !== 'entertainment' && mode !== 'tools' && isVisible('examprep') && !settings.purposeLock && (() => {
        const phase: ExamSeasonMode = settings.examSeasonMode ?? 'off';
        const lifecycle = checkExamLifecycleAlerts();
        const nextPaper = findNextPaper();
        const activeMeta = phase !== 'off' ? EXAM_PHASE_BY_ID[phase] : null;
        return (
          <div className="bento mb-3 p-3" style={activeMeta ? { borderColor: `${activeMeta.accent}44` } : undefined}>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-[10.5px] font-bold">
                <CalendarClock size={13} className="text-[var(--accent-2)]" />
                {activeMeta ? `Exam Mode · ${activeMeta.label}` : 'Exam Season Modes'}
              </span>
              {lifecycle.suggestedMode && lifecycle.suggestedMode !== 'off' && phase === 'off' && (() => {
                const suggested = lifecycle.suggestedMode;
                return (
                  <button
                    type="button"
                    onClick={() => activateExamSeasonMode(suggested, { syncStudyFocus: suggested === 'grinding' })}
                    className="text-[9px] font-bold text-[var(--warn)]"
                  >
                    Suggested: {EXAM_PHASE_BY_ID[suggested].shortLabel} →
                  </button>
                );
              })()}
            </div>
            <div className="flex flex-wrap gap-1" role="group" aria-label="Home exam season mode">
              {EXAM_PHASE_LIST.map(p => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => activateExamSeasonMode(phase === p.id ? 'off' : p.id, { syncStudyFocus: p.id === 'grinding', silent: phase === p.id })}
                  className={`min-h-7 rounded-lg border px-2.5 py-1 text-[9px] font-bold ${phase === p.id ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]'}`}
                >
                  {p.shortLabel}
                </button>
              ))}
            </div>
            {phase === 'exams-near' && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                <Btn small variant="grad" onClick={() => openInAppWebSearch(`FBISE HSSC-II annual date sheet ${currentExamYear()}`, onNavigate)}>Find Date Sheet (Web)</Btn>
                <Btn small variant="soft" onClick={() => onNavigate('examprep', 'datesheet')}>Date Sheet &amp; Alerts</Btn>
              </div>
            )}
            {phase === 'grinding' && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                <Btn small variant="grad" onClick={() => onNavigate('examprep')}>Weak Focus</Btn>
                <Btn small variant="soft" onClick={() => void sendStudyUpdateToOthers('grinding', 'parents').then(r => toast(r.status === 'copied' ? 'Study status copied' : 'Shared study update', { body: r.text.slice(0, 90) }))}>Notify Others: Studying</Btn>
              </div>
            )}
            {phase === 'during-exams' && (
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                {nextPaper && <span className="text-[9.5px] font-semibold text-[var(--muted)]">Next: {nextPaper.subject} ({nextPaper.date})</span>}
                <Btn small variant="grad" onClick={() => onNavigate('formulas', 'arena')}>Formulas</Btn>
                <Btn small variant="soft" onClick={() => void sendStudyUpdateToOthers('during-exams', 'friends').then(r => toast(r.status === 'copied' ? 'Exam notice copied' : 'Shared exam status', { body: r.text.slice(0, 90) }))}>Notify Others</Btn>
              </div>
            )}
            {phase === 'done-results' && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                <Btn small variant="grad" onClick={() => openInAppWebSearch(settings.examResultQuery || `FBISE HSSC-II annual result ${currentExamYear()} date`, onNavigate)}>Search Result Date (Web)</Btn>
                <Btn small variant="soft" onClick={() => onNavigate('examprep', 'results')}>Result Watch</Btn>
                <Btn small onClick={() => void sendStudyUpdateToOthers('done-results', 'friends').then(r => toast(r.status === 'copied' ? 'Exams-done message copied' : 'Shared update', { body: r.text.slice(0, 90) }))}>Tell Friends: Done</Btn>
              </div>
            )}
          </div>
        );
      })()}

      {!settings.purposeLock && curatorData && (
        <section className="mb-3 space-y-3" data-testid="home-situational-curator">
          <div
            data-testid="home-situational-icon"
            className="bento-hero nova-mask-reveal nova-stage-1 p-4 sm:p-5 space-y-3"
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5 min-w-0">
                <button
                  type="button"
                  onClick={() => onNavigate(curatorData.appIcon.moduleId, curatorData.appIcon.target)}
                  title={curatorData.appIcon.reason}
                  style={{ background: curatorData.appIcon.gradient }}
                  className="w-16 h-16 shrink-0 rounded-2xl border border-white/25 shadow-lg flex flex-col items-center justify-center p-1 hover:scale-[1.03] active:scale-95 transition"
                >
                  <MorphIcon stateKey={curatorData.appIcon.emotion}>
                    <NovaMascot emotion={curatorData.appIcon.emotion} size={36} />
                  </MorphIcon>
                  <span className="text-[9.5px] font-black uppercase tracking-wider text-white/95 leading-none mt-0.5 truncate max-w-full">
                    {curatorData.appIcon.shortTag}
                  </span>
                </button>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 mb-1">
                    <span className="whitespace-nowrap rounded-full border border-[color-mix(in_srgb,var(--accent-2)_30%,transparent)] bg-[color-mix(in_srgb,var(--accent-2)_14%,transparent)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-[var(--accent-2)]">
                      App Icon · {curatorData.appIcon.label}
                    </span>
                    <span className="whitespace-nowrap rounded-full bg-white/[0.06] px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-[var(--muted)]">
                      {curatorData.flow.nowSlotLabel}
                    </span>
                    <DotMatrixReveal
                      value={curatorData.flow.progress.totalDoneMin}
                      max={Math.max(1, curatorData.flow.progress.totalTargetMin)}
                      cols={8}
                      rows={2}
                      label={`Today progress ${curatorData.flow.progress.totalDoneMin} of ${curatorData.flow.progress.totalTargetMin} minutes`}
                    />
                  </div>
                  <p className="text-xs sm:text-sm font-semibold text-[var(--ink)]">
                    {curatorData.flow.summary}
                  </p>
                  <p className="mt-0.5 text-[11px] leading-snug text-[var(--muted)]">
                    {curatorData.appIcon.reason}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
                    <span className="whitespace-nowrap rounded-full border border-[color-mix(in_srgb,var(--accent-2)_30%,transparent)] bg-[color-mix(in_srgb,var(--accent-2)_10%,transparent)] px-2 py-0.5 text-[var(--accent-2)]">
                      Study {curatorData.flow.progress.study.doneMin}/{curatorData.flow.progress.study.targetMin}m
                    </span>
                    <span className="whitespace-nowrap rounded-full border border-[color-mix(in_srgb,var(--accent)_35%,transparent)] bg-[color-mix(in_srgb,var(--accent)_12%,transparent)] px-2 py-0.5 text-[var(--accent)]">
                      Learn {curatorData.flow.progress.learning.doneMin}/{curatorData.flow.progress.learning.targetMin}m
                    </span>
                    <span className="whitespace-nowrap rounded-full border border-[color-mix(in_srgb,var(--warn)_35%,transparent)] bg-[color-mix(in_srgb,var(--warn)_12%,transparent)] px-2 py-0.5 text-[var(--warn)]">
                      Fun {curatorData.flow.progress.fun.doneMin}/{curatorData.flow.progress.fun.targetMin}m
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap items-center lg:flex-col lg:items-end gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onNavigate(curatorData.flow.nextStep.moduleId, curatorData.flow.nextStep.target)}
                  className="grad min-h-10 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-bold text-white shadow-md transition active:scale-95"
                >
                  Follow Step →
                </button>
                <button
                  type="button"
                  aria-expanded={showFlowSteps}
                  onClick={() => setShowFlowSteps(v => !v)}
                  className="bento bento-tile min-h-9 whitespace-nowrap px-3 text-[10.5px] font-bold text-[var(--accent-2)]"
                >
                  {showFlowSteps ? 'Hide steps' : `${curatorData.flow.steps.length} Steps`}
                </button>
              </div>
            </div>

            <div className="nova-expand-grid" data-open={showFlowSteps ? 'true' : 'false'}>
              <div className="nova-expand-inner">
                <div className="grid grid-cols-1 gap-1.5 border-t border-white/10 pt-2.5">
                  {curatorData.flow.steps.map(step => (
                    <button
                      key={`${step.order}-${step.moduleId}-${step.name}`}
                      type="button"
                      onClick={() => onNavigate(step.moduleId, step.target)}
                      className="bento bento-tile flex items-center justify-between gap-2 px-3 py-2 text-left"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[11px] font-bold text-[var(--ink)]">
                          {step.order}. {b(step.name)} · {step.minutes}m
                        </p>
                        <p className="truncate text-[10px] text-[var(--muted)]">{step.reason}</p>
                      </div>
                      <span className="whitespace-nowrap text-[10px] font-bold text-[var(--accent-2)]">
                        {step.done ? 'Done ✓' : 'Go →'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div
            data-testid="home-calculated-hub"
            className="bento nova-mask-reveal nova-stage-2 p-4 sm:p-5 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-widest text-[var(--accent-2)]">
                  Calculated For You · Quiz, Concepts & Feed
                </div>
                <p className="mt-0.5 text-[11px] leading-snug text-[var(--muted)]">
                  {curatorData.quiz.focusSummary} · {curatorData.feed.basis}
                </p>
              </div>
              <button
                type="button"
                data-testid="home-calculated-quiz-btn"
                onClick={() => onNavigate('quickquiz', 'calculated')}
                className="min-h-10 whitespace-nowrap rounded-xl border border-[color-mix(in_srgb,var(--accent)_40%,transparent)] bg-[color-mix(in_srgb,var(--accent)_16%,transparent)] px-3.5 py-2 text-xs font-bold text-[var(--ink)] transition hover:brightness-105 active:scale-95"
              >
                Calculated Daily Quiz ({curatorData.quiz.questions.length}Q) →
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
              {curatorData.concepts.map(c => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => onNavigate(c.moduleId, c.target)}
                  className="text-left rounded-2xl p-3 bg-white/[0.03] border border-white/[0.07] hover:border-cyan-400/35 transition"
                >
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--accent-2)]">
                    Concept · {c.subjectShort}
                  </div>
                  <div className="mt-0.5 line-clamp-2 text-xs font-bold text-[var(--ink)]">{c.title}</div>
                  <div className="mt-0.5 line-clamp-2 text-[11px] text-[var(--ink)] opacity-90">{c.rule}</div>
                  <div className="mt-1 line-clamp-2 text-[10px] text-[var(--muted)]">{c.reason}</div>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
              {curatorData.feed.items.map((item, idx) => (
                <button
                  key={`${item.kind}-${idx}-${item.moduleId}`}
                  type="button"
                  onClick={() => onNavigate(item.moduleId, item.target)}
                  className="text-left rounded-2xl p-3 bg-white/[0.02] border border-white/[0.06] hover:border-amber-400/30 transition"
                >
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--warn)]">
                    {item.kind}
                  </div>
                  <div className="mt-0.5 line-clamp-2 text-xs font-bold text-[var(--ink)]">{item.title}</div>
                  <div className="mt-0.5 line-clamp-2 text-[11px] text-[var(--ink)] opacity-90">{item.body}</div>
                  <div className="mt-1 line-clamp-2 text-[10px] text-[var(--muted)]">{item.whyPicked}</div>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {mode !== 'entertainment' && mode !== 'tools' && (isVisible('planner') || isVisible('lifeos') || isVisible('system') || isVisible('worlddesk')) && <DailyBrief onNavigate={onNavigate} />}

      {mode !== 'entertainment' && mode !== 'tools' && (isVisible('planner') || isVisible('lifeos') || isVisible('system')) && <DailyBriefing onNavigate={onNavigate} />}

      {settings.experimental?.novaChallenges !== false && challengeData && (() => {
        const { guard, candidates: challengeCandidates } = challengeData;
        const visibleChallenges = challengeCandidates.filter(c => isVisible(c.moduleId));
        const uniqueVisible = visibleChallenges.filter((c, idx, arr) => arr.findIndex(x => x.id === c.id) === idx);
        const challenge = uniqueVisible[0] ?? (!settings.purposeLock ? challengeCandidates[0] : null);
        const sideMissions = uniqueVisible.slice(1, 3);
        if (!challenge) return null;
        return (
          <Section
            title={b('NOVA Engine · Live')}
            right={
              <button type="button" onClick={() => setChallengeShift(s => s + 1)} className="flex min-h-7 items-center gap-1 px-1 text-[10px] font-bold text-[var(--accent-2)]">
                <Shuffle size={11} /> Next Challenge
              </button>
            }
          >
            <div className="bento space-y-2 p-3" style={{ borderColor: `${challenge.accent}44` }}>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[10.5px] font-bold text-[var(--ok)]">
                  <ShieldCheck size={13} />
                  {guard.status === 'protect-today'
                    ? `Streak Alert (${guard.streak}d at risk)`
                    : guard.status === 'shielded'
                      ? `Streak Shield Protected (${guard.streak}d)`
                      : guard.streak > 0
                        ? `${guard.streak}-Day Streak · Shield Armed`
                        : 'Streak Shield Ready'}
                </span>
                {isVisible(guard.ctaModule) && (
                  <button
                    type="button"
                    onClick={() => onNavigate(guard.ctaModule)}
                    className="min-h-7 rounded-lg border border-white/10 bg-white/[.04] px-2.5 py-1 text-[9px] font-bold text-[var(--accent-2)]"
                  >
                    {guard.ctaLabel}
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => onNavigate(challenge.moduleId, challenge.target)}
                className="bento-hero flex w-full items-center justify-between gap-2.5 p-2.5 text-left"
              >
                <div className="min-w-0 flex-1">
                  <p className="micro" style={{ color: challenge.accent }}>{b('Can you beat NOVA?')} · {challenge.sectionLabel} · +{challenge.xpBonus} XP</p>
                  <p className="truncate text-[12px] font-bold">{challenge.title}</p>
                  <p className="line-clamp-1 text-[9.5px] text-[var(--muted)]">{challenge.prompt}</p>
                </div>
                <ArrowRight size={15} className="shrink-0 text-[var(--accent-2)]" />
              </button>
              {sideMissions.length > 0 && (
                <div className="grid grid-cols-2 gap-1.5">
                  {sideMissions.map(m => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => onNavigate(m.moduleId, m.target)}
                      className="rounded-xl border border-white/10 bg-white/[.025] p-2 text-left transition hover:border-[var(--accent)]/40"
                    >
                      <p className="truncate text-[8.5px] font-bold uppercase tracking-wide" style={{ color: m.accent }}>{m.sectionLabel} · +{m.xpBonus} XP</p>
                      <p className="truncate text-[10px] font-semibold">{m.title}</p>
                      <p className="text-[8.5px] text-[var(--muted)]">{m.goalText}</p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </Section>
        );
      })()}

      {mode !== 'all' && !settings.purposeLock && (
        <div className="bento mb-3 flex items-center justify-between gap-2 border-[var(--accent)]/40 bg-[color-mix(in_srgb,var(--accent)_10%,transparent)] px-3 py-2">
          <div className="flex min-w-0 items-center gap-2">
            {mode === 'study' ? <Target size={14} className="shrink-0 text-[var(--accent-2)]" /> : mode === 'tools' ? <Wrench size={14} className="shrink-0 text-[var(--accent-2)]" /> : <Gamepad2 size={14} className="shrink-0 text-[var(--accent-2)]" />}
            <div className="min-w-0">
              <p className="text-[11px] font-bold">{mode === 'study' ? 'Study Material Mode' : mode === 'tools' ? 'Tools & Dev Workbench' : 'Entertainment & Games View'}</p>
              <p className="truncate text-[9px] text-[var(--muted)]">{mode === 'study' ? 'ICS study, Facts & Quotes, Riddles & Psych Lab.' : mode === 'tools' ? 'Focused utilities, code, LAN & docs.' : 'Games, Arroxy, media & web highlighted.'}</p>
            </div>
          </div>
          <Btn small onClick={() => saveSettings({ ...settings, contentMode: 'all', focusMode: false })}>Show all</Btn>
        </div>
      )}

      {quota.level !== 'ok' && (
        <button onClick={() => onNavigate('settings', 'backup')} className="bento mb-3 flex w-full items-center gap-2 border-[var(--warn)]/40 bg-[color-mix(in_srgb,var(--warn)_10%,transparent)] px-3 py-2 text-left">
          <AlertTriangle size={14} className="shrink-0 text-[var(--warn)]" />
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-bold text-[var(--warn)]">Device storage {quota.pctUsed}% full ({fmtBytes(quota.usedBytes)})</p>
            <p className="text-[9px] leading-snug text-[var(--muted)]">Tap to export a verified backup before hitting on-device storage limits.</p>
          </div>
        </button>
      )}

      {/* Quick launch */}
      <Section title={mode === 'entertainment' ? 'Games & leisure' : mode === 'tools' ? 'Tools & workbench' : 'Quick launch'}>
        <div className="grid grid-cols-3 gap-2">
          {quick.map((q, i) => (
            <button key={q.id} onClick={() => onNavigate(q.id)} style={{ animationDelay: `${i * 40}ms` }}
              className="bento bento-tile anim-rise flex flex-col items-center gap-1.5 py-3">
              <q.icon size={19} className="text-[var(--accent-2)]" />
              <span className="text-[10px] font-semibold">{b(q.label)}</span>
              {q.note && <span className="text-[8px] uppercase tracking-wider text-[var(--muted)]">{b(q.note)}</span>}
            </button>
          ))}
        </div>
      </Section>

      {mode !== 'entertainment' && mode !== 'tools' && isVisible('subjects') && (
        <Section title="7 ICS Subjects · 1-Tap Jump" right={<button type="button" onClick={() => onNavigate('subjects')} className="inline-flex min-h-7 items-center px-1 text-[10px] font-bold text-[var(--accent-2)]">All units</button>}>
          <div className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
            {SUBJECTS.map(s => (
              <button
                key={s.id}
                type="button"
                onClick={() => onNavigate('subjects', s.id)}
                className="bento bento-tile flex shrink-0 items-center gap-1.5 px-2.5 py-2 text-left"
              >
                <span className="grid h-5 w-5 shrink-0 place-items-center rounded-md text-[8px] font-bold text-white" style={{ background: s.hue }}>{s.short}</span>
                <span className="text-[10.5px] font-semibold whitespace-nowrap">{b(s.name)}</span>
              </button>
            ))}
          </div>
        </Section>
      )}

      {favs.filter(id => moduleById(id) && isVisible(id)).length > 0 && (
        <Section title="Your favourites">
          <div className="no-scrollbar flex gap-2 overflow-x-auto">
            {favs.filter(id => moduleById(id) && isVisible(id)).map(id => {
              const m = moduleById(id)!; return (
                <button key={id} onClick={() => onNavigate(id)} className="bento bento-tile flex min-h-11 shrink-0 items-center gap-2 px-3">
                  <m.icon size={15} className="text-[var(--accent-2)]" /><span className="text-[10.5px] font-semibold">{b(m.name)}</span>
                </button>);
            })}
          </div>
        </Section>
      )}

      {/* Quote · fact · term of the day (shown in Study & All modes) */}
      {(mode === 'study' || mode === 'all') && isVisible('inspire') && <DailyInspire onOpen={() => onNavigate('inspire')} onNavigate={onNavigate} />}

      {settings.experimental?.adaptiveHomeFeed !== false && usageAndInterest && (() => {
        const { insights, iSnap } = usageAndInterest;
        const visibleSuggestions = insights.suggestions.filter(s => isVisible(s.id));
        const topInterests = iSnap.ranked.filter(r => r.score > 0 && isVisible(r.moduleId)).slice(0, 3);
        if (visibleSuggestions.length === 0 && topInterests.length === 0) return null;
        return (
          <Section
            title={insights.dominantTopic ? `For You · ${insights.dominantTopic}` : 'Picked From Your Time History'}
            right={isVisible('system') ? <button type="button" onClick={() => onNavigate('system', 'activity')} className="inline-flex min-h-7 items-center gap-1 px-1 text-[10px] font-bold text-[var(--accent-2)]"><BarChart3 size={11} /> Insights · {formatDurationShort(insights.totalSeconds)}</button> : undefined}
          >
            {topInterests.length > 0 && (
              <div className="bento mb-2 space-y-1.5 p-2.5">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1 text-[9.5px] font-bold text-[var(--accent-2)]">
                    <TrendingUp size={11} /> Learned Interest Graph · {[iSnap.profile.sources?.savesAndCopies !== false && 'Saves', iSnap.profile.sources?.dwellUsage !== false && 'Dwell', iSnap.profile.sources?.formulaFavs !== false && 'Formulas'].filter(Boolean).join(' · ') || 'Manual only'}
                  </span>
                  {isVisible('system') && <button type="button" onClick={() => onNavigate('system', 'activity')} className="inline-flex min-h-7 items-center px-1 text-[9px] font-semibold text-[var(--muted)] hover:text-[var(--accent-2)]">Controls</button>}
                </div>
                <p className="text-[8.5px] text-[var(--muted)]">{iSnap.evolutionSummary}</p>
                {topInterests.map(r => {
                  const Icon = TOPIC_GRAPH_ICONS[r.id];
                  return (
                    <button key={r.id} type="button" onClick={() => onNavigate(r.moduleId, r.target)} className="block w-full text-left">
                      <div className="mb-0.5 flex items-center justify-between text-[9.5px]">
                        <span className="flex items-center gap-1 font-semibold">
                          <Icon size={11} className="text-[var(--accent-2)]" /> {r.label}
                          {r.trend === 'rising' && <span className="rounded bg-[var(--ok)]/15 px-1 text-[7.5px] font-bold text-[var(--ok)]">↑ Rising</span>}
                        </span>
                        <span className="text-[var(--muted)] tabular">{r.pct}%</span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                        <div className="grad h-full rounded-full" style={{ width: `${Math.max(8, r.pct)}%` }} />
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
            {visibleSuggestions.length > 0 && (
              <div className="grid grid-cols-2 gap-2">
                {visibleSuggestions.map(s => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => onNavigate(s.id)}
                    className="bento bento-tile flex flex-col items-start gap-1 p-2.5 text-left"
                  >
                    <span className="rounded bg-[color-mix(in_srgb,var(--accent-2)_14%,transparent)] px-1.5 py-0.5 text-[8px] font-bold text-[var(--accent-2)]">{s.badge}</span>
                    <span className="truncate w-full text-[11px] font-bold">{b(s.name)}</span>
                    <span className="line-clamp-2 text-[9px] leading-snug text-[var(--muted)]">{s.reason}</span>
                  </button>
                ))}
              </div>
            )}
          </Section>
        );
      })()}

      {mode !== 'entertainment' && mode !== 'tools' && (isVisible('examprep') || isVisible('subjects')) && settings.experimental?.smartWeakRadar !== false && smartPrescription && (() => {
        const rx = smartPrescription;
        const visibleRecs = rx.recommendations.filter(rec => isVisible(rec.module)).slice(0, 2);
        const showTopAction = isVisible(rx.topAction.module);
        const showWeak = isVisible('subjects') && weakRadar.length > 0;
        if (!showTopAction && visibleRecs.length === 0 && !showWeak && rx.dueCardCount === 0) return null;
        return (
          <Section title={`Weak-Topic Smart Radar · ${rx.crossModuleReadinessPct}% ready`} right={isVisible('planner') ? <button type="button" onClick={() => onNavigate('planner')} className="inline-flex min-h-7 items-center px-1 text-[10px] font-bold text-[var(--accent-2)]">Open Planner</button> : undefined}>
            <div className="bento space-y-2 p-2.5">
              {showTopAction && (
                <button
                  type="button"
                  onClick={() => onNavigate(rx.topAction.module, rx.topAction.target)}
                  className="bento-hero flex w-full items-center justify-between gap-2 p-2.5 text-left"
                >
                  <div className="min-w-0 flex-1">
                    <p className="micro text-[var(--accent-2)]">Recommended Next Action · {rx.recommendedMinutes}m/day target</p>
                    <p className="truncate text-[11.5px] font-bold">{rx.topAction.title}</p>
                    <p className="truncate text-[9px] text-[var(--muted)]">{rx.topAction.subtitle}</p>
                  </div>
                  <ArrowRight size={14} className="shrink-0 text-[var(--accent-2)]" />
                </button>
              )}
              {visibleRecs.length > 0 && (
                <div className="grid grid-cols-2 gap-1.5">
                  {visibleRecs.map(rec => (
                    <button
                      key={rec.id}
                      type="button"
                      onClick={() => onNavigate(rec.module, rec.target)}
                      className="bento bento-tile flex flex-col items-start gap-0.5 p-2 text-left"
                    >
                      <span className="rounded bg-[color-mix(in_srgb,var(--accent)_16%,transparent)] px-1.5 py-0.5 text-[7.5px] font-bold text-[var(--accent-2)]">{rec.badge}</span>
                      <span className="line-clamp-1 text-[10.5px] font-bold">{rec.title}</span>
                      <span className="line-clamp-2 text-[8.5px] leading-snug text-[var(--muted)]">{rec.reason}</span>
                    </button>
                  ))}
                </div>
              )}
              {showWeak && (
                <div className="space-y-1.5">
                  {weakRadar.map(w => {
                    const subObj = SUBJECTS.find(s => s.id === w.sub);
                    return (
                      <button
                        key={w.sub}
                        type="button"
                        onClick={() => onNavigate('subjects', subObj?.id ?? w.sub)}
                        className="bento bento-tile flex w-full items-center justify-between gap-2 px-2.5 py-2 text-left"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[11px] font-bold">{subObj?.name ?? w.sub}</p>
                          <p className="text-[9px] text-[var(--muted)]">{w.avg !== null ? `Avg ${w.avg}%` : 'Logged misses'}{w.misses > 0 ? ` · ${w.misses} mistake${w.misses === 1 ? '' : 's'}` : ''}</p>
                        </div>
                        <ArrowRight size={13} className="shrink-0 text-[var(--accent-2)]" />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </Section>
        );
      })()}

      {mode !== 'entertainment' && mode !== 'tools' && isVisible('learningpaths') && settings.experimental?.smartDailyCourseNudge !== false && nextPath && (
        <div className="bento-hero mb-3 p-3">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0 flex-1">
              <p className="micro text-[var(--accent-2)]">Continue Learning · {nextStep ? `Lesson ${nextStepIndex + 1}/${nextPath.steps.length}` : 'Ready for Checkpoint'}</p>
              <p className="truncate text-[13px] font-bold">{nextPath.icon} {nextPath.title}</p>
              <p className="truncate text-[9.5px] text-[var(--muted)]">{nextStep ? `${nextStep.title} (${nextStep.minutes}m · +5 XP)` : `Take the ${nextPath.checkpoint.length}Q mastery quiz`}</p>
            </div>
            <Btn small variant="grad" onClick={() => onNavigate('learningpaths', nextPath.id)}>Resume</Btn>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {isVisible('graphexplainer') && (
              <button type="button" onClick={() => onNavigate('graphexplainer')} className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-white/15 bg-white/[.05] px-2.5 py-1 text-[9.5px] font-semibold text-[var(--accent-2)]">
                <BarChart2 size={11} /> Visual Concept Graphs
              </button>
            )}
            <button type="button" onClick={() => onNavigate('learningpaths', 'howto')} className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-white/15 bg-white/[.05] px-2.5 py-1 text-[9.5px] font-semibold text-[var(--warn)]">
              <Lightbulb size={11} /> 16 How-To Guides
            </button>
          </div>
        </div>
      )}

      {mode !== 'entertainment' && mode !== 'tools' && ['dailyquest', 'learningpaths', 'skills', 'gk', 'worldmap', 'books', 'brainteasers', 'psych', 'achievements'].some(isVisible) && <Section title="Keep your momentum">
        {(isVisible('dailyquest') || isVisible('learningpaths')) && (
          <div className="grid grid-cols-2 gap-2">
            {isVisible('dailyquest') && (
              <button onClick={() => onNavigate('dailyquest')} className="bento bento-tile min-h-[112px] p-3 text-left">
                <span className="mb-2 grid h-8 w-8 place-items-center rounded-lg bg-[color-mix(in_srgb,var(--accent)_18%,transparent)] text-[var(--accent-2)]"><Zap size={16} /></span>
                <span className="block text-[11px] font-bold">{todayQuest ? 'Quest cleared' : 'Daily Quest'}</span>
                <span className="mt-1 block text-[9px] leading-snug text-[var(--muted)]">{todayQuest ? `Best ${todayQuest.score}/${todayQuest.total} today` : 'Five mixed questions · up to 15 XP'}</span>
                <ArrowRight size={13} className="mt-2 text-[var(--accent-2)]" />
              </button>
            )}
            {isVisible('learningpaths') && (
              <button onClick={() => onNavigate('learningpaths', nextPath?.id)} className="bento bento-tile min-h-[112px] p-3 text-left">
                <span className="mb-2 grid h-8 w-8 place-items-center rounded-lg bg-[color-mix(in_srgb,var(--accent-2)_15%,transparent)] text-[var(--accent-2)]"><Compass size={16} /></span>
                <span className="block text-[11px] font-bold">{nextPath?.title ?? 'Learning Paths'}</span>
                <span className="mt-1 block line-clamp-2 text-[9px] leading-snug text-[var(--muted)]">{nextStep ? `Next: ${nextStep.title}` : `${LEARNING_PATHS.length} guided tracks · offline progress`}</span>
                <ArrowRight size={13} className="mt-2 text-[var(--accent-2)]" />
              </button>
            )}
          </div>
        )}
        {(['learningpaths', 'gk', 'worldmap', 'books'].some(isVisible)) && (
          <div className="mt-2 grid grid-cols-2 gap-2">
            {isVisible('learningpaths') && (
              <button onClick={() => onNavigate('learningpaths', 'howto')} className="bento bento-tile bento-row text-left">
                <Lightbulb size={16} className="shrink-0 text-[var(--warn)]" />
                <span className="flex-1 text-[11px] font-semibold">How To… Mastery</span>
              </button>
            )}
            {isVisible('gk') && (
              <button onClick={() => onNavigate('gk')} className="bento bento-tile bento-row text-left">
                <BookOpenCheck size={16} className="shrink-0 text-[var(--accent-2)]" />
                <span className="flex-1 text-[11px] font-semibold">General Knowledge</span>
              </button>
            )}
            {isVisible('worldmap') && (
              <button onClick={() => onNavigate('worldmap')} className="bento bento-tile bento-row text-left">
                <Globe size={16} className="shrink-0 text-[var(--accent-2)]" />
                <span className="flex-1 text-[11px] font-semibold">World Map Atlas</span>
              </button>
            )}
            {isVisible('books') && (
              <button onClick={() => onNavigate('books')} className="bento bento-tile bento-row text-left">
                <BookOpenText size={16} className="shrink-0 text-[var(--ok)]" />
                <span className="flex-1 text-[11px] font-semibold">Books &amp; Ideas</span>
              </button>
            )}
          </div>
        )}
        {(['skills', 'brainteasers', 'psych', 'achievements'].some(isVisible)) && (
          <div className="mt-2 grid grid-cols-2 gap-2">
            {isVisible('skills') && (
              <button onClick={() => onNavigate('skills')} className="bento bento-tile bento-row text-left">
                <Compass size={16} className="shrink-0 text-[var(--accent-2)]" />
                <span className="flex-1 text-[11px] font-semibold">Skills Studio</span>
              </button>
            )}
            {isVisible('brainteasers') && (
              <button onClick={() => onNavigate('brainteasers')} className="bento bento-tile bento-row text-left">
                <Brain size={16} className="shrink-0 text-[var(--accent-2)]" />
                <span className="flex-1 text-[11px] font-semibold">Riddles &amp; Teasers</span>
              </button>
            )}
            {isVisible('psych') && (
              <button onClick={() => onNavigate('psych')} className="bento bento-tile bento-row text-left">
                <Sparkles size={16} className="shrink-0 text-[var(--accent-2)]" />
                <span className="flex-1 text-[11px] font-semibold">Psychology Lab</span>
              </button>
            )}
            {isVisible('achievements') && (
              <button onClick={() => onNavigate('achievements')} className="bento bento-tile bento-row text-left">
                <Trophy size={16} className="shrink-0 text-[var(--warn)]" />
                <span className="flex-1 text-[11px] font-semibold">Achievements</span>
              </button>
            )}
          </div>
        )}
      </Section>}

      {/* Continue */}
      {recent.length > 0 && (
        <Section title="Continue where you left off">
          <div className="space-y-1.5">
            {recent.map(l => {
              const m = moduleById(l.id);
              if (!m) return null;
              return (
                <button key={l.id + l.at} onClick={() => onNavigate(l.id, l.target)} className="bento bento-tile bento-row w-full text-left">
                  <m.icon size={16} className="shrink-0 text-[var(--accent-2)]" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[12px] font-semibold">{b(m.name)}</span>
                    <span className="text-[9px] text-[var(--muted)]">{timeAgo(l.at)}{l.target ? ` · ${targetLabel(l.target)}` : ''}</span>
                  </span>
                  <ArrowRight size={14} className="text-[var(--muted)]" />
                </button>
              );
            })}
          </div>
        </Section>
      )}

      {/* Today's rhythm */}
      {mode !== 'entertainment' && mode !== 'tools' && (
        <>
          {['cyber', 'formulas', 'quran', 'exam'].some(isVisible) && (
            <Section title="Today’s rhythm">
              <div className="space-y-1.5">
                {isVisible('cyber') && (
                  <button onClick={() => onNavigate('cyber', 'daily')} className="bento bento-tile bento-row w-full text-left">
                    <ShieldCheck size={16} className="shrink-0 text-[var(--ok)]" />
                    <span className="flex-1 text-[12px] font-semibold">Daily cyber challenge <span className="text-[9px] font-normal text-[var(--muted)]">· +50 XP</span></span>
                    <ArrowRight size={14} className="text-[var(--muted)]" />
                  </button>
                )}
                {isVisible('formulas') && (
                  <button onClick={() => onNavigate('formulas', 'arena')} className="bento bento-tile bento-row w-full text-left">
                    <FunctionSquare size={16} className="shrink-0 text-[var(--accent)]" />
                    <span className="flex-1 text-[12px] font-semibold">Formula arena <span className="text-[9px] font-normal text-[var(--muted)]">· recall · apply · timed</span></span>
                    <ArrowRight size={14} className="text-[var(--muted)]" />
                  </button>
                )}
                {isVisible('quran') && (
                  <button onClick={() => onNavigate('quran', 'goal')} className="bento bento-tile bento-row w-full text-left">
                    <MoonStar size={16} className="shrink-0 text-[var(--accent-2)]" />
                    <span className="flex-1 text-[12px] font-semibold">Quran reading goal <span className="text-[9px] font-normal text-[var(--muted)]">· gentle streak</span></span>
                    <ArrowRight size={14} className="text-[var(--muted)]" />
                  </button>
                )}
                {isVisible('exam') && (
                  <button onClick={() => onNavigate('exam')} className="bento bento-tile bento-row w-full text-left">
                    <CalendarClock size={16} className="shrink-0 text-[var(--warn)]" />
                    <span className="flex-1 text-[12px] font-semibold">Boards countdown <span className="text-[9px] font-normal text-[var(--muted)]">· {settings.examDate}</span></span>
                    <ArrowRight size={14} className="text-[var(--muted)]" />
                  </button>
                )}
              </div>
            </Section>
          )}

          {/* Health snapshot — real data only (shown when Health is visible) */}
          {isVisible('health') && (mode === 'all' || !!settings.purposeLock) && (
            <Section title="This week’s body check">
              <button onClick={() => onNavigate('health')} className="bento bento-tile w-full p-3 text-left">
                <div className="grid grid-cols-3 gap-3">
                  {([['Water', health.water, goals.water, 'glasses'], ['Pushups', health.pushups, goals.pushups, 'reps'], ['Sleep', health.sleep, goals.sleep, 'hrs']] as [string, number, number, string][]).map(([label, v, g, unit]) => (
                    <div key={label}>
                      <p className="text-[13px] font-bold tabular">{v}<span className="text-[9px] font-normal text-[var(--muted)]">/{g} {unit}</span></p>
                      <div className="mt-1 h-1 overflow-hidden rounded-full bg-white/[.06]"><div className="grad h-full" style={{ width: `${Math.min(100, g ? (v / g) * 100 : 0)}%` }} /></div>
                    </div>
                  ))}
                </div>
                <p className="mt-2 flex items-center gap-1 text-[9px] text-[var(--muted)]"><Sparkles size={10} /> Resets Sunday 00:00 · tap to log</p>
              </button>
            </Section>
          )}

        </>
      )}
      <button onClick={() => onNavigate('settings', 'theme')} className="mt-3 flex w-full items-center justify-center gap-1.5 py-2 text-[9.5px] font-semibold tracking-wide text-[var(--muted)] hover:text-[var(--ink)]">
        <img src={emblemUrl} alt="" className="h-4 w-4 object-contain" draggable={false} /> {b('NOVA ✦ v11.50 · NOVA Team · Built by Sami')} · Themes &amp; About
      </button>
    </div>
  );
}
