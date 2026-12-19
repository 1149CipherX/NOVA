import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Layers, RotateCcw, Shuffle, Sparkles, Trophy, X } from 'lucide-react';
import type { ModuleProps } from '@/components/ui';
import { Btn, Chip, Empty, ModuleShell, Progress, useLocalState } from '@/components/ui';
import { MathText } from '@/components/MathText';
import { ROUND, buildRound, sanitizeHistory, type NexusQ } from '@/lib/nexusQuiz';
import type { SrsCard } from '@/lib/srs';
import { addXp } from '@/lib/xp';
import { toast, uid } from '@/lib/utils';
import { useBrand } from '@/lib/brand';
import { cn } from '@/utils/cn';

export default function NexusGauntlet({ onBack }: ModuleProps) {
  const b = useBrand();
  const [seed, setSeed] = useState(() => Date.now() >>> 0);
  const questions = useMemo(() => buildRound(seed), [seed]);
  const [rawHistory, setHistory] = useLocalState<unknown>('nova_nexus_history', { best: 0, rounds: 0, last: 0 });
  const history = useMemo(() => sanitizeHistory(rawHistory), [rawHistory]);
  const [cards, setCards] = useLocalState<SrsCard[]>('nova_srs_cards', []);
  const [phase, setPhase] = useState<'idle' | 'play' | 'result'>('idle');
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [missed, setMissed] = useState<NexusQ[]>([]);
  const [reviewed, setReviewed] = useState(false);
  const questionRef = useRef<HTMLDivElement>(null);
  const current = questions[index];

  const start = () => {
    setIndex(0); setPicked(null); setScore(0); setMissed([]); setReviewed(false); setPhase('play');
  };
  const choose = (option: number) => {
    if (picked !== null || !current) return;
    setPicked(option);
    if (option === current.answer) {
      setScore(value => value + 1);
      // Award immediately so abandoning a round never erases real progress.
      addXp(2, 'Nexus Gauntlet');
    } else {
      setMissed(list => [...list, current]);
    }
  };
  const next = () => {
    if (index + 1 < questions.length) { setIndex(value => value + 1); setPicked(null); return; }
    setHistory((previous: unknown) => {
      const safe = sanitizeHistory(previous);
      return { best: Math.max(safe.best, score), rounds: safe.rounds + 1, last: score };
    });
    setPhase('result');
  };
  const again = () => {
    setSeed((Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0);
    setIndex(0); setPicked(null); setScore(0); setMissed([]); setReviewed(false); setPhase('idle');
  };

  const addMissesToReview = () => {
    if (!missed.length) { toast('No misses to add'); return; }
    const known = new Set(cards.map(card => card.front));
    const fresh: SrsCard[] = missed.filter(question => !known.has(question.prompt)).map(question => ({
      id: uid(), subject: question.subject, front: b(question.prompt),
      back: `${b(question.options[question.answer])}${question.why ? ` — ${b(question.why)}` : ''}`,
      ease: 2.5, interval: 0, reps: 0, lapses: 0, due: new Date().toISOString(), created: new Date().toISOString(),
    }));
    if (!fresh.length) {
      setReviewed(true);
      toast('Already in Review', { body: 'These misses are already in your Review deck.' });
      return;
    }
    setCards([...cards, ...fresh]);
    setReviewed(true);
    toast('Added to Review', { body: `${fresh.length} missed question(s) are now flashcards.`, moduleId: 'review' });
  };

  // Move focus to the question so screen readers announce each new prompt.
  useEffect(() => {
    if (phase === 'play') questionRef.current?.focus({ preventScroll: true });
  }, [phase, index]);

  // Keyboard play: 1–4 / A–D to answer, Enter/Space to continue.
  useEffect(() => {
    if (phase !== 'play' || !current) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && /^(input|textarea|select)$/i.test(target.tagName)) return;
      if (picked === null) {
        const key = event.key.toLowerCase();
        const fromNumber = '1234'.indexOf(key);
        const fromLetter = 'abcd'.indexOf(key);
        const choice = fromNumber >= 0 ? fromNumber : fromLetter;
        if (choice >= 0 && choice < current.options.length) {
          event.preventDefault();
          choose(choice);
        }
        return;
      }
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        next();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const perfect = score === questions.length;
  const strong = score >= Math.ceil(questions.length * 0.7);
  const earned = score * 2;

  return (
    <ModuleShell
      title="Nexus Gauntlet"
      sub={`Experimental · ${questions.length} questions across every ${b('NOVA')} section`}
      onBack={onBack}
      icon={<Sparkles size={17} />}
      right={<Chip tone="accent">Beta</Chip>}
    >
      {questions.length === 0 && <Empty title="Nexus is warming up" body="Add a few questions, capitals or terms and try again." />}

      {questions.length > 0 && phase === 'idle' && (
        <>
          <div className="bento-hero mb-3 p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <Chip tone="accent">Experimental knowledge arena</Chip>
                <h2 className="mt-2 text-[17px]">One round. Every section.</h2>
                <p className="mt-1 text-[10.5px] leading-relaxed text-[var(--muted)]">
                  Ten questions drawn from HSSC-II subjects, the world atlas, glossary terms, general knowledge, quotes and facts. Each correct answer earns XP instantly, and every finished round can send misses straight to Review.
                </p>
              </div>
              <Sparkles size={24} className="mt-1 shrink-0 text-[var(--accent-2)]" />
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              <Chip><Trophy size={9} /> Best {history.best}/{ROUND}</Chip>
              <Chip>{history.rounds} rounds</Chip>
              <Chip tone="warn">+2 XP per correct answer</Chip>
            </div>
          </div>
          <div className="bento mb-3 grid grid-cols-3 gap-1.5 p-2 text-center">
            {[['Subjects', '3'], ['Atlas', '2'], ['Terms', '2'], ['GK', '1'], ['Quotes', '1'], ['Facts', '1']].map(([label, n]) => (
              <div key={label} className="rounded-xl bg-white/[.03] px-2 py-2">
                <p className="text-[16px] font-bold tabular">{n}</p>
                <p className="text-[9px] text-[var(--muted)]">{label}</p>
              </div>
            ))}
          </div>
          <Btn variant="grad" className="w-full" onClick={start}><Sparkles size={13} />Enter the Nexus</Btn>
          <p className="mt-2 text-center text-[9px] text-[var(--muted)]">Keyboard: 1–4 or A–D to answer · Enter to continue</p>
        </>
      )}

      {questions.length > 0 && phase === 'play' && current && (
        <>
          <div className="mb-2 flex items-center justify-between gap-2">
            <Chip tone="info">{current.label}</Chip>
            <span className="text-[10px] tabular text-[var(--muted)]">Q {index + 1} / {questions.length}</span>
          </div>
          <Progress
            value={(index + (picked !== null ? 1 : 0)) / questions.length}
            label={`Question ${index + 1} of ${questions.length}`}
            className="mb-3"
          />
          <div ref={questionRef} tabIndex={-1} className="bento mb-3 p-3.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-2)]">
            <p className="whitespace-pre-line text-[13px] font-medium leading-relaxed"><MathText text={b(current.prompt)} /></p>
          </div>
          <div className="space-y-2" role="group" aria-label="Answer options">
            {current.options.map((option, i) => {
              const isAnswer = i === current.answer;
              const isPicked = picked === i;
              return (
                <button
                  key={`${i}-${option.slice(0, 12)}`}
                  type="button"
                  onClick={() => choose(i)}
                  disabled={picked !== null}
                  aria-pressed={isPicked}
                  aria-label={`Option ${String.fromCharCode(65 + i)}: ${b(option)}`}
                  className={cn(
                    'min-h-11 w-full rounded-xl border px-3 py-2 text-left text-[12px] leading-snug transition',
                    picked === null && 'border-white/10 bg-white/[.03]',
                    picked !== null && isAnswer && 'border-[var(--ok)]/50 bg-[var(--ok)]/10',
                    picked !== null && isPicked && !isAnswer && 'border-[var(--bad)]/50 bg-[var(--bad)]/10',
                    picked !== null && !isAnswer && !isPicked && 'border-white/5 bg-white/[.02] text-[var(--muted)]',
                  )}
                >
                  <span className="flex items-center gap-2">
                    <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full border border-white/15 text-[9px] font-bold">{String.fromCharCode(65 + i)}</span>
                    <span className="flex-1"><MathText text={b(option)} /></span>
                    {picked !== null && isAnswer && <Check size={14} className="shrink-0 text-[var(--ok)]" />}
                    {picked !== null && isPicked && !isAnswer && <X size={14} className="shrink-0 text-[var(--bad)]" />}
                  </span>
                </button>
              );
            })}
          </div>
          {picked !== null && (
            <div className="anim-fade mt-3">
              <div className="bento p-3 text-[11px] leading-relaxed" role="status" aria-live="polite">
                <p className={cn('mb-1 font-bold', picked === current.answer ? 'text-[var(--ok)]' : 'text-[var(--bad)]')}>
                  {picked === current.answer ? 'Correct · +2 XP' : 'Not quite'}
                </p>
                <p className="text-[var(--muted)]"><MathText text={b(current.why)} /></p>
              </div>
              <Btn variant="grad" className="mt-2 w-full" onClick={next}>
                {index + 1 < questions.length ? 'Next question' : 'Finish round'}
              </Btn>
            </div>
          )}
        </>
      )}

      {questions.length > 0 && phase === 'result' && (
        <>
          <div className="bento-hero mb-3 p-4 text-center" role="status" aria-live="polite">
            <p className="grad-text text-[34px] font-bold tabular">{score}/{questions.length}</p>
            <p className="mt-1 text-[12px] font-semibold">{perfect ? 'Flawless Nexus run.' : strong ? 'Strong cross-section recall.' : 'Every miss is a card waiting to be learned.'}</p>
            <p className="mt-0.5 text-[10px] text-[var(--muted)]">Best {Math.max(history.best, score)}/{ROUND} · +{earned} XP this round</p>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              <Btn variant="grad" onClick={again}><RotateCcw size={13} />New round</Btn>
              <Btn onClick={addMissesToReview} disabled={!missed.length || reviewed}>
                <Layers size={13} />{reviewed ? 'Added to Review' : 'Misses to Review'}
              </Btn>
            </div>
          </div>
          {missed.length > 0 && (
            <div className="bento p-3">
              <p className="mb-1.5 flex items-center gap-1 text-[11px] font-bold"><Shuffle size={12} className="text-[var(--accent-2)]" />Review these</p>
              <div className="space-y-1.5">
                {missed.map(question => (
                  <div key={question.id} className="rounded-lg border border-white/[.06] bg-white/[.02] p-2">
                    <p className="text-[9px] font-semibold uppercase tracking-[.08em] text-[var(--accent-2)]">{question.label}</p>
                    <p className="mt-0.5 text-[10.5px] font-medium leading-snug"><MathText text={b(question.prompt)} /></p>
                    <p className="mt-0.5 text-[9.5px] font-semibold text-[var(--ok)]"><MathText text={b(question.options[question.answer])} /></p>
                    <p className="mt-0.5 text-[9px] leading-snug text-[var(--muted)]"><MathText text={b(question.why)} /></p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </ModuleShell>
  );
}
