import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import ts from 'typescript';

const source = readFileSync('src/lib/storage.ts', 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText;
const values = new Map([['third_party_key', 'leave-me-alone']]);
let denyWrites = false;
let denyReads = false;
let failOnKey = null;
const localStorage = {
  get length() { return values.size; },
  key(i) { return [...values.keys()][i] ?? null; },
  getItem(key) { if (denyReads) throw new Error('mock read denied'); return values.get(key) ?? null; },
  setItem(key, value) { if (denyWrites || key === failOnKey) throw new Error('mock quota exceeded'); values.set(key, String(value)); },
  removeItem(key) { values.delete(key); },
};
const events = [];
class CustomEvent { constructor(type, init = {}) { this.type = type; this.detail = init.detail; } }
const module = { exports: {} };
const context = vm.createContext({
  exports: module.exports, module, require: createRequire(import.meta.url), localStorage, CustomEvent,
  window: { dispatchEvent: event => events.push(event) },
  document: { documentElement: { setAttribute() {}, style: { setProperty() {} } } },
  crypto: globalThis.crypto, TextEncoder, TextDecoder, Uint8Array, btoa, atob,
  console, Date, JSON, Map, Set, Object, String, Number, Array, Math,
});
vm.runInContext(compiled, context, { filename: 'storage.cjs' });
const storage = context.module.exports;

storage.runMigrations();
storage.lsSet('nova_smoke', { value: 42 });
if (storage.lsGet('nova_smoke', null)?.value !== 42) throw new Error('persistent read/write failed');
const backup = storage.exportBackup();
storage.lsSet('nova_smoke', { value: 7 });
const restored = storage.importBackup(backup);
if (!restored.ok || storage.lsGet('nova_smoke', null)?.value !== 42) throw new Error('backup round-trip failed');
if (values.get('third_party_key') !== 'leave-me-alone') throw new Error('foreign storage key was changed');
if (storage.importBackup('{broken').ok) throw new Error('invalid backup was accepted');
if (storage.importBackup(JSON.stringify({ app: 'NOVA', schema: 3, data: { third_party_key: 'bad' } })).ok) throw new Error('foreign storage key was accepted');
if (storage.importBackup(JSON.stringify({ app: 'NOVA', schema: 99, data: { nova_smoke: 1 } })).ok) throw new Error('future schema was accepted');

const signBackup = (schema, data, exportedAt = new Date().toISOString()) => JSON.stringify({
  app: 'NOVA',
  schema,
  exportedAt,
  integrity: storage.computeBackupTag(schema, exportedAt, JSON.stringify(data)),
  data,
});

// Integrity-checksum JSON backups MUST be verified strictly; missing checksums MUST be rejected
if (storage.importBackup(JSON.stringify({ app: 'NOVA', schema: 4, data: { nova_smoke: 1 } })).ok) {
  throw new Error('backup without integrity checksum was accepted');
}

// A failure after the first write must roll back the earlier write.
const rollbackBackup = signBackup(4, { nova_smoke: { value: 123 }, nova_smoke_second: { value: 456 } });
failOnKey = 'nova_smoke_second';
const failedRestore = storage.importBackup(rollbackBackup);
failOnKey = null;
if (failedRestore.ok || storage.lsGet('nova_smoke', null)?.value !== 42) throw new Error('failed restore did not roll back earlier writes');

denyWrites = true;
storage.lsSet('nova_smoke', { value: 99 });
if (storage.lsGet('nova_smoke', null)?.value !== 99) throw new Error('memory fallback did not override stale persistent value');
const health = storage.storageHealth();
if (health.mode !== 'memory-fallback' || !health.lastError) throw new Error('storage health did not report fallback');
const fallbackBackup = JSON.parse(storage.exportBackup());
if (fallbackBackup.data.nova_smoke.value !== 99) throw new Error('fallback data was not included in backup');
const fallbackRestore = storage.importBackup(signBackup(4, { nova_smoke: { value: 77 } }));
if (!fallbackRestore.ok || storage.lsGet('nova_smoke', null)?.value !== 77) throw new Error('backup restore did not work in memory fallback mode');
const cleared = storage.clearCache();
if (cleared < 1 || values.get('third_party_key') !== 'leave-me-alone') throw new Error('NOVA-only clear failed or foreign key was removed');

// Security & anti-fake-data checks
storage.lsSet('nova_xp_total', 120);
storage.lsSet('nova_xp_history', { '2026-11-21': 120 });
storage.lsSet('nova_custom_material', [{ id: 'm1', title: 'User Upload' }]);
const v4Raw = storage.exportBackup();
const v4Obj = JSON.parse(v4Raw);
if ('nova_custom_material' in v4Obj.data) {
  if (!Array.isArray(v4Obj.data.nova_custom_material) || v4Obj.data.nova_custom_material[0]?.id !== 'm1') {
    throw new Error('User-authored custom material was not exported losslessly');
  }
} else {
  throw new Error('User-authored custom material missing from complete backup');
}
if (!v4Obj.integrity) throw new Error('Missing integrity checksum in v4 backup');
if (!v4Obj.profile?.name || !v4Obj.quantitative) throw new Error('Missing profile name or quantitative data in backup');
const tampered = JSON.parse(v4Raw);
tampered.data.nova_xp_total = 99999;
if (storage.importBackup(JSON.stringify(tampered)).ok) throw new Error('Tampered XP in v4 backup was accepted');
if (!storage.importBackup(signBackup(4, { nova_custom_material: [] })).ok) {
  throw new Error('Valid custom-material backup was rejected');
}
if (storage.importBackup(signBackup(4, { nova_custom_material: [{ id: 'm2' }] })).ok) {
  throw new Error('Malformed custom material entry was accepted');
}
if (storage.importBackup(signBackup(4, { nova_custom_material: [{ id: 'm3', title: 'ok', definition: { nested: true } }] })).ok) {
  throw new Error('Non-string custom material field was accepted');
}
if (storage.importBackup(signBackup(4, { nova_custom_material: [{ id: 'm4', title: 'ok', explanation: 'x'.repeat(20001) }] })).ok) {
  throw new Error('Oversized custom material field was accepted');
}
if (storage.importBackup(signBackup(4, { nova_xp_total: 50000, nova_xp_history: { '2026-11-21': 50 } })).ok) {
  throw new Error('Fake inflated XP was accepted');
}

// Configurable hourly sync config validation and backup round-trip
const validHourly = {
  enabled: true,
  intervalMinutes: 30,
  wifiOnly: true,
  sources: { weather: false, news: true, wiki: true },
  lastSyncAt: '2026-12-22T10:00:00.000Z',
  nextSyncAt: '2026-12-22T10:30:00.000Z',
  lastStatus: 'partial',
  lastSummary: 'Updated news · wiki (hourly)',
  lastSource: 'in-app',
  sourceResults: {
    weather: { status: 'skipped', at: '2026-12-22T10:00:00.000Z', detail: 'Paused in sync settings' },
    news: { status: 'ok', at: '2026-12-22T10:00:00.000Z', detail: '12 headlines updated' },
    wiki: { status: 'error', at: '2026-12-22T10:00:00.000Z', detail: 'Wiki HTTP 503' },
  },
};
const restoredHourly = storage.importBackup(signBackup(4, { nova_hourly_sync: validHourly }));
if (!restoredHourly.ok) throw new Error(`Valid hourly sync config was rejected: ${restoredHourly.error}`);
const hourlyRoundTrip = storage.lsGet('nova_hourly_sync', null);
if (hourlyRoundTrip?.intervalMinutes !== 30 || hourlyRoundTrip?.wifiOnly !== true
  || hourlyRoundTrip?.sources?.weather !== false || hourlyRoundTrip?.sourceResults?.wiki?.status !== 'error') {
  throw new Error('Hourly sync config did not round-trip losslessly');
}
for (const badHourly of [
  { intervalMinutes: 5 },
  { intervalMinutes: 60, wifiOnly: 'yes' },
  { intervalMinutes: 60, sources: { weather: 1 } },
  { intervalMinutes: 60, lastStatus: 'exploded' },
  { intervalMinutes: 60, lastSource: 'unknown' },
  { intervalMinutes: 60, sourceResults: { news: { status: 'broken' } } },
]) {
  if (storage.importBackup(signBackup(4, { nova_hourly_sync: badHourly })).ok) {
    throw new Error(`Invalid hourly sync config was accepted: ${JSON.stringify(badHourly)}`);
  }
}

// Passphrase AES-256-GCM encrypted backup round-trip
storage.lsSet('nova_media_meta', [{ id: 'vid1', name: 'Uploaded clip' }]);
const enc = await storage.exportSecureBackup('NovaPass#1149');
const encObj = JSON.parse(enc);
if (!encObj.encrypted || encObj.alg !== 'AES-256-GCM') throw new Error('Encrypted backup header invalid');
if ((await storage.importSecureBackup(enc, 'WrongPass')).ok) throw new Error('Wrong passphrase decrypted backup');
if ((await storage.importSecureBackup(enc, '')).ok) throw new Error('Empty passphrase accepted encrypted backup');
const decRes = await storage.importSecureBackup(enc, 'NovaPass#1149');
if (!decRes.ok) throw new Error(`Encrypted round-trip failed: ${decRes.error}`);

// Pre-restore snapshot & rollback check (persistent storage active)
denyWrites = false;
storage.lsSet('nova_xp_total', 350);
storage.lsSet('nova_xp_history', { '2026-11-22': 350 });
const incomingSigned = signBackup(4, { nova_xp_total: 40, nova_xp_history: { '2026-11-22': 40 } });
const snapRes = await storage.importSecureBackup(incomingSigned);
if (!snapRes.ok || !snapRes.preRestoreSaved || storage.lsGet('nova_xp_total', 0) !== 40) {
  throw new Error('Secure restore did not save pre-restore snapshot');
}
const rb = await storage.rollbackLastRestore();
if (!rb.ok || storage.lsGet('nova_xp_total', 0) !== 350) {
  throw new Error(`Pre-restore rollback failed: ${rb.error}`);
}

// Storage quota telemetry, Tools mode & showPlayerInStudy settings check
const quota = storage.storageQuotaStatus();
if (typeof quota.usedBytes !== 'number' || quota.budgetBytes !== 5 * 1024 * 1024 || !['ok', 'warn', 'critical'].includes(quota.level)) {
  throw new Error('storageQuotaStatus returned invalid telemetry');
}
storage.saveSettings({ ...storage.getSettings(), contentMode: 'tools', showPlayerInStudy: false });
if (storage.getSettings().contentMode !== 'tools' || storage.getSettings().showPlayerInStudy !== false) {
  throw new Error('tools contentMode or showPlayerInStudy toggle did not persist');
}
storage.saveSettings({ ...storage.getSettings(), contentMode: 'study', focusMode: true, showPlayerInStudy: true });
if (storage.getSettings().contentMode !== 'study' || storage.getSettings().focusMode !== true) throw new Error('study contentMode did not persist');
storage.saveSettings({ ...storage.getSettings(), contentMode: 'entertainment' });

// Centralized StudioPrefs checks (accent, surface, radius clamping, density, editable 1-5 char default "Nova" app name)
if (storage.DEFAULT_STUDIO_PREFS.appTitle !== 'Nova') throw new Error('DEFAULT_STUDIO_PREFS.appTitle must be Nova');
if (storage.getStudioPrefs().appTitle !== 'Nova') throw new Error('Fresh getStudioPrefs().appTitle must be Nova');
const savedStudio = storage.saveStudioPrefs({ accent: '#10b981', radius: 99, density: 'compact', appTitle: 'SAMI' });
if (savedStudio.radius !== 30 || savedStudio.density !== 'compact' || savedStudio.accent !== '#10b981') {
  throw new Error('StudioPrefs sanitization or persistence failed');
}
if (storage.getStudioPrefs().appTitle !== 'SAMI') throw new Error('getStudioPrefs did not return persisted title');
if (!String(context.document.title).startsWith('SAMI ')) throw new Error('saveStudioPrefs did not sync document.title with appTitle');
const cappedStudio = storage.saveStudioPrefs({ appTitle: 'TOOOBIG' });
if (cappedStudio.appTitle.length > 5) throw new Error('appTitle exceeded 1-5 char limit');
storage.resetStudioPrefs();
if (storage.getStudioPrefs().radius !== 18 || storage.getStudioPrefs().density !== 'comfortable' || storage.getStudioPrefs().appTitle !== 'Nova') {
  throw new Error('resetStudioPrefs did not restore defaults');
}
if (!String(context.document.title).startsWith('Nova ')) throw new Error('resetStudioPrefs did not restore document.title default Nova');
if (storage.getStudioPrefs().appTitle === '') throw new Error('Blank app name was not sanitized back to default Nova');
const blankStudio = storage.saveStudioPrefs({ appTitle: '   ' });
if (blankStudio.appTitle !== 'Nova') throw new Error('Blank app name was not sanitized back to default Nova');

// Light & Dark theme preset sync checks (10 dark + 7 light themes)
const attrs = {};
context.document.documentElement.setAttribute = (k, v) => { attrs[k] = v; };
storage.saveSettings({ ...storage.getSettings(), theme: 'daylight' });
if (attrs['data-mode'] !== 'light' || storage.getStudioPrefs().background.toLowerCase() !== '#f5f7fb') {
  throw new Error('Light theme daylight did not sync data-mode or light background');
}
storage.saveSettings({ ...storage.getSettings(), theme: 'obsidian' });
if (attrs['data-mode'] !== 'dark' || storage.getStudioPrefs().background.toLowerCase() !== '#050a09') {
  throw new Error('Dark theme obsidian did not restore dark data-mode or dark background');
}
storage.saveSettings({ ...storage.getSettings(), theme: 'nebula' });

// IndexedDB dataset hydration & offload stub safety checks
storage.hydrateDatasetFromIdb('nova_exam_result', [{ id: 'ex-1', subject: 'Physics', pct: 88 }]);
const hydrated = storage.lsGet('nova_exam_result', []);
if (!Array.isArray(hydrated) || hydrated[0]?.id !== 'ex-1') {
  throw new Error('hydrateDatasetFromIdb did not expose value to synchronous lsGet');
}
const offBackup = JSON.parse(storage.exportBackup());
if (!Array.isArray(offBackup.data.nova_exam_result) || offBackup.data.nova_exam_result[0]?.pct !== 88) {
  throw new Error('exportBackup missed hydrated IndexedDB dataset');
}
if (storage.getSettings().contentMode !== 'entertainment' || storage.getSettings().focusMode !== false) throw new Error('entertainment contentMode did not persist');

// Fix 1 & Fix 2 regression checks: IDB write failure fallback + blocking incomplete backup exports
denyWrites = false;
storage.setIdbDatasetHooks({
  onSet: () => Promise.reject(new Error('Mock QuotaExceededError')),
  waitForReady: () => Promise.resolve(),
  flushPending: async () => ({ flushed: 0, failed: ['nova_study_tasks'] }),
  readRaw: async () => ({ ok: false, found: false, error: 'IDB read failed' }),
});
const bigTasks = Array.from({ length: 420 }, (_, i) => ({ id: `t-${i}`, title: `Task ${i} `.repeat(8), done: false }));
storage.lsSet('nova_study_tasks', bigTasks);
await new Promise(r => setTimeout(r, 20));
if (storage.isIdbOffloadStub(localStorage.getItem('nova_study_tasks'))) {
  throw new Error('Failed IDB write left orphan offload stub in localStorage instead of restoring real data');
}
if (!storage.getStorageSafetyStatus().failedWriteKeys.some(x => x.key === 'nova_study_tasks')) {
  throw new Error('Failed IDB write was not recorded in failed-write queue');
}
// Recover IndexedDB -> verify failed write queue clears cleanly
storage.markIdbWriteVerified('nova_study_tasks');
storage.clearIdbHydrationFailed('nova_exam_result');
if (storage.getStorageSafetyStatus().failedWriteKeys.length !== 0) {
  throw new Error('Failed IDB write queue did not clear after recovery verification');
}

// Block incomplete backup export if an offload stub fails IDB hydration
values.set('nova_exam_result', JSON.stringify({ __novaIdbOffloaded: true, verified: false, bytes: 1200 }));
storage.setIdbDatasetHooks({
  onSet: () => Promise.resolve(true),
  waitForReady: () => Promise.resolve(),
  flushPending: async () => ({ flushed: 0, failed: [] }),
  readRaw: async () => ({ ok: false, found: false, error: 'IDB read failed' }),
});
storage.markIdbHydrationFailed('nova_exam_result', 'Mock IDB open failure');
let blockedIncomplete = false;
try {
  await storage.exportSecureBackup();
} catch (err) {
  blockedIncomplete = /Backup blocked/i.test(String(err?.message ?? err ?? ''));
}
if (!blockedIncomplete) {
  throw new Error('exportSecureBackup did not fail hard on unhydrated/failed IndexedDB dataset');
}

// Recover IDB hydration -> exportSecureBackup() succeeds once clean
storage.hydrateDatasetFromIdb('nova_exam_result', [{ id: 'ex-rec', subject: 'CS', pct: 95 }]);
const recoveredBackup = await storage.exportSecureBackup();
if (!JSON.parse(recoveredBackup).data.nova_exam_result?.[0]?.id) {
  throw new Error('Recovered dataset was not included in exportSecureBackup');
}

// Backup schema migration tests (v1, v2, v3, v11.49 -> migrated cleanly to v4)
for (const legacySchema of [1, 2, 3]) {
  const legacyPayload = signBackup(legacySchema, { nova_xp_total: 25, nova_xp_history: { '2026-11-22': 25 }, nova_smoke: { migratedFrom: legacySchema } });
  const migRes = storage.importBackup(legacyPayload);
  if (!migRes.ok || storage.lsGet('nova_schema', 0) !== 4 || storage.lsGet('nova_smoke', null)?.migratedFrom !== legacySchema) {
    throw new Error(`Legacy schema v${legacySchema} backup migration to v4 failed`);
  }
}

// Corrupted, prototype-polluting, invalid-avatar, tampered AES & malformed oversized backup imports MUST reject safely
// (the 80 MB backup ceiling itself is covered by the pre-read file size check below)
const preGuardXp = storage.lsGet('nova_xp_total', 0);
const oversizedBackup = 'a'.repeat(10 * 1024 * 1024 + 64);
if (storage.importBackup(oversizedBackup).ok) throw new Error('Oversized >10 MB backup was accepted');
if (storage.importBackup('{"app":"NOVA","schema":4,"__proto__":{"polluted":true}}').ok) throw new Error('Prototype pollution payload was accepted');
if (storage.importBackup(JSON.stringify({ app: 'NOVA', schema: 4, exportedAt: new Date().toISOString(), integrity: 'deadbeef', data: { nova_xp_total: 1 } })).ok) {
  throw new Error('Corrupted checksum was accepted');
}
const badAvatarBackup = JSON.parse(signBackup(4, { nova_xp_total: 10 }));
badAvatarBackup.profileAvatar = 'data:image/svg+xml;base64,PHN2Zz4=';
if (storage.importBackup(JSON.stringify(badAvatarBackup)).ok) throw new Error('Disallowed SVG profileAvatar was accepted');
const hugeAvatarBackup = JSON.parse(signBackup(4, { nova_xp_total: 10 }));
hugeAvatarBackup.profileAvatar = 'data:image/png;base64,' + 'A'.repeat(600 * 1024);
if (storage.importBackup(JSON.stringify(hugeAvatarBackup)).ok) throw new Error('Oversized >512 KB profileAvatar was accepted');
const tamperedAes = JSON.parse(enc);
tamperedAes.cipher = 'AAAA' + tamperedAes.cipher.slice(4);
if ((await storage.importSecureBackup(JSON.stringify(tamperedAes), 'NovaPass#1149')).ok) {
  throw new Error('Tampered AES-256-GCM ciphertext decrypted cleanly?!');
}
if (storage.lsGet('nova_xp_total', 0) !== preGuardXp) {
  throw new Error('Rejected corrupted/oversized imports mutated existing XP storage');
}

// Experimental flags, backup inspection + diff, quota-safe IDB restore offload & null-avatar sync checks
storage.saveSettings({
  ...storage.getSettings(),
  experimental: {
    swipeNav: true,
    slideTransitions: true,
    studyWakeLock: true,
    smartWeakRadar: true,
    autoPersistStorage: true,
    adaptiveHomeFeed: true,
    batteryAwareLite: true,
    readingRuler: true,
    zenStudyChrome: true,
    dyslexiaFont: true,
    compactCards: true,
    showExamCountdownPill: true,
    showFloatingFab: true,
    quietStudyAlerts: true,
  },
});
if (storage.getSettings().experimental?.studyWakeLock !== true || storage.getSettings().experimental?.zenStudyChrome !== true || storage.getSettings().experimental?.adaptiveHomeFeed !== true || storage.getSettings().experimental?.dyslexiaFont !== true || storage.getSettings().experimental?.quietStudyAlerts !== true) {
  throw new Error('Experimental flags did not persist in NovaSettings');
}
if (storage.importBackup(signBackup(4, { nova_settings: { experimental: { swipeNav: 'invalid' } } })).ok) {
  throw new Error('Invalid experimental flag type was accepted in backup');
}
if (storage.importBackup(signBackup(4, { nova_weather_unit: 'kelvin' })).ok) {
  throw new Error('Invalid weather unit preference was accepted in backup');
}
const savedHeadlineRestore = storage.importBackup(signBackup(4, {
  nova_weather_unit: 'f',
  nova_world_saved_news: [{
    title: 'Saved headline round-trip', url: 'https://example.com/saved', source: 'Test Wire',
    country: 'Pakistan', publishedAt: new Date().toISOString(), savedAt: new Date().toISOString(),
    excerpt: 'Short plain-text excerpt for offline read-later.',
  }],
}));
if (!savedHeadlineRestore.ok || storage.lsGet('nova_weather_unit', '') !== 'f' || storage.lsGet('nova_world_saved_news', []).length !== 1 || storage.lsGet('nova_world_saved_news', [])[0].excerpt !== 'Short plain-text excerpt for offline read-later.') {
  throw new Error(`Saved headlines / weather unit backup round-trip failed: ${JSON.stringify(savedHeadlineRestore)}`);
}
const legacySavedHeadlineRestore = storage.importBackup(signBackup(4, {
  nova_world_saved_news: [{
    title: 'Legacy saved headline without excerpt', url: 'https://example.com/legacy', source: 'Old Wire', savedAt: new Date().toISOString(),
  }],
}));
if (!legacySavedHeadlineRestore.ok || storage.lsGet('nova_world_saved_news', []).length !== 1 || storage.lsGet('nova_world_saved_news', [])[0]?.excerpt !== undefined) {
  throw new Error(`Legacy saved headline without excerpt was rejected: ${JSON.stringify(legacySavedHeadlineRestore)}`);
}
if (storage.importBackup(signBackup(4, { nova_world_saved_news: [{ title: 'Bad link', url: 'javascript:alert(1)' }] })).ok) {
  throw new Error('Non-http saved headline URL was accepted in backup');
}
if (storage.importBackup(signBackup(4, { nova_world_saved_news: [{ title: 'Bad excerpt type', url: 'https://example.com/a', excerpt: 42 }] })).ok) {
  throw new Error('Non-string saved headline excerpt was accepted in backup');
}
if (storage.importBackup(signBackup(4, { nova_world_saved_news: [{ title: 'Oversized excerpt', url: 'https://example.com/a', excerpt: 'x'.repeat(321) }] })).ok) {
  throw new Error('Oversized saved headline excerpt was accepted in backup');
}

// Round-trip & inspectBackup diff for new keys (nova_usage_history, nova_event_triggers, nova_media_positions)
storage.lsSet('nova_usage_history', { pythonlab: { seconds: 120, visits: 2, lastVisited: Date.now() } });
storage.lsSet('nova_event_triggers', [{ id: 'ev-bat-26', enabled: true }]);
storage.lsSet('nova_media_positions', { 'track-1': 42 });
storage.lsSet('nova_xp_total', 350);
const diffBackup = signBackup(4, {
  nova_xp_total: 500,
  nova_usage_history: { pythonlab: { seconds: 240, visits: 4, lastVisited: Date.now() } },
  nova_event_triggers: [{ id: 'ev-bat-26', enabled: true }],
  nova_media_positions: { 'track-1': 42 },
  nova_vfs: { '/notes.txt': 'hello world' },
  nova_streak_shield: { freezesUsed: 1, protectedDays: ['2026-11-20'] },
  nova_interest_profile: { enabled: true, askedOnboarding: true, seeded: ['computing'], scores: { computing: 12 }, keywords: ['python'], updatedAt: new Date().toISOString() },
  nova_study_notes: { note1: 'new note from backup' },
});
const diffInspection = await storage.inspectBackup(diffBackup);
if (!diffInspection.ok || !diffInspection.diff || diffInspection.diff.newKeys < 1 || diffInspection.diff.updatedKeys < 2 || diffInspection.diff.xpDelta !== 150) {
  throw new Error(`inspectBackup diff mismatch: ${JSON.stringify(diffInspection)}`);
}
const fullBackupRestore = await storage.importSecureBackup(diffBackup);
if (!fullBackupRestore.ok || storage.lsGet('nova_vfs', {})['/notes.txt'] !== 'hello world' || storage.lsGet('nova_streak_shield', {}).freezesUsed !== 1) {
  throw new Error(`Lossless backup failed to restore nova_vfs / nova_streak_shield: ${JSON.stringify(fullBackupRestore)}`);
}

const cleanInspection = await storage.inspectBackup(enc, 'NovaPass#1149');
if (!cleanInspection.ok || !cleanInspection.encrypted || cleanInspection.keyCount < 1 || !cleanInspection.diff) {
  throw new Error(`inspectBackup failed on valid AES-256-GCM backup: ${cleanInspection.error}`);
}
if ((await storage.inspectBackup(enc, 'WrongPass')).ok) {
  throw new Error('inspectBackup decrypted with wrong passphrase');
}

// QuotaExceededError on LARGE_DATASET_KEYS during importBackup falls back cleanly to IDB offload
const quotaPayload = signBackup(4, {
  nova_xp_total: 100,
  nova_xp_history: { '2026-11-22': 100 },
  nova_exam_result: Array.from({ length: 120 }, (_, i) => ({ id: `q-${i}`, subject: 'cs', pct: 85 })),
});
storage.setIdbDatasetHooks({
  onSet: () => Promise.resolve(true),
  waitForReady: () => Promise.resolve(),
  flushPending: async () => ({ flushed: 1, failed: [] }),
  readRaw: async () => ({ ok: true, found: true, value: [{ id: 'recovered', subject: 'cs', pct: 90 }] }),
});
failOnKey = 'nova_exam_result';
const origSetItem = localStorage.setItem;
localStorage.setItem = (key, val) => {
  if (key === failOnKey && !String(val).includes('__novaIdbOffloaded')) throw new Error('QuotaExceededError: mock storage full');
  return origSetItem(key, val);
};
const offloadRestoreRes = storage.importBackup(quotaPayload);
localStorage.setItem = origSetItem;
failOnKey = null;
if (!offloadRestoreRes.ok || !storage.isIdbOffloadStub(localStorage.getItem('nova_exam_result'))) {
  throw new Error(`Quota-safe IDB offload restore failed: ${offloadRestoreRes.error}`);
}

// Avatar exact clearing when restoring a backup without profileAvatar
let avatarClearedToNull = false;
storage.setProfileBackupHooks({
  exportAvatar: async () => 'data:image/png;base64,AAAA',
  importAvatar: async () => true,
  restoreExactAvatar: async (v) => { if (v === null) avatarClearedToNull = true; return true; },
});
const noAvatarBackup = signBackup(4, { nova_xp_total: 50, nova_xp_history: { '2026-11-22': 50 } });
await storage.importSecureBackup(noAvatarBackup);
if (!avatarClearedToNull) {
  throw new Error('importSecureBackup did not clear previous avatar when restoring initials-only backup');
}

// Pre-read file size enforcement (must NOT call file.text() when oversized)
let oversizedTextCalled = false;
const oversizedFileCheck = await storage.readBackupFileSafe({
  size: Math.ceil(80 * 1024 * 1024 * 1.4) + 1024,
  text: async () => { oversizedTextCalled = true; return ''; },
});
if (oversizedFileCheck.ok || oversizedTextCalled) {
  throw new Error('readBackupFileSafe read an oversized file into memory before checking size limit');
}

// Pre-restore snapshot honesty: IDB failure must set preRestoreSaved = false cleanly
storage.setIdbDatasetHooks({
  onSet: () => Promise.resolve(true),
  waitForReady: () => Promise.resolve(),
  flushPending: async () => ({ flushed: 0, failed: [] }),
  readRaw: async () => ({ ok: true, found: true, value: [] }),
  savePreRestore: async () => false,
});
const dishonestCheck = await storage.importSecureBackup(noAvatarBackup);
if (!dishonestCheck.ok || dishonestCheck.preRestoreSaved !== false || !dishonestCheck.snapshotWarning) {
  throw new Error(`Expected preRestoreSaved=false when savePreRestore failed: ${JSON.stringify(dishonestCheck)}`);
}

// Life OS audio backup completeness + orphaned note warning check
let importedClipsCount = 0;
storage.setIdbDatasetHooks({
  onSet: () => Promise.resolve(true),
  waitForReady: () => Promise.resolve(),
  flushPending: async () => ({ flushed: 0, failed: [] }),
  readRaw: async () => ({ ok: true, found: true, value: [] }),
  savePreRestore: async () => true,
});
storage.setLifeAudioBackupHooks({
  exportClips: async () => ({
    clips: { clip1: { type: 'audio/webm', dataUrl: 'data:audio/webm;base64,GkXf', size: 4 } },
    skippedIds: [],
    totalBytes: 4,
  }),
  importClips: async (clips) => {
    importedClipsCount = Object.keys(clips).length;
    return { restored: importedClipsCount, failed: 0 };
  },
});
storage.lsSet('nova_life_os_v1', { goals: [], projects: [], routines: [], checks: {}, reflections: {}, notes: [{ id: 'n1', title: 'Voice', body: '', occasion: 'Other Days', date: '2026-11-27', audioId: 'clip1', createdAt: '2026-11-27T00:00:00Z' }] });
const withAudioRaw = await storage.exportSecureBackup();
const withAudioObj = JSON.parse(withAudioRaw);
if (!withAudioObj.lifeAudioClips?.clip1 || withAudioObj.quantitative?.lifeAudioClips !== 1 || withAudioObj.quantitative?.missingLifeAudio !== 0) {
  throw new Error(`Life OS audio clips missing from exported backup: ${JSON.stringify(withAudioObj.quantitative)}`);
}
const audioRestoreRes = await storage.importSecureBackup(withAudioRaw);
if (!audioRestoreRes.ok || audioRestoreRes.audioRestored !== 1 || importedClipsCount !== 1 || !audioRestoreRes.preRestoreSaved) {
  throw new Error(`Life OS audio restore verification failed: ${JSON.stringify(audioRestoreRes)}`);
}

// Expanded backup completeness: Reader library + Subject File metadata & PDF/DOCX blobs
let importedSubjectFilesCount = 0;
storage.setSubjectFileBackupHooks({
  exportFiles: async () => ({
    files: { sf1: { type: 'application/pdf', dataUrl: 'data:application/pdf;base64,JVBERi0xLjQ=', size: 8 } },
    skippedIds: [],
    totalBytes: 8,
  }),
  importFiles: async (files) => {
    importedSubjectFilesCount = Object.keys(files).length;
    return { restored: importedSubjectFilesCount, failed: 0 };
  },
});
storage.lsSet('nova_reader_lib', [{ id: 'doc1', title: 'Physics Chapter 12' }]);
storage.lsSet('nova_subject_files', [{ id: 'sf1', subjectId: 'physics', heading: 'Ch 12 Notes', fileName: 'ch12.pdf', ext: 'pdf', mime: 'application/pdf', size: 8, addedAt: '2026-11-27T00:00:00Z' }]);
const withSubRaw = await storage.exportSecureBackup();
const withSubObj = JSON.parse(withSubRaw);
if (!withSubObj.subjectFileBlobs?.sf1 || !withSubObj.data?.nova_reader_lib || !withSubObj.data?.nova_subject_files || withSubObj.quantitative?.subjectFileBlobs !== 1) {
  throw new Error(`Expanded subject/reader backup data missing: ${JSON.stringify(withSubObj.quantitative)}`);
}
const subRestoreRes = await storage.importSecureBackup(withSubRaw);
if (!subRestoreRes.ok || subRestoreRes.filesRestored !== 1 || importedSubjectFilesCount !== 1 || storage.lsGet('nova_reader_lib', []).length !== 1) {
  throw new Error(`Expanded subject/reader backup restore failed: ${JSON.stringify(subRestoreRes)}`);
}

// Profile user name, YouTube custom playlists, date sheet, stickies, reminders, and VFS backup round-trip
storage.saveSettings({ ...storage.getSettings(), name: 'Sami Khan', bio: 'HSSC-II ICS · Topper', theme: 'aurora' });
storage.lsSet('nova_yt_playlists', [{ id: 'PLcustomFocus01', title: 'Sami Focus Mix', vibe: 'Custom', url: 'https://music.youtube.com/playlist?list=PLcustomFocus01', custom: true }]);
storage.lsSet('nova_datesheet', [{ id: 'ds1', subject: 'Physics', date: '2027-05-18' }]);
storage.lsSet('nova_stickies', [{ id: 'st1', text: 'Revise integration' }]);
storage.lsSet('nova_vfs', { '/home/student/goals.txt': { type: 'file', content: 'Study well' } });
const fullUserRaw = await storage.exportSecureBackup();
const fullUserInsp = await storage.inspectBackup(fullUserRaw);
if (!fullUserInsp.ok || fullUserInsp.ownerName !== 'Sami Khan' || fullUserInsp.themeId !== 'aurora' || fullUserInsp.quantitative?.ytPlaylists !== 1 || !fullUserInsp.ytPlaylistsPreview?.includes('Sami Focus Mix')) {
  throw new Error(`User profile or YT playlists missing from backup inspection: ${JSON.stringify(fullUserInsp)}`);
}
storage.saveSettings({ ...storage.getSettings(), name: 'Changed Name', theme: 'nebula' });
storage.lsSet('nova_yt_playlists', []);
const restoredFullUser = await storage.importSecureBackup(fullUserRaw);
if (!restoredFullUser.ok || storage.getSettings().name !== 'Sami Khan' || storage.lsGet('nova_yt_playlists', [])[0]?.title !== 'Sami Focus Mix' || storage.lsGet('nova_datesheet', []).length !== 1) {
  throw new Error(`Profile user name / YT playlist restore failed: ${JSON.stringify(restoredFullUser)}`);
}
if (storage.importBackup(signBackup(4, { nova_yt_playlists: [{ id: 'ok', title: 'bad url', url: 'javascript:alert(1)' }] })).ok) {
  throw new Error('Unsafe URL inside nova_yt_playlists was accepted');
}

// Missing-media placeholders: carried in new backups, validated on restore, absent in older backups.
const validPlaceholder = [{
  id: 'track-restored-1',
  fingerprint: { kind: 'audio', fileName: 'suno.mp3', baseName: 'suno', size: 1234, mime: 'audio/mpeg', sha256: 'a'.repeat(64), sha256Scope: 'full' },
  missingSince: '2026-12-16T00:00:00.000Z',
  updatedAt: '2026-12-16T00:00:00.000Z',
}];
storage.lsSet('nova_media_placeholders', validPlaceholder);
const phRaw = storage.exportBackup();
const phObj = JSON.parse(phRaw);
if (!Array.isArray(phObj.data?.nova_media_placeholders) || phObj.data.nova_media_placeholders.length !== 1) {
  throw new Error('Media placeholders were not carried by exportBackup().');
}
storage.lsSet('nova_media_placeholders', []);
if (!storage.importBackup(phRaw).ok || storage.lsGet('nova_media_placeholders', []).length !== 1) {
  throw new Error('Valid media placeholders did not round-trip through backup.');
}
const rejectedPlaceholders = [
  [{ id: 'x', fingerprint: { size: 10, sha256: 'not-a-sha256' } }],
  [{ id: 'x', fingerprint: { size: 'ten' } }],
  [{ id: 'x' }],
  [{ id: '', fingerprint: { size: 10 } }],
  'not-an-array',
];
for (const bad of rejectedPlaceholders) {
  if (storage.importBackup(signBackup(4, { nova_media_placeholders: bad })).ok) {
    throw new Error(`Malformed media placeholders were accepted: ${JSON.stringify(bad)}`);
  }
}
// Older backups written before placeholders existed carry no such key and still restore.
const legacyMedia = storage.importBackup(signBackup(4, {
  nova_media_meta: [{ id: 'legacy1', name: 'Old Song', kind: 'audio', mime: 'audio/mpeg', size: 10, added: '2026-01-01T00:00:00.000Z' }],
}));
if (!legacyMedia.ok || storage.lsGet('nova_media_meta', [])[0]?.id !== 'legacy1') {
  throw new Error('Legacy backup without media placeholders failed to restore.');
}
// Legacy backup may even contain a placeholder-less restored track with a stale placeholder list.
storage.lsSet('nova_media_placeholders', []);

// Verify notification schedule, daily logo origin, custom launcher icon, badges & studio name round-trip cleanly
storage.saveStudioPrefs({ appTitle: 'MYAPP' });
storage.lsSet('nova_launcher_icon_idx', 17);
storage.lsSet('nova_launcher_icon_auto', true);
storage.lsSet('nova_logo_origin_day', '2026-12-19');
storage.lsSet('nova_new_badges', { cyber: 1766000000000 });
storage.lsSet('nova_nudge_prefs', { 'streak-guard': { enabled: true, time: '20:45' } });
storage.lsSet('nova_event_triggers', [{ id: 'ev-bat-26', kind: 'battery_drop', label: '26%', enabled: true, threshold: 26, title: 'Low', body: 'Save power', moduleId: 'settings' }]);
const extRaw = await storage.exportSecureBackup();
const extInsp = await storage.inspectBackup(extRaw);
if (!extInsp.ok || extInsp.quantitative?.appTitle !== 'MYAPP' || extInsp.quantitative?.launcherIconIdx !== 17 || extInsp.quantitative?.smartAlertsOn !== 1) {
  throw new Error(`New backup quantitative fields missing: ${JSON.stringify(extInsp.quantitative)}`);
}
storage.resetStudioPrefs();
storage.lsSet('nova_launcher_icon_idx', 0);
storage.lsSet('nova_launcher_icon_auto', false);
storage.lsSet('nova_nudge_prefs', {});
const extRes = await storage.importSecureBackup(extRaw);
if (!extRes.ok || storage.getStudioPrefs().appTitle !== 'MYAPP' || storage.lsGet('nova_launcher_icon_idx', 0) !== 17 || storage.lsGet('nova_launcher_icon_auto', false) !== true || !storage.lsGet('nova_nudge_prefs', {})['streak-guard']?.enabled) {
  throw new Error('Smart notifications / launcher icon / logo origin / app name failed backup round-trip');
}
if (storage.importBackup(signBackup(4, { nova_launcher_icon_idx: 99 })).ok) {
  throw new Error('Out-of-range launcher icon index was accepted');
}
if (storage.importBackup(signBackup(4, { nova_launcher_icon_auto: 'yes' })).ok) {
  throw new Error('Non-boolean launcher icon auto-switch flag was accepted');
}

console.log(`Storage smoke tests passed (${events.length} change events, including pre-read file limit, durable snapshot verification, Life OS audio & Subject file backup sync, IDB failure recovery, quota-safe restore, backup inspect, media placeholder & notification/icon backup validation, schema v1-v4 migration, and oversized/corrupted rejection).`);
