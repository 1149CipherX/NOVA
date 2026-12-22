// Smoke tests for the 11.50.1015 retention layer: weekly 3-freeze pool,
// silent one-time limited perks, level-gated feature selection and the
// guarantee that the hidden trigger never leaks into user-visible copy.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import esbuild from 'esbuild';

const root = process.cwd();
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-retention-'));
const require = createRequire(import.meta.url);

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

try {
  // 1. Static privacy gate: the hidden trigger appears only in its trigger
  //    implementation, never in JSX, docs, release notes or AGENTS.md.
  const trigger = 'Sami' + 'Nova1149';
  const perksKey = 'nova_' + 'purpose_perks';
  const allowedTriggerFiles = new Set([
    path.join(root, 'src', 'lib', 'purposeVault.ts'),
    path.join(root, 'src', 'lib', 'search.ts'),
    path.join(root, 'src', 'lib', 'brand.ts'),
  ]);
  for (const file of walk(path.join(root, 'src'))) {
    if (!/\.(ts|tsx)$/.test(file)) continue;
    const text = fs.readFileSync(file, 'utf8');
    if (text.includes(trigger) && !allowedTriggerFiles.has(file)) {
      assert.fail(`Hidden trigger leaked into ${path.relative(root, file)}`);
    }
    if (file.endsWith('.tsx') && text.includes(trigger)) {
      assert.fail(`Hidden trigger must never appear in UI component ${path.relative(root, file)}`);
    }
    if (file.endsWith('.tsx') && text.includes(perksKey)) {
      assert.fail(`Hidden perks key must never appear in UI component ${path.relative(root, file)}`);
    }
  }
  assert.ok(!fs.readFileSync(path.join(root, 'src', 'lib', 'hiddenPerks.ts'), 'utf8').includes(trigger), 'hiddenPerks.ts must not contain the trigger literal');
  const systemB = fs.readFileSync(path.join(root, 'src', 'modules', 'SystemB.tsx'), 'utf8');
  assert.ok(!systemB.includes(trigger) && !systemB.includes(perksKey), 'What\'s-new / Settings must not mention the hidden trigger or perks key');
  const docsFiles = [
    path.join(root, 'AGENTS.md'),
    path.join(root, 'README.md'),
    ...fs.readdirSync(path.join(root, 'docs')).filter(f => f.endsWith('.md')).map(f => path.join(root, 'docs', f)),
    path.join(root, 'native', 'glasiar-shell', 'README.md'),
  ];
  for (const file of docsFiles) {
    if (!fs.existsSync(file)) continue;
    const text = fs.readFileSync(file, 'utf8');
    assert.ok(!text.includes(trigger), `Docs must not reveal the hidden trigger: ${path.relative(root, file)}`);
    assert.ok(!text.includes(perksKey), `Docs must not document the hidden perks key: ${path.relative(root, file)}`);
  }
  for (const rel of ['src/components/FeatureStudio.tsx', 'src/components/OnboardingModal.tsx', 'src/modules/Home.tsx']) {
    const text = fs.readFileSync(path.join(root, rel), 'utf8');
    assert.ok(!/hidden perk|silent perk|secret perk|bonus freeze/i.test(text), `${rel} must not advertise hidden bonuses`);
    assert.ok(!text.includes(trigger) && !text.includes(perksKey), `${rel} must not reference the hidden trigger`);
  }

  // Mock browser globals
  const store = new Map();
  const touchedKeys = new Set();
  const dispatched = [];
  globalThis.localStorage = {
    getItem: k => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => { touchedKeys.add(k); store.set(k, String(v)); },
    removeItem: k => { store.delete(k); },
    clear: () => { resetStore(); },
    key: i => Array.from(store.keys())[i] ?? null,
    get length() { return store.size; },
  };
  globalThis.window = {
    dispatchEvent: ev => { dispatched.push(ev); return true; },
    addEventListener: () => {},
    removeEventListener: () => {},
    location: { hash: '#home', pathname: '/' },
  };
  const docEl = {
    dataset: {},
    style: { setProperty: () => {}, removeProperty: () => {} },
    setAttribute: () => {},
    removeAttribute: () => {},
    getAttribute: () => null,
  };
  globalThis.document = {
    title: 'Nova',
    documentElement: docEl,
    body: docEl,
    head: { appendChild: () => {} },
    querySelector: () => null,
    querySelectorAll: () => [],
    createElement: () => ({ rel: '', href: '', setAttribute: () => {} }),
  };
  globalThis.CustomEvent = class CustomEvent {
    constructor(type, init = {}) { this.type = type; this.detail = init.detail; }
  };

  const entry = path.join(tmp, 'entry.ts');
  fs.writeFileSync(entry, `
    export * from ${JSON.stringify(path.join(root, 'src/lib/novaEngine.ts'))};
    export * from ${JSON.stringify(path.join(root, 'src/lib/hiddenPerks.ts'))};
    export * from ${JSON.stringify(path.join(root, 'src/lib/featureUnlock.ts'))};
    export * from ${JSON.stringify(path.join(root, 'src/lib/purposeVault.ts'))};
    export * from ${JSON.stringify(path.join(root, 'src/lib/storage.ts'))};
    export * from ${JSON.stringify(path.join(root, 'src/lib/utils.ts'))};
    export * from ${JSON.stringify(path.join(root, 'src/lib/xp.ts'))};
  `);
  const outFile = path.join(tmp, 'bundle.cjs');
  await esbuild.build({
    entryPoints: [entry],
    bundle: true,
    platform: 'browser',
    format: 'cjs',
    outfile: outFile,
    loader: { '.webp': 'dataurl', '.png': 'dataurl' },
    alias: { '@': path.join(root, 'src') },
    logLevel: 'silent',
  });
  const api = require(outFile);
  const read = k => (store.has(k) ? JSON.parse(store.get(k)) : null);
  const write = (k, v) => { touchedKeys.add(k); store.set(k, JSON.stringify(v)); };
  // storage.ts keeps a memory mirror that outlives direct localStorage clears; remove through lsRemove.
  const resetStore = () => { for (const k of [...touchedKeys]) api.lsRemove(k); touchedKeys.clear(); store.clear(); };

  const today = api.dayKey();
  const dayOffset = n => {
    const d = new Date();
    d.setDate(d.getDate() + n);
    return api.dayKey(d);
  };
  const twoDaysAgo = dayOffset(-2);
  const threeDaysAgo = dayOffset(-3);

  // 2. Weekly 3-freeze pool: defaults, preview side-effect freedom, consumption
  assert.equal(api.MAX_STREAK_FREEZES, 3, 'Standard freeze capacity must be 3');
  let pool = api.getFreezePoolStatus();
  assert.deepEqual(pool, { remaining: 3, max: 3, replenishInDays: 0 }, 'Fresh profile should start with 3 freezes ready');
  assert.equal(api.repairCapacity(), 2, 'Base repair capacity must be 2');

  write('nova_daily_streak', { count: 5, last: twoDaysAgo });
  const beforePreview = { streak: read('nova_daily_streak'), shield: read('nova_streak_shield') };
  const preview = api.runStreakGuardianCheck(false);
  assert.equal(preview.status, 'shielded', 'Preview should report a shield save available');
  assert.equal(preview.shieldJustActivated, false, 'Preview must not claim a freeze was used');
  assert.equal(preview.rescueKind, 'none', 'Preview rescueKind must stay none');
  assert.equal(preview.freezesRemaining, 3, 'Preview must not decrement the pool');
  assert.deepEqual({ streak: read('nova_daily_streak'), shield: read('nova_streak_shield') }, beforePreview, 'Preview must be side-effect free');

  const use1 = api.runStreakGuardianCheck(true);
  assert.equal(use1.status, 'shielded');
  assert.equal(use1.shieldJustActivated, true);
  assert.equal(use1.freezeJustUsed, true);
  assert.equal(use1.freezesRemaining, 2);
  assert.equal(use1.freezesMax, 3);
  assert.equal(read('nova_daily_streak').last, dayOffset(-1), 'Freeze should preserve the streak through yesterday');
  assert.equal(read('nova_streak_shield').freezesRemaining, 2);
  assert.equal(read('nova_streak_shield').lastReplenishDay, today);
  assert.equal(read('nova_streak_shield').freezesUsed, 1);

  // Use remaining two freezes on later missed days.
  write('nova_daily_streak', { count: 5, last: twoDaysAgo });
  const use2 = api.runStreakGuardianCheck(true);
  assert.equal(use2.freezesRemaining, 1);
  write('nova_daily_streak', { count: 5, last: twoDaysAgo });
  const use3 = api.runStreakGuardianCheck(true);
  assert.equal(use3.freezesRemaining, 0);
  write('nova_daily_streak', { count: 5, last: twoDaysAgo });
  const use4 = api.runStreakGuardianCheck(false);
  assert.equal(use4.status, 'broken', 'Pool must be exhausted after 3 freezes');
  assert.equal(use4.freezesRemaining, 0);
  pool = api.getFreezePoolStatus();
  assert.deepEqual(pool, { remaining: 0, max: 3, replenishInDays: 7 }, 'Empty pool should refill after 7 days');

  // Weekly replenishment: 8 days later the pool is full again and refreshes on use.
  write('nova_streak_shield', { freezesUsed: 3, lastFreezeDay: dayOffset(-8), protectedDays: [], freezesRemaining: 0, lastReplenishDay: dayOffset(-8) });
  pool = api.getFreezePoolStatus();
  assert.deepEqual(pool, { remaining: 3, max: 3, replenishInDays: 0 }, 'Pool must refill after 7 days');
  write('nova_daily_streak', { count: 5, last: twoDaysAgo });
  const refillUse = api.runStreakGuardianCheck(true);
  assert.equal(refillUse.freezesRemaining, 2, 'Refilled pool should drop to 2 after one freeze');
  assert.equal(read('nova_streak_shield').lastReplenishDay, today, 'Refill timestamp should reset on use');

  // Legacy shield records (saved before the pool existed): recent use stays cooling, old use refills.
  write('nova_streak_shield', { freezesUsed: 1, lastFreezeDay: today, protectedDays: [] });
  write('nova_daily_streak', { count: 5, last: twoDaysAgo });
  write('nova_streak_guard', { tokensAwarded: 1, repairTokens: 1, tokensUsed: 0, shieldSaves: 0, repairSaves: 0, rescueLog: [] });
  const legacyPreview = api.previewProactiveStreakGuard();
  assert.equal(legacyPreview.freezesRemaining, 0, 'Legacy shield used today should be cooling');
  assert.equal(legacyPreview.status, 'shielded');
  assert.equal(legacyPreview.rescueKind, 'repair', 'Legacy cooling shield should fall back to a Repair Token preview');
  assert.equal(read('nova_streak_guard').repairTokens, 1, 'Repair preview must not spend the token');

  write('nova_streak_shield', { freezesUsed: 1, lastFreezeDay: dayOffset(-9), protectedDays: [] });
  assert.equal(api.getFreezePoolStatus().remaining, 3, 'Legacy record with old freeze should restore full 3-freeze pool');

  // 3. Silent one-time limited perks (never advertised).
  resetStore();
  dispatched.length = 0;
  assert.equal(api.getHiddenPerks(), null, 'Perks must start inactive');
  assert.equal(api.hiddenFreezeBonus(), 0);
  assert.equal(api.hiddenRepairBonus(), 0);
  assert.equal(api.getFreezePoolStatus().max, 3);
  assert.equal(api.repairCapacity(), 2);

  // Existing guard state gets topped up once when perks activate.
  write('nova_streak_guard', { tokensAwarded: 0, repairTokens: 0, tokensUsed: 0, shieldSaves: 0, repairSaves: 0, rescueLog: [] });
  const grant1 = api.grantHiddenPerks();
  assert.equal(grant1.freezesBonus, 3);
  assert.equal(grant1.repairBonus, 2);
  assert.equal(grant1.repairTokensGranted, 2);
  assert.ok(grant1.grantedAt, 'grant timestamp recorded');
  assert.deepEqual(read(api.HIDDEN_PERKS_KEY), grant1, 'Perk state persisted');
  assert.equal(api.getFreezePoolStatus().max, 6, 'Bonus freezes widen the weekly pool');
  assert.equal(api.getFreezePoolStatus().remaining, 6, 'Fresh shield reports the widened pool');
  assert.equal(api.repairCapacity(), 4, 'Repair capacity widens to 4');
  assert.equal(api.getStreakGuardState().repairTokens, 2, 'Bonus repair tokens granted immediately');
  assert.equal(dispatched.filter(e => e.type === 'nova:perks').length, 1, 'Perks event fires once');
  assert.equal(dispatched.filter(e => e.type === 'nova:toast').length, 0, 'Granting perks must stay silent (no toast)');

  // Second call is a no-op (limited, one-time) and does not re-top-up tokens.
  api.saveStreakGuardState({ tokensAwarded: 0, repairTokens: 0, tokensUsed: 0, shieldSaves: 0, repairSaves: 0, rescueLog: [] });
  const grant2 = api.grantHiddenPerks();
  assert.deepEqual(grant2, grant1, 'Re-running grant must return the original state');
  assert.equal(dispatched.filter(e => e.type === 'nova:perks').length, 1, 'Perks event must not fire twice');
  assert.equal(api.getStreakGuardState().repairTokens, 0, 'Perks must not re-grant tokens on repeat calls');

  // Expanded pool is usable: 4th freeze still protects while the standard pool would be empty.
  write('nova_daily_streak', { count: 9, last: twoDaysAgo });
  let widened = api.runStreakGuardianCheck(true);
  assert.equal(widened.status, 'shielded');
  assert.equal(widened.freezesRemaining, 5);
  assert.equal(widened.freezesMax, 6);
  write('nova_daily_streak', { count: 9, last: twoDaysAgo });
  widened = api.runStreakGuardianCheck(true);
  assert.equal(widened.status, 'shielded', 'Bonus freezes keep protection active past the standard 3');
  assert.equal(widened.freezesRemaining, 4);

  // Hidden trigger path activates perks silently (no toast / no copy).
  resetStore();
  dispatched.length = 0;
  api.openPurposeVault();
  assert.ok(read(api.HIDDEN_PERKS_KEY), 'Opening the hidden vault path should activate the silent perks');
  assert.equal(dispatched.filter(e => e.type === 'nova:toast').length, 0, 'Vault trigger must not toast about perks');
  assert.ok(dispatched.some(e => e.type === api.OPEN_PURPOSE_VAULT_EVENT), 'Vault open event still fires');

  // 4. Feature selection with level-gated unlocks.
  resetStore();
  dispatched.length = 0;
  assert.ok(api.FEATURE_CATALOG.some(f => f.id === 'lingua'), 'Lingua must be a selectable feature');
  assert.equal(api.isFeatureUnlocked('lingua', 1), true);
  assert.ok(api.getActiveFeatureIds(1).includes('lingua'), 'Lingua is active by default at Level 1');
  const lockedAttempt = api.setFeatureSelected('media', true);
  assert.deepEqual(lockedAttempt, { ok: false, reason: 'locked' }, 'Level-locked feature cannot be enabled early');
  assert.ok(!api.getSelectedFeatureIds().includes('media'));
  assert.equal(api.isFeatureUnlocked('media', 2), true);
  assert.equal(api.isFeatureUnlocked('media', 1), false);
  assert.equal(api.nextFeatureUnlock(1)?.spec.id, 'media');
  assert.equal(api.nextFeatureUnlock(1)?.levelsAway, 1);
  assert.equal(api.nextFeatureUnlock(99), null);

  const off = api.setFeatureSelected('lingua', false);
  assert.equal(off.ok, true);
  assert.ok(!api.getActiveFeatureIds(1).includes('lingua'), 'Deselecting Lingua removes it from active features');
  assert.ok(api.getSelectedFeatureIds().includes('lingua') === false);

  // Level 5 (1600 XP) unlocks every catalog feature.
  write('nova_xp_total', 1600);
  assert.equal(api.currentLevel(), 5);
  const addMedia = api.setFeatureSelected('media', true);
  assert.equal(addMedia.ok, true, 'Unlocked feature can be enabled');
  assert.ok(api.getActiveFeatureIds(5).includes('media'));
  assert.ok(dispatched.some(e => e.type === api.FEATURES_CHANGED_EVENT), 'Feature changes dispatch the change event');
  assert.deepEqual(api.sanitizeFeatureSelection(['lingua', 'bogus', 42, 'media']), ['lingua', 'media'], 'Unknown feature ids are ignored');
  assert.deepEqual(api.sanitizeFeatureSelection('nope'), api.DEFAULT_FEATURE_IDS, 'Invalid selections fall back to defaults');

  // Feature selections round-trip through backup and reject malformed values.
  const raw = await api.exportSecureBackup();
  write('nova_settings', { ...api.getSettings(), features: [] });
  const restored = await api.importSecureBackup(raw);
  assert.equal(restored.ok, true, `Backup restore failed: ${JSON.stringify(restored)}`);
  assert.ok(api.getSelectedFeatureIds().includes('media'), 'Selected features restored from backup');
  assert.equal(api.importBackup(JSON.stringify({
    app: 'NOVA', schema: 4, exportedAt: new Date().toISOString(),
    integrity: api.computeBackupTag(4, new Date().toISOString(), JSON.stringify({ nova_settings: { features: 'bad' } })),
    data: { nova_settings: { features: 'bad' } },
  })).ok, false, 'Malformed feature selection must be rejected');

  // 5. Backup round-trip for freeze pool + silent perks state.
  resetStore();
  write('nova_streak_shield', { freezesUsed: 1, lastFreezeDay: today, protectedDays: [dayOffset(-1)], freezesRemaining: 4, lastReplenishDay: today });
  write(api.HIDDEN_PERKS_KEY, { grantedAt: '2026-12-22T00:00:00.000Z', freezesBonus: 3, repairBonus: 2, repairTokensGranted: 2 });
  write('nova_streak_guard', { tokensAwarded: 1, repairTokens: 3, tokensUsed: 0, shieldSaves: 1, repairSaves: 0, rescueLog: [] });
  const poolRaw = await api.exportSecureBackup();
  const poolInsp = await api.inspectBackup(poolRaw);
  assert.equal(poolRaw.includes('nova_streak_shield'), true, 'Shield pool carried in backup');
  assert.equal(poolInsp.ok, true);
  assert.equal(poolInsp.quantitative?.streakFreezeBonus, 3);
  assert.equal(poolInsp.quantitative?.repairTokenCap, 4);
  write('nova_streak_shield', { freezesUsed: 0, protectedDays: [], freezesRemaining: 0, lastReplenishDay: today });
  store.delete(api.HIDDEN_PERKS_KEY);
  write('nova_streak_guard', { tokensAwarded: 0, repairTokens: 0, tokensUsed: 0, shieldSaves: 0, repairSaves: 0, rescueLog: [] });
  const poolRestore = await api.importSecureBackup(poolRaw);
  assert.equal(poolRestore.ok, true, `Pool restore failed: ${JSON.stringify(poolRestore)}`);
  assert.deepEqual(read('nova_streak_shield'), { freezesUsed: 1, lastFreezeDay: today, protectedDays: [dayOffset(-1)], freezesRemaining: 4, lastReplenishDay: today });
  assert.equal(api.hiddenFreezeBonus(), 3);
  assert.equal(api.repairCapacity(), 4);
  assert.equal(api.getStreakGuardState().repairTokens, 3);

  // Invalid shield/perk payloads are rejected.
  const nowIso = new Date().toISOString();
  const sign = data => JSON.stringify({
    app: 'NOVA', schema: 4, exportedAt: nowIso,
    integrity: api.computeBackupTag(4, nowIso, JSON.stringify(data)), data,
  });
  assert.equal(api.importBackup(sign({ nova_streak_shield: { lastReplenishDay: 'yesterday' } })).ok, false, 'Invalid lastReplenishDay rejected');
  assert.equal(api.importBackup(sign({ nova_streak_shield: { protectedDays: ['nope'] } })).ok, false, 'Invalid protectedDays entry rejected');
  assert.equal(api.importBackup(sign({ nova_streak_shield: { freezesRemaining: -1 } })).ok, false, 'Negative freezes rejected');
  assert.equal(api.importBackup(sign({ nova_purpose_perks: { freezesBonus: 999 } })).ok, false, 'Absurd perk bonus rejected');
  assert.equal(api.importBackup(sign({ nova_purpose_perks: { repairBonus: 'two' } })).ok, false, 'Non-numeric perk bonus rejected');

  console.log('Retention & features smoke passed (weekly 3-freeze pool, silent one-time perks, level-gated feature selection, backup round-trip and no hidden-trigger leaks).');
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
