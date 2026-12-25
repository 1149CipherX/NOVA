// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · SYNTHESIZED SOUND EFFECTS & UNIFIED HAPTICS
// Zero external audio assets — pure Web Audio API micro-sounds + native haptic
// vibration respecting Battery Saver, haptics, and experimental.soundAcrossApp.
// ═════════════════════════════════════════════════════════════════════════════
import { haptic } from './utils';

export type NovaSfxKind =
  | 'tap'
  | 'nav'
  | 'toggle'
  | 'success'
  | 'error'
  | 'xp'
  | 'dice'
  | 'capture'
  | 'home'
  | 'unlock'
  | 'celebrate'
  | 'tick'
  | 'notify';

let sharedSfxCtx: AudioContext | null = null;

function getSfxAudioCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedSfxCtx || sharedSfxCtx.state === 'closed') sharedSfxCtx = new Ctx();
  if (sharedSfxCtx.state === 'suspended') void sharedSfxCtx.resume().catch(() => undefined);
  return sharedSfxCtx;
}

function readSfxEnabled(): boolean {
  if (typeof document !== 'undefined' && document.documentElement.getAttribute('data-battery-saver') === '1') {
    return false;
  }
  try {
    const raw = localStorage.getItem('nova_settings');
    if (!raw) return true;
    const parsed = JSON.parse(raw) as { experimental?: { soundAcrossApp?: boolean } };
    if (parsed?.experimental?.soundAcrossApp === false) return false;
  } catch { /* ignore */ }
  return true;
}

function scheduleTone(
  ctx: AudioContext,
  freqStart: number,
  freqEnd: number,
  durSec: number,
  delaySec: number,
  type: OscillatorType,
  gainPeak: number,
) {
  const start = ctx.currentTime + delaySec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(Math.max(40, freqStart), start);
  if (freqEnd !== freqStart) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), start + durSec);
  }
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(gainPeak, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + durSec);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + durSec + 0.02);
}

/** Triggers crisp synthesized micro-SFX + optional matching haptic pulse across NOVA modules. */
export function sfx(kind: NovaSfxKind = 'tap', withHaptic = false): void {
  if (withHaptic) {
    pulseHaptic(kind);
  }
  if (!readSfxEnabled()) return;
  try {
    const ctx = getSfxAudioCtx();
    if (!ctx) return;
    switch (kind) {
      case 'tap':
        scheduleTone(ctx, 520, 640, 0.035, 0, 'sine', 0.028);
        break;
      case 'nav':
        scheduleTone(ctx, 420, 560, 0.045, 0, 'triangle', 0.03);
        break;
      case 'toggle':
        scheduleTone(ctx, 460, 690, 0.055, 0, 'sine', 0.032);
        break;
      case 'tick':
        scheduleTone(ctx, 760, 740, 0.025, 0, 'sine', 0.02);
        break;
      case 'dice':
        scheduleTone(ctx, 290, 580, 0.06, 0, 'triangle', 0.045);
        scheduleTone(ctx, 410, 690, 0.05, 0.055, 'triangle', 0.038);
        break;
      case 'capture':
        scheduleTone(ctx, 540, 140, 0.14, 0, 'sawtooth', 0.055);
        scheduleTone(ctx, 220, 95, 0.16, 0.06, 'square', 0.04);
        break;
      case 'home':
        scheduleTone(ctx, 587, 587, 0.08, 0, 'triangle', 0.045);
        scheduleTone(ctx, 880, 987, 0.14, 0.08, 'sine', 0.05);
        break;
      case 'unlock':
        scheduleTone(ctx, 523, 659, 0.08, 0, 'sine', 0.042);
        scheduleTone(ctx, 659, 1046, 0.14, 0.075, 'sine', 0.045);
        break;
      case 'xp':
        scheduleTone(ctx, 660, 880, 0.07, 0, 'triangle', 0.04);
        scheduleTone(ctx, 880, 1175, 0.11, 0.06, 'sine', 0.042);
        break;
      case 'success':
        scheduleTone(ctx, 523, 659, 0.08, 0, 'triangle', 0.045);
        scheduleTone(ctx, 659, 784, 0.1, 0.075, 'triangle', 0.045);
        scheduleTone(ctx, 784, 1046, 0.16, 0.15, 'sine', 0.05);
        break;
      case 'celebrate':
        scheduleTone(ctx, 523, 659, 0.09, 0, 'triangle', 0.045);
        scheduleTone(ctx, 659, 784, 0.09, 0.08, 'triangle', 0.045);
        scheduleTone(ctx, 784, 1046, 0.12, 0.16, 'sine', 0.05);
        scheduleTone(ctx, 1046, 1318, 0.2, 0.26, 'sine', 0.05);
        break;
      case 'error':
        scheduleTone(ctx, 260, 150, 0.14, 0, 'sawtooth', 0.045);
        break;
      case 'notify':
        scheduleTone(ctx, 698, 932, 0.1, 0, 'sine', 0.04);
        break;
    }
  } catch { /* audio optional */ }
}

/** Semantic vibration patterns wired through NOVA haptic/Android Vibration bridge. */
export function pulseHaptic(kind: NovaSfxKind = 'tap'): void {
  switch (kind) {
    case 'capture':
    case 'error':
      haptic([28, 22, 38]);
      break;
    case 'dice':
      haptic([14, 22, 16]);
      break;
    case 'success':
    case 'unlock':
    case 'home':
    case 'celebrate':
      haptic([14, 18, 22]);
      break;
    case 'xp':
    case 'notify':
      haptic(14);
      break;
    case 'toggle':
      haptic(9);
      break;
    default:
      haptic(6);
      break;
  }
}
