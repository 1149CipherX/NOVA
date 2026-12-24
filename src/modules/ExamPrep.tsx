import { useEffect, useMemo, useState } from 'react';
import { Activity, BellRing, CalendarClock, CalendarPlus, Check, ExternalLink, Flame, Layers, NotebookPen, Plus, Search, Send, Sparkles, Target, Trash2, X } from 'lucide-react';
import { Btn, Chip, ModuleShell, Progress, Section, Tabs, useLocalState, type ModuleProps } from '@/components/ui';
import { SUBJECTS } from '@/data/subjects/study';
import { OFFICIAL_PAPER_SOURCES, OFFICIAL_PAST_PAPER_ARCHIVE, OFFICIAL_MODEL_PAPER_HUB } from '@/data/subjects/officialPaperSources';
import { addXp } from '@/lib/xp';
import { BLOOMS_EXAM_SYSTEM } from '@/data/subjects/moreStudySystems';
import { openExternalUrl } from '@/lib/androidBridge';
import {
  activateExamSeasonMode, addDateSheetEntry, buildDateSheetIcs, buildStudyNoticeForOthers,
  currentExamYear, EXAM_PHASE_BY_ID, EXAM_PHASE_LIST, FBISE_RESULT_PORTAL_URL, findNextPaper, getDateSheet, getDateSheetPresets,
  getResultSearchPresets, openExternalWebSearch, openInAppWebSearch, removeDateSheetEntry, scheduleDateSheetReminders, sendStudyUpdateToOthers,
  type DateSheetEntry, type StudyNoticeRecipient,
} from '@/lib/examModes';
import { addReminder, firePhaseNotification } from '@/lib/reminders';
import { getSettings, lsGet, saveSettings, type ExamSeasonMode } from '@/lib/storage';
import { computeSmartStudyPrescription, syncMissedQuestionsToSrs } from '@/lib/studyIntelligence';
import { dayKey, daysUntil, download, toast, uid } from '@/lib/utils';
import type { SrsCard } from '@/lib/srs';
import { useBrand } from '@/lib/brand';
import { cn } from '@/utils/cn';

// Confidence per unit: 0 Not started · 1 Weak · 2 Okay · 3 Strong
type Conf = 0 | 1 | 2 | 3;
type UnitState = { c: Conf; at: string };
type Progressmap = Record<string, UnitState>;
type Reason = 'Concept gap' | 'Careless' | 'Out of time' | 'Forgot fact';
type Mistake = { id: string; subject: string; text: string; fix: string; reason: Reason; date: string; mastered: boolean; inSrs?: boolean };

const CONF_LABEL = ['Not started', 'Weak', 'Okay', 'Strong'] as const;
const CONF_TONE = ['muted', 'bad', 'warn', 'ok'] as const;
const REASONS: Reason[] = ['Concept gap', 'Careless', 'Out of time', 'Forgot fact'];
const key = (sid: string, i: number) => `${sid}:${i}`;
type PlannerTask = { id: string; title: string; subject: string; due: string; priority: 'High' | 'Normal' | 'Low'; done: boolean; created: string };
const dateShift = (offset: number) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + offset); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
// Lower rank = study sooner: weak first, then untouched, then okay, then strong.
const rank = (c: Conf) => (c === 1 ? 0 : c === 0 ? 1 : c === 2 ? 2 : 3);

export default function ExamPrep({ onBack, onNavigate, target }: ModuleProps) {
  const brand = useBrand();
  const [examDate, setExamDate] = useLocalState<string>('nova_examprep_date', '');
  const [prog, setProg] = useLocalState<Progressmap>('nova_examprep_progress', {});
  const [mistakes, setMistakes] = useLocalState<Mistake[]>('nova_examprep_mistakes', []);
  const [cards, setCards] = useLocalState<SrsCard[]>('nova_srs_cards', []);
  const [tab, setTab] = useState<'focus' | 'datesheet' | 'week' | 'insights' | 'syllabus' | 'mistakes' | 'official'>(
    target === 'datesheet' || target === 'results' ? 'datesheet' : 'focus',
  );
  const [settings, setSettingsState] = useState(getSettings);
  const [dateSheet, setDateSheet] = useState<DateSheetEntry[]>(() => getDateSheet());
  const [dsSubject, setDsSubject] = useState(SUBJECTS[0]?.name ?? 'Computer Science');
  const [dsDate, setDsDate] = useState(() => getSettings().examDate || dayKey());
  const [dsTime, setDsTime] = useState('09:00');
  const [resultQuery, setResultQuery] = useState(() => getSettings().examResultQuery || `FBISE HSSC-II annual result ${currentExamYear()} date`);
  const [recipient, setRecipient] = useState<StudyNoticeRecipient>('parents');
  const [customNoticeNote, setCustomNoticeNote] = useState('');
  const [plannerTasks, setPlannerTasks] = useLocalState<PlannerTask[]>('nova_study_tasks', []);
  const [openSubject, setOpenSubject] = useState<string>(SUBJECTS[0]?.id ?? '');
  const [adding, setAdding] = useState(false);
  const [mSubject, setMSubject] = useState(SUBJECTS[0]?.id ?? '');
  const [mText, setMText] = useState('');
  const [mFix, setMFix] = useState('');
  const [mReason, setMReason] = useState<Reason>('Concept gap');
  const [showMastered, setShowMastered] = useState(false);

  useEffect(() => {
    const sync = () => {
      const s = getSettings();
      setSettingsState(s);
      setDateSheet(getDateSheet());
    };
    window.addEventListener('nova:settings', sync);
    window.addEventListener('nova:ls', sync);
    return () => {
      window.removeEventListener('nova:settings', sync);
      window.removeEventListener('nova:ls', sync);
    };
  }, []);
  useEffect(() => {
    if (target === 'datesheet' || target === 'results') setTab('datesheet');
  }, [target]);

  const examPhase: ExamSeasonMode = settings.examSeasonMode ?? 'off';
  const nextPaper = findNextPaper(dateSheet);
  const dateSheetPresets = useMemo(() => getDateSheetPresets(), []);
  const resultPresets = useMemo(() => getResultSearchPresets(), []);
  const noticePreview = buildStudyNoticeForOthers(examPhase, recipient, customNoticeNote);
  const switchPhase = (phase: ExamSeasonMode) => {
    activateExamSeasonMode(phase, { syncStudyFocus: phase === 'grinding', silent: phase === 'off' });
    setSettingsState(getSettings());
    if (phase === 'exams-near' || phase === 'done-results') setTab('datesheet');
  };

  const units = useMemo(() => SUBJECTS.flatMap(s => s.units.map((u, i) => ({ sid: s.id, sname: s.name, i, title: u.title, k: key(s.id, i) }))), []);
  const confOf = (k: string): Conf => prog[k]?.c ?? 0;
  const total = units.length;
  const strong = units.filter(u => confOf(u.k) === 3).length;
  const started = units.filter(u => confOf(u.k) > 0).length;
  // Readiness: weak counts 1/3, okay 2/3, strong 1 of a unit.
  const readiness = total ? units.reduce((a, u) => a + confOf(u.k) / 3, 0) / total : 0;

  const daysLeft = examDate ? Math.ceil((new Date(`${examDate}T00:00:00`).getTime() - new Date(`${dayKey()}T00:00:00`).getTime()) / 86400000) : null;
  const notStrong = total - strong;
  const weeksLeft = daysLeft !== null && daysLeft > 0 ? Math.max(1, Math.ceil(daysLeft / 7)) : null;
  const perWeek = weeksLeft ? Math.ceil(notStrong / weeksLeft) : null;

  const focus = useMemo(() => [...units]
    .filter(u => confOf(u.k) < 3)
    .sort((a, b) => rank(confOf(a.k)) - rank(confOf(b.k)) || (prog[a.k]?.at ?? '').localeCompare(prog[b.k]?.at ?? ''))
    .slice(0, 5), [units, prog]); // eslint-disable-line react-hooks/exhaustive-deps

  // A transparent, confidence-based 7-day plan. It uses only the learner's own unit ratings.
  const weekPlan = useMemo(() => {
    const queue = [...units].filter(u => confOf(u.k) < 3)
      .sort((a, b) => rank(confOf(a.k)) - rank(confOf(b.k)) || (prog[a.k]?.at ?? '').localeCompare(prog[b.k]?.at ?? ''))
      .slice(0, 14);
    return Array.from({ length: 7 }, (_, day) => ({
      date: dateShift(day),
      units: queue.slice(day * 2, day * 2 + 2),
    }));
  }, [units, prog]); // eslint-disable-line react-hooks/exhaustive-deps
  const addWeekToPlanner = () => {
    const additions: PlannerTask[] = [];
    for (const day of weekPlan) for (const unit of day.units) {
      const title = `Revise: ${unit.title}`;
      const exists = plannerTasks.some(t => t.title === title && t.subject === unit.sid && t.due === day.date);
      if (!exists) additions.push({ id: uid(), title, subject: unit.sid, due: day.date, priority: confOf(unit.k) === 1 ? 'High' : 'Normal', done: false, created: dayKey() });
    }
    if (additions.length) setPlannerTasks(prev => [...additions, ...prev].slice(0, 500));
    toast(additions.length ? 'Weekly plan added' : 'Plan already in Planner', { body: additions.length ? `${additions.length} revision task${additions.length === 1 ? '' : 's'} added to your Study Planner.` : 'No duplicate tasks were added.', moduleId: 'planner' });
  };

  const setConf = (k: string, c: Conf) => {
    if (c === 3 && confOf(k) !== 3) addXp(4, 'Unit mastered');
    setProg(p => ({ ...p, [k]: { c, at: dayKey() } }));
  };
  const cycle = (k: string) => setConf(k, ((confOf(k) + 1) % 4) as Conf);

  const addMistake = () => {
    if (!mText.trim()) return;
    setMistakes(m => [{ id: uid(), subject: mSubject, text: mText.trim(), fix: mFix.trim(), reason: mReason, date: dayKey(), mastered: false }, ...m].slice(0, 400));
    addXp(2, 'Mistake logged');
    setMText(''); setMFix(''); setAdding(false);
  };
  const toSrs = (m: Mistake) => {
    const now = new Date().toISOString();
    setCards(c => [...c, { id: uid(), subject: m.subject, front: m.text, back: m.fix || 'Review this concept in your notes.', ease: 2.5, interval: 0, reps: 0, lapses: 0, due: now, created: now }]);
    setMistakes(list => list.map(x => (x.id === m.id ? { ...x, inSrs: true } : x)));
    toast('Added to Review', { body: 'This mistake is now a spaced-repetition card.', moduleId: 'review' });
  };

  const visible = mistakes.filter(m => (showMastered ? m.mastered : !m.mastered));
  const openUnsynced = mistakes.filter(m => !m.mastered && !m.inSrs);
  const byReason = REASONS.map(r => ({ r, n: mistakes.filter(m => !m.mastered && m.reason === r).length })).filter(x => x.n > 0).sort((a, b) => b.n - a.n);
  const subjName = (id: string) => SUBJECTS.find(s => s.id === id)?.name ?? id;

  const syncAllMistakesToSrs = () => {
    if (!openUnsynced.length) { toast('All open mistakes are already in Review'); return; }
    const grouped = new Map<string, Mistake[]>();
    for (const m of openUnsynced) {
      const list = grouped.get(m.subject) ?? [];
      list.push(m);
      grouped.set(m.subject, list);
    }
    let added = 0;
    for (const [sid, list] of grouped.entries()) {
      added += syncMissedQuestionsToSrs(
        subjName(sid),
        list.map(m => ({ question: m.text, correct: m.fix || 'Review this concept in your notes.', why: m.reason })),
      );
    }
    setMistakes(list => list.map(x => (!x.mastered && !x.inSrs ? { ...x, inSrs: true } : x)));
    setCards(lsGet<SrsCard[]>('nova_srs_cards', []));
    toast(added > 0 ? `Synced ${added} card${added === 1 ? '' : 's'} to Review` : 'Matched existing Review cards', {
      body: 'Open flashcards in Review or Practice from Smart focus.',
      moduleId: 'review',
    });
  };

  const smartPrescription = useMemo(() => computeSmartStudyPrescription(), [mistakes, cards, prog]); // eslint-disable-line react-hooks/exhaustive-deps

  // Evidence-based revision signals: only learner-entered mistakes, confidence ratings,
  // and actual SRS review history are used. No exam prediction or inferred marks.
  const revisionInsights = useMemo(() => SUBJECTS.map(subject => {
    const subjectMistakes = mistakes.filter(m => m.subject === subject.id && !m.mastered);
    const subjectCards = cards.filter(c => c.subject === subject.id || c.subject === subject.short);
    const lapses = subjectCards.reduce((sum, card) => sum + card.lapses, 0);
    const reviewEvents = subjectCards.reduce((sum, card) => sum + card.reps + card.lapses, 0);
    const overdue = subjectCards.filter(card => new Date(card.due).getTime() <= Date.now()).length;
    const weakUnits = units.filter(unit => unit.sid === subject.id && confOf(unit.k) === 1).length;
    const untouchedUnits = units.filter(unit => unit.sid === subject.id && confOf(unit.k) === 0).length;
    const score = subjectMistakes.length * 3 + lapses * 2 + overdue * 2 + weakUnits + untouchedUnits * 0.5;
    const reasons = [
      subjectMistakes.length ? `${subjectMistakes.length} open mistake${subjectMistakes.length === 1 ? '' : 's'}` : '',
      lapses ? `${lapses} review lapse${lapses === 1 ? '' : 's'}` : '',
      overdue ? `${overdue} overdue card${overdue === 1 ? '' : 's'}` : '',
      weakUnits ? `${weakUnits} weak unit${weakUnits === 1 ? '' : 's'}` : '',
      untouchedUnits ? `${untouchedUnits} not-started unit${untouchedUnits === 1 ? '' : 's'}` : '',
    ].filter(Boolean);
    const action = subjectMistakes.length ? 'Revisit open mistakes and explain the correction from memory.'
      : overdue ? 'Complete the overdue Review cards before adding new material.'
      : lapses ? 'Practise the cards you previously marked Again; check why they were difficult.'
      : weakUnits ? 'Revise weak units, then test yourself without notes.'
      : 'Start with one not-yet-rated unit and a short practice session.';
    return { id: subject.id, name: subject.name, short: subject.short, score, reasons, action, mistakes: subjectMistakes.length, lapses, overdue, weakUnits, untouchedUnits, reviewEvents };
  }).filter(item => item.score > 0).sort((a, b) => b.score - a.score || a.name.localeCompare(b.name)), [mistakes, cards, units, prog]); // eslint-disable-line react-hooks/exhaustive-deps

  return <ModuleShell title="Exam Prep" sub="Countdown · syllabus tracker · FBISE paper sources" onBack={onBack} icon={<CalendarClock size={18} />}>
    <div className="bento bento-hero mb-3 p-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="micro">{daysLeft === null ? 'SET YOUR EXAM DATE' : daysLeft > 0 ? 'DAYS TO YOUR EXAM' : daysLeft === 0 ? 'EXAM DAY' : 'EXAM DATE PASSED'}</p>
          <p className="mt-1 text-3xl font-black">{daysLeft === null ? '—' : daysLeft > 0 ? daysLeft : daysLeft === 0 ? 'Today' : 'Done'}</p>
          {perWeek !== null && <p className="mt-1 text-[10px] text-[var(--muted)]">About {perWeek} unit{perWeek === 1 ? '' : 's'}/week to reach Strong on all {notStrong} remaining</p>}
        </div>
        <div className="grid h-14 w-14 place-items-center rounded-2xl bg-white/10"><Target size={25} /></div>
      </div>
      <Progress value={readiness} className="mt-3" />
      <div className="mt-2 flex justify-between text-[10px] text-[var(--muted)]"><span>Readiness {Math.round(readiness * 100)}% (self-rated)</span><span>{strong}/{total} strong · {started}/{total} started</span></div>
      <div className="mt-3 flex items-center gap-2">
        <input aria-label="Exam start date" type="date" value={examDate} onChange={e => setExamDate(e.target.value)} className="field w-40" />
        <span className="text-[10px] text-[var(--muted)]">Enter the date from your datesheet</span>
      </div>
    </div>

    <div className="bento mb-3 p-3">
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--accent-2)]">
          <Flame size={13} /> Exam Season Modes
        </p>
        <Chip tone={examPhase === 'off' ? 'muted' : examPhase === 'done-results' ? 'ok' : examPhase === 'during-exams' ? 'bad' : 'warn'}>
          {examPhase === 'off' ? 'Standard' : EXAM_PHASE_BY_ID[examPhase].label}
        </Chip>
      </div>
      <div className="flex flex-wrap gap-1" role="group" aria-label="Exam season phase">
        <button
          type="button"
          onClick={() => switchPhase('off')}
          className={cn('rounded-lg border px-2 py-1 text-[9.5px] font-bold', examPhase === 'off' ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}
        >
          Off
        </button>
        {EXAM_PHASE_LIST.map(p => (
          <button
            key={p.id}
            type="button"
            onClick={() => switchPhase(p.id)}
            className={cn('rounded-lg border px-2 py-1 text-[9.5px] font-bold', examPhase === p.id ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}
          >
            {p.shortLabel}
          </button>
        ))}
      </div>
      {examPhase !== 'off' && (
        <div className="mt-2.5 rounded-xl border border-white/10 bg-white/[.03] p-2.5">
          <p className="text-[10.5px] font-semibold" style={{ color: EXAM_PHASE_BY_ID[examPhase].accent }}>
            {EXAM_PHASE_BY_ID[examPhase].badge} · {EXAM_PHASE_BY_ID[examPhase].studyFocusHint}
          </p>
          {examPhase === 'exams-near' && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              <Btn small variant="grad" onClick={() => openInAppWebSearch(dateSheetPresets[0].query, onNavigate)}>
                <Search size={12} /> Web Search Date Sheet
              </Btn>
              <Btn small variant="soft" onClick={() => void openExternalWebSearch(dateSheetPresets[0].query)}>
                <ExternalLink size={12} /> Outside Browser
              </Btn>
              <Btn small onClick={() => setTab('datesheet')}><CalendarPlus size={12} /> Build Date Sheet</Btn>
            </div>
          )}
          {examPhase === 'grinding' && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              <Btn
                small
                variant="grad"
                onClick={() => {
                  const nextStudy = settings.contentMode !== 'study';
                  saveSettings({ ...settings, contentMode: nextStudy ? 'study' : 'all', focusMode: nextStudy });
                  toast(nextStudy ? 'Study Focus enabled for Grinding' : 'Restored All Modules');
                }}
              >
                {settings.contentMode === 'study' ? 'Study Focus: ON' : 'Lock Study Focus'}
              </Btn>
              <Btn small variant="soft" onClick={() => onNavigate('system')}>Pomodoro 50/10</Btn>
              <Btn
                small
                onClick={() => void sendStudyUpdateToOthers('grinding', recipient, customNoticeNote).then(res => toast(res.status === 'copied' ? 'Grinding status copied' : 'Shared study update', { body: res.text.slice(0, 90) }))}
              >
                <Send size={12} /> Notify Others
              </Btn>
            </div>
          )}
          {examPhase === 'during-exams' && (
            <div className="mt-2 space-y-1.5">
              <p className="text-[10px] text-[var(--muted)]">
                Next paper: <b className="text-[var(--ink)]">{nextPaper ? `${nextPaper.subject} · ${nextPaper.date} (${nextPaper.time})` : `${examDate || settings.examDate} (add subjects in Date Sheet)`}</b>
              </p>
              <div className="flex flex-wrap gap-1.5">
                <Btn small variant="grad" onClick={() => onNavigate('formulas', 'arena')}>Formula Vault</Btn>
                <Btn small variant="soft" onClick={() => onNavigate('exam', 'weak')}>Weak-Topic Drill</Btn>
                <Btn small variant="soft" onClick={() => setTab('mistakes')}>Open Mistakes</Btn>
                <Btn
                  small
                  onClick={() => void sendStudyUpdateToOthers('during-exams', recipient, customNoticeNote).then(res => toast(res.status === 'copied' ? 'Exam notice copied' : 'Shared exam status', { body: res.text.slice(0, 90) }))}
                >
                  <Send size={12} /> Notify Others
                </Btn>
              </div>
            </div>
          )}
          {examPhase === 'done-results' && (
            <div className="mt-2 space-y-2">
              <div className="flex gap-1.5">
                <input
                  value={resultQuery}
                  onChange={e => {
                    setResultQuery(e.target.value);
                    saveSettings({ ...getSettings(), examResultQuery: e.target.value });
                  }}
                  aria-label="Result web search query"
                  className="field h-8 flex-1 text-[10.5px]"
                  placeholder={`FBISE HSSC-II result ${currentExamYear()} expected date`}
                />
                <Btn small variant="grad" onClick={() => openInAppWebSearch(resultQuery || `FBISE HSSC-II result ${currentExamYear()} date`, onNavigate)}>
                  <Search size={12} /> Search Web
                </Btn>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <Btn small variant="soft" onClick={() => void openExternalWebSearch(resultQuery || `FBISE HSSC-II result ${currentExamYear()} date`)}>
                  <ExternalLink size={12} /> Outside Browser
                </Btn>
                <Btn small onClick={() => void openExternalUrl(FBISE_RESULT_PORTAL_URL)}>FBISE Result Portal</Btn>
                <Btn
                  small
                  onClick={() => {
                    const tomorrow = new Date(Date.now() + 24 * 3600000).toISOString();
                    addReminder({
                      title: 'When is the result? Check FBISE update',
                      body: `Web search: ${resultQuery || `FBISE HSSC-II result ${currentExamYear()}`}`,
                      at: tomorrow,
                      urgency: 'hard',
                      moduleId: 'examprep',
                      target: 'results',
                    });
                    firePhaseNotification('Result Watch Alert Armed', `Query saved: "${resultQuery}". Scheduled check reminder for tomorrow.`, 'nova-result-watch', 'examprep', 'results');
                  }}
                >
                  <BellRing size={12} /> Result Alert
                </Btn>
                <Btn
                  small
                  onClick={() => void sendStudyUpdateToOthers('done-results', recipient, customNoticeNote).then(res => toast(res.status === 'copied' ? 'Exams-done message copied' : 'Shared exams-done update', { body: res.text.slice(0, 90) }))}
                >
                  <Send size={12} /> Tell Others
                </Btn>
              </div>
            </div>
          )}
        </div>
      )}
    </div>

    <Tabs tabs={[{ id: 'focus', label: "Today's focus" }, { id: 'datesheet', label: 'Date Sheet & Notices' }, { id: 'week', label: '7-day plan' }, { id: 'insights', label: 'Smart focus' }, { id: 'syllabus', label: 'Syllabus' }, { id: 'mistakes', label: 'Mistakes' }, { id: 'official', label: 'Official papers' }]} active={tab} onChange={setTab} />

    {tab === 'datesheet' && <div className="mt-3 space-y-3">
      <div className="bento p-3">
        <p className="text-[12px] font-bold">Find Official Date Sheet &amp; Result Dates (Web Search)</p>
        <p className="mt-0.5 text-[9.5px] text-[var(--muted)]">{brand('Run live web searches inside NOVA Browser or your device browser — your local study data stays private offline.')}</p>
        <div className="mt-2 space-y-1.5">
          {dateSheetPresets.map(p => (
            <div key={p.query} className="flex items-center justify-between gap-2 rounded-lg bg-white/[.04] px-2.5 py-1.5">
              <span className="min-w-0 flex-1 truncate text-[10.5px] font-semibold">{p.label}</span>
              <Btn small variant="soft" onClick={() => openInAppWebSearch(p.query, onNavigate)}><Search size={11} /> Search</Btn>
              <Btn small onClick={() => void openExternalWebSearch(p.query)} ariaLabel={`Open outside search for ${p.label}`}><ExternalLink size={11} /></Btn>
            </div>
          ))}
          {resultPresets.map(p => (
            <div key={p.query} className="flex items-center justify-between gap-2 rounded-lg bg-white/[.04] px-2.5 py-1.5">
              <span className="min-w-0 flex-1 truncate text-[10.5px] font-semibold text-[var(--ok)]">{p.label}</span>
              <Btn small variant="soft" onClick={() => openInAppWebSearch(p.query, onNavigate)}><Search size={11} /> Search</Btn>
              <Btn small onClick={() => void openExternalWebSearch(p.query)} ariaLabel={`Open outside search for ${p.label}`}><ExternalLink size={11} /></Btn>
            </div>
          ))}
        </div>
      </div>

      <div className="bento p-3">
        <div className="mb-2 flex items-center justify-between">
          <p className="text-[12px] font-bold">My Exam Date Sheet ({dateSheet.length})</p>
          {nextPaper && <Chip tone="warn">Next: {nextPaper.subject} ({daysUntil(nextPaper.date)}d)</Chip>}
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <select aria-label="Date sheet subject" value={dsSubject} onChange={e => setDsSubject(e.target.value)} className="field col-span-2 text-[11px]">
            {SUBJECTS.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
            <option value="Practical / Viva">Practical / Viva</option>
          </select>
          <input aria-label="Paper date" type="date" value={dsDate} onChange={e => setDsDate(e.target.value)} className="field text-[11px]" />
          <input aria-label="Paper start time" type="time" value={dsTime} onChange={e => setDsTime(e.target.value)} className="field text-[11px]" />
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <Btn
            small
            variant="grad"
            onClick={() => {
              if (!dsDate) return;
              const updated = addDateSheetEntry({ subject: dsSubject, date: dsDate, time: dsTime || '09:00' });
              setDateSheet(updated);
              setExamDate(updated[0]?.date ?? dsDate);
              toast('Paper added to Date Sheet', { body: `${dsSubject} on ${dsDate} at ${dsTime || '09:00'}` });
            }}
          >
            <Plus size={12} /> Add paper
          </Btn>
          {dateSheet.length > 0 && (
            <>
              <Btn
                small
                variant="soft"
                onClick={() => {
                  const n = scheduleDateSheetReminders(dateSheet);
                  toast(n > 0 ? `Scheduled ${n} exam reminders` : 'All upcoming papers already scheduled');
                }}
              >
                <BellRing size={12} /> Queue reminders
              </Btn>
              <Btn
                small
                onClick={() => {
                  download(`nova-datesheet-${dayKey()}.ics`, buildDateSheetIcs(dateSheet), 'text/calendar');
                  toast('Date Sheet .ics exported', { body: 'Import into your phone Calendar for closed-app exam alarms.' });
                }}
              >
                <CalendarPlus size={12} /> Export .ics
              </Btn>
            </>
          )}
        </div>
        {dateSheet.length > 0 && (
          <div className="mt-2.5 space-y-1.5">
            {dateSheet.map(item => (
              <div key={item.id} className="flex items-center justify-between gap-2 rounded-lg bg-white/[.04] px-2.5 py-2">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11px] font-semibold">{item.subject}</p>
                  <p className="text-[9.5px] text-[var(--muted)]">{item.date} · {item.time}</p>
                </div>
                <Chip tone={item.date < dayKey() ? 'ok' : daysUntil(item.date) <= 2 ? 'bad' : 'info'}>
                  {item.date < dayKey() ? 'Done' : daysUntil(item.date) === 0 ? 'Today' : `${daysUntil(item.date)}d`}
                </Chip>
                <button
                  type="button"
                  aria-label={`Remove ${item.subject} paper`}
                  onClick={() => setDateSheet(removeDateSheetEntry(item.id))}
                  className="p-1 text-[var(--muted)]"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bento p-3">
        <p className="text-[12px] font-bold">Notifications to Others (Around Studies)</p>
        <p className="mt-0.5 text-[9.5px] text-[var(--muted)]">Keep parents, friends, or study partners updated around your exam phase &amp; study blocks.</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {([
            ['parents', 'Parents / Family'],
            ['friends', 'Friends / Peers'],
            ['study-group', 'Study Group'],
          ] as [StudyNoticeRecipient, string][]).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setRecipient(id)}
              className={cn('rounded-lg border px-2.5 py-1 text-[9.5px] font-bold', recipient === id ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}
            >
              {label}
            </button>
          ))}
        </div>
        <input
          value={customNoticeNote}
          onChange={e => setCustomNoticeNote(e.target.value)}
          placeholder="Optional note (e.g. free after 5 PM, exam room #4)"
          aria-label="Custom study status note"
          className="field mt-2 w-full text-[10.5px]"
        />
        <p className="mt-2 rounded-lg bg-white/[.03] p-2 text-[10px] leading-relaxed text-[var(--muted)]">{noticePreview.text}</p>
        <Btn
          small
          variant="grad"
          className="mt-2 w-full"
          onClick={() => void sendStudyUpdateToOthers(examPhase, recipient, customNoticeNote).then(res => {
            toast(res.status === 'copied' ? 'Study status copied to clipboard' : 'Shared study update', { body: noticePreview.title });
          })}
        >
          <Send size={12} /> Share / Notify {recipient === 'parents' ? 'Parents' : recipient === 'friends' ? 'Friends' : 'Study Group'}
        </Btn>
      </div>
    </div>}

    {tab === 'focus' && <div className="mt-3">
      <Section title="Study these next" right={<span className="text-[10px] text-[var(--muted)]">weak first</span>}>
        {focus.length === 0 ? <div className="bento p-4 text-center text-[11px] text-[var(--muted)]">Every unit is rated Strong. Keep it fresh with Exam Hall papers and Review cards.</div> :
          <div className="space-y-2">{focus.map(u => <div key={u.k} className="bento flex items-center gap-2 p-3">
            <div className="min-w-0 flex-1"><p className="truncate text-[12px] font-semibold">{u.title}</p><p className="text-[10px] text-[var(--muted)]">{u.sname}</p></div>
            <Chip tone={CONF_TONE[confOf(u.k)]}>{CONF_LABEL[confOf(u.k)]}</Chip>
            <Btn small variant="soft" ariaLabel={`Mark ${u.title} as Strong`} onClick={() => setConf(u.k, 3)}><Check size={13} /></Btn>
          </div>)}</div>}
      </Section>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Btn variant="grad" onClick={() => onNavigate('exam', 'weak')}>Start Weak-Topic Drill</Btn>
        <Btn variant="soft" onClick={() => onNavigate('exam')}>Take a timed paper</Btn>
        <Btn className="col-span-2" onClick={() => onNavigate('review')}><Layers size={14} /> Review cards</Btn>
      </div>
      <details className="bento mt-3 p-3">
        <summary className="cursor-pointer text-[11.5px] font-bold text-[var(--accent-2)]">
          Bloom’s 30/50/20 Strategy &amp; “Scannable Paper” System
        </summary>
        <div className="mt-2.5 space-y-2">
          <div className="space-y-1">
            {BLOOMS_EXAM_SYSTEM.levels.map(l => (
              <div key={l.name} className="rounded-lg bg-white/[.035] px-2.5 py-1.5 text-[10px]">
                <b className="text-[var(--accent-2)]">{l.name}</b> <span className="text-[var(--muted)]">({l.cue}):</span> {l.strategy}
              </div>
            ))}
          </div>
          <div className="space-y-1 border-t border-white/10 pt-2">
            {BLOOMS_EXAM_SYSTEM.scannableRules.map(r => (
              <p key={r.title} className="text-[10px] leading-relaxed">
                <b className="text-[var(--ok)]">✓ {r.title}:</b> <span className="text-[var(--muted)]">{r.detail}</span>
              </p>
            ))}
          </div>
        </div>
      </details>
      <p className="mt-3 text-[10px] leading-relaxed text-[var(--muted)]">Readiness comes only from the confidence ratings you set. Tap the check to mark a unit Strong once you can answer past-paper questions on it without notes.</p>
    </div>}

    {tab === 'week' && <div className="mt-3">
      <div className="bento mb-3 p-3"><p className="text-[12px] font-semibold">Your next seven days</p><p className="mt-1 text-[10px] leading-relaxed text-[var(--muted)]">Up to two units per day, prioritised from your own confidence ratings: Weak first, then Not started, then Okay. Strong units are left out. This is a suggested workload, not an official FBISE timetable.</p><div className="mt-3 flex items-center justify-between"><Chip tone="info">{weekPlan.reduce((n, d) => n + d.units.length, 0)} suggested sessions</Chip><Btn small variant="grad" onClick={addWeekToPlanner}>Add to Study Planner</Btn></div></div>
      {weekPlan.map((day, index) => <div key={day.date} className="bento mb-2 p-3"><div className="mb-2 flex items-center justify-between"><p className="text-[11px] font-semibold">{index === 0 ? 'Today' : new Date(`${day.date}T12:00:00`).toLocaleDateString(undefined, { weekday: 'long' })}</p><span className="text-[9px] text-[var(--muted)]">{day.date}</span></div>{day.units.length ? <div className="space-y-2">{day.units.map(unit => <div key={unit.k} className="flex items-center justify-between gap-2 rounded-lg bg-white/[.04] p-2"><div className="min-w-0"><p className="text-[11px] font-medium">{unit.title}</p><p className="text-[9px] text-[var(--muted)]">{unit.sname}</p></div><Chip tone={CONF_TONE[confOf(unit.k)]}>{CONF_LABEL[confOf(unit.k)]}</Chip></div>)}</div> : <p className="text-[10px] text-[var(--muted)]">No additional units queued. Revisit your Strong topics with practice papers.</p>}</div>)}
      <p className="mt-2 text-[9px] text-[var(--muted)]">The plan recalculates when you update unit confidence. Adding it to Planner creates dated tasks; existing matching tasks are not duplicated.</p>
    </div>}

    {tab === 'insights' && <div className="mt-3 space-y-2.5">
      <div className="bento border-[var(--accent)]/25 p-3">
        <div className="flex items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 text-[12px] font-semibold"><Activity size={13} className="text-[var(--accent-2)]" /> Cross-Module Readiness</p>
          <Chip tone="accent">{smartPrescription.crossModuleReadinessPct}% ready</Chip>
        </div>
        <Progress value={smartPrescription.crossModuleReadinessPct / 100} className="mt-2" />
        <p className="mt-1.5 text-[10px] font-semibold text-[var(--ink)]">{smartPrescription.topAction.title}</p>
        <p className="text-[9.5px] leading-relaxed text-[var(--muted)]">{smartPrescription.topAction.subtitle}</p>
        {smartPrescription.recommendations.length > 0 && (
          <div className="mt-2.5 space-y-1.5">
            {smartPrescription.recommendations.slice(0, 3).map(rec => (
              <div key={rec.id} className="flex items-center justify-between gap-2 rounded-lg bg-white/[.04] px-2.5 py-2">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11px] font-semibold">{rec.title}</p>
                  <p className="flex items-center gap-1 truncate text-[9px] text-[var(--accent-2)]">
                    <Sparkles size={9} /> Why recommended: {rec.reason}
                  </p>
                </div>
                <Btn small variant="soft" onClick={() => onNavigate(rec.module, rec.target)}>Go →</Btn>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bento mb-3 p-3">
        <p className="text-[12px] font-semibold">What deserves your attention?</p>
        <p className="mt-1 text-[10px] leading-relaxed text-[var(--muted)]">Subjects are ranked using your open mistake log, actual Review-card lapses and due dates, plus your own syllabus confidence ratings. This is a revision aid, not a prediction of exam marks or paper content.</p>
        <div className="mt-2 flex flex-wrap gap-1.5"><Chip tone="info">{mistakes.filter(m => !m.mastered).length} open mistakes</Chip><Chip tone="warn">{cards.reduce((n, c) => n + c.lapses, 0)} card lapses</Chip><Chip>{cards.filter(c => new Date(c.due).getTime() <= Date.now()).length} cards due</Chip></div>
      </div>
      {revisionInsights.length ? <div className="space-y-2">{revisionInsights.map((item, index) => <div key={item.id} className="bento p-3">
        <div className="flex items-center justify-between gap-2"><div className="min-w-0"><p className="text-[12px] font-semibold">{index + 1}. {item.name}</p><p className="text-[9px] text-[var(--muted)]">{item.reviewEvents} recorded review responses</p></div><Chip tone={index === 0 ? 'warn' : 'info'}>{index === 0 ? 'Top priority' : 'Review'}</Chip></div>
        <div className="mt-2 flex flex-wrap gap-1">{item.reasons.map(reason => <Chip key={reason}>{reason}</Chip>)}</div>
        <p className="mt-2 text-[10px] leading-relaxed text-[var(--muted)]">{item.action}</p>
        <div className="mt-2 flex gap-2"><Btn small variant="soft" onClick={() => setTab('mistakes')}>Open mistakes</Btn><Btn small onClick={() => onNavigate('review')}><Layers size={12} /> Review cards</Btn></div>
      </div>)}</div> : <div className="bento p-4 text-center"><p className="text-[12px] font-semibold">Not enough activity yet</p><p className="mt-1 text-[10px] leading-relaxed text-[var(--muted)]">Rate your syllabus units, log mistakes after practice papers, and grade Review cards. {brand('NOVA will build recommendations from that saved activity.')}</p><div className="mt-3 flex justify-center gap-2"><Btn small variant="soft" onClick={() => setTab('syllabus')}>Rate syllabus</Btn><Btn small onClick={() => onNavigate('review')}>Review cards</Btn></div></div>}
    </div>}

    {tab === 'syllabus' && <div className="mt-3 space-y-2">
      {SUBJECTS.map(s => {
        const us = units.filter(u => u.sid === s.id);
        const pct = us.length ? us.reduce((a, u) => a + confOf(u.k) / 3, 0) / us.length : 0;
        const open = openSubject === s.id;
        return <div key={s.id} className="bento p-3">
          <button className="w-full text-left" onClick={() => setOpenSubject(open ? '' : s.id)} aria-expanded={open}>
            <div className="flex justify-between text-[12px] font-semibold"><span>{s.name}</span><span>{Math.round(pct * 100)}%</span></div>
            <Progress value={pct} className="mt-2" />
          </button>
          {open && <div className="mt-3 space-y-1.5">{us.map(u => <button key={u.k} onClick={() => cycle(u.k)} className="flex w-full items-center justify-between gap-2 rounded-lg bg-white/[.04] px-3 py-2 text-left active:scale-[.99]">
            <span className="text-[11px]">{u.title}</span><Chip tone={CONF_TONE[confOf(u.k)]}>{CONF_LABEL[confOf(u.k)]}</Chip>
          </button>)}<p className="pt-1 text-[9px] text-[var(--muted)]">Tap a unit to cycle: Not started → Weak → Okay → Strong.</p></div>}
        </div>;
      })}
    </div>}

    {tab === 'official' && <div className="mt-3 space-y-3">
      <div className="bento p-3">
        <p className="text-[12px] font-semibold">FBISE official paper sources</p>
        <p className="mt-1 text-[10px] leading-relaxed text-[var(--muted)]">These links open documents hosted by FBISE. Model papers explain the published format and assessment framework; they are not past-paper predictions and do not guarantee the exact 2027 paper. Always confirm the scheme and subject notice that applies to your registration.</p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Btn small variant="grad" onClick={() => void openExternalUrl(OFFICIAL_MODEL_PAPER_HUB)}>FBISE model-paper hub</Btn>
          <Btn small onClick={() => void openExternalUrl(OFFICIAL_PAST_PAPER_ARCHIVE)}>Past-paper archive</Btn>
        </div>
      </div>
      {OFFICIAL_PAPER_SOURCES.map(source => <div key={source.id} className="bento p-3">
        <div className="flex items-start justify-between gap-2"><div className="min-w-0"><p className="text-[12px] font-semibold">{source.subject}</p><p className="mt-0.5 text-[10px] text-[var(--muted)]">{source.title}</p></div><Chip tone={source.kind === 'Model paper + assessment framework' ? 'ok' : 'info'}>{source.year}</Chip></div>
        <p className="mt-2 text-[9px] text-[var(--muted)]">{source.scheme}</p>
        <p className="mt-1 text-[10px] leading-relaxed">{source.note}</p>
        <Btn small className="mt-2 w-full" onClick={() => void openExternalUrl(source.url)}>Open official FBISE source</Btn>
      </div>)}
      <div className="bento p-3"><p className="text-[11px] font-semibold">Important for 2026–27</p><p className="mt-1 text-[10px] leading-relaxed text-[var(--muted)]">FBISE publishes different curriculum and scheme versions. For example, its Mathematics notice states that the older Curriculum 2006 model paper was for Annual 2025 only, with Curriculum 2022–23 assessment applying from Annual 2026 onward. Check the title page and latest notice before using any downloaded paper.</p></div>
    </div>}

    {tab === 'mistakes' && <div className="mt-3">
      <div className="mb-3 flex flex-wrap gap-2">
        <Btn variant="grad" onClick={() => setAdding(true)}><Plus size={14} /> Log a mistake</Btn>
        <Btn onClick={() => setShowMastered(v => !v)}>{showMastered ? 'Show open' : 'Show mastered'}</Btn>
        {openUnsynced.length > 0 && (
          <Btn small variant="soft" onClick={syncAllMistakesToSrs}>
            <Layers size={13} /> Sync All Open to Review ({openUnsynced.length})
          </Btn>
        )}
      </div>
      {byReason.length > 0 && <div className="mb-3 flex flex-wrap gap-1.5">{byReason.map(x => <Chip key={x.r} tone="info">{x.r} · {x.n}</Chip>)}</div>}
      <div className="space-y-2">
        {visible.map(m => <div key={m.id} className="bento p-3">
          <div className="flex items-start gap-2">
            <div className="min-w-0 flex-1">
              <p className="text-[12px] font-semibold">{m.text}</p>
              {m.fix && <p className="mt-1 text-[11px] text-[var(--muted)]">✓ {m.fix}</p>}
              <div className="mt-2 flex flex-wrap gap-1"><Chip tone="accent">{subjName(m.subject)}</Chip><Chip tone="warn">{m.reason}</Chip><Chip>{m.date}</Chip></div>
            </div>
            <button aria-label="Delete mistake" onClick={() => setMistakes(l => l.filter(x => x.id !== m.id))} className="p-1 text-[var(--muted)]"><Trash2 size={14} /></button>
          </div>
          <div className="mt-2 flex gap-2">
            <Btn small variant="soft" onClick={() => { if (!m.mastered) addXp(3, 'Mistake mastered'); setMistakes(l => l.map(x => x.id === m.id ? { ...x, mastered: !x.mastered } : x)); }}>{m.mastered ? 'Reopen' : 'Mark mastered'}</Btn>
            {!m.inSrs ? <Btn small onClick={() => toSrs(m)}><Layers size={13} /> Add to Review</Btn> : <Chip tone="ok">In Review</Chip>}
          </div>
        </div>)}
        {visible.length === 0 && <div className="bento p-4 text-center text-[11px] text-[var(--muted)]">{showMastered ? 'Nothing mastered yet.' : 'No open mistakes. After every paper, log what you got wrong so you stop repeating it.'}</div>}
      </div>
      {adding && <div className="bento mt-3 space-y-2 p-3">
        <div className="flex items-center justify-between"><b className="text-[12px]"><NotebookPen size={13} className="mr-1 inline" />New mistake</b><button aria-label="Close" onClick={() => setAdding(false)}><X size={16} /></button></div>
        <select className="field" aria-label="Subject" value={mSubject} onChange={e => setMSubject(e.target.value)}>{SUBJECTS.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
        <input className="field" placeholder="Question or topic you got wrong" value={mText} onChange={e => setMText(e.target.value)} />
        <input className="field" placeholder="Correct answer / what to remember (optional)" value={mFix} onChange={e => setMFix(e.target.value)} />
        <select className="field" aria-label="Why was it wrong" value={mReason} onChange={e => setMReason(e.target.value as Reason)}>{REASONS.map(r => <option key={r}>{r}</option>)}</select>
        <Btn variant="grad" className="w-full" disabled={!mText.trim()} onClick={addMistake}>Save mistake</Btn>
      </div>}
    </div>}
    <p className="mt-4 text-center text-[9px] text-[var(--muted)]">{brand('Stored on this device and included in NOVA backups.')}</p>
  </ModuleShell>;
}
