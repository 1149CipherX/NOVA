// Native Daily Brief widgets + quick-settings tile sync (`src/lib/briefWidget.ts`).
// The native side (`native/glasiar-shell/java/nova/sami/app/NovaBriefWidget.java`)
// persists this compact snapshot in SharedPreferences and renders it into every
// home-screen widget surface (full 4x2 Daily Brief, compact 2x2 and wide 4x1
// Daily Brief, focused Weather, Top Headline and Study Streak cards) plus the
// quick-settings tile. Everything here reads the same
// on-device caches the Home Daily Brief card uses, so no network call is made and
// web/desktop previews silently no-op when the NovaNative bridge is absent.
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
import { lsGet } from '@/lib/storage';
import { getStreak } from '@/lib/xp';

/** localStorage keys whose `nova:ls` updates refresh the widget/tile snapshot. */
export const BRIEF_WIDGET_STORAGE_KEYS = [
  'nova_world_weather',
  'nova_world_news',
  'nova_world_news_updated',
  'nova_world_saved_news',
  'nova_weather_unit',
  'nova_daily_streak',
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
  updatedAt: number;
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
