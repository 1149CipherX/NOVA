import { useState } from 'react';
import { Atom, BarChart3, BellRing, BookOpen, CalendarPlus, Code2, Globe, MoonStar, Plus, Send, ShieldCheck, Sigma, Sparkles, Trash2, TrendingUp, VolumeX, Zap } from 'lucide-react';
import { getSettings, lsGet, type ExamSeasonMode } from '@/lib/storage';
import { detectAndroidCapabilities } from '@/lib/androidBridge';
import { activateExamSeasonMode, EXAM_PHASE_LIST, sendStudyUpdateToOthers, type StudyNoticeRecipient } from '@/lib/examModes';
import { addReminder, addBatteryEventTrigger, buildReminderIcs, buildSmartPackIcs, detectBridge, firePersonalizedInterestAlert, fireSampleSmartNudge, getDailyNotificationBudgetStatus, getEventTriggers, getReminders, getUpcomingNotificationPreview, removeEventTrigger, removeReminder, saveEventTriggers, saveSmartNudgePrefs, setAllSmartNudges, simulateBatteryEvent, SMART_NUDGE_TOPICS, snoozeReminder, supportsNotificationTrigger, syncNativeReminders, type BatteryTelemetry, type BridgeKind, type EventTriggerRule, type Reminder, type SmartNudgePref } from '@/lib/reminders';
import { getUserDailyPlan, saveUserDailyPlan } from '@/lib/dailyCurator';
import { getInterestSnapshot, INTEREST_TOPICS, resetInterestProfile, setInterestPersonalization, setInterestSource, toggleMutedTopic, toggleSeededInterest, type InterestSources, type InterestTopicId } from '@/lib/interestEngine';
import { FACTS, QUOTES, SAVED_KEY } from '@/data/knowledge/dailyInspire';
import { MODULES } from '../registry';
import { dayKey, download, toast } from '@/lib/utils';
import { Accordion, Btn, Chip, Toggle } from '@/components/ui';
import { useBrand } from '@/lib/brand';
import { cn } from '@/utils/cn';

export interface SettingsNotificationsSectionProps {
  defaultOpen: boolean;
  bridge: BridgeKind;
  setBridge: (v: BridgeKind) => void;
  reminders: Reminder[];
  setReminders: (v: Reminder[]) => void;
  remTitle: string;
  setRemTitle: (v: string) => void;
  remMin: number;
  setRemMin: (v: number) => void;
  remUrg: 'soft' | 'hard' | 'emotional';
  setRemUrg: (v: 'soft' | 'hard' | 'emotional') => void;
  remModule: string;
  setRemModule: (v: string) => void;
  scheduleTest: () => Promise<void>;
  nudgePrefs: Record<string, SmartNudgePref>;
  setNudgePrefs: (v: Record<string, SmartNudgePref>) => void;
  eventTriggers: EventTriggerRule[];
  setEventTriggers: (v: EventTriggerRule[]) => void;
  batInfo: BatteryTelemetry;
  customBatPct: string;
  setCustomBatPct: (v: string) => void;
  customBatMode: 'battery_drop' | 'battery_charge';
  setCustomBatMode: (v: 'battery_drop' | 'battery_charge') => void;
  interestTick: number;
  setInterestTick: (fn: (x: number) => number) => void;
}

const TOPIC_ICONS: Record<InterestTopicId, typeof Sparkles> = {
  computing: Code2,
  physics: Atom,
  math: Sigma,
  world: Globe,
  languages: BookOpen,
  cyber: ShieldCheck,
  faith: MoonStar,
};

export function SettingsNotificationsSection({
  defaultOpen,
  bridge,
  setBridge,
  reminders,
  setReminders,
  remTitle,
  setRemTitle,
  remMin,
  setRemMin,
  remUrg,
  setRemUrg,
  remModule,
  setRemModule,
  scheduleTest,
  nudgePrefs,
  setNudgePrefs,
  eventTriggers,
  setEventTriggers,
  batInfo,
  customBatPct,
  setCustomBatPct,
  customBatMode,
  setCustomBatMode,
  interestTick,
  setInterestTick,
}: SettingsNotificationsSectionProps) {
  const b = useBrand();
  void interestTick;
  const savedIds = lsGet<string[]>(SAVED_KEY, []);
  const savedThemes = [
    ...QUOTES.filter(q => savedIds.includes(q.id)).map(q => q.theme),
    ...FACTS.filter(f => savedIds.includes(f.id)).map(f => f.topic),
  ];
  const snap = getInterestSnapshot(savedThemes);
  const [examPhase, setExamPhase] = useState<ExamSeasonMode>(() => getSettings().examSeasonMode ?? 'off');
  const [noticeTarget, setNoticeTarget] = useState<StudyNoticeRecipient>('parents');

  return (
    <Accordion
      title={
        <span className="flex items-center gap-2">
          <BellRing size={13} /> Reminder engine{' '}
          <Chip tone={bridge === 'in-app' ? 'warn' : 'ok'}>
            {bridge === 'in-app' ? 'in-app + .ics' : bridge === 'web' || bridge === 'trigger' ? (bridge === 'trigger' ? 'trigger alerts' : 'web notifications') : 'native bridge'}
          </Chip>
        </span>
      }
      defaultOpen={defaultOpen}
    >
      <div className="mb-3 rounded-lg bg-[color-mix(in_srgb,var(--warn)_10%,transparent)] p-2.5 text-[10px] leading-relaxed text-[var(--warn)]">
        <b>How notifications are delivered on this phone:</b> While {b('NOVA')} is open or running in the background, reminders arrive instantly and open the exact screen they belong to{supportsNotificationTrigger() ? ' (system notification triggers supported)' : ''}. {bridge === 'capacitor' || bridge === 'appmint' || bridge === 'android' ? `This APK arms Android’s native alarm queue — reminders and the next 7 days of smart prompts still fire after you swipe ${b('NOVA')} away, and each one opens its exact screen. Reopening ${b('NOVA')} tops the queue up; if you use a force-stop or battery cleaner that clears alarms, export a Calendar Alarm (.ics) as a backup.` : 'If Android ends the app completely, its timers stop — export a Calendar Alarm (.ics) so the phone’s own Calendar rings reliably.'}
      </div>
      <div className="mb-2 grid grid-cols-2 gap-2">
        <input value={remTitle} onChange={e => setRemTitle(e.target.value)} className="field col-span-2" placeholder="Remind me to…" aria-label="Reminder title" />
        <input type="number" min={1} value={remMin} onChange={e => setRemMin(Math.max(1, Number(e.target.value) || 1))} className="field" aria-label="Minutes from now" />
        <select value={remUrg} onChange={e => setRemUrg(e.target.value as 'soft')} className="field" aria-label="Urgency">
          <option value="soft">Soft nudge</option><option value="hard">Important</option><option value="emotional">Gentle & kind</option>
        </select>
        <select value={remModule} onChange={e => setRemModule(e.target.value)} className="field col-span-2" aria-label="Opens module">
          {MODULES.map(m => <option key={m.id} value={m.id}>Opens: {b(m.name)}</option>)}
        </select>
      </div>
      <div className="mb-2 flex gap-2">
        <Btn variant="grad" className="flex-1" onClick={() => {
          if (!remTitle.trim()) return;
          addReminder({ title: remTitle.trim(), body: '', at: new Date(Date.now() + remMin * 60000).toISOString(), urgency: remUrg, moduleId: remModule });
          setReminders(getReminders());
          toast('Reminder set', { body: `In ${remMin} min · opens ${remModule}. Kind copy, never guilt.` });
        }}><Plus size={13} /> In {remMin} min</Btn>
        <Btn variant="soft" onClick={() => void scheduleTest()}>Schedule test (+1 min)</Btn>
      </div>
      {reminders.some(r => !r.fired) && (
        <Btn small className="mb-3 w-full" onClick={() => {
          const ics = buildReminderIcs(reminders);
          download(`nova-alarms-${dayKey()}.ics`, ics, 'text/calendar');
          toast('Calendar alarm (.ics) exported', { body: b('Open the .ics file to ring via your system Calendar even when NOVA is closed.') });
        }}><CalendarPlus size={12} /> Export closed-app Calendar Alarm (.ics)</Btn>
      )}
      {'Notification' in window && Notification.permission === 'default' && !detectAndroidCapabilities().hasLocalNotifications && !detectAndroidCapabilities().isAndroidWebView && (
        <Btn small className="mb-3 w-full" onClick={() => void Notification.requestPermission().then(() => { setBridge(detectBridge()); void syncNativeReminders(); })}>Allow notifications</Btn>
      )}
      <div className="bento mb-3 p-2.5">
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-bold text-[var(--accent-2)]">Exam Lifecycle &amp; Study Notices to Others</p>
            <p className="text-[9px] text-[var(--muted)]">Switch study season phase to tune notifications &amp; send 1-tap study updates to parents or peers.</p>
          </div>
          <Chip tone={examPhase === 'off' ? 'muted' : 'accent'}>{examPhase === 'off' ? 'Off' : examPhase}</Chip>
        </div>
        <div className="mb-2 flex flex-wrap gap-1">
          <button
            type="button"
            onClick={() => { activateExamSeasonMode('off', { silent: true }); setExamPhase('off'); toast('Exam phase mode turned off'); }}
            className={cn('rounded-lg border px-2 py-1 text-[9px] font-bold', examPhase === 'off' ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}
          >
            Off
          </button>
          {EXAM_PHASE_LIST.map(p => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                activateExamSeasonMode(p.id, { syncStudyFocus: p.id === 'grinding' });
                setExamPhase(p.id);
                setReminders(getReminders());
              }}
              className={cn('rounded-lg border px-2 py-1 text-[9px] font-bold', examPhase === p.id ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}
            >
              {p.shortLabel}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <select
            aria-label="Study notice recipient"
            value={noticeTarget}
            onChange={e => setNoticeTarget(e.target.value as StudyNoticeRecipient)}
            className="field h-8 flex-1 py-0 text-[10px]"
          >
            <option value="parents">Notify: Parents / Family</option>
            <option value="friends">Notify: Friends / Peers</option>
            <option value="study-group">Notify: Study Group / Tutor</option>
          </select>
          <Btn
            small
            variant="soft"
            onClick={() => {
              void sendStudyUpdateToOthers(examPhase, noticeTarget).then(res => {
                toast(res.status === 'copied' ? 'Study status copied to clipboard' : 'Shared study update', { body: res.text.slice(0, 110) });
              });
            }}
          >
            <Send size={11} /> Notify others
          </Btn>
        </div>
      </div>

      <div className="bento mb-3 p-2.5">
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-bold text-[var(--accent-2)]">Smart Daily Notifications (Max 7/Day · Quiet Guarantee)</p>
            <p className="text-[9px] text-[var(--muted)]">One prompt at a time, spaced ≥20 min apart and capped at ≤{getDailyNotificationBudgetStatus().cap}/day ({getDailyNotificationBudgetStatus().sentToday}/{getDailyNotificationBudgetStatus().cap} used today). Each stays near your chosen time; missed prompts expire quietly instead of firing together, and streak or absence days switch to a gentler plan.</p>
          </div>
          <Chip tone={Object.values(nudgePrefs).some(p => p.enabled) ? 'ok' : 'muted'}>
            {Object.values(nudgePrefs).filter(p => p.enabled).length}/{SMART_NUDGE_TOPICS.length} on
          </Chip>
        </div>
        <div className="mb-2 flex flex-wrap gap-1.5">
          <Btn small variant="grad" onClick={() => {
            if ('Notification' in window && Notification.permission === 'default') void Promise.resolve(Notification.requestPermission()).catch(() => undefined);
            setNudgePrefs(setAllSmartNudges(true));
            toast('Smart notifications enabled', { body: 'Synced across Service Worker triggers & native bridges.' });
          }}>Enable all prompts</Btn>
          <Btn small variant="soft" onClick={() => fireSampleSmartNudge()}>Test prompt now</Btn>
          {Object.values(nudgePrefs).some(p => p.enabled) && (
            <Btn small onClick={() => {
              const ics = buildSmartPackIcs();
              download(`nova-smart-daily-${dayKey()}.ics`, ics, 'text/calendar');
              toast('Daily Calendar pack exported', { body: b('Open the .ics file so your OS Calendar rings daily even with NOVA closed.') });
            }}><CalendarPlus size={12} /> Daily .ics</Btn>
          )}
          <select
            aria-label="Daily notification limit"
            value={getUserDailyPlan().dailyNotifCap}
            onChange={e => {
              const cur = getUserDailyPlan();
              saveUserDailyPlan({ ...cur, dailyNotifCap: Number(e.target.value) || 7 });
              void syncNativeReminders();
              toast(`Notification cap set to max ${e.target.value}/day`);
            }}
            className="field h-8 px-2 py-0 text-[9.5px]"
          >
            {[3, 5, 6, 7].map(n => <option key={n} value={n}>Cap: {n}/day</option>)}
          </select>
        </div>
        {(() => {
          const preview = getUpcomingNotificationPreview(2).slice(0, 4);
          if (!preview.length) return null;
          return (
            <div className="mb-2 rounded-lg border border-white/10 bg-white/[.02] p-2">
              <p className="micro mb-1 text-[var(--accent-2)]">Next spaced queue (never shoots at once)</p>
              <div className="space-y-1">
                {preview.map(item => (
                  <div key={item.id} className="flex items-center justify-between gap-2 text-[9px]">
                    <span className="truncate font-semibold text-[var(--ink)]">{item.title}</span>
                    <span className="shrink-0 whitespace-nowrap tabular text-[var(--muted)]">
                      {new Date(item.atMs).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} · {item.reason}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          );
        })()}
        <div className="max-h-56 space-y-1.5 overflow-y-auto pr-1">
          {SMART_NUDGE_TOPICS.map(topic => {
            const pref = nudgePrefs[topic.id] ?? { enabled: false, time: topic.defaultTime };
            return (
              <div key={topic.id} className="flex items-center justify-between gap-2 rounded-lg border border-white/[.06] bg-white/[.02] px-2 py-1.5">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[10.5px] font-semibold">{b(topic.label)}</p>
                  <p className="truncate text-[8.5px] text-[var(--muted)]">{b(topic.bodies[0])}</p>
                </div>
                <input
                  type="time"
                  value={pref.time}
                  aria-label={`${b(topic.label)} time`}
                  onChange={e => {
                    const next = { ...nudgePrefs, [topic.id]: { ...pref, time: e.target.value || topic.defaultTime } };
                    setNudgePrefs(next);
                    saveSmartNudgePrefs(next);
                  }}
                  className="field h-7 w-20 px-1.5 py-0 text-[9.5px]"
                />
                <Toggle
                  checked={pref.enabled}
                  label={`Toggle ${b(topic.label)}`}
                  onChange={v => {
                    if (v && 'Notification' in window && Notification.permission === 'default') void Promise.resolve(Notification.requestPermission()).catch(() => undefined);
                    const next = { ...nudgePrefs, [topic.id]: { ...pref, enabled: v } };
                    setNudgePrefs(next);
                    saveSmartNudgePrefs(next);
                  }}
                />
              </div>
            );
          })}
        </div>
      </div>

      <div className="bento mb-2.5 space-y-2 p-2.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="flex items-center gap-1 text-[11px] font-bold text-[var(--accent-2)]"><BarChart3 size={12} /> What We Learned · Your Interests</p>
            <p className="text-[9px] text-[var(--muted)]">We tailor notifications, Quotes &amp; Facts from what you save, copy &amp; study (100% local).</p>
          </div>
          <Toggle
            checked={snap.profile.enabled}
            label="Personalize from saved, copied and explored activity"
            onChange={v => {
              setInterestPersonalization(v);
              setInterestTick(x => x + 1);
            }}
          />
        </div>
        <div className="flex flex-wrap gap-1">
          {INTEREST_TOPICS.map(t => {
            const Icon = TOPIC_ICONS[t.id];
            const active = snap.profile.seeded.includes(t.id);
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => { toggleSeededInterest(t.id); setInterestTick(x => x + 1); }}
                className={cn('flex items-center gap-1 rounded-lg border px-2 py-1 text-[9px] font-semibold', active ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}
              >
                <Icon size={10} /> {t.label}
              </button>
            );
          })}
        </div>
        {snap.ranked.some(r => r.score > 0) && (
          <div className="space-y-1 pt-1">
            <p className="text-[8.5px] font-semibold text-[var(--accent-2)]">{snap.evolutionSummary}</p>
            {snap.ranked.filter(r => r.score > 0).slice(0, 4).map(r => (
              <div key={r.id} className="space-y-0.5">
                <div className="flex items-center justify-between text-[9px]">
                  <span className="font-semibold">
                    {r.label}
                    {r.trend === 'rising' ? ' ↑' : r.trend === 'cooling' ? ' ↓' : ''}
                  </span>
                  <span className="text-[var(--muted)] tabular">{r.pct}%</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div className="grad h-full rounded-full" style={{ width: `${Math.max(6, r.pct)}%` }} />
                </div>
              </div>
            ))}
          </div>
        )}
        <div className="flex flex-wrap gap-1 pt-0.5">
          {([
            ['savesAndCopies', 'Saves & Copies'],
            ['dwellUsage', 'Time History'],
            ['formulaFavs', 'Pinned Formulas'],
          ] as [keyof InterestSources, string][]).map(([srcKey, srcLabel]) => {
            const on = snap.profile.sources?.[srcKey] ?? true;
            return (
              <button
                key={srcKey}
                type="button"
                onClick={() => { setInterestSource(srcKey, !on); setInterestTick(x => x + 1); }}
                className={cn(
                  'rounded-lg border px-2 py-0.5 text-[8.5px] font-semibold',
                  on ? 'border-[var(--accent-2)]/50 bg-[var(--accent-2)]/10 text-[var(--accent-2)]' : 'border-white/10 text-[var(--muted)]',
                )}
              >
                {on ? '✓ ' : ''}{srcLabel}
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center gap-1">
          <span className="flex items-center gap-1 text-[8.5px] font-semibold text-[var(--muted)]"><VolumeX size={10} /> Mute topic:</span>
          {INTEREST_TOPICS.map(t => {
            const muted = (snap.profile.mutedTopics ?? []).includes(t.id);
            return (
              <button
                key={`mute-${t.id}`}
                type="button"
                onClick={() => { toggleMutedTopic(t.id); setInterestTick(x => x + 1); }}
                className={cn(
                  'rounded-md border px-1.5 py-0.5 text-[8px] font-semibold',
                  muted ? 'border-[var(--bad)]/50 bg-[var(--bad)]/15 text-[var(--bad)] line-through' : 'border-white/10 text-[var(--muted)]',
                )}
              >
                {t.label}
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Btn small variant="soft" onClick={() => {
            const n = firePersonalizedInterestAlert();
            toast(`Sent for: ${n.topicLabel}`, { body: n.title });
          }}>
            <TrendingUp size={11} /> Send Personalized Alert
          </Btn>
          <Btn small variant="ghost" onClick={() => { resetInterestProfile(); setInterestTick(x => x + 1); toast('Interest profile cleared'); }}>
            Reset Learned
          </Btn>
        </div>
      </div>

      <div className="bento mb-2.5 p-2.5">
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1.5">
          <span className="flex items-center gap-1 text-[10.5px] font-bold text-[var(--accent-2)]">
            <Zap size={12} /> Event-Triggered Notifications
          </span>
          <div className="flex items-center gap-1">
            <Chip tone={batInfo.supported ? 'ok' : 'muted'}>
              {batInfo.supported && batInfo.levelPct !== null ? `Battery ${batInfo.levelPct}%${batInfo.charging ? ' ⚡' : ''}` : 'Battery API auto-ready'}
            </Chip>
            <button
              type="button"
              onClick={() => {
                const fired = simulateBatteryEvent(26, false);
                setEventTriggers(getEventTriggers());
                toast(`Simulated 26% battery event (${fired.length} fired)`);
              }}
              className="rounded-lg border border-white/10 bg-white/[.05] px-2 py-0.5 text-[9px] font-semibold hover:bg-white/10"
            >
              Test 26% Event
            </button>
          </div>
        </div>
        <p className="mb-2 text-[9px] text-[var(--muted)]">
          Fires alerts automatically on device events (e.g., battery drops to 26%, charger connected, back online, or localStorage ≥ 80%).
        </p>
        <div className="space-y-1.5">
          {eventTriggers.map(rule => (
            <div key={rule.id} className="flex items-center justify-between gap-2 rounded-lg border border-white/[.06] bg-white/[.02] px-2 py-1.5">
              <div className="min-w-0 flex-1">
                <p className="truncate text-[10.5px] font-semibold">{rule.label}{rule.threshold !== undefined ? ` (${rule.threshold}%)` : ''}</p>
                <p className="truncate text-[8.5px] text-[var(--muted)]">{rule.title} — {rule.body}</p>
              </div>
              <Toggle
                checked={rule.enabled}
                label={`Toggle ${rule.label}`}
                onChange={v => {
                  if (v && 'Notification' in window && Notification.permission === 'default') void Promise.resolve(Notification.requestPermission()).catch(() => undefined);
                  const next = eventTriggers.map(x => x.id === rule.id ? { ...x, enabled: v } : x);
                  setEventTriggers(next);
                  saveEventTriggers(next);
                }}
              />
              {!['ev-bat-26', 'ev-bat-90', 'ev-storage-80', 'ev-net-online'].includes(rule.id) && (
                <button
                  type="button"
                  aria-label={`Remove ${rule.label}`}
                  onClick={() => setEventTriggers(removeEventTrigger(rule.id))}
                  className="grid h-7 w-7 shrink-0 place-items-center text-[var(--muted)] hover:text-[var(--bad)]"
                >
                  <Trash2 size={11} />
                </button>
              )}
            </div>
          ))}
        </div>
        <div className="mt-2 flex items-center gap-1.5">
          <select
            value={customBatMode}
            aria-label="Battery event type"
            onChange={e => setCustomBatMode(e.target.value as 'battery_drop' | 'battery_charge')}
            className="field h-8 text-[10px]"
          >
            <option value="battery_drop">Drops to %</option>
            <option value="battery_charge">Charges to %</option>
          </select>
          <input
            type="number"
            min={1}
            max={100}
            value={customBatPct}
            aria-label="Custom battery threshold percentage"
            onChange={e => setCustomBatPct(e.target.value)}
            className="field h-8 w-16 text-center text-[10px]"
          />
          <Btn
            small
            variant="soft"
            onClick={() => {
              const n = Number(customBatPct);
              if (!Number.isFinite(n) || n < 1 || n > 100) return toast('Enter a battery % between 1 and 100');
              setEventTriggers(addBatteryEventTrigger(n, customBatMode));
              toast(`Added ${Math.round(n)}% battery trigger`);
            }}
          >
            <Plus size={11} /> Add % Rule
          </Btn>
        </div>
      </div>

      {reminders.length === 0 ? <p className="text-[10px] text-[var(--muted)]">No reminders yet.</p> : reminders.slice().reverse().map(r => (
        <div key={r.id} className="bento bento-row mb-1.5">
          <div className="min-w-0 flex-1">
            <p className="truncate text-[11px] font-semibold">{r.title}</p>
            <p className="text-[9px] text-[var(--muted)]">{new Date(r.at).toLocaleString()} · {r.moduleId} {r.fired ? '· fired ✓' : ''}</p>
          </div>
          <Chip tone={r.fired ? 'ok' : 'accent'}>{r.fired ? 'done' : r.urgency}</Chip>
          {!r.fired && (
            <button
              type="button"
              onClick={() => {
                download(`nova-alarm-${r.id.slice(0, 6)}.ics`, buildReminderIcs([r]), 'text/calendar');
                toast('Saved alarm .ics', { body: 'Open it to add a closed-app OS calendar alarm.' });
              }}
              aria-label={`Export calendar alarm for ${r.title}`}
              className="grid h-9 w-8 place-items-center text-[var(--accent-2)]"
            >
              <CalendarPlus size={12} />
            </button>
          )}
          {r.fired && <button onClick={() => { const next = snoozeReminder(r.id, 10); setReminders(getReminders()); if (next) toast('Snoozed · 10 minutes', { body: next.title }); }} aria-label={`Snooze ${r.title} for 10 minutes`} className="min-h-9 rounded-lg px-2 text-[9px] font-bold text-[var(--accent-2)]">Snooze 10m</button>}
          <button onClick={() => { removeReminder(r.id); setReminders(getReminders()); }} aria-label="Delete reminder" className="grid h-9 w-8 place-items-center text-[var(--muted)]"><Trash2 size={12} /></button>
        </div>
      ))}
    </Accordion>
  );
}
