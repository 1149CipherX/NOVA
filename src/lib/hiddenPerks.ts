// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · SILENT LIMITED PERKS
// A one-time, deliberately quiet boost activated only through the existing hidden
// unlock path. Nothing here is ever surfaced in UI copy, toasts, docs or release
// notes: it simply widens the streak-protection pool that already exists.
// ═════════════════════════════════════════════════════════════════════════════
import { lsGet, lsSet } from './storage';

/** Registered localStorage key (see ALL_LS_KEYS in storage.ts). */
export const HIDDEN_PERKS_KEY = 'nova_purpose_perks';

export interface HiddenPerkState {
  grantedAt: string;
  /** Extra streak freezes added on top of the standard pool. */
  freezesBonus: number;
  /** Extra banked Repair Token capacity. */
  repairBonus: number;
  /** Extra Repair Tokens granted immediately when the perks activate. */
  repairTokensGranted: number;
}

const DEFAULT_FREEZE_BONUS = 3;
const DEFAULT_REPAIR_BONUS = 2;

function cleanInt(value: unknown, fallback: number): number {
  const n = Number(value);
  return Number.isFinite(n) ? Math.max(0, Math.min(50, Math.trunc(n))) : fallback;
}

/** Returns the persisted perk state, or null when never activated. */
export function getHiddenPerks(): HiddenPerkState | null {
  const raw = lsGet<Partial<HiddenPerkState> | null>(HIDDEN_PERKS_KEY, null);
  if (!raw || typeof raw !== 'object') return null;
  return {
    grantedAt: typeof raw.grantedAt === 'string' ? raw.grantedAt : '',
    freezesBonus: cleanInt(raw.freezesBonus, DEFAULT_FREEZE_BONUS),
    repairBonus: cleanInt(raw.repairBonus, DEFAULT_REPAIR_BONUS),
    repairTokensGranted: cleanInt(raw.repairTokensGranted, DEFAULT_REPAIR_BONUS),
  };
}

/** Extra streak freezes currently active (0 unless the perks were activated). */
export function hiddenFreezeBonus(): number {
  return getHiddenPerks()?.freezesBonus ?? 0;
}

/** Extra Repair Token capacity currently active (0 unless activated). */
export function hiddenRepairBonus(): number {
  return getHiddenPerks()?.repairBonus ?? 0;
}

/**
 * Activates the silent limited perks exactly once. Re-running is a no-op so the
 * boost stays limited. Never throws, never toasts and never mentions the code.
 */
export function grantHiddenPerks(): HiddenPerkState {
  const existing = getHiddenPerks();
  if (existing) return existing;
  const state: HiddenPerkState = {
    grantedAt: new Date().toISOString(),
    freezesBonus: DEFAULT_FREEZE_BONUS,
    repairBonus: DEFAULT_REPAIR_BONUS,
    repairTokensGranted: DEFAULT_REPAIR_BONUS,
  };
  try {
    lsSet(HIDDEN_PERKS_KEY, state);
    // Top up the banked Repair Tokens once to match the widened capacity.
    try {
      const rawGuard = lsGet<Record<string, unknown> | null>('nova_streak_guard', null);
      if (rawGuard && typeof rawGuard === 'object') {
        const current = Math.max(0, Number(rawGuard.repairTokens) || 0);
        const cap = 2 + state.repairBonus;
        const boosted = Math.min(cap, current + state.repairTokensGranted);
        if (boosted !== current) lsSet('nova_streak_guard', { ...rawGuard, repairTokens: boosted });
      } else {
        lsSet('nova_streak_guard', { tokensAwarded: 0, repairTokens: state.repairTokensGranted, tokensUsed: 0, shieldSaves: 0, repairSaves: 0, rescueLog: [] });
      }
    } catch { /* repair pool is optional */ }
    window.dispatchEvent(new CustomEvent('nova:perks', { detail: state }));
  } catch { /* perks are optional */ }
  return state;
}
