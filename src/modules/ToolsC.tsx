import { Wrench, Copy, Search } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { copyText, sha256Hex, toast, uuidV4 } from '@/lib/utils';
import { Btn, ModuleShell, Slider, Toggle, type ModuleProps } from '@/components/ui';
import { cn } from '@/utils/cn';
import { copyAppLink, novaLocations, openAppLink } from '@/lib/appLinks';
import { detectAndroidCapabilities, getNativeBatteryInfo, getNativeDeviceInfo, getNativeNetworkStatus, nativeShareText, triggerNativeHaptic } from '@/lib/androidBridge';
import { showWebOrSwNotification } from '@/lib/reminders';
import { useBrand } from '@/lib/brand';
import { sfx } from '@/lib/sfx';
import { ToolGpsAndLevel, ToolMicMeter, ToolTorchAndLamp } from './tools/PermissionPowerTools';

/* ================= Utility Toolbox ================= */
function Out({ value, label }: { value: string; label?: string }) {
  return (
    <div className="bento mt-2 p-3">
      {label && <p className="micro mb-1">{label}</p>}
      <p className="break-all font-mono text-[12px] text-[var(--accent-2)]">{value || '—'}</p>
      {value && <button onClick={async () => (await copyText(value)) && toast('Copied')} className="mt-1.5 flex min-h-8 items-center gap-1 text-[10px] font-bold text-[var(--muted)]"><Copy size={11} /> Copy</button>}
    </div>
  );
}
const Field = ({ label, children }: { label: string; children: ReactNode }) => (
  <label className="mb-2 block"><span className="micro mb-1 block">{label}</span>{children}</label>
);

function ToolUuid() {
  const [v, setV] = useState(() => uuidV4());
  return <div><Btn variant="grad" onClick={() => setV(uuidV4())}>Generate UUID v4</Btn><Out value={v} /></div>;
}
function ToolPassword() {
  const [len, setLen] = useState(18);
  const [symbols, setSymbols] = useState(true);
  const [v, setV] = useState('');
  const gen = () => {
    const pool = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789' + (symbols ? '!@#$%^&*_-+=?' : '');
    const arr = new Uint32Array(len);
    crypto.getRandomValues(arr);
    setV([...arr].map(n => pool[n % pool.length]).join(''));
  };
  useEffect(gen, [len, symbols]); // eslint-disable-line react-hooks/exhaustive-deps
  return <div><Slider label="Length" value={len} min={8} max={48} onChange={setLen} /><div className="my-2 flex items-center justify-between"><span className="text-[11px]">Include symbols</span><Toggle checked={symbols} onChange={setSymbols} label="Include symbols" /></div><Btn variant="grad" onClick={gen}>Regenerate</Btn><Out value={v} label={`${len} chars · crypto.getRandomValues`} /></div>;
}
function ToolB64() {
  const b = useBrand();
  const [t, setT] = useState(() => b('NOVA ✦ offline'));
  const [mode, setMode] = useState<'enc' | 'dec'>('enc');
  let out = '';
  try { out = mode === 'enc' ? btoa(unescape(encodeURIComponent(t))) : decodeURIComponent(escape(atob(t.trim()))); } catch { out = '⚠ invalid base64 input'; }
  return <div><ModeTabs mode={mode} setMode={setMode} a="Encode" b="Decode" /><textarea value={t} onChange={e => setT(e.target.value)} rows={3} className="field" aria-label="Base64 input" /><Out value={out} /></div>;
}
function ToolUrl() {
  const [t, setT] = useState('salam duniya & friends?');
  const [mode, setMode] = useState<'enc' | 'dec'>('enc');
  let out = '';
  try { out = mode === 'enc' ? encodeURIComponent(t) : decodeURIComponent(t); } catch { out = '⚠ invalid escape sequence'; }
  return <div><ModeTabs mode={mode} setMode={setMode} a="Encode" b="Decode" /><textarea value={t} onChange={e => setT(e.target.value)} rows={2} className="field" aria-label="URL input" /><Out value={out} /></div>;
}
function ToolHex() {
  const b = useBrand();
  const [t, setT] = useState(() => b('NOVA'));
  const [mode, setMode] = useState<'enc' | 'dec'>('enc');
  let out = '';
  try {
    if (mode === 'enc') {
      out = [...new TextEncoder().encode(t)].map(b => b.toString(16).padStart(2, '0')).join(' ');
    } else {
      const tokens = t.trim().split(/[\s,]+/).filter(Boolean);
      if (!tokens.length || tokens.some(h => !/^[0-9a-f]{1,2}$/i.test(h))) throw new Error('bad hex');
      out = new TextDecoder().decode(new Uint8Array(tokens.map(h => parseInt(h, 16))));
    }
  } catch { out = '⚠ invalid hex (use pairs like 4E 4F 56 41)'; }
  return <div><ModeTabs mode={mode} setMode={setMode} a="Text → hex" b="Hex → text" /><textarea value={t} onChange={e => setT(e.target.value)} rows={2} className="field" aria-label="Hex input" /><Out value={out} /></div>;
}
function ToolBinary() {
  const [t, setT] = useState('Hi');
  const [mode, setMode] = useState<'enc' | 'dec'>('enc');
  let out = '';
  try {
    if (mode === 'enc') {
      out = [...new TextEncoder().encode(t)].map(b => b.toString(2).padStart(8, '0')).join(' ');
    } else {
      const tokens = t.trim().split(/\s+/).filter(Boolean);
      if (!tokens.length || tokens.some(b => !/^[01]{1,8}$/.test(b))) throw new Error('bad bin');
      out = new TextDecoder().decode(new Uint8Array(tokens.map(b => parseInt(b, 2))));
    }
  } catch { out = '⚠ invalid binary (use 8-bit groups of 0 and 1)'; }
  return <div><ModeTabs mode={mode} setMode={setMode} a="Text → binary" b="Binary → text" /><textarea value={t} onChange={e => setT(e.target.value)} rows={2} className="field" aria-label="Binary input" /><Out value={out} /></div>;
}
function ModeTabs({ mode, setMode, a, b }: { mode: 'enc' | 'dec'; setMode: (m: 'enc' | 'dec') => void; a: string; b: string }) {
  return <div className="mb-2 flex gap-1.5"><Btn small variant={mode === 'enc' ? 'grad' : 'ghost'} onClick={() => setMode('enc')}>{a}</Btn><Btn small variant={mode === 'dec' ? 'grad' : 'ghost'} onClick={() => setMode('dec')}>{b}</Btn></div>;
}
function ToolBmi() {
  const [h, setH] = useState('170'); const [w, setW] = useState('62');
  const bmi = Number(w) / Math.pow(Number(h) / 100, 2);
  const ok = isFinite(bmi) && bmi > 5;
  const cat = bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Healthy range' : bmi < 30 ? 'Overweight' : 'Obese';
  return <div><Field label="Height (cm)"><input value={h} onChange={e => setH(e.target.value)} className="field" inputMode="decimal" aria-label="Height in cm" /></Field><Field label="Weight (kg)"><input value={w} onChange={e => setW(e.target.value)} className="field" inputMode="decimal" aria-label="Weight in kg" /></Field><Out value={ok ? `${bmi.toFixed(1)} — ${cat}` : 'enter valid numbers'} label="BMI (screening only, not diagnosis)" /></div>;
}
function ToolEmi() {
  const [p, setP] = useState('500000'); const [r, setR] = useState('12'); const [y, setY] = useState('3');
  const P = Number(p), R = Number(r), Y = Number(y);
  const mr = R / 1200, n = Y * 12;
  const valid = p.trim() !== '' && r.trim() !== '' && y.trim() !== '' && Number.isFinite(P) && Number.isFinite(R) && Number.isFinite(Y) && P > 0 && R >= 0 && Y > 0 && Y <= 60;
  const emi = valid ? (mr === 0 ? P / n : (P * mr * Math.pow(1 + mr, n)) / (Math.pow(1 + mr, n) - 1)) : NaN;
  return <div><Field label="Principal (Rs)"><input value={p} onChange={e => setP(e.target.value)} className="field" inputMode="decimal" aria-label="Principal" /></Field><Field label="Annual rate (%)"><input value={r} onChange={e => setR(e.target.value)} className="field" inputMode="decimal" aria-label="Rate" /></Field><Field label="Years"><input value={y} onChange={e => setY(e.target.value)} className="field" inputMode="numeric" aria-label="Years" /></Field><Out value={valid && isFinite(emi) ? `Rs ${Math.round(emi).toLocaleString()}/month · total Rs ${Math.round(emi * n).toLocaleString()}` : '⚠ Enter positive principal, non-negative rate, and 1–60 years'} label="Monthly instalment" /></div>;
}
function ToolPercent() {
  const [a, setA] = useState('15'); const [b, setB] = useState('240');
  const A = Number(a), B = Number(b);
  const validA = a.trim() !== '' && Number.isFinite(A);
  const validB = b.trim() !== '' && Number.isFinite(B);
  const ratioOk = validA && validB && B !== 0;
  return <div><Field label="X (%)"><input value={a} onChange={e => setA(e.target.value)} className="field" inputMode="decimal" aria-label="Percent" /></Field><Field label="of Y"><input value={b} onChange={e => setB(e.target.value)} className="field" inputMode="decimal" aria-label="Of value" /></Field><Out value={validA && validB ? `${((A * B) / 100).toLocaleString(undefined, { maximumFractionDigits: 6 })}` : '⚠ Enter numeric X and Y'} label={`${a}% of ${b}`} /><Out value={ratioOk ? `${((A / B) * 100).toFixed(2)}%` : '⚠ Y must be non-zero'} label={`${a} is what % of ${b}`} /></div>;
}
function ToolAge() {
  const [dob, setDob] = useState('2008-03-15');
  const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dob);
  const d = parts ? new Date(Number(parts[1]), Number(parts[2]) - 1, Number(parts[3])) : new Date(dob);
  const now = new Date();
  let years = now.getFullYear() - d.getFullYear();
  const before = now.getMonth() < d.getMonth() || (now.getMonth() === d.getMonth() && now.getDate() < d.getDate());
  if (before) years--;
  const days = Math.floor((now.getTime() - d.getTime()) / 86400000);
  return <div><Field label="Date of birth"><input type="date" value={dob} onChange={e => setDob(e.target.value)} className="field" aria-label="Date of birth" /></Field><Out value={isFinite(days) && days >= 0 ? `${years} years · ${days.toLocaleString()} days · ${(days * 24).toLocaleString()} hours alive` : '⚠ Pick a valid past date'} /></div>;
}
function ToolTemp() {
  const [c, setC] = useState('37');
  const n = Number(c);
  const ok = c.trim() !== '' && Number.isFinite(n) && n >= -273.15;
  return <div><Field label="Celsius"><input value={c} onChange={e => setC(e.target.value)} className="field" inputMode="decimal" aria-label="Celsius" /></Field><Out value={ok ? `${(n * 9 / 5 + 32).toFixed(1)} °F · ${(n + 273.15).toFixed(2)} K` : '⚠ Enter valid temperature ≥ -273.15 °C'} /></div>;
}
function ToolLength() {
  const [v, setV] = useState('5'); const [unit, setUnit] = useState('km');
  const meters: Record<string, number> = { mm: 0.001, cm: 0.01, m: 1, km: 1000, inch: 0.0254, ft: 0.3048, yd: 0.9144, mile: 1609.344 };
  const n = Number(v);
  const ok = v.trim() !== '' && Number.isFinite(n) && n >= 0;
  const m = ok ? n * meters[unit] : 0;
  return <div><div className="flex gap-2"><input value={v} onChange={e => setV(e.target.value)} className="field flex-1" inputMode="decimal" aria-label="Length value" /><select value={unit} onChange={e => setUnit(e.target.value)} className="field w-24" aria-label="Unit">{Object.keys(meters).map(u => <option key={u}>{u}</option>)}</select></div><Out value={ok ? Object.keys(meters).map(u => `${(m / meters[u]).toLocaleString(undefined, { maximumFractionDigits: 4 })} ${u}`).join(' · ') : '⚠ Enter a non-negative length'} /></div>;
}
function ToolWeight() {
  const [v, setV] = useState('70'); const [unit, setUnit] = useState('kg');
  const grams: Record<string, number> = { g: 1, kg: 1000, lb: 453.592, oz: 28.3495, tola: 11.6638 };
  const n = Number(v);
  const ok = v.trim() !== '' && Number.isFinite(n) && n >= 0;
  const g = ok ? n * grams[unit] : 0;
  return <div><div className="flex gap-2"><input value={v} onChange={e => setV(e.target.value)} className="field flex-1" inputMode="decimal" aria-label="Weight value" /><select value={unit} onChange={e => setUnit(e.target.value)} className="field w-24" aria-label="Unit">{Object.keys(grams).map(u => <option key={u}>{u}</option>)}</select></div><Out value={ok ? Object.keys(grams).map(u => `${(g / grams[u]).toLocaleString(undefined, { maximumFractionDigits: 4 })} ${u}`).join(' · ') : '⚠ Enter a non-negative weight'} /></div>;
}
function ToolWords() {
  const [t, setT] = useState('The quick brown fox jumps over the lazy dog.');
  const words = t.trim() ? t.trim().split(/\s+/).length : 0;
  const sentences = t.split(/[.!?]+/).filter(s => s.trim()).length;
  return <div><textarea value={t} onChange={e => setT(e.target.value)} rows={4} className="field" aria-label="Text to count" /><Out value={`${t.length} chars · ${words} words · ${sentences} sentences · ~${Math.max(1, Math.round(words / 200))} min read`} /></div>;
}
function ToolCase() {
  const [t, setT] = useState('nova offline super app');
  return <div><textarea value={t} onChange={e => setT(e.target.value)} rows={2} className="field" aria-label="Text to convert" /><Out value={t.toUpperCase()} label="UPPER" /><Out value={t.toLowerCase()} label="lower" /><Out value={t.replace(/\b\w/g, c => c.toUpperCase())} label="Title Case" /><Out value={t.trim().toLowerCase().split(/\s+/).map((w, i) => i === 0 ? w : w[0]?.toUpperCase() + w.slice(1)).join('')} label="camelCase" /></div>;
}
function ToolSlug() {
  const [t, setT] = useState('My HSSC-II Revision Plan (2027)!');
  return <div><input value={t} onChange={e => setT(e.target.value)} className="field" aria-label="Text to slugify" /><Out value={t.toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_]+/g, '-')} /></div>;
}
function ToolSha() {
  const [t, setT] = useState('integrity check');
  const [h, setH] = useState('');
  useEffect(() => { void sha256Hex(new TextEncoder().encode(t).buffer as ArrayBuffer).then(setH); }, [t]);
  return <div><textarea value={t} onChange={e => setT(e.target.value)} rows={2} className="field" aria-label="Text to hash" /><Out value={h} label="SHA-256 (WebCrypto, local)" /></div>;
}
function ToolRandom() {
  const [lo, setLo] = useState('1'); const [hi, setHi] = useState('100'); const [out, setOut] = useState('');
  return <div><div className="flex gap-2"><input value={lo} onChange={e => setLo(e.target.value)} className="field" inputMode="numeric" aria-label="Minimum" /><input value={hi} onChange={e => setHi(e.target.value)} className="field" inputMode="numeric" aria-label="Maximum" /></div><Btn variant="grad" className="mt-2" onClick={() => { const a = Math.ceil(Number(lo)), b = Math.floor(Number(hi)); if (!Number.isFinite(a) || !Number.isFinite(b) || a > b) { setOut('⚠ Minimum must be less than or equal to Maximum'); return; } const arr = new Uint32Array(5); crypto.getRandomValues(arr); setOut([...arr].map(n => a + (n % (b - a + 1))).join('  ·  ')); }}>Draw 5 numbers</Btn><Out value={out} /></div>;
}
function ToolTimestamp() {
  const [ts, setTs] = useState(String(Math.floor(Date.now() / 1000)));
  const d = new Date(Number(ts) * 1000);
  return <div><Field label="Unix timestamp (seconds)"><input value={ts} onChange={e => setTs(e.target.value)} className="field" inputMode="numeric" aria-label="Unix timestamp" /></Field><Btn small onClick={() => setTs(String(Math.floor(Date.now() / 1000)))}>Now</Btn><Out value={isFinite(d.getTime()) ? `${d.toLocaleString()} · ISO ${d.toISOString()}` : 'invalid'} /></div>;
}
function ToolColor() {
  const [hex, setHex] = useState('#8b5cf6');
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  let out = 'enter #rrggbb';
  if (m) {
    const n = parseInt(m[1], 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    const rn = r / 255, gn = g / 255, bn = b / 255;
    const mx = Math.max(rn, gn, bn), mn = Math.min(rn, gn, bn);
    let h = 0;
    if (mx !== mn) { const dd = mx - mn; h = mx === rn ? ((gn - bn) / dd + (gn < bn ? 6 : 0)) : mx === gn ? (bn - rn) / dd + 2 : (rn - gn) / dd + 4; h *= 60; }
    const l = (mx + mn) / 2, s = mx === mn ? 0 : (mx - mn) / (1 - Math.abs(2 * l - 1));
    out = `rgb(${r}, ${g}, ${b}) · hsl(${Math.round(h)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
  }
  return <div><div className="flex items-center gap-2"><input type="color" value={m ? '#' + m[1] : '#8b5cf6'} onChange={e => setHex(e.target.value)} className="h-11 w-14 rounded" aria-label="Pick colour" /><input value={hex} onChange={e => setHex(e.target.value)} className="field flex-1 font-mono" aria-label="Hex colour" /></div><Out value={out} /></div>;
}
function ToolRoman() {
  const [v, setV] = useState('2027');
  const n = Math.floor(Number(v));
  let out = 'enter 1–3999';
  if (n >= 1 && n <= 3999) {
    const map: [number, string][] = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
    let x = n; out = '';
    for (const [k, s] of map) while (x >= k) { out += s; x -= k; }
  }
  return <div><Field label="Number"><input value={v} onChange={e => setV(e.target.value)} className="field" inputMode="numeric" aria-label="Number to convert" /></Field><Out value={out} label="Roman numeral" /></div>;
}
function ToolCountdown() {
  const [date, setDate] = useState('2027-05-15');
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const diff = new Date(date + 'T00:00:00').getTime() - now;
  const d = Math.max(0, Math.floor(diff / 86400000)), h = Math.max(0, Math.floor(diff / 3600000) % 24), mnt = Math.max(0, Math.floor(diff / 60000) % 60), s = Math.max(0, Math.floor(diff / 1000) % 60);
  return <div><Field label="Target date"><input type="date" value={date} onChange={e => setDate(e.target.value)} className="field" aria-label="Countdown date" /></Field><Out value={diff > 0 ? `${d}d ${h}h ${mnt}m ${s}s` : 'That date has arrived.'} /></div>;
}

/* ── Study-oriented additions ── */
function ToolBase() {
  const [v, setV] = useState('255'); const [from, setFrom] = useState(10);
  const n = parseInt(v.trim(), from);
  const ok = v.trim() !== '' && Number.isFinite(n) && n >= 0 && n.toString(from).toUpperCase() === v.trim().toUpperCase().replace(/^0+(?=.)/, '');
  return <div>
    <div className="mb-2 flex gap-1.5">{[2, 8, 10, 16].map(b => <button key={b} onClick={() => setFrom(b)} className={cn('min-h-9 flex-1 rounded-lg border text-[11px] font-bold', from === b ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}>Base {b}</button>)}</div>
    <Field label={`Value in base ${from}`}><input value={v} onChange={e => setV(e.target.value)} className="field font-mono" autoCapitalize="characters" aria-label="Value" /></Field>
    {ok ? <><Out label="Binary" value={n.toString(2)} /><Out label="Octal" value={n.toString(8)} /><Out label="Decimal" value={n.toString(10)} /><Out label="Hexadecimal" value={n.toString(16).toUpperCase()} /></> : <p className="micro mt-2">Enter a valid base-{from} number.</p>}
  </div>;
}
function ToolQuadratic() {
  const [a, setA] = useState('1'); const [b, setB] = useState('-5'); const [c, setC] = useState('6');
  const A = Number(a), B = Number(b), C = Number(c);
  let out = 'Enter numeric a, b, c (a ≠ 0).';
  if ([A, B, C].every(Number.isFinite) && A !== 0) {
    const d = B * B - 4 * A * C;
    const f = (x: number) => String(Math.round(x * 1e6) / 1e6);
    if (d > 0) out = `Two real roots: x = ${f((-B + Math.sqrt(d)) / (2 * A))} and x = ${f((-B - Math.sqrt(d)) / (2 * A))}  (D = ${f(d)})`;
    else if (d === 0) out = `One repeated root: x = ${f(-B / (2 * A))}  (D = 0)`;
    else out = `Complex roots: x = ${f(-B / (2 * A))} ± ${f(Math.sqrt(-d) / (2 * Math.abs(A)))}i  (D = ${f(d)})`;
  }
  return <div>
    <p className="micro mb-2">ax² + bx + c = 0</p>
    <div className="grid grid-cols-3 gap-1.5">{[['a', a, setA], ['b', b, setB], ['c', c, setC]].map(([k, val, set]) => <Field key={k as string} label={k as string}><input value={val as string} onChange={e => (set as (x: string) => void)(e.target.value)} className="field" inputMode="decimal" aria-label={`Coefficient ${k}`} /></Field>)}</div>
    <Out label="Solution (discriminant method)" value={out} />
  </div>;
}
function ToolGcdLcm() {
  const [x, setX] = useState('36'); const [y, setY] = useState('48');
  const gcd = (p: number, q: number): number => (q === 0 ? Math.abs(p) : gcd(q, p % q));
  const X = Math.trunc(Number(x)), Y = Math.trunc(Number(y));
  const ok = Number.isFinite(X) && Number.isFinite(Y) && X > 0 && Y > 0;
  return <div>
    <Field label="First number"><input value={x} onChange={e => setX(e.target.value)} className="field" inputMode="numeric" aria-label="First number" /></Field>
    <Field label="Second number"><input value={y} onChange={e => setY(e.target.value)} className="field" inputMode="numeric" aria-label="Second number" /></Field>
    <Out label="HCF (GCD)" value={ok ? String(gcd(X, Y)) : ''} /><Out label="LCM" value={ok ? String(X / gcd(X, Y) * Y) : ''} />
  </div>;
}
function ToolMarks() {
  const [rows, setRows] = useState([{ n: 'Physics', o: '78', t: '100' }, { n: 'Maths', o: '84', t: '100' }, { n: 'Computer', o: '71', t: '75' }]);
  const set = (i: number, k: 'n' | 'o' | 't', val: string) => setRows(r => r.map((x, j) => (j === i ? { ...x, [k]: val } : x)));
  const O = rows.reduce((s, r) => s + (Number(r.o) || 0), 0), T = rows.reduce((s, r) => s + (Number(r.t) || 0), 0);
  return <div>
    {rows.map((r, i) => <div key={i} className="mb-1.5 grid grid-cols-[1fr_64px_64px] gap-1.5">
      <input value={r.n} onChange={e => set(i, 'n', e.target.value)} className="field" aria-label={`Subject ${i + 1}`} />
      <input value={r.o} onChange={e => set(i, 'o', e.target.value)} className="field" inputMode="decimal" aria-label={`Marks obtained ${i + 1}`} />
      <input value={r.t} onChange={e => set(i, 't', e.target.value)} className="field" inputMode="decimal" aria-label={`Total marks ${i + 1}`} />
    </div>)}
    <div className="flex gap-1.5"><Btn onClick={() => setRows(r => [...r, { n: `Subject ${r.length + 1}`, o: '', t: '100' }])}>+ Subject</Btn>{rows.length > 1 && <Btn onClick={() => setRows(r => r.slice(0, -1))}>Remove last</Btn>}</div>
    <Out label="Aggregate" value={T > 0 ? `${O} / ${T} = ${(O / T * 100).toFixed(2)}%` : ''} />
  </div>;
}
const TOOLS: { id: string; name: string; cat: string; el: () => ReactNode }[] = [
  { id: 'uuid', name: 'UUID generator', cat: 'Generate', el: () => <ToolUuid /> },
  { id: 'pass', name: 'Password generator', cat: 'Generate', el: () => <ToolPassword /> },
  { id: 'rand', name: 'Random numbers', cat: 'Generate', el: () => <ToolRandom /> },
  { id: 'b64', name: 'Base64', cat: 'Convert', el: () => <ToolB64 /> },
  { id: 'url', name: 'URL encode', cat: 'Convert', el: () => <ToolUrl /> },
  { id: 'hex', name: 'Text ↔ hex', cat: 'Convert', el: () => <ToolHex /> },
  { id: 'bin', name: 'Text ↔ binary', cat: 'Convert', el: () => <ToolBinary /> },
  { id: 'temp', name: 'Temperature', cat: 'Convert', el: () => <ToolTemp /> },
  { id: 'len', name: 'Length units', cat: 'Convert', el: () => <ToolLength /> },
  { id: 'wt', name: 'Weight units', cat: 'Convert', el: () => <ToolWeight /> },
  { id: 'roman', name: 'Roman numerals', cat: 'Convert', el: () => <ToolRoman /> },
  { id: 'color', name: 'Colour converter', cat: 'Convert', el: () => <ToolColor /> },
  { id: 'ts', name: 'Timestamp', cat: 'Convert', el: () => <ToolTimestamp /> },
  { id: 'bmi', name: 'BMI', cat: 'Calculate', el: () => <ToolBmi /> },
  { id: 'emi', name: 'EMI / loan', cat: 'Calculate', el: () => <ToolEmi /> },
  { id: 'pct', name: 'Percentage', cat: 'Calculate', el: () => <ToolPercent /> },
  { id: 'age', name: 'Age calculator', cat: 'Calculate', el: () => <ToolAge /> },
  { id: 'cd', name: 'Countdown', cat: 'Calculate', el: () => <ToolCountdown /> },
  { id: 'words', name: 'Word counter', cat: 'Text', el: () => <ToolWords /> },
  { id: 'case', name: 'Case converter', cat: 'Text', el: () => <ToolCase /> },
  { id: 'slug', name: 'Slugify', cat: 'Text', el: () => <ToolSlug /> },
  { id: 'sha', name: 'SHA-256 text', cat: 'Text', el: () => <ToolSha /> },
  { id: 'base', name: 'Number base converter', cat: 'Convert', el: () => <ToolBase /> },
  { id: 'quadratic', name: 'Quadratic solver', cat: 'Calculate', el: () => <ToolQuadratic /> },
  { id: 'gcdlcm', name: 'HCF & LCM', cat: 'Calculate', el: () => <ToolGcdLcm /> },
  { id: 'marks', name: 'Marks aggregate', cat: 'Calculate', el: () => <ToolMarks /> },
  { id: 'torch', name: 'Flashlight & Lamp', cat: 'Power', el: () => <ToolTorchAndLamp /> },
  { id: 'micmeter', name: 'Mic dB Meter & Tuner', cat: 'Power', el: () => <ToolMicMeter /> },
  { id: 'gpslevel', name: 'GPS Radar & Level', cat: 'Power', el: () => <ToolGpsAndLevel /> },
];

type HubId = 'links' | 'device' | 'share' | 'notify' | 'haptic';
const HUB_IDS: HubId[] = ['links', 'device', 'share', 'notify', 'haptic'];
const HUB_META: Record<HubId, { title: string; sub: string }> = {
  links: { title: 'Deep-Link Explorer', sub: 'Every NOVA screen has a copyable link' },
  device: { title: 'Device Pulse', sub: 'Battery, network & native bridge health' },
  share: { title: 'Share & Clipboard', sub: 'Native share sheet and clean copy' },
  notify: { title: 'Notification Tester', sub: 'Send a real, deep-linked alert' },
  haptic: { title: 'Sensors & Haptics', sub: 'Vibration, sensors and keep-awake' },
};

function DeepLinkExplorer() {
  const [q, setQ] = useState('');
  const [group, setGroup] = useState<string>('All');
  const all = novaLocations();
  const groups = ['All', ...Array.from(new Set(all.map(l => l.group)))];
  const list = all.filter(l =>
    (group === 'All' || l.group === group) &&
    (!q.trim() || `${l.label} ${l.hint} ${l.key}`.toLowerCase().includes(q.trim().toLowerCase())),
  );
  return (
    <div>
      <div className="relative mb-2">
        <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search every screen & sub-screen…" aria-label="Search app links" className="field pl-8" />
      </div>
      <div className="no-scrollbar mb-2 flex gap-1.5 overflow-x-auto">
        {groups.map(g => (
          <button key={g} type="button" onClick={() => setGroup(g)} className={cn('min-h-8 shrink-0 rounded-lg border px-2.5 text-[10px] font-bold', group === g ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}>{g}</button>
        ))}
      </div>
      <p className="mb-2 text-[9.5px] text-[var(--muted)]">Tap a screen to jump there, or copy its canonical <code>#module/target</code> link for notifications, notes and sharing.</p>
      {list.map(l => (
        <div key={l.key} className="bento bento-row mb-1.5">
          <button type="button" onClick={() => openAppLink(l.module, l.target)} className="min-w-0 flex-1 text-left">
            <p className="truncate text-[11.5px] font-semibold">{l.label}</p>
            <p className="truncate text-[9px] text-[var(--muted)]"><code>#{l.key}</code> · {l.hint}</p>
          </button>
          <button type="button" aria-label={`Copy link to ${l.label}`} onClick={() => void copyAppLink(l.module, l.target)} className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-white/10 text-[var(--muted)] hover:text-[var(--accent-2)]">
            <Copy size={12} />
          </button>
        </div>
      ))}
      {list.length === 0 && <p className="bento p-3 text-center text-[10.5px] text-[var(--muted)]">No screen matches “{q}”.</p>}
    </div>
  );
}

function DevicePulse() {
  const b = useBrand();
  const caps = detectAndroidCapabilities();
  const [battery, setBattery] = useState<{ levelPct: number; charging: boolean } | null>(null);
  const [network, setNetwork] = useState<{ connected: boolean; connectionType: string } | null>(null);
  const [device, setDevice] = useState<{ model?: string; manufacturer?: string; osVersion?: string; platform?: string; webViewVersion?: string } | null>(null);
  useEffect(() => {
    let alive = true;
    void getNativeBatteryInfo().then(b => { if (alive) setBattery(b); });
    void getNativeNetworkStatus().then(n => { if (alive) setNetwork(n); });
    void getNativeDeviceInfo().then(d => { if (alive) setDevice(d); });
    return () => { alive = false; };
  }, []);
  const rows: [string, string][] = [
    ['Runtime', caps.hasCapacitor ? 'Capacitor Android app' : caps.hasAppMint ? 'AppMint Android app' : caps.hasWebToApk ? 'WebToApk hybrid app' : caps.isAndroidWebView ? b('NOVA Android app') : 'Desktop / mobile app'],
    ['Device', device?.model ? `${device.manufacturer ? `${device.manufacturer} ` : ''}${device.model}${device.osVersion ? ` · Android ${device.osVersion}` : ''}` : 'Native bridge not detected'],
    ['Battery', battery ? `${battery.levelPct}%${battery.charging ? ' · charging' : ''}` : 'Unavailable'],
    ['Network', network ? `${network.connected ? 'Online' : 'Offline'}${network.connectionType ? ` · ${network.connectionType}` : ''}` : (typeof navigator !== 'undefined' && navigator.onLine ? 'Online (browser signal)' : 'Offline')],
    ['Native share', caps.hasFilesystem || caps.hasShare ? 'Native file & share bridges ready' : 'Web Share / clipboard fallback'],
  ];
  return (
    <div>
      {rows.map(([k, v]) => (
        <div key={k} className="bento bento-row mb-1.5">
          <div className="min-w-0 flex-1"><p className="text-[9px] uppercase tracking-wider text-[var(--muted)]">{k}</p><p className="truncate text-[11.5px] font-semibold">{v}</p></div>
        </div>
      ))}
      <div className="mt-2 flex gap-1.5">
        <Btn small className="flex-1" onClick={() => { void copyText(rows.map(([k, v]) => `${k}: ${v}`).join('\n')); toast('Device report copied'); }}><Copy size={12} /> Copy report</Btn>
        <Btn small variant="ghost" onClick={() => triggerNativeHaptic(30)}>Test haptic</Btn>
      </div>
    </div>
  );
}

function ShareClipboard() {
  const b = useBrand();
  const [text, setText] = useState(() => b('NOVA · every screen has a link. Open Media Player → Recaps.'));
  return (
    <div>
      <textarea value={text} onChange={e => setText(e.target.value)} rows={4} className="field mb-2" aria-label="Text to share" />
      <div className="flex gap-1.5">
        <Btn small variant="grad" className="flex-1" onClick={() => { void nativeShareText({ title: b('NOVA'), text }).then(r => toast(r === 'failed' ? 'Share cancelled' : 'Shared')); }}>Share</Btn>
        <Btn small className="flex-1" onClick={() => { void copyText(text); toast('Copied'); }}><Copy size={12} /> Copy</Btn>
      </div>
      <p className="mt-2 text-[9px] leading-relaxed text-[var(--muted)]">Uses the Android share sheet when the APK exposes it, otherwise the system Web Share API and clipboard.</p>
    </div>
  );
}

function NotificationTester() {
  const b = useBrand();
  const [title, setTitle] = useState(() => b('NOVA test alert'));
  const [body, setBody] = useState('Tap to open Media Player → Recaps.');
  return (
    <div>
      <input value={title} onChange={e => setTitle(e.target.value)} className="field mb-2" aria-label="Notification title" />
      <textarea value={body} onChange={e => setBody(e.target.value)} rows={3} className="field mb-2" aria-label="Notification body" />
      <div className="flex gap-1.5">
        <Btn small variant="grad" className="flex-1" onClick={async () => {
          try { if ('Notification' in window && Notification.permission === 'default') await Notification.requestPermission(); } catch { /* WebView */ }
          showWebOrSwNotification(title || b('NOVA test alert'), body || 'Tap to open.', 'nova-toolbox-test', 'media', 'recaps');
          toast('Test notification posted', { body: 'Tapping it opens Media Player → Recaps.' });
        }}>Send deep-linked alert</Btn>
        <Btn small className="flex-1" onClick={() => openAppLink('settings', 'reminders')}>Notification settings</Btn>
      </div>
      <p className="mt-2 text-[9px] leading-relaxed text-[var(--muted)]">Alerts carry <code>#media/recaps</code> so a tap always lands on the recap screen, even after a cold start.</p>
    </div>
  );
}

function SensorHaptics() {
  const [kept, setKept] = useState(false);
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-1.5">
        {[12, 30, 60, 120].map(ms => (
          <Btn key={ms} small onClick={() => { sfx('tap'); triggerNativeHaptic(ms); try { navigator.vibrate?.(ms); } catch { /* ignore */ } }}>{ms} ms</Btn>
        ))}
      </div>
      <Btn small onClick={() => { try { navigator.vibrate?.([30, 60, 30, 60, 120]); } catch { /* ignore */ } triggerNativeHaptic(80); }}>Pattern pulse</Btn>
      <Toggle checked={kept} onChange={async v => {
        setKept(v);
        try {
          const w = navigator as Navigator & { wakeLock?: { request: (t: 'screen') => Promise<{ release: () => Promise<void> }> } };
          if (v && w.wakeLock) { const lock = await w.wakeLock.request('screen'); toast('Screen stay-awake on'); setTimeout(() => { void lock.release().catch(() => undefined); }, 30000); }
        } catch { toast('Keep-awake is unavailable on this device'); }
      }} label="Keep screen awake for 30s" />
      <p className="text-[9px] text-[var(--muted)]">Haptics route through the native Android vibrator when present, then the Web Vibration API.</p>
    </div>
  );
}

function ToolboxHub({ hub }: { hub: HubId }) {
  if (hub === 'links') return <DeepLinkExplorer />;
  if (hub === 'device') return <DevicePulse />;
  if (hub === 'share') return <ShareClipboard />;
  if (hub === 'notify') return <NotificationTester />;
  return <SensorHaptics />;
}

export function Toolbox({ onBack, target }: ModuleProps) {
  const b = useBrand();
  const hub = target && (HUB_IDS as string[]).includes(target) ? (target as HubId) : null;
  const [sel, setSel] = useState<string | null>(target && TOOLS.some(t => t.id === target) ? target : null);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('All');
  const tool = TOOLS.find(t => t.id === sel);
  if (hub) {
    return (
      <ModuleShell title={HUB_META[hub].title} sub={b(HUB_META[hub].sub)} onBack={onBack} icon={<Wrench size={17} />}>
        <ToolboxHub hub={hub} />
        <div className="mt-3 flex flex-wrap gap-1.5">
          {HUB_IDS.filter(h => h !== hub).map(h => (
            <button key={h} type="button" onClick={() => openAppLink('toolbox', h)} className="rounded-lg border border-white/10 px-2 py-1 text-[9.5px] font-semibold text-[var(--muted)] hover:text-[var(--ink)]">{HUB_META[h].title}</button>
          ))}
        </div>
      </ModuleShell>
    );
  }
  if (tool) {
    return (
      <ModuleShell title={tool.name} sub={`Toolbox · ${tool.cat}`} onBack={() => setSel(null)} icon={<Wrench size={17} />}>
        <div className="bento p-4">{tool.el()}</div>
      </ModuleShell>
    );
  }
  const list = TOOLS.filter(t => (cat === 'All' || t.cat === cat) && t.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <ModuleShell title="Utility Toolbox" sub={`${TOOLS.length} tools · all offline`} onBack={onBack} icon={<Wrench size={17} />}>
      <div className="mb-2 grid grid-cols-2 gap-1.5">
        {HUB_IDS.map(h => (
          <button key={h} type="button" onClick={() => openAppLink('toolbox', h)} className="bento bento-tile p-2.5 text-left">
            <p className="text-[10.5px] font-semibold">{HUB_META[h].title}</p>
            <p className="text-[8px] uppercase tracking-wider text-[var(--muted)]">{b(HUB_META[h].sub)}</p>
          </button>
        ))}
      </div>
      <div className="relative mb-2">
        <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search tools…" className="field pl-8" aria-label="Search tools" />
      </div>
      <div className="no-scrollbar mb-3 flex gap-1.5 overflow-x-auto">
        {['All', 'Power', 'Generate', 'Convert', 'Calculate', 'Text'].map(c => (
          <button key={c} onClick={() => setCat(c)} className={cn('min-h-9 shrink-0 rounded-lg border px-3 text-[10.5px] font-bold', cat === c ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}>{c}</button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-1.5">
        {list.map(t => (
          <button key={t.id} onClick={() => setSel(t.id)} className="bento bento-tile p-3 text-left">
            <p className="text-[11.5px] font-semibold">{t.name}</p>
            <p className="text-[8.5px] uppercase tracking-wider text-[var(--muted)]">{t.cat}</p>
          </button>
        ))}
      </div>
    </ModuleShell>
  );
}
