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
import { getYtSearchHost } from './ytSearch';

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
            return {
              url: s.url!,
              label: s.label || (kind === 'audio' ? 'Audio stream' : 'Video stream'),
              kind,
              mime: s.mime,
              ext: s.ext || extFromMimeOrUrl(s.mime, s.url!, kind),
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
    return {
      ok: true,
      sourceKind: 'direct',
      streams: [{
        url: targetUrl,
        label: audioLike ? 'Direct Audio' : 'Direct Video',
        kind,
        ext: extFromMimeOrUrl(undefined, targetUrl, kind),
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
    return {
      ok: true,
      sourceKind: 'direct',
      streams: [{
        url: targetUrl,
        label: `Direct ${kind.toUpperCase()} (${head.data.ct.split(';')[0]})`,
        kind,
        mime: head.data.ct,
        ext: extFromMimeOrUrl(head.data.ct, targetUrl, kind),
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
        found.set(abs, {
          url: abs,
          label,
          kind,
          ext: extFromMimeOrUrl(undefined, abs, kind),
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

// ── Native-proxied YouTube InnerTube player chain ────────────────────────────
// Runs through the APK's CORS-free `arroxy_http` bridge. Only direct `url`
// formats are accepted: signatureCipher/cipher payloads are never decrypted and
// login/anti-bot gates are reported, never bypassed.

interface InnerTubeClient {
  label: string;
  clientName: string;
  clientVersion: string;
  clientId: string;
  userAgent: string;
  extra: Record<string, string | number>;
}

const YT_INNERTUBE_CLIENTS: InnerTubeClient[] = [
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
  if (mode === 'audio') {
    const mime = rawMime || 'audio/mp4';
    const ext = extFromMimeOrUrl(mime, url, 'audio');
    const kbps = format.bitrate && format.bitrate > 0 ? `${Math.round(format.bitrate / 1000)} kbps` : 'Audio';
    return {
      url,
      label: `Audio only · ${kbps} · ${ext.toUpperCase()}`,
      kind: 'audio',
      quality: kbps,
      mime,
      ext,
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

  for (const client of YT_INNERTUBE_CLIENTS) {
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
      note: `YouTube blocked stream access for this video (${blocked[0]}). Arroxy does not bypass sign-in or anti-bot checks; try another video, a Piped/Invidious host, or export to yt-dlp Batch Script.`,
    };
  }
  if (sawCipherOnly) {
    return {
      ok: false,
      sourceKind: 'none',
      streams: [],
      note: 'YouTube only returned signature-protected stream URLs (signatureCipher) for this video. Arroxy does not decrypt stream signatures; try a Piped/Invidious host or export to yt-dlp Batch Script.',
    };
  }
  if (sawOkEmpty) {
    return {
      ok: false,
      sourceKind: 'none',
      streams: [],
      note: 'YouTube returned no playable formats for this video on its Android/iOS clients (it may be age-, region- or DRM-restricted). Try a Piped/Invidious host or export to yt-dlp Batch Script.',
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
        if (!v?.url || v.videoOnly) continue;
        const mime = v.mimeType || 'video/mp4';
        streams.push({
          url: v.url,
          label: `${v.quality || 'Video'} · ${(v.format || 'MP4').toUpperCase()}`,
          kind: 'video',
          quality: v.quality,
          mime,
          ext: extFromMimeOrUrl(mime, v.url, 'video'),
          sizeText: fmtSizeShort(v.contentLength),
        });
      }
      for (const a of d.audioStreams || []) {
        if (!a?.url) continue;
        const mime = a.mimeType || 'audio/mp4';
        streams.push({
          url: a.url,
          label: `Audio · ${a.quality || (a.bitrate ? `${Math.round(a.bitrate / 1000)}kbps` : 'M4A')}`,
          kind: 'audio',
          quality: a.quality,
          mime,
          ext: extFromMimeOrUrl(mime, a.url, 'audio'),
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
        streams.push({
          url: v.url,
          label: `${v.qualityLabel || '360p'} · ${(v.container || 'MP4').toUpperCase()}`,
          kind: 'video',
          quality: v.qualityLabel,
          mime,
          ext: extFromMimeOrUrl(mime, v.url, 'video'),
          sizeText: fmtSizeShort(v.clen ? Number(v.clen) : undefined),
        });
      }
      for (const a of d.adaptiveFormats || []) {
        if (!a?.url || !(a.type || '').toLowerCase().startsWith('audio/')) continue;
        const kbps = a.bitrate ? `${Math.round(Number(a.bitrate) / 1000)}kbps` : 'Audio';
        streams.push({
          url: a.url,
          label: `Audio · ${kbps} ${(a.container || 'M4A').toUpperCase()}`,
          kind: 'audio',
          quality: kbps,
          mime: a.type,
          ext: extFromMimeOrUrl(a.type, a.url, 'audio'),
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
  if (ytId && getNovaNativeBridge()?.searchYouTubeNative) {
    const yt = await tryInnerTubeYouTube(ytId, fmt).catch(() => null);
    if (yt && yt.ok && yt.streams.length > 0) return yt;
    if (yt && !yt.ok) {
      nativeYtNote = yt.note;
      nativeYtGated = Boolean(yt.youtubeGated);
    }
  }
  const failWithYtNote = (note: string, extra?: Partial<ArroxyResolutionResult>): ArroxyResolutionResult => ({
    ok: false,
    sourceKind: 'none',
    streams: [],
    note: nativeYtNote ? `${nativeYtNote} ${note}` : note,
    ...(nativeYtGated ? { youtubeGated: true } : {}),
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
        streams.push({
          url: data.url,
          label: data.filename || (wantAudio ? `Audio (${fmt.toUpperCase()})` : `Video (${fmt})`),
          kind,
          ext: extFromMimeOrUrl(undefined, data.url, kind),
        });
      }
      if (Array.isArray(data.picker)) {
        data.picker.forEach((p, idx) => {
          if (!p?.url || !/^https?:\/\//i.test(p.url)) return;
          const kind: 'video' | 'audio' = p.type === 'audio' ? 'audio' : 'video';
          streams.push({
            url: p.url,
            label: `Stream ${idx + 1} (${p.type || kind})`,
            kind,
            ext: extFromMimeOrUrl(undefined, p.url, kind),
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
