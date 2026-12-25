// NOVA storage layer — every key is prefixed nova_. Falls back to memory
// when localStorage is blocked (restricted WebViews) so the app never crashes.

export const NOVA_SCHEMA_VERSION = 4;

/** Replaces the standalone NOVA brand token in user-facing storage copy with the editable app name. */
function brandCopy(text: string): string {
  try {
    const title = getStudioPrefs().appTitle?.trim();
    if (!title || title === 'NOVA') return text;
    return text.replace(/\bNOVA\b/g, title);
  } catch { return text; }
}

// ── STORAGE KEY REGISTRY ─────────────────────────────────────────────────────
// Every persistent key starts with nova_. When a new feature needs a key:
//   1. Add it here (keeps backup/restore + the Settings storage table aware).
//   2. Read/write ONLY through lsGet/lsSet (or useLocalState in components) —
//      they survive blocked WebViews and broadcast 'nova:ls' for live sync.
//   3. If it needs a default on fresh installs, add it inside runMigrations()
//      under a NEW schema version (bump NOVA_SCHEMA_VERSION; never edit old
//      migration blocks — migrations are additive and non-destructive).
// Media blobs & the profile picture live in IndexedDB instead (see
// src/lib/mediaPlayer.tsx and src/lib/profile.ts) — keep big binaries out of here.
export const ALL_LS_KEYS = [
  'nova_schema', 'nova_settings', 'nova_xp_total', 'nova_xp_history', 'nova_daily_streak',
  'nova_srs_cards', 'nova_exam_result', 'nova_last_open', 'nova_freq',
  'nova_stickies', 'nova_search_recent', 'nova_qr_hist', 'nova_reminders', 'nova_media_meta', 'nova_media_playlists',
  'nova_health_goals', 'nova_health_progress', 'nova_habits', 'nova_pomo_stats', 'nova_yt_playlists', 'nova_lingua_progress',
  'nova_chess_elo', 'nova_chess_stats', 'nova_chess_prefs', 'nova_puzzles_done', 'nova_chess_custom_puzzles', 'nova_arcade_best',
  'nova_cyber_streak', 'nova_cyber_last', 'nova_cyber_audit', 'nova_psych_decoded',
  'nova_python_done', 'nova_python_basics_done', 'nova_python_draft', 'nova_python_snippets', 'nova_python_exercise_drafts', 'nova_python_inbox', 'nova_speed_mastery',
  'nova_health_profile', 'nova_graphs_seen',
  'nova_math_drill', 'nova_math_solver_history', 'nova_physics_lab_history', 'nova_formula_best', 'nova_formula_favourites', 'nova_prayer_coords', 'nova_quran_goal',
  'nova_quran_log', 'nova_reader_lib', 'nova_reader_searches', 'nova_vfs', 'nova_arroxy_queue',
  'nova_online_cache', 'nova_online_prefetch', 'nova_pending_route', 'nova_aid_checklist',
  'nova_ethics_done', 'nova_wordle', 'nova_ludo_stats',
  'nova_study_tasks', 'nova_study_sessions', 'nova_study_goal_minutes', 'nova_chapter_progress', 'nova_datesheet', 'nova_exam_phase_notified',
  'nova_studio_prefs', 'nova_custom_material', 'nova_written_practice', 'nova_slo_mastery_v1',
  'nova_examprep_date', 'nova_examprep_progress', 'nova_examprep_mistakes',
  'nova_books', 'nova_links_pins', 'nova_glossary_known', 'nova_timeline_best', 'nova_careers', 'nova_quickquiz',
  // Older and newer module preferences/progress: include these in JSON backup/restore.
  'nova_badges_earned', 'nova_chess_unrated', 'nova_daily_quest_history', 'nova_english_daily', 'nova_english_wordbook', 'nova_english_known_words',
  'nova_favs', 'nova_inspire_days', 'nova_inspire_guess_best', 'nova_inspire_saved',
  'nova_learning_paths', 'nova_ludo_level', 'nova_ludo_profile', 'nova_map_pins', 'nova_module_notes', 'nova_mood_log',
  'nova_riddles_solved', 'nova_runner_pace', 'nova_runner_view', 'nova_snake_prefs', 'nova_tetris_ghost', 'nova_tetris_grid',
  'nova_world_news', 'nova_world_news_updated', 'nova_world_saved_news', 'nova_weather_unit', 'nova_world_weather', 'nova_wiki_history', 'nova_wiki_today',
  'nova_life_os_v1', 'nova_lifeos_audio_meta', 'nova_app_lock', 'nova_onboarding_done', 'nova_prerestore_meta',
  'nova_typing_stats', 'nova_skills_progress', 'nova_gk_known', 'nova_gk_stats', 'nova_worldmap_stats',
  'nova_last_backup_at', 'nova_last_backup_filename', 'nova_backup_overwrite_mode', 'nova_backup_include_media', 'nova_faith_lang',
  'nova_subject_files', 'nova_earth_custom', 'nova_idb_failed_writes',
  'nova_arroxy_endpoint', 'nova_nudge_prefs', 'nova_nudge_last', 'nova_nudge_gate', 'nova_native_armed',
  'nova_usage_history', 'nova_event_triggers', 'nova_media_positions', 'nova_media_last_track', 'nova_media_stats', 'nova_media_liked',
  'nova_interest_profile', 'nova_streak_shield', 'nova_nexus_history', 'nova_live_earth_cache',
  'nova_media_placeholders',
  // Activity brain (open/session/battery rhythm), exploration coverage/missions & streak guardian state
  'nova_activity_signals', 'nova_exploration', 'nova_streak_guard',
  // Silent one-time streak-perk pool (activated only through the hidden unlock path)
  'nova_purpose_perks',
  // User-centered daily pillar time plan & 7/day notification budget counter
  'nova_user_plan', 'nova_notif_daily_counts', 'nova_launcher_icon_idx', 'nova_launcher_icon_day', 'nova_launcher_icon_auto', 'nova_logo_origin_day',
  // Section "New" badge first-seen/seen registry (expires after 3 days or once opened)
  'nova_new_badges',
  // Developer coffee/support URL override & cached GitHub remote release metadata
  'nova_support_url', 'nova_update_state',
  // Hourly personalized sync & YouTube/YT Music client preferences
  'nova_interest_wiki', 'nova_hourly_sync', 'nova_yt_search_hist', 'nova_yt_view_mode', 'nova_yt_privacy_embed', 'nova_yt_search_host', 'nova_yt_queue', 'nova_arroxy_prefill', 'nova_arroxy_history', 'nova_arroxy_yt_clients',
  // Open Cinema & Torrents, Online 114-Surah Quran Reader & PC Connect LAN sync
  'nova_cinema_saved', 'nova_quran_online_state', 'nova_pc_connect_cfg',
  'nova_celebration_cfg', 'nova_yt_last_session', 'nova_msgvault_items', 'nova_msgvault_cfg', 'nova_power_cheats',
] as const;

export type IdbLifecycleState = 'healthy' | 'degraded' | 'blocked' | 'quota-exceeded' | 'unavailable';
export interface IdbFailedWriteEntry { key: string; error: string; at: string; bytes: number }

const mem = new Map<string, string>();
const offloadedKeys = new Set<string>();
const bootTouchedKeys = new Set<string>();
const hydratedIdbKeys = new Set<string>();
const unverifiedOffloadKeys = new Set<string>();
const preOffloadRaw = new Map<string, string | null>();
const failedIdbWriteQueue = new Map<string, IdbFailedWriteEntry>();
const failedIdbHydration = new Map<string, string>();
let idbLifecycleState: IdbLifecycleState = 'healthy';
let idbLifecycleError: string | null = null;
let lastPreRestoreSnapshot: PreRestoreSnapshot | null = null;
const IDB_OFFLOAD_THRESHOLD_CHARS = 16 * 1024; // ~32 KB baseline; lowered under bigStorageMode
const IDB_BIG_STORAGE_THRESHOLD_CHARS = 4 * 1024; // ~8 KB when bigStorageMode is enabled
const CORE_SYNCHRONOUS_KEYS = new Set<string>([
  'nova_settings',
  'nova_studio_prefs',
  'nova_applock',
  'nova_profile',
  'nova_xp_total',
  'nova_daily_streak',
  'nova_last_backup_at',
  'nova_prerestore_meta',
  'nova_pending_route',
  'nova_idb_failed_writes',
]);
export const LARGE_DATASET_KEYS = new Set<string>([
  'nova_exam_result',
  'nova_written_practice',
  'nova_srs_cards',
  'nova_custom_material',
  'nova_study_tasks',
  'nova_study_sessions',
  'nova_math_solver_history',
  'nova_physics_lab_history',
  'nova_examprep_mistakes',
  'nova_subject_files',
  // Heavy per-device datasets that would otherwise eat the 5 MiB localStorage cap.
  // Everything here streams through the IndexedDB dataset store instead.
  'nova_media_meta',
  'nova_media_stats',
  'nova_media_liked',
  'nova_media_positions',
  'nova_media_playlists',
  'nova_yt_playlists',
  'nova_usage_history',
  'nova_interest_profile',
  'nova_reader_lib',
  'nova_stickies',
  'nova_map_pins',
  'nova_chess_custom_puzzles',
  'nova_python_inbox',
  'nova_python_basics_done',
  'nova_skills_progress',
  'nova_lingua_progress',
  'nova_ludo_profile',
  'nova_nexus_history',
  'nova_study_material_custom',
]);
let idbHooks: {
  onSet?: (key: string, value: unknown) => Promise<boolean> | void;
  onRemove?: (key: string) => void;
  waitForReady?: () => Promise<void>;
  flushPending?: () => Promise<{ flushed: number; failed: string[] }>;
  readRaw?: (key: string) => Promise<{ ok: boolean; found: boolean; value?: unknown; error?: string }>;
  savePreRestore?: (snap: PreRestoreSnapshot) => Promise<boolean> | Promise<void> | void;
  loadPreRestore?: () => Promise<PreRestoreSnapshot | null>;
  clearPreRestore?: () => Promise<void>;
} = {};
export function setIdbDatasetHooks(hooks: typeof idbHooks): void {
  idbHooks = hooks;
}
export interface LifeAudioBackupClip {
  type: string;
  dataUrl: string;
  size: number;
}
export interface SubjectFileBackupEntry {
  type: string;
  dataUrl: string;
  size: number;
}
let lifeAudioHooks: {
  exportClips?: () => Promise<{ clips: Record<string, LifeAudioBackupClip>; skippedIds: string[]; totalBytes: number }>;
  importClips?: (clips: Record<string, LifeAudioBackupClip>, exact?: boolean) => Promise<{ restored: number; failed: number }>;
} = {};
export function setLifeAudioBackupHooks(hooks: typeof lifeAudioHooks): void {
  lifeAudioHooks = hooks;
}
let subjectFileHooks: {
  exportFiles?: () => Promise<{ files: Record<string, SubjectFileBackupEntry>; skippedIds: string[]; totalBytes: number }>;
  importFiles?: (files: Record<string, SubjectFileBackupEntry>, exact?: boolean) => Promise<{ restored: number; failed: number }>;
} = {};
export function setSubjectFileBackupHooks(hooks: typeof subjectFileHooks): void {
  subjectFileHooks = hooks;
}
export interface MediaBackupClip {
  type: string;
  dataUrl: string;
  size: number;
}
let mediaHooks: {
  exportMedia?: (includeSmallClips: boolean) => Promise<{ clips: Record<string, MediaBackupClip>; thumbs: Record<string, string>; skippedIds: string[]; totalBytes: number }>;
  importMedia?: (thumbs: Record<string, string>, clips: Record<string, MediaBackupClip>, exact?: boolean) => Promise<{ clipsRestored: number; thumbsRestored: number; failed: number }>;
} = {};
export function setMediaBackupHooks(hooks: typeof mediaHooks): void {
  mediaHooks = hooks;
}
let profileHooks: {
  exportAvatar?: () => Promise<string | null>;
  importAvatar?: (dataUrl: string | null | undefined) => Promise<boolean>;
  restoreExactAvatar?: (dataUrl: string | null) => Promise<boolean>;
} = {};
export function setProfileBackupHooks(hooks: typeof profileHooks): void {
  profileHooks = hooks;
}
export function isIdbOffloadStub(raw: string | null): boolean {
  if (!raw || !raw.includes('__novaIdbOffloaded')) return false;
  try {
    const parsed = JSON.parse(raw) as { __novaIdbOffloaded?: boolean } | null;
    return !!parsed && typeof parsed === 'object' && parsed.__novaIdbOffloaded === true;
  } catch {
    return false;
  }
}
export function isVerifiedIdbOffloadStub(raw: string | null): boolean {
  if (!isIdbOffloadStub(raw)) return false;
  try {
    const parsed = JSON.parse(raw!) as { verified?: boolean };
    return parsed.verified === true;
  } catch {
    return false;
  }
}
function persistFailedWriteQueueMeta(): void {
  try {
    const list = [...failedIdbWriteQueue.values()].map(x => ({ key: x.key, error: x.error, at: x.at, bytes: x.bytes }));
    if (list.length === 0) localStorage.removeItem('nova_idb_failed_writes');
    else localStorage.setItem('nova_idb_failed_writes', JSON.stringify(list));
  } catch { /* quota/restricted — memory queue stays authoritative */ }
}
export function loadPersistedFailedWrites(): IdbFailedWriteEntry[] {
  try {
    const raw = localStorage.getItem('nova_idb_failed_writes');
    if (!raw) return [...failedIdbWriteQueue.values()];
    const parsed = JSON.parse(raw) as IdbFailedWriteEntry[];
    if (Array.isArray(parsed)) {
      for (const item of parsed) {
        if (item?.key && !failedIdbWriteQueue.has(item.key)) failedIdbWriteQueue.set(item.key, item);
      }
    }
  } catch { /* ignore */ }
  return [...failedIdbWriteQueue.values()];
}
export function markIdbWriteVerified(key: string): void {
  unverifiedOffloadKeys.delete(key);
  failedIdbWriteQueue.delete(key);
  failedIdbHydration.delete(key);
  preOffloadRaw.delete(key);
  persistFailedWriteQueueMeta();
  try {
    const cur = localStorage.getItem(key);
    if (isIdbOffloadStub(cur)) {
      const stub = JSON.parse(cur!) as Record<string, unknown>;
      if (stub.verified !== true) {
        localStorage.setItem(key, JSON.stringify({ ...stub, verified: true, verifiedAt: new Date().toISOString() }));
      }
    }
  } catch { /* ignore */ }
  window.dispatchEvent(new CustomEvent('nova:idb-status'));
}
export function handleIdbWriteFailure(key: string, failedRaw: string | undefined, errorMsg: string): void {
  const raw = failedRaw ?? mem.get(key) ?? '';
  unverifiedOffloadKeys.delete(key);
  failedIdbWriteQueue.set(key, { key, error: errorMsg, at: new Date().toISOString(), bytes: raw.length * 2 });
  persistFailedWriteQueueMeta();
  // Automatically restore real data into localStorage so an unverified offload stub never strands user edits.
  let restoredToLs = false;
  if (raw) {
    try {
      localStorage.setItem(key, raw);
      offloadedKeys.delete(key);
      restoredToLs = true;
    } catch {
      const prev = preOffloadRaw.get(key);
      if (prev && !isIdbOffloadStub(prev)) {
        try { localStorage.setItem(key, prev); } catch { /* quota */ }
      } else {
        try {
          if (isIdbOffloadStub(localStorage.getItem(key))) localStorage.removeItem(key);
        } catch { /* ignore */ }
      }
      offloadedKeys.delete(key);
    }
  }
  if (!restoredToLs && raw) mem.set(key, raw);
  window.dispatchEvent(new CustomEvent('nova:idb-status'));
  window.dispatchEvent(new CustomEvent('nova:ls', { detail: key }));
}
export function markIdbHydrationFailed(key: string, reason: string): void {
  failedIdbHydration.set(key, reason);
  window.dispatchEvent(new CustomEvent('nova:idb-status'));
}
export function clearIdbHydrationFailed(key: string): void {
  if (failedIdbHydration.delete(key)) {
    window.dispatchEvent(new CustomEvent('nova:idb-status'));
  }
}
export function setIdbLifecycleStatus(state: IdbLifecycleState, error?: string | null): void {
  idbLifecycleState = state;
  idbLifecycleError = error ?? null;
  window.dispatchEvent(new CustomEvent('nova:idb-status'));
}
export interface StorageSafetyStatus {
  lsBroken: boolean;
  lastStorageError: string | null;
  idbState: IdbLifecycleState;
  idbLastError: string | null;
  failedWriteKeys: IdbFailedWriteEntry[];
  failedHydrationKeys: { key: string; reason: string }[];
  unverifiedKeys: string[];
  hasIssue: boolean;
}
export function getStorageSafetyStatus(): StorageSafetyStatus {
  const failedWriteKeys = loadPersistedFailedWrites();
  const failedHydrationKeys = [...failedIdbHydration.entries()].map(([key, reason]) => ({ key, reason }));
  const unverifiedKeys = [...unverifiedOffloadKeys];
  const hasIssue =
    lsBroken ||
    failedWriteKeys.length > 0 ||
    failedHydrationKeys.length > 0 ||
    idbLifecycleState === 'blocked' ||
    idbLifecycleState === 'quota-exceeded' ||
    idbLifecycleState === 'degraded';
  return {
    lsBroken,
    lastStorageError,
    idbState: idbLifecycleState,
    idbLastError: idbLifecycleError,
    failedWriteKeys,
    failedHydrationKeys,
    unverifiedKeys,
    hasIssue,
  };
}
export function clearFailedIdbWriteFlag(key: string): void {
  failedIdbWriteQueue.delete(key);
  persistFailedWriteQueueMeta();
  window.dispatchEvent(new CustomEvent('nova:idb-status'));
}
export function hydrateDatasetFromIdb(key: string, value: unknown): void {
  if (!key.startsWith('nova_')) return;
  try {
    const raw = JSON.stringify(value);
    if (raw === undefined) return;
    mem.set(key, raw);
    offloadedKeys.add(key);
    hydratedIdbKeys.add(key);
    unverifiedOffloadKeys.delete(key);
    failedIdbHydration.delete(key);
    invalidateQuotaCache();
    window.dispatchEvent(new CustomEvent('nova:ls', { detail: key }));
  } catch { /* ignore */ }
}
export function wasTouchedBeforeIdb(key: string): boolean {
  return bootTouchedKeys.has(key);
}
export function isKeyHydratedFromIdb(key: string): boolean {
  return hydratedIdbKeys.has(key);
}
export function offloadedDatasetCount(): number {
  return offloadedKeys.size;
}

let lsBroken = false;
let lastStorageError: string | null = null;
let quotaWarned = false;
const isQuotaError = (error: unknown) => {
  const name = (error as { name?: string } | null)?.name ?? '';
  const message = error instanceof Error ? error.message : String(error ?? '');
  return /quota/i.test(name) || /quota|storage full|exceeded/i.test(message);
};
function markStorageBlocked(error: unknown) {
  lsBroken = true;
  lastStorageError = error instanceof Error ? error.message : String(error || 'Storage unavailable');
}
export function storageBlocked() { return lsBroken; }

/** A read-only diagnostic snapshot; never writes a probe value to user storage. */
export function storageHealth() {
  let persistentKeys = 0;
  let persistentBytes = 0;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key?.startsWith('nova_')) continue;
      persistentKeys++;
      persistentBytes += (localStorage.getItem(key)?.length ?? 0) * 2;
    }
  } catch (error) { markStorageBlocked(error); }
  return {
    mode: lsBroken ? 'memory-fallback' as const : 'persistent' as const,
    persistentKeys,
    persistentBytes,
    memoryKeys: mem.size,
    offloadedKeys: offloadedKeys.size,
    lastError: lastStorageError,
  };
}

export function lsGet<T>(key: string, fallback: T): T {
  let raw: string | null = (lsBroken || offloadedKeys.has(key)) && mem.has(key) ? mem.get(key)! : null;
  if (raw == null) {
    try {
      const stored = localStorage.getItem(key);
      if (isIdbOffloadStub(stored)) {
        raw = mem.has(key) ? mem.get(key)! : null;
      } else {
        raw = stored;
      }
    } catch (error) {
      markStorageBlocked(error);
      raw = mem.has(key) ? mem.get(key)! : null;
    }
  }
  if (raw == null && mem.has(key)) raw = mem.get(key)!;
  if (raw == null) return fallback;
  try { return JSON.parse(raw) as T; }
  catch { return fallback; }
}

export function isBigStorageEnabled(): boolean {
  try {
    const raw = localStorage.getItem('nova_settings');
    if (!raw) return true;
    const parsed = JSON.parse(raw) as { experimental?: { bigStorageMode?: boolean } };
    return parsed?.experimental?.bigStorageMode !== false;
  } catch {
    return true;
  }
}

export function registerLargeDatasetKey(key: string): void {
  if (key.startsWith('nova_') && !CORE_SYNCHRONOUS_KEYS.has(key) && !BACKUP_EXCLUDED_KEYS.has(key)) {
    LARGE_DATASET_KEYS.add(key);
  }
}

export function lsSet<T>(key: string, value: T): void {
  const raw = JSON.stringify(value);
  const bigStorage = isBigStorageEnabled();
  const threshold = bigStorage ? IDB_BIG_STORAGE_THRESHOLD_CHARS : IDB_OFFLOAD_THRESHOLD_CHARS;
  if (bigStorage && key.startsWith('nova_') && !CORE_SYNCHRONOUS_KEYS.has(key) && !BACKUP_EXCLUDED_KEYS.has(key) && raw.length > threshold) {
    LARGE_DATASET_KEYS.add(key);
  }
  if (LARGE_DATASET_KEYS.has(key) && !hydratedIdbKeys.has(key)) {
    bootTouchedKeys.add(key);
  }
  mem.set(key, raw);
  const canUseIdb = LARGE_DATASET_KEYS.has(key) && !!idbHooks.onSet && idbLifecycleState !== 'unavailable';
  const shouldOffload = canUseIdb && (raw.length > threshold || offloadedKeys.has(key));
  try {
    if (shouldOffload) {
      try {
        const curDisk = localStorage.getItem(key);
        if (curDisk !== null && !isIdbOffloadStub(curDisk)) preOffloadRaw.set(key, curDisk);
      } catch { /* ignore */ }
      offloadedKeys.add(key);
      unverifiedOffloadKeys.add(key);
      localStorage.setItem(key, JSON.stringify({ __novaIdbOffloaded: true, verified: false, bytes: raw.length * 2, updatedAt: new Date().toISOString() }));
    } else if (lsBroken) {
      mem.set(key, raw);
    } else {
      offloadedKeys.delete(key);
      unverifiedOffloadKeys.delete(key);
      localStorage.setItem(key, raw);
    }
  } catch (error) {
    const quota = isQuotaError(error);
    if (quota && !CORE_SYNCHRONOUS_KEYS.has(key) && !BACKUP_EXCLUDED_KEYS.has(key) && !!idbHooks.onSet && idbLifecycleState !== 'unavailable') {
      LARGE_DATASET_KEYS.add(key);
      offloadedKeys.add(key);
      unverifiedOffloadKeys.add(key);
      mem.set(key, raw);
      try {
        localStorage.setItem(key, JSON.stringify({ __novaIdbOffloaded: true, verified: false, bytes: raw.length * 2, updatedAt: new Date().toISOString() }));
      } catch { /* keep full payload in mem + IndexedDB */ }
    } else {
      markStorageBlocked(error);
      mem.set(key, raw);
      if (quota && !quotaWarned) {
        quotaWarned = true;
        window.dispatchEvent(new CustomEvent('nova:toast', {
          detail: {
            title: 'Device storage is full',
            body: brandCopy('NOVA kept this change in memory & IndexedDB where active. Export a backup, then clear old media in Settings.'),
            urgency: 'hard',
          },
        }));
      }
    }
  }
  if (LARGE_DATASET_KEYS.has(key) && idbHooks.onSet) {
    try {
      const maybePromise = idbHooks.onSet(key, value);
      if (maybePromise && typeof (maybePromise as Promise<boolean>).then === 'function') {
        void (maybePromise as Promise<boolean>).catch(err => {
          handleIdbWriteFailure(key, raw, err instanceof Error ? err.message : 'IndexedDB write failed');
        });
      }
    } catch (err) {
      handleIdbWriteFailure(key, raw, err instanceof Error ? err.message : 'IndexedDB write failed');
    }
  }
  invalidateQuotaCache();
  window.dispatchEvent(new CustomEvent('nova:ls', { detail: key }));
}

export function lsRemove(key: string): void {
  if (!key.startsWith('nova_')) return; // never touch foreign keys
  if (LARGE_DATASET_KEYS.has(key) && !hydratedIdbKeys.has(key)) {
    bootTouchedKeys.add(key);
  }
  try { localStorage.removeItem(key); } catch (error) { markStorageBlocked(error); }
  mem.delete(key);
  offloadedKeys.delete(key);
  if (LARGE_DATASET_KEYS.has(key)) {
    try { idbHooks.onRemove?.(key); } catch { /* ignore */ }
  }
  invalidateQuotaCache();
  window.dispatchEvent(new CustomEvent('nova:ls', { detail: key }));
}

export function allNovaKeys(): string[] {
  const keys = new Set<string>(mem.keys());
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('nova_')) keys.add(k);
    }
  } catch (error) { markStorageBlocked(error); }
  return [...keys].filter(k => k.startsWith('nova_')).sort();
}

export function keyBytes(key: string): number {
  try {
    const raw = mem.get(key) ?? localStorage.getItem(key);
    return raw ? raw.length * 2 : 0;
  } catch (error) { markStorageBlocked(error); return 0; }
}

export const NOVA_LOCAL_QUOTA_BYTES = 5 * 1024 * 1024; // ~5 MiB conservative Android WebView localStorage budget

export interface StorageQuotaStatus {
  usedBytes: number;
  budgetBytes: number;
  pctUsed: number;
  level: 'ok' | 'warn' | 'critical';
  lastBackupAt: string | null;
  backupStaleDays: number | null;
}

let quotaCache: StorageQuotaStatus | null = null;
function invalidateQuotaCache() { quotaCache = null; }

/** Read-only quota & backup freshness telemetry for Android WebView localStorage. */
export function storageQuotaStatus(): StorageQuotaStatus {
  if (quotaCache) return quotaCache;
  const usedBytes = allNovaKeys().reduce((sum, key) => sum + keyBytes(key), 0);
  const pctUsed = Math.round((usedBytes / NOVA_LOCAL_QUOTA_BYTES) * 100);
  const level = pctUsed >= 90 ? 'critical' : pctUsed >= 75 ? 'warn' : 'ok';
  const rawLast = lsGet<string | null>('nova_last_backup_at', null);
  const ts = typeof rawLast === 'string' && rawLast ? Date.parse(rawLast) : NaN;
  const lastBackupAt = !Number.isNaN(ts) ? rawLast : null;
  const backupStaleDays = lastBackupAt ? Math.max(0, Math.floor((Date.now() - ts) / 86400000)) : null;
  quotaCache = { usedBytes, budgetBytes: NOVA_LOCAL_QUOTA_BYTES, pctUsed, level, lastBackupAt, backupStaleDays };
  return quotaCache;
}

/** Validated wipe: only keys starting with nova_ are ever deleted. */
export function clearCache(): number {
  let n = 0;
  for (const k of allNovaKeys()) {
    if (!k.startsWith('nova_')) continue;
    lsRemove(k); n++;
  }
  lastSettingsRaw = undefined;
  cachedSettingsObj = null;
  return n;
}

export const BACKUP_EXCLUDED_KEYS = new Set<string>([
  'nova_online_cache',
  'nova_online_prefetch',
  'nova_arroxy_yt_clients',
  'nova_world_news',
  'nova_world_news_updated',
  'nova_world_weather',
  'nova_wiki_today',
  'nova_live_earth_cache',
  'nova_pending_route',
  'nova_native_armed',
  'nova_notif_daily_counts',
  'nova_nudge_gate',
  'nova_prerestore_meta',
  'nova_idb_failed_writes',
]);

export interface PreRestoreMeta {
  createdAt: string;
  sourceLabel: string;
  keyCount: number;
  ownerName: string;
  hasAvatar: boolean;
  lifeAudioCount?: number;
  subjectFileCount?: number;
  durable?: boolean;
}

export interface PreRestoreSnapshot {
  meta: PreRestoreMeta;
  data: Record<string, unknown>;
  profileAvatar: string | null;
  lifeAudioClips?: Record<string, LifeAudioBackupClip>;
  subjectFileBlobs?: Record<string, SubjectFileBackupEntry>;
  persistedToIdb: boolean;
  persistedToLs: boolean;
  durablySaved: boolean;
}

export function getPreRestoreMeta(): PreRestoreMeta | null {
  const m = lsGet<PreRestoreMeta | null>('nova_prerestore_meta', null);
  if (!m || typeof m !== 'object' || !m.createdAt) return null;
  if (m.durable === false) return null;
  return m;
}

export async function capturePreRestoreSnapshot(
  sourceLabel = 'Backup restore',
  persistAsPreRestore = true,
): Promise<PreRestoreSnapshot> {
  if (idbHooks.waitForReady) await idbHooks.waitForReady();
  if (idbHooks.flushPending) {
    const flushed = await idbHooks.flushPending();
    const eligibleFailed = flushed.failed.filter(k => !BACKUP_EXCLUDED_KEYS.has(k));
    if (eligibleFailed.length > 0) {
      throw new Error(`Pre-restore snapshot aborted: could not flush IndexedDB writes for ${eligibleFailed.join(', ')}.`);
    }
  }
  for (const k of LARGE_DATASET_KEYS) {
    let diskRaw: string | null = null;
    try { diskRaw = localStorage.getItem(k); } catch { /* restricted */ }
    if ((failedIdbHydration.has(k) || (isIdbOffloadStub(diskRaw) && !mem.has(k))) && idbHooks.readRaw) {
      const readRes = await idbHooks.readRaw(k);
      if (readRes?.ok && readRes.found) {
        hydrateDatasetFromIdb(k, readRes.value);
      } else if (!BACKUP_EXCLUDED_KEYS.has(k)) {
        throw new Error(`Pre-restore snapshot aborted: failed to read offloaded "${k}" from IndexedDB.`);
      }
    }
  }
  const data: Record<string, unknown> = {};
  for (const k of allNovaKeys()) {
    if (k === 'nova_prerestore_meta') continue;
    data[k] = lsGet<unknown>(k, null);
  }
  const avatarDataUrl = profileHooks.exportAvatar ? await profileHooks.exportAvatar().catch(() => null) : null;
  const audioRes = lifeAudioHooks.exportClips ? await lifeAudioHooks.exportClips().catch(() => ({ clips: {}, skippedIds: [], totalBytes: 0 })) : { clips: {}, skippedIds: [], totalBytes: 0 };
  const fileRes = subjectFileHooks.exportFiles ? await subjectFileHooks.exportFiles().catch(() => ({ files: {}, skippedIds: [], totalBytes: 0 })) : { files: {}, skippedIds: [], totalBytes: 0 };
  const sObj = isPlainObj(data.nova_settings) ? data.nova_settings : {};
  let persistedToIdb = false;
  const meta: PreRestoreMeta = {
    createdAt: new Date().toISOString(),
    sourceLabel,
    keyCount: Object.keys(data).length,
    ownerName: typeof sObj.name === 'string' && sObj.name.trim() ? sObj.name.trim() : 'Student',
    hasAvatar: !!avatarDataUrl,
    lifeAudioCount: Object.keys(audioRes.clips).length,
    subjectFileCount: Object.keys(fileRes.files).length,
    durable: false,
  };
  const snap: PreRestoreSnapshot = {
    meta,
    data,
    profileAvatar: avatarDataUrl,
    ...(Object.keys(audioRes.clips).length ? { lifeAudioClips: audioRes.clips } : {}),
    ...(Object.keys(fileRes.files).length ? { subjectFileBlobs: fileRes.files } : {}),
    persistedToIdb: false,
    persistedToLs: false,
    durablySaved: false,
  };
  if (persistAsPreRestore && idbHooks.savePreRestore) {
    const idbRes = await Promise.resolve(idbHooks.savePreRestore(snap)).then(r => r !== false, () => false);
    persistedToIdb = !!idbRes;
  }
  let canWriteMetaToLs = false;
  if (persistAsPreRestore && (!idbHooks.savePreRestore || persistedToIdb)) {
    try {
      localStorage.setItem('nova_prerestore_meta', JSON.stringify(meta));
      canWriteMetaToLs = true;
    } catch {
      canWriteMetaToLs = false;
    }
  }
  const durablySaved = persistAsPreRestore
    ? (idbHooks.savePreRestore ? persistedToIdb : canWriteMetaToLs)
    : true;
  meta.durable = durablySaved;
  snap.meta = meta;
  snap.persistedToIdb = persistedToIdb;
  snap.persistedToLs = canWriteMetaToLs;
  snap.durablySaved = durablySaved;
  if (persistAsPreRestore) {
    if (durablySaved && canWriteMetaToLs) {
      try {
        localStorage.setItem('nova_prerestore_meta', JSON.stringify(meta));
      } catch { /* ignore */ }
    } else if (!durablySaved) {
      try { localStorage.removeItem('nova_prerestore_meta'); } catch { /* ignore */ }
    }
    lastPreRestoreSnapshot = durablySaved ? snap : null;
  }
  return snap;
}

async function writeRestoredEntry(
  key: string,
  value: unknown,
  raw: string,
  memoryMode: boolean,
): Promise<void> {
  if (memoryMode) {
    mem.set(key, raw);
    offloadedKeys.delete(key);
  } else {
    mem.delete(key);
    try {
      localStorage.setItem(key, raw);
      offloadedKeys.delete(key);
    } catch (err) {
      if (isQuotaError(err) && LARGE_DATASET_KEYS.has(key) && idbHooks.onSet && idbLifecycleState !== 'unavailable') {
        mem.set(key, raw);
        offloadedKeys.add(key);
        unverifiedOffloadKeys.add(key);
        localStorage.setItem(key, JSON.stringify({ __novaIdbOffloaded: true, verified: false, bytes: raw.length * 2, updatedAt: new Date().toISOString() }));
      } else {
        throw err;
      }
    }
  }
  if (LARGE_DATASET_KEYS.has(key)) {
    try {
      const p = idbHooks.onSet?.(key, value);
      if (p && typeof (p as Promise<boolean>).then === 'function') {
        void (p as Promise<boolean>).catch(e => handleIdbWriteFailure(key, raw, e instanceof Error ? e.message : 'IndexedDB write failed'));
      }
    } catch { /* ignore */ }
  }
  window.dispatchEvent(new CustomEvent('nova:ls', { detail: key }));
}

export async function restoreExactSnapshot(snap: PreRestoreSnapshot): Promise<{ ok: boolean; restored: number; error?: string; ownerName?: string; avatarRestored?: boolean }> {
  if (!snap || !snap.data) {
    return { ok: false, restored: 0, error: 'Snapshot payload is missing or empty.' };
  }
  const memoryMode = lsBroken;
  const incomingEntries = Object.entries(snap.data).filter(([k]) => NOVA_KEY_PATTERN.test(k) && k !== 'nova_prerestore_meta');
  const incomingSet = new Set(incomingEntries.map(([k]) => k));
  let restored = 0;
  try {
    // Remove keys that did not exist in the snapshot so rollback is exact
    for (const k of allNovaKeys()) {
      if (k === 'nova_prerestore_meta' || incomingSet.has(k)) continue;
      lsRemove(k);
    }
    for (const [k, v] of incomingEntries) {
      const raw = JSON.stringify(v);
      if (raw === undefined) continue;
      await writeRestoredEntry(k, v, raw, memoryMode);
      restored++;
    }
    if (idbHooks.flushPending) await idbHooks.flushPending().catch(() => undefined);
    invalidateQuotaCache();
    lastSettingsRaw = undefined;
    cachedSettingsObj = null;
    let avatarRestored = false;
    if (profileHooks.restoreExactAvatar) {
      avatarRestored = await profileHooks.restoreExactAvatar(snap.profileAvatar).catch(() => false);
    } else if (snap.profileAvatar && profileHooks.importAvatar) {
      avatarRestored = await profileHooks.importAvatar(snap.profileAvatar).catch(() => false);
    }
    if (lifeAudioHooks.importClips) {
      await lifeAudioHooks.importClips(snap.lifeAudioClips ?? {}, true).catch(() => ({ restored: 0, failed: 0 }));
    }
    if (subjectFileHooks.importFiles) {
      await subjectFileHooks.importFiles(snap.subjectFileBlobs ?? {}, true).catch(() => ({ restored: 0, failed: 0 }));
    }
    applySettings(getSettings());
    window.dispatchEvent(new CustomEvent('nova:settings'));
    window.dispatchEvent(new CustomEvent('nova:reminder'));
    window.dispatchEvent(new CustomEvent('nova:interests'));
    return { ok: true, restored, ownerName: snap.meta.ownerName, avatarRestored };
  } catch (e) {
    return { ok: false, restored: 0, error: e instanceof Error ? e.message : 'Rollback failed.' };
  }
}

export async function rollbackLastRestore(): Promise<{ ok: boolean; restored: number; error?: string; ownerName?: string; avatarRestored?: boolean }> {
  let snap = lastPreRestoreSnapshot;
  if (!snap && idbHooks.loadPreRestore) {
    snap = await idbHooks.loadPreRestore().catch(() => null);
  }
  if (!snap || !snap.data) {
    return { ok: false, restored: 0, error: 'No pre-restore snapshot is available on this device.' };
  }
  return restoreExactSnapshot(snap);
}

const NOVA_KEY_PATTERN = /^nova_[a-z0-9_]+$/i;
export const MAX_BACKUP_CHARS = 80 * 1024 * 1024;
const LIFE_AUDIO_DATAURL_RE = /^data:audio\/[a-z0-9.+-]+(?:;[a-z0-9=.+-]+)*;base64,[A-Za-z0-9+/=]+$/i;
const SUBJECT_FILE_DATAURL_RE = /^data:[a-z0-9.+-]+\/[a-z0-9.+_-]+(?:;[a-z0-9=.+-]+)*;base64,[A-Za-z0-9+/=]+$/i;
const MEDIA_CLIP_DATAURL_RE = /^data:(?:audio|video)\/[a-z0-9.+-]+(?:;[a-z0-9=.+-]+)*;base64,[A-Za-z0-9+/=]+$/i;
const MEDIA_THUMB_DATAURL_RE = /^data:image\/(?:png|jpeg|jpg|webp|svg\+xml);/i;
const CHECKSUM_SALT = 'NOVA::v11.49::integrity-v4';

/** Reads a backup File only after checking byte length upfront to avoid reading oversized files into RAM. */
export async function readBackupFileSafe(
  file: File,
  maxBytes = Math.ceil(MAX_BACKUP_CHARS * 1.4),
): Promise<{ ok: true; text: string } | { ok: false; error: string }> {
  if (!file || typeof file.size !== 'number') {
    return { ok: false, error: 'No readable backup file was selected.' };
  }
  if (file.size === 0) {
    return { ok: false, error: 'The backup file is empty.' };
  }
  if (file.size > maxBytes) {
    const mb = (maxBytes / (1024 * 1024)).toFixed(0);
    return { ok: false, error: `Backup file (${(file.size / (1024 * 1024)).toFixed(1)} MB) exceeds the ${mb} MB safety limit before reading.` };
  }
  const text = await file.text();
  if (text.length > maxBytes) {
    const mb = (maxBytes / (1024 * 1024)).toFixed(0);
    return { ok: false, error: `The backup payload is larger than the ${mb} MB safety limit.` };
  }
  return { ok: true, text };
}

export function computeBackupTag(schema: number, exportedAt: string, dataJson: string): string {
  const input = `${CHECKSUM_SALT}|${schema}|${exportedAt}|${dataJson}`;
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= (ch + (i & 255));
    h2 = Math.imul(h2, 0x85ebca6b);
    h2 ^= h2 >>> 13;
  }
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
}

function isPlainObj(v: unknown): v is Record<string, unknown> {
  return !!v && typeof v === 'object' && !Array.isArray(v);
}

function validateBackupDataset(data: Record<string, unknown>): string | null {
  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);

  if ('nova_xp_history' in data && data.nova_xp_history != null) {
    if (!isPlainObj(data.nova_xp_history)) return 'Invalid XP history format.';
    for (const [k, v] of Object.entries(data.nova_xp_history)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(k) || k > tomorrow) return `Suspicious XP history date (${k}).`;
      if (typeof v !== 'number' || !Number.isInteger(v) || v < 0 || v > 5000) return `Unrealistic daily XP value on ${k}.`;
    }
  }

  if ('nova_xp_total' in data && data.nova_xp_total != null) {
    const xp = data.nova_xp_total;
    if (typeof xp !== 'number' || !Number.isInteger(xp) || xp < 0 || xp > 500000) return 'Fake or corrupted XP total detected.';
    if (isPlainObj(data.nova_xp_history)) {
      const sumHist = Object.values(data.nova_xp_history).reduce<number>((a, b) => a + (typeof b === 'number' ? b : 0), 0);
      if (xp > sumHist + 250) return 'XP total contradicts daily XP log (possible manual tampering).';
    }
  }

  if ('nova_daily_streak' in data && data.nova_daily_streak != null) {
    if (!isPlainObj(data.nova_daily_streak)) return 'Invalid streak object.';
    const { count, last } = data.nova_daily_streak;
    if (typeof count !== 'number' || !Number.isInteger(count) || count < 0 || count > 2000) return 'Unrealistic daily streak count.';
    if (typeof last !== 'string' || (last !== '' && (!/^\d{4}-\d{2}-\d{2}$/.test(last) || last > tomorrow))) {
      return `Invalid or future streak date (${String(last)}).`;
    }
    if (count > 30 && isPlainObj(data.nova_xp_history) && Object.keys(data.nova_xp_history).length === 0) {
      return 'Streak count has no supporting activity history.';
    }
  }

  if ('nova_chess_elo' in data && data.nova_chess_elo != null) {
    const elo = data.nova_chess_elo;
    if (typeof elo !== 'number' || !Number.isInteger(elo) || elo < 400 || elo > 2600) return 'Chess ELO must be between 400 and 2600.';
    if (isPlainObj(data.nova_chess_stats)) {
      const { w, l, d } = data.nova_chess_stats;
      const games = (Number(w) || 0) + (Number(l) || 0) + (Number(d) || 0);
      if (games === 0 && elo > 1300) return 'High Chess ELO without any recorded games.';
    }
  }

  if ('nova_chess_stats' in data && data.nova_chess_stats != null) {
    if (!isPlainObj(data.nova_chess_stats)) return 'Invalid chess stats.';
    for (const field of ['w', 'l', 'd'] as const) {
      const n = data.nova_chess_stats[field];
      if (typeof n !== 'number' || !Number.isInteger(n) || n < 0 || n > 50000) return 'Invalid chess W/L/D stats.';
    }
  }

  if ('nova_puzzles_done' in data && data.nova_puzzles_done != null) {
    if (!Array.isArray(data.nova_puzzles_done) || data.nova_puzzles_done.length > 200) return 'Invalid solved puzzles list.';
    if (data.nova_puzzles_done.some(id => typeof id !== 'number' || !Number.isInteger(id) || id < 0 || id >= 200)) {
      return 'Invalid chess puzzle index.';
    }
  }

  if ('nova_arcade_best' in data && data.nova_arcade_best != null) {
    if (!isPlainObj(data.nova_arcade_best)) return 'Invalid arcade best scores.';
    const limits: Record<string, number> = { snake: 5000, tetris: 500000, blockSmash: 500000, reflex: 10000, runner: 500000, wordleWins: 10000, tttWins: 10000, best2048: 131072, minesBest: 86400, c4Wins: 10000, sudokuWins: 10000, simonBest: 500 };
    for (const [k, v] of Object.entries(data.nova_arcade_best)) {
      if (typeof v !== 'number' || !Number.isInteger(v) || v < 0 || v > (limits[k] ?? 500000)) {
        return `Unrealistic arcade record for ${k}.`;
      }
      if (k === 'reflex' && v > 0 && v < 80) return 'Reflex best time below human threshold (80 ms).';
    }
  }

  if ('nova_settings' in data && data.nova_settings != null) {
    if (!isPlainObj(data.nova_settings)) return 'Invalid settings object.';
    const fs = data.nova_settings.fontScale;
    if (fs !== undefined && (typeof fs !== 'number' || fs < 80 || fs > 130)) return 'Invalid fontScale in settings.';
    if (data.nova_settings.focusMode !== undefined && typeof data.nova_settings.focusMode !== 'boolean') return 'Invalid focusMode in settings.';
    if (data.nova_settings.showPlayerInStudy !== undefined && typeof data.nova_settings.showPlayerInStudy !== 'boolean') return 'Invalid showPlayerInStudy in settings.';
    if (data.nova_settings.contentMode !== undefined && !['all', 'study', 'tools', 'entertainment'].includes(String(data.nova_settings.contentMode))) {
      return 'Invalid contentMode in settings.';
    }
    if (data.nova_settings.customModes !== undefined && !isPlainObj(data.nova_settings.customModes)) {
      return 'Invalid customModes in settings.';
    }
    if (data.nova_settings.features !== undefined) {
      if (!Array.isArray(data.nova_settings.features) || data.nova_settings.features.length > 64
        || data.nova_settings.features.some((x: unknown) => typeof x !== 'string' || x.length > 32)) {
        return 'Invalid feature selection in settings.';
      }
    }
    if (data.nova_settings.purposeLock !== undefined && data.nova_settings.purposeLock !== null && !['studies', 'entertainment', 'research', 'online', 'tools', 'mind'].includes(String(data.nova_settings.purposeLock))) {
      return 'Invalid purposeLock in settings.';
    }
    if (data.nova_settings.purposeStash !== undefined && data.nova_settings.purposeStash !== null && !isPlainObj(data.nova_settings.purposeStash)) {
      return 'Invalid purposeStash in settings.';
    }
    const examDate = data.nova_settings.examDate;
    if (examDate !== undefined && (typeof examDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(examDate))) {
      return 'Invalid exam date format.';
    }
    const examSeasonMode = data.nova_settings.examSeasonMode;
    if (examSeasonMode !== undefined && !['off', 'exams-near', 'grinding', 'during-exams', 'done-results'].includes(String(examSeasonMode))) {
      return 'Invalid examSeasonMode in settings.';
    }
    const examResultQuery = data.nova_settings.examResultQuery;
    if (examResultQuery !== undefined && (typeof examResultQuery !== 'string' || examResultQuery.length > 160)) {
      return 'Invalid examResultQuery in settings.';
    }
    if (data.nova_settings.experimental !== undefined) {
      if (!isPlainObj(data.nova_settings.experimental)) return 'Invalid experimental flags in settings.';
      for (const flag of ['swipeNav', 'slideTransitions', 'studyWakeLock', 'smartWeakRadar', 'autoPersistStorage', 'lowPowerMode', 'adaptiveHomeFeed', 'batteryAwareLite', 'readingRuler', 'zenStudyChrome', 'dyslexiaFont', 'compactCards', 'showExamCountdownPill', 'showFloatingFab', 'quietStudyAlerts', 'streakShield', 'adaptiveTiming', 'novaChallenges', 'vibrantCategoryColors', 'largeTouchTargets', 'focusDimInactive', 'smartDailyCourseNudge', 'soundFx', 'privacyScreenGuard', 'nativeStatusBarSync', 'autoQueueWrongMcqs', 'studyScratchpad', 'focusAmbientNoise', 'pomodoroMicroBreak', 'musicImmersivePlayer', 'musicQueueShelf', 'musicArtworkGlow', 'formulaSignColors', 'studyVisualZoom', 'stickyPlayerDeck', 'arcadeNeonGlow', 'worldDeskAutoload', 'liveEarthAutoload', 'tarjumaMemoryGraphs', 'pythonInbox', 'chessPositionLab', 'bigStorageMode', 'booksSummaryPoints', 'countryAtlasFull', 'novaMascot', 'streakRescue', 'discoveryMissions']) {
        const val = data.nova_settings.experimental[flag];
        if (val !== undefined && typeof val !== 'boolean') return `Invalid experimental.${flag} setting.`;
      }
    }
  }

  for (const arrKey of ['nova_srs_cards', 'nova_reminders', 'nova_study_tasks', 'nova_stickies', 'nova_written_practice', 'nova_map_pins', 'nova_datesheet', 'nova_custom_material', 'nova_media_meta', 'nova_favs'] as const) {
    if (arrKey in data && data[arrKey] != null && !Array.isArray(data[arrKey])) {
      return `Invalid list structure for ${arrKey}.`;
    }
  }

  if ('nova_custom_material' in data && Array.isArray(data.nova_custom_material)) {
    if (data.nova_custom_material.length > 500) return 'Too many custom study materials.';
    const maxField = 20_000;
    for (const item of data.nova_custom_material) {
      if (!isPlainObj(item) || typeof item.title !== 'string' || !item.title.trim()) return 'Invalid custom study material entry.';
      for (const field of ['id', 'subject', 'chapter', 'kind', 'title', 'definition', 'explanation', 'examples', 'questions'] as const) {
        const value = item[field];
        if (value !== undefined && typeof value !== 'string') return `Invalid custom study material field "${field}".`;
        if (typeof value === 'string' && value.length > maxField) return `Custom study material field "${field}" is too long.`;
      }
    }
  }

  if ('nova_media_meta' in data && Array.isArray(data.nova_media_meta)) {
    if (data.nova_media_meta.length > 500) return 'Too many media tracks.';
    for (const track of data.nova_media_meta) {
      if (!isPlainObj(track) || typeof track.id !== 'string' || typeof track.name !== 'string') return 'Invalid media track metadata.';
    }
  }

  if ('nova_media_placeholders' in data && data.nova_media_placeholders != null) {
    if (!Array.isArray(data.nova_media_placeholders)) return 'Invalid missing-media placeholder list.';
    if (data.nova_media_placeholders.length > 4000) return 'Too many missing-media placeholders.';
    for (const ph of data.nova_media_placeholders) {
      if (!isPlainObj(ph) || typeof ph.id !== 'string' || !ph.id || ph.id.length > 64) return 'Invalid missing-media placeholder entry.';
      const fp = ph.fingerprint;
      if (!isPlainObj(fp)) return 'Invalid missing-media placeholder fingerprint.';
      if (typeof fp.size !== 'number' || !Number.isFinite(fp.size) || fp.size < 0) return 'Invalid missing-media placeholder size.';
      if (fp.sha256 !== undefined && (typeof fp.sha256 !== 'string' || !/^[a-f0-9]{64}$/i.test(fp.sha256))) return 'Invalid missing-media placeholder hash.';
      if (fp.fileName !== undefined && (typeof fp.fileName !== 'string' || fp.fileName.length > 220)) return 'Invalid missing-media placeholder file name.';
      if (fp.mime !== undefined && (typeof fp.mime !== 'string' || fp.mime.length > 120)) return 'Invalid missing-media placeholder type.';
    }
  }

  if ('nova_hourly_sync' in data && data.nova_hourly_sync != null) {
    const hs = data.nova_hourly_sync;
    if (!isPlainObj(hs)) return 'Invalid hourly sync settings object.';
    if (hs.enabled !== undefined && typeof hs.enabled !== 'boolean') return 'Invalid hourly sync enabled flag.';
    if (hs.wifiOnly !== undefined && typeof hs.wifiOnly !== 'boolean') return 'Invalid hourly sync Wi-Fi-only flag.';
    if (hs.intervalMinutes !== undefined && ![15, 30, 60, 180].includes(Number(hs.intervalMinutes))) {
      return 'Invalid hourly sync interval.';
    }
    if (hs.sources !== undefined) {
      if (!isPlainObj(hs.sources)) return 'Invalid hourly sync source settings.';
      for (const source of ['weather', 'news', 'wiki'] as const) {
        if (hs.sources[source] !== undefined && typeof hs.sources[source] !== 'boolean') {
          return `Invalid hourly sync source flag "${source}".`;
        }
      }
    }
    if (hs.lastStatus !== undefined && hs.lastStatus !== null
      && !['ok', 'partial', 'offline', 'error', 'waiting-wifi'].includes(String(hs.lastStatus))) {
      return 'Invalid hourly sync last status.';
    }
    if (hs.lastSource !== undefined && hs.lastSource !== null && !['in-app', 'native-job'].includes(String(hs.lastSource))) {
      return 'Invalid hourly sync last source.';
    }
    if (hs.lastSummary !== undefined && (typeof hs.lastSummary !== 'string' || hs.lastSummary.length > 240)) {
      return 'Invalid hourly sync summary.';
    }
    for (const stampKey of ['lastSyncAt', 'nextSyncAt'] as const) {
      if (hs[stampKey] !== undefined && hs[stampKey] !== null
        && (typeof hs[stampKey] !== 'string' || hs[stampKey].length > 40)) {
        return `Invalid hourly sync ${stampKey}.`;
      }
    }
    if (hs.sourceResults !== undefined) {
      if (!isPlainObj(hs.sourceResults)) return 'Invalid hourly sync source results.';
      for (const source of ['weather', 'news', 'wiki'] as const) {
        const result = hs.sourceResults[source];
        if (result === undefined) continue;
        if (!isPlainObj(result)) return `Invalid hourly sync result for "${source}".`;
        if (result.status !== undefined && !['idle', 'ok', 'error', 'skipped'].includes(String(result.status))) {
          return `Invalid hourly sync status for "${source}".`;
        }
        if (result.at !== undefined && result.at !== null && (typeof result.at !== 'string' || result.at.length > 40)) {
          return `Invalid hourly sync timestamp for "${source}".`;
        }
        if (result.detail !== undefined && (typeof result.detail !== 'string' || result.detail.length > 180)) {
          return `Invalid hourly sync detail for "${source}".`;
        }
      }
    }
  }

  if ('nova_interest_profile' in data && data.nova_interest_profile != null) {
    const ip = data.nova_interest_profile;
    if (!isPlainObj(ip)) return 'Invalid interest profile object.';
    if (ip.recentSignals !== undefined && (!Array.isArray(ip.recentSignals) || ip.recentSignals.length > 200)) {
      return 'Invalid interest profile recentSignals.';
    }
    if (ip.startingTopics !== undefined && (!Array.isArray(ip.startingTopics) || ip.startingTopics.length > 20)) {
      return 'Invalid interest profile startingTopics.';
    }
  }

  if ('nova_activity_signals' in data && data.nova_activity_signals != null) {
    const sig = data.nova_activity_signals;
    if (!isPlainObj(sig)) return 'Invalid activity signals object.';
    for (const listKey of ['opens', 'sessions', 'battery', 'comebacks', 'activeDays'] as const) {
      if (sig[listKey] !== undefined && (!Array.isArray(sig[listKey]) || (sig[listKey] as unknown[]).length > 400)) {
        return `Invalid activity signals.${listKey} list.`;
      }
    }
    if (sig.dayOfWeek !== undefined && !isPlainObj(sig.dayOfWeek)) return 'Invalid activity signals.dayOfWeek map.';
    if (sig.timeOfDay !== undefined && !isPlainObj(sig.timeOfDay)) return 'Invalid activity signals.timeOfDay map.';
  }

  if ('nova_exploration' in data && data.nova_exploration != null) {
    const exp = data.nova_exploration;
    if (!isPlainObj(exp)) return 'Invalid exploration state object.';
    if (exp.discovered !== undefined && !isPlainObj(exp.discovered)) return 'Invalid exploration discovered map.';
    for (const listKey of ['missions', 'completedDays', 'milestonesEarned'] as const) {
      if (exp[listKey] !== undefined && (!Array.isArray(exp[listKey]) || (exp[listKey] as unknown[]).length > 400)) {
        return `Invalid exploration.${listKey} list.`;
      }
    }
  }

  if ('nova_streak_guard' in data && data.nova_streak_guard != null) {
    const sg = data.nova_streak_guard;
    if (!isPlainObj(sg)) return 'Invalid streak guard object.';
    for (const numKey of ['tokensAwarded', 'repairTokens', 'tokensUsed', 'shieldSaves', 'repairSaves'] as const) {
      if (sg[numKey] !== undefined && (typeof sg[numKey] !== 'number' || !Number.isFinite(sg[numKey]))) {
        return `Invalid streak guard field "${numKey}".`;
      }
    }
    if (sg.rescueLog !== undefined && (!Array.isArray(sg.rescueLog) || sg.rescueLog.length > 100)) {
      return 'Invalid streak guard rescueLog.';
    }
  }

  if ('nova_purpose_perks' in data && data.nova_purpose_perks != null) {
    const pk = data.nova_purpose_perks;
    if (!isPlainObj(pk)) return 'Invalid streak perks object.';
    for (const numKey of ['freezesBonus', 'repairBonus', 'repairTokensGranted'] as const) {
      if (pk[numKey] !== undefined && (typeof pk[numKey] !== 'number' || !Number.isFinite(pk[numKey]) || pk[numKey] < 0 || pk[numKey] > 50)) {
        return `Invalid streak perks field "${numKey}".`;
      }
    }
    if (pk.grantedAt !== undefined && typeof pk.grantedAt !== 'string') return 'Invalid streak perks grantedAt.';
  }

  if ('nova_streak_shield' in data && data.nova_streak_shield != null) {
    const sh = data.nova_streak_shield;
    if (!isPlainObj(sh)) return 'Invalid streak shield object.';
    for (const numKey of ['freezesUsed', 'freezesRemaining'] as const) {
      if (sh[numKey] !== undefined && (typeof sh[numKey] !== 'number' || !Number.isFinite(sh[numKey]) || sh[numKey] < 0 || sh[numKey] > 100)) {
        return `Invalid streak shield field "${numKey}".`;
      }
    }
    if (sh.protectedDays !== undefined && (!Array.isArray(sh.protectedDays) || sh.protectedDays.length > 100
      || sh.protectedDays.some((d: unknown) => typeof d !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(d)))) {
      return 'Invalid streak shield protectedDays list.';
    }
    for (const dayKey of ['lastFreezeDay', 'lastReplenishDay'] as const) {
      if (sh[dayKey] !== undefined && (typeof sh[dayKey] !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(sh[dayKey]))) {
        return `Invalid streak shield field "${dayKey}".`;
      }
    }
  }

  if ('nova_user_plan' in data && data.nova_user_plan != null) {
    const up = data.nova_user_plan;
    if (!isPlainObj(up)) return 'Invalid user daily plan object.';
    if (up.totalMinutes !== undefined && (typeof up.totalMinutes !== 'number' || up.totalMinutes < 10 || up.totalMinutes > 720)) {
      return 'Invalid user plan totalMinutes.';
    }
    if (up.dailyNotifCap !== undefined && (typeof up.dailyNotifCap !== 'number' || up.dailyNotifCap < 1 || up.dailyNotifCap > 7)) {
      return 'Invalid user plan dailyNotifCap.';
    }
  }

  if ('nova_freq' in data && data.nova_freq != null && !isPlainObj(data.nova_freq)) {
    return 'Invalid module usage frequency table.';
  }

  if ('nova_yt_playlists' in data && data.nova_yt_playlists != null) {
    if (!Array.isArray(data.nova_yt_playlists) || data.nova_yt_playlists.length > 60) {
      return 'Invalid YouTube custom playlists list.';
    }
    for (const pl of data.nova_yt_playlists) {
      if (!isPlainObj(pl) || typeof pl.id !== 'string' || !/^[A-Za-z0-9_-]{4,80}$/.test(pl.id) || typeof pl.title !== 'string') {
        return 'Invalid YouTube custom playlist entry.';
      }
      if (pl.url !== undefined && (typeof pl.url !== 'string' || !/^https?:\/\//i.test(pl.url))) {
        return 'Invalid URL inside YouTube custom playlist.';
      }
    }
  }

  if ('nova_nudge_prefs' in data && data.nova_nudge_prefs != null) {
    const np = data.nova_nudge_prefs;
    if (!isPlainObj(np)) return 'Invalid smart notification preferences.';
    const entries = Object.entries(np);
    if (entries.length > 64) return 'Too many smart notification preference entries.';
    for (const [id, pref] of entries) {
      if (!/^[a-z0-9-]{1,48}$/.test(id)) return 'Invalid smart notification topic id.';
      if (!isPlainObj(pref) || typeof pref.enabled !== 'boolean') return `Invalid smart notification preference for ${id}.`;
      if (typeof pref.time !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(pref.time)) return `Invalid smart notification time for ${id}.`;
    }
  }

  if ('nova_nudge_last' in data && data.nova_nudge_last != null) {
    const nl = data.nova_nudge_last;
    if (!isPlainObj(nl)) return 'Invalid smart notification history.';
    const entries = Object.entries(nl);
    if (entries.length > 64) return 'Too many smart notification history entries.';
    for (const [id, day] of entries) {
      if (!/^[a-z0-9-]{1,48}$/.test(id)) return 'Invalid smart notification history topic.';
      if (typeof day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return 'Invalid smart notification history date.';
    }
  }

  if ('nova_event_triggers' in data && data.nova_event_triggers != null) {
    const rules = data.nova_event_triggers;
    if (!Array.isArray(rules) || rules.length > 32) return 'Invalid event notification rules list.';
    const kinds = new Set(['battery_drop', 'battery_charge', 'storage_high', 'net_online']);
    for (const rule of rules) {
      if (!isPlainObj(rule)) return 'Invalid event notification rule.';
      if (typeof rule.id !== 'string' || !rule.id || rule.id.length > 64) return 'Invalid event notification rule id.';
      if (rule.kind !== undefined && (typeof rule.kind !== 'string' || !kinds.has(rule.kind))) {
        return 'Invalid event notification rule kind.';
      }
      if (typeof rule.enabled !== 'boolean') return 'Invalid event notification rule enabled flag.';
      if (rule.threshold !== undefined && (typeof rule.threshold !== 'number' || !Number.isFinite(rule.threshold) || rule.threshold < 0 || rule.threshold > 100)) {
        return 'Invalid event notification threshold.';
      }
      if ((rule.title !== undefined && (typeof rule.title !== 'string' || rule.title.length > 160))
        || (rule.body !== undefined && (typeof rule.body !== 'string' || rule.body.length > 400))) {
        return 'Invalid event notification copy.';
      }
      if (rule.moduleId !== undefined && (typeof rule.moduleId !== 'string' || rule.moduleId.length > 48)) {
        return 'Invalid event notification target module.';
      }
    }
  }

  if ('nova_new_badges' in data && data.nova_new_badges != null) {
    const badges = data.nova_new_badges;
    if (!isPlainObj(badges)) return 'Invalid section badge registry.';
    const entries = Object.entries(badges);
    if (entries.length > 256) return 'Too many section badge entries.';
    for (const [id, ts] of entries) {
      if (!/^[a-z0-9_-]{1,48}$/i.test(id)) return 'Invalid section badge id.';
      if (typeof ts !== 'number' || !Number.isFinite(ts) || ts < 0) return 'Invalid section badge timestamp.';
    }
  }

  const dayRegex = /^\d{4}-\d{2}-\d{2}$/;
  for (const key of ['nova_launcher_icon_day', 'nova_logo_origin_day'] as const) {
    if (key in data && data[key] != null) {
      if (typeof data[key] !== 'string' || !dayRegex.test(String(data[key]))) return `Invalid ${key} date.`;
    }
  }
  if ('nova_launcher_icon_idx' in data && data.nova_launcher_icon_idx != null) {
    const idx = data.nova_launcher_icon_idx;
    if (typeof idx !== 'number' || !Number.isInteger(idx) || idx < 0 || idx > 18) return 'Invalid launcher icon index.';
  }
  if ('nova_launcher_icon_auto' in data && data.nova_launcher_icon_auto != null) {
    if (typeof data.nova_launcher_icon_auto !== 'boolean') return 'Invalid launcher icon auto-switch flag.';
  }
  if ('nova_nudge_gate' in data && data.nova_nudge_gate != null && !isPlainObj(data.nova_nudge_gate)) {
    return 'Invalid notification delivery gate.';
  }
  if ('nova_weather_unit' in data && data.nova_weather_unit != null && data.nova_weather_unit !== 'c' && data.nova_weather_unit !== 'f') {
    return 'Invalid weather unit preference.';
  }
  if ('nova_world_saved_news' in data && data.nova_world_saved_news != null) {
    const savedNews = data.nova_world_saved_news;
    if (!Array.isArray(savedNews) || savedNews.length > 300) return 'Invalid saved headlines list.';
    for (const item of savedNews) {
      if (!isPlainObj(item) || typeof item.title !== 'string' || typeof item.url !== 'string') return 'Invalid saved headline entry.';
      if (!item.title.trim() || item.title.length > 400) return 'Invalid saved headline title.';
      if (!/^https?:\/\//i.test(item.url) || item.url.length > 1200) return 'Invalid saved headline link.';
      if (item.source !== undefined && (typeof item.source !== 'string' || item.source.length > 200)) return 'Invalid saved headline source.';
      if (item.country !== undefined && (typeof item.country !== 'string' || item.country.length > 120)) return 'Invalid saved headline country.';
      if (item.publishedAt !== undefined && (typeof item.publishedAt !== 'string' || item.publishedAt.length > 80)) return 'Invalid saved headline date.';
      if (item.savedAt !== undefined && (typeof item.savedAt !== 'string' || item.savedAt.length > 80)) return 'Invalid saved headline timestamp.';
      if (item.excerpt !== undefined && (typeof item.excerpt !== 'string' || item.excerpt.length > 320)) return 'Invalid saved headline excerpt.';
    }
  }

  return null;
}

export interface BackupQuantitative {
  xpTotal: number;
  level?: number;
  streakDays: number;
  srsCards: number;
  examsLogged: number;
  studyTasks: number;
  studyMinutes: number;
  habitsCount: number;
  lifeGoals: number;
  lifeNotes: number;
  lifeAudioClips: number;
  missingLifeAudio: number;
  skippedLifeAudio?: number;
  readerDocs?: number;
  subjectFiles?: number;
  subjectFileBlobs?: number;
  missingSubjectFiles?: number;
  skippedSubjectFiles?: number;
  customMaterials?: number;
  studioCustomized?: boolean;
  interestTopics?: number;
  historyCount?: number;
  mostUsedTop?: string[];
  likedCount?: number;
  discoveredSections?: number;
  repairTokens?: number;
  streakFreezes?: number;
  streakFreezeBonus?: number;
  repairTokenCap?: number;
  learnedOpens?: number;
  ytPlaylists?: number;
  mediaTracks?: number;
  mediaPlaylists?: number;
  mediaThumbs?: number;
  mediaClips?: number;
  skippedMediaClips?: number;
  customPuzzles?: number;
  remindersCount?: number;
  smartAlertsOn?: number;
  launcherIconIdx?: number;
  appTitle?: string;
  dailyPlanMinutes?: number;
  stickyNotes?: number;
  vfsFiles?: number;
  linguaLanguages?: number;
  chessElo?: number;
  themeId?: string;
}

export function collectQuantitative(
  data: Record<string, unknown>,
  lifeAudioClips?: Record<string, LifeAudioBackupClip>,
  subjectFileBlobs?: Record<string, SubjectFileBackupEntry>,
  mediaBackup?: { clips?: Record<string, MediaBackupClip>; thumbs?: Record<string, string>; skippedMediaClips?: number; skippedLifeAudio?: number; skippedSubjectFiles?: number },
): BackupQuantitative {
  const arrLen = (k: string) => Array.isArray(data[k]) ? (data[k] as unknown[]).length : 0;
  const xpTotal = typeof data.nova_xp_total === 'number' ? data.nova_xp_total : 0;
  const level = Math.floor(Math.sqrt(Math.max(0, xpTotal) / 100)) + 1;
  const sessions = Array.isArray(data.nova_study_sessions) ? (data.nova_study_sessions as Array<{ minutes?: number }>) : [];
  const studyMinutes = sessions.reduce((s, x) => s + (typeof x?.minutes === 'number' ? x.minutes : 0), 0);
  const life = isPlainObj(data.nova_life_os_v1) ? data.nova_life_os_v1 : {};
  const notesArr = Array.isArray(life.notes) ? (life.notes as Array<{ audioId?: unknown }>) : [];
  const referencedAudioIds = notesArr.map(n => typeof n?.audioId === 'string' ? n.audioId : '').filter(Boolean);
  const clipKeys = lifeAudioClips ? new Set(Object.keys(lifeAudioClips)) : new Set<string>();
  const missingLifeAudio = referencedAudioIds.filter(id => !clipKeys.has(id)).length;
  const subFilesArr = Array.isArray(data.nova_subject_files) ? (data.nova_subject_files as Array<{ id?: unknown }>) : [];
  const fileBlobKeys = subjectFileBlobs ? new Set(Object.keys(subjectFileBlobs)) : new Set<string>();
  const missingSubjectFiles = subFilesArr.map(f => typeof f?.id === 'string' ? f.id : '').filter(Boolean).filter(id => !fileBlobKeys.has(id)).length;
  const streak = isPlainObj(data.nova_daily_streak) ? Number(data.nova_daily_streak.count) || 0 : 0;
  const settingsObj = isPlainObj(data.nova_settings) ? data.nova_settings : {};
  const studioObj = isPlainObj(data.nova_studio_prefs) ? data.nova_studio_prefs : {};
  const studioCustomized = Object.keys(studioObj).length > 0;
  const interestObj = isPlainObj(data.nova_interest_profile) ? data.nova_interest_profile : {};
  const interestScoreObj = isPlainObj(interestObj.scores) ? interestObj.scores : {};
  const interestSeededArr = Array.isArray(interestObj.seeded) ? (interestObj.seeded as unknown[]).filter(x => typeof x === 'string') : [];
  const interestActiveSet = new Set<string>([
    ...(interestSeededArr as string[]),
    ...Object.entries(interestScoreObj).filter(([, v]) => Number(v) > 0).map(([k]) => k),
  ]);
  const interestTopics = isPlainObj(interestObj.topics)
    ? Object.keys(interestObj.topics).length
    : isPlainObj(interestObj.weights)
      ? Object.keys(interestObj.weights).length
      : interestActiveSet.size;
  const explorationObj = isPlainObj(data.nova_exploration) ? data.nova_exploration : {};
  const discoveredSections = isPlainObj(explorationObj.discovered) ? Object.keys(explorationObj.discovered).length : 0;
  const guardObj = isPlainObj(data.nova_streak_guard) ? data.nova_streak_guard : {};
  const perksObj = isPlainObj(data.nova_purpose_perks) ? data.nova_purpose_perks : {};
  const freezeBonus = Math.max(0, Math.min(50, Number(perksObj.freezesBonus) || 0));
  const repairBonus = Math.max(0, Math.min(50, Number(perksObj.repairBonus) || 0));
  const repairTokenCap = 2 + repairBonus;
  const repairTokens = Math.max(0, Math.min(repairTokenCap, Number(guardObj.repairTokens) || 0));
  const shieldObj = isPlainObj(data.nova_streak_shield) ? data.nova_streak_shield : {};
  const freezeMax = 3 + freezeBonus;
  const streakFreezes = Number.isFinite(Number(shieldObj.freezesRemaining))
    ? Math.max(0, Math.min(freezeMax, Number(shieldObj.freezesRemaining)))
    : freezeMax;
  const signalsObj = isPlainObj(data.nova_activity_signals) ? data.nova_activity_signals : {};
  const learnedOpens = Array.isArray(signalsObj.opens) ? signalsObj.opens.length : 0;
  const freqObj = isPlainObj(data.nova_freq) ? data.nova_freq : {};
  const mostUsedTop = Object.entries(freqObj)
    .filter(([, v]) => typeof v === 'number' && v > 0)
    .sort((a, b) => Number(b[1]) - Number(a[1]))
    .slice(0, 3)
    .map(([k]) => k);
  const historyCount =
    arrLen('nova_last_open') +
    arrLen('nova_usage_history') +
    arrLen('nova_search_recent') +
    arrLen('nova_wiki_history') +
    arrLen('nova_math_solver_history') +
    arrLen('nova_physics_lab_history') +
    arrLen('nova_qr_hist');
  const likedCount =
    arrLen('nova_favs') +
    arrLen('nova_formula_favourites') +
    arrLen('nova_inspire_saved') +
    arrLen('nova_links_pins') +
    arrLen('nova_map_pins');
  const vfsObj = isPlainObj(data.nova_vfs) ? data.nova_vfs : {};
  const linguaObj = isPlainObj(data.nova_lingua_progress) ? data.nova_lingua_progress : {};
  return {
    xpTotal,
    level,
    streakDays: streak,
    srsCards: arrLen('nova_srs_cards'),
    examsLogged: arrLen('nova_exam_result'),
    studyTasks: arrLen('nova_study_tasks'),
    studyMinutes,
    habitsCount: Array.isArray(life.routines) ? life.routines.length : arrLen('nova_habits'),
    lifeGoals: Array.isArray(life.goals) ? life.goals.length : 0,
    lifeNotes: notesArr.length,
    lifeAudioClips: clipKeys.size,
    missingLifeAudio,
    ...(mediaBackup?.skippedLifeAudio ? { skippedLifeAudio: mediaBackup.skippedLifeAudio } : {}),
    readerDocs: arrLen('nova_reader_lib'),
    subjectFiles: subFilesArr.length,
    subjectFileBlobs: fileBlobKeys.size,
    missingSubjectFiles,
    ...(mediaBackup?.skippedSubjectFiles ? { skippedSubjectFiles: mediaBackup.skippedSubjectFiles } : {}),
    customMaterials: arrLen('nova_custom_material'),
    studioCustomized,
    interestTopics,
    historyCount,
    mostUsedTop,
    likedCount,
    discoveredSections,
    repairTokens,
    streakFreezes,
    streakFreezeBonus: freezeBonus,
    repairTokenCap,
    learnedOpens,
    ytPlaylists: arrLen('nova_yt_playlists'),
    mediaTracks: arrLen('nova_media_meta'),
    mediaPlaylists: arrLen('nova_media_playlists'),
    mediaThumbs: mediaBackup?.thumbs ? Object.keys(mediaBackup.thumbs).length : 0,
    mediaClips: mediaBackup?.clips ? Object.keys(mediaBackup.clips).length : 0,
    ...(mediaBackup?.skippedMediaClips ? { skippedMediaClips: mediaBackup.skippedMediaClips } : {}),
    customPuzzles: arrLen('nova_chess_custom_puzzles'),
    remindersCount: arrLen('nova_reminders'),
    smartAlertsOn: isPlainObj(data.nova_nudge_prefs)
      ? Object.values(data.nova_nudge_prefs).filter(v => isPlainObj(v) && v.enabled === true).length
      : undefined,
    launcherIconIdx: typeof data.nova_launcher_icon_idx === 'number' ? data.nova_launcher_icon_idx : undefined,
    appTitle: typeof studioObj.appTitle === 'string' ? studioObj.appTitle : undefined,
    dailyPlanMinutes: isPlainObj(data.nova_user_plan) && typeof data.nova_user_plan.totalMinutes === 'number'
      ? data.nova_user_plan.totalMinutes
      : undefined,
    stickyNotes: arrLen('nova_stickies'),
    vfsFiles: Object.keys(vfsObj).length,
    linguaLanguages: Object.keys(linguaObj).length,
    chessElo: typeof data.nova_chess_elo === 'number' ? data.nova_chess_elo : undefined,
    themeId: typeof settingsObj.theme === 'string' ? settingsObj.theme : undefined,
  };
}

function validateBackupExportKey(key: string): void {
  if (BACKUP_EXCLUDED_KEYS.has(key)) return;
  if (failedIdbHydration.has(key)) {
    throw new Error(`Backup blocked: IndexedDB hydration failed for "${key}" (${failedIdbHydration.get(key)}).`);
  }
  if (failedIdbWriteQueue.has(key)) {
    throw new Error(`Backup blocked: unverified or failed IndexedDB write pending for "${key}".`);
  }
  let diskRaw: string | null = null;
  try { diskRaw = localStorage.getItem(key); } catch { /* restricted */ }
  if (isIdbOffloadStub(diskRaw) && !mem.has(key)) {
    throw new Error(`Backup blocked: "${key}" contains an unhydrated offload placeholder instead of real data.`);
  }
}

function buildBackupPayload(
  profileAvatar?: string | null,
  strictIdb = false,
  lifeAudioClips?: Record<string, LifeAudioBackupClip>,
  subjectFileBlobs?: Record<string, SubjectFileBackupEntry>,
  mediaBackup?: { clips?: Record<string, MediaBackupClip>; thumbs?: Record<string, string>; skippedMediaClips?: number; skippedLifeAudio?: number; skippedSubjectFiles?: number },
): { raw: string; quantitative: BackupQuantitative } {
  const data: Record<string, unknown> = {};
  for (const k of allNovaKeys()) {
    if (BACKUP_EXCLUDED_KEYS.has(k)) continue;
    if (strictIdb) validateBackupExportKey(k);
    const val = lsGet<unknown>(k, null);
    if (strictIdb && isPlainObj(val) && val.__novaIdbOffloaded === true) {
      throw new Error(`Backup blocked: refusing to export offload stub for "${k}".`);
    }
    data[k] = val;
  }
  if (!isPlainObj(data.nova_settings)) {
    data.nova_settings = getSettings();
  } else {
    const resolved = getSettings();
    data.nova_settings = {
      ...resolved,
      ...data.nova_settings,
      experimental: {
        ...resolved.experimental,
        ...(isPlainObj(data.nova_settings.experimental) ? data.nova_settings.experimental : {}),
      },
    };
  }
  const settingsObj = isPlainObj(data.nova_settings) ? data.nova_settings : {};
  const profile = {
    name: typeof settingsObj.name === 'string' && settingsObj.name.trim() ? settingsObj.name.trim() : 'Student',
    bio: typeof settingsObj.bio === 'string' ? settingsObj.bio : 'HSSC-II · FBISE ICS',
    examDate: typeof settingsObj.examDate === 'string' ? settingsObj.examDate : '2027-05-15',
    hasAvatar: !!profileAvatar,
  };
  const quantitative = collectQuantitative(data, lifeAudioClips, subjectFileBlobs, mediaBackup);
  const exportedAt = new Date().toISOString();
  const dataJson = JSON.stringify(data);
  const integrity = computeBackupTag(NOVA_SCHEMA_VERSION, exportedAt, dataJson);
  const payload: Record<string, unknown> = {
    app: 'NOVA',
    schema: NOVA_SCHEMA_VERSION,
    exportedAt,
    integrity,
    profile,
    quantitative,
    ...(profileAvatar ? { profileAvatar } : {}),
    ...(lifeAudioClips && Object.keys(lifeAudioClips).length ? { lifeAudioClips } : {}),
    ...(subjectFileBlobs && Object.keys(subjectFileBlobs).length ? { subjectFileBlobs } : {}),
    ...(mediaBackup?.thumbs && Object.keys(mediaBackup.thumbs).length ? { mediaThumbs: mediaBackup.thumbs } : {}),
    ...(mediaBackup?.clips && Object.keys(mediaBackup.clips).length ? { mediaClips: mediaBackup.clips } : {}),
    data,
  };
  return { raw: JSON.stringify(payload, null, 2), quantitative };
}

export function exportBackup(): string {
  return buildBackupPayload(null, true).raw;
}

/**
 * Restore requires integrity-checksum JSON (not cryptographically signed; use AES-256-GCM
 * for cryptographic authentication & encryption). Excluded keys are blocked, anti-fake-data
 * rules validate metrics before writes, and failures roll back touched keys cleanly.
 */
function validateLifeAudioClips(rawClips: unknown): Record<string, LifeAudioBackupClip> | string {
  if (rawClips === undefined || rawClips === null) return {};
  if (!isPlainObj(rawClips)) return 'Invalid Life OS audio clip container.';
  const clean: Record<string, LifeAudioBackupClip> = {};
  for (const [id, entry] of Object.entries(rawClips)) {
    if (!id || id.length > 64 || !isPlainObj(entry)) return `Invalid audio entry (${id}).`;
    const url = typeof entry.dataUrl === 'string' ? entry.dataUrl : '';
    if (!LIFE_AUDIO_DATAURL_RE.test(url) || url.length > 6 * 1024 * 1024) {
      return `Unsupported or oversized Life OS audio format for clip "${id}".`;
    }
    clean[id] = {
      type: typeof entry.type === 'string' ? entry.type : 'audio/webm',
      dataUrl: url,
      size: typeof entry.size === 'number' && Number.isFinite(entry.size) ? entry.size : url.length,
    };
  }
  return clean;
}

function validateSubjectFileBlobs(rawFiles: unknown): Record<string, SubjectFileBackupEntry> | string {
  if (rawFiles === undefined || rawFiles === null) return {};
  if (!isPlainObj(rawFiles)) return 'Invalid subject file attachment container.';
  const clean: Record<string, SubjectFileBackupEntry> = {};
  for (const [id, entry] of Object.entries(rawFiles)) {
    if (!id || id.length > 64 || !isPlainObj(entry)) return `Invalid subject file entry (${id}).`;
    const url = typeof entry.dataUrl === 'string' ? entry.dataUrl : '';
    if (!SUBJECT_FILE_DATAURL_RE.test(url) || url.length > 17 * 1024 * 1024) {
      return `Unsupported or oversized subject file attachment ("${id}").`;
    }
    clean[id] = {
      type: typeof entry.type === 'string' ? entry.type : 'application/octet-stream',
      dataUrl: url,
      size: typeof entry.size === 'number' && Number.isFinite(entry.size) ? entry.size : url.length,
    };
  }
  return clean;
}

function validateMediaThumbs(rawThumbs: unknown): Record<string, string> | string {
  if (rawThumbs === undefined || rawThumbs === null) return {};
  if (!isPlainObj(rawThumbs)) return 'Invalid media thumbnails container.';
  const clean: Record<string, string> = {};
  let totalChars = 0;
  for (const [id, val] of Object.entries(rawThumbs)) {
    if (!id || id.length > 64 || typeof val !== 'string') return `Invalid media thumbnail entry (${id}).`;
    if (!MEDIA_THUMB_DATAURL_RE.test(val) || val.length > 350 * 1024) {
      return `Unsupported or oversized media thumbnail ("${id}").`;
    }
    totalChars += val.length;
    if (totalChars > 5 * 1024 * 1024) return 'Media thumbnails exceed the 5 MB backup cap.';
    clean[id] = val;
  }
  return clean;
}

function validateMediaClips(rawClips: unknown): Record<string, MediaBackupClip> | string {
  if (rawClips === undefined || rawClips === null) return {};
  if (!isPlainObj(rawClips)) return 'Invalid offline media clips container.';
  const clean: Record<string, MediaBackupClip> = {};
  let totalChars = 0;
  for (const [id, entry] of Object.entries(rawClips)) {
    if (!id || id.length > 64 || !isPlainObj(entry)) return `Invalid offline media entry (${id}).`;
    const url = typeof entry.dataUrl === 'string' ? entry.dataUrl : '';
    if (!MEDIA_CLIP_DATAURL_RE.test(url) || url.length > 12 * 1024 * 1024) {
      return `Offline media item "${id}" exceeds the bounded 8 MB per-track limit.`;
    }
    totalChars += url.length;
    if (totalChars > 36 * 1024 * 1024) {
      return 'Offline media clips exceed the bounded 24 MB total media limit.';
    }
    clean[id] = {
      type: typeof entry.type === 'string' ? entry.type : 'audio/mpeg',
      dataUrl: url,
      size: typeof entry.size === 'number' && Number.isFinite(entry.size) ? entry.size : url.length,
    };
  }
  return clean;
}

export function importBackup(json: string): { ok: boolean; restored: number; error?: string; profileAvatar?: string | null; lifeAudioClips?: Record<string, LifeAudioBackupClip>; subjectFileBlobs?: Record<string, SubjectFileBackupEntry>; mediaThumbs?: Record<string, string>; mediaClips?: Record<string, MediaBackupClip>; ownerName?: string; quantitative?: BackupQuantitative } {
  if (typeof json !== 'string' || json.length === 0) return { ok: false, restored: 0, error: 'The backup file is empty.' };
  if (json.length > MAX_BACKUP_CHARS) return { ok: false, restored: 0, error: 'The backup file is larger than the 80 MB safety limit.' };
  if (/"(?:__proto__|constructor|prototype)"\s*:/.test(json)) {
    return { ok: false, restored: 0, error: 'Unsafe prototype key rejected.' };
  }

  let parsed: { app?: string; schema?: number; exportedAt?: string; integrity?: string; encrypted?: boolean; profile?: { name?: string }; profileAvatar?: string | null; lifeAudioClips?: unknown; subjectFileBlobs?: unknown; mediaThumbs?: unknown; mediaClips?: unknown; quantitative?: BackupQuantitative; data?: unknown };
  try { parsed = JSON.parse(json) as typeof parsed; }
  catch { return { ok: false, restored: 0, error: 'Could not parse the file as JSON.' }; }

  if (!parsed || typeof parsed !== 'object' || parsed.app !== 'NOVA') {
    return { ok: false, restored: 0, error: brandCopy('Not a valid NOVA backup file.') };
  }
  if (parsed.encrypted) {
    return { ok: false, restored: 0, error: 'This backup is encrypted with AES-256-GCM — enter your passphrase to decrypt and authenticate it.' };
  }
  if (!parsed.data || typeof parsed.data !== 'object' || Array.isArray(parsed.data)) {
    return { ok: false, restored: 0, error: brandCopy('Not a valid NOVA backup file.') };
  }
  const schema = parsed.schema ?? 4;
  if (!Number.isInteger(schema) || schema < 1 || schema > NOVA_SCHEMA_VERSION) {
    return { ok: false, restored: 0, error: brandCopy('This backup uses an unsupported NOVA schema version.') };
  }
  if (!parsed.exportedAt || typeof parsed.integrity !== 'string' || !parsed.integrity.trim()) {
    return { ok: false, restored: 0, error: 'Integrity checksum required — backup checksum is missing.' };
  }
  const ts = Date.parse(parsed.exportedAt);
  if (Number.isNaN(ts) || ts > Date.now() + 300000) {
    return { ok: false, restored: 0, error: 'Backup timestamp is invalid or set in the future.' };
  }
  const expectedTag = computeBackupTag(schema, parsed.exportedAt, JSON.stringify(parsed.data));
  if (parsed.integrity !== expectedTag) {
    return { ok: false, restored: 0, error: 'Backup integrity checksum check failed — file was modified or corrupted.' };
  }
  if (parsed.profileAvatar !== undefined && parsed.profileAvatar !== null) {
    if (typeof parsed.profileAvatar !== 'string' || !/^data:image\/(?:png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/.test(parsed.profileAvatar) || parsed.profileAvatar.length > 512 * 1024) {
      return { ok: false, restored: 0, error: 'Invalid profile picture format inside backup.' };
    }
  }

  const dataRecord = parsed.data as Record<string, unknown>;
  const entries = Object.entries(dataRecord);
  if (entries.length === 0) return { ok: false, restored: 0, error: 'The backup contains no data to restore.' };
  if (entries.some(([key]) => !NOVA_KEY_PATTERN.test(key))) {
    return { ok: false, restored: 0, error: brandCopy('The backup contains an invalid or non-NOVA storage key.') };
  }
  if (entries.some(([key]) => BACKUP_EXCLUDED_KEYS.has(key))) {
    return { ok: false, restored: 0, error: 'Backups containing external web caches are blocked for security.' };
  }

  const validatedClips = validateLifeAudioClips(parsed.lifeAudioClips);
  if (typeof validatedClips === 'string') {
    return { ok: false, restored: 0, error: validatedClips };
  }
  const validatedFiles = validateSubjectFileBlobs(parsed.subjectFileBlobs);
  if (typeof validatedFiles === 'string') {
    return { ok: false, restored: 0, error: validatedFiles };
  }
  const validatedThumbs = validateMediaThumbs(parsed.mediaThumbs);
  if (typeof validatedThumbs === 'string') {
    return { ok: false, restored: 0, error: validatedThumbs };
  }
  const validatedMediaClips = validateMediaClips(parsed.mediaClips);
  if (typeof validatedMediaClips === 'string') {
    return { ok: false, restored: 0, error: validatedMediaClips };
  }

  const fakeCheck = validateBackupDataset(dataRecord);
  if (fakeCheck) return { ok: false, restored: 0, error: `Anti-fake-data check failed: ${fakeCheck}` };

  // Serialize every value before touching storage.
  const staged: Array<[string, string]> = [];
  try {
    for (const [key, value] of entries) {
      const raw = JSON.stringify(value);
      if (raw === undefined) return { ok: false, restored: 0, error: `The backup contains an unsupported value for ${key}.` };
      staged.push([key, raw]);
    }
  } catch {
    return { ok: false, restored: 0, error: 'The backup contains data that cannot be restored.' };
  }

  const memoryMode = lsBroken;
  const before = new Map<string, string | null>();
  try {
    for (const [key] of staged) before.set(key, memoryMode ? (mem.get(key) ?? null) : localStorage.getItem(key));
  } catch {
    return { ok: false, restored: 0, error: brandCopy('NOVA could not inspect existing storage before restoring. No data was changed.') };
  }

  const written: string[] = [];
  try {
    for (const [key, raw] of staged) {
      if (memoryMode) {
        mem.set(key, raw);
      } else {
        try {
          localStorage.setItem(key, raw);
          mem.delete(key);
          offloadedKeys.delete(key);
        } catch (writeErr) {
          if (isQuotaError(writeErr) && LARGE_DATASET_KEYS.has(key) && idbHooks.onSet && idbLifecycleState !== 'unavailable') {
            mem.set(key, raw);
            offloadedKeys.add(key);
            unverifiedOffloadKeys.add(key);
            localStorage.setItem(key, JSON.stringify({ __novaIdbOffloaded: true, verified: false, bytes: raw.length * 2, updatedAt: new Date().toISOString() }));
          } else {
            throw writeErr;
          }
        }
      }
      written.push(key);
      if (LARGE_DATASET_KEYS.has(key)) {
        try { idbHooks.onSet?.(key, dataRecord[key]); } catch { /* ignore */ }
      }
      window.dispatchEvent(new CustomEvent('nova:ls', { detail: key }));
    }
    runMigrations();
    invalidateQuotaCache();
    lastSettingsRaw = undefined;
    cachedSettingsObj = null;
    if (isPlainObj(dataRecord.nova_settings)) {
      applySettings(getSettings());
      window.dispatchEvent(new CustomEvent('nova:settings'));
    }
    const sObj = isPlainObj(dataRecord.nova_settings) ? dataRecord.nova_settings : {};
    const ownerName = typeof parsed.profile?.name === 'string'
      ? parsed.profile.name
      : typeof sObj.name === 'string'
        ? sObj.name
        : 'Student';
    return {
      ok: true,
      restored: staged.length,
      profileAvatar: parsed.profileAvatar ?? null,
      lifeAudioClips: validatedClips,
      subjectFileBlobs: validatedFiles,
      mediaThumbs: validatedThumbs,
      mediaClips: validatedMediaClips,
      ownerName,
      quantitative: parsed.quantitative ?? collectQuantitative(dataRecord, validatedClips, validatedFiles, { clips: validatedMediaClips, thumbs: validatedThumbs }),
    };
  } catch (error) {
    if (!memoryMode) markStorageBlocked(error);
    for (const key of written.reverse()) {
      try {
        const previous = before.get(key);
        if (memoryMode) {
          if (previous === null || previous === undefined) mem.delete(key);
          else mem.set(key, previous);
        } else if (previous === null || previous === undefined) {
          localStorage.removeItem(key);
          if (lsBroken) mem.delete(key);
          if (LARGE_DATASET_KEYS.has(key)) { try { idbHooks.onRemove?.(key); } catch { /* ignore */ } }
        } else {
          localStorage.setItem(key, previous);
          if (lsBroken) mem.set(key, previous);
          if (LARGE_DATASET_KEYS.has(key)) {
            try { idbHooks.onSet?.(key, JSON.parse(previous)); } catch { /* ignore */ }
          }
        }
      } catch { /* best effort: report failure rather than claiming success */ }
      window.dispatchEvent(new CustomEvent('nova:ls', { detail: key }));
    }
    const message = error instanceof Error ? error.message : 'Storage write failed';
    return { ok: false, restored: 0, error: `Restore failed and rollback was attempted: ${message}` };
  }
}

const b64Encode = (bytes: Uint8Array): string => {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
};
const b64Decode = (b64: string): Uint8Array => {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
};

async function deriveAesKey(passphrase: string, salt: Uint8Array, usage: KeyUsage[]): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const baseKey = await crypto.subtle.importKey('raw', enc.encode(passphrase), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: salt.buffer as ArrayBuffer, iterations: 120000, hash: 'SHA-256' },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    usage,
  );
}

/**
 * Exports integrity-checked JSON or AES-256-GCM passphrase-encrypted & authenticated backup.
 * Fails hard if any backup-eligible IndexedDB dataset fails hydration or pending persistence.
 */
export async function exportSecureBackupDetailed(
  passphrase?: string,
  options?: { includeSmallMedia?: boolean },
): Promise<{ content: string; quantitative: BackupQuantitative; warnings: string[] }> {
  if (idbHooks.waitForReady) await idbHooks.waitForReady();
  if (idbHooks.flushPending) {
    const flushed = await idbHooks.flushPending();
    const eligibleFailed = flushed.failed.filter(k => !BACKUP_EXCLUDED_KEYS.has(k));
    if (eligibleFailed.length > 0) {
      throw new Error(`Backup blocked: could not verify IndexedDB persistence for ${eligibleFailed.join(', ')}.`);
    }
  }
  // On-demand hydration/verification for any eligible LARGE_DATASET_KEYS before exporting
  for (const k of LARGE_DATASET_KEYS) {
    if (BACKUP_EXCLUDED_KEYS.has(k)) continue;
    let diskRaw: string | null = null;
    try { diskRaw = localStorage.getItem(k); } catch { /* restricted */ }
    const needsHydrate = failedIdbHydration.has(k) || (isIdbOffloadStub(diskRaw) && !mem.has(k));
    if (needsHydrate && idbHooks.readRaw) {
      const readRes = await idbHooks.readRaw(k);
      if (!readRes.ok || !readRes.found) {
        throw new Error(`Backup blocked: failed to hydrate "${k}" from IndexedDB (${readRes.error ?? 'missing record'}).`);
      }
      hydrateDatasetFromIdb(k, readRes.value);
    }
    validateBackupExportKey(k);
  }
  const warnings: string[] = [];
  const avatarDataUrl = profileHooks.exportAvatar ? await profileHooks.exportAvatar().catch(() => { warnings.push('Profile photo could not be read from IndexedDB.'); return null; }) : null;
  const audioRes = lifeAudioHooks.exportClips
    ? await lifeAudioHooks.exportClips().catch(() => { warnings.push('Life OS voice clips could not be read from IndexedDB.'); return { clips: {}, skippedIds: [], totalBytes: 0 }; })
    : { clips: {}, skippedIds: [], totalBytes: 0 };
  const fileRes = subjectFileHooks.exportFiles
    ? await subjectFileHooks.exportFiles().catch(() => { warnings.push('Subject PDFs/attachments could not be read from IndexedDB.'); return { files: {}, skippedIds: [], totalBytes: 0 }; })
    : { files: {}, skippedIds: [], totalBytes: 0 };
  const includeSmallMedia = options?.includeSmallMedia !== false;
  const mediaRes = mediaHooks.exportMedia
    ? await mediaHooks.exportMedia(includeSmallMedia).catch(() => { warnings.push('Media Player blobs could not be read from IndexedDB.'); return { clips: {}, thumbs: {}, skippedIds: [], totalBytes: 0 }; })
    : { clips: {}, thumbs: {}, skippedIds: [], totalBytes: 0 };

  if (audioRes.skippedIds.length > 0) {
    warnings.push(`${audioRes.skippedIds.length} oversized Life OS voice clip(s) exceeded the 12 MB total limit and were skipped.`);
  }
  if (fileRes.skippedIds.length > 0) {
    warnings.push(`${fileRes.skippedIds.length} large PDF/file(s) exceeded the 40 MB vault cap (12 MB/file) and were skipped.`);
  }
  if (mediaRes.skippedIds.length > 0) {
    warnings.push(
      includeSmallMedia
        ? `${mediaRes.skippedIds.length} large Media Player track(s) exceeded the 3 MB/track / 10 MB cap (metadata & thumbnails kept).`
        : `${mediaRes.skippedIds.length} offline Media Player file(s) excluded by lightweight media setting (metadata & thumbnails kept).`,
    );
  }

  const built = buildBackupPayload(avatarDataUrl, true, audioRes.clips, fileRes.files, {
    clips: mediaRes.clips,
    thumbs: mediaRes.thumbs,
    skippedLifeAudio: audioRes.skippedIds.length,
    skippedSubjectFiles: fileRes.skippedIds.length,
    skippedMediaClips: mediaRes.skippedIds.length,
  });
  if (built.raw.length > MAX_BACKUP_CHARS) {
    throw new Error(`Backup payload (${(built.raw.length / (1024 * 1024)).toFixed(1)} MB) exceeds the ${(MAX_BACKUP_CHARS / (1024 * 1024)).toFixed(0)} MB restore safety limit. Disable "Include offline media clips" or trim giant PDFs.`);
  }
  const pass = passphrase?.trim();
  if (!pass) return { content: built.raw, quantitative: built.quantitative, warnings };
  if (!crypto?.subtle) throw new Error('AES-256-GCM Web Crypto encryption is unavailable in this environment.');
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveAesKey(pass, salt, ['encrypt']);
  const cipherBuf = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv.buffer as ArrayBuffer }, key, new TextEncoder().encode(built.raw));
  const encrypted = JSON.stringify({
    app: 'NOVA',
    schema: NOVA_SCHEMA_VERSION,
    encrypted: true,
    alg: 'AES-256-GCM',
    exportedAt: new Date().toISOString(),
    salt: b64Encode(salt),
    iv: b64Encode(iv),
    cipher: b64Encode(new Uint8Array(cipherBuf)),
  }, null, 2);
  if (encrypted.length > Math.ceil(MAX_BACKUP_CHARS * 1.4)) {
    throw new Error('Encrypted backup exceeds the maximum safety size limit.');
  }
  return { content: encrypted, quantitative: built.quantitative, warnings };
}

export async function exportSecureBackup(passphrase?: string): Promise<string> {
  const res = await exportSecureBackupDetailed(passphrase);
  return res.content;
}

export interface BackupDiffSummary {
  newKeys: number;
  updatedKeys: number;
  unchangedKeys: number;
  xpDelta: number;
  cardsDelta: number;
  examsDelta: number;
  changedKeyNames: string[];
}

export interface BackupInspection {
  ok: boolean;
  encrypted: boolean;
  schema: number;
  exportedAt?: string;
  ownerName?: string;
  ownerBio?: string;
  themeId?: string;
  ytPlaylistsPreview?: string[];
  keyCount: number;
  hasAvatar: boolean;
  quantitative?: BackupQuantitative;
  diff?: BackupDiffSummary;
  error?: string;
}

/** Validates and previews any Checksum JSON or AES-256-GCM backup without mutating storage. */
export async function inspectBackup(json: string, passphrase?: string): Promise<BackupInspection> {
  if (typeof json !== 'string' || !json.trim()) return { ok: false, encrypted: false, schema: 0, keyCount: 0, hasAvatar: false, error: 'The backup file is empty.' };
  const maxEncodedChars = Math.ceil(MAX_BACKUP_CHARS * 1.4);
  if (json.length > maxEncodedChars) return { ok: false, encrypted: false, schema: 0, keyCount: 0, hasAvatar: false, error: 'The backup file exceeds the maximum 80 MB safety limit.' };
  let peek: { app?: string; encrypted?: boolean; schema?: number; salt?: string; iv?: string; cipher?: string };
  try { peek = JSON.parse(json) as typeof peek; }
  catch { return { ok: false, encrypted: false, schema: 0, keyCount: 0, hasAvatar: false, error: 'Could not parse the file as JSON.' }; }
  if (!peek || peek.app !== 'NOVA') return { ok: false, encrypted: false, schema: 0, keyCount: 0, hasAvatar: false, error: brandCopy('Not a valid NOVA backup file.') };
  let plainJson = json;
  if (peek.encrypted) {
    const pass = passphrase?.trim();
    if (!pass) return { ok: false, encrypted: true, schema: peek.schema ?? 4, keyCount: 0, hasAvatar: false, error: 'Enter passphrase to inspect AES-256-GCM backup.' };
    if (!crypto?.subtle) return { ok: false, encrypted: true, schema: peek.schema ?? 4, keyCount: 0, hasAvatar: false, error: 'AES-256-GCM Web Crypto unavailable.' };
    if (!peek.salt || !peek.iv || !peek.cipher) return { ok: false, encrypted: true, schema: 0, keyCount: 0, hasAvatar: false, error: 'Encrypted backup header is incomplete.' };
    try {
      const key = await deriveAesKey(pass, b64Decode(peek.salt), ['decrypt']);
      const plainBuf = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64Decode(peek.iv).buffer as ArrayBuffer }, key, b64Decode(peek.cipher).buffer as ArrayBuffer);
      plainJson = new TextDecoder().decode(plainBuf);
    } catch {
      return { ok: false, encrypted: true, schema: peek.schema ?? 4, keyCount: 0, hasAvatar: false, error: 'Wrong passphrase or tampered AES-256-GCM ciphertext.' };
    }
  }
  if (plainJson.length > MAX_BACKUP_CHARS) {
    return { ok: false, encrypted: !!peek.encrypted, schema: peek.schema ?? 4, keyCount: 0, hasAvatar: false, error: 'Backup dataset exceeds the 80 MB limit.' };
  }
  if (/"(?:__proto__|constructor|prototype)"\s*:/.test(plainJson)) {
    return { ok: false, encrypted: !!peek.encrypted, schema: 0, keyCount: 0, hasAvatar: false, error: 'Unsafe prototype key rejected.' };
  }
  let parsed: { app?: string; schema?: number; exportedAt?: string; integrity?: string; profile?: { name?: string }; profileAvatar?: string | null; lifeAudioClips?: unknown; quantitative?: BackupQuantitative; data?: Record<string, unknown> };
  try { parsed = JSON.parse(plainJson) as typeof parsed; }
  catch { return { ok: false, encrypted: !!peek.encrypted, schema: 0, keyCount: 0, hasAvatar: false, error: 'Inner backup JSON invalid.' }; }
  if (!parsed?.data || typeof parsed.data !== 'object' || Array.isArray(parsed.data)) {
    return { ok: false, encrypted: !!peek.encrypted, schema: 0, keyCount: 0, hasAvatar: false, error: 'Missing backup dataset.' };
  }
  const schema = parsed.schema ?? 4;
  if (!Number.isInteger(schema) || schema < 1 || schema > NOVA_SCHEMA_VERSION) {
    return { ok: false, encrypted: !!peek.encrypted, schema, keyCount: 0, hasAvatar: false, error: brandCopy('Unsupported NOVA schema version.') };
  }
  if (!parsed.exportedAt || typeof parsed.integrity !== 'string' || parsed.integrity !== computeBackupTag(schema, parsed.exportedAt, JSON.stringify(parsed.data))) {
    return { ok: false, encrypted: !!peek.encrypted, schema, keyCount: 0, hasAvatar: false, error: 'Backup integrity checksum verification failed.' };
  }
  const keys = Object.keys(parsed.data);
  if (keys.some(k => !NOVA_KEY_PATTERN.test(k)) || keys.some(k => BACKUP_EXCLUDED_KEYS.has(k))) {
    return { ok: false, encrypted: !!peek.encrypted, schema, keyCount: keys.length, hasAvatar: false, error: 'Backup contains disallowed or invalid keys.' };
  }
  const fakeCheck = validateBackupDataset(parsed.data);
  if (fakeCheck) return { ok: false, encrypted: !!peek.encrypted, schema, keyCount: keys.length, hasAvatar: false, error: fakeCheck };
  const validatedInspectClips = validateLifeAudioClips(parsed.lifeAudioClips);
  if (typeof validatedInspectClips === 'string') {
    return { ok: false, encrypted: !!peek.encrypted, schema, keyCount: keys.length, hasAvatar: false, error: validatedInspectClips };
  }
  const validatedInspectFiles = validateSubjectFileBlobs((parsed as { subjectFileBlobs?: unknown }).subjectFileBlobs);
  if (typeof validatedInspectFiles === 'string') {
    return { ok: false, encrypted: !!peek.encrypted, schema, keyCount: keys.length, hasAvatar: false, error: validatedInspectFiles };
  }
  const validatedInspectThumbs = validateMediaThumbs((parsed as { mediaThumbs?: unknown }).mediaThumbs);
  if (typeof validatedInspectThumbs === 'string') {
    return { ok: false, encrypted: !!peek.encrypted, schema, keyCount: keys.length, hasAvatar: false, error: validatedInspectThumbs };
  }
  const validatedInspectMediaClips = validateMediaClips((parsed as { mediaClips?: unknown }).mediaClips);
  if (typeof validatedInspectMediaClips === 'string') {
    return { ok: false, encrypted: !!peek.encrypted, schema, keyCount: keys.length, hasAvatar: false, error: validatedInspectMediaClips };
  }
  const sObj = isPlainObj(parsed.data.nova_settings) ? parsed.data.nova_settings : {};
  const ownerName = typeof parsed.profile?.name === 'string' ? parsed.profile.name : typeof sObj.name === 'string' ? sObj.name : 'Student';
  const ownerBio = typeof (parsed.profile as { bio?: unknown } | undefined)?.bio === 'string'
    ? String((parsed.profile as { bio?: string }).bio)
    : typeof sObj.bio === 'string'
      ? sObj.bio
      : undefined;
  const themeId = typeof sObj.theme === 'string' ? sObj.theme : undefined;
  const ytRaw = Array.isArray(parsed.data.nova_yt_playlists) ? parsed.data.nova_yt_playlists : [];
  const ytPlaylistsPreview = ytRaw
    .map(p => (isPlainObj(p) && typeof p.title === 'string' ? p.title : ''))
    .filter(Boolean)
    .slice(0, 6);
  const incomingQuant = parsed.quantitative ?? collectQuantitative(parsed.data, validatedInspectClips, validatedInspectFiles, { clips: validatedInspectMediaClips, thumbs: validatedInspectThumbs });
  let newKeys = 0, updatedKeys = 0, unchangedKeys = 0;
  const changedKeyNames: string[] = [];
  for (const k of keys) {
    const incomingJson = JSON.stringify(parsed.data[k]);
    const currentVal = lsGet<unknown>(k, '__NOVA_MISSING__');
    if (currentVal === '__NOVA_MISSING__') {
      newKeys++;
      changedKeyNames.push(k);
    } else if (JSON.stringify(currentVal) === incomingJson) {
      unchangedKeys++;
    } else {
      updatedKeys++;
      changedKeyNames.push(k);
    }
  }
  const curXp = Number(lsGet<unknown>('nova_xp_total', 0)) || 0;
  const curCards = Array.isArray(lsGet<unknown>('nova_srs_cards', [])) ? lsGet<unknown[]>('nova_srs_cards', []).length : 0;
  const curExams = Array.isArray(lsGet<unknown>('nova_exam_result', [])) ? lsGet<unknown[]>('nova_exam_result', []).length : 0;
  return {
    ok: true,
    encrypted: !!peek.encrypted,
    schema,
    exportedAt: parsed.exportedAt,
    ownerName,
    ownerBio,
    themeId,
    ytPlaylistsPreview,
    keyCount: keys.length,
    hasAvatar: !!parsed.profileAvatar,
    quantitative: incomingQuant,
    diff: {
      newKeys,
      updatedKeys,
      unchangedKeys,
      xpDelta: incomingQuant.xpTotal - curXp,
      cardsDelta: incomingQuant.srsCards - curCards,
      examsDelta: incomingQuant.examsLogged - curExams,
      changedKeyNames: changedKeyNames.slice(0, 12),
    },
  };
}

/** Imports integrity-checked JSON or AES-256-GCM authenticated backup with pre-restore snapshot and rollback on failure. */
export async function importSecureBackup(json: string, passphrase?: string): Promise<{ ok: boolean; restored: number; error?: string; ownerName?: string; avatarRestored?: boolean; audioRestored?: number; audioFailed?: number; missingLifeAudio?: number; filesRestored?: number; filesFailed?: number; missingSubjectFiles?: number; mediaClipsRestored?: number; mediaThumbsRestored?: number; mediaFailed?: number; quantitative?: BackupQuantitative; preRestoreSaved?: boolean; snapshotWarning?: string }> {
  if (typeof json !== 'string' || !json.trim()) return { ok: false, restored: 0, error: 'The backup file is empty.' };
  const maxEncodedChars = Math.ceil(MAX_BACKUP_CHARS * 1.4);
  if (json.length > maxEncodedChars) {
    return { ok: false, restored: 0, error: 'The backup file exceeds the maximum safety size limit before decryption.' };
  }
  let peek: { app?: string; encrypted?: boolean; salt?: string; iv?: string; cipher?: string };
  try { peek = JSON.parse(json) as typeof peek; }
  catch { return { ok: false, restored: 0, error: 'Could not parse the file as JSON.' }; }
  if (!peek || peek.app !== 'NOVA') return { ok: false, restored: 0, error: brandCopy('Not a valid NOVA backup file.') };

  let plainJson = json;
  if (peek.encrypted) {
    const pass = passphrase?.trim();
    if (!pass) return { ok: false, restored: 0, error: 'Enter the passphrase to decrypt this AES-256-GCM backup.' };
    if (!crypto?.subtle) return { ok: false, restored: 0, error: 'AES-256-GCM Web Crypto decryption is unavailable in this environment.' };
    if (!peek.salt || !peek.iv || !peek.cipher) return { ok: false, restored: 0, error: 'Encrypted backup header is incomplete.' };
    try {
      const salt = b64Decode(peek.salt);
      const iv = b64Decode(peek.iv);
      const cipher = b64Decode(peek.cipher);
      const key = await deriveAesKey(pass, salt, ['decrypt']);
      const plainBuf = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: iv.buffer as ArrayBuffer }, key, cipher.buffer as ArrayBuffer);
      plainJson = new TextDecoder().decode(plainBuf);
    } catch {
      return { ok: false, restored: 0, error: 'AES-256-GCM decryption failed — wrong passphrase or modified backup file.' };
    }
  }

  let preRestoreSaved = false;
  let snapshotWarning: string | undefined;
  try {
    const snap = await capturePreRestoreSnapshot(peek.encrypted ? 'AES-256-GCM restore' : 'Checksum JSON restore');
    preRestoreSaved = snap.durablySaved;
    if (!preRestoreSaved) {
      snapshotWarning = 'Pre-restore rollback snapshot could not be persisted durably (IndexedDB/localStorage restricted).';
    }
  } catch (err) {
    preRestoreSaved = false;
    snapshotWarning = err instanceof Error ? err.message : 'Pre-restore snapshot capture failed.';
  }

  const res = importBackup(plainJson);
  if (!res.ok) {
    return { ok: false, restored: 0, error: res.error, preRestoreSaved, snapshotWarning };
  }
  if (idbHooks.flushPending) await idbHooks.flushPending().catch(() => undefined);
  let avatarRestored = false;
  if (res.profileAvatar && profileHooks.importAvatar) {
    try {
      avatarRestored = await profileHooks.importAvatar(res.profileAvatar);
    } catch {
      if (preRestoreSaved) await rollbackLastRestore().catch(() => undefined);
      return { ok: false, restored: 0, error: 'Profile avatar restore failed — rolled back cleanly to pre-restore state.', preRestoreSaved, snapshotWarning };
    }
  } else if (!res.profileAvatar && profileHooks.restoreExactAvatar) {
    await profileHooks.restoreExactAvatar(null).catch(() => false);
  }
  let audioRestored = 0;
  let audioFailed = 0;
  if (lifeAudioHooks.importClips && res.lifeAudioClips && Object.keys(res.lifeAudioClips).length > 0) {
    const clipRes = await lifeAudioHooks.importClips(res.lifeAudioClips, false).catch(() => ({ restored: 0, failed: Object.keys(res.lifeAudioClips!).length }));
    audioRestored = clipRes.restored;
    audioFailed = clipRes.failed;
  }
  let filesRestored = 0;
  let filesFailed = 0;
  if (subjectFileHooks.importFiles && res.subjectFileBlobs && Object.keys(res.subjectFileBlobs).length > 0) {
    const fileRes = await subjectFileHooks.importFiles(res.subjectFileBlobs, false).catch(() => ({ restored: 0, failed: Object.keys(res.subjectFileBlobs!).length }));
    filesRestored = fileRes.restored;
    filesFailed = fileRes.failed;
  }
  let mediaClipsRestored = 0;
  let mediaThumbsRestored = 0;
  let mediaFailed = 0;
  const hasThumbs = !!(res.mediaThumbs && Object.keys(res.mediaThumbs).length > 0);
  const hasMediaClips = !!(res.mediaClips && Object.keys(res.mediaClips).length > 0);
  if (mediaHooks.importMedia && (hasThumbs || hasMediaClips)) {
    const mediaRes = await mediaHooks.importMedia(res.mediaThumbs ?? {}, res.mediaClips ?? {}, false).catch(() => ({
      clipsRestored: 0,
      thumbsRestored: 0,
      failed: (res.mediaThumbs ? Object.keys(res.mediaThumbs).length : 0) + (res.mediaClips ? Object.keys(res.mediaClips).length : 0),
    }));
    mediaClipsRestored = mediaRes.clipsRestored;
    mediaThumbsRestored = mediaRes.thumbsRestored;
    mediaFailed = mediaRes.failed;
  }
  const missingLifeAudio = res.quantitative?.missingLifeAudio ?? 0;
  const missingSubjectFiles = res.quantitative?.missingSubjectFiles ?? 0;
  applySettings(getSettings());
  window.dispatchEvent(new CustomEvent('nova:settings'));
  window.dispatchEvent(new CustomEvent('nova:reminder'));
  window.dispatchEvent(new CustomEvent('nova:interests'));
  if ('nova_launcher_icon_idx' in (res.quantitative ?? {}) || lsGet('nova_launcher_icon_idx', null) !== null) {
    window.dispatchEvent(new CustomEvent('nova:launcher-icon', { detail: { index: lsGet('nova_launcher_icon_idx', 0) } }));
  }
  return { ok: res.ok, restored: res.restored, error: res.error, ownerName: res.ownerName, avatarRestored, audioRestored, audioFailed, missingLifeAudio, filesRestored, filesFailed, missingSubjectFiles, mediaClipsRestored, mediaThumbsRestored, mediaFailed, quantitative: res.quantitative, preRestoreSaved, snapshotWarning };
}

export type ContentMode = 'all' | 'study' | 'tools' | 'entertainment';
export type ExamSeasonMode = 'off' | 'exams-near' | 'grinding' | 'during-exams' | 'done-results';
export type DedicatedPurposeId = 'studies' | 'entertainment' | 'research' | 'online' | 'tools' | 'mind' | 'power';
export interface PurposeStash {
  lastOpen?: unknown[];
  freq?: Record<string, number>;
  recentSearch?: string[];
}

export interface ExperimentalPrefs {
  swipeNav: boolean;           // horizontal touch swipe between tabs / back
  slideTransitions: boolean;   // left <-> right directional slide transitions
  studyWakeLock: boolean;      // keep screen awake during Study / Exam sessions
  smartWeakRadar: boolean;     // local Weak-Topic Smart Radar card on Home & Lab
  autoPersistStorage: boolean; // request browser navigator.storage.persist() on boot
  lowPowerMode?: boolean;      // lightweight Android WebView rendering mode (reduces glows/shadows)
  adaptiveHomeFeed?: boolean;  // personalize Home suggestions from module time-spent history
  batteryAwareLite?: boolean;  // auto switch to Lite rendering when battery <= 25% discharging
  readingRuler?: boolean;      // translucent focus reading ruler overlay across modules
  zenStudyChrome?: boolean;    // hide XP/streak pills in header during study focus
  dyslexiaFont?: boolean;      // relaxed letter/word spacing and generous line height across notes
  compactCards?: boolean;      // tighter card padding and vertical spacing for compact viewports
  showExamCountdownPill?: boolean; // compact header board-exam countdown badge
  showFloatingFab?: boolean;   // floating corner quick Scroll-Top + Sticky Note buttons
  quietStudyAlerts?: boolean;  // suppress soft celebratory toasts during exams & flashcards
  streakShield?: boolean;      // auto-protect streak (1 weekly freeze) before it breaks
  adaptiveTiming?: boolean;    // adapt notification timing to user's most active local hours
  novaChallenges?: boolean;    // live NOVA Engine Beat-Me multi-section challenges & alerts
  vibrantCategoryColors?: boolean; // enhanced colorful category badges & accents across hubs
  largeTouchTargets?: boolean; // comfort-sized touch targets across buttons and controls
  focusDimInactive?: boolean;  // softly dims chrome footer when revising inside study modules
  smartDailyCourseNudge?: boolean; // pins today's active Course step & streak loop on Home
  soundFx?: boolean;           // subtle offline WebAudio chimes on solve & checkpoint clears
  privacyScreenGuard?: boolean; // enables Android FLAG_SECURE screenshot & app-recents block in APK
  nativeStatusBarSync?: boolean; // syncs Android StatusBar color & icon contrast with active NOVA theme
  autoQueueWrongMcqs?: boolean; // automatically adds wrong MCQ items directly to SRS flashcards
  studyScratchpad?: boolean;   // floating rough-work sketchpad & formula pad across study screens
  focusAmbientNoise?: boolean; // synthesizes offline WebAudio brown focus noise with zero audio files
  pomodoroMicroBreak?: boolean; // 25-min study 20-20-20 eye & posture reminder while studying
  musicImmersivePlayer?: boolean; // YouTube Music-style home shelves + full Now Playing sheet
  musicQueueShelf?: boolean;      // Up Next queue inside the full Now Playing sheet
  musicArtworkGlow?: boolean;     // ambient rotating glow + animated equaliser bars behind artwork
  formulaSignColors?: boolean;    // colour-code positive (green) vs negative (rose) trig derivative signs
  studyVisualZoom?: boolean;      // enlarge button on visual formula infographics for small phones
  stickyPlayerDeck?: boolean;     // pins the live transport deck above the scrolling library
  arcadeNeonGlow?: boolean;       // neon glow, spotlight & animated tile sheen across the Arcade
  worldDeskAutoload?: boolean;    // warm world news, weather & Wikipedia feeds as the app opens
  liveEarthAutoload?: boolean;    // warm Live Earth quakes & ISS orbital telemetry on startup
  tarjumaMemoryGraphs?: boolean;  // graphical Surah memory-trick flowcharts in Tarjuma-tul-Quran
  pythonInbox?: boolean;          // learner-owned Python exercise inbox (paste or upload)
  chessPositionLab?: boolean;     // FEN / PGN position loader inside Chess
  bigStorageMode?: boolean;       // keep heavy media & study datasets inside IndexedDB only
  booksSummaryPoints?: boolean;   // render book summaries as scannable bullet points
  countryAtlasFull?: boolean;     // full 195-country atlas with capitals & flags
  novaMascot?: boolean;           // NOVA mascot face companion (mood engine + daily check-in)
  streakRescue?: boolean;         // proactive Repair Token rescue for missed streak days
  discoveryMissions?: boolean;    // daily "explore every part of NOVA" discovery missions
  soundAcrossApp?: boolean;
  autoResumeMedia?: boolean;
  celebrationBanner?: boolean;
  morphismDepth?: boolean;
  powerDeveloperTools?: boolean;
  arroxyBatchQueue?: boolean;
}

export const DEFAULT_EXPERIMENTAL: ExperimentalPrefs = {
  swipeNav: true,
  slideTransitions: true,
  studyWakeLock: false,
  smartWeakRadar: true,
  autoPersistStorage: true,
  lowPowerMode: false,
  adaptiveHomeFeed: true,
  batteryAwareLite: true,
  readingRuler: false,
  zenStudyChrome: false,
  dyslexiaFont: false,
  compactCards: false,
  showExamCountdownPill: true,
  showFloatingFab: false,
  quietStudyAlerts: false,
  streakShield: true,
  adaptiveTiming: true,
  novaChallenges: true,
  vibrantCategoryColors: true,
  largeTouchTargets: false,
  focusDimInactive: false,
  smartDailyCourseNudge: true,
  soundFx: false,
  privacyScreenGuard: false,
  nativeStatusBarSync: true,
  autoQueueWrongMcqs: false,
  studyScratchpad: false,
  focusAmbientNoise: false,
  pomodoroMicroBreak: false,
  musicImmersivePlayer: true,
  musicQueueShelf: true,
  musicArtworkGlow: true,
  formulaSignColors: true,
  studyVisualZoom: true,
  stickyPlayerDeck: true,
  arcadeNeonGlow: true,
  worldDeskAutoload: true,
  liveEarthAutoload: true,
  tarjumaMemoryGraphs: true,
  pythonInbox: true,
  chessPositionLab: true,
  bigStorageMode: true,
  booksSummaryPoints: true,
  countryAtlasFull: true,
  novaMascot: true,
  streakRescue: true,
  discoveryMissions: true,
  soundAcrossApp: true,
  autoResumeMedia: true,
  celebrationBanner: true,
  morphismDepth: true,
  powerDeveloperTools: true,
  arroxyBatchQueue: true,
};

export interface NovaSettings {
  name: string;
  theme: string;
  fontScale: number;      // 80–130
  contrast: 'normal' | 'high';
  motion: 'full' | 'reduced';
  haptics: boolean;
  focusMode: boolean;     // synced with contentMode === 'study'
  contentMode: ContentMode; // 'all' (default) | 'study' | 'tools' | 'entertainment'
  showPlayerInStudy: boolean; // show mini player controls while in Study mode
  customModes?: Partial<Record<ContentMode, string[]>>; // per-mode custom module collections
  customHomePinned?: string[]; // user-selected quick tiles on Home
  features?: string[]; // user-selected feature packs (see featureUnlock.ts), level-gated
  purposeLock?: DedicatedPurposeId | null; // dedicated single-purpose mode unlocked via vault code
  purposeStash?: PurposeStash | null;      // preserved history from stopped modules when dedicated mode is active
  experimental?: Partial<ExperimentalPrefs>;
  examDate: string;       // ISO date of board exam
  birthday?: string;      // YYYY-MM-DD personal birthday for celebration mode
  celebrationAuraAuto?: boolean; // auto-tint accent colors on special days
  examSeasonMode?: ExamSeasonMode; // lifecycle phase around exams & results
  examResultQuery?: string; // customizable web search query for result date lookup
  bio: string;
}

export const DEFAULT_SETTINGS: NovaSettings = {
  name: 'Student', theme: 'nebula', fontScale: 100, contrast: 'normal',
  motion: 'full', haptics: true, focusMode: false, contentMode: 'all', showPlayerInStudy: true,
  experimental: DEFAULT_EXPERIMENTAL, examDate: '2027-05-15', birthday: '', celebrationAuraAuto: true, examSeasonMode: 'off', bio: 'HSSC-II · FBISE ICS',
};

export function effectiveContentMode(s: Partial<NovaSettings>): ContentMode {
  if (s.contentMode === 'study' || s.contentMode === 'tools' || s.contentMode === 'entertainment' || s.contentMode === 'all') return s.contentMode;
  return s.focusMode ? 'study' : 'all';
}

export type StudioSurfaceStyle = 'default' | 'glass' | 'neumorph' | 'clay' | 'minimal';

export interface StudioPrefs {
  accent: string;
  accent2: string;
  background: string;
  surface: string;
  density: 'comfortable' | 'compact';
  radius: number;
  appTitle: string;
  surfaceStyle?: StudioSurfaceStyle;
  glassBlur?: number;
  glowStrength?: number;
}

export const APP_TITLE_MAX_LEN = 5;

export const DEFAULT_STUDIO_PREFS: StudioPrefs = {
  accent: '#8b5cf6',
  accent2: '#22d3ee',
  background: '#07090e',
  surface: '#111722',
  density: 'comfortable',
  radius: 18,
  appTitle: 'Nova',
  surfaceStyle: 'default',
  glassBlur: 18,
  glowStrength: 65,
};

const safeStudioHex = (v: unknown, fb: string): string =>
  typeof v === 'string' && /^#[0-9a-f]{3,8}$/i.test(v.trim()) ? v.trim() : fb;

function isLightHex(hex: string): boolean {
  const clean = hex.trim().replace(/^#/, '');
  const full = clean.length === 3 ? clean.replace(/(.)/g, '$1$1') : clean.slice(0, 6);
  if (!/^[0-9a-f]{6}$/i.test(full)) return false;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.56;
}

export function sanitizeStudioPrefs(raw: Partial<StudioPrefs> | null | undefined): StudioPrefs {
  const p = raw && typeof raw === 'object' ? raw : {};
  const radius = typeof p.radius === 'number' && Number.isFinite(p.radius)
    ? Math.min(30, Math.max(8, Math.round(p.radius)))
    : DEFAULT_STUDIO_PREFS.radius;
  const title = typeof p.appTitle === 'string'
    ? p.appTitle.replace(/<[^>]*>/g, '').trim().slice(0, APP_TITLE_MAX_LEN).trim()
    : '';
  const surfaceStyle: StudioSurfaceStyle = p.surfaceStyle === 'glass' || p.surfaceStyle === 'neumorph' || p.surfaceStyle === 'clay' || p.surfaceStyle === 'minimal' ? p.surfaceStyle : 'default';
  const glassBlur = typeof p.glassBlur === 'number' && Number.isFinite(p.glassBlur) ? Math.min(32, Math.max(0, Math.round(p.glassBlur))) : 18;
  const glowStrength = typeof p.glowStrength === 'number' && Number.isFinite(p.glowStrength) ? Math.min(100, Math.max(0, Math.round(p.glowStrength))) : 65;
  return {
    accent: safeStudioHex(p.accent, DEFAULT_STUDIO_PREFS.accent),
    accent2: safeStudioHex(p.accent2, DEFAULT_STUDIO_PREFS.accent2),
    background: safeStudioHex(p.background, DEFAULT_STUDIO_PREFS.background),
    surface: safeStudioHex(p.surface, DEFAULT_STUDIO_PREFS.surface),
    density: p.density === 'compact' ? 'compact' : 'comfortable',
    radius,
    appTitle: title || DEFAULT_STUDIO_PREFS.appTitle,
    surfaceStyle,
    glassBlur,
    glowStrength,
  };
}

export function getStudioPrefs(): StudioPrefs {
  return sanitizeStudioPrefs(lsGet<Partial<StudioPrefs>>('nova_studio_prefs', DEFAULT_STUDIO_PREFS));
}

export function applyStudioPrefs(prefs: StudioPrefs, themeId?: string): void {
  const d = document.documentElement;
  const clean = sanitizeStudioPrefs(prefs);
  const activeTheme = themeId ?? getSettings().theme;
  const preset = THEMES.find(t => t.id === activeTheme);
  // Let named CSS presets drive palette when Studio still holds default Nebula values.
  const usesDefaultNebulaColors =
    clean.accent.toLowerCase() === DEFAULT_STUDIO_PREFS.accent &&
    clean.accent2.toLowerCase() === DEFAULT_STUDIO_PREFS.accent2 &&
    clean.background.toLowerCase() === DEFAULT_STUDIO_PREFS.background &&
    clean.surface.toLowerCase() === DEFAULT_STUDIO_PREFS.surface;
  const effectiveBg = usesDefaultNebulaColors && preset ? preset.bg : clean.background;
  const effectiveSurface = usesDefaultNebulaColors && preset ? preset.surface : clean.surface;
  if (!usesDefaultNebulaColors || activeTheme === 'nebula') {
    d.style.setProperty('--accent', clean.accent);
    d.style.setProperty('--accent-2', clean.accent2);
  } else {
    d.style.removeProperty?.('--accent');
    d.style.removeProperty?.('--accent-2');
  }
  d.style.setProperty('--bg', effectiveBg);
  d.style.setProperty('--surface', effectiveSurface);
  d.style.setProperty('--radius', `${clean.radius}px`);
  d.style.setProperty('--glass-blur', `${clean.glassBlur ?? 18}px`);
  d.style.setProperty('--glow-alpha', String(((clean.glowStrength ?? 65) / 100).toFixed(2)));
  d.setAttribute('data-density', clean.density);
  d.setAttribute('data-surface-style', clean.surfaceStyle ?? 'default');
  const mode = isLightHex(effectiveBg) ? 'light' : 'dark';
  d.setAttribute('data-mode', mode);
  if (d.dataset) {
    d.dataset.density = clean.density;
    d.dataset.surfaceStyle = clean.surfaceStyle ?? 'default';
    d.dataset.mode = mode;
  }
  try {
    document.title = `${clean.appTitle} ✦ - Offline study super-app`;
    if (d.dataset) d.dataset.appTitle = clean.appTitle;
    const brandMeta = (selector: string, attr: 'content') => {
      const el = document.querySelector<HTMLMetaElement>(selector);
      if (!el) return;
      const current = el.getAttribute(attr) ?? '';
      if (!el.dataset.originalBrand) el.dataset.originalBrand = current;
      el.setAttribute(attr, clean.appTitle === 'NOVA' ? el.dataset.originalBrand : el.dataset.originalBrand.replace(/\bNOVA\b/g, clean.appTitle));
    };
    brandMeta('meta[name="description"]', 'content');
    brandMeta('meta[property="og:title"]', 'content');
    brandMeta('meta[name="twitter:title"]', 'content');
    const bootH1 = document.querySelector<HTMLHeadingElement>('#boot h1');
    if (bootH1) bootH1.textContent = `${clean.appTitle} ✦`;
  } catch {
    /* document.title optional in restricted environments */
  }
}

export function saveStudioPrefs(patchOrFull: Partial<StudioPrefs>): StudioPrefs {
  const clean = sanitizeStudioPrefs({ ...getStudioPrefs(), ...patchOrFull });
  lsSet('nova_studio_prefs', clean);
  applySettings(getSettings());
  try {
    const w = window as unknown as {
      NovaNative?: { setAppName?: (name: string) => void; setLauncherLabel?: (name: string) => void };
      Android?: { setAppName?: (name: string) => void };
    };
    w.NovaNative?.setAppName?.(clean.appTitle);
    w.NovaNative?.setLauncherLabel?.(clean.appTitle);
    w.Android?.setAppName?.(clean.appTitle);
  } catch { /* native label hook optional */ }
  window.dispatchEvent(new CustomEvent('nova:settings'));
  return clean;
}

export function resetStudioPrefs(): StudioPrefs {
  lsSet('nova_studio_prefs', DEFAULT_STUDIO_PREFS);
  applySettings(getSettings());
  window.dispatchEvent(new CustomEvent('nova:settings'));
  return DEFAULT_STUDIO_PREFS;
}

let lastSettingsRaw: string | null | undefined = undefined;
let cachedSettingsObj: NovaSettings | null = null;

export function getSettings(): NovaSettings {
  let rawStr: string | null = null;
  if (lsBroken || offloadedKeys.has('nova_settings')) {
    rawStr = mem.get('nova_settings') ?? null;
  } else {
    try { rawStr = localStorage.getItem('nova_settings'); } catch { rawStr = mem.get('nova_settings') ?? null; }
  }
  if (rawStr != null && rawStr === lastSettingsRaw && cachedSettingsObj) {
    return {
      ...cachedSettingsObj,
      experimental: { ...cachedSettingsObj.experimental },
    };
  }
  const raw = lsGet<Partial<NovaSettings>>('nova_settings', {});
  const merged = {
    ...DEFAULT_SETTINGS,
    ...raw,
    experimental: { ...DEFAULT_EXPERIMENTAL, ...(raw.experimental ?? {}) },
  };
  const mode = effectiveContentMode(merged);
  const resolved: NovaSettings = { ...merged, contentMode: mode, focusMode: mode === 'study' };
  lastSettingsRaw = rawStr;
  cachedSettingsObj = resolved;
  return {
    ...resolved,
    experimental: { ...resolved.experimental },
  };
}
export function saveSettings(s: NovaSettings) {
  const prev = getSettings();
  const mode = effectiveContentMode(s);
  const clean: NovaSettings = {
    ...s,
    contentMode: mode,
    focusMode: mode === 'study',
    experimental: { ...DEFAULT_EXPERIMENTAL, ...(s.experimental ?? {}) },
  };
  lsSet('nova_settings', clean);
  // Keep Studio theme colors & mode synchronized when user selects a preset palette.
  if (clean.theme !== prev.theme) {
    const preset = THEMES.find(t => t.id === clean.theme);
    if (preset) {
      const curPrefs = getStudioPrefs();
      const matchesAnyPreset =
        (curPrefs.accent.toLowerCase() === DEFAULT_STUDIO_PREFS.accent && curPrefs.accent2.toLowerCase() === DEFAULT_STUDIO_PREFS.accent2) ||
        THEMES.some(t => t.a.toLowerCase() === curPrefs.accent.toLowerCase() && t.b.toLowerCase() === curPrefs.accent2.toLowerCase());
      if (matchesAnyPreset) {
        lsSet('nova_studio_prefs', {
          ...curPrefs,
          accent: preset.a,
          accent2: preset.b,
          background: preset.bg,
          surface: preset.surface,
        });
      }
    }
  }
  applySettings(clean);
  window.dispatchEvent(new CustomEvent('nova:settings'));
}
export function applySettings(s: NovaSettings) {
  const d = document.documentElement;
  const mode = effectiveContentMode(s);
  d.setAttribute('data-theme', s.theme);
  d.setAttribute('data-motion', s.motion);
  d.setAttribute('data-contrast', s.contrast);
  d.setAttribute('data-focus', mode === 'study' ? 'academic' : 'all');
  d.setAttribute('data-content-mode', mode);
  if (s.examSeasonMode && s.examSeasonMode !== 'off') d.setAttribute('data-exam-phase', s.examSeasonMode);
  else d.removeAttribute?.('data-exam-phase');
  if (s.purposeLock) d.setAttribute('data-purpose', s.purposeLock);
  else d.removeAttribute?.('data-purpose');
  if (s.experimental?.lowPowerMode || d.getAttribute?.('data-battery-saver') === '1') d.setAttribute('data-perf', 'lite');
  else d.removeAttribute?.('data-perf');
  if (s.experimental?.zenStudyChrome) d.setAttribute('data-zen', '1');
  else d.removeAttribute?.('data-zen');
  if (s.experimental?.dyslexiaFont) d.setAttribute('data-clarity', '1');
  else d.removeAttribute?.('data-clarity');
  if (s.experimental?.compactCards) d.setAttribute('data-compact', '1');
  else d.removeAttribute?.('data-compact');
  if (s.experimental?.vibrantCategoryColors !== false) d.setAttribute('data-vibrant', '1');
  else d.removeAttribute?.('data-vibrant');
  if (s.experimental?.largeTouchTargets) d.setAttribute('data-touch', 'large');
  else d.removeAttribute?.('data-touch');
  if (s.experimental?.focusDimInactive) d.setAttribute('data-dim', '1');
  else d.removeAttribute?.('data-dim');
  if (s.experimental?.musicArtworkGlow !== false) d.setAttribute('data-eq', '1');
  else d.removeAttribute?.('data-eq');
  if (s.experimental?.formulaSignColors !== false) d.setAttribute('data-signcolors', '1');
  else d.removeAttribute?.('data-signcolors');
  if (s.experimental?.arcadeNeonGlow !== false) d.setAttribute('data-arcade', 'neon');
  else d.removeAttribute?.('data-arcade');
  if (s.experimental?.stickyPlayerDeck !== false) d.setAttribute('data-stickydeck', '1');
  else d.removeAttribute?.('data-stickydeck');
  d.style.setProperty('--font-scale', String(s.fontScale / 100));
  applyStudioPrefs(getStudioPrefs(), s.theme);
}

/** Additive, non-destructive migrations. */
export function runMigrations() {
  const v = lsGet<number>('nova_schema', 0);
  if (v < 1) {
    if (lsGet('nova_settings', null) == null) lsSet('nova_settings', DEFAULT_SETTINGS);
    if (lsGet('nova_xp_total', null) == null) lsSet('nova_xp_total', 0);
  }
  if (v < 2) {
    if (lsGet('nova_reminders', null) == null) lsSet('nova_reminders', []);
    if (lsGet('nova_health_goals', null) == null) lsSet('nova_health_goals', { pushups: 100, squats: 120, water: 56, sleep: 56, steps: 42000 });
  }
  if (v < 3) {
    if (lsGet('nova_quran_goal', null) == null) lsSet('nova_quran_goal', { pagesPerDay: 2 });
  }
  if (lsGet('nova_datesheet', null) == null) lsSet('nova_datesheet', []);
  if (lsGet('nova_exam_phase_notified', null) == null) lsSet('nova_exam_phase_notified', {});
  if (v !== NOVA_SCHEMA_VERSION) lsSet('nova_schema', NOVA_SCHEMA_VERSION);
}

export interface ThemePreset {
  id: string;
  name: string;
  mode: 'dark' | 'light';
  a: string;
  b: string;
  bg: string;
  surface: string;
}

export const THEMES: ThemePreset[] = [
  // Dark themes (10)
  { id: 'nebula', name: 'Nebula', mode: 'dark', a: '#8b5cf6', b: '#22d3ee', bg: '#07090e', surface: '#111722' },
  { id: 'liquid-dark', name: 'Liquid Glass · Dark', mode: 'dark', a: '#38bdf8', b: '#c084fc', bg: '#040814', surface: '#0c162e' },
  { id: 'neumorph-dark', name: 'Neumorph · Dark', mode: 'dark', a: '#60a5fa', b: '#34d399', bg: '#161922', surface: '#1c202c' },
  { id: 'aurora-mesh', name: 'Aurora Morph · Prism', mode: 'dark', a: '#2dd4bf', b: '#f472b6', bg: '#060a14', surface: '#0f1629' },
  { id: 'frosted-velvet', name: 'Glassmorph · Velvet', mode: 'dark', a: '#e879f9', b: '#fb7185', bg: '#0d0614', surface: '#1a0e26' },
  { id: 'cyber-holo', name: 'Holo Morph · Cyber', mode: 'dark', a: '#00f5d4', b: '#f72585', bg: '#050812', surface: '#0c1428' },
  { id: 'jungle', name: 'Jungle', mode: 'dark', a: '#22c55e', b: '#a3e635', bg: '#060d09', surface: '#0f1a14' },
  { id: 'solar', name: 'Solar', mode: 'dark', a: '#f59e0b', b: '#fb7185', bg: '#0e0807', surface: '#1a1110' },
  { id: 'glacier', name: 'Glacier', mode: 'dark', a: '#38bdf8', b: '#818cf8', bg: '#060a10', surface: '#0f1726' },
  { id: 'sakura', name: 'Sakura', mode: 'dark', a: '#f472b6', b: '#c084fc', bg: '#0d070e', surface: '#1a111d' },
  { id: 'crimson', name: 'Crimson', mode: 'dark', a: '#ef4444', b: '#f97316', bg: '#0f0707', surface: '#1c1010' },
  { id: 'midnight', name: 'Midnight', mode: 'dark', a: '#6366f1', b: '#8b9cf9', bg: '#060711', surface: '#101326' },
  { id: 'obsidian', name: 'Obsidian', mode: 'dark', a: '#10b981', b: '#2dd4bf', bg: '#050a09', surface: '#0c1715' },
  { id: 'aurora', name: 'Aurora', mode: 'dark', a: '#14b8a6', b: '#a855f7', bg: '#050910', surface: '#0f1624' },
  { id: 'cyberpunk', name: 'Cyberpunk', mode: 'dark', a: '#ec4899', b: '#06b6d4', bg: '#090611', surface: '#141024' },
  { id: 'velvet-gold', name: 'Velvet Gold', mode: 'dark', a: '#f5c451', b: '#38bdf8', bg: '#050508', surface: '#101018' },
  { id: 'royal-noir', name: 'Royal Noir', mode: 'dark', a: '#a855f7', b: '#f472b6', bg: '#06040c', surface: '#120d21' },
  { id: 'emerald-luxe', name: 'Emerald Luxe', mode: 'dark', a: '#10b981', b: '#f5c451', bg: '#040a08', surface: '#0a1814' },
  // Light themes (7)
  { id: 'liquid-light', name: 'Liquid Glass · Light', mode: 'light', a: '#0284c7', b: '#7c3aed', bg: '#dcebff', surface: '#f4f9ff' },
  { id: 'neumorph-light', name: 'Neumorph · Soft', mode: 'light', a: '#4f46e5', b: '#0ea5e9', bg: '#e6ebf4', surface: '#ecf1f9' },
  { id: 'clay-pastel', name: 'Claymorph · Cloud', mode: 'light', a: '#ec4899', b: '#8b5cf6', bg: '#fdf2f8', surface: '#ffffff' },
  { id: 'daylight', name: 'Daylight', mode: 'light', a: '#6366f1', b: '#0ea5e9', bg: '#f5f7fb', surface: '#ffffff' },
  { id: 'paper', name: 'Warm Paper', mode: 'light', a: '#d97706', b: '#ea580c', bg: '#fbf8f1', surface: '#fffdf7' },
  { id: 'mint', name: 'Mint Leaf', mode: 'light', a: '#059669', b: '#0d9488', bg: '#f1faf6', surface: '#ffffff' },
  { id: 'skyline', name: 'Skyline', mode: 'light', a: '#0284c7', b: '#2563eb', bg: '#f0f7ff', surface: '#ffffff' },
  { id: 'lavender', name: 'Lavender', mode: 'light', a: '#7c3aed', b: '#db2777', bg: '#f7f4ff', surface: '#ffffff' },
  { id: 'blossom', name: 'Blossom', mode: 'light', a: '#e11d48', b: '#9333ea', bg: '#fff5f7', surface: '#ffffff' },
  { id: 'sandstone', name: 'Sandstone', mode: 'light', a: '#b45309', b: '#0f766e', bg: '#f7f3eb', surface: '#fffcf6' },
];
