import { moduleById, MODULES } from '@/modules/registry';
import { brandText } from './brand';
import { emitNovaEvent } from './events';

/**
 * Central app-link registry.
 *
 * Every screen and sub-screen has one canonical hash route (`#module/target`).
 * Notifications, toasts, the command palette and the Deep-Link Explorer all go
 * through this module so a tapped alert always lands on the exact place it was
 * written for — even after a cold start.
 */
export type LinkGroup = 'Player' | 'Study' | 'Tools' | 'System' | 'Wellbeing' | 'Faith' | 'Games' | 'Online';

export interface NovaAppLocation {
  key: string;
  label: string;
  hint: string;
  module: string;
  target?: string;
  group: LinkGroup;
}

const loc = (
  module: string,
  target: string | undefined,
  label: string,
  hint: string,
  group: LinkGroup = 'System',
): NovaAppLocation => ({
  key: target ? `${module}/${target}` : module,
  module,
  target,
  label,
  hint,
  group,
});

/**
 * Sub-screens that are addressable inside a module. Module roots are appended
 * automatically from the registry, so this list only needs the interesting
 * destinations that a notification may want to open.
 */
export const LINK_LOCATIONS: NovaAppLocation[] = [
  // Player
  loc('media', 'local', 'Media Player · Offline library', 'Songs, movies and lectures on this phone', 'Player'),
  loc('media', 'songs', 'Media Player · Songs', 'Songs only, always starting at 0:00', 'Player'),
  loc('media', 'other', 'Media Player · Movies & lectures', 'Long-form media that resumes where you left', 'Player'),
  loc('media', 'liked', 'Media Player · Liked songs', 'One-tap queue of your hearted tracks', 'Player'),
  loc('media', 'playlists', 'Media Player · Playlists', 'Create, rename and play offline playlists', 'Player'),
  loc('media', 'recaps', 'Media Player · Recaps', 'Weekly, monthly and yearly listening recaps', 'Player'),
  loc('media', 'most-played', 'Media Player · Most played', 'Your most-played songs and artists', 'Player'),
  loc('media', 'yt', 'Media Player · YouTube audio', 'Background audio-only YouTube playlists', 'Player'),
  // Study
  loc('inspire', 'quotes', 'Quotes of the day', 'Motivation matched to your interests', 'Study'),
  loc('inspire', 'facts', 'Facts of the day', 'Fresh science and computing discoveries', 'Study'),
  loc('inspire', 'terms', 'Terms of the day', 'Three exam-ready definitions', 'Study'),
  loc('examprep', 'focus', 'Exam Prep · Weak-topic radar', 'Prioritise the chapters that matter most', 'Study'),
  loc('examprep', 'datesheet', 'Exam Prep · Date sheet', 'Paper dates, countdown and reminders', 'Study'),
  loc('examprep', 'results', 'Exam Prep · Results', 'Official result-date search', 'Study'),
  loc('learningpaths', 'paths', 'Courses', 'Guided tracks with checkpoints', 'Study'),
  loc('learningpaths', 'howto', 'How-To blueprints', 'Practical mastery guides', 'Study'),
  loc('quickquiz', 'slo', 'Quick Quiz · SLO concepts', 'Concept-check MCQs', 'Study'),
  loc('review', 'starter', 'Review · Starter deck', 'Load the starter flashcards', 'Study'),
  loc('review', 'add', 'Review · New card', 'Add a custom flashcard', 'Study'),
  loc('formulas', 'arena', 'Formula Vault · Arena', 'Timed formula recall drills', 'Study'),
  loc('formulas', 'tricks', 'Formula Vault · Memory tricks', 'Visual mnemonics and hooks', 'Study'),
  loc('worldmap', 'atlas', 'World Map · Atlas', 'Countries, capitals and straits', 'Study'),
  loc('worldmap', 'flags', 'World Map · Flags', 'Flag quiz and symbolism', 'Study'),
  loc('worldmap', 'nature', 'World Map · Nature', 'Wildlife, fruits and trees', 'Study'),
  loc('worldmap', 'quiz', 'World Map · Quiz', 'Capitals, straits and habitats', 'Study'),
  loc('subjects', '2-cs', 'Subjects · Computer Science', 'ICS Computer Science vault', 'Study'),
  loc('subjects', '2-physics', 'Subjects · Physics', 'HSSC-II Physics vault', 'Study'),
  loc('subjects', '2-math', 'Subjects · Mathematics', 'HSSC-II Mathematics vault', 'Study'),
  loc('subjects', '2-english', 'Subjects · English', 'HSSC-II English vault', 'Study'),
  loc('subjects', '2-urdu', 'Subjects · Urdu', 'HSSC-II Urdu vault', 'Study'),
  loc('subjects', '2-tarjuma', 'Subjects · Tarjuma', 'Tarjuma-tul-Quran vault', 'Study'),
  loc('subjects', '2-pakstudies', 'Subjects · Pakistan Studies', 'HSSC-II Pak Studies vault', 'Study'),
  loc('graphexplainer', undefined, 'Concept Graphs', 'Visual curves and flow diagrams', 'Study'),
  loc('skills', undefined, 'Skills Studio', 'Life and tech skill playbooks', 'Study'),
  loc('books', undefined, 'Book Summaries', 'Key ideas and flashcards', 'Study'),
  loc('careers', undefined, 'Career Explorer', 'Interest-matched career paths', 'Study'),
  // Tools
  loc('toolbox', 'device', 'Toolbox · Device Pulse', 'Battery, network and device diagnostics', 'Tools'),
  loc('toolbox', 'links', 'Toolbox · Deep-Link Explorer', brandText('Every NOVA screen and its link'), 'Tools'),
  loc('toolbox', 'share', 'Toolbox · Share & Clipboard', 'Native share sheet and clipboard tools', 'Tools'),
  loc('toolbox', 'notify', 'Toolbox · Notification Tester', 'Send a real alert to this phone', 'Tools'),
  loc('toolbox', 'haptic', 'Toolbox · Sensors & Haptics', 'Vibration, location and keep-awake checks', 'Tools'),
  loc('cyber', 'lab', 'Cyber Hub · Test Lab', 'Safe local security simulations', 'Tools'),
  loc('cyber', 'daily', 'Cyber Hub · Daily challenge', 'One defensive technique a day', 'Tools'),
  loc('network', undefined, 'Network Tools', 'Subnet, ports and LAN discovery', 'Tools'),
  loc('pythonlab', undefined, 'Python Lab', 'Offline Python IDE and exercises', 'Tools'),
  loc('terminal', undefined, 'Terminal', 'Virtual filesystem and Python shell', 'Tools'),
  loc('qr', undefined, 'QR Studio', 'Generate and scan locally', 'Tools'),
  loc('mapvault', undefined, 'MapVault', 'GPS, compass and saved places', 'Tools'),
  // System
  loc('settings', 'reminders', 'Settings · Notifications', 'Reminders, smart nudges and quiet hours', 'System'),
  loc('settings', 'notifications', 'Settings · Notifications', 'Reminders, smart nudges and quiet hours', 'System'),
  loc('settings', 'backup', 'Settings · Backup & restore', 'Checksum, AES-256-GCM and rollback', 'System'),
  loc('settings', 'theme', 'Settings · Themes', 'Dark and light appearance presets', 'System'),
  loc('settings', 'applock', 'Settings · App Lock', 'PIN, pattern and biometric barrier', 'System'),
  loc('settings', 'experimental', 'Settings · Experimental Lab', 'Opt-in workflow upgrades', 'System'),
  loc('settings', 'modes', 'Settings · Modes', 'Choose sections per workspace', 'System'),
  loc('system', 'pomodoro', 'System · Pomodoro', 'Focus timer with focus soundscape', 'System'),
  loc('system', 'habits', 'System · Habits', 'Daily habit matrix', 'System'),
  loc('system', 'activity', 'System · Activity', 'Time-spent analytics', 'System'),
  loc('system', 'device', 'System · Device', 'Native device and APK telemetry', 'System'),
  loc('planner', undefined, 'Study Planner', 'Tasks, goals and study log', 'Study'),
  loc('lifeos', 'notes', 'Life OS · Notes', 'Milestones and voice memories', 'Wellbeing'),
  loc('lifeos', undefined, 'Life OS', 'Goals, projects and routines', 'Wellbeing'),
  loc('health', 'tools', 'Health · Tools & timer', 'Hydration, BMI and sleep planner', 'Wellbeing'),
  loc('achievements', undefined, 'Achievements', 'Badges, streaks and XP', 'System'),
  // Faith
  loc('quran', 'verses', 'Quran · Verses', 'Daily verses and translations', 'Faith'),
  loc('quran', 'prayer', 'Quran · Prayer', 'Prayer times and qibla', 'Faith'),
  loc('quran', 'goal', 'Quran · Reading goal', 'Track your daily reading', 'Faith'),
  // Games
  loc('chess', 'puzzles', 'Chess · Puzzles', 'Mate-in-one tactical trainer', 'Games'),
  loc('arcade', 'blocksmash', 'Arcade · Block Smash', 'Polyomino puzzle', 'Games'),
  loc('ludo', undefined, 'Ludo Star Arena', 'Offline Ludo with bots and friends', 'Games'),
  // Online
  loc('worlddesk', 'weather', 'World Desk · Weather', 'Live local weather', 'Online'),
  loc('worlddesk', 'news', 'World Desk · News', 'International headlines', 'Online'),
  loc('worlddesk', 'wiki', 'World Desk · Wikipedia', 'Offline-friendly article reader', 'Online'),
  loc('browser', 'reader', 'Browser · Reader', 'Distraction-free in-app reading', 'Online'),
  loc('links', undefined, 'Verified Links', 'Official and useful bookmarks', 'Online'),
];

/** Full location list: curated sub-screens first, then every module root. */
export function novaLocations(): NovaAppLocation[] {
  const seen = new Set<string>();
  const out: NovaAppLocation[] = [];
  for (const l of LINK_LOCATIONS) {
    if (seen.has(l.key) || !moduleById(l.module)) continue;
    seen.add(l.key);
    out.push(l);
  }
  for (const m of MODULES) {
    if (seen.has(m.id)) continue;
    seen.add(m.id);
    out.push({
      key: m.id,
      module: m.id,
      label: m.name,
      hint: m.desc,
      group: m.id === 'media' ? 'Player' : m.group === 'Faith' ? 'Faith' : m.group === 'Games & Brain' ? 'Games' : m.group === 'Tools' ? 'Tools' : m.group === 'Study' ? 'Study' : 'System',
    });
  }
  return out;
}

export function locationForKey(key: string): NovaAppLocation | undefined {
  const clean = key.replace(/^#?\/?/, '').replace(/^nova:\/\//i, '').trim().toLowerCase();
  return novaLocations().find(l => l.key.toLowerCase() === clean);
}

export function locationsForModule(module: string): NovaAppLocation[] {
  return novaLocations().filter(l => l.module === module);
}

export interface ParsedAppLink {
  module: string;
  target?: string;
  key: string;
  valid: boolean;
}

const ALIAS_TO_TARGET: Record<string, [string, string?]> = {
  hacklab: ['cyber'],
  verified: ['links'],
  reader: ['worlddesk'],
  yt: ['media', 'yt'],
  youtube: ['media', 'yt'],
  download: ['arroxy'],
  lock: ['settings', 'applock'],
  applock: ['settings', 'applock'],
  themes: ['settings', 'theme'],
  theme: ['settings', 'theme'],
  backup: ['settings', 'backup'],
  modes: ['settings', 'modes'],
  notifications: ['settings', 'reminders'],
  reminders: ['settings', 'reminders'],
  blocksmash: ['arcade', 'blocksmash'],
};

/** Accepts `#media/recaps`, `nova://media/recaps`, a full URL, `?mod=…&t=…` or `media/recaps`. */
export function parseAppLink(raw: string | null | undefined): ParsedAppLink | null {
  if (!raw) return null;
  let value = String(raw).trim();
  if (!value) return null;
  try {
    if (/^https?:|^file:/i.test(value)) {
      const url = new URL(value);
      const fromParam = url.searchParams.get('mod') || url.searchParams.get('module') || url.searchParams.get('novaModule') || url.searchParams.get('open');
      if (fromParam) {
        const t = url.searchParams.get('t') || url.searchParams.get('target') || url.searchParams.get('novaTarget') || undefined;
        return normalizeAppLink(fromParam, t);
      }
      value = url.hash || '';
    } else if (/^nova:\/\//i.test(value)) {
      value = value.replace(/^nova:\/\//i, '');
    } else if (value.startsWith('?')) {
      const qs = new URLSearchParams(value);
      const mod = qs.get('mod') || qs.get('module') || qs.get('novaModule') || qs.get('open');
      const t = qs.get('t') || qs.get('target') || qs.get('novaTarget') || undefined;
      return mod ? normalizeAppLink(mod, t) : null;
    }
  } catch {
    /* fall through to plain hash parsing */
  }
  value = value.replace(/^#\/?/, '').replace(/^\/+/, '');
  if (!value) return null;
  const parts = value.split('/').filter(Boolean);
  if (!parts.length) return null;
  return normalizeAppLink(decodeURIComponent(parts[0]), parts.length > 1 ? parts.slice(1).map(decodeURIComponent).join('/') : undefined);
}

export function normalizeAppLink(module: string, target?: string): ParsedAppLink | null {
  const mod = module.trim().toLowerCase();
  if (!mod) return null;
  const alias = ALIAS_TO_TARGET[mod];
  const id = alias ? alias[0] : mod;
  const finalTarget = alias ? (target || alias[1]) : target;
  if (!moduleById(id)) return { module: id, target: finalTarget, key: id, valid: false };
  return { module: id, target: finalTarget || undefined, key: finalTarget ? `${id}/${finalTarget}` : id, valid: true };
}

/** Canonical in-app hash link for any destination. */
export function appLink(module: string, target?: string): string {
  const cleanModule = module.replace(/^#/, '').trim() || 'home';
  const cleanTarget = target?.trim();
  return `#${cleanModule}${cleanTarget ? `/${encodeURIComponent(cleanTarget)}` : ''}`;
}

/**
 * Absolute link for sharing / notification payloads. In an APK the bundle is
 * loaded from `file://`, so we keep the canonical hash form instead of leaking
 * a device-specific file path.
 */
export function absoluteAppLink(module: string, target?: string): string {
  const hash = appLink(module, target);
  try {
    if (typeof location !== 'undefined' && /^https?:$/.test(location.protocol)) {
      return `${location.origin}${location.pathname}${hash}`;
    }
  } catch { /* restricted WebView */ }
  return hash;
}

export function currentAppLink(fallbackModule = 'home', fallbackTarget?: string): string {
  try {
    const parsed = parseAppLink(location.hash);
    if (parsed?.valid) return appLink(parsed.module, parsed.target);
  } catch { /* ignore */ }
  return appLink(fallbackModule, fallbackTarget);
}

export function currentLocation(fallbackModule = 'home', fallbackTarget?: string): NovaAppLocation | undefined {
  try {
    const parsed = parseAppLink(location.hash);
    if (parsed?.valid) {
      return locationForKey(parsed.key) ?? {
        key: parsed.key,
        module: parsed.module,
        target: parsed.target,
        label: moduleById(parsed.module)?.name ?? parsed.module,
        hint: brandText('NOVA screen'),
        group: 'System',
      };
    }
  } catch { /* ignore */ }
  return locationForKey(fallbackTarget ? `${fallbackModule}/${fallbackTarget}` : fallbackModule);
}

/** Navigate inside the running app (also updates the hash through App.tsx). */
export function openAppLink(moduleOrKey: string, target?: string): void {
  const direct = target !== undefined ? normalizeAppLink(moduleOrKey, target) : parseAppLink(moduleOrKey);
  const dest = direct ?? normalizeAppLink(moduleOrKey, target);
  if (!dest?.valid) return;
  emitNovaEvent('nova:open-target', { module: dest.module, target: dest.target });
}

/** Copy a screen link using the native clipboard bridge when available. */
export async function copyAppLink(module: string, target?: string): Promise<string> {
  const link = absoluteAppLink(module, target);
  try {
    const { copyToClipboardNative } = await import('./androidBridge');
    const { toast } = await import('./utils');
    const ok = await copyToClipboardNative(link);
    toast(ok ? 'Link copied' : 'Link ready', { body: ok ? link : `${link} — long-press to copy.` });
  } catch { /* ignore */ }
  return link;
}

export interface NotificationRoute {
  module: string;
  target?: string;
  url: string;
  key: string;
}

/** Payload used by every notification bridge so a tap lands on the right screen. */
export function notificationRoute(module = 'home', target?: string): NotificationRoute {
  const normalized = normalizeAppLink(module, target);
  const safe = normalized?.valid ? normalized : normalizeAppLink('home');
  const dest = safe ?? { module: 'home', target: undefined, key: 'home', valid: true };
  return {
    module: dest.module,
    target: dest.target,
    key: dest.key,
    url: absoluteAppLink(dest.module, dest.target),
  };
}

export function notificationExtra(module = 'home', target?: string): { novaTarget: string; url: string } {
  const route = notificationRoute(module, target);
  return {
    novaTarget: JSON.stringify({ module: route.module, target: route.target ?? '' }),
    url: route.url,
  };
}
