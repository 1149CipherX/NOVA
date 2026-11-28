import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, BarChart2, BookOpen, ChevronLeft, ChevronRight, CheckCircle2, Lightbulb, Sparkles } from 'lucide-react';
import { CHAPTER_GRAPHS, type ChapterGraph } from '@/data/subjects/chapterGraphs';
import { SUBJECT_MEMORY_MNEMONICS } from '@/data/subjects/moreStudySystems';
import { SUBJECTS } from '@/data/subjects/study';
import { resolveGraphChapterKey } from '@/lib/chapterOrganizer';
import { addXp } from '@/lib/xp';
import { playChime } from '@/lib/utils';
import { Accordion, Btn, Chip, ModuleShell, useLocalState, type ModuleProps } from '@/components/ui';
import { cn } from '@/utils/cn';

const SVG_W = 360;
const SVG_H = 220;
const PAD_L = 42;
const PAD_R = 16;
const PAD_T = 18;
const PAD_B = 34;
const PLOT_W = SVG_W - PAD_L - PAD_R;
const PLOT_H = SVG_H - PAD_T - PAD_B;

function CurvePlot({ graph, param, probePct, onProbe }: { graph: ChapterGraph; param: number; probePct: number; onProbe: (p: number) => void }) {
  const xMin = graph.xMin ?? 0;
  const xMax = graph.xMax ?? 10;
  const yMin = graph.yMin ?? 0;
  const yMax = graph.yMax ?? 10;
  const series = graph.series ?? [];

  const toSx = (x: number) => PAD_L + ((x - xMin) / Math.max(1e-6, xMax - xMin)) * PLOT_W;
  const toSy = (y: number) => PAD_T + PLOT_H - ((y - yMin) / Math.max(1e-6, yMax - yMin)) * PLOT_H;

  const paths = useMemo(() => {
    const steps = 90;
    return series.map(s => {
      let d = '';
      let penDown = false;
      for (let i = 0; i <= steps; i++) {
        const x = xMin + (i / steps) * (xMax - xMin);
        const y = s.fn(x, param);
        if (!Number.isFinite(y) || y < yMin - (yMax - yMin) * 0.25 || y > yMax + (yMax - yMin) * 0.25) {
          penDown = false;
          continue;
        }
        const cx = toSx(x).toFixed(1);
        const cy = Math.max(PAD_T - 4, Math.min(PAD_T + PLOT_H + 4, toSy(y))).toFixed(1);
        d += `${penDown ? 'L' : 'M'}${cx},${cy} `;
        penDown = true;
      }
      return { ...s, d };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [graph.id, param]);

  const probeX = xMin + probePct * (xMax - xMin);
  const probeSx = toSx(probeX);
  const zeroYInRange = yMin <= 0 && yMax >= 0;
  const zeroXInRange = xMin <= 0 && xMax >= 0;

  return (
    <div>
      <svg
        viewBox={`0 0 ${SVG_W} ${SVG_H}`}
        className="w-full touch-none rounded-xl border border-white/10 bg-[#070b14]"
        role="img"
        aria-label={`${graph.title} curve graph`}
      >
        {/* Gridlines */}
        {[0, 0.25, 0.5, 0.75, 1].map(f => {
          const gy = PAD_T + PLOT_H * f;
          const gx = PAD_L + PLOT_W * f;
          return (
            <g key={f}>
              <line x1={PAD_L} y1={gy} x2={PAD_L + PLOT_W} y2={gy} stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
              <line x1={gx} y1={PAD_T} x2={gx} y2={PAD_T + PLOT_H} stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
            </g>
          );
        })}

        {/* Zero axes */}
        {zeroYInRange && (
          <line x1={PAD_L} y1={toSy(0)} x2={PAD_L + PLOT_W} y2={toSy(0)} stroke="rgba(255,255,255,0.28)" strokeWidth="1.2" />
        )}
        {zeroXInRange && (
          <line x1={toSx(0)} y1={PAD_T} x2={toSx(0)} y2={PAD_T + PLOT_H} stroke="rgba(255,255,255,0.28)" strokeWidth="1.2" />
        )}

        {/* Frame / Y & X labels */}
        <line x1={PAD_L} y1={PAD_T} x2={PAD_L} y2={PAD_T + PLOT_H} stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
        <line x1={PAD_L} y1={PAD_T + PLOT_H} x2={PAD_L + PLOT_W} y2={PAD_T + PLOT_H} stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
        <text x={PAD_L - 6} y={PAD_T + 8} textAnchor="end" fontSize="8.5" fill="#94a3b8">{Number(yMax.toFixed(1))}</text>
        <text x={PAD_L - 6} y={PAD_T + PLOT_H} textAnchor="end" fontSize="8.5" fill="#94a3b8">{Number(yMin.toFixed(1))}</text>
        <text x={PAD_L} y={SVG_H - 18} textAnchor="start" fontSize="8.5" fill="#94a3b8">{Number(xMin.toFixed(1))}</text>
        <text x={PAD_L + PLOT_W} y={SVG_H - 18} textAnchor="end" fontSize="8.5" fill="#94a3b8">{Number(xMax.toFixed(1))}</text>
        <text x={PAD_L + PLOT_W / 2} y={SVG_H - 6} textAnchor="middle" fontSize="9" fontWeight="600" fill="#cbd5e1">{graph.xLabel}</text>
        <text x={12} y={PAD_T + PLOT_H / 2} textAnchor="middle" fontSize="8.5" fontWeight="600" fill="#cbd5e1" transform={`rotate(-90 12 ${PAD_T + PLOT_H / 2})`}>{graph.yLabel}</text>

        {/* Data curves */}
        {paths.map(s => (
          <path key={s.label} d={s.d} fill="none" stroke={s.color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        ))}

        {/* Interactive X-probe line & points */}
        <line x1={probeSx} y1={PAD_T} x2={probeSx} y2={PAD_T + PLOT_H} stroke="rgba(255,255,255,0.38)" strokeDasharray="3 3" strokeWidth="1.2" />
        {series.map(s => {
          const y = s.fn(probeX, param);
          if (!Number.isFinite(y) || y < yMin || y > yMax) return null;
          return <circle key={s.label} cx={probeSx} cy={toSy(y)} r="4" fill={s.color} stroke="#070b14" strokeWidth="1.5" />;
        })}
      </svg>

      {/* Probe Scrubber & Live Readout */}
      <div className="mt-2 rounded-xl border border-white/10 bg-white/[.03] p-2.5">
        <div className="flex items-center justify-between gap-2 text-[9.5px]">
          <span className="font-semibold text-[var(--accent-2)]">Inspect Point · x = {probeX.toFixed(2)}</span>
          <div className="flex flex-wrap gap-2 font-mono">
            {series.map(s => {
              const y = s.fn(probeX, param);
              return (
                <span key={s.label} style={{ color: s.color }}>
                  {Number.isFinite(y) ? y.toFixed(2) : '—'}
                </span>
              );
            })}
          </div>
        </div>
        <input
          type="range"
          min={0}
          max={1}
          step={0.02}
          value={probePct}
          onChange={e => onProbe(Number(e.target.value))}
          aria-label="Inspect curve x position"
          className="mt-1 w-full"
        />
      </div>

      {/* Legend */}
      <div className="mt-2 flex flex-wrap gap-2">
        {series.map(s => (
          <span key={s.label} className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[.03] px-2 py-0.5 text-[9.5px]">
            <span className="h-2 w-2 rounded-full" style={{ background: s.color }} />
            {s.label}
          </span>
        ))}
      </div>
    </div>
  );
}

function BarsPlot({ graph }: { graph: ChapterGraph }) {
  const bars = graph.bars ?? [];
  const maxVal = Math.max(1, ...bars.map(b => b.value));
  return (
    <div className="space-y-2 rounded-xl border border-white/10 bg-[#070b14] p-3">
      <p className="micro text-white/60">Visual Comparison ({graph.barUnit ?? 'scale'})</p>
      {bars.map(b => {
        const pct = Math.max(4, Math.round((b.value / maxVal) * 100));
        return (
          <div key={b.label} className="space-y-0.5">
            <div className="flex items-center justify-between gap-2 text-[10.5px]">
              <span className="font-bold text-white">{b.label}</span>
              <span className="font-mono font-bold tabular" style={{ color: b.color }}>{b.value}</span>
            </div>
            <div className="h-3.5 overflow-hidden rounded-full bg-white/[.08]">
              <div className="h-full rounded-full transition-all duration-300" style={{ width: `${pct}%`, background: b.color }} />
            </div>
            <p className="text-[9px] text-slate-300/80">{b.note}</p>
          </div>
        );
      })}
    </div>
  );
}

function FlowPlot({ graph }: { graph: ChapterGraph }) {
  const nodes = graph.flowNodes ?? [];
  const edges = graph.flowEdges ?? [];
  const [activeId, setActiveId] = useState<string>(nodes[0]?.id ?? '');
  useEffect(() => {
    setActiveId(nodes[0]?.id ?? '');
  }, [graph.id, nodes]);
  const nodeMap = useMemo(() => new Map(nodes.map(n => [n.id, n])), [nodes]);
  const activeNode = nodeMap.get(activeId) ?? nodes[0];

  return (
    <div className="space-y-2">
      <svg
        viewBox={`0 0 ${SVG_W} ${SVG_H}`}
        className="w-full rounded-xl border border-white/10 bg-[#070b14]"
        role="img"
        aria-label={`${graph.title} concept diagram`}
      >
        <defs>
          <marker id="nova-arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill="#64748b" />
          </marker>
        </defs>
        {edges.map(([fromId, toId]) => {
          const a = nodeMap.get(fromId);
          const b = nodeMap.get(toId);
          if (!a || !b) return null;
          return (
            <line
              key={`${fromId}-${toId}`}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke="#475569"
              strokeWidth="1.8"
              strokeDasharray="4 2"
              markerEnd="url(#nova-arrow)"
            />
          );
        })}
        {nodes.map(n => {
          const isActive = n.id === activeNode?.id;
          return (
            <g key={n.id} onClick={() => setActiveId(n.id)} style={{ cursor: 'pointer' }}>
              <rect
                x={n.x - 52}
                y={n.y - 19}
                width="104"
                height="38"
                rx="10"
                fill={isActive ? `${n.color}33` : '#0f172a'}
                stroke={n.color}
                strokeWidth={isActive ? '2.4' : '1.3'}
              />
              <text
                x={n.x}
                y={n.y + 3}
                textAnchor="middle"
                fontSize="9"
                fontWeight="700"
                fill="#f8fafc"
              >
                {n.label}
              </text>
            </g>
          );
        })}
      </svg>
      {activeNode && (
        <div className="rounded-xl border border-white/10 bg-white/[.04] p-2.5" style={{ borderColor: `${activeNode.color}55` }}>
          <p className="text-[10.5px] font-bold" style={{ color: activeNode.color }}>{activeNode.label}</p>
          <p className="mt-0.5 text-[10.5px] leading-relaxed text-[var(--ink)]">{activeNode.detail}</p>
        </div>
      )}
    </div>
  );
}

function parseGraphTarget(rawTarget?: string): { subjectId?: string; chapterOrGraph?: string } {
  if (!rawTarget) return {};
  const [subRaw, rest] = rawTarget.split('::');
  const sub = SUBJECTS.find(s => s.id === subRaw);
  if (sub) return { subjectId: sub.id, chapterOrGraph: rest };
  return {};
}

function findMatchingGraphIndex(subjectId: string, chapterOrGraph?: string): number {
  if (!chapterOrGraph) return 0;
  const subGraphs = CHAPTER_GRAPHS.filter(g => g.subjectId === subjectId);
  const subj = SUBJECTS.find(s => s.id === subjectId);
  const needle = chapterOrGraph.trim().toLowerCase();
  const idx = subGraphs.findIndex(g =>
    g.id.toLowerCase() === needle
    || g.chapter.toLowerCase().includes(needle)
    || (subj ? resolveGraphChapterKey(subj, g) === chapterOrGraph : false),
  );
  return idx >= 0 ? idx : 0;
}

export default function GraphExplainer({ onBack, onNavigate, target }: ModuleProps) {
  const parsedTarget = useMemo(() => parseGraphTarget(target), [target]);
  const initialSubject = parsedTarget.subjectId ?? 'physics';

  const [subjectId, setSubjectId] = useState<string>(initialSubject);
  const subjectGraphs = useMemo(() => CHAPTER_GRAPHS.filter(g => g.subjectId === subjectId), [subjectId]);
  const [graphIdx, setGraphIdx] = useState(() => findMatchingGraphIndex(initialSubject, parsedTarget.chapterOrGraph));
  const [seenIds, setSeenIds] = useLocalState<string[]>('nova_graphs_seen', []);

  useEffect(() => {
    if (parsedTarget.subjectId) {
      setSubjectId(parsedTarget.subjectId);
      setGraphIdx(findMatchingGraphIndex(parsedTarget.subjectId, parsedTarget.chapterOrGraph));
    }
  }, [parsedTarget.subjectId, parsedTarget.chapterOrGraph]);

  const activeGraph = subjectGraphs[graphIdx % Math.max(1, subjectGraphs.length)] ?? CHAPTER_GRAPHS[0];
  const activeSubject = SUBJECTS.find(s => s.id === activeGraph.subjectId) ?? SUBJECTS[0];
  const [paramVal, setParamVal] = useState<number>(activeGraph.paramDefault ?? 1);
  const [probePct, setProbePct] = useState(0.42);

  useEffect(() => {
    setParamVal(activeGraph.paramDefault ?? 1);
    setProbePct(0.42);
    if (!seenIds.includes(activeGraph.id)) {
      setSeenIds(prev => (prev.includes(activeGraph.id) ? prev : [...prev, activeGraph.id]));
      addXp(3, `Explored graph: ${activeGraph.title}`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeGraph.id]);

  const switchSubject = (id: string) => {
    setSubjectId(id);
    setGraphIdx(0);
  };

  return (
    <ModuleShell
      title="Concept Graphs"
      sub={`Visual explainers by Subject & Chapter · ${seenIds.length}/${CHAPTER_GRAPHS.length} explored`}
      onBack={onBack}
      icon={<BarChart2 size={17} />}
    >
      {/* Hero Banner */}
      <div className="bento-hero mb-3 p-3.5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="micro text-[var(--accent-2)]">Visual Subject &amp; Chapter Guide</p>
            <h2 className="text-[16px]">Understand ideas through live graphs.</h2>
            <p className="mt-0.5 text-[10px] text-[var(--muted)]">Pick any HSSC-II subject and chapter to inspect interactive curves, charts &amp; concept flows.</p>
          </div>
          <Chip tone="ok">{seenIds.length}/{CHAPTER_GRAPHS.length}</Chip>
        </div>
      </div>

      {/* Step 1: Select Subject */}
      <p className="micro mb-1.5">1. Select Subject</p>
      <div className="no-scrollbar -mx-1 mb-3 flex gap-1.5 overflow-x-auto px-1 pb-1" role="tablist" aria-label="Select subject for visual graphs">
        {SUBJECTS.map(s => {
          const count = CHAPTER_GRAPHS.filter(g => g.subjectId === s.id).length;
          const active = s.id === subjectId;
          return (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => switchSubject(s.id)}
              className={cn(
                'flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10px] font-bold transition',
                active ? 'grad border-transparent text-white shadow' : 'border-white/10 bg-white/[.03] text-[var(--muted)]',
              )}
            >
              <span className="grid h-4 w-4 place-items-center rounded-full text-[7px] font-bold text-white" style={{ background: s.hue }}>{s.short.slice(0, 2)}</span>
              <span>{s.name}</span>
              <span className="opacity-75">({count})</span>
            </button>
          );
        })}
      </div>

      {/* Step 2: Select Chapter */}
      <p className="micro mb-1.5">2. Select Chapter ({subjectGraphs.length} available)</p>
      <div className="mb-3 flex items-center gap-1.5">
        <select
          value={graphIdx % Math.max(1, subjectGraphs.length)}
          onChange={e => setGraphIdx(Number(e.target.value))}
          aria-label="Select chapter graph"
          className="field flex-1 text-[11px] font-semibold"
        >
          {subjectGraphs.map((g, idx) => (
            <option key={g.id} value={idx}>
              {g.chapter} — {g.title}
            </option>
          ))}
        </select>
        {subjectGraphs.length > 1 && (
          <>
            <Btn small onClick={() => setGraphIdx(i => (i - 1 + subjectGraphs.length) % subjectGraphs.length)} ariaLabel="Previous chapter graph"><ChevronLeft size={13} /></Btn>
            <Btn small onClick={() => setGraphIdx(i => (i + 1) % subjectGraphs.length)} ariaLabel="Next chapter graph"><ChevronRight size={13} /></Btn>
          </>
        )}
      </div>

      {/* Step 3: Interactive Visual Canvas */}
      <div className="bento mb-3 space-y-2.5 p-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="mb-1 flex flex-wrap items-center gap-1.5">
              <span className="rounded px-1.5 py-0.5 text-[8.5px] font-bold text-white" style={{ background: activeSubject.hue }}>{activeSubject.name}</span>
              <Chip tone="accent">{activeGraph.kind === 'curve' ? 'Interactive Curve' : activeGraph.kind === 'bars' ? 'Comparison Chart' : 'Concept Diagram'}</Chip>
              {seenIds.includes(activeGraph.id) && <Chip tone="ok"><CheckCircle2 size={10} /> Explored</Chip>}
            </div>
            <h3 className="text-[14px] font-bold leading-snug">{activeGraph.title}</h3>
            <p className="text-[10px] text-[var(--muted)]">{activeGraph.subtitle}</p>
          </div>
        </div>

        {activeGraph.kind === 'curve' && (
          <>
            {activeGraph.paramLabel && (
              <div className="rounded-xl border border-white/10 bg-white/[.03] px-2.5 py-2">
                <div className="flex items-center justify-between text-[10px]">
                  <span className="font-semibold">{activeGraph.paramLabel}</span>
                  <span className="font-mono font-bold text-[var(--accent-2)]">{paramVal.toFixed(1)}{activeGraph.paramUnit ?? ''}</span>
                </div>
                <input
                  type="range"
                  min={activeGraph.paramMin ?? 0.5}
                  max={activeGraph.paramMax ?? 2}
                  step={activeGraph.paramStep ?? 0.1}
                  value={paramVal}
                  onChange={e => setParamVal(Number(e.target.value))}
                  aria-label={activeGraph.paramLabel}
                  className="mt-1 w-full"
                />
              </div>
            )}
            <CurvePlot graph={activeGraph} param={paramVal} probePct={probePct} onProbe={setProbePct} />
          </>
        )}
        {activeGraph.kind === 'bars' && <BarsPlot graph={activeGraph} />}
        {activeGraph.kind === 'flow' && <FlowPlot graph={activeGraph} />}
      </div>

      {/* Exam Formula / Rule & Takeaways */}
      <div className="bento mb-3 space-y-2 p-3">
        <div className="rounded-xl border border-[var(--accent-2)]/35 bg-[color-mix(in_srgb,var(--accent-2)_8%,transparent)] p-2.5">
          <p className="micro mb-0.5 flex items-center gap-1 text-[var(--accent-2)]"><Sparkles size={10} /> Core Graph Rule</p>
          <p className="text-[11px] font-semibold leading-relaxed">{activeGraph.ruleBox}</p>
        </div>
        <p className="micro pt-1">What the Graph Explains</p>
        <ul className="space-y-1.5">
          {activeGraph.insights.map((line, i) => (
            <li key={i} className="flex gap-2 text-[10.5px] leading-relaxed text-[var(--ink)]">
              <span className="grid h-4 w-4 shrink-0 translate-y-0.5 place-items-center rounded-full bg-white/10 text-[8.5px] font-bold text-[var(--accent-2)]">{i + 1}</span>
              <span>{line}</span>
            </li>
          ))}
        </ul>
      </div>

      {(SUBJECT_MEMORY_MNEMONICS[activeSubject.id] ?? []).length > 0 && (
        <Accordion title={<span className="flex items-center gap-1.5"><Lightbulb size={13} className="text-[var(--warn)]" /><span>{activeSubject.name} Memory Tricks &amp; Exam Diagrams ({SUBJECT_MEMORY_MNEMONICS[activeSubject.id].length})</span></span>}>
          <div className="space-y-2">
            {SUBJECT_MEMORY_MNEMONICS[activeSubject.id].map(card => (
              <div key={card.title} className="rounded-xl border border-white/10 bg-white/[.03] p-2.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] font-bold text-[var(--accent-2)]">{card.title}</p>
                  <Chip tone="accent">{card.badge}</Chip>
                </div>
                <p className="mt-1 rounded bg-white/[.04] px-2 py-1 font-mono text-[10px] text-[var(--ink)]">{card.hook}</p>
                <p className="mt-1 text-[10.5px] leading-relaxed text-[var(--muted)]">{card.rule}</p>
                <p className="mt-1 text-[9.5px] font-semibold text-[var(--ok)]">Exam win: {card.examUse}</p>
              </div>
            ))}
          </div>
        </Accordion>
      )}

      <div className="flex flex-wrap gap-2">
        <Btn small variant="grad" className="flex-1" onClick={() => { playChime('tap'); onNavigate('subjects', activeSubject.id); }}>
          <BookOpen size={12} /> Open {activeSubject.name} Vault
        </Btn>
        <Btn small variant="soft" onClick={() => onNavigate('learningpaths', 'howto')}>
          Read “How to Read Graphs” <ArrowRight size={11} />
        </Btn>
      </div>
    </ModuleShell>
  );
}
