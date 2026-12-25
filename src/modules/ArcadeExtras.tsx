// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · ARCADE EXPANSION PACK (Flappy Nova, Neon Breaker, Color Flood, Math Blitz)
// ═════════════════════════════════════════════════════════════════════════════
import { Play, RotateCcw, Zap } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { sfx } from '@/lib/sfx';
import { addXp } from '@/lib/xp';
import { haptic } from '@/lib/utils';
import { Btn, Chip } from '@/components/ui';

/* ── 14. Flappy Nova (60fps Canvas Pipe Flight) ───────────────────────────── */
export function FlappyNovaGame({ onBest, best }: { onBest: (s: number) => void; best: number }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<'idle' | 'run' | 'over'>('idle');
  const [score, setScore] = useState(0);
  const stateRef = useRef({ y: 120, vy: 0, pipes: [] as { x: number; gapY: number; passed: boolean }[], score: 0, frame: 0 });
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  const start = useCallback(() => {
    stateRef.current = { y: 130, vy: -4.2, pipes: [{ x: 300, gapY: 115, passed: false }], score: 0, frame: 0 };
    setScore(0);
    setPhase('run');
    sfx('tap', true);
  }, []);

  const flap = useCallback(() => {
    if (phaseRef.current !== 'run') { start(); return; }
    stateRef.current.vy = -5.2;
    sfx('tick', true);
  }, [start]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName)) return;
      if (e.code === 'Space' || e.key === 'ArrowUp') { e.preventDefault(); flap(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [flap]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let raf = 0;
    const W = 320;
    const H = 260;

    const loop = () => {
      const st = stateRef.current;
      ctx.fillStyle = '#070b18';
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(56,189,248,0.08)';
      for (let gx = 0; gx < W; gx += 32) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke(); }
      for (let gy = 0; gy < H; gy += 32) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke(); }

      if (phaseRef.current === 'run') {
        st.frame += 1;
        st.vy = Math.min(7.2, st.vy + 0.27);
        st.y += st.vy;
        if (st.frame % 68 === 0) {
          st.pipes.push({ x: W + 24, gapY: 56 + Math.random() * (H - 130), passed: false });
        }
        const shipX = 68;
        const shipR = 11;
        const gapHalf = 46;
        let dead = st.y - shipR < 0 || st.y + shipR > H;

        for (const p of st.pipes) {
          p.x -= 2.35;
          if (!p.passed && p.x + 26 < shipX) {
            p.passed = true;
            st.score += 1;
            setScore(st.score);
            sfx('xp', true);
          }
          if (shipX + shipR > p.x && shipX - shipR < p.x + 30) {
            if (st.y - shipR < p.gapY - gapHalf || st.y + shipR > p.gapY + gapHalf) dead = true;
          }
        }
        st.pipes = st.pipes.filter(p => p.x > -40);

        if (dead) {
          phaseRef.current = 'over';
          setPhase('over');
          sfx('error', true);
          if (st.score > 0) {
            onBest(st.score);
            addXp(Math.min(18, st.score + 2), 'Flappy Nova');
          }
        }
      }

      const gapHalf = 46;
      for (const p of stateRef.current.pipes) {
        const g = ctx.createLinearGradient(p.x, 0, p.x + 30, 0);
        g.addColorStop(0, '#0ea5e9');
        g.addColorStop(1, '#8b5cf6');
        ctx.fillStyle = g;
        ctx.fillRect(p.x, 0, 30, Math.max(0, p.gapY - gapHalf));
        ctx.fillRect(p.x, p.gapY + gapHalf, 30, H - (p.gapY + gapHalf));
      }

      const sy = stateRef.current.y;
      ctx.save();
      ctx.translate(68, sy);
      ctx.fillStyle = '#22d3ee';
      ctx.beginPath();
      ctx.arc(0, 0, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(3, -3, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      raf = window.requestAnimationFrame(loop);
    };
    raf = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(raf);
  }, [onBest]);

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <Chip tone="accent">Score {score}</Chip>
        <Chip>Best {best}</Chip>
        <Btn small onClick={start}><RotateCcw size={12} /> {phase === 'run' ? 'Restart' : 'Start'}</Btn>
      </div>
      <div className="relative mx-auto w-full max-w-[340px] overflow-hidden rounded-xl border border-white/15">
        <canvas
          ref={canvasRef}
          width={320}
          height={260}
          onPointerDown={e => { e.preventDefault(); flap(); }}
          className="block h-auto w-full touch-none select-none"
          aria-label="Flappy Nova canvas"
        />
        {phase !== 'run' && (
          <div className="pointer-events-none absolute inset-0 grid place-items-center bg-black/55">
            <div className="text-center">
              <p className="text-[15px] font-bold text-white">{phase === 'over' ? `Crashed · Score ${score}` : 'Flappy Nova'}</p>
              <p className="mt-1 text-[10px] text-cyan-200">Tap anywhere or press Space to fly</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── 15. Neon Breaker (Breakout Arcade) ───────────────────────────────────── */
export function NeonBreakerGame({ onBest, best }: { onBest: (s: number) => void; best: number }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<'idle' | 'run' | 'over' | 'won'>('idle');
  const [score, setScore] = useState(0);
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const simRef = useRef({
    px: 130, bx: 160, by: 205, vx: 2.5, vy: -2.8, score: 0,
    bricks: [] as { x: number; y: number; w: number; h: number; color: string; alive: boolean }[],
  });

  const initBricks = () => {
    const colors = ['#f43f5e', '#f59e0b', '#22d3ee', '#a855f7'];
    const list: { x: number; y: number; w: number; h: number; color: string; alive: boolean }[] = [];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 7; c++) {
        list.push({ x: 10 + c * 44, y: 24 + r * 20, w: 38, h: 13, color: colors[r], alive: true });
      }
    }
    return list;
  };

  const start = useCallback(() => {
    simRef.current = { px: 126, bx: 160, by: 205, vx: 2.5 * (Math.random() > 0.5 ? 1 : -1), vy: -2.8, score: 0, bricks: initBricks() };
    setScore(0);
    setPhase('run');
    sfx('tap', true);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let raf = 0;
    const W = 320;
    const H = 250;

    const tick = () => {
      const s = simRef.current;
      if (s.bricks.length === 0) s.bricks = initBricks();
      ctx.fillStyle = '#070a14';
      ctx.fillRect(0, 0, W, H);

      if (phaseRef.current === 'run') {
        s.bx += s.vx;
        s.by += s.vy;
        if (s.bx < 6 || s.bx > W - 6) { s.vx *= -1; s.bx = Math.max(6, Math.min(W - 6, s.bx)); sfx('tick'); }
        if (s.by < 6) { s.vy *= -1; s.by = 6; sfx('tick'); }

        const py = H - 20;
        if (s.vy > 0 && s.by >= py - 6 && s.by <= py + 8 && s.bx >= s.px - 4 && s.bx <= s.px + 72) {
          const hit = (s.bx - (s.px + 34)) / 36;
          s.vx = Math.max(-4.5, Math.min(4.5, hit * 4.2));
          s.vy = -Math.min(4.4, Math.abs(s.vy) * 1.02);
          sfx('tap', true);
        }

        let remain = 0;
        for (const b of s.bricks) {
          if (!b.alive) continue;
          if (s.bx + 5 > b.x && s.bx - 5 < b.x + b.w && s.by + 5 > b.y && s.by - 5 < b.y + b.h) {
            b.alive = false;
            s.vy *= -1;
            s.score += 10;
            setScore(s.score);
            sfx('xp', true);
          } else {
            remain += 1;
          }
        }
        if (remain === 0) {
          phaseRef.current = 'won';
          setPhase('won');
          sfx('success', true);
          onBest(s.score + 50);
          addXp(22, 'Neon Breaker clear');
          window.dispatchEvent(new CustomEvent('nova:confetti'));
        } else if (s.by > H + 10) {
          phaseRef.current = 'over';
          setPhase('over');
          sfx('error', true);
          if (s.score > 0) { onBest(s.score); addXp(Math.min(14, Math.floor(s.score / 25) + 2), 'Neon Breaker'); }
        }
      }

      for (const b of s.bricks) {
        if (!b.alive) continue;
        ctx.fillStyle = b.color;
        ctx.fillRect(b.x, b.y, b.w, b.h);
      }
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(s.px, H - 18, 68, 9);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(s.bx, s.by, 6, 0, Math.PI * 2);
      ctx.fill();

      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [onBest]);

  const movePaddle = (clientX: number) => {
    const c = canvasRef.current;
    if (!c) return;
    const rect = c.getBoundingClientRect();
    const rx = ((clientX - rect.left) / Math.max(1, rect.width)) * 320;
    simRef.current.px = Math.max(4, Math.min(320 - 72, rx - 34));
  };

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <Chip tone="accent">Score {score}</Chip>
        <Chip>Best {best}</Chip>
        <Btn small onClick={start}><Play size={12} /> {phase === 'run' ? 'Reset' : 'Start'}</Btn>
      </div>
      <div className="relative mx-auto w-full max-w-[340px] overflow-hidden rounded-xl border border-white/15">
        <canvas
          ref={canvasRef}
          width={320}
          height={250}
          onPointerMove={e => movePaddle(e.clientX)}
          onPointerDown={e => { movePaddle(e.clientX); if (phase !== 'run') start(); }}
          className="block h-auto w-full touch-none select-none"
          aria-label="Neon Breaker canvas"
        />
        {phase !== 'run' && (
          <div className="pointer-events-none absolute inset-0 grid place-items-center bg-black/60">
            <div className="text-center">
              <p className="text-[15px] font-bold text-white">{phase === 'won' ? 'Board Cleared!' : phase === 'over' ? `Dropped · ${score}` : 'Neon Breaker'}</p>
              <p className="mt-1 text-[10px] text-cyan-200">Tap to launch · drag paddle across screen</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── 16. Color Flood (6-Color Strategic Territory) ────────────────────────── */
const FLOOD_COLORS = ['#ef4444', '#f59e0b', '#10b981', '#06b6d4', '#8b5cf6', '#ec4899'];
const FLOOD_SIZE = 10;
const FLOOD_PAR = 20;

function randomFloodGrid(): number[] {
  return Array.from({ length: FLOOD_SIZE * FLOOD_SIZE }, () => Math.floor(Math.random() * FLOOD_COLORS.length));
}

function floodFillStep(grid: number[], nextColor: number): number[] {
  const start = grid[0];
  if (start === nextColor) return grid;
  const copy = [...grid];
  const queue = [0];
  const seen = new Set<number>([0]);
  while (queue.length) {
    const idx = queue.pop()!;
    copy[idx] = nextColor;
    const r = Math.floor(idx / FLOOD_SIZE), c = idx % FLOOD_SIZE;
    for (const [nr, nc] of [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]) {
      if (nr < 0 || nr >= FLOOD_SIZE || nc < 0 || nc >= FLOOD_SIZE) continue;
      const ni = nr * FLOOD_SIZE + nc;
      if (!seen.has(ni) && grid[ni] === start) {
        seen.add(ni);
        queue.push(ni);
      }
    }
  }
  return copy;
}

export function ColorFloodGame({ onBest, best }: { onBest: (moves: number) => void; best: number }) {
  const [grid, setGrid] = useState<number[]>(randomFloodGrid);
  const [moves, setMoves] = useState(0);
  const won = grid.every(c => c === grid[0]);
  const lost = !won && moves >= FLOOD_PAR;

  const pickColor = (c: number) => {
    if (won || lost || grid[0] === c) return;
    const next = floodFillStep(grid, c);
    const nextMoves = moves + 1;
    setGrid(next);
    setMoves(nextMoves);
    sfx('tap', true);
    if (next.every(x => x === next[0])) {
      sfx('success', true);
      haptic([18, 22, 26]);
      onBest(nextMoves);
      addXp(20, 'Color Flood clear');
      window.dispatchEvent(new CustomEvent('nova:confetti'));
    } else if (nextMoves >= FLOOD_PAR) {
      sfx('error', true);
    }
  };

  const reset = () => { setGrid(randomFloodGrid()); setMoves(0); sfx('toggle', true); };

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <Chip tone={won ? 'ok' : lost ? 'bad' : 'accent'}>Moves {moves}/{FLOOD_PAR}</Chip>
        {best > 0 && <Chip>Best {best}</Chip>}
        <Btn small onClick={reset}><RotateCcw size={12} /> New</Btn>
      </div>
      <div className="mx-auto grid aspect-square w-full max-w-[290px] overflow-hidden rounded-xl border border-white/15" style={{ gridTemplateColumns: `repeat(${FLOOD_SIZE}, 1fr)` }}>
        {grid.map((c, i) => (
          <div key={i} style={{ background: FLOOD_COLORS[c] }} className="transition-colors duration-150" />
        ))}
      </div>
      <p className="mt-2 text-center text-[10px] text-[var(--muted)]">
        {won ? `Flooded all 100 tiles in ${moves} moves!` : lost ? 'Out of moves — try again!' : 'Tap a color below to flood from top-left'}
      </p>
      <div className="mt-2 flex justify-center gap-2">
        {FLOOD_COLORS.map((hex, i) => (
          <button
            key={hex}
            type="button"
            disabled={won || lost || grid[0] === i}
            onClick={() => pickColor(i)}
            aria-label={`Flood color ${i + 1}`}
            className="h-10 w-10 rounded-xl border-2 border-white/40 shadow transition active:scale-90 disabled:opacity-35"
            style={{ background: hex }}
          />
        ))}
      </div>
    </div>
  );
}

/* ── 17. Math Blitz Arcade (45s Rapid Arithmetic Combo) ───────────────────── */
interface BlitzQ { prompt: string; answer: number; opts: number[] }
function nextBlitzQ(streak: number): BlitzQ {
  const maxN = 12 + Math.min(30, streak * 2);
  const a = 2 + Math.floor(Math.random() * maxN);
  const b = 2 + Math.floor(Math.random() * (maxN > 20 ? 15 : maxN));
  const op = Math.floor(Math.random() * 3);
  const ans = op === 0 ? a + b : op === 1 ? Math.max(a, b) - Math.min(a, b) : ((a % 13) + 2) * ((b % 11) + 2);
  const prompt = op === 0 ? `${a} + ${b}` : op === 1 ? `${Math.max(a, b)} − ${Math.min(a, b)}` : `${(a % 13) + 2} × ${(b % 11) + 2}`;
  const set = new Set<number>([ans]);
  while (set.size < 4) {
    const off = (Math.floor(Math.random() * 9) + 1) * (Math.random() > 0.5 ? 1 : -1);
    if (ans + off >= 0) set.add(ans + off);
  }
  return { prompt, answer: ans, opts: [...set].sort(() => Math.random() - 0.5) };
}

export function MathBlitzGame({ onBest, best }: { onBest: (s: number) => void; best: number }) {
  const [phase, setPhase] = useState<'idle' | 'run' | 'over'>('idle');
  const [left, setLeft] = useState(45);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [q, setQ] = useState<BlitzQ>(() => nextBlitzQ(0));

  useEffect(() => {
    if (phase !== 'run') return;
    const t = window.setInterval(() => {
      setLeft(s => {
        if (s <= 1) {
          setPhase('over');
          sfx('success', true);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [phase]);

  useEffect(() => {
    if (phase === 'over' && score > 0) {
      onBest(score);
      addXp(Math.min(20, Math.floor(score / 15) + 3), 'Math Blitz');
    }
  }, [phase, score, onBest]);

  const start = () => {
    setScore(0); setStreak(0); setLeft(45); setQ(nextBlitzQ(0)); setPhase('run');
    sfx('tap', true);
  };

  const pick = (val: number) => {
    if (phase !== 'run') return;
    if (val === q.answer) {
      const nextSt = streak + 1;
      setStreak(nextSt);
      setScore(sc => sc + 10 + Math.min(20, nextSt * 2));
      setQ(nextBlitzQ(nextSt));
      sfx('xp', true);
    } else {
      setStreak(0);
      setQ(nextBlitzQ(0));
      sfx('error', true);
    }
  };

  return (
    <div className="bento p-4 text-center">
      <div className="mb-3 flex items-center justify-between">
        <Chip tone={left <= 10 ? 'bad' : 'accent'}>{left}s</Chip>
        <Chip tone="ok">Score {score} · {streak}x</Chip>
        <Chip>Best {best}</Chip>
      </div>
      {phase === 'run' ? (
        <>
          <p className="micro text-[var(--accent-2)]">Solve fast</p>
          <p className="my-4 font-mono text-[28px] font-black">{q.prompt}</p>
          <div className="grid grid-cols-2 gap-2">
            {q.opts.map(opt => (
              <button key={opt} type="button" onClick={() => pick(opt)} className="bento bento-tile py-3.5 text-[18px] font-bold">
                {opt}
              </button>
            ))}
          </div>
        </>
      ) : (
        <div className="py-4">
          <Zap size={28} className="mx-auto mb-2 text-[var(--accent-2)]" />
          <p className="text-[16px] font-bold">{phase === 'over' ? `Time’s up · ${score} pts` : '45s Math Blitz'}</p>
          <p className="mt-1 text-[10.5px] text-[var(--muted)]">Build streaks for bonus multiplier points.</p>
          <Btn variant="grad" className="mt-3" onClick={start}><Play size={13} /> {phase === 'over' ? 'Play again' : 'Start Blitz'}</Btn>
        </div>
      )}
    </div>
  );
}
