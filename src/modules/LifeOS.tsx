import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Bell, Bookmark, CalendarDays, Check, Circle, ClipboardList, FileAudio, Flag, Mic, Pin, Plus, RotateCcw, Sparkles, Square, Target, Trash2 } from 'lucide-react';
import { Btn, Chip, Modal, ModuleShell, Progress, Section, useLocalState, type ModuleProps } from '@/components/ui';
import { buildAgenda, collectAgendaItems, toDateKey, isDateKey, type AgendaItem, type AgendaStudyTask, type Priority } from '@/lib/agenda';
import { getReminders, type Reminder } from '@/lib/reminders';
import { goalPace, routineHeat, routineStreak, shiftDay, weeklySummary } from '@/lib/lifeStats';
import { GoalPaceNote, HeatStrip, MonthCalendar, StreakBadge, TemplatePicker, WeeklyStats } from '@/components/LifePanels';
import { deleteLifeAudioBlob, loadLifeAudioUrl, saveLifeAudioBlob } from '@/lib/lifeOsAudio';
import { clearMediaSessionControls, syncMediaSessionControls } from '@/lib/mediaPlayer';
import { toast } from '@/lib/utils';
import { useBrand } from '@/lib/brand';
import type { LifeTemplate } from '@/data/knowledge/lifeTemplates';

type Goal = { id: string; title: string; area: string; target: number; progress: number; due?: string };
type ProjectTask = { id: string; title: string; done: boolean; due?: string; priority?: Priority; doneAt?: string };
type Project = { id: string; title: string; area: string; tasks: ProjectTask[] };
type Routine = { id: string; title: string; area: string };
type OccasionKind = 'Anniversary' | 'Birthday' | 'Last Exam' | 'Graduation' | 'Achievement' | 'Other Days';
type HighNote = {
  id: string;
  title: string;
  body: string;
  occasion: OccasionKind;
  customLabel?: string;
  date: string;
  pinned?: boolean;
  audioId?: string;
  audioName?: string;
  audioDurationSec?: number;
  createdAt: string;
};
type LifeData = {
  goals: Goal[];
  projects: Project[];
  routines: Routine[];
  checks: Record<string, string[]>;
  reflections: Record<string, string>;
  notes?: HighNote[];
};

const KEY = 'nova_life_os_v1';
const empty: LifeData = { goals: [], projects: [], routines: [], checks: {}, reflections: {}, notes: [] };
const dateKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const todayKey = () => dateKey(new Date());
const weekKey = () => { const d = new Date(); const day = (d.getDay() + 6) % 7; d.setDate(d.getDate() - day); return dateKey(d); };
const uid = () => Math.random().toString(36).slice(2, 10);
const areas = ['Personal', 'Study', 'Health', 'Work', 'Home', 'Creative'];
const OCCASIONS: OccasionKind[] = ['Anniversary', 'Birthday', 'Last Exam', 'Graduation', 'Achievement', 'Other Days'];

function daysBadge(dateStr: string, todayStr: string): string {
  if (!isDateKey(dateStr)) return '';
  const diff = Math.round((new Date(`${dateStr}T12:00:00`).getTime() - new Date(`${todayStr}T12:00:00`).getTime()) / 86400000);
  if (diff === 0) return 'Today';
  if (diff > 0) return `In ${diff} day${diff === 1 ? '' : 's'}`;
  const ago = Math.abs(diff);
  return `${ago} day${ago === 1 ? '' : 's'} ago`;
}

function NoteAudioPlayer({ audioId, name }: { audioId: string; name?: string }) {
  const b = useBrand();
  const [url, setUrl] = useState<string | null>(null);
  const [missing, setMissing] = useState(false);
  useEffect(() => {
    let mounted = true;
    let objUrl: string | null = null;
    setMissing(false);
    void loadLifeAudioUrl(audioId).then(u => {
      if (!mounted) { if (u) URL.revokeObjectURL(u); return; }
      if (!u) { setMissing(true); return; }
      objUrl = u;
      setUrl(u);
    });
    return () => { mounted = false; if (objUrl) URL.revokeObjectURL(objUrl); };
  }, [audioId]);
  if (missing) return <p className="mt-1.5 text-[9.5px] font-semibold text-[var(--warn)]">Audio clip missing on this device (exported before audio-backup support or cleared).</p>;
  if (!url) return <p className="mt-1.5 text-[9.5px] text-[var(--muted)]">Loading voice/audio attachment…</p>;
  return (
    <div className="mt-2 rounded-xl border border-white/10 bg-black/15 p-2">
      {name && <p className="mb-1 flex items-center gap-1 text-[9.5px] font-semibold text-[var(--accent-2)]"><FileAudio size={11} /> {name}</p>}
      <audio
        controls
        src={url}
        className="h-9 w-full"
        preload="metadata"
        onPlay={e => {
          const el = e.currentTarget;
          syncMediaSessionControls({
            playing: true,
            title: name || 'Life OS Audio Note',
            subtitle: b('NOVA · Life OS Memory'),
            kind: 'audio',
            position: el.currentTime,
            duration: el.duration || 0,
            onPlay: () => void el.play(),
            onPause: () => el.pause(),
            onSeek: t => { el.currentTime = t; },
            onStop: () => { el.pause(); el.currentTime = 0; clearMediaSessionControls(); },
          });
        }}
        onPause={e => {
          const el = e.currentTarget;
          if (!el.ended) {
            syncMediaSessionControls({
              playing: false,
              title: name || 'Life OS Audio Note',
              subtitle: b('NOVA · Life OS Memory'),
              kind: 'audio',
              position: el.currentTime,
              duration: el.duration || 0,
              onPlay: () => void el.play(),
              onPause: () => el.pause(),
              onSeek: t => { el.currentTime = t; },
              onStop: () => { el.pause(); el.currentTime = 0; clearMediaSessionControls(); },
            });
          }
        }}
        onEnded={() => clearMediaSessionControls()}
      />
    </div>
  );
}

type Tab = 'overview' | 'agenda' | 'calendar' | 'goals' | 'projects' | 'routines' | 'notes' | 'review';
export default function LifeOS({ onBack, onNavigate, target: initTarget }: ModuleProps) {
  const b = useBrand();
  const [data, setData] = useLocalState<LifeData>(KEY, empty);
  const [tab, setTab] = useState<Tab>(initTarget === 'notes' ? 'notes' : 'overview');
  const [draft, setDraft] = useState('');
  const [area, setArea] = useState('Personal');
  const [target, setTarget] = useState('10');
  const [reflection, setReflection] = useState(data.reflections[weekKey()] ?? '');
  const [studyTasks] = useLocalState<AgendaStudyTask[]>('nova_study_tasks', []);
  const [reminders] = useLocalState<Reminder[]>('nova_reminders', getReminders());
  const [sessions] = useLocalState<{ minutes: number; date: string }[]>('nova_study_sessions', []);
  const [goalDue, setGoalDue] = useState('');
  const [addingTo, setAddingTo] = useState<string | null>(null);
  const [actionTitle, setActionTitle] = useState('');
  const [actionDue, setActionDue] = useState('');
  const [actionPriority, setActionPriority] = useState<Priority>('Normal');

  // High-level Notes & Audio Milestones state
  const [noteTitle, setNoteTitle] = useState('');
  const [noteBody, setNoteBody] = useState('');
  const [noteOccasion, setNoteOccasion] = useState<OccasionKind>('Anniversary');
  const [noteCustomDay, setNoteCustomDay] = useState('');
  const [noteDate, setNoteDate] = useState(todayKey());
  const [noteFilter, setNoteFilter] = useState<'All' | OccasionKind | 'Audio'>('All');
  const [pendingAudio, setPendingAudio] = useState<{ blob: Blob; name: string; durationSec?: number } | null>(null);
  const [pendingPreviewUrl, setPendingPreviewUrl] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);
  const [recSec, setRecSec] = useState(0);
  const [pendingDelete, setPendingDelete] = useState<{ label: string; run: () => Promise<void> | void } | null>(null);
  const recRef = useRef<{ mr: MediaRecorder; chunks: Blob[]; stream: MediaStream; timer: number; sec: number } | null>(null);

  useEffect(() => () => {
    if (pendingPreviewUrl) URL.revokeObjectURL(pendingPreviewUrl);
  }, [pendingPreviewUrl]);

  useEffect(() => () => {
    if (recRef.current) {
      clearInterval(recRef.current.timer);
      recRef.current.stream.getTracks().forEach(t => t.stop());
      recRef.current = null;
    }
  }, []);

  const setPendingBlob = (blob: Blob, name: string, durationSec?: number) => {
    if (pendingPreviewUrl) URL.revokeObjectURL(pendingPreviewUrl);
    setPendingPreviewUrl(URL.createObjectURL(blob));
    setPendingAudio({ blob, name, durationSec });
  };

  const startRecording = async () => {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      toast('Microphone unavailable', { body: 'This app build does not expose live audio recording — attach an .mp3/.m4a/.wav audio file instead.' });
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      const state = { mr, chunks, stream, timer: 0, sec: 0 };
      setRecSec(0);
      mr.ondataavailable = e => { if (e.data.size > 0) chunks.push(e.data); };
      mr.onstop = () => {
        clearInterval(state.timer);
        stream.getTracks().forEach(t => t.stop());
        const blob = new Blob(chunks, { type: mr.mimeType || 'audio/webm' });
        setRecording(false);
        recRef.current = null;
        if (blob.size > 0) setPendingBlob(blob, `Voice memo (${state.sec}s)`, state.sec);
      };
      state.timer = window.setInterval(() => { state.sec++; setRecSec(state.sec); }, 1000);
      mr.start();
      recRef.current = state;
      setRecording(true);
    } catch {
      toast('Microphone permission denied', { body: 'Allow microphone permission or pick an audio file from your phone.' });
    }
  };

  const stopRecording = () => {
    try { recRef.current?.mr.stop(); } catch { setRecording(false); }
  };

  const addHighNote = async () => {
    const title = noteTitle.trim();
    if (!title && !noteBody.trim() && !pendingAudio) {
      toast('Add a title, memory note, or audio recording first.');
      return;
    }
    const id = uid();
    let audioId: string | undefined;
    let audioName: string | undefined;
    let audioDurationSec: number | undefined;
    if (pendingAudio) {
      audioId = `life-aud-${id}`;
      await saveLifeAudioBlob(audioId, pendingAudio.blob);
      audioName = pendingAudio.name;
      audioDurationSec = pendingAudio.durationSec;
    }
    const entry: HighNote = {
      id,
      title: title || `${noteOccasion}${noteCustomDay ? ` · ${noteCustomDay}` : ''}`,
      body: noteBody.trim(),
      occasion: noteOccasion,
      ...(noteOccasion === 'Other Days' && noteCustomDay.trim() ? { customLabel: noteCustomDay.trim() } : {}),
      date: noteDate || todayKey(),
      pinned: false,
      ...(audioId ? { audioId, audioName, audioDurationSec } : {}),
      createdAt: new Date().toISOString(),
    };
    setData(d => ({ ...d, notes: [entry, ...(d.notes ?? [])] }));
    setNoteTitle('');
    setNoteBody('');
    setNoteCustomDay('');
    setPendingAudio(null);
    if (pendingPreviewUrl) { URL.revokeObjectURL(pendingPreviewUrl); setPendingPreviewUrl(null); }
    toast('High-level memory saved');
  };

  const removeHighNote = (n: HighNote) => {
    setPendingDelete({
      label: `Delete "${n.title}"? This removes any attached audio clip too.`,
      run: async () => {
        if (n.audioId) await deleteLifeAudioBlob(n.audioId);
        setData(d => ({ ...d, notes: (d.notes ?? []).filter(x => x.id !== n.id) }));
        toast('Memory deleted');
      },
    });
  };

  const togglePinNote = (id: string) => {
    setData(d => ({ ...d, notes: (d.notes ?? []).map(x => x.id === id ? { ...x, pinned: !x.pinned } : x) }));
  };

  const today = todayKey();
  const agenda = useMemo(() => buildAgenda({ studyTasks, projects: data.projects, goals: data.goals, reminders }, toDateKey(new Date())), [studyTasks, data.projects, data.goals, reminders]);
  const checked = data.checks[today] ?? [];
  const doneGoals = data.goals.filter(g => g.progress >= g.target).length;
  const taskCount = data.projects.reduce((n, p) => n + p.tasks.length, 0);
  const taskDone = data.projects.reduce((n, p) => n + p.tasks.filter(t => t.done).length, 0);
  const routineRate = data.routines.length ? Math.round(checked.length / data.routines.length * 100) : 0;
  const notesList = data.notes ?? [];
  const filteredNotes = useMemo(() => {
    const filtered = notesList.filter(n => noteFilter === 'All' ? true : noteFilter === 'Audio' ? !!n.audioId : n.occasion === noteFilter);
    return [...filtered].sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned));
  }, [notesList, noteFilter]);
  const dateLabel = useMemo(() => new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date()), []);
  const addGoal = () => { const title = draft.trim(); if (!title) return; setData(d => ({ ...d, goals: [...d.goals, { id: uid(), title, area, target: Math.max(1, Number(target) || 10), progress: 0, ...(isDateKey(goalDue) ? { due: goalDue } : {}) }] })); setDraft(''); setGoalDue(''); };
  const addProject = () => { const title = draft.trim(); if (!title) return; setData(d => ({ ...d, projects: [...d.projects, { id: uid(), title, area, tasks: [] }] })); setDraft(''); };
  const addRoutine = () => { const title = draft.trim(); if (!title) return; setData(d => ({ ...d, routines: [...d.routines, { id: uid(), title, area }] })); setDraft(''); };
  const toggleRoutine = (id: string) => setData(d => { const current = d.checks[today] ?? []; return { ...d, checks: { ...d.checks, [today]: current.includes(id) ? current.filter(x => x !== id) : [...current, id] } }; });
  const allItems = useMemo(() => collectAgendaItems({ studyTasks, projects: data.projects, goals: data.goals, reminders }), [studyTasks, data.projects, data.goals, reminders]);
  const weekly = useMemo(() => weeklySummary({ today: toDateKey(new Date()), routines: data.routines, checks: data.checks, projects: data.projects, sessions }), [data.routines, data.checks, data.projects, sessions]);
  const startTemplate = (t: LifeTemplate) => { const base = toDateKey(new Date()); const project: Project = { id: uid(), title: t.title, area: t.area, tasks: t.actions.map(a => ({ id: uid(), title: a.title, done: false, due: shiftDay(base, a.offsetDays ?? 0), ...(a.priority && a.priority !== 'Normal' ? { priority: a.priority } : {}) })) }; setData(d => ({ ...d, projects: [...d.projects, project] })); };
  const openAdd = (projectId: string) => { setAddingTo(projectId); setActionTitle(''); setActionDue(''); setActionPriority('Normal'); };
  const addTask = (projectId: string) => { const title = actionTitle.trim(); if (!title) return; const task: ProjectTask = { id: uid(), title, done: false, ...(isDateKey(actionDue) ? { due: actionDue } : {}), ...(actionPriority !== 'Normal' ? { priority: actionPriority } : {}) }; setData(d => ({ ...d, projects: d.projects.map(p => p.id === projectId ? { ...p, tasks: [...p.tasks, task] } : p) })); setAddingTo(null); setActionTitle(''); setActionDue(''); setActionPriority('Normal'); };
  const openItem = (i: AgendaItem) => { if (i.source === 'study') onNavigate('planner'); else if (i.source === 'reminder') onNavigate('settings', 'reminders'); else if (i.source === 'goal') setTab('goals'); };
  const fmtDate = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
  const agendaRow = (i: AgendaItem, late = false) => <div key={i.key} className="flex min-h-11 items-center gap-2 px-1 text-[11px]">{i.source === 'lifeos' && i.projectId ? <button aria-label={`Mark done: ${i.title}`} onClick={() => toggleTask(i.projectId!, i.id)} className="text-[var(--muted)]"><Circle size={17}/></button> : <span className="text-[var(--accent-2)]">{i.source === 'reminder' ? <Bell size={15}/> : i.source === 'goal' ? <Target size={15}/> : <CalendarDays size={15}/>}</span>}<button className="min-w-0 flex-1 text-left" onClick={() => openItem(i)}><span className="block truncate">{i.title}</span><span className="block truncate text-[9px] text-[var(--muted)]">{i.context}{i.time ? ` · ${i.time}` : ''}{late && i.date ? ` · due ${fmtDate(i.date)}` : ''}</span></button>{i.priority === 'High' && <Chip tone="warn">High</Chip>}</div>;
  const toggleTask = (projectId: string, taskId: string) => setData(d => ({ ...d, projects: d.projects.map(p => p.id === projectId ? { ...p, tasks: p.tasks.map(t => { if (t.id !== taskId) return t; if (t.done) return { ...t, done: false, doneAt: undefined }; return { ...t, done: true, doneAt: todayKey() }; }) } : p) }));
  const updateGoal = (id: string, delta: number) => setData(d => ({ ...d, goals: d.goals.map(g => g.id === id ? { ...g, progress: Math.max(0, Math.min(g.target, g.progress + delta)) } : g) }));
  const remove = (kind: 'goals' | 'projects' | 'routines', id: string) => {
    setPendingDelete({
      label: 'Remove this item permanently? This cannot be undone.',
      run: () => {
        setData(d => ({ ...d, [kind]: d[kind].filter((x: { id: string }) => x.id !== id) } as LifeData));
        toast('Removed');
      },
    });
  };
  const saveReflection = () => setData(d => ({ ...d, reflections: { ...d.reflections, [weekKey()]: reflection } }));
  const tabs: { id: Tab; label: string; icon: typeof Target }[] = [
    { id: 'overview', label: 'Today', icon: Sparkles },
    { id: 'notes', label: `Notes (${notesList.length})`, icon: Bookmark },
    { id: 'agenda', label: 'Agenda', icon: CalendarDays },
    { id: 'calendar', label: 'Calendar', icon: CalendarDays },
    { id: 'goals', label: 'Goals', icon: Target },
    { id: 'projects', label: 'Projects', icon: ClipboardList },
    { id: 'routines', label: 'Routines', icon: Check },
    { id: 'review', label: 'Review', icon: Flag },
  ];
  return <ModuleShell title="Life OS" sub="Goals, high-level notes, audio memories & milestones" onBack={onBack} icon={<Sparkles size={19} />}>
    <div className="bento-hero mb-3 p-4"><p className="micro">YOUR PERSONAL OPERATING SYSTEM</p><h2 className="mt-1 text-xl font-black">Make space for progress.</h2><p className="mt-1 text-[11px] text-[var(--muted)]">{dateLabel} · Small, consistent actions add up.</p><div className="mt-3 grid grid-cols-3 gap-2"><div className="rounded-xl bg-black/10 p-2"><p className="micro">GOALS</p><b className="text-lg">{doneGoals}<span className="text-xs text-[var(--muted)]">/{data.goals.length}</span></b></div><div className="rounded-xl bg-black/10 p-2"><p className="micro">TASKS</p><b className="text-lg">{taskDone}<span className="text-xs text-[var(--muted)]">/{taskCount}</span></b></div><div className="rounded-xl bg-black/10 p-2"><p className="micro">MEMORIES</p><b className="text-lg">{notesList.length}<span className="text-xs text-[var(--muted)]"> notes</span></b></div></div></div>
    <div className="no-scrollbar mb-4 flex gap-1 overflow-x-auto pb-1">{tabs.map(t => <button key={t.id} onClick={() => setTab(t.id)} className={`flex min-h-9 shrink-0 items-center gap-1.5 rounded-xl px-3 text-[10px] font-semibold ${tab === t.id ? 'grad text-white' : 'bento bento-tile text-[var(--muted)]'}`}><t.icon size={13}/>{t.label}</button>)}</div>
    {tab === 'overview' && <>
      <Section title="TODAY'S ROUTINES" right={<button className="text-[10px] text-[var(--accent-2)]" onClick={() => setTab('routines')}>Manage <ArrowRight size={11} className="inline"/></button>}><div className="bento space-y-1 p-3">{data.routines.slice(0, 4).map(r => <button key={r.id} onClick={() => toggleRoutine(r.id)} className="flex min-h-10 w-full items-center gap-2 text-left text-[11px]"><span className={checked.includes(r.id) ? 'text-[var(--ok)]' : 'text-[var(--muted)]'}>{checked.includes(r.id) ? <Check size={17}/> : <Circle size={17}/>}</span><span className={checked.includes(r.id) ? 'flex-1 line-through opacity-60' : 'flex-1'}>{r.title}</span><Chip>{r.area}</Chip></button>)}{!data.routines.length && <p className="py-2 text-[11px] text-[var(--muted)]">Add a few habits in Routines to shape a steadier day ({routineRate}% done today).</p>}</div></Section>
      <Section title="PINNED LIFE MEMORIES & MILESTONES" right={<button className="text-[10px] text-[var(--accent-2)]" onClick={() => setTab('notes')}>Add note / audio <ArrowRight size={11} className="inline"/></button>}>
        <div className="space-y-1.5">
          {notesList.slice(0, 2).map(n => (
            <div key={n.id} className="bento p-3">
              <div className="flex items-center justify-between gap-2">
                <b className="truncate text-[12px]">{n.title}</b>
                <Chip tone="accent">{n.customLabel || n.occasion}</Chip>
              </div>
              <p className="mt-0.5 text-[9.5px] text-[var(--muted)]">{n.date} · {daysBadge(n.date, today)}{n.audioId ? ' · Voice/Audio attached' : ''}</p>
            </div>
          ))}
          {!notesList.length && <div className="bento p-3 text-[11px] text-[var(--muted)]">Save an anniversary, birthday, last exam, or voice-note reflection in <button className="font-semibold text-[var(--accent-2)]" onClick={() => setTab('notes')}>Notes</button>.</div>}
        </div>
      </Section>
      <Section title="IN MOTION"><div className="space-y-2">{data.goals.filter(g => g.progress < g.target).slice(0, 2).map(g => <div key={g.id} className="bento p-3"><div className="mb-2 flex items-center justify-between"><b className="text-[11px]">{g.title}</b><Chip tone="accent">{g.area}</Chip></div><Progress value={g.progress / g.target}/><div className="mt-2 flex items-center justify-between text-[9px] text-[var(--muted)]"><span>{g.progress} / {g.target}</span><button onClick={() => updateGoal(g.id, 1)} className="rounded-lg border border-white/10 px-2 py-1 text-[var(--ink)]">+1 progress</button></div></div>)}{!data.goals.length && <div className="bento p-3 text-[11px] text-[var(--muted)]">Set one meaningful goal to give your week direction. <button className="text-[var(--accent-2)]" onClick={() => setTab('goals')}>Create a goal</button></div>}</div></Section>
      <Section title={b('JUMP BACK INTO NOVA')}><div className="grid grid-cols-2 gap-2">{[['planner','Study Planner','Plan focus time'],['health','Health & Fitness','Movement & wellbeing'],['notes','Sticky Notes','Capture an idea'],['learningpaths','Learning Paths','Keep learning']].map(([id,name,desc]) => <button key={id} onClick={() => onNavigate(id)} className="bento bento-tile p-3 text-left"><b className="block text-[11px]">{name}</b><span className="text-[9px] text-[var(--muted)]">{desc}</span></button>)}</div></Section>
    </>}
    {tab === 'notes' && (
      <Section title="HIGH-LEVEL NOTES, DAYS & AUDIO MEMORIES">
        <div className="bento mb-3 space-y-2.5 p-3.5">
          <div className="flex flex-wrap gap-1">
            {OCCASIONS.map(occ => (
              <button
                key={occ}
                type="button"
                onClick={() => setNoteOccasion(occ)}
                className={`rounded-lg border px-2.5 py-1 text-[10px] font-bold ${noteOccasion === occ ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]'}`}
              >
                {occ}
              </button>
            ))}
          </div>
          {noteOccasion === 'Other Days' && (
            <input className="field" value={noteCustomDay} onChange={e => setNoteCustomDay(e.target.value)} placeholder="Special day label (e.g. First Day of University, Convocation)" aria-label="Custom special day label" />
          )}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_140px]">
            <input className="field" value={noteTitle} onChange={e => setNoteTitle(e.target.value)} placeholder="Title (e.g. Last HSSC-II Exam / Ammi Birthday)" aria-label="High-level note title" />
            <input className="field" type="date" value={noteDate} onChange={e => setNoteDate(e.target.value)} aria-label="Milestone date" />
          </div>
          <textarea className="field w-full" rows={3} value={noteBody} onChange={e => setNoteBody(e.target.value)} placeholder="Write what happened, lessons learnt, wishes, or gratitude…" aria-label="High-level note body" />
          <div className="flex flex-wrap items-center gap-2">
            {recording ? (
              <Btn small variant="danger" onClick={stopRecording}>
                <Square size={12} /> Stop recording ({recSec}s)
              </Btn>
            ) : (
              <Btn small variant="soft" onClick={() => void startRecording()}>
                <Mic size={12} /> Record voice note
              </Btn>
            )}
            <label className="bento bento-tile inline-flex min-h-9 cursor-pointer items-center gap-1.5 px-3 text-[11px] font-semibold">
              <FileAudio size={13} /> Attach audio
              <input
                type="file"
                accept="audio/*,.mp3,.m4a,.wav,.ogg,.webm"
                className="hidden"
                aria-label="Attach audio to note"
                onChange={e => {
                  const f = e.target.files?.[0];
                  e.target.value = '';
                  if (f) setPendingBlob(f, f.name);
                }}
              />
            </label>
            {pendingAudio && (
              <button type="button" onClick={() => { setPendingAudio(null); if (pendingPreviewUrl) { URL.revokeObjectURL(pendingPreviewUrl); setPendingPreviewUrl(null); } }} className="text-[10px] font-bold text-[var(--bad)]">
                Clear clip
              </button>
            )}
          </div>
          {pendingPreviewUrl && (
            <div className="rounded-xl bg-black/20 p-2">
              <p className="mb-1 text-[9.5px] font-semibold text-[var(--accent-2)]">Attached: {pendingAudio?.name}</p>
              <audio controls src={pendingPreviewUrl} className="h-9 w-full" />
            </div>
          )}
          <Btn variant="grad" className="w-full" onClick={() => void addHighNote()}><Plus size={14} /> Save memory &amp; milestone</Btn>
        </div>

        <div className="no-scrollbar mb-2.5 flex gap-1.5 overflow-x-auto">
          {(['All', 'Audio', ...OCCASIONS] as const).map(f => (
            <button key={f} type="button" onClick={() => setNoteFilter(f)} className={`shrink-0 rounded-lg border px-2.5 py-1 text-[10px] font-bold ${noteFilter === f ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]'}`}>
              {f === 'Audio' ? 'With Audio' : f}
            </button>
          ))}
        </div>

        <div className="space-y-2">
          {filteredNotes.map(n => (
            <div key={n.id} className="bento p-3.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Chip tone="accent">{n.customLabel || n.occasion}</Chip>
                    {isDateKey(n.date) && <Chip tone={n.date === today ? 'ok' : 'info'}>{n.date} · {daysBadge(n.date, today)}</Chip>}
                  </div>
                  <p className="mt-1.5 text-[13px] font-bold">{n.title}</p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button type="button" onClick={() => togglePinNote(n.id)} aria-label="Pin memory" className="p-1.5 text-[var(--muted)]">
                    <Pin size={13} className={n.pinned ? 'text-[var(--warn)]' : ''} />
                  </button>
                  <button type="button" onClick={() => void removeHighNote(n)} aria-label={`Delete ${n.title}`} className="p-1.5 text-[var(--muted)]">
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
              {n.body && <p className="mt-1.5 whitespace-pre-wrap text-[11px] leading-relaxed text-[var(--muted)]">{n.body}</p>}
              {n.audioId && <NoteAudioPlayer audioId={n.audioId} name={n.audioName} />}
            </div>
          ))}
          {!filteredNotes.length && <p className="py-5 text-center text-[11px] text-[var(--muted)]">No high-level notes here yet — save your anniversary, birthday, last exam, or a voice memo above.</p>}
        </div>
      </Section>
    )}
    {tab === 'agenda' && <>
      <p className="mb-3 text-[10px] leading-relaxed text-[var(--muted)]">One read-only view of what is due across Study Planner, Life OS and reminders. Tap an item to open its home module; Life OS actions can be checked off here.</p>
      <div className="mb-3 grid grid-cols-3 gap-2"><div className="bento p-2"><p className="micro">OVERDUE</p><b className={`text-lg ${agenda.counts.overdue ? 'text-[var(--warn)]' : ''}`}>{agenda.counts.overdue}</b></div><div className="bento p-2"><p className="micro">TODAY</p><b className="text-lg">{agenda.counts.today}</b></div><div className="bento p-2"><p className="micro">NEXT 7 DAYS</p><b className="text-lg">{agenda.counts.upcoming}</b></div></div>
      {agenda.overdue.length > 0 && <Section title="OVERDUE"><div className="bento divide-y divide-white/5 p-2">{agenda.overdue.map(i => agendaRow(i, true))}</div></Section>}
      <Section title="TODAY"><div className="bento divide-y divide-white/5 p-2">{agenda.dueToday.map(i => agendaRow(i))}{!agenda.dueToday.length && <p className="p-3 text-[10px] text-[var(--muted)]">Nothing is scheduled for today. Give a project action a due date to see it here.</p>}</div></Section>
      {agenda.upcoming.map(day => <Section key={day.date} title={fmtDate(day.date).toUpperCase()}><div className="bento divide-y divide-white/5 p-2">{day.items.map(i => agendaRow(i))}</div></Section>)}
      {agenda.undated.length > 0 && <Section title="NO DATE YET"><div className="bento divide-y divide-white/5 p-2">{agenda.undated.slice(0, 6).map(i => agendaRow(i))}</div>{agenda.undated.length > 6 && <p className="mt-1 text-[9px] text-[var(--muted)]">+{agenda.undated.length - 6} more in Projects</p>}</Section>}
    </>}
    {tab === 'calendar' && <MonthCalendar items={allItems} today={today} renderRow={i => agendaRow(i, i.date < today && i.source !== 'reminder')}/>}
    {tab === 'goals' && <><Section title="GOALS THAT MATTER"><p className="mb-2 text-[10px] leading-relaxed text-[var(--muted)]">Use a measurable target. Progress is yours to update; {b('NOVA never assumes what you accomplished.')}</p><div className="bento mb-3 space-y-2 p-3"><input className="field" value={draft} onChange={e => setDraft(e.target.value)} placeholder="e.g. Read 12 books this year"/><div className="grid grid-cols-2 gap-2"><select className="field" value={area} onChange={e => setArea(e.target.value)}>{areas.map(a => <option key={a}>{a}</option>)}</select><input className="field" type="number" min="1" value={target} onChange={e => setTarget(e.target.value)} aria-label="Goal target"/></div><label className="micro">TARGET DATE (OPTIONAL)</label><input className="field w-full" type="date" value={goalDue} onChange={e => setGoalDue(e.target.value)} aria-label="Goal target date"/><Btn variant="grad" className="w-full" onClick={addGoal}><Plus size={14}/> Add goal</Btn></div>{data.goals.map(g => <div key={g.id} className="bento mb-2 p-3"><div className="flex items-start justify-between gap-2"><div className="min-w-0 flex-1"><b className="text-[12px]">{g.title}</b><p className="text-[9px] text-[var(--muted)]">{g.area} · {g.progress}/{g.target}{g.due ? ` · by ${fmtDate(g.due)}` : ''}{g.progress === g.target ? ' · complete!' : ''}</p></div><button aria-label="Remove goal" onClick={() => remove('goals', g.id)} className="p-1 text-[var(--muted)]"><Trash2 size={14}/></button></div><Progress className="my-2" value={g.progress/g.target}/><GoalPaceNote pace={goalPace(g, today)}/><div className="mt-2 flex gap-2"><Btn small onClick={() => updateGoal(g.id,-1)}><RotateCcw size={12}/> Undo</Btn><Btn small variant="soft" onClick={() => updateGoal(g.id,1)}>Log progress +1</Btn></div></div>)}{!data.goals.length && <p className="py-5 text-center text-[11px] text-[var(--muted)]">Your goals will appear here.</p>}</Section></>}
    {tab === 'projects' && <><Section title="PROJECTS & NEXT ACTIONS"><div className="bento mb-3 space-y-2 p-3"><input className="field" value={draft} onChange={e => setDraft(e.target.value)} onKeyDown={e => e.key === 'Enter' && addProject()} placeholder="Name a project to move forward"/><div className="flex gap-2"><select className="field flex-1" value={area} onChange={e => setArea(e.target.value)}>{areas.map(a => <option key={a}>{a}</option>)}</select><Btn variant="grad" onClick={addProject}><Plus size={14}/> Project</Btn></div></div>{data.projects.map(p => { const pct = p.tasks.length ? p.tasks.filter(t => t.done).length/p.tasks.length : 0; return <div key={p.id} className="bento mb-2 p-3"><div className="mb-2 flex items-start justify-between"><div><b className="text-[12px]">{p.title}</b><p className="text-[9px] text-[var(--muted)]">{p.area} · {p.tasks.filter(t => t.done).length}/{p.tasks.length} actions</p></div><button aria-label="Remove project" onClick={() => remove('projects',p.id)} className="p-1 text-[var(--muted)]"><Trash2 size={14}/></button></div><Progress value={pct}/><div className="my-2 space-y-1">{p.tasks.map(t => <button key={t.id} onClick={() => toggleTask(p.id,t.id)} className="flex min-h-8 w-full items-center gap-2 text-left text-[10px]">{t.done ? <Check size={14} className="text-[var(--ok)]"/> : <Circle size={14} className="text-[var(--muted)]"/>}<span className={`flex-1 ${t.done ? 'line-through opacity-50' : ''}`}>{t.title}</span>{t.priority === 'High' && !t.done && <Chip tone="warn">High</Chip>}{t.due && <span className={`text-[9px] ${!t.done && t.due < today ? 'text-[var(--warn)]' : 'text-[var(--muted)]'}`}>{fmtDate(t.due)}</span>}</button>)}</div>{addingTo === p.id ? <div className="space-y-2 rounded-xl bg-black/10 p-2"><input className="field w-full" autoFocus value={actionTitle} onChange={e => setActionTitle(e.target.value)} onKeyDown={e => e.key === 'Enter' && addTask(p.id)} placeholder="What is the next action?"/><div className="grid grid-cols-2 gap-2"><input className="field" type="date" value={actionDue} onChange={e => setActionDue(e.target.value)} aria-label="Action due date"/><select className="field" value={actionPriority} onChange={e => setActionPriority(e.target.value as Priority)} aria-label="Action priority"><option>Normal</option><option>High</option><option>Low</option></select></div><div className="flex gap-2"><Btn small variant="grad" onClick={() => addTask(p.id)}>Add action</Btn><Btn small onClick={() => setAddingTo(null)}>Cancel</Btn></div></div> : <button className="text-[10px] font-semibold text-[var(--accent-2)]" onClick={() => openAdd(p.id)}><Plus size={12} className="inline"/> Add next action</button>}</div>; })}{!data.projects.length && <p className="py-5 text-center text-[11px] text-[var(--muted)]">Projects turn big intentions into manageable next actions.</p>}</Section><TemplatePicker onStart={startTemplate}/></>}
    {tab === 'routines' && <><Section title="DAILY PRACTICES"><div className="bento mb-3 space-y-2 p-3"><input className="field" value={draft} onChange={e => setDraft(e.target.value)} onKeyDown={e => e.key === 'Enter' && addRoutine()} placeholder="e.g. 10-minute walk"/><div className="flex gap-2"><select className="field flex-1" value={area} onChange={e => setArea(e.target.value)}>{areas.map(a => <option key={a}>{a}</option>)}</select><Btn variant="grad" onClick={addRoutine}><Plus size={14}/> Add</Btn></div></div><div className="bento divide-y divide-white/5 p-2">{data.routines.map(r => { const st = routineStreak(data.checks, r.id, today); return <div key={r.id} className="px-1 py-1.5"><div className="flex min-h-10 items-center gap-2"><button onClick={() => toggleRoutine(r.id)} className="flex flex-1 items-center gap-2 text-left text-[11px]">{checked.includes(r.id) ? <Check size={16} className="text-[var(--ok)]"/> : <Circle size={16} className="text-[var(--muted)]"/>}<span>{r.title}</span><Chip>{r.area}</Chip></button><button aria-label="Remove routine" onClick={() => remove('routines',r.id)} className="p-2 text-[var(--muted)]"><Trash2 size={13}/></button></div><div className="flex items-center gap-2 pl-6"><div className="flex-1"><HeatStrip cells={routineHeat(data.checks, r.id, today)} label={r.title}/></div><StreakBadge streak={st}/></div></div>; })}{!data.routines.length && <p className="p-3 text-[10px] text-[var(--muted)]">Start small. A routine should be easy enough to repeat on a busy day.</p>}</div><p className="mt-2 text-[9px] text-[var(--muted)]">Today: {checked.length} of {data.routines.length} practices checked · checks reset for the new date.</p></Section></>}
    {tab === 'review' && <><WeeklyStats s={weekly}/><Section title="WEEKLY RESET"><div className="bento p-4"><p className="text-[12px] font-bold">Pause, notice, choose.</p><p className="mb-3 mt-1 text-[10px] text-[var(--muted)]">Private reflection saved locally for this week. A new week starts a fresh prompt.</p><label className="micro">WHAT WENT WELL?</label><textarea className="field my-1 w-full" rows={3} value={reflection} onChange={e => setReflection(e.target.value)} placeholder="A win, no matter how small…"/><label className="micro">WHAT NEEDS ATTENTION?</label><textarea className="field my-1 w-full" rows={3} placeholder="Something to simplify or ask for help with…" onChange={e => setData(d => ({ ...d, reflections: { ...d.reflections, [weekKey()+':attention']: e.target.value } }))} value={data.reflections[weekKey()+':attention'] ?? ''}/><label className="micro">ONE PRIORITY FOR NEXT WEEK</label><textarea className="field my-1 w-full" rows={2} placeholder="The one thing that matters most…" onChange={e => setData(d => ({ ...d, reflections: { ...d.reflections, [weekKey()+':priority']: e.target.value } }))} value={data.reflections[weekKey()+':priority'] ?? ''}/><Btn variant="grad" className="mt-2 w-full" onClick={saveReflection}>Save weekly reflection</Btn></div></Section><Section title={b('YOUR NOVA TOOLKIT')}><div className="bento space-y-2 p-3 text-[10px] leading-relaxed text-[var(--muted)]"><p>Life OS complements rather than replaces {b("NOVA's dedicated tools")}. Use the Study Planner for study sessions and analytics, Exam Prep for syllabus tracking, Health for wellness plans, and Sticky Notes for quick capture.</p><button className="font-semibold text-[var(--accent-2)]" onClick={() => onNavigate('planner')}>Open Study Planner <ArrowRight size={12} className="inline"/></button></div></Section></>}
    <p className="mt-4 text-center text-[9px] text-[var(--muted)]">Life OS is optional and device-local. Notes are included in backups; audio clips stay offline in IndexedDB.</p>
    <Modal open={!!pendingDelete} onClose={() => setPendingDelete(null)} title="Confirm removal">
      <p className="mb-3 text-[11.5px] leading-relaxed text-[var(--muted)]">{pendingDelete?.label}</p>
      <div className="flex gap-2">
        <Btn className="flex-1" onClick={() => setPendingDelete(null)}>Cancel</Btn>
        <Btn variant="danger" className="flex-1" onClick={async () => { const fn = pendingDelete?.run; setPendingDelete(null); await fn?.(); }}>Delete</Btn>
      </div>
    </Modal>
  </ModuleShell>;
}
