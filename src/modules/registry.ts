// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · MODULE REGISTRY — the single source of truth for navigation
// ═════════════════════════════════════════════════════════════════════════════
// This list drives: bottom-nav "More" directory, command palette, reminder
// target picker, and deep-link validation (#id/target). Counts in `desc`
// read the data files live, so adding content updates the UI copy for free.
//
// ── ADD A NEW MODULE (4 steps) ──────────────────────────────────────────────
// 1. Build the component (any file in src/modules/), accepting ModuleProps:
//      export function MyThing({ onNavigate, onBack, target }: ModuleProps) { … }
//    Wrap its UI in <ModuleShell title=… onBack={onBack}> for the back button.
// 2. Add a lazy entry in src/App.tsx → REGISTRY:
//      mything: L(import('@/modules/MyFile'), 'MyThing'),
// 3. Add a meta row to MODULES below (pick a GROUP and a lucide icon).
// 4. OPTIONAL: add a command-palette quick action in src/components/Shell.tsx.
// Deep links, the More page, and reminder targeting start working instantly.
// Set `offlineReady: false` ONLY if the module truly needs network (be honest).
// ═════════════════════════════════════════════════════════════════════════════
import {
  Home, Layers, BookOpen, Trophy, Timer, Languages, Cpu, Sigma, Atom, Zap, FunctionSquare, Palette, ShieldCheck, Scale, Link2, Crown, Dices, Gamepad2, Brain, Download, TerminalSquare, StickyNote, QrCode, ScanSearch, FileText, Network, Code2, Wrench, Quote, Music, GraduationCap, HeartPulse, Settings2, Globe, Globe2, BookOpenCheck, Settings, MoonStar, Grid3X3, CalendarDays, CalendarClock, Library, BookOpenText, Lightbulb, History, NotebookPen, TrendingUp, BarChart2, type LucideIcon, Compass, Film, Sparkles, Archive, Laptop,
} from 'lucide-react';
import { SUBJECTS } from '@/data/subjects/study';
import { SKILL_TRACKS } from '@/data/knowledge/skillsData';
import { CHAPTER_GRAPHS } from '@/data/subjects/chapterGraphs';
import type { ContentMode, DedicatedPurposeId, NovaSettings } from '@/lib/storage';
import { FORMULAS } from '@/data/subjects/formulas';
import { FORMULA_TECHNIQUES } from '@/data/subjects/formulaLearning';
import { GK_CAPITALS, GK_ITEMS } from '@/data/knowledge/generalKnowledge';
import { WORLD_PLACES } from '@/data/knowledge/worldMap';
import { WORLD_FLAGS, WORLD_NATURE } from '@/data/knowledge/worldFlags';
import { CYBER, PSYCH } from '@/data/knowledge/knowledge';
import { PY_EXERCISES } from '@/data/knowledge/toolsData';
import { PUZZLE_COUNT } from '@/lib/chess';
import { BOOKS } from '@/data/knowledge/books';
import { SPEED_PHASES } from '@/data/subjects/learn';
import { GLOSSARY } from '@/data/subjects/glossary';
import { EVENTS } from '@/data/knowledge/timeline';
import { CAREERS } from '@/data/knowledge/careers';
import { FACTS, QUOTES } from '@/data/knowledge/dailyInspire';
import { RIDDLES } from '@/data/knowledge/riddles';
import { LINGUA_POPULAR_COUNT, LINGUA_RARE_COUNT } from '@/data/knowledge/linguaData';

export interface ModuleMeta { id: string; name: string; group: string; desc: string; icon: LucideIcon; offlineReady?: boolean }

export const GROUPS = ['Study', 'Learning & Cyber', 'Games & Brain', 'Tools', 'System', 'Faith'];

export type NovaPillarId = 'core' | 'academy' | 'universe';

export interface NovaPillarSpec {
  id: NovaPillarId;
  order: 1 | 2 | 3;
  name: string;
  shortName: string;
  desc: string;
  accent: string;
  ids: Set<string>;
}

export const NOVA_PILLARS: NovaPillarSpec[] = [
  {
    id: 'core',
    order: 1,
    name: '1. NOVA Core',
    shortName: 'Core',
    desc: 'Reliability · offline cache · backups · security & performance',
    accent: '#10b981',
    ids: new Set([
      'settings', 'customize', 'system', 'notes', 'docs', 'terminal',
      'toolbox', 'network', 'qr', 'image', 'cyber',
    ]),
  },
  {
    id: 'academy',
    order: 2,
    name: '2. NOVA Academy',
    shortName: 'Academy',
    desc: 'HSSC-II ICS curriculum · FBISE papers · chapters · MCQs & progress',
    accent: '#8b5cf6',
    ids: new Set([
      'subjects', 'exam', 'examprep', 'studylibrary', 'review', 'graphexplainer',
      'quickquiz', 'dailyquest', 'planner', 'learningpaths', 'english', 'mathlab',
      'physicslab', 'speedcalc', 'formulas', 'writinglab', 'glossary', 'studyhub',
      'pythonlab', 'lingua', 'future',
    ]),
  },
  {
    id: 'universe',
    order: 3,
    name: '3. NOVA Universe',
    shortName: 'Universe',
    desc: 'Games · Life OS · research · tools & entertainment',
    accent: '#22d3ee',
    ids: new Set([
      'chess', 'ludo', 'arcade', 'lifeos', 'gk', 'worldmap', 'timelines',
      'books', 'inspire', 'nexus', 'brainteasers', 'psych', 'careers', 'skills',
      'ethics', 'quran', 'health', 'achievements', 'cinema', 'mapvault',
      'media', 'worlddesk', 'browser', 'arroxy', 'earth', 'links',
    ]),
  },
];

export function modulePillar(id: string): NovaPillarId {
  for (const p of NOVA_PILLARS) {
    if (p.ids.has(id)) return p.id;
  }
  return 'universe';
}

/** Strictly Study / HSSC-II ICS academic & productivity support modules shown in "Study" mode. */
export const STUDY_MODULE_IDS = new Set([
  'planner', 'examprep', 'books', 'quickquiz', 'dailyquest', 'learningpaths', 'skills', 'achievements',
  'glossary', 'timelines', 'writinglab', 'careers', 'review', 'studylibrary',
  'subjects', 'graphexplainer', 'exam', 'english', 'lingua', 'studyhub', 'mathlab', 'physicslab',
  'speedcalc', 'formulas', 'gk', 'worldmap', 'cyber', 'ethics', 'links',
  'pythonlab', 'terminal', 'network', 'toolbox', 'docs', 'customize', 'system', 'lifeos',
  'quran', 'notes', 'future', 'inspire', 'nexus', 'brainteasers', 'psych',
]);

/** Dedicated Tools & Developer Workbench modules shown in "Tools" mode. */
export const TOOLS_MODULE_IDS = new Set([
  'toolbox', 'network', 'pythonlab', 'terminal', 'docs', 'qr', 'image',
  'mapvault', 'mathlab', 'physicslab', 'formulas', 'speedcalc',
  'notes', 'cyber', 'system', 'links', 'browser', 'customize', 'msgvault', 'pcconnect',
]);

/** Entertainment, games, media, browsing & leisure modules shown in "Entertainment" mode. */
export const ENTERTAINMENT_MODULE_IDS = new Set([
  'chess', 'ludo', 'arcade', 'arroxy', 'cinema',
  'media', 'worlddesk', 'browser', 'earth',
]);

export interface PurposeGroupSpec {
  id: DedicatedPurposeId;
  name: string;
  shortName: string;
  tagline: string;
  accent: string;
  tabs: readonly [string, string][];
  moduleIds: Set<string>;
}

export const PURPOSE_GROUPS: Record<DedicatedPurposeId, PurposeGroupSpec> = {
  studies: {
    id: 'studies',
    name: 'Studies & Exams',
    shortName: 'Studies',
    tagline: 'Strictly HSSC-II subjects, Concept Graphs, SRS Review, Exam Hall, Labs & Courses.',
    accent: '#8b5cf6',
    tabs: [['home', 'Home'], ['subjects', 'Subjects'], ['review', 'Review'], ['exam', 'Exam'], ['more', 'Studies']],
    moduleIds: new Set([
      'subjects', 'graphexplainer', 'review', 'studylibrary', 'exam', 'examprep', 'planner',
      'english', 'mathlab', 'physicslab', 'speedcalc', 'formulas', 'studyhub', 'writinglab',
      'glossary', 'quickquiz', 'dailyquest', 'learningpaths', 'skills', 'books', 'careers', 'future', 'achievements',
    ]),
  },
  entertainment: {
    id: 'entertainment',
    name: 'Entertainment & Games',
    shortName: 'Entertainment',
    tagline: 'Pure gaming & media space — Arcade (13), Chess, Ludo Star Arena, Media Player & Arroxy.',
    accent: '#ec4899',
    tabs: [['home', 'Home'], ['arcade', 'Arcade'], ['chess', 'Chess'], ['ludo', 'Ludo'], ['more', 'Games']],
    moduleIds: new Set(['arcade', 'chess', 'ludo', 'media', 'arroxy', 'earth']),
  },
  research: {
    id: 'research',
    name: 'Research & Discovery',
    shortName: 'Research',
    tagline: 'Encyclopedic atlas, GK, World Map, Timelines, Concept Graphs/Maps, Books & Notes.',
    accent: '#22d3ee',
    tabs: [['home', 'Home'], ['gk', 'GK Atlas'], ['worldmap', 'Map'], ['timelines', 'Timelines'], ['more', 'Research']],
    moduleIds: new Set([
      'gk', 'worldmap', 'timelines', 'books', 'inspire', 'glossary', 'skills', 'graphexplainer',
      'studylibrary', 'careers', 'lingua', 'worlddesk', 'links', 'notes', 'docs', 'achievements',
    ]),
  },
  online: {
    id: 'online',
    name: 'Online & Live Web',
    shortName: 'Online',
    tagline: 'Focused live web workspace — World Desk, In-App Browser, Verified Links & Arroxy.',
    accent: '#38bdf8',
    tabs: [['home', 'Home'], ['worlddesk', 'World Desk'], ['browser', 'Browser'], ['links', 'Links'], ['more', 'Online']],
    moduleIds: new Set(['worlddesk', 'browser', 'links', 'arroxy', 'network', 'earth']),
  },
  tools: {
    id: 'tools',
    name: 'Tools & Dev Lab',
    shortName: 'Tools',
    tagline: 'Code, math & device workbench — Toolbox, Python IDE, Terminal, Network, QR & Cyber.',
    accent: '#10b981',
    tabs: [['home', 'Home'], ['toolbox', 'Toolbox'], ['pythonlab', 'Python'], ['terminal', 'Terminal'], ['more', 'Tools']],
    moduleIds: new Set([
      'toolbox', 'pythonlab', 'terminal', 'network', 'qr', 'image', 'docs', 'notes',
      'mathlab', 'physicslab', 'formulas', 'speedcalc', 'cyber', 'mapvault', 'system', 'customize',
    ]),
  },
  mind: {
    id: 'mind',
    name: 'Mind, Habits & Faith',
    shortName: 'Mind',
    tagline: 'Calm reflection & clarity — Life OS, Habits, Brain Teasers, Psychology, Health & Quran.',
    accent: '#f59e0b',
    tabs: [['home', 'Home'], ['lifeos', 'Life OS'], ['system', 'Habits'], ['quran', 'Faith'], ['more', 'Mind']],
    moduleIds: new Set([
      'brainteasers', 'psych', 'skills', 'ethics', 'quran', 'health', 'lifeos', 'system',
      'inspire', 'books', 'notes', 'achievements',
    ]),
  },
  power: {
    id: 'power',
    name: 'Apex Power Studio',
    shortName: 'Apex',
    tagline: 'Unlocks all 62+ modules, every level-gated feature pack, cmd terminal, permissions & power studio tools.',
    accent: '#eab308',
    tabs: [['home', 'Home'], ['studyhub', 'Study'], ['pcconnect', 'PC Sync'], ['msgvault', 'Vault'], ['more', 'Apex']],
    moduleIds: new Set<string>(),
  },
};

export const PURPOSE_GROUP_LIST: PurposeGroupSpec[] = [
  PURPOSE_GROUPS.power,
  PURPOSE_GROUPS.studies,
  PURPOSE_GROUPS.entertainment,
  PURPOSE_GROUPS.research,
  PURPOSE_GROUPS.online,
  PURPOSE_GROUPS.tools,
  PURPOSE_GROUPS.mind,
];

export const MODE_TABS: Record<ContentMode, readonly [string, string][]> = {
  all: [['home', 'Home'], ['review', 'Review'], ['subjects', 'Subjects'], ['exam', 'Exam'], ['more', 'More']],
  study: [['home', 'Home'], ['subjects', 'Subjects'], ['review', 'Review'], ['exam', 'Exam'], ['more', 'Study Vault']],
  tools: [['home', 'Home'], ['toolbox', 'Toolbox'], ['network', 'Network'], ['pythonlab', 'Python'], ['more', 'Tools Hub']],
  entertainment: [['home', 'Home'], ['arcade', 'Arcade'], ['chess', 'Chess'], ['ludo', 'Ludo'], ['more', 'Fun Hub']],
};

export function getModeTabs(mode: ContentMode, settings?: Partial<NovaSettings>): readonly [string, string][] {
  if (settings?.purposeLock && PURPOSE_GROUPS[settings.purposeLock]) {
    return PURPOSE_GROUPS[settings.purposeLock].tabs;
  }
  return MODE_TABS[mode] ?? MODE_TABS.all;
}

export function defaultModulesForMode(mode: ContentMode): Set<string> {
  if (mode === 'study') return STUDY_MODULE_IDS;
  if (mode === 'tools') return TOOLS_MODULE_IDS;
  if (mode === 'entertainment') return ENTERTAINMENT_MODULE_IDS;
  return new Set(MODULES.map(m => m.id));
}

export function resolvedModeSet(mode: ContentMode, settings?: Partial<NovaSettings>): Set<string> {
  if (settings?.purposeLock && PURPOSE_GROUPS[settings.purposeLock]) {
    return PURPOSE_GROUPS[settings.purposeLock].moduleIds;
  }
  const custom = settings?.customModes?.[mode];
  if (Array.isArray(custom)) return new Set(custom);
  return defaultModulesForMode(mode);
}

/** Returns true if a module id belongs to the chosen ContentMode or active DedicatedPurpose lock. */
export function isModuleAllowedInMode(id: string, mode: ContentMode, settings?: Partial<NovaSettings>): boolean {
  if (id === 'home' || id === 'more' || id === 'settings') return true;
  if (settings?.purposeLock && PURPOSE_GROUPS[settings.purposeLock]) {
    return PURPOSE_GROUPS[settings.purposeLock].moduleIds.has(id);
  }
  if (mode === 'all' && !Array.isArray(settings?.customModes?.all)) return true;
  return resolvedModeSet(mode, settings).has(id);
}

export const MODULES: ModuleMeta[] = [
  { id: 'customize', name: 'Customization Studio', group: 'System', desc: 'Visual UI editor · personal content · import/export', icon: Palette },
  { id: 'home', name: 'Home', group: 'Study', desc: 'Your daily command center', icon: Home },
  { id: 'planner', name: 'Study Planner', group: 'Study', desc: 'Tasks · daily goals · study log · analytics', icon: CalendarDays },
  { id: 'examprep', name: 'Exam Prep', group: 'Study', desc: 'Countdown · syllabus tracker · mistake log', icon: CalendarClock },
  { id: 'books', name: 'Book Summaries', group: 'Study', desc: `${BOOKS.length} books · key ideas · flashcards · shelf`, icon: Library },
  { id: 'quickquiz', name: 'Quick Quiz', group: 'Study', desc: 'Rapid MCQ rounds · best scores · misses to flashcards', icon: Zap },
  { id: 'dailyquest', name: 'Daily Quest', group: 'Study', desc: '5 mixed questions · offline · daily XP', icon: Zap },
  { id: 'learningpaths', name: 'Learning Paths', group: 'Study', desc: '18 guided tracks · lessons · checkpoints', icon: BookOpen },
  { id: 'lifeos', name: 'Life OS', group: 'System', desc: 'Goals · projects · daily routines · weekly review', icon: Compass },
  { id: 'inspire', name: 'Facts & Quotes', group: 'Study', desc: `${FACTS.length} facts · ${QUOTES.length} quotes · term of the day`, icon: Quote },
  { id: 'nexus', name: 'Nexus Gauntlet', group: 'Study', desc: 'Experimental 10-question arena · subjects · atlas · terms · quotes · facts', icon: Sparkles },
  { id: 'brainteasers', name: 'Brain Teasers', group: 'Study', desc: `${RIDDLES.length} riddles & logic puzzles · riddle of the day`, icon: Brain },
  { id: 'achievements', name: 'Achievements', group: 'Study', desc: 'Badges for XP, streaks, quests & more', icon: Trophy },
  { id: 'glossary', name: 'Glossary', group: 'Study', desc: `${GLOSSARY.length} exam terms · practice · flashcards`, icon: Lightbulb },
  { id: 'timelines', name: 'Timelines', group: 'Study', desc: `${EVENTS.length} key dates · Which came first? quiz`, icon: History },
  { id: 'writinglab', name: 'Writing Lab', group: 'Study', desc: 'Letters · essays · reports · writing checker', icon: NotebookPen },
  { id: 'careers', name: 'Career Explorer', group: 'Study', desc: `${CAREERS.length} paths · interest match · saved`, icon: TrendingUp },
  { id: 'review', name: 'Review · SRS', group: 'Study', desc: 'Spaced repetition flashcards', icon: Layers },
  { id: 'skills', name: 'Skills Studio', group: 'Learning & Cyber', desc: `${SKILL_TRACKS.length} practical skills · frameworks · drills · roadmap`, icon: Compass },
  { id: 'graphexplainer', name: 'Concept Graphs', group: 'Study', desc: `${CHAPTER_GRAPHS.length} visual curves & flow diagrams by subject & chapter`, icon: BarChart2 },
  { id: 'studylibrary', name: 'Study Library', group: 'Study', desc: 'Search notes, MCQs and written questions across subjects', icon: BookOpenText },
  { id: 'subjects', name: 'Subjects', group: 'Study', desc: `${SUBJECTS.length} vaults · units · MCQ banks`, icon: BookOpen },
  { id: 'exam', name: 'Exam Hall', group: 'Study', desc: 'Timed FBISE-style papers', icon: Timer },
  { id: 'english', name: 'English Course', group: 'Study', desc: 'Grammar · vocab · RC roadmap', icon: Languages },
  { id: 'lingua', name: 'Lingua', group: 'Learning & Cyber', desc: `${LINGUA_POPULAR_COUNT} popular · ${LINGUA_RARE_COUNT} rare languages · phrasebook & quiz`, icon: Languages },
  { id: 'studyhub', name: 'Study Hub', group: 'Study', desc: 'ICS · SQL · logic · Python · Fibonacci', icon: Cpu },
  { id: 'mathlab', name: 'Math Lab', group: 'Study', desc: 'Vedic tricks · drills · grapher', icon: Sigma },
  { id: 'physicslab', name: 'Physics Lab', group: 'Study', desc: 'Motion · electricity · waves · modern physics calculators', icon: Atom },
  { id: 'speedcalc', name: 'Speed Calculations', group: 'Study', desc: `${SPEED_PHASES.length}-phase mental math course · lessons · timed drills · mastery`, icon: Zap },
  { id: 'formulas', name: 'Formula Vault', group: 'Study', desc: `${FORMULAS.length} formulas · ${FORMULA_TECHNIQUES.length} memory tricks · 3-mode arena`, icon: FunctionSquare },
  { id: 'gk', name: 'General Knowledge', group: 'Study', desc: `${GK_ITEMS.length} GK briefs · ${GK_CAPITALS.length} capitals · quiz`, icon: BookOpenCheck },
  { id: 'worldmap', name: 'World Map', group: 'Study', desc: `${WORLD_PLACES.length} places · ${WORLD_FLAGS.length} flags quiz · ${WORLD_NATURE.length} habitats`, icon: Globe },
  { id: 'cyber', name: 'Cyber Hub', group: 'Learning & Cyber', desc: `${CYBER.length} techniques · daily challenge · PECA · defence quiz`, icon: ShieldCheck },
  { id: 'cinema', name: 'Open Cinema & Torrents', group: 'Tools', desc: 'Public domain movies · MP4 watch/download · .torrent & magnet', icon: Film, offlineReady: false },
  { id: 'ethics', name: 'Ethics & Legal', group: 'Learning & Cyber', desc: 'Virtues · vices · myths · scenarios', icon: Scale },
  { id: 'links', name: 'Useful & Verified Links', group: 'Learning & Cyber', desc: 'Useful + verified official links · pin · search (needs network)', icon: Link2, offlineReady: false },
  { id: 'chess', name: 'Chess Grandmaster', group: 'Games & Brain', desc: `Full engine · adaptive AI · ${PUZZLE_COUNT} puzzles`, icon: Crown },
  { id: 'ludo', name: 'Ludo Star Arena', group: 'Games & Brain', desc: 'Classic · Quick · Master · 2v2 · skins & offline 💎', icon: Dices },
  { id: 'arcade', name: 'Arcade', group: 'Games & Brain', desc: '17 offline games · Block Smash · Flappy Nova · Neon Breaker · Color Flood · Math Blitz', icon: Gamepad2 },
  { id: 'psych', name: 'Psychology Lab', group: 'Study', desc: `${PSYCH.length} cognitive biases, memory & focus effects`, icon: Brain },
  { id: 'arroxy', name: 'Arroxy', group: 'Tools', desc: 'yt-dlp script generator for Termux', icon: Download },
  { id: 'terminal', name: 'Terminal', group: 'Tools', desc: 'Virtual filesystem + Python', icon: TerminalSquare },
  { id: 'notes', name: 'Sticky Notes', group: 'Tools', desc: 'Color-coded notes & checklists · search · pin', icon: StickyNote },
  { id: 'qr', name: 'QR Studio', group: 'Tools', desc: 'Generate & scan, fully local', icon: QrCode },
  { id: 'image', name: 'Image Inspector', group: 'Tools', desc: 'EXIF · SHA-256 · PNG headers', icon: ScanSearch },
  { id: 'docs', name: 'Doc Studio', group: 'Tools', desc: 'Text→PNG · markdown · Urdu dictionary', icon: FileText },
  { id: 'network', name: 'Network Tools', group: 'Tools', desc: 'Subnet · URL anatomy · ports', icon: Network },
  { id: 'pythonlab', name: 'Python Lab', group: 'Tools', desc: `${PY_EXERCISES.length} exercises in the sandbox`, icon: Code2 },
  { id: 'toolbox', name: 'Utility Toolbox', group: 'Tools', desc: 'Generators, converters & calculators · base · quadratic · HCF/LCM', icon: Wrench },
  { id: 'media', name: 'Media Player', group: 'System', desc: 'Local audio/video · YT playlists (background audio) · sleep', icon: Music },
  { id: 'worlddesk', name: 'World Desk', group: 'System', desc: 'Live weather · international news · Wikipedia', icon: Globe2, offlineReady: false },
  { id: 'browser', name: 'Browser', group: 'System', desc: 'Open websites in-app · search · external fallback', icon: Link2, offlineReady: false },
  { id: 'future', name: 'Future Path', group: 'System', desc: 'Universities · tests · fees · aid', icon: GraduationCap },
  { id: 'health', name: 'Health & Fitness', group: 'System', desc: 'Nutrition · fitness · weekly goals', icon: HeartPulse },
  { id: 'system', name: 'System & Habits', group: 'System', desc: 'Pomodoro · habit matrix · device info', icon: Settings2 },
  { id: 'earth', name: 'Live Earth', group: 'System', desc: 'Deterministic model — not live data', icon: Globe2, offlineReady: true },
  { id: 'settings', name: 'Settings', group: 'System', desc: 'Themes · backup · reminders · experimental', icon: Settings },
  { id: 'quran', name: 'Quran & Islamic Studies', group: 'Faith', desc: 'Verses · hadith · duas · prayer · goal', icon: MoonStar },
  { id: 'mapvault', name: 'MapVault', group: 'Tools', desc: 'GPS · compass · saved places · distance', icon: Globe2 },
  { id: 'msgvault', name: 'Message Vault', group: 'Tools', desc: 'PIN-locked local message & notification archive · CSV/JSON import', icon: Archive },
  { id: 'pcconnect', name: 'PC Connect Hub', group: 'Tools', desc: 'Wi-Fi PC pairing · shared files · direct backup push/restore', icon: Laptop, offlineReady: false },
  { id: 'more', name: 'More', group: 'System', desc: 'Browse all NOVA modules', icon: Grid3X3 },
];

for (const m of MODULES) {
  if (m.id !== 'home' && m.id !== 'more' && m.id !== 'settings') {
    PURPOSE_GROUPS.power.moduleIds.add(m.id);
  }
}

export const moduleById = (id: string) => MODULES.find(m => m.id === id);

/** Modules hidden in Study mode (derived after MODULES is initialized). */
export const FOCUS_HIDDEN_MODULE_IDS = new Set(
  MODULES.map(m => m.id).filter(id => id !== 'home' && id !== 'more' && id !== 'settings' && !STUDY_MODULE_IDS.has(id)),
);
