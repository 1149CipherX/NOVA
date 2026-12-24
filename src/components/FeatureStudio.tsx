import { Bell, BellRing, CheckCircle2, Flame, LayoutGrid, Lock, ShieldCheck, Sparkles, Target, TrendingUp, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  FEATURE_CATALOG,
  FEATURES_CHANGED_EVENT,
  currentLevel,
  getSelectedFeatureIds,
  isFeatureUnlocked,
  nextFeatureUnlock,
  setFeatureSelected,
} from '@/lib/featureUnlock';
import { getTotalXp, levelProgress, todayXp, xpToNext } from '@/lib/xp';
import { getStreakBreakCountdown, previewProactiveStreakGuard } from '@/lib/novaEngine';
import { enableProactiveRetentionAlerts, syncNativeReminders } from '@/lib/reminders';
import { useBrand } from '@/lib/brand';
import { toast } from '@/lib/utils';
import { cn } from '@/utils/cn';

/** Re-renders when XP, settings or feature selections change. */
export function useFeatureTick(): number {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const bump = () => setTick(t => t + 1);
    window.addEventListener('nova:xp', bump);
    window.addEventListener('nova:settings', bump);
    window.addEventListener(FEATURES_CHANGED_EVENT, bump);
    return () => {
      window.removeEventListener('nova:xp', bump);
      window.removeEventListener('nova:settings', bump);
      window.removeEventListener(FEATURES_CHANGED_EVENT, bump);
    };
  }, []);
  return tick;
}

function notificationPermission(): 'granted' | 'denied' | 'default' | 'unsupported' {
  try {
    if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
    return Notification.permission;
  } catch { return 'unsupported'; }
}

/**
 * User-selectable feature packs with level-gated unlocks. Used in onboarding
 * (step 3) and on Home so people can pick every feature they want while seeing
 * what unlocks next as they earn XP.
 */
export function FeatureStudio({
  compact = false,
  showHeader = true,
}: {
  compact?: boolean;
  showHeader?: boolean;
}) {
  const b = useBrand();
  useFeatureTick();
  const level = currentLevel();
  const totalXp = getTotalXp();
  const selected = new Set(getSelectedFeatureIds());
  const next = nextFeatureUnlock(level);
  const pct = Math.max(0, Math.min(100, Math.round(levelProgress(totalXp) * 100)));
  const unlockedCount = FEATURE_CATALOG.filter(f => f.minLevel <= level).length;
  const activeCount = FEATURE_CATALOG.filter(f => f.minLevel <= level && selected.has(f.id)).length;

  const toggle = (id: string) => {
    const on = !selected.has(id);
    const res = setFeatureSelected(id, on);
    if (!res.ok && res.reason === 'locked') {
      const spec = FEATURE_CATALOG.find(f => f.id === id);
      toast(`Unlocks at Level ${spec?.minLevel ?? 2}`, { body: 'Earn XP in any quiz, drill or review round to level up.', mascot: 'determined' });
    }
  };

  return (
    <div data-testid="feature-studio" className={compact ? 'space-y-2' : 'space-y-2.5'}>
      {showHeader && (
        <div>
          <p className="text-[11px] font-bold text-[var(--accent-2)]">Choose your features</p>
          <p className="text-[9px] leading-snug text-[var(--muted)]">
            {b('Pick everything you want on Home. New features unlock automatically as you earn XP and level up.')}
          </p>
        </div>
      )}
      <div className="rounded-xl border border-white/10 bg-white/[.03] p-2">
        <div className="flex items-center justify-between gap-2 text-[9.5px]">
          <span className="flex items-center gap-1 font-bold text-[var(--ink)]">
            <TrendingUp size={11} className="text-[var(--accent-2)]" /> Level {level}
            <span className="font-normal text-[var(--muted)]">· {activeCount}/{unlockedCount} features active</span>
          </span>
          <span className="shrink-0 text-[8.5px] text-[var(--muted)]">{xpToNext(totalXp)} XP to Lv {level + 1}</span>
        </div>
        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10">
          <div className="grad h-full rounded-full transition-all" style={{ width: `${pct}%` }} />
        </div>
        {next && (
          <p className="mt-1 text-[8.5px] leading-snug text-[var(--muted)]" data-testid="next-feature-unlock">
            Next unlock: <b className="text-[var(--ink)]">{b(next.spec.label)}</b> at Level {next.spec.minLevel} ({next.levelsAway} level{next.levelsAway === 1 ? '' : 's'} to go)
          </p>
        )}
      </div>
      <div className={cn('grid gap-1.5', compact ? 'grid-cols-2' : 'grid-cols-1 sm:grid-cols-2')}>
        {FEATURE_CATALOG.map(f => {
          const unlocked = isFeatureUnlocked(f.id, level);
          const on = selected.has(f.id) && unlocked;
          return (
            <button
              key={f.id}
              type="button"
              data-testid={`feature-toggle-${f.id}`}
              aria-pressed={on}
              aria-disabled={!unlocked}
              onClick={() => toggle(f.id)}
              className={cn(
                'flex min-h-11 items-start gap-2 rounded-xl border p-2 text-left transition',
                on
                  ? 'border-[var(--accent)]/70 bg-[color-mix(in_srgb,var(--accent)_12%,transparent)]'
                  : 'border-white/10 bg-white/[.02]',
                !unlocked && 'opacity-70',
              )}
            >
              <span className={cn(
                'mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md',
                on ? 'grad text-white' : 'border border-white/15 text-[var(--muted)]',
              )}>
                {!unlocked ? <Lock size={10} /> : on ? <CheckCircle2 size={12} /> : <Sparkles size={10} />}
              </span>
              <span className="min-w-0">
                <span className="block text-[10px] font-bold leading-snug text-[var(--ink)]">
                  {b(f.label)}
                  {!unlocked && <span className="ml-1 rounded bg-white/10 px-1 py-0.5 text-[8px] font-semibold text-[var(--muted)]">Lv {f.minLevel}</span>}
                </span>
                {!compact && <span className="mt-0.5 block text-[8.5px] leading-snug text-[var(--muted)]">{b(f.desc)}</span>}
                {unlocked && !compact && <span className="mt-0.5 block text-[8px] font-semibold text-[var(--accent-2)]">{on ? 'On Home' : 'Tap to add'}</span>}
                {!unlocked && !compact && <span className="mt-0.5 block text-[8px] font-semibold text-[var(--muted)]">Earn XP to unlock at Level {f.minLevel}</span>}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Home retention prompts: enable notifications, add home-screen widgets, keep a
 * regular rhythm, and protect the streak (with the XP-extends-streak rule).
 */
export function RetentionPrompts({
  onNavigate,
}: {
  onNavigate: (id: string, target?: string) => void;
}) {
  const b = useBrand();
  useFeatureTick();
  const [permission, setPermission] = useState(notificationPermission);
  const [guideOpen, setGuideOpen] = useState(false);
  const [arming, setArming] = useState(false);
  const guard = (() => { try { return previewProactiveStreakGuard(); } catch { return null; } })();
  const streak = guard?.streak ?? 0;
  const countdown = getStreakBreakCountdown();
  const xpToday = todayXp();

  useEffect(() => {
    const sync = () => setPermission(notificationPermission());
    window.addEventListener('focus', sync);
    window.addEventListener('nova:settings', sync);
    return () => {
      window.removeEventListener('focus', sync);
      window.removeEventListener('nova:settings', sync);
    };
  }, []);

  const enableNotifications = async () => {
    setArming(true);
    try {
      if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
        try { await Notification.requestPermission(); } catch { /* WebView bridge */ }
      }
      enableProactiveRetentionAlerts();
      try { await syncNativeReminders(); } catch { /* optional */ }
      setPermission(notificationPermission());
      toast('Daily reminders armed', {
        body: 'Streak protection, discovery missions and study nudges now follow your best window.',
        urgency: 'soft',
        mascot: 'determined',
      });
    } finally {
      setArming(false);
    }
  };

  return (
    <div
      className="bento anim-rise mb-3 overflow-hidden border-[var(--accent)]/40 p-0"
      data-testid="retention-prompts"
      data-streak-state={xpToday > 0 ? 'secured' : streak > 0 ? 'at-risk' : 'day-one'}
      data-notifications={permission}
    >
      <div className="border-b border-white/10 bg-[linear-gradient(120deg,color-mix(in_srgb,var(--accent)_24%,transparent),color-mix(in_srgb,var(--warn)_16%,transparent)_55%,transparent)] px-3 pb-2.5 pt-3">
        <div className="flex items-start gap-2.5">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[var(--warn)]/40 bg-[color-mix(in_srgb,var(--warn)_14%,transparent)] text-[var(--warn)]">
            <Flame size={20} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="micro text-[var(--accent-2)]">Home startup · retention check-in</p>
            <h2 className="text-[15px] font-extrabold leading-tight tracking-tight text-[var(--ink)]">Keep Your Streak Alive</h2>
            <p className="mt-0.5 text-[10.5px] font-semibold leading-snug text-[var(--ink)]">Earning any XP today extends your streak</p>
          </div>
          <span className="shrink-0 rounded-full border border-white/15 bg-black/20 px-2 py-1 text-[9px] font-bold tabular text-[var(--ink)]">
            {streak > 0 ? `${streak}-day streak` : 'Day 0'}
          </span>
        </div>

        <div className="mt-2.5 rounded-xl border border-white/10 bg-black/20 p-2.5" data-testid="retention-event-guidance">
          <p className="text-[11px] font-bold leading-snug text-[var(--ink)]">
            {xpToday > 0
              ? `${streak}-day streak locked in for today`
              : streak > 0
                ? `Your ${streak}-day streak is at risk — ${countdown.label}`
                : `Start Day 1 today — ${countdown.label}`}
          </p>
          <p className="mt-0.5 text-[9.5px] leading-snug text-[var(--muted)]">
            {xpToday > 0
              ? 'Today’s XP is already banked. A short review keeps momentum high for tomorrow.'
              : streak > 0
                ? 'Clear one quick quiz, review or drill to bank XP before the day rolls over — a Streak Freeze can cover a missed day, repair tokens bring a broken streak back.'
                : `Earn any XP today (about 2 minutes) to begin your chain. Freezes ready: ${guard?.freezesRemaining ?? 0}/${guard?.freezesMax ?? 3} · Repair tokens: ${guard?.repairTokens ?? 0}/${guard?.repairTokensMax ?? 2}.`}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <span className="rounded-md border border-white/10 bg-white/[.04] px-2 py-0.5 text-[8.5px] font-bold text-[var(--muted)]">⏳ {countdown.label}</span>
            <span className="rounded-md border border-white/10 bg-white/[.04] px-2 py-0.5 text-[8.5px] font-bold text-[var(--muted)]">🧊 Freezes {guard?.freezesRemaining ?? 0}/{guard?.freezesMax ?? 3}</span>
            <span className="rounded-md border border-white/10 bg-white/[.04] px-2 py-0.5 text-[8.5px] font-bold text-[var(--muted)]">🛠 Repair tokens {guard?.repairTokens ?? 0}/{guard?.repairTokensMax ?? 2}</span>
            <span className={cn(
              'rounded-md border px-2 py-0.5 text-[8.5px] font-bold',
              permission === 'granted'
                ? 'border-[var(--ok)]/35 bg-[color-mix(in_srgb,var(--ok)_10%,transparent)] text-[var(--ok)]'
                : 'border-[var(--warn)]/35 bg-[color-mix(in_srgb,var(--warn)_10%,transparent)] text-[var(--warn)]',
            )}>
              {permission === 'granted' ? '🔔 Reminders armed' : permission === 'denied' ? '🔕 Notifications blocked in device settings' : '🔔 Reminders off — arm them below'}
            </span>
          </div>
        </div>
      </div>

      <div className="grid gap-2 p-3 sm:grid-cols-2">
        {/* Notifications */}
        <div className="rounded-xl border border-white/10 bg-white/[.03] p-2.5" data-testid="enable-notifications-prompt">
          <p className="flex items-center gap-1 text-[10px] font-bold text-[var(--ink)]">
            <Bell size={11} className="text-[var(--accent-2)]" /> Daily reminders &amp; streak alerts
          </p>
          <p className="mt-0.5 text-[8.5px] leading-snug text-[var(--muted)]">
            {permission === 'granted'
              ? 'Notifications are allowed. NOVA will nudge you at your best study window.'
              : permission === 'denied'
                ? 'Notifications are blocked in device settings — enable them for NOVA to receive alerts.'
                : 'Get gentle nudges to study, protect your streak and unlock new features.'}
          </p>
          <button
            type="button"
            disabled={arming || permission === 'granted'}
            onClick={() => void enableNotifications()}
            className={cn(
              'mt-2 inline-flex min-h-8 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[9.5px] font-bold',
              permission === 'granted' ? 'border border-[var(--ok)]/40 bg-[var(--ok)]/10 text-[var(--ok)]' : 'grad text-white',
            )}
          >
            {permission === 'granted' ? <CheckCircle2 size={11} /> : <BellRing size={11} />}
            {permission === 'granted' ? 'Reminders ready' : arming ? 'Arming…' : 'Enable notifications'}
          </button>
        </div>

        {/* Widgets */}
        <div className="rounded-xl border border-white/10 bg-white/[.03] p-2.5" data-testid="widget-guide-toggle">
          <p className="flex items-center gap-1 text-[10px] font-bold text-[var(--ink)]">
            <LayoutGrid size={11} className="text-[var(--accent-2)]" /> Add widgets to your home screen
          </p>
          <p className="mt-0.5 text-[8.5px] leading-snug text-[var(--muted)]">
            Streak countdown, Media Player, Tools, Motivation, Daily Brief &amp; more — each opens NOVA straight on that feature.
          </p>
          <button
            type="button"
            onClick={() => setGuideOpen(v => !v)}
            aria-expanded={guideOpen}
            className="mt-2 inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-white/15 px-2.5 py-1.5 text-[9.5px] font-bold text-[var(--accent-2)]"
          >
            {guideOpen ? <X size={11} /> : <LayoutGrid size={11} />} {guideOpen ? 'Hide widget guide' : 'How to add widgets'}
          </button>
        </div>
      </div>

      {guideOpen && (
        <div className="mx-3 mb-3 rounded-xl border border-[var(--accent)]/35 bg-[color-mix(in_srgb,var(--accent)_8%,transparent)] p-2.5 text-[9px] leading-snug" data-testid="widget-guide-panel">
          <p className="font-bold text-[var(--ink)]">1 · Long-press an empty spot on your Android home screen</p>
          <p className="text-[var(--muted)]">2 · Tap <b>Widgets</b> → find <b>{b('NOVA')}</b> → drag any widget you like.</p>
          <p className="mt-1.5 text-[var(--muted)]">
            <b className="text-[var(--ink)]">11 widgets + Quick Settings tile:</b> Daily Brief (4×2), Compact Brief (2×2), Wide Brief (4×1),
            Weather (2×2), Top Headline (4×1), Study Streak with countdown (2×2), Exam Countdown (2×2), Today&apos;s Plan (4×2),
            Media Player (4×2), Tools (4×2) and Daily Motivation (4×2).
          </p>
          <p className="mt-1 text-[var(--muted)]">Tip: resize freely — they refresh automatically whenever your data changes.</p>
        </div>
      )}

      <div className="grid gap-2 px-3 pb-3 sm:grid-cols-2">
        {/* Regular use */}
        <div className="rounded-xl border border-white/10 bg-white/[.03] p-2.5" data-testid="regular-use-prompt">
          <p className="flex items-center gap-1 text-[10px] font-bold text-[var(--ink)]">
            <Target size={11} className="text-[var(--accent-2)]" /> Use NOVA daily
          </p>
          <p className="mt-0.5 text-[8.5px] leading-snug text-[var(--muted)]">
            2 minutes a day is enough: one quiz, drill or review round earns XP, extends your streak and levels up new features.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('quickquiz')}
            className="grad mt-2 inline-flex min-h-8 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[9.5px] font-bold text-white"
          >
            <Sparkles size={11} /> Start a 1-minute round
          </button>
        </div>

        {/* Protect streak */}
        <div className="rounded-xl border border-white/10 bg-white/[.03] p-2.5" data-testid="protect-streak-prompt">
          <p className="flex items-center gap-1 text-[10px] font-bold text-[var(--ink)]">
            <ShieldCheck size={11} className="text-[var(--accent-2)]" /> Protect your streak
          </p>
          <p className="mt-0.5 text-[8.5px] leading-snug text-[var(--muted)]">
            {streak > 0
              ? xpToday > 0
                ? `${streak}-day streak locked in today · resets in ${countdown.label.replace(' left today', '')}. Freezes: ${guard?.freezesRemaining ?? 0}/${guard?.freezesMax ?? 3} · Repair tokens: ${guard?.repairTokens ?? 0}/${guard?.repairTokensMax ?? 2}.`
                : `${countdown.label} to earn XP and extend your ${streak}-day streak. Freezes ready: ${guard?.freezesRemaining ?? 0}/${guard?.freezesMax ?? 3} · Repair tokens: ${guard?.repairTokens ?? 0}/${guard?.repairTokensMax ?? 2}.`
              : `Earn XP today to start Day 1 — ${countdown.label}. Streak freezes (${guard?.freezesRemaining ?? 0}/${guard?.freezesMax ?? 3}) can protect missed days later.`}
          </p>
          <button
            type="button"
            onClick={() => onNavigate(streak > 0 && xpToday === 0 ? 'review' : 'dailyquest')}
            className="mt-2 inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-[var(--warn)]/50 bg-[color-mix(in_srgb,var(--warn)_10%,transparent)] px-2.5 py-1.5 text-[9.5px] font-bold text-[var(--warn)]"
          >
            <ShieldCheck size={11} /> {streak > 0 && xpToday === 0 ? 'Protect streak now' : 'Open daily quest'}
          </button>
        </div>
      </div>
    </div>
  );
}
