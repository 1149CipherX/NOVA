// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · CENTRALIZED NETWORK CLIENT (`src/lib/netClient.ts`)
// Single entry-point for all optional online HTTP telemetry & lookup calls:
//   - Provider registry + external data disclosures
//   - Unified timeout, AbortController cancellation, and offline/HTTP error shape
//   - No silent background tracking, analytics, or unrequested uploads
// ═════════════════════════════════════════════════════════════════════════════
import { useEffect, useState } from 'react';
import { brandText } from './brand';
import { isPrivateHostUrl } from './net';

export const MAX_TEXT_RESPONSE_BYTES = 10 * 1024 * 1024;
export const MAX_MEDIA_DOWNLOAD_BYTES = 256 * 1024 * 1024;

export type NetProviderId =
  | 'wikipedia'
  | 'open-meteo'
  | 'rss2json-news'
  | 'usgs-quakes'
  | 'wheretheiss'
  | 'noaa-swpc'
  | 'ipify'
  | 'cloudflare-doh'
  | 'lan-http-probe'
  | 'youtube-oembed'
  | 'duckduckgo'
  | 'arroxy-api'
  | 'github-releases'
  | 'youtube-search'
  | 'archive-org'
  | 'alquran-cloud'
  | 'pc-connect-lan';

export interface NetProviderMeta {
  id: NetProviderId;
  label: string;
  host: string;
  dataSent: string;
  purpose: string;
}

export const NET_PROVIDERS: Record<NetProviderId, NetProviderMeta> = {
  wikipedia: {
    id: 'wikipedia',
    label: 'Wikipedia / Wikimedia REST API',
    host: '*.wikipedia.org',
    dataSent: 'Selected language code and your typed article search query/title.',
    purpose: 'Online reference search and plain-text encyclopedia reader in World Desk.',
  },
  'open-meteo': {
    id: 'open-meteo',
    label: 'Open-Meteo Weather, Air Quality & Geocoding',
    host: 'api.open-meteo.com / air-quality-api.open-meteo.com / geocoding-api.open-meteo.com',
    dataSent: brandText('City query or temporary GPS latitude/longitude (not stored remotely by NOVA).'),
    purpose: 'Current conditions, next-12-hour & 5-day forecast, air quality (AQI/PM2.5) and city lookup in World Desk.',
  },
  'rss2json-news': {
    id: 'rss2json-news',
    label: 'RSS2JSON News Bridge',
    host: 'api.rss2json.com',
    dataSent: 'Public RSS feed URLs (Google News World, BBC, DW, Al Jazeera, Guardian, NPR, France 24, Dawn).',
    purpose: 'Aggregated world headlines inside World Desk.',
  },
  'usgs-quakes': {
    id: 'usgs-quakes',
    label: 'USGS Earthquake Hazard Feed',
    host: 'earthquake.usgs.gov',
    dataSent: 'Standard HTTP GET request only (no personal or device data sent).',
    purpose: '24-hour M2.5+ earthquake count & peak magnitude in Live Earth.',
  },
  wheretheiss: {
    id: 'wheretheiss',
    label: 'WhereTheISS Orbital API',
    host: 'api.wheretheiss.at',
    dataSent: 'Standard HTTP GET for satellite 25544 only (no personal data sent).',
    purpose: 'Current International Space Station position & velocity in Live Earth.',
  },
  'noaa-swpc': {
    id: 'noaa-swpc',
    label: 'NOAA Space Weather Prediction Center',
    host: 'services.swpc.noaa.gov',
    dataSent: 'Standard HTTP GET for the public planetary K-index feed (no personal data sent).',
    purpose: 'Live geomagnetic Kp index & storm level in Live Earth.',
  },
  ipify: {
    id: 'ipify',
    label: 'ipify Public IP Check',
    host: 'api.ipify.org',
    dataSent: 'Connects directly so your public NAT IPv4/IPv6 address can be echoed back to you.',
    purpose: 'Displays your outward-facing public IP in Network Tools.',
  },
  'cloudflare-doh': {
    id: 'cloudflare-doh',
    label: 'Cloudflare DNS-over-HTTPS (DoH)',
    host: 'cloudflare-dns.com',
    dataSent: 'Sends only the domain name you type for an A-record lookup.',
    purpose: 'Live DNS A-record inspection in Network Tools.',
  },
  'lan-http-probe': {
    id: 'lan-http-probe',
    label: 'Local LAN HTTP Port 80 Probe',
    host: 'Local private subnet (192.168.x.x / 10.x.x.x)',
    dataSent: 'Local browser no-cors HTTP GET probe on port 80 inside your selected Wi-Fi subnet only.',
    purpose: 'Detects HTTP-serving routers/devices on your local LAN without leaving your Wi-Fi network.',
  },
  'youtube-oembed': {
    id: 'youtube-oembed',
    label: 'YouTube oEmbed Metadata Lookup',
    host: 'www.youtube.com',
    dataSent: 'The public video URL you pasted in Arroxy (to resolve title, creator, and thumbnail preview).',
    purpose: 'Displays video details and downloadable thumbnail preview in Arroxy.',
  },
  duckduckgo: {
    id: 'duckduckgo',
    label: 'DuckDuckGo Instant Answer API',
    host: 'api.duckduckgo.com',
    dataSent: 'The web search query you typed in Browser.',
    purpose: 'Provides CORS-open in-app instant web search results inside WebView without iframe frame blocks.',
  },
  'arroxy-api': {
    id: 'arroxy-api',
    label: 'Arroxy Configured Media / Extraction Endpoint',
    host: 'User-configured extractor or direct media host',
    dataSent: 'Only the pasted URL and format preference when you tap In-App Download.',
    purpose: brandText('Attempts in-app audio/video stream resolution or direct media download into NOVA.'),
  },
  'github-releases': {
    id: 'github-releases',
    label: 'GitHub Releases & Self-Update Feed',
    host: 'api.github.com / github.com / objects.githubusercontent.com / release-assets.githubusercontent.com',
    dataSent: 'Standard HTTPS GET request for public NOVA release metadata and update bundles (no user or device data sent).',
    purpose: brandText('Checks for newer NOVA releases and downloads user-approved Web OTA or APK updates from 1149CipherX/NOVA.'),
  },
  'youtube-search': {
    id: 'youtube-search',
    label: 'YouTube Search, Suggest & Public Feed',
    host: 'suggestqueries.google.com / www.youtube.com / user-configured Piped/Invidious host',
    dataSent: 'Only your typed video/music search query or selected playlist ID.',
    purpose: brandText('Searches public videos, songs, and playlist tracklists inside Media Player without requiring an API key.'),
  },
  'archive-org': {
    id: 'archive-org',
    label: 'Internet Archive Open Cinema & Public Domain Films',
    host: 'archive.org',
    dataSent: 'Only your movie search query or selected public-domain film identifier.',
    purpose: brandText('Streams and downloads legal public-domain / Creative Commons films, MP4 files, and official .torrent metadata in Open Cinema.'),
  },
  'alquran-cloud': {
    id: 'alquran-cloud',
    label: 'AlQuran Cloud Text, Translation & Audio',
    host: 'api.alquran.cloud / cdn.islamic.network',
    dataSent: 'Selected Surah number, translation edition, and audio reciter ID only.',
    purpose: brandText('Fetches full 114-Surah Arabic text, English/Urdu translations, transliteration, and audio recitation inside Quran & Islamic Studies.'),
  },
  'pc-connect-lan': {
    id: 'pc-connect-lan',
    label: 'PC Connect Local Wi-Fi Bridge',
    host: 'User-entered local Windows PC IP on your own Wi-Fi LAN',
    dataSent: 'Explicitly shared NOVA backup snapshots or study files between your phone and your own PC Connect host.',
    purpose: brandText('Syncs NOVA backups and study files directly with your own Windows PC Connect instance over local Wi-Fi.'),
  },
};

export interface NetError {
  providerId: NetProviderId;
  code: 'offline' | 'timeout' | 'aborted' | 'size-limit' | 'http' | 'network' | 'parse';
  status?: number;
  message: string;
}

export type NetResult<T> =
  | { ok: true; data: T; latencyMs: number; providerId: NetProviderId }
  | { ok: false; error: NetError; latencyMs: number; providerId: NetProviderId };

export interface NetRequestOptions<T = unknown> {
  providerId: NetProviderId;
  url: string;
  method?: 'GET' | 'POST' | 'HEAD';
  body?: BodyInit | null;
  timeoutMs?: number;
  maxBytes?: number;
  signal?: AbortSignal;
  headers?: Record<string, string>;
  mode?: RequestMode;
  cache?: RequestCache;
  allowOfflineProbe?: boolean;
  parse?: (res: Response, ctrl: AbortController) => Promise<T>;
}

export function isOnlineNow(): boolean {
  return typeof navigator === 'undefined' ? true : navigator.onLine !== false;
}

export function useOnlineStatus(): boolean {
  const [online, setOnline] = useState<boolean>(isOnlineNow);
  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);
  return online;
}

class ResponseSizeLimitError extends Error {
  limitBytes: number;
  constructor(limitBytes: number) {
    super(`Download stopped: response exceeded ${(limitBytes / (1024 * 1024)).toFixed(0)} MB safety limit.`);
    this.limitBytes = limitBytes;
  }
}

async function readStreamBytesWithLimit(
  res: Response,
  ctrl: AbortController,
  maxBytes: number,
  onProgress?: (receivedBytes: number, totalBytes: number | null) => void,
): Promise<{ chunks: Uint8Array[]; totalBytes: number; contentType: string }> {
  const hdrLen = Number(res.headers.get('content-length') || 0);
  const totalBytes = Number.isFinite(hdrLen) && hdrLen > 0 ? hdrLen : null;
  if (totalBytes !== null && totalBytes > maxBytes) {
    ctrl.abort();
    throw new ResponseSizeLimitError(maxBytes);
  }
  const contentType = res.headers.get('content-type') || 'application/octet-stream';
  if (!res.body) {
    const buf = new Uint8Array(await res.arrayBuffer());
    if (buf.byteLength > maxBytes) throw new ResponseSizeLimitError(maxBytes);
    onProgress?.(buf.byteLength, totalBytes ?? buf.byteLength);
    return { chunks: [buf], totalBytes: buf.byteLength, contentType };
  }
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let received = 0;
  try {
    while (true) {
      if (ctrl.signal.aborted) {
        await reader.cancel().catch(() => undefined);
        throw new DOMException('Aborted', 'AbortError');
      }
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        received += value.byteLength;
        if (received > maxBytes) {
          await reader.cancel().catch(() => undefined);
          ctrl.abort();
          throw new ResponseSizeLimitError(maxBytes);
        }
        chunks.push(value);
        onProgress?.(received, totalBytes);
      }
    }
  } catch (err) {
    await reader.cancel().catch(() => undefined);
    throw err;
  }
  return { chunks, totalBytes: received, contentType };
}

/** Executes a single bounded, cancellable fetch call routed through a declared NOVA provider. */
export async function netRequest<T = Response>(opts: NetRequestOptions<T>): Promise<NetResult<T>> {
  const { providerId, url, method = 'GET', body, timeoutMs = 8000, maxBytes = MAX_TEXT_RESPONSE_BYTES, signal, headers, mode, cache, allowOfflineProbe = false, parse } = opts;
  const started = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const provider = NET_PROVIDERS[providerId];

  if (providerId === 'lan-http-probe' && !isPrivateHostUrl(url)) {
    return {
      ok: false,
      providerId,
      latencyMs: 0,
      error: {
        providerId,
        code: 'network',
        message: 'Blocked: Local LAN HTTP Probe only accepts private/link-local subnet addresses.',
      },
    };
  }

  if (!allowOfflineProbe && !isOnlineNow()) {
    return {
      ok: false,
      providerId,
      latencyMs: 0,
      error: {
        providerId,
        code: 'offline',
        message: `Offline: ${provider.label} requires an active network connection.`,
      },
    };
  }

  const ctrl = new AbortController();
  let timedOut = false;
  let callerAborted = false;
  const onCallerAbort = () => {
    callerAborted = true;
    ctrl.abort();
  };
  if (signal) {
    if (signal.aborted) {
      return {
        ok: false,
        providerId,
        latencyMs: 0,
        error: { providerId, code: 'aborted', message: 'Request cancelled.' },
      };
    }
    signal.addEventListener('abort', onCallerAbort, { once: true });
  }
  const timer = globalThis.setTimeout(() => {
    timedOut = true;
    ctrl.abort();
  }, timeoutMs);

  try {
    const res = await fetch(url, { method, body, signal: ctrl.signal, headers, mode, cache });
    const latencyMs = Math.max(1, Math.round((typeof performance !== 'undefined' ? performance.now() : Date.now()) - started));
    if (mode !== 'no-cors' && !res.ok) {
      return {
        ok: false,
        providerId,
        latencyMs,
        error: {
          providerId,
          code: 'http',
          status: res.status,
          message: `${provider.label} responded HTTP ${res.status}.`,
        },
      };
    }
    let data: T;
    if (parse) {
      data = await parse(res, ctrl);
    } else if (mode !== 'no-cors' && res.body && maxBytes > 0) {
      // Drain headers-only calls cleanly unless returning raw Response was intended
      data = res as unknown as T;
    } else {
      data = res as unknown as T;
    }
    return { ok: true, providerId, data, latencyMs };
  } catch (err) {
    const latencyMs = Math.max(1, Math.round((typeof performance !== 'undefined' ? performance.now() : Date.now()) - started));
    if (err instanceof ResponseSizeLimitError) {
      return {
        ok: false,
        providerId,
        latencyMs,
        error: { providerId, code: 'size-limit', message: err.message },
      };
    }
    if (callerAborted) {
      return {
        ok: false,
        providerId,
        latencyMs,
        error: { providerId, code: 'aborted', message: 'Request cancelled by user.' },
      };
    }
    if (timedOut || (err instanceof DOMException && err.name === 'AbortError')) {
      return {
        ok: false,
        providerId,
        latencyMs,
        error: { providerId, code: 'timeout', message: `${provider.label} timed out after ${Math.round(timeoutMs / 1000)}s.` },
      };
    }
    return {
      ok: false,
      providerId,
      latencyMs,
      error: {
        providerId,
        code: isOnlineNow() ? 'network' : 'offline',
        message: isOnlineNow()
          ? `${provider.label} unreachable or blocked (${err instanceof Error ? err.message : 'network error'}).`
          : `Offline: ${provider.label} cannot be reached.`,
      },
    };
  } finally {
    globalThis.clearTimeout(timer);
    signal?.removeEventListener('abort', onCallerAbort);
  }
}

export async function netJson<T = unknown>(
  opts: Omit<NetRequestOptions<T>, 'parse'>,
): Promise<NetResult<T>> {
  const limit = opts.maxBytes ?? MAX_TEXT_RESPONSE_BYTES;
  return netRequest<T>({
    ...opts,
    parse: async (res, ctrl) => {
      const { chunks } = await readStreamBytesWithLimit(res, ctrl, limit);
      const total = chunks.reduce((s, c) => s + c.byteLength, 0);
      const merged = new Uint8Array(total);
      let off = 0;
      for (const c of chunks) { merged.set(c, off); off += c.byteLength; }
      return JSON.parse(new TextDecoder().decode(merged)) as T;
    },
  });
}

export async function netDownloadBlob(
  opts: Omit<NetRequestOptions<Blob>, 'parse'> & {
    onProgress?: (receivedBytes: number, totalBytes: number | null) => void;
  },
): Promise<NetResult<Blob>> {
  const limit = opts.maxBytes ?? MAX_MEDIA_DOWNLOAD_BYTES;
  return netRequest<Blob>({
    ...opts,
    maxBytes: limit,
    parse: async (res, ctrl) => {
      const { chunks, contentType } = await readStreamBytesWithLimit(res, ctrl, limit, opts.onProgress);
      return new Blob(chunks as BlobPart[], { type: contentType });
    },
  });
}
