import { Combine, Copy, Download, ExternalLink, Film, FolderOpen, Image as ImageIcon, Music, Play, Plus, RefreshCw, Server, Terminal as TerminalIcon, Trash2, Video, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { getNovaNativeBridge } from '@/lib/androidBridge';
import {
  detectArroxyPlatform, extractPlaylistCandidates, isDirectExtensionUrl, parseYouTubeVideoId, pickMuxPair,
  resolveMediaInApp, resolveMultiPlatformMedia,
  type ArroxyHistoryEntry, type ArroxyMuxPair, type PlaylistTrackCandidate, type ResolvedMediaStream,
} from '@/lib/arroxyResolve';
import { sfx } from '@/lib/sfx';
import { addMediaBlobToLibrary, engine, getTracks } from '@/lib/mediaPlayer';
import { MAX_MEDIA_DOWNLOAD_BYTES, netDownloadBlob, netJson, netRequest, useOnlineStatus } from '@/lib/netClient';
import { lsGet, lsRemove } from '@/lib/storage';
import { copyText, download, fmtBytes, normalizeSaveFilename, supportsSaveFilePicker, timeAgo, toast, uid } from '@/lib/utils';
import { getYtSearchHost } from '@/lib/ytSearch';
import { Btn, Chip, Empty, ErrorAlert, Modal, ModuleShell, Progress, Section, Tabs, useLocalState, type ModuleProps } from '@/components/ui';
import { cn } from '@/utils/cn';
import { useBrand } from '@/lib/brand';

interface QueueItem { id: string; url: string; fmt: string }
type ArroxyPlatform = 'termux' | 'linux' | 'windows';
interface YtPreview { id: string | null; title: string; author: string; thumb: string }
type ArroxySaveDest = 'downloads' | 'ask-folder' | 'player';
interface DownloadPromptState { defaultName: string; name: string; dest: ArroxySaveDest; overrideStreamUrl?: string; streamKind?: 'video' | 'audio'; muxPair?: ArroxyMuxPair }
const bashQuote = (value: string) => `'${value.replace(/'/g, `'"'"'`)}'`;
const psQuote = (value: string) => `'${value.replace(/'/g, `''`)}'`;

/** Picks a stream that can be saved as a complete file without manual muxing. */
export function pickAutoDownloadStream(streams: ResolvedMediaStream[], wantAudio: boolean): ResolvedMediaStream | null {
  if (wantAudio) return streams.find(s => s.kind === 'audio') ?? null;
  return streams.find(s => s.kind === 'video' && !s.videoOnly) ?? null;
}

/** Re-types a cached blob from its filename extension (the /media/ handler serves octet-stream). */
export function mimeFromExtension(name: string, kind: 'video' | 'audio'): string {
  const ext = (name.split('?')[0].split('#')[0].match(/\.([a-z0-9]{2,5})$/i)?.[1] || '').toLowerCase();
  switch (ext) {
    case 'mp3': return 'audio/mpeg';
    case 'm4a': case 'aac': return 'audio/mp4';
    case 'wav': return 'audio/wav';
    case 'ogg': case 'opus': return 'audio/ogg';
    case 'flac': return 'audio/flac';
    case 'webm': return kind === 'audio' ? 'audio/webm' : 'video/webm';
    case 'mkv': return 'video/x-matroska';
    case 'mov': return 'video/quicktime';
    default: return kind === 'audio' ? 'audio/mp4' : 'video/mp4';
  }
}

/** Forces a native-muxed output filename to end with .mp4. */
export function ensureMp4Name(name: string): string {
  const clean = normalizeSaveFilename(name, 'nova-muxed.mp4');
  return /\.[a-z0-9]{2,5}$/i.test(clean) ? clean.replace(/\.[a-z0-9]{2,5}$/i, '.mp4') : `${clean}.mp4`;
}

export interface NativeMuxStartResult {
  ok: boolean;
  message?: string;
  finalName?: string;
  mode?: 'mux-mp4' | 'mux-player';
}

/**
 * Validates a resolved H.264/MP4 + M4A/AAC adaptive pair and starts the native
 * MediaExtractor + MediaMuxer download through the APK bridge.
 */
export function startNativeMux(
  bridge: { downloadMediaToDeviceNative?: (url: string, filename: string, mode: string) => string } | undefined | null,
  pair: ArroxyMuxPair,
  outName: string,
  dest: ArroxySaveDest,
): NativeMuxStartResult {
  for (const raw of [pair.video.url, pair.audio.url]) {
    try {
      const u = new URL(raw);
      if (!['http:', 'https:'].includes(u.protocol)) throw new Error('bad');
    } catch {
      return { ok: false, message: 'Invalid stream URL in the adaptive pair — re-resolve the link and try again.' };
    }
  }
  if (!bridge?.downloadMediaToDeviceNative) {
    return { ok: false, message: 'On-device H.264 + AAC muxing runs inside the Glasiar APK only. In browser preview, tap Save on the video-only and audio-only streams separately, or queue this link in the yt-dlp Batch Script for a muxed MP4.' };
  }
  const finalName = ensureMp4Name(outName);
  const mode: 'mux-mp4' | 'mux-player' = dest === 'player' ? 'mux-player' : 'mux-mp4';
  try {
    const nativeRes = JSON.parse(bridge.downloadMediaToDeviceNative(
      JSON.stringify({ videoUrl: pair.video.url, audioUrl: pair.audio.url }),
      finalName,
      mode,
    ) || '{}') as { ok?: boolean; message?: string };
    if (nativeRes?.ok) {
      return { ok: true, message: nativeRes.message || 'Muxing H.264 video + AAC audio on-device…', finalName, mode };
    }
    return { ok: false, message: nativeRes?.message || 'Native MP4 mux could not start. Try the yt-dlp Batch Script instead.' };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : 'Native MP4 mux could not start.' };
  }
}

/** YouTube & video/audio downloader + Termux/Linux/PowerShell yt-dlp batch generator. */
export function Arroxy({ onBack, onNavigate }: ModuleProps) {
  const b = useBrand();
  const online = useOnlineStatus();
  const [modeTab, setModeTab] = useState<'inapp' | 'script'>('inapp');
  const [queue, setQueue] = useLocalState<QueueItem[]>('nova_arroxy_queue', []);
  const [history, setHistory] = useLocalState<ArroxyHistoryEntry[]>('nova_arroxy_history', []);
  const [url, setUrl] = useState(() => {
    const prefill = lsGet<string>('nova_arroxy_prefill', '');
    return typeof prefill === 'string' && prefill ? prefill : '';
  });
  const activeNativeJobRef = useRef<{ sourceUrl: string; fmt: string; audio: boolean }>({ sourceUrl: '', fmt: 'best', audio: false });
  const pushHistory = (entry: Omit<ArroxyHistoryEntry, 'id' | 'at'>) => {
    setHistory(prev => [{ ...entry, id: uid(), at: new Date().toISOString() }, ...prev].slice(0, 40));
  };
  const [lastSavedTrackName, setLastSavedTrackName] = useState<string | null>(null);

  useEffect(() => {
    const prefill = lsGet<string>('nova_arroxy_prefill', '');
    if (prefill) {
      setUrl(prefill);
      lsRemove('nova_arroxy_prefill');
    }
    const onNativeDl = (ev: Event) => {
      const detail = (ev as CustomEvent<{
        stage?: string; percent?: number; receivedBytes?: number; totalBytes?: number;
        filename?: string; mode?: string; localUrl?: string; message?: string;
      }>).detail;
      if (!detail || typeof detail !== 'object') return;
      const job = activeNativeJobRef.current;
      if (detail.stage === 'starting' || detail.stage === 'downloading') {
        setDlProgress(typeof detail.percent === 'number' ? Math.max(0.05, detail.percent / 100) : 0.35);
        setBusyMsg(detail.message || 'Downloading natively inside app…');
      } else if (detail.stage === 'done') {
        if (detail.mode === 'player-cache' || detail.mode === 'mux-player') {
          if (!detail.localUrl) {
            setBusyMsg(null);
            setDlProgress(null);
            setDlError('The cached stream could not be exposed to NOVA Player. Try again, or use the yt-dlp Batch Script for this link.');
            return;
          }
          setBusyMsg('Importing into Offline Media Player…');
          setDlProgress(0.95);
          void netDownloadBlob({
            providerId: 'arroxy-api',
            url: detail.localUrl,
            maxBytes: MAX_MEDIA_DOWNLOAD_BYTES,
            allowOfflineProbe: true,
          }).then(async blobRes => {
            setBusyMsg(null);
            setDlProgress(null);
            if (!blobRes.ok) {
              setDlError(blobRes.error.message);
              return;
            }
            const name = detail.filename || 'nova-media.mp4';
            const kind: 'audio' | 'video' = job.audio ? 'audio' : 'video';
            // The native /media/ handler always serves application/octet-stream, so
            // re-type the downloaded blob from the filename before storing it.
            const typed = blobRes.data.type && blobRes.data.type !== 'application/octet-stream'
              ? blobRes.data
              : blobRes.data.slice(0, blobRes.data.size, mimeFromExtension(name, kind));
            const savedTrack = await addMediaBlobToLibrary(typed, name, kind);
            setLastSavedTrackName(savedTrack.name);
            pushHistory({
              filename: savedTrack.name,
              sourceUrl: job.sourceUrl,
              fmt: job.fmt,
              size: savedTrack.size,
              dest: 'player',
              trackId: savedTrack.id,
            });
            toast('Saved to Offline Media Player', { body: `${savedTrack.name} (${fmtBytes(savedTrack.size)})`, moduleId: 'media' });
          });
        } else {
          setBusyMsg(null);
          setDlProgress(null);
          const name = detail.filename || 'nova-media.mp4';
          pushHistory({
            filename: name,
            sourceUrl: job.sourceUrl,
            fmt: job.fmt,
            size: detail.receivedBytes || detail.totalBytes || 0,
            dest: 'downloads',
          });
          toast('Download complete', { body: detail.message || name });
        }
      } else if (detail.stage === 'error') {
        setBusyMsg(null);
        setDlProgress(null);
        setDlError(detail.message || 'Native download failed.');
      }
    };
    window.addEventListener('nova:arroxy-download', onNativeDl);
    return () => window.removeEventListener('nova:arroxy-download', onNativeDl);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [serverTestMsg, setServerTestMsg] = useState<string | null>(null);
  const [fmt, setFmt] = useState('best');
  const [platform, setPlatform] = useState<ArroxyPlatform>('termux');
  const [allowPlaylist, setAllowPlaylist] = useState(true);
  const [embedSubs, setEmbedSubs] = useState(false);
  const [embedMeta, setEmbedMeta] = useState(true);
  const [extraFlags, setExtraFlags] = useState('');
  const [outDir, setOutDir] = useState('~/storage/shared/Arroxy');
  const [script, setScript] = useState<string | null>(null);

  // In-app downloader state
  const [extractorUrl, setExtractorUrl] = useLocalState<string>('nova_arroxy_endpoint', 'https://api.cobalt.tools');
  const [preview, setPreview] = useState<YtPreview | null>(null);
  const [resolvedStreams, setResolvedStreams] = useState<ResolvedMediaStream[]>([]);
  const [busyMsg, setBusyMsg] = useState<string | null>(null);
  const [dlProgress, setDlProgress] = useState<number | null>(null);
  const [dlError, setDlError] = useState<string | null>(null);
  const [resolvedDirectUrl, setResolvedDirectUrl] = useState<string | null>(null);
  const [officialEmbedUrl, setOfficialEmbedUrl] = useState<string | null>(null);
  const [dlPrompt, setDlPrompt] = useState<DownloadPromptState | null>(null);
  const abortDlRef = useRef<AbortController | null>(null);
  const [playlistItems, setPlaylistItems] = useState<PlaylistTrackCandidate[]>([]);
  const [playlistTitle, setPlaylistTitle] = useState('');
  const [playlistSelected, setPlaylistSelected] = useState<Record<string, boolean>>({});
  const [batchBusy, setBatchBusy] = useState<{ done: number; total: number; current: string } | null>(null);
  const batchCancelRef = useRef(false);

  const firstUrl = url.split(/\r?\n/).map(s => s.trim()).find(Boolean) ?? '';
  const detectedSource = detectArroxyPlatform(firstUrl);
  const savedSearchHost = getYtSearchHost();
  const bestMuxPair = resolvedStreams.length > 0 ? pickMuxPair(resolvedStreams, fmt) : null;

  const loadPlaylistTracks = async () => {
    setDlError(null);
    if (!url.trim()) { toast('Paste a YouTube playlist URL, Archive.org item, or multi-line links'); return; }
    setBusyMsg('Extracting playlist tracks…');
    const res = await extractPlaylistCandidates(url);
    setBusyMsg(null);
    if (!res.ok || res.tracks.length === 0) {
      setDlError(res.error || 'No playlist tracks found.');
      return;
    }
    setPlaylistTitle(res.title);
    setPlaylistItems(res.tracks);
    const sel: Record<string, boolean> = {};
    res.tracks.forEach(t => { sel[t.id] = true; });
    setPlaylistSelected(sel);
    sfx('success', true);
    toast(`Loaded ${res.tracks.length} playlist tracks`, { body: res.title });
  };

  const downloadWholePlaylist = async (dest: 'player' | 'downloads') => {
    const chosen = playlistItems.filter(t => playlistSelected[t.id]);
    if (!chosen.length) { toast('Select at least 1 playlist track'); return; }
    if (!online) { setDlError('Connect to Wi-Fi or mobile data to download playlists.'); return; }
    batchCancelRef.current = false;
    setDlError(null);
    let okCount = 0;
    let failCount = 0;
    const wantAudio = fmt === 'mp3' || fmt === 'm4a' || fmt === 'flac';
    const nativeBridge = getNovaNativeBridge();

    const waitNativeFinish = () => new Promise<{ ok: boolean; localUrl?: string; filename?: string; size?: number; message?: string }>(resolve => {
      let settled = false;
      const timer = window.setTimeout(() => {
        if (!settled) { settled = true; window.removeEventListener('nova:arroxy-download', handler); resolve({ ok: false, message: 'Timed out' }); }
      }, 90000);
      const handler = (ev: Event) => {
        const d = (ev as CustomEvent<{ stage?: string; localUrl?: string; filename?: string; receivedBytes?: number; totalBytes?: number; message?: string }>).detail;
        if (!d) return;
        if ((d.stage === 'done' || d.stage === 'error') && !settled) {
          settled = true;
          window.clearTimeout(timer);
          window.removeEventListener('nova:arroxy-download', handler);
          resolve({ ok: d.stage === 'done', localUrl: d.localUrl, filename: d.filename, size: d.receivedBytes || d.totalBytes, message: d.message });
        }
      };
      window.addEventListener('nova:arroxy-download', handler);
    });

    for (let i = 0; i < chosen.length; i++) {
      if (batchCancelRef.current) break;
      const item = chosen[i];
      setBatchBusy({ done: i, total: chosen.length, current: item.title });
      try {
        const res = await resolveMultiPlatformMedia(item.url, extractorUrl, fmt);
        const picked = res.ok ? (pickAutoDownloadStream(res.streams, wantAudio) ?? res.streams[0]) : null;
        if (!picked) { failCount++; continue; }
        const ext = picked.ext || (wantAudio ? 'm4a' : 'mp4');
        const cleanTitle = (res.title || item.title || `track-${i + 1}`).replace(/[\\/:*?"<>|]+/g, ' ').trim().slice(0, 72);
        const outName = cleanTitle.toLowerCase().endsWith(`.${ext}`) ? cleanTitle : `${cleanTitle}.${ext}`;

        if (nativeBridge?.downloadMediaToDeviceNative) {
          const waitP = waitNativeFinish();
          const dlMode = dest === 'player' ? 'player-cache' : (picked.kind === 'audio' ? 'audio' : 'video');
          const nr = JSON.parse(nativeBridge.downloadMediaToDeviceNative(picked.url, outName, dlMode) || '{}') as { ok?: boolean };
          if (nr?.ok) {
            const done = await waitP;
            if (done.ok && dest === 'player' && done.localUrl) {
              const bRes = await netDownloadBlob({ providerId: 'arroxy-api', url: done.localUrl, maxBytes: MAX_MEDIA_DOWNLOAD_BYTES, allowOfflineProbe: true });
              if (bRes.ok) {
                const typed = bRes.data.type && bRes.data.type !== 'application/octet-stream' ? bRes.data : bRes.data.slice(0, bRes.data.size, mimeFromExtension(outName, picked.kind));
                const saved = await addMediaBlobToLibrary(typed, outName, picked.kind);
                pushHistory({ filename: saved.name, sourceUrl: item.url, fmt, size: saved.size, dest: 'player', trackId: saved.id });
                okCount++;
                continue;
              }
            } else if (done.ok) {
              pushHistory({ filename: done.filename || outName, sourceUrl: item.url, fmt, size: done.size || 0, dest: 'downloads' });
              okCount++;
              continue;
            }
          }
        }

        const dl = await fetchBlobWithProgress(picked.url, new AbortController().signal);
        if (dl.blob && dl.blob.size > 0) {
          if (dest === 'player') {
            const saved = await addMediaBlobToLibrary(dl.blob, outName, picked.kind);
            pushHistory({ filename: saved.name, sourceUrl: item.url, fmt, size: saved.size, dest: 'player', trackId: saved.id });
          } else {
            download(outName, dl.blob, dl.blob.type || 'application/octet-stream', { direct: true });
            pushHistory({ filename: outName, sourceUrl: item.url, fmt, size: dl.blob.size, dest: 'downloads' });
          }
          okCount++;
        } else {
          failCount++;
        }
      } catch {
        failCount++;
      }
    }
    setBatchBusy(null);
    setBusyMsg(null);
    setDlProgress(null);
    sfx(okCount > 0 ? 'success' : 'error', true);
    toast(`Playlist batch finished: ${okCount} saved`, {
      body: failCount > 0 ? `${failCount} item(s) could not be fetched directly — queue failed links in yt-dlp Script if gated.` : `${playlistTitle}`,
    });
  };

  const inspectLinkAndStreams = async () => {
    setDlError(null);
    setResolvedStreams([]);
    setOfficialEmbedUrl(null);
    if (!firstUrl) { toast('Paste a YouTube, TikTok, Instagram, Facebook, X, or media link first'); return; }
    if (detectedSource.isMagnet) {
      toast('Magnet URI detected', { body: 'Opening Magnet / .torrent Inspector in Open Cinema.' });
      onNavigate('cinema');
      return;
    }
    let parsedUrl: URL;
    try {
      parsedUrl = new URL(firstUrl);
      if (!['http:', 'https:'].includes(parsedUrl.protocol)) throw new Error('bad');
    } catch {
      setDlError('Enter a valid http(s) URL (YouTube, TikTok, Instagram, Facebook, X, Archive, or .mp4/.mp3) or magnet: link.');
      return;
    }

    const ytId = parseYouTubeVideoId(firstUrl);
    if (ytId) {
      const fallbackThumb = `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`;
      setBusyMsg('Loading video metadata & checking available streams…');
      const [oembed, resolved] = await Promise.all([
        netJson<{ title?: string; author_name?: string; thumbnail_url?: string }>({
          providerId: 'youtube-oembed',
          url: `https://www.youtube.com/oembed?url=${encodeURIComponent(firstUrl)}&format=json`,
          timeoutMs: 6500,
        }),
        resolveMediaInApp(firstUrl, extractorUrl, fmt),
      ]);
      setBusyMsg(null);
      if (oembed.ok && oembed.data?.title) {
        setPreview({
          id: ytId,
          title: oembed.data.title,
          author: oembed.data.author_name ?? 'YouTube Creator',
          thumb: oembed.data.thumbnail_url || fallbackThumb,
        });
      } else if (resolved.title) {
        setPreview({
          id: ytId,
          title: resolved.title,
          author: resolved.author || 'YouTube Creator',
          thumb: resolved.thumb || fallbackThumb,
        });
      } else {
        setPreview({ id: ytId, title: `YouTube Video (${ytId})`, author: oembed.ok ? 'Unknown author' : 'Preview', thumb: fallbackThumb });
      }
      setOfficialEmbedUrl(resolved.officialEmbedUrl ?? null);
      if (resolved.ok && resolved.streams.length > 0) {
        setResolvedStreams(resolved.streams);
        setResolvedDirectUrl(resolved.streams[0].url);
      } else if (resolved.note) {
        setServerTestMsg(resolved.note);
      }
      return;
    }

    // Multi-platform resolver: TikTok, Instagram, Facebook, X/Twitter, Archive.org, Direct Media, or OpenWeb
    setBusyMsg(`Probing ${detectedSource.label} streams…`);
    const resolved = await resolveMultiPlatformMedia(firstUrl, extractorUrl, fmt);
    setBusyMsg(null);
    const fallbackTitle = parsedUrl.pathname.split('/').filter(Boolean).pop()?.split('?')[0] || parsedUrl.hostname;
    setPreview({
      id: null,
      title: resolved.title || fallbackTitle,
      author: resolved.author || parsedUrl.hostname,
      thumb: resolved.thumb || '',
    });
    if (resolved.ok && resolved.streams.length > 0) {
      setResolvedStreams(resolved.streams);
      setResolvedDirectUrl(resolved.streams[0].url);
      toast(`Found ${resolved.streams.length} downloadable stream${resolved.streams.length > 1 ? 's' : ''}`);
    } else if (!isDirectExtensionUrl(firstUrl)) {
      setDlError(resolved.note || 'No embedded MP4/WebM/MP3 video stream found on that page. Try pasting a direct media link or using yt-dlp Batch Script.');
    }
  };

  const fetchBlobWithProgress = async (streamUrl: string, signal: AbortSignal): Promise<{ blob: Blob | null; error?: string }> => {
    const res = await netDownloadBlob({
      providerId: 'arroxy-api',
      url: streamUrl,
      timeoutMs: 60000,
      maxBytes: MAX_MEDIA_DOWNLOAD_BYTES,
      signal,
      onProgress: (received, total) => {
        setDlProgress(total && total > 0 ? Math.min(1, received / total) : 0.5);
        setBusyMsg(`Downloading… ${fmtBytes(received)}${total && total > 0 ? ` / ${fmtBytes(total)}` : ''}`);
      },
    });
    if (!res.ok) return { blob: null, error: res.error.message };
    return { blob: res.data };
  };

  const openDownloadPrompt = (defaultDest: ArroxySaveDest, overrideStream?: ResolvedMediaStream) => {
    setDlError(null);
    setLastSavedTrackName(null);
    if (!overrideStream) setResolvedDirectUrl(null);
    const linkToCheck = overrideStream?.url || firstUrl;
    if (!linkToCheck) { setDlError('Paste a YouTube, video page, or direct .mp4 / .mp3 link above before starting.'); return; }
    try {
      const u = new URL(linkToCheck);
      if (!['http:', 'https:'].includes(u.protocol)) throw new Error('bad');
    } catch {
      setDlError('Invalid link — paste a valid http(s) YouTube or media URL.');
      return;
    }
    const wantAudio = overrideStream ? overrideStream.kind === 'audio' : (fmt === 'mp3' || fmt === 'm4a' || fmt === 'flac');
    const ext = overrideStream?.ext || (wantAudio ? (fmt === 'flac' ? 'm4a' : fmt) : 'mp4');
    const baseName = (preview?.title || `nova-${parseYouTubeVideoId(firstUrl) ?? 'media'}`).replace(/[\\/:*?"<>|]+/g, ' ').trim();
    const defaultName = baseName.toLowerCase().endsWith(`.${ext}`) ? baseName : `${baseName}.${ext}`;
    setDlPrompt({ defaultName, name: defaultName, dest: defaultDest, overrideStreamUrl: overrideStream?.url, streamKind: overrideStream?.kind });
  };

  const runConfirmedDownload = async (outName: string, dest: ArroxySaveDest, overrideStreamUrl?: string, overrideKind?: 'video' | 'audio') => {
    setDlPrompt(null);
    setDlError(null);
    setLastSavedTrackName(null);
    if (!overrideStreamUrl) setResolvedDirectUrl(null);
    const sourceLink = overrideStreamUrl || firstUrl;
    if (!sourceLink) { setDlError('Paste a YouTube or direct .mp4 / .mp3 link above before starting.'); return; }
    if (!online) {
      setDlError('You are offline — connect to Wi-Fi or mobile data to download media, or queue this link in a Termux yt-dlp Batch Script.');
      return;
    }
    try {
      const u = new URL(sourceLink);
      if (!['http:', 'https:'].includes(u.protocol)) throw new Error('bad');
    } catch {
      setDlError('Invalid link — paste a valid http(s) YouTube or media URL.');
      return;
    }

    const wantAudio = overrideKind
      ? overrideKind === 'audio'
      : (fmt === 'mp3' || fmt === 'm4a' || fmt === 'flac' || /\.(mp3|m4a|aac|wav|ogg|flac)$/i.test(outName));

    // 1. Optional Legacy / Capacitor download bridge
    if (dest !== 'player') {
      try {
        const w = window as unknown as {
          NovaMediaBridge?: { downloadMedia?: (o: { url: string; format: string; filename: string }) => Promise<{ ok?: boolean; message?: string }> };
          Android?: { downloadMedia?: (url: string, format: string, filename: string) => void };
        };
        if (w.NovaMediaBridge?.downloadMedia) {
          setBusyMsg('Starting native device download…');
          const nr = await w.NovaMediaBridge.downloadMedia({ url: sourceLink, format: fmt, filename: outName });
          setBusyMsg(null);
          if (nr?.ok) { toast('Downloaded on device', { body: nr.message || outName }); return; }
        }
        if (w.Android?.downloadMedia) {
          w.Android.downloadMedia(sourceLink, fmt, outName);
          setBusyMsg(null);
          toast('Sent to Android Download Manager', { body: outName });
          return;
        }
      } catch { /* fall through */ }
    }

    abortDlRef.current?.abort();
    const ctrl = new AbortController();
    abortDlRef.current = ctrl;
    setDlProgress(0.05);

    let nativeAsyncPending = false;
    try {
      let targetStreamUrl = overrideStreamUrl || (isDirectExtensionUrl(firstUrl) ? firstUrl : '');
      if (!targetStreamUrl) {
        setBusyMsg(`Resolving ${detectedSource.label} stream…`);
        const resolved = await resolveMultiPlatformMedia(firstUrl, extractorUrl, fmt);
        setOfficialEmbedUrl(resolved.officialEmbedUrl ?? null);
        if (ctrl.signal.aborted) {
          toast('Download cancelled');
          return;
        }
        if (!resolved.ok || resolved.streams.length === 0) {
          setDlError(resolved.note || 'Could not resolve a direct video/audio stream. Try Local Termux (127.0.0.1:9000), a Piped/Invidious host, or yt-dlp Batch Script.');
          return;
        }
        setResolvedStreams(resolved.streams);
        if (resolved.title && !preview?.title) {
          setPreview({
            id: parseYouTubeVideoId(firstUrl),
            title: resolved.title,
            author: resolved.author || 'Video Source',
            thumb: resolved.thumb || '',
          });
        }
        const preferred = pickAutoDownloadStream(resolved.streams, wantAudio);
        if (!preferred) {
          setDlError(wantAudio
            ? 'No standalone audio track was returned for this link — only video streams are available. Tap Save on one of the streams below, or queue this link in yt-dlp Batch Script to extract audio.'
            : 'Only separate video-only and audio-only streams exist for this link (no muxed video + audio file). Tap Player or Save on an audio-only or video-only stream below, or queue this link in yt-dlp Batch Script for muxed output.');
          return;
        }
        targetStreamUrl = preferred.url;
      }

      setResolvedDirectUrl(targetStreamUrl);
      setBusyMsg('Downloading stream directly inside app…');
      activeNativeJobRef.current = { sourceUrl: firstUrl || sourceLink, fmt, audio: wantAudio };

      // Prefer native CORS-free downloader when running in Glasiar APK (both Downloads and Save in NOVA Player)
      const nativeBridge = getNovaNativeBridge();
      if ((dest === 'downloads' || dest === 'player') && nativeBridge?.downloadMediaToDeviceNative) {
        try {
          const dlMode = dest === 'player' ? 'player-cache' : (wantAudio ? 'audio' : 'video');
          const nativeRes = JSON.parse(nativeBridge.downloadMediaToDeviceNative(targetStreamUrl, outName, dlMode) || '{}') as { ok?: boolean; message?: string };
          if (nativeRes?.ok) {
            nativeAsyncPending = true;
            setBusyMsg(nativeRes.message || 'Downloading natively inside app…');
            setDlProgress(0.08);
            return;
          }
        } catch { /* fall back to WebView blob fetch */ }
      }

      const dl = await fetchBlobWithProgress(targetStreamUrl, ctrl.signal);
      if (ctrl.signal.aborted) {
        toast('Download cancelled');
        return;
      }
      if (dl.blob && dl.blob.size > 0) {
        if (dest === 'player') {
          const savedTrack = await addMediaBlobToLibrary(dl.blob, outName, wantAudio ? 'audio' : 'video');
          setLastSavedTrackName(savedTrack.name);
          pushHistory({
            filename: savedTrack.name,
            sourceUrl: firstUrl || sourceLink,
            fmt,
            size: savedTrack.size,
            dest: 'player',
            trackId: savedTrack.id,
          });
          toast('Saved to Offline Media Player', { body: `${savedTrack.name} (${fmtBytes(savedTrack.size)}) · ready in Media Player`, moduleId: 'media' });
        } else if (dest === 'ask-folder') {
          download(outName, dl.blob, dl.blob.type || (wantAudio ? 'audio/mpeg' : 'video/mp4'));
          pushHistory({ filename: outName, sourceUrl: firstUrl || sourceLink, fmt, size: dl.blob.size, dest: 'downloads' });
        } else {
          download(outName, dl.blob, dl.blob.type || (wantAudio ? 'audio/mpeg' : 'video/mp4'), { direct: true });
          pushHistory({ filename: outName, sourceUrl: firstUrl || sourceLink, fmt, size: dl.blob.size, dest: 'downloads' });
          toast('Download complete', { body: `${outName} (${fmtBytes(dl.blob.size)})` });
        }
      } else if (!/abort/i.test(dl.error || '')) {
        setDlError(dl.error || 'Direct stream CORS blocked blob caching inside browser preview, but a resolved stream link is ready below to open/download.');
      } else {
        toast('Download cancelled');
      }
    } finally {
      if (!nativeAsyncPending) {
        setBusyMsg(null);
        setDlProgress(null);
      }
    }
  };

  /** Opens the save dialog for the best muxable H.264 + AAC adaptive pair (or one specific video track). */
  const openMuxPrompt = (videoUrl?: string) => {
    setDlError(null);
    setLastSavedTrackName(null);
    const pair = pickMuxPair(resolvedStreams, fmt, videoUrl);
    if (!pair) {
      setDlError('No muxable H.264/MP4 video + M4A/AAC audio pair was found in the resolved streams. WebM/VP9/Opus, AV1 and other codecs stay out of on-device muxing — tap Save on individual streams or queue this link in the yt-dlp Batch Script.');
      return;
    }
    const baseName = (preview?.title || `nova-${parseYouTubeVideoId(firstUrl) ?? 'muxed'}`).replace(/[\\/:*?"<>|]+/g, ' ').trim();
    const defaultName = `${baseName || 'nova-muxed'}.mp4`;
    setDlPrompt({ defaultName, name: defaultName, dest: 'downloads', muxPair: pair });
  };

  const runConfirmedMux = async (outName: string, dest: ArroxySaveDest, pair: ArroxyMuxPair) => {
    setDlPrompt(null);
    setDlError(null);
    setLastSavedTrackName(null);
    if (!online) {
      setDlError('You are offline — connect to Wi-Fi or mobile data to mux adaptive streams, or queue this link in a Termux yt-dlp Batch Script.');
      return;
    }
    const nativeBridge = getNovaNativeBridge();
    setBusyMsg('Preparing native MP4 mux…');
    setDlProgress(0.02);
    const started = startNativeMux(nativeBridge, pair, outName, dest);
    if (started.ok) {
      activeNativeJobRef.current = { sourceUrl: firstUrl || pair.video.url, fmt, audio: false };
      setBusyMsg(started.message || 'Muxing H.264 video + AAC audio on-device…');
      setDlProgress(0.06);
      return;
    }
    setBusyMsg(null);
    setDlProgress(null);
    setDlError(started.message || 'Native MP4 mux could not start. Try the yt-dlp Batch Script instead.');
  };

  const add = () => {
    const rawLines = url.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    if (!rawLines.length) return;
    const valid: QueueItem[] = [];
    let rejected = 0;
    for (const u of rawLines) {
      try {
        const parsed = new URL(u);
        if (!['http:', 'https:'].includes(parsed.protocol) || !parsed.hostname || parsed.username || parsed.password) throw new Error('invalid');
        valid.push({ id: uid(), url: u, fmt });
      } catch { rejected++; }
    }
    if (!valid.length) { toast('No valid http(s) URL found', { body: 'Use full http(s) links without embedded credentials.' }); return; }
    setQueue([...queue, ...valid]);
    setUrl('');
    if (rejected > 0) toast(`Queued ${valid.length}, skipped ${rejected} invalid URL(s)`);
  };

  const fmtFlag = (f: string) =>
    f === 'mp3' ? '-x --audio-format mp3 --audio-quality 0'
      : f === 'm4a' ? '-x --audio-format m4a --audio-quality 0'
        : f === 'flac' ? '-x --audio-format flac'
          : f === '2160' ? '-f "bv*[height<=2160]+ba/b[height<=2160]/b"'
            : f === '1080' ? '-f "bv*[height<=1080]+ba/b[height<=1080]/b"'
              : f === '720' ? '-f "bv*[height<=720]+ba/b[height<=720]/b"'
                : f === '480' ? '-f "bv*[height<=480]+ba/b[height<=480]/b"'
                  : '-f "bv*+ba/b"';

  const generate = () => {
    if (!queue.length) return;
    const safeExtra = extraFlags.replace(/[;&|`$><\r\n]/g, ' ').trim();
    const safeDir = outDir.trim().replace(/[;&|`$><\r\n]/g, '') || '~/Downloads';
    const sharedOpts = [
      allowPlaylist ? '' : '--no-playlist',
      embedSubs ? '--write-auto-subs --sub-lang en' : '',
      embedMeta ? '--embed-metadata --embed-thumbnail' : '',
      '--no-mtime',
      safeExtra,
    ].filter(Boolean).join(' ');

    if (platform === 'windows') {
      const lines = [
        b('# Generated by NOVA ✦ Arroxy — Windows PowerShell (requires yt-dlp & ffmpeg)'),
        '$ErrorActionPreference = "Stop"',
        `New-Item -ItemType Directory -Force -Path ${psQuote(safeDir.replace('~/storage/shared', '$HOME/Downloads'))} | Out-Null`,
        `Set-Location ${psQuote(safeDir.replace('~/storage/shared', '$HOME/Downloads'))}`,
        '',
      ];
      for (const q of queue) {
        lines.push(`Write-Host ${psQuote(`Downloading: ${q.url}`)}`, `yt-dlp ${fmtFlag(q.fmt)} ${sharedOpts} -o "%(title)s.%(ext)s" ${psQuote(q.url)}`, '');
      }
      lines.push('Write-Host "Done." -ForegroundColor Green');
      setScript(lines.join('\n'));
      return;
    }

    const lines = platform === 'termux'
      ? [
        '#!/data/data/com.termux/files/usr/bin/bash',
        b('# Generated by NOVA ✦ Arroxy — Termux setup (one-time): pkg install -y python ffmpeg && pip install yt-dlp'),
        'set -e',
        'termux-setup-storage || true',
        `mkdir -p ${safeDir}`,
        `cd ${safeDir}`,
        '',
      ]
      : [
        '#!/usr/bin/env bash',
        b('# Generated by NOVA ✦ Arroxy — Linux / macOS bash script (requires yt-dlp & ffmpeg).'),
        'set -e',
        `mkdir -p ${safeDir.replace('~/storage/shared', '~/Downloads')}`,
        `cd ${safeDir.replace('~/storage/shared', '~/Downloads')}`,
        '',
      ];
    for (const q of queue) {
      lines.push(`echo ${bashQuote(`→ ${q.url}`)}`, `yt-dlp ${fmtFlag(q.fmt)} ${sharedOpts} -o "%(title)s.%(ext)s" ${bashQuote(q.url)}`, '');
    }
    lines.push('echo "All queued items processed."');
    setScript(lines.join('\n'));
  };

  const renderServerPresets = () => (
    <div className="flex flex-wrap items-center justify-between gap-1.5 border-t border-white/10 pt-2">
      <div className="flex flex-wrap gap-1">
        <button
          type="button"
          onClick={() => setExtractorUrl('http://127.0.0.1:9000')}
          className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/[.04] px-2 py-0.5 text-[9px] font-semibold text-[var(--accent-2)]"
        >
          <TerminalIcon size={10} /> Local Termux (127.0.0.1:9000)
        </button>
        {savedSearchHost && (
          <button
            type="button"
            onClick={() => setExtractorUrl(savedSearchHost)}
            className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/[.04] px-2 py-0.5 text-[9px] font-semibold text-[var(--ok)]"
          >
            <Server size={10} /> Use Search Host
          </button>
        )}
        <button
          type="button"
          onClick={async () => {
            const ep = extractorUrl.trim().replace(/\/+$/, '');
            if (!/^https?:\/\//i.test(ep)) { setServerTestMsg('Enter a valid http(s) URL.'); return; }
            setServerTestMsg('Testing server…');
            const bridge = getNovaNativeBridge();
            if (bridge?.searchYouTubeNative) {
              try {
                const raw = bridge.searchYouTubeNative(JSON.stringify({ url: ep, method: 'GET', timeoutMs: 5000 }), 'arroxy_http');
                const parsed = JSON.parse(raw || '{}') as { ok?: boolean; status?: number; error?: string };
                setServerTestMsg(parsed.ok || (parsed.status && parsed.status < 500) ? `Reachable (HTTP ${parsed.status || 200})` : `Unreachable / error: ${parsed.error || 'No response'}`);
                return;
              } catch { /* fall through */ }
            }
            const r = await netRequest({ providerId: 'arroxy-api', url: ep, method: 'GET', timeoutMs: 5000 });
            setServerTestMsg(r.ok ? `Reachable (${r.latencyMs}ms)` : `Unreachable / protected: ${r.error.message}`);
          }}
          className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/[.04] px-2 py-0.5 text-[9px] font-semibold text-[var(--ink)]"
        >
          <Server size={10} /> Test Server
        </button>
        <button
          type="button"
          onClick={async () => {
            const cmd = 'pkg install -y nodejs-lts ffmpeg && npx cobalt-api@latest';
            if (await copyText(cmd)) toast('Termux local Cobalt command copied');
          }}
          className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/[.04] px-2 py-0.5 text-[9px] font-semibold text-[var(--muted)]"
        >
          <Copy size={10} /> Copy Termux Server Cmd
        </button>
      </div>
      {serverTestMsg && <p className="text-[9.5px] text-[var(--muted)]">{serverTestMsg}</p>}
    </div>
  );

  return (
    <ModuleShell title="Arroxy · YouTube & Video/Audio" sub="In-app downloader + Termux/PC yt-dlp batch builder" onBack={onBack} icon={<Download size={17} />}>
      <Tabs
        tabs={[
          { id: 'inapp' as const, label: 'In-App Downloader' },
          { id: 'script' as const, label: 'yt-dlp Batch Script' },
        ]}
        active={modeTab}
        onChange={setModeTab}
      />
      <div className="mb-2.5 grid grid-cols-4 gap-1.5" role="group" aria-label="Quick YouTube download presets">
        {([
          ['best', 'Best Video', '🎬'],
          ['1080', '1080p HD', '📺'],
          ['mp3', 'MP3 Audio', '🎵'],
          ['m4a', 'M4A Audio', '🎧'],
        ] as const).map(([fId, lbl, emoji]) => (
          <button
            key={fId}
            type="button"
            onClick={() => setFmt(fId)}
            className={cn(
              'bento bento-tile flex flex-col items-center gap-0.5 py-2 text-center',
              fmt === fId ? 'border-[var(--accent)] bg-[color-mix(in_srgb,var(--accent)_16%,transparent)] text-[var(--ink)]' : 'text-[var(--muted)]',
            )}
          >
            <span className="text-[16px] leading-none">{emoji}</span>
            <span className="text-[9.5px] font-bold">{lbl}</span>
          </button>
        ))}
      </div>

      {modeTab === 'inapp' ? (
        <div className="space-y-3">
          <div className="bento space-y-2 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <span className="micro">{firstUrl ? `${detectedSource.label} URL` : 'Multi-Platform Video, Playlist & Media URL'}</span>
              <div className="flex items-center gap-1">
                {detectedSource.isPlaylist && <Chip tone="accent">Playlist Ready</Chip>}
                <Chip tone={online ? 'ok' : 'warn'}>{online ? 'Online' : 'Offline'}</Chip>
              </div>
            </div>
            <div className="flex flex-wrap gap-1">
              {['YouTube', 'YT Music', 'TikTok', 'Instagram', 'Facebook', 'X / Twitter', 'Torrents / Archive'].map(plat => (
                <button
                  key={plat}
                  type="button"
                  onClick={() => {
                    if (plat === 'Torrents / Archive') onNavigate('cinema');
                    else toast(`${plat} ready`, { body: `Paste any ${plat} post, reel, video, or playlist link below and tap Preview.` });
                  }}
                  className="rounded-md border border-white/10 bg-white/[.04] px-2 py-0.5 text-[8.5px] font-bold text-[var(--muted)] hover:text-[var(--ink)]"
                >
                  {plat}
                </button>
              ))}
            </div>
            <div className="flex gap-1.5">
              <div className="relative min-w-0 flex-1">
                <textarea
                  rows={url.includes('\n') ? 3 : 1}
                  value={url}
                  onChange={e => setUrl(e.target.value)}
                  placeholder="Paste YouTube, YT Playlist, TikTok, Instagram, Facebook, X, or multi-line URLs…"
                  aria-label="YouTube or media link"
                  inputMode="url"
                  className={cn('field w-full font-mono text-[11px]', url && 'pr-8')}
                />
                {url && (
                  <button
                    type="button"
                    onClick={() => { setUrl(''); setPreview(null); setResolvedStreams([]); setDlError(null); setResolvedDirectUrl(null); setPlaylistItems([]); }}
                    aria-label="Clear URL"
                    className="absolute right-1.5 top-2 grid h-7 w-7 place-items-center rounded-md text-[var(--muted)] hover:text-[var(--ink)]"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>
              <div className="flex shrink-0 flex-col gap-1">
                <Btn small onClick={() => void inspectLinkAndStreams()}>Preview</Btn>
                {(detectedSource.isPlaylist || url.includes('\n') || url.includes('archive.org/details/')) && (
                  <Btn small variant="soft" onClick={() => void loadPlaylistTracks()} disabled={!!busyMsg || !!batchBusy}>Playlist</Btn>
                )}
              </div>
            </div>
            {detectedSource.isMagnet && (
              <div className="flex items-center justify-between gap-2 rounded-lg border border-[var(--accent-2)]/40 bg-[var(--accent-2)]/10 px-2.5 py-2 text-[10px]">
                <span>Magnet / Torrent link detected — open in Open Cinema Inspector</span>
                <Btn small variant="grad" onClick={() => onNavigate('cinema')}>Open Cinema →</Btn>
              </div>
            )}
            <div className="flex flex-col gap-1.5 sm:grid sm:grid-cols-2">
              <select value={fmt} onChange={e => setFmt(e.target.value)} className="field w-full" aria-label="In-app format">
                <option value="best">Video · Best MP4</option>
                <option value="1080">Video · 1080p HD</option>
                <option value="720">Video · 720p HD</option>
                <option value="480">Video · 480p SD</option>
                <option value="mp3">Audio · MP3 Best</option>
                <option value="m4a">Audio · M4A / AAC</option>
              </select>
              <input
                value={extractorUrl}
                onChange={e => setExtractorUrl(e.target.value)}
                placeholder="Cobalt, Piped, Invidious, or 127.0.0.1:9000"
                aria-label="Extractor API URL"
                className="field w-full font-mono text-[10px]"
              />
            </div>
            {renderServerPresets()}
            <div className="flex gap-2">
              <Btn variant="grad" className="flex-1" disabled={!!busyMsg} onClick={() => openDownloadPrompt('downloads')}>
                <Download size={13} /> Download File
              </Btn>
              <Btn variant="soft" className="flex-1" disabled={!!busyMsg} onClick={() => openDownloadPrompt('player')}>
                <Music size={13} /> {b('Save in NOVA Player')}
              </Btn>
            </div>
            {dlProgress !== null && <Progress value={dlProgress} />}
            {busyMsg && (
              <div className="flex items-center justify-between text-[10px] text-[var(--accent-2)]">
                <span className="flex items-center gap-1"><RefreshCw size={11} className="animate-spin" /> {busyMsg}</span>
                <button type="button" onClick={() => abortDlRef.current?.abort()} className="font-bold text-[var(--bad)]">Cancel</button>
              </div>
            )}
          </div>

          {playlistItems.length > 0 && (
            <div className="bento space-y-2 p-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12px] font-bold">{playlistTitle || 'Playlist Batch Queue'}</p>
                  <p className="text-[9.5px] text-[var(--muted)]">
                    {Object.values(playlistSelected).filter(Boolean).length} / {playlistItems.length} selected
                  </p>
                </div>
                <div className="flex gap-1">
                  <Btn small onClick={() => {
                    const allOn = playlistItems.every(x => playlistSelected[x.id]);
                    const next: Record<string, boolean> = {};
                    playlistItems.forEach(x => { next[x.id] = !allOn; });
                    setPlaylistSelected(next);
                  }}>Toggle All</Btn>
                  <Btn small onClick={() => setPlaylistItems([])}>Clear</Btn>
                </div>
              </div>
              {batchBusy && (
                <div className="rounded-lg border border-[var(--accent-2)]/40 bg-white/[.04] p-2">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="truncate font-bold text-[var(--accent-2)]">Downloading {batchBusy.done + 1}/{batchBusy.total}: {batchBusy.current}</span>
                    <button type="button" onClick={() => { batchCancelRef.current = true; }} className="font-bold text-[var(--bad)]">Stop</button>
                  </div>
                  <Progress value={(batchBusy.done + 0.3) / Math.max(1, batchBusy.total)} className="mt-1.5" />
                </div>
              )}
              <div className="max-h-56 space-y-1 overflow-y-auto pr-0.5">
                {playlistItems.map((track, idx) => (
                  <label key={track.id} className="flex cursor-pointer items-center gap-2 rounded-lg bg-white/[.03] px-2.5 py-1.5 text-[10.5px]">
                    <input
                      type="checkbox"
                      checked={!!playlistSelected[track.id]}
                      onChange={e => setPlaylistSelected(s => ({ ...s, [track.id]: e.target.checked }))}
                      className="h-3.5 w-3.5 shrink-0"
                    />
                    <span className="shrink-0 font-mono text-[9px] text-[var(--muted)]">{idx + 1}.</span>
                    <span className="min-w-0 flex-1 truncate">{track.title}</span>
                  </label>
                ))}
              </div>
              <div className="flex gap-2">
                <Btn small variant="grad" className="flex-1" disabled={!!batchBusy} onClick={() => void downloadWholePlaylist('player')}>
                  <Music size={12} /> Batch → NOVA Player
                </Btn>
                <Btn small variant="soft" className="flex-1" disabled={!!batchBusy} onClick={() => void downloadWholePlaylist('downloads')}>
                  <Download size={12} /> Batch → Downloads
                </Btn>
              </div>
            </div>
          )}

          {lastSavedTrackName && (
            <div className="bento flex items-center justify-between gap-2 border-[var(--ok)]/40 bg-[color-mix(in_srgb,var(--ok)_9%,transparent)] p-3">
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-bold text-[var(--ok)]">Saved inside Offline Player</p>
                <p className="truncate text-[10px] text-[var(--muted)]">{lastSavedTrackName}</p>
              </div>
              <Btn small variant="grad" onClick={() => onNavigate('media')}>
                <Play size={11} /> Play Now
              </Btn>
            </div>
          )}

          {preview && (
            <div className="bento flex items-center gap-3 p-3">
              {preview.thumb ? (
                <img src={preview.thumb} alt={preview.title} className="h-14 w-24 shrink-0 rounded-lg border border-white/10 object-cover" />
              ) : (
                <div className="grid h-14 w-24 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/[.04]">
                  <Film size={20} className="text-[var(--accent-2)]" />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12px] font-bold">{preview.title}</p>
                <p className="truncate text-[10px] text-[var(--muted)]">{preview.author}</p>
                {preview.thumb && (
                  <div className="mt-1 flex flex-wrap gap-2">
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 text-[9.5px] font-bold text-[var(--accent-2)]"
                      onClick={async () => {
                        const res = await fetchBlobWithProgress(preview.thumb, new AbortController().signal);
                        setBusyMsg(null); setDlProgress(null);
                        if (res.blob) {
                          download(`${(preview.title || 'yt-thumb').replace(/[\\/:*?"<>|]+/g, ' ').slice(0, 40)}.jpg`, res.blob, 'image/jpeg', { direct: true });
                          toast('Thumbnail saved in Downloads');
                        } else {
                          window.open(preview.thumb, '_blank', 'noopener,noreferrer');
                        }
                      }}
                    >
                      <Download size={11} /> Save Thumbnail JPG
                    </button>
                    <a href={preview.thumb} target="_blank" rel="noopener noreferrer" download className="inline-flex items-center gap-1 text-[9.5px] font-bold text-[var(--muted)]">
                      <ImageIcon size={11} /> Open ↗
                    </a>
                  </div>
                )}
              </div>
            </div>
          )}

          {resolvedStreams.length > 0 && (
            <Section title={`Resolved Streams (${resolvedStreams.length})`}>
              <div className="space-y-1.5">
                {resolvedStreams.slice(0, 8).map((st, idx) => (
                  <div key={`${st.url}-${idx}`} className="bento flex flex-wrap items-center justify-between gap-2 p-2.5">
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-1.5 truncate text-[11px] font-bold">
                        {st.kind === 'audio' ? <Music size={12} className="shrink-0 text-[var(--accent-2)]" /> : <Video size={12} className="shrink-0 text-[var(--accent-2)]" />}
                        <span className="truncate">{st.label}</span>
                      </p>
                      <p className="truncate text-[9px] text-[var(--muted)]">
                        .{st.ext.toUpperCase()}{st.sizeText ? ` · ${st.sizeText}` : ''}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-end gap-1">
                      {st.kind === 'video' && st.videoOnly && st.muxFamily === 'mp4-avc' && pickMuxPair(resolvedStreams, fmt, st.url) && (
                        <Btn small variant="soft" disabled={!!busyMsg} onClick={() => openMuxPrompt(st.url)}>
                          <Combine size={11} /> Mux MP4
                        </Btn>
                      )}
                      <Btn small variant="soft" disabled={!!busyMsg} onClick={() => openDownloadPrompt('player', st)}>
                        <Music size={12} /> Player
                      </Btn>
                      <Btn small variant="grad" disabled={!!busyMsg} onClick={() => openDownloadPrompt('downloads', st)}>
                        <Download size={11} /> Save
                      </Btn>
                    </div>
                  </div>
                ))}
              </div>
              {bestMuxPair && (
                <div className="bento mt-2 space-y-1.5 border-[var(--accent)]/40 p-3" data-testid="arroxy-mux-pair">
                  <p className="flex items-center gap-1.5 text-[10.5px] font-bold text-[var(--accent-2)]">
                    <Combine size={13} /> Adaptive Pair · H.264 MP4 + AAC M4A → single MP4
                  </p>
                  <p className="truncate text-[9.5px] text-[var(--muted)]">{bestMuxPair.video.label} + {bestMuxPair.audio.label}</p>
                  <p className="text-[9.5px] leading-relaxed text-[var(--muted)]">
                    Downloads both adaptive tracks and muxes them on-device into one playable MP4 (no re-encoding). WebM/VP9/Opus and AV1 streams still use the yt-dlp Batch Script.
                  </p>
                  <Btn small variant="grad" disabled={!!busyMsg} onClick={() => openMuxPrompt()}>
                    <Combine size={11} /> Mux MP4
                  </Btn>
                </div>
              )}
            </Section>
          )}

          {resolvedDirectUrl && (
            <div className="bento border-[var(--ok)]/40 p-3">
              <p className="text-[10.5px] font-bold text-[var(--ok)]">Direct Stream Ready</p>
              <a href={resolvedDirectUrl} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-[var(--accent-2)] underline">
                <ExternalLink size={12} /> Open / Save stream in browser
              </a>
            </div>
          )}

          {officialEmbedUrl && (
            <div className="bento space-y-1.5 border-[var(--warn)]/40 p-3" data-testid="arroxy-official-embed">
              <p className="text-[10.5px] font-bold">YouTube&apos;s Official Embedded Player</p>
              <p className="text-[9.5px] leading-relaxed text-[var(--muted)]">
                This video&apos;s streams are gated or signature-protected. Arroxy does not bypass sign-in, bot checks, CAPTCHA or stream signature protection. Watch it through YouTube&apos;s own official embedded player, try another Piped/Invidious host, or export to yt-dlp Batch Script.
              </p>
              <a
                href={officialEmbedUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[.05] px-2.5 py-1.5 text-[10px] font-bold text-[var(--accent-2)]"
              >
                <ExternalLink size={12} /> Open official YouTube player
              </a>
            </div>
          )}

          {dlError && (
            <ErrorAlert
              title="Download paused"
              message={dlError}
              actions={[
                ...(firstUrl ? [{ label: 'Queue in yt-dlp Script →', variant: 'grad' as const, onClick: () => { add(); setModeTab('script'); } }] : []),
                ...(/[?&]list=|\/browse\/VL/i.test(firstUrl) ? [{ label: 'Play YT Playlist Audio', onClick: () => onNavigate('media', 'yt') }] : []),
                { label: 'Media Player', onClick: () => onNavigate('media') },
                ...(firstUrl && /^https?:\/\//i.test(firstUrl) ? [{ label: 'Open in Browser', onClick: () => onNavigate('browser', firstUrl) }] : []),
              ]}
            />
          )}

          {history.length > 0 && (
            <Section
              title={`Recent In-App Downloads (${history.length})`}
              right={<button type="button" onClick={() => setHistory([])} className="text-[9px] font-bold uppercase text-[var(--bad)]">Clear</button>}
            >
              <div className="space-y-1.5">
                {history.slice(0, 8).map(h => (
                  <div key={h.id} className="bento flex items-center gap-2 p-2.5">
                    <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white/[.05] text-[var(--accent-2)]">
                      {h.dest === 'player' ? <Music size={14} /> : <Download size={14} />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11px] font-semibold">{h.filename}</p>
                      <p className="truncate text-[9px] text-[var(--muted)]">
                        {h.dest === 'player' ? b('NOVA Player') : 'Downloads/NOVA'}
                        {h.size > 0 ? ` · ${fmtBytes(h.size)}` : ''} · {timeAgo(h.at)}
                      </p>
                    </div>
                    {h.dest === 'player' && (
                      <Btn
                        small
                        variant="soft"
                        onClick={() => {
                          const track = h.trackId ? getTracks().find(t => t.id === h.trackId) : undefined;
                          if (track) {
                            void engine.play(track.id);
                            toast(`Playing ${track.name}`, { body: 'Started in NOVA Media Player from your download history.', moduleId: 'media' });
                          } else {
                            onNavigate('media');
                          }
                        }}
                      >
                        <Play size={11} /> Play
                      </Btn>
                    )}
                    {h.sourceUrl && (
                      <button
                        type="button"
                        aria-label={`Reuse ${h.filename} URL`}
                        onClick={() => setUrl(h.sourceUrl)}
                        className="rounded-lg border border-white/10 px-2 py-1 text-[9px] font-semibold text-[var(--muted)] hover:text-[var(--ink)]"
                      >
                        Reuse
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </Section>
          )}

          <p className="text-[9.5px] leading-relaxed text-[var(--muted)]">
            Supports direct <code>.mp4/.mp3/.webm</code> links, extensionless CDN streams, webpages with embedded HTML5 video, a native YouTube client chain inside the APK, Piped/Invidious servers, and self-hosted/Termux Cobalt endpoints. Adaptive YouTube tracks are listed separately (video-only / audio-only) — H.264 MP4 + AAC M4A pairs can be muxed into one MP4 on-device with <b>Mux MP4</b>, while WebM/VP9/Opus and AV1 streams use the yt-dlp Batch Script. Gated or signature-protected videos fall back to YouTube&apos;s official embedded player. Save directly to Device Downloads or {b('NOVA Offline Player')}.
          </p>
        </div>
      ) : (
        <>
          <div className="bento mb-3 space-y-2 p-3.5">
            <div>
              <label className="micro mb-1 block">URL or bulk URLs (one per line)</label>
              <textarea value={url} onChange={e => setUrl(e.target.value)} rows={2} placeholder="https://… (paste one or many links)" className="field font-mono text-[11px]" aria-label="Video URL" inputMode="url" />
            </div>
            {renderServerPresets()}
            <div className="flex gap-2">
              <select value={fmt} onChange={e => setFmt(e.target.value)} className="field flex-1" aria-label="Format">
                <option value="best">Best Video + Audio</option>
                <option value="2160">4K Ultra HD (≤ 2160p)</option>
                <option value="1080">Full HD (≤ 1080p)</option>
                <option value="720">HD (≤ 720p)</option>
                <option value="480">SD (≤ 480p)</option>
                <option value="mp3">Audio · MP3 Best</option>
                <option value="m4a">Audio · M4A / AAC</option>
                <option value="flac">Audio · FLAC Lossless</option>
              </select>
              <Btn variant="grad" onClick={add}><Plus size={13} /> Queue</Btn>
            </div>
            <div className="grid grid-cols-3 gap-1 pt-1">
              {([['termux', 'Termux'], ['linux', 'Linux/Mac'], ['windows', 'PowerShell']] as [ArroxyPlatform, string][]).map(([pid, lbl]) => (
                <button key={pid} type="button" onClick={() => setPlatform(pid)} className={cn('rounded-lg border py-1.5 text-[10px] font-bold', platform === pid ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}>{lbl}</button>
              ))}
            </div>
            <div className="flex flex-wrap gap-3 pt-1 text-[10.5px]">
              <label className="flex cursor-pointer items-center gap-1.5"><input type="checkbox" checked={allowPlaylist} onChange={e => setAllowPlaylist(e.target.checked)} /> Full playlists</label>
              <label className="flex cursor-pointer items-center gap-1.5"><input type="checkbox" checked={embedSubs} onChange={e => setEmbedSubs(e.target.checked)} /> Subtitles</label>
              <label className="flex cursor-pointer items-center gap-1.5"><input type="checkbox" checked={embedMeta} onChange={e => setEmbedMeta(e.target.checked)} /> Metadata/Thumb</label>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <input value={outDir} onChange={e => setOutDir(e.target.value)} placeholder="Output directory" aria-label="Output folder" className="field font-mono text-[10px]" />
              <input value={extraFlags} onChange={e => setExtraFlags(e.target.value)} placeholder="Extra flags (e.g. --rate-limit 5M)" aria-label="Extra yt-dlp flags" className="field font-mono text-[10px]" />
            </div>
          </div>
          <Section title={`Queue (${queue.length})`} right={queue.length > 0 ? <button className="text-[9px] font-bold uppercase text-[var(--bad)]" onClick={() => setQueue([])}>Clear</button> : undefined}>
            {queue.length === 0 ? <Empty title="Queue is empty" body="Paste links above (single or bulk multi-line); each gets queued cleanly." /> : queue.map(q => (
              <div key={q.id} className="bento bento-row mb-1.5">
                <Chip tone="accent">{q.fmt}</Chip>
                <span className="min-w-0 flex-1 truncate text-[10.5px]">{q.url}</span>
                <button onClick={() => setQueue(queue.filter(x => x.id !== q.id))} aria-label="Remove from queue" className="grid h-10 w-8 place-items-center text-[var(--muted)]"><Trash2 size={13} /></button>
              </div>
            ))}
          </Section>
          <Btn variant="grad" className="w-full" disabled={!queue.length} onClick={generate}>Generate {platform === 'windows' ? 'PowerShell (.ps1)' : 'Shell (.sh)'} script</Btn>
          {script && (
            <div className="anim-fade mt-3">
              <pre className="bento max-h-64 overflow-auto whitespace-pre-wrap break-all p-3 font-mono text-[10px] leading-relaxed">{script}</pre>
              <div className="mt-2 flex gap-2">
                <Btn className="flex-1" onClick={async () => { (await copyText(script)) && toast('Script copied'); }}><Copy size={13} /> Copy</Btn>
                <Btn variant="soft" className="flex-1" onClick={() => download(platform === 'windows' ? 'nova-arroxy.ps1' : 'nova-arroxy.sh', script, 'text/plain')}><Download size={13} /> Save script</Btn>
              </div>
              <p className="mt-2 text-[9.5px] text-[var(--muted)]">Run: <code className="text-[var(--accent-2)]">{platform === 'windows' ? 'powershell -ExecutionPolicy Bypass -File .\\nova-arroxy.ps1' : 'bash nova-arroxy.sh'}</code></p>
            </div>
          )}
        </>
      )}

      <Modal open={!!dlPrompt} onClose={() => setDlPrompt(null)} title={dlPrompt?.muxPair ? 'Mux Adaptive Video + Audio (MP4)' : 'Save Media Download As'}>
        {dlPrompt && (
          <div className="space-y-3">
            {dlPrompt.muxPair && (
              <div className="rounded-xl border border-[var(--accent)]/40 bg-[color-mix(in_srgb,var(--accent)_9%,transparent)] p-2.5 text-[9.5px] leading-relaxed">
                <p className="font-bold text-[var(--accent-2)]">Muxing adaptive pair on-device (H.264/AVC + AAC → MP4)</p>
                <p className="truncate text-[var(--muted)]">Video: {dlPrompt.muxPair.video.label}</p>
                <p className="truncate text-[var(--muted)]">Audio: {dlPrompt.muxPair.audio.label}</p>
              </div>
            )}
            <label className="block">
              <span className="micro mb-1 block">Edit File Name</span>
              <input
                autoFocus
                value={dlPrompt.name}
                onChange={e => setDlPrompt({ ...dlPrompt, name: e.target.value })}
                aria-label="Media download file name"
                className="field text-[12px]"
              />
              <p className="mt-1 truncate text-[9.5px] text-[var(--muted)]">
                Will save as: <span className="font-mono text-[var(--ink)]">{normalizeSaveFilename(dlPrompt.name, dlPrompt.defaultName)}</span>
              </p>
            </label>

            <div className="space-y-1.5">
              <p className="micro">Where should this be saved?</p>
              {([
                ['downloads', 'Device Downloads', 'Standard Downloads folder / Android Download Manager', Download],
                ['ask-folder', supportsSaveFilePicker() ? 'Choose Folder When Ready…' : 'Prompt Save Location When Ready…', 'Opens Save-As location chooser after stream finishes', FolderOpen],
                ['player', b('NOVA Offline Player (IndexedDB)'), 'Save inside app for background & offline playback', Music],
              ] as const).filter(([destId]) => !dlPrompt.muxPair || destId !== 'ask-folder').map(([destId, label, sub, Icon]) => (
                <button
                  key={destId}
                  type="button"
                  onClick={() => setDlPrompt({ ...dlPrompt, dest: destId })}
                  className={cn(
                    'flex w-full items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition',
                    dlPrompt.dest === destId
                      ? 'border-[var(--accent)] bg-[color-mix(in_srgb,var(--accent)_14%,transparent)]'
                      : 'border-white/10 bg-white/[.03] hover:bg-white/[.06]',
                  )}
                >
                  <Icon size={15} className={dlPrompt.dest === destId ? 'text-[var(--accent-2)]' : 'text-[var(--muted)]'} />
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-bold">{label}</p>
                    <p className="text-[9px] text-[var(--muted)]">{sub}</p>
                  </div>
                </button>
              ))}
            </div>

            {renderServerPresets()}
            <div className="flex gap-2">
              <Btn variant="ghost" className="flex-1" onClick={() => setDlPrompt(null)}>Cancel</Btn>
              <Btn
                variant="grad"
                className="flex-1"
                onClick={() => {
                  const name = normalizeSaveFilename(dlPrompt.name, dlPrompt.defaultName);
                  if (dlPrompt.muxPair) void runConfirmedMux(name, dlPrompt.dest, dlPrompt.muxPair);
                  else void runConfirmedDownload(name, dlPrompt.dest, dlPrompt.overrideStreamUrl, dlPrompt.streamKind);
                }}
              >
                {dlPrompt.muxPair ? <><Combine size={13} /> Mux MP4</> : <><Download size={13} /> Start Download</>}
              </Btn>
            </div>
          </div>
        )}
      </Modal>
    </ModuleShell>
  );
}
