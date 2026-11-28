import { useMemo, useState } from 'react';
import { Check, Layers, Lightbulb, RotateCcw, Search } from 'lucide-react';
import { Btn, Chip, Empty, ModuleShell, Progress, Tabs, useLocalState, type ModuleProps } from '@/components/ui';
import { GLOSSARY, GLOSSARY_SUBJECTS, type Term } from '@/data/subjects/glossary';
import type { SrsCard } from '@/lib/srs';
import { cn, dayKey, hashStr, toast, uid } from '@/lib/utils';

const key = (t: Term) => `${t.s}:${t.t}`;

export function Glossary({ onBack }: ModuleProps) {
  const [known, setKnown] = useLocalState<string[]>('nova_glossary_known', []);
  const [, setCards] = useLocalState<SrsCard[]>('nova_srs_cards', []);
  const [tab, setTab] = useState<'browse' | 'practice'>('browse');
  const [sub, setSub] = useState<'All' | Term['s']>('All');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const [reveal, setReveal] = useState(false);
  const [pick, setPick] = useState(0);
  const [show, setShow] = useState<'all' | 'unknown' | 'known'>('all');

  const today = useMemo(() => GLOSSARY[hashStr(dayKey()) % GLOSSARY.length], []);
  const pool = useMemo(() => GLOSSARY.filter(t => sub === 'All' || t.s === sub), [sub]);
  const list = useMemo(() => {
    const n = q.trim().toLowerCase();
    return pool.filter(t => (!n || (t.t + ' ' + t.d).toLowerCase().includes(n)) && (show === 'all' || (show === 'known') === known.includes(key(t)))).sort((a, b) => a.t.localeCompare(b.t));
  }, [pool, q, show, known]);
  const unknown = pool.filter(t => !known.includes(key(t)));
  const cur = unknown.length ? unknown[pick % unknown.length] : null;
  const knownCount = GLOSSARY.filter(t => known.includes(key(t))).length;

  const addCard = (t: Term, silent = false) => {
    const now = new Date().toISOString();
    const front = `What does “${t.t}” mean in ${t.s}?`;
    setCards(cs => cs.some(c => c.subject === t.s && c.front === front) ? cs : [...cs, { id: uid(), subject: t.s, front, back: t.d, ease: 2.5, interval: 0, reps: 0, lapses: 0, due: now, created: now }]);
    if (!silent) toast('Added to Review', { body: t.t, moduleId: 'review' });
  };
  const mark = (t: Term, got: boolean) => {
    setReveal(false);
    if (got) setKnown(k => k.includes(key(t)) ? k : [...k, key(t)]);
    else { addCard(t, true); setPick(p => p + 1); }
  };

  return (
    <ModuleShell title="Glossary" sub={`${GLOSSARY.length} terms · ${knownCount} marked known`} onBack={onBack} icon={<Lightbulb size={17} />}>
      <div className="bento mb-3 p-3">
        <p className="micro">Term of the day · {today.s}</p>
        <p className="text-[13px] font-semibold">{today.t}</p>
        <p className="mt-0.5 text-[11px] leading-relaxed text-[var(--muted)]">{today.d}</p>
      </div>
      <Progress value={knownCount / GLOSSARY.length} className="mb-3" />
      <Tabs tabs={[{ id: 'browse' as const, label: 'Browse' }, { id: 'practice' as const, label: 'Practice' }]} active={tab} onChange={setTab} />
      <div className="no-scrollbar mb-3 flex gap-1.5 overflow-x-auto">
        {(['All', ...GLOSSARY_SUBJECTS.map(s => s.s)] as ('All' | Term['s'])[]).map(s => (
          <button key={s} onClick={() => { setSub(s); setPick(0); setReveal(false); }} className={cn('min-h-9 shrink-0 rounded-lg border px-3 text-[10.5px] font-bold', sub === s ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}>{s}</button>
        ))}
      </div>

      {tab === 'browse' ? (
        <>
          <div className="relative mb-2">
            <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
            <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search terms…" className="field pl-9" aria-label="Search glossary" />
          </div>
          <div className="mb-2 flex flex-wrap items-center gap-1.5">
            {(['all', 'unknown', 'known'] as const).map(m => <button key={m} onClick={() => setShow(m)} aria-pressed={show === m} className={cn('min-h-8 rounded-full border px-3 text-[10px] font-semibold capitalize', show === m ? 'border-transparent bg-[var(--accent)] text-white' : 'border-white/10 text-[var(--muted)]')}>{m === 'all' ? 'All' : m === 'known' ? 'Known' : 'Still learning'}</button>)}
            <Btn small onClick={() => { const r = pool[Math.floor(Math.random() * pool.length)]; if (r) { setShow('all'); setQ(r.t); setOpen(key(r)); } }} ariaLabel="Show a random term">Random term</Btn>
          </div>
          {list.length === 0 ? <Empty title="No matching terms" body="Try another word or subject." /> : (
            <div className="space-y-1.5">
              {list.map(t => (
                <div key={key(t)} className="bento p-3">
                  <button className="flex w-full items-start justify-between gap-2 text-left" onClick={() => setOpen(open === key(t) ? null : key(t))} aria-expanded={open === key(t)}>
                    <span className="text-[12.5px] font-semibold">{t.t}</span>
                    <span className="flex shrink-0 items-center gap-1"><Chip tone="accent">{t.s}</Chip>{known.includes(key(t)) && <Check size={13} className="text-[var(--ok)]" />}</span>
                  </button>
                  {open === key(t) && (
                    <div className="mt-2">
                      <p className="text-[11.5px] leading-relaxed">{t.d}</p>
                      <div className="mt-2 flex gap-1.5">
                        <Btn small onClick={() => addCard(t)}><Layers size={12} /> To Review</Btn>
                        <Btn small onClick={() => setKnown(k => k.includes(key(t)) ? k.filter(x => x !== key(t)) : [...k, key(t)])}>{known.includes(key(t)) ? 'Unmark known' : 'Mark known'}</Btn>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      ) : cur ? (
        <div className="bento p-5 text-center">
          <Chip tone="accent">{cur.s}</Chip>
          <p className="mt-3 text-[18px] font-bold">{cur.t}</p>
          <p className="mt-1 text-[10px] text-[var(--muted)]">{unknown.length} left to learn in this set</p>
          {reveal ? (
            <>
              <p className="mt-4 text-[12.5px] leading-relaxed">{cur.d}</p>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <Btn onClick={() => mark(cur, false)}><RotateCcw size={13} /> Again (to Review)</Btn>
                <Btn variant="grad" onClick={() => mark(cur, true)}><Check size={13} /> Got it</Btn>
              </div>
            </>
          ) : <div className="mt-4"><Btn variant="grad" onClick={() => setReveal(true)}>Show definition</Btn></div>}
          <p className="mt-3 text-[9.5px] text-[var(--muted)]">Say the definition aloud first, then reveal.</p>
        </div>
      ) : <Empty title="All known!" body="You have marked every term in this set as known. Pick another subject or unmark terms to revisit." />}
    </ModuleShell>
  );
}
