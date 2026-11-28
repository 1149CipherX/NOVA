import { useMemo, useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight, Flame } from 'lucide-react';
import { Btn, Chip, Section } from '@/components/ui';
import type { AgendaItem } from '@/lib/agenda';
import { monthGrid, type GoalPace, type Streak, type WeeklySummary } from '@/lib/lifeStats';
import { LIFE_TEMPLATES, type LifeTemplate } from '@/data/knowledge/lifeTemplates';

const DOW = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const fmt = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });

/** Month view: dots show how many open items are dated each day. Tap a day to list them. */
export function MonthCalendar({ items, today, renderRow }: { items: AgendaItem[]; today: string; renderRow: (i: AgendaItem) => ReactNode }) {
  const t = new Date(`${today}T12:00:00`);
  const [offset, setOffset] = useState(0);
  const [picked, setPicked] = useState(today);
  const view = new Date(t.getFullYear(), t.getMonth() + offset, 1, 12);
  const grid = useMemo(() => monthGrid(view.getFullYear(), view.getMonth()), [view.getFullYear(), view.getMonth()]);
  const byDate = useMemo(() => { const m = new Map<string, AgendaItem[]>(); for (const i of items) if (i.date) m.set(i.date, [...(m.get(i.date) ?? []), i]); return m; }, [items]);
  const dayItems = byDate.get(picked) ?? [];
  return <Section title="MONTH VIEW">
    <div className="bento p-3">
      <div className="mb-2 flex items-center justify-between">
        <button aria-label="Previous month" onClick={() => setOffset(o => o - 1)} className="grid h-9 w-9 place-items-center rounded-xl bento-tile"><ChevronLeft size={16}/></button>
        <div className="text-center"><b className="text-[12px]">{view.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</b>{offset !== 0 && <button className="block w-full text-[9px] text-[var(--accent-2)]" onClick={() => { setOffset(0); setPicked(today); }}>Back to today</button>}</div>
        <button aria-label="Next month" onClick={() => setOffset(o => o + 1)} className="grid h-9 w-9 place-items-center rounded-xl bento-tile"><ChevronRight size={16}/></button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center">{DOW.map((d, i) => <span key={i} className="micro">{d}</span>)}
        {grid.flat().map((d, i) => { if (!d) return <span key={i}/>; const n = byDate.get(d)?.length ?? 0; const isToday = d === today, isPicked = d === picked;
          return <button key={d} onClick={() => setPicked(d)} aria-label={`${fmt(d)}, ${n} item${n === 1 ? '' : 's'}`} aria-pressed={isPicked} className={`flex min-h-10 flex-col items-center justify-center rounded-xl text-[11px] ${isPicked ? 'grad text-white' : isToday ? 'border border-[var(--accent-2)]' : 'bento-tile'}`}>{Number(d.slice(8))}<span className="mt-0.5 flex h-1.5 gap-0.5">{Array.from({ length: Math.min(3, n) }, (_, k) => <i key={k} className="h-1 w-1 rounded-full bg-current opacity-70"/>)}</span></button>; })}
      </div>
    </div>
    <p className="micro mb-1 mt-3">{fmt(picked).toUpperCase()}</p>
    <div className="bento divide-y divide-white/5 p-2">{dayItems.map(renderRow)}{!dayItems.length && <p className="p-3 text-[10px] text-[var(--muted)]">Nothing dated for this day.</p>}</div>
  </Section>;
}

export function TemplatePicker({ onStart }: { onStart: (t: LifeTemplate) => void }) {
  const [open, setOpen] = useState<string | null>(null);
  return <Section title="START FROM A TEMPLATE">
    <p className="mb-2 text-[10px] leading-relaxed text-[var(--muted)]">Ready-made projects with dated next actions. Everything is editable after you create it.</p>
    <div className="space-y-2">{LIFE_TEMPLATES.map(t => <div key={t.id} className="bento p-3">
      <button className="flex w-full items-start justify-between gap-2 text-left" aria-expanded={open === t.id} onClick={() => setOpen(open === t.id ? null : t.id)}>
        <span className="min-w-0"><b className="block text-[12px]">{t.title}</b><span className="text-[9px] text-[var(--muted)]">{t.blurb}</span></span><Chip tone="accent">{t.area}</Chip></button>
      {open === t.id && <div className="mt-2 border-t border-white/5 pt-2"><p className="mb-2 text-[10px] italic text-[var(--muted)]">{t.why}</p>
        <ol className="mb-3 space-y-1 text-[10px]">{t.actions.map((a, i) => <li key={i} className="flex gap-2"><span className="text-[var(--muted)]">{i + 1}.</span><span className="flex-1">{a.title}</span><span className="text-[9px] text-[var(--muted)]">{a.offsetDays ? `day ${a.offsetDays}` : 'today'}</span></li>)}</ol>
        <Btn small variant="grad" onClick={() => { onStart(t); setOpen(null); }}>Create this project</Btn></div>}
    </div>)}</div>
  </Section>;
}

export function StreakBadge({ streak }: { streak: Streak }) {
  return <span className="flex items-center gap-1 text-[9px] text-[var(--muted)]"><Flame size={11} className={streak.current ? 'text-[var(--warn)]' : ''}/>{streak.current}d · best {streak.best}d</span>;
}
export function HeatStrip({ cells, label }: { cells: { date: string; done: boolean }[]; label: string }) {
  return <div role="img" aria-label={`${label}: ${cells.filter(c => c.done).length} of last ${cells.length} days done`} className="flex gap-0.5">{cells.map(c => <i key={c.date} title={c.date} className={`h-2.5 flex-1 rounded-sm ${c.done ? 'grad' : 'bg-white/10'}`}/>)}</div>;
}

export function GoalPaceNote({ pace }: { pace: GoalPace }) {
  if (pace.state === 'active') return <p className="mt-1 text-[9px] text-[var(--muted)]">{pace.remaining} to go · {pace.daysLeft} day{pace.daysLeft === 1 ? '' : 's'} left · about {pace.perWeek}/week needed</p>;
  if (pace.state === 'overdue') return <p className="mt-1 text-[9px] text-[var(--warn)]">Target date passed with {pace.remaining} remaining — extend the date or reduce the target.</p>;
  return null;
}

export function WeeklyStats({ s }: { s: WeeklySummary }) {
  const hrs = `${Math.floor(s.studyMinutes / 60)}h ${s.studyMinutes % 60}m`;
  return <Section title="THIS WEEK, FROM YOUR LOGS">
    <div className="bento p-3"><div className="grid grid-cols-3 gap-2 text-center">
      <div><p className="micro">ROUTINES</p><b className="text-lg">{s.routineRate}%</b><p className="text-[8px] text-[var(--muted)]">{s.routineChecks}/{s.routineOpportunities}</p></div>
      <div><p className="micro">ACTIONS DONE</p><b className="text-lg">{s.actionsCompleted.length}</b><p className="text-[8px] text-[var(--muted)]">Life OS</p></div>
      <div><p className="micro">STUDY</p><b className="text-lg">{hrs}</b><p className="text-[8px] text-[var(--muted)]">logged</p></div></div>
      {s.bestStreak && <p className="mt-2 text-[10px] text-[var(--muted)]">Longest live streak: <b className="text-[var(--ink)]">{s.bestStreak.title}</b> · {s.bestStreak.days} day{s.bestStreak.days === 1 ? '' : 's'}</p>}
      {s.actionsCompleted.length > 0 && <ul className="mt-2 list-disc space-y-0.5 pl-4 text-[10px]">{s.actionsCompleted.slice(0, 5).map((t, i) => <li key={i}>{t}</li>)}</ul>}
      <p className="mt-2 text-[8px] text-[var(--muted)]">Counts only what you logged. Actions completed before this update have no completion date and are not counted.</p></div>
  </Section>;
}
