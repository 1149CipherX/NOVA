import { ArrowUpDown, Copy, Crown, Download, Flame, Flag, Grid3X3, Plus, RotateCcw, Sparkles, Trash2, Upload, Users, Cpu, ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import {
  aiMoveAdaptive, boardMaterialAdvantage, fromFen, gameStatus, getPuzzle, initialState, kingSq, legalMoves, makeMove,
  parseImportedPuzzles, parseSanLike, PIECE_GLYPH, PUZZLE_COUNT, SAMPLE_IMPORT_FENS, sqName, toFen, toSan, updateElo, validateFenStrict,
  type ChessState, type CustomPuzzle, type Move,
} from '@/lib/chess';
import { addXp } from '@/lib/xp';
import { copyText, download, haptic, playChime, toast } from '@/lib/utils';
import { Btn, Chip, ModuleShell, Section, Tabs, useLocalState, type ModuleProps } from '@/components/ui';
import { cn } from '@/utils/cn';

const BOARD_THEMES = [
  { id: 'nebula', name: 'Nebula', light: '#3d3654', dark: '#221d33' },
  { id: 'classic', name: 'Classic', light: '#ebecd0', dark: '#739552' },
  { id: 'walnut', name: 'Walnut', light: '#d8c3a5', dark: '#8a5a3b' },
  { id: 'glacier', name: 'Glacier', light: '#dee3e6', dark: '#7fa1c9' },
];

function ChessBoard({
  state, onPlay, disabled, lastMove, themeId, flipped = false, showCoords = true,
}: {
  state: ChessState; onPlay: (m: Move) => void; disabled?: boolean; lastMove?: Move | null; themeId: string; flipped?: boolean; showCoords?: boolean;
}) {
  const [sel, setSel] = useState<number | null>(null);
  const [promo, setPromo] = useState<{ from: number; to: number } | null>(null);
  const moves = useMemo(() => legalMoves(state), [state]);
  const theme = BOARD_THEMES.find(t => t.id === themeId) ?? BOARD_THEMES[0];
  const st = useMemo(() => gameStatus(state), [state]);
  const checkSq = st === 'check' || st === 'checkmate' ? kingSq(state.board, state.turn) : -1;
  useEffect(() => { setSel(null); setPromo(null); }, [state, flipped]);
  const targets = sel == null ? [] : moves.filter(m => m.from === sel);
  const tap = (sq: number) => {
    if (disabled) return;
    const piece = state.board[sq];
    if (sel != null) {
      const options = targets.filter(m => m.to === sq);
      if (options.length) {
        if (options[0].promo) setPromo({ from: sel, to: sq });
        else { onPlay(options[0]); setSel(null); }
        return;
      }
    }
    if (piece && ((state.turn === 'w') === (piece === piece.toUpperCase()))) setSel(sq === sel ? null : sq);
    else setSel(null);
  };
  return (
    <div className="relative">
      <div className="grid grid-cols-8 overflow-hidden rounded-xl border border-white/10 shadow-2xl" role="grid" aria-label="Chess board">
        {[...Array(64)].map((_, visIdx) => {
          const sq = flipped ? 63 - visIdx : visIdx;
          const dark = (Math.floor(sq / 8) + (sq % 8)) % 2 === 1;
          const p = state.board[sq];
          const isTarget = targets.some(m => m.to === sq);
          const isLast = lastMove && (lastMove.from === sq || lastMove.to === sq);
          return (
            <button key={visIdx} onClick={() => tap(sq)} role="gridcell"
              aria-label={`${sqName(sq)}${p ? `, ${p === p.toUpperCase() ? 'white' : 'black'} ${p.toUpperCase()}` : ', empty'}`}
              className="relative grid aspect-square place-items-center"
              style={{ background: sq === checkSq ? '#7f1d1d' : sel === sq ? 'color-mix(in srgb, var(--accent) 55%, ' + theme.dark + ')' : isLast ? `color-mix(in srgb, var(--accent) 22%, ${dark ? theme.dark : theme.light})` : dark ? theme.dark : theme.light }}>
              {isTarget && <span className={cn('absolute rounded-full', p ? 'inset-0.5 border-2 border-[var(--accent-2)]' : 'h-2.5 w-2.5 bg-[var(--accent-2)]/70')} />}
              {p && (
                <span className="relative z-10 select-none text-[min(7.2vw,31px)] leading-none"
                  style={{ color: p === p.toUpperCase() ? '#f5f2ff' : '#17131f', textShadow: p === p.toUpperCase() ? '0 1px 2px rgba(0,0,0,.7)' : '0 0 2px rgba(255,255,255,.55), 0 1px 1px rgba(255,255,255,.3)' }}>
                  {PIECE_GLYPH[p]}
                </span>
              )}
              {showCoords && visIdx % 8 === 0 && (
                <span className="absolute left-0.5 top-0 text-[7px] font-bold opacity-55" style={{ color: dark ? theme.light : theme.dark }}>
                  {8 - Math.floor(sq / 8)}
                </span>
              )}
              {showCoords && visIdx >= 56 && (
                <span className="absolute bottom-0 right-0.5 text-[7px] font-bold opacity-55" style={{ color: dark ? theme.light : theme.dark }}>
                  {'abcdefgh'[sq % 8]}
                </span>
              )}
            </button>
          );
        })}
      </div>
      {promo && (
        <div className="absolute inset-0 z-20 grid place-items-center rounded-xl bg-black/70">
          <div className="bento anim-pop flex gap-2 p-3">
            {['Q', 'R', 'B', 'N'].map(pr => (
              <button key={pr} onClick={() => { const m = moves.find(x => x.from === promo.from && x.to === promo.to && x.promo === pr); if (m) onPlay(m); setPromo(null); }}
                aria-label={`Promote to ${pr}`} className="grid h-12 w-12 place-items-center rounded-lg bg-white/10 text-[28px]">
                {PIECE_GLYPH[state.turn === 'w' ? pr : pr.toLowerCase()]}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function Chess({ onBack, target }: ModuleProps) {
  const [tab, setTab] = useState<'play' | 'puzzles'>(target === 'puzzles' ? 'puzzles' : 'play');
  const [elo, setElo] = useLocalState('nova_chess_elo', 1000);
  const [stats, setStats] = useLocalState('nova_chess_stats', { w: 0, l: 0, d: 0, theme: 'nebula' });
  const [done, setDone] = useLocalState<number[]>('nova_puzzles_done', []);
  const [customPuzzles, setCustomPuzzles] = useLocalState<CustomPuzzle[]>('nova_chess_custom_puzzles', []);
  const [state, setState] = useState<ChessState>(initialState);
  const [history, setHistory] = useState<ChessState[]>([]);
  const [fens, setFens] = useState<string[]>([]);
  const [sans, setSans] = useState<string[]>([]);
  const [lastMove, setLastMove] = useState<Move | null>(null);
  const [playerSide, setPlayerSide] = useState<'w' | 'b'>('w');
  const [twoPlayer, setTwoPlayer] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [showCoords, setShowCoords] = useState(true);
  const [thinking, setThinking] = useState(false);
  const [unrated, setUnrated] = useLocalState('nova_chess_unrated', false);
  const [hint, setHint] = useState<string | null>(null);
  const [gameOver, setGameOver] = useState<string | null>(null);
  const [fenEditorOpen, setFenEditorOpen] = useState(false);
  const [fenDraft, setFenDraft] = useState('');

  // Puzzles state
  const [puzzleSource, setPuzzleSource] = useState<'builtin' | 'custom'>('builtin');
  const [puzzleIdx, setPuzzleIdx] = useState<number>(() => {
    const firstOpen = [...Array(PUZZLE_COUNT)].findIndex((_, i) => !done.includes(i));
    return firstOpen >= 0 ? firstOpen : 0;
  });
  const [customIdx, setCustomIdx] = useState(0);
  const [puzzleStreak, setPuzzleStreak] = useState(0);
  const [puzzlePickerOpen, setPuzzlePickerOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [importDraft, setImportDraft] = useState('');
  const [importErrors, setImportErrors] = useState<string[]>([]);
  const [puzzleInput, setPuzzleInput] = useState('');
  const [puzzleMsg, setPuzzleMsg] = useState<string | null>(null);
  const [puzzleLastMove, setPuzzleLastMove] = useState<Move | null>(null);
  const [puzzleHint, setPuzzleHint] = useState<string | null>(null);
  const [revealSolution, setRevealSolution] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  const builtInPuzzle = getPuzzle(puzzleIdx);
  const activeCustom = puzzleSource === 'custom' && customPuzzles.length > 0
    ? customPuzzles[((customIdx % customPuzzles.length) + customPuzzles.length) % customPuzzles.length]
    : null;

  const activePuzzle = useMemo(() => {
    if (activeCustom) {
      const st = fromFen(activeCustom.fen);
      const sol = parseSanLike(st, activeCustom.solutionSan) ?? legalMoves(st)[0];
      return {
        idx: ((customIdx % customPuzzles.length) + customPuzzles.length) % customPuzzles.length,
        total: customPuzzles.length,
        difficulty: activeCustom.difficulty,
        fen: activeCustom.fen,
        solution: sol,
        san: activeCustom.solutionSan,
        theme: activeCustom.theme,
        state: st,
        isCustom: true,
        customId: activeCustom.id,
      };
    }
    return {
      idx: builtInPuzzle.id,
      total: PUZZLE_COUNT,
      difficulty: builtInPuzzle.difficulty,
      fen: builtInPuzzle.fen,
      solution: builtInPuzzle.solution,
      san: builtInPuzzle.san,
      theme: builtInPuzzle.theme,
      state: fromFen(builtInPuzzle.fen),
      isCustom: false,
      customId: null as string | null,
    };
  }, [activeCustom, builtInPuzzle, customIdx, customPuzzles.length]);

  const aiSide = playerSide === 'w' ? 'b' : 'w';
  const matDiff = useMemo(() => boardMaterialAdvantage(state.board), [state.board]);

  const resetPuzzleUi = () => {
    setPuzzleMsg(null);
    setPuzzleLastMove(null);
    setPuzzleHint(null);
    setRevealSolution(false);
    setPuzzlePickerOpen(false);
  };

  const loadPuzzle = (nextIdx: number) => {
    if (puzzleSource === 'custom' && customPuzzles.length > 0) {
      const wrapped = ((nextIdx % customPuzzles.length) + customPuzzles.length) % customPuzzles.length;
      setCustomIdx(wrapped);
    } else {
      const wrapped = ((nextIdx % PUZZLE_COUNT) + PUZZLE_COUNT) % PUZZLE_COUNT;
      setPuzzleIdx(wrapped);
    }
    resetPuzzleUi();
  };

  const finishGame = (msg: string, result: 1 | 0 | 0.5) => {
    setGameOver(msg);
    if (result === 1) playChime('win');
    if (unrated || twoPlayer) return;
    const newElo = updateElo(elo, elo, result);
    setElo(newElo);
    setStats({ ...stats, w: stats.w + (result === 1 ? 1 : 0), l: stats.l + (result === 0 ? 1 : 0), d: stats.d + (result === 0.5 ? 1 : 0) });
    addXp(result === 1 ? 30 : result === 0.5 ? 12 : 5, 'Chess game');
    if (result === 1) window.dispatchEvent(new CustomEvent('nova:confetti'));
  };

  const applyMove = (m: Move, s: ChessState, h: ChessState[], f: string[], sanList: string[]) => {
    const san = toSan(s, m);
    setHint(null);
    const next = makeMove(s, m);
    const nf = [...f, toFen(next).split(' ').slice(0, 4).join(' ')];
    setState(next); setHistory([...h, s]); setFens(nf); setSans([...sanList, san]); setLastMove(m);
    haptic(8);
    playChime('tap');
    const st = gameStatus(next, nf);
    if (st === 'checkmate') {
      const msg = twoPlayer
        ? `Checkmate! ${next.turn === 'w' ? 'Black' : 'White'} wins.`
        : (next.turn === playerSide ? 'Checkmate — the engine wins this one.' : 'Checkmate! You won.');
      finishGame(msg, next.turn === playerSide ? 0 : 1);
    }
    else if (st === 'stalemate') finishGame('Stalemate — a draw.', 0.5);
    else if (st === 'insufficient') finishGame('Draw — insufficient material.', 0.5);
    else if (st === 'fifty') finishGame('Draw — 50-move rule.', 0.5);
    else if (st === 'repetition') finishGame('Draw — threefold repetition.', 0.5);
    setTimeout(() => listRef.current?.scrollTo({ left: 9999 }), 30);
  };

  useEffect(() => {
    if (tab !== 'play' || twoPlayer || gameOver || state.turn !== aiSide) return;
    setThinking(true);
    const t = setTimeout(() => {
      const m = aiMoveAdaptive(state, elo, sans.length);
      setThinking(false);
      if (m) applyMove(m, state, history, fens, sans);
    }, 350);
    return () => { clearTimeout(t); setThinking(false); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, tab, twoPlayer, gameOver, aiSide]);

  const newGame = (side: 'w' | 'b', passPlay = twoPlayer) => {
    setPlayerSide(side);
    setFlipped(!passPlay && side === 'b');
    setState(initialState()); setHistory([]); setFens([]); setSans([]); setLastMove(null); setGameOver(null); setHint(null);
  };
  const undo = () => {
    const step = twoPlayer ? 1 : 2;
    if (history.length < step || gameOver) return;
    const back = history[history.length - step];
    setState(back); setHistory(history.slice(0, -step)); setFens(fens.slice(0, -step)); setSans(sans.slice(0, -step)); setLastMove(null);
  };

  const tryPuzzleMove = (m: Move) => {
    if (puzzleMsg === 'solved') return;
    const pState = activePuzzle.state;
    const next = makeMove(pState, m);
    const isMate = gameStatus(next) === 'checkmate';
    const matchesTarget = activePuzzle.solution && m.from === activePuzzle.solution.from && m.to === activePuzzle.solution.to && m.promo === activePuzzle.solution.promo;
    if (isMate || matchesTarget) {
      setPuzzleMsg('solved');
      setPuzzleLastMove(m);
      setPuzzleHint(null);
      setPuzzleStreak(s => s + 1);
      playChime('win');
      if (!activePuzzle.isCustom && !done.includes(activePuzzle.idx)) {
        setDone([...done, activePuzzle.idx]);
        addXp(activePuzzle.difficulty === 'hard' ? 40 : activePuzzle.difficulty === 'medium' ? 30 : 20, 'Chess puzzle');
      } else if (activePuzzle.isCustom) {
        addXp(15, 'Imported chess puzzle');
      }
      window.dispatchEvent(new CustomEvent('nova:confetti'));
      haptic(25);
    } else {
      setPuzzleStreak(0);
      setPuzzleMsg(`"${toSan(pState, m)}" is legal but not the winning move. Try again.`);
      haptic(40);
      setTimeout(() => setPuzzleMsg(null), 1800);
    }
  };
  const submitPuzzleText = () => {
    const m = parseSanLike(activePuzzle.state, puzzleInput);
    if (!m) { setPuzzleMsg('Could not read that move. Try forms like Qh7#, Ra8, e4 or e2e4.'); setTimeout(() => setPuzzleMsg(null), 2200); return; }
    setPuzzleInput('');
    tryPuzzleMove(m);
  };

  const handleImportSubmit = () => {
    const { puzzles, errors } = parseImportedPuzzles(importDraft);
    setImportErrors(errors);
    if (!puzzles.length) {
      toast('No valid puzzles parsed', { body: errors[0] ?? 'Check FEN formatting.' });
      return;
    }
    const existingFens = new Set(customPuzzles.map(c => c.fen));
    const unique = puzzles.filter(p => !existingFens.has(p.fen));
    if (!unique.length) {
      toast('All pasted puzzles are already imported');
      return;
    }
    const merged = [...customPuzzles, ...unique];
    setCustomPuzzles(merged);
    setPuzzleSource('custom');
    setCustomIdx(merged.length - unique.length);
    setImportDraft('');
    if (!errors.length) setImportOpen(false);
    resetPuzzleUi();
    playChime('ok');
    toast(`Imported ${unique.length} puzzle${unique.length === 1 ? '' : 's'}`);
  };

  const onPuzzleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    if (f.size > 512 * 1024) {
      toast('File too large (max 512 KB)');
      return;
    }
    const txt = await f.text();
    setImportDraft(txt);
    toast(`Loaded ${f.name} — tap Import Now to validate`);
  };

  const pgnText = useMemo(() => {
    const pairs: string[] = [];
    for (let i = 0; i < sans.length; i += 2) {
      pairs.push(`${i / 2 + 1}. ${sans[i]}${sans[i + 1] ? ` ${sans[i + 1]}` : ''}`);
    }
    return pairs.join(' ');
  }, [sans]);

  const effectivePuzzleFlip = flipped;

  return (
    <ModuleShell title="Chess Grandmaster" sub={`ELO ${elo} · ${stats.w}W ${stats.l}L ${stats.d}D · deterministic local engine`} onBack={onBack} icon={<Crown size={17} />}>
      <Tabs tabs={[{ id: 'play', label: 'Play the engine' }, { id: 'puzzles', label: `Puzzles ${done.length}/${PUZZLE_COUNT}` }]} active={tab} onChange={t => { setTab(t); setPuzzlePickerOpen(false); }} />
      {tab === 'play' && (
        <>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5">
            <div className="flex items-center gap-1.5">
              <Chip tone={thinking ? 'warn' : 'accent'}>
                {thinking ? 'Engine thinking…' : gameOver ? 'Game over' : twoPlayer ? `${state.turn === 'w' ? 'White' : 'Black'} to move` : state.turn === playerSide ? 'Your move' : 'Engine'}
              </Chip>
              {matDiff !== 0 && (
                <Chip tone="ok">{matDiff > 0 ? `White +${matDiff}` : `Black +${Math.abs(matDiff)}`}</Chip>
              )}
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setFlipped(f => !f)}
                aria-label="Flip chess board"
                className={cn('inline-flex h-8 items-center gap-1 rounded-md border px-2 text-[9.5px] font-bold', flipped ? 'grad border-transparent text-white' : 'border-white/15 bg-white/[.04] text-[var(--ink)]')}
              >
                <ArrowUpDown size={11} /> Flip
              </button>
              <button
                type="button"
                onClick={() => setShowCoords(c => !c)}
                aria-label="Toggle board coordinates"
                className={cn('inline-flex h-8 items-center rounded-md border px-2 text-[9.5px] font-bold', showCoords ? 'border-[var(--accent-2)]/40 text-[var(--accent-2)]' : 'border-white/10 text-[var(--muted)]')}
              >
                a1
              </button>
              {BOARD_THEMES.map(t => (
                <button key={t.id} onClick={() => setStats({ ...stats, theme: t.id })} aria-label={`${t.name} board theme`}
                  className={cn('h-7 w-7 rounded-md border-2', stats.theme === t.id ? 'border-[var(--accent-2)]' : 'border-white/10')}
                  style={{ background: `linear-gradient(135deg, ${t.light} 50%, ${t.dark} 50%)` }} />
              ))}
            </div>
          </div>
          <ChessBoard
            state={state}
            onPlay={m => applyMove(m, state, history, fens, sans)}
            disabled={thinking || !!gameOver || (!twoPlayer && state.turn !== playerSide)}
            lastMove={lastMove}
            themeId={stats.theme}
            flipped={flipped}
            showCoords={showCoords}
          />
          {gameOver && (
            <div className="bento-hero anim-pop mt-3 p-4 text-center">
              <p className="text-[14px] font-bold">{gameOver}</p>
              <p className="mt-1 text-[10px] text-[var(--muted)]">{twoPlayer ? 'Local Pass & Play match complete' : `New ELO: ${elo} · the engine scales depth & precision with your rating`}</p>
            </div>
          )}
          <div ref={listRef} className="no-scrollbar mt-2 flex gap-1 overflow-x-auto rounded-lg bg-white/[.03] p-1.5">
            {sans.length === 0 ? <span className="px-1 text-[9.5px] text-[var(--muted)]">Moves appear here in algebraic notation.</span> :
              sans.map((s, i) => <span key={i} className={cn('shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px]', i === sans.length - 1 ? 'bg-[color-mix(in_srgb,var(--accent)_25%,transparent)] font-bold' : 'text-[var(--muted)]')}>{i % 2 === 0 ? `${i / 2 + 1}.` : ''}{s}</span>)}
          </div>
          <div className="mt-2 flex gap-1.5">
            <Btn small className="flex-1" onClick={undo} disabled={history.length < (twoPlayer ? 1 : 2) || !!gameOver}><RotateCcw size={12} /> Undo</Btn>
            <Btn small className="flex-1" onClick={() => { if (!gameOver) finishGame('You resigned. The next game is a fresh start.', 0); }} disabled={!!gameOver}><Flag size={12} /> Resign</Btn>
            <Btn small variant="grad" className="flex-1" onClick={() => newGame('w')}>New White</Btn>
            <Btn small variant="soft" className="flex-1" onClick={() => newGame('b')}>As Black</Btn>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-1.5">
            <Btn small onClick={() => { setTwoPlayer(v => { const next = !v; newGame('w', next); return next; }); }} variant={twoPlayer ? 'grad' : 'ghost'}>
              {twoPlayer ? <><Users size={12} /> 2P Pass &amp; Play</> : <><Cpu size={12} /> vs Engine ({elo})</>}
            </Btn>
            <Btn small disabled={!!gameOver || thinking || (!twoPlayer && state.turn !== playerSide)} onClick={() => { const m = aiMoveAdaptive(state, 1400, sans.length); setHint(m ? `Hint: consider ${toSan(state, m)}` : 'No legal moves.'); }}>
              Hint move
            </Btn>
            <Btn small variant={unrated ? 'grad' : 'ghost'} onClick={() => setUnrated(!unrated)} ariaLabel="Toggle practice mode">{unrated ? 'Practice: ON (unrated)' : 'Rated: ON'}</Btn>
            <Btn small variant="soft" onClick={() => { setFenDraft(toFen(state)); setFenEditorOpen(o => !o); }}>FEN / PGN Tools</Btn>
          </div>
          {fenEditorOpen && (
            <div className="bento mt-2 space-y-2 p-2.5">
              <p className="micro text-[var(--accent-2)]">Board FEN &amp; Export</p>
              <input value={fenDraft} onChange={e => setFenDraft(e.target.value)} className="field font-mono text-[10px]" aria-label="Custom board FEN" />
              <div className="flex flex-wrap gap-1.5">
                <Btn small variant="grad" onClick={() => {
                  const v = validateFenStrict(fenDraft);
                  if (!v.ok || !v.state) { toast('Invalid FEN', { body: v.error }); return; }
                  setState(v.state); setHistory([]); setFens([]); setSans([]); setLastMove(null); setGameOver(null); setFenEditorOpen(false);
                  toast('Custom FEN loaded onto board');
                }}>Load FEN</Btn>
                <Btn small onClick={() => { void copyText(toFen(state)).then(ok => ok && toast('Current FEN copied')); }}><Copy size={11} /> Copy FEN</Btn>
                {sans.length > 0 && <Btn small onClick={() => download('nova-chess-game.pgn', `${pgnText}\n`, 'application/x-chess-pgn')}><Download size={11} /> Export PGN</Btn>}
              </div>
            </div>
          )}
          {hint && <p className="anim-fade mt-2 text-[11px] font-bold text-[var(--accent-2)]">{hint}</p>}
          {unrated && !twoPlayer && <p className="mt-1 text-[9.5px] text-[var(--muted)]">Practice games do not change your ELO, record or XP.</p>}
        </>
      )}
      {tab === 'puzzles' && (
        <>
          <div className="mb-2 flex items-center justify-between gap-2">
            <div className="flex min-w-0 flex-wrap items-center gap-1">
              <Chip tone={puzzleMsg === 'solved' ? 'ok' : activePuzzle.difficulty === 'hard' ? 'bad' : activePuzzle.difficulty === 'medium' ? 'warn' : 'accent'}>
                #{activePuzzle.idx + 1}/{activePuzzle.total} · {activePuzzle.difficulty} · {activePuzzle.state.turn === 'w' ? 'White' : 'Black'}
              </Chip>
              {!activePuzzle.isCustom && done.includes(activePuzzle.idx) && <Chip tone="ok">✓</Chip>}
              {puzzleStreak > 0 && <Chip tone="warn"><Flame size={10} /> {puzzleStreak}</Chip>}
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setFlipped(f => !f)}
                aria-label="Flip puzzle board"
                className={cn('inline-flex h-8 items-center gap-1 rounded-md border px-2 text-[9.5px] font-bold', effectivePuzzleFlip ? 'grad border-transparent text-white' : 'border-white/15 bg-white/[.04] text-[var(--ink)]')}
              >
                <ArrowUpDown size={11} /> Flip
              </button>
              {BOARD_THEMES.map(t => (
                <button key={t.id} onClick={() => setStats({ ...stats, theme: t.id })} aria-label={`${t.name} board theme`}
                  className={cn('h-7 w-7 rounded-md border-2', stats.theme === t.id ? 'border-[var(--accent-2)]' : 'border-white/10')}
                  style={{ background: `linear-gradient(135deg, ${t.light} 50%, ${t.dark} 50%)` }} />
              ))}
            </div>
          </div>

          <div className="mb-2 flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => { setPuzzleSource('builtin'); resetPuzzleUi(); }}
              className={cn('rounded-full border px-2.5 py-1 text-[9.5px] font-bold', puzzleSource === 'builtin' ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}
            >
              Built-in ({PUZZLE_COUNT})
            </button>
            <button
              type="button"
              onClick={() => {
                if (customPuzzles.length === 0) setImportOpen(true);
                else { setPuzzleSource('custom'); resetPuzzleUi(); }
              }}
              className={cn('rounded-full border px-2.5 py-1 text-[9.5px] font-bold', puzzleSource === 'custom' ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}
            >
              Imported ({customPuzzles.length})
            </button>
            <button
              type="button"
              onClick={() => setImportOpen(o => !o)}
              className="ml-auto inline-flex items-center gap-1 rounded-full border border-[var(--accent-2)]/40 bg-[color-mix(in_srgb,var(--accent-2)_10%,transparent)] px-2.5 py-1 text-[9.5px] font-bold text-[var(--accent-2)]"
            >
              <Plus size={11} /> Import Puzzles
            </button>
          </div>

          {importOpen && (
            <div className="bento mb-2.5 space-y-2 p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-bold text-[var(--accent-2)]">Import FEN / JSON Puzzles</p>
                <div className="flex gap-1.5">
                  <button type="button" onClick={() => setImportDraft(SAMPLE_IMPORT_FENS)} className="text-[9.5px] font-bold text-[var(--accent-2)] hover:underline">Sample pack</button>
                  <label className="inline-flex cursor-pointer items-center gap-1 text-[9.5px] font-bold text-[var(--muted)] hover:text-[var(--ink)]">
                    <Upload size={10} /> File
                    <input type="file" accept=".json,.fen,.txt" className="hidden" onChange={onPuzzleFile} />
                  </label>
                </div>
              </div>
              <textarea
                value={importDraft}
                onChange={e => setImportDraft(e.target.value)}
                rows={4}
                placeholder={'Paste 1 FEN per line:\n6k1/5ppp/8/3Q4/8/8/5PPP/6K1 w - - 0 1 | Back-rank mate | Qd8# | easy\nOr paste JSON [{ fen, theme, solutionSan, difficulty }]'}
                className="field font-mono text-[10px]"
                aria-label="Paste FEN or JSON chess puzzles"
              />
              {importErrors.length > 0 && (
                <div className="rounded-lg border border-[var(--warn)]/35 bg-[color-mix(in_srgb,var(--warn)_10%,transparent)] p-2 text-[9.5px] text-[var(--warn)]">
                  {importErrors.slice(0, 3).map((err, i) => <p key={i}>{err}</p>)}
                </div>
              )}
              <div className="flex flex-wrap gap-1.5">
                <Btn small variant="grad" onClick={handleImportSubmit}><Plus size={11} /> Import Now</Btn>
                {customPuzzles.length > 0 && (
                  <Btn small variant="soft" onClick={() => download('nova-chess-puzzles.json', JSON.stringify(customPuzzles, null, 2), 'application/json')}>
                    <Download size={11} /> Export Imported
                  </Btn>
                )}
                <Btn small onClick={() => setImportOpen(false)}>Close</Btn>
              </div>
            </div>
          )}

          <ChessBoard
            state={puzzleMsg === 'solved' && activePuzzle.solution ? makeMove(activePuzzle.state, puzzleLastMove ?? activePuzzle.solution) : activePuzzle.state}
            onPlay={tryPuzzleMove}
            lastMove={puzzleLastMove}
            themeId={stats.theme}
            disabled={puzzleMsg === 'solved'}
            flipped={effectivePuzzleFlip}
            showCoords={showCoords}
          />

          <div className="no-scrollbar mt-2 flex items-center justify-between gap-2 rounded-lg bg-white/[.03] px-2.5 py-1.5">
            <span className="truncate font-mono text-[10px] text-[var(--accent-2)]">
              {puzzleMsg === 'solved' ? `1. ${activePuzzle.solution ? toSan(activePuzzle.state, puzzleLastMove ?? activePuzzle.solution) : activePuzzle.san} ✓` : `${activePuzzle.state.turn === 'w' ? 'White' : 'Black'} to win${activePuzzle.theme ? ` · ${activePuzzle.theme}` : ''}`}
            </span>
            <span className="shrink-0 text-[9px] text-[var(--muted)]">
              {activePuzzle.isCustom ? `Imported ${activePuzzle.idx + 1}/${activePuzzle.total}` : `${done.length}/${PUZZLE_COUNT} solved`}
            </span>
          </div>

          {puzzleMsg === 'solved' ? (
            <div className="bento-hero anim-pop mt-2.5 flex items-center justify-between p-3.5">
              <div>
                <p className="flex items-center gap-1 text-[13px] font-bold"><Sparkles size={14} className="text-[var(--accent-2)]" /> Winning Move — {activePuzzle.san}</p>
                <p className="text-[9.5px] text-[var(--muted)]">Confirmed by local engine. Tap Next for the following puzzle.</p>
              </div>
              <Btn small variant="grad" onClick={() => loadPuzzle(activePuzzle.idx + 1)}>Next <ChevronRight size={12} /></Btn>
            </div>
          ) : (
            <>
              <form onSubmit={e => { e.preventDefault(); submitPuzzleText(); }} className="mt-2.5 flex gap-2">
                <input value={puzzleInput} onChange={e => setPuzzleInput(e.target.value)} placeholder="Tap a piece on the board or type move (e.g. Qh7#)" className="field flex-1 font-mono text-[11.5px]" aria-label="Puzzle move in SAN" />
                <Btn variant="grad" onClick={submitPuzzleText}>Play</Btn>
              </form>
              {puzzleMsg && <p className="anim-fade mt-1.5 text-[10.5px] text-[var(--warn)]">{puzzleMsg}</p>}
            </>
          )}

          <div className="mt-2 flex gap-1.5">
            <Btn small className="flex-1" onClick={() => loadPuzzle(activePuzzle.idx - 1)}><ChevronLeft size={12} /> Prev</Btn>
            <Btn small className="flex-1" onClick={() => loadPuzzle(activePuzzle.idx)}><RotateCcw size={12} /> Reset</Btn>
            <Btn small className="flex-1" onClick={() => activePuzzle.solution && setPuzzleHint(`Hint: move ${activePuzzle.state.board[activePuzzle.solution.from].toUpperCase()} from ${sqName(activePuzzle.solution.from)}`)}>Hint</Btn>
            <Btn small variant="soft" className="flex-1" onClick={() => loadPuzzle(activePuzzle.idx + 1)}>Next <ChevronRight size={12} /></Btn>
          </div>
          <div className="mt-1.5 flex gap-1.5">
            <Btn small className="flex-1" onClick={() => setRevealSolution(r => !r)}>{revealSolution ? 'Hide answer' : 'Show solution'}</Btn>
            <Btn small className="flex-1" onClick={() => setPuzzlePickerOpen(o => !o)}><Grid3X3 size={12} /> Select # ({activePuzzle.idx + 1})</Btn>
            {activePuzzle.isCustom && activePuzzle.customId && (
              <Btn small variant="soft" onClick={() => {
                const next = customPuzzles.filter(c => c.id !== activePuzzle.customId);
                setCustomPuzzles(next);
                if (next.length === 0) setPuzzleSource('builtin');
                else setCustomIdx(0);
                resetPuzzleUi();
                toast('Removed imported puzzle');
              }} ariaLabel="Delete imported puzzle"><Trash2 size={12} /></Btn>
            )}
          </div>
          {puzzleHint && <p className="anim-fade mt-2 text-[11px] font-bold text-[var(--accent-2)]">{puzzleHint}</p>}
          {revealSolution && <p className="anim-fade mt-2 text-[12px] font-bold text-[var(--accent-2)]">Solution: {activePuzzle.san}</p>}

          {puzzlePickerOpen && !activePuzzle.isCustom && (
            <div className="bento mt-3 p-3">
              {(['easy', 'medium', 'hard'] as const).map(diff => (
                <Section key={diff} title={`${diff} (${done.filter(i => getPuzzle(i).difficulty === diff).length} solved)`}>
                  <div className="grid grid-cols-6 gap-1.5">
                    {[...Array(PUZZLE_COUNT)].map((_, i) => i).filter(i => getPuzzle(i).difficulty === diff).map(i => (
                      <button key={i} onClick={() => loadPuzzle(i)} aria-label={`Puzzle ${i + 1}`}
                        className={cn('grid aspect-square min-h-9 place-items-center rounded-lg border text-[11px] font-bold',
                          i === puzzleIdx ? 'grad border-transparent text-white' : done.includes(i) ? 'border-[var(--ok)] bg-[color-mix(in_srgb,var(--ok)_14%,transparent)] text-[var(--ok)]' : 'bento bento-tile')}>
                        {done.includes(i) ? '✓' : i + 1}
                      </button>
                    ))}
                  </div>
                </Section>
              ))}
            </div>
          )}
        </>
      )}
    </ModuleShell>
  );
}
