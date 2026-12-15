// Gradual IndexedDB persistence for large structured NOVA datasets
// (exam history, written practice logs, SRS decks, custom materials, etc.).
// Handles IndexedDB lifecycle events (onblocked, onversionchange, QuotaExceededError,
// unavailable/private WebViews), verifies writes before marking offload stubs verified,
// restores localStorage automatically on IDB failure, and blocks incomplete backups.
import { del, entries, get, set, type UseStore } from 'idb-keyval';
import {
  BACKUP_EXCLUDED_KEYS,
  clearIdbHydrationFailed,
  handleIdbWriteFailure,
  hydrateDatasetFromIdb,
  isIdbOffloadStub,
  LARGE_DATASET_KEYS,
  lsGet,
  markIdbHydrationFailed,
  markIdbWriteVerified,
  registerLargeDatasetKey,
  setIdbDatasetHooks,
  setIdbLifecycleStatus,
  wasTouchedBeforeIdb,
  type IdbLifecycleState,
  type PreRestoreSnapshot,
} from './storage';

const DB_NAME = 'nova_datasets_db';
const STORE_NAME = 'datasets';
const DB_VERSION = 1;
const PRERESTORE_IDB_KEY = '__nova_prerestore_snapshot';
const CHECKPOINT_IDB_KEY = '__nova_manual_checkpoint';
const IDB_OP_TIMEOUT_MS = 3500;

let dbPromise: Promise<IDBDatabase> | null = null;
let lastIdbError: string | null = null;
let lifecycleState: IdbLifecycleState = 'healthy';
let hydrated = false;
let bootPromise: Promise<void> | null = null;

interface PendingWrite {
  value: unknown;
  raw: string;
}
const pendingFlush = new Map<string, PendingWrite>();
const failedWrites = new Map<string, PendingWrite>();

interface StoredDatasetEnvelope {
  version?: number;
  value: unknown;
  updatedAt: string;
  bytes: number;
  recordCount?: number;
}

function classifyIdbError(err: unknown): { state: IdbLifecycleState; msg: string } {
  const name = (err as { name?: string } | null)?.name ?? '';
  const msg = err instanceof Error ? err.message : String(err ?? 'IndexedDB operation failed');
  if (/quota/i.test(name) || /quota|storage full|exceeded/i.test(msg)) {
    return { state: 'quota-exceeded', msg };
  }
  if (/blocked/i.test(msg)) return { state: 'blocked', msg };
  if (/security|invalidstate|not allowed|unavailable/i.test(name) || /private|disabled|unavailable/i.test(msg)) {
    return { state: 'unavailable', msg };
  }
  return { state: 'degraded', msg };
}

function setLifecycle(state: IdbLifecycleState, err?: string | null): void {
  lifecycleState = state;
  lastIdbError = err ?? null;
  setIdbLifecycleStatus(state, lastIdbError);
}

function openLifecycleDb(): Promise<IDBDatabase> {
  if (typeof indexedDB === 'undefined') {
    setLifecycle('unavailable', 'IndexedDB API is not supported in this WebView.');
    return Promise.reject(new Error('IndexedDB unavailable'));
  }
  if (dbPromise) return dbPromise;

  dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
    let settled = false;
    const timer = globalThis.setTimeout(() => {
      if (!settled) {
        settled = true;
        dbPromise = null;
        setLifecycle('blocked', 'IndexedDB open timed out or blocked.');
        reject(new Error('IndexedDB timed out (open)'));
      }
    }, IDB_OP_TIMEOUT_MS);

    let req: IDBOpenDBRequest;
    try {
      req = indexedDB.open(DB_NAME, DB_VERSION);
    } catch (err) {
      globalThis.clearTimeout(timer);
      const info = classifyIdbError(err);
      setLifecycle(info.state, info.msg);
      dbPromise = null;
      reject(err);
      return;
    }

    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };

    req.onblocked = () => {
      setLifecycle('blocked', 'IndexedDB upgrade blocked by another open tab/WebView.');
    };

    req.onerror = () => {
      globalThis.clearTimeout(timer);
      if (!settled) {
        settled = true;
        dbPromise = null;
        const info = classifyIdbError(req.error);
        setLifecycle(info.state, info.msg);
        reject(req.error ?? new Error('IndexedDB open error'));
      }
    };

    req.onsuccess = () => {
      globalThis.clearTimeout(timer);
      const db = req.result;
      db.onversionchange = () => {
        try { db.close(); } catch { /* ignore */ }
        dbPromise = null;
        setLifecycle('blocked', 'IndexedDB version changed in another context — reopening safely.');
      };
      db.onclose = () => {
        dbPromise = null;
      };
      if (lifecycleState === 'blocked' || lifecycleState === 'unavailable') {
        setLifecycle('healthy', null);
      }
      if (!settled) {
        settled = true;
        resolve(db);
      }
    };
  });

  return dbPromise;
}

const datasetStore: UseStore = <T>(txMode: IDBTransactionMode, callback: (store: IDBObjectStore) => T | PromiseLike<T>) =>
  openLifecycleDb().then(db => {
    const tx = db.transaction(STORE_NAME, txMode);
    tx.onabort = () => {
      const info = classifyIdbError(tx.error ?? new Error('Transaction aborted'));
      setLifecycle(info.state, info.msg);
    };
    return callback(tx.objectStore(STORE_NAME));
  });

function withTimeout<T>(promise: Promise<T>, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = globalThis.setTimeout(() => {
      reject(new Error(`IndexedDB timed out (${label})`));
    }, IDB_OP_TIMEOUT_MS);
    promise.then(
      val => { globalThis.clearTimeout(timer); resolve(val); },
      err => { globalThis.clearTimeout(timer); reject(err); },
    );
  });
}

function recordCountOf(val: unknown): number {
  if (val == null) return 0;
  if (Array.isArray(val)) return val.length;
  if (typeof val === 'object') return Object.keys(val as Record<string, unknown>).length;
  return 1;
}

function isUsefulDatasetValue(val: unknown): boolean {
  return recordCountOf(val) > 0;
}

/** Merges array-of-objects by `id` cleanly when edits occurred during async startup. */
function mergeBootDataset(localVal: unknown, idbVal: unknown): unknown {
  if (Array.isArray(localVal) && Array.isArray(idbVal)) {
    const byId = new Map<string, unknown>();
    const rest: unknown[] = [];
    let usesId = true;
    for (const item of idbVal) {
      if (item && typeof item === 'object' && 'id' in item && typeof (item as { id?: unknown }).id === 'string') {
        byId.set((item as { id: string }).id, item);
      } else {
        usesId = false;
        rest.push(item);
      }
    }
    if (usesId) {
      for (const item of localVal) {
        if (item && typeof item === 'object' && 'id' in item && typeof (item as { id?: unknown }).id === 'string') {
          byId.set((item as { id: string }).id, item);
        }
      }
      return [...byId.values()];
    }
    return localVal.length >= idbVal.length ? localVal : [...idbVal, ...rest].slice(0, Math.max(localVal.length, idbVal.length));
  }
  if (localVal && typeof localVal === 'object' && idbVal && typeof idbVal === 'object' && !Array.isArray(localVal) && !Array.isArray(idbVal)) {
    return { ...(idbVal as Record<string, unknown>), ...(localVal as Record<string, unknown>) };
  }
  return recordCountOf(localVal) >= recordCountOf(idbVal) ? localVal : idbVal;
}

export async function persistLargeDatasetToIdb(key: string, value: unknown): Promise<boolean> {
  if (!LARGE_DATASET_KEYS.has(key)) return true;
  let serialized: string | undefined;
  try {
    serialized = JSON.stringify(value);
  } catch {
    return false;
  }
  if (serialized === undefined) return false;

  if (typeof indexedDB === 'undefined') {
    setLifecycle('unavailable', 'IndexedDB is unavailable in this environment — keeping data in localStorage.');
    handleIdbWriteFailure(key, serialized, 'IndexedDB unavailable');
    return false;
  }

  pendingFlush.set(key, { value, raw: serialized });
  try {
    const envelope: StoredDatasetEnvelope = {
      version: 2,
      value,
      updatedAt: new Date().toISOString(),
      bytes: serialized.length * 2,
      recordCount: recordCountOf(value),
    };
    await withTimeout(set(key, envelope, datasetStore), `set:${key}`);
    pendingFlush.delete(key);
    failedWrites.delete(key);
    markIdbWriteVerified(key);
    setLifecycle('healthy', null);
    return true;
  } catch (err) {
    pendingFlush.delete(key);
    failedWrites.set(key, { value, raw: serialized });
    const info = classifyIdbError(err);
    setLifecycle(info.state, info.msg);
    // Restore localStorage immediately so no unverified offload stub stands in for real data
    handleIdbWriteFailure(key, serialized, info.msg);
    return false;
  }
}

export async function removeLargeDatasetFromIdb(key: string): Promise<void> {
  pendingFlush.delete(key);
  failedWrites.delete(key);
  clearIdbHydrationFailed(key);
  if (typeof indexedDB === 'undefined') return;
  try {
    await withTimeout(del(key, datasetStore), `del:${key}`);
  } catch {
    // ignore cleanup failures in restricted WebViews
  }
}

export async function readDatasetRawFromIdb(
  key: string,
): Promise<{ ok: boolean; found: boolean; value?: unknown; error?: string }> {
  if (typeof indexedDB === 'undefined') {
    return { ok: false, found: false, error: 'IndexedDB unavailable' };
  }
  try {
    const env = await withTimeout(get<StoredDatasetEnvelope | undefined>(key, datasetStore), `read:${key}`);
    if (!env || typeof env !== 'object' || !('value' in env)) {
      return { ok: true, found: false };
    }
    return { ok: true, found: true, value: env.value };
  } catch (err) {
    const info = classifyIdbError(err);
    setLifecycle(info.state, info.msg);
    return { ok: false, found: false, error: info.msg };
  }
}

export async function savePreRestoreSnapshotToIdb(snap: PreRestoreSnapshot): Promise<boolean> {
  if (typeof indexedDB === 'undefined') return false;
  try {
    await withTimeout(set(PRERESTORE_IDB_KEY, snap, datasetStore), 'savePreRestore');
    return true;
  } catch (err) {
    const info = classifyIdbError(err);
    setLifecycle(info.state, info.msg);
    return false;
  }
}

export async function loadPreRestoreSnapshotFromIdb(): Promise<PreRestoreSnapshot | null> {
  if (typeof indexedDB === 'undefined') return null;
  try {
    const snap = await withTimeout(get<PreRestoreSnapshot | undefined>(PRERESTORE_IDB_KEY, datasetStore), 'loadPreRestore');
    return snap && typeof snap === 'object' && snap.data ? snap : null;
  } catch {
    return null;
  }
}

export async function clearPreRestoreSnapshotFromIdb(): Promise<void> {
  if (typeof indexedDB === 'undefined') return;
  try {
    await withTimeout(del(PRERESTORE_IDB_KEY, datasetStore), 'clearPreRestore');
  } catch { /* ignore */ }
}

export async function saveManualCheckpointToIdb(snap: PreRestoreSnapshot): Promise<boolean> {
  if (typeof indexedDB === 'undefined') return false;
  try {
    await withTimeout(set(CHECKPOINT_IDB_KEY, snap, datasetStore), 'saveCheckpoint');
    return true;
  } catch (err) {
    const info = classifyIdbError(err);
    setLifecycle(info.state, info.msg);
    return false;
  }
}

export async function loadManualCheckpointFromIdb(): Promise<PreRestoreSnapshot | null> {
  if (typeof indexedDB === 'undefined') return null;
  try {
    const snap = await withTimeout(get<PreRestoreSnapshot | undefined>(CHECKPOINT_IDB_KEY, datasetStore), 'loadCheckpoint');
    return snap && typeof snap === 'object' && snap.data ? snap : null;
  } catch {
    return null;
  }
}

export interface StoragePersistenceInfo {
  supported: boolean;
  persisted: boolean;
  usageBytes?: number;
  quotaBytes?: number;
}

export async function getStoragePersistenceInfo(): Promise<StoragePersistenceInfo> {
  try {
    const sm = typeof navigator !== 'undefined' ? navigator.storage : undefined;
    if (!sm) return { supported: false, persisted: false };
    const persisted = typeof sm.persisted === 'function' ? await sm.persisted().catch(() => false) : false;
    const est = typeof sm.estimate === 'function' ? await sm.estimate().catch(() => null) : null;
    return {
      supported: typeof sm.persist === 'function',
      persisted,
      usageBytes: typeof est?.usage === 'number' ? est.usage : undefined,
      quotaBytes: typeof est?.quota === 'number' ? est.quota : undefined,
    };
  } catch {
    return { supported: false, persisted: false };
  }
}

export async function requestPersistentStorage(): Promise<boolean> {
  try {
    const sm = typeof navigator !== 'undefined' ? navigator.storage : undefined;
    if (!sm || typeof sm.persist !== 'function') return false;
    return await sm.persist();
  } catch {
    return false;
  }
}

export async function wipeIdbDatasets(): Promise<void> {
  pendingFlush.clear();
  failedWrites.clear();
  if (typeof indexedDB === 'undefined') return;
  try {
    const all = await withTimeout(entries<string, unknown>(datasetStore), 'wipeList');
    for (const [key] of all) await withTimeout(del(String(key), datasetStore), `wipe:${String(key)}`);
  } catch {
    // ignore
  }
}

export interface IdbDatasetSummary {
  keys: number;
  bytes: number;
  bootDone: boolean;
  lastError: string | null;
  state: IdbLifecycleState;
  failedWrites: number;
}

export async function getIdbDatasetSummary(): Promise<IdbDatasetSummary> {
  if (typeof indexedDB === 'undefined') {
    return { keys: 0, bytes: 0, bootDone: true, lastError: lastIdbError, state: 'unavailable', failedWrites: failedWrites.size };
  }
  try {
    const all = await withTimeout(entries<string, StoredDatasetEnvelope>(datasetStore), 'summary');
    let bytes = 0;
    let count = 0;
    for (const [k, env] of all) {
      if (String(k) === PRERESTORE_IDB_KEY || String(k) === CHECKPOINT_IDB_KEY) continue;
      count++;
      if (env && typeof env.bytes === 'number') bytes += env.bytes;
    }
    return { keys: count, bytes, bootDone: hydrated, lastError: lastIdbError, state: lifecycleState, failedWrites: failedWrites.size };
  } catch (err) {
    const info = classifyIdbError(err);
    return { keys: 0, bytes: 0, bootDone: hydrated, lastError: info.msg, state: info.state, failedWrites: failedWrites.size };
  }
}

export async function flushPendingIdbWrites(): Promise<{ flushed: number; failed: string[] }> {
  const candidates = new Map<string, PendingWrite>([...failedWrites.entries(), ...pendingFlush.entries()]);
  let flushed = 0;
  const failed: string[] = [];
  for (const [k, entry] of candidates.entries()) {
    const ok = await persistLargeDatasetToIdb(k, entry.value);
    if (ok) flushed++;
    else failed.push(k);
  }
  return { flushed, failed };
}

/** Manual & automatic recovery path: resets DB handle and retries pending/failed IndexedDB writes + hydration. */
export async function recoverIdbStorage(): Promise<{ ok: boolean; flushed: number; failed: string[]; error: string | null }> {
  dbPromise = null;
  const res = await flushPendingIdbWrites();
  for (const key of LARGE_DATASET_KEYS) {
    if (res.failed.includes(key)) continue;
    let rawStored: string | null = null;
    try { rawStored = localStorage.getItem(key); } catch { /* ignore */ }
    if (isIdbOffloadStub(rawStored)) {
      const readRes = await readDatasetRawFromIdb(key);
      if (readRes.ok && readRes.found) {
        hydrateDatasetFromIdb(key, readRes.value);
        markIdbWriteVerified(key);
      }
    }
  }
  return { ok: res.failed.length === 0 && lifecycleState === 'healthy', flushed: res.flushed, failed: res.failed, error: lastIdbError };
}

export async function waitForIdbBoot(): Promise<void> {
  if (bootPromise) await bootPromise;
}

/**
 * Registers continuous IndexedDB sync hooks, page-hide flush protection, and performs
 * safe, non-destructive boot migration/hydration across all LARGE_DATASET_KEYS.
 */
export async function initIdbDatasetLayer(): Promise<void> {
  setIdbDatasetHooks({
    onSet: (key, value) => persistLargeDatasetToIdb(key, value),
    onRemove: (key) => { void removeLargeDatasetFromIdb(key); },
    waitForReady: waitForIdbBoot,
    flushPending: flushPendingIdbWrites,
    readRaw: readDatasetRawFromIdb,
    savePreRestore: savePreRestoreSnapshotToIdb,
    loadPreRestore: loadPreRestoreSnapshotFromIdb,
    clearPreRestore: clearPreRestoreSnapshotFromIdb,
  });

  if (typeof window !== 'undefined' && !(window as unknown as { __novaIdbLifecycleBound?: boolean }).__novaIdbLifecycleBound) {
    (window as unknown as { __novaIdbLifecycleBound?: boolean }).__novaIdbLifecycleBound = true;
    window.addEventListener('pagehide', () => { void flushPendingIdbWrites(); });
    window.addEventListener('focus', () => {
      if (failedWrites.size > 0 || pendingFlush.size > 0 || lifecycleState !== 'healthy') {
        void recoverIdbStorage();
      }
    });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') void flushPendingIdbWrites();
      else if (failedWrites.size > 0 || pendingFlush.size > 0) void flushPendingIdbWrites();
    });
  }

  if (bootPromise) return bootPromise;
  if (typeof indexedDB === 'undefined') {
    setLifecycle('unavailable', 'IndexedDB API unavailable in this WebView; running in localStorage mode.');
    for (const key of LARGE_DATASET_KEYS) {
      let rawStored: string | null = null;
      try { rawStored = localStorage.getItem(key); } catch { /* ignore */ }
      if (isIdbOffloadStub(rawStored) && !BACKUP_EXCLUDED_KEYS.has(key)) {
        markIdbHydrationFailed(key, 'IndexedDB unavailable while offload placeholder exists');
      }
    }
    hydrated = true;
    return;
  }

  bootPromise = (async () => {
    try {
      // Single-transaction batch read across all persisted datasets (much faster than sequential per-key gets)
      const allEntries = await withTimeout(entries<IDBValidKey, StoredDatasetEnvelope>(datasetStore), 'boot:entries')
        .catch(() => null);
      const envByKey = new Map<string, StoredDatasetEnvelope>();
      if (allEntries) {
        for (const [k, v] of allEntries) {
          if (typeof k === 'string' && v && typeof v === 'object') envByKey.set(k, v);
        }
      }

      const allDatasetKeys = new Set<string>(LARGE_DATASET_KEYS);
      for (const idbKey of envByKey.keys()) {
        if (idbKey.startsWith('nova_')) {
          registerLargeDatasetKey(idbKey);
          allDatasetKeys.add(idbKey);
        }
      }

      for (const key of allDatasetKeys) {
        try {
          let rawStored: string | null = null;
          try { rawStored = localStorage.getItem(key); } catch { /* restricted */ }
          const localIsStub = isIdbOffloadStub(rawStored);
          const localVal = lsGet<unknown>(key, null);
          const idbEnv = envByKey.has(key)
            ? envByKey.get(key)
            : (allEntries === null ? await withTimeout(get<StoredDatasetEnvelope | undefined>(key, datasetStore), `boot:${key}`) : undefined);
          const hasLocal = !localIsStub && isUsefulDatasetValue(localVal);
          const hasIdb = !!idbEnv && 'value' in idbEnv && isUsefulDatasetValue(idbEnv.value);

          if (wasTouchedBeforeIdb(key) && hasIdb && hasLocal) {
            const merged = mergeBootDataset(localVal, idbEnv.value);
            hydrateDatasetFromIdb(key, merged);
            await persistLargeDatasetToIdb(key, merged);
          } else if (hasIdb && (!hasLocal || localIsStub)) {
            hydrateDatasetFromIdb(key, idbEnv.value);
            markIdbWriteVerified(key);
          } else if (hasLocal && !hasIdb) {
            await persistLargeDatasetToIdb(key, localVal);
          } else if (hasLocal && hasIdb) {
            const localRecords = recordCountOf(localVal);
            const idbRecords = idbEnv.recordCount ?? recordCountOf(idbEnv.value);
            const localLen = JSON.stringify(localVal)?.length ?? 0;
            const idbLen = JSON.stringify(idbEnv.value)?.length ?? 0;
            if (idbRecords > localRecords || (idbRecords === localRecords && idbLen > localLen)) {
              hydrateDatasetFromIdb(key, idbEnv.value);
            } else if (localRecords > idbRecords || localLen > idbLen) {
              await persistLargeDatasetToIdb(key, localVal);
            }
          } else if (localIsStub && !hasIdb && !BACKUP_EXCLUDED_KEYS.has(key)) {
            // Offload stub present on disk but IDB record is missing!
            markIdbHydrationFailed(key, 'Offloaded record missing from IndexedDB');
          }
          if (!(localIsStub && !hasIdb)) {
            clearIdbHydrationFailed(key);
          }
        } catch (err) {
          const info = classifyIdbError(err);
          setLifecycle(info.state, info.msg);
          if (!BACKUP_EXCLUDED_KEYS.has(key)) {
            markIdbHydrationFailed(key, info.msg);
          }
        }
      }
      hydrated = true;
    } catch (err) {
      bootPromise = null;
      throw err;
    }
  })();

  return bootPromise;
}
