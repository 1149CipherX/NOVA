import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Bookmark, BookmarkCheck, Brain, Copy, Flame, HelpCircle, Layers, Lightbulb, Quote as QuoteIcon, Shuffle, Heart, Sliders, Sparkles, TrendingUp } from 'lucide-react';
import { FACTS as RAW_FACTS, INSPIRE_DAYS_KEY, QUOTES as RAW_QUOTES, SAVED_KEY, dayNumber, inspireStreak, pickForDay, type Fact, type Quote } from '@/data/knowledge/dailyInspire';
import { FORMULAS } from '@/data/subjects/formulas';
import { FORMULA_MEMORY_HOOKS } from '@/data/subjects/formulaLearning';
import { VOCAB } from '@/data/subjects/learn';
import { RIDDLES } from '@/data/knowledge/riddles';
import { SLO_CONCEPT_CHALLENGES } from '@/data/subjects/sloConceptChallenges';
import { Btn, Chip, Modal, Section, useLocalState } from '@/components/ui';
import { MorphIcon } from '@/components/SkillsUI';
import { cn, copyText, dayKey, toast } from '@/lib/utils';
import { getInterestSnapshot, scoreItemRelevance, setInterestPersonalization, trackInterestSignal } from '@/lib/interestEngine';
import { factToReview, quoteToReview } from '@/lib/inspireReview';
import { addXp } from '@/lib/xp';
import { GLOSSARY as RAW_GLOSSARY } from '@/data/subjects/glossary';
import { MathText } from '@/components/MathText';
import { brandDeep, useBrand } from '@/lib/brand';

function fmtToday(): string {
  return new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

export default function DailyInspire({ onOpen: _onOpen, onNavigate }: { onOpen?: () => void; onNavigate?: (id: string, target?: string) => void }) {
  const b = useBrand();
  // Brand daily content banks at render so the editable name reaches every pick.
  const FACTS = useMemo(() => RAW_FACTS.map(f => brandDeep(f)), [b]);
  const QUOTES = useMemo(() => RAW_QUOTES.map(q => brandDeep(q)), [b]);
  const GLOSSARY = useMemo(() => RAW_GLOSSARY.map(g => brandDeep(g)), [b]);
  const [today, setToday] = useState(dayKey());
  const seen = useRef(today);
  const day = dayNumber();
  const [factStep, setFactStep] = useState(0);
  const [quoteStep, setQuoteStep] = useState(0);
  const [termStep, setTermStep] = useState(0);
  const [sloStep, setSloStep] = useState(0);
  const [sloPick, setSloPick] = useState<number | null>(null);
  const [formulaStep, setFormulaStep] = useState(0);
  const [wordStep, setWordStep] = useState(0);
  const [riddleStep, setRiddleStep] = useState(0);
  const [riddleReveal, setRiddleReveal] = useState<'none' | 'hint' | 'ans'>('none');
  const [activeQuoteSlot, setActiveQuoteSlot] = useState(0);
  const [activeFactSlot, setActiveFactSlot] = useState(0);
  const [revealedTerms, setRevealedTerms] = useState<Record<string, boolean>>({});
  const [saved, setSaved] = useLocalState<string[]>(SAVED_KEY, []);
  const [showSaved, setShowSaved] = useState(false);
  const [days, setDays] = useLocalState<string[]>(INSPIRE_DAYS_KEY, []);
  const [interestTick, setInterestTick] = useState(0);

  useEffect(() => {
    const sync = () => setInterestTick(x => x + 1);
    window.addEventListener('nova:interests', sync);
    return () => window.removeEventListener('nova:interests', sync);
  }, []);

  // Roll over at local midnight (and when the app returns to the foreground) so a
  // long-open Home screen never keeps showing yesterday's picks.
  useEffect(() => {
    const roll = () => {
      const now = dayKey();
      if (now === seen.current) return;
      seen.current = now;
      setFactStep(0); setQuoteStep(0); setTermStep(0); setToday(now);
    };
    const msToMidnight = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1).getTime() - n.getTime() + 1000; };
    let timer = window.setTimeout(function tick() { roll(); timer = window.setTimeout(tick, msToMidnight()); }, msToMidnight());
    const onVis = () => { if (document.visibilityState === 'visible') roll(); };
    document.addEventListener('visibilitychange', onVis);
    return () => { window.clearTimeout(timer); document.removeEventListener('visibilitychange', onVis); };
  }, []);

  // Remember the days the person looked at today's picks, for a small streak.
  useEffect(() => {
    setDays(prev => (prev.includes(today) ? prev : [...prev, today].slice(-120)));
  }, [today, setDays]);
  const streak = inspireStreak(days, today);

  const savedFacts = useMemo(() => FACTS.filter(f => saved.includes(f.id)), [saved, FACTS]);
  const savedQuotes = useMemo(() => QUOTES.filter(q => saved.includes(q.id)), [saved, QUOTES]);
  const interestSnap = useMemo(
    () => getInterestSnapshot([...savedQuotes.map(q => q.theme), ...savedFacts.map(f => f.topic)]),
    [savedQuotes, savedFacts, interestTick], // eslint-disable-line react-hooks/exhaustive-deps
  );

  // Home-only curated 3-pack for Quotes, Facts, and Exam Terms of the day (interest-ranked when user enables personalization)
  const pickPersonalizedPack = <T,>(arr: T[], step: number, salt: number, getText: (x: T) => string, getTag: (x: T) => string): T[] => {
    const base = [0, 1, 2].map(idx => pickForDay(arr, day, step * 3 + idx, salt));
    if (!interestSnap.profile.enabled || !interestSnap.totalScore) return base;
    const pool = Array.from({ length: Math.min(24, arr.length) }, (_, idx) => pickForDay(arr, day, step * 3 + idx, salt));
    return [...new Set(pool)]
      .map((item, i) => ({ item, score: scoreItemRelevance(getText(item), getTag(item), interestSnap), i }))
      .sort((a, b) => b.score - a.score || a.i - b.i)
      .slice(0, 3)
      .map(x => x.item);
  };

  const dailyQuotes = pickPersonalizedPack(QUOTES, quoteStep, 7, q => q.text, q => q.theme);
  const dailyFacts = pickPersonalizedPack(FACTS, factStep, 0, f => f.text, f => f.topic);
  const dailyTerms = pickPersonalizedPack(GLOSSARY, termStep, 13, g => `${g.t} ${g.d}`, g => g.s);
  const dailyConcept = pickForDay(SLO_CONCEPT_CHALLENGES, day, sloStep, 19);
  const dailyFormula = pickForDay(FORMULAS, day, formulaStep, 23);
  const dailyWord = pickForDay(VOCAB, day, wordStep, 29);
  const dailyRiddle = pickForDay(RIDDLES, day, riddleStep, 31);
  const dailyFormulaHook = FORMULA_MEMORY_HOOKS[dailyFormula.n];

  const quote = dailyQuotes[activeQuoteSlot] ?? dailyQuotes[0];
  const fact = dailyFacts[activeFactSlot] ?? dailyFacts[0];

  const toggle = (id: string, metaText?: string) => {
    const adding = !saved.includes(id);
    if (adding && metaText) trackInterestSignal('save', metaText);
    setSaved(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]));
  };
  const copy = async (text: string) => {
    const ok = await copyText(text);
    toast(ok ? 'Copied' : 'Could not copy');
  };
  const factText = (f: Fact) => `${f.text}`;
  const review = (r: 'added' | 'exists' | 'unsuitable', metaText?: string) => {
    if (r === 'added' && metaText) trackInterestSignal('review', metaText);
    toast(r === 'added' ? 'Added to Review' : r === 'exists' ? 'Already in Review' : 'Add quotes with an attributed author to Review');
  };
  const quoteText = (q: Quote) => `“${q.text}” — ${q.by}`;

  const isFactSaved = saved.includes(fact.id);
  const isQuoteSaved = saved.includes(quote.id);
  const total = savedFacts.length + savedQuotes.length;

  return (
    <>
      <Section
        title="Home Spotlight · Today’s Quotes, Facts & Terms"
        right={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setInterestPersonalization(!interestSnap.profile.enabled)}
              className={cn(
                'flex min-h-7 items-center gap-1 rounded-full border px-2 py-0.5 text-[9px] font-bold transition',
                interestSnap.profile.enabled ? 'border-[var(--accent-2)]/45 bg-[var(--accent-2)]/12 text-[var(--accent-2)]' : 'border-white/10 text-[var(--muted)]',
              )}
              aria-label="Toggle interest-matched spotlight"
            >
              <TrendingUp size={10} /> {interestSnap.profile.enabled ? 'For You On' : 'For You Off'}
            </button>
            <button onClick={() => setShowSaved(true)} className="flex min-h-9 items-center gap-1 px-1 text-[10px] font-semibold text-[var(--accent-2)]" aria-label="Open saved facts and quotes">
              <Heart size={11} /> Saved{total > 0 ? ` (${total})` : ''}
            </button>
          </div>
        }
      >
        <p className="-mt-0.5 mb-2 flex flex-wrap items-center gap-2 px-0.5 text-[10px] text-[var(--muted)]">
          <span>{fmtToday()}</span>
          {interestSnap.profile.enabled && interestSnap.top && (
            <span className="flex items-center gap-1 rounded bg-[color-mix(in_srgb,var(--accent-2)_12%,transparent)] px-1.5 py-0.5 text-[9px] font-semibold text-[var(--accent-2)]">
              <TrendingUp size={10} /> Tailored to {interestSnap.top.label}
            </span>
          )}
          {streak >= 2 && <span className="flex items-center gap-0.5 font-semibold text-[var(--warn)]"><Flame size={11} />{streak}-day reading streak</span>}
        </p>

        {/* Quotes of the day (3 daily picks on Home) */}
        <div className="bento anim-rise mb-2 p-3">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[.12em] text-[var(--accent-2)]"><QuoteIcon size={12} /> Quotes of the day</span>
            <div className="flex items-center gap-1">
              {dailyQuotes.map((dq, idx) => (
                <button
                  key={dq.id + idx}
                  type="button"
                  onClick={() => setActiveQuoteSlot(idx)}
                  aria-label={`Daily quote ${idx + 1}`}
                  className={cn('h-7 min-w-7 rounded-md px-1.5 text-[9.5px] font-bold transition', activeQuoteSlot === idx ? 'grad text-white' : 'bg-white/[.05] text-[var(--muted)]')}
                >
                  {idx + 1}
                </button>
              ))}
              <Chip tone="accent">{quote.theme}</Chip>
            </div>
          </div>
          <p className="nova-quote text-[13.5px] font-medium leading-snug">“{quote.text}”</p>
          <p className="mt-1.5 text-[10px] text-[var(--muted)]">— {quote.by}</p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            <Btn small variant="ghost" confirmOnTap onClick={() => toggle(quote.id, `${quote.theme} ${quote.text}`)} ariaLabel={isQuoteSaved ? 'Remove quote from saved' : 'Save quote'}>
              <MorphIcon stateKey={isQuoteSaved ? 'q-saved' : 'q-save'}>
                {isQuoteSaved ? <BookmarkCheck size={13} /> : <Bookmark size={13} />}
              </MorphIcon>
              {isQuoteSaved ? 'Saved' : 'Save'}
            </Btn>
            <Btn small variant="ghost" confirmOnTap onClick={() => copy(quoteText(quote))} ariaLabel="Copy quote"><Copy size={13} />Copy</Btn>
            <Btn small variant="ghost" confirmOnTap onClick={() => review(quoteToReview(quote), `${quote.theme} ${quote.text}`)} ariaLabel="Add quote to review cards"><Layers size={13} />Review</Btn>
            <Btn small variant="ghost" onClick={() => { setQuoteStep(s => s + 1); setActiveQuoteSlot(0); }} ariaLabel="Next batch of quotes"><Shuffle size={13} />Next 3</Btn>
          </div>
        </div>

        {/* Facts of the day (3 daily picks on Home) */}
        <div className="bento anim-rise p-3" style={{ animationDelay: '60ms' }}>
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[.12em] text-[var(--accent-2)]"><Lightbulb size={12} /> Facts of the day</span>
            <div className="flex items-center gap-1">
              {dailyFacts.map((df, idx) => (
                <button
                  key={df.id + idx}
                  type="button"
                  onClick={() => setActiveFactSlot(idx)}
                  aria-label={`Daily fact ${idx + 1}`}
                  className={cn('h-7 min-w-7 rounded-md px-1.5 text-[9.5px] font-bold transition', activeFactSlot === idx ? 'grad text-white' : 'bg-white/[.05] text-[var(--muted)]')}
                >
                  {idx + 1}
                </button>
              ))}
              <Chip tone="info">{fact.topic}</Chip>
            </div>
          </div>
          <p className="text-[12.5px] leading-snug">{fact.text}</p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            <Btn small variant="ghost" confirmOnTap onClick={() => toggle(fact.id, `${fact.topic} ${fact.text}`)} ariaLabel={isFactSaved ? 'Remove fact from saved' : 'Save fact'}>
              <MorphIcon stateKey={isFactSaved ? 'f-saved' : 'f-save'}>
                {isFactSaved ? <BookmarkCheck size={13} /> : <Bookmark size={13} />}
              </MorphIcon>
              {isFactSaved ? 'Saved' : 'Save'}
            </Btn>
            <Btn small variant="ghost" confirmOnTap onClick={() => copy(factText(fact))} ariaLabel="Copy fact"><Copy size={13} />Copy</Btn>
            <Btn small variant="ghost" confirmOnTap onClick={() => review(factToReview(fact), `${fact.topic} ${fact.text}`)} ariaLabel="Add fact to review cards"><Layers size={13} />Review</Btn>
            <Btn small variant="ghost" onClick={() => { setFactStep(s => s + 1); setActiveFactSlot(0); }} ariaLabel="Next batch of facts"><Shuffle size={13} />Next 3</Btn>
          </div>
        </div>

        {/* 3 Exam Terms of the day (interactive recall directly on Home) */}
        <div className="bento anim-rise mt-2 p-3" style={{ animationDelay: '120ms' }}>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-[.12em] text-[var(--accent-2)]">3 Terms of the day · tap to recall</span>
            <button
              type="button"
              onClick={() => { setTermStep(s => s + 1); setRevealedTerms({}); }}
              className="-my-1 flex min-h-7 items-center gap-1 px-1 text-[9.5px] font-bold text-[var(--accent-2)]"
              aria-label="Next 3 terms"
            >
              <Shuffle size={11} /> Next 3
            </button>
          </div>
          <div className="space-y-1.5">
            {dailyTerms.map((t, idx) => {
              const key = `${t.s}:${t.t}:${idx}`;
              const open = revealedTerms[key] ?? idx === 0;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setRevealedTerms(prev => ({ ...prev, [key]: !open }))}
                  className="w-full rounded-xl border border-white/10 bg-white/[.025] p-2.5 text-left transition hover:border-[var(--accent)]/40"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12px] font-bold">{t.t}</span>
                    <Chip tone="muted">{t.s}</Chip>
                  </div>
                  {open ? (
                    <p className="mt-1 text-[11px] leading-snug text-[var(--muted)]">{t.d}</p>
                  ) : (
                    <p className="mt-0.5 text-[9.5px] text-[var(--accent-2)]">Tap to reveal exam definition…</p>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* FBISE SLO Concept of the day (Application > Rote) */}
        <div className="bento anim-rise mt-2 border-[var(--accent)]/35 p-3" style={{ animationDelay: '150ms' }}>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[.12em] text-[var(--accent-2)]">
              <Brain size={12} /> FBISE SLO Concept of the day
            </span>
            <div className="flex items-center gap-1.5">
              <Chip tone="accent">{dailyConcept.subjectShort}</Chip>
              <button
                type="button"
                onClick={() => { setSloStep(s => s + 1); setSloPick(null); }}
                className="-my-1 flex min-h-7 items-center gap-1 px-1 text-[9.5px] font-bold text-[var(--accent-2)]"
                aria-label="Next SLO concept"
              >
                <Shuffle size={11} /> Next
              </button>
            </div>
          </div>
          <p className="mb-1 text-[9.5px] font-semibold text-[var(--muted)]">{dailyConcept.topic} · {dailyConcept.confirmedSlo}</p>
          <p className="mb-2 text-[11.5px] font-semibold leading-snug" dir="auto"><MathText text={dailyConcept.q} /></p>
          <div className="space-y-1">
            {dailyConcept.o.map((opt, oi) => {
              const isPicked = sloPick === oi;
              const isCorrect = sloPick !== null && oi === dailyConcept.a;
              const isWrong = isPicked && oi !== dailyConcept.a;
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={sloPick !== null}
                  onClick={() => {
                    setSloPick(oi);
                    trackInterestSignal('review', `${dailyConcept.subjectShort} ${dailyConcept.topic}`);
                    if (oi === dailyConcept.a) addXp(8, 'SLO Concept of the day');
                  }}
                  dir="auto"
                  className={cn(
                    'w-full rounded-lg border px-2.5 py-1.5 text-left text-[10.5px] leading-snug transition',
                    isCorrect ? 'border-[var(--ok)] bg-[color-mix(in_srgb,var(--ok)_12%,transparent)] font-semibold'
                      : isWrong ? 'border-[var(--bad)] bg-[color-mix(in_srgb,var(--bad)_12%,transparent)]'
                        : 'border-white/10 bg-white/[.02] hover:border-[var(--accent)]/40',
                  )}
                >
                  {opt}
                </button>
              );
            })}
          </div>
          {sloPick !== null && (
            <div className="mt-2 space-y-1 rounded-xl border border-white/10 bg-white/[.03] p-2.5 text-[10px] leading-relaxed">
              <p><b className="text-[var(--warn)]">Common Rote Trap:</b> {dailyConcept.misconception}</p>
              <p><b className="text-[var(--ok)]">Core Concept:</b> {dailyConcept.conceptKey}</p>
            </div>
          )}
        </div>

        {/* Formula, Word & Riddle of the day compact deck */}
        <div className="mt-2 grid grid-cols-1 gap-2">
          <div className="bento p-2.5">
            <div className="mb-1 flex items-center justify-between gap-2">
              <span className="flex items-center gap-1 text-[9.5px] font-bold uppercase tracking-[.1em] text-[var(--accent-2)]">
                <Sparkles size={11} /> Formula of the day · {dailyFormula.s}
              </span>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => setFormulaStep(s => s + 1)} className="inline-flex min-h-7 items-center gap-0.5 px-1 text-[9px] font-bold text-[var(--muted)]"><Shuffle size={10} /> Next</button>
                {onNavigate && <button type="button" onClick={() => onNavigate('formulas')} className="inline-flex min-h-7 items-center px-1 text-[9px] font-bold text-[var(--accent-2)]">Vault →</button>}
              </div>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold">{dailyFormula.n}</span>
              <span className="text-[11px] font-bold text-[var(--accent-2)]"><MathText text={dailyFormula.e} autoMath /></span>
            </div>
            {dailyFormulaHook && <p className="mt-1 text-[9.5px] text-[var(--muted)]">Hook: {dailyFormulaHook}</p>}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="bento flex flex-col justify-between p-2.5">
              <div>
                <div className="mb-1 flex items-center justify-between">
                  <span className="text-[9px] font-bold uppercase tracking-[.1em] text-[var(--ok)]">Word of the day</span>
                  <button type="button" onClick={() => setWordStep(s => s + 1)} className="-my-2 -mr-1 grid h-7 w-7 place-items-center rounded-md text-[9px] text-[var(--muted)] active:scale-95" aria-label="Next word of the day"><Shuffle size={11} /></button>
                </div>
                <p className="text-[12px] font-bold">{dailyWord.w}</p>
                <p className="text-[10px] text-[var(--accent-2)]">{dailyWord.m}</p>
                <p className="mt-1 line-clamp-2 text-[9px] italic text-[var(--muted)]">“{dailyWord.ex}”</p>
              </div>
              {onNavigate && (
                <button type="button" onClick={() => onNavigate('english')} className="mt-1 inline-flex min-h-7 items-center text-left text-[9px] font-bold text-[var(--accent-2)]">English Vocab →</button>
              )}
            </div>

            <div className="bento flex flex-col justify-between p-2.5">
              <div>
                <div className="mb-1 flex items-center justify-between">
                  <span className="flex items-center gap-1 text-[9px] font-bold uppercase tracking-[.1em] text-[var(--warn)]"><HelpCircle size={10} /> Riddle of the day</span>
                  <button type="button" onClick={() => { setRiddleStep(s => s + 1); setRiddleReveal('none'); }} className="-my-2 -mr-1 grid h-7 w-7 place-items-center rounded-md text-[9px] text-[var(--muted)] active:scale-95" aria-label="Next riddle of the day"><Shuffle size={11} /></button>
                </div>
                <p className="line-clamp-3 text-[10px] font-semibold leading-snug">{dailyRiddle.q}</p>
                {riddleReveal === 'hint' && <p className="mt-1 text-[9px] text-[var(--accent-2)]">Hint: {dailyRiddle.hint}</p>}
                {riddleReveal === 'ans' && <p className="mt-1 text-[9.5px] font-bold text-[var(--ok)]">Ans: {dailyRiddle.a}</p>}
              </div>
              <div className="mt-1.5 flex items-center justify-between gap-1">
                <button type="button" onClick={() => setRiddleReveal(r => r === 'ans' ? 'none' : r === 'hint' ? 'ans' : 'hint')} className="-my-1 inline-flex min-h-7 items-center px-1 text-[9px] font-bold text-[var(--accent-2)]">
                  {riddleReveal === 'none' ? 'Hint' : riddleReveal === 'hint' ? 'Reveal Ans' : 'Hide'}
                </button>
                {onNavigate && <button type="button" onClick={() => onNavigate('brainteasers')} className="-my-1 inline-flex min-h-7 items-center px-1 text-[9px] font-semibold text-[var(--muted)]">All →</button>}
              </div>
            </div>
          </div>
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 px-0.5 text-[9px] text-[var(--muted)]">
          <span>We curate {FACTS.length} facts · {QUOTES.length} quotes · {GLOSSARY.length} glossary terms</span>
          {onNavigate && (
            <div className="flex items-center gap-2 font-bold text-[var(--accent-2)]">
              <button type="button" onClick={() => onNavigate('glossary')} className="inline-flex min-h-7 items-center gap-0.5 px-1">Glossary <ArrowRight size={10} /></button>
              <button type="button" onClick={() => onNavigate('settings', 'reminders')} className="inline-flex min-h-7 items-center gap-0.5 px-1"><Sliders size={10} /> Interests</button>
            </div>
          )}
        </div>
      </Section>

      <Modal open={showSaved} onClose={() => setShowSaved(false)} title="Saved facts & quotes">
        {total === 0 ? (
          <p className="py-4 text-center text-[12px] text-[var(--muted)]">Nothing saved yet. Tap Save on a quote or fact to keep it here.</p>
        ) : (
          <div className="space-y-2">
            {savedQuotes.map(q => (
              <div key={q.id} className="bento p-3">
                <p className="text-[12.5px] font-medium leading-snug">“{q.text}”</p>
                <p className="mt-1 text-[10px] text-[var(--muted)]">— {q.by}</p>
                <div className="mt-2 flex gap-2">
                  <Btn small variant="ghost" onClick={() => copy(quoteText(q))}><Copy size={12} />Copy</Btn>
                  <Btn small variant="ghost" onClick={() => toggle(q.id)}>Remove</Btn>
                </div>
              </div>
            ))}
            {savedFacts.map(f => (
              <div key={f.id} className="bento p-3">
                <Chip tone="info" className="mb-1.5">{f.topic}</Chip>
                <p className="text-[12px] leading-snug">{f.text}</p>
                <div className="mt-2 flex gap-2">
                  <Btn small variant="ghost" onClick={() => copy(factText(f))}><Copy size={12} />Copy</Btn>
                  <Btn small variant="ghost" onClick={() => toggle(f.id)}>Remove</Btn>
                </div>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </>
  );
}
