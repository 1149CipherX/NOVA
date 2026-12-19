import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft, ArrowRight, BarChart2, BookOpen, Bookmark, Check, CheckCircle2, ChevronRight, Code2, Crown,
  Download, Flame, HeartPulse, Lightbulb, RotateCcw, Search, ShieldCheck, Sigma, Sparkles, Star, Timer, Zap,
} from 'lucide-react';
import { LEARNING_PATHS as RAW_LEARNING_PATHS, type CourseCategory, type LearningPath } from '@/data/knowledge/learningPaths';
import { HOW_TO_GUIDES as RAW_HOW_TO_GUIDES, type HowToGuide } from '@/data/knowledge/howToGuides';
import { computeSmartStudyPrescription } from '@/lib/studyIntelligence';
import { addXp } from '@/lib/xp';
import { download, playChime, toast } from '@/lib/utils';
import { Btn, Chip, ModuleShell, Progress, Tabs, useLocalState, type ModuleProps } from '@/components/ui';
import { cn } from '@/utils/cn';
import { brandDeep, useBrand } from '@/lib/brand';

interface TrackProgress {
  completedSteps: number[];
  passed: boolean;
  bestScore: number;
  starred?: boolean;
  lastStudied?: string;
  note?: string;
}
type ProgressMap = Record<string, TrackProgress>;
type Screen = 'list' | 'lesson' | 'checkpoint' | 'result';
type ViewTab = 'paths' | 'howto';
type CategoryFilter = 'All' | 'In Progress' | 'Starred' | CourseCategory;
type GuideFilter = 'All' | 'Study & Exams' | 'Tech & Skills' | 'Mind & Focus';

const HOWTO_ICONS: Record<HowToGuide['iconKey'], typeof Zap> = {
  zap: Zap,
  timer: Timer,
  crown: Crown,
  book: BookOpen,
  heart: HeartPulse,
  sigma: Sigma,
  code: Code2,
  shield: ShieldCheck,
  chart: BarChart2,
};

const FALLBACK_CATEGORY: Record<string, { category: CourseCategory; level: 'Foundation' | 'Core' | 'Mastery' }> = {
  'study-skills-memory': { category: 'Study Skills', level: 'Foundation' },
  'writing-clearly': { category: 'Languages', level: 'Foundation' },
  'computational-thinking': { category: 'Sciences', level: 'Foundation' },
  'focus-and-wellbeing': { category: 'Life & Tech', level: 'Foundation' },
};

const emptyTrack: TrackProgress = { completedSteps: [], passed: false, bestScore: 0 };
const freshProgress = (value?: TrackProgress): TrackProgress => value ?? emptyTrack;
const resolveCategory = (item: LearningPath): CourseCategory => item.category ?? FALLBACK_CATEGORY[item.id]?.category ?? 'Study Skills';
const resolveLevel = (item: LearningPath): 'Foundation' | 'Core' | 'Mastery' => item.level ?? FALLBACK_CATEGORY[item.id]?.level ?? 'Core';

const GUIDE_CATEGORY_BY_ID: Record<string, Exclude<GuideFilter, 'All'>> = {
  'learn-fast': 'Study & Exams',
  'stay-ahead': 'Study & Exams',
  'books-retain': 'Study & Exams',
  'speed-math': 'Study & Exams',
  'python-debug': 'Tech & Skills',
  'cyber-backup': 'Tech & Skills',
  'stay-productive': 'Mind & Focus',
  'health-focus': 'Mind & Focus',
};

export default function LearningPaths({ onBack, onNavigate, target }: ModuleProps) {
  const brand = useBrand();
  // Course bodies/examples and How-To details are branded at render.
  const LEARNING_PATHS = useMemo(() => RAW_LEARNING_PATHS.map(item => brandDeep(item)), [brand]);
  const HOW_TO_GUIDES = useMemo(() => RAW_HOW_TO_GUIDES.map(item => brandDeep(item)), [brand]);
  const [progress, setProgress] = useLocalState<ProgressMap>('nova_learning_paths', {});
  const [tab, setTab] = useState<ViewTab>(() => (target === 'howto' ? 'howto' : 'paths'));
  const [catFilter, setCatFilter] = useState<CategoryFilter>('All');
  const [courseSearch, setCourseSearch] = useState('');
  const [guideFilter, setGuideFilter] = useState<GuideFilter>('All');
  const [guideSearch, setGuideSearch] = useState('');
  const [openGuideId, setOpenGuideId] = useState<string>(HOW_TO_GUIDES[0].id);
  const initialPath = LEARNING_PATHS.find(path => path.id === target);
  const initialCompleted = initialPath ? freshProgress(progress[initialPath.id]).completedSteps : [];
  const initialStepIndex = initialPath ? initialPath.steps.findIndex((_, index) => !initialCompleted.includes(index)) : -1;
  const [pathId, setPathId] = useState<string | null>(initialPath?.id ?? null);
  const [screen, setScreen] = useState<Screen>(initialPath ? (initialStepIndex >= 0 ? 'lesson' : 'checkpoint') : 'list');
  const [stepIndex, setStepIndex] = useState(initialStepIndex >= 0 ? initialStepIndex : 0);
  const [quizIndex, setQuizIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [result, setResult] = useState<{ score: number; total: number; passed: boolean; newlyPassed: boolean } | null>(null);

  useEffect(() => {
    if (target === 'howto') { setTab('howto'); setScreen('list'); setPathId(null); }
  }, [target]);

  const path = LEARNING_PATHS.find(item => item.id === pathId) ?? null;
  const saved = path ? freshProgress(progress[path.id]) : emptyTrack;
  const step = path?.steps[stepIndex];
  const question = path?.checkpoint[quizIndex];

  const smartPick = useMemo(() => {
    const inProg = LEARNING_PATHS.find(item => {
      const p = freshProgress(progress[item.id]);
      return !p.passed && p.completedSteps.length > 0;
    });
    if (inProg) return { path: inProg, reason: 'Pick up right where you paused' };
    try {
      const rx = computeSmartStudyPrescription();
      const topSub = rx.recommendations[0]?.title.toLowerCase() ?? '';
      const matched = LEARNING_PATHS.find(item => {
        if (freshProgress(progress[item.id]).passed) return false;
        const hay = `${item.title} ${item.subtitle}`.toLowerCase();
        if (topSub.includes('physics') && hay.includes('physics')) return true;
        if (topSub.includes('math') && (hay.includes('math') || hay.includes('graph') || hay.includes('calculus'))) return true;
        if (topSub.includes('computer') && (hay.includes('python') || hay.includes('computer'))) return true;
        if (topSub.includes('english') && hay.includes('english')) return true;
        if (topSub.includes('urdu') && hay.includes('urdu')) return true;
        return false;
      });
      if (matched) return { path: matched, reason: `Matched to Smart Radar (${rx.crossModuleReadinessPct}% ready)` };
    } catch { /* ignore */ }
    const nextOpen = LEARNING_PATHS.find(item => !freshProgress(progress[item.id]).passed) ?? LEARNING_PATHS[0];
    return { path: nextOpen, reason: 'Recommended next mastery track' };
  }, [progress]);

  const filteredPaths = useMemo(() => {
    const q = courseSearch.trim().toLowerCase();
    return LEARNING_PATHS.filter(item => {
      const p = freshProgress(progress[item.id]);
      if (catFilter === 'Starred' && !p.starred) return false;
      if (catFilter === 'In Progress' && (p.passed || p.completedSteps.length === 0)) return false;
      if (catFilter !== 'All' && catFilter !== 'Starred' && catFilter !== 'In Progress' && resolveCategory(item) !== catFilter) return false;
      if (q && !`${item.title} ${item.subtitle} ${resolveCategory(item)}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [catFilter, courseSearch, progress]);

  const filteredGuides = useMemo(() => {
    const q = guideSearch.trim().toLowerCase();
    return HOW_TO_GUIDES.filter(g => {
      const gCat = g.category ?? GUIDE_CATEGORY_BY_ID[g.id] ?? 'Study & Exams';
      if (guideFilter !== 'All' && gCat !== guideFilter) return false;
      if (q && !`${g.title} ${g.tagline} ${g.steps.map(s => s.heading).join(' ')}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [guideFilter, guideSearch]);

  const completedCount = useMemo(
    () => LEARNING_PATHS.filter(item => freshProgress(progress[item.id]).passed).length,
    [progress],
  );
  const totalLessons = useMemo(
    () => LEARNING_PATHS.reduce((acc, item) => acc + item.steps.length, 0),
    [],
  );
  const completedLessons = useMemo(
    () => LEARNING_PATHS.reduce((acc, item) => acc + freshProgress(progress[item.id]).completedSteps.length, 0),
    [progress],
  );

  const toggleStar = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setProgress(previous => {
      const current = freshProgress(previous[id]);
      return { ...previous, [id]: { ...current, starred: !current.starred } };
    });
  };

  const openPath = (item: LearningPath) => {
    const done = freshProgress(progress[item.id]).completedSteps;
    const next = item.steps.findIndex((_, index) => !done.includes(index));
    setPathId(item.id);
    setStepIndex(next >= 0 ? next : 0);
    setQuizIndex(0); setPicked(null); setScore(0); setResult(null);
    setScreen(next >= 0 ? 'lesson' : 'checkpoint');
  };
  const markStep = () => {
    if (!path) return;
    const alreadyDone = saved.completedSteps.includes(stepIndex);
    setProgress(previous => {
      const current = freshProgress(previous[path.id]);
      const completedSteps = current.completedSteps.includes(stepIndex) ? current.completedSteps : [...current.completedSteps, stepIndex].sort((a, b) => a - b);
      return { ...previous, [path.id]: { ...current, completedSteps, lastStudied: new Date().toISOString() } };
    });
    if (!alreadyDone) {
      addXp(5, `Course step: ${path.title}`);
      playChime('ok');
    }
    if (stepIndex + 1 < path.steps.length) setStepIndex(stepIndex + 1);
    else { setQuizIndex(0); setPicked(null); setScore(0); setScreen('checkpoint'); }
  };
  const answer = (choice: number) => {
    if (picked !== null || !question) return;
    setPicked(choice);
    if (choice === question.a) { setScore(value => value + 1); playChime('tap'); }
  };
  const nextQuestion = () => {
    if (!path) return;
    if (quizIndex + 1 < path.checkpoint.length) { setQuizIndex(value => value + 1); setPicked(null); return; }
    const total = path.checkpoint.length;
    const passed = score >= Math.ceil(total * 0.75);
    const newlyPassed = passed && !saved.passed;
    if (newlyPassed) {
      addXp(25, `${path.title} complete`);
      window.dispatchEvent(new CustomEvent('nova:confetti'));
    }
    if (passed) playChime('win');
    setProgress(previous => {
      const current = freshProgress(previous[path.id]);
      return { ...previous, [path.id]: { ...current, bestScore: Math.max(current.bestScore, score), passed: current.passed || passed, lastStudied: new Date().toISOString() } };
    });
    setResult({ score, total, passed, newlyPassed });
    setScreen('result');
  };
  const backToList = () => { setScreen('list'); setPathId(null); setResult(null); };

  const exportCertificate = (p: LearningPath, best: number, totalQ: number) => {
    const content = [
      '══════════════════════════════════════════════════',
      brand('NOVA OFFLINE HUB · COURSE COMPLETION RECORD'),
      '══════════════════════════════════════════════════',
      `Course: ${p.title}`,
      `Category: ${resolveCategory(p)} · Level: ${resolveLevel(p)}`,
      `Best Checkpoint Score: ${best}/${totalQ} (Passed)`,
      `Date: ${new Date().toLocaleDateString()}`,
      p.steps.map((st, idx) => `  [x] ${idx + 1}. ${st.title}`).join('\n'),
      '══════════════════════════════════════════════════',
    ].join('\n');
    download(`nova-course-${p.id}.txt`, content, 'text/plain');
    toast('Prepared course completion note');
  };

  return (
    <ModuleShell title={tab === 'howto' && screen === 'list' ? 'How To… Mastery' : 'Learning Paths'} sub={tab === 'howto' && screen === 'list' ? `${HOW_TO_GUIDES.length} blueprints + 1-tap section links` : `${LEARNING_PATHS.length} guided courses · +5 XP per lesson`} onBack={screen === 'list' ? onBack : backToList} icon={tab === 'howto' && screen === 'list' ? <Lightbulb size={17} /> : <BookOpen size={17} />}>
      {screen === 'list' && (
        <Tabs<ViewTab>
          tabs={[{ id: 'howto', label: `How To… (${HOW_TO_GUIDES.length})` }, { id: 'paths', label: `Courses (${LEARNING_PATHS.length})` }]}
          active={tab}
          onChange={setTab}
        />
      )}
      {screen === 'list' && tab === 'howto' && (
        <div className="space-y-2.5">
          <div className="bento-hero p-3.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="micro mb-1 text-[var(--accent-2)]">Mastery Playbook · {HOW_TO_GUIDES.length} Visual Guides</p>
                <h2 className="text-[16px]">Learn faster, execute cleanly &amp; stay ahead.</h2>
                <p className="mt-1 text-[10.5px] leading-relaxed text-[var(--muted)]">Visual step-by-step workflows with direct links into Concept Graphs, Exams, Health &amp; Code labs.</p>
              </div>
              <Btn small variant="grad" onClick={() => onNavigate('graphexplainer')}>Graphs</Btn>
            </div>
          </div>
          <div className="relative">
            <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
            <input value={guideSearch} onChange={e => setGuideSearch(e.target.value)} placeholder="Search How-To guides (graphs, chess, SQL, focus…)" aria-label="Search How To guides" className="field pl-9 text-[11px]" />
          </div>
          <div className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-0.5" role="group" aria-label="Filter How To guides">
            {(['All', 'Study & Exams', 'Tech & Skills', 'Mind & Focus'] as GuideFilter[]).map(cat => (
              <button
                key={cat}
                type="button"
                onClick={() => setGuideFilter(cat)}
                className={cn('shrink-0 rounded-full border px-2.5 py-1 text-[9.5px] font-bold transition', guideFilter === cat ? 'grad border-transparent text-white' : 'border-white/10 bg-white/[.03] text-[var(--muted)]')}
              >
                {cat}
              </button>
            ))}
          </div>
          {filteredGuides.map(guide => {
            const Icon = HOWTO_ICONS[guide.iconKey];
            const isOpen = openGuideId === guide.id;
            return (
              <div key={guide.id} className="bento overflow-hidden p-3" style={{ borderColor: isOpen ? `${guide.accent}66` : undefined }}>
                <button
                  type="button"
                  onClick={() => setOpenGuideId(isOpen ? '' : guide.id)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center gap-2.5 text-left"
                >
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-white shadow" style={{ background: `linear-gradient(135deg, ${guide.accent}, color-mix(in srgb, ${guide.accent} 60%, #111))` }}>
                    <Icon size={17} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[12.5px] font-bold">{guide.title}</span>
                    <span className="block truncate text-[9.5px] text-[var(--muted)]">{guide.tagline}</span>
                  </span>
                  <Chip tone="accent">{guide.minutes}m</Chip>
                </button>
                {isOpen && (
                  <div className="mt-3 space-y-2 border-t border-white/[.08] pt-2.5">
                    {guide.steps.map((st, idx) => (
                      <div key={st.heading} className="flex gap-2">
                        <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full text-[9.5px] font-bold text-white" style={{ background: guide.accent }}>{idx + 1}</span>
                        <div className="min-w-0">
                          <p className="text-[11px] font-bold">{st.heading}</p>
                          <p className="text-[10px] leading-relaxed text-[var(--muted)]">{st.detail}</p>
                        </div>
                      </div>
                    ))}
                    <div className="rounded-lg border border-[var(--warn)]/30 bg-[color-mix(in_srgb,var(--warn)_9%,transparent)] px-2.5 py-1.5 text-[9.5px] text-[var(--warn)]">
                      <b>Avoid trap:</b> {guide.pitfall}
                    </div>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {guide.links.map(link => (
                        <Btn key={`${guide.id}-${link.moduleId}-${link.target ?? ''}`} small variant="soft" onClick={() => onNavigate(link.moduleId, link.target)}>
                          {link.label} <ArrowRight size={11} />
                        </Btn>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
          {filteredGuides.length === 0 && (
            <p className="bento p-4 text-center text-[11px] text-[var(--muted)]">No How-To guides match your search.</p>
          )}
        </div>
      )}
      {screen === 'list' && tab === 'paths' && (
        <>
          <div className="bento-hero mb-3 p-3.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="micro mb-1 text-[var(--accent-2)]">Guided Courses · HSSC-II &amp; Skills</p>
                <h2 className="text-[16px]">Structured lessons with worked examples.</h2>
              </div>
              <Chip tone="ok">{completedCount}/{LEARNING_PATHS.length} cleared</Chip>
            </div>
            <p className="mt-1 text-[10.5px] leading-relaxed text-[var(--muted)]">
              {completedLessons}/{totalLessons} lessons finished (+5 XP/lesson · +25 XP/clear).
            </p>
            <Progress value={totalLessons ? completedLessons / totalLessons : 0} className="mt-2.5" />
            {smartPick && (
              <button
                type="button"
                onClick={() => openPath(smartPick.path)}
                className="mt-3 flex w-full items-center justify-between gap-2 rounded-xl border border-white/15 bg-white/[.06] px-3 py-2 text-left transition hover:border-[var(--accent-2)]/50"
              >
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider text-[var(--accent-2)]">
                    <Flame size={11} className="text-[var(--warn)]" /> Up Next For You · {smartPick.reason}
                  </p>
                  <p className="truncate text-[12px] font-bold">{smartPick.path.icon} {smartPick.path.title}</p>
                </div>
                <span className="grad shrink-0 rounded-lg px-2.5 py-1 text-[10px] font-bold text-white">Continue</span>
              </button>
            )}
          </div>

          <div className="relative mb-2">
            <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
            <input value={courseSearch} onChange={e => setCourseSearch(e.target.value)} placeholder="Search courses (graphs, Python, chess, grammar…)" aria-label="Search courses" className="field pl-9 text-[11px]" />
          </div>

          <div className="no-scrollbar -mx-1 mb-3 flex gap-1.5 overflow-x-auto px-1 pb-0.5" role="group" aria-label="Filter courses by category">
            {(['All', 'In Progress', 'Starred', 'Languages', 'Sciences', 'Study Skills', 'Life & Tech'] as CategoryFilter[]).map(cat => (
              <button
                key={cat}
                type="button"
                onClick={() => setCatFilter(cat)}
                className={cn(
                  'shrink-0 rounded-full border px-2.5 py-1 text-[9.5px] font-bold transition',
                  catFilter === cat ? 'grad border-transparent text-white' : 'border-white/10 bg-white/[.03] text-[var(--muted)]',
                )}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="space-y-2.5">
            {filteredPaths.map(item => {
              const itemProgress = freshProgress(progress[item.id]);
              const pct = itemProgress.passed ? 1 : itemProgress.completedSteps.length / item.steps.length;
              const cat = resolveCategory(item);
              const lvl = resolveLevel(item);
              const mins = item.steps.reduce((sum, lesson) => sum + lesson.minutes, 0);
              return <div key={item.id} className="bento bento-tile relative p-3">
                <button onClick={() => openPath(item)} className="w-full text-left">
                  <div className="flex items-center gap-2.5 pr-8">
                    <span className="grad grid h-10 w-10 shrink-0 place-items-center rounded-xl text-[15px] font-bold text-white">{item.icon}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[12.5px] font-bold">{item.title}</span>
                      <span className="block text-[9.5px] text-[var(--muted)]">{item.subtitle}</span>
                      <span className="mt-1 flex flex-wrap gap-1">
                        <span className="rounded bg-white/[.06] px-1.5 py-0.5 text-[8.5px] font-semibold text-[var(--accent-2)]">{cat}</span>
                        <span className="rounded bg-white/[.05] px-1.5 py-0.5 text-[8.5px] text-[var(--muted)]">{lvl}</span>
                        {itemProgress.completedSteps.length > 0 && !itemProgress.passed && (
                          <span className="rounded bg-[color-mix(in_srgb,var(--warn)_18%,transparent)] px-1.5 py-0.5 text-[8.5px] font-bold text-[var(--warn)]">In progress</span>
                        )}
                      </span>
                    </span>
                    {itemProgress.passed ? <CheckCircle2 size={17} className="shrink-0 text-[var(--ok)]" /> : <ChevronRight size={17} className="shrink-0 text-[var(--muted)]" />}
                  </div>
                  <Progress value={pct} className="mt-2.5" />
                  <div className="mt-1.5 flex justify-between text-[9px] text-[var(--muted)]">
                    <span>{itemProgress.passed ? `Course cleared · best ${itemProgress.bestScore}/${item.checkpoint.length}` : `${itemProgress.completedSteps.length}/${item.steps.length} lessons · ${item.checkpoint.length}Q checkpoint`}</span>
                    <span>{mins} min</span>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={e => toggleStar(item.id, e)}
                  aria-label={itemProgress.starred ? `Unbookmark ${item.title}` : `Bookmark ${item.title}`}
                  className={cn('absolute right-2 top-2 grid h-9 w-9 place-items-center rounded-lg border border-white/10 transition', itemProgress.starred ? 'text-[var(--warn)]' : 'text-[var(--muted)] opacity-80')}
                >
                  {itemProgress.starred ? <Star size={13} fill="currentColor" /> : <Bookmark size={12} />}
                </button>
              </div>;
            })}
            {filteredPaths.length === 0 && (
              <p className="bento p-4 text-center text-[11px] text-[var(--muted)]">No courses match that filter.</p>
            )}
          </div>
        </>
      )}

      {screen === 'lesson' && path && step && (
        <>
          <div className="mb-2.5 flex items-center justify-between"><Chip tone="accent">{path.title}</Chip><span className="text-[10px] text-[var(--muted)]">Lesson {stepIndex + 1} of {path.steps.length}</span></div>
          <div className="mb-2.5 flex gap-1">
            {path.steps.map((s, idx) => {
              const done = saved.completedSteps.includes(idx);
              const active = idx === stepIndex;
              return (
                <button
                  key={s.title}
                  type="button"
                  onClick={() => setStepIndex(idx)}
                  aria-label={`Lesson ${idx + 1}: ${s.title}`}
                  className="flex h-6 flex-1 items-center"
                >
                  <span className={cn(
                    'block h-2 w-full rounded-full transition',
                    active ? 'bg-[var(--accent-2)]' : done ? 'bg-[var(--ok)]' : 'bg-white/15',
                  )} />
                </button>
              );
            })}
          </div>
          <div className="bento-hero mb-3 p-4">
            <div className="flex items-start justify-between gap-3">
              <div><p className="micro mb-1">{step.minutes} minute lesson · {resolveLevel(path)}</p><h2 className="text-[17px]">{step.title}</h2></div>
              <span className="grad grid h-10 w-10 shrink-0 place-items-center rounded-xl text-[15px] font-bold text-white">{path.icon}</span>
            </div>
            <div className="mt-3 space-y-2.5">{step.body.map((paragraph, index) => <p key={index} className="text-[12px] leading-relaxed text-[var(--ink)]">{paragraph}</p>)}</div>
            {step.example && (
              <div className="mt-3 rounded-xl border border-white/10 bg-white/[.04] p-2.5">
                <p className="micro mb-1 text-[var(--accent-2)]">Worked example</p>
                <p className="whitespace-pre-line text-[11px] leading-relaxed">{step.example}</p>
              </div>
            )}
            {step.keyTakeaway && (
              <div className="mt-2 rounded-xl border border-[var(--ok)]/25 bg-[color-mix(in_srgb,var(--ok)_8%,transparent)] p-2.5">
                <p className="micro mb-0.5 text-[var(--ok)]">Key takeaway</p>
                <p className="text-[11px] leading-relaxed">{step.keyTakeaway}</p>
              </div>
            )}
          </div>
          <div className="bento mb-3 space-y-2 p-3">
            <p className="micro">Your key note for this course</p>
            <textarea
              rows={2}
              value={saved.note ?? ''}
              onChange={e => setProgress(prev => ({ ...prev, [path.id]: { ...freshProgress(prev[path.id]), note: e.target.value } }))}
              placeholder="Jot down 1 formula, shortcut, or reminder from this track…"
              aria-label="Course personal reflection note"
              className="field text-[11px]"
            />
          </div>
          <div className="bento mb-3 p-3">
            <p className="micro mb-1">Put it into practice</p>
            <p className="text-[10.5px] leading-relaxed text-[var(--muted)]">{brand('Apply this rule in NOVA’s interactive practice module, then mark this lesson complete.')}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <Btn small onClick={() => onNavigate(path.tool.id, path.tool.target)}><BookOpen size={12} /> {path.tool.label}</Btn>
              <Btn small variant="ghost" onClick={() => { setQuizIndex(0); setPicked(null); setScore(0); setScreen('checkpoint'); }}>Jump to quiz ({path.checkpoint.length}Q)</Btn>
            </div>
          </div>
          <div className="flex gap-2">
            <Btn className="flex-1" disabled={stepIndex === 0} onClick={() => setStepIndex(index => Math.max(0, index - 1))}><ArrowLeft size={13} /> Previous</Btn>
            <Btn variant="grad" className="flex-1" onClick={markStep}>{stepIndex + 1 === path.steps.length ? 'Go to checkpoint' : saved.completedSteps.includes(stepIndex) ? 'Next lesson' : 'Complete (+5 XP)'} <ArrowRight size={13} /></Btn>
          </div>
        </>
      )}

      {screen === 'checkpoint' && path && question && (
        <>
          <div className="mb-3 flex items-center justify-between"><Chip tone="accent">{path.title} · checkpoint</Chip><span className="text-[10px] text-[var(--muted)]">{quizIndex + 1}/{path.checkpoint.length} · {score} correct</span></div>
          <Progress value={quizIndex / path.checkpoint.length} className="mb-3" />
          <div className="bento mb-3 p-3.5"><p className="micro mb-1.5">Checkpoint question {quizIndex + 1}</p><p className="text-[13px] font-semibold leading-relaxed">{question.q}</p></div>
          <div className="space-y-1.5">{question.o.map((option, index) => {
            const correct = picked !== null && index === question.a;
            const wrong = picked === index && index !== question.a;
            return <button key={`${index}-${option}`} onClick={() => answer(index)} disabled={picked !== null} className={cn('min-h-12 w-full rounded-xl border px-3 py-2 text-left text-[12px]', correct ? 'border-[var(--ok)] bg-[color-mix(in_srgb,var(--ok)_12%,transparent)]' : wrong ? 'border-[var(--bad)] bg-[color-mix(in_srgb,var(--bad)_12%,transparent)]' : 'border-white/10 bg-white/[.025]')}>{option}</button>;
          })}</div>
          {picked !== null && <div className="mt-3"><p className="mb-2 text-[10.5px] leading-relaxed text-[var(--muted)]">{question.why}</p><Btn variant="grad" className="w-full" onClick={nextQuestion}>{quizIndex + 1 === path.checkpoint.length ? 'See checkpoint result' : 'Next question'} <Check size={13} /></Btn></div>}
        </>
      )}

      {screen === 'result' && path && result && (
        <div className="bento-hero p-4 text-center"><Sparkles className="mx-auto mb-2 text-[var(--accent-2)]" size={22} />
          <Chip tone={result.passed ? 'ok' : 'warn'}>{result.passed ? 'Checkpoint cleared' : 'One more pass'}</Chip>
          <p className="grad-text mt-2 text-[36px] font-bold tabular">{result.score}/{result.total}</p>
          <p className="mx-auto mt-1 max-w-[290px] text-[10.5px] leading-relaxed text-[var(--muted)]">{result.passed ? `You completed ${path.title}. Your progress is saved on this device.` : `Review the lessons, then retry. You need ${Math.ceil(result.total * 0.75)} of ${result.total} correct answers to clear this checkpoint.`}</p>
          {result.passed && <p className="mt-2 text-[10px] font-semibold text-[var(--ok)]">{result.newlyPassed ? '+25 XP · Course complete' : 'Course already completed'}</p>}
          <div className="mt-4 grid grid-cols-2 gap-2">
            <Btn onClick={backToList}>All courses</Btn>
            {result.passed ? <Btn variant="grad" onClick={() => onNavigate(path.tool.id, path.tool.target)}>{path.tool.label}</Btn> : <Btn variant="grad" onClick={() => { setQuizIndex(0); setPicked(null); setScore(0); setResult(null); setScreen('checkpoint'); }}><RotateCcw size={12} /> Retry</Btn>}
          </div>
          {result.passed && (
            <Btn small variant="soft" className="mt-2 w-full" onClick={() => exportCertificate(path, Math.max(saved.bestScore, result.score), result.total)}>
              <Download size={12} /> Save Course Completion Note
            </Btn>
          )}
        </div>
      )}
    </ModuleShell>
  );
}
