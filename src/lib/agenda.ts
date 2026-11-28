/**
 * Phase 3 — Unified agenda.
 *
 * A pure, read-only projection over data that already lives in NOVA's stores
 * (Study Planner tasks, Life OS actions and goals, reminders). It never writes,
 * never stores its own copy, and has no imports so it can be unit-tested in Node.
 * Source modules remain the single source of truth.
 */

export type Priority = 'High' | 'Normal' | 'Low';
export type AgendaSource = 'study' | 'lifeos' | 'goal' | 'reminder';

export interface AgendaStudyTask { id: string; title: string; due: string; priority?: Priority; done: boolean }
export interface AgendaLifeAction { id: string; title: string; done: boolean; due?: string; priority?: Priority }
export interface AgendaLifeProject { id: string; title: string; tasks: AgendaLifeAction[] }
export interface AgendaGoal { id: string; title: string; target: number; progress: number; due?: string }
export interface AgendaReminder { id: string; title: string; at: string; fired?: boolean }

export interface AgendaInput {
  studyTasks?: AgendaStudyTask[];
  projects?: AgendaLifeProject[];
  goals?: AgendaGoal[];
  reminders?: AgendaReminder[];
}

export interface AgendaItem {
  key: string;
  source: AgendaSource;
  /** Source record id (for Life OS actions, the action id; `projectId` is also set). */
  id: string;
  projectId?: string;
  title: string;
  /** Local YYYY-MM-DD, or '' when undated. */
  date: string;
  /** Local HH:MM for reminders. */
  time?: string;
  priority?: Priority;
  context?: string;
}

export interface Agenda {
  today: string;
  horizonEnd: string;
  overdue: AgendaItem[];
  dueToday: AgendaItem[];
  upcoming: { date: string; items: AgendaItem[] }[];
  undated: AgendaItem[];
  counts: { overdue: number; today: number; upcoming: number; undated: number };
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export const isDateKey = (value: unknown): value is string => {
  if (typeof value !== 'string' || !DATE_RE.test(value)) return false;
  const d = new Date(`${value}T12:00:00`);
  return Number.isFinite(d.getTime()) && toDateKey(d) === value;
};

export const toDateKey = (d: Date): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Adds calendar days in local time (noon anchor avoids DST edge cases). */
export const addDays = (dateKey: string, n: number): string => {
  const d = new Date(`${dateKey}T12:00:00`);
  d.setDate(d.getDate() + n);
  return toDateKey(d);
};

const rank: Record<Priority, number> = { High: 0, Normal: 1, Low: 2 };
const prio = (p?: Priority) => rank[p ?? 'Normal'] ?? 1;

const compare = (a: AgendaItem, b: AgendaItem) =>
  a.date.localeCompare(b.date) ||
  (a.time ?? '99:99').localeCompare(b.time ?? '99:99') ||
  prio(a.priority) - prio(b.priority) ||
  a.title.localeCompare(b.title);

/** All open, valid items from every source, undated included. */
export function collectAgendaItems(input: AgendaInput): AgendaItem[] {
  const items: AgendaItem[] = [];

  for (const t of input.studyTasks ?? []) {
    if (!t || t.done || !t.title) continue;
    items.push({ key: `study:${t.id}`, source: 'study', id: t.id, title: t.title, date: isDateKey(t.due) ? t.due : '', priority: t.priority, context: 'Study Planner' });
  }

  for (const p of input.projects ?? []) {
    for (const a of p?.tasks ?? []) {
      if (!a || a.done || !a.title) continue;
      items.push({ key: `lifeos:${p.id}:${a.id}`, source: 'lifeos', id: a.id, projectId: p.id, title: a.title, date: isDateKey(a.due) ? a.due : '', priority: a.priority, context: p.title });
    }
  }

  for (const g of input.goals ?? []) {
    if (!g || !g.title || g.progress >= g.target || !isDateKey(g.due)) continue;
    items.push({ key: `goal:${g.id}`, source: 'goal', id: g.id, title: g.title, date: g.due, context: `Goal · ${g.progress}/${g.target}` });
  }

  for (const r of input.reminders ?? []) {
    if (!r || r.fired || !r.title) continue;
    const at = new Date(r.at);
    if (!Number.isFinite(at.getTime())) continue;
    items.push({
      key: `reminder:${r.id}`, source: 'reminder', id: r.id, title: r.title, date: toDateKey(at),
      time: `${String(at.getHours()).padStart(2, '0')}:${String(at.getMinutes()).padStart(2, '0')}`, context: 'Reminder',
    });
  }

  return items;
}

export function buildAgenda(input: AgendaInput, today: string, horizonDays = 7): Agenda {
  const items = collectAgendaItems(input);
  const horizonEnd = addDays(today, Math.max(1, horizonDays));
  const dated = items.filter(i => i.date).sort(compare);
  const overdue = dated.filter(i => i.date < today && i.source !== 'reminder');
  const dueToday = dated.filter(i => i.date === today);
  const inWindow = dated.filter(i => i.date > today && i.date <= horizonEnd);
  const undated = items.filter(i => !i.date && i.source === 'lifeos').sort((a, b) => prio(a.priority) - prio(b.priority) || a.title.localeCompare(b.title));

  const byDate = new Map<string, AgendaItem[]>();
  for (const i of inWindow) byDate.set(i.date, [...(byDate.get(i.date) ?? []), i]);
  const upcoming = [...byDate.entries()].map(([date, list]) => ({ date, items: list }));

  return {
    today, horizonEnd, overdue, dueToday, upcoming, undated,
    counts: { overdue: overdue.length, today: dueToday.length, upcoming: inWindow.length, undated: undated.length },
  };
}
