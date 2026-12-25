import { Timer, Play, Flag, History, CheckCircle2 } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { SUBJECTS, type Subject } from '@/data/subjects/study';
import { FBISE_SUBJECT_FOCUS } from '@/data/subjects/fbiseExamFocus';
import { buildSubjectChapterIndex } from '@/lib/chapterOrganizer';
import { clamp, dayKey, fmtClock, hashStr, seededShuffle, uid } from '@/lib/utils';
import { addXp } from '@/lib/xp';
import type { SrsCard } from '@/lib/srs';
import { syncMissedQuestionsToSrs } from '@/lib/studyIntelligence';
import { Btn, Chip, Empty, ModuleShell, Progress, Section, useLocalState, type ModuleProps } from '@/components/ui';
import { MathText } from '@/components/MathText';
import type { Mcq } from '@/data/subjects/study';
import { lsGet } from '@/lib/storage';
import { sfx } from '@/lib/sfx';

// Result rows keep their section maxima so old history stays truthful even
// after you grow or shrink a question bank in src/data/study.ts.
export interface ExamQuestionReview { question: string; options: string[]; chosen: number | null; correctIndex: number; why?: string }
export interface ExamResult { id: string; subject: string; date: string; seed: string; a: number; b: number; c: number; total: number; max: number; pct: number; grade: string; seconds: number; aMax?: number; bMax?: number; cMax?: number; incorrect?: { question: string; chosen: string; correct: string; why?: string }[]; questionReview?: ExamQuestionReview[]; shortReview?: { question: string; marks: number; max: number }[]; longReview?: { question: string; marks: number; max: number }[] }
export const gradeOf = (pct: number) => pct >= 90 ? 'A+' : pct >= 80 ? 'A' : pct >= 70 ? 'B' : pct >= 60 ? 'C' : pct >= 50 ? 'D' : pct >= 40 ? 'E' : 'F';
const gradeTone = (g: string) => g === 'A+' || g === 'A' ? 'ok' : g === 'B' || g === 'C' ? 'info' : g === 'D' || g === 'E' ? 'warn' : 'bad';

interface Paper { subject: Subject; mcqs: Mcq[]; shorts: string[]; longs: string[]; shortEach: number; longEach: number; seed: string; minutes: number }

export default function Exam({ onBack, target }: ModuleProps) {
  const [results, setResults] = useLocalState<ExamResult[]>('nova_exam_result', []);
  const [cards] = useLocalState<SrsCard[]>('nova_srs_cards', []);
  const [subjectId, setSubjectId] = useState('physics');
  const [chapterKey, setChapterKey] = useState('all');
  const [paperMode, setPaperMode] = useState<'standard' | 'fbise' | 'objective' | 'weak'>(() =>
    target === 'weak' ? 'weak' : 'standard',
  );
  const [minutes, setMinutes] = useState(() => (target === 'weak' ? 15 : 20));
  const [seed, setSeed] = useState(dayKey());
  const [paper, setPaper] = useState<Paper | null>(null);
  const [phase, setPhase] = useState<'setup' | 'run' | 'assess' | 'result'>('setup');
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [idx, setIdx] = useState(0);
  const [left, setLeft] = useState(0);
  const [selfB, setSelfB] = useState<number[]>([]);
  const [selfC, setSelfC] = useState<number[]>([]);
  const [lastResult, setLastResult] = useState<ExamResult | null>(null);
  const [showReview, setShowReview] = useState(false);
  const [addedToReview, setAddedToReview] = useState(false);
  const [autoSyncSrs, setAutoSyncSrs] = useState(true);
  const [historyOpen, setHistoryOpen] = useState<string | null>(null);
  const answersRef = useRef(answers);
  answersRef.current = answers;

  useEffect(() => {
    if (target === 'weak') {
      setPaperMode('weak');
      setMinutes(15);
      setPhase('setup');
    }
  }, [target]);

  const activeSubject = useMemo(() => SUBJECTS.find(s => s.id === subjectId) ?? SUBJECTS[0], [subjectId]);
  const chapterIndex = useMemo(() => buildSubjectChapterIndex(activeSubject, [], []), [activeSubject]);

  const weakInfo = useMemo(() => {
    const prog = lsGet<Record<string, { c?: number }>>('nova_examprep_progress', {});
    const weakBuckets = chapterIndex.buckets.filter(b => b.index >= 0 && (prog[`${activeSubject.id}:${b.index}`]?.c ?? 0) === 1);
    const untouchedBuckets = chapterIndex.buckets.filter(b => b.index >= 0 && (prog[`${activeSubject.id}:${b.index}`]?.c ?? 0) === 0);
    return { weakCount: weakBuckets.length, untouchedCount: untouchedBuckets.length };
  }, [activeSubject.id, chapterIndex]);

  const start = () => {
    const subject = SUBJECTS.find(s => s.id === subjectId);
    if (!subject || (!subject.mcqs.length && !subject.shortQ.length && !subject.longQ.length)) return;
    const bucket = chapterKey === 'all' ? undefined : chapterIndex.byKey.get(chapterKey);
    const poolMcqs = bucket ? bucket.mcqs : subject.mcqs;
    const poolShorts = bucket ? bucket.shortQ : subject.shortQ;
    const poolLongs = bucket ? bucket.longQ : subject.longQ;
    if (!poolMcqs.length && !poolShorts.length && !poolLongs.length) return;
    const bp = FBISE_SUBJECT_FOCUS[subjectId]?.paperBlueprint;
    const h = hashStr(`${seed}|${subjectId}|${chapterKey}|${paperMode}`);
    const mcqCap = paperMode === 'fbise' ? (bp?.mcqCount ?? 17) : paperMode === 'objective' ? 25 : paperMode === 'weak' ? 15 : 10;
    const shortCap = paperMode === 'fbise' ? (bp?.shortAttemptCount ?? bp?.shortCount ?? 9) : paperMode === 'objective' || paperMode === 'weak' ? 0 : 5;
    const longCap = paperMode === 'fbise' ? (bp?.longAttemptCount ?? bp?.longCount ?? 3) : paperMode === 'objective' || paperMode === 'weak' ? 0 : 2;
    const shortEach = paperMode === 'fbise' ? (bp?.shortMarksEach ?? 3) : 2;
    const longEach = paperMode === 'fbise' ? (bp?.longMarksEach ?? 8) : 4;
    let mcqs: Mcq[];
    if (paperMode === 'weak' && chapterKey === 'all') {
      const prog = lsGet<Record<string, { c?: number }>>('nova_examprep_progress', {});
      const missedSet = new Set(
        results
          .filter(r => r.subject === subject.name)
          .flatMap(r => r.incorrect ?? [])
          .map(m => m.question),
      );
      const priorityQs: Mcq[] = [];
      const seenQ = new Set<string>();
      const pushUnique = (list: Mcq[]) => {
        for (const q of seededShuffle(list, h)) {
          if (!seenQ.has(q.q)) {
            seenQ.add(q.q);
            priorityQs.push(q);
          }
        }
      };
      pushUnique(poolMcqs.filter(q => missedSet.has(q.q)));
      const weakBucketMcqs = chapterIndex.buckets
        .filter(b => b.index >= 0 && (prog[`${subject.id}:${b.index}`]?.c ?? 0) === 1)
        .flatMap(b => chapterIndex.byKey.get(b.key)?.mcqs ?? []);
      pushUnique(weakBucketMcqs);
      const untouchedBucketMcqs = chapterIndex.buckets
        .filter(b => b.index >= 0 && (prog[`${subject.id}:${b.index}`]?.c ?? 0) === 0)
        .flatMap(b => chapterIndex.byKey.get(b.key)?.mcqs ?? []);
      pushUnique(untouchedBucketMcqs);
      pushUnique(poolMcqs);
      mcqs = priorityQs.slice(0, mcqCap);
    } else {
      mcqs = seededShuffle(poolMcqs, h).slice(0, mcqCap);
    }
    const shorts = shortCap ? seededShuffle(poolShorts, h + 1).slice(0, shortCap) : [];
    const longs = longCap ? seededShuffle(poolLongs, h + 2).slice(0, longCap) : [];
    setPaper({ subject, mcqs, shorts, longs, shortEach, longEach, seed, minutes });
    setAnswers(Array(mcqs.length).fill(null));
    setSelfB(Array(shorts.length).fill(0)); setSelfC(Array(longs.length).fill(0));
    setIdx(0); setLeft(minutes * 60); setShowReview(false); setAddedToReview(false); setPhase(mcqs.length ? 'run' : 'assess');
  };

  const submitA = () => {
    if (paper && paper.shorts.length === 0 && paper.longs.length === 0) finish();
    else setPhase('assess');
  };
  useEffect(() => {
    if (phase !== 'run' && phase !== 'assess') return;
    const t = setInterval(() => {
      setLeft(l => Math.max(0, l - 1));
    }, 1000);
    return () => clearInterval(t);
  }, [phase]);

  const finish = () => {
    if (!paper) return;
    const a = paper.mcqs.reduce((s, q, i) => s + (answersRef.current[i] === q.a ? 1 : 0), 0);
    const b = selfB.reduce((s, v) => s + clamp(v, 0, paper.shortEach), 0);
    const c = selfC.reduce((s, v) => s + clamp(v, 0, paper.longEach), 0);
    const aMax = paper.mcqs.length, bMax = paper.shorts.length * paper.shortEach, cMax = paper.longs.length * paper.longEach;
    const total = a + b + c, max = Math.max(1, aMax + bMax + cMax), pct = Math.round((total / max) * 100);
    const questionReview: ExamQuestionReview[] = paper.mcqs.map((q, i) => ({ question: q.q, options: [...q.o], chosen: answersRef.current[i], correctIndex: q.a, why: q.why }));
    const incorrect = questionReview.filter(item => item.chosen !== item.correctIndex).map(item => ({ question: item.question, chosen: item.chosen == null ? 'Not answered' : item.options[item.chosen], correct: item.options[item.correctIndex], why: item.why }));
    const res: ExamResult = { id: uid(), subject: paper.subject.name, date: new Date().toISOString(), seed: paper.seed, a, b, c, total, max, pct, grade: gradeOf(pct), seconds: Math.max(0, paper.minutes * 60 - left), aMax, bMax, cMax, incorrect, questionReview, shortReview: paper.shorts.map((question, i) => ({ question, marks: clamp(selfB[i] ?? 0, 0, paper.shortEach), max: paper.shortEach })), longReview: paper.longs.map((question, i) => ({ question, marks: clamp(selfC[i] ?? 0, 0, paper.longEach), max: paper.longEach })) };
    setResults(prev => [res, ...prev].slice(0, 60));
    setLastResult(res);
    addXp(10 + Math.round(pct / 4), 'Exam completed');
    if (autoSyncSrs && incorrect.length > 0) {
      const addedCount = syncMissedQuestionsToSrs(paper.subject.name, incorrect);
      if (addedCount > 0) setAddedToReview(true);
    }
    setPhase('result');
  };

  const finishRef = useRef(finish);
  finishRef.current = finish;

  useEffect(() => {
    if (phase === 'run' && left === 0 && paper) {
      if (paper.shorts.length === 0 && paper.longs.length === 0) finishRef.current();
      else setPhase('assess');
    } else if (phase === 'assess' && left === 0 && paper) {
      finishRef.current();
    }
  }, [phase, left, paper]);

  const addMissedToReview = () => {
    if (!lastResult?.incorrect?.length || addedToReview) return;
    syncMissedQuestionsToSrs(lastResult.subject, lastResult.incorrect);
    setAddedToReview(true);
  };

  const answered = useMemo(() => answers.filter(a => a != null).length, [answers]);
  const historyStats = useMemo(() => {
    const avg = results.length ? Math.round(results.reduce((n, r) => n + r.pct, 0) / results.length) : 0;
    const best = results.length ? Math.max(...results.map(r => r.pct)) : 0;
    const recent = results.slice(0, 5);
    const recentAvg = recent.length ? Math.round(recent.reduce((n, r) => n + r.pct, 0) / recent.length) : 0;
    const subjects = [...new Set(results.map(r => r.subject))].map(name => { const rows = results.filter(r => r.subject === name); return { name, avg: Math.round(rows.reduce((n, r) => n + r.pct, 0) / rows.length), count: rows.length }; }).sort((a, b) => a.avg - b.avg);
    return { avg, best, recentAvg, recentCount: recent.length, subjects };
  }, [results]);
  const recurringMisses = useMemo(() => {
    const grouped = new Map<string, { subject: string; question: string; chosen: string; correct: string; why?: string; count: number; latest: string }>();
    results.forEach(result => (result.incorrect ?? []).forEach(item => {
      const key = `${result.subject}\u0000${item.question}`;
      const old = grouped.get(key);
      if (old) { old.count += 1; if (result.date > old.latest) { old.latest = result.date; old.chosen = item.chosen; old.correct = item.correct; old.why = item.why; } }
      else grouped.set(key, { subject: result.subject, question: item.question, chosen: item.chosen, correct: item.correct, why: item.why, count: 1, latest: result.date });
    }));
    return [...grouped.values()].sort((a, b) => b.count - a.count || b.latest.localeCompare(a.latest)).slice(0, 12);
  }, [results]);
  const addMissToReview = (item: (typeof recurringMisses)[number]) => {
    syncMissedQuestionsToSrs(item.subject, [item]);
  };

  if (phase === 'run' && paper) {
    const q = paper.mcqs[idx];
    return (
      <ModuleShell title={`${paper.subject.name} paper`} sub={`Section A · seed ${paper.seed}`} onBack={() => setPhase('setup')} icon={<Timer size={17} />}
        right={
          <div className="flex items-center gap-1">
            <Chip tone="muted" className="tabular text-[10px]">
              {(() => {
                const answered = answers.filter(a => a !== null).length;
                const elapsed = Math.max(0, paper.minutes * 60 - left);
                return answered > 0
                  ? `${Math.round(elapsed / answered)}s/Q`
                  : `~${Math.max(1, Math.round(left / Math.max(1, paper.mcqs.length)))}s/Q`;
              })()}
            </Chip>
            <Chip tone={left < 120 ? 'bad' : 'accent'} className="tabular text-[11px]">{fmtClock(left)}</Chip>
          </div>
        }>
        <Progress value={answered / Math.max(1, paper.mcqs.length)} className="mb-2" />
        <div className="no-scrollbar mb-3 flex gap-1 overflow-x-auto">
          {paper.mcqs.map((_, i) => (
            <button key={i} onClick={() => setIdx(i)} aria-label={`Question ${i + 1}`}
              className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg border text-[11px] font-bold ${i === idx ? 'grad border-transparent text-white' : answers[i] != null ? 'border-[var(--ok)] text-[var(--ok)]' : 'border-white/10 text-[var(--muted)]'}`}>{i + 1}</button>
          ))}
        </div>
        <div className="bento p-4">
          <p className="micro mb-2">Question {idx + 1} · 1 mark</p>
          <p className="mb-3 text-[13.5px] font-semibold leading-snug"><MathText text={q.q} /></p>
          <div className="space-y-1.5">
            {q.o.map((o, i) => (
              <button key={i} onClick={() => { sfx('tap', true); setAnswers(a => a.map((x, j) => j === idx ? i : x)); }}
                className={`flex min-h-10 w-full items-center gap-2 rounded-lg border px-3 py-2 text-left text-[12px] transition ${answers[idx] === i ? 'border-[var(--accent)] bg-[color-mix(in_srgb,var(--accent)_15%,transparent)]' : 'border-white/10 bg-white/[.03]'}`}>
                <span className="micro w-4">{String.fromCharCode(65 + i)}</span><span><MathText text={o} /></span>
              </button>
            ))}
          </div>
        </div>
        <div className="mt-3 flex gap-2">
          <Btn className="flex-1" onClick={() => setIdx(Math.max(0, idx - 1))} disabled={idx === 0}>Previous</Btn>
          {idx < paper.mcqs.length - 1 ? <Btn variant="soft" className="flex-1" onClick={() => setIdx(idx + 1)}>Next</Btn>
            : <Btn variant="grad" className="flex-1" onClick={submitA}><Flag size={13} /> Submit Section A</Btn>}
        </div>
      </ModuleShell>
    );
  }

  if (phase === 'assess' && paper) {
    const aScore = paper.mcqs.reduce((s, q, i) => s + (answers[i] === q.a ? 1 : 0), 0);
    return (
      <ModuleShell title="Self-assessment" sub="Sections B & C · overall paper timer continues" onBack={() => setPhase('run')} icon={<CheckCircle2 size={17} />} right={<Chip tone={left < 120 ? 'bad' : 'accent'}>{fmtClock(left)}</Chip>}>
        <div className="bento-hero mb-3 p-3 text-center">
          <p className="text-[11px] text-[var(--muted)]">Section A auto-marked</p>
          <p className="text-[24px] font-bold tabular">{aScore} / {paper.mcqs.length}</p>
        </div>
        <p className="mb-3 text-[10.5px] leading-relaxed text-[var(--muted)]">Write your answers on paper, then award marks against the textbook. Inputs are clamped to the maximum. The same countdown covers Sections A, B and C; {left === 0 ? 'time has expired, so finalise your recorded marks now.' : 'finalise before the countdown ends.'}</p>
        <Section title={`Section B · short questions (${paper.shortEach} marks each)`}>
          {paper.shorts.map((s, i) => (
            <div key={i} className="bento bento-row mb-1.5">
              <p className="min-w-0 flex-1 text-[11px] leading-snug"><MathText text={s} /></p>
              <input type="number" min={0} max={paper.shortEach} value={selfB[i]} aria-label={`Marks for short question ${i + 1}`}
                onChange={e => setSelfB(v => v.map((x, j) => j === i ? clamp(Number(e.target.value) || 0, 0, paper.shortEach) : x))}
                className="field w-16 text-center tabular" />
            </div>
          ))}
        </Section>
        <Section title={`Section C · long questions (${paper.longEach} marks each)`}>
          {paper.longs.map((s, i) => (
            <div key={i} className="bento bento-row mb-1.5">
              <p className="min-w-0 flex-1 text-[11px] leading-snug"><MathText text={s} /></p>
              <input type="number" min={0} max={paper.longEach} value={selfC[i]} aria-label={`Marks for long question ${i + 1}`}
                onChange={e => setSelfC(v => v.map((x, j) => j === i ? clamp(Number(e.target.value) || 0, 0, paper.longEach) : x))}
                className="field w-16 text-center tabular" />
            </div>
          ))}
        </Section>
        <Btn variant="grad" className="w-full" onClick={finish}><Flag size={13} /> Finalise result</Btn>
      </ModuleShell>
    );
  }

  if (phase === 'result' && lastResult) {
    return (
      <ModuleShell title="Result" sub={lastResult.subject} onBack={() => setPhase('setup')} icon={<Flag size={17} />}>
        <div className="bento-hero anim-pop p-6 text-center">
          <p className="grad-text text-[52px] font-bold leading-none">{lastResult.grade}</p>
          <p className="mt-2 text-[22px] font-bold tabular">{lastResult.total} / {lastResult.max}</p>
          <p className="text-[11px] text-[var(--muted)]">{lastResult.pct}% · elapsed {fmtClock(lastResult.seconds)}</p>
        </div>
        <div className="mt-3 grid gap-2" style={{ gridTemplateColumns: `repeat(${1 + ((lastResult.bMax ?? 0) > 0 ? 1 : 0) + ((lastResult.cMax ?? 0) > 0 ? 1 : 0)}, minmax(0, 1fr))` }}>
          {([
            ['Section A', lastResult.a, lastResult.aMax ?? 10] as const,
            ...((lastResult.bMax ?? 0) > 0 ? [['Section B', lastResult.b, lastResult.bMax!] as const] : []),
            ...((lastResult.cMax ?? 0) > 0 ? [['Section C', lastResult.c, lastResult.cMax!] as const] : []),
          ]).map(([l, v, m]) => (
            <div key={l} className="bento bento-stat text-center"><p className="micro">{l}</p><p className="text-[16px] font-bold tabular">{v}/{m}</p></div>
          ))}
        </div>
        {lastResult.questionReview && lastResult.questionReview.length > 0 && <div className="mt-3">
          <Btn variant="soft" className="w-full" onClick={() => setShowReview(v => !v)}>{showReview ? 'Hide answer review' : `Review all ${lastResult.questionReview.length} MCQs`}</Btn>
          {showReview && <div className="mt-2 space-y-2">{lastResult.questionReview.map((item, i) => <div key={i} className="bento p-3"><p className="text-[11px] font-semibold">{i + 1}. <MathText text={item.question} /></p><p className={`mt-1 text-[10px] ${item.chosen === item.correctIndex ? 'text-[var(--ok)]' : 'text-[var(--bad)]'}`}>Your answer: {item.chosen == null ? 'Not answered' : <>{String.fromCharCode(65 + item.chosen)}. <MathText text={item.options[item.chosen]} /></>}</p><p className="mt-1 text-[10px] text-[var(--ok)]">Correct answer: {String.fromCharCode(65 + item.correctIndex)}. <MathText text={item.options[item.correctIndex]} /></p>{item.why && <p className="mt-1 text-[10px] leading-relaxed text-[var(--muted)]">Explanation: <MathText text={item.why} /></p>}</div>)}</div>}
        </div>}
        {lastResult.incorrect && lastResult.incorrect.length > 0 && <Btn variant="soft" className="mt-3 w-full" onClick={addMissedToReview} disabled={addedToReview}>{addedToReview ? 'Missed questions added to Review' : `Add ${lastResult.incorrect.length} missed question${lastResult.incorrect.length === 1 ? '' : 's'} to Review`}</Btn>}
        <div className="mt-3 flex gap-2">
          <Btn className="flex-1" onClick={() => { setShowReview(false); setPhase('setup'); }}>Done</Btn>
          <Btn variant="grad" className="flex-1" onClick={start}>New paper, same settings</Btn>
        </div>
        <p className="mt-3 text-center text-[9.5px] text-[var(--muted)]">A+ ≥90 · A ≥80 · B ≥70 · C ≥60 · D ≥50 · E ≥40 · F below</p>
      </ModuleShell>
    );
  }

  return (
    <ModuleShell title="Paper Practice" sub="Timed sections · saved attempts · question review" onBack={onBack} icon={<Timer size={17} />}>
      <div className="bento mb-3 p-4">
        <label className="micro mb-1 block">Subject</label>
        <select value={subjectId} onChange={e => { setSubjectId(e.target.value); setChapterKey('all'); }} className="field mb-3" aria-label="Exam subject">
          {SUBJECTS.map(s => <option key={s.id} value={s.id}>{s.name} ({s.mcqs.length} MCQs)</option>)}
        </select>
        <label className="micro mb-1 block">Chapter scope</label>
        <select value={chapterKey} onChange={e => setChapterKey(e.target.value)} className="field mb-3" aria-label="Exam chapter scope">
          <option value="all">All Chapters · Full Syllabus ({activeSubject.mcqs.length} MCQs)</option>
          {chapterIndex.buckets.map(b => {
            const d = chapterIndex.byKey.get(b.key);
            return (
              <option key={b.key} value={b.key}>
                {b.index >= 0 ? `Ch.${b.index + 1}` : 'Extra'} · {b.title} ({d?.mcqs.length ?? 0} MCQs)
              </option>
            );
          })}
        </select>
        <label className="micro mb-1 block">Paper format</label>
        {(() => {
          const bp = FBISE_SUBJECT_FOCUS[subjectId]?.paperBlueprint;
          const fbiseMcq = bp?.mcqCount ?? 17;
          const fbiseShort = bp?.shortAttemptCount ?? bp?.shortCount ?? 9;
          const fbiseLong = bp?.longAttemptCount ?? bp?.longCount ?? 3;
          return (
            <>
              <div className="mb-3 grid grid-cols-2 gap-1.5 sm:grid-cols-4" role="group" aria-label="Paper format">
                {([
                  ['standard', 'Standard · 10Q', 20],
                  ['fbise', `FBISE Mock · ${fbiseMcq}Q`, bp?.recommendedMockMinutes ?? 45],
                  ['objective', 'MCQ Drill · 25Q', 15],
                  ['weak', 'Weak Drill · 15Q', 15],
                ] as const).map(([pm, label, defMins]) => (
                  <button key={pm} type="button" onClick={() => { setPaperMode(pm); setMinutes(defMins); }}
                    className={`min-h-9 rounded-lg border px-2 text-[10px] font-bold transition ${paperMode === pm ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]'}`}>
                    {label}
                  </button>
                ))}
              </div>
              {paperMode === 'weak' && (
                <p className="mb-3 rounded-lg border border-[var(--warn)]/30 bg-[color-mix(in_srgb,var(--warn)_8%,transparent)] px-3 py-2 text-[10px] leading-relaxed text-[var(--ink)]">
                  <b>Weak-Topic Drill:</b> Prioritizes past exam misses plus {weakInfo.weakCount} Weak &amp; {weakInfo.untouchedCount} Not-started units in {activeSubject.name} before backfilling remaining MCQs.
                </p>
              )}
              {bp && paperMode === 'fbise' && (
                <p className="mb-3 rounded-lg border border-[var(--accent-2)]/30 bg-[color-mix(in_srgb,var(--accent-2)_8%,transparent)] px-3 py-2 text-[10px] leading-relaxed text-[var(--ink)]">
                  <b>2026–27 Blueprint:</b> {bp.totalMarks} marks ({bp.theoryMarks} theory{bp.practicalMarks ? ` + ${bp.practicalMarks} practical` : ''}) · Sec A {fbiseMcq} MCQs · Sec B {fbiseShort}×{bp.shortMarksEach}m · Sec C {fbiseLong}×{bp.longMarksEach}m.
                </p>
              )}
            </>
          );
        })()}
        <div className="mb-3 grid grid-cols-2 gap-2">
          <div>
            <label className="micro mb-1 block">Duration</label>
            <select value={minutes} onChange={e => setMinutes(Number(e.target.value))} className="field" aria-label="Duration">
              <option value={10}>10 min sprint</option><option value={15}>15 min</option><option value={20}>20 min</option><option value={30}>30 min</option><option value={45}>45 min mock</option><option value={60}>60 min</option>
            </select>
          </div>
          <div>
            <label className="micro mb-1 block">Paper seed</label>
            <input value={seed} onChange={e => setSeed(e.target.value)} className="field" aria-label="Paper seed" />
          </div>
        </div>
        <p className="mb-3 text-[10px] leading-relaxed text-[var(--muted)]">Standard samples 10 MCQs / 5 short / 2 long; FBISE Mock matches each subject’s exact 2026–27 Section A/B/C counts &amp; marks; MCQ Drill tests 25 objective questions. These are practice-bank questions, not represented as official FBISE past-paper reproductions.</p>
        <label className="mb-3 flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-white/[.02] px-3 py-2 text-[10px]">
          <span className="text-[var(--muted)]">Auto-sync wrong MCQs into Review SRS</span>
          <input type="checkbox" checked={autoSyncSrs} onChange={e => setAutoSyncSrs(e.target.checked)} aria-label="Auto-sync wrong MCQs to Review" />
        </label>
        <div className="grid grid-cols-2 gap-2">
          <Btn variant="soft" onClick={() => setSeed(`${Date.now()}`)}>New random paper</Btn>
          <Btn variant="grad" onClick={start}><Play size={14} /> Begin paper</Btn>
        </div>
      </div>
      {results.length > 0 && <Section title="Performance overview" right={<Chip tone="info">{results.length} attempts</Chip>}>
        <div className="mb-2 grid grid-cols-3 gap-2">
          <div className="bento bento-stat text-center"><p className="micro">Average</p><p className="text-xl font-bold tabular">{historyStats.avg}%</p></div>
          <div className="bento bento-stat text-center"><p className="micro">Best</p><p className="text-xl font-bold tabular">{historyStats.best}%</p></div>
          <div className="bento bento-stat text-center"><p className="micro">Last {historyStats.recentCount}</p><p className="text-xl font-bold tabular">{historyStats.recentAvg}%</p></div>
        </div>
        {historyStats.subjects.length > 0 && <div className="space-y-2">{historyStats.subjects.map(item => <div key={item.name}><div className="mb-1 flex justify-between text-[10px]"><span>{item.name} · {item.count} paper{item.count === 1 ? '' : 's'}</span><b>{item.avg}%</b></div><Progress value={item.avg / 100} /></div>)}</div>}
        <p className="mt-2 text-[9px] text-[var(--muted)]">Subject averages include only completed papers. Short and long answers are self-assessed.</p>
      </Section>}
      {recurringMisses.length > 0 && <Section title="Recurring MCQ gaps" right={<Chip tone="warn">{recurringMisses.length} patterns</Chip>}>
        <p className="mb-2 text-[9.5px] leading-relaxed text-[var(--muted)]">Questions are grouped from your saved exam attempts. A higher count means the same question was missed in more than one attempt; this is a review signal, not a syllabus-weighting estimate.</p>
        <div className="space-y-2">{recurringMisses.map((item, i) => {
          const saved = cards.some(card => card.subject === item.subject && card.front === item.question);
          return <article key={`${item.subject}-${i}`} className="bento p-3">
            <div className="mb-1 flex flex-wrap items-center gap-1.5"><Chip tone="accent">{item.subject}</Chip><Chip tone={item.count > 1 ? 'warn' : 'muted'}>Missed {item.count}×</Chip></div>
            <p className="text-[11px] font-semibold leading-relaxed">{item.question}</p>
            <p className="mt-1 text-[10px] text-[var(--ok)]">Correct: {item.correct}</p>
            {item.why && <p className="mt-1 text-[9.5px] leading-relaxed text-[var(--muted)]">{item.why}</p>}
            <button onClick={() => addMissToReview(item)} disabled={saved} className="mt-2 min-h-8 text-[10px] font-semibold text-[var(--accent-2)] disabled:opacity-50">{saved ? 'Already in Revision Cards' : 'Add to Revision Cards →'}</button>
          </article>;
        })}</div>
      </Section>}
      <Section title={`History (${results.length})`} right={<History size={12} className="text-[var(--muted)]" />}>
        {results.length === 0 ? <Empty title="No papers yet" body="Your results will appear here — real attempts only." /> : (
          <div className="space-y-1.5">
            {results.slice(0, 12).map(r => (
              <div key={r.id} className="space-y-1">
                <button type="button" onClick={() => setHistoryOpen(v => v === r.id ? null : r.id)} aria-expanded={historyOpen === r.id} className="bento bento-row w-full text-left">
                  <Chip tone={gradeTone(r.grade) as 'ok'} className="w-10 justify-center">{r.grade}</Chip>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12px] font-semibold">{r.subject}</p>
                    <p className="text-[9px] text-[var(--muted)]">{new Date(r.date).toLocaleDateString()} · seed {r.seed} · elapsed {fmtClock(r.seconds)}</p>
                  </div>
                  <span className="text-[13px] font-bold tabular">{r.total}/{r.max}</span>
                  <span className="text-[10px] text-[var(--muted)]">{historyOpen === r.id ? '−' : '+'}</span>
                </button>
                {historyOpen === r.id && <div className="bento p-3">
                  <p className="mb-2 text-[10px] text-[var(--muted)]">Saved attempt · {r.pct}% · {r.questionReview?.length ?? r.incorrect?.length ?? 0} reviewable MCQs</p>
                  {(r.questionReview ?? []).map((q, qi) => <div key={qi} className="border-t border-white/10 py-2"><p className="text-[10.5px] font-semibold">{qi + 1}. {q.question}</p><p className={`mt-1 text-[9.5px] ${q.chosen === q.correctIndex ? 'text-[var(--ok)]' : 'text-[var(--bad)]'}`}>Your answer: {q.chosen == null ? 'Not answered' : q.options[q.chosen]}</p><p className="mt-1 text-[9.5px] text-[var(--ok)]">Correct: {q.options[q.correctIndex]}</p>{q.why && <p className="mt-1 text-[9px] text-[var(--muted)]">{q.why}</p>}</div>)}
                  {!r.questionReview && <p className="text-[10px] text-[var(--muted)]">This older saved attempt predates full question snapshots; missed answers remain available below where recorded.</p>}
                  {r.shortReview?.length ? <div className="mt-2 border-t border-white/10 pt-2"><p className="mb-1 text-[10px] font-semibold">Section B · saved self-assessment</p>{r.shortReview.map((q, qi) => <p key={qi} className="py-1 text-[9.5px] text-[var(--muted)]">{q.question} · {q.marks}/{q.max}</p>)}</div> : null}
                  {r.longReview?.length ? <div className="mt-2 border-t border-white/10 pt-2"><p className="mb-1 text-[10px] font-semibold">Section C · saved self-assessment</p>{r.longReview.map((q, qi) => <p key={qi} className="py-1 text-[9.5px] text-[var(--muted)]">{q.question} · {q.marks}/{q.max}</p>)}</div> : null}
                  {(r.incorrect ?? []).length > 0 && <div className="mt-2 border-t border-white/10 pt-2"><p className="mb-1 text-[10px] font-semibold">Recorded missed questions</p>{r.incorrect?.map((q, qi) => <p key={qi} className="py-1 text-[9.5px] text-[var(--muted)]">{q.question} · Correct: {q.correct}</p>)}</div>}
                </div>}
              </div>
            ))}
          </div>
        )}
      </Section>
    </ModuleShell>
  );
}
