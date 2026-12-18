import { useEffect, useRef, useState } from 'react';
import { RotateCcw, Save } from 'lucide-react';
import { APP_TITLE_MAX_LEN, DEFAULT_STUDIO_PREFS, getStudioPrefs, saveStudioPrefs, type StudioPrefs } from '@/lib/storage';
import { playChime, toast } from '@/lib/utils';
import { Btn, Modal, useLocalState } from '@/components/ui';

/**
 * App-name editor opened from the search bar (`name <new_name>` or Command Palette).
 * Enforces a strict 1–5 character limit, replaces standalone "NOVA" branding across
 * the app, and prompts the user to restart.
 */
export function AppNameModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [studioPrefs] = useLocalState<StudioPrefs>('nova_studio_prefs', DEFAULT_STUDIO_PREFS);
  const currentName = studioPrefs.appTitle?.trim() || DEFAULT_STUDIO_PREFS.appTitle;
  const [draft, setDraft] = useState(currentName);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setDraft(getStudioPrefs().appTitle || DEFAULT_STUDIO_PREFS.appTitle);
    setError('');
    const timer = window.setTimeout(() => inputRef.current?.focus(), 40);
    return () => window.clearTimeout(timer);
  }, [open]);

  const applyName = (raw: string) => {
    const clean = raw.replace(/<[^>]*>/g, '').trim();
    if (!clean || clean.length > APP_TITLE_MAX_LEN) {
      setError(`App name must be 1–${APP_TITLE_MAX_LEN} characters (currently ${clean.length}).`);
      return;
    }
    const saved = saveStudioPrefs({ appTitle: clean });
    setDraft(saved.appTitle);
    setError('');
    playChime('ok');
    toast(`App name changed to "${saved.appTitle}"`, {
      body: 'Please restart the app for branding changes to take full effect (replaces "NOVA" in-app).',
      mascot: 'proud',
      urgency: 'hard',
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
            Replaces “NOVA” wherever shown inside the app. Default is “NOVA” (1–5 characters). Android’s OS home-screen icon label stays static unless rebuilt natively.
          </p>
        </div>
        <label className="block">
          <span className="mb-1 flex items-center justify-between">
            <span className="micro">New app name (1–{APP_TITLE_MAX_LEN} chars)</span>
            <span className="text-[10px] font-bold tabular text-[var(--accent-2)]">{draft.trim().length}/{APP_TITLE_MAX_LEN}</span>
          </span>
          <input
            ref={inputRef}
            type="text"
            className="field w-full"
            value={draft}
            onChange={e => { setDraft(e.target.value); setError(''); }}
            onKeyDown={e => {
              if (e.key === 'Enter') {
                e.preventDefault();
                applyName(draft);
              }
            }}
            maxLength={APP_TITLE_MAX_LEN}
            placeholder="NOVA"
            aria-label="App name"
            autoComplete="off"
          />
        </label>
        {error && <p className="text-[10px] font-semibold text-[var(--bad)]" role="alert">{error}</p>}
        <p className="text-[9.5px] leading-relaxed text-[var(--muted)]">
          Tip: in the search bar type <code className="font-mono">name &lt;1–5 chars&gt;</code> (e.g. <code className="font-mono">name SAMI</code>) or <code className="font-mono">icon_change</code> to pick a mascot icon. Please restart after renaming.
        </p>
        <div className="flex gap-2">
          <Btn variant="grad" className="flex-1" onClick={() => applyName(draft)} disabled={!draft.trim() || draft.trim().length > APP_TITLE_MAX_LEN}>
            <Save size={13} /> Save app name
          </Btn>
          <Btn variant="soft" onClick={() => applyName(DEFAULT_STUDIO_PREFS.appTitle)}>
            <RotateCcw size={13} /> Reset to NOVA
          </Btn>
        </div>
      </div>
    </Modal>
  );
}
