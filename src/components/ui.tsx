// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · SHARED UI KIT — import from '@/components/ui' in every module
// ═════════════════════════════════════════════════════════════════════════════
//   ModuleProps    the { onNavigate, onBack, target } contract every module gets
//   useLocalState  localStorage-backed useState, live-synced via 'nova:ls'
//   ModuleShell    standard header w/ 40px back button — wrap every module
//   Section/Chip/Progress/Btn/Toggle/Slider/Tabs/Accordion/Empty
//   Modal          PORTALED to <body> (so the fixed nav can never cover it),
//                  closes on Escape + backdrop, role="dialog"
//   McqBank        drop-in practice runner: <McqBank questions={…} xpSource="…"/>
//                  — immediate feedback, +2 XP/correct, +5 completion
// Styling: .bento/.bento-hero/.field/.micro live in src/index.css inside
// @layer components — Tailwind utilities override them; never move resets
// out of @layer base or button font utilities will break (learned the hard way).
// ═════════════════════════════════════════════════════════════════════════════
import { AlertTriangle, ChevronLeft, X, CheckCircle2, XCircle, Sparkles, Star, NotebookPen, Link2, Layers, Shuffle } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/utils/cn';
import { lsGet, lsSet, getSettings } from '@/lib/storage';
import { copyText, haptic, toast, uid } from '@/lib/utils';
import { addXp } from '@/lib/xp';
import type { Mcq } from '@/data/subjects/study';
import type { SrsCard } from '@/lib/srs';
import { MathText } from './MathText';
import { MorphIcon } from './SkillsUI';
import { SectionMascotStrip, isMascotEnabled } from './NovaMascot';
import { useBrand } from '@/lib/brand';

export interface ModuleProps {
  onNavigate: (id: string, target?: string) => void;
  onBack: () => void;
  target?: string;
}

/** localStorage-backed state that syncs across components via nova:ls events. */
export function useLocalState<T>(key: string, fallback: T): [T, (v: T | ((p: T) => T)) => void] {
  const [state, setState] = useState<T>(() => lsGet(key, fallback));
  useEffect(() => {
    const fn = (e: Event) => { if ((e as CustomEvent).detail === key) setState(lsGet(key, fallback)); };
    window.addEventListener('nova:ls', fn);
    return () => window.removeEventListener('nova:ls', fn);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  const set = useCallback((v: T | ((p: T) => T)) => {
    setState(prev => {
      const next = typeof v === 'function' ? (v as (p: T) => T)(prev) : v;
      lsSet(key, next);
      return next;
    });
  }, [key]);
  return [state, set];
}

export function ModuleShell({ title, sub, onBack, right, children, icon, backLabel = 'Back to home' }: {
  title: string; sub?: string; onBack: () => void; right?: ReactNode; children: ReactNode; icon?: ReactNode; backLabel?: string;
}) {
  const b = useBrand();
  const modId = (() => { try { return decodeURIComponent(location.hash.replace(/^#\/?/, '')).split('/')[0] || 'home'; } catch { return 'home'; } })();
  const [favs, setFavs] = useLocalState<string[]>('nova_favs', []);
  const [notes, setNotes] = useLocalState<Record<string, string>>('nova_module_notes', {});
  const [noteOpen, setNoteOpen] = useState(false);
  const isFav = favs.includes(modId);
  const hasNote = !!(notes[modId] ?? '').trim();
  const copyLink = async () => {
    const url = location.href.split('#')[0] + '#' + modId;
    if (await copyText(url)) toast('Link copied', { body: url });
    else toast('Copy unavailable', { body: url });
  };
  const toolBtn = 'grid h-9 w-9 shrink-0 place-items-center rounded-lg';
  return (
    <div className="anim-fade px-3 pb-6 pt-2">
      <div className="mb-3 flex items-center gap-2">
        <button onClick={onBack} aria-label={backLabel} className="bento bento-tile grid h-10 w-10 shrink-0 place-items-center">
          <ChevronLeft size={18} />
        </button>
        {icon && <div className="grad grid h-10 w-10 shrink-0 place-items-center rounded-xl text-white shadow-lg">{icon}</div>}
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-[17px] leading-tight">{title}</h1>
          {sub && <p className="truncate text-[10px] text-[var(--muted)]">{sub}</p>}
        </div>
        {right}
        {modId !== 'home' && modId !== 'more' && (
          <div className="flex shrink-0 items-center">
            <button onClick={() => { setFavs(f => isFav ? f.filter(x => x !== modId) : [...f, modId]); haptic(8); }} aria-label={isFav ? 'Remove from favourites' : 'Add to favourites'} aria-pressed={isFav} className={cn(toolBtn, isFav && 'nova-confirm-pulse')}>
              <MorphIcon stateKey={isFav ? 'fav-on' : 'fav-off'}>
                <Star size={16} className={isFav ? 'fill-[var(--warn)] text-[var(--warn)]' : 'text-[var(--muted)]'} />
              </MorphIcon>
            </button>
            <button onClick={() => setNoteOpen(true)} aria-label="Notes for this section" className={toolBtn}><NotebookPen size={15} className={hasNote ? 'text-[var(--accent-2)]' : 'text-[var(--muted)]'} /></button>
            <button onClick={copyLink} aria-label="Copy link to this section" className={toolBtn}><Link2 size={15} className="text-[var(--muted)]" /></button>
          </div>
        )}
      </div>
      {modId !== 'home' && modId !== 'more' && !getSettings().purposeLock && isMascotEnabled() && (
        <SectionMascotStrip moduleId={modId} compact />
      )}
      {children}
      <Modal open={noteOpen} onClose={() => setNoteOpen(false)} title="My notes for this section">
        <textarea value={notes[modId] ?? ''} onChange={e => setNotes(n => ({ ...n, [modId]: e.target.value }))} rows={7} placeholder="Jot down tips, formulas, or reminders. Saved on this device." aria-label="Section notes" className="field w-full" />
        <p className="mt-2 text-[9px] text-[var(--muted)]">{(notes[modId] ?? '').length} characters · {b('included in your NOVA backup.')}</p>
      </Modal>
    </div>
  );
}

export function Section({ title, right, children, className }: { title?: string; right?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn('mb-4', className)}>
      {(title || right) && (
        <div className="mb-1.5 flex items-center justify-between px-0.5">
          {title && <h2 className="micro">{title}</h2>}
          {right}
        </div>
      )}
      {children}
    </section>
  );
}

export function Btn({ children, onClick, variant = 'ghost', className, disabled, ariaLabel, small, type = 'button', confirmOnTap }: {
  children: ReactNode; onClick?: () => void; variant?: 'grad' | 'ghost' | 'danger' | 'soft'; className?: string; disabled?: boolean; ariaLabel?: string; small?: boolean; type?: 'button' | 'submit' | 'reset'; confirmOnTap?: boolean;
}) {
  const [pulsing, setPulsing] = useState(false);
  return (
    <button
      type={type}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={() => {
        haptic(8);
        if (confirmOnTap) {
          setPulsing(true);
          window.setTimeout(() => setPulsing(false), 300);
        }
        onClick?.();
      }}
      className={cn(
        'inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl font-semibold transition active:scale-95 disabled:opacity-40',
        small ? 'min-h-9 px-3 text-[11px]' : 'min-h-10 px-4 text-[12.5px]',
        variant === 'grad' && 'grad text-white shadow-lg',
        variant === 'ghost' && 'bento bento-tile',
        variant === 'soft' && 'bg-[color-mix(in_srgb,var(--accent)_16%,transparent)] text-[var(--ink)] border border-[color-mix(in_srgb,var(--accent)_35%,transparent)]',
        variant === 'danger' && 'border border-[color-mix(in_srgb,var(--bad)_45%,transparent)] bg-[color-mix(in_srgb,var(--bad)_12%,transparent)] text-[var(--bad)]',
        pulsing && 'nova-confirm-pulse',
        className,
      )}
    >
      {children}
    </button>
  );
}

export function Chip({ children, tone = 'muted', className }: { children: ReactNode; tone?: 'muted' | 'accent' | 'ok' | 'warn' | 'bad' | 'info'; className?: string }) {
  const tones: Record<string, string> = {
    muted: 'border-white/10 bg-white/[.04] text-[var(--muted)]',
    accent: 'border-[color-mix(in_srgb,var(--accent)_45%,transparent)] bg-[color-mix(in_srgb,var(--accent)_14%,transparent)] text-[var(--ink)]',
    ok: 'border-[color-mix(in_srgb,var(--ok)_45%,transparent)] bg-[color-mix(in_srgb,var(--ok)_12%,transparent)] text-[var(--ok)]',
    warn: 'border-[color-mix(in_srgb,var(--warn)_45%,transparent)] bg-[color-mix(in_srgb,var(--warn)_12%,transparent)] text-[var(--warn)]',
    bad: 'border-[color-mix(in_srgb,var(--bad)_45%,transparent)] bg-[color-mix(in_srgb,var(--bad)_12%,transparent)] text-[var(--bad)]',
    info: 'border-[color-mix(in_srgb,var(--info)_45%,transparent)] bg-[color-mix(in_srgb,var(--info)_12%,transparent)] text-[var(--info)]',
  };
  return <span className={cn('inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-[.07em]', tones[tone], className)}>{children}</span>;
}

export function Progress({ value, className, color, label }: { value: number; className?: string; color?: string; label?: string }) {
  const percent = Math.min(100, Math.max(0, (Number.isFinite(value) ? value : 0) * 100));
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(percent)}
      aria-label={label ?? 'Progress'}
      className={cn('h-1.5 w-full overflow-hidden rounded-full bg-white/[.06]', className)}
    >
      <div className="grad h-full rounded-full transition-[width] duration-500" style={{ width: `${percent}%`, background: color }} />
    </div>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      role="switch" aria-checked={checked} aria-label={label}
      onClick={() => { haptic(8); onChange(!checked); }}
      className={cn('relative h-6 w-11 shrink-0 rounded-full border transition', checked ? 'grad border-transparent' : 'border-white/15 bg-white/[.06]')}
    >
      <span className={cn('absolute top-0.5 h-[18px] w-[18px] rounded-full bg-white shadow transition-all', checked ? 'left-[24px]' : 'left-0.5')} />
    </button>
  );
}

export function Slider({ label, value, min, max, step = 1, onChange, fmt }: {
  label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void; fmt?: (v: number) => string;
}) {
  return (
    <label className="block">
      <div className="mb-0.5 flex items-center justify-between">
        <span className="micro">{label}</span>
        <span className="text-[11px] font-bold text-[var(--accent-2)] tabular">{fmt ? fmt(value) : value}</span>
      </div>
      <input type="range" aria-label={label} min={min} max={max} step={step} value={value} onChange={e => onChange(Number(e.target.value))} className="w-full" />
    </label>
  );
}

export function Empty({ icon, title, body, action }: { icon?: ReactNode; title: string; body?: string; action?: ReactNode }) {
  return (
    <div className="bento flex flex-col items-center gap-2 px-5 py-8 text-center">
      {icon && <div className="grid h-11 w-11 place-items-center rounded-xl bg-white/[.04] text-[var(--muted)]">{icon}</div>}
      <p className="text-[13px] font-semibold">{title}</p>
      {body && <p className="max-w-[280px] text-[11px] leading-relaxed text-[var(--muted)]">{body}</p>}
      {action}
    </div>
  );
}

export function Tabs<T extends string>({ tabs, active, onChange }: { tabs: { id: T; label: string }[]; active: T; onChange: (t: T) => void }) {
  return (
    <div role="group" aria-label="Section tabs" className="no-scrollbar mb-3 flex gap-1.5 overflow-x-auto">
      {tabs.map(t => (
        <button key={t.id} type="button" aria-pressed={active === t.id} data-tab={t.id} onClick={() => { haptic(6); onChange(t.id); }} aria-label={t.label}
          className={cn('min-h-9 shrink-0 rounded-lg border px-3 text-[11px] font-semibold transition',
            active === t.id ? 'grad border-transparent text-white shadow' : 'border-white/10 bg-white/[.03] text-[var(--muted)]')}>
          {t.label}
        </button>
      ))}
    </div>
  );
}

export function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    if (!open) return;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { closeRef.current(); return; }
      if (e.key !== 'Tab' || !ref.current) return;
      const focusable = [...ref.current.querySelectorAll<HTMLElement>('a[href],button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),[tabindex]:not([tabindex="-1"])')].filter(el => !el.hasAttribute('hidden'));
      if (!focusable.length) { e.preventDefault(); ref.current.focus(); return; }
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (e.shiftKey && (document.activeElement === first || !ref.current.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (document.activeElement === last || !ref.current.contains(document.activeElement))) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    ref.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, [open]);
  if (!open) return null;
  return createPortal(
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/60 backdrop-blur-sm anim-fade" onClick={onClose}>
      <div
        ref={ref} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1}
        onClick={e => e.stopPropagation()}
        className={cn('anim-pop m-2 max-h-[86dvh] w-full overflow-y-auto rounded-2xl border border-white/10 bg-[var(--surface,#0c0f16)] p-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-2xl outline-none', wide ? 'max-w-[410px]' : 'max-w-[380px]')}
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-[15px]">{title}</h2>
          <button onClick={onClose} aria-label="Close dialog" className="grid h-10 w-10 place-items-center rounded-lg text-[var(--muted)] hover:bg-white/5"><X size={17} /></button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}

export interface ErrorNavAction { label: string; onClick: () => void; variant?: 'grad' | 'soft' | 'ghost' }

/** Consistent inline error prevention / recovery banner with quick navigation actions. */
export function ErrorAlert({ title, message, actions = [] }: { title?: string; message: string; actions?: ErrorNavAction[] }) {
  return (
    <div role="alert" className="bento anim-fade mb-3 border-[color-mix(in_srgb,var(--warn)_45%,transparent)] bg-[color-mix(in_srgb,var(--warn)_8%,transparent)] p-3">
      <div className="flex items-start gap-2">
        <AlertTriangle size={15} className="mt-0.5 shrink-0 text-[var(--warn)]" />
        <div className="min-w-0 flex-1">
          {title && <p className="text-[11px] font-bold text-[var(--warn)]">{title}</p>}
          <p className="text-[10.5px] leading-relaxed text-[var(--ink)]">{message}</p>
        </div>
      </div>
      {actions.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {actions.map(a => (
            <button
              key={a.label}
              type="button"
              onClick={a.onClick}
              className={cn(
                'min-h-8 rounded-lg px-2.5 text-[10px] font-bold transition active:scale-95',
                a.variant === 'grad'
                  ? 'grad text-white shadow'
                  : 'border border-white/15 bg-white/[.05] text-[var(--ink)] hover:bg-white/10',
              )}
            >
              {a.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function Accordion({ title, children, defaultOpen }: { title: ReactNode; children: ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(!!defaultOpen);
  const [mounted, setMounted] = useState(!!defaultOpen);
  useEffect(() => {
    if (defaultOpen) {
      setMounted(true);
      setOpen(true);
    }
  }, [defaultOpen]);
  useEffect(() => {
    if (open) {
      setMounted(true);
      return;
    }
    if (!mounted) return;
    const t = window.setTimeout(() => setMounted(false), 240);
    return () => window.clearTimeout(t);
  }, [open, mounted]);
  const toggle = () => {
    if (!open) {
      setMounted(true);
      requestAnimationFrame(() => setOpen(true));
    } else {
      setOpen(false);
    }
  };
  return (
    <div className="bento mb-2 overflow-hidden">
      <button onClick={toggle} className="flex min-h-11 w-full items-center justify-between gap-2 px-3 py-2 text-left" aria-expanded={open}>
        <span className="text-[12.5px] font-semibold">{title}</span>
        <ChevronLeft size={15} className={cn('shrink-0 text-[var(--muted)] transition-transform duration-200', open ? '-rotate-90' : 'rotate-180')} />
      </button>
      {mounted && (
        <div className="nova-expand-grid" data-open={open ? 'true' : 'false'}>
          <div className="nova-expand-inner">
            <div className="border-t border-white/[.06] px-3 py-2.5">{children}</div>
          </div>
        </div>
      )}
    </div>
  );
}

/** Configurable MCQ practice with feedback, score tracking and one-tap mistake review. */
export function McqBank({ questions, xpSource, label }: { questions: Mcq[]; xpSource: string; label?: string }) {
  const [, setCards] = useLocalState<SrsCard[]>('nova_srs_cards', []);
  const [length, setLength] = useState<'10' | '20' | 'all'>('10');
  const [shuffleQuestions, setShuffleQuestions] = useState(true);
  const [session, setSession] = useState<Mcq[]>([]);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [missed, setMissed] = useState<Mcq[]>([]);
  const [done, setDone] = useState(false);
  const [savedMisses, setSavedMisses] = useState(false);
  const q = session[idx];
  const shuffle = <T,>(items: T[]) => {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };
  const start = () => {
    const pool = shuffleQuestions ? shuffle(questions) : [...questions];
    setSession(length === 'all' ? pool : pool.slice(0, Number(length)));
    setIdx(0); setPicked(null); setScore(0); setMissed([]); setSavedMisses(false); setDone(false);
  };
  const pick = (i: number) => {
    if (picked !== null || !q) return;
    setPicked(i);
    if (i === q.a) { setScore(s => s + 1); addXp(2, xpSource); haptic(15); }
    else {
      setMissed(m => [...m, q]);
      haptic(40);
      if (getSettings().experimental?.autoQueueWrongMcqs) {
        const now = new Date().toISOString();
        setCards(current => {
          if (current.some(c => c.front === q.q)) return current;
          return [
            ...current,
            {
              id: uid(),
              subject: xpSource.replace(/ MCQ.*/i, '').slice(0, 8) || 'Study',
              front: q.q,
              back: `${q.o[q.a]}${q.why ? ` — ${q.why}` : ''}`,
              ease: 2.5, interval: 0, reps: 0, lapses: 0, due: now, created: now,
            },
          ];
        });
      }
    }
  };
  const next = () => {
    if (idx + 1 >= session.length) { setDone(true); addXp(5, `${xpSource} complete`); }
    else { setIdx(idx + 1); setPicked(null); }
  };
  const addMissed = () => {
    const now = new Date().toISOString();
    setCards(current => {
      const existing = new Set(current.map(c => c.front));
      const fresh = missed.filter(item => !existing.has(item.q)).map(item => ({
        id: uid(), subject: xpSource.replace(/ MCQ.*/i, '').slice(0, 8) || 'Study',
        front: item.q, back: `${item.o[item.a]}${item.why ? ` — ${item.why}` : ''}`,
        ease: 2.5, interval: 0, reps: 0, lapses: 0, due: now, created: now,
      }));
      return [...current, ...fresh];
    });
    setSavedMisses(true);
    toast('Mistakes added to Revision Cards', { body: 'Review them again using spaced repetition.', moduleId: 'review' });
  };
  if (!questions.length) return <Empty title="No questions here yet" body="This practice bank is empty." />;
  if (!session.length) return (
    <div className="bento p-3.5">
      <p className="micro mb-1">{label ?? 'MCQ practice'}</p>
      <p className="mb-3 text-[11px] text-[var(--muted)]">{questions.length} questions available · choose a session size</p>
      <div className="mb-3 grid grid-cols-3 gap-1.5">
        {([{ id: '10', label: '10' }, { id: '20', label: '20' }, { id: 'all', label: 'All' }] as const).map(option => (
          <button key={option.id} type="button" onClick={() => setLength(option.id)} aria-pressed={length === option.id}
            className={`min-h-10 rounded-lg border text-[11px] font-bold ${length === option.id ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]'}`}>{option.label}</button>
        ))}
      </div>
      <button type="button" onClick={() => setShuffleQuestions(v => !v)} aria-pressed={shuffleQuestions}
        className="mb-3 flex min-h-10 w-full items-center justify-between rounded-lg border border-white/10 px-3 text-[10.5px]">
        <span className="flex items-center gap-2"><Shuffle size={13} /> Shuffle question order</span><b className="text-[var(--accent-2)]">{shuffleQuestions ? 'On' : 'Off'}</b>
      </button>
      <Btn variant="grad" className="w-full" onClick={start}>Start practice · {length === 'all' ? questions.length : Math.min(Number(length), questions.length)} questions</Btn>
      <p className="mt-2 text-[9px] leading-relaxed text-[var(--muted)]">Missed questions can be saved to Revision Cards. Questions are supplementary practice, not official past-paper items unless labelled otherwise.</p>
    </div>
  );
  if (done) return (
    <div className="bento-hero anim-pop p-5 text-center">
      <Sparkles className="mx-auto mb-2 text-[var(--accent-2)]" size={22} />
      <p className="text-[20px] font-bold tabular">{score} / {session.length}</p>
      <p className="mb-1 text-[11px] text-[var(--muted)]">{Math.round(score / session.length * 100)}% · {missed.length} missed</p>
      <p className="mb-3 text-[10px] text-[var(--muted)]">{score === session.length ? 'Excellent — every answer was correct.' : 'Review your mistakes before attempting another round.'}</p>
      {missed.length > 0 && <Btn className="mb-2 w-full" onClick={addMissed} disabled={savedMisses}><Layers size={13} />{savedMisses ? 'Mistakes saved' : `Add ${missed.length} mistakes to Revision Cards`}</Btn>}
      <Btn variant="grad" onClick={() => { setSession([]); setDone(false); }}>New practice session</Btn>
    </div>
  );
  return (
    <div>
      <div className="mb-2 flex items-center justify-between"><span className="micro">{label ?? 'MCQ practice'}</span><span className="text-[10px] text-[var(--muted)] tabular">{idx + 1}/{session.length} · score {score}</span></div>
      <Progress value={(idx + (picked !== null ? 1 : 0)) / session.length} className="mb-3" />
      <div className="bento p-3.5">
        {(q.confirmedChapter || q.inferredChapter || q.syllabusSlo || q.verificationStatus) && (
          <div className="mb-2 flex flex-wrap items-center gap-1 text-[8.5px]">
            {q.classificationOrigin === 'curated-textbook' && q.confirmedSlo ? (
              <>
                <span className="rounded bg-[color-mix(in_srgb,var(--ok)_16%,transparent)] px-1.5 py-0.5 font-mono text-[var(--ok)]">SLO: {q.confirmedSlo}</span>
                {q.confirmedChapter && <span className="truncate rounded bg-white/[.04] px-1.5 py-0.5 text-[var(--muted)]">{q.confirmedChapter}</span>}
              </>
            ) : (
              <>
                {q.inferredSlo && <span className="rounded bg-white/[.06] px-1.5 py-0.5 font-mono text-[var(--muted)]">Inferred: {q.inferredSlo}</span>}
                {q.inferredChapter && <span className="truncate rounded bg-white/[.04] px-1.5 py-0.5 text-[var(--muted)]">{q.inferredChapter}</span>}
              </>
            )}
            {q.stage && q.difficulty && (
              <span className="rounded bg-white/[.04] px-1.5 py-0.5 capitalize text-[var(--muted)]">
                {q.classificationOrigin === 'inferred-heuristic' ? 'Est. ' : ''}{q.stage} · {q.difficulty}
              </span>
            )}
            {q.verificationStatus && (
              <span className={cn(
                'ml-auto rounded px-1.5 py-0.5 font-bold uppercase tracking-wider',
                q.verificationStatus === 'verified'
                  ? 'bg-[color-mix(in_srgb,var(--ok)_16%,transparent)] text-[var(--ok)]'
                  : q.verificationStatus === 'ambiguous'
                    ? 'bg-[color-mix(in_srgb,var(--bad)_16%,transparent)] text-[var(--bad)]'
                    : 'bg-[color-mix(in_srgb,var(--warn)_14%,transparent)] text-[var(--warn)]',
              )}>
                {q.verificationStatus === 'verified' ? 'Confirmed Ref' : q.verificationStatus === 'ambiguous' ? 'Needs review' : 'Inferred · Unverified'}
              </span>
            )}
          </div>
        )}
        <p className="mb-3 text-[13.5px] font-semibold leading-snug" dir="auto"><MathText text={q.q} /></p>
        <div className="space-y-1.5">{q.o.map((opt, i) => {
          const state = picked === null ? 'idle' : i === q.a ? 'right' : i === picked ? 'wrong' : 'dim';
          return <button key={i} type="button" onClick={() => pick(i)} disabled={picked !== null} dir="auto"
            className={cn('flex min-h-11 w-full items-center gap-2 rounded-lg border px-3 py-2 text-left text-[12px] transition',
              state === 'idle' && 'border-white/10 bg-white/[.03] hover:border-[var(--accent)]',
              state === 'right' && 'nova-confirm-pulse border-[var(--ok)] bg-[color-mix(in_srgb,var(--ok)_14%,transparent)]',
              state === 'wrong' && 'border-[var(--bad)] bg-[color-mix(in_srgb,var(--bad)_12%,transparent)]',
              state === 'dim' && 'border-white/[.06] opacity-50')}>
            <span className="micro w-4 shrink-0">{String.fromCharCode(65 + i)}</span><span className="flex-1"><MathText text={opt} /></span>
            {state === 'right' && <CheckCircle2 size={15} className="shrink-0 text-[var(--ok)]" />}
            {state === 'wrong' && <XCircle size={15} className="shrink-0 text-[var(--bad)]" />}
          </button>;
        })}</div>
        {picked !== null && (
          <div className="anim-fade mt-3 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[10.5px] text-[var(--muted)]" dir="auto"><MathText text={q.why ?? (picked === q.a ? 'Correct.' : `Correct answer: ${String.fromCharCode(65 + q.a)}.`)} /></p>
              <Btn variant="grad" small onClick={next}>{idx + 1 >= session.length ? 'Finish' : 'Next'}</Btn>
            </div>
            {(q.textbookRef || q.reviewNote) && (
              <p className="border-t border-white/[.06] pt-1 text-[9px] text-[var(--muted)]">
                {q.textbookRef}{q.reviewNote ? ` · Review note: ${q.reviewNote}` : ''}
              </p>
            )}
          </div>
        )}
      </div>
      <button type="button" onClick={() => { setSession([]); setDone(false); }} className="mt-2 min-h-9 w-full text-[10px] text-[var(--muted)]">Exit practice</button>
    </div>
  );
}
