import { useMemo, useState } from 'react';
import { Check, Search, Star, TrendingUp } from 'lucide-react';
import { Btn, Chip, Empty, Modal, ModuleShell, Section, Tabs, useLocalState, type ModuleProps } from '@/components/ui';
import { CAREERS as RAW_CAREERS, MATCH_QUESTIONS, TAGS, TAG_LABEL, type Career, type Tag } from '@/data/knowledge/careers';
import { brandDeep, useBrand } from '@/lib/brand';
import { cn } from '@/lib/utils';

export function Careers({ onBack }: ModuleProps) {
  const brand = useBrand();
  // Brand every rendered career field (what/skills/path/prepNow/tests) at render.
  const CAREERS = useMemo(() => RAW_CAREERS.map(career => brandDeep(career)), [brand]);
  const [saved, setSaved] = useLocalState<string[]>('nova_careers', []);
  const [tab, setTab] = useState<'explore' | 'match' | 'saved'>('explore');
  const [tag, setTag] = useState<'All' | Tag>('All');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<Career | null>(null);
  const [answers, setAnswers] = useState<(number | null)[]>(MATCH_QUESTIONS.map(() => null));

  const toggle = (id: string) => setSaved(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id]);
  const list = useMemo(() => CAREERS.filter(c => (tag === 'All' || c.tags.includes(tag)) && (c.title + ' ' + c.what + ' ' + c.skills.join(' ')).toLowerCase().includes(q.trim().toLowerCase())), [tag, q]);
  const complete = answers.every(a => a !== null);
  const ranked = useMemo(() => {
    if (!complete) return [];
    const pts: Record<string, number> = {};
    answers.forEach((a, qi) => MATCH_QUESTIONS[qi].opts[a as number].tags.forEach(t => { pts[t] = (pts[t] ?? 0) + 1; }));
    return CAREERS.map(c => ({ c, score: c.tags.reduce((s, t) => s + (pts[t] ?? 0), 0) })).sort((a, b) => b.score - a.score).slice(0, 4);
  }, [answers, complete]);
  const savedList = CAREERS.filter(c => saved.includes(c.id));

  const card = (c: Career, extra?: string) => (
    <button key={c.id} onClick={() => setOpen(c)} className="bento bento-tile flex w-full items-start gap-2 p-3 text-left" aria-label={`Open ${c.title}`}>
      <div className="min-w-0 flex-1">
        <p className="text-[12.5px] font-semibold">{c.title}</p>
        <p className="mt-0.5 line-clamp-2 text-[10.5px] text-[var(--muted)]">{c.what}</p>
        <div className="mt-1.5 flex flex-wrap gap-1">{c.tags.map(t => <Chip key={t} tone="accent">{TAG_LABEL[t]}</Chip>)}{extra && <Chip tone="ok">{extra}</Chip>}</div>
      </div>
      {saved.includes(c.id) && <Star size={14} className="mt-0.5 shrink-0 fill-current text-[var(--warn)]" />}
    </button>
  );

  return (
    <ModuleShell title="Career Explorer" sub={`${CAREERS.length} paths for ICS students`} onBack={onBack} icon={<TrendingUp size={17} />}>
      <div className="bento mb-3 border-[color-mix(in_srgb,var(--warn)_30%,transparent)] p-3 text-[10px] leading-relaxed text-[var(--muted)]">
        General guidance only. Eligibility, tests, fees and deadlines change every year and differ by university — always confirm on the university’s official website before deciding.
      </div>
      <Tabs tabs={[{ id: 'explore' as const, label: 'Explore' }, { id: 'match' as const, label: 'Interest match' }, { id: 'saved' as const, label: `Saved (${saved.length})` }]} active={tab} onChange={setTab} />

      {tab === 'explore' && (
        <>
          <div className="relative mb-2"><Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search careers or skills…" className="field pl-9" aria-label="Search careers" /></div>
          <div className="no-scrollbar mb-3 flex gap-1.5 overflow-x-auto">
            {(['All', ...TAGS] as ('All' | Tag)[]).map(t => <button key={t} onClick={() => setTag(t)} className={cn('min-h-9 shrink-0 rounded-lg border px-3 text-[10.5px] font-bold', tag === t ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}>{t === 'All' ? 'All' : TAG_LABEL[t]}</button>)}
          </div>
          {list.length ? <div className="space-y-1.5">{list.map(c => card(c))}</div> : <Empty title="No careers match" body="Try fewer filters." />}
        </>
      )}

      {tab === 'match' && (
        <div className="space-y-3">
          {MATCH_QUESTIONS.map((mq, qi) => (
            <div key={qi} className="bento p-3">
              <p className="mb-2 text-[12px] font-semibold">{qi + 1}. {mq.q}</p>
              <div className="grid grid-cols-1 gap-1.5">
                {mq.opts.map((o, oi) => (
                  <button key={oi} onClick={() => setAnswers(a => a.map((x, i) => i === qi ? oi : x))} aria-pressed={answers[qi] === oi} className={cn('min-h-10 rounded-lg border px-3 text-left text-[11.5px]', answers[qi] === oi ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}>{o.label}</button>
                ))}
              </div>
            </div>
          ))}
          {complete ? (
            <Section title="Your closest matches">
              <div className="space-y-1.5">{ranked.map(({ c, score }) => card(c, `match ${score}`))}</div>
              <p className="mt-2 text-[9.5px] text-[var(--muted)]">A fun starting point, not a verdict. Your interests will change — explore widely.</p>
              <Btn className="mt-2" onClick={() => setAnswers(MATCH_QUESTIONS.map(() => null))}>Retake</Btn>
            </Section>
          ) : <p className="text-center text-[10.5px] text-[var(--muted)]">Answer all {MATCH_QUESTIONS.length} questions to see matches.</p>}
        </div>
      )}

      {tab === 'saved' && (savedList.length ? <div className="space-y-1.5">{savedList.map(c => card(c))}</div> : <Empty title="Nothing saved yet" body="Open a career and tap Save to keep it here." />)}

      <Modal open={!!open} onClose={() => setOpen(null)} title={open?.title ?? ''} wide>
        {open && (
          <div>
            <p className="text-[12px] leading-relaxed">{open.what}</p>
            <div className="mt-2 flex flex-wrap gap-1">{open.tags.map(t => <Chip key={t} tone="accent">{TAG_LABEL[t]}</Chip>)}</div>
            <Section title="Skills to build" className="mt-3"><ul className="list-disc space-y-1 pl-4 text-[11.5px]">{open.skills.map((s, i) => <li key={i}>{s}</li>)}</ul></Section>
            <Section title="Typical path"><ol className="list-decimal space-y-1.5 pl-4 text-[11.5px] leading-relaxed">{open.path.map((s, i) => <li key={i}>{s}</li>)}</ol></Section>
            <Section title="What you can do now"><ul className="space-y-1 text-[11.5px]">{open.prepNow.map((s, i) => <li key={i}><Check size={11} className="mr-1 inline text-[var(--ok)]" />{s}</li>)}</ul></Section>
            <Section title="Tests & admission"><ul className="list-disc space-y-1 pl-4 text-[11.5px]">{open.tests.map((s, i) => <li key={i}>{s}</li>)}</ul></Section>
            <Btn variant={saved.includes(open.id) ? 'ghost' : 'grad'} className="w-full" onClick={() => toggle(open.id)}><Star size={13} /> {saved.includes(open.id) ? 'Remove from saved' : 'Save this path'}</Btn>
          </div>
        )}
      </Modal>
    </ModuleShell>
  );
}
