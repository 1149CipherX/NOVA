import { useMemo, useState } from 'react';
import {
  Award, CheckCircle2, Compass, Download, Flame, Lightbulb,
  RotateCcw, Search, Sparkles, Target, X,
} from 'lucide-react';
import { Btn, Chip, ModuleShell, Progress, Section, Tabs, useLocalState, type ModuleProps } from '@/components/ui';
import { SKILL_CATEGORIES, SKILL_TRACKS, type SkillCategory, type SkillTrack } from '@/data/knowledge/skillsData';
import { addXp } from '@/lib/xp';
import { dayKey, download, haptic, playChime, toast } from '@/lib/utils';
import { useBrand } from '@/lib/brand';
import { cn } from '@/utils/cn';

interface SkillProgressState {
  completedSteps: string[];
  solvedScenarios: string[];
  notes: Record<string, string>;
}

const DEFAULT_PROGRESS: SkillProgressState = {
  completedSteps: [],
  solvedScenarios: [],
  notes: {},
};

const totalStepsCount = SKILL_TRACKS.reduce((sum, t) => sum + t.steps.length, 0);
const totalScenariosCount = SKILL_TRACKS.reduce((sum, t) => sum + t.scenarios.length, 0);

const scenarioKey = (skillId: string, idx: number) => `${skillId}::s${idx}`;

export default function SkillsLab({ onBack, target }: ModuleProps) {
  const b = useBrand();
  const [progress, setProgress] = useLocalState<SkillProgressState>('nova_skills_progress', DEFAULT_PROGRESS);
  const [tab, setTab] = useState<'learn' | 'practice' | 'roadmap'>('learn');
  const [cat, setCat] = useState<SkillCategory | 'All'>('All');
  const [query, setQuery] = useState('');

  const initialSkill = SKILL_TRACKS.find(t => t.id === target)?.id ?? SKILL_TRACKS[0].id;
  const [activeSkillId, setActiveSkillId] = useState<string>(initialSkill);
  const [scenarioPick, setScenarioPick] = useState<Record<string, number>>({});
  const [arenaIdx, setArenaIdx] = useState(0);
  const [arenaPick, setArenaPick] = useState<number | null>(null);

  const visibleTracks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SKILL_TRACKS.filter(t => {
      if (cat !== 'All' && t.category !== cat) return false;
      if (!q) return true;
      return `${t.title} ${t.tagline} ${t.outcome} ${t.steps.map(s => `${s.heading} ${s.framework}`).join(' ')}`
        .toLowerCase()
        .includes(q);
    });
  }, [cat, query]);

  const activeSkill: SkillTrack =
    visibleTracks.find(t => t.id === activeSkillId) ??
    SKILL_TRACKS.find(t => t.id === activeSkillId) ??
    visibleTracks[0] ??
    SKILL_TRACKS[0];

  const completedCount = progress.completedSteps.length;
  const scenariosCleared = progress.solvedScenarios.length;
  const masteryPct = Math.round(((completedCount + scenariosCleared) / Math.max(1, totalStepsCount + totalScenariosCount)) * 100);

  const skillDoneSteps = (t: SkillTrack) => t.steps.filter(s => progress.completedSteps.includes(s.id)).length;
  const skillDoneScenarios = (t: SkillTrack) => t.scenarios.filter((_, i) => progress.solvedScenarios.includes(scenarioKey(t.id, i))).length;

  const toggleStep = (stepId: string, heading: string) => {
    const already = progress.completedSteps.includes(stepId);
    haptic(10);
    if (already) {
      setProgress(p => ({ ...p, completedSteps: p.completedSteps.filter(x => x !== stepId) }));
      return;
    }
    setProgress(p => ({ ...p, completedSteps: [...p.completedSteps, stepId] }));
    addXp(5, 'Skill step practiced');
    playChime('ok');
    toast('Skill step practiced · +5 XP', { body: heading });
  };

  const answerScenario = (skillId: string, idx: number, choice: number, expected: number) => {
    const k = scenarioKey(skillId, idx);
    setScenarioPick(prev => ({ ...prev, [k]: choice }));
    if (choice !== expected) {
      haptic(20);
      return;
    }
    haptic(12);
    if (!progress.solvedScenarios.includes(k)) {
      setProgress(p => ({ ...p, solvedScenarios: [...p.solvedScenarios, k] }));
      addXp(15, 'Skill scenario cleared');
      playChime('win');
      toast('Scenario mastered · +15 XP');
    }
  };

  const allScenarios = useMemo(
    () => SKILL_TRACKS.flatMap(t => t.scenarios.map((sc, idx) => ({ track: t, sc, idx, key: scenarioKey(t.id, idx) }))),
    [],
  );
  const currentArena = allScenarios[arenaIdx % allScenarios.length];

  const exportSkillPlan = () => {
    const lines = [
      `# ${b('NOVA Personal Skills Roadmap')} (${dayKey()})`,
      `Mastery: ${masteryPct}% (${completedCount}/${totalStepsCount} steps · ${scenariosCleared}/${totalScenariosCount} scenarios)`,
      '',
      ...SKILL_TRACKS.map(t => {
        const note = progress.notes[t.id]?.trim();
        return [
          `## ${t.title} [${t.category} · ${skillDoneSteps(t)}/${t.steps.length}]`,
          `Outcome: ${t.outcome}`,
          ...t.steps.map(s => `- [${progress.completedSteps.includes(s.id) ? 'x' : ' '}] ${s.heading}: ${s.microDrill}`),
          ...(note ? [`Personal Note: ${note}`] : []),
          '',
        ].join('\n');
      }),
    ].join('\n');
    download(`nova-skills-roadmap-${dayKey()}.md`, lines, 'text/markdown');
  };

  return (
    <ModuleShell
      title="Skills Studio"
      sub={`${SKILL_TRACKS.length} life & tech skills · frameworks · drills`}
      onBack={onBack}
      icon={<Compass size={17} />}
    >
      {/* Hero Summary */}
      <div className="bento-hero mb-3 p-3.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <p className="micro flex items-center gap-1 text-[var(--accent-2)]">
              <Sparkles size={11} /> Practical Skill Mastery
            </p>
            <p className="mt-0.5 text-[14px] font-bold">
              {completedCount}/{totalStepsCount} skills practiced · {scenariosCleared}/{totalScenariosCount} drills cleared
            </p>
            <p className="mt-0.5 text-[9.5px] text-[var(--muted)]">
              Real-world communication, deep focus, debugging, prompting, finance &amp; exam composure.
            </p>
          </div>
          <Chip tone={masteryPct >= 75 ? 'ok' : 'accent'}>{masteryPct}%</Chip>
        </div>
        <Progress value={masteryPct / 100} className="mt-2.5" />
      </div>

      <Tabs
        tabs={[
          { id: 'learn', label: 'Skill Tracks (8)' },
          { id: 'practice', label: `Scenario Arena (${allScenarios.length})` },
          { id: 'roadmap', label: 'My Progress' },
        ]}
        active={tab}
        onChange={v => setTab(v as 'learn' | 'practice' | 'roadmap')}
      />

      {tab === 'learn' && (
        <div className="mt-3 space-y-3">
          {/* Search + category filter */}
          <div className="relative">
            <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search skills (PREP, Pomodoro, Python debug, OTP, Focus…)"
              aria-label="Search skills"
              className="field pl-9 pr-9"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear skill search"
                className="absolute right-2.5 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center text-[var(--muted)]"
              >
                <X size={13} />
              </button>
            )}
          </div>

          <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5">
            {(['All', ...SKILL_CATEGORIES] as const).map(c => (
              <button
                key={c}
                type="button"
                onClick={() => setCat(c)}
                className={cn(
                  'shrink-0 rounded-full border px-3 py-1 text-[10px] font-bold',
                  cat === c ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]',
                )}
              >
                {c}
              </button>
            ))}
          </div>

          {/* Horizontal Skill Selector Cards */}
          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
            {visibleTracks.map(t => {
              const selected = activeSkill.id === t.id;
              const done = skillDoneSteps(t);
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveSkillId(t.id)}
                  className={cn(
                    'bento shrink-0 w-[168px] p-2.5 text-left transition',
                    selected && 'border-2',
                  )}
                  style={{
                    borderColor: selected ? t.accent : undefined,
                    background: selected ? `color-mix(in srgb, ${t.accent} 13%, var(--surface))` : undefined,
                  }}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="rounded-md px-1.5 py-0.5 text-[8px] font-bold text-white" style={{ background: t.accent }}>
                      {t.category}
                    </span>
                    <span className="text-[9px] font-bold text-[var(--muted)] tabular">{done}/{t.steps.length}</span>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-[11px] font-bold leading-snug">{t.title}</p>
                </button>
              );
            })}
          </div>

          {!visibleTracks.length ? (
            <div className="bento p-5 text-center text-[11px] text-[var(--muted)]">
              No skills match “{query}”. Try clearing the filter.
            </div>
          ) : (
            <>
              {/* Active Skill Header */}
              <div className="bento p-3.5" style={{ borderColor: `${activeSkill.accent}55` }}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="micro" style={{ color: activeSkill.accent }}>
                      {activeSkill.category} · {activeSkill.level}
                    </p>
                    <h2 className="mt-0.5 text-[15px] font-bold">{activeSkill.title}</h2>
                  </div>
                  <Chip tone={skillDoneSteps(activeSkill) === activeSkill.steps.length ? 'ok' : 'accent'}>
                    {skillDoneSteps(activeSkill)}/{activeSkill.steps.length} done
                  </Chip>
                </div>
                <p className="mt-1 text-[10.5px] leading-relaxed text-[var(--muted)]">{activeSkill.tagline}</p>
                <div className="mt-2 rounded-xl border border-white/10 bg-white/[.03] px-2.5 py-2 text-[10px]">
                  <span className="font-bold text-[var(--accent-2)]">Target Outcome: </span>
                  {activeSkill.outcome}
                </div>
              </div>

              {/* Actionable Playbook Steps */}
              <Section title="Playbook & Hands-On Micro Drills">
                <div className="space-y-2.5">
                  {activeSkill.steps.map((st, idx) => {
                    const checked = progress.completedSteps.includes(st.id);
                    return (
                      <div
                        key={st.id}
                        className="bento p-3"
                        style={{ borderColor: checked ? 'var(--ok)' : undefined }}
                      >
                        <div className="flex items-start gap-2.5">
                          <button
                            type="button"
                            onClick={() => toggleStep(st.id, st.heading)}
                            aria-label={`Mark ${st.heading} practiced`}
                            aria-pressed={checked}
                            className={cn(
                              'mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg border text-[11px] font-bold transition',
                              checked ? 'border-[var(--ok)] bg-[var(--ok)] text-white' : 'border-white/15 bg-white/[.04] text-[var(--muted)]',
                            )}
                          >
                            {checked ? <CheckCircle2 size={14} /> : idx + 1}
                          </button>
                          <div className="min-w-0 flex-1">
                            <p className="text-[12px] font-bold">{st.heading}</p>
                            <p className="mt-1 text-[10.5px] font-semibold text-[var(--accent-2)]">{st.framework}</p>
                            <p className="mt-1 text-[10.5px] leading-relaxed text-[var(--ink)]">{st.howTo}</p>
                            <div className="mt-2 rounded-lg border border-white/10 bg-white/[.03] px-2.5 py-1.5 text-[10px] leading-relaxed text-[var(--muted)]">
                              <b className="text-[var(--ink)]">Example:</b> {st.example}
                            </div>
                            <div className="mt-2 flex items-start gap-1.5 rounded-lg border border-[var(--accent-2)]/30 bg-[color-mix(in_srgb,var(--accent-2)_9%,transparent)] px-2.5 py-1.5 text-[10px]">
                              <Flame size={12} className="mt-0.5 shrink-0 text-[var(--accent-2)]" />
                              <span><b>60s Action:</b> {st.microDrill}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Section>

              {/* Embedded Skill Check Scenarios */}
              <Section title={`Decision Check (${skillDoneScenarios(activeSkill)}/${activeSkill.scenarios.length})`}>
                <div className="space-y-2.5">
                  {activeSkill.scenarios.map((sc, i) => {
                    const k = scenarioKey(activeSkill.id, i);
                    const picked = scenarioPick[k];
                    const solved = progress.solvedScenarios.includes(k);
                    return (
                      <div key={k} className="bento p-3">
                        <p className="text-[11.5px] font-bold leading-snug">{sc.prompt}</p>
                        <div className="mt-2 space-y-1.5">
                          {sc.options.map((opt, oi) => {
                            const isPicked = picked === oi;
                            const isRight = oi === sc.answer;
                            const showResult = picked !== undefined;
                            return (
                              <button
                                key={oi}
                                type="button"
                                onClick={() => answerScenario(activeSkill.id, i, oi, sc.answer)}
                                className={cn(
                                  'w-full rounded-xl border px-3 py-2 text-left text-[10.5px] transition',
                                  showResult && isRight && 'border-[var(--ok)] bg-[color-mix(in_srgb,var(--ok)_16%,transparent)] font-semibold',
                                  showResult && isPicked && !isRight && 'border-[var(--bad)] bg-[color-mix(in_srgb,var(--bad)_14%,transparent)]',
                                  (!showResult || (!isRight && !isPicked)) && 'border-white/10 bg-white/[.03]',
                                )}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                        {(picked !== undefined || solved) && (
                          <p className="mt-2 rounded-lg bg-white/[.04] p-2 text-[10px] leading-relaxed text-[var(--muted)]">
                            <b className="text-[var(--ok)]">Why:</b> {sc.why}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </Section>

              {/* Personal Reflection Note per Skill */}
              <Section title="Your Action Note (Backed Up)">
                <textarea
                  rows={2}
                  value={progress.notes[activeSkill.id] ?? ''}
                  onChange={e => setProgress(p => ({ ...p, notes: { ...p.notes, [activeSkill.id]: e.target.value } }))}
                  placeholder={`Where will you apply "${activeSkill.title}" this week?`}
                  aria-label="Personal skill note"
                  className="field text-[11px]"
                />
              </Section>
            </>
          )}
        </div>
      )}

      {tab === 'practice' && currentArena && (
        <div className="mt-3 space-y-3">
          <div className="bento-hero p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="micro text-[var(--accent-2)]">
                Scenario {(arenaIdx % allScenarios.length) + 1} / {allScenarios.length} · {currentArena.track.category}
              </span>
              <Chip tone="accent">{currentArena.track.title}</Chip>
            </div>
            <p className="mt-2 text-[13px] font-bold leading-snug">{currentArena.sc.prompt}</p>
            <div className="mt-3 space-y-1.5">
              {currentArena.sc.options.map((opt, oi) => {
                const answered = arenaPick !== null;
                const isRight = oi === currentArena.sc.answer;
                const isPicked = arenaPick === oi;
                return (
                  <button
                    key={oi}
                    type="button"
                    onClick={() => {
                      setArenaPick(oi);
                      answerScenario(currentArena.track.id, currentArena.idx, oi, currentArena.sc.answer);
                    }}
                    className={cn(
                      'w-full rounded-xl border px-3 py-2.5 text-left text-[11px] transition',
                      answered && isRight && 'border-[var(--ok)] bg-[color-mix(in_srgb,var(--ok)_16%,transparent)] font-semibold',
                      answered && isPicked && !isRight && 'border-[var(--bad)] bg-[color-mix(in_srgb,var(--bad)_14%,transparent)]',
                      (!answered || (!isRight && !isPicked)) && 'border-white/10 bg-white/[.04]',
                    )}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {arenaPick !== null && (
              <div className="mt-3 rounded-xl border border-white/10 bg-white/[.04] p-2.5 text-[10.5px] leading-relaxed">
                <span className="font-bold text-[var(--ok)]"><Lightbulb size={12} className="mr-1 inline" />Principle: </span>
                {currentArena.sc.why}
              </div>
            )}
            <div className="mt-3 flex gap-2">
              <Btn
                small
                variant="soft"
                onClick={() => {
                  setActiveSkillId(currentArena.track.id);
                  setTab('learn');
                }}
              >
                Open Playbook
              </Btn>
              <Btn
                small
                variant="grad"
                className="ml-auto"
                onClick={() => {
                  setArenaPick(null);
                  setArenaIdx(i => (i + 1) % allScenarios.length);
                }}
              >
                Next Scenario →
              </Btn>
            </div>
          </div>
        </div>
      )}

      {tab === 'roadmap' && (
        <div className="mt-3 space-y-2.5">
          <div className="bento flex flex-wrap items-center justify-between gap-2 p-3">
            <div>
              <p className="text-[12px] font-bold">Overall Skill Readiness: {masteryPct}%</p>
              <p className="text-[9.5px] text-[var(--muted)]">Stored offline &amp; included inside {b('NOVA backups.')}</p>
            </div>
            <div className="flex gap-1.5">
              <Btn small variant="grad" onClick={exportSkillPlan}>
                <Download size={12} /> Export .md
              </Btn>
              <Btn
                small
                onClick={() => {
                  setProgress(DEFAULT_PROGRESS);
                  setScenarioPick({});
                  setArenaPick(null);
                  toast('Skills progress reset');
                }}
              >
                <RotateCcw size={12} /> Reset
              </Btn>
            </div>
          </div>

          {SKILL_TRACKS.map(t => {
            const done = skillDoneSteps(t);
            const scDone = skillDoneScenarios(t);
            const pct = Math.round(((done + scDone) / (t.steps.length + t.scenarios.length)) * 100);
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setActiveSkillId(t.id);
                  setTab('learn');
                }}
                className="bento bento-tile w-full p-3 text-left"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <span className="text-[8.5px] font-bold uppercase tracking-wider" style={{ color: t.accent }}>{t.category}</span>
                    <p className="truncate text-[12px] font-bold">{t.title}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {pct === 100 && <Award size={14} className="text-[var(--ok)]" />}
                    <Chip tone={pct === 100 ? 'ok' : pct > 0 ? 'accent' : 'muted'}>{pct}%</Chip>
                  </div>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full rounded-full transition-all" style={{ width: `${Math.max(4, pct)}%`, background: t.accent }} />
                </div>
                <p className="mt-1.5 flex items-center justify-between text-[9px] text-[var(--muted)]">
                  <span><Target size={10} className="mr-1 inline" />{done}/{t.steps.length} actions · {scDone}/{t.scenarios.length} drills</span>
                  {progress.notes[t.id]?.trim() && <span className="text-[var(--accent-2)]">Note saved ✓</span>}
                </p>
              </button>
            );
          })}
        </div>
      )}
    </ModuleShell>
  );
}
