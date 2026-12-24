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
  const windowListeners = new Map();
  globalThis.window = {
    dispatchEvent: ev => {
      dispatched.push(ev);
      for (const fn of windowListeners.get(ev.type) ?? []) {
        try { fn(ev); } catch { /* listener errors are not fatal in tests */ }
      }
      return true;
    },
    addEventListener: (type, fn) => {
      if (!windowListeners.has(type)) windowListeners.set(type, new Set());
      windowListeners.get(type).add(fn);
    },
    removeEventListener: (type, fn) => { windowListeners.get(type)?.delete(fn); },
    location: { hash: '#home', pathname: '/' },
  };
  globalThis.document = {
    title: 'NOVA',
    head: { appendChild: () => {} },
    querySelector: () => null,
    querySelectorAll: () => [],
    createElement: () => ({ rel: '', href: '', setAttribute: () => {} }),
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
    export * from ${JSON.stringify(path.join(root, 'src/lib/dailyCurator.ts'))};
    export * from ${JSON.stringify(path.join(root, 'src/lib/reminders.ts'))};
    export * from ${JSON.stringify(path.join(root, 'src/lib/launcherIcon.ts'))};
    export * from ${JSON.stringify(path.join(root, 'src/lib/dailyLogo.ts'))};
    export * from ${JSON.stringify(path.join(root, 'src/lib/brand.ts'))};
    export * from ${JSON.stringify(path.join(root, 'src/lib/storage.ts'))};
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

  // 9. Verify Daily Plan, Zero-Random Calculated Flow/Feed/Quiz/Concepts, Situational App Icon & <=7/day Notification Cap
  api.recordBatterySample(88, false, d2);
  const basePlan = api.getUserDailyPlan();
  const savedPlan = api.saveUserDailyPlan({
    ...basePlan,
    totalMinutes: 120,
    dailyNotifCap: 99, // Must clamp down to <= 7
    preset: 'exam-heavy',
  });
  assert.ok(savedPlan.dailyNotifCap <= 7, `Expected dailyNotifCap <= 7, got ${savedPlan.dailyNotifCap}`);
  assert.equal(api.MAX_DAILY_NOTIFICATIONS, 7);

  const morning = new Date('2026-12-17T08:30:00');
  const afternoon = new Date('2026-12-17T14:30:00');
  const nightCurator = new Date('2026-12-17T23:15:00');
  const flowMorning = api.getCalculatedNavigationFlow(morning, 'all');
  const flowAfternoon = api.getCalculatedNavigationFlow(afternoon, 'all');
  assert.ok(flowMorning.steps.length >= 2 && flowAfternoon.steps.length >= 2);
  assert.notEqual(flowMorning.nowSlotLabel, flowAfternoon.nowSlotLabel);

  // Verify battery drop switches flow to Low-Battery Calculated Route
  api.recordBatterySample(16, false, afternoon);
  const flowLowBatt = api.getCalculatedNavigationFlow(afternoon, 'all');
  assert.equal(flowLowBatt.nowSlotLabel, 'Low-Battery Calculated Route');
  api.recordBatterySample(88, false, afternoon);

  // Zero-randomness determinism checks
  assert.deepEqual(api.getCalculatedDailyFeed(morning), api.getCalculatedDailyFeed(morning));
  assert.deepEqual(api.buildCalculatedDailyQuiz(morning, 6), api.buildCalculatedDailyQuiz(morning, 6));
  assert.deepEqual(api.buildCalculatedDailyConcepts(morning, 3), api.buildCalculatedDailyConcepts(morning, 3));
  assert.equal(api.buildCalculatedDailyQuiz(morning, 6).questions.length, 6);
  assert.equal(api.buildCalculatedDailyConcepts(morning, 3).length, 3);

  // Situational App Icon transitions across route / streak-broken / night / low-battery
  const iconChess = api.getSituationalAppIcon(afternoon, 'chess');
  const iconNight = api.getSituationalAppIcon(nightCurator, 'home');
  assert.notEqual(iconChess.id, iconNight.id, 'Expected distinct situational icons for chess vs night home');

  // Strict <= 7/day Notification Cap AND >= 20 min stagger even when multiple topics collide
  const allTopics = {};
  for (const t of api.SMART_NUDGE_TOPICS) allTopics[t.id] = { enabled: true, time: '14:00' };
  api.saveSmartNudgePrefs(allTopics);
  const slots = api.buildUpcomingSmartSlots(2);
  const countsByDay = new Map();
  let prevAtMs = 0;
  for (const slot of slots) {
    const at = Number(slot.atMs ?? slot.fireAtMs ?? 0);
    if (prevAtMs > 0 && new Date(prevAtMs).toDateString() === new Date(at).toDateString()) {
      assert.ok(at - prevAtMs >= api.SMART_MIN_GAP_MIN * 60000, `Smart notifications must be staggered >= ${api.SMART_MIN_GAP_MIN}m apart`);
    }
    prevAtMs = at;
    const dateKey = new Date(at || Date.now()).toISOString().slice(0, 10);
    countsByDay.set(dateKey, (countsByDay.get(dateKey) || 0) + 1);
  }
  for (const [dk, cnt] of countsByDay.entries()) {
    assert.ok(cnt <= 7, `Notification slots exceeded 7/day cap on ${dk}: got ${cnt}`);
  }
  assert.ok(api.getDailyNotificationBudgetStatus().cap <= 7, 'Notification budget cap must never exceed 7/day');
  // Verify battery auto event triggers stagger instead of shooting at once
  api.saveEventTriggers([
    { id: 'ev-a', kind: 'battery_drop', label: 'A', enabled: true, threshold: 30, title: 'Low A', body: 'Body A', moduleId: 'settings' },
    { id: 'ev-b', kind: 'battery_drop', label: 'B', enabled: true, threshold: 28, title: 'Low B', body: 'Body B', moduleId: 'settings' },
  ]);
  const evFired = api.evaluateBatteryLevel(25, false, false);
  assert.ok(evFired.length <= 1, `Automatic battery events must not shoot multiple alerts at once (fired ${evFired.length})`);

  // Daily logo alternating check (Crystal day 0 -> Chrome day 1 -> N-Star day 2)
  const logoDay0 = new Date(2026, 11, 19, 10, 0, 0);
  const logoDay1 = new Date(2026, 11, 20, 10, 0, 0);
  const logoDay2 = new Date(2026, 11, 21, 10, 0, 0);
  api.lsRemove(api.LOGO_ORIGIN_KEY);
  assert.equal(api.getDailyLogoVariant(logoDay0), 'crystal', 'Day 0 logo must default to Crystal');
  assert.equal(api.getDailyLogoVariant(logoDay1), 'chrome', 'Day 1 logo must switch automatically to Chrome');
  assert.equal(api.getDailyLogoVariant(logoDay2), 'nstar', 'Day 2 logo must switch automatically to Neon N-Star');

  // 10. Verify NOVA default app name + 1-5 char limit, brandText scoping, 19-variant launcher icon (3 logos + 16 mascots) & 3-day/opened New badges
  assert.equal(api.DEFAULT_STUDIO_PREFS.appTitle, 'Nova', 'App name must default to Nova');
  assert.equal(api.APP_TITLE_MAX_LEN, 5);
  assert.equal(api.sanitizeStudioPrefs({ appTitle: 'ABCDEFG' }).appTitle, 'ABCDE', 'appTitle must clamp to 5 chars');
  assert.equal(api.brandText('NOVA Core · nova notes', 'SAMI'), 'SAMI Core · nova notes', 'brandText must replace standalone NOVA only');

  const nativeCalls = [];
  globalThis.window.NovaNative = { setLauncherIcon: idx => nativeCalls.push(idx) };
  assert.equal(api.LAUNCHER_ICON_VARIANTS.length, 19, 'Expected 3 brand logos + 16 mascot variants');
  api.lsSet(api.LAUNCHER_ICON_KEY, 0);
  api.lsSet(api.LAUNCHER_ICON_DAY_KEY, api.dayKeyFromIndex(api.localDayIndex(new Date())));
  assert.equal(api.syncLauncherIconOnBoot(), 0);
  assert.deepEqual(nativeCalls, [0], 'Locked boot with Crystal logo (0) reconciles native alias 0');
  api.setLauncherIconFromEvent(7);
  assert.equal(api.getActiveLauncherIconIdx(), 7);
  assert.deepEqual(nativeCalls, [0, 7]);
  assert.equal(api.syncLauncherIconOnBoot(), 7, 'Startup sync must preserve chosen icon without rotating');
  assert.deepEqual(nativeCalls, [0, 7, 7]);
  api.setLauncherIconFromEvent(17);
  assert.equal(api.getActiveLauncherIconIdx(), 17);
  assert.deepEqual(nativeCalls, [0, 7, 7, 17], 'Chrome emblem (17) must apply natively as index 17 (never wrap to an emoji alias)');

  // Launcher-icon stability: auto-switching is opt-in (off by default), an explicit
  // pick locks it off, and automatic boot/event changes only run while auto is on.
  const stopIconEvents = api.registerLauncherIconEvents();
  api.lsSet(api.LAUNCHER_ICON_AUTO_KEY, false);
  const tomorrow = new Date(Date.now() + 36 * 60 * 60 * 1000);
  const day1 = new Date('2026-12-21T09:00:00Z');
  const day2 = new Date('2026-12-22T09:00:00Z');
  api.setLauncherIconFromEvent(7);
  nativeCalls.length = 0;
  assert.equal(api.isLauncherIconAutoEnabled(), false, 'Auto-switch must default to off');
  assert.equal(api.syncLauncherIconOnBoot(tomorrow), 7, 'Locked icon must stay fixed across days');
  assert.deepEqual(nativeCalls, [7], 'Locked boot only re-applies the stored icon');
  window.dispatchEvent(new CustomEvent('nova:mascot-event', { detail: { emotion: 'playful', source: 'settings', milestone: true } }));
  assert.equal(api.getActiveLauncherIconIdx(), 7, 'Milestone events must not change a fixed icon');
  api.chooseLauncherIcon(17);
  nativeCalls.length = 0;
  assert.equal(api.syncLauncherIconOnBoot(tomorrow), 17, 'Explicit Chrome pick must remain fixed across days');
  assert.deepEqual(nativeCalls, [17], 'Explicit pick is re-applied on boot and never overridden');
  // Enabling auto applies today's daily emblem and allows automatic changes again.
  const autoDay = api.dayKeyFromIndex(api.localDayIndex(day1));
  assert.equal(typeof autoDay, 'string');
  window.dispatchEvent(new CustomEvent('nova:mascot-event', { detail: { emotion: 'playful', source: 'settings', milestone: true } }));
  assert.equal(api.getActiveLauncherIconIdx(), 17, 'Milestone events stay ignored while auto is off even after explicit pick');
  const enabledIdx = api.setLauncherIconAuto(true, day1);
  assert.equal(api.isLauncherIconAutoEnabled(), true, 'setLauncherIconAuto(true) must enable auto-switching');
  assert.equal(enabledIdx, api.getDailyLauncherIndex(day1), 'Enabling auto applies the daily emblem');
  assert.equal(api.syncLauncherIconOnBoot(day2), api.getDailyLauncherIndex(day2), 'With auto on, emblem alternates on a new day');
  window.dispatchEvent(new CustomEvent('nova:mascot-event', { detail: { emotion: 'playful', source: 'settings', milestone: true } }));
  assert.equal(api.getActiveLauncherIconIdx(), api.launcherIconIndexForEmotion('playful'), 'With auto on, milestone events may switch to a mascot');
  api.chooseLauncherIcon(4);
  assert.equal(api.isLauncherIconAutoEnabled(), false, 'An explicit pick must switch auto-switching off (user choice wins)');
  assert.equal(api.getActiveLauncherIconIdx(), 4);
  window.dispatchEvent(new CustomEvent('nova:mascot-event', { detail: { emotion: 'playful', source: 'settings', milestone: true } }));
  assert.equal(api.getActiveLauncherIconIdx(), 4, 'Milestone events stay ignored after an explicit pick locked the icon');
  stopIconEvents();

  const t0 = new Date('2026-12-18T10:00:00Z');
  api.resetActivitySignals();
  api.resetExploration();
  api.lsSet(api.NEW_BADGE_KEY, {});
  api.seedSectionFirstSeen('cyber', t0.getTime());
  api.seedSectionFirstSeen('lingua', t0.getTime());
  assert.equal(api.isSectionNew('cyber', t0), true, 'Unvisited section must start with New badge');
  api.markSectionSeen('cyber', t0);
  assert.equal(api.isSectionNew('cyber', t0), false, 'Opening a section must remove its New badge immediately');
  assert.equal(api.isSectionNew('lingua', t0), true, 'Unvisited section should still have New badge before 3 days');
  const tAfter3Days = new Date(t0.getTime() + api.NEW_BADGE_TTL_MS + 60_000);
  assert.equal(api.isSectionNew('lingua', tAfter3Days), false, 'New badge must expire after 3 days');

  console.log(`Mascot & Personality smoke passed (25 stickers ordered, section personalities, Chess/live events, evolving interests, battery sprint, Repair Token rescue, calculated curator, situational icon, <=7/day notif cap, 1-5 char Nova rename, 16-mascot icon picker & 3-day New badges verified).`);
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
