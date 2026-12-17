// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · ACTIVITY BRAIN (`src/lib/activityBrain.ts`)
// Learns from real usage signals — open times, sessions, day-of-week rhythm,
// battery telemetry and section coverage — then feeds the Mascot, proactive
// streak guard, adaptive notification timing and daily discovery missions.
// All learning stays local, bounded and registered in ALL_LS_KEYS.
// ═════════════════════════════════════════════════════════════════════════════
import { getSettings, lsGet, lsSet, type ContentMode, type NovaSettings } from './storage';
import {
  isModuleAllowedInMode,
  MODULES,
  moduleById,
  modulePillar,
  NOVA_PILLARS,
  type NovaPillarId,
} from '@/modules/registry';
import { dayKey, toast } from './utils';
import { getAdaptiveActiveHours, getUsageHistory, formatDurationShort } from './usageTracker';
import { addXp, todayXp } from './xp';

export const ACTIVITY_SIGNALS_KEY = 'nova_activity_signals';
export const EXPLORATION_KEY = 'nova_exploration';

export type DayPart = 'morning' | 'afternoon' | 'evening' | 'night';

export interface ActivityOpen {
  at: string;
  hour: number;
  dow: number;
  source: 'boot' | 'foreground' | 'return';
}

export interface ActivitySession {
  day: string;
  startedAt: string;
  endedAt: string;
  seconds: number;
  hour: number;
  modules: string[];
}

export interface BatterySample {
  at: string;
  pct: number;
  charging: boolean;
  hour: number;
}

export interface ComebackEntry {
  at: string;
  gapDays: number;
  hour: number;
}

export interface ActivitySignals {
  version: 1;
  firstOpenAt?: string;
  lastOpenAt?: string;
  lastActiveDay?: string;
  activeDays: string[];
  opens: ActivityOpen[];
  sessions: ActivitySession[];
  dayOfWeek: Record<string, { opens: number; seconds: number }>;
  timeOfDay: Record<DayPart, { opens: number; seconds: number }>;
  battery: BatterySample[];
  lastBattery?: BatterySample;
  comebacks: ComebackEntry[];
  totalSessions: number;
}

export interface DiscoveryRecord {
  firstAt: string;
  visits: number;
  lastAt: string;
}

export interface MissionRecord {
  day: string;
  moduleId: string;
  completedAt?: string;
  xp: number;
}

export interface ExplorationState {
  discovered: Record<string, DiscoveryRecord>;
  missions: MissionRecord[];
  completedDays: string[];
  totalMissions: number;
  milestonesEarned?: number[];
}

export interface ExplorationMission {
  day: string;
  moduleId: string;
  name: string;
  desc: string;
  pillar: NovaPillarId;
  pillarName: string;
  accent: string;
  reason: string;
  xp: number;
  completed: boolean;
  completedAt?: string;
}

export interface DiscoveryCoverage {
  total: number;
  visitedCount: number;
  pct: number;
  unexplored: { id: string; name: string; desc: string; pillar: NovaPillarId; pillarName: string; accent: string }[];
  byPillar: Record<NovaPillarId, { total: number; visited: number; pct: number; name: string; shortName: string; accent: string }>;
}

export interface LearnedPatterns {
  totalOpens: number;
  totalSessions: number;
  avgSessionSeconds: number;
  longestSessionSeconds: number;
  topHours: { hour: number; weight: number; hhmm: string; label: string }[];
  topDays: { dow: number; label: string; opens: number; seconds: number }[];
  persona: { id: string; label: string; note: string };
  timeOfDay: DayPart;
  timeOfDayLabel: string;
  avgBatteryPct: number | null;
  chargingShare: number;
  lowBatteryOpens: number;
  lastBattery: BatterySample | null;
  nextBestWindow: { label: string; at: string; isNow: boolean; hhmm: string; hour: number; minute: number };
  risk: 'none' | 'watch' | 'at-risk' | 'critical' | 'lapsed';
  daysSinceLastActive: number;
  signalSummary: string;
  batteryInsight: string;
  bestReturnHour: number;
  comebackHour: number | null;
  confidence: number;
  visitStreak: number;
  weekRhythm: { day: string; label: string; active: boolean; isToday: boolean }[];
}

export interface BatteryAwarePick {
  moduleId: string;
  name: string;
  minutes: number;
  modeLabel: 'Micro Sprint' | 'Balanced' | 'Deep Focus';
  reason: string;
}

const IGNORE_MODS = new Set(['home', 'more']);
const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DAY_PART_LABELS: Record<DayPart, string> = {
  morning: 'Morning',
  afternoon: 'Afternoon',
  evening: 'Evening',
  night: 'Night',
};

export function dayPartFor(hour: number): DayPart {
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'afternoon';
  if (hour >= 17 && hour < 22) return 'evening';
  return 'night';
}

export function formatHourLabel(hour: number, minute = 0): string {
  const h = ((Math.round(hour) % 24) + 24) % 24;
  const ap = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  const mm = String(Math.max(0, Math.min(59, Math.round(minute)))).padStart(2, '0');
  return `${h12}:${mm} ${ap}`;
}

function emptySignals(): ActivitySignals {
  return {
    version: 1,
    activeDays: [],
    opens: [],
    sessions: [],
    dayOfWeek: {},
    timeOfDay: {
      morning: { opens: 0, seconds: 0 },
      afternoon: { opens: 0, seconds: 0 },
      evening: { opens: 0, seconds: 0 },
      night: { opens: 0, seconds: 0 },
    },
    battery: [],
    comebacks: [],
    totalSessions: 0,
  };
}

function localDayDiff(fromDay: string, toDay: string): number {
  const a = Date.parse(`${fromDay}T00:00:00`);
  const b = Date.parse(`${toDay}T00:00:00`);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return 9999;
  return Math.round((b - a) / 86400000);
}

export function getActivitySignals(): ActivitySignals {
  const raw = lsGet<Partial<ActivitySignals> | null>(ACTIVITY_SIGNALS_KEY, null);
  const base = emptySignals();
  if (!raw || typeof raw !== 'object') return base;
  const opens = Array.isArray(raw.opens)
    ? raw.opens.filter(o => o && typeof o.at === 'string' && Number.isFinite(o.hour)).slice(-160)
    : [];
  const sessions = Array.isArray(raw.sessions)
    ? raw.sessions.filter(s => s && typeof s.day === 'string' && Number.isFinite(s.seconds)).slice(-30)
    : [];
  const battery = Array.isArray(raw.battery)
    ? raw.battery.filter(b => b && Number.isFinite(b.pct)).slice(-40)
    : [];
  const comebacks = Array.isArray(raw.comebacks)
    ? raw.comebacks.filter(c => c && typeof c.at === 'string').slice(-20)
    : [];
  const timeOfDay = { ...base.timeOfDay };
  if (raw.timeOfDay && typeof raw.timeOfDay === 'object') {
    for (const part of Object.keys(timeOfDay) as DayPart[]) {
      const row = raw.timeOfDay[part];
      if (row) {
        timeOfDay[part] = {
          opens: Math.max(0, Number(row.opens) || 0),
          seconds: Math.max(0, Number(row.seconds) || 0),
        };
      }
    }
  }
  const dayOfWeek: ActivitySignals['dayOfWeek'] = {};
  if (raw.dayOfWeek && typeof raw.dayOfWeek === 'object') {
    for (const [k, v] of Object.entries(raw.dayOfWeek)) {
      if (!/^[0-6]$/.test(k) || !v) continue;
      dayOfWeek[k] = {
        opens: Math.max(0, Number(v.opens) || 0),
        seconds: Math.max(0, Number(v.seconds) || 0),
      };
    }
  }
  const activeDays = Array.isArray(raw.activeDays)
    ? [...new Set(raw.activeDays.filter(d => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)))].sort().slice(-30)
    : [...new Set(opens.map(o => o.at.slice(0, 10)).filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d)))].sort().slice(-30);
  return {
    version: 1,
    firstOpenAt: typeof raw.firstOpenAt === 'string' ? raw.firstOpenAt : undefined,
    lastOpenAt: typeof raw.lastOpenAt === 'string' ? raw.lastOpenAt : undefined,
    lastActiveDay: typeof raw.lastActiveDay === 'string' ? raw.lastActiveDay : undefined,
    activeDays,
    opens,
    sessions,
    dayOfWeek,
    timeOfDay,
    battery,
    lastBattery: raw.lastBattery && Number.isFinite(raw.lastBattery.pct) ? raw.lastBattery : battery[battery.length - 1],
    comebacks,
    totalSessions: Math.max(0, Number(raw.totalSessions) || sessions.length),
  };
}

function saveSignals(signals: ActivitySignals): void {
  lsSet(ACTIVITY_SIGNALS_KEY, {
    ...signals,
    activeDays: [...new Set(signals.activeDays)].sort().slice(-30),
    opens: signals.opens.slice(-160),
    sessions: signals.sessions.slice(-30),
    battery: signals.battery.slice(-40),
    comebacks: signals.comebacks.slice(-20),
  });
}

/** Records an app open (boot / foreground return) and detects long absences. */
export function recordAppOpen(source: ActivityOpen['source'] = 'boot', now = new Date()): ActivitySignals {
  const store = getActivitySignals();
  const iso = now.toISOString();
  const today = dayKey(now);
  const lastMs = store.lastOpenAt ? Date.parse(store.lastOpenAt) : NaN;
  if (Number.isFinite(lastMs) && Math.abs(now.getTime() - lastMs) < 12000) {
    return store; // throttle double events emitted by WebView boot + focus
  }
  const hour = now.getHours();
  const dow = now.getDay();
  const part = dayPartFor(hour);
  if (store.lastActiveDay && store.lastActiveDay !== today) {
    const gap = localDayDiff(store.lastActiveDay, today);
    if (gap >= 2) {
      store.comebacks.push({ at: iso, gapDays: gap, hour });
    }
  }
  store.opens.push({ at: iso, hour, dow, source });
  store.opens = store.opens.slice(-160);
  if (!store.activeDays.includes(today)) store.activeDays.push(today);
  store.firstOpenAt = store.firstOpenAt ?? iso;
  store.lastOpenAt = iso;
  store.lastActiveDay = today;
  const dowRow = store.dayOfWeek[String(dow)] ?? { opens: 0, seconds: 0 };
  store.dayOfWeek[String(dow)] = { ...dowRow, opens: dowRow.opens + 1 };
  store.timeOfDay[part] = {
    opens: (store.timeOfDay[part]?.opens ?? 0) + 1,
    seconds: store.timeOfDay[part]?.seconds ?? 0,
  };
  saveSignals(store);
  return store;
}

/** Records a finished foreground session (seconds + modules touched). */
export function recordSessionEnd(seconds: number, modules: string[] = [], now = new Date()): ActivitySignals {
  const store = getActivitySignals();
  const delta = Math.round(seconds);
  if (!Number.isFinite(delta) || delta < 1) return store;
  const capped = Math.min(delta, 7200);
  const today = dayKey(now);
  const startHour = new Date(now.getTime() - capped * 1000).getHours();
  const part = dayPartFor(startHour);
  const cleanMods = [...new Set(modules.filter(m => typeof m === 'string' && m && !IGNORE_MODS.has(m)))].slice(0, 10);
  store.sessions.push({
    day: today,
    startedAt: new Date(now.getTime() - capped * 1000).toISOString(),
    endedAt: now.toISOString(),
    seconds: capped,
    hour: startHour,
    modules: cleanMods,
  });
  store.sessions = store.sessions.slice(-30);
  store.totalSessions += 1;
  store.lastActiveDay = today;
  const dowRow = store.dayOfWeek[String(now.getDay())] ?? { opens: 0, seconds: 0 };
  store.dayOfWeek[String(now.getDay())] = { ...dowRow, seconds: dowRow.seconds + capped };
  store.timeOfDay[part] = {
    opens: store.timeOfDay[part]?.opens ?? 0,
    seconds: (store.timeOfDay[part]?.seconds ?? 0) + capped,
  };
  saveSignals(store);
  return store;
}

/** Stores a battery sample so NOVA can tune micro-sessions & check-in windows. */
export function recordBatterySample(pct: number, charging: boolean, now = new Date()): void {
  if (!Number.isFinite(pct) || pct < 0 || pct > 100) return;
  const store = getActivitySignals();
  const level = Math.round(pct);
  const last = store.lastBattery;
  if (last && last.pct === level && last.charging === charging && Math.abs(now.getTime() - Date.parse(last.at)) < 60000) return;
  const sample: BatterySample = { at: now.toISOString(), pct: level, charging: !!charging, hour: now.getHours() };
  store.battery.push(sample);
  store.battery = store.battery.slice(-40);
  store.lastBattery = sample;
  saveSignals(store);
}

// ── Exploration coverage & daily discovery missions ──────────────────────────

export function getExplorationState(): ExplorationState {
  const raw = lsGet<Partial<ExplorationState> | null>(EXPLORATION_KEY, null);
  const base: ExplorationState = { discovered: {}, missions: [], completedDays: [], totalMissions: 0 };
  if (!raw || typeof raw !== 'object') return base;
  const discovered: Record<string, DiscoveryRecord> = {};
  if (raw.discovered && typeof raw.discovered === 'object') {
    for (const [id, rec] of Object.entries(raw.discovered)) {
      if (!rec || typeof rec !== 'object') continue;
      discovered[id] = {
        firstAt: typeof rec.firstAt === 'string' ? rec.firstAt : '',
        visits: Math.max(0, Number(rec.visits) || 0),
        lastAt: typeof rec.lastAt === 'string' ? rec.lastAt : '',
      };
    }
  }
  const missions = Array.isArray(raw.missions)
    ? raw.missions.filter(m => m && typeof m.day === 'string' && typeof m.moduleId === 'string').slice(-60)
    : [];
  return {
    discovered,
    missions,
    completedDays: Array.isArray(raw.completedDays) ? raw.completedDays.filter(d => typeof d === 'string').slice(-60) : [],
    totalMissions: Math.max(0, Number(raw.totalMissions) || 0),
    milestonesEarned: Array.isArray(raw.milestonesEarned) ? raw.milestonesEarned.filter(n => typeof n === 'number' && Number.isFinite(n)).slice(-12) : [],
  };
}

function saveExploration(state: ExplorationState): void {
  lsSet(EXPLORATION_KEY, {
    ...state,
    missions: state.missions.slice(-60),
    completedDays: state.completedDays.slice(-60),
    milestonesEarned: (state.milestonesEarned ?? []).slice(-12),
  });
}

function allowedModules(mode: ContentMode, settings?: Partial<NovaSettings>) {
  return MODULES.filter(m => !IGNORE_MODS.has(m.id) && isModuleAllowedInMode(m.id, mode, settings));
}

function pillarInfo(id: NovaPillarId): { name: string; shortName: string; accent: string } {
  const spec = NOVA_PILLARS.find(p => p.id === id);
  return {
    name: spec?.name ?? id,
    shortName: spec?.shortName ?? id,
    accent: spec?.accent ?? '#8b5cf6',
  };
}

export function getExplorationCoverage(mode: ContentMode = 'all', settings?: Partial<NovaSettings>): DiscoveryCoverage {
  const allowed = allowedModules(mode, settings);
  const exploration = getExplorationState();
  const usage = getUsageHistory();
  const visited = new Set<string>();
  for (const id of Object.keys(exploration.discovered)) visited.add(id);
  for (const [id, st] of Object.entries(usage.modules)) {
    if (st && ((Number(st.visits) || 0) > 0 || (Number(st.seconds) || 0) > 0)) visited.add(id);
  }
  const visitedAllowed = allowed.filter(m => visited.has(m.id));
  const byPillar = {} as DiscoveryCoverage['byPillar'];
  for (const p of NOVA_PILLARS) {
    const total = allowed.filter(m => modulePillar(m.id) === p.id).length;
    const v = visitedAllowed.filter(m => modulePillar(m.id) === p.id).length;
    byPillar[p.id] = {
      total,
      visited: v,
      pct: total > 0 ? Math.round((v / total) * 100) : 0,
      name: p.name,
      shortName: p.shortName,
      accent: p.accent,
    };
  }
  const unexplored = allowed
    .filter(m => !visited.has(m.id))
    .map(m => {
      const pillar = modulePillar(m.id);
      const info = pillarInfo(pillar);
      return { id: m.id, name: m.name, desc: m.desc, pillar, pillarName: info.shortName, accent: info.accent };
    });
  const total = allowed.length;
  const visitedCount = visitedAllowed.length;
  return {
    total,
    visitedCount,
    pct: total > 0 ? Math.round((visitedCount / total) * 100) : 0,
    unexplored,
    byPillar,
  };
}

function computeMission(mode: ContentMode, settings: Partial<NovaSettings> | undefined, shift: number): ExplorationMission {
  const today = dayKey();
  const exploration = getExplorationState();
  const doneToday = shift === 0
    ? exploration.missions.find(m => m.day === today && m.completedAt && isModuleAllowedInMode(m.moduleId, mode, settings))
    : undefined;
  if (doneToday) {
    const doneMod = moduleById(doneToday.moduleId);
    const pillar = modulePillar(doneToday.moduleId);
    const info = pillarInfo(pillar);
    return {
      day: today,
      moduleId: doneToday.moduleId,
      name: doneMod?.name ?? doneToday.moduleId,
      desc: doneMod?.desc ?? 'Today’s completed discovery',
      pillar,
      pillarName: info.name,
      accent: info.accent,
      reason: `Cleared ${doneMod?.name ?? doneToday.moduleId} today — every corner of NOVA counts.`,
      xp: doneToday.xp || 15,
      completed: true,
      completedAt: doneToday.completedAt,
    };
  }
  const coverage = getExplorationCoverage(mode, settings);
  const allowed = allowedModules(mode, settings).filter(m => m.id !== 'settings');
  const pool = allowed.length > 0 ? allowed : allowedModules(mode, settings);
  const unexplored = pool.filter(m => coverage.unexplored.some(u => u.id === m.id));
  const usage = getUsageHistory();
  const candidates = unexplored.length > 0
    ? unexplored
    : [...pool].sort((a, b) => {
      const la = usage.modules[a.id]?.lastVisitedAt ?? '';
      const lb = usage.modules[b.id]?.lastVisitedAt ?? '';
      return la.localeCompare(lb);
    });
  const daySeed = Math.floor(Date.now() / 86400000);
  const picked = candidates.length > 0
    ? candidates[(((daySeed + shift) % candidates.length) + candidates.length) % candidates.length]
    : { id: 'home', name: 'NOVA Home', desc: 'Explore your dashboard', group: 'System' };
  const pillar = modulePillar(picked.id);
  const info = pillarInfo(pillar);
  const existing = exploration.missions.find(m => m.day === today && m.moduleId === picked.id);
  const isNew = unexplored.length > 0;
  return {
    day: today,
    moduleId: picked.id,
    name: picked.name,
    desc: picked.desc,
    pillar,
    pillarName: info.name,
    accent: info.accent,
    reason: isNew ? `New part of ${info.name} — discover it in 2 minutes.` : 'Revisit a quiet corner of NOVA and keep everything warm.',
    xp: 15,
    completed: !!existing?.completedAt,
    completedAt: existing?.completedAt,
  };
}

/** Today's discovery mission for the active mode. */
export function getDailyMission(mode: ContentMode = 'all', settings?: Partial<NovaSettings>, shift = 0): ExplorationMission {
  return computeMission(mode, settings, shift);
}

/** Marks a daily mission complete once per day and awards XP + a mascot toast. */
export function completeMissionIfMatching(moduleId: string, mode?: ContentMode, settings?: Partial<NovaSettings>): boolean {
  if (!moduleId || IGNORE_MODS.has(moduleId)) return false;
  const cfg: Partial<NovaSettings> = settings ?? getSettings();
  if (cfg.experimental?.discoveryMissions === false) return false;
  const activeMode: ContentMode = mode ?? cfg.contentMode ?? 'all';
  const mission = computeMission(activeMode, cfg, 0);
  if (mission.moduleId !== moduleId || mission.completed) return false;
  const exploration = getExplorationState();
  const today = dayKey();
  const existing = exploration.missions.find(m => m.day === today && m.moduleId === moduleId);
  if (existing?.completedAt) return false;
  const completedAt = new Date().toISOString();
  if (existing) existing.completedAt = completedAt;
  else exploration.missions.push({ day: today, moduleId, completedAt, xp: mission.xp });
  exploration.completedDays = [...new Set([...exploration.completedDays, today])].slice(-60);
  exploration.totalMissions += 1;
  saveExploration(exploration);
  toast(`Discovery Mission complete · +${mission.xp} XP`, {
    body: `You explored ${mission.name} (${mission.pillarName}). Every corner of NOVA now counts.`,
    moduleId,
    urgency: 'soft',
    mascot: 'excited',
  });
  addXp(mission.xp, 'discovery-mission');
  return true;
}

/** Called when a module is opened: completes today's mission if it matches, then records discovery coverage & milestones. */
export function noteModuleVisitForBrain(moduleId: string, now = new Date()): boolean {
  if (!moduleId || IGNORE_MODS.has(moduleId)) return false;
  // Evaluate today's discovery mission BEFORE recording moduleId as visited/discovered,
  // otherwise computeMission() drops moduleId from `unexplored` and never matches it.
  const missionDone = completeMissionIfMatching(moduleId);
  const exploration = getExplorationState();
  const iso = now.toISOString();
  const prev = exploration.discovered[moduleId];
  const isFirstVisit = !prev;
  exploration.discovered[moduleId] = {
    firstAt: prev?.firstAt || iso,
    visits: (prev?.visits ?? 0) + 1,
    lastAt: iso,
  };
  // Bound the discovered map to real registry modules.
  for (const id of Object.keys(exploration.discovered)) {
    if (id !== 'settings' && !moduleById(id)) delete exploration.discovered[id];
  }
  if (isFirstVisit) {
    const visitedTotal = Object.keys(exploration.discovered).length;
    const earned = new Set(exploration.milestonesEarned ?? []);
    const hit = [10, 25, 40].find(m => visitedTotal >= m && !earned.has(m));
    if (hit) {
      earned.add(hit);
      exploration.milestonesEarned = [...earned].sort((a, b) => a - b);
      saveExploration(exploration);
      toast(`Explorer Milestone · ${hit} sections`, {
        body: 'You’re unlocking more of NOVA every day (+20 XP bonus)!',
        moduleId: 'more',
        urgency: 'soft',
        mascot: 'excited',
      });
      addXp(20, 'explorer-milestone');
      return true;
    }
  }
  saveExploration(exploration);
  return missionDone;
}

// ── Learned rhythm, risk & return window ─────────────────────────────────────

export function getLearnedPatterns(now = new Date()): LearnedPatterns {
  const signals = getActivitySignals();
  const usage = getUsageHistory();
  const today = dayKey(now);
  const hourWeights: Record<number, number> = {};
  for (let h = 0; h < 24; h++) {
    const w = Number(usage.hours?.[String(h)]) || 0;
    if (w > 0) hourWeights[h] = (hourWeights[h] ?? 0) + w;
  }
  for (const o of signals.opens) {
    hourWeights[o.hour] = (hourWeights[o.hour] ?? 0) + 3;
  }
  for (const s of signals.sessions) {
    hourWeights[s.hour] = (hourWeights[s.hour] ?? 0) + Math.max(1, s.seconds / 120);
  }
  const topHours = Object.entries(hourWeights)
    .map(([h, weight]) => ({ hour: Number(h), weight }))
    .filter(x => x.hour >= 0 && x.hour <= 23 && x.weight > 0)
    .sort((a, b) => b.weight - a.weight || a.hour - b.hour)
    .slice(0, 3)
    .map(x => ({
      hour: x.hour,
      weight: Math.round(x.weight * 10) / 10,
      hhmm: `${String(x.hour).padStart(2, '0')}:15`,
      label: formatHourLabel(x.hour, 15),
    }));

  const topDays = Object.entries(signals.dayOfWeek)
    .map(([d, row]) => ({ dow: Number(d), opens: row.opens, seconds: row.seconds }))
    .filter(x => x.dow >= 0 && x.dow <= 6 && (x.opens > 0 || x.seconds > 0))
    .sort((a, b) => (b.opens * 30 + b.seconds) - (a.opens * 30 + a.seconds))
    .slice(0, 3)
    .map(x => ({ ...x, label: DAY_LABELS[x.dow] }));

  const sessCount = signals.sessions.length;
  const totalSessionSeconds = signals.sessions.reduce((sum, s) => sum + Math.max(0, Number(s.seconds) || 0), 0);
  const longestSessionSeconds = signals.sessions.reduce((mx, s) => Math.max(mx, Math.max(0, Number(s.seconds) || 0)), 0);
  const totalUsageSeconds = Object.values(usage.modules).reduce((sum, st) => sum + (Number(st?.seconds) || 0), 0);
  const totalVisits = Object.values(usage.modules).reduce((sum, st) => sum + (Number(st?.visits) || 0), 0);
  const avgSessionSeconds = sessCount > 0
    ? Math.round(totalSessionSeconds / sessCount)
    : totalVisits > 0
      ? Math.round(totalUsageSeconds / Math.max(1, totalVisits))
      : 0;

  // Dominant time-of-day from opens + session seconds.
  const partScore: Record<DayPart, number> = { morning: 0, afternoon: 0, evening: 0, night: 0 };
  for (const part of Object.keys(partScore) as DayPart[]) {
    const row = signals.timeOfDay[part];
    partScore[part] = (row?.opens ?? 0) * 5 + (row?.seconds ?? 0) / 30;
  }
  // Fall back to usage hour weights when no explicit opens were recorded yet.
  if (Object.values(partScore).every(v => v === 0)) {
    for (const [hStr, w] of Object.entries(hourWeights)) {
      partScore[dayPartFor(Number(hStr))] += w;
    }
  }
  const totalPartScore = Object.values(partScore).reduce((a, b) => a + b, 0);
  const timeOfDay = (Object.keys(partScore) as DayPart[]).sort((a, b) => partScore[b] - partScore[a])[0] ?? 'evening';
  const personaMap: Record<DayPart, { id: string; label: string; note: string }> = {
    morning: { id: 'early-bird', label: 'Early Bird', note: 'Your sharpest check-ins land before noon.' },
    afternoon: { id: 'afternoon-explorer', label: 'Afternoon Explorer', note: 'You usually check in after lunch.' },
    evening: { id: 'evening-scholar', label: 'Evening Scholar', note: 'Your strongest window is in the evening.' },
    night: { id: 'night-owl', label: 'Night Owl', note: 'You do your best thinking late at night.' },
  };
  const persona = totalPartScore > 0
    ? personaMap[timeOfDay]
    : { id: 'unmapped', label: 'Getting to know you', note: 'Open NOVA a few times and your rhythm appears here.' };

  const batterySamples = signals.battery.length > 0
    ? signals.battery
    : signals.lastBattery ? [signals.lastBattery] : [];
  const lastBattery = signals.lastBattery ?? batterySamples[batterySamples.length - 1] ?? null;
  const avgBatteryPct = batterySamples.length > 0
    ? Math.round(batterySamples.reduce((s, b) => s + b.pct, 0) / batterySamples.length)
    : null;
  const chargingShare = batterySamples.length > 0
    ? Math.round((batterySamples.filter(b => b.charging).length / batterySamples.length) * 100) / 100
    : 0;
  const lowBatteryOpens = batterySamples.filter(b => b.pct <= 26 && !b.charging).length;

  let batteryInsight = 'Battery signals appear after NOVA sees your first device sample.';
  if (lastBattery) {
    if (lastBattery.charging) {
      batteryInsight = `Charging at ${lastBattery.pct}% — a longer focus block fits right now.`;
    } else if (lastBattery.pct <= 25) {
      batteryInsight = `Battery ${lastBattery.pct}% — two-minute micro sessions are safest.`;
    } else {
      batteryInsight = `Last seen at ${lastBattery.pct}%${avgBatteryPct !== null ? ` · usually ${avgBatteryPct}% when you open` : ''}${chargingShare >= 0.5 ? ' · often charging' : ''}.`;
    }
  }

  // Absence / streak risk.
  let lastActiveDay = signals.lastActiveDay;
  if (!lastActiveDay && signals.lastOpenAt) lastActiveDay = dayKey(new Date(signals.lastOpenAt));
  if (!lastActiveDay) {
    const days = Object.keys(usage.daily ?? {}).sort();
    if (days.length) lastActiveDay = days[days.length - 1];
  }
  let daysSinceLastActive = 0;
  if (lastActiveDay && /^\d{4}-\d{2}-\d{2}$/.test(lastActiveDay)) {
    daysSinceLastActive = Math.max(0, Math.min(999, localDayDiff(lastActiveDay, today)));
  }
  let risk: LearnedPatterns['risk'] = 'none';
  if (lastActiveDay) {
    if (daysSinceLastActive >= 3) risk = 'lapsed';
    else if (daysSinceLastActive === 2) risk = 'critical';
    else if (daysSinceLastActive === 1) risk = 'at-risk';
    else if (signals.opens.length > 0 && todayXp() === 0 && now.getHours() >= 19) risk = 'watch';
  }

  const bestHour = topHours[0]?.hour ?? (Number(getAdaptiveActiveHours(1)[0]?.hour) || 19);
  const minute = 15;
  let candidate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), bestHour, minute, 0, 0);
  let isNow = false;
  let windowLabel: string;
  if (now.getHours() === bestHour) {
    isNow = true;
    windowLabel = `Right now · your ${formatHourLabel(bestHour, 0)} window`;
  } else if (candidate.getTime() <= now.getTime()) {
    candidate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, bestHour, minute, 0, 0);
    windowLabel = `Tomorrow · ${formatHourLabel(bestHour, minute)}`;
  } else {
    windowLabel = `Today · ${formatHourLabel(bestHour, minute)}`;
  }
  const hhmm = `${String(bestHour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;

  const comebacksByHour: Record<number, number> = {};
  for (const c of signals.comebacks) comebacksByHour[c.hour] = (comebacksByHour[c.hour] ?? 0) + 1;
  const comebackHourEntry = Object.entries(comebacksByHour).sort((a, b) => b[1] - a[1])[0];
  const comebackHour = comebackHourEntry ? Number(comebackHourEntry[0]) : null;

  const totalOpens = signals.opens.length + totalVisits;
  const usageDayCount = Object.keys(usage.daily ?? {}).length;
  const confidence = Math.max(0, Math.min(100,
    Math.min(signals.opens.length, 10) * 6
    + Math.min(sessCount, 6) * 5
    + Math.min(batterySamples.length, 5) * 2
    + Math.min(usageDayCount, 5) * 4,
  ));

  const activeDaySet = new Set<string>([
    ...signals.activeDays,
    ...Object.keys(usage.daily ?? {}).filter(d => (Number(usage.daily[d]) || 0) > 0),
  ]);
  const weekRhythm: LearnedPatterns['weekRhythm'] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    const k = dayKey(d);
    weekRhythm.push({
      day: k,
      label: DAY_LABELS[d.getDay()].slice(0, 1),
      active: activeDaySet.has(k),
      isToday: i === 0,
    });
  }
  let visitStreak = 0;
  for (let i = 0; i < 30; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    const k = dayKey(d);
    if (activeDaySet.has(k)) visitStreak += 1;
    else if (i === 0) continue; // grace for today before action
    else break;
  }

  const sessionSummary = avgSessionSeconds > 0 ? `avg session ${formatDurationShort(avgSessionSeconds)}` : 'collecting session length';
  const hourSummary = topHours[0] ? `opens peak around ${topHours[0].label}` : 'still mapping your hours';
  return {
    totalOpens,
    totalSessions: sessCount || signals.totalSessions,
    avgSessionSeconds,
    longestSessionSeconds,
    topHours,
    topDays,
    persona,
    timeOfDay,
    timeOfDayLabel: DAY_PART_LABELS[timeOfDay],
    avgBatteryPct,
    chargingShare,
    lowBatteryOpens,
    lastBattery,
    nextBestWindow: {
      label: windowLabel,
      at: candidate.toISOString(),
      isNow,
      hhmm,
      hour: bestHour,
      minute,
    },
    risk,
    daysSinceLastActive,
    signalSummary: `${persona.label} · ${hourSummary} · ${sessionSummary}`,
    batteryInsight,
    bestReturnHour: bestHour,
    comebackHour,
    confidence,
    visitStreak,
    weekRhythm,
  };
}

/** Picks a right-sized activity based on live battery, charging state & active mode. */
export function getBatteryAwareRecommendation(
  mode: ContentMode = 'all',
  settings?: Partial<NovaSettings>,
  now = new Date(),
): BatteryAwarePick {
  const patterns = getLearnedPatterns(now);
  const bat = patterns.lastBattery;
  const isNight = now.getHours() >= 22 || now.getHours() < 5;
  const lowBat = !!bat && bat.pct <= 25 && !bat.charging;
  const candidatesByTier = lowBat || isNight
    ? ['quickquiz', 'review', 'speedcalc', 'brainteasers', 'typing', 'toolbox', 'chess']
    : bat?.charging
      ? ['pythonlab', 'examprep', 'subjects', 'learningpaths', 'chess', 'network', 'arcade']
      : ['review', 'subjects', 'quickquiz', 'pythonlab', 'formulas', 'typing', 'chess'];
  const allowed = allowedModules(mode, settings);
  const pickedId = candidatesByTier.find(id => allowed.some(m => m.id === id)) ?? allowed[0]?.id ?? 'home';
  const mod = moduleById(pickedId);
  if (lowBat) {
    return {
      moduleId: pickedId,
      name: mod?.name ?? 'Quick Quiz',
      minutes: 2,
      modeLabel: 'Micro Sprint',
      reason: `Battery ${bat.pct}% — lightweight 2-minute round protects your streak with almost zero drain.`,
    };
  }
  if (bat?.charging) {
    return {
      moduleId: pickedId,
      name: mod?.name ?? 'Subjects',
      minutes: 12,
      modeLabel: 'Deep Focus',
      reason: `Plugged in (${bat.pct}%) — ideal time for a 12-minute deep session.`,
    };
  }
  return {
    moduleId: pickedId,
    name: mod?.name ?? 'Review',
    minutes: 5,
    modeLabel: 'Balanced',
    reason: isNight
      ? 'Quiet 5-minute night wind-down keeps your streak warm.'
      : `Matches your ${patterns.persona.label.toLowerCase()} pace (${formatDurationShort(Math.max(180, patterns.avgSessionSeconds || 300))}).`,
  };
}

/** Learned best notification/check-in clock time (adaptive notification timing). */
export function getOptimalReturnTime(now = new Date()): { hour: number; minute: number; hhmm: string } {
  const signals = getActivitySignals();
  if (signals.opens.length > 0 || signals.sessions.length > 0) {
    const patterns = getLearnedPatterns(now);
    return {
      hour: patterns.bestReturnHour,
      minute: patterns.nextBestWindow.minute,
      hhmm: patterns.nextBestWindow.hhmm,
    };
  }
  const peaks = getAdaptiveActiveHours(3);
  if (peaks.length > 0) {
    return {
      hour: peaks[0].hour,
      minute: 30,
      hhmm: `${String(peaks[0].hour).padStart(2, '0')}:30`,
    };
  }
  return { hour: 19, minute: 30, hhmm: '19:30' };
}

export interface RetentionSnapshot {
  patterns: LearnedPatterns;
  coverage: DiscoveryCoverage;
  mission: ExplorationMission;
  missionDoneToday: boolean;
  batteryPick: BatteryAwarePick;
}

/** One call for Home / Activity / Mascot to read the complete learned state. */
export function getRetentionSnapshot(mode: ContentMode = 'all', settings?: Partial<NovaSettings>, now = new Date(), missionShift = 0): RetentionSnapshot {
  const patterns = getLearnedPatterns(now);
  const coverage = getExplorationCoverage(mode, settings);
  const mission = getDailyMission(mode, settings, missionShift);
  const batteryPick = getBatteryAwareRecommendation(mode, settings, now);
  return {
    patterns,
    coverage,
    mission,
    missionDoneToday: mission.completed,
    batteryPick,
  };
}

export function resetActivitySignals(): void {
  lsSet(ACTIVITY_SIGNALS_KEY, emptySignals());
}

export function resetExploration(): void {
  lsSet(EXPLORATION_KEY, { discovered: {}, missions: [], completedDays: [], totalMissions: 0, milestonesEarned: [] });
}
