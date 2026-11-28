import { FunctionSquare, Play, RotateCcw, Star, Lightbulb } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { FORMULAS, PHYSICS_CONSTANTS, type Formula } from '@/data/subjects/formulas';
import { FORMULA_DETAILS, FORMULA_MEMORY_HOOKS, FORMULA_TECHNIQUES, FORMULA_VARIABLE_QUIZ } from '@/data/subjects/formulaLearning';
import { addXp } from '@/lib/xp';
import { haptic, seededShuffle, hashStr } from '@/lib/utils';
import { Accordion, Btn, Chip, ModuleShell, Section, Tabs, useLocalState, type ModuleProps } from '@/components/ui';
import { FormulaMemoryVisuals } from '@/components/StudyVisuals';
import { MathText } from '@/components/MathText';

export function FormulaVault({ onBack, target }: ModuleProps) {
  const [tab, setTab] = useState<'browse' | 'tricks' | 'favourites' | 'revision' | 'quiz' | 'arena'>(
    target === 'arena' ? 'arena' : target === 'tricks' ? 'tricks' : 'browse',
  );
  const [q, setQ] = useState('');
  const [subj, setSubj] = useState<'All' | 'Math' | 'Physics' | 'CS'>('All');
  const [flipped, setFlipped] = useState<string | null>(null);
  const [favourites, setFavourites] = useLocalState<string[]>('nova_formula_favourites', []);
  const matching = FORMULAS.filter(f => (subj === 'All' || f.s === subj) && (f.n + f.e + f.t).toLowerCase().includes(q.toLowerCase()));
  const list = tab === 'favourites' ? matching.filter(f => favourites.includes(f.s + '|' + f.n)) : matching;
  const topics = [...new Set(list.map(f => `${f.s} · ${f.t}`))];
  const toggleFavourite = (f: Formula) => {
    const key = f.s + '|' + f.n;
    setFavourites(old => old.includes(key) ? old.filter(x => x !== key) : [...old, key]);
    haptic(8);
  };
  return (
    <ModuleShell title="Formula Vault" sub={`${FORMULAS.length} formulas · ${FORMULA_TECHNIQUES.length} memory tricks · arena`} onBack={onBack} icon={<FunctionSquare size={17} />}>
      <Tabs tabs={[{ id: 'browse', label: 'Browse' }, { id: 'tricks', label: `Memory tricks (${FORMULA_TECHNIQUES.length})` }, { id: 'favourites', label: `Saved (${favourites.length})` }, { id: 'revision', label: 'Revision notes' }, { id: 'quiz', label: 'Variable quiz' }, { id: 'arena', label: 'Practice arena' }]} active={tab} onChange={setTab} />
      {(tab === 'browse' || tab === 'favourites') && (
        <>
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search formulas, topics or subjects…" className="field mb-2" aria-label="Search formulas" />
          <div className="mb-3 flex gap-1.5">{(['All', 'Math', 'Physics', 'CS'] as const).map(s => (
            <button key={s} onClick={() => setSubj(s)} className={`min-h-9 flex-1 rounded-lg border text-[11px] font-bold ${subj === s ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]'}`}>{s}</button>
          ))}</div>
          <p className="micro mb-2">{list.length} shown · tap a formula to reveal memory tricks & notes · star to save</p>
          {topics.map(t => (
            <Section key={t} title={t}>
              <div className="space-y-1.5">
                {list.filter(f => `${f.s} · ${f.t}` === t).map(f => {
                  const key = f.s + '|' + f.n;
                  const open = flipped === key;
                  const saved = favourites.includes(key);
                  return (
                    <div key={key} className="bento p-2">
                      <div className="flex items-center gap-2">
                        <button onClick={() => setFlipped(open ? null : key)} aria-expanded={open} className="flex min-h-9 min-w-0 flex-1 items-center justify-between gap-2 text-left">
                          <span className="min-w-0 flex-1 text-[11.5px] font-semibold">{f.n}{FORMULA_MEMORY_HOOKS[f.n] ? <Lightbulb size={11} className="ml-1 inline text-[var(--warn)]" /> : null}</span>
                          <span className={`text-right text-[11.5px] ${open ? 'text-[var(--accent-2)]' : 'select-none blur-[5px] text-[var(--muted)]'}`}><MathText text={f.e} autoMath /></span>
                        </button>
                        <button onClick={() => toggleFavourite(f)} aria-label={saved ? `Remove ${f.n} from saved formulas` : `Save ${f.n}`} aria-pressed={saved} className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-[var(--warn)]">
                          <Star size={15} className={saved ? 'fill-current' : ''} />
                        </button>
                      </div>
                      {open && <FormulaDetailPanel formula={f} />}
                    </div>
                  );
                })}
              </div>
            </Section>
          ))}
          {list.length === 0 && <div className="bento p-4 text-center text-[11px] text-[var(--muted)]">{tab === 'favourites' ? 'No saved formulas match this filter yet. Star a formula in Browse to save it.' : 'No formulas match this search.'}</div>}
        </>
      )}
      {tab === 'tricks' && <FormulaMemoryTricks />}
      {tab === 'revision' && <FormulaRevision />}
      {tab === 'quiz' && <FormulaVariableQuiz />}
      {tab === 'arena' && <FormulaArena />}
    </ModuleShell>
  );
}

function FormulaMemoryTricks() {
  const [filter, setFilter] = useState<'All' | 'Math' | 'Physics' | 'CS' | 'Universal'>('All');
  const shown = FORMULA_TECHNIQUES.filter(t => filter === 'All' || t.subject === filter);
  return (
    <div className="space-y-3">
      <div className="bento-hero p-3.5">
        <p className="micro flex items-center gap-1 text-[var(--accent-2)]"><Lightbulb size={11} /> Conceptual recall, not blind cramming</p>
        <p className="mt-1 text-[12px] font-bold">Visual mnemonics, Magic Hexagon &amp; derivation bridges</p>
        <p className="mt-1 text-[10px] leading-relaxed text-[var(--muted)]">Master one core pattern per family so you can reconstruct formulas under exam pressure without sign mistakes.</p>
      </div>
      <FormulaMemoryVisuals />
      <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
        {(['All', 'Math', 'Physics', 'CS', 'Universal'] as const).map(s => (
          <button key={s} onClick={() => setFilter(s)} className={`shrink-0 rounded-full border px-3 py-1.5 text-[10px] font-bold ${filter === s ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]'}`}>{s}</button>
        ))}
      </div>
      {shown.map(tech => (
        <Accordion key={tech.id} title={<span><Chip tone="accent" className="mr-1.5">{tech.subject}</Chip>{tech.title}</span>}>
          <p className="rounded-lg bg-white/[.04] p-2 font-mono text-[11px] text-[var(--accent-2)]">{tech.pattern}</p>
          <p className="mt-2 text-[11px] leading-relaxed">{tech.howItWorks}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {tech.formulas.map(f => <span key={f} className="rounded-md border border-white/10 bg-white/[.03] px-2 py-1 font-mono text-[10px]">{f}</span>)}
          </div>
          <p className="mt-2 rounded-lg border border-[var(--warn)]/30 bg-[var(--warn)]/[.08] p-2 text-[10px] leading-relaxed"><b>Exam trap:</b> {tech.watchOut}</p>
        </Accordion>
      ))}
    </div>
  );
}

function FormulaDetailPanel({ formula }: { formula: Formula }) {
  const detail = FORMULA_DETAILS[formula.n];
  const hook = FORMULA_MEMORY_HOOKS[formula.n];
  return (
    <div className="mt-2 border-t border-white/10 pt-2">
      <p className="mb-1 text-[13px] font-bold text-[var(--accent-2)]"><MathText text={formula.e} autoMath /></p>
      {hook && (
        <div className="mb-2 rounded-lg border border-[var(--warn)]/30 bg-[var(--warn)]/[.08] p-2">
          <p className="micro flex items-center gap-1 text-[var(--warn)]"><Lightbulb size={10} /> How to remember it</p>
          <p className="mt-0.5 text-[10.5px] leading-relaxed text-[var(--ink)]">{hook}</p>
        </div>
      )}
      {detail ? <>
        {detail.conditions && <p className="mb-2 text-[10.5px] leading-relaxed text-[var(--muted)]">{detail.conditions}</p>}
        <p className="micro mb-1">Symbols and units</p>
        <div className="mb-2 space-y-1">{detail.variables.map(v => <div key={v.symbol} className="flex gap-2 text-[10.5px]"><b className="min-w-[58px] text-[var(--accent-2)]">{v.symbol}</b><span className="flex-1 text-[var(--ink)]">{v.meaning}</span>{v.unit && <span className="text-right text-[var(--muted)]">{v.unit}</span>}</div>)}</div>
        {detail.derivation && <><p className="micro mb-1">Derivation outline</p><ol className="mb-2 list-decimal space-y-1 pl-4 text-[10.5px] leading-relaxed">{detail.derivation.map((step, i) => <li key={i}>{step}</li>)}</ol></>}
        {detail.example && <div className="rounded-lg bg-white/[.035] p-2"><p className="micro mb-1">Worked example</p><p className="mb-1 text-[10.5px] font-semibold">{detail.example.question}</p><ol className="list-decimal space-y-1 pl-4 text-[10px] text-[var(--muted)]">{detail.example.working.map((step, i) => <li key={i}>{step}</li>)}</ol><p className="mt-2 text-[11px] font-bold text-[var(--ok)]">Answer: {detail.example.answer}</p></div>}
      </> : <p className="text-[10.5px] leading-relaxed text-[var(--muted)]">Quick reference formula. Detailed symbol notes and worked examples are being added topic by topic. Check the conditions and notation in your prescribed textbook before applying it.</p>}
    </div>
  );
}

function FormulaRevision() {
  const revisionItems = FORMULAS.filter(f => FORMULA_DETAILS[f.n]);
  return <div>
    <div className="bento-hero mb-3 p-3"><p className="text-[13px] font-bold">High-value formula revision</p><p className="mt-1 text-[10.5px] text-[var(--muted)]">{revisionItems.length} formulas have expanded symbol notes, conditions and worked examples. Revise the meaning and units before memorising the expression.</p></div>
    <Accordion title={`Key Physical Constants (${PHYSICS_CONSTANTS.length} FBISE Values)`}>
      <div className="space-y-1.5">
        {PHYSICS_CONSTANTS.map(c => (
          <div key={c.name} className="flex items-center justify-between gap-2 rounded-lg bg-white/[.03] px-2.5 py-1.5 text-[10.5px]">
            <span className="min-w-0 flex-1"><b className="font-mono text-[var(--accent-2)]">{c.symbol}</b> · {c.name}</span>
            <span className="shrink-0 font-mono font-bold tabular">{c.value}</span>
          </div>
        ))}
      </div>
    </Accordion>
    {revisionItems.map(f => <details key={f.s + f.n} className="bento mb-2 p-3"><summary className="cursor-pointer text-[11px] font-semibold"><span className="mr-1 text-[var(--muted)]">{f.s} · {f.t}</span>{f.n}</summary><FormulaDetailPanel formula={f} /></details>)}
    <p className="mt-2 text-[9.5px] leading-relaxed text-[var(--muted)]">Revision notes are supplementary learning aids, not a replacement for your official textbook, teacher’s notation or board instructions.</p>
  </div>;
}

function FormulaVariableQuiz() {
  const build = () => seededShuffle(FORMULA_VARIABLE_QUIZ, Date.now()).slice(0, 5);
  const [questions, setQuestions] = useState(build);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const q = questions[index];
  const choose = (option: number) => {
    if (picked !== null || !q) return;
    setPicked(option);
    if (option === q.answer) { setScore(s => s + 1); addXp(2, 'Formula variable quiz'); haptic(10); }
    else haptic(35);
  };
  const next = () => {
    if (index + 1 >= questions.length) setFinished(true);
    else { setIndex(i => i + 1); setPicked(null); }
  };
  const restart = () => { setQuestions(build()); setIndex(0); setPicked(null); setScore(0); setFinished(false); };
  if (finished) return <div className="bento-hero p-5 text-center"><p className="text-[24px] font-bold">{score} / {questions.length}</p><p className="mt-1 text-[11px] text-[var(--muted)]">{score === questions.length ? 'Excellent symbol knowledge!' : 'Review the explanations and try another round.'}</p><Btn variant="grad" className="mt-3" onClick={restart}><RotateCcw size={13} /> New round</Btn></div>;
  if (!q) return null;
  return <div>
    <div className="mb-2 flex items-center justify-between"><p className="micro">Question {index + 1} of {questions.length}</p><Chip tone="accent">Score {score}</Chip></div>
    <div className="bento-hero mb-2 p-4"><p className="mb-2 text-[13px] font-bold">{q.prompt}</p><p className="font-mono text-[12px] text-[var(--accent-2)]">{q.formula}</p></div>
    <div className="space-y-1.5">{q.options.map((option, i) => <button key={option} onClick={() => choose(i)} disabled={picked !== null} className="bento w-full p-3 text-left text-[11.5px]" style={{ borderColor: picked === null ? undefined : i === q.answer ? 'var(--ok)' : i === picked ? 'var(--bad)' : undefined }}>{option}</button>)}</div>
    {picked !== null && <div className="bento mt-2 p-3"><p className="text-[11px] font-bold" style={{ color: picked === q.answer ? 'var(--ok)' : 'var(--bad)' }}>{picked === q.answer ? 'Correct!' : `Correct answer: ${q.options[q.answer]}`}</p><p className="mt-1 text-[10.5px] leading-relaxed text-[var(--muted)]">{q.explanation}</p><Btn variant="grad" className="mt-2 w-full" onClick={next}>{index + 1 === questions.length ? 'See result' : 'Next question'}</Btn></div>}
  </div>;
}

function FormulaArena() {
  const [mode, setMode] = useState<'recall' | 'apply' | 'timed'>('recall');
  const [round, setRound] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [running, setRunning] = useState(false);
  const [best, setBest] = useLocalState('nova_formula_best', { timed: 0 });
  const question = useMemo(() => {
    const seed = hashStr(mode + round) + round * 131;
    const pool = seededShuffle(FORMULAS, seed);
    const targetF = pool[0];
    const others = seededShuffle(FORMULAS.filter(f => f.e !== targetF.e && f.s === targetF.s), seed + 7).slice(0, 3);
    const options = seededShuffle([targetF, ...others], seed + 13);
    return { f: targetF as Formula, options, correct: options.indexOf(targetF) };
  }, [mode, round]);
  useEffect(() => {
    if (mode !== 'timed' || !running) return;
    const t = setInterval(() => setTimeLeft(s => {
      if (s <= 1) { clearInterval(t); setRunning(false); return 0; }
      return s - 1;
    }), 1000);
    return () => clearInterval(t);
  }, [mode, running]);
  useEffect(() => {
    if (mode === 'timed' && !running && timeLeft === 0) {
      if (score > best.timed) { setBest({ timed: score }); addXp(20, 'Formula timed record'); }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, timeLeft]);
  const pick = (i: number) => {
    if (picked != null) return;
    setPicked(i);
    if (i === question.correct) { setScore(s => s + 1); addXp(2, 'Formula arena'); haptic(10); } else haptic(35);
    setTimeout(() => { setPicked(null); setRound(r => r + 1); }, mode === 'timed' ? 450 : 900);
  };
  const startTimed = () => { setScore(0); setTimeLeft(60); setRunning(true); setRound(r => r + 1); };
  const showQuestion = mode !== 'timed' || running || timeLeft === 0;
  return (
    <div>
      <div className="mb-3 flex gap-1.5">
        {(['recall', 'apply', 'timed'] as const).map(m => (
          <button key={m} onClick={() => { setMode(m); setScore(0); setRunning(false); setTimeLeft(60); setRound(r => r + 1); }}
            className={`min-h-9 flex-1 rounded-lg border text-[11px] font-bold capitalize ${mode === m ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]'}`}>{m}</button>
        ))}
      </div>
      {mode === 'timed' && (
        <div className="bento-hero mb-3 flex items-center justify-between p-3">
          <div><p className="micro">60-second sprint</p><p className="text-[18px] font-bold tabular">{score} correct · best {best.timed}</p></div>
          {running ? <Chip tone={timeLeft < 15 ? 'bad' : 'accent'} className="text-[13px] tabular">{timeLeft}s</Chip> : <Btn small variant="grad" onClick={startTimed}><Play size={11} /> {timeLeft === 0 ? 'Again' : 'Start'}</Btn>}
        </div>
      )}
      {mode !== 'timed' && <p className="mb-2 text-[10px] text-[var(--muted)]">Score {score} · {mode === 'recall' ? 'Name → pick the formula.' : 'Formula shown → pick what it equals.'}</p>}
      {showQuestion && (mode !== 'timed' || running) && (
        <div className="bento p-4">
          <p className="micro mb-1">{question.f.s} · {question.f.t}</p>
          <p className="mb-3 text-[15px] font-bold">{mode === 'apply' ? `${question.f.n}: ${question.f.e.split('=')[0]}= ?` : question.f.n}</p>
          <div className="space-y-1.5">
            {question.options.map((o, i) => {
              const state = picked == null ? 'idle' : i === question.correct ? 'right' : i === picked ? 'wrong' : 'dim';
              return (
                <button key={i} onClick={() => pick(i)} disabled={picked != null}
                  className={`min-h-10 w-full rounded-lg border px-3 py-2 text-left text-[11.5px] transition ${state === 'right' ? 'border-[var(--ok)] bg-[color-mix(in_srgb,var(--ok)_13%,transparent)]' : state === 'wrong' ? 'border-[var(--bad)] bg-[color-mix(in_srgb,var(--bad)_12%,transparent)]' : state === 'dim' ? 'border-white/[.06] opacity-50' : 'border-white/10 bg-white/[.03] hover:border-[var(--accent)]'}`}>
                  <MathText text={mode === 'apply' ? (o.e.includes('=') ? o.e.split('=').slice(1).join('=').trim() : o.e) : o.e} autoMath />
                </button>
              );
            })}
          </div>
        </div>
      )}
      {mode === 'timed' && !running && timeLeft === 0 && (
        <div className="bento-hero anim-pop p-5 text-center">
          <p className="text-[32px] font-bold tabular">{score}</p>
          <p className="text-[11px] text-[var(--muted)]">correct in 60 seconds {score > 0 && score >= best.timed ? '· personal best!' : `· best ${best.timed}`}</p>
        </div>
      )}
    </div>
  );
}
