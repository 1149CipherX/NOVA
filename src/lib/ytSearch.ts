// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · YOUTUBE & YOUTUBE MUSIC SEARCH ENGINE (`src/lib/ytSearch.ts`)
// Searches playlists, music, lectures, and videos inside NOVA:
//   1) Android APK native bridge (`NovaNative.searchYouTubeNative` / RSS feed)
//   2) Direct URL / ID resolution (`youtube-oembed`)
//   3) Optional user-configured Piped/Invidious search host
//   4) Curated offline-searchable Music & Study library
// ═════════════════════════════════════════════════════════════════════════════
import { getNovaNativeBridge } from './androidBridge';
import { netJson } from './netClient';
import { lsGet, lsSet } from './storage';
import { YT_DEFAULT_PLAYLISTS, getSavedYtPlaylists, parseYtInput } from './ytMusicPlayer';

export type YtSearchMode = 'all' | 'music' | 'playlist' | 'study';

export interface YtSearchResult {
  id: string;
  kind: 'video' | 'playlist';
  title: string;
  author: string;
  durationText?: string;
  thumb: string;
  url: string;
  source: 'native' | 'rss' | 'piped' | 'oembed' | 'curated';
}

export const YT_SEARCH_HIST_KEY = 'nova_yt_search_hist';
export const YT_SEARCH_HOST_KEY = 'nova_yt_search_host';

export const CURATED_YT_DISCOVERY: YtSearchResult[] = [
  ...YT_DEFAULT_PLAYLISTS.map(p => ({
    id: p.id,
    kind: (p.kind === 'video' ? 'video' : 'playlist') as 'video' | 'playlist',
    title: p.title,
    author: p.author || p.vibe,
    durationText: 'Playlist',
    thumb: '',
    url: p.url,
    source: 'curated' as const,
  })),
  {
    id: 'jfKfPfyJRdk',
    kind: 'video',
    title: 'lofi hip hop radio — beats to relax/study to',
    author: 'Lofi Girl',
    durationText: 'Live Radio',
    thumb: 'https://i.ytimg.com/vi/jfKfPfyJRdk/hqdefault.jpg',
    url: 'https://www.youtube.com/watch?v=jfKfPfyJRdk',
    source: 'curated',
  },
  {
    id: '4xDzrJKXOOY',
    kind: 'video',
    title: 'synthwave radio — chill synth / retro beats to study to',
    author: 'Lofi Girl',
    durationText: 'Live Radio',
    thumb: 'https://i.ytimg.com/vi/4xDzrJKXOOY/hqdefault.jpg',
    url: 'https://www.youtube.com/watch?v=4xDzrJKXOOY',
    source: 'curated',
  },
  {
    id: '5qap5aO4i9A',
    kind: 'video',
    title: 'Deep Focus Ambient Study Soundscape',
    author: 'Focus Music',
    durationText: 'Mix',
    thumb: 'https://i.ytimg.com/vi/5qap5aO4i9A/hqdefault.jpg',
    url: 'https://www.youtube.com/watch?v=5qap5aO4i9A',
    source: 'curated',
  },
  {
    id: 'PL8dPuuaLjXtN0ge7yDk_UA0ldZJdhwkoV',
    kind: 'playlist',
    title: 'Crash Course Physics · Complete Series',
    author: 'CrashCourse',
    durationText: 'Playlist',
    thumb: '',
    url: 'https://www.youtube.com/playlist?list=PL8dPuuaLjXtN0ge7yDk_UA0ldZJdhwkoV',
    source: 'curated',
  },
  {
    id: 'PL8dPuuaLjXtNlUrzyH5r6jN9ulIgZBpdo',
    kind: 'playlist',
    title: 'Crash Course Computer Science · Complete Series',
    author: 'CrashCourse',
    durationText: 'Playlist',
    thumb: '',
    url: 'https://www.youtube.com/playlist?list=PL8dPuuaLjXtNlUrzyH5r6jN9ulIgZBpdo',
    source: 'curated',
  },
  {
    id: 'PLZHQObOWTQDMsr9K-rj53DwVRMYO3t5Yr',
    kind: 'playlist',
    title: 'Essence of Calculus · 3Blue1Brown',
    author: '3Blue1Brown',
    durationText: 'Playlist',
    thumb: '',
    url: 'https://www.youtube.com/playlist?list=PLZHQObOWTQDMsr9K-rj53DwVRMYO3t5Yr',
    source: 'curated',
  },
];

export function getYtSearchHistory(): string[] {
  const raw = lsGet<unknown>(YT_SEARCH_HIST_KEY, []);
  return Array.isArray(raw) ? raw.filter((s): s is string => typeof s === 'string' && s.trim().length > 0).slice(0, 12) : [];
}

export function recordYtSearchHistory(q: string): string[] {
  const clean = q.trim().slice(0, 80);
  if (clean.length < 2) return getYtSearchHistory();
  const next = [clean, ...getYtSearchHistory().filter(x => x.toLowerCase() !== clean.toLowerCase())].slice(0, 12);
  lsSet(YT_SEARCH_HIST_KEY, next);
  return next;
}

export function getYtSearchHost(): string {
  const raw = lsGet<string>(YT_SEARCH_HOST_KEY, '');
  return typeof raw === 'string' ? raw.trim() : '';
}

export function setYtSearchHost(url: string): { ok: true; url: string } | { ok: false; error: string } {
  const clean = url.trim().replace(/\/+$/, '');
  if (!clean) {
    lsSet(YT_SEARCH_HOST_KEY, '');
    return { ok: true, url: '' };
  }
  try {
    const u = new URL(clean);
    if (u.protocol !== 'https:' && u.protocol !== 'http:') {
      return { ok: false, error: 'Use an http:// or https:// Piped or Invidious API URL.' };
    }
    lsSet(YT_SEARCH_HOST_KEY, clean);
    return { ok: true, url: clean };
  } catch {
    return { ok: false, error: 'Enter a valid search host URL (for example https://pipedapi.kavin.rocks).' };
  }
}

export async function searchYouTubeCatalog(
  rawQuery: string,
  mode: YtSearchMode = 'all',
): Promise<{ results: YtSearchResult[]; note: string | null }> {
  const q = rawQuery.trim();
  if (!q) {
    return { results: CURATED_YT_DISCOVERY, note: null };
  }

  recordYtSearchHistory(q);
  const results: YtSearchResult[] = [];
  const seen = new Set<string>();
  const push = (item: YtSearchResult) => {
    const key = `${item.kind}:${item.id}`;
    if (!item.id || seen.has(key)) return;
    seen.add(key);
    results.push(item);
  };

  // 1. Direct link / ID pasted into Search bar
  const direct = parseYtInput(q);
  if (direct) {
    const targetUrl = direct.kind === 'video'
      ? `https://www.youtube.com/watch?v=${encodeURIComponent(direct.id)}`
      : `https://www.youtube.com/playlist?list=${encodeURIComponent(direct.id)}`;
    const oembed = await netJson<{ title?: string; author_name?: string; thumbnail_url?: string }>({
      providerId: 'youtube-oembed',
      url: `https://www.youtube.com/oembed?url=${encodeURIComponent(targetUrl)}&format=json`,
      timeoutMs: 6500,
    });
    push({
      id: direct.id,
      kind: direct.kind,
      title: oembed.ok && oembed.data?.title ? oembed.data.title : `YouTube ${direct.kind === 'video' ? 'Track' : 'Playlist'} (${direct.id})`,
      author: oembed.ok && oembed.data?.author_name ? oembed.data.author_name : 'YouTube',
      thumb: oembed.ok && oembed.data?.thumbnail_url ? oembed.data.thumbnail_url : (direct.kind === 'video' ? `https://i.ytimg.com/vi/${direct.id}/hqdefault.jpg` : ''),
      url: targetUrl,
      source: 'oembed',
    });
  }

  // 2. Android APK native search (bypasses WebView CORS cleanly)
  const nativeBridge = getNovaNativeBridge();
  let note: string | null = null;
  if (nativeBridge?.searchYouTubeNative) {
    try {
      const effectiveQuery = mode === 'music' ? `${q} music` : mode === 'study' ? `${q} lecture study` : q;
      const rawJson = nativeBridge.searchYouTubeNative(effectiveQuery, mode);
      const parsed = JSON.parse(rawJson || '{}') as {
        ok?: boolean;
        note?: string;
        items?: { id?: string; kind?: 'video' | 'playlist'; title?: string; author?: string; durationText?: string; thumb?: string }[];
      };
      if (parsed?.ok && Array.isArray(parsed.items)) {
        for (const row of parsed.items) {
          if (!row?.id || !row?.title) continue;
          const kind = row.kind === 'playlist' ? 'playlist' : 'video';
          push({
            id: row.id,
            kind,
            title: row.title,
            author: row.author || 'YouTube',
            durationText: row.durationText,
            thumb: row.thumb || (kind === 'video' ? `https://i.ytimg.com/vi/${row.id}/mqdefault.jpg` : ''),
            url: kind === 'video' ? `https://www.youtube.com/watch?v=${row.id}` : `https://www.youtube.com/playlist?list=${row.id}`,
            source: 'native',
          });
        }
      } else if (parsed?.note) {
        note = parsed.note;
      }
    } catch { /* fall through to optional host / curated */ }
  }

  // 3. Optional user-configured Piped / Invidious search API
  const host = getYtSearchHost();
  if (host) {
    const pipedFilter = mode === 'music' ? 'music_songs' : mode === 'playlist' ? 'playlists' : 'all';
    const pipedUrl = `${host}/search?q=${encodeURIComponent(q)}&filter=${encodeURIComponent(pipedFilter)}`;
    const pipedRes = await netJson<{ items?: { url?: string; title?: string; uploaderName?: string; thumbnail?: string; duration?: number; type?: string }[] }>({
      providerId: 'youtube-search',
      url: pipedUrl,
      timeoutMs: 8000,
    });
    if (pipedRes.ok && Array.isArray(pipedRes.data?.items)) {
      for (const row of pipedRes.data.items.slice(0, 18)) {
        const parsed = parseYtInput(row.url || '');
        if (!parsed || !row.title) continue;
        const mins = typeof row.duration === 'number' && row.duration > 0
          ? `${Math.floor(row.duration / 60)}:${String(row.duration % 60).padStart(2, '0')}`
          : undefined;
        push({
          id: parsed.id,
          kind: parsed.kind,
          title: row.title,
          author: row.uploaderName || 'YouTube',
          durationText: mins,
          thumb: row.thumbnail || (parsed.kind === 'video' ? `https://i.ytimg.com/vi/${parsed.id}/mqdefault.jpg` : ''),
          url: parsed.kind === 'video' ? `https://www.youtube.com/watch?v=${parsed.id}` : `https://www.youtube.com/playlist?list=${parsed.id}`,
          source: 'piped',
        });
      }
    }
  }

  // 4. Local matching across saved & curated library
  const qLc = q.toLowerCase();
  const savedPool: YtSearchResult[] = getSavedYtPlaylists().map(p => ({
    id: p.id,
    kind: p.kind === 'video' ? 'video' : 'playlist',
    title: p.title,
    author: p.author || p.vibe,
    durationText: p.kind === 'video' ? 'Saved Track' : 'Saved Playlist',
    thumb: p.kind === 'video' ? `https://i.ytimg.com/vi/${p.id}/mqdefault.jpg` : '',
    url: p.url,
    source: 'curated',
  }));
  for (const item of [...savedPool, ...CURATED_YT_DISCOVERY]) {
    if (
      item.title.toLowerCase().includes(qLc) ||
      item.author.toLowerCase().includes(qLc) ||
      (mode === 'study' && /physics|computer|calculus|study|lofi|focus/i.test(item.title))
    ) {
      push(item);
    }
  }

  if (!results.length && !nativeBridge?.searchYouTubeNative && !host) {
    note = 'Web preview mode only matches saved playlists or pasted links unless you set a Piped/Invidious search host or run the Glasiar Android APK.';
  } else if (!results.length && !note) {
    note = 'No live matches returned — paste any YouTube / YT Music link or playlist ID above to play immediately.';
  }

  return { results, note };
}

export async function fetchYtPlaylistTracks(playlistId: string): Promise<YtSearchResult[]> {
  const nativeBridge = getNovaNativeBridge();
  if (nativeBridge?.fetchYtPlaylistFeedNative) {
    try {
      const raw = nativeBridge.fetchYtPlaylistFeedNative(playlistId);
      const parsed = JSON.parse(raw || '{}') as {
        ok?: boolean;
        items?: { id?: string; title?: string; author?: string; thumb?: string }[];
      };
      if (parsed?.ok && Array.isArray(parsed.items)) {
        return parsed.items
          .filter(x => x?.id && x?.title)
          .map(x => ({
            id: x.id!,
            kind: 'video' as const,
            title: x.title!,
            author: x.author || 'YouTube',
            thumb: x.thumb || `https://i.ytimg.com/vi/${x.id}/mqdefault.jpg`,
            url: `https://www.youtube.com/watch?v=${x.id}`,
            source: 'rss' as const,
          }));
      }
    } catch { /* fallback below */ }
  }
  const host = getYtSearchHost();
  if (host) {
    const res = await netJson<{ relatedStreams?: { url?: string; title?: string; uploaderName?: string; thumbnail?: string; duration?: number }[] }>({
      providerId: 'youtube-search',
      url: `${host}/playlists/${encodeURIComponent(playlistId)}`,
      timeoutMs: 8000,
    });
    if (res.ok && Array.isArray(res.data?.relatedStreams)) {
      return res.data.relatedStreams.flatMap(row => {
        const parsed = parseYtInput(row.url || '');
        if (!parsed || !row.title) return [];
        return [{
          id: parsed.id,
          kind: 'video' as const,
          title: row.title,
          author: row.uploaderName || 'YouTube',
          thumb: row.thumbnail || `https://i.ytimg.com/vi/${parsed.id}/mqdefault.jpg`,
          url: `https://www.youtube.com/watch?v=${parsed.id}`,
          source: 'piped' as const,
        }];
      });
    }
  }
  return [];
}
