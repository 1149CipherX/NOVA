import { useMemo } from 'react';
import { Atom, BarChart3, Bell, BookOpen, CalendarClock, Check, Circle, Clock, Code2, Globe, ListTodo, MoonStar, ShieldCheck, Sigma, TrendingUp, VolumeX, X } from 'lucide-react';
import { addReminder, getReminders } from '@/lib/reminders';
import { computeUsageInsights, formatDurationShort, getAdaptiveActiveHours, getDailyUsageSeries, resetUsageHistory } from '@/lib/usageTracker';
import { getInterestSnapshot, INTEREST_TOPICS, removeInterestKeyword, resetInterestProfile, setInterestPersonalization, setInterestSource, toggleMutedTopic, type InterestTopicId } from '@/lib/interestEngine';
import { computeSmartStudyPrescription } from '@/lib/studyIntelligence';
import { FACTS, QUOTES, SAVED_KEY } from '@/data/knowledge/dailyInspire';
import { dayKey, toast } from '@/lib/utils';
import { Btn, Chip, Section, Toggle, useLocalState } from '@/components/ui';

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
  const [studyTasks, setStudyTasks] = useLocalState<StudyTask[]>('nova_study_tasks', []);
  const [life, setLife] = useLocalState<LifeData>('nova_life_os_v1', emptyLife);
  const [habits, setHabits] = useLocalState<Habit[]>('nova_habits', []);
  const [reminders, setReminders] = useLocalState('nova_reminders', getReminders());
  const [savedIds] = useLocalState<string[]>(SAVED_KEY, []);
  useLocalState('nova_interest_profile', {});
  useLocalState('nova_usage_history', { modules: {}, daily: {} });
  const usage = computeUsageInsights('all');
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
          <span className="flex items-center gap-1 font-semibold text-[var(--accent-2)]"><TrendingUp size={12} /> You control every signal NOVA learns</span>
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
          <p className="text-center text-[10px] text-[var(--muted)]">Explore NOVA sections — active dwell time &amp; tailored suggestions build here automatically.</p>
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
