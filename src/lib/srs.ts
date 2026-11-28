// SM-2–style spaced repetition. Deterministic, local, no magic.

export interface SrsCard {
  id: string;
  subject: string;
  front: string;
  back: string;
  ease: number;       // starts 2.5
  interval: number;   // days
  reps: number;
  lapses: number;
  due: string;        // ISO
  created: string;
}

export type Grade = 0 | 1 | 2 | 3; // Again, Hard, Good, Easy
export const GRADES: { g: Grade; label: string; color: string }[] = [
  { g: 0, label: 'Again', color: 'var(--bad)' },
  { g: 1, label: 'Hard', color: 'var(--warn)' },
  { g: 2, label: 'Good', color: 'var(--ok)' },
  { g: 3, label: 'Easy', color: 'var(--accent-2)' },
];

export function schedule(card: SrsCard, grade: Grade, now = new Date()): SrsCard {
  let { ease, interval, reps, lapses } = card;
  if (grade === 0) {
    reps = 0; lapses += 1; interval = 0; ease = Math.max(1.3, ease - 0.2);
  } else {
    if (reps === 0) interval = grade === 3 ? 3 : 1;
    else if (reps === 1) interval = grade === 1 ? 3 : 6;
    else interval = Math.round(interval * (grade === 1 ? 1.2 : grade === 3 ? ease * 1.3 : ease));
    ease = Math.max(1.3, ease + (grade === 1 ? -0.15 : grade === 3 ? 0.15 : 0));
    reps += 1;
    interval = Math.min(interval, 365);
  }
  const due = new Date(now);
  if (interval === 0) due.setMinutes(due.getMinutes() + 10);
  else due.setDate(due.getDate() + interval);
  return { ...card, ease, interval, reps, lapses, due: due.toISOString() };
}

export function previewInterval(card: SrsCard, grade: Grade): string {
  const next = schedule(card, grade);
  if (next.interval === 0) return '10m';
  if (next.interval === 1) return '1d';
  if (next.interval < 30) return `${next.interval}d`;
  if (next.interval < 365) return `${Math.round(next.interval / 30)}mo`;
  return '1y';
}

export const isDue = (c: SrsCard, now = new Date()) => new Date(c.due).getTime() <= now.getTime();
export const dueCards = (cards: SrsCard[]) => cards.filter(c => isDue(c)).sort((a, b) => a.due.localeCompare(b.due));

/**
 * Interleaved Weak-First ordering: groups due cards by subject, sorts each subject bucket
 * by highest lapses & lowest ease first, then interleaves across subjects round-robin.
 */
export function interleaveDueCards(cards: SrsCard[], now = new Date()): SrsCard[] {
  const due = cards.filter(c => isDue(c, now));
  const buckets = new Map<string, SrsCard[]>();
  for (const c of due) {
    const key = c.subject || 'General';
    const arr = buckets.get(key) ?? [];
    arr.push(c);
    buckets.set(key, arr);
  }
  const queues = [...buckets.values()].map(arr =>
    arr.sort((a, b) => (b.lapses - a.lapses) || (a.ease - b.ease) || a.due.localeCompare(b.due)),
  );
  // Put highest-lapse subject bucket first cleanly
  queues.sort((a, b) => (b[0]?.lapses ?? 0) - (a[0]?.lapses ?? 0));
  const out: SrsCard[] = [];
  let idx = 0;
  while (out.length < due.length) {
    let pushed = false;
    for (const q of queues) {
      if (idx < q.length) {
        out.push(q[idx]);
        pushed = true;
      }
    }
    if (!pushed) break;
    idx++;
  }
  return out;
}

export function retentionStats(cards: SrsCard[]): { total: number; mature: number; learning: number; fresh: number; avgEase: number } {
  let mature = 0, learning = 0, fresh = 0, easeSum = 0;
  for (const c of cards) {
    easeSum += c.ease || 2.5;
    if (c.interval >= 21) mature++;
    else if (c.reps > 0) learning++;
    else fresh++;
  }
  return { total: cards.length, mature, learning, fresh, avgEase: cards.length ? easeSum / cards.length : 2.5 };
}