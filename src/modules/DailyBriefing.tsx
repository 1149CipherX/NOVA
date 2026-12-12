import { ArrowRight, Bell, BookOpen, CalendarClock, CheckCircle2, Circle, Compass, Flame, Target } from 'lucide-react';
import { Section, useLocalState, type ModuleProps } from '@/components/ui';
import { getReminders, type Reminder } from '@/lib/reminders';
import { dayKey } from '@/lib/utils';

type StudyTask = { id: string; title: string; due: string; priority: 'High' | 'Normal' | 'Low'; done: boolean };
type StudySession = { id: string; minutes: number; date: string };
type Habit = { id: string; name: string; log: Record<string, boolean> };
type LifeTask = { id: string; title: string; done: boolean };
type LifeProject = { id: string; title: string; tasks: LifeTask[] };
type LifeData = { projects: LifeProject[]; routines: { id: string; title: string }[]; checks: Record<string, string[]> };
const emptyLife: LifeData = { projects: [], routines: [], checks: {} };
const today = () => dayKey();
const localDate = (value: string) => {
  const d = new Date(`${value}T12:00:00`);
  return Number.isFinite(d.getTime()) ? d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : value;
};

/** A read-only, local daily snapshot. Source modules remain authoritative. */
export default function DailyBriefing({ onNavigate }: Pick<ModuleProps, 'onNavigate'>) {
  const date = today();
  const [tasks] = useLocalState<StudyTask[]>('nova_study_tasks', []);
  const [sessions] = useLocalState<StudySession[]>('nova_study_sessions', []);
  const [goal] = useLocalState<number>('nova_study_goal_minutes', 120);
  const [habits] = useLocalState<Habit[]>('nova_habits', []);
  const [life] = useLocalState<LifeData>('nova_life_os_v1', emptyLife);
  const [reminders] = useLocalState<Reminder[]>('nova_reminders', getReminders());

  const openTasks = tasks.filter(t => !t.done);
  const overdue = openTasks.filter(t => t.due < date);
  const dueToday = openTasks.filter(t => t.due === date);
  const projectActions = life.projects.flatMap(p => p.tasks.filter(t => !t.done).map(t => ({ ...t, project: p.title })));
  const routineDone = (life.checks[date] ?? []).filter(id => life.routines.some(r => r.id === id)).length;
  const habitDone = habits.filter(h => Boolean(h.log?.[date])).length;
  const routineTotal = life.routines.length + habits.length;
  const routineCompleted = routineDone + habitDone;
  const studyMinutes = sessions.filter(s => s.date === date).reduce((sum, s) => sum + (Number(s.minutes) || 0), 0);
  const upcoming = reminders.filter(r => !r.fired && Number.isFinite(new Date(r.at).getTime()) && new Date(r.at).getTime() >= Date.now()).sort((a, b) => a.at.localeCompare(b.at));
  const todayReminders = upcoming.filter(r => dayKey(new Date(r.at)) === date);
  const focus = overdue.length
    ? `Clear one overdue task: ${overdue[0].title}`
    : dueToday.length
      ? `Make progress on: ${dueToday[0].title}`
      : routineTotal > routineCompleted
        ? 'Complete one small routine or habit'
        : openTasks.length
          ? 'Choose one task and make a little progress'
          : 'Your list is clear. Use the time to learn something new.';
  const progress = Math.min(100, Math.round((studyMinutes / Math.max(1, goal)) * 100));

  return <Section title="Your daily briefing" right={<span className="text-[9px] text-[var(--muted)]">{localDate(date)}</span>}>
    <div className="bento bento-hero p-3">
      <div className="flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-xl bg-white/10"><Target size={16}/></span><div className="min-w-0 flex-1"><p className="micro">ONE GOOD NEXT STEP</p><p className="text-[11px] font-semibold leading-snug">{focus}</p></div></div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button onClick={() => onNavigate('planner')} className="rounded-xl bg-black/10 p-2 text-left">
          <div className="flex items-center gap-1.5"><BookOpen size={13}/><span className="text-[9px] font-semibold">Study tasks</span></div>
          <p className="mt-1 text-lg font-bold tabular">{openTasks.length}</p>
          <p className="text-[8px] text-[var(--muted)]">{overdue.length} overdue · {dueToday.length} due today</p>
        </button>
        <button onClick={() => onNavigate('lifeos')} className="rounded-xl bg-black/10 p-2 text-left">
          <div className="flex items-center gap-1.5"><Compass size={13}/><span className="text-[9px] font-semibold">Project actions</span></div>
          <p className="mt-1 text-lg font-bold tabular">{projectActions.length}</p>
          <p className="text-[8px] text-[var(--muted)]">across active projects</p>
        </button>
      </div>
    </div>

    <div className="mt-2 grid grid-cols-3 gap-2">
      <button onClick={() => onNavigate('planner')} className="bento bento-tile p-2 text-left">
        <p className="flex items-center gap-1 text-[10px] font-semibold"><Flame size={12}/> Study</p>
        <p className="mt-1 text-sm font-bold tabular">{Math.floor(studyMinutes / 60)}h {studyMinutes % 60}m</p>
        <div className="mt-1 h-1 overflow-hidden rounded-full bg-white/10"><div className="grad h-full" style={{ width: `${progress}%` }}/></div>
        <p className="mt-1 text-[8px] text-[var(--muted)]">{progress}% of goal</p>
      </button>
      <button onClick={() => onNavigate('lifeos')} className="bento bento-tile p-2 text-left">
        <p className="flex items-center gap-1 text-[10px] font-semibold"><CheckCircle2 size={12}/> Routines</p>
        <p className="mt-1 text-sm font-bold tabular">{routineCompleted}/{routineTotal}</p>
        <p className="mt-1 text-[8px] text-[var(--muted)]">completed today</p>
      </button>
      <button onClick={() => onNavigate('settings', 'reminders')} className="bento bento-tile p-2 text-left">
        <p className="flex items-center gap-1 text-[10px] font-semibold"><Bell size={12}/> Reminders</p>
        <p className="mt-1 text-sm font-bold tabular">{todayReminders.length}</p>
        <p className="mt-1 text-[8px] text-[var(--muted)]">due today</p>
      </button>
    </div>

    {(overdue.length > 0 || dueToday.length > 0 || todayReminders.length > 0) && <div className="mt-2 space-y-1.5">
      {overdue.slice(0, 2).map(t => <button key={t.id} onClick={() => onNavigate('planner')} className="bento bento-tile flex w-full items-center gap-2 p-2 text-left"><Circle size={13} className="shrink-0 text-[var(--warn)]"/><span className="min-w-0 flex-1 truncate text-[10px]">{t.title}</span><span className="text-[8px] text-[var(--warn)]">Overdue</span><ArrowRight size={12}/></button>)}
      {dueToday.slice(0, 2).map(t => <button key={t.id} onClick={() => onNavigate('planner')} className="bento bento-tile flex w-full items-center gap-2 p-2 text-left"><Circle size={13} className="shrink-0 text-[var(--accent-2)]"/><span className="min-w-0 flex-1 truncate text-[10px]">{t.title}</span><span className="text-[8px] text-[var(--muted)]">Today</span><ArrowRight size={12}/></button>)}
      {todayReminders.slice(0, 2).map(r => <button key={r.id} onClick={() => onNavigate('settings', 'reminders')} className="bento bento-tile flex w-full items-center gap-2 p-2 text-left"><CalendarClock size={13} className="shrink-0 text-[var(--accent-2)]"/><span className="min-w-0 flex-1 truncate text-[10px]">{r.title}</span><span className="text-[8px] text-[var(--muted)]">{new Date(r.at).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}</span><ArrowRight size={12}/></button>)}
    </div>}
    <p className="mt-2 text-center text-[8px] text-[var(--muted)]">A read-only snapshot of your existing on-device data.</p>
  </Section>;
}
