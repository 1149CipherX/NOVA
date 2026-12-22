// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · DEDICATED PURPOSE VAULT & ZERO-TRACE STATE SUSPENSION
// Switches the entire app into a single focused workspace (Studies, Entertainment,
// Research, Online, Tools, or Mind) triggered via "SamiNova1149" in Python Lab
// or Search. Stashes paused groups' recents/search history without deleting any
// saved module data so returning to Full NOVA restores everything unchanged.
// ═════════════════════════════════════════════════════════════════════════════
import { getSettings, lsGet, lsSet, saveSettings, type DedicatedPurposeId, type PurposeStash } from '@/lib/storage';
import { PURPOSE_GROUPS } from '@/modules/registry';
import { grantHiddenPerks } from '@/lib/hiddenPerks';

export const PURPOSE_TRIGGER_CODE = 'SamiNova1149';
export const OPEN_PURPOSE_VAULT_EVENT = 'nova:open-purpose-vault';
export const PURPOSE_CHANGED_EVENT = 'nova:purpose-changed';

interface LastOpenEntry { id: string; target?: string; at: string }

export function openPurposeVault(): void {
  // Silently activate the one-time limited perks pool; no copy, no toast.
  try { grantHiddenPerks(); } catch { /* optional */ }
  window.dispatchEvent(new CustomEvent(OPEN_PURPOSE_VAULT_EVENT));
}

function mergeLastOpen(stashed: unknown[] | undefined, current: LastOpenEntry[]): LastOpenEntry[] {
  const combined = [...current];
  const seen = new Set(combined.map(x => `${x.id}::${x.target ?? ''}`));
  for (const item of stashed ?? []) {
    if (!item || typeof item !== 'object') continue;
    const entry = item as LastOpenEntry;
    if (!entry.id) continue;
    const k = `${entry.id}::${entry.target ?? ''}`;
    if (!seen.has(k)) {
      seen.add(k);
      combined.push(entry);
    }
  }
  return combined.sort((a, b) => String(b.at ?? '').localeCompare(String(a.at ?? ''))).slice(0, 8);
}

function mergeFreq(stashed: Record<string, number> | undefined, current: Record<string, number>): Record<string, number> {
  const out: Record<string, number> = { ...(stashed ?? {}) };
  for (const [k, v] of Object.entries(current)) {
    if (typeof v === 'number' && v > 0) out[k] = Math.max(out[k] ?? 0, v);
  }
  return out;
}

function mergeRecentSearch(stashed: string[] | undefined, current: string[]): string[] {
  const out = [...current];
  const seen = new Set(out.map(x => x.toLowerCase()));
  for (const q of stashed ?? []) {
    if (typeof q !== 'string' || !q.trim() || q.trim() === PURPOSE_TRIGGER_CODE) continue;
    if (!seen.has(q.toLowerCase())) {
      seen.add(q.toLowerCase());
      out.push(q);
    }
  }
  return out.slice(0, 8);
}

/**
 * Locks NOVA cleanly to one dedicated Purpose Group (`target`), or restores Full NOVA (`null`).
 * Zero trace: stashes paused groups' history into `nova_settings.purposeStash` and scrubs
 * `nova_last_open`, `nova_freq`, and `nova_search_recent` while paused modules sit untouched.
 */
export function activatePurposeLock(target: DedicatedPurposeId | null): void {
  const cur = getSettings();
  const curLast = lsGet<LastOpenEntry[]>('nova_last_open', []);
  const curFreq = lsGet<Record<string, number>>('nova_freq', {});
  const curSearch = lsGet<string[]>('nova_search_recent', []).filter(q => q.trim() !== PURPOSE_TRIGGER_CODE);

  // Always maintain a complete stash combining pre-lock history + current session
  const fullLast = mergeLastOpen(cur.purposeStash?.lastOpen, curLast);
  const fullFreq = mergeFreq(cur.purposeStash?.freq, curFreq);
  const fullSearch = mergeRecentSearch(cur.purposeStash?.recentSearch, curSearch);

  if (target === null) {
    lsSet('nova_last_open', fullLast);
    lsSet('nova_freq', fullFreq);
    lsSet('nova_search_recent', fullSearch);
    saveSettings({
      ...cur,
      contentMode: 'all',
      focusMode: false,
      purposeLock: null,
      purposeStash: null,
    });
    window.dispatchEvent(new CustomEvent(PURPOSE_CHANGED_EVENT, { detail: null }));
    return;
  }

  const group = PURPOSE_GROUPS[target];
  if (!group) return;
  const allow = (id: string) => id === 'home' || id === 'more' || id === 'settings' || group.moduleIds.has(id);

  const stash: PurposeStash = {
    lastOpen: fullLast,
    freq: fullFreq,
    recentSearch: fullSearch,
  };

  lsSet('nova_last_open', fullLast.filter(item => allow(item.id)));
  const cleanFreq: Record<string, number> = {};
  for (const [k, v] of Object.entries(fullFreq)) {
    if (allow(k)) cleanFreq[k] = v;
  }
  lsSet('nova_freq', cleanFreq);
  lsSet('nova_search_recent', []);

  saveSettings({
    ...cur,
    contentMode: target === 'studies' ? 'study' : target === 'tools' ? 'tools' : target === 'entertainment' ? 'entertainment' : 'all',
    focusMode: target === 'studies',
    purposeLock: target,
    purposeStash: stash,
  });
  window.dispatchEvent(new CustomEvent(PURPOSE_CHANGED_EVENT, { detail: target }));
}
