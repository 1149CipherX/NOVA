import { Zap, Play, Star, Lightbulb, Flame } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { SPEED_PHASES, type SpeedPhase } from '@/data/subjects/learn';
import { addXp } from '@/lib/xp';
import { fmtClock, haptic } from '@/lib/utils';
import { Btn, ModuleShell, Progress, useLocalState, type ModuleProps } from '@/components/ui';

const MIXED_BLITZ_PHASE: SpeedPhase = {
  id: 0,
  name: 'Mixed Speed Blitz',
  lesson: [
    'Draws one rapid problem at random across all mental-math phases.',
    'Use estimation first to spot implausible numbers before typing exact digits.',
  ],
  gen: (lvl) => {
    const pick = SPEED_PHASES[Math.floor(Math.random() * SPEED_PHASES.length)];
    return pick.gen(lvl);
  },
};

export function SpeedCalc({ onBack }: ModuleProps) {
  const [mastery, setMastery] = useLocalState<Record<number, { best: number; stars: number; time: number }>>('nova_speed_mastery', {});
  const [active, setActive] = useState<SpeedPhase | null>(null);
  const [qi, setQi] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [input, setInput] = useState('');
  const [showTrick, setShowTrick] = useState(false);
  const [misses, setMisses] = useState<{ q: string; expected: number; got: string }[]>([]);
  const [drill, setDrill] = useState<{ q: string; a: number } | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [finished, setFinished] = useState(false);
  const startRef = useRef(0);
  useEffect(() => {
    if (!active || finished) return;
    const t = setInterval(() => setElapsed(Math.floor((Date.now() - startRef.current) / 1000)), 1000);
    return () => clearInterval(t);
  }, [active, finished]);
  const begin = (p: SpeedPhase) => {
    setActive(p); setQi(0); setScore(0); setStreak(0); setMisses([]); setShowTrick(false); setFinished(false); setElapsed(0);
    startRef.current = Date.now();
    setDrill(p.gen(mastery[p.id]?.stars ?? 0)); setInput('');
  };
  const answer = () => {
    if (!active || !drill || input === '') return;
    const good = Math.abs(Number(input) - drill.a) < 1e-6;
    haptic(good ? 12 : 35);
    const ns = score + (good ? 1 : 0);
    if (good) {
      addXp(2, 'Speed math');
      setStreak(s => s + 1);
    } else {
      setStreak(0);
      setMisses(prev => [...prev, { q: drill.q, expected: drill.a, got: input }]);
    }
    if (qi + 1 >= 10) {
      const stars = ns === 10 ? 3 : ns >= 8 ? 2 : ns >= 6 ? 1 : 0;
      const prev = mastery[active.id];
      setMastery({ ...mastery, [active.id]: { best: Math.max(prev?.best ?? 0, ns), stars: Math.max(prev?.stars ?? 0, stars), time: prev?.time ? Math.min(prev.time, elapsed) : elapsed } });
      setScore(ns); setFinished(true);
      if (stars > (prev?.stars ?? 0)) addXp(15, 'Speed phase mastery');
    } else {
      setScore(ns); setQi(qi + 1); setShowTrick(false); setDrill(active.gen(mastery[active.id]?.stars ?? 0)); setInput('');
    }
  };
  const totalStars = SPEED_PHASES.reduce((acc, p) => acc + (mastery[p.id]?.stars ?? 0), 0);
  const maxStars = SPEED_PHASES.length * 3;
  if (active && finished) {
    const stars = score === 10 ? 3 : score >= 8 ? 2 : score >= 6 ? 1 : 0;
    return (
      <ModuleShell title={active.name} sub="Drill complete" onBack={() => setActive(null)} icon={<Zap size={17} />}>
        <div className="bento-hero anim-pop p-6 text-center">
          <p className="text-[36px] font-bold tabular">{score} / 10</p>
          <div className="my-2 flex justify-center gap-1">{[0, 1, 2].map(i => <Star key={i} size={20} className={i < stars ? 'fill-[var(--warn)] text-[var(--warn)]' : 'text-white/15'} />)}</div>
          <p className="text-[11px] text-[var(--muted)]">{fmtClock(elapsed)} total</p>
        </div>
        {misses.length > 0 && (
          <div className="bento mt-3 p-3">
            <p className="micro mb-1.5 text-[var(--warn)]">Review misses ({misses.length})</p>
            <div className="space-y-1">
              {misses.map((m, idx) => (
                <div key={idx} className="flex items-center justify-between rounded-lg bg-white/[.03] px-2.5 py-1.5 text-[11px]">
                  <span>{m.q} = <b className="text-[var(--ok)]">{m.expected}</b></span>
                  <span className="text-[10px] text-[var(--bad)]">you entered {m.got}</span>
                </div>
              ))}
            </div>
          </div>
        )}
        <div className="mt-3 flex gap-2"><Btn className="flex-1" onClick={() => setActive(null)}>All phases</Btn><Btn variant="grad" className="flex-1" onClick={() => begin(active)}>Run again</Btn></div>
      </ModuleShell>
    );
  }
  if (active && drill) {
    return (
      <ModuleShell title={active.name} sub={`Question ${qi + 1} of 10 · ${fmtClock(elapsed)}`} onBack={() => setActive(null)} icon={<Zap size={17} />}>
        <div className="bento-hero mb-3 p-6 text-center">
          {streak >= 2 && <p className="mb-1 inline-flex items-center gap-1 rounded-full bg-[color-mix(in_srgb,var(--warn)_18%,transparent)] px-2.5 py-0.5 text-[9.5px] font-bold text-[var(--warn)]"><Flame size={11} /> {streak} streak</p>}
          <p className="text-[30px] font-bold tabular">{drill.q} = ?</p>
        </div>
        <form onSubmit={e => { e.preventDefault(); answer(); }} className="flex gap-2">
          <input autoFocus inputMode="decimal" value={input} onChange={e => setInput(e.target.value.replace(/[^0-9.-]/g, ''))} className="field flex-1 text-center text-[16px] tabular" aria-label="Answer" placeholder="answer" />
          <Btn variant="grad" onClick={answer}>Go</Btn>
        </form>
        <div className="mt-2 flex items-center justify-between text-[10px] text-[var(--muted)]">
          <span>score {score} · no calculator</span>
          <button type="button" onClick={() => setShowTrick(v => !v)} className="font-semibold text-[var(--accent-2)]">
            <Lightbulb size={11} className="mr-1 inline" />{showTrick ? 'Hide method' : 'Need the trick?'}
          </button>
        </div>
        {showTrick && active.lesson.length > 0 && (
          <div className="bento mt-2 p-2.5 text-[10.5px] leading-relaxed text-[var(--muted)]">
            {active.lesson[0]}
          </div>
        )}
      </ModuleShell>
    );
  }
  return (
    <ModuleShell title="Speed Calculations" sub={`${SPEED_PHASES.length}-phase mental math course · mixed blitz · trick hints`} onBack={onBack} icon={<Zap size={17} />}>
      <div className="bento-hero mb-3 p-3.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="micro text-[var(--accent-2)]">Mental Math Mastery</p>
            <p className="text-[16px] font-bold tabular">{totalStars} / {maxStars} stars</p>
          </div>
          <Btn small variant="grad" onClick={() => begin(MIXED_BLITZ_PHASE)}><Flame size={12} /> Mixed 10Q Blitz</Btn>
        </div>
        <Progress value={maxStars ? totalStars / maxStars : 0} className="mt-2.5" />
        <p className="mt-1.5 text-[9.5px] text-[var(--muted)]">Learn fast mental shortcuts first, then test under the timer. Earn 3 stars by scoring 10/10.</p>
      </div>
      {SPEED_PHASES.map(p => {
        const m = mastery[p.id];
        return (
          <div key={p.id} className="bento mb-2 p-3.5">
            <div className="mb-1.5 flex items-center justify-between">
              <p className="text-[13px] font-semibold"><span className="mr-1.5 text-[var(--accent-2)]">{p.id}.</span>{p.name}</p>
              <div className="flex gap-0.5">{[0, 1, 2].map(i => <Star key={i} size={12} className={i < (m?.stars ?? 0) ? 'fill-[var(--warn)] text-[var(--warn)]' : 'text-white/15'} />)}</div>
            </div>
            <ul className="mb-2 space-y-1">{p.lesson.map((l, i) => <li key={i} className="text-[10.5px] leading-snug text-[var(--muted)]">• {l}</li>)}</ul>
            <div className="flex items-center justify-between">
              <span className="text-[9px] text-[var(--muted)]">{m ? `best ${m.best}/10 · fastest ${fmtClock(m.time)}` : 'not attempted yet'}</span>
              <Btn small variant="grad" onClick={() => begin(p)}><Play size={11} /> 10-question drill</Btn>
            </div>
          </div>
        );
      })}
    </ModuleShell>
  );
}
