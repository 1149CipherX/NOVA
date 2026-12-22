import { ArrowRight, Bookmark, CalendarDays, Cloud, Newspaper, RefreshCw, Sparkles } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Section, useLocalState, type ModuleProps } from '@/components/ui';
import { useOnlineStatus } from '@/lib/netClient';
import {
  aqiCategory,
  bootWorldDesk,
  fetchInterestWikiArticles,
  fetchWikiDiscovery,
  formatTemp,
  resolvedWeatherUnit,
  severeWeatherAlerts,
  weatherConditionLabel,
  type InterestWikiCache,
  type LiveWeather,
  type SavedHeadline,
  type WikiDiscovery,
  type WorldHeadline,
} from '@/lib/online';
import { getHourlySyncState, runHourlyOnlineSync, type HourlySyncState } from '@/lib/hourlySync';
import { timeAgo } from '@/lib/utils';
import { useBrand } from '@/lib/brand';
import { syncDailyBriefWidget } from '@/lib/briefWidget';

function shortDate(value?: string): string {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ''
    : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function localDay(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function newestIso(values: (string | undefined)[]): string {
  let best = '';
  let bestTime = -Infinity;
  for (const value of values) {
    if (!value) continue;
    const parsed = Date.parse(value);
    if (Number.isFinite(parsed) && parsed > bestTime) {
      best = value;
      bestTime = parsed;
    }
  }
  return best;
}

/**
 * Home "Daily Brief": reads the same on-device caches World Desk writes, so it
 * stays useful offline, and quietly refreshes them when online and stale.
 */
export default function DailyBrief({ onNavigate }: Pick<ModuleProps, 'onNavigate'>) {
  const online = useOnlineStatus();
  const b = useBrand();
  const [weather] = useLocalState<LiveWeather[]>('nova_world_weather', []);
  const [news] = useLocalState<WorldHeadline[]>('nova_world_news', []);
  const [newsUpdated] = useLocalState<string>('nova_world_news_updated', '');
  const [savedNews] = useLocalState<SavedHeadline[]>('nova_world_saved_news', []);
  const [discovery, setDiscovery] = useLocalState<WikiDiscovery | null>('nova_wiki_today', null);
  const [interestWiki] = useLocalState<InterestWikiCache>('nova_interest_wiki', { updatedAt: '', articles: [] });
  const [hourlySync, setHourlySync] = useState<HourlySyncState>(() => getHourlySyncState());
  const [unitPref] = useLocalState<string>('nova_weather_unit', '');
  const [refreshing, setRefreshing] = useState(false);
  const [cityIndex, setCityIndex] = useState(0);
  const [refreshIssue, setRefreshIssue] = useState<'' | 'partial' | 'failed'>('');
  const [retryNonce, setRetryNonce] = useState(0);
  const [, setClockTick] = useState(0);
  const worldAttemptRef = useRef(0);
  const wikiAttemptRef = useRef(0);
  const forceRetryRef = useRef(false);
  const mountedRef = useRef(true);
  const day = localDay();

  const safeCityIndex = weather.length ? cityIndex % weather.length : 0;
  const place = weather.length ? weather[safeCityIndex] : undefined;
  const unit = resolvedWeatherUnit(unitPref, place?.country ?? weather[0]?.country);
  const todayDiscovery = discovery && discovery.date === day ? discovery : null;
  const headline = news[0] ?? savedNews[0];
  const onThisDay = todayDiscovery?.onThisDay?.[0];
  const interestArticle = interestWiki?.articles?.[0];
  const alerts = useMemo(() => (place ? severeWeatherAlerts(place) : []), [place]);
  const weatherFreshnessIso = newestIso(weather.map(w => w.observedAt));
  const newsFreshnessIso = newestIso([newsUpdated, ...news.map(item => item.publishedAt)]);
  const freshnessIso = newestIso([weatherFreshnessIso, newsFreshnessIso]);
  const freshnessLabel = freshnessIso ? `Updated ${timeAgo(freshnessIso)}` : '';

  useEffect(() => {
    mountedRef.current = true;
    const onHourly = (ev: Event) => {
      const detail = (ev as CustomEvent<HourlySyncState>).detail;
      if (detail) setHourlySync(detail);
    };
    window.addEventListener('nova:hourly-sync', onHourly);
    const id = window.setInterval(() => setClockTick(t => t + 1), 60_000);
    return () => {
      mountedRef.current = false;
      window.removeEventListener('nova:hourly-sync', onHourly);
      window.clearInterval(id);
    };
  }, []);

  useEffect(() => {
    if (weather.length > 0 && cityIndex >= weather.length) setCityIndex(0);
  }, [weather.length, cityIndex]);

  // Keep the home-screen widget + quick-settings tile in step with the cached
  // Daily Brief data (weather, top headline, study streak). Web previews no-op.
  useEffect(() => {
    try { syncDailyBriefWidget(); } catch { /* widget sync optional */ }
  }, [weather, news, newsUpdated, savedNews, unitPref, unit, headline]);

  useEffect(() => {
    if (!online) return;
    const now = Date.now();
    const weatherNewest = Math.max(0, ...weather.map(w => Date.parse(w.observedAt) || 0));
    const newsNewest = Math.max(
      Date.parse(newsUpdated) || 0,
      ...news.map(item => Date.parse(item.publishedAt || '') || 0),
    );
    const missingWeather = weather.length === 0;
    const missingNews = news.length === 0;
    const staleWeather = !missingWeather && now - weatherNewest > 45 * 60_000;
    const staleNews = !missingNews && now - newsNewest > 45 * 60_000;
    if (!(missingWeather || missingNews || staleWeather || staleNews)) return;
    if (!forceRetryRef.current && now - worldAttemptRef.current < 60_000) return;
    forceRetryRef.current = false;
    worldAttemptRef.current = now;
    void bootWorldDesk(true).then(result => {
      if (!mountedRef.current) return;
      const newsFailed = (missingNews || staleNews) && !result.newsRefreshed;
      const weatherFailed = (missingWeather || staleWeather) && !result.weatherRefreshed;
      if (!newsFailed && !weatherFailed) setRefreshIssue('');
      else setRefreshIssue(newsFailed && weatherFailed ? 'failed' : 'partial');
    }).catch(() => {
      if (mountedRef.current) setRefreshIssue('failed');
    });
  }, [online, weather, news, newsUpdated, retryNonce]);

  useEffect(() => {
    if (!online || todayDiscovery) return;
    const now = Date.now();
    if (now - wikiAttemptRef.current < 10 * 60_000) return;
    wikiAttemptRef.current = now;
    const ctrl = new AbortController();
    setRefreshing(true);
    Promise.allSettled([
      fetchWikiDiscovery(ctrl.signal).then(result => setDiscovery(result)),
      !interestWiki?.articles?.length ? fetchInterestWikiArticles(5, ctrl.signal) : Promise.resolve([]),
    ])
      .catch(() => undefined)
      .finally(() => setRefreshing(false));
    return () => ctrl.abort();
  }, [online, todayDiscovery, setDiscovery, interestWiki?.articles?.length]);

  const retryRefresh = () => {
    forceRetryRef.current = true;
    worldAttemptRef.current = 0;
    setRefreshIssue('');
    setRetryNonce(n => n + 1);
    setRefreshing(true);
    void runHourlyOnlineSync('manual').finally(() => {
      if (mountedRef.current) setRefreshing(false);
    });
  };

  const hasAnything = Boolean(place || headline || onThisDay || interestArticle || savedNews.length);
  const status = refreshing
    ? 'Updating…'
    : online
      ? (hourlySync.enabled ? `Hourly auto-sync · ${hourlySync.intervalMinutes}m${hourlySync.wifiOnly ? ' (Wi-Fi only)' : ''}` : 'Cached · refreshes online')
      : 'Offline cache';

  return (
    <div data-testid="home-daily-brief">
      <Section
        title={b('Daily Brief')}
        right={
          <span className="flex flex-col items-end gap-0.5 text-right">
            <span className="text-[9px] text-[var(--muted)]">{status}</span>
            {freshnessLabel && (
              <span data-testid="daily-brief-freshness" className="text-[8.5px] text-[var(--muted)]" title={freshnessIso ? new Date(freshnessIso).toLocaleString() : undefined}>
                {freshnessLabel}
              </span>
            )}
          </span>
        }
      >
        {refreshIssue && hasAnything && (
          <div data-testid="daily-brief-refresh-error" role="status" className="bento mb-2 flex items-center gap-2 px-3 py-2 text-[9.5px] text-[var(--muted)]">
            <span className="min-w-0 flex-1">
              {refreshIssue === 'failed'
                ? b('Couldn\'t refresh live data — showing your cached copy.')
                : b('Some feeds couldn\'t refresh — showing the cached copy where needed.')}
            </span>
            <button
              type="button"
              data-testid="daily-brief-refresh-retry"
              onClick={retryRefresh}
              className="grad inline-flex min-h-7 shrink-0 items-center gap-1 rounded-full px-2.5 text-[9px] font-bold text-white"
            >
              <RefreshCw size={10} />Retry
            </button>
          </div>
        )}
        {!hasAnything ? (
          <button type="button" onClick={() => onNavigate('worlddesk', 'weather')} className="bento bento-tile flex w-full items-center gap-2.5 p-3 text-left">
            <Cloud size={17} className="shrink-0 text-[var(--accent-2)]" />
            <span className="min-w-0 flex-1">
              <span className="block text-[11px] font-bold">Weather, headlines &amp; today in history live here</span>
              <span className="block text-[9px] leading-relaxed text-[var(--muted)]">Open World Desk once while online and this card quietly keeps a readable offline copy.</span>
            </span>
            <ArrowRight size={13} className="shrink-0 text-[var(--accent-2)]" />
          </button>
        ) : (
          <div className="bento divide-y divide-white/[.05]">
            {weather.length > 0 && place ? (
              <div className="flex min-h-11 w-full items-stretch">
                <button type="button" onClick={() => onNavigate('worlddesk', 'weather')} className="flex min-h-11 min-w-0 flex-1 items-center gap-2.5 p-3 text-left">
                  <Cloud size={16} className="shrink-0 text-[var(--accent-2)]" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[11.5px] font-bold">
                      {place.city} · {formatTemp(place.temperature, unit)}{unit.toUpperCase()}
                    </span>
                    <span className="block truncate text-[9px] text-[var(--muted)]">
                      {weatherConditionLabel(place.code)} · feels {formatTemp(place.feelsLike, unit)}{unit.toUpperCase()}
                      {place.air?.aqi !== undefined ? ` · AQI ${place.air.aqi} (${place.air.category ?? aqiCategory(place.air.aqi)})` : ''}
                    </span>
                    {alerts.length > 0 && (
                      <span className="mt-0.5 block truncate text-[8.5px] font-semibold text-[var(--warn)]">
                        {alerts.slice(0, 2).map(a => a.label).join(' · ')}
                      </span>
                    )}
                  </span>
                  <span className="shrink-0 text-[8.5px] text-[var(--muted)]">Weather</span>
                  <ArrowRight size={12} className="shrink-0 text-[var(--accent-2)]" />
                </button>
                {weather.length > 1 && (
                  <button
                    type="button"
                    data-testid="daily-brief-city-cycle"
                    aria-label="Next cached city"
                    title={`Next cached city (${safeCityIndex + 1} of ${weather.length}: ${place.city})`}
                    onClick={() => setCityIndex(i => (i + 1) % weather.length)}
                    className="flex min-h-11 w-11 shrink-0 flex-col items-center justify-center gap-0.5 border-l border-white/[.05] text-[var(--accent-2)]"
                  >
                    <RefreshCw size={11} />
                    <span className="text-[8px] font-semibold tabular-nums">{safeCityIndex + 1}/{weather.length}</span>
                  </button>
                )}
              </div>
            ) : null}
            {headline ? (
              <button type="button" onClick={() => onNavigate('worlddesk', 'news')} className="flex min-h-11 w-full items-center gap-2.5 p-3 text-left">
                <Newspaper size={16} className="shrink-0 text-[var(--accent-2)]" />
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 block text-[11px] font-semibold leading-snug">{headline.title}</span>
                  <span className="mt-0.5 block truncate text-[9px] text-[var(--muted)]">
                    {headline.source}{headline.country ? ` · ${headline.country}` : ''}{headline.publishedAt ? ` · ${shortDate(headline.publishedAt)}` : ''}{savedNews.length ? ` · ${savedNews.length} saved` : ''}
                  </span>
                </span>
                {savedNews.length > 0 && <Bookmark size={11} className="shrink-0 text-[var(--accent-2)]" />}
                <ArrowRight size={12} className="shrink-0 text-[var(--accent-2)]" />
              </button>
            ) : null}
            {onThisDay ? (
              <button type="button" onClick={() => onNavigate('worlddesk', 'wiki')} className="flex min-h-11 w-full items-center gap-2.5 p-3 text-left">
                <CalendarDays size={16} className="shrink-0 text-[var(--accent-2)]" />
                <span className="min-w-0 flex-1">
                  <span className="block text-[11px] font-semibold leading-snug">
                    {onThisDay.year ? `On this day · ${onThisDay.year}` : 'On this day'}
                  </span>
                  <span className="line-clamp-2 block text-[9px] leading-snug text-[var(--muted)]">{onThisDay.text}</span>
                </span>
                <span className="shrink-0 text-[8.5px] text-[var(--muted)]">Wikipedia</span>
                <ArrowRight size={12} className="shrink-0 text-[var(--accent-2)]" />
              </button>
            ) : null}
            {interestArticle ? (
              <button type="button" data-testid="daily-brief-interest-wiki" onClick={() => onNavigate('worlddesk', 'wiki')} className="flex min-h-11 w-full items-center gap-2.5 p-3 text-left">
                <Sparkles size={16} className="shrink-0 text-[var(--accent-2)]" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[11px] font-semibold leading-snug">
                    For You · {interestArticle.title}
                  </span>
                  <span className="line-clamp-2 block text-[9px] leading-snug text-[var(--muted)]">
                    {interestArticle.topicLabel} · {interestArticle.extract}
                  </span>
                </span>
                <span className="shrink-0 text-[8.5px] text-[var(--accent-2)]">Wiki Read</span>
                <ArrowRight size={12} className="shrink-0 text-[var(--accent-2)]" />
              </button>
            ) : null}
          </div>
        )}
      </Section>
    </div>
  );
}
