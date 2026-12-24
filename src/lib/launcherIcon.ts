// NOVA ✦ — EVENT-DRIVEN + DAILY LAUNCHER ICON (`src/lib/launcherIcon.ts`)
// Index map (matches the native APK activity aliases):
//   0      = default Neon Crystal Emblem (`@mipmap/ic_nova`, MainActivityNova)
//   1..16  = 16 upright mascot emotion icons (`@mipmap/ic_nova_emo_1..16`)
//   17     = Futuristic Chrome Star (`@mipmap/ic_nova_chrome`, MainActivityChrome)
// The launcher never cycles on every restart, and by default it does not change
// on its own at all (`nova_launcher_icon_auto` is off): an icon the user picks
// stays fixed and beats automatic updates. Only when auto-switching is enabled
// do the two brand emblems alternate once per local calendar day and mascot
// icons react to real in-app events (`nova:mascot-event` milestones /
// `nova:launcher-icon`).
import { getNovaNativeBridge } from '@/lib/androidBridge';
import { lsGet, lsSet } from '@/lib/storage';
import { dayKeyFromIndex, getDailyLogoVariant, localDayIndex } from '@/lib/dailyLogo';
import crystalLogo from '@/assets/nova-crystal.webp';
import chromeLogo from '@/assets/nova-chrome.webp';
import nstarLogo from '@/assets/nova-nstar.webp';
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
export const LAUNCHER_ICON_DAY_KEY = 'nova_launcher_icon_day';
/** Off by default: a chosen icon stays fixed until the user opts into auto-switching. */
export const LAUNCHER_ICON_AUTO_KEY = 'nova_launcher_icon_auto';
export const ICON_CHANGE_TRIGGER_CODE = 'icon_change';
/** 0 = default Neon Crystal Emblem (`ic_nova`). */
export const LAUNCHER_BASE_INDEX = 0;
/** 17 = Futuristic Chrome Star (`ic_nova_chrome`). */
export const LAUNCHER_CHROME_INDEX = 17;
/** 18 = Neon Crystal N-Star Emblem (`ic_nova_nstar`). */
export const LAUNCHER_NSTAR_INDEX = 18;

export interface LauncherIconVariant {
  index: number;
  label: string;
  src: string;
  brand?: boolean;
}

const EMOJI_VARIANTS: LauncherIconVariant[] = [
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

export const LAUNCHER_ICON_VARIANTS: readonly LauncherIconVariant[] = [
  { index: LAUNCHER_BASE_INDEX, label: 'Crystal', src: crystalLogo, brand: true },
  ...EMOJI_VARIANTS,
  { index: LAUNCHER_CHROME_INDEX, label: 'Chrome', src: chromeLogo, brand: true },
  { index: LAUNCHER_NSTAR_INDEX, label: 'N-Star', src: nstarLogo, brand: true },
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

/** Returns 0..18; unknown values fall back to the crystal emblem (0). */
export function normalizeLauncherIconIdx(raw: unknown): number {
  const n = typeof raw === 'number' ? raw : Number(raw);
  if (!Number.isFinite(n)) return LAUNCHER_BASE_INDEX;
  const idx = Math.trunc(n);
  if (idx === LAUNCHER_BASE_INDEX || idx === LAUNCHER_CHROME_INDEX || idx === LAUNCHER_NSTAR_INDEX) return idx;
  if (idx >= 1 && idx <= LAUNCHER_EMOJI_COUNT) return idx;
  return LAUNCHER_BASE_INDEX;
}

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
    const clean = normalizeLauncherIconIdx(idx);
    // 0..17 are all real aliases: 0 = Crystal, 1..16 = mascots, 17 = Chrome.
    // Applying the emblem indices explicitly is what makes an explicit pick
    // (including reset-to-Crystal) actually replace a previously enabled alias.
    getNovaNativeBridge()?.setLauncherIcon?.(clean);
  } catch {
    /* web preview / bridge absent */
  }
}

/** Current persisted launcher icon index (0 = Crystal default, 17 = Chrome). */
export function getActiveLauncherIconIdx(): number {
  return readStoredIdx();
}

/** Human label for an icon index (used by the picker and Settings). */
export function launcherIconLabel(idx: number): string {
  const clean = normalizeLauncherIconIdx(idx);
  if (clean === LAUNCHER_BASE_INDEX) return 'Crystal';
  if (clean === LAUNCHER_CHROME_INDEX) return 'Chrome';
  if (clean === LAUNCHER_NSTAR_INDEX) return 'N-Star';
  return LAUNCHER_ICON_VARIANTS.find(v => v.index === clean)?.label ?? `#${clean}`;
}

/**
 * Auto-switching is opt-in. When off (the default) the launcher icon never
 * changes on its own: no daily Crystal/Chrome alternation and no milestone
 * mascot swaps. Explicit picks still apply immediately.
 */
export function isLauncherIconAutoEnabled(): boolean {
  try {
    return lsGet<unknown>(LAUNCHER_ICON_AUTO_KEY, false) === true;
  } catch {
    return false;
  }
}

/**
 * Enables or disables automatic launcher-icon changes. Enabling immediately
 * applies today's daily emblem so the change is visible; disabling keeps the
 * current icon exactly as it is.
 */
export function setLauncherIconAuto(enabled: boolean, now = new Date()): number {
  try {
    lsSet(LAUNCHER_ICON_AUTO_KEY, !!enabled);
  } catch {
    /* storage blocked — native call below still applies */
  }
  if (!enabled) return readStoredIdx();
  const today = dayKeyFromIndex(localDayIndex(now));
  const daily = getDailyLauncherIndex(now);
  try {
    lsSet(LAUNCHER_ICON_KEY, daily);
    lsSet(LAUNCHER_ICON_DAY_KEY, today);
  } catch {
    /* storage blocked — still apply natively */
  }
  applyNative(daily);
  return daily;
}

/**
 * Explicit user pick from the icon picker. Always applies, and switches
 * auto-switching off so the chosen icon has the highest priority and is not
 * overridden by the daily emblem or milestone events.
 */
export function chooseLauncherIcon(index: number): number {
  // Apply explicitly even when the stored index matches, so a manual pick
  // always reconciles Android's enabled alias with the user's choice.
  try {
    lsSet(LAUNCHER_ICON_AUTO_KEY, false);
  } catch {
    /* storage blocked */
  }
  const applied = normalizeLauncherIconIdx(index);
  try {
    lsSet(LAUNCHER_ICON_KEY, applied);
    lsSet(LAUNCHER_ICON_DAY_KEY, dayKeyFromIndex(localDayIndex()));
  } catch {
    /* storage blocked — still apply natively */
  }
  applyNative(applied);
  return applied;
}

/** Daily emblem index: day 0 = Crystal, day 1 = Chrome, day 2 = N-Star. */
export function getDailyLauncherIndex(now = new Date()): number {
  const v = getDailyLogoVariant(now);
  return v === 'chrome' ? LAUNCHER_CHROME_INDEX : v === 'nstar' ? LAUNCHER_NSTAR_INDEX : LAUNCHER_BASE_INDEX;
}

function isEmblemIndex(idx: number): boolean {
  return idx === LAUNCHER_BASE_INDEX || idx === LAUNCHER_CHROME_INDEX || idx === LAUNCHER_NSTAR_INDEX;
}

/**
 * Boot sync: re-applies the stored icon without cycling. When auto-switching is
 * off (default) the icon is left exactly as the user chose it. When enabled,
 * emblem picks advance at most once per local calendar day (automatic daily
 * Crystal ↔ Chrome switch); an explicit emblem pick made today is respected
 * until the next day. Mascot emoji picks (1..16) stay put until an explicit
 * event changes them.
 */
export function syncLauncherIconOnBoot(now = new Date()): number {
  const today = dayKeyFromIndex(localDayIndex(now));
  let rawStored: unknown = null;
  try { rawStored = lsGet<unknown>(LAUNCHER_ICON_KEY, null); } catch { /* ignore */ }
  const hasStored = rawStored !== null && rawStored !== undefined && rawStored !== '';
  let stored = readStoredIdx();
  if (!isLauncherIconAutoEnabled()) {
    // Locked: never advance the daily emblem and never react to events on boot.
    if (hasStored) applyNative(stored);
    return stored;
  }
  let lastDay: string | null = null;
  try { lastDay = lsGet<string | null>(LAUNCHER_ICON_DAY_KEY, null); } catch { /* ignore */ }
  let shouldApply = hasStored;
  if (isEmblemIndex(stored)) {
    if (!hasStored) {
      // Fresh install: Crystal is already the manifest default (MainActivityNova),
      // so no native call is needed on day 0. Record the daily baseline instead.
      stored = getDailyLauncherIndex(now);
      shouldApply = stored !== LAUNCHER_BASE_INDEX;
      try {
        lsSet(LAUNCHER_ICON_KEY, stored);
        lsSet(LAUNCHER_ICON_DAY_KEY, today);
      } catch { /* storage blocked */ }
    } else if (lastDay !== today) {
      // Automatic daily Crystal <-> Chrome emblem switch (once per calendar day).
      stored = getDailyLauncherIndex(now);
      shouldApply = true;
      try {
        lsSet(LAUNCHER_ICON_KEY, stored);
        lsSet(LAUNCHER_ICON_DAY_KEY, today);
      } catch { /* storage blocked — still apply natively */ }
    }
  }
  if (shouldApply) applyNative(stored);
  return stored;
}

/**
 * Event-driven launcher icon change. Accepts 0 (Crystal), 1..16 (mascots) or
 * 17 (Chrome). No-op when the requested icon is already active.
 */
export function setLauncherIconFromEvent(index: number): number {
  const next = normalizeLauncherIconIdx(index);
  const current = readStoredIdx();
  if (next === current) return next;
  try {
    lsSet(LAUNCHER_ICON_KEY, next);
    lsSet(LAUNCHER_ICON_DAY_KEY, dayKeyFromIndex(localDayIndex()));
  } catch {
    /* storage blocked — still apply natively */
  }
  applyNative(next);
  return next;
}

/** Restores the default Neon Crystal Emblem launcher icon (#0) and keeps it fixed. */
export function resetLauncherIconToDefault(): number {
  return chooseLauncherIcon(LAUNCHER_BASE_INDEX);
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
    // Auto-switching off means milestone events must not touch the icon.
    if (!isLauncherIconAutoEnabled()) return;
    const detail = (e as CustomEvent<{ emotion?: string; source?: string; milestone?: boolean }>).detail;
    if (!detail?.emotion) return;
    // Only milestone-worthy events change the home-screen icon; routine toasts keep it calm.
    const milestone = detail.milestone === true || isMilestoneMascotSource(detail);
    if (!milestone) return;
    const idx = launcherIconIndexForEmotion(detail.emotion);
    if (idx >= 1 && idx <= LAUNCHER_EMOJI_COUNT) setLauncherIconFromEvent(idx);
  };
  const onExplicit = (e: Event) => {
    const detail = (e as CustomEvent<{ index?: number; emotion?: string; variant?: string }>).detail;
    if (!detail) return;
    if (typeof detail.index === 'number') setLauncherIconFromEvent(detail.index);
    else if (detail.variant === 'chrome') setLauncherIconFromEvent(LAUNCHER_CHROME_INDEX);
    else if (detail.variant === 'nstar') setLauncherIconFromEvent(LAUNCHER_NSTAR_INDEX);
    else if (detail.variant === 'crystal') setLauncherIconFromEvent(LAUNCHER_BASE_INDEX);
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
