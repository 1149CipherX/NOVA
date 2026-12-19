import { Check, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Btn, Modal } from '@/components/ui';
import {
  LAUNCHER_BASE_INDEX,
  LAUNCHER_CHROME_INDEX,
  LAUNCHER_ICON_KEY,
  LAUNCHER_ICON_VARIANTS,
  getActiveLauncherIconIdx,
  getDailyLauncherIndex,
  setLauncherIconFromEvent,
} from '@/lib/launcherIcon';
import { playChime, toast } from '@/lib/utils';
import { cn } from '@/utils/cn';

/**
 * Launcher icon picker triggered by typing `icon_change` in NOVA Search.
 * Includes the two new brand emblems (Crystal default #0 and Chrome #17) plus
 * all 16 built-in mascot icons (#1..#16). Choices save to
 * `nova_launcher_icon_idx` and are applied natively on selection only.
 */
export function IconPickerModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [selected, setSelected] = useState<number>(() => getActiveLauncherIconIdx());
  const dailyIdx = getDailyLauncherIndex();

  useEffect(() => {
    if (!open) return;
    setSelected(getActiveLauncherIconIdx());
    const sync = (e: Event) => {
      if ((e as CustomEvent<string>).detail === LAUNCHER_ICON_KEY) {
        setSelected(getActiveLauncherIconIdx());
      }
    };
    window.addEventListener('nova:ls', sync);
    return () => window.removeEventListener('nova:ls', sync);
  }, [open]);

  const choose = (index: number, label: string) => {
    const applied = setLauncherIconFromEvent(index);
    setSelected(applied);
    playChime('ok');
    toast(index === LAUNCHER_BASE_INDEX || index === LAUNCHER_CHROME_INDEX
      ? `Launcher logo set to ${label}`
      : `Launcher icon set to #${applied} (${label})`, {
      body: 'Saved for your home screen. Crystal and Chrome alternate automatically each day; Android may take a few seconds to refresh.',
      mascot: 'proud',
    });
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Launcher Icon — Brand Logos & 16 Mascots" wide>
      <div className="space-y-3" data-testid="icon-picker-modal">
        <div className="bento-hero nova-mask-reveal p-3 text-center">
          <p className="micro text-[var(--accent-2)]">Home screen icon picker</p>
          <p className="mt-1 text-[10.5px] leading-relaxed text-[var(--muted)]">
            Crystal Emblem is the default and automatically swaps with Chrome Star every day. Choose either logo or any of the 16 centered mascot icons below — mascot switches only fire on real app events.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 min-[380px]:grid-cols-4">
          {LAUNCHER_ICON_VARIANTS.map(v => {
            const active = selected === v.index;
            const autoToday = v.index === dailyIdx;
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
            Active: {selected === LAUNCHER_BASE_INDEX ? 'Crystal (#0)' : selected === LAUNCHER_CHROME_INDEX ? 'Chrome (#17)' : `#${selected}`} · Command: <code className="font-mono">icon_change</code>
          </span>
          <Btn small variant="soft" onClick={() => choose(LAUNCHER_BASE_INDEX, 'Crystal')}>
            <RotateCcw size={12} /> Default (Crystal)
          </Btn>
        </div>
      </div>
    </Modal>
  );
}
