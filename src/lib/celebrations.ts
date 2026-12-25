// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · SEASONAL & CULTURAL CELEBRATION ENGINE
// Recognizes special calendar days (Christmas, Quaid-e-Azam Day, Independence
// Day, Pakistan Day, Defence Day, Iqbal Day, New Year, Earth Day, Teachers Day,
// Students Day, & selectable festive overlays) with confetti, greeting & mood.
// ═════════════════════════════════════════════════════════════════════════════
import { lsGet, lsSet } from './storage';

export interface CelebrationDay {
  id: string;
  month: number; // 1–12, or 0 for custom/manual toggleable lunar events
  day: number;
  title: string;
  badge: string;
  emoji: string;
  greeting: string;
  subline: string;
  accentA: string;
  accentB: string;
  mascotEmotion: 'excited' | 'proud' | 'love';
}

export const CELEBRATION_DAYS: CelebrationDay[] = [
  {
    id: 'christmas-quaid',
    month: 12,
    day: 25,
    title: 'Christmas & Quaid-e-Azam Day',
    badge: 'Dec 25 · Dual Celebration',
    emoji: '🎄✨🇵🇰',
    greeting: 'Merry Christmas & Happy Quaid-e-Azam Day!',
    subline: 'Joy, gratitude & Faith, Unity, Discipline — celebrate the season and stay consistent today.',
    accentA: '#10b981',
    accentB: '#ef4444',
    mascotEmotion: 'excited',
  },
  {
    id: 'independence-day',
    month: 8,
    day: 14,
    title: 'Pakistan Independence Day',
    badge: '14 August · Youm-e-Azadi',
    emoji: '🇵🇰🎆✨',
    greeting: 'Happy Independence Day · 14th August!',
    subline: 'Pakistan Zindabad — honour progress with purpose, knowledge & dedication.',
    accentA: '#16a34a',
    accentB: '#22c55e',
    mascotEmotion: 'proud',
  },
  {
    id: 'pakistan-day',
    month: 3,
    day: 23,
    title: 'Pakistan Resolution Day',
    badge: '23 March · Youm-e-Pakistan',
    emoji: '🇵🇰🌟',
    greeting: 'Happy Pakistan Day · 23rd March!',
    subline: 'Built on vision and unity — make today count toward your future goals.',
    accentA: '#15803d',
    accentB: '#10b981',
    mascotEmotion: 'proud',
  },
  {
    id: 'defence-day',
    month: 9,
    day: 6,
    title: 'Defence Day',
    badge: '6 September · Youm-e-Difaa',
    emoji: '🛡️🇵🇰',
    greeting: 'Saluting Courage on Defence Day',
    subline: 'Courage, service & resilience — push through tough topics cleanly today.',
    accentA: '#16a34a',
    accentB: '#eab308',
    mascotEmotion: 'proud',
  },
  {
    id: 'iqbal-day',
    month: 11,
    day: 9,
    title: 'Allama Iqbal Day',
    badge: '9 November · Khudi & Thought',
    emoji: '✒️📖✨',
    greeting: 'Iqbal Day · Awaken Your Potential',
    subline: '“Elevate your own self so high that fate itself asks what you desire.”',
    accentA: '#8b5cf6',
    accentB: '#10b981',
    mascotEmotion: 'proud',
  },
  {
    id: 'new-year',
    month: 1,
    day: 1,
    title: 'New Year Fresh Chapter',
    badge: '1 January · Fresh Start',
    emoji: '🎆🎉✨',
    greeting: 'Happy New Year! Brand-New Streak Horizon',
    subline: 'Set clear daily targets, safeguard your streak & build steady habits all year.',
    accentA: '#6366f1',
    accentB: '#f59e0b',
    mascotEmotion: 'excited',
  },
  {
    id: 'earth-day',
    month: 4,
    day: 22,
    title: 'World Earth Day',
    badge: '22 April · Live Earth',
    emoji: '🌍🌿✨',
    greeting: 'Happy Earth Day!',
    subline: 'Check Live Earth & Weather today — small mindful habits protect a whole world.',
    accentA: '#0ea5e9',
    accentB: '#22c55e',
    mascotEmotion: 'love',
  },
  {
    id: 'teachers-day',
    month: 10,
    day: 5,
    title: 'World Teachers’ Day',
    badge: '5 October · Mentors',
    emoji: '🎓💡',
    greeting: 'Happy Teachers’ Day!',
    subline: 'Thank a teacher or mentor today and pay it forward through focused learning.',
    accentA: '#f59e0b',
    accentB: '#38bdf8',
    mascotEmotion: 'love',
  },
  {
    id: 'students-day',
    month: 11,
    day: 17,
    title: 'International Students’ Day',
    badge: '17 November · HSSC-II Pride',
    emoji: '🚀📚✨',
    greeting: 'Happy Students’ Day!',
    subline: 'Celebrating every student building discipline brick by brick.',
    accentA: '#ec4899',
    accentB: '#8b5cf6',
    mascotEmotion: 'excited',
  },
  {
    id: 'eid-mubarak',
    month: 0,
    day: 0,
    title: 'Eid Mubarak Festival',
    badge: 'Festive Mode · Crescent Joy',
    emoji: '🌙✨🎉',
    greeting: 'Eid Mubarak!',
    subline: 'Wishing peace, joy & warmth to you and your family today.',
    accentA: '#eab308',
    accentB: '#10b981',
    mascotEmotion: 'love',
  },
];

export interface CelebrationState {
  overrideId: string | null; // 'auto' / null uses system calendar date; 'off' disables; else forces celebration ID
  dismissedKey: string;
}

const CELEBRATION_CFG_KEY = 'nova_celebration_cfg';

export function getCelebrationConfig(): CelebrationState {
  return lsGet<CelebrationState>(CELEBRATION_CFG_KEY, { overrideId: null, dismissedKey: '' });
}

export function setCelebrationOverride(overrideId: string | null): void {
  const cur = getCelebrationConfig();
  lsSet(CELEBRATION_CFG_KEY, { ...cur, overrideId, dismissedKey: '' });
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('nova:settings'));
}

export function dismissCelebrationBanner(dateStamp: string): void {
  const cur = getCelebrationConfig();
  lsSet(CELEBRATION_CFG_KEY, { ...cur, dismissedKey: dateStamp });
}

/** Returns today's active seasonal celebration (or manual preview override), or null if none/dismissed. */
export function getActiveCelebration(now = new Date()): CelebrationDay | null {
  const cfg = getCelebrationConfig();
  if (cfg.overrideId === 'off') return null;
  if (cfg.overrideId && cfg.overrideId !== 'auto') {
    return CELEBRATION_DAYS.find(c => c.id === cfg.overrideId) ?? null;
  }
  const m = now.getMonth() + 1;
  const d = now.getDate();
  const stamp = `${now.getFullYear()}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  if (cfg.dismissedKey === stamp) return null;
  return CELEBRATION_DAYS.find(c => c.month === m && c.day === d) ?? null;
}
