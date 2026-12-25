import { Camera, CameraOff, Copy, Download, FileUp, QrCode, ScanSearch, Share2, ShieldAlert, TerminalSquare, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import jsQR from 'jsqr';
import { nativeShareText, tryNativeQrScan } from '@/lib/androidBridge';
import { runPython } from '@/lib/python';
import { parseImage, type ImageMeta } from '@/lib/imageExif';
import { copyText, download, fmtBytes, sha256Hex, timeAgo, toast, uid } from '@/lib/utils';
import { MODULES } from './registry';
import { getSettings, saveSettings, THEMES } from '@/lib/storage';
import { engine as mediaEngine } from '@/lib/mediaPlayer';
import { sfx } from '@/lib/sfx';
import { getStreak, todayXp } from '@/lib/xp';
import { Btn, Empty, ModuleShell, Section, Tabs, useLocalState, type ModuleProps } from '@/components/ui';
import { cn } from '@/utils/cn';
import { useBrand } from '@/lib/brand';

export { Arroxy } from './tools/ArroxyDownloader';
export { StickyNotes } from './tools/StickyNotesModule';

/* ================= Terminal ================= */
interface FsNode { type: 'dir' | 'file'; content?: string }
const DEFAULT_FS: Record<string, FsNode> = {
  '/': { type: 'dir' }, '/home': { type: 'dir' }, '/home/student': { type: 'dir' },
  '/home/student/readme.txt': { type: 'file', content: 'Welcome to NOVA terminal.\nThis filesystem lives in localStorage (nova_vfs).\nTry: help, ls, mkdir notes, write notes/todo.txt buy milk' },
  '/home/student/goals.txt': { type: 'file', content: '1. Boards 2027 — steady daily revision\n2. 30 min chess or arcade break\n3. Quran goal, every day' },
};
export function Terminal({ onBack, onNavigate }: ModuleProps) {
  const b = useBrand();
  const defaultFs = { ...DEFAULT_FS, '/home/student/readme.txt': { type: 'file' as const, content: b(DEFAULT_FS['/home/student/readme.txt'].content || '') } };
  const [fs, setFs] = useLocalState<Record<string, FsNode>>('nova_vfs', defaultFs);
  const [cwd, setCwd] = useState('/home/student');
  const [lines, setLines] = useState<string[]>(() => [b('NOVA cmd-shell — virtual FS + full app travel. Type help or dir modules.')]);
  const [navHints, setNavHints] = useState<{ id: string; name: string }[]>([]);
  const [input, setInput] = useState('');
  const [hist, setHist] = useState<string[]>([]);
  const [hi, setHi] = useState(-1);
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => { endRef.current?.scrollIntoView({ block: 'end' }); }, [lines]);

  const resolveModuleTarget = (rawToken: string) => {
    const clean = rawToken.trim().toLowerCase().replace(/^#/, '');
    if (!clean || clean === '~') return null;
    if (clean === '..' || clean === 'home') return { id: 'home', name: 'Home' };
    const exact = MODULES.find(m => m.id.toLowerCase() === clean || m.name.toLowerCase() === clean);
    if (exact) return { id: exact.id, name: exact.name };
    const partial = MODULES.find(m => m.id.toLowerCase().includes(clean) || m.name.toLowerCase().includes(clean));
    return partial ? { id: partial.id, name: partial.name } : null;
  };
  const resolve = (p: string): string => {
    if (!p.startsWith('/')) p = (cwd === '/' ? '' : cwd) + '/' + p;
    const parts: string[] = [];
    for (const seg of p.split('/')) {
      if (!seg || seg === '.') continue;
      if (seg === '..') parts.pop();
      else parts.push(seg);
    }
    return '/' + parts.join('/');
  };
  const exec = (raw: string) => {
    const out: string[] = [`C:\\NOVA${cwd.replace(/\//g, '\\')}> ${raw}`];
    const [rawCmd, ...args] = raw.trim().split(/\s+/);
    const cmd = (rawCmd || '').toLowerCase();
    const rest = raw.trim().slice(rawCmd.length).trim();
    sfx('tick', true);
    switch (cmd) {
      case '': break;
      case 'help':
      case '?':
        out.push(
          'FILES & VFS: ls · dir [modules] · cd <dir|module> · pwd · type/cat <f> · mkdir · touch · write <f> <txt> · rm · tree · cls/clear',
          'APP TRAVEL:  open <module> [target] · goto <module> · cd <module> · find <query> · theme <id>',
          'SYSTEM CMD:  play · pause · next · prev · celebrate · stats · ver · sysinfo/neofetch · calc <expr> · py <code>',
        );
        break;
      case 'pwd': out.push(cwd); break;
      case 'whoami': out.push('student — admin@nova-offline (Developer cmd travel ready)'); break;
      case 'date':
      case 'time':
        out.push(new Date().toString());
        break;
      case 'cls':
      case 'clear':
        setLines([]);
        setNavHints([]);
        return;
      case 'ver':
      case 'sysinfo':
      case 'neofetch':
        out.push(
          `  ✦ ${b('NOVA OS v11.50.1025 (cmd-shell)')}`,
          '  ──────────────────────────────',
          `  modules: ${MODULES.length} routes loaded`,
          `  streak: ${getStreak().count}d · today XP: ${todayXp()}`,
          `  theme: ${getSettings().theme} · storage: LS + IDB`,
        );
        break;
      case 'stats':
      case 'xp':
        out.push(`Streak: ${getStreak().count} day(s) · Today XP: ${todayXp()} · Modules: ${MODULES.length}`);
        break;
      case 'echo': out.push(rest); break;
      case 'play': mediaEngine.toggle(); out.push('Toggled local media playback.'); break;
      case 'pause': if (mediaEngine.playing) mediaEngine.toggle(); out.push('Paused local media.'); break;
      case 'next': mediaEngine.next(); out.push('Skipped to next track.'); break;
      case 'prev': mediaEngine.prev(); out.push('Skipped to previous track.'); break;
      case 'celebrate':
        sfx('celebrate', true);
        window.dispatchEvent(new CustomEvent('nova:confetti'));
        out.push('✦ Confetti celebration launched!');
        break;
      case 'theme': {
        const q = (args[0] || '').toLowerCase();
        if (!q) {
          out.push(`Themes: ${THEMES.map(t => t.id).join(', ')}`);
          break;
        }
        const match = THEMES.find(t => t.id.toLowerCase() === q || t.name.toLowerCase().includes(q));
        if (!match) { out.push(`theme: unknown "${q}". Run "theme" to list ids.`); break; }
        saveSettings({ ...getSettings(), theme: match.id });
        sfx('toggle', true);
        out.push(`✓ Switched theme to ${match.name} (${match.id})`);
        break;
      }
      case 'calc': {
        if (!rest || !/^[0-9+\-*/().%\s]+$/.test(rest)) {
          out.push('calc: arithmetic expression only (digits & + - * / % ( ))');
          break;
        }
        try {
          const val = Function(`"use strict"; return (${rest});`)();
          out.push(`= ${String(val)}`);
        } catch {
          out.push('✗ Invalid arithmetic expression');
        }
        break;
      }
      case 'open':
      case 'goto':
      case 'start': {
        const targetMod = args[0] ? resolveModuleTarget(args[0]) : null;
        if (!targetMod) {
          out.push(`${cmd}: specify a module (run "dir modules" to see all routes)`);
          break;
        }
        out.push(`→ Jumping to ${targetMod.name} (#${targetMod.id}${args[1] ? `/${args[1]}` : ''})…`);
        onNavigate(targetMod.id, args[1]);
        break;
      }
      case 'find':
      case 'where': {
        const q = rest.toLowerCase();
        if (!q) { out.push(`${cmd}: search keyword required`); break; }
        const hits = MODULES.filter(m => `${m.id} ${m.name} ${m.desc} ${m.group}`.toLowerCase().includes(q)).slice(0, 10);
        setNavHints(hits.map(h => ({ id: h.id, name: h.name })));
        out.push(hits.length ? hits.map(h => `  #${h.id.padEnd(14)} ${h.name} — ${h.desc}`).join('\n') : 'No matching NOVA module.');
        break;
      }
      case 'dir':
      case 'ls': {
        if (args[0]?.toLowerCase() === 'modules' || args[0] === '/app') {
          setNavHints(MODULES.filter(m => m.id !== 'more').slice(0, 12).map(m => ({ id: m.id, name: m.name })));
          out.push(MODULES.map(m => `  #${m.id.padEnd(14)} [${m.group}] ${m.name}`).join('\n'));
          break;
        }
        const dir = args[0] ? resolve(args[0]) : cwd;
        if (!fs[dir] || fs[dir].type !== 'dir') { out.push(`${cmd}: ${dir}: not a directory`); break; }
        const prefix = dir === '/' ? '/' : dir + '/';
        const kids = Object.keys(fs).filter(k => k !== dir && k.startsWith(prefix) && !k.slice(prefix.length).includes('/'));
        out.push(kids.length ? kids.map(k => k.slice(prefix.length) + (fs[k].type === 'dir' ? '/' : '')).join('  ') : '(empty)');
        break;
      }
      case 'cd': {
        const target = args[0];
        if (!target) { setCwd('/home/student'); break; }
        const dir = resolve(target);
        if (fs[dir]?.type === 'dir') {
          setCwd(dir);
          break;
        }
        const mod = resolveModuleTarget(target);
        if (mod) {
          out.push(`→ Opening ${mod.name} (#${mod.id}${args[1] ? `/${args[1]}` : ''})…`);
          onNavigate(mod.id, args[1]);
          break;
        }
        out.push(`cd: ${target}: no such directory or app module (try "dir modules")`);
        break;
      }
      case 'type':
      case 'cat': {
        const f = resolve(args[0] ?? '');
        if (fs[f]?.type === 'file') out.push(...(fs[f].content ?? '').split('\n')); else out.push(`${cmd}: ${args[0] ?? ''}: no such file`);
        break;
      }
      case 'mkdir': {
        if (!args[0]) { out.push('mkdir: name required'); break; }
        const d = resolve(args[0]);
        if (fs[d]) { out.push('mkdir: already exists'); break; }
        const parent = d.slice(0, d.lastIndexOf('/')) || '/';
        if (fs[parent]?.type !== 'dir') { out.push(`mkdir: ${parent}: parent directory does not exist`); break; }
        setFs({ ...fs, [d]: { type: 'dir' } }); out.push(`created ${d}/`);
        break;
      }
      case 'touch': {
        if (!args[0]) { out.push('touch: name required'); break; }
        const f = resolve(args[0]);
        const parent = f.slice(0, f.lastIndexOf('/')) || '/';
        if (fs[parent]?.type !== 'dir') { out.push(`touch: ${parent}: parent directory does not exist`); break; }
        if (fs[f]?.type === 'dir') { out.push(`touch: ${f}: is a directory`); break; }
        if (!fs[f]) setFs({ ...fs, [f]: { type: 'file', content: '' } });
        out.push(`touched ${f}`);
        break;
      }
      case 'write': {
        const sp = rest.indexOf(' ');
        if (sp < 0) { out.push('write <file> <text…>'); break; }
        const f = resolve(rest.slice(0, sp));
        const parent = f.slice(0, f.lastIndexOf('/')) || '/';
        if (fs[parent]?.type !== 'dir') { out.push(`write: ${parent}: parent directory does not exist`); break; }
        if (fs[f]?.type === 'dir') { out.push(`write: ${f}: is a directory`); break; }
        setFs({ ...fs, [f]: { type: 'file', content: rest.slice(sp + 1).replace(/\\n/g, '\n') } });
        out.push(`wrote ${f}`);
        break;
      }
      case 'rm': {
        const f = resolve(args[0] ?? '');
        if (f === '/' || f === '/home' || f === '/home/student') { out.push('rm: refusing to remove home skeleton'); break; }
        if (!fs[f]) { out.push(`rm: ${args[0]}: not found`); break; }
        const next = { ...fs };
        for (const k of Object.keys(next)) if (k === f || k.startsWith(f + '/')) delete next[k];
        setFs(next); out.push(`removed ${f}`);
        break;
      }
      case 'tree': {
        const walk = (dir: string, depth: number) => {
          const prefix = dir === '/' ? '/' : dir + '/';
          Object.keys(fs).filter(k => k !== dir && k.startsWith(prefix) && !k.slice(prefix.length).includes('/')).sort().forEach(k => {
            out.push('  '.repeat(depth) + '├ ' + k.slice(prefix.length) + (fs[k].type === 'dir' ? '/' : ''));
            if (fs[k].type === 'dir' && depth < 4) walk(k, depth + 1);
          });
        };
        out.push(cwd); walk(cwd, 1);
        break;
      }
      case 'py': {
        if (!rest) { out.push('usage: py print("hello")'); break; }
        const r = runPython(rest.replace(/\\n/g, '\n'));
        out.push(...r.output);
        if (r.error) out.push(`✗ ${r.error}`);
        break;
      }
      default: out.push(`nova-sh: ${cmd}: command not found (try help)`);
    }
    setLines(l => [...l.slice(-180), ...out]);
  };
  const submit = () => {
    exec(input);
    if (input.trim()) setHist(h => [...h, input]);
    setHi(-1); setInput('');
  };
  return (
    <ModuleShell title="Terminal · CMD" sub="nova-sh · cmd app travel · python" onBack={onBack} icon={<TerminalSquare size={17} />}>
      <div className="bento h-[38dvh] min-h-[210px] max-h-[400px] overflow-y-auto p-3 font-mono text-[11px] leading-relaxed" role="log" aria-label="Terminal output">
        {lines.map((l, i) => <div key={i} className={cn('whitespace-pre-wrap break-words', (l.startsWith('student@') || l.startsWith('C:\\NOVA')) ? 'mt-1 text-[var(--accent-2)]' : l.startsWith('✗') ? 'text-[var(--bad)]' : l.startsWith('→') ? 'text-[var(--ok)] font-bold' : '')}>{l}</div>)}
        <div ref={endRef} />
      </div>
      {navHints.length > 0 && (
        <div className="mt-1.5 flex gap-1 overflow-x-auto no-scrollbar">
          {navHints.map(h => (
            <button key={h.id} type="button" onClick={() => onNavigate(h.id)} className="grad shrink-0 rounded-lg px-2.5 py-1 text-[10px] font-bold text-white">
              → {h.name}
            </button>
          ))}
        </div>
      )}
      <div className="mt-2 flex items-center justify-between gap-1.5">
        <div className="flex gap-1 overflow-x-auto no-scrollbar">
          {['dir modules', 'cd ludo', 'cd exam', 'theme liquid-dark', 'xp', 'cls'].map(q => (
            <button key={q} type="button" onClick={() => setInput(q)} className="shrink-0 rounded-lg border border-white/10 bg-white/[.04] px-2.5 py-1.5 font-mono text-[10px] text-[var(--muted)]">{q}</button>
          ))}
        </div>
        {hist.length > 0 && (
          <button
            type="button"
            onClick={() => {
              const n = hi < 0 ? hist.length - 1 : Math.max(0, hi - 1);
              if (hist[n] !== undefined) { setHi(n); setInput(hist[n]); }
            }}
            className="shrink-0 rounded-lg border border-white/10 px-2.5 py-1.5 text-[10px] font-semibold text-[var(--accent-2)]"
          >
            Prev cmd
          </button>
        )}
      </div>
      <form onSubmit={e => { e.preventDefault(); submit(); }} className="mt-2 flex items-center gap-2">
        <span className="shrink-0 font-mono text-[11px] text-[var(--accent-2)]">$</span>
        <input value={input} onChange={e => setInput(e.target.value)} spellCheck={false} autoCapitalize="none"
          onKeyDown={e => {
            if (e.key === 'ArrowUp') { e.preventDefault(); const n = hi < 0 ? hist.length - 1 : Math.max(0, hi - 1); if (hist[n] !== undefined) { setHi(n); setInput(hist[n]); } }
            if (e.key === 'ArrowDown') { e.preventDefault(); const n = hi + 1; if (n >= hist.length) { setHi(-1); setInput(''); } else { setHi(n); setInput(hist[n]); } }
          }}
          className="field flex-1 font-mono" aria-label="Terminal input" placeholder="help" />
        <Btn variant="grad" onClick={submit}>Run</Btn>
      </form>
    </ModuleShell>
  );
}

/* ================= QR Studio ================= */
interface QrHist { id: string; text: string; at: string }
export function QRStudio({ onBack }: ModuleProps) {
  const b = useBrand();
  const [tab, setTab] = useState<'make' | 'scan' | 'hist'>('make');
  const [text, setText] = useState(() => b('Assalam o Alaikum — made offline in NOVA ✦'));
  const [dataUrl, setDataUrl] = useState('');
  const [size, setSize] = useState(512);
  const [dark, setDark] = useState('#0b0d14');
  const [light, setLight] = useState('#ffffff');
  const [hist, setHist] = useLocalState<QrHist[]>('nova_qr_hist', []);
  const [scanResult, setScanResult] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef(0);

  useEffect(() => {
    let live = true;
    if (!text.trim()) { setDataUrl(''); return; }
    QRCode.toDataURL(text, { width: size, margin: 2, color: { dark, light }, errorCorrectionLevel: 'M' })
      .then(u => { if (live) setDataUrl(u); })
      .catch(() => { if (live) setDataUrl(''); });
    return () => { live = false; };
  }, [text, size, dark, light]);

  const stopCam = () => {
    cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
    setScanning(false);
  };
  useEffect(() => () => stopCam(), []);
  const startCam = async () => {
    const nativeScanned = await tryNativeQrScan();
    if (nativeScanned) {
      setScanResult(nativeScanned);
      setHist(h => [{ id: uid(), text: nativeScanned, at: new Date().toISOString() }, ...h].slice(0, 20));
      toast('QR decoded via APK scanner');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      streamRef.current = stream;
      setScanning(true);
      setScanResult(null);
      setTimeout(() => {
        const v = videoRef.current;
        if (!v) return;
        v.srcObject = stream;
        void v.play();
        const cv = document.createElement('canvas');
        const ctx = cv.getContext('2d', { willReadFrequently: true })!;
        type BD = { detect: (src: CanvasImageSource) => Promise<Array<{ rawValue?: string }>> };
        const BDCtor = (window as unknown as { BarcodeDetector?: new (opts?: { formats?: string[] }) => BD }).BarcodeDetector;
        let detector: BD | null = null;
        try { if (BDCtor) detector = new BDCtor({ formats: ['qr_code', 'ean_13', 'code_128'] }); } catch { detector = null; }
        let busyFrame = false;
        const loop = () => {
          if (!streamRef.current) return;
          if (v.readyState >= 2 && v.videoWidth && !busyFrame) {
            if (detector) {
              busyFrame = true;
              void detector.detect(v).then(codes => {
                const raw = codes?.[0]?.rawValue;
                if (raw && streamRef.current) {
                  setScanResult(raw);
                  setHist(h => [{ id: uid(), text: raw, at: new Date().toISOString() }, ...h].slice(0, 20));
                  stopCam();
                }
              }).catch(() => { detector = null; }).finally(() => { busyFrame = false; });
            } else {
              cv.width = v.videoWidth; cv.height = v.videoHeight;
              ctx.drawImage(v, 0, 0);
              const img = ctx.getImageData(0, 0, cv.width, cv.height);
              const found = jsQR(img.data, img.width, img.height, { inversionAttempts: 'dontInvert' });
              if (found?.data) {
                setScanResult(found.data);
                setHist(h => [{ id: uid(), text: found.data, at: new Date().toISOString() }, ...h].slice(0, 20));
                stopCam();
                return;
              }
            }
          }
          rafRef.current = requestAnimationFrame(loop);
        };
        rafRef.current = requestAnimationFrame(loop);
      }, 60);
    } catch {
      toast('Camera unavailable', { body: 'Permission denied or blocked by Android. Use "From image" instead — fully offline too.' });
    }
  };
  const scanFile = async (f: File) => {
    const url = URL.createObjectURL(f);
    const img = new Image();
    img.onerror = () => {
      URL.revokeObjectURL(url);
      toast('Could not decode image', { body: 'Select a valid PNG, JPG, or WebP file containing a QR code.' });
    };
    img.onload = () => {
      const cv = document.createElement('canvas');
      cv.width = img.naturalWidth; cv.height = img.naturalHeight;
      const ctx = cv.getContext('2d', { willReadFrequently: true });
      if (!ctx) {
        URL.revokeObjectURL(url);
        toast('Image canvas unavailable');
        return;
      }
      ctx.drawImage(img, 0, 0);
      const data = ctx.getImageData(0, 0, cv.width, cv.height);
      const found = jsQR(data.data, data.width, data.height);
      URL.revokeObjectURL(url);
      if (found?.data) {
        setScanResult(found.data);
        setHist(h => [{ id: uid(), text: found.data, at: new Date().toISOString() }, ...h].slice(0, 20));
      } else toast('No QR found', { body: 'Try a sharper, closer crop of the code.' });
    };
    img.src = url;
  };
  return (
    <ModuleShell title="QR Studio" sub="Generate & scan · zero network" onBack={onBack} icon={<QrCode size={17} />}>
      <Tabs tabs={[{ id: 'make', label: 'Generate' }, { id: 'scan', label: 'Scan' }, { id: 'hist', label: `History (${hist.length})` }]} active={tab} onChange={t => { stopCam(); setTab(t); }} />
      {tab === 'make' && (
        <>
          <textarea value={text} onChange={e => setText(e.target.value)} rows={3} className="field mb-2" aria-label="QR content" placeholder="Text, URL, Wi-Fi string…" />
          <div className="mb-2 flex items-center gap-3">
            <label className="flex items-center gap-1.5 text-[10px] text-[var(--muted)]">Dark <input type="color" value={dark} onChange={e => setDark(e.target.value)} className="h-9 w-9 rounded" aria-label="Dark colour" /></label>
            <label className="flex items-center gap-1.5 text-[10px] text-[var(--muted)]">Light <input type="color" value={light} onChange={e => setLight(e.target.value)} className="h-9 w-9 rounded" aria-label="Light colour" /></label>
            <select value={size} onChange={e => setSize(Number(e.target.value))} className="field flex-1" aria-label="Size">
              <option value={256}>256 px</option><option value={512}>512 px</option><option value={1024}>1024 px</option>
            </select>
          </div>
          {dataUrl ? (
            <div className="bento flex flex-col items-center gap-3 p-4">
              <img src={dataUrl} alt="Generated QR code" className="w-52 rounded-xl" />
              <div className="flex gap-2">
                <Btn variant="grad" small onClick={() => download('nova-qr.png', dataURLtoBlob(dataUrl), 'image/png')}><Download size={12} /> PNG</Btn>
                <Btn small onClick={() => { setHist(h => [{ id: uid(), text, at: new Date().toISOString() }, ...h].slice(0, 20)); toast('Saved to history'); }}>Save to history</Btn>
              </div>
            </div>
          ) : <Empty title="Type something to encode" />}
        </>
      )}
      {tab === 'scan' && (
        <>
          <div className="bento relative mb-3 grid aspect-square place-items-center overflow-hidden">
            {scanning ? <video ref={videoRef} className="h-full w-full object-cover" muted playsInline aria-label="Camera preview" /> : (
              <div className="p-6 text-center">
                <QrCode size={36} className="mx-auto mb-2 text-[var(--muted)]" />
                <p className="text-[11px] text-[var(--muted)]">Camera scanning runs entirely on-device — frames never leave {b('NOVA')}.</p>
              </div>
            )}
            {scanning && <div className="pointer-events-none absolute inset-10 rounded-xl border-2 border-[var(--accent-2)]" />}
          </div>
          <div className="flex gap-2">
            {!scanning ? <Btn variant="grad" className="flex-1" onClick={startCam}><Camera size={14} /> Camera scan</Btn>
              : <Btn variant="danger" className="flex-1" onClick={stopCam}><CameraOff size={14} /> Stop</Btn>}
            <label className="bento bento-tile inline-flex min-h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 px-3 text-[12px] font-semibold">
              <FileUp size={14} /> From image
              <input type="file" accept="image/*" className="hidden" aria-label="Scan QR from image file" onChange={e => { const f = e.target.files?.[0]; if (f) void scanFile(f); e.target.value = ''; }} />
            </label>
          </div>
          {scanResult && (
            <div className="bento anim-pop mt-3 p-3">
              <p className="micro mb-1">Decoded</p>
              <p className="break-all text-[12px] font-semibold">{scanResult}</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <Btn small onClick={async () => (await copyText(scanResult)) && toast('Copied')}><Copy size={12} /> Copy text</Btn>
                <Btn small variant="soft" onClick={() => void nativeShareText({ title: 'QR Scan', text: scanResult })}><Share2 size={12} /> Share</Btn>
              </div>
            </div>
          )}
        </>
      )}
      {tab === 'hist' && (hist.length === 0 ? <Empty title="No QR history yet" body="Generated and scanned codes can be saved here." /> : hist.map(h => (
        <div key={h.id} className="bento bento-row mb-1.5">
          <div className="min-w-0 flex-1"><p className="truncate text-[11px] font-semibold">{h.text}</p><p className="text-[9px] text-[var(--muted)]">{timeAgo(h.at)}</p></div>
          <button onClick={async () => (await copyText(h.text)) && toast('Copied')} aria-label="Copy" className="grid h-10 w-9 place-items-center text-[var(--muted)]"><Copy size={13} /></button>
          <button onClick={() => setHist(hist.filter(x => x.id !== h.id))} aria-label="Delete" className="grid h-10 w-8 place-items-center text-[var(--muted)]"><Trash2 size={13} /></button>
        </div>
      )))}
    </ModuleShell>
  );
}
function dataURLtoBlob(dataUrl: string): Blob {
  const [head, body] = dataUrl.split(',');
  const mime = /data:(.*?);/.exec(head)?.[1] ?? 'image/png';
  const bin = atob(body);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return new Blob([arr], { type: mime });
}

/* ================= Image Inspector ================= */
export function ImageInspector({ onBack }: ModuleProps) {
  const [meta, setMeta] = useState<ImageMeta | null>(null);
  const [info, setInfo] = useState<{ name: string; size: number; hash: string } | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const prevRef = useRef<string | null>(null);
  useEffect(() => () => { if (prevRef.current) URL.revokeObjectURL(prevRef.current); }, []);
  const inspect = async (f: File) => {
    setBusy(true);
    try {
      const buf = await f.arrayBuffer();
      const m = parseImage(buf);
      const hash = await sha256Hex(buf);
      if (prevRef.current) URL.revokeObjectURL(prevRef.current);
      const url = URL.createObjectURL(f);
      prevRef.current = url;
      setPreview(url); setMeta(m); setInfo({ name: f.name, size: f.size, hash });
    } catch (e) {
      toast('Could not parse image', { body: e instanceof Error ? e.message : 'Unknown format' });
      setMeta(null); setInfo(null);
    }
    setBusy(false);
  };
  return (
    <ModuleShell title="Image Inspector" sub="EXIF · SHA-256 · headers · no uploads" onBack={onBack} icon={<ScanSearch size={17} />}>
      <label className="bento bento-tile mb-3 flex cursor-pointer flex-col items-center gap-2 border-dashed p-6 text-center">
        <FileUp size={22} className="text-[var(--accent-2)]" />
        <span className="text-[12px] font-semibold">{busy ? 'Reading on-device…' : 'Choose a JPEG / PNG / GIF'}</span>
        <span className="text-[9.5px] text-[var(--muted)]">Parsed byte-by-byte locally. Nothing is uploaded, ever.</span>
        <input type="file" accept="image/*" className="hidden" aria-label="Choose image to inspect" onChange={e => { const f = e.target.files?.[0]; if (f) void inspect(f); e.target.value = ''; }} />
      </label>
      {meta && info && (
        <div className="anim-fade">
          {preview && <img src={preview} alt="Inspected preview" className="bento mb-3 max-h-48 w-full object-contain p-2" />}
          <div className="mb-3 grid grid-cols-3 gap-2">
            <div className="bento bento-stat"><p className="micro">Format</p><p className="text-[13px] font-bold">{meta.kind}</p></div>
            <div className="bento bento-stat"><p className="micro">Dimensions</p><p className="text-[13px] font-bold tabular">{meta.width}×{meta.height}</p></div>
            <div className="bento bento-stat"><p className="micro">Size</p><p className="text-[13px] font-bold">{fmtBytes(info.size)}</p></div>
          </div>
          {meta.hasGps && (
            <div className="bento mb-3 flex items-center gap-2 border-[color-mix(in_srgb,var(--bad)_40%,transparent)] p-3">
              <ShieldAlert size={16} className="shrink-0 text-[var(--bad)]" />
              <p className="text-[10.5px] leading-snug text-[var(--bad)]">This image contains GPS metadata. Strip it before sharing photos publicly.</p>
            </div>
          )}
          <Section title={`Metadata (${meta.entries.length} fields)`}>
            {meta.entries.length === 0 ? <p className="bento p-3 text-[10.5px] text-[var(--muted)]">No EXIF/text metadata found — this file is clean.</p> : (
              <div className="bento divide-y divide-white/[.05]">
                {meta.entries.map((e, i) => (
                  <div key={i} className="flex justify-between gap-3 px-3 py-2">
                    <span className="text-[10px] font-semibold text-[var(--muted)]">{e.label}</span>
                    <span className="break-all text-right text-[10.5px]">{e.value}</span>
                  </div>
                ))}
              </div>
            )}
          </Section>
          <Section title="SHA-256 fingerprint">
            <div className="bento p-3">
              <p className="break-all font-mono text-[9.5px] leading-relaxed text-[var(--accent-2)]">{info.hash}</p>
              <Btn small className="mt-2" onClick={async () => (await copyText(info.hash)) && toast('Hash copied')}><Copy size={12} /> Copy hash</Btn>
            </div>
          </Section>
        </div>
      )}
    </ModuleShell>
  );
}
