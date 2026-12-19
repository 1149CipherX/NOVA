import { ShieldCheck, Scale, Brain, Flame, Check, FlaskConical, Lock, Link2, Terminal, Eye, AlertTriangle } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { CYBER as RAW_CYBER, PECA as RAW_PECA, PSYCH as RAW_PSYCH, VIRTUES as RAW_VIRTUES, VICES as RAW_VICES, LEGAL_MYTHS as RAW_LEGAL_MYTHS, ETHIC_SCENARIOS as RAW_ETHIC_SCENARIOS, ISLAM_LAW as RAW_ISLAM_LAW } from '@/data/knowledge/knowledge';
import { CYBER_AUDIT_CHECKS as RAW_CYBER_AUDIT_CHECKS, CYBER_EMERGENCY_PLAYBOOKS as RAW_CYBER_EMERGENCY_PLAYBOOKS, HUMAN_DECODE_SCENARIOS as RAW_HUMAN_DECODE_SCENARIOS, HUMAN_READING_GUIDES as RAW_HUMAN_READING_GUIDES } from '@/data/knowledge/moduleEmpowerPack';
import { brandDeep, useBrand } from '@/lib/brand';
import { addXp } from '@/lib/xp';
import { dayKey, hashStr, seededShuffle, sha256Hex, yesterdayKey, haptic, toast } from '@/lib/utils';
import { Accordion, Btn, Chip, ModuleShell, Progress, Section, Tabs, useLocalState, type ModuleProps } from '@/components/ui';
import { CyberVisualGuide } from '@/components/StudyVisuals';
import { cn } from '@/utils/cn';
import { QuizRound, makeMcq } from './Boosters';

function CyberSimulatorLab() {
  const b = useBrand();
  const CYBER_AUDIT_CHECKS = useMemo(() => brandDeep(RAW_CYBER_AUDIT_CHECKS), [b]);
  const CYBER_EMERGENCY_PLAYBOOKS = useMemo(() => brandDeep(RAW_CYBER_EMERGENCY_PLAYBOOKS), [b]);
  const [tool, setTool] = useState<'sqli' | 'xss' | 'pass' | 'url' | 'audit' | 'playbook'>('sqli');
  const [sqliUser, setSqliUser] = useState("' OR '1'='1' --");
  const [xssInput, setXssInput] = useState('<img src=x onerror=alert("XSS")>');
  const [pwInput, setPwInput] = useState('Nova@HSSC2027!');
  const [pwHash, setPwHash] = useState('');
  const [urlInput, setUrlInput] = useState('http://fbise.edu.pk@login-verify.example.com/result');
  const [auditChecked, setAuditChecked] = useLocalState<string[]>('nova_cyber_audit', []);

  useEffect(() => {
    void sha256Hex(new TextEncoder().encode(pwInput).buffer as ArrayBuffer).then(setPwHash);
  }, [pwInput]);

  // Educational simulation helpers (never execute untrusted strings!)
  const sqliInjected = /('|\-\-|\/\*|;\s*drop|or\s+1\s*=\s*1|'\s*or\s*'|union\s+select)/i.test(sqliUser);
  const xssHasScript = /<\s*(script|iframe|svg|img|body)[^>]*>|on\w+\s*=|javascript:/i.test(xssInput);
  const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const pwPool = (/[a-z]/.test(pwInput) ? 26 : 0) + (/[A-Z]/.test(pwInput) ? 26 : 0) + (/\d/.test(pwInput) ? 10 : 0) + (/[^a-zA-Z0-9]/.test(pwInput) ? 32 : 0);
  const pwEntropy = pwInput ? Math.round(pwInput.length * Math.log2(Math.max(1, pwPool))) : 0;
  const pwCommon = /^(123456|password|qwerty|admin|pakistan|abc123)/i.test(pwInput);
  const auditScore = CYBER_AUDIT_CHECKS.reduce((s, c) => s + (auditChecked.includes(c.id) ? c.weight : 0), 0);

  const urlFindings: string[] = [];
  if (/^http:\/\//i.test(urlInput.trim())) urlFindings.push('Unencrypted HTTP link — credentials readable on shared Wi-Fi.');
  if (urlInput.includes('@')) urlFindings.push('Contains "@" userinfo trick — everything before "@" is ignored as a fake domain!');
  if (/xn--/i.test(urlInput)) urlFindings.push('Uses Punycode (xn--) — possible homograph lookalike letters.');
  if (/^https?:\/\/\d+\.\d+\.\d+\.\d+/i.test(urlInput.trim())) urlFindings.push('Raw IP address host instead of verified institution domain.');
  if (!urlFindings.length && /^https:\/\//i.test(urlInput.trim())) urlFindings.push('Clean HTTPS structure detected — still verify exact top-level domain (.edu.pk / .gov.pk).');

  return (
    <div className="space-y-3">
      <div className="bento p-3">
        <p className="micro mb-1 text-[var(--accent-2)]">Interactive Defence Lab</p>
        <p className="text-[11px] leading-relaxed text-[var(--muted)]">Test attack patterns safely, score your personal hygiene posture, and follow step-by-step incident recovery playbooks.</p>
      </div>
      <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
        {([
          ['sqli', 'SQL Injection'],
          ['xss', 'XSS Escape'],
          ['pass', 'Password & Hash'],
          ['url', 'Phishing URL Check'],
          ['audit', 'Hygiene Audit'],
          ['playbook', 'Incident Playbook'],
        ] as const).map(([id, label]) => (
          <button key={id} type="button" onClick={() => setTool(id)} className={cn('min-h-9 shrink-0 rounded-lg border px-2.5 text-[10.5px] font-bold', tool === id ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}>
            {label}
          </button>
        ))}
      </div>

      {tool === 'sqli' && (
        <div className="bento space-y-2.5 p-3.5">
          <p className="flex items-center gap-1.5 text-[12px] font-bold"><Terminal size={14} className="text-[var(--accent-2)]" /> SQL Injection vs Parameterised Query</p>
          <div className="flex flex-wrap gap-1">
            {["' OR '1'='1' --", "admin' --", 'ali_ics2027'].map(preset => (
              <button key={preset} type="button" onClick={() => setSqliUser(preset)} className="rounded-md border border-white/10 px-2 py-0.5 font-mono text-[9.5px] text-[var(--muted)] hover:text-[var(--ink)]">
                {preset}
              </button>
            ))}
          </div>
          <input value={sqliUser} onChange={e => setSqliUser(e.target.value)} aria-label="Simulated login username" className="field font-mono text-[11px]" />
          <div className="rounded-xl border border-white/10 bg-black/20 p-2.5">
            <p className="micro text-[var(--bad)]">Vulnerable concatenation query</p>
            <p className="mt-1 break-all font-mono text-[10.5px] text-[var(--ink)]">{`SELECT id, role FROM users WHERE user = '${sqliUser}' AND pass = '***';`}</p>
            <p className={cn('mt-1.5 text-[10.5px] font-bold', sqliInjected ? 'text-[var(--bad)]' : 'text-[var(--muted)]')}>
              {sqliInjected ? '⚠ BYPASSED: Query logic altered — attacker logs in without password!' : 'Normal lookup (single literal string).'}
            </p>
          </div>
          <div className="rounded-xl border border-[var(--ok)]/35 bg-[color-mix(in_srgb,var(--ok)_10%,transparent)] p-2.5">
            <p className="micro text-[var(--ok)]">Safe Prepared Statement (?)</p>
            <p className="mt-1 font-mono text-[10.5px]">stmt.execute(&quot;SELECT id, role FROM users WHERE user = ? AND pass = ?&quot;, [sqliUser, hash])</p>
            <p className="mt-1.5 text-[10.5px] font-semibold text-[var(--ok)]">✓ PROTECTED: Database treats entire payload as literal plain data — injection impossible.</p>
          </div>
        </div>
      )}

      {tool === 'xss' && (
        <div className="bento space-y-2.5 p-3.5">
          <p className="flex items-center gap-1.5 text-[12px] font-bold"><FlaskConical size={14} className="text-[var(--accent-2)]" /> XSS Payload &amp; Escaping Simulator</p>
          <div className="flex flex-wrap gap-1">
            {['<img src=x onerror=alert("XSS")>', '<script>fetch("/steal")</script>', '<b>Safe</b> comment'].map(preset => (
              <button key={preset} type="button" onClick={() => setXssInput(preset)} className="rounded-md border border-white/10 px-2 py-0.5 font-mono text-[9.5px] text-[var(--muted)] hover:text-[var(--ink)]">
                {preset.slice(0, 26)}
              </button>
            ))}
          </div>
          <textarea value={xssInput} onChange={e => setXssInput(e.target.value)} rows={2} aria-label="Test XSS string" className="field font-mono text-[11px]" />
          <div className="rounded-xl border border-white/10 bg-black/20 p-2.5">
            <p className="micro text-[var(--warn)]">Unsafe innerHTML sink risk</p>
            <p className="mt-1 text-[10.5px] font-semibold text-[var(--ink)]">
              {xssHasScript ? '⚠ Executable HTML/event-handler tokens detected — raw element.innerHTML would execute attacker script in the victim’s session!' : 'No executable <script> or on* handler detected.'}
            </p>
          </div>
          <div className="rounded-xl border border-[var(--ok)]/35 bg-[color-mix(in_srgb,var(--ok)_10%,transparent)] p-2.5">
            <p className="micro text-[var(--ok)]">Safe Output Encoded (textContent / React JSX)</p>
            <p className="mt-1 break-all font-mono text-[10px]">{escapeHtml(xssInput)}</p>
            <p className="mt-1 text-[10px] text-[var(--ok)]">✓ Rendered harmlessly as plain visible characters on screen.</p>
          </div>
        </div>
      )}

      {tool === 'pass' && (
        <div className="bento space-y-2.5 p-3.5">
          <p className="flex items-center gap-1.5 text-[12px] font-bold"><Lock size={14} className="text-[var(--accent-2)]" /> Password Entropy &amp; WebCrypto SHA-256 Digest</p>
          <input value={pwInput} onChange={e => setPwInput(e.target.value)} aria-label="Test password strength" className="field font-mono text-[12px]" />
          <div className="grid grid-cols-2 gap-2">
            <div className="bento p-2.5">
              <p className="micro">Estimated Entropy</p>
              <p className="text-[16px] font-bold tabular">{pwEntropy} bits</p>
              <p className="text-[9.5px] text-[var(--muted)]">{pwCommon ? '⚠ Weak breached pattern!' : pwEntropy >= 65 ? 'Strong offline resistance' : pwEntropy >= 42 ? 'Moderate — make it longer' : 'Weak — brute-forced fast'}</p>
            </div>
            <div className="bento p-2.5">
              <p className="micro">Character Classes</p>
              <p className="text-[12px] font-bold">Pool {pwPool || 0} · {pwInput.length} chars</p>
              <p className="text-[9.5px] text-[var(--muted)]">Use 12+ random passphrase chars</p>
            </div>
          </div>
          <div className="rounded-xl bg-black/20 p-2.5">
            <p className="micro">Live SHA-256 Digest (local WebCrypto)</p>
            <p className="mt-1 break-all font-mono text-[9.5px] text-[var(--accent-2)]">{pwHash || 'Computing…'}</p>
          </div>
        </div>
      )}

      {tool === 'url' && (
        <div className="bento space-y-2.5 p-3.5">
          <p className="flex items-center gap-1.5 text-[12px] font-bold"><Link2 size={14} className="text-[var(--accent-2)]" /> Phishing &amp; Lookalike URL Inspector</p>
          <input value={urlInput} onChange={e => setUrlInput(e.target.value)} aria-label="Inspect URL for phishing tricks" className="field font-mono text-[11px]" />
          <div className="flex flex-wrap gap-1">
            {['http://fbise.edu.pk@evil.xyz/login', 'https://xn--fbse-9pa.pk/', 'https://fbise.edu.pk/portal'].map(u => (
              <button key={u} type="button" onClick={() => setUrlInput(u)} className="rounded-md border border-white/10 px-2 py-0.5 text-[9px] text-[var(--muted)] hover:text-[var(--ink)]">{u.slice(0, 28)}</button>
            ))}
          </div>
          <div className="space-y-1.5">
            {urlFindings.map((f, i) => (
              <p key={i} className={cn('rounded-lg p-2 text-[10.5px]', f.startsWith('Clean') ? 'bg-[color-mix(in_srgb,var(--ok)_10%,transparent)] text-[var(--ok)]' : 'bg-[color-mix(in_srgb,var(--bad)_12%,transparent)] text-[var(--bad)]')}>
                {f}
              </p>
            ))}
          </div>
        </div>
      )}

      {tool === 'audit' && (
        <div className="bento space-y-2.5 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="micro text-[var(--accent-2)]">Personal Security Posture</p>
              <p className="text-[17px] font-bold tabular">{auditScore}% protected</p>
            </div>
            <Chip tone={auditScore >= 85 ? 'ok' : auditScore >= 50 ? 'warn' : 'bad'}>
              {auditScore >= 85 ? 'Hardened' : auditScore >= 50 ? 'Moderate' : 'Exposed'}
            </Chip>
          </div>
          <Progress value={auditScore / 100} />
          <div className="space-y-1.5">
            {CYBER_AUDIT_CHECKS.map(chk => {
              const on = auditChecked.includes(chk.id);
              return (
                <button
                  key={chk.id}
                  type="button"
                  onClick={() => setAuditChecked(prev => on ? prev.filter(x => x !== chk.id) : [...prev, chk.id])}
                  className={cn('w-full rounded-xl border p-2.5 text-left transition', on ? 'border-[var(--ok)]/45 bg-[color-mix(in_srgb,var(--ok)_9%,transparent)]' : 'border-white/10 bg-white/[.02]')}
                >
                  <div className="flex items-start gap-2">
                    <span className={cn('mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded border text-[10px]', on ? 'border-[var(--ok)] bg-[var(--ok)] text-black' : 'border-white/25')}>
                      {on && <Check size={11} />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-semibold">{chk.label}</p>
                      {!on && <p className="mt-0.5 text-[9.5px] text-[var(--muted)]">Fix: {chk.fix}</p>}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {tool === 'playbook' && (
        <div className="space-y-2">
          <div className="bento p-3">
            <p className="flex items-center gap-1.5 text-[12px] font-bold text-[var(--warn)]"><AlertTriangle size={14} /> First-Response Incident Triage</p>
            <p className="mt-1 text-[10px] text-[var(--muted)]">Use calm step-by-step recovery instead of panicking or deleting forensic evidence.</p>
          </div>
          {CYBER_EMERGENCY_PLAYBOOKS.map((pb, idx) => (
            <Accordion key={pb.id} title={pb.title} defaultOpen={idx === 0}>
              <ol className="list-decimal space-y-1.5 pl-4 text-[11px] leading-relaxed">
                {pb.steps.map(st => <li key={st}>{st}</li>)}
              </ol>
            </Accordion>
          ))}
        </div>
      )}
    </div>
  );
}

/* ================= Cyber Hub ================= */
export function CyberHub({ onBack, target }: ModuleProps) {
  const b = useBrand();
  const CYBER = useMemo(() => brandDeep(RAW_CYBER), [b]);
  const PECA = useMemo(() => brandDeep(RAW_PECA), [b]);
  const [tab, setTab] = useState<'daily' | 'lab' | 'techniques' | 'peca' | 'quiz'>(target === 'techniques' || target === 'peca' || target === 'quiz' || target === 'lab' ? target : 'daily');
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('All');
  const [last, setLast] = useLocalState('nova_cyber_last', '');
  const [streak, setStreak] = useLocalState('nova_cyber_streak', { count: 0, last: '' });
  const [picked, setPicked] = useState<number | null>(null);
  const today = dayKey();
  const item = CYBER[hashStr(today) % CYBER.length];
  const options = useMemo(() => {
    const others = seededShuffle(CYBER.filter(c => c.t !== item.t), hashStr(today) + 3).slice(0, 3);
    return seededShuffle([item, ...others], hashStr(today) + 9).map(c => c.fix);
  }, [today, item]);
  const correct = options.indexOf(item.fix);
  const solvedToday = last === today;
  const pick = (i: number) => {
    if (solvedToday || picked != null) return;
    setPicked(i);
    if (i === correct) {
      addXp(50, 'Daily cyber challenge');
      setLast(today);
      const count = streak.last === yesterdayKey() ? streak.count + 1 : 1;
      setStreak({ count, last: today });
      haptic(20);
      toast('Challenge solved · +50 XP', { body: `Cyber streak: ${count} day${count > 1 ? 's' : ''}. Same time tomorrow.` });
    } else haptic(40);
  };
  const cats = ['All', ...new Set(CYBER.map(c => c.c))];
  const list = CYBER.filter(c => (cat === 'All' || c.c === cat) && (c.t + c.d + c.fix).toLowerCase().includes(q.toLowerCase()));
  return (
    <ModuleShell title="Cyber Hub" sub={`${CYBER.length} defensive techniques · Live sandbox · PECA primer`} onBack={onBack} icon={<ShieldCheck size={17} />}>
      <Tabs tabs={[{ id: 'daily', label: 'Daily +50' }, { id: 'lab', label: 'Test Lab' }, { id: 'techniques', label: `Techniques (${CYBER.length})` }, { id: 'peca', label: 'PECA law' }, { id: 'quiz', label: 'Quiz' }]} active={tab} onChange={setTab} />
      {tab === 'lab' && <CyberSimulatorLab />}
      {tab === 'daily' && (
        <>
          <CyberVisualGuide />
          <div className="bento-hero mb-3 flex items-center justify-between p-3.5">
            <div>
              <p className="micro">Challenge · {today}</p>
              <p className="text-[14px] font-bold">{solvedToday ? 'Solved today ✓' : 'One scenario, +50 XP'}</p>
            </div>
            <Chip tone="warn"><Flame size={10} /> {streak.last === today || streak.last === yesterdayKey() ? streak.count : 0}-day streak</Chip>
          </div>
          <div className="bento p-4">
            <Chip tone="bad" className="mb-2">{item.c}</Chip>
            <p className="text-[14px] font-bold">{item.t}</p>
            <p className="mb-3 mt-1 text-[11.5px] leading-relaxed text-[var(--muted)]">{item.d}</p>
            <p className="micro mb-2">Best defence?</p>
            <div className="space-y-1.5">
              {options.map((o, i) => {
                const state = (picked == null && !solvedToday) ? 'idle' : i === correct ? 'right' : i === picked ? 'wrong' : 'dim';
                return (
                  <button key={i} onClick={() => pick(i)} disabled={solvedToday || picked != null}
                    className={cn('min-h-10 w-full rounded-lg border px-3 py-2 text-left text-[11.5px] transition',
                      state === 'right' ? 'border-[var(--ok)] bg-[color-mix(in_srgb,var(--ok)_13%,transparent)]' :
                      state === 'wrong' ? 'border-[var(--bad)] bg-[color-mix(in_srgb,var(--bad)_12%,transparent)]' :
                      state === 'dim' ? 'border-white/[.06] opacity-50' : 'border-white/10 bg-white/[.03] hover:border-[var(--accent)]')}>
                    {o}
                  </button>
                );
              })}
            </div>
            {(picked != null && picked !== correct) && <Btn small className="mt-3" onClick={() => setPicked(null)}>Try again</Btn>}
          </div>
          <p className="mt-3 text-[9.5px] leading-relaxed text-[var(--muted)]">Everything here is defensive education — protecting yourself, your family, and your data. Nothing teaches attacking others.</p>
        </>
      )}
      {tab === 'techniques' && (
        <>
          <input value={q} onChange={e => setQ(e.target.value)} placeholder={`Search ${CYBER.length} techniques…`} className="field mb-2" aria-label="Search techniques" />
          <div className="no-scrollbar mb-3 flex gap-1.5 overflow-x-auto">
            {cats.map(c => <button key={c} onClick={() => setCat(c)} className={cn('min-h-9 shrink-0 rounded-lg border px-2.5 text-[10px] font-bold', cat === c ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}>{c}</button>)}
          </div>
          {list.map(c => (
            <Accordion key={c.t} title={<span className="flex items-center gap-2"><Chip tone="accent">{c.c}</Chip>{c.t}</span>}>
              <p className="text-[11.5px] leading-relaxed">{c.d}</p>
              <p className="mt-2 rounded-lg bg-[color-mix(in_srgb,var(--ok)_10%,transparent)] p-2 text-[11px]"><span className="font-bold text-[var(--ok)]">Defence: </span>{c.fix}</p>
            </Accordion>
          ))}
        </>
      )}
      {tab === 'quiz' && <QuizRound items={CYBER} make={(c, _i, seed) => makeMcq(`Best defence against: ${c.t}?`, c.fix, CYBER.map(x => x.fix), seed, c.d)} n={8} xpSource="Cyber quiz" label="Cyber defence quiz" />}
      {tab === 'peca' && (
        <>
          <p className="mb-3 text-[10.5px] leading-relaxed text-[var(--muted)]">Plain-language summaries of Pakistan’s Prevention of Electronic Crimes Act 2016. Educational, not legal advice — read the official text for exact wording.</p>
          {PECA.map(p => (
            <Accordion key={p.s} title={<span><span className="mr-2 text-[var(--accent-2)]">{p.s}</span>{p.title}</span>}>
              <p className="text-[11.5px] leading-relaxed">{p.summary}</p>
              <p className="mt-2 text-[10.5px] text-[var(--warn)]">Penalty: {p.penalty}</p>
            </Accordion>
          ))}
          <div className="bento mt-2 p-3 text-[10.5px] leading-relaxed text-[var(--muted)]">Report cybercrime: FIA Cybercrime Wing — complaint.fia.gov.pk (needs network) or helpline 1991.</div>
        </>
      )}
    </ModuleShell>
  );
}

/* ================= Ethics & Legal ================= */
export function EthicsLegal({ onBack }: ModuleProps) {
  const b = useBrand();
  const VIRTUES = useMemo(() => brandDeep(RAW_VIRTUES), [b]);
  const VICES = useMemo(() => brandDeep(RAW_VICES), [b]);
  const LEGAL_MYTHS = useMemo(() => brandDeep(RAW_LEGAL_MYTHS), [b]);
  const ETHIC_SCENARIOS = useMemo(() => brandDeep(RAW_ETHIC_SCENARIOS), [b]);
  const ISLAM_LAW = useMemo(() => brandDeep(RAW_ISLAM_LAW), [b]);
  const [tab, setTab] = useState<'virtues' | 'myths' | 'scenarios' | 'islamlaw' | 'quiz'>('virtues');
  const [done, setDone] = useLocalState<number[]>('nova_ethics_done', []);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  return (
    <ModuleShell title="Ethics & Legal" sub="Character, clarity, and the law" onBack={onBack} icon={<Scale size={17} />}>
      <Tabs tabs={[{ id: 'virtues', label: 'Virtues & vices' }, { id: 'myths', label: 'Legal myths' }, { id: 'scenarios', label: `Scenarios ${done.length}/${ETHIC_SCENARIOS.length}` }, { id: 'islamlaw', label: `Islam & Law (${ISLAM_LAW.length})` }, { id: 'quiz', label: 'Myth quiz' }]} active={tab} onChange={setTab} />
      {tab === 'virtues' && (
        <>
          <Section title="Cultivate">
            <div className="grid grid-cols-2 gap-1.5">
              {VIRTUES.map(v => <div key={v.t} className="bento p-2.5"><p className="text-[11px] font-bold text-[var(--ok)]">{v.t}</p><p className="mt-0.5 text-[9.5px] leading-snug text-[var(--muted)]">{v.d}</p></div>)}
            </div>
          </Section>
          <Section title="Guard against">
            <div className="grid grid-cols-2 gap-1.5">
              {VICES.map(v => <div key={v.t} className="bento p-2.5"><p className="text-[11px] font-bold text-[var(--bad)]">{v.t}</p><p className="mt-0.5 text-[9.5px] leading-snug text-[var(--muted)]">{v.d}</p></div>)}
            </div>
          </Section>
        </>
      )}
      {tab === 'islamlaw' && (
        <>
          <p className="mb-2 text-[10px] leading-relaxed text-[var(--muted)]">
            How Islamic guidance and Pakistan’s statutory law treat everyday conduct. Informational study aid — not a fatwa or legal advice.
          </p>
          {ISLAM_LAW.map((row, i) => (
            <div key={i} className="bento mb-2 p-3">
              <p className="text-[12px] font-bold text-[var(--accent-2)]">{row.topic}</p>
              <p className="mt-1.5 text-[11px] leading-relaxed"><span className="font-semibold text-[var(--ok)]">Islam · </span>{row.islam}</p>
              <p className="mt-1 text-[11px] leading-relaxed"><span className="font-semibold text-[var(--accent)]">Pakistan · </span>{row.pakistan}</p>
              <p className="mt-1.5 text-[9.5px] text-[var(--muted)]">Sources: {row.source}</p>
            </div>
          ))}
        </>
      )}
      {tab === 'quiz' && <QuizRound items={LEGAL_MYTHS} make={(m, _i, seed) => makeMcq(`Myth or fact? "${m.myth}" The correct picture is:`, m.fact, LEGAL_MYTHS.map(x => x.fact), seed)} n={8} xpSource="Myth quiz" label="Legal myth-buster" />}
      {tab === 'myths' && LEGAL_MYTHS.map((m, i) => (
        <div key={i} className="bento mb-2 p-3">
          <p className="text-[11.5px] font-semibold text-[var(--bad)]">✗ “{m.myth}”</p>
          <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--ok)]">✓ {m.fact}</p>
        </div>
      ))}
      {tab === 'scenarios' && ETHIC_SCENARIOS.map((s, i) => {
        const chosen = answers[i];
        return (
          <div key={i} className="bento mb-2 p-3.5">
            <p className="mb-2 text-[12px] font-semibold leading-snug">{s.sit}</p>
            <div className="space-y-1.5">
              {s.opts.map((o, j) => (
                <button key={j} onClick={() => {
                  if (chosen != null) return;
                  setAnswers(a => ({ ...a, [i]: j }));
                  if (j === s.best && !done.includes(i)) { setDone([...done, i]); addXp(8, 'Ethics scenario'); }
                  haptic(j === s.best ? 15 : 35);
                }}
                  className={cn('min-h-10 w-full rounded-lg border px-3 py-2 text-left text-[11px] transition',
                    chosen == null ? 'border-white/10 bg-white/[.03]' : j === s.best ? 'border-[var(--ok)] bg-[color-mix(in_srgb,var(--ok)_12%,transparent)]' : j === chosen ? 'border-[var(--bad)] bg-[color-mix(in_srgb,var(--bad)_10%,transparent)]' : 'border-white/[.06] opacity-50')}>
                  {o} {done.includes(i) && j === s.best && <Check size={11} className="ml-1 inline text-[var(--ok)]" />}
                </button>
              ))}
            </div>
            {chosen != null && <p className="anim-fade mt-2 text-[10.5px] leading-relaxed text-[var(--muted)]">{s.why}</p>}
          </div>
        );
      })}
    </ModuleShell>
  );
}

/* ================= Psychology Lab ================= */
export function PsychLab({ onBack }: ModuleProps) {
  const b = useBrand();
  const PSYCH = useMemo(() => brandDeep(RAW_PSYCH), [b]);
  const HUMAN_DECODE_SCENARIOS = useMemo(() => brandDeep(RAW_HUMAN_DECODE_SCENARIOS), [b]);
  const HUMAN_READING_GUIDES = useMemo(() => brandDeep(RAW_HUMAN_READING_GUIDES), [b]);
  const [cat, setCat] = useState('All');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const [mode, setMode] = useState<'read' | 'decode' | 'browse' | 'quiz'>('read');
  const [decoded, setDecoded] = useLocalState<string[]>('nova_psych_decoded', []);
  const [sceneAnswers, setSceneAnswers] = useState<Record<string, number>>({});
  const [openGuide, setOpenGuide] = useState<string>(HUMAN_READING_GUIDES[0].id);

  const cats = ['All', ...new Set(PSYCH.map(p => p.c))];
  const list = PSYCH.filter(p => (cat === 'All' || p.c === cat) && (p.t + p.d).toLowerCase().includes(q.toLowerCase()));
  return (
    <ModuleShell title="Psychology Lab" sub={`Read humans ethically · ${PSYCH.length} biases, cues & experiments`} onBack={onBack} icon={<Brain size={17} />}>
      <Tabs
        tabs={[
          { id: 'read' as const, label: 'Read Humans' },
          { id: 'decode' as const, label: `Decode (${decoded.length}/${HUMAN_DECODE_SCENARIOS.length})` },
          { id: 'browse' as const, label: `Mind (${PSYCH.length})` },
          { id: 'quiz' as const, label: 'Quiz' },
        ]}
        active={mode}
        onChange={setMode}
      />

      {mode === 'read' && (
        <div className="space-y-2.5">
          <div className="bento-hero p-3.5">
            <p className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--accent-2)]"><Eye size={13} /> Human-Behaviour Reading Playbook</p>
            <h2 className="mt-0.5 text-[15.5px]">Observe baselines, cue clusters &amp; intentions calmly.</h2>
            <p className="mt-1 text-[10.5px] leading-relaxed text-[var(--muted)]">Real psychology separates calibrated observation from pop-myths. Always verify clusters rather than judging one gesture.</p>
          </div>
          {HUMAN_READING_GUIDES.map(g => {
            const isOpen = openGuide === g.id;
            return (
              <div key={g.id} className="bento overflow-hidden p-3">
                <button type="button" onClick={() => setOpenGuide(isOpen ? '' : g.id)} aria-expanded={isOpen} className="flex w-full items-center justify-between gap-2 text-left">
                  <span className="min-w-0 flex-1 text-[12px] font-bold">{g.title}</span>
                  <Chip tone="info">{g.pillar}</Chip>
                </button>
                {isOpen && (
                  <div className="mt-2.5 space-y-2 border-t border-white/10 pt-2.5">
                    <p className="text-[11px] leading-relaxed">{g.coreIdea}</p>
                    <ul className="space-y-1">
                      {g.signals.map(s => <li key={s} className="text-[10.5px] leading-relaxed text-[var(--muted)]">• {s}</li>)}
                    </ul>
                    <div className="rounded-lg border border-[var(--warn)]/35 bg-[color-mix(in_srgb,var(--warn)_8%,transparent)] p-2 text-[10px] text-[var(--warn)]">
                      <b>False-positive trap:</b> {g.falsePositiveTrap}
                    </div>
                    <div className="rounded-lg border border-[var(--ok)]/30 bg-[color-mix(in_srgb,var(--ok)_8%,transparent)] p-2 text-[10px] text-[var(--ok)]">
                      <b>Verify calmly:</b> {g.howToVerify}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {mode === 'decode' && (
        <div className="space-y-2.5">
          <div className="bento-hero p-3.5">
            <div className="flex items-center justify-between">
              <div>
                <p className="micro text-[var(--accent-2)]">Field Calibration Drills</p>
                <p className="text-[15px] font-bold tabular">{decoded.length} / {HUMAN_DECODE_SCENARIOS.length} decoded</p>
              </div>
              <Chip tone="ok">+8 XP each</Chip>
            </div>
            <Progress value={decoded.length / HUMAN_DECODE_SCENARIOS.length} className="mt-2" />
          </div>
          {HUMAN_DECODE_SCENARIOS.map((sc, idx) => {
            const chosen = sceneAnswers[sc.id];
            const isSolved = decoded.includes(sc.id);
            return (
              <div key={sc.id} className="bento p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[12.5px] font-bold">{idx + 1}. {sc.title}</p>
                  {isSolved && <Chip tone="ok">Decoded</Chip>}
                </div>
                <p className="mt-1.5 text-[11px] leading-relaxed">{sc.scene}</p>
                <div className="mt-2 flex flex-wrap gap-1">
                  {sc.cues.map(c => <span key={c} className="rounded bg-white/[.06] px-2 py-0.5 text-[9px] text-[var(--accent-2)]">{c}</span>)}
                </div>
                <p className="mt-2.5 text-[10.5px] font-semibold text-[var(--muted)]">{sc.question}</p>
                <div className="mt-1.5 space-y-1.5">
                  {sc.options.map((opt, j) => (
                    <button
                      key={j}
                      type="button"
                      disabled={chosen != null}
                      onClick={() => {
                        setSceneAnswers(prev => ({ ...prev, [sc.id]: j }));
                        if (j === sc.best) {
                          haptic(15);
                          if (!decoded.includes(sc.id)) {
                            setDecoded(prev => [...prev, sc.id]);
                            addXp(8, 'Human reading');
                          }
                        } else {
                          haptic(35);
                        }
                      }}
                      className={cn(
                        'min-h-10 w-full rounded-lg border px-3 py-2 text-left text-[11px] transition',
                        chosen == null ? 'border-white/10 bg-white/[.03]' : j === sc.best ? 'border-[var(--ok)] bg-[color-mix(in_srgb,var(--ok)_12%,transparent)]' : j === chosen ? 'border-[var(--bad)] bg-[color-mix(in_srgb,var(--bad)_12%,transparent)]' : 'border-white/[.06] opacity-50',
                      )}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                {chosen != null && (
                  <p className="mt-2 text-[10.5px] leading-relaxed text-[var(--muted)]">{sc.explanation}</p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {mode === 'quiz' && <QuizRound items={PSYCH} make={(p, _i, seed) => makeMcq(`Which idea is this? ${p.d}`, p.t, PSYCH.map(x => x.t), seed)} n={8} xpSource="Psychology quiz" label="Psychology quiz" />}

      {mode === 'browse' && <>
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search biases, body cues, persuasion…" className="field mb-2" aria-label="Search psychology entries" />
        <div className="no-scrollbar mb-3 flex gap-1.5 overflow-x-auto">
          {cats.map(c => <button key={c} onClick={() => setCat(c)} className={cn('min-h-9 shrink-0 rounded-lg border px-3 text-[10.5px] font-bold', cat === c ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}>{c}</button>)}
        </div>
        <div className="space-y-1.5">
          {list.map(p => (
            <button key={p.t} onClick={() => setOpen(open === p.t ? null : p.t)} className="bento bento-tile w-full p-3 text-left">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] font-bold">{p.t}</span>
                <Chip tone={p.c === 'Bias' ? 'warn' : p.c === 'Effect' || p.c === 'Reading' ? 'info' : p.c === 'Persuasion' ? 'accent' : 'ok'}>{p.c}</Chip>
              </div>
              <p className={cn('mt-1 text-[11px] leading-relaxed text-[var(--muted)]', open !== p.t && 'line-clamp-1')}>{p.d}</p>
            </button>
          ))}
        </div>
        <p className="mt-3 text-[9.5px] leading-relaxed text-[var(--muted)]">Read behaviour to build clarity, patience &amp; empathy — never to manipulate.</p>
      </>}
    </ModuleShell>
  );
}