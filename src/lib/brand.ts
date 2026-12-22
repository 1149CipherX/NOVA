// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · EDITABLE BRAND NAME (`src/lib/brand.ts`)
// `nova_studio_prefs.appTitle` (visible default "Nova") replaces every standalone
// NOVA brand token across in-app copy — headers, footers, pillars, onboarding,
// mascot lines, About, lock screen and footers — without touching user notes,
// code samples, imported study material or stored identifiers.
// ═════════════════════════════════════════════════════════════════════════════
import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_STUDIO_PREFS, getStudioPrefs } from '@/lib/storage';

/** Literal brand token used in UI copy and replaced by the editable app name. */
export const BRAND_TOKEN = 'NOVA';
const BRAND_PATTERN = /\bNOVA\b/g;

/** Returns the current sanitized app title (falls back to "Nova"). */
export function getAppTitle(): string {
  try {
    const clean = getStudioPrefs().appTitle?.trim();
    return clean || DEFAULT_STUDIO_PREFS.appTitle;
  } catch {
    return DEFAULT_STUDIO_PREFS.appTitle;
  }
}

/**
 * Replaces every standalone "NOVA" brand mention with the editable app name.
 * User-authored text, identifiers (the hidden vault trigger, `nova_*` keys), URLs and
 * mixed-case names like "Nova" are left untouched because only the uppercase
 * word token "NOVA" is substituted.
 */
export function brandText(input: string, title = getAppTitle()): string {
  if (!input) return input;
  if (!title || title === BRAND_TOKEN) return input;
  return input.replace(BRAND_PATTERN, title);
}

/**
 * Recursively replaces brand tokens inside plain data (strings, arrays, objects).
 * Useful for content banks (books, careers, quotes, skills) rendered as-is.
 * Non-string primitives, dates and functions are returned unchanged.
 */
export function brandDeep<T>(value: T, title = getAppTitle()): T {
  if (typeof value === 'string') return brandText(value, title) as unknown as T;
  if (Array.isArray(value)) return value.map(item => brandDeep(item, title)) as unknown as T;
  if (value && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype) {
    const out: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(value as Record<string, unknown>)) {
      out[key] = brandDeep(item, title);
    }
    return out as T;
  }
  return value;
}

/** React hook that tracks the editable app name across live renames. */
export function useAppTitle(): string {
  const [title, setTitle] = useState<string>(getAppTitle);
  useEffect(() => {
    const sync = () => setTitle(getAppTitle());
    window.addEventListener('nova:settings', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('nova:settings', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);
  return title;
}

/** Convenience hook: `const b = useBrand(); <p>{b('NOVA Universe')}</p>` */
export function useBrand(): (text: string) => string {
  const title = useAppTitle();
  return useCallback((text: string) => brandText(text, title), [title]);
}
