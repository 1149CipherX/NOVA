// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · MODULE USAGE & TIME-SPENT TRACKER (`src/lib/usageTracker.ts`)
// Records active foreground time & visits per module offline, and derives
// personalized recommendations based on where the user spends the most time.
// ═════════════════════════════════════════════════════════════════════════════
import { lsGet, lsSet, type ContentMode, type NovaSettings } from './storage';
import { isModuleAllowedInMode, moduleById } from '@/modules/registry';
import { dayKey } from './utils';

export interface ModuleUsageStat {
  seconds: number;
  visits: number;
  lastVisitedAt: string;
}

export interface UsageHistoryStore {
  modules: Record<string, ModuleUsageStat>;
  daily: Record<string, Record<string, number>>; // YYYY-MM-DD -> moduleId -> seconds
  hours?: Record<string, number>; // "0".."23" -> engagement weight
}

const EMPTY_USAGE: UsageHistoryStore = { modules: {}, daily: {}, hours: {} };
const IGNORE_MODS = new Set(['home', 'more']);

export function getUsageHistory(): UsageHistoryStore {
  const raw = lsGet<Partial<UsageHistoryStore>>('nova_usage_history', EMPTY_USAGE);
  return {
    modules: raw?.modules && typeof raw.modules === 'object' ? raw.modules : {},
    daily: raw?.daily && typeof raw.daily === 'object' ? raw.daily : {},
    hours: raw?.hours && typeof raw.hours === 'object' ? raw.hours : {},
  };
}

function saveUsageHistory(store: UsageHistoryStore): void {
  // Bound daily buckets cleanly to the most recent 14 days so localStorage stays compact.
  const days = Object.keys(store.daily).sort().slice(-14);
  const prunedDaily: Record<string, Record<string, number>> = {};
  for (const d of days) prunedDaily[d] = store.daily[d];
  lsSet('nova_usage_history', { modules: store.modules, daily: prunedDaily, hours: store.hours ?? {} });
}

export function getAdaptiveActiveHours(topN = 3): { hour: number; weight: number; hhmm: string; label: string }[] {
  const hMap = getUsageHistory().hours ?? {};
  const list: { hour: number; weight: number; hhmm: string; label: string }[] = [];
  for (let h = 6; h <= 22; h++) {
    const w = Number(hMap[String(h)]) || 0;
    if (w <= 0) continue;
    const hh = String(h).padStart(2, '0');
    const ap = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 === 0 ? 12 : h % 12;
    list.push({ hour: h, weight: w, hhmm: `${hh}:15`, label: `${h12}:15 ${ap}` });
  }
  return list.sort((a, b) => b.weight - a.weight).slice(0, topN);
}

export interface DailyUsageBar {
  day: string;
  label: string;
  seconds: number;
  pct: number;
  topModName?: string;
}

export function getDailyUsageSeries(days = 7): DailyUsageBar[] {
  const daily = getUsageHistory().daily ?? {};
  const out: { day: string; label: string; seconds: number; topModName?: string }[] = [];
  const now = new Date();
  let maxSecs = 1;
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    const dk = dayKey(d);
    const bucket = daily[dk] ?? {};
    let total = 0;
    let bestId = '';
    let bestSecs = 0;
    for (const [mId, sec] of Object.entries(bucket)) {
      const s = Number(sec) || 0;
      total += s;
      if (s > bestSecs) { bestSecs = s; bestId = mId; }
    }
    if (total > maxSecs) maxSecs = total;
    out.push({
      day: dk,
      label: ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'][d.getDay()],
      seconds: total,
      topModName: bestId ? (moduleById(bestId)?.name ?? bestId) : undefined,
    });
  }
  return out.map(x => ({ ...x, pct: x.seconds > 0 ? Math.max(8, Math.round((x.seconds / maxSecs) * 100)) : 0 }));
}

export function markModuleVisit(moduleId: string): void {
  if (!moduleId || IGNORE_MODS.has(moduleId)) return;
  const store = getUsageHistory();
  const prev = store.modules[moduleId] ?? { seconds: 0, visits: 0, lastVisitedAt: new Date().toISOString() };
  store.modules[moduleId] = {
    seconds: prev.seconds,
    visits: prev.visits + 1,
    lastVisitedAt: new Date().toISOString(),
  };
  const h = String(new Date().getHours());
  if (!store.hours) store.hours = {};
  store.hours[h] = (Number(store.hours[h]) || 0) + 2;
  saveUsageHistory(store);
}

export function recordModuleSeconds(moduleId: string, seconds: number): void {
  const delta = Math.round(seconds);
  if (!moduleId || IGNORE_MODS.has(moduleId) || !Number.isFinite(delta) || delta <= 0) return;
  const capped = Math.min(delta, 600); // guard against sleep-wake clock jumps
  const store = getUsageHistory();
  const prev = store.modules[moduleId] ?? { seconds: 0, visits: 1, lastVisitedAt: new Date().toISOString() };
  const today = dayKey();
  store.modules[moduleId] = {
    seconds: prev.seconds + capped,
    visits: Math.max(1, prev.visits),
    lastVisitedAt: new Date().toISOString(),
  };
  if (!store.daily[today]) store.daily[today] = {};
  store.daily[today][moduleId] = (store.daily[today][moduleId] ?? 0) + capped;
  const h = String(new Date().getHours());
  if (!store.hours) store.hours = {};
  store.hours[h] = (Number(store.hours[h]) || 0) + Math.max(1, Math.round(capped / 15));
  saveUsageHistory(store);
}

export function resetUsageHistory(): void {
  lsSet('nova_usage_history', EMPTY_USAGE);
}

export function formatDurationShort(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m${s % 60 >= 10 && m < 10 ? ` ${s % 60}s` : ''}`;
  const h = Math.floor(m / 60);
  const remM = m % 60;
  return remM > 0 ? `${h}h ${remM}m` : `${h}h`;
}

// Companion affinity map: when a user spends significant time in a module, suggest complementary modules.
const COMPANIONS: Record<string, { label: string; mates: { id: string; reason: string }[] }> = {
  pythonlab: { label: 'Coding & Algorithms', mates: [{ id: 'subjects', reason: 'Practise CS MCQs & SQL theory' }, { id: 'terminal', reason: 'Test shell & Python pipelines' }, { id: 'cyber', reason: 'Apply security & SQL defences' }] },
  subjects: { label: 'HSSC-II Study', mates: [{ id: 'review', reason: 'Lock in concepts via SRS cards' }, { id: 'exam', reason: 'Test readiness in timed mock' }, { id: 'examprep', reason: 'Target weak topics cleanly' }] },
  exam: { label: 'Board Exam Prep', mates: [{ id: 'review', reason: 'Drill auto-captured missed questions' }, { id: 'formulas', reason: 'Quick Formula Arena recall' }, { id: 'planner', reason: 'Generate a Smart Plan' }] },
  examprep: { label: 'Exam Strategy', mates: [{ id: 'exam', reason: 'Take a timed FBISE mock paper' }, { id: 'review', reason: 'Review due flashcards' }, { id: 'writinglab', reason: 'Practise long-form letters & essays' }] },
  mathlab: { label: 'Mathematics', mates: [{ id: 'speedcalc', reason: 'Boost calculation speed in 60s drills' }, { id: 'formulas', reason: 'Master derivatives & conics tricks' }, { id: 'physicslab', reason: 'Apply math in physics numericals' }] },
  speedcalc: { label: 'Mental Speed Math', mates: [{ id: 'mathlab', reason: 'Solve Vedic tricks & 2x2 equations' }, { id: 'formulas', reason: 'Revise trigonometry & logs formulas' }, { id: 'quickquiz', reason: 'Mix rapid MCQ sprints' }] },
  physicslab: { label: 'Physics Numericals', mates: [{ id: 'formulas', reason: 'Review Physics equations & hooks' }, { id: 'mathlab', reason: 'Cross-check vector & trig calculus' }, { id: 'subjects', reason: 'Practise NBF Physics Ch.12–20 bank' }] },
  worldmap: { label: 'World & GK', mates: [{ id: 'gk', reason: 'Drill 80 capitals & UN organisations' }, { id: 'timelines', reason: 'Play Which Happened First? history quiz' }, { id: 'worlddesk', reason: 'Explore live global news & Wikipedia' }] },
  gk: { label: 'General Knowledge', mates: [{ id: 'worldmap', reason: 'Inspect pins, flags & wildlife on atlas' }, { id: 'timelines', reason: 'Connect dates across 4 historical tracks' }, { id: 'inspire', reason: 'Read daily facts & terms' }] },
  timelines: { label: 'History & Dates', mates: [{ id: 'worldmap', reason: 'Locate historic regions on World Map' }, { id: 'gk', reason: 'Review constitution & treaty GK briefs' }, { id: 'subjects', reason: 'Revise Pak Studies milestone chapters' }] },
  media: { label: 'Offline Media', mates: [{ id: 'arroxy', reason: 'Download/save audio or video links' }, { id: 'books', reason: 'Pair audio focus with book ideas' }, { id: 'quran', reason: 'Daily reading goal & recitations' }] },
  arroxy: { label: 'Media Collection', mates: [{ id: 'media', reason: 'Play saved MP3/MP4 files offline' }, { id: 'toolbox', reason: 'Convert formats & hashes' }, { id: 'network', reason: 'Inspect links, DNS & Wi-Fi' }] },
  chess: { label: 'Strategy & Logic', mates: [{ id: 'brainteasers', reason: 'Solve riddles & logic lateral puzzles' }, { id: 'arcade', reason: 'Play Block Smash or Sudoku' }, { id: 'speedcalc', reason: 'Train fast calculation intuition' }] },
  arcade: { label: 'Brain Games', mates: [{ id: 'chess', reason: 'Crack 60 mate-in-1 puzzles' }, { id: 'brainteasers', reason: 'Test word & math riddles' }, { id: 'cinema', reason: 'Watch & download open Public Domain classics' }] },
  quran: { label: 'Faith & Reflection', mates: [{ id: 'lifeos', reason: 'Track daily routines & milestones' }, { id: 'inspire', reason: 'Read thoughtful quotes & facts' }, { id: 'ethics', reason: 'Review virtues & real scenarios' }] },
  lifeos: { label: 'Life Planning', mates: [{ id: 'system', reason: 'Track Pomodoro & 7-day habits' }, { id: 'planner', reason: 'Balance study tasks & mock goal' }, { id: 'health', reason: 'Log water, sleep & steps' }] },
};

export interface UsageRankedItem {
  id: string;
  name: string;
  seconds: number;
  visits: number;
  score: number;
  sharePct: number;
  lastVisitedAt: string;
}

export interface UsageSuggestion {
  id: string;
  name: string;
  reason: string;
  badge: string;
}

export interface UsageInsights {
  totalSeconds: number;
  totalVisits: number;
  topUsed: UsageRankedItem[];
  dominantTopic: string | null;
  suggestions: UsageSuggestion[];
}

export function computeUsageInsights(mode: ContentMode = 'all', settings?: Partial<NovaSettings>): UsageInsights {
  const store = getUsageHistory();
  const rawList: { id: string; seconds: number; visits: number; score: number; lastVisitedAt: string }[] = [];
  let totalSeconds = 0;
  let totalVisits = 0;

  for (const [id, st] of Object.entries(store.modules)) {
    if (!st || !moduleById(id) || IGNORE_MODS.has(id) || id === 'settings') continue;
    const secs = Math.max(0, Number(st.seconds) || 0);
    const vis = Math.max(0, Number(st.visits) || 0);
    if (secs === 0 && vis === 0) continue;
    totalSeconds += secs;
    totalVisits += vis;
    rawList.push({
      id,
      seconds: secs,
      visits: vis,
      score: secs + vis * 15,
      lastVisitedAt: st.lastVisitedAt || '',
    });
  }

  rawList.sort((a, b) => b.score - a.score);
  const topUsed: UsageRankedItem[] = rawList
    .filter(item => isModuleAllowedInMode(item.id, mode, settings))
    .slice(0, 6)
    .map(item => ({
      ...item,
      name: moduleById(item.id)?.name ?? item.id,
      sharePct: totalSeconds > 0 ? Math.max(1, Math.round((item.seconds / totalSeconds) * 100)) : Math.round((item.visits / Math.max(1, totalVisits)) * 100),
    }));

  const suggestions: UsageSuggestion[] = [];
  const addedIds = new Set<string>();
  let dominantTopic: string | null = null;

  for (const top of rawList.slice(0, 3)) {
    const comp = COMPANIONS[top.id];
    if (comp && !dominantTopic) dominantTopic = comp.label;
    if (isModuleAllowedInMode(top.id, mode, settings) && !addedIds.has(top.id)) {
      addedIds.add(top.id);
      suggestions.push({
        id: top.id,
        name: moduleById(top.id)?.name ?? top.id,
        badge: `Most used · ${formatDurationShort(top.seconds)}`,
        reason: `Your #${rawList.findIndex(x => x.id === top.id) + 1} space (${top.visits} visit${top.visits === 1 ? '' : 's'}). Jump right back in.`,
      });
    }
    if (comp) {
      for (const mate of comp.mates) {
        if (suggestions.length >= 4) break;
        if (!isModuleAllowedInMode(mate.id, mode, settings) || addedIds.has(mate.id) || !moduleById(mate.id)) continue;
        addedIds.add(mate.id);
        suggestions.push({
          id: mate.id,
          name: moduleById(mate.id)!.name,
          badge: `Matches ${moduleById(top.id)?.name ?? top.id}`,
          reason: mate.reason,
        });
      }
    }
    if (suggestions.length >= 4) break;
  }

  return { totalSeconds, totalVisits, topUsed, dominantTopic, suggestions: suggestions.slice(0, 4) };
}
