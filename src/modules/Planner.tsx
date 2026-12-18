import { useMemo, useState } from 'react';
import { CalendarDays, Check, Circle, Clock3, Plus, Sparkles, Trash2, Target, BookOpen, TrendingUp, X } from 'lucide-react';
import { Btn, Chip, ModuleShell, Progress, Section, Tabs, useLocalState, type ModuleProps } from '@/components/ui';
import { SUBJECTS } from '@/data/subjects/study';
import { addXp } from '@/lib/xp';
import { generateSmartTasksForToday } from '@/lib/studyIntelligence';
import { useBrand } from '@/lib/brand';

type Task = { id: string; title: string; subject: string; due: string; priority: 'High'|'Normal'|'Low'; done: boolean; created: string };
type Session = { id: string; subject: string; minutes: number; date: string; note: string };
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
const shift = (date: Date, n: number) => { const d = new Date(date); d.setDate(d.getDate()+n); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
const uid = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2,7)}`;
const fmt = (m: number) => `${Math.floor(m/60)}h ${m%60}m`;
const priorityRank: Record<Task['priority'], number> = { High: 0, Normal: 1, Low: 2 };

export default function Planner({ onBack }: ModuleProps) {
  const b = useBrand();
  const [tasks, setTasks] = useLocalState<Task[]>('nova_study_tasks', []);
  const [sessions, setSessions] = useLocalState<Session[]>('nova_study_sessions', []);
  const [goal, setGoal] = useLocalState<number>('nova_study_goal_minutes', 120);
  const [tab, setTab] = useState<'plan'|'analytics'>('plan');
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState(SUBJECTS[0]?.id ?? 'cs');
  const [due, setDue] = useState(today());
  const [priority, setPriority] = useState<Task['priority']>('Normal');
  const [minutes, setMinutes] = useState('30');
  const [note, setNote] = useState('');
  const [logSubject, setLogSubject] = useState(SUBJECTS[0]?.id ?? 'cs');
  const [showTask, setShowTask] = useState(false);
  const [showLog, setShowLog] = useState(false);
  const [filter, setFilter] = useState<'all'|'open'|'done'>('all');
  const todayKey = today();
  const done = tasks.filter(t=>t.done).length;
  const open = tasks.filter(t=>!t.done);
  const todayMinutes = sessions.filter(s=>s.date===todayKey).reduce((a,s)=>a+s.minutes,0);
  const week = useMemo(()=>Array.from({length:7},(_,i)=>{const date=shift(new Date(),i-6);return {date,label:new Date(`${date}T12:00:00`).toLocaleDateString(undefined,{weekday:'short'}),minutes:sessions.filter(s=>s.date===date).reduce((a,s)=>a+s.minutes,0)};}),[sessions]);
  const weekTotal = week.reduce((a,d)=>a+d.minutes,0);
  const allTimeTotal = sessions.reduce((a,s)=>a+s.minutes,0);
  const bySubject = SUBJECTS.map(s=>({id:s.id,name:s.name,minutes:sessions.filter(x=>x.subject===s.id).reduce((a,x)=>a+x.minutes,0)})).filter(s=>s.minutes>0).sort((a,b)=>b.minutes-a.minutes);
  const visibleTasks = tasks.filter(t=>filter==='all'||(filter==='open'?!t.done:t.done)).sort((a,b)=>Number(a.done)-Number(b.done)||a.due.localeCompare(b.due)||(priorityRank[a.priority]-priorityRank[b.priority]));
  const addTask = () => { if(!title.trim()) return; setTasks([{id:uid(),title:title.trim(),subject,due,priority,done:false,created:todayKey},...tasks]); setTitle('');setShowTask(false); };
  const toggleTask = (id:string) => { const item=tasks.find(t=>t.id===id); if(item&&!item.done)addXp(5,'Study planner task'); setTasks(prev=>prev.map(t=>t.id===id?{...t,done:!t.done}:t)); };
  const logSession = () => { const n=Math.max(1,Math.min(720,Math.round(Number(minutes)||0)));setSessions([{id:uid(),subject:logSubject,minutes:n,date:todayKey,note:note.trim()},...sessions].slice(0,500));addXp(Math.min(20,Math.floor(n/15)*2),'Study session');setMinutes('30');setNote('');setShowLog(false); };
  const streak = useMemo(()=>{ const days=new Set(sessions.map(s=>s.date)); const d=new Date(); if(!days.has(today())) d.setDate(d.getDate()-1); let n=0; while(days.has(shift(d,0))){ n++; d.setDate(d.getDate()-1); } return n; },[sessions]);
  const overdue = open.filter(t=>t.due<todayKey).length;
  return <ModuleShell title="Study Planner" sub="Personal plan · progress analytics · stored on this device" onBack={onBack} icon={<CalendarDays size={18}/> }>
    <div className="bento bento-hero mb-3 p-4">
      <div className="flex items-center justify-between"><div><p className="micro">TODAY'S STUDY TIME</p><p className="mt-1 text-3xl font-black">{fmt(todayMinutes)}</p><p className="mt-1 text-[10px] text-[var(--muted)]">Daily target · {fmt(goal)}</p></div><div className="grid h-14 w-14 place-items-center rounded-2xl bg-white/10"><Target size={25}/></div></div>
      <Progress value={Math.min(1,todayMinutes/Math.max(1,goal))} className="mt-3"/><div className="mt-2 flex justify-between text-[10px] text-[var(--muted)]"><span>{Math.round(Math.min(100,todayMinutes/Math.max(1,goal)*100))}% completed</span><span>{fmt(Math.max(0,goal-todayMinutes))} remaining</span></div>
      <div className="mt-3 flex items-center gap-2"><input aria-label="Daily study goal in minutes" type="number" min="15" max="720" step="15" value={goal} onChange={e=>setGoal(Math.max(15,Math.min(720,Number(e.target.value)||15)))} className="field w-24"/><span className="text-[10px] text-[var(--muted)]">minutes per day</span></div>
    </div>
    <Tabs tabs={[{id:'plan',label:'My plan'},{id:'analytics',label:'Analytics'}]} active={tab} onChange={setTab}/>
    {tab==='plan'&&<>
      <div className="my-3 grid grid-cols-2 gap-2"><div className="bento p-3"><p className="micro">TASKS COMPLETED</p><p className="mt-1 text-2xl font-black">{done}<span className="text-sm text-[var(--muted)]"> / {tasks.length}</span></p></div><div className="bento p-3"><p className="micro">OPEN TASKS</p><p className="mt-1 text-2xl font-black">{open.length}</p></div></div>
      <div className="mb-3 flex flex-wrap gap-2"><Btn variant="grad" onClick={()=>setShowTask(true)}><Plus size={14}/> Add task</Btn><Btn onClick={()=>setShowLog(true)}><Clock3 size={14}/> Log study time</Btn><Btn variant="soft" onClick={()=>generateSmartTasksForToday()}><Sparkles size={14}/> Smart Plan</Btn></div>
      <Section title="Tasks & assignments" right={<span className="text-[10px] text-[var(--muted)]">{tasks.length} total</span>}>
        <div className="mb-2 flex gap-1">{(['all','open','done'] as const).map(v=><button key={v} onClick={()=>setFilter(v)} className={`rounded-full px-3 py-1.5 text-[10px] ${filter===v?'bg-[var(--accent)] text-white':'bg-white/[.06] text-[var(--muted)]'}`}>{v==='all'?'All':v==='open'?'To do':'Completed'}</button>)}</div>
        {visibleTasks.length===0?<div className="bento p-4 text-center text-[11px] text-[var(--muted)]">No tasks here yet. Add a chapter, assignment or revision target.</div>:<div className="space-y-2">{visibleTasks.map(t=><div key={t.id} className={`bento flex items-start gap-2 p-3 ${t.done?'opacity-65':''}`}><button onClick={()=>toggleTask(t.id)} aria-label={t.done?'Mark incomplete':'Mark complete'} className="grid h-9 w-9 shrink-0 place-items-center text-[var(--accent-2)]">{t.done?<Check size={18}/>:<Circle size={18}/>}</button><div className="min-w-0 flex-1"><p className={`text-[12px] font-semibold ${t.done?'line-through':''}`}>{t.title}</p><p className="mt-1 text-[10px] text-[var(--muted)]">{SUBJECTS.find(s=>s.id===t.subject)?.name??t.subject} · Due {t.due}</p><div className="mt-1 flex gap-1"><Chip tone={t.priority==='High'?'bad':t.priority==='Low'?'muted':'info'}>{t.priority}</Chip>{t.due<todayKey&&!t.done&&<Chip tone="bad">Overdue</Chip>}</div></div><button onClick={()=>setTasks(tasks.filter(x=>x.id!==t.id))} aria-label="Delete task" className="grid h-9 w-9 shrink-0 place-items-center text-[var(--muted)]"><Trash2 size={15}/></button></div>)}</div>}
      </Section>
      <Section title="Recent study sessions"><div className="space-y-2">{sessions.slice(0,5).map(s=><div key={s.id} className="bento flex items-center justify-between p-3"><div><p className="text-[11px] font-semibold">{SUBJECTS.find(x=>x.id===s.subject)?.name??s.subject}</p><p className="text-[9px] text-[var(--muted)]">{s.date}{s.note?` · ${s.note}`:''}</p></div><Chip tone="accent">{fmt(s.minutes)}</Chip></div>)}{!sessions.length&&<p className="text-[10px] text-[var(--muted)]">Log a session when you finish studying to build your personal history.</p>}</div></Section>
    </>}
    {tab==='analytics'&&<>
      <div className="my-3 grid grid-cols-2 gap-2"><div className="bento p-3"><p className="micro">STUDY STREAK</p><p className="mt-1 text-xl font-black">{streak}<span className="text-sm text-[var(--muted)]"> day{streak===1?'':'s'}</span></p><p className="text-[9px] text-[var(--muted)]">Consecutive days with a logged session</p></div><div className="bento p-3"><p className="micro">OVERDUE TASKS</p><p className={`mt-1 text-xl font-black ${overdue?'text-[var(--bad)]':''}`}>{overdue}</p><p className="text-[9px] text-[var(--muted)]">{overdue?'Reschedule or finish these first':'Nothing overdue'}</p></div></div>
      <div className="mb-3 grid grid-cols-2 gap-2"><div className="bento p-3"><p className="micro">LAST 7 DAYS</p><p className="mt-1 text-xl font-black">{fmt(weekTotal)}</p></div><div className="bento p-3"><p className="micro">TOTAL LOGGED</p><p className="mt-1 text-xl font-black">{fmt(allTimeTotal)}</p></div></div>
      <Section title="Daily study time · last 7 days"><div className="bento p-3"><div className="flex h-36 items-end justify-between gap-2">{week.map(d=><div key={d.date} className="flex h-full flex-1 flex-col items-center justify-end gap-1"><span className="text-[9px] text-[var(--muted)]">{d.minutes?d.minutes+'m':''}</span><div className="w-full rounded-t-md bg-[var(--accent)]" style={{height:`${Math.max(3,d.minutes/Math.max(1,...week.map(x=>x.minutes))*88)}%`,opacity:d.minutes?1:.2}}/><span className="text-[9px] text-[var(--muted)]">{d.label}</span></div>)}</div></div></Section>
      <Section title="Subject-wise time"><div className="space-y-2">{bySubject.map(s=><div key={s.id}><div className="mb-1 flex justify-between text-[10px]"><span>{s.name}</span><b>{fmt(s.minutes)}</b></div><Progress value={s.minutes/Math.max(1,allTimeTotal)}/></div>)}{!bySubject.length&&<p className="text-[10px] text-[var(--muted)]">No study data yet. Log sessions to see subject balance.</p>}</div></Section>
      <Section title="Study insights"><div className="bento space-y-2 p-3 text-[11px] leading-relaxed"><p><TrendingUp size={13} className="mr-1 inline text-[var(--accent-2)]"/>{b('Your weekly total is based on sessions you log in NOVA; it is not automatic device tracking.')}</p><p><BookOpen size={13} className="mr-1 inline text-[var(--accent-2)]"/>Try to distribute time across subjects instead of repeatedly studying only your strongest subject.</p><p><Target size={13} className="mr-1 inline text-[var(--accent-2)]"/>Set a realistic daily target and adjust it as your exam approaches.</p></div></Section>
    </>}
    {showTask&&<div className="bento mt-3 space-y-2 p-3"><div className="flex items-center justify-between"><b className="text-[12px]">New study task</b><button onClick={()=>setShowTask(false)}><X size={16}/></button></div><input className="field" placeholder="e.g. Revise database normalization" value={title} onChange={e=>setTitle(e.target.value)}/><label className="micro">SUBJECT</label><select className="field" value={subject} onChange={e=>setSubject(e.target.value)}>{SUBJECTS.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select><label className="micro">DUE DATE</label><input className="field" type="date" value={due} onChange={e=>setDue(e.target.value)}/><label className="micro">PRIORITY</label><select className="field" value={priority} onChange={e=>setPriority(e.target.value as Task['priority'])}><option>High</option><option>Normal</option><option>Low</option></select><Btn variant="grad" className="w-full" onClick={addTask} disabled={!title.trim()}>Save task</Btn></div>}
    {showLog&&<div className="bento mt-3 space-y-2 p-3"><div className="flex items-center justify-between"><b className="text-[12px]">Log a study session</b><button onClick={()=>setShowLog(false)}><X size={16}/></button></div><label className="micro">SUBJECT</label><select className="field" value={logSubject} onChange={e=>setLogSubject(e.target.value)}>{SUBJECTS.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select><label className="micro">DURATION (MINUTES)</label><input className="field" type="number" min="1" max="720" value={minutes} onChange={e=>setMinutes(e.target.value)}/><input className="field" placeholder="What did you cover? (optional)" value={note} onChange={e=>setNote(e.target.value)}/><Btn variant="grad" className="w-full" onClick={logSession}>Save session</Btn></div>}
    <p className="mt-4 text-center text-[9px] text-[var(--muted)]">Your plan and analytics stay on this device and are included in {b('NOVA backups')}.</p>
  </ModuleShell>;
}
