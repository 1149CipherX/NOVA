import {
  ArrowLeft, Crown, Dices, Flame, Gift, Menu, MessageCircle, Play, RefreshCw,
  RotateCcw, ShoppingBag, Smile, Trophy, Users, Volume2, VolumeX, Zap,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  activeMoverIndex, applyTokenMove, ARROW_START_CELLS, BASE_SLOTS, goalTargetForMode, HOME_COL,
  legalTokenMoves, LOOP, LUDO_COLORS, newLudo, pickBotMove, playerFinishedCount, rollDice,
  STAR_CELLS, tokenCoord, triggerReroll, type LudoBotLevel, type LudoMode, type LudoPlayer, type LudoState,
} from '@/lib/ludo';
import { getSettings } from '@/lib/storage';
import { addXp } from '@/lib/xp';
import { dayKey, haptic, playChime, toast } from '@/lib/utils';
import { Btn, Chip, Modal, ModuleShell, Section, useLocalState, type ModuleProps } from '@/components/ui';
import { cn } from '@/utils/cn';

type BoardThemeId = 'royal' | 'classic' | 'emerald' | 'midnight';
type DiceSkinId = 'ivory' | 'gold' | 'cyber' | 'ruby';
type PawnSkinId = 'classic' | 'crown' | 'star' | 'shield';

interface LudoProfile {
  gems: number;
  boardTheme: BoardThemeId;
  diceSkin: DiceSkinId;
  pawnSkin: PawnSkinId;
  unlockedBoards: BoardThemeId[];
  unlockedDice: DiceSkinId[];
  unlockedPawns: PawnSkinId[];
  lastDailyClaim: string;
  myName: string;
  myAvatar: string;
  soundOn: boolean;
}

const DEFAULT_PROFILE: LudoProfile = {
  gems: 500,
  boardTheme: 'royal',
  diceSkin: 'ivory',
  pawnSkin: 'classic',
  unlockedBoards: ['royal', 'classic'],
  unlockedDice: ['ivory'],
  unlockedPawns: ['classic'],
  lastDailyClaim: '',
  myName: 'You',
  myAvatar: '😎',
  soundOn: true,
};

const BOARD_THEMES: Record<BoardThemeId, { name: string; price: number; arenaBg: string; trackBg: string; trackBorder: string; yardDark: string }> = {
  royal: { name: 'Ludo Star Plum', price: 0, arenaBg: 'radial-gradient(circle at 50% 35%, #3a2347, #1c1224)', trackBg: '#f8fafc', trackBorder: 'rgba(15,23,42,.22)', yardDark: '#261b2f' },
  classic: { name: 'Heritage Cream', price: 0, arenaBg: 'radial-gradient(circle at 50% 35%, #3d2c1e, #1d140e)', trackBg: '#fffdf7', trackBorder: 'rgba(69,26,3,.24)', yardDark: '#291d12' },
  emerald: { name: 'Emerald Royale', price: 200, arenaBg: 'radial-gradient(circle at 50% 35%, #0d3b2e, #061b15)', trackBg: '#f1faf6', trackBorder: 'rgba(6,78,59,.24)', yardDark: '#0a2920' },
  midnight: { name: 'Midnight Velvet', price: 300, arenaBg: 'radial-gradient(circle at 50% 35%, #172554, #090e24)', trackBg: '#f0f7ff', trackBorder: 'rgba(30,58,138,.24)', yardDark: '#0e1736' },
};

const DICE_SKINS: Record<DiceSkinId, { name: string; price: number; bg: string; fg: string; border: string; crown?: boolean }> = {
  ivory: { name: 'Ivory Crown', price: 0, bg: 'linear-gradient(145deg, #f8fafc, #cbd5e1)', fg: '#1e293b', border: '#94a3b8', crown: true },
  gold: { name: 'Royal Gold', price: 250, bg: 'linear-gradient(145deg, #fef08a, #ca8a04)', fg: '#422006', border: '#fde047', crown: true },
  cyber: { name: 'Cyber Neon', price: 300, bg: 'linear-gradient(145deg, #06b6d4, #6366f1)', fg: '#ffffff', border: '#22d3ee' },
  ruby: { name: 'Ruby Ember', price: 350, bg: 'linear-gradient(145deg, #fb7185, #be123c)', fg: '#ffffff', border: '#fda4af', crown: true },
};

const PAWN_SKINS: Record<PawnSkinId, { name: string; price: number; symbol?: string }> = {
  classic: { name: 'Classic Ring', price: 0 },
  crown: { name: 'Royal Crown', price: 180, symbol: '♛' },
  star: { name: 'Star Crest', price: 220, symbol: '★' },
  shield: { name: 'Knight Shield', price: 260, symbol: '◆' },
};

const RANKS = [
  { minWins: 0, title: 'Novice', badge: '🎲', color: '#94a3b8' },
  { minWins: 3, title: 'Contender', badge: '⚡', color: '#38bdf8' },
  { minWins: 8, title: 'Striker', badge: '🔥', color: '#f59e0b' },
  { minWins: 18, title: 'Royal Master', badge: '👑', color: '#a855f7' },
  { minWins: 35, title: 'Ludo Legend', badge: '🏆', color: '#22c55e' },
];

const QUICK_EMOJIS = ['😎', '😂', '😮', '🔥', '👏', '😭', '💀', '👑'];
const QUICK_CHATS = ['Unlucky!', 'Nice roll!', 'Watch out!', 'Haha!', 'Close call!', 'Good game!'];
const TURN_SECONDS = 15;

let ludoSharedCtx: AudioContext | null = null;
function getLudoAudioCtx(): AudioContext | null {
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!ludoSharedCtx || ludoSharedCtx.state === 'closed') ludoSharedCtx = new Ctx();
  if (ludoSharedCtx.state === 'suspended') void ludoSharedCtx.resume().catch(() => undefined);
  return ludoSharedCtx;
}

function playLudoSfx(kind: 'roll' | 'hop' | 'capture' | 'home' | 'win', enabled: boolean) {
  if (!enabled) return;
  try {
    if (document.documentElement.getAttribute('data-battery-saver') === '1') return;
    if (kind === 'win' || kind === 'home') {
      playChime('win', true);
      return;
    }
    const ctx = getLudoAudioCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const now = ctx.currentTime;
    if (kind === 'roll') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(620, now + 0.08);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.11);
    } else if (kind === 'capture') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(120, now + 0.2);
      gain.gain.setValueAtTime(0.085, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.23);
      // Punchy impact thud on capture
      const thud = ctx.createOscillator();
      const tGain = ctx.createGain();
      thud.type = 'triangle';
      thud.frequency.setValueAtTime(190, now);
      thud.frequency.exponentialRampToValueAtTime(75, now + 0.14);
      tGain.gain.setValueAtTime(0.075, now);
      tGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      thud.connect(tGain); tGain.connect(ctx.destination);
      thud.start(now); thud.stop(now + 0.17);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(720, now);
      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.08);
    }
  } catch { /* WebAudio optional */ }
}

function DiceFace({ value, rolling, skinId, active, onClick, disabled }: {
  value: number | null; rolling: boolean; skinId: DiceSkinId; active: boolean; onClick?: () => void; disabled?: boolean;
}) {
  const skin = DICE_SKINS[skinId] ?? DICE_SKINS.ivory;
  const pipMap: Record<number, number[]> = {
    1: [4],
    2: [0, 8],
    3: [0, 4, 8],
    4: [0, 2, 6, 8],
    5: [0, 2, 4, 6, 8],
    6: [0, 2, 3, 5, 6, 8],
  };
  const pips = value ? (pipMap[value] ?? [4]) : [];
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label="Roll dice"
      className={cn(
        'relative grid h-12 w-12 shrink-0 place-items-center rounded-xl border-2 shadow-lg transition-all',
        active && !disabled ? 'ring-2 ring-[var(--warn)] hover:scale-105 active:scale-90' : 'opacity-80',
        rolling && 'animate-bounce',
      )}
      style={{ background: skin.bg, borderColor: active ? '#facc15' : skin.border, color: skin.fg }}
    >
      {value == null ? (
        <span className="text-[18px] font-black">{skin.crown ? '♛' : '?'}</span>
      ) : (
        <div className="grid h-8 w-8 grid-cols-3 grid-rows-3 place-items-center p-0.5">
          {[...Array(9)].map((_, i) => (
            <span
              key={i}
              className={cn('rounded-full', pips.includes(i) ? (value === 1 && skin.crown ? 'text-[11px] leading-none font-black' : 'h-1.5 w-1.5') : 'opacity-0')}
              style={{ background: value === 1 && skin.crown ? 'transparent' : skin.fg }}
            >
              {value === 1 && skin.crown && pips.includes(i) ? '♛' : ''}
            </span>
          ))}
        </div>
      )}
    </button>
  );
}

export function Ludo({ onBack }: ModuleProps) {
  const [game, setGame] = useState<LudoState | null>(null);
  const [mode, setMode] = useState<LudoMode>('classic');
  const [humans, setHumans] = useState(1);
  const [bots, setBots] = useState(3);
  const [myColor, setMyColor] = useState(3); // Blue bottom-left default like Ludo Star!
  const [botLevel, setBotLevel] = useLocalState<LudoBotLevel>('nova_ludo_level', 'normal');
  const [stats, setStats] = useLocalState('nova_ludo_stats', { games: 0, wins: 0 });
  const [rawProfile, setProfile] = useLocalState<LudoProfile>('nova_ludo_profile', DEFAULT_PROFILE);
  const profile: LudoProfile = useMemo(() => ({ ...DEFAULT_PROFILE, ...rawProfile }), [rawProfile]);

  const [shopOpen, setShopOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [picker, setPicker] = useState<'emoji' | 'chat' | null>(null);
  const [bubbles, setBubbles] = useState<Record<number, { text: string; at: number }>>({});
  const [rolling, setRolling] = useState(false);
  const [turnSec, setTurnSec] = useState(TURN_SECONDS);
  const [fastBots, setFastBots] = useState(false);
  const countedRef = useRef(false);

  const rank = useMemo(() => [...RANKS].reverse().find(r => stats.wins >= r.minWins) ?? RANKS[0], [stats.wins]);
  const todayStr = dayKey();
  const dailyAvailable = profile.lastDailyClaim !== todayStr;

  const popBubble = useCallback((color: number, text: string) => {
    const at = Date.now();
    setBubbles(b => ({ ...b, [color]: { text, at } }));
    window.setTimeout(() => {
      setBubbles(b => {
        if (b[color]?.at !== at) return b;
        const copy = { ...b };
        delete copy[color];
        return copy;
      });
    }, 2600);
  }, []);

  // Bot turn execution + speech reactions
  useEffect(() => {
    if (!game || game.phase === 'over') return;
    const cur = game.players[game.turn];
    if (!cur.isBot) return;
    const delay = fastBots ? 300 : 650;
    const t = window.setTimeout(() => {
      if (game.phase === 'roll') {
        playLudoSfx('roll', profile.soundOn);
        const rolled = rollDice(game);
        setGame(rolled);
        if (rolled.lastEvent === 'triple-six') popBubble(cur.color, 'Unlucky! 😭');
        else if (rolled.lastEvent === 'six') popBubble(cur.color, Math.random() > 0.5 ? 'Six! 🔥' : 'Lets go!');
        else if (rolled.lastEvent === 'no-move') popBubble(cur.color, 'Stuck…');
      } else {
        const mv = pickBotMove(game, botLevel);
        if (mv >= 0) {
          const moved = applyTokenMove(game, mv);
          setGame(moved);
          if (moved.lastEvent === 'capture') {
            haptic([35, 25, 45]);
            playLudoSfx('capture', profile.soundOn);
            popBubble(cur.color, 'Gotcha! 😂');
          } else if (moved.lastEvent === 'home') {
            haptic([16, 20, 24]);
            playLudoSfx('home', profile.soundOn);
            popBubble(cur.color, 'Home sweet home 👑');
          } else {
            playLudoSfx('hop', profile.soundOn);
          }
        }
      }
    }, delay);
    return () => window.clearTimeout(t);
  }, [game, botLevel, fastBots, popBubble, profile.soundOn]);

  const latestGameRef = useRef(game);
  latestGameRef.current = game;
  // Visual 15s turn timer for humans (no harsh forfeit, auto-plays cleanly if AFK)
  useEffect(() => {
    if (!game || game.phase === 'over') return;
    setTurnSec(TURN_SECONDS);
    const active = game.players[game.turn];
    if (active.isBot) return;
    const id = window.setInterval(() => {
      setTurnSec(s => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [game?.turn, game?.phase, game?.turnCount, game?.dice]);

  useEffect(() => {
    const g = latestGameRef.current;
    if (!g || g.phase === 'over' || g.players[g.turn].isBot || turnSec > 0) return;
    setTurnSec(TURN_SECONDS);
    if (g.phase === 'roll') {
      haptic([18, 24, 15]);
      playLudoSfx('roll', profile.soundOn);
      setGame(cur => (cur && cur.phase === 'roll' ? rollDice(cur) : cur));
    } else {
      const mv = pickBotMove(g, 'normal');
      if (mv >= 0) {
        const moved = applyTokenMove(g, mv);
        if (moved.lastEvent === 'capture') {
          haptic([35, 25, 45]);
          playLudoSfx('capture', profile.soundOn);
        } else if (moved.lastEvent === 'home') {
          playLudoSfx('home', profile.soundOn);
        } else {
          playLudoSfx('hop', profile.soundOn);
        }
        setGame(moved);
      }
    }
  }, [turnSec]);

  // Match completion XP, Coins & Confetti
  useEffect(() => {
    if (game?.phase === 'over' && !countedRef.current) {
      countedRef.current = true;
      const winIdx = game.winner!;
      const winPlayer = game.players[winIdx];
      const humanWon = game.mode === 'team'
        ? game.players.some(p => !p.isBot && p.team === game.winningTeam)
        : !winPlayer.isBot;
      const winPrize = game.mode === 'team' ? 250 : game.mode === 'master' ? 300 : game.mode === 'quick' ? 120 : 180;
      const captureBonus = game.players.filter(p => !p.isBot).reduce((sum, p) => sum + p.captures * 25, 0);
      const earnedGems = (humanWon ? winPrize : 30) + captureBonus;
      setStats(s => ({ games: s.games + 1, wins: s.wins + (humanWon ? 1 : 0) }));
      setProfile(p => ({ ...DEFAULT_PROFILE, ...p, gems: (p.gems ?? DEFAULT_PROFILE.gems) + earnedGems }));
      if (humanWon) {
        playLudoSfx('win', profile.soundOn);
        addXp(game.mode === 'master' ? 40 : 25, 'Ludo victory');
        window.dispatchEvent(new CustomEvent('nova:confetti'));
      }
    }
  }, [game, setStats, setProfile, profile.soundOn]);

  const start = () => {
    countedRef.current = false;
    setBubbles({});
    setPicker(null);
    const botTotal = mode === 'team' ? Math.max(0, 4 - humans) : Math.min(bots, 4 - humans);
    const total = mode === 'team' ? 4 : Math.max(2, humans + botTotal);
    const resolvedBots = Math.max(0, total - humans);
    const customName = profile.myName.trim() || getSettings().name || 'You';
    setGame(newLudo(humans, resolvedBots, { mode, myColor, playerName: customName, playerAvatar: profile.myAvatar }));
  };

  const handleHumanRoll = () => {
    if (!game || game.phase !== 'roll' || game.players[game.turn].isBot || rolling) return;
    setRolling(true);
    haptic([18, 24, 15]);
    playLudoSfx('roll', profile.soundOn);
    window.setTimeout(() => {
      setRolling(false);
      setGame(g => {
        if (!g || g.phase !== 'roll') return g;
        const next = rollDice(g);
        if (next.lastEvent === 'triple-six') popBubble(g.players[g.turn].color, 'Unlucky! 😭');
        return next;
      });
    }, 180);
  };

  const handleRerollBoost = () => {
    if (!game || game.phase !== 'move' || game.players[game.turn].isBot) return;
    if (profile.gems < 25) {
      toast('Need 25 Gems to re-roll dice');
      return;
    }
    setProfile(p => ({ ...DEFAULT_PROFILE, ...p, gems: p.gems - 25 }));
    haptic(12);
    playLudoSfx('roll', profile.soundOn);
    setGame(g => (g ? triggerReroll(g) : g));
  };

  const handleHumanToken = (t: number) => {
    if (!game || game.phase !== 'move' || game.players[game.turn].isBot) return;
    haptic(12);
    const next = applyTokenMove(game, t);
    setGame(next);
    if (next.lastEvent === 'capture') {
      haptic([35, 25, 45]);
      playLudoSfx('capture', profile.soundOn);
      popBubble(game.players[game.turn].color, 'Gotcha! 🔥');
    } else if (next.lastEvent === 'home') {
      haptic([16, 20, 24]);
      playLudoSfx('home', profile.soundOn);
      popBubble(game.players[game.turn].color, 'Home! 👑');
    } else {
      playLudoSfx('hop', profile.soundOn);
    }
  };

  const claimDailyGems = () => {
    if (!dailyAvailable) return;
    setProfile(p => ({ ...DEFAULT_PROFILE, ...p, gems: (p.gems ?? DEFAULT_PROFILE.gems) + 100, lastDailyClaim: todayStr }));
    playLudoSfx('home', profile.soundOn);
    toast('+100 Offline Gems claimed!');
  };

  const buyOrEquip = (kind: 'board' | 'dice' | 'pawn', id: string, price: number) => {
    if (kind === 'board') {
      const bId = id as BoardThemeId;
      if (profile.unlockedBoards.includes(bId)) {
        setProfile(p => ({ ...DEFAULT_PROFILE, ...p, boardTheme: bId }));
        return;
      }
      if (profile.gems < price) { toast(`Need ${price} Gems`); return; }
      setProfile(p => ({ ...DEFAULT_PROFILE, ...p, gems: p.gems - price, unlockedBoards: [...p.unlockedBoards, bId], boardTheme: bId }));
      playLudoSfx('home', profile.soundOn);
      toast(`Unlocked ${BOARD_THEMES[bId].name}!`);
    } else if (kind === 'dice') {
      const dId = id as DiceSkinId;
      if (profile.unlockedDice.includes(dId)) {
        setProfile(p => ({ ...DEFAULT_PROFILE, ...p, diceSkin: dId }));
        return;
      }
      if (profile.gems < price) { toast(`Need ${price} Gems`); return; }
      setProfile(p => ({ ...DEFAULT_PROFILE, ...p, gems: p.gems - price, unlockedDice: [...p.unlockedDice, dId], diceSkin: dId }));
      playLudoSfx('home', profile.soundOn);
      toast(`Unlocked ${DICE_SKINS[dId].name} dice!`);
    } else {
      const pId = id as PawnSkinId;
      if (profile.unlockedPawns.includes(pId)) {
        setProfile(p => ({ ...DEFAULT_PROFILE, ...p, pawnSkin: pId }));
        return;
      }
      if (profile.gems < price) { toast(`Need ${price} Gems`); return; }
      setProfile(p => ({ ...DEFAULT_PROFILE, ...p, gems: p.gems - price, unlockedPawns: [...p.unlockedPawns, pId], pawnSkin: pId }));
      playLudoSfx('home', profile.soundOn);
      toast(`Unlocked ${PAWN_SKINS[pId].name} pawns!`);
    }
  };

  const loopMap = useMemo(() => { const m = new Map<number, number>(); LOOP.forEach(([r, c], i) => m.set(r * 15 + c, i)); return m; }, []);
  const homeMap = useMemo(() => { const m = new Map<number, number>(); HOME_COL.forEach((cells, ci) => cells.forEach(([r, c]) => m.set(r * 15 + c, ci))); return m; }, []);

  // ── LOBBY SCREEN (Ludo Star Arena Lobby) ────────────────────────────────────
  if (!game) {
    return (
      <ModuleShell title="Ludo Star Arena" sub="Classic · Quick · Master · 2v2 Team Up · Offline Gems" onBack={onBack} icon={<Dices size={17} />}>
        {/* Player Rank & Gems Wallet Bar */}
        <div className="bento-hero mb-3 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="grad grid h-11 w-11 shrink-0 place-items-center rounded-2xl border-2 border-white/25 text-[22px] shadow-lg">
                {profile.myAvatar}
              </div>
              <div>
                <p className="text-[13.5px] font-bold">{profile.myName}</p>
                <p className="flex items-center gap-1 text-[10px] font-semibold" style={{ color: rank.color }}>
                  {rank.badge} {rank.title} · {stats.wins}W / {stats.games}G
                </p>
              </div>
            </div>
            <div className="flex flex-col items-end gap-1">
              <div className="inline-flex items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-300 tabular">
                💎 {profile.gems.toLocaleString()}
              </div>
              {dailyAvailable ? (
                <button type="button" onClick={claimDailyGems} className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2 py-0.5 text-[9px] font-bold text-amber-300 hover:bg-amber-400/30">
                  <Gift size={10} /> Claim +100 💎
                </button>
              ) : (
                <span className="text-[8.5px] text-[var(--muted)]">Daily 💎 claimed</span>
              )}
            </div>
          </div>
        </div>

        {/* 4 Game Modes */}
        <Section title="Select Game Mode">
          <div className="grid grid-cols-2 gap-2">
            {([
              { id: 'classic', title: 'Classic', sub: 'Full 4-token battle · 3-six rule', prize: '+180 💎', icon: Crown, accent: '#a855f7' },
              { id: 'quick', title: 'Quick Blitz', sub: '2 tokens start out · 2 home wins!', prize: '+120 💎', icon: Zap, accent: '#22d3ee' },
              { id: 'master', title: 'Master Capture', sub: 'Score 1 capture before home lane', prize: '+300 💎', icon: Flame, accent: '#f59e0b' },
              { id: 'team', title: 'Team Up 2v2', sub: 'Red+Yellow vs Green+Blue co-op', prize: '+250 💎', icon: Users, accent: '#22c55e' },
            ] as const).map(m => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setMode(m.id);
                  if (m.id === 'team') setBots(Math.max(1, 4 - humans));
                }}
                className={cn(
                  'bento bento-tile flex flex-col items-start gap-1.5 p-3 text-left transition',
                  mode === m.id && 'border-2',
                )}
                style={{ borderColor: mode === m.id ? m.accent : undefined, background: mode === m.id ? `color-mix(in srgb, ${m.accent} 13%, var(--surface))` : undefined }}
              >
                <div className="flex w-full items-center justify-between">
                  <span className="grid h-8 w-8 place-items-center rounded-xl text-white" style={{ background: m.accent }}>
                    <m.icon size={15} />
                  </span>
                  <span className="rounded-full bg-white/[.08] px-1.5 py-0.5 text-[8.5px] font-bold text-emerald-300">{m.prize}</span>
                </div>
                <span className="text-[12.5px] font-bold">{m.title}</span>
                <span className="text-[9px] leading-snug text-[var(--muted)]">{m.sub}</span>
              </button>
            ))}
          </div>
        </Section>

        {/* Match Setup */}
        <div className="bento mb-3 space-y-3 p-3.5">
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="micro mb-1 block">Humans ({humans})</label>
              <div className="flex gap-1">
                {[1, 2, 3, 4].map(n => (
                  <button key={n} type="button" onClick={() => { setHumans(n); if (mode === 'team') setBots(4 - n); else if (n + bots > 4 || bots < (n === 1 ? 1 : 0)) setBots(Math.max(n === 1 ? 1 : 0, Math.min(bots, 4 - n))); }}
                    className={cn('min-h-9 flex-1 rounded-lg border text-[12px] font-bold', humans === n ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}>
                    {n}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="micro mb-1 block">{mode === 'team' ? 'Partner/Rival Bots' : `Bots (${bots})`}</label>
              {mode === 'team' ? (
                <div className="grid min-h-9 place-items-center rounded-lg border border-white/10 bg-white/[.04] text-[11px] font-bold text-[var(--accent-2)]">
                  {4 - humans} AI Seat{4 - humans === 1 ? '' : 's'}
                </div>
              ) : (
                <div className="flex gap-1">
                  {[0, 1, 2, 3].filter(n => humans + n >= 2 && humans + n <= 4).map(n => (
                    <button key={n} type="button" onClick={() => setBots(n)}
                      className={cn('min-h-9 flex-1 rounded-lg border text-[12px] font-bold', bots === n ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}>
                      {n}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div>
            <label className="micro mb-1 block">Your Corner Color</label>
            <div className="grid grid-cols-4 gap-1.5">
              {LUDO_COLORS.map((c, idx) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => setMyColor(idx)}
                  className={cn('flex min-h-9 items-center justify-center gap-1 rounded-lg border text-[10.5px] font-bold', myColor === idx ? 'border-white text-white shadow' : 'border-white/10 text-[var(--muted)]')}
                  style={{ background: myColor === idx ? c.rich : 'rgba(255,255,255,.03)' }}
                >
                  <span className="h-2.5 w-2.5 rounded-full border border-white/70" style={{ background: c.hex }} />
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="micro mb-1 block">Bot Difficulty</label>
            <div className="grid grid-cols-3 gap-1.5">
              {([['easy', 'Casual'], ['normal', 'Smart'], ['pro', 'Grandmaster']] as const).map(([lvl, lbl]) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setBotLevel(lvl)}
                  aria-pressed={botLevel === lvl}
                  className={cn('min-h-9 rounded-lg border text-[11px] font-bold', botLevel === lvl ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-2">
            <Btn variant="grad" className="flex-1" onClick={start}><Play size={14} /> Play Match</Btn>
            <Btn variant="soft" onClick={() => setShopOpen(true)}><ShoppingBag size={14} /> Skins ({BOARD_THEMES[profile.boardTheme].name.split(' ')[0]})</Btn>
          </div>
        </div>

        <Section title="Pro Rules Included">
          <ul className="bento space-y-1 p-3 text-[10.5px] leading-relaxed text-[var(--muted)]">
            <li>• ★ Safe Stars &amp; Colored Entry Arrows shield tokens from captures</li>
            <li>• Double-stack <b>Jodi</b> pairs form an unbreakable block against enemy hits</li>
            <li>• Bonus turn on rolling <b>6</b>, scoring a capture, or reaching Home crown</li>
            <li>• Offline Gems buy Board Themes, Dice Skins, Pawn Crests &amp; in-match ↺ Re-rolls</li>
          </ul>
        </Section>

        {/* Skins & Dice Customization Modal */}
        <Modal open={shopOpen} onClose={() => setShopOpen(false)} title={`Arena Shop · 💎 ${profile.gems}`}>
          <div className="space-y-3">
            <div>
              <p className="micro mb-1.5">Your Name &amp; Avatar</p>
              <div className="flex gap-2">
                <input value={profile.myName} maxLength={16} onChange={e => setProfile(p => ({ ...DEFAULT_PROFILE, ...p, myName: e.target.value }))} className="field flex-1 text-[11.5px]" aria-label="Ludo display name" />
                <div className="flex gap-1">
                  {['😎', '🦁', '👑', '🦊', '🔥'].map(av => (
                    <button key={av} type="button" onClick={() => setProfile(p => ({ ...DEFAULT_PROFILE, ...p, myAvatar: av }))}
                      className={cn('grid h-9 w-9 place-items-center rounded-lg border text-[16px]', profile.myAvatar === av ? 'grad border-transparent' : 'border-white/10')}>
                      {av}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div>
              <p className="micro mb-1.5">Board Arena Themes</p>
              <div className="grid grid-cols-2 gap-1.5">
                {(Object.keys(BOARD_THEMES) as BoardThemeId[]).map(id => {
                  const t = BOARD_THEMES[id];
                  const owned = profile.unlockedBoards.includes(id);
                  const active = profile.boardTheme === id;
                  return (
                    <button key={id} type="button" onClick={() => buyOrEquip('board', id, t.price)}
                      className={cn('bento flex items-center justify-between p-2 text-left', active && 'border-[var(--accent-2)]')}>
                      <span className="flex items-center gap-1.5 text-[10.5px] font-bold">
                        <span className="h-4 w-4 rounded-full border border-white/25" style={{ background: t.arenaBg }} />
                        {t.name}
                      </span>
                      <Chip tone={active ? 'ok' : owned ? 'muted' : 'accent'}>{active ? 'On' : owned ? 'Equip' : `💎 ${t.price}`}</Chip>
                    </button>
                  );
                })}
              </div>
            </div>
            <div>
              <p className="micro mb-1.5">3D Dice Skins</p>
              <div className="grid grid-cols-2 gap-1.5">
                {(Object.keys(DICE_SKINS) as DiceSkinId[]).map(id => {
                  const d = DICE_SKINS[id];
                  const owned = profile.unlockedDice.includes(id);
                  const active = profile.diceSkin === id;
                  return (
                    <button key={id} type="button" onClick={() => buyOrEquip('dice', id, d.price)}
                      className={cn('bento flex items-center justify-between p-2 text-left', active && 'border-[var(--accent-2)]')}>
                      <span className="flex items-center gap-1.5 text-[10.5px] font-bold">
                        <span className="grid h-4 w-4 place-items-center rounded border text-[9px]" style={{ background: d.bg, color: d.fg, borderColor: d.border }}>⚅</span>
                        {d.name}
                      </span>
                      <Chip tone={active ? 'ok' : owned ? 'muted' : 'accent'}>{active ? 'On' : owned ? 'Equip' : `💎 ${d.price}`}</Chip>
                    </button>
                  );
                })}
              </div>
            </div>
            <div>
              <p className="micro mb-1.5">Pawn Token Styles</p>
              <div className="grid grid-cols-2 gap-1.5">
                {(Object.keys(PAWN_SKINS) as PawnSkinId[]).map(id => {
                  const s = PAWN_SKINS[id];
                  const owned = profile.unlockedPawns.includes(id);
                  const active = profile.pawnSkin === id;
                  return (
                    <button key={id} type="button" onClick={() => buyOrEquip('pawn', id, s.price)}
                      className={cn('bento flex items-center justify-between p-2 text-left', active && 'border-[var(--accent-2)]')}>
                      <span className="text-[10.5px] font-bold">{s.symbol ? `${s.symbol} ` : '● '}{s.name}</span>
                      <Chip tone={active ? 'ok' : owned ? 'muted' : 'accent'}>{active ? 'On' : owned ? 'Equip' : `💎 ${s.price}`}</Chip>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </Modal>
      </ModuleShell>
    );
  }

  // ── IN-GAME ARENA SCREEN (Ludo Star Corner Pod Layout) ──────────────────────
  const activeMover = activeMoverIndex(game);
  const legal = legalTokenMoves(game);
  const cur = game.players[game.turn];
  const theme = BOARD_THEMES[profile.boardTheme] ?? BOARD_THEMES.royal;
  const pawnSkin = PAWN_SKINS[profile.pawnSkin] ?? PAWN_SKINS.classic;
  const goalN = goalTargetForMode(game.mode);

  const playerAtCorner = (c: number) => game.players.findIndex(p => p.color === c);

  const renderPod = (cornerColor: number, align: 'left' | 'right', place: 'top' | 'bottom') => {
    const idx = playerAtCorner(cornerColor);
    if (idx < 0) return <div className="flex-1" />;
    const pl = game.players[idx];
    const isTurn = idx === game.turn && game.phase !== 'over';
    const clr = LUDO_COLORS[cornerColor];
    const bubble = bubbles[cornerColor];
    const doneCount = playerFinishedCount(pl);
    const pct = Math.round((turnSec / TURN_SECONDS) * 100);
    return (
      <div className={cn('relative flex flex-1 items-center gap-1.5', align === 'right' ? 'flex-row-reverse text-right' : 'flex-row text-left')}>
        {bubble && (
          <div className={cn(
            'anim-pop absolute z-30 max-w-[130px] rounded-xl bg-white px-2.5 py-1 text-[10.5px] font-bold text-slate-900 shadow-xl',
            place === 'top' ? '-bottom-7' : '-top-8',
            align === 'right' ? 'right-1' : 'left-1',
          )}>
            {bubble.text}
          </div>
        )}
        <div className="relative shrink-0">
          <div
            className={cn('grid h-10 w-10 place-items-center rounded-full border-2 text-[17px] shadow-md transition', isTurn && 'scale-105 ring-2 ring-amber-300')}
            style={{ background: clr.base, borderColor: isTurn ? '#fde047' : clr.hex }}
          >
            {pl.avatar}
          </div>
          {isTurn && !pl.isBot && (
            <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 rounded-full bg-black/85 px-1 text-[7.5px] font-bold text-amber-300 tabular">
              {turnSec}s
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[10.5px] font-bold text-white">
            {pl.name}{game.mode === 'team' ? ` · T${pl.team + 1}` : ''}
          </p>
          <div className={cn('mt-0.5 flex items-center gap-0.5', align === 'right' && 'justify-end')}>
            {[...Array(goalN)].map((_, di) => (
              <span key={di} className="h-2 w-2 rounded-full border border-white/40" style={{ background: di < doneCount ? clr.hex : 'rgba(255,255,255,.12)' }} />
            ))}
            {game.mode === 'master' && (
              <span className="ml-1 text-[8px] font-bold" style={{ color: pl.capturedAny ? '#4ade80' : '#fca5a5' }}>
                {pl.capturedAny ? '🔓' : '🔒'}
              </span>
            )}
          </div>
          {isTurn && (
            <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-white/15">
              <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pl.isBot ? 100 : pct}%`, background: clr.hex }} />
            </div>
          )}
        </div>
        {/* Interactive Dice placed right next to the active player's profile pod */}
        {isTurn && (
          <DiceFace
            value={game.dice}
            rolling={!pl.isBot && rolling}
            skinId={profile.diceSkin}
            active={game.phase === 'roll' && !pl.isBot}
            disabled={game.phase !== 'roll' || pl.isBot}
            onClick={!pl.isBot ? handleHumanRoll : undefined}
          />
        )}
      </div>
    );
  };

  // Precompute token positions + stack cluster offset
  const tokenPositions: { p: number; pl: LudoPlayer; t: number; r: number; c: number }[] = [];
  game.players.forEach((pl, pi) =>
    pl.tokens.forEach((_, ti) => {
      const [r, c] = tokenCoord(pl, ti);
      tokenPositions.push({ p: pi, pl, t: ti, r, c });
    }),
  );

  return (
    <div data-no-swipe="true" className="mx-auto min-h-dvh w-full max-w-[430px] pb-[max(1.5rem,env(safe-area-inset-bottom))]" style={{ background: theme.arenaBg }}>
      {/* Top Arena HUD */}
      <div className="flex items-center justify-between gap-2 px-3 pb-2 pt-2.5">
        <div className="flex items-center gap-1.5">
          <button type="button" onClick={() => setMenuOpen(true)} aria-label="Game menu" className="grid h-9 w-9 place-items-center rounded-lg border border-white/15 bg-black/30 text-white">
            <Menu size={16} />
          </button>
          <button type="button" onClick={() => setProfile(p => ({ ...DEFAULT_PROFILE, ...p, soundOn: !profile.soundOn }))} aria-label="Toggle Ludo sound" className="grid h-9 w-9 place-items-center rounded-lg border border-white/15 bg-black/30 text-white">
            {profile.soundOn ? <Volume2 size={15} /> : <VolumeX size={15} />}
          </button>
          <span className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-black/30 px-2 py-1 text-[9.5px] font-bold uppercase tracking-wider text-amber-300">
            <Trophy size={11} /> {game.mode}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setFastBots(f => !f)}
            className={cn('rounded-lg border px-2 py-1 text-[9px] font-bold', fastBots ? 'border-cyan-400/50 bg-cyan-500/20 text-cyan-200' : 'border-white/15 bg-black/30 text-white/75')}
          >
            {fastBots ? '⚡ 2× Speed' : '1× Speed'}
          </button>
          <div className="inline-flex items-center gap-1 rounded-full border border-emerald-400/40 bg-black/40 px-2.5 py-1 text-[10.5px] font-bold text-emerald-300 tabular">
            💎 {profile.gems.toLocaleString()}
          </div>
        </div>
      </div>

      {/* Top Opponents Pods (Red TL & Green TR) */}
      <div className="mb-2 flex items-center justify-between gap-3 px-3">
        {renderPod(0, 'left', 'top')}
        {renderPod(1, 'right', 'top')}
      </div>

      {/* Authentic 15x15 Ludo Star Board */}
      <div className="relative mx-auto aspect-square w-[calc(100%-1rem)] overflow-hidden rounded-2xl border-2 border-white/15 shadow-2xl" style={{ background: theme.trackBg }}>
        <div className="grid h-full w-full" style={{ gridTemplateColumns: 'repeat(15,1fr)', gridTemplateRows: 'repeat(15,1fr)' }}>
          {[...Array(225)].map((_, i) => {
            const r = Math.floor(i / 15), c = i % 15;
            const quad = r < 6 && c < 6 ? 0 : r < 6 && c > 8 ? 1 : r > 8 && c > 8 ? 2 : r > 8 && c < 6 ? 3 : -1;
            if (quad >= 0) {
              // Colored yards rendered cleanly via overlay pads below; base background color here
              return <div key={i} style={{ background: LUDO_COLORS[quad].rich }} />;
            }
            if (r >= 6 && r <= 8 && c >= 6 && c <= 8) {
              return <div key={i} />;
            }
            const li = loopMap.get(i);
            const hi = homeMap.get(i);
            let bg = theme.trackBg;
            let glyph: string | null = null;
            let glyphColor = 'rgba(15,23,42,.38)';

            if (li !== undefined) {
              const startOwner = ARROW_START_CELLS.get(li);
              if (startOwner !== undefined) {
                bg = LUDO_COLORS[startOwner].rich;
                glyph = '★';
                glyphColor = 'rgba(255,255,255,.9)';
              } else if (STAR_CELLS.has(li)) {
                bg = 'rgba(148,163,184,0.22)';
                glyph = '★';
                glyphColor = 'rgba(51,65,85,.7)';
              }
            }
            if (hi !== undefined) {
              bg = LUDO_COLORS[hi].rich;
            }
            return (
              <div
                key={i}
                className="relative grid place-items-center text-[10px] font-bold"
                style={{ background: bg, color: glyphColor, boxShadow: `inset 0 0 0 0.6px ${theme.trackBorder}` }}
              >
                {glyph}
              </div>
            );
          })}
        </div>

        {/* 4 Clean Rounded Inner Yards + 4 Circular Recessed Token Pads */}
        {[0, 1, 2, 3].map(quad => {
          const leftPct = quad === 0 || quad === 3 ? '3.4%' : '63.4%';
          const topPct = quad === 0 || quad === 1 ? '3.4%' : '63.4%';
          return (
            <div
              key={quad}
              className="pointer-events-none absolute rounded-xl border border-white/25 shadow-inner"
              style={{ left: leftPct, top: topPct, width: '33.2%', height: '33.2%', background: theme.yardDark }}
            />
          );
        })}
        {BASE_SLOTS.map((slots, quad) =>
          slots.map(([br, bc], ti) => (
            <div
              key={`${quad}-${ti}`}
              className="pointer-events-none absolute rounded-full border-2 shadow-inner"
              style={{
                left: `${((bc + 0.5) / 15) * 100}%`,
                top: `${((br + 0.5) / 15) * 100}%`,
                width: '7%',
                height: '7%',
                transform: 'translate(-50%,-50%)',
                background: 'rgba(255,255,255,.07)',
                borderColor: LUDO_COLORS[quad].hex,
              }}
            />
          )),
        )}

        {/* True 4-Triangle SVG Home Finish Center (6..9, 6..9) */}
        <svg viewBox="0 0 100 100" className="pointer-events-none absolute" style={{ left: '40%', top: '40%', width: '20%', height: '20%' }}>
          <polygon points="0,0 50,50 0,100" fill={LUDO_COLORS[0].rich} stroke="rgba(255,255,255,.3)" strokeWidth="1.5" />
          <polygon points="0,0 100,0 50,50" fill={LUDO_COLORS[1].rich} stroke="rgba(255,255,255,.3)" strokeWidth="1.5" />
          <polygon points="100,0 100,100 50,50" fill={LUDO_COLORS[2].rich} stroke="rgba(255,255,255,.3)" strokeWidth="1.5" />
          <polygon points="0,100 100,100 50,50" fill={LUDO_COLORS[3].rich} stroke="rgba(255,255,255,.3)" strokeWidth="1.5" />
          <circle cx="50" cy="50" r="13" fill="#0f172a" stroke="rgba(255,255,255,.4)" strokeWidth="1.5" />
          <text x="50" y="54" textAnchor="middle" fontSize="12" fill="#fde047">👑</text>
        </svg>

        {/* Double-Ring Gotis (Tokens) */}
        {tokenPositions.map(({ p, pl, t, r, c }) => {
          const isLegal = p === activeMover && legal.includes(t) && !cur.isBot && game.phase === 'move';
          const sharing = tokenPositions.filter(x => Math.abs(x.r - r) < 0.25 && Math.abs(x.c - c) < 0.25);
          const order = sharing.findIndex(x => x.p === p && x.t === t);
          const offX = sharing.length > 1 ? ((order % 2) - 0.5) * 1.9 : 0;
          const offY = sharing.length > 2 ? (Math.floor(order / 2) - 0.5) * 1.9 : 0;
          const isMoved = game.lastMoved?.p === p && game.lastMoved?.t === t;
          const sizePct = sharing.length > 1 && pl.tokens[t] >= 0 ? '4.8%' : '5.9%';
          return (
            <button
              key={`${p}-${t}`}
              type="button"
              onClick={() => isLegal && handleHumanToken(t)}
              aria-label={`${LUDO_COLORS[pl.color].name} token ${t + 1}${isLegal ? ', tap to move' : ''}`}
              className={cn(
                'absolute z-10 grid place-items-center rounded-full border-[2.5px] transition-all duration-200',
                isLegal && 'z-20 animate-pulse ring-2 ring-amber-300 shadow-[0_0_12px_rgba(253,224,71,.9)]',
                isMoved && !isLegal && 'scale-105',
              )}
              style={{
                left: `calc(${((c + 0.5) / 15) * 100}% + ${offX}%)`,
                top: `calc(${((r + 0.5) / 15) * 100}% + ${offY}%)`,
                width: sizePct,
                height: sizePct,
                transform: 'translate(-50%,-50%)',
                background: `radial-gradient(circle at 35% 30%, ${LUDO_COLORS[pl.color].light}, ${LUDO_COLORS[pl.color].rich})`,
                borderColor: '#ffffff',
                boxShadow: '0 2px 5px rgba(0,0,0,.65)',
                cursor: isLegal ? 'pointer' : 'default',
              }}
            >
              <span className="grid h-[56%] w-[56%] place-items-center rounded-full border border-white/75 bg-white/25 text-[7px] font-black text-white">
                {pawnSkin.symbol ?? ''}
              </span>
            </button>
          );
        })}

        {/* Victory / Podium Modal Overlay */}
        {game.phase === 'over' && game.winner != null && (
          <div className="absolute inset-0 z-30 grid place-items-center bg-black/80 p-4 backdrop-blur-sm">
            <div className="bento-hero anim-pop w-full max-w-[300px] p-5 text-center">
              <Crown size={30} className="mx-auto mb-1 text-amber-300" />
              <p className="text-[20px] font-bold" style={{ color: LUDO_COLORS[game.players[game.winner].color].light }}>
                {game.mode === 'team' ? `Team ${game.winningTeam === 0 ? 'Red & Yellow' : 'Green & Blue'} Wins!` : `${game.players[game.winner].name} Wins!`}
              </p>
              <p className="mt-1 text-[10.5px] text-[var(--muted)]">
                {game.players[game.winner].isBot && !(game.mode === 'team' && game.players.some(p => !p.isBot && p.team === game.winningTeam))
                  ? '+30 💎 participation earned · rematch anytime!'
                  : 'Victory reward + Gems & XP added to your Arena profile!'}
              </p>
              <div className="my-3 space-y-1 rounded-xl border border-white/10 bg-black/30 p-2 text-left text-[10px]">
                {game.players.map((pl, idx) => (
                  <div key={idx} className="flex items-center justify-between">
                    <span className="font-bold" style={{ color: LUDO_COLORS[pl.color].light }}>{pl.avatar} {pl.name}</span>
                    <span className="text-[var(--muted)]">{playerFinishedCount(pl)}/{goalN} home · {pl.captures} hits</span>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <Btn small className="flex-1" onClick={() => setGame(null)}>Lobby</Btn>
                <Btn small variant="grad" className="flex-1" onClick={start}><RotateCcw size={12} /> Rematch</Btn>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Pods (Blue BL & Yellow BR) + Interactive Dice & Reaction Bar matching Screenshot */}
      <div className="mt-2.5 flex items-center justify-between gap-3 px-3">
        {renderPod(3, 'left', 'bottom')}
        {renderPod(2, 'right', 'bottom')}
      </div>

      {/* Center Action Bar: Interactive 3D Dice + Re-Roll ↺ 💎 + Emoji + Chat */}
      <div className="mt-2.5 px-3">
        <div className="flex items-center justify-between gap-2 rounded-2xl border border-white/15 bg-black/35 p-2.5 shadow-lg">
          <div className="flex items-center gap-2">
            {game.phase === 'move' && !cur.isBot && (
              <button
                type="button"
                onClick={handleRerollBoost}
                aria-label="Re-roll dice for 25 Gems"
                className="flex h-11 flex-col items-center justify-center rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-2 text-emerald-200 transition hover:bg-emerald-500/25 active:scale-95"
              >
                <RefreshCw size={13} />
                <span className="text-[8px] font-bold">💎 25</span>
              </button>
            )}
          </div>

          <div className="min-w-0 flex-1 px-1">
            <p className="truncate text-[11px] font-bold text-white">{game.message}</p>
            <div className="mt-1 flex gap-1.5">
              <button
                type="button"
                onClick={() => setPicker(p => (p === 'emoji' ? null : 'emoji'))}
                className={cn('inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[9.5px] font-bold', picker === 'emoji' ? 'grad border-transparent text-white' : 'border-white/20 bg-white/10 text-white')}
              >
                <Smile size={11} /> EMOJI
              </button>
              <button
                type="button"
                onClick={() => setPicker(p => (p === 'chat' ? null : 'chat'))}
                className={cn('inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[9.5px] font-bold', picker === 'chat' ? 'grad border-transparent text-white' : 'border-white/20 bg-white/10 text-white')}
              >
                <MessageCircle size={11} /> CHAT
              </button>
            </div>
          </div>
        </div>

        {/* Emoji / Quick-Chat Picker */}
        {picker && (
          <div className="anim-pop mt-2 flex flex-wrap gap-1.5 rounded-xl border border-white/15 bg-black/50 p-2">
            {picker === 'emoji'
              ? QUICK_EMOJIS.map(em => (
                  <button
                    key={em}
                    type="button"
                    onClick={() => {
                      const speakerColor = game.players.find(p => !p.isBot)?.color ?? game.players[0].color;
                      popBubble(speakerColor, em);
                      setPicker(null);
                    }}
                    className="grid h-9 w-9 place-items-center rounded-lg bg-white/10 text-[18px] hover:bg-white/20"
                  >
                    {em}
                  </button>
                ))
              : QUICK_CHATS.map(line => (
                  <button
                    key={line}
                    type="button"
                    onClick={() => {
                      const speakerColor = game.players.find(p => !p.isBot)?.color ?? game.players[0].color;
                      popBubble(speakerColor, line);
                      setPicker(null);
                    }}
                    className="rounded-lg border border-white/15 bg-white/10 px-2.5 py-1 text-[10px] font-semibold text-white hover:bg-white/20"
                  >
                    {line}
                  </button>
                ))}
          </div>
        )}
      </div>

      {/* Match Pause / Exit Menu */}
      <Modal open={menuOpen} onClose={() => setMenuOpen(false)} title="Match Menu">
        <div className="space-y-2">
          <Btn variant="grad" className="w-full" onClick={() => { setMenuOpen(false); start(); }}><RotateCcw size={13} /> Restart Match</Btn>
          <Btn variant="soft" className="w-full" onClick={() => { setMenuOpen(false); setGame(null); }}><ArrowLeft size={13} /> Return to Ludo Lobby</Btn>
          <Btn className="w-full" onClick={() => setMenuOpen(false)}>Resume Playing</Btn>
        </div>
      </Modal>
    </div>
  );
}
