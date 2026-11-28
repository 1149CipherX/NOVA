// Small reusable feature blocks added in round 6: seeded quiz rounds built from existing data,
// and a searchable idioms tab with a quiz mode. Everything is offline and local.
import { useMemo, useState } from 'react';
import { Search, Shuffle } from 'lucide-react';
import { Accordion, Btn, McqBank, Tabs } from '@/components/ui';
import type { Mcq } from '@/data/subjects/study';
import { X_IDIOMS } from '@/data/expansions/expansion';
import { X2_IDIOMS } from '@/data/expansions/expansion2';
import { seededShuffle } from '@/lib/utils';

/** Build one MCQ: correct answer plus three distractors, with the correct slot shuffled. */
export function makeMcq(prompt: string, correct: string, pool: string[], seed: number, why?: string): Mcq {
  const wrong = seededShuffle(Array.from(new Set(pool.filter(x => x !== correct))), seed).slice(0, 3);
  const opts = seededShuffle([correct, ...wrong], seed + 7);
  return { q: prompt, o: opts, a: opts.indexOf(correct), why };
}

/** A fresh seeded round of `n` questions; "New round" reshuffles. */
export function QuizRound<T>({ items, make, n = 8, xpSource, label }: { items: T[]; make: (item: T, index: number, seed: number) => Mcq; n?: number; xpSource: string; label: string }) {
  const [round, setRound] = useState(() => Math.floor(Math.random() * 100000));
  // `make` is intentionally not a dependency: callers pass inline lambdas, and output depends only on round.
  /* eslint-disable react-hooks/exhaustive-deps */
  const questions = useMemo(
    () => seededShuffle(items.map((it, i) => [it, i] as [T, number]), round).slice(0, n).map(([it, i], k) => make(it, i, round + k * 13)),
    [items, round, n],
  );
  /* eslint-enable react-hooks/exhaustive-deps */
  return (
    <>
      <div className="mb-2 flex items-center justify-between">
        <p className="text-[10.5px] text-[var(--muted)]">{label} · {questions.length} questions</p>
        <Btn small onClick={() => setRound(r => r + 1)} ariaLabel="New quiz round"><Shuffle size={13} />New round</Btn>
      </div>
      <McqBank key={round} questions={questions} xpSource={xpSource} label={label} />
    </>
  );
}

const IDIOMS = [...X_IDIOMS, ...X2_IDIOMS.filter(x => !X_IDIOMS.some(y => y.i.toLowerCase() === x.i.toLowerCase()))];

export function IdiomsTab() {
  const [mode, setMode] = useState<'browse' | 'quiz'>('browse');
  const [q, setQ] = useState('');
  const list = IDIOMS.filter(x => (x.i + ' ' + x.m).toLowerCase().includes(q.trim().toLowerCase()));
  const make = useMemo(() => (it: typeof IDIOMS[number], _i: number, seed: number) =>
    makeMcq(`What does "${it.i}" mean?`, it.m, IDIOMS.map(x => x.m), seed, `Example: ${it.ex}`), []);
  return (
    <>
      <Tabs tabs={[{ id: 'browse' as const, label: `Browse (${IDIOMS.length})` }, { id: 'quiz' as const, label: 'Quiz me' }]} active={mode} onChange={setMode} />
      {mode === 'browse' ? (
        <>
          <label className="relative mb-3 block"><Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
            <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search idioms…" aria-label="Search idioms" className="field pl-9" /></label>
          {list.map(x => (
            <Accordion key={x.i} title={x.i}>
              <p className="text-[11.5px] leading-relaxed">{x.m}</p>
              <p className="mt-1.5 text-[11px] italic text-[var(--muted)]">“{x.ex}”</p>
            </Accordion>
          ))}
          {!list.length && <p className="bento p-4 text-center text-[11px] text-[var(--muted)]">No idioms match that search.</p>}
        </>
      ) : <QuizRound items={IDIOMS} make={make} n={8} xpSource="Idioms quiz" label="Idioms quiz" />}
    </>
  );
}
