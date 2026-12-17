import { ArrowRight, Atom, BookOpen, CalendarClock, Camera, CheckCircle2, Code2, Globe, MoonStar, Palette, ShieldCheck, Sigma, Sparkles, Target, User, X } from 'lucide-react';
import { useState } from 'react';
import { getSettings, lsSet, saveSettings, THEMES, type ContentMode } from '@/lib/storage';
import { getInterestProfile, INTEREST_TOPICS, setInterestPersonalization, toggleSeededInterest, type InterestTopicId } from '@/lib/interestEngine';
import { saveAvatarFromFile, useAvatarUrl } from '@/lib/profile';
import { Btn, Slider, Toggle, useLocalState } from '@/components/ui';
import { cn } from '@/utils/cn';
import { toast } from '@/lib/utils';
import { NovaMascot } from '@/components/NovaMascot';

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
  const [settings, setSettings] = useState(getSettings);
  const [name, setName] = useState(() => (settings.name === 'Student' ? '' : settings.name));
  const [bio, setBio] = useState(settings.bio || 'HSSC-II · FBISE ICS');
  const [examDate, setExamDate] = useState(settings.examDate || '2027-05-15');
  const [goalMin, setGoalMin] = useLocalState('nova_study_goal_minutes', 60);
  const [interestProf, setInterestProf] = useState(getInterestProfile);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const avatarUrl = useAvatarUrl();

  const pickPic = async (file?: File) => {
    if (!file) return;
    const ok = await saveAvatarFromFile(file);
    toast(ok ? 'Profile photo saved on device' : 'Could not read image');
  };

  const finish = (openAfter?: [string, string?]) => {
    const cleanName = name.trim() || 'Student';
    saveSettings({
      ...getSettings(),
      name: cleanName,
      bio: bio.trim() || 'HSSC-II · FBISE ICS',
      examDate: /^\d{4}-\d{2}-\d{2}$/.test(examDate) ? examDate : '2027-05-15',
    });
    lsSet('nova_onboarding_done', true);
    setInterestPersonalization(interestProf.enabled);
    toast(`Welcome, ${cleanName}!`, { body: 'Our team saved your profile, interests & countdown locally.', mascot: 'excited' });
    onDone();
    if (openAfter) onNavigate(openAfter[0], openAfter[1]);
  };

  return (
    <section aria-label="First-time setup wizard" className="bento-hero anim-rise mb-3 p-3.5">
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <NovaMascot emotion={step === 1 ? 'welcome' : step === 2 ? 'thinking' : 'confident'} size={46} force className="shrink-0" />
          <div>
            <p className="micro text-[var(--accent-2)]">New to NOVA · Step {step} of 3</p>
            <h2 className="text-[14px] font-bold leading-tight">
              {step === 1 ? 'Set up your profile & photo' : step === 2 ? 'Important dates & study goal' : 'Choose theme & device lock'}
            </h2>
            <p className="text-[9.5px] leading-snug text-[var(--muted)]">Hi, I’m NOVA — I’ll learn your rhythm, protect your streak & keep every section within reach.</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => { lsSet('nova_onboarding_done', true); onDone(); }}
          aria-label="Skip setup wizard"
          className="grid h-7 w-7 place-items-center rounded-lg border border-white/10 text-[var(--muted)]"
        >
          <X size={13} />
        </button>
      </div>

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
              'flex items-center justify-center gap-1 rounded-lg border py-1.5 text-[10px] font-bold transition',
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
                aria-label="Starting NOVA mode"
                className="field text-[11.5px]"
              >
                <option value="all">All (Full hub)</option>
                <option value="study">Study (ICS Focus)</option>
                <option value="tools">Tools Workbench</option>
                <option value="entertainment">Entertainment</option>
              </select>
            </div>
          </div>
          <Slider label="Daily study target" value={goalMin} min={15} max={240} step={15} onChange={setGoalMin} fmt={v => `${v} min/day`} />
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
                <p className="text-[9px] text-[var(--muted)]">We learn lightweightly on-device from what you save, copy &amp; study. You control this anytime.</p>
              </div>
              <Toggle
                checked={interestProf.enabled}
                label="Personalize NOVA to your interests"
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
                        'flex items-center gap-1 rounded-lg border px-2 py-1 text-[9.5px] font-semibold transition',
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
                    'flex items-center gap-2 rounded-xl border p-2 text-left transition',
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
    </section>
  );
}
