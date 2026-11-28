import { useMemo, useState } from 'react';
import { History, Search } from 'lucide-react';
import { Btn, Chip, Empty, ModuleShell, Progress, Tabs, useLocalState, type ModuleProps } from '@/components/ui';
import { EVENTS, TRACKS, type Ev, type Track } from '@/data/knowledge/timeline';
import { addXp } from '@/lib/xp';
import { cn, toast } from '@/lib/utils';

const ROUND = 10;
const shuffle = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const pairs = (evs: Ev[]) => {
  const out: [Ev, Ev][] = []; const s = shuffle(evs);
  for (let i = 0; i < s.length - 1 && out.length < ROUND; i += 2) if (s[i].y !== s[i + 1].y) out.push(Math.random() < 0.5 ? [s[i], s[i + 1]] : [s[i + 1], s[i]]);
  return out;
};

export function Timelines({ onBack }: ModuleProps) {
  const [tab, setTab] = useState<'timeline' | 'quiz'>('timeline');
  const [track, setTrack] = useState<'All' | Track>('All');
  const [q, setQ] = useState('');
  const [newestFirst, setNewestFirst] = useState(false);
  const [best, setBest] = useLocalState<number>('nova_timeline_best', 0);
  const [round, setRound] = useState<[Ev, Ev][]>([]);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [done, setDone] = useState(false);

  const pool = useMemo(() => EVENTS.filter(e => track === 'All' || e.track === track), [track]);
  const list = useMemo(() => {
    const n = q.trim().toLowerCase();
    return pool.filter(e => !n || (e.t + ' ' + e.d + ' ' + e.when).toLowerCase().includes(n)).sort((a, b) => newestFirst ? b.y - a.y : a.y - b.y);
  }, [pool, q, newestFirst]);

  const start = () => { setRound(pairs(pool)); setIdx(0); setScore(0); setChosen(null); setDone(false); };
  const answer = (i: number) => {
    if (chosen !== null) return;
    setChosen(i);
    const [a, b] = round[idx]; const correct = (a.y < b.y ? 0 : 1) === i;
    if (correct) setScore(s => s + 1);
  };
  const next = () => {
    if (idx + 1 >= round.length) {
      setDone(true);
      const newBest = score > best;
      if (newBest) { setBest(score); addXp(score, 'Timeline quiz · new best'); }
      toast('Round complete', { body: `${score}/${round.length}${newBest ? ` · +${score} XP · new best` : ' · personal best retained'}` });
    } else { setIdx(i => i + 1); setChosen(null); }
  };

  return (
    <ModuleShell title="Timelines" sub={`${EVENTS.length} key events · best quiz ${best}/${ROUND}`} onBack={onBack} icon={<History size={17} />}>
      <Tabs tabs={[{ id: 'timeline' as const, label: 'Timeline' }, { id: 'quiz' as const, label: 'Which came first?' }]} active={tab} onChange={t => { setTab(t); if (t === 'quiz') start(); }} />
      <div className="no-scrollbar mb-3 flex gap-1.5 overflow-x-auto">
        {(['All', ...TRACKS] as ('All' | Track)[]).map(t => (
          <button key={t} onClick={() => { setTrack(t); if (tab === 'quiz') { const p = EVENTS.filter(e => t === 'All' || e.track === t); setRound(pairs(p)); setIdx(0); setScore(0); setChosen(null); setDone(false); } }} className={cn('min-h-9 shrink-0 rounded-lg border px-3 text-[10.5px] font-bold', track === t ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}>{t}</button>
        ))}
      </div>

      {tab === 'timeline' ? (
        <>
          <div className="relative mb-3">
            <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
            <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search events or years…" className="field pl-9" aria-label="Search timeline" />
          </div>
          <div className="mb-2 flex items-center justify-between">
            <p className="text-[10px] text-[var(--muted)]">{list.length} events</p>
            <Btn small onClick={() => setNewestFirst(v => !v)} ariaLabel="Reverse the order">{newestFirst ? 'Newest first' : 'Oldest first'}</Btn>
          </div>
          {list.length === 0 ? <Empty title="No events found" /> : (
            <ol className="relative ml-2 space-y-2 border-l border-white/10 pl-4">
              {list.map(e => (
                <li key={e.track + e.when + e.t} className="relative">
                  <span className="grad absolute -left-[21px] top-3 h-2.5 w-2.5 rounded-full" aria-hidden />
                  <div className="bento p-3">
                    <p className="text-[10px] font-bold text-[var(--accent-2)]">{e.when}</p>
                    <p className="text-[12.5px] font-semibold leading-snug">{e.t}</p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-[var(--muted)]">{e.d}</p>
                    {track === 'All' && <div className="mt-1.5"><Chip tone="muted">{e.track}</Chip></div>}
                  </div>
                </li>
              ))}
            </ol>
          )}
          <p className="mt-3 text-[9px] leading-snug text-[var(--muted)]">Dates marked “c.” are approximate. Your textbook may prefer slightly different dates — follow it for exams.</p>
        </>
      ) : round.length < 3 ? (
        <Empty title="Not enough events" body="Pick a larger track (or All) to play." />
      ) : done ? (
        <div className="bento p-5 text-center">
          <p className="grad-text text-[30px] font-bold">{score}/{round.length}</p>
          <p className="mt-1 text-[11px] text-[var(--muted)]">Best: {Math.max(best, score)} correct · this round had {round.length} questions</p>
          <div className="mt-4"><Btn variant="grad" onClick={start}>Play again</Btn></div>
        </div>
      ) : (
        <div>
          <Progress value={(idx + (chosen !== null ? 1 : 0)) / round.length} className="mb-3" />
          <p className="mb-2 text-center text-[11px] text-[var(--muted)]">Question {idx + 1} of {round.length} · score {score}</p>
          <p className="mb-2 text-center text-[12.5px] font-semibold">Which happened first?</p>
          <div className="space-y-2">
            {round[idx].map((e, i) => {
              const earlier = round[idx][0].y < round[idx][1].y ? 0 : 1;
              const state = chosen === null ? '' : i === earlier ? 'border-[var(--ok)] bg-[color-mix(in_srgb,var(--ok)_12%,transparent)]' : chosen === i ? 'border-[var(--bad)] bg-[color-mix(in_srgb,var(--bad)_12%,transparent)]' : 'opacity-60';
              return (
                <button key={e.t} onClick={() => answer(i)} disabled={chosen !== null} className={cn('bento w-full p-3 text-left', state)}>
                  <p className="text-[12.5px] font-semibold">{e.t}</p>
                  {chosen !== null && <p className="mt-0.5 text-[10.5px] text-[var(--muted)]">{e.when}</p>}
                </button>
              );
            })}
          </div>
          {chosen !== null && <div className="mt-3"><Btn variant="grad" className="w-full" onClick={next}>{idx + 1 >= round.length ? 'Finish' : 'Next'}</Btn></div>}
        </div>
      )}
    </ModuleShell>
  );
}
