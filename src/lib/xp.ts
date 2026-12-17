import { lsGet, lsSet } from './storage';
import { dayKey, yesterdayKey } from './utils';

export interface Streak { count: number; last: string }

export const levelOf = (total: number) => Math.floor(Math.sqrt(Math.max(0, total) / 100)) + 1;
export const levelFloor = (level: number) => 100 * (level - 1) * (level - 1);
export const xpToNext = (total: number) => {
  const l = levelOf(total);
  return levelFloor(l + 1) - total;
};
export const levelProgress = (total: number) => {
  const l = levelOf(total);
  const lo = levelFloor(l), hi = levelFloor(l + 1);
  return (total - lo) / (hi - lo);
};

export function getStreak(): Streak {
  const s = lsGet<Streak>('nova_daily_streak', { count: 0, last: '' });
  if (!Number.isInteger(s.count) || s.count < 0 || s.count > 2000) return { count: 0, last: '' };
  if (s.last && !/^\d{4}-\d{2}-\d{2}$/.test(s.last)) return { count: 0, last: '' };
  if (s.last && s.last > dayKey()) return { count: 0, last: '' }; // reject future-dated streak
  // A genuine gap (missed a whole day) resets the visible streak to 0.
  if (s.last && s.last !== dayKey() && s.last !== yesterdayKey()) return { count: 0, last: s.last };
  return s;
}
export const getTotalXp = () => {
  const raw = lsGet<number>('nova_xp_total', 0);
  if (typeof raw !== 'number' || !Number.isFinite(raw) || raw < 0) return 0;
  return Math.min(500000, Math.trunc(raw));
};
export const getXpHistory = () => {
  const raw = lsGet<Record<string, number>>('nova_xp_history', {});
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const today = dayKey();
  const clean: Record<string, number> = {};
  for (const [k, v] of Object.entries(raw)) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(k) && k <= today && typeof v === 'number' && Number.isFinite(v) && v >= 0) {
      clean[k] = Math.min(5000, Math.trunc(v));
    }
  }
  return clean;
};
export const todayXp = () => getXpHistory()[dayKey()] ?? 0;

export function addXp(amount: number, source: string) {
  if (!Number.isFinite(amount) || amount <= 0) return;
  const clampedAmount = Math.min(250, Math.round(amount));
  const before = getTotalXp();
  const total = Math.min(500000, before + clampedAmount);
  lsSet('nova_xp_total', total);

  const hist = getXpHistory();
  const today = dayKey();
  hist[today] = Math.min(5000, (hist[today] ?? 0) + clampedAmount);
  // keep at most 400 days of history
  const keys = Object.keys(hist).sort();
  while (keys.length > 400) delete hist[keys.shift()!];
  lsSet('nova_xp_history', hist);

  const s = lsGet<Streak>('nova_daily_streak', { count: 0, last: '' });
  if (s.last !== today) {
    const count = s.last === yesterdayKey() ? s.count + 1 : 1;
    lsSet('nova_daily_streak', { count, last: today });
  }

  window.dispatchEvent(new CustomEvent('nova:xp', { detail: { amount, source, total } }));

  if (levelOf(total) > levelOf(before)) {
    window.dispatchEvent(new CustomEvent('nova:confetti'));
    window.dispatchEvent(new CustomEvent('nova:toast', {
      detail: { title: `Level ${levelOf(total)} reached`, body: `${total.toLocaleString()} XP total. Quietly, steadily earned.`, urgency: 'hard', mascot: 'excited' },
    }));
  }
}