import { BookOpen, CheckCircle2, Download, Globe2, HelpCircle, Layers, Languages, RotateCcw, Sparkles, Volume2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  LINGUA_LANGUAGES, LINGUA_POPULAR_COUNT, LINGUA_RARE_COUNT, LINGUA_TOTAL_PHRASES,
  type LinguaLanguage, type LinguaMode, type LinguaPhrase, type PhraseCategory,
} from '@/data/knowledge/linguaData';
import { getNovaNativeBridge } from '@/lib/androidBridge';
import { useBrand } from '@/lib/brand';
import {
  detectTtsMode, isNativeTtsAvailable, listWebVoices, openOfflineVoiceInstaller,
  pickVoiceForLang, readNativeTtsInfo, stopLinguaSpeech, subscribeWebVoices,
} from '@/lib/linguaTts';
import type { SrsCard } from '@/lib/srs';
import { addXp } from '@/lib/xp';
import { haptic, toast, uid } from '@/lib/utils';
import { Btn, Chip, ModuleShell, Progress, Section, Tabs, Toggle, useLocalState, type ModuleProps } from '@/components/ui';
import { cn } from '@/utils/cn';

type LinguaFilterMode = 'popular' | 'rare' | 'all';
type LinguaTab = 'phrases' | 'quiz' | 'script';

interface QuizQuestion {
  lang: LinguaLanguage;
  phrase: LinguaPhrase;
  options: LinguaPhrase[];
  correctIdx: number;
}

const PHRASE_CATS: ('All' | PhraseCategory)[] = ['All', 'Greetings', 'Essentials', 'Numbers', 'Daily'];

function buildLinguaQuiz(pool: LinguaLanguage[], seedShift: number): QuizQuestion[] {
  const allEntries = pool.flatMap(l => l.phrases.map(p => ({ lang: l, phrase: p })));
  if (allEntries.length < 4) return [];
  const shuffled = [...allEntries].sort((a, b) => {
    const ka = ((a.phrase.id.charCodeAt(0) * 31 + a.phrase.id.length * 17 + seedShift) % 97);
    const kb = ((b.phrase.id.charCodeAt(0) * 31 + b.phrase.id.length * 17 + seedShift) % 97);
    return ka - kb || a.phrase.id.localeCompare(b.phrase.id);
  });
  return shuffled.slice(0, Math.min(8, shuffled.length)).map((item, idx) => {
    const distractors = allEntries
      .filter(x => x.phrase.id !== item.phrase.id && x.phrase.meaning !== item.phrase.meaning)
      .sort((a, b) => {
        const score = (e: typeof a) =>
          (e.phrase.cat === item.phrase.cat ? 0 : 10) +
          ((e.phrase.id.charCodeAt(e.phrase.id.length - 1) + idx * 7 + seedShift) % 19);
        return score(a) - score(b);
      })
      .slice(0, 3)
      .map(x => x.phrase);
    const options = [item.phrase, ...distractors].sort((a, b) => a.meaning.localeCompare(b.meaning));
    const correctIdx = options.findIndex(o => o.id === item.phrase.id);
    return { lang: item.lang, phrase: item.phrase, options, correctIdx };
  });
}

function speakPhrase(text: string, speechLang?: string) {
  if (!speechLang) {
    toast('No recorded voice for this language', { body: 'Use the romanized pronunciation guide shown with each phrase.' });
    return;
  }
  // Prefer Android's native TextToSpeech engine with downloadable system voice data
  // (keeps the APK light — no bundled audio clips).
  const native = getNovaNativeBridge();
  if (typeof native?.speakText === 'function') {
    try {
      native.stopSpeaking?.();
      native.speakText(text, speechLang);
      return;
    } catch {
      /* fall through to Web Speech */
    }
  }
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    toast('Offline pronunciation unavailable', { body: 'Download Android text-to-speech voice data or use the phonetic guide next to each phrase.' });
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    if (speechLang) u.lang = speechLang;
    const voice = pickVoiceForLang(listWebVoices(), speechLang);
    if (voice) u.voice = voice;
    u.rate = 0.88;
    u.onerror = () => toast('Voice pack unavailable', { body: 'Install text-to-speech voice in Android Settings or read the phonetic guide.' });
    window.speechSynthesis.speak(u);
  } catch {
    toast('Speech engine unavailable on this device', { body: 'Use the romanized phonetic spelling shown.' });
  }
}

export default function Lingua({ onBack, target }: ModuleProps) {
  const b = useBrand();
  const initialMode: LinguaFilterMode = target === 'rare' ? 'rare' : target === 'all' ? 'all' : 'popular';
  const [mode, setMode] = useState<LinguaFilterMode>(initialMode);
  const [selectedId, setSelectedId] = useState<string>(() => {
    const match = LINGUA_LANGUAGES.find(l => l.id === target);
    if (match) return match.id;
    return initialMode === 'rare' ? 'burushaski' : 'arabic';
  });
  const [tab, setTab] = useState<LinguaTab>('phrases');
  const [cat, setCat] = useState<'All' | PhraseCategory>('All');
  const [showRoman, setShowRoman] = useState(true);
  const [learned, setLearned] = useLocalState<string[]>('nova_lingua_progress', []);
  const [srsCards, setSrsCards] = useLocalState<SrsCard[]>('nova_srs_cards', []);

  // Offline pronunciation: native Android system TTS (downloadable voices) + Web Speech fallback
  const nativeTtsAvailable = useMemo(() => isNativeTtsAvailable(), []);
  const [webVoices, setWebVoices] = useState<SpeechSynthesisVoice[]>(() => listWebVoices());
  const [nativeTtsInfo, setNativeTtsInfo] = useState(() => readNativeTtsInfo());

  useEffect(() => {
    setWebVoices(listWebVoices());
    const unsubscribe = subscribeWebVoices(() => setWebVoices(listWebVoices()));
    let pollId: number | undefined;
    if (!nativeTtsAvailable) {
      // Some Android WebViews populate voices lazily without firing voiceschanged.
      let tries = 0;
      pollId = window.setInterval(() => {
        tries += 1;
        const next = listWebVoices();
        if (next.length) {
          setWebVoices(next);
          if (pollId !== undefined) window.clearInterval(pollId);
        } else if (tries >= 8 && pollId !== undefined) {
          window.clearInterval(pollId);
        }
      }, 500);
    }
    return () => {
      unsubscribe();
      if (pollId !== undefined) window.clearInterval(pollId);
      stopLinguaSpeech();
    };
  }, [nativeTtsAvailable]);

  // Quiz state
  const [quizScope, setQuizScope] = useState<'current' | LinguaMode>('current');
  const [quizSeed, setQuizSeed] = useState(1);
  const [quizIdx, setQuizIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);

  const visibleLangs = useMemo(
    () => (mode === 'all' ? LINGUA_LANGUAGES : LINGUA_LANGUAGES.filter(l => l.mode === mode)),
    [mode],
  );
  const currentLang = useMemo(
    () => visibleLangs.find(l => l.id === selectedId) ?? LINGUA_LANGUAGES.find(l => l.id === selectedId) ?? visibleLangs[0],
    [visibleLangs, selectedId],
  );

  const matchedWebVoice = useMemo(
    () => pickVoiceForLang(webVoices, currentLang.speechLang),
    [webVoices, currentLang.speechLang],
  );
  const ttsMode = detectTtsMode(currentLang.speechLang, nativeTtsAvailable, Boolean(matchedWebVoice));
  const hasSpeechLang = Boolean(currentLang.speechLang);

  const openVoiceData = () => {
    if (openOfflineVoiceInstaller()) {
      toast('Opening Android Text-to-speech settings', { body: 'Pick your TTS engine → Install voice data → download the language you want, then return to Lingua.' });
      return;
    }
    toast('Install offline voice data', { body: b('Open Android Settings → Accessibility → Text-to-speech output → Install voice data. Voices stay on your device — no audio is bundled in NOVA.') });
  };

  const testCurrentVoice = () => {
    const sample = currentLang.phrases[0];
    if (!sample) return;
    speakPhrase(sample.native, currentLang.speechLang);
    if (nativeTtsAvailable) {
      window.setTimeout(() => setNativeTtsInfo(readNativeTtsInfo()), 600);
    }
  };

  const voiceTitle =
    ttsMode === 'native'
      ? (nativeTtsInfo.state === 'failed' ? 'Text-to-speech engine unavailable' : 'Offline voice ready · Android system TTS')
      : ttsMode === 'web-voice'
        ? `Device voice ready · ${matchedWebVoice?.name ?? 'Web Speech'}`
        : ttsMode === 'needs-data'
          ? `Voice data needed for ${currentLang.name}`
          : `No recorded voice for ${currentLang.name}`;
  const voiceDetail =
    ttsMode === 'native'
      ? (nativeTtsInfo.state === 'failed'
          ? `Install or enable an Android Text-to-speech engine, then download ${currentLang.name} (${currentLang.speechLang}) voice data.`
          : `${nativeTtsInfo.engine ? `${nativeTtsInfo.engine} · ` : ''}${currentLang.speechLang} · spoken with downloadable Android voice data, ${b('keeping NOVA light.')}`)
      : ttsMode === 'web-voice'
        ? `${currentLang.speechLang} · using the voice already installed on this device.`
        : ttsMode === 'needs-data'
          ? `Download ${currentLang.name} (${currentLang.speechLang}) offline voice data in Android Settings to hear native pronunciation.`
          : 'Heritage language without a system voice — use the romanized pronunciation guide beside every phrase.';
  const voiceReady = ttsMode === 'native' || ttsMode === 'web-voice';

  const switchMode = (nextMode: LinguaFilterMode) => {
    setMode(nextMode);
    const list = nextMode === 'all' ? LINGUA_LANGUAGES : LINGUA_LANGUAGES.filter(l => l.mode === nextMode);
    if (!list.some(l => l.id === selectedId) && list[0]) {
      setSelectedId(list[0].id);
    }
    setQuizIdx(0); setPicked(null); setQuizScore(0); setQuizDone(false);
  };

  const learnedSet = useMemo(() => new Set(learned), [learned]);
  const langLearnedCount = currentLang.phrases.filter(p => learnedSet.has(p.id)).length;
  const filteredPhrases = cat === 'All' ? currentLang.phrases : currentLang.phrases.filter(p => p.cat === cat);

  const quizPool = useMemo(
    () => (quizScope === 'current' ? [currentLang] : LINGUA_LANGUAGES.filter(l => l.mode === quizScope)),
    [quizScope, currentLang],
  );
  const quizQuestions = useMemo(() => buildLinguaQuiz(quizPool, quizSeed), [quizPool, quizSeed]);
  const activeQ = quizQuestions[quizIdx];

  const toggleLearned = (phrase: LinguaPhrase) => {
    haptic(6);
    if (learnedSet.has(phrase.id)) {
      setLearned(prev => prev.filter(id => id !== phrase.id));
      return;
    }
    setLearned(prev => [...prev, phrase.id]);
    addXp(3, `lingua-${currentLang.id}`);
  };

  const saveToSrs = (phrase: LinguaPhrase) => {
    const front = `${currentLang.name}: ${phrase.native} (${phrase.roman})`;
    if (srsCards.some(c => c.front === front)) {
      toast('Already in Review SRS');
      return;
    }
    const nowIso = new Date().toISOString();
    const card: SrsCard = {
      id: uid(),
      subject: `LINGUA · ${currentLang.name.toUpperCase()}`,
      front,
      back: phrase.meaning + (phrase.note ? ` — ${phrase.note}` : ''),
      ease: 2.5,
      interval: 0,
      reps: 0,
      lapses: 0,
      due: nowIso,
      created: nowIso,
    };
    setSrsCards(prev => [card, ...prev]);
    toast('Saved to Review SRS', { body: phrase.meaning });
  };

  const answerQuiz = (optIdx: number) => {
    if (picked !== null || !activeQ) return;
    setPicked(optIdx);
    const correct = optIdx === activeQ.correctIdx;
    if (correct) {
      setQuizScore(s => s + 1);
      addXp(2, 'lingua-quiz');
      haptic(8);
    } else {
      haptic(14);
    }
  };

  const advanceQuiz = () => {
    if (quizIdx + 1 >= quizQuestions.length) {
      setQuizDone(true);
      addXp(10, 'lingua-quiz-complete');
      return;
    }
    setQuizIdx(i => i + 1);
    setPicked(null);
  };

  const restartQuiz = (scope = quizScope) => {
    setQuizScope(scope);
    setQuizSeed(s => s + 3);
    setQuizIdx(0);
    setPicked(null);
    setQuizScore(0);
    setQuizDone(false);
  };

  return (
    <ModuleShell
      title="Lingua"
      sub={`${LINGUA_POPULAR_COUNT} popular · ${LINGUA_RARE_COUNT} rare languages · ${LINGUA_TOTAL_PHRASES} offline phrases`}
      onBack={onBack}
      icon={<Languages size={17} />}
    >
      {/* Mode Switcher: Popular vs Rare & Heritage */}
      <div className="mb-3 grid grid-cols-3 gap-1.5" role="group" aria-label="Language mode filter">
        {([
          ['popular', `Popular (${LINGUA_POPULAR_COUNT})`, 'Global languages'],
          ['rare', `Rare (${LINGUA_RARE_COUNT})`, 'Isolates & heritage'],
          ['all', `All (${LINGUA_LANGUAGES.length})`, 'Full atlas'],
        ] as const).map(([id, label, hint]) => {
          const active = mode === id;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => switchMode(id)}
              className={cn(
                'rounded-xl border px-2 py-2 text-left transition',
                active ? 'grad border-transparent text-white shadow' : 'bento border-white/10 text-[var(--ink)]',
              )}
            >
              <p className="text-[11px] font-bold leading-tight">{label}</p>
              <p className={cn('mt-0.5 truncate text-[8.5px]', active ? 'text-white/85' : 'text-[var(--muted)]')}>{hint}</p>
            </button>
          );
        })}
      </div>

      {/* Horizontal Language Selector */}
      <div className="no-scrollbar mb-3 flex gap-1.5 overflow-x-auto pb-0.5">
        {visibleLangs.map(lang => {
          const isSelected = lang.id === currentLang.id;
          return (
            <button
              key={lang.id}
              type="button"
              onClick={() => {
                setSelectedId(lang.id);
                setQuizIdx(0); setPicked(null); setQuizScore(0); setQuizDone(false);
              }}
              className={cn(
                'min-w-[112px] shrink-0 rounded-xl border px-2.5 py-2 text-left transition',
                isSelected ? 'border-[var(--accent-2)] bg-[color-mix(in_srgb,var(--accent-2)_14%,transparent)]' : 'bento border-white/10',
              )}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="truncate text-[11px] font-bold">{lang.name}</span>
                <span className={cn('rounded px-1 py-0.5 text-[7.5px] font-bold uppercase', lang.mode === 'rare' ? 'bg-amber-500/20 text-amber-300' : 'bg-cyan-500/20 text-[var(--accent-2)]')}>
                  {lang.mode}
                </span>
              </div>
              <p className="mt-0.5 truncate text-[10.5px] text-[var(--muted)]" dir={lang.rtl ? 'rtl' : 'ltr'}>{lang.nativeName}</p>
            </button>
          );
        })}
      </div>

      {/* Language Hero Card */}
      <div className="bento-hero mb-3 p-3.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <h2 className="text-[16px] font-bold">{currentLang.name}</h2>
              <span className="text-[14px] text-[var(--accent-2)]" dir={currentLang.rtl ? 'rtl' : 'ltr'}>{currentLang.nativeName}</span>
              <Chip tone={currentLang.mode === 'rare' ? 'warn' : 'accent'}>
                {currentLang.mode === 'rare' ? 'Rare & Heritage' : 'Popular'}
              </Chip>
            </div>
            <p className="mt-0.5 text-[9.5px] text-[var(--muted)]">{currentLang.family} · {currentLang.region} · {currentLang.speakers}</p>
          </div>
          <Chip tone="ok">{langLearnedCount}/{currentLang.phrases.length}</Chip>
        </div>
        <p className="mt-2 text-[10.5px] leading-relaxed text-[var(--ink)]">{currentLang.overview}</p>
        <div className="mt-2.5 flex items-center gap-2">
          <Progress value={langLearnedCount / currentLang.phrases.length} className="flex-1" />
          <span className="text-[9.5px] font-bold text-[var(--muted)] tabular">Total mastered: {learned.length}/{LINGUA_TOTAL_PHRASES}</span>
        </div>
      </div>

      {/* Offline Pronunciation & Downloadable System Voices */}
      <div className="bento mb-3 p-2.5" data-testid="lingua-voice-status">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex min-w-0 flex-1 items-start gap-2">
            <span className={cn('mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg', voiceReady ? 'bg-[var(--ok)]/15 text-[var(--ok)]' : 'bg-[var(--warn)]/15 text-[var(--warn)]')}>
              <Volume2 size={14} />
            </span>
            <div className="min-w-0">
              <p className="text-[10.5px] font-bold leading-tight">{voiceTitle}</p>
              <p className="mt-0.5 text-[9.5px] leading-snug text-[var(--muted)]">{voiceDetail}</p>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-1.5">
            {hasSpeechLang && (
              <button
                type="button"
                onClick={testCurrentVoice}
                aria-label={`Test voice for ${currentLang.name}`}
                className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1 text-[9.5px] font-bold text-[var(--accent-2)] hover:bg-white/[.05]"
              >
                <Volume2 size={11} /> Test voice
              </button>
            )}
            <button
              type="button"
              onClick={openVoiceData}
              aria-label="Install offline voice data"
              className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-[color-mix(in_srgb,var(--accent-2)_40%,transparent)] bg-[color-mix(in_srgb,var(--accent-2)_10%,transparent)] px-2.5 py-1 text-[9.5px] font-bold text-[var(--accent-2)]"
            >
              <Download size={11} /> Download voice data
            </button>
          </div>
        </div>
      </div>

      <Tabs
        tabs={[
          { id: 'phrases', label: `Phrasebook (${currentLang.phrases.length})` },
          { id: 'quiz', label: 'Quiz Arena' },
          { id: 'script', label: 'Sounds & Script' },
        ]}
        active={tab}
        onChange={setTab}
      />

      {tab === 'phrases' && (
        <div className="space-y-2.5">
          <div className="bento flex flex-wrap items-center justify-between gap-2 px-3 py-2">
            <div className="no-scrollbar flex gap-1 overflow-x-auto">
              {PHRASE_CATS.map(c => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCat(c)}
                  className={cn(
                    'rounded-lg border px-2 py-1 text-[9.5px] font-bold',
                    cat === c ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]',
                  )}
                >
                  {c}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-[9.5px] text-[var(--muted)]">Pronunciation</span>
              <Toggle checked={showRoman} onChange={setShowRoman} label="Show pronunciation guide" />
            </div>
          </div>

          <div className="space-y-1.5">
            {filteredPhrases.map(p => {
              const isDone = learnedSet.has(p.id);
              return (
                <article key={p.id} className={cn('bento p-3', isDone && 'border-[var(--ok)]/40')}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <Chip tone="accent">{p.cat}</Chip>
                        <p className="text-[10.5px] font-semibold text-[var(--muted)]">{p.meaning}</p>
                      </div>
                      <p className="mt-1.5 text-[15px] font-bold leading-snug" dir={currentLang.rtl ? 'rtl' : 'ltr'}>{p.native}</p>
                      {showRoman && (
                        <p className="mt-0.5 font-mono text-[10.5px] text-[var(--accent-2)]">{p.roman}</p>
                      )}
                      {p.note && (
                        <p className="mt-1 text-[9px] text-[var(--muted)]">{p.note}</p>
                      )}
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <button
                        type="button"
                        onClick={() => toggleLearned(p)}
                        aria-label={isDone ? `Unmark ${p.meaning}` : `Mark ${p.meaning} learned`}
                        className={cn(
                          'inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[9.5px] font-bold',
                          isDone ? 'border-[var(--ok)]/50 bg-[var(--ok)]/15 text-[var(--ok)]' : 'border-white/10 text-[var(--muted)]',
                        )}
                      >
                        <CheckCircle2 size={11} /> {isDone ? 'Learned' : 'Mark'}
                      </button>
                      <div className="flex gap-1">
                        {currentLang.speechLang && (
                          <button
                            type="button"
                            onClick={() => speakPhrase(p.native, currentLang.speechLang)}
                            aria-label={`Speak ${p.meaning}`}
                            className="rounded-md border border-white/10 p-1.5 text-[var(--accent-2)] hover:bg-white/[.05]"
                          >
                            <Volume2 size={12} />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => saveToSrs(p)}
                          aria-label={`Save ${p.meaning} to flashcards`}
                          className="rounded-md border border-white/10 p-1.5 text-[var(--muted)] hover:text-[var(--accent-2)]"
                        >
                          <Layers size={12} />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'quiz' && (
        <div className="space-y-3">
          <div className="bento flex flex-wrap items-center justify-between gap-2 p-2.5">
            <span className="flex items-center gap-1.5 text-[10.5px] font-bold">
              <HelpCircle size={13} className="text-[var(--accent-2)]" /> Practice Scope
            </span>
            <div className="flex gap-1">
              {([
                ['current', currentLang.name],
                ['popular', 'Popular Mix'],
                ['rare', 'Rare Mix'],
              ] as const).map(([sc, label]) => (
                <button
                  key={sc}
                  type="button"
                  onClick={() => restartQuiz(sc)}
                  className={cn(
                    'rounded-lg border px-2.5 py-1 text-[9.5px] font-bold',
                    quizScope === sc ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]',
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {quizDone ? (
            <div className="bento-hero p-5 text-center">
              <Sparkles size={24} className="mx-auto text-[var(--accent-2)]" />
              <p className="mt-2 text-[16px] font-bold">Round Complete · {quizScore}/{quizQuestions.length}</p>
              <p className="mt-1 text-[11px] text-[var(--muted)]">+10 XP awarded for completing this Lingua practice round.</p>
              <Btn variant="grad" className="mt-3" onClick={() => restartQuiz()}>
                <RotateCcw size={13} /> Play New Round
              </Btn>
            </div>
          ) : activeQ ? (
            <div className="bento p-4">
              <div className="mb-2 flex items-center justify-between text-[10px] text-[var(--muted)]">
                <span>Question {quizIdx + 1} / {quizQuestions.length}</span>
                <Chip tone={activeQ.lang.mode === 'rare' ? 'warn' : 'accent'}>
                  {activeQ.lang.name} · {activeQ.phrase.cat}
                </Chip>
              </div>
              <p className="text-[11px] text-[var(--muted)]">What does this phrase mean?</p>
              <p className="mt-1.5 text-[18px] font-bold leading-snug" dir={activeQ.lang.rtl ? 'rtl' : 'ltr'}>{activeQ.phrase.native}</p>
              <p className="mt-0.5 font-mono text-[11px] text-[var(--accent-2)]">{activeQ.phrase.roman}</p>

              <div className="mt-3 space-y-1.5">
                {activeQ.options.map((opt, idx) => {
                  const chosen = picked === idx;
                  const isCorrect = idx === activeQ.correctIdx;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={picked !== null}
                      onClick={() => answerQuiz(idx)}
                      className={cn(
                        'bento flex w-full items-center justify-between gap-2 p-3 text-left text-[11.5px] font-semibold transition',
                        picked !== null && isCorrect && 'border-[var(--ok)] bg-[color-mix(in_srgb,var(--ok)_14%,transparent)] text-[var(--ok)]',
                        picked !== null && chosen && !isCorrect && 'border-[var(--bad)] bg-[color-mix(in_srgb,var(--bad)_14%,transparent)] text-[var(--bad)]',
                      )}
                    >
                      <span>{opt.meaning}</span>
                    </button>
                  );
                })}
              </div>

              {picked !== null && (
                <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/10 pt-2.5">
                  <p className="text-[10.5px] font-bold">
                    {picked === activeQ.correctIdx ? '✓ Correct (+2 XP)' : `✓ Answer: ${activeQ.phrase.meaning}`}
                  </p>
                  <Btn small variant="grad" onClick={advanceQuiz}>
                    {quizIdx + 1 >= quizQuestions.length ? 'Finish' : 'Next →'}
                  </Btn>
                </div>
              )}
            </div>
          ) : null}
        </div>
      )}

      {tab === 'script' && (
        <div className="space-y-3">
          <Section title={`Signature Sounds & Characters · ${currentLang.script}`}>
            <div className="grid grid-cols-2 gap-2">
              {currentLang.sounds.map(s => (
                <div key={s.symbol} className="bento p-3">
                  <p className="text-[18px] font-bold text-[var(--accent-2)]" dir={currentLang.rtl ? 'rtl' : 'ltr'}>{s.symbol}</p>
                  <p className="mt-0.5 font-mono text-[10.5px] font-bold">{s.roman}</p>
                  <p className="mt-1 text-[9.5px] leading-snug text-[var(--muted)]">{s.note}</p>
                </div>
              ))}
            </div>
          </Section>
          <Section title="Writing & Grammar Highlights">
            <div className="bento space-y-2 p-3">
              {currentLang.scriptTips.map((tip, i) => (
                <p key={i} className="flex items-start gap-2 text-[10.5px] leading-relaxed">
                  <BookOpen size={12} className="mt-0.5 shrink-0 text-[var(--accent-2)]" />
                  <span>{tip}</span>
                </p>
              ))}
            </div>
          </Section>
          <div className="bento flex items-center gap-2 p-3 text-[9.5px] text-[var(--muted)]">
            <Globe2 size={14} className="shrink-0 text-[var(--accent-2)]" />
            <span>Every phrase, phonetic guide, and script card works 100% offline inside {b('NOVA')}. Spoken pronunciation uses Android's downloadable system voices so the app stays light.</span>
          </div>
        </div>
      )}
    </ModuleShell>
  );
}
