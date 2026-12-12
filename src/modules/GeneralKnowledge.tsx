import { BookOpenCheck, CheckCircle2, Globe2, HelpCircle, Lightbulb, RotateCcw, Search, Sparkles } from 'lucide-react';
import { useMemo, useState } from 'react';
import { GK_CAPITALS, GK_ITEMS, GK_MCQS, type GKCategory } from '@/data/knowledge/generalKnowledge';
import { addXp } from '@/lib/xp';
import { dayKey, haptic, hashStr, seededShuffle } from '@/lib/utils';
import { Accordion, Btn, Chip, Empty, ModuleShell, Progress, Section, Tabs, useLocalState, type ModuleProps } from '@/components/ui';

type GkTab = 'atlas' | 'capitals' | 'flash' | 'quiz';
const GK_CATS: ('All' | GKCategory)[] = ['All', 'Pakistan GK', 'World Geography', 'Organisations', 'Science & Space', 'History & Milestones', 'Honours & Records'];
const CAP_REGIONS = ['All', 'Asia', 'Middle East', 'Europe', 'Africa', 'Americas', 'Oceania'] as const;

export default function GeneralKnowledge({ onBack, onNavigate }: ModuleProps) {
  const [tab, setTab] = useState<GkTab>('atlas');
  const [known, setKnown] = useLocalState<string[]>('nova_gk_known', []);
  const [stats, setStats] = useLocalState<{ bestQuiz: number; attempts: number }>('nova_gk_stats', { bestQuiz: 0, attempts: 0 });
  const [cat, setCat] = useState<'All' | GKCategory>('All');
  const [query, setQuery] = useState('');

  // Daily deterministic focus item
  const dailySpotlight = useMemo(() => GK_ITEMS[hashStr(dayKey()) % GK_ITEMS.length], []);

  // Atlas filter
  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GK_ITEMS.filter(item =>
      (cat === 'All' || item.cat === cat) &&
      (!q || `${item.q} ${item.a} ${item.examTip} ${item.tags.join(' ')}`.toLowerCase().includes(q)),
    );
  }, [cat, query]);

  const toggleKnown = (id: string) => {
    setKnown(old => (old.includes(id) ? old.filter(x => x !== id) : [...old, id]));
    haptic(8);
  };

  // Capitals filter & state
  const [region, setRegion] = useState<(typeof CAP_REGIONS)[number]>('All');
  const [capQuery, setCapQuery] = useState('');
  const [revealedCaps, setRevealedCaps] = useState<Record<string, boolean>>({});
  const filteredCapitals = useMemo(() => {
    const q = capQuery.trim().toLowerCase();
    return GK_CAPITALS.filter(c =>
      (region === 'All' || c.region === region) &&
      (!q || `${c.country} ${c.capital} ${c.currency}`.toLowerCase().includes(q)),
    );
  }, [region, capQuery]);

  // Flashcard state
  const [flashIdx, setFlashIdx] = useState(0);
  const [flashFlipped, setFlashFlipped] = useState(false);
  const flashPool = useMemo(() => {
    const unmastered = GK_ITEMS.filter(x => !known.includes(x.id));
    return unmastered.length ? unmastered : GK_ITEMS;
  }, [known]);
  const flashCard = flashPool[flashIdx % Math.max(1, flashPool.length)];

  // Quiz state
  const [quizCat, setQuizCat] = useState<'All' | GKCategory>('All');
  const [quizLen, setQuizLen] = useState<8 | 15 | 30>(8);
  const [quizSeed, setQuizSeed] = useState(1);
  const [qIdx, setQIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);

  const quizQuestions = useMemo(() => {
    const pool = quizCat === 'All' ? GK_MCQS : GK_MCQS.filter(q => q.cat === quizCat);
    return seededShuffle(pool, quizSeed + hashStr(quizCat)).slice(0, Math.min(quizLen, pool.length));
  }, [quizCat, quizSeed, quizLen]);

  const startQuiz = (nextCat: 'All' | GKCategory, nextLen: 8 | 15 | 30 = quizLen) => {
    setQuizCat(nextCat);
    setQuizLen(nextLen);
    setQuizSeed(s => s + 1);
    setQIdx(0);
    setPicked(null);
    setScore(0);
    setQuizDone(false);
  };

  const answerQuiz = (opt: number) => {
    const cur = quizQuestions[qIdx];
    if (!cur || picked !== null) return;
    setPicked(opt);
    if (opt === cur.a) {
      setScore(s => s + 1);
      addXp(2, 'General Knowledge quiz');
      haptic(10);
    } else {
      haptic(30);
    }
  };

  const nextQuiz = () => {
    if (qIdx + 1 >= quizQuestions.length) {
      const pct = Math.round((score / Math.max(1, quizQuestions.length)) * 100);
      setStats(s => ({ attempts: s.attempts + 1, bestQuiz: Math.max(s.bestQuiz, pct) }));
      if (score >= Math.ceil(quizQuestions.length * 0.6)) addXp(5, 'GK quiz completion');
      setQuizDone(true);
    } else {
      setQIdx(i => i + 1);
      setPicked(null);
    }
  };

  return (
    <ModuleShell
      title="General Knowledge"
      sub={`${GK_ITEMS.length} GK briefs · ${GK_CAPITALS.length} capitals · offline quiz`}
      onBack={onBack}
      icon={<BookOpenCheck size={17} />}
      right={<Chip tone="accent">{known.length}/{GK_ITEMS.length}</Chip>}
    >
      <div className="bento-hero mb-3 p-3.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <p className="micro flex items-center gap-1 text-[var(--accent-2)]"><Sparkles size={11} /> Daily GK spotlight</p>
            <p className="mt-1 text-[12px] font-bold">{dailySpotlight.q}</p>
            <p className="mt-1 text-[10.5px] leading-relaxed text-[var(--muted)]">{dailySpotlight.a}</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('worldmap')}
            className="bento bento-tile flex shrink-0 items-center gap-1 px-2.5 py-2 text-[10px] font-semibold text-[var(--accent-2)]"
          >
            <Globe2 size={13} /> World Map
          </button>
        </div>
        <div className="mt-2.5 flex items-center justify-between gap-2">
          <Progress value={known.length / Math.max(1, GK_ITEMS.length)} />
          <span className="shrink-0 text-[9px] font-semibold text-[var(--muted)]">{Math.round((known.length / Math.max(1, GK_ITEMS.length)) * 100)}% mastered</span>
        </div>
      </div>

      <Tabs
        tabs={[
          { id: 'atlas', label: 'Encyclopedia' },
          { id: 'capitals', label: `Capitals (${GK_CAPITALS.length})` },
          { id: 'flash', label: 'Flash drill' },
          { id: 'quiz', label: 'GK Quiz' },
        ]}
        active={tab}
        onChange={setTab}
      />

      {tab === 'atlas' && (
        <>
          <div className="mb-2 flex items-center gap-2 rounded-xl border border-white/10 bg-white/[.03] px-3 py-1">
            <Search size={14} className="shrink-0 text-[var(--muted)]" />
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search Pakistan GK, straits, UN organs, vitamins…"
              aria-label="Search general knowledge"
              className="w-full bg-transparent py-1.5 text-[11.5px] outline-none"
            />
          </div>
          <div className="no-scrollbar mb-3 flex gap-1.5 overflow-x-auto pb-1">
            {GK_CATS.map(c => (
              <button
                key={c}
                type="button"
                onClick={() => setCat(c)}
                className={`shrink-0 rounded-full border px-3 py-1.5 text-[10px] font-semibold transition ${cat === c ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]'}`}
              >
                {c}
              </button>
            ))}
          </div>
          <p className="micro mb-2">{filteredItems.length} entries shown · tap to expand & mark confident</p>
          {filteredItems.length ? (
            filteredItems.map(item => {
              const isKnown = known.includes(item.id);
              return (
                <Accordion
                  key={item.id}
                  title={
                    <span className="flex items-center gap-1.5">
                      {isKnown && <CheckCircle2 size={13} className="shrink-0 text-[var(--ok)]" />}
                      <span>{item.q}</span>
                    </span>
                  }
                >
                  <p className="text-[11.5px] leading-relaxed text-[var(--ink)]">{item.a}</p>
                  <div className="mt-2 rounded-lg border border-[var(--accent)]/20 bg-[var(--accent)]/[.06] p-2.5">
                    <p className="micro flex items-center gap-1 text-[var(--accent-2)]"><Lightbulb size={11} /> Exam memory note</p>
                    <p className="mt-1 text-[10.5px] leading-relaxed">{item.examTip}</p>
                  </div>
                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <Chip tone="accent">{item.cat}</Chip>
                    <Btn small variant={isKnown ? 'soft' : 'grad'} onClick={() => toggleKnown(item.id)}>
                      <CheckCircle2 size={12} /> {isKnown ? 'Mastered' : 'Mark mastered'}
                    </Btn>
                  </div>
                </Accordion>
              );
            })
          ) : (
            <Empty icon={<Search size={20} />} title="No matching GK entries" body="Try another keyword or reset the category filter." />
          )}
        </>
      )}

      {tab === 'capitals' && (
        <>
          <div className="mb-2 flex items-center gap-2 rounded-xl border border-white/10 bg-white/[.03] px-3 py-1">
            <Search size={14} className="shrink-0 text-[var(--muted)]" />
            <input
              value={capQuery}
              onChange={e => setCapQuery(e.target.value)}
              placeholder="Search country, capital or currency…"
              aria-label="Search capitals and currencies"
              className="w-full bg-transparent py-1.5 text-[11.5px] outline-none"
            />
          </div>
          <div className="no-scrollbar mb-3 flex gap-1.5 overflow-x-auto pb-1">
            {CAP_REGIONS.map(r => (
              <button
                key={r}
                type="button"
                onClick={() => setRegion(r)}
                className={`shrink-0 rounded-full border px-3 py-1.5 text-[10px] font-semibold transition ${region === r ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]'}`}
              >
                {r}
              </button>
            ))}
          </div>
          <p className="micro mb-2">Tap any country to test yourself & reveal its capital + currency</p>
          <div className="space-y-1.5">
            {filteredCapitals.map(c => {
              const open = !!revealedCaps[c.country];
              return (
                <button
                  key={c.country}
                  type="button"
                  onClick={() => setRevealedCaps(prev => ({ ...prev, [c.country]: !open }))}
                  className="bento w-full p-3 text-left"
                  aria-expanded={open}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12px] font-bold">{c.country}</span>
                    <Chip tone="info">{c.region}</Chip>
                  </div>
                  {open ? (
                    <div className="mt-2 border-t border-white/10 pt-2 text-[11px]">
                      <p><b className="text-[var(--accent-2)]">Capital:</b> {c.capital}</p>
                      <p className="mt-0.5"><b className="text-[var(--accent-2)]">Currency:</b> {c.currency}</p>
                      {c.note && <p className="mt-1 text-[10px] text-[var(--warn)]">{c.note}</p>}
                    </div>
                  ) : (
                    <p className="mt-1 text-[10px] text-[var(--muted)]">Tap to reveal capital & currency…</p>
                  )}
                </button>
              );
            })}
          </div>
        </>
      )}

      {tab === 'flash' && flashCard && (
        <Section title={`Active recall · card ${(flashIdx % flashPool.length) + 1} of ${flashPool.length}`}>
          <div className="bento-hero p-4">
            <div className="mb-2 flex items-center justify-between gap-2">
              <Chip tone="accent">{flashCard.cat}</Chip>
              {known.includes(flashCard.id) && <Chip tone="ok">Mastered</Chip>}
            </div>
            <p className="text-[15px] font-bold leading-snug">{flashCard.q}</p>
            {flashFlipped ? (
              <div className="mt-3 space-y-2 border-t border-white/10 pt-3">
                <p className="text-[12px] leading-relaxed text-[var(--ink)]">{flashCard.a}</p>
                <p className="rounded-lg bg-white/[.04] p-2.5 text-[10.5px] leading-relaxed text-[var(--accent-2)]">Tip: {flashCard.examTip}</p>
              </div>
            ) : (
              <p className="mt-4 text-[11px] text-[var(--muted)]">Recall the answer mentally first, then tap Flip Answer.</p>
            )}
            <div className="mt-4 flex flex-wrap gap-2">
              <Btn variant="grad" onClick={() => setFlashFlipped(f => !f)}>
                {flashFlipped ? 'Hide answer' : 'Flip answer'}
              </Btn>
              <Btn
                onClick={() => {
                  toggleKnown(flashCard.id);
                  setFlashFlipped(false);
                }}
              >
                <CheckCircle2 size={13} /> {known.includes(flashCard.id) ? 'Unmark' : 'Know it'}
              </Btn>
              <Btn
                onClick={() => {
                  setFlashIdx(i => (i + 1) % flashPool.length);
                  setFlashFlipped(false);
                }}
              >
                Next card →
              </Btn>
            </div>
          </div>
        </Section>
      )}

      {tab === 'quiz' && (
        <>
          <div className="mb-3 flex items-center justify-between gap-2">
            <p className="micro">Best: {stats.bestQuiz}% · Rounds: {stats.attempts}</p>
            <div className="flex items-center gap-1">
              {([8, 15, 30] as const).map(n => (
                <button key={n} type="button" onClick={() => startQuiz(quizCat, n)} className={`rounded-md border px-2 py-0.5 text-[9px] font-bold ${quizLen === n ? 'border-[var(--accent)] text-[var(--accent-2)]' : 'border-white/10 text-[var(--muted)]'}`}>{n}Q</button>
              ))}
              <Btn small onClick={() => startQuiz(quizCat)}><RotateCcw size={12} /> New</Btn>
            </div>
          </div>
          <div className="no-scrollbar mb-3 flex gap-1.5 overflow-x-auto pb-1">
            {GK_CATS.map(c => (
              <button
                key={c}
                type="button"
                onClick={() => startQuiz(c)}
                className={`shrink-0 rounded-full border px-3 py-1.5 text-[10px] font-semibold transition ${quizCat === c ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]'}`}
              >
                {c}
              </button>
            ))}
          </div>

          {quizDone ? (
            <div className="bento-hero p-5 text-center">
              <HelpCircle size={28} className="mx-auto text-[var(--accent-2)]" />
              <p className="mt-2 text-[24px] font-bold tabular">{score} / {quizQuestions.length}</p>
              <p className="mt-1 text-[11px] text-[var(--muted)]">
                {score === quizQuestions.length ? 'Perfect GK round!' : 'Review the explanations and start another mix.'}
              </p>
              <Btn variant="grad" className="mt-3" onClick={() => startQuiz(quizCat)}>
                <RotateCcw size={13} /> Play again
              </Btn>
            </div>
          ) : quizQuestions[qIdx] ? (
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="micro">Question {qIdx + 1} of {quizQuestions.length} · {quizQuestions[qIdx].cat}</span>
                <Chip tone="accent">Score {score}</Chip>
              </div>
              <div className="bento-hero mb-2 p-4">
                <p className="text-[13.5px] font-bold leading-snug">{quizQuestions[qIdx].q}</p>
              </div>
              <div className="space-y-1.5">
                {quizQuestions[qIdx].o.map((option, idx) => (
                  <button
                    key={option}
                    type="button"
                    disabled={picked !== null}
                    onClick={() => answerQuiz(idx)}
                    className="bento w-full p-3 text-left text-[11.5px]"
                    style={{
                      borderColor: picked === null ? undefined : idx === quizQuestions[qIdx].a ? 'var(--ok)' : idx === picked ? 'var(--bad)' : undefined,
                    }}
                  >
                    {option}
                  </button>
                ))}
              </div>
              {picked !== null && (
                <div className="bento mt-2 p-3">
                  <p className="text-[11px] font-bold" style={{ color: picked === quizQuestions[qIdx].a ? 'var(--ok)' : 'var(--bad)' }}>
                    {picked === quizQuestions[qIdx].a ? 'Correct!' : `Answer: ${quizQuestions[qIdx].o[quizQuestions[qIdx].a]}`}
                  </p>
                  <p className="mt-1 text-[10.5px] leading-relaxed text-[var(--muted)]">{quizQuestions[qIdx].why}</p>
                  <Btn variant="grad" className="mt-2 w-full" onClick={nextQuiz}>
                    {qIdx + 1 >= quizQuestions.length ? 'Finish round' : 'Next question'}
                  </Btn>
                </div>
              )}
            </div>
          ) : (
            <Empty icon={<HelpCircle size={20} />} title="No questions in this category" body="Pick All or another category." />
          )}
        </>
      )}
    </ModuleShell>
  );
}
