import {
  ArrowLeft, ArrowUpDown, BookOpen, Check, ChevronLeft, ChevronRight, Copy, Cpu, Crown,
  Download, Flag, Grid3X3, Lightbulb, Palette, Play, Plus, RotateCcw, Settings, Sparkles,
  Swords, Trash2, Upload, Users, Volume2, VolumeX,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { createPortal } from 'react-dom';
import {
  aiMoveAdaptive, CHESS_BOARD_THEMES, CHESS_HIGHLIGHT_STYLES, CHESS_OPENINGS, CHESS_PIECE_STYLES,
  CHESS_TACTIC_GUIDES, chessRankTitle, computeCapturesAndExtra, DEFAULT_CHESS_PREFS, fromFen,
  gameStatus, getPuzzle, initialState, kingSq, legalMoves, makeMove, parseImportedPuzzles,
  parseSanLike, PUZZLE_COUNT, SAMPLE_IMPORT_FENS, sqName, toFen,
  toSan, updateElo, validateFenStrict, type ChessPrefs, type ChessState, type CustomPuzzle, type Move,
} from '@/lib/chess';
import { addXp } from '@/lib/xp';
import { copyText, dayKey, download, fmtClock, haptic, hashStr, playChime, toast } from '@/lib/utils';
import { ChessPieceSvg } from '@/components/ChessPieces';
import { Btn, Chip, ModuleShell, Progress, Section, Toggle, useLocalState, type ModuleProps } from '@/components/ui';
import { cn } from '@/utils/cn';

type ChessScreen = 'menu' | 'play-menu' | 'play' | 'puzzles' | 'puzzle-library' | 'themes' | 'settings';

const AI_PRESETS: { id: ChessPrefs['aiDifficulty']; label: string; elo: number; desc: string }[] = [
  { id: 'adaptive', label: 'Adaptive AI', elo: 0, desc: 'Matches your current rating & scales depth dynamically' },
  { id: 'beginner', label: 'Casual Novice', elo: 720, desc: 'Friendly tactical slips · great for learning principles' },
  { id: 'club', label: 'Club Player', elo: 1050, desc: 'Solid 2-ply calculation & captures' },
  { id: 'tactician', label: 'Tactician', elo: 1350, desc: 'Punishes loose pieces · sharper middlegames' },
  { id: 'master', label: 'Grandmaster', elo: 1650, desc: 'Full 3-ply negamax search with near-zero blunders' },
];

const CLOCK_PRESETS: { min: ChessPrefs['clockMinutes']; inc: ChessPrefs['clockIncSec']; label: string }[] = [
  { min: 0, inc: 0, label: 'No Timer' },
  { min: 3, inc: 2, label: '3+2 Blitz' },
  { min: 5, inc: 0, label: '5+0 Blitz' },
  { min: 10, inc: 0, label: '10+0 Rapid' },
  { min: 15, inc: 5, label: '15+5 Classical' },
];

function useArenaBounds(active: boolean) {
  const [bounds, setBounds] = useState<{ top: number; bottom: number }>({ top: 138, bottom: 68 });
  useEffect(() => {
    if (!active) return;
    const measure = () => {
      const hdr = document.querySelector('header');
      const nav = document.querySelector('nav[aria-label="Primary"]');
      const top = hdr ? Math.ceil(hdr.getBoundingClientRect().bottom) : 138;
      const bottom = nav ? Math.ceil(Math.max(0, window.innerHeight - nav.getBoundingClientRect().top)) : 68;
      setBounds(prev => (prev.top === top && prev.bottom === bottom ? prev : { top, bottom }));
    };
    measure();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    const hdr = document.querySelector('header');
    const nav = document.querySelector('nav[aria-label="Primary"]');
    if (hdr && ro) ro.observe(hdr);
    if (nav && ro) ro.observe(nav);
    window.addEventListener('resize', measure);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [active]);
  return bounds;
}

function ChessBoard({
  state, onPlay, disabled, lastMove, prefs, flipped = false, maxBoardCss, allowUnderpromotion,
}: {
  state: ChessState;
  onPlay: (m: Move) => void;
  disabled?: boolean;
  lastMove?: Move | null;
  prefs: ChessPrefs;
  flipped?: boolean;
  maxBoardCss?: string;
  allowUnderpromotion?: boolean;
}) {
  const [sel, setSel] = useState<number | null>(null);
  const [promo, setPromo] = useState<{ from: number; to: number } | null>(null);
  const moves = useMemo(() => legalMoves(state), [state]);
  const theme = CHESS_BOARD_THEMES.find(t => t.id === prefs.boardTheme) ?? CHESS_BOARD_THEMES[0];
  const pieceStyle = CHESS_PIECE_STYLES.find(p => p.id === prefs.pieceStyle) ?? CHESS_PIECE_STYLES[0];
  const hi = CHESS_HIGHLIGHT_STYLES.find(h => h.id === prefs.highlightStyle) ?? CHESS_HIGHLIGHT_STYLES[0];
  const st = useMemo(() => gameStatus(state), [state]);
  const checkSq = prefs.highlightLastMove && (st === 'check' || st === 'checkmate') ? kingSq(state.board, state.turn) : -1;

  useEffect(() => { setSel(null); setPromo(null); }, [state, flipped]);
  const targets = sel == null ? [] : moves.filter(m => m.from === sel);

  const tap = (sq: number) => {
    if (disabled) return;
    const piece = state.board[sq];
    if (sel != null) {
      const options = targets.filter(m => m.to === sq);
      if (options.length) {
        if (options[0].promo) {
          if (prefs.alwaysQueen && !allowUnderpromotion) {
            const queenMove = options.find(m => m.promo === 'Q') ?? options[0];
            onPlay(queenMove);
            setSel(null);
          } else {
            setPromo({ from: sel, to: sq });
          }
        } else {
          onPlay(options[0]);
          setSel(null);
        }
        return;
      }
    }
    if (piece && ((state.turn === 'w') === (piece === piece.toUpperCase()))) setSel(sq === sel ? null : sq);
    else setSel(null);
  };

  return (
    <div className="relative mx-auto w-full" style={maxBoardCss ? { maxWidth: maxBoardCss } : undefined}>
      <div
        className="grid grid-cols-8 overflow-hidden rounded-xl border-2 shadow-2xl"
        style={{ borderColor: `${theme.border}55` }}
        role="grid"
        aria-label="Chess board"
      >
        {[...Array(64)].map((_, visIdx) => {
          const sq = flipped ? 63 - visIdx : visIdx;
          const dark = (Math.floor(sq / 8) + (sq % 8)) % 2 === 1;
          const p = state.board[sq];
          const isTarget = prefs.showLegalMoves && targets.some(m => m.to === sq);
          const isLast = prefs.highlightLastMove && lastMove && (lastMove.from === sq || lastMove.to === sq);
          return (
            <button
              key={visIdx}
              type="button"
              onClick={() => tap(sq)}
              role="gridcell"
              aria-label={`${sqName(sq)}${p ? `, ${p === p.toUpperCase() ? 'white' : 'black'} ${p.toUpperCase()}` : ', empty'}`}
              className="relative grid aspect-square place-items-center"
              style={{
                background:
                  sq === checkSq
                    ? '#991b1b'
                    : sel === sq
                      ? `color-mix(in srgb, ${hi.color} 56%, ${dark ? theme.dark : theme.light})`
                      : isLast
                        ? `color-mix(in srgb, ${hi.color} 26%, ${dark ? theme.dark : theme.light})`
                        : dark ? theme.dark : theme.light,
              }}
            >
              {isTarget && (
                <span
                  className={cn('absolute rounded-full', p ? 'inset-0.5 border-2' : 'h-2.5 w-2.5 opacity-80')}
                  style={p ? { borderColor: hi.dot } : { background: hi.dot }}
                />
              )}
              {p && <ChessPieceSvg piece={p} pieceStyle={pieceStyle} className="relative z-10" />}
              {prefs.showCoords && visIdx % 8 === 0 && (
                <span className="absolute left-0.5 top-0 text-[7px] font-bold opacity-55" style={{ color: dark ? theme.light : theme.dark }}>
                  {8 - Math.floor(sq / 8)}
                </span>
              )}
              {prefs.showCoords && visIdx >= 56 && (
                <span className="absolute bottom-0 right-0.5 text-[7px] font-bold opacity-55" style={{ color: dark ? theme.light : theme.dark }}>
                  {'abcdefgh'[sq % 8]}
                </span>
              )}
            </button>
          );
        })}
      </div>
      {promo && (
        <div className="absolute inset-0 z-20 grid place-items-center rounded-xl bg-black/75">
          <div className="bento anim-pop flex gap-2 p-3">
            {['Q', 'R', 'B', 'N'].map(pr => (
              <button
                key={pr}
                type="button"
                onClick={() => {
                  const m = moves.find(x => x.from === promo.from && x.to === promo.to && x.promo === pr);
                  if (m) onPlay(m);
                  setPromo(null);
                }}
                aria-label={`Promote to ${pr}`}
                className="grid h-12 w-12 place-items-center rounded-lg bg-white/10"
              >
                <ChessPieceSvg piece={state.turn === 'w' ? pr : pr.toLowerCase()} pieceStyle={pieceStyle} sizeClass="h-8 w-8" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function PlayerStrip({
  label, sub, active, side, capturedPieces, captureCount, extraScore, clockSec, untimed, pieceStyleId,
}: {
  label: string;
  sub?: string;
  active: boolean;
  side: 'w' | 'b';
  capturedPieces: string[];
  captureCount: number;
  extraScore: number;
  clockSec?: number;
  untimed?: boolean;
  pieceStyleId: string;
}) {
  const pieceStyle = CHESS_PIECE_STYLES.find(p => p.id === pieceStyleId) ?? CHESS_PIECE_STYLES[0];
  return (
    <div
      className={cn(
        'flex items-center justify-between gap-2 rounded-xl border px-2.5 py-1.5 transition',
        active ? 'border-[var(--accent-2)]/55 bg-[color-mix(in_srgb,var(--accent-2)_10%,var(--surface))]' : 'border-white/10 bg-white/[.03]',
      )}
    >
      <div className="flex min-w-0 items-center gap-2">
        <span
          className={cn(
            'grid h-6 w-6 shrink-0 place-items-center rounded-lg border',
            side === 'w' ? 'border-slate-900/15 bg-white/95' : 'border-white/15 bg-slate-900',
          )}
        >
          <ChessPieceSvg piece={side === 'w' ? 'K' : 'k'} pieceStyle={pieceStyle} sizeClass="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <p className="truncate text-[11px] font-bold leading-tight">{label}</p>
            {active && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ok)]" />}
          </div>
          <div className="flex items-center gap-1 text-[10px] leading-tight">
            {captureCount > 0 ? (
              <span className="inline-flex items-center gap-1">
                <span className="font-bold text-[var(--accent-2)]">({captureCount})</span>
                <span
                  className={cn(
                    'inline-flex items-center gap-0.5 truncate rounded border px-1 py-0.5 leading-none',
                    side === 'w' ? 'border-slate-900/15 bg-white/90' : 'border-white/15 bg-slate-900/90',
                  )}
                >
                  {capturedPieces.slice(0, 8).map((cp, idx) => (
                    <ChessPieceSvg key={`${cp}-${idx}`} piece={cp} pieceStyle={pieceStyle} sizeClass="h-3 w-3 shrink-0" />
                  ))}
                  {capturedPieces.length > 8 ? <span className={cn('text-[9px] font-bold', side === 'w' ? 'text-slate-900' : 'text-white')}>…</span> : null}
                </span>
              </span>
            ) : (
              <span className="text-[9px] text-[var(--muted)]">{sub || '0 captures'}</span>
            )}
            {extraScore > 0 && (
              <span className="rounded bg-[color-mix(in_srgb,var(--ok)_22%,transparent)] px-1 py-px text-[9px] font-extrabold text-[var(--ok)] tabular">
                +{extraScore}
              </span>
            )}
          </div>
        </div>
      </div>
      {!untimed && typeof clockSec === 'number' && (
        <span className={cn('shrink-0 rounded-lg px-2 py-0.5 font-mono text-[11px] font-bold tabular', clockSec <= 20 ? 'bg-[var(--bad)]/25 text-[var(--bad)]' : active ? 'grad text-white' : 'bg-white/[.06] text-[var(--muted)]')}>
          {fmtClock(clockSec)}
        </span>
      )}
    </div>
  );
}

export default function Chess({ onBack, target }: ModuleProps) {
  const [screen, setScreen] = useState<ChessScreen>(target === 'puzzles' ? 'puzzles' : 'menu');
  const [elo, setElo] = useLocalState('nova_chess_elo', 1000);
  const [stats, setStats] = useLocalState('nova_chess_stats', { w: 0, l: 0, d: 0, theme: 'nebula' });
  const [rawPrefs, setRawPrefs] = useLocalState<Partial<ChessPrefs>>('nova_chess_prefs', DEFAULT_CHESS_PREFS);
  const prefs: ChessPrefs = useMemo(() => ({
    ...DEFAULT_CHESS_PREFS,
    boardTheme: stats.theme || DEFAULT_CHESS_PREFS.boardTheme,
    ...rawPrefs,
  }), [rawPrefs, stats.theme]);
  const updatePrefs = (patch: Partial<ChessPrefs>) => {
    setRawPrefs({ ...prefs, ...patch });
    if (patch.boardTheme) setStats({ ...stats, theme: patch.boardTheme });
  };

  const [done, setDone] = useLocalState<number[]>('nova_puzzles_done', []);
  const [customPuzzles, setCustomPuzzles] = useLocalState<CustomPuzzle[]>('nova_chess_custom_puzzles', []);
  const [unrated, setUnrated] = useLocalState('nova_chess_unrated', false);

  // Match setup & live state
  const [setupSide, setSetupSide] = useState<'w' | 'b' | 'rand'>('w');
  const [selectedOpening, setSelectedOpening] = useState('standard');
  const [state, setState] = useState<ChessState>(initialState);
  const [matchCustomFen, setMatchCustomFen] = useState<string | undefined>(undefined);
  const [matchRefBoard, setMatchRefBoard] = useState<string[] | undefined>(undefined);
  const [history, setHistory] = useState<ChessState[]>([]);
  const [fens, setFens] = useState<string[]>(() => [toFen(initialState()).split(' ').slice(0, 4).join(' ')]);
  const [sans, setSans] = useState<string[]>([]);
  const [lastMove, setLastMove] = useState<Move | null>(null);
  const [playerSide, setPlayerSide] = useState<'w' | 'b'>('w');
  const [twoPlayer, setTwoPlayer] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [gameOver, setGameOver] = useState<string | null>(null);
  const gameOverRef = useRef(false);
  const [clockW, setClockW] = useState(0);
  const [clockB, setClockB] = useState(0);
  const [matchClockMin, setMatchClockMin] = useState(0);
  const [matchClockInc, setMatchClockInc] = useState(0);
  const puzzleMsgTimerRef = useRef<number | null>(null);

  // Settings FEN/PGN drawer
  const [fenDraft, setFenDraft] = useState('');
  const [tacticIdx, setTacticIdx] = useState(() => hashStr(dayKey()) % CHESS_TACTIC_GUIDES.length);

  // Puzzles state
  const [puzzleSource, setPuzzleSource] = useState<'builtin' | 'custom'>('builtin');
  const [puzzleDiffFilter, setPuzzleDiffFilter] = useState<'all' | 'easy' | 'medium' | 'hard'>('all');
  const [puzzleIdx, setPuzzleIdx] = useState<number>(() => {
    const firstOpen = [...Array(PUZZLE_COUNT)].findIndex((_, i) => !done.includes(i));
    return firstOpen >= 0 ? firstOpen : 0;
  });
  const [customIdx, setCustomIdx] = useState(0);
  const [puzzleStreak, setPuzzleStreak] = useState(0);
  const [importOpen, setImportOpen] = useState(false);
  const [importDraft, setImportDraft] = useState('');
  const [importErrors, setImportErrors] = useState<string[]>([]);
  const [puzzleMsg, setPuzzleMsg] = useState<string | null>(null);
  const [puzzleSolvedSan, setPuzzleSolvedSan] = useState<string | null>(null);
  const [puzzleLastMove, setPuzzleLastMove] = useState<Move | null>(null);
  const [puzzlePlayedState, setPuzzlePlayedState] = useState<ChessState | null>(null);

  useEffect(() => {
    if (target === 'puzzles') setScreen('puzzles');
  }, [target]);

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
  const aiPreset = AI_PRESETS.find(a => a.id === prefs.aiDifficulty) ?? AI_PRESETS[0];
  const aiTargetElo = aiPreset.elo > 0 ? aiPreset.elo : elo;
  const playCaptures = useMemo(() => computeCapturesAndExtra(state.board, matchRefBoard), [state.board, matchRefBoard]);
  const currentPuzzleBoard = puzzlePlayedState?.board ?? activePuzzle.state.board;
  const puzzleCaptures = useMemo(
    () => computeCapturesAndExtra(currentPuzzleBoard, activePuzzle.state.board),
    [currentPuzzleBoard, activePuzzle.state.board],
  );

  const resetPuzzleUi = () => {
    if (puzzleMsgTimerRef.current !== null) {
      window.clearTimeout(puzzleMsgTimerRef.current);
      puzzleMsgTimerRef.current = null;
    }
    setPuzzleMsg(null);
    setPuzzleSolvedSan(null);
    setPuzzleLastMove(null);
    setPuzzlePlayedState(null);
  };
  useEffect(() => () => {
    if (puzzleMsgTimerRef.current !== null) window.clearTimeout(puzzleMsgTimerRef.current);
  }, []);

  const loadPuzzle = (nextIdx: number) => {
    if (puzzleSource === 'custom' && customPuzzles.length > 0) {
      setCustomIdx(((nextIdx % customPuzzles.length) + customPuzzles.length) % customPuzzles.length);
    } else {
      setPuzzleIdx(((nextIdx % PUZZLE_COUNT) + PUZZLE_COUNT) % PUZZLE_COUNT);
    }
    resetPuzzleUi();
  };

  const finishGame = (msg: string, result: 1 | 0 | 0.5) => {
    // A mate/timeout race can fire twice in the same tick (AI timer vs. clock
    // interval), which would double-count ELO, stats and XP. First result wins.
    if (gameOverRef.current) return;
    gameOverRef.current = true;
    setGameOver(msg);
    if (prefs.confirmSound && result === 1) playChime('win');
    if (unrated || twoPlayer) return;
    const newElo = updateElo(elo, aiTargetElo, result);
    setElo(newElo);
    setStats({
      ...stats,
      w: stats.w + (result === 1 ? 1 : 0),
      l: stats.l + (result === 0 ? 1 : 0),
      d: stats.d + (result === 0.5 ? 1 : 0),
    });
    addXp(result === 1 ? 30 : result === 0.5 ? 12 : 5, 'Chess game');
    if (result === 1) window.dispatchEvent(new CustomEvent('nova:confetti'));
  };

  const applyMove = (m: Move, s: ChessState, h: ChessState[], f: string[], sanList: string[]) => {
    if (gameOverRef.current) return;
    const san = toSan(s, m);
    const next = makeMove(s, m);
    const nf = [...f, toFen(next).split(' ').slice(0, 4).join(' ')];
    if (matchClockMin > 0 && matchClockInc > 0) {
      if (s.turn === 'w') setClockW(c => c + matchClockInc);
      else setClockB(c => c + matchClockInc);
    }
    setState(next);
    setHistory([...h, s]);
    setFens(nf);
    setSans([...sanList, san]);
    setLastMove(m);
    if (twoPlayer && prefs.autoFlip2P) setFlipped(next.turn === 'b');
    haptic(8);
    if (prefs.confirmSound) playChime('tap');
    const st = gameStatus(next, nf);
    if (st === 'checkmate') {
      const winnerSide = next.turn === 'w' ? 'Black' : 'White';
      const msg = twoPlayer
        ? `Checkmate! ${winnerSide} wins.`
        : next.turn === playerSide
          ? `Checkmate — ${aiPreset.label} wins.`
          : 'Checkmate! You win.';
      finishGame(msg, next.turn === playerSide ? 0 : 1);
    } else if (st === 'stalemate') finishGame('Stalemate — Draw.', 0.5);
    else if (st === 'insufficient') finishGame('Draw — Insufficient material.', 0.5);
    else if (st === 'fifty') finishGame('Draw — 50-move rule.', 0.5);
    else if (st === 'repetition') finishGame('Draw — Threefold repetition.', 0.5);
  };

  // AI turn trigger
  useEffect(() => {
    if (screen !== 'play' || twoPlayer || gameOver || state.turn !== aiSide) return;
    setThinking(true);
    const t = setTimeout(() => {
      const m = aiMoveAdaptive(state, aiTargetElo, sans.length);
      setThinking(false);
      if (m) applyMove(m, state, history, fens, sans);
    }, 320);
    return () => { clearTimeout(t); setThinking(false); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, screen, twoPlayer, gameOver, aiSide, aiTargetElo]);

  // Countdown clock during active Play match (pure state ticks + separate timeout detector for StrictMode safety)
  useEffect(() => {
    if (screen !== 'play' || matchClockMin <= 0 || gameOver || history.length === 0) return;
    const t = window.setInterval(() => {
      if (state.turn === 'w') setClockW(prev => Math.max(0, prev - 1));
      else setClockB(prev => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(t);
  }, [screen, matchClockMin, gameOver, state.turn, history.length]);

  useEffect(() => {
    if (screen !== 'play' || matchClockMin <= 0 || gameOver || history.length === 0) return;
    if (clockW <= 0) {
      finishGame(
        twoPlayer ? 'Time out — Black wins!' : playerSide === 'w' ? 'Time out — Engine wins.' : 'Engine flagged — You win!',
        twoPlayer ? 0.5 : playerSide === 'w' ? 0 : 1,
      );
    } else if (clockB <= 0) {
      finishGame(
        twoPlayer ? 'Time out — White wins!' : playerSide === 'b' ? 'Time out — Engine wins.' : 'Engine flagged — You win!',
        twoPlayer ? 0.5 : playerSide === 'b' ? 0 : 1,
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clockW, clockB, screen, matchClockMin, gameOver, history.length]);

  const startMatch = (isTwoPlayer: boolean, customFen?: string) => {
    const chosenSide: 'w' | 'b' = isTwoPlayer
      ? 'w'
      : setupSide === 'rand' ? (Math.random() < 0.5 ? 'w' : 'b') : setupSide;
    const opening = CHESS_OPENINGS.find(o => o.id === selectedOpening) ?? CHESS_OPENINGS[0];
    const startState = customFen ? fromFen(customFen) : fromFen(opening.fen);
    const cm = prefs.clockMinutes;
    const ci = prefs.clockIncSec;
    setTwoPlayer(isTwoPlayer);
    setPlayerSide(customFen ? startState.turn : chosenSide);
    setFlipped(isTwoPlayer ? false : (customFen ? startState.turn === 'b' : chosenSide === 'b'));
    setState(startState);
    setMatchCustomFen(customFen);
    setMatchRefBoard(customFen ? [...startState.board] : opening.id !== 'standard' ? [...initialState().board] : undefined);
    setHistory([]);
    setFens([toFen(startState).split(' ').slice(0, 4).join(' ')]);
    setSans([]);
    setLastMove(null);
    setGameOver(null);
    gameOverRef.current = false;
    setMatchClockMin(cm);
    setMatchClockInc(ci);
    const baseSec = cm * 60;
    setClockW(baseSec);
    setClockB(baseSec);
    setScreen('play');
  };

  const undo = () => {
    const step = twoPlayer ? 1 : 2;
    if (thinking || history.length < step || gameOver) return;
    const prev = history[history.length - step];
    setState(prev);
    setHistory(history.slice(0, -step));
    setFens(fens.slice(0, -step));
    setSans(sans.slice(0, -step));
    setLastMove(null);
  };

  const tryPuzzleMove = (m: Move) => {
    if (puzzleMsg === 'solved') return;
    if (puzzleMsgTimerRef.current !== null) {
      window.clearTimeout(puzzleMsgTimerRef.current);
      puzzleMsgTimerRef.current = null;
    }
    const pState = activePuzzle.state;
    const next = makeMove(pState, m);
    const isMate = gameStatus(next) === 'checkmate';
    const matchesTarget = activePuzzle.solution && m.from === activePuzzle.solution.from && m.to === activePuzzle.solution.to && m.promo === activePuzzle.solution.promo;
    if (isMate || matchesTarget) {
      setPuzzleMsg('solved');
      setPuzzleSolvedSan(toSan(pState, m));
      setPuzzleLastMove(m);
      setPuzzlePlayedState(next);
      setPuzzleStreak(s => s + 1);
      if (prefs.confirmSound) playChime('win');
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
      setPuzzleMsg(`Not "${toSan(pState, m)}" — find the mate`);
      haptic(40);
      puzzleMsgTimerRef.current = window.setTimeout(() => {
        puzzleMsgTimerRef.current = null;
        setPuzzleMsg(null);
      }, 1600);
    }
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
    if (errors.length) {
      toast(`Imported ${unique.length} · ${errors.length} skipped`, { body: errors[0] });
    } else {
      toast(`Imported ${unique.length} puzzle${unique.length === 1 ? '' : 's'}`);
    }
    setScreen('puzzles');
  };

  const onPuzzleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    if (f.size > 512 * 1024) { toast('File too large (max 512 KB)'); return; }
    setImportDraft(await f.text());
    toast(`Loaded ${f.name} — tap Import Now`);
  };

  const totalGames = stats.w + stats.l + stats.d;
  const winPct = totalGames > 0 ? Math.round((stats.w / totalGames) * 100) : 0;
  const rankTitle = chessRankTitle(elo);
  const dailyTip = CHESS_TACTIC_GUIDES[tacticIdx % CHESS_TACTIC_GUIDES.length];
  const arenaBounds = useArenaBounds(screen === 'play' || screen === 'puzzles');

  // ═══════════════════════════════════════════════════════════════════════════
  // 1 & 2. CLEAN, ZERO-SCROLL ACTIVE ARENA FOR PLAY & PUZZLES
  // ═══════════════════════════════════════════════════════════════════════════
  if (screen === 'play' || screen === 'puzzles') {
    const isPuzzle = screen === 'puzzles';
    const effectiveFlipped = isPuzzle ? activePuzzle.state.turn === 'b' : flipped;
    const topIsBlack = !effectiveFlipped;
    const capStats = isPuzzle ? puzzleCaptures : playCaptures;

    // Orient capture display so top bar shows opponent's captures & bottom bar shows player's captures
    const topSide: 'w' | 'b' = topIsBlack ? 'b' : 'w';
    const botSide: 'w' | 'b' = topIsBlack ? 'w' : 'b';
    const topCapPieces = topSide === 'w' ? capStats.capturedByWhite : capStats.capturedByBlack;
    const botCapPieces = botSide === 'w' ? capStats.capturedByWhite : capStats.capturedByBlack;
    const topExtra = topSide === 'w' ? capStats.extraW : capStats.extraB;
    const botExtra = botSide === 'w' ? capStats.extraW : capStats.extraB;

    const topLabel = isPuzzle
      ? `Puzzle #${activePuzzle.idx + 1}/${activePuzzle.total} · ${activePuzzle.difficulty}`
      : twoPlayer
        ? (topSide === 'w' ? 'Friend · White' : 'Friend · Black')
        : (topSide === aiSide ? `${aiPreset.label} (${aiTargetElo})` : `You (${elo})`);

    const botLabel = isPuzzle
      ? `${activePuzzle.state.turn === 'w' ? 'White' : 'Black'} to mate`
      : twoPlayer
        ? (botSide === 'w' ? 'You · White' : 'Friend · Black')
        : (botSide === playerSide ? `You (${elo})` : `${aiPreset.label} (${aiTargetElo})`);

    const topTurn = isPuzzle
      ? activePuzzle.state.turn === topSide && puzzleMsg !== 'solved'
      : !gameOver && state.turn === topSide;
    const botTurn = isPuzzle
      ? activePuzzle.state.turn === botSide && puzzleMsg !== 'solved'
      : !gameOver && state.turn === botSide;

    return createPortal(
      <div
        data-no-swipe="true"
        className="fixed inset-0 z-20 mx-auto flex w-full max-w-[430px] flex-col justify-between overflow-y-auto overscroll-contain bg-[var(--bg)] px-3"
        style={{ paddingTop: arenaBounds.top + 2, paddingBottom: arenaBounds.bottom + 2 }}
      >
        <PlayerStrip
          label={topLabel}
          sub={isPuzzle ? (activePuzzle.theme ?? 'Find mate in 1') : thinking && state.turn === aiSide ? 'Thinking…' : undefined}
          active={topTurn}
          side={topSide}
          capturedPieces={topCapPieces}
          captureCount={topCapPieces.length}
          extraScore={topExtra}
          clockSec={topSide === 'w' ? clockW : clockB}
          untimed={isPuzzle || matchClockMin === 0}
          pieceStyleId={prefs.pieceStyle}
        />

        <div className="relative my-1 flex min-h-0 flex-1 items-center justify-center overflow-hidden" style={{ minHeight: 'min(88vw, 41vh, 336px)' }}>
          {isPuzzle ? (
            <ChessBoard
              state={puzzlePlayedState ?? activePuzzle.state}
              onPlay={tryPuzzleMove}
              lastMove={puzzleLastMove}
              prefs={prefs}
              disabled={puzzleMsg === 'solved'}
              flipped={effectiveFlipped}
              allowUnderpromotion={Boolean(activePuzzle.solution?.promo && activePuzzle.solution.promo !== 'Q')}
              maxBoardCss="min(88vw, 41vh, 336px)"
            />
          ) : (
            <ChessBoard
              state={state}
              onPlay={m => applyMove(m, state, history, fens, sans)}
              disabled={thinking || !!gameOver || (!twoPlayer && state.turn !== playerSide)}
              lastMove={lastMove}
              prefs={prefs}
              flipped={effectiveFlipped}
              maxBoardCss="min(88vw, 41vh, 336px)"
            />
          )}

          {!isPuzzle && gameOver && (
            <div className="absolute inset-0 z-20 grid place-items-center bg-black/70 px-4">
              <div className="bento anim-pop w-full max-w-[300px] p-4 text-center">
                <p className="text-[14px] font-bold">{gameOver}</p>
                <p className="mt-1 text-[10px] text-[var(--muted)]">
                  {twoPlayer ? 'Local match finished' : `Rating: ${elo} ELO (${rankTitle})`}
                </p>
                <div className="mt-3 flex gap-2">
                  <Btn small variant="grad" className="flex-1" onClick={() => startMatch(twoPlayer, matchCustomFen)}>Rematch</Btn>
                  <Btn small className="flex-1" onClick={() => setScreen('menu')}>Menu</Btn>
                </div>
              </div>
            </div>
          )}

          {isPuzzle && puzzleMsg && (
            <div
              className={cn(
                'pointer-events-none absolute bottom-2 left-1/2 z-20 -translate-x-1/2 rounded-full px-3 py-1 text-[10.5px] font-bold shadow-lg',
                puzzleMsg === 'solved'
                  ? 'bg-[var(--ok)] text-slate-950'
                  : 'bg-black/85 text-[var(--warn)] border border-[var(--warn)]/40',
              )}
            >
              {puzzleMsg === 'solved' ? `✓ Solved · ${puzzleSolvedSan ?? activePuzzle.san}` : puzzleMsg}
            </div>
          )}
        </div>

        <PlayerStrip
          label={botLabel}
          sub={isPuzzle ? (puzzleStreak > 0 ? `${puzzleStreak} streak` : `${done.length}/${PUZZLE_COUNT} solved`) : (unrated && !twoPlayer ? 'Unrated' : undefined)}
          active={botTurn}
          side={botSide}
          capturedPieces={botCapPieces}
          captureCount={botCapPieces.length}
          extraScore={botExtra}
          clockSec={botSide === 'w' ? clockW : clockB}
          untimed={isPuzzle || matchClockMin === 0}
          pieceStyleId={prefs.pieceStyle}
        />

        {!isPuzzle ? (
          <div className="mt-1 flex items-center gap-1.5">
            <Btn small onClick={() => setScreen('menu')} ariaLabel="Back to Chess menu"><ArrowLeft size={12} /> Menu</Btn>
            <Btn small className="flex-1" onClick={undo} disabled={thinking || history.length < (twoPlayer ? 1 : 2) || !!gameOver}><RotateCcw size={12} /> Undo</Btn>
            <Btn small onClick={() => setFlipped(f => !f)} ariaLabel="Flip chess board"><ArrowUpDown size={12} /></Btn>
            <Btn
              small
              variant="soft"
              className="flex-1"
              onClick={() => {
                if (!gameOver) {
                  if (history.length === 0) setScreen('menu');
                  else {
                    const who = twoPlayer ? (state.turn === 'w' ? 'White' : 'Black') : 'You';
                    finishGame(`${who} resigned.`, 0);
                  }
                } else {
                  startMatch(twoPlayer, matchCustomFen);
                }
              }}
            >
              <Flag size={12} /> {gameOver ? 'Again' : 'Resign'}
            </Btn>
          </div>
        ) : (
          <div className="mt-1 flex items-center gap-1.5">
            <Btn small onClick={() => setScreen('menu')} ariaLabel="Back to Chess menu"><ArrowLeft size={12} /> Menu</Btn>
            <Btn small onClick={() => loadPuzzle(activePuzzle.idx - 1)} ariaLabel="Previous puzzle"><ChevronLeft size={13} /></Btn>
            <Btn small onClick={() => setScreen('puzzle-library')} ariaLabel="Open puzzle list"><Grid3X3 size={12} /> #{activePuzzle.idx + 1}</Btn>
            <Btn
              small
              variant="soft"
              onClick={() => {
                if (puzzleMsg === 'solved') loadPuzzle(activePuzzle.idx);
                else if (activePuzzle.solution) {
                  // Cancel a pending wrong-move toast so it cannot wipe the hint.
                  if (puzzleMsgTimerRef.current !== null) {
                    window.clearTimeout(puzzleMsgTimerRef.current);
                    puzzleMsgTimerRef.current = null;
                  }
                  setPuzzleMsg(`Hint: ${sqName(activePuzzle.solution.from)} → ${sqName(activePuzzle.solution.to)}`);
                }
              }}
            >
              <Lightbulb size={12} /> {puzzleMsg === 'solved' ? 'Retry' : 'Hint'}
            </Btn>
            <Btn small variant="grad" className="flex-1" onClick={() => loadPuzzle(activePuzzle.idx + 1)}>
              Next <ChevronRight size={12} />
            </Btn>
          </div>
        )}
      </div>,
      document.body,
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 3. CHESS MAIN MENU (HOME)
  // ═══════════════════════════════════════════════════════════════════════════
  if (screen === 'menu') {
    const activeTheme = CHESS_BOARD_THEMES.find(t => t.id === prefs.boardTheme) ?? CHESS_BOARD_THEMES[0];
    const activePiece = CHESS_PIECE_STYLES.find(p => p.id === prefs.pieceStyle) ?? CHESS_PIECE_STYLES[0];
    return (
      <ModuleShell title="Chess Grandmaster" sub={`${rankTitle} · ELO ${elo} · offline engine`} onBack={onBack} icon={<Crown size={17} />}>
        <div className="bento-hero mb-3 p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="micro text-[var(--accent-2)]">{rankTitle.toUpperCase()} PROFILE</p>
              <h2 className="mt-0.5 text-[24px] font-black leading-tight tabular">{elo} <span className="text-[12px] font-semibold text-[var(--muted)]">ELO</span></h2>
              <p className="mt-1 text-[10.5px] text-[var(--muted)]">{stats.w}W · {stats.l}L · {stats.d}D ({winPct}% win rate)</p>
            </div>
            <div className="flex h-12 w-12 shrink-0 flex-wrap overflow-hidden rounded-xl border border-white/15 shadow-lg">
              <div className="grid h-6 w-6 place-items-center" style={{ background: activeTheme.light }}><ChessPieceSvg piece="N" pieceStyle={activePiece} sizeClass="h-4 w-4" /></div>
              <div className="grid h-6 w-6 place-items-center" style={{ background: activeTheme.dark }}><ChessPieceSvg piece="q" pieceStyle={activePiece} sizeClass="h-4 w-4" /></div>
              <div className="grid h-6 w-6 place-items-center" style={{ background: activeTheme.dark }}><ChessPieceSvg piece="R" pieceStyle={activePiece} sizeClass="h-4 w-4" /></div>
              <div className="grid h-6 w-6 place-items-center" style={{ background: activeTheme.light }}><ChessPieceSvg piece="k" pieceStyle={activePiece} sizeClass="h-4 w-4" /></div>
            </div>
          </div>
          <Progress value={PUZZLE_COUNT ? done.length / PUZZLE_COUNT : 0} className="mt-3" />
          <div className="mt-1.5 flex justify-between text-[9.5px] text-[var(--muted)]">
            <span>Tactical Mates Solved: <b className="text-[var(--ink)]">{done.length}/{PUZZLE_COUNT}</b></span>
            <span>{activeTheme.name} · {activePiece.name}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setScreen('play-menu')}
            className="bento bento-tile flex min-h-[112px] flex-col justify-between p-3.5 text-left"
          >
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-violet-500 to-cyan-500 text-white shadow-md">
              <Play size={18} />
            </span>
            <div>
              <p className="text-[14px] font-bold">Play</p>
              <p className="mt-0.5 text-[9.5px] text-[var(--muted)]">Play with AI · Play with Friends (2P)</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => { if (puzzleMsg === 'solved') resetPuzzleUi(); setScreen('puzzles'); }}
            className="bento bento-tile flex min-h-[112px] flex-col justify-between p-3.5 text-left"
          >
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-md">
              <Sparkles size={18} />
            </span>
            <div>
              <p className="text-[14px] font-bold">Puzzles <span className="text-[11px] font-semibold text-[var(--accent-2)]">{done.length}/{PUZZLE_COUNT}</span></p>
              <p className="mt-0.5 text-[9.5px] text-[var(--muted)]">Mate-in-1 tactical drills &amp; streak</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setScreen('themes')}
            className="bento bento-tile flex min-h-[104px] flex-col justify-between p-3.5 text-left"
          >
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white shadow-md">
              <Palette size={18} />
            </span>
            <div>
              <p className="text-[14px] font-bold">Themes</p>
              <p className="mt-0.5 text-[9.5px] text-[var(--muted)]">{CHESS_BOARD_THEMES.length} boards · {CHESS_PIECE_STYLES.length} piece sets</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setScreen('settings')}
            className="bento bento-tile flex min-h-[104px] flex-col justify-between p-3.5 text-left"
          >
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-pink-500 to-indigo-500 text-white shadow-md">
              <Settings size={18} />
            </span>
            <div>
              <p className="text-[14px] font-bold">Settings</p>
              <p className="mt-0.5 text-[9.5px] text-[var(--muted)]">Auto-Queen · rules · scoring guide</p>
            </div>
          </button>
        </div>

        {history.length > 0 && !gameOver && (
          <Btn variant="grad" className="mt-3 w-full" onClick={() => setScreen('play')}>
            <Swords size={15} /> Resume Active Match ({sans.length} half-moves)
          </Btn>
        )}

        <Section title="Puzzle Library & Grandmaster Tips" className="mt-3" right={<button type="button" onClick={() => setScreen('puzzle-library')} className="text-[10px] font-bold text-[var(--accent-2)]">Browse {PUZZLE_COUNT}+</button>}>
          <div className="bento p-3">
            <div className="flex items-center justify-between gap-2">
              <Chip tone="accent">{dailyTip.badge}</Chip>
              <button type="button" onClick={() => setTacticIdx(i => i + 1)} className="text-[9.5px] font-bold text-[var(--accent-2)]">Next tip →</button>
            </div>
            <p className="mt-1.5 text-[12px] font-bold">{dailyTip.title}</p>
            <p className="mt-0.5 text-[10px] leading-relaxed text-[var(--muted)]">{dailyTip.tip}</p>
            <div className="mt-2.5 flex gap-2">
              <Btn small variant="soft" className="flex-1" onClick={() => setScreen('puzzle-library')}><Grid3X3 size={12} /> All Puzzles &amp; Import</Btn>
              <Btn small className="flex-1" onClick={() => setScreen('settings')}><BookOpen size={12} /> Rules &amp; Scoring</Btn>
            </div>
          </div>
        </Section>
      </ModuleShell>
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 4. PLAY MODE CHOOSER (PLAY WITH AI / PLAY WITH FRIENDS)
  // ═══════════════════════════════════════════════════════════════════════════
  if (screen === 'play-menu') {
    const activeOpening = CHESS_OPENINGS.find(o => o.id === selectedOpening) ?? CHESS_OPENINGS[0];
    return (
      <ModuleShell title="Play Chess" sub="Choose Play with AI or Play with Friends" onBack={() => setScreen('menu')} backLabel="Back to Chess menu" icon={<Swords size={17} />}>
        <Section title="1. Play with AI">
          <div className="bento space-y-2.5 p-3">
            <div className="flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-violet-500/20 text-[var(--accent-2)]"><Cpu size={17} /></span>
              <div>
                <p className="text-[13px] font-bold">Solo vs Local Engine</p>
                <p className="text-[9.5px] text-[var(--muted)]">{aiPreset.desc}</p>
              </div>
            </div>
            <div>
              <p className="micro mb-1 text-[var(--muted)]">AI STRENGTH</p>
              <div className="flex flex-wrap gap-1">
                {AI_PRESETS.map(p => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => updatePrefs({ aiDifficulty: p.id })}
                    className={cn('rounded-lg border px-2.5 py-1 text-[9.5px] font-bold', prefs.aiDifficulty === p.id ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}
                  >
                    {p.label}{p.elo ? ` (${p.elo})` : ''}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="micro mb-1 text-[var(--muted)]">PLAY AS</p>
              <div className="grid grid-cols-3 gap-1.5">
                {([['w', '♔ White'], ['b', '♚ Black'], ['rand', '🎲 Random']] as const).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setSetupSide(id)}
                    className={cn('rounded-lg border py-1.5 text-[10.5px] font-bold', setupSide === id ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <Btn variant="grad" className="w-full" onClick={() => startMatch(false)}>
              <Cpu size={14} /> Start Play with AI
            </Btn>
          </div>
        </Section>

        <Section title="2. Play with Friends (Pass & Play)">
          <div className="bento space-y-2.5 p-3">
            <div className="flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-500/20 text-[var(--ok)]"><Users size={17} /></span>
              <div>
                <p className="text-[13px] font-bold">2-Player Offline Match</p>
                <p className="text-[9.5px] text-[var(--muted)]">Share one screen cleanly with optional auto-flip and match clock.</p>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold">Auto-flip board on each turn</span>
              <Toggle checked={prefs.autoFlip2P} onChange={v => updatePrefs({ autoFlip2P: v })} label="Auto-flip board on turn" />
            </div>
            <Btn variant="soft" className="w-full" onClick={() => startMatch(true)}>
              <Users size={14} /> Start Play with Friends
            </Btn>
          </div>
        </Section>

        <Section title="Match Clock & Opening Setup">
          <div className="bento space-y-2.5 p-3">
            <div>
              <p className="micro mb-1 text-[var(--muted)]">TIME CONTROL</p>
              <div className="flex flex-wrap gap-1">
                {CLOCK_PRESETS.map(c => (
                  <button
                    key={c.label}
                    type="button"
                    onClick={() => updatePrefs({ clockMinutes: c.min, clockIncSec: c.inc })}
                    className={cn('rounded-lg border px-2.5 py-1 text-[9.5px] font-bold', prefs.clockMinutes === c.min ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="micro mb-1 text-[var(--muted)]">STARTING OPENING ({activeOpening.eco})</p>
              <select
                aria-label="Choose starting chess opening"
                value={selectedOpening}
                onChange={e => setSelectedOpening(e.target.value)}
                className="field w-full text-[11px]"
              >
                {CHESS_OPENINGS.map(o => (
                  <option key={o.id} value={o.id}>{o.name} ({o.eco})</option>
                ))}
              </select>
              <p className="mt-1 text-[9.5px] text-[var(--muted)]">{activeOpening.idea}</p>
            </div>
          </div>
        </Section>
      </ModuleShell>
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 5. PUZZLE LIBRARY & IMPORTER
  // ═══════════════════════════════════════════════════════════════════════════
  if (screen === 'puzzle-library') {
    const filteredBuiltins = [...Array(PUZZLE_COUNT)]
      .map((_, i) => getPuzzle(i))
      .filter(p => puzzleDiffFilter === 'all' || p.difficulty === puzzleDiffFilter);
    return (
      <ModuleShell title="Puzzle Library" sub={`${done.length}/${PUZZLE_COUNT} built-in · ${customPuzzles.length} imported`} onBack={() => setScreen('puzzles')} backLabel="Back to puzzles" icon={<Grid3X3 size={17} />}>
        <div className="mb-3 flex flex-wrap gap-1.5">
          <Btn small variant="grad" onClick={() => setScreen('puzzles')}><Play size={12} /> Solve Current (#{activePuzzle.idx + 1})</Btn>
          <Btn small variant="soft" onClick={() => setImportOpen(o => !o)}><Plus size={12} /> Import FEN / JSON</Btn>
        </div>

        {importOpen && (
          <div className="bento mb-3 space-y-2 p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-bold text-[var(--accent-2)]">Import Custom Puzzles</p>
              <div className="flex gap-2">
                <button type="button" onClick={() => setImportDraft(SAMPLE_IMPORT_FENS)} className="text-[9.5px] font-bold text-[var(--accent-2)] hover:underline">Sample pack</button>
                <label className="inline-flex cursor-pointer items-center gap-1 text-[9.5px] font-bold text-[var(--muted)]">
                  <Upload size={10} /> File
                  <input type="file" accept=".json,.fen,.txt" className="hidden" onChange={onPuzzleFile} />
                </label>
              </div>
            </div>
            <textarea
              value={importDraft}
              onChange={e => setImportDraft(e.target.value)}
              rows={3}
              placeholder="Paste FEN lines or JSON puzzle pack"
              aria-label="Paste FEN or JSON chess puzzles"
              className="field font-mono text-[10px]"
            />
            {importErrors.length > 0 && <p className="text-[9.5px] text-[var(--warn)]">{importErrors[0]}</p>}
            <div className="flex flex-wrap gap-1.5">
              <Btn small variant="grad" onClick={handleImportSubmit}><Plus size={11} /> Import Now</Btn>
              {customPuzzles.length > 0 && (
                <Btn small onClick={() => download('nova-chess-puzzles.json', JSON.stringify(customPuzzles, null, 2), 'application/json')}>
                  <Download size={11} /> Export
                </Btn>
              )}
              <Btn small onClick={() => setImportOpen(false)}>Close</Btn>
            </div>
          </div>
        )}

        <div className="mb-2 flex flex-wrap gap-1">
          {(['all', 'easy', 'medium', 'hard'] as const).map(d => (
            <button
              key={d}
              type="button"
              onClick={() => { setPuzzleSource('builtin'); setPuzzleDiffFilter(d); }}
              className={cn('rounded-full border px-2.5 py-1 text-[9.5px] font-bold capitalize', puzzleSource === 'builtin' && puzzleDiffFilter === d ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}
            >
              {d} ({d === 'all' ? PUZZLE_COUNT : [...Array(PUZZLE_COUNT)].filter((_, i) => getPuzzle(i).difficulty === d).length})
            </button>
          ))}
          {customPuzzles.length > 0 && (
            <button
              type="button"
              onClick={() => setPuzzleSource('custom')}
              className={cn('rounded-full border px-2.5 py-1 text-[9.5px] font-bold', puzzleSource === 'custom' ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}
            >
              Imported ({customPuzzles.length})
            </button>
          )}
        </div>

        {puzzleSource === 'custom' ? (
          <div className="space-y-1.5">
            {customPuzzles.map((cp, idx) => (
              <div key={cp.id} className="bento flex items-center justify-between gap-2 p-2.5">
                <button type="button" onClick={() => { setCustomIdx(idx); resetPuzzleUi(); setScreen('puzzles'); }} className="min-w-0 flex-1 text-left">
                  <p className="truncate text-[11px] font-bold">#{idx + 1} · {cp.theme}</p>
                  <p className="text-[9px] text-[var(--muted)]">{cp.difficulty} · Solution: {cp.solutionSan}</p>
                </button>
                <button
                  type="button"
                  aria-label="Delete imported puzzle"
                  onClick={() => {
                    const next = customPuzzles.filter(x => x.id !== cp.id);
                    setCustomPuzzles(next);
                    if (!next.length) setPuzzleSource('builtin');
                  }}
                  className="p-1.5 text-[var(--muted)]"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-5 gap-1.5">
            {filteredBuiltins.map(p => (
              <button
                key={p.id}
                type="button"
                onClick={() => { setPuzzleSource('builtin'); loadPuzzle(p.id); setScreen('puzzles'); }}
                aria-label={`Puzzle ${p.id + 1}: ${p.theme ?? p.difficulty}`}
                className={cn(
                  'flex flex-col items-center justify-center rounded-xl border py-2 text-center',
                  p.id === puzzleIdx ? 'grad border-transparent text-white' : done.includes(p.id) ? 'border-[var(--ok)]/50 bg-[color-mix(in_srgb,var(--ok)_12%,transparent)] text-[var(--ok)]' : 'bento bento-tile',
                )}
              >
                <span className="text-[11px] font-bold">{done.includes(p.id) ? `✓ ${p.id + 1}` : `#${p.id + 1}`}</span>
                <span className="text-[8px] opacity-75 capitalize">{p.difficulty}</span>
              </button>
            ))}
          </div>
        )}
      </ModuleShell>
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 6. THEMES & CUSTOMIZATION STUDIO
  // ═══════════════════════════════════════════════════════════════════════════
  if (screen === 'themes') {
    const previewState = fromFen('r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3');
    return (
      <ModuleShell title="Themes & Customization" sub="Customize board colors, piece sets & highlights" onBack={() => setScreen('menu')} backLabel="Back to Chess menu" icon={<Palette size={17} />}>
        <div className="mb-3">
          <ChessBoard
            state={previewState}
            onPlay={() => undefined}
            disabled
            lastMove={{ from: 61, to: 34 }}
            prefs={prefs}
            maxBoardCss="220px"
          />
        </div>

        <Section title={`Board Themes (${CHESS_BOARD_THEMES.length})`}>
          <div className="grid grid-cols-2 gap-2">
            {CHESS_BOARD_THEMES.map(t => {
              const active = prefs.boardTheme === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => updatePrefs({ boardTheme: t.id })}
                  className={cn('bento flex items-center gap-2.5 p-2.5 text-left', active && 'border-[var(--accent-2)]')}
                >
                  <span className="h-9 w-9 shrink-0 rounded-lg border border-white/20" style={{ background: `linear-gradient(135deg, ${t.light} 50%, ${t.dark} 50%)` }} />
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1 truncate text-[11px] font-bold">{t.name} {active && <Check size={11} className="text-[var(--ok)]" />}</p>
                    <p className="line-clamp-1 text-[8.5px] text-[var(--muted)]">{t.note}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </Section>

        <Section title={`Piece Styles (${CHESS_PIECE_STYLES.length})`} className="mt-3">
          <div className="grid grid-cols-2 gap-2">
            {CHESS_PIECE_STYLES.map(ps => {
              const active = prefs.pieceStyle === ps.id;
              return (
                <button
                  key={ps.id}
                  type="button"
                  onClick={() => updatePrefs({ pieceStyle: ps.id })}
                  className={cn('bento p-2.5 text-left', active && 'border-[var(--accent-2)]')}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold">{ps.name}</span>
                    {active && <Check size={12} className="text-[var(--ok)]" />}
                  </div>
                  <div className="mt-1 flex items-center gap-2 rounded-lg border border-white/10 bg-slate-900/75 px-2 py-1">
                    <span className="flex items-center gap-0.5">
                      <ChessPieceSvg piece="K" pieceStyle={ps} sizeClass="h-4 w-4" />
                      <ChessPieceSvg piece="Q" pieceStyle={ps} sizeClass="h-4 w-4" />
                      <ChessPieceSvg piece="P" pieceStyle={ps} sizeClass="h-4 w-4" />
                    </span>
                    <span className="flex items-center gap-0.5">
                      <ChessPieceSvg piece="k" pieceStyle={ps} sizeClass="h-4 w-4" />
                      <ChessPieceSvg piece="q" pieceStyle={ps} sizeClass="h-4 w-4" />
                      <ChessPieceSvg piece="p" pieceStyle={ps} sizeClass="h-4 w-4" />
                    </span>
                  </div>
                  <p className="mt-1 text-[8.5px] text-[var(--muted)]">{ps.desc}</p>
                </button>
              );
            })}
          </div>
        </Section>

        <Section title="Move Highlights" className="mt-3">
          <div className="grid grid-cols-4 gap-1.5">
            {CHESS_HIGHLIGHT_STYLES.map(h => (
              <button
                key={h.id}
                type="button"
                onClick={() => updatePrefs({ highlightStyle: h.id })}
                className={cn('bento flex flex-col items-center gap-1 py-2 text-[9.5px] font-bold', prefs.highlightStyle === h.id && 'border-[var(--accent-2)]')}
              >
                <span className="h-5 w-5 rounded-full border border-white/20" style={{ background: h.color }} />
                {h.name.split(' ')[1]}
              </button>
            ))}
          </div>
        </Section>
      </ModuleShell>
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 7. SETTINGS, RULES & SCORING ENCYCLOPEDIA
  // ═══════════════════════════════════════════════════════════════════════════
  return (
    <ModuleShell title="Chess Settings" sub="Promotion rules, board behavior & tactical scoring guide" onBack={() => setScreen('menu')} backLabel="Back to Chess menu" icon={<Settings size={17} />}>
      <Section title="Gameplay Rules">
        <div className="bento divide-y divide-white/[.06] px-3">
          <div className="flex items-center justify-between py-2.5">
            <div>
              <p className="text-[12px] font-bold">Always Promote to Queen</p>
              <p className="text-[9.5px] text-[var(--muted)]">Automatically promotes reaching pawns to ♕ Queen without modal prompt.</p>
            </div>
            <Toggle checked={prefs.alwaysQueen} onChange={v => updatePrefs({ alwaysQueen: v })} label="Always promote to Queen" />
          </div>
          <div className="flex items-center justify-between py-2.5">
            <div>
              <p className="text-[12px] font-bold">Show Legal Move Hints</p>
              <p className="text-[9.5px] text-[var(--muted)]">Dots and capture rings on destination squares when tapping a piece.</p>
            </div>
            <Toggle checked={prefs.showLegalMoves} onChange={v => updatePrefs({ showLegalMoves: v })} label="Show legal move hints" />
          </div>
          <div className="flex items-center justify-between py-2.5">
            <div>
              <p className="text-[12px] font-bold">Highlight Last Move &amp; Check</p>
              <p className="text-[9.5px] text-[var(--muted)]">Tint previous move squares and crimson alert on checked King.</p>
            </div>
            <Toggle checked={prefs.highlightLastMove} onChange={v => updatePrefs({ highlightLastMove: v })} label="Highlight last move and check" />
          </div>
          <div className="flex items-center justify-between py-2.5">
            <div>
              <p className="text-[12px] font-bold">Show Board Coordinates (a1–h8)</p>
              <p className="text-[9.5px] text-[var(--muted)]">Rank and file labels inside edge squares.</p>
            </div>
            <Toggle checked={prefs.showCoords} onChange={v => updatePrefs({ showCoords: v })} label="Show coordinates" />
          </div>
          <div className="flex items-center justify-between py-2.5">
            <div>
              <p className="text-[12px] font-bold">Auto-Flip in Play with Friends</p>
              <p className="text-[9.5px] text-[var(--muted)]">Rotate board toward the active player after every 2P turn.</p>
            </div>
            <Toggle checked={prefs.autoFlip2P} onChange={v => updatePrefs({ autoFlip2P: v })} label="Auto-flip 2P board" />
          </div>
          <div className="flex items-center justify-between py-2.5">
            <div>
              <p className="flex items-center gap-1 text-[12px] font-bold">
                {prefs.confirmSound ? <Volume2 size={12} /> : <VolumeX size={12} />} Move Sound &amp; Chimes
              </p>
              <p className="text-[9.5px] text-[var(--muted)]">Audio chime on moves, captures, and checkmates.</p>
            </div>
            <Toggle checked={prefs.confirmSound} onChange={v => updatePrefs({ confirmSound: v })} label="Move sound chimes" />
          </div>
          <div className="flex items-center justify-between py-2.5">
            <div>
              <p className="text-[12px] font-bold">Practice Mode (Unrated vs AI)</p>
              <p className="text-[9.5px] text-[var(--muted)]">Play engine games without changing your ELO or XP.</p>
            </div>
            <Toggle checked={unrated} onChange={setUnrated} label="Practice unrated mode" />
          </div>
        </div>
      </Section>

      <Section title="Scoring, Capture Points & Tactics Guide" className="mt-3">
        <div className="space-y-1.5">
          {CHESS_TACTIC_GUIDES.map(g => (
            <div key={g.title} className="bento p-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-bold">{g.title}</p>
                <Chip tone="accent">{g.badge}</Chip>
              </div>
              <p className="mt-1 text-[9.5px] leading-relaxed text-[var(--muted)]">{g.tip}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section title="FEN / PGN & Career Data" className="mt-3">
        <div className="bento space-y-2 p-3">
          <p className="text-[10px] text-[var(--muted)]">
            Career: <b>{elo} ELO</b> ({rankTitle}) · {stats.w}W / {stats.l}L / {stats.d}D · Puzzles: {done.length}/{PUZZLE_COUNT}
          </p>
          <input
            value={fenDraft}
            onChange={e => setFenDraft(e.target.value)}
            placeholder="Paste custom FEN to play vs AI…"
            aria-label="Custom board FEN"
            className="field w-full font-mono text-[10px]"
          />
          <div className="flex flex-wrap gap-1.5">
            <Btn
              small
              variant="grad"
              onClick={() => {
                const v = validateFenStrict(fenDraft);
                if (!v.ok || !v.state) { toast('Invalid FEN', { body: v.error }); return; }
                startMatch(false, v.fen);
              }}
            >
              Load FEN &amp; Play
            </Btn>
            <Btn small onClick={() => { void copyText(toFen(state)).then(ok => ok && toast('Board FEN copied')); }}>
              <Copy size={11} /> Copy FEN
            </Btn>
            {sans.length > 0 && (
              <Btn
                small
                variant="soft"
                onClick={() => {
                  const pairs: string[] = [];
                  for (let i = 0; i < sans.length; i += 2) pairs.push(`${i / 2 + 1}. ${sans[i]}${sans[i + 1] ? ` ${sans[i + 1]}` : ''}`);
                  download('nova-chess-game.pgn', `${pairs.join(' ')}\n`, 'application/x-chess-pgn');
                }}
              >
                <Download size={11} /> Export PGN
              </Btn>
            )}
          </div>
        </div>
      </Section>
    </ModuleShell>
  );
}
