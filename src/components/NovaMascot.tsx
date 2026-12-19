// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · MASCOT COMPANION COMPONENT (`src/components/NovaMascot.tsx`)
// Renders NOVA's 25-sticker transparent Emote Pack with subtle emotion-driven
// motion, a live event hook (reacting across the app logo, section headers, and
// Chess/Games/Quizzes), plus an interactive 5×5 Mood Drawer.
// ═════════════════════════════════════════════════════════════════════════════
import { useEffect, useMemo, useState } from 'react';
import { cn } from '@/utils/cn';
import { brandText, useAppTitle } from '@/lib/brand';
import { getSettings } from '@/lib/storage';
import {
  getActiveMascotEvent,
  getMascotEmotionMeta,
  getMascotLine,
  getMascotMood,
  getSectionPersonality,
  inferMascotEmotion,
  isMascotEmotion,
  MASCOT_EMOTION_IDS,
  MASCOT_EMOTIONS,
  normalizeMascotEmotion,
  type EmoteId,
  type MascotContext,
  type MascotEmotion,
  type MascotLiveEvent,
  type MascotMood,
} from '@/lib/mascotEngine';

export function isMascotEnabled(): boolean {
  try {
    return getSettings().experimental?.novaMascot !== false;
  } catch {
    return true;
  }
}

/** Subscribes to transient in-app emotion bursts (Chess captures, XP, errors, broken streaks). */
export function useLiveMascotEvent(): MascotLiveEvent | null {
  const [ev, setEv] = useState<MascotLiveEvent | null>(() => getActiveMascotEvent());
  useEffect(() => {
    let timer: number | undefined;
    const onEv = (e: Event) => {
      const detail = (e as CustomEvent<MascotLiveEvent>).detail;
      if (!detail?.emotion) return;
      setEv(detail);
      if (timer) window.clearTimeout(timer);
      const wait = Math.max(500, detail.expiresAt - Date.now());
      timer = window.setTimeout(() => setEv(getActiveMascotEvent()), wait);
    };
    window.addEventListener('nova:mascot-event', onEv);
    return () => {
      if (timer) window.clearTimeout(timer);
      window.removeEventListener('nova:mascot-event', onEv);
    };
  }, []);
  return ev;
}

export interface NovaMascotProps {
  /** Explicit sticker emotion (overrides inference). */
  emotion?: MascotEmotion;
  /** Pre-resolved mood from `getMascotMood()`. */
  mood?: MascotMood;
  /** Mascot context signals used when no mood/emotion is supplied. */
  context?: Partial<MascotContext>;
  /** Rendered square size in px. */
  size?: number;
  className?: string;
  /** Subtle idle motion (respects reduced-motion automatically via CSS). */
  animate?: boolean;
  /** Soft accent glow behind the sticker. */
  glow?: boolean;
  /** Ignore the Experimental Lab visibility toggle (used for onboarding). */
  force?: boolean;
  alt?: string;
  /** Paint a circular gradient plate behind the sticker for busy backgrounds. */
  plate?: boolean;
  /** Optional click handler to inspect mood/sticker tray. */
  onClick?: () => void;
}

export function NovaMascot({
  emotion,
  mood,
  context,
  size = 72,
  className,
  animate = true,
  glow = true,
  force = false,
  alt,
  plate = false,
  onClick,
}: NovaMascotProps) {
  const appTitle = useAppTitle();
  const resolved = useMemo(() => {
    if (emotion && isMascotEmotion(emotion)) {
      const norm = normalizeMascotEmotion(emotion);
      return { emotion: norm, meta: getMascotEmotionMeta(norm) };
    }
    if (mood) {
      const norm = normalizeMascotEmotion(mood.emotion);
      return { emotion: norm, meta: mood.meta };
    }
    if (context) {
      const inferred = inferMascotEmotion(context);
      return { emotion: inferred, meta: getMascotEmotionMeta(inferred) };
    }
    const live = getMascotMood();
    return { emotion: live.emotion, meta: live.meta };
  }, [emotion, mood, context]);

  if (!force && !isMascotEnabled()) return null;

  const label = alt ?? `${appTitle} mascot • ${resolved.meta.label} ${resolved.meta.emoji}`;
  const inner = (
    <>
      {glow && (
        <span
          aria-hidden
          className="nova-mascot-glow pointer-events-none absolute inset-[10%] rounded-full"
          style={{ background: `radial-gradient(circle, ${resolved.meta.accent}66 0%, transparent 70%)` }}
        />
      )}
      {plate && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-2xl border border-white/10"
          style={{ background: `radial-gradient(circle at 30% 20%, ${resolved.meta.accent}33, transparent 65%), color-mix(in srgb, var(--surface, #152042) 70%, transparent)` }}
        />
      )}
      <img
        src={resolved.meta.src}
        alt={label}
        width={size}
        height={size}
        draggable={false}
        loading="lazy"
        decoding="async"
        className={cn(
          'nova-mascot-img relative h-full w-full select-none object-contain',
          animate ? 'nova-mascot-anim' : 'nova-mascot-static',
        )}
        style={{ filter: 'drop-shadow(0 5px 12px rgba(0,0,0,.26))' }}
      />
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={`${label} — tap to view ${appTitle} moods`}
        className={cn('nova-mascot relative inline-grid shrink-0 cursor-pointer place-items-center rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-2)]', className)}
        data-mascot-emotion={resolved.emotion}
        data-mascot-label={resolved.meta.label}
        style={{ width: size, height: size }}
      >
        {inner}
      </button>
    );
  }

  return (
    <span
      className={cn('nova-mascot relative inline-grid shrink-0 place-items-center', className)}
      data-mascot-emotion={resolved.emotion}
      data-mascot-label={resolved.meta.label}
      style={{ width: size, height: size }}
    >
      {inner}
    </span>
  );
}

/** Compact mood chip (emoji + label) for cards and headers. */
export function MascotMoodChip({ mood, className }: { mood: MascotMood; className?: string }) {
  if (!isMascotEnabled()) return null;
  return (
    <span
      className={cn('inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[.04] px-2 py-0.5 text-[9px] font-bold', className)}
      style={{ color: mood.meta.accent }}
      data-mascot-emotion={mood.emotion}
    >
      <span aria-hidden>{mood.meta.emoji}</span>
      {mood.label}
    </span>
  );
}

/** Compact face banner rendered inside every section (`ModuleShell`) to give the whole app a living personality. */
export function SectionMascotStrip({ moduleId, compact = false }: { moduleId: string; compact?: boolean }) {
  const liveEvent = useLiveMascotEvent();
  const appTitle = useAppTitle();
  const base = useMemo(() => getSectionPersonality(moduleId), [moduleId]);
  if (!isMascotEnabled()) return null;
  const shownEmotion = (liveEvent && (!liveEvent.source || liveEvent.source === moduleId))
    ? liveEvent.emotion
    : base.emotion;
  const meta = getMascotEmotionMeta(shownEmotion);
  const line = (liveEvent && (!liveEvent.source || liveEvent.source === moduleId))
    ? liveEvent.line
    : base.line;
  return (
    <div
      className={cn(
        'mb-2.5 flex items-center gap-2 rounded-xl border border-white/10 bg-white/[.03] px-2.5',
        compact ? 'py-1.5' : 'py-2',
      )}
      style={{ borderColor: `${meta.accent}44` }}
      data-testid="section-mascot-strip"
      data-section-module={moduleId}
      data-mascot-emotion={shownEmotion}
    >
      <NovaMascot emotion={shownEmotion} size={34} glow={false} className="shrink-0" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[9px] font-bold" style={{ color: meta.accent }}>{meta.emoji} {meta.label}</span>
          <span className="rounded-full border border-white/10 px-1.5 py-px text-[8px] font-semibold text-[var(--muted)]">
            {base.challenge}
          </span>
        </div>
        <p className="truncate text-[10px] font-medium text-[var(--ink)]">{brandText(line, appTitle)}</p>
      </div>
    </div>
  );
}

/** Interactive 5×5 (25-sticker) tray showing all NOVA mascot expressions and why NOVA chose its mood. */
export function MascotMoodTray({
  mood,
  selected,
  onSelect,
}: {
  mood: MascotMood;
  selected: MascotEmotion | null;
  onSelect: (emotion: EmoteId | null) => void;
}) {
  const appTitle = useAppTitle();
  if (!isMascotEnabled()) return null;
  const active = normalizeMascotEmotion(selected ?? mood.emotion);
  const meta = getMascotEmotionMeta(active);
  const line = getMascotLine(active, mood.context);
  return (
    <div className="rounded-xl border border-white/10 bg-white/[.03] p-2.5" data-testid="mascot-mood-tray">
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <span className="text-[9.5px] font-bold text-[var(--accent-2)]">
          {appTitle} Expressions (25) · {selected ? `Preview: ${meta.label}` : `Live: ${mood.label}`}
        </span>
        {selected && normalizeMascotEmotion(selected) !== mood.emotion && (
          <button
            type="button"
            onClick={() => onSelect(null)}
            className="rounded-md border border-white/10 px-1.5 py-0.5 text-[8.5px] font-bold text-[var(--muted)] hover:text-[var(--ink)]"
          >
            Live mood
          </button>
        )}
      </div>
      <div className="grid grid-cols-5 gap-1">
        {MASCOT_EMOTION_IDS.map(id => {
          const item = MASCOT_EMOTIONS[id];
          const isCurrent = active === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelect(id === mood.emotion ? null : id)}
              aria-pressed={isCurrent}
              className={cn(
                'flex flex-col items-center gap-0.5 rounded-lg border p-1 text-center transition',
                isCurrent ? 'border-[var(--accent-2)]/70 bg-[color-mix(in_srgb,var(--accent)_16%,transparent)]' : 'border-white/10 bg-white/[.02] hover:bg-white/[.05]',
              )}
            >
              <img src={item.src} alt={item.label} width={28} height={28} className="h-7 w-7 object-contain" draggable={false} loading="lazy" />
              <span className="w-full truncate text-[7.5px] font-semibold">{item.order}. {item.label.split(' / ')[0]}</span>
            </button>
          );
        })}
      </div>
      <p className="mt-1.5 text-[9.5px] leading-snug text-[var(--muted)]">
        <b style={{ color: meta.accent }}>{meta.emoji} {meta.label}:</b> {brandText(line, appTitle)}
      </p>
    </div>
  );
}
