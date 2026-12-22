import { AlertTriangle, ArrowUpRight, BookOpen, Bookmark, CalendarDays, Check, Cloud, CloudDrizzle, CloudFog, CloudLightning, CloudRain, CloudSnow, Copy, Droplets, ExternalLink, Gauge, Globe2, History, Newspaper, RefreshCw, Search, Sparkles, Sun, Trash2, Wind, Navigation, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { bootWorldDesk, convertTemp, fetchCityWeather, fetchInterestWikiArticles, fetchWikiDiscovery, fetchWorldHeadlines, getWikiDiscoveryCache, refreshWeather, requestGpsWeather, resolvedWeatherUnit, savedHeadlineExcerpt, severeWeatherAlerts, toggleSavedHeadline, type InterestWikiArticle, type InterestWikiCache, type LiveWeather, type SavedHeadline, type WikiDiscovery, type WorldHeadline, WIKI_LANGS, wikiArticle, wikiRandomTitle, wikiSearch, type WikiArticle, type WikiHit } from '@/lib/online';
import { HOURLY_SYNC_INTERVAL_OPTIONS, HOURLY_SYNC_SOURCES, HOURLY_SYNC_SOURCE_LABELS, getHourlySyncState, runHourlyOnlineSync, setHourlySyncEnabled, setHourlySyncInterval, setHourlySyncSource, setHourlySyncWifiOnly, type HourlySyncState } from '@/lib/hourlySync';
import { openExternalUrl } from '@/lib/androidBridge';
import { copyText } from '@/lib/utils';
import { trackInterestSignal } from '@/lib/interestEngine';
import { useOnlineStatus } from '@/lib/netClient';
import { clearWikiHistory, computeWikiSuggestions, filterWikiTypeahead, getWikiHistory, recordWikiSearch, removeWikiHistory, type WikiHistoryEntry } from '@/lib/wikiSuggestions';
import { Btn, Chip, Empty, ErrorAlert, ModuleShell, Section, Tabs, useLocalState, type ModuleProps } from '@/components/ui';
import { useBrand } from '@/lib/brand';

type DeskTab = 'weather' | 'news' | 'wiki';

function weatherView(code: number): { label: string; Icon: typeof Sun } {
  if (code === 0) return { label: 'Clear sky', Icon: Sun };
  if (code === 1 || code === 2) return { label: 'Mostly clear', Icon: Sun };
  if (code === 3) return { label: 'Overcast', Icon: Cloud };
  if (code === 45 || code === 48) return { label: 'Fog', Icon: CloudFog };
  if ([51, 53, 55, 56, 57].includes(code)) return { label: 'Drizzle', Icon: CloudDrizzle };
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return { label: 'Rain', Icon: CloudRain };
  if ([71, 73, 75, 77, 85, 86].includes(code)) return { label: 'Snow', Icon: CloudSnow };
  if ([95, 96, 99].includes(code)) return { label: 'Thunderstorm', Icon: CloudLightning };
  return { label: 'Current conditions', Icon: Cloud };
}

function hourLabel(time: string): string {
  const m = /T(\d{2}):(\d{2})/.exec(time);
  if (!m) return time;
  const h24 = Number(m[1]);
  const ampm = h24 >= 12 ? 'PM' : 'AM';
  return `${h24 % 12 || 12}${ampm === 'PM' ? 'p' : 'a'}`;
}

function dayLabel(dateStr: string, index: number): string {
  if (index === 0) return 'Today';
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateStr);
  if (!m) return dateStr;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return d.toLocaleDateString(undefined, { weekday: 'short' });
}

function aqiTone(aqi: number): 'ok' | 'warn' | 'bad' {
  return aqi <= 50 ? 'ok' : aqi <= 150 ? 'warn' : 'bad';
}

function dateLabel(value?: string): string {
  if (!value) return '';
  const localClock = /T(\d{2}):(\d{2})(?::\d{2})?$/.exec(value);
  if (localClock && !/[zZ]|[+-]\d{2}:\d{2}$/.test(value)) {
    const h24 = Number(localClock[1]);
    const ampm = h24 >= 12 ? 'PM' : 'AM';
    const h12 = h24 % 12 || 12;
    return `${h12}:${localClock[2]} ${ampm}`;
  }
  const match = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})$/.exec(value);
  const date = match ? new Date(`${match[1]}-${match[2]}-${match[3]}T${match[4]}:${match[5]}:${match[6]}Z`) : new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
}

export default function WorldDesk({ onBack, onNavigate, target }: ModuleProps) {
  const b = useBrand();
  const online = useOnlineStatus();
  const [tab, setTab] = useState<DeskTab>(target === 'news' || target === 'wiki' ? target : 'weather');
  useEffect(() => {
    if (target === 'weather' || target === 'news' || target === 'wiki') setTab(target);
  }, [target]);
  const [weather, setWeather] = useLocalState<LiveWeather[]>('nova_world_weather', []);
  const [news, setNews] = useLocalState<WorldHeadline[]>('nova_world_news', []);
  const [newsUpdated, setNewsUpdated] = useLocalState<string>('nova_world_news_updated', '');
  const [cityQuery, setCityQuery] = useState('');
  const [cityBusy, setCityBusy] = useState(false);
  const [gpsBusy, setGpsBusy] = useState(false);
  const [weatherRefreshId, setWeatherRefreshId] = useState('');
  const [hourlyId, setHourlyId] = useState('');
  const [unitPref, setUnitPref] = useLocalState<string>('nova_weather_unit', '');
  const [savedNews, setSavedNews] = useLocalState<SavedHeadline[]>('nova_world_saved_news', []);
  const [savedOnly, setSavedOnly] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState('');
  const [newsBusy, setNewsBusy] = useState(false);
  const [newsError, setNewsError] = useState('');
  const [newsQuery, setNewsQuery] = useState('');
  const [newsCountry, setNewsCountry] = useState('all');
  const [weatherError, setWeatherError] = useState('');
  const [wikiLang, setWikiLang] = useState('en');
  const [wikiQuery, setWikiQuery] = useState('');
  const [wikiBusy, setWikiBusy] = useState(false);
  const [wikiError, setWikiError] = useState('');
  const [wikiHits, setWikiHits] = useState<WikiHit[]>([]);
  const [wikiPage, setWikiPage] = useState<WikiArticle | null>(null);
  const [wikiHistory, setWikiHistory] = useState<WikiHistoryEntry[]>(() => getWikiHistory());
  const [discovery, setDiscovery] = useState<WikiDiscovery | null>(() => getWikiDiscoveryCache());
  const [discoveryBusy, setDiscoveryBusy] = useState(false);
  const [interestWiki] = useLocalState<InterestWikiCache>('nova_interest_wiki', { updatedAt: '', articles: [] });
  const [hourlySync, setHourlySync] = useState<HourlySyncState>(() => getHourlySyncState());
  const [hourlySyncBusy, setHourlySyncBusy] = useState(false);
  useEffect(() => {
    const onHourly = (ev: Event) => {
      const detail = (ev as CustomEvent<HourlySyncState>).detail;
      if (detail) setHourlySync(detail);
    };
    window.addEventListener('nova:hourly-sync', onHourly);
    return () => window.removeEventListener('nova:hourly-sync', onHourly);
  }, []);
  useEffect(() => {
    if (!online) return;
    const stamps = [
      ...weather.map(w => Date.parse(w.observedAt) || 0),
      Date.parse(newsUpdated) || 0,
    ];
    const newest = Math.max(0, ...stamps);
    const missing = !weather.length || !news.length;
    const stale = !missing && Date.now() - newest > 45 * 60_000;
    if (missing || stale) void bootWorldDesk(stale && !missing);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [online]);
  useEffect(() => {
    if (tab !== 'wiki' || !online) return;
    const cached = getWikiDiscoveryCache();
    if (cached) { setDiscovery(cached); return; }
    const ctrl = new AbortController();
    setDiscoveryBusy(true);
    fetchWikiDiscovery(ctrl.signal)
      .then(d => setDiscovery(d))
      .catch(() => undefined)
      .finally(() => setDiscoveryBusy(false));
    return () => ctrl.abort();
  }, [tab, online]);
  const wikiSuggestions = useMemo(() => computeWikiSuggestions(8), [wikiHistory]);
  const wikiTypeahead = useMemo(
    () => (wikiQuery.trim().length >= 1 ? filterWikiTypeahead(wikiQuery, wikiHistory, wikiSuggestions) : []),
    [wikiQuery, wikiHistory, wikiSuggestions],
  );

  const searchCity = async () => {
    const q = cityQuery.trim();
    if (!q) { setWeatherError('Enter a city name (for example Islamabad, Lahore, or Tokyo) before searching.'); return; }
    setCityBusy(true); setWeatherError('');
    try {
      const result = await fetchCityWeather(q);
      setWeather(prev => [result, ...prev.filter(w => w.id !== result.id)]);
      setCityQuery('');
    } catch (error) { setWeatherError(error instanceof Error ? error.message : 'Weather lookup failed.'); }
    finally { setCityBusy(false); }
  };
  const locate = async () => {
    setGpsBusy(true); setWeatherError('');
    try {
      const result = await requestGpsWeather();
      setWeather(prev => [result, ...prev.filter(w => w.id !== result.id)]);
    } catch (error) { setWeatherError(error instanceof Error ? error.message : 'Could not read your location.'); }
    finally { setGpsBusy(false); }
  };
  const refreshPlace = async (place: LiveWeather) => {
    setWeatherRefreshId(place.id); setWeatherError('');
    try {
      const result = await refreshWeather(place);
      setWeather(prev => [result, ...prev.filter(w => w.id !== place.id && w.id !== result.id)]);
    } catch (error) { setWeatherError(error instanceof Error ? error.message : 'Weather refresh failed.'); }
    finally { setWeatherRefreshId(''); }
  };
  const refreshNews = async () => {
    setNewsBusy(true); setNewsError('');
    try {
      const items = await fetchWorldHeadlines();
      setNews(items); const at = new Date().toISOString(); setNewsUpdated(at);
    } catch (error) { setNewsError(error instanceof Error ? error.message : 'Could not fetch international headlines.'); }
    finally { setNewsBusy(false); }
  };
  const searchWiki = async (overrideQuery?: string, langOverride?: string) => {
    const q = (overrideQuery ?? wikiQuery).trim();
    const lang = langOverride ?? wikiLang;
    if (overrideQuery !== undefined) setWikiQuery(q);
    if (q.length < 2) { setWikiError('Type at least 2 characters to search Wikipedia.'); return; }
    setWikiHistory(recordWikiSearch(q));
    trackInterestSignal('review', q);
    setWikiBusy(true); setWikiError(''); setWikiPage(null);
    try { setWikiHits(await wikiSearch(lang, q)); }
    catch (error) { setWikiHits([]); setWikiError(error instanceof Error ? error.message : 'Wikipedia search failed.'); }
    finally { setWikiBusy(false); }
  };
  const openWiki = async (title: string, langOverride?: string) => {
    const lang = langOverride ?? wikiLang;
    setWikiHistory(recordWikiSearch(wikiQuery.trim() || title, title));
    trackInterestSignal('review', title);
    setWikiBusy(true); setWikiError('');
    try { setWikiPage(await wikiArticle(lang, title)); }
    catch (error) { setWikiError(error instanceof Error ? error.message : 'Could not open this article.'); }
    finally { setWikiBusy(false); }
  };
  const surpriseWiki = async () => {
    setWikiBusy(true); setWikiError('');
    try {
      const randomTitle = await wikiRandomTitle(wikiLang);
      setWikiQuery(randomTitle);
      setWikiPage(await wikiArticle(wikiLang, randomTitle));
    } catch (error) {
      setWikiError(error instanceof Error ? error.message : 'Could not load a random article.');
    } finally {
      setWikiBusy(false);
    }
  };
  const openDiscovery = (title: string) => {
    setWikiLang('en');
    void openWiki(title, 'en');
  };
  const openInterestWiki = async (item: InterestWikiArticle) => {
    setWikiLang('en');
    setWikiHistory(recordWikiSearch(item.title, item.title));
    trackInterestSignal('review', item.title);
    if (!online) {
      setWikiPage({
        title: item.title,
        text: item.extract,
        url: item.url,
        description: item.description || item.reason,
        thumb: item.thumb,
        truncated: false,
      });
      return;
    }
    await openWiki(item.title, 'en');
  };
  const triggerHourlySync = async () => {
    if (hourlySyncBusy) return;
    setHourlySyncBusy(true);
    try {
      const next = await runHourlyOnlineSync('manual');
      setHourlySync(next);
    } finally {
      setHourlySyncBusy(false);
    }
  };

  const activeHourlySourcesText = HOURLY_SYNC_SOURCES.filter(source => hourlySync.sources[source]).map(source => HOURLY_SYNC_SOURCE_LABELS[source]).join(', ') || 'nothing';
  const newsCountries = useMemo(
    () => Array.from(new Set((savedOnly ? savedNews : news).map(item => item.country || 'International'))).slice(0, 8),
    [news, savedNews, savedOnly],
  );
  const visibleNews = useMemo(() => {
    const pool = savedOnly ? savedNews : (news.length > 0 ? news : savedNews);
    const needle = newsQuery.trim().toLowerCase();
    return pool.filter(item => {
      if (newsCountry !== 'all' && (item.country || 'International') !== newsCountry) return false;
      if (!needle) return true;
      return `${item.title} ${item.source} ${item.country ?? ''} ${item.excerpt ?? ''}`.toLowerCase().includes(needle);
    });
  }, [news, savedNews, savedOnly, newsCountry, newsQuery]);
  const focusPlace = weather.find(w => w.id === hourlyId) ?? weather[0];
  const unit = resolvedWeatherUnit(unitPref, focusPlace?.country ?? weather[0]?.country);
  const focusAlerts = focusPlace ? severeWeatherAlerts(focusPlace) : [];
  const savedUrlSet = useMemo(() => new Set(savedNews.map(item => item.url)), [savedNews]);
  const toggleSave = (item: WorldHeadline) => {
    const result = toggleSavedHeadline(item);
    setSavedNews(result.items);
    window.dispatchEvent(new CustomEvent('nova:toast', {
      detail: {
        title: result.saved ? 'Saved for later' : 'Removed from saved',
        body: result.saved ? 'A short excerpt was saved with it — open World News → Saved to read offline.' : 'Headline removed from your saved list.',
      },
    }));
  };
  const copyHeadline = async (item: WorldHeadline) => {
    const ok = await copyText(`${item.title}\n${item.source}${item.publishedAt ? ` · ${dateLabel(item.publishedAt)}` : ''}\n${item.url}`);
    if (!ok) return;
    setCopiedUrl(item.url);
    window.setTimeout(() => setCopiedUrl(current => (current === item.url ? '' : current)), 1600);
  };

  return (
    <ModuleShell title="World Desk" sub="Weather · international headlines · Wikipedia" onBack={onBack} icon={<Globe2 size={17} />}>
      <Tabs tabs={[{ id: 'weather', label: 'Weather' }, { id: 'news', label: 'World news' }, { id: 'wiki', label: 'Wikipedia' }]} active={tab} onChange={setTab} />

      {tab === 'weather' && <>
        <div className="bento-hero mb-3 flex items-center gap-3 p-3.5">
          <div className="grad grid h-11 w-11 shrink-0 place-items-center rounded-xl text-white"><Cloud size={20} /></div>
          <div className="min-w-0 flex-1"><p className="text-[13px] font-bold">Weather on World Desk open</p><p className="text-[10px] leading-relaxed text-[var(--muted)]">Major cities refresh automatically when online. GPS is used only after you tap Location.</p></div>
          <Chip tone={online ? 'info' : 'warn'}>{online ? 'LIVE' : 'OFFLINE'}</Chip>
        </div>
        <form className="mb-2 flex gap-1.5" onSubmit={e => { e.preventDefault(); void searchCity(); }}>
          <input className="field min-w-0 flex-1" value={cityQuery} onChange={e => setCityQuery(e.target.value)} placeholder="Find any city…" aria-label="Search weather for a city" />
          <Btn type="submit" variant="grad" disabled={cityBusy || cityQuery.trim().length < 2} ariaLabel="Search city"><Search size={14} />{cityBusy ? 'Searching' : 'Add'}</Btn>
        </form>
        <Btn className="mb-3 w-full" disabled={gpsBusy} onClick={() => void locate()}><Navigation size={13} />{gpsBusy ? 'Finding your location…' : 'Use my current location'}</Btn>
        <div className="mb-2 flex items-center justify-between gap-2" data-testid="weather-unit-toggle">
          <span className="text-[9.5px] text-[var(--muted)]">Temperature units{unitPref ? '' : ' · auto by country'}</span>
          <div className="flex gap-1" role="group" aria-label="Temperature unit">
            <button
              type="button"
              aria-pressed={unit === 'c'}
              aria-label="Celsius"
              onClick={() => setUnitPref('c')}
              className={unit === 'c' ? 'grad min-h-7 rounded-full px-3 text-[9.5px] font-bold text-white' : 'min-h-7 rounded-full border border-white/10 px-3 text-[9.5px] text-[var(--muted)]'}
            >°C</button>
            <button
              type="button"
              aria-pressed={unit === 'f'}
              aria-label="Fahrenheit"
              onClick={() => setUnitPref('f')}
              className={unit === 'f' ? 'grad min-h-7 rounded-full px-3 text-[9.5px] font-bold text-white' : 'min-h-7 rounded-full border border-white/10 px-3 text-[9.5px] text-[var(--muted)]'}
            >°F</button>
          </div>
        </div>
        {focusPlace && focusAlerts.length > 0 && (
          <div className="mb-2 flex flex-wrap items-center gap-1.5" data-testid="severe-weather-alerts" role="status" aria-label={`Weather alerts for ${focusPlace.city}`}>
            <AlertTriangle size={13} className={focusAlerts.some(a => a.tone === 'bad') ? 'text-[var(--bad)]' : 'text-[var(--warn)]'} />
            {focusAlerts.map(alert => <Chip key={alert.id} tone={alert.tone}>{alert.label}</Chip>)}
          </div>
        )}
        {(cityBusy || gpsBusy || !!weatherRefreshId) && (
          <p className="bento mb-2 flex items-center gap-2 px-3 py-2 text-[10.5px] text-[var(--muted)]">
            <RefreshCw size={12} className="spin text-[var(--accent-2)]" />
            <span>Fetching live weather…</span>
          </p>
        )}
        {weatherError && (
          <ErrorAlert
            title="Weather lookup paused"
            message={weatherError}
            actions={[
              { label: 'Retry', variant: 'grad', onClick: () => weather.length ? void refreshPlace(weather[0]) : void searchCity() },
              { label: 'World Map (Offline)', onClick: () => onNavigate('worldmap') },
              { label: 'Dismiss', onClick: () => setWeatherError('') },
            ]}
          />
        )}
        <Section title={`Current conditions${weather.length ? ` · ${weather.length} places` : ''}`} right={<button onClick={() => window.dispatchEvent(new CustomEvent('nova:toast', { detail: { title: 'Weather refreshes on app open', body: 'Use city search or location above to load another place.' } }))} className="text-[9px] text-[var(--accent-2)]">About</button>}>
          {weather.length === 0 ? <Empty icon={<Cloud size={20} />} title="No weather loaded yet" body="Connect to Wi-Fi or mobile data and tap Retry weather, or search any city above." action={<Btn small disabled={cityBusy} onClick={() => { if (!online) { setWeatherError('You appear offline — reconnect and tap Retry.'); return; } setCityBusy(true); setWeatherError(''); void bootWorldDesk(true).finally(() => setCityBusy(false)); }}>Retry weather</Btn>} /> : (
            <div className="grid grid-cols-2 gap-2">
              {weather.map(place => {
                const { label, Icon } = weatherView(place.code);
                return <article key={place.id} className="bento p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0"><p className="truncate text-[11.5px] font-bold">{place.city}</p><p className="truncate text-[9px] text-[var(--muted)]">{place.country}</p></div>
                    <div className="flex shrink-0 items-center gap-1"><button aria-label={`Refresh ${place.city} weather`} disabled={!!weatherRefreshId} onClick={() => void refreshPlace(place)} className="grid h-7 w-7 place-items-center rounded-lg text-[var(--accent-2)] disabled:opacity-50"><RefreshCw size={12} className={weatherRefreshId === place.id ? 'spin' : ''} /></button><Icon size={18} className="text-[var(--accent-2)]" /></div>
                  </div>
                  <p className="mt-3 text-[26px] font-bold leading-none tabular">{convertTemp(place.temperature, unit)}°<span className="text-[12px] font-medium text-[var(--muted)]">{unit === 'f' ? 'F' : 'C'}</span></p>
                  <p className="mt-1 text-[9px] text-[var(--muted)]">{label} · feels {convertTemp(place.feelsLike, unit)}°</p>
                  <div className="mt-2 flex items-center justify-between gap-1 text-[8.5px] text-[var(--muted)]"><span className="flex items-center gap-1"><Cloud size={10} />{place.humidity}%</span><span className="flex items-center gap-1"><Wind size={10} />{Math.round(place.windKph)} km/h</span></div>
                  {(place.highC !== undefined || place.lowC !== undefined || place.rainChance !== undefined) && <p className="mt-2 text-[8.5px] text-[var(--muted)]">Today {place.highC !== undefined ? `↑${convertTemp(place.highC, unit)}°` : ''}{place.lowC !== undefined ? ` ↓${convertTemp(place.lowC, unit)}°` : ''}{place.rainChance !== undefined ? ` · Rain ${place.rainChance}%` : ''}</p>}
                  {(place.sunrise || place.sunset) && <p className="mt-1 text-[8px] text-[var(--muted)]">{place.sunrise ? `Sunrise ${dateLabel(place.sunrise)}` : ''}{place.sunrise && place.sunset ? ' · ' : ''}{place.sunset ? `Sunset ${dateLabel(place.sunset)}` : ''}</p>}
                  {(place.air?.aqi !== undefined || place.gustKph !== undefined || place.pressure !== undefined) && (
                    <div className="mt-2 flex flex-wrap items-center gap-1 text-[8px] text-[var(--muted)]">
                      {place.air?.aqi !== undefined && <Chip tone={aqiTone(place.air.aqi)}>AQI {place.air.aqi}</Chip>}
                      {place.gustKph !== undefined && <span>Gust {Math.round(place.gustKph)} km/h</span>}
                      {place.pressure !== undefined && <span>{Math.round(place.pressure)} hPa</span>}
                    </div>
                  )}
                  {severeWeatherAlerts(place).length > 0 && (
                    <div className="mt-2 flex flex-wrap items-center gap-1">
                      {severeWeatherAlerts(place).slice(0, 2).map(alert => <Chip key={alert.id} tone={alert.tone}>{alert.label}</Chip>)}
                    </div>
                  )}
                  {place.daily && place.daily.length > 1 && (
                    <div className="mt-2 grid grid-cols-4 gap-1 border-t border-white/[.06] pt-1.5 text-center text-[8px] text-[var(--muted)]">
                      {place.daily.slice(1, 5).map((d, di) => (
                        <div key={d.date} className="min-w-0">
                          <p className="truncate">{dayLabel(d.date, di + 1)}</p>
                          <p className="truncate font-semibold text-[var(--ink)] tabular">{convertTemp(d.high, unit)}° <span className="font-normal text-[var(--muted)]">{convertTemp(d.low, unit)}°</span></p>
                        </div>
                      ))}
                    </div>
                  )}
                  <p className="mt-1.5 truncate text-[8px] text-[var(--muted)]">Updated {dateLabel(place.observedAt)}{place.isGps ? ' · location not saved' : ''}</p>
                </article>;
              })}
            </div>
          )}
        </Section>
        {focusPlace && weather.length > 1 && (
          <div className="no-scrollbar mb-2 flex gap-1.5 overflow-x-auto">
            {weather.slice(0, 8).map(place => (
              <button
                key={place.id}
                type="button"
                onClick={() => setHourlyId(place.id)}
                className={focusPlace.id === place.id ? 'grad min-h-7 shrink-0 rounded-full px-2.5 text-[9px] font-bold text-white' : 'min-h-7 shrink-0 rounded-full border border-white/10 px-2.5 text-[9px] text-[var(--muted)]'}
              >{place.city}</button>
            ))}
          </div>
        )}
        {focusPlace?.hourly && focusPlace.hourly.length > 0 && (
          <Section title={`Next 12 hours · ${focusPlace.city}`}>
            <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1" aria-label={`Hourly forecast for ${focusPlace.city}`}>
              {focusPlace.hourly.map(h => {
                const { Icon } = weatherView(h.code);
                return (
                  <div key={h.time} className="bento min-w-[58px] shrink-0 p-2 text-center">
                    <p className="text-[8px] text-[var(--muted)]">{hourLabel(h.time)}</p>
                    <Icon size={14} className="mx-auto my-1 text-[var(--accent-2)]" />
                    <p className="text-[12px] font-bold tabular">{convertTemp(h.temp, unit)}°</p>
                    <p className="flex items-center justify-center gap-0.5 text-[8px] text-[var(--muted)]"><Droplets size={8} />{h.rain}%</p>
                  </div>
                );
              })}
            </div>
          </Section>
        )}
        {focusPlace?.daily && focusPlace.daily.length > 0 && (
          <Section title={`5-day outlook · ${focusPlace.city}`} right={<span className="flex items-center gap-1 text-[8.5px] text-[var(--muted)]"><CalendarDays size={10} /> Open-Meteo</span>}>
            <div className="bento divide-y divide-white/[.05]">
              {focusPlace.daily.slice(0, 5).map((d, i) => {
                const { label, Icon } = weatherView(d.code);
                return (
                  <div key={d.date} className="flex items-center gap-2 px-3 py-2 text-[10px]">
                    <span className="w-9 shrink-0 text-[var(--muted)]">{dayLabel(d.date, i)}</span>
                    <Icon size={13} className="shrink-0 text-[var(--accent-2)]" />
                    <span className="min-w-0 flex-1 truncate">{label}</span>
                    <span className="flex w-9 shrink-0 items-center justify-end gap-0.5 text-[8.5px] text-[var(--muted)]"><Droplets size={8} />{d.rain}%</span>
                    <span className="w-16 shrink-0 text-right font-semibold tabular"><span className="text-[var(--muted)]">{convertTemp(d.low, unit)}°</span> / {convertTemp(d.high, unit)}°</span>
                  </div>
                );
              })}
            </div>
          </Section>
        )}
        {focusPlace?.air?.aqi !== undefined && (
          <Section title={`Air quality · ${focusPlace.city}`} right={<Chip tone={aqiTone(focusPlace.air.aqi)}>{focusPlace.air.category ?? `AQI ${focusPlace.air.aqi}`}</Chip>}>
            <div className="bento flex items-center gap-3 p-3">
              <div className="grad grid h-10 w-10 shrink-0 place-items-center rounded-xl text-white"><Gauge size={18} /></div>
              <div className="min-w-0">
                <p className="text-[18px] font-bold leading-none tabular">{focusPlace.air.aqi}<span className="ml-1 text-[9px] font-medium text-[var(--muted)]">US AQI</span></p>
                <p className="mt-1 text-[8.5px] text-[var(--muted)]">
                  {focusPlace.air.pm25 !== undefined ? `PM2.5 ${focusPlace.air.pm25} µg/m³` : ''}
                  {focusPlace.air.pm10 !== undefined ? ` · PM10 ${focusPlace.air.pm10} µg/m³` : ''}
                  {focusPlace.air.ozone !== undefined ? ` · O₃ ${focusPlace.air.ozone} µg/m³` : ''}
                </p>
              </div>
            </div>
          </Section>
        )}
        <p className="text-[9px] leading-relaxed text-[var(--muted)]">Conditions provided by Open-Meteo. GPS coordinates are sent only to retrieve your local forecast and are not stored by {b('NOVA')}. Weather may be delayed or unavailable offline.</p>
      </>}

      {tab === 'news' && <>
        <div className="bento-hero mb-3 flex items-center gap-3 p-3.5">
          <div className="grad grid h-11 w-11 shrink-0 place-items-center rounded-xl text-white"><Newspaper size={19} /></div>
          <div className="min-w-0 flex-1"><p className="text-[13px] font-bold">International brief</p><p className="text-[10px] leading-relaxed text-[var(--muted)]">English-language updates from international publishers and Google News World.</p></div>
          <Btn small disabled={newsBusy} onClick={() => void refreshNews()}><RefreshCw size={12} className={newsBusy ? 'spin' : ''} />Refresh</Btn>
        </div>
        {(news.length > 0 || savedNews.length > 0) && (
          <div className="mb-2 space-y-1.5">
            <input className="field" value={newsQuery} onChange={e => setNewsQuery(e.target.value)} placeholder="Search headlines or sources…" aria-label="Search headlines" />
            <div className="no-scrollbar flex gap-1.5 overflow-x-auto" role="group" aria-label="Headline filters">
              <button type="button" onClick={() => setNewsCountry('all')} className={newsCountry === 'all' ? 'grad min-h-7 shrink-0 rounded-full px-2.5 text-[9px] font-bold text-white' : 'min-h-7 shrink-0 rounded-full border border-white/10 px-2.5 text-[9px] text-[var(--muted)]'}>All sources</button>
              <button
                type="button"
                aria-pressed={savedOnly}
                onClick={() => { setSavedOnly(v => !v); setNewsCountry('all'); }}
                className={savedOnly ? 'grad inline-flex min-h-7 shrink-0 items-center gap-1 rounded-full px-2.5 text-[9px] font-bold text-white' : 'inline-flex min-h-7 shrink-0 items-center gap-1 rounded-full border border-white/10 px-2.5 text-[9px] text-[var(--muted)]'}
              ><Bookmark size={10} />Saved</button>
              {newsCountries.map(c => (
                <button key={c} type="button" onClick={() => setNewsCountry(newsCountry === c ? 'all' : c)} className={newsCountry === c ? 'grad min-h-7 shrink-0 rounded-full px-2.5 text-[9px] font-bold text-white' : 'min-h-7 shrink-0 rounded-full border border-white/10 px-2.5 text-[9px] text-[var(--muted)]'}>{c}</button>
              ))}
            </div>
          </div>
        )}
        {newsUpdated && <p className="mb-2 text-right text-[8.5px] text-[var(--muted)]">Updated {dateLabel(newsUpdated)} · BBC · DW · Al Jazeera · Guardian · NPR · France 24 · Dawn · Google News / Wikimedia</p>}
        {news.length === 0 && savedNews.length > 0 && (
          <p className="mb-2 text-[9px] text-[var(--muted)]">Showing your saved headlines while live feeds are unavailable.</p>
        )}
        {newsBusy && (
          <p className="bento mb-2 flex items-center gap-2 px-3 py-2 text-[10.5px] text-[var(--muted)]">
            <RefreshCw size={12} className="spin text-[var(--accent-2)]" />
            <span>Refreshing world headlines…</span>
          </p>
        )}
        {newsError && (
          <ErrorAlert
            title="News feed unreachable"
            message={newsError}
            actions={[
              { label: 'Retry', variant: 'grad', onClick: () => void refreshNews() },
              { label: 'Useful Links', onClick: () => onNavigate('links') },
              { label: 'Offline GK', onClick: () => onNavigate('gk') },
            ]}
          />
        )}
        {newsError && news.length > 0 && (
          <p className="mb-2 text-[9px] text-[var(--muted)]">Showing saved headlines from {dateLabel(newsUpdated)} while the live feeds are unreachable.</p>
        )}
        {news.length === 0 && savedNews.length === 0 ? <Empty icon={<Newspaper size={20} />} title={newsBusy ? 'Loading world headlines…' : 'No headlines available'} body="Headlines refresh when the app opens. A connection is needed to fetch current reporting." action={!newsBusy ? <Btn small onClick={() => void refreshNews()}>Try now</Btn> : undefined} /> : visibleNews.length === 0 ? (
          <Empty icon={<Newspaper size={20} />} title={savedOnly ? 'No saved headlines yet' : 'No headlines match this filter'} body={savedOnly ? 'Tap the bookmark on any headline to keep its title and a short excerpt here for offline reading.' : 'Try another source or clear the search text.'} action={<Btn small onClick={() => { setNewsQuery(''); setNewsCountry('all'); setSavedOnly(false); }}>Clear filters</Btn>} />
        ) : (
          <div className="space-y-1.5" data-testid="news-list">
            {visibleNews.slice(0, 32).map((item, i) => {
              const isSaved = savedUrlSet.has(item.url);
              return (
                <div key={`${item.url}-${i}`} className="bento bento-tile p-3" data-saved={isSaved ? '1' : '0'}>
                  <div className="mb-1.5 flex items-center gap-1.5">
                    <Chip tone="accent">{item.country || 'International'}</Chip>
                    <span className="truncate text-[9px] text-[var(--muted)]">{item.source}</span>
                    <div className="ml-auto flex shrink-0 items-center gap-0.5">
                      <button
                        type="button"
                        aria-pressed={isSaved}
                        aria-label={isSaved ? `Remove saved headline: ${item.title}` : `Save headline: ${item.title}`}
                        onClick={() => toggleSave(item)}
                        className={`grid h-8 w-8 place-items-center rounded-lg ${isSaved ? 'text-[var(--accent-2)]' : 'text-[var(--muted)] hover:text-[var(--accent-2)]'}`}
                      ><Bookmark size={13} className={isSaved ? 'fill-current' : ''} /></button>
                      <button
                        type="button"
                        aria-label={`Copy headline text: ${item.title}`}
                        onClick={() => void copyHeadline(item)}
                        className="grid h-8 w-8 place-items-center rounded-lg text-[var(--muted)] hover:text-[var(--accent-2)]"
                      >{copiedUrl === item.url ? <Check size={13} className="text-[var(--ok)]" /> : <Copy size={13} />}</button>
                      <button
                        type="button"
                        aria-label={`Open headline in browser: ${item.title}`}
                        onClick={() => void openExternalUrl(item.url)}
                        className="grid h-8 w-8 place-items-center rounded-lg text-[var(--accent-2)]"
                      ><ArrowUpRight size={14} /></button>
                    </div>
                  </div>
                  <a href={item.url} target="_blank" rel="noreferrer noopener" onClick={e => { e.preventDefault(); void openExternalUrl(item.url); }} className="block">
                    <span className="block text-[11.5px] font-semibold leading-snug">{item.title}</span>
                    {item.publishedAt && <span className="mt-1 block text-[8.5px] text-[var(--muted)]">{dateLabel(item.publishedAt)}</span>}
                  </a>
                  {isSaved && (
                    <p data-testid="saved-headline-excerpt" className="mt-1.5 line-clamp-3 text-[9.5px] leading-relaxed text-[var(--muted)]">
                      {savedHeadlineExcerpt(item)}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
        <p className="mt-3 text-[9px] leading-relaxed text-[var(--muted)]">Headlines link to their publishers. {b('NOVA does not verify or endorse third-party reporting')}; compare sources and read beyond a headline.</p>
      </>}

      {tab === 'wiki' && <>
        <div className="bento mb-3 p-3">
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="text-[11.5px] font-bold">Search the free encyclopedia</p>
            <div className="flex gap-1">
              {WIKI_LANGS.map(l => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => { setWikiLang(l.code); if (wikiQuery.trim().length >= 2 && !wikiPage) void searchWiki(wikiQuery, l.code); }}
                  className={wikiLang === l.code ? 'grad rounded-md px-2 py-0.5 text-[9px] font-bold text-white' : 'rounded-md border border-white/10 px-2 py-0.5 text-[9px] text-[var(--muted)]'}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>
          <form className="flex gap-1.5" onSubmit={e => { e.preventDefault(); void searchWiki(); }}>
            <input className="field min-w-0 flex-1" dir={wikiLang === 'ur' ? 'rtl' : 'ltr'} value={wikiQuery} onChange={e => setWikiQuery(e.target.value)} placeholder="A topic, person, or idea…" aria-label="Search Wikipedia" />
            <Btn type="submit" variant="grad" disabled={wikiBusy || wikiQuery.trim().length < 2} ariaLabel="Search Wikipedia"><Search size={14} /></Btn>
            <Btn variant="soft" disabled={wikiBusy} ariaLabel="Surprise me article" onClick={() => void surpriseWiki()}><Sparkles size={14} /></Btn>
          </form>
          {wikiTypeahead.length > 0 && !wikiPage && (
            <div className="mt-2 flex flex-wrap gap-1.5" role="listbox" aria-label="Wikipedia query suggestions">
              {wikiTypeahead.map(item => (
                <button
                  key={`${item.kind}-${item.label}`}
                  type="button"
                  onClick={() => void searchWiki(item.label)}
                  className="inline-flex items-center gap-1 rounded-full border border-[var(--accent-2)]/35 bg-[color-mix(in_srgb,var(--accent-2)_10%,transparent)] px-2.5 py-1 text-[9.5px] font-semibold text-[var(--ink)] hover:border-[var(--accent)]"
                >
                  <Search size={9} className="text-[var(--accent-2)]" />
                  <span>{item.label}</span>
                  <span className="text-[8px] text-[var(--muted)]">· {item.kind}</span>
                </button>
              ))}
            </div>
          )}
          <p className="mt-2 text-[8.5px] text-[var(--muted)]">Suggestions adapt from your searches, saved quotes, study gaps &amp; usage history on this device.</p>
        </div>
        {wikiError && (
          <ErrorAlert
            title="Wikipedia search paused"
            message={wikiError}
            actions={[
              { label: 'Retry', variant: 'grad', onClick: () => void searchWiki() },
              { label: 'Glossary (Offline)', onClick: () => onNavigate('glossary') },
              { label: 'Search All App', onClick: () => onNavigate('more') },
            ]}
          />
        )}
        {!wikiPage && !wikiBusy && wikiHits.length === 0 && wikiQuery.trim().length < 2 && (
          <div className="bento mb-2.5 space-y-2 px-3 py-2" data-testid="hourly-sync-card">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[10.5px] font-bold">Hourly Online Sync ({hourlySync.intervalMinutes} min)</p>
                <p className="text-[9px] text-[var(--muted)]">
                  {hourlySync.enabled
                    ? `Auto-fetches ${activeHourlySourcesText} every ${hourlySync.intervalMinutes} min${hourlySync.wifiOnly ? ' on Wi-Fi only' : ''}${hourlySync.lastSyncAt ? ` · last ${dateLabel(hourlySync.lastSyncAt)}` : ''}`
                    : 'Hourly background sync paused'}
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5">
                <Btn small variant={hourlySync.enabled ? 'soft' : 'ghost'} onClick={() => setHourlySync(setHourlySyncEnabled(!hourlySync.enabled))}>
                  {hourlySync.enabled ? 'Auto: ON' : 'Auto: OFF'}
                </Btn>
                <Btn small variant="grad" disabled={hourlySyncBusy || !online} onClick={() => void triggerHourlySync()}>
                  <RefreshCw size={11} className={hourlySyncBusy ? 'spin' : ''} /> Sync Now
                </Btn>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <label className="inline-flex items-center gap-1 text-[9px] font-semibold text-[var(--muted)]">
                Every
                <select
                  aria-label="Sync interval"
                  value={hourlySync.intervalMinutes}
                  onChange={e => setHourlySync(setHourlySyncInterval(Number(e.target.value)))}
                  className="min-h-8 rounded-lg border border-white/10 bg-[var(--surface)] px-2 text-[10px] font-bold text-[var(--ink)]"
                >
                  {HOURLY_SYNC_INTERVAL_OPTIONS.map(minutes => (
                    <option key={minutes} value={minutes}>{minutes} min</option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                aria-pressed={hourlySync.wifiOnly}
                onClick={() => setHourlySync(setHourlySyncWifiOnly(!hourlySync.wifiOnly))}
                className={`min-h-8 rounded-lg border px-2 text-[9.5px] font-bold transition ${hourlySync.wifiOnly ? 'border-[color-mix(in_srgb,var(--accent-2)_45%,transparent)] bg-[color-mix(in_srgb,var(--accent-2)_16%,transparent)] text-[var(--ink)]' : 'border-white/10 text-[var(--muted)]'}`}
              >
                Wi-Fi only: {hourlySync.wifiOnly ? 'ON' : 'OFF'}
              </button>
              {HOURLY_SYNC_SOURCES.map(source => {
                const on = hourlySync.sources[source];
                return (
                  <button
                    key={source}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setHourlySync(setHourlySyncSource(source, !on))}
                    className={`min-h-8 rounded-lg border px-2 text-[9.5px] font-bold transition ${on ? 'border-[color-mix(in_srgb,var(--accent)_40%,transparent)] bg-[color-mix(in_srgb,var(--accent)_14%,transparent)] text-[var(--ink)]' : 'border-white/10 text-[var(--muted)]'}`}
                  >
                    {HOURLY_SYNC_SOURCE_LABELS[source]}: {on ? 'ON' : 'OFF'}
                  </button>
                );
              })}
            </div>
            <div className="flex flex-wrap gap-x-3 gap-y-1 text-[8.5px] text-[var(--muted)]" data-testid="hourly-sync-statuses">
              {HOURLY_SYNC_SOURCES.map(source => {
                const result = hourlySync.sourceResults[source];
                const label = result.status === 'ok'
                  ? `OK${result.detail ? ` - ${result.detail}` : ''}`
                  : result.status === 'error'
                    ? `Error${result.detail ? ` - ${result.detail}` : ''}`
                    : result.status === 'skipped'
                      ? 'Paused'
                      : 'Not synced yet';
                return (
                  <span key={source} className={result.status === 'error' ? 'text-[var(--bad)]' : result.status === 'ok' ? 'text-[var(--ok)]' : ''}>
                    {HOURLY_SYNC_SOURCE_LABELS[source]}: {label}
                  </span>
                );
              })}
            </div>
            {hourlySync.lastSummary && (
              <p className="text-[8.5px] text-[var(--muted)]">{hourlySync.lastSummary}</p>
            )}
          </div>
        )}
        {!wikiPage && !wikiBusy && wikiHits.length === 0 && wikiQuery.trim().length < 2 && interestWiki?.articles?.length > 0 && (
          <Section
            title={`Picked for Your Interests (${interestWiki.articles.length})`}
            right={online ? (
              <button
                type="button"
                onClick={() => void fetchInterestWikiArticles(5)}
                className="text-[9px] font-bold text-[var(--accent-2)]"
              >
                Refresh picks
              </button>
            ) : <span className="text-[8.5px] text-[var(--muted)]">Cached offline</span>}
          >
            <div className="space-y-1.5" data-testid="interest-wiki-picks">
              {interestWiki.articles.map(item => (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => void openInterestWiki(item)}
                  className="bento bento-tile flex w-full items-start gap-2.5 p-2.5 text-left"
                >
                  {item.thumb ? (
                    <img
                      src={item.thumb}
                      alt=""
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="h-14 w-14 shrink-0 rounded-lg border border-white/10 object-cover"
                      onError={e => { e.currentTarget.style.display = 'none'; }}
                    />
                  ) : (
                    <span className="grad grid h-14 w-14 shrink-0 place-items-center rounded-lg text-white">
                      <BookOpen size={18} />
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded bg-[color-mix(in_srgb,var(--accent-2)_14%,transparent)] px-1.5 py-0.5 text-[8px] font-bold text-[var(--accent-2)]">
                        {item.topicLabel}
                      </span>
                      <span className="truncate text-[8px] text-[var(--muted)]">{item.reason}</span>
                    </span>
                    <span className="mt-0.5 block truncate text-[12px] font-bold">{item.title}</span>
                    <span className="mt-0.5 line-clamp-2 block text-[9.5px] leading-snug text-[var(--muted)]">{item.extract}</span>
                  </span>
                </button>
              ))}
            </div>
          </Section>
        )}
        {!wikiPage && !wikiBusy && wikiHits.length === 0 && wikiQuery.trim().length < 2 && (discovery?.featured || (discovery?.onThisDay.length ?? 0) > 0) && (
          <Section title="Discover today · Wikipedia" right={<span className="text-[8px] text-[var(--muted)]">{discoveryBusy ? 'Updating…' : 'Live feed'}</span>}>
            {discovery?.featured && (
              <button type="button" onClick={() => openDiscovery(discovery.featured!.title)} className="bento bento-tile mb-2 block w-full overflow-hidden p-3 text-left">
                <span className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[.07em] text-[var(--accent-2)]"><Sparkles size={11} /> Featured article</span>
                {discovery.featured.thumb && (
                  <img
                    src={discovery.featured.thumb}
                    alt=""
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="mt-2 h-32 w-full rounded-lg object-cover"
                    onError={e => { e.currentTarget.style.display = 'none'; }}
                  />
                )}
                <span className="mt-1 block text-[13.5px] font-bold">{discovery.featured.title}</span>
                {discovery.featured.description && <span className="mt-0.5 block text-[9px] text-[var(--muted)]">{discovery.featured.description}</span>}
                <span className="mt-1.5 block line-clamp-3 text-[9.5px] leading-relaxed text-[var(--muted)]">{discovery.featured.extract}</span>
              </button>
            )}
            {(discovery?.onThisDay.length ?? 0) > 0 && (
              <div className="bento divide-y divide-white/[.05]">
                {discovery!.onThisDay.slice(0, 4).map((ev, i) => ev.title ? (
                  <button key={`${ev.year ?? 'y'}-${i}`} type="button" onClick={() => openDiscovery(ev.title!)} className="flex w-full items-start gap-2 px-3 py-2 text-left hover:bg-white/[.03]">
                    <span className="w-9 shrink-0 text-[9px] font-bold text-[var(--accent-2)] tabular">{ev.year ?? '•'}</span>
                    <span className="min-w-0 text-[9.5px] leading-snug">{ev.text}</span>
                  </button>
                ) : (
                  <div key={`${ev.year ?? 'y'}-${i}`} className="flex items-start gap-2 px-3 py-2">
                    <span className="w-9 shrink-0 text-[9px] font-bold text-[var(--accent-2)] tabular">{ev.year ?? '•'}</span>
                    <span className="min-w-0 text-[9.5px] leading-snug">{ev.text}</span>
                  </div>
                ))}
              </div>
            )}
          </Section>
        )}
        {wikiPage ? <article className="bento p-3.5" dir={wikiLang === 'ur' ? 'rtl' : 'ltr'}>
          <button onClick={() => setWikiPage(null)} className="mb-2 text-[9.5px] font-semibold text-[var(--accent-2)]">← Back to results</button>
          <h2 className="text-[16px] font-bold">{wikiPage.title}</h2>
          {wikiPage.description && <p className="mb-2 mt-1 text-[10px] text-[var(--muted)]">{wikiPage.description}</p>}
          <p className="whitespace-pre-line text-[11px] leading-relaxed">{wikiPage.text.slice(0, 10000)}{wikiPage.text.length > 10000 ? '…' : ''}</p>
          <a className="mt-3 inline-flex min-h-9 items-center gap-1 text-[10px] font-semibold text-[var(--accent-2)]" href={wikiPage.url} target="_blank" rel="noreferrer noopener" onClick={e => { e.preventDefault(); void openExternalUrl(wikiPage.url); }}>Read and check citations on Wikipedia <ExternalLink size={12} /></a>
          <p className="mt-1 text-[8.5px] text-[var(--muted)]">Wikipedia content is available under CC BY-SA; this short display is for discovery.</p>
        </article> : <div className="space-y-2">
          {wikiBusy && (
            <p className="bento flex items-center gap-2 px-3 py-2 text-[10.5px] text-[var(--muted)]">
              <RefreshCw size={12} className="spin text-[var(--accent-2)]" />
              <span>Searching Wikipedia…</span>
            </p>
          )}
          {wikiHistory.length > 0 && (
            <Section
              title="Searched Before"
              right={
                <button
                  type="button"
                  onClick={() => setWikiHistory(clearWikiHistory())}
                  className="flex items-center gap-1 text-[9px] font-bold text-[var(--muted)] hover:text-[var(--bad)]"
                >
                  <Trash2 size={10} /> Clear
                </button>
              }
            >
              <div className="flex flex-wrap gap-1.5">
                {wikiHistory.slice(0, 10).map(item => (
                  <div
                    key={item.query}
                    className="bento inline-flex items-center overflow-hidden rounded-full border border-white/10"
                  >
                    <button
                      type="button"
                      onClick={() => (item.title ? void openWiki(item.title) : void searchWiki(item.query))}
                      className="flex items-center gap-1 px-2.5 py-1 text-[10px] font-semibold hover:text-[var(--accent-2)]"
                    >
                      <History size={10} className="text-[var(--accent-2)]" />
                      <span>{item.title || item.query}</span>
                    </button>
                    <button
                      type="button"
                      aria-label={`Remove ${item.title || item.query} from history`}
                      onClick={() => setWikiHistory(removeWikiHistory(item.query))}
                      className="grid h-6 w-6 place-items-center border-l border-white/10 text-[var(--muted)] hover:text-[var(--bad)]"
                    >
                      <X size={10} />
                    </button>
                  </div>
                ))}
              </div>
            </Section>
          )}
          {wikiHits.map(hit => <button key={hit.pageid} onClick={() => void openWiki(hit.title)} className="bento bento-tile w-full p-3 text-left">
            <span className="flex items-center gap-1.5 text-[11.5px] font-bold"><BookOpen size={13} className="text-[var(--accent-2)]" />{hit.title}</span>
            <span className="mt-1 block line-clamp-2 text-[9.5px] leading-relaxed text-[var(--muted)]">{hit.snippet || `${hit.words.toLocaleString()} words`}</span>
          </button>)}
          <Section title="What You May Like · From Stored Data">
            <div className="grid grid-cols-2 gap-1.5">
              {wikiSuggestions.map(s => (
                <button
                  key={`${s.source}-${s.topic}`}
                  type="button"
                  onClick={() => void searchWiki(s.topic)}
                  className="bento bento-tile flex flex-col items-start gap-1 p-2.5 text-left"
                >
                  <span className="inline-flex items-center gap-1 rounded bg-[color-mix(in_srgb,var(--accent-2)_14%,transparent)] px-1.5 py-0.5 text-[7.5px] font-bold text-[var(--accent-2)]">
                    <Sparkles size={8} /> {s.reason}
                  </span>
                  <span className="line-clamp-1 w-full text-[11px] font-bold">{s.topic}</span>
                  <span className="line-clamp-2 text-[8.5px] leading-snug text-[var(--muted)]">{s.sub}</span>
                </button>
              ))}
            </div>
          </Section>
          {wikiHits.length === 0 && !wikiBusy && <Empty icon={<BookOpen size={20} />} title="Explore any suggestion above or search" body="Tap any suggestion from your study history & interests, or search Wikipedia directly." />}
        </div>}
      </>}
    </ModuleShell>
  );
}
