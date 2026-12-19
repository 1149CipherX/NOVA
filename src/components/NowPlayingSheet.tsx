import {
  ChevronDown, Gauge, Heart, Info, ListMusic, Moon, Music2, Pause, Play, Repeat, Repeat1,
  RotateCcw, RotateCw, Share2, Shuffle, SkipBack, SkipForward, Square, Video, Volume2, VolumeX,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type ButtonHTMLAttributes, type CSSProperties, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useDailyLogo } from '@/lib/dailyLogo';
import {
  createVideoFallbackPoster, engine, getTrackStat, getUpNextTracks, isTrackLiked,
  resolveTrackCategory, toggleLikedTrack, useMediaState, useTrackThumb, type TrackMeta,
} from '@/lib/mediaPlayer';
import { getSettings } from '@/lib/storage';
import { useBrand } from '@/lib/brand';
import { copyText, fmtBytes, fmtClock, timeAgo, toast } from '@/lib/utils';
import { cn } from '@/utils/cn';

function Equalizer({ active }: { active: boolean }) {
  return (
    <span className={cn('nova-eq flex h-6 items-end gap-[3px]', !active && 'opacity-40')} aria-hidden="true">
      {[0, 1, 2, 3, 4].map(i => (
        <span
          key={i}
          className="w-[3px] rounded-full bg-white/90"
          style={{ height: `${8 + ((i * 7) % 13)}px`, animationDelay: `${i * 0.16}s`, animationPlayState: active ? 'running' : 'paused' }}
        />
      ))}
    </span>
  );
}

function QueueRow({ track, onPlay }: { track: TrackMeta; onPlay: () => void }) {
  const thumb = useTrackThumb(track);
  return (
    <button type="button" onClick={onPlay} className="flex w-full items-center gap-2.5 rounded-xl px-1.5 py-1.5 text-left transition hover:bg-white/[.06] active:scale-[.99]">
      <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-white/[.05]">
        {track.kind === 'video' ? (
          <img src={thumb || createVideoFallbackPoster(track.name)} alt="" className="h-full w-full object-cover" />
        ) : (
          <span className="grid h-full w-full place-items-center text-[var(--accent-2)]"><Music2 size={14} /></span>
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[11.5px] font-semibold text-white">{track.name}</span>
        <span className="block truncate text-[9px] text-white/55">
          {resolveTrackCategory(track) === 'other' ? 'Movies & Other' : 'Song'}{track.playlist ? ` · ${track.playlist}` : ''}{track.duration ? ` · ${fmtClock(track.duration)}` : ''}
        </span>
      </span>
      <Play size={13} className="shrink-0 text-white/60" />
    </button>
  );
}

function ToolPill({ active, children, ...rest }: { active?: boolean; children: ReactNode } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...rest}
      className={cn(
        'inline-flex min-h-8 items-center gap-1 rounded-full border px-2.5 text-[10px] font-bold transition active:scale-95',
        active
          ? 'border-[var(--accent-2)]/60 bg-[var(--accent-2)]/15 text-[var(--accent-2)]'
          : 'border-white/15 bg-white/[.06] text-white/80 hover:bg-white/[.12]',
        rest.className,
      )}
    >
      {children}
    </button>
  );
}

/**
 * Full-screen NOVA Music Now Playing sheet.
 * Opened explicitly (never auto-opened) so the compact library stays usable.
 * Portalled to <body> and covers the whole viewport, including video playback.
 */
export function NowPlayingSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { src: logoUrl } = useDailyLogo();
  const b = useBrand();
  const s = useMediaState();
  const thumb = useTrackThumb(s.track);
  const [liked, setLiked] = useState(false);
  const [sleepChoice, setSleepChoice] = useState(0);
  const [panel, setPanel] = useState<'queue' | 'details'>('queue');
  const [dragY, setDragY] = useState(0);
  const dragRef = useRef<{ id: number; y: number } | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const videoHostRef = useRef<HTMLDivElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  const exp = getSettings().experimental ?? {};
  const queueEnabled = exp.musicQueueShelf !== false;
  const glowEnabled = exp.musicArtworkGlow !== false;
  const isOther = resolveTrackCategory(s.track) === 'other';
  const stat = useMemo(() => (s.track ? getTrackStat(s.track.id) : undefined), [s.track?.id]);
  const upNext = useMemo(
    () => (open && s.track && queueEnabled ? getUpNextTracks(9) : []),
    [open, s.track?.id, s.activeQueue, queueEnabled],
  );

  useEffect(() => {
    setLiked(s.track ? isTrackLiked(s.track.id) : false);
  }, [s.track?.id, open]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); onClose(); return; }
      const t = e.target as HTMLElement | null;
      if (t && t.closest('input, select, textarea, button, a, [contenteditable="true"]')) return;
      if (e.key === ' ') { e.preventDefault(); engine.toggle(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); engine.skipBy(-5); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); engine.skipBy(5); }
      else if (e.key === 'm' || e.key === 'M') engine.toggleMute();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  // Focus management: move focus into the dialog and restore it on close.
  useEffect(() => {
    if (!open) return;
    restoreFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const t = window.setTimeout(() => closeBtnRef.current?.focus({ preventScroll: true }), 40);
    return () => {
      window.clearTimeout(t);
      restoreFocusRef.current?.focus?.({ preventScroll: true });
    };
  }, [open]);

  useEffect(() => {
    if (!open) setDragY(0);
  }, [open]);

  useEffect(() => {
    if (!s.sleepAt && sleepChoice !== 0) setSleepChoice(0);
  }, [s.sleepAt]);

  // Lend the live <video> element to the sheet while it is open, then return it.
  useEffect(() => {
    if (!open) return;
    const host = videoHostRef.current;
    if (!host) return;
    engine.fullVideoHost = host;
    engine.attachVideo();
    return () => {
      if (engine.fullVideoHost === host) {
        engine.fullVideoHost = null;
        engine.attachVideo();
      }
    };
  }, [open, s.track?.id, s.track?.kind]);

  const beginDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, input, select, a')) return;
    dragRef.current = { id: e.pointerId, y: e.clientY };
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* pointer capture optional */ }
  };
  const moveDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d || d.id !== e.pointerId) return;
    const dy = e.clientY - d.y;
    if (dy > 0) setDragY(Math.min(dy, 220));
  };
  const endDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d || d.id !== e.pointerId) return;
    dragRef.current = null;
    const dy = Math.max(0, e.clientY - d.y);
    setDragY(0);
    if (dy > 96) onClose();
  };

  if (!open) return null;
  if (typeof document === 'undefined') return null;

  const track = s.track;
  const artwork = track
    ? track.kind === 'video'
      ? thumb || createVideoFallbackPoster(track.name)
      : logoUrl
    : logoUrl;
  const hasVideoElement = Boolean(track && track.kind === 'video' && engine.el && engine.currentId === track.id);
  const duration = Math.max(0, s.duration || 0);
  const pct = duration > 0 ? Math.min(100, Math.max(0, (s.time / duration) * 100)) : 0;
  const volPct = Math.round((s.muted ? 0 : s.volume) * 100);
  const queueLabel = s.activeQueue === '__liked__' ? 'Liked songs' : s.activeQueue !== '__all__' ? s.activeQueue : 'Library';
  const categoryLabel = track
    ? `${isOther ? 'Movies & Other · Start where you left' : 'Song · plays from 0:00'}${track.playlist ? ` · ${track.playlist}` : ''}`
    : '';
  const copyTrack = () => {
    if (!track) return;
    void copyText(`${track.name} — ${b('NOVA Music')}`).then(ok => ok && toast('Track info copied'));
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[75] flex flex-col overflow-hidden bg-[#04060f] text-white"
      role="dialog"
      aria-modal="true"
      aria-label="Now playing"
    >
      {/* Immersive ambient backdrop */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
        <div
          className="absolute -left-24 -top-24 h-72 w-72 rounded-full opacity-60 blur-3xl"
          style={{ background: 'radial-gradient(circle, color-mix(in srgb, var(--accent) 78%, transparent), transparent 68%)' }}
        />
        <div
          className="absolute -bottom-28 -right-24 h-80 w-80 rounded-full opacity-55 blur-3xl"
          style={{ background: 'radial-gradient(circle, color-mix(in srgb, var(--accent-2) 72%, transparent), transparent 68%)' }}
        />
        <img
          src={artwork}
          alt=""
          className="absolute left-1/2 top-[34%] h-[92vw] max-h-[540px] w-[92vw] max-w-[540px] -translate-x-1/2 -translate-y-1/2 scale-125 object-contain opacity-[.17] blur-3xl saturate-150"
          style={{ opacity: track?.kind === 'video' ? 0.22 : 0.17 }}
        />
        <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_0%,transparent_32%,rgba(2,4,12,.78)_100%)]" />
      </div>

      <div
        className="relative mx-auto flex min-h-0 w-full max-w-[430px] flex-1 flex-col"
        style={{
          transform: dragY ? `translateY(${dragY}px)` : undefined,
          transition: dragY ? 'none' : 'transform .24s cubic-bezier(.2,.8,.2,1)',
        }}
      >
        <div className="no-scrollbar flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-[max(.4rem,env(safe-area-inset-top))]">
          {/* Top bar + swipe-down handle */}
          <div
            className="relative flex touch-none select-none flex-col items-center pb-1.5"
            onPointerDown={beginDrag}
            onPointerMove={moveDrag}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
          >
            <span className="mb-1.5 h-1 w-10 rounded-full bg-white/25" aria-hidden="true" />
            <div className="flex w-full items-center justify-between gap-2">
              <button
                ref={closeBtnRef}
                type="button"
                onClick={onClose}
                aria-label="Close now playing"
                className="grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-white/[.08] text-white/90 transition hover:bg-white/15 active:scale-95"
              >
                <ChevronDown size={20} />
              </button>
              <div className="min-w-0 flex-1 px-1 text-center">
                <p className="text-[8.5px] font-bold uppercase tracking-[0.24em] text-white/55">Now playing</p>
                <p className="truncate text-[10px] font-semibold text-white/80">
                  {track?.playlist || (s.activeQueue !== '__all__' ? s.activeQueue : b('NOVA Music · Offline'))}
                </p>
              </div>
              <button
                type="button"
                onClick={copyTrack}
                disabled={!track}
                aria-label="Copy track info"
                className="grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-white/[.08] text-white/90 transition hover:bg-white/15 active:scale-95 disabled:opacity-35"
              >
                <Share2 size={16} />
              </button>
            </div>
          </div>

          {!track ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 py-10 text-center">
              <div className="relative">
                {glowEnabled && (
                  <div className="nova-art-glow pointer-events-none absolute -inset-6 -z-10 rounded-full bg-[var(--accent-2)]/25 blur-2xl" aria-hidden="true" />
                )}
                <div className="relative grid h-[148px] w-[148px] place-items-center overflow-hidden rounded-[34px] border border-white/15 bg-[radial-gradient(circle_at_50%_38%,#16203f,#060a16_74%)] p-3 shadow-2xl">
                  <img src={logoUrl} alt={b('NOVA Emblem Logo')} className="h-full w-full object-contain drop-shadow-[0_0_18px_rgba(80,160,255,.5)]" draggable={false} />
                </div>
              </div>
              <p className="mt-1 text-[15px] font-bold">Nothing is playing yet</p>
              <p className="max-w-[250px] text-[11px] leading-relaxed text-white/60">
                Pick a song or video in the library and the full {b('NOVA Music')} player opens here — with artwork, live video, queue and sleep timer.
              </p>
              <button type="button" onClick={onClose} className="grad rounded-full px-5 py-2.5 text-[11px] font-bold text-white shadow-lg active:scale-95">
                Back to library
              </button>
            </div>
          ) : (
            <>
              {/* Stage: neon logo artwork for audio, live video for clips */}
              {track.kind === 'video' ? (
                <div className="relative mx-auto mt-1.5 w-full">
                  {glowEnabled && (
                    <div className="nova-art-glow pointer-events-none absolute -inset-3 -z-10 rounded-[30px] bg-[var(--accent-2)]/20 blur-2xl" aria-hidden="true" />
                  )}
                  <div className="relative overflow-hidden rounded-[24px] border border-white/15 bg-black/65 shadow-[0_28px_60px_-22px_rgba(0,0,0,.9)]">
                    <div ref={videoHostRef} className={hasVideoElement ? 'flex w-full items-center justify-center bg-black' : 'hidden'} />
                    {!hasVideoElement && (
                      <button
                        type="button"
                        onClick={() => void engine.play(track.id)}
                        aria-label={`Play video ${track.name} in full player`}
                        className="group relative block aspect-video w-full overflow-hidden text-left"
                      >
                        <img src={artwork} alt={track.name} className="h-full w-full object-cover" />
                        <span className="absolute inset-0 grid place-items-center bg-gradient-to-t from-black/75 via-black/20 to-transparent">
                          <span className="grad grid h-14 w-14 place-items-center rounded-full text-white shadow-2xl transition group-active:scale-95">
                            <Play size={24} className="ml-0.5" />
                          </span>
                        </span>
                        <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/45 px-2 py-1 text-[8.5px] font-bold uppercase tracking-[.16em] text-white/80 backdrop-blur">
                          <Video size={10} className="text-[var(--accent-2)]" /> Video
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="relative mx-auto mt-1.5 w-full max-w-[min(72vw,290px)]">
                  {glowEnabled && (
                    <>
                      <div className="nova-art-glow pointer-events-none absolute -inset-7 -z-10 rounded-full bg-[var(--accent-2)]/25 blur-2xl" aria-hidden="true" />
                      <div className="nova-np-halo pointer-events-none absolute -inset-3 -z-10 rounded-[38px] opacity-55 blur-lg" aria-hidden="true" />
                    </>
                  )}
                  <div className={cn('nova-np-cover relative aspect-square w-full overflow-hidden rounded-[30px] border border-white/15 shadow-[0_30px_70px_-24px_rgba(0,0,0,.95)]', s.playing && 'is-playing')}>
                    <img
                      src={logoUrl}
                      alt={b('NOVA Emblem Logo')}
                      className="nova-np-logo relative h-full w-full object-contain p-2.5 drop-shadow-[0_0_28px_rgba(90,160,255,.42)]"
                      draggable={false}
                    />
                    <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full border border-white/12 bg-black/40 px-2 py-1 text-[8px] font-bold uppercase tracking-[.18em] text-white/75 backdrop-blur">
                      {b('NOVA Music')}
                    </span>
                    {s.playing && (
                      <div className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full border border-white/10 bg-black/45 px-2 py-1.5 backdrop-blur">
                        <Equalizer active />
                        <span className="text-[8.5px] font-bold uppercase tracking-[.14em] text-white/75">Playing</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Track identity */}
              <div className="mt-4 flex items-start gap-2.5">
                <div className="min-w-0 flex-1">
                  <h2 className="truncate text-[18px] font-bold leading-tight tracking-tight">{track.name}</h2>
                  <p className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[10px] text-white/60">
                    <span className="truncate">{categoryLabel}</span>
                    <span className="shrink-0 rounded-md border border-white/15 bg-white/[.07] px-1.5 py-px text-[8px] font-bold uppercase tracking-[.12em] text-white/75">
                      {track.kind === 'video' ? 'Video' : 'Audio'}
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setLiked(toggleLikedTrack(track.id))}
                  aria-label={liked ? `Unlike ${track.name}` : `Like ${track.name}`}
                  aria-pressed={liked}
                  className={cn(
                    'grid h-11 w-11 shrink-0 place-items-center rounded-full border transition active:scale-90',
                    liked ? 'border-[#fb7185]/45 bg-[#fb7185]/15' : 'border-white/12 bg-white/[.07] hover:bg-white/[.12]',
                  )}
                >
                  <Heart size={19} className={cn(liked ? 'fill-[#fb7185] text-[#fb7185]' : 'text-white/90')} />
                </button>
              </div>

              {/* Progress */}
              <div className="mt-3">
                <input
                  type="range"
                  min={0}
                  max={duration || 1}
                  step={0.5}
                  value={Math.min(s.time, duration || s.time)}
                  onChange={e => engine.seek(Number(e.target.value))}
                  aria-label="Seek in full player"
                  className="nova-seek w-full"
                  style={{ '--pct': `${pct}%` } as CSSProperties}
                />
                <div className="mt-0.5 flex items-center justify-between text-[10px] tabular">
                  <span className="font-semibold text-white/80">{fmtClock(s.time)}</span>
                  <span className="text-white/45">-{fmtClock(Math.max(0, duration - s.time))}</span>
                </div>
              </div>

              {/* Transport */}
              <div className="mt-1 flex items-center justify-between gap-0.5">
                <button type="button" onClick={() => engine.toggleShuffle()} aria-label="Shuffle queue" aria-pressed={s.shuffle} className={cn('grid h-10 w-10 place-items-center rounded-full transition active:scale-90', s.shuffle ? 'text-[var(--accent-2)]' : 'text-white/55 hover:text-white')}>
                  <Shuffle size={17} />
                </button>
                <button type="button" onClick={() => engine.prev()} aria-label="Previous track" className="grid h-11 w-10 place-items-center rounded-full text-white/90 transition hover:bg-white/10 active:scale-90">
                  <SkipBack size={22} />
                </button>
                <button type="button" onClick={() => engine.skipBy(-10)} aria-label="Rewind 10 seconds" className="grid h-10 w-10 place-items-center rounded-full text-white/70 transition hover:bg-white/10 active:scale-90">
                  <RotateCcw size={17} />
                </button>
                <button
                  type="button"
                  onClick={() => engine.toggle()}
                  aria-label={s.playing ? 'Pause' : 'Play'}
                  className="grad grid h-[62px] w-[62px] shrink-0 place-items-center rounded-full text-white shadow-[0_18px_40px_-14px_var(--glow)] transition active:scale-95"
                >
                  {s.playing ? <Pause size={26} /> : <Play size={26} className="ml-0.5" />}
                </button>
                <button type="button" onClick={() => engine.skipBy(10)} aria-label="Forward 10 seconds" className="grid h-10 w-10 place-items-center rounded-full text-white/70 transition hover:bg-white/10 active:scale-90">
                  <RotateCw size={17} />
                </button>
                <button type="button" onClick={() => engine.next()} aria-label="Next track" className="grid h-11 w-10 place-items-center rounded-full text-white/90 transition hover:bg-white/10 active:scale-90">
                  <SkipForward size={22} />
                </button>
                <button type="button" onClick={() => engine.cycleRepeat()} aria-label={`Repeat mode: ${s.repeat}`} className={cn('grid h-10 w-10 place-items-center rounded-full transition active:scale-90', s.repeat !== 'off' ? 'text-[var(--accent-2)]' : 'text-white/55 hover:text-white')}>
                  {s.repeat === 'one' ? <Repeat1 size={17} /> : <Repeat size={17} />}
                </button>
              </div>

              {/* Volume */}
              <div className="mt-2.5 flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[.04] px-2.5 py-1">
                <button
                  type="button"
                  onClick={() => engine.toggleMute()}
                  aria-label={s.muted || s.volume === 0 ? 'Unmute' : 'Mute'}
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-white/75 transition hover:bg-white/10 hover:text-white active:scale-90"
                >
                  {s.muted || s.volume === 0 ? <VolumeX size={16} /> : <Volume2 size={16} />}
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={s.muted ? 0 : s.volume}
                  onChange={e => engine.setVolume(Number(e.target.value))}
                  aria-label="Volume"
                  className="nova-seek nova-seek-sm min-w-0 flex-1"
                  style={{ '--pct': `${volPct}%` } as CSSProperties}
                />
                <span className="w-8 shrink-0 text-right text-[9.5px] font-bold tabular text-white/55">{volPct}%</span>
              </div>

              {/* Secondary tools */}
              <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5">
                <ToolPill onClick={() => engine.cycleRate()} aria-label={`Playback speed ${s.rate}×`}>
                  <Gauge size={12} /> {s.rate}×
                </ToolPill>
                <ToolPill onClick={() => engine.setLoopA()} active={s.loopA !== null} aria-label="Set loop point A">
                  A{s.loopA !== null ? ` ${fmtClock(s.loopA)}` : ''}
                </ToolPill>
                <ToolPill onClick={() => engine.setLoopB()} active={s.loopB !== null} aria-label="Set loop point B">
                  B{s.loopB !== null ? ` ${fmtClock(s.loopB)}` : ''}
                </ToolPill>
                {(s.loopA !== null || s.loopB !== null) && (
                  <ToolPill onClick={() => engine.clearLoop()} aria-label="Clear A-B loop">Clear loop</ToolPill>
                )}
                <label className="inline-flex min-h-8 items-center gap-1 rounded-full border border-white/15 bg-white/[.06] px-2.5 text-[10px] font-bold text-white/80">
                  <Moon size={12} />
                  <select
                    value={sleepChoice}
                    aria-label="Sleep timer in full player"
                    className="bg-transparent text-[10px] font-bold text-white/85 outline-none"
                    onChange={e => {
                      const v = Number(e.target.value);
                      setSleepChoice(v);
                      engine.setSleep(v || null);
                      if (v) toast(`Sleep timer: ${v} min`, { body: 'Media will pause gently.' });
                    }}
                  >
                    <option value={0} className="text-black">Sleep off</option>
                    <option value={15} className="text-black">15 min</option>
                    <option value={30} className="text-black">30 min</option>
                    <option value={60} className="text-black">60 min</option>
                  </select>
                </label>
              </div>

              {s.error && (
                <p role="alert" className="mt-2 rounded-xl border border-[var(--warn)]/45 bg-[var(--warn)]/10 px-2.5 py-1.5 text-[10px] text-[var(--warn)]">{s.error}</p>
              )}

              {/* Queue & details */}
              <div className="mt-3 overflow-hidden rounded-2xl border border-white/10 bg-black/25">
                <div className="flex items-center gap-1 border-b border-white/[.07] p-1">
                  <button
                    type="button"
                    onClick={() => setPanel('queue')}
                    aria-pressed={panel === 'queue'}
                    className={cn(
                      'flex min-h-8 flex-1 items-center justify-center gap-1.5 rounded-xl px-2 text-[10px] font-bold transition',
                      panel === 'queue' ? 'bg-white/[.09] text-white shadow-sm' : 'text-white/50 hover:text-white/80',
                    )}
                  >
                    <ListMusic size={12} /> Up next
                    {queueEnabled && <span className="rounded-full bg-white/10 px-1.5 py-px text-[8.5px] tabular text-white/60">{upNext.length}</span>}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPanel('details')}
                    aria-pressed={panel === 'details'}
                    className={cn(
                      'flex min-h-8 flex-1 items-center justify-center gap-1.5 rounded-xl px-2 text-[10px] font-bold transition',
                      panel === 'details' ? 'bg-white/[.09] text-white shadow-sm' : 'text-white/50 hover:text-white/80',
                    )}
                  >
                    <Info size={12} /> Details
                  </button>
                </div>

                {panel === 'queue' ? (
                  !queueEnabled ? (
                    <p className="px-3 py-4 text-center text-[10px] text-white/45">Queue shelf is turned off in Experiments.</p>
                  ) : (
                    <div className="p-2">
                      <div className="mb-1 flex items-center justify-between px-1 text-[9px] font-semibold uppercase tracking-wider text-white/45">
                        <span>Playing from</span>
                        <span className="text-[var(--accent-2)]">{queueLabel}</span>
                      </div>
                      {upNext.length === 0 ? (
                        <p className="px-1 py-3 text-center text-[10px] text-white/45">This is the last track in the queue.</p>
                      ) : (
                        <div className="max-h-[218px] space-y-0.5 overflow-y-auto overscroll-contain pr-0.5">
                          {upNext.map(t => <QueueRow key={t.id} track={t} onPlay={() => void engine.play(t.id)} />)}
                        </div>
                      )}
                    </div>
                  )
                ) : (
                  <div className="p-3">
                    <div className="grid grid-cols-3 gap-1.5 text-center">
                      <div className="rounded-xl border border-white/10 bg-white/[.04] px-1 py-2">
                        <p className="text-[13px] font-black tabular text-white">{stat?.plays ?? 0}</p>
                        <p className="text-[8px] uppercase tracking-wide text-white/45">Plays</p>
                      </div>
                      <div className="rounded-xl border border-white/10 bg-white/[.04] px-1 py-2">
                        <p className="text-[13px] font-black tabular text-white">{fmtClock(stat?.seconds ?? 0)}</p>
                        <p className="text-[8px] uppercase tracking-wide text-white/45">Listened</p>
                      </div>
                      <div className="rounded-xl border border-white/10 bg-white/[.04] px-1 py-2">
                        <p className="text-[13px] font-black tabular text-white">{fmtBytes(track.size)}</p>
                        <p className="text-[8px] uppercase tracking-wide text-white/45">Offline</p>
                      </div>
                    </div>
                    <dl className="mt-2.5 space-y-1.5 text-[10px]">
                      <div className="flex items-center justify-between gap-3">
                        <dt className="text-white/45">Playlist</dt>
                        <dd className="truncate font-semibold text-white/80">{track.playlist || queueLabel}</dd>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <dt className="text-white/45">Added</dt>
                        <dd className="font-semibold text-white/80">{timeAgo(track.added)}</dd>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <dt className="text-white/45">Storage</dt>
                        <dd className="font-semibold text-white/80">{track.kind === 'video' ? 'Video' : 'Audio'} stored on this phone</dd>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <dt className="text-white/45">Format</dt>
                        <dd className="truncate font-semibold uppercase text-white/80">{track.mime || track.kind}</dd>
                      </div>
                    </dl>
                  </div>
                )}
              </div>

              <div className="mt-3 flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => engine.stop()}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-white/15 bg-white/[.06] px-3 text-[10.5px] font-bold text-white/70 transition hover:bg-white/[.1] hover:text-white active:scale-95"
                >
                  <Square size={11} /> Stop playback & close controls
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-white/15 bg-white/[.06] px-3 text-[10.5px] font-bold text-white/70 transition hover:bg-white/[.1] hover:text-white active:scale-95"
                >
                  Back to library
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
