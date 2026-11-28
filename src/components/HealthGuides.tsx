import { useState } from 'react';
import { Accordion, Chip, Section } from '@/components/ui';
import { BEGINNER_PLAN, HEALTH_GUIDES, HEALTH_MYTHS, type HealthCategory } from '@/data/expansions/contentPack4';

const CATS: ('All' | HealthCategory)[] = ['All', 'Sleep', 'Body', 'Food & Water', 'Mind', 'Safety'];

/** Read-only health education. Stores nothing; general information, not medical advice. */
export function HealthGuides() {
  const [cat, setCat] = useState<'All' | HealthCategory>('All');
  const [q, setQ] = useState('');
  const [shown, setShown] = useState<Record<number, boolean>>({});
  const needle = q.trim().toLowerCase();
  const list = HEALTH_GUIDES.filter(g => (cat === 'All' || g.cat === cat) && (!needle || `${g.title} ${g.summary} ${g.points.join(' ')}`.toLowerCase().includes(needle)));
  return <>
    <p className="mb-2 rounded-xl bg-black/10 p-2 text-[9.5px] leading-relaxed text-[var(--muted)]">General health education only, not medical advice. For symptoms, conditions or medicines, talk to a doctor or pharmacist. In an emergency, contact local emergency services.</p>
    <input className="field mb-2 w-full" value={q} onChange={e => setQ(e.target.value)} placeholder="Search guides (e.g. eyes, heat, sleep)" aria-label="Search health guides" />
    <div className="mb-3 flex gap-1 overflow-x-auto pb-1">{CATS.map(c => <button key={c} onClick={() => setCat(c)} aria-pressed={cat === c} className={`min-h-9 shrink-0 rounded-xl px-3 text-[10px] font-semibold ${cat === c ? 'grad text-white' : 'bento bento-tile text-[var(--muted)]'}`}>{c}</button>)}</div>
    {list.map(g => <Accordion key={g.id} title={`${g.title}`}>
      <div className="mb-2 flex items-center gap-2"><Chip tone="accent">{g.cat}</Chip><span className="text-[10px] text-[var(--muted)]">{g.summary}</span></div>
      <ul className="space-y-1.5">{g.points.map((x, i) => <li key={i} className="text-[11.5px] leading-relaxed">• {x}</li>)}</ul>
      {g.seeDoctor && <p className="mt-2 rounded-lg border border-[var(--warn)]/40 p-2 text-[10.5px] leading-relaxed"><b>When to get help: </b>{g.seeDoctor}</p>}
    </Accordion>)}
    {!list.length && <p className="py-6 text-center text-[11px] text-[var(--muted)]">No guides match. Try a different word or category.</p>}
    <Section title="MYTH OR FACT?">
      {HEALTH_MYTHS.map((m, i) => <button key={i} onClick={() => setShown(s => ({ ...s, [i]: !s[i] }))} aria-expanded={!!shown[i]} className="bento mb-2 block w-full p-3 text-left">
        <p className="text-[11.5px] font-semibold text-[var(--bad)]">✗ “{m.myth}”</p>
        {shown[i] ? <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--ok)]">✓ {m.fact}</p> : <p className="mt-1.5 text-[9px] text-[var(--muted)]">Tap to reveal the facts</p>}
      </button>)}
    </Section>
    <Section title="4-WEEK BEGINNER BODYWEIGHT PLAN">
      <p className="mb-2 text-[10px] leading-relaxed text-[var(--muted)]">Three sessions a week on non-consecutive days. Move at a pace that feels comfortable. Stop if you feel dizzy, faint or have chest pain or sharp pain, and check with a doctor first if you have a medical condition.</p>
      {BEGINNER_PLAN.map(w => <Accordion key={w.week} title={`Week ${w.week} · ${w.focus}`}>
        <ul className="space-y-1.5">{w.sessions.map((x, i) => <li key={i} className="text-[11.5px] leading-relaxed">• {x}</li>)}</ul>
        <p className="mt-2 text-[10px] italic text-[var(--muted)]">{w.note}</p>
      </Accordion>)}
    </Section>
  </>;
}
