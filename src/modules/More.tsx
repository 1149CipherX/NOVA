import { useEffect, useMemo, useState } from 'react';
import { BookOpen, Compass, Search, Grid3X3, Library, Sparkles, Gamepad2, Target, Wrench, X } from 'lucide-react';
import { ENTERTAINMENT_MODULE_IDS, GROUPS, MODULES, NOVA_PILLARS, PURPOSE_GROUPS, STUDY_MODULE_IDS, TOOLS_MODULE_IDS, isModuleAllowedInMode, moduleById, modulePillar, resolvedModeSet, type NovaPillarId } from '@/modules/registry';
import { SUBJECTS } from '@/data/subjects/study';
import { getExplorationCoverage } from '@/lib/activityBrain';
import { getSettings, saveSettings } from '@/lib/storage';
import { NovaMascot } from '@/components/NovaMascot';
import { Btn, ModuleShell, Section, useLocalState, type ModuleProps } from '@/components/ui';
import { brandText } from '@/lib/brand';

const STUDY_SECTIONS: { title: string; ids: string[] }[] = [
  { title: 'Subjects & Revision', ids: ['subjects', 'graphexplainer', 'review', 'studylibrary', 'exam', 'examprep', 'planner', 'customize'] },
  { title: 'ICS Sciences & Practice Labs', ids: ['mathlab', 'physicslab', 'formulas', 'speedcalc', 'studyhub', 'pythonlab', 'terminal', 'network', 'toolbox'] },
  { title: 'Riddles, Skills & Exam Support', ids: ['skills', 'lingua', 'brainteasers', 'psych', 'english', 'writinglab', 'docs', 'glossary', 'timelines', 'gk', 'worldmap', 'books', 'quickquiz', 'dailyquest', 'learningpaths', 'achievements', 'cyber', 'ethics', 'links', 'quran', 'notes', 'system', 'lifeos', 'careers', 'future'] },
];

const TOOLS_SECTIONS: { title: string; ids: string[] }[] = [
  { title: 'Workbench, Code & Network', ids: ['toolbox', 'pcconnect', 'msgvault', 'network', 'pythonlab', 'terminal', 'qr', 'image', 'mapvault'] },
  { title: 'Math, Docs, Cyber & System', ids: ['mathlab', 'physicslab', 'formulas', 'speedcalc', 'docs', 'notes', 'cyber', 'system', 'links', 'browser', 'customize'] },
];

const FUN_SECTIONS: { title: string; ids: string[] }[] = [
  { title: 'Games & Challenges', ids: ['arcade', 'chess', 'ludo'] },
  { title: 'Arroxy, Cinema & Leisure', ids: ['arroxy', 'cinema', 'media', 'worlddesk', 'browser', 'earth'] },
];

const GROUP_COLORS: Record<string, string> = {
  Study: 'bg-violet-500/18 text-[var(--accent-2)] border-violet-400/35',
  'Learning & Cyber': 'bg-cyan-500/18 text-[var(--ink)] border-cyan-400/35',
  'Games & Brain': 'bg-amber-500/18 text-[var(--ink)] border-amber-400/35',
  Tools: 'bg-emerald-500/18 text-[var(--ink)] border-emerald-400/35',
  System: 'bg-rose-500/18 text-[var(--ink)] border-rose-400/35',
  Faith: 'bg-teal-500/18 text-[var(--ink)] border-teal-400/35',
};

export default function More({ onBack, onNavigate, target }: ModuleProps) {
  const [query, setQuery] = useState('');
  const [pillar, setPillar] = useState<'all' | NovaPillarId>(
    target === 'core' || target === 'academy' || target === 'universe' ? target : 'all',
  );
  useEffect(() => {
    if (target === 'core' || target === 'academy' || target === 'universe') setPillar(target);
  }, [target]);
  const [settings, setSettings] = useState(getSettings);
  const [onlyNew, setOnlyNew] = useState(false);
  useEffect(() => {
    const sync = () => setSettings(getSettings());
    window.addEventListener('nova:settings', sync);
    return () => window.removeEventListener('nova:settings', sync);
  }, []);

  const mode = settings.contentMode;
  const [newBadgeMap] = useLocalState<Record<string, number>>('nova_new_badges', {});
  const [explorationState] = useLocalState('nova_exploration', {});
  const coverage = useMemo(() => getExplorationCoverage(mode, settings), [mode, settings, newBadgeMap, explorationState]);
  const newIds = useMemo(() => new Set(coverage.newIds), [coverage]);
  const term = query.trim().toLowerCase();
  const filtered = useMemo(
    () => MODULES.filter(m =>
      m.id !== 'home' && m.id !== 'more' &&
      isModuleAllowedInMode(m.id, mode, settings) &&
      (pillar === 'all' || modulePillar(m.id) === pillar) &&
      (!onlyNew || newIds.has(m.id)) &&
      (!term || `${m.name} ${m.desc} ${m.group}`.toLowerCase().includes(term)),
    ),
    [term, mode, pillar, settings, onlyNew, newIds],
  );
  const customExtraIds = (sections: { ids: string[] }[]) => {
    const listed = new Set(sections.flatMap(s => s.ids));
    return [...resolvedModeSet(mode, settings)].filter(id => id !== 'home' && id !== 'more' && id !== 'settings' && !listed.has(id));
  };

  // Dedicated single-purpose lock replaces directory cleanly with ONLY that purpose group (zero trace of other groups)
  if (settings.purposeLock && PURPOSE_GROUPS[settings.purposeLock]) {
    const group = PURPOSE_GROUPS[settings.purposeLock];
    const items = MODULES.filter(m =>
      m.id !== 'home' && m.id !== 'more' &&
      isModuleAllowedInMode(m.id, mode, settings) &&
      (!term || `${m.name} ${m.desc} ${m.group}`.toLowerCase().includes(term)),
    );
    return (
      <ModuleShell title={group.name} sub={`${items.length} sections · focused workspace`} onBack={onBack} icon={<Grid3X3 size={18} />}>
        <div className="relative mb-3">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder={`Search ${group.shortName.toLowerCase()}…`} aria-label={`Search ${group.name}`} className="field pl-9 pr-9" />
          {query && <button type="button" onClick={() => setQuery('')} aria-label="Clear search" className="absolute right-2.5 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center text-[var(--muted)]"><X size={14} /></button>}
        </div>
        <div className="grid grid-cols-2 gap-2">
          {items.map(m => (
            <button key={m.id} onClick={() => onNavigate(m.id)} className="bento bento-tile flex min-h-[68px] items-center gap-2.5 p-3 text-left">
              <m.icon size={18} className="shrink-0 text-[var(--accent-2)]" />
              <span className="min-w-0 flex-1">
                <span className="block text-[11px] font-semibold leading-tight">{brandText(m.name)}</span>
                <span className="mt-0.5 block line-clamp-2 text-[9px] leading-snug text-[var(--muted)]">{brandText(m.desc)}</span>
              </span>
            </button>
          ))}
        </div>
        {!items.length && <p className="bento p-4 text-center text-[11px] text-[var(--muted)]">No sections match that search.</p>}
      </ModuleShell>
    );
  }

  // Mode 2: Study mode completely replaces "More" with the ICS Study Vault
  if (mode === 'study') {
    const totalMcqs = SUBJECTS.reduce((sum, s) => sum + s.mcqs.length, 0);
    const totalWritten = SUBJECTS.reduce((sum, s) => sum + s.shortQ.length + s.longQ.length, 0);
    const matchMod = (id: string) => {
      const m = moduleById(id);
      if (!m || !isModuleAllowedInMode(id, 'study', settings)) return null;
      if (term && !`${m.name} ${m.desc} ${m.group}`.toLowerCase().includes(term)) return null;
      return m;
    };
    const extraCustom = customExtraIds(STUDY_SECTIONS).map(matchMod).filter((m): m is NonNullable<typeof m> => !!m);
    const studyCount = resolvedModeSet('study', settings).size || STUDY_MODULE_IDS.size;
    return (
      <ModuleShell title="Study Vault" sub={`7 HSSC-II ICS subjects · ${studyCount} modules · ${totalMcqs} MCQs · ${totalWritten} written`} onBack={onBack} icon={<Library size={18} />}>
        <div className="bento-hero mb-3 p-3.5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="micro flex items-center gap-1 text-[var(--accent-2)]"><Target size={12} /> FBISE HSSC-II ICS Readiness</p>
              <p className="mt-1 text-[13px] font-bold">{totalMcqs} Explained MCQs · {totalWritten} Short &amp; Long Prompts</p>
              <p className="mt-0.5 text-[10px] text-[var(--muted)]">Non-study games &amp; media modules are hidden (customisable in Settings).</p>
            </div>
            <Btn small onClick={() => saveSettings({ ...settings, contentMode: 'all', focusMode: false })}>Show all</Btn>
          </div>
          <div className="mt-2.5 grid grid-cols-2 gap-1.5">
            <Btn small variant="grad" onClick={() => onNavigate('exam')}>FBISE Timed Mock Paper</Btn>
            <Btn small variant="soft" onClick={() => onNavigate('examprep')}>Smart Focus &amp; Mistakes</Btn>
          </div>
        </div>

        <Section title="7 ICS Subjects">
          <div className="grid grid-cols-2 gap-1.5">
            {SUBJECTS.filter(s => !term || `${s.name} ${s.short}`.toLowerCase().includes(term)).map(s => (
              <button key={s.id} onClick={() => onNavigate('subjects', s.id)} className="bento bento-tile flex items-center gap-2.5 p-2.5 text-left">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-[10px] font-bold text-white" style={{ background: s.hue }}>{s.short}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[11px] font-semibold leading-tight">{s.name}</span>
                  <span className="text-[9px] text-[var(--muted)]">{s.mcqs.length} MCQ · {s.shortQ.length + s.longQ.length} Qs</span>
                </span>
              </button>
            ))}
          </div>
        </Section>

        <label className="relative mb-3 block">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search study material…" aria-label="Search study material" className="field pl-9" />
        </label>

        {[...STUDY_SECTIONS, ...(extraCustom.length ? [{ title: 'Custom Added to Study', ids: extraCustom.map(m => m.id) }] : [])].map(sec => {
          const items = sec.ids.map(matchMod).filter((m): m is NonNullable<typeof m> => !!m);
          if (!items.length) return null;
          return (
            <Section key={sec.title} title={sec.title}>
              <div className="grid grid-cols-2 gap-2">
                {items.map(m => (
                  <button key={m.id} onClick={() => onNavigate(m.id)} className="bento bento-tile flex min-h-[68px] items-center gap-2.5 p-3 text-left">
                    <m.icon size={18} className="shrink-0 text-[var(--accent-2)]" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[11px] font-semibold leading-tight">{brandText(m.name)}</span>
                      <span className="mt-0.5 block line-clamp-2 text-[9px] leading-snug text-[var(--muted)]">{brandText(m.desc)}</span>
                    </span>
                  </button>
                ))}
              </div>
            </Section>
          );
        })}
        {term && STUDY_SECTIONS.every(sec => sec.ids.every(id => !matchMod(id))) && !extraCustom.length && (
          <p className="bento p-4 text-center text-[11px] text-[var(--muted)]"><BookOpen size={14} className="mr-1 inline" />No study modules match that search.</p>
        )}
      </ModuleShell>
    );
  }

  // Mode 3: Tools mode completely replaces "More" with Tools Hub
  if (mode === 'tools') {
    const matchTool = (id: string) => {
      const m = moduleById(id);
      if (!m || !isModuleAllowedInMode(id, 'tools', settings)) return null;
      if (term && !`${m.name} ${m.desc} ${m.group}`.toLowerCase().includes(term)) return null;
      return m;
    };
    const extraCustom = customExtraIds(TOOLS_SECTIONS).map(matchTool).filter((m): m is NonNullable<typeof m> => !!m);
    const toolCount = resolvedModeSet('tools', settings).size || TOOLS_MODULE_IDS.size;
    return (
      <ModuleShell title="Tools Hub" sub={`${toolCount} utilities, code, LAN & doc tools`} onBack={onBack} icon={<Wrench size={18} />}>
        <div className="bento mb-3 flex items-center justify-between gap-2 border-[var(--accent)]/40 bg-[color-mix(in_srgb,var(--accent)_10%,transparent)] px-3 py-2">
          <span className="flex items-center gap-1.5 text-[10.5px] font-semibold">
            <Wrench size={13} className="text-[var(--accent-2)]" /> Tools Workbench · customisable in Settings
          </span>
          <Btn small onClick={() => saveSettings({ ...settings, contentMode: 'all', focusMode: false })}>Show all</Btn>
        </div>

        <div className="relative mb-3">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search tools & labs…" aria-label="Search tools" className="field pl-9 pr-9" />
          {query && <button type="button" onClick={() => setQuery('')} aria-label="Clear search" className="absolute right-2.5 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center text-[var(--muted)]"><X size={14} /></button>}
        </div>

        {[...TOOLS_SECTIONS, ...(extraCustom.length ? [{ title: 'Custom Added to Tools', ids: extraCustom.map(m => m.id) }] : [])].map(sec => {
          const items = sec.ids.map(matchTool).filter((m): m is NonNullable<typeof m> => !!m);
          if (!items.length) return null;
          return (
            <Section key={sec.title} title={sec.title}>
              <div className="grid grid-cols-2 gap-2">
                {items.map(m => (
                  <button key={m.id} onClick={() => onNavigate(m.id)} className="bento bento-tile flex min-h-[68px] items-center gap-2.5 p-3 text-left">
                    <m.icon size={18} className="shrink-0 text-[var(--accent-2)]" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[11px] font-semibold leading-tight">{brandText(m.name)}</span>
                      <span className="mt-0.5 block line-clamp-2 text-[9px] leading-snug text-[var(--muted)]">{brandText(m.desc)}</span>
                    </span>
                  </button>
                ))}
              </div>
            </Section>
          );
        })}
        {term && TOOLS_SECTIONS.every(sec => sec.ids.every(id => !matchTool(id))) && !extraCustom.length && (
          <p className="bento p-4 text-center text-[11px] text-[var(--muted)]">No tools match that search.</p>
        )}
      </ModuleShell>
    );
  }

  // Mode 4: Entertainment mode completely replaces "More" with Entertainment Hub
  if (mode === 'entertainment') {
    const matchFun = (id: string) => {
      const m = moduleById(id);
      if (!m || !isModuleAllowedInMode(id, 'entertainment', settings)) return null;
      if (term && !`${m.name} ${m.desc} ${m.group}`.toLowerCase().includes(term)) return null;
      return m;
    };
    const extraCustom = customExtraIds(FUN_SECTIONS).map(matchFun).filter((m): m is NonNullable<typeof m> => !!m);
    const funCount = resolvedModeSet('entertainment', settings).size || ENTERTAINMENT_MODULE_IDS.size;
    return (
      <ModuleShell title="Entertainment Hub" sub={`${funCount} games, Arroxy, media & leisure modules`} onBack={onBack} icon={<Sparkles size={18} />}>
        <div className="bento mb-3 flex items-center justify-between gap-2 border-[var(--accent)]/40 bg-[color-mix(in_srgb,var(--accent)_10%,transparent)] px-3 py-2">
          <span className="flex items-center gap-1.5 text-[10.5px] font-semibold">
            <Gamepad2 size={13} className="text-[var(--accent-2)]" /> Entertainment Mode · study sections hidden
          </span>
          <Btn small onClick={() => saveSettings({ ...settings, contentMode: 'all', focusMode: false })}>Show all</Btn>
        </div>

        <div className="relative mb-3">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search games & media…" aria-label="Search games and media" className="field pl-9 pr-9" />
          {query && <button type="button" onClick={() => setQuery('')} aria-label="Clear search" className="absolute right-2.5 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center text-[var(--muted)]"><X size={14} /></button>}
        </div>

        {[...FUN_SECTIONS, ...(extraCustom.length ? [{ title: 'Custom Added to Fun', ids: extraCustom.map(m => m.id) }] : [])].map(sec => {
          const items = sec.ids.map(matchFun).filter((m): m is NonNullable<typeof m> => !!m);
          if (!items.length) return null;
          return (
            <Section key={sec.title} title={sec.title}>
              <div className="grid grid-cols-2 gap-2">
                {items.map(m => (
                  <button key={m.id} onClick={() => onNavigate(m.id)} className="bento bento-tile flex min-h-[68px] items-center gap-2.5 p-3 text-left">
                    <m.icon size={18} className="shrink-0 text-[var(--accent-2)]" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[11px] font-semibold leading-tight">{brandText(m.name)}</span>
                      <span className="mt-0.5 block line-clamp-2 text-[9px] leading-snug text-[var(--muted)]">{brandText(m.desc)}</span>
                    </span>
                  </button>
                ))}
              </div>
            </Section>
          );
        })}
        {term && FUN_SECTIONS.every(sec => sec.ids.every(id => !matchFun(id))) && !extraCustom.length && (
          <p className="bento p-4 text-center text-[11px] text-[var(--muted)]">No games or entertainment modules match that search.</p>
        )}
      </ModuleShell>
    );
  }

  // Mode 1: All (default) — Complete directory organized by NOVA Core / Academy / Universe + groups
  const activePillarMeta = pillar === 'all' ? null : NOVA_PILLARS.find(p => p.id === pillar);
  const nextUnexplored = coverage.unexplored[0];
  return <ModuleShell title={activePillarMeta ? brandText(activePillarMeta.name) : 'More'} sub={activePillarMeta ? brandText(activePillarMeta.desc) : brandText('NOVA Core · NOVA Academy · NOVA Universe')} onBack={onBack} icon={<Grid3X3 size={18} />}>
    <div className="bento mb-2.5 flex flex-wrap items-center justify-between gap-2 px-3 py-2" data-testid="more-exploration-bar">
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1 text-[10px] font-bold text-[var(--accent-2)]">
          <Compass size={12} /> Explored {coverage.visitedCount}/{coverage.total} sections ({coverage.pct}%)
        </p>
        <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/10">
          <div className="grad h-full rounded-full" style={{ width: `${Math.max(2, coverage.pct)}%` }} />
        </div>
      </div>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          aria-pressed={onlyNew}
          onClick={() => setOnlyNew(v => !v)}
          className={`min-h-8 rounded-lg border px-2.5 py-1 text-[10px] font-bold ${onlyNew ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]'}`}
        >
          New only ({coverage.newIds.length})
        </button>
        {nextUnexplored && (
          <button
            type="button"
            onClick={() => onNavigate(nextUnexplored.id)}
            className="grad min-h-8 rounded-lg px-2.5 py-1 text-[10px] font-bold text-white"
          >
            Try next
          </button>
        )}
      </div>
    </div>
    <div className="mb-2.5 flex flex-wrap gap-1.5" role="group" aria-label={brandText('NOVA Pillars')}>
      <button type="button" onClick={() => setPillar('all')} className={`min-h-8 rounded-xl border px-2.5 py-1.5 text-[10px] font-bold ${pillar === 'all' ? 'grad border-transparent text-white' : 'bento border-white/10 text-[var(--muted)]'}`}>
        All Modules
      </button>
      {NOVA_PILLARS.map(p => (
        <button key={p.id} type="button" onClick={() => setPillar(p.id)} className={`min-h-8 rounded-xl border px-2.5 py-1.5 text-[10px] font-bold ${pillar === p.id ? 'grad border-transparent text-white' : 'bento border-white/10 text-[var(--muted)]'}`}>
          {brandText(p.name)}
        </button>
      ))}
    </div>
    <div className="relative mb-3"><Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search modules…" aria-label="Search modules" className="field pl-9 pr-9" />{query && <button type="button" onClick={() => setQuery('')} aria-label="Clear search" className="absolute right-2.5 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center text-[var(--muted)]"><X size={14} /></button>}</div>
    {GROUPS.map(group => {
      const items = filtered.filter(m => m.group === group);
      if (!items.length) return null;
      const badge = GROUP_COLORS[group] ?? 'bg-white/10 text-[var(--accent-2)] border-white/10';
      return (
        <section key={group} className="mb-4">
          <h2 className="micro mb-2 flex items-center gap-1.5">{group} <span className="rounded-full bg-white/[.06] px-1.5 py-0.5 text-[8px] font-bold">{items.length}</span></h2>
          <div className="grid grid-cols-2 gap-2">
            {items.map(m => {
              const isNew = newIds.has(m.id);
              return (
                <button key={m.id} onClick={() => onNavigate(m.id)} className="bento bento-tile flex min-h-[68px] items-center gap-2.5 p-3 text-left">
                  <span className={`nova-cat-badge grid h-9 w-9 shrink-0 place-items-center rounded-xl border ${badge}`}><m.icon size={17} /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[11px] font-semibold leading-tight">{brandText(m.name)}</span>
                    <span className="mt-0.5 flex items-start gap-1">
                      {isNew && <span className="mt-px shrink-0 rounded-full bg-[var(--accent)]/20 px-1.5 py-0.5 text-[7.5px] font-bold leading-none text-[var(--accent-2)]">New</span>}
                      <span className="line-clamp-2 text-[9px] leading-snug text-[var(--muted)]">{brandText(m.desc)}</span>
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      );
    })}
    {!filtered.length && <div className="bento p-4 text-center"><NovaMascot emotion="thinking" size={44} className="mx-auto mb-1" /><p className="text-[11px] text-[var(--muted)]">No modules match that filter.</p></div>}
  </ModuleShell>;
}
