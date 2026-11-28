import { useMemo, useState } from 'react';
import { Copy, NotebookPen } from 'lucide-react';
import { Btn, Chip, Modal, ModuleShell, Section, Tabs, type ModuleProps } from '@/components/ui';
import { LINKING_WORDS, TEMPLATES, type WTemplate } from '@/data/knowledge/writing';
import { cn, copyText, toast } from '@/lib/utils';

const STOP = new Set('the a an and or but to of in on at for with is are was were be been it this that as by from i you he she they we my your his her their our not no so if then than too very can will would should could have has had do does did'.split(' '));

export function WritingLab({ onBack }: ModuleProps) {
  const [tab, setTab] = useState<'templates' | 'checker'>('templates');
  const [kind, setKind] = useState<'All' | WTemplate['kind']>('All');
  const [open, setOpen] = useState<WTemplate | null>(null);
  const [vals, setVals] = useState<Record<string, string>>({});
  const [text, setText] = useState('');
  const kinds = ['All', ...new Set(TEMPLATES.map(t => t.kind))] as ('All' | WTemplate['kind'])[];
  const list = TEMPLATES.filter(t => kind === 'All' || t.kind === kind);

  const stats = useMemo(() => {
    const words = text.trim() ? text.trim().split(/\s+/) : [];
    const sentences = text.split(/[.!?]+(?:\s|$)/).map(s => s.trim()).filter(Boolean);
    const longest = sentences.reduce((a, s) => (s.split(/\s+/).length > a.split(/\s+/).length ? s : a), '');
    const freq: Record<string, number> = {};
    words.map(w => w.toLowerCase().replace(/[^a-z']/g, '')).filter(w => w.length > 3 && !STOP.has(w)).forEach(w => { freq[w] = (freq[w] ?? 0) + 1; });
    const repeated = Object.entries(freq).filter(([, n]) => n >= 3).sort((a, b) => b[1] - a[1]).slice(0, 6);
    const passive = (text.match(/\b(is|are|was|were|been|being|be)\s+\w+(ed|en)\b/gi) ?? []).length;
    const avg = sentences.length ? words.length / sentences.length : 0;
    return { words: words.length, chars: text.length, sentences: sentences.length, avg, longest, repeated, passive, mins: words.length / 200 };
  }, [text]);

  const draft = open?.draft ? open.draft(vals) : '';
  const copy = async (s: string) => toast((await copyText(s)) ? 'Copied' : 'Copy failed');

  return (
    <ModuleShell title="Writing Lab" sub="English formats · drafts · writing checker" onBack={onBack} icon={<NotebookPen size={17} />}>
      <Tabs tabs={[{ id: 'templates' as const, label: 'Formats' }, { id: 'checker' as const, label: 'Checker' }]} active={tab} onChange={setTab} />
      {tab === 'templates' ? (
        <>
          <div className="no-scrollbar mb-3 flex gap-1.5 overflow-x-auto">
            {kinds.map(k => <button key={k} onClick={() => setKind(k)} className={cn('min-h-9 shrink-0 rounded-lg border px-3 text-[10.5px] font-bold', kind === k ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}>{k}</button>)}
          </div>
          <div className="space-y-1.5">
            {list.map(t => (
              <button key={t.id} onClick={() => { setOpen(t); setVals({}); }} className="bento bento-tile w-full p-3 text-left" aria-label={`Open ${t.name}`}>
                <div className="flex items-center justify-between gap-2"><p className="text-[12.5px] font-semibold">{t.name}</p><div className="flex gap-1">{t.draft && <Chip tone="ok">Draft</Chip>}<Chip tone="accent">{t.kind}</Chip></div></div>
                <p className="mt-0.5 text-[10.5px] text-[var(--muted)]">{t.purpose}</p>
              </button>
            ))}
          </div>
          <Section title="Linking words" className="mt-4">
            <div className="space-y-2">
              {LINKING_WORDS.map(g => (
                <div key={g.group} className="bento p-3"><p className="micro mb-1">{g.group}</p><p className="text-[11.5px] leading-relaxed">{g.words.join(' · ')}</p></div>
              ))}
            </div>
          </Section>
        </>
      ) : (
        <>
          <textarea value={text} onChange={e => setText(e.target.value)} rows={8} placeholder="Paste or type your paragraph or essay here. Nothing leaves your device." className="field mb-2" aria-label="Your writing" />
          <div className="mb-3 grid grid-cols-4 gap-1.5 text-center">
            {[['Words', stats.words], ['Sentences', stats.sentences], ['Avg len', stats.avg.toFixed(1)], ['Read min', stats.mins.toFixed(1)]].map(([l, v]) => (
              <div key={l as string} className="bento p-2"><p className="grad-text text-[15px] font-bold">{v}</p><p className="text-[8.5px] uppercase tracking-wider text-[var(--muted)]">{l}</p></div>
            ))}
          </div>
          {stats.words > 0 && (
            <div className="space-y-2">
              <div className="bento p-3 text-[11px] leading-relaxed">
                <p className="micro mb-1">Quick feedback</p>
                <ul className="list-disc space-y-1 pl-4">
                  {stats.avg > 25 && <li>Your sentences average {stats.avg.toFixed(0)} words — try splitting some long ones.</li>}
                  {stats.avg > 0 && stats.avg <= 25 && <li>Sentence length looks comfortable ({stats.avg.toFixed(0)} words on average).</li>}
                  {stats.passive >= 3 && <li>Possible passive voice in {stats.passive} places — check whether active voice reads more clearly.</li>}
                  {stats.repeated.length > 0 && <li>Repeated words: {stats.repeated.map(([w, n]) => `${w} (${n})`).join(', ')} — consider synonyms.</li>}
                  {stats.words < 120 && <li>Many essay questions expect 250–400 words; you are at {stats.words}.</li>}
                </ul>
                <p className="mt-2 text-[9px] text-[var(--muted)]">This is a simple counter and pattern check, not a grammar corrector. Always proofread yourself.</p>
              </div>
              {stats.longest && stats.avg > 0 && <div className="bento p-3"><p className="micro mb-1">Longest sentence ({stats.longest.split(/\s+/).length} words)</p><p className="text-[11px] italic leading-relaxed text-[var(--muted)]">{stats.longest}</p></div>}
            </div>
          )}
        </>
      )}

      <Modal open={!!open} onClose={() => setOpen(null)} title={open?.name ?? ''} wide>
        {open && (
          <div>
            <p className="text-[11px] text-[var(--muted)]">{open.purpose}</p>
            <Section title="Steps" className="mt-3"><ol className="list-decimal space-y-1.5 pl-4 text-[11.5px] leading-relaxed">{open.steps.map((s, i) => <li key={i}>{s}</li>)}</ol></Section>
            <Section title="Useful phrases"><ul className="list-disc space-y-1 pl-4 text-[11.5px]">{open.phrases.map((s, i) => <li key={i}>{s}</li>)}</ul></Section>
            <Section title="Checklist"><ul className="space-y-1 text-[11.5px]">{open.checklist.map((s, i) => <li key={i}>☐ {s}</li>)}</ul></Section>
            <Section title="Common mistakes"><ul className="list-disc space-y-1 pl-4 text-[11.5px]">{open.mistakes.map((s, i) => <li key={i}>{s}</li>)}</ul></Section>
            {open.fields && open.draft && (
              <Section title="Fill-in draft">
                <div className="space-y-2">
                  {open.fields.map(f => (
                    <div key={f.k}><label className="micro mb-1 block" htmlFor={`wf-${f.k}`}>{f.label}</label><input id={`wf-${f.k}`} className="field" placeholder={f.ph} value={vals[f.k] ?? ''} onChange={e => setVals(v => ({ ...v, [f.k]: e.target.value }))} /></div>
                  ))}
                </div>
                <pre className="bento mt-3 whitespace-pre-wrap p-3 text-[11px] leading-relaxed">{draft}</pre>
                <Btn className="mt-2 w-full" variant="grad" onClick={() => copy(draft)}><Copy size={13} /> Copy draft</Btn>
                <p className="mt-1 text-[9px] text-[var(--muted)]">Adjust the layout to your teacher’s or board’s preferred format.</p>
              </Section>
            )}
          </div>
        )}
      </Modal>
    </ModuleShell>
  );
}
