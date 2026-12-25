import { Settings2, Link2, Settings as SettingsIcon, Play, Pause, RotateCcw, Plus, Trash2, WifiOff, Wifi, Star, Lock, Volume2, VolumeX, Fingerprint, Sliders, Palette, Sparkles, Info, Search, Check } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { allNovaKeys, applySettings, clearCache, DEFAULT_EXPERIMENTAL, getPreRestoreMeta, getSettings, getStorageSafetyStatus, keyBytes, NOVA_SCHEMA_VERSION, runMigrations, saveSettings, storageBlocked, storageHealth, storageQuotaStatus, THEMES, type BackupInspection, type ContentMode, type NovaSettings, type PreRestoreSnapshot } from '@/lib/storage';
import { useBrand } from '@/lib/brand';
import { getIdbDatasetSummary, getStoragePersistenceInfo, loadManualCheckpointFromIdb, wipeIdbDatasets, type IdbDatasetSummary, type StoragePersistenceInfo } from '@/lib/idbDatasets';
import { wipeSubjectFiles } from '@/lib/subjectFiles';
import { wipeLifeAudioBlobs } from '@/lib/lifeOsAudio';
import { addReminder, detectBridge, getEventTriggers, getLiveBatteryInfo, getReminders, getSmartNudgePrefs, hydrateReminderEngine, syncNativeReminders, type EventTriggerRule, type Reminder, type SmartNudgePref } from '@/lib/reminders';
import { wipeMedia } from '@/lib/mediaPlayer';
import { removeAvatar, useAvatarUrl } from '@/lib/profile';
import { APP_LOCK_SECURITY_NOTE, biometricSupported, disableAppLock, getAppLock, isWebCryptoSubtleAvailable, LOCK_QUESTIONS, registerBiometricCredential, saveAppLock, updateAppLockOptions, type AppLockKind } from '@/lib/appLock';
import { detectAndroidCapabilities, getNativeBatteryInfo, getNativeDeviceInfo, getNativeNetworkStatus, openExternalUrl } from '@/lib/androidBridge';
import { PatternPad } from '@/components/AppLockGate';
import { useDailyLogo } from '@/lib/dailyLogo';
import { getActiveLauncherIconIdx, isLauncherIconAutoEnabled, launcherIconLabel, setLauncherIconAuto } from '@/lib/launcherIcon';
import { NovaLoadingScreen } from '@/components/LoadingScreen';
import { USEFUL_LINKS, VERIFIED_LINKS } from '@/data/knowledge/knowledge';
import { MODULES, resolvedModeSet } from './registry';
import { addXp } from '@/lib/xp';
import { clearLinkedBackupHandles, dayKey, fmtBytes, fmtClock, toast, uid } from '@/lib/utils';
import { Accordion, Btn, Chip, Modal, ModuleShell, Slider, Tabs, Toggle, useLocalState, type ModuleProps } from '@/components/ui';
import { cn } from '@/utils/cn';
import { auditContent } from '@/lib/contentAudit';
import { ActivityHub } from './Activity';
import { SettingsExperimentsSection } from './settings/SettingsExperimentsSection';
import { SettingsNotificationsSection } from './settings/SettingsNotificationsSection';
import { SettingsBackupSection } from './settings/SettingsBackupSection';
import { SettingsProfileCard } from './settings/SettingsProfileCard';
import { SettingsUpdatesAndLinksSection } from './settings/SettingsUpdatesAndLinksSection';
export { LiveEarth } from './LiveEarth';

/* ================= System & Habits ================= */
export function SystemHabits({ onBack, target }: ModuleProps) {
  const [tab, setTab] = useState<'pomodoro' | 'habits' | 'activity' | 'device'>(target === 'activity' ? 'activity' : 'pomodoro');
  useEffect(() => {
    if (target === 'pomodoro' || target === 'habits' || target === 'activity' || target === 'device') setTab(target);
  }, [target]);
  return (
    <ModuleShell title="System & Habits" sub="Focus timer · habit matrix · device" onBack={onBack} icon={<Settings2 size={17} />}>
      <Tabs tabs={[{ id: 'pomodoro', label: 'Pomodoro' }, { id: 'habits', label: 'Habits' }, { id: 'activity', label: 'Activity' }, { id: 'device', label: 'Device' }]} active={tab} onChange={setTab} />
      {tab === 'pomodoro' && <Pomodoro />}
      {tab === 'habits' && <Habits />}
      {tab === 'activity' && <ActivityHub />}
      {tab === 'device' && <DeviceInfo />}
    </ModuleShell>
  );
}
function Pomodoro() {
  const b = useBrand();
  const [workMin, setWorkMin] = useState(25);
  const [breakMin, setBreakMin] = useState(5);
  const [mode, setMode] = useState<'work' | 'break'>('work');
  const [left, setLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [ambient, setAmbient] = useState(false);
  const audioRef = useRef<{ ctx: AudioContext; stop: () => void } | null>(null);
  const [stats, setStats] = useLocalState('nova_pomo_stats', { day: dayKey(), count: 0, totalMin: 0 });
  const todayCount = stats.day === dayKey() ? stats.count : 0;

  useEffect(() => {
    if (!ambient) {
      audioRef.current?.stop();
      audioRef.current = null;
      return;
    }
    try {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AC();
      const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const data = buf.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < data.length; i++) {
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.03 * white) / 1.03;
        data[i] = lastOut * 2.2;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 520;
      const gain = ctx.createGain();
      gain.gain.value = 0.25;
      src.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
      src.start();
      audioRef.current = { ctx, stop: () => { try { src.stop(); void ctx.close(); } catch { /* ignore */ } } };
    } catch { setAmbient(false); }
    return () => { audioRef.current?.stop(); audioRef.current = null; };
  }, [ambient]);
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setLeft(l => Math.max(0, l - 1)), 1000);
    return () => clearInterval(t);
  }, [running]);
  useEffect(() => {
    if (!running || left > 0) return;
    setRunning(false);
    if (mode === 'work') {
      const s = stats.day === dayKey() ? stats : { day: dayKey(), count: 0, totalMin: 0 };
      setStats({ day: dayKey(), count: s.count + 1, totalMin: s.totalMin + workMin });
      addXp(10, 'Pomodoro completed');
      toast('Focus block complete · +10 XP', { body: `Break for ${breakMin} minutes — stand up, water, eyes far away.`, urgency: 'hard' });
      setMode('break');
      setLeft(breakMin * 60);
    } else {
      toast('Break over', { body: 'Ready for another block? No pressure — start when you are.' });
      setMode('work');
      setLeft(workMin * 60);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, left]);
  const total = (mode === 'work' ? workMin : breakMin) * 60;
  const frac = left / total;
  const C = 2 * Math.PI * 54;
  return (
    <div className="flex flex-col items-center">
      <Chip tone={mode === 'work' ? 'accent' : 'ok'} className="mb-3">{mode === 'work' ? 'Focus block' : 'Break'} · {todayCount} today · {stats.day === dayKey() ? stats.totalMin : 0} min total</Chip>
      <div className="relative mb-3">
        <svg width="200" height="200" viewBox="0 0 120 120" aria-label="Pomodoro progress ring">
          <circle cx="60" cy="60" r="54" fill="none" stroke="rgba(255,255,255,.07)" strokeWidth="5" />
          <circle cx="60" cy="60" r="54" fill="none" stroke={mode === 'work' ? 'var(--accent)' : 'var(--ok)'} strokeWidth="5" strokeLinecap="round"
            strokeDasharray={C} strokeDashoffset={C * (1 - frac)} transform="rotate(-90 60 60)" style={{ transition: 'stroke-dashoffset 1s linear' }} />
        </svg>
        <div className="absolute inset-0 grid place-items-center">
          <div className="text-center">
            <p className="text-[34px] font-bold tabular">{fmtClock(left)}</p>
            <p className="text-[9px] uppercase tracking-widest text-[var(--muted)]">{running ? 'running' : 'paused'}</p>
          </div>
        </div>
      </div>
      <div className="mb-3 flex flex-wrap gap-2">
        <Btn variant="grad" onClick={() => setRunning(!running)}>{running ? <Pause size={14} /> : <Play size={14} />} {running ? 'Pause' : 'Start'}</Btn>
        <Btn onClick={() => { setRunning(false); setLeft(total); }}><RotateCcw size={13} /> Reset</Btn>
        <Btn onClick={() => { const m = mode === 'work' ? 'break' : 'work'; setMode(m); setRunning(false); setLeft((m === 'work' ? workMin : breakMin) * 60); }}>Skip → {mode === 'work' ? 'break' : 'focus'}</Btn>
        <Btn variant={ambient ? 'soft' : 'ghost'} onClick={() => setAmbient(a => !a)} ariaLabel="Toggle ambient brown noise">
          {ambient ? <Volume2 size={13} /> : <VolumeX size={13} />} {ambient ? 'Rain noise ON' : 'Rain noise'}
        </Btn>
      </div>
      <div className="mb-2 flex w-full gap-1.5">
        {([['Classic 25/5', 25, 5], ['Deep 50/10', 50, 10], ['Sprint 15/3', 15, 3]] as const).map(([label, w, b]) => (
          <button key={label} disabled={running} onClick={() => { setWorkMin(w); setBreakMin(b); setMode('work'); setLeft(w * 60); }} aria-pressed={workMin === w && breakMin === b}
            className={cn('min-h-9 flex-1 rounded-lg border text-[10.5px] font-bold disabled:opacity-40', workMin === w && breakMin === b ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}>{label}</button>
        ))}
      </div>
      <div className="bento w-full space-y-2 p-3">
        <Slider label="Focus minutes" value={workMin} min={10} max={60} step={5} onChange={v => { setWorkMin(v); if (mode === 'work' && !running) setLeft(v * 60); }} />
        <Slider label="Break minutes" value={breakMin} min={3} max={15} onChange={v => { setBreakMin(v); if (mode === 'break' && !running) setLeft(v * 60); }} />
      </div>
      <p className="mt-2 text-center text-[9px] text-[var(--muted)]">While {b('NOVA')} is open, completion fires an in-app toast. Closed-app alerts need the native bridge (see Settings).</p>
    </div>
  );
}
interface Habit { id: string; name: string; log: Record<string, boolean> }
function Habits() {
  const [habits, setHabits] = useLocalState<Habit[]>('nova_habits', []);
  const [name, setName] = useState('');
  const days = [...Array(7)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - (6 - i)); return { k: dayKey(d), label: 'SMTWTFS'[d.getDay()], today: i === 6 }; });
  const toggle = (h: Habit, k: string) => {
    const on = !h.log[k];
    setHabits(habits.map(x => x.id === h.id ? { ...x, log: { ...x.log, [k]: on } } : x));
    if (on && k === dayKey()) addXp(3, 'Habit checked');
  };
  const streakOf = (h: Habit) => {
    let n = 0; const d = new Date();
    if (!h.log[dayKey(d)]) d.setDate(d.getDate() - 1);
    while (h.log[dayKey(d)]) { n++; d.setDate(d.getDate() - 1); }
    return n;
  };
  return (
    <div>
      <form onSubmit={e => { e.preventDefault(); if (name.trim()) { setHabits([...habits, { id: uid(), name: name.trim(), log: {} }]); setName(''); } }} className="mb-3 flex gap-2">
        <input value={name} onChange={e => setName(e.target.value)} placeholder="New habit (e.g. Fajr on time)" className="field flex-1" aria-label="New habit name" maxLength={32} />
        <Btn variant="grad" onClick={() => { if (name.trim()) { setHabits([...habits, { id: uid(), name: name.trim(), log: {} }]); setName(''); } }}><Plus size={13} /></Btn>
      </form>
      {habits.length === 0 && <p className="bento p-4 text-center text-[11px] text-[var(--muted)]">Add one small habit. One. The matrix grows with you.</p>}
      {habits.map(h => (
        <div key={h.id} className="bento mb-2 space-y-2 p-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12px] font-semibold">{h.name}</p>
              <p className="text-[9.5px] text-[var(--muted)]">{streakOf(h)}-day streak</p>
            </div>
            <button onClick={() => setHabits(habits.filter(x => x.id !== h.id))} aria-label={`Delete ${h.name}`} className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-white/10 text-[var(--muted)] hover:text-[var(--bad)]"><Trash2 size={13} /></button>
          </div>
          <div className="grid grid-cols-7 gap-1">
            {days.map(d => (
              <button key={d.k} onClick={() => toggle(h, d.k)} role="checkbox" aria-checked={!!h.log[d.k]} aria-label={`${h.name} on ${d.k}`}
                className={cn('flex h-10 flex-col items-center justify-center rounded-lg border text-[10px] font-bold', h.log[d.k] ? 'grad border-transparent text-white' : d.today ? 'border-[var(--accent)]/50 text-[var(--accent-2)]' : 'border-white/10 text-[var(--muted)]')}>
                <span className="text-[8px] opacity-80">{d.label}</span>
                <span>{h.log[d.k] ? '✓' : '·'}</span>
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
function DeviceInfo() {
  const b = useBrand();
  const [estimate, setEstimate] = useState<{ usage: number; quota: number } | null>(null);
  const [online, setOnline] = useState(navigator.onLine);
  const [nativeDev, setNativeDev] = useState<{ model?: string; manufacturer?: string; osVersion?: string; platform?: string; webViewVersion?: string } | null>(null);
  const [nativeBat, setNativeBat] = useState<{ levelPct: number; charging: boolean } | null>(null);
  const [nativeNet, setNativeNet] = useState<{ connected: boolean; connectionType: string } | null>(null);
  useEffect(() => {
    void navigator.storage?.estimate?.().then(e => setEstimate({ usage: e.usage ?? 0, quota: e.quota ?? 0 }));
    void getNativeDeviceInfo().then(d => { if (d) setNativeDev(d); });
    void getNativeBatteryInfo().then(b => { if (b) setNativeBat(b); });
    void getNativeNetworkStatus().then(n => { if (n) setNativeNet(n); });
    const on = () => setOnline(true), off = () => setOnline(false);
    window.addEventListener('online', on); window.addEventListener('offline', off);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, []);
  const lsTotal = allNovaKeys().reduce((a, k) => a + keyBytes(k), 0);
  const localHealth = storageHealth();
  const contentHealth = useMemo(() => auditContent(), []);
  const caps = useMemo(() => detectAndroidCapabilities(), []);
  const activeBridges = [
    caps.hasLocalNotifications && 'Notifications',
    caps.hasNativeBiometric && 'Biometric',
    caps.hasFilesystem && 'Filesystem',
    caps.hasFileViewer && 'Viewer',
    caps.hasBrowserPlugin && 'CustomTab',
    caps.hasPrivacyScreen && 'PrivacyScreen',
    caps.hasKeepAwake && 'KeepAwake',
    caps.hasStatusBar && 'StatusBar',
    caps.hasShare && 'Share',
    caps.hasScreenOrientation && 'Orientation',
  ].filter(Boolean) as string[];
  const rows: [string, string][] = [
    ['App version', `v${(typeof __NOVA_VERSION__ === 'string' ? __NOVA_VERSION__ : '11.50.0').replace(/\.0$/, '')}`],
    ['Content bank', `${contentHealth.stats.mcqs} MCQs · ${contentHealth.stats.shortQ + contentHealth.stats.longQ} written · ${contentHealth.ok ? 'verified' : `${contentHealth.issues.length} issue(s)`}`],
    ['Runtime host', caps.hasCapacitor ? 'Capacitor Android app' : caps.hasAppMint ? 'AppMint Android app' : caps.hasWebToApk ? 'WebToApk hybrid app' : caps.isAndroidWebView ? b('NOVA Android app') : 'Desktop / mobile app'],
    ['Device / OS', nativeDev?.model ? `${nativeDev.manufacturer ? `${nativeDev.manufacturer} ` : ''}${nativeDev.model} · Android ${nativeDev.osVersion ?? ''}${nativeDev.webViewVersion ? ` (WV ${nativeDev.webViewVersion})` : ''}` : navigator.platform || 'unknown'],
    ['Battery telemetry', nativeBat ? `${nativeBat.levelPct}%${nativeBat.charging ? ' · charging' : ''}` : 'Managed via Event Triggers / Web API'],
    ['Native APK bridges', activeBridges.length ? activeBridges.join(' · ') : 'On-device fallbacks'],
    ['Device memory / Save-Data', `${caps.deviceMemoryGb ? `${caps.deviceMemoryGb} GB RAM` : 'not reported'}${caps.saveData ? ' · Save-Data ON' : ''}${caps.isLowEndDevice ? ' · Lite suggested' : ''}`],
    ['Network', nativeNet ? `${nativeNet.connected ? 'connected' : 'offline'} (${nativeNet.connectionType})` : online ? 'available · used by online features only' : 'offline · local features still work'],
    ['Language', navigator.language],
    ['CPU threads', String(caps.hardwareThreads ?? '—')],
    ['Screen', `${screen.width}×${screen.height} @ ${window.devicePixelRatio}x`],
    ['Viewport', `${window.innerWidth}×${window.innerHeight}`],
    [b('NOVA localStorage'), fmtBytes(lsTotal)],
    ['Persistence mode', localHealth.mode === 'persistent' ? 'persistent on this device' : 'session-only fallback'],
    ['In-memory fallback keys', String(localHealth.memoryKeys)],
    ['Origin storage estimate', estimate ? `${fmtBytes(estimate.usage)} of ${fmtBytes(estimate.quota)}` : 'unavailable on this device'],
    ['Touch points', String(navigator.maxTouchPoints)],
    ['Cookies', 'none used'],
  ];
  return (
    <div>
      <div className={cn('bento mb-3 flex items-center gap-2 p-3', !online && 'border-[color-mix(in_srgb,var(--ok)_40%,transparent)]')}>
        {online ? <Wifi size={15} className="text-[var(--muted)]" /> : <WifiOff size={15} className="text-[var(--ok)]" />}
        <p className="text-[11px]">{online ? 'Online features may connect to their named providers when opened or refreshed; core study and local tools stay on-device.' : 'Offline: local study and tools remain available; weather, news, Wikipedia and web pages need a connection.'}</p>
      </div>
      <div className="bento divide-y divide-white/[.05]">
        {rows.map(([l, v]) => <div key={l} className="flex justify-between gap-3 px-3 py-2.5"><span className="text-[10.5px] text-[var(--muted)]">{l}</span><span className="text-right text-[10.5px] font-semibold">{v}</span></div>)}
      </div>
      {localHealth.lastError && <p className="mt-2 rounded-lg border border-[color-mix(in_srgb,var(--warn)_35%,transparent)] bg-[color-mix(in_srgb,var(--warn)_8%,transparent)] p-2 text-[9px] leading-relaxed text-[var(--warn)]">Persistent storage is unavailable: {localHealth.lastError}. Export any accessible data before closing this app; memory-fallback changes will be lost when the app closes.</p>}
      <p className="mt-2 text-[9px] text-[var(--muted)]">User agent: <span className="break-all">{navigator.userAgent}</span></p>
    </div>
  );
}

/* ================= Link directories ================= */
function useOnline() {
  const [online, setOnline] = useState(navigator.onLine);
  useEffect(() => {
    const on = () => setOnline(true), off = () => setOnline(false);
    window.addEventListener('online', on); window.addEventListener('offline', off);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, []);
  return online;
}
const ALL_LINKS = [...USEFUL_LINKS, ...VERIFIED_LINKS.filter(v => !USEFUL_LINKS.some(u => u.url === v.url)).map(v => ({ ...v, c: 'Verified: ' + v.c }))];
export function UsefulLinks({ onBack }: ModuleProps) {
  const b = useBrand();
  const online = useOnline();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('All');
  const [pins, setPins] = useLocalState<string[]>('nova_links_pins', []);
  const togglePin = (url: string) => setPins(p => p.includes(url) ? p.filter(x => x !== url) : [...p, url]);
  const cats = ['All', ...(pins.length ? ['Pinned'] : []), ...new Set(ALL_LINKS.map(l => l.c))];
  const list = ALL_LINKS.filter(l => (cat === 'All' || (cat === 'Pinned' ? (pins.length === 0 || pins.includes(l.url)) : l.c === cat)) && (l.t + (l.d ?? '') + l.url).toLowerCase().includes(q.toLowerCase()));
  return (
    <ModuleShell title="Useful & Verified Links" sub={`${ALL_LINKS.length} destinations · needs network`} onBack={onBack} icon={<Link2 size={17} />}>
      <div className={cn('bento mb-3 flex items-center gap-2 p-3', online ? 'border-[color-mix(in_srgb,var(--info)_40%,transparent)]' : 'border-[color-mix(in_srgb,var(--warn)_40%,transparent)]')}>
        {online ? <Wifi size={15} className="text-[var(--info)]" /> : <WifiOff size={15} className="text-[var(--warn)]" />}
        <p className="text-[10.5px] leading-snug">{online ? 'You are online — links will open in your browser.' : b('You are offline. Links are saved here, but opening them needs a connection. Everything else in NOVA still works.')}</p>
      </div>
      <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search links…" className="field mb-2" aria-label="Search links" />
      <div className="no-scrollbar mb-3 flex gap-1.5 overflow-x-auto">
        {cats.map(c => <button key={c} onClick={() => setCat(c)} className={cn('min-h-9 shrink-0 rounded-lg border px-3 text-[10.5px] font-bold', cat === c ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}>{c}{c !== 'All' && c !== 'Pinned' ? ` · ${ALL_LINKS.filter(l => l.c === c).length}` : ''}</button>)}
      </div>
      <p className="mb-2 text-[9px] leading-snug text-[var(--muted)]">{list.length} shown. Sites change over time — if one fails, search its name or try the Wayback Machine. Tap ★ to pin favourites.</p>
      <div className="space-y-1.5">
        {list.map(l => (
          <div key={l.url} className="bento bento-row">
            <a href={l.url} target="_blank" rel="noopener noreferrer" onClick={e => { e.preventDefault(); void openExternalUrl(l.url); }} className="min-w-0 flex-1" aria-label={`Open ${l.t}`}>
              <p className="truncate text-[12px] font-semibold text-[var(--accent-2)]">{l.t}</p>
              <p className="truncate text-[9px] text-[var(--muted)]">{l.d ?? l.url.replace(/^https?:\/\//, '')}</p>
            </a>
            <button onClick={() => togglePin(l.url)} aria-label={pins.includes(l.url) ? `Unpin ${l.t}` : `Pin ${l.t}`} aria-pressed={pins.includes(l.url)} className="grid h-9 w-9 shrink-0 place-items-center rounded-lg"><Star size={15} className={pins.includes(l.url) ? 'fill-current text-[var(--warn)]' : 'text-[var(--muted)]'} /></button>
          </div>
        ))}
      </div>
    </ModuleShell>
  );
}
type SettingsCategory = 'all' | 'theme' | 'modes' | 'security' | 'labs' | 'reminders' | 'backup' | 'about';

export function SettingsModule({ onBack, target }: ModuleProps) {
  const { src: emblemUrl } = useDailyLogo();
  const b = useBrand();
  const [settings, setSettingsState] = useState<NovaSettings>(getSettings);
  const [category, setCategory] = useState<SettingsCategory>(() => {
    if (target === 'theme') return 'theme';
    if (target === 'modes') return 'modes';
    if (target === 'applock') return 'security';
    if (target === 'experimental') return 'labs';
    if (target === 'reminders') return 'reminders';
    if (target === 'backup') return 'backup';
    if (target === 'about' || target === 'updates' || target === 'github') return 'about';
    return 'all';
  });
  const [secQuery, setSecQuery] = useState('');
  const [backupPass, setBackupPass] = useState('');
  const [bridge, setBridge] = useState(detectBridge());
  const [reminders, setReminders] = useState<Reminder[]>(getReminders());
  const [remTitle, setRemTitle] = useState('Revise physics electrostatics');
  const [remMin, setRemMin] = useState(30);
  const [remUrg, setRemUrg] = useState<'soft' | 'hard' | 'emotional'>('soft');
  const [remModule, setRemModule] = useState('review');
  const [confirmClear, setConfirmClear] = useState(false);
  const [idbInfo, setIdbInfo] = useState<IdbDatasetSummary>({ keys: 0, bytes: 0, bootDone: true, lastError: null, state: 'healthy', failedWrites: 0 });
  const [storageSafety, setStorageSafety] = useState(getStorageSafetyStatus);
  const [preRestore, setPreRestore] = useState(getPreRestoreMeta);
  const [editMode, setEditMode] = useState<ContentMode>('study');
  const [modeSearch, setModeSearch] = useState('');
  const [lockCfg, setLockCfg] = useState(getAppLock);
  const [lockKind, setLockKind] = useState<AppLockKind>(() => getAppLock().kind);
  const [lockSecret, setLockSecret] = useState('');
  const [lockQ, setLockQ] = useState(() => getAppLock().question || LOCK_QUESTIONS[0]);
  const [lockA, setLockA] = useState('');
  const [bioAvail, setBioAvail] = useState(false);
  const [lockMsg, setLockMsg] = useState<string | null>(null);
  const [backupStatus, setBackupStatus] = useState<{ ok: boolean; title: string; detail: string } | null>(null);
  const [backupPreview, setBackupPreview] = useState<BackupInspection | null>(null);
  const [persistInfo, setPersistInfo] = useState<StoragePersistenceInfo>({ supported: false, persisted: false });
  const [checkpoint, setCheckpoint] = useState<PreRestoreSnapshot | null>(null);
  const [nudgePrefs, setNudgePrefs] = useState<Record<string, SmartNudgePref>>(getSmartNudgePrefs);
  const [eventTriggers, setEventTriggers] = useState<EventTriggerRule[]>(getEventTriggers);
  const [batInfo, setBatInfo] = useState(getLiveBatteryInfo);
  const [customBatPct, setCustomBatPct] = useState('26');
  const [customBatMode, setCustomBatMode] = useState<'battery_drop' | 'battery_charge'>('battery_drop');
  const [interestTick, setInterestTick] = useState(0);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const avatarUrl = useAvatarUrl();

  useEffect(() => {
    if (target === 'theme') setCategory('theme');
    else if (target === 'modes') setCategory('modes');
    else if (target === 'applock') setCategory('security');
    else if (target === 'experimental') setCategory('labs');
    else if (target === 'reminders') setCategory('reminders');
    else if (target === 'backup') setCategory('backup');
    else if (target === 'about' || target === 'updates' || target === 'github') setCategory('about');
    else setCategory('all');
  }, [target]);

  useEffect(() => {
    hydrateReminderEngine();
    const refreshIdb = () => {
      void getIdbDatasetSummary().then(setIdbInfo);
      void getStoragePersistenceInfo().then(setPersistInfo);
      void loadManualCheckpointFromIdb().then(setCheckpoint);
      setStorageSafety(getStorageSafetyStatus());
    };
    refreshIdb();
    void biometricSupported().then(setBioAvail);
    const onLock = () => setLockCfg(getAppLock());
    const onInterest = () => setInterestTick(x => x + 1);
    const onSettingsSync = () => setSettingsState(getSettings());
    const sync = () => {
      setReminders(getReminders());
      setEventTriggers(getEventTriggers());
      setBatInfo(getLiveBatteryInfo());
      setBridge(detectBridge());
      setPreRestore(getPreRestoreMeta());
      setLockCfg(getAppLock());
      setSettingsState(getSettings());
      refreshIdb();
    };
    const batTimer = window.setInterval(() => setBatInfo(getLiveBatteryInfo()), 10000);
    window.addEventListener('nova:ls', sync);
    window.addEventListener('nova:settings', onSettingsSync);
    window.addEventListener('nova:idb-status', refreshIdb);
    window.addEventListener('nova:reminder', sync);
    window.addEventListener('nova:lock-change', onLock);
    window.addEventListener('nova:interests', onInterest);
    return () => {
      window.clearInterval(batTimer);
      window.removeEventListener('nova:ls', sync);
      window.removeEventListener('nova:settings', onSettingsSync);
      window.removeEventListener('nova:idb-status', refreshIdb);
      window.removeEventListener('nova:reminder', sync);
      window.removeEventListener('nova:lock-change', onLock);
      window.removeEventListener('nova:interests', onInterest);
    };
  }, []);

  const update = (patch: Partial<NovaSettings>) => {
    const next = { ...settings, ...patch };
    setSettingsState(next); saveSettings(next);
  };
  const exp = { ...DEFAULT_EXPERIMENTAL, ...(settings.experimental ?? {}) };
  const updateExp = (patch: Partial<typeof DEFAULT_EXPERIMENTAL>) => update({ experimental: { ...exp, ...patch } });
  const scheduleTest = async () => {
    addReminder({ title: b('NOVA test reminder'), body: 'Notification delivery active — scheduled background and foreground alerts work on your device.', at: new Date(Date.now() + 60000).toISOString(), urgency: 'soft', moduleId: 'settings', target: 'reminders' });
    const kind = await syncNativeReminders();
    setReminders(getReminders());
    toast('Test scheduled · 1 minute', {
      body: kind === 'android' ? b('Armed in Android’s alarm queue — close or swipe NOVA away now and the notification still fires in 1 minute.') : kind === 'capacitor' ? 'We registered this with Capacitor LocalNotifications for closed-app alarms.' : kind === 'web' ? b('We scheduled a background notification while NOVA stays open or minimized. Add .ics Calendar Alarm for closed-app alarms.') : b('Scheduled in NOVA for active/background sessions. Export a .ics Calendar Alarm if you swipe the APK closed.'),
      urgency: 'hard', moduleId: 'settings', target: 'reminders',
    });
  };

  const qs = storageQuotaStatus();
  const qLc = secQuery.trim().toLowerCase();
  const SEC_KEYWORDS: Record<Exclude<SettingsCategory, 'all'>, string> = {
    theme: 'appearance themes dark light font scale high contrast reduce motion haptics academic focus player study launcher icon fixed auto-switch',
    modes: 'customize modes collect modules study tools entertainment all filter',
    security: 'app lock barrier privacy pin pattern biometric fingerprint password lock auto hide',
    labs: 'experimental lab swipe wake lock radar battery lite ruler zen dyslexia compact scratchpad sound',
    reminders: 'reminder engine notifications smart nudges ics calendar interests battery trigger exam season',
    backup: 'backup restore export import passphrase aes checksum storage quota indexeddb overwrite clear data',
    about: 'about nova whats new v11.50 built by sami architecture release notes github wiki coffee support update ota apk pc connect mini projects',
  };
  const showSec = (cat: Exclude<SettingsCategory, 'all'>) => {
    if (cat === 'modes' && settings.purposeLock) return false;
    return qLc ? SEC_KEYWORDS[cat].includes(qLc) : category === 'all' || category === cat;
  };
  const anyVisibleSec = (Object.keys(SEC_KEYWORDS) as Exclude<SettingsCategory, 'all'>[]).some(showSec);

  const CAT_TABS: { id: SettingsCategory; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'theme', label: 'Theme' },
    { id: 'modes', label: 'Modes' },
    { id: 'security', label: 'Lock' },
    { id: 'labs', label: 'Labs' },
    { id: 'reminders', label: 'Alerts' },
    { id: 'backup', label: 'Backup' },
    { id: 'about', label: 'About' },
  ];

  return (
    <ModuleShell title="Settings" sub="Profile · themes · security · backup" onBack={onBack} icon={<SettingsIcon size={17} />}>
      <SettingsProfileCard
        settings={settings}
        setSettingsState={setSettingsState}
        avatarUrl={avatarUrl}
        lockEnabled={lockCfg.enabled}
        lockKind={lockCfg.kind}
        qs={qs}
        onJumpCategory={cat => setCategory(cat)}
      />

      <div className="mb-3 space-y-2">
        <div className="relative">
          <Search size={13} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
          <input
            value={secQuery}
            onChange={e => setSecQuery(e.target.value)}
            placeholder="Search settings…"
            aria-label="Search settings"
            className="field pl-8 pr-14 text-[11px]"
          />
          {secQuery && (
            <button
              type="button"
              onClick={() => setSecQuery('')}
              aria-label="Clear settings search"
              className="absolute right-2.5 top-1/2 inline-flex min-h-7 -translate-y-1/2 items-center rounded-md border border-white/10 bg-white/[.05] px-2.5 text-[9.5px] font-bold text-[var(--accent-2)]"
            >
              Clear
            </button>
          )}
        </div>
        {!qLc && (
          <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5" role="tablist" aria-label="Settings categories">
            {CAT_TABS.map(c => (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={category === c.id}
                onClick={() => setCategory(c.id)}
                className={cn(
                  'min-h-8 shrink-0 rounded-xl border px-3 text-[10.5px] font-bold transition-colors',
                  category === c.id ? 'grad border-transparent text-white shadow' : 'border-white/10 bg-white/[.02] text-[var(--muted)]',
                )}
              >
                {c.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {!anyVisibleSec && (
        <div className="bento mb-3 p-4 text-center">
          <p className="text-[12px] font-bold">No settings match &ldquo;{secQuery.trim()}&rdquo;</p>
          <p className="mt-1 text-[10px] text-[var(--muted)]">Try terms like theme, lock, backup, alerts, labs, or modes.</p>
          <Btn small variant="soft" className="mt-2.5" onClick={() => setSecQuery('')}>Clear search</Btn>
        </div>
      )}

      {showSec('theme') && (
        <div className="mb-2">
          <p className="micro mb-1.5 px-1 text-[var(--muted)]">Personalization</p>
          <Accordion
            title={
              <span className="flex items-center gap-1.5">
                <Palette size={13} className="text-[var(--accent-2)]" /> Appearance &amp; themes
              </span>
            }
            defaultOpen={target === 'theme' || category === 'theme' || Boolean(qLc)}
          >
            {(() => {
              const darkThemes = THEMES.filter(t => t.mode === 'dark');
              const lightThemes = THEMES.filter(t => t.mode === 'light');
              const curTheme = THEMES.find(t => t.id === settings.theme);
              return (
                <>
                  <div className="bento mb-2.5 flex items-center justify-between gap-2 px-3 py-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className="h-6 w-6 shrink-0 rounded-lg border border-white/20 shadow-sm"
                        style={{ background: curTheme ? `linear-gradient(135deg, ${curTheme.a}, ${curTheme.b})` : 'var(--accent)' }}
                      />
                      <div className="min-w-0">
                        <p className="truncate text-[11px] font-bold">{curTheme?.name ?? settings.theme}</p>
                        <p className="text-[9px] text-[var(--muted)]">{curTheme?.mode === 'light' ? 'Light palette' : 'Dark palette'} · {THEMES.length} presets</p>
                      </div>
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <button
                        type="button"
                        onClick={() => update({ theme: 'nebula' })}
                        className={cn('min-h-9 rounded-lg border px-2.5 py-1 text-[10px] font-bold', curTheme?.mode !== 'light' ? 'border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--accent)]' : 'border-white/10 text-[var(--muted)]')}
                      >
                        Dark ({darkThemes.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => update({ theme: 'daylight' })}
                        className={cn('min-h-9 rounded-lg border px-2.5 py-1 text-[10px] font-bold', curTheme?.mode === 'light' ? 'border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--accent)]' : 'border-white/10 text-[var(--muted)]')}
                      >
                        Light ({lightThemes.length})
                      </button>
                    </div>
                  </div>
                  <p className="micro mb-1">Dark themes</p>
                  <div className="mb-2.5 grid grid-cols-5 gap-1.5">
                    {darkThemes.map(t => {
                      const active = settings.theme === t.id;
                      return (
                        <button key={t.id} onClick={() => update({ theme: t.id })} aria-label={`${t.name} theme`}
                          className={cn('relative flex min-h-[54px] flex-col items-center justify-end gap-1 rounded-xl border-2 p-1.5 transition-transform active:scale-95', active ? 'nova-confirm-pulse border-[var(--accent)] shadow-md' : 'border-white/10')}
                          style={{ background: `linear-gradient(135deg, ${t.bg}, ${t.a}33)` }}>
                          {active && <Check size={10} className="absolute right-1 top-1 text-[var(--accent-2)]" />}
                          <span className="h-3.5 w-3.5 rounded-full" style={{ background: `linear-gradient(135deg, ${t.a}, ${t.b})` }} />
                          <span className="w-full truncate text-center text-[8.5px] font-bold text-[#e8ebf4]">{t.name}</span>
                        </button>
                      );
                    })}
                  </div>
                  <p className="micro mb-1">Light themes</p>
                  <div className="mb-3 grid grid-cols-4 gap-1.5">
                    {lightThemes.map(t => {
                      const active = settings.theme === t.id;
                      return (
                        <button key={t.id} onClick={() => update({ theme: t.id })} aria-label={`${t.name} theme`}
                          className={cn('relative flex min-h-[54px] flex-col items-center justify-end gap-1 rounded-xl border-2 p-1.5 transition-transform active:scale-95', active ? 'nova-confirm-pulse border-[var(--accent)] shadow-md' : 'border-white/15')}
                          style={{ background: `linear-gradient(135deg, ${t.surface}, ${t.a}22)` }}>
                          {active && <Check size={10} className="absolute right-1 top-1 text-[var(--accent)]" />}
                          <span className="h-3.5 w-3.5 rounded-full" style={{ background: `linear-gradient(135deg, ${t.a}, ${t.b})` }} />
                          <span className="w-full truncate text-center text-[8.5px] font-bold text-[#0f172a]">{t.name}</span>
                        </button>
                      );
                    })}
                  </div>
                  <div className="bento mb-3 flex flex-wrap items-center justify-between gap-2 px-3 py-2">
                    <span className="text-[10px] text-[var(--muted)]">See news, weather &amp; boot loader in your palette</span>
                    <Btn small variant="soft" onClick={() => setLoadingPreview(true)}>Preview Loading Screen</Btn>
                  </div>
                  {loadingPreview && <NovaLoadingScreen mode="overlay" onClose={() => setLoadingPreview(false)} />}
                </>
              );
            })()}
            <div className="bento mb-2.5 p-2.5">
              <Slider label="Font scale" value={settings.fontScale} min={80} max={130} step={5} onChange={v => update({ fontScale: v })} fmt={v => `${v}%`} />
            </div>
            <div className="bento divide-y divide-white/[.06] px-3 py-1">
              <div className="flex items-center justify-between py-2"><span className="text-[11.5px] font-medium">High contrast</span><Toggle checked={settings.contrast === 'high'} onChange={v => update({ contrast: v ? 'high' : 'normal' })} label="High contrast" /></div>
              <div className="flex items-center justify-between py-2"><span className="text-[11.5px] font-medium">Reduce motion</span><Toggle checked={settings.motion === 'reduced'} onChange={v => update({ motion: v ? 'reduced' : 'full' })} label="Reduce motion" /></div>
              <div className="flex items-center justify-between py-2"><span className="text-[11.5px] font-medium">Haptic feedback</span><Toggle checked={settings.haptics} onChange={v => update({ haptics: v })} label="Haptics" /></div>
              <div className="flex items-center justify-between py-2"><span className="text-[11.5px] font-medium">App-wide tactile sounds</span><Toggle checked={exp.soundAcrossApp !== false} onChange={v => updateExp({ soundAcrossApp: v })} label="Sound effects across app" /></div>
              <div className="flex items-center justify-between gap-2 py-2">
                <div>
                  <span className="block text-[11.5px] font-semibold">Show player controls in Study mode</span>
                  <span className="text-[9.5px] text-[var(--muted)]">Keep floating mini-player visible during study sessions</span>
                </div>
                <Toggle checked={settings.showPlayerInStudy} onChange={v => update({ showPlayerInStudy: v })} label="Show player in Study mode" />
              </div>
              {!settings.purposeLock && (
                <div className="flex items-center justify-between gap-2 py-2">
                  <div>
                    <span className="block text-[11.5px] font-semibold">Study only (Academic focus mode)</span>
                    <span className="text-[9.5px] text-[var(--muted)]">Synced with top bar: All · Study · Tools · Entertainment</span>
                  </div>
                  <Toggle checked={settings.contentMode === 'study'} onChange={v => update({ contentMode: v ? 'study' : 'all', focusMode: v })} label="Academic focus mode" />
                </div>
              )}
              {(() => {
                const auto = isLauncherIconAutoEnabled();
                const idx = getActiveLauncherIconIdx();
                return (
                  <div className="flex flex-wrap items-center justify-between gap-2 py-2" data-testid="settings-launcher-icon-row">
                    <div className="min-w-0 flex-1">
                      <span className="block text-[11.5px] font-semibold">Auto-switch launcher icon</span>
                      <span className="block text-[9.5px] leading-relaxed text-[var(--muted)]">
                        {auto
                          ? 'On: Crystal and Chrome alternate daily and milestone events may swap to a mascot.'
                          : `Off (default): ${launcherIconLabel(idx)} is fixed until you pick another icon.`}
                      </span>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <Btn small variant="soft" onClick={() => window.dispatchEvent(new CustomEvent('nova:open-icon-picker'))}>
                        Choose icon
                      </Btn>
                      <Toggle
                        checked={auto}
                        onChange={v => {
                          const applied = setLauncherIconAuto(v);
                          toast(v ? 'Launcher icon auto-switch on' : 'Launcher icon auto-switch off', {
                            body: v
                              ? `Today's emblem (${launcherIconLabel(applied)}) applied. Turning it off later keeps whatever icon is active.`
                              : `Current icon (${launcherIconLabel(applied)}) is now fixed until you choose another.`,
                          });
                        }}
                        label="Auto-switch launcher icon"
                      />
                    </div>
                  </div>
                );
              })()}
            </div>
          </Accordion>
        </div>
      )}

      {showSec('modes') && (
        <div className="mb-2">
          <Accordion
            title={
              <span className="flex items-center gap-1.5">
                <Sliders size={13} className="text-[var(--accent-2)]" /> Customize Modes &amp; Collect Modules
              </span>
            }
            defaultOpen={target === 'modes' || category === 'modes' || Boolean(qLc)}
          >
            <p className="mb-2 text-[10px] leading-relaxed text-[var(--muted)]">
              Collect the sections you want inside Study, Tools, Entertainment, or All mode. Toggle any section below to include or hide it in that mode.
            </p>
            <div className="mb-2 grid grid-cols-4 gap-1">
              {([
                ['study', 'Study'],
                ['tools', 'Tools'],
                ['entertainment', 'Fun'],
                ['all', 'All'],
              ] as [ContentMode, string][]).map(([m, label]) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setEditMode(m)}
                  className={cn('min-h-8 rounded-lg border text-[10px] font-bold', editMode === m ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}
                >
                  {label}
                </button>
              ))}
            </div>
            {(() => {
              const activeSet = resolvedModeSet(editMode, settings);
              const customActive = Array.isArray(settings.customModes?.[editMode]);
              const editableMods = MODULES.filter(m => m.id !== 'home' && m.id !== 'more' && m.id !== 'settings' && (!modeSearch.trim() || `${m.name} ${m.group}`.toLowerCase().includes(modeSearch.trim().toLowerCase())));
              const toggleModule = (modId: string) => {
                const nextSet = new Set(activeSet);
                if (nextSet.has(modId)) nextSet.delete(modId);
                else nextSet.add(modId);
                update({ customModes: { ...(settings.customModes ?? {}), [editMode]: [...nextSet] } });
              };
              return (
                <>
                  <div className="mb-2 flex items-center gap-1.5">
                    <input value={modeSearch} onChange={e => setModeSearch(e.target.value)} placeholder={`Filter modules for ${editMode}…`} aria-label="Filter mode modules" className="field flex-1 text-[11px]" />
                    {customActive && (
                      <Btn small onClick={() => {
                        const copy = { ...(settings.customModes ?? {}) };
                        delete copy[editMode];
                        update({ customModes: copy });
                        toast(`${editMode} mode reset to defaults`);
                      }}>Reset</Btn>
                    )}
                  </div>
                  <p className="mb-1.5 text-[9.5px] text-[var(--muted)]">{activeSet.size} sections active in <b>{editMode}</b> mode{customActive ? ' (customised)' : ' (default)'}</p>
                  <div className="max-h-56 space-y-1 overflow-y-auto pr-1">
                    {editableMods.map(m => {
                      const on = activeSet.has(m.id);
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => toggleModule(m.id)}
                          className={cn('bento flex min-h-10 w-full items-center justify-between gap-2 px-2.5 py-1.5 text-left', on ? 'border-[var(--accent)]/40' : 'opacity-65')}
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            <m.icon size={14} className="shrink-0 text-[var(--accent-2)]" />
                            <span className="truncate text-[11px] font-semibold">{b(m.name)}</span>
                          </span>
                          <Chip tone={on ? 'ok' : 'warn'}>{on ? 'Included' : 'Hidden'}</Chip>
                        </button>
                      );
                    })}
                  </div>
                </>
              );
            })()}
          </Accordion>
        </div>
      )}

      {showSec('security') && (
        <div className="mb-2">
          <p className="micro mb-1.5 px-1 text-[var(--muted)]">Security &amp; Privacy</p>
          <Accordion
            title={
              <span className="flex items-center gap-1.5">
                <Lock size={13} className="text-[var(--accent-2)]" /> App Lock Barrier &amp; Privacy <Chip tone={lockCfg.enabled ? 'ok' : 'warn'}>{lockCfg.enabled ? lockCfg.kind : 'Off'}</Chip>
              </span>
            }
            defaultOpen={target === 'applock' || category === 'security' || Boolean(qLc)}
          >
            <p className="mb-1.5 text-[10px] leading-relaxed text-[var(--muted)]">
              Application access barrier using 4-digit PIN, 6-digit PIN, 3×3 pattern, mixed passcode, optional biometric gate, and single-question recovery.
            </p>
            <p className="mb-2 rounded-lg border border-[var(--warn)]/30 bg-[color-mix(in_srgb,var(--warn)_8%,transparent)] p-2 text-[9.5px] leading-relaxed text-[var(--warn)]">
              {APP_LOCK_SECURITY_NOTE} {!isWebCryptoSubtleAvailable() && 'Note: WebCrypto subtle is unavailable in this insecure context; using 10,000-round JS HMAC-SHA256 fallback.'} Future upgrade path: Capacitor native Android Keystore + BiometricPrompt.
            </p>
            <div className="mb-2 grid grid-cols-4 gap-1">
              {([
                ['pattern', 'Pattern'],
                ['pin4', '4 Digits'],
                ['pin6', '6 Digits'],
                ['mixed', 'Mixed'],
              ] as [AppLockKind, string][]).map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => { setLockKind(k); setLockSecret(''); setLockMsg(null); }}
                  className={cn('min-h-8 rounded-lg border text-[10px] font-bold', lockKind === k ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}
                >
                  {lbl}
                </button>
              ))}
            </div>
            {lockKind === 'pattern' ? (
              <div className="bento mb-2.5 p-2.5 text-center">
                <PatternPad value={lockSecret} onChange={setLockSecret} />
                <div className="mt-1 flex items-center justify-center gap-2">
                  <span className="text-[9.5px] text-[var(--muted)]">{lockSecret ? `${lockSecret.split('-').length} dots selected` : 'Connect 4+ dots'}</span>
                  {lockSecret && <button type="button" onClick={() => setLockSecret('')} className="text-[9.5px] font-bold text-[var(--accent-2)]">Clear</button>}
                </div>
              </div>
            ) : (
              <input
                type="password"
                inputMode={lockKind === 'mixed' ? 'text' : 'numeric'}
                maxLength={lockKind === 'pin4' ? 4 : lockKind === 'pin6' ? 6 : 48}
                value={lockSecret}
                onChange={e => setLockSecret(lockKind === 'mixed' ? e.target.value : e.target.value.replace(/\D/g, ''))}
                placeholder={lockKind === 'pin4' ? 'Enter 4-digit PIN' : lockKind === 'pin6' ? 'Enter 6-digit PIN' : 'Enter mixed passcode (letters, digits, symbols)'}
                aria-label="New App Lock secret"
                className="field mb-2"
              />
            )}
            <label className="micro mb-1 block">Forgot-password single question</label>
            <select value={LOCK_QUESTIONS.includes(lockQ) ? lockQ : '__custom'} onChange={e => setLockQ(e.target.value === '__custom' ? '' : e.target.value)} className="field mb-1.5" aria-label="Preset recovery question">
              {LOCK_QUESTIONS.map(q => <option key={q} value={q}>{q}</option>)}
              <option value="__custom">Write my own custom question…</option>
            </select>
            {!LOCK_QUESTIONS.includes(lockQ) && (
              <input value={lockQ} onChange={e => setLockQ(e.target.value)} placeholder="Type your single recovery question…" aria-label="Custom recovery question" className="field mb-1.5" />
            )}
            <input value={lockA} onChange={e => setLockA(e.target.value)} placeholder="Single recovery answer (required if forgotten)" aria-label="Recovery question answer" className="field mb-2.5" />
            <div className="bento mb-2.5 divide-y divide-white/[.06] px-3 py-1">
              <div className="flex items-center justify-between gap-2 py-2">
                <div>
                  <span className="flex items-center gap-1 text-[11px] font-semibold"><Fingerprint size={13} className="text-[var(--accent-2)]" /> Fingerprint / Biometric unlock</span>
                  <span className="text-[9px] text-[var(--muted)]">{bioAvail ? 'Hardware platform biometric supported on this device' : 'Not available on this device — PIN/Pattern stays primary'}</span>
                </div>
                <Btn
                  small
                  disabled={!bioAvail || !lockCfg.enabled}
                  onClick={async () => {
                    if (lockCfg.biometricEnabled) {
                      setLockCfg(updateAppLockOptions({ biometricEnabled: false, biometricCredId: undefined }));
                      toast('Fingerprint unlock disabled');
                      return;
                    }
                    const r = await registerBiometricCredential(settings.name);
                    if (r.ok && r.credId) {
                      setLockCfg(updateAppLockOptions({ biometricEnabled: true, biometricCredId: r.credId, biometricMethod: r.method }));
                      toast('Fingerprint enrolled');
                    } else {
                      setLockMsg(r.error ?? 'Could not enrol fingerprint.');
                    }
                  }}
                >
                  {lockCfg.biometricEnabled ? 'Disable Bio' : 'Enrol'}
                </Btn>
              </div>
              {lockCfg.enabled && (
                <>
                  <div className="flex items-center justify-between py-2">
                    <span className="text-[11px]">Auto-lock when hiding / switching apps</span>
                    <Toggle checked={lockCfg.autoLockOnHide} onChange={v => setLockCfg(updateAppLockOptions({ autoLockOnHide: v }))} label="Auto-lock on hide" />
                  </div>
                  {lockCfg.biometricEnabled && (
                    <div className="flex items-center justify-between gap-2 py-2">
                      <div>
                        <span className="block text-[11px] font-semibold">Pop up Biometric first</span>
                        <span className="text-[9px] text-[var(--muted)]">Automatically prompt fingerprint/face immediately on lock screen</span>
                      </div>
                      <Toggle checked={lockCfg.biometricFirst !== false} onChange={v => setLockCfg(updateAppLockOptions({ biometricFirst: v }))} label="Pop up biometric first" />
                    </div>
                  )}
                  {lockCfg.autoLockOnHide && (
                    <div className="flex items-center justify-between gap-2 py-2">
                      <span className="text-[11px]">Auto-lock delay</span>
                      <select
                        aria-label="App Lock auto-lock delay"
                        value={lockCfg.lockGraceSec ?? 0}
                        onChange={e => setLockCfg(updateAppLockOptions({ lockGraceSec: Number(e.target.value) }))}
                        className="field py-1 text-[10.5px]"
                      >
                        <option value={0}>Immediate (0s)</option>
                        <option value={30}>After 30s away</option>
                        <option value={60}>After 1 min away</option>
                        <option value={300}>After 5 min away</option>
                      </select>
                    </div>
                  )}
                  <div className="flex items-center justify-between py-2">
                    <span className="text-[11px]">Lock keypad sound &amp; vibration</span>
                    <Toggle checked={lockCfg.lockKeypadSfx !== false} onChange={v => setLockCfg(updateAppLockOptions({ lockKeypadSfx: v }))} label="Lock keypad feedback" />
                  </div>
                </>
              )}
            </div>
            {lockMsg && <p className="mb-2 text-[10.5px] font-semibold text-[var(--warn)]">{lockMsg}</p>}
            <div className="flex flex-wrap gap-2">
              <Btn
                variant="grad"
                className="flex-1"
                onClick={async () => {
                  const r = await saveAppLock({ kind: lockKind, secret: lockSecret, question: lockQ, answer: lockA, biometricEnabled: lockCfg.biometricEnabled, biometricFirst: lockCfg.biometricFirst, biometricCredId: lockCfg.biometricCredId, biometricMethod: lockCfg.biometricMethod, autoLockOnHide: lockCfg.autoLockOnHide, lockGraceSec: lockCfg.lockGraceSec, lockKeypadSfx: lockCfg.lockKeypadSfx });
                  if (!r.ok) { setLockMsg(r.error ?? 'Could not enable App Lock'); return; }
                  setLockSecret(''); setLockA(''); setLockMsg('App Lock saved cleanly on device.');
                  setLockCfg(getAppLock());
                  toast('App Lock active', { body: 'Single recovery question saved.' });
                }}
              >
                {lockCfg.enabled ? 'Update Lock' : 'Enable App Lock'}
              </Btn>
              {lockCfg.enabled && (
                <>
                  <Btn small onClick={() => window.dispatchEvent(new CustomEvent('nova:lock-now'))}>Lock now</Btn>
                  <Btn small variant="danger" onClick={() => { disableAppLock(); setLockCfg(getAppLock()); setLockMsg('App Lock turned off.'); }}>Turn off</Btn>
                </>
              )}
            </div>
          </Accordion>
        </div>
      )}

      {showSec('labs') && (
        <div className="mb-2">
          <p className="micro mb-1.5 px-1 text-[var(--muted)]">Smart Engine &amp; Labs</p>
          <SettingsExperimentsSection
            defaultOpen={target === 'experimental' || category === 'labs' || Boolean(qLc)}
            exp={exp}
            updateExp={updateExp}
            persistInfo={persistInfo}
            setPersistInfo={setPersistInfo}
            checkpoint={checkpoint}
            setCheckpoint={setCheckpoint}
            setSettingsState={setSettingsState}
            setReminders={setReminders}
          />
        </div>
      )}

      {showSec('reminders') && (
        <div className="mb-2">
          <p className="micro mb-1.5 px-1 text-[var(--muted)]">Automation &amp; Alerts</p>
          <SettingsNotificationsSection
            defaultOpen={target === 'reminders' || category === 'reminders' || Boolean(qLc)}
            bridge={bridge}
            setBridge={setBridge}
            reminders={reminders}
            setReminders={setReminders}
            remTitle={remTitle}
            setRemTitle={setRemTitle}
            remMin={remMin}
            setRemMin={setRemMin}
            remUrg={remUrg}
            setRemUrg={setRemUrg}
            remModule={remModule}
            setRemModule={setRemModule}
            scheduleTest={scheduleTest}
            nudgePrefs={nudgePrefs}
            setNudgePrefs={setNudgePrefs}
            eventTriggers={eventTriggers}
            setEventTriggers={setEventTriggers}
            batInfo={batInfo}
            customBatPct={customBatPct}
            setCustomBatPct={setCustomBatPct}
            customBatMode={customBatMode}
            setCustomBatMode={setCustomBatMode}
            interestTick={interestTick}
            setInterestTick={setInterestTick}
          />
        </div>
      )}

      {showSec('backup') && (
        <div className="mb-2">
          <p className="micro mb-1.5 px-1 text-[var(--muted)]">Data, Backups &amp; Recovery</p>
          <SettingsBackupSection
            defaultOpen={target === 'backup' || category === 'backup' || Boolean(qLc)}
            settings={settings}
            setSettingsState={setSettingsState}
            setReminders={setReminders}
            avatarUrl={avatarUrl}
            backupPass={backupPass}
            setBackupPass={setBackupPass}
            idbInfo={idbInfo}
            setIdbInfo={setIdbInfo}
            storageSafety={storageSafety}
            setStorageSafety={setStorageSafety}
            preRestore={preRestore}
            setPreRestore={setPreRestore}
            backupStatus={backupStatus}
            setBackupStatus={setBackupStatus}
            backupPreview={backupPreview}
            setBackupPreview={setBackupPreview}
            setConfirmClear={setConfirmClear}
          />
        </div>
      )}

      {showSec('about') && (
        <div className="mb-2">
          <p className="micro mb-1.5 px-1 text-[var(--muted)]">System Info, Updates &amp; GitHub Links</p>
          <div className="space-y-2">
            <SettingsUpdatesAndLinksSection defaultOpen={category === 'about' || Boolean(qLc)} />
            <Accordion
              title={
                <span className="flex items-center gap-1.5">
                  <Sparkles size={13} className="text-[var(--accent-2)]" /> What’s new in v11.50
                </span>
              }
              defaultOpen={category === 'about' || Boolean(qLc)}
            >
              <ul className="space-y-1.5 text-[11px] leading-relaxed">
                <li>• <b>{b('Clean Unified YouTube Player, Birthday Celebrations & Minimized Foreground Audio (11.50.1026):')}</b> {b('fixes duplicate overlapping YouTube Video controls by separating the unobstructed 16:9 stage from one clean control deck, adds user Birthday celebrations with automatic day detection + age milestones + event-specific UI theme auras & confetti + online Wikipedia history & Archive.org/YouTube celebration music streams, and adds Android NovaBgAudioService (foreground mediaPlayback service + notification controls) plus direct HTML5 audio stream handoff so YouTube music keeps playing reliably when minimized or screen locked.')}</li>
                <li>• <b>{b('App-Wide SFX/Haptics, Biometric-First App Lock, Day Celebrations, Morphisms, Playlist Arroxy, Apex Studio, MessageVault & PC Connect Hub (11.50.1025):')}</b> {b('adds biometric-first auto-prompt & lock delay preferences, seasonal day celebrations (Christmas, Quaid-e-Azam Day, Independence Day, Eid & more), liked audio music priority backups, background playback persistence across external links + auto-resume where you left off, Arroxy whole-playlist batch downloading + TikTok/Instagram/Facebook/X/Torrent support, 6 new Morphism themes + upgraded Customization Studio blur/glow/surface controls, Ludo profile dice pods with roll vibration & capture thud sound, 4 new Arcade games (Flappy Nova, Neon Breaker, Color Flood, Math Blitz), permission-powered Flashlight/Mic Meter/GPS Radar tools, dedicated Message Vault & PC Connect Hub sections, a cmd app-travel Terminal, and the Apex Power Studio with quick boosters & hacks.')}</li>
                <li>• <b>{b('N-Star Brand Icon #18, Liquid Glass Themes, Open Cinema & Torrents, Online 114-Surah Quran & PC Connect Wi-Fi Sync (11.50.1024):')}</b> {b('adds the full opaque Neon Crystal N Star Emblem as rotating emblem & launcher icon #18 (MainActivityNStar), introduces translucent Liquid Glass Dark and Liquid Glass Light themes, retires Typing Tutor to welcome Open Cinema (Archive.org public-domain & CC films with in-app playback, MP4 download, .torrent files, magnet links, and a magnet/.torrent inspector), integrates a full 114-surah online Quran Reader with English & Urdu RTL translations and Tilawat audio in Faith, adds Weak-Topic Drills + live pace timer in Exam Hall, and adds PC Connect ↔ NOVA Wi-Fi LAN backup push/pull sync in Settings.')}</li>
                <li>• <b>{b('Reliable Saved-Media Playback, Streak Guidance & App-Owned YouTube Controls (11.50.1023):')}</b> {b('normalises generic/empty media MIME types before storing or replaying IndexedDB blobs and re-types audio/video slices, guards every play() with sequence tokens and forced element unload so rapid track switches ignore stale pause/error/time events, syncs MediaSession/notification state on errors and retries errored tracks, makes Arroxy history Play resolve the saved track, redesigns Home startup with a prominent Keep Your Streak Alive header plus event-specific streak/countdown/freeze/repair/reminder guidance, and overlays app-owned NOVA YouTube player controls (seek, shuffle, prev/play-pause/next, repeat, mute/volume, stop) while disabling YouTube iframe pointer/keyboard interception.')}</li>
                <li>• <b>{b('On-Device Adaptive MP4 Muxing & Hardened YouTube Gating (11.50.1022):')}</b> {b('pairs H.264/AVC video-only + M4A/AAC audio adaptive streams and muxes them into one MP4 directly on-device (no re-encoding, 256 MB per-stream / 320 MB combined caps, saved to Downloads/NOVA or NOVA Player), with explicit fallbacks for WebM/VP9/Opus and AV1; adds self-refreshing official YouTube InnerTube client discovery (24-hour cache, only direct-URL probes adopted) and offers YouTube’s official embedded player with no-bypass guidance when streams are gated or signature-protected.')}</li>
                <li>• <b>{b('Native YouTube InnerTube Chain, /media/ Player Cache & Adaptive-Only Guard (11.50.1021):')}</b> {b('resolves YouTube streams inside the APK through a native-proxied ANDROID → IOS → ANDROID InnerTube client chain (direct URLs only, no signature decryption, explicit gating notes), exposes cached player files through the host /media/ asset registry so they import and play reliably, flags adaptive video-only/audio-only tracks, refuses to silently auto-download incomplete video, and re-types cached blobs by filename extension.')}</li>
                <li>• <b>{b('Arroxy Multi-Source In-App Video Downloader (11.50.1020):')}</b> {b('adds native CORS-free stream probing and HTML5/OpenGraph video page extraction, Piped + Invidious + Cobalt multi-schema stream resolution with selectable quality/audio streams, cross-scheme redirect following with MIME extension refinement, 1-tap Search Host reuse, and persistent Recent In-App Downloads history with instant Play Now.')}</li>
                <li>• <b>{b('Configurable Hourly Sync Controls & UI Test Stability (11.50.1019):')}</b> {b('adds configurable sync intervals (15/30/60/180 min), Wi-Fi-only control, per-source Weather/News/Wiki toggles with per-source last status and error details, honors interval + Wi-Fi preference in the Android JobScheduler service, and makes the full UI sweep deterministic by blocking external feeds during tests.')}</li>
                <li>• <b>{b('Real-Device Media & Arroxy Polish (11.50.1018):')}</b> {b('fixes mobile portrait title truncation in Offline Media Player, eliminates text bleed-through behind sticky player decks and floating mini-bars, ensures switching to Watch Video scrolls cleanly to the video stage, widens the YouTube sleep selector, adds one-tap search clearing, gives bottom-pinned Arroxy/page alerts proper mini-bar scroll clearance, and refines mobile Arroxy & playlist input layout.')}</li>
                <li>• <b>{b('YT Search, Relay & Arroxy In-App Fixes (11.50.1017):')}</b> {b('upgrades native YouTube & YT Music search to structured InnerTube JSON + Unicode/consent fallback, adds single-video HTTPS relay & Queue Next/Prev stepping, bookmark Save from search/tracks, live native Arroxy progress events, Cobalt picker support, and CORS-free direct Player saving via appassets.')}</li>
                <li>• <b>{b('Hourly Personalized Sync & YT Client Upgrade (11.50.1016):')}</b> {b('adds 60-minute automatic syncing (plus Android background JobScheduler sync for widgets) across Open-Meteo weather, world & interest headlines, and interest-matched Wikipedia articles; upgrades Media Player into a YouTube & YT Music search/video/audio client with queue & playlist tracklists, plus native direct media downloading & server presets in Arroxy.')}</li>
                <li>• <b>{b('GitHub Links, Support & Self-Updater (11.50.1015):')}</b> {b('adds creator GitHub links (NOVA repository, Wiki, Architecture docs, PC Connect, Mini Projects & editable Buy Me a Coffee / Support link) under Settings → About and Verified Links, plus remote update checking from 1149CipherX/NOVA supporting both instant Web OTA updates (with automatic rollback protection) and SHA-256-verified in-app APK downloads that launch Android’s package installer.')}</li>
                <li>• <b>{b('Study Content Pack (11.50.1014):')}</b> {b('adds 70 explained MCQs, 35 short questions, 14 long questions and unit revision points across all seven HSSC-II subjects, plus new GK briefs, capitals, timeline events, books, formulas, technique guides, memory hooks, starter cards, facts, quotes, riddles, glossary terms, ethics scenarios, cyber and psychology entries, Islam & Pakistan law topics, and study links.')}</li>
                <li>• <b>{b('Widget deep links, Exam Countdown & Today’s Plan widgets (11.50.1013):')}</b> {b('two new home-screen widgets — a 2×2 Exam Countdown showing the days left until your board exam and a 4×2 Today’s Plan showing today’s open/overdue Planner tasks and progress; every widget now taps straight to its own screen (Weather → World Desk weather, Top Headline → World Desk news, Study Streak → Review, Exam Countdown → Exam Prep, Today’s Plan → Planner) and reads a spoken summary for TalkBack.')}</li>
                <li>• <b>{b('Transparent launcher icons & more widgets (11.50.1012):')}</b> {b('every NOVA launcher icon now sits directly on your home screen with a transparent background (no solid plate); plus compact and wide Daily Brief widgets and focused Weather, Top Headline and Study Streak widgets alongside the full Daily Brief widget and quick-settings tile — all show cached data and open NOVA on Home.')}</li>
                <li>• <b>{b('Launcher icon lock & Daily Brief widget (11.50.1011):')}</b> {b('the launcher icon now stays exactly as you picked it until you turn on auto-switch (off by default), and your chosen icon takes priority over daily or event-driven changes; plus a home-screen Daily Brief widget and quick-settings tile show cached weather, the top headline and your study streak — tap either to open NOVA on Home.')}</li>
                <li>• <b>{b('Daily Brief & offline reading polish (11.50.1010):')}</b> {b('Daily Brief now shows how fresh its cached data is and cycles through multiple cached cities; saved headlines keep a short plain-text excerpt so World News → Saved reads cleanly offline; and stale refresh failures keep the cached copy with a Retry action.')}</li>
                <li>• <b>{b('Daily Brief & World Desk upgrades (11.50.1009):')}</b> {b('a cached Daily Brief on Home with weather + AQI, top headline and today in history; save headlines for offline reading under World News → Saved; switch °C / °F (auto by country); severe-weather alert pills; featured article thumbnails; and a new What’s-new changelog.')}</li>
                <li>• <b>{b('Richer live data (11.50.1008):')}</b> {b('hourly and 5-day weather forecasts with Air Quality, eight international news feeds with source filters, Wikipedia Discover today, and NOAA Kp + strongest earthquakes in Live Earth.')}</li>
                <li>• <b>{b('NOVA Emblem & Full-Screen Player:')}</b> {b('new neon NOVA logo across the app icon, boot splash, loading screen and branding, plus a rebuilt full-screen Now Playing sheet with live video, volume, A–B loop, sleep timer and Up Next queue.')}</li>
                <li>• <b>{b('NOVA Team · Built by Sami · v11.50 Reliability & Speed:')}</b> Batched IndexedDB hydration, instant Settings/Search caching, SW timeout fallback, background YouTube Audio Keepalive (MediaSession + auto-resume when minimized), and backup file overwrite controls.</li>
                <li>• <b>Academic Provenance &amp; HSSC-II Focus:</b> Complete Class 12 ICS curriculum with FBISE blueprints, SLO mastery, KaTeX math formulas, and Urdu (`اردو`) support inside Quran &amp; Islamic Studies.</li>
                <li>• <b>Backup &amp; Network Clarity:</b> Complete offline state backup (user profile, custom YT playlists, study progress, notes, attachments &amp; AES-256-GCM encryption).</li>
              </ul>
            </Accordion>

            <Accordion
              title={
                <span className="flex items-center gap-1.5">
                  <Info size={13} className="text-[var(--accent-2)]" /> {b('About NOVA')} ✦
                </span>
              }
              defaultOpen={category === 'about' || Boolean(qLc)}
            >
              <div className="space-y-1.5 text-[10.5px] leading-relaxed text-[var(--muted)]">
                <div className="mb-2 flex items-center gap-2.5 rounded-xl border border-white/10 bg-[radial-gradient(circle_at_18%_40%,color-mix(in_srgb,var(--accent)_22%,transparent),transparent_62%)] p-2.5">
                  <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-white/12 bg-[radial-gradient(circle_at_50%_40%,#16203f,#060a16_74%)] p-1.5 shadow-[0_0_22px_color-mix(in_srgb,var(--accent)_45%,transparent)]">
                    <img src={emblemUrl} alt={b('NOVA Emblem Logo')} className="h-full w-full object-contain" draggable={false} />
                  </span>
                  <span>
                    <b className="block text-[12px] text-[var(--ink)]">{b('NOVA · Glasiar')}</b>
                    <span className="block text-[9.5px] text-[var(--accent-2)]">Offline-first HSSC-II ICS study super-app</span>
                    <span className="block text-[9px]">{b('NOVA Team · Built by Sami')}</span>
                  </span>
                </div>
                <p><b className="text-[var(--ink)]">{b('NOVA ✦')}</b> — Everything you need. Nothing you don’t. <span className="font-semibold text-[var(--accent-2)]">· {b('NOVA Team')} · Built by Sami</span></p>
                <p>v11.50.1025 (pkg {(typeof __NOVA_VERSION__ === 'string' ? __NOVA_VERSION__ : '11.50.0').replace(/\.0$/, '')}) · Maintained by the {b('NOVA Team')} (Built by Sami · @1149CipherX) · Schema v{NOVA_SCHEMA_VERSION} · {MODULES.length} modules · single-file build · no {b('NOVA')} account or cloud tracking, no cookies, no analytics, no ads. Optional online features route through our centralized client to disclosed third-party providers (GitHub Releases, Open-Meteo, Wikipedia, RSS2JSON, USGS, WhereTheISS, ipify, and Cloudflare DoH). Core study content and tools run locally.</p>
                <p>Extending {b('NOVA')}? See <code className="text-[var(--accent-2)]">APP-ARCHITECTURE.md</code> and <code className="text-[var(--accent-2)]">AGENT.md</code> in the repo for the module registry, storage keys, and additive data-pack patterns.</p>
                <p>Storage: {storageBlocked() ? <span className="text-[var(--warn)]">A localStorage write failed in this session. New changes may be held in memory; older saved data may still exist on this device, so export any available backup before clearing app data.</span> : 'localStorage (nova_*) + IndexedDB (datasets, media & profile picture), stored on this device. Online providers process requests according to their own policies.'}</p>
              </div>
            </Accordion>
          </div>
        </div>
      )}

      <p className="pt-2 text-center text-[9.5px] font-semibold tracking-wider text-[var(--muted)]">{b('NOVA ✦ v11.50 · NOVA Team · Built by Sami')}</p>

      <Modal open={confirmClear} onClose={() => setConfirmClear(false)} title={b('Clear all NOVA data?')}>
        <p className="mb-3 text-[11.5px] leading-relaxed text-[var(--muted)]">This deletes every nova_* key and all stored media on this device. XP, cards, notes, results — everything. Export a backup first if there is anything you love.</p>
        <div className="flex gap-2">
          <Btn className="flex-1" onClick={() => setConfirmClear(false)}>Keep my data</Btn>
          <Btn variant="danger" className="flex-1" onClick={async () => {
            const n = clearCache();
            await wipeMedia();
            await wipeSubjectFiles();
            await wipeLifeAudioBlobs();
            await wipeIdbDatasets();
            await clearLinkedBackupHandles();
            await removeAvatar();
            runMigrations();
            const fresh = getSettings();
            applySettings(fresh); setSettingsState(fresh); setReminders([]);
            setPreRestore(null); setBackupPreview(null); setBackupStatus(null);
            setIdbInfo(await getIdbDatasetSummary());
            setStorageSafety(getStorageSafetyStatus());
            setConfirmClear(false);
            window.dispatchEvent(new CustomEvent('nova:settings'));
            window.dispatchEvent(new CustomEvent('nova:reminder'));
            window.dispatchEvent(new CustomEvent('nova:interests'));
            toast(`${n} keys cleared`, { body: 'A clean slate. Backup → restore brings it all back.' });
          }}>Yes, clear everything</Btn>
        </div>
      </Modal>
    </ModuleShell>
  );
}
