import { BookOpen, CheckCircle2, Compass, Gamepad2, Globe2, HeartPulse, LockOpen, RotateCcw, Sparkles, Wrench } from 'lucide-react';
import { getSettings, type DedicatedPurposeId } from '@/lib/storage';
import { activatePurposeLock } from '@/lib/purposeVault';
import { PURPOSE_GROUP_LIST } from '@/modules/registry';
import { playChime, toast } from '@/lib/utils';
import { Btn, Chip, Modal } from '@/components/ui';
import { cn } from '@/utils/cn';

const GROUP_ICONS: Record<DedicatedPurposeId, typeof BookOpen> = {
  studies: BookOpen,
  entertainment: Gamepad2,
  research: Compass,
  online: Globe2,
  tools: Wrench,
  mind: HeartPulse,
};

export function PurposeVaultModal({
  open,
  onClose,
  onAfterChange,
}: {
  open: boolean;
  onClose: () => void;
  onAfterChange: () => void;
}) {
  const settings = getSettings();
  const active = settings.purposeLock ?? null;

  const choose = (id: DedicatedPurposeId | null, label: string) => {
    activatePurposeLock(id);
    playChime('ok');
    onClose();
    onAfterChange();
    toast(id ? `${label} mode active` : 'Full NOVA restored', {
      body: id
        ? 'Other sections are cleanly paused with zero trace — saved progress remains untouched.'
        : 'All stopped sections and your prior history are back unchanged.',
    });
  };

  return (
    <Modal open={open} onClose={onClose} title="Dedicated Purpose Studio">
      <div className="space-y-3">
        <div className="bento-hero p-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="micro text-[var(--accent-2)]">Single-Purpose Workspace</p>
              <p className="mt-0.5 text-[11.5px] font-bold">
                {active ? `Locked: ${PURPOSE_GROUP_LIST.find(g => g.id === active)?.name ?? active}` : 'Full NOVA (All Groups Open)'}
              </p>
            </div>
            <Chip tone={active ? 'ok' : 'accent'}>{active ? 'Dedicated' : 'Full'}</Chip>
          </div>
          <p className="mt-1.5 text-[10px] leading-relaxed text-[var(--muted)]">
            Choose 1 group to turn the entire app strictly into that purpose (only Core Search, Settings &amp; that group stay visible). Paused modules leave zero trace yet keep every save intact until restored.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-2">
          {PURPOSE_GROUP_LIST.map(g => {
            const Icon = GROUP_ICONS[g.id];
            const isSelected = active === g.id;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => choose(g.id, g.name)}
                className={cn(
                  'bento bento-tile flex items-center gap-2.5 p-2.5 text-left transition',
                  isSelected && 'border-2',
                )}
                style={{
                  borderColor: isSelected ? g.accent : undefined,
                  background: isSelected ? `color-mix(in srgb, ${g.accent} 14%, var(--surface))` : undefined,
                }}
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-white shadow" style={{ background: g.accent }}>
                  <Icon size={17} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5 text-[12px] font-bold">
                    {g.name}
                    <span className="rounded-full bg-white/[.08] px-1.5 py-0.5 text-[8.5px] font-semibold text-[var(--muted)]">
                      {g.moduleIds.size} modules
                    </span>
                  </span>
                  <span className="mt-0.5 block line-clamp-2 text-[9.5px] leading-snug text-[var(--muted)]">{g.tagline}</span>
                </span>
                {isSelected && <CheckCircle2 size={17} className="shrink-0 text-[var(--ok)]" />}
              </button>
            );
          })}
        </div>

        <div className="flex gap-2 pt-1">
          {active && (
            <Btn variant="grad" className="flex-1" onClick={() => choose(null, 'Full NOVA')}>
              <RotateCcw size={13} /> Restore Full NOVA (Everything Back)
            </Btn>
          )}
          <Btn variant="soft" className={active ? '' : 'w-full'} onClick={onClose}>
            {active ? 'Keep Active' : <><LockOpen size={13} /> Stay in Full App <Sparkles size={11} /></>}
          </Btn>
        </div>
      </div>
    </Modal>
  );
}
