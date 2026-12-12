import { Cpu, Play, RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { SUBJECTS } from '@/data/subjects/study';
import { ICS_CHAPTERS, PYTHON_EXAMPLE, SQL_EXAMPLES } from '@/data/subjects/learn';
import { CS_FLOWCHART_MASTER } from '@/data/subjects/moreStudySystems';
import { runPython } from '@/lib/python';
import { runSql, type SqlResult } from '@/lib/sql';
import { haptic } from '@/lib/utils';
import { Accordion, Btn, McqBank, ModuleShell, Section, Slider, Tabs, type ModuleProps } from '@/components/ui';

export function PyEditor({ initial, compact }: { initial?: string; compact?: boolean }) {
  const [code, setCode] = useState(initial ?? PYTHON_EXAMPLE);
  const [liveInputs, setLiveInputs] = useState<string[]>([]);
  const [promptVal, setPromptVal] = useState('');
  const [out, setOut] = useState<{ lines: string[]; error: string | null; waiting?: { prompt: string; index: number } } | null>(null);
  const execute = (inputs: string[]) => {
    const r = runPython(code, { inputs, interactive: true });
    setOut({ lines: r.output, error: r.error, waiting: r.waitingInput });
    haptic(10);
  };
  const run = () => { setLiveInputs([]); setPromptVal(''); execute([]); };
  const submitInput = () => {
    if (!out?.waiting) return;
    const next = [...liveInputs, promptVal];
    setLiveInputs(next);
    setPromptVal('');
    execute(next);
  };
  return (
    <div>
      <textarea value={code} onChange={e => setCode(e.target.value)} rows={compact ? 6 : 9} spellCheck={false}
        className="field mb-2 font-mono text-[11.5px] leading-relaxed" aria-label="Python code editor" />
      <div className="mb-2 flex gap-2">
        <Btn variant="grad" small onClick={run}><Play size={12} /> Run</Btn>
        <Btn small onClick={() => { setCode(PYTHON_EXAMPLE); setOut(null); setLiveInputs([]); }}><RotateCcw size={12} /> Example</Btn>
      </div>
      {out && (
        <div className="bento anim-fade p-3 font-mono text-[11px] leading-relaxed">
          {out.lines.map((l, i) => <div key={i} className="whitespace-pre-wrap">{l}</div>)}
          {out.waiting && (
            <form className="mt-2 flex items-center gap-1.5 border-t border-white/10 pt-2" onSubmit={e => { e.preventDefault(); submitInput(); }}>
              <span className="shrink-0 text-[var(--accent-2)]">{out.waiting.prompt || '>'}</span>
              <input autoFocus value={promptVal} onChange={e => setPromptVal(e.target.value)} placeholder="Enter input…" aria-label={out.waiting.prompt || 'Python input'} className="field min-w-0 flex-1 py-1 font-mono text-[11px]" />
              <Btn type="submit" small variant="grad">Send</Btn>
            </form>
          )}
          {out.error && <div className="mt-1 text-[var(--bad)]">✗ {out.error}</div>}
          {!out.error && !out.waiting && <div className="mt-1 text-[var(--ok)]">✓ finished ({out.lines.length} line{out.lines.length === 1 ? '' : 's'})</div>}
        </div>
      )}
      <p className="mt-2 text-[9px] leading-relaxed text-[var(--muted)]">Safe offline interpreter: input(), def, while/break/continue, lists/dicts/tuples, slicing, f-strings, math/random, range &amp; if/elif/else.</p>
    </div>
  );
}

export function StudyHub({ onBack, target }: ModuleProps) {
  const [tab, setTab] = useState<'chapters' | 'sql' | 'logic' | 'bases' | 'python' | 'fib'>(
    target === 'sql' ? 'sql' : target === 'python' ? 'python' : 'chapters');
  return (
    <ModuleShell title="Study Hub" sub="ICS chapters · SQL · logic · Python · Fibonacci" onBack={onBack} icon={<Cpu size={17} />}>
      <Tabs tabs={[{ id: 'chapters', label: 'ICS' }, { id: 'sql', label: 'SQL' }, { id: 'logic', label: 'Logic' }, { id: 'bases', label: 'Bases' }, { id: 'python', label: 'Python' }, { id: 'fib', label: 'Fibonacci' }]} active={tab} onChange={setTab} />
      {tab === 'chapters' && (
        <>
          <Accordion title={<span><span className="mr-1.5 text-[var(--accent-2)]">Flowcharts</span>Shape Story (Terminal ≠ Connector) &amp; Big-5</span>}>
            <div className="space-y-2 text-[10.5px]">
              <p className="text-[10px] text-[var(--muted)]">Plan via <b>IPO Recipe</b> (Input → Process → Output) &amp; trace a small <b>Dry Run</b> before drawing symbols.</p>
              <div className="space-y-1">
                {CS_FLOWCHART_MASTER.symbols.map(sym => (
                  <div key={sym.name} className="rounded bg-white/[.03] px-2 py-1">
                    <b className="text-[var(--accent-2)]">{sym.name} ({sym.shape}):</b> {sym.story}
                  </div>
                ))}
              </div>
              <div className="space-y-1 border-t border-white/10 pt-2">
                {CS_FLOWCHART_MASTER.bigFive.map(b => (
                  <div key={b.name} className="rounded bg-white/[.03] px-2 py-1">
                    <b className="text-[var(--ok)]">{b.name}:</b> {b.logic}
                  </div>
                ))}
              </div>
            </div>
          </Accordion>
          {ICS_CHAPTERS.map((c, i) => (
            <Accordion key={c.title} title={<span><span className="mr-1.5 text-[var(--accent-2)]">Ch {i + 1}</span>{c.title}</span>} defaultOpen={i === 0}>
              <ul className="space-y-1.5">{c.notes.map((n, j) => <li key={j} className="text-[11.5px] leading-relaxed">• {n}</li>)}</ul>
            </Accordion>
          ))}
          <Section title="Chapter MCQs"><McqBank questions={SUBJECTS[0].mcqs} xpSource="ICS MCQ" label="Computer Science" /></Section>
        </>
      )}
      {tab === 'sql' && <SqlLab />}
      {tab === 'logic' && <LogicLab />}
      {tab === 'bases' && <BaseLab />}
      {tab === 'python' && <PyEditor />}
      {tab === 'fib' && <FibLab />}
    </ModuleShell>
  );
}

function SqlLab() {
  const [q, setQ] = useState(SQL_EXAMPLES[0]);
  const [res, setRes] = useState<SqlResult | null>(null);
  return (
    <div>
      <textarea value={q} onChange={e => setQ(e.target.value)} rows={3} spellCheck={false} className="field mb-2 font-mono text-[11.5px]" aria-label="SQL query" />
      <div className="mb-2 flex flex-wrap gap-1.5">
        <Btn variant="grad" small onClick={() => setRes(runSql(q))}><Play size={12} /> Run</Btn>
        {SQL_EXAMPLES.slice(1).map((ex, i) => <Btn key={i} small onClick={() => { setQ(ex); setRes(runSql(ex)); }}>Ex {i + 2}</Btn>)}
      </div>
      {res && (res.error ? <div className="bento anim-fade p-3 text-[11px] text-[var(--bad)]">✗ {res.error}</div> : (
        <div className="bento anim-fade overflow-x-auto">
          <table className="w-full text-left text-[10.5px]">
            <thead><tr className="border-b border-white/10">{res.cols.map(c => <th key={c} className="px-2.5 py-2 font-bold uppercase tracking-wider text-[var(--accent-2)]">{c}</th>)}</tr></thead>
            <tbody>{res.rows.map((r, i) => <tr key={i} className="border-b border-white/[.04]">{r.map((v, j) => <td key={j} className="px-2.5 py-1.5 tabular">{String(v)}</td>)}</tr>)}</tbody>
          </table>
          {res.note && <p className="px-2.5 py-1.5 text-[9px] text-[var(--muted)]">{res.note}</p>}
        </div>
      ))}
      <p className="mt-2 text-[9px] text-[var(--muted)]">SELECT-only parser against a 12-row fake students table. WHERE supports =, !=, &gt;, &lt;, LIKE, AND/OR; plus ORDER BY and LIMIT.</p>
    </div>
  );
}

function LogicLab() {
  const [gate, setGate] = useState('XOR');
  const [a, setA] = useState(1); const [b, setB] = useState(0);
  const calc = (g: string, x: number, y: number): number => {
    switch (g) { case 'AND': return x & y; case 'OR': return x | y; case 'XOR': return x ^ y; case 'NAND': return 1 - (x & y); case 'NOR': return 1 - (x | y); case 'XNOR': return 1 - (x ^ y); case 'NOT A': return 1 - x; default: return 0; }
  };
  const out = calc(gate, a, b);
  return (
    <div>
      <div className="no-scrollbar mb-3 flex gap-1.5 overflow-x-auto">
        {['AND', 'OR', 'XOR', 'NAND', 'NOR', 'XNOR', 'NOT A'].map(g => (
          <button key={g} onClick={() => setGate(g)} className={`min-h-9 shrink-0 rounded-lg border px-3 text-[11px] font-bold ${gate === g ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]'}`}>{g}</button>
        ))}
      </div>
      <div className="bento-hero mb-3 flex items-center justify-center gap-4 p-5">
        {[['A', a, setA], ['B', b, setB]].map(([label, v, set]) => (
          <button key={label as string} onClick={() => (set as (n: number) => void)(1 - (v as number))} aria-label={`Toggle input ${label}`}
            className={`grid h-14 w-14 place-items-center rounded-xl border text-[20px] font-bold transition ${v ? 'grad border-transparent text-white shadow-lg' : 'border-white/15 bg-white/[.04] text-[var(--muted)]'}`}>
            {v as number}<span className="text-[8px] font-normal">{label as string}</span>
          </button>
        ))}
        <span className="text-[18px] text-[var(--muted)]">→</span>
        <div className={`grid h-16 w-16 place-items-center rounded-2xl border-2 text-[26px] font-bold ${out ? 'border-[var(--ok)] text-[var(--ok)] shadow-[0_0_24px_rgba(52,211,153,.3)]' : 'border-[var(--bad)] text-[var(--bad)]'}`}>{out}</div>
      </div>
      <Section title="Truth table">
        <div className="bento overflow-x-auto">
          <table className="w-full min-w-[240px] text-center text-[11px]">
            <thead><tr className="border-b border-white/10 text-[var(--muted)]"><th className="py-2">A</th><th>B</th><th className="text-[var(--accent-2)]">{gate}</th></tr></thead>
            <tbody>{[[0, 0], [0, 1], [1, 0], [1, 1]].map(([x, y]) => (
              <tr key={`${x}${y}`} className={`border-b border-white/[.04] ${x === a && y === b ? 'bg-[color-mix(in_srgb,var(--accent)_14%,transparent)] font-bold' : ''}`}>
                <td className="py-1.5 tabular">{x}</td><td className="tabular">{y}</td><td className="tabular">{calc(gate, x, y)}</td>
              </tr>))}
            </tbody>
          </table>
        </div>
      </Section>
    </div>
  );
}

function BaseLab() {
  const [dec, setDec] = useState('2027');
  const n = parseInt(dec, 10);
  const valid = !isNaN(n) && n >= 0 && n <= 4294967295;
  return (
    <div>
      <label className="micro mb-1 block">Decimal input</label>
      <input inputMode="numeric" value={dec} onChange={e => setDec(e.target.value.replace(/[^0-9]/g, ''))} className="field mb-3" aria-label="Decimal number" />
      {valid ? (
        <div className="space-y-1.5">
          {([['Binary (base 2)', n.toString(2)], ['Octal (base 8)', n.toString(8)], ['Hexadecimal (base 16)', n.toString(16).toUpperCase()], ['BCD', String(n).split('').map(d => Number(d).toString(2).padStart(4, '0')).join(' ')]] as [string, string][]).map(([l, v]) => (
            <div key={l} className="bento p-3">
              <p className="micro mb-0.5">{l}</p>
              <p className="break-all font-mono text-[13px] font-semibold text-[var(--accent-2)]">{v}</p>
            </div>
          ))}
        </div>
      ) : <p className="text-[11px] text-[var(--bad)]">Enter a whole number 0 – 4,294,967,295.</p>}
    </div>
  );
}

function FibLab() {
  const [count, setCount] = useState(12);
  const fibs = useMemo(() => { const a = [0, 1]; for (let i = 2; i < count; i++) a.push(a[i - 1] + a[i - 2]); return a.slice(0, count); }, [count]);
  const max = fibs[fibs.length - 1] || 1;
  return (
    <div>
      <Slider label="Terms" value={count} min={3} max={20} onChange={setCount} />
      <div className="bento mt-2 flex h-44 items-end gap-1 p-3">
        {fibs.map((f, i) => (
          <div key={i} className="group flex flex-1 flex-col items-center justify-end gap-1">
            <span className="text-[7px] text-[var(--muted)] opacity-80">{f}</span>
            <div className="grad w-full rounded-t-sm transition-all duration-300" style={{ height: `${Math.max(2, (f / max) * 130)}px`, opacity: 0.45 + (i / count) * 0.55 }} />
          </div>
        ))}
      </div>
      <div className="bento mt-2 p-3 text-[11px] leading-relaxed">
        <p className="font-mono text-[var(--accent-2)]">{fibs.join(', ')}</p>
        <p className="mt-2 text-[var(--muted)]">Consecutive ratios approach the golden ratio φ ≈ 1.6180339887. Current: <span className="font-bold text-[var(--ink)] tabular">{fibs.length > 2 ? (fibs[fibs.length - 1] / fibs[fibs.length - 2]).toFixed(9) : '—'}</span></p>
      </div>
    </div>
  );
}
