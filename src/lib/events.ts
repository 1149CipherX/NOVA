/**
 * NOVA's small, typed cross-module event contract.
 *
 * Modules should communicate through these helpers rather than constructing
 * ad-hoc CustomEvents. Events remain DOM CustomEvents internally so existing
 * WebView integrations and older modules stay compatible.
 */
export interface NovaModuleTarget {
  module: string;
  target?: string;
}

export interface NovaEventMap {
  'nova:open-target': NovaModuleTarget;
  'nova:reminder': unknown;
  'nova:settings': undefined;
  'nova:profile': undefined;
}

export type NovaEventName = keyof NovaEventMap;

export function emitNovaEvent<K extends NovaEventName>(
  name: K,
  detail: NovaEventMap[K],
): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(name, { detail }));
}

export function onNovaEvent<K extends NovaEventName>(
  name: K,
  listener: (detail: NovaEventMap[K]) => void,
): () => void {
  if (typeof window === 'undefined') return () => undefined;
  const handler = (event: Event) => {
    listener((event as CustomEvent<NovaEventMap[K]>).detail);
  };
  window.addEventListener(name, handler);
  return () => window.removeEventListener(name, handler);
}

/** Validate a module target at the application boundary, not in each sender. */
export function isNovaModuleTarget(value: unknown): value is NovaModuleTarget {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  return typeof candidate.module === 'string' && candidate.module.trim().length > 0
    && (candidate.target === undefined || typeof candidate.target === 'string');
}
