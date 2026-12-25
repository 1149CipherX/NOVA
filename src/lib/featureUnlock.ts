// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · FEATURE SELECTION & LEVEL UNLOCKS (`src/lib/featureUnlock.ts`)
// ═════════════════════════════════════════════════════════════════════════════
// Lets users choose the features they want on Home (Lingua, Media Player, chess,
// arcade, Python Lab, Cyber Hub…) while rewarding steady XP with new unlockable
// features at higher levels. Selections live inside `nova_settings.features`
// (already backed up and validated) so no extra localStorage key is needed.
// Deep links always keep working; this layer only drives Home/feature UI.
import { getSettings, saveSettings } from '@/lib/storage';
import { getTotalXp, levelOf } from '@/lib/xp';

export interface FeatureSpec {
  id: string;
  label: string;
  desc: string;
  /** Primary module opened from the feature tile. */
  moduleId: string;
  target?: string;
  /** Modules that belong to this feature (used for grouping/counting). */
  modules: string[];
  /** Minimum XP level required to switch this feature on. */
  minLevel: number;
  /** Selected for brand-new profiles unless the user opts out. */
  defaultOn: boolean;
}

export const FEATURE_CATALOG: FeatureSpec[] = [
  {
    id: 'subjects', label: 'ICS Subjects & Exam Hall',
    desc: '7 HSSC-II subjects, chapter MCQs, solved answers, Exam Hall & Review.',
    moduleId: 'subjects', modules: ['subjects', 'review', 'examprep', 'exam'], minLevel: 1, defaultOn: true,
  },
  {
    id: 'lingua', label: 'Lingua Languages',
    desc: 'Popular & rare languages, phrasebook, pronunciation & Quiz Arena.',
    moduleId: 'lingua', modules: ['lingua'], minLevel: 1, defaultOn: true,
  },
  {
    id: 'python', label: 'Python Lab',
    desc: 'Offline IDE, 55 exercises, Basics (8) & Exercise Inbox.',
    moduleId: 'pythonlab', modules: ['pythonlab', 'terminal'], minLevel: 1, defaultOn: true,
  },
  {
    id: 'notes', label: 'Notes & Planner',
    desc: 'Sticky notes, daily planner, Life OS milestones & focus tools.',
    moduleId: 'planner', modules: ['planner', 'notes', 'lifeos', 'toolbox'], minLevel: 1, defaultOn: true,
  },
  {
    id: 'media', label: 'Media Player',
    desc: 'Offline songs & movies, Liked, Most played, playlists & recaps.',
    moduleId: 'media', modules: ['media'], minLevel: 2, defaultOn: false,
  },
  {
    id: 'chess', label: 'Chess Grandmaster',
    desc: 'Play the engine, Position Lab, Themes Studio & pass-and-play.',
    moduleId: 'chess', modules: ['chess'], minLevel: 2, defaultOn: false,
  },
  {
    id: 'health', label: 'Health & Fitness',
    desc: 'Weekly activity goals, desk-reset timer, hydration & sleep planner.',
    moduleId: 'health', modules: ['health'], minLevel: 2, defaultOn: false,
  },
  {
    id: 'online', label: 'World Desk & Live Earth',
    desc: 'Cached weather, world headlines, Wikipedia & live Earth telemetry.',
    moduleId: 'worlddesk', modules: ['worlddesk', 'earth', 'browser'], minLevel: 3, defaultOn: false,
  },
  {
    id: 'arcade', label: 'Arcade & Brain Games',
    desc: '13 arcade games, Block Smash, Runner, 2048, Tetris & riddles.',
    moduleId: 'arcade', modules: ['arcade', 'brainteasers'], minLevel: 3, defaultOn: false,
  },
  {
    id: 'ludo', label: 'Ludo Star Arena',
    desc: '4 game modes, bots, Arena Shop & 2v2 pass-and-play.',
    moduleId: 'ludo', modules: ['ludo'], minLevel: 3, defaultOn: false,
  },
  {
    id: 'cyber', label: 'Cyber Hub & Skills Studio',
    desc: 'Defence playbooks, interactive Test Lab & 8 real-world skill tracks.',
    moduleId: 'cyber', modules: ['cyber', 'skills'], minLevel: 4, defaultOn: false,
  },
  {
    id: 'graph', label: 'Concept Graphs',
    desc: '89 interactive chapter explainers with memory cheatsheets.',
    moduleId: 'graphexplainer', modules: ['graphexplainer'], minLevel: 4, defaultOn: false,
  },
];

export const FEATURE_IDS = FEATURE_CATALOG.map(f => f.id);
export const DEFAULT_FEATURE_IDS = FEATURE_CATALOG.filter(f => f.defaultOn).map(f => f.id);
export const FEATURES_CHANGED_EVENT = 'nova:features';

export function featureById(id: string): FeatureSpec | undefined {
  return FEATURE_CATALOG.find(f => f.id === id);
}

export function currentLevel(): number {
  try { return levelOf(getTotalXp()); } catch { return 1; }
}

/** Normalises stored selections: unknown ids are ignored, defaults apply when absent. */
export function sanitizeFeatureSelection(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [...DEFAULT_FEATURE_IDS];
  const seen = new Set<string>();
  for (const id of raw) {
    if (typeof id === 'string' && featureById(id)) seen.add(id);
  }
  return FEATURE_CATALOG.filter(f => seen.has(f.id)).map(f => f.id);
}

/** Feature ids stored in settings (before level-gating). */
export function getSelectedFeatureIds(): string[] {
  try { return sanitizeFeatureSelection(getSettings().features); } catch { return [...DEFAULT_FEATURE_IDS]; }
}

export function isFeatureUnlocked(id: string, level = currentLevel()): boolean {
  const spec = featureById(id);
  if (!spec) return false;
  try {
    if (getSettings().purposeLock === 'power') return true;
  } catch { /* optional */ }
  return level >= spec.minLevel;
}

/** Selected AND unlocked features. */
export function getActiveFeatureIds(level = currentLevel()): string[] {
  return getSelectedFeatureIds().filter(id => isFeatureUnlocked(id, level));
}

export function isFeatureActive(id: string, level = currentLevel()): boolean {
  return getActiveFeatureIds(level).includes(id);
}

function persist(ids: string[]): void {
  const clean = sanitizeFeatureSelection(ids);
  try {
    const s = getSettings();
    saveSettings({ ...s, features: clean });
    window.dispatchEvent(new CustomEvent(FEATURES_CHANGED_EVENT, { detail: clean }));
  } catch { /* settings unavailable */ }
}

/** Turn one feature on/off. Enabling a level-locked feature is refused. */
export function setFeatureSelected(id: string, on: boolean): { ok: boolean; reason?: 'unknown' | 'locked' } {
  const spec = featureById(id);
  if (!spec) return { ok: false, reason: 'unknown' };
  if (on && !isFeatureUnlocked(id)) return { ok: false, reason: 'locked' };
  const cur = getSelectedFeatureIds();
  const has = cur.includes(id);
  if (on && !has) persist([...cur, id]);
  else if (!on && has) persist(cur.filter(x => x !== id));
  return { ok: true };
}

export function toggleFeatureSelected(id: string): { ok: boolean; reason?: 'unknown' | 'locked' } {
  return setFeatureSelected(id, !getSelectedFeatureIds().includes(id));
}

export interface NextUnlock {
  spec: FeatureSpec;
  levelsAway: number;
}

/** Next level at which at least one new feature unlocks (null when all are open). */
export function nextFeatureUnlock(level = currentLevel()): NextUnlock | null {
  const locked = FEATURE_CATALOG.filter(f => f.minLevel > level).sort((a, b) => a.minLevel - b.minLevel);
  if (locked.length === 0) return null;
  return { spec: locked[0], levelsAway: locked[0].minLevel - level };
}

export function featureForModule(moduleId: string): FeatureSpec | undefined {
  return FEATURE_CATALOG.find(f => f.modules.includes(moduleId));
}

/** Levels at which new features unlock, for progress hints. */
export function featureUnlockLevels(): number[] {
  return [...new Set(FEATURE_CATALOG.map(f => f.minLevel))].sort((a, b) => a - b);
}
