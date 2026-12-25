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
import { Pause, Play, Radio, Repeat, Repeat1, Shuffle, SkipBack, SkipForward, Square, Volume2, VolumeX, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { callNativeBgAudio, hasNativeBgAudioService, isRecentExternalNavIntent, registerNativeLifecycleBridge } from './androidBridge';
import { isOnlineNow, netJson } from './netClient';
import { clearMediaSessionControls, engine as localMediaEngine, getDefaultPngArtworkUrl, syncMediaSessionControls } from './mediaPlayer';
import { lsGet, lsSet } from './storage';
import { fmtClock, toast } from './utils';

/** Builds a tiny valid 0.5s silent 8kHz mono PCM WAV Blob URL so top-level WebView/Chrome AudioFocus & MediaSession stay alive when minimized. */
function createSilentKeepAliveWavUrl(): string | null {
  if (typeof URL === 'undefined' || typeof Blob === 'undefined') return null;
  try {
    const sampleRate = 8000;
    const samples = 4000; // 0.5s exact silence (0x80)
    const buf = new ArrayBuffer(44 + samples);
    const v = new DataView(buf);
    const wStr = (off: number, s: string) => {
      for (let i = 0; i < s.length; i++) v.setUint8(off + i, s.charCodeAt(i));
    };
    wStr(0, 'RIFF');
    v.setUint32(4, 36 + samples, true);
    wStr(8, 'WAVE');
    wStr(12, 'fmt ');
    v.setUint32(16, 16, true);
    v.setUint16(20, 1, true); // PCM
    v.setUint16(22, 1, true); // mono
    v.setUint32(24, sampleRate, true);
    v.setUint32(28, sampleRate, true);
    v.setUint16(32, 1, true);
    v.setUint16(34, 8, true);
    wStr(36, 'data');
    v.setUint32(40, samples, true);
    new Uint8Array(buf, 44).fill(0x80);
    return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
  } catch {
    return null;
  }
}

export interface YtPlaylistItem {
  id: string;
  kind?: 'playlist' | 'video';
  title: string;
  vibe: string;
  author?: string;
  url: string;
  custom?: boolean;
}

export const YT_WEBVIEW_RELAY_URL = 'https://raw.githack.com/1149CipherX/NOVA/main/relay/yt-audio-relay.html';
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

export function parseYtInput(raw: string): { kind: 'playlist' | 'video'; id: string } | null {
  const input = raw.trim();
  if (!input) return null;
  if (/^(?:PL|OLAK5uy_|RDCLAK|RD|UU|LL|FL)[A-Za-z0-9_-]{4,}$/.test(input)) return { kind: 'playlist', id: input };
  if (/^[A-Za-z0-9_-]{11}$/.test(input)) return { kind: 'video', id: input };
  try {
    const withProto = /^https?:\/\//i.test(input) ? input : `https://${input}`;
    const u = new URL(withProto);
    const list = u.searchParams.get('list');
    if (list && /^[A-Za-z0-9_-]{4,}$/.test(list)) return { kind: 'playlist', id: list };
    const browseMatch = /\/browse\/VL([A-Za-z0-9_-]{6,})/i.exec(u.pathname);
    if (browseMatch) return { kind: 'playlist', id: browseMatch[1] };
    const vParam = u.searchParams.get('v');
    if (vParam && /^[A-Za-z0-9_-]{11}$/.test(vParam)) return { kind: 'video', id: vParam };
    if (/youtu\.be$/i.test(u.hostname)) {
      const seg = u.pathname.replace(/^\/+/, '').split('/')[0];
      if (seg && /^[A-Za-z0-9_-]{11}$/.test(seg)) return { kind: 'video', id: seg };
    }
    const shortMatch = /\/(?:shorts|embed|live)\/([A-Za-z0-9_-]{11})/i.exec(u.pathname);
    if (shortMatch) return { kind: 'video', id: shortMatch[1] };
  } catch { /* fallback regex */ }
  const m = /[?&]list=([A-Za-z0-9_-]{4,})/.exec(input);
  if (m) return { kind: 'playlist', id: m[1] };
  const vl = /\/browse\/VL([A-Za-z0-9_-]{6,})/i.exec(input);
  if (vl) return { kind: 'playlist', id: vl[1] };
  const vm = /(?:[?&]v=|youtu\.be\/|\/(?:shorts|embed|live)\/)([A-Za-z0-9_-]{11})/.exec(input);
  return vm ? { kind: 'video', id: vm[1] } : null;
}

export function parseYtPlaylistInput(raw: string): string | null {
  return parseYtInput(raw)?.id ?? null;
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

export async function lookupYtPlaylistMeta(playlistId: string, kind: 'playlist' | 'video' = 'playlist'): Promise<{ title?: string; author?: string }> {
  const targetUrl = kind === 'video'
    ? `https://www.youtube.com/watch?v=${encodeURIComponent(playlistId)}`
    : `https://www.youtube.com/playlist?list=${encodeURIComponent(playlistId)}`;
  const res = await netJson<{ title?: string; author_name?: string }>({
    providerId: 'youtube-oembed',
    url: `https://www.youtube.com/oembed?url=${encodeURIComponent(targetUrl)}&format=json`,
    timeoutMs: 6500,
  });
  if (!res.ok) return {};
  return { title: res.data.title, author: res.data.author_name };
}

interface YtLastSession {
  playlist: YtPlaylistItem;
  currentVideoId: string;
  currentTime: number;
  viewMode: 'audio' | 'video';
  shuffle: boolean;
  repeat: 'all' | 'one';
  wasPlaying: boolean;
  updatedAt: number;
}

export interface YtPlayerState {
  playlist: YtPlaylistItem | null;
  playing: boolean;
  ready: boolean;
  prewarmed: boolean;
  useRelay: boolean;
  fallbackRelay: boolean;
  embedListId: string;
  embedKind: 'playlist' | 'video';
  shuffle: boolean;
  repeat: 'all' | 'one';
  volume: number;
  trackTitle: string;
  trackAuthor: string;
  currentVideoId: string;
  playlistIndex: number;
  trackCount: number;
  currentTime: number;
  duration: number;
  online: boolean;
  error: string | null;
  sleepAt: number | null;
  loadNonce: number;
  viewMode: 'audio' | 'video';
  privacyEmbed: boolean;
  queue: YtPlaylistItem[];
}

class YtAudioController {
  playlist: YtPlaylistItem | null = null;
  playing = false;
  ready = false;
  prewarmed = false;
  useRelay = needsYtWebviewRelay();
  fallbackRelay = false;
  embedListId = YT_DEFAULT_PLAYLISTS[0].id;
  embedKind: 'playlist' | 'video' = 'playlist';
  shuffle = false;
  repeat: 'all' | 'one' = 'all';
  volume = 85;
  trackTitle = '';
  trackAuthor = '';
  currentVideoId = '';
  playlistIndex = 0;
  trackCount = 0;
  currentTime = 0;
  duration = 0;
  online = isOnlineNow();
  error: string | null = null;
  sleepAt: number | null = null;
  loadNonce = 0;
  viewMode: 'audio' | 'video' = lsGet<'audio' | 'video'>('nova_yt_view_mode', 'audio') === 'video' ? 'video' : 'audio';
  privacyEmbed = lsGet<boolean>('nova_yt_privacy_embed', true) !== false;
  queue: YtPlaylistItem[] = (() => {
    const raw = lsGet<unknown>('nova_yt_queue', []);
    return Array.isArray(raw) ? raw.filter((q): q is YtPlaylistItem => !!q && typeof q === 'object' && typeof (q as YtPlaylistItem).id === 'string').slice(0, 40) : [];
  })();
  iframeEl: HTMLIFrameElement | null = null;
  videoStageEl: HTMLElement | null = null;
  private listeners = new Set<() => void>();
  private handshakeTimer: number | null = null;
  private connectTimeout: number | null = null;
  private sleepTimer: number | null = null;
  private keepAliveTimer: number | null = null;
  private resumeTimers: number[] = [];
  private bgAudio: HTMLAudioElement | null = null;
  private bgAudioUrl: string | null = null;
  private streamAudio: HTMLAudioElement | null = null;
  private resolvedAudioCache = new Map<string, { url: string; fetchedAt: number }>();
  private resolvingVideoId = '';
  private nativeBgActive = false;
  private webStreamActive = false;
  private nativePollTimer: number | null = null;
  private wantPlaying = false;
  private userPaused = false;
  private lastYtState = -1;
  private bgResumeRetries = 0;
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
        this.wantPlaying = false;
        this.ready = false;
        this.clearTimers();
        this.stopBgAudio();
        this.emit();
      });
      window.addEventListener('nova:local-media-play', () => {
        if (this.playlist) this.stop();
      });
      const onLifecycle = () => this.onLifecycleTransition();
      document.addEventListener('visibilitychange', onLifecycle);
      window.addEventListener('pagehide', () => this.persistSession());
      window.addEventListener('beforeunload', () => this.persistSession());
      window.addEventListener('focus', onLifecycle);
      registerNativeLifecycleBridge(onLifecycle, onLifecycle);
      this.restoreLastSession();
    }
  }

  private persistSession(forcePlaying?: boolean) {
    if (!this.playlist) return;
    const snap: YtLastSession = {
      playlist: this.playlist,
      currentVideoId: this.currentVideoId,
      currentTime: Math.max(0, Math.floor(this.currentTime)),
      viewMode: this.viewMode,
      shuffle: this.shuffle,
      repeat: this.repeat,
      wasPlaying: forcePlaying ?? (this.wantPlaying && !this.userPaused),
      updatedAt: Date.now(),
    };
    lsSet('nova_yt_last_session', snap);
  }

  private restoreLastSession() {
    const saved = lsGet<YtLastSession | null>('nova_yt_last_session', null);
    if (!saved?.playlist?.id) return;
    const autoResumeOn = lsGet<Record<string, { autoResumeMedia?: boolean }>>('nova_settings', {})?.experimental?.autoResumeMedia !== false;
    const localSaved = lsGet<{ wasPlaying?: boolean; updatedAt?: number } | null>('nova_media_last_track', null);
    if (localSaved?.wasPlaying && (localSaved.updatedAt ?? 0) > (saved.updatedAt ?? 0)) return;
    this.playlist = saved.playlist;
    this.embedListId = saved.playlist.id;
    this.embedKind = saved.playlist.kind === 'video' ? 'video' : 'playlist';
    this.currentVideoId = saved.currentVideoId || '';
    this.currentTime = Number.isFinite(saved.currentTime) ? Math.max(0, saved.currentTime) : 0;
    this.trackTitle = saved.playlist.title;
    this.trackAuthor = saved.playlist.author || 'YouTube Audio Stream';
    this.shuffle = !!saved.shuffle;
    this.repeat = saved.repeat === 'one' ? 'one' : 'all';
    if (saved.wasPlaying && autoResumeOn && isOnlineNow()) {
      this.prewarmed = true;
      this.wantPlaying = true;
      this.userPaused = false;
      this.loadNonce += 1;
      this.emit();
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
      fallbackRelay: this.fallbackRelay,
      embedListId: this.embedListId,
      embedKind: this.embedKind,
      shuffle: this.shuffle,
      repeat: this.repeat,
      volume: this.volume,
      trackTitle: this.trackTitle,
      trackAuthor: this.trackAuthor,
      currentVideoId: this.currentVideoId,
      playlistIndex: this.playlistIndex,
      trackCount: this.trackCount,
      currentTime: this.currentTime,
      duration: this.duration,
      online: this.online,
      error: this.error,
      sleepAt: this.sleepAt,
      loadNonce: this.loadNonce,
      viewMode: this.viewMode,
      privacyEmbed: this.privacyEmbed,
      queue: this.queue,
    };
  }

  setViewMode(mode: 'audio' | 'video') {
    if (this.viewMode === mode) return;
    this.viewMode = mode;
    lsSet('nova_yt_view_mode', mode);
    if (mode === 'audio' && this.wantPlaying && !this.userPaused && this.online) {
      void this.handoffToBgStream();
    } else if (mode === 'video' && (this.nativeBgActive || this.webStreamActive)) {
      this.handbackFromBgStreamToIframe();
    }
    this.emit();
  }

  setPrivacyEmbed(enabled: boolean) {
    this.privacyEmbed = enabled;
    lsSet('nova_yt_privacy_embed', enabled);
    if (this.playlist) {
      this.ready = false;
      this.loadNonce += 1;
    }
    this.emit();
  }

  setVideoStage(el: HTMLElement | null) {
    this.videoStageEl = el;
    this.emit();
  }

  enqueue(item: YtPlaylistItem) {
    if (this.queue.some(q => q.id === item.id && q.kind === item.kind)) {
      toast('Already in YouTube Queue', { body: item.title });
      return;
    }
    this.queue = [...this.queue, item].slice(0, 40);
    lsSet('nova_yt_queue', this.queue);
    this.emit();
    toast('Added to YouTube Queue', { body: item.title });
  }

  removeFromQueue(id: string) {
    this.queue = this.queue.filter(q => q.id !== id);
    lsSet('nova_yt_queue', this.queue);
    this.emit();
  }

  clearQueue() {
    this.queue = [];
    lsSet('nova_yt_queue', []);
    this.emit();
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

  private clearResumeTimers() {
    for (const id of this.resumeTimers) window.clearTimeout(id);
    this.resumeTimers = [];
  }

  private clearKeepAlive() {
    if (this.keepAliveTimer !== null) {
      window.clearInterval(this.keepAliveTimer);
      this.keepAliveTimer = null;
    }
  }

  private clearTimers() {
    this.clearHandshake();
    this.clearConnectTimeout();
    this.clearResumeTimers();
    this.clearKeepAlive();
    this.clearNativePoll();
  }

  private clearNativePoll() {
    if (this.nativePollTimer !== null) {
      window.clearInterval(this.nativePollTimer);
      this.nativePollTimer = null;
    }
  }

  private buildQueuePayloadJson(): { queueJson: string; queueIndex: number } {
    const items = this.queue
      .filter(q => q && q.kind === 'video' && q.id)
      .map(q => ({ id: q.id, title: q.title, author: q.author || '' }));
    const idx = Math.max(0, items.findIndex(q => q.id === this.currentVideoId));
    return { queueJson: JSON.stringify(items), queueIndex: idx };
  }

  /** Pre-resolves direct HTTPS audio stream for a videoId (used for lock-screen / minimized Android foreground playback). */
  private async prefetchDirectAudio(videoId: string): Promise<string | null> {
    if (!videoId || !isOnlineNow()) return null;
    const cached = this.resolvedAudioCache.get(videoId);
    if (cached && Date.now() - cached.fetchedAt < 12 * 60_000) return cached.url;
    if (this.resolvingVideoId === videoId) return null;
    this.resolvingVideoId = videoId;
    try {
      const { resolveMediaInApp } = await import('./arroxyResolve');
      const watchUrl = `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`;
      const res = await resolveMediaInApp(watchUrl, '', 'best-audio');
      const audio = res.ok
        ? (res.streams.find(s => s.kind === 'audio' && /^https?:\/\//i.test(s.url))
          || res.streams.find(s => !s.videoOnly && /^https?:\/\//i.test(s.url)))
        : undefined;
      if (audio?.url) {
        this.resolvedAudioCache.set(videoId, { url: audio.url, fetchedAt: Date.now() });
        return audio.url;
      }
    } catch { /* fall back cleanly to embed */ }
    finally {
      if (this.resolvingVideoId === videoId) this.resolvingVideoId = '';
    }
    return null;
  }

  private startNativePoll() {
    if (typeof window === 'undefined' || this.nativePollTimer !== null) return;
    this.nativePollTimer = window.setInterval(() => {
      if (!this.nativeBgActive) {
        this.clearNativePoll();
        return;
      }
      const st = callNativeBgAudio({ action: 'status' });
      if (!st.ok || !st.active) {
        this.nativeBgActive = false;
        this.clearNativePoll();
        if (st.pendingNav === 'stop') {
          this.stop();
        }
        return;
      }
      let changed = false;
      if (typeof st.posSec === 'number' && st.posSec !== Math.floor(this.currentTime)) {
        this.currentTime = st.posSec;
        changed = true;
      }
      if (typeof st.durSec === 'number' && st.durSec > 0 && st.durSec !== Math.floor(this.duration)) {
        this.duration = st.durSec;
        changed = true;
      }
      if (typeof st.playing === 'boolean' && st.playing !== this.playing && !st.buffering) {
        this.playing = st.playing;
        changed = true;
      }
      if (st.videoId && st.videoId !== this.currentVideoId) {
        this.currentVideoId = st.videoId;
        if (st.title) this.trackTitle = st.title;
        if (st.artist) this.trackAuthor = st.artist;
        changed = true;
      }
      if (st.pendingNav) {
        const nav = callNativeBgAudio({ action: 'consume_nav' }).nav;
        if (nav === 'stop') { this.stop(); return; }
        if (nav === 'next' && !st.videoId) { this.next(); return; }
        if (nav === 'prev' && !st.videoId) { this.prev(); return; }
      }
      if (changed) this.emit();
    }, 950);
  }

  private stopBgAudio() {
    if (this.bgAudio) {
      try { this.bgAudio.pause(); } catch { /* ignore */ }
    }
    if (this.streamAudio) {
      try { this.streamAudio.pause(); } catch { /* ignore */ }
      this.webStreamActive = false;
    }
    if (this.nativeBgActive) {
      callNativeBgAudio({ action: 'stop' });
      this.nativeBgActive = false;
      this.clearNativePoll();
    }
  }

  /** Hands active YouTube playback to native Android Foreground Service (or real <audio> stream on web) so minimizing never pauses music. */
  private async handoffToBgStream() {
    if (!this.wantPlaying || this.userPaused || !this.playlist || !this.online) return;
    const vid = this.currentVideoId || (this.embedKind === 'video' ? this.embedListId : '');
    if (!vid) return;
    const streamUrl = await this.prefetchDirectAudio(vid);
    if (!streamUrl || !this.wantPlaying || this.userPaused || !this.playlist) return;

    if (hasNativeBgAudioService()) {
      const { queueJson, queueIndex } = this.buildQueuePayloadJson();
      const st = callNativeBgAudio({
        action: 'play',
        url: streamUrl,
        videoId: vid,
        title: this.trackTitle || this.playlist.title,
        artist: this.trackAuthor || this.playlist.vibe || 'YouTube Audio',
        startSec: Math.floor(this.currentTime),
        volume: this.volume,
        queueJson,
        queueIndex,
      });
      if (st.ok) {
        this.nativeBgActive = true;
        this.postCmd('pauseVideo');
        if (this.bgAudio) try { this.bgAudio.pause(); } catch { /* ignore */ }
        this.startNativePoll();
        this.emit();
        return;
      }
    }

    if (typeof Audio !== 'undefined') {
      try {
        if (!this.streamAudio) {
          const sa = new Audio();
          (sa as HTMLAudioElement & { playsInline?: boolean }).playsInline = true;
          sa.onended = () => {
            if (this.repeat === 'one') {
              sa.currentTime = 0;
              void sa.play().catch(() => undefined);
            } else {
              this.next();
            }
          };
          sa.ontimeupdate = () => {
            if (!this.webStreamActive) return;
            const sec = Math.floor(sa.currentTime || 0);
            if (sec !== Math.floor(this.currentTime)) {
              this.currentTime = sa.currentTime || 0;
              if (Number.isFinite(sa.duration) && sa.duration > 0) this.duration = sa.duration;
              this.emit();
            }
          };
          this.streamAudio = sa;
        }
        const sa = this.streamAudio;
        if (sa.src !== streamUrl) sa.src = streamUrl;
        sa.volume = Math.max(0, Math.min(1, this.volume / 100));
        if (this.currentTime > 2 && Math.abs((sa.currentTime || 0) - this.currentTime) > 2) {
          try { sa.currentTime = Math.floor(this.currentTime); } catch { /* metadata pending */ }
        }
        await sa.play();
        this.webStreamActive = true;
        this.playing = true;
        this.postCmd('pauseVideo');
        this.emit();
      } catch {
        this.webStreamActive = false;
      }
    }
  }

  private handbackFromBgStreamToIframe() {
    if (this.nativeBgActive) {
      const st = callNativeBgAudio({ action: 'status' });
      if (typeof st.posSec === 'number' && st.posSec > 0) this.currentTime = st.posSec;
      callNativeBgAudio({ action: 'stop' });
      this.nativeBgActive = false;
      this.clearNativePoll();
    }
    if (this.webStreamActive && this.streamAudio) {
      this.currentTime = this.streamAudio.currentTime || this.currentTime;
      try { this.streamAudio.pause(); } catch { /* ignore */ }
      this.webStreamActive = false;
    }
    if (this.wantPlaying && !this.userPaused && this.online && this.playlist) {
      this.postCmd('seekTo', [Math.floor(this.currentTime), true]);
      this.postCmd('setVolume', [this.volume]);
      this.postCmd('playVideo');
    }
  }

  private startBgAudio() {
    if (this.nativeBgActive || this.webStreamActive) return;
    if (typeof window === 'undefined' || typeof Audio === 'undefined') return;
    try {
      if (!this.bgAudio) {
        this.bgAudioUrl = createSilentKeepAliveWavUrl();
        if (!this.bgAudioUrl) return;
        const a = new Audio(this.bgAudioUrl);
        a.loop = true;
        a.volume = 0.01;
        (a as HTMLAudioElement & { playsInline?: boolean }).playsInline = true;
        this.bgAudio = a;
      }
      if (this.bgAudio.paused) {
        void this.bgAudio.play().then(() => {
          if (this.wantPlaying && !this.userPaused) this.syncMediaSession();
        }).catch(() => undefined);
      }
    } catch { /* audio keepalive optional */ }
  }

  private startKeepAlive() {
    if (typeof window === 'undefined' || this.keepAliveTimer !== null) return;
    this.keepAliveTimer = window.setInterval(() => {
      if (!this.wantPlaying || this.userPaused || !this.playlist || !this.online) {
        this.clearKeepAlive();
        return;
      }
      if (this.nativeBgActive || this.webStreamActive) {
        this.syncMediaSession();
        return;
      }
      if (this.bgAudio?.paused) this.startBgAudio();
      this.syncMediaSession();
      if (this.ready && (this.lastYtState === 2 || this.lastYtState === 5 || this.lastYtState === 0)) {
        this.postCmd('playVideo');
      }
    }, 2400);
  }

  private scheduleBgResume(immediate = false) {
    if (!this.wantPlaying || this.userPaused || !this.playlist || !this.online) return;
    if (this.nativeBgActive || this.webStreamActive) return;
    this.clearResumeTimers();
    this.startBgAudio();
    this.syncMediaSession();
    if (immediate) {
      this.postCmd('setVolume', [this.volume]);
      this.postCmd('playVideo');
    }
    for (const delay of [180, 550, 1250]) {
      const id = window.setTimeout(() => {
        if (!this.wantPlaying || this.userPaused || !this.playlist || !this.online) return;
        if (this.nativeBgActive || this.webStreamActive) return;
        if (this.lastYtState !== 1) {
          this.postCmd('setVolume', [this.volume]);
          this.postCmd('playVideo');
        }
      }, delay);
      this.resumeTimers.push(id);
    }
  }

  private onLifecycleTransition() {
    if (!this.wantPlaying || this.userPaused || !this.playlist || !this.online) return;
    if (document.hidden || isRecentExternalNavIntent()) {
      // Minimize / app switch: hand playback immediately to native Foreground Media Service or direct <audio> stream.
      void this.handoffToBgStream();
      this.scheduleBgResume(true);
      return;
    }
    if (!document.hidden) {
      if (this.viewMode === 'video' && (this.nativeBgActive || this.webStreamActive)) {
        this.handbackFromBgStreamToIframe();
      } else if (this.nativeBgActive) {
        this.startNativePoll();
      } else {
        this.startBgAudio();
        this.syncMediaSession();
        if (this.lastYtState !== 1) this.scheduleBgResume(false);
      }
    }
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
    if (this.currentTime > 3 && this.playlist) {
      this.postCmd('seekTo', [Math.floor(this.currentTime), true]);
    }
    if (this.playlist && (this.playing || (this.wantPlaying && !this.userPaused))) {
      this.postCmd('playVideo');
    }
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
    this.clearHandshake();
    this.clearConnectTimeout();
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
      const waitMs = this.useRelay && !this.fallbackRelay ? 6500 : 10000;
      this.connectTimeout = window.setTimeout(() => {
        if (this.playlist && !this.ready && !this.error) {
          if (this.useRelay && !this.fallbackRelay) {
            this.fallbackRelay = true;
            this.loadNonce += 1;
            this.emit();
            return;
          }
          this.playing = false;
          this.wantPlaying = false;
          this.clearKeepAlive();
          this.stopBgAudio();
          this.error = this.useRelay
            ? 'YouTube WebView relay did not respond in time. Check internet/GitHub Pages relay or open directly in YouTube Music.'
            : 'YouTube embed timed out. Check connection or open directly in YouTube Music.';
          this.emit();
        }
      }, waitMs);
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
    this.wantPlaying = false;
    this.stopBgAudio();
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
          videoData?: { title?: string; author?: string; video_id?: string; errorCode?: string | null };
        };
      };

      if (msg.event === 'onReady') {
        this.ready = true;
        this.clearHandshake();
        this.clearConnectTimeout();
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
          this.clearHandshake();
          this.clearConnectTimeout();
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
          this.lastYtState = info.playerState;
          if (info.playerState === 1) {
            this.errorRetries = 0;
            this.bgResumeRetries = 0;
            this.clearResumeTimers();
            if (this.wantPlaying && !this.userPaused) this.startBgAudio();
            if (this.error) { this.error = null; changed = true; }
            if (!this.playing) { this.playing = true; changed = true; }
          } else if (info.playerState === 3) {
            if (!this.playing) { this.playing = true; changed = true; }
          } else if (info.playerState === 2) {
            if (this.wantPlaying && !this.userPaused && this.online && this.bgResumeRetries < 8) {
              // Browser/WebView auto-paused iframe when minimized — recover playback automatically in background.
              this.bgResumeRetries += 1;
              this.scheduleBgResume(true);
            } else {
              this.stopBgAudio();
              if (this.playing) { this.playing = false; changed = true; }
            }
          } else if (info.playerState === 0) {
            if (this.wantPlaying && !this.userPaused && this.online) {
              if (this.repeat === 'one') {
                this.postCmd('seekTo', [0, true]);
                this.postCmd('playVideo');
              } else if (this.embedKind === 'video' && this.queue.length > 0) {
                const curIdx = this.queue.findIndex(q => q.id === this.playlist?.id);
                const nextItem = curIdx >= 0 ? this.queue[curIdx + 1] : this.queue[0];
                if (nextItem) {
                  this.playPlaylist(nextItem);
                } else {
                  this.postCmd('seekTo', [0, true]);
                  this.postCmd('playVideo');
                }
              } else if (this.embedKind === 'video') {
                this.postCmd('seekTo', [0, true]);
                this.postCmd('playVideo');
              } else {
                this.postCmd('nextVideo');
                this.postCmd('playVideo');
              }
            } else if (this.playing) {
              this.playing = false;
              this.stopBgAudio();
              changed = true;
            }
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
        const vid = info.videoData?.video_id;
        if (vid && vid !== this.currentVideoId) {
          this.currentVideoId = vid;
          changed = true;
          void this.prefetchDirectAudio(vid);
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
      this.wantPlaying = false;
      this.error = 'Reconnect to internet to stream YouTube playlists.';
      this.emit();
      toast('Internet required for YouTube Music', { body: 'Reconnect to Wi-Fi/mobile data, or switch to your offline Local Library.' });
      return;
    }
    this.pauseLocalAndAnnounce();
    this.prewarmed = true;
    this.useRelay = needsYtWebviewRelay() || this.useRelay;
    this.fallbackRelay = false;
    const itemKind: 'playlist' | 'video' = item.kind === 'video' ? 'video' : 'playlist';
    const sameLoaded = this.embedListId === item.id && this.embedKind === itemKind && this.ready;
    this.playlist = item;
    this.online = true;
    this.error = null;
    this.errorRetries = 0;
    this.bgResumeRetries = 0;
    this.wantPlaying = true;
    this.userPaused = false;
    this.playing = true;
    this.stopBgAudio();
    this.startBgAudio();
    this.startKeepAlive();
    this.persistSession(true);
    if (itemKind === 'video') {
      void this.prefetchDirectAudio(item.id).then(url => {
        if (url && (this.viewMode === 'audio' || document.hidden) && this.wantPlaying && !this.userPaused && this.playlist?.id === item.id) {
          void this.handoffToBgStream();
        }
      });
    }

    if (sameLoaded) {
      // Same item already cued/ready inside iframe -> trigger synchronously within click gesture
      this.postCmd('setVolume', [this.volume]);
      if (this.shuffle && itemKind === 'playlist') this.postCmd('setShuffle', [true]);
      this.postCmd('playVideo');
      this.emit();
      return;
    }

    this.trackTitle = item.title;
    this.trackAuthor = item.author || 'YouTube Audio Stream';
    this.currentVideoId = itemKind === 'video' ? item.id : '';
    this.playlistIndex = 0;
    this.trackCount = itemKind === 'video' ? 1 : 0;
    this.currentTime = 0;
    this.duration = 0;
    this.embedListId = item.id;
    this.embedKind = itemKind;

    if (this.useRelay && this.ready && this.iframeEl) {
      // Reuse prewarmed WebView relay iframe so playback preserves click gesture for BOTH playlists & videos
      if (itemKind === 'playlist') {
        this.postRaw({ novaRelayCmd: 'switchList', list: item.id });
      } else {
        this.postRaw({ novaRelayCmd: 'switchVideo', v: item.id });
      }
      this.postCmd('setVolume', [this.volume]);
      if (this.shuffle && itemKind === 'playlist') this.postCmd('setShuffle', [true]);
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
      this.bgResumeRetries = 0;
      this.fallbackRelay = false;
      this.wantPlaying = true;
      this.userPaused = false;
      this.ready = false;
      this.playing = true;
      this.startBgAudio();
      this.startKeepAlive();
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
      this.wantPlaying = false;
      this.emit();
      return;
    }
    this.pauseLocalAndAnnounce();
    this.error = null;
    this.bgResumeRetries = 0;
    this.wantPlaying = true;
    this.userPaused = false;
    this.playing = true;
    if (this.nativeBgActive) {
      callNativeBgAudio({ action: 'resume' });
      this.startNativePoll();
      this.persistSession(true);
      this.emit();
      return;
    }
    if (this.webStreamActive && this.streamAudio) {
      void this.streamAudio.play().catch(() => undefined);
      this.persistSession(true);
      this.emit();
      return;
    }
    this.startBgAudio();
    this.startKeepAlive();
    this.persistSession(true);
    this.postCmd('playVideo');
    if (this.viewMode === 'audio' || document.hidden) void this.handoffToBgStream();
    this.emit();
  }

  pause() {
    this.wantPlaying = false;
    this.userPaused = true;
    this.playing = false;
    this.clearResumeTimers();
    this.clearKeepAlive();
    if (this.nativeBgActive) callNativeBgAudio({ action: 'pause' });
    if (this.webStreamActive && this.streamAudio) try { this.streamAudio.pause(); } catch { /* ignore */ }
    if (this.bgAudio) try { this.bgAudio.pause(); } catch { /* ignore */ }
    this.postCmd('pauseVideo');
    this.persistSession(false);
    this.emit();
  }

  next() {
    if (!this.playlist) return;
    if (this.embedKind === 'video' && this.queue.length > 0) {
      const curIdx = this.queue.findIndex(q => q.id === this.playlist?.id);
      const nextItem = curIdx >= 0
        ? this.queue[(curIdx + 1) % this.queue.length]
        : this.queue[0];
      if (nextItem) {
        this.playPlaylist(nextItem);
        return;
      }
    }
    this.error = null;
    this.errorRetries = 0;
    this.bgResumeRetries = 0;
    this.wantPlaying = true;
    this.userPaused = false;
    this.playing = true;
    this.startBgAudio();
    this.startKeepAlive();
    this.persistSession(true);
    this.postCmd('nextVideo');
    this.emit();
  }

  prev() {
    if (!this.playlist) return;
    if (this.embedKind === 'video' && this.queue.length > 0) {
      const curIdx = this.queue.findIndex(q => q.id === this.playlist?.id);
      const prevItem = curIdx >= 0
        ? this.queue[(curIdx - 1 + this.queue.length) % this.queue.length]
        : this.queue[this.queue.length - 1];
      if (prevItem) {
        this.playPlaylist(prevItem);
        return;
      }
    }
    this.error = null;
    this.errorRetries = 0;
    this.bgResumeRetries = 0;
    this.wantPlaying = true;
    this.userPaused = false;
    this.playing = true;
    this.startBgAudio();
    this.startKeepAlive();
    this.persistSession(true);
    this.postCmd('previousVideo');
    this.emit();
  }

  seekTo(seconds: number) {
    if (!this.playlist) return;
    const clamped = Math.max(0, Math.round(seconds));
    this.currentTime = clamped;
    if (this.nativeBgActive) callNativeBgAudio({ action: 'seek', posSec: clamped });
    if (this.webStreamActive && this.streamAudio) try { this.streamAudio.currentTime = clamped; } catch { /* ignore */ }
    this.postCmd('seekTo', [clamped, true]);
    this.emit();
  }

  toggleShuffle() {
    this.shuffle = !this.shuffle;
    this.postCmd('setShuffle', [this.shuffle]);
    this.emit();
  }

  cycleRepeat() {
    this.repeat = this.repeat === 'all' ? 'one' : 'all';
    this.emit();
  }

  setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(100, Math.round(vol)));
    if (this.nativeBgActive) callNativeBgAudio({ action: 'volume', volume: this.volume });
    if (this.webStreamActive && this.streamAudio) this.streamAudio.volume = Math.max(0, Math.min(1, this.volume / 100));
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
    this.wantPlaying = false;
    this.userPaused = false;
    this.lastYtState = -1;
    this.bgResumeRetries = 0;
    this.stopBgAudio();
    this.postCmd('stopVideo');
    this.playlist = null;
    this.playing = false;
    this.prewarmed = false;
    this.ready = false;
    this.error = null;
    this.errorRetries = 0;
    this.trackTitle = '';
    this.trackAuthor = '';
    this.currentVideoId = '';
    this.playlistIndex = 0;
    this.trackCount = 0;
    this.currentTime = 0;
    this.duration = 0;
    if (!localMediaEngine.playing) clearMediaSessionControls();
    this.emit();
  }

  private syncMediaSession() {
    if (!this.playlist) return;
    const vid = this.currentVideoId || (this.embedKind === 'video' ? this.embedListId : '');
    const artworkUrl = vid ? `https://i.ytimg.com/vi/${encodeURIComponent(vid)}/hqdefault.jpg` : getDefaultPngArtworkUrl();
    syncMediaSessionControls({
      playing: this.playing,
      title: this.trackTitle || this.playlist.title,
      subtitle: `${this.trackAuthor || this.playlist.vibe} · Background Audio`,
      kind: 'audio',
      artworkUrl,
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

export function buildYtAudioEmbedUrl(
  playlistId: string,
  useRelay = false,
  autoplay = true,
  fallbackRelay = false,
  kind: 'playlist' | 'video' = 'playlist',
  privacyEmbed = true,
): string {
  if (useRelay) {
    const relayBase = fallbackRelay ? YT_WEBVIEW_RELAY_FALLBACK_URL : YT_WEBVIEW_RELAY_URL;
    return kind === 'video'
      ? `${relayBase}?v=${encodeURIComponent(playlistId)}&autoplay=${autoplay ? '1' : '0'}`
      : `${relayBase}?list=${encodeURIComponent(playlistId)}&autoplay=${autoplay ? '1' : '0'}`;
  }
  const embedHost = privacyEmbed ? 'https://www.youtube-nocookie.com' : 'https://www.youtube.com';
  const base = kind === 'video'
    ? `${embedHost}/embed/${encodeURIComponent(playlistId)}?autoplay=${autoplay ? '1' : '0'}&mute=0&enablejsapi=1&playsinline=1&rel=0&modestbranding=1&loop=1&playlist=${encodeURIComponent(playlistId)}`
    : `${embedHost}/embed/videoseries?list=${encodeURIComponent(playlistId)}&autoplay=${autoplay ? '1' : '0'}&mute=0&enablejsapi=1&playsinline=1&rel=0&modestbranding=1&loop=1`;
  try {
    if (typeof window !== 'undefined' && /^https?:$/.test(window.location.protocol)) {
      return `${base}&origin=${encodeURIComponent(window.location.origin)}`;
    }
  } catch { /* ignore */ }
  return base;
}

/** Single-instance YouTube embed host: stays invisibly minimized for background audio across the whole app, or seamlessly expands into the measured video stage when Watch Video mode is open inside Media Player. */
export function YtMusicBackgroundHost() {
  const s = useYtMusicState();
  const ref = useRef<HTMLIFrameElement>(null);
  const [stageRect, setStageRect] = useState<{ top: number; left: number; width: number; height: number } | null>(null);

  useEffect(() => {
    const onMsg = (ev: MessageEvent) => ytMusic.handleMessage(ev);
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, []);

  useEffect(() => {
    const el = ytMusic.videoStageEl;
    if (!el || s.viewMode !== 'video' || !s.playlist) {
      setStageRect(null);
      return;
    }
    const measure = () => {
      const r = el.getBoundingClientRect();
      // Keep video visible only when not scrolled past the fixed app header
      if (r.width >= 120 && r.height >= 90 && r.bottom > 70) {
        setStageRect({ top: Math.round(r.top), left: Math.round(r.left), width: Math.round(r.width), height: Math.round(r.height) });
      } else {
        setStageRect(null);
      }
    };
    measure();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    ro?.observe(el);
    window.addEventListener('scroll', measure, { passive: true });
    window.addEventListener('resize', measure);
    return () => {
      ro?.disconnect();
      window.removeEventListener('scroll', measure);
      window.removeEventListener('resize', measure);
    };
  }, [s.viewMode, s.playlist, s.embedListId, s.loadNonce]);

  const active = s.online && (Boolean(s.playlist) || s.prewarmed);
  useEffect(() => {
    ytMusic.iframeEl = ref.current;
    return () => { ytMusic.iframeEl = null; };
  }, [active, s.useRelay, s.fallbackRelay, s.embedListId, s.embedKind, s.loadNonce]);

  if (!active) return null;

  const autoplay = Boolean(s.playlist && s.playing);
  const frameKey = s.useRelay
    ? `relay-${s.fallbackRelay ? 'fb' : 'pri'}-${s.loadNonce}`
    : `yt-${s.embedKind}-${s.embedListId}-${s.privacyEmbed ? 'nc' : 'std'}-${s.loadNonce}`;
  const showVideoStage = Boolean(stageRect && s.viewMode === 'video' && s.playlist);

  return (
    <div
      aria-hidden={!showVideoStage}
      className={showVideoStage
        ? 'fixed z-20 flex flex-col overflow-hidden rounded-xl border border-white/15 bg-black shadow-2xl'
        : 'pointer-events-none fixed bottom-0 right-0 h-px w-px overflow-hidden opacity-[0.02]'}
      style={showVideoStage && stageRect
        ? { top: stageRect.top, left: stageRect.left, width: stageRect.width, height: stageRect.height }
        : undefined}
    >
      <div className={showVideoStage ? 'relative aspect-video w-full shrink-0 overflow-hidden bg-black' : 'h-px w-px overflow-hidden'}>
        <iframe
          ref={ref}
          key={frameKey}
          title={showVideoStage ? `YouTube video: ${s.trackTitle || s.playlist?.title || 'Player'}` : `Background YouTube audio: ${s.playlist?.title || 'Prewarmed'}`}
          src={buildYtAudioEmbedUrl(s.embedListId, s.useRelay, autoplay, s.fallbackRelay, s.embedKind, s.privacyEmbed)}
          width={showVideoStage && stageRect ? stageRect.width : 240}
          height={showVideoStage && stageRect ? Math.max(120, Math.round(stageRect.width * 9 / 16)) : 160}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          tabIndex={-1}
          referrerPolicy="strict-origin-when-cross-origin"
          onLoad={() => ytMusic.initBridge()}
          className={showVideoStage ? 'pointer-events-none block h-full w-full select-none border-0' : 'pointer-events-none h-[160px] w-[240px] select-none border-0'}
        />
      </div>
      {showVideoStage && (
        <div
          data-testid="yt-app-controls"
          data-yt-controls="app-owned"
          className="flex h-[88px] shrink-0 flex-col justify-center border-t border-white/15 bg-[linear-gradient(to_top,rgba(4,8,18,.98),rgba(8,14,28,.96))] px-2.5 py-1.5"
        >
          <div className="mb-1 flex items-center gap-2">
            <input
              type="range"
              min={0}
              max={Math.max(1, Math.floor(s.duration))}
              step={1}
              value={Math.min(Math.max(0, Math.floor(s.currentTime)), Math.max(1, Math.floor(s.duration)))}
              onChange={e => ytMusic.seekTo(Number(e.target.value))}
              aria-label="NOVA player: Seek"
              disabled={!(s.duration > 0 && s.duration <= 36000)}
              className="h-1.5 w-full accent-[var(--accent)]"
            />
            <span className="shrink-0 text-[9px] font-semibold tabular text-white/80">
              {fmtClock(s.currentTime)}{s.duration > 0 && s.duration <= 36000 ? ` / ${fmtClock(s.duration)}` : ''}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => ytMusic.toggleShuffle()}
              aria-label={`NOVA player: Shuffle ${s.shuffle ? 'on' : 'off'}`}
              aria-pressed={s.shuffle}
              className={s.shuffle ? 'grid h-8 w-8 place-items-center rounded-lg text-[var(--accent-2)]' : 'grid h-8 w-8 place-items-center rounded-lg text-white/65'}
            >
              <Shuffle size={13} />
            </button>
            <button type="button" onClick={() => ytMusic.prev()} aria-label="NOVA player: Previous track" className="grid h-8 w-8 place-items-center rounded-lg text-white/85">
              <SkipBack size={14} />
            </button>
            <button
              type="button"
              onClick={() => ytMusic.toggle()}
              aria-label={s.playing ? 'NOVA player: Pause' : 'NOVA player: Play'}
              className="grad grid h-9 w-9 shrink-0 place-items-center rounded-full text-white shadow-lg"
            >
              {s.playing ? <Pause size={15} /> : <Play size={15} className="ml-0.5" />}
            </button>
            <button type="button" onClick={() => ytMusic.next()} aria-label="NOVA player: Next track" className="grid h-8 w-8 place-items-center rounded-lg text-white/85">
              <SkipForward size={14} />
            </button>
            <button
              type="button"
              onClick={() => ytMusic.cycleRepeat()}
              aria-label={`NOVA player: Repeat ${s.repeat}`}
              className="grid h-8 w-8 place-items-center rounded-lg text-[var(--accent-2)]"
            >
              {s.repeat === 'one' ? <Repeat1 size={13} /> : <Repeat size={13} />}
            </button>
            <span className="ml-auto flex items-center gap-1">
              <button
                type="button"
                onClick={() => ytMusic.setVolume(s.volume > 0 ? 0 : 80)}
                aria-label={s.volume > 0 ? 'NOVA player: Mute' : 'NOVA player: Unmute'}
                className="grid h-8 w-7 place-items-center rounded-lg text-white/80"
              >
                {s.volume > 0 ? <Volume2 size={13} /> : <VolumeX size={13} />}
              </button>
              <input
                type="range"
                min={0}
                max={100}
                value={s.volume}
                onChange={e => ytMusic.setVolume(Number(e.target.value))}
                aria-label="NOVA player: Volume"
                className="h-1.5 w-12 accent-[var(--accent)]"
              />
              <button type="button" onClick={() => ytMusic.stop()} aria-label="NOVA player: Stop" className="grid h-8 w-7 place-items-center rounded-lg text-white/70">
                <Square size={11} />
              </button>
            </span>
          </div>
          <p className="mt-0.5 flex items-center justify-between gap-2 text-[8px] leading-none text-white/60">
            <span className="font-bold uppercase tracking-wide text-[var(--accent-2)]">NOVA controls</span>
            <span>Override YouTube buttons</span>
          </p>
        </div>
      )}
    </div>
  );
}

export function YtMusicMiniBar({ onOpen, hidden }: { onOpen: () => void; hidden: boolean }) {
  const s = useYtMusicState();
  if (!s.playlist || hidden) return null;
  const isLive = s.duration > 36000;
  const pct = !isLive && s.duration > 0 ? Math.min(100, (s.currentTime / s.duration) * 100) : 0;
  const vid = s.currentVideoId || (s.embedKind === 'video' ? s.embedListId : '');
  const subText = s.error
    ? 'Embed blocked · tap to open'
    : !s.online
      ? 'Offline · reconnect for stream'
      : `Audio-only${isLive ? ' · Live' : s.duration > 0 ? ` · ${fmtClock(s.currentTime)}/${fmtClock(s.duration)}` : ''} · ${s.playlist.title}${s.trackCount > 1 ? ` (${s.playlistIndex + 1}/${s.trackCount})` : ''}`;

  return (
    <div className="fixed bottom-[72px] left-1/2 z-40 w-full max-w-[430px] -translate-x-1/2 px-3 pb-1" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <div className="bento anim-pop overflow-hidden border-[var(--accent-2)]/40 bg-[color-mix(in_srgb,var(--bg)_95%,var(--accent)_5%)] shadow-2xl backdrop-blur-xl">
        {pct > 0 && <div className="h-[2.5px] w-full bg-white/5"><div className="grad h-full transition-[width]" style={{ width: `${pct}%` }} /></div>}
        <div className="flex items-center gap-1.5 px-2 py-1.5">
          <button onClick={onOpen} aria-label="Show stream artwork" className="relative h-9 w-11 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-[#0b1024]">
            {vid ? (
              <img src={`https://i.ytimg.com/vi/${encodeURIComponent(vid)}/mqdefault.jpg`} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="grad grid h-full w-full place-items-center text-white"><Radio size={14} /></div>
            )}
          </button>
          <button onClick={onOpen} className="min-w-0 flex-1 text-left" aria-label="Open YouTube Music playlists">
            <div className="flex items-center gap-1.5 truncate text-[11px] font-semibold">
              <Radio size={10} className="shrink-0 text-[var(--accent-2)]" />
              <span className="truncate">{s.trackTitle || s.playlist.title}</span>
            </div>
            <div className={s.error ? 'truncate text-[9px] text-[var(--warn)]' : 'truncate text-[9px] text-[var(--muted)]'}>
              {subText}
            </div>
          </button>
          <button onClick={() => ytMusic.prev()} aria-label="Previous YouTube track" className="grid h-9 w-7 place-items-center"><SkipBack size={14} /></button>
          <button onClick={() => ytMusic.toggle()} aria-label={s.playing ? 'Pause YouTube audio' : 'Play YouTube audio'} className="grad grid h-9 w-9 shrink-0 place-items-center rounded-full text-white">
            {s.playing ? <Pause size={14} /> : <Play size={14} className="ml-0.5" />}
          </button>
          <button onClick={() => ytMusic.next()} aria-label="Next YouTube track" className="grid h-9 w-7 place-items-center"><SkipForward size={14} /></button>
          <button onClick={() => ytMusic.stop()} aria-label="Stop YouTube audio" className="grid h-9 w-7 place-items-center text-[var(--muted)]"><X size={14} /></button>
        </div>
      </div>
    </div>
  );
}
