import { Check, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Btn, Modal } from '@/components/ui';
import {
  LAUNCHER_ICON_KEY,
  LAUNCHER_ICON_VARIANTS,
  getActiveLauncherIconIdx,
  setLauncherIconFromEvent,
} from '@/lib/launcherIcon';
import { playChime, toast } from '@/lib/utils';
import { cn } from '@/utils/cn';

/**
 * 16-variant built-in mascot launcher icon picker triggered by typing `icon_change`
 * in NOVA Search. Saves the selected index (1..16) to `nova_launcher_icon_idx`
 * and applies the native Android launcher alias without routine startup rotation.
 */
export function IconPickerModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [selected, setSelected] = useState<number>(() => getActiveLauncherIconIdx() || 1);

  useEffect(() => {
    if (!open) return;
    setSelected(getActiveLauncherIconIdx() || 1);
    const sync = (e: Event) => {
      if ((e as CustomEvent<string>).detail === LAUNCHER_ICON_KEY) {
        setSelected(getActiveLauncherIconIdx() || 1);
      }
    };
    window.addEventListener('nova:ls', sync);
    return () => window.removeEventListener('nova:ls', sync);
  }, [open]);

  const choose = (index: number, label: string) => {
    const applied = setLauncherIconFromEvent(index);
    setSelected(applied || index);
    playChime('ok');
    toast(`Launcher icon set to #${applied || index} (${label})`, {
      body: 'Saved for your home screen. Android may take a few seconds to refresh.',
      mascot: 'proud',
    });
    onClose();
  };

  const activeDisplayIdx = selected >= 1 ? selected : 1;

  return (
    <Modal open={open} onClose={onClose} title="Launcher Icon · 16 Mascots" wide>
      <div className="space-y-3" data-testid="icon-picker-modal">
        <div className="bento-hero p-3">
          <p className="micro text-[var(--accent-2)]">Home screen icon picker</p>
          <p className="mt-1 text-[11px] leading-relaxed text-[var(--muted)]">
            Choose from all 16 built-in mascot launcher icons. Your choice is saved automatically — startup rotation is off, and automatic changes happen only on app events.
          </p>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {LAUNCHER_ICON_VARIANTS.map(v => {
            const active = activeDisplayIdx === v.index;
            return (
              <button
                key={v.index}
                type="button"
                data-testid={`launcher-icon-option-${v.index}`}
                aria-pressed={active}
                onClick={() => choose(v.index, v.label)}
                className={cn(
                  'bento bento-tile relative flex flex-col items-center gap-1 rounded-2xl p-2 text-center transition active:scale-95',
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
                  alt={`Mascot icon #${v.index} ${v.label}`}
                  className="h-12 w-12 rounded-xl object-contain"
                  draggable={false}
                />
                <span className="w-full truncate text-[9.5px] font-bold leading-tight text-[var(--ink)]">
                  #{v.index} {v.label}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <span className="text-[9.5px] text-[var(--muted)]">
            Active: #{activeDisplayIdx} · Command: <code className="font-mono">icon_change</code>
          </span>
          <Btn small variant="soft" onClick={() => choose(1, LAUNCHER_ICON_VARIANTS[0].label)}>
            <RotateCcw size={12} /> Default (#1)
          </Btn>
        </div>
      </div>
    </Modal>
  );
}
