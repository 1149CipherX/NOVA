// Native Daily Brief widgets + quick-settings tile sync (`src/lib/briefWidget.ts`).
// The native side (`native/glasiar-shell/java/nova/sami/app/NovaBriefWidget.java`)
// persists this compact snapshot in SharedPreferences and renders it into every
// home-screen widget surface (full 4x2 Daily Brief, compact 2x2 and wide 4x1
// Daily Brief, focused Weather, Top Headline, Study Streak, Exam Countdown and
// Today's Plan cards) plus the quick-settings tile. Everything here reads the
// same on-device caches the Home Daily Brief card uses, so no network call is made
// and web/desktop previews silently no-op when the NovaNative bridge is absent.
// Each widget taps through to its own screen (weather, news, review, exam prep,
// planner, media player, toolbox or facts & quotes), while the Daily Brief
// surfaces and tile open Home.
import { getNovaNativeBridge } from '@/lib/androidBridge';
import { brandText } from '@/lib/brand';
import {
  aqiCategory,
  formatTemp,
  resolvedWeatherUnit,
  weatherConditionLabel,
  type LiveWeather,
  type SavedHeadline,
  type WorldHeadline,
} from '@/lib/online';
import { getFreezePoolStatus } from '@/lib/novaEngine';
import { getSettings, lsGet } from '@/lib/storage';
import { QUOTES, dayNumber, pickForDay } from '@/data/knowledge/dailyInspire';
import { PY_EXERCISES } from '@/data/knowledge/toolsData';
import { PYTHON_BASICS_LESSONS } from '@/data/knowledge/moduleEmpowerPack';
import { getStreak, todayXp } from '@/lib/xp';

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
  'nova_streak_shield',
  'nova_streak_guard',
  'nova_purpose_perks',
  'nova_xp_history',
  'nova_media_meta',
  'nova_media_last_track',
  'nova_media_stats',
  'nova_python_done',
  'nova_python_basics_done',
  'nova_typing_stats',
  'nova_stickies',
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
  freezesRemaining: number;
  freezesMax: number;
  streakDeadlineAt: number;
  streakXpToday: number;
  mediaTitle: string;
  mediaSubtitle: string;
  mediaState: string;
  mediaProgress: string;
  mediaMeta: string;
  toolsPythonDone: number;
  toolsPythonTotal: number;
  toolsTypingWpm: number;
  toolsTypingAccuracy: number;
  toolsNotesCount: number;
  toolsPinnedCount: number;
  motivationQuote: string;
  motivationBy: string;
  motivationMeta: string;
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

function clampText(value: unknown, max: number): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

function formatClock(seconds: number): string {
  const safe = Number.isFinite(seconds) && seconds > 0 ? Math.floor(seconds) : 0;
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

interface WidgetMediaTrack {
  id: string;
  name: string;
  kind?: string;
  category?: string;
  playlist?: string;
}

function readMediaWidget(): Pick<DailyBriefWidgetSnapshot,
  'mediaTitle' | 'mediaSubtitle' | 'mediaState' | 'mediaProgress' | 'mediaMeta'> {
  const tracksRaw = lsGet<unknown>('nova_media_meta', []);
  const tracks: WidgetMediaTrack[] = Array.isArray(tracksRaw)
    ? tracksRaw
        .filter((t): t is Record<string, unknown> => !!t && typeof t === 'object')
        .map(t => ({
          id: typeof t.id === 'string' ? t.id : '',
          name: typeof t.name === 'string' ? t.name.trim() : '',
          kind: typeof t.kind === 'string' ? t.kind : undefined,
          category: typeof t.category === 'string' ? t.category : undefined,
          playlist: typeof t.playlist === 'string' ? t.playlist.trim() : undefined,
        }))
        .filter(t => t.id.length > 0 && t.name.length > 0)
    : [];
  const lastRaw = lsGet<unknown>('nova_media_last_track', null);
  const last = lastRaw && typeof lastRaw === 'object' ? lastRaw as Record<string, unknown> : null;
  const lastId = last && typeof last.id === 'string' ? last.id : '';
  const track = lastId ? tracks.find(t => t.id === lastId) : undefined;
  const statsRaw = lsGet<unknown>('nova_media_stats', null);
  const trackStats = statsRaw && typeof statsRaw === 'object'
    ? (statsRaw as { tracks?: Record<string, { plays?: number; seconds?: number }> }).tracks
    : undefined;
  const stat = track && trackStats && typeof trackStats === 'object' ? trackStats[track.id] : undefined;
  const plays = stat && Number.isFinite(Number(stat.plays)) ? Math.max(0, Math.trunc(Number(stat.plays))) : 0;
  const listenedSec = stat && Number.isFinite(Number(stat.seconds)) ? Math.max(0, Math.trunc(Number(stat.seconds))) : 0;

  if (!track || !last) {
    return {
      mediaTitle: '',
      mediaSubtitle: '',
      mediaState: 'Ready',
      mediaProgress: '',
      mediaMeta: tracks.length > 0 ? `${tracks.length} item${tracks.length === 1 ? '' : 's'} in library` : '',
    };
  }

  const kindLabel = track.kind === 'video' ? 'Video' : 'Audio';
  const categoryLabel = track.category === 'song' ? 'Song' : 'Movies & Other';
  const subtitleParts = [kindLabel, categoryLabel];
  if (track.playlist) subtitleParts.push(track.playlist);

  const time = Number(last.time);
  const duration = Number(last.duration);
  const rate = Number(last.rate);
  let progress = 'Tap to open Media Player';
  if (Number.isFinite(duration) && duration > 0) {
    progress = `${formatClock(Number.isFinite(time) ? time : 0)} / ${formatClock(duration)}`;
    if (Number.isFinite(rate) && rate > 0 && Math.abs(rate - 1) > 0.001) progress += ` \u00B7 ${rate}\u00D7`;
  }
  let meta = '';
  if (plays > 0) meta = `${plays} play${plays === 1 ? '' : 's'}`;
  if (listenedSec > 0) {
    const mins = Math.round(listenedSec / 60);
    const span = mins >= 60 ? `${Math.floor(mins / 60)}h ${mins % 60}m` : `${Math.max(1, mins)}m`;
    meta = meta ? `${meta} \u00B7 ${span} listened` : `${span} listened`;
  }
  return {
    mediaTitle: clampText(track.name, 96),
    mediaSubtitle: clampText(subtitleParts.join(' \u00B7 '), 96),
    mediaState: plays > 0 ? 'Last played' : 'In library',
    mediaProgress: clampText(progress, 48),
    mediaMeta: clampText(meta, 96),
  };
}

function readToolsWidget(): Pick<DailyBriefWidgetSnapshot,
  'toolsPythonDone' | 'toolsPythonTotal' | 'toolsTypingWpm' | 'toolsTypingAccuracy' |
  'toolsNotesCount' | 'toolsPinnedCount'> {
  const doneRaw = lsGet<unknown>('nova_python_done', []);
  const basicsRaw = lsGet<unknown>('nova_python_basics_done', []);
  const doneCount = Array.isArray(doneRaw) ? new Set(doneRaw.map(Number).filter(n => Number.isFinite(n))).size : 0;
  const basicsCount = Array.isArray(basicsRaw) ? new Set(basicsRaw.filter(v => typeof v === 'string')).size : 0;
  const pythonTotal = PY_EXERCISES.length + PYTHON_BASICS_LESSONS.length;
  const pythonDone = Math.min(pythonTotal, doneCount + basicsCount);

  const typingRaw = lsGet<unknown>('nova_typing_stats', null);
  const typing = typingRaw && typeof typingRaw === 'object' ? typingRaw as Record<string, unknown> : {};
  const wpm = Number(typing.bestWpm);
  const accuracy = Number(typing.bestAccuracy);

  const stickiesRaw = lsGet<unknown>('nova_stickies', []);
  const stickies = Array.isArray(stickiesRaw)
    ? stickiesRaw.filter(s => !!s && typeof s === 'object') as Array<Record<string, unknown>>
    : [];
  return {
    toolsPythonDone: pythonDone,
    toolsPythonTotal: pythonTotal,
    toolsTypingWpm: Number.isFinite(wpm) ? Math.max(0, Math.min(400, Math.round(wpm))) : 0,
    toolsTypingAccuracy: Number.isFinite(accuracy) ? Math.max(0, Math.min(100, Math.round(accuracy))) : 0,
    toolsNotesCount: Math.min(9999, stickies.length),
    toolsPinnedCount: Math.min(9999, stickies.filter(s => s.pinned === true).length),
  };
}

function readMotivationWidget(): Pick<DailyBriefWidgetSnapshot, 'motivationQuote' | 'motivationBy' | 'motivationMeta'> {
  if (!Array.isArray(QUOTES) || QUOTES.length === 0) {
    return { motivationQuote: '', motivationBy: '', motivationMeta: '' };
  }
  const day = dayNumber();
  const quote = pickForDay(QUOTES, day);
  if (!quote || typeof quote.text !== 'string') {
    return { motivationQuote: '', motivationBy: '', motivationMeta: '' };
  }
  const text = brandText(quote.text);
  const by = brandText(typeof quote.by === 'string' ? quote.by : '');
  const theme = typeof quote.theme === 'string' ? quote.theme : '';
  return {
    motivationQuote: clampText(text, 320),
    motivationBy: clampText(by, 64),
    motivationMeta: clampText(theme ? `Quote of the day \u00B7 ${theme}` : 'Quote of the day', 96),
  };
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

  let freezesRemaining = 3;
  let freezesMax = 3;
  try {
    const pool = getFreezePoolStatus();
    freezesMax = Math.max(1, Math.min(50, pool.max));
    freezesRemaining = Math.max(0, Math.min(freezesMax, pool.remaining));
  } catch { /* freeze pool is optional */ }
  let streakXpToday = 0;
  try {
    const xp = todayXp();
    if (Number.isFinite(xp)) streakXpToday = Math.max(0, Math.min(5000, Math.trunc(xp)));
  } catch { /* XP is optional */ }
  const now = new Date();
  const streakDeadlineAt = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0).getTime();

  const media = readMediaWidget();
  const tools = readToolsWidget();
  const motivation = readMotivationWidget();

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
    freezesRemaining,
    freezesMax,
    streakDeadlineAt,
    streakXpToday,
    ...media,
    ...tools,
    ...motivation,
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
