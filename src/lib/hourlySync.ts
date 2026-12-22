// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · CONFIGURABLE ONLINE SYNC ENGINE (`src/lib/hourlySync.ts`)
// Connects automatically on the chosen schedule (15 / 30 / 60 / 180 minutes,
// default 60) while open or on resume after the interval has elapsed, honoring
// the Wi-Fi-only preference and per-source toggles for:
//   - Live weather & AQI
//   - Latest international + interest-tailored news
//   - Daily Wikipedia discovery + interest-personalized Wikipedia articles
// Also arms Android JobScheduler (`NovaHourlySyncService`) with the same
// interval, network preference and source choices, and hydrates background-
// fetched weather/headlines/wiki seamlessly at startup. Per-source last status
// and error details are stored in `nova_hourly_sync` and broadcast on
// `nova:hourly-sync`.
// ═════════════════════════════════════════════════════════════════════════════
import { getNovaNativeBridge } from './androidBridge';
import { syncDailyBriefWidget } from './briefWidget';
import { INTEREST_TOPICS, getInterestSnapshot } from './interestEngine';
import { isOnlineNow } from './netClient';
import {
  INTEREST_WIKI_KEY,
  fetchInterestWikiArticles,
  fetchWikiDiscovery,
  getInterestWikiCache,
  getWikiDiscoveryCache,
  refreshWorldHeadlines,
  refreshWorldWeather,
  type InterestWikiArticle,
  type LiveWeather,
  type WorldHeadline,
} from './online';
import { lsGet, lsSet } from './storage';

export const HOURLY_SYNC_KEY = 'nova_hourly_sync';
export const HOURLY_SYNC_INTERVAL_OPTIONS = [15, 30, 60, 180] as const;
export type HourlySyncIntervalMinutes = (typeof HOURLY_SYNC_INTERVAL_OPTIONS)[number];
export const DEFAULT_HOURLY_SYNC_INTERVAL_MINUTES: HourlySyncIntervalMinutes = 60;
/** Legacy default constant (60 minutes) kept for older callers. */
export const HOURLY_SYNC_INTERVAL_MS = DEFAULT_HOURLY_SYNC_INTERVAL_MINUTES * 60 * 1000;

export const HOURLY_SYNC_SOURCES = ['weather', 'news', 'wiki'] as const;
export type HourlySyncSource = (typeof HOURLY_SYNC_SOURCES)[number];
export const HOURLY_SYNC_SOURCE_LABELS: Record<HourlySyncSource, string> = {
  weather: 'Weather',
  news: 'News',
  wiki: 'Wiki',
};
export type HourlySyncSourceStatus = 'idle' | 'ok' | 'error' | 'skipped';
export interface HourlySyncSourceResult {
  status: HourlySyncSourceStatus;
  at: string | null;
  detail: string;
}
export type HourlySyncSourceResults = Record<HourlySyncSource, HourlySyncSourceResult>;
export type HourlySyncSources = Record<HourlySyncSource, boolean>;

export interface HourlySyncState {
  enabled: boolean;
  intervalMinutes: HourlySyncIntervalMinutes;
  wifiOnly: boolean;
  sources: HourlySyncSources;
  lastSyncAt: string | null;
  nextSyncAt: string | null;
  lastStatus: 'ok' | 'partial' | 'offline' | 'error' | 'waiting-wifi' | null;
  lastSummary: string;
  lastSource: 'in-app' | 'native-job' | null;
  sourceResults: HourlySyncSourceResults;
}

const DEFAULT_SOURCES: HourlySyncSources = { weather: true, news: true, wiki: true };

function emptySourceResult(): HourlySyncSourceResult {
  return { status: 'idle', at: null, detail: '' };
}

function defaultSourceResults(): HourlySyncSourceResults {
  return { weather: emptySourceResult(), news: emptySourceResult(), wiki: emptySourceResult() };
}

const DEFAULT_HOURLY_STATE: HourlySyncState = {
  enabled: true,
  intervalMinutes: DEFAULT_HOURLY_SYNC_INTERVAL_MINUTES,
  wifiOnly: false,
  sources: { ...DEFAULT_SOURCES },
  lastSyncAt: null,
  nextSyncAt: null,
  lastStatus: null,
  lastSummary: '',
  lastSource: null,
  sourceResults: defaultSourceResults(),
};

export function normalizeHourlyInterval(value: unknown): HourlySyncIntervalMinutes {
  const num = typeof value === 'number' ? value : Number(value);
  return (HOURLY_SYNC_INTERVAL_OPTIONS as readonly number[]).includes(num)
    ? (num as HourlySyncIntervalMinutes)
    : DEFAULT_HOURLY_SYNC_INTERVAL_MINUTES;
}

export function hourlySyncIntervalMs(minutes: number = getHourlySyncState().intervalMinutes): number {
  return normalizeHourlyInterval(minutes) * 60 * 1000;
}

function normalizeSourceResults(raw: unknown): HourlySyncSourceResults {
  const out = defaultSourceResults();
  if (!raw || typeof raw !== 'object') return out;
  const record = raw as Record<string, unknown>;
  for (const source of HOURLY_SYNC_SOURCES) {
    const item = record[source];
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const status = rec.status;
    if (status === 'ok' || status === 'error' || status === 'skipped' || status === 'idle') {
      out[source] = {
        status,
        at: typeof rec.at === 'string' ? rec.at : null,
        detail: typeof rec.detail === 'string' ? rec.detail.slice(0, 180) : '',
      };
    }
  }
  return out;
}

function normalizeSources(raw: unknown): HourlySyncSources {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_SOURCES };
  const rec = raw as Record<string, unknown>;
  return {
    weather: rec.weather !== false,
    news: rec.news !== false,
    wiki: rec.wiki !== false,
  };
}

export function getHourlySyncState(): HourlySyncState {
  const raw = lsGet<Partial<HourlySyncState> | null>(HOURLY_SYNC_KEY, null);
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_HOURLY_STATE, sources: { ...DEFAULT_SOURCES }, sourceResults: defaultSourceResults() };
  }
  const lastStatus = raw.lastStatus;
  const safeStatus: HourlySyncState['lastStatus'] =
    lastStatus === 'ok' || lastStatus === 'partial' || lastStatus === 'offline'
    || lastStatus === 'error' || lastStatus === 'waiting-wifi'
      ? lastStatus
      : null;
  return {
    enabled: raw.enabled !== false,
    intervalMinutes: normalizeHourlyInterval(raw.intervalMinutes),
    wifiOnly: raw.wifiOnly === true,
    sources: normalizeSources(raw.sources),
    lastSyncAt: typeof raw.lastSyncAt === 'string' ? raw.lastSyncAt : null,
    nextSyncAt: typeof raw.nextSyncAt === 'string' ? raw.nextSyncAt : null,
    lastStatus: safeStatus,
    lastSummary: typeof raw.lastSummary === 'string' ? raw.lastSummary.slice(0, 240) : '',
    lastSource: raw.lastSource === 'in-app' || raw.lastSource === 'native-job' ? raw.lastSource : null,
    sourceResults: normalizeSourceResults(raw.sourceResults),
  };
}

export function saveHourlySyncState(next: HourlySyncState): void {
  lsSet(HOURLY_SYNC_KEY, next);
  try {
    window.dispatchEvent(new CustomEvent('nova:hourly-sync', { detail: next }));
  } catch { /* ignore */ }
}

export function buildNativeSyncConfig(): string {
  const weather = lsGet<LiveWeather[]>('nova_world_weather', []);
  const primary = Array.isArray(weather) ? weather.find(w => typeof w.latitude === 'number' && typeof w.longitude === 'number') : null;
  const snap = getInterestSnapshot();
  const topTopicId = snap.ranked[0]?.id ?? 'computing';
  const topMeta = INTEREST_TOPICS.find(t => t.id === topTopicId);
  const interestTerm = snap.profile.keywords?.[0] || topMeta?.short || 'Physics';
  const state = getHourlySyncState();
  return JSON.stringify({
    city: primary?.city || 'Islamabad',
    country: primary?.country || 'Pakistan',
    lat: primary?.latitude ?? 33.6844,
    lon: primary?.longitude ?? 73.0479,
    topicId: topTopicId,
    topicLabel: topMeta?.label || 'Computing',
    wikiQuery: interestTerm,
    intervalMinutes: state.intervalMinutes,
    wifiOnly: state.wifiOnly,
    sources: state.sources,
  });
}

export function syncNativeHourlySchedule(enabled = getHourlySyncState().enabled): void {
  try {
    const bridge = getNovaNativeBridge();
    bridge?.scheduleHourlySync?.(enabled, buildNativeSyncConfig());
  } catch { /* web / pre-1016 APK */ }
}

function nextRunIso(enabled: boolean, intervalMinutes: HourlySyncIntervalMinutes, from = Date.now()): string | null {
  return enabled ? new Date(from + hourlySyncIntervalMs(intervalMinutes)).toISOString() : null;
}

export function setHourlySyncEnabled(enabled: boolean): HourlySyncState {
  const cur = getHourlySyncState();
  const next: HourlySyncState = {
    ...cur,
    enabled,
    nextSyncAt: nextRunIso(enabled, cur.intervalMinutes),
  };
  saveHourlySyncState(next);
  syncNativeHourlySchedule(enabled);
  return next;
}

export function setHourlySyncInterval(minutes: number): HourlySyncState {
  const cur = getHourlySyncState();
  const intervalMinutes = normalizeHourlyInterval(minutes);
  const next: HourlySyncState = {
    ...cur,
    intervalMinutes,
    nextSyncAt: nextRunIso(cur.enabled, intervalMinutes),
  };
  saveHourlySyncState(next);
  syncNativeHourlySchedule(next.enabled);
  return next;
}

export function setHourlySyncWifiOnly(wifiOnly: boolean): HourlySyncState {
  const cur = getHourlySyncState();
  const next: HourlySyncState = {
    ...cur,
    wifiOnly: Boolean(wifiOnly),
  };
  saveHourlySyncState(next);
  syncNativeHourlySchedule(next.enabled);
  return next;
}

export function setHourlySyncSource(source: HourlySyncSource, enabled: boolean): HourlySyncState {
  const cur = getHourlySyncState();
  const sources: HourlySyncSources = { ...cur.sources, [source]: Boolean(enabled) };
  const sourceResults: HourlySyncSourceResults = {
    ...cur.sourceResults,
    [source]: enabled
      ? cur.sourceResults[source]
      : { status: 'skipped', at: cur.sourceResults[source]?.at ?? null, detail: 'Paused in sync settings' },
  };
  const next: HourlySyncState = { ...cur, sources, sourceResults };
  saveHourlySyncState(next);
  syncNativeHourlySchedule(next.enabled);
  return next;
}

/** True only when the browser explicitly reports a metered cellular connection. */
function isCellularConnection(): boolean {
  try {
    if (typeof navigator === 'undefined') return false;
    const conn = (navigator as Navigator & { connection?: { type?: string } }).connection;
    return conn?.type === 'cellular';
  } catch {
    return false;
  }
}

function enabledSourceNames(sources: HourlySyncSources): string[] {
  return HOURLY_SYNC_SOURCES.filter(source => sources[source]);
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

    const hydrated: HourlySyncSource[] = [];
    if (cur.sources.weather && parsed.weather && typeof parsed.weather.temperature === 'number') {
      const existing = lsGet<LiveWeather[]>('nova_world_weather', []);
      const filtered = Array.isArray(existing) ? existing.filter(w => w.id !== parsed.weather!.id) : [];
      lsSet('nova_world_weather', [parsed.weather, ...filtered]);
      hydrated.push('weather');
    }
    if (cur.sources.news && parsed.headline && parsed.headline.title && parsed.headline.url) {
      const existingNews = lsGet<WorldHeadline[]>('nova_world_news', []);
      const filtered = Array.isArray(existingNews) ? existingNews.filter(n => n.url !== parsed.headline!.url) : [];
      lsSet('nova_world_news', [parsed.headline, ...filtered].slice(0, 40));
      lsSet('nova_world_news_updated', parsed.syncedAtIso);
      hydrated.push('news');
    }
    if (cur.sources.wiki && parsed.wiki && parsed.wiki.title && parsed.wiki.extract) {
      const cache = getInterestWikiCache();
      const filtered = cache.articles.filter(a => a.title.toLowerCase() !== parsed.wiki!.title.toLowerCase());
      lsSet(INTEREST_WIKI_KEY, {
        updatedAt: parsed.syncedAtIso,
        articles: [parsed.wiki, ...filtered].slice(0, 5),
      });
      hydrated.push('wiki');
    }

    const sourceResults: HourlySyncSourceResults = { ...cur.sourceResults };
    for (const source of hydrated) {
      sourceResults[source] = { status: 'ok', at: parsed.syncedAtIso, detail: 'Fetched in Android background' };
    }
    saveHourlySyncState({
      ...cur,
      lastSyncAt: parsed.syncedAtIso,
      nextSyncAt: nextRunIso(cur.enabled, cur.intervalMinutes, nativeTs),
      lastStatus: 'ok',
      lastSummary: hydrated.length
        ? `Synced quietly in Android background (${hydrated.map(s => HOURLY_SYNC_SOURCE_LABELS[s]).join(' · ')})`
        : 'Synced quietly in Android background',
      lastSource: 'native-job',
      sourceResults,
    });
    return true;
  } catch {
    return false;
  }
}

let inFlightHourlySync: Promise<HourlySyncState> | null = null;

function errorDetail(reason: unknown): string {
  if (reason instanceof Error && reason.message) return reason.message.slice(0, 160);
  if (typeof reason === 'string' && reason) return reason.slice(0, 160);
  return 'Sync failed';
}

interface SourceOutcome {
  ok: boolean;
  detail: string;
}

/** Connects enabled sources: Weather, Global + Interest News, interest Wiki & Daily Wiki Discovery. */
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
  if (cur.wifiOnly && isCellularConnection()) {
    const waiting: HourlySyncState = {
      ...cur,
      lastStatus: 'waiting-wifi',
      lastSummary: 'Waiting for Wi-Fi — Wi-Fi-only sync is on',
    };
    saveHourlySyncState(waiting);
    return waiting;
  }

  const activeSources = enabledSourceNames(cur.sources);
  if (activeSources.length === 0) {
    const nowIso = new Date().toISOString();
    const skippedSources: HourlySyncSourceResults = {
      weather: { status: 'skipped', at: nowIso, detail: 'Paused in sync settings' },
      news: { status: 'skipped', at: nowIso, detail: 'Paused in sync settings' },
      wiki: { status: 'skipped', at: nowIso, detail: 'Paused in sync settings' },
    };
    const paused: HourlySyncState = {
      ...cur,
      nextSyncAt: nextRunIso(cur.enabled, cur.intervalMinutes),
      lastStatus: 'ok',
      lastSummary: 'All sync sources paused',
      lastSource: 'in-app',
      sourceResults: skippedSources,
    };
    saveHourlySyncState(paused);
    syncNativeHourlySchedule(paused.enabled);
    return paused;
  }

  inFlightHourlySync = (async () => {
    const nowIso = new Date().toISOString();
    const config = getHourlySyncState();
    const sources = config.sources;
    const parts: string[] = [];

    const weatherTask: Promise<SourceOutcome | null> = sources.weather
      ? refreshWorldWeather()
        .then(count => ({ ok: true, detail: `${count} ${count === 1 ? 'city' : 'cities'} updated` }))
        .catch(error => ({ ok: false, detail: errorDetail(error) }))
      : Promise.resolve(null);

    const newsTask: Promise<SourceOutcome | null> = sources.news
      ? refreshWorldHeadlines()
        .then(items => ({ ok: true, detail: `${items.length} ${items.length === 1 ? 'headline' : 'headlines'} updated` }))
        .catch(error => ({ ok: false, detail: errorDetail(error) }))
      : Promise.resolve(null);

    const wikiTask: Promise<SourceOutcome | null> = sources.wiki
      ? (async (): Promise<SourceOutcome> => {
        const articles = await fetchInterestWikiArticles(5);
        if (articles.length === 0) throw new Error('No interest Wiki articles returned');
        let discoveryUpdated = false;
        try {
          if (!getWikiDiscoveryCache() || reason === 'manual') {
            await fetchWikiDiscovery();
            discoveryUpdated = true;
          }
        } catch { /* Today in History is optional */ }
        return {
          ok: true,
          detail: `${articles.length} interest Wiki${discoveryUpdated ? ' + Today in History' : ''}`,
        };
      })().catch(error => ({ ok: false, detail: errorDetail(error) }))
      : Promise.resolve(null);

    const [weatherRes, newsRes, wikiRes] = await Promise.all([weatherTask, newsTask, wikiTask]);
    const results: HourlySyncSourceResults = { ...getHourlySyncState().sourceResults };
    const outcomes: Record<HourlySyncSource, SourceOutcome | null> = {
      weather: weatherRes,
      news: newsRes,
      wiki: wikiRes,
    };
    let failures = 0;
    for (const source of HOURLY_SYNC_SOURCES) {
      if (!sources[source]) {
        results[source] = { status: 'skipped', at: nowIso, detail: 'Paused in sync settings' };
        continue;
      }
      const outcome = outcomes[source];
      if (outcome?.ok) {
        results[source] = { status: 'ok', at: nowIso, detail: outcome.detail };
        if (source === 'wiki') parts.push('interest Wiki');
        else parts.push(source);
      } else {
        failures += 1;
        results[source] = { status: 'error', at: nowIso, detail: outcome?.detail || 'Sync failed' };
      }
    }

    const status: HourlySyncState['lastStatus'] =
      parts.length === 0 ? 'error' : failures === 0 ? 'ok' : 'partial';

    const latest = getHourlySyncState();
    const nextState: HourlySyncState = {
      ...latest,
      lastSyncAt: nowIso,
      nextSyncAt: nextRunIso(latest.enabled, latest.intervalMinutes),
      lastStatus: status,
      lastSummary: parts.length
        ? `Updated ${parts.join(' · ')} (${reason})`
        : 'Feeds unreachable right now — kept cached data',
      lastSource: 'in-app',
      sourceResults: results,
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

/** Starts NOVA's configurable online sync timer & foreground-return catch-up scheduler. Returns cleanup function. */
export function startHourlySyncScheduler(): () => void {
  if (typeof window === 'undefined') return () => undefined;

  hydrateNativeHourlyCache();
  syncNativeHourlySchedule();

  let hourlyTimer: number | null = null;
  const clearTimer = () => {
    if (hourlyTimer != null) {
      window.clearTimeout(hourlyTimer);
      hourlyTimer = null;
    }
  };

  const maybeSyncIfDue = (reason: 'boot' | 'hourly' | 'resume') => {
    const state = getHourlySyncState();
    if (!state.enabled || !isOnlineNow()) return;
    if (enabledSourceNames(state.sources).length === 0) return;
    if (state.wifiOnly && isCellularConnection()) return;
    const intervalMs = hourlySyncIntervalMs(state.intervalMinutes);
    const lastMs = state.lastSyncAt ? Date.parse(state.lastSyncAt) || 0 : 0;
    const hasWikiCache = getInterestWikiCache().articles.length > 0;
    const stale = !lastMs || Date.now() - lastMs >= intervalMs - 30_000;
    const wikiNeedsSeed = state.sources.wiki && !hasWikiCache;
    if (stale || wikiNeedsSeed) {
      void runHourlyOnlineSync(reason);
    }
  };

  const armTimer = () => {
    clearTimer();
    const state = getHourlySyncState();
    hourlyTimer = window.setTimeout(() => {
      maybeSyncIfDue('hourly');
      armTimer();
    }, hourlySyncIntervalMs(state.intervalMinutes));
  };

  const bootTimer = window.setTimeout(() => maybeSyncIfDue('boot'), 2500);
  armTimer();
  const onStateChange = () => armTimer();
  const onOnline = () => maybeSyncIfDue('resume');
  const onVisible = () => {
    if (document.visibilityState === 'visible') {
      hydrateNativeHourlyCache();
      maybeSyncIfDue('resume');
    }
  };

  window.addEventListener('nova:hourly-sync', onStateChange);
  window.addEventListener('online', onOnline);
  document.addEventListener('visibilitychange', onVisible);

  return () => {
    window.clearTimeout(bootTimer);
    clearTimer();
    window.removeEventListener('nova:hourly-sync', onStateChange);
    window.removeEventListener('online', onOnline);
    document.removeEventListener('visibilitychange', onVisible);
  };
}
