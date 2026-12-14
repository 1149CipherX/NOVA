import {
  ChevronDown, Gauge, Heart, ListMusic, Moon, Music2, Pause, Play, Repeat, Repeat1,
  RotateCcw, RotateCw, Share2, Shuffle, SkipBack, SkipForward, Square,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  createVideoFallbackPoster, engine, getTrackStat, getUpNextTracks, isTrackLiked,
  resolveTrackCategory, toggleLikedTrack, useMediaState, useTrackThumb, type TrackMeta,
} from '@/lib/mediaPlayer';
import { getSettings } from '@/lib/storage';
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
    <button type="button" onClick={onPlay} className="flex w-full items-center gap-2.5 rounded-xl px-1.5 py-1.5 text-left transition hover:bg-white/[.06]">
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

/**
 * Full-screen YouTube Music-style Now Playing sheet.
 * Opened explicitly (never auto-opened) so the compact library stays usable.
 */
export function NowPlayingSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const s = useMediaState();
  const thumb = useTrackThumb(s.track);
  const [liked, setLiked] = useState(false);
  const [sleepChoice, setSleepChoice] = useState(0);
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
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const artwork = s.track
    ? s.track.kind === 'video'
      ? thumb || createVideoFallbackPoster(s.track.name)
      : null
    : null;

  if (typeof document === 'undefined') return null;

  // Portalled to <body>: an animated/contained route container would otherwise
  // become the containing block for this fixed sheet and collapse it.
  return createPortal(
    <div className="fixed inset-0 z-[75] flex flex-col overflow-y-auto bg-[#080a14] text-white" role="dialog" aria-modal="true" aria-label="Now playing">
      {/* Ambient background */}
      <div
        className="pointer-events-none absolute inset-0 -z-10"
        style={{ background: 'radial-gradient(120% 70% at 20% 0%, color-mix(in srgb, var(--accent) 55%, transparent), transparent 70%), radial-gradient(90% 60% at 90% 100%, color-mix(in srgb, var(--accent-2) 45%, transparent), transparent 70%), #05060d' }}
        aria-hidden="true"
      />
      {artwork && <img src={artwork} alt="" className="pointer-events-none absolute inset-0 -z-10 h-full w-full scale-125 object-cover opacity-25 blur-2xl" aria-hidden="true" />}

      <div className="mx-auto flex w-full max-w-[430px] flex-1 flex-col px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-2">
        <div className="flex items-center justify-between gap-2">
          <button type="button" onClick={onClose} aria-label="Close now playing" className="grid h-10 w-10 place-items-center rounded-full bg-white/10 text-white/90 transition hover:bg-white/20">
            <ChevronDown size={20} />
          </button>
          <div className="min-w-0 flex-1 text-center">
            <p className="text-[8.5px] font-bold uppercase tracking-[0.22em] text-white/55">Now playing</p>
            <p className="truncate text-[10px] font-semibold text-white/80">{s.track?.playlist || (s.activeQueue !== '__all__' ? s.activeQueue : 'NOVA Music · Offline')}</p>
          </div>
          <button
            type="button"
            onClick={() => { if (s.track) void copyText(`${s.track.name} — NOVA Music`).then(ok => ok && toast('Track info copied')); }}
            aria-label="Copy track info"
            className="grid h-10 w-10 place-items-center rounded-full bg-white/10 text-white/90 transition hover:bg-white/20"
          >
            <Share2 size={16} />
          </button>
        </div>

        {!s.track ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
            <div className="grid h-20 w-20 place-items-center rounded-3xl bg-white/10"><Music2 size={34} className="text-white/70" /></div>
            <p className="text-[14px] font-bold">Nothing is playing yet</p>
            <p className="max-w-[240px] text-[11px] leading-relaxed text-white/60">Pick a song or video in the library and the full YouTube Music-style player opens here.</p>
            <button type="button" onClick={onClose} className="grad rounded-full px-4 py-2 text-[11px] font-bold">Back to library</button>
          </div>
        ) : (
          <>
            {/* Artwork */}
            <div className="relative mx-auto mt-5 w-full max-w-[272px]">
              {glowEnabled && (
                <div className="nova-art-glow pointer-events-none absolute -inset-6 -z-10 rounded-[38%] bg-[var(--accent-2)]/30 blur-2xl" aria-hidden="true" />
              )}
              <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-br from-[var(--accent)]/80 via-[#151b35] to-[var(--accent-2)]/70 shadow-2xl">
                {artwork ? (
                  <img src={artwork} alt={s.track.name} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-3">
                    <Music2 size={54} className="text-white/85" />
                    <Equalizer active={s.playing} />
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => setLiked(toggleLikedTrack(s.track!.id))}
                  aria-label={liked ? `Unlike ${s.track.name}` : `Like ${s.track.name}`}
                  aria-pressed={liked}
                  className="absolute bottom-2.5 right-2.5 grid h-10 w-10 place-items-center rounded-full bg-black/45 backdrop-blur transition hover:bg-black/65"
                >
                  <Heart size={18} className={cn(liked ? 'fill-[#f43f5e] text-[#f43f5e]' : 'text-white/90')} />
                </button>
                {s.playing && artwork && (
                  <div className="absolute bottom-2.5 left-2.5 rounded-full bg-black/45 px-2 py-1 backdrop-blur"><Equalizer active /></div>
                )}
              </div>
            </div>

            {/* Track identity */}
            <div className="mt-4 flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <h2 className="truncate text-[16px] font-bold leading-tight">{s.track.name}</h2>
                <p className="mt-0.5 truncate text-[10.5px] text-white/60">
                  {isOther ? 'Movies & Other · Start where you left' : 'Song · plays from 0:00'}{s.track.playlist ? ` · ${s.track.playlist}` : ''}
                </p>
              </div>
              <span className="shrink-0 rounded-md border border-white/15 bg-white/10 px-2 py-1 text-[9px] font-bold uppercase tracking-wide text-white/75">{s.track.kind}</span>
            </div>

            {/* Progress */}
            <div className="mt-3">
              <input
                type="range"
                min={0}
                max={s.duration || 0}
                step={0.5}
                value={Math.min(s.time, s.duration || s.time)}
                onChange={e => engine.seek(Number(e.target.value))}
                aria-label="Seek in full player"
                className="w-full"
                style={{ accentColor: 'var(--accent-2)' }}
              />
              <div className="flex justify-between text-[9.5px] tabular text-white/55">
                <span>{fmtClock(s.time)}</span>
                <span>-{fmtClock(Math.max(0, s.duration - s.time))}</span>
              </div>
            </div>

            {/* Transport */}
            <div className="mt-1 flex items-center justify-between gap-1">
              <button type="button" onClick={() => engine.toggleShuffle()} aria-label="Shuffle queue" aria-pressed={s.shuffle} className={cn('grid h-10 w-10 place-items-center rounded-full transition', s.shuffle ? 'text-[var(--accent-2)]' : 'text-white/55 hover:text-white')}><Shuffle size={17} /></button>
              <button type="button" onClick={() => engine.prev()} aria-label="Previous track" className="grid h-11 w-11 place-items-center rounded-full text-white/90 transition hover:bg-white/10"><SkipBack size={22} /></button>
              <button type="button" onClick={() => engine.skipBy(-10)} aria-label="Rewind 10 seconds" className="grid h-10 w-10 place-items-center rounded-full text-white/70 transition hover:bg-white/10"><RotateCcw size={17} /></button>
              <button type="button" onClick={() => engine.toggle()} aria-label={s.playing ? 'Pause' : 'Play'} className="grad grid h-16 w-16 place-items-center rounded-full text-white shadow-2xl">
                {s.playing ? <Pause size={26} /> : <Play size={26} className="ml-0.5" />}
              </button>
              <button type="button" onClick={() => engine.skipBy(10)} aria-label="Forward 10 seconds" className="grid h-10 w-10 place-items-center rounded-full text-white/70 transition hover:bg-white/10"><RotateCw size={17} /></button>
              <button type="button" onClick={() => engine.next()} aria-label="Next track" className="grid h-11 w-11 place-items-center rounded-full text-white/90 transition hover:bg-white/10"><SkipForward size={22} /></button>
              <button type="button" onClick={() => engine.cycleRepeat()} aria-label={`Repeat mode: ${s.repeat}`} className={cn('grid h-10 w-10 place-items-center rounded-full transition', s.repeat !== 'off' ? 'text-[var(--accent-2)]' : 'text-white/55 hover:text-white')}>
                {s.repeat === 'one' ? <Repeat1 size={17} /> : <Repeat size={17} />}
              </button>
            </div>

            {/* Secondary tools */}
            <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
              <button type="button" onClick={() => engine.cycleRate()} className="inline-flex min-h-8 items-center gap-1 rounded-full border border-white/15 bg-white/[.07] px-2.5 text-[10px] font-bold text-white/80">
                <Gauge size={12} /> {s.rate}×
              </button>
              <button type="button" onClick={() => engine.setLoopA()} className={cn('min-h-8 rounded-full border px-2.5 text-[10px] font-bold', s.loopA !== null ? 'border-[var(--accent-2)]/60 bg-[var(--accent-2)]/15 text-[var(--accent-2)]' : 'border-white/15 bg-white/[.07] text-white/80')}>
                A{s.loopA !== null ? ` ${fmtClock(s.loopA)}` : ''}
              </button>
              <button type="button" onClick={() => engine.setLoopB()} className={cn('min-h-8 rounded-full border px-2.5 text-[10px] font-bold', s.loopB !== null ? 'border-[var(--accent-2)]/60 bg-[var(--accent-2)]/15 text-[var(--accent-2)]' : 'border-white/15 bg-white/[.07] text-white/80')}>
                B{s.loopB !== null ? ` ${fmtClock(s.loopB)}` : ''}
              </button>
              {(s.loopA !== null || s.loopB !== null) && (
                <button type="button" onClick={() => engine.clearLoop()} className="min-h-8 rounded-full border border-white/15 bg-white/[.07] px-2.5 text-[10px] font-bold text-white/70">Clear loop</button>
              )}
              <label className="inline-flex min-h-8 items-center gap-1 rounded-full border border-white/15 bg-white/[.07] px-2 text-[10px] font-bold text-white/80">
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
              <p role="alert" className="mt-2 rounded-lg border border-[var(--warn)]/45 bg-[var(--warn)]/10 px-2.5 py-1.5 text-[10px] text-[var(--warn)]">{s.error}</p>
            )}

            {/* Up next */}
            {queueEnabled && (
              <div className="mt-4 rounded-2xl border border-white/10 bg-black/25 p-2.5">
                <div className="mb-1 flex items-center gap-1.5 px-1 text-[10px] font-bold uppercase tracking-wider text-white/60">
                  <ListMusic size={12} /> Up next
                  <span className="ml-auto font-semibold normal-case tracking-normal text-white/40">{s.activeQueue === '__liked__' ? 'Liked songs' : s.activeQueue !== '__all__' ? s.activeQueue : 'Library'}</span>
                </div>
                {upNext.length === 0 ? (
                  <p className="px-1 py-2 text-[10px] text-white/45">This is the last track in the queue.</p>
                ) : (
                  <div className="space-y-0.5">{upNext.map(t => <QueueRow key={t.id} track={t} onPlay={() => void engine.play(t.id)} />)}</div>
                )}
              </div>
            )}

            {/* Details */}
            <div className="mt-3 grid grid-cols-3 gap-1.5 text-center">
              <div className="rounded-xl border border-white/10 bg-white/[.04] px-1 py-2">
                <p className="text-[13px] font-black tabular text-white">{stat?.plays ?? 0}</p>
                <p className="text-[8px] uppercase tracking-wide text-white/45">Plays</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[.04] px-1 py-2">
                <p className="text-[13px] font-black tabular text-white">{fmtClock(stat?.seconds ?? 0)}</p>
                <p className="text-[8px] uppercase tracking-wide text-white/45">Listened</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[.04] px-1 py-2">
                <p className="text-[13px] font-black tabular text-white">{fmtBytes(s.track.size)}</p>
                <p className="text-[8px] uppercase tracking-wide text-white/45">Offline</p>
              </div>
            </div>
            <p className="mt-1.5 text-center text-[9px] text-white/40">Added {timeAgo(s.track.added)} · {s.track.kind === 'video' ? 'Video' : 'Audio'} stored on this phone</p>

            <div className="mt-3 flex items-center justify-center gap-2">
              <button type="button" onClick={() => engine.stop()} className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-white/15 bg-white/[.06] px-3 text-[10.5px] font-bold text-white/70 transition hover:text-white">
                <Square size={11} /> Stop playback & close controls
              </button>
              <button type="button" onClick={onClose} className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-white/15 bg-white/[.06] px-3 text-[10.5px] font-bold text-white/70 transition hover:text-white">
                Back to library
              </button>
            </div>
          </>
        )}
      </div>
    </div>,
    document.body,
  );
}
