import { useEffect, useMemo, useRef, useState } from 'react';
import { Keyboard, RotateCcw, Timer, Trophy, Zap } from 'lucide-react';
import { Btn, Chip, ModuleShell, Progress, Section, Tabs, useLocalState, type ModuleProps } from '@/components/ui';
import { addXp } from '@/lib/xp';
import { dayKey, fmtClock, toast } from '@/lib/utils';
import { useBrand } from '@/lib/brand';

interface Lesson { id: string; name: string; group: string; text: string; note: string }
interface Session { date: string; mode: 'lesson' | 'test'; lesson: string; wpm: number; accuracy: number; seconds: number }
interface TypingStats { sessions: Session[]; bestWpm: number; bestAccuracy: number; keyErrors: Record<string, number> }

const EMPTY_STATS: TypingStats = { sessions: [], bestWpm: 0, bestAccuracy: 0, keyErrors: {} };

const LESSONS: Lesson[] = [
  { id: 'home', name: 'Home row', group: 'Foundations', text: 'asdf jkl; asdf jkl; sad lad ask fall dad flask salad', note: 'Rest your fingers on A S D F and J K L ; — return there after every key.' },
  { id: 'top', name: 'Top row', group: 'Foundations', text: 'qwert yuiop qwert yuiop quiet power write type puppy', note: 'Reach up without lifting the whole hand; keep wrists relaxed.' },
  { id: 'bottom', name: 'Bottom row', group: 'Foundations', text: 'zxcv bnm, zxcv bnm, van cab man box zoom convex', note: 'Curl your fingers down; the thumbs stay on the space bar.' },
  { id: 'numbers', name: 'Numbers', group: 'Accuracy', text: '2026 1947 15 8 32 100 250 360 1024 4096 786 1000', note: 'Use the number row without looking down. Accuracy first, speed later.' },
  { id: 'punct', name: 'Punctuation', group: 'Accuracy', text: 'Wait, really? Yes: “study smart”, not just hard. (Then rest.)', note: 'Shift with the opposite hand from the key you are pressing.' },
  { id: 'code', name: 'Code symbols', group: 'Accuracy', text: 'const total = items.filter(x => x.done).length;', note: 'Programming needs brackets, dots and arrows more than raw speed.' },
  { id: 'science', name: 'Science sentence', group: 'Fluency', text: 'The acceleration of a body is directly proportional to the net force acting on it.', note: 'Read one word ahead while your fingers finish the current word.' },
  { id: 'essay', name: 'Essay opener', group: 'Fluency', text: 'Time management is not about doing more; it is about deciding what deserves your attention first.', note: 'Keep a steady rhythm instead of sprinting and stopping.' },
  { id: 'urdu', name: 'English + names', group: 'Fluency', text: 'Quaid-e-Azam, Allama Iqbal, FBISE, HSSC-II, Islamabad, Karachi, Lahore.', note: 'Hyphens and capital letters are part of the test. Stay calm.' },
  { id: 'sql', name: 'SQL query', group: 'Accuracy', text: 'SELECT name, marks FROM students WHERE marks >= 80 ORDER BY marks DESC;', note: 'Uppercase SQL keywords help you spot clauses while typing accurately.' },
  { id: 'physics', name: 'Physics law', group: 'Fluency', text: 'In simple harmonic motion, acceleration is proportional to displacement and directed toward equilibrium.', note: 'Keep both hands poised on the home row as you read ahead.' },
  { id: 'calculus', name: 'Calculus rule', group: 'Fluency', text: 'By the chain rule, the derivative of f(g(x)) equals f\'(g(x)) multiplied by g\'(x).', note: 'Practice parentheses and apostrophes without glancing down.' },
];

const TEST_TEXTS = [
  'A good study session starts with one clear question. Write it down, answer it without notes, then check what you missed. The gap you find is the work that actually matters.',
  'Small consistent effort beats a dramatic last night. Twenty focused minutes a day for a month will do more than one long panic before the paper.',
  'Reading is not the same as learning. Close the book, explain the idea in your own words, and only then decide whether you understood it.',
  'The keyboard rewards patience. Keep your fingers on the home row, look at the screen, and let accuracy grow into speed instead of forcing it.',
  'Strong problem solvers read every requirement before writing a single line of code, then test normal, boundary, and invalid cases systematically.',
  'Clear writing relies on one controlling idea per paragraph, supported by concrete evidence and transitions that guide the reader smoothly.',
];

const KEY_ROWS = [
  ['`', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '='],
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', '[', ']', '\\'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', "'"],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/'],
];

const wpmOf = (chars: number, seconds: number) => (seconds > 0 ? Math.round((chars / 5) / (seconds / 60)) : 0);
const accuracyOf = (typed: string, target: string) => {
  if (!typed.length) return 100;
  let right = 0;
  for (let i = 0; i < typed.length; i++) if (typed[i] === target[i]) right++;
  return Math.round((right / typed.length) * 100);
};

export default function TypingTutor({ onBack }: ModuleProps) {
  const b = useBrand();
  const [stats, setStats] = useLocalState<TypingStats>('nova_typing_stats', EMPTY_STATS);
  const [tab, setTab] = useState<'lesson' | 'test' | 'progress'>('lesson');
  const [lessonIndex, setLessonIndex] = useState(0);
  const [testSeed, setTestSeed] = useState(0);
  const [typed, setTyped] = useState('');
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [finished, setFinished] = useState<{ wpm: number; accuracy: number; seconds: number } | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const startedAtRef = useRef<number | null>(null);
  const finishedRef = useRef(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const lesson = LESSONS[lessonIndex];
  const target = tab === 'test' ? TEST_TEXTS[testSeed % TEST_TEXTS.length] : lesson.text;
  const running = startedAt !== null && !finished;
  const elapsed = startedAt ? Math.max(0, (now - startedAt) / 1000) : 0;
  const remaining = tab === 'test' ? Math.max(0, 60 - elapsed) : null;

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(id);
  }, [running]);

  const reset = () => {
    setTyped('');
    startedAtRef.current = null;
    finishedRef.current = false;
    setStartedAt(null);
    setFinished(null);
    setNow(Date.now());
    inputRef.current?.focus();
  };

  const finish = (completed: boolean, typedText = typed) => {
    const startMs = startedAtRef.current ?? startedAt;
    if (!startMs || finishedRef.current || tab === 'progress') return;
    finishedRef.current = true;
    const mode: 'lesson' | 'test' = tab;
    const seconds = Math.max(1, Math.round((Date.now() - startMs) / 1000));
    const wpm = wpmOf(typedText.length, seconds);
    const accuracy = accuracyOf(typedText, target);
    setFinished({ wpm, accuracy, seconds });

    const keyErrors = { ...stats.keyErrors };
    for (let i = 0; i < typedText.length; i++) {
      if (typedText[i] !== target[i]) keyErrors[target[i] === ' ' ? 'space' : target[i]] = (keyErrors[target[i] === ' ' ? 'space' : target[i]] ?? 0) + 1;
    }
    const session: Session = { date: dayKey(), mode, lesson: mode === 'test' ? `Test ${(testSeed % TEST_TEXTS.length) + 1}` : lesson.name, wpm, accuracy, seconds };
    setStats(prev => ({
      sessions: [session, ...prev.sessions].slice(0, 60),
      bestWpm: Math.max(prev.bestWpm, wpm),
      bestAccuracy: Math.max(prev.bestAccuracy, accuracy),
      keyErrors,
    }));
    if (completed && accuracy >= 90) addXp(Math.min(20, Math.max(3, Math.round(wpm / 5))), 'Typing practice');
    toast(completed ? 'Lesson complete' : 'Session saved', { body: `${wpm} WPM · ${accuracy}% accuracy` });
  };

  useEffect(() => {
    if (tab === 'test' && running && remaining === 0) finish(typed.length >= target.length, typed);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remaining, running, tab]);

  const onChange = (value: string) => {
    if (finishedRef.current) return;
    if (startedAtRef.current === null && value.length > 0) {
      const t = Date.now();
      startedAtRef.current = t;
      setStartedAt(t);
      setNow(t);
    }
    const nextTyped = value.slice(0, target.length);
    setTyped(nextTyped);
    if (nextTyped.length >= target.length) window.setTimeout(() => finish(true, nextTyped), 120);
  };

  const nextChar = target[typed.length] ?? '';
  const highlight = nextChar === ' ' ? 'space' : nextChar.toLowerCase();
  const liveWpm = wpmOf(typed.length, elapsed);
  const liveAccuracy = accuracyOf(typed, target);

  const recent = stats.sessions.slice(0, 20);
  const avg = recent.length ? Math.round(recent.reduce((n, s) => n + s.wpm, 0) / recent.length) : 0;
  const worstKeys = useMemo(() => Object.entries(stats.keyErrors).sort((a, b) => b[1] - a[1]).slice(0, 8), [stats.keyErrors]);
  const trend = useMemo(() => recent.slice(0, 12).reverse(), [recent]);

  return <ModuleShell title="Typing Tutor" sub="Touch typing · live WPM · accuracy drills" onBack={onBack} icon={<Keyboard size={18} />}>
    <Tabs tabs={[{ id: 'lesson', label: 'Lessons' }, { id: 'test', label: '60-second test' }, { id: 'progress', label: 'Progress' }]} active={tab} onChange={t => { setTab(t); reset(); }} />

    {tab !== 'progress' && <div className="mt-3">
      <div className="bento bento-hero p-3">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="micro">{tab === 'test' ? 'TIMED TEST' : lesson.group.toUpperCase()}</p>
            <p className="truncate text-[13px] font-semibold">{tab === 'test' ? `Passage ${testSeed + 1}` : lesson.name}</p>
          </div>
          <div className="flex shrink-0 gap-2 text-center">
            <div><p className="text-[17px] font-black tabular">{running ? liveWpm : finished?.wpm ?? 0}</p><p className="text-[8px] uppercase tracking-wider text-[var(--muted)]">wpm</p></div>
            <div><p className="text-[17px] font-black tabular">{running ? liveAccuracy : finished?.accuracy ?? 100}%</p><p className="text-[8px] uppercase tracking-wider text-[var(--muted)]">accuracy</p></div>
            <div><p className="text-[17px] font-black tabular">{tab === 'test' ? Math.ceil(remaining ?? 60) : Math.round(elapsed)}</p><p className="text-[8px] uppercase tracking-wider text-[var(--muted)]">{tab === 'test' ? 'left' : 'sec'}</p></div>
          </div>
        </div>
        <Progress value={target.length ? typed.length / target.length : 0} className="mt-3" />
        <p className="mt-1.5 text-[9px] text-[var(--muted)]">{tab === 'test' ? 'Type as much as you can in 60 seconds. Errors lower your accuracy but do not stop the clock.' : lesson.note}</p>
      </div>

      <div className="bento mt-3 p-3" aria-live="polite">
        <p className="select-none font-mono text-[13px] leading-[1.9] tracking-wide">
          {target.split('').map((ch, i) => {
            const state = i < typed.length ? (typed[i] === ch ? 'ok' : 'bad') : i === typed.length ? 'next' : 'todo';
            return <span key={i} className={
              state === 'ok' ? 'text-[var(--ok)]'
                : state === 'bad' ? 'rounded bg-[color-mix(in_srgb,var(--bad)_22%,transparent)] text-[var(--bad)]'
                  : state === 'next' ? 'rounded bg-[var(--accent)]/25 text-[var(--ink)] underline decoration-[var(--accent)] decoration-2 underline-offset-4'
                    : 'text-[var(--muted)]'
            }>{ch === ' ' && state === 'bad' ? '·' : ch}</span>;
          })}
        </p>
        <textarea
          ref={inputRef}
          value={typed}
          onChange={e => onChange(e.target.value)}
          onPaste={e => e.preventDefault()}
          disabled={!!finished}
          aria-label="Typing practice input"
          rows={2}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          placeholder="Start typing here — the timer begins with your first key."
          className="field mt-3 w-full resize-none font-mono text-[12px]"
        />
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {finished ? <Btn variant="grad" onClick={reset}><RotateCcw size={13} /> Try again</Btn> : <Btn onClick={reset}><RotateCcw size={13} /> Reset</Btn>}
          {tab === 'test' && <Btn variant="soft" onClick={() => { setTestSeed(s => s + 1); reset(); }}>New passage</Btn>}
          {finished && <Chip tone={finished.accuracy >= 95 ? 'ok' : finished.accuracy >= 85 ? 'warn' : 'bad'}>{finished.accuracy >= 95 ? 'Excellent accuracy' : finished.accuracy >= 85 ? 'Good — slow down slightly' : 'Accuracy first'}</Chip>}
        </div>
      </div>

      <Section title="Keyboard guide" className="mt-3">
        <div className="bento overflow-hidden p-1.5">
          {KEY_ROWS.map((row, r) => <div key={r} className="mb-1 flex justify-center gap-0.5 sm:gap-1">
            {row.map(k => <span key={k} className={`grid h-7 flex-1 max-w-[30px] min-w-0 place-items-center rounded-md border px-0.5 font-mono text-[10px] ${highlight === k ? 'border-[var(--accent)] bg-[var(--accent)]/25 text-[var(--ink)]' : 'border-white/10 bg-white/[.03] text-[var(--muted)]'}`}>{k}</span>)}
          </div>)}
          <div className="flex justify-center"><span className={`grid h-7 w-full max-w-[160px] place-items-center rounded-md border text-[9px] ${highlight === 'space' ? 'border-[var(--accent)] bg-[var(--accent)]/25 text-[var(--ink)]' : 'border-white/10 bg-white/[.03] text-[var(--muted)]'}`}>space</span></div>
        </div>
      </Section>

      {tab === 'lesson' && <Section title="Choose a drill">
        <div className="space-y-1.5">{LESSONS.map((l, i) => <button key={l.id} onClick={() => { setLessonIndex(i); reset(); }} className={`bento flex w-full items-center gap-2 p-2.5 text-left ${i === lessonIndex ? 'border-[var(--accent)]/50' : ''}`}>
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-white/[.06] text-[10px] font-bold">{i + 1}</span>
          <span className="min-w-0 flex-1"><span className="block truncate text-[11px] font-semibold">{l.name}</span><span className="block text-[9px] text-[var(--muted)]">{l.group} · {l.text.length} characters</span></span>
          {i === lessonIndex && <Chip tone="accent">selected</Chip>}
        </button>)}</div>
      </Section>}
    </div>}

    {tab === 'progress' && <div className="mt-3">
      <div className="grid grid-cols-3 gap-2">
        <div className="bento p-3 text-center"><Trophy size={15} className="mx-auto text-[var(--warn)]" /><p className="mt-1 text-xl font-black tabular">{stats.bestWpm}</p><p className="text-[8px] uppercase tracking-wider text-[var(--muted)]">best wpm</p></div>
        <div className="bento p-3 text-center"><Zap size={15} className="mx-auto text-[var(--accent-2)]" /><p className="mt-1 text-xl font-black tabular">{stats.bestAccuracy}%</p><p className="text-[8px] uppercase tracking-wider text-[var(--muted)]">best accuracy</p></div>
        <div className="bento p-3 text-center"><Timer size={15} className="mx-auto text-[var(--accent-2)]" /><p className="mt-1 text-xl font-black tabular">{avg}</p><p className="text-[8px] uppercase tracking-wider text-[var(--muted)]">avg (last 20)</p></div>
      </div>

      <Section title="WPM trend" className="mt-3">
        <div className="bento p-3">
          {trend.length ? <div className="flex h-24 items-end gap-1.5">{trend.map((s, i) => {
            const h = Math.max(6, Math.min(100, (s.wpm / Math.max(20, stats.bestWpm)) * 100));
            return <div key={i} className="flex-1 rounded-t bg-[var(--accent)]/70" style={{ height: `${h}%` }} title={`${s.wpm} WPM · ${s.accuracy}%`} />;
          })}</div> : <p className="py-6 text-center text-[10px] text-[var(--muted)]">Complete a drill and your trend appears here.</p>}
        </div>
      </Section>

      {worstKeys.length > 0 && <Section title="Keys to practise">
        <div className="bento flex flex-wrap gap-1.5 p-3">{worstKeys.map(([k, n]) => <Chip key={k} tone={n >= 5 ? 'bad' : n >= 2 ? 'warn' : 'muted'}>{k === 'space' ? 'space' : k} · {n}</Chip>)}</div>
        <p className="mt-1.5 px-0.5 text-[9px] leading-relaxed text-[var(--muted)]">Counts come from your own sessions: every mistyped expected character is recorded once.</p>
      </Section>}

      <Section title="Recent sessions">
        <div className="space-y-1.5">{stats.sessions.slice(0, 12).map((s, i) => <div key={i} className="bento bento-row p-2.5">
          <div className="min-w-0 flex-1"><p className="truncate text-[10.5px] font-semibold">{s.lesson}</p><p className="text-[9px] text-[var(--muted)]">{s.date} · {s.mode === 'test' ? 'timed test' : 'lesson'} · {fmtClock(s.seconds)}</p></div>
          <Chip tone={s.accuracy >= 95 ? 'ok' : s.accuracy >= 85 ? 'warn' : 'bad'}>{s.wpm} WPM · {s.accuracy}%</Chip>
        </div>)}</div>
        {!stats.sessions.length && <div className="bento p-4 text-center text-[10px] text-[var(--muted)]">No sessions yet. Start with the home-row drill and aim for accuracy before speed.</div>}
      </Section>

      <Btn className="mt-2 w-full" onClick={() => { setStats(EMPTY_STATS); toast('Typing history cleared'); }}>Clear typing history</Btn>
    </div>}

    <p className="mt-4 text-center text-[9px] text-[var(--muted)]">All typing data stays on this device and is included in {b('NOVA backups')}.</p>
  </ModuleShell>;
}
