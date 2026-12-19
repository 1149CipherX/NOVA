import { useEffect, useState } from 'react';
import { BookOpen, Globe2, Newspaper, Palette, Sparkles, Sun, X } from 'lucide-react';
import { getStudioPrefs, type StudioPrefs } from '@/lib/storage';
import { brandText } from '@/lib/brand';
import { useDailyLogo } from '@/lib/dailyLogo';
import { cn } from '@/utils/cn';

export interface LoadingStep {
  label: string;
  sub: string;
  icon: 'news' | 'weather' | 'earth' | 'study' | 'theme';
}

const DEFAULT_LOADING_STEPS: LoadingStep[] = [
  { label: 'Fetching world news…', sub: 'Refreshing international headlines & reader digest', icon: 'news' },
  { label: 'Fetching live weather…', sub: 'Checking city conditions, UV & local forecast', icon: 'weather' },
  { label: 'Syncing Earth & orbit feeds…', sub: 'Updating live counters, ISS pass & telemetry', icon: 'earth' },
  { label: 'Preparing offline study vault…', sub: 'Hydrating SRS cards, notes & board analytics', icon: 'study' },
  { label: 'Applying your custom colors…', sub: 'Rendering your selected palette & joyful accents', icon: 'theme' },
];

const STEP_ICONS = {
  news: Newspaper,
  weather: Sun,
  earth: Globe2,
  study: BookOpen,
  theme: Palette,
} as const;

export function NovaLoadingScreen({
  mode = 'module',
  title,
  steps = DEFAULT_LOADING_STEPS,
  onClose,
}: {
  mode?: 'module' | 'inline' | 'overlay';
  title?: string;
  steps?: LoadingStep[];
  onClose?: () => void;
}) {
  const [stepIdx, setStepIdx] = useState(0);
  const [prefs, setPrefs] = useState<StudioPrefs>(() => getStudioPrefs());
  const { src: logoUrl } = useDailyLogo();
  const displayTitle = title ?? `${prefs.appTitle || 'Nova'} ✦ Syncing`;

  useEffect(() => {
    const sync = () => setPrefs(getStudioPrefs());
    window.addEventListener('nova:settings', sync);
    window.addEventListener('nova:ls', sync);
    return () => {
      window.removeEventListener('nova:settings', sync);
      window.removeEventListener('nova:ls', sync);
    };
  }, []);

  useEffect(() => {
    if (steps.length <= 1) return;
    const id = window.setInterval(() => {
      setStepIdx(i => (i + 1) % steps.length);
    }, 520);
    return () => window.clearInterval(id);
  }, [steps.length]);

  const current = steps[stepIdx % steps.length];
  const Icon = STEP_ICONS[current.icon];

  const card = (
    <div
      className={cn(
        'relative overflow-hidden border p-4 text-center shadow-xl',
        mode === 'inline' ? 'mb-3 rounded-2xl' : 'w-full max-w-[330px] rounded-3xl p-5',
      )}
      style={{
        borderColor: 'color-mix(in srgb, var(--accent) 45%, transparent)',
        background: `linear-gradient(145deg, color-mix(in srgb, var(--accent) 20%, var(--surface)), color-mix(in srgb, var(--accent-2) 14%, var(--surface)))`,
        boxShadow: '0 14px 36px -14px color-mix(in srgb, var(--accent) 45%, transparent)',
      }}
      role="status"
      aria-live="polite"
    >
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close loading preview"
          className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-white/10 text-[var(--ink)] hover:bg-white/20"
        >
          <X size={14} />
        </button>
      )}
      <div className="mx-auto mb-2.5 flex w-fit items-center justify-center">
        <div className="relative">
          <div
            className="grid h-16 w-16 place-items-center overflow-hidden rounded-2xl border border-white/15 p-1.5"
            style={{
              background: 'radial-gradient(circle at 50% 40%, #16203f, #060a16 74%)',
              boxShadow: '0 0 30px color-mix(in srgb, var(--accent) 55%, transparent), 0 0 16px color-mix(in srgb, var(--accent-2) 32%, transparent)',
            }}
          >
            <img src={logoUrl} alt={brandText('NOVA Emblem Logo')} className="h-full w-full object-contain" draggable={false} />
          </div>
          <span className="grad absolute -bottom-1.5 -right-1.5 grid h-6 w-6 place-items-center rounded-full border-2 border-[var(--surface)] text-white shadow-md" aria-hidden="true">
            <Icon size={12} />
          </span>
        </div>
      </div>
      <p className="text-[10px] font-bold uppercase tracking-[.14em]" style={{ color: 'var(--accent-2)' }}>
        <Sparkles size={10} className="mr-1 inline" />
        {displayTitle}
      </p>
      <p className="mt-1 text-[14px] font-bold text-[var(--ink)]">{current.label}</p>
      <p className="mt-0.5 text-[10px] text-[var(--muted)]">{current.sub}</p>

      <div className="mx-auto mt-3 h-1.5 w-44 overflow-hidden rounded-full bg-white/10">
        <div
          className="grad h-full rounded-full transition-all duration-500"
          style={{ width: `${Math.round(((stepIdx + 1) / steps.length) * 100)}%` }}
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5 text-[9px] text-[var(--muted)]">
        <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/15 px-2 py-0.5 font-mono">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: 'var(--accent)' }} />
          {prefs.accent}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/15 px-2 py-0.5 font-mono">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: 'var(--accent-2)' }} />
          {prefs.accent2}
        </span>
      </div>
    </div>
  );

  if (mode === 'inline') return card;
  if (mode === 'overlay') {
    return (
      <div
        className="fixed inset-0 z-50 grid place-items-center px-5"
        style={{
          background: 'color-mix(in srgb, var(--bg) 92%, transparent)',
          backgroundImage: 'radial-gradient(460px 300px at 50% -60px, color-mix(in srgb, var(--accent) 32%, transparent), transparent 72%)',
        }}
      >
        {card}
      </div>
    );
  }
  return <div className="grid min-h-[54dvh] place-items-center px-4">{card}</div>;
}
