// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · LINGUA OFFLINE PRONUNCIATION HELPERS
// Native Android builds speak phrases through the system TextToSpeech engine,
// which uses downloadable Android voice data (keeping the APK light — no
// bundled audio clips). Web previews fall back to Web Speech API voices.
// ═════════════════════════════════════════════════════════════════════════════
import { getNovaNativeBridge } from '@/lib/androidBridge';

export type TtsMode = 'no-language' | 'native' | 'web-voice' | 'needs-data';

export interface SpeechVoiceLike {
  name: string;
  lang: string;
  localService?: boolean;
  default?: boolean;
}

export interface NativeTtsInfo {
  state: string;
  engine: string;
}

/** Normalizes BCP-47 tags like `ar_SA` → `ar-sa` for voice matching. */
export function normalizeSpeechLang(lang?: string): string {
  return (lang || '').trim().toLowerCase().replace(/_/g, '-');
}

/** Picks the best device voice for `speechLang`: exact tag first, then same base language. */
export function pickVoiceForLang<T extends SpeechVoiceLike>(voices: readonly T[], speechLang?: string): T | undefined {
  const want = normalizeSpeechLang(speechLang);
  if (!want) return undefined;
  const wantBase = want.split('-')[0];
  const exact = voices.filter(v => normalizeSpeechLang(v.lang) === want);
  const sameBase = voices.filter(v => normalizeSpeechLang(v.lang).split('-')[0] === wantBase);
  const pool = exact.length ? exact : sameBase;
  if (!pool.length) return undefined;
  return [...pool].sort(
    (a, b) =>
      Number(!!b.localService) - Number(!!a.localService) ||
      Number(!!b.default) - Number(!!a.default) ||
      a.name.localeCompare(b.name),
  )[0];
}

export function isNativeTtsAvailable(): boolean {
  return typeof getNovaNativeBridge()?.speakText === 'function';
}

export function listWebVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  try {
    return window.speechSynthesis.getVoices?.() ?? [];
  } catch {
    return [];
  }
}

/** Subscribes to Web Speech voice list changes (handles browsers without addEventListener). */
export function subscribeWebVoices(onChange: () => void): () => void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return () => undefined;
  const synth = window.speechSynthesis;
  let active = true;
  const handler = () => {
    if (active) onChange();
  };
  try {
    if (typeof synth.addEventListener === 'function') {
      synth.addEventListener('voiceschanged', handler);
      return () => {
        active = false;
        try {
          synth.removeEventListener('voiceschanged', handler);
        } catch {
          /* ignore */
        }
      };
    }
    synth.onvoiceschanged = handler;
    return () => {
      active = false;
      try {
        if (synth.onvoiceschanged === handler) synth.onvoiceschanged = null;
      } catch {
        /* ignore */
      }
    };
  } catch {
    return () => {
      active = false;
    };
  }
}

export function readNativeTtsInfo(): NativeTtsInfo {
  const bridge = getNovaNativeBridge();
  if (!bridge) return { state: 'idle', engine: '' };
  let state = 'idle';
  let engine = '';
  try {
    state = bridge.getTtsState?.() || 'idle';
  } catch {
    state = 'idle';
  }
  try {
    engine = bridge.getTtsEngine?.() || '';
  } catch {
    engine = '';
  }
  return { state, engine };
}

export function detectTtsMode(speechLang: string | undefined, nativeAvailable: boolean, hasWebVoice: boolean): TtsMode {
  if (!speechLang) return 'no-language';
  if (nativeAvailable) return 'native';
  return hasWebVoice ? 'web-voice' : 'needs-data';
}

/** Opens Android's system TTS / voice-data installer. Returns false outside the native bridge. */
export function openOfflineVoiceInstaller(): boolean {
  const bridge = getNovaNativeBridge();
  if (typeof bridge?.openTtsVoiceInstaller === 'function') {
    try {
      bridge.openTtsVoiceInstaller();
      return true;
    } catch {
      return false;
    }
  }
  return false;
}

/** Stops any in-flight native or Web Speech utterance. */
export function stopLinguaSpeech(): void {
  try {
    getNovaNativeBridge()?.stopSpeaking?.();
  } catch {
    /* ignore */
  }
  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
  } catch {
    /* ignore */
  }
}
