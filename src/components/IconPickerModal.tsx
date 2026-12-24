import { Check, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Btn, Modal, Toggle } from '@/components/ui';
import {
  LAUNCHER_BASE_INDEX,
  LAUNCHER_CHROME_INDEX,
  LAUNCHER_NSTAR_INDEX,
  LAUNCHER_ICON_AUTO_KEY,
  LAUNCHER_ICON_KEY,
  LAUNCHER_ICON_VARIANTS,
  chooseLauncherIcon,
  getActiveLauncherIconIdx,
  getDailyLauncherIndex,
  isLauncherIconAutoEnabled,
  launcherIconLabel,
  setLauncherIconAuto,
} from '@/lib/launcherIcon';
import { playChime, toast } from '@/lib/utils';
import { cn } from '@/utils/cn';

/**
 * Launcher icon picker triggered by typing `icon_change` in NOVA Search (or the
 * Settings → Appearance "Choose icon" button). Includes the two brand emblems
 * (Crystal default #0 and Chrome #17) plus all 16 built-in mascot icons (#1..#16).
 *
 * Choosing an icon always applies it immediately and turns auto-switching off,
 * so an explicit pick is never overridden. Auto-switching is opt-in: only when
 * enabled do Crystal/Chrome alternate daily and milestone events swap mascots.
 */
export function IconPickerModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [selected, setSelected] = useState<number>(() => getActiveLauncherIconIdx());
  const [auto, setAuto] = useState<boolean>(() => isLauncherIconAutoEnabled());
  const [wasOpen, setWasOpen] = useState(open);
  const dailyIdx = getDailyLauncherIndex();

  // Refresh the visible state during the same render that opens the dialog, so
  // the first painted frame never shows a stale icon or auto-switch value.
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setSelected(getActiveLauncherIconIdx());
      setAuto(isLauncherIconAutoEnabled());
    }
  }

  useEffect(() => {
    if (!open) return;
    const sync = (e: Event) => {
      const key = (e as CustomEvent<string>).detail;
      if (key === LAUNCHER_ICON_KEY) setSelected(getActiveLauncherIconIdx());
      if (key === LAUNCHER_ICON_AUTO_KEY) setAuto(isLauncherIconAutoEnabled());
    };
    window.addEventListener('nova:ls', sync);
    return () => window.removeEventListener('nova:ls', sync);
  }, [open]);

  const choose = (index: number, label: string) => {
    const applied = chooseLauncherIcon(index);
    setSelected(applied);
    setAuto(false);
    playChime('ok');
    toast(index === LAUNCHER_BASE_INDEX || index === LAUNCHER_CHROME_INDEX || index === LAUNCHER_NSTAR_INDEX
      ? `Launcher logo set to ${label}`
      : `Launcher icon set to #${applied} (${label})`, {
      body: 'Saved for your home screen and kept fixed — auto-switching is off, so Android will not replace it on its own.',
      mascot: 'proud',
    });
    onClose();
  };

  const toggleAuto = (enabled: boolean) => {
    const applied = setLauncherIconAuto(enabled);
    setAuto(enabled);
    setSelected(applied);
    playChime(enabled ? 'ok' : 'tap');
    toast(enabled ? 'Launcher icon auto-switch on' : 'Launcher icon auto-switch off', {
      body: enabled
        ? `Today's emblem (${launcherIconLabel(applied)}) applied. Crystal and Chrome alternate daily, and milestone events may switch mascots.`
        : `Your current icon (${launcherIconLabel(applied)}) is now fixed until you pick another.`,
    });
  };

  return (
    <Modal open={open} onClose={onClose} title="Launcher Icon — Brand Logos & 16 Mascots" wide>
      <div className="space-y-3" data-testid="icon-picker-modal">
        <div className="bento-hero nova-mask-reveal p-3 text-center">
          <p className="micro text-[var(--accent-2)]">Home screen icon picker</p>
          <p className="mt-1 text-[10.5px] leading-relaxed text-[var(--muted)]">
            Crystal Emblem is the default. Picking any icon below applies it right away and keeps it fixed — your choice always wins over daily and event changes.
          </p>
        </div>

        <div className="bento flex items-center justify-between gap-2 p-3" data-testid="icon-picker-auto-row">
          <div className="min-w-0">
            <span className="block text-[11px] font-semibold">Auto-switch launcher icon</span>
            <span className="block text-[9.5px] leading-relaxed text-[var(--muted)]">
              {auto
                ? 'On: Crystal and Chrome alternate once a day, and milestone events may switch to a mascot.'
                : 'Off (default): the icon stays exactly as you picked it until you toggle this on.'}
            </span>
          </div>
          <Toggle checked={auto} onChange={toggleAuto} label="Auto-switch launcher icon" />
        </div>

        <div className="grid grid-cols-3 gap-2 min-[380px]:grid-cols-4">
          {LAUNCHER_ICON_VARIANTS.map(v => {
            const active = selected === v.index;
            const autoToday = auto && v.index === dailyIdx;
            return (
              <button
                key={v.index}
                type="button"
                data-testid={`launcher-icon-option-${v.index}`}
                aria-pressed={active}
                aria-label={`Icon ${v.index}: ${v.label}`}
                onClick={() => choose(v.index, v.label)}
                className={cn(
                  'bento bento-tile relative flex min-h-[92px] flex-col items-center gap-1 rounded-2xl p-2 text-center transition active:scale-95',
                  active && 'nova-confirm-pulse border-[var(--accent-2)] bg-[color-mix(in_srgb,var(--accent-2)_16%,transparent)]',
                )}
              >
                {active && (
                  <span className="grad absolute right-1 top-1 grid h-4 w-4 place-items-center rounded-full text-white shadow">
                    <Check size={10} />
                  </span>
                )}
                <img
                  src={v.src}
                  alt={`${v.label} launcher icon`}
                  className={cn('h-12 w-12 rounded-xl', v.brand ? 'object-contain' : 'object-contain')}
                  draggable={false}
                />
                <span className="w-full truncate text-[9.5px] font-bold leading-tight text-[var(--ink)]">
                  {v.brand ? v.label : `#${v.index} ${v.label}`}
                </span>
                {autoToday && (
                  <span className="rounded-full bg-white/[.08] px-1.5 py-0.5 text-[7.5px] font-bold uppercase tracking-wide text-[var(--accent-2)]">
                    Today
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <span className="text-[9.5px] text-[var(--muted)]">
            Active: {selected === LAUNCHER_BASE_INDEX ? 'Crystal (#0)' : selected === LAUNCHER_CHROME_INDEX ? 'Chrome (#17)' : selected === LAUNCHER_NSTAR_INDEX ? 'N-Star (#18)' : `#${selected}`} · {auto ? 'Auto-switch on' : 'Fixed'} · Command: <code className="font-mono">icon_change</code>
          </span>
          <Btn small variant="soft" onClick={() => choose(LAUNCHER_BASE_INDEX, 'Crystal')}>
            <RotateCcw size={12} /> Default (Crystal)
          </Btn>
        </div>
      </div>
    </Modal>
  );
}
