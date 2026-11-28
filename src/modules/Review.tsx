import { Layers, Plus, Pencil, Trash2, BookDown, Eye, BarChart3, Upload, ArrowLeftRight } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { dueCards, GRADES, interleaveDueCards, isDue, previewInterval, retentionStats, schedule, type Grade, type SrsCard } from '@/lib/srs';
import { STARTER_DECK, SUBJECTS } from '@/data/subjects/study';
import { addXp } from '@/lib/xp';
import { download, toast, uid } from '@/lib/utils';
import { Btn, Chip, Empty, Modal, ModuleShell, Progress, Section, Tabs, useLocalState, type ModuleProps } from '@/components/ui';
import { MathText } from '@/components/MathText';

const newCard = (subject: string): SrsCard => ({
  id: uid(), subject, front: '', back: '', ease: 2.5, interval: 0, reps: 0, lapses: 0,
  due: new Date().toISOString(), created: new Date().toISOString(),
});

export default function Review({ onBack, target }: ModuleProps) {
  const [cards, setCards] = useLocalState<SrsCard[]>('nova_srs_cards', []);
  const [tab, setTab] = useState<'study' | 'browse' | 'stats'>('study');
  const [session, setSession] = useState<string[] | null>(null);
  const [sessionTotal, setSessionTotal] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [editing, setEditing] = useState<SrsCard | null>(null);
  const [confirmDel, setConfirmDel] = useState<string | null>(null);
  const [q, setQ] = useState('');
  const [interleaved, setInterleaved] = useState(true);
  const [reverseRecall, setReverseRecall] = useState(false);
  const due = useMemo(() => (interleaved ? interleaveDueCards(cards) : dueCards(cards)), [cards, interleaved]);
  const stats = useMemo(() => retentionStats(cards), [cards]);

  const loadStarter = () => {
    const existing = new Set(cards.map(c => c.front));
    const add = STARTER_DECK.filter(c => !existing.has(c.front)).map(c => ({ ...newCard(c.subject), front: c.front, back: c.back }));
    setCards([...cards, ...add]);
    toast(`${add.length} starter cards added`, { body: 'Physics, Math, CS, English, Pak Studies, Islamiat & Ethics.' });
  };
  useEffect(() => {
    if (target === 'add') setEditing(newCard('CS'));
    if (target === 'starter' && cards.length === 0) loadStarter();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);

  const startSession = () => { setSession(due.map(c => c.id)); setSessionTotal(due.length); setRevealed(false); };
  const current = session ? cards.find(c => c.id === session[0]) : null;

  const grade = (g: Grade) => {
    if (!current || !session) return;
    const updated = schedule(current, g);
    setCards(cards.map(c => c.id === current.id ? updated : c));
    addXp(g === 0 ? 1 : g === 1 ? 2 : 3, 'SRS review');
    setRevealed(false);
    const rest = session.slice(1);
    setSession(rest.length ? rest : null);
    if (!rest.length) { addXp(5, 'Review session complete'); toast('Session complete', { body: 'Every due card handled. Well done.' }); }
  };

  const saveCard = () => {
    if (!editing || !editing.front.trim() || !editing.back.trim()) return;
    const exists = cards.some(c => c.id === editing.id);
    setCards(exists ? cards.map(c => c.id === editing.id ? editing : c) : [...cards, editing]);
    setEditing(null);
  };

  // ---- active session ----
  if (session && current) {
    return (
      <ModuleShell title="Review session" sub={`${session.length} card${session.length > 1 ? 's' : ''} remaining`} onBack={() => setSession(null)} icon={<Layers size={17} />}>
        <Progress value={(sessionTotal - session.length) / Math.max(1, sessionTotal)} className="mb-3" />
        <div className="bento-hero mb-3 min-h-[180px] p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <Chip tone="accent">{current.subject}</Chip>
            {reverseRecall && <Chip tone="info">Reverse Recall (Back → Front)</Chip>}
          </div>
          <p className="text-[16px] font-semibold leading-snug"><MathText text={reverseRecall ? current.back : current.front} /></p>
          {revealed && (
            <div className="anim-fade mt-4 border-t border-white/10 pt-3">
              <p className="text-[13px] leading-relaxed text-[var(--ink)]"><MathText text={reverseRecall ? current.front : current.back} /></p>
            </div>
          )}
        </div>
        {!revealed ? (
          <Btn variant="grad" className="w-full" onClick={() => setRevealed(true)}><Eye size={14} /> Show answer</Btn>
        ) : (
          <div className="grid grid-cols-4 gap-1.5">
            {GRADES.map(g => (
              <button key={g.g} onClick={() => grade(g.g)} className="bento bento-tile flex min-h-[54px] flex-col items-center justify-center gap-0.5 py-2" style={{ borderColor: g.color }}>
                <span className="text-[11px] font-bold" style={{ color: g.color }}>{g.label}</span>
                <span className="text-[9px] text-[var(--muted)]">{previewInterval(current, g.g)}</span>
              </button>
            ))}
          </div>
        )}
        <p className="mt-3 text-center text-[9.5px] text-[var(--muted)]">SM-2 style scheduling · ease {current.ease.toFixed(2)} · {current.reps} successful reps</p>
      </ModuleShell>
    );
  }

  const filtered = cards.filter(c => (c.front + c.back + c.subject).toLowerCase().includes(q.toLowerCase()));
  const categories = [...new Set(cards.map(c => c.subject))];
  const bySubject = categories.map(subject => {
    const s = SUBJECTS.find(x => x.short === subject);
    const sub = cards.filter(c => c.subject === subject);
    const lapses = sub.reduce((a, c) => a + c.lapses, 0);
    const reps = sub.reduce((a, c) => a + c.reps + c.lapses, 0);
    return { s: subject, name: s?.name ?? subject, hue: s?.hue ?? 'var(--accent-2)', count: sub.length, miss: reps ? lapses / reps : 0 };
  }).filter(x => x.count > 0).sort((a, b) => b.miss - a.miss);

  return (
    <ModuleShell title="Review · SRS" sub={`${cards.length} cards · ${due.length} due now`} onBack={onBack} icon={<Layers size={17} />}>
      {cards.length === 0 ? (
        <Empty icon={<Layers size={20} />} title="Your deck is empty — honestly empty"
          body={`No fake cards here. Write your own, or load the ${STARTER_DECK.length}-card FBISE starter deck and start reviewing in seconds. Grow it anytime in src/data/study.ts.`}
          action={<div className="mt-1 flex gap-2"><Btn variant="grad" onClick={loadStarter}><BookDown size={13} /> Load {STARTER_DECK.length}-card starter</Btn><Btn onClick={() => setEditing(newCard('CS'))}><Plus size={13} /> Write one</Btn></div>} />
      ) : (
        <>
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-[10.5px] font-semibold text-[var(--accent-2)]">{due.length} due · {cards.length} total cards</span>
            <Btn small variant="grad" onClick={() => setEditing(newCard('CS'))} ariaLabel="Add card"><Plus size={13} /> New Card</Btn>
          </div>
          <Tabs tabs={[{ id: 'study', label: 'Study' }, { id: 'browse', label: `Browse (${cards.length})` }, { id: 'stats', label: 'Weak areas' }]} active={tab} onChange={setTab} />
          {tab === 'study' && (
            due.length ? (
              <div className="bento-hero p-5 text-center">
                <p className="grad-text text-[40px] font-bold leading-none tabular">{due.length}</p>
                <p className="mb-3 mt-1 text-[11px] text-[var(--muted)]">card{due.length > 1 ? 's' : ''} ready for review ({interleaved ? 'interleaved weak-first' : 'chronological'})</p>
                <div className="mb-3 flex flex-wrap justify-center gap-1.5">
                  <button type="button" onClick={() => setInterleaved(true)} className={`rounded-lg border px-2.5 py-1 text-[9.5px] font-bold ${interleaved ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]'}`}>Interleaved Weak-First</button>
                  <button type="button" onClick={() => setInterleaved(false)} className={`rounded-lg border px-2.5 py-1 text-[9.5px] font-bold ${!interleaved ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]'}`}>Chronological</button>
                  <button type="button" onClick={() => setReverseRecall(r => !r)} className={`flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[9.5px] font-bold ${reverseRecall ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]'}`}><ArrowLeftRight size={10} /> {reverseRecall ? 'Back → Front' : 'Front → Back'}</button>
                </div>
                <Btn variant="grad" onClick={startSession}>Start session</Btn>
              </div>
            ) : (
              <Empty title="All caught up" body={`Next card due ${[...cards].sort((a, b) => a.due.localeCompare(b.due))[0] ? new Date([...cards].sort((a, b) => a.due.localeCompare(b.due))[0].due).toLocaleString() : '—'}. Adding cards you keep forgetting is the fastest win.`}
                action={<Btn onClick={() => setEditing(newCard('CS'))}><Plus size={13} /> Add another card</Btn>} />
            )
          )}
          {tab === 'browse' && (
            <>
              <div className="mb-2 flex gap-1.5">
                <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search cards…" aria-label="Search cards" className="field flex-1" />
                <Btn small onClick={() => {
                  const csv = cards.map(c => `[${c.subject}] Q: ${c.front.replace(/\n/g, ' ')} | A: ${c.back.replace(/\n/g, ' ')}`).join('\n');
                  download(`nova-flashcards-${new Date().toISOString().slice(0, 10)}.txt`, csv);
                  toast(`Exported ${cards.length} cards`);
                }}><Upload size={12} /> Export</Btn>
              </div>
              <div className="space-y-1.5">
                {filtered.map(c => (
                  <div key={c.id} className="bento bento-row">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12px] font-semibold">{c.front}</p>
                      <p className="text-[9px] text-[var(--muted)]">{c.subject} · due {new Date(c.due).toLocaleDateString()} {isDue(c) ? '· now' : ''} · ease {c.ease.toFixed(1)}</p>
                    </div>
                    <button onClick={() => setEditing(c)} aria-label="Edit card" className="grid h-10 w-9 place-items-center text-[var(--muted)]"><Pencil size={14} /></button>
                    <button onClick={() => { if (confirmDel === c.id) { setCards(cards.filter(x => x.id !== c.id)); setConfirmDel(null); } else { setConfirmDel(c.id); setTimeout(() => setConfirmDel(d => d === c.id ? null : d), 2500); } }}
                      aria-label="Delete card" className={confirmDel === c.id ? 'grid h-10 w-14 place-items-center text-[9px] font-bold text-[var(--bad)]' : 'grid h-10 w-9 place-items-center text-[var(--muted)]'}>
                      {confirmDel === c.id ? 'Sure?' : <Trash2 size={14} />}
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
          {tab === 'stats' && (
            <>
              <div className="mb-3 grid grid-cols-3 gap-2">
                <div className="bento bento-stat text-center"><p className="micro">Mature ≥21d</p><p className="text-[16px] font-bold text-[var(--ok)] tabular">{stats.mature}</p></div>
                <div className="bento bento-stat text-center"><p className="micro">Learning</p><p className="text-[16px] font-bold text-[var(--accent-2)] tabular">{stats.learning}</p></div>
                <div className="bento bento-stat text-center"><p className="micro">Avg Ease</p><p className="text-[16px] font-bold tabular">{stats.avgEase.toFixed(2)}</p></div>
              </div>
              <Section title="Miss rate by subject">
              {bySubject.length === 0 && <Empty icon={<BarChart3 size={18} />} title="No review history yet" body="Weak areas appear here after you grade a few cards." />}
              <div className="space-y-2">
                {bySubject.map(x => (
                  <div key={x.s} className="bento p-3">
                    <div className="mb-1 flex justify-between text-[11px]"><span className="font-semibold">{x.name}</span><span className="text-[var(--muted)] tabular">{Math.round(x.miss * 100)}% missed · {x.count} cards</span></div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-white/[.06]"><div className="h-full rounded-full" style={{ width: `${Math.max(3, x.miss * 100)}%`, background: x.hue }} /></div>
                  </div>
                ))}
              </div>
            </Section>
            </>
          )}
        </>
      )}

      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing && cards.some(c => c.id === editing.id) ? 'Edit card' : 'New card'}>
        {editing && (
          <>
            <label className="micro mb-1 block">Subject</label>
            <select value={editing.subject} onChange={e => setEditing({ ...editing, subject: e.target.value })} className="field mb-3" aria-label="Card subject">
              {SUBJECTS.map(s => <option key={s.id} value={s.short}>{s.name}</option>)}
              <option value="General">General</option>
            </select>
            <label className="micro mb-1 block">Front (question)</label>
            <textarea value={editing.front} onChange={e => setEditing({ ...editing, front: e.target.value })} rows={2} className="field mb-3" aria-label="Card front" />
            <label className="micro mb-1 block">Back (answer)</label>
            <textarea value={editing.back} onChange={e => setEditing({ ...editing, back: e.target.value })} rows={3} className="field mb-4" aria-label="Card back" />
            <Btn variant="grad" className="w-full" disabled={!editing.front.trim() || !editing.back.trim()} onClick={saveCard}>Save card</Btn>
          </>
        )}
      </Modal>
    </ModuleShell>
  );
}
