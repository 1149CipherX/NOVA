// Native Daily Brief widgets + quick-settings tile sync (`src/lib/briefWidget.ts`).
// The native side (`native/glasiar-shell/java/nova/sami/app/NovaBriefWidget.java`)
// persists this compact snapshot in SharedPreferences and renders it into every
// home-screen widget surface (full 4x2 Daily Brief, compact 2x2 and wide 4x1
// Daily Brief, focused Weather, Top Headline, Study Streak, Exam Countdown and
// Today's Plan cards) plus the quick-settings tile. Everything here reads the
// same on-device caches the Home Daily Brief card uses, so no network call is made
// and web/desktop previews silently no-op when the NovaNative bridge is absent.
// Each widget taps through to its own screen (weather, news, review, exam prep or
// planner), while the Daily Brief surfaces and tile open Home.
import { getNovaNativeBridge } from '@/lib/androidBridge';
import {
  aqiCategory,
  formatTemp,
  resolvedWeatherUnit,
  weatherConditionLabel,
  type LiveWeather,
  type SavedHeadline,
  type WorldHeadline,
} from '@/lib/online';
import { getSettings, lsGet } from '@/lib/storage';
import { getStreak } from '@/lib/xp';

/** localStorage keys whose `nova:ls` updates refresh the widget/tile snapshot. */
export const BRIEF_WIDGET_STORAGE_KEYS = [
  'nova_world_weather',
  'nova_world_news',
  'nova_world_news_updated',
  'nova_world_saved_news',
  'nova_weather_unit',
  'nova_daily_streak',
  'nova_settings',
  'nova_study_tasks',
] as const;

const BRIEF_WIDGET_KEY_SET = new Set<string>(BRIEF_WIDGET_STORAGE_KEYS);

export interface DailyBriefWidgetSnapshot {
  city: string;
  temp: string;
  unit: string;
  condition: string;
  code: number;
  aqi: number | null;
  aqiCategory: string;
  headline: string;
  headlineSource: string;
  streak: number;
  examDays: number | null;
  examDateLabel: string;
  tasksTotal: number;
  tasksDone: number;
  planLines: string[];
  updatedAt: number;
}

interface WidgetTask {
  title: string;
  subject?: string;
  due: string;
  priority?: string;
  done?: boolean;
}

const PRIORITY_RANK: Record<string, number> = { High: 0, Normal: 1, Low: 2 };

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

/** Local calendar day as `YYYY-MM-DD` (matches Planner's own `today()`). */
function localIsoDate(date = new Date()): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

function parseIsoDay(value: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const ms = Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return Number.isFinite(ms) ? ms : null;
}

/** Whole-day difference between two ISO dates (positive when `to` is later). */
function daysBetween(fromIso: string, toIso: string): number | null {
  const from = parseIsoDay(fromIso);
  const to = parseIsoDay(toIso);
  if (from === null || to === null) return null;
  return Math.round((to - from) / 86_400_000);
}

function examDateLabel(iso: string): string {
  const ms = parseIsoDay(iso);
  if (ms === null) return '';
  try {
    return new Date(ms).toLocaleDateString(undefined, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    });
  } catch {
    return iso;
  }
}

function readTasks(): WidgetTask[] {
  const raw = lsGet<unknown>('nova_study_tasks', []);
  if (!Array.isArray(raw)) return [];
  return raw.filter((task): task is WidgetTask => {
    if (!task || typeof task !== 'object') return false;
    const candidate = task as WidgetTask;
    return typeof candidate.title === 'string'
      && candidate.title.trim().length > 0
      && typeof candidate.due === 'string'
      && /^\d{4}-\d{2}-\d{2}$/.test(candidate.due);
  });
}

function taskLine(task: WidgetTask): string {
  const title = task.title.trim().slice(0, 64);
  const subject = typeof task.subject === 'string' ? task.subject.trim() : '';
  const line = subject ? `${subject} \u00B7 ${title}` : title;
  return line.slice(0, 72);
}

function newestTimestamp(values: unknown[]): number {
  let best = 0;
  for (const value of values) {
    const ms = typeof value === 'number'
      ? value
      : typeof value === 'string' && value.trim()
        ? Date.parse(value)
        : NaN;
    if (Number.isFinite(ms) && ms > best) best = ms;
  }
  return Math.trunc(best);
}

/** Builds the cached weather + top headline + streak snapshot from localStorage. */
export function buildDailyBriefWidgetSnapshot(): DailyBriefWidgetSnapshot {
  const weatherRaw = lsGet<LiveWeather[]>('nova_world_weather', []);
  const weather = Array.isArray(weatherRaw) ? weatherRaw : [];
  const place = weather.find(item =>
    item && typeof item === 'object' && typeof item.temperature === 'number' && Number.isFinite(item.temperature),
  );

  const unitPrefRaw = lsGet<unknown>('nova_weather_unit', '');
  const unitPref = typeof unitPrefRaw === 'string' ? unitPrefRaw : '';
  const unit = resolvedWeatherUnit(unitPref, place?.country ?? weather[0]?.country);
  const temp = place ? formatTemp(place.temperature, unit) : '';
  const code = place && Number.isFinite(place.code) ? Math.trunc(place.code) : 0;
  const condition = place ? weatherConditionLabel(code) : '';

  const rawAqi = place?.air?.aqi;
  const aqi = typeof rawAqi === 'number' && Number.isFinite(rawAqi) && rawAqi >= 0 ? Math.round(rawAqi) : null;
  const storedCategory = typeof place?.air?.category === 'string' ? place.air.category.trim() : '';
  const aqiCat = aqi === null ? '' : (storedCategory || aqiCategory(aqi));

  const newsRaw = lsGet<WorldHeadline[]>('nova_world_news', []);
  const savedRaw = lsGet<SavedHeadline[]>('nova_world_saved_news', []);
  const news = Array.isArray(newsRaw) ? newsRaw : [];
  const saved = Array.isArray(savedRaw) ? savedRaw : [];
  const top = [news[0], saved[0]].find(item =>
    !!item && typeof item === 'object' && typeof item.title === 'string' && item.title.trim().length > 0,
  );
  const headline = top ? top.title.trim().slice(0, 240) : '';
  const headlineSource = top && typeof top.source === 'string' ? top.source.trim().slice(0, 48) : '';

  let streak = 0;
  try {
    const count = getStreak().count;
    if (Number.isFinite(count)) streak = Math.max(0, Math.min(2000, Math.trunc(count)));
  } catch { /* streak is optional */ }

  const updatedAt = newestTimestamp([
    ...weather.slice(0, 3).map(item => item?.observedAt),
    lsGet<unknown>('nova_world_news_updated', ''),
    ...news.slice(0, 3).map(item => item?.publishedAt),
    ...saved.slice(0, 3).map(item => item?.savedAt),
  ]);

  const today = localIsoDate();
  let examIso = '';
  try {
    const configured = getSettings().examDate;
    if (typeof configured === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(configured)) examIso = configured;
  } catch { /* exam date is optional */ }
  const examDays = examIso ? daysBetween(today, examIso) : null;

  const tasks = readTasks();
  const todayTasks = tasks.filter(task => task.due === today);
  const tasksDone = todayTasks.filter(task => task.done === true).length;
  const planLines = tasks
    .filter(task => task.done !== true && task.due <= today)
    .sort((a, b) => {
      if (a.due !== b.due) return a.due < b.due ? -1 : 1;
      const rankA = PRIORITY_RANK[a.priority ?? 'Normal'] ?? 1;
      const rankB = PRIORITY_RANK[b.priority ?? 'Normal'] ?? 1;
      if (rankA !== rankB) return rankA - rankB;
      return taskLine(a).localeCompare(taskLine(b));
    })
    .slice(0, 3)
    .map(taskLine);

  return {
    city: typeof place?.city === 'string' ? place.city : '',
    temp,
    unit,
    condition,
    code,
    aqi,
    aqiCategory: aqiCat,
    headline,
    headlineSource,
    streak,
    examDays,
    examDateLabel: examIso ? examDateLabel(examIso) : '',
    tasksTotal: todayTasks.length,
    tasksDone,
    planLines,
    updatedAt,
  };
}

let lastSentJson = '';

/**
 * Pushes the current snapshot to the native widget + QS tile when the bridge is
 * present and the snapshot changed. Returns true when the bridge was invoked.
 */
export function syncDailyBriefWidget(): boolean {
  const bridge = getNovaNativeBridge();
  if (!bridge || typeof bridge.updateDailyBriefWidget !== 'function') return false;
  let json = '';
  try {
    json = JSON.stringify(buildDailyBriefWidgetSnapshot());
  } catch {
    return false;
  }
  if (!json || json === lastSentJson) return false;
  try {
    bridge.updateDailyBriefWidget(json);
    lastSentJson = json;
    return true;
  } catch {
    return false;
  }
}

/** Pushes the initial snapshot and keeps the widget synced with cache changes. */
export function registerDailyBriefWidgetSync(): () => void {
  if (typeof window === 'undefined') return () => undefined;
  const onCacheChanged = (event: Event) => {
    const detail = (event as CustomEvent<unknown>).detail;
    if (typeof detail === 'string' && BRIEF_WIDGET_KEY_SET.has(detail)) {
      try { syncDailyBriefWidget(); } catch { /* widget sync is optional */ }
    }
  };
  try { syncDailyBriefWidget(); } catch { /* widget sync is optional */ }
  window.addEventListener('nova:ls', onCacheChanged);
  return () => {
    try { window.removeEventListener('nova:ls', onCacheChanged); } catch { /* ignore */ }
  };
}
