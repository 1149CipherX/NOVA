import { FileText, Network, Code2, Play, Lightbulb, Check, Download, Upload, Save, Copy, Trash2, Search, Terminal, RotateCcw, BookOpen, FileCode2, Wifi, Radar, RefreshCw, Eye, FilePlus2 } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { URDU_DICT, PY_EXERCISES } from '@/data/knowledge/toolsData';
import { PYTHON_BASICS_LESSONS } from '@/data/knowledge/moduleEmpowerPack';
import { parseCidr, parseLanScanText, parseUrl, PORTS, type LanDevice, type SubnetInfo } from '@/lib/net';
import { NET_PROVIDERS, netJson, netRequest, useOnlineStatus } from '@/lib/netClient';
import { runPython } from '@/lib/python';
import { openPurposeVault, PURPOSE_TRIGGER_CODE } from '@/lib/purposeVault';
import { addXp } from '@/lib/xp';
import { getSettings } from '@/lib/storage';
import { copyText, download, fmtBytes, toast } from '@/lib/utils';
import { PdfReaderModal } from '@/components/PdfReaderModal';
import { GENERAL_VAULT_SUBJECT_ID, getSubjectFileBlob, getSubjectFiles, isImageFile, isPdfFile, isTextFile, removeSubjectFile, saveSubjectFile, SUBJECT_FILE_ACCEPT, SUBJECT_FILES_EVENT, type SubjectFileMeta } from '@/lib/subjectFiles';
import { Btn, Chip, ErrorAlert, Modal, ModuleShell, Progress, Section, Tabs, useLocalState, type ModuleProps } from '@/components/ui';
import { cn } from '@/utils/cn';
import { useBrand } from '@/lib/brand';

/* ================= Doc Studio ================= */
export function DocStudio({ onBack }: ModuleProps) {
  const [tab, setTab] = useState<'pdf' | 'png' | 'md' | 'urdu'>('pdf');
  return (
    <ModuleShell title="Doc Studio" sub="Offline PDF vault & viewer · Text → PNG · markdown · Urdu dictionary" onBack={onBack} icon={<FileText size={17} />}>
      <Tabs tabs={[{ id: 'pdf', label: 'PDF Vault' }, { id: 'png', label: 'Text → PNG' }, { id: 'md', label: 'Markdown' }, { id: 'urdu', label: 'Urdu dictionary' }]} active={tab} onChange={setTab} />
      {tab === 'pdf' && <PdfDocsVault />}
      {tab === 'png' && <TextToPng />}
      {tab === 'md' && <MarkdownView />}
      {tab === 'urdu' && <UrduDict />}
    </ModuleShell>
  );
}

function PdfDocsVault() {
  const b = useBrand();
  const [files, setFiles] = useState<SubjectFileMeta[]>(() => getSubjectFiles());
  const [scope, setScope] = useState<'all' | 'vault' | 'pdf-only'>('all');
  const [query, setQuery] = useState('');
  const [heading, setHeading] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [pdfPreview, setPdfPreview] = useState<{ meta: SubjectFileMeta; blob: Blob } | null>(null);
  const [filePreview, setFilePreview] = useState<{ meta: SubjectFileMeta; url: string; text?: string } | null>(null);

  useEffect(() => {
    const sync = () => setFiles(getSubjectFiles());
    window.addEventListener(SUBJECT_FILES_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(SUBJECT_FILES_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const closeFilePreview = () => {
    setFilePreview(cur => {
      if (cur?.url) URL.revokeObjectURL(cur.url);
      return null;
    });
  };
  useEffect(() => () => { closeFilePreview(); }, []);

  const handleImport = async (picked: FileList | null) => {
    if (!picked?.length) return;
    setBusy(true);
    try {
      const arr = Array.from(picked);
      for (let i = 0; i < arr.length; i++) {
        const h = arr.length > 1 && heading.trim() ? `${heading.trim()} (${i + 1})` : heading;
        await saveSubjectFile({ subjectId: GENERAL_VAULT_SUBJECT_ID, heading: h, note, file: arr[i] });
      }
      setHeading('');
      setNote('');
      setFiles(getSubjectFiles());
      toast(arr.length === 1 ? b('Stored inside NOVA PDF Vault') : `${arr.length} ${b('files stored inside NOVA')}`, {
        body: 'Saved offline in IndexedDB — tap “Open in App” to read without downloading.',
      });
    } catch (err) {
      toast('Could not store file', { body: err instanceof Error ? err.message : 'File import failed.' });
    } finally {
      setBusy(false);
    }
  };

  const handleAction = async (meta: SubjectFileMeta, mode: 'open' | 'save-device') => {
    const blob = await getSubjectFileBlob(meta.id);
    if (!blob) {
      toast('File missing on this device', { body: 'The local file could not be loaded from IndexedDB.' });
      return;
    }
    if (mode === 'save-device') {
      download(meta.fileName, blob, meta.mime);
      return;
    }
    if (isPdfFile(meta)) {
      closeFilePreview();
      setPdfPreview({ meta, blob });
      return;
    }
    const url = URL.createObjectURL(blob);
    if (isTextFile(meta)) {
      const text = (await blob.text()).slice(0, 60000);
      closeFilePreview();
      setFilePreview({ meta, url, text });
      return;
    }
    if (isImageFile(meta)) {
      closeFilePreview();
      setFilePreview({ meta, url });
      return;
    }
    URL.revokeObjectURL(url);
    download(meta.fileName, blob, meta.mime);
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return files.filter(f => {
      if (scope === 'vault' && f.subjectId !== GENERAL_VAULT_SUBJECT_ID) return false;
      if (scope === 'pdf-only' && !isPdfFile(f)) return false;
      if (!q) return true;
      return `${f.heading} ${f.fileName} ${f.note} ${f.subjectId}`.toLowerCase().includes(q);
    });
  }, [files, scope, query]);

  return (
    <div className="space-y-3">
      <div className="bento bento-hero p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[12.5px] font-bold">In-App PDF &amp; Document Vault</p>
            <p className="mt-0.5 text-[10px] leading-relaxed text-[var(--muted)]">
              Store <code>.pdf</code> files inside {b('NOVA')} and read them page-by-page offline — separate from downloading/saving to your phone storage.
            </p>
          </div>
          <Chip tone="accent">{files.filter(isPdfFile).length} PDFs stored</Chip>
        </div>
        <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
          <input
            value={heading}
            onChange={e => setHeading(e.target.value)}
            placeholder="Title / heading (optional, uses filename if blank)"
            aria-label="PDF document title"
            maxLength={120}
            className="field text-[11.5px]"
          />
          <input
            value={note}
            onChange={e => setNote(e.target.value)}
            placeholder="Optional note (e.g. Ch 14 notes or past paper)"
            aria-label="PDF document note"
            maxLength={300}
            className="field text-[11.5px]"
          />
        </div>
        <label className="grad mt-2.5 inline-flex min-h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 text-[11.5px] font-bold text-white shadow">
          <FilePlus2 size={14} /> {busy ? b('Storing in NOVA Vault…') : 'Store .pdf / Document Inside App'}
          <input
            type="file"
            accept={SUBJECT_FILE_ACCEPT}
            multiple
            disabled={busy}
            aria-label="Store PDF or document inside app"
            className="hidden"
            onChange={e => { void handleImport(e.target.files); e.target.value = ''; }}
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <div className="relative flex-1 min-w-[160px]">
          <Search size={13} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search stored PDFs & files…"
            aria-label="Search stored PDFs"
            className="field h-9 pl-8 py-0 text-[11px]"
          />
        </div>
        {([
          ['all', `All (${files.length})`],
          ['pdf-only', `PDFs (${files.filter(isPdfFile).length})`],
          ['vault', 'App Vault Only'],
        ] as const).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setScope(id)}
            className={cn('h-9 rounded-lg border px-2.5 text-[10px] font-bold', scope === id ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}
          >
            {label}
          </button>
        ))}
      </div>

      <Section title={`Stored files · ${filtered.length}`}>
        {filtered.length === 0 ? (
          <div className="bento p-4 text-center text-[11px] text-[var(--muted)]">
            No files in this view yet. Tap “Store .pdf / Document Inside App” above to add a PDF and read it offline inside {b('NOVA')}.
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map(file => (
              <article key={file.id} className="bento p-3">
                <div className="flex items-start gap-2.5">
                  <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[color-mix(in_srgb,var(--accent)_16%,transparent)] text-[9.5px] font-extrabold uppercase text-[var(--accent-2)]">
                    {file.ext.slice(0, 4)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <h3 className="truncate text-[12.5px] font-bold">{file.heading}</h3>
                      <Chip tone={file.subjectId === GENERAL_VAULT_SUBJECT_ID ? 'accent' : 'muted'}>
                        {file.subjectId === GENERAL_VAULT_SUBJECT_ID ? 'App Vault' : file.subjectId}
                      </Chip>
                    </div>
                    <p className="mt-0.5 truncate text-[10px] text-[var(--muted)]">
                      {file.fileName} · {fmtBytes(file.size)} · {new Date(file.addedAt).toLocaleDateString()}
                    </p>
                    {file.note && <p className="mt-1 text-[10.5px] text-[var(--muted)]">{file.note}</p>}
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => void handleAction(file, 'open')}
                        className="grad inline-flex min-h-8 items-center gap-1 rounded-lg px-2.5 text-[10px] font-bold text-white"
                      >
                        <Eye size={12} /> Open in App
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleAction(file, 'save-device')}
                        className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-white/10 bg-white/[.04] px-2.5 text-[10px] font-semibold"
                      >
                        <Download size={12} /> Save On Device / Download
                      </button>
                      <button
                        type="button"
                        onClick={() => { void removeSubjectFile(file.id); toast(b('Removed from NOVA Vault')); }}
                        aria-label={`Remove ${file.heading}`}
                        className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-[color-mix(in_srgb,var(--bad)_35%,transparent)] px-2 text-[10px] text-[var(--bad)]"
                      >
                        <Trash2 size={11} />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </Section>

      <PdfReaderModal
        open={!!pdfPreview}
        title={pdfPreview?.meta.heading ?? 'PDF Reader'}
        fileName={pdfPreview?.meta.fileName ?? 'document.pdf'}
        blob={pdfPreview?.blob ?? null}
        note={pdfPreview?.meta.note}
        onClose={() => setPdfPreview(null)}
        onSaveOnDevice={() => { if (pdfPreview) void handleAction(pdfPreview.meta, 'save-device'); }}
      />

      <Modal open={!!filePreview} onClose={closeFilePreview} title={filePreview?.meta.heading ?? 'Preview'} wide>
        {filePreview && (
          <div className="space-y-2.5">
            <p className="text-[10px] text-[var(--muted)]">{filePreview.meta.fileName} · {fmtBytes(filePreview.meta.size)}</p>
            {filePreview.text !== undefined ? (
              <pre className="max-h-[52dvh] overflow-auto whitespace-pre-wrap rounded-xl border border-white/10 p-3 font-mono text-[10.5px] leading-relaxed">
                {filePreview.text}
              </pre>
            ) : (
              <img src={filePreview.url} alt={filePreview.meta.heading} className="max-h-[54dvh] w-full rounded-xl object-contain" />
            )}
            <Btn variant="soft" className="w-full" onClick={() => void handleAction(filePreview.meta, 'save-device')}>
              <Download size={14} /> Save On Device / Download
            </Btn>
          </div>
        )}
      </Modal>
    </div>
  );
}
function wrapText(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const out: string[] = [];
  for (const para of text.split('\n')) {
    let line = '';
    for (const word of para.split(/\s+/)) {
      const test = line ? line + ' ' + word : word;
      if (ctx.measureText(test).width > maxW && line) { out.push(line); line = word; }
      else line = test;
    }
    out.push(line);
  }
  return out;
}
function TextToPng() {
  const b = useBrand();
  const [text, setText] = useState('Discipline is choosing\nbetween what you want now\nand what you want most.');
  const [theme, setTheme] = useState('nebula');
  const [fontSize, setFontSize] = useState(30);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const themes: Record<string, [string, string, string]> = {
    nebula: ['#151129', '#0b1224', '#e8ebf4'], paper: ['#f5f0e6', '#e8e0d0', '#232019'], emerald: ['#0c1f17', '#07130d', '#d9f4e5'], rose: ['#241019', '#130811', '#f7dbe7'],
  };
  const render = () => {
    const cv = canvasRef.current; if (!cv) return;
    const ctx = cv.getContext('2d')!;
    cv.width = 800; cv.height = 500;
    const [c1, c2, ink] = themes[theme];
    const g = ctx.createLinearGradient(0, 0, 800, 500);
    g.addColorStop(0, c1); g.addColorStop(1, c2);
    ctx.fillStyle = g; ctx.fillRect(0, 0, 800, 500);
    ctx.fillStyle = ink + '18';
    for (let x = 30; x < 800; x += 34) for (let y = 30; y < 500; y += 34) ctx.fillRect(x, y, 1.5, 1.5);
    ctx.fillStyle = ink;
    ctx.font = `600 ${fontSize}px ui-sans-serif, system-ui, sans-serif`;
    const lines = wrapText(ctx, text, 680);
    const lh = fontSize * 1.45;
    let y = 250 - ((lines.length - 1) * lh) / 2;
    for (const l of lines) { ctx.fillText(l, 60, y); y += lh; }
    ctx.font = '600 15px ui-sans-serif, sans-serif';
    ctx.globalAlpha = 0.55;
    ctx.fillText(b('NOVA ✦ · made offline'), 60, 462);
    ctx.globalAlpha = 1;
  };
  useEffect(render, [text, theme, fontSize]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div>
      <textarea value={text} onChange={e => setText(e.target.value)} rows={4} className="field mb-2" aria-label="Text to render" />
      <div className="mb-2 flex gap-1.5">
        {Object.keys(themes).map(t => <button key={t} onClick={() => setTheme(t)} className={cn('min-h-9 flex-1 rounded-lg border text-[10px] font-bold capitalize', theme === t ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}>{t}</button>)}
      </div>
      <input type="range" min={18} max={48} value={fontSize} onChange={e => setFontSize(Number(e.target.value))} className="mb-2 w-full" aria-label="Font size" />
      <canvas ref={canvasRef} className="bento w-full" aria-label="Text image preview" />
      <Btn variant="grad" className="mt-2 w-full" onClick={() => { render(); canvasRef.current?.toBlob(b => b && download('nova-text.png', b, 'image/png')); }}><Download size={13} /> Download PNG (800×500)</Btn>
    </div>
  );
}
function inlineMd(s: string): ReactNode[] {
  const parts: ReactNode[] = [];
  const re = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  let last = 0, m: RegExpExecArray | null, k = 0;
  while ((m = re.exec(s))) {
    if (m.index > last) parts.push(s.slice(last, m.index));
    const t = m[0];
    if (t.startsWith('**')) parts.push(<b key={k++}>{t.slice(2, -2)}</b>);
    else if (t.startsWith('`')) parts.push(<code key={k++} className="rounded bg-white/10 px-1 font-mono text-[10.5px] text-[var(--accent-2)]">{t.slice(1, -1)}</code>);
    else parts.push(<i key={k++}>{t.slice(1, -1)}</i>);
    last = m.index + t.length;
  }
  if (last < s.length) parts.push(s.slice(last));
  return parts;
}
function MarkdownView() {
  const [md, setMd] = useState('# Revision plan\n\n**Boards 2027** — one unit per day.\n\n- Physics: *electrostatics* today\n- Math: `integration by parts`\n- English: 5 new words\n\n> Consistency beats intensity.\n\n## Tomorrow\n\n- CS: virtual functions\n- Take a 20-min Exam Hall paper');
  const blocks = useMemo(() => {
    const out: ReactNode[] = [];
    let list: string[] = [];
    const flush = (k: number) => { if (list.length) { out.push(<ul key={'ul' + k} className="mb-2 list-disc space-y-1 pl-5">{list.map((l, i) => <li key={i}>{inlineMd(l)}</li>)}</ul>); list = []; } };
    md.split('\n').forEach((line, i) => {
      if (/^- /.test(line)) { list.push(line.slice(2)); return; }
      flush(i);
      if (line.startsWith('### ')) out.push(<h3 key={i} className="mb-1 mt-2 text-[13px] font-bold">{inlineMd(line.slice(4))}</h3>);
      else if (line.startsWith('## ')) out.push(<h2 key={i} className="mb-1 mt-3 text-[15px] font-bold">{inlineMd(line.slice(3))}</h2>);
      else if (line.startsWith('# ')) out.push(<h1 key={i} className="mb-2 mt-2 text-[18px]">{inlineMd(line.slice(2))}</h1>);
      else if (line.startsWith('> ')) out.push(<blockquote key={i} className="mb-2 border-l-2 border-[var(--accent)] pl-3 text-[11.5px] italic text-[var(--muted)]">{inlineMd(line.slice(2))}</blockquote>);
      else if (line.trim()) out.push(<p key={i} className="mb-2">{inlineMd(line)}</p>);
    });
    flush(999);
    return out;
  }, [md]);
  return (
    <div>
      <textarea value={md} onChange={e => setMd(e.target.value)} rows={7} spellCheck={false} className="field mb-2 font-mono text-[11px]" aria-label="Markdown source" />
      <div className="bento p-4 text-[12px] leading-relaxed">{blocks}</div>
      <p className="mt-2 text-[9px] text-[var(--muted)]">Headings, bold, italic, inline code, lists, quotes — rendered safely as elements, never raw HTML.</p>
    </div>
  );
}
function UrduDict() {
  const [q, setQ] = useState('');
  const list = URDU_DICT.filter(w => (w.u + w.r + w.e).toLowerCase().includes(q.toLowerCase()));
  return (
    <div>
      <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search Urdu, roman, or English…" className="field mb-3" aria-label="Search Urdu dictionary" />
      <div className="space-y-1.5">
        {list.map(w => (
          <div key={w.r} className="bento bento-row">
            <span dir="rtl" lang="ur" className="w-20 shrink-0 text-right text-[17px]">{w.u}</span>
            <span className="min-w-0 flex-1"><span className="block text-[12px] font-semibold">{w.e}</span><span className="text-[9.5px] italic text-[var(--accent-2)]">{w.r}</span></span>
          </div>
        ))}
        {list.length === 0 && <p className="p-3 text-center text-[11px] text-[var(--muted)]">No matches in the {URDU_DICT.length}-word offline dictionary.</p>}
      </div>
    </div>
  );
}

/* ================= Network Tools ================= */
export function NetworkTools({ onBack, onNavigate }: ModuleProps) {
  const b = useBrand();
  const [tab, setTab] = useState<'subnet' | 'lan' | 'dns' | 'url' | 'ports'>('subnet');
  const [cidr, setCidr] = useState('192.168.1.0/24');
  const [url, setUrl] = useState('https://fbise.edu.pk:443/results/hssc?year=2026#notice');
  const [pq, setPq] = useState('');
  const info: SubnetInfo | null = useMemo(() => { try { return parseCidr(cidr); } catch { return null; } }, [cidr]);
  const err = useMemo(() => { try { parseCidr(cidr); return null; } catch (e) { return e instanceof Error ? e.message : 'Invalid'; } }, [cidr]);
  const parts = useMemo(() => parseUrl(url), [url]);

  // APK Connectivity Benchmark & Gateway Probe
  const [benchRows, setBenchRows] = useState<{ label: string; host: string; ok: boolean; latencyMs: number; note: string }[]>([]);
  const [benching, setBenching] = useState(false);
  const [httpHosts, setHttpHosts] = useState<LanDevice[]>([]);
  const [pasteScan, setPasteScan] = useState('');
  const [parsedLan, setParsedLan] = useState<LanDevice[]>([]);
  const abortScanRef = useRef<AbortController | null>(null);

  // Live DNS / Public IP lookup state
  const [dnsName, setDnsName] = useState('fbise.edu.pk');
  const [dnsType, setDnsType] = useState<'A' | 'AAAA' | 'MX' | 'TXT' | 'NS'>('A');
  const [dnsRes, setDnsRes] = useState<{ ip?: string; answers?: { name: string; type: number; data: string; TTL?: number }[]; error?: string } | null>(null);
  const [dnsBusy, setDnsBusy] = useState(false);
  const online = useOnlineStatus();

  const navConn = (navigator as Navigator & { connection?: { effectiveType?: string; type?: string; downlink?: number; rtt?: number } }).connection;

  const runApkBench = async () => {
    abortScanRef.current?.abort();
    const ctrl = new AbortController();
    abortScanRef.current = ctrl;
    setBenching(true);
    setBenchRows([]);
    setHttpHosts([]);

    const targets: { label: string; providerId: 'cloudflare-doh' | 'ipify' | 'wikipedia' | 'open-meteo' | 'usgs-quakes'; url: string }[] = [
      { label: 'Cloudflare DoH', providerId: 'cloudflare-doh', url: 'https://cloudflare-dns.com/dns-query?name=example.com&type=A' },
      { label: 'Public IP (ipify)', providerId: 'ipify', url: 'https://api.ipify.org?format=json' },
      { label: 'Wikipedia API', providerId: 'wikipedia', url: 'https://en.wikipedia.org/api/rest_v1/' },
      { label: 'Open-Meteo API', providerId: 'open-meteo', url: 'https://api.open-meteo.com/v1/forecast?latitude=33.7&longitude=73.0&current_weather=true' },
      { label: 'USGS Quakes Feed', providerId: 'usgs-quakes', url: 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson' },
    ];
    const results = await Promise.all(
      targets.map(async t => {
        const res = await netRequest({
          providerId: t.providerId,
          url: t.url,
          headers: t.providerId === 'cloudflare-doh' ? { accept: 'application/dns-json' } : undefined,
          cache: 'no-store',
          timeoutMs: 5000,
          signal: ctrl.signal,
        });
        return {
          label: t.label,
          host: NET_PROVIDERS[t.providerId].host,
          ok: res.ok,
          latencyMs: Math.round(res.latencyMs),
          note: res.ok ? `HTTP reachable (${Math.round(res.latencyMs)} ms)` : res.error.message,
        };
      }),
    );
    setBenchRows(results);

    // Quick 5-gateway local check (fast inside APK without spamming 254 IP timeouts)
    const gwList = ['192.168.1.1', '192.168.0.1', '192.168.10.1', '10.0.0.1', '127.0.0.1'];
    const foundGw: LanDevice[] = [];
    await Promise.all(
      gwList.map(async ip => {
        const probe = await netRequest({
          providerId: 'lan-http-probe',
          url: `http://${ip}/`,
          mode: 'no-cors',
          cache: 'no-store',
          timeoutMs: 850,
          signal: ctrl.signal,
          allowOfflineProbe: true,
        });
        if (probe.ok) foundGw.push({ ip, status: 'GATEWAY ACTIVE', source: 'HTTP gateway check', latencyMs: Math.round(probe.latencyMs) });
      }),
    );
    setHttpHosts(foundGw);
    setBenching(false);
  };

  const runLiveDns = async () => {
    const clean = dnsName.trim().replace(/^https?:\/\//, '').split('/')[0];
    if (!clean) return;
    setDnsBusy(true);
    setDnsRes(null);
    try {
      const [ipR, dnsR] = await Promise.all([
        netJson<{ ip?: string }>({ providerId: 'ipify', url: 'https://api.ipify.org?format=json', timeoutMs: 5000 }),
        netJson<{ Answer?: { name: string; type: number; data: string; TTL?: number }[] }>({
          providerId: 'cloudflare-doh',
          url: `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(clean)}&type=${dnsType}`,
          headers: { accept: 'application/dns-json' },
          timeoutMs: 5500,
        }),
      ]);
      const publicIp = ipR.ok ? String(ipR.data?.ip ?? '') : undefined;
      const answers = dnsR.ok && Array.isArray(dnsR.data?.Answer) ? dnsR.data.Answer : [];
      if (!publicIp && !answers.length && !dnsR.ok) {
        const msg = dnsR.error.message || (!ipR.ok && ipR.error.message) || 'Offline or DNS/IP lookup blocked.';
        throw new Error(msg);
      }
      setDnsRes({ ip: publicIp, answers });
    } catch (e) {
      setDnsRes({ error: e instanceof Error ? e.message : 'Network lookup failed.' });
    } finally {
      setDnsBusy(false);
    }
  };

  return (
    <ModuleShell title="Network Tools" sub="APK latency bench · CIDR subnet · Cloudflare DoH · URL & ports" onBack={onBack} icon={<Network size={17} />}>
      <Tabs tabs={[{ id: 'subnet', label: 'Subnet' }, { id: 'lan', label: 'APK Bench' }, { id: 'dns', label: 'Live DNS' }, { id: 'url', label: 'URL' }, { id: 'ports', label: 'Ports' }]} active={tab} onChange={setTab} />
      {tab === 'subnet' && (
        <>
          <input value={cidr} onChange={e => setCidr(e.target.value)} className="field mb-1 font-mono text-[13px]" aria-label="CIDR or IP with mask" placeholder="192.168.1.0/24" />
          <p className="mb-3 text-[9px] text-[var(--muted)]">CIDR (a.b.c.d/nn), “IP mask”, or bare IP (assumes /24)</p>
          {err && <p className="bento mb-2 p-3 text-[11px] text-[var(--bad)]">✗ {err}</p>}
          {info && (
            <div className="anim-fade grid grid-cols-2 gap-1.5">
              {([['Network', info.network], ['Broadcast', info.broadcast], ['Netmask', info.netmask], ['Wildcard', info.wildcard], ['First usable', info.firstHost], ['Last usable', info.lastHost], ['Usable hosts', info.hosts.toLocaleString()], ['Total addresses', info.total.toLocaleString()], ['Class', info.ipClass], ['Scope', info.scope], ['Canonical CIDR', info.cidr], ['Next network', info.nextNetwork]] as [string, string][]).map(([l, v]) => (
                <div key={l} className="bento bento-stat"><p className="micro">{l}</p><p className="break-all text-[12px] font-bold text-[var(--accent-2)] tabular">{v}</p></div>
              ))}
              <div className="bento col-span-2 bento-stat"><p className="micro">Binary mask</p><p className="break-all font-mono text-[10.5px]">{info.binaryMask}</p></div>
            </div>
          )}
        </>
      )}
      {tab === 'lan' && (
        <div className="space-y-3">
          <div className="bento p-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[11px] font-bold"><Wifi size={14} className="text-[var(--accent-2)]" /> Android APK Connection Telemetry</span>
              <Chip tone={online ? 'ok' : 'warn'}>{online ? 'Online' : 'Offline'}</Chip>
            </div>
            <div className="grid grid-cols-3 gap-1.5 text-[10px]">
              <div className="rounded-lg bg-white/[.04] p-2"><p className="micro">Type</p><p className="font-semibold">{navConn?.type || navConn?.effectiveType || 'Android WebView'}</p></div>
              <div className="rounded-lg bg-white/[.04] p-2"><p className="micro">Downlink</p><p className="font-semibold tabular">{navConn?.downlink ? `${navConn.downlink} Mbps` : '—'}</p></div>
              <div className="rounded-lg bg-white/[.04] p-2"><p className="micro">RTT Est.</p><p className="font-semibold tabular">{navConn?.rtt ? `${navConn.rtt} ms` : '—'}</p></div>
            </div>
          </div>

          <div className="bento space-y-2 p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="flex items-center gap-1.5 text-[11.5px] font-bold"><Radar size={14} className="text-[var(--accent)]" /> APK Reachability &amp; Gateway Suite</p>
              <Btn small variant="grad" disabled={benching} onClick={() => void runApkBench()}>
                <RefreshCw size={11} className={benching ? 'animate-spin' : ''} /> {benching ? 'Testing…' : 'Run Bench'}
              </Btn>
            </div>
            <p className="text-[9.5px] leading-relaxed text-[var(--muted)]">
              Measures real Android WebView latency to {b('NOVA’s verified HTTPS feeds')} plus quick local gateway checks (`192.168.1.1`, `192.168.0.1`, `10.0.0.1`, `127.0.0.1`).
            </p>
            {benchRows.length > 0 && (
              <div className="space-y-1.5 pt-1">
                {benchRows.map(r => (
                  <div key={r.label} className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-white/[.03] px-2.5 py-2 text-[10px]">
                    <div className="min-w-0">
                      <p className="font-bold">{r.label}</p>
                      <p className="truncate font-mono text-[9px] text-[var(--muted)]">{r.host}</p>
                    </div>
                    <Chip tone={r.ok ? 'ok' : 'bad'}>{r.ok ? `${r.latencyMs} ms` : 'Fail'}</Chip>
                  </div>
                ))}
              </div>
            )}
            {httpHosts.length > 0 && (
              <div className="space-y-1.5 pt-1">
                <p className="micro text-[var(--ok)]">Responding Local Gateways</p>
                {httpHosts.map(h => (
                  <div key={h.ip} className="flex items-center justify-between rounded-lg border border-white/10 bg-white/[.03] px-2.5 py-2 text-[10.5px]">
                    <span className="font-mono font-bold text-[var(--accent-2)]">{h.ip}</span>
                    <span className="text-[9.5px] text-[var(--muted)]">{h.latencyMs} ms</span>
                  </div>
                ))}
              </div>
            )}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {['192.168.1.1', '192.168.0.1', '192.168.10.1', '10.0.0.1'].map(gw => (
                <button key={gw} type="button" onClick={() => void import('@/lib/androidBridge').then(m => m.openExternalUrl(`http://${gw}`))} className="min-h-9 rounded-lg border border-white/10 px-2.5 py-1.5 font-mono text-[10px] text-[var(--accent-2)]">Open {gw} ↗</button>
              ))}
            </div>
          </div>

          <div className="bento space-y-2 p-3">
            <div className="flex items-center justify-between">
              <p className="text-[11.5px] font-bold">Termux / ARP / Nmap Parser</p>
              {parsedLan.length > 0 && <Chip tone="ok">{parsedLan.length} devices</Chip>}
            </div>
            <div className="flex items-center gap-2 rounded-lg bg-white/[.04] p-2">
              <code className="min-w-0 flex-1 truncate font-mono text-[9.5px] text-[var(--accent-2)]">ip neigh show ; arp -a</code>
              <Btn small onClick={async () => { (await copyText('ip neigh show ; arp -a')) && toast('Command copied for Termux'); }}><Copy size={11} /></Btn>
            </div>
            <textarea
              value={pasteScan}
              onChange={e => {
                const v = e.target.value;
                setPasteScan(v);
                setParsedLan(v.trim() ? parseLanScanText(v) : []);
              }}
              rows={3}
              placeholder="Paste `ip neigh show` or `arp -a` output from Termux to list IPs, MACs & vendors…"
              aria-label="Paste ARP or nmap scan output"
              className="field font-mono text-[10px]"
            />
            {parsedLan.length > 0 && (
              <div className="space-y-1.5">
                {parsedLan.map(d => (
                  <div key={d.ip} className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-white/[.03] px-2.5 py-2">
                    <div className="min-w-0">
                      <p className="font-mono text-[11px] font-bold">{d.ip}</p>
                      <p className="truncate font-mono text-[9.5px] text-[var(--muted)]">{d.mac || 'MAC unavailable'}{d.vendor ? ` · ${d.vendor}` : ''}</p>
                    </div>
                    <Chip tone="accent">{d.status}</Chip>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
      {tab === 'dns' && (
        <div className="space-y-3">
          <div className="bento p-3">
            <div className="mb-1 flex items-center justify-between gap-2">
              <p className="micro">Live DNS Resolver &amp; Public IP (Cloudflare DoH)</p>
              <Chip tone={online ? 'ok' : 'warn'}>{online ? 'Online' : 'Offline'}</Chip>
            </div>
            <p className="mb-2 text-[9.5px] leading-relaxed text-[var(--muted)]">
              <b>External data sent:</b> IP check connects to <code>{NET_PROVIDERS.ipify.host}</code> and DNS queries resolve via <code>{NET_PROVIDERS['cloudflare-doh'].host}</code>.
            </p>
            <div className="mb-2 flex flex-wrap gap-1">
              {(['A', 'AAAA', 'MX', 'TXT', 'NS'] as const).map(rt => (
                <button key={rt} type="button" onClick={() => setDnsType(rt)} className={cn('rounded-lg border px-2.5 py-1 font-mono text-[10px] font-bold', dnsType === rt ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}>{rt}</button>
              ))}
            </div>
            <div className="flex gap-2">
              <input value={dnsName} onChange={e => setDnsName(e.target.value)} placeholder="Domain (e.g. fbise.edu.pk)" className="field flex-1 font-mono text-[11.5px]" aria-label="Domain for DNS lookup" />
              <Btn variant="grad" disabled={dnsBusy || !online} onClick={() => void runLiveDns()}><RefreshCw size={13} className={dnsBusy ? 'spin' : ''} /> Lookup</Btn>
            </div>
            {!online && (
              <div className="mt-2">
                <ErrorAlert
                  title="Offline · Live DNS paused"
                  message="Connect to Wi-Fi or mobile data for Cloudflare DoH queries. All offline network tools work normally."
                  actions={[
                    { label: 'Offline Subnet', onClick: () => setTab('subnet') },
                    { label: 'Ports Reference', onClick: () => setTab('ports') },
                    { label: 'Useful Links', onClick: () => onNavigate('links') },
                  ]}
                />
              </div>
            )}
            {dnsRes?.error && (
              <div className="mt-2">
                <ErrorAlert
                  title="DNS / IP lookup failed"
                  message={dnsRes.error}
                  actions={[
                    { label: 'Retry', variant: 'grad', onClick: () => void runLiveDns() },
                    { label: 'Parse URL Offline', onClick: () => setTab('url') },
                  ]}
                />
              </div>
            )}
            {dnsRes && !dnsRes.error && (
              <div className="mt-3 space-y-2">
                {dnsRes.ip && <div className="rounded-lg bg-white/[.04] p-2.5"><p className="micro">Your Public IP</p><p className="font-mono text-[12px] font-bold text-[var(--accent-2)]">{dnsRes.ip}</p></div>}
                <div className="rounded-lg bg-white/[.04] p-2.5">
                  <p className="micro mb-1">DNS Records ({dnsRes.answers?.length ?? 0})</p>
                  {dnsRes.answers?.length ? dnsRes.answers.map((a, idx) => (
                    <p key={idx} className="font-mono text-[10.5px]">{a.name} → <span className="text-[var(--accent-2)]">{a.data}</span></p>
                  )) : <p className="text-[10.5px] text-[var(--muted)]">No A records returned.</p>}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
      {tab === 'url' && (
        <>
          <input value={url} onChange={e => setUrl(e.target.value)} className="field mb-3 font-mono text-[11.5px]" aria-label="URL to dissect" />
          {parts ? (
            <div className="space-y-1.5">
              {([['Protocol', parts.protocol], ['Host', parts.host], ['Port', parts.port], ['Path', parts.path], ['Fragment', parts.fragment || '(none)']] as [string, string][]).map(([l, v]) => (
                <div key={l} className="bento bento-row"><span className="micro w-20 shrink-0">{l}</span><span className="break-all font-mono text-[11.5px] text-[var(--accent-2)]">{v}</span></div>
              ))}
              <div className="bento p-3">
                <p className="micro mb-1.5">Query parameters ({parts.query.length})</p>
                {parts.query.length === 0 ? <p className="text-[10.5px] text-[var(--muted)]">none</p> : parts.query.map(([k, v], i) => (
                  <p key={i} className="font-mono text-[11px]"><span className="text-[var(--warn)]">{k}</span> = <span className="text-[var(--accent-2)]">{v}</span></p>
                ))}
              </div>
            </div>
          ) : <p className="bento p-3 text-[11px] text-[var(--bad)]">Not a parseable URL.</p>}
        </>
      )}
      {tab === 'ports' && (
        <>
          <input value={pq} onChange={e => setPq(e.target.value)} placeholder="Search port or service…" className="field mb-3" aria-label="Search ports" />
          <div className="space-y-1.5">
            {PORTS.filter(p => (String(p.port) + p.name + p.note).toLowerCase().includes(pq.toLowerCase())).map(p => (
              <div key={p.port} className="bento bento-row">
                <span className="grad grid h-9 w-14 shrink-0 place-items-center rounded-lg font-mono text-[12px] font-bold text-white tabular">{p.port}</span>
                <span className="min-w-0"><span className="block text-[12px] font-semibold">{p.name}</span><span className="text-[9.5px] text-[var(--muted)]">{p.note}</span></span>
              </div>
            ))}
          </div>
        </>
      )}
    </ModuleShell>
  );
}

/* ================= Python Lab ================= */
type CustomPyExercise = { id: string; title: string; prompt: string; starter: string; expected: string[]; solved?: boolean };
type PySnippet = { id: string; name: string; code: string; updatedAt: string };
const PY_STARTER = `# NOVA Python IDE — interactive & offline sandbox
name = input("Enter your name: ")
marks = int(input("Marks out of 100: "))
status = "Distinction" if marks >= 80 else "Pass"
print(f"Salam {name}! Score {marks}/100 ({status})")
`;
const PY_TEMPLATES: { label: string; code: string }[] = [
  { label: 'Input()', code: PY_STARTER },
  { label: 'def + Recursion', code: `def fact(n):\n    if n <= 1:\n        return 1\n    return n * fact(n - 1)\n\nn = int(input("Number for factorial: "))\nprint(f"{n}! = {fact(n)}")` },
  { label: 'While Loop', code: `n = 1\ntotal = 0\nwhile n <= 10:\n    total += n\n    if total > 20:\n        print(f"Stopped at n={n}, total={total}")\n        break\n    n += 1` },
  { label: 'Dict & List', code: `scores = {"Physics": 88, "Math": 94, "CS": 91}\nfor sub, m in scores.items():\n    print(f"{sub}: {m}")\navg = sum(scores.values()) / len(scores)\nprint(f"Average = {avg:.1f}")` },
  { label: 'Math Module', code: `import math\nr = float(input("Circle radius: "))\nprint(f"Area = {math.pi * r ** 2:.2f}")\nprint(f"Circumference = {2 * math.pi * r:.2f}")` },
];

export function PythonLab({ onBack }: ModuleProps) {
  const b = useBrand();
  const [done, setDone] = useLocalState<number[]>('nova_python_done', []);
  const [basicsDone, setBasicsDone] = useLocalState<string[]>('nova_python_basics_done', []);
  const [draft, setDraft] = useLocalState<string>('nova_python_draft', b(PY_STARTER));
  const [snippets, setSnippets] = useLocalState<PySnippet[]>('nova_python_snippets', []);
  const [exerciseDrafts, setExerciseDrafts] = useLocalState<Record<string, string>>('nova_python_exercise_drafts', {});
  const [inbox, setInbox] = useLocalState<CustomPyExercise[]>('nova_python_inbox', []);
  const [inboxOpen, setInboxOpen] = useState(false);
  const [inboxRaw, setInboxRaw] = useState('');
  const [inboxSelId, setInboxSelId] = useState<string | null>(null);
  const [mode, setMode] = useState<'ide' | 'basics' | 'exercises'>('ide');
  const [openBasicId, setOpenBasicId] = useState<string>(PYTHON_BASICS_LESSONS[0].id);
  const [sel, setSel] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [filter, setFilter] = useState('');
  const [solvedOnly, setSolvedOnly] = useState(false);
  const [stdinText, setStdinText] = useState('');
  const [showStdin, setShowStdin] = useState(false);
  const [liveInputs, setLiveInputs] = useState<string[]>([]);
  const [promptVal, setPromptVal] = useState('');
  const [result, setResult] = useState<{ lines: string[]; error: string | null; pass?: boolean; waiting?: { prompt: string; index: number } } | null>(null);
  const ex = sel != null ? PY_EXERCISES[sel] : null;
  const activeInbox = inboxSelId ? inbox.find(x => x.id === inboxSelId) ?? null : null;
  const exerciseCode = ex && sel != null ? (exerciseDrafts[String(sel)] ?? ex.starter) : '';
  const filtered = PY_EXERCISES.map((e, i) => ({ ...e, i })).filter(e => (!solvedOnly || done.includes(e.i)) && `${e.title} ${e.prompt}`.toLowerCase().includes(filter.toLowerCase()));
  const inboxEnabled = getSettings().experimental?.pythonInbox !== false;

  const importInboxExercises = (rawInput: string, fileName?: string) => {
    const t = rawInput.trim();
    if (!t) { toast('Paste Python exercises or JSON first'); return; }
    const added: CustomPyExercise[] = [];
    if (t.startsWith('[') || t.startsWith('{')) {
      try {
        const parsed = JSON.parse(t) as unknown;
        const arr = Array.isArray(parsed) ? parsed : [parsed];
        arr.forEach((item, i) => {
          if (!item || typeof item !== 'object') return;
          const o = item as Record<string, unknown>;
          const title = String(o.title ?? `Uploaded Drill ${i + 1}`).slice(0, 60);
          const prompt = String(o.prompt ?? 'Run and inspect output.');
          const starter = String(o.starter ?? o.code ?? '');
          const expRaw = Array.isArray(o.expected) ? o.expected.map(x => String(x).trim()) : String(o.expected ?? '').split(/[\n;]/).map(s => s.trim()).filter(Boolean);
          added.push({ id: `pyin_${Date.now().toString(36)}_${i}`, title, prompt, starter, expected: expRaw });
        });
      } catch {
        toast('Invalid JSON exercise format');
        return;
      }
    } else if (fileName?.endsWith('.py') || (!t.includes('|') && (t.includes('print(') || t.includes('for ') || t.includes('def ')))) {
      const expMatches = t.split(/\r?\n/).filter(l => /^#\s*expected\s*:/i.test(l)).map(l => l.replace(/^#\s*expected\s*:/i, '').trim());
      added.push({
        id: `pyin_${Date.now().toString(36)}`,
        title: (fileName?.replace(/\.py$/i, '') || 'Uploaded Script Drill').slice(0, 60),
        prompt: expMatches.length ? 'Match the # expected output comments below.' : 'Custom uploaded Python script — run & test interactively.',
        starter: t,
        expected: expMatches,
      });
    } else {
      t.split(/\r?\n/).map(l => l.trim()).filter(Boolean).forEach((line, i) => {
        const [titlePart, promptPart, expPart, starterPart] = line.split('|').map(x => x.trim());
        added.push({
          id: `pyin_${Date.now().toString(36)}_${i}`,
          title: (titlePart || `Custom Exercise ${i + 1}`).slice(0, 60),
          prompt: promptPart || 'Complete the task and print expected output.',
          expected: expPart ? expPart.split(';').map(x => x.trim()).filter(Boolean) : [],
          starter: starterPart ? starterPart.replace(/\\n/g, '\n') : '',
        });
      });
    }
    if (!added.length) { toast('No exercises parsed'); return; }
    setInbox(prev => [...added, ...prev].slice(0, 80));
    setInboxRaw('');
    setInboxOpen(false);
    toast(`Added ${added.length} exercise(s) to Inbox`);
  };

  const runInboxExercise = () => {
    if (!activeInbox) return;
    const code = exerciseDrafts[`inbox_${activeInbox.id}`] ?? activeInbox.starter;
    const r = runPython(code);
    const hasExp = activeInbox.expected.length > 0;
    const pass = !r.error && (!hasExp || r.output.map(l => l.trim()).join('\n') === activeInbox.expected.join('\n'));
    setResult({ lines: r.output, error: r.error, pass });
    if (pass && !activeInbox.solved) {
      setInbox(prev => prev.map(x => x.id === activeInbox.id ? { ...x, solved: true } : x));
      addXp(10, 'Custom Python Inbox drill');
      toast('Custom drill verified · +10 XP');
    }
  };

  const triggerPurposeIfMatched = (raw: string): boolean => {
    if (!raw.includes(PURPOSE_TRIGGER_CODE)) return false;
    setDraft(b(PY_STARTER));
    setStdinText('');
    setPromptVal('');
    setFilter('');
    setLiveInputs([]);
    setResult(null);
    openPurposeVault();
    return true;
  };
  const executeWithInputs = (inputs: string[]) => {
    const r = runPython(draft, { inputs, interactive: true });
    setResult({ lines: r.output, error: r.error, waiting: r.waitingInput });
  };
  const runIde = () => {
    if (triggerPurposeIfMatched(draft) || triggerPurposeIfMatched(stdinText)) return;
    const seedInputs = stdinText.trim() ? stdinText.replace(/\r/g, '').split('\n') : [];
    setLiveInputs(seedInputs);
    setPromptVal('');
    executeWithInputs(seedInputs);
  };
  const submitLiveInput = () => {
    if (!result?.waiting) return;
    if (triggerPurposeIfMatched(promptVal)) return;
    const next = [...liveInputs, promptVal];
    setLiveInputs(next);
    setPromptVal('');
    executeWithInputs(next);
  };
  const saveSnippet = () => {
    if (!draft.trim()) { toast('Nothing to save', { body: 'Write some code first.' }); return; }
    const item: PySnippet = { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, name: `Snippet ${snippets.length + 1}`, code: draft, updatedAt: new Date().toISOString() };
    setSnippets([item, ...snippets].slice(0, 50)); toast('Snippet saved', { body: b('Stored locally and included in NOVA backups.') });
  };
  const runExercise = () => {
    if (!ex || sel == null) return;
    const r = runPython(exerciseCode);
    const pass = !r.error && r.output.map(l => l.trim()).join('\n') === ex.expected.join('\n');
    setResult({ lines: r.output, error: r.error, pass });
    if (pass && !done.includes(sel)) {
      setDone([...done, sel]); addXp(15, 'Python exercise');
      toast(`Exercise ${sel + 1} solved · +15 XP`, { body: `${done.length + 1} of ${PY_EXERCISES.length} complete.` });
    }
  };

  if (mode === 'exercises' && activeInbox) return (
    <ModuleShell title={activeInbox.title} sub="Inbox Custom Exercise" onBack={() => { setInboxSelId(null); setResult(null); }} icon={<Code2 size={17} />}>
      <div className="bento mb-3 p-3.5">
        <p className="text-[12.5px] font-semibold leading-relaxed">{activeInbox.prompt}</p>
        {activeInbox.expected.length > 0 && (
          <p className="mt-1.5 font-mono text-[10px] text-[var(--accent-2)]">Expected: {activeInbox.expected.join(' | ')}</p>
        )}
      </div>
      <textarea
        value={exerciseDrafts[`inbox_${activeInbox.id}`] ?? activeInbox.starter}
        onChange={e => setExerciseDrafts({ ...exerciseDrafts, [`inbox_${activeInbox.id}`]: e.target.value })}
        rows={9}
        spellCheck={false}
        className="field mb-2 font-mono text-[11.5px] leading-relaxed"
        aria-label="Your Python Inbox solution"
      />
      <div className="flex flex-wrap gap-2">
        <Btn variant="grad" className="flex-1" onClick={runInboxExercise}><Play size={13} /> Run &amp; check</Btn>
        <Btn onClick={() => { setExerciseDrafts({ ...exerciseDrafts, [`inbox_${activeInbox.id}`]: activeInbox.starter }); setResult(null); }}><RotateCcw size={12} /> Reset</Btn>
      </div>
      {result && <div className={cn('bento anim-pop mt-3 p-3 font-mono text-[11px]', result.pass && 'border-[var(--ok)]')}>{result.lines.length ? result.lines.map((l, i) => <div key={i} className="whitespace-pre-wrap">{l}</div>) : <p className="text-[var(--muted)]">No printed output.</p>}{result.error && <div className="mt-1 whitespace-pre-wrap text-[var(--bad)]">✗ {result.error}</div>}{!result.error && <div className={result.pass ? 'mt-1 font-bold text-[var(--ok)]' : 'mt-1 text-[var(--warn)]'}>{result.pass ? '✓ Custom drill complete!' : 'Output does not match expected yet.'}</div>}</div>}
    </ModuleShell>
  );

  if (mode === 'exercises' && ex && sel != null) return (
    <ModuleShell title={`Exercise ${sel + 1} · ${ex.title}`} sub={done.includes(sel) ? 'Solved ✓ · practise again' : 'Write it, run it, check it'} onBack={() => { setSel(null); setResult(null); }} icon={<Code2 size={17} />}>
      <div className="bento mb-3 p-3.5"><p className="text-[12.5px] font-semibold leading-relaxed">{ex.prompt}</p><button onClick={() => setShowHint(!showHint)} className="mt-2 flex min-h-9 items-center gap-1 text-[10.5px] font-semibold text-[var(--warn)]"><Lightbulb size={12} /> {showHint ? ex.hint : 'Show hint'}</button></div>
      <textarea value={exerciseCode} onChange={e => setExerciseDrafts({ ...exerciseDrafts, [String(sel)]: e.target.value })} rows={9} spellCheck={false} className="field mb-2 font-mono text-[11.5px] leading-relaxed" aria-label="Your Python solution" />
      <div className="flex flex-wrap gap-2"><Btn variant="grad" className="flex-1" onClick={runExercise}><Play size={13} /> Run & check</Btn><Btn onClick={() => { setExerciseDrafts({ ...exerciseDrafts, [String(sel)]: ex.starter }); setResult(null); }}><RotateCcw size={12} /> Starter</Btn><Btn onClick={() => download(`nova-python-exercise-${sel + 1}.py`, exerciseCode, 'text/x-python')}><Download size={12} /></Btn></div>
      {result && <div className={cn('bento anim-pop mt-3 p-3 font-mono text-[11px]', result.pass && 'border-[var(--ok)]')}>{result.lines.length ? result.lines.map((l, i) => <div key={i} className="whitespace-pre-wrap">{l}</div>) : <p className="text-[var(--muted)]">No printed output.</p>}{result.error && <div className="mt-1 whitespace-pre-wrap text-[var(--bad)]">✗ {result.error}</div>}{!result.error && <div className={result.pass ? 'mt-1 font-bold text-[var(--ok)]' : 'mt-1 text-[var(--warn)]'}>{result.pass ? '✓ Output matches — exercise complete.' : 'Output does not match yet. Try again.'}</div>}</div>}
      <div className="mt-3 flex gap-2"><Btn small className="flex-1" onClick={() => { setSel(null); setResult(null); }}>All exercises</Btn>{sel < PY_EXERCISES.length - 1 && <Btn small className="flex-1" onClick={() => { setSel(sel + 1); setResult(null); setShowHint(false); }}>Next exercise →</Btn>}</div>
    </ModuleShell>
  );

  return <ModuleShell title="Python IDE & Lab" sub={`${basicsDone.length}/${PYTHON_BASICS_LESSONS.length} basics · ${done.length}/${PY_EXERCISES.length} solved`} onBack={onBack} icon={<Code2 size={17} />}>
    <div className="mb-3 flex gap-1.5">
      <button onClick={() => { setMode('basics'); setResult(null); }} className={cn('flex min-h-9 flex-1 items-center justify-center gap-1 rounded-xl border text-[10.5px] font-bold', mode === 'basics' ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}><Lightbulb size={13} /> Basics ({PYTHON_BASICS_LESSONS.length})</button>
      <button onClick={() => { setMode('ide'); setResult(null); }} className={cn('flex min-h-9 flex-1 items-center justify-center gap-1 rounded-xl border text-[10.5px] font-bold', mode === 'ide' ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}><Terminal size={13} /> IDE workspace</button>
      <button onClick={() => { setMode('exercises'); setResult(null); }} className={cn('flex min-h-9 flex-1 items-center justify-center gap-1 rounded-xl border text-[10.5px] font-bold', mode === 'exercises' ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}><BookOpen size={13} /> Drills ({PY_EXERCISES.length})</button>
    </div>
    <Progress value={(basicsDone.length + done.length) / (PYTHON_BASICS_LESSONS.length + PY_EXERCISES.length)} className="mb-3" />
    {mode === 'basics' ? (
      <div className="space-y-2.5">
        <div className="bento-hero p-3.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="micro text-[var(--accent-2)]">Learn Python From Zero</p>
              <h2 className="text-[15.5px]">Interactive 8-step foundation curriculum</h2>
            </div>
            <Chip tone="ok">{basicsDone.length}/{PYTHON_BASICS_LESSONS.length}</Chip>
          </div>
          <p className="mt-1 text-[10.5px] leading-relaxed text-[var(--muted)]">Learn syntax, types, input(), conditionals, loops, lists &amp; functions — tap “Load in IDE” on any lesson to run &amp; modify it live.</p>
        </div>
        {PYTHON_BASICS_LESSONS.map(lesson => {
          const isOpen = openBasicId === lesson.id;
          const isDone = basicsDone.includes(lesson.id);
          return (
            <div key={lesson.id} className="bento overflow-hidden p-3" style={{ borderColor: isDone ? 'var(--ok)' : isOpen ? 'var(--accent)' : undefined }}>
              <button
                type="button"
                onClick={() => setOpenBasicId(isOpen ? '' : lesson.id)}
                aria-expanded={isOpen}
                className="flex w-full items-center gap-2.5 text-left"
              >
                <span className={cn('grid h-8 w-8 shrink-0 place-items-center rounded-xl text-[11px] font-bold', isDone ? 'bg-[color-mix(in_srgb,var(--ok)_20%,transparent)] text-[var(--ok)]' : 'grad text-white')}>
                  {isDone ? <Check size={14} /> : lesson.step}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[12px] font-bold">{lesson.title}</span>
                  <span className="block truncate text-[9.5px] text-[var(--muted)]">{lesson.summary}</span>
                </span>
                <Chip tone="accent">{lesson.level}</Chip>
              </button>
              {isOpen && (
                <div className="mt-3 space-y-2.5 border-t border-white/10 pt-2.5">
                  <ul className="space-y-1.5">
                    {lesson.keyPoints.map(pt => <li key={pt} className="text-[11px] leading-relaxed">• {pt}</li>)}
                  </ul>
                  <pre className="overflow-x-auto rounded-xl border border-white/10 bg-black/25 p-2.5 font-mono text-[10.5px] leading-relaxed text-[var(--accent-2)]">{lesson.code}</pre>
                  <div className="rounded-lg border border-[var(--warn)]/35 bg-[color-mix(in_srgb,var(--warn)_8%,transparent)] px-2.5 py-1.5 text-[10px] text-[var(--warn)]">
                    <b>Watch out:</b> {lesson.watchOut}
                  </div>
                  <div className="rounded-lg border border-white/10 bg-white/[.03] px-2.5 py-1.5 text-[10px] text-[var(--muted)]">
                    <b className="text-[var(--ink)]">Try it yourself:</b> {lesson.challenge}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Btn
                      small
                      variant="grad"
                      onClick={() => {
                        setDraft(lesson.code);
                        setMode('ide');
                        setLiveInputs([]);
                        const r = runPython(lesson.code, { inputs: [], interactive: true });
                        setResult({ lines: r.output, error: r.error, waiting: r.waitingInput });
                      }}
                    >
                      <Play size={12} /> Load &amp; Run in IDE
                    </Btn>
                    <Btn
                      small
                      variant={isDone ? 'soft' : 'ghost'}
                      onClick={() => {
                        if (isDone) {
                          setBasicsDone(prev => prev.filter(x => x !== lesson.id));
                        } else {
                          setBasicsDone(prev => [...prev, lesson.id]);
                          addXp(5, 'Python basics');
                          toast('Lesson mastered · +5 XP');
                        }
                      }}
                    >
                      <Check size={12} /> {isDone ? 'Mastered ✓' : 'Mark mastered'}
                    </Btn>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    ) : mode === 'ide' ? <>
      <div className="no-scrollbar mb-2 flex gap-1.5 overflow-x-auto pb-1">
        {PY_TEMPLATES.map(tp => (
          <button key={tp.label} type="button" onClick={() => { setDraft(tp.code); setResult(null); setLiveInputs([]); }} className="shrink-0 rounded-full border border-white/10 bg-white/[.03] px-2.5 py-1 text-[10px] font-semibold text-[var(--accent-2)]">{tp.label}</button>
        ))}
      </div>
      <div className="mb-2 flex items-center justify-between"><p className="micro">EDITOR · AUTOSAVED LOCALLY</p><span className="text-[9px] text-[var(--muted)]">{draft.length.toLocaleString()} chars</span></div>
      <textarea value={draft} onChange={e => { const val = e.target.value; if (val.trim() === PURPOSE_TRIGGER_CODE) { triggerPurposeIfMatched(val); return; } setDraft(val); setResult(null); }} rows={13} spellCheck={false} autoCapitalize="off" autoCorrect="off" className="field mb-2 min-h-[230px] resize-y font-mono text-[11.5px] leading-[1.65]" aria-label="Python IDE code editor" />
      <div className="mb-2">
        <button type="button" onClick={() => setShowStdin(s => !s)} className="text-[10px] font-semibold text-[var(--accent-2)]">
          {showStdin ? '▾ Hide preset stdin lines' : '▸ Optional preset stdin lines (or answer input() live below)'}
        </button>
        {showStdin && (
          <textarea value={stdinText} onChange={e => setStdinText(e.target.value)} rows={3} placeholder="One line per input() call (leave blank for interactive prompt)…" aria-label="Preset Python stdin lines" className="field mt-1.5 font-mono text-[11px]" />
        )}
      </div>
      <div className="grid grid-cols-2 gap-2"><Btn variant="grad" onClick={runIde}><Play size={13} /> Run code</Btn><Btn onClick={saveSnippet}><Save size={13} /> Save snippet</Btn><Btn onClick={async () => { toast(await copyText(draft) ? 'Code copied' : 'Copy unavailable'); }}><Copy size={13} /> Copy code</Btn><Btn onClick={() => download('nova-python.py', draft, 'text/x-python')}><Upload size={13} /> Export .py</Btn><Btn onClick={() => { setDraft(b(PY_STARTER)); setResult(null); }}><RotateCcw size={13} /> Load example</Btn><Btn onClick={() => { setDraft(''); setResult(null); }}><Trash2 size={13} /> Clear editor</Btn></div>
      <div className="bento mt-3 overflow-hidden"><div className="flex items-center gap-2 border-b border-white/10 px-3 py-2"><Terminal size={13} /><span className="text-[10px] font-bold">OUTPUT CONSOLE</span><span className="ml-auto text-[9px] text-[var(--muted)]">{result?.waiting ? 'Waiting for input()' : 'Sandbox'}</span></div><div className="min-h-14 max-h-64 overflow-auto p-3 font-mono text-[11px]">{!result && <p className="text-[var(--muted)]">Press Run code to execute your program (interactive input() prompts appear right here).</p>}{result?.lines.map((line, i) => <div key={i} className="whitespace-pre-wrap break-words">{line || ' '}</div>)}{result?.waiting && (<form className="mt-2 flex items-center gap-1.5 border-t border-white/10 pt-2" onSubmit={e => { e.preventDefault(); submitLiveInput(); }}><span className="shrink-0 text-[var(--accent-2)]">{result.waiting.prompt || '>'}</span><input autoFocus value={promptVal} onChange={e => setPromptVal(e.target.value)} placeholder="Type input & press Enter…" aria-label={result.waiting.prompt || 'Python program input'} className="field min-w-0 flex-1 py-1.5 font-mono text-[11px]" /><Btn type="submit" small variant="grad">Send</Btn></form>)}{result && !result.waiting && !result.lines.length && !result.error && <p className="text-[var(--muted)]">Program finished successfully with no output.</p>}{result?.error && <p className="mt-1 whitespace-pre-wrap break-words text-[var(--bad)]">{result.error}</p>}</div></div>
      <div className="mt-3 bento p-3"><p className="mb-1 flex items-center gap-1.5 text-[11px] font-bold"><FileCode2 size={13} /> My saved snippets ({snippets.length}/50)</p>{snippets.length === 0 ? <p className="text-[10px] text-[var(--muted)]">Save useful programs here. Snippets are stored on this device and included in {b('NOVA')} backups.</p> : <div className="space-y-1.5">{snippets.map(sn => <div key={sn.id} className="flex items-center gap-2 rounded-lg border border-white/10 p-2"><button className="min-w-0 flex-1 text-left" onClick={() => { setDraft(sn.code); setResult(null); }}><span className="block truncate text-[11px] font-semibold">{sn.name}</span><span className="text-[9px] text-[var(--muted)]">{new Date(sn.updatedAt).toLocaleString()}</span></button><button aria-label={`Delete ${sn.name}`} className="grid h-8 w-8 place-items-center rounded-lg text-[var(--bad)]" onClick={() => setSnippets(snippets.filter(x => x.id !== sn.id))}><Trash2 size={13} /></button></div>)}</div>}</div>
      <div className="mt-3 rounded-xl border border-white/10 p-3 text-[10px] leading-relaxed text-[var(--muted)]"><b className="text-[var(--ink)]">Sandbox capabilities:</b> Safe offline interpreter supporting <code className="text-[var(--accent-2)]">input()</code>, <code className="text-[var(--accent-2)]">def</code> functions &amp; recursion, <code className="text-[var(--accent-2)]">while</code>/<code className="text-[var(--accent-2)]">break</code>/<code className="text-[var(--accent-2)]">continue</code>, <code className="text-[var(--accent-2)]">for</code> loops, lists, dicts, tuples, slicing, list comprehensions, string/list/dict methods, and <code className="text-[var(--accent-2)]">math</code>/<code className="text-[var(--accent-2)]">random</code> modules (loop-step guarded; no filesystem or network).</div>
    </> : <>
      {inboxEnabled && (
        <div className="bento mb-3 space-y-2 p-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[12px] font-bold text-[var(--accent-2)]">Python Exercise Inbox ({inbox.length})</p>
              <p className="text-[9.5px] text-[var(--muted)]">Upload `.py`/`.json` or paste your own Python exercises</p>
            </div>
            <div className="flex gap-1.5">
              <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/15 bg-white/[.04] px-2.5 py-1.5 text-[10px] font-bold">
                <Upload size={11} /> File
                <input
                  type="file"
                  accept=".py,.json,.txt"
                  className="hidden"
                  onChange={async e => {
                    const f = e.target.files?.[0];
                    e.target.value = '';
                    if (!f) return;
                    if (f.size > 256 * 1024) { toast('File too large'); return; }
                    importInboxExercises(await f.text(), f.name);
                  }}
                />
              </label>
              <Btn small variant="grad" onClick={() => setInboxOpen(o => !o)}>{inboxOpen ? 'Close' : '+ Paste'}</Btn>
            </div>
          </div>
          {inboxOpen && (
            <div className="space-y-2 border-t border-white/10 pt-2">
              <textarea
                value={inboxRaw}
                onChange={e => setInboxRaw(e.target.value)}
                rows={4}
                placeholder={'Format: Title | Prompt | Expected line1;line2 | Starter\nOr JSON: [{"title":"Loop","prompt":"Print 1..3","expected":["1","2","3"]}]'}
                aria-label="Paste custom Python exercises"
                className="field font-mono text-[10.5px]"
              />
              <Btn small variant="grad" onClick={() => importInboxExercises(inboxRaw)}>Add to Inbox</Btn>
            </div>
          )}
          {inbox.length > 0 && (
            <div className="space-y-1.5">
              {inbox.map(item => (
                <div key={item.id} className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[.03] p-2">
                  <button type="button" onClick={() => { setInboxSelId(item.id); setResult(null); }} className="min-w-0 flex-1 text-left">
                    <p className="truncate text-[11.5px] font-bold">{item.title} {item.solved ? '✓' : ''}</p>
                    <p className="truncate text-[9.5px] text-[var(--muted)]">{item.prompt}</p>
                  </button>
                  <button type="button" aria-label={`Delete ${item.title}`} onClick={() => setInbox(prev => prev.filter(x => x.id !== item.id))} className="p-1.5 text-[var(--muted)]"><Trash2 size={13} /></button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
      <div className="mb-2 flex gap-2"><div className="relative min-w-0 flex-1"><Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" /><input value={filter} onChange={e => { const v = e.target.value; if (triggerPurposeIfMatched(v)) return; setFilter(v); }} placeholder="Search exercises…" className="field pl-8" aria-label="Search Python exercises" /></div><button onClick={() => setSolvedOnly(!solvedOnly)} className={cn('rounded-xl border px-3 text-[10px] font-semibold', solvedOnly ? 'border-[var(--ok)] text-[var(--ok)]' : 'border-white/10 text-[var(--muted)]')}>{solvedOnly ? 'Solved' : 'All'}</button></div>
      <p className="mb-2 text-[9px] text-[var(--muted)]">Showing {filtered.length} of {PY_EXERCISES.length} · progress saved locally.</p><div className="space-y-1.5">{filtered.map(e => <button key={e.i} onClick={() => { setSel(e.i); setResult(null); setShowHint(false); }} className="bento bento-tile bento-row w-full text-left"><span className={cn('grid h-9 w-9 shrink-0 place-items-center rounded-lg border text-[11px] font-bold', done.includes(e.i) ? 'border-[var(--ok)] bg-[color-mix(in_srgb,var(--ok)_13%,transparent)] text-[var(--ok)]' : 'border-white/10 text-[var(--muted)]')}>{done.includes(e.i) ? <Check size={14} /> : e.i + 1}</span><span className="min-w-0 flex-1"><span className="block text-[12px] font-semibold">{e.title}</span><span className="line-clamp-1 text-[9.5px] text-[var(--muted)]">{e.prompt}</span></span>{done.includes(e.i) && <Chip tone="ok">Solved</Chip>}</button>)}{filtered.length === 0 && <p className="bento p-4 text-center text-[11px] text-[var(--muted)]">No matching exercises.</p>}</div>
    </>}
  </ModuleShell>;
}
