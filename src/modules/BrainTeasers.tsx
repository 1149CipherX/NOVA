import { useMemo, useState } from 'react';
import { Brain, Check, Eye, HelpCircle, RotateCcw, Shuffle } from 'lucide-react';
import { RIDDLES, RIDDLE_KINDS, RIDDLES_SOLVED_KEY, riddleOfDay, type Riddle, type RiddleKind } from '@/data/knowledge/riddles';
import { dayNumber } from '@/data/knowledge/dailyInspire';
import { Btn, Chip, Empty, ModuleShell, Progress, Section, Tabs, useLocalState, type ModuleProps } from '@/components/ui';
import { cn } from '@/lib/utils';

type Tab = 'today' | 'all' | 'unsolved';

function Card({ r, solved, onSolve, onUnsolve }: { r: Riddle; solved: boolean; onSolve: () => void; onUnsolve: () => void }) {
  const [hint, setHint] = useState(false);
  const [show, setShow] = useState(false);
  return (
    <div className="bento p-3">
      <div className="mb-1.5 flex items-center justify-between">
        <Chip tone="accent">{r.kind}</Chip>
        {solved && <Chip tone="ok"><Check size={10} /> Solved</Chip>}
      </div>
      <p className="text-[13px] font-medium leading-snug">{r.q}</p>
      {hint && !show && <p className="mt-2 text-[11px] text-[var(--warn)]">Hint: {r.hint}</p>}
      {show && (
        <div className="mt-2 rounded-lg border border-white/10 bg-white/[.03] p-2.5">
          <p className="text-[12.5px] font-bold">{r.a}</p>
          {r.why && <p className="mt-1 text-[11px] leading-snug text-[var(--muted)]">{r.why}</p>}
        </div>
      )}
      <div className="mt-2.5 flex flex-wrap gap-2">
        {!show && <Btn small variant="ghost" onClick={() => setHint(true)} ariaLabel="Show hint"><HelpCircle size={13} />Hint</Btn>}
        {!show
          ? <Btn small variant="ghost" onClick={() => setShow(true)} ariaLabel="Reveal answer"><Eye size={13} />Reveal</Btn>
          : <Btn small variant="ghost" onClick={() => setShow(false)} ariaLabel="Hide answer">Hide</Btn>}
        {!solved
          ? <Btn small variant="grad" onClick={onSolve} ariaLabel="Mark as solved"><Check size={13} />I got it</Btn>
          : <Btn small variant="ghost" onClick={onUnsolve} ariaLabel="Mark as unsolved"><RotateCcw size={13} />Undo</Btn>}
      </div>
    </div>
  );
}

export default function BrainTeasers({ onBack }: ModuleProps) {
  const [tab, setTab] = useState<Tab>('today');
  const [kind, setKind] = useState<RiddleKind | 'All'>('All');
  const [solvedIds, setSolvedIds] = useLocalState<string[]>(RIDDLES_SOLVED_KEY, []);
  const [randomId, setRandomId] = useState<string | null>(null);

  const solved = useMemo(() => new Set(solvedIds), [solvedIds]);
  const solve = (id: string) => setSolvedIds(p => (p.includes(id) ? p : [...p, id]));
  const unsolve = (id: string) => setSolvedIds(p => p.filter(x => x !== id));

  const today = riddleOfDay(dayNumber());
  const random = randomId ? RIDDLES.find(r => r.id === randomId) : undefined;
  const pickRandom = () => {
    const pool = RIDDLES.filter(r => !solved.has(r.id) && r.id !== randomId);
    const from = pool.length ? pool : RIDDLES;
    setRandomId(from[Math.floor(Math.random() * from.length)].id);
  };

  const list = RIDDLES.filter(r => (kind === 'All' || r.kind === kind) && (tab !== 'unsolved' || !solved.has(r.id)));
  const done = RIDDLES.filter(r => solved.has(r.id)).length;

  return (
    <ModuleShell title="Brain Teasers" sub={`${RIDDLES.length} riddles & puzzles · ${done} solved`} onBack={onBack} icon={<Brain size={18} />}>
      <div className="bento mb-3 p-3">
        <div className="mb-1.5 flex items-center justify-between text-[10px] font-semibold uppercase tracking-[.1em] text-[var(--muted)]">
          <span>Progress</span><span className="tabular">{done}/{RIDDLES.length}</span>
        </div>
        <Progress value={done / RIDDLES.length} />
      </div>

      <Tabs<Tab> tabs={[{ id: 'today', label: 'Riddle of the day' }, { id: 'all', label: 'All' }, { id: 'unsolved', label: 'Unsolved' }]} active={tab} onChange={setTab} />

      {tab === 'today' ? (
        <>
          {/* key forces the reveal/hint state to reset when the card changes */}
          <Card key={today.id} r={today} solved={solved.has(today.id)} onSolve={() => solve(today.id)} onUnsolve={() => unsolve(today.id)} />
          <Section title="Want another?" className="mt-4">
            <Btn variant="ghost" onClick={pickRandom} className="mb-2"><Shuffle size={14} />Random unsolved riddle</Btn>
            {random && <Card key={random.id} r={random} solved={solved.has(random.id)} onSolve={() => solve(random.id)} onUnsolve={() => unsolve(random.id)} />}
          </Section>
        </>
      ) : (
        <>
          <div className="no-scrollbar mb-2 flex gap-1.5 overflow-x-auto">
            {(['All', ...RIDDLE_KINDS] as (RiddleKind | 'All')[]).map(k => (
              <button key={k} onClick={() => setKind(k)} aria-pressed={kind === k}
                className={cn('min-h-8 shrink-0 rounded-full border px-3 text-[10px] font-semibold transition',
                  kind === k ? 'border-transparent bg-[var(--accent)] text-white' : 'border-white/10 bg-white/[.03] text-[var(--muted)]')}>
                {k}
              </button>
            ))}
          </div>
          <div className="space-y-2">
            {list.length
              ? list.map(r => <Card key={r.id} r={r} solved={solved.has(r.id)} onSolve={() => solve(r.id)} onUnsolve={() => unsolve(r.id)} />)
              : <Empty icon={<Brain size={18} />} title={tab === 'unsolved' ? 'All solved here!' : 'Nothing here'} body="Try another category, or come back tomorrow for a new riddle of the day." />}
          </div>
        </>
      )}
    </ModuleShell>
  );
}
