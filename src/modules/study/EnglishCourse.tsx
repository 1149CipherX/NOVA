import { Languages, Star, Check, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { SUBJECTS } from '@/data/subjects/study';
import { RC_ROADMAP, VOCAB } from '@/data/subjects/learn';
import { IdiomsTab } from '../Boosters';
import { addXp } from '@/lib/xp';
import { dayKey, haptic } from '@/lib/utils';
import { Accordion, Btn, McqBank, ModuleShell, Tabs, useLocalState, type ModuleProps } from '@/components/ui';

export function EnglishCourse({ onBack }: ModuleProps) {
  const [tab, setTab] = useState<'grammar' | 'vocab' | 'quiz' | 'idioms' | 'roadmap' | 'practice'>('grammar');
  const [vi, setVi] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [daily, setDaily] = useLocalState<{ day: string; learned: string[] }>('nova_english_daily', { day: dayKey(), learned: [] });
  const today = daily.day === dayKey() ? daily : { day: dayKey(), learned: [] };
  const eng = SUBJECTS.find(s => s.id === 'english')!;
  const word = VOCAB[vi % VOCAB.length];
  const markLearned = () => {
    if (today.learned.includes(word.w)) return;
    const next = { day: dayKey(), learned: [...today.learned, word.w] };
    setDaily(next); addXp(3, 'Vocabulary');
    setFlipped(false); setVi(vi + 1);
  };
  return (
    <ModuleShell title="English Course" sub="Grammar · vocabulary · comprehension" onBack={onBack} icon={<Languages size={17} />}>
      <div className="bento-hero mb-3 flex items-center justify-between p-3">
        <div>
          <p className="micro">Daily target · 5 words</p>
          <p className="text-[18px] font-bold tabular">{today.learned.length} / 5</p>
        </div>
        <div className="flex gap-1">{[...Array(5)].map((_, i) => <Star key={i} size={14} className={i < today.learned.length ? 'fill-[var(--warn)] text-[var(--warn)]' : 'text-white/15'} />)}</div>
      </div>
      <Tabs tabs={[{ id: 'grammar', label: 'Grammar' }, { id: 'vocab', label: 'Vocabulary' }, { id: 'quiz', label: 'Word quiz' }, { id: 'idioms', label: 'Idioms' }, { id: 'roadmap', label: 'RC roadmap' }, { id: 'practice', label: 'Practice' }]} active={tab} onChange={setTab} />
      {tab === 'grammar' && eng.units.map((u, i) => (
        <Accordion key={u.title} title={u.title} defaultOpen={i === 0}>
          <ul className="space-y-1.5">{u.points.map((p, j) => <li key={j} className="text-[11.5px] leading-relaxed">• {p}</li>)}</ul>
        </Accordion>
      ))}
      {tab === 'vocab' && (
        <>
          <button onClick={() => setFlipped(!flipped)} className="bento-hero mb-2 flex min-h-[150px] w-full flex-col items-center justify-center p-5 text-center" aria-label="Flip vocabulary card">
            {!flipped ? (
              <><p className="text-[24px] font-bold">{word.w}</p><p className="mt-2 text-[10px] uppercase tracking-widest text-[var(--muted)]">tap to reveal</p></>
            ) : (
              <div className="anim-fade"><p className="text-[16px] font-semibold text-[var(--accent-2)]">{word.m}</p><p className="mt-2 text-[12px] italic text-[var(--muted)]">“{word.ex}”</p></div>
            )}
          </button>
          <div className="flex gap-2">
            <Btn className="flex-1" onClick={() => { setFlipped(false); setVi((vi + 1) % VOCAB.length); }}>Skip</Btn>
            <Btn variant="grad" className="flex-1" onClick={markLearned} disabled={today.learned.includes(word.w)}><Check size={13} /> Learned it (+3 XP)</Btn>
          </div>
          <p className="mt-2 text-center text-[9.5px] text-[var(--muted)]">{vi + 1} of {VOCAB.length} words · learned today: {today.learned.length}</p>
        </>
      )}
      {tab === 'quiz' && <VocabQuiz />}
      {tab === 'idioms' && <IdiomsTab />}
      {tab === 'roadmap' && RC_ROADMAP.map((r, i) => (
        <div key={r.step} className="bento bento-row mb-1.5">
          <span className="grad grid h-8 w-8 shrink-0 place-items-center rounded-lg text-[11px] font-bold text-white">{i + 1}</span>
          <div><p className="text-[12px] font-semibold">{r.step}</p><p className="text-[10.5px] leading-snug text-[var(--muted)]">{r.detail}</p></div>
        </div>
      ))}
      {tab === 'practice' && <McqBank questions={eng.mcqs} xpSource="English MCQ" label="English grammar & vocabulary" />}
    </ModuleShell>
  );
}

export function VocabQuiz() {
  const shuffle = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5);
  const build = () => shuffle(VOCAB).slice(0, 5).map(v => {
    const opts = shuffle([...shuffle(VOCAB.filter(x => x.w !== v.w)).slice(0, 3).map(x => x.m), v.m]);
    return { w: v.w, opts, a: opts.indexOf(v.m) };
  });
  const [qs, setQs] = useState(build);
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const done = i >= qs.length;
  const pick = (k: number) => { if (chosen !== null) return; setChosen(k); if (k === qs[i].a) setScore(s => s + 1); haptic(k === qs[i].a ? 12 : 35); };
  const next = () => { if (i + 1 >= qs.length) addXp(Math.min(10, score * 2), 'Vocabulary quiz'); setChosen(null); setI(i + 1); };
  if (done) return (
    <div className="bento-hero p-5 text-center">
      <p className="text-[22px] font-bold">{score} / {qs.length}</p>
      <p className="mt-1 text-[11px] text-[var(--muted)]">{score >= 4 ? 'Excellent vocabulary!' : 'Revisit the Vocabulary tab and try again.'}</p>
      <Btn variant="grad" className="mt-3" onClick={() => { setQs(build()); setI(0); setScore(0); setChosen(null); }}><RotateCcw size={13} /> New quiz</Btn>
    </div>
  );
  const q = qs[i];
  return (
    <div>
      <p className="micro mb-1">Question {i + 1} of {qs.length}</p>
      <div className="bento-hero mb-2 p-4 text-center"><p className="text-[11px] text-[var(--muted)]">What does this word mean?</p><p className="text-[22px] font-bold">{q.w}</p></div>
      <div className="space-y-1.5">
        {q.opts.map((o, k) => (
          <button key={k} onClick={() => pick(k)} aria-label={o}
            className="bento w-full p-3 text-left text-[11.5px] leading-snug"
            style={{ borderColor: chosen === null ? undefined : k === q.a ? 'var(--ok)' : k === chosen ? 'var(--bad)' : undefined }}>{o}</button>
        ))}
      </div>
      {chosen !== null && <Btn variant="grad" className="mt-3 w-full" onClick={next}>{i + 1 >= qs.length ? 'See result' : 'Next'}</Btn>}
    </div>
  );
}
