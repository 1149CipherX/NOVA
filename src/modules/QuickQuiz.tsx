import { useEffect, useMemo, useState } from 'react';
import { Layers, Zap } from 'lucide-react';
import { Btn, Empty, ModuleShell, Progress, useLocalState, type ModuleProps } from '@/components/ui';
import { MathText } from '@/components/MathText';
import { SLO_CONCEPT_CHALLENGES } from '@/data/subjects/sloConceptChallenges';
import { SUBJECTS, type Mcq } from '@/data/subjects/study';
import { GK_MCQS } from '@/data/knowledge/generalKnowledge';
import { syncMissedQuestionsToSrs } from '@/lib/studyIntelligence';
import { buildCalculatedDailyQuiz } from '@/lib/dailyCurator';
import { addXp } from '@/lib/xp';
import { sfx } from '@/lib/sfx';
import { emitMascotEvent } from '@/lib/mascotEngine';
import { cn, toast } from '@/lib/utils';

interface Stats { best: Record<string, number>; plays: number }
interface Q extends Mcq { subject: string; misconception?: string; conceptKey?: string; calculatedReason?: string }
const LENGTHS = [5, 10, 15, 25, 40] as const;
const shuffle = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[b[i], b[j]] = [b[j], b[i]]; } return b; };

export function QuickQuiz({ onBack, target }: ModuleProps) {
  const [stats, setStats] = useLocalState<Stats>('nova_quickquiz', { best: {}, plays: 0 });
  const [bankMode, setBankMode] = useState<'subjects' | 'slo' | 'gk' | 'calculated'>(
    target === 'calculated' ? 'calculated' : target === 'slo' ? 'slo' : 'subjects',
  );
  const [scope, setScope] = useState('ALL');
  useEffect(() => {
    if (target === 'calculated') { setBankMode('calculated'); setScope('ALL'); }
    else if (target === 'slo') { setBankMode('slo'); setScope('ALL'); }
  }, [target]);
  const [len, setLen] = useState<number>(10);
  const [qs, setQs] = useState<Q[]>([]);
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [missed, setMissed] = useState<Q[]>([]);
  const [phase, setPhase] = useState<'setup' | 'play' | 'result'>('setup');

  const calculatedBundle = useMemo(() => buildCalculatedDailyQuiz(new Date(), 6), []);
  const pool = useMemo<Q[]>(() => {
    if (bankMode === 'calculated') return calculatedBundle.questions;
    if (bankMode === 'gk') return GK_MCQS.map(m => ({ q: m.q, o: m.o, a: m.a, why: m.why, subject: m.cat }));
    if (bankMode === 'slo') {
      const dedicated = SLO_CONCEPT_CHALLENGES
        .filter(c => scope === 'ALL' || c.subjectShort === scope)
        .map(c => ({
          q: c.q, o: [...c.o], a: c.a, why: c.why, confirmedSlo: c.confirmedSlo, stage: c.stage, difficulty: c.difficulty,
          subject: c.subjectShort, misconception: c.misconception, conceptKey: c.conceptKey,
        }));
      const summative = SUBJECTS
        .filter(s => scope === 'ALL' || s.short === scope)
        .flatMap(s => s.mcqs.filter(m => m.verificationStatus === 'verified' && m.stage === 'summative').map(m => ({ ...m, subject: s.short })));
      return [...dedicated, ...summative];
    }
    return SUBJECTS.filter(s => scope === 'ALL' || s.short === scope).flatMap(s => s.mcqs.map(m => ({ ...m, subject: s.short })));
  }, [scope, bankMode]);
  const total = SUBJECTS.reduce((a, s) => a + s.mcqs.length, 0) + GK_MCQS.length;

  const start = () => {
    setQs(bankMode === 'calculated' ? pool : shuffle(pool).slice(0, len));
    setI(0); setPick(null); setScore(0); setMissed([]); setPhase('play');
  };
  const choose = (o: number) => {
    if (pick !== null) return;
    setPick(o);
    if (o === qs[i].a) {
      sfx('xp', true);
      setScore(s => s + 1);
      emitMascotEvent('shy', 'Clean answer — keep that accuracy locked!', 'quickquiz', 3500);
    } else {
      sfx('error', true);
      setMissed(m => [...m, qs[i]]);
      emitMascotEvent('embarrassed', 'Close slip! Check the concept note below and lock it in.', 'quickquiz', 4000);
    }
  };
  const next = () => {
    if (i + 1 < qs.length) { setI(i + 1); setPick(null); return; }
    const pct = Math.round((score / qs.length) * 100);
    setStats(s => ({ plays: s.plays + 1, best: { ...s.best, [scope]: Math.max(s.best[scope] ?? 0, pct) } }));
    addXp(Math.min(score * 2, 30), 'Quick Quiz');
    emitMascotEvent(
      pct >= 80 ? 'proud' : pct >= 50 ? 'determined' : 'worried',
      pct >= 80 ? `${score}/${qs.length} (${pct}%) — royal accuracy! Ready for the next sprint?` : `${score}/${qs.length} — turn missed concepts into flashcards & crush the rematch!`,
      'quickquiz',
    );
    setPhase('result');
  };
  const addMissed = () => {
    const added = syncMissedQuestionsToSrs(
      bankMode === 'gk' ? 'GK Trivia' : scope === 'ALL' ? 'ICS Mixed' : scope,
      missed.map(m => ({ question: m.q, correct: m.o[m.a], why: m.why })),
    );
    toast(added > 0 ? 'Added to Review' : 'Already in Review', {
      body: added > 0 ? `${added} missed question(s) are now flashcards.` : 'All missed items were already queued in Review.',
      moduleId: 'review',
    });
  };

  const cur = qs[i];
  return (
    <ModuleShell title="Quick Quiz" sub={`${total} questions · ${stats.plays} rounds played`} onBack={onBack} icon={<Zap size={17} />}>
      {phase === 'setup' && (
        <div>
          <p className="micro mb-1.5">Quiz Bank</p>
          <div className="mb-3 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
            <button type="button" onClick={() => { setBankMode('calculated'); setScope('ALL'); }} className={cn('min-h-9 rounded-lg border px-1 text-[10px] font-bold', bankMode === 'calculated' ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}>Calculated ({calculatedBundle.questions.length}Q)</button>
            <button type="button" onClick={() => { setBankMode('subjects'); setScope('ALL'); }} className={cn('min-h-9 rounded-lg border px-1 text-[10px] font-bold', bankMode === 'subjects' ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}>ICS Subjects</button>
            <button type="button" onClick={() => { setBankMode('slo'); setScope('ALL'); }} className={cn('min-h-9 rounded-lg border px-1 text-[10px] font-bold', bankMode === 'slo' ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}>SLO Concepts</button>
            <button type="button" onClick={() => { setBankMode('gk'); setScope('GK'); }} className={cn('min-h-9 rounded-lg border px-1 text-[10px] font-bold', bankMode === 'gk' ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}>GK ({GK_MCQS.length})</button>
          </div>
          {bankMode === 'calculated' && (
            <p className="mb-3 rounded-lg border border-[var(--accent-2)]/30 bg-[var(--accent)]/[.08] px-2.5 py-2 text-[10px] font-semibold text-[var(--accent-2)]">
              {calculatedBundle.focusSummary} — curated strictly from your weak spots &amp; plan (zero randomness).
            </p>
          )}
          {(bankMode === 'subjects' || bankMode === 'slo') && (
            <>
              <p className="micro mb-1.5">Subject</p>
              <div className="no-scrollbar mb-3 flex gap-1.5 overflow-x-auto">
                {['ALL', ...SUBJECTS.map(s => s.short)].map(s => <button key={s} onClick={() => setScope(s)} className={cn('min-h-9 shrink-0 rounded-lg border px-3 text-[10.5px] font-bold', scope === s ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}>{s === 'ALL' ? 'Mixed' : s}{stats.best[s] != null ? ` · ${stats.best[s]}%` : ''}</button>)}
              </div>
            </>
          )}
          <p className="micro mb-1.5">Questions</p>
          <div className="mb-4 grid grid-cols-5 gap-1.5">
            {LENGTHS.map(n => <button key={n} onClick={() => setLen(n)} className={cn('min-h-10 rounded-lg border text-[12px] font-bold', len === n ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}>{n}</button>)}
          </div>
          {pool.length === 0 ? <Empty title="No questions here yet" body="Pick another subject." /> : <Btn variant="grad" className="w-full" onClick={start}>Start · {Math.min(len, pool.length)} questions</Btn>}
          <p className="mt-3 text-[9.5px] leading-snug text-[var(--muted)]">Questions are original practice items. Best score per subject is shown on the chips. Missed questions can become flashcards.</p>
        </div>
      )}

      {phase === 'play' && cur && (
        <div>
          <Progress value={(i + (pick !== null ? 1 : 0)) / qs.length} className="mb-2" />
          <p className="mb-2 text-[10.5px] text-[var(--muted)]">
            Question {i + 1} of {qs.length} · {cur.subject} · score {score}
            {cur.calculatedReason ? ` · ${cur.calculatedReason}` : ''}
          </p>
          <p className="mb-3 text-[13px] font-semibold leading-snug" dir="auto"><MathText text={cur.q} /></p>
          <div className="space-y-1.5">
            {cur.o.map((o, oi) => {
              const state = pick === null ? 'border-white/10' : oi === cur.a ? 'border-[var(--ok)] bg-[color-mix(in_srgb,var(--ok)_12%,transparent)]' : pick === oi ? 'border-[var(--bad)] bg-[color-mix(in_srgb,var(--bad)_12%,transparent)]' : 'border-white/5 opacity-60';
              return <button key={oi} onClick={() => choose(oi)} disabled={pick !== null} dir="auto" className={cn('min-h-11 w-full rounded-xl border px-3 py-2 text-left text-[12px]', state)}><MathText text={o} /></button>;
            })}
          </div>
          {pick !== null && (
            <div className="mt-3">
              {cur.conceptKey && (
                <div className="mb-2 rounded-xl border border-[var(--accent)]/30 bg-[var(--accent)]/[.06] p-2.5 text-[10.5px] leading-relaxed">
                  {cur.misconception && <p><b className="text-[var(--warn)]">Rote Trap:</b> <MathText text={cur.misconception} /></p>}
                  <p><b className="text-[var(--ok)]">Core Concept:</b> <MathText text={cur.conceptKey} /></p>
                </div>
              )}
              {cur.why && <p className="mb-2 text-[11px] leading-relaxed text-[var(--muted)]" dir="auto"><MathText text={cur.why} /></p>}
              <Btn variant="grad" className="w-full" onClick={next}>{i + 1 < qs.length ? 'Next' : 'See result'}</Btn>
            </div>
          )}
        </div>
      )}

      {phase === 'result' && (
        <div className="bento p-5 text-center">
          <p className="grad-text text-[34px] font-bold">{score}/{qs.length}</p>
          <p className="text-[11px] text-[var(--muted)]">{Math.round((score / qs.length) * 100)}% · +{Math.min(score * 2, 30)} XP</p>
          {missed.length > 0 && (
            <div className="mt-4 text-left">
              <p className="micro mb-1.5">Review these</p>
              <ul className="space-y-1.5 text-[11px] leading-snug" dir="auto">{missed.map((m, k) => <li key={k} className="bento p-2.5"><span className="font-semibold"><MathText text={m.q} /></span><br /><span className="text-[var(--ok)]">✓ <MathText text={m.o[m.a]} /></span></li>)}</ul>
              <Btn className="mt-3 w-full" onClick={addMissed}><Layers size={13} /> Add {missed.length} to Review</Btn>
            </div>
          )}
          <div className="mt-4 grid grid-cols-2 gap-2"><Btn onClick={() => setPhase('setup')}>Change setup</Btn><Btn variant="grad" onClick={start}>Play again</Btn></div>
        </div>
      )}
    </ModuleShell>
  );
}
