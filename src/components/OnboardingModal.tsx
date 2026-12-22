import { ArrowLeft, ArrowRight, Atom, BookOpen, CalendarClock, Camera, CheckCircle2, Code2, Download, Globe, Lock, MoonStar, Palette, ShieldCheck, Sigma, Sparkles, Target, User, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { applySettings, getSettings, importSecureBackup, inspectBackup, lsSet, readBackupFileSafe, saveSettings, THEMES, type BackupInspection, type ContentMode } from '@/lib/storage';
import { DEFAULT_USER_PLAN, FUN_FOCUS_OPTIONS, LEARNING_FOCUS_OPTIONS, saveUserDailyPlan, type FunFocusId, type LearningFocusId, type UserDailyPlan } from '@/lib/dailyCurator';
import { enableProactiveRetentionAlerts } from '@/lib/reminders';
import { SUBJECTS } from '@/data/subjects/study';
import { getInterestProfile, INTEREST_TOPICS, setInterestPersonalization, setStartingInterests, toggleSeededInterest, type InterestTopicId } from '@/lib/interestEngine';
import { emitMascotEvent, type MascotEmotion } from '@/lib/mascotEngine';
import { saveAvatarFromFile, useAvatarUrl } from '@/lib/profile';
import { Btn, Slider, Toggle, useLocalState } from '@/components/ui';
import { cn } from '@/utils/cn';
import { toast } from '@/lib/utils';
import { NovaMascot } from '@/components/NovaMascot';
import { FeatureStudio } from '@/components/FeatureStudio';
import { useBrand } from '@/lib/brand';

const INTRO_SLIDES: { id: string; emotion: MascotEmotion; title: string; copy: string }[] = [
  {
    id: 'offline',
    emotion: 'affectionate',
    title: 'Meet NOVA · Offline & Adaptive',
    copy: 'Learns when you study, how much battery you have, and adapts your schedule with zero cloud tracking.',
  },
  {
    id: 'streak',
    emotion: 'determined',
    title: 'Earning XP Extends Your Streak',
    copy: 'Any XP today keeps your streak alive. 3 weekly Streak Freezes + Repair Tokens protect missed days — we remind you before it breaks.',
  },
  {
    id: 'widgets',
    emotion: 'cool',
    title: 'Reminders, Widgets & Daily Rhythm',
    copy: 'Turn on notifications and add widgets — Study Streak countdown, Media Player, Tools & Motivation — each opens NOVA right where you left off.',
  },
  {
    id: 'privacy',
    emotion: 'proud',
    title: 'Your Device, Your Backups',
    copy: 'Export encrypted AES-256 backups (profile, themes, PDFs, notes & interests) or restore one right here.',
  },
];

const QUICK_THEMES = ['nebula', 'obsidian', 'crimson', 'daylight', 'mint', 'lavender'];
const TOPIC_ICONS: Record<InterestTopicId, typeof Sparkles> = {
  computing: Code2,
  physics: Atom,
  math: Sigma,
  world: Globe,
  languages: BookOpen,
  cyber: ShieldCheck,
  faith: MoonStar,
};

export function OnboardingCard({
  onDone,
  onNavigate,
}: {
  onDone: () => void;
  onNavigate: (id: string, target?: string) => void;
}) {
  const b = useBrand();
  const [settings, setSettings] = useState(getSettings);
  const [name, setName] = useState(() => (settings.name === 'Student' ? '' : settings.name));
  const [bio, setBio] = useState(settings.bio || 'HSSC-II · FBISE ICS');
  const [examDate, setExamDate] = useState(settings.examDate || '2027-05-15');
  const [goalMin, setGoalMin] = useLocalState('nova_study_goal_minutes', 60);
  const [planDraft, setPlanDraft] = useState<UserDailyPlan>(() => ({ ...DEFAULT_USER_PLAN }));
  const [interestProf, setInterestProf] = useState(getInterestProfile);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [introSlide, setIntroSlide] = useState(0);
  const [hasExistingProfile, setHasExistingProfile] = useState(false);
  const [importPass, setImportPass] = useState('');
  const [importRaw, setImportRaw] = useState<string | null>(null);
  const [importInfo, setImportInfo] = useState<BackupInspection | null>(null);
  const [importErr, setImportErr] = useState<string | null>(null);
  const avatarUrl = useAvatarUrl();
  const cardRef = useRef<HTMLElement>(null);
  const initialStepRef = useRef(true);

  // Bring each new wizard step back under the fixed header so the user never lands mid-form.
  useEffect(() => {
    if (initialStepRef.current) { initialStepRef.current = false; return; }
    const el = cardRef.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 152;
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  }, [step]);

  const handleBackupPick = async (file?: File) => {
    if (!file) return;
    setImportErr(null);
    const read = await readBackupFileSafe(file);
    if (!read.ok) {
      setImportErr(read.error);
      setImportRaw(null);
      setImportInfo(null);
      toast('Backup rejected', { body: read.error, urgency: 'hard', mascot: 'dizzy' });
      return;
    }
    setImportRaw(read.text);
    const info = await inspectBackup(read.text, importPass);
    setImportInfo(info);
    if (!info.ok) setImportErr(info.error ?? 'Check passphrase or backup format.');
  };

  const recheckWithPassphrase = async () => {
    if (!importRaw) return;
    setImportErr(null);
    const info = await inspectBackup(importRaw, importPass);
    setImportInfo(info);
    if (!info.ok) setImportErr(info.error ?? 'Wrong passphrase or tampered backup.');
  };

  const finishImport = async () => {
    if (!importRaw) return;
    const res = await importSecureBackup(importRaw, importPass);
    if (!res.ok) {
      const msg = res.error ?? 'Unable to restore backup.';
      setImportErr(msg);
      toast('Restore failed', { body: msg, urgency: 'hard', mascot: 'dizzy' });
      return;
    }
    applySettings(getSettings());
    lsSet('nova_onboarding_done', true);
    window.dispatchEvent(new CustomEvent('nova:settings'));
    window.dispatchEvent(new CustomEvent('nova:interests'));
    window.dispatchEvent(new CustomEvent('nova:xp'));
    const owner = res.ownerName || getSettings().name || 'Student';
    toast(`Welcome back, ${owner}!`, { body: `Restored ${res.restored} items cleanly.`, mascot: 'affectionate' });
    emitMascotEvent('affectionate', `Restored ${owner}'s profile & progress cleanly!`, 'home');
    onDone();
  };

  const pickPic = async (file?: File) => {
    if (!file) return;
    const ok = await saveAvatarFromFile(file);
    toast(ok ? 'Profile photo saved on device' : 'Could not read image', { mascot: ok ? 'love' : 'confused' });
  };

  const finish = (openAfter?: [string, string?]) => {
    const cleanName = name.trim() || 'Student';
    saveSettings({
      ...getSettings(),
      name: cleanName,
      bio: bio.trim() || 'HSSC-II · FBISE ICS',
      examDate: /^\d{4}-\d{2}-\d{2}$/.test(examDate) ? examDate : '2027-05-15',
    });
    saveUserDailyPlan({ ...planDraft, totalMinutes: goalMin });
    enableProactiveRetentionAlerts();
    // Derive starting interest seeds from explicit picks + Learning preferences so interests start accurate & evolve cleanly.
    const autoTopics = new Set<InterestTopicId>(interestProf.seeded);
    if (planDraft.learningFocus.includes('coding')) autoTopics.add('computing');
    if (planDraft.learningFocus.includes('hacking')) autoTopics.add('cyber');
    if (planDraft.learningFocus.includes('languages') || planDraft.learningFocus.includes('english')) autoTopics.add('languages');
    if (autoTopics.size > 0) setStartingInterests([...autoTopics]);
    lsSet('nova_onboarding_done', true);
    setInterestPersonalization(interestProf.enabled);
    toast(`Welcome, ${cleanName}!`, { body: 'Our team saved your profile, daily time plan & countdown locally.', mascot: 'amazed' });
    emitMascotEvent('proud', `Profile ready, ${cleanName}! Your daily calculated plan is live.`, 'home');
    onDone();
    if (openAfter) onNavigate(openAfter[0], openAfter[1]);
  };

  const slide = INTRO_SLIDES[introSlide] ?? INTRO_SLIDES[0];

  return (
    <section ref={cardRef} aria-label="First-time setup wizard" className="bento-hero anim-rise mb-3 scroll-mt-40 p-3.5">
      <div className="relative mb-2.5 flex flex-col items-center text-center">
        <button
          type="button"
          onClick={() => { lsSet('nova_onboarding_done', true); onDone(); }}
          aria-label="Skip setup wizard"
          className="absolute right-0 top-0 grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-white/10 text-[var(--muted)]"
        >
          <X size={16} />
        </button>
        <NovaMascot
          emotion={hasExistingProfile ? (importInfo?.ok ? 'amazed' : 'thinking') : step === 1 ? 'affectionate' : step === 2 ? 'deep_thinking' : 'cool'}
          size={58}
          force
          className="mx-auto mb-1.5 shrink-0"
        />
        <div className="w-full px-8">
          <p className="micro text-[var(--accent-2)]">
            {hasExistingProfile ? 'Restore Existing Profile' : `${b('New to NOVA')} · Step ${step} of 3`}
          </p>
          <h2 className="text-[14px] font-bold leading-tight">
            {hasExistingProfile
              ? b('Import your NOVA backup')
              : step === 1
                ? 'Set up your profile & photo'
                : step === 2
                  ? 'Important dates & study goal'
                  : 'Interests, features, theme & device lock'}
          </h2>
          <p className="text-[9.5px] leading-snug text-[var(--muted)]">
            {b('Hi, I’m NOVA — earning any XP today extends your streak, and every level unlocks new features you choose.')}
          </p>
        </div>
      </div>

      {/* Introduction Slides carousel */}
      <div className="mb-2.5 rounded-xl border border-white/10 bg-white/[.03] p-2.5" data-testid="onboarding-intro-slides">
        <div className="flex items-center gap-2">
          <NovaMascot emotion={slide.emotion} size={34} force glow={false} className="shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="text-[10.5px] font-bold text-[var(--accent-2)]">{b(slide.title)}</p>
            <p className="text-[9px] leading-snug text-[var(--muted)]">{b(slide.copy)}</p>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              aria-label="Previous intro slide"
              onClick={() => setIntroSlide(i => (i + INTRO_SLIDES.length - 1) % INTRO_SLIDES.length)}
              className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 text-[var(--muted)] active:scale-95"
            >
              <ArrowLeft size={13} />
            </button>
            <button
              type="button"
              aria-label="Next intro slide"
              onClick={() => setIntroSlide(i => (i + 1) % INTRO_SLIDES.length)}
              className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 text-[var(--muted)] active:scale-95"
            >
              <ArrowRight size={13} />
            </button>
          </div>
        </div>
        <div className="mt-1 flex items-center justify-center">
          {INTRO_SLIDES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              aria-label={`Intro slide ${idx + 1}`}
              aria-current={introSlide === idx ? 'true' : undefined}
              onClick={() => setIntroSlide(idx)}
              className="grid h-6 w-7 place-items-center"
            >
              <span className={cn('block h-1.5 rounded-full transition-all', introSlide === idx ? 'grad w-4' : 'w-1.5 bg-white/20')} />
            </button>
          ))}
        </div>
      </div>

      {/* Profile setup mode toggle: Create new vs Already have a backup -> Import */}
      <div className="mb-3 grid grid-cols-2 gap-1.5 rounded-xl border border-white/10 bg-white/[.02] p-1" role="group" aria-label="Profile setup choice">
        <button
          type="button"
          aria-pressed={!hasExistingProfile}
          onClick={() => setHasExistingProfile(false)}
          className={cn(
            'flex min-h-10 items-center justify-center gap-1 rounded-lg py-2 text-[10px] font-bold transition',
            !hasExistingProfile ? 'grad text-white shadow-sm' : 'text-[var(--muted)]',
          )}
        >
          <User size={11} /> Create Profile
        </button>
        <button
          type="button"
          aria-pressed={hasExistingProfile}
          onClick={() => setHasExistingProfile(true)}
          className={cn(
            'flex min-h-10 items-center justify-center gap-1 rounded-lg py-2 text-[10px] font-bold transition',
            hasExistingProfile ? 'grad text-white shadow-sm' : 'text-[var(--muted)]',
          )}
        >
          <Download size={11} /> Have one? Import
        </button>
      </div>

      {hasExistingProfile ? (
        <div className="space-y-2.5" data-testid="onboarding-import-panel">
          <label className="block">
            <span className="micro mb-1 flex items-center gap-1 text-[var(--muted)]">
              <Lock size={10} /> Passphrase (only if AES-256 encrypted)
            </span>
            <div className="flex gap-1.5">
              <input
                type="password"
                value={importPass}
                onChange={e => setImportPass(e.target.value)}
                placeholder="Leave blank for standard JSON…"
                aria-label="Onboarding backup passphrase"
                className="field flex-1 text-[11px]"
              />
              {importRaw && (
                <Btn small variant="soft" onClick={() => void recheckWithPassphrase()}>Unlock</Btn>
              )}
            </div>
          </label>
          <label className="bento bento-tile flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 border-dashed p-3 text-[11.5px] font-bold text-[var(--accent-2)]">
            <Download size={14} /> Choose Backup File (.json / .nova)
            <input
              type="file"
              accept=".json,.nova,application/json"
              className="hidden"
              aria-label="Import existing profile backup"
              onChange={e => { void handleBackupPick(e.target.files?.[0]); e.target.value = ''; }}
            />
          </label>
          {importErr && (
            <p className="rounded-lg border border-[var(--bad)]/40 bg-[var(--bad)]/10 p-2 text-[10px] font-semibold text-[var(--bad)]">{importErr}</p>
          )}
          {importInfo?.ok && (
            <div className="rounded-xl border border-[var(--ok)]/40 bg-[var(--ok)]/10 p-2.5 text-[10px]">
              <p className="font-bold text-[var(--ok)]">
                Ready to restore: {importInfo.ownerName} ({importInfo.encrypted ? 'AES-256-GCM' : 'Verified JSON'})
              </p>
              <p className="mt-0.5 text-[var(--muted)]">
                {importInfo.keyCount} data stores
                {importInfo.quantitative ? ` · Lv ${importInfo.quantitative.level ?? 1} (${importInfo.quantitative.xpTotal} XP) · ${importInfo.quantitative.streakDays}d streak` : ''}
                {importInfo.hasAvatar ? ' · photo included' : ''}
              </p>
              <Btn small variant="grad" className="mt-2 w-full" onClick={() => void finishImport()}>
                <CheckCircle2 size={12} /> Restore Profile &amp; Start
              </Btn>
            </div>
          )}
        </div>
      ) : (
        <>
          {/* Visual step pills */}
          <div className="mb-3 grid grid-cols-3 gap-1.5">
            {([
              [1, 'Profile', User],
              [2, 'Exam Date', CalendarClock],
              [3, 'Theme & Lock', Palette],
            ] as const).map(([idx, lbl, Icon]) => (
              <button
                key={idx}
                type="button"
                onClick={() => setStep(idx)}
                className={cn(
                  'flex min-h-10 items-center justify-center gap-1 rounded-lg border px-1 py-2 text-[10px] font-bold transition',
                  step === idx ? 'grad border-transparent text-white shadow-sm' : step > idx ? 'border-[var(--ok)]/40 bg-[var(--ok)]/10 text-[var(--ok)]' : 'border-white/10 text-[var(--muted)]',
                )}
              >
                {step > idx ? <CheckCircle2 size={11} /> : <Icon size={11} />}
                <span>{lbl}</span>
              </button>
            ))}
          </div>

      {step === 1 && (
        <div className="space-y-2.5">
          <div className="flex items-center gap-3">
            <label className="relative cursor-pointer shrink-0">
              <div className="grad grid h-14 w-14 place-items-center overflow-hidden rounded-2xl text-[20px] font-bold text-white shadow-lg">
                {avatarUrl ? <img src={avatarUrl} alt="Avatar" className="h-full w-full object-cover" /> : (name.trim() || 'S').slice(0, 1).toUpperCase()}
              </div>
              <span className="absolute -bottom-1 -right-1 grid h-6 w-6 place-items-center rounded-full border border-[var(--bg)] bg-[var(--accent)] text-white"><Camera size={11} /></span>
              <input type="file" accept="image/*" className="hidden" aria-label="Upload onboarding photo" onChange={e => { void pickPic(e.target.files?.[0]); e.target.value = ''; }} />
            </label>
            <div className="min-w-0 flex-1 space-y-1.5">
              <input
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Your name (e.g. Ayesha, Sami)…"
                aria-label="Your name"
                maxLength={24}
                className="field text-[12px]"
              />
              <input
                value={bio}
                onChange={e => setBio(e.target.value)}
                placeholder="Class / track (e.g. HSSC-II · FBISE ICS)"
                aria-label="Your class or subtitle"
                maxLength={48}
                className="field text-[11px]"
              />
            </div>
          </div>
          <Btn variant="grad" className="w-full" onClick={() => setStep(2)}>
            Next: Exam Date &amp; Mode <ArrowRight size={13} />
          </Btn>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-2.5">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="micro mb-1 block">Board / important exam date</label>
              <input type="date" value={examDate} onChange={e => setExamDate(e.target.value)} aria-label="Onboarding exam date" className="field text-[11.5px]" />
            </div>
            <div>
              <label className="micro mb-1 block">Starting mode</label>
              <select
                value={settings.contentMode}
                onChange={e => {
                  const m = e.target.value as ContentMode;
                  const next = { ...settings, contentMode: m, focusMode: m === 'study' };
                  setSettings(next);
                  saveSettings(next);
                }}
                aria-label={b('Starting NOVA mode')}
                className="field text-[11.5px]"
              >
                <option value="all">All (Full hub)</option>
                <option value="study">Study (ICS Focus)</option>
                <option value="tools">Tools Workbench</option>
                <option value="entertainment">Entertainment</option>
              </select>
            </div>
          </div>
          <Slider label="Daily time budget" value={goalMin} min={15} max={240} step={15} onChange={v => { setGoalMin(v); setPlanDraft(p => ({ ...p, totalMinutes: v })); }} fmt={v => `${v} min/day`} />
          <div className="space-y-2 rounded-xl border border-white/10 bg-white/[.03] p-2.5" data-testid="onboarding-time-allocator">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10.5px] font-bold text-[var(--accent-2)]">How you’ll spend {goalMin} min/day</span>
              <span className="text-[8.5px] text-[var(--muted)]">Study {planDraft.studyPct}% · Learn {planDraft.learningPct}% · Fun {planDraft.funPct}%</span>
            </div>
            <div className="grid grid-cols-3 gap-1">
              {([
                ['Balanced', 50, 30, 20],
                ['Exam Heavy', 65, 25, 10],
                ['Skill + Chill', 35, 40, 25],
              ] as const).map(([lbl, sp, lp, fp]) => (
                <button
                  key={lbl}
                  type="button"
                  onClick={() => setPlanDraft(p => ({ ...p, studyPct: sp, learningPct: lp, funPct: fp }))}
                  className={cn(
                    'min-h-8 rounded-lg border px-1 py-1.5 text-[9.5px] font-bold',
                    planDraft.studyPct === sp && planDraft.learningPct === lp ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]',
                  )}
                >
                  {lbl}
                </button>
              ))}
            </div>
            <div>
              <p className="micro mb-1">1. Study · HSSC-II ICS ({Math.round((goalMin * planDraft.studyPct) / 100)}m)</p>
              <div className="flex flex-wrap gap-1">
                {SUBJECTS.map(sub => {
                  const on = planDraft.studySubjects.includes(sub.id);
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setPlanDraft(p => ({
                        ...p,
                        studySubjects: on && p.studySubjects.length > 1
                          ? p.studySubjects.filter(x => x !== sub.id)
                          : on ? p.studySubjects : [...p.studySubjects, sub.id],
                      }))}
                      className={cn('min-h-7 rounded-md border px-2 py-1 text-[9px] font-bold', on ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}
                    >
                      {sub.short}
                    </button>
                  );
                })}
              </div>
            </div>
            <div>
              <p className="micro mb-1">2. Learning · Languages, Coding, Cyber ({Math.round((goalMin * planDraft.learningPct) / 100)}m)</p>
              <div className="flex flex-wrap gap-1">
                {LEARNING_FOCUS_OPTIONS.map(opt => {
                  const on = planDraft.learningFocus.includes(opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPlanDraft(p => ({
                        ...p,
                        learningFocus: on && p.learningFocus.length > 1
                          ? p.learningFocus.filter(x => x !== opt.id)
                          : on ? p.learningFocus : [...p.learningFocus, opt.id as LearningFocusId],
                      }))}
                      className={cn('min-h-7 rounded-md border px-2 py-1 text-[9px] font-bold', on ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
            <div>
              <p className="micro mb-1">3. Fun · YT, Local Media, Chess, Ludo, Games ({Math.round((goalMin * planDraft.funPct) / 100)}m)</p>
              <div className="flex flex-wrap gap-1">
                {FUN_FOCUS_OPTIONS.map(opt => {
                  const on = planDraft.funFocus.includes(opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPlanDraft(p => ({
                        ...p,
                        funFocus: on && p.funFocus.length > 1
                          ? p.funFocus.filter(x => x !== opt.id)
                          : on ? p.funFocus : [...p.funFocus, opt.id as FunFocusId],
                      }))}
                      className={cn('min-h-7 rounded-md border px-2 py-1 text-[9px] font-bold', on ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <Btn className="flex-1" onClick={() => setStep(1)}>Back</Btn>
            <Btn variant="grad" className="flex-1" onClick={() => setStep(3)}>Next: Theme <ArrowRight size={13} /></Btn>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-2.5">
          <div className="rounded-xl border border-white/10 bg-white/[.03] p-2.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-bold text-[var(--accent-2)]">See quotes, facts &amp; alerts by your interests?</p>
                <p className="text-[9px] text-[var(--muted)]">{b('Pick starting topics now — NOVA shifts them naturally over time as you read, quiz & explore.')}</p>
              </div>
              <Toggle
                checked={interestProf.enabled}
                label={b('Personalize NOVA to your interests')}
                onChange={v => setInterestProf(setInterestPersonalization(v))}
              />
            </div>
            {interestProf.enabled && (
              <div className="mt-2 flex flex-wrap gap-1">
                {INTEREST_TOPICS.map(t => {
                  const Icon = TOPIC_ICONS[t.id];
                  const picked = interestProf.seeded.includes(t.id);
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setInterestProf(toggleSeededInterest(t.id))}
                      className={cn(
                        'flex min-h-8 items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[10px] font-semibold transition',
                        picked ? 'grad border-transparent text-white shadow-sm' : 'border-white/10 bg-white/[.02] text-[var(--muted)]',
                      )}
                    >
                      <Icon size={11} />
                      <span>{t.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[.03] p-2.5" data-testid="onboarding-feature-picker">
            <FeatureStudio compact />
          </div>
          <p className="micro">Tap a visual palette to preview live</p>
          <div className="grid grid-cols-3 gap-1.5">
            {QUICK_THEMES.map(tid => {
              const t = THEMES.find(x => x.id === tid);
              if (!t) return null;
              const active = settings.theme === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    const next = { ...settings, theme: t.id };
                    setSettings(next);
                    saveSettings(next);
                  }}
                  className={cn(
                    'flex min-h-11 items-center gap-2 rounded-xl border p-2.5 text-left transition',
                    active ? 'border-[var(--accent)] ring-1 ring-[var(--accent)]' : 'border-white/10',
                  )}
                  style={{ background: t.mode === 'light' ? t.surface : t.bg, color: t.mode === 'light' ? '#0f172a' : '#e8ebf4' }}
                >
                  <span className="h-4 w-4 shrink-0 rounded-full" style={{ background: `linear-gradient(135deg, ${t.a}, ${t.b})` }} />
                  <span className="truncate text-[10px] font-bold">{t.name}</span>
                </button>
              );
            })}
          </div>
          <div className="flex gap-2">
            <Btn small variant="soft" className="flex-1" onClick={() => finish(['settings', 'applock'])}>
              <ShieldCheck size={12} /> Save &amp; Set Lock
            </Btn>
            <Btn small variant="grad" className="flex-1" onClick={() => finish()}>
              <Target size={12} /> Save &amp; Start
            </Btn>
          </div>
        </div>
      )}
        </>
      )}
    </section>
  );
}
