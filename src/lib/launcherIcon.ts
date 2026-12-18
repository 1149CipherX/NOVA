// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · EVENT-DRIVEN LAUNCHER ICON (`src/lib/launcherIcon.ts`)
// The launcher icon is the app's existing upright NOVA icon (`ic_nova`, alias
// index 0 = MainActivityNova). It NEVER rotates on launch or on navigation.
// Only real in-app events (mascot achievements / mood milestones or an explicit
// `nova:launcher-icon` event) may switch to one of the 16 upright emotion
// aliases (`ic_nova_emo_1..16`), and boot simply re-applies the stored choice.
// ═════════════════════════════════════════════════════════════════════════════
import { getNovaNativeBridge } from '@/lib/androidBridge';
import { lsGet, lsSet } from '@/lib/storage';
import emo01 from '@/assets/launcher/emo-01.webp';
import emo02 from '@/assets/launcher/emo-02.webp';
import emo03 from '@/assets/launcher/emo-03.webp';
import emo04 from '@/assets/launcher/emo-04.webp';
import emo05 from '@/assets/launcher/emo-05.webp';
import emo06 from '@/assets/launcher/emo-06.webp';
import emo07 from '@/assets/launcher/emo-07.webp';
import emo08 from '@/assets/launcher/emo-08.webp';
import emo09 from '@/assets/launcher/emo-09.webp';
import emo10 from '@/assets/launcher/emo-10.webp';
import emo11 from '@/assets/launcher/emo-11.webp';
import emo12 from '@/assets/launcher/emo-12.webp';
import emo13 from '@/assets/launcher/emo-13.webp';
import emo14 from '@/assets/launcher/emo-14.webp';
import emo15 from '@/assets/launcher/emo-15.webp';
import emo16 from '@/assets/launcher/emo-16.webp';

export const LAUNCHER_EMOJI_COUNT = 16;
export const LAUNCHER_ICON_KEY = 'nova_launcher_icon_idx';
export const ICON_CHANGE_TRIGGER_CODE = 'icon_change';
/** 0 = unset/manifest default (`MainActivityEmo1` enabled in APK). */
export const LAUNCHER_BASE_INDEX = 0;

export interface LauncherIconVariant {
  index: number;
  label: string;
  src: string;
}

export const LAUNCHER_ICON_VARIANTS: readonly LauncherIconVariant[] = [
  { index: 1, label: 'Happy', src: emo01 },
  { index: 2, label: 'Cool', src: emo02 },
  { index: 3, label: 'Playful', src: emo03 },
  { index: 4, label: 'Love', src: emo04 },
  { index: 5, label: 'Curious', src: emo05 },
  { index: 6, label: 'Sad', src: emo06 },
  { index: 7, label: 'Fierce', src: emo07 },
  { index: 8, label: 'Shocked', src: emo08 },
  { index: 9, label: 'Sleepy', src: emo09 },
  { index: 10, label: 'Idea', src: emo10 },
  { index: 11, label: 'Party', src: emo11 },
  { index: 12, label: 'Nervous', src: emo12 },
  { index: 13, label: 'Shy', src: emo13 },
  { index: 14, label: 'Smug', src: emo14 },
  { index: 15, label: 'Worried', src: emo15 },
  { index: 16, label: 'Welcome', src: emo16 },
];

/** Mascot emotions → upright 16-icon emotion sheet indices (1-based). */
export const LAUNCHER_EMOTION_ICON_MAP: Record<string, number> = {
  happy: 1,
  cool: 2,
  playful: 3,
  love: 4,
  affectionate: 4,
  confused: 5,
  thinking: 5,
  deep_thinking: 5,
  crying: 6,
  heartbroken: 6,
  sad: 6,
  angry: 7,
  annoyed: 7,
  shocked: 8,
  amazed: 11,
  proud: 11,
  determined: 11,
  laughing: 11,
  excited: 11,
  celebrating: 11,
  sleepy: 9,
  relaxed: 9,
  sick: 6,
  shy: 13,
  embarrassed: 13,
  smug: 14,
  nervous: 12,
  dizzy: 12,
  worried: 15,
  panicked: 15,
  scared: 15,
  friendly: 16,
  welcome: 16,
};

/** Returns 0 (base ic_nova) when unset/invalid, otherwise 0..16. */
export function normalizeLauncherIconIdx(raw: unknown): number {
  const n = typeof raw === 'number' ? raw : Number(raw);
  if (!Number.isFinite(n) || n < 1) return LAUNCHER_BASE_INDEX;
  return ((Math.trunc(n) - 1) % LAUNCHER_EMOJI_COUNT) + 1;
}

/** Maps a mascot emotion id to a 1..16 launcher icon; unknown emotions keep the base icon. */
export function launcherIconIndexForEmotion(emotion: unknown): number {
  if (typeof emotion !== 'string' || !emotion) return LAUNCHER_BASE_INDEX;
  const key = emotion.trim().toLowerCase();
  const mapped = LAUNCHER_EMOTION_ICON_MAP[key];
  return mapped ? normalizeLauncherIconIdx(mapped) : LAUNCHER_BASE_INDEX;
}

function readStoredIdx(): number {
  try {
    return normalizeLauncherIconIdx(lsGet<unknown>(LAUNCHER_ICON_KEY, LAUNCHER_BASE_INDEX));
  } catch {
    return LAUNCHER_BASE_INDEX;
  }
}

function applyNative(idx: number): void {
  try {
    // 0 = base `ic_nova` alias; 1..16 = upright emotion aliases.
    getNovaNativeBridge()?.setLauncherIcon?.(idx);
  } catch {
    /* web preview / bridge absent */
  }
}

/** Current persisted launcher icon index (0 = existing NOVA icon). */
export function getActiveLauncherIconIdx(): number {
  return readStoredIdx();
}

/**
 * Boot-time sync: re-applies a previously chosen 1..16 launcher icon without rotating
 * or cycling. Note: when stored idx is 0 (unset manifest default MainActivityEmo1),
 * we do NOT call native `setLauncherIcon(0)` because `NovaLauncherHelper` wraps 0 -> 16.
 */
export function syncLauncherIconOnBoot(): number {
  const idx = readStoredIdx();
  if (idx >= 1) {
    applyNative(idx);
  }
  return idx;
}

/**
 * Event-driven launcher icon change. Pass 1..16 for a built-in mascot variant, or 0
 * to reset back to the default variant (#1 MainActivityEmo1). No-op when unchanged.
 */
export function setLauncherIconFromEvent(index: number): number {
  const normalized = normalizeLauncherIconIdx(index);
  const next = normalized === LAUNCHER_BASE_INDEX ? 1 : normalized;
  const current = readStoredIdx();
  if (next === current) return next;
  try {
    lsSet(LAUNCHER_ICON_KEY, next);
  } catch {
    /* storage blocked — still apply natively */
  }
  applyNative(next);
  return next;
}

/** Restores the default built-in mascot launcher icon (#1 MainActivityEmo1). */
export function resetLauncherIconToDefault(): number {
  return setLauncherIconFromEvent(1);
}

/**
 * Subscribes launcher icon changes to real events only:
 *  - `nova:mascot-event` (achievements, records, backup verified/restored, milestones)
 *  - `nova:launcher-icon` (explicit `{ index }` or `{ emotion }` event)
 * Returns an unsubscribe cleanup.
 */
export function registerLauncherIconEvents(): () => void {
  if (typeof window === 'undefined') return () => {};
  const onMascot = (e: Event) => {
    const detail = (e as CustomEvent<{ emotion?: string; source?: string; milestone?: boolean }>).detail;
    if (!detail?.emotion) return;
    // Only milestone-worthy events change the home-screen icon; routine toasts keep it calm.
    const milestone = detail.milestone === true || isMilestoneMascotSource(detail);
    if (!milestone) return;
    const idx = launcherIconIndexForEmotion(detail.emotion);
    if (idx > LAUNCHER_BASE_INDEX) setLauncherIconFromEvent(idx);
  };
  const onExplicit = (e: Event) => {
    const detail = (e as CustomEvent<{ index?: number; emotion?: string }>).detail;
    if (!detail) return;
    if (typeof detail.index === 'number') setLauncherIconFromEvent(detail.index);
    else if (detail.emotion) setLauncherIconFromEvent(launcherIconIndexForEmotion(detail.emotion));
  };
  window.addEventListener('nova:mascot-event', onMascot);
  window.addEventListener('nova:launcher-icon', onExplicit);
  return () => {
    window.removeEventListener('nova:mascot-event', onMascot);
    window.removeEventListener('nova:launcher-icon', onExplicit);
  };
}

function isMilestoneMascotSource(detail: { source?: string }): boolean {
  const source = detail.source ?? '';
  return source === 'chess' || source === 'arcade' || source === 'settings' || source === 'home';
}
