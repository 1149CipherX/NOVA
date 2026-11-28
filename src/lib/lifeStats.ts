/**
 * Phase 3 — Life OS insights. Pure, read-only calculations over existing data.
 * Date helpers are intentionally local to this file (no imports) so it stays
 * runnable under plain Node for smoke tests.
 */
export type Checks = Record<string, string[]>;

const pad = (n: number) => String(n).padStart(2, '0');
export const dk = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const shiftDay = (key: string, n: number) => { const d = new Date(`${key}T12:00:00`); d.setDate(d.getDate() + n); return dk(d); };
/** Monday of the week containing `key` (matches Life OS weekly review). */
export const weekStart = (key: string) => { const d = new Date(`${key}T12:00:00`); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return dk(d); };

export interface Streak { current: number; best: number; doneToday: boolean }

/** Current streak counts back from today, or from yesterday if today is still open. */
export function routineStreak(checks: Checks, routineId: string, today: string, lookbackDays = 365): Streak {
  const has = (day: string) => (checks[day] ?? []).includes(routineId);
  const doneToday = has(today);
  let current = 0;
  let cursor = doneToday ? today : shiftDay(today, -1);
  while (current < lookbackDays && has(cursor)) { current++; cursor = shiftDay(cursor, -1); }
  let best = 0, run = 0;
  for (let i = lookbackDays; i >= 0; i--) { if (has(shiftDay(today, -i))) { run++; best = Math.max(best, run); } else run = 0; }
  return { current, best, doneToday };
}

/** Oldest → newest, ending today. */
export function routineHeat(checks: Checks, routineId: string, today: string, days = 14): { date: string; done: boolean }[] {
  return Array.from({ length: days }, (_, i) => { const date = shiftDay(today, i - (days - 1)); return { date, done: (checks[date] ?? []).includes(routineId) }; });
}

/** Weeks (Mon-first) of date keys for a month; `null` pads outside the month. */
export function monthGrid(year: number, month0: number): (string | null)[][] {
  const first = new Date(year, month0, 1, 12);
  const lead = (first.getDay() + 6) % 7;
  const days = new Date(year, month0 + 1, 0).getDate();
  const cells: (string | null)[] = [...Array(lead).fill(null), ...Array.from({ length: days }, (_, i) => dk(new Date(year, month0, i + 1, 12)))];
  while (cells.length % 7) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7));
}

export interface GoalPace { state: 'done' | 'no-date' | 'overdue' | 'active'; remaining: number; daysLeft: number | null; perWeek: number | null }
export function goalPace(g: { target: number; progress: number; due?: string }, today: string): GoalPace {
  const remaining = Math.max(0, g.target - g.progress);
  if (remaining === 0) return { state: 'done', remaining, daysLeft: null, perWeek: null };
  if (!g.due || !/^\d{4}-\d{2}-\d{2}$/.test(g.due)) return { state: 'no-date', remaining, daysLeft: null, perWeek: null };
  const daysLeft = Math.round((new Date(`${g.due}T12:00:00`).getTime() - new Date(`${today}T12:00:00`).getTime()) / 86400000);
  if (daysLeft < 0) return { state: 'overdue', remaining, daysLeft, perWeek: null };
  const perWeek = Math.round((remaining / Math.max(1, daysLeft / 7)) * 10) / 10;
  return { state: 'active', remaining, daysLeft, perWeek };
}

export interface WeeklySummary {
  start: string; end: string; daysElapsed: number;
  routineChecks: number; routineOpportunities: number; routineRate: number;
  actionsCompleted: string[]; studyMinutes: number; bestStreak: { title: string; days: number } | null;
}
/** Everything here is derived from data the user already logged; nothing is inferred. */
export function weeklySummary(input: {
  today: string; routines: { id: string; title: string }[]; checks: Checks;
  projects: { tasks: { title: string; done: boolean; doneAt?: string }[] }[];
  sessions: { minutes: number; date: string }[];
}): WeeklySummary {
  const start = weekStart(input.today);
  const days = Array.from({ length: 7 }, (_, i) => shiftDay(start, i)).filter(d => d <= input.today);
  const ids = new Set(input.routines.map(r => r.id));
  const routineChecks = days.reduce((n, d) => n + (input.checks[d] ?? []).filter(id => ids.has(id)).length, 0);
  const routineOpportunities = days.length * input.routines.length;
  const inWeek = (d?: string) => !!d && d >= start && d <= input.today;
  let best: WeeklySummary['bestStreak'] = null;
  for (const r of input.routines) { const s = routineStreak(input.checks, r.id, input.today); if (s.current > 0 && (!best || s.current > best.days)) best = { title: r.title, days: s.current }; }
  return {
    start, end: shiftDay(start, 6), daysElapsed: days.length, routineChecks, routineOpportunities,
    routineRate: routineOpportunities ? Math.round((routineChecks / routineOpportunities) * 100) : 0,
    actionsCompleted: input.projects.flatMap(p => p.tasks.filter(t => t.done && inWeek(t.doneAt)).map(t => t.title)),
    studyMinutes: input.sessions.filter(s => inWeek(s.date)).reduce((n, s) => n + (Number(s.minutes) || 0), 0),
    bestStreak: best,
  };
}
