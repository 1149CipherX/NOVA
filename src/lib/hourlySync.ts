// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · HOURLY ONLINE SYNC ENGINE (`src/lib/hourlySync.ts`)
// Connects automatically every 60 minutes (while open or on resume after >= 1h)
// to refresh:
//   - Live weather & AQI (Open-Meteo + GPS/saved cities)
//   - Latest international + interest-tailored news (RSS2JSON / Wikimedia)
//   - Daily Wikipedia discovery + interest-personalized Wikipedia articles
//   - All 11 Android home-screen widgets & Quick-Settings tile
// Also arms Android JobScheduler (`NovaHourlySyncService`) when running in APK
// and hydrates background-fetched weather/headlines/wiki seamlessly at startup.
// ═════════════════════════════════════════════════════════════════════════════
import { getNovaNativeBridge } from './androidBridge';
import { syncDailyBriefWidget } from './briefWidget';
import { INTEREST_TOPICS, getInterestSnapshot } from './interestEngine';
import { isOnlineNow } from './netClient';
import {
  INTEREST_WIKI_KEY,
  bootWorldDesk,
  fetchInterestWikiArticles,
  fetchWikiDiscovery,
  getInterestWikiCache,
  getWikiDiscoveryCache,
  type InterestWikiArticle,
  type LiveWeather,
  type WorldHeadline,
} from './online';
import { lsGet, lsSet } from './storage';

export const HOURLY_SYNC_KEY = 'nova_hourly_sync';
export const HOURLY_SYNC_INTERVAL_MS = 60 * 60 * 1000; // 60 minutes

export interface HourlySyncState {
  enabled: boolean;
  intervalMinutes: number;
  lastSyncAt: string | null;
  nextSyncAt: string | null;
  lastStatus: 'ok' | 'partial' | 'offline' | 'error' | null;
  lastSummary: string;
  lastSource: 'in-app' | 'native-job' | null;
}

const DEFAULT_HOURLY_STATE: HourlySyncState = {
  enabled: true,
  intervalMinutes: 60,
  lastSyncAt: null,
  nextSyncAt: null,
  lastStatus: null,
  lastSummary: '',
  lastSource: null,
};

export function getHourlySyncState(): HourlySyncState {
  const raw = lsGet<Partial<HourlySyncState> | null>(HOURLY_SYNC_KEY, null);
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_HOURLY_STATE };
  return {
    enabled: raw.enabled !== false,
    intervalMinutes: typeof raw.intervalMinutes === 'number' && raw.intervalMinutes >= 15 ? raw.intervalMinutes : 60,
    lastSyncAt: typeof raw.lastSyncAt === 'string' ? raw.lastSyncAt : null,
    nextSyncAt: typeof raw.nextSyncAt === 'string' ? raw.nextSyncAt : null,
    lastStatus: raw.lastStatus ?? null,
    lastSummary: typeof raw.lastSummary === 'string' ? raw.lastSummary : '',
    lastSource: raw.lastSource ?? null,
  };
}

export function saveHourlySyncState(next: HourlySyncState): void {
  lsSet(HOURLY_SYNC_KEY, next);
  try {
    window.dispatchEvent(new CustomEvent('nova:hourly-sync', { detail: next }));
  } catch { /* ignore */ }
}

function buildNativeSyncConfig(): string {
  const weather = lsGet<LiveWeather[]>('nova_world_weather', []);
  const primary = Array.isArray(weather) ? weather.find(w => typeof w.latitude === 'number' && typeof w.longitude === 'number') : null;
  const snap = getInterestSnapshot();
  const topTopicId = snap.ranked[0]?.id ?? 'computing';
  const topMeta = INTEREST_TOPICS.find(t => t.id === topTopicId);
  const interestTerm = snap.profile.keywords?.[0] || topMeta?.short || 'Physics';
  return JSON.stringify({
    city: primary?.city || 'Islamabad',
    country: primary?.country || 'Pakistan',
    lat: primary?.latitude ?? 33.6844,
    lon: primary?.longitude ?? 73.0479,
    topicId: topTopicId,
    topicLabel: topMeta?.label || 'Computing',
    wikiQuery: interestTerm,
  });
}

export function syncNativeHourlySchedule(enabled = getHourlySyncState().enabled): void {
  try {
    const bridge = getNovaNativeBridge();
    bridge?.scheduleHourlySync?.(enabled, buildNativeSyncConfig());
  } catch { /* web / pre-1016 APK */ }
}

export function setHourlySyncEnabled(enabled: boolean): HourlySyncState {
  const cur = getHourlySyncState();
  const next: HourlySyncState = {
    ...cur,
    enabled,
    nextSyncAt: enabled ? new Date(Date.now() + HOURLY_SYNC_INTERVAL_MS).toISOString() : null,
  };
  saveHourlySyncState(next);
  syncNativeHourlySchedule(enabled);
  return next;
}

/** Merges background-fetched Android JobService weather/headline/wiki into localStorage if newer than web cache. */
export function hydrateNativeHourlyCache(): boolean {
  try {
    const raw = getNovaNativeBridge()?.getNativeHourlyCache?.();
    if (!raw || raw.length < 4) return false;
    const parsed = JSON.parse(raw) as {
      ok?: boolean;
      syncedAtIso?: string;
      weather?: LiveWeather;
      headline?: WorldHeadline;
      wiki?: InterestWikiArticle;
    };
    if (!parsed?.ok || !parsed.syncedAtIso) return false;
    const nativeTs = Date.parse(parsed.syncedAtIso);
    if (!Number.isFinite(nativeTs)) return false;

    const cur = getHourlySyncState();
    const lastTs = cur.lastSyncAt ? Date.parse(cur.lastSyncAt) || 0 : 0;
    if (nativeTs <= lastTs) return false;

    if (parsed.weather && typeof parsed.weather.temperature === 'number') {
      const existing = lsGet<LiveWeather[]>('nova_world_weather', []);
      const filtered = Array.isArray(existing) ? existing.filter(w => w.id !== parsed.weather!.id) : [];
      lsSet('nova_world_weather', [parsed.weather, ...filtered]);
    }
    if (parsed.headline && parsed.headline.title && parsed.headline.url) {
      const existingNews = lsGet<WorldHeadline[]>('nova_world_news', []);
      const filtered = Array.isArray(existingNews) ? existingNews.filter(n => n.url !== parsed.headline!.url) : [];
      lsSet('nova_world_news', [parsed.headline, ...filtered].slice(0, 40));
      lsSet('nova_world_news_updated', parsed.syncedAtIso);
    }
    if (parsed.wiki && parsed.wiki.title && parsed.wiki.extract) {
      const cache = getInterestWikiCache();
      const filtered = cache.articles.filter(a => a.title.toLowerCase() !== parsed.wiki!.title.toLowerCase());
      lsSet(INTEREST_WIKI_KEY, {
        updatedAt: parsed.syncedAtIso,
        articles: [parsed.wiki, ...filtered].slice(0, 5),
      });
    }

    saveHourlySyncState({
      ...cur,
      lastSyncAt: parsed.syncedAtIso,
      nextSyncAt: cur.enabled ? new Date(nativeTs + HOURLY_SYNC_INTERVAL_MS).toISOString() : null,
      lastStatus: 'ok',
      lastSummary: 'Synced quietly in Android background',
      lastSource: 'native-job',
    });
    return true;
  } catch {
    return false;
  }
}

let inFlightHourlySync: Promise<HourlySyncState> | null = null;

/** Connects to Weather, Global + Interest News, Daily Wiki Discovery & Personalized Interest Wiki now. */
export async function runHourlyOnlineSync(reason: 'boot' | 'hourly' | 'manual' | 'resume' = 'manual'): Promise<HourlySyncState> {
  if (inFlightHourlySync) return inFlightHourlySync;
  const cur = getHourlySyncState();
  if (!isOnlineNow()) {
    const off: HourlySyncState = {
      ...cur,
      lastStatus: 'offline',
      lastSummary: 'Offline — showing cached news, weather & articles',
    };
    saveHourlySyncState(off);
    return off;
  }

  inFlightHourlySync = (async () => {
    const nowIso = new Date().toISOString();
    const parts: string[] = [];
    let failures = 0;

    const tasks = await Promise.allSettled([
      bootWorldDesk(true),
      fetchInterestWikiArticles(5),
      getWikiDiscoveryCache() && reason !== 'manual' ? Promise.resolve(getWikiDiscoveryCache()) : fetchWikiDiscovery(),
    ]);

    const deskRes = tasks[0];
    if (deskRes.status === 'fulfilled') {
      if (deskRes.value.weatherRefreshed) parts.push('weather');
      else failures += 1;
      if (deskRes.value.newsRefreshed) parts.push('news');
      else failures += 1;
    } else {
      failures += 2;
    }

    const wikiInterestRes = tasks[1];
    if (wikiInterestRes.status === 'fulfilled' && wikiInterestRes.value.length > 0) {
      parts.push(`${wikiInterestRes.value.length} interest Wiki`);
    } else {
      failures += 1;
    }

    const wikiTodayRes = tasks[2];
    if (wikiTodayRes.status === 'fulfilled' && wikiTodayRes.value) {
      parts.push('Today in History');
    }

    const status: HourlySyncState['lastStatus'] =
      parts.length === 0 ? 'error' : failures === 0 ? 'ok' : 'partial';

    const nextState: HourlySyncState = {
      ...getHourlySyncState(),
      lastSyncAt: nowIso,
      nextSyncAt: getHourlySyncState().enabled
        ? new Date(Date.now() + HOURLY_SYNC_INTERVAL_MS).toISOString()
        : null,
      lastStatus: status,
      lastSummary: parts.length
        ? `Updated ${parts.join(' · ')} (${reason})`
        : 'Feeds unreachable right now — kept cached data',
      lastSource: 'in-app',
    };

    saveHourlySyncState(nextState);
    try { syncDailyBriefWidget(); } catch { /* widget update optional */ }
    syncNativeHourlySchedule(nextState.enabled);
    return nextState;
  })().finally(() => {
    inFlightHourlySync = null;
  });

  return inFlightHourlySync;
}

/** Starts NOVA's 60-minute online sync timer & foreground-return catch-up scheduler. Returns cleanup function. */
export function startHourlySyncScheduler(): () => void {
  if (typeof window === 'undefined') return () => undefined;

  hydrateNativeHourlyCache();
  syncNativeHourlySchedule();

  const maybeSyncIfDue = (reason: 'boot' | 'hourly' | 'resume') => {
    const state = getHourlySyncState();
    if (!state.enabled || !isOnlineNow()) return;
    const lastMs = state.lastSyncAt ? Date.parse(state.lastSyncAt) || 0 : 0;
    const hasWikiCache = getInterestWikiCache().articles.length > 0;
    const stale = !lastMs || Date.now() - lastMs >= HOURLY_SYNC_INTERVAL_MS - 30_000;
    if (stale || !hasWikiCache) {
      void runHourlyOnlineSync(reason);
    }
  };

  const bootTimer = window.setTimeout(() => maybeSyncIfDue('boot'), 2500);
  const hourlyTimer = window.setInterval(() => maybeSyncIfDue('hourly'), HOURLY_SYNC_INTERVAL_MS);
  const onOnline = () => maybeSyncIfDue('resume');
  const onVisible = () => {
    if (document.visibilityState === 'visible') {
      hydrateNativeHourlyCache();
      maybeSyncIfDue('resume');
    }
  };

  window.addEventListener('online', onOnline);
  document.addEventListener('visibilitychange', onVisible);

  return () => {
    window.clearTimeout(bootTimer);
    window.clearInterval(hourlyTimer);
    window.removeEventListener('online', onOnline);
    document.removeEventListener('visibilitychange', onVisible);
  };
}
