import { useMemo, useState } from 'react';
import { BookOpenText, Search, SlidersHorizontal, ArrowRight, Layers } from 'lucide-react';
import { SUBJECTS } from '@/data/subjects/study';
import { getCanonicalChapterBuckets, resolveMcqChapterKey, resolveTextChapterKey } from '@/lib/chapterOrganizer';
import { Chip, ModuleShell, useLocalState, type ModuleProps } from '@/components/ui';
import { MathText } from '@/components/MathText';
import type { SrsCard } from '@/lib/srs';
import { toast, uid } from '@/lib/utils';
import { useBrand } from '@/lib/brand';

type Kind = 'unit' | 'mcq' | 'short' | 'long';
interface Entry { id: string; subjectId: string; subject: string; chapterKey: string; chapterLabel: string; kind: Kind; title: string; detail?: string; back: string; searchable: string }
const KIND_LABEL: Record<Kind, string> = { unit: 'Unit notes', mcq: 'MCQ', short: 'Short question', long: 'Long question' };

export default function StudyLibrary({ onBack, onNavigate }: ModuleProps) {
  const b = useBrand();
  const [query, setQuery] = useState('');
  const [subject, setSubject] = useState('all');
  const [chapterKey, setChapterKey] = useState('all');
  const [kind, setKind] = useState<'all' | Kind>('all');
  const [cards, setCards] = useLocalState<SrsCard[]>('nova_srs_cards', []);
  const addCard = (entry: Entry) => {
    if (cards.some(card => card.subject === entry.subject && card.front === entry.title)) { toast('Already in Revision Cards'); return; }
    const now = new Date().toISOString();
    const card: SrsCard = { id: uid(), subject: entry.subject, front: entry.title, back: entry.back, ease: 2.5, interval: 0, reps: 0, lapses: 0, due: now, created: now };
    setCards(current => [card, ...current].slice(0, 2000));
    toast('Added to Revision Cards', { body: entry.subject });
  };
  const selectedSubject = useMemo(() => (subject === 'all' ? undefined : SUBJECTS.find(s => s.id === subject)), [subject]);
  const chapterBuckets = useMemo(() => (selectedSubject ? getCanonicalChapterBuckets(selectedSubject) : []), [selectedSubject]);
  const entries = useMemo<Entry[]>(() => SUBJECTS.flatMap(s => {
    const labelOf = new Map(getCanonicalChapterBuckets(s).map(b => [b.key, b.shortTitle]));
    return [
      ...s.units.map((u, i) => ({ id: `${s.id}-unit-${i}`, subjectId: s.id, subject: s.name, chapterKey: String(i), chapterLabel: labelOf.get(String(i)) ?? u.title, kind: 'unit' as const, title: u.title, detail: u.points.join(' '), back: u.points.join('\n\n') || 'Recall the key points for this unit, then check your textbook notes.', searchable: `${u.title} ${u.points.join(' ')}` })),
      ...s.mcqs.map((q, i) => {
        const ck = resolveMcqChapterKey(s, q);
        return { id: `${s.id}-mcq-${i}`, subjectId: s.id, subject: s.name, chapterKey: ck, chapterLabel: labelOf.get(ck) ?? 'General', kind: 'mcq' as const, title: q.q, detail: q.why, back: `Correct answer: ${q.o[q.a]}${q.why ? `\n\nExplanation: ${q.why}` : ''}`, searchable: `${q.q} ${q.o.join(' ')} ${q.why ?? ''}` };
      }),
      ...s.shortQ.map((q, i) => {
        const ck = resolveTextChapterKey(s, q);
        return { id: `${s.id}-short-${i}`, subjectId: s.id, subject: s.name, chapterKey: ck, chapterLabel: labelOf.get(ck) ?? 'General', kind: 'short' as const, title: q, back: 'Write a complete answer from memory, then check it against your prescribed textbook and teacher notes.', searchable: q };
      }),
      ...s.longQ.map((q, i) => {
        const ck = resolveTextChapterKey(s, q);
        return { id: `${s.id}-long-${i}`, subjectId: s.id, subject: s.name, chapterKey: ck, chapterLabel: labelOf.get(ck) ?? 'General', kind: 'long' as const, title: q, back: 'Plan and write a structured answer from memory. Verify its coverage against your prescribed textbook and teacher notes.', searchable: q };
      }),
    ];
  }), []);
  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase();
    return entries.filter(e =>
      (subject === 'all' || e.subjectId === subject)
      && (subject === 'all' || chapterKey === 'all' || e.chapterKey === chapterKey)
      && (kind === 'all' || e.kind === kind)
      && (!q || e.searchable.toLocaleLowerCase().includes(q) || e.subject.toLocaleLowerCase().includes(q) || e.chapterLabel.toLocaleLowerCase().includes(q)),
    );
  }, [entries, query, subject, chapterKey, kind]);
  const counts = useMemo(() => ({ units: entries.filter(e => e.kind === 'unit').length, mcqs: entries.filter(e => e.kind === 'mcq').length, short: entries.filter(e => e.kind === 'short').length, long: entries.filter(e => e.kind === 'long').length }), [entries]);
  const existingCardKeys = useMemo(() => new Set(cards.map(card => `${card.subject}::${card.front}`)), [cards]);

  return <ModuleShell title="Study Library" sub="Search notes and practice across all HSSC-II subjects" onBack={onBack} icon={<BookOpenText size={18} />}>
    <div className="mb-3 grid grid-cols-4 gap-1.5">
      {[['Units', counts.units], ['MCQs', counts.mcqs], ['Short', counts.short], ['Long', counts.long]].map(([label, value]) => <div key={label} className="bento p-2 text-center"><p className="text-[15px] font-bold tabular">{value}</p><p className="text-[8px] text-[var(--muted)]">{label}</p></div>)}
    </div>
    <label className="relative mb-3 block"><Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search a topic, term or question…" aria-label="Search study content" className="field pl-9" /></label>
    <div className="mb-2 flex items-center gap-2"><SlidersHorizontal size={13} className="text-[var(--muted)]"/><span className="micro">Filters</span></div>
    <select className="field mb-2" aria-label="Filter by subject" value={subject} onChange={e => { setSubject(e.target.value); setChapterKey('all'); }}><option value="all">All subjects</option>{SUBJECTS.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
    {chapterBuckets.length > 0 && (
      <select className="field mb-2" aria-label="Filter by chapter" value={chapterKey} onChange={e => setChapterKey(e.target.value)}>
        <option value="all">All chapters in {selectedSubject?.short}</option>
        {chapterBuckets.map(b => (
          <option key={b.key} value={b.key}>{b.index >= 0 ? `Ch.${b.index + 1}` : 'Extra'} · {b.title}</option>
        ))}
      </select>
    )}
    <div className="no-scrollbar mb-3 flex gap-1.5 overflow-x-auto">{(['all', 'unit', 'mcq', 'short', 'long'] as const).map(k => <button key={k} onClick={() => setKind(k)} className={`min-h-8 shrink-0 rounded-lg border px-2.5 text-[10px] font-semibold ${kind === k ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]'}`}>{k === 'all' ? 'Everything' : KIND_LABEL[k]}</button>)}</div>
    <div className="mb-2 flex items-center justify-between"><p className="micro">Results</p><Chip tone="info">{filtered.length} found</Chip></div>
    <div className="space-y-2">
      {filtered.slice(0, 60).map(e => {
        const added = existingCardKeys.has(`${e.subject}::${e.title}`);
        return <article key={e.id} className="bento p-3">
        <div className="mb-1.5 flex flex-wrap items-center gap-1.5"><Chip tone="accent">{e.subject}</Chip><Chip>{e.chapterLabel}</Chip><Chip>{KIND_LABEL[e.kind]}</Chip></div>
        <p className="text-[11.5px] font-semibold leading-relaxed" dir="auto"><MathText text={e.title} /></p>
        {e.detail && <p className="mt-1 line-clamp-3 text-[10px] leading-relaxed text-[var(--muted)]" dir="auto"><MathText text={e.detail} /></p>}
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <button onClick={() => addCard(e)} disabled={added} className="inline-flex min-h-8 items-center gap-1 text-[10px] font-semibold text-[var(--accent-2)] disabled:opacity-50"><Layers size={12}/>{added ? 'In Revision Cards' : 'Add to Revision Cards'}</button>
          <button onClick={() => onNavigate('subjects', e.subjectId)} className="inline-flex min-h-8 items-center gap-1 text-[10px] font-semibold text-[var(--muted)]">Open subject vault <ArrowRight size={12}/></button>
        </div>
      </article>;
      })}
      {filtered.length === 0 && <div className="bento p-5 text-center"><p className="text-[12px] font-semibold">No matching study content</p><p className="mt-1 text-[10px] text-[var(--muted)]">Try another keyword or clear one of the filters.</p><button className="mt-3 text-[10px] font-bold text-[var(--accent-2)]" onClick={() => { setQuery(''); setSubject('all'); setChapterKey('all'); setKind('all'); }}>Clear filters</button></div>}
      {filtered.length > 60 && <p className="py-2 text-center text-[9px] text-[var(--muted)]">Showing first 60 results. Refine your search to narrow the list.</p>}
    </div>
    <p className="mt-4 text-center text-[9px] leading-relaxed text-[var(--muted)]">This library indexes content already included in {b('NOVA')}. Practice prompts and explanations are supplementary study aids; confirm examinable coverage with the current FBISE syllabus, NBF textbook and teacher instructions.</p>
  </ModuleShell>;
}
