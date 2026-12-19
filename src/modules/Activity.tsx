import { useMemo, useState } from 'react';
import { Atom, BarChart3, BatteryCharging, Bell, BookOpen, CalendarClock, Check, Circle, Clock, Code2, Compass, Globe, ListTodo, MoonStar, RotateCcw, ShieldCheck, Sigma, Sparkles, TrendingUp, VolumeX, X } from 'lucide-react';
import { formatHourLabel, getExplorationState, getRetentionSnapshot, resetActivitySignals, resetExploration } from '@/lib/activityBrain';
import { getMascotMood, type MascotEmotion } from '@/lib/mascotEngine';
import { getStreakGuardState } from '@/lib/novaEngine';
import { MascotMoodChip, MascotMoodTray, NovaMascot } from '@/components/NovaMascot';
import { openAppLink } from '@/lib/appLinks';
import { addReminder, getReminders } from '@/lib/reminders';
import { computeUsageInsights, formatDurationShort, getAdaptiveActiveHours, getDailyUsageSeries, resetUsageHistory } from '@/lib/usageTracker';
import { getInterestSnapshot, INTEREST_TOPICS, removeInterestKeyword, resetInterestProfile, setInterestPersonalization, setInterestSource, toggleMutedTopic, type InterestTopicId } from '@/lib/interestEngine';
import { computeSmartStudyPrescription } from '@/lib/studyIntelligence';
import { FACTS, QUOTES, SAVED_KEY } from '@/data/knowledge/dailyInspire';
import { dayKey, toast } from '@/lib/utils';
import { Btn, Chip, Section, Toggle, useLocalState } from '@/components/ui';
import { useBrand } from '@/lib/brand';

type StudyTask = { id: string; title: string; subject: string; due: string; priority: 'High' | 'Normal' | 'Low'; done: boolean; created: string };
type Habit = { id: string; name: string; log: Record<string, boolean> };
type LifeTask = { id: string; title: string; done: boolean };
type LifeProject = { id: string; title: string; area: string; tasks: LifeTask[] };
type LifeData = { goals: unknown[]; projects: LifeProject[]; routines: { id: string; title: string; area: string }[]; checks: Record<string, string[]>; reflections: Record<string, string> };
const emptyLife: LifeData = { goals: [], projects: [], routines: [], checks: {}, reflections: {} };
const today = () => dayKey();
const reminderTime = (date: string) => {
  const at = new Date(`${date}T09:00:00`);
  return Number.isFinite(at.getTime()) && at.getTime() > Date.now() ? at : new Date(Date.now() + 60 * 60 * 1000);
};

/** A read/write dashboard over existing stores; it deliberately creates no shadow task database. */
export function ActivityHub() {
  const brand = useBrand();
  const [studyTasks, setStudyTasks] = useLocalState<StudyTask[]>('nova_study_tasks', []);
  const [life, setLife] = useLocalState<LifeData>('nova_life_os_v1', emptyLife);
  const [habits, setHabits] = useLocalState<Habit[]>('nova_habits', []);
  const [reminders, setReminders] = useLocalState('nova_reminders', getReminders());
  const [savedIds] = useLocalState<string[]>(SAVED_KEY, []);
  useLocalState('nova_interest_profile', {});
  useLocalState('nova_usage_history', { modules: {}, daily: {} });
  const [brainTick, setBrainTick] = useState(0);
  const [showMoodTray, setShowMoodTray] = useState(false);
  const [previewEmotion, setPreviewEmotion] = useState<MascotEmotion | null>(null);
  useLocalState('nova_activity_signals', {});
  useLocalState('nova_exploration', {});
  useLocalState('nova_streak_guard', {});
  const usage = computeUsageInsights('all');
  const retention = useMemo(() => getRetentionSnapshot('all'), [brainTick, usage.totalVisits, savedIds.length, brand]);
  const exploration = useMemo(() => getExplorationState(), [brainTick, brand]);
  const streakGuard = useMemo(() => getStreakGuardState(), [brainTick]);
  const mascotMood = useMemo(() => {
    try { return getMascotMood(); } catch { return null; }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [brainTick, brand]);
  const interestSnap = getInterestSnapshot([
    ...QUOTES.filter(q => savedIds.includes(q.id)).map(q => q.theme),
    ...FACTS.filter(f => savedIds.includes(f.id)).map(f => f.topic),
  ]);
  const TOPIC_ICONS: Record<InterestTopicId, typeof BarChart3> = {
    computing: Code2, physics: Atom, math: Sigma, world: Globe, languages: BookOpen, cyber: ShieldCheck, faith: MoonStar,
  };
  const date = today();
  const openStudy = studyTasks.filter(t => !t.done);
  const openLife = life.projects.flatMap(p => p.tasks.filter(t => !t.done).map(t => ({ ...t, projectId: p.id, project: p.title })));
  const checkedLife = life.checks[date] ?? [];
  const dueStudy = openStudy.filter(t => t.due <= date);
  const pendingReminders = reminders.filter(r => !r.fired);
  const nextReminders = useMemo(() => [...pendingReminders].sort((a, b) => a.at.localeCompare(b.at)).slice(0, 4), [reminders]);

  const completeStudy = (id: string) => setStudyTasks(prev => prev.map(t => t.id === id ? { ...t, done: true } : t));
  const completeLife = (projectId: string, taskId: string) => setLife(prev => ({ ...prev, projects: prev.projects.map(p => p.id === projectId ? { ...p, tasks: p.tasks.map(t => t.id === taskId ? { ...t, done: true } : t) } : p) }));
  const toggleHabit = (id: string) => setHabits(prev => prev.map(h => h.id === id ? { ...h, log: { ...h.log, [date]: !h.log[date] } } : h));
  const toggleRoutine = (id: string) => setLife(prev => {
    const current = prev.checks[date] ?? [];
    return { ...prev, checks: { ...prev.checks, [date]: current.includes(id) ? current.filter(x => x !== id) : [...current, id] } };
  });
  const remind = (title: string, body: string, moduleId: string, target: string, due: string) => {
    const item = addReminder({ title: `Task: ${title}`, body, at: reminderTime(due).toISOString(), moduleId, target, urgency: 'soft' });
    setReminders(getReminders());
    toast('Reminder scheduled', { body: item.title });
  };

  return <div>
    <div className="bento bento-hero mb-3 grid grid-cols-3 gap-2 p-3">
      <div><p className="micro">STUDY TASKS</p><b className="text-2xl">{openStudy.length}</b><p className="text-[9px] text-[var(--muted)]">{dueStudy.length} due</p></div>
      <div><p className="micro">PROJECT ACTIONS</p><b className="text-2xl">{openLife.length}</b><p className="text-[9px] text-[var(--muted)]">across projects</p></div>
      <div><p className="micro">REMINDERS</p><b className="text-2xl">{pendingReminders.length}</b><p className="text-[9px] text-[var(--muted)]">pending</p></div>
    </div>

    {(() => {
      const { patterns, coverage, mission, missionDoneToday, batteryPick } = retention;
      const riskTone = patterns.risk === 'none' ? 'ok' : patterns.risk === 'watch' ? 'muted' : patterns.risk === 'at-risk' ? 'warn' : 'bad';
      const riskLabel = patterns.risk === 'none' ? 'On track' : patterns.risk === 'watch' ? 'Check-in soon' : patterns.risk === 'at-risk' ? 'Streak at risk' : patterns.risk === 'critical' ? 'Come back now' : 'Lapsed — restart';
      return (
        <Section
          title="LEARNED ACTIVITY BRAIN · RHYTHM & EXPLORATION"
          right={
            <div className="flex items-center gap-2">
              <Chip tone="accent">{patterns.confidence}% signal</Chip>
              <button
                type="button"
                onClick={() => { resetActivitySignals(); resetExploration(); setBrainTick(t => t + 1); toast('Learned activity & exploration reset'); }}
                className="flex items-center gap-1 text-[9px] font-bold text-[var(--muted)] hover:text-[var(--bad)]"
              >
                <RotateCcw size={10} /> Reset
              </button>
            </div>
          }
        >
          <div className="bento space-y-2.5 p-3" data-testid="activity-brain-panel">
            {mascotMood && (
              <>
                <div className="flex flex-col items-center gap-2 rounded-xl border border-white/10 bg-white/[.03] p-2.5 text-center">
                  <NovaMascot
                    emotion={previewEmotion ?? mascotMood.emotion}
                    size={58}
                    className="mx-auto shrink-0"
                    onClick={() => setShowMoodTray(s => !s)}
                  />
                  <div className="w-full min-w-0">
                    <div className="flex flex-wrap items-center justify-center gap-1.5">
                      <span className="text-[10px] font-bold text-[var(--accent-2)]">{mascotMood.salutation}</span>
                      <MascotMoodChip mood={mascotMood} />
                      <button
                        type="button"
                        onClick={() => setShowMoodTray(s => !s)}
                        className="rounded-full border border-white/10 bg-white/[.04] px-2 py-0.5 text-[8.5px] font-semibold text-[var(--muted)] hover:text-[var(--ink)]"
                      >
                        {showMoodTray ? 'Hide moods' : '25 moods'}
                      </button>
                    </div>
                    <p className="mt-0.5 text-[10.5px] font-semibold leading-snug">{brand(mascotMood.line)}</p>
                  </div>
                </div>
                {showMoodTray && (
                  <MascotMoodTray mood={mascotMood} selected={previewEmotion} onSelect={setPreviewEmotion} />
                )}
              </>
            )}
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
              <div className="rounded-lg border border-white/10 bg-white/[.03] p-2">
                <p className="micro">Opens learned</p>
                <p className="text-[14px] font-bold tabular">{patterns.totalOpens}</p>
              </div>
              <div className="rounded-lg border border-white/10 bg-white/[.03] p-2">
                <p className="micro">Sessions</p>
                <p className="text-[14px] font-bold tabular">{patterns.totalSessions}</p>
              </div>
              <div className="rounded-lg border border-white/10 bg-white/[.03] p-2">
                <p className="micro">Avg session</p>
                <p className="text-[14px] font-bold tabular">{patterns.avgSessionSeconds > 0 ? formatDurationShort(patterns.avgSessionSeconds) : '—'}</p>
              </div>
              <div className="rounded-lg border border-white/10 bg-white/[.03] p-2">
                <p className="micro">Longest session</p>
                <p className="text-[14px] font-bold tabular">{patterns.longestSessionSeconds > 0 ? formatDurationShort(patterns.longestSessionSeconds) : '—'}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <Chip tone={riskTone}>{riskLabel}</Chip>
              <Chip>{patterns.daysSinceLastActive === 0 ? 'Active today' : `${patterns.daysSinceLastActive}d since last open`}</Chip>
              <Chip tone="accent">{patterns.persona.label}</Chip>
              {patterns.comebackHour !== null && <Chip>Comeback hour {formatHourLabel(patterns.comebackHour, 0)}</Chip>}
            </div>
            <p className="text-[9.5px] leading-snug text-[var(--muted)]">
              {patterns.persona.note} <b className="text-[var(--ink)]">{patterns.nextBestWindow.label}</b>
              {patterns.totalSessions === 0 && patterns.totalOpens === 0 ? brand(' · open NOVA a few times and your daily rhythm is learned automatically.') : ''}
            </p>
            <div className="grid gap-1.5 sm:grid-cols-2">
              <div className="rounded-lg border border-white/10 bg-white/[.03] p-2">
                <p className="micro mb-1">Top active hours</p>
                <div className="flex flex-wrap gap-1">
                  {patterns.topHours.length ? patterns.topHours.map(h => (
                    <span key={h.hour} className="rounded-full border border-white/10 px-2 py-0.5 text-[9px] font-semibold text-[var(--accent-2)]">{h.label}</span>
                  )) : <span className="text-[9.5px] text-[var(--muted)]">Still mapping your hours…</span>}
                </div>
              </div>
              <div className="rounded-lg border border-white/10 bg-white/[.03] p-2">
                <p className="micro mb-1">Strongest days</p>
                <div className="flex flex-wrap gap-1">
                  {patterns.topDays.length ? patterns.topDays.map(d => (
                    <span key={d.dow} className="rounded-full border border-white/10 px-2 py-0.5 text-[9px] font-semibold">{d.label} · {d.opens}×</span>
                  )) : <span className="text-[9.5px] text-[var(--muted)]">Your weekly pattern appears here.</span>}
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 bg-white/[.03] px-2.5 py-2">
              <div className="flex items-center gap-1.5">
                <span className="text-[9px] font-bold text-[var(--muted)]">7-day check-ins</span>
                <div className="flex items-center gap-1">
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
              <span className="text-[9px] font-semibold text-[var(--accent-2)]">
                Repair tokens: {streakGuard.repairTokens}/2 · saves: {streakGuard.shieldSaves + streakGuard.repairSaves}
              </span>
            </div>
            <div className="flex items-start justify-between gap-2 rounded-lg border border-white/10 bg-white/[.03] p-2">
              <div className="flex min-w-0 items-start gap-1.5">
                <BatteryCharging size={13} className="mt-0.5 shrink-0 text-[var(--ok)]" />
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold">{patterns.batteryInsight}</p>
                  <p className="text-[9px] text-[var(--muted)]">
                    {patterns.lastBattery ? `Last sample ${patterns.lastBattery.pct}%${patterns.lastBattery.charging ? ' · charging' : ''}` : 'Battery not sampled on this device yet'}
                    {patterns.avgBatteryPct !== null ? ` · avg ${patterns.avgBatteryPct}%` : ''}
                    {' · '}{patterns.lowBatteryOpens} low-battery session{patterns.lowBatteryOpens === 1 ? '' : 's'}
                  </p>
                  <p className="mt-0.5 text-[9px] font-semibold text-[var(--accent-2)]">
                    Suggested ({batteryPick.modeLabel}): {batteryPick.name} · {batteryPick.minutes}m
                  </p>
                </div>
              </div>
              <Btn small variant="soft" onClick={() => openAppLink(batteryPick.moduleId)}>Open</Btn>
            </div>
            <div className="border-t border-white/[.06] pt-2">
              <div className="mb-1 flex items-center justify-between text-[10px]">
                <span className="flex items-center gap-1 font-semibold text-[var(--accent-2)]"><Compass size={12} /> Exploration coverage · {coverage.visitedCount}/{coverage.total} sections</span>
                <span className="font-bold tabular">{coverage.pct}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={coverage.pct} aria-label="Exploration coverage">
                <div className="grad h-full rounded-full" style={{ width: `${Math.max(2, coverage.pct)}%` }} />
              </div>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {Object.values(coverage.byPillar).map(p => (
                  <div key={p.name} className="min-w-0">
                    <div className="flex items-center justify-between text-[9px]">
                      <span className="truncate font-semibold" style={{ color: p.accent }}>{brand(p.shortName)}</span>
                      <span className="text-[var(--muted)] tabular">{p.visited}/{p.total}</span>
                    </div>
                    <div className="mt-0.5 h-1.5 overflow-hidden rounded-full bg-white/10">
                      <div className="h-full rounded-full" style={{ width: `${p.pct}%`, background: p.accent }} />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-2 rounded-xl border border-white/10 bg-white/[.03] p-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1 text-[10px] font-bold text-[var(--accent-2)]"><Sparkles size={11} /> Today’s Discovery Mission · +{mission.xp} XP</span>
                  {missionDoneToday ? <Chip tone="ok">Completed</Chip> : <Chip>{brand(mission.pillarName)}</Chip>}
                </div>
                {missionDoneToday ? (
                  <p className="mt-1 text-[10px] text-[var(--muted)]">Cleared <b className="text-[var(--ink)]">{brand(mission.name)}</b> — {brand(mission.reason)}</p>
                ) : (
                  <>
                    <p className="mt-1 text-[11px] font-bold">{brand(mission.name)}</p>
                    <p className="text-[9.5px] leading-snug text-[var(--muted)]">{brand(mission.reason)}</p>
                    <Btn small variant="grad" className="mt-1.5" onClick={() => openAppLink(mission.moduleId)}>Open {brand(mission.name)}</Btn>
                  </>
                )}
                <p className="mt-1.5 text-[9px] text-[var(--muted)]">Lifetime missions cleared: <b className="text-[var(--ink)]">{exploration.totalMissions}</b> · active days: <b className="text-[var(--ink)]">{exploration.completedDays.length}</b></p>
              </div>
              {coverage.unexplored.length > 0 && (
                <div className="mt-2">
                  <p className="micro mb-1">Unexplored sections ({coverage.unexplored.length})</p>
                  <div className="flex flex-wrap gap-1">
                    {coverage.unexplored.slice(0, 8).map(u => (
                      <button
                        key={u.id}
                        type="button"
                        onClick={() => openAppLink(u.id)}
                        className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[8.5px] font-semibold"
                        style={{ borderColor: `${u.accent}55`, color: u.accent }}
                      >
                        {brand(u.name)}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </Section>
      );
    })()}

    <Section title="STUDY PLANNER · OPEN TASKS" right={<Chip tone={dueStudy.length ? 'warn' : 'muted'}>{dueStudy.length} due</Chip>}>
      <div className="space-y-2">
        {openStudy.slice(0, 8).map(t => <div key={t.id} className="bento flex items-center gap-2 p-3">
          <button aria-label={`Complete ${t.title}`} onClick={() => completeStudy(t.id)} className="text-[var(--accent-2)]"><Circle size={17}/></button>
          <div className="min-w-0 flex-1"><p className="text-[11px] font-semibold">{t.title}</p><p className="text-[9px] text-[var(--muted)]">Due {t.due} · {t.priority}</p></div>
          <Btn small onClick={() => remind(t.title, `Study task due ${t.due}`, 'planner', 'plan', t.due)}><Bell size={12}/> Remind</Btn>
        </div>)}
        {!openStudy.length && <p className="bento p-3 text-center text-[10px] text-[var(--muted)]">No open study tasks. Add one in Study Planner.</p>}
      </div>
    </Section>

    <Section title="LIFE OS · PROJECT ACTIONS">
      <div className="space-y-2">
        {openLife.slice(0, 8).map(t => <div key={`${t.projectId}:${t.id}`} className="bento flex items-center gap-2 p-3">
          <button aria-label={`Complete ${t.title}`} onClick={() => completeLife(t.projectId, t.id)} className="text-[var(--accent-2)]"><Circle size={17}/></button>
          <div className="min-w-0 flex-1"><p className="text-[11px] font-semibold">{t.title}</p><p className="text-[9px] text-[var(--muted)]">{t.project}</p></div>
          <Btn small onClick={() => remind(t.title, `Next action in ${t.project}`, 'lifeos', 'projects', date)}><Bell size={12}/> Remind</Btn>
        </div>)}
        {!openLife.length && <p className="bento p-3 text-center text-[10px] text-[var(--muted)]">No open project actions. Create one in Life OS.</p>}
      </div>
    </Section>

    <Section title="TODAY · ROUTINES & HABITS">
      <div className="bento divide-y divide-white/5 p-2">
        {life.routines.map(r => <button key={`life:${r.id}`} onClick={() => toggleRoutine(r.id)} className="flex min-h-10 w-full items-center gap-2 px-1 text-left">
          {(checkedLife.includes(r.id) ? <Check size={16} className="text-[var(--ok)]"/> : <Circle size={16} className="text-[var(--muted)]"/>)}
          <span className={`flex-1 text-[10.5px] ${checkedLife.includes(r.id) ? 'line-through opacity-50' : ''}`}>{r.title}</span><Chip>{r.area}</Chip>
        </button>)}
        {habits.map(h => <button key={`habit:${h.id}`} onClick={() => toggleHabit(h.id)} className="flex min-h-10 w-full items-center gap-2 px-1 text-left">
          {(h.log[date] ? <Check size={16} className="text-[var(--ok)]"/> : <Circle size={16} className="text-[var(--muted)]"/>)}
          <span className={`flex-1 text-[10.5px] ${h.log[date] ? 'line-through opacity-50' : ''}`}>{h.name}</span><Chip>Habit</Chip>
        </button>)}
        {!life.routines.length && !habits.length && <p className="p-2 text-center text-[10px] text-[var(--muted)]">Add routines in Life OS or habits in System & Habits.</p>}
      </div>
    </Section>

    <Section
      title="INTEREST PROFILE & PERSONALIZATION CONTROLS"
      right={<div className="flex items-center gap-2"><Toggle checked={interestSnap.profile.enabled} onChange={v => setInterestPersonalization(v)} label="Toggle interest learning" />{interestSnap.totalScore > 0 && <button type="button" onClick={() => { resetInterestProfile(); toast('Learned interest graph reset'); }} className="text-[9px] font-bold text-[var(--muted)] hover:text-[var(--bad)]">Reset</button>}</div>}
    >
      <div className="bento space-y-2.5 p-3">
        <div className="flex items-center justify-between text-[10px]">
          <span className="flex items-center gap-1 font-semibold text-[var(--accent-2)]"><TrendingUp size={12} /> {brand('You control every signal NOVA learns')}</span>
          {interestSnap.top && <Chip tone="accent">{interestSnap.top.short}</Chip>}
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {([
            ['savesAndCopies', 'Saves & Copies'],
            ['dwellUsage', 'Time History'],
            ['formulaFavs', 'Pinned Formulas'],
          ] as const).map(([srcKey, label]) => {
            const on = interestSnap.profile.sources?.[srcKey] !== false;
            return (
              <button
                key={srcKey}
                type="button"
                aria-pressed={on}
                onClick={() => setInterestSource(srcKey, !on)}
                className={`rounded-lg border px-2 py-1.5 text-[9px] font-bold ${on ? 'border-[var(--accent)]/50 bg-[var(--accent)]/15 text-[var(--accent-2)]' : 'border-white/10 text-[var(--muted)] opacity-60'}`}
              >
                {on ? '✓ ' : ''}{label}
              </button>
            );
          })}
        </div>
        {interestSnap.ranked.filter(r => r.score > 0).length === 0 ? (
          <p className="text-[10px] text-[var(--muted)]">Save quotes/facts, copy formulas, or explore modules — we build your offline visual interest graph automatically.</p>
        ) : (
          <div className="space-y-1.5">
            {interestSnap.ranked.filter(r => r.score > 0).slice(0, 5).map(r => {
              const Icon = TOPIC_ICONS[r.id];
              return (
                <div key={r.id} className="space-y-0.5">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="flex items-center gap-1 font-semibold"><Icon size={11} className="text-[var(--accent-2)]" /> {r.label}</span>
                    <span className="text-[var(--muted)] tabular">{r.pct}%</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                    <div className="grad h-full rounded-full" style={{ width: `${Math.max(6, r.pct)}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
        <div>
          <p className="micro mb-1">Topic mute filter (muted topics never appear in tailored alerts)</p>
          <div className="flex flex-wrap gap-1">
            {INTEREST_TOPICS.map(t => {
              const muted = (interestSnap.profile.mutedTopics ?? []).includes(t.id);
              return (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={muted}
                  onClick={() => toggleMutedTopic(t.id)}
                  className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[8.5px] font-semibold ${muted ? 'border-[var(--bad)]/45 bg-[var(--bad)]/10 text-[var(--bad)] line-through' : 'border-white/10 text-[var(--muted)]'}`}
                >
                  {muted && <VolumeX size={9} />} {t.short}
                </button>
              );
            })}
          </div>
        </div>
        {interestSnap.profile.keywords.length > 0 && (
          <div>
            <p className="micro mb-1">Learned keywords (tap to remove)</p>
            <div className="flex flex-wrap gap-1">
              {interestSnap.profile.keywords.slice(0, 10).map(kw => (
                <button
                  key={kw}
                  type="button"
                  onClick={() => removeInterestKeyword(kw)}
                  className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[.04] px-2 py-0.5 text-[8.5px] text-[var(--muted)] hover:border-[var(--bad)]/40 hover:text-[var(--bad)]"
                >
                  {kw} <X size={8} />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </Section>

    {(() => {
      const rx = computeSmartStudyPrescription();
      const series = getDailyUsageSeries(7);
      const peakHours = getAdaptiveActiveHours(3);
      return (
        <Section
          title="7-DAY ACTIVITY & CROSS-MODULE READINESS"
          right={<Chip tone="ok">{rx.crossModuleReadinessPct}% ready</Chip>}
        >
          <div className="bento space-y-2.5 p-3">
            <div className="grid grid-cols-7 items-end gap-1.5 pt-2" role="img" aria-label="7 day usage activity bar chart">
              {series.map(d => (
                <div key={d.day} className="flex flex-col items-center gap-1">
                  <div className="flex h-14 w-full items-end rounded-md bg-white/[.04] p-0.5">
                    <div className="grad w-full rounded-sm transition-all" style={{ height: `${Math.max(d.seconds > 0 ? 12 : 4, d.pct)}%`, opacity: d.seconds > 0 ? 1 : 0.2 }} title={`${d.day}: ${formatDurationShort(d.seconds)}`} />
                  </div>
                  <span className="text-[8.5px] font-bold text-[var(--muted)]">{d.label}</span>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[.06] pt-2 text-[9px] text-[var(--muted)]">
              <span>Chapters done: <b className="text-[var(--ink)]">{rx.chapterCompletedPct}%</b></span>
              <span>Peak windows: <b className="text-[var(--accent-2)]">{peakHours.length ? peakHours.map(h => h.label).join(' · ') : 'Exploring…'}</b></span>
            </div>
          </div>
        </Section>
      );
    })()}

    <Section
      title="WHERE YOU SPEND MOST TIME"
      right={usage.totalVisits > 0 ? <button type="button" onClick={() => { resetUsageHistory(); toast('Time history reset'); }} className="text-[9px] font-bold text-[var(--muted)] hover:text-[var(--bad)]">Reset</button> : undefined}
    >
      <div className="bento p-3">
        {usage.topUsed.length === 0 ? (
          <p className="text-center text-[10px] text-[var(--muted)]">{brand('Explore NOVA sections — active dwell time & tailored suggestions build here automatically.')}</p>
        ) : (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[10px] text-[var(--muted)]">
              <span className="flex items-center gap-1 font-semibold text-[var(--accent-2)]"><Clock size={12} /> Total tracked: {formatDurationShort(usage.totalSeconds)} · {usage.totalVisits} visits</span>
              {usage.dominantTopic && <Chip tone="accent">{usage.dominantTopic}</Chip>}
            </div>
            {usage.topUsed.map(u => (
              <div key={u.id} className="space-y-1">
                <div className="flex items-center justify-between text-[10.5px]">
                  <span className="font-semibold">{u.name}</span>
                  <span className="text-[var(--muted)] tabular">{formatDurationShort(u.seconds)} · {u.visits}× ({u.sharePct}%)</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div className="grad h-full rounded-full" style={{ width: `${Math.max(4, u.sharePct)}%` }} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Section>

    <Section title="UPCOMING REMINDERS" right={<Chip>{pendingReminders.length} pending</Chip>}>
      <div className="space-y-2">
        {nextReminders.map(r => <div key={r.id} className="bento flex items-center gap-2 p-3"><CalendarClock size={15} className="shrink-0 text-[var(--accent-2)]"/><div className="min-w-0"><p className="text-[11px] font-semibold">{r.title}</p><p className="text-[9px] text-[var(--muted)]">{new Date(r.at).toLocaleString()}</p></div></div>)}
        {!nextReminders.length && <p className="bento p-3 text-center text-[10px] text-[var(--muted)]">No pending reminders. Schedule one from a task or Settings.</p>}
      </div>
    </Section>
    <p className="mt-2 text-center text-[9px] text-[var(--muted)]"><ListTodo size={11} className="mr-1 inline"/> This dashboard reads and updates your existing local data; it does not copy tasks into a second database.</p>
  </div>;
}
