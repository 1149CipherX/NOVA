import { Sigma } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { VEDIC } from '@/data/subjects/learn';
import { tryExpr } from '@/lib/expr';
import { addXp } from '@/lib/xp';
import { haptic } from '@/lib/utils';
import { Accordion, Btn, ModuleShell, Section, Slider, Tabs, useLocalState, type ModuleProps } from '@/components/ui';
import { MathLabVisuals } from '@/components/StudyVisuals';

export function MathLab({ onBack }: ModuleProps) {
  const [tab, setTab] = useState<'vedic' | 'drill' | 'solver' | 'graph' | 'ref'>('vedic');
  return (
    <ModuleShell title="Math Lab" sub="Vedic tricks · adaptive drills · grapher" onBack={onBack} icon={<Sigma size={17} />}>
      <MathLabVisuals />
      <Tabs tabs={[{ id: 'vedic', label: 'Vedic tricks' }, { id: 'drill', label: 'Adaptive drill' }, { id: 'solver', label: 'Solver' }, { id: 'graph', label: 'Grapher' }, { id: 'ref', label: 'Tables' }]} active={tab} onChange={setTab} />
      {tab === 'vedic' && VEDIC.map(v => (
        <Accordion key={v.name} title={v.name}>
          <p className="text-[11.5px] leading-relaxed">{v.how}</p>
          <p className="mt-2 rounded-lg bg-white/[.04] p-2 font-mono text-[11.5px] text-[var(--accent-2)]">{v.example}</p>
        </Accordion>
      ))}
      {tab === 'drill' && <AdaptiveDrill />}
      {tab === 'solver' && <MathSolver />}
      {tab === 'graph' && <Grapher />}
      {tab === 'ref' && <RefTables />}
    </ModuleShell>
  );
}

type SolverMode = 'quadratic' | 'linear' | 'matrix' | 'calculus' | 'trig';

function MathSolver() {
  const [mode, setMode] = useState<SolverMode>('quadratic');
  const [history, setHistory] = useLocalState<Array<{ label: string; result: string; at: number }>>('nova_math_solver_history', []);
  const remember = (label: string, result: string) => setHistory(old => [{ label, result, at: Date.now() }, ...old].slice(0, 20));
  return (
    <div className="space-y-3">
      <p className="text-[10px] leading-relaxed text-[var(--muted)]">Learning tools with worked steps. Numerical calculus uses approximation; it is not a symbolic algebra system.</p>
      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
        {([{ id: 'quadratic', label: 'Quadratic' }, { id: 'linear', label: 'Linear 2x2' }, { id: 'matrix', label: 'Matrices' }, { id: 'calculus', label: 'Calculus' }, { id: 'trig', label: 'Trigonometry' }] as const).map(x => (
          <Btn key={x.id} small variant={mode === x.id ? 'grad' : 'soft'} onClick={() => setMode(x.id)}>{x.label}</Btn>
        ))}
      </div>
      {mode === 'quadratic' && <QuadraticSolver onSolved={remember} />}
      {mode === 'linear' && <Linear2x2Solver onSolved={remember} />}
      {mode === 'matrix' && <MatrixSolver onSolved={remember} />}
      {mode === 'calculus' && <CalculusSolver onSolved={remember} />}
      {mode === 'trig' && <TrigSolver onSolved={remember} />}
      <Section title={`Recent calculations (${history.length})`}>
        {history.length === 0 ? <p className="text-[10px] text-[var(--muted)]">Solved calculations will appear here on this device.</p> : <div className="space-y-1.5">{history.map((h, i) => <div key={`${h.at}-${i}`} className="bento p-2"><p className="text-[10px] font-semibold">{h.label}</p><p className="mt-1 whitespace-pre-wrap break-words font-mono text-[10px] text-[var(--accent-2)]">{h.result}</p></div>)}</div>}
        {history.length > 0 && <Btn small onClick={() => setHistory([])}>Clear history</Btn>}
      </Section>
    </div>
  );
}

function SolverField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return <label className="block"><span className="micro mb-1 block">{label}</span><input value={value} onChange={e => onChange(e.target.value)} inputMode="decimal" className="field w-full tabular" /></label>;
}

function QuadraticSolver({ onSolved }: { onSolved: (label: string, result: string) => void }) {
  const [a, setA] = useState('1'), [b, setB] = useState('-5'), [c, setC] = useState('6');
  const [result, setResult] = useState<string | null>(null);
  const solve = () => {
    const A = Number(a), B = Number(b), C = Number(c);
    if (![A, B, C].every(Number.isFinite) || A === 0) { setResult('Enter valid numbers. The coefficient a must not be zero.'); return; }
    const d = B * B - 4 * A * C;
    const steps = [`Equation: ${A}x² ${B < 0 ? '−' : '+'} ${Math.abs(B)}x ${C < 0 ? '−' : '+'} ${Math.abs(C)} = 0`, `Discriminant: D = b² − 4ac = (${B})² − 4(${A})(${C}) = ${d}`];
    if (d > 0) { const x1 = (-B + Math.sqrt(d)) / (2 * A), x2 = (-B - Math.sqrt(d)) / (2 * A); steps.push(`x₁ = (−b + √D)/(2a) = ${x1}`, `x₂ = (−b − √D)/(2a) = ${x2}`, 'Two distinct real roots.'); }
    else if (d === 0) steps.push(`x = −b/(2a) = ${-B / (2 * A)}`, 'One repeated real root.');
    else { const real = -B / (2 * A), imag = Math.sqrt(-d) / (2 * Math.abs(A)); steps.push(`x = ${real} ± ${imag}i`, 'Two complex conjugate roots; no real roots.'); }
    const text = steps.join('\n'); setResult(text); onSolved('Quadratic equation', text);
  };
  return <Section title="Quadratic equation · ax² + bx + c = 0"><div className="grid grid-cols-3 gap-2"><SolverField label="a" value={a} onChange={setA}/><SolverField label="b" value={b} onChange={setB}/><SolverField label="c" value={c} onChange={setC}/></div><Btn variant="grad" className="mt-2 w-full" onClick={solve}>Solve with steps</Btn>{result && <pre className="bento mt-2 whitespace-pre-wrap break-words p-3 font-mono text-[10.5px] leading-relaxed">{result}</pre>}<p className="mt-2 text-[9px] text-[var(--muted)]">Example: a=1, b=−5, c=6 gives roots 2 and 3.</p></Section>;
}

function Linear2x2Solver({ onSolved }: { onSolved: (label: string, result: string) => void }) {
  const [a1, setA1] = useState('2'), [b1, setB1] = useState('3'), [c1, setC1] = useState('8');
  const [a2, setA2] = useState('1'), [b2, setB2] = useState('-1'), [c2, setC2] = useState('-1');
  const [result, setResult] = useState<string | null>(null);
  const solve = () => {
    const nums = [a1, b1, c1, a2, b2, c2].map(Number);
    if (nums.some(v => !Number.isFinite(v))) { setResult('Enter valid numbers for all 6 coefficients.'); return; }
    const [A1, B1, C1, A2, B2, C2] = nums;
    const D = A1 * B2 - A2 * B1;
    const Dx = C1 * B2 - C2 * B1;
    const Dy = A1 * C2 - A2 * C1;
    const lines = [
      `System: ${A1}x + (${B1})y = ${C1}  |  ${A2}x + (${B2})y = ${C2}`,
      `Determinant D = (${A1})(${B2}) − (${A2})(${B1}) = ${D}`,
      `Dx = (${C1})(${B2}) − (${C2})(${B1}) = ${Dx}  |  Dy = (${A1})(${C2}) − (${A2})(${C1}) = ${Dy}`,
    ];
    if (D === 0) {
      lines.push(Dx === 0 && Dy === 0 ? 'Infinite solutions (dependent / coincident lines).' : 'No solution (parallel inconsistent lines).');
    } else {
      const x = +(Dx / D).toFixed(6), y = +(Dy / D).toFixed(6);
      lines.push(`By Cramer's rule: x = Dx / D = ${x},  y = Dy / D = ${y}`);
    }
    const text = lines.join('\n'); setResult(text); onSolved('Linear 2x2 (Cramer)', text);
  };
  return (
    <Section title="Simultaneous linear 2x2 · Cramer's rule">
      <div className="grid grid-cols-3 gap-2">
        <SolverField label="a₁" value={a1} onChange={setA1} />
        <SolverField label="b₁" value={b1} onChange={setB1} />
        <SolverField label="c₁" value={c1} onChange={setC1} />
        <SolverField label="a₂" value={a2} onChange={setA2} />
        <SolverField label="b₂" value={b2} onChange={setB2} />
        <SolverField label="c₂" value={c2} onChange={setC2} />
      </div>
      <Btn variant="grad" className="mt-2 w-full" onClick={solve}>Solve 2x2 system</Btn>
      {result && <pre className="bento mt-2 whitespace-pre-wrap break-words p-3 font-mono text-[10.5px] leading-relaxed">{result}</pre>}
      <p className="mt-2 text-[9px] text-[var(--muted)]">Format: a₁x + b₁y = c₁ and a₂x + b₂y = c₂.</p>
    </Section>
  );
}

function MatrixSolver({ onSolved }: { onSolved: (label: string, result: string) => void }) {
  const [size, setSize] = useState<2 | 3>(2);
  const [cells, setCells] = useState(['1','2','3','4','1','0','0','1','2']);
  const [result, setResult] = useState<string | null>(null);
  const update = (i: number, v: string) => setCells(old => old.map((x, k) => k === i ? v : x));
  const solve = () => {
    const m = Array.from({ length: size }, (_, r) => Array.from({ length: size }, (_, c) => Number(cells[r * size + c])));
    if (m.flat().some(x => !Number.isFinite(x))) { setResult('Enter a valid number in every matrix cell.'); return; }
    const det = size === 2 ? m[0][0] * m[1][1] - m[0][1] * m[1][0] : m[0][0] * (m[1][1]*m[2][2]-m[1][2]*m[2][1]) - m[0][1] * (m[1][0]*m[2][2]-m[1][2]*m[2][0]) + m[0][2] * (m[1][0]*m[2][1]-m[1][1]*m[2][0]);
    const rows = m.map(row => `[ ${row.join('   ')} ]`).join('\n');
    const expansion = size === 2 ? `det(A) = ad − bc = (${m[0][0]}×${m[1][1]}) − (${m[0][1]}×${m[1][0]})` : `det(A) = a(ei − fh) − b(di − fg) + c(dh − eg)`;
    const text = `Matrix A:\n${rows}\n${expansion}\nDeterminant = ${det}\n${det === 0 ? 'The matrix is singular; it has no inverse.' : 'The matrix is non-singular; an inverse exists.'}`;
    setResult(text); onSolved(`${size}×${size} determinant`, text);
  };
  return <Section title="Matrix determinant"><div className="mb-2 flex gap-2"><Btn small variant={size === 2 ? 'grad' : 'soft'} onClick={() => { setSize(2); setResult(null); }}>2 × 2</Btn><Btn small variant={size === 3 ? 'grad' : 'soft'} onClick={() => { setSize(3); setResult(null); }}>3 × 3</Btn></div><div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}>{Array.from({ length: size * size }, (_, i) => <input key={`${size}-${i}`} value={cells[i]} onChange={e => update(i, e.target.value)} inputMode="decimal" aria-label={`Matrix cell ${i + 1}`} className="field min-w-0 text-center font-mono" />)}</div><Btn variant="grad" className="mt-2 w-full" onClick={solve}>Calculate determinant</Btn>{result && <pre className="bento mt-2 whitespace-pre-wrap break-words p-3 font-mono text-[10.5px] leading-relaxed">{result}</pre>}</Section>;
}

function CalculusSolver({ onSolved }: { onSolved: (label: string, result: string) => void }) {
  const [fn, setFn] = useState('x^2'), [at, setAt] = useState('2'), [lower, setLower] = useState('0'), [upper, setUpper] = useState('2');
  const [result, setResult] = useState<string | null>(null);
  const solve = (kind: 'derivative' | 'integral') => {
    const x = Number(at), a = Number(lower), b = Number(upper), h = 0.0001;
    if (![x, a, b].every(Number.isFinite) || !fn.trim()) { setResult('Enter a function and valid numeric bounds.'); return; }
    if (kind === 'derivative') {
      const plus = tryExpr(fn, x + h), minus = tryExpr(fn, x - h);
      if (plus == null || minus == null) { setResult('Could not evaluate the function near this x-value. Check the expression and domain.'); return; }
      const value = (plus - minus) / (2 * h);
      const text = `Function: f(x) = ${fn}\nAt x = ${x}, h = ${h}\nCentral difference: f′(x) ≈ [f(x+h) − f(x−h)] / (2h)\n≈ (${plus} − ${minus}) / ${2*h}\nApproximate derivative: ${value}`;
      setResult(text); onSolved('Numerical derivative', text);
    } else {
      if (!(b > a)) { setResult('Upper bound must be greater than lower bound.'); return; }
      const n = 1000, dx = (b - a) / n; let sum = 0;
      for (let i = 0; i <= n; i++) { const y = tryExpr(fn, a + i * dx); if (y == null) { setResult('The function is undefined inside this interval.'); return; } sum += (i === 0 || i === n ? 1 : i % 2 === 0 ? 2 : 4) * y; }
      const value = sum * dx / 3;
      const text = `Function: f(x) = ${fn}\nInterval: [${a}, ${b}]\nSimpson’s rule with n = ${n} subintervals\nIntegral ≈ (Δx/3)[y₀ + yₙ + 4Σy(odd) + 2Σy(even)]\nApproximate definite integral: ${value}`;
      setResult(text); onSolved('Numerical definite integral', text);
    }
  };
  return <Section title="Numerical calculus"><SolverField label="f(x) — use x, pi, e, sin(x), cos(x), sqrt(x), etc." value={fn} onChange={setFn}/><div className="mt-2 grid grid-cols-3 gap-2"><SolverField label="At x" value={at} onChange={setAt}/><SolverField label="Lower bound" value={lower} onChange={setLower}/><SolverField label="Upper bound" value={upper} onChange={setUpper}/></div><div className="mt-2 grid grid-cols-2 gap-2"><Btn variant="grad" onClick={() => solve('derivative')}>Approximate f′(x)</Btn><Btn onClick={() => solve('integral')}>Approximate integral</Btn></div>{result && <pre className="bento mt-2 whitespace-pre-wrap break-words p-3 font-mono text-[10.5px] leading-relaxed">{result}</pre>}<p className="mt-2 text-[9px] text-[var(--muted)]">Uses central differences for derivatives and Simpson’s rule for definite integrals. Results are numerical approximations, not exact symbolic answers.</p></Section>;
}

function TrigSolver({ onSolved }: { onSolved: (label: string, result: string) => void }) {
  const [angle, setAngle] = useState('30'), [unit, setUnit] = useState<'degrees' | 'radians'>('degrees');
  const [result, setResult] = useState<string | null>(null);
  const solve = () => {
    const n = Number(angle); if (!Number.isFinite(n)) { setResult('Enter a valid angle.'); return; }
    const rad = unit === 'degrees' ? n * Math.PI / 180 : n;
    const fmt = (v: number) => Math.abs(v) < 1e-12 ? '0' : Math.abs(v) > 1e12 ? 'undefined (division by zero)' : Number(v.toFixed(10)).toString();
    const rows = [`sin(${n}${unit === 'degrees' ? '°' : ' rad'}) = ${fmt(Math.sin(rad))}`, `cos(${n}${unit === 'degrees' ? '°' : ' rad'}) = ${fmt(Math.cos(rad))}`, `tan(${n}${unit === 'degrees' ? '°' : ' rad'}) = ${fmt(Math.tan(rad))}`, `Radians = ${rad}`, `sin²θ + cos²θ = ${(Math.sin(rad)**2 + Math.cos(rad)**2).toFixed(10)}`];
    const text = rows.join('\n'); setResult(text); onSolved('Trigonometry', text);
  };
  return <Section title="Trigonometric ratios"><SolverField label="Angle" value={angle} onChange={setAngle}/><div className="mt-2 flex gap-2"><Btn small variant={unit === 'degrees' ? 'grad' : 'soft'} onClick={() => setUnit('degrees')}>Degrees</Btn><Btn small variant={unit === 'radians' ? 'grad' : 'soft'} onClick={() => setUnit('radians')}>Radians</Btn></div><Btn variant="grad" className="mt-2 w-full" onClick={solve}>Calculate ratios</Btn>{result && <pre className="bento mt-2 whitespace-pre-wrap p-3 font-mono text-[10.5px] leading-relaxed">{result}</pre>}</Section>;
}

function RefTables() {
  const [n, setN] = useState(7);
  const primes = useMemo(() => Array.from({ length: 99 }, (_, i) => i + 2).filter(x => { for (let d = 2; d * d <= x; d++) if (x % d === 0) return false; return true; }), []);
  return (
    <div>
      <Section title="Times table">
        <Slider label={`Table of ${n}`} value={n} min={2} max={20} onChange={setN} />
        <div className="bento mt-2 grid grid-cols-2 gap-x-4 gap-y-1 p-3 font-mono text-[12px] tabular">
          {Array.from({ length: 12 }, (_, i) => <span key={i}>{n} × {i + 1} = <b className="text-[var(--accent-2)]">{n * (i + 1)}</b></span>)}
        </div>
      </Section>
      <Section title="Squares & cubes (1–20)">
        <div className="bento grid grid-cols-3 gap-x-2 gap-y-1 p-3 font-mono text-[11px] tabular">
          <b className="text-[var(--muted)]">n</b><b className="text-[var(--muted)]">n²</b><b className="text-[var(--muted)]">n³</b>
          {Array.from({ length: 20 }, (_, i) => i + 1).map(k => <span key={'r' + k} className="contents"><span>{k}</span><span>{k * k}</span><span>{k * k * k}</span></span>)}
        </div>
      </Section>
      <Section title={`Primes up to 100 (${primes.length})`}>
        <p className="bento p-3 font-mono text-[11.5px] leading-relaxed">{primes.join(' · ')}</p>
      </Section>
      <Section title="HSSC-II Math Formula Bank (Ch 1–7)">
        {[
          { ch: 'Ch 1 · Limits', items: ['lim(xⁿ−aⁿ)/(x−a) = naⁿ⁻¹', 'lim sin(x)/x = 1', 'lim (eˣ−1)/x = 1', 'lim (1+1/x)ˣ = e'] },
          { ch: 'Ch 2 · Differentiation', items: ['d/dx(xⁿ)=nxⁿ⁻¹', 'd/dx(sin⁻¹x)=1/√(1−x²)', 'd/dx(tan⁻¹x)=1/(1+x²)', '(uv)′=u′v+uv′ · (u/v)′=(u′v−uv′)/v²'] },
          { ch: 'Ch 3 · Integration', items: ['∫xⁿdx=xⁿ⁺¹/(n+1)+C', '∫dx/(1+x²)=tan⁻¹x+C', '∫dx/√(1−x²)=sin⁻¹x+C', '∫udv = uv − ∫vdu'] },
          { ch: 'Ch 4–7 · Geometry, LP, Conics & Vectors', items: ['d=|ax₁+by₁+c|/√(a²+b²)', 'LP Z=ax+by (Corner-Point)', 'Ellipse c²=a²−b² · Hyperbola c²=a²+b² · Latus=2b²/a', 'Proj_B A = ((A·B)/|B|²)B · A×B=|A||B|sinθ n̂'] },
        ].map(g => (
          <Accordion key={g.ch} title={g.ch}>
            <div className="space-y-1">
              {g.items.map(it => <p key={it} className="rounded bg-white/[.03] px-2.5 py-1.5 font-mono text-[10.5px] text-[var(--accent-2)]">{it}</p>)}
            </div>
          </Accordion>
        ))}
      </Section>
    </div>
  );
}

function genMath(level: number): { q: string; a: number } {
  const r = (lo: number, hi: number) => lo + Math.floor(Math.random() * (hi - lo + 1));
  const hi = 5 + level * 8;
  const kind = r(0, Math.min(4, level));
  const a = r(2, hi), b = r(2, hi);
  switch (kind) {
    case 0: return { q: `${a} + ${b}`, a: a + b };
    case 1: return { q: `${a + b} − ${a}`, a: b };
    case 2: return { q: `${r(2, 4 + level * 2)} × ${r(3, 9 + level)}`, a: 0 };
    case 3: { const x = r(2, 9 + level); return { q: `${x}²`, a: x * x }; }
    default: { const d = r(2, 9), m = r(2, 9 + level); return { q: `${d * m} ÷ ${d}`, a: m }; }
  }
}
function AdaptiveDrill() {
  const [store, setStore] = useLocalState('nova_math_drill', { best: 1, answered: 0, correct: 0 });
  const [level, setLevel] = useState(1);
  const [streak, setStreak] = useState(0);
  const [problem, setProblem] = useState(() => { const p = genMath(1); return p.a === 0 ? genMath(1) : p; });
  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState<'ok' | 'no' | null>(null);
  const fix = (p: { q: string; a: number }) => {
    if (p.a !== 0) return p;
    const m = /(\d+) × (\d+)/.exec(p.q);
    return m ? { q: p.q, a: Number(m[1]) * Number(m[2]) } : p;
  };
  const submit = () => {
    const val = Number(input);
    const good = val === problem.a;
    setFeedback(good ? 'ok' : 'no');
    haptic(good ? 12 : 35);
    const nextStreak = good ? streak + 1 : 0;
    let nextLevel = level;
    if (good && nextStreak >= 3) { nextLevel = Math.min(6, level + 1); setStreak(0); }
    else if (!good) nextLevel = Math.max(1, level - 1);
    else setStreak(nextStreak);
    if (good) addXp(2, 'Math drill');
    setStore({ best: Math.max(store.best, nextLevel), answered: store.answered + 1, correct: store.correct + (good ? 1 : 0) });
    setTimeout(() => {
      setLevel(nextLevel);
      setProblem(fix(genMath(nextLevel)));
      setInput(''); setFeedback(null);
    }, good ? 350 : 1100);
  };
  return (
    <div>
      <div className="mb-3 grid grid-cols-3 gap-2">
        <div className="bento bento-stat text-center"><p className="micro">Level</p><p className="text-[17px] font-bold tabular">{level}/6</p></div>
        <div className="bento bento-stat text-center"><p className="micro">Streak</p><p className="text-[17px] font-bold tabular">{streak}/3</p></div>
        <div className="bento bento-stat text-center"><p className="micro">Accuracy</p><p className="text-[17px] font-bold tabular">{store.answered ? Math.round((store.correct / store.answered) * 100) : 0}%</p></div>
      </div>
      <div className={`bento-hero mb-3 p-6 text-center transition ${feedback === 'ok' ? 'border-[var(--ok)]' : feedback === 'no' ? 'border-[var(--bad)]' : ''}`}>
        <p className="text-[30px] font-bold tabular">{problem.q} = ?</p>
        {feedback === 'no' && <p className="anim-fade mt-1 text-[12px] text-[var(--bad)]">Answer: {problem.a}</p>}
      </div>
      <form onSubmit={e => { e.preventDefault(); if (input !== '') submit(); }} className="flex gap-2">
        <input autoFocus inputMode="numeric" value={input} onChange={e => setInput(e.target.value.replace(/[^0-9-]/g, ''))} className="field flex-1 text-center text-[16px] tabular" aria-label="Your answer" placeholder="answer" />
        <Btn variant="grad" onClick={() => input !== '' && submit()}>Go</Btn>
      </form>
      <p className="mt-3 text-center text-[9.5px] text-[var(--muted)]">3 correct in a row levels you up · a miss eases you down · best level {store.best}</p>
    </div>
  );
}

function Grapher() {
  const [f1, setF1] = useState('sin(x)');
  const [f2, setF2] = useState('x^2/8');
  const [range, setRange] = useState(8);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = canvasRef.current; if (!cv) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = cv.clientWidth, H = 220;
    cv.width = W * dpr; cv.height = H * dpr;
    const ctx = cv.getContext('2d'); if (!ctx) return;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, W, H);
    const toX = (x: number) => ((x + range) / (2 * range)) * W;
    const toY = (y: number) => H / 2 - (y / range) * (H / 2);
    ctx.strokeStyle = 'rgba(255,255,255,.07)'; ctx.lineWidth = 1;
    for (let i = -range; i <= range; i++) {
      ctx.beginPath(); ctx.moveTo(toX(i), 0); ctx.lineTo(toX(i), H); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, toY(i)); ctx.lineTo(W, toY(i)); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255,255,255,.25)';
    ctx.beginPath(); ctx.moveTo(0, H / 2); ctx.lineTo(W, H / 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H); ctx.stroke();
    const styles = getComputedStyle(document.documentElement);
    const colors = [styles.getPropertyValue('--accent').trim() || '#8b5cf6', styles.getPropertyValue('--accent-2').trim() || '#22d3ee'];
    [f1, f2].forEach((f, k) => {
      if (!f.trim()) return;
      ctx.strokeStyle = colors[k]; ctx.lineWidth = 2; ctx.beginPath();
      let started = false;
      for (let px = 0; px <= W; px += 1.5) {
        const x = (px / W) * 2 * range - range;
        const y = tryExpr(f, x);
        if (y == null || Math.abs(y) > range * 4) { started = false; continue; }
        if (!started) { ctx.moveTo(px, toY(y)); started = true; } else ctx.lineTo(px, toY(y));
      }
      ctx.stroke();
    });
  }, [f1, f2, range]);
  const bad1 = f1.trim() && tryExpr(f1, 1) == null;
  const bad2 = f2.trim() && tryExpr(f2, 1) == null;
  return (
    <div>
      <div className="mb-2 grid grid-cols-2 gap-2">
        <div><label className="micro mb-1 block" >f(x) — accent</label><input value={f1} onChange={e => setF1(e.target.value)} className={`field font-mono text-[12px] ${bad1 ? 'border-[var(--bad)]' : ''}`} aria-label="First function" /></div>
        <div><label className="micro mb-1 block">g(x) — cyan</label><input value={f2} onChange={e => setF2(e.target.value)} className={`field font-mono text-[12px] ${bad2 ? 'border-[var(--bad)]' : ''}`} aria-label="Second function" /></div>
      </div>
      <Slider label="Zoom (± range)" value={range} min={2} max={30} onChange={setRange} />
      <canvas ref={canvasRef} className="bento mt-2 w-full" style={{ height: 220 }} aria-label="Function graph" />
      <div className="mt-2 flex flex-wrap gap-1.5">
        {['sin(x)', 'cos(x)*3', 'x^2/8', 'x^3/20', 'sqrt(abs(x))*2', 'tan(x)', 'ln(abs(x)+1)', '5*sin(x)/x'].map(ex => (
          <Btn key={ex} small onClick={() => setF1(ex)}>{ex}</Btn>
        ))}
      </div>
      <p className="mt-2 text-[9px] text-[var(--muted)]">Safe recursive-descent evaluator — sin, cos, tan, sqrt, ln, log, abs, ^, pi, e. No eval anywhere.</p>
    </div>
  );
}
