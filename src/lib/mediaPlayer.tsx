import { createStore, get, set, del, clear } from 'idb-keyval';
import { Pause, Play, RotateCcw, SkipBack, SkipForward, X, Video } from 'lucide-react';
import { useEffect, useState } from 'react';
import { lsGet, lsRemove, lsSet } from './storage';
import { uid, fmtClock, toast } from './utils';

export type TrackCategory = 'song' | 'other';
export interface TrackMeta { id: string; name: string; kind: 'audio' | 'video'; category?: TrackCategory; mime: string; size: number; added: string }
const store = createStore('nova_media_db', 'files');

const OTHER_MEDIA_PATTERN = /\b(movie|film|cinema|series|season|episode|ep\s*\d+|lecture|class|lesson|chapter|podcast|audiobook|course|sermon|khutbah|tilawat|quran|surah|naat|documentary|webinar|tutorial|seminar|part\s*\d+|speech|interview|trailer)\b/i;

export function inferTrackCategory(fileOrName: string | File, kind: 'audio' | 'video'): TrackCategory {
  if (kind === 'video') return 'other';
  const name = typeof fileOrName === 'string' ? fileOrName : fileOrName.name;
  return OTHER_MEDIA_PATTERN.test(name.replace(/[._-]+/g, ' ')) ? 'other' : 'song';
}

export function resolveTrackCategory(track: Pick<TrackMeta, 'kind' | 'name' | 'category'> | null | undefined): TrackCategory {
  if (!track) return 'song';
  if (track.category === 'song' || track.category === 'other') return track.category;
  return inferTrackCategory(track.name, track.kind);
}

export const getTracks = () => lsGet<TrackMeta[]>('nova_media_meta', []);

export const AUDIO_EXTS = ['.mp3', '.m4a', '.wav', '.flac', '.ogg', '.opus', '.aac', '.wma'];
export const VIDEO_EXTS = ['.mp4', '.webm', '.mkv', '.mov', '.avi', '.m4v', '.3gp'];

export function inferMediaKind(file: File): 'audio' | 'video' | null {
  if (file.type.startsWith('video/')) return 'video';
  if (file.type.startsWith('audio/')) return 'audio';
  const low = file.name.toLowerCase();
  if (VIDEO_EXTS.some(ext => low.endsWith(ext))) return 'video';
  if (AUDIO_EXTS.some(ext => low.endsWith(ext))) return 'audio';
  return null;
}

export function matchesMediaExtension(file: File, extFilter: string): boolean {
  const kind = inferMediaKind(file);
  if (!kind) return false;
  const f = extFilter.trim().toLowerCase();
  if (!f || f === 'all-media') return true;
  if (f === 'all-audio') return kind === 'audio';
  if (f === 'all-video') return kind === 'video';
  const normalized = f.startsWith('.') ? f : `.${f}`;
  return file.name.toLowerCase().endsWith(normalized);
}

export async function addMediaFiles(files: FileList | File[], extFilter = 'all-media', categoryChoice: 'auto' | TrackCategory = 'auto'): Promise<{ added: number; scanned: number }> {
  const arr = Array.from(files);
  let added = 0;
  for (const f of arr) {
    if (!matchesMediaExtension(f, extFilter)) continue;
    const kind = inferMediaKind(f);
    if (!kind) continue;
    const category: TrackCategory = categoryChoice === 'auto' ? inferTrackCategory(f, kind) : categoryChoice;
    const id = uid();
    await set(id, f, store);
    const meta = getTracks();
    meta.push({ id, name: f.name.replace(/\.[^.]+$/, ''), kind, category, mime: f.type || (kind === 'video' ? 'video/mp4' : 'audio/mpeg'), size: f.size, added: new Date().toISOString() });
    lsSet('nova_media_meta', meta);
    added++;
  }
  if (added) emit();
  return { added, scanned: arr.length };
}

/** Saves an in-app downloaded Blob directly into IndexedDB and adds it to Media Player library. */
export async function addMediaBlobToLibrary(blob: Blob, filename: string, forceKind?: 'audio' | 'video', categoryChoice: 'auto' | TrackCategory = 'auto'): Promise<TrackMeta> {
  const cleanName = filename.replace(/[\\/:*?"<>|]+/g, ' ').trim() || 'NOVA Downloaded Media';
  const kind: 'audio' | 'video' = forceKind ?? (blob.type.startsWith('video/') || /\.(mp4|webm|mkv|mov)$/i.test(cleanName) ? 'video' : 'audio');
  const category: TrackCategory = categoryChoice === 'auto' ? inferTrackCategory(cleanName, kind) : categoryChoice;
  const file = new File([blob], cleanName, { type: blob.type || (kind === 'video' ? 'video/mp4' : 'audio/mpeg') });
  const id = uid();
  await set(id, file, store);
  const track: TrackMeta = {
    id,
    name: cleanName.replace(/\.[^.]+$/, ''),
    kind,
    category,
    mime: file.type,
    size: file.size,
    added: new Date().toISOString(),
  };
  const meta = getTracks();
  meta.unshift(track);
  lsSet('nova_media_meta', meta);
  emit();
  return track;
}

export async function scanDirectoryHandle(extFilter: string): Promise<{ supported: boolean; added: number; scanned: number; cancelled?: boolean }> {
  const picker = (window as unknown as { showDirectoryPicker?: () => Promise<FileSystemDirectoryHandle> }).showDirectoryPicker;
  if (!picker) return { supported: false, added: 0, scanned: 0 };
  try {
    const root = await picker();
    const collected: File[] = [];
    let scanned = 0;
    const walk = async (dir: FileSystemDirectoryHandle, depth: number) => {
      if (depth > 8 || scanned >= 4000) return;
      const iter = (dir as unknown as { values: () => AsyncIterable<FileSystemHandle> }).values();
      for await (const handle of iter) {
        if (scanned >= 4000) break;
        if (handle.kind === 'directory') {
          await walk(handle as FileSystemDirectoryHandle, depth + 1);
        } else if (handle.kind === 'file') {
          scanned++;
          const file = await (handle as FileSystemFileHandle).getFile();
          if (matchesMediaExtension(file, extFilter)) collected.push(file);
        }
      }
    };
    await walk(root, 0);
    const { added } = await addMediaFiles(collected, extFilter);
    return { supported: true, added, scanned };
  } catch (e) {
    if (e instanceof DOMException && e.name === 'AbortError') return { supported: true, added: 0, scanned: 0, cancelled: true };
    return { supported: true, added: 0, scanned: 0 };
  }
}

/** Scans Documents/NOVA via Capacitor Filesystem plugin inside native Android APKs. */
export async function scanApkMediaDirectory(extFilter: string): Promise<{ supported: boolean; added: number; scanned: number }> {
  if (typeof window === 'undefined') return { supported: false, added: 0, scanned: 0 };
  const fsPlugin = (window as unknown as {
    Capacitor?: {
      Plugins?: {
        Filesystem?: {
          readdir?: (o: { path: string; directory?: string }) => Promise<{ files?: Array<string | { name: string }> }>;
          readFile?: (o: { path: string; directory?: string }) => Promise<{ data?: string }>;
        };
      };
    };
  }).Capacitor?.Plugins?.Filesystem;
  if (!fsPlugin?.readdir || !fsPlugin?.readFile) return { supported: false, added: 0, scanned: 0 };
  try {
    const imported: File[] = [];
    let scanned = 0;
    for (const directory of ['DOCUMENTS', 'DOWNLOADS', 'EXTERNAL_STORAGE']) {
      for (const basePath of ['NOVA', 'Music', 'Download', '']) {
        const res = await fsPlugin.readdir({ path: basePath, directory }).catch(() => null);
        if (!res?.files?.length) continue;
        for (const item of res.files.slice(0, 200)) {
          const name = typeof item === 'string' ? item : item?.name;
          if (!name || !/\.(mp3|m4a|wav|aac|ogg|opus|flac|mp4|webm|mkv|mov)$/i.test(name)) continue;
          scanned++;
          const synthetic = new File([], name, { type: /\.(mp4|webm|mkv|mov)$/i.test(name) ? 'video/mp4' : 'audio/mpeg' });
          if (!matchesMediaExtension(synthetic, extFilter)) continue;
          const rel = basePath ? `${basePath}/${name}` : name;
          const raw = await fsPlugin.readFile({ path: rel, directory }).catch(() => null);
          if (!raw?.data || typeof raw.data !== 'string') continue;
          const bin = atob(raw.data);
          const arr = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
          imported.push(new File([arr], name, { type: synthetic.type }));
        }
        if (imported.length > 0) break;
      }
      if (imported.length > 0) break;
    }
    const { added } = await addMediaFiles(imported, extFilter);
    return { supported: true, added, scanned };
  } catch {
    return { supported: true, added: 0, scanned: 0 };
  }
}
export async function wipeMedia() {
  engine.stop();
  await clear(store).catch(() => undefined);
  lsSet('nova_media_meta', []);
  lsSet('nova_media_positions', {});
  lsRemove('nova_media_last_track');
}

interface LastPlayedTrack { id: string; time: number; duration: number; rate: number }
function saveLastTrack(state: LastPlayedTrack | null): void {
  if (!state) { lsRemove('nova_media_last_track'); return; }
  lsSet('nova_media_last_track', state);
}

const getPositions = (): Record<string, number> => lsGet<Record<string, number>>('nova_media_positions', {});
export function savePosition(id: string, pos: number, dur: number): void {
  if (!id) return;
  const track = getTracks().find(t => t.id === id);
  const all = getPositions();
  // "Start where you left" applies to movies, lectures, podcasts & other long-form media — never songs.
  if (resolveTrackCategory(track) !== 'other') {
    if (id in all) { delete all[id]; lsSet('nova_media_positions', all); }
    return;
  }
  if (!Number.isFinite(pos) || pos < 3 || (dur > 0 && dur - pos < 4)) {
    if (id in all) { delete all[id]; lsSet('nova_media_positions', all); }
    return;
  }
  all[id] = Math.round(pos);
  lsSet('nova_media_positions', all);
}
export function getSavedPosition(id: string): number {
  const track = getTracks().find(t => t.id === id);
  if (resolveTrackCategory(track) !== 'other') return 0;
  return getPositions()[id] ?? 0;
}
export function setTrackCategory(id: string, category: TrackCategory): void {
  const list = getTracks();
  let changed = false;
  const next = list.map(t => {
    if (t.id !== id) return t;
    changed = true;
    return { ...t, category };
  });
  if (!changed) return;
  lsSet('nova_media_meta', next);
  if (category === 'song') {
    const all = getPositions();
    if (id in all) { delete all[id]; lsSet('nova_media_positions', all); }
    const savedLast = lsGet<LastPlayedTrack | null>('nova_media_last_track', null);
    if (savedLast?.id === id && savedLast.time > 0) saveLastTrack({ ...savedLast, time: 0 });
  }
  emit();
}
export async function removeTrack(id: string) {
  if (engine.currentId === id) engine.stop();
  const savedLast = lsGet<LastPlayedTrack | null>('nova_media_last_track', null);
  if (savedLast?.id === id) saveLastTrack(null);
  await del(id, store).catch(() => undefined);
  lsSet('nova_media_meta', getTracks().filter(t => t.id !== id));
  emit();
}
export function moveTrack(id: string, delta: -1 | 1): void {
  const list = [...getTracks()];
  const idx = list.findIndex(t => t.id === id);
  const target = idx + delta;
  if (idx < 0 || target < 0 || target >= list.length) return;
  [list[idx], list[target]] = [list[target], list[idx]];
  lsSet('nova_media_meta', list);
  emit();
}
export function reorderTrack(fromIndex: number, toIndex: number): void {
  const list = [...getTracks()];
  if (fromIndex < 0 || toIndex < 0 || fromIndex >= list.length || toIndex >= list.length || fromIndex === toIndex) return;
  const [moved] = list.splice(fromIndex, 1);
  list.splice(toIndex, 0, moved);
  lsSet('nova_media_meta', list);
  emit();
}
export function sortTracks(by: 'name' | 'newest' | 'oldest'): void {
  const list = [...getTracks()];
  list.sort((a, b) =>
    by === 'name'
      ? a.name.localeCompare(b.name)
      : by === 'newest'
        ? b.added.localeCompare(a.added)
        : a.added.localeCompare(b.added),
  );
  lsSet('nova_media_meta', list);
  emit();
}

export interface MediaSnapshot {
  track: TrackMeta | null; playing: boolean; time: number; duration: number;
  rate: number; shuffle: boolean; repeat: 'off' | 'all' | 'one'; sleepAt: number | null;
  loopA: number | null; loopB: number | null;
}

type Repeat = 'off' | 'all' | 'one';
const RATES = [1, 1.25, 1.5, 1.75, 2, 0.75];

const NOVA_ARTWORK_URL = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8b5cf6"/><stop offset="1" stop-color="#22d3ee"/></linearGradient></defs><rect width="128" height="128" rx="28" fill="#07090e"/><circle cx="64" cy="64" r="44" fill="url(#g)" opacity="0.22"/><text x="64" y="80" text-anchor="middle" font-size="56" font-family="sans-serif" fill="#22d3ee">✦</text></svg>',
)}`;

export interface NotificationMediaOptions {
  playing: boolean;
  title: string;
  subtitle?: string;
  kind: 'audio' | 'video';
  position?: number;
  duration?: number;
  rate?: number;
  onPlay?: () => void;
  onPause?: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  onSeek?: (t: number) => void;
  onStop?: () => void;
}

/** Registers MediaSession hardware/notification-shade playback controls and native bridge hooks for active audio or video. */
export function syncMediaSessionControls(opts: NotificationMediaOptions): void {
  const { playing, title, subtitle = 'NOVA Offline Player', kind, position = 0, duration = 0, rate = 1 } = opts;
  try {
    if ('mediaSession' in navigator) {
      const ms = navigator.mediaSession;
      if (typeof MediaMetadata !== 'undefined') {
        ms.metadata = new MediaMetadata({
          title,
          artist: subtitle,
          album: kind === 'video' ? 'NOVA Video Player' : 'NOVA Audio Player',
          artwork: [{ src: NOVA_ARTWORK_URL, sizes: '128x128', type: 'image/svg+xml' }],
        });
      }
      ms.playbackState = playing ? 'playing' : 'paused';
      const tryHandler = (action: MediaSessionAction, fn: MediaSessionActionHandler | null) => {
        try { ms.setActionHandler(action, fn); } catch { /* unsupported action in WebView */ }
      };
      tryHandler('play', () => opts.onPlay?.());
      tryHandler('pause', () => opts.onPause?.());
      tryHandler('previoustrack', opts.onPrev ? () => opts.onPrev?.() : null);
      tryHandler('nexttrack', opts.onNext ? () => opts.onNext?.() : null);
      tryHandler('stop', () => opts.onStop?.());
      tryHandler('seekbackward', opts.onSeek ? d => opts.onSeek!(Math.max(0, position - (d.seekOffset ?? 10))) : null);
      tryHandler('seekforward', opts.onSeek ? d => opts.onSeek!(Math.min(duration || position + 10, position + (d.seekOffset ?? 10))) : null);
      tryHandler('seekto', opts.onSeek ? d => { if (typeof d.seekTime === 'number') opts.onSeek!(d.seekTime); } : null);

      if (typeof ms.setPositionState === 'function' && Number.isFinite(duration) && duration > 0) {
        try {
          ms.setPositionState({
            duration,
            playbackRate: rate || 1,
            position: Math.min(duration, Math.max(0, Number.isFinite(position) ? position : 0)),
          });
        } catch { /* ignore out-of-range transients */ }
      }
    }
  } catch { /* MediaSession unavailable */ }

  // Native Android / AppMint bridge hook if running inside APK wrapper
  try {
    const w = window as unknown as {
      AppMint?: { mediaNotification?: (p: unknown) => void };
      Android?: { showMediaNotification?: (json: string) => void };
      NovaMediaBridge?: { updateNotification?: (p: unknown) => void };
    };
    const payload = { state: playing ? 'playing' : 'paused', title, subtitle, kind, position, duration };
    w.AppMint?.mediaNotification?.(payload);
    w.NovaMediaBridge?.updateNotification?.(payload);
    w.Android?.showMediaNotification?.(JSON.stringify(payload));
  } catch { /* bridge optional */ }
}

export function clearMediaSessionControls(): void {
  try {
    if ('mediaSession' in navigator) {
      navigator.mediaSession.playbackState = 'none';
      navigator.mediaSession.metadata = null;
      for (const a of ['play', 'pause', 'previoustrack', 'nexttrack', 'seekbackward', 'seekforward', 'seekto', 'stop'] as MediaSessionAction[]) {
        try { navigator.mediaSession.setActionHandler(a, null); } catch { /* ignore */ }
      }
    }
  } catch { /* ignore */ }
  try {
    const w = window as unknown as {
      AppMint?: { mediaNotification?: (p: unknown) => void };
      Android?: { clearMediaNotification?: () => void };
      NovaMediaBridge?: { updateNotification?: (p: unknown) => void };
    };
    w.AppMint?.mediaNotification?.({ state: 'stopped' });
    w.NovaMediaBridge?.updateNotification?.({ state: 'stopped' });
    w.Android?.clearMediaNotification?.();
  } catch { /* ignore */ }
}

class MediaEngine {
  el: HTMLAudioElement | HTMLVideoElement | null = null;
  url: string | null = null;
  currentId: string | null = null;
  playing = false;
  rate = 1;
  shuffle = false;
  repeat: Repeat = 'off';
  sleepAt: number | null = null;
  loopA: number | null = null;
  loopB: number | null = null;
  videoHost: HTMLElement | null = null;
  time = 0; duration = 0;
  private sleepTimer: number | null = null;
  private lastPositionSync = 0;
  private lastPosPersist = 0;

  constructor() {
    this.restoreLastTrack();
    if (typeof window !== 'undefined') {
      window.addEventListener('nova:yt-audio-play', () => {
        if (this.el && !this.el.paused) this.el.pause();
      });
    }
  }

  /** Restores the previously active track metadata into paused floating controls across reloads. */
  restoreLastTrack() {
    const saved = lsGet<LastPlayedTrack | null>('nova_media_last_track', null);
    if (!saved?.id) return;
    const track = getTracks().find(t => t.id === saved.id);
    if (!track) { saveLastTrack(null); return; }
    const keepResume = resolveTrackCategory(track) === 'other';
    this.currentId = saved.id;
    this.time = keepResume ? (Number.isFinite(saved.time) ? Math.max(0, saved.time) : getSavedPosition(saved.id)) : 0;
    this.duration = Number.isFinite(saved.duration) ? Math.max(0, saved.duration) : 0;
    this.rate = RATES.includes(saved.rate) ? saved.rate : 1;
    this.playing = false;
  }

  private persistLastTrack(force = false) {
    if (!this.currentId) return;
    const now = Date.now();
    if (!force && now - this.lastPosPersist < 2500) return;
    this.lastPosPersist = now;
    const track = getTracks().find(t => t.id === this.currentId);
    const keepResume = resolveTrackCategory(track) === 'other';
    saveLastTrack({ id: this.currentId, time: keepResume ? this.time : 0, duration: this.duration, rate: this.rate });
  }

  private syncNotification(force = false) {
    const meta = getTracks().find(t => t.id === this.currentId);
    if (!meta) return;
    const now = Date.now();
    if (!force && now - this.lastPositionSync < 900) return;
    this.lastPositionSync = now;
    syncMediaSessionControls({
      playing: this.playing,
      title: meta.name,
      subtitle: `${meta.kind === 'video' ? 'Video' : 'Audio'} · NOVA Media Player`,
      kind: meta.kind,
      position: this.time,
      duration: this.duration,
      rate: this.rate,
      onPlay: () => { if (this.el?.paused) void this.el.play(); },
      onPause: () => { this.el?.pause(); },
      onPrev: () => this.prev(),
      onNext: () => this.next(),
      onSeek: (t) => this.seek(t),
      onStop: () => this.stop(),
    });
  }

  /** Forcefully unload the previous element — two tracks can never overlap. */
  private unload() {
    if (this.el) {
      try {
        this.el.pause();
        this.el.removeAttribute('src');
        this.el.load();
        this.el.remove();
      } catch { /* already gone */ }
      this.el = null;
    }
    if (this.url) { URL.revokeObjectURL(this.url); this.url = null; }
  }

  async play(id: string) {
    const meta = getTracks().find(t => t.id === id);
    if (!meta) return;
    if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('nova:local-media-play'));
    const blob = await get<Blob>(id, store);
    if (!blob) { toast('File missing', { body: 'This track’s media could not be found in local storage.' }); return; }
    this.unload();
    this.currentId = id;
    this.loopA = null;
    this.loopB = null;
    this.persistLastTrack(true);
    this.url = URL.createObjectURL(blob);
    const el = meta.kind === 'video' ? document.createElement('video') : new Audio();
    el.src = this.url;
    el.playbackRate = this.rate;
    (el as HTMLVideoElement).playsInline = true;
    el.addEventListener('timeupdate', () => {
      this.time = el.currentTime;
      this.duration = el.duration || 0;
      if (this.loopA !== null && this.loopB !== null && this.loopB > this.loopA + 0.5 && el.currentTime >= this.loopB) {
        el.currentTime = this.loopA;
        this.time = this.loopA;
      }
      if (Date.now() - this.lastPosPersist > 3000) {
        savePosition(id, el.currentTime, this.duration);
        this.persistLastTrack(true);
      }
      this.checkSleep();
      this.syncNotification(false);
      emit();
    });
    el.addEventListener('ended', () => {
      savePosition(id, 0, this.duration);
      this.onEnded();
    });
    el.addEventListener('play', () => { this.playing = true; this.persistLastTrack(true); this.syncNotification(true); emit(); });
    el.addEventListener('pause', () => {
      this.playing = false;
      savePosition(id, el.currentTime, el.duration || 0);
      this.persistLastTrack(true);
      this.syncNotification(true);
      emit();
    });
    el.addEventListener('loadedmetadata', () => {
      this.duration = el.duration || 0;
      const savedPos = getSavedPosition(id);
      if (savedPos > 3 && savedPos < this.duration - 4) {
        el.currentTime = savedPos;
        this.time = savedPos;
      }
      this.syncNotification(true);
      emit();
    });
    if (meta.kind === 'video') {
      el.style.width = '100%'; el.style.borderRadius = '12px'; el.style.maxHeight = '240px'; el.style.background = '#000';
      this.attachVideo();
    }
    this.el = el;
    try { await el.play(); } catch { this.playing = false; }
    this.syncNotification(true);
    emit();
  }
  attachVideo() {
    if (this.el instanceof HTMLVideoElement && this.videoHost) {
      this.videoHost.innerHTML = '';
      this.videoHost.appendChild(this.el);
    }
  }
  private onEnded() {
    if (this.repeat === 'one' && this.currentId) { void this.play(this.currentId); return; }
    this.next(true);
  }
  next(auto = false) {
    const list = getTracks();
    if (!list.length) return;
    const idx = list.findIndex(t => t.id === this.currentId);
    let nextIdx: number;
    if (this.shuffle && list.length > 1) {
      do { nextIdx = Math.floor(Math.random() * list.length); } while (nextIdx === idx);
    } else nextIdx = idx + 1;
    if (nextIdx >= list.length) {
      if (this.repeat === 'all' || !auto) nextIdx = 0;
      else { this.playing = false; emit(); return; }
    }
    void this.play(list[nextIdx].id);
  }
  prev() {
    const list = getTracks();
    if (!list.length) return;
    if (this.el && this.el.currentTime > 3) { this.el.currentTime = 0; return; }
    const idx = list.findIndex(t => t.id === this.currentId);
    void this.play(list[(idx - 1 + list.length) % list.length].id);
  }
  toggle() {
    if (!this.el) {
      const list = getTracks();
      const targetId = this.currentId && list.some(t => t.id === this.currentId) ? this.currentId : list[0]?.id;
      if (targetId) void this.play(targetId);
      return;
    }
    if (this.el.paused) void this.el.play(); else this.el.pause();
  }
  seek(t: number) {
    const clamped = Math.max(0, this.duration ? Math.min(this.duration, t) : t);
    if (this.el) { this.el.currentTime = clamped; }
    this.time = clamped;
    if (this.currentId) {
      savePosition(this.currentId, clamped, this.duration);
      this.persistLastTrack(true);
    }
    emit();
  }
  skipBy(deltaSec: number) { this.seek((this.el?.currentTime ?? this.time) + deltaSec); }
  setLoopA() {
    this.loopA = Math.max(0, this.el?.currentTime ?? this.time);
    if (this.loopB !== null && this.loopB <= this.loopA + 0.5) this.loopB = null;
    emit();
  }
  setLoopB() {
    const t = Math.max(0, this.el?.currentTime ?? this.time);
    if (this.loopA === null || t <= this.loopA + 0.5) {
      this.loopA = Math.max(0, t - 5);
    }
    this.loopB = t;
    emit();
  }
  clearLoop() { this.loopA = null; this.loopB = null; emit(); }
  cycleRate() {
    this.rate = RATES[(RATES.indexOf(this.rate) + 1) % RATES.length];
    if (this.el) this.el.playbackRate = this.rate;
    emit();
  }
  toggleShuffle() { this.shuffle = !this.shuffle; emit(); }
  cycleRepeat() { this.repeat = this.repeat === 'off' ? 'all' : this.repeat === 'all' ? 'one' : 'off'; emit(); }
  setSleep(minutes: number | null) {
    this.sleepAt = minutes ? Date.now() + minutes * 60000 : null;
    if (this.sleepTimer) { clearInterval(this.sleepTimer); this.sleepTimer = null; }
    if (this.sleepAt) this.sleepTimer = window.setInterval(() => this.checkSleep(), 5000);
    emit();
  }
  private checkSleep() {
    if (this.sleepAt && Date.now() >= this.sleepAt) {
      this.setSleep(null);
      this.el?.pause();
      toast('Sleep timer', { body: 'Media paused. Rest well.' });
    }
  }
  stop() {
    this.unload();
    this.currentId = null; this.playing = false; this.time = 0; this.duration = 0;
    saveLastTrack(null);
    clearMediaSessionControls();
    emit();
  }
  snapshot(): MediaSnapshot {
    return {
      track: getTracks().find(t => t.id === this.currentId) ?? null,
      playing: this.playing, time: this.time, duration: this.duration,
      rate: this.rate, shuffle: this.shuffle, repeat: this.repeat, sleepAt: this.sleepAt,
      loopA: this.loopA, loopB: this.loopB,
    };
  }
}
export const engine = new MediaEngine();
function emit() { window.dispatchEvent(new CustomEvent('nova:media', { detail: engine.snapshot() })); }

export function useMediaState(): MediaSnapshot {
  const [snap, setSnap] = useState<MediaSnapshot>(() => engine.snapshot());
  useEffect(() => {
    const fn = (e: Event) => setSnap((e as CustomEvent<MediaSnapshot>).detail);
    window.addEventListener('nova:media', fn);
    window.addEventListener('nova:ls', fn2);
    function fn2(e: Event) { if ((e as CustomEvent).detail === 'nova_media_meta') setSnap(engine.snapshot()); }
    return () => { window.removeEventListener('nova:media', fn); window.removeEventListener('nova:ls', fn2); };
  }, []);
  return snap;
}

/** Floating mini-player rendered above the bottom nav — remembers what was playing across restarts. */
export function MiniPlayer({ onOpen, hidden }: { onOpen: () => void; hidden: boolean }) {
  const s = useMediaState();
  if (!s.track || hidden) return null;
  const pct = s.duration ? (s.time / s.duration) * 100 : 0;
  return (
    <div className="fixed bottom-[72px] left-1/2 z-40 w-full max-w-[430px] -translate-x-1/2 px-3 pb-1" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <div className="bento anim-pop overflow-hidden shadow-2xl">
        <div className="h-[2px] w-full bg-white/5"><div className="grad h-full transition-[width]" style={{ width: `${pct}%` }} /></div>
        <div className="flex items-center gap-1 px-2.5 py-1.5">
          <button onClick={onOpen} className="min-w-0 flex-1 text-left" aria-label="Open media player">
            <div className="truncate text-[11px] font-semibold">{s.track.name}</div>
            <div className="text-[9px] text-[var(--muted)] tabular">
              {!s.playing && !engine.el ? (resolveTrackCategory(s.track) === 'other' && s.time > 0 ? 'Resume · ' : 'Saved · ') : ''}{fmtClock(s.time)}{s.duration ? ` / ${fmtClock(s.duration)}` : ''}{s.rate !== 1 ? ` · ${s.rate}×` : ''}
            </div>
          </button>
          <button onClick={() => engine.skipBy(-10)} aria-label="Rewind 10 seconds" className="grid h-9 w-8 place-items-center rounded-lg text-[var(--muted)] hover:text-white"><RotateCcw size={14} /></button>
          <button onClick={() => engine.prev()} aria-label="Previous track" className="grid h-9 w-8 place-items-center rounded-lg text-[var(--muted)] hover:text-white"><SkipBack size={15} /></button>
          <button onClick={() => engine.toggle()} aria-label={s.playing ? 'Pause' : 'Play'} className="grad grid h-10 w-10 place-items-center rounded-full text-white shadow-lg">
            {s.playing ? <Pause size={16} /> : <Play size={16} className="ml-0.5" />}
          </button>
          <button onClick={() => engine.next()} aria-label="Next track" className="grid h-9 w-8 place-items-center rounded-lg text-[var(--muted)] hover:text-white"><SkipForward size={15} /></button>
          <button onClick={() => engine.cycleRate()} aria-label="Playback speed" className="h-9 min-w-7 rounded-lg px-1 text-[10px] font-bold text-[var(--accent-2)]">{s.rate}×</button>
          {s.track.kind === 'video' && (
            <button onClick={onOpen} aria-label="Show video" className="grid h-9 w-7 place-items-center text-[var(--muted)]"><Video size={14} /></button>
          )}
          <button onClick={() => engine.stop()} aria-label="Close player" className="grid h-9 w-7 place-items-center text-[var(--muted)] hover:text-[var(--bad)]"><X size={15} /></button>
        </div>
      </div>
    </div>
  );
}