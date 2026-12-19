import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Bookmark, BookmarkCheck, Copy, Layers, Lightbulb, Quote as QuoteIcon, Search, Shuffle, Sparkles } from 'lucide-react';
import { FACTS as RAW_FACTS, QUOTES as RAW_QUOTES, SAVED_KEY, cleanAuthor, type Fact, type FactTopic, type Quote, type QuoteTheme } from '@/data/knowledge/dailyInspire';
import { Btn, Chip, Empty, ModuleShell, Tabs, useLocalState, type ModuleProps } from '@/components/ui';
import { cn, copyText, toast } from '@/lib/utils';
import { factToReview, quoteToReview } from '@/lib/inspireReview';
import { getInterestSnapshot, scoreItemRelevance, trackInterestSignal } from '@/lib/interestEngine';
import { brandDeep, useBrand } from '@/lib/brand';

type Tab = 'quotes' | 'facts' | 'saved' | 'guess';
const resolveTab = (t?: string): Tab => (t === 'facts' || t === 'saved' || t === 'guess' ? t : 'quotes');

const THEMES: QuoteTheme[] = ['Learning', 'Effort', 'Wisdom', 'Courage', 'Focus'];
const TOPICS: FactTopic[] = ['Science', 'Space', 'Math', 'Computing', 'History', 'Body & Mind', 'Nature'];
const ROUND = 5;

const quoteText = (q: Quote) => `“${q.text}” — ${q.by}`;

function FilterChips<T extends string>({ items, value, onChange }: { items: T[]; value: T | 'All'; onChange: (v: T | 'All') => void }) {
  return (
    <div className="no-scrollbar mb-2 flex gap-1.5 overflow-x-auto">
      {(['All', ...items] as (T | 'All')[]).map(x => (
        <button key={x} onClick={() => onChange(x)} aria-pressed={value === x}
          className={cn('min-h-8 shrink-0 rounded-full border px-3 text-[10px] font-semibold transition',
            value === x ? 'border-transparent bg-[var(--accent)] text-white' : 'border-white/10 bg-white/[.03] text-[var(--muted)]')}>
          {x}
        </button>
      ))}
    </div>
  );
}

function Row({ children, id, saved, onToggle, copy, metaText, review }: { children: ReactNode; id: string; saved: boolean; onToggle: (id: string, metaText?: string) => void; copy: string; metaText?: string; review: () => 'added' | 'exists' | 'unsuitable' }) {
  return (
    <div className="bento p-3">
      {children}
      <div className="mt-2 flex gap-2">
        <Btn small variant="ghost" onClick={() => onToggle(id, metaText)} ariaLabel={saved ? 'Remove from saved' : 'Save'}>
          {saved ? <BookmarkCheck size={13} /> : <Bookmark size={13} />}{saved ? 'Saved' : 'Save'}
        </Btn>
        <Btn small variant="ghost" onClick={async () => { const ok = await copyText(copy); if (ok && metaText) trackInterestSignal('copy', metaText); toast(ok ? 'Copied' : 'Could not copy'); }} ariaLabel="Copy"><Copy size={13} />Copy</Btn>
        <Btn small variant="ghost" onClick={() => { const r = review(); toast(r === 'added' ? 'Added to Review' : r === 'exists' ? 'Already in Review' : 'This one has no single clear author'); }} ariaLabel="Add to review cards"><Layers size={13} />Review</Btn>
      </div>
    </div>
  );
}

function QuoteRow({ q, saved, onToggle, matched }: { q: Quote; saved: boolean; onToggle: (id: string, metaText?: string) => void; matched?: boolean }) {
  return (
    <Row id={q.id} saved={saved} onToggle={onToggle} copy={quoteText(q)} metaText={`${q.theme} ${q.text}`} review={() => quoteToReview(q)}>
      <div className="mb-1.5 flex items-center gap-1.5">
        <Chip tone="accent">{q.theme}</Chip>
        {matched && <Chip tone="ok"><Sparkles size={9} /> Interest match</Chip>}
      </div>
      <p className="text-[13px] font-medium leading-snug">“{q.text}”</p>
      <p className="mt-1 text-[10px] text-[var(--muted)]">— {q.by}</p>
    </Row>
  );
}

function FactRow({ f, saved, onToggle, matched }: { f: Fact; saved: boolean; onToggle: (id: string, metaText?: string) => void; matched?: boolean }) {
  return (
    <Row id={f.id} saved={saved} onToggle={onToggle} copy={f.text} metaText={`${f.topic} ${f.text}`} review={() => factToReview(f)}>
      <div className="mb-1.5 flex items-center gap-1.5">
        <Chip tone="info">{f.topic}</Chip>
        {matched && <Chip tone="ok"><Sparkles size={9} /> Interest match</Chip>}
      </div>
      <p className="text-[12.5px] leading-snug">{f.text}</p>
    </Row>
  );
}

// ── Guess the author ────────────────────────────────────────────────────────
interface Q { quote: Quote; options: string[]; answer: string }

function buildRound(): Q[] {
  const pool = RAW_QUOTES.map(q => ({ q, a: cleanAuthor(q) })).filter((x): x is { q: Quote; a: string } => x.a !== null);
  const authors = [...new Set(pool.map(x => x.a))];
  const shuffle = <T,>(arr: T[]) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // One question per distinct author so a round never repeats an answer.
  const picked = shuffle(pool).filter((x, i, arr) => arr.findIndex(y => y.a === x.a) === i).slice(0, ROUND);
  return picked.map(({ q, a }) => ({
    quote: q,
    answer: a,
    options: shuffle([a, ...shuffle(authors.filter(x => x !== a)).slice(0, 3)]),
  }));
}

function Guess() {
  const b = useBrand();
  const [best, setBest] = useLocalState<number>('nova_inspire_guess_best', 0);
  const [round, setRound] = useState<Q[]>(() => buildRound());
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const done = i >= round.length;

  const choose = (opt: string) => {
    if (picked) return;
    setPicked(opt);
    if (opt === round[i].answer) setScore(s => s + 1);
  };
  const next = () => {
    const finished = i + 1 >= round.length;
    if (finished && score > best) setBest(score);
    setPicked(null);
    setI(x => x + 1);
  };
  const again = () => { setRound(buildRound()); setI(0); setPicked(null); setScore(0); };

  if (round.length === 0) return <Empty title="Not enough quotes yet" body="Add more quotes with named authors to play." />;

  if (done) {
    return (
      <div className="bento p-4 text-center">
        <p className="grad-text text-[32px] font-bold tabular">{score}/{round.length}</p>
        <p className="mt-1 text-[12px] font-semibold">{score === round.length ? 'Perfect round!' : score >= 3 ? 'Nice work.' : 'Good start — try another round.'}</p>
        <p className="mt-0.5 text-[10px] text-[var(--muted)]">Best on this device: {Math.max(best, score)}/{round.length}</p>
        <div className="mt-3 flex justify-center"><Btn variant="grad" onClick={again}><Shuffle size={14} />New round</Btn></div>
      </div>
    );
  }

  const cur = round[i];
  return (
    <div className="bento p-3">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-[10px] font-bold uppercase tracking-[.12em] text-[var(--accent-2)]">Who said it? · {i + 1}/{round.length}</span>
        <Chip tone="muted">Score {score}</Chip>
      </div>
      <p className="mb-3 text-[13.5px] font-medium leading-snug">“{b(cur.quote.text)}”</p>
      <div className="space-y-1.5">
        {cur.options.map(opt => {
          const right = opt === cur.answer;
          const state = !picked ? '' : right ? 'border-[var(--ok)] bg-[color-mix(in_srgb,var(--ok)_14%,transparent)]' : opt === picked ? 'border-[var(--bad)] bg-[color-mix(in_srgb,var(--bad)_14%,transparent)]' : 'opacity-50';
          return (
            <button key={opt} onClick={() => choose(opt)} disabled={!!picked}
              className={cn('bento bento-tile min-h-11 w-full border px-3 text-left text-[12px] font-semibold', state)}>
              {b(opt)}
            </button>
          );
        })}
      </div>
      {picked && (
        <div className="mt-3 flex items-center justify-between gap-2">
          <p className="text-[11px] text-[var(--muted)]">{picked === cur.answer ? 'Correct.' : `It was ${b(cur.answer)}.`} Attributions on quotes can be disputed.</p>
          <Btn small variant="grad" onClick={next}>{i + 1 >= round.length ? 'Results' : 'Next'}</Btn>
        </div>
      )}
    </div>
  );
}

// ── Module ──────────────────────────────────────────────────────────────────
export default function FactsQuotes({ onBack, target }: ModuleProps) {
  const b = useBrand();
  // Brand quote/fact banks at render (author labels like “NOVA Study Maxims”).
  const QUOTES = useMemo(() => RAW_QUOTES.map(q => brandDeep(q)), [b]);
  const FACTS = useMemo(() => RAW_FACTS.map(f => brandDeep(f)), [b]);
  const [tab, setTab] = useState<Tab>(() => resolveTab(target));
  const [theme, setTheme] = useState<QuoteTheme | 'All'>('All');
  const [topic, setTopic] = useState<FactTopic | 'All'>('All');
  const [query, setQuery] = useState('');
  const [saved, setSaved] = useLocalState<string[]>(SAVED_KEY, []);
  const [spot, setSpot] = useState<{ kind: 'q' | 'f'; id: string } | null>(null);

  useEffect(() => {
    if (target) setTab(resolveTab(target));
  }, [target]);

  const toggle = (id: string, metaText?: string) => {
    const adding = !saved.includes(id);
    if (adding && metaText) trackInterestSignal('save', metaText);
    setSaved(p => (p.includes(id) ? p.filter(x => x !== id) : [...p, id]));
  };
  const needle = query.trim().toLowerCase();
  const savedQuotes = QUOTES.filter(q => saved.includes(q.id));
  const savedFacts = FACTS.filter(f => saved.includes(f.id));
  const interestSnap = useMemo(
    () => getInterestSnapshot([...savedQuotes.map(q => q.theme), ...savedFacts.map(f => f.topic)]),
    [savedQuotes, savedFacts],
  );
  const personalizedActive = interestSnap.profile.enabled && interestSnap.totalScore > 0;

  const quotes = useMemo(() => {
    const list = QUOTES.filter(q => (theme === 'All' || q.theme === theme) && (!needle || (q.text + ' ' + q.by + ' ' + q.theme).toLowerCase().includes(needle)));
    if (!personalizedActive) return list.map(q => ({ item: q, matched: false }));
    return list
      .map((item, idx) => ({ item, score: scoreItemRelevance(item.text, item.theme, interestSnap), idx }))
      .sort((a, b) => b.score - a.score || a.idx - b.idx)
      .map(x => ({ item: x.item, matched: x.score >= 3 }));
  }, [theme, needle, personalizedActive, interestSnap, QUOTES]);

  const facts = useMemo(() => {
    const list = FACTS.filter(f => (topic === 'All' || f.topic === topic) && (!needle || (f.text + ' ' + f.topic).toLowerCase().includes(needle)));
    if (!personalizedActive) return list.map(f => ({ item: f, matched: false }));
    return list
      .map((item, idx) => ({ item, score: scoreItemRelevance(item.text, item.topic, interestSnap), idx }))
      .sort((a, b) => b.score - a.score || a.idx - b.idx)
      .map(x => ({ item: x.item, matched: x.score >= 3 }));
  }, [topic, needle, personalizedActive, interestSnap, FACTS]);

  const surprise = () => {
    if (tab === 'facts') setSpot({ kind: 'f', id: FACTS[Math.floor(Math.random() * FACTS.length)].id });
    else setSpot({ kind: 'q', id: QUOTES[Math.floor(Math.random() * QUOTES.length)].id });
  };
  const spotQuote = spot?.kind === 'q' ? QUOTES.find(q => q.id === spot.id) : undefined;
  const spotFact = spot?.kind === 'f' ? FACTS.find(f => f.id === spot.id) : undefined;

  return (
    <ModuleShell title="Facts & Quotes" sub={`${FACTS.length} facts · ${QUOTES.length} quotes`} onBack={onBack} icon={<Lightbulb size={18} />}>
      <Tabs<Tab> tabs={[{ id: 'quotes', label: 'Quotes' }, { id: 'facts', label: 'Facts' }, { id: 'saved', label: `Saved${saved.length ? ` (${saved.length})` : ''}` }, { id: 'guess', label: 'Guess the author' }]}
        active={tab} onChange={t => { setTab(t); setSpot(null); }} />

      {(tab === 'quotes' || tab === 'facts') && (
        <>
          <div className="mb-2 flex items-center gap-1.5">
            <div className="relative min-w-0 flex-1">
              <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
              <input className="field pl-9" placeholder={tab === 'quotes' ? 'Search quotes or authors' : 'Search facts'} value={query}
                onChange={e => setQuery(e.target.value)} aria-label="Search" />
            </div>
            <Btn small variant="grad" onClick={surprise} ariaLabel="Surprise me"><Shuffle size={13} /> Surprise</Btn>
          </div>
          {tab === 'quotes'
            ? <FilterChips items={THEMES} value={theme} onChange={setTheme} />
            : <FilterChips items={TOPICS} value={topic} onChange={setTopic} />}
        </>
      )}

      {spotQuote && <div className="mb-2"><QuoteRow q={spotQuote} saved={saved.includes(spotQuote.id)} onToggle={toggle} /></div>}
      {spotFact && <div className="mb-2"><FactRow f={spotFact} saved={saved.includes(spotFact.id)} onToggle={toggle} /></div>}

      <div className="space-y-2">
        {tab === 'quotes' && (quotes.length
          ? quotes.map(q => <QuoteRow key={q.item.id} q={q.item} matched={q.matched} saved={saved.includes(q.item.id)} onToggle={toggle} />)
          : <Empty icon={<QuoteIcon size={18} />} title="No quotes match" body="Try a different word or theme." />)}

        {tab === 'facts' && (facts.length
          ? facts.map(f => <FactRow key={f.item.id} f={f.item} matched={f.matched} saved={saved.includes(f.item.id)} onToggle={toggle} />)
          : <Empty icon={<Lightbulb size={18} />} title="No facts match" body="Try a different word or topic." />)}

        {tab === 'saved' && (savedQuotes.length + savedFacts.length === 0
          ? <Empty icon={<Bookmark size={18} />} title="Nothing saved yet" body="Tap Save on any quote or fact. Saved items stay on this device." />
          : <>
              {savedQuotes.map(q => <QuoteRow key={q.id} q={q} saved onToggle={toggle} />)}
              {savedFacts.map(f => <FactRow key={f.id} f={f} saved onToggle={toggle} />)}
            </>)}

        {tab === 'guess' && <Guess />}
      </div>
    </ModuleShell>
  );
}
