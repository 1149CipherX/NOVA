// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · BACKGROUND AUDIO-ONLY YOUTUBE PLAYLIST PLAYER (ONLINE ONLY)
// Streams audio from embed-verified or custom YouTube / YouTube Music playlists
// inside an invisible clipped 240x160 embed host (no visible video frame) so
// music plays continuously while navigating NOVA when online.
// On `file://` Android WebView origins (AppMint / WebToApk), automatically
// routes playback through the HTTPS GitHub Pages relay so YouTube receives a
// valid HTTPS embedder Referer (eliminating Error 153) and keeps a prewarmed
// player ready so taps trigger audio within the WebView user gesture.
// ═════════════════════════════════════════════════════════════════════════════
import { Pause, Play, Radio, SkipBack, SkipForward, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { isOnlineNow, netJson } from './netClient';
import { engine as localMediaEngine, syncMediaSessionControls } from './mediaPlayer';
import { lsGet, lsSet } from './storage';
import { fmtClock, toast } from './utils';

export interface YtPlaylistItem {
  id: string;
  title: string;
  vibe: string;
  author?: string;
  url: string;
  custom?: boolean;
}

export const YT_WEBVIEW_RELAY_URL = 'https://rawcdn.githack.com/1149CipherX/NOVA/548613d/relay/yt-audio-relay.html';
export const YT_WEBVIEW_RELAY_FALLBACK_URL = 'https://1149cipherx.github.io/NOVA/yt-audio-relay.html';

export function needsYtWebviewRelay(): boolean {
  if (typeof window === 'undefined') return false;
  return !/^https?:$/.test(window.location.protocol);
}

/** Curated playlists verified via headless Chromium embed check (`playerState: 1`, `err: []`). */
export const YT_DEFAULT_PLAYLISTS: YtPlaylistItem[] = [
  {
    id: 'PL6NdkXsPL07Il2hEQGcLI4dg_LTg7xA2L',
    title: 'Lofi Girl · Study & Relax Radios',
    vibe: 'Live & Beats · Deep Focus',
    author: 'Lofi Girl',
    url: 'https://www.youtube.com/playlist?list=PL6NdkXsPL07Il2hEQGcLI4dg_LTg7xA2L',
  },
  {
    id: 'PL6NdkXsPL07KN01gH2vucrHCEyyNmVEx4',
    title: 'Lofi Girl · Compilations & Mixes',
    vibe: '76+ Mixes · Chill Study Flow',
    author: 'Lofi Girl',
    url: 'https://www.youtube.com/playlist?list=PL6NdkXsPL07KN01gH2vucrHCEyyNmVEx4',
  },
  {
    id: 'PLRBp0Fe2Gpgm-5QMbgC4UqRQ4vLx8I2UB',
    title: 'NCS: The Best of 2026',
    vibe: 'Copyright-Free · 130+ Hits',
    author: 'NoCopyrightSounds',
    url: 'https://www.youtube.com/playlist?list=PLRBp0Fe2Gpgm-5QMbgC4UqRQ4vLx8I2UB',
  },
  {
    id: 'PLRBp0Fe2GpgnIh0AiYKh7o7HnYAej-5ph',
    title: 'NCS: Popular Hits Collection',
    vibe: 'Electronic · 200+ Tracks',
    author: 'NoCopyrightSounds',
    url: 'https://www.youtube.com/playlist?list=PLRBp0Fe2GpgnIh0AiYKh7o7HnYAej-5ph',
  },
  {
    id: 'PLaklDK5Yxuss',
    title: 'Lofi House 2026',
    vibe: 'Smooth Groove · Upbeat Focus',
    author: 'Lofi Girl',
    url: 'https://www.youtube.com/playlist?list=PLaklDK5Yxuss',
  },
  {
    id: 'PLRBp0Fe2Gpgmdybd_lCTM_lqLihVncsHT',
    title: 'NCS: Atmospheric & Ambient Mix',
    vibe: 'Moody Beats · Late-Night Coding',
    author: 'NoCopyrightSounds',
    url: 'https://www.youtube.com/playlist?list=PLRBp0Fe2Gpgmdybd_lCTM_lqLihVncsHT',
  },
];

export function parseYtPlaylistInput(raw: string): string | null {
  const input = raw.trim();
  if (!input) return null;
  if (/^(?:PL|OLAK5uy_|RDCLAK|RD|UU|LL|FL)[A-Za-z0-9_-]{4,}$/.test(input)) return input;
  try {
    const withProto = /^https?:\/\//i.test(input) ? input : `https://${input}`;
    const u = new URL(withProto);
    const list = u.searchParams.get('list');
    if (list && /^[A-Za-z0-9_-]{4,}$/.test(list)) return list;
    const browseMatch = /\/browse\/VL([A-Za-z0-9_-]{6,})/i.exec(u.pathname);
    if (browseMatch) return browseMatch[1];
  } catch { /* fallback regex */ }
  const m = /[?&]list=([A-Za-z0-9_-]{4,})/.exec(input);
  if (m) return m[1];
  const vl = /\/browse\/VL([A-Za-z0-9_-]{6,})/i.exec(input);
  return vl ? vl[1] : null;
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
    timeoutMs: 6500,
  });
  if (!res.ok) return {};
  return { title: res.data.title, author: res.data.author_name };
}

export interface YtPlayerState {
  playlist: YtPlaylistItem | null;
  playing: boolean;
  ready: boolean;
  prewarmed: boolean;
  useRelay: boolean;
  embedListId: string;
  shuffle: boolean;
  volume: number;
  trackTitle: string;
  trackAuthor: string;
  playlistIndex: number;
  trackCount: number;
  currentTime: number;
  duration: number;
  online: boolean;
  error: string | null;
  sleepAt: number | null;
  loadNonce: number;
}

class YtAudioController {
  playlist: YtPlaylistItem | null = null;
  playing = false;
  ready = false;
  prewarmed = false;
  useRelay = needsYtWebviewRelay();
  embedListId = YT_DEFAULT_PLAYLISTS[0].id;
  shuffle = false;
  volume = 85;
  trackTitle = '';
  trackAuthor = '';
  playlistIndex = 0;
  trackCount = 0;
  currentTime = 0;
  duration = 0;
  online = isOnlineNow();
  error: string | null = null;
  sleepAt: number | null = null;
  loadNonce = 0;
  iframeEl: HTMLIFrameElement | null = null;
  private listeners = new Set<() => void>();
  private handshakeTimer: number | null = null;
  private connectTimeout: number | null = null;
  private sleepTimer: number | null = null;
  private errorRetries = 0;

  constructor() {
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => {
        this.online = true;
        this.emit();
      });
      window.addEventListener('offline', () => {
        this.online = false;
        this.playing = false;
        this.ready = false;
        this.clearTimers();
        this.emit();
      });
      window.addEventListener('nova:local-media-play', () => {
        if (this.playlist) this.stop();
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
      ready: this.ready,
      prewarmed: this.prewarmed,
      useRelay: this.useRelay,
      embedListId: this.embedListId,
      shuffle: this.shuffle,
      volume: this.volume,
      trackTitle: this.trackTitle,
      trackAuthor: this.trackAuthor,
      playlistIndex: this.playlistIndex,
      trackCount: this.trackCount,
      currentTime: this.currentTime,
      duration: this.duration,
      online: this.online,
      error: this.error,
      sleepAt: this.sleepAt,
      loadNonce: this.loadNonce,
    };
  }

  private clearHandshake() {
    if (this.handshakeTimer !== null) {
      window.clearInterval(this.handshakeTimer);
      this.handshakeTimer = null;
    }
  }

  private clearConnectTimeout() {
    if (this.connectTimeout !== null) {
      window.clearTimeout(this.connectTimeout);
      this.connectTimeout = null;
    }
  }

  private clearTimers() {
    this.clearHandshake();
    this.clearConnectTimeout();
  }

  private postRaw(payload: unknown) {
    try {
      this.iframeEl?.contentWindow?.postMessage(JSON.stringify(payload), '*');
    } catch { /* ignore postMessage restrictions */ }
  }

  private postCmd(func: string, args: unknown[] = []) {
    this.postRaw({ event: 'command', func, args });
  }

  private flushReadySettings() {
    this.postCmd('setVolume', [this.volume]);
    if (this.shuffle) this.postCmd('setShuffle', [true]);
    if (this.playlist && this.playing) this.postCmd('playVideo');
  }

  /** Pre-mounts the silent embed host on entering YT Playlists so Android WebView user-gesture playback runs inside clicks. */
  prewarm() {
    if (this.prewarmed || !isOnlineNow()) return;
    this.prewarmed = true;
    this.useRelay = needsYtWebviewRelay() || this.useRelay;
    if (!this.playlist) {
      this.embedListId = YT_DEFAULT_PLAYLISTS[0].id;
    }
    this.emit();
  }

  initBridge() {
    this.clearTimers();
    this.ready = false;
    const sendHello = () => this.postRaw({ event: 'listening', id: 'nova-yt-audio' });
    sendHello();
    let tries = 0;
    this.handshakeTimer = window.setInterval(() => {
      tries += 1;
      if (this.ready || !this.iframeEl || tries >= 25) {
        this.clearHandshake();
        return;
      }
      sendHello();
    }, 300);

    if (this.playlist) {
      this.connectTimeout = window.setTimeout(() => {
        if (this.playlist && !this.ready && !this.error) {
          this.playing = false;
          this.error = this.useRelay
            ? 'YouTube WebView relay did not respond in time. Check internet/GitHub Pages relay or open directly in YouTube Music.'
            : 'YouTube embed timed out. Check connection or open directly in YouTube Music.';
          this.emit();
        }
      }, 10000);
    }
  }

  private handlePlaybackError(code: number | string) {
    this.clearTimers();
    const numeric = typeof code === 'number' ? code : (code === 'auth' ? 150 : 0);

    // If direct embed throws Error 153 inside a WebView/restricted origin, switch seamlessly to the HTTPS relay!
    if ((numeric === 153 || code === 'embedder.identity.missing.referrer') && !this.useRelay && this.playlist) {
      this.useRelay = true;
      this.ready = false;
      this.error = null;
      this.loadNonce += 1;
      this.emit();
      return;
    }

    if ((numeric === 100 || numeric === 101 || numeric === 150) && this.trackCount > 1 && this.errorRetries < 3) {
      this.errorRetries += 1;
      this.postCmd('nextVideo');
      return;
    }

    this.playing = false;
    this.error =
      numeric === 153 || code === 'embedder.identity.missing.referrer'
        ? 'Embedded stream blocked by this environment (Error 153). Tap “Open Playlist in YouTube Music” below to listen.'
        : numeric === 101 || numeric === 150 || code === 'auth'
          ? 'This playlist or track disables third-party embedding (Error 150). Try an Lofi Girl / NCS preset or open in YT Music.'
          : 'Unable to stream this playlist audio right now (Error ' + String(code) + '). Check connection or open externally.';
    toast('YouTube playlist could not embed', { body: this.error });
    this.emit();
  }

  handleMessage(ev: MessageEvent) {
    if (typeof ev.origin === 'string') {
      let relayOrigin = '';
      let fallbackOrigin = '';
      try { relayOrigin = new URL(YT_WEBVIEW_RELAY_URL).origin; } catch { /* ignore */ }
      try { fallbackOrigin = new URL(YT_WEBVIEW_RELAY_FALLBACK_URL).origin; } catch { /* ignore */ }
      const allowed =
        ev.origin === relayOrigin ||
        ev.origin === fallbackOrigin ||
        /^https:\/\/(?:(?:www\.|music\.)?youtube(?:-nocookie)?\.com|rawcdn\.githack\.com|raw\.githack\.com)$/i.test(ev.origin);
      if (!allowed) return;
    }
    if (typeof ev.data !== 'string' || !ev.data.startsWith('{')) return;
    try {
      const msg = JSON.parse(ev.data) as {
        event?: string;
        info?: number | string | {
          playerState?: number;
          playlistIndex?: number;
          playlist?: unknown[];
          currentTime?: number;
          duration?: number;
          videoData?: { title?: string; author?: string; errorCode?: string | null };
        };
      };

      if (msg.event === 'onReady') {
        this.ready = true;
        this.clearTimers();
        this.flushReadySettings();
        this.emit();
        return;
      }

      if (msg.event === 'onError') {
        if (!this.playlist) return;
        const code = typeof msg.info === 'number' || typeof msg.info === 'string' ? msg.info : 150;
        this.handlePlaybackError(code);
        return;
      }

      if ((msg.event === 'initialDelivery' || msg.event === 'infoDelivery') && msg.info && typeof msg.info === 'object') {
        const info = msg.info;
        let changed = false;
        if (!this.ready) {
          this.ready = true;
          this.clearTimers();
          this.flushReadySettings();
          changed = true;
        }
        if (!this.playlist) {
          if (changed) this.emit();
          return;
        }
        const errCode = info.videoData?.errorCode;
        if (errCode) {
          this.handlePlaybackError(errCode);
          return;
        }
        if (Array.isArray(info.playlist) && info.playlist.length !== this.trackCount) {
          this.trackCount = info.playlist.length;
          changed = true;
        }
        if (typeof info.playerState === 'number') {
          if (info.playerState === 1) {
            this.errorRetries = 0;
            if (this.error) { this.error = null; changed = true; }
          }
          const nextPlaying = info.playerState === 1 || info.playerState === 3;
          if (info.playerState === 1 || info.playerState === 2 || info.playerState === 0) {
            if (nextPlaying !== this.playing) { this.playing = nextPlaying; changed = true; }
          }
        }
        if (typeof info.playlistIndex === 'number' && info.playlistIndex >= 0 && info.playlistIndex !== this.playlistIndex) {
          this.playlistIndex = info.playlistIndex;
          changed = true;
        }
        if (typeof info.duration === 'number' && Number.isFinite(info.duration) && info.duration >= 0 && Math.abs(info.duration - this.duration) >= 1) {
          this.duration = info.duration;
          changed = true;
        }
        if (typeof info.currentTime === 'number' && Number.isFinite(info.currentTime) && info.currentTime >= 0) {
          const floored = Math.floor(info.currentTime);
          if (floored !== Math.floor(this.currentTime)) {
            this.currentTime = info.currentTime;
            changed = true;
          }
        }
        const vt = info.videoData?.title;
        if (vt && vt !== this.trackTitle) {
          this.trackTitle = vt;
          this.trackAuthor = info.videoData?.author ?? '';
          changed = true;
        }
        if (changed) this.emit();
      }
    } catch { /* non-JSON message */ }
  }

  private pauseLocalAndAnnounce() {
    if (localMediaEngine.el && !localMediaEngine.el.paused) {
      localMediaEngine.el.pause();
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('nova:yt-audio-play'));
    }
  }

  playPlaylist(item: YtPlaylistItem) {
    if (!isOnlineNow()) {
      this.online = false;
      this.error = 'Reconnect to internet to stream YouTube playlists.';
      this.emit();
      toast('Internet required for YouTube Music', { body: 'Reconnect to Wi-Fi/mobile data, or switch to your offline Local Library.' });
      return;
    }
    this.pauseLocalAndAnnounce();
    this.prewarmed = true;
    this.useRelay = needsYtWebviewRelay() || this.useRelay;
    const sameLoaded = this.embedListId === item.id && this.ready;
    this.playlist = item;
    this.online = true;
    this.error = null;
    this.errorRetries = 0;
    this.playing = true;

    if (sameLoaded) {
      // Same playlist already cued/ready inside iframe -> trigger synchronously within click gesture
      this.postCmd('setVolume', [this.volume]);
      this.postCmd('playVideo');
      this.emit();
      return;
    }

    this.trackTitle = item.title;
    this.trackAuthor = item.author || 'YouTube Audio Stream';
    this.playlistIndex = 0;
    this.trackCount = 0;
    this.currentTime = 0;
    this.duration = 0;
    this.embedListId = item.id;

    if (this.useRelay && this.ready && this.iframeEl) {
      // Reuse prewarmed WebView relay iframe so playback preserves click gesture
      this.postRaw({ novaRelayCmd: 'switchList', list: item.id });
      this.postCmd('setVolume', [this.volume]);
      this.postCmd('playVideo');
      this.emit();
      return;
    }

    this.ready = false;
    this.loadNonce += 1;
    this.emit();
  }

  toggle() {
    if (!this.playlist) return;
    if (!isOnlineNow()) {
      toast('You are offline', { body: 'YouTube playlists need an active internet connection.' });
      return;
    }
    if (this.error) {
      this.error = null;
      this.errorRetries = 0;
      this.ready = false;
      this.playing = true;
      this.loadNonce += 1;
      this.emit();
      return;
    }
    if (this.playing) this.pause();
    else this.play();
  }

  play() {
    if (!this.playlist) return;
    if (!isOnlineNow()) {
      this.online = false;
      this.emit();
      return;
    }
    this.pauseLocalAndAnnounce();
    this.error = null;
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
    this.error = null;
    this.errorRetries = 0;
    this.playing = true;
    this.postCmd('nextVideo');
    this.emit();
  }

  prev() {
    if (!this.playlist) return;
    this.error = null;
    this.errorRetries = 0;
    this.playing = true;
    this.postCmd('previousVideo');
    this.emit();
  }

  seekTo(seconds: number) {
    if (!this.playlist) return;
    const clamped = Math.max(0, Math.round(seconds));
    this.currentTime = clamped;
    this.postCmd('seekTo', [clamped, true]);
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

  setSleep(minutes: number | null) {
    if (this.sleepTimer !== null) {
      window.clearTimeout(this.sleepTimer);
      this.sleepTimer = null;
    }
    if (!minutes) {
      this.sleepAt = null;
      this.emit();
      return;
    }
    this.sleepAt = Date.now() + minutes * 60_000;
    this.sleepTimer = window.setTimeout(() => {
      this.sleepAt = null;
      this.sleepTimer = null;
      this.pause();
      toast('Sleep timer finished', { body: 'YouTube playlist audio paused gently.' });
    }, minutes * 60_000);
    this.emit();
  }

  stop() {
    this.clearTimers();
    this.setSleep(null);
    this.postCmd('stopVideo');
    this.playlist = null;
    this.playing = false;
    this.prewarmed = false;
    this.ready = false;
    this.error = null;
    this.errorRetries = 0;
    this.trackTitle = '';
    this.trackAuthor = '';
    this.playlistIndex = 0;
    this.trackCount = 0;
    this.currentTime = 0;
    this.duration = 0;
    this.emit();
  }

  private syncMediaSession() {
    if (!this.playlist) return;
    syncMediaSessionControls({
      playing: this.playing,
      title: this.trackTitle || this.playlist.title,
      subtitle: `${this.trackAuthor || this.playlist.vibe} · Audio-Only`,
      kind: 'audio',
      position: this.currentTime,
      duration: this.duration,
      onPlay: () => this.play(),
      onPause: () => this.pause(),
      onPrev: () => this.prev(),
      onNext: () => this.next(),
      onSeek: (t) => this.seekTo(t),
      onStop: () => this.stop(),
    });
  }
}

export const ytMusic = new YtAudioController();

export function useYtMusicState(): YtPlayerState {
  const [snap, setSnap] = useState(() => ytMusic.snapshot());
  useEffect(() => ytMusic.subscribe(() => setSnap(ytMusic.snapshot())), []);
  return snap;
}

export function buildYtAudioEmbedUrl(playlistId: string, useRelay = false, autoplay = true): string {
  if (useRelay) {
    return `${YT_WEBVIEW_RELAY_URL}?list=${encodeURIComponent(playlistId)}&autoplay=${autoplay ? '1' : '0'}`;
  }
  const base = `https://www.youtube.com/embed/videoseries?list=${encodeURIComponent(playlistId)}&autoplay=${autoplay ? '1' : '0'}&enablejsapi=1&playsinline=1&rel=0&loop=1`;
  try {
    if (typeof window !== 'undefined' && /^https?:$/.test(window.location.protocol)) {
      return `${base}&origin=${encodeURIComponent(window.location.origin)}`;
    }
  } catch { /* ignore */ }
  return base;
}

/** Clipped invisible 240x160 audio-only YouTube embed host mounted at Shell level so songs play reliably across WebView & web without showing any video. */
export function YtMusicBackgroundHost() {
  const s = useYtMusicState();
  const ref = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const onMsg = (ev: MessageEvent) => ytMusic.handleMessage(ev);
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, []);

  const active = s.online && (Boolean(s.playlist) || s.prewarmed);
  useEffect(() => {
    ytMusic.iframeEl = ref.current;
    return () => { ytMusic.iframeEl = null; };
  }, [active, s.useRelay, s.embedListId, s.loadNonce]);

  if (!active) return null;

  const autoplay = Boolean(s.playlist && s.playing);
  const frameKey = s.useRelay ? `relay-${s.loadNonce}` : `yt-${s.embedListId}-${s.loadNonce}`;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed bottom-0 right-0 h-px w-px overflow-hidden opacity-[0.001]"
    >
      <iframe
        ref={ref}
        key={frameKey}
        title={`Background YouTube audio: ${s.playlist?.title || 'Prewarmed'}`}
        src={buildYtAudioEmbedUrl(s.embedListId, s.useRelay, autoplay)}
        width={240}
        height={160}
        allow="autoplay; encrypted-media"
        referrerPolicy="strict-origin-when-cross-origin"
        onLoad={() => ytMusic.initBridge()}
        className="h-[160px] w-[240px] border-0"
      />
    </div>
  );
}

export function YtMusicMiniBar({ onOpen, hidden }: { onOpen: () => void; hidden: boolean }) {
  const s = useYtMusicState();
  if (!s.playlist || hidden) return null;
  const isLive = s.duration > 36000;
  const subText = s.error
    ? 'Embed blocked · tap to open'
    : !s.online
      ? 'Offline · reconnect for stream'
      : `Audio-only${isLive ? ' · Live stream' : s.duration > 0 ? ` · ${fmtClock(s.currentTime)}` : ''} · ${s.playlist.title}${s.trackCount > 0 ? ` (${s.playlistIndex + 1}/${s.trackCount})` : ''}`;

  return (
    <div className="fixed bottom-[72px] left-1/2 z-40 w-full max-w-[430px] -translate-x-1/2 px-3 pb-1" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <div className="bento anim-pop overflow-hidden border-[var(--accent-2)]/40 shadow-2xl">
        <div className="flex items-center gap-1 px-2.5 py-1.5">
          <button onClick={onOpen} className="min-w-0 flex-1 text-left" aria-label="Open YouTube Music playlists">
            <div className="flex items-center gap-1.5 truncate text-[11px] font-semibold">
              <Radio size={11} className="shrink-0 text-[var(--accent-2)]" />
              <span className="truncate">{s.trackTitle || s.playlist.title}</span>
            </div>
            <div className={s.error ? 'truncate text-[9px] text-[var(--warn)]' : 'truncate text-[9px] text-[var(--muted)]'}>
              {subText}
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
