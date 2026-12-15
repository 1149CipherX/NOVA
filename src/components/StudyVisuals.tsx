import { useState } from 'react';
import { Atom, BookOpen, Compass, Cpu, Languages, MoonStar, ShieldCheck, Sigma, Sparkles } from 'lucide-react';
import { getSettings } from '@/lib/storage';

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

const TARJUMA_MEMORY_NODES = [
  {
    id: 'maryam-taha',
    surahs: 'مریم (19) · طٰہٰ (20)',
    hook: 'بے بی یحییٰ و عیسیٰ → حضرت موسیٰؑ و کوہِ طور',
    theme: 'انبیاء کی دعا، صبر اور دعوت کا تسلسل',
    chain: 'زکریاؑ کی دعا → مریمؑ و عیسیٰؑ → ابراہیمؑ → طٰہٰ میں موسیٰؑ کو نبوت و عصا',
    tip: 'یادداشت گرہ: 19=رحمتِ مریمؑ، 20=طٰہٰ (ما أنزلنا عليك القرآن لتشقى — قرآن مشقت نہیں رحمت ہے)',
    tone: '#22d3ee',
  },
  {
    id: 'anbiya-hajj',
    surahs: 'الانبیاء (21) · الحج (22)',
    hook: 'پکارِ انبیاء (لا إله إلا أنت سبحانك) → لبیک اللهم لبیک',
    theme: 'سابقہ انبیاء کی نصرت اور حج کی عالمگیر پکار',
    chain: 'قیامت کی گھڑی → انبیاء کے امتحانات (نوحؑ، ابراہیمؑ، یونسؑ) → کعبہ و قربانی کا تقویٰ',
    tip: 'یادداشت گرہ: 21 میں سب انبیاء ایک امت، 22 میں سب حجاج ایک لباسِ احرام میں',
    tone: '#a78bfa',
  },
  {
    id: 'muminun-nur',
    surahs: 'المؤمنون (23) · النور (24) · الفرقان (25)',
    hook: 'کامیاب مومن کی صفات → گھر و معاشرے کا نور → حق و باطل کا فرق',
    theme: 'انفرادی اخلاق + سماجی عفت + فکری کسوٹی',
    chain: 'قد أفلح المؤمنون (7 صفات) → آیۃ النور و پردہ → عبادالرحمن کے 12 اوصاف',
    tip: 'یادداشت گرہ: 23 دل کی صفائی، 24 گھر و نظر کی پاکیزگی، 25 عمل و دعوت کا معیار',
    tone: '#34d399',
  },
  {
    id: 'shuara-naml-qasas',
    surahs: 'الشعراء (26) · النمل (27) · القصص (28)',
    hook: 'طٰسٓمٓ مثلث: انبیاء کے قصے ← ملکہ سبا و ہدہد ← موسیٰؑ کا مدین سفر',
    theme: 'تاریخی تسلسل (الطواسین تِکون)',
    chain: '26: 7 انبیاء کا دہرایا گیا پیغام → 27: سلیمانؑ، چیونٹی و ہدہد → 28: موسیٰؑ بچپن سے نبوت',
    tip: 'یادداشت گرہ: 26-27-28 قرآن میں "طواسین" کہلاتی ہیں؛ تینوں کا آغاز حروفِ مقطعات سے اور محور قصصِ انبیاء ہے',
    tone: '#f59e0b',
  },
  {
    id: 'ankabut-rum-luqman',
    surahs: 'العنکبوت (29) · الروم (30) · لقمان (31) · السجدہ (32)',
    hook: 'مکڑی کا جالا → رومی فتح کی پیش گوئی → حکیم باپ کی وصیتیں → سجدۂ تعظیم',
    theme: 'کفر کی کمزوری، تاریخ کی آیات اور حکمتِ تربیت',
    chain: 'الٓمٓ گروپ: فتنۂ ایمان (29) → بضع سنین غلبہ (30) → لقمانؑ کی 10 نصیحتیں (31) → عاجز سجدہ (32)',
    tip: 'یادداشت گرہ: 29 تا 32 چاروں سورتیں "الٓمٓ" سے شروع ہوتی ہیں (مکی تسلسل)',
    tone: '#fb7185',
  },
];

function TarjumaMemoryVisuals() {
  const [activeNode, setActiveNode] = useState(TARJUMA_MEMORY_NODES[0].id);
  const showGraphs = getSettings().experimental?.tarjumaMemoryGraphs !== false;
  const node = TARJUMA_MEMORY_NODES.find(n => n.id === activeNode) ?? TARJUMA_MEMORY_NODES[0];

  return (
    <div className="bento mb-3 space-y-2.5 p-3" dir="rtl">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <MoonStar size={14} className="text-[var(--accent-2)]" />
          <p className="text-[10.5px] font-bold text-[var(--accent-2)]">بصری قرآنی رہنمائی · سورتوں کے یادداشت گراف و رموزِ اوقاف</p>
        </div>
      </div>

      {showGraphs && (
        <div className="rounded-xl border border-white/10 bg-white/[.02] p-2.5">
          <p className="mb-1.5 text-[9.5px] font-semibold text-[var(--muted)]">HSSC-II سورتوں کا ذہنی نقشہ (یادداشت چین — کسی نوڈ پر ٹیپ کریں)</p>
          <div dir="ltr">
          <svg viewBox="0 0 360 112" className="w-full" role="img" aria-label="Tarjuma-tul-Quran HSSC-II Surah Memory Map">
            <rect x="115" y="6" width="130" height="24" rx="8" fill="rgba(139,92,246,0.22)" stroke="#a78bfa" strokeWidth="1" />
            <text x="180" y="21" textAnchor="middle" fill="#e8ebf4" fontSize="9.5" fontWeight="700">HSSC-II Surahs (19 → 32)</text>
            {[
              { x: 36, lbl: '19–20', id: 'maryam-taha', c: '#22d3ee' },
              { x: 108, lbl: '21–22', id: 'anbiya-hajj', c: '#a78bfa' },
              { x: 180, lbl: '23–25', id: 'muminun-nur', c: '#34d399' },
              { x: 252, lbl: '26–28', id: 'shuara-naml-qasas', c: '#f59e0b' },
              { x: 324, lbl: '29–32', id: 'ankabut-rum-luqman', c: '#fb7185' },
            ].map(branch => {
              const sel = branch.id === node.id;
              return (
                <g key={branch.id} onClick={() => setActiveNode(branch.id)} style={{ cursor: 'pointer' }}>
                  <path d={`M 180 30 Q ${(180 + branch.x) / 2} 44 ${branch.x} 58`} fill="none" stroke={sel ? branch.c : 'rgba(255,255,255,0.22)'} strokeWidth={sel ? '2' : '1.1'} />
                  <rect x={branch.x - 28} y="58" width="56" height="24" rx="7" fill={sel ? branch.c : 'rgba(255,255,255,0.05)'} fillOpacity={sel ? 0.25 : 1} stroke={branch.c} strokeWidth={sel ? 1.8 : 0.9} />
                  <text x={branch.x} y="73" textAnchor="middle" fill={sel ? '#ffffff' : '#cbd5e1'} fontSize="9" fontWeight="700">{branch.lbl}</text>
                  <circle cx={branch.x} cy="96" r={sel ? 5 : 3.5} fill={branch.c} opacity={sel ? 1 : 0.45} />
                </g>
              );
            })}
            <line x1="36" y1="96" x2="324" y2="96" stroke="rgba(255,255,255,0.16)" strokeWidth="1" strokeDasharray="3 3" />
          </svg>
          </div>
          <div className="mt-1.5 rounded-lg border bg-white/[.03] p-2.5" style={{ borderColor: node.tone }}>
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-bold" style={{ color: node.tone }}>{node.surahs}</p>
              <span className="rounded bg-white/[.06] px-1.5 py-0.5 text-[8.5px] text-[var(--muted)]">{node.theme}</span>
            </div>
            <p className="mt-1 text-[10px] font-semibold">ربط: {node.hook}</p>
            <p className="mt-0.5 text-[9.5px] text-[var(--muted)]">تسلسل: {node.chain}</p>
            <p className="mt-1 rounded bg-white/[.04] px-2 py-1 text-[9.5px] text-[var(--ok)]">{node.tip}</p>
          </div>
        </div>
      )}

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
      <div className="rounded-lg border border-white/10 bg-white/[.03] p-2">
        <div className="mb-1 flex items-center justify-between text-[9px]">
          <b className="text-[var(--accent-2)]">مکی سورتیں: 86 (75.4%)</b>
          <b className="text-[var(--ok)]">مدنی سورتیں: 28 (24.6%)</b>
        </div>
        <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-white/10" dir="ltr">
          <div className="bg-[var(--accent)]" style={{ width: '75.4%' }} />
          <div className="bg-[var(--ok)]" style={{ width: '24.6%' }} />
        </div>
        <p className="mt-1 text-[8.5px] text-[var(--muted)]">کل 114 سورتیں: مکی میں عقائد و انبیاء (مختصر آیات) · مدنی میں احکام و معاملات (طویل آیات)</p>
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

  if (subjectId === 'tarjuma') {
    return <TarjumaMemoryVisuals />;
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

/* ============================================================================
 * TRIGONOMETRIC DERIVATIVES — Class-12 visual memory infographic
 * Real plots of y = sin x & y′ = cos x (or y = cos x & y′ = −sin x) on
 * Cartesian axes with π/2 gridlines, a live tangent-slope probe, the 4-step
 * derivative cycle, all six derivative rules and a quick memory guide.
 * ========================================================================== */
const TRIG_TAU = Math.PI * 2;
const TRIG_POS = '#34d399';
const TRIG_NEG = '#fb7185';
const TRIG_F = '#a78bfa';
const TRIG_DF = '#22d3ee';

const TRIG_RULES: { fn: string; deriv: string; positive: boolean; note: string }[] = [
  { fn: 'sin x', deriv: 'cos x', positive: true, note: 'Not a “co-” function → positive. Step 1 of the 4-cycle.' },
  { fn: 'cos x', deriv: '−sin x', positive: false, note: '“co-” function → minus sign. Step 2 of the 4-cycle.' },
  { fn: 'tan x', deriv: 'sec² x', positive: true, note: 'Positive, and the partner gets squared.' },
  { fn: 'cot x', deriv: '−csc² x', positive: false, note: 'Negative, and the partner gets squared.' },
  { fn: 'sec x', deriv: 'sec x · tan x', positive: true, note: 'Positive; keeps itself × the other function.' },
  { fn: 'csc x', deriv: '−csc x · cot x', positive: false, note: 'Negative; keeps itself × the other function.' },
];

const TRIG_CYCLE = [
  { label: 'sin x', color: TRIG_POS, pair: 'sin' as const },
  { label: 'cos x', color: TRIG_DF, pair: 'cos' as const },
  { label: '−sin x', color: TRIG_NEG, pair: 'sin' as const },
  { label: '−cos x', color: '#fbbf24', pair: 'cos' as const },
];

export function TrigDerivativeVisual() {
  const exp = getSettings().experimental ?? {};
  const signColors = exp.formulaSignColors !== false;
  const allowZoom = exp.studyVisualZoom !== false;
  const [pair, setPair] = useState<'sin' | 'cos'>('sin');
  const [theta, setTheta] = useState(Math.PI / 3);
  const [focusFn, setFocusFn] = useState<string | null>('sin x');
  const [zoom, setZoom] = useState(false);

  const isSin = pair === 'sin';
  const f = (x: number) => (isSin ? Math.sin(x) : Math.cos(x));
  const df = (x: number) => (isSin ? Math.cos(x) : -Math.sin(x));
  const fLabel = isSin ? 'y = sin x' : 'y = cos x';
  const dfLabel = isSin ? 'y′ = cos x' : 'y′ = −sin x';

  // SVG plot geometry (viewBox 320 × 200)
  const W = 320, H = 200, L = 34, R = 12, T = 16, B = 32;
  const PW = W - L - R;
  const PH = H - T - B;
  const Y_MIN = -1.5, Y_MAX = 1.5;
  const X = (x: number) => L + (x / TRIG_TAU) * PW;
  const Y = (y: number) => T + ((Y_MAX - y) / (Y_MAX - Y_MIN)) * PH;
  const buildPath = (fn: (x: number) => number) => {
    let d = '';
    for (let i = 0; i <= 120; i++) {
      const x = (i / 120) * TRIG_TAU;
      d += `${i === 0 ? 'M' : 'L'}${X(x).toFixed(2)},${Y(fn(x)).toFixed(2)} `;
    }
    return d.trim();
  };
  const primaryPath = buildPath(f);
  const derivPath = buildPath(df);

  // Where the derivative is positive (function rising) vs negative (falling)
  const bands = isSin
    ? [
        { a: 0, b: Math.PI / 2, sign: 1 },
        { a: Math.PI / 2, b: (3 * Math.PI) / 2, sign: -1 },
        { a: (3 * Math.PI) / 2, b: TRIG_TAU, sign: 1 },
      ]
    : [
        { a: 0, b: Math.PI, sign: -1 },
        { a: Math.PI, b: TRIG_TAU, sign: 1 },
      ];

  const xTicks: { x: number; label: string }[] = [
    { x: 0, label: '0' },
    { x: Math.PI / 2, label: 'π/2' },
    { x: Math.PI, label: 'π' },
    { x: (3 * Math.PI) / 2, label: '3π/2' },
    { x: TRIG_TAU, label: '2π' },
  ];
  const keyPts = isSin
    ? [
        { x: 0, y: 0 }, { x: Math.PI / 2, y: 1 }, { x: Math.PI, y: 0 },
        { x: (3 * Math.PI) / 2, y: -1 }, { x: TRIG_TAU, y: 0 },
      ]
    : [
        { x: 0, y: 1 }, { x: Math.PI / 2, y: 0 }, { x: Math.PI, y: -1 },
        { x: (3 * Math.PI) / 2, y: 0 }, { x: TRIG_TAU, y: 1 },
      ];

  // Tangent line at θ — slope is exactly the derivative value f′(θ)
  const slope = df(theta);
  const px = X(theta);
  const py = Y(f(theta));
  const pixSlope = (-slope * (PH / (Y_MAX - Y_MIN))) / (PW / TRIG_TAU);
  const seg = 26;
  const xA = Math.max(L, px - seg);
  const xB = Math.min(L + PW, px + seg);
  const tangent = { x1: xA, y1: py + pixSlope * (xA - px), x2: xB, y2: py + pixSlope * (xB - px) };

  const fmt = (n: number) => {
    const v = Math.abs(n) < 0.005 ? 0 : n;
    return (v < 0 ? '−' : '') + Math.abs(v).toFixed(2);
  };
  const deg = Math.round((theta * 180) / Math.PI);
  const fVal = f(theta);
  const dVal = df(theta);
  const rising = dVal > 0.005;
  const falling = dVal < -0.005;
  const slopeColor = !signColors ? '#e2e8f0' : rising ? TRIG_POS : falling ? TRIG_NEG : '#e2e8f0';
  const signName = rising ? 'positive → f is rising' : falling ? 'negative → f is falling' : 'zero → turning point';
  const focusRule = TRIG_RULES.find(r => r.fn === (isSin ? 'sin x' : 'cos x'));

  const cycleNode = (sel: 'sin' | 'cos') => {
    setPair(sel);
    setFocusFn(sel === 'sin' ? 'sin x' : 'cos x');
  };

  return (
    <div className={zoom ? 'fixed inset-0 z-[80] overflow-y-auto bg-[#05060d]/95 p-3 sm:p-5' : ''}>
      <div
        dir="ltr"
        className={`relative overflow-hidden rounded-2xl border p-3.5 text-[#f8fafc] shadow-xl ${zoom ? 'mx-auto max-w-[620px]' : ''}`}
        style={{ background: 'linear-gradient(160deg, #070814, #0c1228)', borderColor: 'color-mix(in srgb, #22d3ee 42%, transparent)' }}
      >
        <div className="mb-2 flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[8.5px] font-bold uppercase tracking-[0.22em] text-[#22d3ee]">FSc / Class 12 · Calculus · Memory Trick</p>
            <p className="mt-0.5 font-serif text-[14px] font-bold tracking-wide text-[#fbbf24]">TRIGONOMETRIC DERIVATIVES</p>
          </div>
          {allowZoom && (
            <button
              type="button"
              onClick={() => setZoom(z => !z)}
              className="shrink-0 rounded-lg border border-white/20 bg-white/[.06] px-2 py-1 text-[9px] font-bold text-white/85"
              aria-pressed={zoom}
            >
              {zoom ? 'Fit to card' : 'Enlarge'}
            </button>
          )}
        </div>

        {/* 1) Real Cartesian graph of f and f′ */}
        <div className="rounded-xl border border-white/10 bg-black/30 p-2">
          <div className="mb-1 flex flex-wrap items-center justify-between gap-1">
            <div className="flex flex-wrap gap-1">
              {(['sin', 'cos'] as const).map(p => (
                <button
                  key={p}
                  type="button"
                  onClick={() => { setPair(p); setFocusFn(`${p} x`); }}
                  className={`rounded-full border px-2.5 py-1 text-[9.5px] font-bold transition ${pair === p ? 'border-transparent text-[#06101f]' : 'border-white/15 text-white/70'}`}
                  style={pair === p ? { background: 'linear-gradient(135deg, #a78bfa, #22d3ee)' } : undefined}
                >
                  {p === 'sin' ? 'sin x → cos x' : 'cos x → −sin x'}
                </button>
              ))}
            </div>
            <span className="text-[8.5px] font-semibold text-white/55">x ∈ [0, 2π], y ∈ [−1.5, 1.5]</span>
          </div>

          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="mx-auto w-full"
            style={{ maxWidth: zoom ? 560 : 380 }}
            role="img"
            aria-label={`Cartesian graph of ${fLabel} with its derivative ${dfLabel}; green bands show where the derivative is positive and red bands where it is negative`}
          >
            {/* Sign bands: derivative > 0 (rising) / < 0 (falling) */}
            {signColors && bands.map((b, i) => (
              <rect
                key={i}
                x={X(b.a)}
                y={T}
                width={X(b.b) - X(b.a)}
                height={PH}
                fill={b.sign > 0 ? TRIG_POS : TRIG_NEG}
                opacity={0.11}
              />
            ))}

            {/* Gridlines */}
            {[Y_MAX, 1, 0, -1, Y_MIN].map(y => (
              <line key={y} x1={L} x2={L + PW} y1={Y(y)} y2={Y(y)} stroke={y === 0 ? '#94a3b8' : '#334155'} strokeWidth={y === 0 ? 1.2 : 0.7} />
            ))}
            {xTicks.slice(1, -1).map(t => (
              <line key={t.label} x1={X(t.x)} x2={X(t.x)} y1={T} y2={T + PH} stroke="#334155" strokeWidth={0.7} strokeDasharray="3 3" />
            ))}
            {/* Axes */}
            <line x1={L} x2={L} y1={T} y2={T + PH} stroke="#94a3b8" strokeWidth={1.2} />
            <line x1={L + PW} x2={L + PW} y1={T} y2={T + PH} stroke="#334155" strokeWidth={0.7} strokeDasharray="3 3" />

            {/* y-axis labels */}
            {[-1, 0, 1].map(y => (
              <text key={y} x={L - 5} y={Y(y) + 3} textAnchor="end" fontSize="8" fill="#cbd5e1">{y === 0 ? '0' : y < 0 ? '−1' : '1'}</text>
            ))}
            {/* x-axis π labels */}
            {xTicks.map(t => (
              <text key={t.label} x={X(t.x)} y={H - 12} textAnchor={t.x === 0 ? 'start' : t.x === TRIG_TAU ? 'end' : 'middle'} fontSize="8.5" fontWeight="600" fill="#e2e8f0">{t.label}</text>
            ))}
            <text x={L + PW} y={T + PH + 14} textAnchor="end" fontSize="7.5" fill="#94a3b8" opacity="0">x</text>

            {/* Sign markers inside bands */}
            {signColors && bands.map((b, i) => (
              <text
                key={`s${i}`}
                x={X((b.a + b.b) / 2)}
                y={b.sign > 0 ? T + 12 : T + PH - 6}
                textAnchor="middle"
                fontSize="10"
                fontWeight="800"
                fill={b.sign > 0 ? TRIG_POS : TRIG_NEG}
              >
                {b.sign > 0 ? '+ slope' : '− slope'}
              </text>
            ))}

            {/* Curves */}
            <path d={derivPath} fill="none" stroke={TRIG_DF} strokeWidth="2.2" strokeDasharray="6 4" strokeLinecap="round" />
            <path d={primaryPath} fill="none" stroke={TRIG_F} strokeWidth="2.8" strokeLinecap="round" />

            {/* Key exact points on f */}
            {keyPts.map((p, i) => (
              <circle key={i} cx={X(p.x)} cy={Y(p.y)} r="2.6" fill="#0b1024" stroke={TRIG_F} strokeWidth="1.6" />
            ))}

            {/* Tangent at θ */}
            <line
              x1={tangent.x1}
              y1={Math.max(T, Math.min(T + PH, tangent.y1))}
              x2={tangent.x2}
              y2={Math.max(T, Math.min(T + PH, tangent.y2))}
              stroke={slopeColor}
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <circle cx={px} cy={py} r="4.6" fill="#0b1024" stroke={slopeColor} strokeWidth="2.4" />
          </svg>

          {/* Legend */}
          <div className="mt-1 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[8.5px] text-white/70">
            <span className="inline-flex items-center gap-1"><span className="inline-block h-[3px] w-4 rounded" style={{ background: TRIG_F }} /> {fLabel}</span>
            <span className="inline-flex items-center gap-1"><span className="inline-block h-0 w-4 border-t-2 border-dashed" style={{ borderColor: TRIG_DF }} /> {dfLabel} (derivative)</span>
            {signColors && <span className="inline-flex items-center gap-1"><span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: TRIG_POS, opacity: 0.6 }} /> f′ &gt; 0 rising</span>}
            {signColors && <span className="inline-flex items-center gap-1"><span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: TRIG_NEG, opacity: 0.6 }} /> f′ &lt; 0 falling</span>}
          </div>

          {/* Live slope probe */}
          <div className="mt-2 rounded-lg border border-white/10 bg-white/[.04] px-2.5 py-2">
            <div className="flex flex-wrap items-center justify-between gap-1 text-[9.5px]">
              <span className="font-bold text-white/85">Probe θ = {deg}° ({fmt(theta / Math.PI)}π)</span>
              <span className="font-mono font-bold" style={{ color: slopeColor }}>
                slope {dfLabel.split('=')[1].trim()} = {fmt(dVal)} <span className="font-sans font-semibold">({signName})</span>
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={TRIG_TAU}
              step={0.01}
              value={theta}
              onChange={e => setTheta(Number(e.target.value))}
              aria-label="Probe angle theta on the trig derivative graph"
              className="mt-1.5 w-full"
              style={{ accentColor: slopeColor }}
            />
            <p className="mt-0.5 font-mono text-[9px] text-white/60">
              {isSin ? `sin ${deg}° = ${fmt(fVal)}` : `cos ${deg}° = ${fmt(fVal)}`} · {isSin ? `cos ${deg}° = ${fmt(dVal)}` : `−sin ${deg}° = ${fmt(dVal)}`} · tangent slope at θ equals the derivative value
            </p>
          </div>
        </div>

        {/* 2) Four-step derivative cycle */}
        <div className="mt-2.5 rounded-xl border border-white/10 bg-black/25 p-2.5">
          <p className="mb-1 text-[9.5px] font-bold uppercase tracking-[0.16em] text-white/70">The 4-step derivative cycle</p>
          <svg viewBox="0 0 320 104" className="mx-auto w-full" style={{ maxWidth: zoom ? 560 : 380 }} role="img" aria-label="Derivative cycle: sin x differentiates to cos x, to negative sin x, to negative cos x, and back to sin x">
            <defs>
              <marker id="nova-trig-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 9 5 L 0 9 z" fill="#94a3b8" />
              </marker>
            </defs>
            {[0, 1, 2].map(i => {
              const cx = 42 + i * 78;
              // The arrow's label is the derivative of the node it leaves:
              // sin→cos (+cos), cos→−sin (−sin), −sin→−cos (−cos).
              const label = i === 0 ? '+ cos' : i === 1 ? '− sin' : '− cos';
              return (
                <g key={i}>
                  <line x1={cx + 24} y1="40" x2={cx + 51} y2="40" stroke="#94a3b8" strokeWidth="1.8" markerEnd="url(#nova-trig-arrow)" />
                  <text x={cx + 38} y="31" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#cbd5e1">d/dx</text>
                  <text x={cx + 38} y="52" textAnchor="middle" fontSize="8" fill={label.startsWith('−') ? TRIG_NEG : '#94a3b8'}>{label}</text>
                </g>
              );
            })}
            {/* Return arrow: 4 derivatives bring −cos back to sin */}
            <path d="M 276 64 C 276 96, 42 96, 42 68" fill="none" stroke="#64748b" strokeWidth="1.6" strokeDasharray="5 4" markerEnd="url(#nova-trig-arrow)" />
            <text x="159" y="93" textAnchor="middle" fontSize="8" fontWeight="600" fill="#94a3b8">4th step: −cos → +sin · 4 derivatives return to sin x</text>
            {TRIG_CYCLE.map((n, i) => {
              const cx = 42 + i * 78;
              const active = (n.pair === pair) && ((i < 2) === (focusFn === `${n.pair} x`));
              return (
                <g
                  key={n.label}
                  onClick={() => cycleNode(n.pair)}
                  onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cycleNode(n.pair); } }}
                  tabIndex={0}
                  className="cursor-pointer focus:outline-none"
                  role="button"
                  aria-label={`Plot the ${n.pair} x derivative chain (stage ${i + 1}: ${n.label})`}
                >
                  <circle cx={cx} cy="40" r="21" fill="#0b1024" stroke={n.color} strokeWidth={active ? 3.2 : 2.2} />
                  <text x={cx} y="44" textAnchor="middle" fontSize="10" fontWeight="800" fill="#f8fafc">{n.label}</text>
                </g>
              );
            })}
          </svg>
          <p className="mt-0.5 text-center text-[9px] leading-relaxed text-white/60">
            Tap a node to plot it. Signs flip every two steps: <b className="text-white/85">sin → cos → −sin → −cos → sin</b>.
          </p>
        </div>

        {/* 3) All six derivative rules */}
        <div className="mt-2.5">
          <p className="mb-1.5 text-[9.5px] font-bold uppercase tracking-[0.16em] text-white/70">All six derivative rules</p>
          <div className="grid gap-1.5 sm:grid-cols-2">
            {TRIG_RULES.map(r => {
              const posColor = signColors ? TRIG_POS : '#e2e8f0';
              const negColor = signColors ? TRIG_NEG : '#e2e8f0';
              const col = r.positive ? posColor : negColor;
              const focused = focusFn === r.fn;
              return (
                <button
                  key={r.fn}
                  type="button"
                  onClick={() => {
                    setFocusFn(r.fn);
                    if (r.fn === 'sin x') setPair('sin');
                    if (r.fn === 'cos x') setPair('cos');
                  }}
                  className="flex items-start gap-2 rounded-lg border px-2 py-1.5 text-left transition"
                  style={{ borderColor: focused ? col : 'rgba(255,255,255,0.1)', background: focused ? `${col}1c` : 'rgba(255,255,255,0.03)' }}
                >
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md text-[11px] font-black" style={{ background: `${col}26`, color: col }}>
                    {r.positive ? '+' : '−'}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-mono text-[10.5px] font-bold leading-snug" style={{ color: signColors ? col : '#f8fafc' }}>
                      d/dx ({r.fn}) = {r.deriv}
                    </span>
                    <span className="mt-0.5 block text-[8.5px] leading-snug text-white/60">{r.note}</span>
                  </span>
                </button>
              );
            })}
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[8.5px] text-white/65">
            {signColors ? (
              <>
                <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full" style={{ background: TRIG_POS }} /> Positive derivative: sin, tan, sec</span>
                <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full" style={{ background: TRIG_NEG }} /> Negative derivative: cos, cot, csc</span>
              </>
            ) : (
              <span>Sign colours are off in Experimental Lab — signs shown as + / −.</span>
            )}
          </div>
        </div>

        {/* 4) Quick memory guide */}
        <div className="mt-2.5 rounded-xl border border-[#fbbf24]/30 bg-[#fbbf24]/[.07] p-2.5">
          <p className="mb-1.5 text-[9.5px] font-bold uppercase tracking-[0.16em] text-[#fbbf24]">Quick memory guide</p>
          <ol className="list-decimal space-y-1 pl-4 text-[9.5px] leading-relaxed text-white/85">
            <li><b>“co-” means minus:</b> the three co-functions <b>cos, cot, csc</b> all differentiate to a <b>negative</b> result; <b>sin, tan, sec</b> stay positive.</li>
            <li><b>Cycle of four:</b> differentiate <b>sin x</b> repeatedly → cos x → −sin x → −cos x → sin x. Tap the nodes above to see each stage.</li>
            <li><b>Squares vs products:</b> tan / cot jump to the squared partner (<b>sec² x</b>, <b>csc² x</b>); sec / csc keep themselves times the partner (<b>sec x tan x</b>, <b>−csc x cot x</b>).</li>
            <li><b>Slope reading:</b> where the cyan derivative curve is above the x-axis (green band) the purple curve climbs; where it is below (rose band) the curve falls. A turning point is where the derivative crosses zero.</li>
            <li><b>Chain rule:</b> if the angle is a function u(x), multiply by u′ — e.g. d/dx sin(3x) = 3 cos(3x); d/dx tan(x²) = 2x sec²(x²); d/dx cos(5x) = −5 sin(5x).</li>
          </ol>
          {focusRule && (
            <p className="mt-1.5 rounded-lg border border-white/10 bg-black/25 px-2 py-1.5 font-mono text-[9.5px] text-white/80">
              Focus: d/dx ({focusRule.fn}) = {focusRule.deriv} · {focusRule.note}
            </p>
          )}
          <p className="mt-1.5 text-[8.5px] leading-relaxed text-white/55">
            Exam trap: cos x differentiates to <b className="text-white/80">−sin x</b> (not +sin x), and sec x gives <b className="text-white/80">sec x tan x</b> (not sec x cot x). Always check the sign before substituting limits.
          </p>
        </div>
      </div>
      {zoom && (
        <div className="mx-auto mt-2 max-w-[620px] text-center">
          <button type="button" onClick={() => setZoom(false)} className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-[11px] font-bold text-white">Close enlarged view</button>
        </div>
      )}
    </div>
  );
}
