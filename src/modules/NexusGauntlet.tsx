import { useMemo, useState } from 'react';
import { Check, Layers, RotateCcw, Shuffle, Sparkles, Trophy, X } from 'lucide-react';
import type { ModuleProps } from '@/components/ui';
import { Btn, Chip, Empty, ModuleShell, Progress, useLocalState } from '@/components/ui';
import { MathText } from '@/components/MathText';
import { SUBJECTS } from '@/data/subjects/study';
import { GLOSSARY } from '@/data/subjects/glossary';
import { GK_MCQS } from '@/data/knowledge/generalKnowledge';
import { FACTS, QUOTES, cleanAuthor } from '@/data/knowledge/dailyInspire';
import { WORLD_PLACES } from '@/data/knowledge/worldMap';
import type { SrsCard } from '@/lib/srs';
import { addXp } from '@/lib/xp';
import { toast, uid } from '@/lib/utils';
import { cn } from '@/utils/cn';

type NexusSource = 'GK' | 'Subject' | 'World' | 'Terms' | 'Quotes' | 'Facts';

interface NexusQ {
  id: string;
  source: NexusSource;
  label: string;
  subject: string;
  prompt: string;
  options: string[];
  answer: number;
  why: string;
}

interface NexusHistory {
  best: number;
  rounds: number;
  last: number;
}

const ROUND = 10;

/** Small deterministic PRNG so a round stays stable while it is on screen. */
function makeRng(seed: number) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function shuffled<T>(list: T[], rng: () => number): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function uniqueOptions(options: string[], answer: string): { options: string[]; answer: number } | null {
  const clean: string[] = [];
  for (const option of options) if (option && !clean.some(x => x.toLowerCase() === option.toLowerCase())) clean.push(option);
  if (clean.length < 2) return null;
  const at = clean.findIndex(x => x.toLowerCase() === answer.toLowerCase());
  if (at < 0) return null;
  return { options: clean, answer: at };
}

function subjectQuestions(rng: () => number): NexusQ[] {
  const out: NexusQ[] = [];
  for (const subject of SUBJECTS) {
    for (const mcq of shuffled(subject.mcqs, rng).slice(0, 4)) {
      const shuffledOptions = shuffled(mcq.o, rng);
      const answer = shuffledOptions.indexOf(mcq.o[mcq.a]);
      if (answer < 0) continue;
      out.push({
        id: uid(),
        source: 'Subject',
        label: subject.short,
        subject: subject.short,
        prompt: mcq.q,
        options: shuffledOptions,
        answer,
        why: mcq.why ?? `${subject.name} · ${subject.units[0]?.title ?? 'Core syllabus'}`,
      });
    }
  }
  return out;
}

function gkQuestions(rng: () => number): NexusQ[] {
  return shuffled(GK_MCQS, rng).slice(0, 24).map(mcq => ({
    id: uid(),
    source: 'GK',
    label: mcq.cat,
    subject: 'GK',
    prompt: mcq.q,
    options: mcq.o,
    answer: mcq.a,
    why: mcq.why,
  }));
}

function worldQuestions(rng: () => number): NexusQ[] {
  const withCapital = WORLD_PLACES.filter(p => !!p.capital);
  const out: NexusQ[] = [];
  for (const place of shuffled(withCapital, rng).slice(0, 24)) {
    const correct = place.capital as string;
    const decoys = shuffled(withCapital.filter(p => p.capital !== correct), rng).slice(0, 3).map(p => p.capital as string);
    const built = uniqueOptions([correct, ...decoys], correct);
    if (!built) continue;
    const options = shuffled(built.options, rng);
    out.push({
      id: uid(),
      source: 'World',
      label: 'World Atlas',
      subject: 'WORLD',
      prompt: `What is the capital of ${place.name}?`,
      options,
      answer: options.findIndex(x => x === correct),
      why: `${place.name} · ${place.continent}. ${place.summary}`,
    });
  }
  return out;
}

function termQuestions(rng: () => number): NexusQ[] {
  const bySubject = new Map<string, typeof GLOSSARY>();
  for (const term of GLOSSARY) {
    const list = bySubject.get(term.s) ?? [];
    list.push(term);
    bySubject.set(term.s, list);
  }
  const out: NexusQ[] = [];
  for (const [key, list] of bySubject) {
    for (const term of shuffled(list, rng).slice(0, 4)) {
      const decoys = shuffled(list.filter(t => t.t !== term.t), rng).slice(0, 3).map(t => t.d);
      const built = uniqueOptions([term.d, ...decoys], term.d);
      if (!built) continue;
      const correct = built.options[0];
      const options = shuffled(built.options, rng);
      out.push({
        id: uid(),
        source: 'Terms',
        label: `${key} term`,
        subject: key,
        prompt: `What does “${term.t}” mean?`,
        options,
        answer: options.findIndex(x => x === correct),
        why: `${term.t} — ${term.d}`,
      });
    }
  }
  return out;
}

function quoteQuestions(rng: () => number): NexusQ[] {
  const pool = QUOTES.map(q => ({ q, author: cleanAuthor(q) })).filter((x): x is { q: (typeof QUOTES)[number]; author: string } => !!x.author);
  const authors = [...new Set(pool.map(x => x.author))];
  return shuffled(pool, rng).filter((x, i, arr) => arr.findIndex(y => y.q.id === x.q.id) === i).slice(0, 12).map(({ q, author }) => {
    const decoys = shuffled(authors.filter(a => a !== author), rng).slice(0, 3);
    const options = shuffled([author, ...decoys], rng);
    return {
      id: uid(),
      source: 'Quotes' as const,
      label: 'Quote author',
      subject: 'ENG',
      prompt: `Who is credited with: “${q.text}”?`,
      options,
      answer: options.findIndex(x => x === author),
      why: `“${q.text}” — ${q.by}`,
    };
  });
}

function factQuestions(rng: () => number): NexusQ[] {
  const topics = [...new Set(FACTS.map(fact => fact.topic))];
  if (topics.length < 4) return [];
  return shuffled(FACTS.filter(fact => topics.includes(fact.topic)), rng).slice(0, 12).map(fact => {
    const decoys = shuffled(topics.filter(t => t !== fact.topic), rng).slice(0, 3);
    const options = shuffled([fact.topic, ...decoys], rng);
    return {
      id: uid(),
      source: 'Facts' as const,
      label: 'Fact topic',
      subject: 'GK',
      prompt: `Which topic best matches this fact?\n“${fact.text}”`,
      options,
      answer: options.findIndex(x => x === fact.topic),
      why: `Topic: ${fact.topic}. ${fact.text}`,
    };
  });
}

function buildRound(seed: number): NexusQ[] {
  const rng = makeRng(seed);
  const pools: Record<NexusSource, NexusQ[]> = {
    GK: gkQuestions(rng),
    Subject: subjectQuestions(rng),
    World: worldQuestions(rng),
    Terms: termQuestions(rng),
    Quotes: quoteQuestions(rng),
    Facts: factQuestions(rng),
  };
  const recipe: [NexusSource, number][] = [
    ['Subject', 3], ['World', 2], ['Terms', 2], ['GK', 1], ['Quotes', 1], ['Facts', 1],
  ];
  const picked: NexusQ[] = [];
  for (const [source, count] of recipe) {
    picked.push(...shuffled(pools[source], rng).slice(0, count));
  }
  const fallback = shuffled([...pools.GK, ...pools.Subject, ...pools.World, ...pools.Terms], rng);
  for (const q of fallback) {
    if (picked.length >= ROUND) break;
    if (!picked.some(x => x.prompt === q.prompt)) picked.push(q);
  }
  return shuffled(picked.slice(0, ROUND), rng);
}

export default function NexusGauntlet({ onBack }: ModuleProps) {
  const [seed, setSeed] = useState(() => Date.now() >>> 0);
  const questions = useMemo(() => buildRound(seed), [seed]);
  const [history, setHistory] = useLocalState<NexusHistory>('nova_nexus_history', { best: 0, rounds: 0, last: 0 });
  const [, setCards] = useLocalState<SrsCard[]>('nova_srs_cards', []);
  const [phase, setPhase] = useState<'idle' | 'play' | 'result'>('idle');
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [missed, setMissed] = useState<NexusQ[]>([]);
  const [awarded, setAwarded] = useState(0);
  const current = questions[index];

  const start = () => {
    setIndex(0); setPicked(null); setScore(0); setMissed([]); setAwarded(0); setPhase('play');
  };
  const choose = (option: number) => {
    if (picked !== null || !current) return;
    setPicked(option);
    if (option === current.answer) setScore(v => v + 1);
    else setMissed(list => [...list, current]);
  };
  const next = () => {
    if (index + 1 < questions.length) { setIndex(i => i + 1); setPicked(null); return; }
    const award = Math.min(20, score * 2);
    if (award > 0) addXp(award, 'Nexus Gauntlet');
    setAwarded(award);
    setHistory(h => ({ best: Math.max(h.best, score), rounds: h.rounds + 1, last: score }));
    setPhase('result');
  };
  const again = () => { setSeed((Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0); setPhase('idle'); };
  const addMissesToReview = () => {
    if (!missed.length) { toast('No misses to add'); return; }
    setCards(cards => {
      const known = new Set(cards.map(card => card.front));
      const fresh = missed.filter(q => !known.has(q.prompt)).map(q => ({
        id: uid(), subject: q.subject, front: q.prompt,
        back: `${q.options[q.answer]}${q.why ? ` — ${q.why}` : ''}`,
        ease: 2.5, interval: 0, reps: 0, lapses: 0, due: new Date().toISOString(), created: new Date().toISOString(),
      }));
      return [...cards, ...fresh];
    });
    toast('Added to Review', { body: `${missed.length} missed question(s) are now flashcards.`, moduleId: 'review' });
  };

  return (
    <ModuleShell
      title="Nexus Gauntlet"
      sub={`Experimental · ${questions.length} questions across every NOVA section`}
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
                  Ten questions drawn from HSSC-II subjects, the world atlas, glossary terms, general knowledge, quotes and facts. Each finished round earns XP and can send misses straight to Review.
                </p>
              </div>
              <Sparkles size={24} className="mt-1 shrink-0 text-[var(--accent-2)]" />
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              <Chip><Trophy size={9} /> Best {history.best}/{ROUND}</Chip>
              <Chip>{history.rounds} rounds</Chip>
              <Chip tone="warn">up to +20 XP</Chip>
            </div>
          </div>
          <div className="bento mb-3 grid grid-cols-3 gap-1.5 p-2 text-center">
            {[['Subjects', '3'], ['Atlas', '2'], ['Terms', '2']].map(([label, n]) => (
              <div key={label} className="rounded-xl bg-white/[.03] px-2 py-2">
                <p className="text-[16px] font-bold tabular">{n}</p>
                <p className="text-[9px] text-[var(--muted)]">{label}</p>
              </div>
            ))}
          </div>
          <Btn variant="grad" className="w-full" onClick={start}><Sparkles size={13} />Enter the Nexus</Btn>
        </>
      )}

      {questions.length > 0 && phase === 'play' && current && (
        <>
          <div className="mb-2 flex items-center justify-between gap-2">
            <Chip tone="info">{current.label}</Chip>
            <span className="text-[10px] tabular text-[var(--muted)]">Q {index + 1} / {questions.length}</span>
          </div>
          <Progress value={((index + (picked !== null ? 1 : 0)) / questions.length) * 100} className="mb-3" />
          <div className="bento mb-3 p-3.5">
            <p className="whitespace-pre-line text-[13px] font-medium leading-relaxed"><MathText text={current.prompt} /></p>
          </div>
          <div className="space-y-2">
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
                    <span className="flex-1"><MathText text={option} /></span>
                    {picked !== null && isAnswer && <Check size={14} className="shrink-0 text-[var(--ok)]" />}
                    {picked !== null && isPicked && !isAnswer && <X size={14} className="shrink-0 text-[var(--bad)]" />}
                  </span>
                </button>
              );
            })}
          </div>
          {picked !== null && (
            <div className="anim-fade mt-3">
              <div className="bento p-3 text-[11px] leading-relaxed">
                <p className={cn('mb-1 font-bold', picked === current.answer ? 'text-[var(--ok)]' : 'text-[var(--bad)]')}>
                  {picked === current.answer ? 'Correct' : 'Not quite'}
                </p>
                <p className="text-[var(--muted)]"><MathText text={current.why} /></p>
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
          <div className="bento-hero mb-3 p-4 text-center">
            <p className="grad-text text-[34px] font-bold tabular">{score}/{questions.length}</p>
            <p className="mt-1 text-[12px] font-semibold">{score === questions.length ? 'Flawless Nexus run.' : score >= 7 ? 'Strong cross-section recall.' : 'Every miss is a card waiting to be learned.'}</p>
            <p className="mt-0.5 text-[10px] text-[var(--muted)]">Best {Math.max(history.best, score)}/{ROUND} · +{awarded} XP this round</p>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              <Btn variant="grad" onClick={again}><RotateCcw size={13} />New round</Btn>
              <Btn onClick={addMissesToReview} disabled={!missed.length}><Layers size={13} />Misses to Review</Btn>
            </div>
          </div>
          {missed.length > 0 && (
            <div className="bento p-3">
              <p className="mb-1.5 flex items-center gap-1 text-[11px] font-bold"><Shuffle size={12} className="text-[var(--accent-2)]" />Review these</p>
              <div className="space-y-1.5">
                {missed.map(q => (
                  <div key={q.id} className="rounded-lg border border-white/[.06] bg-white/[.02] p-2">
                    <p className="text-[10.5px] font-medium leading-snug"><MathText text={q.prompt} /></p>
                    <p className="mt-0.5 text-[9.5px] text-[var(--ok)]"><MathText text={q.options[q.answer]} /></p>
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
