// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · RESTART-BASED LAUNCHER ICON ROTATION (16 emotions)
// The Android manifest exposes MainActivityEmo1..16 activity-aliases, each
// with its own adaptive launcher icon from the 16-emotion sticker sheet.
// Every cold app launch advances to the next emotion exactly once and asks
// the native layer to enable that alias without killing the app. Web builds
// simply keep the counter so the rotation starts cleanly once installed.
// ═════════════════════════════════════════════════════════════════════════════
import { getNovaNativeBridge } from '@/lib/androidBridge';
import { lsGet, lsSet } from '@/lib/storage';

export const LAUNCHER_EMOJI_COUNT = 16;
export const LAUNCHER_ICON_KEY = 'nova_launcher_icon_idx';

/** Returns 0 when unset/invalid, otherwise a 1..16 emotion index. */
export function normalizeLauncherIconIdx(raw: unknown): number {
  const n = typeof raw === 'number' ? raw : Number(raw);
  if (!Number.isFinite(n) || n < 1) return 0;
  return ((Math.trunc(n) - 1) % LAUNCHER_EMOJI_COUNT) + 1;
}

/** Next 1-based emotion index; the very first launch starts on emotion 1 (Happy/Excited). */
export function nextLauncherIconIdx(prevRaw: unknown): number {
  const current = normalizeLauncherIconIdx(prevRaw);
  return current === 0 ? 1 : (current % LAUNCHER_EMOJI_COUNT) + 1;
}

let rotatedThisLaunch = false;

/** Resets the once-per-launch guard (used by tests only). */
export function resetLauncherRotationGuardForTests(): void {
  rotatedThisLaunch = false;
}

/**
 * Advances the launcher icon rotation at most once per cold app start.
 * Returns the 1-based emotion index that should be active for this launch.
 */
export function rotateLauncherIconOnLaunch(): number {
  if (rotatedThisLaunch) {
    return normalizeLauncherIconIdx(lsGet<unknown>(LAUNCHER_ICON_KEY, 0)) || 1;
  }
  rotatedThisLaunch = true;
  let previous: unknown = 0;
  try {
    previous = lsGet<unknown>(LAUNCHER_ICON_KEY, 0);
  } catch {
    previous = 0;
  }
  const next = nextLauncherIconIdx(previous);
  try {
    lsSet(LAUNCHER_ICON_KEY, next);
  } catch {
    /* storage blocked — still try the native alias switch */
  }
  try {
    getNovaNativeBridge()?.setLauncherIcon?.(next);
  } catch {
    /* web preview / bridge absent */
  }
  return next;
}
