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
}

export interface ArroxyResolutionResult {
  ok: boolean;
  sourceKind: 'direct' | 'webpage' | 'cobalt' | 'piped' | 'invidious' | 'none';
  title?: string;
  author?: string;
  thumb?: string;
  streams: ResolvedMediaStream[];
  note?: string;
  turnstileBlocked?: boolean;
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
    return {
      ok: false,
      sourceKind: 'none',
      streams: [],
      note: 'Enter a valid http(s) Cobalt, Piped, Invidious, or Local Termux (127.0.0.1:9000) endpoint URL.',
    };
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
        return {
          ok: false,
          sourceKind: 'none',
          streams: [],
          turnstileBlocked: true,
          note: `Public ${epHost} requires Turnstile browser captcha (${code}). Tap "Local Termux (127.0.0.1:9000)", configure a self-hosted Cobalt / Piped / Invidious host, paste any direct/webpage video URL, or use "yt-dlp Batch Script".`,
        };
      }
      return {
        ok: false,
        sourceKind: 'none',
        streams: [],
        note: `Extractor (${epHost}) returned: ${code}`,
      };
    } catch { /* fallback to generic error below */ }
  }

  return {
    ok: false,
    sourceKind: 'none',
    streams: [],
    note: cobaltRes.error
      ? `Extractor (${epHost}) unreachable: ${cobaltRes.error}`
      : `Could not resolve a downloadable video/audio stream from ${epHost}.`,
  };
}
