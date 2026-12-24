// NOVA ✦ — DAILY IN-APP LOGO (`src/lib/dailyLogo.ts`)
// Default logo is the Neon Crystal Emblem. It automatically switches on the
// next local calendar day to the Futuristic Chrome Star logo, alternating
// daily from the first day this build runs on the device.
import { useEffect, useState } from 'react';
import { lsGet, lsSet } from './storage';
import crystalLogo from '@/assets/nova-crystal.webp';
import chromeLogo from '@/assets/nova-chrome.webp';
import nstarLogo from '@/assets/nova-nstar.webp';

export type DailyLogoVariant = 'crystal' | 'chrome' | 'nstar';

export const LOGO_ORIGIN_KEY = 'nova_logo_origin_day';

export const DAILY_LOGO_ASSETS: Record<DailyLogoVariant, { src: string; label: string }> = {
  crystal: { src: crystalLogo, label: 'Crystal Emblem' },
  chrome: { src: chromeLogo, label: 'Chrome Star' },
  nstar: { src: nstarLogo, label: 'Neon N-Star' },
};

const DAY_MS = 86_400_000;

export function localDayIndex(date = new Date()): number {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY_MS);
}

export function dayKeyFromIndex(index: number): string {
  const d = new Date(index * DAY_MS);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function parseStoredDayIndex(raw: unknown): number | null {
  if (typeof raw !== 'string') return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw.trim());
  if (!match) return null;
  const idx = Math.floor(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])) / DAY_MS);
  return Number.isFinite(idx) ? idx : null;
}

/** First day this device saw the daily logo system (persisted once). */
export function getLogoOriginIndex(now = new Date()): number {
  const today = localDayIndex(now);
  try {
    const stored = parseStoredDayIndex(lsGet<unknown>(LOGO_ORIGIN_KEY, null));
    if (stored != null) return stored;
    lsSet(LOGO_ORIGIN_KEY, dayKeyFromIndex(today));
  } catch {
    /* storage blocked — fall back to today */
  }
  return today;
}

/** Day 0 = Crystal (default), day 1 = Chrome Star, day 2 = Neon N-Star, cycling every 3 days. */
export function getDailyLogoVariant(now = new Date()): DailyLogoVariant {
  const origin = getLogoOriginIndex(now);
  const elapsed = Math.max(0, localDayIndex(now) - origin);
  const slot = elapsed % 3;
  return slot === 1 ? 'chrome' : slot === 2 ? 'nstar' : 'crystal';
}

export function getDailyLogoSrc(now = new Date()): string {
  return DAILY_LOGO_ASSETS[getDailyLogoVariant(now)].src;
}

function msUntilNextLocalMidnight(now = new Date()): number {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 1, 0);
  return Math.max(250, next.getTime() - now.getTime());
}

/** Reactive daily logo for in-app headers, splash, loading cards and artwork fallbacks. */
export function useDailyLogo(): { variant: DailyLogoVariant; src: string; label: string } {
  const [variant, setVariant] = useState<DailyLogoVariant>(() => getDailyLogoVariant());
  useEffect(() => {
    let timer: number | undefined;
    const refresh = () => {
      setVariant(getDailyLogoVariant());
      window.clearTimeout(timer);
      timer = window.setTimeout(refresh, msUntilNextLocalMidnight());
    };
    const onVisible = () => {
      if (document.visibilityState === 'visible') refresh();
    };
    timer = window.setTimeout(refresh, msUntilNextLocalMidnight());
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('storage', refresh);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('storage', refresh);
    };
  }, []);
  return { variant, ...DAILY_LOGO_ASSETS[variant] };
}
