import { useState } from 'react';
import { Atom, BookOpen, Compass, Cpu, Languages, MoonStar, ShieldCheck, Sigma, Sparkles } from 'lucide-react';

/**
 * Rich, zero-network visual learning diagrams, Greek/IPA/Arabic/Urdu alphabet strips,
 * SVG circuit/calculus/logic/SQL schematics rendered across Study & Lab modules.
 */
export function SubjectVisualBoard({ subjectId }: { subjectId: string }) {
  if (subjectId === 'cs') {
    return (
      <div className="bento mb-3 space-y-2.5 p-3" dir="ltr">
        <div className="flex items-center gap-1.5">
          <Cpu size={14} className="text-[var(--accent-2)]" />
          <p className="micro text-[var(--accent-2)]">Visual Guide · Logic Gates, SQL Joins &amp; Stack/Queue</p>
        </div>
        <div className="grid grid-cols-3 gap-1.5 text-center">
          <div className="rounded-xl border border-white/10 bg-white/[.03] p-2">
            <svg viewBox="0 0 80 38" className="mx-auto h-8 w-16" aria-hidden="true">
              <path d="M8 10 H24 M8 28 H24 M24 6 H40 A13 13 0 0 1 40 32 H24 Z M53 19 H72" fill="none" stroke="var(--accent-2)" strokeWidth="2.4" strokeLinecap="round" />
            </svg>
            <p className="text-[9.5px] font-bold">AND (A·B)</p>
            <p className="text-[8px] text-[var(--muted)]">1 only if all 1</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[.03] p-2">
            <svg viewBox="0 0 80 38" className="mx-auto h-8 w-16" aria-hidden="true">
              <path d="M8 10 H26 M8 28 H26 M22 6 Q32 19 22 32 Q46 32 56 19 Q46 6 22 6 Z M56 19 H72" fill="none" stroke="var(--accent)" strokeWidth="2.4" strokeLinecap="round" />
            </svg>
            <p className="text-[9.5px] font-bold">OR (A+B)</p>
            <p className="text-[8px] text-[var(--muted)]">1 if any input 1</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[.03] p-2">
            <svg viewBox="0 0 80 38" className="mx-auto h-8 w-16" aria-hidden="true">
              <path d="M8 19 H24 M24 7 L48 19 L24 31 Z M54 19 H72" fill="none" stroke="var(--warn)" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" />
              <circle cx="51" cy="19" r="3" fill="none" stroke="var(--warn)" strokeWidth="2.2" />
            </svg>
            <p className="text-[9.5px] font-bold">NOT (Ā)</p>
            <p className="text-[8px] text-[var(--muted)]">Flips 0 ↔ 1</p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-1.5 text-center text-[8.5px]">
          <div className="rounded-xl border border-white/10 bg-white/[.02] p-2">
            <svg viewBox="0 0 60 32" className="mx-auto h-7 w-14" aria-hidden="true">
              <circle cx="23" cy="16" r="11" fill="none" stroke="var(--muted)" strokeWidth="1.5" />
              <circle cx="37" cy="16" r="11" fill="none" stroke="var(--muted)" strokeWidth="1.5" />
              <path d="M30 7.2 A11 11 0 0 1 30 24.8 A11 11 0 0 1 30 7.2 Z" fill="var(--accent-2)" opacity="0.7" />
            </svg>
            <p className="font-bold">INNER JOIN</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[.02] p-2">
            <svg viewBox="0 0 60 32" className="mx-auto h-7 w-14" aria-hidden="true">
              <circle cx="23" cy="16" r="11" fill="var(--accent)" opacity="0.65" stroke="var(--accent-2)" strokeWidth="1.5" />
              <circle cx="37" cy="16" r="11" fill="none" stroke="var(--muted)" strokeWidth="1.5" />
            </svg>
            <p className="font-bold">LEFT JOIN</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[.02] p-2">
            <svg viewBox="0 0 60 32" className="mx-auto h-7 w-14" aria-hidden="true">
              <rect x="6" y="7" width="14" height="18" rx="2" fill="none" stroke="var(--warn)" strokeWidth="1.5" />
              <line x1="6" y1="13" x2="20" y2="13" stroke="var(--warn)" strokeWidth="1.2" />
              <line x1="6" y1="19" x2="20" y2="19" stroke="var(--warn)" strokeWidth="1.2" />
              <path d="M28 11 H52 M28 21 H52 M48 8 L53 11 L48 14" fill="none" stroke="var(--ok)" strokeWidth="1.6" />
            </svg>
            <p className="font-bold">LIFO vs FIFO</p>
          </div>
        </div>
        <div className="flex items-center justify-between gap-1 rounded-lg bg-white/[.03] px-2.5 py-1.5 font-mono text-[9.5px]">
          <span className="text-[var(--muted)]">8-bit weights:</span>
          <span className="text-[var(--accent-2)]">128 · 64 · 32 · 16 · 8 · 4 · 2 · 1</span>
        </div>
      </div>
    );
  }

  if (subjectId === 'physics') {
    return (
      <div className="bento mb-3 space-y-2 p-3" dir="ltr">
        <div className="flex items-center gap-1.5">
          <Atom size={14} className="text-[var(--accent-2)]" />
          <p className="micro text-[var(--accent-2)]">Visual Guide · Wave / SHM Curve &amp; Greek Symbols · Circuits &amp; EM</p>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <svg viewBox="0 0 180 72" className="h-16 w-full rounded-xl border border-white/10 bg-white/[.02]" aria-label="Sine wave wavelength and amplitude diagram">
            <line x1="8" y1="38" x2="172" y2="38" stroke="var(--muted)" strokeOpacity="0.35" strokeDasharray="3 3" />
            <path d="M 10 38 Q 30 8, 50 38 T 90 38 T 130 38 T 170 38" fill="none" stroke="var(--accent-2)" strokeWidth="2.4" />
            <line x1="30" y1="38" x2="30" y2="23" stroke="var(--warn)" strokeWidth="1.8" />
            <text x="34" y="33" fill="var(--warn)" fontSize="8.5" fontWeight="bold">A</text>
            <line x1="30" y1="11" x2="110" y2="11" stroke="var(--accent)" strokeWidth="1.5" />
            <text x="64" y="9" fill="var(--ink)" fontSize="8.5" fontWeight="bold">λ</text>
          </svg>
          <svg viewBox="0 0 140 72" className="h-16 w-full rounded-xl border border-white/10 bg-white/[.02]" aria-label="Ohm law triangle and series resistor circuit">
            <polygon points="40,10 14,58 66,58" fill="none" stroke="var(--accent-2)" strokeWidth="2" strokeLinejoin="round" />
            <line x1="27" y1="34" x2="53" y2="34" stroke="var(--accent-2)" strokeWidth="1.4" />
            <line x1="40" y1="34" x2="40" y2="58" stroke="var(--accent-2)" strokeWidth="1.4" />
            <text x="36" y="29" fill="var(--warn)" fontSize="10" fontWeight="bold">V</text>
            <text x="27" y="51" fill="var(--ink)" fontSize="9.5" fontWeight="bold">I</text>
            <text x="47" y="51" fill="var(--ink)" fontSize="9.5" fontWeight="bold">R</text>
            <text x="76" y="24" fill="var(--ok)" fontSize="8.5" fontWeight="bold">Series: R₁+R₂</text>
            <text x="76" y="40" fill="var(--accent-2)" fontSize="8.5" fontWeight="bold">∥: 1/R₁+1/R₂</text>
            <text x="76" y="56" fill="var(--muted)" fontSize="8">P = VI = I²R</text>
          </svg>
        </div>
        <div className="overflow-hidden rounded-lg border border-white/10">
          <div className="h-2 w-full bg-gradient-to-r from-red-500 via-emerald-400 to-violet-500" />
          <div className="flex justify-between bg-white/[.03] px-2 py-1 text-[8px] font-semibold text-[var(--muted)]">
            <span>Radio · μWave · IR</span><span>Visible (700–400nm)</span><span>UV · X-ray · γ</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-1 text-[9.5px]">
          {[
            ['λ', 'wavelength'], ['ω', '2πf'], ['θ', 'angle'], ['Φ', 'flux'], ['μ', 'permeability'], ['ε₀', 'permittivity'], ['ρ', 'resistivity'], ['Δ', 'change'], ['Ω', 'ohm'],
          ].map(([g, label]) => (
            <span key={g} className="rounded-lg border border-white/10 bg-white/[.03] px-2 py-0.5">
              <b className="font-mono text-[var(--accent-2)]">{g}</b> <span className="text-[var(--muted)]">{label}</span>
            </span>
          ))}
        </div>
      </div>
    );
  }

  if (subjectId === 'math') {
    return (
      <div className="bento mb-3 space-y-2 p-3" dir="ltr">
        <div className="flex items-center gap-1.5">
          <Sigma size={14} className="text-[var(--accent-2)]" />
          <p className="micro text-[var(--accent-2)]">Visual Guide · Calculus, Conics &amp; ASTC Unit Circle</p>
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          <svg viewBox="0 0 120 74" className="h-16 w-full rounded-xl border border-white/10 bg-white/[.02]" aria-label="Derivative tangent and integral area illustration">
            <path d="M 18 60 Q 60 46, 102 14 L 102 60 Z" fill="color-mix(in srgb, var(--accent) 22%, transparent)" />
            <path d="M 12 62 Q 60 46, 106 12" fill="none" stroke="var(--accent-2)" strokeWidth="2.2" />
            <line x1="36" y1="58" x2="106" y2="18" stroke="var(--warn)" strokeWidth="1.6" strokeDasharray="3 2" />
            <text x="12" y="16" fill="var(--warn)" fontSize="8.5" fontWeight="bold">dy/dx</text>
            <text x="58" y="55" fill="var(--ink)" fontSize="8.5" fontWeight="bold">∫y dx</text>
          </svg>
          <svg viewBox="0 0 120 74" className="h-16 w-full rounded-xl border border-white/10 bg-white/[.02]" aria-label="ASTC trigonometry quadrant rule">
            <line x1="60" y1="8" x2="60" y2="66" stroke="var(--muted)" strokeOpacity="0.35" />
            <line x1="20" y1="37" x2="100" y2="37" stroke="var(--muted)" strokeOpacity="0.35" />
            <circle cx="60" cy="37" r="24" fill="none" stroke="var(--accent-2)" strokeWidth="1.6" />
            <text x="72" y="26" fill="var(--ok)" fontSize="9.5" fontWeight="bold">A</text>
            <text x="38" y="26" fill="var(--accent-2)" fontSize="9.5" fontWeight="bold">S</text>
            <text x="38" y="54" fill="var(--warn)" fontSize="9.5" fontWeight="bold">T</text>
            <text x="72" y="54" fill="var(--accent)" fontSize="9.5" fontWeight="bold">C</text>
          </svg>
          <svg viewBox="0 0 140 74" className="h-16 w-full rounded-xl border border-white/10 bg-white/[.02]" aria-label="Circle, ellipse and parabola eccentricity">
            <circle cx="28" cy="36" r="16" fill="none" stroke="var(--ok)" strokeWidth="2" />
            <text x="16" y="65" fill="var(--ok)" fontSize="8" fontWeight="bold">e=0</text>
            <ellipse cx="74" cy="36" rx="18" ry="11" fill="none" stroke="var(--accent-2)" strokeWidth="2" />
            <text x="56" y="65" fill="var(--accent-2)" fontSize="8" fontWeight="bold">0&lt;e&lt;1</text>
            <path d="M 106 16 Q 124 36, 106 56" fill="none" stroke="var(--warn)" strokeWidth="2" />
            <text x="108" y="65" fill="var(--warn)" fontSize="8" fontWeight="bold">e=1</text>
          </svg>
        </div>
        <div className="flex flex-wrap gap-1 font-mono text-[9.5px]">
          {['∫ Integral', '∑ Sum', '∂ Partial', '∞ Infinity', '∀ For all', '∃ Exists', '⊥ Perp', '∥ Parallel', 'sin²θ+cos²θ=1'].map(s => (
            <span key={s} className="rounded-md border border-white/10 bg-white/[.03] px-1.5 py-0.5 text-[var(--muted)]">{s}</span>
          ))}
        </div>
      </div>
    );
  }

  if (subjectId === 'english') {
    return (
      <div className="bento mb-3 space-y-2 p-3" dir="ltr">
        <div className="flex items-center gap-1.5">
          <Languages size={14} className="text-[var(--accent-2)]" />
          <p className="micro text-[var(--accent-2)]">Visual Guide · Tenses Timeline, Syntax &amp; IPA Phonetics</p>
        </div>
        <div className="grid grid-cols-3 gap-1.5 text-center text-[9.5px]">
          <div className="rounded-lg border border-white/10 bg-white/[.03] p-1.5">
            <p className="font-bold text-[var(--warn)]">◀ PAST</p>
            <p className="text-[8.5px] text-[var(--muted)]">V₂ · was/were · had+V₃</p>
          </div>
          <div className="rounded-lg border border-[var(--accent-2)]/40 bg-[color-mix(in_srgb,var(--accent-2)_10%,transparent)] p-1.5">
            <p className="font-bold text-[var(--accent-2)]">● PRESENT</p>
            <p className="text-[8.5px] text-[var(--muted)]">V₁(s) · is/are · has+V₃</p>
          </div>
          <div className="rounded-lg border border-white/10 bg-white/[.03] p-1.5">
            <p className="font-bold text-[var(--ok)]">FUTURE ▶</p>
            <p className="text-[8.5px] text-[var(--muted)]">will+V₁ · will have+V₃</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-1.5 text-[9.5px]">
          <div className="rounded-lg border border-white/10 bg-white/[.03] p-2">
            <p className="font-bold text-[var(--accent-2)]">Active → Passive Shift</p>
            <p className="text-[8.5px] text-[var(--muted)]">[S] + [V] + [O] ➔ [O] + [be + V₃] + by [S]</p>
          </div>
          <div className="rounded-lg border border-white/10 bg-white/[.03] p-2">
            <p className="font-bold text-[var(--ok)]">Direct → Indirect Speech</p>
            <p className="text-[8.5px] text-[var(--muted)]">is/am → was · will → would · today → that day</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-1 text-[9.5px]">
          {[
            ['/θ/', 'think'], ['/ð/', 'this'], ['/ʃ/', 'ship'], ['/tʃ/', 'chair'], ['/ŋ/', 'ring'], ['/ə/', 'about (schwa)'], ['；', 'semicolon'], ['—', 'em-dash'],
          ].map(([sym, ex]) => (
            <span key={sym} className="rounded-md border border-white/10 bg-white/[.03] px-1.5 py-0.5">
              <b className="font-mono text-[var(--accent-2)]">{sym}</b> <span className="text-[var(--muted)]">{ex}</span>
            </span>
          ))}
        </div>
      </div>
    );
  }

  if (subjectId === 'urdu') {
    return (
      <div className="bento mb-3 space-y-2 p-3" dir="rtl">
        <div className="flex items-center gap-1.5">
          <BookOpen size={14} className="text-[var(--accent-2)]" />
          <p className="text-[10.5px] font-bold text-[var(--accent-2)]">بصری رہنمائی · حروفِ تہجی، علاماتِ اوقاف و اصنافِ سخن</p>
        </div>
        <p className="rounded-xl border border-white/10 bg-white/[.03] p-2 text-center text-[13px] leading-loose tracking-wider">
          ا ب پ ت ٹ ث ج چ ح خ د ڈ ذ ر ڑ ز ژ س ش ص ض ط ظ ع غ ف ق ک گ ل م ن و ہ ء ی ے
        </p>
        <div className="grid grid-cols-3 gap-1.5 text-[9.5px]">
          <div className="rounded-lg bg-white/[.03] p-2">
            <b className="text-[var(--warn)]">، سکتہ · ؛ وقفہ · ۔ ختمہ</b>
            <p className="text-[8.5px] text-[var(--muted)]">مختصر، درمیانہ اور مکمل توقف</p>
          </div>
          <div className="rounded-lg bg-white/[.03] p-2">
            <b className="text-[var(--accent-2)]">تشبیہ ↔ استعارہ</b>
            <p className="text-[8.5px] text-[var(--muted)]">حرفِ تشبیہ بمقابلہ عین وہی شے</p>
          </div>
          <div className="rounded-lg bg-white/[.03] p-2">
            <b className="text-[var(--ok)]">غزل · نظم · قصیدہ</b>
            <p className="text-[8.5px] text-[var(--muted)]">مطلع، مقطع، ردیف اور قافیہ</p>
          </div>
        </div>
      </div>
    );
  }

  if (subjectId === 'tarjuma') {
    return (
      <div className="bento mb-3 space-y-2 p-3" dir="rtl">
        <div className="flex items-center gap-1.5">
          <MoonStar size={14} className="text-[var(--accent-2)]" />
          <p className="text-[10.5px] font-bold text-[var(--accent-2)]">بصری قرآنی رہنمائی · حرکات، مکی/مدنی و رموزِ اوقاف</p>
        </div>
        <div className="grid grid-cols-5 gap-1 text-center text-[10px]">
          {[
            ['ـَ', 'زبر (فتحہ)'],
            ['ـِ', 'زیر (کسرہ)'],
            ['ـُ', 'پیش (ضمہ)'],
            ['ـْ', 'جزم / سکون'],
            ['ـّ', 'تشدید'],
          ].map(([mark, label]) => (
            <div key={mark} className="rounded-lg border border-white/10 bg-white/[.03] p-1.5">
              <p className="text-[16px] font-bold text-[var(--accent-2)]">{mark}</p>
              <p className="text-[8.5px] text-[var(--muted)]">{label}</p>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-1.5 text-[9.5px]">
          <div className="rounded-lg border border-white/10 bg-white/[.03] p-2">
            <b className="text-[var(--accent-2)]">مکی سورتیں (86)</b>
            <p className="text-[8.5px] text-[var(--muted)]">توحید، رسالت، آخرت اور مختصر آیات</p>
          </div>
          <div className="rounded-lg border border-white/10 bg-white/[.03] p-2">
            <b className="text-[var(--ok)]">مدنی سورتیں (28)</b>
            <p className="text-[8.5px] text-[var(--muted)]">احکام، معاشرت، عبادات اور طویل آیات</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5 text-[9.5px]">
          <span className="rounded-md border border-[var(--ok)]/40 bg-[var(--ok)]/10 px-2 py-0.5"><b>م</b> وقفِ لازم (لازمی ٹھہریں)</span>
          <span className="rounded-md border border-white/10 bg-white/[.03] px-2 py-0.5"><b>ط / ج</b> وقفِ مطلق و جائز</span>
          <span className="rounded-md border border-[var(--bad)]/40 bg-[var(--bad)]/10 px-2 py-0.5"><b>لا</b> یہاں سانس نہ توڑیں</span>
          <span className="rounded-md border border-white/10 bg-white/[.03] px-2 py-0.5"><b>۩</b> سجدۂ تلاوت</span>
        </div>
      </div>
    );
  }

  // Pakistan Studies visual milestone, neighbours & Indus rivers strip
  return (
    <div className="bento mb-3 space-y-2 p-3" dir="ltr">
      <div className="flex items-center gap-1.5">
        <Compass size={14} className="text-[var(--accent-2)]" />
        <p className="micro text-[var(--accent-2)]">Visual Guide · Constitutional Timeline, Neighbours &amp; 5 Rivers</p>
      </div>
      <div className="grid grid-cols-5 gap-1 text-center text-[9px]">
        {[
          ['1940', '📜 Lahore', 'Resolution'],
          ['1947', '🌙 14 Aug', 'Independence'],
          ['1949', '⚖️ Obj.', 'Resolution'],
          ['1956/62', '🏛️ First/2nd', 'Constitutions'],
          ['1973', '📘 Federal', '14 Aug'],
        ].map(([yr, iconLabel, sub]) => (
          <div key={yr} className="rounded-lg border border-white/10 bg-white/[.03] p-1.5">
            <p className="font-bold text-[var(--accent-2)]">{yr}</p>
            <p className="text-[9.5px] font-semibold">{iconLabel}</p>
            <p className="text-[8px] text-[var(--muted)]">{sub}</p>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-1.5 text-[9px]">
        <div className="rounded-lg border border-white/10 bg-white/[.02] p-2">
          <p className="font-bold text-[var(--accent-2)]">4 Borders + Arabian Sea</p>
          <p className="text-[var(--muted)]">NE China (599 km) · E India (2,100 km) · NW Afghanistan (2,640 km) · W Iran (959 km) · S Coast</p>
        </div>
        <div className="rounded-lg border border-white/10 bg-white/[.02] p-2">
          <p className="font-bold text-[var(--ok)]">Indus Basin · 5 Tributaries</p>
          <p className="text-[var(--muted)]">Indus + Jhelum, Chenab, Ravi, Sutlej (Panjnad → Mithankot)</p>
        </div>
      </div>
    </div>
  );
}

/** Visual reference strip for PhysicsLab showing SI base triangle & vector components. */
export function PhysicsLabVisuals() {
  return (
    <div className="bento mb-3 p-3" dir="ltr">
      <div className="mb-1.5 flex items-center gap-1.5">
        <Atom size={14} className="text-[var(--accent-2)]" />
        <p className="micro text-[var(--accent-2)]">Visual Cheatsheet · Vectors, Waves &amp; Circuit Dividers</p>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <svg viewBox="0 0 150 68" className="h-16 w-full rounded-xl border border-white/10 bg-white/[.02]" aria-label="Force vector resolution Fx and Fy components">
          <line x1="20" y1="54" x2="128" y2="54" stroke="var(--muted)" strokeWidth="1.4" />
          <line x1="20" y1="54" x2="20" y2="10" stroke="var(--muted)" strokeWidth="1.4" />
          <line x1="20" y1="54" x2="108" y2="18" stroke="var(--accent-2)" strokeWidth="2.4" />
          <line x1="108" y1="18" x2="108" y2="54" stroke="var(--warn)" strokeWidth="1.4" strokeDasharray="3 2" />
          <text x="58" y="30" fill="var(--accent-2)" fontSize="9" fontWeight="bold">F</text>
          <text x="48" y="64" fill="var(--ink)" fontSize="8.5">Fx = F cosθ</text>
          <text x="112" y="40" fill="var(--warn)" fontSize="8.5">Fy = F sinθ</text>
        </svg>
        <svg viewBox="0 0 150 68" className="h-16 w-full rounded-xl border border-white/10 bg-white/[.02]" aria-label="Projectile parabola visual">
          <line x1="14" y1="56" x2="136" y2="56" stroke="var(--muted)" strokeWidth="1.4" />
          <path d="M 18 56 Q 76 6, 130 56" fill="none" stroke="var(--ok)" strokeWidth="2.2" />
          <line x1="74" y1="31" x2="74" y2="56" stroke="var(--warn)" strokeWidth="1.4" strokeDasharray="3 2" />
          <text x="78" y="45" fill="var(--warn)" fontSize="8.5" fontWeight="bold">H max</text>
          <text x="44" y="65" fill="var(--muted)" fontSize="8">Range R = u² sin2θ / g</text>
        </svg>
      </div>
    </div>
  );
}

/** Visual graph reference for MathLab & FormulaVault showing quadratics and trigonometric angles. */
export function MathLabVisuals() {
  return (
    <div className="bento mb-3 p-3" dir="ltr">
      <div className="mb-1.5 flex items-center gap-1.5">
        <Sigma size={14} className="text-[var(--accent-2)]" />
        <p className="micro text-[var(--accent-2)]">Visual Guide · Roots, Slope &amp; Exact Trig Angles</p>
      </div>
      <div className="grid grid-cols-2 gap-2 text-[9px]">
        <svg viewBox="0 0 150 64" className="h-14 w-full rounded-xl border border-white/10 bg-white/[.02]" aria-label="Quadratic discriminant parabola cases">
          <line x1="10" y1="44" x2="140" y2="44" stroke="var(--muted)" strokeOpacity="0.35" />
          <path d="M 18 14 Q 38 64, 58 14" fill="none" stroke="var(--ok)" strokeWidth="1.8" />
          <text x="20" y="58" fill="var(--ok)" fontSize="7.5">D&gt;0 (2 roots)</text>
          <path d="M 78 14 Q 104 62, 130 14" fill="none" stroke="var(--warn)" strokeWidth="1.8" transform="translate(0,-10)" />
          <text x="84" y="58" fill="var(--warn)" fontSize="7.5">D&lt;0 (complex)</text>
        </svg>
        <div className="flex flex-col justify-center rounded-xl border border-white/10 bg-white/[.02] px-2.5 py-1.5 font-mono text-[8.5px]">
          <p className="font-bold text-[var(--accent-2)]">Exact sin θ (√n / 2)</p>
          <p className="text-[var(--muted)]">0°:0 · 30°:½ · 45°:√2/2 · 60°:√3/2 · 90°:1</p>
        </div>
      </div>
    </div>
  );
}

/** Visual CIA Triad & Defense-in-Depth ring schematic for Cyber Hub. */
export function CyberVisualGuide() {
  return (
    <div className="bento mb-3 p-3" dir="ltr">
      <div className="mb-1.5 flex items-center gap-1.5">
        <ShieldCheck size={14} className="text-[var(--accent-2)]" />
        <p className="micro text-[var(--accent-2)]">Visual Model · CIA Triad &amp; Defense Layers</p>
      </div>
      <div className="grid grid-cols-2 gap-2 items-center">
        <svg viewBox="0 0 150 74" className="h-16 w-full rounded-xl border border-white/10 bg-white/[.02]" aria-label="CIA Triad diagram">
          <polygon points="75,12 24,60 126,60" fill="color-mix(in srgb, var(--accent) 14%, transparent)" stroke="var(--accent-2)" strokeWidth="2" strokeLinejoin="round" />
          <text x="48" y="10" fill="var(--accent-2)" fontSize="8.5" fontWeight="bold">Confidentiality</text>
          <text x="8" y="70" fill="var(--ok)" fontSize="8.5" fontWeight="bold">Integrity</text>
          <text x="88" y="70" fill="var(--warn)" fontSize="8.5" fontWeight="bold">Availability</text>
        </svg>
        <div className="space-y-1 text-[9px]">
          <p className="rounded bg-white/[.04] px-2 py-1"><b className="text-[var(--accent-2)]">Hash (SHA-256)</b>: 1-way integrity proof</p>
          <p className="rounded bg-white/[.04] px-2 py-1"><b className="text-[var(--ok)]">AES-GCM</b>: Encrypted confidentiality</p>
          <p className="rounded bg-white/[.04] px-2 py-1"><b className="text-[var(--warn)]">3-2-1 Backup</b>: Ransomware availability</p>
        </div>
      </div>
    </div>
  );
}

type HexRuleMode = 'reciprocal' | 'quotient' | 'product' | 'pythagorean';

const HEX_RULES: Record<HexRuleMode, { label: string; color: string; rule: string; examples: string[] }> = {
  reciprocal: {
    label: 'RECIPROCAL',
    color: '#F4C150',
    rule: 'Opposites across the center 1 multiply to 1',
    examples: ['sin θ · csc θ = 1', 'cos θ · sec θ = 1', 'tan θ · cot θ = 1'],
  },
  quotient: {
    label: 'QUOTIENT',
    color: '#60A5FA',
    rule: 'Moving along the rim: any node = next ÷ the one after',
    examples: ['tan θ = sin θ / cos θ', 'sin θ = cos θ / cot θ', 'cot θ = csc θ / sec θ'],
  },
  product: {
    label: 'PRODUCT',
    color: '#C084FC',
    rule: 'Any rim node = left neighbour × right neighbour',
    examples: ['sin θ = tan θ · cos θ', 'cos θ = sin θ · cot θ', 'sec θ = tan θ · csc θ'],
  },
  pythagorean: {
    label: 'PYTHAGOREAN',
    color: '#FB923C',
    rule: 'Downward triangles: top² + top² = bottom²',
    examples: ['sin²θ + cos²θ = 1', 'tan²θ + 1 = sec²θ', '1 + cot²θ = csc²θ'],
  },
};

const TRIANGLE_LAWS = [
  { id: 'ohm', title: 'Ohm’s Law', top: 'V', left: 'I', right: 'R', units: 'V (volts) = I (A) × R (Ω)' },
  { id: 'wave', title: 'Wave Speed', top: 'v', left: 'f', right: 'λ', units: 'v (m/s) = f (Hz) × λ (m)' },
  { id: 'cap', title: 'Capacitor Charge', top: 'Q', left: 'C', right: 'V', units: 'Q (C) = C (F) × V (V)' },
  { id: 'photon', title: 'Photon Energy', top: 'E', left: 'h', right: 'f', units: 'E (J) = h (J·s) × f (Hz)' },
  { id: 'power', title: 'Electric Power', top: 'P', left: 'I', right: 'V', units: 'P (W) = I (A) × V (V)' },
  { id: 'momentum', title: 'Linear Momentum', top: 'p', left: 'm', right: 'v', units: 'p (kg·m/s) = m (kg) × v (m/s)' },
  { id: 'motion', title: 'Uniform Speed', top: 's', left: 'v', right: 't', units: 's (m) = v (m/s) × t (s)' },
] as const;

/**
 * Interactive visual memory kit for Formula Vault & Subjects:
 * 1) The Magic Trig Hexagon (Reciprocal / Quotient / Product / Pythagorean)
 * 2) Physics Cover-Up Triangle solver (tap a symbol to hide and read relation)
 * 3) 2×2 Electrostatics & Gravity symmetry grid + Trig Left-Hand / Lens check
 */
export function FormulaMemoryVisuals() {
  const [deck, setDeck] = useState<'hexagon' | 'triangle' | 'grid'>('hexagon');
  const [hexRule, setHexRule] = useState<HexRuleMode>('pythagorean');
  const [triId, setTriId] = useState<string>('ohm');
  const [coverSlot, setCoverSlot] = useState<'top' | 'left' | 'right'>('top');

  const activeHex = HEX_RULES[hexRule];
  const activeTri = TRIANGLE_LAWS.find(t => t.id === triId) ?? TRIANGLE_LAWS[0];
  const coveredFormula =
    coverSlot === 'top'
      ? `${activeTri.top} = ${activeTri.left} × ${activeTri.right}`
      : coverSlot === 'left'
        ? `${activeTri.left} = ${activeTri.top} ÷ ${activeTri.right}`
        : `${activeTri.right} = ${activeTri.top} ÷ ${activeTri.left}`;

  return (
    <div className="space-y-2.5" dir="ltr">
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Visual formula technique selector">
        {([
          ['hexagon', 'Magic Hexagon (Trig)'],
          ['triangle', 'Cover-Up Triangles (Phy)'],
          ['grid', '2×2 Symmetry & Hand Trick'],
        ] as const).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setDeck(id)}
            className={`min-h-8 rounded-lg border px-2.5 text-[10px] font-bold transition ${deck === id ? 'grad border-transparent text-white' : 'border-white/10 bg-white/[.03] text-[var(--muted)]'}`}
          >
            {label}
          </button>
        ))}
      </div>

      {deck === 'hexagon' && (
        <div
          className="rounded-2xl border p-3.5 text-[#f8fafc]"
          style={{
            background: 'linear-gradient(160deg, #070814, #0d1229)',
            borderColor: 'color-mix(in srgb, #F4C150 45%, transparent)',
          }}
        >
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="font-serif text-[13px] font-bold tracking-wider text-[#F4C150]">THE MAGIC HEXAGON</p>
            <span className="rounded-full border border-white/15 bg-white/5 px-2 py-0.5 text-[9px] font-semibold text-white/80">1 picture · 4 paths</span>
          </div>

          <svg viewBox="0 0 260 198" className="mx-auto w-full max-w-[270px]" aria-label="The Magic Hexagon diagram connecting sin, cos, cot, csc, sec, tan around 1">
            {/* Three downward Pythagorean triangles (top² + top² = bottom²) */}
            <polygon
              points="76,42 184,42 130,98"
              fill={hexRule === 'pythagorean' ? '#FB923C33' : '#ffffff08'}
              stroke={hexRule === 'pythagorean' ? '#FB923C' : '#ffffff22'}
              strokeWidth={hexRule === 'pythagorean' ? '2' : '1'}
            />
            <polygon
              points="34,98 130,98 76,154"
              fill={hexRule === 'pythagorean' ? '#FB923C33' : '#ffffff08'}
              stroke={hexRule === 'pythagorean' ? '#FB923C' : '#ffffff22'}
              strokeWidth={hexRule === 'pythagorean' ? '2' : '1'}
            />
            <polygon
              points="130,98 226,98 184,154"
              fill={hexRule === 'pythagorean' ? '#FB923C33' : '#ffffff08'}
              stroke={hexRule === 'pythagorean' ? '#FB923C' : '#ffffff22'}
              strokeWidth={hexRule === 'pythagorean' ? '2' : '1'}
            />

            {/* Outer hexagon perimeter */}
            <polygon
              points="76,42 184,42 226,98 184,154 76,154 34,98"
              fill="none"
              stroke={hexRule === 'quotient' ? '#60A5FA' : hexRule === 'product' ? '#C084FC' : '#64748b88'}
              strokeWidth={hexRule === 'quotient' || hexRule === 'product' ? '2.4' : '1.4'}
            />

            {/* Opposite diagonals through center 1 */}
            <g
              stroke={hexRule === 'reciprocal' ? '#F4C150' : '#94a3b855'}
              strokeWidth={hexRule === 'reciprocal' ? '2.2' : '1.2'}
              strokeDasharray={hexRule === 'reciprocal' ? undefined : '4 3'}
            >
              <line x1="76" y1="42" x2="184" y2="154" />
              <line x1="184" y1="42" x2="76" y2="154" />
              <line x1="34" y1="98" x2="226" y2="98" />
            </g>

            {/* Neighbour × neighbour example arc (tan * cos = sin) */}
            {hexRule === 'product' && (
              <path d="M 34 98 Q 76 28 184 42" fill="none" stroke="#C084FC" strokeWidth="2.5" strokeDasharray="5 3" />
            )}
            {/* Clockwise directional arrow cue for Quotient */}
            {hexRule === 'quotient' && (
              <path d="M 96 27 H 164 L 158 22 M 164 27 L 158 32" fill="none" stroke="#60A5FA" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            )}

            {/* Central node 1 */}
            <circle cx="130" cy="98" r="16" fill="#0b1024" stroke="#F4C150" strokeWidth="2.2" />
            <text x="130" y="103" textAnchor="middle" fill="#F4C150" fontSize="13" fontWeight="bold">1</text>

            {/* Six outer trigonometric vertices */}
            {[
              { x: 76, y: 42, label: 'sin θ', color: '#4ADE80' },
              { x: 184, y: 42, label: 'cos θ', color: '#60A5FA' },
              { x: 34, y: 98, label: 'tan θ', color: '#FB923C' },
              { x: 226, y: 98, label: 'cot θ', color: '#2DD4BF' },
              { x: 76, y: 154, label: 'sec θ', color: '#A78BFA' },
              { x: 184, y: 154, label: 'csc θ', color: '#F472B6' },
            ].map(node => (
              <g key={node.label}>
                <circle cx={node.x} cy={node.y} r="20" fill="#070814" stroke={node.color} strokeWidth="2.4" />
                <text x={node.x} y={node.y + 4} textAnchor="middle" fill="#F8FAFC" fontSize="10.5" fontWeight="bold">{node.label}</text>
              </g>
            ))}
          </svg>

          <div className="mt-2 space-y-1.5">
            {(Object.keys(HEX_RULES) as HexRuleMode[]).map(modeKey => {
              const r = HEX_RULES[modeKey];
              const active = hexRule === modeKey;
              return (
                <button
                  key={modeKey}
                  type="button"
                  onClick={() => setHexRule(modeKey)}
                  className="flex w-full items-center justify-between gap-2 rounded-xl border px-2.5 py-2 text-left transition"
                  style={{
                    borderColor: active ? r.color : `${r.color}55`,
                    background: active ? `${r.color}1e` : 'rgba(255,255,255,0.03)',
                  }}
                >
                  <span className="font-serif text-[10px] font-bold tracking-wider" style={{ color: r.color }}>{r.label}</span>
                  <span className="text-[10px] text-white/90">{r.rule}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-2.5 rounded-xl border border-white/10 bg-white/[.04] p-2.5">
            <div className="flex flex-wrap gap-1.5">
              {activeHex.examples.map(ex => (
                <span key={ex} className="rounded-md border border-white/15 bg-black/30 px-2 py-0.5 font-mono text-[10px] font-semibold" style={{ color: activeHex.color }}>
                  {ex}
                </span>
              ))}
            </div>
            <p className="mt-1.5 text-[9px] leading-relaxed text-white/65">
              Notice right column holds all three <b>co-</b>functions (cos, cot, csc). Watch domain restrictions where denominators hit zero (or verify directly from unit circle x² + y² = 1).
            </p>
          </div>
        </div>
      )}

      {deck === 'triangle' && (
        <div className="bento space-y-2.5 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <p className="micro flex items-center gap-1 text-[var(--accent-2)]"><Sparkles size={11} /> Cover-Up Triangle Method</p>
            <span className="text-[9px] text-[var(--muted)]">Tap any symbol to hide</span>
          </div>
          <div className="no-scrollbar flex gap-1 overflow-x-auto pb-1">
            {TRIANGLE_LAWS.map(t => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTriId(t.id)}
                className={`shrink-0 rounded-md border px-2 py-1 text-[9.5px] font-bold ${triId === t.id ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]'}`}
              >
                {t.title}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 items-center gap-3">
            <svg viewBox="0 0 150 116" className="mx-auto h-28 w-36" aria-label={`${activeTri.title} formula triangle`}>
              <polygon points="75,8 14,106 136,106" fill="color-mix(in srgb, var(--accent) 12%, transparent)" stroke="var(--accent-2)" strokeWidth="2.2" strokeLinejoin="round" />
              <line x1="44" y1="58" x2="106" y2="58" stroke="var(--accent-2)" strokeWidth="1.6" />
              <line x1="75" y1="58" x2="75" y2="106" stroke="var(--accent-2)" strokeWidth="1.6" />
              <g onClick={() => setCoverSlot('top')} className="cursor-pointer">
                <circle cx="75" cy="37" r="14" fill={coverSlot === 'top' ? 'var(--accent)' : 'transparent'} />
                <text x="75" y="42" textAnchor="middle" fill={coverSlot === 'top' ? '#fff' : 'var(--ink)'} fontSize="14" fontWeight="bold">{activeTri.top}</text>
              </g>
              <g onClick={() => setCoverSlot('left')} className="cursor-pointer">
                <circle cx="49" cy="84" r="14" fill={coverSlot === 'left' ? 'var(--accent)' : 'transparent'} />
                <text x="49" y="89" textAnchor="middle" fill={coverSlot === 'left' ? '#fff' : 'var(--ink)'} fontSize="14" fontWeight="bold">{activeTri.left}</text>
              </g>
              <g onClick={() => setCoverSlot('right')} className="cursor-pointer">
                <circle cx="101" cy="84" r="14" fill={coverSlot === 'right' ? 'var(--accent)' : 'transparent'} />
                <text x="101" y="89" textAnchor="middle" fill={coverSlot === 'right' ? '#fff' : 'var(--ink)'} fontSize="14" fontWeight="bold">{activeTri.right}</text>
              </g>
            </svg>
            <div className="space-y-1.5">
              <p className="text-[11px] font-bold">{activeTri.title}</p>
              <p className="rounded-xl border border-[var(--accent)]/35 bg-[color-mix(in_srgb,var(--accent)_14%,transparent)] px-2.5 py-2 font-mono text-[13px] font-bold text-[var(--accent-2)]">
                {coveredFormula}
              </p>
              <p className="text-[9.5px] text-[var(--muted)]">{activeTri.units}</p>
            </div>
          </div>
          <p className="text-[9.5px] text-[var(--muted)]">Horizontal bar means <b>divide (÷)</b>; bottom side-by-side means <b>multiply (×)</b>. Zero rearranging errors under pressure.</p>
        </div>
      )}

      {deck === 'grid' && (
        <div className="bento space-y-2.5 p-3.5">
          <p className="micro text-[var(--accent-2)]">2×2 Field Symmetry (Electricity ↔ Gravity)</p>
          <div className="grid grid-cols-2 gap-1.5 text-[10px]">
            <div className="rounded-xl border border-white/10 bg-white/[.03] p-2">
              <p className="font-bold text-[var(--accent-2)]">Force (Vector, 1/r²)</p>
              <p className="mt-0.5 font-mono text-[10px]">F = kq₁q₂ / r²</p>
              <p className="font-mono text-[9.5px] text-[var(--muted)]">F_g = GMm / r²</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[.03] p-2">
              <p className="font-bold text-[var(--ok)]">Field (÷ test q or m)</p>
              <p className="mt-0.5 font-mono text-[10px]">E = kq / r²</p>
              <p className="font-mono text-[9.5px] text-[var(--muted)]">g = GM / r²</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[.03] p-2">
              <p className="font-bold text-[var(--warn)]">Energy (Scalar, × r)</p>
              <p className="mt-0.5 font-mono text-[10px]">U = kq₁q₂ / r</p>
              <p className="font-mono text-[9.5px] text-[var(--muted)]">U_g = −GMm / r</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[.03] p-2">
              <p className="font-bold text-[var(--accent-2)]">Potential (Scalar, ÷ q/m)</p>
              <p className="mt-0.5 font-mono text-[10px]">V = kq / r</p>
              <p className="font-mono text-[9.5px] text-[var(--muted)]">V_g = −GM / r</p>
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[.02] p-2.5 text-[10px]">
            <p className="font-bold text-[var(--accent-2)]">Left-Hand Trig Finger Rule (0° to 90°)</p>
            <p className="mt-0.5 text-[var(--muted)]">Fold angle finger → <b className="text-[var(--ink)]">sin θ = √(below)/2</b> · <b className="text-[var(--ink)]">cos θ = √(above)/2</b> · <b className="text-[var(--ink)]">tan θ = √(below/above)</b></p>
          </div>
        </div>
      )}
    </div>
  );
}
