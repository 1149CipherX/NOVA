// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · SKILLS UI COMPONENTS (`src/components/SkillsUI.tsx`)
// Intentional, phone-first components selected from Skills.txt:
//  - MorphIcon       : crossfades icons with blur on state switches
//  - DotMatrixReveal : crisp GPU-light dot-matrix progress/streak badge
//  - BookFlipDeck    : tactile page-turning reader for summaries & takeaways
//  - RecordWallCard  : tactile badge sleeve + expandable same-element drawer
// ═════════════════════════════════════════════════════════════════════════════
import { ChevronLeft, ChevronRight, Disc3, type LucideIcon } from 'lucide-react';
import { useRef, useState, type KeyboardEvent, type ReactNode, type TouchEvent } from 'react';
import { cn } from '@/utils/cn';
import { haptic } from '@/lib/utils';

/** Smoothly crossfades icon states using opacity + slight blur + scale. */
export function MorphIcon({
  stateKey,
  children,
  className,
}: {
  stateKey: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span key={stateKey} className={cn('nova-icon-morph inline-flex shrink-0 items-center justify-center', className)}>
      {children}
    </span>
  );
}

/** Compact dot-matrix grid reveal for streaks, readiness & milestones. */
export function DotMatrixReveal({
  value,
  max,
  cols = 10,
  rows = 3,
  label,
  className,
}: {
  value: number;
  max: number;
  cols?: number;
  rows?: number;
  label: string;
  className?: string;
}) {
  const totalDots = cols * rows;
  const safeMax = Math.max(1, max);
  const filledCount = Math.max(0, Math.min(totalDots, Math.round((Math.max(0, value) / safeMax) * totalDots)));
  return (
    <div
      role="img"
      aria-label={label}
      className={cn('inline-grid gap-[3px]', className)}
      style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
    >
      {Array.from({ length: totalDots }, (_, idx) => {
        const lit = idx < filledCount;
        return (
          <span
            key={idx}
            className={cn(
              'h-1.5 w-1.5 rounded-full transition-[opacity,background-color] duration-200',
              lit ? 'nova-dot-lit bg-[var(--accent-2)]' : 'bg-[color-mix(in_srgb,var(--ink)_14%,transparent)]',
            )}
            style={lit ? { transitionDelay: `${Math.min(180, idx * 8)}ms` } : undefined}
          />
        );
      })}
    </div>
  );
}

export interface BookFlipPage {
  title: string;
  badge?: string;
  lines: string[];
  callout?: string;
}

/** Interactive Book Flip reader: tap controls, swipe horizontally, or use arrow keys. */
export function BookFlipDeck({
  pages,
  title,
}: {
  pages: BookFlipPage[];
  title: string;
}) {
  const [pageIdx, setPageIdx] = useState(0);
  const [dir, setDir] = useState<'next' | 'prev'>('next');
  const touchX = useRef<number | null>(null);
  if (!pages.length) return null;
  const safeIdx = Math.min(pageIdx, pages.length - 1);
  const page = pages[safeIdx];
  const atStart = safeIdx === 0;
  const atEnd = safeIdx >= pages.length - 1;

  const turn = (delta: number) => {
    const next = Math.max(0, Math.min(pages.length - 1, safeIdx + delta));
    if (next === safeIdx) return;
    haptic(6);
    setDir(delta > 0 ? 'next' : 'prev');
    setPageIdx(next);
  };

  const onTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    touchX.current = e.touches[0]?.clientX ?? null;
  };
  const onTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    if (touchX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchX.current;
    const dx = endX - touchX.current;
    touchX.current = null;
    if (dx < -40) turn(1);
    else if (dx > 40) turn(-1);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); turn(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); turn(-1); }
  };

  return (
    <div
      className="nova-book-page bento-hero mb-3 p-3.5"
      data-no-swipe="true"
      tabIndex={0}
      role="region"
      aria-label={`${title} flip reader`}
      aria-roledescription="carousel"
      onKeyDown={onKeyDown}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="micro text-[var(--accent-2)]">Book Flip · Page {safeIdx + 1}/{pages.length}</span>
        {page.badge && (
          <span className="whitespace-nowrap rounded-full border border-[color-mix(in_srgb,var(--accent-2)_35%,transparent)] bg-[color-mix(in_srgb,var(--accent-2)_12%,transparent)] px-2 py-0.5 text-[10px] font-bold text-[var(--accent-2)]">
            {page.badge}
          </span>
        )}
      </div>

      <div
        key={`${safeIdx}-${dir}`}
        aria-live="polite"
        className={cn(
          'min-h-[136px] rounded-xl border border-[color-mix(in_srgb,var(--ink)_10%,transparent)] bg-[color-mix(in_srgb,var(--ink)_4%,transparent)] p-3',
          dir === 'next' ? 'nova-book-turn-next' : 'nova-book-turn-prev',
        )}
      >
        <p className="mb-1.5 text-[12.5px] font-bold leading-snug text-[var(--ink)]">{page.title}</p>
        <ul className="space-y-1.5 text-[11.5px] leading-relaxed text-[var(--ink)] opacity-95">
          {page.lines.map((line, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-2)]" />
              <span>{line}</span>
            </li>
          ))}
        </ul>
        {page.callout && (
          <p className="mt-2.5 rounded-lg border border-[color-mix(in_srgb,var(--ink)_10%,transparent)] bg-[color-mix(in_srgb,var(--ink)_4%,transparent)] px-2.5 py-1.5 text-[11px] leading-snug text-[var(--muted)]">
            {page.callout}
          </p>
        )}
      </div>

      <div className="mt-2.5 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => turn(-1)}
          disabled={atStart}
          aria-label={atStart ? 'Previous page (already on first page)' : 'Previous page'}
          title={atStart ? 'You are on the first page' : 'Previous page'}
          className="bento bento-tile inline-flex min-h-10 items-center gap-1 whitespace-nowrap px-3 text-[11px] font-bold disabled:opacity-40"
        >
          <ChevronLeft size={14} /> Prev
        </button>
        <div className="flex items-center gap-0.5" role="group" aria-label="Page dots">
          {pages.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => turn(idx - safeIdx)}
              aria-label={`Jump to page ${idx + 1}`}
              aria-current={idx === safeIdx ? 'page' : undefined}
              className="grid h-7 min-w-5 place-items-center px-1"
            >
              <span className={cn('block h-1.5 rounded-full transition-all', idx === safeIdx ? 'w-4 bg-[var(--accent-2)]' : 'w-1.5 bg-[color-mix(in_srgb,var(--ink)_22%,transparent)]')} />
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => turn(1)}
          disabled={atEnd}
          aria-label={atEnd ? 'Next page (already on last page)' : 'Next page'}
          title={atEnd ? 'You are on the last page' : 'Next page'}
          className="grad inline-flex min-h-10 items-center gap-1 whitespace-nowrap rounded-xl px-3 text-[11px] font-bold text-white shadow disabled:opacity-40"
        >
          Next <ChevronRight size={14} />
        </button>
      </div>
      <p className="mt-1.5 text-center text-[10px] text-[var(--muted)]">Swipe, tap arrows, or use ← → keys to turn pages.</p>
    </div>
  );
}

/** Tactile badge sleeve + peeking disc that expands the same card in place on tap. */
export function RecordWallCard({
  name,
  desc,
  icon: Icon,
  done,
  earnedLabel,
  progressLabel,
  ratio,
  expanded,
  onToggle,
}: {
  name: string;
  desc: string;
  icon: LucideIcon;
  done: boolean;
  earnedLabel: string;
  progressLabel: string;
  ratio: number;
  expanded: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={() => { haptic(6); onToggle(); }}
      aria-expanded={expanded}
      title={expanded ? 'Collapse badge details' : 'Expand badge details'}
      className={cn(
        'bento bento-tile relative w-full overflow-hidden p-3 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-2)]',
        done ? 'border-[color-mix(in_srgb,var(--accent-2)_42%,transparent)]' : 'opacity-85',
        expanded && 'nova-confirm-pulse',
      )}
    >
      {/* Record disc peeking on the right edge */}
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute -right-4 top-2.5 grid h-12 w-12 place-items-center rounded-full border transition-transform duration-200',
          done
            ? 'border-[var(--accent-2)]/40 bg-[radial-gradient(circle,color-mix(in_srgb,var(--accent)_34%,transparent)_0%,rgba(8,12,24,0.92)_68%)]'
            : 'border-white/10 bg-white/[.03]',
          expanded ? '-translate-x-2 rotate-12' : '',
        )}
      >
        <Disc3 size={16} className={done ? 'text-[var(--accent-2)] opacity-75' : 'text-[var(--muted)] opacity-35'} />
      </span>

      <div className="mb-2 flex items-center justify-between pr-6">
        <span className={cn('grid h-8 w-8 place-items-center rounded-lg', done ? 'grad text-white shadow' : 'bg-white/[.05] text-[var(--muted)]')}>
          <Icon size={16} />
        </span>
        {done && (
          <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-[color-mix(in_srgb,var(--ok)_45%,transparent)] bg-[color-mix(in_srgb,var(--ok)_12%,transparent)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-[.06em] text-[var(--ok)]">
            <svg viewBox="0 0 16 16" className="nova-check-draw h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 8.5l3.2 3.2L13 4.5" />
            </svg>
            Earned
          </span>
        )}
      </div>

      <p className="pr-5 text-[12px] font-bold leading-tight">{name}</p>
      <p className="mt-0.5 text-[10.5px] leading-snug text-[var(--muted)]">{desc}</p>

      {done ? (
        <p className="mt-1.5 text-[10px] font-medium text-[var(--ok)]">{earnedLabel}</p>
      ) : (
        <div className="mt-2">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--ink)_8%,transparent)]">
            <div className="grad h-full rounded-full transition-[width] duration-300" style={{ width: `${Math.max(4, Math.min(100, ratio * 100))}%` }} />
          </div>
          <p className="mt-1 text-[10px] font-medium tabular text-[var(--muted)]">{progressLabel}</p>
        </div>
      )}

      {/* Expand the same element inline with extra collector context */}
      <div className="nova-expand-grid" data-open={expanded ? 'true' : 'false'}>
        <div className="nova-expand-inner">
          <div className="mt-2 border-t border-[color-mix(in_srgb,var(--ink)_9%,transparent)] pt-2 text-[10.5px] leading-snug text-[var(--muted)]">
            {done
              ? 'Stored offline in your Achievement Wall · tap again to collapse.'
              : `Next milestone target: ${progressLabel} · keep going to press this badge disc.`}
          </div>
        </div>
      </div>
    </button>
  );
}
