import { useEffect, useState } from 'react';
import { BookOpen, CheckCircle2, Compass, Crown, Gamepad2, Globe2, HeartPulse, LockOpen, RotateCcw, Save, Search, Sparkles, Wrench, Zap } from 'lucide-react';
import { DEFAULT_STUDIO_PREFS, getSettings, getStudioPrefs, lsGet, lsSet, saveSettings, saveStudioPrefs, type DedicatedPurposeId, type StudioPrefs } from '@/lib/storage';
import { activatePurposeLock, PURPOSE_TRIGGER_CODE } from '@/lib/purposeVault';
import { FEATURE_IDS, FEATURES_CHANGED_EVENT } from '@/lib/featureUnlock';
import { PURPOSE_GROUP_LIST } from '@/modules/registry';
import { sfx } from '@/lib/sfx';
import { addXp } from '@/lib/xp';
import { playChime, toast } from '@/lib/utils';
import { Btn, Chip, Modal, useLocalState } from '@/components/ui';
import { brandText } from '@/lib/brand';
import { cn } from '@/utils/cn';

const GROUP_ICONS: Record<DedicatedPurposeId, typeof BookOpen> = {
  power: Crown,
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
  const [studioPrefs] = useLocalState<StudioPrefs>('nova_studio_prefs', DEFAULT_STUDIO_PREFS);
  const currentAppName = studioPrefs.appTitle?.trim() || DEFAULT_STUDIO_PREFS.appTitle;
  const [studioSearch, setStudioSearch] = useState('');
  const [nameUnlocked, setNameUnlocked] = useState(false);
  const [hacksOpen, setHacksOpen] = useState(false);
  const [nameDraft, setNameDraft] = useState('');
  const [nameNotice, setNameNotice] = useState('');

  useEffect(() => {
    if (!open) {
      setStudioSearch('');
      setNameUnlocked(false);
      setHacksOpen(false);
      setNameDraft(getStudioPrefs().appTitle || DEFAULT_STUDIO_PREFS.appTitle);
      setNameNotice('');
    }
  }, [open]);

  const empowerAllPower = () => {
    activatePurposeLock('power');
    const cur = getSettings();
    saveSettings({
      ...cur,
      features: [...FEATURE_IDS],
      experimental: {
        ...cur.experimental,
        soundAcrossApp: true,
        autoResumeMedia: true,
        celebrationBanner: true,
        morphismDepth: true,
        powerDeveloperTools: true,
        arroxyBatchQueue: true,
        bigStorageMode: true,
      },
    });
    window.dispatchEvent(new CustomEvent(FEATURES_CHANGED_EVENT));
    sfx('celebrate', true);
    window.dispatchEvent(new CustomEvent('nova:confetti'));
    onClose();
    onAfterChange();
    toast('Apex Power Studio Enabled', { body: 'All modules, level-gated feature packs, cmd navigation & power tools empowered!' });
  };

  const grantLudoGemsAndSkins = () => {
    const raw = lsGet<Record<string, unknown>>('nova_ludo_profile', {});
    const curGems = typeof raw.gems === 'number' ? raw.gems : 500;
    lsSet('nova_ludo_profile', {
      ...raw,
      gems: curGems + 2000,
      unlockedBoards: ['royal', 'classic', 'emerald', 'midnight'],
      unlockedDice: ['ivory', 'gold', 'cyber', 'ruby'],
      unlockedPawns: ['classic', 'crown', 'star', 'shield'],
    });
    sfx('xp', true);
    toast('+2,000 Ludo Gems & All Arena Skins Unlocked');
  };

  const onStudioSearchChange = (value: string) => {
    if (value.trim() === PURPOSE_TRIGGER_CODE) {
      setNameUnlocked(true);
      setStudioSearch('');
      setNameDraft(getStudioPrefs().appTitle || DEFAULT_STUDIO_PREFS.appTitle);
      setNameNotice('');
      playChime('tap');
      return;
    }
    setStudioSearch(value);
  };

  const saveAppName = (raw: string) => {
    const clean = raw.replace(/<[^>]*>/g, '').trim();
    if (!clean || clean.length > 5) {
      setNameNotice(`Must be 1–5 characters (got ${clean.length}).`);
      return;
    }
    const saved = saveStudioPrefs({ appTitle: clean });
    setNameDraft(saved.appTitle);
    setNameNotice(`App name changed to "${saved.appTitle}" — restart the app to apply.`);
    playChime('ok');
    toast(`App name changed to "${saved.appTitle}"`, {
      body: 'Please restart the app for changes to take full effect.',
      mascot: 'proud',
      urgency: 'hard',
    });
  };

  const searchTerm = studioSearch.trim().toLowerCase();
  const visibleGroups = searchTerm
    ? PURPOSE_GROUP_LIST.filter(g => `${g.name} ${g.tagline}`.toLowerCase().includes(searchTerm))
    : PURPOSE_GROUP_LIST;

  const choose = (id: DedicatedPurposeId | null, label: string) => {
    activatePurposeLock(id);
    playChime('ok');
    onClose();
    onAfterChange();
    toast(id ? `${label} mode active` : brandText('Full NOVA restored'), {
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
                {active ? `Locked: ${PURPOSE_GROUP_LIST.find(g => g.id === active)?.name ?? active}` : brandText('Full NOVA (All Groups Open)')}
              </p>
            </div>
            <Chip tone={active ? 'ok' : 'accent'}>{active ? 'Dedicated' : 'Full'}</Chip>
          </div>
          <p className="mt-1.5 text-[10px] leading-relaxed text-[var(--muted)]">
            Choose 1 group to turn the entire app strictly into that purpose (only Core Search, Settings &amp; that group stay visible). Paused modules leave zero trace yet keep every save intact until restored.
          </p>
        </div>

        <div className="bento flex items-center gap-2 px-2.5 py-1.5" data-testid="studio-search-bar">
          <Search size={13} className="shrink-0 text-[var(--muted)]" />
          <input
            type="text"
            value={studioSearch}
            onChange={e => onStudioSearchChange(e.target.value)}
            placeholder="Search studio settings…"
            aria-label="Search purpose studio"
            autoComplete="off"
            maxLength={48}
            className="min-h-8 min-w-0 flex-1 bg-transparent text-[11px] outline-none placeholder:text-[var(--muted)]"
          />
          {studioSearch && (
            <button
              type="button"
              onClick={() => setStudioSearch('')}
              className="min-h-7 rounded-md bg-white/[.06] px-2 text-[9px] font-bold text-[var(--muted)]"
            >
              Clear
            </button>
          )}
        </div>

        {nameUnlocked && (
          <div className="bento space-y-2 p-3" data-testid="studio-app-name-editor">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="micro text-[var(--accent-2)]">App Name · Unlocked</p>
                <p className="mt-0.5 truncate text-[12px] font-bold" data-testid="studio-app-name-current">{currentAppName}</p>
              </div>
              <Chip tone="ok">Editable</Chip>
            </div>
            <p className="text-[9.5px] leading-relaxed text-[var(--muted)]">
              Change the name shown in-app (1–5 characters). Please restart after saving.
            </p>
            <label className="block">
              <span className="mb-1 block text-[9.5px] font-semibold text-[var(--muted)]">New app name (1–5 chars)</span>
              <input
                type="text"
                className="field w-full"
                value={nameDraft}
                onChange={e => setNameDraft(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    if (nameDraft.trim()) saveAppName(nameDraft);
                  }
                }}
                maxLength={5}
                placeholder={currentAppName}
                aria-label="Studio app name"
                autoComplete="off"
              />
            </label>
            <div className="flex gap-2">
              <Btn variant="grad" className="flex-1" onClick={() => saveAppName(nameDraft)} disabled={!nameDraft.trim()}>
                <Save size={13} /> Save name
              </Btn>
              <Btn variant="soft" onClick={() => saveAppName(DEFAULT_STUDIO_PREFS.appTitle)}>
                <RotateCcw size={13} /> Reset
              </Btn>
            </div>
            {nameNotice && <p className="text-[10px] font-semibold text-[var(--ok)]">{nameNotice}</p>}
          </div>
        )}

        <div className="grid grid-cols-1 gap-2">
          {visibleGroups.map(g => {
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
          {visibleGroups.length === 0 && (
            <p className="bento p-3 text-center text-[10px] text-[var(--muted)]">No studio groups match “{studioSearch.trim()}”.</p>
          )}
        </div>

        <div className="bento space-y-2 border-amber-400/35 p-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="micro flex items-center gap-1 text-amber-300"><Zap size={11} /> Apex Power &amp; Hacks Toolkit</p>
              <p className="text-[9.5px] text-[var(--muted)]">Empower all premium packs, Arcade boosters &amp; cmd shortcuts</p>
            </div>
            <Btn small variant="soft" onClick={() => setHacksOpen(v => !v)}>{hacksOpen ? 'Hide' : 'Open Hacks'}</Btn>
          </div>
          <Btn variant="grad" className="w-full" onClick={empowerAllPower}>
            <Crown size={14} /> Empower Everything (All Power Features)
          </Btn>
          {hacksOpen && (
            <div className="space-y-2 border-t border-white/10 pt-2">
              <div className="grid grid-cols-2 gap-1.5">
                <Btn small variant="soft" onClick={() => { addXp(250, 'Power Studio Boost'); sfx('xp', true); toast('+250 XP added!'); }}>
                  +250 Study XP
                </Btn>
                <Btn small variant="soft" onClick={grantLudoGemsAndSkins}>
                  +2,000 💎 &amp; Ludo Skins
                </Btn>
                <Btn small variant="soft" onClick={() => {
                  const s = getSettings();
                  saveSettings({ ...s, features: [...FEATURE_IDS] });
                  window.dispatchEvent(new CustomEvent(FEATURES_CHANGED_EVENT));
                  sfx('success', true);
                  toast('All Feature Packs unlocked');
                }}>
                  Unlock All Feature Packs
                </Btn>
                <Btn small variant="soft" onClick={() => { sfx('celebrate', true); window.dispatchEvent(new CustomEvent('nova:confetti')); }}>
                  Trigger Celebration ✦
                </Btn>
              </div>
              <div className="rounded-lg bg-white/[.04] p-2 text-[9.5px] leading-relaxed text-[var(--muted)]">
                <p className="font-bold text-[var(--accent-2)]">Cheats &amp; Quick Commands:</p>
                <p>• Terminal CMD: <code>dir modules</code>, <code>cd ludo</code>, <code>cd msgvault</code>, <code>cd pcconnect</code>, <code>theme cyber-holo</code>, <code>calc 2**10</code></p>
                <p>• Search Bar: type <code>icon_change</code> (19 launcher icons) or <code>name YourApp</code> (custom 1–5 char branding)</p>
              </div>
            </div>
          )}
        </div>

        <div className="flex gap-2 pt-1">
          {active && (
            <Btn variant="grad" className="flex-1" onClick={() => choose(null, brandText('Full NOVA'))}>
              <RotateCcw size={13} /> {brandText('Restore Full NOVA (Everything Back)')}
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
