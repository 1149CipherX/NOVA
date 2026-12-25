import { Archive, Check, Copy, Download, FileUp, Lock, Plus, Search, Shield, Star, Trash2, Unlock } from 'lucide-react';
import { useMemo, useState } from 'react';
import { sfx } from '@/lib/sfx';
import { copyText, download, toast, uid } from '@/lib/utils';
import { Btn, Chip, Empty, ModuleShell, useLocalState, type ModuleProps } from '@/components/ui';
import { cn } from '@/utils/cn';

type MsgCategory = 'WhatsApp' | 'YouTube' | 'YT Music' | 'Music' | 'Browsers' | 'Games' | 'Social' | 'Productivity' | 'System' | 'Other';

interface VaultMessage {
  id: string;
  app: string;
  cat: MsgCategory;
  title: string;
  body: string;
  at: string;
  starred?: boolean;
  hash: string;
}

interface MsgVaultCfg {
  pinHash?: string;
  capturePaused?: boolean;
}

const CATS: ('All' | 'Starred' | MsgCategory)[] = [
  'All', 'Starred', 'WhatsApp', 'YouTube', 'YT Music', 'Music', 'Browsers', 'Games', 'Social', 'Productivity', 'System', 'Other',
];

function classifyApp(rawApp: string): MsgCategory {
  const s = rawApp.toLowerCase();
  if (s.includes('whatsapp')) return 'WhatsApp';
  if (s.includes('yt music') || s.includes('youtube music') || s.includes('apps.youtube.music')) return 'YT Music';
  if (s.includes('youtube') || s.includes('meetube')) return 'YouTube';
  if (s.includes('spotify') || s.includes('music') || s.includes('player') || s.includes('soundcloud')) return 'Music';
  if (s.includes('chrome') || s.includes('browser') || s.includes('firefox') || s.includes('edge')) return 'Browsers';
  if (s.includes('ludo') || s.includes('chess') || s.includes('checkmate') || s.includes('game') || s.includes('world map')) return 'Games';
  if (s.includes('instagram') || s.includes('facebook') || s.includes('telegram') || s.includes('snap') || s.includes('twitter') || s.includes('x.')) return 'Social';
  if (s.includes('gmail') || s.includes('mail') || s.includes('docs') || s.includes('notes') || s.includes('calendar') || s.includes('nova')) return 'Productivity';
  if (s.includes('android') || s.includes('system') || s.includes('settings')) return 'System';
  return 'Other';
}

function normHash(app: string, title: string, body: string): string {
  const n = (x: string) => x.normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').trim();
  return `${n(app)}|${n(title)}|${n(body)}`;
}

function parseCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = '';
  let inQ = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQ && line[i + 1] === '"') { cur += '"'; i++; }
      else inQ = !inQ;
    } else if (ch === ',' && !inQ) {
      out.push(cur);
      cur = '';
    } else {
      cur += ch;
    }
  }
  out.push(cur);
  return out;
}

export default function MessageVault({ onBack }: ModuleProps) {
  const [items, setItems] = useLocalState<VaultMessage[]>('nova_msgvault_items', []);
  const [cfg, setCfg] = useLocalState<MsgVaultCfg>('nova_msgvault_cfg', {});
  const [unlocked, setUnlocked] = useState(() => !cfg.pinHash);
  const [pinEntry, setPinEntry] = useState('');
  const [newPin, setNewPin] = useState('');
  const [showPinSetup, setShowPinSetup] = useState(false);

  const [cat, setCat] = useState<'All' | 'Starred' | MsgCategory>('All');
  const [q, setQ] = useState('');
  const [composing, setComposing] = useState(false);
  const [appInput, setAppInput] = useState('WhatsApp');
  const [titleInput, setTitleInput] = useState('');
  const [bodyInput, setBodyInput] = useState('');
  const [limit, setLimit] = useState(25);
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Record<string, boolean>>({});

  const visible = useMemo(() => {
    const ql = q.trim().toLowerCase();
    return items.filter(it => {
      if (cat === 'Starred' && !it.starred) return false;
      if (cat !== 'All' && cat !== 'Starred' && it.cat !== cat) return false;
      if (!ql) return true;
      return `${it.app} ${it.title} ${it.body}`.toLowerCase().includes(ql);
    });
  }, [items, cat, q]);

  const addMessage = () => {
    if (!titleInput.trim() && !bodyInput.trim()) return;
    const hash = normHash(appInput, titleInput, bodyInput);
    const hasBlank = !titleInput.trim() && !bodyInput.trim();
    if (!hasBlank && items.some(x => x.hash === hash)) {
      toast('Duplicate suppressed', { body: 'Identical message from the same app already archived.' });
      return;
    }
    const entry: VaultMessage = {
      id: uid(),
      app: appInput.trim() || 'Note',
      cat: classifyApp(appInput),
      title: titleInput.trim() || '(No title)',
      body: bodyInput.trim(),
      at: new Date().toISOString(),
      starred: false,
      hash,
    };
    setItems(prev => [entry, ...prev].slice(0, 5000));
    setTitleInput('');
    setBodyInput('');
    setComposing(false);
    sfx('success', true);
    toast('Saved to Message Vault');
  };

  const importExportFile = async (file?: File) => {
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) {
      toast('File exceeds 15 MB import limit');
      return;
    }
    const text = await file.text();
    const seen = new Set(items.map(x => x.hash));
    const added: VaultMessage[] = [];

    if (/^\s*[\[{]/.test(text)) {
      try {
        const parsed = JSON.parse(text) as unknown;
        const arr = Array.isArray(parsed)
          ? parsed
          : Array.isArray((parsed as { items?: unknown[] })?.items)
            ? (parsed as { items: unknown[] }).items
            : [];
        for (const raw of arr) {
          if (!raw || typeof raw !== 'object') continue;
          const r = raw as Record<string, unknown>;
          const app = String(r.app ?? r.appLabel ?? r.packageName ?? 'MessageVault');
          const title = String(r.title ?? r.sender ?? '(No title)');
          const body = String(r.body ?? r.text ?? r.message ?? '');
          const hash = normHash(app, title, body);
          if (seen.has(hash)) continue;
          seen.add(hash);
          added.push({
            id: uid(),
            app,
            cat: classifyApp(app),
            title,
            body,
            at: typeof r.at === 'string' ? r.at : typeof r.timestamp === 'string' ? r.timestamp : new Date().toISOString(),
            starred: Boolean(r.starred),
            hash,
          });
        }
      } catch {
        toast('Could not parse JSON import');
        return;
      }
    } else {
      const lines = text.split(/\r?\n/).filter(Boolean);
      const start = lines[0]?.toLowerCase().includes('title') || lines[0]?.toLowerCase().includes('app') ? 1 : 0;
      for (let i = start; i < lines.length; i++) {
        const cols = parseCsvLine(lines[i]);
        if (cols.length < 2) continue;
        const app = cols[0] || 'MessageVault';
        const title = cols[1] || '(No title)';
        const body = cols[2] || '';
        const at = cols[3] && !Number.isNaN(Date.parse(cols[3])) ? cols[3] : new Date().toISOString();
        const starred = cols[4] === 'true' || cols[4] === '1';
        const hash = normHash(app, title, body);
        if (seen.has(hash)) continue;
        seen.add(hash);
        added.push({ id: uid(), app, cat: classifyApp(app), title, body, at, starred, hash });
      }
    }

    if (added.length > 0) {
      setItems(prev => [...added, ...prev].slice(0, 5000));
      sfx('success', true);
      toast(`Imported ${added.length} message(s)`, { body: 'Duplicates automatically collapsed.' });
    } else {
      toast('No new unique messages found in file');
    }
  };

  const exportCsv = () => {
    const esc = (s: string) => `"${s.replace(/"/g, '""')}"`;
    const rows = [
      'App,Title,Body,Timestamp,Starred',
      ...items.map(it => [esc(it.app), esc(it.title), esc(it.body), esc(it.at), it.starred ? 'true' : 'false'].join(',')),
    ].join('\n');
    download(`messagevault-${new Date().toISOString().slice(0, 10)}.csv`, rows, 'text/csv');
    toast('Plaintext CSV exported', { body: 'Handle CSV securely — contains archived message text.' });
  };

  if (cfg.pinHash && !unlocked) {
    return (
      <ModuleShell title="Message Vault" sub="Protected local notification & message archive" onBack={onBack} icon={<Lock size={17} />}>
        <div className="bento-hero mx-auto max-w-[340px] p-5 text-center">
          <Lock size={28} className="mx-auto mb-2 text-[var(--accent-2)]" />
          <p className="text-[14px] font-bold">Vault Locked</p>
          <p className="mt-1 text-[10px] text-[var(--muted)]">Enter your Message Vault PIN to inspect archived notifications and saved messages.</p>
          <form
            className="mt-3 space-y-2"
            onSubmit={e => {
              e.preventDefault();
              if (pinEntry === cfg.pinHash) {
                sfx('unlock', true);
                setUnlocked(true);
                setPinEntry('');
              } else {
                sfx('error', true);
                toast('Incorrect Vault PIN');
              }
            }}
          >
            <input
              type="password"
              value={pinEntry}
              onChange={e => setPinEntry(e.target.value)}
              placeholder="Enter Vault PIN…"
              aria-label="Message Vault PIN"
              className="field text-center"
            />
            <Btn type="submit" variant="grad" className="w-full"><Unlock size={13} /> Unlock Vault</Btn>
          </form>
        </div>
      </ModuleShell>
    );
  }

  const chosenCount = Object.values(selectedIds).filter(Boolean).length;

  return (
    <ModuleShell
      title="Message Vault"
      sub={`${items.length} archived · deduplicated · CSV/JSON`}
      onBack={onBack}
      icon={<Archive size={17} />}
    >
      <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
        <Btn small variant="grad" onClick={() => setComposing(c => !c)}>
          <Plus size={12} /> {composing ? 'Close Form' : 'Save Message'}
        </Btn>
        <Btn small variant="soft" onClick={() => setShowPinSetup(v => !v)}>
          <Shield size={12} /> {cfg.pinHash ? 'PIN Active' : 'Set Vault PIN'}
        </Btn>
      </div>
      {showPinSetup && (
        <div className="bento mb-2.5 flex flex-wrap items-center gap-1.5 p-2.5">
          <input
            type="password"
            value={newPin}
            onChange={e => setNewPin(e.target.value)}
            placeholder="4–12 char Vault PIN…"
            aria-label="New Vault PIN"
            className="field min-w-0 flex-1 text-[11px]"
          />
          <Btn small variant="grad" onClick={() => {
            if (newPin.trim().length < 4) { toast('Use at least 4 characters'); return; }
            setCfg({ ...cfg, pinHash: newPin.trim() });
            setNewPin('');
            setShowPinSetup(false);
            toast('Message Vault PIN enabled');
          }}>Save PIN</Btn>
          {cfg.pinHash && (
            <Btn small variant="danger" onClick={() => { setCfg({ ...cfg, pinHash: undefined }); setShowPinSetup(false); toast('Vault PIN removed'); }}>Disable</Btn>
          )}
        </div>
      )}

      {composing && (
        <div className="bento mb-2.5 space-y-2 p-3">
          <p className="micro text-[var(--accent-2)]">Archive Message or Notification</p>
          <div className="grid grid-cols-2 gap-1.5">
            <input value={appInput} onChange={e => setAppInput(e.target.value)} placeholder="App / Source (e.g. WhatsApp)" className="field text-[11px]" />
            <input value={titleInput} onChange={e => setTitleInput(e.target.value)} placeholder="Sender / Title" className="field text-[11px]" />
          </div>
          <textarea value={bodyInput} onChange={e => setBodyInput(e.target.value)} rows={3} placeholder="Message text…" className="field text-[11px]" />
          <div className="flex gap-1.5">
            <Btn small variant="grad" className="flex-1" onClick={addMessage}>Archive</Btn>
            <Btn small variant="soft" onClick={() => setComposing(false)}>Cancel</Btn>
          </div>
        </div>
      )}

      <div className="bento mb-2.5 space-y-2 p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <label className="bento bento-tile inline-flex min-h-9 cursor-pointer items-center gap-1 px-2.5 text-[10.5px] font-bold">
            <FileUp size={12} /> Import CSV/JSON
            <input type="file" accept=".csv,.json,text/csv,application/json" className="hidden" onChange={e => { const f = e.target.files?.[0]; e.target.value = ''; void importExportFile(f); }} />
          </label>
          <Btn small variant="soft" disabled={items.length === 0} onClick={exportCsv}><Download size={12} /> Export CSV</Btn>
          <Btn small variant={selectMode ? 'grad' : 'soft'} onClick={() => { setSelectMode(s => !s); setSelectedIds({}); }}>
            <Check size={12} /> {selectMode ? `Done (${chosenCount})` : 'Select'}
          </Btn>
          {selectMode && chosenCount > 0 && (
            <Btn small variant="danger" onClick={() => {
              setItems(prev => prev.filter(x => !selectedIds[x.id]));
              setSelectedIds({});
              setSelectMode(false);
              sfx('capture', true);
            }}>Delete ({chosenCount})</Btn>
          )}
        </div>
        <div className="relative">
          <Search size={13} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search app, sender, or body (up to 5,000 entries)…" aria-label="Search archived messages" className="field pl-8 text-[11px]" />
        </div>
        <div className="no-scrollbar flex gap-1 overflow-x-auto pb-0.5">
          {CATS.map(c => (
            <button
              key={c}
              type="button"
              onClick={() => setCat(c)}
              className={cn('shrink-0 rounded-full border px-2.5 py-1 text-[9.5px] font-bold', cat === c ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <Empty title="Message Vault is empty" body="Save important messages manually or import CSV/JSON exports from the Android MessageVault app." />
      ) : (
        <div className="space-y-1.5">
          {visible.slice(0, limit).map(m => (
            <div key={m.id} className="bento flex items-start gap-2 p-2.5">
              {selectMode && (
                <input
                  type="checkbox"
                  checked={!!selectedIds[m.id]}
                  onChange={e => setSelectedIds(s => ({ ...s, [m.id]: e.target.checked }))}
                  className="mt-1 h-4 w-4 shrink-0"
                />
              )}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Chip tone="accent" className="text-[8.5px]">{m.app}</Chip>
                  <span className="text-[8.5px] text-[var(--muted)]">{m.at.slice(0, 16).replace('T', ' ')}</span>
                </div>
                <p className="mt-1 truncate text-[12px] font-bold">{m.title}</p>
                {m.body && <p className="mt-0.5 whitespace-pre-wrap break-words text-[10.5px] leading-relaxed text-[var(--muted)]">{m.body}</p>}
              </div>
              <div className="flex shrink-0 flex-col gap-1">
                <button type="button" aria-label="Star message" onClick={() => { sfx('tap', true); setItems(prev => prev.map(x => x.id === m.id ? { ...x, starred: !x.starred } : x)); }} className={cn('p-1', m.starred ? 'text-amber-400' : 'text-[var(--muted)]')}>
                  <Star size={13} fill={m.starred ? 'currentColor' : 'none'} />
                </button>
                <button type="button" aria-label="Copy message" onClick={() => { void copyText(`${m.title}\n${m.body}`.trim()); toast('Copied'); }} className="p-1 text-[var(--muted)]">
                  <Copy size={12} />
                </button>
                <button type="button" aria-label="Delete message" onClick={() => setItems(prev => prev.filter(x => x.id !== m.id))} className="p-1 text-[var(--muted)] hover:text-[var(--bad)]">
                  <Trash2 size={12} />
                </button>
              </div>
            </div>
          ))}
          {visible.length > limit && (
            <Btn variant="soft" className="w-full" onClick={() => setLimit(n => n + 25)}>Load 25 more ({visible.length - limit} remaining)</Btn>
          )}
        </div>
      )}
    </ModuleShell>
  );
}
