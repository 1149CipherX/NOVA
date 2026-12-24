// ─────────────────────────────────────────────────────────────────────────────
// NOVA ✦ · NETWORK LAYER — the ONLY file in the app that calls fetch().
// Network access is limited to these clearly labeled features:
//   1. Wikipedia search, plain-text articles, featured article & On this day.
//   2. World Desk live weather (current + hourly + 5-day + air quality) and
//      international headlines at app startup.
//   3. Live Earth USGS earthquakes, ISS orbit & NOAA planetary K-index.
// Other NOVA modules remain offline/local. All feeds are keyless and CORS-open
// (origin=* / Access-Control-Allow-Origin) for WebView. To add another language,
// append to WIKI_LANGS — search, articles and RTL reading adapt automatically.
// ─────────────────────────────────────────────────────────────────────────────

import { lsGet, lsSet } from './storage';
import { getCurrentPositionNative } from './androidBridge';
import { INTEREST_TOPICS, getInterestSnapshot, type InterestTopicId } from './interestEngine';
import { isOnlineNow, netJson, netRequest } from './netClient';
import { computeWikiSuggestions } from './wikiSuggestions';

// ── Wikipedia (World Desk) ───────────────────────────────────────────────────
export const WIKI_LANGS = [
  { code: 'en', label: 'English' },
  { code: 'ur', label: 'اردو' },
  { code: 'simple', label: 'Simple' },
];

export interface WikiHit { pageid: number; title: string; snippet: string; words: number; updated: string }
export interface WikiArticle { title: string; text: string; url: string; description?: string; thumb?: string; truncated: boolean }

const stripTags = (html: string): string => {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return (doc.body.textContent ?? '').trim();
};

/** Full-text search. Throws on network/HTTP failure; respects AbortSignal. */
export async function wikiSearch(lang: string, query: string, signal?: AbortSignal): Promise<WikiHit[]> {
  const url = `https://${lang}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&srlimit=12&srprop=snippet%7Cwordcount%7Ctimestamp&format=json&origin=*`;
  const res = await netJson<{ query?: { search?: { pageid: number; title: string; snippet?: string; wordcount?: number; timestamp?: string }[] } }>({
    providerId: 'wikipedia',
    url,
    timeoutMs: 10000,
    signal,
  });
  if (!res.ok) throw new Error(res.error.message);
  return (res.data.query?.search ?? []).map(r => ({
    pageid: r.pageid,
    title: r.title,
    snippet: stripTags(r.snippet ?? ''),
    words: r.wordcount ?? 0,
    updated: (r.timestamp ?? '').slice(0, 10),
  }));
}

/** Plain-text article extract (+ optional lead image/description, best-effort). */
export async function wikiArticle(lang: string, title: string, signal?: AbortSignal): Promise<WikiArticle> {
  const api = `https://${lang}.wikipedia.org/w/api.php?action=query&prop=extracts&explaintext=1&redirects=1&titles=${encodeURIComponent(title)}&format=json&origin=*`;
  const res = await netJson<{ query?: { pages?: Record<string, { title?: string; extract?: string }> } }>({
    providerId: 'wikipedia',
    url: api,
    timeoutMs: 12000,
    signal,
  });
  if (!res.ok) throw new Error(res.error.message);
  const page = Object.values(res.data.query?.pages ?? {})[0];
  let text = (page?.extract ?? '').trim();
  if (!text) throw new Error('This page has no readable text extract.');
  const truncated = text.length > 200000;
  if (truncated) text = text.slice(0, 200000);
  const realTitle = page?.title ?? title;
  let description: string | undefined;
  let thumb: string | undefined;
  const s = await netJson<{ description?: string; thumbnail?: { source?: string } }>({
    providerId: 'wikipedia',
    url: `https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(realTitle)}`,
    timeoutMs: 7000,
    signal,
  });
  if (s.ok) {
    description = s.data.description;
    thumb = s.data.thumbnail?.source;
  }
  return {
    title: realTitle, text, truncated, description, thumb,
    url: `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(realTitle.replace(/ /g, '_'))}`,
  };
}

/** One random article title (the "Surprise me" button). */
export async function wikiRandomTitle(lang: string, signal?: AbortSignal): Promise<string> {
  const res = await netJson<{ title?: string }>({
    providerId: 'wikipedia',
    url: `https://${lang}.wikipedia.org/api/rest_v1/page/random/summary`,
    timeoutMs: 8000,
    signal,
  });
  if (!res.ok) throw new Error(res.error.message);
  if (!res.data.title) throw new Error('No random article returned.');
  return res.data.title;
}

// ── Wikipedia Discover today (featured article + On this day) ────────────────
export interface WikiDiscovery {
  date: string; // local YYYY-MM-DD
  fetchedAt: string;
  featured?: { title: string; description?: string; extract: string; thumb?: string; url: string };
  onThisDay: { year?: number; text: string; title?: string; url?: string }[];
}

export function localDayKey(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function getWikiDiscoveryCache(): WikiDiscovery | null {
  const cached = lsGet<WikiDiscovery | null>('nova_wiki_today', null);
  if (!cached || typeof cached !== 'object' || cached.date !== localDayKey()) return null;
  return cached;
}

/** Daily Wikimedia featured article + selected On-this-day events (English feed API). */
export async function fetchWikiDiscovery(signal?: AbortSignal): Promise<WikiDiscovery> {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(Math.max(1, now.getDate())).padStart(2, '0');
  const [featRes, otdRes] = await Promise.all([
    netJson<{ tfa?: { title?: string; description?: string; extract?: string; thumbnail?: { source?: string }; content_urls?: { desktop?: { page?: string } } } }>({
      providerId: 'wikipedia',
      url: `https://en.wikipedia.org/api/rest_v1/feed/featured/${y}/${m}/${d}`,
      timeoutMs: 9000,
      signal,
    }),
    netJson<{ events?: { year?: number; text?: string; pages?: { title?: string; content_urls?: { desktop?: { page?: string } } }[] }[] }>({
      providerId: 'wikipedia',
      url: `https://en.wikipedia.org/api/rest_v1/feed/onthisday/events/${m}/${d}`,
      timeoutMs: 9000,
      signal,
    }),
  ]);
  const out: WikiDiscovery = { date: localDayKey(now), fetchedAt: now.toISOString(), onThisDay: [] };
  const tfa = featRes.ok ? featRes.data?.tfa : undefined;
  if (tfa?.title && tfa.extract) {
    out.featured = {
      title: stripTags(tfa.title.replace(/_/g, ' ')),
      description: tfa.description ? stripTags(tfa.description) : undefined,
      extract: stripTags(tfa.extract).slice(0, 420),
      thumb: tfa.thumbnail?.source,
      url: tfa.content_urls?.desktop?.page ?? `https://en.wikipedia.org/wiki/${encodeURIComponent(tfa.title)}`,
    };
  }
  if (otdRes.ok && Array.isArray(otdRes.data?.events)) {
    out.onThisDay = otdRes.data.events.slice(0, 6).map(ev => {
      const page = ev.pages?.[0];
      return {
        year: typeof ev.year === 'number' ? ev.year : undefined,
        text: stripTags(ev.text ?? ''),
        title: page?.title ? page.title.replace(/_/g, ' ') : undefined,
        url: page?.content_urls?.desktop?.page,
      };
    }).filter(ev => ev.text);
  }
  if (!out.featured && !out.onThisDay.length) {
    if (!featRes.ok) throw new Error(featRes.error.message);
    if (!otdRes.ok) throw new Error(otdRes.error.message);
    throw new Error('Wikipedia discovery feed is unavailable right now.');
  }
  lsSet('nova_wiki_today', out);
  return out;
}

// ── Personalized Interest Wikipedia Articles (Hourly Sync + Offline Cache) ───
export const INTEREST_WIKI_KEY = 'nova_interest_wiki';

export interface InterestWikiArticle {
  title: string;
  description?: string;
  extract: string;
  thumb?: string;
  url: string;
  topicId: InterestTopicId | 'general';
  topicLabel: string;
  reason: string;
  fetchedAt: string;
}

export interface InterestWikiCache {
  updatedAt: string;
  articles: InterestWikiArticle[];
}

const INTEREST_NEWS_QUERY_MAP: Record<InterestTopicId, string> = {
  computing: 'computer science AI programming',
  physics: 'physics space astronomy discovery',
  math: 'mathematics research science',
  world: 'world affairs geopolitics',
  languages: 'literature languages books',
  cyber: 'cybersecurity privacy technology',
  faith: 'islamic history philosophy',
};

export function getInterestWikiCache(): InterestWikiCache {
  const raw = lsGet<Partial<InterestWikiCache> | null>(INTEREST_WIKI_KEY, null);
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.articles)) {
    return { updatedAt: '', articles: [] };
  }
  return {
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : '',
    articles: raw.articles.filter(
      (a): a is InterestWikiArticle =>
        !!a && typeof a === 'object' && typeof a.title === 'string' && typeof a.extract === 'string',
    ),
  };
}

/** Fetches concise Wikipedia summaries tailored to the user's top tracked interests and rotates across hours. */
export async function fetchInterestWikiArticles(limit = 5, signal?: AbortSignal): Promise<InterestWikiArticle[]> {
  const snap = getInterestSnapshot();
  const rankedIds = snap.ranked.map(r => r.id);
  const topIds: InterestTopicId[] = rankedIds.length > 0
    ? rankedIds.slice(0, 4)
    : ['computing', 'physics', 'world', 'math'];
  const suggestions = computeWikiSuggestions(16);

  // Pull keyword-based search candidates too if user saved custom keywords
  const candidateTitles: { title: string; topicId: InterestTopicId | 'general'; topicLabel: string; reason: string }[] = [];
  const seen = new Set<string>();
  const addCandidate = (title: string, topicId: InterestTopicId | 'general', topicLabel: string, reason: string) => {
    const clean = title.trim();
    const key = clean.toLowerCase();
    if (!clean || seen.has(key)) return;
    seen.add(key);
    candidateTitles.push({ title: clean, topicId, topicLabel, reason });
  };

  // Hourly seed shifts starting offset so each hour brings fresh interest articles
  const hourBucket = Math.floor(Date.now() / 3_600_000);
  if (suggestions.length) {
    const rot = hourBucket % suggestions.length;
    const rotated = [...suggestions.slice(rot), ...suggestions.slice(0, rot)];
    for (const s of rotated) {
      const matchedTopic = INTEREST_TOPICS.find(t => s.reason.toLowerCase().includes(t.short.toLowerCase()) || t.keywords.test(s.topic) || t.keywords.test(s.sub));
      addCandidate(s.topic, matchedTopic?.id ?? topIds[0], matchedTopic?.label ?? 'For Your Interests', s.reason);
    }
  }

  for (const tid of topIds) {
    const meta = INTEREST_TOPICS.find(t => t.id === tid);
    if (!meta) continue;
    const searchRes = await wikiSearch('en', INTEREST_NEWS_QUERY_MAP[tid] || meta.short, signal).catch(() => []);
    if (searchRes.length) {
      const pick = searchRes[hourBucket % Math.min(4, searchRes.length)];
      if (pick?.title) {
        addCandidate(pick.title, tid, meta.label, `Matches your interest: ${meta.label}`);
      }
    }
  }

  const chosen = candidateTitles.slice(0, Math.max(limit, 4));
  const settled = await Promise.allSettled(
    chosen.map(async c => {
      const res = await netJson<{
        title?: string;
        description?: string;
        extract?: string;
        thumbnail?: { source?: string };
        content_urls?: { desktop?: { page?: string } };
      }>({
        providerId: 'wikipedia',
        url: `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(c.title.replace(/ /g, '_'))}`,
        timeoutMs: 8000,
        signal,
      });
      if (!res.ok || !res.data?.extract) return null;
      return {
        title: res.data.title || c.title,
        description: res.data.description,
        extract: res.data.extract.trim().slice(0, 700),
        thumb: res.data.thumbnail?.source,
        url: res.data.content_urls?.desktop?.page || `https://en.wikipedia.org/wiki/${encodeURIComponent(c.title.replace(/ /g, '_'))}`,
        topicId: c.topicId,
        topicLabel: c.topicLabel,
        reason: c.reason,
        fetchedAt: new Date().toISOString(),
      } satisfies InterestWikiArticle;
    }),
  );

  const out: InterestWikiArticle[] = [];
  for (const item of settled) {
    if (item.status === 'fulfilled' && item.value) out.push(item.value);
    if (out.length >= limit) break;
  }
  if (!out.length) throw new Error('Interest Wikipedia articles could not be refreshed right now.');
  lsSet(INTEREST_WIKI_KEY, { updatedAt: new Date().toISOString(), articles: out });
  return out;
}

// ── World Desk: current weather + international headlines ────────────────────
// Open-Meteo is keyless; international headlines are parsed from public RSS
// feeds through rss2json. GPS coordinates are only sent to Open-Meteo for the
// requested forecast; they are never saved to storage.
export interface WeatherAir {
  aqi?: number; pm25?: number; pm10?: number; ozone?: number; category?: string;
}
export interface WeatherHour { time: string; temp: number; code: number; rain: number }
export interface WeatherDay { date: string; code: number; high: number; low: number; rain: number }

export interface LiveWeather {
  id: string; city: string; country: string; temperature: number; feelsLike: number;
  humidity: number; windKph: number; code: number; observedAt: string; isGps?: boolean; latitude?: number; longitude?: number;
  highC?: number; lowC?: number; rainChance?: number; sunrise?: string; sunset?: string;
  windDir?: number; gustKph?: number; pressure?: number; cloud?: number;
  air?: WeatherAir; hourly?: WeatherHour[]; daily?: WeatherDay[];
}
export interface WorldHeadline { title: string; url: string; source: string; country?: string; publishedAt?: string; excerpt?: string }

export function aqiCategory(aqi: number): string {
  if (aqi <= 50) return 'Good';
  if (aqi <= 100) return 'Moderate';
  if (aqi <= 150) return 'Unhealthy (sensitive)';
  if (aqi <= 200) return 'Unhealthy';
  if (aqi <= 300) return 'Very unhealthy';
  return 'Hazardous';
}

export type TempUnit = 'c' | 'f';

/** Countries whose everyday forecasts read in Fahrenheit; everywhere else defaults to Celsius. */
const FAHRENHEIT_COUNTRIES = /^(united states( of america)?|liberia|myanmar|bahamas|belize|cayman islands|palau|micronesia|marshall islands)$/i;

export function defaultWeatherUnit(country?: string): TempUnit {
  return country && FAHRENHEIT_COUNTRIES.test(country.trim()) ? 'f' : 'c';
}

/** Stored user choice wins; otherwise derive the unit from the place's country. */
export function resolvedWeatherUnit(pref: string | null | undefined, country?: string): TempUnit {
  return pref === 'c' || pref === 'f' ? pref : defaultWeatherUnit(country);
}

export function convertTemp(celsius: number, unit: TempUnit): number {
  if (!Number.isFinite(celsius)) return 0;
  return unit === 'f' ? Math.round(celsius * 9 / 5 + 32) : Math.round(celsius);
}

export function formatTemp(celsius: number | undefined, unit: TempUnit): string {
  if (typeof celsius !== 'number' || !Number.isFinite(celsius)) return '';
  return `${convertTemp(celsius, unit)}°`;
}

export function weatherConditionLabel(code: number): string {
  if (code === 0) return 'Clear sky';
  if (code === 1 || code === 2) return 'Mostly clear';
  if (code === 3) return 'Overcast';
  if (code === 45 || code === 48) return 'Fog';
  if ([51, 53, 55, 56, 57].includes(code)) return 'Drizzle';
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return 'Rain';
  if ([71, 73, 75, 77, 85, 86].includes(code)) return 'Snow';
  if ([95, 96, 99].includes(code)) return 'Thunderstorm';
  return 'Current conditions';
}

export interface SevereWeatherAlert {
  id: 'storm' | 'gusts' | 'wind' | 'rain' | 'air' | 'heat' | 'cold';
  tone: 'warn' | 'bad';
  label: string;
}

/** Flags notable forecast hazards from the cached Open-Meteo snapshot (no network). */
export function severeWeatherAlerts(place: LiveWeather): SevereWeatherAlert[] {
  const alerts: SevereWeatherAlert[] = [];
  const codes = [
    place.code,
    ...(place.hourly?.slice(0, 6).map(h => h.code) ?? []),
    ...(place.daily?.slice(0, 2).map(d => d.code) ?? []),
  ];
  if (codes.some(c => [95, 96, 99].includes(c))) {
    alerts.push({ id: 'storm', tone: 'bad', label: 'Thunderstorm' });
  }
  const gust = place.gustKph ?? 0;
  if (gust >= 75) alerts.push({ id: 'gusts', tone: 'bad', label: `Severe gusts ${Math.round(gust)} km/h` });
  else if (gust >= 50) alerts.push({ id: 'gusts', tone: 'warn', label: `Strong gusts ${Math.round(gust)} km/h` });
  else if (place.windKph >= 40) alerts.push({ id: 'wind', tone: 'warn', label: `Strong wind ${Math.round(place.windKph)} km/h` });
  const rain = Math.max(
    place.rainChance ?? 0,
    ...(place.daily?.slice(0, 2).map(d => d.rain) ?? []),
    ...(place.hourly?.slice(0, 6).map(h => h.rain) ?? []),
  );
  if (rain >= 70) alerts.push({ id: 'rain', tone: 'warn', label: `Rain likely ${Math.round(rain)}%` });
  const aqi = place.air?.aqi;
  if (typeof aqi === 'number') {
    if (aqi > 200) alerts.push({ id: 'air', tone: 'bad', label: `Very unhealthy air · AQI ${aqi}` });
    else if (aqi > 150) alerts.push({ id: 'air', tone: 'bad', label: `Unhealthy air · AQI ${aqi}` });
    else if (aqi > 100) alerts.push({ id: 'air', tone: 'warn', label: `Sensitive air · AQI ${aqi}` });
  }
  const high = place.highC ?? place.temperature;
  const low = place.lowC ?? place.temperature;
  if (high >= 40) alerts.push({ id: 'heat', tone: 'bad', label: 'Extreme heat' });
  else if (high >= 38) alerts.push({ id: 'heat', tone: 'warn', label: 'Heat advisory' });
  if (low <= -5) alerts.push({ id: 'cold', tone: 'bad', label: 'Freezing cold' });
  else if (low <= 0) alerts.push({ id: 'cold', tone: 'warn', label: 'Frost risk' });
  return alerts;
}

// ── Saved headlines ("Read later") ────────────────────────────────────────────
export interface SavedHeadline extends WorldHeadline { savedAt: string }

/** Plain-text excerpt bound shared by saved headlines and backup validation. */
export const MAX_HEADLINE_EXCERPT_CHARS = 300;

/** Converts feed HTML/entities into a bounded plain-text excerpt for offline reading. */
export function cleanHeadlineExcerpt(raw: string | undefined | null): string {
  if (typeof raw !== 'string') return '';
  let text = raw
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) => {
      const n = parseInt(hex, 16);
      return Number.isFinite(n) && n > 0 && n < 0x110000 ? String.fromCodePoint(n) : ' ';
    })
    .replace(/&#(\d+);/g, (_, code: string) => {
      const n = Number(code);
      return Number.isFinite(n) && n > 0 && n < 0x110000 ? String.fromCodePoint(n) : ' ';
    })
    .replace(/&quot;/gi, '"')
    .replace(/&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ')
    .trim();
  if (!text) return '';
  if (text.length > MAX_HEADLINE_EXCERPT_CHARS) text = `${text.slice(0, MAX_HEADLINE_EXCERPT_CHARS - 1).trimEnd()}…`;
  return text;
}

/** Returns the stored excerpt, or an honest offline note when a feed/legacy save had none. */
export function savedHeadlineExcerpt(item: Pick<WorldHeadline, 'excerpt' | 'source'>): string {
  const clean = cleanHeadlineExcerpt(item.excerpt);
  if (clean) return clean;
  const source = typeof item.source === 'string' ? item.source.trim().slice(0, 80) : '';
  return cleanHeadlineExcerpt(source
    ? `Saved from ${source}. The feed did not include a summary — open the original article when online for the full story.`
    : 'The feed did not include a summary — open the original article when online for the full story.');
}

const savedHeadlineKey = (item: Pick<WorldHeadline, 'url' | 'title'>): string => (item.url || item.title).trim();

export function getSavedHeadlines(): SavedHeadline[] {
  const raw = lsGet<SavedHeadline[]>('nova_world_saved_news', []);
  return Array.isArray(raw)
    ? raw.filter(item => item && typeof item.url === 'string' && typeof item.title === 'string')
    : [];
}

/** Adds or removes a headline from the on-device Saved list and returns the new list. */
export function toggleSavedHeadline(item: WorldHeadline): { saved: boolean; items: SavedHeadline[] } {
  const current = getSavedHeadlines();
  const key = savedHeadlineKey(item);
  const existing = current.some(entry => savedHeadlineKey(entry) === key);
  const entry: SavedHeadline = {
    title: item.title,
    url: item.url,
    source: item.source,
    ...(item.country ? { country: item.country } : {}),
    ...(item.publishedAt ? { publishedAt: item.publishedAt } : {}),
    excerpt: savedHeadlineExcerpt(item),
    savedAt: new Date().toISOString(),
  };
  const items = existing
    ? current.filter(entry => savedHeadlineKey(entry) !== key)
    : [entry, ...current].slice(0, 200);
  lsSet('nova_world_saved_news', items);
  return { saved: !existing, items };
}

/** Keep WebView requests finite; retry once only for network/timeout failures. */
async function fetchWithTimeout(url: string, timeoutMs = 10000): Promise<Response> {
  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    const res = await netRequest<Response>({
      providerId: 'open-meteo',
      url,
      timeoutMs,
    });
    if (res.ok) return res.data;
    lastError = new Error(res.error.message);
    if (attempt === 0 && isOnlineNow() && res.error.code !== 'aborted') continue;
    throw new Error(
      res.error.code === 'offline'
        ? 'You appear to be offline. Reconnect and tap Retry.'
        : res.error.code === 'timeout'
          ? 'Weather request timed out. Check your connection and tap Retry.'
          : 'Weather service could not be reached. Check your connection and tap Retry.',
    );
  }
  throw lastError;
}

const POPULAR_CITIES = [
  { id: 'city-islamabad', city: 'Islamabad', country: 'Pakistan', lat: 33.6844, lon: 73.0479 },
  { id: 'city-karachi', city: 'Karachi', country: 'Pakistan', lat: 24.8607, lon: 67.0011 },
  { id: 'city-lahore', city: 'Lahore', country: 'Pakistan', lat: 31.5204, lon: 74.358 },
  { id: 'city-london', city: 'London', country: 'United Kingdom', lat: 51.5072, lon: -0.1276 },
  { id: 'city-new-york', city: 'New York', country: 'United States', lat: 40.7128, lon: -74.006 },
  { id: 'city-tokyo', city: 'Tokyo', country: 'Japan', lat: 35.6762, lon: 139.6503 },
];

async function fetchAirQuality(lat: number, lon: number): Promise<WeatherAir | undefined> {
  try {
    const params = new URLSearchParams({
      latitude: String(lat), longitude: String(lon),
      current: 'pm2_5,pm10,us_aqi,ozone',
      timezone: 'auto',
    });
    const res = await fetchWithTimeout(`https://air-quality-api.open-meteo.com/v1/air-quality?${params}`, 6500);
    if (!res.ok) return undefined;
    const body = await res.json() as { current?: { pm2_5?: number; pm10?: number; us_aqi?: number; ozone?: number } };
    const c = body.current;
    if (!c || typeof c.us_aqi !== 'number' || !Number.isFinite(c.us_aqi)) return undefined;
    return {
      aqi: Math.round(c.us_aqi),
      pm25: typeof c.pm2_5 === 'number' ? Math.round(c.pm2_5 * 10) / 10 : undefined,
      pm10: typeof c.pm10 === 'number' ? Math.round(c.pm10 * 10) / 10 : undefined,
      ozone: typeof c.ozone === 'number' ? Math.round(c.ozone * 10) / 10 : undefined,
      category: aqiCategory(c.us_aqi),
    };
  } catch {
    return undefined;
  }
}

async function currentWeather(lat: number, lon: number, id: string, city: string, country: string, isGps = false): Promise<LiveWeather> {
  const params = new URLSearchParams({
    latitude: String(lat), longitude: String(lon),
    current: 'temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,wind_direction_10m,wind_gusts_10m,pressure_msl,cloud_cover',
    hourly: 'temperature_2m,weather_code,precipitation_probability',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset',
    forecast_days: '6',
    timezone: 'auto',
  });
  const [res, air] = await Promise.all([
    fetchWithTimeout(`https://api.open-meteo.com/v1/forecast?${params}`),
    fetchAirQuality(lat, lon),
  ]);
  if (!res.ok) throw new Error(`Weather service responded ${res.status}`);
  const body = await res.json() as {
    current?: { temperature_2m?: number; relative_humidity_2m?: number; apparent_temperature?: number; weather_code?: number; wind_speed_10m?: number; wind_direction_10m?: number; wind_gusts_10m?: number; pressure_msl?: number; cloud_cover?: number; time?: string };
    hourly?: { time?: string[]; temperature_2m?: (number | null)[]; weather_code?: (number | null)[]; precipitation_probability?: (number | null)[] };
    daily?: { time?: string[]; weather_code?: (number | null)[]; temperature_2m_max?: (number | null)[]; temperature_2m_min?: (number | null)[]; precipitation_probability_max?: (number | null)[]; sunrise?: string[]; sunset?: string[] };
  };
  const c = body.current;
  if (!c || typeof c.temperature_2m !== 'number') throw new Error('Weather service returned no current conditions.');
  const hourly: WeatherHour[] = [];
  const hTimes = body.hourly?.time ?? [];
  const hStart = Math.max(0, c.time ? hTimes.findIndex(t => t >= c.time!) : 0);
  for (let i = hStart; i < hTimes.length && hourly.length < 12; i++) {
    const temp = body.hourly?.temperature_2m?.[i];
    if (typeof temp !== 'number') continue;
    hourly.push({
      time: hTimes[i],
      temp: Math.round(temp * 10) / 10,
      code: body.hourly?.weather_code?.[i] ?? 0,
      rain: Math.round(body.hourly?.precipitation_probability?.[i] ?? 0),
    });
  }
  const daily: WeatherDay[] = [];
  const dTimes = body.daily?.time ?? [];
  for (let i = 0; i < dTimes.length && daily.length < 5; i++) {
    const high = body.daily?.temperature_2m_max?.[i];
    const low = body.daily?.temperature_2m_min?.[i];
    if (typeof high !== 'number' || typeof low !== 'number') continue;
    daily.push({
      date: dTimes[i],
      code: body.daily?.weather_code?.[i] ?? 0,
      high: Math.round(high * 10) / 10,
      low: Math.round(low * 10) / 10,
      rain: Math.round(body.daily?.precipitation_probability_max?.[i] ?? 0),
    });
  }
  return {
    id, city, country, temperature: c.temperature_2m, feelsLike: c.apparent_temperature ?? c.temperature_2m,
    humidity: c.relative_humidity_2m ?? 0, windKph: c.wind_speed_10m ?? 0,
    code: c.weather_code ?? 0, observedAt: c.time ?? new Date().toISOString(), ...(isGps ? { isGps: true } : { latitude: lat, longitude: lon }),
    highC: body.daily?.temperature_2m_max?.[0] ?? undefined, lowC: body.daily?.temperature_2m_min?.[0] ?? undefined,
    rainChance: body.daily?.precipitation_probability_max?.[0] ?? undefined, sunrise: body.daily?.sunrise?.[0], sunset: body.daily?.sunset?.[0],
    windDir: typeof c.wind_direction_10m === 'number' ? c.wind_direction_10m : undefined,
    gustKph: typeof c.wind_gusts_10m === 'number' ? c.wind_gusts_10m : undefined,
    pressure: typeof c.pressure_msl === 'number' ? c.pressure_msl : undefined,
    cloud: typeof c.cloud_cover === 'number' ? c.cloud_cover : undefined,
    ...(air ? { air } : {}),
    ...(hourly.length ? { hourly } : {}),
    ...(daily.length ? { daily } : {}),
  };
}

export async function fetchCityWeather(name: string): Promise<LiveWeather> {
  const query = name.trim();
  if (query.length < 2 || query.length > 80) throw new Error('Enter a city name between 2 and 80 characters.');
  const geo = await fetchWithTimeout(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=en&format=json`);
  if (!geo.ok) throw new Error(`City search responded ${geo.status}`);
  const result = (await geo.json() as { results?: { id?: number; name: string; country?: string; latitude: number; longitude: number }[] }).results?.[0];
  if (!result) throw new Error(`No city found for “${query}”.`);
  const safeId = `search-${result.id ?? query.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  return currentWeather(result.latitude, result.longitude, safeId, result.name, result.country ?? '');
}

export async function fetchGpsWeather(position: { coords: { latitude: number; longitude: number } }): Promise<LiveWeather> {
  return currentWeather(position.coords.latitude, position.coords.longitude, 'gps-nearby', 'Near you', 'GPS location', true);
}

/** Refresh a saved place without re-geocoding an ambiguous city name. GPS is requested afresh. */
export async function refreshWeather(place: LiveWeather): Promise<LiveWeather> {
  if (place.isGps) return requestGpsWeather();
  if (typeof place.latitude === 'number' && typeof place.longitude === 'number') {
    return currentWeather(place.latitude, place.longitude, place.id, place.city, place.country);
  }
  return fetchCityWeather(place.city);
}

async function fetchWikimediaFeaturedNews(): Promise<WorldHeadline[]> {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  const res = await netJson<{ news?: { story?: string; links?: { titles?: { normalized?: string }; content_urls?: { desktop?: { page?: string } } }[] }[] }>({
    providerId: 'wikipedia',
    url: `https://en.wikipedia.org/api/rest_v1/feed/featured/${y}/${m}/${d}`,
    timeoutMs: 9000,
  });
  if (!res.ok || !Array.isArray(res.data?.news)) return [];
  return res.data.news.flatMap(item => {
    const cleanTitle = stripTags(item.story ?? '').replace(/^<!--.*?-->\s*/g, '').trim();
    const link = item.links?.[0]?.content_urls?.desktop?.page;
    if (!cleanTitle || !link) return [];
    return [{ title: cleanTitle, url: link, source: 'Wikipedia In the News', publishedAt: now.toISOString() }];
  });
}

export async function fetchWorldHeadlines(): Promise<WorldHeadline[]> {
  const snap = getInterestSnapshot();
  const primaryInterestId: InterestTopicId = snap.ranked[0]?.id ?? 'computing';
  const primaryInterestMeta = INTEREST_TOPICS.find(t => t.id === primaryInterestId);
  const interestQuery = snap.profile.keywords?.[0] || INTEREST_NEWS_QUERY_MAP[primaryInterestId] || 'technology science';
  const interestLabel = primaryInterestMeta ? `For You · ${primaryInterestMeta.short}` : 'For You · Interests';
  const feeds = [
    { label: interestLabel, country: 'For You', url: `https://news.google.com/rss/search?q=${encodeURIComponent(interestQuery)}&hl=en-US&gl=US&ceid=US:en` },
    { label: 'Google News · World', country: 'Global', url: 'https://news.google.com/rss/search?q=world+news&hl=en-US&gl=US&ceid=US:en' },
    { label: 'BBC World', country: 'United Kingdom', url: 'https://feeds.bbci.co.uk/news/world/rss.xml' },
    { label: 'Deutsche Welle', country: 'Germany', url: 'https://rss.dw.com/rdf/rss-en-all' },
    { label: 'Al Jazeera', country: 'Middle East', url: 'https://www.aljazeera.com/xml/rss/all.xml' },
    { label: 'The Guardian World', country: 'United Kingdom', url: 'https://www.theguardian.com/world/rss' },
    { label: 'NPR World', country: 'United States', url: 'https://feeds.npr.org/1004/rss.xml' },
    { label: 'France 24 World', country: 'France', url: 'https://www.france24.com/en/world/rss' },
    { label: 'Dawn World', country: 'Pakistan', url: 'https://www.dawn.com/feeds/world' },
  ];
  const readFeed = async (feed: typeof feeds[number]): Promise<WorldHeadline[]> => {
    const bridge = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(feed.url)}`;
    const res = await netJson<{ status?: string; feed?: { title?: string }; items?: { title?: string; link?: string; author?: string; pubDate?: string; description?: string; content?: string; contentSnippet?: string }[] }>({
      providerId: 'rss2json-news',
      url: bridge,
      timeoutMs: 9000,
    });
    if (!res.ok) throw new Error(res.error.message);
    const body = res.data;
    if (body.status !== 'ok') throw new Error('News feed could not be parsed.');
    return (body.items ?? []).flatMap(item => {
      if (!item.title || !/^https?:\/\//i.test(item.link ?? '')) return [];
      const sourceMatch = /\s+-\s+([^\-]+)$/.exec(item.title);
      const title = sourceMatch ? item.title.slice(0, sourceMatch.index).trim() : item.title.trim();
      const excerpt = cleanHeadlineExcerpt(item.contentSnippet || item.description || item.content);
      return [{
        title,
        url: item.link!,
        source: item.author || sourceMatch?.[1]?.trim() || body.feed?.title || feed.label,
        country: feed.country,
        publishedAt: item.pubDate,
        ...(excerpt ? { excerpt } : {}),
      }];
    });
  };
  const batches = await Promise.allSettled(feeds.map(readFeed));
  const seen = new Set<string>();
  let headlines = batches.flatMap(result => result.status === 'fulfilled' ? result.value : [])
    .filter(item => { const key = item.title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim(); if (!key || seen.has(key)) return false; seen.add(key); return true; })
    .sort((a, b) => Date.parse(b.publishedAt ?? '') - Date.parse(a.publishedAt ?? ''));
  if (!headlines.length) {
    headlines = await fetchWikimediaFeaturedNews().catch(() => []);
  }
  if (!headlines.length) throw new Error('International news feeds are unavailable right now. Check your connection and try again.');
  return headlines.slice(0, 40);
}

let worldHeadlinesInFlight: Promise<WorldHeadline[]> | null = null;
export function refreshWorldHeadlines(): Promise<WorldHeadline[]> {
  if (worldHeadlinesInFlight) return worldHeadlinesInFlight;
  worldHeadlinesInFlight = (async () => {
    const items = await fetchWorldHeadlines();
    lsSet('nova_world_news', items);
    lsSet('nova_world_news_updated', new Date().toISOString());
    return items;
  })().finally(() => {
    worldHeadlinesInFlight = null;
  });
  return worldHeadlinesInFlight;
}

/** Refreshes the cached major-city weather snapshot and fails when no city could be updated. */
export async function refreshWorldWeather(): Promise<number> {
  const count = await fetchAndStorePopularWeather();
  if (count <= 0) throw new Error('Weather feeds are unavailable right now.');
  return count;
}

let popularWeatherInFlight: Promise<number> | null = null;
function fetchAndStorePopularWeather(): Promise<number> {
  if (popularWeatherInFlight) return popularWeatherInFlight;
  popularWeatherInFlight = (async () => {
    const outcomes = await Promise.allSettled(POPULAR_CITIES.map(c => currentWeather(c.lat, c.lon, c.id, c.city, c.country)));
    const settled = outcomes.flatMap(r => r.status === 'fulfilled' ? [r.value] : []);
    if (settled.length) {
      const prior = lsGet<LiveWeather[]>('nova_world_weather', []);
      lsSet('nova_world_weather', [...settled, ...prior.filter(w => w.isGps || w.id.startsWith('search-'))]);
    }
    return settled.length;
  })().finally(() => {
    popularWeatherInFlight = null;
  });
  return popularWeatherInFlight;
}

async function readGpsOnce(): Promise<LiveWeather | null> {
  try {
    const coords = await getCurrentPositionNative({ enableHighAccuracy: false, timeout: 9000, maximumAge: 15 * 60_000 });
    return await fetchGpsWeather({ coords });
  } catch {
    return null;
  }
}

let bootStarted = false;
export interface WorldDeskRefreshResult { newsRefreshed: boolean; weatherRefreshed: boolean }
let bootInFlight: Promise<WorldDeskRefreshResult> | null = null;
/** Fetches global headlines and major-city weather when online without latching offline failures. */
export function bootWorldDesk(force = false): Promise<WorldDeskRefreshResult> {
  if (!isOnlineNow()) return Promise.resolve({ newsRefreshed: false, weatherRefreshed: false });
  if (bootInFlight) return bootInFlight;
  if (bootStarted && !force) return Promise.resolve({ newsRefreshed: false, weatherRefreshed: false });
  bootStarted = true;
  bootInFlight = Promise.allSettled([
    refreshWorldHeadlines().catch(() => []),
    fetchAndStorePopularWeather(),
  ]).then(([newsOutcome, weatherOutcome]) => {
    const newsRefreshed = newsOutcome.status === 'fulfilled' && Array.isArray(newsOutcome.value) && newsOutcome.value.length > 0;
    const weatherRefreshed = weatherOutcome.status === 'fulfilled' && weatherOutcome.value > 0;
    const hasNews = newsRefreshed || lsGet<WorldHeadline[]>('nova_world_news', []).length > 0;
    const hasWeather = weatherRefreshed || lsGet<LiveWeather[]>('nova_world_weather', []).length > 0;
    if (!hasNews && !hasWeather) bootStarted = false;
    return { newsRefreshed, weatherRefreshed };
  }).finally(() => {
    bootInFlight = null;
  });

  // Avoid triggering a location permission prompt at startup. Reuse GPS only if
  // the user has already granted permission; the desk offers an explicit button.
  if (navigator.permissions?.query) {
    void navigator.permissions.query({ name: 'geolocation' }).then(permission => {
      if (permission.state !== 'granted') return;
      void readGpsOnce().then(w => {
        if (!w) return;
        const prior = lsGet<LiveWeather[]>('nova_world_weather', []);
        lsSet('nova_world_weather', [w, ...prior.filter(x => x.id !== w.id)]);
      });
    }).catch(() => undefined);
  }
  return bootInFlight;
}

export interface WebSearchResult {
  abstract?: string;
  abstractSource?: string;
  abstractUrl?: string;
  topics: { text: string; url: string }[];
  wiki: WikiHit[];
}

/** CORS-open live web & encyclopedia search safe inside WebView without X-Frame-Options blocks. */
export async function fetchWebSearchBrief(query: string, signal?: AbortSignal): Promise<WebSearchResult> {
  const clean = query.trim();
  const [ddgRes, wikiRes] = await Promise.allSettled([
    netJson<{
      AbstractText?: string;
      AbstractSource?: string;
      AbstractURL?: string;
      RelatedTopics?: { Text?: string; FirstURL?: string; Topics?: { Text?: string; FirstURL?: string }[] }[];
    }>({
      providerId: 'duckduckgo',
      url: `https://api.duckduckgo.com/?q=${encodeURIComponent(clean)}&format=json&no_redirect=1&no_html=1`,
      timeoutMs: 7000,
      signal,
    }),
    wikiSearch('en', clean, signal),
  ]);
  const ddg = ddgRes.status === 'fulfilled' && ddgRes.value.ok ? ddgRes.value.data : null;
  const topics: { text: string; url: string }[] = [];
  for (const t of ddg?.RelatedTopics ?? []) {
    if (t.Text && t.FirstURL) topics.push({ text: t.Text, url: t.FirstURL });
    if (Array.isArray(t.Topics)) {
      for (const sub of t.Topics) {
        if (sub.Text && sub.FirstURL) topics.push({ text: sub.Text, url: sub.FirstURL });
      }
    }
    if (topics.length >= 6) break;
  }
  const wiki = wikiRes.status === 'fulfilled' ? wikiRes.value.slice(0, 6) : [];
  if (!ddg?.AbstractText && !topics.length && !wiki.length && !isOnlineNow()) {
    throw new Error('Offline: web search requires an active internet connection.');
  }
  return {
    abstract: ddg?.AbstractText || undefined,
    abstractSource: ddg?.AbstractSource || undefined,
    abstractUrl: ddg?.AbstractURL || undefined,
    topics: topics.slice(0, 6),
    wiki,
  };
}

export interface LiveQuake { mag: number; place: string; time: number; depthKm?: number; url?: string }
export interface LiveEarthCache {
  fetchedAt: string;
  fetchedIso?: string;
  quakeCount24h?: number;
  topQuake?: { mag: number; place: string };
  quakes?: LiveQuake[];
  iss?: { lat: number; lon: number; altKm: number; velKmh: number; visibility: string };
  space?: { kp: number; label: string; timeTag?: string };
}

export function kpLabel(kp: number): string {
  if (kp < 4) return 'Quiet';
  if (kp < 5) return 'Unsettled';
  if (kp < 6) return 'Active';
  if (kp < 7) return 'G1 storm';
  if (kp < 8) return 'G2 storm';
  if (kp < 9) return 'G3+ storm';
  return 'Extreme storm';
}

/** Live USGS M2.5+ quakes (top 6 by magnitude), ISS orbit and NOAA Kp index. */
export async function fetchLiveEarth(signal?: AbortSignal): Promise<LiveEarthCache> {
  const [quakeRes, issRes, kpRes] = await Promise.all([
    netJson<{ features?: { properties?: { mag?: number; place?: string; time?: number; url?: string }; geometry?: { coordinates?: number[] } }[] }>({
      providerId: 'usgs-quakes',
      url: 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson',
      timeoutMs: 7000,
      signal,
    }),
    netJson<{ latitude?: number; longitude?: number; altitude?: number; velocity?: number; visibility?: string }>({
      providerId: 'wheretheiss',
      url: 'https://api.wheretheiss.at/v1/satellites/25544',
      timeoutMs: 7000,
      signal,
    }),
    netJson<(string | number)[] | { Kp?: number | string; time_tag?: string }[]>({
      providerId: 'noaa-swpc',
      url: 'https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json',
      timeoutMs: 7000,
      signal,
    }),
  ]);
  const next: LiveEarthCache = { fetchedAt: new Date().toLocaleTimeString(), fetchedIso: new Date().toISOString() };
  if (quakeRes.ok && Array.isArray(quakeRes.data?.features)) {
    const feats = quakeRes.data.features;
    next.quakeCount24h = feats.length;
    const parsed: LiveQuake[] = feats.flatMap(f => {
      const m = f.properties?.mag;
      if (typeof m !== 'number' || !Number.isFinite(m)) return [];
      const depth = f.geometry?.coordinates?.[2];
      return [{
        mag: Math.round(m * 10) / 10,
        place: f.properties?.place ?? 'Unknown region',
        time: f.properties?.time ?? 0,
        depthKm: typeof depth === 'number' ? Math.round(depth) : undefined,
        url: typeof f.properties?.url === 'string' && /^https:\/\//.test(f.properties.url) ? f.properties.url : undefined,
      }];
    }).sort((a, b) => b.mag - a.mag || b.time - a.time);
    if (parsed.length) {
      next.topQuake = { mag: parsed[0].mag, place: parsed[0].place };
      next.quakes = parsed.slice(0, 6);
    }
  }
  if (issRes.ok && typeof issRes.data?.latitude === 'number' && Number.isFinite(issRes.data.latitude)) {
    next.iss = {
      lat: Number(issRes.data.latitude.toFixed(2)),
      lon: Number((issRes.data.longitude ?? 0).toFixed(2)),
      altKm: Math.round(Number(issRes.data.altitude ?? 418)),
      velKmh: Math.round(Number(issRes.data.velocity ?? 27600)),
      visibility: String(issRes.data.visibility ?? 'unknown'),
    };
  }
  if (kpRes.ok && Array.isArray(kpRes.data) && kpRes.data.length > 0) {
    const rows = kpRes.data;
    const last: unknown = rows[rows.length - 1];
    let kp = NaN;
    let timeTag: string | undefined;
    if (Array.isArray(last)) {
      kp = Number(last[1]);
      timeTag = typeof last[0] === 'string' ? last[0] : undefined;
    } else if (last && typeof last === 'object') {
      const obj = last as { Kp?: unknown; kp?: unknown; time_tag?: unknown };
      kp = Number(obj.Kp ?? obj.kp);
      timeTag = typeof obj.time_tag === 'string' ? obj.time_tag : undefined;
    }
    if (Number.isFinite(kp)) {
      next.space = { kp: Math.round(kp * 10) / 10, label: kpLabel(kp), timeTag: timeTag ? timeTag.replace(' ', 'T').slice(0, 16) : undefined };
    }
  }
  if (next.quakeCount24h === undefined && !next.iss && !next.space) {
    const msg = (!quakeRes.ok && quakeRes.error.message) || (!issRes.ok && issRes.error.message) || 'Could not reach live feeds.';
    throw new Error(msg);
  }
  return next;
}

let earthBootStarted = false;
let earthBootInFlight: Promise<LiveEarthCache | null> | null = null;
/** Fetches USGS seismic summary, live ISS orbit & NOAA Kp into nova_live_earth_cache quietly at launch. */
export function bootLiveEarth(force = false): Promise<LiveEarthCache | null> {
  if (!isOnlineNow()) return Promise.resolve(lsGet<LiveEarthCache | null>('nova_live_earth_cache', null));
  if (earthBootInFlight) return earthBootInFlight;
  if (earthBootStarted && !force) return Promise.resolve(lsGet<LiveEarthCache | null>('nova_live_earth_cache', null));
  earthBootStarted = true;
  earthBootInFlight = fetchLiveEarth().then(next => {
    lsSet('nova_live_earth_cache', next);
    window.dispatchEvent(new CustomEvent('nova:live-earth', { detail: next }));
    return next;
  }).catch(() => {
    earthBootStarted = false;
    return null;
  }).finally(() => {
    earthBootInFlight = null;
  });
  return earthBootInFlight;
}

export async function requestGpsWeather(): Promise<LiveWeather> {
  const coords = await getCurrentPositionNative({ enableHighAccuracy: false, timeout: 12000, maximumAge: 15 * 60_000 });
  const weather = await fetchGpsWeather({ coords });
  const prior = lsGet<LiveWeather[]>('nova_world_weather', []);
  lsSet('nova_world_weather', [weather, ...prior.filter(x => x.id !== weather.id)]);
  return weather;
}
