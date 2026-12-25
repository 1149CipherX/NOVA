// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · ARROXY IN-APP STREAM & MEDIA RESOLVER (`src/lib/arroxyResolve.ts`)
// Resolves direct video/audio streams across:
//   1) Direct media files & extensionless CDN streams (MIME sniff + redirects)
//   2) Open HTML5 video pages (og:video, twitter:player:stream, <video>, <source>)
//   3) Multi-schema extractors: Cobalt v7/v10+, Piped, and Invidious APIs
//      (using native CORS-free proxy inside APK and netRequest in web browsers)
// Does NOT bypass anti-bot/CAPTCHA gates; surfaces explicit guidance when gated.
// ═════════════════════════════════════════════════════════════════════════════
import { getNovaNativeBridge } from './androidBridge';
import { netRequest } from './netClient';
import { lsGet, lsSet } from './storage';
import { getYtSearchHost } from './ytSearch';

export type MuxFamily = 'mp4-avc' | 'm4a-aac' | 'webm-vp9' | 'webm-opus' | 'other';

export interface ResolvedMediaStream {
  url: string;
  label: string;
  kind: 'video' | 'audio';
  ext: string;
  quality?: string;
  mime?: string;
  sizeText?: string;
  /** Adaptive-only video track that carries no audio; pair with a separate audio track or use yt-dlp to mux. */
  videoOnly?: boolean;
  /** Approximate bitrate in bits per second (used to pick the best mux companion). */
  bitrate?: number;
  /** Codec/container family used for native MP4 (H.264 + AAC) muxing eligibility. */
  muxFamily?: MuxFamily;
}

export interface ArroxyMuxPair {
  video: ResolvedMediaStream;
  audio: ResolvedMediaStream;
}

export interface ArroxyResolutionResult {
  ok: boolean;
  sourceKind: 'direct' | 'webpage' | 'youtube' | 'cobalt' | 'piped' | 'invidious' | 'none';
  title?: string;
  author?: string;
  thumb?: string;
  streams: ResolvedMediaStream[];
  note?: string;
  turnstileBlocked?: boolean;
  youtubeGated?: boolean;
  /** YouTube's own embedded player URL, offered as a no-bypass fallback when direct streams are gated. */
  officialEmbedUrl?: string;
}

export interface ArroxyHistoryEntry {
  id: string;
  filename: string;
  sourceUrl: string;
  fmt: string;
  size: number;
  dest: 'downloads' | 'player';
  at: string;
  trackId?: string;
}

export function parseYouTubeVideoId(raw: string): string | null {
  try {
    const u = new URL(raw.trim());
    const h = u.hostname.replace(/^www\./, '').toLowerCase();
    if (h === 'youtu.be') {
      const id = u.pathname.split('/').filter(Boolean)[0];
      return id && /^[A-Za-z0-9_-]{6,15}$/.test(id) ? id : null;
    }
    if (h === 'youtube.com' || h === 'm.youtube.com' || h === 'music.youtube.com') {
      const v = u.searchParams.get('v');
      if (v && /^[A-Za-z0-9_-]{6,15}$/.test(v)) return v;
      const parts = u.pathname.split('/').filter(Boolean);
      if (['shorts', 'embed', 'live'].includes(parts[0] ?? '') && parts[1]) return parts[1];
    }
  } catch { /* invalid URL */ }
  return null;
}

export const isDirectExtensionUrl = (raw: string) =>
  /\.(mp3|m4a|aac|wav|ogg|opus|flac|mp4|webm|mkv|mov|m4v)(\?|$|#)/i.test(raw.trim());

export function extFromMimeOrUrl(mime: string | undefined, url: string, fallbackKind: 'video' | 'audio'): string {
  const m = (mime || '').toLowerCase();
  if (m.includes('audio/mpeg') || m.includes('audio/mp3')) return 'mp3';
  if (m.includes('audio/mp4') || m.includes('audio/aac') || m.includes('audio/x-m4a')) return 'm4a';
  if (m.includes('audio/ogg')) return 'ogg';
  if (m.includes('audio/webm')) return 'webm';
  if (m.includes('audio/wav')) return 'wav';
  if (m.includes('audio/flac')) return 'flac';
  if (m.includes('video/webm')) return 'webm';
  if (m.includes('video/quicktime')) return 'mov';
  if (m.includes('video/x-matroska')) return 'mkv';
  if (m.includes('video/mp4')) return 'mp4';
  const pathMatch = url.split('?')[0].split('#')[0].match(/\.([a-z0-9]{2,5})$/i);
  if (pathMatch && /^(mp3|m4a|aac|wav|ogg|opus|flac|mp4|webm|mkv|mov|m4v)$/i.test(pathMatch[1])) {
    return pathMatch[1].toLowerCase();
  }
  return fallbackKind === 'audio' ? 'm4a' : 'mp4';
}

function fmtSizeShort(bytes?: number): string | undefined {
  if (!bytes || !Number.isFinite(bytes) || bytes <= 0) return undefined;
  return bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

interface HttpTextResult {
  ok: boolean;
  status: number;
  body: string;
  contentType: string;
  error?: string;
}

/** Executes HTTP GET/POST for Arroxy: uses CORS-free native Android bridge in APK, netRequest in WebView/browser. */
async function arroxyHttp(
  url: string,
  opts: { method?: 'GET' | 'POST'; headers?: Record<string, string>; body?: string; timeoutMs?: number } = {},
): Promise<HttpTextResult> {
  const bridge = getNovaNativeBridge();
  if (bridge?.searchYouTubeNative) {
    try {
      const payload = JSON.stringify({
        url,
        method: opts.method || 'GET',
        headers: opts.headers || {},
        body: opts.body || '',
        timeoutMs: opts.timeoutMs || 12000,
      });
      const raw = bridge.searchYouTubeNative(payload, 'arroxy_http');
      const parsed = JSON.parse(raw || '{}') as Partial<HttpTextResult>;
      if (typeof parsed.status === 'number' || typeof parsed.ok === 'boolean') {
        return {
          ok: Boolean(parsed.ok),
          status: typeof parsed.status === 'number' ? parsed.status : 0,
          body: typeof parsed.body === 'string' ? parsed.body : '',
          contentType: typeof parsed.contentType === 'string' ? parsed.contentType : '',
          error: typeof parsed.error === 'string' ? parsed.error : undefined,
        };
      }
    } catch { /* fall through to web fetch */ }
  }

  const r = await netRequest<string>({
    providerId: 'arroxy-api',
    url,
    method: opts.method || 'GET',
    headers: opts.headers,
    body: opts.body ?? null,
    timeoutMs: opts.timeoutMs || 12000,
    parse: async res => await res.text(),
  });
  if (r.ok) {
    return { ok: true, status: 200, body: r.data, contentType: 'application/json' };
  }
  return {
    ok: false,
    status: r.error.status ?? 0,
    body: '',
    contentType: '',
    error: r.error.message,
  };
}

/** Resolves extensionless CDN media links or HTML5 <video> / og:video pages cleanly in-app. */
export async function resolveOpenWebMedia(targetUrl: string): Promise<ArroxyResolutionResult> {
  const bridge = getNovaNativeBridge();
  if (bridge?.searchYouTubeNative) {
    try {
      const raw = bridge.searchYouTubeNative(targetUrl, 'arroxy_resolve');
      const parsed = JSON.parse(raw || '{}') as {
        ok?: boolean;
        kind?: 'direct' | 'webpage';
        title?: string;
        author?: string;
        thumb?: string;
        note?: string;
        streams?: { url?: string; label?: string; kind?: string; mime?: string; ext?: string; contentLength?: number }[];
      };
      if (parsed?.ok && Array.isArray(parsed.streams) && parsed.streams.length > 0) {
        const streams: ResolvedMediaStream[] = parsed.streams
          .filter(s => typeof s?.url === 'string' && /^https?:\/\//i.test(s.url))
          .map(s => {
            const kind: 'video' | 'audio' = s.kind === 'audio' ? 'audio' : 'video';
            const ext = s.ext || extFromMimeOrUrl(s.mime, s.url!, kind);
            return {
              url: s.url!,
              label: s.label || (kind === 'audio' ? 'Audio stream' : 'Video stream'),
              kind,
              mime: s.mime,
              ext,
              muxFamily: muxFamilyFromMime(s.mime, ext, kind),
              sizeText: fmtSizeShort(s.contentLength),
            };
          });
        if (streams.length > 0) {
          return {
            ok: true,
            sourceKind: parsed.kind === 'webpage' ? 'webpage' : 'direct',
            title: parsed.title,
            author: parsed.author,
            thumb: parsed.thumb,
            streams,
          };
        }
      }
      if (parsed?.note) {
        return { ok: false, sourceKind: 'none', streams: [], note: parsed.note };
      }
    } catch { /* fallback to web HEAD/HTML extraction */ }
  }

  // Web fallback when running outside APK
  if (isDirectExtensionUrl(targetUrl)) {
    const audioLike = /\.(mp3|m4a|aac|wav|ogg|opus|flac)(\?|$|#)/i.test(targetUrl);
    const kind: 'video' | 'audio' = audioLike ? 'audio' : 'video';
    const ext = extFromMimeOrUrl(undefined, targetUrl, kind);
    return {
      ok: true,
      sourceKind: 'direct',
      streams: [{
        url: targetUrl,
        label: audioLike ? 'Direct Audio' : 'Direct Video',
        kind,
        ext,
        muxFamily: muxFamilyFromMime(undefined, ext, kind),
      }],
    };
  }

  const head = await netRequest<{ ct: string; len: number | null }>({
    providerId: 'arroxy-api',
    url: targetUrl,
    method: 'HEAD',
    timeoutMs: 7000,
    parse: async res => ({
      ct: res.headers.get('content-type') || '',
      len: Number(res.headers.get('content-length') || 0) || null,
    }),
  });
  if (head.ok && /^(video|audio)\//i.test(head.data.ct)) {
    const kind: 'video' | 'audio' = head.data.ct.toLowerCase().startsWith('audio/') ? 'audio' : 'video';
    const ext = extFromMimeOrUrl(head.data.ct, targetUrl, kind);
    return {
      ok: true,
      sourceKind: 'direct',
      streams: [{
        url: targetUrl,
        label: `Direct ${kind.toUpperCase()} (${head.data.ct.split(';')[0]})`,
        kind,
        mime: head.data.ct,
        ext,
        muxFamily: muxFamilyFromMime(head.data.ct, ext, kind),
        sizeText: fmtSizeShort(head.data.len ?? undefined),
      }],
    };
  }

  const page = await arroxyHttp(targetUrl, { timeoutMs: 9000 });
  if (page.ok && page.body) {
    const html = page.body.slice(0, 600_000);
    const found = new Map<string, ResolvedMediaStream>();
    const addCandidate = (rawHref: string, label: string) => {
      if (!rawHref) return;
      try {
        const abs = new URL(rawHref.replace(/&amp;/g, '&'), targetUrl).toString();
        if (!/^https?:\/\//i.test(abs) || found.has(abs)) return;
        const audioLike = /\.(mp3|m4a|aac|wav|ogg|opus|flac)(\?|$)/i.test(abs);
        const kind: 'video' | 'audio' = audioLike ? 'audio' : 'video';
        const ext = extFromMimeOrUrl(undefined, abs, kind);
        found.set(abs, {
          url: abs,
          label,
          kind,
          ext,
          muxFamily: muxFamilyFromMime(undefined, ext, kind),
        });
      } catch { /* ignore malformed URL */ }
    };

    const metaOg = html.match(/<meta[^>]+property=["']og:video(?::secure_url|:url)?["'][^>]+content=["']([^"']+)["']/gi) || [];
    for (const tag of metaOg) {
      const m = tag.match(/content=["']([^"']+)["']/i);
      if (m?.[1]) addCandidate(m[1], 'Page Video (OpenGraph)');
    }
    const videoSrcs = html.match(/<(?:video|source|audio)[^>]+src=["']([^"']+)["']/gi) || [];
    for (const tag of videoSrcs) {
      const m = tag.match(/src=["']([^"']+)["']/i);
      if (m?.[1]) addCandidate(m[1], /<audio/i.test(tag) ? 'Embedded HTML5 Audio' : 'Embedded HTML5 Video');
    }
    const jsonLdUrls = html.match(/"contentUrl"\s*:\s*"([^"]+)"/gi) || [];
    for (const mRaw of jsonLdUrls) {
      const m = mRaw.match(/"contentUrl"\s*:\s*"([^"]+)"/i);
      if (m?.[1]) addCandidate(m[1], 'Media Content URL');
    }

    const titleMatch = html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i) || html.match(/<title[^>]*>([^<]+)<\/title>/i);
    const thumbMatch = html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i);
    if (found.size > 0) {
      return {
        ok: true,
        sourceKind: 'webpage',
        title: titleMatch?.[1]?.trim(),
        thumb: thumbMatch?.[1],
        streams: Array.from(found.values()).slice(0, 12),
      };
    }
  }
  return { ok: false, sourceKind: 'none', streams: [] };
}

function qualityScore(label: string | undefined, targetFmt: string): number {
  const heightMatch = (label || '').match(/(\d{3,4})p/i);
  const h = heightMatch ? Number(heightMatch[1]) : 480;
  const wanted = ['2160', '1080', '720', '480'].includes(targetFmt) ? Number(targetFmt) : 1080;
  if (h <= wanted) return 10000 + h;
  return 5000 - Math.abs(h - wanted);
}

// ── Native MP4 (H.264 + AAC) mux eligibility ────────────────────────────────
// Adaptive-only YouTube streams can be muxed on-device through MediaExtractor +
// MediaMuxer only when the video track is H.264 in MP4 and the audio track is
// AAC in M4A. WebM/VP9/Opus, AV1 and everything else stays out of scope and
// falls back to the yt-dlp Batch Script.

/** Classifies a stream's codec/container family for native MP4 muxing eligibility. */
export function muxFamilyFromMime(mime: string | undefined, ext: string, kind: 'video' | 'audio'): MuxFamily {
  const low = (mime || '').toLowerCase();
  const cleanExt = (ext || '').toLowerCase();
  if (kind === 'audio') {
    if (low.includes('audio/mp4') || low.includes('audio/aac') || low.includes('audio/x-m4a')) {
      if (low.includes('opus') || low.includes('vorbis')) return 'other';
      if (!low.includes('codecs=') || low.includes('mp4a.40') || low.includes('mp4a.67')) return 'm4a-aac';
      return 'other';
    }
    if (low.includes('audio/webm') || cleanExt === 'webm' || cleanExt === 'opus') return 'webm-opus';
    return cleanExt === 'm4a' || cleanExt === 'aac' ? 'm4a-aac' : 'other';
  }
  if (low.includes('video/mp4') || cleanExt === 'mp4' || cleanExt === 'm4v') {
    if (low.includes('avc1') || low.includes('avc3')) return 'mp4-avc';
    if (low.includes('vp9') || low.includes('vp09')) return 'other';
    if (low.includes('av01') || low.includes('webm')) return 'other';
    if (low.includes('codecs=')) return 'other';
    // No codec details on an MP4 URL: YouTube's progressive/mp4 adaptive video is H.264.
    return cleanExt === 'mp4' || cleanExt === 'm4v' || low.includes('video/mp4') ? 'mp4-avc' : 'other';
  }
  if (low.includes('video/webm') || cleanExt === 'webm') {
    return low.includes('av01') ? 'other' : 'webm-vp9';
  }
  return 'other';
}

/**
 * Picks the adaptive pair that can be muxed into a single MP4 on-device:
 * the best H.264/MP4 video-only track plus the highest-bitrate M4A/AAC audio.
 * Pass `preferredVideoUrl` to pair one specific muxable video track.
 */
export function pickMuxPair(streams: ResolvedMediaStream[], fmt: string, preferredVideoUrl?: string): ArroxyMuxPair | null {
  const muxVideos = streams.filter(s => s.kind === 'video' && s.videoOnly === true && s.muxFamily === 'mp4-avc');
  const videos = (preferredVideoUrl ? muxVideos.filter(s => s.url === preferredVideoUrl) : muxVideos).slice().sort((a, b) =>
    qualityScore(b.quality || b.label, fmt) - qualityScore(a.quality || a.label, fmt)
    || Number(b.bitrate || 0) - Number(a.bitrate || 0));
  const audios = streams
    .filter(s => s.kind === 'audio' && s.muxFamily === 'm4a-aac')
    .sort((a, b) => Number(b.bitrate || 0) - Number(a.bitrate || 0));
  if (videos.length === 0 || audios.length === 0) return null;
  return { video: videos[0], audio: audios[0] };
}

// ── Native-proxied YouTube InnerTube player chain ────────────────────────────
// Runs through the APK's CORS-free `arroxy_http` bridge. Only direct `url`
// formats are accepted: signatureCipher/cipher payloads are never decrypted and
// login/anti-bot gates are reported, never bypassed.

export interface YtInnerTubeClient {
  label: string;
  clientName: 'ANDROID' | 'IOS';
  clientVersion: string;
  clientId: string;
  userAgent: string;
  extra: Record<string, string | number>;
}

/** Fallback playlist of native-proxied InnerTube clients; verified against the live player endpoint. */
export const DEFAULT_YT_INNERTUBE_CLIENTS: YtInnerTubeClient[] = [
  {
    label: 'ANDROID 21.08.38',
    clientName: 'ANDROID',
    clientVersion: '21.08.38',
    clientId: '3',
    userAgent: 'com.google.android.youtube/21.08.38 (Linux; U; Android 14) gzip',
    extra: { androidSdkVersion: 34, osName: 'Android', osVersion: '14' },
  },
  {
    label: 'IOS 21.02.3',
    clientName: 'IOS',
    clientVersion: '21.02.3',
    clientId: '5',
    userAgent: 'com.google.ios.youtube/21.02.3 (iPhone16,2; U; CPU iOS 18_1_0 like Mac OS X;)',
    extra: { deviceMake: 'Apple', deviceModel: 'iPhone16,2', osName: 'iPhone', osVersion: '18.1.0.0' },
  },
  {
    label: 'ANDROID 21.03.36',
    clientName: 'ANDROID',
    clientVersion: '21.03.36',
    clientId: '3',
    userAgent: 'com.google.android.youtube/21.03.36 (Linux; U; Android 14) gzip',
    extra: { androidSdkVersion: 34, osName: 'Android', osVersion: '14' },
  },
];

const YT_INNERTUBE_PLAYER_URL = 'https://www.youtube.com/youtubei/v1/player?prettyPrint=false';
const YT_INNERTUBE_CLIENTS_KEY = 'nova_arroxy_yt_clients';
const YT_INNERTUBE_REFRESH_TTL_MS = 24 * 3600 * 1000;
const YT_INNERTUBE_PROBE_VIDEO_ID = 'dQw4w9WgXcQ';
const YT_INNERTUBE_MAX_CLIENTS = 6;
const YT_IOS_STORE_LOOKUP_URL = 'https://itunes.apple.com/lookup?id=544007664&country=us';
const YT_ANDROID_STORE_URL = 'https://play.google.com/store/apps/details?id=com.google.android.youtube&hl=en_US&gl=US';
const YT_STORE_VERSION_RE = /^[0-9]{2}\.[0-9]{1,2}\.[0-9]{1,3}$/;

interface StoredYtInnerTubeClients {
  clients?: unknown;
  fetchedAt?: unknown;
  lastAttemptAt?: unknown;
  source?: unknown;
}

/** Builds a client descriptor for the official Android/iOS YouTube apps. */
export function buildYtInnerTubeClient(clientName: 'ANDROID' | 'IOS', clientVersion: string): YtInnerTubeClient {
  if (clientName === 'IOS') {
    return {
      label: `IOS ${clientVersion}`,
      clientName: 'IOS',
      clientVersion,
      clientId: '5',
      userAgent: `com.google.ios.youtube/${clientVersion} (iPhone16,2; U; CPU iOS 18_1_0 like Mac OS X;)`,
      extra: { deviceMake: 'Apple', deviceModel: 'iPhone16,2', osName: 'iPhone', osVersion: '18.1.0.0' },
    };
  }
  return {
    label: `ANDROID ${clientVersion}`,
    clientName: 'ANDROID',
    clientVersion,
    clientId: '3',
    userAgent: `com.google.android.youtube/${clientVersion} (Linux; U; Android 14) gzip`,
    extra: { androidSdkVersion: 34, osName: 'Android', osVersion: '14' },
  };
}

function sanitizeInnerTubeClients(raw: unknown): YtInnerTubeClient[] {
  if (!Array.isArray(raw)) return [];
  const out: YtInnerTubeClient[] = [];
  const seen = new Set<string>();
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const c = item as Partial<YtInnerTubeClient>;
    if ((c.clientName !== 'ANDROID' && c.clientName !== 'IOS') || typeof c.clientVersion !== 'string') continue;
    if (!YT_STORE_VERSION_RE.test(c.clientVersion)) continue;
    const rebuilt = buildYtInnerTubeClient(c.clientName, c.clientVersion);
    if (c.label !== rebuilt.label || c.clientId !== rebuilt.clientId || c.userAgent !== rebuilt.userAgent) continue;
    if (!c.extra || typeof c.extra !== 'object' || Array.isArray(c.extra)) continue;
    const key = `${rebuilt.clientName} ${rebuilt.clientVersion}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(rebuilt);
    if (out.length >= YT_INNERTUBE_MAX_CLIENTS) break;
  }
  return out;
}

/** Loads persisted, player-verified InnerTube clients and falls back to the built-in chain. */
export function getYtInnerTubeClients(): YtInnerTubeClient[] {
  try {
    const stored = lsGet<StoredYtInnerTubeClients | null>(YT_INNERTUBE_CLIENTS_KEY, null);
    const clients = sanitizeInnerTubeClients(stored?.clients);
    if (clients.length > 0) return clients;
  } catch { /* fall back to defaults */ }
  return DEFAULT_YT_INNERTUBE_CLIENTS;
}

function innerTubePlayerRequest(client: YtInnerTubeClient, videoId: string): { url: string; init: Parameters<typeof arroxyHttp>[1] } {
  return {
    url: YT_INNERTUBE_PLAYER_URL,
    init: {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: '*/*',
        'User-Agent': client.userAgent,
        'X-YouTube-Client-Name': client.clientId,
        'X-YouTube-Client-Version': client.clientVersion,
        Origin: 'https://www.youtube.com',
        Referer: 'https://www.youtube.com/',
      },
      body: JSON.stringify({
        context: {
          client: {
            clientName: client.clientName,
            clientVersion: client.clientVersion,
            gl: 'US',
            hl: 'en',
            ...client.extra,
          },
        },
        videoId,
        contentCheckOk: true,
        racyCheckOk: true,
      }),
      timeoutMs: 12000,
    },
  };
}

/** True when a player response is OK and exposes at least one direct http(s) format URL. */
function innerTubePlayerHasDirectFormat(data: InnerTubePlayerResponse): boolean {
  if ((data.playabilityStatus?.status || '').toUpperCase() !== 'OK') return false;
  const formats = Array.isArray(data.streamingData?.formats) ? data.streamingData.formats : [];
  const adaptive = Array.isArray(data.streamingData?.adaptiveFormats) ? data.streamingData.adaptiveFormats : [];
  return [...formats, ...adaptive].some(f => isDirectHttpUrl(f?.url));
}

/** Discovers the current Play Store / App Store client versions and keeps only players that still issue direct URLs. */
async function discoverAndVerifyInnerTubeClients(): Promise<{ clients: YtInnerTubeClient[]; source: string }> {
  const candidates: YtInnerTubeClient[] = [];
  let source = '';
  try {
    const lookup = await arroxyHttp(YT_IOS_STORE_LOOKUP_URL, { headers: { Accept: 'application/json' }, timeoutMs: 9000 });
    if (lookup.ok && lookup.body) {
      const parsed = JSON.parse(lookup.body) as { results?: { version?: string; trackId?: number }[] };
      const row = parsed.results?.find(r => r.trackId === 544007664) || parsed.results?.[0];
      if (row?.version && YT_STORE_VERSION_RE.test(row.version)) {
        candidates.push(buildYtInnerTubeClient('IOS', row.version));
        source += 'itunes:';
      }
    }
  } catch { /* iOS lookup unavailable */ }
  try {
    const store = await arroxyHttp(YT_ANDROID_STORE_URL, { headers: { Accept: 'text/html' }, timeoutMs: 9000 });
    if (store.ok && store.body) {
      const tokens = Array.from(new Set(store.body.match(/\b21\.\d{1,2}\.\d{1,3}\b/g) || []))
        .filter(v => YT_STORE_VERSION_RE.test(v))
        .sort((a, b) => {
          const pa = a.split('.').map(Number);
          const pb = b.split('.').map(Number);
          return pb[0] - pa[0] || pb[1] - pa[1] || pb[2] - pa[2];
        });
      if (tokens[0]) {
        candidates.push(buildYtInnerTubeClient('ANDROID', tokens[0]));
        source += 'play:';
      }
    }
  } catch { /* Play Store page unavailable */ }

  const verified: YtInnerTubeClient[] = [];
  for (const client of candidates) {
    try {
      const req = innerTubePlayerRequest(client, YT_INNERTUBE_PROBE_VIDEO_ID);
      const res = await arroxyHttp(req.url, req.init);
      if (!res.ok || !res.body) continue;
      const data = JSON.parse(res.body) as InnerTubePlayerResponse;
      if (innerTubePlayerHasDirectFormat(data)) verified.push(client);
    } catch { /* candidate rejected */ }
  }
  return { clients: verified, source: source || 'store' };
}

let innerTubeRefreshInFlight: Promise<{ refreshed: boolean; clients: YtInnerTubeClient[]; reason?: string }> | null = null;

/**
 * Periodically re-checks the latest official Android/iOS YouTube client versions and
 * adopts only those that still return direct stream URLs for a probe video. The result
 * is cached for 24h in `nova_arroxy_yt_clients` (excluded from backups).
 */
export async function refreshYtInnerTubeClients(options?: { force?: boolean; now?: number }): Promise<{ refreshed: boolean; clients: YtInnerTubeClient[]; reason?: string }> {
  const force = options?.force === true;
  const now = typeof options?.now === 'number' ? options.now : Date.now();
  if (innerTubeRefreshInFlight && !force) return innerTubeRefreshInFlight;
  const run = async () => {
    let stored: StoredYtInnerTubeClients = {};
    try { stored = lsGet<StoredYtInnerTubeClients | null>(YT_INNERTUBE_CLIENTS_KEY, null) || {}; } catch { stored = {}; }
    const lastAttempt = typeof stored.lastAttemptAt === 'string' ? Date.parse(stored.lastAttemptAt) : NaN;
    if (!force && Number.isFinite(lastAttempt) && now - lastAttempt < YT_INNERTUBE_REFRESH_TTL_MS) {
      return { refreshed: false, clients: getYtInnerTubeClients(), reason: 'fresh' };
    }
    const current = getYtInnerTubeClients();
    let discovered: { clients: YtInnerTubeClient[]; source: string } = { clients: [], source: '' };
    try { discovered = await discoverAndVerifyInnerTubeClients(); } catch { /* keep existing chain */ }
    const merged: YtInnerTubeClient[] = [];
    const seen = new Set<string>();
    for (const c of [...discovered.clients, ...current]) {
      const key = `${c.clientName} ${c.clientVersion}`;
      if (seen.has(key)) continue;
      seen.add(key);
      merged.push(c);
      if (merged.length >= YT_INNERTUBE_MAX_CLIENTS) break;
    }
    const refreshed = discovered.clients.length > 0;
    const record: StoredYtInnerTubeClients = {
      clients: merged,
      fetchedAt: refreshed ? new Date(now).toISOString() : (typeof stored.fetchedAt === 'string' ? stored.fetchedAt : undefined),
      lastAttemptAt: new Date(now).toISOString(),
      source: refreshed ? discovered.source : (typeof stored.source === 'string' ? stored.source : 'defaults'),
    };
    try { lsSet(YT_INNERTUBE_CLIENTS_KEY, record); } catch { /* quota / storage unavailable */ }
    return { refreshed, clients: merged, reason: refreshed ? undefined : 'no-verified-updates' };
  };
  const promise = run().finally(() => { if (innerTubeRefreshInFlight === promise) innerTubeRefreshInFlight = null; });
  innerTubeRefreshInFlight = promise;
  return promise;
}

/**
 * Fire-and-forget refresh used before resolving; only runs inside the native
 * bridge (CORS-free). The current chain is used immediately and any verified
 * update is persisted for the next resolve. Deferred to a macrotask so the
 * store lookups never block the resolve that is already starting.
 */
function maybeRefreshYtInnerTubeClients(): void {
  if (!getNovaNativeBridge()?.searchYouTubeNative) return;
  try {
    const stored = lsGet<StoredYtInnerTubeClients | null>(YT_INNERTUBE_CLIENTS_KEY, null);
    const lastAttempt = typeof stored?.lastAttemptAt === 'string' ? Date.parse(stored.lastAttemptAt) : NaN;
    if (Number.isFinite(lastAttempt) && Date.now() - lastAttempt < YT_INNERTUBE_REFRESH_TTL_MS) return;
  } catch { /* proceed to refresh */ }
  setTimeout(() => {
    if (!getNovaNativeBridge()?.searchYouTubeNative) return;
    try {
      const stored = lsGet<StoredYtInnerTubeClients | null>(YT_INNERTUBE_CLIENTS_KEY, null);
      const lastAttempt = typeof stored?.lastAttemptAt === 'string' ? Date.parse(stored.lastAttemptAt) : NaN;
      if (Number.isFinite(lastAttempt) && Date.now() - lastAttempt < YT_INNERTUBE_REFRESH_TTL_MS) return;
    } catch { /* proceed to refresh */ }
    void refreshYtInnerTubeClients().catch(() => { /* non-fatal */ });
  }, 0);
}

/** Canonical no-bypass fallback: YouTube's own official embedded player for a video. */
export function officialYouTubeEmbedUrl(videoId: string): string {
  return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?rel=0&playsinline=1`;
}

interface InnerTubeFormat {
  itag?: number;
  url?: string;
  signatureCipher?: string;
  cipher?: string;
  mimeType?: string;
  qualityLabel?: string;
  bitrate?: number;
  contentLength?: string;
}

interface InnerTubePlayerResponse {
  playabilityStatus?: { status?: string; reason?: string };
  streamingData?: { formats?: InnerTubeFormat[]; adaptiveFormats?: InnerTubeFormat[] };
  videoDetails?: {
    title?: string;
    author?: string;
    thumbnail?: { thumbnails?: { url?: string }[] };
  };
}

function isDirectHttpUrl(raw: string | undefined): raw is string {
  return typeof raw === 'string' && /^https?:\/\//i.test(raw.trim());
}

function innertubeVideoCodecRank(format: InnerTubeFormat): number {
  const mime = (format.mimeType || '').toLowerCase();
  if (mime.includes('avc1')) return 3;
  if (mime.includes('vp9') || mime.includes('vp09')) return 2;
  if (mime.includes('av01')) return 1;
  return 0;
}

function innerTubeStreamFromFormat(
  format: InnerTubeFormat,
  mode: 'muxed' | 'video-only' | 'audio',
): ResolvedMediaStream | null {
  const url = (format.url || '').trim();
  if (!isDirectHttpUrl(url)) return null;
  const rawMime = (format.mimeType || '').split(';')[0].trim().toLowerCase();
  const fullMime = (format.mimeType || '').trim().toLowerCase();
  const bitrate = typeof format.bitrate === 'number' && format.bitrate > 0 ? format.bitrate : undefined;
  if (mode === 'audio') {
    const mime = rawMime || 'audio/mp4';
    const ext = extFromMimeOrUrl(mime, url, 'audio');
    const kbps = bitrate ? `${Math.round(bitrate / 1000)} kbps` : 'Audio';
    return {
      url,
      label: `Audio only · ${kbps} · ${ext.toUpperCase()}`,
      kind: 'audio',
      quality: kbps,
      mime,
      ext,
      bitrate,
      muxFamily: muxFamilyFromMime(fullMime || mime, ext, 'audio'),
      sizeText: fmtSizeShort(Number(format.contentLength) || undefined),
    };
  }
  const mime = rawMime || 'video/mp4';
  const ext = extFromMimeOrUrl(mime, url, 'video');
  const quality = format.qualityLabel || (format.itag ? `itag ${format.itag}` : 'Video');
  const muxed = mode === 'muxed';
  return {
    url,
    label: muxed
      ? `${quality} · ${ext.toUpperCase()} · Video + Audio`
      : `${quality} · ${ext.toUpperCase()} · Video only (no audio)`,
    kind: 'video',
    quality,
    mime,
    ext,
    bitrate,
    muxFamily: muxFamilyFromMime(fullMime || mime, ext, 'video'),
    sizeText: fmtSizeShort(Number(format.contentLength) || undefined),
    videoOnly: muxed ? undefined : true,
  };
}

async function tryInnerTubeYouTube(videoId: string, fmt: string): Promise<ArroxyResolutionResult | null> {
  const blocked: string[] = [];
  let sawOkEmpty = false;
  let sawCipherOnly = false;
  let sawResponse = false;
  let metadata: { title?: string; author?: string; thumb?: string } = {};

  for (const client of getYtInnerTubeClients()) {
    const body = JSON.stringify({
      context: {
        client: {
          clientName: client.clientName,
          clientVersion: client.clientVersion,
          gl: 'US',
          hl: 'en',
          ...client.extra,
        },
      },
      videoId,
      contentCheckOk: true,
      racyCheckOk: true,
    });
    const res = await arroxyHttp(YT_INNERTUBE_PLAYER_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: '*/*',
        'User-Agent': client.userAgent,
        'X-YouTube-Client-Name': client.clientId,
        'X-YouTube-Client-Version': client.clientVersion,
        Origin: 'https://www.youtube.com',
        Referer: 'https://www.youtube.com/',
      },
      body,
      timeoutMs: 12000,
    });
    if (!res.ok || !res.body) continue;
    let data: InnerTubePlayerResponse;
    try {
      data = JSON.parse(res.body) as InnerTubePlayerResponse;
    } catch {
      continue;
    }
    sawResponse = true;

    if (!metadata.title && data.videoDetails?.title) {
      const thumbs = data.videoDetails.thumbnail?.thumbnails;
      metadata = {
        title: data.videoDetails.title,
        author: data.videoDetails.author,
        thumb: thumbs && thumbs.length > 0 ? thumbs[thumbs.length - 1]?.url : undefined,
      };
    }

    const status = (data.playabilityStatus?.status || '').toUpperCase();
    const reason = (data.playabilityStatus?.reason || '').trim();
    if (status && status !== 'OK') {
      blocked.push(reason ? `${status}: ${reason}` : status);
      continue;
    }

    const formats = Array.isArray(data.streamingData?.formats) ? data.streamingData.formats : [];
    const adaptive = Array.isArray(data.streamingData?.adaptiveFormats) ? data.streamingData.adaptiveFormats : [];
    const allFormats = [...formats, ...adaptive];
    if (!allFormats.some(f => isDirectHttpUrl(f?.url))) {
      if (allFormats.some(f => f?.signatureCipher || f?.cipher)) sawCipherOnly = true;
      sawOkEmpty = true;
      continue;
    }

    const muxedFormats = formats
      .filter(f => isDirectHttpUrl(f?.url) && !/^audio\//i.test(f.mimeType || ''))
      .sort((a, b) =>
        qualityScore(b.qualityLabel, fmt) - qualityScore(a.qualityLabel, fmt)
        || Number(b.bitrate || 0) - Number(a.bitrate || 0));

    const videoFormats = adaptive
      .filter(f => isDirectHttpUrl(f?.url) && (/^video\//i.test(f.mimeType || '') || (!f.mimeType && !!f.qualityLabel)))
      .sort((a, b) => {
        const q = qualityScore(b.qualityLabel, fmt) - qualityScore(a.qualityLabel, fmt);
        if (q !== 0) return q;
        const codec = innertubeVideoCodecRank(b) - innertubeVideoCodecRank(a);
        if (codec !== 0) return codec;
        const mp4 = Number((b.mimeType || '').toLowerCase().includes('mp4')) - Number((a.mimeType || '').toLowerCase().includes('mp4'));
        if (mp4 !== 0) return mp4;
        return Number(a.bitrate || 0) - Number(b.bitrate || 0);
      });

    const audioFormats = adaptive
      .filter(f => isDirectHttpUrl(f?.url) && (/^audio\//i.test(f.mimeType || '') || (!f.mimeType && !!f.bitrate && !f.qualityLabel)))
      .sort((a, b) => {
        const mp4 = Number((b.mimeType || '').toLowerCase().includes('mp4')) - Number((a.mimeType || '').toLowerCase().includes('mp4'));
        if (mp4 !== 0) return mp4;
        return Number(b.bitrate || 0) - Number(a.bitrate || 0);
      });

    const dedupe = (
      list: ResolvedMediaStream[],
      max: number,
      keyOf: (stream: ResolvedMediaStream) => string = s => `${s.label}|${s.ext}`,
    ): ResolvedMediaStream[] => {
      const out: ResolvedMediaStream[] = [];
      const seen = new Set<string>();
      for (const s of list) {
        if (out.length >= max) break;
        const key = keyOf(s);
        if (seen.has(key)) continue;
        seen.add(key);
        out.push(s);
      }
      return out;
    };

    const muxed = dedupe(
      muxedFormats.map(f => innerTubeStreamFromFormat(f, 'muxed')).filter((s): s is ResolvedMediaStream => !!s),
      3,
    );
    const audio = dedupe(
      audioFormats.map(f => innerTubeStreamFromFormat(f, 'audio')).filter((s): s is ResolvedMediaStream => !!s),
      3,
      s => s.ext,
    );
    const adaptiveQuota = Math.max(1, 8 - muxed.length - audio.length);
    const adaptiveVideos = dedupe(
      videoFormats.map(f => innerTubeStreamFromFormat(f, 'video-only')).filter((s): s is ResolvedMediaStream => !!s),
      adaptiveQuota,
      s => s.quality || s.label,
    );
    const streams = [...muxed, ...adaptiveVideos, ...audio];
    if (streams.length > 0) {
      return {
        ok: true,
        sourceKind: 'youtube',
        title: metadata.title,
        author: metadata.author,
        thumb: metadata.thumb,
        streams,
      };
    }
    sawOkEmpty = true;
  }

  if (!sawResponse && blocked.length === 0) {
    return {
      ok: false,
      sourceKind: 'none',
      streams: [],
      note: 'YouTube player request failed on every native client. Check your connection or try a Piped/Invidious host.',
    };
  }
  if (blocked.length > 0) {
    return {
      ok: false,
      sourceKind: 'none',
      streams: [],
      youtubeGated: true,
      note: `YouTube blocked stream access for this video (${blocked[0]}). Arroxy does not bypass sign-in or anti-bot checks; watch through YouTube's official embedded player below, try another video, a Piped/Invidious host, or export to yt-dlp Batch Script.`,
      officialEmbedUrl: officialYouTubeEmbedUrl(videoId),
    };
  }
  if (sawCipherOnly) {
    return {
      ok: false,
      sourceKind: 'none',
      streams: [],
      note: 'YouTube only returned signature-protected stream URLs (signatureCipher) for this video. Arroxy does not decrypt stream signatures; watch through YouTube\'s official embedded player below, try a Piped/Invidious host or export to yt-dlp Batch Script.',
      officialEmbedUrl: officialYouTubeEmbedUrl(videoId),
    };
  }
  if (sawOkEmpty) {
    return {
      ok: false,
      sourceKind: 'none',
      streams: [],
      note: 'YouTube returned no playable formats for this video on its Android/iOS clients (it may be age-, region- or DRM-restricted). Watch through YouTube\'s official embedded player below, try a Piped/Invidious host or export to yt-dlp Batch Script.',
      officialEmbedUrl: officialYouTubeEmbedUrl(videoId),
    };
  }
  return null;
}

/** Queries a Piped or Invidious endpoint for downloadable muxed video & audio streams. */
async function tryPipedOrInvidious(hostUrl: string, videoId: string, fmt: string): Promise<ArroxyResolutionResult | null> {
  const base = hostUrl.trim().replace(/\/+$/, '');
  if (!/^https?:\/\//i.test(base)) return null;

  // 1. Piped: GET <base>/streams/<videoId>
  const piped = await arroxyHttp(`${base}/streams/${encodeURIComponent(videoId)}`, {
    headers: { Accept: 'application/json' },
    timeoutMs: 10000,
  });
  if (piped.ok && piped.body) {
    try {
      const d = JSON.parse(piped.body) as {
        title?: string;
        uploader?: string;
        thumbnailUrl?: string;
        videoStreams?: { url?: string; quality?: string; format?: string; mimeType?: string; videoOnly?: boolean; contentLength?: number }[];
        audioStreams?: { url?: string; quality?: string; format?: string; mimeType?: string; bitrate?: number; contentLength?: number }[];
      };
      const streams: ResolvedMediaStream[] = [];
      for (const v of d.videoStreams || []) {
        if (!v?.url) continue;
        const mime = v.mimeType || 'video/mp4';
        const ext = extFromMimeOrUrl(mime, v.url, 'video');
        const videoOnly = Boolean(v.videoOnly);
        streams.push({
          url: v.url,
          label: `${v.quality || 'Video'} · ${(v.format || 'MP4').toUpperCase()}${videoOnly ? ' · Video only (no audio)' : ''}`,
          kind: 'video',
          quality: v.quality,
          mime,
          ext,
          muxFamily: muxFamilyFromMime(mime, ext, 'video'),
          ...(videoOnly ? { videoOnly: true } : {}),
          sizeText: fmtSizeShort(v.contentLength),
        });
      }
      for (const a of d.audioStreams || []) {
        if (!a?.url) continue;
        const mime = a.mimeType || 'audio/mp4';
        const ext = extFromMimeOrUrl(mime, a.url, 'audio');
        const bitrate = typeof a.bitrate === 'number' && a.bitrate > 0 ? a.bitrate : undefined;
        streams.push({
          url: a.url,
          label: `Audio · ${a.quality || (bitrate ? `${Math.round(bitrate / 1000)}kbps` : 'M4A')}`,
          kind: 'audio',
          quality: a.quality,
          mime,
          ext,
          bitrate,
          muxFamily: muxFamilyFromMime(mime, ext, 'audio'),
          sizeText: fmtSizeShort(a.contentLength),
        });
      }
      if (streams.length > 0) {
        streams.sort((a, b) => qualityScore(b.quality, fmt) - qualityScore(a.quality, fmt));
        return {
          ok: true,
          sourceKind: 'piped',
          title: d.title,
          author: d.uploader,
          thumb: d.thumbnailUrl,
          streams,
        };
      }
    } catch { /* try Invidious schema next */ }
  }

  // 2. Invidious: GET <base>/api/v1/videos/<videoId>
  const inv = await arroxyHttp(`${base}/api/v1/videos/${encodeURIComponent(videoId)}`, {
    headers: { Accept: 'application/json' },
    timeoutMs: 10000,
  });
  if (inv.ok && inv.body) {
    try {
      const d = JSON.parse(inv.body) as {
        title?: string;
        author?: string;
        videoThumbnails?: { url?: string }[];
        formatStreams?: { url?: string; qualityLabel?: string; container?: string; type?: string; clen?: string }[];
        adaptiveFormats?: { url?: string; qualityLabel?: string; container?: string; type?: string; bitrate?: string; clen?: string }[];
      };
      const streams: ResolvedMediaStream[] = [];
      for (const v of d.formatStreams || []) {
        if (!v?.url) continue;
        const mime = v.type || 'video/mp4';
        const ext = extFromMimeOrUrl(mime, v.url, 'video');
        streams.push({
          url: v.url,
          label: `${v.qualityLabel || '360p'} · ${(v.container || 'MP4').toUpperCase()}`,
          kind: 'video',
          quality: v.qualityLabel,
          mime,
          ext,
          muxFamily: muxFamilyFromMime(mime, ext, 'video'),
          sizeText: fmtSizeShort(v.clen ? Number(v.clen) : undefined),
        });
      }
      for (const a of d.adaptiveFormats || []) {
        if (!a?.url) continue;
        const type = a.type || '';
        const typeLow = type.toLowerCase();
        const rawBitrate = Number(a.bitrate);
        const bitrate = Number.isFinite(rawBitrate) && rawBitrate > 0 ? rawBitrate : undefined;
        if (typeLow.startsWith('video/')) {
          const ext = extFromMimeOrUrl(type, a.url, 'video');
          streams.push({
            url: a.url,
            label: `${a.qualityLabel || 'Video'} · ${(a.container || ext).toUpperCase()} · Video only (no audio)`,
            kind: 'video',
            quality: a.qualityLabel,
            mime: type,
            ext,
            bitrate,
            muxFamily: muxFamilyFromMime(type, ext, 'video'),
            videoOnly: true,
            sizeText: fmtSizeShort(a.clen ? Number(a.clen) : undefined),
          });
          continue;
        }
        if (!typeLow.startsWith('audio/')) continue;
        const kbps = bitrate ? `${Math.round(bitrate / 1000)}kbps` : 'Audio';
        const ext = extFromMimeOrUrl(type, a.url, 'audio');
        streams.push({
          url: a.url,
          label: `Audio · ${kbps} ${(a.container || 'M4A').toUpperCase()}`,
          kind: 'audio',
          quality: kbps,
          mime: type,
          ext,
          bitrate,
          muxFamily: muxFamilyFromMime(type, ext, 'audio'),
          sizeText: fmtSizeShort(a.clen ? Number(a.clen) : undefined),
        });
      }
      if (streams.length > 0) {
        streams.sort((a, b) => qualityScore(b.quality, fmt) - qualityScore(a.quality, fmt));
        return {
          ok: true,
          sourceKind: 'invidious',
          title: d.title,
          author: d.author,
          thumb: d.videoThumbnails?.[0]?.url,
          streams,
        };
      }
    } catch { /* not Invidious */ }
  }

  return null;
}

/** Main entry point for resolving a pasted link in Arroxy across open web, Piped, Invidious, and Cobalt endpoints. */
export async function resolveMediaInApp(
  targetUrl: string,
  extractorUrl: string,
  fmt: string,
): Promise<ArroxyResolutionResult> {
  const ytId = parseYouTubeVideoId(targetUrl);

  // 1. Direct file, extensionless CDN stream, or HTML5 embedded webpage video
  if (!ytId) {
    const open = await resolveOpenWebMedia(targetUrl);
    if (open.ok && open.streams.length > 0) return open;
  }

  const wantAudio = fmt === 'mp3' || fmt === 'm4a' || fmt === 'flac';
  const ep = extractorUrl.trim().replace(/\/+$/, '');
  const epHost = (() => { try { return new URL(ep).hostname; } catch { return ep; } })();

  // 1b. Native-proxied YouTube InnerTube player chain (inside the APK only; the
  // bridge proxies the POST so there is no browser CORS wall). Direct `url`
  // formats only — gated / empty / cipher-only responses become explicit notes
  // that stay attached to any later extractor failure so gating is never hidden.
  let nativeYtNote: string | undefined;
  let nativeYtGated = false;
  let nativeYtEmbed: string | undefined;
  if (ytId && getNovaNativeBridge()?.searchYouTubeNative) {
    maybeRefreshYtInnerTubeClients();
    const yt = await tryInnerTubeYouTube(ytId, fmt).catch(() => null);
    if (yt && yt.ok && yt.streams.length > 0) return yt;
    if (yt && !yt.ok) {
      nativeYtNote = yt.note;
      nativeYtGated = Boolean(yt.youtubeGated);
      nativeYtEmbed = yt.officialEmbedUrl;
    }
  }
  const failWithYtNote = (note: string, extra?: Partial<ArroxyResolutionResult>): ArroxyResolutionResult => ({
    ok: false,
    sourceKind: 'none',
    streams: [],
    note: nativeYtNote ? `${nativeYtNote} ${note}` : note,
    ...(nativeYtGated ? { youtubeGated: true } : {}),
    ...(nativeYtEmbed ? { officialEmbedUrl: nativeYtEmbed } : {}),
    ...extra,
  });

  // 2. If a Piped/Invidious search host was saved in Media Player (or entered directly in Arroxy), query it cleanly
  const searchHost = getYtSearchHost();
  const candidateHosts = Array.from(new Set([
    ...(ep && /piped|invidious|iv\./i.test(ep) ? [ep] : []),
    ...(searchHost ? [searchHost] : []),
    ...(ep && !/cobalt/i.test(ep) ? [ep] : []),
  ]));
  if (ytId) {
    for (const host of candidateHosts) {
      const res = await tryPipedOrInvidious(host, ytId, fmt);
      if (res && res.streams.length > 0) return res;
    }
  }

  // 3. Cobalt v7 / v10+ extraction via configured endpoint (or local Termux http://127.0.0.1:9000)
  if (!/^https?:\/\//i.test(ep)) {
    return failWithYtNote('Enter a valid http(s) Cobalt, Piped, Invidious, or Local Termux (127.0.0.1:9000) endpoint URL.');
  }

  const cobaltRes = await arroxyHttp(ep, {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({
      url: targetUrl,
      downloadMode: wantAudio ? 'audio' : 'auto',
      audioFormat: wantAudio ? (fmt === 'flac' ? 'wav' : fmt) : 'mp3',
      videoQuality: ['2160', '1080', '720', '480'].includes(fmt) ? fmt : '1080',
    }),
    timeoutMs: 14000,
  });

  if (cobaltRes.body) {
    try {
      const data = JSON.parse(cobaltRes.body) as {
        status?: string;
        url?: string;
        filename?: string;
        picker?: { type?: string; url?: string; thumb?: string }[];
        error?: { code?: string };
        text?: string;
      };
      const streams: ResolvedMediaStream[] = [];
      if (data.url && /^https?:\/\//i.test(data.url)) {
        const kind: 'video' | 'audio' = wantAudio ? 'audio' : 'video';
        const ext = extFromMimeOrUrl(undefined, data.url, kind);
        streams.push({
          url: data.url,
          label: data.filename || (wantAudio ? `Audio (${fmt.toUpperCase()})` : `Video (${fmt})`),
          kind,
          ext,
          muxFamily: muxFamilyFromMime(undefined, ext, kind),
        });
      }
      if (Array.isArray(data.picker)) {
        data.picker.forEach((p, idx) => {
          if (!p?.url || !/^https?:\/\//i.test(p.url)) return;
          const kind: 'video' | 'audio' = p.type === 'audio' ? 'audio' : 'video';
          const ext = extFromMimeOrUrl(undefined, p.url, kind);
          streams.push({
            url: p.url,
            label: `Stream ${idx + 1} (${p.type || kind})`,
            kind,
            ext,
            muxFamily: muxFamilyFromMime(undefined, ext, kind),
          });
        });
      }
      if (streams.length > 0) {
        return {
          ok: true,
          sourceKind: 'cobalt',
          streams,
        };
      }
      const code = data.error?.code || data.text || `HTTP ${cobaltRes.status}`;
      const isTurnstile = /auth\.jwt|turnstile/i.test(String(code)) || cobaltRes.status === 400 || cobaltRes.status === 403;
      if (isTurnstile && ytId) {
        return failWithYtNote(
          `Public ${epHost} requires Turnstile browser captcha (${code}). Tap "Local Termux (127.0.0.1:9000)", configure a self-hosted Cobalt / Piped / Invidious host, paste any direct/webpage video URL, or use "yt-dlp Batch Script".`,
          { turnstileBlocked: true },
        );
      }
      return failWithYtNote(`Extractor (${epHost}) returned: ${code}`);
    } catch { /* fallback to generic error below */ }
  }

  return failWithYtNote(
    cobaltRes.error
      ? `Extractor (${epHost}) unreachable: ${cobaltRes.error}`
      : `Could not resolve a downloadable video/audio stream from ${epHost}.`,
  );
}

export type ArroxySourcePlatform =
  | 'youtube'
  | 'tiktok'
  | 'instagram'
  | 'facebook'
  | 'twitter'
  | 'archive'
  | 'torrent'
  | 'direct'
  | 'web';

export function detectArroxyPlatform(raw: string): { platform: ArroxySourcePlatform; label: string; isPlaylist: boolean; isMagnet: boolean } {
  const s = raw.trim();
  if (/^magnet:\?/i.test(s) || /\.torrent(?:[?#]|$)/i.test(s)) {
    return { platform: 'torrent', label: 'Torrent / Magnet', isPlaylist: false, isMagnet: /^magnet:/i.test(s) };
  }
  try {
    const u = new URL(s);
    const h = u.hostname.replace(/^www\./, '').toLowerCase();
    if (h.includes('youtube.com') || h === 'youtu.be' || h.includes('music.youtube.com')) {
      const hasList = Boolean(parseYouTubePlaylistId(s));
      return { platform: 'youtube', label: h.includes('music.') ? 'YouTube Music' : 'YouTube', isPlaylist: hasList, isMagnet: false };
    }
    if (h.includes('tiktok.com')) return { platform: 'tiktok', label: 'TikTok', isPlaylist: false, isMagnet: false };
    if (h.includes('instagram.com')) return { platform: 'instagram', label: 'Instagram', isPlaylist: false, isMagnet: false };
    if (h.includes('facebook.com') || h === 'fb.watch') return { platform: 'facebook', label: 'Facebook', isPlaylist: false, isMagnet: false };
    if (h === 'x.com' || h === 'twitter.com' || h.endsWith('.twitter.com')) return { platform: 'twitter', label: 'X / Twitter', isPlaylist: false, isMagnet: false };
    if (h.includes('archive.org')) return { platform: 'archive', label: 'Archive.org', isPlaylist: s.includes('/details/'), isMagnet: false };
    if (isDirectExtensionUrl(s)) return { platform: 'direct', label: 'Direct Media', isPlaylist: false, isMagnet: false };
  } catch { /* ignore */ }
  return { platform: 'web', label: 'Web / Open Link', isPlaylist: false, isMagnet: false };
}

export function parseYouTubePlaylistId(raw: string): string | null {
  try {
    const u = new URL(raw.trim());
    const list = u.searchParams.get('list')?.trim();
    if (list && /^[A-Za-z0-9_-]{8,80}$/.test(list)) return list;
    const browse = /\/browse\/VL([A-Za-z0-9_-]{8,80})/i.exec(u.pathname);
    if (browse?.[1]) return browse[1];
  } catch { /* ignore */ }
  return null;
}

export interface PlaylistTrackCandidate {
  id: string;
  url: string;
  title: string;
  author: string;
  thumb?: string;
}

/** Extracts tracks from YouTube/YT Music playlists, Archive.org collections, or multi-URL text lists. */
export async function extractPlaylistCandidates(rawInput: string): Promise<{ ok: boolean; title: string; tracks: PlaylistTrackCandidate[]; error?: string }> {
  const lines = rawInput.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  if (lines.length > 1) {
    const multi: PlaylistTrackCandidate[] = [];
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (!/^https?:\/\//i.test(line)) continue;
      const vid = parseYouTubeVideoId(line);
      multi.push({
        id: vid || `line-${i}`,
        url: line,
        title: vid ? `YouTube ${vid}` : (line.split('/').filter(Boolean).pop()?.split('?')[0] || `Track ${i + 1}`),
        author: (() => { try { return new URL(line).hostname.replace(/^www\./, ''); } catch { return 'Link'; } })(),
        thumb: vid ? `https://i.ytimg.com/vi/${vid}/mqdefault.jpg` : undefined,
      });
    }
    return multi.length
      ? { ok: true, title: `Custom List (${multi.length} links)`, tracks: multi }
      : { ok: false, title: 'Custom List', tracks: [], error: 'No valid http(s) links found across lines.' };
  }

  const single = lines[0] ?? '';
  const listId = parseYouTubePlaylistId(single);
  if (listId) {
    const tracks: PlaylistTrackCandidate[] = [];
    const seen = new Set<string>();
    let plTitle = `Playlist ${listId}`;

    // 1. Try playlist HTML scrape via CORS-free native proxy (captures 30–100 items)
    const htmlRes = await arroxyHttp(`https://www.youtube.com/playlist?list=${encodeURIComponent(listId)}`, { timeoutMs: 12000 });
    if (htmlRes.ok && htmlRes.body) {
      const titleMatch = /<title>([^<]+)<\/title>/i.exec(htmlRes.body);
      if (titleMatch?.[1]) plTitle = titleMatch[1].replace(/\s*-\s*YouTube$/i, '').trim() || plTitle;
      const itemRe = /"playlistVideoRenderer":\{"videoId":"([A-Za-z0-9_-]{11})"[\s\S]{0,600}?"title":\{"runs":\[\{"text":"([^"\\]*(?:\\.[^"\\]*)*)"/g;
      let m: RegExpExecArray | null;
      while ((m = itemRe.exec(htmlRes.body)) !== null && tracks.length < 100) {
        const vid = m[1];
        if (seen.has(vid)) continue;
        seen.add(vid);
        tracks.push({
          id: vid,
          url: `https://www.youtube.com/watch?v=${vid}`,
          title: m[2].replace(/\\"/g, '"').replace(/\\u0026/g, '&'),
          author: 'YouTube Playlist',
          thumb: `https://i.ytimg.com/vi/${vid}/mqdefault.jpg`,
        });
      }
    }

    // 2. Fallback to YouTube Atom RSS feed (latest 15 videos in playlist)
    if (tracks.length === 0) {
      const rssRes = await arroxyHttp(`https://www.youtube.com/feeds/videos.xml?playlist_id=${encodeURIComponent(listId)}`, { timeoutMs: 9000 });
      if (rssRes.ok && rssRes.body) {
        const feedTitle = /<feed[\s\S]*?<title>([^<]+)<\/title>/i.exec(rssRes.body);
        if (feedTitle?.[1]) plTitle = feedTitle[1];
        const entryRe = /<entry>[\s\S]*?<yt:videoId>([A-Za-z0-9_-]{11})<\/yt:videoId>[\s\S]*?<title>([^<]+)<\/title>[\s\S]*?<\/entry>/g;
        let em: RegExpExecArray | null;
        while ((em = entryRe.exec(rssRes.body)) !== null) {
          const vid = em[1];
          if (seen.has(vid)) continue;
          seen.add(vid);
          tracks.push({
            id: vid,
            url: `https://www.youtube.com/watch?v=${vid}`,
            title: em[2],
            author: plTitle,
            thumb: `https://i.ytimg.com/vi/${vid}/mqdefault.jpg`,
          });
        }
      }
    }

    return tracks.length > 0
      ? { ok: true, title: plTitle, tracks }
      : { ok: false, title: plTitle, tracks: [], error: 'Could not extract playlist items (playlist may be private, Mix radio, or region-restricted). Try yt-dlp Batch Script.' };
  }

  // Archive.org item collection -> extract MP4 / MP3 files
  try {
    const u = new URL(single);
    if (u.hostname.includes('archive.org') && u.pathname.includes('/details/')) {
      const id = u.pathname.split('/details/')[1]?.split('/')[0];
      if (id) {
        const meta = await arroxyHttp(`https://archive.org/metadata/${encodeURIComponent(id)}`, { timeoutMs: 10000 });
        if (meta.ok && meta.body) {
          const parsed = JSON.parse(meta.body) as { metadata?: { title?: string }; files?: Array<{ name?: string; format?: string }> };
          const files = (parsed.files ?? []).filter(f => /\.(mp4|m4v|webm|mp3|m4a|ogg)$/i.test(f.name || ''));
          const tracks: PlaylistTrackCandidate[] = files.slice(0, 60).map((f, idx) => ({
            id: `${id}-${idx}`,
            url: `https://archive.org/download/${encodeURIComponent(id)}/${encodeURIComponent(f.name!)}`,
            title: f.name!,
            author: 'Archive.org',
          }));
          if (tracks.length > 0) {
            return { ok: true, title: parsed.metadata?.title || id, tracks };
          }
        }
      }
    }
  } catch { /* ignore */ }

  return { ok: false, title: 'Playlist', tracks: [], error: 'Paste a YouTube playlist URL (?list=...), an Archive.org item URL, or multiple media URLs (one per line).' };
}

/** Platform-aware media resolver: handles X/Twitter JSON, TikTok open API/oEmbed, Instagram/Facebook Cobalt/OpenGraph cleanly. */
export async function resolveMultiPlatformMedia(
  targetUrl: string,
  extractorUrl: string,
  fmt: string,
): Promise<ArroxyResolutionResult> {
  const { platform } = detectArroxyPlatform(targetUrl);

  // X / Twitter public media JSON via fxtwitter / vxtwitter API
  if (platform === 'twitter') {
    try {
      const u = new URL(targetUrl);
      const apiPath = u.pathname.replace(/^\/+/, '');
      const fx = await arroxyHttp(`https://api.fxtwitter.com/${apiPath}`, { timeoutMs: 9000 });
      if (fx.ok && fx.body) {
        const parsed = JSON.parse(fx.body) as {
          tweet?: {
            text?: string;
            author?: { name?: string; screen_name?: string };
            media?: { videos?: Array<{ url?: string; thumbnail_url?: string; format?: string; duration?: number }> };
          };
        };
        const videos = parsed.tweet?.media?.videos ?? [];
        const streams: ResolvedMediaStream[] = videos
          .filter(v => v?.url && /^https?:\/\//i.test(v.url))
          .map((v, i) => ({
            url: v.url!,
            label: `X / Twitter Video ${i + 1} · MP4`,
            kind: 'video',
            ext: 'mp4',
            quality: 'HD',
            mime: 'video/mp4',
            muxFamily: 'mp4-avc',
          }));
        if (streams.length > 0) {
          return {
            ok: true,
            sourceKind: 'webpage',
            title: (parsed.tweet?.text || 'X / Twitter Video').slice(0, 90),
            author: parsed.tweet?.author?.name || parsed.tweet?.author?.screen_name || 'X',
            thumb: videos[0]?.thumbnail_url,
            streams,
          };
        }
      }
    } catch { /* fallback to generic resolver below */ }
  }

  // TikTok public resolver fallback via TikWM JSON (no watermark / HD when available) before Cobalt
  if (platform === 'tiktok') {
    try {
      const tw = await arroxyHttp(`https://www.tikwm.com/api/?url=${encodeURIComponent(targetUrl)}&hd=1`, { timeoutMs: 9500 });
      if (tw.ok && tw.body) {
        const parsed = JSON.parse(tw.body) as {
          code?: number;
          data?: { title?: string; author?: { nickname?: string }; cover?: string; play?: string; hdplay?: string; music?: string };
        };
        const d = parsed.data;
        const streams: ResolvedMediaStream[] = [];
        if (d?.hdplay && /^https?:\/\//i.test(d.hdplay)) {
          streams.push({ url: d.hdplay, label: 'TikTok HD MP4', kind: 'video', ext: 'mp4', quality: 'HD', mime: 'video/mp4', muxFamily: 'mp4-avc' });
        }
        if (d?.play && /^https?:\/\//i.test(d.play) && d.play !== d.hdplay) {
          streams.push({ url: d.play, label: 'TikTok Standard MP4', kind: 'video', ext: 'mp4', quality: 'SD', mime: 'video/mp4', muxFamily: 'mp4-avc' });
        }
        if (d?.music && /^https?:\/\//i.test(d.music)) {
          streams.push({ url: d.music, label: 'TikTok Sound Audio · MP3', kind: 'audio', ext: 'mp3', mime: 'audio/mpeg' });
        }
        if (streams.length > 0) {
          return {
            ok: true,
            sourceKind: 'webpage',
            title: (d?.title || 'TikTok Video').slice(0, 90),
            author: d?.author?.nickname || 'TikTok',
            thumb: d?.cover,
            streams,
          };
        }
      }
    } catch { /* fallback to Cobalt/OpenWeb */ }
  }

  return resolveMediaInApp(targetUrl, extractorUrl, fmt);
}
