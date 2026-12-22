import { Copy, Download, ExternalLink, Film, FolderOpen, Image as ImageIcon, Music, Plus, RefreshCw, Server, Terminal as TerminalIcon, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { getNovaNativeBridge } from '@/lib/androidBridge';
import { addMediaBlobToLibrary } from '@/lib/mediaPlayer';
import { MAX_MEDIA_DOWNLOAD_BYTES, netDownloadBlob, netJson, netRequest, useOnlineStatus } from '@/lib/netClient';
import { lsGet, lsRemove } from '@/lib/storage';
import { copyText, download, fmtBytes, normalizeSaveFilename, supportsSaveFilePicker, toast, uid } from '@/lib/utils';
import { Btn, Chip, Empty, ErrorAlert, Modal, ModuleShell, Progress, Section, Tabs, useLocalState, type ModuleProps } from '@/components/ui';
import { cn } from '@/utils/cn';
import { useBrand } from '@/lib/brand';

interface QueueItem { id: string; url: string; fmt: string }
type ArroxyPlatform = 'termux' | 'linux' | 'windows';
interface YtPreview { id: string | null; title: string; author: string; thumb: string }
type ArroxySaveDest = 'downloads' | 'ask-folder' | 'player';
interface DownloadPromptState { defaultName: string; name: string; dest: ArroxySaveDest }
const bashQuote = (value: string) => `'${value.replace(/'/g, `'"'"'`)}'`;
const psQuote = (value: string) => `'${value.replace(/'/g, `''`)}'`;

function parseYouTubeId(raw: string): string | null {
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

const isDirectMediaUrl = (raw: string) => /\.(mp3|m4a|aac|wav|ogg|flac|mp4|webm|mkv|mov|pdf|zip|apk|png|jpe?g|webp|svg|txt|json)(\?|$)/i.test(raw.trim());

/** YouTube & video/audio downloader + Termux/Linux/PowerShell yt-dlp batch generator. */
export function Arroxy({ onBack, onNavigate }: ModuleProps) {
  const b = useBrand();
  const online = useOnlineStatus();
  const [modeTab, setModeTab] = useState<'inapp' | 'script'>('inapp');
  const [queue, setQueue] = useLocalState<QueueItem[]>('nova_arroxy_queue', []);
  const [url, setUrl] = useState(() => {
    const prefill = lsGet<string>('nova_arroxy_prefill', '');
    return typeof prefill === 'string' && prefill ? prefill : '';
  });
  useEffect(() => {
    const prefill = lsGet<string>('nova_arroxy_prefill', '');
    if (prefill) {
      setUrl(prefill);
      lsRemove('nova_arroxy_prefill');
    }
    const onNativeDl = (ev: Event) => {
      const detail = (ev as CustomEvent<{ stage?: string; percent?: number; receivedBytes?: number; totalBytes?: number; filename?: string; mode?: string; localUrl?: string; message?: string }>).detail;
      if (!detail || typeof detail !== 'object') return;
      if (detail.stage === 'starting' || detail.stage === 'downloading') {
        setDlProgress(typeof detail.percent === 'number' ? Math.max(0.05, detail.percent / 100) : 0.35);
        setBusyMsg(detail.message || 'Downloading natively inside app…');
      } else if (detail.stage === 'done') {
        if (detail.mode === 'player-cache' && detail.localUrl) {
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
            const audioLike = /\.(mp3|m4a|aac|wav|ogg|flac)$/i.test(name);
            const savedTrack = await addMediaBlobToLibrary(blobRes.data, name, audioLike ? 'audio' : 'video');
            toast('Saved to Offline Media Player', { body: `${savedTrack.name} (${fmtBytes(savedTrack.size)})`, moduleId: 'media' });
          });
        } else {
          setBusyMsg(null);
          setDlProgress(null);
          toast('Download complete', { body: detail.message || detail.filename });
        }
      } else if (detail.stage === 'error') {
        setBusyMsg(null);
        setDlProgress(null);
        setDlError(detail.message || 'Native download failed.');
      }
    };
    window.addEventListener('nova:arroxy-download', onNativeDl);
    return () => window.removeEventListener('nova:arroxy-download', onNativeDl);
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
  const [busyMsg, setBusyMsg] = useState<string | null>(null);
  const [dlProgress, setDlProgress] = useState<number | null>(null);
  const [dlError, setDlError] = useState<string | null>(null);
  const [resolvedDirectUrl, setResolvedDirectUrl] = useState<string | null>(null);
  const [dlPrompt, setDlPrompt] = useState<DownloadPromptState | null>(null);
  const abortDlRef = useRef<AbortController | null>(null);

  const firstUrl = url.split(/\r?\n/).map(s => s.trim()).find(Boolean) ?? '';

  const previewYouTube = async () => {
    setDlError(null);
    if (!firstUrl) { toast('Paste a YouTube or direct media link first'); return; }
    const ytId = parseYouTubeId(firstUrl);
    if (!ytId && !isDirectMediaUrl(firstUrl)) {
      setDlError('Enter a valid YouTube link (youtube.com / youtu.be / shorts) or direct .mp4 / .mp3 media URL.');
      return;
    }
    if (!ytId) {
      setPreview({ id: null, title: firstUrl.split('/').pop()?.split('?')[0] || 'Direct media/file', author: new URL(firstUrl).hostname, thumb: '' });
      return;
    }
    const fallbackThumb = `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`;
    setBusyMsg('Loading video metadata…');
    const res = await netJson<{ title?: string; author_name?: string; thumbnail_url?: string }>({
      providerId: 'youtube-oembed',
      url: `https://www.youtube.com/oembed?url=${encodeURIComponent(firstUrl)}&format=json`,
      timeoutMs: 6500,
    });
    setBusyMsg(null);
    if (res.ok && res.data?.title) {
      setPreview({
        id: ytId,
        title: res.data.title,
        author: res.data.author_name ?? 'YouTube Creator',
        thumb: res.data.thumbnail_url || fallbackThumb,
      });
    } else {
      setPreview({ id: ytId, title: `YouTube Video (${ytId})`, author: res.ok ? 'Unknown author' : 'Offline preview', thumb: fallbackThumb });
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

  const openDownloadPrompt = (defaultDest: ArroxySaveDest) => {
    setDlError(null);
    setResolvedDirectUrl(null);
    if (!firstUrl) { setDlError('Paste a YouTube or direct .mp4 / .mp3 link above before starting.'); return; }
    try {
      const u = new URL(firstUrl);
      if (!['http:', 'https:'].includes(u.protocol)) throw new Error('bad');
    } catch {
      setDlError('Invalid link — paste a valid http(s) YouTube or media URL.');
      return;
    }
    const wantAudio = fmt === 'mp3' || fmt === 'm4a' || fmt === 'flac';
    const extMatch = firstUrl.split('?')[0].match(/\.([a-z0-9]{2,5})$/i);
    const ext = !parseYouTubeId(firstUrl) && extMatch ? extMatch[1].toLowerCase() : (wantAudio ? (fmt === 'flac' ? 'm4a' : fmt) : 'mp4');
    const baseName = (preview?.title || `nova-${parseYouTubeId(firstUrl) ?? 'media'}`).replace(/[\\/:*?"<>|]+/g, ' ').trim();
    const defaultName = baseName.toLowerCase().endsWith(`.${ext}`) ? baseName : `${baseName}.${ext}`;
    setDlPrompt({ defaultName, name: defaultName, dest: defaultDest });
  };

  const runConfirmedDownload = async (outName: string, dest: ArroxySaveDest) => {
    setDlPrompt(null);
    setDlError(null);
    setResolvedDirectUrl(null);
    if (!firstUrl) { setDlError('Paste a YouTube or direct .mp4 / .mp3 link above before starting.'); return; }
    if (!online) {
      setDlError('You are offline — connect to Wi-Fi or mobile data to download media, or queue this link in a Termux yt-dlp Batch Script.');
      return;
    }
    try {
      const u = new URL(firstUrl);
      if (!['http:', 'https:'].includes(u.protocol)) throw new Error('bad');
    } catch {
      setDlError('Invalid link — paste a valid http(s) YouTube or media URL.');
      return;
    }

    const wantAudio = fmt === 'mp3' || fmt === 'm4a' || fmt === 'flac';

    // 1. Optional Native Android / Capacitor download bridge
    if (dest !== 'player') {
      try {
        const w = window as unknown as {
          NovaMediaBridge?: { downloadMedia?: (o: { url: string; format: string; filename: string }) => Promise<{ ok?: boolean; message?: string }> };
          Android?: { downloadMedia?: (url: string, format: string, filename: string) => void };
        };
        if (w.NovaMediaBridge?.downloadMedia) {
          setBusyMsg('Starting native device download…');
          const nr = await w.NovaMediaBridge.downloadMedia({ url: firstUrl, format: fmt, filename: outName });
          setBusyMsg(null);
          if (nr?.ok) { toast('Downloaded on device', { body: nr.message || outName }); return; }
        }
        if (w.Android?.downloadMedia) {
          w.Android.downloadMedia(firstUrl, fmt, outName);
          setBusyMsg(null);
          toast('Sent to Android Download Manager', { body: outName });
          return;
        }
      } catch { /* fall through to web / extractor API */ }
    }

    if (!online) {
      setDlError('You are offline. Reconnect for in-app downloads, or queue links under yt-dlp Script to run later.');
      return;
    }

    abortDlRef.current?.abort();
    const ctrl = new AbortController();
    abortDlRef.current = ctrl;
    setDlProgress(0.05);

    let nativeAsyncPending = false;
    try {
      let targetStreamUrl = isDirectMediaUrl(firstUrl) ? firstUrl : '';
      // 2. If YouTube / platform link, resolve stream via configured Cobalt-compatible API endpoint
      if (!targetStreamUrl) {
        const ep = extractorUrl.trim().replace(/\/+$/, '');
        if (!/^https?:\/\//i.test(ep)) {
          setDlError('Enter a valid http(s) Cobalt / self-hosted extractor API URL below, or generate a yt-dlp script.');
          return;
        }
        const epHost = (() => { try { return new URL(ep).hostname; } catch { return ep; } })();
        setBusyMsg(`Contacting extractor (${epHost})…`);
        const resolved = await netJson<{ status?: string; url?: string; picker?: { url?: string }[]; error?: { code?: string }; text?: string }>({
          providerId: 'arroxy-api',
          method: 'POST',
          url: ep,
          headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
          body: JSON.stringify({
            url: firstUrl,
            downloadMode: wantAudio ? 'audio' : 'auto',
            audioFormat: wantAudio ? (fmt === 'flac' ? 'wav' : fmt) : 'mp3',
            videoQuality: ['2160', '1080', '720', '480'].includes(fmt) ? fmt : '1080',
          }),
          timeoutMs: 14000,
          signal: ctrl.signal,
        });
        if (ctrl.signal.aborted) {
          toast('Download cancelled');
          return;
        }
        const candidateUrl = resolved.ok
          ? (resolved.data?.url || resolved.data?.picker?.[0]?.url || '')
          : '';
        if (!resolved.ok || !candidateUrl) {
          const code = !resolved.ok ? resolved.error.message : (resolved.data?.error?.code || resolved.data?.text || 'No stream URL returned.');
          if (/abort/i.test(code)) {
            toast('Download cancelled');
            return;
          }
          const isTurnstile = typeof code === 'string' && /auth\.jwt|turnstile|400|403/i.test(code);
          setDlError(
            isTurnstile
              ? `Public ${epHost} requires Turnstile browser captcha (error.api.auth.jwt.missing). Tap "Local Termux (127.0.0.1:9000)" below, paste a direct .mp4/.mp3 URL, or use the "yt-dlp Batch Script" tab.`
              : `In-app extraction unavailable (${code}). Tap "Local Termux (127.0.0.1:9000)", test your custom extractor URL, or use "yt-dlp Batch Script".`,
          );
          return;
        }
        targetStreamUrl = candidateUrl;
      }

      setResolvedDirectUrl(targetStreamUrl);
      setBusyMsg('Fetching media stream into app…');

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
          toast('Saved to Offline Media Player', { body: `${savedTrack.name} (${fmtBytes(savedTrack.size)}) · ready in Media Player`, moduleId: 'media' });
        } else if (dest === 'ask-folder') {
          download(outName, dl.blob, dl.blob.type || (wantAudio ? 'audio/mpeg' : 'video/mp4'));
        } else {
          download(outName, dl.blob, dl.blob.type || (wantAudio ? 'audio/mpeg' : 'video/mp4'), { direct: true });
          toast('Download complete', { body: `${outName} (${fmtBytes(dl.blob.size)})` });
        }
      } else if (!/abort/i.test(dl.error || '')) {
        setDlError(dl.error || 'Direct stream CORS blocked blob caching inside WebView, but a resolved stream link is ready below to open/download via browser.');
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
    const sharedOpts = [
      allowPlaylist ? '--yes-playlist' : '--no-playlist',
      embedSubs ? '--write-subs --write-auto-subs --embed-subs --sub-langs "en.*,ur.*"' : '',
      embedMeta ? '--embed-thumbnail --add-metadata' : '',
      '--ignore-errors',
      safeExtra,
    ].filter(Boolean).join(' ');
    const safeDir = (outDir.trim() || (platform === 'windows' ? '$HOME\\Downloads\\Arroxy' : '~/Downloads/Arroxy')).replace(/[;&|`$><\r\n]/g, '');
    if (platform === 'windows') {
      const lines = [
        b('# Generated by NOVA ✦ Arroxy — run in PowerShell (requires yt-dlp & ffmpeg on PATH)'),
        '$ErrorActionPreference = "Continue"',
        `New-Item -ItemType Directory -Force -Path ${psQuote(safeDir.replace(/^~/, '$HOME'))} | Out-Null`,
        `Set-Location ${psQuote(safeDir.replace(/^~/, '$HOME'))}`,
        '',
      ];
      for (const q of queue) {
        lines.push(`Write-Host ${psQuote(`-> ${q.url}`)}`, `yt-dlp ${fmtFlag(q.fmt)} ${sharedOpts} -o "%(title)s.%(ext)s" ${psQuote(q.url)}`, '');
      }
      lines.push(`Write-Host "Completed queue."`);
      setScript(lines.join('\n'));
      return;
    }
    const lines = platform === 'termux'
      ? [
        '#!/data/data/com.termux/files/usr/bin/bash',
        b('# Generated by NOVA ✦ Arroxy — unrestricted format/batch script for Termux.'),
        'set -e',
        'command -v yt-dlp >/dev/null 2>&1 || { pkg update -y && pkg install -y python ffmpeg && pip install -U yt-dlp; }',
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
            <div className="flex items-center justify-between">
              <span className="micro">YouTube or Direct Video/Audio URL</span>
              <Chip tone={online ? 'ok' : 'warn'}>{online ? 'Online' : 'Offline'}</Chip>
            </div>
            <div className="flex gap-1.5">
              <input
                value={url}
                onChange={e => setUrl(e.target.value)}
                placeholder="https://youtube.com/watch?v=… or .mp4 / .mp3 URL"
                aria-label="YouTube or media link"
                inputMode="url"
                className="field flex-1 font-mono text-[11px]"
              />
              <Btn small onClick={() => void previewYouTube()}>Preview</Btn>
            </div>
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
                placeholder="Cobalt / Extractor API URL"
                aria-label="Extractor API URL"
                className="field w-full font-mono text-[10px]"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-1.5 border-t border-white/10 pt-2">
              <div className="flex flex-wrap gap-1">
                <button
                  type="button"
                  onClick={() => setExtractorUrl('http://127.0.0.1:9000')}
                  className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/[.04] px-2 py-0.5 text-[9px] font-semibold text-[var(--accent-2)]"
                >
                  <TerminalIcon size={10} /> Local Termux (127.0.0.1:9000)
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const ep = extractorUrl.trim().replace(/\/+$/, '');
                    if (!/^https?:\/\//i.test(ep)) { setServerTestMsg('Enter a valid http(s) URL.'); return; }
                    setServerTestMsg('Testing server…');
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

          {preview && (
            <div className="bento flex items-center gap-3 p-3">
              {preview.thumb ? (
                <img src={preview.thumb} alt={preview.title} className="h-14 w-24 shrink-0 rounded-lg object-cover border border-white/10" />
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

          {resolvedDirectUrl && (
            <div className="bento border-[var(--ok)]/40 p-3">
              <p className="text-[10.5px] font-bold text-[var(--ok)]">Direct Stream Ready</p>
              <a href={resolvedDirectUrl} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-[var(--accent-2)] underline">
                <ExternalLink size={12} /> Open / Save stream in browser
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

          <p className="text-[9.5px] leading-relaxed text-[var(--muted)]">
            Before downloading, you can edit the file name and choose where it saves (Device Downloads, Choose Folder, or {b('NOVA Offline Player')}). Direct <code>.mp3/.mp4</code> links cache cleanly into IndexedDB when saved in {b('NOVA Player')}.
          </p>
        </div>
      ) : (
        <>
          <div className="bento mb-3 space-y-2 p-3.5">
            <div>
              <label className="micro mb-1 block">URL or bulk URLs (one per line)</label>
              <textarea value={url} onChange={e => setUrl(e.target.value)} rows={2} placeholder="https://… (paste one or many links)" className="field font-mono text-[11px]" aria-label="Video URL" inputMode="url" />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-1.5 border-t border-white/10 pt-2">
              <div className="flex flex-wrap gap-1">
                <button
                  type="button"
                  onClick={() => setExtractorUrl('http://127.0.0.1:9000')}
                  className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/[.04] px-2 py-0.5 text-[9px] font-semibold text-[var(--accent-2)]"
                >
                  <TerminalIcon size={10} /> Local Termux (127.0.0.1:9000)
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const ep = extractorUrl.trim().replace(/\/+$/, '');
                    if (!/^https?:\/\//i.test(ep)) { setServerTestMsg('Enter a valid http(s) URL.'); return; }
                    setServerTestMsg('Testing server…');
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

      <Modal open={!!dlPrompt} onClose={() => setDlPrompt(null)} title="Save Media Download As">
        {dlPrompt && (
          <div className="space-y-3">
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
              ] as const).map(([destId, label, sub, Icon]) => (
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

            <div className="flex flex-wrap items-center justify-between gap-1.5 border-t border-white/10 pt-2">
              <div className="flex flex-wrap gap-1">
                <button
                  type="button"
                  onClick={() => setExtractorUrl('http://127.0.0.1:9000')}
                  className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/[.04] px-2 py-0.5 text-[9px] font-semibold text-[var(--accent-2)]"
                >
                  <TerminalIcon size={10} /> Local Termux (127.0.0.1:9000)
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const ep = extractorUrl.trim().replace(/\/+$/, '');
                    if (!/^https?:\/\//i.test(ep)) { setServerTestMsg('Enter a valid http(s) URL.'); return; }
                    setServerTestMsg('Testing server…');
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
            <div className="flex gap-2">
              <Btn variant="ghost" className="flex-1" onClick={() => setDlPrompt(null)}>Cancel</Btn>
              <Btn
                variant="grad"
                className="flex-1"
                onClick={() => void runConfirmedDownload(normalizeSaveFilename(dlPrompt.name, dlPrompt.defaultName), dlPrompt.dest)}
              >
                <Download size={13} /> Start Download
              </Btn>
            </div>
          </div>
        )}
      </Modal>
    </ModuleShell>
  );
}
