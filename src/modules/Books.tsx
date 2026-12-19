import { useMemo, useState } from 'react';
import { BookOpen, Check, ExternalLink, Layers, Search, Sparkles } from 'lucide-react';
import { Btn, Chip, Empty, Modal, ModuleShell, Progress, Section, Tabs, useLocalState, type ModuleProps } from '@/components/ui';
import { BookFlipDeck, type BookFlipPage } from '@/components/SkillsUI';
import { BOOKS as RAW_BOOKS, BOOK_CATS, bookOfTheDay, type Book } from '@/data/knowledge/books';
import type { SrsCard } from '@/lib/srs';
import { getSettings } from '@/lib/storage';
import { addXp } from '@/lib/xp';
import { cn, copyText, dayKey, hashStr, toast, uid } from '@/lib/utils';
import { brandDeep, useBrand } from '@/lib/brand';

type Status = 'want' | 'reading' | 'done';
interface BookState { status?: Status; note?: string; rating?: number; doneAt?: string }
type StateMap = Record<string, BookState>;
const STATUS_LABEL: Record<Status, string> = { want: 'Want to read', reading: 'Reading', done: 'Finished' };
const LEVEL_TONE = { Easy: 'ok', Medium: 'info', Deep: 'warn' } as const;

export function Books({ onBack }: ModuleProps) {
  const brand = useBrand();
  const [state, setState] = useLocalState<StateMap>('nova_books', {});
  const [, setCards] = useLocalState<SrsCard[]>('nova_srs_cards', []);
  const [tab, setTab] = useState<'library' | 'shelf'>('library');
  const [cat, setCat] = useState<string>('All');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<Book | null>(null);
  const [readerMode, setReaderMode] = useState<'points' | 'flip'>('points');

  // Content banks are branded at render so the editable app name reaches every
  // summary, blurb, key idea and takeaway without mutating stored data.
  const BOOKS = useMemo(() => RAW_BOOKS.map(book => brandDeep(book)), [brand]);
  const today = useMemo(() => brandDeep(bookOfTheDay(hashStr(dayKey()))), [brand]);
  const finished = BOOKS.filter(b => state[b.id]?.status === 'done').length;
  const reading = BOOKS.filter(b => state[b.id]?.status === 'reading').length;

  const list = useMemo(() => BOOKS.filter(b => {
    if (tab === 'shelf' && !state[b.id]?.status) return false;
    if (cat !== 'All' && b.cat !== cat) return false;
    const hay = (b.title + ' ' + b.author + ' ' + b.blurb + ' ' + b.ideas.join(' ')).toLowerCase();
    return hay.includes(q.trim().toLowerCase());
  }), [tab, cat, q, state]);

  const patch = (id: string, p: Partial<BookState>) => setState(s => ({ ...s, [id]: { ...s[id], ...p } }));
  const setStatus = (b: Book, status: Status | undefined) => {
    const wasDone = state[b.id]?.status === 'done';
    patch(b.id, { status, doneAt: status === 'done' ? new Date().toISOString() : undefined });
    if (status === 'done' && !wasDone) { addXp(15, 'Finished a book'); toast('Book finished · +15 XP', { body: b.title }); }
  };
  const addCards = (b: Book) => {
    const now = new Date().toISOString();
    const fresh: SrsCard[] = b.ideas.map(idea => ({
      id: uid(), subject: 'BOOK', front: `${b.title}: key idea #${b.ideas.indexOf(idea) + 1}?`, back: idea,
      ease: 2.5, interval: 0, reps: 0, lapses: 0, due: now, created: now,
    }));
    setCards(cs => {
      const have = new Set(cs.map(c => c.front));
      return [...cs, ...fresh.filter(f => !have.has(f.front))];
    });
    toast('Added to Review', { body: `${b.ideas.length} key ideas from “${b.title}” are now flashcards.`, moduleId: 'review' });
  };
  const copy = async (b: Book) => {
    const ok = await copyText(`${b.title} — ${b.author} (${b.year})\n\n${b.summary}\n\nKey ideas:\n${b.ideas.map(i => '• ' + i).join('\n')}\n\nTry this: ${b.takeaway}`);
    toast(ok ? 'Summary copied' : 'Copy failed');
  };
  const openLibraryUrl = (b: Book) => `https://openlibrary.org/search?q=${encodeURIComponent(`${b.title} ${b.author}`)}`;

  return (
    <ModuleShell title="Book Summaries" sub={`${BOOKS.length} books · ${finished} finished · ${reading} reading`} onBack={onBack} icon={<BookOpen size={17} />}>
      <div className="bento mb-3 border-[color-mix(in_srgb,var(--warn)_30%,transparent)] p-3 text-[10px] leading-relaxed text-[var(--muted)]">
        Original short summaries written as study aids — not a replacement for the books themselves, and not advice. Where a book has well-known critics, the note says so. Finding or buying a copy needs a network connection.
      </div>

      <button onClick={() => setOpen(today)} className="bento bento-tile mb-3 flex w-full items-center gap-2.5 p-3 text-left" aria-label={`Open book of the day: ${today.title}`}>
        <div className="grad grid h-10 w-10 shrink-0 place-items-center rounded-xl text-white"><Sparkles size={16} /></div>
        <div className="min-w-0 flex-1">
          <p className="micro">Book of the day</p>
          <p className="truncate text-[12.5px] font-semibold">{today.title}</p>
          <p className="truncate text-[10px] text-[var(--muted)]">{today.blurb}</p>
        </div>
      </button>

      <Progress value={finished / BOOKS.length} className="mb-1" />
      <p className="mb-3 text-[9.5px] text-[var(--muted)]">{finished} of {BOOKS.length} finished — your own marking; {brand('NOVA does not track what you read automatically.')}</p>

      <Tabs tabs={[{ id: 'library' as const, label: `Library (${BOOKS.length})` }, { id: 'shelf' as const, label: `My shelf (${Object.values(state).filter(s => s.status).length})` }]} active={tab} onChange={setTab} />

      <div className="relative mb-2">
        <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search title, author or idea…" className="field pl-9" aria-label="Search books" />
      </div>
      <div className="no-scrollbar mb-3 flex gap-1.5 overflow-x-auto">
        {['All', ...BOOK_CATS].map(c => (
          <button key={c} onClick={() => setCat(c)} className={cn('min-h-9 shrink-0 rounded-lg border px-3 text-[10.5px] font-bold', cat === c ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}>{c}</button>
        ))}
      </div>

      {list.length === 0 ? (
        <Empty icon={<BookOpen size={18} />} title={tab === 'shelf' ? 'Your shelf is empty' : 'No matching books'} body={tab === 'shelf' ? 'Open any book and mark it Want to read, Reading or Finished.' : 'Try a different word or category.'} />
      ) : (
        <div className="space-y-1.5">
          {list.map(b => {
            const st = state[b.id]?.status;
            return (
              <button key={b.id} onClick={() => setOpen(b)} className="bento bento-tile flex w-full items-start gap-2.5 p-3 text-left" aria-label={`Open ${b.title}`}>
                <div className="min-w-0 flex-1">
                  <p className="text-[12.5px] font-semibold leading-snug">{b.title}</p>
                  <p className="truncate text-[9.5px] text-[var(--muted)]">{b.author} · {b.year}</p>
                  <p className="mt-1 line-clamp-2 text-[10.5px] leading-snug text-[var(--muted)]">{b.blurb}</p>
                  <div className="mt-1.5 flex flex-wrap gap-1"><Chip tone="accent">{b.cat}</Chip><Chip tone={LEVEL_TONE[b.level]}>{b.level}</Chip>{st && <Chip tone={st === 'done' ? 'ok' : 'info'}>{STATUS_LABEL[st]}</Chip>}</div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      <Modal open={!!open} onClose={() => { setOpen(null); setReaderMode('points'); }} title={open?.title ?? ''} wide>
        {open && (() => {
          const summaryPoints = open.summary.split(/(?<=[.!?])\s+/).map(s => s.trim()).filter(Boolean);
          const flipPages: BookFlipPage[] = [
            { title: 'Summary points', badge: open.cat, lines: summaryPoints.slice(0, 4), callout: open.blurb },
            { title: 'Key ideas', badge: open.level, lines: open.ideas.slice(0, 5) },
            { title: 'Try this week & fit', badge: 'Action', lines: [open.takeaway], callout: `Why it matters: ${open.fit}` },
          ];
          return (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-[10.5px] text-[var(--muted)]">{open.author} · {open.year}</p>
                  <div className="mt-1 flex flex-wrap gap-1"><Chip tone="accent">{open.cat}</Chip><Chip tone={LEVEL_TONE[open.level]}>{open.level}</Chip></div>
                </div>
                <div className="flex gap-1 rounded-xl border border-white/10 bg-white/[.03] p-0.5" role="group" aria-label="Book summary view mode">
                  <button type="button" onClick={() => setReaderMode('points')} className={cn('min-h-8 whitespace-nowrap rounded-lg px-2.5 text-[10.5px] font-bold transition', readerMode === 'points' ? 'grad text-white' : 'text-[var(--muted)]')}>
                    Points
                  </button>
                  <button type="button" onClick={() => setReaderMode('flip')} className={cn('min-h-8 whitespace-nowrap rounded-lg px-2.5 text-[10.5px] font-bold transition', readerMode === 'flip' ? 'grad text-white' : 'text-[var(--muted)]')}>
                    Book Flip
                  </button>
                </div>
              </div>

              {readerMode === 'flip' ? (
                <div className="mt-3">
                  <BookFlipDeck pages={flipPages} title={open.title} />
                </div>
              ) : (
                <>
                  {getSettings().experimental?.booksSummaryPoints !== false ? (
                    <Section title="Summary points" className="mt-3">
                      <ul className="list-disc space-y-1.5 pl-4 text-[12px] leading-relaxed">
                        {summaryPoints.map((pt, idx) => (
                          <li key={idx}>{pt}</li>
                        ))}
                      </ul>
                    </Section>
                  ) : (
                    <p className="mt-3 text-[12px] leading-relaxed">{open.summary}</p>
                  )}

                  <Section title="Key ideas" className="mt-3">
                    <ul className="list-disc space-y-1.5 pl-4 text-[11.5px] leading-relaxed">{open.ideas.map((i, k) => <li key={k}>{i}</li>)}</ul>
                  </Section>
                  <div className="bento mb-2 p-3"><p className="micro mb-1">Try this week</p><p className="text-[11.5px] leading-relaxed">{open.takeaway}</p></div>
                  <div className="bento mb-3 p-3"><p className="micro mb-1">Why it matters for you</p><p className="text-[11.5px] leading-relaxed">{open.fit}</p></div>
                </>
              )}

            <p className="micro mb-1.5">Reading status</p>
            <div className="mb-3 grid grid-cols-3 gap-1.5">
              {(['want', 'reading', 'done'] as Status[]).map(s => (
                <button key={s} onClick={() => setStatus(open, state[open.id]?.status === s ? undefined : s)} aria-pressed={state[open.id]?.status === s}
                  className={cn('min-h-10 rounded-lg border px-2 text-[10.5px] font-bold', state[open.id]?.status === s ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}>
                  {state[open.id]?.status === s && <Check size={11} className="mr-1 inline" />}{STATUS_LABEL[s]}
                </button>
              ))}
            </div>

            <p className="micro mb-1.5">My rating</p>
            <div className="mb-3 flex gap-1" role="radiogroup" aria-label="Rating">
              {[1, 2, 3, 4, 5].map(n => (
                <button key={n} role="radio" aria-checked={(state[open.id]?.rating ?? 0) >= n} aria-label={`${n} star${n > 1 ? 's' : ''}`}
                  onClick={() => patch(open.id, { rating: state[open.id]?.rating === n ? 0 : n })}
                  className={cn('grid h-9 w-9 place-items-center rounded-lg border text-[15px]', (state[open.id]?.rating ?? 0) >= n ? 'border-transparent text-[var(--warn)]' : 'border-white/10 text-[var(--muted)]')}>★</button>
              ))}
            </div>

            <label className="micro mb-1.5 block" htmlFor="book-note">My notes</label>
            <textarea id="book-note" value={state[open.id]?.note ?? ''} onChange={e => patch(open.id, { note: e.target.value })} placeholder="What stood out? What will you try?" rows={3} className="field mb-3" />

            <div className="grid grid-cols-2 gap-1.5">
              <Btn variant="grad" onClick={() => addCards(open)}><Layers size={13} /> Ideas → Review</Btn>
              <Btn onClick={() => copy(open)}>Copy summary</Btn>
            </div>
            <div className="mt-1.5 grid grid-cols-1 gap-1.5">
              <a href={openLibraryUrl(open)} target="_blank" rel="noopener noreferrer" className="bento bento-tile flex min-h-10 items-center justify-center gap-1.5 text-[11.5px] font-semibold text-[var(--accent-2)]">
                <ExternalLink size={13} /> Find it on Open Library (needs network)
              </a>
              {open.free && (
                <a href={open.free} target="_blank" rel="noopener noreferrer" className="bento bento-tile flex min-h-10 items-center justify-center gap-1.5 text-[11.5px] font-semibold text-[var(--accent-2)]">
                  <ExternalLink size={13} /> Free public-domain editions (Project Gutenberg)
                </a>
              )}
            </div>
          </div>
          );
        })()}
      </Modal>
    </ModuleShell>
  );
}
