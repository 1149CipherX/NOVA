import { Pin, Plus, StickyNote, Trash2, Upload } from 'lucide-react';
import { useEffect, useState } from 'react';
import { download, timeAgo, toast, uid } from '@/lib/utils';
import { Btn, Empty, Modal, ModuleShell, useLocalState, type ModuleProps } from '@/components/ui';
import { cn } from '@/utils/cn';

interface Sticky { id: string; kind: 'note' | 'todo'; text: string; color: number; items: { t: string; done: boolean }[]; at: string; pinned?: boolean }
const STICKY_COLORS = ['#f59e0b', '#f472b6', '#34d399', '#38bdf8', '#a78bfa', '#94a3b8'];

/** Offline sticky notes and colour-coded checklists module. */
export function StickyNotes({ onBack, target }: ModuleProps) {
  const [notes, setNotes] = useLocalState<Sticky[]>('nova_stickies', []);
  const [editing, setEditing] = useState<Sticky | null>(null);
  const [newItem, setNewItem] = useState('');
  const [confirmDel, setConfirmDel] = useState<string | null>(null);
  const [q, setQ] = useState('');
  const needle = q.trim().toLowerCase();
  const visible = [...notes].filter(n => !needle || (n.text + ' ' + n.items.map(i => i.t).join(' ')).toLowerCase().includes(needle)).sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned));
  const blank = (kind: 'note' | 'todo'): Sticky => ({ id: uid(), kind, text: '', color: Math.floor(Math.random() * 6), items: [], at: new Date().toISOString() });
  useEffect(() => {
    if (target === 'new') setEditing(blank('note'));
    else if (target?.startsWith('search-note:')) {
      const id = target.slice('search-note:'.length);
      const match = notes.find(note => note.id === id);
      if (match) setEditing(match);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);
  const save = () => {
    if (!editing) return;
    if (!editing.text.trim() && editing.items.length === 0) { setEditing(null); return; }
    const exists = notes.some(n => n.id === editing.id);
    setNotes(exists ? notes.map(n => n.id === editing.id ? editing : n) : [editing, ...notes]);
    setEditing(null);
  };
  return (
    <ModuleShell title="Sticky Notes" sub={`${notes.length} notes on this device`} onBack={onBack} icon={<StickyNote size={17} />}>
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <span className="text-[10px] font-semibold text-[var(--muted)]">Pinned ideas &amp; checklists</span>
        <div className="flex gap-1.5">
          <Btn small onClick={() => setEditing(blank('todo'))}>+ List</Btn>
          <Btn small variant="grad" onClick={() => setEditing(blank('note'))}><Plus size={12} /> Note</Btn>
        </div>
      </div>
      {notes.length === 0 ? (
        <Empty icon={<StickyNote size={20} />} title="Nothing stuck yet" body="Quick thoughts, formulas, TODO lists — colour-coded and instantly saved."
          action={<Btn variant="grad" onClick={() => setEditing(blank('note'))}><Plus size={13} /> First note</Btn>} />
      ) : (
        <>
          <div className="mb-2 flex gap-1.5">
            <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search notes…" className="field flex-1" aria-label="Search notes" />
            <Btn small onClick={() => {
              const txt = notes.map(n => `[${n.pinned ? 'PIN · ' : ''}${n.kind.toUpperCase()}] ${n.at.slice(0, 10)}\n${n.kind === 'note' ? n.text : n.items.map(i => `${i.done ? '[x]' : '[ ]'} ${i.t}`).join('\n')}`).join('\n\n---\n\n');
              download(`nova-sticky-notes-${new Date().toISOString().slice(0, 10)}.txt`, txt);
              toast('Sticky notes exported (.txt)');
            }}><Upload size={12} /> .txt</Btn>
          </div>
          {visible.length === 0 && <p className="micro py-6 text-center">No notes match “{q}”.</p>}
          <div className="grid grid-cols-2 gap-2">
            {visible.map(n => (
              <div key={n.id} className="bento relative flex min-h-[110px] flex-col p-3" style={{ borderColor: STICKY_COLORS[n.color] + '55', background: `color-mix(in srgb, ${STICKY_COLORS[n.color]} 9%, rgba(255,255,255,.02))` }}>
                <button onClick={() => setEditing(n)} className="flex-1 text-left" aria-label="Edit note">
                  {n.kind === 'note' ? <p className="line-clamp-5 whitespace-pre-wrap text-[11px] leading-snug">{n.text || '(empty)'}</p> : (
                    <div className="space-y-1">
                      {n.items.slice(0, 5).map((it, i) => (
                        <p key={i} className={cn('flex items-start gap-1 text-[10.5px] leading-tight', it.done && 'line-through opacity-50')}>
                          <span style={{ color: STICKY_COLORS[n.color] }}>{it.done ? '☑' : '☐'}</span>{it.t}
                        </p>
                      ))}
                      {n.items.length > 5 && <p className="text-[9px] text-[var(--muted)]">+{n.items.length - 5} more</p>}
                    </div>
                  )}
                </button>
                <div className="mt-1.5 flex items-center justify-between">
                  <span className="flex items-center gap-1 text-[8px] text-[var(--muted)]">
                    <button onClick={() => setNotes(notes.map(x => x.id === n.id ? { ...x, pinned: !x.pinned } : x))} aria-label={n.pinned ? 'Unpin note' : 'Pin note'} aria-pressed={!!n.pinned} className={cn('grid h-8 w-8 place-items-center', n.pinned ? 'text-[var(--accent-2)]' : 'text-[var(--muted)]')}><Pin size={12} /></button>
                    {timeAgo(n.at)}
                  </span>
                  <button onClick={() => { if (confirmDel === n.id) { setNotes(notes.filter(x => x.id !== n.id)); setConfirmDel(null); } else { setConfirmDel(n.id); setTimeout(() => setConfirmDel(d => d === n.id ? null : d), 2200); } }}
                    aria-label="Delete note" className={cn('grid h-8 place-items-center text-[var(--muted)]', confirmDel === n.id ? 'w-12 text-[9px] font-bold text-[var(--bad)]' : 'w-8')}>
                    {confirmDel === n.id ? 'Sure?' : <Trash2 size={12} />}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
      <Modal open={!!editing} onClose={save} title={editing?.kind === 'todo' ? 'Checklist' : 'Sticky note'}>
        {editing && (
          <>
            <div className="mb-3 flex gap-1.5">
              {STICKY_COLORS.map((c, i) => (
                <button key={c} onClick={() => setEditing({ ...editing, color: i })} aria-label={`Colour ${i + 1}`}
                  className={cn('h-9 w-9 rounded-lg border-2', editing.color === i ? 'border-white' : 'border-transparent')} style={{ background: c + '99' }} />
              ))}
            </div>
            {editing.kind === 'note' ? (
              <textarea autoFocus value={editing.text} onChange={e => setEditing({ ...editing, text: e.target.value })} rows={6} className="field mb-3" placeholder="Write it down before it flies away…" aria-label="Note text" />
            ) : (
              <>
                <div className="mb-2 space-y-1.5">
                  {editing.items.map((it, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <button role="switch" aria-checked={it.done} aria-label={`Toggle ${it.t}`} onClick={() => setEditing({ ...editing, items: editing.items.map((x, j) => j === i ? { ...x, done: !x.done } : x) })}
                        className={cn('grid h-9 w-9 shrink-0 place-items-center rounded-lg border text-[13px]', it.done ? 'border-[var(--ok)] text-[var(--ok)]' : 'border-white/15 text-[var(--muted)]')}>{it.done ? '✓' : ''}</button>
                      <span className={cn('flex-1 text-[12px]', it.done && 'line-through opacity-50')}>{it.t}</span>
                      <button onClick={() => setEditing({ ...editing, items: editing.items.filter((_, j) => j !== i) })} aria-label="Remove item" className="grid h-9 w-8 place-items-center text-[var(--muted)]"><Trash2 size={12} /></button>
                    </div>
                  ))}
                </div>
                <form onSubmit={e => { e.preventDefault(); if (newItem.trim()) { setEditing({ ...editing, items: [...editing.items, { t: newItem.trim(), done: false }] }); setNewItem(''); } }} className="mb-3 flex gap-2">
                  <input value={newItem} onChange={e => setNewItem(e.target.value)} className="field flex-1" placeholder="Add item…" aria-label="New checklist item" />
                  <Btn small variant="soft" onClick={() => { if (newItem.trim()) { setEditing({ ...editing, items: [...editing.items, { t: newItem.trim(), done: false }] }); setNewItem(''); } }}><Plus size={12} /></Btn>
                </form>
              </>
            )}
            <Btn variant="grad" className="w-full" onClick={save}>Save</Btn>
          </>
        )}
      </Modal>
    </ModuleShell>
  );
}
