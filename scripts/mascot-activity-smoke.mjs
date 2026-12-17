import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import esbuild from 'esbuild';

const root = process.cwd();
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-mascot-'));
const require = createRequire(import.meta.url);

try {
  // Verify all 10 transparent PNG/WEBP stickers exist and start with RIFF/WEBP
  const stickerNames = [
    'welcome', 'happy', 'excited', 'sad', 'angry',
    'thinking', 'sleeping', 'surprised', 'confident', 'confused',
  ];
  for (const s of stickerNames) {
    const p = path.join(root, 'src', 'assets', `mascot-${s}.webp`);
    assert.ok(fs.existsSync(p), `Missing sticker asset mascot-${s}.webp`);
    const buf = fs.readFileSync(p);
    assert.ok(buf.slice(0, 4).toString('ascii') === 'RIFF' && buf.length > 5000, `Invalid webp asset mascot-${s}.webp`);
  }

  // Mock browser globals before evaluating bundled TS modules
  const store = new Map();
  const dispatched = [];
  globalThis.localStorage = {
    getItem: k => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => { store.set(k, String(v)); },
    removeItem: k => { store.delete(k); },
    clear: () => { store.clear(); },
    key: i => Array.from(store.keys())[i] ?? null,
    get length() { return store.size; },
  };
  globalThis.window = {
    dispatchEvent: ev => { dispatched.push(ev); return true; },
    addEventListener: () => {},
    removeEventListener: () => {},
    location: { hash: '#home', pathname: '/' },
  };
  globalThis.CustomEvent = class CustomEvent {
    constructor(type, init = {}) {
      this.type = type;
      this.detail = init.detail;
    }
  };

  // Bundle activityBrain + mascotEngine + novaEngine cleanly with WebP data URLs
  const entry = path.join(tmp, 'entry.ts');
  fs.writeFileSync(entry, `
    export * from ${JSON.stringify(path.join(root, 'src/lib/activityBrain.ts'))};
    export * from ${JSON.stringify(path.join(root, 'src/lib/mascotEngine.ts'))};
    export * from ${JSON.stringify(path.join(root, 'src/lib/novaEngine.ts'))};
    export * from ${JSON.stringify(path.join(root, 'src/lib/utils.ts'))};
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

  // 1. Verify exact 1..10 mascot sticker order matches user spec
  assert.deepEqual(api.MASCOT_EMOTION_IDS, stickerNames, 'MASCOT_EMOTION_IDS order mismatch');
  for (let i = 0; i < stickerNames.length; i++) {
    const meta = api.MASCOT_EMOTIONS[stickerNames[i]];
    assert.equal(meta.order, i + 1);
    assert.ok(meta.src.startsWith('data:image/webp;base64,'), `Expected inlined webp for ${stickerNames[i]}`);
  }

  // 2. Verify all 10 emotion inference rules
  const noon = new Date('2026-12-17T12:15:00');
  const night = new Date('2026-12-17T23:30:00');
  assert.equal(api.inferMascotEmotion({ now: noon, isFirstRun: true, streakStatus: 'fresh' }), 'welcome');
  assert.equal(api.inferMascotEmotion({ now: noon, xpGain: 10 }), 'happy');
  assert.equal(api.inferMascotEmotion({ now: noon, justUnlocked: true }), 'excited');
  assert.equal(api.inferMascotEmotion({ now: noon, risk: 'lapsed' }), 'sad');
  assert.equal(api.inferMascotEmotion({ now: noon, streakStatus: 'broken', streakCount: 5 }), 'angry');
  assert.equal(api.inferMascotEmotion({ now: noon, emptyState: 'search' }), 'thinking');
  assert.equal(api.inferMascotEmotion({ now: noon, batteryPct: 18, charging: false }), 'sleeping');
  assert.equal(api.inferMascotEmotion({ now: night }), 'sleeping');
  assert.equal(api.inferMascotEmotion({ now: noon, streakStatus: 'protect-today', streakCount: 4 }), 'surprised');
  assert.equal(api.inferMascotEmotion({ now: noon, streakStatus: 'shielded', streakCount: 4 }), 'confident');
  assert.equal(api.inferMascotEmotion({ now: noon, unknownTarget: true }), 'confused');

  // 3. Verify Activity Brain learning (opens, sessions, battery, come-back streak, battery pick)
  api.resetActivitySignals();
  api.resetExploration();
  const d2 = new Date();
  d2.setHours(20, 20, 0, 0);
  const d1 = new Date(d2.getTime() - 2 * 86400000);
  d1.setHours(20, 10, 0, 0);
  api.recordAppOpen('boot', d1);
  api.recordAppOpen('return', d2);
  api.recordSessionEnd(420, ['pythonlab', 'subjects'], d2);
  api.recordBatterySample(19, false, d2);
  const patterns = api.getLearnedPatterns(d2);
  assert.equal(patterns.bestReturnHour, 20);
  assert.equal(patterns.persona.id, 'evening-scholar');
  assert.ok(patterns.avgSessionSeconds >= 420);
  assert.equal(patterns.lastBattery?.pct, 19);
  assert.equal(patterns.lowBatteryOpens, 1);
  assert.equal(patterns.weekRhythm.length, 7);
  const pickLow = api.getBatteryAwareRecommendation('all', undefined, d2);
  assert.equal(pickLow.modeLabel, 'Micro Sprint');
  assert.equal(pickLow.minutes, 2);

  // 4. Verify Discovery Missions + Explore-Everything Coverage
  const snapBefore = api.getRetentionSnapshot('all', undefined, d2);
  const mId = snapBefore.mission.moduleId;
  const hit = api.noteModuleVisitForBrain(mId, d2);
  assert.equal(hit, true, 'Visiting daily mission module must complete mission once');
  const snapAfter = api.getRetentionSnapshot('all', undefined, d2);
  assert.equal(snapAfter.missionDoneToday, true);
  assert.ok(snapAfter.coverage.visitedCount >= 1);

  // 5. Verify Proactive Streak Rescue (Repair Token earned at 7d, auto-rescues gap=2 when weekly shield is cooling down)
  const today = api.dayKey();
  const twoDaysAgoDate = new Date();
  twoDaysAgoDate.setDate(twoDaysAgoDate.getDate() - 2);
  const twoDaysAgo = api.dayKey(twoDaysAgoDate);
  store.set('nova_daily_streak', JSON.stringify({ count: 7, last: today }));
  api.saveStreakGuardState({ tokensAwarded: 0, repairTokens: 0, tokensUsed: 0, shieldSaves: 0, repairSaves: 0, rescueLog: [] });
  const awardReport = api.runProactiveStreakGuard(true);
  assert.equal(awardReport.repairTokens, 1, 'Expected 1 Repair Token awarded on 7-day streak');

  // Put weekly Streak Shield on cooldown (lastFreezeDay = today) and set streak last = 2 days ago
  store.set('nova_streak_shield', JSON.stringify({ freezesUsed: 1, lastFreezeDay: today, protectedDays: [] }));
  store.set('nova_daily_streak', JSON.stringify({ count: 7, last: twoDaysAgo }));
  const preview = api.previewProactiveStreakGuard();
  assert.equal(preview.status, 'shielded');
  assert.equal(preview.rescueKind, 'repair');
  assert.equal(api.getStreakGuardState().repairTokens, 1, 'Preview must remain side-effect free');

  const rescue = api.runProactiveStreakGuard(true);
  assert.equal(rescue.status, 'shielded');
  assert.equal(rescue.rescueKind, 'repair');
  assert.equal(api.getStreakGuardState().repairTokens, 0);
  assert.equal(api.getStreakGuardState().repairSaves, 1);

  console.log(`Mascot & Activity Brain smoke passed (10 stickers ordered, 10 emotions verified, rhythm learning + battery micro-sprint + discovery mission + Repair Token rescue verified).`);
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
