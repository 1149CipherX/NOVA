// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · SEASONAL, NATIONAL & PERSONAL BIRTHDAY CELEBRATION ENGINE
// Recognizes special calendar days (Christmas, Quaid-e-Azam Day, Independence
// Day, Pakistan Day, Defence Day, Iqbal Day, New Year, Earth Day, Teachers Day,
// Students Day, Eid) PLUS the user's own Birthday, with event-specific UI colors,
// confetti palettes, celebratory chimes, and online Wikipedia + Archive.org music.
// ═════════════════════════════════════════════════════════════════════════════
import { isOnlineNow, netJson } from './netClient';
import { getSettings, lsGet, lsSet } from './storage';

export interface CelebrationDay {
  id: string;
  month: number; // 1–12, or 0 for dynamic/manual
  day: number;
  title: string;
  badge: string;
  emoji: string;
  greeting: string;
  subline: string;
  accentA: string;
  accentB: string;
  accentC: string;
  confettiColors: string[];
  melodyKind: 'birthday' | 'festive' | 'anthem';
  mascotEmotion: 'excited' | 'proud' | 'love';
  wikiTitle: string;
  onlineMusicQuery: string;
  archiveQuery: string;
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
    accentC: '#fbbf24',
    confettiColors: ['#10b981', '#ef4444', '#fbbf24', '#ffffff', '#22c55e'],
    melodyKind: 'festive',
    mascotEmotion: 'excited',
    wikiTitle: 'Muhammad_Ali_Jinnah',
    onlineMusicQuery: 'Christmas instrumental piano LoFi joyful',
    archiveQuery: 'christmas instrumental carol musicbox',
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
    accentA: '#15803d',
    accentB: '#22c55e',
    accentC: '#f8fafc',
    confettiColors: ['#15803d', '#22c55e', '#ffffff', '#10b981', '#bbf7d0'],
    melodyKind: 'anthem',
    mascotEmotion: 'proud',
    wikiTitle: 'Independence_Day_(Pakistan)',
    onlineMusicQuery: 'Dil Dil Pakistan instrumental patriotic music',
    archiveQuery: 'pakistan national anthem instrumental',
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
    accentC: '#fbbf24',
    confettiColors: ['#15803d', '#10b981', '#ffffff', '#fbbf24'],
    melodyKind: 'anthem',
    mascotEmotion: 'proud',
    wikiTitle: 'Lahore_Resolution',
    onlineMusicQuery: 'Pakistan Day patriotic instrumental orchestra',
    archiveQuery: 'pakistan march orchestral instrumental',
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
    accentC: '#ffffff',
    confettiColors: ['#16a34a', '#eab308', '#ffffff', '#22c55e'],
    melodyKind: 'anthem',
    mascotEmotion: 'proud',
    wikiTitle: 'Defence_Day_(Pakistan)',
    onlineMusicQuery: 'Pakistani patriotic instrumental tribute',
    archiveQuery: 'heroic orchestral fanfare instrumental',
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
    accentC: '#f59e0b',
    confettiColors: ['#8b5cf6', '#10b981', '#f59e0b', '#c4b5fd'],
    melodyKind: 'anthem',
    mascotEmotion: 'proud',
    wikiTitle: 'Muhammad_Iqbal',
    onlineMusicQuery: 'Allama Iqbal Shikwa Lab Pe Aati Hai instrumental',
    archiveQuery: 'sufi flute classical peaceful instrumental',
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
    accentC: '#ec4899',
    confettiColors: ['#6366f1', '#f59e0b', '#ec4899', '#22d3ee', '#ffffff'],
    melodyKind: 'festive',
    mascotEmotion: 'excited',
    wikiTitle: 'New_Year',
    onlineMusicQuery: 'Happy New Year celebratory upbeat instrumental',
    archiveQuery: 'new year celebration upbeat instrumental',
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
    accentC: '#38bdf8',
    confettiColors: ['#0ea5e9', '#22c55e', '#38bdf8', '#86efac'],
    melodyKind: 'festive',
    mascotEmotion: 'love',
    wikiTitle: 'Earth_Day',
    onlineMusicQuery: 'Nature ambient acoustic earth day music',
    archiveQuery: 'nature peaceful forest stream ambient',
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
    accentC: '#a855f7',
    confettiColors: ['#f59e0b', '#38bdf8', '#a855f7', '#fde68a'],
    melodyKind: 'festive',
    mascotEmotion: 'love',
    wikiTitle: 'World_Teachers%27_Day',
    onlineMusicQuery: 'Inspiring uplifting piano study music',
    archiveQuery: 'uplifting piano inspiration acoustic',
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
    accentC: '#22d3ee',
    confettiColors: ['#ec4899', '#8b5cf6', '#22d3ee', '#facc15'],
    melodyKind: 'festive',
    mascotEmotion: 'excited',
    wikiTitle: 'International_Students%27_Day',
    onlineMusicQuery: 'Motivational focus beats lofi study',
    archiveQuery: 'lofi chill beats study instrumental',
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
    accentC: '#f59e0b',
    confettiColors: ['#eab308', '#10b981', '#fef08a', '#ffffff'],
    melodyKind: 'festive',
    mascotEmotion: 'love',
    wikiTitle: 'Eid_al-Fitr',
    onlineMusicQuery: 'Eid nasheed peaceful instrumental background',
    archiveQuery: 'peaceful eastern oud flute instrumental',
  },
];

export interface CelebrationState {
  overrideId: string | null; // 'auto' / null uses system calendar date; 'off' disables; 'user-birthday' or preset id forces preview
  dismissedKey: string;
}

export interface CelebrationOnlineData {
  wikiSummary?: string;
  wikiUrl?: string;
  wikiThumb?: string;
  audioTitle?: string;
  audioUrl?: string;
  audioCreator?: string;
}

const CELEBRATION_CFG_KEY = 'nova_celebration_cfg';
const onlineCache = new Map<string, CelebrationOnlineData>();

export function buildUserBirthdayCelebration(now = new Date()): CelebrationDay {
  const s = getSettings();
  const cleanName = (s.name || 'Friend').trim();
  const rawBday = (s.birthday || '').trim();
  let ageNote = '';
  let badge = 'Personal Special Day · Birthday';
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(rawBday);
  if (m) {
    const birthYr = Number(m[1]);
    const age = now.getFullYear() - birthYr;
    if (age >= 5 && age <= 110) {
      ageNote = ` Turning ${age}!`;
    }
    badge = `${m[2]}-${m[3]} ·${ageNote || ''} Birthday`;
  }
  return {
    id: 'user-birthday',
    month: m ? Number(m[2]) : now.getMonth() + 1,
    day: m ? Number(m[3]) : now.getDate(),
    title: `${cleanName}'s Birthday`,
    badge: badge.trim(),
    emoji: '🎂🎉🥳',
    greeting: `Happy Birthday, ${cleanName}!${ageNote}`,
    subline: 'Make a wish, unlock birthday aura colors & celebrate your special day with NOVA.',
    accentA: '#ec4899',
    accentB: '#8b5cf6',
    accentC: '#fbbf24',
    confettiColors: ['#ec4899', '#8b5cf6', '#fbbf24', '#22d3ee', '#34d399', '#ffffff'],
    melodyKind: 'birthday',
    mascotEmotion: 'love',
    wikiTitle: 'Birthday',
    onlineMusicQuery: 'Happy Birthday instrumental celebration song',
    archiveQuery: 'happy birthday celebration instrumental piano',
  };
}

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

/** Returns today's active personal birthday, seasonal celebration (or manual preview override), or null if none/dismissed. */
export function getActiveCelebration(now = new Date()): CelebrationDay | null {
  const cfg = getCelebrationConfig();
  if (cfg.overrideId === 'off') return null;
  if (cfg.overrideId === 'user-birthday') {
    return buildUserBirthdayCelebration(now);
  }
  if (cfg.overrideId && cfg.overrideId !== 'auto') {
    return CELEBRATION_DAYS.find(c => c.id === cfg.overrideId) ?? null;
  }
  const m = now.getMonth() + 1;
  const d = now.getDate();
  const stamp = `${now.getFullYear()}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  if (cfg.dismissedKey === stamp) return null;

  // Check User Birthday match first (personal special day!)
  const bday = (getSettings().birthday || '').trim();
  const bMatch = /^\d{4}-(\d{2})-(\d{2})$/.exec(bday);
  if (bMatch && Number(bMatch[1]) === m && Number(bMatch[2]) === d) {
    const bDayObj = buildUserBirthdayCelebration(now);
    const cal = CELEBRATION_DAYS.find(c => c.month === m && c.day === d);
    if (cal) {
      return {
        ...bDayObj,
        badge: `${bDayObj.badge} · ${cal.title}`,
        subline: `${bDayObj.subline} Also today: ${cal.greeting}`,
      };
    }
    return bDayObj;
  }

  return CELEBRATION_DAYS.find(c => c.month === m && c.day === d) ?? null;
}

/** Applies or clears event-specific UI theme accent colors on the root document. */
export function applyCelebrationColors(day: CelebrationDay | null): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (!day) {
    root.removeAttribute('data-celebration-aura');
    root.style.removeProperty('--celeb-a');
    root.style.removeProperty('--celeb-b');
    root.style.removeProperty('--celeb-c');
    return;
  }
  root.setAttribute('data-celebration-aura', day.id);
  root.style.setProperty('--accent', day.accentA);
  root.style.setProperty('--accent-2', day.accentB);
  root.style.setProperty('--glow', `${day.accentA}55`);
  root.style.setProperty('--celeb-a', day.accentA);
  root.style.setProperty('--celeb-b', day.accentB);
  root.style.setProperty('--celeb-c', day.accentC);
}

/** Fetches live online cultural facts (Wikipedia REST) & festive audio (Archive.org) for any celebration day. */
export async function fetchCelebrationOnlineData(day: CelebrationDay): Promise<CelebrationOnlineData> {
  const cached = onlineCache.get(day.id);
  if (cached) return cached;
  if (!isOnlineNow()) return {};

  const result: CelebrationOnlineData = {};

  // 1. Wikipedia summary
  try {
    const wikiRes = await netJson<{
      extract?: string;
      thumbnail?: { source?: string };
      content_urls?: { mobile?: { page?: string } };
    }>({
      providerId: 'wikipedia',
      url: `https://en.wikipedia.org/api/rest_v1/page/summary/${day.wikiTitle}`,
      timeoutMs: 6000,
    });
    if (wikiRes.ok && wikiRes.data?.extract) {
      result.wikiSummary = wikiRes.data.extract.slice(0, 320);
      result.wikiUrl = wikiRes.data.content_urls?.mobile?.page;
      result.wikiThumb = wikiRes.data.thumbnail?.source;
    }
  } catch { /* offline or blocked */ }

  // 2. Internet Archive public-domain audio lookup
  try {
    const q = encodeURIComponent(`(${day.archiveQuery}) AND mediatype:(audio)`);
    const searchUrl = `https://archive.org/advancedsearch.php?q=${q}&fl[]=identifier,title,creator&rows=5&output=json`;
    const iaSearch = await netJson<{
      response?: { docs?: Array<{ identifier?: string; title?: string; creator?: string | string[] }> };
    }>({
      providerId: 'archive-org',
      url: searchUrl,
      timeoutMs: 7000,
    });
    const docs = iaSearch.ok ? iaSearch.data?.response?.docs ?? [] : [];
    for (const doc of docs.slice(0, 3)) {
      if (!doc?.identifier) continue;
      const metaRes = await netJson<{
        files?: Array<{ name?: string; format?: string }>;
      }>({
        providerId: 'archive-org',
        url: `https://archive.org/metadata/${encodeURIComponent(doc.identifier)}/files`,
        timeoutMs: 6000,
      });
      const files = metaRes.ok && Array.isArray(metaRes.data?.files) ? metaRes.data.files : [];
      const audioFile = files.find(f => typeof f.name === 'string' && /\.(mp3|ogg|m4a)$/i.test(f.name) && !f.name.startsWith('__'));
      if (audioFile?.name) {
        result.audioUrl = `https://archive.org/download/${encodeURIComponent(doc.identifier)}/${encodeURIComponent(audioFile.name).replace(/%2F/g, '/')}`;
        result.audioTitle = doc.title || audioFile.name;
        result.audioCreator = Array.isArray(doc.creator) ? doc.creator[0] : (doc.creator || 'Internet Archive');
        break;
      }
    }
  } catch { /* offline or archive unavailable */ }

  if (result.wikiSummary || result.audioUrl) onlineCache.set(day.id, result);
  return result;
}
