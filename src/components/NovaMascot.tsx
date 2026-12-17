// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · MASCOT COMPANION COMPONENT (`src/components/NovaMascot.tsx`)
// Renders the transparent NOVA Mascot stickers with subtle emotion-specific
// motion. Stays lightweight and respects reduced-motion / lite performance /
// the Experimental Lab `novaMascot` toggle.
// ═════════════════════════════════════════════════════════════════════════════
import { useMemo } from 'react';
import { cn } from '@/utils/cn';
import { getSettings } from '@/lib/storage';
import {
  getMascotEmotionMeta,
  getMascotLine,
  getMascotMood,
  inferMascotEmotion,
  isMascotEmotion,
  MASCOT_EMOTION_IDS,
  MASCOT_EMOTIONS,
  type MascotContext,
  type MascotEmotion,
  type MascotMood,
} from '@/lib/mascotEngine';

export function isMascotEnabled(): boolean {
  try {
    return getSettings().experimental?.novaMascot !== false;
  } catch {
    return true;
  }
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
  const resolved = useMemo(() => {
    if (mood) return { emotion: mood.emotion, meta: mood.meta };
    if (emotion && isMascotEmotion(emotion)) {
      return { emotion, meta: getMascotEmotionMeta(emotion) };
    }
    if (context) {
      const inferred = inferMascotEmotion(context);
      return { emotion: inferred, meta: getMascotEmotionMeta(inferred) };
    }
    const live = getMascotMood();
    return { emotion: live.emotion, meta: live.meta };
  }, [emotion, mood, context]);

  if (!force && !isMascotEnabled()) return null;

  const label = alt ?? `NOVA mascot • ${resolved.meta.label} ${resolved.meta.emoji}`;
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
        aria-label={`${label} — tap to view NOVA moods`}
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

/** Interactive 10-sticker tray showing all NOVA mascot expressions and why NOVA chose its mood. */
export function MascotMoodTray({
  mood,
  selected,
  onSelect,
}: {
  mood: MascotMood;
  selected: MascotEmotion | null;
  onSelect: (emotion: MascotEmotion | null) => void;
}) {
  if (!isMascotEnabled()) return null;
  const active = selected ?? mood.emotion;
  const meta = getMascotEmotionMeta(active);
  const line = getMascotLine(active, mood.context);
  return (
    <div className="rounded-xl border border-white/10 bg-white/[.03] p-2.5" data-testid="mascot-mood-tray">
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <span className="text-[9.5px] font-bold text-[var(--accent-2)]">
          NOVA Expressions (10) · {selected ? `Preview: ${meta.label}` : `Live: ${mood.label}`}
        </span>
        {selected && selected !== mood.emotion && (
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
              <img src={item.src} alt={item.label} width={30} height={30} className="h-7 w-7 object-contain" draggable={false} loading="lazy" />
              <span className="w-full truncate text-[8px] font-semibold">{item.order}. {item.label}</span>
            </button>
          );
        })}
      </div>
      <p className="mt-1.5 text-[9.5px] leading-snug text-[var(--muted)]">
        <b style={{ color: meta.accent }}>{meta.emoji} {meta.label}:</b> {line}
      </p>
    </div>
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
