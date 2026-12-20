import { ArrowRight, Bookmark, CalendarDays, Cloud, Newspaper } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Section, useLocalState, type ModuleProps } from '@/components/ui';
import { useOnlineStatus } from '@/lib/netClient';
import {
  aqiCategory,
  bootWorldDesk,
  fetchWikiDiscovery,
  formatTemp,
  resolvedWeatherUnit,
  severeWeatherAlerts,
  weatherConditionLabel,
  type LiveWeather,
  type SavedHeadline,
  type WikiDiscovery,
  type WorldHeadline,
} from '@/lib/online';
import { useBrand } from '@/lib/brand';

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
  const [unitPref] = useLocalState<string>('nova_weather_unit', '');
  const [refreshing, setRefreshing] = useState(false);
  const worldAttemptRef = useRef(0);
  const wikiAttemptRef = useRef(0);
  const day = localDay();

  const place = weather[0];
  const unit = resolvedWeatherUnit(unitPref, place?.country);
  const todayDiscovery = discovery && discovery.date === day ? discovery : null;
  const headline = news[0] ?? savedNews[0];
  const onThisDay = todayDiscovery?.onThisDay?.[0];
  const alerts = useMemo(() => (place ? severeWeatherAlerts(place) : []), [place]);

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
    if (now - worldAttemptRef.current < 60_000) return;
    worldAttemptRef.current = now;
    void bootWorldDesk(staleWeather || staleNews);
  }, [online, weather, news, newsUpdated]);

  useEffect(() => {
    if (!online || todayDiscovery) return;
    const now = Date.now();
    if (now - wikiAttemptRef.current < 10 * 60_000) return;
    wikiAttemptRef.current = now;
    const ctrl = new AbortController();
    setRefreshing(true);
    fetchWikiDiscovery(ctrl.signal)
      .then(result => setDiscovery(result))
      .catch(() => undefined)
      .finally(() => setRefreshing(false));
    return () => ctrl.abort();
  }, [online, todayDiscovery, setDiscovery]);

  const hasAnything = Boolean(place || headline || onThisDay || savedNews.length);
  const status = refreshing ? 'Updating…' : online ? 'Cached · refreshes quietly online' : 'Offline cache';

  return (
    <div data-testid="home-daily-brief">
      <Section title={b('Daily Brief')} right={<span className="text-[9px] text-[var(--muted)]">{status}</span>}>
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
            {place ? (
              <button type="button" onClick={() => onNavigate('worlddesk', 'weather')} className="flex min-h-11 w-full items-center gap-2.5 p-3 text-left">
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
          </div>
        )}
      </Section>
    </div>
  );
}
