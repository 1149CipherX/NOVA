import { useMemo, useState } from 'react';
import { BookOpen, Plus, Search, Trash2, Download, Upload, RotateCcw, Save, Pencil, Sparkles } from 'lucide-react';
import { ModuleShell, Section, Btn, useLocalState, type ModuleProps } from '@/components/ui';
import { CELEBRATION_DAYS, getActiveCelebration, getCelebrationConfig, setCelebrationOverride } from '@/lib/celebrations';
import { playCelebrationMelody, sfx } from '@/lib/sfx';
import { download } from '@/lib/utils';
import { useBrand } from '@/lib/brand';
import { computeBackupTag, DEFAULT_SETTINGS, getSettings, getStudioPrefs, lsSet, NOVA_SCHEMA_VERSION, resetStudioPrefs, sanitizeStudioPrefs, saveSettings, saveStudioPrefs, THEMES, type NovaSettings, type StudioPrefs, type StudioSurfaceStyle } from '@/lib/storage';

type Material = { id: string; subject: string; chapter: string; kind: string; title: string; definition: string; explanation: string; examples: string; questions: string; updatedAt: string };
const MATERIAL_KEY = 'nova_custom_material';
const SUBJECTS = ['Computer Science', 'Mathematics', 'Physics', 'English', 'Pakistan Studies', 'Urdu', 'Tarjuma-tul-Quran', 'Other'];
const uid = () => `m_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;

export function Customize({ onBack }: ModuleProps) {
  const brand = useBrand();
  const [tab, setTab] = useState<'appearance' | 'content' | 'backup'>('appearance');
  const [prefs, setPrefs] = useState<StudioPrefs>(getStudioPrefs);
  const [materials, setMaterials] = useLocalState<Material[]>(MATERIAL_KEY, []);
  const [settings, setSettings] = useState<NovaSettings>(getSettings);
  const [editing, setEditing] = useState<Material | null>(null);
  const [query, setQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('All');
  const [notice, setNotice] = useState('');
  const [, setCelebTick] = useState(0);
  const celebCfg = getCelebrationConfig();
  const activeCeleb = getActiveCelebration();

  const updatePrefs = (patch: Partial<StudioPrefs>) => {
    const next = saveStudioPrefs({ ...prefs, ...patch });
    setPrefs(next);
  };
  const updateSettings = (patch: Partial<NovaSettings>) => {
    const next = { ...settings, ...patch };
    setSettings(next);
    saveSettings(next);
    setPrefs(getStudioPrefs());
  };
  const filtered = useMemo(() => materials.filter(m => (subjectFilter === 'All' || m.subject === subjectFilter) && (`${m.title} ${m.chapter} ${m.definition} ${m.explanation}`.toLowerCase().includes(query.toLowerCase()))), [materials, subjectFilter, query]);
  const saveMaterial = () => {
    if (!editing || !editing.title.trim()) return;
    const item = { ...editing, updatedAt: new Date().toISOString() };
    setMaterials(old => editing.id && old.some(x => x.id === editing.id) ? old.map(x => x.id === item.id ? item : x) : [{ ...item, id: uid() }, ...old]);
    setEditing(null); setNotice('Your material was saved on this device.');
  };
  const exportStudio = () => {
    const exportedAt = new Date().toISOString();
    const safePrefsAndSettings = { prefs, settings };
    const integrity = computeBackupTag(NOVA_SCHEMA_VERSION, exportedAt, JSON.stringify(safePrefsAndSettings));
    const payload = { app: 'NOVA-STUDIO', version: '11.50', schema: NOVA_SCHEMA_VERSION, exportedAt, integrity, ...safePrefsAndSettings };
    download('nova-studio-v11.50-backup.json', JSON.stringify(payload, null, 2), 'application/json');
    lsSet('nova_last_backup_at', exportedAt);
    setNotice('Checksum Studio appearance backup exported (user-uploaded materials excluded).');
  };
  const stripUnsafe = (s: unknown, max = 2000) => typeof s === 'string' ? s.replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '').slice(0, max).trim() : '';
  const importStudio = async (file?: File) => {
    if (!file) return;
    try {
      if (file.size > 2 * 1024 * 1024) throw new Error('Studio file exceeds 2 MB limit');
      const raw = await file.text();
      if (/"(?:__proto__|constructor|prototype)"\s*:/.test(raw)) throw new Error('Unsafe keys rejected in Studio file');
      const p = JSON.parse(raw) as Record<string, unknown>;
      if (!p || typeof p !== 'object' || p.app !== 'NOVA-STUDIO') throw new Error(brand('Not a NOVA Studio backup'));
      if ('materials' in p) throw new Error('Backups containing user-uploaded study materials are blocked for security');
      if (typeof p.exportedAt !== 'string' || typeof p.integrity !== 'string') throw new Error('Missing Studio integrity checksum');
      const ts = Date.parse(p.exportedAt);
      if (Number.isNaN(ts) || ts > Date.now() + 300000) throw new Error('Invalid or future backup timestamp rejected');
      const expectedTag = computeBackupTag(Number(p.schema) || NOVA_SCHEMA_VERSION, p.exportedAt, JSON.stringify({ prefs: p.prefs, settings: p.settings }));
      if (p.integrity !== expectedTag) throw new Error('Integrity checksum check failed — Studio backup was modified or corrupted');
      if (p.prefs && typeof p.prefs === 'object') {
        const cleanPrefs = sanitizeStudioPrefs(p.prefs as Partial<StudioPrefs>);
        setPrefs(saveStudioPrefs(cleanPrefs));
      }
      if (p.settings && typeof p.settings === 'object') {
        const current = getSettings();
        const rawS = p.settings as Partial<NovaSettings>;
        const examDate = typeof rawS.examDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(rawS.examDate) ? rawS.examDate : current.examDate;
        const s: NovaSettings = {
          ...current,
          name: stripUnsafe(rawS.name, 40) || current.name,
          bio: stripUnsafe(rawS.bio, 80) || current.bio,
          theme: stripUnsafe(rawS.theme, 24) || current.theme,
          contrast: rawS.contrast === 'high' ? 'high' : 'normal',
          motion: rawS.motion === 'reduced' ? 'reduced' : 'full',
          haptics: typeof rawS.haptics === 'boolean' ? rawS.haptics : current.haptics,
          focusMode: typeof rawS.focusMode === 'boolean' ? rawS.focusMode : current.focusMode,
          examDate,
          fontScale: typeof rawS.fontScale === 'number' && Number.isFinite(rawS.fontScale) ? Math.min(130, Math.max(80, Math.round(rawS.fontScale))) : 100,
          experimental: {
            ...DEFAULT_SETTINGS.experimental,
            ...current.experimental,
            ...(rawS.experimental && typeof rawS.experimental === 'object' ? rawS.experimental : {}),
          },
        };
        setSettings(s); saveSettings(s);
      }
      setNotice('Verified Studio appearance backup imported cleanly.');
    } catch (e) { setNotice(e instanceof Error ? e.message : 'Could not import backup.'); }
  };
  const resetAppearance = () => {
    setPrefs(resetStudioPrefs());
    updateSettings({ theme: 'nebula', fontScale: 100, contrast: 'normal', motion: 'full' });
    setNotice('Appearance reset.');
  };
  return <ModuleShell title="Customization Studio" sub={brand('Edit NOVA visually · changes save automatically')} onBack={onBack} icon={<Sparkles size={18} />}>
    <div className="mb-3 grid grid-cols-3 gap-1 rounded-xl bg-white/[.04] p-1">
      {(['appearance', 'content', 'backup'] as const).map(t => <button key={t} onClick={() => setTab(t)} className={`rounded-lg py-2 text-[10px] font-bold capitalize ${tab === t ? 'grad text-white' : 'text-[var(--muted)]'}`}>{t === 'appearance' ? 'UI & Colors' : t === 'content' ? 'My Materials' : 'Backup'}</button>)}
    </div>
    {notice && <button onClick={() => setNotice('')} className="mb-3 w-full rounded-xl border border-[var(--accent)]/30 bg-[var(--accent)]/10 p-2 text-left text-[10px]">{notice}　×</button>}
    {tab === 'appearance' && <>
      <Section title="LIVE APPEARANCE EDITOR"><div className="bento p-3">
        <label className="micro">APP NAME (1–5 CHARS)</label><input className="field mt-1 w-full" maxLength={5} value={prefs.appTitle} onChange={e => updatePrefs({ appTitle: e.target.value })} placeholder="Nova" />
        <div className="mt-3 grid grid-cols-2 gap-3">{([['Primary accent', 'accent'], ['Secondary accent', 'accent2'], ['Page background', 'background'], ['Card surface', 'surface']] as const).map(([label, key]) => <label key={key} className="text-[10px] text-[var(--muted)]">{label}<div className="mt-1 flex items-center gap-2"><input aria-label={label} type="color" value={prefs[key]} onChange={e => updatePrefs({ [key]: e.target.value })} className="h-9 w-12 rounded-lg border-0 bg-transparent" /><span className="text-[10px]">{prefs[key]}</span></div></label>)}</div>
        <div className="mt-3"><div className="mb-1 flex justify-between text-[10px]"><span>Corner roundness</span><b>{prefs.radius}px</b></div><input type="range" min="8" max="30" value={prefs.radius} onChange={e => updatePrefs({ radius: Number(e.target.value) })} className="w-full" /></div>
        <div className="mt-3"><div className="mb-1 flex justify-between text-[10px]"><span>Backdrop glass blur</span><b>{prefs.glassBlur ?? 18}px</b></div><input type="range" min="0" max="32" step="2" value={prefs.glassBlur ?? 18} onChange={e => updatePrefs({ glassBlur: Number(e.target.value) })} className="w-full" /></div>
        <div className="mt-3"><div className="mb-1 flex justify-between text-[10px]"><span>Ambient glow intensity</span><b>{prefs.glowStrength ?? 65}%</b></div><input type="range" min="0" max="100" step="5" value={prefs.glowStrength ?? 65} onChange={e => updatePrefs({ glowStrength: Number(e.target.value) })} className="w-full" /></div>
        <div className="mt-3"><p className="micro mb-1">CARD MORPHISM STYLE</p><div className="grid grid-cols-5 gap-1">{([['default', 'Auto'], ['glass', 'Glass'], ['neumorph', 'Neumorph'], ['clay', 'Clay'], ['minimal', 'Flat']] as [StudioSurfaceStyle, string][]).map(([id, lbl]) => <button key={id} type="button" onClick={() => { sfx('toggle', true); updatePrefs({ surfaceStyle: id }); }} className={`bento px-1.5 py-2 text-[9.5px] font-bold ${(prefs.surfaceStyle ?? 'default') === id ? 'border-[var(--accent)] text-[var(--accent-2)]' : 'text-[var(--muted)]'}`}>{lbl}</button>)}</div></div>
        <div className="mt-3"><p className="micro mb-1">LAYOUT DENSITY</p><div className="grid grid-cols-2 gap-2"><button onClick={() => { sfx('toggle', true); updatePrefs({ density: 'comfortable' }); }} className={`bento p-2 text-[11px] ${prefs.density === 'comfortable' ? 'border-[var(--accent)]' : ''}`}>Comfortable</button><button onClick={() => { sfx('toggle', true); updatePrefs({ density: 'compact' }); }} className={`bento p-2 text-[11px] ${prefs.density === 'compact' ? 'border-[var(--accent)]' : ''}`}>Compact</button></div></div>
        <div className="mt-3 rounded-xl border border-white/10 p-3" style={{ background: prefs.surface, borderRadius: prefs.radius }}><div className="mb-2 flex items-center justify-between gap-2"><div className="flex items-center gap-2"><div className="h-7 w-7 rounded-lg" style={{ background: `linear-gradient(135deg,${prefs.accent},${prefs.accent2})` }} /><b className="text-sm">{prefs.appTitle || 'Nova'} preview</b></div><span className="rounded-full border border-white/15 px-2 py-0.5 text-[9px] font-bold" style={{ color: prefs.accent2 }}>{prefs.surfaceStyle ?? 'default'}</span></div><p className="text-[10px] text-[var(--muted)]">Colors, morphism depth ({prefs.glassBlur ?? 18}px blur), radius ({prefs.radius}px) and elevation preview here.</p><div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10"><div className="h-full w-2/3 rounded-full" style={{ background: `linear-gradient(90deg,${prefs.accent},${prefs.accent2})` }} /></div><button type="button" onClick={() => { sfx('success', true); }} className="mt-2 min-h-10 rounded-lg px-3.5 py-2 text-[10.5px] font-bold text-white" style={{ background: `linear-gradient(135deg,${prefs.accent},${prefs.accent2})` }}>Sample button</button></div>
      </div></Section>
      <Section title="DAY CELEBRATIONS & BIRTHDAY MODE"><div className="bento space-y-2.5 p-3">
        <div className="flex items-center justify-between gap-2">
          <div><p className="text-[11.5px] font-bold">{activeCeleb ? `${activeCeleb.emoji} ${activeCeleb.title}` : 'Automatic Calendar'}</p><p className="text-[9.5px] text-[var(--muted)]">Your Birthday, Christmas, Quaid Day, 14 August, 23 March, Defence Day, Iqbal Day &amp; Eid</p></div>
          <button
            type="button"
            onClick={() => {
              const target = activeCeleb ?? CELEBRATION_DAYS[0];
              playCelebrationMelody(target.melodyKind);
              window.dispatchEvent(new CustomEvent('nova:confetti', { detail: { colors: target.confettiColors } }));
            }}
            className="rounded-lg px-2.5 py-1.5 text-[10px] font-bold text-white shadow"
            style={activeCeleb ? { background: `linear-gradient(135deg, ${activeCeleb.accentA}, ${activeCeleb.accentB})` } : undefined}
          >
            Celebrate ✦
          </button>
        </div>
        <select aria-label="Celebration day mode" className="field w-full text-[11px]" value={celebCfg.overrideId ?? 'auto'} onChange={e => { const v = e.target.value; setCelebrationOverride(v === 'auto' ? null : v); setCelebTick(t => t + 1); sfx('toggle', true); }}>
          <option value="auto">Automatic (Calendar Day + Your Birthday)</option>
          <option value="user-birthday">🎂 Preview Personal Birthday Celebration</option>
          <option value="off">Disabled (Hide Celebration Banner)</option>
          {CELEBRATION_DAYS.map(c => <option key={c.id} value={c.id}>{c.emoji} {c.title}</option>)}
        </select>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <label className="block text-[10px]">
            <span className="micro mb-1 block">Your Birthday</span>
            <input type="date" aria-label="Celebration studio birthday" value={settings.birthday ?? ''} onChange={e => updateSettings({ birthday: e.target.value })} className="field w-full text-[11px]" />
          </label>
          <label className="flex items-center justify-between gap-2 rounded-xl border border-white/10 px-2.5 py-2 text-[10.5px]">
            <span>Auto event UI colors</span>
            <input type="checkbox" checked={settings.celebrationAuraAuto !== false} onChange={e => { updateSettings({ celebrationAuraAuto: e.target.checked }); sfx('toggle', true); }} className="h-4 w-4" />
          </label>
        </div>
      </div></Section>
      <Section title="READABILITY & ACCESSIBILITY"><div className="bento space-y-3 p-3">
        <label className="block text-[10px]">Text size · {settings.fontScale}%<input type="range" min="80" max="130" step="5" value={settings.fontScale} onChange={e => updateSettings({ fontScale: Number(e.target.value) })} className="mt-1 w-full" /></label>
        <label className="flex items-center justify-between text-[11px]">High contrast<select className="field" value={settings.contrast} onChange={e => updateSettings({ contrast: e.target.value as NovaSettings['contrast'] })}><option value="normal">Normal</option><option value="high">High</option></select></label>
        <label className="flex items-center justify-between text-[11px]">Reduced motion<select className="field" value={settings.motion} onChange={e => updateSettings({ motion: e.target.value as NovaSettings['motion'] })}><option value="full">Off</option><option value="reduced">On</option></select></label>
        <label className="flex items-center justify-between text-[11px]">Haptic vibration<input type="checkbox" checked={settings.haptics} onChange={e => { updateSettings({ haptics: e.target.checked }); sfx('toggle', e.target.checked); }} className="h-4 w-4" /></label>
        <label className="flex items-center justify-between text-[11px]">App-wide UI sounds<input type="checkbox" checked={settings.experimental?.soundAcrossApp !== false} onChange={e => updateSettings({ experimental: { ...settings.experimental, soundAcrossApp: e.target.checked } })} className="h-4 w-4" /></label>
        <div>
          <p className="micro mb-1.5">Dark &amp; Morphism presets ({THEMES.filter(t => t.mode === 'dark').length})</p>
          <div className="mb-2.5 flex flex-wrap gap-1.5">{THEMES.filter(t => t.mode === 'dark').map(theme => <button key={theme.id} onClick={() => { sfx('tap', true); updateSettings({ theme: theme.id }); }} className={`rounded-lg border px-2.5 py-1.5 text-[10px] ${settings.theme === theme.id ? 'border-[var(--accent)] bg-[var(--accent)]/15' : ''}`}>{theme.name}</button>)}</div>
          <p className="micro mb-1.5">Light &amp; Soft Morphism presets ({THEMES.filter(t => t.mode === 'light').length})</p>
          <div className="flex flex-wrap gap-1.5">{THEMES.filter(t => t.mode === 'light').map(theme => <button key={theme.id} onClick={() => { sfx('tap', true); updateSettings({ theme: theme.id }); }} className={`rounded-lg border px-2.5 py-1.5 text-[10px] ${settings.theme === theme.id ? 'border-[var(--accent)] bg-[var(--accent)]/15' : ''}`}>{theme.name}</button>)}</div>
        </div>
      </div></Section>
      <Btn onClick={resetAppearance} variant="ghost"><RotateCcw size={14} /> Reset appearance</Btn>
    </>}
    {tab === 'content' && <>
      <div className="mb-3 flex gap-2"><div className="relative flex-1"><Search size={14} className="absolute left-3 top-3 text-[var(--muted)]" /><input className="field w-full pl-8" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search your added material…" /></div><button onClick={() => setEditing({ id: '', subject: 'Computer Science', chapter: '', kind: 'Definition', title: '', definition: '', explanation: '', examples: '', questions: '', updatedAt: '' })} className="grad grid h-10 w-10 place-items-center rounded-xl text-white"><Plus size={18} /></button></div>
      <select className="field mb-3 w-full" value={subjectFilter} onChange={e => setSubjectFilter(e.target.value)}><option>All</option>{SUBJECTS.map(s => <option key={s}>{s}</option>)}</select>
      {editing ? <div className="bento mb-3 space-y-2 p-3"><div className="flex items-center justify-between"><b className="text-sm">{editing.id ? 'Edit material' : 'New material'}</b><button onClick={() => setEditing(null)} className="text-xs">Cancel</button></div>
        <select className="field w-full" value={editing.subject} onChange={e => setEditing({ ...editing, subject: e.target.value })}>{SUBJECTS.map(s => <option key={s}>{s}</option>)}</select>
        <input className="field w-full" value={editing.chapter} onChange={e => setEditing({ ...editing, chapter: e.target.value })} placeholder="Chapter / unit name" />
        <div className="grid grid-cols-2 gap-2"><input className="field" value={editing.kind} onChange={e => setEditing({ ...editing, kind: e.target.value })} placeholder="Type: Definition / MCQ…" /><input className="field" value={editing.title} onChange={e => setEditing({ ...editing, title: e.target.value })} placeholder="Title (required)" /></div>
        <textarea className="field min-h-20 w-full" value={editing.definition} onChange={e => setEditing({ ...editing, definition: e.target.value })} placeholder="Definition / key answer" /><textarea className="field min-h-24 w-full" value={editing.explanation} onChange={e => setEditing({ ...editing, explanation: e.target.value })} placeholder="Detailed explanation / notes" /><textarea className="field min-h-20 w-full" value={editing.examples} onChange={e => setEditing({ ...editing, examples: e.target.value })} placeholder="Examples / solved steps" /><textarea className="field min-h-20 w-full" value={editing.questions} onChange={e => setEditing({ ...editing, questions: e.target.value })} placeholder="Practice questions (one per line)" />
        <Btn onClick={saveMaterial} disabled={!editing.title.trim()}><Save size={14} /> Save material</Btn>
      </div> : null}
      {filtered.length === 0 ? <div className="bento p-5 text-center"><BookOpen size={25} className="mx-auto mb-2 text-[var(--muted)]" /><p className="text-xs font-semibold">No custom material yet</p><p className="mt-1 text-[10px] text-[var(--muted)]">Add your own definitions, notes, examples and questions. Built-in textbook content stays intact.</p></div> : filtered.map(m => <article key={m.id} className="bento mb-2 p-3"><div className="flex items-start gap-2"><div className="min-w-0 flex-1"><p className="micro">{m.subject} · {m.chapter || 'General'} · {m.kind}</p><h3 className="mt-1 text-sm font-bold">{m.title}</h3>{m.definition && <p className="mt-1 text-[11px]">{m.definition}</p>}{m.explanation && <p className="mt-1 whitespace-pre-wrap text-[10px] text-[var(--muted)]">{m.explanation}</p>}{m.examples && <p className="mt-1 whitespace-pre-wrap text-[10px]">Examples: {m.examples}</p>}{m.questions && <p className="mt-1 whitespace-pre-wrap text-[10px]">Practice: {m.questions}</p>}</div><button onClick={() => setEditing(m)} aria-label="Edit material" className="p-1"><Pencil size={14} /></button><button onClick={() => setMaterials(old => old.filter(x => x.id !== m.id))} aria-label="Delete material" className="p-1 text-red-400"><Trash2 size={14} /></button></div></article>)}
      <p className="mt-2 text-center text-[9px] text-[var(--muted)]">{materials.length} custom item(s) · saved automatically on this device</p>
    </>}
    {tab==='backup'&&<Section title="YOUR EDITS, YOUR CONTROL"><div className="bento space-y-3 p-3"><p className="text-[11px] text-[var(--muted)]">Export your colors and accessibility settings as an integrity-checked {brand('NOVA v11.50')} JSON file (unencrypted checksum format; use Settings → Backup for AES-256-GCM encryption). User-uploaded learning materials and device media stay on-device and are excluded from backups for security.</p><Btn onClick={exportStudio}><Upload size={14}/> Export Studio backup</Btn><label className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/10 px-3 text-[11px] font-semibold"><Download size={14}/> Import Studio backup<input type="file" accept="application/json,.json" className="hidden" onChange={e=>{const f=e.target.files?.[0];e.target.value='';void importStudio(f);}}/></label><div className="rounded-lg bg-white/[.04] p-2 text-[9px] leading-relaxed text-[var(--muted)]">Storage: browser localStorage (device/browser profile). Clearing app data or uninstalling may erase local changes. Integrity checksums detect accidental tampering or blocked user-uploaded material payloads.</div></div></Section>}
  </ModuleShell>;
}
