import { getSettings, lsGet, lsSet } from './storage';
import { brandText } from './brand';
import { uid, toast } from './utils';
import { emitNovaEvent } from './events';
import { detectAndroidCapabilities, getNativeBatteryInfo, subscribeNativeNetwork } from './androidBridge';
import { buildPersonalizedNudge, getInterestProfile, getInterestSnapshot } from './interestEngine';
import { pickNovaChallenge, previewProactiveStreakGuard, resolveAdaptiveTopicTime, runProactiveStreakGuard, runStreakGuardianCheck } from './novaEngine';
import { getDailyMission, getExplorationCoverage, getLearnedPatterns, getOptimalReturnTime, recordBatterySample } from './activityBrain';
import { getUserDailyPlan, MAX_DAILY_NOTIFICATIONS, moduleCategory } from './dailyCurator';
import { trackNotification } from './notifications';
import { notificationRoute } from './appLinks';

/**
 * Remember the destination of the alert the user is most likely to tap, so a
 * cold start can restore the exact screen even when the native shell only
 * reopens `index.html`.
 */
export function rememberPendingRoute(moduleId?: string, target?: string): void {
  try { lsSet('nova_pending_route', { module: moduleId || 'home', target: target || undefined }); } catch { /* storage blocked */ }
}

export interface Reminder {
  id: string;
  title: string;
  body: string;
  at: string; // ISO datetime
  moduleId?: string;
  target?: string;
  urgency: 'soft' | 'hard' | 'emotional';
  fired?: boolean;
}

export type BridgeKind = 'capacitor' | 'appmint' | 'webtoapk' | 'android' | 'trigger' | 'web' | 'in-app';

interface CapPlugin {
  schedule?: (o: unknown) => Promise<unknown>;
  cancel?: (o: { notifications: { id: number }[] }) => Promise<unknown>;
  requestPermissions?: () => Promise<unknown>;
}
declare global {
  interface Window {
    Capacitor?: { Plugins?: { LocalNotifications?: CapPlugin } };
    AppMint?: { notifications?: { show?: (o: unknown) => unknown; schedule?: (o: unknown) => unknown } };
    WebToApk?: { notify?: (o: unknown) => unknown };
    Android?: { scheduleNotification?: (json: string) => void; cancelNotification?: (id: number) => void };
    NovaNotificationBridge?: { schedule?: (o: unknown) => void; cancel?: (id: string) => void };
    TimestampTrigger?: new (timestamp: number) => unknown;
  }
}

export function supportsNotificationTrigger(): boolean {
  try {
    return typeof Notification !== 'undefined'
      && 'showTrigger' in Notification.prototype
      && typeof window.TimestampTrigger === 'function';
  } catch {
    return false;
  }
}

export function detectBridge(): BridgeKind {
  try {
    if (window.Capacitor?.Plugins?.LocalNotifications?.schedule) return 'capacitor';
    if (window.AppMint?.notifications?.show || window.AppMint?.notifications?.schedule) return 'appmint';
    if (window.WebToApk?.notify) return 'webtoapk';
    if (window.Android?.scheduleNotification || window.NovaNotificationBridge?.schedule) return 'android';
    if ('Notification' in window && Notification.permission === 'granted') {
      return supportsNotificationTrigger() ? 'trigger' : 'web';
    }
  } catch { /* restricted env */ }
  return 'in-app';
}

export const getReminders = () => lsGet<Reminder[]>('nova_reminders', []);
export const saveReminders = (r: Reminder[]) => lsSet('nova_reminders', r);

export interface SmartNudgeTopic {
  id: string;
  label: string;
  defaultTime: string; // HH:MM (24h)
  moduleId: string;
  target?: string;
  titles: string[];
  bodies: string[];
}

export interface SmartNudgePref {
  enabled: boolean;
  time: string; // HH:MM
}

export const SMART_NUDGE_TOPICS: SmartNudgeTopic[] = [
  {
    id: 'personalized',
    label: 'Personalized from your interests',
    defaultTime: '11:00',
    moduleId: 'home',
    titles: ['Picked from your NOVA interests', 'Tailored focus from what you save & explore'],
    bodies: [
      'We adapt this notification to the topics, quotes, and formulas you interact with most.',
      'Your local interest engine highlights drills matching your top active subjects.',
    ],
  },
  {
    id: 'learn-new',
    label: 'Wanna learn new things?',
    defaultTime: '09:30',
    moduleId: 'inspire',
    target: 'facts',
    titles: ['Wanna learn new things?', 'Today’s fresh discovery in NOVA'],
    bodies: [
      'Explore today’s surprising science & computing facts tailored to your interests.',
      'Give 60 seconds to learn 1 high-yield concept offline — no feed noise.',
    ],
  },
  {
    id: 'motivation',
    label: 'Want motivation?',
    defaultTime: '13:00',
    moduleId: 'inspire',
    target: 'quotes',
    titles: ['Want motivation?', 'A focused quote matched to your goals'],
    bodies: [
      'Open motivational quotes tailored to your saved interests — small steady effort compounds.',
      'Tap to view your top motivational & focus quotes right now.',
    ],
  },
  {
    id: 'challenge',
    label: 'NOVA Engine Beat-Me Challenge & Streak Shield',
    defaultTime: '20:30',
    moduleId: 'speedcalc',
    titles: ['NOVA Engine Challenge ready', 'Protect your streak & beat your record'],
    bodies: [
      'Beat your pace across Speed Math, Typing Tutor, Python Lab, Chess or Quick Quiz.',
      '1 focused 2-minute challenge locks in your streak and sharpens reflexes.',
    ],
  },
  {
    id: 'streak-guard',
    label: 'Streak rescue & your best return window',
    defaultTime: '20:45',
    moduleId: 'quickquiz',
    titles: ['Your streak needs 1 short session today', 'Best time to check in is now'],
    bodies: [
      'One 2-minute round keeps your streak alive — NOVA timed this for your learned active hours.',
      'NOVA learned when you usually open the app and will protect your streak at that window.',
    ],
  },
  {
    id: 'discovery-mission',
    label: 'Daily Discovery Mission (explore every corner)',
    defaultTime: '16:00',
    moduleId: 'home',
    titles: ['Today’s Discovery Mission is waiting', 'Explore a new corner of NOVA (+15 XP)'],
    bodies: [
      'Visit today’s suggested section to unlock +15 XP and discover every part of NOVA.',
      'A fresh part of NOVA is picked for you daily — keep your exploration coverage growing.',
    ],
  },
  {
    id: 'howto',
    label: 'How-To Mastery & Study Blueprints',
    defaultTime: '10:30',
    moduleId: 'learningpaths',
    target: 'howto',
    titles: ['How to learn faster & stay ahead', 'Open a quick NOVA How-To blueprint'],
    bodies: [
      'Explore visual steps for fast recall, deep productivity, speed math & better sleep.',
      '1-tap mastery blueprints wired straight into Books, Health & Speed Math.',
    ],
  },
  {
    id: 'python',
    label: 'Want to practice Python?',
    defaultTime: '16:30',
    moduleId: 'pythonlab',
    titles: ['Want to practice Python?', 'Ready for 1 offline Python challenge?'],
    bodies: [
      'Open Python Lab and solve one quick loop, function or list puzzle!',
      'Keep your coding reflexes warm — 3 minutes in Python Lab is enough.',
    ],
  },
  {
    id: 'quiz',
    label: 'Ready for a Quick Quiz?',
    defaultTime: '18:00',
    moduleId: 'quickquiz',
    titles: ['Ready for a Quick Quiz?', '60-second MCQ reflexes check!'],
    bodies: [
      'Answer 5 randomized HSSC-II & GK MCQs right now.',
      'Warm up active recall in Quick Quiz before opening heavy textbooks.',
    ],
  },
  {
    id: 'srs',
    label: 'Review due flashcards',
    defaultTime: '19:30',
    moduleId: 'review',
    titles: ['Flashcards waiting in Review', 'Lock in memory with 2-minute SRS'],
    bodies: [
      'Interleaved spaced repetition strengthens recall right before forgetting hits.',
      'Flip through a handful of due cards and protect your daily streak.',
    ],
  },
  {
    id: 'riddles',
    label: 'Riddle & Chess puzzle break',
    defaultTime: '15:00',
    moduleId: 'brainteasers',
    titles: ['Crack a riddle or chess puzzle?', 'Fresh brain teaser waiting'],
    bodies: [
      'Take a clean 2-minute logic break with today’s riddle or mate-in-2 puzzle.',
      'Sharpen lateral thinking cleanly without endless scrolling.',
    ],
  },
  {
    id: 'exam',
    label: 'FBISE Board & Past Paper check',
    defaultTime: '17:15',
    moduleId: 'examprep',
    titles: ['1 solved past-paper answer today?', 'Stay ahead on board prep'],
    bodies: [
      'Review Weak-Topic Smart Radar and turn one tough chapter green.',
      'Practice 1 short solved answer or mock section in Exam Hall.',
    ],
  },
  {
    id: 'lifeos',
    label: 'Evening reflection & Life OS',
    defaultTime: '21:00',
    moduleId: 'lifeos',
    titles: ['Evening check-in & tomorrow’s plan', 'Wind down with Life OS'],
    bodies: [
      'Tick off today’s habits, record a quick voice/text note, and pick tomorrow’s top task.',
      'Close the day peacefully with clarity for tomorrow.',
    ],
  },
  {
    id: 'mathspeed',
    label: 'Wanna strengthen math speed?',
    defaultTime: '14:15',
    moduleId: 'speedcalc',
    titles: ['Wanna strengthen math speed?', '60-second mental math sprint?'],
    bodies: [
      'Sharpen Vedic multiplication, squares & percentage shortcuts in Speed Calculations.',
      'Boost your calculation speed for exams in just 2 focused minutes.',
    ],
  },
  {
    id: 'typing',
    label: 'Sharpen typing speed & accuracy?',
    defaultTime: '15:45',
    moduleId: 'typing',
    titles: ['Want faster typing & WPM?', '2-minute Typing Tutor drill'],
    bodies: [
      'Practise touch typing offline and beat your personal accuracy & WPM record.',
      'Build effortless coding and writing fluency with a short warmup.',
    ],
  },
  {
    id: 'worldatlas',
    label: 'Explore World Map & Capitals?',
    defaultTime: '17:00',
    moduleId: 'worldmap',
    titles: ['Want to explore the World Atlas?', 'Discover a new strait or capital'],
    bodies: [
      'Pin a new country, flag, or wildlife zone across NOVA’s 105-place offline atlas.',
      'Play a 60-second Capitals Blitz challenge right now.',
    ],
  },
  {
    id: 'vocab',
    label: 'Build English vocabulary & idioms?',
    defaultTime: '11:30',
    moduleId: 'english',
    titles: ['Build your English vocabulary?', 'Learn 3 crisp academic words'],
    bodies: [
      'Open English Course offline to master high-utility vocabulary & grammar rules.',
      'Tighten idioms, prepositions, and sentence mechanics cleanly in 2 minutes.',
    ],
  },
  {
    id: 'formulas',
    label: 'Quick Formula Arena drill?',
    defaultTime: '20:15',
    moduleId: 'formulas',
    target: 'arena',
    titles: ['Ready for Formula Vault Arena?', 'Lock in Physics & Math equations'],
    bodies: [
      'Challenge Recall or Apply mode across 400 formulas & 47 memory techniques.',
      'Turn weak formulas into instant exam muscle memory.',
    ],
  },
  {
    id: 'player-recap',
    label: 'Listening recap & most played',
    defaultTime: '21:30',
    moduleId: 'media',
    target: 'recaps',
    titles: ['Your listening recap is ready', 'See what you played most this week'],
    bodies: [
      'Open Media Player → Recaps for weekly, monthly and yearly listening totals, top songs and playlists.',
      'Your most-played tracks from the last 7 days are waiting in Media Player.',
    ],
  },
  {
    id: 'backup-fresh',
    label: 'Backup & restore check',
    defaultTime: '12:30',
    moduleId: 'settings',
    target: 'backup',
    titles: ['Back up your NOVA progress', 'Your notes deserve a fresh backup'],
    bodies: [
      'Export a checksum-verified backup so XP, flashcards and notes survive a reinstall.',
      'One tap creates an AES-256-GCM encrypted backup on this phone.',
    ],
  },
  {
    id: 'prayer',
    label: 'Prayer times & Quran goal',
    defaultTime: '05:15',
    moduleId: 'quran',
    target: 'prayer',
    titles: ['Prayer times for today', 'A quiet minute with the Quran'],
    bodies: [
      'Check today’s prayer times and qibla, then set your reading goal.',
      'Open Quran & Islamic Studies for verses, duas and prayer reminders.',
    ],
  },
  {
    id: 'hydration',
    label: 'Hydration & desk reset',
    defaultTime: '12:45',
    moduleId: 'health',
    target: 'tools',
    titles: ['Water break & 5-minute desk reset', 'Stand up, stretch, drink water'],
    bodies: [
      'Use the 5-minute desk reset timer and log today’s hydration estimate.',
      'A short movement break keeps your focus sharp for the next study block.',
    ],
  },
  {
    id: 'security',
    label: 'App Lock & privacy check',
    defaultTime: '08:15',
    moduleId: 'settings',
    target: 'applock',
    titles: ['Lock NOVA before you hand over your phone', 'Your private notes stay private'],
    bodies: [
      'Set or verify the App Lock PIN, pattern or biometric barrier in Settings.',
      'A 30-second privacy check protects your notes, backups and study history.',
    ],
  },
  {
    id: 'lingua',
    label: 'Learn 3 new language phrases',
    defaultTime: '19:00',
    moduleId: 'lingua',
    titles: ['3 new phrases await in Lingua', 'A tiny language win for today'],
    bodies: [
      'Open Lingua Studio and practise a phrase pack in Arabic, Spanish, French or a heritage language.',
      'Save a phrase as a flashcard so Review brings it back tomorrow.',
    ],
  },
  {
    id: 'winddown',
    label: 'Night wind-down & sleep plan',
    defaultTime: '22:15',
    moduleId: 'health',
    target: 'mind',
    titles: ['Wind down for tomorrow', 'Plan sleep, protect your streak'],
    bodies: [
      'Check the sleep-cycle bedtime planner, close today’s habits and pick one task for tomorrow.',
      'A calm 5-minute close-out beats another late-night scroll.',
    ],
  },
  {
    id: 'exam-datesheet',
    label: 'Date sheet & board countdown',
    defaultTime: '07:30',
    moduleId: 'examprep',
    target: 'datesheet',
    titles: ['Board countdown & date sheet check', 'One paper closer — check your dates'],
    bodies: [
      'Review your saved date sheet, paper countdown and queued reminders in Exam Prep.',
      'Confirm the next paper date, then plan two focused study blocks around it.',
    ],
  },
];

export type EventTriggerKind = 'battery_drop' | 'battery_charge' | 'storage_high' | 'net_online';

export interface EventTriggerRule {
  id: string;
  kind: EventTriggerKind;
  label: string;
  enabled: boolean;
  threshold?: number; // % for battery or storage
  title: string;
  body: string;
  moduleId: string;
  target?: string;
}

export const DEFAULT_EVENT_TRIGGERS: EventTriggerRule[] = [
  {
    id: 'ev-bat-26',
    kind: 'battery_drop',
    label: 'Battery drops to 26% (discharging)',
    enabled: true,
    threshold: 26,
    title: 'Battery at 26%',
    body: 'Save your open notes, export a quick backup, or turn on Low-Power Lite mode.',
    moduleId: 'settings',
    target: 'experimental',
  },
  {
    id: 'ev-bat-15',
    kind: 'battery_drop',
    label: 'Battery critical at 15%',
    enabled: false,
    threshold: 15,
    title: 'Battery at 15% — Low Power Advisory',
    body: 'Your device battery is getting low. Protect your study progress now.',
    moduleId: 'settings',
    target: 'backup',
  },
  {
    id: 'ev-bat-90',
    kind: 'battery_charge',
    label: 'Battery reaches 90% while charging',
    enabled: false,
    threshold: 90,
    title: 'Battery reached 90%',
    body: 'Charged and ready for an uninterrupted offline study block.',
    moduleId: 'planner',
  },
  {
    id: 'ev-net-on',
    kind: 'net_online',
    label: 'Connection restored (back online)',
    enabled: false,
    title: 'Back Online',
    body: 'Network connected — World Desk weather/news & Arroxy downloads are available.',
    moduleId: 'worlddesk',
  },
  {
    id: 'ev-storage-80',
    kind: 'storage_high',
    label: 'Device WebView storage hits 80%',
    enabled: true,
    threshold: 80,
    title: 'Storage usage above 80%',
    body: 'Export an encrypted AES-256-GCM backup to stay ahead of WebView quota limits.',
    moduleId: 'settings',
    target: 'backup',
  },
];

export function getEventTriggers(): EventTriggerRule[] {
  const saved = lsGet<EventTriggerRule[] | null>('nova_event_triggers', null);
  if (!Array.isArray(saved) || saved.length === 0) return DEFAULT_EVENT_TRIGGERS;
  return saved;
}

export function saveEventTriggers(rules: EventTriggerRule[]): void {
  lsSet('nova_event_triggers', rules);
}

export function addBatteryEventTrigger(pct: number, mode: 'battery_drop' | 'battery_charge'): EventTriggerRule[] {
  const cleanPct = Math.min(99, Math.max(5, Math.round(pct)));
  const current = getEventTriggers();
  const next: EventTriggerRule = {
    id: `ev-bat-${mode === 'battery_charge' ? 'chg' : 'drop'}-${cleanPct}-${uid().slice(0, 4)}`,
    kind: mode,
    label: mode === 'battery_drop' ? `Battery drops to ${cleanPct}% (discharging)` : `Battery reaches ${cleanPct}% while charging`,
    enabled: true,
    threshold: cleanPct,
    title: mode === 'battery_drop' ? `Battery at ${cleanPct}%` : `Battery charged to ${cleanPct}%`,
    body: mode === 'battery_drop'
      ? 'Consider saving work, backing up data, or enabling Low-Power Lite mode.'
      : 'Charge target reached — ready to unplug and save battery health.',
    moduleId: 'settings',
    target: mode === 'battery_drop' ? 'backup' : 'experimental',
  };
  const updated = [...current, next];
  saveEventTriggers(updated);
  return updated;
}

export function removeEventTrigger(id: string): EventTriggerRule[] {
  const updated = getEventTriggers().filter(r => r.id !== id);
  saveEventTriggers(updated);
  return updated;
}

const armedTriggers = new Set<string>(); // tracks rules already fired until reset by hysteresis

const armNudgeCapKey = 'nova_notif_daily_counts';

export function getDailyNotificationBudgetStatus(now = new Date()): { sentToday: number; cap: number; remaining: number } {
  const plan = getUserDailyPlan();
  const cap = Math.max(1, Math.min(MAX_DAILY_NOTIFICATIONS, plan.dailyNotifCap || MAX_DAILY_NOTIFICATIONS));
  const counts = lsGet<Record<string, number>>(armNudgeCapKey, {});
  const key = localDayKey(now);
  const sentToday = Math.max(0, Number(counts?.[key]) || 0);
  return { sentToday, cap, remaining: Math.max(0, cap - sentToday) };
}

function recordAutomatedNotifSent(now = new Date()): number {
  const counts = lsGet<Record<string, number>>(armNudgeCapKey, {});
  const key = localDayKey(now);
  const nextCount = Math.max(0, Number(counts?.[key]) || 0) + 1;
  const recentKeys = Object.keys({ ...counts, [key]: nextCount }).sort().slice(-14);
  const trimmed: Record<string, number> = {};
  for (const k of recentKeys) trimmed[k] = k === key ? nextCount : counts[k];
  lsSet(armNudgeCapKey, trimmed);
  return nextCount;
}

function smartTopicPriority(topic: SmartNudgeTopic, plan: ReturnType<typeof getUserDailyPlan>): number {
  const baseMap: Record<string, number> = {
    'streak-guard': 100,
    'discovery-mission': 92,
    'exam-datesheet': 88,
    exam: 86,
    personalized: 84,
    challenge: 80,
    srs: 76,
    quiz: 74,
    python: 72,
    mathspeed: 70,
    lingua: 68,
    lifeos: 66,
  };
  let prio = baseMap[topic.id] ?? 60;
  const cat = moduleCategory(topic.moduleId);
  if (cat === 'study' && plan.studyPct >= 30) prio += 12;
  if (cat === 'learning' && plan.learningPct >= 20) prio += 10;
  if (cat === 'fun' && plan.funPct >= 15) prio += 8;
  if (topic.id === 'python' && plan.learningFocus.includes('coding')) prio += 14;
  if (topic.id === 'lingua' && plan.learningFocus.includes('languages')) prio += 14;
  if (topic.id === 'cyber' && plan.learningFocus.includes('hacking')) prio += 14;
  return prio;
}

function fireEventTrigger(rule: EventTriggerRule, actualLabel?: string): void {
  const title = actualLabel || rule.title;
  const mascot = rule.kind === 'battery_drop' ? 'surprised' : rule.kind === 'battery_charge' ? 'excited' : 'happy';
  toast(title, { body: rule.body, moduleId: rule.moduleId, target: rule.target, urgency: 'hard', mascot });
  if (getDailyNotificationBudgetStatus().remaining > 0) {
    recordAutomatedNotifSent();
    showWebOrSwNotification(title, rule.body, `nova-ev-${rule.id}`, rule.moduleId, rule.target);
  }
  try {
    window.dispatchEvent(new CustomEvent('nova:event-trigger', { detail: { rule, title } }));
  } catch { /* ignore */ }
}

/** Evaluates all enabled battery drop/charge triggers with hysteresis against a percentage (0-100). */
export function evaluateBatteryLevel(pct: number, charging: boolean, ignoreHysteresis = false): EventTriggerRule[] {
  const fired: EventTriggerRule[] = [];
  const rules = getEventTriggers();
  for (const r of rules) {
    if (!r.enabled || typeof r.threshold !== 'number') continue;
    if (r.kind === 'battery_drop') {
      if (!charging && pct <= r.threshold) {
        if (ignoreHysteresis || !armedTriggers.has(r.id)) {
          armedTriggers.add(r.id);
          fired.push(r);
          fireEventTrigger(r, `Battery at ${Math.round(pct)}%`);
        }
      } else if (charging || pct > r.threshold + 4) {
        armedTriggers.delete(r.id);
      }
    } else if (r.kind === 'battery_charge') {
      if (charging && pct >= r.threshold) {
        if (ignoreHysteresis || !armedTriggers.has(r.id)) {
          armedTriggers.add(r.id);
          fired.push(r);
          fireEventTrigger(r, `Battery at ${Math.round(pct)}% (charging)`);
        }
      } else if (!charging || pct < r.threshold - 4) {
        armedTriggers.delete(r.id);
      }
    }
  }
  return fired;
}

export const LOW_BATTERY_SAVER_THRESHOLD = 26;

export interface BatteryTelemetry {
  supported: boolean;
  levelPct: number | null;
  charging: boolean | null;
}

export interface BatterySaverStatus {
  active: boolean;
  auto: boolean;
  manual: boolean;
  thresholdPct: number;
  levelPct: number | null;
  charging: boolean | null;
}

let cachedBattery: BatteryTelemetry = { supported: false, levelPct: null, charging: null };
let batterySaverActive = false;
let batterySaverAnnounced = false;
export const getLiveBatteryInfo = (): BatteryTelemetry => cachedBattery;

export function getBatterySaverStatus(): BatterySaverStatus {
  const settingsRaw = lsGet<{ experimental?: { batteryAwareLite?: boolean; lowPowerMode?: boolean } }>('nova_settings', {});
  const manual = !!settingsRaw.experimental?.lowPowerMode;
  const autoEnabled = settingsRaw.experimental?.batteryAwareLite !== false;
  const auto = autoEnabled && batterySaverActive;
  return {
    active: auto || manual,
    auto,
    manual,
    thresholdPct: LOW_BATTERY_SAVER_THRESHOLD,
    levelPct: cachedBattery.levelPct,
    charging: cachedBattery.charging,
  };
}

/** Engages or clears low-battery power saver rendering & eco timers when battery drops to <= 26%. */
export function syncAutoBatterySaver(
  pct: number | null = cachedBattery.levelPct,
  charging: boolean | null = cachedBattery.charging,
  announce = true,
): BatterySaverStatus {
  const settingsRaw = lsGet<{ experimental?: { batteryAwareLite?: boolean; lowPowerMode?: boolean } }>('nova_settings', {});
  const autoEnabled = settingsRaw.experimental?.batteryAwareLite !== false;
  const manual = !!settingsRaw.experimental?.lowPowerMode;
  const shouldAutoSave = autoEnabled && pct !== null && charging === false && pct <= LOW_BATTERY_SAVER_THRESHOLD;
  const root = typeof document !== 'undefined' ? document.documentElement : null;

  if (shouldAutoSave) {
    batterySaverActive = true;
    root?.setAttribute?.('data-battery-saver', '1');
    root?.setAttribute?.('data-perf', 'lite');
    if (announce && !batterySaverAnnounced) {
      batterySaverAnnounced = true;
      toast(brandText(`NOVA Battery Saver Active (${Math.round(pct!)}%)`), {
        body: 'Animations reduced, glows paused & timers slowed automatically to save power.',
        moduleId: 'settings',
        target: 'experimental',
        mascot: 'sleeping',
      });
    }
  } else {
    const wasAuto = batterySaverActive;
    batterySaverActive = false;
    root?.removeAttribute?.('data-battery-saver');
    if (!manual) root?.removeAttribute?.('data-perf');
    if (charging === true || (pct !== null && pct > LOW_BATTERY_SAVER_THRESHOLD + 4)) {
      if (wasAuto && announce && batterySaverAnnounced) {
        toast('Battery Saver Paused', {
          body: charging ? 'Charger connected — full visual mode restored.' : `Battery at ${Math.round(pct!)}% — full visual mode restored.`,
          mascot: 'happy',
        });
      }
      batterySaverAnnounced = false;
    }
  }
  const status = getBatterySaverStatus();
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('nova:battery-saver', { detail: status }));
  }
  return status;
}

export function simulateBatteryEvent(pct = 26, charging = false): EventTriggerRule[] {
  cachedBattery = { supported: true, levelPct: Math.round(pct), charging };
  try { recordBatterySample(Math.round(pct), charging); } catch { /* activity learning optional */ }
  const fired = evaluateBatteryLevel(pct, charging, true);
  syncAutoBatterySaver(cachedBattery.levelPct, charging, true);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('nova:battery', { detail: cachedBattery }));
  }
  return fired;
}

export function defaultSmartNudgePrefs(): Record<string, SmartNudgePref> {
  const out: Record<string, SmartNudgePref> = {};
  for (const t of SMART_NUDGE_TOPICS) out[t.id] = { enabled: false, time: t.defaultTime };
  return out;
}

export function getSmartNudgePrefs(): Record<string, SmartNudgePref> {
  const saved = lsGet<Record<string, Partial<SmartNudgePref>>>('nova_nudge_prefs', {});
  const base = defaultSmartNudgePrefs();
  for (const t of SMART_NUDGE_TOPICS) {
    if (saved[t.id]) {
      base[t.id] = {
        enabled: !!saved[t.id].enabled,
        time: /^\d{2}:\d{2}$/.test(String(saved[t.id].time ?? '')) ? String(saved[t.id].time) : t.defaultTime,
      };
    }
  }
  return base;
}

export function saveSmartNudgePrefs(prefs: Record<string, SmartNudgePref>): void {
  lsSet('nova_nudge_prefs', prefs);
  void syncNativeReminders();
}

export function setAllSmartNudges(enabled: boolean): Record<string, SmartNudgePref> {
  const cur = getSmartNudgePrefs();
  const next: Record<string, SmartNudgePref> = {};
  for (const t of SMART_NUDGE_TOPICS) next[t.id] = { enabled, time: cur[t.id]?.time ?? t.defaultTime };
  saveSmartNudgePrefs(next);
  return next;
}

/** Turns on Streak Guard + Daily Discovery alerts tuned to the user's learned open rhythm. */
export function enableProactiveRetentionAlerts(): Record<string, SmartNudgePref> {
  const cur = getSmartNudgePrefs();
  const learned = getOptimalReturnTime();
  const next: Record<string, SmartNudgePref> = {
    ...cur,
    'streak-guard': { enabled: true, time: cur['streak-guard']?.time ?? learned.hhmm },
    'discovery-mission': { enabled: true, time: cur['discovery-mission']?.time ?? '16:00' },
  };
  saveSmartNudgePrefs(next);
  return next;
}

export function firePersonalizedInterestAlert(): ReturnType<typeof buildPersonalizedNudge> {
  const nudge = buildPersonalizedNudge();
  rememberPendingRoute(nudge.moduleId, nudge.target);
  toast(nudge.title, { body: nudge.body, moduleId: nudge.moduleId, target: nudge.target, urgency: 'soft' });
  if (getDailyNotificationBudgetStatus().remaining > 0) {
    recordAutomatedNotifSent();
    showWebOrSwNotification(nudge.title, nudge.body, 'nova-interest-nudge', nudge.moduleId, nudge.target);
  }
  return nudge;
}

function resolveTopicPayloadRaw(topic: SmartNudgeTopic, dayIdx: number): { title: string; body: string; moduleId: string; target?: string; mascot?: string } {
  if (topic.id === 'personalized') {
    const p = buildPersonalizedNudge();
    return { title: p.title, body: p.body, moduleId: p.moduleId, target: p.target };
  }
  if (topic.id === 'streak-guard') {
    const guard = previewProactiveStreakGuard();
    const patterns = getLearnedPatterns();
    if (guard.status === 'protect-today') {
      return {
        title: `Protect your ${guard.streak}-day streak today`,
        body: `One 2-minute round keeps it alive. Your best check-in window: ${patterns.nextBestWindow.label}.`,
        moduleId: guard.ctaModule,
        mascot: 'surprised',
      };
    }
    if (guard.status === 'broken' || guard.status === 'fresh') {
      return {
        title: guard.status === 'broken' ? 'Let’s rebuild your streak — one tiny step' : 'Your next check-in window is ready',
        body: patterns.risk === 'lapsed' || patterns.risk === 'critical'
          ? 'No guilt — a 2-minute quiz restarts everything and NOVA will adapt to your rhythm.'
          : `Open at ${patterns.nextBestWindow.label} when your focus is strongest. ${patterns.batteryInsight}`,
        moduleId: guard.status === 'broken' ? 'dailyquest' : guard.ctaModule,
        mascot: guard.status === 'broken' ? 'sad' : 'welcome',
      };
    }
    return {
      title: guard.status === 'shielded' ? 'Streak protected — keep it rolling!' : `Check-in window: ${patterns.nextBestWindow.label}`,
      body: guard.status === 'shielded'
        ? `${guard.message} ${patterns.batteryInsight}`
        : `${patterns.signalSummary}.${(guard.repairTokens ?? 0) > 0 ? ` ${guard.repairTokens} Repair Token${guard.repairTokens === 1 ? '' : 's'} banked.` : ''}`,
      moduleId: guard.status === 'shielded' ? guard.ctaModule : 'home',
      mascot: 'confident',
    };
  }
  if (topic.id === 'discovery-mission') {
    const mode = getSettings().contentMode;
    const mission = getDailyMission(mode, getSettings());
    if (mission.completed) {
      const coverage = getExplorationCoverage(mode, getSettings());
      return {
        title: `You explored ${coverage.visitedCount}/${coverage.total} sections of NOVA`,
        body: `${mission.name} is done for today. Keep discovering — every new section counts.`,
        moduleId: 'home',
        mascot: 'happy',
      };
    }
    return {
      title: `Discovery Mission · ${mission.name}`,
      body: `${mission.reason} Visit ${mission.name} for +${mission.xp} XP.`,
      moduleId: mission.moduleId,
      mascot: 'excited',
    };
  }
  if (topic.id === 'exam') {
    const s = lsGet<{ examSeasonMode?: string }>('nova_settings', {});
    const mode = s.examSeasonMode;
    if (mode === 'exams-near') {
      return {
        title: 'Exams Are Near · Lock Your Date Sheet',
        body: 'Search the FBISE date sheet online, save your paper dates, and audit weak chapters.',
        moduleId: 'examprep',
        target: 'datesheet',
      };
    }
    if (mode === 'grinding') {
      return {
        title: 'Grinding Starts · Deep Study Block',
        body: 'Stay locked in: drill weak SLO concepts, clear due Review cards, and notify friends/family your study hours.',
        moduleId: 'examprep',
      };
    }
    if (mode === 'during-exams') {
      return {
        title: 'During Exams · Next Paper Focus',
        body: 'Quickly refresh key formulas and open mistakes, then rest well before the hall.',
        moduleId: 'formulas',
        target: 'arena',
      };
    }
    if (mode === 'done-results') {
      return {
        title: 'Exams Done · Check Expected Result Date',
        body: 'Tap to run a web search for official FBISE result dates and alerts.',
        moduleId: 'examprep',
        target: 'results',
      };
    }
  }
  if (topic.id === 'motivation') {
    const snap = getInterestSnapshot();
    const topLabel = snap.ranked[0]?.score > 0 ? snap.ranked[0].label : 'Focus & Mastery';
    return {
      title: topic.titles[dayIdx % topic.titles.length],
      body: snap.profile.enabled
        ? `Curated for your ${topLabel} interest — tap to read motivational & saved quotes.`
        : topic.bodies[dayIdx % topic.bodies.length],
      moduleId: 'inspire',
      target: 'quotes',
    };
  }
  if (topic.id === 'challenge') {
    const ch = pickNovaChallenge(dayIdx);
    const guard = runStreakGuardianCheck(false);
    const proactive = previewProactiveStreakGuard();
    const tokens = proactive.repairTokens ?? 0;
    return {
      title: guard.status === 'protect-today' ? `${guard.streak}-day streak check · ${ch.sectionLabel}` : `Can you beat NOVA in ${ch.sectionLabel}?`,
      body: `${ch.title} (+${ch.xpBonus} XP challenge)${tokens > 0 ? ` · ${tokens} Repair Token${tokens === 1 ? '' : 's'} banked` : ''}`,
      moduleId: ch.moduleId,
      target: ch.target,
      mascot: 'confident',
    };
  }
  return {
    title: topic.titles[dayIdx % topic.titles.length],
    body: topic.bodies[dayIdx % topic.bodies.length],
    moduleId: topic.moduleId,
    target: topic.target,
  };
}

/** Applies the editable app name to every generated smart-notification title and body. */
function resolveTopicPayload(topic: SmartNudgeTopic, dayIdx: number): { title: string; body: string; moduleId: string; target?: string; mascot?: string } {
  const payload = resolveTopicPayloadRaw(topic, dayIdx);
  return { ...payload, title: brandText(payload.title), body: brandText(payload.body) };
}

export function fireSampleSmartNudge(topicId?: string): SmartNudgeTopic {
  const topic = SMART_NUDGE_TOPICS.find(t => t.id === topicId)
    ?? SMART_NUDGE_TOPICS[Math.floor(Math.random() * SMART_NUDGE_TOPICS.length)];
  const daySeed = Math.floor(Date.now() / 86400000);
  if (topic.id === 'personalized' || (!topicId && getInterestProfile().enabled && Math.random() < 0.35)) {
    const p = buildPersonalizedNudge();
    rememberPendingRoute(p.moduleId, p.target);
    toast(p.title, { body: p.body, moduleId: p.moduleId, target: p.target, urgency: 'soft' });
    showWebOrSwNotification(p.title, p.body, `nova-nudge-sample-${topic.id}`, p.moduleId, p.target);
    return topic;
  }
  const resolved = resolveTopicPayload(topic, daySeed);
  toast(resolved.title, { body: resolved.body, moduleId: resolved.moduleId, target: resolved.target, urgency: 'soft', mascot: resolved.mascot });
  showWebOrSwNotification(resolved.title, resolved.body, `nova-nudge-sample-${topic.id}`, resolved.moduleId, resolved.target);
  return topic;
}

export function buildUpcomingSmartSlots(daysAhead = 4): {
  topicId: string;
  tag: string;
  capId: number;
  title: string;
  body: string;
  atMs: number;
  moduleId: string;
  target?: string;
}[] {
  const prefs = getSmartNudgePrefs();
  const plan = getUserDailyPlan();
  const capPerDay = Math.max(1, Math.min(MAX_DAILY_NOTIFICATIONS, plan.dailyNotifCap || MAX_DAILY_NOTIFICATIONS));
  const now = new Date();
  const todayStr = localDayKey(now);
  const budget = getDailyNotificationBudgetStatus(now);
  const rawSlots: { topicId: string; tag: string; capId: number; title: string; body: string; atMs: number; moduleId: string; target?: string; dayStr: string; prio: number }[] = [];
  for (let d = 0; d < daysAhead; d++) {
    for (let idx = 0; idx < SMART_NUDGE_TOPICS.length; idx++) {
      const topic = SMART_NUDGE_TOPICS[idx];
      const p = prefs[topic.id];
      if (!p?.enabled) continue;
      const effTime = resolveAdaptiveTopicTime(p.time || topic.defaultTime, topic.defaultTime, idx);
      const [hh, mm] = effTime.split(':').map(Number);
      const fireDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + d, hh || 9, mm || 0, 0, 0);
      if (fireDate.getTime() <= Date.now() + 10000) continue;
      const dayIndex = Math.floor(fireDate.getTime() / 86400000);
      const resolved = resolveTopicPayload(topic, dayIndex);
      const dayStr = localDayKey(fireDate);
      const tag = `nova-smart-${topic.id}-${dayStr.replace(/-/g, '')}`;
      rawSlots.push({
        topicId: topic.id,
        tag,
        capId: 200000 + (Math.abs(hashCode(tag)) % 700000),
        title: resolved.title,
        body: resolved.body,
        atMs: fireDate.getTime(),
        moduleId: resolved.moduleId,
        target: resolved.target,
        dayStr,
        prio: smartTopicPriority(topic, plan),
      });
    }
  }
  // Enforce <= 7 notifications per calendar day, keeping highest-value user-centered alerts first.
  const byDay = new Map<string, typeof rawSlots>();
  for (const s of rawSlots) {
    const list = byDay.get(s.dayStr) ?? [];
    list.push(s);
    byDay.set(s.dayStr, list);
  }
  const capped: { topicId: string; tag: string; capId: number; title: string; body: string; atMs: number; moduleId: string; target?: string }[] = [];
  for (const [dayStr, list] of byDay.entries()) {
    const allow = dayStr === todayStr ? budget.remaining : capPerDay;
    if (allow <= 0) continue;
    const chosen = list
      .sort((a, b) => b.prio - a.prio || a.atMs - b.atMs)
      .slice(0, allow);
    for (const { dayStr: _d, prio: _p, ...rest } of chosen) capped.push(rest);
  }
  return capped.sort((a, b) => a.atMs - b.atMs);
}

let exactTimerId: number | null = null;
function scheduleNextExactTimer(): void {
  if (typeof window === 'undefined') return;
  if (exactTimerId !== null) {
    window.clearTimeout(exactTimerId);
    exactTimerId = null;
  }
  const now = Date.now();
  let earliest = Infinity;
  for (const r of getReminders()) {
    if (r.fired) continue;
    const t = new Date(r.at).getTime();
    if (Number.isFinite(t) && t < earliest) earliest = t;
  }
  if (!Number.isFinite(earliest)) return;
  const delay = Math.max(250, Math.min(earliest - now, 2_147_000_000));
  exactTimerId = window.setTimeout(() => {
    exactTimerId = null;
    checkDue();
  }, delay);
}

export function addReminder(r: Omit<Reminder, 'id'>): Reminder {
  const rem: Reminder = { ...r, id: uid() };
  saveReminders([...getReminders(), rem]);
  scheduleNextExactTimer();
  void syncNativeReminders();
  return rem;
}
export function removeReminder(id: string) {
  saveReminders(getReminders().filter(r => r.id !== id));
  scheduleNextExactTimer();
  try {
    const capId = Math.abs(hashCode(id)) % 100000;
    void window.Capacitor?.Plugins?.LocalNotifications?.cancel?.({ notifications: [{ id: capId }] });
    window.Android?.cancelNotification?.(capId);
    window.NovaNotificationBridge?.cancel?.(id);
  } catch { /* ignore */ }
  void syncNativeReminders();
}

/** Create a fresh follow-up from an existing reminder without losing its history. */
export function snoozeReminder(id: string, minutes = 10): Reminder | null {
  const list = getReminders();
  const original = list.find(r => r.id === id);
  if (!original || !Number.isFinite(minutes) || minutes < 1) return null;
  // Mark the original as handled so it cannot fire again after the snooze.
  if (!original.fired) original.fired = true;
  const next: Reminder = {
    ...original,
    id: uid(),
    at: new Date(Date.now() + Math.round(minutes) * 60000).toISOString(),
    fired: false,
  };
  saveReminders([...list, next]);
  scheduleNextExactTimer();
  void syncNativeReminders();
  return next;
}

/** How many days of smart nudges the native APK alarm queue keeps armed while NOVA stays closed. */
const NATIVE_SMART_DAYS = 7;
/** Tracks which request codes are currently armed natively so stale alarms can be cancelled cleanly. */
const NATIVE_ARMED_KEY = 'nova_native_armed';
let lastNativeSyncAt = 0;

interface NativeArmedState {
  ids: number[];
  reminders: Record<string, number>;
}

function readNativeArmed(): NativeArmedState {
  const raw = lsGet<Partial<NativeArmedState> | null>(NATIVE_ARMED_KEY, null);
  const ids = Array.isArray(raw?.ids) ? raw!.ids.filter((n): n is number => typeof n === 'number' && Number.isFinite(n)) : [];
  const reminders: Record<string, number> = {};
  if (raw?.reminders && typeof raw.reminders === 'object') {
    for (const [k, v] of Object.entries(raw.reminders)) {
      if (typeof v === 'number' && Number.isFinite(v)) reminders[k] = v;
    }
  }
  return { ids, reminders };
}

function localDayKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Push all pending reminders + enabled smart nudges to whichever native / closed-app trigger bridge exists. */
export async function syncNativeReminders(): Promise<BridgeKind> {
  const kind = detectBridge();
  const pending = getReminders().filter(r => !r.fired && new Date(r.at).getTime() > Date.now());
  const smartSlots = buildUpcomingSmartSlots(4);
  try {
    if (kind === 'capacitor') {
      const notifications = [
        ...pending.map(r => {
          const route = notificationRoute(r.moduleId ?? 'home', r.target);
          return {
            id: Math.abs(hashCode(r.id)) % 100000,
            title: r.title,
            body: r.body || brandText('Scheduled by our NOVA notification engine.'),
            schedule: { at: new Date(r.at), allowWhileIdle: true },
            smallIcon: 'ic_stat_icon',
            channelId: 'nova',
            extra: {
              novaTarget: JSON.stringify({ module: route.module, target: route.target ?? '' }),
              novaModule: route.module,
              target: route.target ?? '',
              url: route.url,
            },
          };
        }),
        ...smartSlots.map(s => {
          const route = notificationRoute(s.moduleId, s.target);
          return {
            id: s.capId,
            title: s.title,
            body: s.body,
            schedule: { at: new Date(s.atMs), allowWhileIdle: true },
            smallIcon: 'ic_stat_icon',
            channelId: 'nova',
            extra: {
              novaTarget: JSON.stringify({ module: route.module, target: route.target ?? '' }),
              novaModule: route.module,
              target: route.target ?? '',
              url: route.url,
            },
          };
        }),
      ];
      if (notifications.length) await window.Capacitor!.Plugins!.LocalNotifications!.schedule!({ notifications });
    } else if (kind === 'appmint') {
      for (const r of pending) {
        const route = notificationRoute(r.moduleId ?? 'home', r.target);
        const payload = {
          title: r.title,
          body: r.body || brandText('NOVA reminder'),
          at: r.at,
          timestamp: new Date(r.at).getTime(),
          extra: { novaTarget: JSON.stringify({ module: route.module, target: route.target ?? '' }), novaModule: route.module, target: route.target ?? '', url: route.url },
        };
        if (window.AppMint?.notifications?.schedule) window.AppMint.notifications.schedule(payload);
        else window.AppMint?.notifications?.show?.(payload);
      }
      for (const s of smartSlots.slice(0, 12)) {
        const route = notificationRoute(s.moduleId, s.target);
        const payload = {
          title: s.title, body: s.body, at: new Date(s.atMs).toISOString(), timestamp: s.atMs,
          extra: { novaTarget: JSON.stringify({ module: route.module, target: route.target ?? '' }), novaModule: route.module, target: route.target ?? '', url: route.url },
        };
        if (window.AppMint?.notifications?.schedule) window.AppMint.notifications.schedule(payload);
      }
    } else if (kind === 'webtoapk') {
      for (const r of pending) {
        const route = notificationRoute(r.moduleId ?? 'home', r.target);
        window.WebToApk!.notify!({ title: r.title, body: r.body, at: r.at, url: route.url, module: route.module, target: route.target ?? '' });
      }
    } else if (kind === 'android') {
      const android = window.Android;
      // Native APK alarms survive the app being swiped away, so keep a full week of
      // smart prompts armed in AlarmManager (re-armed every time NOVA opens).
      const nativeSlots = buildUpcomingSmartSlots(NATIVE_SMART_DAYS);
      const prev = readNativeArmed();
      const nextIds = new Set<number>();
      const nextReminders: Record<string, number> = {};
      for (const r of pending) {
        const route = notificationRoute(r.moduleId ?? 'home', r.target);
        const id = Math.abs(hashCode(r.id)) % 100000;
        const atMs = new Date(r.at).getTime();
        const payload = {
          id,
          key: r.id, title: r.title, body: r.body || brandText('NOVA reminder'),
          atMs,
          module: route.module, novaModule: route.module,
          target: route.target ?? '', url: route.url,
        };
        nextIds.add(id);
        if (android?.scheduleNotification) nextReminders[r.id] = atMs;
        window.NovaNotificationBridge?.schedule?.(payload);
        android?.scheduleNotification?.(JSON.stringify(payload));
      }
      for (const s of nativeSlots) {
        const route = notificationRoute(s.moduleId, s.target);
        const payload = {
          id: s.capId, key: s.tag, title: s.title, body: s.body, atMs: s.atMs,
          module: route.module, novaModule: route.module, target: route.target ?? '', url: route.url,
        };
        nextIds.add(s.capId);
        window.NovaNotificationBridge?.schedule?.(payload);
        android?.scheduleNotification?.(JSON.stringify(payload));
      }
      // Cancel alarms that were armed last time but are no longer wanted
      // (removed reminders, disabled prompts, changed prompt times).
      for (const oldId of prev.ids) {
        if (nextIds.has(oldId)) continue;
        try { android?.cancelNotification?.(oldId); } catch { /* already gone */ }
        try { window.NovaNotificationBridge?.cancel?.(String(oldId)); } catch { /* ignore */ }
      }
      lsSet(NATIVE_ARMED_KEY, { ids: Array.from(nextIds), reminders: nextReminders });
      if (android?.scheduleNotification) {
        // The native alarm owns delivery for today's smart prompts: mark them so the
        // in-app due check does not post a second copy when NOVA reopens later today.
        const todayKey = localDayKey(new Date());
        const todaySlots = nativeSlots.filter(s => localDayKey(new Date(s.atMs)) === todayKey);
        if (todaySlots.length) {
          const lastSent = lsGet<Record<string, string>>('nova_nudge_last', {});
          let touched = false;
          for (const s of todaySlots) {
            if (lastSent[s.topicId] !== todayKey) { lastSent[s.topicId] = todayKey; touched = true; }
          }
          if (touched) lsSet('nova_nudge_last', lastSent);
        }
      }
      lastNativeSyncAt = Date.now();
    } else if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration?.().catch(() => undefined);
      if (reg?.active && smartSlots.length) {
        reg.active.postMessage({ type: 'SCHEDULE_SMART_NUDGES', items: smartSlots });
      }
      if (kind === 'trigger' && reg && typeof reg.showNotification === 'function' && window.TimestampTrigger) {
        for (const r of pending) {
          const route = notificationRoute(r.moduleId ?? 'home', r.target);
          await reg.showNotification(r.title, {
            body: r.body || brandText('A gentle nudge from NOVA.'),
            tag: `nova-rem-${r.id}`,
            // @ts-expect-error experimental Web Notification Triggers API
            showTrigger: new window.TimestampTrigger(new Date(r.at).getTime()),
            data: { module: route.module, target: route.target, url: route.url },
          }).catch(() => undefined);
        }
      }
    }
  } catch { /* bridge present but failed — in-app fallback still works */ }
  return kind;
}

function hashCode(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) { h = (h << 5) - h + s.charCodeAt(i); h |= 0; }
  return h;
}

function safeDirectNotification(title: string, body: string, tag: string, moduleId?: string, target?: string): void {
  try {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    const n = new Notification(title, { body, tag });
    trackNotification(n);
    n.onclick = () => {
      try { window.focus(); } catch { /* ignore */ }
      emitNovaEvent('nova:open-target', { module: moduleId ?? 'home', target });
    };
  } catch { /* Android WebView throws Illegal constructor — handled cleanly */ }
}

export function showWebOrSwNotification(title: string, body: string, tag: string, moduleId?: string, target?: string): void {
  try {
    const w = window as unknown as {
      NovaNative?: { postInstantNotification?: (t: string, b: string, m: string, tgt: string, id: number) => void };
      Android?: { scheduleNotification?: (json: string) => void };
    };
    const notifId = Math.abs(hashCode(String(tag || title || 'nova'))) || 9001;
    if (w.NovaNative?.postInstantNotification) {
      w.NovaNative.postInstantNotification(String(title || brandText('NOVA')), String(body || 'Tap to open.'), String(moduleId ?? 'home'), String(target ?? ''), notifId);
      return;
    }
    if ((!('Notification' in window) || Notification.permission !== 'granted') && w.Android?.scheduleNotification) {
      w.Android.scheduleNotification(JSON.stringify({
        id: notifId,
        title,
        body,
        atMs: Date.now() + 150,
        module: moduleId ?? 'home',
        novaModule: moduleId ?? 'home',
        target: target ?? '',
      }));
      return;
    }
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    if ('serviceWorker' in navigator && navigator.serviceWorker.getRegistration) {
      void navigator.serviceWorker.getRegistration().then(reg => {
        if (reg && typeof reg.showNotification === 'function') {
          return reg.showNotification(title, { body, tag, data: { module: moduleId ?? 'home', target } }).catch(() => {
            safeDirectNotification(title, body, tag, moduleId, target);
          });
        }
        safeDirectNotification(title, body, tag, moduleId, target);
      }).catch(() => {
        safeDirectNotification(title, body, tag, moduleId, target);
      });
      return;
    }
    safeDirectNotification(title, body, tag, moduleId, target);
  } catch { /* notifications unavailable */ }
}

/** Fires an immediate in-app toast + web/SW/native notification for study/exam lifecycle events. */
export function firePhaseNotification(title: string, body: string, tag: string, moduleId = 'examprep', target?: string): void {
  rememberPendingRoute(moduleId, target);
  toast(title, { body, moduleId, target, urgency: 'hard' });
  showWebOrSwNotification(title, body, tag, moduleId, target);
}

function fire(r: Reminder, skipNativeDuplicate = false) {
  const copy = escalate(r);
  rememberPendingRoute(r.moduleId ?? 'home', r.target);
  toast(copy.title, { body: copy.body, moduleId: r.moduleId, target: r.target, urgency: r.urgency });
  emitNovaEvent('nova:reminder', r);
  if (!skipNativeDuplicate) showWebOrSwNotification(copy.title, copy.body, r.id, r.moduleId, r.target);
}

function escalate(r: Reminder): { title: string; body: string } {
  const overdueMin = (Date.now() - new Date(r.at).getTime()) / 60000;
  if (r.urgency === 'soft' || overdueMin < 30) return { title: r.title, body: r.body };
  if (overdueMin < 240) return { title: r.title, body: r.body || 'Whenever you are ready — no rush, no guilt.' };
  return { title: r.title, body: 'Still here when you need it. One small step is enough today.' };
}

function checkSmartNudgesDue() {
  const prefs = getSmartNudgePrefs();
  const plan = getUserDailyPlan();
  const now = new Date();
  const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const lastSent = lsGet<Record<string, string>>('nova_nudge_last', {});
  const ordered = SMART_NUDGE_TOPICS
    .map((topic, idx) => ({ topic, idx, prio: smartTopicPriority(topic, plan) }))
    .sort((a, b) => b.prio - a.prio);
  let firedCount = 0;
  for (const { topic, idx } of ordered) {
    if (getDailyNotificationBudgetStatus(now).remaining <= 0) break;
    const p = prefs[topic.id];
    if (!p?.enabled || lastSent[topic.id] === todayKey) continue;
    const effTime = resolveAdaptiveTopicTime(p.time || topic.defaultTime, topic.defaultTime, idx);
    const [hh, mm] = effTime.split(':').map(Number);
    const dueAt = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hh || 9, mm || 0, 0, 0).getTime();
    if (now.getTime() >= dueAt) {
      lastSent[topic.id] = todayKey;
      // Avoid burst-spamming on reopen if multiple windows elapsed while device was off.
      if (firedCount < 1) {
        const dayIdx = Math.floor(now.getTime() / 86400000);
        const resolved = resolveTopicPayload(topic, dayIdx);
        rememberPendingRoute(resolved.moduleId, resolved.target);
        recordAutomatedNotifSent(now);
        toast(resolved.title, { body: resolved.body, moduleId: resolved.moduleId, target: resolved.target, urgency: 'soft', mascot: resolved.mascot });
        showWebOrSwNotification(resolved.title, resolved.body, `nova-nudge-${topic.id}-${todayKey}`, resolved.moduleId, resolved.target);
      }
      firedCount++;
    }
  }
  if (firedCount > 0) lsSet('nova_nudge_last', lastSent);
}

function checkDue() {
  const now = Date.now();
  const list = getReminders();
  const armed = readNativeArmed();
  const androidOwnsDelivery = detectBridge() === 'android';
  let changed = false;
  let armedChanged = false;
  for (const r of list) {
    if (!r.fired && new Date(r.at).getTime() <= now) {
      // If the APK alarm queue already owns this reminder, the native receiver posted
      // (or is posting) the system notification — keep the in-app toast without a duplicate.
      const nativelyArmed = androidOwnsDelivery && armed.reminders[r.id] !== undefined;
      fire(r, nativelyArmed);
      r.fired = true;
      changed = true;
      if (armed.reminders[r.id] !== undefined) { delete armed.reminders[r.id]; armedChanged = true; }
    }
  }
  if (changed) saveReminders(list);
  if (armedChanged) lsSet(NATIVE_ARMED_KEY, armed);
  checkSmartNudgesDue();
  scheduleNextExactTimer();
}

const fmtIcsUtc = (iso: string): string => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getUTCFullYear()}${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}T${p(d.getUTCHours())}${p(d.getUTCMinutes())}${p(d.getUTCSeconds())}Z`;
};
const escIcs = (s: string) => s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');

/** Generates an RFC 5545 .ics calendar alarm file so Android/iOS Calendar rings even when NOVA is closed. */
export function buildReminderIcs(items: Reminder[]): string {
  const valid = items.filter(r => !r.fired && !!fmtIcsUtc(r.at));
  const nowStamp = fmtIcsUtc(new Date().toISOString());
  const events = valid.map(r => {
    const start = fmtIcsUtc(r.at);
    const end = fmtIcsUtc(new Date(new Date(r.at).getTime() + 15 * 60000).toISOString());
    const desc = brandText(`${r.body ? r.body + ' · ' : ''}Open NOVA module: ${r.moduleId ?? 'home'}${r.target ? '/' + r.target : ''}`);
    return [
      'BEGIN:VEVENT',
      `UID:nova-${r.id}@nova.local`,
      `DTSTAMP:${nowStamp}`,
      `DTSTART:${start}`,
      `DTEND:${end}`,
      `SUMMARY:${escIcs(brandText(`NOVA: ${r.title}`))}`,
      `DESCRIPTION:${escIcs(desc)}`,
      'BEGIN:VALARM',
      'TRIGGER:-PT0M',
      'ACTION:DISPLAY',
      `DESCRIPTION:${escIcs(r.title)}`,
      'END:VALARM',
      'END:VEVENT',
    ].join('\r\n');
  });
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    `PRODID:-//${brandText('NOVA Offline Hub')}//Study Reminders//EN`,
    'CALSCALE:GREGORIAN',
    ...events,
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}

/** Generates a recurring daily RFC 5545 .ics alarm pack for enabled Smart Notification topics. */
export function buildSmartPackIcs(): string {
  const prefs = getSmartNudgePrefs();
  const now = new Date();
  const nowStamp = fmtIcsUtc(now.toISOString());
  const events: string[] = [];
  for (const topic of SMART_NUDGE_TOPICS) {
    const p = prefs[topic.id];
    if (!p?.enabled) continue;
    const [hh, mm] = (p.time || topic.defaultTime).split(':').map(Number);
    const startDt = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hh || 9, mm || 0, 0, 0);
    if (startDt.getTime() <= now.getTime()) startDt.setDate(startDt.getDate() + 1);
    const start = fmtIcsUtc(startDt.toISOString());
    const end = fmtIcsUtc(new Date(startDt.getTime() + 10 * 60000).toISOString());
    events.push([
      'BEGIN:VEVENT',
      `UID:nova-smart-${topic.id}@nova.local`,
      `DTSTAMP:${nowStamp}`,
      `DTSTART:${start}`,
      `DTEND:${end}`,
      'RRULE:FREQ=DAILY',
      `SUMMARY:${escIcs(brandText(`NOVA · ${topic.titles[0]}`))}`,
      `DESCRIPTION:${escIcs(brandText(`${topic.bodies[0]} (Open NOVA module: ${topic.moduleId})`))}`,
      'BEGIN:VALARM',
      'TRIGGER:-PT0M',
      'ACTION:DISPLAY',
      `DESCRIPTION:${escIcs(topic.titles[0])}`,
      'END:VALARM',
      'END:VEVENT',
    ].join('\r\n'));
  }
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    `PRODID:-//${brandText('NOVA Offline Hub')}//Smart Daily Notifications//EN`,
    'CALSCALE:GREGORIAN',
    ...events,
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}

async function registerNovaServiceWorker(): Promise<void> {
  try {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
    if (!/^https?:$/.test(window.location.protocol)) return;
    const caps = detectAndroidCapabilities();
    if (caps.hasCapacitor || caps.hasAppMint || caps.hasWebToApk) return;
    // Skip SW registration cleanly on single-file fallback hosts returning text/html for ./sw.js.
    const probe = await fetch('./sw.js', { method: 'HEAD', cache: 'no-store' }).catch(() => null);
    const mime = probe?.headers.get('content-type') || '';
    if (!probe?.ok || !/javascript|ecmascript/i.test(mime)) return;
    const reg = await navigator.serviceWorker.register('./sw.js', { scope: './' });
    const pSync = (reg as unknown as { periodicSync?: { register?: (tag: string, opts: { minInterval: number }) => Promise<void> } }).periodicSync;
    if (pSync?.register) {
      void pSync.register('nova-smart-nudges', { minInterval: 12 * 3600 * 1000 }).catch(() => undefined);
    }
    navigator.serviceWorker.addEventListener('message', (ev: MessageEvent) => {
      const msg = ev.data as { type?: string; module?: string; target?: string } | null;
      if (msg?.type === 'nova-sw-open-target' && msg.module) {
        emitNovaEvent('nova:open-target', { module: msg.module, target: msg.target });
      }
    });
  } catch { /* SW optional (e.g. file:// WebView) */ }
}

let started = false;
async function attachEventTriggerMonitors(): Promise<void> {
  const applyBatterySample = (pct: number, charging: boolean) => {
    cachedBattery = { supported: true, levelPct: pct, charging };
    try { recordBatterySample(pct, charging); } catch { /* activity learning optional */ }
    evaluateBatteryLevel(pct, charging, false);
    syncAutoBatterySaver(pct, charging, true);
    window.dispatchEvent(new CustomEvent('nova:battery', { detail: cachedBattery }));
  };

  // 1a. Native Capacitor Device battery polling for Android WebView / APK
  const pollNativeBattery = async (): Promise<boolean> => {
    const natBat = await getNativeBatteryInfo();
    if (!natBat) return false;
    applyBatterySample(natBat.levelPct, natBat.charging);
    return true;
  };
  const hasNativeBat = await pollNativeBattery();
  if (hasNativeBat) {
    window.setInterval(() => { void pollNativeBattery(); }, 45_000);
  }

  // 1b. Browser Battery Status API monitor (Chrome / desktop / WebViews supporting navigator.getBattery)
  try {
    const navBat = navigator as Navigator & {
      getBattery?: () => Promise<{
        level: number;
        charging: boolean;
        addEventListener: (ev: string, fn: () => void) => void;
      }>;
    };
    if (typeof navBat.getBattery === 'function') {
      const bat = await navBat.getBattery();
      const syncBattery = () => applyBatterySample(Math.round(bat.level * 100), !!bat.charging);
      syncBattery();
      bat.addEventListener('levelchange', syncBattery);
      bat.addEventListener('chargingchange', syncBattery);
    }
  } catch { /* Battery Status API unavailable */ }
  window.addEventListener('nova:settings', () => {
    syncAutoBatterySaver(cachedBattery.levelPct, cachedBattery.charging, false);
  });

  // 2. Connectivity (Capacitor Network + browser online event) & storage threshold listeners
  const onBackOnline = () => {
    for (const r of getEventTriggers()) {
      if (r.enabled && r.kind === 'net_online') fireEventTrigger(r);
    }
  };
  window.addEventListener('online', onBackOnline);
  let wasConnected: boolean | null = typeof navigator !== 'undefined' ? navigator.onLine : null;
  subscribeNativeNetwork(connected => {
    if (connected && wasConnected === false) onBackOnline();
    wasConnected = connected;
  });
  window.addEventListener('nova:ls', () => {
    try {
      const storageRules = getEventTriggers().filter(r => r.enabled && r.kind === 'storage_high');
      if (!storageRules.length) return;
      let totalChars = 0;
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k?.startsWith('nova_')) totalChars += (localStorage.getItem(k)?.length ?? 0) + k.length;
      }
      const pct = Math.round(((totalChars * 2) / (5 * 1024 * 1024)) * 100);
      for (const r of storageRules) {
        if (pct >= (r.threshold ?? 80) && !armedTriggers.has(r.id)) {
          armedTriggers.add(r.id);
          fireEventTrigger(r, `Storage ${pct}% full`);
        } else if (pct < (r.threshold ?? 80) - 5) {
          armedTriggers.delete(r.id);
        }
      }
    } catch { /* ignore */ }
  });
}

/** Called on boot: fires overdue items, schedules exact timer, registers SW/periodic sync, watches focus & native taps. */
export function hydrateReminderEngine() {
  // Proactive streak guardian: applies the weekly Streak Shield AND spends a banked
  // Repair Token automatically when the weekly shield is still cooling down.
  runProactiveStreakGuard(true);
  // Arm native alarms first: the synchronous Android alarm queue records which
  // prompts it owns today before the in-app due check runs.
  void syncNativeReminders();
  checkDue();
  if (started) return;
  started = true;
  void registerNovaServiceWorker();
  void attachEventTriggerMonitors();
  setInterval(checkDue, 60000);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return;
    checkDue();
    // Top up the rolling native alarm window every few hours when NOVA is opened.
    if (detectBridge() === 'android' && Date.now() - lastNativeSyncAt > 6 * 3600 * 1000) {
      void syncNativeReminders();
    }
  });
  window.addEventListener('focus', checkDue);
  window.addEventListener('pageshow', checkDue);
  // Deep link from a tapped native notification (Capacitor / AppMint / bridge)
  try {
    const cap = window.Capacitor as unknown as { Plugins?: { LocalNotifications?: { addListener?: (ev: string, cb: (n: { extra?: { novaTarget?: string }; notification?: { extra?: { novaTarget?: string } } }) => void) => void } } };
    cap?.Plugins?.LocalNotifications?.addListener?.('localNotificationActionPerformed', (n) => {
      try {
        const raw = n?.notification?.extra?.novaTarget ?? n?.extra?.novaTarget ?? '{}';
        const t = JSON.parse(raw) as { module?: string; target?: string };
        if (t.module) emitNovaEvent('nova:open-target', { module: t.module, target: t.target });
      } catch { /* malformed extra */ }
    });
  } catch { /* no bridge */ }
}
