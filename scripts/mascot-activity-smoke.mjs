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
  // 1. Verify all 25 transparent WebP stickers exist in exact 1..25 order
  const stickerNames = [
    'love', 'angry', 'confused', 'thinking', 'shocked',
    'amazed', 'playful', 'shy', 'crying', 'sleepy',
    'sick', 'dizzy', 'embarrassed', 'proud', 'cool',
    'deep_thinking', 'annoyed', 'determined', 'laughing', 'worried',
    'affectionate', 'heartbroken', 'panicked', 'relaxed', 'smug',
  ];
  for (let i = 0; i < stickerNames.length; i++) {
    const p = path.join(root, 'src', 'assets', 'emotes', `emote-${String(i + 1).padStart(2, '0')}-${stickerNames[i]}.webp`);
    assert.ok(fs.existsSync(p), `Missing sticker asset ${p}`);
    const buf = fs.readFileSync(p);
    assert.ok(buf.slice(0, 4).toString('ascii') === 'RIFF' && buf.length > 2000, `Invalid webp asset ${p}`);
  }

  // Mock browser globals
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

  const entry = path.join(tmp, 'entry.ts');
  fs.writeFileSync(entry, `
    export * from ${JSON.stringify(path.join(root, 'src/lib/activityBrain.ts'))};
    export * from ${JSON.stringify(path.join(root, 'src/lib/mascotEngine.ts'))};
    export * from ${JSON.stringify(path.join(root, 'src/lib/novaEngine.ts'))};
    export * from ${JSON.stringify(path.join(root, 'src/lib/interestEngine.ts'))};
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

  // 2. Verify exact 1..25 mascot sticker order & inlined data
  assert.deepEqual(api.MASCOT_EMOTION_IDS, stickerNames, 'MASCOT_EMOTION_IDS 1..25 order mismatch');
  for (let i = 0; i < stickerNames.length; i++) {
    const meta = api.MASCOT_EMOTIONS[stickerNames[i]];
    assert.equal(meta.order, i + 1);
    assert.ok(meta.src.startsWith('data:image/webp;base64,'), `Expected inlined webp for ${stickerNames[i]}`);
  }
  assert.equal(api.normalizeMascotEmotion('welcome'), 'affectionate');
  assert.equal(api.normalizeMascotEmotion('sleeping'), 'sleepy');
  assert.equal(api.normalizeMascotEmotion('sad'), 'heartbroken');

  // 3. Verify rich emotion inference across key triggers
  const noon = new Date('2026-12-17T12:15:00');
  const lateEvening = new Date('2026-12-17T21:30:00');
  const night = new Date('2026-12-17T23:30:00');
  assert.equal(api.inferMascotEmotion({ now: noon, isFirstRun: true, streakStatus: 'fresh' }), 'affectionate');
  assert.equal(api.inferMascotEmotion({ now: noon, xpGain: 10 }), 'shy');
  assert.equal(api.inferMascotEmotion({ now: noon, xpGain: 30 }), 'proud');
  assert.equal(api.inferMascotEmotion({ now: noon, justUnlocked: true }), 'amazed');
  assert.equal(api.inferMascotEmotion({ now: noon, risk: 'lapsed' }), 'crying');
  assert.equal(api.inferMascotEmotion({ now: noon, streakStatus: 'broken', streakCount: 5 }), 'angry');
  assert.equal(api.inferMascotEmotion({ now: noon, streakStatus: 'broken', streakCount: 1 }), 'heartbroken');
  assert.equal(api.inferMascotEmotion({ now: noon, emptyState: 'search' }), 'thinking');
  assert.equal(api.inferMascotEmotion({ now: noon, batteryPct: 10, charging: false }), 'sick');
  assert.equal(api.inferMascotEmotion({ now: noon, batteryPct: 18, charging: false }), 'sleepy');
  assert.equal(api.inferMascotEmotion({ now: night }), 'relaxed');
  assert.equal(api.inferMascotEmotion({ now: lateEvening, streakStatus: 'protect-today', streakCount: 4 }), 'panicked');
  assert.equal(api.inferMascotEmotion({ now: noon, streakStatus: 'protect-today', streakCount: 4 }), 'worried');
  assert.equal(api.inferMascotEmotion({ now: noon, streakStatus: 'shielded', streakCount: 4 }), 'determined');
  assert.equal(api.inferMascotEmotion({ now: noon, streakStatus: 'safe', streakCount: 7 }), 'proud');
  assert.equal(api.inferMascotEmotion({ now: noon, error: true }), 'dizzy');
  assert.equal(api.inferMascotEmotion({ now: noon, unknownTarget: true }), 'confused');

  // 4. Verify per-section personality & live mascot events
  assert.equal(api.getSectionPersonality('chess', noon).emotion, 'smug');
  assert.equal(api.getSectionPersonality('media', noon).emotion, 'relaxed');
  assert.equal(api.getSectionPersonality('achievements', noon).emotion, 'proud');
  api.emitMascotEvent('shocked', 'Heavy piece captured!', 'chess', 5000);
  assert.equal(api.getActiveMascotEvent()?.emotion, 'shocked');

  // 5. Verify Dynamic Evolving Interests (shift over time + recent signals + decay)
  api.resetInterestProfile();
  api.setStartingInterests(['physics']);
  // Simulate earlier decay timestamp 5 days ago
  const prof = api.getInterestProfile();
  prof.scores.physics = 15;
  prof.lastDecayAt = new Date(Date.now() - 5 * 86400000).toISOString();
  api.saveInterestProfile(prof);
  for (let k = 0; k < 6; k++) api.trackInterestSignal('save', 'cybersecurity phishing sha256 password encryption', 'cyber');
  const iSnap = api.getInterestSnapshot();
  assert.equal(iSnap.top?.id, 'cyber', 'Recent strong Cybersecurity signals should overtake older Physics seed');
  assert.equal(iSnap.shiftedFromStart, true, 'Expected shiftedFromStart=true when interest evolved away from startup seed');

  // 6. Verify Activity Brain learning (opens, sessions, battery, come-back streak, battery pick)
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

  // 7. Verify Discovery Missions + Explore-Everything Coverage
  const snapBefore = api.getRetentionSnapshot('all', undefined, d2);
  const mId = snapBefore.mission.moduleId;
  const hit = api.noteModuleVisitForBrain(mId, d2);
  assert.equal(hit, true, 'Visiting daily mission module must complete mission once');
  const snapAfter = api.getRetentionSnapshot('all', undefined, d2);
  assert.equal(snapAfter.missionDoneToday, true);
  assert.ok(snapAfter.coverage.visitedCount >= 1);

  // 8. Verify Proactive Streak Rescue (Repair Token earned at 7d, auto-rescues gap=2)
  const today = api.dayKey();
  const twoDaysAgoDate = new Date();
  twoDaysAgoDate.setDate(twoDaysAgoDate.getDate() - 2);
  const twoDaysAgo = api.dayKey(twoDaysAgoDate);
  store.set('nova_daily_streak', JSON.stringify({ count: 7, last: today }));
  api.saveStreakGuardState({ tokensAwarded: 0, repairTokens: 0, tokensUsed: 0, shieldSaves: 0, repairSaves: 0, rescueLog: [] });
  const awardReport = api.runProactiveStreakGuard(true);
  assert.equal(awardReport.repairTokens, 1, 'Expected 1 Repair Token awarded on 7-day streak');

  store.set('nova_streak_shield', JSON.stringify({ freezesUsed: 1, lastFreezeDay: today, protectedDays: [] }));
  store.set('nova_daily_streak', JSON.stringify({ count: 7, last: twoDaysAgo }));
  const preview = api.previewProactiveStreakGuard();
  assert.equal(preview.status, 'shielded');
  assert.equal(preview.rescueKind, 'repair');
  assert.equal(api.getStreakGuardState().repairTokens, 1);

  const rescue = api.runProactiveStreakGuard(true);
  assert.equal(rescue.status, 'shielded');
  assert.equal(rescue.rescueKind, 'repair');
  assert.equal(api.getStreakGuardState().repairTokens, 0);
  assert.equal(api.getStreakGuardState().repairSaves, 1);

  console.log(`Mascot & Personality smoke passed (25 stickers ordered, section personalities, Chess/live events, evolving interests, battery sprint & Repair Token rescue verified).`);
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
