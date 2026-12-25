import { Gamepad2, Play, RotateCcw, Pause, ArrowLeft, ArrowRight, ArrowUp, ArrowDown, ChevronUp, Settings2, Timer, Flag, Sparkles, Trophy, Shuffle, Search } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { newSnake, setSnakeDir, snakeSpeed, stepSnake, type SnakeEdgeMode, type SnakeSpeedPreset, type SnakeState } from '@/lib/snake';
import { cellsOf, collides, dropTetris, holdTetris, moveTetris, newTetris, rotateTetris, T_COLORS, tetrisInterval, TH, TW, type TetrisState } from '@/lib/tetris';
import { newRunner, runnerJump, runnerLane, runnerSlide, stepRunner, type RunnerState } from '@/lib/runner';
import { bestC4Col, dropC4, findC4Winner, generateSudoku, newC4Board, newMines, revealMineCell, toggleMineFlag, type C4Cell, type MineBoard } from '@/lib/arcadeGames';
import { anyMoveLeft, BS_SIZE, drawSmartTray, emptyBlockGrid, getClearPreview, placeBlockOnGrid, rotateBlockShape, type BlockGrid, type BlockShape } from '@/lib/blockSmash';
import { getSettings } from '@/lib/storage';
import { WORDLE_WORDS } from '@/data/knowledge/toolsData';
import { addXp } from '@/lib/xp';
import { sfx } from '@/lib/sfx';
import { emitMascotEvent } from '@/lib/mascotEngine';
import { ColorFloodGame, FlappyNovaGame, MathBlitzGame, NeonBreakerGame } from './ArcadeExtras';
import { useBrand } from '@/lib/brand';
import { dayKey, hashStr, haptic, playChime, toast } from '@/lib/utils';
import { Btn, Chip, ModuleShell, Section, useLocalState, type ModuleProps } from '@/components/ui';
import { cn } from '@/utils/cn';

type SnakeSkinId = 'classic' | 'neon' | 'mint' | 'sunset' | 'mono';
type SnakeBoardId = 'small' | 'classic' | 'large';
interface SnakePrefs { edgeMode: SnakeEdgeMode; skin: SnakeSkinId; speed: SnakeSpeedPreset; boardSize: SnakeBoardId }
const DEFAULT_SNAKE_PREFS: SnakePrefs = { edgeMode: 'walls', skin: 'classic', speed: 'classic', boardSize: 'classic' };
const SNAKE_BOARD_SIZES: Record<SnakeBoardId, number> = { small: 14, classic: 18, large: 22 };
const SNAKE_SKINS: Record<SnakeSkinId, { label: string; head: string; body: string; food: string; board: string; border: string }> = {
  classic: { label: 'Classic', head: '#22d3ee', body: '#8b5cf6', food: '#fb7185', board: '#0a0d13', border: 'rgba(255,255,255,.18)' },
  neon: { label: 'Neon', head: '#f0abfc', body: '#a855f7', food: '#bef264', board: '#10091c', border: '#c084fc' },
  mint: { label: 'Mint', head: '#6ee7b7', body: '#10b981', food: '#fbbf24', board: '#071410', border: '#34d399' },
  sunset: { label: 'Sunset', head: '#fde68a', body: '#f97316', food: '#f472b6', board: '#180b0d', border: '#fb923c' },
  mono: { label: 'Mono', head: '#ffffff', body: '#94a3b8', food: '#fbbf24', board: '#080b10', border: '#cbd5e1' },
};

const isTypingTarget = (e: KeyboardEvent) => {
  const el = e.target as HTMLElement | null;
  return !!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable);
};

interface ChoiceOption<T extends string> { id: T; label: string; color?: string }
function ChoiceRow<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: ChoiceOption<T>[]; onChange: (value: T) => void }) {
  return <div><p className="micro mb-1">{label}</p><div className="no-scrollbar flex gap-1 overflow-x-auto pb-0.5">{options.map(option => <button key={option.id} onClick={() => onChange(option.id)} aria-pressed={value === option.id} className={cn('inline-flex min-h-8 shrink-0 items-center gap-1 rounded-lg border px-2 text-[9px] font-semibold', value === option.id ? 'grad border-transparent text-white' : 'border-white/10 bg-white/[.025] text-[var(--muted)]')}>{option.color && <span className="h-2 w-2 rounded-full" style={{ background: option.color }} />}{option.label}</button>)}</div></div>;
}

/* ==================== LUDO ==================== */
export { Ludo } from './Ludo';

/* ==================== ARCADE ==================== */
type ArcadeGame = 'menu' | 'blocksmash' | 'ttt' | 'reflex' | 'wordle' | 'snake' | 'tetris' | 'runner' | 'memory' | '2048' | 'mines' | 'connect4' | 'sudoku' | 'simon' | 'flappy' | 'breakout' | 'flood' | 'mathblitz';
interface Bests {
  snake: number; tetris: number; blockSmash?: number; reflex: number; runner: number; wordleWins: number; tttWins: number; best2048: number;
  minesBest?: number; c4Wins?: number; sudokuWins?: number; simonBest?: number;
  flappyBest?: number; breakoutBest?: number; floodBest?: number; mathBlitzBest?: number;
}
const ARCADE_GAMES: ArcadeGame[] = ['blocksmash', 'ttt', 'reflex', 'wordle', 'snake', 'tetris', 'runner', 'memory', '2048', 'mines', 'connect4', 'sudoku', 'simon', 'flappy', 'breakout', 'flood', 'mathblitz'];

type ArcadeCategory = 'All' | 'Action' | 'Puzzle' | 'Strategy' | 'Word & Memory';

interface ArcadeMeta {
  id: Exclude<ArcadeGame, 'menu'>;
  name: string;
  cat: Exclude<ArcadeCategory, 'All'>;
  glyph: string;
  gradient: string;
  tag: string;
  note: string;
  hasBest: boolean;
}

export function Arcade({ onBack, target }: ModuleProps) {
  const [game, setGame] = useState<ArcadeGame>(target && ARCADE_GAMES.includes(target as ArcadeGame) ? target as ArcadeGame : 'menu');
  const [cat, setCat] = useState<ArcadeCategory>('All');
  const [query, setQuery] = useState('');
  const [bests, setBests] = useLocalState<Bests>('nova_arcade_best', { snake: 0, tetris: 0, blockSmash: 0, reflex: 0, runner: 0, wordleWins: 0, tttWins: 0, best2048: 0, minesBest: 0, c4Wins: 0, sudokuWins: 0, simonBest: 0, flappyBest: 0, breakoutBest: 0, floodBest: 0, mathBlitzBest: 0 });
  const save = useCallback((k: keyof Bests, v: number, mode: 'max' | 'min' | 'inc') => {
    setBests(b => {
      const cur = b[k] ?? 0;
      const next = mode === 'inc' ? cur + v : mode === 'max' ? Math.max(cur, v) : cur === 0 ? v : Math.min(cur, v);
      if (next !== cur) {
        playChime('win');
        emitMascotEvent('amazed', `New record in Arcade (${next})! Can you push it higher?`, 'arcade');
      }
      return { ...b, [k]: next };
    });
  }, [setBests]);
  const neonGlow = getSettings().experimental?.arcadeNeonGlow !== false;
  const titles: Record<ArcadeGame, string> = {
    menu: 'Arcade Studio', blocksmash: 'Block Smash', ttt: 'Tic Tac Toe', reflex: 'Reflex Test', wordle: 'Wordle', snake: 'Snake',
    tetris: 'Tetris Neon', runner: 'Cyber Runner 2D/3D', memory: 'Memory Match', '2048': '2048',
    mines: 'Minesweeper', connect4: 'Connect 4', sudoku: 'Sudoku', simon: 'Simon Echo',
    flappy: 'Flappy Nova', breakout: 'Neon Breaker', flood: 'Color Flood', mathblitz: 'Math Blitz',
  };

  const catalog: ArcadeMeta[] = useMemo(() => [
    { id: 'blocksmash', name: 'Block Smash', cat: 'Puzzle', glyph: '❖', gradient: 'from-violet-500 to-fuchsia-500', tag: 'Rotate + 8×8', note: (bests.blockSmash ?? 0) > 0 ? `Best ${bests.blockSmash}` : 'Combos, rotate & line smash', hasBest: (bests.blockSmash ?? 0) > 0 },
    { id: 'flappy', name: 'Flappy Nova', cat: 'Action', glyph: '🚀', gradient: 'from-sky-500 to-indigo-600', tag: '60fps Flight', note: (bests.flappyBest ?? 0) > 0 ? `Best ${bests.flappyBest}` : 'Tap & dodge neon gates', hasBest: (bests.flappyBest ?? 0) > 0 },
    { id: 'breakout', name: 'Neon Breaker', cat: 'Action', glyph: '🧱', gradient: 'from-rose-500 to-amber-500', tag: 'Paddle Physics', note: (bests.breakoutBest ?? 0) > 0 ? `Best ${bests.breakoutBest}` : 'Smash glowing brick waves', hasBest: (bests.breakoutBest ?? 0) > 0 },
    { id: 'flood', name: 'Color Flood', cat: 'Strategy', glyph: '◈', gradient: 'from-emerald-500 to-cyan-500', tag: '10×10 Par 20', note: (bests.floodBest ?? 0) > 0 ? `Best ${bests.floodBest} moves` : 'Unify board colors fast', hasBest: (bests.floodBest ?? 0) > 0 },
    { id: 'mathblitz', name: 'Math Blitz', cat: 'Action', glyph: '∑', gradient: 'from-amber-400 to-rose-500', tag: '45s Streak', note: (bests.mathBlitzBest ?? 0) > 0 ? `Best ${bests.mathBlitzBest}` : 'Rapid arithmetic combos', hasBest: (bests.mathBlitzBest ?? 0) > 0 },
    { id: 'runner', name: 'Cyber Runner', cat: 'Action', glyph: '▶', gradient: 'from-cyan-500 to-blue-600', tag: '2D / 3D', note: bests.runner > 0 ? `Best ${bests.runner} m` : 'Double-jump, slide & shield', hasBest: bests.runner > 0 },
    { id: 'tetris', name: 'Tetris Neon', cat: 'Action', glyph: '▦', gradient: 'from-fuchsia-500 to-purple-600', tag: 'Hold + 3 Next', note: bests.tetris > 0 ? `Best ${bests.tetris}` : 'Hold slot, ghost & swipe', hasBest: bests.tetris > 0 },
    { id: 'sudoku', name: 'Sudoku', cat: 'Puzzle', glyph: '9', gradient: 'from-emerald-500 to-teal-600', tag: '6×6 / 9×9', note: (bests.sudokuWins ?? 0) > 0 ? `${bests.sudokuWins} solved` : 'Pure logic grid', hasBest: (bests.sudokuWins ?? 0) > 0 },
    { id: 'mines', name: 'Minesweeper', cat: 'Puzzle', glyph: '⚑', gradient: 'from-amber-500 to-orange-600', tag: 'Safe Flags', note: bests.minesBest ? `Fastest ${bests.minesBest}s` : 'Deduce mines fast', hasBest: (bests.minesBest ?? 0) > 0 },
    { id: 'connect4', name: 'Connect 4', cat: 'Strategy', glyph: '◉', gradient: 'from-rose-500 to-pink-600', tag: 'vs Minimax', note: (bests.c4Wins ?? 0) > 0 ? `${bests.c4Wins} wins` : '4-in-a-row duel', hasBest: (bests.c4Wins ?? 0) > 0 },
    { id: 'simon', name: 'Simon Echo', cat: 'Word & Memory', glyph: '◈', gradient: 'from-indigo-500 to-purple-600', tag: 'Audio-Visual', note: (bests.simonBest ?? 0) > 0 ? `Level ${bests.simonBest}` : 'Sequence memory', hasBest: (bests.simonBest ?? 0) > 0 },
    { id: 'wordle', name: 'Wordle', cat: 'Word & Memory', glyph: 'W', gradient: 'from-lime-500 to-emerald-600', tag: '900+ Words', note: bests.wordleWins > 0 ? `${bests.wordleWins} solved` : '6-try daily & endless', hasBest: bests.wordleWins > 0 },
    { id: 'snake', name: 'Snake', cat: 'Action', glyph: '∿', gradient: 'from-teal-500 to-cyan-500', tag: '5 Skins', note: bests.snake > 0 ? `Best ${bests.snake}` : 'Classic & wrap modes', hasBest: bests.snake > 0 },
    { id: '2048', name: '2048', cat: 'Puzzle', glyph: '2K', gradient: 'from-orange-500 to-amber-500', tag: '4×4 Merge', note: bests.best2048 > 0 ? `Best tile ${bests.best2048}` : 'Reach the 2048 tile', hasBest: bests.best2048 > 0 },
    { id: 'memory', name: 'Memory Match', cat: 'Word & Memory', glyph: '🧠', gradient: 'from-pink-500 to-rose-500', tag: '3 Decks', note: '4×4 or 6×6 timed pairs', hasBest: false },
    { id: 'ttt', name: 'Tic Tac Toe', cat: 'Strategy', glyph: '✕◯', gradient: 'from-sky-500 to-indigo-600', tag: 'Smart AI', note: bests.tttWins > 0 ? `${bests.tttWins} wins` : 'Draw the perfect bot', hasBest: bests.tttWins > 0 },
    { id: 'reflex', name: 'Reflex Test', cat: 'Action', glyph: '⚡', gradient: 'from-yellow-400 to-orange-500', tag: 'ms Timer', note: bests.reflex ? `Best avg ${bests.reflex} ms` : 'Measure reaction speed', hasBest: bests.reflex > 0 },
  ], [bests]);

  const totalWins = (bests.wordleWins ?? 0) + (bests.tttWins ?? 0) + (bests.c4Wins ?? 0) + (bests.sudokuWins ?? 0);
  const gamesWithScore = catalog.filter(g => g.hasBest).length;
  const dailyPick = catalog[hashStr(dayKey()) % catalog.length];
  const visibleGames = useMemo(() => {
    const q = query.trim().toLowerCase();
    return catalog.filter(item =>
      (cat === 'All' || item.cat === cat) &&
      (!q || `${item.name} ${item.cat} ${item.tag} ${item.note}`.toLowerCase().includes(q)),
    );
  }, [catalog, cat, query]);

  const launchRandom = () => {
    const pick = catalog[Math.floor(Math.random() * catalog.length)];
    haptic(10);
    playChime('tap');
    setGame(pick.id);
  };

  return (
    <ModuleShell title={titles[game]} sub={game === 'menu' ? '17 offline brain breaks & 3D runner' : 'Offline · local · zero ads'} onBack={() => game === 'menu' ? onBack() : setGame('menu')} icon={<Gamepad2 size={17} />}>
      {game === 'menu' && (
        <div className="space-y-3">
          {/* Spotlight Hero + Stats */}
          <div className="bento-hero p-3.5">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="micro mb-0.5 text-[var(--accent-2)]">Daily Spotlight · {dailyPick.cat}</p>
                <h2 className="text-[17px] leading-snug">{dailyPick.name}</h2>
                <p className="mt-0.5 text-[10px] text-[var(--muted)]">{dailyPick.tag} · {dailyPick.note}</p>
              </div>
              <span className={cn('grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br text-[20px] font-bold text-white shadow-lg', dailyPick.gradient)}>
                {dailyPick.glyph}
              </span>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-1.5">
              <div className="rounded-xl border border-white/10 bg-white/[.04] px-2.5 py-1.5">
                <p className="text-[13px] font-bold tabular">{gamesWithScore}/{catalog.length}</p>
                <p className="text-[8px] uppercase tracking-wider text-[var(--muted)]">Tracked</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[.04] px-2.5 py-1.5">
                <p className="flex items-center gap-1 text-[13px] font-bold tabular"><Trophy size={11} className="text-[var(--warn)]" /> {totalWins}</p>
                <p className="text-[8px] uppercase tracking-wider text-[var(--muted)]">Total Wins</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[.04] px-2.5 py-1.5">
                <p className="text-[13px] font-bold tabular text-[var(--accent-2)]">{bests.blockSmash ?? 0}</p>
                <p className="text-[8px] uppercase tracking-wider text-[var(--muted)]">Block Best</p>
              </div>
            </div>
            <div className="mt-2.5 flex gap-1.5">
              <Btn small variant="grad" className="flex-1" onClick={() => setGame(dailyPick.id)}>
                <Play size={12} /> Play Spotlight
              </Btn>
              <Btn small variant="soft" onClick={launchRandom}>
                <Shuffle size={12} /> Random Game
              </Btn>
            </div>
          </div>

          {/* Search & Category Filter */}
          <div className="relative">
            <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Find a game (Block Smash, Sudoku, Snake…)"
              aria-label="Search Arcade games"
              className="field pl-9 text-[11.5px]"
            />
          </div>
          <div className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-0.5" role="group" aria-label="Filter Arcade games by category">
            {(['All', 'Action', 'Puzzle', 'Strategy', 'Word & Memory'] as ArcadeCategory[]).map(c => (
              <button
                key={c}
                type="button"
                onClick={() => setCat(c)}
                className={cn(
                  'shrink-0 rounded-full border px-2.5 py-1 text-[9.5px] font-bold transition',
                  cat === c ? 'grad border-transparent text-white' : 'border-white/10 bg-white/[.03] text-[var(--muted)]',
                )}
              >
                {c}{c === 'All' ? ` (${catalog.length})` : ''}
              </button>
            ))}
          </div>

          {/* Upgraded Colorful Game Cards */}
          <div className="grid grid-cols-2 gap-2">
            {visibleGames.map(item => (
              <button
                key={item.id}
                onClick={() => { haptic(6); setGame(item.id); }}
                className={cn(
                  'bento bento-tile group relative flex flex-col items-start gap-2 overflow-hidden p-3 text-left transition',
                  neonGlow && 'hover:border-[var(--accent-2)]/60 hover:shadow-[0_0_20px_rgba(34,211,238,0.14)]',
                )}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className={cn('grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br text-[17px] font-bold text-white shadow-md transition-transform group-hover:scale-105', item.gradient)}>
                    {item.glyph}
                  </span>
                  <span className="rounded-md border border-white/10 bg-white/[.05] px-1.5 py-0.5 text-[8px] font-bold text-[var(--accent-2)]">
                    {item.tag}
                  </span>
                </div>
                <div className="min-w-0 w-full">
                  <span className="block truncate text-[12.5px] font-bold">{item.name}</span>
                  <span className="mt-0.5 block truncate text-[9px] text-[var(--muted)]">{item.note}</span>
                </div>
              </button>
            ))}
          </div>
          {visibleGames.length === 0 && (
            <p className="bento p-4 text-center text-[11px] text-[var(--muted)]">No Arcade games match that filter.</p>
          )}
        </div>
      )}
      {game !== 'menu' && (
        <div className="mb-2 flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[.03] px-2.5 py-1.5">
          <button type="button" onClick={() => setGame('menu')} className="inline-flex items-center gap-1 text-[10px] font-bold text-[var(--accent-2)]">
            <ArrowLeft size={12} /> All {catalog.length} Games
          </button>
          <span className="text-[9.5px] font-semibold text-[var(--muted)]">
            {catalog.find(c => c.id === game)?.cat} · {catalog.find(c => c.id === game)?.note}
          </span>
        </div>
      )}
      {game === 'blocksmash' && <BlockSmashGame onBest={s => save('blockSmash', s, 'max')} best={bests.blockSmash ?? 0} />}
      {game === 'ttt' && <TicTacToe onWin={() => save('tttWins', 1, 'inc')} />}
      {game === 'reflex' && <Reflex onBest={ms => save('reflex', ms, 'min')} best={bests.reflex} />}
      {game === 'wordle' && <Wordle onWin={() => save('wordleWins', 1, 'inc')} />}
      {game === 'snake' && <Snake onScore={s => save('snake', s, 'max')} best={bests.snake} />}
      {game === 'tetris' && <Tetris onScore={s => save('tetris', s, 'max')} best={bests.tetris} />}
      {game === 'runner' && <Runner onScore={s => save('runner', s, 'max')} best={bests.runner} />}
      {game === 'memory' && <MemoryMatch />}
      {game === '2048' && <Game2048 onBest={v => save('best2048', v, 'max')} best={bests.best2048} />}
      {game === 'mines' && <MinesweeperGame onWin={sec => save('minesBest', sec, 'min')} best={bests.minesBest ?? 0} />}
      {game === 'connect4' && <Connect4Game onWin={() => save('c4Wins', 1, 'inc')} />}
      {game === 'sudoku' && <SudokuGame onWin={() => save('sudokuWins', 1, 'inc')} />}
      {game === 'simon' && <SimonEchoGame onBest={n => save('simonBest', n, 'max')} best={bests.simonBest ?? 0} />}
      {game === 'flappy' && <FlappyNovaGame onBest={s => save('flappyBest', s, 'max')} best={bests.flappyBest ?? 0} />}
      {game === 'breakout' && <NeonBreakerGame onBest={s => save('breakoutBest', s, 'max')} best={bests.breakoutBest ?? 0} />}
      {game === 'flood' && <ColorFloodGame onBest={m => save('floodBest', m, 'min')} best={bests.floodBest ?? 0} />}
      {game === 'mathblitz' && <MathBlitzGame onBest={s => save('mathBlitzBest', s, 'max')} best={bests.mathBlitzBest ?? 0} />}
    </ModuleShell>
  );
}


type MemoryDeck = 'cosmic' | 'garden' | 'tech';
const MEMORY_SYMBOLS: Record<MemoryDeck, { label: string; symbols: string[] }> = {
  cosmic: { label: 'Cosmic', symbols: ['🌙', '🚀', '🎧', '🪐', '🛰️', '✨', '🌍', '🌟', '☄️', '🔭', '🛸', '👾', '🌌', '🧑‍🚀', '🪨', '⚡', '🌞', '💫'] },
  garden: { label: 'Garden', symbols: ['🍎', '🍃', '🌻', '🌵', '🌊', '🐚', '🦋', '🐝', '🐢', '🍄', '🌿', '🌈', '🌼', '🍉', '🪴', '🐬', '🌳', '🦊'] },
  tech: { label: 'Tech', symbols: ['💻', '⌨️', '🖱️', '📱', '🎮', '🔋', '🔌', '💾', '🧠', '📡', '🛰️', '🖨️', '💡', '🔐', '📷', '🤖', '🕹️', '🪫'] },
};
const shuffleCards = (items: string[]) => {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[result[i], result[j]] = [result[j], result[i]]; }
  return result;
};

function MemoryMatch() {
  const [size, setSize] = useState<4 | 6>(4);
  const [deck, setDeck] = useState<MemoryDeck>('cosmic');
  const [cards, setCards] = useState(() => shuffleCards([...MEMORY_SYMBOLS.cosmic.symbols.slice(0, 8), ...MEMORY_SYMBOLS.cosmic.symbols.slice(0, 8)]));
  const [open, setOpen] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [locked, setLocked] = useState(false);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const revealTimer = useRef<number | null>(null);
  const complete = cards.length > 0 && matched.length === cards.length;
  useEffect(() => {
    if (startedAt === null || complete) return;
    const timer = window.setInterval(() => setElapsed(Math.floor((Date.now() - startedAt) / 1000)), 250);
    return () => window.clearInterval(timer);
  }, [startedAt, complete]);
  useEffect(() => () => { if (revealTimer.current !== null) window.clearTimeout(revealTimer.current); }, []);
  const newGame = (nextSize: 4 | 6 = size, nextDeck: MemoryDeck = deck) => {
    const pairs = nextSize * nextSize / 2;
    const icons = MEMORY_SYMBOLS[nextDeck].symbols.slice(0, pairs);
    setSize(nextSize); setDeck(nextDeck); setCards(shuffleCards([...icons, ...icons]));
    setOpen([]); setMatched([]); setMoves(0); setLocked(false); setStartedAt(null); setElapsed(0);
    if (revealTimer.current !== null) window.clearTimeout(revealTimer.current);
  };
  const choose = (i: number) => {
    if (locked || open.includes(i) || matched.includes(i) || complete) return;
    if (startedAt === null) setStartedAt(Date.now());
    const next = [...open, i]; setOpen(next);
    if (next.length === 2) {
      setMoves(m => m + 1);
      if (cards[next[0]] === cards[next[1]]) { setMatched(m => [...m, ...next]); setOpen([]); }
      else { setLocked(true); revealTimer.current = window.setTimeout(() => { setOpen([]); setLocked(false); revealTimer.current = null; }, 650); }
    }
  };
  const clock = `${Math.floor(elapsed / 60)}:${String(elapsed % 60).padStart(2, '0')}`;
  return <Section title={`Moves: ${moves} · Pairs: ${matched.length / 2}/${cards.length / 2}`} right={<Chip tone={complete ? 'ok' : 'accent'}><Timer size={10} /> {clock}</Chip>}>
    <div className="bento mb-3 space-y-2.5 p-3">
      <ChoiceRow label="Board size" value={size === 4 ? 'small' : 'large'} options={[{ id: 'small', label: '4 × 4 · 8 pairs' }, { id: 'large', label: '6 × 6 · 18 pairs' }]} onChange={value => newGame(value === 'small' ? 4 : 6, deck)} />
      <ChoiceRow label="Card set" value={deck} options={(Object.keys(MEMORY_SYMBOLS) as MemoryDeck[]).map(id => ({ id, label: MEMORY_SYMBOLS[id].label }))} onChange={value => newGame(size, value)} />
    </div>
    <div className={cn('grid gap-1.5', size === 4 ? 'grid-cols-4' : 'grid-cols-6')}>
      {cards.map((card, i) => {
        const revealed = open.includes(i) || matched.includes(i);
        return <button key={`${card}-${i}`} onClick={() => choose(i)} aria-label={revealed ? `Card ${i + 1}: ${card}` : `Reveal card ${i + 1}`} aria-pressed={revealed} className={cn('grid aspect-square min-h-0 place-items-center rounded-lg border font-bold transition active:scale-95', size === 4 ? 'text-[22px]' : 'text-[16px]', matched.includes(i) ? 'border-emerald-400/40 bg-emerald-400/10' : open.includes(i) ? 'border-[var(--accent)] bg-white/10' : 'border-white/10 bg-white/[.04]')}>{revealed ? card : '✦'}</button>;
      })}
    </div>
    {complete && <div className="bento-hero mt-3 p-3 text-center"><p className="text-[14px] font-bold text-[var(--ok)]">All {cards.length / 2} pairs matched.</p><p className="mt-1 text-[10px] text-[var(--muted)]">{moves} moves · {clock} · try a new deck or board next.</p></div>}
    <Btn className="mt-3 w-full" variant="soft" onClick={() => newGame()}><RotateCcw size={13} /> New game</Btn>
  </Section>;
}

const TILE_PALETTE: Record<number, { bg: string; fg: string }> = {
  2: { bg: '#eee4da', fg: '#574e45' },
  4: { bg: '#ede0c8', fg: '#574e45' },
  8: { bg: '#f2b179', fg: '#ffffff' },
  16: { bg: '#f59563', fg: '#ffffff' },
  32: { bg: '#f67c5f', fg: '#ffffff' },
  64: { bg: '#f65e3b', fg: '#ffffff' },
  128: { bg: '#edcf72', fg: '#ffffff' },
  256: { bg: '#edcc61', fg: '#ffffff' },
  512: { bg: '#edc850', fg: '#ffffff' },
  1024: { bg: '#edc53f', fg: '#ffffff' },
  2048: { bg: '#8b5cf6', fg: '#ffffff' },
};

function fresh2048Board(): { grid: number[]; spawnedIdx: number } {
  const a = Array(16).fill(0);
  const first = Math.floor(Math.random() * 16);
  a[first] = 2;
  const open = a.map((v, i) => (v === 0 ? i : -1)).filter(i => i >= 0);
  const second = open[Math.floor(Math.random() * open.length)];
  a[second] = Math.random() < 0.85 ? 2 : 4;
  return { grid: a, spawnedIdx: second };
}

function Game2048({ onBest, best }: { onBest: (v: number) => void; best: number }) {
  const [grid, setGrid] = useState<number[]>(() => fresh2048Board().grid);
  const [score, setScore] = useState(0);
  const [lastGain, setLastGain] = useState(0);
  const [mergedCells, setMergedCells] = useState<Set<number>>(new Set());
  const [spawnedCell, setSpawnedCell] = useState<number | null>(null);
  const [prev, setPrev] = useState<{ grid: number[]; score: number } | null>(null);
  const swipeRef = useRef<{ x: number; y: number } | null>(null);
  const canMove = (g: number[]) => g.some((v, i) => v === 0 || (i % 4 < 3 && v === g[i + 1]) || (i < 12 && v === g[i + 4]));
  const over = !canMove(grid);
  const won = grid.some(v => v >= 2048);

  const move = useCallback((dir: 'left' | 'right' | 'up' | 'down') => {
    const next = [...grid];
    const freshMerged = new Set<number>();
    let gained = 0;
    for (let line = 0; line < 4; line++) {
      const ids = Array.from({ length: 4 }, (_, j) => (dir === 'left' ? line * 4 + j : dir === 'right' ? line * 4 + (3 - j) : dir === 'up' ? j * 4 + line : (3 - j) * 4 + line));
      const vals = ids.map(i => next[i]).filter(Boolean);
      const merged: number[] = [];
      const mergedFlags: boolean[] = [];
      for (let j = 0; j < vals.length; j++) {
        if (vals[j] === vals[j + 1]) {
          const tile = vals[j] * 2;
          merged.push(tile);
          mergedFlags.push(true);
          gained += tile;
          onBest(tile);
          j++;
        } else {
          merged.push(vals[j]);
          mergedFlags.push(false);
        }
      }
      ids.forEach((id, j) => {
        next[id] = merged[j] ?? 0;
        if (mergedFlags[j]) freshMerged.add(id);
      });
    }
    if (next.some((v, i) => v !== grid[i])) {
      setPrev({ grid, score });
      setScore(value => value + gained);
      setLastGain(gained);
      setMergedCells(freshMerged);
      const empty = next.map((v, i) => (v === 0 ? i : -1)).filter(i => i >= 0);
      let newIdx: number | null = null;
      if (empty.length) {
        newIdx = empty[Math.floor(Math.random() * empty.length)];
        next[newIdx] = Math.random() < 0.9 ? 2 : 4;
      }
      setSpawnedCell(newIdx);
      setGrid(next);
      haptic(gained > 0 ? 10 : 4);
      if (gained >= 16) playTone(380 + Math.min(440, gained * 2));
    }
  }, [grid, score, onBest]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (['ArrowLeft', 'a', 'A'].includes(e.key)) { e.preventDefault(); move('left'); }
      else if (['ArrowRight', 'd', 'D'].includes(e.key)) { e.preventDefault(); move('right'); }
      else if (['ArrowUp', 'w', 'W'].includes(e.key)) { e.preventDefault(); move('up'); }
      else if (['ArrowDown', 's', 'S'].includes(e.key)) { e.preventDefault(); move('down'); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [move]);

  const reset2048 = () => {
    const fresh = fresh2048Board();
    setGrid(fresh.grid);
    setSpawnedCell(fresh.spawnedIdx);
    setMergedCells(new Set());
    setScore(0);
    setLastGain(0);
    setPrev(null);
  };

  return (
    <Section title={`Score: ${score}${lastGain > 0 ? ` (+${lastGain})` : ''} · Best tile: ${Math.max(best, ...grid)}`}>
      <div
        className="mx-auto grid max-w-[330px] touch-none select-none grid-cols-4 gap-2 rounded-2xl border border-white/15 bg-[#63594f] p-2.5 shadow-xl"
        aria-label="2048 swipe board"
        onPointerDown={e => { swipeRef.current = { x: e.clientX, y: e.clientY }; }}
        onPointerUp={e => {
          if (!swipeRef.current) return;
          const dx = e.clientX - swipeRef.current.x;
          const dy = e.clientY - swipeRef.current.y;
          swipeRef.current = null;
          if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) return;
          if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 'right' : 'left');
          else move(dy > 0 ? 'down' : 'up');
        }}
        onPointerCancel={() => { swipeRef.current = null; }}
      >
        {grid.map((v, i) => {
          const pal = TILE_PALETTE[v] ?? { bg: v > 2048 ? '#22d3ee' : 'rgba(238,228,218,.18)', fg: v > 4 ? '#ffffff' : '#51483f' };
          const fontSize = v >= 1024 ? 'text-base' : v >= 128 ? 'text-lg' : 'text-2xl';
          const pulse = mergedCells.has(i) || spawnedCell === i;
          return (
            <div
              key={`${i}-${v}`}
              className={cn('grid aspect-square place-items-center rounded-xl font-black transition-all duration-150', fontSize, pulse && v ? 'anim-pop' : '')}
              style={{
                background: pal.bg,
                color: pal.fg,
                boxShadow: v >= 128 ? `0 4px 12px ${pal.bg}55` : v ? 'inset 0 -2px 0 rgba(0,0,0,.14)' : undefined,
              }}
            >
              {v || ''}
            </div>
          );
        })}
      </div>
      <div className="mx-auto mt-3 grid w-40 grid-cols-3 gap-1">
        {(['up', 'left', 'down', 'right'] as const).map(d => (
          <button key={d} type="button" onClick={() => move(d)} aria-label={`Move ${d}`} className={`rounded-lg border border-white/10 bg-white/[.06] p-2 text-xs font-bold active:scale-95 ${d === 'up' ? 'col-start-2' : d === 'left' ? 'col-start-1' : d === 'down' ? 'col-start-2' : 'col-start-3'}`}>
            {d === 'up' ? '↑' : d === 'down' ? '↓' : d === 'left' ? '←' : '→'}
          </button>
        ))}
      </div>
      {over && <p className="anim-pop mt-3 text-center text-[12.5px] font-bold text-[var(--bad)]">No moves left — final score {score}.</p>}
      {won && !over && <p className="anim-pop mt-3 text-center text-[12.5px] font-bold text-[var(--ok)]">You made 2048! Keep going for a higher tile.</p>}
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Btn variant="ghost" disabled={!prev} onClick={() => { if (prev) { setGrid(prev.grid); setScore(prev.score); setLastGain(0); setMergedCells(new Set()); setPrev(null); } }}><RotateCcw size={13} /> Undo</Btn>
        <Btn variant="soft" onClick={reset2048}><RotateCcw size={13} /> New game</Btn>
      </div>
      <p className="mt-2 text-center text-[10px] text-[var(--muted)]">Swipe anywhere on the board, use Arrow/WASD keys, or tap buttons to merge tiles.</p>
    </Section>
  );
}

function winnerOf(b: (string | null)[]): { who: string; line: number[] } | null {
  const L = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  for (const line of L) { const [a, b1, c] = line; if (b[a] && b[a] === b[b1] && b[a] === b[c]) return { who: b[a]!, line }; }
  return null;
}
function minimax(b: (string | null)[], turn: string): { score: number; idx: number } {
  const w = winnerOf(b);
  if (w) return { score: w.who === 'O' ? 1 : -1, idx: -1 };
  if (b.every(Boolean)) return { score: 0, idx: -1 };
  let best = { score: turn === 'O' ? -2 : 2, idx: -1 };
  for (let i = 0; i < 9; i++) {
    if (b[i]) continue;
    const nb = [...b]; nb[i] = turn;
    const { score } = minimax(nb, turn === 'O' ? 'X' : 'O');
    if (turn === 'O' ? score > best.score : score < best.score) best = { score, idx: i };
  }
  return best;
}
function TicTacToe({ onWin }: { onWin: () => void }) {
  const [board, setBoard] = useState<(string | null)[]>(Array(9).fill(null));
  const [vsAi, setVsAi] = useState(true);
  const [casual, setCasual] = useState(false);
  const [turn, setTurn] = useState('X');
  const win = winnerOf(board);
  const full = board.every(Boolean);
  const counted = useRef(false);
  useEffect(() => {
    if (win?.who === 'X' && vsAi && !casual && !counted.current) { counted.current = true; onWin(); addXp(8, 'TicTacToe win'); }
  }, [win, vsAi, casual, onWin]);
  useEffect(() => {
    if (!vsAi || turn !== 'O' || win || full) return;
    const t = setTimeout(() => {
      const empties = board.map((v, i) => (v ? -1 : i)).filter(i => i >= 0);
      const idx = casual && empties.length && Math.random() < 0.5 ? empties[Math.floor(Math.random() * empties.length)] : minimax(board, 'O').idx;
      if (idx >= 0) { setBoard(b => b.map((v, i) => i === idx ? 'O' : v)); setTurn('X'); }
    }, 320);
    return () => clearTimeout(t);
  }, [turn, vsAi, casual, board, win, full]);
  const tap = (i: number) => {
    if (board[i] || win || (vsAi && turn === 'O')) return;
    setBoard(b => b.map((v, j) => j === i ? turn : v));
    setTurn(turn === 'X' ? 'O' : 'X');
    haptic(8);
  };
  const reset = () => { setBoard(Array(9).fill(null)); setTurn('X'); counted.current = false; };
  return (
    <div>
      <div className="mb-3 flex gap-2">
        <Btn small variant={vsAi && !casual ? 'grad' : 'ghost'} onClick={() => { setVsAi(true); setCasual(false); reset(); }}>vs perfect AI</Btn>
        <Btn small variant={vsAi && casual ? 'grad' : 'ghost'} onClick={() => { setVsAi(true); setCasual(true); reset(); }}>Casual AI</Btn>
        <Btn small variant={!vsAi ? 'grad' : 'ghost'} onClick={() => { setVsAi(false); reset(); }}>2 players</Btn>
      </div>
      <div className="mx-auto grid max-w-[280px] grid-cols-3 gap-2">
        {board.map((v, i) => (
          <button key={i} onClick={() => tap(i)} aria-label={`Cell ${i + 1} ${v ?? 'empty'}`}
            className={cn('grid aspect-square place-items-center rounded-xl border text-[34px] font-bold transition', win?.line.includes(i) ? 'border-[var(--ok)] bg-[color-mix(in_srgb,var(--ok)_15%,transparent)]' : 'bento bento-tile', v === 'X' ? 'text-[var(--accent-2)]' : 'text-[var(--accent)]')}>
            {v}
          </button>
        ))}
      </div>
      {vsAi && casual && <p className="mt-2 text-center text-[9.5px] text-[var(--muted)]">Casual AI is beatable — wins here do not count toward your record or XP.</p>}
      <p className="mt-3 text-center text-[12px] font-semibold">
        {win ? `${win.who} wins!` : full ? 'Draw — the honest ceiling against a perfect engine.' : `${turn} to move`}
      </p>
      <div className="mt-2 text-center"><Btn small onClick={reset}><RotateCcw size={12} /> Reset</Btn></div>
    </div>
  );
}

function Reflex({ onBest, best }: { onBest: (ms: number) => void; best: number }) {
  const [phase, setPhase] = useState<'idle' | 'wait' | 'go' | 'early'>('idle');
  const [times, setTimes] = useState<number[]>([]);
  const [rounds, setRounds] = useState(5);
  const startRef = useRef(0);
  const timerRef = useRef<number | null>(null);
  const arm = () => {
    setPhase('wait');
    timerRef.current = window.setTimeout(() => { startRef.current = performance.now(); setPhase('go'); }, 1000 + Math.random() * 2500);
  };
  useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current); }, []);
  const tap = () => {
    if (phase === 'idle') { setTimes([]); arm(); return; }
    if (phase === 'wait') { if (timerRef.current) clearTimeout(timerRef.current); setPhase('early'); return; }
    if (phase === 'early') { arm(); return; }
    const ms = Math.round(performance.now() - startRef.current);
    const next = [...times, ms];
    setTimes(next);
    haptic(10);
    if (next.length >= rounds) {
      const avg = Math.round(next.reduce((a, b) => a + b, 0) / next.length);
      if (rounds === 5) onBest(avg); addXp(6, 'Reflex training');
      if (!best || avg < best) toast('New reflex record', { body: `${avg} ms average across ${rounds} taps.` });
      setPhase('idle');
    } else arm();
  };
  const avg = times.length ? Math.round(times.reduce((a, b) => a + b, 0) / times.length) : 0;
  return (
    <div>
      {phase === 'idle' && <div className="mb-2 flex items-center justify-center gap-1.5"><span className="micro">Rounds</span>{[3, 5, 10].map(n => <button key={n} onClick={() => { setRounds(n); setTimes([]); }} aria-pressed={rounds === n} className={cn('min-h-9 min-w-10 rounded-lg border text-[12px] font-bold', rounds === n ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}>{n}</button>)}<span className="text-[9px] text-[var(--muted)]">{rounds === 5 ? 'counts for record' : 'practice'}</span></div>}
      <button onClick={tap} className={cn('flex h-64 w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 transition-colors', phase === 'go' ? 'border-[var(--ok)] bg-[color-mix(in_srgb,var(--ok)_22%,transparent)]' : phase === 'wait' ? 'border-[var(--warn)] bg-[color-mix(in_srgb,var(--warn)_10%,transparent)]' : phase === 'early' ? 'border-[var(--bad)] bg-[color-mix(in_srgb,var(--bad)_12%,transparent)]' : 'bento')}>
        <span className="text-[22px] font-bold">{phase === 'go' ? 'TAP!' : phase === 'wait' ? 'Wait for green…' : phase === 'early' ? 'Too early!' : times.length >= rounds || times.length === 0 ? 'Tap to start' : 'Tap to continue'}</span>
        <span className="text-[11px] text-[var(--muted)]">{phase === 'idle' && times.length >= rounds ? `Average ${avg} ms · best ${best || '—'} ms` : `round ${Math.min(times.length + 1, rounds)} of ${rounds}${best ? ` · best ${best} ms` : ''}`}</span>
      </button>
      <div className="mt-3 flex justify-center gap-1.5">
        {times.map((t, i) => <Chip key={i} tone={t < 250 ? 'ok' : t < 350 ? 'warn' : 'bad'}>{t}ms</Chip>)}
      </div>
    </div>
  );
}

function Wordle({ onWin }: { onWin: () => void }) {
  const [saved, setSaved] = useLocalState('nova_wordle', { day: '', guesses: [] as string[], done: '' });
  const [practice, setPractice] = useState(false);
  const [practiceAnswer, setPracticeAnswer] = useState('');
  const [practiceGuesses, setPracticeGuesses] = useState<string[]>([]);
  const [current, setCurrent] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const day = dayKey();
  const answer = practice ? practiceAnswer : WORDLE_WORDS[hashStr(day) % WORDLE_WORDS.length];
  const guesses = practice ? practiceGuesses : (saved.day === day ? saved.guesses : []);
  const done = practice ? (practiceGuesses.includes(answer) || practiceGuesses.length >= 6) : saved.day === day && saved.done !== '';
  const validSet = useMemo(() => new Set(WORDLE_WORDS), []);

  const colorFor = (guess: string, i: number): string => {
    if (answer[i] === guess[i]) return 'var(--ok)';
    const remaining = answer.split('').filter((c, j) => guess[j] !== c);
    const before = guess.slice(0, i).split('').filter((c, j) => c === guess[i] && answer[j] !== c).length;
    return remaining.filter(c => c === guess[i]).length > before ? 'var(--warn)' : 'var(--faint)';
  };
  const submit = useCallback(() => {
    if (done) return;
    if (current.length !== 5) { setMsg('Five letters needed.'); return; }
    if (!validSet.has(current)) { setMsg('Not in the offline word list (≈390 common words).'); return; }
    const ng = [...guesses, current];
    if (practice) setPracticeGuesses(ng);
    else setSaved({ day, guesses: ng, done: current === answer ? 'won' : ng.length >= 6 ? 'lost' : '' });
    if (current === answer) { addXp(practice ? 8 : 20, 'Wordle solved'); if (!practice) onWin(); window.dispatchEvent(new CustomEvent('nova:confetti')); }
    setCurrent(''); setMsg(null);
  }, [current, guesses, done, answer, practice, day, setSaved, onWin, validSet]);
  const key = useCallback((k: string) => {
    if (k === 'ENTER') submit();
    else if (k === '⌫') setCurrent(c => c.slice(0, -1));
    else if (/^[a-z]$/.test(k)) setCurrent(c => c.length < 5 ? c + k : c);
  }, [submit]);
  useEffect(() => {
    const fn = (e: KeyboardEvent) => {
      if (e.key === 'Enter') key('ENTER');
      else if (e.key === 'Backspace') key('⌫');
      else if (/^[a-zA-Z]$/.test(e.key)) key(e.key.toLowerCase());
    };
    window.addEventListener('keydown', fn);
    return () => window.removeEventListener('keydown', fn);
  }, [key]);
  const letterState = useMemo(() => {
    const m = new Map<string, string>();
    for (const g of guesses) for (let i = 0; i < 5; i++) {
      const c = colorFor(g, i);
      const prev = m.get(g[i]);
      if (c === 'var(--ok)' || (c === 'var(--warn)' && prev !== 'var(--ok)') || !prev) m.set(g[i], c);
    }
    return m;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [guesses, answer]);
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <Chip tone="accent">{practice ? 'Practice' : `Daily · ${day}`}</Chip>
        <Btn small onClick={() => { setPractice(!practice); setCurrent(''); setMsg(null); if (!practice) { setPracticeAnswer(WORDLE_WORDS[Math.floor(Math.random() * WORDLE_WORDS.length)]); setPracticeGuesses([]); } }}>
          {practice ? 'Back to daily' : 'Practice word'}
        </Btn>
      </div>
      <div className="mx-auto mb-3 grid max-w-[260px] grid-cols-5 gap-1">
        {[...Array(6)].map((_, r) => [...Array(5)].map((_, c) => {
          const g = guesses[r];
          const letter = g ? g[c] : r === guesses.length ? current[c] ?? '' : '';
          return (
            <div key={`${r}${c}`} className="grid aspect-square place-items-center rounded-md border text-[16px] font-bold uppercase"
              style={{ background: g ? colorFor(g, c) : 'transparent', borderColor: g ? 'transparent' : 'var(--faint)', color: g && colorFor(g, c) !== 'var(--faint)' ? '#08131a' : 'var(--ink)' }}>
              {letter}
            </div>
          );
        }))}
      </div>
      {(msg || done) && <p className="mb-2 text-center text-[11px] font-semibold" style={{ color: done && guesses.includes(answer) ? 'var(--ok)' : 'var(--warn)' }}>{msg ?? (guesses.includes(answer) ? `Solved in ${guesses.length}!` : `The word was ${answer.toUpperCase()}. Tomorrow is a new one.`)}</p>}
      {['qwertyuiop', 'asdfghjkl', '⌫zxcvbnmENTER'].map((row, ri) => (
        <div key={ri} className="mb-1 flex justify-center gap-1">
          {(ri === 2 ? ['ENTER', ...'zxcvbnm'.split(''), '⌫'] : row.split('')).map(k => (
            <button key={k} onClick={() => key(k)} aria-label={k}
              className={cn('grid h-11 place-items-center rounded-md text-[12px] font-bold uppercase', k.length > 1 ? 'px-2 text-[9px]' : 'w-[9%]')}
              style={{ background: letterState.get(k) ?? 'var(--faint)', color: letterState.has(k) && letterState.get(k) !== 'var(--faint)' ? '#08131a' : 'var(--ink)' }}>
              {k}
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}

function Snake({ onScore, best }: { onScore: (s: number) => void; best: number }) {
  const [prefs, setPrefs] = useLocalState<SnakePrefs>('nova_snake_prefs', DEFAULT_SNAKE_PREFS);
  const [roundPrefs, setRoundPrefs] = useState<SnakePrefs>(() => ({ ...prefs }));
  const [s, setS] = useState<SnakeState>(() => newSnake(SNAKE_BOARD_SIZES[prefs.boardSize], SNAKE_BOARD_SIZES[prefs.boardSize], prefs.edgeMode));
  const [running, setRunning] = useState(false);
  const [showSettings, setShowSettings] = useState(true);
  const touchRef = useRef<{ x: number; y: number } | null>(null);
  const skin = SNAKE_SKINS[roundPrefs.skin];
  const settingsChanged = prefs.edgeMode !== roundPrefs.edgeMode || prefs.skin !== roundPrefs.skin || prefs.speed !== roundPrefs.speed || prefs.boardSize !== roundPrefs.boardSize;
  const setPreference = <K extends keyof SnakePrefs,>(key: K, value: SnakePrefs[K]) => setPrefs(previous => ({ ...previous, [key]: value }));
  const newRound = () => {
    const selected = { ...prefs };
    const dimension = SNAKE_BOARD_SIZES[selected.boardSize];
    setRoundPrefs(selected);
    setS(newSnake(dimension, dimension, selected.edgeMode));
    setRunning(true);
  };
  useEffect(() => {
    if (!running || s.dead) return;
    const t = setInterval(() => setS(prev => stepSnake(prev)), snakeSpeed(s.score, roundPrefs.speed));
    return () => clearInterval(t);
  }, [running, s.dead, s.score, roundPrefs.speed]);
  useEffect(() => {
    if (s.dead && s.score > 0) { sfx('error', true); onScore(s.score); addXp(Math.min(15, Math.floor(s.score / 20) + 2), 'Snake'); setRunning(false); }
    else if (s.dead) { sfx('error', true); setRunning(false); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.dead]);
  const dir = useCallback((d: number) => {
    if (s.dead) return;
    setS(prev => { const n = { ...prev }; setSnakeDir(n, d); return n; });
    sfx('tick', true);
    setRunning(true);
  }, [s.dead]);
  useEffect(() => {
    const fn = (e: KeyboardEvent) => {
      if (isTypingTarget(e)) return;
      const map: Record<string, number> = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3, w: 0, d: 1, s: 2, a: 3 };
      if (map[e.key] !== undefined) { e.preventDefault(); dir(map[e.key]); }
    };
    window.addEventListener('keydown', fn);
    return () => window.removeEventListener('keydown', fn);
  }, [dir]);
  return (
    <div>
      <div className="bento mb-3 p-2.5">
        <div className="flex items-center justify-between gap-2"><div><p className="micro">Round setup</p><p className="mt-0.5 text-[10px] text-[var(--muted)]">Saved on this device</p></div><button onClick={() => setShowSettings(value => !value)} aria-label="Toggle Snake settings" aria-expanded={showSettings} className="bento bento-tile grid h-9 w-9 place-items-center"><Settings2 size={15} /></button></div>
        {showSettings && <div className="mt-2.5 space-y-2.5">
          <ChoiceRow label="Edges" value={prefs.edgeMode} options={[{ id: 'walls', label: 'Walls on' }, { id: 'wrap', label: 'Wrap around' }]} onChange={value => setPreference('edgeMode', value)} />
          <ChoiceRow label="Skin" value={prefs.skin} options={(Object.keys(SNAKE_SKINS) as SnakeSkinId[]).map(id => ({ id, label: SNAKE_SKINS[id].label, color: SNAKE_SKINS[id].head }))} onChange={value => setPreference('skin', value)} />
          <ChoiceRow label="Speed" value={prefs.speed} options={[{ id: 'relaxed', label: 'Relaxed' }, { id: 'classic', label: 'Classic' }, { id: 'fast', label: 'Fast' }]} onChange={value => setPreference('speed', value)} />
          <ChoiceRow label="Board" value={prefs.boardSize} options={[{ id: 'small', label: 'Small · 14×14' }, { id: 'classic', label: 'Classic · 18×18' }, { id: 'large', label: 'Large · 22×22' }]} onChange={value => setPreference('boardSize', value)} />
          <p className="text-[9px] text-[var(--muted)]">{settingsChanged ? 'Settings changed · start a new round to apply them.' : `Current round · ${SNAKE_SKINS[roundPrefs.skin].label} · ${roundPrefs.edgeMode === 'walls' ? 'walls on' : 'edge wrap'}`}</p>
        </div>}
      </div>
      <div className="mb-2 flex items-center justify-between"><Chip tone="accent">score {s.score}</Chip><Chip>best {best}</Chip><Btn small onClick={() => setRunning(value => !value)} disabled={s.dead}><Pause size={12} /> {running ? 'Pause' : 'Resume'}</Btn></div>
      <div
        className="relative mx-auto grid aspect-square w-full max-w-[330px] overflow-hidden rounded-xl border-2"
        style={{ gridTemplateColumns: `repeat(${s.w},1fr)`, gridTemplateRows: `repeat(${s.h},1fr)`, borderColor: skin.border, borderStyle: roundPrefs.edgeMode === 'walls' ? 'solid' : 'dashed', background: skin.board, touchAction: 'none' }}
        onTouchStart={e => { touchRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }}
        onTouchEnd={e => {
          if (!touchRef.current) return;
          const dx = e.changedTouches[0].clientX - touchRef.current.x, dy = e.changedTouches[0].clientY - touchRef.current.y;
          if (Math.abs(dx) + Math.abs(dy) < 20) return;
          dir(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0));
        }}
        role="application" aria-label={`Snake game board, ${roundPrefs.edgeMode === 'walls' ? 'walls on' : 'edge wrap'}`}>
        {[...Array(s.w * s.h)].map((_, i) => {
          const idx = s.snake.indexOf(i);
          const isFood = i === s.food;
          return <div key={i} style={{ background: idx === 0 ? skin.head : idx > 0 ? `color-mix(in srgb, ${skin.body} ${Math.max(30, 90 - idx * 3)}%, transparent)` : isFood ? skin.food : 'transparent', borderRadius: idx === 0 || isFood ? 3 : 2, margin: 0.5, boxShadow: isFood ? `0 0 8px ${skin.food}` : undefined }} />;
        })}
        {(!running || s.dead) && (
          <div className="absolute inset-0 grid place-items-center bg-black/70">
            <div className="text-center">
              <p className="mb-2 text-[15px] font-bold">{s.dead ? `Game over — ${s.score}` : running ? 'Paused' : 'Snake'}</p>
              <Btn variant="grad" small onClick={newRound}><Play size={12} /> {s.dead || settingsChanged ? 'New round' : running ? 'Resume' : 'Start'}</Btn>
              <p className="mt-2 text-[9px] text-[var(--muted)]">swipe, arrows, WASD or the pad</p>
            </div>
          </div>
        )}
      </div>
      <div className="mx-auto mt-3 grid w-40 grid-cols-3 gap-1.5">
        <span /><Btn small onClick={() => dir(0)} ariaLabel="Up"><ArrowUp size={14} /></Btn><span />
        <Btn small onClick={() => dir(3)} ariaLabel="Left"><ArrowLeft size={14} /></Btn>
        <Btn small onClick={() => dir(2)} ariaLabel="Down"><ArrowUp size={14} className="rotate-180" /></Btn>
        <Btn small onClick={() => dir(1)} ariaLabel="Right"><ArrowRight size={14} /></Btn>
      </div>
    </div>
  );
}

function Tetris({ onScore, best }: { onScore: (s: number) => void; best: number }) {
  const [s, setS] = useState<TetrisState>(() => newTetris());
  const [running, setRunning] = useState(false);
  const [ghost, setGhost] = useLocalState('nova_tetris_ghost', true);
  const [showGrid, setShowGrid] = useLocalState('nova_tetris_grid', true);
  const neonGlow = getSettings().experimental?.arcadeNeonGlow !== false;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const touchRef = useRef<{ x: number; y: number } | null>(null);
  const counted = useRef(false);
  useEffect(() => {
    if (!running || s.over) return;
    const t = setInterval(() => setS(prev => dropTetris(prev)), tetrisInterval(s.level));
    return () => clearInterval(t);
  }, [running, s.over, s.level]);
  useEffect(() => {
    if (s.over && !counted.current) { counted.current = true; onScore(s.score); addXp(Math.min(20, Math.floor(s.score / 300) + 3), 'Tetris'); setRunning(false); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.over]);
  useEffect(() => {
    const cv = canvasRef.current; if (!cv) return;
    const ctx = cv.getContext('2d'); if (!ctx) return;
    const cell = 18, dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = TW * cell * dpr; cv.height = TH * cell * dpr;
    ctx.scale(dpr, dpr);
    ctx.fillStyle = '#070a12'; ctx.fillRect(0, 0, TW * cell, TH * cell);
    ctx.strokeStyle = 'rgba(255,255,255,.045)';
    if (showGrid) for (let x = 0; x <= TW; x++) { ctx.beginPath(); ctx.moveTo(x * cell, 0); ctx.lineTo(x * cell, TH * cell); ctx.stroke(); }
    if (showGrid) for (let y = 0; y <= TH; y++) { ctx.beginPath(); ctx.moveTo(0, y * cell); ctx.lineTo(TW * cell, y * cell); ctx.stroke(); }
    const drawBlock = (x: number, y: number, col: string) => {
      ctx.save();
      if (neonGlow) { ctx.shadowColor = col; ctx.shadowBlur = 7; }
      ctx.fillStyle = col;
      ctx.fillRect(x * cell + 1, y * cell + 1, cell - 2, cell - 2);
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fillRect(x * cell + 1, y * cell + 1, cell - 2, 3);
      ctx.restore();
    };
    for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) {
      if (s.grid[y][x]) drawBlock(x, y, T_COLORS[s.grid[y][x] - 1]);
    }
    let ghostY = s.y;
    while (!collides(s, s.type, s.rot, s.x, ghostY + 1)) ghostY++;
    if (ghost) for (const [cx, cy] of cellsOf(s.type, s.rot, s.x, ghostY)) {
      if (cy >= 0) { ctx.strokeStyle = T_COLORS[s.type]; ctx.lineWidth = 1.2; ctx.strokeRect(cx * cell + 2, cy * cell + 2, cell - 4, cell - 4); }
    }
    for (const [cx, cy] of cellsOf(s.type, s.rot, s.x, s.y)) {
      if (cy >= 0) drawBlock(cx, cy, T_COLORS[s.type]);
    }
  }, [s, ghost, showGrid, neonGlow]);
  const act = useCallback((a: string) => {
    setS(prev => a === 'left' ? moveTetris(prev, -1) : a === 'right' ? moveTetris(prev, 1) : a === 'rot' ? rotateTetris(prev) : a === 'hold' ? holdTetris(prev) : a === 'soft' ? dropTetris(prev) : dropTetris(prev, true));
    haptic(6);
  }, []);
  useEffect(() => {
    const fn = (e: KeyboardEvent) => {
      const map: Record<string, string> = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'rot', ArrowDown: 'soft', ' ': 'hard', c: 'hold', C: 'hold' };
      if (map[e.key]) { e.preventDefault(); if (running) act(map[e.key]); }
    };
    window.addEventListener('keydown', fn);
    return () => window.removeEventListener('keydown', fn);
  }, [act, running]);
  const restart = () => { counted.current = false; setS(newTetris()); setRunning(true); };
  const nextQueue = [s.next, s.bag[1] ?? s.next, s.bag[2] ?? s.next];
  return (
    <div>
      <div className="mb-2 flex justify-between">
        <Chip tone="accent">score {s.score}</Chip>
        <Chip>lv {s.level} · {s.lines} lines</Chip>
        <Chip>best {Math.max(best, s.score)}</Chip>
      </div>
      <div className="flex items-start justify-center gap-2.5">
        <div className="w-14 shrink-0 space-y-2">
          <div>
            <p className="micro mb-1 text-center">Hold</p>
            <div className={cn('bento grid h-14 place-items-center', s.canHold ? '' : 'opacity-50')}>
              {s.hold !== null ? (
                <div className="relative h-8 w-10">
                  {cellsOf(s.hold, 0, 0, 0).map(([x, y], i) => <span key={i} className="absolute h-2 w-2 rounded-[2px]" style={{ left: x * 9 + 2, top: y * 9 + 6, background: T_COLORS[s.hold!] }} />)}
                </div>
              ) : <span className="text-[9px] text-[var(--muted)]">—</span>}
            </div>
          </div>
          <Btn small className="w-full" onClick={() => act('hold')} disabled={!running || !s.canHold || s.over}>Hold</Btn>
        </div>

        <div
          className="relative touch-none select-none"
          onTouchStart={e => { touchRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }}
          onTouchEnd={e => {
            if (!touchRef.current || !running || s.over) return;
            const dx = e.changedTouches[0].clientX - touchRef.current.x;
            const dy = e.changedTouches[0].clientY - touchRef.current.y;
            touchRef.current = null;
            if (Math.abs(dx) < 16 && Math.abs(dy) < 16) { act('rot'); return; }
            if (Math.abs(dx) > Math.abs(dy)) act(dx > 0 ? 'right' : 'left');
            else if (dy > 42) act('hard');
            else if (dy > 16) act('soft');
            else act('rot');
          }}
        >
          <canvas ref={canvasRef} style={{ width: TW * 18, height: TH * 18 }} className={cn('rounded-xl border border-white/15', neonGlow && 'shadow-[0_0_24px_rgba(139,92,246,0.22)]')} aria-label="Tetris board" />
          {(!running || s.over) && (
            <div className="absolute inset-0 grid place-items-center rounded-xl bg-black/75">
              <div className="text-center">
                <p className="mb-1 text-[14px] font-bold">{s.over ? `Game over — ${s.score}` : 'Tetris Neon'}</p>
                <p className="mb-2 text-[9px] text-[var(--muted)]">Tap canvas to rotate · swipe to move/drop</p>
                <Btn small variant="grad" onClick={s.over ? restart : () => setRunning(true)}><Play size={12} /> {s.over ? 'Restart' : 'Start'}</Btn>
              </div>
            </div>
          )}
        </div>

        <div className="w-14 shrink-0">
          <p className="micro mb-1 text-center">Next 3</p>
          <div className="bento flex flex-col items-center gap-2 py-2">
            {nextQueue.map((pieceType, qIdx) => (
              <div key={qIdx} className="relative h-8 w-10">
                {cellsOf(pieceType, 0, 0, 0).map(([x, y], i) => <span key={i} className="absolute h-2 w-2 rounded-[2px]" style={{ left: x * 9 + 2, top: y * 9 + 4, background: T_COLORS[pieceType] }} />)}
              </div>
            ))}
          </div>
          {running && !s.over && <Btn small className="mt-2 w-full" onClick={() => setRunning(false)} ariaLabel="Pause"><Pause size={12} /></Btn>}
        </div>
      </div>
      <div className="mx-auto mt-3 grid max-w-[300px] grid-cols-5 gap-1.5">
        <Btn small onClick={() => act('left')} ariaLabel="Move left"><ArrowLeft size={14} /></Btn>
        <Btn small onClick={() => act('rot')} ariaLabel="Rotate"><RotateCcw size={14} /></Btn>
        <Btn small onClick={() => act('right')} ariaLabel="Move right"><ArrowRight size={14} /></Btn>
        <Btn small onClick={() => act('soft')} ariaLabel="Soft drop"><ArrowUp size={14} className="rotate-180" /></Btn>
        <Btn small variant="soft" onClick={() => act('hard')} ariaLabel="Hard drop"><ChevronUp size={14} className="rotate-180" /></Btn>
      </div>
      <div className="mx-auto mt-2 flex max-w-[300px] gap-1.5">
        <button onClick={() => setGhost(!ghost)} aria-pressed={ghost} className={cn('min-h-9 flex-1 rounded-lg border text-[10.5px] font-bold', ghost ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}>Ghost piece</button>
        <button onClick={() => setShowGrid(!showGrid)} aria-pressed={showGrid} className={cn('min-h-9 flex-1 rounded-lg border text-[10.5px] font-bold', showGrid ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}>Grid lines</button>
      </div>
    </div>
  );
}

function Runner({ onScore, best }: { onScore: (s: number) => void; best: number }) {
  const b = useBrand();
  const stateRef = useRef<RunnerState>(newRunner());
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef(0);
  const [display, setDisplay] = useState({ score: 0, coins: 0, combo: 1, shield: false, over: false });
  const [running, setRunning] = useState(false);
  const [viewMode, setViewMode] = useLocalState<'2d' | '3d'>('nova_runner_view', '2d');
  const viewModeRef = useRef(viewMode);
  viewModeRef.current = viewMode;
  const counted = useRef(false);
  const lastEventSeq = useRef(0);
  const popupRef = useRef<{ text: string; color: string; ttl: number } | null>(null);
  const touchRef = useRef<{ x: number; y: number } | null>(null);
  const [pace, setPace] = useLocalState('nova_runner_pace', 1);
  const paceRef = useRef(pace);
  paceRef.current = pace;

  const act = useCallback((a: 'l' | 'r' | 'j' | 's') => {
    if (!running || stateRef.current.over) return;
    if (a === 'j' && stateRef.current.jumpsUsed < 2) playTone(stateRef.current.jumpsUsed === 0 ? 520 : 680);
    if (a === 's') playTone(220);
    stateRef.current = a === 'l' ? runnerLane(stateRef.current, -1) : a === 'r' ? runnerLane(stateRef.current, 1) : a === 's' ? runnerSlide(stateRef.current) : runnerJump(stateRef.current);
    haptic(6);
  }, [running]);
  useEffect(() => {
    const fn = (e: KeyboardEvent) => {
      if (isTypingTarget(e)) return;
      if (!running && (e.key === ' ' || e.key === 'Enter')) {
        e.preventDefault();
        if (stateRef.current.over) {
          stateRef.current = newRunner();
          counted.current = false;
          setDisplay({ score: 0, coins: 0, combo: 1, shield: false, over: false });
        }
        setRunning(true);
        return;
      }
      if (e.key === 'ArrowLeft' || e.key === 'a') { e.preventDefault(); act('l'); }
      if (e.key === 'ArrowRight' || e.key === 'd') { e.preventDefault(); act('r'); }
      if (e.key === 'ArrowUp' || e.key === ' ' || e.key === 'w') { e.preventDefault(); act('j'); }
      if (e.key === 'ArrowDown' || e.key === 's') { e.preventDefault(); act('s'); }
    };
    window.addEventListener('keydown', fn);
    return () => window.removeEventListener('keydown', fn);
  }, [act, running]);

  useEffect(() => {
    const cv = canvasRef.current; if (!cv) return;
    const ctx = cv.getContext('2d'); if (!ctx) return;
    const H = 310;
    const syncSize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const W = cv.clientWidth || 330;
      cv.width = W * dpr;
      cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    syncSize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncSize) : null;
    ro?.observe(cv);

    const styles = getComputedStyle(document.documentElement);
    const accent = styles.getPropertyValue('--accent').trim() || '#8b5cf6';
    const accent2 = styles.getPropertyValue('--accent-2').trim() || '#22d3ee';
    let last = performance.now();
    let uiTick = 0;

    const project = (lane: number, z: number, camTilt: number) => {
      const t = Math.max(0, Math.min(1.15, 1 - z));
      const p = t * t;
      const horizon = H * 0.30;
      const y = horizon + (H - 36 - horizon) * p;
      const spread = 16 + ((cv.clientWidth || 330) * 0.29 - 16) * p;
      const x = (cv.clientWidth || 330) / 2 + (lane - 1) * spread - camTilt * 8 * (1 - p);
      return { x, y, scale: 0.14 + 0.92 * p, p };
    };

    const drawBox3D = (cx: number, bottomY: number, w: number, h: number, depth: number, frontCol: string, topCol: string, strokeCol: string) => {
      const W = cv.clientWidth || 330;
      const vx = W / 2, vy = H * 0.30;
      const backScale = Math.max(0.55, 1 - depth);
      const bx = cx + (vx - cx) * (1 - backScale);
      const by = bottomY + (vy - bottomY) * (1 - backScale);
      const bw = w * backScale, bh = h * backScale;
      ctx.fillStyle = topCol;
      ctx.beginPath();
      ctx.moveTo(cx - w / 2, bottomY - h);
      ctx.lineTo(cx + w / 2, bottomY - h);
      ctx.lineTo(bx + bw / 2, by - bh);
      ctx.lineTo(bx - bw / 2, by - bh);
      ctx.closePath(); ctx.fill(); ctx.strokeStyle = strokeCol; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = frontCol;
      if (cx > vx + 4) {
        ctx.beginPath();
        ctx.moveTo(cx - w / 2, bottomY); ctx.lineTo(cx - w / 2, bottomY - h);
        ctx.lineTo(bx - bw / 2, by - bh); ctx.lineTo(bx - bw / 2, by);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      } else if (cx < vx - 4) {
        ctx.beginPath();
        ctx.moveTo(cx + w / 2, bottomY); ctx.lineTo(cx + w / 2, bottomY - h);
        ctx.lineTo(bx + bw / 2, by - bh); ctx.lineTo(bx + bw / 2, by);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      ctx.fillStyle = frontCol;
      ctx.fillRect(cx - w / 2, bottomY - h, w, h);
      ctx.strokeRect(cx - w / 2, bottomY - h, w, h);
    };

    const loop = (now: number) => {
      const W = cv.clientWidth || 330;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const is2d = viewModeRef.current === '2d';
      const s = stateRef.current;
      if (running && !s.over) stateRef.current = stepRunner(s, dt, paceRef.current, is2d);
      const st = stateRef.current;
      if (st.eventSeq && st.eventSeq !== lastEventSeq.current && st.lastEvent) {
        lastEventSeq.current = st.eventSeq;
        popupRef.current = { text: st.lastEvent.text, color: st.lastEvent.color, ttl: 0.75 };
        if (st.lastEvent.sfx === 'orb') playTone(660 + st.combo * 55);
        else if (st.lastEvent.sfx === 'shield') playTone(780);
        else if (st.lastEvent.sfx === 'dodge') playTone(440);
        else if (st.lastEvent.sfx === 'break') { playTone(260); haptic(18); }
        else if (st.lastEvent.sfx === 'crash') { playTone(140); haptic(28); }
      }
      if (popupRef.current) {
        popupRef.current.ttl -= dt;
        if (popupRef.current.ttl <= 0) popupRef.current = null;
      }

      if (is2d) {
        const groundY = H - 46;
        const playerX = Math.max(54, W * 0.19);
        const sky = ctx.createLinearGradient(0, 0, 0, H);
        sky.addColorStop(0, '#070914'); sky.addColorStop(0.6, '#141232'); sky.addColorStop(1, '#090d16');
        ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
        // Parallax neon skyline silhouettes
        ctx.fillStyle = 'rgba(139,92,246,0.14)';
        for (let i = 0; i < 10; i++) {
          const bw = 34 + (i % 3) * 14;
          const bh = 42 + ((i * 29) % 68);
          const bx = ((i * 58 - st.dist * 90) % (W + 120) + (W + 120)) % (W + 120) - 60;
          ctx.fillRect(bx, groundY - bh, bw, bh);
        }
        // Neon ground track + speed dashes
        ctx.fillStyle = '#0c1220';
        ctx.fillRect(0, groundY, W, H - groundY);
        ctx.strokeStyle = '#22d3ee';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(0, groundY); ctx.lineTo(W, groundY); ctx.stroke();
        ctx.fillStyle = 'rgba(34,211,238,0.28)';
        for (let i = 0; i < 12; i++) {
          const dx = ((i * 44 - st.dist * 260) % (W + 44) + (W + 44)) % (W + 44) - 22;
          ctx.fillRect(dx, groundY + 14, 22, 3);
        }
        // 2D Obstacles & Pickups mapped along X from z in [-0.1..1.1]
        for (const o of st.obstacles) {
          if (o.z > 1.08 || o.z < -0.15) continue;
          const ox = playerX + o.z * (W - playerX + 18);
          if (o.kind === 'coin') {
            const bob = Math.sin(now * 0.008 + o.z * 7) * 5;
            ctx.fillStyle = '#22d3ee'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.arc(ox, groundY - 38 + bob, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          } else if (o.kind === 'shield') {
            ctx.fillStyle = 'rgba(52,211,153,0.45)'; ctx.strokeStyle = '#34d399'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(ox, groundY - 40, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          } else if (o.kind === 'bar') {
            ctx.fillStyle = '#f59e0b'; ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 1.4;
            ctx.fillRect(ox - 10, groundY - 24, 20, 24);
            ctx.strokeRect(ox - 10, groundY - 24, 20, 24);
          } else if (o.kind === 'block') {
            ctx.fillStyle = '#ef4444'; ctx.strokeStyle = '#fecaca'; ctx.lineWidth = 1.5;
            ctx.fillRect(ox - 13, groundY - 46, 26, 46);
            ctx.strokeRect(ox - 13, groundY - 46, 26, 46);
          } else if (o.kind === 'overhead') {
            ctx.fillStyle = '#a855f7'; ctx.strokeStyle = '#e9d5ff'; ctx.lineWidth = 1.5;
            ctx.fillRect(ox - 16, groundY - 58, 32, 24);
            ctx.strokeRect(ox - 16, groundY - 58, 32, 24);
          }
        }
        // 2D Cyber Runner Character
        const jumpHeight = st.jumpT > 0 ? Math.sin((st.jumpT / 0.56) * Math.PI) * 76 : 0;
        const sliding = st.slideT > 0;
        const cw = sliding ? 34 : 22;
        const ch = sliding ? 18 : 38;
        const cy = groundY - jumpHeight - ch;
        ctx.fillStyle = 'rgba(0,0,0,0.45)';
        ctx.beginPath(); ctx.ellipse(playerX, groundY + 4, cw * 0.6, 4, 0, 0, Math.PI * 2); ctx.fill();
        ctx.save();
        ctx.shadowColor = st.shield ? '#34d399' : '#22d3ee';
        ctx.shadowBlur = 16;
        ctx.fillStyle = accent;
        ctx.fillRect(playerX - cw / 2, cy, cw, ch);
        ctx.fillStyle = '#22d3ee';
        ctx.fillRect(playerX - cw / 2 + 4, cy + 4, cw - 8, 6);
        if (st.jumpsUsed >= 2 && jumpHeight > 0) {
          ctx.fillStyle = '#fde047';
          ctx.fillRect(playerX - 10, cy + ch, 8, 8);
          ctx.fillRect(playerX + 2, cy + ch, 8, 8);
        }
        ctx.restore();
        if (st.shield) {
          ctx.strokeStyle = '#34d399'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(playerX, cy + ch / 2, 26, 0, Math.PI * 2); ctx.stroke();
        }
        if (popupRef.current) {
          ctx.save();
          ctx.globalAlpha = Math.min(1, popupRef.current.ttl * 2);
          ctx.fillStyle = popupRef.current.color;
          ctx.font = 'bold 13px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(popupRef.current.text, playerX + 18, cy - 12);
          ctx.restore();
        }
      } else {

      const horizon = H * 0.30;
      const camTilt = (st.laneX - 1);

      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, '#070912'); grad.addColorStop(0.32, '#1a1135'); grad.addColorStop(1, '#05070c');
      ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(255,255,255,.45)';
      for (let i = 0; i < 28; i++) {
        const sx = (i * 137.5) % W;
        const sy = ((i * 53.1) + st.dist * 12) % horizon;
        ctx.fillRect(sx, sy, 1.3, 1.3 + (st.combo >= 3 ? 2 : 0));
      }

      const sunGrad = ctx.createRadialGradient(W / 2, horizon, 4, W / 2, horizon, 56);
      sunGrad.addColorStop(0, 'rgba(34,211,238,0.34)');
      sunGrad.addColorStop(1, 'rgba(139,92,246,0)');
      ctx.fillStyle = sunGrad; ctx.fillRect(W / 2 - 60, horizon - 56, 120, 56);
      ctx.strokeStyle = 'rgba(34,211,238,0.5)'; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(0, horizon); ctx.lineTo(W, horizon); ctx.stroke();

      ctx.fillStyle = 'rgba(17,23,34,0.88)';
      ctx.beginPath(); ctx.moveTo(W / 2 - 22, horizon); ctx.lineTo(W / 2 + 22, horizon); ctx.lineTo(W * 0.96, H); ctx.lineTo(W * 0.04, H); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(139,92,246,0.42)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(W / 2 - 22, horizon); ctx.lineTo(W * 0.04, H); ctx.moveTo(W / 2 + 22, horizon); ctx.lineTo(W * 0.96, H); ctx.stroke();

      const gridOffset = (st.dist * 2.5) % 0.16;
      ctx.strokeStyle = 'rgba(255,255,255,0.08)'; ctx.lineWidth = 1;
      for (let stepZ = gridOffset; stepZ < 1; stepZ += 0.16) {
        const y = horizon + (H - horizon) * stepZ * stepZ;
        const halfW = 22 + (W * 0.46 - 22) * stepZ * stepZ;
        ctx.beginPath(); ctx.moveTo(W / 2 - halfW, y); ctx.lineTo(W / 2 + halfW, y); ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(255,255,255,.2)'; ctx.setLineDash([8, 10]); ctx.lineDashOffset = -(st.dist * 280) % 18;
      for (const l of [-0.5, 0.5]) {
        ctx.beginPath(); ctx.moveTo(W / 2 + l * 22, horizon); ctx.lineTo(W / 2 + l * W * 0.60, H); ctx.stroke();
      }
      ctx.setLineDash([]);

      for (const o of [...st.obstacles].sort((a, b) => b.z - a.z)) {
        if (o.z > 1.05 || o.z < -0.1) continue;
        const { x, y, scale } = project(o.lane, o.z, camTilt);
        if (o.kind === 'coin') {
          const r = 10 * scale;
          const bob = Math.sin(now * 0.007 + o.z * 8) * 3 * scale;
          ctx.fillStyle = '#22d3ee'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.arc(x, y - 18 * scale + bob, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else if (o.kind === 'shield') {
          const r = 12 * scale;
          ctx.fillStyle = 'rgba(52,211,153,0.48)'; ctx.strokeStyle = '#34d399'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(x, y - 20 * scale, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else if (o.kind === 'block') {
          drawBox3D(x, y, 42 * scale, 48 * scale, 0.14, 'rgba(248,113,113,0.62)', 'rgba(252,165,165,0.8)', '#f87171');
        } else if (o.kind === 'bar') {
          drawBox3D(x, y, 48 * scale, 15 * scale, 0.10, 'rgba(251,191,36,0.68)', 'rgba(253,230,138,0.88)', '#fbbf24');
        } else if (o.kind === 'overhead') {
          drawBox3D(x, y - 22 * scale, 50 * scale, 22 * scale, 0.10, 'rgba(192,132,252,0.64)', 'rgba(233,213,255,0.85)', '#c084fc');
        }
      }

      // 3D Hover-Jet Craft + wing fins + twin glowing thrusters
      const pp = project(st.laneX, 0, camTilt);
      const jump = st.jumpT > 0 ? Math.sin((st.jumpT / 0.56) * Math.PI) * 52 : 0;
      const sliding = st.slideT > 0;
      const pw = sliding ? 40 : 30;
      const ph = sliding ? 16 : 36;
      const lean = (st.lane - st.laneX) * 6;
      ctx.fillStyle = 'rgba(0,0,0,0.48)';
      ctx.beginPath(); ctx.ellipse(pp.x, pp.y + 3, pw * (0.58 - jump * 0.003), 5, 0, 0, Math.PI * 2); ctx.fill();

      ctx.save();
      ctx.shadowColor = st.shield ? '#34d399' : accent2;
      ctx.shadowBlur = st.invulnT > 0 && Math.floor(now / 70) % 2 === 0 ? 4 : 18;
      // Swept wings
      ctx.fillStyle = 'rgba(34,211,238,0.32)';
      ctx.beginPath();
      ctx.moveTo(pp.x - pw * 0.95, pp.y - jump - 4);
      ctx.lineTo(pp.x + pw * 0.95, pp.y - jump - 4);
      ctx.lineTo(pp.x + lean, pp.y - jump - ph * 0.72);
      ctx.closePath();
      ctx.fill();
      drawBox3D(pp.x + lean * 0.3, pp.y - jump, pw, ph, 0.10, accent, accent2, '#ffffff');
      // Thruster exhaust flame when moving
      if (running && !st.over) {
        const flame = 6 + Math.sin(now * 0.04) * 3;
        ctx.fillStyle = '#22d3ee';
        ctx.fillRect(pp.x - 8, pp.y - jump + 1, 5, flame);
        ctx.fillRect(pp.x + 3, pp.y - jump + 1, 5, flame);
      }
      ctx.restore();

      if (st.shield) {
        ctx.strokeStyle = 'rgba(52,211,153,0.9)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(pp.x, pp.y - ph / 2 - jump, 26, 0, Math.PI * 2); ctx.stroke();
      }
      if (popupRef.current) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, popupRef.current.ttl * 2);
        ctx.fillStyle = popupRef.current.color;
        ctx.font = 'bold 13px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(popupRef.current.text, pp.x, pp.y - ph - jump - 14 - (0.75 - popupRef.current.ttl) * 28);
        ctx.restore();
      }
      }

      uiTick += dt;
      if (uiTick > 0.10) {
        uiTick = 0;
        setDisplay({ score: st.score, coins: st.coins, combo: st.combo, shield: st.shield, over: st.over });
      }
      if (st.over && !counted.current) {
        counted.current = true;
        if (paceRef.current === 1) onScore(st.score);
        addXp(Math.min(20, Math.floor(st.score / 80) + 3), '3D Runner');
        setDisplay({ score: st.score, coins: st.coins, combo: st.combo, shield: false, over: true });
        setRunning(false);
      }
      if (running && !st.over) {
        rafRef.current = requestAnimationFrame(loop);
      }
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => { ro?.disconnect(); cancelAnimationFrame(rafRef.current); };
  }, [running, onScore]);

  const restart = () => { stateRef.current = newRunner(); counted.current = false; popupRef.current = null; setDisplay({ score: 0, coins: 0, combo: 1, shield: false, over: false }); setRunning(true); };
  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5">
        <div className="flex items-center gap-1.5">
          <Chip tone="accent">score {display.score}</Chip>
          <Chip tone="info">orbs {display.coins} · ×{display.combo}</Chip>
          {display.shield && <Chip tone="ok">SHIELD</Chip>}
        </div>
        <Chip>best {Math.max(best, display.score)}</Chip>
      </div>
      <div className="relative touch-none select-none"
        onTouchStart={e => { touchRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }}
        onTouchEnd={e => {
          if (!touchRef.current) return;
          const dx = e.changedTouches[0].clientX - touchRef.current.x, dy = e.changedTouches[0].clientY - touchRef.current.y;
          touchRef.current = null;
          if (!running) return;
          if (Math.abs(dx) < 22 && Math.abs(dy) < 22) { act('j'); return; }
          if (dy < -24) act('j');
          else if (dy > 24) act('s');
          else if (Math.abs(dx) >= 22) act(dx > 0 ? 'r' : 'l');
        }}>
        <canvas ref={canvasRef} className="w-full rounded-xl border border-white/10" style={{ height: 310 }} aria-label="Cyber runner game" />
        {(!running || display.over) && (
          <div className="absolute inset-0 grid place-items-center rounded-xl bg-black/75 p-4">
            <div className="text-center">
              <p className="text-[16px] font-bold">{display.over ? `Crashed — ${display.score}` : viewMode === '2d' ? b('NOVA 2D Neon Runner') : b('NOVA 3D Tunnel Runner')}</p>
              <p className="mb-2 mt-1 text-[10px] leading-relaxed text-[var(--muted)]">
                {viewMode === '2d' ? 'Tap/↑ Jump & Double-Jump over blocks · ↓ Slide under drones · Grab Cyan Orbs & Shields' : 'Red blocks: switch lane · Amber bars: jump ↑ · Violet drones: slide ↓'}
              </p>
              <div className="mb-2 flex justify-center gap-1.5">
                {([['2D Side', '2d'], ['3D Tunnel', '3d']] as const).map(([lbl, m]) => (
                  <button key={m} onClick={() => setViewMode(m)} className={cn('min-h-8 rounded-lg border px-2.5 text-[10px] font-bold', viewMode === m ? 'border-[var(--accent-2)] bg-[var(--accent-2)]/15 text-[var(--accent-2)]' : 'border-white/15 text-[var(--muted)]')}>{lbl}</button>
                ))}
              </div>
              <div className="mb-2 flex justify-center gap-1.5">
                {([['Relaxed', 0.8], ['Normal', 1], ['Fast', 1.25]] as const).map(([label, v]) => (
                  <button key={label} onClick={() => setPace(v)} aria-pressed={pace === v} className={cn('min-h-9 rounded-lg border px-2.5 text-[10.5px] font-bold', pace === v ? 'grad border-transparent text-white' : 'border-white/15 text-[var(--muted)]')}>{label}</button>
                ))}
              </div>
              {pace !== 1 && <p className="mb-2 text-[9px] text-[var(--muted)]">Only Normal pace counts toward your best score.</p>}
              <Btn small variant="grad" onClick={display.over ? restart : () => setRunning(true)}><Play size={12} /> {display.over ? 'Run again' : `Start ${viewMode.toUpperCase()} Run`}</Btn>
            </div>
          </div>
        )}
      </div>
      <div className={cn('mx-auto mt-3 grid gap-1.5', viewMode === '2d' ? 'max-w-[260px] grid-cols-2' : 'max-w-[320px] grid-cols-4')}>
        {viewMode === '3d' && <Btn onClick={() => act('l')} ariaLabel="Lane left"><ArrowLeft size={16} /></Btn>}
        <Btn variant="soft" onClick={() => act('j')} ariaLabel="Jump or Double-Jump"><ArrowUp size={16} />{viewMode === '2d' ? ' Jump (2×)' : ''}</Btn>
        <Btn variant="soft" onClick={() => act('s')} ariaLabel="Slide"><ArrowDown size={16} />{viewMode === '2d' ? ' Slide' : ''}</Btn>
        {viewMode === '3d' && <Btn onClick={() => act('r')} ariaLabel="Lane right"><ArrowRight size={16} /></Btn>}
      </div>
    </div>
  );
}

/* ── 9. Minesweeper ──────────────────────────────────────────────────────── */
function MinesweeperGame({ onWin, best }: { onWin: (sec: number) => void; best: number }) {
  const [size, setSize] = useState<8 | 9>(8);
  const [board, setBoard] = useState<MineBoard>(() => newMines(8, 10));
  const [flagMode, setFlagMode] = useState(false);
  const [sec, setSec] = useState(0);
  const wonReported = useRef(false);

  useEffect(() => {
    if (!board.seeded || board.status !== 'play') return;
    const t = setInterval(() => setSec(s => s + 1), 1000);
    return () => clearInterval(t);
  }, [board.seeded, board.status]);

  useEffect(() => {
    if (board.status === 'won' && !wonReported.current) {
      wonReported.current = true;
      sfx('success', true);
      onWin(Math.max(1, sec));
      addXp(25, 'Minesweeper win');
      window.dispatchEvent(new CustomEvent('nova:confetti'));
    } else if (board.status === 'lost') {
      sfx('error', true);
    }
  }, [board.status, sec, onWin]);

  const reset = (nextSize: 8 | 9 = size) => {
    setSize(nextSize);
    setBoard(newMines(nextSize, nextSize === 8 ? 10 : 12));
    setSec(0);
    wonReported.current = false;
  };
  const flagsPlaced = board.cells.filter(c => c.flagged).length;
  const tap = (idx: number) => {
    if (board.status !== 'play') return;
    haptic(6);
    setBoard(b => (flagMode ? toggleMineFlag(b, idx) : revealMineCell(b, idx)));
  };

  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5">
        <Chip tone={board.status === 'won' ? 'ok' : board.status === 'lost' ? 'bad' : 'accent'}>
          {board.status === 'won' ? `Cleared in ${sec}s!` : board.status === 'lost' ? 'Boom · try again' : `Mines left: ${board.mines - flagsPlaced}`}
        </Chip>
        <div className="flex items-center gap-1.5">
          <Chip>{sec}s</Chip>
          {best > 0 && <Chip>best {best}s</Chip>}
        </div>
      </div>
      <div className="mb-2 flex gap-1.5">
        <Btn small variant={flagMode ? 'grad' : 'soft'} className="flex-1" onClick={() => setFlagMode(f => !f)}>
          <Flag size={12} /> {flagMode ? 'Mode: Flag ⚑' : 'Mode: Dig'}
        </Btn>
        <Btn small variant={size === 8 ? 'grad' : 'ghost'} onClick={() => reset(8)}>8×8</Btn>
        <Btn small variant={size === 9 ? 'grad' : 'ghost'} onClick={() => reset(9)}>9×9</Btn>
        <Btn small onClick={() => reset(size)}><RotateCcw size={12} /></Btn>
      </div>
      <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${board.size}, minmax(0, 1fr))` }}>
        {board.cells.map((cell, idx) => (
          <button
            key={idx}
            onClick={() => tap(idx)}
            onContextMenu={e => { e.preventDefault(); if (board.status === 'play') setBoard(b => toggleMineFlag(b, idx)); }}
            className={cn(
              'grid aspect-square place-items-center rounded-md border text-[12px] font-bold transition',
              cell.open
                ? cell.mine ? 'border-[var(--bad)] bg-[var(--bad)]/20 text-[var(--bad)]' : 'border-white/[.06] bg-white/[.03] text-[var(--accent-2)]'
                : 'border-white/15 bg-white/[.08]',
            )}
          >
            {cell.open ? (cell.mine ? '✹' : cell.adj > 0 ? cell.adj : '') : cell.flagged ? '⚑' : ''}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ── 10. Connect 4 vs AI ─────────────────────────────────────────────────── */
function Connect4Game({ onWin }: { onWin: () => void }) {
  const [board, setBoard] = useState<C4Cell[][]>(newC4Board);
  const [busy, setBusy] = useState(false);
  const aiTimerRef = useRef<number | null>(null);
  const win = useMemo(() => findC4Winner(board), [board]);
  const full = useMemo(() => board[0].every(c => c !== 0), [board]);
  useEffect(() => () => { if (aiTimerRef.current !== null) window.clearTimeout(aiTimerRef.current); }, []);

  const playCol = (col: number) => {
    if (busy || win || full) return;
    const mv = dropC4(board, col, 1);
    if (!mv) return;
    haptic(8);
    setBoard(mv.next);
    const huWin = findC4Winner(mv.next);
    if (huWin?.winner === 1) {
      sfx('success', true);
      onWin();
      addXp(25, 'Connect 4 win');
      window.dispatchEvent(new CustomEvent('nova:confetti'));
      return;
    }
    sfx('tap', true);
    if (mv.next[0].every(c => c !== 0)) return;
    setBusy(true);
    if (aiTimerRef.current !== null) window.clearTimeout(aiTimerRef.current);
    aiTimerRef.current = window.setTimeout(() => {
      aiTimerRef.current = null;
      const aiCol = bestC4Col(mv.next);
      if (aiCol >= 0) {
        const aiMv = dropC4(mv.next, aiCol, 2);
        if (aiMv) setBoard(aiMv.next);
      }
      setBusy(false);
    }, 280);
  };

  const reset = () => {
    if (aiTimerRef.current !== null) {
      window.clearTimeout(aiTimerRef.current);
      aiTimerRef.current = null;
    }
    setBoard(newC4Board());
    setBusy(false);
  };
  const isWinCell = (r: number, c: number) => win?.cells.some(([wr, wc]) => wr === r && wc === c);

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <Chip tone={win?.winner === 1 ? 'ok' : win?.winner === 2 ? 'bad' : 'accent'}>
          {win?.winner === 1 ? 'You connect 4 — win!' : win?.winner === 2 ? 'AI connects 4' : full ? 'Draw board' : busy ? 'AI thinking…' : 'Tap any column (You: cyan)'}
        </Chip>
        <Btn small onClick={reset}><RotateCcw size={12} /> New</Btn>
      </div>
      <div className="bento grid grid-cols-7 gap-1.5 p-2.5">
        {board.map((row, r) => row.map((cell, c) => (
          <button
            key={`${r}-${c}`}
            onClick={() => playCol(c)}
            aria-label={`Column ${c + 1} row ${r + 1}`}
            className={cn(
              'aspect-square rounded-full border transition',
              isWinCell(r, c) ? 'ring-2 ring-white' : '',
              cell === 1 ? 'border-[var(--accent-2)] bg-[var(--accent-2)]' : cell === 2 ? 'border-[#fb7185] bg-[#fb7185]' : 'border-white/10 bg-[#07090e]',
            )}
          />
        )))}
      </div>
    </div>
  );
}

/* ── 11. Sudoku (Seeded 6x6 & 9x9) ───────────────────────────────────────── */
function SudokuGame({ onWin }: { onWin: () => void }) {
  const [size, setSize] = useState<6 | 9>(6);
  const [seed, setSeed] = useState(1);
  const puzzle = useMemo(() => generateSudoku(size, seed, 'easy'), [size, seed]);
  const [grid, setGrid] = useState<number[]>(() => puzzle.clues);
  const [selected, setSelected] = useState<number | null>(null);
  const [solved, setSolved] = useState(false);

  const newGame = (nextSize: 6 | 9 = size, nextSeed = seed + 1) => {
    setSize(nextSize);
    setSeed(nextSeed);
    const p = generateSudoku(nextSize, nextSeed, 'easy');
    setGrid(p.clues);
    setSelected(null);
    setSolved(false);
  };

  const enterNum = (n: number) => {
    if (selected === null || puzzle.clues[selected] !== 0 || solved) return;
    const next = [...grid];
    next[selected] = n;
    setGrid(next);
    haptic(6);
    if (next.every((val, i) => val === puzzle.solution[i])) {
      setSolved(true);
      onWin();
      addXp(size === 9 ? 40 : 25, 'Sudoku solved');
      window.dispatchEvent(new CustomEvent('nova:confetti'));
    }
  };

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-2">
        <Chip tone={solved ? 'ok' : 'accent'}>{solved ? 'Sudoku solved!' : `${size}×${size} puzzle #${seed}`}</Chip>
        <div className="flex gap-1.5">
          <Btn small variant={size === 6 ? 'grad' : 'ghost'} onClick={() => newGame(6, seed + 1)}>6×6</Btn>
          <Btn small variant={size === 9 ? 'grad' : 'ghost'} onClick={() => newGame(9, seed + 1)}>9×9</Btn>
          <Btn small onClick={() => newGame(size, seed + 1)}><RotateCcw size={12} /></Btn>
        </div>
      </div>
      <div className="bento grid gap-0.5 p-1.5" style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}>
        {grid.map((val, idx) => {
          const r = Math.floor(idx / size), c = idx % size;
          const fixed = puzzle.clues[idx] !== 0;
          const wrong = !fixed && val !== 0 && val !== puzzle.solution[idx];
          const thickR = (r + 1) % puzzle.boxR === 0 && r < size - 1;
          const thickC = (c + 1) % puzzle.boxC === 0 && c < size - 1;
          return (
            <button
              key={idx}
              onClick={() => setSelected(idx)}
              className={cn(
                'grid aspect-square place-items-center rounded text-[13px] font-bold transition',
                selected === idx ? 'ring-2 ring-[var(--accent-2)] bg-[var(--accent)]/25' : fixed ? 'bg-white/[.08] text-white' : 'bg-white/[.02] text-[var(--accent-2)]',
                wrong && 'text-[var(--bad)]',
                thickR && 'mb-1',
                thickC && 'mr-1',
              )}
            >
              {val || ''}
            </button>
          );
        })}
      </div>
      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {Array.from({ length: size }, (_, i) => i + 1).map(n => (
          <button key={n} onClick={() => enterNum(n)} className="bento bento-tile h-10 min-w-9 flex-1 text-[13px] font-bold">{n}</button>
        ))}
        <button onClick={() => enterNum(0)} className="bento h-10 px-3 text-[11px] font-semibold text-[var(--muted)]">Erase</button>
      </div>
    </div>
  );
}

/* ── 12. Simon Echo (Audio + Light Sequence) ─────────────────────────────── */
const SIMON_PADS = [
  { label: 'Violet', color: '#8b5cf6', freq: 261.63 },
  { label: 'Cyan', color: '#22d3ee', freq: 329.63 },
  { label: 'Amber', color: '#f59e0b', freq: 392.0 },
  { label: 'Mint', color: '#34d399', freq: 523.25 },
];

let boardAudioCtx: AudioContext | null = null;
function playTone(freq: number) {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    if (!boardAudioCtx || boardAudioCtx.state === 'closed') boardAudioCtx = new AudioCtx();
    if (boardAudioCtx.state === 'suspended') void boardAudioCtx.resume().catch(() => undefined);
    const osc = boardAudioCtx.createOscillator();
    const gain = boardAudioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.14, boardAudioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, boardAudioCtx.currentTime + 0.22);
    osc.connect(gain); gain.connect(boardAudioCtx.destination);
    osc.start(); osc.stop(boardAudioCtx.currentTime + 0.23);
  } catch { /* silent fallback */ }
}

function SimonEchoGame({ onBest, best }: { onBest: (n: number) => void; best: number }) {
  const [seq, setSeq] = useState<number[]>([]);
  const [step, setStep] = useState(0);
  const [lit, setLit] = useState<number | null>(null);
  const [phase, setPhase] = useState<'idle' | 'show' | 'turn' | 'over'>('idle');
  const timersRef = useRef<number[]>([]);
  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  }, []);
  useEffect(() => clearTimers, [clearTimers]);

  const playSeq = (nextSeq: number[]) => {
    clearTimers();
    setPhase('show');
    setStep(0);
    nextSeq.forEach((pad, idx) => {
      timersRef.current.push(window.setTimeout(() => { setLit(pad); playTone(SIMON_PADS[pad].freq); }, idx * 420 + 180));
      timersRef.current.push(window.setTimeout(() => { setLit(null); if (idx === nextSeq.length - 1) setPhase('turn'); }, idx * 420 + 420));
    });
  };

  const start = () => {
    clearTimers();
    const first = [Math.floor(Math.random() * 4)];
    setSeq(first);
    playSeq(first);
  };

  const press = (pad: number) => {
    if (phase !== 'turn') return;
    setLit(pad);
    playTone(SIMON_PADS[pad].freq);
    timersRef.current.push(window.setTimeout(() => setLit(null), 180));
    if (seq[step] !== pad) {
      clearTimers();
      setPhase('over');
      onBest(Math.max(0, seq.length - 1));
      haptic(40);
      return;
    }
    const nextStep = step + 1;
    if (nextStep >= seq.length) {
      const score = seq.length;
      onBest(score);
      if (score % 3 === 0) addXp(10, 'Simon Echo');
      const nextSeq = [...seq, Math.floor(Math.random() * 4)];
      setSeq(nextSeq);
      timersRef.current.push(window.setTimeout(() => playSeq(nextSeq), 450));
    } else {
      setStep(nextStep);
    }
  };

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <Chip tone={phase === 'over' ? 'bad' : 'accent'}>
          {phase === 'idle' ? 'Press Start to watch pattern' : phase === 'show' ? 'Watch sequence…' : phase === 'turn' ? `Repeat (${step + 1}/${seq.length})` : `Game over · streak ${Math.max(0, seq.length - 1)}`}
        </Chip>
        <Chip><Sparkles size={11} className="mr-1 inline" />best {best}</Chip>
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        {SIMON_PADS.map((p, idx) => (
          <button
            key={p.label}
            onClick={() => press(idx)}
            disabled={phase !== 'turn'}
            aria-label={`${p.label} pad`}
            className="bento grid h-28 place-items-center text-[13px] font-bold transition-transform active:scale-95"
            style={{
              background: lit === idx ? p.color : `color-mix(in srgb, ${p.color} 22%, transparent)`,
              borderColor: lit === idx ? '#fff' : p.color,
              color: lit === idx ? '#07090e' : '#fff',
            }}
          >
            {p.label}
          </button>
        ))}
      </div>
      <Btn variant="grad" className="mt-3 w-full" onClick={start} disabled={phase === 'show'}>
        <Play size={13} /> {phase === 'idle' ? 'Start game' : 'Restart'}
      </Btn>
    </div>
  );
}

/* ── Block Smash (8×8 polyomino puzzle) ─────────────────────────────────── */
function BlockSmashGame({ onBest, best }: { onBest: (score: number) => void; best: number }) {
  const [grid, setGrid] = useState<BlockGrid>(emptyBlockGrid);
  const [tray, setTray] = useState<(BlockShape | null)[]>(() => drawSmartTray(emptyBlockGrid()));
  const [pickedIdx, setPickedIdx] = useState<number>(0);
  const [hoverCell, setHoverCell] = useState<[number, number] | null>(null);
  const [drag, setDrag] = useState<{ idx: number; shape: BlockShape; x: number; y: number; liftY: number; startX: number; startY: number; moved: boolean } | null>(null);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [rotCharges, setRotCharges] = useState(3);
  const [swapCharges, setSwapCharges] = useState(1);
  const [over, setOver] = useState(false);
  const [burst, setBurst] = useState<{ text: string; color: string; rows: number[]; cols: number[] } | null>(null);
  const neonGlow = getSettings().experimental?.arcadeNeonGlow !== false;
  const boardRef = useRef<HTMLDivElement>(null);

  const activeIdx = drag ? drag.idx : pickedIdx;
  const selectedShape = activeIdx >= 0 ? tray[activeIdx] : null;
  const preview = useMemo(() => {
    if (!selectedShape || !hoverCell) return null;
    return getClearPreview(grid, selectedShape, hoverCell[0], hoverCell[1]);
  }, [grid, selectedShape, hoverCell]);

  const computeDropCell = useCallback((clientX: number, clientY: number, liftY: number, shape: BlockShape): [number, number] | null => {
    const el = boardRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const effX = clientX;
    const effY = clientY - liftY;
    if (effX < rect.left - 18 || effX > rect.right + 18 || effY < rect.top - 18 || effY > rect.bottom + 18) return null;
    const maxR = Math.max(...shape.cells.map(c => c[0]));
    const maxC = Math.max(...shape.cells.map(c => c[1]));
    const cellW = rect.width / BS_SIZE;
    const cellH = rect.height / BS_SIZE;
    // Align dragged piece's center cleanly onto board cells so pickup feels natural
    const topLeftX = effX - ((maxC + 1) * cellW) / 2 + cellW * 0.5;
    const topLeftY = effY - ((maxR + 1) * cellH) / 2 + cellH * 0.5;
    const col = Math.round((topLeftX - rect.left) / cellW);
    const row = Math.round((topLeftY - rect.top) / cellH);
    return [row, col];
  }, []);

  const reset = () => {
    const empty = emptyBlockGrid();
    setGrid(empty);
    setTray(drawSmartTray(empty));
    setPickedIdx(0);
    setHoverCell(null);
    setDrag(null);
    setScore(0);
    setCombo(0);
    setRotCharges(3);
    setSwapCharges(1);
    setOver(false);
    setBurst(null);
  };

  const placeAt = useCallback((row: number, col: number, slotIdx = activeIdx) => {
    const shape = slotIdx >= 0 ? tray[slotIdx] : null;
    if (over || !shape) return false;
    const res = placeBlockOnGrid(grid, shape, row, col, combo);
    if (!res) { haptic(25); return false; }
    haptic(res.clearedLines > 0 ? 18 : 8);
    if (res.clearedLines > 0) {
      playTone(460 + res.nextCombo * 80);
      setBurst({
        text: `+${res.points}!${res.nextCombo > 1 ? ` ${res.nextCombo}× COMBO` : ' SMASH!'}`,
        color: shape.color,
        rows: res.clearedRows,
        cols: res.clearedCols,
      });
      window.setTimeout(() => setBurst(null), 550);
    } else {
      playTone(300);
    }
    const nextScore = score + res.points;
    setGrid(res.nextGrid);
    setScore(nextScore);
    setCombo(res.nextCombo);
    if (nextScore > best) onBest(nextScore);
    if (res.clearedLines > 1) {
      addXp(res.clearedLines * 3, 'Block Smash combo');
      setRotCharges(c => Math.min(5, c + 1));
    }

    const nextTray = tray.map((s, i) => (i === slotIdx ? null : s));
    const refill = nextTray.every(s => s === null) ? drawSmartTray(res.nextGrid) : nextTray;
    setTray(refill);
    const firstAvail = refill.findIndex(s => s !== null);
    setPickedIdx(firstAvail);
    setHoverCell(null);
    if (!anyMoveLeft(res.nextGrid, refill)) {
      setOver(true);
      if (nextScore >= 80) addXp(10, 'Block Smash');
    }
    return true;
  }, [activeIdx, best, combo, grid, onBest, over, score, tray]);

  const dragRef = useRef(drag);
  dragRef.current = drag;
  const computeDropRef = useRef(computeDropCell);
  computeDropRef.current = computeDropCell;
  const placeAtRef = useRef(placeAt);
  placeAtRef.current = placeAt;
  const draggingNow = Boolean(drag);

  useEffect(() => {
    if (!draggingNow) return;
    const onMove = (e: PointerEvent) => {
      const curDrag = dragRef.current;
      if (!curDrag) return;
      const moved = curDrag.moved || Math.hypot(e.clientX - curDrag.startX, e.clientY - curDrag.startY) > 7;
      const cell = computeDropRef.current(e.clientX, e.clientY, curDrag.liftY, curDrag.shape);
      setHoverCell(cell);
      setDrag(cur => cur ? { ...cur, x: e.clientX, y: e.clientY, moved } : null);
    };
    const onUp = (e: PointerEvent) => {
      const curDrag = dragRef.current;
      if (curDrag) {
        const cell = computeDropRef.current(e.clientX, e.clientY, curDrag.liftY, curDrag.shape);
        if (curDrag.moved && cell) {
          placeAtRef.current(cell[0], cell[1], curDrag.idx);
        } else {
          setPickedIdx(curDrag.idx);
        }
      }
      setDrag(null);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    window.addEventListener('pointercancel', onUp, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [draggingNow]);

  const rotateSelected = () => {
    if (over || rotCharges <= 0 || pickedIdx < 0 || !tray[pickedIdx]) return;
    const rotated = rotateBlockShape(tray[pickedIdx]!);
    const nextTray = tray.map((s, i) => (i === pickedIdx ? rotated : s));
    setTray(nextTray);
    setRotCharges(c => c - 1);
    haptic(8);
  };
  const refreshTray = () => {
    if (over || swapCharges <= 0) return;
    const nextTray = drawSmartTray(grid);
    setTray(nextTray);
    setPickedIdx(0);
    setSwapCharges(c => c - 1);
    haptic(10);
  };

  return (
    <div className="relative">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5">
        <Chip tone={over ? 'bad' : 'accent'}>Score {score}{combo > 1 ? ` · ${combo}× Combo` : ''}</Chip>
        <Chip><Sparkles size={11} className="mr-1 inline" />best {Math.max(best, score)}</Chip>
        <div className="flex gap-1">
          <Btn small variant="soft" disabled={over || rotCharges <= 0 || !selectedShape} onClick={rotateSelected} ariaLabel="Rotate selected shape 90 degrees">
            ↻ {rotCharges}
          </Btn>
          <Btn small variant="soft" disabled={over || swapCharges <= 0} onClick={refreshTray} ariaLabel="Deal fresh tray">
            <Shuffle size={11} /> {swapCharges}
          </Btn>
          <Btn small onClick={reset} ariaLabel="New"><RotateCcw size={12} /> New</Btn>
        </div>
      </div>
      {burst && (
        <div className="pointer-events-none fixed left-1/2 top-24 z-40 -translate-x-1/2 rounded-full border border-white/25 px-3.5 py-1 text-[12px] font-black text-white shadow-lg anim-pop" style={{ background: burst.color }}>
          {burst.text}
        </div>
      )}
      <div
        ref={boardRef}
        className={cn(
          'mx-auto grid w-full max-w-[330px] touch-none select-none gap-1 rounded-2xl border border-white/15 bg-black/45 p-2 shadow-xl',
          neonGlow && 'shadow-[0_0_26px_rgba(34,211,238,0.16)]',
        )}
        style={{ gridTemplateColumns: `repeat(${BS_SIZE}, minmax(0, 1fr))` }}
        onMouseLeave={() => { if (!drag) setHoverCell(null); }}
        aria-label="Block Smash board"
      >
        {grid.map((line, r) => line.map((cell, c) => {
          const isPrev = Boolean(preview?.cells.has(`${r}:${c}`));
          const previewValid = Boolean(preview?.valid);
          const willSmash = previewValid && (preview?.clearRows.has(r) || preview?.clearCols.has(c));
          const justSmashed = Boolean(burst && (burst.rows.includes(r) || burst.cols.includes(c)));
          return (
            <button
              key={`${r}-${c}`}
              type="button"
              onMouseEnter={() => { if (!drag) setHoverCell([r, c]); }}
              onClick={() => placeAt(r, c)}
              aria-label={`Board cell row ${r + 1} col ${c + 1}`}
              className={cn(
                'aspect-square w-full rounded-md border transition-all duration-100 active:scale-95',
                justSmashed && 'anim-pop',
              )}
              style={{
                background: justSmashed
                  ? '#fde047'
                  : cell
                    ? (willSmash ? `color-mix(in srgb, ${cell} 70%, #facc15)` : cell)
                    : isPrev
                      ? (previewValid ? `${selectedShape?.color ?? 'var(--accent-2)'}88` : 'color-mix(in srgb, var(--bad) 48%, transparent)')
                      : willSmash
                        ? 'rgba(250,204,21,0.18)'
                        : 'rgba(255,255,255,0.045)',
                borderColor: willSmash
                  ? '#fde047'
                  : cell
                    ? 'rgba(255,255,255,0.34)'
                    : isPrev
                      ? (previewValid ? '#ffffff' : 'var(--bad)')
                      : 'rgba(255,255,255,0.07)',
                boxShadow: cell || (isPrev && previewValid)
                  ? `inset 0 2px 4px rgba(255,255,255,0.32), 0 2px 8px ${(selectedShape?.color ?? cell ?? '#22d3ee')}55`
                  : undefined,
              }}
            />
          );
        }))}
      </div>

      <p className="mt-2.5 text-center text-[9.5px] text-[var(--muted)]">
        Drag &amp; drop any block onto the 8×8 board (or tap shape + tap target cell). Full rows or columns smash!
      </p>
      <div className="mt-2 grid grid-cols-3 gap-2">
        {tray.map((shape, idx) => {
          const isBeingDragged = drag?.idx === idx && drag.moved;
          return (
            <button
              key={idx}
              type="button"
              disabled={!shape || over}
              onPointerDown={e => {
                if (!shape || over) return;
                const isTouch = e.pointerType === 'touch' || e.pointerType === 'pen';
                const liftY = isTouch ? 44 : 8;
                setPickedIdx(idx);
                setDrag({ idx, shape, x: e.clientX, y: e.clientY, liftY, startX: e.clientX, startY: e.clientY, moved: false });
              }}
              onClick={() => { if (shape && !over) setPickedIdx(idx); }}
              aria-label={shape ? `Select ${shape.label} block` : 'Empty slot'}
              className={cn(
                'bento flex min-h-[78px] touch-none select-none flex-col items-center justify-center gap-1 p-2 transition',
                pickedIdx === idx && shape ? 'border-[var(--accent)] ring-2 ring-[var(--accent)]/50' : '',
                !shape || isBeingDragged ? 'opacity-25' : '',
              )}
            >
              {shape ? (
                <>
                  <div className="grid gap-0.5" style={{ gridTemplateColumns: `repeat(${Math.max(...shape.cells.map(x => x[1])) + 1}, 12px)` }}>
                    {Array.from({ length: Math.max(...shape.cells.map(x => x[0])) + 1 }).map((_, sr) =>
                      Array.from({ length: Math.max(...shape.cells.map(x => x[1])) + 1 }).map((__, sc) => {
                        const filled = shape.cells.some(([rr, cc]) => rr === sr && cc === sc);
                        return (
                          <span
                            key={`${sr}-${sc}`}
                            className="h-3 w-3 rounded-[3px]"
                            style={{
                              background: filled ? shape.color : 'transparent',
                              boxShadow: filled ? 'inset 0 1px 2px rgba(255,255,255,0.35)' : undefined,
                            }}
                          />
                        );
                      }),
                    )}
                  </div>
                  <span className="text-[8.5px] font-bold text-[var(--muted)]">{shape.label}</span>
                </>
              ) : (
                <span className="text-[9px] text-[var(--muted)]">Used</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Floating dragged piece overlay (follows finger/cursor cleanly) */}
      {drag && drag.moved && (
        <div
          className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-1/2 scale-110"
          style={{ left: drag.x, top: drag.y - drag.liftY }}
          aria-hidden="true"
        >
          <div className="grid gap-1 rounded-xl p-1" style={{ gridTemplateColumns: `repeat(${Math.max(...drag.shape.cells.map(x => x[1])) + 1}, 28px)` }}>
            {Array.from({ length: Math.max(...drag.shape.cells.map(x => x[0])) + 1 }).map((_, sr) =>
              Array.from({ length: Math.max(...drag.shape.cells.map(x => x[1])) + 1 }).map((__, sc) => {
                const filled = drag.shape.cells.some(([rr, cc]) => rr === sr && cc === sc);
                return (
                  <span
                    key={`${sr}-${sc}`}
                    className="h-7 w-7 rounded-md"
                    style={{
                      background: filled ? drag.shape.color : 'transparent',
                      border: filled ? '1px solid rgba(255,255,255,0.45)' : 'none',
                      boxShadow: filled ? `inset 0 2px 4px rgba(255,255,255,0.38), 0 6px 14px ${drag.shape.color}66` : undefined,
                    }}
                  />
                );
              }),
            )}
          </div>
        </div>
      )}

      {over && (
        <div className="bento-hero anim-pop mt-3 p-4 text-center">
          <p className="text-[16px] font-bold text-[var(--bad)]">No moves remaining!</p>
          <p className="mt-1 text-[11px] text-[var(--muted)]">Final score: <b>{score}</b> · Personal best: <b>{Math.max(best, score)}</b></p>
          <Btn variant="grad" small className="mt-2.5" onClick={reset}><RotateCcw size={12} /> Play again</Btn>
        </div>
      )}
    </div>
  );
}
