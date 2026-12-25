// ─────────────────────────────────────────────────────────────────────────────
// NOVA ✦ · APP SHELL — the chrome around every module.
// MAP:  Shell()        → header (avatar/greeting/XP bar) + bottom nav + overlays
//       More page      → the full module directory (registry.ts drives it)
//       CommandPalette → Ctrl+K search over modules + quick actions (add yours
//                        to the `entries` array below)
//       XpSheet / ProfileModal / Toasts / Confetti
// Profile picture logic lives in src/lib/profile.ts (IndexedDB, device-only).
// ─────────────────────────────────────────────────────────────────────────────
import { AlertTriangle, ArrowRight, ArrowUp, BatteryCharging, BookOpenCheck, CalendarDays, Camera, Code2, Compass, Crown, Dices, Flame, Gamepad2, Globe2, Home, Layers, BookOpen, History, Library, Link2, MoonStar, Network, NotebookPen, Pencil, Settings2, Timer, Grid3X3, Search, Settings, Sparkles, TerminalSquare, Trash2, Volume2, VolumeX, Wrench, X, Zap } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type PointerEvent, type ReactNode, type TouchEvent } from 'react';
import { useDailyLogo } from '@/lib/dailyLogo';
import { cn } from '@/utils/cn';
import { DEFAULT_STUDIO_PREFS, APP_TITLE_MAX_LEN, getSettings, getStorageSafetyStatus, saveSettings, saveStudioPrefs, storageBlocked, type ContentMode, type NovaSettings, type StudioPrefs } from '@/lib/storage';
import { OPEN_PURPOSE_VAULT_EVENT, openPurposeVault, PURPOSE_TRIGGER_CODE } from '@/lib/purposeVault';
import { ICON_CHANGE_TRIGGER_CODE } from '@/lib/launcherIcon';
import { PurposeVaultModal } from './PurposeVaultModal';
import { AppNameModal } from './AppNameModal';
import { IconPickerModal } from './IconPickerModal';
import { removeAvatar, saveAvatarFromFile, useAvatarUrl } from '@/lib/profile';
import { getBatterySaverStatus } from '@/lib/reminders';
import { getStreak, levelOf, levelProgress, xpToNext } from '@/lib/xp';
import { dayKey, daysUntil, haptic, isBrownNoisePlaying, playChime, toast, toggleBrownNoise, uid } from '@/lib/utils';
import { sfx } from '@/lib/sfx';
import { MiniPlayer, useMediaState } from '@/lib/mediaPlayer';
import { getMascotEmotionMeta, getMascotMood, isMascotEmotion } from '@/lib/mascotEngine';
import { NovaMascot, useLiveMascotEvent } from './NovaMascot';
import { MorphIcon } from './SkillsUI';
import { useYtMusicState, YtMusicBackgroundHost, YtMusicMiniBar } from '@/lib/ytMusicPlayer';

import { Btn, Modal, Progress, useLocalState } from './ui';
import { SaveAsModal } from './SaveAsModal';
import { buildSearchIndex, getRecentSearches, rememberSearch, searchIndex, type SearchKind, type SearchResult } from '@/lib/search';
import { getModeTabs, isModuleAllowedInMode } from '@/modules/registry';
import { brandText } from '@/lib/brand';

const GREETING_LINES = {
  morning: ['Assalam o Alaikum', 'Good morning · fresh start', 'Rise, focus & begin', 'Morning clarity mode'],
  afternoon: ['Good afternoon', 'Steady afternoon flow', 'Keep your momentum going', 'Midday focus window'],
  evening: ['Good evening', 'Evening revision hour', 'Calm evening focus', 'Finish strong today'],
  night: ['Late-night focus', 'Quiet night study', 'Deep night owl mode', 'Still waters run deep'],
} as const;

function greetingList(): readonly string[] {
  const h = new Date().getHours();
  if (h >= 5 && h < 12) return GREETING_LINES.morning;
  if (h >= 12 && h < 17) return GREETING_LINES.afternoon;
  if (h >= 17 && h < 23) return GREETING_LINES.evening;
  return GREETING_LINES.night;
}

const TAB_ICONS: Record<string, typeof Home> = {
  home: Home,
  review: Layers,
  subjects: BookOpen,
  exam: Timer,
  more: Grid3X3,
  toolbox: Wrench,
  network: Network,
  pythonlab: Code2,
  arcade: Gamepad2,
  chess: Crown,
  ludo: Dices,
  gk: BookOpenCheck,
  worldmap: Globe2,
  timelines: History,
  worlddesk: Globe2,
  browser: Link2,
  links: Link2,
  terminal: TerminalSquare,
  lifeos: Compass,
  system: Settings2,
  quran: MoonStar,
};

function hasScrollableHorizontalAncestor(el: EventTarget | null, stopAt: HTMLElement | null): boolean {
  let node = el instanceof Element ? el : null;
  while (node && node !== stopAt) {
    const tag = node.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'CANVAS') return true;
    if (node.hasAttribute('data-no-swipe') || node.classList.contains('no-swipe')) return true;
    if (node instanceof HTMLElement && node.scrollWidth > node.clientWidth + 6) {
      const style = window.getComputedStyle(node);
      if (style.overflowX === 'auto' || style.overflowX === 'scroll') return true;
    }
    node = node.parentElement;
  }
  return false;
}

export function Shell({
  current,
  onNavigate,
  onBack,
  slideClass = 'anim-fade',
  routeKey = '',
  children,
}: {
  current: string;
  onNavigate: (id: string, target?: string) => void;
  onBack?: () => void;
  slideClass?: string;
  routeKey?: string;
  children: ReactNode;
}) {
  const [settings, setSettings] = useState<NovaSettings>(getSettings);
  const ytState = useYtMusicState();
  const localMediaState = useMediaState();
  const hasMiniBar =
    current !== 'media' &&
    current !== 'chess' &&
    isModuleAllowedInMode('media', settings.contentMode, settings) &&
    !(settings.contentMode === 'study' && !settings.showPlayerInStudy) &&
    (Boolean(ytState.playlist) || Boolean(localMediaState.track));
  const [greetShift, setGreetShift] = useState(() => new Date().getDate() % 4);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [purposeOpen, setPurposeOpen] = useState(false);
  const [appNameOpen, setAppNameOpen] = useState(false);
  const [iconPickerOpen, setIconPickerOpen] = useState(false);
  const [xpOpen, setXpOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const total = useLocalState('nova_xp_total', 0)[0];
  const studioPrefs = useLocalState<StudioPrefs>('nova_studio_prefs', DEFAULT_STUDIO_PREFS)[0];
  const appTitle = studioPrefs.appTitle || DEFAULT_STUDIO_PREFS.appTitle;
  const [storageSafety, setStorageSafety] = useState(getStorageSafetyStatus);
  const [batterySaver, setBatterySaver] = useState(getBatterySaverStatus);
  const streak = getStreak();
  const avatarUrl = useAvatarUrl();
  const mainRef = useRef<HTMLElement>(null);
  const touchStartRef = useRef<{ x: number; y: number; at: number; blocked: boolean } | null>(null);
  const [edgePull, setEdgePull] = useState(0);
  const [rulerY, setRulerY] = useState(260);
  const [scratchOpen, setScratchOpen] = useState(false);
  const [brownPlaying, setBrownPlaying] = useState(isBrownNoisePlaying);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const modeTabs = getModeTabs(settings.contentMode, settings);

  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 420);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [current, routeKey]);

  // Settings → Appearance can open the same launcher icon picker as `icon_change`.
  useEffect(() => {
    const openPicker = () => {
      setPaletteOpen(false);
      setIconPickerOpen(true);
    };
    window.addEventListener('nova:open-icon-picker', openPicker);
    return () => window.removeEventListener('nova:open-icon-picker', openPicker);
  }, []);

  const onTouchStartSwipe = (e: TouchEvent<HTMLElement>) => {
    if (settings.experimental?.swipeNav === false || e.touches.length !== 1) {
      touchStartRef.current = null;
      return;
    }
    const t = e.touches[0];
    touchStartRef.current = {
      x: t.clientX,
      y: t.clientY,
      at: Date.now(),
      blocked: hasScrollableHorizontalAncestor(e.target, mainRef.current),
    };
  };

  const onTouchMoveSwipe = (e: TouchEvent<HTMLElement>) => {
    const start = touchStartRef.current;
    if (!start || start.blocked || e.touches.length !== 1) return;
    const t = e.touches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) < 18 || Math.abs(dx) <= Math.abs(dy) * 1.4) return;
    const tabIdx = modeTabs.findIndex(([id]) => id === current);
    const atLeftEdge = (tabIdx === 0 || tabIdx === -1) && dx > 0;
    const atRightEdge = tabIdx === modeTabs.length - 1 && dx < 0;
    if (atLeftEdge || atRightEdge) {
      const damped = Math.max(-14, Math.min(14, dx * 0.16));
      setEdgePull(damped);
    }
  };

  const onTouchEndSwipe = (e: TouchEvent<HTMLElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (edgePull !== 0) setEdgePull(0);
    if (!start || start.blocked || e.changedTouches.length !== 1) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    const dt = Date.now() - start.at;
    if (dt > 650 || Math.abs(dx) < 64 || Math.abs(dx) <= Math.abs(dy) * 1.75) return;
    const tabIdx = modeTabs.findIndex(([id]) => id === current);
    if (tabIdx !== -1) {
      if (dx < 0 && tabIdx + 1 < modeTabs.length) {
        haptic(6);
        onNavigate(modeTabs[tabIdx + 1][0]);
      } else if (dx > 0 && tabIdx - 1 >= 0) {
        haptic(6);
        onNavigate(modeTabs[tabIdx - 1][0]);
      }
      return;
    }
    if (dx > 0) {
      haptic(6);
      if (onBack) onBack();
      else onNavigate('home');
    }
  };

  useEffect(() => {
    const fn = () => { setSettings(getSettings()); setBatterySaver(getBatterySaverStatus()); };
    const syncStorage = () => setStorageSafety(getStorageSafetyStatus());
    const syncSaver = () => setBatterySaver(getBatterySaverStatus());
    const syncNoise = () => setBrownPlaying(isBrownNoisePlaying());
    const onOpenPurpose = () => setPurposeOpen(true);
    window.addEventListener('nova:settings', fn);
    window.addEventListener('nova:idb-status', syncStorage);
    window.addEventListener('nova:ls', syncStorage);
    window.addEventListener('nova:battery-saver', syncSaver);
    window.addEventListener('nova:battery', syncSaver);
    window.addEventListener('nova:brown-noise', syncNoise);
    window.addEventListener(OPEN_PURPOSE_VAULT_EVENT, onOpenPurpose);
    const key = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key === 'k') { e.preventDefault(); setPaletteOpen(o => !o); } };
    window.addEventListener('keydown', key);
    return () => {
      window.removeEventListener('nova:settings', fn);
      window.removeEventListener('nova:idb-status', syncStorage);
      window.removeEventListener('nova:ls', syncStorage);
      window.removeEventListener('nova:battery-saver', syncSaver);
      window.removeEventListener('nova:battery', syncSaver);
      window.removeEventListener('nova:brown-noise', syncNoise);
      window.removeEventListener(OPEN_PURPOSE_VAULT_EVENT, onOpenPurpose);
      window.removeEventListener('keydown', key);
    };
  }, []);

  useEffect(() => {
    if (!settings.experimental?.pomodoroMicroBreak) return;
    if (!/^(subjects|formulas|exam|mathlab|physicslab|review|examprep)$/.test(current)) return;
    const t = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        playChime('ok');
        toast('20-20-20 Eye & Posture Break', { body: 'Look 20 ft away for 20 seconds and relax your shoulders.' });
      }
    }, 25 * 60 * 1000);
    return () => window.clearInterval(t);
  }, [settings.experimental?.pomodoroMicroBreak, current]);

  const liveMascotEv = useLiveMascotEvent();
  const { src: emblemUrl } = useDailyLogo();
  const level = levelOf(total);
  const logoMood = useMemo(() => {
    if (settings.experimental?.novaMascot === false || settings.purposeLock) return null;
    try { return getMascotMood(); } catch { return null; }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings, total, streak.count, current]);
  const logoEmotion = liveMascotEv?.emotion ?? logoMood?.emotion;
  const liveLogoEmotion = liveMascotEv?.emotion ?? null;
  const emblemMeta = liveLogoEmotion ? getMascotEmotionMeta(liveLogoEmotion) : null;
  const logoMeta = logoEmotion ? getMascotEmotionMeta(logoEmotion) : null;
  return (
    <div className="relative mx-auto min-h-svh w-full max-w-[430px]">
      <div className="aurora left-[-70px] top-[-50px] h-56 w-56 opacity-45" style={{ background: 'radial-gradient(circle, var(--accent), transparent 68%)' }} />
      <div className="aurora right-[-80px] top-[28%] h-64 w-64 opacity-28" style={{ background: 'radial-gradient(circle, var(--accent-2), transparent 68%)', animationDelay: '-7s' }} />
      <div className="aurora left-[18%] bottom-[-70px] h-56 w-56 opacity-25" style={{ background: 'radial-gradient(circle, var(--accent), var(--accent-2) 45%, transparent 72%)', animationDelay: '-13s' }} />

      {/* Header */}
      <header className="fixed left-1/2 top-0 z-40 w-full max-w-[430px] -translate-x-1/2 border-b border-white/[.1] bg-[color-mix(in_srgb,var(--bg)_78%,transparent)] backdrop-blur-xl saturate-150 shadow-[0_8px_28px_-14px_var(--glow)]">
        <div className="flex items-center gap-2 px-2.5 pb-1.5 pt-[max(.625rem,env(safe-area-inset-top))]">
          <button onClick={() => setProfileOpen(true)} aria-label="Open profile" className="grad relative grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-xl text-[14px] font-bold text-white shadow-lg">
            {avatarUrl
              ? <img src={avatarUrl} alt="" className="h-full w-full object-cover" />
              : settings.name.slice(0, 1).toUpperCase()}
          </button>
          <div className="min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setGreetShift(s => (s + 1) % 4)}
              aria-label="Cycle greeting line"
              className="flex min-h-6 max-w-full items-center text-left text-[10px] leading-tight text-[var(--muted)] hover:text-[var(--accent-2)]"
            >
              <span className="truncate">{(() => { const list = greetingList(); return list[greetShift % list.length]; })()}</span>
            </button>
            <div className="mt-0.5 flex min-w-0 items-center gap-1.5">
              <span className="truncate text-[14px] font-[650] leading-tight tracking-tight">{settings.name}</span>
              <button
                type="button"
                onClick={() => {
                  if (logoMeta && !settings.purposeLock) {
                    toast(`${logoMeta.emoji} ${appTitle} is ${logoMeta.label}`, {
                      body: brandText(liveMascotEv?.line ?? logoMood?.line ?? logoMeta.defaultLine),
                      moduleId: 'system',
                      target: 'activity',
                      mascot: logoEmotion,
                    });
                  } else {
                    onNavigate('home');
                  }
                }}
                aria-label="NOVA app emblem and mood"
                title={logoMeta && !settings.purposeLock ? `${appTitle} is ${logoMeta.label}` : appTitle}
                className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-md border border-[color-mix(in_srgb,var(--accent)_40%,transparent)] bg-[color-mix(in_srgb,var(--accent)_12%,transparent)] px-1.5 py-1 text-[7.5px] font-bold leading-none tracking-[.06em]"
              >
                <MorphIcon stateKey={emblemMeta ? (liveLogoEmotion ?? 'default') : 'emblem'}>
                  <img
                    src={emblemMeta && !settings.purposeLock ? emblemMeta.src : emblemUrl}
                    alt={logoMeta ? `${appTitle} ${logoMeta.label}` : ''}
                    className="h-3.5 w-3.5 shrink-0 object-contain"
                    draggable={false}
                  />
                </MorphIcon>
                {appTitle}<span className="hidden min-[385px]:inline">&nbsp;· ICS</span>
              </button>
            </div>
          </div>
          {batterySaver.active && (
            <button
              type="button"
              onClick={() => onNavigate('settings')}
              aria-label="Battery Saver active"
              title="Battery Saver active — tap to manage in Settings"
              className="flex min-h-7 shrink-0 items-center gap-1 rounded-lg border border-[var(--ok)]/45 bg-[color-mix(in_srgb,var(--ok)_12%,transparent)] px-2 py-1 text-[9px] font-bold text-[var(--ok)] tabular"
            >
              <BatteryCharging size={10} /> {batterySaver.levelPct !== null ? `${batterySaver.levelPct}%` : 'Saver'}
            </button>
          )}
          {settings.experimental?.showExamCountdownPill !== false && isModuleAllowedInMode('examprep', settings.contentMode, settings) && (
            <button
              type="button"
              onClick={() => onNavigate('examprep', settings.examSeasonMode === 'done-results' ? 'results' : settings.examSeasonMode === 'exams-near' ? 'datesheet' : undefined)}
              aria-label="Board exam countdown"
              className="nova-zen-hide flex min-h-7 shrink-0 items-center gap-1 rounded-lg border border-[color-mix(in_srgb,var(--accent-2)_35%,transparent)] bg-[color-mix(in_srgb,var(--accent-2)_10%,transparent)] px-2 py-1 text-[9px] font-bold text-[var(--accent-2)] tabular"
            >
              <CalendarDays size={10} /> {settings.examSeasonMode === 'done-results' ? 'Result?' : settings.examSeasonMode === 'during-exams' ? 'Exams' : settings.examSeasonMode === 'grinding' ? `${daysUntil(settings.examDate)}d Grind` : settings.examSeasonMode === 'exams-near' ? `${daysUntil(settings.examDate)}d Near` : `${daysUntil(settings.examDate)}d`}
            </button>
          )}
          <button onClick={() => setPaletteOpen(true)} aria-label="Search everything" className="bento bento-tile grid h-10 w-10 place-items-center"><Search size={16} /></button>
          <button onClick={() => onNavigate('settings')} aria-label="Open settings" className="bento bento-tile grid h-10 w-10 place-items-center"><Settings size={16} /></button>
        </div>
        {/* XP bar */}
        <button onClick={() => setXpOpen(true)} aria-label="Open XP details" className="nova-zen-hide block w-full px-3 pb-1.5 text-left">
          <div className="mb-1 flex items-center justify-between text-[9px] font-semibold uppercase tracking-[.12em] text-[var(--muted)]">
            <span className="flex items-center gap-1"><Sparkles size={10} className="text-[var(--accent-2)]" /> Level {level} · {total.toLocaleString()} XP</span>
            <span className="flex items-center gap-1"><Flame size={10} className={streak.count > 0 ? 'text-[var(--warn)]' : ''} /> {streak.count}-day streak</span>
          </div>
          <Progress value={levelProgress(total)} />
        </button>
        {/* Top-bar content mode switch: hidden cleanly when Dedicated Purpose Lock is active */}
        {!settings.purposeLock && (
          <div className="px-3 pb-2">
            <div className="grid grid-cols-4 gap-1 rounded-xl border border-white/[.08] bg-white/[.03] p-0.5" role="group" aria-label="Top bar content filter">
              {([
                ['all', 'All'],
                ['study', 'Study'],
                ['tools', 'Tools'],
                ['entertainment', 'Entertainment'],
              ] as [ContentMode, string][]).map(([mode, label]) => {
                const active = settings.contentMode === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      haptic(6);
                      const next = { ...settings, contentMode: mode, focusMode: mode === 'study' };
                      saveSettings(next);
                      setSettings(next);
                      if (!isModuleAllowedInMode(current, mode, next)) onNavigate('home');
                    }}
                    className={cn(
                      'min-h-7 truncate rounded-lg px-1 text-[9px] font-bold transition',
                      active ? 'grad text-white shadow-sm' : 'text-[var(--muted)] hover:text-[var(--ink)]',
                    )}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </header>

      {/* Content */}
      <main
        ref={mainRef}
        id="main-content"
        tabIndex={-1}
        onTouchStart={onTouchStartSwipe}
        onTouchMove={onTouchMoveSwipe}
        onTouchEnd={onTouchEndSwipe}
        className={cn(
          'relative z-10 overflow-x-clip',
          hasMiniBar ? 'pb-[calc(11.5rem+env(safe-area-inset-bottom))]' : 'pb-[calc(8rem+env(safe-area-inset-bottom))]',
          settings.purposeLock ? 'pt-[calc(110px+env(safe-area-inset-top))]' : 'pt-[calc(146px+env(safe-area-inset-top))]',
        )}
      >
        {storageSafety.hasIssue && (
          <div role="status" className="mx-3 mt-2 flex items-center justify-between gap-2 rounded-xl border border-[var(--bad)]/45 bg-[color-mix(in_srgb,var(--bad)_12%,transparent)] px-3 py-2">
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-1.5 text-[10.5px] font-bold text-[var(--bad)]">
                <AlertTriangle size={13} className="shrink-0" /> Storage warning ({storageSafety.idbState !== 'healthy' ? storageSafety.idbState : 'fallback'})
              </p>
              <p className="truncate text-[9.5px] text-[var(--muted)]">
                {storageSafety.failedWriteKeys.length > 0
                  ? `${storageSafety.failedWriteKeys.length} dataset write(s) fell back to localStorage/memory.`
                  : storageSafety.failedHydrationKeys.length > 0
                    ? `${storageSafety.failedHydrationKeys.length} dataset(s) failed IndexedDB load.`
                    : storageSafety.idbLastError || storageSafety.lastStorageError || 'Persistent storage reported an issue.'}
              </p>
            </div>
            <button type="button" onClick={() => onNavigate('settings', 'backup')} className="shrink-0 rounded-lg border border-[var(--bad)]/40 bg-[var(--bad)]/15 px-2.5 py-1.5 text-[9.5px] font-bold text-[var(--ink)]">
              Recover
            </button>
          </div>
        )}
        <div
          key={current + ':' + routeKey}
          className={cn(slideClass, 'nova-rubber-edge')}
          style={edgePull ? { transform: `translate3d(${edgePull}px, 0, 0)` } : undefined}
          onMouseMove={e => { if (settings.experimental?.readingRuler) setRulerY(e.clientY); }}
          onTouchMove={e => { if (settings.experimental?.readingRuler && e.touches[0]) setRulerY(e.touches[0].clientY); }}
        >
          {children}
        </div>
        {settings.experimental?.readingRuler && (
          <div
            aria-hidden="true"
            className="pointer-events-none fixed left-1/2 z-30 h-9 w-full max-w-[430px] -translate-x-1/2 -translate-y-1/2 border-y border-[var(--accent-2)]/35 bg-[color-mix(in_srgb,var(--accent-2)_9%,transparent)]"
            style={{ top: `${Math.max(120, Math.min(760, rulerY))}px` }}
          />
        )}
      </main>

      <MiniPlayer onOpen={() => onNavigate('media')} hidden={current === 'media' || current === 'chess' || Boolean(ytState.playlist) || !isModuleAllowedInMode('media', settings.contentMode, settings) || (settings.contentMode === 'study' && !settings.showPlayerInStudy)} />
      <YtMusicBackgroundHost />
      <YtMusicMiniBar onOpen={() => onNavigate('media', 'yt')} hidden={current === 'media' || current === 'chess' || !isModuleAllowedInMode('media', settings.contentMode, settings) || (settings.contentMode === 'study' && !settings.showPlayerInStudy)} />

      {(showScrollTop || settings.experimental?.showFloatingFab || settings.experimental?.studyScratchpad || settings.experimental?.focusAmbientNoise) && current !== 'chess' && !settings.purposeLock && (
        <div
          className={cn('fixed right-3 z-30 flex flex-col gap-1.5 transition-[bottom] duration-200', hasMiniBar ? 'bottom-[142px]' : 'bottom-[78px]')}
          style={{ marginBottom: 'env(safe-area-inset-bottom)' }}
        >
          {settings.experimental?.focusAmbientNoise && (
            <button
              type="button"
              onClick={() => setBrownPlaying(toggleBrownNoise())}
              aria-label={brownPlaying ? 'Stop brown focus noise' : 'Play brown focus noise'}
              aria-pressed={brownPlaying}
              className={`grid h-10 w-10 place-items-center rounded-full shadow-lg active:scale-95 ${brownPlaying ? 'grad text-white' : 'bento text-[var(--accent-2)]'}`}
            >
              {brownPlaying ? <Volume2 size={16} /> : <VolumeX size={16} />}
            </button>
          )}
          {settings.experimental?.studyScratchpad && (
            <button
              type="button"
              onClick={() => setScratchOpen(true)}
              aria-label="Open rough-work scratchpad"
              className="grad grid h-10 w-10 place-items-center rounded-full text-white shadow-lg active:scale-95"
            >
              <Pencil size={15} />
            </button>
          )}
          {settings.experimental?.showFloatingFab && isModuleAllowedInMode('notes', settings.contentMode, settings) && (
            <button
              type="button"
              onClick={() => onNavigate('notes', 'new')}
              aria-label="Quick capture sticky note"
              className="grad grid h-10 w-10 place-items-center rounded-full text-white shadow-lg active:scale-95"
            >
              <NotebookPen size={16} />
            </button>
          )}
          {(settings.experimental?.showFloatingFab || showScrollTop) && (
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              aria-label="Scroll to top"
              title="Scroll to top"
              className="bento anim-fade grid h-9 w-9 place-items-center rounded-full bg-[color-mix(in_srgb,var(--bg)_92%,transparent)] text-[var(--accent-2)] opacity-85 shadow-lg backdrop-blur-md hover:opacity-100 active:scale-95"
            >
              <ArrowUp size={16} />
            </button>
          )}
        </div>
      )}

      {/* Bottom nav */}
      <nav className="fixed bottom-0 left-1/2 z-40 w-full max-w-[430px] -translate-x-1/2 border-t border-white/[.1] bg-[color-mix(in_srgb,var(--bg)_82%,transparent)] backdrop-blur-xl saturate-150 shadow-[0_-10px_28px_-14px_var(--glow)]" style={{ paddingBottom: 'max(env(safe-area-inset-bottom), 4px)' }} aria-label="Primary">
        <div className="grid grid-cols-5">
          {modeTabs.map(([id, label]) => {
            const Icon = id === 'more' && settings.contentMode === 'study'
              ? Library
              : id === 'more' && settings.contentMode === 'entertainment'
                ? Sparkles
                : (TAB_ICONS[id] ?? Grid3X3);
            return (
              <button key={id} onClick={() => { sfx('nav', true); onNavigate(id); }} aria-label={label}
                aria-current={current === id ? 'page' : undefined}
                className={cn('flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-[8.5px] font-semibold uppercase tracking-wider', current === id ? 'text-[var(--accent-2)]' : 'text-[var(--muted)]')}>
                <Icon size={18} strokeWidth={current === id ? 2.4 : 1.8} />
                {label}
              </button>
            );
          })}
        </div>
      </nav>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onNavigate={(id, t) => { setPaletteOpen(false); onNavigate(id, t); }}
        onOpenAppName={() => { setPaletteOpen(false); setAppNameOpen(true); }}
        onOpenIconPicker={() => { setPaletteOpen(false); setIconPickerOpen(true); }}
      />
      <PurposeVaultModal open={purposeOpen} onClose={() => setPurposeOpen(false)} onAfterChange={() => onNavigate('home')} />
      <AppNameModal open={appNameOpen} onClose={() => setAppNameOpen(false)} />
      <IconPickerModal open={iconPickerOpen} onClose={() => setIconPickerOpen(false)} />
      <XpSheet open={xpOpen} onClose={() => setXpOpen(false)} />
      <ProfileModal open={profileOpen} onClose={() => setProfileOpen(false)} settings={settings} />
      <Toasts onNavigate={onNavigate} />
      <SaveAsModal />
      <Confetti />
      <RoughWorkScratchpadModal open={scratchOpen} onClose={() => setScratchOpen(false)} />
    </div>
  );
}

function RoughWorkScratchpadModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const [quickExpr, setQuickExpr] = useState('');

  const clearCanvas = () => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (ctx) ctx.clearRect(0, 0, c.width, c.height);
  };

  const pt = (e: PointerEvent<HTMLCanvasElement>) => {
    const c = canvasRef.current!;
    const r = c.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * c.width, y: ((e.clientY - r.top) / r.height) * c.height };
  };

  return (
    <Modal open={open} onClose={onClose} title="Rough Work Scratchpad" wide>
      <div className="space-y-2.5">
        <p className="text-[10px] text-[var(--muted)]">
          Sketch derivatives, integrals, ray sketches, or quick numerical working right on top of any question.
        </p>
        <div className="overflow-hidden rounded-xl border border-white/15 bg-[#090d18]">
          <canvas
            ref={canvasRef}
            width={360}
            height={210}
            onPointerDown={e => {
              const c = canvasRef.current;
              const ctx = c?.getContext('2d');
              if (!c || !ctx) return;
              c.setPointerCapture(e.pointerId);
              drawingRef.current = true;
              const p = pt(e);
              ctx.strokeStyle = '#38bdf8';
              ctx.lineWidth = 2.4;
              ctx.lineCap = 'round';
              ctx.lineJoin = 'round';
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
            }}
            onPointerMove={e => {
              if (!drawingRef.current) return;
              const ctx = canvasRef.current?.getContext('2d');
              if (!ctx) return;
              const p = pt(e);
              ctx.lineTo(p.x, p.y);
              ctx.stroke();
            }}
            onPointerUp={() => { drawingRef.current = false; }}
            onPointerCancel={() => { drawingRef.current = false; }}
            className="h-[190px] w-full touch-none cursor-crosshair"
            aria-label="Freehand rough calculation canvas"
          />
        </div>
        <textarea
          value={quickExpr}
          onChange={e => setQuickExpr(e.target.value)}
          rows={2}
          placeholder="Scratch numerical steps / intermediate values…"
          aria-label="Rough calculation text notes"
          className="field font-mono text-[11px]"
        />
        <div className="flex gap-2">
          <Btn small variant="soft" className="flex-1" onClick={() => { clearCanvas(); setQuickExpr(''); }}>Clear Pad</Btn>
          <Btn small variant="grad" className="flex-1" onClick={onClose}>Done</Btn>
        </div>
      </div>
    </Modal>
  );
}

interface PaletteAction { id: string; label: string; hint: string; go: [string, string?]; special?: 'app-name' | 'icon-picker' }
const PALETTE_ACTIONS: PaletteAction[] = [
  { id: 'a1', label: 'Add a review card', hint: 'Action · SRS', go: ['review', 'add'] },
  { id: 'a2', label: 'Load starter deck', hint: 'Action · SRS', go: ['review', 'starter'] },
  { id: 'a3', label: 'New sticky note', hint: 'Action · Notes', go: ['notes', 'new'] },
  { id: 'a4', label: 'Schedule a test reminder', hint: 'Action · Settings', go: ['settings', 'reminders'] },
  { id: 'a5', label: 'Backup, AES-256-GCM & Rollback', hint: 'Action · Settings', go: ['settings', 'backup'] },
  { id: 'a6', label: 'App Lock (PIN / Pattern / Biometric)', hint: 'Security · Settings', go: ['settings', 'applock'] },
  { id: 'a7', label: 'Customize Modes & Sections', hint: 'Action · Settings', go: ['settings', 'modes'] },
  { id: 'a8', label: 'YouTube Video & Audio Downloader (Arroxy)', hint: 'Media · Arroxy', go: ['arroxy'] },
  { id: 'a9', label: 'Media Player & Extension Scanner', hint: 'Media · Offline', go: ['media'] },
  { id: 'a10', label: 'Block Smash Game (Arcade)', hint: 'Game · Arcade', go: ['arcade', 'blocksmash'] },
  { id: 'a11', label: 'Quran reading goal', hint: 'Action · Faith', go: ['quran', 'goal'] },
  { id: 'a12', label: 'Daily cyber challenge', hint: 'Action · Cyber Hub', go: ['cyber', 'daily'] },
  { id: 'a13', label: 'Start a Pomodoro', hint: 'Action · System', go: ['system', 'pomodoro'] },
  { id: 'a14', label: 'Change theme', hint: 'Action · Settings', go: ['settings', 'theme'] },
  { id: 'a15', label: 'Formula practice arena', hint: 'Action · Formula Vault', go: ['formulas', 'arena'] },
  { id: 'a16', label: 'Formula memory techniques', hint: 'Action · Formula Vault', go: ['formulas', 'tricks'] },
  { id: 'a17', label: 'General Knowledge atlas & quiz', hint: 'Study · GK', go: ['gk'] },
  { id: 'a18', label: 'Offline World Map & straits', hint: 'Study · Atlas', go: ['worldmap'] },
  { id: 'a19', label: 'Visual Concept Graphs (Subject & Chapter)', hint: 'Study · Interactive Graphs', go: ['graphexplainer'] },
  { id: 'a20', label: 'Skills Studio (8 Life & Tech Skills)', hint: 'Skills · Playbooks & Drills', go: ['skills'] },
  { id: 'a21', label: 'Change app name', hint: 'Action · Rename app (1–5 chars, name <new>)', go: ['settings'], special: 'app-name' },
  { id: 'a22', label: 'Change launcher icon (16 mascot variants)', hint: 'Action · Command: icon_change', go: ['settings'], special: 'icon-picker' },
];
function CommandPalette({ open, onClose, onNavigate, onOpenAppName, onOpenIconPicker }: { open: boolean; onClose: () => void; onNavigate: (id: string, t?: string) => void; onOpenAppName: () => void; onOpenIconPicker: () => void }) {
  const [q, setQ] = useState('');
  const [idx, setIdx] = useState(0);
  const [kind, setKind] = useState<SearchKind | 'all'>('all');
  const [refresh, setRefresh] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const index = useMemo(() => (open ? buildSearchIndex() : []), [open, refresh]);
  const recent = useMemo(() => getRecentSearches(), [open, refresh]);
  const contentResults = useMemo(() => searchIndex(index, q, kind, 35), [index, q, kind]);
  const actionResults = useMemo(() => {
    const raw = q.trim();
    const term = raw.toLowerCase();
    if (kind !== 'all' && kind !== 'action') return [];
    type ActionRow = { id: string; title: string; detail: string; module: string; target?: string; kind: 'action'; score: number; special?: 'app-name' | 'rename' | 'rename-invalid' | 'icon-picker'; appName?: string };
    const rows: ActionRow[] = PALETTE_ACTIONS
      .filter(a => !term || `${a.label} ${a.hint}`.toLowerCase().includes(term))
      .map(a => {
        const labelHit = term && a.label.toLowerCase().includes(term);
        const hintHit = term && a.hint.toLowerCase().includes(term);
        return { id: a.id, title: a.label, detail: a.hint, module: a.go[0], target: a.go[1], kind: 'action' as const, score: term ? (labelHit ? 80 : hintHit ? 30 : 4) : 1, special: a.special };
      });
    const directRename = /^(?:rename|name)\s+(.+)$/i.exec(raw);
    const cleanCandidate = directRename?.[1]?.replace(/<[^>]*>/g, '').trim() ?? '';
    if (cleanCandidate) {
      if (cleanCandidate.length <= APP_TITLE_MAX_LEN) {
        rows.unshift({
          id: 'appname-direct',
          title: `Set app name to "${cleanCandidate}" (${cleanCandidate.length}/${APP_TITLE_MAX_LEN})`,
          detail: 'Action · In-app branding · Enter to apply & restart',
          module: 'settings',
          target: undefined,
          kind: 'action' as const,
          score: 1000,
          special: 'rename' as const,
          appName: cleanCandidate,
        });
      } else {
        rows.unshift({
          id: 'appname-invalid',
          title: `App name "${cleanCandidate}" exceeds 1–${APP_TITLE_MAX_LEN} character limit (${cleanCandidate.length}/${APP_TITLE_MAX_LEN})`,
          detail: `Use 1–${APP_TITLE_MAX_LEN} characters after "name"`,
          module: 'settings',
          target: undefined,
          kind: 'action' as const,
          score: 1000,
          special: 'rename-invalid' as const,
          appName: cleanCandidate,
        });
      }
    }
    return rows;
  }, [q, kind]);
  const results = useMemo(() => {
    const s = getSettings();
    return [...contentResults, ...actionResults]
      .filter(r => isModuleAllowedInMode(r.module, s.contentMode, s))
      .sort((a, b) => b.score - a.score)
      .slice(0, 35);
  }, [contentResults, actionResults, open]);
  useEffect(() => { setIdx(0); }, [q, kind]);
  useEffect(() => {
    if (open) {
      setQ(''); setKind('all');
      const timer = window.setTimeout(() => inputRef.current?.focus(), 30);
      const refreshIndex = (event: Event) => {
        const key = (event as CustomEvent<string>).detail;
        if (key === 'nova_stickies') setRefresh(v => v + 1);
      };
      window.addEventListener('nova:ls', refreshIndex);
      return () => { window.clearTimeout(timer); window.removeEventListener('nova:ls', refreshIndex); };
    }
  }, [open]);
  const openResult = (result: SearchResult | (typeof actionResults)[number]) => {
    if (q.trim()) rememberSearch(q);
    const special = 'special' in result ? result.special : undefined;
    if (special === 'app-name') {
      onOpenAppName();
      return;
    }
    if (special === 'icon-picker') {
      onOpenIconPicker();
      return;
    }
    if (special === 'rename-invalid') {
      toast(`App name must be 1–${APP_TITLE_MAX_LEN} characters`, {
        body: `"${'appName' in result ? result.appName : ''}" is too long. Use 1–5 characters.`,
        mascot: 'confused',
      });
      return;
    }
    if (special === 'rename' && 'appName' in result && result.appName) {
      const saved = saveStudioPrefs({ appTitle: result.appName });
      playChime('ok');
      toast(`App name changed to "${saved.appTitle}"`, {
        body: 'Please restart the app for changes to take full effect.',
        mascot: 'proud',
        urgency: 'hard',
      });
      onClose();
      return;
    }
    onNavigate(result.module, result.target);
  };
  useEffect(() => {
    if (!open) return;
    const fn = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowDown') { e.preventDefault(); setIdx(i => Math.min(results.length - 1, i + 1)); }
      if (e.key === 'ArrowUp') { e.preventDefault(); setIdx(i => Math.max(0, i - 1)); }
      if (e.key === 'Enter' && results[idx]) openResult(results[idx]);
    };
    window.addEventListener('keydown', fn);
    return () => window.removeEventListener('keydown', fn);
  }, [open, results, idx, onClose]);
  if (!open) return null;
  const filters: { id: SearchKind | 'all'; label: string }[] = [
    { id: 'all', label: 'All' }, { id: 'module', label: 'Modules' }, { id: 'content', label: 'Library' }, { id: 'note', label: 'Notes' }, { id: 'action', label: 'Actions' },
  ];
  return (
    <div className="fixed inset-0 z-[80] bg-black/70 backdrop-blur-sm anim-fade" onClick={onClose}>
      <div className="mx-auto mt-[8dvh] w-full max-w-[400px] px-3" onClick={e => e.stopPropagation()}>
        <div role="dialog" aria-modal="true" aria-label="Universal search" className="anim-pop overflow-hidden rounded-2xl border border-white/10 bg-[var(--surface,#0c0f16)] shadow-2xl">
          <div className="flex items-center gap-2 border-b border-white/[.07] px-3">
            <Search size={15} className="text-[var(--muted)]" />
            <input
              ref={inputRef}
              value={q}
              onChange={e => {
                const v = e.target.value;
                if (v.trim() === PURPOSE_TRIGGER_CODE) {
                  setQ('');
                  onClose();
                  openPurposeVault();
                  return;
                }
                if (v.trim().toLowerCase() === ICON_CHANGE_TRIGGER_CODE) {
                  setQ('');
                  onOpenIconPicker();
                  return;
                }
                setQ(v);
              }}
              placeholder="Search modules, subjects, answers…"
              aria-label="Search NOVA"
              className="h-12 flex-1 bg-transparent text-[13px] outline-none placeholder:text-[var(--muted)]"
            />
            {q && <button type="button" onClick={() => setQ('')} className="inline-flex min-h-8 shrink-0 items-center rounded-md bg-white/[.06] px-2.5 text-[9.5px] font-bold text-[var(--muted)]">Clear</button>}
            <button onClick={onClose} aria-label="Close search" className="grid h-11 w-10 shrink-0 place-items-center text-[var(--muted)]"><X size={15} /></button>
          </div>
          <div className="flex flex-wrap gap-1 border-b border-white/[.06] px-2 py-2">
            {filters.map(filter => <button key={filter.id} onClick={() => setKind(filter.id)} aria-pressed={kind === filter.id}
              className={cn('min-h-8 shrink-0 rounded-full px-3 py-1 text-[10px] font-semibold', kind === filter.id ? 'bg-[var(--accent)] text-white' : 'bg-white/[.05] text-[var(--muted)]')}>{filter.label}</button>)}
          </div>
          <div className="max-h-[55dvh] overflow-y-auto p-1.5">
            {!q.trim() && recent.length > 0 && <div className="px-2 pb-2 pt-1"><p className="mb-1.5 text-[9px] font-bold uppercase tracking-wider text-[var(--muted)]">Recent searches</p><div className="flex flex-wrap gap-1">{recent.map(term => <button key={term} onClick={() => setQ(term)} className="min-h-7 rounded-full border border-white/10 px-2.5 py-1 text-[9.5px] text-[var(--muted)]">{term}</button>)}</div></div>}
            {results.length === 0 && (
              <div className="p-4 text-center">
                <NovaMascot emotion="thinking" size={42} className="mx-auto mb-1.5" />
                <p className="text-[11px] text-[var(--muted)]">Nothing matches “{q}”. Try another keyword or category.</p>
              </div>
            )}
            {results.map((result, i) => (
              <button key={result.id} onClick={() => openResult(result)} onMouseEnter={() => setIdx(i)}
                className={cn('flex min-h-11 w-full items-center gap-2 rounded-lg px-2.5 text-left', i === idx ? 'bg-[color-mix(in_srgb,var(--accent)_18%,transparent)]' : '')}>
                <div className="min-w-0 flex-1"><p className="truncate text-[12px] font-semibold">{brandText(result.title)}</p><p className="truncate text-[9px] text-[var(--muted)]">{brandText(result.detail)}</p></div>
                <ArrowRight size={13} className={i === idx ? 'text-[var(--accent-2)]' : 'text-transparent'} />
              </button>
            ))}
          </div>
          <div className="border-t border-white/[.06] px-3 py-2 text-[8px] text-[var(--muted)]">Local search · Content stays on this device · ↑↓ navigate · Enter open · Esc close</div>
        </div>
      </div>
    </div>
  );
}

function XpSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const total = useLocalState('nova_xp_total', 0)[0];
  const hist = useLocalState<Record<string, number>>('nova_xp_history', {})[0];
  const streak = getStreak();
  const days = [...Array(14)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - (13 - i)); return { k: dayKey(d), label: d.getDate() }; });
  const max = Math.max(1, ...days.map(d => hist[d.k] ?? 0));
  const level = levelOf(total);
  return (
    <Modal open={open} onClose={onClose} title="Progress">
      <div className="bento-hero mb-3 p-4 text-center">
        <p className="micro mb-1">Level</p>
        <p className="grad-text text-[42px] font-bold leading-none">{level}</p>
        <p className="mt-2 text-[11px] text-[var(--muted)]">{xpToNext(total)} XP to level {level + 1}</p>
        <Progress value={levelProgress(total)} className="mt-2" />
      </div>
      <div className="mb-3 grid grid-cols-2 gap-2">
        <div className="bento bento-stat"><p className="micro">Total XP</p><p className="text-[18px] font-bold tabular">{total.toLocaleString()}</p></div>
        <div className="bento bento-stat"><p className="micro">Streak</p><p className="text-[18px] font-bold tabular">{streak.count} days</p></div>
      </div>
      <h3 className="micro mb-1.5">Last 14 days</h3>
      <div className="bento mb-3 flex h-24 items-end gap-1 p-3">
        {days.map(d => (
          <div key={d.k} className="flex flex-1 flex-col items-center gap-1">
            <div className="grad w-full rounded-sm" style={{ height: `${Math.max(3, ((hist[d.k] ?? 0) / max) * 64)}px`, opacity: hist[d.k] ? 1 : 0.15 }} title={`${hist[d.k] ?? 0} XP`} />
            <span className="text-[7px] text-[var(--muted)]">{d.label}</span>
          </div>
        ))}
      </div>
      <p className="text-[10px] leading-relaxed text-[var(--muted)]">
        Every point here comes from your own reviews, drills, games and check-ins on this device. Level = ⌊√(XP ÷ 100)⌋ + 1. Missed days never subtract anything — streaks encourage, they don’t punish.
        {storageBlocked() && ' Storage is blocked on this device, so progress lasts for this session only.'}
      </p>
    </Modal>
  );
}

function ProfileModal({ open, onClose, settings }: { open: boolean; onClose: () => void; settings: NovaSettings }) {
  const { src: emblemUrl } = useDailyLogo();
  const [name, setName] = useState(settings.name);
  const [bio, setBio] = useState(settings.bio);
  const [examDate, setExamDate] = useState(settings.examDate);
  const [birthday, setBirthday] = useState(settings.birthday ?? '');
  const avatarUrl = useAvatarUrl();
  useEffect(() => { setName(settings.name); setBio(settings.bio); setExamDate(settings.examDate); }, [settings, open]);
  const pickPicture = async (f: File | undefined) => {
    if (!f) return;
    const okSave = await saveAvatarFromFile(f);
    window.dispatchEvent(new CustomEvent('nova:toast', {
      detail: okSave
        ? { title: 'Profile picture updated', body: 'Cropped and stored on this device only.' }
        : { title: 'Could not read that image', body: 'Try a JPG or PNG from your gallery.' },
    }));
  };
  return (
    <Modal open={open} onClose={onClose} title="Your profile">
      <div className="mb-4 flex items-center gap-3.5">
        <div className="relative shrink-0">
          <div className="grad grid h-[72px] w-[72px] place-items-center overflow-hidden rounded-2xl text-[28px] font-bold text-white shadow-xl">
            {avatarUrl
              ? <img src={avatarUrl} alt="Profile picture" className="h-full w-full object-cover" />
              : (name || 'S').slice(0, 1).toUpperCase()}
          </div>
          <label className="absolute -bottom-1.5 -right-1.5 grid h-8 w-8 cursor-pointer place-items-center rounded-full border-2 border-[var(--surface,#0c0f16)] bg-[var(--accent)] text-white shadow-lg transition active:scale-90">
            <Camera size={13} />
            <input type="file" accept="image/*" className="hidden" aria-label="Upload profile picture" onChange={e => { void pickPicture(e.target.files?.[0]); e.target.value = ''; }} />
          </label>
        </div>
        <div className="min-w-0">
          <p className="truncate text-[16px] font-[650] tracking-tight">{name.trim() || 'Student'}</p>
          <p className="truncate text-[10px] text-[var(--muted)]">{bio || 'ICS · FBISE 2026–27'}</p>
          <div className="mt-1 flex items-center gap-2">
            <span className="text-[9px] font-semibold uppercase tracking-[.1em] text-[var(--accent-2)]">Single user · this device</span>
            {avatarUrl && (
              <button onClick={() => void removeAvatar()} className="flex min-h-6 items-center gap-0.5 text-[9px] font-bold text-[var(--bad)]" aria-label="Remove profile picture">
                <Trash2 size={10} /> Remove
              </button>
            )}
          </div>
        </div>
      </div>
      <label className="micro mb-1 block">User name</label>
      <input value={name} onChange={e => setName(e.target.value)} className="field mb-3" aria-label="Your name" maxLength={24} placeholder={`What should ${brandText('NOVA')} call you?`} />
      <label className="micro mb-1 block">Subtitle</label>
      <input value={bio} onChange={e => setBio(e.target.value)} className="field mb-3" aria-label="Profile subtitle" maxLength={48} />
      <label className="micro mb-1 block">Board exam date</label>
      <input type="date" value={examDate} onChange={e => setExamDate(e.target.value)} className="field mb-3" aria-label="Exam date" />
      <label className="micro mb-1 block">Birthday (triggers personal Birthday Celebration)</label>
      <input type="date" value={birthday} onChange={e => setBirthday(e.target.value)} className="field mb-4" aria-label="Birthday" />
      <Btn variant="grad" className="w-full" onClick={() => { saveSettings({ ...settings, name: name.trim() || 'Student', bio, examDate, birthday }); onClose(); }}>Save profile</Btn>
      <p className="mt-3 text-center text-[9.5px] text-[var(--muted)]">Picture is cropped to 256×256 and kept in IndexedDB. No account, no cloud — it never leaves your device.</p>
      <p className="mt-1 flex items-center justify-center gap-1.5 text-center text-[8.5px] font-semibold tracking-wider text-[var(--muted)]">
        <img src={emblemUrl} alt="" className="h-3.5 w-3.5 object-contain" draggable={false} />
        {brandText('NOVA ✦ v11.50 · NOVA Team · Built by Sami')}
      </p>
    </Modal>
  );
}

interface ToastItem { id: string; title: string; body?: string; moduleId?: string; target?: string; urgency?: 'soft' | 'hard' | 'emotional'; mascot?: string }
function Toasts({ onNavigate }: { onNavigate: (id: string, t?: string) => void }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const lastRef = useRef<{ title: string; at: number }>({ title: '', at: 0 });
  useEffect(() => {
    const add = (d: Omit<ToastItem, 'id'>) => {
      const now = Date.now();
      if (lastRef.current.title === d.title && now - lastRef.current.at < 1500) return;
      lastRef.current = { title: d.title, at: now };
      const t: ToastItem = { ...d, id: uid() };
      setItems(prev => [...prev.slice(-2), t]);
      const life = d.urgency === 'hard' || d.urgency === 'emotional' ? 9000 : 4500;
      setTimeout(() => setItems(prev => prev.filter(x => x.id !== t.id)), life);
    };
    const onToast = (e: Event) => add((e as CustomEvent).detail);
    const onReminder = (e: Event) => { const r = (e as CustomEvent).detail; add({ title: r.title, body: r.body, moduleId: r.moduleId, target: r.target, urgency: r.urgency, mascot: r.mascot }); };
    window.addEventListener('nova:toast', onToast);
    window.addEventListener('nova:reminder', onReminder);
    return () => { window.removeEventListener('nova:toast', onToast); window.removeEventListener('nova:reminder', onReminder); };
  }, []);
  return (
    <div className="pointer-events-none fixed left-1/2 top-[calc(148px+env(safe-area-inset-top))] z-[90] flex w-full max-w-[410px] -translate-x-1/2 flex-col gap-1.5 px-3" aria-live="polite">
      {items.map(t => (
        <div key={t.id} className="anim-pop pointer-events-auto flex items-center gap-2 rounded-xl border border-[color-mix(in_srgb,var(--accent)_35%,transparent)] bg-[color-mix(in_srgb,var(--surface,#10131c)_96%,transparent)] p-2.5 shadow-2xl backdrop-blur">
          {isMascotEmotion(t.mascot)
            ? <NovaMascot emotion={t.mascot} size={36} glow={false} className="shrink-0" />
            : <div className="grad grid h-8 w-8 shrink-0 place-items-center rounded-lg text-white"><Zap size={13} /></div>}
          <div className="min-w-0 flex-1">
            <p className="truncate text-[11.5px] font-bold">{t.title}</p>
            {t.body && <p className="line-clamp-2 text-[10px] leading-snug text-[var(--muted)]">{t.body}</p>}
          </div>
          {t.moduleId && (
            <button onClick={() => { onNavigate(t.moduleId!, t.target); setItems(prev => prev.filter(x => x.id !== t.id)); }} aria-label="Open target" className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-[var(--accent-2)]"><ArrowRight size={15} /></button>
          )}
          <button onClick={() => setItems(prev => prev.filter(x => x.id !== t.id))} aria-label="Dismiss" className="grid h-9 w-9 shrink-0 place-items-center text-[var(--muted)]"><X size={13} /></button>
        </div>
      ))}
    </div>
  );
}

function Confetti() {
  const [pieces, setPieces] = useState<{ id: number; x: number; delay: number; color: string; size: number }[]>([]);
  useEffect(() => {
    const fn = (ev: Event) => {
      if (document.documentElement.getAttribute('data-motion') === 'reduced') return;
      const custom = (ev as CustomEvent<{ colors?: string[] }>)?.detail?.colors;
      const colors = Array.isArray(custom) && custom.length > 0
        ? custom
        : ['#8b5cf6', '#22d3ee', '#f59e0b', '#34d399', '#f472b6', '#facc15'];
      setPieces([...Array(36)].map((_, i) => ({ id: Date.now() + i, x: Math.random() * 100, delay: Math.random() * 0.45, color: colors[i % colors.length], size: 5 + Math.random() * 6 })));
      setTimeout(() => setPieces([]), 2500);
    };
    window.addEventListener('nova:confetti', fn);
    return () => window.removeEventListener('nova:confetti', fn);
  }, []);
  if (!pieces.length) return null;
  return (
    <div className="pointer-events-none fixed inset-0 z-[95] overflow-hidden">
      {pieces.map(p => (
        <span key={p.id} className="absolute top-0 block rounded-sm" style={{ left: `${p.x}%`, width: p.size, height: p.size * 0.6, background: p.color, animation: `confettiFall 1.9s ${p.delay}s ease-in forwards` }} />
      ))}
    </div>
  );
}
