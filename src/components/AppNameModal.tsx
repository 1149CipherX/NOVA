import { useEffect, useRef, useState } from 'react';
import { RotateCcw, Save } from 'lucide-react';
import { DEFAULT_STUDIO_PREFS, getStudioPrefs, saveStudioPrefs, type StudioPrefs } from '@/lib/storage';
import { playChime, toast } from '@/lib/utils';
import { Btn, Modal, useLocalState } from '@/components/ui';

/**
 * App-name editor opened from the search bar (Command Palette → Change app name).
 * Saves through `saveStudioPrefs`, which updates the header badge, document title
 * and studio previews immediately and persists in `nova_studio_prefs`.
 */
export function AppNameModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [studioPrefs] = useLocalState<StudioPrefs>('nova_studio_prefs', DEFAULT_STUDIO_PREFS);
  const currentName = studioPrefs.appTitle?.trim() || DEFAULT_STUDIO_PREFS.appTitle;
  const [draft, setDraft] = useState(currentName);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setDraft(getStudioPrefs().appTitle || DEFAULT_STUDIO_PREFS.appTitle);
    const timer = window.setTimeout(() => inputRef.current?.focus(), 40);
    return () => window.clearTimeout(timer);
  }, [open]);

  const applyName = (raw: string) => {
    const saved = saveStudioPrefs({ appTitle: raw });
    setDraft(saved.appTitle);
    playChime('ok');
    toast(`App name set to "${saved.appTitle}"`, {
      body: 'Updated across the header badge, document title and studio previews.',
      mascot: 'proud',
    });
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="App Name">
      <div className="space-y-3">
        <div className="bento-hero p-3">
          <p className="micro text-[var(--accent-2)]">Current app name</p>
          <p className="mt-1 truncate text-[18px] font-bold" data-testid="app-name-current">{currentName}</p>
          <p className="mt-1 text-[10px] leading-relaxed text-[var(--muted)]">
            Shown in the app header badge, document title and studio previews. Default is “Nova”.
          </p>
        </div>
        <label className="block">
          <span className="micro mb-1 block">New app name</span>
          <input
            ref={inputRef}
            type="text"
            className="field w-full"
            value={draft}
            onChange={e => setDraft(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter') {
                e.preventDefault();
                if (draft.trim()) applyName(draft);
              }
            }}
            maxLength={32}
            placeholder="Nova"
            aria-label="App name"
            autoComplete="off"
          />
        </label>
        <p className="text-[9.5px] leading-relaxed text-[var(--muted)]">
          Tip: in the search bar you can also type <code className="font-mono">rename Your Name</code>, or type{' '}
          <code className="font-mono">SamiNova1149</code> inside Dedicated Purpose Studio.
        </p>
        <div className="flex gap-2">
          <Btn variant="grad" className="flex-1" onClick={() => applyName(draft)} disabled={!draft.trim()}>
            <Save size={13} /> Save app name
          </Btn>
          <Btn variant="soft" onClick={() => applyName(DEFAULT_STUDIO_PREFS.appTitle)}>
            <RotateCcw size={13} /> Reset to Nova
          </Btn>
        </div>
      </div>
    </Modal>
  );
}
