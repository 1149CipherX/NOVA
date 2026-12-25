import { Component, lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState, type ComponentType, type LazyExoticComponent, type ReactNode } from 'react';
import { Shell } from '@/components/Shell';
import HomeModule from '@/modules/Home';
import { AppLockGate } from '@/components/AppLockGate';
import { NovaLoadingScreen } from '@/components/LoadingScreen';
import type { ModuleProps } from '@/components/ui';
import { isModuleAllowedInMode, getModeTabs, moduleById } from '@/modules/registry';
import { exportAvatarDataUrl, importAvatarDataUrl, restoreExactAvatarDataUrl } from '@/lib/profile';
import { exportLifeAudioClips, importLifeAudioClips } from '@/lib/lifeOsAudio';
import { exportSubjectFileBlobs, importSubjectFileBlobs } from '@/lib/subjectFiles';
import { exportMediaForBackup, importMediaFromBackup, refreshMediaPlaceholders } from '@/lib/mediaPlayer';
import { getAppLock } from '@/lib/appLock';
import { flushPendingIdbWrites, initIdbDatasetLayer, requestPersistentStorage } from '@/lib/idbDatasets';
import { hydrateReminderEngine } from '@/lib/reminders';
import { checkExamLifecycleAlerts } from '@/lib/examModes';
import { bootLiveEarth, bootWorldDesk } from '@/lib/online';
import { hideNativeSplash, registerNativeBackButtonBridge, registerNativeLifecycleBridge, setKeepAwakeNative, setPrivacyScreenNative, syncNativeSystemBars, confirmNativeOtaBoot } from '@/lib/androidBridge';
import { CURRENT_WEB_RELEASE_VERSION } from '@/lib/updater';
import { startHourlySyncScheduler } from '@/lib/hourlySync';
import { markModuleVisit, recordModuleSeconds } from '@/lib/usageTracker';
import { getSectionFirstSeenMap, markSectionSeen, noteModuleVisitForBrain, recordAppOpen, recordBatterySample, recordSessionEnd } from '@/lib/activityBrain';
import { trackModuleInterest } from '@/lib/interestEngine';
import { emitMascotEvent } from '@/lib/mascotEngine';
import { syncDynamicAppIcon } from '@/lib/dailyCurator';
import { registerLauncherIconEvents, syncLauncherIconOnBoot } from '@/lib/launcherIcon';
import { registerDailyBriefWidgetSync } from '@/lib/briefWidget';
import { brandText } from '@/lib/brand';
import { isNovaModuleTarget, onNovaEvent } from '@/lib/events';
import { parseAppLink } from '@/lib/appLinks';
import { PURPOSE_CHANGED_EVENT } from '@/lib/purposeVault';
import { applySettings, getSettings, getStudioPrefs, lsGet, lsSet, runMigrations, saveSettings, setLifeAudioBackupHooks, setMediaBackupHooks, setProfileBackupHooks, setSubjectFileBackupHooks } from '@/lib/storage';
import { uid } from '@/lib/utils';

type Lazy = LazyExoticComponent<ComponentType<ModuleProps>>;
const retryImport = <T,>(loader: () => Promise<T>): Promise<T> =>
  loader().catch(() => new Promise<T>((resolve, reject) => {
    window.setTimeout(() => { loader().then(resolve, reject); }, 120);
  }));
const L = (loader: () => Promise<Record<string, unknown>>, name?: string): Lazy =>
  lazy(() => retryImport(loader).then(m => ({ default: (name ? m[name] : m.default) as ComponentType<ModuleProps> })));

const REGISTRY: Record<string, Lazy> = {
  home: L(() => Promise.resolve({ default: HomeModule } as unknown as Record<string, unknown>)),
  customize: L(() => import('@/modules/Customize'), 'Customize'),
  planner: L(() => import('@/modules/Planner')),
  examprep: L(() => import('@/modules/ExamPrep')),
  skills: L(() => import('@/modules/SkillsLab')),
  graphexplainer: L(() => import('@/modules/GraphExplainer')),
  cinema: L(() => import('@/modules/Cinema')),
  review: L(() => import('@/modules/Review')),
  subjects: L(() => import('@/modules/Subjects')),
  studylibrary: L(() => import('@/modules/StudyLibrary')),
  exam: L(() => import('@/modules/Exam')),
  english: L(() => import('@/modules/EnglishLab'), 'EnglishLab'),
  lingua: L(() => import('@/modules/Lingua')),
  studyhub: L(() => import('@/modules/StudyExtra'), 'StudyHub'),
  mathlab: L(() => import('@/modules/StudyExtra'), 'MathLab'),
  physicslab: L(() => import('@/modules/PhysicsLab'), 'PhysicsLab'),
  speedcalc: L(() => import('@/modules/StudyExtra'), 'SpeedCalc'),
  formulas: L(() => import('@/modules/StudyExtra'), 'FormulaVault'),
  cyber: L(() => import('@/modules/Reference'), 'CyberHub'),
  ethics: L(() => import('@/modules/Reference'), 'EthicsLegal'),
  psych: L(() => import('@/modules/Reference'), 'PsychLab'),
  chess: L(() => import('@/modules/Chess')),
  ludo: L(() => import('@/modules/BoardGames'), 'Ludo'),
  arcade: L(() => import('@/modules/BoardGames'), 'Arcade'),
  arroxy: L(() => import('@/modules/ToolsA'), 'Arroxy'),
  terminal: L(() => import('@/modules/ToolsA'), 'Terminal'),
  notes: L(() => import('@/modules/ToolsA'), 'StickyNotes'),
  qr: L(() => import('@/modules/ToolsA'), 'QRStudio'),
  image: L(() => import('@/modules/ToolsA'), 'ImageInspector'),
  docs: L(() => import('@/modules/ToolsB'), 'DocStudio'),
  network: L(() => import('@/modules/ToolsB'), 'NetworkTools'),
  pythonlab: L(() => import('@/modules/ToolsB'), 'PythonLab'),
  toolbox: L(() => import('@/modules/ToolsC'), 'Toolbox'),
  msgvault: L(() => import('@/modules/MessageVault')),
  pcconnect: L(() => import('@/modules/PcConnectHub')),
  media: L(() => import('@/modules/SystemA'), 'MediaPlayer'),
  browser: L(() => import('@/modules/Browser')),
  worlddesk: L(() => import('@/modules/WorldDesk')),
  future: L(() => import('@/modules/SystemA'), 'FuturePath'),
  health: L(() => import('@/modules/SystemA'), 'Health'),
  system: L(() => import('@/modules/SystemB'), 'SystemHabits'),
  earth: L(() => import('@/modules/LiveEarth'), 'LiveEarth'),
  links: L(() => import('@/modules/SystemB'), 'UsefulLinks'),
  settings: L(() => import('@/modules/SystemB'), 'SettingsModule'),
  quran: L(() => import('@/modules/Faith')),
  mapvault: L(() => import('@/modules/MapVault'), 'MapVault'),
  books: L(() => import('@/modules/Books'), 'Books'),
  quickquiz: L(() => import('@/modules/QuickQuiz'), 'QuickQuiz'),
  dailyquest: L(() => import('@/modules/DailyQuest')),
  learningpaths: L(() => import('@/modules/LearningPaths')),
  lifeos: L(() => import('@/modules/LifeOS')),
  inspire: L(() => import('@/modules/FactsQuotes')),
  nexus: L(() => import('@/modules/NexusGauntlet')),
  brainteasers: L(() => import('@/modules/BrainTeasers')),
  achievements: L(() => import('@/modules/Achievements')),
  glossary: L(() => import('@/modules/Glossary'), 'Glossary'),
  timelines: L(() => import('@/modules/Timelines'), 'Timelines'),
  writinglab: L(() => import('@/modules/WritingLab'), 'WritingLab'),
  careers: L(() => import('@/modules/Careers'), 'Careers'),
  gk: L(() => import('@/modules/GeneralKnowledge')),
  worldmap: L(() => import('@/modules/WorldMap')),
  more: L(() => import('@/modules/More')),
};

class ErrorBoundary extends Component<
  { children: ReactNode; onHome?: () => void; onBack?: () => void; onRecovery?: () => void; onRetry?: () => void; label?: string },
  { error: Error | null; copied?: boolean }
> {
  state = { error: null as Error | null, copied: false };
  static getDerivedStateFromError(error: Error) { return { error, copied: false }; }
  render() {
    if (!this.state.error) return this.props.children;
    const msg = String(this.state.error.message || this.state.error);
    return (
      <div className="anim-fade mx-3 mt-4 rounded-2xl border border-[color-mix(in_srgb,var(--bad)_40%,transparent)] bg-[color-mix(in_srgb,var(--bad)_8%,transparent)] p-5 text-center">
        <p className="text-[15px] font-bold">This {this.props.label ?? 'part'} hit a snag</p>
        <p className="mx-auto mt-1 max-w-[300px] break-words text-[10.5px] leading-relaxed text-[var(--muted)]">
          {msg}. Your saved {brandText('NOVA')} progress is safe — choose where to go next:
        </p>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          {this.props.onRetry && (
            <button type="button" onClick={() => { this.setState({ error: null }); this.props.onRetry?.(); }} className="min-h-10 rounded-xl border border-white/15 px-3.5 text-[11.5px] font-semibold">Try again</button>
          )}
          {this.props.onBack && (
            <button type="button" onClick={() => { this.setState({ error: null }); this.props.onBack?.(); }} className="min-h-10 rounded-xl border border-white/15 px-3.5 text-[11.5px] font-semibold">Previous</button>
          )}
          {this.props.onHome && (
            <button type="button" onClick={() => { this.setState({ error: null }); this.props.onHome?.(); }} className="grad min-h-10 rounded-xl px-4 text-[11.5px] font-semibold text-white">Back to Home</button>
          )}
          {this.props.onRecovery && (
            <button type="button" onClick={() => { this.setState({ error: null }); this.props.onRecovery?.(); }} className="min-h-10 rounded-xl border border-[var(--accent-2)]/40 bg-[var(--accent-2)]/10 px-3.5 text-[11.5px] font-semibold text-[var(--accent-2)]">Backup &amp; Recovery</button>
          )}
          <button
            type="button"
            onClick={() => { void navigator.clipboard?.writeText(msg).then(() => this.setState({ copied: true })).catch(() => undefined); }}
            className="min-h-10 rounded-xl border border-white/10 px-3 text-[11px] text-[var(--muted)]"
          >
            {this.state.copied ? 'Copied ✓' : 'Copy details'}
          </button>
        </div>
      </div>
    );
  }
}

interface Route { id: string; target?: string; nonce: string; scrollY?: number; dir?: 'left' | 'right' | 'fade' }
const routeKey = (r: { id: string; target?: string }) => (r.target ? `${r.id}::${r.target}` : r.id);
const readScrollY = () => (typeof window === 'undefined' ? 0 : window.scrollY || document.documentElement.scrollTop || 0);

const DEEP_LINK_ALIAS: Record<string, [string, string?]> = {
  hacklab: ['cyber'],
  verified: ['links'],
  reader: ['worlddesk'],
  yt: ['media', 'yt'],
  youtube: ['media', 'yt'],
  download: ['arroxy'],
  lock: ['settings', 'applock'],
  applock: ['settings', 'applock'],
  themes: ['settings', 'theme'],
  backup: ['settings', 'backup'],
  modes: ['settings', 'modes'],
  notifications: ['settings', 'reminders'],
  blocksmash: ['arcade', 'blocksmash'],
};

interface ParsedDeepLink { route: Route | null; invalidSlug?: string }

function parseHashOrQuery(): ParsedDeepLink {
  try {
    const rawHash = decodeURIComponent(location.hash.replace(/^#\/?/, '')).trim();
    const rawQuery = decodeURIComponent(location.search.replace(/^\?/, '')).trim();
    // `nova://module/target`, full links, `#module/target` and `?mod=…&t=…`
    // all resolve through the central registry so every alert lands correctly.
    const parsed = parseAppLink(rawHash ? `#${rawHash}` : rawQuery ? `?${rawQuery}` : null);
    if (parsed) {
      if (!parsed.valid) return { route: null, invalidSlug: parsed.key || rawHash || rawQuery };
      return { route: { id: parsed.module, target: parsed.target, nonce: uid() } };
    }
    if (!rawHash && !rawQuery) return { route: null };
    const parts = (rawHash || rawQuery).split('/').filter(Boolean);
    const head = parts[0].toLowerCase();
    const aliased = DEEP_LINK_ALIAS[head];
    if (aliased) {
      return { route: { id: aliased[0], target: parts.slice(1).join('/') || aliased[1], nonce: uid() } };
    }
    return { route: null, invalidSlug: rawHash || rawQuery };
  } catch {
    return { route: null, invalidSlug: 'malformed-link' };
  }
}

let pendingInvalidDeepLink: string | null = null;

function initialRoute(): Route {
  try {
    runMigrations();
    applySettings(getSettings());
  } catch { /* restricted WebView — Shell still renders */ }
  const parsed = parseHashOrQuery();
  if (parsed.route) return parsed.route;
  if (parsed.invalidSlug) pendingInvalidDeepLink = parsed.invalidSlug;
  const nativeTarget = (window as unknown as { __NOVA_LAUNCH_TARGET__?: { module?: string; target?: string } }).__NOVA_LAUNCH_TARGET__;
  if (nativeTarget?.module && moduleById(nativeTarget.module)) {
    return { id: nativeTarget.module, target: nativeTarget.target, nonce: uid() };
  }
  try {
    const bridge = (window as unknown as { NovaNative?: { consumeLaunchRoute?: () => string } }).NovaNative;
    const rawRoute = bridge?.consumeLaunchRoute?.();
    if (rawRoute) {
      const parsedRoute = JSON.parse(rawRoute) as { module?: string; target?: string };
      if (parsedRoute?.module && moduleById(parsedRoute.module)) {
        return { id: parsedRoute.module, target: parsedRoute.target, nonce: uid() };
      }
    }
  } catch { /* ignore launch bridge errors */ }
  const pending = lsGet<{ module?: string; target?: string } | null>('nova_pending_route', null);
  if (pending?.module && moduleById(pending.module)) {
    lsSet('nova_pending_route', null);
    return { id: pending.module, target: pending.target, nonce: uid() };
  }
  return { id: 'home', nonce: uid() };
}

export default function App() {
  const [route, setRoute] = useState<Route>(initialRoute);
  const stackRef = useRef<Route[]>([]);
  const scrollMapRef = useRef<Map<string, number>>(new Map());
  const pendingScrollRef = useRef<number | null>(null);
  const routeRef = useRef(route);
  routeRef.current = route;
  const sessionStartRef = useRef<number>(Date.now());
  const sessionModulesRef = useRef<Set<string>>(new Set());
  const flushActivitySession = useCallback(() => {
    const now = Date.now();
    const elapsed = Math.round((now - sessionStartRef.current) / 1000);
    sessionStartRef.current = now;
    const mods = [...sessionModulesRef.current];
    sessionModulesRef.current.clear();
    if (elapsed >= 5) {
      try { recordSessionEnd(elapsed, mods); } catch { /* activity learning optional */ }
    }
  }, []);
  const guardHash = useRef<string | null>(null);
  const setHashSilently = (id: string, target?: string) => {
    const h = '#' + id + (target ? '/' + encodeURIComponent(target) : '');
    if (location.hash === h) return;
    guardHash.current = h;
    location.hash = h.slice(1);
    setTimeout(() => { if (guardHash.current === h) guardHash.current = null; }, 50);
  };

  const navigate = useCallback((id: string, target?: string) => {
    const valid = moduleById(id) ? id : 'home';
    const prev = routeRef.current;
    const prevScrollY = readScrollY();
    scrollMapRef.current.set(routeKey(prev), prevScrollY);
    if (prev.id !== valid || target) stackRef.current = [...stackRef.current.slice(-12), { ...prev, scrollY: prevScrollY }];
    pendingScrollRef.current = 0;
    const s = getSettings();
    const tabs = getModeTabs(s.contentMode, s).map(([tabId]) => tabId);
    const prevIdx = tabs.indexOf(prev.id);
    const nextIdx = tabs.indexOf(valid);
    let dir: 'left' | 'right' | 'fade' = 'fade';
    if (prev.id !== valid) {
      if (prevIdx !== -1 && nextIdx !== -1) dir = nextIdx > prevIdx ? 'left' : 'right';
      else dir = valid === 'home' ? 'right' : 'left';
    }
    const next: Route = { id: valid, target, nonce: uid(), dir };
    setRoute(next);
    setHashSilently(valid, target);
    // A manual/typed navigation consumes any pending notification destination
    // so it cannot hijack a later cold start.
    try { if (lsGet('nova_pending_route', null)) lsSet('nova_pending_route', null); } catch { /* blocked */ }
    // continue-where-you-left-off (record only modules active in current workspace so paused groups keep zero trace)
    if (isModuleAllowedInMode(valid, s.contentMode, s)) {
      const last = lsGet<{ id: string; target?: string; at: string }[]>('nova_last_open', []);
      lsSet('nova_last_open', [{ id: valid, target, at: new Date().toISOString() }, ...last.filter(l => l.id !== valid)].slice(0, 8));
      const freq = lsGet<Record<string, number>>('nova_freq', {});
      freq[valid] = (freq[valid] ?? 0) + 1;
      lsSet('nova_freq', freq);
    }
  }, []);

  const back = useCallback(() => {
    const prev = stackRef.current.pop();
    const restoreY = prev?.scrollY ?? (prev ? (scrollMapRef.current.get(routeKey(prev)) ?? 0) : 0);
    pendingScrollRef.current = restoreY;
    const next: Route = prev ? { id: prev.id, target: prev.target, nonce: uid(), dir: 'right' } : { id: 'home', nonce: uid(), dir: 'right' };
    // Back navigation must not push the current route back onto the stack.
    setRoute(next);
    setHashSilently(next.id, next.target);
  }, []);

  // Restore saved scroll position immediately after the restored section renders (including lazy Suspense chunks).
  useLayoutEffect(() => {
    const targetY = pendingScrollRef.current;
    if (targetY === null) return;
    pendingScrollRef.current = null;
    if (targetY <= 0) {
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }
    let stopped = false;
    let rafId = 0;
    const stop = () => { stopped = true; cancelAnimationFrame(rafId); };
    const onUserScroll = () => stop();
    window.addEventListener('wheel', onUserScroll, { passive: true, once: true });
    window.addEventListener('touchstart', onUserScroll, { passive: true, once: true });

    const attempt = () => {
      if (stopped) return;
      window.scrollTo({ top: targetY, behavior: 'auto' });
      if (Math.abs(readScrollY() - targetY) <= 2) { stop(); return; }
    };
    attempt();
    if (Math.abs(readScrollY() - targetY) <= 2) return;
    const startAt = Date.now();
    const pump = () => {
      if (stopped || Date.now() - startAt > 420) { stop(); return; }
      attempt();
      if (!stopped) rafId = requestAnimationFrame(pump);
    };
    rafId = requestAnimationFrame(pump);
    const main = document.getElementById('main-content');
    const obs = main ? new MutationObserver(attempt) : null;
    if (main && obs) obs.observe(main, { childList: true, subtree: true });

    return () => {
      stop();
      obs?.disconnect();
      window.removeEventListener('wheel', onUserScroll);
      window.removeEventListener('touchstart', onUserScroll);
    };
  }, [route.nonce]);

  useEffect(() => {
    if ('scrollRestoration' in history) {
      try { history.scrollRestoration = 'manual'; } catch { /* ignore */ }
    }
    // remove boot splash swiftly and clear pre-React timer
    const win = window as unknown as { __novaBootTimer?: number };
    if (win.__novaBootTimer !== undefined) {
      window.clearInterval(win.__novaBootTimer);
      win.__novaBootTimer = undefined;
    }
    const boot = document.getElementById('boot');
    if (boot) {
      boot.classList.add('boot-out');
      setTimeout(() => boot.remove(), 160);
    }
    setProfileBackupHooks({ exportAvatar: exportAvatarDataUrl, importAvatar: importAvatarDataUrl, restoreExactAvatar: restoreExactAvatarDataUrl });
    setLifeAudioBackupHooks({ exportClips: exportLifeAudioClips, importClips: importLifeAudioClips });
    setSubjectFileBackupHooks({ exportFiles: exportSubjectFileBlobs, importFiles: importSubjectFileBlobs });
    setMediaBackupHooks({ exportMedia: exportMediaForBackup, importMedia: importMediaFromBackup });
    void initIdbDatasetLayer();
    // Activity brain: record the app open at boot and mirror every battery sample
    // published by the reminder/event-trigger monitors (native + Battery Status API).
    try { recordAppOpen('boot'); } catch { /* activity learning optional */ }
    // Re-apply the stored launcher icon on boot (default: existing upright ic_nova).
    // Launching the app NEVER rotates/cycles the icon; changes happen only on events.
    try { syncLauncherIconOnBoot(); } catch { /* launcher sync optional */ }
    const offLauncherEvents = registerLauncherIconEvents();
    const offBriefWidgetSync = registerDailyBriefWidgetSync();
    const onBatterySample = (e: Event) => {
      const d = (e as CustomEvent).detail as { levelPct?: number | null; charging?: boolean | null } | undefined;
      if (d && typeof d.levelPct === 'number' && d.levelPct >= 0 && d.levelPct <= 100) {
        try { recordBatterySample(d.levelPct, !!d.charging); } catch { /* optional */ }
      }
    };
    const onMediaPlay = () => emitMascotEvent('relaxed', 'Smooth audio flow — focus mode stays cozy.', 'media', 5000);
    window.addEventListener('nova:battery', onBatterySample);
    window.addEventListener('nova:local-media-play', onMediaPlay);
    // Defer non-critical background startup work until after initial paint
    const deferBg = () => {
      try { getSectionFirstSeenMap(); } catch { /* 3-day new-badge window seed optional */ }
      try { hydrateReminderEngine(); } catch { /* engine optional */ }
      try { checkExamLifecycleAlerts(true); } catch { /* optional */ }
      const cfg = getSettings();
      if (cfg.experimental?.autoPersistStorage !== false) {
        void requestPersistentStorage();
      }
      if (cfg.experimental?.worldDeskAutoload !== false) {
        void bootWorldDesk(false);
      }
      if (cfg.experimental?.liveEarthAutoload !== false) {
        void bootLiveEarth(false);
      }
      // Detect media whose blob is gone (e.g. skipped by a backup size cap) so the file can
      // be re-added onto its original track id with likes/playlists intact.
      void refreshMediaPlaceholders().catch(() => undefined);
    };
    window.setTimeout(deferBg, 80);
    if (pendingInvalidDeepLink) {
      const broken = pendingInvalidDeepLink;
      pendingInvalidDeepLink = null;
      location.hash = 'home';
      window.dispatchEvent(new CustomEvent('nova:toast', {
        detail: { title: 'Link recovered to Home', body: `“${broken}” is unavailable or moved — opened Home safely.`, mascot: 'confused' },
      }));
    }
    const syncFromHash = () => {
      if (guardHash.current && location.hash === guardHash.current) {
        guardHash.current = null;
        return;
      }
      guardHash.current = null;
      const parsed = parseHashOrQuery();
      if (parsed.invalidSlug) {
        location.hash = 'home';
        setRoute({ id: 'home', nonce: uid() });
        window.dispatchEvent(new CustomEvent('nova:toast', {
          detail: { title: 'Deep link recovered', body: `“${parsed.invalidSlug}” was not found — returned to Home.`, mascot: 'confused' },
        }));
        return;
      }
      const r = parsed.route;
      if (r && (r.id !== routeRef.current.id || r.target !== routeRef.current.target)) {
        // Browser / hardware Back-Forward already owns this history transition;
        // save leaving route scroll and restore saved scroll for the destination if present.
        scrollMapRef.current.set(routeKey(routeRef.current), readScrollY());
        const stackMatchIdx = stackRef.current.map(routeKey).lastIndexOf(routeKey(r));
        if (stackMatchIdx >= 0) {
          const popped = stackRef.current.splice(stackMatchIdx, stackRef.current.length - stackMatchIdx)[0];
          pendingScrollRef.current = popped.scrollY ?? scrollMapRef.current.get(routeKey(r)) ?? 0;
        } else {
          stackRef.current = [];
          pendingScrollRef.current = scrollMapRef.current.get(routeKey(r)) ?? 0;
        }
        setRoute({ ...r, nonce: uid() });
      }
    };
    const onNativeBack = () => {
      if (routeRef.current.id !== 'home') back();
    };
    const offOpen = onNovaEvent('nova:open-target', (detail) => {
      if (isNovaModuleTarget(detail) && moduleById(detail.module)) navigate(detail.module, detail.target);
    });
    const onPurposeChanged = () => {
      stackRef.current = [];
      scrollMapRef.current.clear();
      pendingScrollRef.current = 0;
      setRoute({ id: 'home', nonce: uid(), dir: 'fade' });
      setHashSilently('home');
    };
    window.addEventListener(PURPOSE_CHANGED_EVENT, onPurposeChanged);
    window.addEventListener('hashchange', syncFromHash);
    window.addEventListener('popstate', syncFromHash);
    window.addEventListener('nova:back', onNativeBack);
    const onGlobalErr = (msg: string) => {
      emitMascotEvent('dizzy', msg.slice(0, 100), 'app');
      window.dispatchEvent(new CustomEvent('nova:toast', {
        detail: { title: 'Prevented unhandled error', body: msg.slice(0, 120), moduleId: 'settings', target: 'backup', mascot: 'dizzy' },
      }));
    };
    const onWinErr = (e: ErrorEvent) => { if (e.message) onGlobalErr(e.message); };
    const onRej = (e: PromiseRejectionEvent) => {
      const reason = e.reason instanceof Error ? e.reason.message : typeof e.reason === 'string' ? e.reason : '';
      if (reason && !/AbortError|play\(\)/i.test(reason)) onGlobalErr(reason);
    };
    window.addEventListener('error', onWinErr);
    window.addEventListener('unhandledrejection', onRej);
    const offCapBack = registerNativeBackButtonBridge(() => routeRef.current.id === 'home' && stackRef.current.length === 0);
    return () => {
      window.removeEventListener('hashchange', syncFromHash);
      window.removeEventListener('popstate', syncFromHash);
      window.removeEventListener('nova:back', onNativeBack);
      window.removeEventListener('error', onWinErr);
      window.removeEventListener('unhandledrejection', onRej);
      window.removeEventListener('nova:battery', onBatterySample);
      window.removeEventListener('nova:local-media-play', onMediaPlay);
      window.removeEventListener(PURPOSE_CHANGED_EVENT, onPurposeChanged);
      offLauncherEvents();
      offBriefWidgetSync();
      offCapBack();
      offOpen();
    };
  }, [navigate, back]);

  const [settingsState, setSettingsState] = useState(getSettings);
  const [locked, setLocked] = useState(() => getAppLock().enabled);
  const [skipAutoBio, setSkipAutoBio] = useState(false);
  const [startupSplash, setStartupSplash] = useState<boolean>(() => {
    try {
      const hasDeepRoute = !!window.location.hash.replace(/^#/, '').trim() || !!window.location.search.replace(/^\?/, '').trim();
      if (hasDeepRoute || window.sessionStorage?.getItem('__novaBootSeen') === '1') return false;
      window.sessionStorage?.setItem('__novaBootSeen', '1');
      return true;
    } catch {
      return false;
    }
  });
  useEffect(() => {
    if (!startupSplash) return;
    const t = window.setTimeout(() => setStartupSplash(false), 450);
    return () => window.clearTimeout(t);
  }, [startupSplash]);
  useEffect(() => {
    hideNativeSplash();
    confirmNativeOtaBoot(CURRENT_WEB_RELEASE_VERSION);
    return startHourlySyncScheduler();
  }, []);
  useEffect(() => {
    const sync = () => setSettingsState(getSettings());
    const onLockNow = () => { if (getAppLock().enabled) { setSkipAutoBio(true); setLocked(true); } };
    let hiddenAt = 0;
    const handleBackground = () => {
      hiddenAt = Date.now();
      void flushPendingIdbWrites();
      flushActivitySession();
      const cfg = getAppLock();
      if (cfg.enabled && cfg.autoLockOnHide && (cfg.lockGraceSec ?? 0) === 0) {
        setSkipAutoBio(false);
        setLocked(true);
      }
    };
    const onVisLock = () => {
      if (document.visibilityState === 'hidden') {
        handleBackground();
      } else {
        const cfg = getAppLock();
        const graceMs = (cfg.lockGraceSec ?? 0) * 1000;
        if (cfg.enabled && cfg.autoLockOnHide && graceMs > 0 && hiddenAt > 0 && Date.now() - hiddenAt >= graceMs) {
          setSkipAutoBio(false);
          setLocked(true);
        }
        hiddenAt = 0;
        sessionStartRef.current = Date.now();
        try { recordAppOpen('return'); } catch { /* activity learning optional */ }
      }
    };
    const offAppState = registerNativeLifecycleBridge(handleBackground);
    const sessionTimer = window.setInterval(() => {
      if (document.visibilityState === 'visible') flushActivitySession();
    }, 5 * 60 * 1000);
    window.addEventListener('nova:settings', sync);
    window.addEventListener('nova:lock-now', onLockNow);
    window.addEventListener('pagehide', handleBackground);
    document.addEventListener('visibilitychange', onVisLock);
    return () => {
      offAppState();
      window.clearInterval(sessionTimer);
      window.removeEventListener('nova:settings', sync);
      window.removeEventListener('nova:lock-now', onLockNow);
      window.removeEventListener('pagehide', handleBackground);
      document.removeEventListener('visibilitychange', onVisLock);
      flushActivitySession();
    };
  }, [flushActivitySession]);
  useEffect(() => {
    const guard = locked || !!settingsState.experimental?.privacyScreenGuard || !!settingsState.purposeLock;
    setPrivacyScreenNative(guard);
  }, [locked, settingsState.experimental?.privacyScreenGuard, settingsState.purposeLock]);
  useEffect(() => {
    if (settingsState.experimental?.nativeStatusBarSync === false) return;
    const d = document.documentElement;
    const bg = d.style.getPropertyValue('--bg').trim() || getComputedStyle(d).getPropertyValue('--bg').trim() || '#0b1124';
    const isLight = d.getAttribute('data-mode') === 'light';
    syncNativeSystemBars(bg, isLight);
  }, [settingsState]);
  const mode = settingsState.contentMode;
  const routeAllowed = isModuleAllowedInMode(route.id, mode, settingsState);
  const modeTitle = mode === 'study' ? 'Study' : mode === 'tools' ? 'Tools' : 'Entertainment';
  const Comp = route.id === 'home' ? HomeModule : (REGISTRY[route.id] ?? HomeModule);
  const slideAnim =
    settingsState.motion === 'reduced' || settingsState.experimental?.slideTransitions === false
      ? 'anim-fade'
      : route.dir === 'left'
        ? 'anim-slide-left'
        : route.dir === 'right'
          ? 'anim-slide-right'
          : 'anim-fade';

  useEffect(() => {
    if (!routeAllowed) return;
    // Evaluate discovery mission before markModuleVisit marks the module visited in usageTracker.
    try { noteModuleVisitForBrain(route.id); } catch { /* exploration learning optional */ }
    try { markSectionSeen(route.id); } catch { /* section "New" badge optional */ }
    try { trackModuleInterest(route.id); } catch { /* interest tracking optional */ }
    try { syncDynamicAppIcon(new Date(), route.id); } catch { /* dynamic icon sync optional */ }
    markModuleVisit(route.id);
    sessionModulesRef.current.add(route.id);
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') recordModuleSeconds(route.id, 5);
    }, 5000);
    return () => {
      window.clearInterval(id);
    };
  }, [route.id, routeAllowed]);

  useEffect(() => {
    const syncIcon = () => {
      try { syncDynamicAppIcon(new Date(), routeRef.current.id); } catch { /* dynamic icon sync optional */ }
    };
    window.addEventListener('nova:battery', syncIcon);
    window.addEventListener('nova:xp', syncIcon);
    window.addEventListener('nova:settings', syncIcon);
    return () => {
      window.removeEventListener('nova:battery', syncIcon);
      window.removeEventListener('nova:xp', syncIcon);
      window.removeEventListener('nova:settings', syncIcon);
    };
  }, []);

  useEffect(() => {
    const wakeEnabled = !!settingsState.experimental?.studyWakeLock;
    const studyScreen = ['exam', 'subjects', 'examprep', 'system', 'studyhub', 'mathlab', 'physicslab', 'review'].includes(route.id);
    if (!wakeEnabled || !studyScreen) return;
    let sentinel: { release: () => Promise<void> } | null = null;
    let usedNativeKeepAwake = false;
    let active = true;
    const acquire = () => {
      if (!active || document.visibilityState !== 'visible') return;
      void setKeepAwakeNative(true).then(ok => {
        if (ok) {
          usedNativeKeepAwake = true;
          if (!active) void setKeepAwakeNative(false);
          return;
        }
        const navWake = (navigator as unknown as { wakeLock?: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> } }).wakeLock;
        if (!navWake?.request || !active) return;
        void navWake.request('screen').then(s => {
          if (!active) { void s.release().catch(() => undefined); return; }
          sentinel = s;
        }).catch(() => undefined);
      });
    };
    acquire();
    const onVis = () => { if (document.visibilityState === 'visible') acquire(); };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      active = false;
      document.removeEventListener('visibilitychange', onVis);
      if (usedNativeKeepAwake) void setKeepAwakeNative(false);
      void sentinel?.release().catch(() => undefined);
    };
  }, [route.id, settingsState.experimental?.studyWakeLock]);

  return (
    <ErrorBoundary label="app" onHome={() => setRoute({ id: 'home', nonce: uid(), dir: 'fade' })} onRecovery={() => setRoute({ id: 'settings', target: 'backup', nonce: uid(), dir: 'fade' })} onRetry={() => setRoute({ id: 'home', nonce: uid(), dir: 'fade' })}>
      {startupSplash && <NovaLoadingScreen mode="overlay" title={`${getStudioPrefs().appTitle || 'Nova'} ✦ Starting Up`} onClose={() => setStartupSplash(false)} />}
      {locked && <AppLockGate skipAutoBiometric={skipAutoBio} onUnlock={() => { setSkipAutoBio(false); setLocked(false); }} />}
      <Shell current={route.id} onNavigate={navigate} onBack={back} slideClass={slideAnim} routeKey={route.nonce}>
        <ErrorBoundary key={route.id + route.nonce} label="module" onBack={back} onHome={() => navigate('home')} onRecovery={() => navigate('settings', 'backup')} onRetry={() => setRoute(r => ({ ...r, nonce: uid(), dir: 'fade' }))}>
          {routeAllowed ? (
            <Suspense fallback={<div className="grid min-h-[42dvh] place-items-center text-[11px] text-[var(--muted)]">Loading…</div>}>
              <Comp onNavigate={navigate} onBack={back} target={route.target} />
            </Suspense>
          ) : settingsState.purposeLock ? (
            <div className="bento anim-fade mx-3 mt-4 p-5 text-center">
              <p className="text-[15px] font-bold">Section unavailable in this workspace</p>
              <p className="mx-auto mt-1 max-w-[290px] text-[10.5px] leading-relaxed text-[var(--muted)]">
                This app is currently focused strictly on its active workspace. Return to Home to continue.
              </p>
              <div className="mt-3 flex justify-center gap-2">
                <button type="button" onClick={back} className="min-h-10 rounded-xl border border-white/15 px-3.5 text-[11.5px] font-semibold">Previous</button>
                <button type="button" onClick={() => navigate('home')} className="grad min-h-10 rounded-xl px-4 text-[11.5px] font-semibold text-white">Go Home</button>
              </div>
            </div>
          ) : (
            <div className="bento anim-fade mx-3 mt-4 p-5 text-center">
              <p className="text-[15px] font-bold">Hidden in {modeTitle} mode</p>
              <p className="mx-auto mt-1 max-w-[290px] text-[10.5px] leading-relaxed text-[var(--muted)]">
                This section is outside your current {modeTitle} view filter. Choose an option below to continue safely.
              </p>
              <div className="mt-3 flex flex-wrap justify-center gap-2">
                <button type="button" onClick={back} className="min-h-10 rounded-xl border border-white/15 px-3.5 text-[11.5px] font-semibold">Previous</button>
                <button type="button" onClick={() => navigate('home')} className="min-h-10 rounded-xl border border-white/15 px-3.5 text-[11.5px] font-semibold">Go Home</button>
                <button type="button" onClick={() => saveSettings({ ...settingsState, contentMode: 'all', focusMode: false })} className="grad min-h-10 rounded-xl px-4 text-[11.5px] font-semibold text-white">Show All</button>
                <button type="button" onClick={() => navigate('settings', 'modes')} className="min-h-10 rounded-xl border border-[var(--accent-2)]/40 bg-[var(--accent-2)]/10 px-3.5 text-[11.5px] font-semibold text-[var(--accent-2)]">Customise Mode</button>
              </div>
            </div>
          )}
        </ErrorBoundary>
      </Shell>
    </ErrorBoundary>
  );
}
