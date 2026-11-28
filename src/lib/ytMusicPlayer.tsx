// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · BACKGROUND AUDIO-ONLY YOUTUBE PLAYLIST PLAYER (ONLINE ONLY)
// Streams audio from popular or custom YouTube / YouTube Music playlists in an
// offscreen audio-only embed host so video frames stay hidden while navigating.
// ═════════════════════════════════════════════════════════════════════════════
import { Pause, Play, Radio, SkipBack, SkipForward, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { isOnlineNow, netJson } from './netClient';
import { engine as localMediaEngine } from './mediaPlayer';
import { lsGet, lsSet } from './storage';
import { toast } from './utils';

export interface YtPlaylistItem {
  id: string;
  title: string;
  vibe: string;
  author?: string;
  url: string;
  custom?: boolean;
}

export const YT_DEFAULT_PLAYLISTS: YtPlaylistItem[] = [
  {
    id: 'PLH4dakMIewfI',
    title: 'Chill Focus Mix (YT Music)',
    vibe: 'Curated · Study & Chess',
    url: 'https://music.youtube.com/playlist?list=PLH4dakMIewfI',
  },
  {
    id: 'PL4fGSI1pDJn6puJdseH2Rt9sMvt9E2M4i',
    title: 'Top 100 Songs Global',
    vibe: 'Charts · Global Pop',
    url: 'https://music.youtube.com/playlist?list=PL4fGSI1pDJn6puJdseH2Rt9sMvt9E2M4i',
  },
  {
    id: 'PLFgquLnL59alCl_2TQvOiD5Vgm1hCaGSI',
    title: 'Popular Music Hits',
    vibe: 'Trending · Mixed Hits',
    url: 'https://www.youtube.com/playlist?list=PLFgquLnL59alCl_2TQvOiD5Vgm1hCaGSI',
  },
  {
    id: 'PLrEnWoR732-BHrPp_Pm8_VleD68f9s14-',
    title: 'Popular Right Now',
    vibe: 'Discover · Fresh Radio',
    url: 'https://www.youtube.com/playlist?list=PLrEnWoR732-BHrPp_Pm8_VleD68f9s14-',
  },
  {
    id: 'PLDIoUOhQQPlXr63I_vwF9GD8sAKh77dWU',
    title: 'Top Hits & Chill Mix',
    vibe: 'Vibe · Background Flow',
    url: 'https://music.youtube.com/playlist?list=PLDIoUOhQQPlXr63I_vwF9GD8sAKh77dWU',
  },
  {
    id: 'PLx0sYbCqOb8TBPRdmBHs5Iftvv9TPboYG',
    title: 'Fresh Top 50 Weekly',
    vibe: 'Billboard · Energy',
    url: 'https://www.youtube.com/playlist?list=PLx0sYbCqOb8TBPRdmBHs5Iftvv9TPboYG',
  },
];

export function parseYtPlaylistInput(raw: string): string | null {
  const input = raw.trim();
  if (!input) return null;
  if (/^(?:PL|OLAK5uy_|RDCLAK|UU|LL|FL)[A-Za-z0-9_-]{6,}$/.test(input)) return input;
  try {
    const withProto = /^https?:\/\//i.test(input) ? input : `https://${input}`;
    const u = new URL(withProto);
    const list = u.searchParams.get('list');
    if (list && /^[A-Za-z0-9_-]{8,}$/.test(list)) return list;
  } catch { /* fallback regex */ }
  const m = /[?&]list=([A-Za-z0-9_-]{8,})/.exec(input);
  return m ? m[1] : null;
}

export function getSavedYtPlaylists(): YtPlaylistItem[] {
  const saved = lsGet<YtPlaylistItem[]>('nova_yt_playlists', []);
  return Array.isArray(saved) ? saved.filter(p => p && typeof p.id === 'string' && typeof p.title === 'string') : [];
}

export function saveCustomYtPlaylist(item: YtPlaylistItem): YtPlaylistItem[] {
  const cur = getSavedYtPlaylists().filter(p => p.id !== item.id);
  const next = [{ ...item, custom: true }, ...cur].slice(0, 30);
  lsSet('nova_yt_playlists', next);
  return next;
}

export function removeCustomYtPlaylist(id: string): YtPlaylistItem[] {
  const next = getSavedYtPlaylists().filter(p => p.id !== id);
  lsSet('nova_yt_playlists', next);
  return next;
}

export async function lookupYtPlaylistMeta(playlistId: string): Promise<{ title?: string; author?: string }> {
  const targetUrl = `https://www.youtube.com/playlist?list=${encodeURIComponent(playlistId)}`;
  const res = await netJson<{ title?: string; author_name?: string }>({
    providerId: 'youtube-oembed',
    url: `https://www.youtube.com/oembed?url=${encodeURIComponent(targetUrl)}&format=json`,
    timeoutMs: 7000,
  });
  if (!res.ok) return {};
  return { title: res.data.title, author: res.data.author_name };
}

interface YtPlayerState {
  playlist: YtPlaylistItem | null;
  playing: boolean;
  shuffle: boolean;
  volume: number;
  trackTitle: string;
  trackAuthor: string;
  playlistIndex: number;
  online: boolean;
  loadNonce: number;
}

class YtAudioController {
  playlist: YtPlaylistItem | null = null;
  playing = false;
  shuffle = false;
  volume = 85;
  trackTitle = '';
  trackAuthor = '';
  playlistIndex = 0;
  online = isOnlineNow();
  loadNonce = 0;
  iframeEl: HTMLIFrameElement | null = null;
  private listeners = new Set<() => void>();

  constructor() {
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => { this.online = true; this.emit(); });
      window.addEventListener('offline', () => {
        this.online = false;
        this.playing = false;
        this.emit();
      });
    }
  }

  subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => { this.listeners.delete(fn); };
  }

  emit() {
    this.syncMediaSession();
    for (const fn of this.listeners) fn();
  }

  snapshot(): YtPlayerState {
    return {
      playlist: this.playlist,
      playing: this.playing,
      shuffle: this.shuffle,
      volume: this.volume,
      trackTitle: this.trackTitle,
      trackAuthor: this.trackAuthor,
      playlistIndex: this.playlistIndex,
      online: this.online,
      loadNonce: this.loadNonce,
    };
  }

  private postCmd(func: string, args: unknown[] = []) {
    try {
      this.iframeEl?.contentWindow?.postMessage(
        JSON.stringify({ event: 'command', func, args }),
        '*',
      );
    } catch { /* ignore postMessage restrictions */ }
  }

  initBridge() {
    try {
      this.iframeEl?.contentWindow?.postMessage(
        JSON.stringify({ event: 'listening', id: 'nova-yt-audio' }),
        '*',
      );
      this.postCmd('setVolume', [this.volume]);
      if (this.shuffle) this.postCmd('setShuffle', [true]);
      if (this.playing) this.postCmd('playVideo');
    } catch { /* ignore */ }
  }

  handleMessage(ev: MessageEvent) {
    if (typeof ev.origin === 'string' && !/^https:\/\/(?:www\.|music\.)?youtube(?:-nocookie)?\.com$/i.test(ev.origin)) return;
    if (typeof ev.data !== 'string' || !ev.data.startsWith('{')) return;
    try {
      const msg = JSON.parse(ev.data) as {
        event?: string;
        info?: {
          playerState?: number;
          playlistIndex?: number;
          videoData?: { title?: string; author?: string };
        };
      };
      if (msg.event === 'infoDelivery' && msg.info) {
        let changed = false;
        if (typeof msg.info.playerState === 'number') {
          const nextPlaying = msg.info.playerState === 1 || msg.info.playerState === 3;
          if (nextPlaying !== this.playing) { this.playing = nextPlaying; changed = true; }
        }
        if (typeof msg.info.playlistIndex === 'number' && msg.info.playlistIndex !== this.playlistIndex) {
          this.playlistIndex = msg.info.playlistIndex;
          changed = true;
        }
        const vt = msg.info.videoData?.title;
        if (vt && vt !== this.trackTitle) {
          this.trackTitle = vt;
          this.trackAuthor = msg.info.videoData?.author ?? '';
          changed = true;
        }
        if (changed) this.emit();
      }
    } catch { /* non-JSON message */ }
  }

  playPlaylist(item: YtPlaylistItem) {
    if (!isOnlineNow()) {
      this.online = false;
      this.emit();
      toast('Internet required for YouTube Music', { body: 'Reconnect to Wi-Fi/mobile data, or switch to your offline Local Library.' });
      return;
    }
    if (localMediaEngine.el && !localMediaEngine.el.paused) {
      localMediaEngine.el.pause();
    }
    const same = this.playlist?.id === item.id;
    this.playlist = item;
    this.online = true;
    if (!same) {
      this.trackTitle = item.title;
      this.trackAuthor = item.author || 'YouTube Audio Stream';
      this.playlistIndex = 0;
      this.loadNonce += 1;
    }
    this.playing = true;
    this.emit();
    if (same) this.postCmd('playVideo');
  }

  toggle() {
    if (!this.playlist) return;
    if (!isOnlineNow()) {
      toast('You are offline', { body: 'YouTube playlists need an active internet connection.' });
      return;
    }
    if (this.playing) this.pause();
    else this.play();
  }

  play() {
    if (!this.playlist) return;
    if (localMediaEngine.el && !localMediaEngine.el.paused) localMediaEngine.el.pause();
    this.playing = true;
    this.postCmd('playVideo');
    this.emit();
  }

  pause() {
    this.playing = false;
    this.postCmd('pauseVideo');
    this.emit();
  }

  next() {
    if (!this.playlist) return;
    this.playing = true;
    this.postCmd('nextVideo');
    this.emit();
  }

  prev() {
    if (!this.playlist) return;
    this.playing = true;
    this.postCmd('previousVideo');
    this.emit();
  }

  toggleShuffle() {
    this.shuffle = !this.shuffle;
    this.postCmd('setShuffle', [this.shuffle]);
    this.emit();
  }

  setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(100, Math.round(vol)));
    this.postCmd('setVolume', [this.volume]);
    this.emit();
  }

  stop() {
    this.postCmd('stopVideo');
    this.playlist = null;
    this.playing = false;
    this.trackTitle = '';
    this.trackAuthor = '';
    this.playlistIndex = 0;
    this.emit();
  }

  private syncMediaSession() {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator) || !this.playlist) return;
    try {
      if (typeof MediaMetadata !== 'undefined') {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: this.trackTitle || this.playlist.title,
          artist: this.trackAuthor || 'YouTube Playlist (Audio-Only)',
          album: this.playlist.title,
        });
      }
      navigator.mediaSession.playbackState = this.playing ? 'playing' : 'paused';
      navigator.mediaSession.setActionHandler('play', () => this.play());
      navigator.mediaSession.setActionHandler('pause', () => this.pause());
      navigator.mediaSession.setActionHandler('nexttrack', () => this.next());
      navigator.mediaSession.setActionHandler('previoustrack', () => this.prev());
    } catch { /* MediaSession optional */ }
  }
}

export const ytMusic = new YtAudioController();

export function useYtMusicState(): YtPlayerState {
  const [snap, setSnap] = useState(() => ytMusic.snapshot());
  useEffect(() => ytMusic.subscribe(() => setSnap(ytMusic.snapshot())), []);
  return snap;
}

export function buildYtAudioEmbedUrl(playlistId: string): string {
  const base = `https://www.youtube.com/embed/videoseries?list=${encodeURIComponent(playlistId)}&autoplay=1&enablejsapi=1&playsinline=1&rel=0&loop=1`;
  try {
    if (typeof window !== 'undefined' && /^https?:$/.test(window.location.protocol)) {
      return `${base}&origin=${encodeURIComponent(window.location.origin)}`;
    }
  } catch { /* ignore */ }
  return base;
}

/** Offscreen audio-only YouTube embed host mounted at Shell level so songs play across all modules without video clutter. */
export function YtMusicBackgroundHost() {
  const s = useYtMusicState();
  const ref = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const onMsg = (ev: MessageEvent) => ytMusic.handleMessage(ev);
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, []);

  useEffect(() => {
    ytMusic.iframeEl = ref.current;
    return () => { ytMusic.iframeEl = null; };
  }, [s.playlist?.id, s.loadNonce]);

  if (!s.playlist || !s.online) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed -left-[9999px] top-0 h-px w-px overflow-hidden opacity-0"
    >
      <iframe
        ref={ref}
        key={`${s.playlist.id}-${s.loadNonce}`}
        title={`Background YouTube audio: ${s.playlist.title}`}
        src={buildYtAudioEmbedUrl(s.playlist.id)}
        allow="autoplay; encrypted-media"
        referrerPolicy="no-referrer"
        onLoad={() => ytMusic.initBridge()}
        className="h-px w-px border-0"
      />
    </div>
  );
}

export function YtMusicMiniBar({ onOpen, hidden }: { onOpen: () => void; hidden: boolean }) {
  const s = useYtMusicState();
  if (!s.playlist || hidden) return null;
  return (
    <div className="fixed bottom-[72px] left-1/2 z-40 w-full max-w-[430px] -translate-x-1/2 px-3 pb-1" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <div className="bento anim-pop overflow-hidden border-[var(--accent-2)]/40 shadow-2xl">
        <div className="flex items-center gap-1 px-2.5 py-1.5">
          <button onClick={onOpen} className="min-w-0 flex-1 text-left" aria-label="Open YouTube Music playlists">
            <div className="flex items-center gap-1.5 truncate text-[11px] font-semibold">
              <Radio size={11} className="shrink-0 text-[var(--accent-2)]" />
              <span className="truncate">{s.trackTitle || s.playlist.title}</span>
            </div>
            <div className="text-[9px] text-[var(--muted)]">
              {s.online ? `Audio-only · ${s.playlist.title}${s.playlistIndex ? ` (#${s.playlistIndex + 1})` : ''}` : 'Offline · reconnect for stream'}
            </div>
          </button>
          <button onClick={() => ytMusic.prev()} aria-label="Previous YouTube track" className="grid h-9 w-8 place-items-center"><SkipBack size={14} /></button>
          <button onClick={() => ytMusic.toggle()} aria-label={s.playing ? 'Pause YouTube audio' : 'Play YouTube audio'} className="grad grid h-9 w-9 place-items-center rounded-full text-white">
            {s.playing ? <Pause size={14} /> : <Play size={14} className="ml-0.5" />}
          </button>
          <button onClick={() => ytMusic.next()} aria-label="Next YouTube track" className="grid h-9 w-8 place-items-center"><SkipForward size={14} /></button>
          <button onClick={() => ytMusic.stop()} aria-label="Stop YouTube audio" className="grid h-9 w-8 place-items-center text-[var(--muted)]"><X size={14} /></button>
        </div>
      </div>
    </div>
  );
}
