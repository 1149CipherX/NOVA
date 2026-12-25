import { createStore, get, set, del, clear, entries } from 'idb-keyval';
import { Pause, Play, RotateCcw, SkipBack, SkipForward, X, Video, Music2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { lsGet, lsRemove, lsSet } from './storage';
import { brandText, getAppTitle } from './brand';
import { uid, fmtClock, toast } from './utils';
import { isRecentExternalNavIntent } from './androidBridge';
import { dismissPostedNotifications } from './notifications';
import {
  buildMediaFingerprint,
  chooseMediaPlaceholder,
  hashMediaBlob,
  sanitizeMediaPlaceholders,
  type MediaPlaceholderRecord,
} from './mediaPlaceholders';

export type TrackCategory = 'song' | 'other';
export interface TrackMeta {
  id: string;
  name: string;
  kind: 'audio' | 'video';
  category?: TrackCategory;
  playlist?: string;
  duration?: number;
  thumbFailed?: boolean;
  mime: string;
  size: number;
  added: string;
  /** Original file name (with extension) captured at import time. */
  fileName?: string;
  /** Full-content SHA-256 of the stored blob when it has been computed. */
  sha256?: string;
  sha256Scope?: 'full' | 'composite';
  /** Source `File.lastModified`, used only to reinforce a metadata match. */
  lastModified?: number;
  /** Set when the metadata survived a restore but the audio/video blob did not. */
  missingSince?: string;
}

/* ── Listening intelligence ─────────────────────────────────────────────── */
export interface MediaTrackStat {
  plays: number;
  seconds: number;
  lastPlayed?: string;
}
export interface MediaDayTrackStat {
  plays: number;
  seconds: number;
}
export interface MediaDayStat {
  plays: number;
  seconds: number;
  tracks: Record<string, MediaDayTrackStat>;
}
export interface MediaStats {
  version: 2;
  tracks: Record<string, MediaTrackStat>;
  days: Record<string, MediaDayStat>;
}
export type RecapPeriod = 'week' | 'month' | 'year';
export interface RecapTrack {
  track: TrackMeta;
  plays: number;
  seconds: number;
  lastPlayed?: string;
}
export interface RecapPlaylist {
  name: string;
  plays: number;
  seconds: number;
  tracks: number;
}
export interface RecapBucket {
  key: string;
  label: string;
  seconds: number;
  plays: number;
}
export interface MediaRecap {
  period: RecapPeriod;
  label: string;
  start: string;
  end: string;
  totalSeconds: number;
  totalPlays: number;
  uniqueTracks: number;
  activeDays: number;
  topTracks: RecapTrack[];
  topPlaylists: RecapPlaylist[];
  buckets: RecapBucket[];
  previousSeconds: number;
  changePct: number | null;
}

const MEDIA_STATS_KEY = 'nova_media_stats';
const DAY_MS = 86_400_000;
const dayStamp = (d: Date | number = new Date()): string => {
  const date = typeof d === 'number' ? new Date(d) : d;
  const p = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`;
};
const clampSeconds = (n: number): number => (Number.isFinite(n) ? Math.max(0, Math.min(3600, Math.round(n))) : 0);

function emptyStats(): MediaStats {
  return { version: 2, tracks: {}, days: {} };
}

export function getMediaStats(): MediaStats {
  const raw = lsGet<Partial<MediaStats> | null>(MEDIA_STATS_KEY, null);
  if (!raw || typeof raw !== 'object') return emptyStats();
  const tracks: Record<string, MediaTrackStat> = {};
  for (const [id, stat] of Object.entries(raw.tracks ?? {})) {
    if (!stat || typeof stat !== 'object') continue;
    tracks[id] = {
      plays: Math.max(0, Math.floor(Number(stat.plays) || 0)),
      seconds: clampSeconds(Number(stat.seconds) || 0),
      lastPlayed: typeof stat.lastPlayed === 'string' ? stat.lastPlayed : undefined,
    };
  }
  const days: Record<string, MediaDayStat> = {};
  for (const [day, stat] of Object.entries(raw.days ?? {})) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !stat || typeof stat !== 'object') continue;
    const dayTracks: Record<string, MediaDayTrackStat> = {};
    for (const [id, t] of Object.entries(stat.tracks ?? {})) {
      if (!t || typeof t !== 'object') continue;
      dayTracks[id] = { plays: Math.max(0, Math.floor(Number(t.plays) || 0)), seconds: clampSeconds(Number(t.seconds) || 0) };
    }
    days[day] = {
      plays: Math.max(0, Math.floor(Number(stat.plays) || 0)),
      seconds: clampSeconds(Number(stat.seconds) || 0),
      tracks: dayTracks,
    };
  }
  return { version: 2, tracks, days };
}

function saveMediaStats(stats: MediaStats): void {
  // Keep the dataset bounded: 400 days of history and 800 tracked files.
  const cutoff = dayStamp(Date.now() - 400 * DAY_MS);
  for (const day of Object.keys(stats.days)) if (day < cutoff) delete stats.days[day];
  const trackIds = Object.keys(stats.tracks);
  if (trackIds.length > 800) {
    trackIds
      .sort((a, b) => String(stats.tracks[b]?.lastPlayed ?? '').localeCompare(String(stats.tracks[a]?.lastPlayed ?? '')))
      .slice(800)
      .forEach(id => { delete stats.tracks[id]; });
  }
  lsSet(MEDIA_STATS_KEY, stats);
}

function ensureDay(stats: MediaStats, day: string): MediaDayStat {
  stats.days[day] ??= { plays: 0, seconds: 0, tracks: {} };
  return stats.days[day];
}

export function recordMediaPlay(trackId: string): void {
  if (!trackId) return;
  const stats = getMediaStats();
  const nowIso = new Date().toISOString();
  const day = dayStamp();
  const track = stats.tracks[trackId] ?? { plays: 0, seconds: 0 };
  track.plays += 1;
  track.lastPlayed = nowIso;
  stats.tracks[trackId] = track;
  const dayStat = ensureDay(stats, day);
  dayStat.plays += 1;
  const dayTrack = dayStat.tracks[trackId] ?? { plays: 0, seconds: 0 };
  dayTrack.plays += 1;
  dayStat.tracks[trackId] = dayTrack;
  saveMediaStats(stats);
}

export function recordMediaListening(trackId: string, seconds: number): void {
  const secs = clampSeconds(seconds);
  if (!trackId || secs <= 0) return;
  const stats = getMediaStats();
  const day = dayStamp();
  const track = stats.tracks[trackId] ?? { plays: 0, seconds: 0 };
  track.seconds = clampSeconds(track.seconds + secs);
  stats.tracks[trackId] = track;
  const dayStat = ensureDay(stats, day);
  dayStat.seconds = clampSeconds(dayStat.seconds + secs);
  const dayTrack = dayStat.tracks[trackId] ?? { plays: 0, seconds: 0 };
  dayTrack.seconds = clampSeconds(dayTrack.seconds + secs);
  dayStat.tracks[trackId] = dayTrack;
  saveMediaStats(stats);
}

export function clearMediaStats(): void {
  lsSet(MEDIA_STATS_KEY, emptyStats());
  emit();
}

export function getTrackStat(trackId: string): MediaTrackStat | undefined {
  return getMediaStats().tracks[trackId];
}

export function getMostPlayed(limit = 5): RecapTrack[] {
  const stats = getMediaStats();
  const byId = new Map(getTracks().map(t => [t.id, t] as const));
  return Object.entries(stats.tracks)
    .map<RecapTrack | null>(([id, stat]) => {
      const track = byId.get(id);
      return track ? { track, plays: stat.plays, seconds: stat.seconds, lastPlayed: stat.lastPlayed } : null;
    })
    .filter((x): x is RecapTrack => !!x && x.plays > 0)
    .sort((a, b) => b.plays - a.plays || b.seconds - a.seconds)
    .slice(0, Math.max(1, limit));
}

const RECAP_META: Record<RecapPeriod, { days: number; label: string; bucket: 'day' | 'week' | 'month' }> = {
  week: { days: 7, label: 'Past 7 days', bucket: 'day' },
  month: { days: 30, label: 'Past 30 days', bucket: 'week' },
  year: { days: 365, label: 'Past 365 days', bucket: 'month' },
};

/** Weekly / monthly / yearly listening recap built from the bounded local history. */
export function getMediaRecap(period: RecapPeriod = 'week', now = Date.now()): MediaRecap {
  const meta = RECAP_META[period];
  const stats = getMediaStats();
  const byId = new Map(getTracks().map(t => [t.id, t] as const));
  const startDay = dayStamp(now - (meta.days - 1) * DAY_MS);
  const endDay = dayStamp(now);
  const prevStartDay = dayStamp(now - (meta.days * 2 - 1) * DAY_MS);
  const prevEndDay = dayStamp(now - meta.days * DAY_MS);

  const trackAgg = new Map<string, { plays: number; seconds: number; lastPlayed?: string }>();
  const playlistAgg = new Map<string, { plays: number; seconds: number; tracks: Set<string> }>();
  let totalSeconds = 0;
  let totalPlays = 0;
  let activeDays = 0;
  let previousSeconds = 0;
  const bucketMap = new Map<string, { seconds: number; plays: number }>();

  const bucketKeyFor = (day: string): string => {
    const d = new Date(`${day}T00:00:00`);
    if (meta.bucket === 'day') return day;
    if (meta.bucket === 'week') {
      const monday = new Date(d);
      const shift = (monday.getDay() + 6) % 7;
      monday.setDate(monday.getDate() - shift);
      return dayStamp(monday);
    }
    return day.slice(0, 7);
  };
  const bucketLabel = (key: string): string => {
    if (meta.bucket === 'month') {
      const [y, m] = key.split('-').map(Number);
      return new Date(y, (m || 1) - 1, 1).toLocaleDateString(undefined, { month: 'short' });
    }
    const d = new Date(`${key}T00:00:00`);
    return meta.bucket === 'week'
      ? `W${Math.ceil(d.getDate() / 7)} ${d.toLocaleDateString(undefined, { month: 'short' })}`
      : d.toLocaleDateString(undefined, { weekday: 'short' });
  };

  for (const [day, dayStat] of Object.entries(stats.days)) {
    if (day >= prevStartDay && day <= prevEndDay) {
      previousSeconds += dayStat.seconds;
      continue;
    }
    if (day < startDay || day > endDay) continue;
    totalSeconds += dayStat.seconds;
    totalPlays += dayStat.plays;
    if (dayStat.seconds > 0 || dayStat.plays > 0) activeDays++;
    const bk = bucketKeyFor(day);
    const bucket = bucketMap.get(bk) ?? { seconds: 0, plays: 0 };
    bucket.seconds += dayStat.seconds;
    bucket.plays += dayStat.plays;
    bucketMap.set(bk, bucket);
    for (const [id, trackDay] of Object.entries(dayStat.tracks)) {
      const agg = trackAgg.get(id) ?? { plays: 0, seconds: 0 };
      agg.plays += trackDay.plays;
      agg.seconds += trackDay.seconds;
      trackAgg.set(id, agg);
      const track = byId.get(id);
      if (track?.playlist) {
        const pl = playlistAgg.get(track.playlist) ?? { plays: 0, seconds: 0, tracks: new Set<string>() };
        pl.plays += trackDay.plays;
        pl.seconds += trackDay.seconds;
        pl.tracks.add(id);
        playlistAgg.set(track.playlist, pl);
      }
    }
  }
  for (const [id, agg] of trackAgg) {
    const track = byId.get(id);
    if (track) {
      agg.lastPlayed = stats.tracks[id]?.lastPlayed;
    }
  }

  const topTracks: RecapTrack[] = [...trackAgg.entries()]
    .map<RecapTrack | null>(([id, agg]) => {
      const track = byId.get(id);
      return track ? { track, plays: agg.plays, seconds: agg.seconds, lastPlayed: agg.lastPlayed } : null;
    })
    .filter((x): x is RecapTrack => !!x)
    .sort((a, b) => b.plays - a.plays || b.seconds - a.seconds)
    .slice(0, 8);

  const topPlaylists: RecapPlaylist[] = [...playlistAgg.entries()]
    .map(([name, agg]) => ({ name, plays: agg.plays, seconds: agg.seconds, tracks: agg.tracks.size }))
    .sort((a, b) => b.plays - a.plays || b.seconds - a.seconds)
    .slice(0, 5);

  const buckets: RecapBucket[] = [];
  if (meta.bucket === 'day') {
    for (let i = meta.days - 1; i >= 0; i--) {
      const key = dayStamp(now - i * DAY_MS);
      const b = bucketMap.get(key) ?? { seconds: 0, plays: 0 };
      buckets.push({ key, label: bucketLabel(key), ...b });
    }
  } else {
    const keys = [...bucketMap.keys()].sort();
    for (const key of keys) {
      const b = bucketMap.get(key) ?? { seconds: 0, plays: 0 };
      buckets.push({ key, label: bucketLabel(key), ...b });
    }
  }

  return {
    period,
    label: meta.label,
    start: new Date(`${startDay}T00:00:00`).toISOString(),
    end: new Date(`${endDay}T23:59:59`).toISOString(),
    totalSeconds,
    totalPlays,
    uniqueTracks: trackAgg.size,
    activeDays,
    topTracks,
    topPlaylists,
    buckets,
    previousSeconds,
    changePct: previousSeconds > 0 ? Math.round(((totalSeconds - previousSeconds) / previousSeconds) * 100) : null,
  };
}

export function buildMediaRecapText(period: RecapPeriod = 'week'): string {
  const recap = getMediaRecap(period);
  const lines = [
    brandText(`NOVA Media Recap · ${recap.label}`),
    `Listening: ${fmtClock(recap.totalSeconds)} · ${recap.totalPlays} play${recap.totalPlays === 1 ? '' : 's'} · ${recap.uniqueTracks} track${recap.uniqueTracks === 1 ? '' : 's'}`,
    recap.changePct !== null ? `vs previous period: ${recap.changePct >= 0 ? '+' : ''}${recap.changePct}%` : 'First listening period with data',
  ];
  if (recap.topTracks.length) {
    lines.push('', 'Most played:');
    recap.topTracks.slice(0, 5).forEach((t, i) => lines.push(`${i + 1}. ${t.track.name} — ${t.plays} play${t.plays === 1 ? '' : 's'} · ${fmtClock(t.seconds)}`));
  }
  if (recap.topPlaylists.length) {
    lines.push('', 'Top playlists:');
    recap.topPlaylists.forEach(p => lines.push(`• ${p.name} — ${p.plays} play${p.plays === 1 ? '' : 's'} · ${fmtClock(p.seconds)}`));
  }
  return lines.join('\n');
}

const store = createStore('nova_media_db', 'files');
const thumbStore = createStore('nova_media_thumbs', 'thumbs');

const thumbMemCache = new Map<string, string>();
const thumbPending = new Set<string>();
let cachedDefaultPngArtwork: string | null = null;

/** Generates a 192x192 PNG DataURL emblem once for Android/Chrome MediaSession lock-screen notifications. */
export function getDefaultPngArtworkUrl(): string {
  if (cachedDefaultPngArtwork) return cachedDefaultPngArtwork;
  try {
    if (typeof document !== 'undefined') {
      const c = document.createElement('canvas');
      c.width = 192;
      c.height = 192;
      const ctx = c.getContext('2d');
      if (ctx) {
        const bg = ctx.createLinearGradient(0, 0, 192, 192);
        bg.addColorStop(0, '#090d1f');
        bg.addColorStop(0.55, '#191339');
        bg.addColorStop(1, '#092434');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, 192, 192);

        const glow = ctx.createRadialGradient(96, 96, 8, 96, 96, 84);
        glow.addColorStop(0, 'rgba(34, 211, 238, 0.48)');
        glow.addColorStop(0.6, 'rgba(139, 92, 246, 0.28)');
        glow.addColorStop(1, 'rgba(9, 13, 31, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, 192, 192);

        ctx.fillStyle = '#e0f2fe';
        ctx.font = 'bold 72px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('✦', 96, 98);
        cachedDefaultPngArtwork = c.toDataURL('image/png');
        return cachedDefaultPngArtwork;
      }
    }
  } catch { /* fallback to SVG below */ }
  return NOVA_ARTWORK_URL;
}

/** Creates an offline luxury SVG poster fallback for videos whose codec cannot be seek-captured cleanly. */
export function createVideoFallbackPoster(title: string): string {
  const safe = (title || 'Offline Video').slice(0, 34).replace(/[<>&"']/g, ' ');
  return `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0b1024"/><stop offset="0.55" stop-color="#1b1540"/><stop offset="1" stop-color="#0b2838"/></linearGradient></defs><rect width="320" height="180" fill="url(#bg)"/><circle cx="160" cy="78" r="30" fill="#8b5cf6" fill-opacity="0.28" stroke="#22d3ee" stroke-opacity="0.7" stroke-width="2"/><polygon points="152,65 152,91 175,78" fill="#ffffff"/><text x="160" y="138" text-anchor="middle" font-size="13" font-weight="700" font-family="system-ui,sans-serif" fill="#e2e8f0">${safe}</text><text x="160" y="156" text-anchor="middle" font-size="10" font-family="system-ui,sans-serif" fill="#22d3ee">${getAppTitle().toUpperCase()} OFFLINE VIDEO</text></svg>`,
  )}`;
}

/** Extracts a video frame thumbnail + duration from a video Blob using an offscreen <video> + <canvas>. */
export async function extractVideoThumbFromBlob(blob: Blob): Promise<{ thumbDataUrl?: string; duration?: number }> {
  if (typeof document === 'undefined' || typeof URL === 'undefined') return {};
  return new Promise(resolve => {
    const objUrl = URL.createObjectURL(blob);
    const vid = document.createElement('video');
    vid.muted = true;
    vid.playsInline = true;
    vid.preload = 'auto';
    vid.crossOrigin = 'anonymous';
    vid.style.position = 'fixed';
    vid.style.left = '-9999px';
    vid.style.top = '-9999px';
    vid.style.width = '1px';
    vid.style.height = '1px';
    vid.style.opacity = '0';

    let settled = false;
    let tryIndex = 0;
    let duration = 0;

    const cleanup = (result: { thumbDataUrl?: string; duration?: number }) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      try {
        vid.pause();
        vid.removeAttribute('src');
        vid.load();
        vid.remove();
      } catch { /* ignore */ }
      URL.revokeObjectURL(objUrl);
      resolve(result);
    };

    const timer = window.setTimeout(() => cleanup({ duration: duration || undefined }), 4500);

    const drawCurrentFrame = (): { dataUrl?: string; luma: number } => {
      try {
        const vw = vid.videoWidth || 320;
        const vh = vid.videoHeight || 180;
        if (vw < 8 || vh < 8) return { luma: 0 };
        const scale = Math.min(320 / vw, 180 / vh, 1);
        const w = Math.max(64, Math.round(vw * scale));
        const h = Math.max(36, Math.round(vh * scale));
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const ctx = c.getContext('2d');
        if (!ctx) return { luma: 0 };
        ctx.drawImage(vid, 0, 0, w, h);
        let luma = 50;
        try {
          const sample = ctx.getImageData(0, 0, Math.min(w, 48), Math.min(h, 48)).data;
          let sum = 0;
          const pixels = sample.length / 4;
          for (let i = 0; i < sample.length; i += 4) {
            sum += 0.299 * sample[i] + 0.587 * sample[i + 1] + 0.114 * sample[i + 2];
          }
          luma = pixels > 0 ? sum / pixels : 50;
        } catch { /* ignore */ }
        return { dataUrl: c.toDataURL('image/jpeg', 0.72), luma };
      } catch {
        return { luma: 0 };
      }
    };

    vid.addEventListener('loadedmetadata', () => {
      duration = Number.isFinite(vid.duration) && vid.duration > 0 ? vid.duration : 0;
      const target = duration > 1.5 ? Math.min(3.5, Math.max(0.6, duration * 0.14)) : Math.max(0.05, duration * 0.2);
      try {
        vid.currentTime = target;
      } catch {
        const cap = drawCurrentFrame();
        cleanup({ thumbDataUrl: cap.dataUrl, duration: duration || undefined });
      }
    });

    vid.addEventListener('seeked', () => {
      const cap = drawCurrentFrame();
      // If frame is nearly pitch black (fade-in intro), retry once deeper into the video
      if (cap.luma < 8 && tryIndex === 0 && duration > 4) {
        tryIndex += 1;
        try {
          vid.currentTime = Math.min(duration - 0.5, Math.max(4, duration * 0.4));
          return;
        } catch { /* fall through */ }
      }
      cleanup({ thumbDataUrl: cap.dataUrl, duration: duration || undefined });
    });

    vid.addEventListener('error', () => cleanup({ duration: duration || undefined }));
    vid.src = objUrl;
    document.body?.appendChild(vid);
  });
}

function updateTrackFields(id: string, patch: Partial<TrackMeta>): void {
  const meta = getTracks();
  let changed = false;
  const next = meta.map(t => {
    if (t.id !== id) return t;
    changed = true;
    return { ...t, ...patch };
  });
  if (changed) {
    lsSet('nova_media_meta', next);
  }
}

/* ── Missing-media placeholders ─────────────────────────────────────────── */

export const MEDIA_PLACEHOLDER_KEY = 'nova_media_placeholders';

const MIME_EXTENSIONS: Record<string, string> = {
  'audio/mpeg': '.mp3', 'audio/mp3': '.mp3', 'audio/mp4': '.m4a', 'audio/x-m4a': '.m4a',
  'audio/aac': '.aac', 'audio/wav': '.wav', 'audio/x-wav': '.wav', 'audio/wave': '.wav',
  'audio/flac': '.flac', 'audio/x-flac': '.flac', 'audio/ogg': '.ogg', 'audio/opus': '.opus',
  'audio/webm': '.webm', 'video/mp4': '.mp4', 'video/webm': '.webm', 'video/x-matroska': '.mkv',
  'video/quicktime': '.mov', 'video/x-msvideo': '.avi',
};

function extensionFromMime(mime: string, kind: 'audio' | 'video'): string {
  return MIME_EXTENSIONS[mime] ?? (kind === 'video' ? '.mp4' : '.mp3');
}

const EXTENSION_MIME: Record<string, string> = {
  mp3: 'audio/mpeg', m4a: 'audio/mp4', aac: 'audio/mp4', wav: 'audio/wav', ogg: 'audio/ogg', oga: 'audio/ogg',
  opus: 'audio/ogg', flac: 'audio/flac', mp4: 'video/mp4', m4v: 'video/mp4', mov: 'video/quicktime',
  webm: 'video/webm', mkv: 'video/x-matroska', avi: 'video/x-msvideo', '3gp': 'video/3gpp',
};

/**
 * Android downloads, IndexedDB entries and native /media/ responses often carry a
 * generic `application/octet-stream` (or empty) MIME type. Chromium refuses to decode
 * some saved tracks when the Blob keeps that generic type, so normalise it from the
 * filename/kind before storing or playing back.
 */
export function normalizeMediaMime(rawMime: string | null | undefined, fileName: string, kind: 'audio' | 'video'): string {
  const mime = (rawMime || '').split(';')[0].trim().toLowerCase();
  if (mime.startsWith('audio/') || mime.startsWith('video/')) return mime;
  const clean = (fileName || '').split(/[?#]/)[0].trim();
  const ext = (clean.match(/\.([a-z0-9]{2,5})$/i)?.[1] || '').toLowerCase();
  if (ext === 'webm') return kind === 'audio' ? 'audio/webm' : 'video/webm';
  if (ext && EXTENSION_MIME[ext]) return EXTENSION_MIME[ext];
  return kind === 'video' ? 'video/mp4' : 'audio/mpeg';
}

/** Placeholder list for tracks whose blob is gone (or was too large to travel in a backup). */
export function getMediaPlaceholders(): MediaPlaceholderRecord[] {
  try {
    return sanitizeMediaPlaceholders(lsGet<unknown>(MEDIA_PLACEHOLDER_KEY, []));
  } catch {
    return [];
  }
}

function setMediaPlaceholders(list: MediaPlaceholderRecord[]): void {
  lsSet(MEDIA_PLACEHOLDER_KEY, sanitizeMediaPlaceholders(list));
}

export function fingerprintForTrack(track: TrackMeta) {
  const fileName = track.fileName ?? `${track.name}${extensionFromMime(track.mime, track.kind)}`;
  return buildMediaFingerprint({
    fileName,
    kind: track.kind,
    size: track.size,
    mime: track.mime,
    lastModified: track.lastModified,
    sha256: track.sha256,
    sha256Scope: track.sha256Scope,
  });
}

function dropPlaceholder(id: string): void {
  const list = getMediaPlaceholders();
  if (!list.some(p => p.id === id)) return;
  setMediaPlaceholders(list.filter(p => p.id !== id));
}

/**
 * Reconciles the placeholder registry with what is actually stored in IndexedDB.
 * Tracks whose blob is present lose their placeholder (and their `missingSince` flag);
 * tracks whose blob is gone gain one. Cheap enough to run on boot and after a restore.
 */
export async function refreshMediaPlaceholders(): Promise<{ missing: number; resolved: number }> {
  if (typeof indexedDB === 'undefined') return { missing: 0, resolved: 0 };
  const tracks = getTracks();
  if (!tracks.length) {
    if (getMediaPlaceholders().length) setMediaPlaceholders([]);
    return { missing: 0, resolved: 0 };
  }
  const existing = new Map(getMediaPlaceholders().map(p => [p.id, p] as const));
  const known = new Set(tracks.map(t => t.id));
  let missing = 0;
  let resolved = 0;
  let changed = false;
  for (const track of tracks) {
    let blob: Blob | undefined;
    try {
      blob = await get<Blob>(track.id, store);
    } catch {
      blob = undefined;
    }
    const present = blob instanceof Blob && blob.size > 0;
    if (present) {
      if (existing.has(track.id)) {
        existing.delete(track.id);
        resolved++;
        changed = true;
      }
      if (track.missingSince) {
        updateTrackFields(track.id, { missingSince: undefined });
        changed = true;
      }
      continue;
    }
    missing++;
    const prev = existing.get(track.id);
    const fingerprint = fingerprintForTrack(track);
    if (!fingerprint.sha256 && prev?.fingerprint.sha256) {
      fingerprint.sha256 = prev.fingerprint.sha256;
      fingerprint.sha256Scope = prev.fingerprint.sha256Scope;
    }
    const now = new Date().toISOString();
    existing.set(track.id, {
      id: track.id,
      fingerprint,
      missingSince: prev?.missingSince ?? track.missingSince ?? now,
      updatedAt: now,
      ...(prev?.clipIncluded ? { clipIncluded: true } : {}),
      source: prev?.source ?? 'detected',
    });
    if (!track.missingSince) {
      updateTrackFields(track.id, { missingSince: existing.get(track.id)!.missingSince });
      changed = true;
    }
  }
  // Drop placeholders for tracks that no longer exist in the library at all.
  for (const id of [...existing.keys()]) {
    if (!known.has(id)) {
      existing.delete(id);
      changed = true;
    }
  }
  setMediaPlaceholders([...existing.values()]);
  if (changed) emit();
  return { missing, resolved };
}

/** Persists hashes for stored blobs so future backups carry exact-content fingerprints. */
async function hashTrackBlob(track: TrackMeta, blob: Blob): Promise<void> {
  if (track.sha256) return;
  const hashed = await hashMediaBlob(blob);
  if (!hashed) return;
  updateTrackFields(track.id, { sha256: hashed.sha256, sha256Scope: hashed.scope });
}

async function mediaIdForNewFile(fingerprint: ReturnType<typeof buildMediaFingerprint>): Promise<{ id: string; relinked: MediaPlaceholderRecord | null }> {
  const match = chooseMediaPlaceholder(getMediaPlaceholders(), fingerprint);
  if (!match) return { id: uid(), relinked: null };
  // Only reuse a placeholder id while its blob is actually absent from IndexedDB —
  // a track whose audio/video is still stored must never be overwritten or relinked.
  try {
    const stored = await get<Blob>(match.placeholder.id, store);
    if (stored instanceof Blob && stored.size > 0) return { id: uid(), relinked: null };
  } catch { /* no blob stored: placeholder is still open */ }
  return { id: match.placeholder.id, relinked: match.placeholder };
}

export async function getCachedTrackThumb(id: string): Promise<string | null> {
  if (thumbMemCache.has(id)) return thumbMemCache.get(id)!;
  try {
    const stored = await get<string>(id, thumbStore);
    if (typeof stored === 'string' && stored.startsWith('data:')) {
      thumbMemCache.set(id, stored);
      return stored;
    }
  } catch { /* ignore */ }
  return null;
}

export async function ensureVideoThumbnail(track: TrackMeta): Promise<string | null> {
  if (track.kind !== 'video') return null;
  if (thumbMemCache.has(track.id)) return thumbMemCache.get(track.id)!;
  const fromIdb = await getCachedTrackThumb(track.id);
  if (fromIdb) return fromIdb;
  if (track.thumbFailed || thumbPending.has(track.id)) return null;
  thumbPending.add(track.id);
  try {
    const blob = await get<Blob>(track.id, store);
    if (!blob) return null;
    const { thumbDataUrl, duration } = await extractVideoThumbFromBlob(blob);
    if (duration && (!track.duration || Math.abs(track.duration - duration) > 1)) {
      updateTrackFields(track.id, { duration: Math.round(duration) });
    }
    if (thumbDataUrl) {
      thumbMemCache.set(track.id, thumbDataUrl);
      await set(track.id, thumbDataUrl, thumbStore).catch(() => undefined);
      window.dispatchEvent(new CustomEvent('nova:media-thumb', { detail: { id: track.id, thumbUrl: thumbDataUrl } }));
      if (engine.currentId === track.id) engine.refreshNotification();
      return thumbDataUrl;
    }
    updateTrackFields(track.id, { thumbFailed: true });
    return null;
  } finally {
    thumbPending.delete(track.id);
  }
}

export function useTrackThumb(track: TrackMeta | null | undefined): string | null {
  const [url, setUrl] = useState<string | null>(() => (track?.id ? thumbMemCache.get(track.id) ?? null : null));
  useEffect(() => {
    if (!track || track.kind !== 'video') {
      setUrl(null);
      return;
    }
    let alive = true;
    const immediate = thumbMemCache.get(track.id) ?? null;
    setUrl(immediate);
    if (!immediate) {
      void ensureVideoThumbnail(track).then(res => {
        if (alive && res) setUrl(res);
      });
    }
    const onThumb = (ev: Event) => {
      const detail = (ev as CustomEvent<{ id: string; thumbUrl: string }>).detail;
      if (detail?.id === track.id) setUrl(detail.thumbUrl);
    };
    window.addEventListener('nova:media-thumb', onThumb);
    return () => {
      alive = false;
      window.removeEventListener('nova:media-thumb', onThumb);
    };
  }, [track?.id, track?.kind]);
  return url;
}

export function getOfflinePlaylists(): string[] {
  const custom = lsGet<string[]>('nova_media_playlists', []);
  const fromTracks = getTracks().map(t => t.playlist?.trim()).filter((x): x is string => Boolean(x));
  return Array.from(new Set([...custom, ...fromTracks]));
}

export function saveOfflinePlaylist(name: string): string[] {
  const clean = name.trim();
  if (!clean) return getOfflinePlaylists();
  const cur = getOfflinePlaylists().filter(p => p.toLowerCase() !== clean.toLowerCase());
  const next = [clean, ...cur].slice(0, 24);
  lsSet('nova_media_playlists', next);
  emit();
  return next;
}

export function deleteOfflinePlaylist(name: string): void {
  const nextLists = lsGet<string[]>('nova_media_playlists', []).filter(p => p !== name);
  lsSet('nova_media_playlists', nextLists);
  const nextTracks = getTracks().map(t => (t.playlist === name ? { ...t, playlist: undefined } : t));
  lsSet('nova_media_meta', nextTracks);
  if (engine.activeQueue === name) engine.setActiveQueue('__all__');
  emit();
}

export function renameOfflinePlaylist(from: string, to: string): string[] {
  const clean = to.trim();
  if (!clean || clean === from) return getOfflinePlaylists();
  const nextLists = getOfflinePlaylists().map(p => (p === from ? clean : p));
  lsSet('nova_media_playlists', Array.from(new Set(nextLists)));
  const nextTracks = getTracks().map(t => (t.playlist === from ? { ...t, playlist: clean } : t));
  lsSet('nova_media_meta', nextTracks);
  if (engine.activeQueue === from) engine.setActiveQueue(clean);
  emit();
  return getOfflinePlaylists();
}

export function assignTrackPlaylist(id: string, playlist: string | undefined): void {
  updateTrackFields(id, { playlist: playlist?.trim() || undefined });
  emit();
}

/** Liked Songs — a lightweight persistent favourites list (max 500 ids). */
export function getLikedTrackIds(): string[] {
  const ids = lsGet<string[]>('nova_media_liked', []);
  if (!Array.isArray(ids)) return [];
  const known = new Set(getTracks().map(t => t.id));
  return ids.filter(id => typeof id === 'string' && known.has(id));
}

export function isTrackLiked(id: string): boolean {
  return getLikedTrackIds().includes(id);
}

export function toggleLikedTrack(id: string): boolean {
  const cur = lsGet<string[]>('nova_media_liked', []).filter(x => typeof x === 'string');
  const wasLiked = cur.includes(id);
  const next = wasLiked ? cur.filter(x => x !== id) : [id, ...cur].slice(0, 500);
  lsSet('nova_media_liked', next);
  emit();
  return !wasLiked;
}

/** Next tracks the active queue will play, in order (wraps like the engine's repeat-all). */
export function getUpNextTracks(limit = 8): TrackMeta[] {
  const list = engine.getQueueTracks();
  if (list.length < 2) return [];
  const idx = list.findIndex(t => t.id === engine.currentId);
  const ordered = idx >= 0 ? [...list.slice(idx + 1), ...list.slice(0, idx)] : list;
  return ordered.slice(0, limit);
}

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

export async function addMediaFiles(
  files: FileList | File[],
  extFilter = 'all-media',
  categoryChoice: 'auto' | TrackCategory = 'auto',
  playlistName?: string,
): Promise<{ added: number; scanned: number; relinked: number }> {
  const arr = Array.from(files);
  const cleanPl = playlistName?.trim() || undefined;
  let added = 0;
  let relinkedCount = 0;
  const importedVideos: { track: TrackMeta; file: File }[] = [];
  for (const f of arr) {
    if (!matchesMediaExtension(f, extFilter)) continue;
    const kind = inferMediaKind(f);
    if (!kind) continue;
    const category: TrackCategory = categoryChoice === 'auto' ? inferTrackCategory(f, kind) : categoryChoice;
    const mime = normalizeMediaMime(f.type, f.name, kind);
    // Hash the incoming bytes so an exact re-upload of a restored placeholder is provable.
    const hashed = await hashMediaBlob(f);
    const fingerprint = buildMediaFingerprint({
      fileName: f.name,
      kind,
      size: f.size,
      mime,
      lastModified: Number.isFinite(f.lastModified) ? f.lastModified : undefined,
      sha256: hashed?.sha256,
      sha256Scope: hashed?.scope,
    });
    // Reuse the restored track id when this file is clearly the same media, so likes,
    // playlist membership, saved positions, play counts and thumbnails stay attached.
    const { id, relinked } = await mediaIdForNewFile(fingerprint);
    const storedFile = f.type === mime ? f : new File([f], f.name, { type: mime, lastModified: f.lastModified });
    await set(id, storedFile, store);
    const meta = getTracks();
    const existingIndex = meta.findIndex(t => t.id === id);
    if (relinked && existingIndex >= 0) {
      const existing = meta[existingIndex];
      meta[existingIndex] = {
        ...existing,
        mime: mime || existing.mime,
        size: f.size,
        fileName: f.name,
        sha256: hashed?.sha256,
        sha256Scope: hashed?.scope,
        lastModified: Number.isFinite(f.lastModified) && f.lastModified > 0 ? f.lastModified : existing.lastModified,
        missingSince: undefined,
        playlist: existing.playlist ?? cleanPl,
      };
      lsSet('nova_media_meta', meta);
      dropPlaceholder(id);
      relinkedCount++;
      added++;
      continue;
    }
    const track: TrackMeta = {
      id,
      name: f.name.replace(/\.[^.]+$/, ''),
      kind,
      category,
      playlist: cleanPl,
      mime,
      size: f.size,
      added: new Date().toISOString(),
      fileName: f.name,
      ...(hashed ? { sha256: hashed.sha256, sha256Scope: hashed.scope } : {}),
      ...(Number.isFinite(f.lastModified) && f.lastModified > 0 ? { lastModified: f.lastModified } : {}),
    };
    meta.push(track);
    lsSet('nova_media_meta', meta);
    if (kind === 'video') importedVideos.push({ track, file: f });
    added++;
  }
  if (added) emit();
  if (importedVideos.length > 0) {
    // Generate lightweight video frame posters sequentially in background so WebView memory stays low
    void (async () => {
      for (const { track } of importedVideos) {
        await ensureVideoThumbnail(track).catch(() => null);
      }
    })();
  }
  return { added, scanned: arr.length, relinked: relinkedCount };
}

/** Saves an in-app downloaded Blob directly into IndexedDB and adds it to Media Player library. */
export async function addMediaBlobToLibrary(
  blob: Blob,
  filename: string,
  forceKind?: 'audio' | 'video',
  categoryChoice: 'auto' | TrackCategory = 'auto',
  playlistName?: string,
): Promise<TrackMeta> {
  const cleanName = filename.replace(/[\\/:*?"<>|]+/g, ' ').trim() || brandText('NOVA Downloaded Media');
  const kind: 'audio' | 'video' = forceKind ?? (blob.type.startsWith('video/') || /\.(mp4|webm|mkv|mov)$/i.test(cleanName) ? 'video' : 'audio');
  const category: TrackCategory = categoryChoice === 'auto' ? inferTrackCategory(cleanName, kind) : categoryChoice;
  const mime = normalizeMediaMime(blob.type, cleanName, kind);
  const file = new File([blob], cleanName, { type: mime });
  const hashed = await hashMediaBlob(file);
  const fingerprint = buildMediaFingerprint({
    fileName: file.name,
    kind,
    size: file.size,
    mime: file.type,
    sha256: hashed?.sha256,
    sha256Scope: hashed?.scope,
  });
  const { id, relinked } = await mediaIdForNewFile(fingerprint);
  await set(id, file, store);
  const meta = getTracks();
  const existingIndex = meta.findIndex(t => t.id === id);
  if (relinked && existingIndex >= 0) {
    const existing = meta[existingIndex];
    const track: TrackMeta = {
      ...existing,
      mime: file.type || existing.mime,
      size: file.size,
      fileName: file.name,
      sha256: hashed?.sha256,
      sha256Scope: hashed?.scope,
      missingSince: undefined,
      playlist: existing.playlist ?? (playlistName?.trim() || undefined),
    };
    meta[existingIndex] = track;
    lsSet('nova_media_meta', meta);
    dropPlaceholder(id);
    emit();
    if (track.kind === 'video') void ensureVideoThumbnail(track).catch(() => null);
    return track;
  }
  const track: TrackMeta = {
    id,
    name: cleanName.replace(/\.[^.]+$/, ''),
    kind,
    category,
    playlist: playlistName?.trim() || undefined,
    mime: file.type,
    size: file.size,
    added: new Date().toISOString(),
    fileName: file.name,
    ...(hashed ? { sha256: hashed.sha256, sha256Scope: hashed.scope } : {}),
  };
  meta.unshift(track);
  lsSet('nova_media_meta', meta);
  emit();
  if (kind === 'video') {
    void ensureVideoThumbnail(track).catch(() => null);
  }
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
export interface MediaBackupClip {
  type: string;
  dataUrl: string;
  size: number;
}

export interface MediaBackupExportResult {
  clips: Record<string, MediaBackupClip>;
  thumbs: Record<string, string>;
  skippedIds: string[];
  totalBytes: number;
}

async function mediaBlobToDataUrl(blob: Blob): Promise<string> {
  if (typeof FileReader !== 'undefined') {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(reader.error || new Error('Media FileReader failed'));
      reader.readAsDataURL(blob);
    });
  }
  const buf = await blob.arrayBuffer();
  const bytes = new Uint8Array(buf);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return `data:${blob.type || 'application/octet-stream'};base64,${btoa(bin)}`;
}

function dataUrlToMediaBlob(dataUrl: string, fallbackType = 'audio/mpeg'): Blob {
  const m = /^data:([^;,]+(?:;[^;,=]+=[^;,]+)*)?;base64,([A-Za-z0-9+/=]+)$/i.exec(dataUrl.trim());
  if (!m) throw new Error('Invalid media Data URL');
  const mime = m[1] || fallbackType;
  const bin = atob(m[2]);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return new Blob([out], { type: mime });
}

/**
 * Exports Media Player thumbnails + strictly bounded offline media files so Power Backups can
 * carry small offline songs/clips (<=3 MB/track, <=10 MB total) while safely skipping huge videos.
 */
export async function exportMediaForBackup(
  includeSmallClips = true,
  maxFileBytes = 3 * 1024 * 1024,
  maxTotalBytes = 24 * 1024 * 1024,
): Promise<MediaBackupExportResult> {
  if (typeof indexedDB === 'undefined') {
    return { clips: {}, thumbs: {}, skippedIds: [], totalBytes: 0 };
  }
  const thumbs: Record<string, string> = {};
  let thumbBytes = 0;
  const maxThumbBytes = 250 * 1024;
  const maxThumbsTotal = 3 * 1024 * 1024;
  const rawThumbs = await entries<string, string>(thumbStore).catch(() => []);
  for (const [id, dataUrl] of rawThumbs) {
    if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) continue;
    if (dataUrl.length > maxThumbBytes || thumbBytes + dataUrl.length > maxThumbsTotal) continue;
    thumbs[String(id)] = dataUrl;
    thumbBytes += dataUrl.length;
  }

  const clips: Record<string, MediaBackupClip> = {};
  const skippedIds: string[] = [];
  let totalBytes = 0;
  const tracksById = new Map(getTracks().map(t => [t.id, t] as const));
  const likedSet = new Set(getLikedTrackIds());
  const rawFiles = await entries<string, Blob>(store).catch(() => []);
  const priorityOf = (id: string, blob: Blob): number => {
    const track = tracksById.get(id);
    const liked = likedSet.has(id);
    const isAudio = track ? track.kind === 'audio' : blob.type.startsWith('audio/');
    if (liked && isAudio) return 0;
    if (liked) return 1;
    if (isAudio) return 2;
    return 3;
  };
  const sortedFiles = [...rawFiles].sort(([idA, blobA], [idB, blobB]) => {
    const pa = blobA instanceof Blob ? priorityOf(String(idA), blobA) : 9;
    const pb = blobB instanceof Blob ? priorityOf(String(idB), blobB) : 9;
    return pa - pb;
  });
  const storedIds = new Set<string>();
  const storedById = new Map<string, Blob>();
  for (const [rawId, blob] of sortedFiles) {
    if (!(blob instanceof Blob)) continue;
    const id = String(rawId);
    storedIds.add(id);
    storedById.set(id, blob);
    const track = tracksById.get(id);
    const isAudio = track ? track.kind === 'audio' : blob.type.startsWith('audio/');
    const perTrackCap = isAudio ? Math.max(maxFileBytes, 8 * 1024 * 1024) : maxFileBytes;
    if (!includeSmallClips || blob.size > perTrackCap || totalBytes + blob.size > maxTotalBytes) {
      skippedIds.push(id);
      continue;
    }
    // Fingerprint the clips we can carry so a later restore proves identity by content.
    if (track && !track.sha256) await hashTrackBlob(track, blob);
    const dataUrl = await mediaBlobToDataUrl(blob);
    clips[id] = { type: blob.type || (isAudio ? 'audio/mpeg' : 'video/mp4'), dataUrl, size: blob.size };
    totalBytes += blob.size;
  }
  await syncPlaceholdersForBackup(new Set(Object.keys(clips)), storedIds, storedById);
  return { clips, thumbs, skippedIds, totalBytes };
}

/**
 * Records a placeholder for every library track whose blob is NOT travelling in this
 * backup (missing, skipped as too large, or clips disabled). A placeholder keeps the
 * track id plus the best fingerprint we have (content hash when computable, else
 * name/size/MIME/timestamp), so re-adding the same file after a restore relinks its
 * likes, playlists, positions and stats instead of creating a duplicate. Stored blobs
 * that are skipped are still hashed here (cheap composite hash for very large files)
 * so the placeholder can be matched by content.
 */
async function syncPlaceholdersForBackup(
  clipIds: Set<string>,
  storedIds: Set<string>,
  storedById: Map<string, Blob>,
): Promise<void> {
  const tracks = getTracks();
  const previous = new Map(getMediaPlaceholders().map(p => [p.id, p] as const));
  const now = new Date().toISOString();
  const records: MediaPlaceholderRecord[] = [];
  for (const track of tracks) {
    if (clipIds.has(track.id)) continue;
    const prev = previous.get(track.id);
    const blob = storedById.get(track.id);
    if (blob && !track.sha256) {
      const hashed = await hashMediaBlob(blob);
      if (hashed) {
        updateTrackFields(track.id, { sha256: hashed.sha256, sha256Scope: hashed.scope });
        track.sha256 = hashed.sha256;
        track.sha256Scope = hashed.scope;
      }
    }
    const fingerprint = fingerprintForTrack(track);
    if (!fingerprint.sha256 && prev?.fingerprint.sha256) {
      fingerprint.sha256 = prev.fingerprint.sha256;
      fingerprint.sha256Scope = prev.fingerprint.sha256Scope;
    }
    const blobPresent = storedIds.has(track.id);
    if (!blobPresent && !track.missingSince) updateTrackFields(track.id, { missingSince: now });
    records.push({
      id: track.id,
      fingerprint,
      missingSince: prev?.missingSince ?? track.missingSince ?? now,
      updatedAt: now,
      source: prev?.source ?? (blobPresent ? 'detected' : 'backup'),
    });
  }
  setMediaPlaceholders(records);
}

/** Restores Media Player thumbnails and bounded offline media clips into IndexedDB (`nova_media_db` / `nova_media_thumbs`). */
export async function importMediaFromBackup(
  thumbs: Record<string, string>,
  clips: Record<string, MediaBackupClip>,
  exact = false,
): Promise<{ clipsRestored: number; thumbsRestored: number; failed: number }> {
  if (typeof indexedDB === 'undefined') {
    return { clipsRestored: 0, thumbsRestored: 0, failed: Object.keys(clips).length + Object.keys(thumbs).length };
  }
  if (exact) {
    await clear(store).catch(() => undefined);
    await clear(thumbStore).catch(() => undefined);
    thumbMemCache.clear();
  }
  let thumbsRestored = 0;
  let clipsRestored = 0;
  let failed = 0;
  for (const [id, dataUrl] of Object.entries(thumbs)) {
    try {
      if (typeof dataUrl !== 'string' || !/^data:image\/(?:png|jpeg|jpg|webp|svg\+xml);/i.test(dataUrl)) {
        failed++;
        continue;
      }
      await set(id, dataUrl, thumbStore);
      thumbMemCache.set(id, dataUrl);
      thumbsRestored++;
    } catch {
      failed++;
    }
  }
  for (const [id, entry] of Object.entries(clips)) {
    try {
      const blob = dataUrlToMediaBlob(entry.dataUrl, entry.type);
      await set(id, blob, store);
      const track = getTracks().find(t => t.id === id);
      if (track && !track.sha256) await hashTrackBlob(track, blob);
      clipsRestored++;
    } catch {
      failed++;
    }
  }
  // Anything still without a blob becomes a reusable placeholder for the next re-upload.
  await refreshMediaPlaceholders();
  emit();
  return { clipsRestored, thumbsRestored, failed };
}

export async function wipeMedia() {
  engine.stop();
  await clear(store).catch(() => undefined);
  await clear(thumbStore).catch(() => undefined);
  thumbMemCache.clear();
  lsSet('nova_media_meta', []);
  lsSet('nova_media_positions', {});
  lsSet(MEDIA_PLACEHOLDER_KEY, []);
  lsRemove('nova_media_last_track');
  emit();
}

interface LastPlayedTrack { id: string; time: number; duration: number; rate: number; wasPlaying?: boolean; activeQueue?: string; updatedAt?: number }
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
  thumbMemCache.delete(id);
  await del(id, store).catch(() => undefined);
  await del(id, thumbStore).catch(() => undefined);
  lsSet('nova_media_meta', getTracks().filter(t => t.id !== id));
  dropPlaceholder(id);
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
  loopA: number | null; loopB: number | null; activeQueue: string; error: string | null;
  volume: number; muted: boolean;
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
  artworkUrl?: string;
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

type MediaNotificationHandlers = Pick<NotificationMediaOptions, 'onPlay' | 'onPause' | 'onPrev' | 'onNext' | 'onStop'>;
let activeNotificationHandlers: MediaNotificationHandlers | null = null;
let focusPausedPlayback = false;

function releaseNativeAudioFocus(): void {
  try {
    (window as unknown as { Android?: { abandonMediaAudioFocus?: () => void } }).Android?.abandonMediaAudioFocus?.();
  } catch { /* bridge optional */ }
}

function dispatchAndroidMediaAction(action: string): void {
  const act = String(action || '').trim().toLowerCase();
  if (!act) return;
  const h = activeNotificationHandlers;
  const localHtmlMediaActive = Boolean(engine.el);
  if (act === 'focus_pause') {
    // WebView HTML5 <audio>/<video> already responds to native Chromium OS audio focus loss;
    // ignore focus_pause when local HTML5 media is active so AudioFocusManager cannot self-pause it.
    if (localHtmlMediaActive) return;
    if (h?.onPause) {
      focusPausedPlayback = true;
      h.onPause();
    }
    return;
  }
  if (act === 'focus_resume') {
    if (localHtmlMediaActive || !focusPausedPlayback) return;
    focusPausedPlayback = false;
    h?.onPlay?.();
    return;
  }
  focusPausedPlayback = false;
  if (act === 'play') releaseNativeAudioFocus();
  if (h) {
    if (act === 'play') { h.onPlay?.(); return; }
    if (act === 'pause') { h.onPause?.(); return; }
    if (act === 'previous') { h.onPrev?.(); return; }
    if (act === 'next') { h.onNext?.(); return; }
    if (act === 'stop') { h.onStop?.(); return; }
  }
  if (act === 'play') { if (!engine.playing) engine.toggle(); }
  else if (act === 'pause') { if (engine.playing) engine.toggle(); }
  else if (act === 'previous') engine.prev();
  else if (act === 'next') engine.next();
  else if (act === 'stop') engine.stop();
}

function registerGlasiarMediaReceiver(): void {
  if (typeof window === 'undefined') return;
  const w = window as unknown as {
    __novaMediaNotificationAction?: (action: string) => void;
    __novaPendingMediaNotificationAction?: string | null;
  };
  w.__novaMediaNotificationAction = dispatchAndroidMediaAction;
  if (w.__novaPendingMediaNotificationAction) {
    const pending = w.__novaPendingMediaNotificationAction;
    w.__novaPendingMediaNotificationAction = null;
    dispatchAndroidMediaAction(pending);
  }
}

/** Registers MediaSession hardware/notification-shade playback controls and native bridge hooks for active audio or video. */
export function syncMediaSessionControls(opts: NotificationMediaOptions): void {
  const { playing, title, subtitle = brandText('NOVA Offline Player'), kind, artworkUrl, position = 0, duration = 0, rate = 1 } = opts;
  activeNotificationHandlers = {
    onPlay: opts.onPlay,
    onPause: opts.onPause,
    onPrev: opts.onPrev,
    onNext: opts.onNext,
    onStop: opts.onStop,
  };
  registerGlasiarMediaReceiver();
  try {
    if ('mediaSession' in navigator) {
      const ms = navigator.mediaSession;
      if (typeof MediaMetadata !== 'undefined') {
        const artSrc = artworkUrl || getDefaultPngArtworkUrl();
        const artType = artSrc.startsWith('data:image/jpeg')
          ? 'image/jpeg'
          : artSrc.startsWith('data:image/svg')
            ? 'image/svg+xml'
            : artSrc.startsWith('http')
              ? 'image/jpeg'
              : 'image/png';
        ms.metadata = new MediaMetadata({
          title,
          artist: subtitle,
          album: kind === 'video' ? brandText('NOVA Video Player') : brandText('NOVA Audio Player'),
          artwork: [
            { src: artSrc, sizes: '320x180', type: artType },
            { src: artSrc, sizes: '192x192', type: artType },
          ],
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
  activeNotificationHandlers = null;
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
      Android?: { clearMediaNotification?: () => void; abandonMediaAudioFocus?: () => void };
      NovaMediaBridge?: { updateNotification?: (p: unknown) => void };
    };
    w.AppMint?.mediaNotification?.({ state: 'stopped' });
    w.NovaMediaBridge?.updateNotification?.({ state: 'stopped' });
    w.Android?.clearMediaNotification?.();
    w.Android?.abandonMediaAudioFocus?.();
  } catch { /* ignore */ }
}

class MediaEngine {
  el: HTMLAudioElement | HTMLVideoElement | null = null;
  url: string | null = null;
  currentId: string | null = null;
  playing = false;
  rate = 1;
  shuffle = false;
  repeat: Repeat = 'all';
  sleepAt: number | null = null;
  loopA: number | null = null;
  loopB: number | null = null;
  activeQueue = '__all__';
  error: string | null = null;
  videoHost: HTMLElement | null = null;
  fullVideoHost: HTMLElement | null = null;
  volume = 1;
  muted = false;
  time = 0; duration = 0;
  private sleepTimer: number | null = null;
  private lastPositionSync = 0;
  private lastPosPersist = 0;
  private statTick = 0;
  private statPending = 0;
  private recordNextPlay = false;
  private playSeq = 0;

  constructor() {
    this.restoreLastTrack();
    if (typeof window !== 'undefined') {
      window.addEventListener('nova:yt-audio-play', () => {
        if (this.el && !this.el.paused) this.el.pause();
      });
      document.addEventListener('visibilitychange', () => {
        if (this.currentId && this.playing) {
          this.syncNotification(true);
          if (document.hidden && this.el && this.el.paused && isRecentExternalNavIntent()) {
            void this.el.play().catch(() => undefined);
          }
        }
      });
      // Save exact playback state & position before page unload; never kill active
      // background playback simply because user opened an external link.
      const shutdown = () => {
        const wasPlaying = this.playing && !this.error;
        const currentSaved = lsGet<LastPlayedTrack | null>('nova_media_last_track', null);
        // Only overwrite the stored session on unload if media was actively playing, or the
        // stored track still matches the in-memory currentId (prevents stale paused instances
        // from clobbering freshly restored/seeded state).
        if (wasPlaying || (this.currentId && currentSaved?.id === this.currentId)) {
          this.persistLastTrack(true, wasPlaying);
        }
        if (isRecentExternalNavIntent(15000)) return;
        try { this.el?.pause(); } catch { /* already gone */ }
        this.playing = false;
        try { clearMediaSessionControls(); } catch { /* bridge absent */ }
        dismissPostedNotifications();
      };
      window.addEventListener('pagehide', shutdown);
      window.addEventListener('beforeunload', shutdown);
      // A previous session may have crashed mid-play: start with a clean shade unless auto-resuming.
      if (!this.playing) {
        try { (window as unknown as { Android?: { clearMediaNotification?: () => void } }).Android?.clearMediaNotification?.(); } catch { /* no bridge */ }
      }
    }
  }

  setActiveQueue(queue: string) {
    this.activeQueue = queue || '__all__';
    emit();
  }

  getQueueTracks(): TrackMeta[] {
    const all = getTracks();
    const q = this.activeQueue;
    if (!q || q === '__all__') return all;
    if (q === '__liked__') {
      const liked = new Set(getLikedTrackIds());
      const only = all.filter(t => liked.has(t.id));
      return only.length > 0 ? only : all;
    }
    if (q === 'song' || q === 'other') return all.filter(t => resolveTrackCategory(t) === q);
    if (q === 'audio' || q === 'video') return all.filter(t => t.kind === q);
    const matching = all.filter(t => t.playlist === q);
    return matching.length > 0 ? matching : all;
  }

  refreshNotification() {
    this.syncNotification(true);
  }

  /** Restores the previously active track metadata & position across reloads, auto-resuming if it was playing. */
  restoreLastTrack() {
    const saved = lsGet<LastPlayedTrack | null>('nova_media_last_track', null);
    if (!saved?.id) return;
    const track = getTracks().find(t => t.id === saved.id);
    if (!track) { saveLastTrack(null); return; }
    this.currentId = saved.id;
    this.activeQueue = saved.activeQueue || '__all__';
    const restoredTime = Number.isFinite(saved.time) && saved.time > 0 ? saved.time : getSavedPosition(saved.id);
    this.time = Math.max(0, restoredTime);
    this.duration = Number.isFinite(saved.duration) ? Math.max(0, saved.duration) : 0;
    this.rate = RATES.includes(saved.rate) ? saved.rate : 1;
    this.playing = false;
    const autoResumeOn = lsGet<Record<string, { autoResumeMedia?: boolean }>>('nova_settings', {})?.experimental?.autoResumeMedia !== false;
    const ytSaved = lsGet<{ wasPlaying?: boolean; updatedAt?: number } | null>('nova_yt_last_session', null);
    const localNewer = !ytSaved?.wasPlaying || (saved.updatedAt ?? 0) >= (ytSaved.updatedAt ?? 0);
    if (saved.wasPlaying && autoResumeOn && localNewer && typeof window !== 'undefined') {
      savePosition(saved.id, this.time, this.duration);
      const kick = () => {
        if (this.playing || this.currentId !== saved.id) return;
        void this.play(saved.id);
      };
      window.setTimeout(kick, 250);
      window.addEventListener('pointerdown', kick, { once: true });
      window.addEventListener('keydown', kick, { once: true });
    }
  }

  private persistLastTrack(force = false, wasPlayingOverride?: boolean) {
    if (!this.currentId) return;
    const now = Date.now();
    if (!force && now - this.lastPosPersist < 2500) return;
    this.lastPosPersist = now;
    saveLastTrack({
      id: this.currentId,
      time: Math.max(0, this.time),
      duration: this.duration,
      rate: this.rate,
      wasPlaying: wasPlayingOverride ?? (this.playing && !this.error),
      activeQueue: this.activeQueue,
      updatedAt: now,
    });
  }

  private syncNotification(force = false) {
    const meta = getTracks().find(t => t.id === this.currentId);
    if (!meta) return;
    const now = Date.now();
    if (!force && now - this.lastPositionSync < 900) return;
    this.lastPositionSync = now;
    const thumb = meta.kind === 'video' ? (thumbMemCache.get(meta.id) || undefined) : undefined;
    syncMediaSessionControls({
      playing: this.playing,
      title: meta.name,
      subtitle: brandText(`${meta.playlist ? `${meta.playlist} · ` : ''}${meta.kind === 'video' ? 'Video' : 'Audio'} · NOVA Media Player`),
      kind: meta.kind,
      artworkUrl: thumb,
      position: this.time,
      duration: this.duration,
      rate: this.rate,
      onPlay: () => { releaseNativeAudioFocus(); if (this.el) void this.el.play(); else this.toggle(); },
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
      const old = this.el;
      this.el = null;
      try {
        old.pause();
        old.removeAttribute('src');
        old.load();
        old.remove();
      } catch { /* already gone */ }
    }
    if (this.url) { URL.revokeObjectURL(this.url); this.url = null; }
  }

  async play(id: string, queueOverride?: string) {
    const meta = getTracks().find(t => t.id === id);
    if (!meta) return;
    // Every play() call takes a fresh token: slower IndexedDB/thumbnail lookups from an
    // earlier tap must never overwrite the element, UI state or notification of the latest one.
    const seq = ++this.playSeq;
    if (queueOverride !== undefined) this.activeQueue = queueOverride || '__all__';
    this.error = null;
    if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('nova:local-media-play'));
    const blob = await get<Blob>(id, store);
    if (seq !== this.playSeq) return;
    if (!blob) {
      this.error = 'Media file missing from offline storage.';
      this.playing = false;
      toast('File missing', { body: 'This track’s media could not be found in local storage.' });
      emit();
      return;
    }
    const thumb = meta.kind === 'video' ? await getCachedTrackThumb(id) : null;
    if (seq !== this.playSeq) return;
    if (meta.kind === 'video' && !thumb) {
      void ensureVideoThumbnail(meta).then(gen => {
        if (gen && this.el instanceof HTMLVideoElement && this.currentId === id) {
          this.el.poster = gen;
        }
      });
    }
    this.unload();
    this.currentId = id;
    this.loopA = null;
    this.loopB = null;
    this.statTick = 0;
    this.statPending = 0;
    this.recordNextPlay = true;
    this.persistLastTrack(true);
    const mime = normalizeMediaMime(blob.type || meta.mime, meta.fileName || meta.name, meta.kind);
    const typedBlob = blob.type === mime ? blob : blob.slice(0, blob.size, mime);
    this.url = URL.createObjectURL(typedBlob);
    const el = meta.kind === 'video' ? document.createElement('video') : new Audio();
    el.preload = 'metadata';
    el.playbackRate = this.rate;
    el.volume = this.volume;
    el.muted = this.muted;
    if (el instanceof HTMLVideoElement) {
      el.playsInline = true;
      el.controls = true;
      el.poster = thumb || createVideoFallbackPoster(meta.name);
      el.style.width = '100%';
      el.style.borderRadius = '12px';
      el.style.maxHeight = '260px';
      el.style.background = '#050814';
      el.style.objectFit = 'contain';
    }
    // Stale events from an unloaded element must be ignored so old pause/error events
    // can never flip the newly selected track's UI, session metadata or saved position.
    el.addEventListener('timeupdate', () => {
      if (this.el !== el) return;
      this.time = el.currentTime;
      this.duration = Number.isFinite(el.duration) ? el.duration : 0;
      // Listening intelligence: only count real forward progress (< 5 s steps),
      // so seeking forward never inflates the recap numbers.
      if (!el.paused) {
        const delta = el.currentTime - this.statTick;
        if (delta > 0 && delta < 5) {
          this.statPending += delta;
          if (this.statPending >= 10) {
            recordMediaListening(id, this.statPending);
            this.statPending = 0;
          }
        }
      }
      this.statTick = el.currentTime;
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
      if (this.el !== el) return;
      if (this.statPending > 0) { recordMediaListening(id, this.statPending); this.statPending = 0; }
      savePosition(id, 0, this.duration);
      this.onEnded();
    });
    el.addEventListener('play', () => {
      if (this.el !== el) return;
      releaseNativeAudioFocus();
      if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('nova:local-media-play'));
      this.playing = true;
      this.error = null;
      this.statTick = el.currentTime;
      if (this.recordNextPlay) {
        this.recordNextPlay = false;
        recordMediaPlay(id);
      }
      this.persistLastTrack(true);
      this.syncNotification(true);
      emit();
    });
    el.addEventListener('pause', () => {
      if (this.el !== el) return;
      if (document.hidden && isRecentExternalNavIntent()) {
        // Browser briefly blurred for external link — immediately preserve audio focus
        void el.play().catch(() => undefined);
        return;
      }
      this.playing = false;
      if (this.statPending > 0) { recordMediaListening(id, this.statPending); this.statPending = 0; }
      savePosition(id, el.currentTime, el.duration || 0);
      this.persistLastTrack(true, false);
      this.syncNotification(true);
      emit();
    });
    el.addEventListener('error', () => {
      if (this.el !== el) return;
      this.playing = false;
      this.error = meta.kind === 'video'
        ? 'This video’s codec/container cannot be decoded on this phone (try MP4/WebM H.264).'
        : 'Audio track failed to decode.';
      this.syncNotification(true);
      toast('Playback error', { body: this.error });
      emit();
    });
    el.addEventListener('loadedmetadata', () => {
      if (this.el !== el) return;
      this.duration = Number.isFinite(el.duration) ? el.duration : 0;
      if (this.duration > 0 && (!meta.duration || Math.abs(meta.duration - this.duration) > 1)) {
        updateTrackFields(id, { duration: Math.round(this.duration) });
      }
      const savedPos = getSavedPosition(id);
      if (savedPos > 1 && savedPos < this.duration - 2) {
        el.currentTime = savedPos;
        this.time = savedPos;
      }
      this.syncNotification(true);
      emit();
    });
    this.el = el;
    el.src = this.url;
    if (meta.kind === 'video') {
      this.attachVideo();
    }
    try {
      await el.play();
    } catch (err) {
      if (this.el === el && !this.error) {
        this.playing = false;
        if ((err as { name?: string } | null)?.name !== 'AbortError') {
          this.error = meta.kind === 'video'
            ? 'This video’s codec/container cannot be decoded on this phone (try MP4/WebM H.264).'
            : 'Audio track failed to start on this device.';
        }
        this.syncNotification(true);
      }
    }
    if (seq !== this.playSeq) return;
    this.syncNotification(true);
    emit();
  }
  attachVideo() {
    if (!(this.el instanceof HTMLVideoElement)) return;
    // The full-screen Now Playing sheet temporarily borrows the element so the
    // same <video> keeps playing while it is relocated between hosts.
    const full = this.fullVideoHost;
    const host = full ?? this.videoHost;
    if (!host) return;
    host.innerHTML = '';
    this.el.style.width = '100%';
    this.el.style.display = 'block';
    this.el.style.borderRadius = full ? '0px' : '12px';
    this.el.style.maxHeight = full ? 'min(56dvh, 420px)' : '260px';
    this.el.style.background = '#050814';
    this.el.style.objectFit = 'contain';
    host.appendChild(this.el);
  }
  private onEnded() {
    if (this.repeat === 'one' && this.currentId) { void this.play(this.currentId); return; }
    this.next(true);
  }
  next(auto = false) {
    const list = this.getQueueTracks();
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
    const list = this.getQueueTracks();
    if (!list.length) return;
    if (this.el && this.el.currentTime > 3) { this.el.currentTime = 0; return; }
    const idx = list.findIndex(t => t.id === this.currentId);
    const safeIdx = idx < 0 ? 0 : idx;
    void this.play(list[(safeIdx - 1 + list.length) % list.length].id);
  }
  toggle() {
    if (this.error && this.currentId && getTracks().some(t => t.id === this.currentId)) {
      void this.play(this.currentId);
      return;
    }
    if (!this.el) {
      const list = this.getQueueTracks();
      const targetId = this.currentId && getTracks().some(t => t.id === this.currentId) ? this.currentId : list[0]?.id;
      if (targetId) void this.play(targetId);
      return;
    }
    if (this.el.paused) {
      releaseNativeAudioFocus();
      if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('nova:local-media-play'));
      void this.el.play();
    } else {
      this.el.pause();
    }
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
  setVolume(v: number) {
    this.volume = Math.max(0, Math.min(1, Number.isFinite(v) ? v : 1));
    if (this.volume > 0) this.muted = false;
    if (this.el) {
      this.el.volume = this.volume;
      this.el.muted = this.muted;
    }
    emit();
  }
  toggleMute() {
    if (this.volume === 0) {
      this.volume = 0.7;
      this.muted = false;
    } else {
      this.muted = !this.muted;
    }
    if (this.el) {
      this.el.volume = this.volume;
      this.el.muted = this.muted;
    }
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
    this.playSeq += 1;
    if (this.currentId && this.statPending > 0) {
      recordMediaListening(this.currentId, this.statPending);
    }
    this.statPending = 0;
    this.statTick = 0;
    this.recordNextPlay = false;
    this.unload();
    this.currentId = null; this.playing = false; this.time = 0; this.duration = 0; this.error = null;
    saveLastTrack(null);
    clearMediaSessionControls();
    dismissPostedNotifications();
    emit();
  }
  snapshot(): MediaSnapshot {
    return {
      track: getTracks().find(t => t.id === this.currentId) ?? null,
      playing: this.playing, time: this.time, duration: this.duration,
      rate: this.rate, shuffle: this.shuffle, repeat: this.repeat, sleepAt: this.sleepAt,
      loopA: this.loopA, loopB: this.loopB, activeQueue: this.activeQueue, error: this.error,
      volume: this.volume, muted: this.muted,
    };
  }
}
export const engine = new MediaEngine();
registerGlasiarMediaReceiver();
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
  const thumb = useTrackThumb(s.track);
  if (!s.track || hidden) return null;
  const pct = s.duration ? (s.time / s.duration) * 100 : 0;
  return (
    <div className="fixed bottom-[72px] left-1/2 z-40 w-full max-w-[430px] -translate-x-1/2 px-3 pb-1" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <div className="bento anim-pop overflow-hidden border-[var(--accent)]/35 bg-[color-mix(in_srgb,var(--bg)_95%,var(--accent)_5%)] shadow-2xl backdrop-blur-xl">
        <div className="h-[2.5px] w-full bg-white/5"><div className="grad h-full transition-[width]" style={{ width: `${pct}%` }} /></div>
        <div className="flex items-center gap-1.5 px-2 py-1.5">
          <button onClick={onOpen} aria-label="Show track preview" className="relative h-9 w-11 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-[#0b1024]">
            {s.track.kind === 'video' ? (
              <img src={thumb || createVideoFallbackPoster(s.track.name)} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="grad grid h-full w-full place-items-center text-white opacity-85"><Music2 size={14} /></div>
            )}
          </button>
          <button onClick={onOpen} className="min-w-0 flex-1 text-left" aria-label="Open media player">
            <div className="truncate text-[11px] font-semibold">{s.track.name}</div>
            <div className="truncate text-[9px] text-[var(--muted)] tabular">
              {!s.playing && !engine.el ? (resolveTrackCategory(s.track) === 'other' && s.time > 0 ? 'Resume · ' : 'Saved · ') : ''}{fmtClock(s.time)}{s.duration ? ` / ${fmtClock(s.duration)}` : ''}{s.track.playlist ? ` · ${s.track.playlist}` : ''}{s.rate !== 1 ? ` · ${s.rate}×` : ''}
            </div>
          </button>
          <button onClick={() => engine.skipBy(-10)} aria-label="Rewind 10 seconds" className="grid h-9 w-7 place-items-center rounded-lg text-[var(--muted)] hover:text-white"><RotateCcw size={13} /></button>
          <button onClick={() => engine.prev()} aria-label="Previous track" className="grid h-9 w-7 place-items-center rounded-lg text-[var(--muted)] hover:text-white"><SkipBack size={14} /></button>
          <button onClick={() => engine.toggle()} aria-label={s.playing ? 'Pause' : 'Play'} className="grad grid h-9 w-9 shrink-0 place-items-center rounded-full text-white shadow-lg">
            {s.playing ? <Pause size={15} /> : <Play size={15} className="ml-0.5" />}
          </button>
          <button onClick={() => engine.next()} aria-label="Next track" className="grid h-9 w-7 place-items-center rounded-lg text-[var(--muted)] hover:text-white"><SkipForward size={14} /></button>
          <button onClick={() => engine.cycleRate()} aria-label="Playback speed" className="h-9 min-w-7 rounded-lg px-1 text-[10px] font-bold text-[var(--accent-2)]">{s.rate}×</button>
          {s.track.kind === 'video' && (
            <button onClick={onOpen} aria-label="Show video" className="grid h-9 w-6 place-items-center text-[var(--accent-2)]"><Video size={13} /></button>
          )}
          <button onClick={() => engine.stop()} aria-label="Close player" className="grid h-9 w-7 place-items-center text-[var(--muted)] hover:text-[var(--bad)]"><X size={14} /></button>
        </div>
      </div>
    </div>
  );
}