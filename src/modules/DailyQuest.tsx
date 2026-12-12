import { useMemo, useState } from 'react';
import { CalendarCheck, Check, Layers, RotateCcw, Sparkles, Zap } from 'lucide-react';
import { SLO_CONCEPT_CHALLENGES } from '@/data/subjects/sloConceptChallenges';
import { SUBJECTS, type Mcq } from '@/data/subjects/study';
import type { SrsCard } from '@/lib/srs';
import { addXp } from '@/lib/xp';
import { dayKey, hashStr, toast, uid } from '@/lib/utils';
import { Btn, Chip, Empty, ModuleShell, Progress, useLocalState, type ModuleProps } from '@/components/ui';
import { MathText } from '@/components/MathText';
import { cn } from '@/utils/cn';

interface QuestQuestion extends Mcq { subject: string; subjectName: string; misconception?: string; conceptKey?: string }
interface QuestRecord { score: number; bestScore: number; total: number; xpAwarded: number; completedAt: string; missed: QuestQuestion[] }
type QuestHistory = Record<string, QuestRecord>;

function questionsForDay(day: string, mode: 'mixed' | 'slo'): QuestQuestion[] {
  const basePool: QuestQuestion[] = mode === 'slo'
    ? [
      ...SLO_CONCEPT_CHALLENGES.map(c => ({
        q: c.q, o: [...c.o], a: c.a, why: c.why, confirmedSlo: c.confirmedSlo, stage: c.stage, difficulty: c.difficulty,
        subject: c.subjectShort, subjectName: `${c.subjectShort} · SLO Concept`, misconception: c.misconception, conceptKey: c.conceptKey,
      })),
      ...SUBJECTS.flatMap(subject => subject.mcqs.filter(m => m.verificationStatus === 'verified' && m.stage === 'summative').map(question => ({ ...question, subject: subject.short, subjectName: subject.name }))),
    ]
    : SUBJECTS.flatMap(subject => subject.mcqs.map(question => ({ ...question, subject: subject.short, subjectName: subject.name })));
  const pool = basePool.length >= 5 ? basePool : SUBJECTS.flatMap(subject => subject.mcqs.map(question => ({ ...question, subject: subject.short, subjectName: subject.name })));
  let seed = hashStr(`nova-daily-quest:${day}:${mode}`) >>> 0;
  const random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  return pool.slice(0, Math.min(5, pool.length));
}

export default function DailyQuest({ onBack }: ModuleProps) {
  const today = dayKey();
  const [questMode, setQuestMode] = useState<'mixed' | 'slo'>('mixed');
  const questions = useMemo(() => questionsForDay(today, questMode), [today, questMode]);
  const [history, setHistory] = useLocalState<QuestHistory>('nova_daily_quest_history', {});
  const [, setCards] = useLocalState<SrsCard[]>('nova_srs_cards', []);
  const [phase, setPhase] = useState<'idle' | 'play' | 'result'>('idle');
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [missed, setMissed] = useState<QuestQuestion[]>([]);
  const [attempt, setAttempt] = useState<QuestRecord | null>(null);
  const modeKey = questMode === 'slo' ? `${today}:slo` : today;
  const saved = history[modeKey];
  const current = questions[index];

  const start = () => { setIndex(0); setPicked(null); setScore(0); setMissed([]); setAttempt(null); setPhase('play'); };
  const choose = (option: number) => {
    if (picked !== null || !current) return;
    setPicked(option);
    if (option === current.a) setScore(value => value + 1);
    else setMissed(items => [...items, current]);
  };
  const finish = () => {
    const award = saved ? 0 : 5 + score * 2;
    if (award > 0) addXp(award, 'Daily Quest');
    const record: QuestRecord = {
      score,
      bestScore: Math.max(saved?.bestScore ?? 0, score),
      total: questions.length,
      xpAwarded: saved?.xpAwarded ?? award,
      completedAt: new Date().toISOString(),
      missed: [...missed],
    };
    setHistory(previous => ({ ...previous, [modeKey]: record }));
    setAttempt(record);
    setPhase('result');
  };
  const next = () => {
    if (index + 1 < questions.length) { setIndex(value => value + 1); setPicked(null); }
    else finish();
  };
  const addMissesToReview = () => {
    const source = attempt?.missed ?? saved?.missed ?? [];
    if (!source.length) return;
    setCards(cards => {
      const known = new Set(cards.map(card => card.front));
      const fresh = source.filter(question => !known.has(question.q)).map(question => ({
        id: uid(), subject: question.subject, front: question.q,
        back: `${question.o[question.a]}${question.why ? ` — ${question.why}` : ''}`,
        ease: 2.5, interval: 0, reps: 0, lapses: 0, due: new Date().toISOString(), created: new Date().toISOString(),
      }));
      return [...cards, ...fresh];
    });
    toast('Added to Review', { body: `${source.length} missed question(s) are available as flashcards.`, moduleId: 'review' });
  };
  const shown = attempt ?? saved;
  const xpForNext = saved ? 0 : 5 + questions.length * 2;

  return (
    <ModuleShell title="Daily Quest" sub={`${questions.length} mixed questions · refreshes each day`} onBack={onBack} icon={<Zap size={17} />}>
      {questions.length === 0 && <Empty title="Question bank needed" body="Add offline subject questions to unlock a daily round." />}

      {phase === 'idle' && questions.length > 0 && (
        <>
          <div className="bento-hero mb-3 p-4">
            <div className="flex items-start justify-between gap-3">
              <div><Chip tone={saved ? 'ok' : 'accent'}>{saved ? 'Quest cleared' : 'Today’s quest'}</Chip><h2 className="mt-2 text-[17px]">A little progress, every day.</h2><p className="mt-1 text-[10.5px] leading-relaxed text-[var(--muted)]">Five questions from your offline subject vaults. The daily set stays the same on this device for the whole day.</p></div>
              <CalendarCheck size={24} className="mt-1 shrink-0 text-[var(--accent-2)]" />
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5"><Chip>{today}</Chip><Chip>{questions.length} questions</Chip><Chip tone="warn">{saved ? `+${saved.xpAwarded} XP earned` : `up to +${xpForNext} XP`}</Chip></div>
            <div className="mt-3 grid grid-cols-2 gap-1.5" role="group" aria-label="Daily quest mode">
              <button type="button" onClick={() => setQuestMode('mixed')} className={cn('min-h-8 rounded-lg border text-[10px] font-bold', questMode === 'mixed' ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}>Mixed Daily (5Q)</button>
              <button type="button" onClick={() => setQuestMode('slo')} className={cn('min-h-8 rounded-lg border text-[10px] font-bold', questMode === 'slo' ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}>FBISE SLO Concepts</button>
            </div>
          </div>
          {saved && <div className="bento mb-3 flex items-center gap-2 p-3"><Sparkles size={16} className="text-[var(--ok)]" /><p className="flex-1 text-[11px] text-[var(--muted)]">Best today: <strong className="text-[var(--ink)]">{saved.bestScore}/{saved.total}</strong>. Practice again is always XP-free.</p></div>}
          <Btn variant="grad" className="w-full" onClick={start}>{saved ? <><RotateCcw size={13} /> Practice again · no extra XP</> : <><Zap size={13} /> Start today’s quest</>}</Btn>
          {saved?.missed.length > 0 && <Btn className="mt-2 w-full" onClick={addMissesToReview}><Layers size={13} /> Add today’s misses to Review</Btn>}
        </>
      )}

      {phase === 'play' && current && (
        <div>
          <div className="mb-3 flex items-center justify-between"><Chip tone="accent">{current.subject}</Chip><span className="text-[10px] text-[var(--muted)]">Question {index + 1} of {questions.length} · {score} correct</span></div>
          <Progress value={index / questions.length} className="mb-3" />
          <div className="bento mb-3 p-3.5"><p className="micro mb-1.5">{current.subjectName}</p><p className="text-[13px] font-semibold leading-relaxed" dir="auto"><MathText text={current.q} /></p></div>
          <div className="space-y-1.5">
            {current.o.map((option, optionIndex) => {
              const correct = picked !== null && optionIndex === current.a;
              const wrong = picked === optionIndex && optionIndex !== current.a;
              return <button key={`${optionIndex}-${option}`} onClick={() => choose(optionIndex)} disabled={picked !== null} dir="auto" className={cn('min-h-12 w-full rounded-xl border px-3 py-2 text-left text-[12px] transition', correct ? 'border-[var(--ok)] bg-[color-mix(in_srgb,var(--ok)_12%,transparent)]' : wrong ? 'border-[var(--bad)] bg-[color-mix(in_srgb,var(--bad)_12%,transparent)]' : 'border-white/10 bg-white/[.025] hover:bg-white/[.05]')}><MathText text={option} /></button>;
            })}
          </div>
          {picked !== null && (
            <div className="mt-3 space-y-2">
              {current.conceptKey && (
                <div className="rounded-xl border border-[var(--accent)]/30 bg-[var(--accent)]/[.06] p-2.5 text-[10.5px] leading-relaxed">
                  {current.misconception && <p><b className="text-[var(--warn)]">Rote Trap:</b> <MathText text={current.misconception} /></p>}
                  <p><b className="text-[var(--ok)]">SLO Concept:</b> <MathText text={current.conceptKey} /></p>
                </div>
              )}
              <p className="text-[10.5px] leading-relaxed text-[var(--muted)]" dir="auto"><MathText text={current.why ?? (picked === current.a ? 'Correct.' : `Correct answer: ${current.o[current.a]}`)} /></p>
              <Btn variant="grad" className="w-full" onClick={next}>{index + 1 === questions.length ? 'Finish quest' : 'Next question'} <Check size={13} /></Btn>
            </div>
          )}
        </div>
      )}

      {phase === 'result' && shown && (
        <div className="bento-hero p-4 text-center">
          <Sparkles className="mx-auto mb-2 text-[var(--accent-2)]" size={22} />
          <p className="grad-text text-[38px] font-bold tabular">{attempt?.score ?? shown.score}/{shown.total}</p>
          <p className="text-[11px] text-[var(--muted)]">{attempt ? `Best today: ${Math.max(attempt.bestScore, saved?.bestScore ?? 0)}/${shown.total}` : 'Today’s completed result'} · {attempt?.xpAwarded ?? shown.xpAwarded} XP earned today</p>
          {shown.missed.length > 0 && <div className="mt-4 space-y-1.5 text-left"><p className="micro">A quick look at the misses</p>{shown.missed.map((question, i) => <div key={`${question.q}-${i}`} className="bento p-2.5"><p className="text-[11px] font-semibold" dir="auto">{question.q}</p><p className="mt-1 text-[10px] text-[var(--ok)]" dir="auto">Answer: {question.o[question.a]}</p></div>)}<Btn className="mt-2 w-full" onClick={addMissesToReview}><Layers size={13} /> Add misses to Review</Btn></div>}
          <Btn variant="soft" className="mt-4 w-full" onClick={() => setPhase('idle')}>Back to today</Btn>
        </div>
      )}
    </ModuleShell>
  );
}
