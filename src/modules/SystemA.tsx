import { ArrowDown, ArrowUp, Bookmark, Download, FolderSearch, FolderPlus, Headphones, Maximize2, Music, GraduationCap, HeartPulse, Heart, Plus, Trash2, Play, Pause, SkipBack, SkipForward, Shuffle, Repeat, Repeat1, Moon, FileUp, GripVertical, Wind, RotateCcw, RotateCw, Search, Radio, Volume2, Wifi, WifiOff, Link2, Video, AlertTriangle, Trophy, ListMusic, CalendarRange, BarChart3, Share2, TrendingUp, Clapperboard, ShieldCheck, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  addMediaFiles, assignTrackPlaylist, buildMediaRecapText, clearMediaStats, createVideoFallbackPoster,
  deleteOfflinePlaylist, engine, getLikedTrackIds, getMediaPlaceholders, getMediaRecap, getMostPlayed, getOfflinePlaylists, getSavedPosition,
  getTracks, moveTrack, refreshMediaPlaceholders, removeTrack, renameOfflinePlaylist, reorderTrack, resolveTrackCategory,
  saveOfflinePlaylist, scanApkMediaDirectory, scanDirectoryHandle, setTrackCategory, sortTracks,
  toggleLikedTrack, useMediaState, useTrackThumb, wipeMedia, type RecapPeriod, type TrackCategory, type TrackMeta,
} from '@/lib/mediaPlayer';
import type { MediaPlaceholderRecord } from '@/lib/mediaPlaceholders';
import { NowPlayingSheet } from '@/components/NowPlayingSheet';
import {
  getSavedYtPlaylists, lookupYtPlaylistMeta, parseYtInput, removeCustomYtPlaylist,
  saveCustomYtPlaylist, useYtMusicState, YT_DEFAULT_PLAYLISTS, ytMusic, type YtPlaylistItem,
} from '@/lib/ytMusicPlayer';
import {
  CURATED_YT_DISCOVERY, fetchYtPlaylistTracks, getYtSearchHistory, getYtSearchHost,
  searchYouTubeCatalog, setYtSearchHost, type YtSearchMode, type YtSearchResult,
} from '@/lib/ytSearch';
import { lsSet } from '@/lib/storage';
import { detectAndroidCapabilities, lockOrientationNative, openExternalUrl } from '@/lib/androidBridge';
import { getSettings, saveSettings } from '@/lib/storage';
import { UNIVERSITIES, AID_CHECKLIST } from '@/data/knowledge/knowledge';
import { fmtBytes, fmtClock, haptic, timeAgo, toast, weekKey, dayKey, copyText } from '@/lib/utils';
import { addXp } from '@/lib/xp';
import { Accordion, Btn, Chip, Empty, ModuleShell, Progress, Section, Tabs, Toggle, useLocalState, type ModuleProps } from '@/components/ui';
import { cn } from '@/utils/cn';
import { useBrand } from '@/lib/brand';
import { HealthGuides } from '@/components/HealthGuides';

/* ================= Media Player ================= */
const SCAN_PRESETS: { id: string; label: string }[] = [
  { id: 'all-media', label: 'All Audio & Video' },
  { id: 'all-audio', label: 'All Audio' },
  { id: 'all-video', label: 'All Video' },
  { id: '.mp3', label: '.mp3' },
  { id: '.mp4', label: '.mp4' },
  { id: '.m4a', label: '.m4a' },
  { id: '.wav', label: '.wav' },
  { id: '.flac', label: '.flac' },
  { id: '.webm', label: '.webm' },
  { id: '.mkv', label: '.mkv' },
];

function OfflineTrackThumb({ track, isCurrent, playing, onPlay }: { track: TrackMeta; isCurrent: boolean; playing: boolean; onPlay: () => void }) {
  const thumb = useTrackThumb(track);
  if (track.kind === 'video') {
    return (
      <button
        type="button"
        onClick={onPlay}
        aria-label={`Play ${track.name}`}
        className={cn(
          'relative h-11 w-16 shrink-0 overflow-hidden rounded-lg border bg-[#060916] transition',
          isCurrent ? 'border-[var(--accent-2)] ring-2 ring-[var(--accent-2)]/35' : 'border-white/15',
        )}
      >
        <img
          src={thumb || createVideoFallbackPoster(track.name)}
          alt={track.name}
          className="h-full w-full object-cover"
        />
        <span className={cn('absolute inset-0 grid place-items-center transition', isCurrent && playing ? 'bg-black/35' : 'bg-black/25 hover:bg-black/45')}>
          <span className={cn('grid h-6 w-6 place-items-center rounded-full shadow', isCurrent && playing ? 'grad text-white' : 'bg-black/70 text-white')}>
            {isCurrent && playing ? <Pause size={11} /> : <Play size={11} className="ml-0.5" />}
          </span>
        </span>
        {track.duration ? (
          <span className="absolute bottom-0.5 right-0.5 rounded bg-black/75 px-1 text-[8px] font-bold text-white tabular">
            {fmtClock(track.duration)}
          </span>
        ) : (
          <span className="absolute bottom-0.5 right-0.5 rounded bg-black/75 p-0.5 text-[var(--accent-2)]">
            <Video size={8} />
          </span>
        )}
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={onPlay}
      aria-label={`Play ${track.name}`}
      className={cn('grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-white/10 transition', isCurrent ? 'grad text-white shadow' : 'bg-white/[.05] text-[var(--muted)] hover:text-white')}
    >
      {isCurrent && playing ? <Pause size={15} /> : <Play size={15} className="ml-0.5" />}
    </button>
  );
}

function ActiveVideoStage({ track, hostRef, hasElement }: { track: TrackMeta; hostRef: React.RefObject<HTMLDivElement | null>; hasElement: boolean }) {
  const thumb = useTrackThumb(track);
  return (
    <div className="relative mb-3 overflow-hidden rounded-xl border border-white/15 bg-[#050814] shadow-xl">
      <div ref={hostRef} className={hasElement ? 'w-full' : 'hidden'} />
      {!hasElement && (
        <button
          type="button"
          onClick={() => void engine.play(track.id)}
          className="group relative block aspect-video max-h-[240px] w-full overflow-hidden text-left"
          aria-label={`Play video ${track.name}`}
        >
          <img src={thumb || createVideoFallbackPoster(track.name)} alt={track.name} className="h-full w-full object-cover" />
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 transition group-hover:bg-black/30">
            <div className="grad grid h-14 w-14 place-items-center rounded-full text-white shadow-2xl">
              <Play size={22} className="ml-0.5" />
            </div>
            <span className="mt-2 rounded-full border border-white/20 bg-black/65 px-2.5 py-0.5 text-[10px] font-semibold text-white">
              Tap to resume video{track.duration ? ` · ${fmtClock(track.duration)}` : ''}
            </span>
          </div>
        </button>
      )}
    </div>
  );
}

export function MediaPlayer({ onBack, onNavigate, target }: ModuleProps) {
  const b = useBrand();
  type PlayerView = 'library' | 'liked' | 'most' | 'playlists' | 'recaps';
  const [mediaTab, setMediaTab] = useState<'local' | 'yt'>(target === 'yt' ? 'yt' : 'local');
  const [playerView, setPlayerView] = useState<PlayerView>(
    target === 'recaps' ? 'recaps' : target === 'most-played' ? 'most' : target === 'playlists' ? 'playlists' : target === 'liked' ? 'liked' : 'library',
  );
  const [fullPlayerOpen, setFullPlayerOpen] = useState(false);
  const [likedIds, setLikedIds] = useState<string[]>(() => getLikedTrackIds());
  const [recapPeriod, setRecapPeriod] = useState<RecapPeriod>('week');
  const [renameFrom, setRenameFrom] = useState<string | null>(null);
  const [renameTo, setRenameTo] = useState('');
  const yt = useYtMusicState();
  const [ytUrl, setYtUrl] = useState('');
  const [ytLabel, setYtLabel] = useState('');
  const [ytSleepMin, setYtSleepMin] = useState(0);
  const [customYtLists, setCustomYtLists] = useState<YtPlaylistItem[]>(() => getSavedYtPlaylists());
  const [addingYt, setAddingYt] = useState(false);
  const [ytSearchQ, setYtSearchQ] = useState('');
  const [ytSearchMode, setYtSearchMode] = useState<YtSearchMode>('all');
  const [ytSearchHist, setYtSearchHist] = useState<string[]>(() => getYtSearchHistory());
  const [ytSearchResults, setYtSearchResults] = useState<YtSearchResult[]>(() => CURATED_YT_DISCOVERY);
  const [ytSearchBusy, setYtSearchBusy] = useState(false);
  const [ytSearchNote, setYtSearchNote] = useState<string | null>(null);
  const [ytSearchHost, setYtSearchHostInput] = useState<string>(() => getYtSearchHost());
  const [ytTracksPreview, setYtTracksPreview] = useState<{ title: string; items: YtSearchResult[] } | null>(null);
  const [ytTracksBusy, setYtTracksBusy] = useState(false);
  const ytVideoStageRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ytMusic.setVideoStage(mediaTab === 'yt' && yt.viewMode === 'video' ? ytVideoStageRef.current : null);
    return () => ytMusic.setVideoStage(null);
  }, [mediaTab, yt.viewMode, yt.playlist]);
  useEffect(() => {
    const syncYt = (ev: Event) => {
      const k = (ev as CustomEvent<string>).detail;
      if (!k || k === 'nova_yt_playlists') setCustomYtLists(getSavedYtPlaylists());
    };
    window.addEventListener('nova:ls', syncYt);
    window.addEventListener('nova:settings', syncYt);
    return () => {
      window.removeEventListener('nova:ls', syncYt);
      window.removeEventListener('nova:settings', syncYt);
    };
  }, []);
  useEffect(() => {
    if (target === 'yt') { setMediaTab('yt'); return; }
    if (target === 'recaps') { setMediaTab('local'); setPlayerView('recaps'); }
    else if (target === 'most-played') { setMediaTab('local'); setPlayerView('most'); }
    else if (target === 'playlists') { setMediaTab('local'); setPlayerView('playlists'); }
    else if (target === 'liked') { setMediaTab('local'); setPlayerView('liked'); }
    else if (target === 'songs') { setMediaTab('local'); setPlayerView('library'); setListKind('song'); }
    else if (target === 'other') { setMediaTab('local'); setPlayerView('library'); setListKind('other'); }
    else if (target === 'local') { setMediaTab('local'); setPlayerView('library'); }
  }, [target]);
  useEffect(() => {
    if (mediaTab === 'yt' && yt.online) ytMusic.prewarm();
  }, [mediaTab, yt.online]);
  const s = useMediaState();
  const tracks = getTracks();
  const hostRef = useRef<HTMLDivElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);
  const [sleepMin, setSleepMin] = useState(0);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [overIdx, setOverIdx] = useState<number | null>(null);
  const [extFilter, setExtFilter] = useState('all-media');
  const [customExt, setCustomExt] = useState('');
  const [scanStatus, setScanStatus] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [listKind, setListKind] = useState<'all' | 'song' | 'other' | 'audio' | 'video'>('all');
  const [selectedPlaylist, setSelectedPlaylist] = useState<string>('__all__');
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [importCategory, setImportCategory] = useState<'auto' | TrackCategory>('auto');
  const [listQuery, setListQuery] = useState('');
  const [settings, setSettings] = useState(getSettings);
  const [landscapeMode, setLandscapeMode] = useState(false);
  const [deckTop, setDeckTop] = useState(96);
  const [placeholders, setPlaceholders] = useState<MediaPlaceholderRecord[]>(() => getMediaPlaceholders());
  const [, setStatsRev] = useState(0);
  // Keep the missing-media placeholder list in sync with IndexedDB (and after each import).
  useEffect(() => {
    let alive = true;
    const refresh = () => {
      void refreshMediaPlaceholders()
        .then(() => { if (alive) setPlaceholders(getMediaPlaceholders()); })
        .catch(() => undefined);
    };
    refresh();
    window.addEventListener('nova:media', refresh);
    return () => {
      alive = false;
      window.removeEventListener('nova:media', refresh);
    };
  }, []);
  // Pin the transport deck directly under the fixed app header, whatever its
  // measured height is (mode tabs make it taller than the profile row alone).
  useEffect(() => {
    const measure = () => {
      const header = document.querySelector('header');
      const h = header ? Math.round(header.getBoundingClientRect().height) : 0;
      setDeckTop(h > 0 ? h + 2 : 96);
    };
    measure();
    const t = window.setTimeout(measure, 700);
    window.addEventListener('resize', measure);
    window.addEventListener('orientationchange', measure);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('resize', measure);
      window.removeEventListener('orientationchange', measure);
    };
  }, []);
  useEffect(() => {
    const bump = (ev: Event) => {
      const key = (ev as CustomEvent<string>).detail;
      if (key === 'nova_media_stats') setStatsRev(n => n + 1);
      if (key === 'nova_media_liked' || key === 'nova_media_meta') setLikedIds(getLikedTrackIds());
    };
    window.addEventListener('nova:ls', bump);
    return () => window.removeEventListener('nova:ls', bump);
  }, []);
  const caps = detectAndroidCapabilities();
  const offlinePlaylists = getOfflinePlaylists();
  useEffect(() => () => { if (landscapeMode) void lockOrientationNative('unlock'); }, [landscapeMode]);
  const filteredTracks = tracks.filter(t => {
    const cat = resolveTrackCategory(t);
    const playlistOk = selectedPlaylist === '__all__' || t.playlist === selectedPlaylist;
    const kindOk =
      listKind === 'all' ||
      (listKind === 'song' && cat === 'song') ||
      (listKind === 'other' && cat === 'other') ||
      (listKind === 'audio' && t.kind === 'audio') ||
      (listKind === 'video' && t.kind === 'video');
    return playlistOk && kindOk && (!listQuery.trim() || t.name.toLowerCase().includes(listQuery.trim().toLowerCase()));
  });
  const activePlayQueue = selectedPlaylist !== '__all__' ? selectedPlaylist : listKind === 'all' ? '__all__' : listKind;
  const recap = getMediaRecap(recapPeriod);
  const mostPlayed = getMostPlayed(12);
  const recapPeak = Math.max(1, ...recap.buckets.map(b => b.seconds));
  const likedTracks = tracks.filter(t => likedIds.includes(t.id));
  const songCount = tracks.filter(t => resolveTrackCategory(t) === 'song').length;
  const otherCount = tracks.length - songCount;
  useEffect(() => {
    const sync = () => setSettings(getSettings());
    window.addEventListener('nova:settings', sync);
    return () => window.removeEventListener('nova:settings', sync);
  }, []);
  useEffect(() => {
    engine.videoHost = hostRef.current;
    engine.attachVideo();
    return () => { engine.videoHost = null; };
  }, [s.track?.id, s.track?.kind]);
  const effectiveFilter = customExt.trim() || extFilter;
  const add = async (files: FileList | null) => {
    if (!files?.length) return;
    const targetPl = selectedPlaylist !== '__all__' ? selectedPlaylist : undefined;
    const { added, scanned, relinked } = await addMediaFiles(files, effectiveFilter, importCategory, targetPl);
    setScanStatus(`Scanned ${scanned} file${scanned === 1 ? '' : 's'} · imported ${added} matching (${effectiveFilter})${relinked ? ` · ${relinked} relinked to restored metadata` : ''}`);
    toast(
      added
        ? `${added} file${added > 1 ? 's' : ''} added${relinked ? ` · ${relinked} relinked` : ''}`
        : 'No matching audio/video files found',
      {
        body: added
          ? relinked
            ? `Matched ${relinked} missing-media placeholder${relinked > 1 ? 's' : ''} by content hash / name / size / type — likes, playlists, positions and stats stayed attached.`
            : `Stored locally in IndexedDB${targetPl ? ` → ${targetPl}` : ''}.`
          : `No files matched ${effectiveFilter}.`,
      },
    );
  };
  const scanFolder = async () => {
    setScanning(true);
    setScanStatus('Scanning folder…');
    try {
      const bridge = (window as unknown as {
        NovaMediaBridge?: {
          scanFiles?: (
            filter: string,
            existingMeta?: TrackMeta[],
          ) => Promise<{
            supported?: boolean;
            cancelled?: boolean;
            scanned?: number;
            files?: File[];
            count?: number;
            skippedExisting?: number;
            message?: string;
          }>;
        };
      }).NovaMediaBridge;
      if (bridge?.scanFiles) {
        const res = await bridge.scanFiles(effectiveFilter, tracks);
        if (res.cancelled) {
          setScanStatus('Folder scan cancelled.');
          return;
        }
        const targetPl = selectedPlaylist !== '__all__' ? selectedPlaylist : undefined;
        let added = 0;
        if (res.files?.length) {
          const imported = await addMediaFiles(res.files, effectiveFilter, importCategory, targetPl);
          added = imported.added;
        }
        const scannedCount = res.scanned ?? res.files?.length ?? 0;
        const skippedCount = res.skippedExisting ?? 0;
        setScanStatus(
          `Scanned ${scannedCount} file${scannedCount === 1 ? '' : 's'} · imported ${added}${skippedCount ? ` (${skippedCount} already in library)` : ''}.`,
        );
        if (added) {
          toast(`${added} media file${added > 1 ? 's' : ''} added`, {
            body: targetPl ? `Saved locally in ${targetPl}.` : 'Saved in offline Media Player library.',
          });
        } else if (skippedCount) {
          toast('Folder already synced', { body: `${skippedCount} matching file${skippedCount === 1 ? '' : 's'} already in library.` });
        }
        return;
      }
      if (caps.hasFilesystem) {
        const apkRes = await scanApkMediaDirectory(effectiveFilter);
        if (apkRes.supported && apkRes.added > 0) {
          setScanStatus(`Scanned ${apkRes.scanned} files on device · imported ${apkRes.added} (${effectiveFilter}).`);
          toast(`${apkRes.added} media file${apkRes.added > 1 ? 's' : ''} added`);
          setScanning(false);
          return;
        }
      }
      const res = await scanDirectoryHandle(effectiveFilter);
      if (res.cancelled) {
        setScanStatus('Folder scan cancelled.');
      } else if (res.supported) {
        setScanStatus(`Scanned ${res.scanned} files in folder · added ${res.added} matching (${effectiveFilter}).`);
        if (res.added) toast(`${res.added} media file${res.added > 1 ? 's' : ''} added`);
      } else {
        folderInputRef.current?.click();
      }
    } finally {
      setScanning(false);
    }
  };
  const handleAddYtPlaylist = async () => {
    const parsed = parseYtInput(ytUrl);
    if (!parsed) {
      toast('Invalid YouTube URL or ID', { body: 'Paste a playlist link (?list=...) or video link (youtu.be/... or watch?v=...)' });
      return;
    }
    setAddingYt(true);
    try {
      const meta = yt.online ? await lookupYtPlaylistMeta(parsed.id, parsed.kind) : {};
      const item: YtPlaylistItem = {
        id: parsed.id,
        kind: parsed.kind,
        title: ytLabel.trim() || meta.title || `${parsed.kind === 'video' ? 'Track' : 'Playlist'} (${parsed.id.slice(0, 11)})`,
        author: meta.author,
        vibe: meta.author ? `Custom ${parsed.kind === 'video' ? 'Audio' : 'Playlist'} · ${meta.author}` : `Custom · YT ${parsed.kind === 'video' ? 'Track' : 'Playlist'}`,
        url: ytUrl.trim().startsWith('http')
          ? ytUrl.trim()
          : parsed.kind === 'video'
            ? `https://music.youtube.com/watch?v=${parsed.id}`
            : `https://music.youtube.com/playlist?list=${parsed.id}`,
        custom: true,
      };
      setCustomYtLists(saveCustomYtPlaylist(item));
      setYtUrl('');
      setYtLabel('');
      toast('Saved to YouTube Library', { body: item.title });
      ytMusic.playPlaylist(item);
    } finally {
      setAddingYt(false);
    }
  };
  const runYtSearch = async (overrideQuery?: string, overrideMode?: YtSearchMode) => {
    const q = (overrideQuery ?? ytSearchQ).trim();
    const m = overrideMode ?? ytSearchMode;
    if (overrideQuery !== undefined) setYtSearchQ(q);
    if (overrideMode !== undefined) setYtSearchMode(m);
    setYtSearchBusy(true);
    try {
      const res = await searchYouTubeCatalog(q, m);
      setYtSearchResults(res.results);
      setYtSearchNote(res.note);
      setYtSearchHist(getYtSearchHistory());
    } finally {
      setYtSearchBusy(false);
    }
  };
  const scrollToVideoStage = () => {
    requestAnimationFrame(() => {
      if (ytVideoStageRef.current) {
        ytVideoStageRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  };
  const playYtResult = (item: YtSearchResult, mode: 'audio' | 'video') => {
    ytMusic.setViewMode(mode);
    ytMusic.playPlaylist({
      id: item.id,
      kind: item.kind,
      title: item.title,
      author: item.author,
      vibe: `${item.kind === 'playlist' ? 'Playlist' : 'Track'} · ${item.author}`,
      url: item.url,
    });
    if (mode === 'video') scrollToVideoStage();
  };
  const loadPlaylistTracklist = async (playlistId: string, title: string) => {
    setYtTracksBusy(true);
    try {
      const items = await fetchYtPlaylistTracks(playlistId);
      setYtTracksPreview({ title, items });
      if (!items.length) {
        toast('Tracklist unavailable', { body: 'YouTube RSS feed unavailable offline or blocked on web preview; press Play to stream the playlist.' });
      }
    } finally {
      setYtTracksBusy(false);
    }
  };
  const sendToArroxy = (targetUrl: string) => {
    lsSet('nova_arroxy_prefill', targetUrl);
    onNavigate('arroxy');
  };
  const allYtPlaylists = [...customYtLists, ...YT_DEFAULT_PLAYLISTS];

  return (
    <ModuleShell title="Media Player" sub={mediaTab === 'yt' ? `${allYtPlaylists.length} YT playlists · Audio & Video client` : `${tracks.length} local files · IndexedDB`} onBack={onBack} icon={<Music size={17} />}>
      <Tabs
        tabs={[
          { id: 'local', label: `Offline Media (${tracks.length})` },
          { id: 'yt', label: `YT Playlists & Music (${allYtPlaylists.length})` },
        ]}
        active={mediaTab}
        onChange={setMediaTab}
      />

      {mediaTab === 'local' && settings.experimental?.musicImmersivePlayer !== false && (
        <div className="bento-hero relative mb-2.5 overflow-hidden p-3">
          <div className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full bg-[var(--accent-2)]/20 blur-2xl" aria-hidden="true" />
          <div className="flex items-center gap-2.5">
            <div className="grad relative grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-2xl text-white shadow-lg">
              <Music size={24} />
              <span className="absolute bottom-1 right-1.5"><span className="nova-eq flex h-3 items-end gap-[2px]" aria-hidden="true">{[0, 1, 2, 3].map(i => <span key={i} className="w-[2px] rounded-full bg-white/90" style={{ height: `${5 + ((i * 3) % 7)}px`, animationDelay: `${i * 0.15}s` }} />)}</span></span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[8.5px] font-bold uppercase tracking-[0.22em] text-[var(--accent-2)]">{b('NOVA Music')}</p>
              <p className="truncate text-[14px] font-black leading-tight">Your offline soundtrack</p>
              <p className="truncate text-[9.5px] text-[var(--muted)]">
                {tracks.length ? `${songCount} songs · ${otherCount} movies & other · ${likedIds.length} liked` : 'Songs, movies, lectures — all stored on this phone'}
              </p>
            </div>
            {s.track && (
              <button
                type="button"
                onClick={() => setFullPlayerOpen(true)}
                aria-label="Open full player"
                className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full border border-white/15 bg-white/[.07] px-2.5 text-[9.5px] font-bold text-[var(--accent-2)]"
              >
                <Maximize2 size={13} /> Now playing
              </button>
            )}
          </div>
          <div className="no-scrollbar mt-2.5 flex gap-1.5 overflow-x-auto pb-0.5">
            {([
              { id: 'songs', label: 'Songs', count: songCount, icon: <Music size={15} />, from: '#7c3aed', to: '#c026d3', onClick: () => { setPlayerView('library'); setListKind('song'); setSelectedPlaylist('__all__'); engine.setActiveQueue('song'); } },
              { id: 'other', label: 'Movies & Other', count: otherCount, icon: <Clapperboard size={15} />, from: '#0ea5e9', to: '#2563eb', onClick: () => { setPlayerView('library'); setListKind('other'); setSelectedPlaylist('__all__'); engine.setActiveQueue('other'); } },
              { id: 'liked', label: 'Liked', count: likedIds.length, icon: <Heart size={15} />, from: '#f43f5e', to: '#ec4899', onClick: () => setPlayerView('liked') },
              { id: 'most', label: 'Most played', count: mostPlayed.length, icon: <Trophy size={15} />, from: '#f59e0b', to: '#f97316', onClick: () => setPlayerView('most') },
              { id: 'playlists', label: 'Playlists', count: offlinePlaylists.length, icon: <ListMusic size={15} />, from: '#10b981', to: '#0d9488', onClick: () => setPlayerView('playlists') },
              { id: 'recaps', label: 'Recaps', count: recap.totalPlays, icon: <BarChart3 size={15} />, from: '#6366f1', to: '#8b5cf6', onClick: () => setPlayerView('recaps') },
            ]).map(tile => (
              <button
                key={tile.id}
                type="button"
                onClick={tile.onClick}
                className={cn(
                  'flex min-w-[94px] shrink-0 flex-col items-start gap-1 rounded-xl border p-2 text-left transition',
                  (tile.id === 'liked' && playerView === 'liked') || (tile.id === 'songs' && playerView === 'library' && listKind === 'song') || (tile.id === 'other' && playerView === 'library' && listKind === 'other')
                    ? 'border-[var(--accent-2)]/60 bg-white/[.08]'
                    : 'border-white/10 bg-white/[.04] hover:bg-white/[.07]',
                )}
              >
                <span className="grid h-8 w-8 place-items-center rounded-lg text-white shadow" style={{ background: `linear-gradient(135deg, ${tile.from}, ${tile.to})` }}>{tile.icon}</span>
                <span className="w-full truncate text-[10px] font-bold leading-tight">{tile.label}</span>
                <span className="text-[8.5px] text-[var(--muted)]">{tile.count} {tile.id === 'liked' ? 'liked' : tile.id === 'recaps' ? 'plays' : 'items'}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {mediaTab === 'yt' ? (
        <div className="space-y-3">
          {yt.playlist && (
            <div
              className={cn(settings.experimental?.stickyPlayerDeck !== false && yt.viewMode === 'audio' && 'sticky z-30')}
              style={settings.experimental?.stickyPlayerDeck !== false && yt.viewMode === 'audio' ? { top: deckTop } : undefined}
            >
              <div className="bento-hero rounded-2xl border border-[var(--accent-2)]/35 bg-[color-mix(in_srgb,var(--bg)_95%,var(--accent)_5%)] p-3.5 shadow-[0_18px_40px_-18px_rgba(0,0,0,.85)] ring-1 ring-white/10 backdrop-blur-xl">
                {yt.viewMode === 'video' && (
                  <div
                    ref={ytVideoStageRef}
                    data-testid="yt-video-stage"
                    className="mb-2.5 w-full overflow-hidden rounded-xl border border-white/15 bg-black"
                  >
                    <div className="aspect-video w-full" />
                    <div className="h-[88px] w-full" />
                  </div>
                )}
                <div className="flex items-center gap-2.5">
                  <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-lg border border-white/15 bg-[#080d1e]">
                    {(yt.currentVideoId || yt.embedKind === 'video') ? (
                      <img
                        src={`https://i.ytimg.com/vi/${encodeURIComponent(yt.currentVideoId || yt.embedListId)}/hqdefault.jpg`}
                        alt={yt.trackTitle || yt.playlist.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="grad grid h-full w-full place-items-center text-white"><Radio size={18} /></div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-[13px] font-bold">{yt.trackTitle || yt.playlist.title}</p>
                      {yt.playing && !yt.error && (
                        <span className="shrink-0 rounded-full border border-[var(--ok)]/40 bg-[color-mix(in_srgb,var(--ok)_12%,transparent)] px-2 py-0.5 text-[8.5px] font-bold text-[var(--ok)]">
                          {yt.viewMode === 'video' ? 'Video Active' : 'BG Keepalive Active'}
                        </span>
                      )}
                    </div>
                    <p className="truncate text-[10px] text-[var(--muted)]">
                      {yt.trackAuthor || yt.playlist.vibe}{yt.embedKind === 'video' ? ' · Single Track' : ` · Track #${yt.playlistIndex + 1}${yt.trackCount > 0 ? ` of ${yt.trackCount}` : ''}`}{!yt.ready && !yt.error ? ' · Connecting…' : ''}
                    </p>
                  </div>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => ytMusic.setViewMode('audio')}
                    className={cn('inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[9.5px] font-bold', yt.viewMode === 'audio' ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}
                  >
                    <Headphones size={11} /> Audio-Only (BG)
                  </button>
                  <button
                    type="button"
                    onClick={() => { ytMusic.setViewMode('video'); scrollToVideoStage(); }}
                    className={cn('inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[9.5px] font-bold', yt.viewMode === 'video' ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}
                  >
                    <Video size={11} /> Watch Video
                  </button>
                  <button
                    type="button"
                    onClick={() => sendToArroxy(yt.currentVideoId ? `https://www.youtube.com/watch?v=${yt.currentVideoId}` : yt.playlist!.url)}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[.04] px-2.5 py-1 text-[9.5px] font-bold text-[var(--accent-2)]"
                  >
                    <Download size={11} /> Download in Arroxy
                  </button>
                </div>
                {yt.error && (
                  <div role="alert" className="mt-2 rounded-lg border border-[var(--warn)]/40 bg-[color-mix(in_srgb,var(--warn)_10%,transparent)] p-2 text-[10px] text-[var(--warn)]">
                    <p>{yt.error}</p>
                    <button
                      type="button"
                      onClick={() => void openExternalUrl(yt.playlist!.url)}
                      className="mt-1.5 inline-flex items-center gap-1 rounded-md border border-[var(--warn)]/40 bg-black/25 px-2 py-1 text-[9.5px] font-bold text-[var(--ink)]"
                    >
                      <Link2 size={11} /> Open Playlist in YouTube Music
                    </button>
                  </div>
                )}
                {yt.viewMode !== 'video' && yt.duration > 0 && yt.duration <= 36000 && (
                  <div className="mt-2">
                    <input
                      type="range"
                      min={0}
                      max={Math.floor(yt.duration)}
                      value={Math.min(Math.floor(yt.duration), Math.floor(yt.currentTime))}
                      aria-label="Seek YouTube track"
                      onChange={e => ytMusic.seekTo(Number(e.target.value))}
                      className="w-full"
                    />
                    <div className="flex justify-between text-[9px] text-[var(--muted)] tabular">
                      <span>{fmtClock(yt.currentTime)}</span>
                      <span>{fmtClock(yt.duration)}</span>
                    </div>
                  </div>
                )}
                {yt.viewMode === 'video' ? (
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2 pr-12">
                    <p className="flex items-center gap-1.5 text-[9px] text-[var(--muted)]" data-testid="yt-app-controls-priority">
                      <span className="font-bold uppercase tracking-wide text-[var(--accent-2)]">NOVA controls active</span>
                      <span>· Auto-BG on minimize</span>
                    </p>
                    <div className="flex items-center gap-1.5" data-testid="yt-app-panel-controls">
                      <Moon size={12} className="text-[var(--muted)]" />
                      <select
                        value={ytSleepMin}
                        aria-label="YouTube sleep timer"
                        className="field h-8 w-28 py-0 text-[10px]"
                        onChange={e => {
                          const v = Number(e.target.value);
                          setYtSleepMin(v);
                          ytMusic.setSleep(v || null);
                          if (v) toast(`YouTube sleep timer: ${v} min`);
                        }}
                      >
                        <option value={0}>Sleep off</option>
                        <option value={15}>15 min</option>
                        <option value={30}>30 min</option>
                        <option value={60}>60 min</option>
                      </select>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="mt-2 flex items-center justify-between gap-2 text-[9px] text-[var(--muted)]" data-testid="yt-app-controls-priority">
                      <span className="font-bold uppercase tracking-wide text-[var(--accent-2)]">NOVA controls active</span>
                      <span>Override YouTube&apos;s iframe buttons</span>
                    </p>
                    <div className="mt-1.5 flex items-center justify-center gap-2" data-testid="yt-app-panel-controls">
                      <button type="button" onClick={() => ytMusic.toggleShuffle()} aria-label="Shuffle YouTube playlist" className={cn('grid h-9 w-9 place-items-center rounded-lg', yt.shuffle ? 'text-[var(--accent-2)]' : 'text-[var(--muted)]')}><Shuffle size={15} /></button>
                      <button type="button" onClick={() => ytMusic.prev()} aria-label="Previous YouTube track" className="grid h-10 w-10 place-items-center rounded-lg bg-white/[.05]"><SkipBack size={17} /></button>
                      <button type="button" onClick={() => ytMusic.toggle()} aria-label={yt.playing ? 'Pause YouTube audio' : 'Play YouTube audio'} className="grad grid h-12 w-12 place-items-center rounded-full text-white shadow-lg">
                        {yt.playing ? <Pause size={20} /> : <Play size={20} className="ml-0.5" />}
                      </button>
                      <button type="button" onClick={() => ytMusic.next()} aria-label="Next YouTube track" className="grid h-10 w-10 place-items-center rounded-lg bg-white/[.05]"><SkipForward size={17} /></button>
                      <button type="button" onClick={() => ytMusic.cycleRepeat()} aria-label={`Repeat mode: ${yt.repeat}`} className={cn('grid h-9 w-9 place-items-center rounded-lg', yt.repeat === 'one' ? 'text-[var(--accent-2)]' : 'text-[var(--muted)]')}>
                        {yt.repeat === 'one' ? <Repeat1 size={15} /> : <Repeat size={15} />}
                      </button>
                      <button type="button" onClick={() => ytMusic.stop()} aria-label="Stop YouTube audio" className="grid h-9 w-9 place-items-center rounded-lg text-[var(--muted)]"><Trash2 size={14} /></button>
                    </div>
                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 pr-12">
                      <div className="flex min-w-[140px] flex-1 items-center gap-2">
                        <Volume2 size={13} className="shrink-0 text-[var(--muted)]" />
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={yt.volume}
                          aria-label="YouTube audio volume"
                          onChange={e => ytMusic.setVolume(Number(e.target.value))}
                          className="w-full"
                        />
                        <span className="w-8 text-right text-[9.5px] font-bold tabular text-[var(--muted)]">{yt.volume}%</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Moon size={12} className="text-[var(--muted)]" />
                        <select
                          value={ytSleepMin}
                          aria-label="YouTube sleep timer"
                          className="field h-8 w-28 py-0 text-[10px]"
                          onChange={e => {
                            const v = Number(e.target.value);
                            setYtSleepMin(v);
                            ytMusic.setSleep(v || null);
                            if (v) toast(`YouTube sleep timer: ${v} min`);
                          }}
                        >
                          <option value={0}>Sleep off</option>
                          <option value={15}>15 min</option>
                          <option value={30}>30 min</option>
                          <option value={60}>60 min</option>
                        </select>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
          <div className="bento p-3.5">
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--accent-2)]">
                <Radio size={13} /> YouTube &amp; YT Music Client
              </span>
              <Chip tone={yt.online ? 'ok' : 'warn'}>
                {yt.online ? <><Wifi size={10} /> Online</> : <><WifiOff size={10} /> Offline</>}
              </Chip>
            </div>
            <p className="text-[10px] leading-relaxed text-[var(--muted)]">
              Search songs, playlists, and videos in {b('NOVA')}. Switch seamlessly between <b>Video mode</b> and <b>Audio-Only background mode</b> (with lock-screen controls). Uses official privacy-enhanced embeds (<code>youtube-nocookie.com</code> removes ad-tracking cookies; YouTube itself controls standard player ads).
            </p>
          </div>

          <Section title="Search Videos, Music & Playlists">
            <div className="bento space-y-2 p-3">
              <form className="flex gap-1.5" onSubmit={e => { e.preventDefault(); void runYtSearch(); }}>
                <div className="relative min-w-0 flex-1">
                  <input
                    value={ytSearchQ}
                    onChange={e => setYtSearchQ(e.target.value)}
                    placeholder="Search songs, lectures, videos, or paste any YT URL…"
                    aria-label="Search YouTube or YouTube Music"
                    className={cn('field w-full text-[11px]', ytSearchQ && 'pr-8')}
                  />
                  {ytSearchQ && (
                    <button
                      type="button"
                      onClick={() => { setYtSearchQ(''); setYtSearchNote(null); }}
                      aria-label="Clear YouTube search"
                      className="absolute right-1.5 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-md text-[var(--muted)] hover:text-[var(--ink)]"
                    >
                      <X size={13} />
                    </button>
                  )}
                </div>
                <Btn type="submit" small variant="grad" disabled={ytSearchBusy}>
                  <Search size={12} className={ytSearchBusy ? 'animate-pulse' : ''} /> Search
                </Btn>
              </form>
              <div className="no-scrollbar flex gap-1 overflow-x-auto">
                {([
                  ['all', 'All'],
                  ['music', 'Songs & Music'],
                  ['playlist', 'Playlists'],
                  ['study', 'Lectures & Study'],
                ] as const).map(([mId, lbl]) => (
                  <button
                    key={mId}
                    type="button"
                    onClick={() => void runYtSearch(ytSearchQ, mId)}
                    className={cn('shrink-0 rounded-full border px-2.5 py-1 text-[9px] font-bold', ytSearchMode === mId ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              {ytSearchHist.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {ytSearchHist.slice(0, 5).map(h => (
                    <button
                      key={h}
                      type="button"
                      onClick={() => void runYtSearch(h, ytSearchMode)}
                      className="rounded-full border border-white/10 bg-white/[.03] px-2 py-0.5 text-[9px] text-[var(--muted)] hover:text-[var(--ink)]"
                    >
                      {h}
                    </button>
                  ))}
                </div>
              )}
              {ytSearchNote && <p className="text-[9.5px] text-[var(--warn)]">{ytSearchNote}</p>}
              <div className="space-y-1.5" data-testid="yt-search-results">
                {ytSearchResults.slice(0, 14).map(item => (
                  <div key={`${item.kind}-${item.id}`} className="bento flex items-center gap-2 p-2">
                    <div className="relative h-11 w-14 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-[#080d1e]">
                      {item.thumb ? (
                        <img src={item.thumb} alt="" loading="lazy" className="h-full w-full object-cover" />
                      ) : (
                        <div className="grad grid h-full w-full place-items-center text-white"><ListMusic size={15} /></div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11px] font-bold">{item.title}</p>
                      <p className="truncate text-[9px] text-[var(--muted)]">
                        {item.author}{item.durationText ? ` · ${item.durationText}` : ''} · {item.kind}
                      </p>
                      <div className="mt-1 flex flex-wrap gap-1">
                        <button type="button" onClick={() => playYtResult(item, 'audio')} className="inline-flex items-center gap-1 rounded bg-[var(--accent)]/20 px-1.5 py-0.5 text-[8.5px] font-bold text-[var(--accent-2)]">
                          <Headphones size={9} /> Play Audio
                        </button>
                        <button type="button" onClick={() => playYtResult(item, 'video')} className="inline-flex items-center gap-1 rounded bg-white/[.07] px-1.5 py-0.5 text-[8.5px] font-bold text-[var(--ink)]">
                          <Video size={9} /> Watch
                        </button>
                        <button
                          type="button"
                          onClick={() => ytMusic.enqueue({ id: item.id, kind: item.kind, title: item.title, author: item.author, vibe: item.author, url: item.url })}
                          className="inline-flex items-center gap-1 rounded bg-white/[.05] px-1.5 py-0.5 text-[8.5px] font-semibold text-[var(--muted)]"
                        >
                          <Plus size={9} /> Queue
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const updated = saveCustomYtPlaylist({
                              id: item.id,
                              kind: item.kind,
                              title: item.title,
                              author: item.author,
                              vibe: `${item.kind === 'video' ? 'Audio' : 'Playlist'} · ${item.author}`,
                              url: item.url,
                              custom: true,
                            });
                            setCustomYtLists(updated);
                            toast('Saved to YouTube Library', { body: item.title });
                          }}
                          className="inline-flex items-center gap-1 rounded bg-white/[.05] px-1.5 py-0.5 text-[8.5px] font-semibold text-[var(--muted)]"
                        >
                          <Bookmark size={9} /> Save
                        </button>
                        {item.kind === 'playlist' && (
                          <button
                            type="button"
                            disabled={ytTracksBusy}
                            onClick={() => void loadPlaylistTracklist(item.id, item.title)}
                            className="inline-flex items-center gap-1 rounded bg-white/[.05] px-1.5 py-0.5 text-[8.5px] font-semibold text-[var(--accent-2)]"
                          >
                            <ListMusic size={9} /> Tracks
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => sendToArroxy(item.url)}
                          className="inline-flex items-center gap-1 rounded bg-white/[.05] px-1.5 py-0.5 text-[8.5px] font-semibold text-[var(--muted)]"
                        >
                          <Download size={9} /> Arroxy
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <Accordion title={<span className="flex items-center gap-1.5 text-[10px]"><ShieldCheck size={12} className="text-[var(--accent-2)]" /> Privacy Embed &amp; Optional Search Host</span>}>
                <div className="space-y-2 text-[10px]">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold">Use Privacy-Enhanced Embeds (youtube-nocookie.com)</p>
                      <p className="text-[9px] text-[var(--muted)]">Disables YouTube tracking cookies on direct browser embeds.</p>
                    </div>
                    <Toggle checked={yt.privacyEmbed} onChange={v => ytMusic.setPrivacyEmbed(v)} label="Privacy-enhanced YouTube embed" />
                  </div>
                  <div className="flex gap-1.5">
                    <input
                      value={ytSearchHost}
                      onChange={e => setYtSearchHostInput(e.target.value)}
                      placeholder="Optional Piped/Invidious host (e.g. https://pipedapi.kavin.rocks)"
                      aria-label="Custom YouTube search API host"
                      className="field min-w-0 flex-1 text-[10px]"
                    />
                    <Btn
                      small
                      variant="soft"
                      onClick={() => {
                        const r = setYtSearchHost(ytSearchHost);
                        toast(r.ok ? 'Search host updated' : 'Invalid URL', { body: r.ok ? (r.url || 'Cleared custom host') : r.error });
                      }}
                    >
                      Save
                    </Btn>
                  </div>
                </div>
              </Accordion>
            </div>
          </Section>

          {ytTracksPreview && ytTracksPreview.items.length > 0 && (
            <Section
              title={`Playlist Tracks · ${ytTracksPreview.title} (${ytTracksPreview.items.length})`}
              right={
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      for (const trk of ytTracksPreview.items) {
                        ytMusic.enqueue({ id: trk.id, kind: 'video', title: trk.title, author: trk.author, vibe: trk.author, url: trk.url });
                      }
                      playYtResult(ytTracksPreview.items[0], yt.viewMode);
                    }}
                    className="text-[9px] font-bold text-[var(--accent-2)]"
                  >
                    Play &amp; Queue All
                  </button>
                  <button type="button" onClick={() => setYtTracksPreview(null)} className="text-[9px] font-bold text-[var(--muted)]">Close</button>
                </div>
              }
            >
              <div className="space-y-1.5">
                {ytTracksPreview.items.map((trk, idx) => (
                  <div key={trk.id} className="bento flex items-center gap-2 p-2">
                    <span className="w-5 shrink-0 text-center text-[10px] font-bold text-[var(--accent-2)]">{idx + 1}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11px] font-semibold">{trk.title}</p>
                      <p className="truncate text-[9px] text-[var(--muted)]">{trk.author}</p>
                    </div>
                    <button type="button" onClick={() => playYtResult(trk, 'audio')} aria-label={`Play ${trk.title} audio`} className="rounded bg-[var(--accent)]/20 p-1.5 text-[var(--accent-2)]"><Headphones size={12} /></button>
                    <button type="button" onClick={() => playYtResult(trk, 'video')} aria-label={`Watch ${trk.title}`} className="rounded bg-white/[.06] p-1.5 text-[var(--ink)]"><Video size={12} /></button>
                    <button type="button" onClick={() => sendToArroxy(trk.url)} aria-label={`Download ${trk.title} in Arroxy`} className="rounded bg-white/[.06] p-1.5 text-[var(--muted)]"><Download size={12} /></button>
                  </div>
                ))}
              </div>
            </Section>
          )}

          {yt.queue.length > 0 && (
            <Section
              title={`Up Next Queue (${yt.queue.length})`}
              right={<button type="button" onClick={() => ytMusic.clearQueue()} className="text-[9px] font-bold text-[var(--bad)]">Clear</button>}
            >
              <div className="space-y-1">
                {yt.queue.map(q => {
                  const isCur = yt.playlist?.id === q.id;
                  return (
                    <div key={q.id} className={cn('bento flex items-center gap-2 px-2.5 py-2', isCur && 'border-[var(--accent-2)]/60')}>
                      <button type="button" onClick={() => ytMusic.playPlaylist(q)} aria-label={`Play ${q.title}`} className={cn('grid h-7 w-7 shrink-0 place-items-center rounded-lg', isCur && yt.playing ? 'grad text-white' : 'bg-white/[.06] text-[var(--accent-2)]')}>
                        <Play size={11} className="ml-0.5" />
                      </button>
                      <button type="button" onClick={() => ytMusic.playPlaylist(q)} className="min-w-0 flex-1 text-left">
                        <p className="truncate text-[11px] font-semibold">{q.title}</p>
                        <p className="truncate text-[9px] text-[var(--muted)]">{q.author || q.vibe}</p>
                      </button>
                      <button type="button" onClick={() => ytMusic.removeFromQueue(q.id)} aria-label={`Remove ${q.title} from queue`} className="p-1 text-[var(--muted)]"><Trash2 size={12} /></button>
                    </div>
                  );
                })}
              </div>
            </Section>
          )}

          <Section title="Add Any YouTube Playlist or Track">
            <div className="bento space-y-2 p-3">
              <input
                value={ytUrl}
                onChange={e => setYtUrl(e.target.value)}
                placeholder="Playlist (?list=...) or Video URL (youtu.be/...)"
                aria-label="YouTube playlist link or ID"
                className="field w-full text-[11px]"
              />
              <div className="flex gap-1.5">
                <input
                  value={ytLabel}
                  onChange={e => setYtLabel(e.target.value)}
                  placeholder="Optional custom name (auto-fetches when online)"
                  aria-label="Custom playlist name"
                  className="field flex-1 text-[10.5px]"
                />
                <Btn small variant="grad" disabled={!ytUrl.trim() || addingYt} onClick={() => void handleAddYtPlaylist()}>
                  <Plus size={12} /> {addingYt ? 'Adding…' : 'Add & Play'}
                </Btn>
              </div>
            </div>
          </Section>

          <Section title={`Popular & Saved Playlists (${allYtPlaylists.length})`}>
            <div className="space-y-1.5">
              {allYtPlaylists.map(pl => {
                const isActive = yt.playlist?.id === pl.id;
                return (
                  <div key={pl.id} className={cn('bento flex items-center gap-2.5 p-2.5', isActive && 'border-[var(--accent-2)] bg-[color-mix(in_srgb,var(--accent-2)_8%,transparent)]')}>
                    <button
                      type="button"
                      onClick={() => ytMusic.playPlaylist(pl)}
                      aria-label={`Play ${pl.title}`}
                      className={cn('grid h-9 w-9 shrink-0 place-items-center rounded-xl', isActive && yt.playing ? 'grad text-white' : 'bg-white/[.06] text-[var(--accent-2)]')}
                    >
                      {isActive && yt.playing ? <Pause size={15} /> : <Play size={15} className="ml-0.5" />}
                    </button>
                    <button type="button" onClick={() => ytMusic.playPlaylist(pl)} className="min-w-0 flex-1 text-left">
                      <p className="truncate text-[11.5px] font-bold">{pl.title}</p>
                      <p className="truncate text-[9px] text-[var(--muted)]">{pl.vibe} · list={pl.id}</p>
                    </button>
                    {pl.custom && (
                      <button
                        type="button"
                        aria-label={`Remove ${pl.title}`}
                        onClick={() => setCustomYtLists(removeCustomYtPlaylist(pl.id))}
                        className="p-1.5 text-[var(--muted)]"
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => void openExternalUrl(pl.url)}
                      aria-label={`Open ${pl.title} link`}
                      className="p-1.5 text-[var(--muted)] hover:text-[var(--accent-2)]"
                    >
                      <Link2 size={13} />
                    </button>
                  </div>
                );
              })}
            </div>
          </Section>
        </div>
      ) : (
        <>
          <div className="bento mb-2.5 space-y-2 px-3 py-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-bold">Offline Songs, Movies &amp; Other Media</p>
            <p className="text-[9.5px] text-[var(--muted)]">{tracks.length ? `${tracks.filter(t => resolveTrackCategory(t) === 'song').length} songs · ${tracks.filter(t => resolveTrackCategory(t) === 'other').length} movies/other` : 'Import MP3 songs, MP4 movies, or lectures'}</p>
          </div>
          <label className="grad inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-xl px-3 text-[11px] font-bold text-white shadow">
            <Plus size={13} /> Add media
            <input type="file" accept="audio/*,video/*" multiple className="hidden" aria-label="Add media files" onChange={e => { void add(e.target.files); e.target.value = ''; }} />
          </label>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-1.5 border-t border-white/10 pt-2">
          <span className="text-[9.5px] text-[var(--muted)]">Import as:</span>
          <div className="flex flex-wrap gap-1">
            {([
              ['auto', 'Auto detect'],
              ['song', 'Songs (0:00 start)'],
              ['other', 'Other / Movies (Resume)'],
            ] as const).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setImportCategory(id)}
                className={cn('rounded-lg border px-2 py-1 text-[9px] font-bold', importCategory === id ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="bento mb-2.5 flex items-center justify-between gap-2 px-3 py-2">
        <div>
          <p className="text-[11px] font-semibold">Show mini player in Study mode</p>
          <p className="text-[9px] text-[var(--muted)]">Keep background audio/lecture bar visible while studying · last track auto-saves to floating controls.</p>
        </div>
        <Toggle
          checked={settings.showPlayerInStudy}
          onChange={v => {
            const next = { ...settings, showPlayerInStudy: v };
            saveSettings(next);
            setSettings(next);
          }}
          label="Show mini player in Study mode"
        />
      </div>

      <Accordion title={<span className="flex items-center gap-1.5"><FolderSearch size={13} className="text-[var(--accent-2)]" /> Scan Phone / Folder by Extension</span>}>
        <p className="mb-2 text-[10px] leading-relaxed text-[var(--muted)]">
          Pick a file filter (<code>.mp3</code>, <code>.mp4</code>, All Audio, All Video, or custom extension) and scan any selected folder on your device.
        </p>
        <div className="mb-2 flex flex-wrap gap-1">
          {SCAN_PRESETS.map(p => (
            <button
              key={p.id}
              type="button"
              onClick={() => { setExtFilter(p.id); setCustomExt(''); }}
              className={cn('rounded-lg border px-2 py-1 text-[9.5px] font-bold', extFilter === p.id && !customExt.trim() ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}
            >
              {p.label}
            </button>
          ))}
        </div>
        <div className="mb-2 flex gap-1.5">
          <input
            value={customExt}
            onChange={e => setCustomExt(e.target.value)}
            placeholder="Custom extension e.g. .opus or .aac"
            aria-label="Custom media extension"
            className="field flex-1 text-[11px]"
          />
        </div>
        <div className="flex gap-2">
          <Btn variant="grad" className="flex-1" disabled={scanning} onClick={() => void scanFolder()}>
            <FolderSearch size={13} /> {scanning ? 'Scanning…' : 'Scan folder'}
          </Btn>
          <label className="bento bento-tile inline-flex min-h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 text-[11px] font-semibold">
            <FileUp size={13} /> Filter-pick files
            <input
              type="file"
              accept={effectiveFilter === 'all-audio' ? 'audio/*' : effectiveFilter === 'all-video' ? 'video/*' : effectiveFilter === 'all-media' ? 'audio/*,video/*' : effectiveFilter}
              multiple
              className="hidden"
              onChange={e => { void add(e.target.files); e.target.value = ''; }}
            />
          </label>
          <input
            ref={folderInputRef}
            type="file"
            multiple
            // @ts-expect-error webkitdirectory is standard in Chromium/Android WebView folder pickers
            webkitdirectory=""
            directory=""
            className="hidden"
            onChange={e => { void add(e.target.files); e.target.value = ''; }}
          />
        </div>
        {scanStatus && <p className="mt-2 text-[10px] font-semibold text-[var(--accent-2)]">{scanStatus}</p>}
      </Accordion>
      {s.track?.kind === 'video' && (
        <ActiveVideoStage track={s.track} hostRef={hostRef} hasElement={Boolean(engine.el)} />
      )}
      {s.error && (
        <div role="alert" className="mb-3 flex items-center gap-2 rounded-xl border border-[var(--warn)]/40 bg-[color-mix(in_srgb,var(--warn)_10%,transparent)] px-3 py-2 text-[10.5px] text-[var(--warn)]">
          <AlertTriangle size={14} className="shrink-0" />
          <span>{s.error}</span>
        </div>
      )}
      {s.track ? (
        <div
          className={cn('mb-3', settings.experimental?.stickyPlayerDeck !== false && 'sticky z-30')}
          style={settings.experimental?.stickyPlayerDeck !== false ? { top: deckTop } : undefined}
        >
        <div className="bento-hero bg-[color-mix(in_srgb,var(--bg)_95%,var(--accent)_5%)] p-3 shadow-[0_18px_40px_-18px_rgba(0,0,0,.8)] ring-1 ring-white/10 backdrop-blur-xl">
          <div className="mb-1.5 space-y-1">
            <div className="flex items-center justify-between gap-2">
              <p className="min-w-0 flex-1 truncate text-[13px] font-bold">{s.track.name}</p>
              <button
                type="button"
                onClick={() => {
                  const nowLiked = toggleLikedTrack(s.track!.id);
                  setLikedIds(getLikedTrackIds());
                  toast(nowLiked ? 'Added to Liked songs' : 'Removed from Liked songs');
                }}
                aria-label={likedIds.includes(s.track.id) ? `Unlike ${s.track.name}` : `Like ${s.track.name}`}
                aria-pressed={likedIds.includes(s.track.id)}
                className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-white/15 bg-white/[.06]"
              >
                <Heart size={13} className={likedIds.includes(s.track.id) ? 'fill-[#f43f5e] text-[#f43f5e]' : 'text-[var(--muted)]'} />
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-1">
              <button
                type="button"
                onClick={() => setFullPlayerOpen(true)}
                aria-label="Expand now playing"
                className="inline-flex h-6 items-center gap-1 rounded-lg border border-white/15 bg-white/[.06] px-2 text-[9px] font-bold text-[var(--accent-2)]"
              >
                <Maximize2 size={10} /> Full player
              </button>
              <button
                type="button"
                onClick={() => {
                  const nextCat: TrackCategory = resolveTrackCategory(s.track) === 'other' ? 'song' : 'other';
                  setTrackCategory(s.track!.id, nextCat);
                  toast(nextCat === 'other' ? 'Moved to Movies / Other' : 'Moved to Songs', {
                    body: nextCat === 'other' ? '“Start where you left” resume is ON for this track.' : 'Songs always start cleanly from 0:00.',
                  });
                }}
                className="h-6 rounded-lg border border-white/15 bg-white/[.06] px-2 text-[9px] font-bold text-[var(--accent-2)]"
              >
                {resolveTrackCategory(s.track) === 'other' ? 'Other · Resume' : 'Song · 0:00'}
              </button>
              <Chip tone="accent">{s.track.kind}</Chip>
            </div>
          </div>
          <input type="range" min={0} max={s.duration || 0} step={0.5} value={s.time} onChange={e => engine.seek(Number(e.target.value))} className="w-full" aria-label="Seek" />
          <div className="flex justify-between text-[9px] text-[var(--muted)] tabular"><span>{fmtClock(s.time)}</span><span>{fmtClock(s.duration)}</span></div>
          <div className="mt-1.5 flex items-center justify-center gap-1.5">
            <button onClick={() => engine.toggleShuffle()} aria-label="Shuffle" className={cn('grid h-8 w-8 place-items-center rounded-lg', s.shuffle ? 'text-[var(--accent-2)]' : 'text-[var(--muted)]')}><Shuffle size={14} /></button>
            <button onClick={() => engine.prev()} aria-label="Previous" className="grid h-9 w-9 place-items-center rounded-lg"><SkipBack size={17} /></button>
            <button onClick={() => engine.skipBy(-10)} aria-label="Rewind 10 seconds" className="grid h-8 w-8 place-items-center rounded-lg text-[10px] font-bold text-[var(--muted)] hover:text-[var(--ink)]"><RotateCcw size={14} /></button>
            <button onClick={() => engine.toggle()} aria-label={s.playing ? 'Pause' : 'Play'} className="grad grid h-12 w-12 place-items-center rounded-full text-white shadow-xl">{s.playing ? <Pause size={20} /> : <Play size={20} className="ml-0.5" />}</button>
            <button onClick={() => engine.skipBy(10)} aria-label="Forward 10 seconds" className="grid h-8 w-8 place-items-center rounded-lg text-[10px] font-bold text-[var(--muted)] hover:text-[var(--ink)]"><RotateCw size={14} /></button>
            <button onClick={() => engine.next()} aria-label="Next" className="grid h-9 w-9 place-items-center rounded-lg"><SkipForward size={17} /></button>
            <button onClick={() => engine.cycleRepeat()} aria-label={`Repeat ${s.repeat}`} className={cn('grid h-8 w-8 place-items-center rounded-lg', s.repeat !== 'off' ? 'text-[var(--accent-2)]' : 'text-[var(--muted)]')}>
              {s.repeat === 'one' ? <Repeat1 size={14} /> : <Repeat size={14} />}
            </button>
          </div>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5 border-t border-white/10 pt-2">
            <div className="flex flex-wrap items-center gap-1">
              <Btn small variant={s.loopA !== null ? 'soft' : 'ghost'} onClick={() => engine.setLoopA()}>
                Set A{s.loopA !== null ? ` (${fmtClock(s.loopA)})` : ''}
              </Btn>
              <Btn small variant={s.loopB !== null ? 'soft' : 'ghost'} onClick={() => engine.setLoopB()}>
                Set B{s.loopB !== null ? ` (${fmtClock(s.loopB)})` : ''}
              </Btn>
              {(s.loopA !== null || s.loopB !== null) && (
                <Btn small variant="ghost" onClick={() => engine.clearLoop()}>Clear Loop</Btn>
              )}
              <Btn small onClick={() => engine.cycleRate()}>{s.rate}×</Btn>
            </div>
            <div className="flex items-center gap-1.5">
              {s.track.kind === 'video' && (
                <Btn small onClick={() => {
                  const next = !landscapeMode;
                  setLandscapeMode(next);
                  void lockOrientationNative(next ? 'landscape' : 'unlock');
                }}>
                  <Maximize2 size={11} /> {landscapeMode ? 'Portrait' : 'Landscape'}
                </Btn>
              )}
              {s.track.kind === 'video' && typeof document !== 'undefined' && document.pictureInPictureEnabled && !caps.isAndroidWebView && (
                <Btn small onClick={() => {
                  if (engine.el instanceof HTMLVideoElement) {
                    if (document.pictureInPictureElement) void document.exitPictureInPicture().catch(() => undefined);
                    else void engine.el.requestPictureInPicture?.().catch(() => undefined);
                  }
                }}>PiP</Btn>
              )}
              <Moon size={12} className="text-[var(--muted)]" />
              <select value={sleepMin} aria-label="Sleep timer" className="field h-8 w-28 py-0 text-[10px]"
                onChange={e => { const v = Number(e.target.value); setSleepMin(v); engine.setSleep(v || null); if (v) toast(`Sleep timer: ${v} min`, { body: 'Media will pause gently. Rest well.' }); }}>
                <option value={0}>Sleep off</option><option value={15}>15 min</option><option value={30}>30 min</option><option value={60}>60 min</option>
              </select>
            </div>
          </div>
          {s.sleepAt && <p className="mt-1 text-center text-[9px] text-[var(--warn)]">Pausing at {new Date(s.sleepAt).toLocaleTimeString()}</p>}
          <p className="mt-1.5 border-t border-white/10 pt-1.5 text-[9px] text-[var(--muted)]">
            Lock-screen controls active · deck stays pinned while you scroll
          </p>
        </div>
        </div>
      ) : (
        tracks.length > 0 && <div className="bento mb-3 p-4 text-center"><p className="text-[12px] text-[var(--muted)]">Pick a track below — one plays at a time, guaranteed.</p></div>
      )}
      <div className="mb-2">
        <Tabs
          tabs={[
            { id: 'library', label: `Library (${tracks.length})` },
            { id: 'liked', label: `Liked (${likedIds.length})` },
            { id: 'most', label: 'Most played' },
            { id: 'playlists', label: `Playlists (${offlinePlaylists.length})` },
            { id: 'recaps', label: 'Recaps' },
          ]}
          active={playerView}
          onChange={id => setPlayerView(id as PlayerView)}
        />
      </div>
      {playerView === 'library' && (
      <Section
        title={`Playlists & Library (${filteredTracks.length}/${tracks.length})`}
        right={tracks.length > 0 ? (
          <div className="flex gap-1">
            {tracks.length > 1 && <button type="button" onClick={() => sortTracks('name')} className="rounded-md border border-white/10 px-2 py-0.5 text-[9px] font-semibold text-[var(--muted)] hover:text-[var(--ink)]">A–Z</button>}
            {tracks.length > 1 && <button type="button" onClick={() => sortTracks('newest')} className="rounded-md border border-white/10 px-2 py-0.5 text-[9px] font-semibold text-[var(--muted)] hover:text-[var(--ink)]">Newest</button>}
            <button type="button" onClick={() => void wipeMedia().then(() => toast('Playlist cleared'))} className="rounded-md border border-[var(--bad)]/30 px-2 py-0.5 text-[9px] font-semibold text-[var(--bad)]">Clear</button>
          </div>
        ) : undefined}
      >
        {placeholders.length > 0 && (
          <div className="bento mb-2.5 border-[var(--warn)]/40 p-3" role="status">
            <p className="flex items-center gap-1.5 text-[11.5px] font-bold text-[var(--warn)]"><AlertTriangle size={13} /> Missing media files ({placeholders.length})</p>
            <p className="mt-1 text-[10px] leading-relaxed text-[var(--muted)]">
              Restored from backup metadata without the audio/video itself. Re-add the same files from your device — {b('NOVA')} matches by SHA-256 content hash, file name, size, MIME type and timestamp, then reuses the original
              track ID so likes, playlists, saved positions and play counts stay attached.
            </p>
            <div className="mt-2 flex flex-wrap gap-1">
              {placeholders.slice(0, 8).map(p => (
                <span key={p.id} className="max-w-full truncate rounded-md border border-white/10 px-1.5 py-0.5 text-[9.5px] text-[var(--muted)]">
                  {p.fingerprint.fileName || 'track'} · {fmtBytes(p.fingerprint.size)} · {p.fingerprint.sha256 ? 'SHA-256' : 'metadata only'}
                </span>
              ))}
              {placeholders.length > 8 && <span className="text-[9.5px] text-[var(--muted)]">+{placeholders.length - 8} more</span>}
            </div>
          </div>
        )}
        <div className="bento mb-2.5 space-y-2 p-2.5">
          <div className="flex flex-wrap items-center gap-1">
            <button
              type="button"
              onClick={() => { setSelectedPlaylist('__all__'); engine.setActiveQueue('__all__'); }}
              className={cn('h-7 rounded-lg border px-2 text-[9.5px] font-bold', selectedPlaylist === '__all__' ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}
            >
              All ({tracks.length})
            </button>
            {offlinePlaylists.map(plName => {
              const count = tracks.filter(t => t.playlist === plName).length;
              return (
                <div key={plName} className="inline-flex items-center">
                  <button
                    type="button"
                    onClick={() => { setSelectedPlaylist(plName); engine.setActiveQueue(plName); }}
                    className={cn('h-7 rounded-l-lg border px-2 text-[9.5px] font-bold', selectedPlaylist === plName ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}
                  >
                    {plName} ({count})
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete playlist ${plName}`}
                    onClick={() => {
                      deleteOfflinePlaylist(plName);
                      if (selectedPlaylist === plName) setSelectedPlaylist('__all__');
                    }}
                    className="h-7 rounded-r-lg border border-l-0 border-white/10 px-1 text-[9px] text-[var(--muted)] hover:text-[var(--bad)]"
                  >
                    ×
                  </button>
                </div>
              );
            })}
          </div>
          <div className="flex flex-col gap-1.5 sm:flex-row">
            <input
              value={newPlaylistName}
              onChange={e => setNewPlaylistName(e.target.value)}
              placeholder="Create offline playlist (e.g. Physics Lectures, Chill)..."
              aria-label="New offline playlist name"
              className="field h-8 min-w-0 flex-1 py-0 text-[10px]"
            />
            <Btn
              small
              disabled={!newPlaylistName.trim()}
              onClick={() => {
                const name = newPlaylistName.trim();
                saveOfflinePlaylist(name);
                setSelectedPlaylist(name);
                engine.setActiveQueue(name);
                setNewPlaylistName('');
                toast(`Playlist "${name}" ready`);
              }}
            >
              <FolderPlus size={12} /> Create playlist
            </Btn>
          </div>
        </div>
        {tracks.length > 0 && (
          <div className="mb-2 space-y-1.5">
            <div className="relative">
              <Search size={13} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
              <input value={listQuery} onChange={e => setListQuery(e.target.value)} placeholder="Filter tracks…" aria-label="Filter media playlist" className="field h-8 pl-8 py-0 text-[10.5px]" />
            </div>
            <div className="flex flex-wrap gap-1">
              {([
                ['all', `All (${tracks.length})`],
                ['song', `Songs (${tracks.filter(t => resolveTrackCategory(t) === 'song').length})`],
                ['other', `Movies & Other (${tracks.filter(t => resolveTrackCategory(t) === 'other').length})`],
                ['audio', 'Audio'],
                ['video', 'Video'],
              ] as const).map(([k, label]) => (
                <button key={k} type="button" onClick={() => setListKind(k)} className={cn('h-7 rounded-lg border px-2 text-[9.5px] font-bold', listKind === k ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}>{label}</button>
              ))}
            </div>
          </div>
        )}
        {tracks.length === 0 ? (
          <Empty icon={<Music size={20} />} title="No media yet — honestly empty"
            body="Add songs, movies, lectures, or podcasts from your device. Videos auto-generate offline frame thumbnails & Movies/Other remember “Start where you left”."
            action={<label className="bento bento-tile mt-1 inline-flex min-h-10 cursor-pointer items-center gap-1.5 px-4 text-[12px] font-bold"><FileUp size={14} /> Add your first media<input type="file" accept="audio/*,video/*" multiple className="hidden" aria-label="Add first media file" onChange={e => { void add(e.target.files); e.target.value = ''; }} /></label>} />
        ) : filteredTracks.length === 0 ? (
          <p className="bento p-4 text-center text-[11px] text-[var(--muted)]">No matching tracks for this filter.</p>
        ) : filteredTracks.map((t, idx) => {
          const cat = resolveTrackCategory(t);
          const resumeSec = cat === 'other' ? getSavedPosition(t.id) : 0;
          return (
            <div
              key={t.id}
              draggable={tracks.length > 1 && listKind === 'all' && selectedPlaylist === '__all__' && !listQuery}
              onDragStart={() => setDragIdx(idx)}
              onDragOver={e => { if (dragIdx !== null) { e.preventDefault(); setOverIdx(idx); } }}
              onDragLeave={() => setOverIdx(cur => cur === idx ? null : cur)}
              onDrop={e => {
                e.preventDefault();
                if (dragIdx !== null && dragIdx !== idx) reorderTrack(dragIdx, idx);
                setDragIdx(null); setOverIdx(null);
              }}
              onDragEnd={() => { setDragIdx(null); setOverIdx(null); }}
              className={cn(
                'bento bento-row mb-1.5 transition',
                s.track?.id === t.id && 'border-[var(--accent)]',
                overIdx === idx && dragIdx !== idx && 'border-[var(--accent-2)] bg-[color-mix(in_srgb,var(--accent-2)_10%,transparent)]',
              )}
            >
              {tracks.length > 1 && <span className="cursor-grab text-[var(--muted)] active:cursor-grabbing" aria-hidden="true"><GripVertical size={13} /></span>}
              <OfflineTrackThumb
                track={t}
                isCurrent={s.track?.id === t.id}
                playing={s.playing}
                onPlay={() => s.track?.id === t.id ? engine.toggle() : void engine.play(t.id, activePlayQueue)}
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12px] font-semibold">{t.name}</p>
                <p className="truncate text-[9px] text-[var(--muted)]">
                  {t.kind} · {cat === 'other' ? 'Other' : 'Song'} · {fmtBytes(t.size)}{t.playlist ? ` · ${t.playlist}` : ''} · {timeAgo(t.added)}
                  {cat === 'other' && resumeSec > 3 ? ` · Resume ${fmtClock(resumeSec)}` : ''}
                </p>
              </div>
              {offlinePlaylists.length > 0 && (
                <select
                  aria-label={`Assign ${t.name} to playlist`}
                  value={t.playlist || ''}
                  onChange={e => assignTrackPlaylist(t.id, e.target.value || undefined)}
                  className="field h-7 max-w-[78px] px-1 py-0 text-[9px]"
                >
                  <option value="">No list</option>
                  {offlinePlaylists.map(pl => <option key={pl} value={pl}>{pl}</option>)}
                </select>
              )}
              <button
                type="button"
                onClick={() => {
                  const nextCat: TrackCategory = cat === 'other' ? 'song' : 'other';
                  setTrackCategory(t.id, nextCat);
                  toast(nextCat === 'other' ? 'Set to Other (Resume ON)' : 'Set to Song (Starts 0:00)');
                }}
                aria-label={`Switch ${t.name} category`}
                className={cn(
                  'shrink-0 rounded-lg border px-2 py-1 text-[9px] font-bold',
                  cat === 'other'
                    ? 'border-[var(--accent)]/40 bg-[var(--accent)]/12 text-[var(--accent-2)]'
                    : 'border-white/15 bg-white/[.04] text-[var(--muted)]',
                )}
              >
                {cat === 'other' ? 'Other' : 'Song'}
              </button>
              {tracks.length > 1 && (
                <div className="flex shrink-0 items-center">
                  <button type="button" onClick={() => moveTrack(t.id, -1)} disabled={idx === 0} aria-label={`Move ${t.name} up`} className="grid h-9 w-7 place-items-center text-[var(--muted)] disabled:opacity-25"><ArrowUp size={13} /></button>
                  <button type="button" onClick={() => moveTrack(t.id, 1)} disabled={idx === filteredTracks.length - 1} aria-label={`Move ${t.name} down`} className="grid h-9 w-7 place-items-center text-[var(--muted)] disabled:opacity-25"><ArrowDown size={13} /></button>
                </div>
              )}
              <button onClick={() => void removeTrack(t.id)} aria-label={`Remove ${t.name}`} className="grid h-9 w-8 place-items-center text-[var(--muted)]"><Trash2 size={13} /></button>
            </div>
          );
        })}
      </Section>
      )}
      {playerView === 'liked' && (
      <Section
        title={`Liked songs (${likedTracks.length})`}
        right={likedTracks.length ? (
          <button
            type="button"
            onClick={() => { engine.setActiveQueue('__liked__'); if (likedTracks[0]) void engine.play(likedTracks[0].id, '__liked__'); toast('Playing Liked songs', { body: `${likedTracks.length} favourite${likedTracks.length === 1 ? '' : 's'} queued — shuffle and repeat work as usual.` }); }}
            className="rounded-md border border-white/10 px-2 py-0.5 text-[9px] font-semibold text-[var(--accent-2)]"
          >
            Play all
          </button>
        ) : undefined}
      >
        {likedTracks.length === 0 ? (
          <Empty icon={<Heart size={20} />} title="No liked songs yet" body="Tap the heart on any track, or inside the full Now Playing player. Liked songs collect here into a one-tap offline queue." />
        ) : (
          <>
            <div className="bento-hero mb-2.5 flex items-center gap-2.5 p-3">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-white shadow" style={{ background: 'linear-gradient(135deg,#f43f5e,#ec4899)' }}>
                <Heart size={22} className="fill-current" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-black">Liked songs</p>
                <p className="truncate text-[9.5px] text-[var(--muted)]">{likedTracks.length} favourite{likedTracks.length === 1 ? '' : 's'} from your offline library</p>
              </div>
              <button
                type="button"
                aria-label="Shuffle liked songs"
                onClick={() => { engine.setActiveQueue('__liked__'); if (!s.shuffle) engine.toggleShuffle(); if (likedTracks[0]) void engine.play(likedTracks[Math.floor(Math.random() * likedTracks.length)].id, '__liked__'); toast('Shuffling Liked songs'); }}
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/[.08] text-[var(--accent-2)]"
              >
                <Shuffle size={15} />
              </button>
              <button
                type="button"
                aria-label="Play liked songs"
                onClick={() => { engine.setActiveQueue('__liked__'); if (likedTracks[0]) void engine.play(likedTracks[0].id, '__liked__'); }}
                className="grad grid h-10 w-10 shrink-0 place-items-center rounded-full text-white shadow"
              >
                <Play size={16} className="ml-0.5" />
              </button>
            </div>
            {likedTracks.map((t, i) => (
              <div key={t.id} className={cn('bento bento-row mb-1.5', s.track?.id === t.id && 'border-[var(--accent)]')}>
                <span className="w-5 shrink-0 text-center text-[11px] font-black text-[var(--accent-2)]">{i + 1}</span>
                <OfflineTrackThumb
                  track={t}
                  isCurrent={s.track?.id === t.id}
                  playing={s.playing}
                  onPlay={() => s.track?.id === t.id ? engine.toggle() : void engine.play(t.id, '__liked__')}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12px] font-semibold">{t.name}</p>
                  <p className="truncate text-[9px] text-[var(--muted)]">
                    {resolveTrackCategory(t) === 'other' ? 'Movies & Other' : 'Song'} · {fmtBytes(t.size)}{t.playlist ? ` · ${t.playlist}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label={`Unlike ${t.name}`}
                  onClick={() => { toggleLikedTrack(t.id); setLikedIds(getLikedTrackIds()); toast('Removed from Liked songs'); }}
                  className="grid h-9 w-8 shrink-0 place-items-center text-[#f43f5e]"
                >
                  <Heart size={15} className="fill-current" />
                </button>
              </div>
            ))}
          </>
        )}
      </Section>
      )}
      {playerView === 'most' && (
      <Section
        title="Most played songs & media"
        right={mostPlayed.length ? (
          <button
            type="button"
            onClick={() => { clearMediaStats(); toast('Listening history reset', { body: 'Play counts and recaps start fresh from the next track.' }); }}
            className="rounded-md border border-white/10 px-2 py-0.5 text-[9px] font-semibold text-[var(--muted)] hover:text-[var(--bad)]"
          >
            Reset stats
          </button>
        ) : undefined}
      >
        {mostPlayed.length === 0 ? (
          <Empty icon={<Trophy size={20} />} title="No play counts yet" body={b('Play a song, movie or lecture and NOVA will rank your most-played files here — fully offline.')} />
        ) : mostPlayed.map((r, i) => (
          <button
            key={r.track.id}
            type="button"
            onClick={() => void engine.play(r.track.id)}
            className="bento bento-row mb-1.5 w-full text-left"
          >
            <span className="w-5 shrink-0 text-center text-[12px] font-black text-[var(--accent-2)]">{i + 1}</span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12px] font-semibold">{r.track.name}</p>
              <p className="truncate text-[9px] text-[var(--muted)]">
                {r.plays} play{r.plays === 1 ? '' : 's'} · {fmtClock(r.seconds)}
                {r.track.playlist ? ` · ${r.track.playlist}` : ''}
                {r.lastPlayed ? ` · last ${timeAgo(r.lastPlayed)}` : ''}
              </p>
            </div>
            <Play size={14} className="shrink-0 text-[var(--accent-2)]" />
          </button>
        ))}
      </Section>
      )}
      {playerView === 'playlists' && (
      <Section title={`Offline playlists (${offlinePlaylists.length})`}>
        <div className="bento mb-2.5 space-y-2 p-2.5">
          <div className="flex gap-1.5">
            <input
              value={newPlaylistName}
              onChange={e => setNewPlaylistName(e.target.value)}
              placeholder="New playlist (e.g. Physics Lectures)"
              aria-label="New playlist name"
              className="field h-8 flex-1 py-0 text-[10.5px]"
            />
            <Btn
              small
              disabled={!newPlaylistName.trim()}
              onClick={() => {
                const name = newPlaylistName.trim();
                saveOfflinePlaylist(name);
                setSelectedPlaylist(name);
                engine.setActiveQueue(name);
                setNewPlaylistName('');
                toast(`Playlist "${name}" created`);
              }}
            >
              <FolderPlus size={12} /> Create
            </Btn>
          </div>
          <p className="text-[9px] leading-relaxed text-[var(--muted)]">
            Playlists group songs, movies and lectures. Tap play to queue a playlist, rename it, or assign tracks from the Library tab.
          </p>
        </div>
        {offlinePlaylists.length === 0 ? (
          <Empty icon={<ListMusic size={20} />} title="No playlists yet" body="Create one above, then assign tracks from the Library tab. Everything stays on this phone." />
        ) : offlinePlaylists.map(name => {
          const listTracks = tracks.filter(t => t.playlist === name);
          const totalSec = listTracks.reduce((a, t) => a + (t.duration || 0), 0);
          return (
            <div key={name} className="bento bento-row mb-1.5">
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12px] font-semibold">{name}</p>
                <p className="truncate text-[9px] text-[var(--muted)]">
                  {listTracks.length} track{listTracks.length === 1 ? '' : 's'}
                  {totalSec > 0 ? ` · ${fmtClock(totalSec)}` : ''}
                  {selectedPlaylist === name ? ' · active queue' : ''}
                </p>
              </div>
              <button
                type="button"
                aria-label={`Play playlist ${name}`}
                onClick={() => {
                  setSelectedPlaylist(name);
                  engine.setActiveQueue(name);
                  if (listTracks[0]) void engine.play(listTracks[0].id, name);
                }}
                className="grad grid h-8 w-8 shrink-0 place-items-center rounded-lg text-white"
              >
                <Play size={13} />
              </button>
              <button
                type="button"
                onClick={() => { setRenameFrom(name); setRenameTo(name); }}
                className="rounded-lg border border-white/10 px-2 py-1 text-[9px] font-semibold text-[var(--muted)]"
              >
                Rename
              </button>
              <button
                type="button"
                aria-label={`Delete playlist ${name}`}
                onClick={() => {
                  deleteOfflinePlaylist(name);
                  if (selectedPlaylist === name) { setSelectedPlaylist('__all__'); engine.setActiveQueue('__all__'); }
                  toast(`Playlist "${name}" removed`, { body: 'Tracks stay in your library.' });
                }}
                className="grid h-8 w-8 shrink-0 place-items-center text-[var(--muted)] hover:text-[var(--bad)]"
              >
                <Trash2 size={13} />
              </button>
            </div>
          );
        })}
        {renameFrom && (
          <div className="bento mt-2 flex flex-wrap items-center gap-1.5 p-2">
            <input
              value={renameTo}
              onChange={e => setRenameTo(e.target.value)}
              aria-label="Rename playlist"
              className="field h-8 min-w-0 flex-1 py-0 text-[10.5px]"
            />
            <Btn
              small
              disabled={!renameTo.trim()}
              onClick={() => {
                renameOfflinePlaylist(renameFrom, renameTo);
                if (selectedPlaylist === renameFrom) setSelectedPlaylist(renameTo.trim());
                toast('Playlist renamed');
                setRenameFrom(null);
                setRenameTo('');
              }}
            >
              Save name
            </Btn>
            <Btn small variant="ghost" onClick={() => { setRenameFrom(null); setRenameTo(''); }}>Cancel</Btn>
          </div>
        )}
      </Section>
      )}
      {playerView === 'recaps' && (
      <Section title="Weekly, monthly & yearly recaps">
        <div className="mb-2 flex gap-1">
          {([['week', 'Weekly'], ['month', 'Monthly'], ['year', 'Yearly']] as [RecapPeriod, string][]).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setRecapPeriod(id)}
              className={cn('h-7 rounded-lg border px-2.5 text-[9.5px] font-bold', recapPeriod === id ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="bento-hero mb-2.5 p-3.5">
          <p className="micro mb-0.5 flex items-center gap-1"><CalendarRange size={11} /> {b('NOVA listening recap')} · {recap.label}</p>
          <p className="text-[28px] font-black leading-tight tabular">{fmtClock(recap.totalSeconds)}</p>
          <p className="text-[10px] text-[var(--muted)]">
            {recap.totalPlays} play{recap.totalPlays === 1 ? '' : 's'} · {recap.uniqueTracks} track{recap.uniqueTracks === 1 ? '' : 's'} · {recap.activeDays} active day{recap.activeDays === 1 ? '' : 's'}
          </p>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            {recap.changePct !== null ? (
              <Chip tone={recap.changePct >= 0 ? 'ok' : 'warn'}>
                <TrendingUp size={10} /> {recap.changePct >= 0 ? '+' : ''}{recap.changePct}% vs previous
              </Chip>
            ) : (
              <Chip tone="accent">First period with listening data</Chip>
            )}
            <Chip>{recap.topPlaylists.length} playlist{recap.topPlaylists.length === 1 ? '' : 's'}</Chip>
          </div>
        </div>
        {recap.totalPlays === 0 ? (
          <Empty icon={<BarChart3 size={20} />} title="No listening in this period" body="Play local media and your recap fills itself — plays, minutes, most-played tracks and playlists, all stored offline." />
        ) : (
          <>
            <div className="bento mb-2.5 p-2.5">
              <p className="micro mb-1.5">Listening by {recapPeriod === 'week' ? 'day' : recapPeriod === 'month' ? 'week' : 'month'}</p>
              <div className="flex h-20 items-end gap-1">
                {recap.buckets.map(b => (
                  <div key={b.key} className="flex min-w-0 flex-1 flex-col items-center justify-end gap-0.5" title={`${b.label}: ${fmtClock(b.seconds)} · ${b.plays} plays`}>
                    <div className="w-full rounded-t bg-[var(--accent-2)]/70" style={{ height: `${Math.max(2, (b.seconds / recapPeak) * 100)}%` }} />
                    <span className="max-w-full truncate text-[7px] text-[var(--muted)]">{b.label}</span>
                  </div>
                ))}
              </div>
            </div>
            <p className="micro mb-1.5 flex items-center gap-1"><Trophy size={11} /> Most played this {recapPeriod}</p>
            {recap.topTracks.map((r, i) => (
              <button key={r.track.id} type="button" onClick={() => void engine.play(r.track.id)} className="bento bento-row mb-1.5 w-full text-left">
                <span className="w-5 shrink-0 text-center text-[12px] font-black text-[var(--accent-2)]">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12px] font-semibold">{r.track.name}</p>
                  <p className="truncate text-[9px] text-[var(--muted)]">{r.plays} play{r.plays === 1 ? '' : 's'} · {fmtClock(r.seconds)}</p>
                </div>
                <Play size={13} className="shrink-0 text-[var(--accent-2)]" />
              </button>
            ))}
            {recap.topPlaylists.length > 0 && (
              <>
                <p className="micro mb-1.5 mt-2 flex items-center gap-1"><ListMusic size={11} /> Top playlists</p>
                <div className="mb-2 flex flex-wrap gap-1">
                  {recap.topPlaylists.map(p => (
                    <button
                      key={p.name}
                      type="button"
                      onClick={() => { setSelectedPlaylist(p.name); setPlayerView('library'); engine.setActiveQueue(p.name); }}
                      className="rounded-lg border border-white/10 px-2 py-1 text-[9.5px] font-semibold text-[var(--muted)] hover:text-[var(--ink)]"
                    >
                      {p.name} · {p.plays} plays · {fmtClock(p.seconds)}
                    </button>
                  ))}
                </div>
              </>
            )}
            <div className="flex gap-1.5">
              <Btn small variant="soft" className="flex-1" onClick={() => { void copyText(buildMediaRecapText(recapPeriod)); toast('Recap copied', { body: 'Paste it into notes or share it with study friends.' }); }}>
                <Share2 size={12} /> Copy recap
              </Btn>
            </div>
          </>
        )}
      </Section>
      )}
      <p className="text-[9px] leading-relaxed text-[var(--muted)]">Switching tracks forcefully unloads the previous element (pause → src removed → load → revoked URL), so two tracks can never overlap. When you stop the player or close {b('NOVA')}, the lock-screen control and its notification are removed.</p>
        </>
      )}
      <NowPlayingSheet open={fullPlayerOpen} onClose={() => setFullPlayerOpen(false)} />
    </ModuleShell>
  );
}

/* ================= Future Path ================= */
export function FuturePath({ onBack }: ModuleProps) {
  const brand = useBrand();
  const [checked, setChecked] = useLocalState<number[]>('nova_aid_checklist', []);
  return (
    <ModuleShell title="Future Path" sub="After HSSC-II: universities, tests, aid" onBack={onBack} icon={<GraduationCap size={17} />}>
      <div className="bento-hero mb-3 p-3.5">
        <p className="micro mb-1">Timeline that matters</p>
        <ul className="space-y-1 text-[11px] leading-relaxed">
          <li>• <b>Dec–Jan:</b> NUST NET-1 (best odds, syllabus fresh)</li>
          <li>• <b>Mar–May:</b> PIEAS & GIKI deadlines · NTS NAT monthly</li>
          <li>• <b>May–Jul:</b> Boards → ECAT / university tests</li>
          <li>• <b>Aug–Sep:</b> Merit lists, fee vouchers, hostel forms</li>
        </ul>
        <p className="mt-2 text-[9px] text-[var(--muted)]">Fees are rough per-semester figures for planning — always confirm on official sites (bookmarked in Verified Links).</p>
      </div>
      <Section title={`Universities (${UNIVERSITIES.length})`}>
        {UNIVERSITIES.map(u => (
          <Accordion key={u.name} title={<span className="flex items-center gap-2">{u.name}<span className="text-[9px] font-normal text-[var(--muted)]">{u.city}</span></span>}>
            <div className="space-y-1 text-[11px]">
              <p><span className="font-bold text-[var(--accent-2)]">Entry:</span> {u.test}</p>
              <p><span className="font-bold text-[var(--warn)]">Fees:</span> {u.fee}</p>
              <p className="text-[var(--muted)]">{u.note}</p>
            </div>
          </Accordion>
        ))}
      </Section>
      <Section title={`Scholarship & aid checklist (${checked.length}/${AID_CHECKLIST.length})`}>
        <Progress value={checked.length / AID_CHECKLIST.length} className="mb-2" />
        <div className="space-y-1">
          {AID_CHECKLIST.map((c, i) => (
            <button key={i} onClick={() => setChecked(checked.includes(i) ? checked.filter(x => x !== i) : [...checked, i])}
              role="checkbox" aria-checked={checked.includes(i)}
              className="bento bento-tile flex min-h-10 w-full items-center gap-2.5 px-3 py-2 text-left">
              <span className={cn('grid h-5 w-5 shrink-0 place-items-center rounded border text-[10px]', checked.includes(i) ? 'grad border-transparent text-white' : 'border-white/20')}>{checked.includes(i) ? '✓' : ''}</span>
              <span className={cn('text-[11px]', checked.includes(i) && 'line-through opacity-60')}>{brand(c)}</span>
            </button>
          ))}
        </div>
      </Section>
    </ModuleShell>
  );
}

/* ================= Health & Fitness ================= */
interface HealthProgress { week: string; pushups: number; squats: number; water: number; sleep: number; steps: number }
const DESK_FLOW = [
  { name: 'Shoulder Rolls & Neck Release', cues: '20 slow shoulder circles backward + gentle neck tilts.' },
  { name: 'Bodyweight Squats', cues: '15 controlled squats with chest tall and heels grounded.' },
  { name: 'Wall or Desk Pushups', cues: '10 crisp reps tightening your core.' },
  { name: '20-20-20 Eye Far-Focus', cues: 'Look 6 metres away out a window and blink relaxedly.' },
  { name: 'Standing Spine & Hamstring Stretch', cues: 'Reach overhead cleanly, then fold gently to release lower back.' },
];

export function Health({ onBack, target }: ModuleProps) {
  const [tab, setTab] = useState<'goals' | 'tools' | 'nutrition' | 'fitness' | 'mind' | 'guides'>(
    target === 'tools' || target === 'nutrition' || target === 'fitness' || target === 'mind' || target === 'guides' ? target : 'goals',
  );
  useEffect(() => {
    if (target === 'tools' || target === 'nutrition' || target === 'fitness' || target === 'mind' || target === 'guides' || target === 'goals') setTab(target);
  }, [target]);
  const [goals, setGoals] = useLocalState('nova_health_goals', { pushups: 100, squats: 120, water: 56, sleep: 56, steps: 42000 });
  const [prog, setProg] = useLocalState<HealthProgress>('nova_health_progress', { week: weekKey(), pushups: 0, squats: 0, water: 0, sleep: 0, steps: 0 });
  const [profile, setProfile] = useLocalState<{ weightKg: number; heightCm: number; wakeTime: string; activeDay: boolean }>('nova_health_profile', {
    weightKg: 62,
    heightCm: 170,
    wakeTime: '06:00',
    activeDay: false,
  });
  const [flowStep, setFlowStep] = useState(0);
  const [flowSec, setFlowSec] = useState(60);
  const [flowRunning, setFlowRunning] = useState(false);

  useEffect(() => {
    if (prog.week !== weekKey()) setProg({ week: weekKey(), pushups: 0, squats: 0, water: 0, sleep: 0, steps: 0 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!flowRunning) return;
    const t = window.setInterval(() => setFlowSec(prev => Math.max(0, prev - 1)), 1000);
    return () => window.clearInterval(t);
  }, [flowRunning]);

  useEffect(() => {
    if (!flowRunning || flowSec > 0) return;
    if (flowStep + 1 < DESK_FLOW.length) {
      setFlowStep(s => s + 1);
      setFlowSec(60);
      haptic(20);
    } else {
      setFlowRunning(false);
      setFlowSec(60);
      addXp(6, 'Desk reset routine');
      toast('5-min Desk Reset complete · +6 XP');
    }
  }, [flowRunning, flowSec, flowStep]);

  const bump = (k: keyof Omit<HealthProgress, 'week'>, n: number) => {
    const next = { ...prog, [k]: Math.max(0, prog[k] + n) };
    setProg(next);
    if (n > 0) addXp(1, 'Health log');
    if (prog[k] < goals[k] && next[k] >= goals[k]) toast('Weekly goal reached', { body: `${k} target done before Sunday. Strong.` });
  };
  const rows: { k: keyof Omit<HealthProgress, 'week'>; label: string; unit: string; step: number }[] = [
    { k: 'pushups', label: 'Pushups', unit: 'reps', step: 10 },
    { k: 'squats', label: 'Squats', unit: 'reps', step: 10 },
    { k: 'water', label: 'Water', unit: 'glasses', step: 1 },
    { k: 'sleep', label: 'Sleep', unit: 'hours', step: 1 },
    { k: 'steps', label: 'Steps', unit: 'steps', step: 1000 },
  ];
  const overallPct = Math.round(rows.reduce((sum, r) => sum + Math.min(1, prog[r.k] / Math.max(1, goals[r.k])), 0) / rows.length * 100);
  const waterLitres = Number(((profile.weightKg * 0.033) + (profile.activeDay ? 0.5 : 0)).toFixed(1));
  const waterGlasses = Math.max(6, Math.round(waterLitres / 0.25));
  const bmi = profile.heightCm > 50 ? Number((profile.weightKg / ((profile.heightCm / 100) ** 2)).toFixed(1)) : 0;
  const bmiBand = bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal range' : bmi < 30 ? 'Overweight' : 'Obese range';
  const wakeBedtime = (hoursBack: number) => {
    const [hh, mm] = profile.wakeTime.split(':').map(Number);
    const total = (((hh || 6) * 60 + (mm || 0)) - hoursBack * 60 - 15 + 1440 * 2) % 1440;
    const h = Math.floor(total / 60);
    const m = total % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  };

  return (
    <ModuleShell title="Health & Fitness" sub="Weekly goals · sleep & hydration tools · 5-min reset" onBack={onBack} icon={<HeartPulse size={17} />}>
      <Tabs tabs={[{ id: 'goals', label: 'Weekly goals' }, { id: 'tools', label: 'Tools & Timer' }, { id: 'nutrition', label: 'Nutrition' }, { id: 'fitness', label: 'Fitness' }, { id: 'mind', label: 'Mind' }, { id: 'guides', label: 'Guides' }]} active={tab} onChange={setTab} />
      {tab === 'goals' && (
        <>
          <div className="bento-hero mb-3 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="micro text-[var(--accent-2)]">Weekly Health Score</p>
                <p className="text-[19px] font-bold tabular">{overallPct}% of target</p>
              </div>
              <div className="flex gap-1">
                <Btn small variant="soft" onClick={() => setGoals({ pushups: 70, squats: 90, water: 56, sleep: 56, steps: 35000 })}>Exam Week</Btn>
                <Btn small variant="soft" onClick={() => setGoals({ pushups: 150, squats: 200, water: 63, sleep: 56, steps: 56000 })}>Active</Btn>
              </div>
            </div>
            <Progress value={overallPct / 100} className="mt-2" />
            <p className="mt-1 text-[9.5px] text-[var(--muted)]">Week of {prog.week} · resets Sunday 00:00 · presets adjust weekly targets in 1 tap</p>
          </div>
          {rows.map(r => (
            <div key={r.k} className="bento mb-2 p-3">
              <div className="mb-1 flex items-center justify-between">
                <p className="text-[12px] font-bold">{r.label}</p>
                <p className="text-[11px] tabular text-[var(--muted)]">{prog[r.k].toLocaleString()} / {goals[r.k].toLocaleString()} {r.unit}</p>
              </div>
              <Progress value={prog[r.k] / goals[r.k]} className="mb-2" />
              <div className="flex gap-1.5">
                <Btn small onClick={() => bump(r.k, -r.step)} ariaLabel={`Remove ${r.step} ${r.unit}`}>−{r.step}</Btn>
                <Btn small variant="grad" onClick={() => bump(r.k, r.step)} ariaLabel={`Add ${r.step} ${r.unit}`}>+{r.step}</Btn>
                <Btn small variant="soft" onClick={() => bump(r.k, r.step * 2)} ariaLabel={`Add ${r.step * 2} ${r.unit}`}>+{r.step * 2}</Btn>
                <input type="number" value={goals[r.k]} aria-label={`Weekly ${r.label} goal`} onChange={e => setGoals({ ...goals, [r.k]: Math.max(1, Number(e.target.value) || 1) })} className="field ml-auto w-20 py-1 text-center text-[11px] tabular" />
              </div>
            </div>
          ))}
        </>
      )}
      {tab === 'tools' && (
        <div className="space-y-3">
          <div className="bento p-3.5">
            <p className="micro text-[var(--accent-2)]">Guided 5-Min Desk Reset</p>
            <p className="mt-1 text-[13px] font-bold">{flowStep + 1}. {DESK_FLOW[flowStep].name}</p>
            <p className="mt-0.5 text-[10.5px] text-[var(--muted)]">{DESK_FLOW[flowStep].cues}</p>
            <div className="mt-2.5 flex items-center justify-between gap-2">
              <span className="text-[22px] font-bold tabular text-[var(--accent-2)]">00:{String(flowSec).padStart(2, '0')}</span>
              <div className="flex gap-1.5">
                <Btn small variant="grad" onClick={() => setFlowRunning(v => !v)}>{flowRunning ? 'Pause' : 'Start reset'}</Btn>
                <Btn small onClick={() => { setFlowStep(s => (s + 1) % DESK_FLOW.length); setFlowSec(60); }}>Next move</Btn>
              </div>
            </div>
          </div>

          <div className="bento space-y-2.5 p-3.5">
            <p className="micro text-[var(--accent-2)]">Daily Hydration &amp; Body Mass Reference</p>
            <div className="grid grid-cols-2 gap-2">
              <label className="text-[10px]">Weight (kg)
                <input type="number" min={25} max={220} value={profile.weightKg} onChange={e => setProfile({ ...profile, weightKg: Math.max(25, Math.min(220, Number(e.target.value) || 60)) })} className="field mt-1 tabular" />
              </label>
              <label className="text-[10px]">Height (cm)
                <input type="number" min={100} max={230} value={profile.heightCm} onChange={e => setProfile({ ...profile, heightCm: Math.max(100, Math.min(230, Number(e.target.value) || 170)) })} className="field mt-1 tabular" />
              </label>
            </div>
            <label className="flex items-center gap-2 text-[10.5px]">
              <input type="checkbox" checked={profile.activeDay} onChange={e => setProfile({ ...profile, activeDay: e.target.checked })} className="accent-[var(--accent)]" />
              Hot weather or sport / brisk workout day (+0.5 L)
            </label>
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl bg-white/[.04] p-2.5">
                <p className="micro">Hydration Estimate</p>
                <p className="text-[16px] font-bold tabular text-[var(--accent-2)]">{waterLitres} L / day</p>
                <p className="text-[9.5px] text-[var(--muted)]">~{waterGlasses} glasses (250 mL)</p>
              </div>
              <div className="rounded-xl bg-white/[.04] p-2.5">
                <p className="micro">Adult BMI Band</p>
                <p className="text-[16px] font-bold tabular">{bmi}</p>
                <p className="text-[9.5px] text-[var(--muted)]">{bmiBand}</p>
              </div>
            </div>
            <p className="text-[9px] text-[var(--muted)]">Informational only — for adolescents under 19 or any health concern, consult a doctor rather than relying on adult BMI cutoffs.</p>
          </div>

          <div className="bento space-y-2 p-3.5">
            <p className="micro text-[var(--accent-2)]">Sleep Cycle Bedtime Planner</p>
            <label className="block text-[10px]">Target wake-up time
              <input type="time" value={profile.wakeTime} onChange={e => setProfile({ ...profile, wakeTime: e.target.value || '06:00' })} className="field mt-1" />
            </label>
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-[var(--ok)]/30 bg-[color-mix(in_srgb,var(--ok)_8%,transparent)] p-2.5">
                <p className="micro text-[var(--ok)]">Best Exam Recovery (9h · 6 cycles)</p>
                <p className="text-[17px] font-bold tabular">{wakeBedtime(9)}</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[.03] p-2.5">
                <p className="micro">Standard Rest (7.5h · 5 cycles)</p>
                <p className="text-[17px] font-bold tabular">{wakeBedtime(7.5)}</p>
              </div>
            </div>
            <p className="text-[9px] text-[var(--muted)]">Includes ~15 minutes to unwind and fall asleep cleanly.</p>
          </div>
        </div>
      )}
      {tab === 'nutrition' && (
        <>
          {[
            { t: 'The student plate', p: ['Half plate: sabzi/salad. Quarter: protein (daal, anda, chicken). Quarter: roti/rice.', 'Daal + roti is a complete protein combo — cheap and excellent.', 'Fruit beats packaged juice. Chana beats chips. Water beats everything fizzy.'] },
            { t: 'Exam-season fuel', p: ['Slow carbs before study blocks: oats, roti, bananas.', 'Nuts and dates for 4pm crashes instead of a third chai.', 'Heavy fried dinners wreck sleep and morning focus.'] },
            { t: 'Hydration', p: ['~8 glasses/day; more in summer or after exercise.', 'Keep a bottle on the desk — visible water gets drunk.', 'Headache + tired at 11am? Usually water, not caffeine.'] },
          ].map(s => <Accordion key={s.t} title={s.t} defaultOpen><ul className="space-y-1.5">{s.p.map((x, i) => <li key={i} className="text-[11.5px] leading-relaxed">• {x}</li>)}</ul></Accordion>)}
        </>
      )}
      {tab === 'fitness' && (
        <>
          {[
            { t: 'Desk-break routine (5 min, every 90)', p: ['20 shoulder rolls, 10 neck tilts each side.', '15 bodyweight squats + 10 wall pushups.', 'Look 6 metres away for 60 seconds — your eyes need it.'] },
            { t: 'Beginner week', p: ['Mon/Thu: pushups 3×8, squats 3×12, plank 3×20s.', 'Tue/Fri: 25-min brisk walk (counts toward steps).', 'Wed: mobility + stretch. Sat: sport or long walk. Sun: rest.'] },
            { t: 'Eye & posture care (every 20 minutes)', p: ['20-20-20: look at something 20 feet (6 m) away for 20 seconds.', 'Screen at arm’s length, top of the screen near eye level.', 'Feet flat, back supported, shoulders relaxed.'] },
            { t: 'Progression rule', p: ['Add 1–2 reps per set per week, not 10.', 'Perfect form at 8 reps beats sloppy form at 20.', 'Soreness is feedback, not a trophy.'] },
          ].map(s => <Accordion key={s.t} title={s.t} defaultOpen><ul className="space-y-1.5">{s.p.map((x, i) => <li key={i} className="text-[11.5px] leading-relaxed">• {x}</li>)}</ul></Accordion>)}
        </>
      )}
      {tab === 'mind' && (
        <>
          <MoodCheckIn />
          <Breathing />
          {[
            { t: 'Sleep hygiene for board year', p: ['Same wake time daily — even Sunday. Anchor the rhythm.', 'Screens off 30 min before bed; the syllabus will wait.', 'Bed = sleep. Study at a desk, not under the blanket.'] },
            { t: 'Exam anxiety toolkit', p: ['4-7-8 breathing (above) before the paper starts.', 'Write the worry down, then write the next tiny action.', 'A hard question is not a verdict — skip, return, breathe.'] },
          ].map(s => <Accordion key={s.t} title={s.t}><ul className="space-y-1.5">{s.p.map((x, i) => <li key={i} className="text-[11.5px] leading-relaxed">• {x}</li>)}</ul></Accordion>)}
        </>
      )}
      {tab === 'guides' && <HealthGuides />}
    </ModuleShell>
  );
}
const MOODS = [['😞', 'Low'], ['😕', 'Meh'], ['😐', 'Okay'], ['🙂', 'Good'], ['😄', 'Great']] as const;
function MoodCheckIn() {
  const [log, setLog] = useLocalState<Record<string, number>>('nova_mood_log', {});
  const today = dayKey();
  const days = [...Array(7)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - (6 - i)); return dayKey(d); });
  return (
    <div className="bento mb-3 p-3">
      <p className="mb-2 text-[12px] font-bold">How are you today?</p>
      <div className="mb-3 flex gap-1.5">
        {MOODS.map(([emoji, label], i) => (
          <button key={label} onClick={() => setLog({ ...log, [today]: i + 1 })} aria-pressed={log[today] === i + 1} aria-label={label}
            className={cn('grid min-h-11 flex-1 place-items-center rounded-lg border text-[18px]', log[today] === i + 1 ? 'grad border-transparent' : 'border-white/10')}>{emoji}</button>
        ))}
      </div>
      <div className="flex items-end justify-between gap-1" aria-label="Mood for the last 7 days">
        {days.map(d => (
          <div key={d} className="flex flex-1 flex-col items-center gap-1">
            <div className="flex w-full flex-col justify-end rounded bg-white/[.06]" style={{ height: 36 }}><div className="w-full rounded grad" style={{ height: `${(log[d] || 0) * 20}%` }} /></div>
            <span className="text-[8px] text-[var(--muted)]">{d.slice(8)}</span>
          </div>
        ))}
      </div>
      <p className="mt-2 text-[9px] text-[var(--muted)]">Private, stored on this device only. If low days keep piling up, talk to someone you trust.</p>
    </div>
  );
}
function Breathing() {
  const [phase, setPhase] = useState<'idle' | 'in' | 'hold' | 'out'>('idle');
  const [round, setRound] = useState(0);
  const timerRef = useRef<number[]>([]);
  const stop = () => { timerRef.current.forEach(clearTimeout); timerRef.current = []; setPhase('idle'); };
  useEffect(() => () => stop(), []);
  const start = () => {
    stop(); setRound(0);
    const cycle = (r: number) => {
      if (r >= 4) { setPhase('idle'); addXp(4, 'Breathing exercise'); toast('Four rounds done', { body: 'Nervous system: calmer. Well done.' }); return; }
      setRound(r + 1);
      setPhase('in');
      timerRef.current.push(window.setTimeout(() => setPhase('hold'), 4000));
      timerRef.current.push(window.setTimeout(() => setPhase('out'), 11000));
      timerRef.current.push(window.setTimeout(() => cycle(r + 1), 19000));
    };
    cycle(0);
  };
  return (
    <div className="bento-hero mb-3 flex flex-col items-center p-5">
      <Wind size={18} className="mb-2 text-[var(--accent-2)]" />
      <div className={cn('grid h-28 w-28 place-items-center rounded-full border-2 border-[var(--accent)] transition-transform duration-[3900ms] ease-in-out', phase === 'in' || phase === 'hold' ? 'scale-125' : 'scale-90')}
        style={{ boxShadow: phase !== 'idle' ? '0 0 40px var(--glow)' : undefined }}>
        <div className="text-center">
          <p className="text-[13px] font-bold capitalize">{phase === 'idle' ? '4·7·8' : phase === 'in' ? 'Breathe in' : phase === 'hold' ? 'Hold' : 'Breathe out'}</p>
          {phase !== 'idle' && <p className="text-[9px] text-[var(--muted)]">round {round}/4</p>}
        </div>
      </div>
      <Btn small variant="grad" className="mt-4" onClick={phase === 'idle' ? start : stop}>{phase === 'idle' ? 'Start breathing exercise' : 'Stop'}</Btn>
    </div>
  );
}
