import { Delete, Eye, EyeOff, Fingerprint, HelpCircle, Lock, ShieldAlert, Unlock } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { sfx } from '@/lib/sfx';
import {
  getAppLock,
  getLockoutRemainingMs,
  unlockWithBiometric,
  verifyAppLockSecret,
  verifyRecoveryAnswer,
  type AppLockConfig,
} from '@/lib/appLock';
import { Btn } from '@/components/ui';
import { useBrand } from '@/lib/brand';
import { cn } from '@/utils/cn';

/** Interactive 3x3 pattern pad supporting pointer drag AND accessible node clicks. */
export function PatternPad({
  value,
  onChange,
  onComplete,
}: {
  value: string;
  onChange: (next: string) => void;
  onComplete?: (pattern: string) => void;
}) {
  const [drawing, setDrawing] = useState(false);
  const nodes = value ? value.split('-').map(Number) : [];
  const appendNode = (n: number) => {
    if (nodes.includes(n)) return;
    const next = [...nodes, n].join('-');
    onChange(next);
  };
  const finish = () => {
    if (!drawing) return;
    setDrawing(false);
    if (nodes.length >= 4 && onComplete) onComplete(nodes.join('-'));
  };
  const coords = (i: number) => ({ x: 25 + (i % 3) * 50, y: 25 + Math.floor(i / 3) * 50 });
  return (
    <div
      className="relative mx-auto w-[210px] select-none touch-none"
      onPointerUp={finish}
      onPointerCancel={finish}
      onPointerLeave={finish}
      onPointerMove={e => {
        if (!drawing) return;
        const el = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-pattern-node]') as HTMLElement | null;
        const nodeAttr = el?.dataset.patternNode;
        if (nodeAttr !== undefined) appendNode(Number(nodeAttr));
      }}
    >
      <svg viewBox="0 0 150 150" className="pointer-events-none absolute inset-0 h-full w-full">
        {nodes.length > 1 && (
          <polyline
            fill="none"
            stroke="var(--accent-2)"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={nodes.map(i => `${coords(i).x},${coords(i).y}`).join(' ')}
          />
        )}
      </svg>
      <div className="grid grid-cols-3 gap-4 p-3">
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map(n => {
          const idx = nodes.indexOf(n);
          const active = idx >= 0;
          return (
            <button
              key={n}
              type="button"
              data-pattern-node={n}
              aria-label={`Pattern dot ${n + 1}`}
              onPointerDown={() => { setDrawing(true); appendNode(n); }}
              onPointerEnter={() => { if (drawing) appendNode(n); }}
              className={cn(
                'relative z-10 grid h-12 w-12 place-items-center rounded-full border-2 text-[11px] font-bold transition',
                active
                  ? 'grad border-transparent text-white shadow-lg scale-105'
                  : 'border-white/20 bg-white/[.04] text-[var(--muted)]',
              )}
            >
              {active ? idx + 1 : '•'}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function AppLockGate({
  onUnlock,
  skipAutoBiometric = false,
}: {
  onUnlock: () => void;
  skipAutoBiometric?: boolean;
}) {
  const b = useBrand();
  const [cfg] = useState<AppLockConfig>(getAppLock);
  const [entry, setEntry] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [forgot, setForgot] = useState(false);
  const [answer, setAnswer] = useState('');
  const [lockSec, setLockSec] = useState(() => Math.ceil(getLockoutRemainingMs() / 1000));
  const bioAutoTriggeredRef = useRef(false);
  const keypadFeedback = cfg.lockKeypadSfx !== false;

  useEffect(() => {
    if (lockSec <= 0) return;
    const t = window.setInterval(() => {
      const rem = Math.ceil(getLockoutRemainingMs() / 1000);
      setLockSec(rem);
      if (rem <= 0) setErr(null);
    }, 500);
    return () => window.clearInterval(t);
  }, [lockSec]);

  const trySecret = async (val: string) => {
    if (busy || lockSec > 0) return;
    setErr(null);
    setBusy(true);
    try {
      const res = await verifyAppLockSecret(val);
      if (res.ok) {
        if (keypadFeedback) sfx('unlock', true);
        setEntry('');
        onUnlock();
      } else {
        if (keypadFeedback) sfx('error', true);
        if (res.lockedForSec) setLockSec(res.lockedForSec);
        setErr(res.error ?? 'Incorrect passcode.');
        if (cfg.kind === 'pin4' || cfg.kind === 'pin6') setEntry('');
      }
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if ((cfg.kind === 'pin4' && entry.length === 4) || (cfg.kind === 'pin6' && entry.length === 6)) {
      void trySecret(entry);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entry, cfg.kind]);

  const tryBio = async () => {
    if (busy || lockSec > 0) return;
    setErr(null);
    setBusy(true);
    try {
      const r = await unlockWithBiometric();
      if (r.ok) {
        if (keypadFeedback) sfx('unlock', true);
        onUnlock();
      } else setErr(r.error ?? 'Fingerprint prompt failed.');
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (
      !skipAutoBiometric
      && cfg.enabled
      && cfg.biometricEnabled
      && cfg.biometricFirst !== false
      && !forgot
      && lockSec <= 0
      && !bioAutoTriggeredRef.current
    ) {
      bioAutoTriggeredRef.current = true;
      void tryBio();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [skipAutoBiometric, cfg.enabled, cfg.biometricEnabled, cfg.biometricFirst, forgot, lockSec]);

  const tryRecovery = async () => {
    if (busy || lockSec > 0) return;
    setErr(null);
    setBusy(true);
    try {
      const res = await verifyRecoveryAnswer(answer);
      if (res.ok) {
        onUnlock();
      } else {
        if (res.lockedForSec) setLockSec(res.lockedForSec);
        setErr(res.error ?? 'That recovery answer does not match.');
      }
    } finally {
      setBusy(false);
    }
  };

  const pinLen = cfg.kind === 'pin4' ? 4 : 6;
  return (
    <div className="fixed inset-0 z-[120] flex flex-col items-center justify-center bg-[var(--bg)] px-5 py-6">
      <div className="bento-hero w-full max-w-[360px] p-5 text-center">
        <div className="grad mx-auto mb-3 grid h-12 w-12 place-items-center rounded-2xl text-white shadow-xl">
          <Lock size={21} />
        </div>
        <h1 className="text-[18px] font-bold">{b('NOVA is Locked')}</h1>
        <p className="mt-1 text-[10.5px] text-[var(--muted)]">
          {forgot
            ? 'Answer your single recovery question to unlock'
            : cfg.kind === 'pattern'
              ? 'Draw or tap your 3×3 unlock pattern'
              : cfg.kind === 'pin4'
                ? 'Enter your 4-digit PIN'
                : cfg.kind === 'pin6'
                  ? 'Enter your 6-digit PIN'
                  : 'Enter your mixed passcode'}
        </p>

        {lockSec > 0 && (
          <div className="mt-3 flex items-center justify-center gap-1.5 rounded-xl border border-[var(--bad)]/40 bg-[var(--bad)]/10 px-3 py-2 text-[11px] font-bold text-[var(--bad)]">
            <ShieldAlert size={14} /> Cooldown active · {lockSec}s remaining
          </div>
        )}

        {!forgot ? (
          <div className="mt-4">
            {(cfg.kind === 'pin4' || cfg.kind === 'pin6') && (
              <>
                <div className="mb-4 flex justify-center gap-2.5" aria-label="PIN progress">
                  {Array.from({ length: pinLen }).map((_, i) => (
                    <span key={i} className={cn('h-3.5 w-3.5 rounded-full border border-white/25 transition', i < entry.length ? 'grad border-transparent scale-110' : 'bg-white/[.05]')} />
                  ))}
                </div>
                <div className="mx-auto grid max-w-[230px] grid-cols-3 gap-2">
                  {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'Clear', '0', 'Del'].map(k => (
                    <button
                      key={k}
                      type="button"
                      disabled={busy || lockSec > 0}
                      onClick={() => {
                        if (keypadFeedback) sfx('tap', true);
                        setErr(null);
                        if (k === 'Clear') setEntry('');
                        else if (k === 'Del') setEntry(e => e.slice(0, -1));
                        else if (entry.length < pinLen) setEntry(e => e + k);
                      }}
                      className="bento bento-tile grid h-12 place-items-center text-[15px] font-bold disabled:opacity-45"
                    >
                      {k === 'Del' ? <Delete size={16} /> : k === 'Clear' ? <span className="text-[10px] text-[var(--muted)]">CLR</span> : k}
                    </button>
                  ))}
                </div>
              </>
            )}

            {cfg.kind === 'mixed' && (
              <form onSubmit={e => { e.preventDefault(); void trySecret(entry); }} className="space-y-2.5">
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={entry}
                    onChange={e => { setErr(null); setEntry(e.target.value); }}
                    placeholder="Enter mixed passcode…"
                    aria-label="Mixed passcode"
                    disabled={busy || lockSec > 0}
                    autoFocus
                    className="field pr-10 text-center"
                  />
                  <button type="button" onClick={() => setShowPass(s => !s)} aria-label="Toggle passcode visibility" className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--muted)]">
                    {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
                <Btn type="submit" variant="grad" className="w-full" disabled={busy || lockSec > 0}>
                  <Unlock size={14} /> {busy ? 'Verifying…' : b('Unlock NOVA')}
                </Btn>
              </form>
            )}

            {cfg.kind === 'pattern' && (
              <div>
                <PatternPad value={entry} onChange={v => { setErr(null); setEntry(v); }} onComplete={p => void trySecret(p)} />
                <div className="mt-2 flex gap-2">
                  <Btn small className="flex-1" onClick={() => setEntry('')}>Clear</Btn>
                  <Btn small variant="grad" className="flex-1" disabled={busy || lockSec > 0 || entry.split('-').filter(Boolean).length < 4} onClick={() => void trySecret(entry)}>
                    {busy ? 'Checking…' : 'Unlock'}
                  </Btn>
                </div>
              </div>
            )}

            {cfg.biometricEnabled && cfg.biometricCredId && (
              <Btn variant="soft" className="mt-3 w-full" disabled={busy || lockSec > 0} onClick={() => void tryBio()}>
                <Fingerprint size={15} /> Unlock with Fingerprint
              </Btn>
            )}
          </div>
        ) : (
          <form onSubmit={e => { e.preventDefault(); void tryRecovery(); }} className="mt-4 space-y-2.5 text-left">
            <div className="bento p-3">
              <p className="micro mb-1 text-[var(--accent-2)]">Security question</p>
              <p className="text-[12px] font-semibold">{cfg.question}</p>
            </div>
            <input
              value={answer}
              onChange={e => { setErr(null); setAnswer(e.target.value); }}
              placeholder="Your single answer…"
              aria-label="Recovery question answer"
              disabled={busy || lockSec > 0}
              autoFocus
              className="field"
            />
            <div className="flex gap-2">
              <Btn className="flex-1" onClick={() => { setForgot(false); setErr(null); }}>Back</Btn>
              <Btn type="submit" variant="grad" className="flex-1" disabled={busy || lockSec > 0}>
                {busy ? 'Verifying…' : 'Verify & Unlock'}
              </Btn>
            </div>
          </form>
        )}

        {err && <p className="mt-3 text-[11px] font-semibold text-[var(--bad)]">{err}</p>}

        {!forgot && (
          <button
            type="button"
            onClick={() => { setForgot(true); setErr(null); setAnswer(''); }}
            className="mt-4 inline-flex items-center gap-1 text-[10.5px] font-semibold text-[var(--accent-2)]"
          >
            <HelpCircle size={12} /> Forgot password? Answer single question
          </button>
        )}
        <p className="mt-3 text-[9px] leading-relaxed text-[var(--muted)]">
          Application access barrier (does not encrypt on-device storage; use the AES-256-GCM passphrase in Backup for storage-level protection).
        </p>
      </div>
    </div>
  );
}
