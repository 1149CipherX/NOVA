import { useState } from 'react';
import { Atom, Activity, RotateCcw, BookOpen, Copy } from 'lucide-react';
import { Btn, Chip, ModuleShell, Section, Tabs, useLocalState, type ModuleProps } from '@/components/ui';
import { PhysicsLabVisuals } from '@/components/StudyVisuals';
import { PHYSICS_CONSTANTS } from '@/data/subjects/formulas';
import { PHYSICS_LINEARISE_TABLE, PHYSICS_MUST_DRAW_DIAGRAMS } from '@/data/subjects/moreStudySystems';
import { copyText, toast } from '@/lib/utils';

type Tab = 'motion' | 'electricity' | 'waves' | 'modern' | 'measurement' | 'reference';
type RecordItem = { title: string; output: string; at: number };
const finite = (...xs: number[]) => xs.every(Number.isFinite);
const fmt = (n: number) => Number.isFinite(n) ? Number(n.toPrecision(7)).toString() : '—';

function Field({ label, value, onChange, unit }: { label: string; value: string; onChange: (v: string) => void; unit?: string }) {
  return <label className="block min-w-0"><span className="micro mb-1 block">{label}{unit ? ` (${unit})` : ''}</span><input className="field w-full tabular" inputMode="decimal" value={value} onChange={e => onChange(e.target.value)} /></label>;
}
function Result({ value }: { value: string | null }) {
  if (!value) return null;
  return (
    <div className="bento mt-2 p-3">
      <pre className="whitespace-pre-wrap break-words font-mono text-[10.5px] leading-relaxed">{value}</pre>
      <button
        type="button"
        onClick={() => void copyText(value).then(ok => ok && toast('Steps copied'))}
        className="mt-2 inline-flex items-center gap-1 rounded-lg border border-white/10 px-2 py-1 text-[9.5px] font-semibold text-[var(--accent-2)]"
      >
        <Copy size={11} /> Copy step-by-step layout
      </button>
    </div>
  );
}

export function PhysicsLab({ onBack }: ModuleProps) {
  const [tab, setTab] = useState<Tab>('motion');
  const [history, setHistory] = useLocalState<RecordItem[]>('nova_physics_lab_history', []);
  const remember = (title: string, output: string) => setHistory(old => [{ title, output, at: Date.now() }, ...old].slice(0, 25));
  return <ModuleShell title="Physics Lab" sub="HSSC-II calculators · worked steps · formula reference" onBack={onBack} icon={<Atom size={17} />}>
    <div className="bento-hero mb-3 flex items-center gap-3 p-3"><div className="grad grid h-10 w-10 place-items-center rounded-xl text-white"><Activity size={19}/></div><div><p className="text-[12px] font-bold">Learn by calculating</p><p className="text-[10px] text-[var(--muted)]">Enter values in SI units. Every result includes the equation used.</p></div></div>
    <PhysicsLabVisuals />
    <Tabs tabs={[{id:'motion',label:'Motion'},{id:'electricity',label:'Electricity'},{id:'waves',label:'Waves'},{id:'modern',label:'Modern'},{id:'measurement',label:'Measurement'},{id:'reference',label:'Formula bank'}]} active={tab} onChange={v=>setTab(v as Tab)}/>
    {tab === 'motion' && <MotionCalc onSolved={remember}/>}
    {tab === 'electricity' && <ElectricCalc onSolved={remember}/>}
    {tab === 'waves' && <WaveCalc onSolved={remember}/>}
    {tab === 'modern' && <ModernCalc onSolved={remember}/>}
    {tab === 'measurement' && <MeasurementCalc onSolved={remember}/>}
    {tab === 'reference' && <FormulaReference/>}
    <Section title={`Recent calculations · ${history.length}`}>
      {history.length ? <div className="space-y-2">{history.map((x,i)=><article className="bento p-3" key={`${x.at}-${i}`}><p className="text-[10px] font-bold">{x.title}</p><pre className="mt-1 whitespace-pre-wrap break-words font-mono text-[9.5px] text-[var(--muted)]">{x.output}</pre></article>)}<Btn small onClick={()=>setHistory([])}><RotateCcw size={12}/> Clear history</Btn></div> : <p className="text-[10px] text-[var(--muted)]">Your recent calculations are saved locally on this device.</p>}
    </Section>
  </ModuleShell>;
}

const parseNum = (s: string) => (s.trim() === '' ? NaN : Number(s));

function MotionCalc({onSolved}:{onSolved:(a:string,b:string)=>void}) {
  const [u,su]=useState('0'),[a,sa]=useState('2'),[t,st]=useState('5'),[out,so]=useState<string|null>(null);
  const solve=()=>{const U=parseNum(u),A=parseNum(a),T=parseNum(t);if(!finite(U,A,T)||T<0){so('Enter valid values. Time must be zero or positive.');return;}const v=U+A*T, s=U*T+0.5*A*T*T, v2=U*U+2*A*s;const r=`Given: u = ${U} m/s, a = ${A} m/s², t = ${T} s\nFinal velocity: v = u + at = ${U} + (${A} × ${T}) = ${fmt(v)} m/s\nDisplacement: s = ut + ½at² = ${fmt(s)} m\nCheck: v² = u² + 2as → ${fmt(v2)} m²/s²`;so(r);onSolved('Uniform acceleration',r);};
  return <Section title="Equations of uniformly accelerated motion"><p className="mb-2 text-[10px] text-[var(--muted)]">Assumes constant acceleration in a straight line.</p><div className="grid grid-cols-3 gap-2"><Field label="Initial velocity u" unit="m/s" value={u} onChange={su}/><Field label="Acceleration a" unit="m/s²" value={a} onChange={sa}/><Field label="Time t" unit="s" value={t} onChange={st}/></div><Btn variant="grad" className="mt-2 w-full" onClick={solve}>Calculate velocity & displacement</Btn><Result value={out}/><p className="mt-2 text-[9px] text-[var(--muted)]">Sign convention matters: choose a positive direction and keep velocity and acceleration signs consistent.</p></Section>;
}
function ElectricCalc({onSolved}:{onSolved:(a:string,b:string)=>void}) {
  const [mode,sm]=useState<'cap'|'ac'>('cap');
  const [v,sv]=useState('12'),[freq,sfreq]=useState('50'),[cap,sc]=useState('10'),[out,so]=useState<string|null>(null);
  const solve=()=>{if(mode==='cap'){const V=parseNum(v),C=parseNum(cap);if(!finite(V,C)||C<0){so('Enter valid potential difference and non-negative capacitance.');return;}const Q=C*1e-6*V,U=0.5*C*1e-6*V*V;const r=`Given: C = ${C} μF, V = ${V} V\nCharge stored: Q = CV = ${fmt(Q)} C (${fmt(C*V)} μC)\nEnergy stored: U = ½CV² = ${fmt(U)} J`;so(r);onSolved('Capacitor charge & energy',r);}else{const F=parseNum(freq),C=parseNum(cap),V=parseNum(v);if(!finite(F,C,V)||F<=0||C<=0){so('Frequency and capacitance must be positive values.');return;}const xc=1/(2*Math.PI*F*C*1e-6),vrms=V/Math.SQRT2;const r=`Given: f = ${F} Hz, C = ${C} μF, V₀ = ${V} V\nCapacitive reactance: Xc = 1/(2πfC) = ${fmt(xc)} Ω\nAC RMS voltage: Vrms = V₀/√2 = ${fmt(vrms)} V`;so(r);onSolved('Capacitive reactance & AC RMS',r);}};
  return <Section title="Capacitor & AC reactance calculators"><div className="mb-2 flex gap-2"><Btn small variant={mode==='cap'?'grad':'soft'} onClick={()=>{sm('cap');so(null);}}>Capacitor energy</Btn><Btn small variant={mode==='ac'?'grad':'soft'} onClick={()=>{sm('ac');so(null);}}>AC reactance</Btn></div>{mode==='cap'?<div className="grid grid-cols-2 gap-2"><Field label="Capacitance C" unit="μF" value={cap} onChange={sc}/><Field label="Voltage V" unit="volt" value={v} onChange={sv}/></div>:<div className="grid grid-cols-3 gap-2"><Field label="Frequency f" unit="Hz" value={freq} onChange={sfreq}/><Field label="Capacitance C" unit="μF" value={cap} onChange={sc}/><Field label="Peak V₀" unit="V" value={v} onChange={sv}/></div>}<Btn variant="grad" className="mt-2 w-full" onClick={solve}>Calculate</Btn><Result value={out}/><div className="bento mt-2 p-3 text-[10px] leading-relaxed">{mode==='cap'?'Capacitor energy: U = ½CV² = ½QV = Q²/(2C). Convert microfarads (1 μF = 10⁻⁶ F) to SI farads.':'In an AC capacitive circuit, reactance falls as frequency rises: Xc = 1/(2πfC) and Vrms = V₀/√2.'}</div></Section>;
}
function WaveCalc({onSolved}:{onSolved:(a:string,b:string)=>void}) {
  const [f,sf]=useState('50'),[lambda,sl]=useState('2'),[out,so]=useState<string|null>(null);
  const solve=()=>{const F=parseNum(f),L=parseNum(lambda);if(!finite(F,L)||F<0||L<0){so('Frequency and wavelength must be valid non-negative values.');return;}const v=F*L,period=F===0?null:1/F;const r=`Wave equation: v = fλ\nFrequency f = ${F} Hz\nWavelength λ = ${L} m\nWave speed v = ${F} × ${L} = ${fmt(v)} m/s\nPeriod T = 1/f = ${period===null?'undefined when f = 0':fmt(period)+' s'}`;so(r);onSolved('Wave speed',r);};
  return <Section title="Wave speed & period"><div className="grid grid-cols-2 gap-2"><Field label="Frequency f" unit="Hz" value={f} onChange={sf}/><Field label="Wavelength λ" unit="m" value={lambda} onChange={sl}/></div><Btn variant="grad" className="mt-2 w-full" onClick={solve}>Calculate wave properties</Btn><Result value={out}/></Section>;
}
function ModernCalc({onSolved}:{onSolved:(a:string,b:string)=>void}) {
  const [mode,sm]=useState<'photon'|'decay'>('photon');const [freq,sf]=useState('6e14'),[n0,sn]=useState('1000'),[half,sh]=useState('5'),[elapsed,se]=useState('10'),[out,so]=useState<string|null>(null);
  const solve=()=>{if(mode==='photon'){const f=parseNum(freq);if(!Number.isFinite(f)||f<0){so('Enter a valid non-negative frequency.');return;}const h=6.62607015e-34,E=h*f,lambda=f===0?null:299792458/f;const r=`Photon energy: E = hf\nh = 6.62607015 × 10⁻³⁴ J·s\nf = ${f} Hz\nE = ${fmt(E)} J${lambda===null?'':'\nVacuum wavelength: λ = c/f = '+fmt(lambda)+' m'}`;so(r);onSolved('Photon energy',r);}else{const N=parseNum(n0),T=parseNum(half),t=parseNum(elapsed);if(!finite(N,T,t)||N<0||T<=0||t<0){so('Initial quantity must be non-negative; half-life must be positive; elapsed time cannot be negative.');return;}const remaining=N*Math.pow(0.5,t/T),decayed=N-remaining;const r=`Radioactive decay model: N = N₀(½)^(t/T½)\nInitial quantity N₀ = ${N}\nHalf-life T½ = ${T}\nElapsed time t = ${t}\nRemaining quantity = ${fmt(remaining)}\nDecayed quantity = ${fmt(decayed)}`;so(r);onSolved('Radioactive half-life',r);}};
  return <Section title="Modern physics calculators"><div className="mb-2 flex gap-2"><Btn small variant={mode==='photon'?'grad':'soft'} onClick={()=>{sm('photon');so(null);}}>Photon energy</Btn><Btn small variant={mode==='decay'?'grad':'soft'} onClick={()=>{sm('decay');so(null);}}>Half-life</Btn></div>{mode==='photon'?<Field label="Frequency f" unit="Hz" value={freq} onChange={sf}/>:<div className="grid grid-cols-3 gap-2"><Field label="Initial N₀" value={n0} onChange={sn}/><Field label="Half-life" unit="same time unit as t" value={half} onChange={sh}/><Field label="Elapsed t" value={elapsed} onChange={se}/></div>}<Btn variant="grad" className="mt-2 w-full" onClick={solve}>Calculate</Btn><Result value={out}/><p className="mt-2 text-[9px] text-[var(--muted)]">Photon wavelength assumes propagation in vacuum. Radioactive decay is a statistical model for a large number of nuclei.</p></Section>;
}
function MeasurementCalc({onSolved}:{onSolved:(a:string,b:string)=>void}) {
  const [value,sv]=useState('25.0'),[unc,su]=useState('0.2'),[out,so]=useState<string|null>(null);
  const solve=()=>{const x=parseNum(value),dx=parseNum(unc);if(!finite(x,dx)||x===0||dx<0){so('Measured value must be non-zero and uncertainty non-negative.');return;}const p=Math.abs(dx/x)*100;const r=`Measured value: x = ${x}\nAbsolute uncertainty: Δx = ±${dx}\nRelative uncertainty = Δx/|x| = ${fmt(Math.abs(dx/x))}\nPercentage uncertainty = (Δx/|x|) × 100 = ${fmt(p)}%\nReport: (${x} ± ${dx})`;so(r);onSolved('Measurement uncertainty',r);};
  return <Section title="Absolute, relative & percentage uncertainty"><div className="grid grid-cols-2 gap-2"><Field label="Measured value x" value={value} onChange={sv}/><Field label="Absolute uncertainty Δx" value={unc} onChange={su}/></div><Btn variant="grad" className="mt-2 w-full" onClick={solve}>Calculate uncertainty</Btn><Result value={out}/><p className="mt-2 text-[9px] text-[var(--muted)]">The entered uncertainty is treated as an absolute uncertainty in the same unit as the measurement.</p></Section>;
}
function FormulaReference() {
  const [subTab, setSubTab] = useState<'formulas' | 'diagrams' | 'constants'>('formulas');
  const groups = [
    { name: 'Units 1–3 · Gravitation, Thermo & SHM', items: ['F = Gm₁m₂/r² · U = −GMm/r · v_orbit = √(GM/r)', 'ΔU = Q − W · PV = nRT · η = 1 − T_C/T_H', 'a = −ω²x · T = 2π√(m/k) · T = 2π√(l/g)'] },
    { name: 'Units 4–6 · Diffraction, Capacitors & AC', items: ['Δy = λL/d · d sinθ = mλ · a sinθ = mλ (single slit)', 'V = kQ/r · C = εA/d · U = ½CV² = ½QV = Q²/(2C)', 'Vrms = V₀/√2 · Irms = I₀/√2 · Vs/Vp = Ns/Np · Z = √(R² + (XL−Xc)²)'] },
    { name: 'Units 7–8 · Quantum & Nuclear Physics', items: ['E = hf = hc/λ · hf = φ + Kmax · λ = h/p', 'N = N₀e^(−λt) · T½ = 0.693/λ · A = λN · E = Δmc²'] },
    { name: 'Units 9–11 · Cosmology, Climate & Imaging', items: ['v = H₀d · ρ_c = 3H²/(8πG) · 1 + z = R_obs/R_em', 'Solar in = (1 − α)SπR² · Thermal out = 4πR²σT⁴', 'Acoustics: Z = ρc · X-ray min λ = hc/(eV)'] },
  ];
  return (
    <Section title="HSSC-II Class 12 Formula Bank · Constants">
      <div className="mb-2.5 grid grid-cols-3 gap-1.5">
        {([
          ['formulas', 'Units 1–12'],
          ['diagrams', `Must-Draw (${PHYSICS_MUST_DRAW_DIAGRAMS.length})`],
          ['constants', `Constants (${PHYSICS_CONSTANTS.length})`],
        ] as const).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setSubTab(id)}
            className={`rounded-lg border px-2 py-1.5 text-[10px] font-bold ${subTab === id ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]'}`}
          >
            {label}
          </button>
        ))}
      </div>

      {subTab === 'formulas' && (
        <>
          <div className="bento mb-2.5 space-y-1 p-3 text-[10px]">
            <p className="font-bold text-[var(--accent-2)]">Official 5-Line FBISE Numerical Layout</p>
            <p className="leading-relaxed text-[var(--muted)]">
              1. <b>Given</b> (convert all to SI first) → 2. <b>Required</b> (symbol) → 3. <b>Formula</b> → 4. <b>Substitution</b> → 5. <b>Boxed Answer + SI Unit</b>.
            </p>
          </div>
          {groups.map(g => (
            <details key={g.name} className="bento mb-2 p-3" open={g.name.startsWith('Units 1')}>
              <summary className="cursor-pointer text-[11px] font-bold">{g.name}</summary>
              <ul className="mt-2 space-y-1.5">
                {g.items.map(x => <li key={x} className="rounded-lg bg-white/[.035] p-2 font-mono text-[10.5px] text-[var(--accent-2)]">{x}</li>)}
              </ul>
            </details>
          ))}
          <div className="bento mb-2 p-3 space-y-1.5">
            <p className="text-[11px] font-bold text-[var(--accent-2)]">“Linearise It” Practical Slope Extraction</p>
            {PHYSICS_LINEARISE_TABLE.map(row => (
              <div key={row.law} className="rounded-lg bg-white/[.03] px-2.5 py-1.5 text-[10px]">
                <b>{row.law}:</b> Plot {row.plot} → Slope = <span className="text-[var(--ok)]">{row.slopeGives}</span>
              </div>
            ))}
          </div>
        </>
      )}

      {subTab === 'diagrams' && (
        <div className="space-y-2">
          <p className="bento p-2.5 text-[10px] leading-relaxed text-[var(--muted)]">
            <b>Diagram Rule:</b> Draw the main loop/axis cleanly first, place meters in parallel/series correctly, add directional field/ray arrows, and label every pole/symbol clearly.
          </p>
          {PHYSICS_MUST_DRAW_DIAGRAMS.map(d => (
            <div key={d.title} className="bento p-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-bold text-[var(--accent-2)]">{d.title}</p>
                <Chip>{d.topic}</Chip>
              </div>
              <p className="mt-1 text-[10px]"><b>Must-label:</b> {d.labels.join(' · ')}</p>
              <p className="mt-0.5 text-[9.5px] text-[var(--ok)]">Tip: {d.examinerTip}</p>
            </div>
          ))}
        </div>
      )}

      {subTab === 'constants' && (
        <div className="space-y-1.5">
          {PHYSICS_CONSTANTS.map(c => (
            <div key={c.name} className="bento flex items-center justify-between gap-2 px-3 py-2 text-[10.5px]">
              <div className="min-w-0 flex-1">
                <span className="font-bold text-[var(--accent-2)]">{c.symbol}</span>
                <span className="text-[var(--muted)]"> · {c.name}</span>
              </div>
              <b className="shrink-0 font-mono tabular">{c.value}</b>
            </div>
          ))}
        </div>
      )}

      <div className="bento mt-2 flex items-start gap-2 p-3 text-[10px] leading-relaxed">
        <BookOpen size={15} className="shrink-0 text-[var(--accent-2)]" />
        Check symbols, sign conventions, assumptions and units against your prescribed textbook and teacher’s notation before using a formula in an exam.
      </div>
    </Section>
  );
}
