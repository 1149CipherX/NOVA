// ─────────────────────────────────────────────────────────────────────────────
// NOVA ✦ · NETWORK LAYER — the ONLY file in the app that calls fetch().
// Network access is limited to these clearly labeled features:
//   1. Wikipedia search & plain-text articles (World Desk → Wikipedia).
//   2. World Desk current weather + international headlines at app startup.
// Other NOVA modules remain offline/local. Wikipedia's APIs are CORS-open
// (origin=*), return clean JSON, and need no key. To add another language,
// append to WIKI_LANGS — search, articles and RTL reading adapt automatically.
// ─────────────────────────────────────────────────────────────────────────────

import { lsGet, lsSet } from './storage';
import { getCurrentPositionNative } from './androidBridge';
import { isOnlineNow, netJson, netRequest } from './netClient';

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

// ── World Desk: current weather + international headlines ────────────────────
// Open-Meteo is keyless; international headlines are parsed from public RSS
// feeds through rss2json. GPS coordinates are only sent to Open-Meteo for the
// requested forecast; they are never saved to storage.
export interface LiveWeather {
  id: string; city: string; country: string; temperature: number; feelsLike: number;
  humidity: number; windKph: number; code: number; observedAt: string; isGps?: boolean; latitude?: number; longitude?: number;
  highC?: number; lowC?: number; rainChance?: number; sunrise?: string; sunset?: string;
}
export interface WorldHeadline { title: string; url: string; source: string; country?: string; publishedAt?: string }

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

async function currentWeather(lat: number, lon: number, id: string, city: string, country: string, isGps = false): Promise<LiveWeather> {
  const params = new URLSearchParams({
    latitude: String(lat), longitude: String(lon),
    current: 'temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m',
    daily: 'temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset',
    forecast_days: '1',
    timezone: 'auto',
  });
  const res = await fetchWithTimeout(`https://api.open-meteo.com/v1/forecast?${params}`);
  if (!res.ok) throw new Error(`Weather service responded ${res.status}`);
  const body = await res.json() as { current?: { temperature_2m?: number; relative_humidity_2m?: number; apparent_temperature?: number; weather_code?: number; wind_speed_10m?: number; time?: string }; daily?: { temperature_2m_max?: number[]; temperature_2m_min?: number[]; precipitation_probability_max?: number[]; sunrise?: string[]; sunset?: string[] } };
  const c = body.current;
  if (!c || typeof c.temperature_2m !== 'number') throw new Error('Weather service returned no current conditions.');
  return {
    id, city, country, temperature: c.temperature_2m, feelsLike: c.apparent_temperature ?? c.temperature_2m,
    humidity: c.relative_humidity_2m ?? 0, windKph: c.wind_speed_10m ?? 0,
    code: c.weather_code ?? 0, observedAt: c.time ?? new Date().toISOString(), ...(isGps ? { isGps: true } : { latitude: lat, longitude: lon }),
    highC: body.daily?.temperature_2m_max?.[0], lowC: body.daily?.temperature_2m_min?.[0],
    rainChance: body.daily?.precipitation_probability_max?.[0], sunrise: body.daily?.sunrise?.[0], sunset: body.daily?.sunset?.[0],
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
  const feeds = [
    { label: 'Google News · World', url: 'https://news.google.com/rss/search?q=world+news&hl=en-US&gl=US&ceid=US:en' },
    { label: 'Deutsche Welle', url: 'https://rss.dw.com/rdf/rss-en-all' },
    { label: 'BBC World', url: 'https://feeds.bbci.co.uk/news/world/rss.xml' },
  ];
  const readFeed = async (feed: typeof feeds[number]): Promise<WorldHeadline[]> => {
    const bridge = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(feed.url)}`;
    const res = await netJson<{ status?: string; feed?: { title?: string }; items?: { title?: string; link?: string; author?: string; pubDate?: string }[] }>({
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
      return [{ title, url: item.link!, source: item.author || sourceMatch?.[1]?.trim() || body.feed?.title || feed.label, publishedAt: item.pubDate }];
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
  return headlines.slice(0, 30);
}

export async function refreshWorldHeadlines(): Promise<WorldHeadline[]> {
  const items = await fetchWorldHeadlines();
  lsSet('nova_world_news', items);
  lsSet('nova_world_news_updated', new Date().toISOString());
  return items;
}

async function fetchAndStorePopularWeather(): Promise<void> {
  const outcomes = await Promise.allSettled(POPULAR_CITIES.map(c => currentWeather(c.lat, c.lon, c.id, c.city, c.country)));
  const settled = outcomes.flatMap(r => r.status === 'fulfilled' ? [r.value] : []);
  if (settled.length) {
    const prior = lsGet<LiveWeather[]>('nova_world_weather', []);
    lsSet('nova_world_weather', [...settled, ...prior.filter(w => w.isGps || w.id.startsWith('search-'))]);
  }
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
let bootInFlight: Promise<void> | null = null;
/** Fetches global headlines and major-city weather when online without latching offline failures. */
export function bootWorldDesk(force = false): Promise<void> {
  if (!isOnlineNow()) return Promise.resolve();
  if (bootInFlight) return bootInFlight;
  if (bootStarted && !force) return Promise.resolve();
  bootStarted = true;
  bootInFlight = Promise.allSettled([
    refreshWorldHeadlines().catch(() => []),
    fetchAndStorePopularWeather(),
  ]).then(([newsOutcome]) => {
    const hasNews = newsOutcome.status === 'fulfilled' && Array.isArray(newsOutcome.value) && newsOutcome.value.length > 0;
    const hasWeather = lsGet<LiveWeather[]>('nova_world_weather', []).length > 0;
    if (!hasNews && !hasWeather) bootStarted = false;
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

export interface LiveEarthCache {
  fetchedAt: string;
  quakeCount24h?: number;
  topQuake?: { mag: number; place: string };
  iss?: { lat: number; lon: number; altKm: number; velKmh: number; visibility: string };
}

let earthBootStarted = false;
let earthBootInFlight: Promise<LiveEarthCache | null> | null = null;
/** Fetches USGS 24h seismic summary & live ISS orbit into nova_live_earth_cache quietly at launch. */
export function bootLiveEarth(force = false): Promise<LiveEarthCache | null> {
  if (!isOnlineNow()) return Promise.resolve(lsGet<LiveEarthCache | null>('nova_live_earth_cache', null));
  if (earthBootInFlight) return earthBootInFlight;
  if (earthBootStarted && !force) return Promise.resolve(lsGet<LiveEarthCache | null>('nova_live_earth_cache', null));
  earthBootStarted = true;
  earthBootInFlight = Promise.all([
    netJson<{ features?: { properties?: { mag?: number; place?: string } }[] }>({
      providerId: 'usgs-quakes',
      url: 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson',
      timeoutMs: 7000,
    }),
    netJson<{ latitude?: number; longitude?: number; altitude?: number; velocity?: number; visibility?: string }>({
      providerId: 'wheretheiss',
      url: 'https://api.wheretheiss.at/v1/satellites/25544',
      timeoutMs: 7000,
    }),
  ]).then(([quakeRes, issRes]) => {
    const next: LiveEarthCache = { fetchedAt: new Date().toLocaleTimeString() };
    if (quakeRes.ok && Array.isArray(quakeRes.data?.features)) {
      const feats = quakeRes.data.features;
      next.quakeCount24h = feats.length;
      const strongest = feats.reduce<{ mag: number; place: string } | undefined>((best, f) => {
        const m = f.properties?.mag ?? 0;
        if (!best || m > best.mag) return { mag: m, place: f.properties?.place ?? 'Unknown region' };
        return best;
      }, undefined);
      if (strongest) next.topQuake = strongest;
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
    if (next.quakeCount24h !== undefined || next.iss) {
      lsSet('nova_live_earth_cache', next);
      window.dispatchEvent(new CustomEvent('nova:live-earth', { detail: next }));
      return next;
    }
    earthBootStarted = false;
    return null;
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
