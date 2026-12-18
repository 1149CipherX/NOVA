import { BarChart2, CheckCircle2, Circle, ClipboardList, Download, Eye, FilePlus2, FileText, Languages, BookOpen, Lightbulb, ListChecks, Pencil, Sparkles, Trash2 } from 'lucide-react';
import { FormulaMemoryVisuals, SubjectVisualBoard, TrigDerivativeVisual } from '@/components/StudyVisuals';
import { emitNovaEvent } from '@/lib/events';
import { openExternalUrl } from '@/lib/androidBridge';
import { useEffect, useMemo, useState } from 'react';
import { Btn, Chip, Modal, useLocalState } from '@/components/ui';
import { download, fmtBytes, toast, uid } from '@/lib/utils';
import { PdfReaderModal } from '@/components/PdfReaderModal';
import { getSubjectFileBlob, isImageFile, isPdfFile, isTextFile, removeSubjectFile, saveSubjectFile, SUBJECT_FILE_ACCEPT, updateSubjectFileHeading, type SubjectFileMeta } from '@/lib/subjectFiles';
import { SUBJECTS } from '@/data/subjects/study';
import { FORMULAS, PHYSICS_CONSTANTS } from '@/data/subjects/formulas';
import { FORMULA_MEMORY_HOOKS, FORMULA_TECHNIQUES } from '@/data/subjects/formulaLearning';
import { FBISE_2026_27_SESSION_NOTE, FBISE_SUBJECT_FOCUS } from '@/data/subjects/fbiseExamFocus';
import { SUBJECT_DEEP_PACK } from '@/data/subjects/subjectDetailedPack';
import {
  CS_FLOWCHART_MASTER,
  ENGLISH_EXAM_SYSTEM,
  MATH_VISUAL_TOOLKIT,
  PHYSICS_LINEARISE_TABLE,
  PHYSICS_MUST_DRAW_DIAGRAMS,
  PHYSICS_RAY_MATRIX,
  SUBJECT_MEMORY_MNEMONICS,
} from '@/data/subjects/moreStudySystems';
import { SOLVED_ANSWERS } from '@/data/subjects/solvedAnswers';
import { CHAPTER_GRAPHS } from '@/data/subjects/chapterGraphs';
import { buildSubjectChapterIndex } from '@/lib/chapterOrganizer';
import { LANGUAGE_GRAMMAR_PACKS, SUBJECT_BASICS_GUIDE } from '@/data/subjects/basicsAndGrammarPack';
import { Accordion, McqBank, ModuleShell, Section, Tabs, type ModuleProps } from '@/components/ui';
import { MathText } from '@/components/MathText';
import { useBrand } from '@/lib/brand';

const FORMULA_MAP: Record<string, 'Math' | 'Physics' | 'CS'> = { cs: 'CS', physics: 'Physics', math: 'Math' };
const SCIENCE_SUBJECT_IDS = new Set(['cs', 'physics', 'math']);

// Concise glossary and worked examples supplement the unit notes. These are
// original learning aids; students should still follow their prescribed text.
const GLOSSARY: Record<string, { term: string; meaning: string }[]> = {
  cs: [
    { term: 'HCI', meaning: 'Human–Computer Interaction: the study of designing and evaluating interactive systems for people.' },
    { term: 'Usability', meaning: 'How effectively, efficiently and satisfactorily users can achieve goals with a system.' },
    { term: 'Algorithm', meaning: 'A finite, ordered and unambiguous sequence of steps for solving a problem.' },
    { term: 'Decomposition', meaning: 'Breaking a complex problem into smaller, manageable sub-problems.' },
    { term: 'Abstraction', meaning: 'Focusing on essential information while ignoring irrelevant detail.' },
    { term: 'Machine learning', meaning: 'A branch of AI in which a model learns patterns from data to make predictions or decisions.' },
    { term: 'IoT', meaning: 'A network of physical devices with sensors or software that exchange data.' },
    { term: 'Cloud computing', meaning: 'On-demand access to shared computing resources over a network.' },
    { term: 'MVP', meaning: 'Minimum Viable Product: the smallest useful product version used to test assumptions with users.' },
    { term: 'Referential integrity', meaning: 'Relational database rule guaranteeing every foreign key points to an existing primary key row.' },
    { term: 'Normalisation (1NF–3NF)', meaning: 'Structuring tables systematically to remove repeating groups, partial dependencies, and transitive dependencies.' },
    { term: 'De Morgan’s theorems', meaning: 'Boolean equivalences converting negated AND/OR gates into inverted OR/AND forms.' },
  ],
  physics: [
    { term: 'Gravitational field strength', meaning: "Gravitational force per unit mass at a point; near Earth's surface it is about 9.8 N kg⁻¹." },
    { term: 'Entropy', meaning: 'A thermodynamic state quantity associated with energy dispersal and the number of microscopic arrangements.' },
    { term: 'Simple harmonic motion', meaning: 'Oscillation in which acceleration is proportional to displacement and directed toward equilibrium.' },
    { term: 'Diffraction', meaning: 'Spreading of a wave as it passes an aperture or obstacle.' },
    { term: 'Interference', meaning: 'Superposition of coherent waves producing regions of reinforcement and cancellation.' },
    { term: 'Capacitance', meaning: 'Charge stored per unit potential difference: C = Q/V.' },
    { term: 'RMS value', meaning: 'The square root of the mean of the squared instantaneous values; for a sine wave it is peak/√2.' },
    { term: 'Photon', meaning: 'A quantum of electromagnetic radiation with energy E = hf.' },
    { term: 'Half-life', meaning: 'Time required for half the radioactive nuclei in a sample to decay.' },
    { term: 'Redshift', meaning: 'Increase in observed wavelength of light, often used as evidence of cosmic expansion.' },
    { term: 'Ultrasound', meaning: 'Imaging technique using high-frequency sound waves and their echoes.' },
    { term: 'Carnot efficiency', meaning: 'Ideal reversible engine efficiency limit η = 1 − T_c/T_h using Kelvin temperatures.' },
    { term: 'Eddy currents', meaning: 'Circulating induced currents inside solid conductors suppressed by laminating transformer cores.' },
    { term: 'Pair production', meaning: 'High-energy photon (≥ 1.022 MeV) converting into an electron–positron pair near a heavy nucleus.' },
  ],
  math: [
    { term: 'Function', meaning: 'A relation assigning exactly one output to each permitted input.' },
    { term: 'Domain', meaning: 'The set of all allowed input values of a function.' },
    { term: 'Range', meaning: 'The set of output values produced by a function.' },
    { term: 'Limit', meaning: 'The value a function approaches as its input approaches a specified value.' },
    { term: 'Continuity', meaning: 'At x=a, continuity requires f(a) to exist and equal the two-sided limit.' },
    { term: 'Derivative', meaning: 'The instantaneous rate of change of a function; geometrically, the tangent gradient.' },
    { term: 'Integral', meaning: 'A mathematical operation representing antiderivative or accumulated quantity.' },
    { term: 'Differential equation', meaning: 'An equation involving an unknown function and one or more of its derivatives.' },
    { term: 'Eccentricity', meaning: "A parameter describing a conic's shape: 0 for a circle, 1 for a parabola, greater than 1 for a hyperbola." },
    { term: 'Bisection method', meaning: 'A root-approximation method that repeatedly halves an interval bracketing a sign change.' },
    { term: 'Implicit differentiation', meaning: 'Differentiating equations mixing x and y term by term while multiplying y-derivatives by dy/dx.' },
    { term: 'Latus rectum', meaning: 'Focal chord of a conic perpendicular to its symmetry axis (length 4a for y² = 4ax).' },
    { term: 'Simpson’s 1/3 rule', meaning: 'Numerical quadrature using quadratic arcs requiring an even number of equal strips.' },
  ],
  english: [
    { term: 'Thesis statement', meaning: 'The sentence that presents the central claim or controlling idea of an essay.' },
    { term: 'Inference', meaning: 'A conclusion drawn from clues and evidence rather than stated directly.' },
    { term: 'Coherence', meaning: 'Logical flow of ideas so that a reader can follow the argument.' },
    { term: 'Active voice', meaning: 'A sentence structure in which the subject performs the action.' },
    { term: 'Passive voice', meaning: 'A sentence structure in which the subject receives the action.' },
    { term: 'Clause', meaning: 'A group of words containing a subject and a finite verb; it may be independent or dependent.' },
    { term: 'Phrase', meaning: 'A group of related words that works as one grammatical unit but does not contain a complete subject–finite-verb structure.' },
    { term: 'Paraphrase', meaning: 'Restating a source idea in your own words while preserving its original meaning and giving credit where required.' },
    { term: 'Transition', meaning: 'A word or phrase that signals the relationship between ideas, such as contrast, sequence, cause or addition.' },
    { term: 'Gerund', meaning: 'A verb ending in -ing that functions grammatically as a noun (e.g. “Reading daily improves focus”).' },
    { term: 'Participle', meaning: 'A verb form (present -ing or past -ed/V3) used as an adjective or with auxiliaries to form continuous/perfect/passive tenses.' },
    { term: 'Infinitive', meaning: 'The base form of a verb, either full with “to” (to write) or bare without “to” (make him write, had better study).' },
    { term: 'Subjunctive mood', meaning: 'Verb form expressing unreal wishes, hypothetical situations, or formal recommendations (e.g. “If I were you”).' },
    { term: 'Conditional sentence', meaning: 'A complex sentence pairing an “if”-condition with a main result clause across Zero, First, Second, or Third patterns.' },
    { term: 'Parallelism', meaning: 'Using matching grammatical forms for joined items in lists, comparisons, or correlative pairs.' },
    { term: 'Dangling modifier', meaning: 'A modifying phrase whose implied subject is missing from the main clause, causing unintended ambiguity.' },
    { term: 'Correlative conjunctions', meaning: 'Paired conjunctions such as neither…nor, not only…but also, scarcely…when, and no sooner…than.' },
  ],
  pakstudies: [
    { term: 'Ideology', meaning: 'A system of ideas and principles that guides a political or national movement.' },
    { term: 'Environmental hazard', meaning: 'A natural or human-influenced event that can cause harm to people, property or ecosystems.' },
    { term: 'Natural vegetation', meaning: 'Plant life that grows in a region without being deliberately planted by people.' },
    { term: 'National integration', meaning: 'The process of building shared belonging and cooperation among diverse groups.' },
    { term: 'Constitution', meaning: 'The supreme legal framework defining state institutions, powers and rights.' },
    { term: 'Fundamental rights', meaning: 'Basic rights protected by a constitution or legal framework.' },
    { term: 'Foreign policy', meaning: "The principles and decisions guiding a state's relations with other states and organisations." },
    { term: 'International organisation', meaning: 'An institution formed by states or other members to pursue shared goals.' },
    { term: 'Karez irrigation', meaning: 'Traditional subterranean water channels conserving snowmelt groundwater in arid Balochistan.' },
    { term: 'Waterlogging & salinity', meaning: 'Elevated water tables bringing dissolved salts to crop root zones, remediated by drainage and lining.' },
    { term: 'Article 25-A', meaning: 'Constitutional fundamental right ensuring free and compulsory education for children aged 5 to 16.' },
  ],
  urdu: [
    { term: 'مرکزی خیال', meaning: 'سبق، نظم یا تحریر کا بنیادی پیغام جس کے گرد پوری تحریر گھومتی ہے۔' },
    { term: 'خلاصہ', meaning: 'اصل عبارت کے اہم نکات کو مختصر اور مربوط انداز میں بیان کرنا۔' },
    { term: 'تشریح', meaning: 'اشعار یا عبارت کے مفہوم، پس منظر اور ادبی پہلوؤں کو واضح کرنا۔' },
    { term: 'محاورہ', meaning: 'ایسا مخصوص فقرہ جس کا مفہوم الفاظ کے ظاہری معنی سے مختلف ہو سکتا ہے۔' },
    { term: 'تشبیہ', meaning: 'کسی چیز کو کسی مشترک خوبی کی بنا پر کسی دوسری چیز کے مانند بیان کرنا، عموماً جیسے، گویا یا سا کے ذریعے۔' },
    { term: 'استعارہ', meaning: 'کسی لفظ کو حقیقی معنی کے بجائے مشابہت کی بنیاد پر مجازی معنی میں استعمال کرنا۔' },
    { term: 'قافیہ', meaning: 'شعر کے آخر میں ردیف سے پہلے آنے والی ہم آواز لفظی ترتیب۔' },
    { term: 'ردیف', meaning: 'غزل یا نظم کے اشعار کے آخر میں قافیے کے بعد بار بار آنے والا لفظ یا الفاظ۔' },
    { term: 'کلمہ و مہمل', meaning: 'بامعنی لفظ کو کلمہ (اسم، فعل، حرف) اور اس کے ساتھ بولے جانے والے بے معنی لفظ کو مہمل کہتے ہیں (مثلاً چائے وائے میں وائے)۔' },
    { term: 'اسمِ مصغر و مکبر', meaning: 'چھوٹائی ظاہر کرنے والا اسم مصغر (بغیچہ، ڈبیا) اور بڑائی ظاہر کرنے والا اسم مکبر (شہسوار، شاہراہ) کہلاتا ہے۔' },
    { term: 'فعلِ معروف و مجہول', meaning: 'معروف میں فاعل معلوم ہوتا ہے (اس نے خط لکھا)، جبکہ مجہول میں فاعل غائب رہتا ہے (خط لکھا گیا)۔' },
    { term: 'فعلِ لازم و متعدی', meaning: 'لازم صرف فاعل پر مکمل ہو جاتا ہے (بچہ سویا)؛ متعدی کو مفہوم کے لیے مفعول کی ضرورت ہوتی ہے (احمد نے کتاب پڑھی)۔' },
    { term: 'مرکبِ اضافی و توصیفی', meaning: 'مضاف اور مضاف الیہ کا تعلق مرکبِ اضافی (شہرِ لاہور، علی کی کتاب) اور صفت و موصوف کا ملاپ مرکبِ توصیفی (نیک لڑکا) کہلاتا ہے۔' },
    { term: 'سابقہ و لاحقہ', meaning: 'لفظ کے شروع میں لگنے والا جز سابقہ (باادب، بے خبر) اور آخر میں جڑنے والا جز لاحقہ (ذمہ دار، عقلمند) کہلاتا ہے۔' },
    { term: 'کنایہ', meaning: 'ایسا بیان جس کے ظاہری معنی بھی ممکن ہوں مگر مراد کوئی پوشیدہ یا علامتی مفہوم ہو (مثلاً گھر کا چراغ بجھنا)۔' },
    { term: 'مجازِ مرسل', meaning: 'کسی لفظ کو حقیقی کے بجائے غیر تشبیہی تعلق (جز/کل، سبب/مسبب یا ظرف/مظروف) سے مجازی معنی میں استعمال کرنا۔' },
    { term: 'صنعتِ تضاد و مراعاۃ النظیر', meaning: 'متضاد الفاظ اکٹھے لانا تضاد (صبح و شام)، جبکہ باہمی مناسبت والے الفاظ جمع کرنا مراعاۃ النظیر (باغ، گل، بلبل) کہلاتا ہے۔' },
  ],
  tarjuma: [
    { term: 'ترجمہ', meaning: 'اصل عربی عبارت کے مفہوم کو درست اور واضح اردو میں منتقل کرنا۔' },
    { term: 'تفسیر', meaning: 'آیات کے مفہوم، سیاق و سباق اور متعلقہ تعلیمات کی وضاحت۔' },
    { term: 'شانِ نزول', meaning: 'وہ پس منظر یا واقعہ جس کے بارے میں کسی آیت کے نزول کا ذکر ملتا ہے۔' },
    { term: 'حقوق العباد', meaning: 'انسانوں کے باہمی حقوق، جن میں عدل، امانت اور حسنِ سلوک شامل ہیں۔' },
    { term: 'عدل', meaning: 'انصاف اور حق دار کو اس کا حق دینا؛ فیصلے میں توازن اور ناانصافی سے بچنا۔' },
    { term: 'احسان', meaning: 'نیکی اور بھلائی کو بہترین انداز سے انجام دینا، محض فرض کی ادائیگی سے آگے بڑھ کر۔' },
    { term: 'امانت', meaning: 'کسی کے سپرد کی گئی چیز، ذمہ داری یا حق کی حفاظت اور دیانت داری سے ادائیگی۔' },
    { term: 'تقویٰ', meaning: 'اللہ کا شعور رکھتے ہوئے اس کی نافرمانی سے بچنا اور زندگی کو اس کی ہدایت کے مطابق ڈھالنا۔' },
    { term: 'انفاق فی سبیل اللہ', meaning: 'اللہ کی رضا کے لیے ضرورت مندوں، یتیموں اور خیر کے کاموں میں حلال مال خرچ کرنا۔' },
    { term: 'اسوۂ حسنہ', meaning: 'رسولِ اکرم ﷺ کی سیرت و کردار جو امت کے لیے بہترین اور قابلِ تقلید عملی نمونہ ہے۔' },
    { term: 'تَبَیُّن (تحقیقِ خبر)', meaning: 'کسی بھی سنی سنائی خبر کو آگے پھیلانے سے پہلے اس کی سچائی کی مکمل جانچ پڑتال کرنا۔' },
  ],
};

const EXAMPLES: Record<string, string[]> = {
  cs: [
    'Class and object (Python): class Student stores name and roll_no; student1 is one object instance with its own attributes.',
    'Method overriding (Python OOP): class GraduateStudent(Student) reuses Student attributes and specialises methods.',
    'SQL key example: Student(rollNo, name) can use rollNo as its primary key; Enrolment.rollNo can reference it as a foreign key.',
    'Data encoding: 8-bit ASCII/UTF-8 represents text characters compactly for storage and network transfer.',
    'Loop trace (Python): for i in range(1, 4): print(i) outputs 1, then 2, then 3.',
    'SQL GROUP BY + HAVING: SELECT dept, COUNT(*) FROM Staff GROUP BY dept HAVING COUNT(*) >= 5;',
    'Modular function (Python): def clamp(x, lo, hi): return max(lo, min(hi, x)) isolates bounds checking cleanly.',
  ],
  physics: [
    'Ohm’s law: if V = 12 V and R = 4 Ω, then I = V/R = 3 A.',
    'Charge flow: 10 C passing a point in 2 s gives I = Q/t = 5 A.',
    'Capacitance: a 6 μC charge at 3 V gives C = Q/V = 2 μF.',
    'Electric field: a 0.02 N force on a 0.01 C test charge gives E = 2 N/C.',
    'Magnetic flux: when θ = 0°, Φ = BA because the field is perpendicular to the surface.',
    'Carnot engine: operating between 600 K and 300 K gives η = 1 − 300/600 = 50%.',
    'Series RLC at resonance: XL = XC = 50 Ω and R = 10 Ω yields minimum impedance Z = 10 Ω.',
  ],
  math: [
    'Function: f(x)=2x+3 gives f(4)=2(4)+3=11.',
    'Derivative: if y=x², then dy/dx=2x; at x=3 the gradient is 6.',
    'Integration: ∫2x dx = x² + C, where C is the constant of integration.',
    'Permutation: arranging 3 distinct books gives 3! = 6 arrangements.',
    'Combination: choosing 2 students from 4 gives ⁴C₂ = 6 selections.',
    'Implicit tangent: for x²+y²=25 at (3,4), dy/dx = −x/y = −3/4.',
    'Point–line distance: from (3,4) to 3x+4y−5=0 gives |9+16−5|/5 = 4 units.',
  ],
  english: [
    'Active: “The students completed the project.” Passive: “The project was completed by the students.”',
    'Imperative Passive: “Close the door.” → “Let the door be closed.” | Modal Passive: “You must obey rules.” → “Rules must be obeyed.”',
    'Direct → Indirect (universal truth): The teacher said, “The Earth revolves around the Sun.” → “The teacher said that the Earth revolves around the Sun.”',
    'Inversion & Correlatives: “Had I known, I would have helped.” | “No sooner did she arrive than the test began.”',
    'Inference: “The streets were wet and people carried umbrellas” suggests that it had been raining.',
    'Coherence: use a topic sentence, supporting evidence and a linking sentence within a paragraph.',
  ],
  pakstudies: [
    'Federalism example: education and health responsibilities can be assigned to provincial governments under the constitutional framework.',
    'Water security example: efficient irrigation, storage and conservation help reduce pressure on limited water resources.',
    'Foreign policy example: trade agreements, diplomacy and regional cooperation are tools used to pursue national interests.',
  ],
  urdu: [
    'مرکزی خیال: نظم کے ہر بند کو پڑھ کر شاعر کا بنیادی پیغام ایک یا دو جملوں میں لکھیں۔',
    'محاورہ: “آسمان سر پر اٹھانا” کا مطلب بہت شور مچانا ہے؛ اسے مناسب جملے میں استعمال کریں۔',
    'خلاصہ نویسی: غیر ضروری مثالیں اور تکرار حذف کرکے اصل خیال اپنے الفاظ میں لکھیں۔',
    'معروف سے مجہول: “احمد نے خط لکھا” (معروف) ← “خط لکھا گیا” (مجہول — فاعل غائب ہے)۔',
    'مرکبات کی پہچان: “خوبصورت منظر” = مرکبِ توصیفی | “مینارِ پاکستان / اقبال کی نظم” = مرکبِ اضافی | “شام و سحر” = مرکبِ عطفی۔',
    'اصلاحِ جملات: غلط: “میں نے گھر جانا ہے” ← درست: “مجھے گھر جانا ہے” | غلط: “وہ کتاب میز پر پڑی ہے” کی جگہ تذکیر و تانیث درست رکھیں۔',
  ],
  tarjuma: [
    'ترجمہ کرتے وقت پہلے اہم الفاظ کے معنی سمجھیں، پھر مکمل جملے کا مفہوم رواں اردو میں لکھیں۔',
    'آیت کی تشریح میں مرکزی پیغام، متعلقہ اخلاقی تعلیم اور عملی زندگی سے تعلق واضح کریں۔',
    'سورت کے تعارف کی مثال: سورۃ الحجرات مدنی ہے، 18 آیات پر مشتمل ہے اور خبر کی تصدیق، غیبت سے اجتناب اور تقویٰ کا درس دیتی ہے۔',
    'وقف کی علامت: “م” (وقفِ لازم) پر ٹھہرنا ضروری ہے جبکہ “لا” پر سانس نہ توڑیں تاکہ معنی کا تسلسل قائم رہے۔',
  ],
};

export default function Subjects({ onBack, onNavigate, target }: ModuleProps) {
  const b = useBrand();
  const initialTarget = target?.replace(/^2-/, '');
  const [streamFilter, setStreamFilter] = useState<'all' | 'science' | 'humanities'>('all');
  const [sel, setSel] = useState<string>(initialTarget && SUBJECTS.some(s => s.id === initialTarget) ? initialTarget : SUBJECTS[0].id);
  useEffect(() => {
    const clean = target?.replace(/^2-/, '');
    if (clean && SUBJECTS.some(s => s.id === clean)) {
      setSel(clean);
      setSelectedChapter('all');
    }
  }, [target]);
  const [tab, setTab] = useState<'units' | 'slo' | 'revision' | 'formulas' | 'practice' | 'solved' | 'mycontent' | 'board'>('units');
  const [selectedChapter, setSelectedChapter] = useState<string>('all');
  const [sloConceptOnly, setSloConceptOnly] = useState<boolean>(false);
  const [sloMastery, setSloMastery] = useLocalState<Record<string, 0 | 1 | 2>>('nova_slo_mastery_v1', {});
  const [glossaryQuery, setGlossaryQuery] = useState('');
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [chapterProgress, setChapterProgress] = useLocalState<Record<string, boolean>>('nova_chapter_progress', {});
  const [writtenAttempts, setWrittenAttempts] = useLocalState<WrittenAttempt[]>('nova_written_practice', []);
  const [myMaterial] = useLocalState<{ id: string; subject: string; chapter: string; kind: string; title: string; definition: string; explanation: string; examples: string; questions: string }[]>('nova_custom_material', []);
  const [allSubjectFiles] = useLocalState<SubjectFileMeta[]>('nova_subject_files', []);
  const [fileHeading, setFileHeading] = useState('');
  const [fileNote, setFileNote] = useState('');
  const [fileBusy, setFileBusy] = useState(false);
  const [editingFile, setEditingFile] = useState<SubjectFileMeta | null>(null);
  const [previewFile, setPreviewFile] = useState<{ meta: SubjectFileMeta; url: string; text?: string } | null>(null);
  const [pdfPreview, setPdfPreview] = useState<{ meta: SubjectFileMeta; blob: Blob } | null>(null);
  const subjectAliases: Record<string, string[]> = { cs: ['Computer Science'], math: ['Mathematics'], physics: ['Physics'], english: ['English'], pakstudies: ['Pakistan Studies'], urdu: ['Urdu', 'اردو'], tarjuma: ['Tarjuma-tul-Quran', 'ترجمۃ القرآن'] };
  const visibleSubjects = useMemo(
    () => SUBJECTS.filter(s => streamFilter === 'all' ? true : streamFilter === 'science' ? SCIENCE_SUBJECT_IDS.has(s.id) : !SCIENCE_SUBJECT_IDS.has(s.id)),
    [streamFilter],
  );
  const subject = useMemo(() => SUBJECTS.find(s => s.id === sel) ?? SUBJECTS[0], [sel]);
  const subjectMaterial = useMemo(
    () => myMaterial.filter(m => (subjectAliases[subject.id] ?? [subject.name]).includes(m.subject)),
    [myMaterial, subject.id, subject.name],
  );
  const subjectFiles = useMemo(() => allSubjectFiles.filter(f => f.subjectId === subject.id), [allSubjectFiles, subject.id]);

  const closePreview = () => {
    setPreviewFile(cur => {
      if (cur?.url) URL.revokeObjectURL(cur.url);
      return null;
    });
  };
  useEffect(() => () => { closePreview(); }, []);

  const handleAttachFiles = async (files: FileList | null) => {
    if (!files || !files.length) return;
    setFileBusy(true);
    try {
      const picked = Array.from(files);
      for (let i = 0; i < picked.length; i++) {
        const heading =
          picked.length > 1 && fileHeading.trim()
            ? `${fileHeading.trim()} (${i + 1})`
            : fileHeading;
        await saveSubjectFile({ subjectId: subject.id, heading, note: fileNote, file: picked[i] });
      }
      setFileHeading('');
      setFileNote('');
      toast(picked.length === 1 ? 'File attached to subject' : `${picked.length} files attached`, {
        body: `Saved offline for ${subject.name} inside IndexedDB.`,
      });
    } catch (err) {
      toast('Could not attach file', { body: err instanceof Error ? err.message : 'File upload failed.' });
    } finally {
      setFileBusy(false);
    }
  };

  const openSubjectFile = async (meta: SubjectFileMeta, forceDownload = false) => {
    const blob = await getSubjectFileBlob(meta.id);
    if (!blob) {
      toast('File missing on this device', { body: 'The local file blob could not be loaded from IndexedDB.' });
      return;
    }
    if (forceDownload) {
      download(meta.fileName, blob, meta.mime);
      return;
    }
    if (isPdfFile(meta)) {
      closePreview();
      setPdfPreview({ meta, blob });
      return;
    }
    const url = URL.createObjectURL(blob);
    if (isTextFile(meta)) {
      const text = (await blob.text()).slice(0, 60000);
      closePreview();
      setPreviewFile({ meta, url, text });
      return;
    }
    if (isImageFile(meta)) {
      closePreview();
      setPreviewFile({ meta, url });
      return;
    }
    // .doc / .docx / .ppt / .xls etc.: prompt Save On Device / Download cleanly
    URL.revokeObjectURL(url);
    download(meta.fileName, blob, meta.mime);
  };
  const formulaBucket = FORMULA_MAP[subject.id];
  const formulas = useMemo(() => (formulaBucket ? FORMULAS.filter(f => f.s === formulaBucket) : []), [formulaBucket]);
  const formulaTricks = useMemo(
    () => (formulaBucket ? FORMULA_TECHNIQUES.filter(t => t.subject === formulaBucket || t.subject === 'Universal') : []),
    [formulaBucket],
  );
  const examFocus = FBISE_SUBJECT_FOCUS[subject.id];
  const deepSections = SUBJECT_DEEP_PACK[subject.id] ?? [];
  const basicsGuide = SUBJECT_BASICS_GUIDE[subject.id];
  const languageGrammar = (subject.id === 'english' || subject.id === 'urdu' || subject.id === 'tarjuma')
    ? LANGUAGE_GRAMMAR_PACKS[subject.id]
    : null;
  const topics = useMemo(() => [...new Set(formulas.map(f => f.t))], [formulas]);
  const glossary = GLOSSARY[subject.id] ?? [];
  const visibleGlossary = useMemo(
    () => glossary.filter(d => `${d.term} ${d.meaning}`.toLowerCase().includes(glossaryQuery.toLowerCase())),
    [glossary, glossaryQuery],
  );
  const examples = EXAMPLES[subject.id] ?? [];
  const solvedAnswers = SOLVED_ANSWERS[subject.id] ?? [];
  const subjectGraphs = useMemo(() => CHAPTER_GRAPHS.filter(g => g.subjectId === subject.id), [subject.id]);
  const chapterIndex = useMemo(
    () => buildSubjectChapterIndex(subject, subjectGraphs, solvedAnswers),
    [subject, subjectGraphs, solvedAnswers],
  );
  useEffect(() => {
    setSelectedChapter('all');
    setSloConceptOnly(false);
  }, [subject.id]);
  const activeBucket = selectedChapter === 'all' ? undefined : chapterIndex.byKey.get(selectedChapter);
  const rawPracticeMcqs = activeBucket ? activeBucket.mcqs : subject.mcqs;
  const practiceMcqs = sloConceptOnly
    ? rawPracticeMcqs.filter(m => m.verificationStatus === 'verified' && (m.stage === 'summative' || Boolean(m.confirmedSlo)))
    : rawPracticeMcqs;
  const practiceShortQ = activeBucket ? activeBucket.shortQ : subject.shortQ;
  const practiceLongQ = activeBucket ? activeBucket.longQ : subject.longQ;
  const visibleSolved = activeBucket ? activeBucket.solved : solvedAnswers;
  const renderChapterFilter = (mode: 'practice' | 'solved') => (
    <div dir="ltr" className="bento mb-3 p-2.5 text-left">
      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
        <span className="micro">Chapter Filter · {subject.short}</span>
        <div className="flex items-center gap-2">
          {mode === 'practice' && (
            <button
              type="button"
              onClick={() => setSloConceptOnly(v => !v)}
              className={`rounded-md border px-2 py-0.5 text-[9px] font-bold transition ${sloConceptOnly ? 'border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--accent-2)]' : 'border-white/15 text-[var(--muted)]'}`}
            >
              {sloConceptOnly ? 'FBISE SLO Concepts ✓' : 'SLO Concept Focus'}
            </button>
          )}
          {selectedChapter !== 'all' && (
            <button
              type="button"
              onClick={() => setSelectedChapter('all')}
              className="text-[9.5px] font-bold text-[var(--accent-2)]"
            >
              Show all chapters
            </button>
          )}
        </div>
      </div>
      <div className="no-scrollbar -mx-0.5 flex gap-1.5 overflow-x-auto px-0.5 pb-0.5" role="group" aria-label="Filter by chapter">
        <button
          type="button"
          onClick={() => setSelectedChapter('all')}
          className={`shrink-0 rounded-lg border px-2.5 py-1 text-[9.5px] font-semibold transition ${selectedChapter === 'all' ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]'}`}
        >
          All Chapters ({mode === 'practice' ? subject.mcqs.length : solvedAnswers.length})
        </button>
        {chapterIndex.buckets.map(b => {
          const data = chapterIndex.byKey.get(b.key);
          const count = mode === 'practice'
            ? (data?.mcqs.length ?? 0) + (data?.shortQ.length ?? 0) + (data?.longQ.length ?? 0)
            : (data?.solved.length ?? 0);
          return (
            <button
              key={b.key}
              type="button"
              onClick={() => setSelectedChapter(b.key)}
              className={`shrink-0 rounded-lg border px-2.5 py-1 text-[9.5px] font-semibold transition ${selectedChapter === b.key ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]'}`}
            >
              {b.index >= 0 ? `Ch.${b.index + 1}` : 'Extra'} · {b.shortTitle} ({count})
            </button>
          );
        })}
      </div>
    </div>
  );
  const chapterKeys = useMemo(() => subject.units.map(unit => `${subject.id}::${unit.title}`), [subject.id, subject.units]);
  const completedChapters = useMemo(() => chapterKeys.filter(key => chapterProgress[key]).length, [chapterKeys, chapterProgress]);
  const chapterPercent = subject.units.length ? Math.round((completedChapters / subject.units.length) * 100) : 0;
  const { verifiedMcqs, unverifiedMcqs, ambiguousMcqs } = useMemo(() => {
    let v = 0, u = 0, a = 0;
    for (const m of subject.mcqs) {
      if (m.verificationStatus === 'verified') v++;
      else if (m.verificationStatus === 'ambiguous') a++;
      else u++;
    }
    return { verifiedMcqs: v, unverifiedMcqs: u, ambiguousMcqs: a };
  }, [subject.mcqs]);
  const subjectOutcomes = useMemo(
    () => subject.units.flatMap((unit, unitIndex) => (unit.outcomes ?? []).map((outcome, outcomeIndex) => ({ key: `${subject.id}::${unitIndex}::${outcomeIndex}`, unit: unit.title, unitIndex, outcome, outcomeIndex }))),
    [subject.id, subject.units],
  );
  const masteredOutcomes = useMemo(() => subjectOutcomes.filter(item => (sloMastery[item.key] ?? 0) === 2).length, [subjectOutcomes, sloMastery]);
  const practicedOutcomes = useMemo(() => subjectOutcomes.filter(item => (sloMastery[item.key] ?? 0) >= 1).length, [subjectOutcomes, sloMastery]);
  const setOutcomeLevel = (key: string, level: 0 | 1 | 2) => setSloMastery(current => ({ ...current, [key]: level }));

  return (
    <ModuleShell title={subject.name} sub={`HSSC-II · ${subject.units.length} units · ${subject.mcqs.length} MCQs`} onBack={onBack}
      icon={<span className="text-[9px] font-bold">{subject.short}</span>}>
      <div className="mb-2 flex gap-1.5" role="group" aria-label="Filter subject track">
        {([
          ['all', `All (${SUBJECTS.length})`],
          ['science', `Sciences (${SUBJECTS.filter(s => SCIENCE_SUBJECT_IDS.has(s.id)).length})`],
          ['humanities', `Languages & Core (${SUBJECTS.filter(s => !SCIENCE_SUBJECT_IDS.has(s.id)).length})`],
        ] as const).map(([fid, label]) => (
          <button key={fid} type="button" onClick={() => {
            setStreamFilter(fid);
            const nextList = SUBJECTS.filter(s => fid === 'all' ? true : fid === 'science' ? SCIENCE_SUBJECT_IDS.has(s.id) : !SCIENCE_SUBJECT_IDS.has(s.id));
            if (nextList.length && !nextList.some(s => s.id === sel)) { setSel(nextList[0].id); setTab('units'); }
          }} className={`flex-1 rounded-lg border py-1.5 text-[10px] font-bold transition ${streamFilter === fid ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]'}`}>
            {label}
          </button>
        ))}
      </div>
      <div className="mb-3 -mx-1 flex gap-2 overflow-x-auto px-1 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="tablist" aria-label="Choose subject">
        {visibleSubjects.map(s => <button key={s.id} role="tab" aria-selected={sel === s.id} onClick={() => { setSel(s.id); setTab('units'); }} className={`shrink-0 rounded-full border px-3.5 py-2 text-[10px] font-semibold transition ${sel === s.id ? 'border-[var(--accent)] bg-[color-mix(in_srgb,var(--accent)_16%,transparent)] text-[var(--accent-2)]' : 'border-white/10 bg-white/[.03] text-[var(--muted)]'}`}>{s.name}</button>)}
      </div>
      <div className="mb-3 h-px w-full bg-white/10" />
      <Tabs tabs={[{ id: 'units', label: 'Units & notes' }, { id: 'slo', label: `SLO tracker (${masteredOutcomes}/${subjectOutcomes.length})` }, { id: 'revision', label: 'Revision' }, ...(formulas.length ? [{ id: 'formulas' as const, label: `Formulas (${formulas.length})` }] : []), { id: 'practice', label: 'Practice' }, { id: 'solved', label: `Solved answers (${solvedAnswers.length})` }, { id: 'mycontent', label: `Files & notes (${subjectFiles.length + subjectMaterial.length})` }, { id: 'board', label: 'Board guide' }]} active={tab} onChange={setTab} />
      <div dir={subject.direction ?? 'ltr'} className={subject.direction === 'rtl' ? 'text-right' : ''}>
        {tab === 'slo' && <div className="space-y-3">
          <Section title="Learning-outcome mastery" right={<span className="text-[10px] font-bold text-[var(--accent-2)]">{masteredOutcomes}/{subjectOutcomes.length} confident</span>}>
            <div className="bento p-3">
              <div className="mb-2 flex items-center justify-between text-[10px]"><span className="text-[var(--muted)]">Practised: {practicedOutcomes} · Confident: {masteredOutcomes}</span><span className="font-semibold">{subjectOutcomes.length ? Math.round(masteredOutcomes / subjectOutcomes.length * 100) : 0}%</span></div>
              <div className="h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-[var(--accent)]" style={{ width: `${subjectOutcomes.length ? masteredOutcomes / subjectOutcomes.length * 100 : 0}%` }} /></div>
              <p className="mt-2 text-[9px] leading-relaxed text-[var(--muted)]">Self-assessment only: mark an outcome after you can explain or demonstrate it without relying on the notes. These outcomes are {b('NOVA study aids')}, not a substitute for the current FBISE syllabus or teacher-issued SLO list.</p>
            </div>
          </Section>
          {subject.units.map((unit, unitIndex) => {
            const outcomes = (unit.outcomes ?? []).map((outcome, outcomeIndex) => ({ outcome, key: `${subject.id}::${unitIndex}::${outcomeIndex}` }));
            const confident = outcomes.filter(item => (sloMastery[item.key] ?? 0) === 2).length;
            return <div key={`${subject.id}-slo-${unitIndex}`} className="bento p-3">
              <div className="mb-2 flex items-center justify-between gap-2"><p className="text-[11px] font-semibold">{unitIndex + 1}. {unit.title}</p><span className="shrink-0 text-[9px] text-[var(--muted)]">{confident}/{outcomes.length} confident</span></div>
              {outcomes.length ? <div className="space-y-2">{outcomes.map(item => {
                const level = sloMastery[item.key] ?? 0;
                const label = level === 0 ? 'Not practised' : level === 1 ? 'Practised' : 'Confident';
                return <div key={item.key} className="rounded-lg bg-white/[.035] p-2.5">
                  <p className="text-[10.5px] leading-relaxed">{item.outcome}</p>
                  <div className="mt-2 flex items-center justify-between gap-2"><span className="text-[9px] text-[var(--muted)]">{label}</span><div className="flex gap-1">
                    <button type="button" className={`rounded-md border px-2 py-1 text-[9px] ${level === 0 ? 'border-[var(--accent)] text-[var(--accent-2)]' : 'border-white/10 text-[var(--muted)]'}`} onClick={() => setOutcomeLevel(item.key, 0)}>Reset</button>
                    <button type="button" className={`rounded-md border px-2 py-1 text-[9px] ${level === 1 ? 'border-[var(--accent)] text-[var(--accent-2)]' : 'border-white/10 text-[var(--muted)]'}`} onClick={() => setOutcomeLevel(item.key, 1)}>Practised</button>
                    <button type="button" className={`rounded-md border px-2 py-1 text-[9px] ${level === 2 ? 'border-[var(--accent)] text-[var(--accent-2)]' : 'border-white/10 text-[var(--muted)]'}`} onClick={() => setOutcomeLevel(item.key, 2)}>Confident</button>
                  </div></div>
                </div>;
              })}</div> : <p className="text-[10px] leading-relaxed text-[var(--muted)]">No structured learning outcomes are available for this chapter in the current content pack. Use the chapter notes and your teacher's prescribed SLO list.</p>}
            </div>;
          })}
          <button type="button" className="w-full rounded-xl border border-white/10 px-3 py-2.5 text-[10px] font-semibold text-[var(--muted)]" onClick={() => setSloMastery(current => { const next = { ...current }; subjectOutcomes.forEach(item => { delete next[item.key]; }); return next; })} disabled={!subjectOutcomes.some(item => (sloMastery[item.key] ?? 0) !== 0)}>Reset this subject's SLO progress</button>
        </div>}
        {tab === 'units' && <>
          <SubjectVisualBoard subjectId={subject.id} />
          <div dir="ltr" className="bento mb-2 flex items-center justify-between gap-2 border-[var(--accent-2)]/30 bg-[color-mix(in_srgb,var(--accent-2)_7%,transparent)] p-2.5 text-left">
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-bold text-[var(--accent-2)]">Explain with Visual Concept Graphs</p>
              <p className="text-[9.5px] leading-snug text-[var(--muted)]">Interactive chapter curves, Big-O charts &amp; concept flow diagrams for {subject.name}</p>
            </div>
            <button type="button" onClick={() => onNavigate('graphexplainer', subject.id)} className="grad shrink-0 flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[10px] font-bold text-white">
              <BarChart2 size={12} /> Graphs
            </button>
          </div>
          <div dir="ltr" className="bento mb-3 flex items-center justify-between gap-2 p-2.5 text-left">
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-semibold">Subject PDF, DOC &amp; study files ({subjectFiles.length})</p>
              <p className="text-[9.5px] leading-snug text-[var(--muted)]">Attach your past papers, PDFs or Word notes with a heading</p>
            </div>
            <button type="button" onClick={() => setTab('mycontent')} className="grad shrink-0 rounded-lg px-2.5 py-1.5 text-[10px] font-bold text-white">
              + Add PDF / Doc
            </button>
          </div>
          <Section title="Chapter completion" right={<span className="text-[10px] font-bold text-[var(--accent-2)]">{completedChapters}/{subject.units.length} · {chapterPercent}%</span>}>
            <div className="bento p-3">
              <div className="mb-2 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-[var(--accent)] transition-all" style={{ width: `${chapterPercent}%` }} /></div>
              <div className="mb-2 flex flex-wrap gap-1.5 text-[9px]">
                <span className="rounded bg-[color-mix(in_srgb,var(--ok)_14%,transparent)] px-2 py-0.5 font-semibold text-[var(--ok)]">{verifiedMcqs} Verified SLO MCQs</span>
                <span className="rounded bg-[color-mix(in_srgb,var(--warn)_14%,transparent)] px-2 py-0.5 font-semibold text-[var(--warn)]">{unverifiedMcqs} Unverified Practice</span>
                {ambiguousMcqs > 0 && <span className="rounded bg-[color-mix(in_srgb,var(--bad)_14%,transparent)] px-2 py-0.5 font-semibold text-[var(--bad)]">{ambiguousMcqs} Flagged Ambiguous</span>}
              </div>
              {unverifiedMcqs > 0 && (
                <p className="mb-1.5 text-[9px] text-[var(--muted)]">Note: Unverified items use {b('NOVA heuristic chapter/SLO matching')} and require manual confirmation against official NBF textbooks.</p>
              )}
              <div className="flex items-center justify-between gap-2"><p className="text-[10px] leading-relaxed text-[var(--muted)]">Mark a chapter complete after reading its notes, attempting its verified SLO checks and revising key terms.</p><button type="button" onClick={() => setChapterProgress(current => { const next = { ...current }; chapterKeys.forEach(key => { delete next[key]; }); return next; })} className="shrink-0 rounded-lg border border-white/10 px-2.5 py-2 text-[9px] font-semibold" disabled={completedChapters === 0}>Reset</button></div>
            </div>
          </Section>
          {examFocus && (
            <div className="bento-hero mb-3 p-3">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <p className="micro text-[var(--accent-2)]">2026–27 Paper Blueprint · {examFocus.paperBlueprint.totalMarks} Marks</p>
                <Chip tone="accent">{examFocus.paperBlueprint.theoryMarks} Theory{examFocus.paperBlueprint.practicalMarks ? ` + ${examFocus.paperBlueprint.practicalMarks} Practical` : ''}</Chip>
              </div>
              <p className="mt-1 text-[10px] text-[var(--muted)]">{examFocus.paperBlueprint.durationLabel} · {examFocus.paperBlueprint.sessionNote}</p>
              <div className="mt-2 space-y-1">
                {examFocus.paperBlueprint.sections.map(row => (
                  <div key={row.section} className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-white/[.03] px-2.5 py-1.5 text-[10px]">
                    <div className="min-w-0 flex-1">
                      <span className="font-bold text-[var(--accent-2)]">Sec {row.section} · {row.questionType}: </span>
                      <span className="text-[var(--muted)]">{row.details}</span>
                    </div>
                    <b className="shrink-0 tabular">{row.marks}m</b>
                  </div>
                ))}
              </div>
              {examFocus.paperBlueprint.cognitiveSplit && (
                <p className="mt-2 rounded-lg bg-[color-mix(in_srgb,var(--accent)_10%,transparent)] px-2.5 py-1.5 text-[9.5px] font-semibold text-[var(--accent-2)]">
                  {examFocus.paperBlueprint.cognitiveSplit}
                </p>
              )}
            </div>
          )}
          {deepSections.length > 0 && (
            <Accordion title={<span className="flex items-center gap-1.5"><ClipboardList size={13} className="text-[var(--accent-2)]" /><span>{subject.name} Deep Study Kit · Sections &amp; Rubrics ({deepSections.length})</span></span>} defaultOpen>
              <div className="space-y-3">
                {deepSections.map(sec => (
                  <div key={sec.title} className="rounded-xl border border-white/10 bg-white/[.03] p-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[11.5px] font-bold text-[var(--accent-2)]">{sec.title}</p>
                      <Chip tone="ok">{sec.badge}</Chip>
                    </div>
                    <p className="mt-1 text-[10px] text-[var(--muted)]">{sec.summary}</p>
                    <div className="mt-2 space-y-2">
                      {sec.points.map(pt => (
                        <div key={pt.heading} className="rounded-lg border border-white/10 bg-white/[.02] p-2">
                          <p className="text-[11px] font-bold">{pt.heading}</p>
                          <p className="mt-1 text-[10.5px] leading-relaxed text-[var(--ink)]">{pt.detail}</p>
                          {pt.keyLine && (
                            <p className="mt-1.5 rounded bg-[color-mix(in_srgb,var(--accent-2)_10%,transparent)] px-2 py-1 text-[9.5px] font-semibold text-[var(--accent-2)]">
                              {pt.keyLine}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </Accordion>
          )}
          {(SUBJECT_MEMORY_MNEMONICS[subject.id] ?? []).length > 0 && (
            <Accordion title={<span className="flex items-center gap-1.5"><Lightbulb size={13} className="text-[var(--warn)]" /><span>{subject.name} Memory Tricks, Diagrams &amp; Exam Matrices ({SUBJECT_MEMORY_MNEMONICS[subject.id].length})</span></span>}>
              <div className="space-y-2.5" dir="ltr">
                {SUBJECT_MEMORY_MNEMONICS[subject.id].map(card => (
                  <div key={card.title} className="rounded-xl border border-white/10 bg-white/[.03] p-2.5 text-left">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[11px] font-bold text-[var(--accent-2)]">{card.title}</p>
                      <Chip tone="accent">{card.badge}</Chip>
                    </div>
                    <p className="mt-1 rounded bg-white/[.04] px-2 py-1 font-mono text-[10px] leading-relaxed text-[var(--ink)]">{card.hook}</p>
                    <p className="mt-1 text-[10.5px] leading-relaxed text-[var(--muted)]">{card.rule}</p>
                    <p className="mt-1 text-[9.5px] font-semibold text-[var(--ok)]">Exam edge: {card.examUse}</p>
                  </div>
                ))}

                {subject.id === 'physics' && (
                  <div className="space-y-2 rounded-xl border border-white/10 bg-white/[.02] p-2.5 text-left">
                    <p className="micro text-[var(--accent-2)]">Must-Draw Diagrams ({PHYSICS_MUST_DRAW_DIAGRAMS.length}) &amp; Concave/Convex Ray Matrix</p>
                    <div className="space-y-1">
                      {PHYSICS_RAY_MATRIX.concaveMirror.map(r => (
                        <div key={r.objectPos} className="rounded bg-white/[.03] px-2 py-1 text-[9.5px]">
                          <b>Mirror · {r.objectPos}:</b> {r.imagePos} · <span className="text-[var(--accent-2)]">{r.nature} ({r.size})</span>
                        </div>
                      ))}
                      {PHYSICS_RAY_MATRIX.alwaysVirtualRules.map(a => (
                        <div key={a.device} className="rounded border border-[var(--warn)]/25 bg-[var(--warn)]/[.06] px-2 py-1 text-[9.5px]">
                          <b>{a.device}:</b> {a.rule}
                        </div>
                      ))}
                    </div>
                    <div className="space-y-1 border-t border-white/10 pt-2">
                      {PHYSICS_LINEARISE_TABLE.map(row => (
                        <div key={row.law} className="text-[9.5px]">
                          <b>{row.law}:</b> Plot <span className="text-[var(--accent-2)]">{row.plot}</span> → slope = <b>{row.slopeGives}</b>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {subject.id === 'math' && (
                  <div className="space-y-2 rounded-xl border border-white/10 bg-white/[.02] p-2.5 text-left">
                    <p className="micro text-[var(--accent-2)]">Golden Five Chapters &amp; Inside-Outside Transforms</p>
                    {MATH_VISUAL_TOOLKIT.goldenFive.map(g => (
                      <div key={g.ch} className="flex items-center justify-between gap-2 rounded bg-white/[.03] px-2 py-1 text-[9.5px]">
                        <span className="font-semibold">{g.ch}</span>
                        <span className="shrink-0 font-mono text-[var(--accent-2)]">{g.weights}</span>
                      </div>
                    ))}
                    <div className="space-y-1 border-t border-white/10 pt-1.5">
                      {MATH_VISUAL_TOOLKIT.conicDiscriminant.map(d => (
                        <div key={d.conic} className="flex justify-between text-[9.5px]">
                          <span className="font-mono text-[var(--muted)]">{d.test}</span>
                          <b className="text-[var(--ok)]">{d.conic}</b>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {subject.id === 'cs' && (
                  <div className="space-y-1.5 rounded-xl border border-white/10 bg-white/[.02] p-2.5 text-left">
                    <p className="micro text-[var(--accent-2)]">Big Five Exam Flowcharts &amp; Symbol Rules</p>
                    {CS_FLOWCHART_MASTER.bigFive.map(f => (
                      <div key={f.name} className="rounded bg-white/[.03] px-2 py-1 text-[9.5px]">
                        <b className="text-[var(--accent-2)]">{f.name}:</b> {f.logic}
                      </div>
                    ))}
                  </div>
                )}

                {subject.id === 'english' && (
                  <div className="space-y-1.5 rounded-xl border border-white/10 bg-white/[.02] p-2.5 text-left">
                    <p className="micro text-[var(--accent-2)]">Q-by-Q Time Map (180 min · 30K / 50U / 20A)</p>
                    {ENGLISH_EXAM_SYSTEM.timeMap.map(row => (
                      <div key={row.q} className="rounded bg-white/[.03] px-2 py-1 text-[9.5px]">
                        <div className="flex justify-between font-bold">
                          <span>{row.q}</span>
                          <span className="text-[var(--accent-2)]">{row.marks} · {row.time}</span>
                        </div>
                        <p className="text-[var(--muted)]">{row.focus}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </Accordion>
          )}
          {examFocus && (
            <Accordion title={<span className="flex items-center gap-1.5"><Sparkles size={13} className="text-[var(--accent-2)]" /><span>FBISE Exam Focus · High-Yield & Common Traps</span></span>}>
              <p className="text-[10.5px] leading-relaxed text-[var(--muted)]">{examFocus.paperSplit}</p>
              <p className="micro mt-2.5 text-[var(--accent-2)]">High-weightage focus areas</p>
              <ul className="mt-1 list-disc space-y-1 pl-4 text-[11px] leading-relaxed">{examFocus.highYieldChapters.map(x => <li key={x}>{x}</li>)}</ul>
              <p className="micro mt-2.5 text-[var(--warn)]">Common examiner traps</p>
              <ul className="mt-1 list-disc space-y-1 pl-4 text-[11px] leading-relaxed">{examFocus.examinerTraps.map(x => <li key={x}>{x}</li>)}</ul>
            </Accordion>
          )}
          {basicsGuide && (
            <Accordion title={<span className="flex items-center gap-1.5"><BookOpen size={13} className="text-[var(--ok)]" /><span>{basicsGuide.title} · {basicsGuide.badge}</span></span>}>
              <p className="text-[11px] leading-relaxed text-[var(--muted)]">{basicsGuide.overview}</p>
              <div className="mt-2.5 space-y-2">
                {basicsGuide.pillars.map(p => (
                  <div key={p.heading} className="rounded-xl border border-white/10 bg-white/[.03] p-2.5">
                    <p className="text-[11.5px] font-bold text-[var(--accent-2)]">{p.heading}</p>
                    <p className="mt-1 text-[11px] leading-relaxed">{p.rule}</p>
                    <p className="mt-1.5 rounded-lg bg-[color-mix(in_srgb,var(--accent)_10%,transparent)] px-2.5 py-1.5 text-[10.5px] leading-relaxed">{p.example}</p>
                  </div>
                ))}
              </div>
              <div className="mt-2.5 rounded-xl border border-[var(--ok)]/25 bg-[color-mix(in_srgb,var(--ok)_7%,transparent)] p-2.5">
                <p className="micro mb-1 text-[var(--ok)]">Foundation checklist</p>
                <ul className="space-y-1 text-[10.5px] leading-relaxed">{basicsGuide.checklist.map(c => <li key={c}>✓ {c}</li>)}</ul>
              </div>
            </Accordion>
          )}
          {languageGrammar && (
            <Accordion title={<span className="flex items-center gap-1.5"><Languages size={13} className="text-[var(--accent-2)]" /><span>{languageGrammar.title}</span></span>}>
              <p className="text-[10.5px] leading-relaxed text-[var(--muted)]">{languageGrammar.subtitle}</p>
              <div className="mt-2.5 space-y-2">
                {languageGrammar.cards.map(c => (
                  <div key={c.topic} className="rounded-xl border border-white/10 bg-white/[.03] p-2.5">
                    <p className="text-[11.5px] font-bold text-[var(--accent-2)]">{c.topic}</p>
                    <p className="mt-1 text-[11px] leading-relaxed">{c.rule}</p>
                    <p className="mt-1.5 rounded-lg bg-white/[.04] px-2.5 py-1.5 text-[10.5px] leading-relaxed">{c.example}</p>
                    <p className="mt-1 text-[10px] text-[var(--warn)]">{c.tip}</p>
                  </div>
                ))}
              </div>
              {subject.id === 'english' && (
                <button type="button" onClick={() => emitNovaEvent('nova:open-target', { module: 'english' })} className="grad mt-2.5 min-h-9 w-full rounded-xl px-3 text-[10.5px] font-bold text-white">
                  Open full EnglishLab (12 tenses · voice · writing)
                </button>
              )}
            </Accordion>
          )}
          {subject.units.map((u, i) => {
            const progressKey = `${subject.id}::${u.title}`;
            const isComplete = !!chapterProgress[progressKey];
            const bucketStats = chapterIndex.byKey.get(String(i));
            return <Accordion key={u.title} title={<span className="flex items-center gap-1.5"><span className="text-[var(--accent-2)]">{String(i + 1).padStart(2, '0')}</span><span>{u.title}</span>{isComplete && <CheckCircle2 size={13} className="text-[var(--accent-2)]" />}</span>} defaultOpen={i === 0}>
              <ul className="space-y-1.5">{u.points.map((p, j) => <li key={j} className="flex gap-2 text-[11.5px] leading-relaxed text-[var(--ink)]"><span className="mt-1.5 h-1 w-1 shrink-0 rounded-full" style={{ background: subject.hue }} /><span><MathText text={p} /></span></li>)}</ul>
              {u.outcomes?.length ? <div className="mt-3 rounded-xl border border-[var(--accent)]/20 bg-[var(--accent)]/[.05] p-3"><p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-[var(--accent-2)]">SLO learning outcomes</p><ul className="list-disc space-y-1 pl-4 text-[11px] leading-relaxed">{u.outcomes.map((x, j) => <li key={j}><MathText text={x} /></li>)}</ul></div> : null}
              {u.workedExample ? <div className="mt-2 rounded-xl border border-white/10 bg-white/[.03] p-3"><p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-[var(--muted)]">Worked example / application</p><p className="text-[11px] leading-relaxed"><MathText text={u.workedExample} /></p></div> : null}
              {u.checkpoint ? <div className="mt-2 rounded-xl border border-white/10 p-3"><p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-[var(--muted)]">Chapter self-check</p><p className="text-[11px] leading-relaxed"><MathText text={u.checkpoint} /></p></div> : null}
              {bucketStats && (
                <div dir="ltr" className="mt-2.5 rounded-xl border border-white/10 bg-white/[.02] p-2.5 text-left">
                  <p className="mb-1.5 text-[9.5px] font-semibold text-[var(--muted)]">
                    Chapter Pack: {bucketStats.mcqs.length} MCQs · {bucketStats.shortQ.length} Short · {bucketStats.longQ.length} Long · {bucketStats.solved.length} Solved · {bucketStats.graphs.length} Graph{bucketStats.graphs.length === 1 ? '' : 's'}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => { setSelectedChapter(String(i)); setTab('practice'); }}
                      className="rounded-lg border border-[var(--accent)]/35 bg-[var(--accent)]/10 px-2.5 py-1 text-[9.5px] font-bold text-[var(--accent-2)]"
                    >
                      Practice Ch. {i + 1}
                    </button>
                    {bucketStats.solved.length > 0 && (
                      <button
                        type="button"
                        onClick={() => { setSelectedChapter(String(i)); setTab('solved'); }}
                        className="rounded-lg border border-white/15 bg-white/[.04] px-2.5 py-1 text-[9.5px] font-bold text-[var(--ink)]"
                      >
                        Solved ({bucketStats.solved.length})
                      </button>
                    )}
                    {bucketStats.graphs.length > 0 && (
                      <button
                        type="button"
                        onClick={() => onNavigate('graphexplainer', `${subject.id}::${String(i)}`)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[var(--accent-2)]/35 bg-[color-mix(in_srgb,var(--accent-2)_10%,transparent)] px-2.5 py-1 text-[9.5px] font-bold text-[var(--accent-2)]"
                      >
                        <BarChart2 size={11} /> View Graph
                      </button>
                    )}
                  </div>
                </div>
              )}
              <button type="button" aria-pressed={isComplete} onClick={() => setChapterProgress(current => ({ ...current, [progressKey]: !current[progressKey] }))} className={`mt-3 flex min-h-10 w-full items-center justify-center gap-2 rounded-xl border px-3 text-[11px] font-semibold transition ${isComplete ? 'border-[var(--accent)]/40 bg-[var(--accent)]/10 text-[var(--accent-2)]' : 'border-white/10 bg-white/[.03] text-[var(--ink)]'}`}><span>{isComplete ? <CheckCircle2 size={14} /> : <Circle size={14} />}</span>{isComplete ? 'Chapter completed · undo' : 'Mark chapter complete'}</button>
            </Accordion>;
          })}
          {chapterIndex.byKey.get('extra') && (() => {
            const ex = chapterIndex.byKey.get('extra')!;
            return (
              <div dir="ltr" className="bento mt-2 border-[var(--accent-2)]/25 p-3 text-left">
                <p className="text-[11px] font-bold text-[var(--accent-2)]">{ex.bucket.title}</p>
                <p className="mt-0.5 text-[9.5px] text-[var(--muted)]">
                  {ex.mcqs.length} MCQs · {ex.shortQ.length} Short · {ex.longQ.length} Long · {ex.solved.length} Solved · {ex.graphs.length} Graph{ex.graphs.length === 1 ? '' : 's'}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <button type="button" onClick={() => { setSelectedChapter('extra'); setTab('practice'); }} className="rounded-lg border border-[var(--accent)]/35 bg-[var(--accent)]/10 px-2.5 py-1 text-[9.5px] font-bold text-[var(--accent-2)]">Practice Cross-Unit</button>
                  {ex.solved.length > 0 && <button type="button" onClick={() => { setSelectedChapter('extra'); setTab('solved'); }} className="rounded-lg border border-white/15 bg-white/[.04] px-2.5 py-1 text-[9.5px] font-bold text-[var(--ink)]">Solved ({ex.solved.length})</button>}
                  {ex.graphs.length > 0 && <button type="button" onClick={() => onNavigate('graphexplainer', `${subject.id}::extra`)} className="inline-flex items-center gap-1 rounded-lg border border-[var(--accent-2)]/35 bg-[color-mix(in_srgb,var(--accent-2)_10%,transparent)] px-2.5 py-1 text-[9.5px] font-bold text-[var(--accent-2)]"><BarChart2 size={11} /> View Graph</button>}
                </div>
              </div>
            );
          })()}
        </>}
        {tab === 'revision' && <>
          <Section title={`Key definitions · ${glossary.length}`}><input className="field mb-2" value={glossaryQuery} onChange={e => setGlossaryQuery(e.target.value)} placeholder="Search terms and meanings…" aria-label="Search definitions" /><div className="space-y-2">{visibleGlossary.length ? visibleGlossary.map((d, i) => <button key={d.term} onClick={() => setRevealed(v => ({ ...v, [subject.id + ':' + d.term]: !v[subject.id + ':' + d.term] }))} aria-expanded={!!revealed[subject.id + ':' + d.term]} className="bento w-full p-3 text-left"><p className="mb-1 text-[12px] font-bold text-[var(--accent-2)]">{i + 1}. {d.term}</p>{revealed[subject.id + ':' + d.term] ? <p className="text-[11.5px] leading-relaxed">{d.meaning}</p> : <p className="text-[10px] text-[var(--muted)]">Tap to reveal definition · active recall</p>}</button>) : <p className="text-[11px] text-[var(--muted)]">No matching definitions. Try another keyword.</p>}</div></Section>
          <Section title="Worked examples & applications"><div className="space-y-2">{examples.length ? examples.map((e, i) => <div key={i} className="bento bento-row items-start p-3"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-white/[.06] text-[10px] font-bold text-[var(--accent-2)]">{i + 1}</span><p className="text-[11.5px] leading-relaxed">{e}</p></div>) : <p className="text-[11px] text-[var(--muted)]">Practise one worked example for every major topic in each unit.</p>}</div></Section>
          <Section title="Quick revision checklist"><div className="bento p-3"><p className="mb-2 text-[11px] font-semibold">Before moving to the next subject, make sure you can:</p><ul className="space-y-2 text-[11px] leading-relaxed"><li>• Explain every heading in your own words.</li><li>• Define important terms without looking at the notes.</li><li>• Solve or explain at least two examples per major topic.</li><li>• Attempt MCQs and review why each wrong option is incorrect.</li><li>• Write short and long answers using clear steps and relevant points.</li></ul></div></Section>
        </>}
        {tab === 'mycontent' && <div dir="ltr" className="space-y-4 text-left">
          <Section title={`Attach files for ${subject.name} · ${subjectFiles.length}`}>
            <div className="bento space-y-2.5 p-3">
              <p className="text-[10.5px] leading-relaxed text-[var(--muted)]">
                Add related <b>.pdf</b>, <b>.doc / .docx</b>, slides, images or text notes stored privately on this device via IndexedDB. Add a clear heading so you immediately know what the file covers.
              </p>
              <div>
                <label className="micro mb-1 block" htmlFor="subject-file-heading">Heading (what this file is about)</label>
                <input
                  id="subject-file-heading"
                  value={fileHeading}
                  onChange={e => setFileHeading(e.target.value)}
                  placeholder={`e.g. ${subject.name} Ch.1–3 Past Paper Notes`}
                  maxLength={120}
                  className="field"
                />
              </div>
              <div>
                <label className="micro mb-1 block" htmlFor="subject-file-note">Short note (optional)</label>
                <input
                  id="subject-file-note"
                  value={fileNote}
                  onChange={e => setFileNote(e.target.value)}
                  placeholder="Teacher handout, page range, year, or topic summary…"
                  maxLength={300}
                  className="field"
                />
              </div>
              <label className={`grad flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-xl px-3 text-[11px] font-bold text-white shadow ${fileBusy ? 'opacity-60 pointer-events-none' : ''}`}>
                <FilePlus2 size={15} />
                <span>{fileBusy ? 'Saving offline…' : 'Choose .PDF, .DOC/.DOCX or Study File'}</span>
                <input
                  type="file"
                  accept={SUBJECT_FILE_ACCEPT}
                  multiple
                  disabled={fileBusy}
                  aria-label="Attach PDF or document file"
                  className="hidden"
                  onChange={e => {
                    void handleAttachFiles(e.target.files);
                    e.target.value = '';
                  }}
                />
              </label>
            </div>
          </Section>

          <Section title={`Attached files · ${subjectFiles.length}`}>
            {subjectFiles.length === 0 ? (
              <div className="bento p-4 text-center text-[10.5px] text-[var(--muted)]">
                No files attached to {subject.name} yet. Enter a heading above and pick any .pdf, .doc, .docx, .ppt, .txt or image file.
              </div>
            ) : (
              <div className="space-y-2">
                {subjectFiles.map(file => (
                  <article key={file.id} className="bento p-3">
                    {editingFile?.id === file.id ? (
                      <div className="space-y-2">
                        <input
                          value={editingFile.heading}
                          onChange={e => setEditingFile({ ...editingFile, heading: e.target.value })}
                          aria-label="Edit file heading"
                          maxLength={120}
                          className="field"
                        />
                        <input
                          value={editingFile.note}
                          onChange={e => setEditingFile({ ...editingFile, note: e.target.value })}
                          placeholder="Optional note"
                          aria-label="Edit file note"
                          maxLength={300}
                          className="field"
                        />
                        <div className="flex gap-2">
                          <Btn
                            small
                            variant="grad"
                            onClick={() => {
                              updateSubjectFileHeading(file.id, editingFile.heading, editingFile.note);
                              setEditingFile(null);
                              toast('Heading updated');
                            }}
                          >Save heading</Btn>
                          <Btn small variant="ghost" onClick={() => setEditingFile(null)}>Cancel</Btn>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-start gap-2.5">
                        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[color-mix(in_srgb,var(--accent)_16%,transparent)] text-[9px] font-extrabold uppercase text-[var(--accent-2)]">
                          {file.ext.slice(0, 4)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="text-[12.5px] font-bold leading-snug">{file.heading}</h3>
                          <p className="mt-0.5 truncate text-[10px] text-[var(--muted)]">
                            <FileText size={10} className="mr-1 inline" />
                            {file.fileName} · {fmtBytes(file.size)} · {new Date(file.addedAt).toLocaleDateString()}
                          </p>
                          {file.note && <p className="mt-1 text-[10.5px] leading-relaxed text-[var(--muted)]">{file.note}</p>}
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            <button
                              type="button"
                              onClick={() => void openSubjectFile(file, false)}
                              className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-white/10 bg-white/[.04] px-2.5 text-[10px] font-semibold"
                            >
                              <Eye size={12} /> Open in App
                            </button>
                            <button
                              type="button"
                              onClick={() => void openSubjectFile(file, true)}
                              className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-white/10 bg-white/[.04] px-2.5 text-[10px] font-semibold"
                            >
                              <Download size={12} /> Save On Device / Download
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingFile(file)}
                              aria-label={`Edit heading for ${file.heading}`}
                              className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-white/10 px-2 text-[10px] text-[var(--muted)]"
                            >
                              <Pencil size={11} /> Heading
                            </button>
                            <button
                              type="button"
                              onClick={() => { void removeSubjectFile(file.id); toast('File removed'); }}
                              aria-label={`Delete ${file.heading}`}
                              className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-[color-mix(in_srgb,var(--bad)_35%,transparent)] px-2 text-[10px] text-[var(--bad)]"
                            >
                              <Trash2 size={11} />
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}
          </Section>

          <Section title={`Your custom study notes · ${subjectMaterial.length}`}>
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className="text-[10px] text-[var(--muted)]">Custom notes, definitions and questions from Customization Studio.</p>
              <button onClick={() => emitNovaEvent('nova:open-target', { module: 'customize' })} className="rounded-lg bg-[var(--accent)]/15 px-2.5 py-2 text-[10px] font-bold text-[var(--accent-2)]">Open editor</button>
            </div>
            {subjectMaterial.length ? subjectMaterial.map(m => <article key={m.id} className="bento mb-2 p-3"><p className="micro">{m.chapter || 'General'} · {m.kind}</p><h3 className="mt-1 text-[12px] font-bold">{m.title}</h3>{m.definition && <p className="mt-1 text-[11px]">{m.definition}</p>}{m.explanation && <p className="mt-1 whitespace-pre-wrap text-[10px] text-[var(--muted)]">{m.explanation}</p>}{m.examples && <p className="mt-1 whitespace-pre-wrap text-[10px]">Examples: {m.examples}</p>}{m.questions && <p className="mt-1 whitespace-pre-wrap text-[10px]">Practice: {m.questions}</p>}</article>) : <div className="bento p-4 text-center text-[10px] text-[var(--muted)]">No personal text material for this subject yet. Add definitions, explanations, worked examples and questions in Customization Studio.</div>}
          </Section>
        </div>}
        {tab === 'board' && <div dir="ltr" className="text-left">
          {examFocus && (
            <Section title={`${subject.name} · FBISE exam playbook`}>
              <div dir={subject.direction ?? 'ltr'} className={`bento space-y-2.5 p-3 ${subject.direction === 'rtl' ? 'text-right' : ''}`}>
                <p className="text-[11px] leading-relaxed">{examFocus.paperSplit}</p>
                <p className="rounded-lg bg-white/[.04] px-2.5 py-1.5 text-[10px] text-[var(--muted)]"><b className="text-[var(--ink)]">Prescribed scope:</b> {examFocus.prescribedText}</p>
                <div>
                  <p className="micro mb-1 text-[var(--accent-2)]">High-yield exam areas</p>
                  <ul className="list-disc space-y-1 pl-4 text-[10.5px] leading-relaxed">{examFocus.highYieldChapters.map(x => <li key={x}>{x}</li>)}</ul>
                </div>
                <div>
                  <p className="micro mb-1 text-[var(--warn)]">Traps where marks drop</p>
                  <ul className="list-disc space-y-1 pl-4 text-[10.5px] leading-relaxed">{examFocus.examinerTraps.map(x => <li key={x}>{x}</li>)}</ul>
                </div>
                <div>
                  <p className="micro mb-1 text-[var(--ok)]">Board presentation checklist</p>
                  <ul className="list-disc space-y-1 pl-4 text-[10.5px] leading-relaxed">{examFocus.presentationTips.map(x => <li key={x}>{x}</li>)}</ul>
                </div>
                {examFocus.officialRefs.length > 0 && (
                  <div className="space-y-1.5 border-t border-white/10 pt-2">
                    <p className="micro text-[var(--accent-2)]">Official FBISE &amp; syllabus references</p>
                    {examFocus.officialRefs.map(ref => (
                      <a key={ref.label} href={ref.url} target="_blank" rel="noreferrer" onClick={e => { e.preventDefault(); void openExternalUrl(ref.url); }} className="block rounded-lg border border-white/10 bg-white/[.02] p-2">
                        <span className="block text-[10.5px] font-semibold text-[var(--accent-2)]">{ref.label} ↗</span>
                        <span className="mt-0.5 block text-[9.5px] text-[var(--muted)]">{ref.note}</span>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </Section>
          )}
          <Section title="FBISE · HSSC-II assessment structure"><div className="bento p-3"><p className="mb-2 text-[11px] leading-relaxed">General Education stream · Inclusive Scheme of Studies 2024, implemented at HSSC-II from academic session 2026.</p><div className="space-y-2">{[{ n: 'Urdu Compulsory (20 MCQs + 80 Subj)', m: '100 marks' }, { n: 'English Compulsory (20 MCQs + 40 B + 40 C)', m: '100 marks' }, { n: 'Islamic Education / Tarjuma (10 + 24 + 16)', m: '50 marks' }, { n: 'Pakistan Studies (10 + 24 + 16)', m: '50 marks' }, { n: 'Mathematics (20 MCQs + 48 SRQ + 32 ERQ)', m: '100 marks' }, { n: 'Computer Science (75 Theory + 25 Practical)', m: '100 marks' }, { n: 'Physics (85 Theory + 15 Practical)', m: '100 marks' }].map(x => <div key={x.n} className="flex items-center justify-between gap-2 border-b border-white/10 pb-2 text-[11px]"><span>{x.n}</span><b className="shrink-0 text-[var(--accent-2)]">{x.m}</b></div>)}</div><p className="mt-2 text-[10px] text-[var(--muted)]">Confirm your elective practicals &amp; latest FBISE notices on fbise.edu.pk.</p></div></Section>
          <Section title="General Science / Computer Science group"><div className="bento p-3"><p className="text-[11px] leading-relaxed">The ICS elective group combines Mathematics, Computer Science &amp; Physics (or Statistics), alongside compulsory English, Urdu, Islamic Education / Tarjuma-tul-Quran, and Pakistan Studies.</p></div></Section>
          <Section title="2026–27 Session Pattern Notice"><div className="bento p-3"><p className="text-[11px] leading-relaxed">{FBISE_2026_27_SESSION_NOTE}</p></div></Section>
          <Section title="Revised grading · HSSC-II from 2027"><div className="bento p-3"><div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-[10px]">{[['A++', '96–100%'], ['A+', '91–95%'], ['A', '86–90%'], ['B++', '81–85%'], ['B+', '76–80%'], ['B', '71–75%'], ['C+', '61–70%'], ['C', '51–60%'], ['D', '40–50%'], ['U', 'Below 40%']].map(([g, m]) => <div key={g} className="flex justify-between border-b border-white/10 py-1"><b>{g}</b><span>{m}</span></div>)}</div><p className="mt-2 text-[10px] text-[var(--muted)]">The revised formula is notified for HSSC-II from First Annual Examinations 2027. Below 40% is Ungraded; apply the relevant board rules for reappearance.</p></div></Section>
          <Section title="Official references"><div className="space-y-2">{[['https://mail.fbise.edu.pk/Syllabus/Scheme-of-Studies.pdf', 'FBISE / NCC · Inclusive Scheme of Studies 2024 ↗'], ['https://www.fbise.edu.pk/syllabusHSSC-II.php', 'FBISE · HSSC-II syllabus & model papers ↗'], ['https://www.fbise.edu.pk/curriculum_model_paper.php', 'FBISE · Assessment frameworks & model papers ↗'], ['https://www.fbise.edu.pk/notifications/grading_scheme_new.pdf', 'FBISE · Revised grading formula ↗']].map(([u, l]) => <a key={u} className="bento block p-3 text-[11px] font-semibold text-[var(--accent-2)]" href={u} target="_blank" rel="noreferrer" onClick={e => { e.preventDefault(); void openExternalUrl(u); }}>{l}</a>)}</div></Section>
        </div>}
        {tab === 'formulas' && <>
          <FormulaMemoryVisuals />
          <TrigDerivativeVisual />
          {subject.id === 'physics' && (
            <Accordion title={<span className="flex items-center gap-1.5"><Sparkles size={13} className="text-[var(--accent-2)]" /><span>Key Physical Constants ({PHYSICS_CONSTANTS.length} FBISE Values)</span></span>}>
              <div className="space-y-1">
                {PHYSICS_CONSTANTS.map(c => (
                  <div key={c.name} className="flex items-center justify-between gap-2 rounded bg-white/[.03] px-2.5 py-1 text-[10px]">
                    <span className="min-w-0 flex-1"><b className="font-mono text-[var(--accent-2)]">{c.symbol}</b> · {c.name}</span>
                    <span className="shrink-0 font-mono font-bold tabular">{c.value}</span>
                  </div>
                ))}
              </div>
            </Accordion>
          )}
          {formulaTricks.length > 0 && (
            <Section title={`Formula memory techniques · ${formulaTricks.length}`}>
              {formulaTricks.map(tech => (
                <Accordion key={tech.id} title={<span className="flex items-center gap-1.5"><Lightbulb size={13} className="shrink-0 text-[var(--warn)]" /><span>{tech.title}</span></span>}>
                  <p className="rounded-lg bg-white/[.04] p-2 font-mono text-[10.5px] text-[var(--accent-2)]">{tech.pattern}</p>
                  <p className="mt-2 text-[11px] leading-relaxed">{tech.howItWorks}</p>
                  <p className="mt-2 rounded-lg border border-[var(--warn)]/30 bg-[var(--warn)]/[.08] p-2 text-[10px]"><b>Trap check:</b> {tech.watchOut}</p>
                </Accordion>
              ))}
            </Section>
          )}
          {topics.map(t => (
            <Section key={t} title={t}>
              <div className="space-y-1.5">
                {formulas.filter(f => f.t === t).map(f => {
                  const hook = FORMULA_MEMORY_HOOKS[f.n];
                  return (
                    <div key={f.n} className="bento p-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="min-w-0 flex-1 break-words text-[11px] font-semibold">{f.n}</span>
                        <span className="max-w-[54%] shrink-0 overflow-x-auto text-right text-[11.5px] text-[var(--accent-2)]"><MathText text={f.e} autoMath /></span>
                      </div>
                      {hook && <p className="mt-1 border-t border-white/10 pt-1 text-[10px] leading-relaxed text-[var(--muted)]"><Lightbulb size={10} className="mr-1 inline text-[var(--warn)]" /><MathText text={hook} /></p>}
                    </div>
                  );
                })}
              </div>
            </Section>
          ))}
        </>}
        {tab === 'practice' && <>
          {renderChapterFilter('practice')}
          {practiceMcqs.length > 0 ? (
            <McqBank
              key={`${subject.id}-${selectedChapter}-${sloConceptOnly ? 'slo' : 'all'}`}
              questions={practiceMcqs}
              xpSource={`${subject.short} MCQ`}
              label={`${subject.name} · ${activeBucket ? activeBucket.bucket.title : 'HSSC-II practice'}`}
            />
          ) : (
            <div className="bento mb-3 p-3 text-center text-[11px] text-[var(--muted)]">
              No MCQs mapped specifically to this chapter yet. Pick <b>All Chapters</b> above to practise the full subject bank.
            </div>
          )}
          <Section title="Written practice (self-study)" className="mt-4">
            <Accordion title={<span className="flex items-center gap-1.5"><ListChecks size={13} /> Short questions ({practiceShortQ.length})</span>}>
              {practiceShortQ.length > 0 ? <ol className="list-decimal space-y-1.5 pl-4 text-[11.5px] leading-relaxed">{practiceShortQ.map((s, i) => <li key={i}><MathText text={s} /></li>)}</ol> : <p className="text-[11px] text-[var(--muted)]">No short questions mapped to this chapter filter.</p>}
            </Accordion>
            <Accordion title={<span className="flex items-center gap-1.5"><ListChecks size={13} /> Long questions ({practiceLongQ.length})</span>}>
              {practiceLongQ.length > 0 ? <ol className="list-decimal space-y-1.5 pl-4 text-[11.5px] leading-relaxed">{practiceLongQ.map((s, i) => <li key={i}><MathText text={s} /></li>)}</ol> : <p className="text-[11px] text-[var(--muted)]">No long questions mapped to this chapter filter.</p>}
            </Accordion>
          </Section>
        </>}
        {tab === 'solved' && <>
          {renderChapterFilter('solved')}
          <Section title={`Worked answer examples · ${visibleSolved.length}`}>
            <div className="bento mb-3 p-3"><p className="text-[11px] leading-relaxed">Use these as answer-structure examples. Attempt each question before opening its solution, then compare your response with the self-check points. These are original study aids, not official FBISE marking-scheme answers.</p></div>
            {visibleSolved.map((item, index) => <Accordion key={item.id} title={<span className="flex items-center gap-2"><span className="text-[var(--accent-2)]">{String(index + 1).padStart(2, '0')}</span><span>{item.title}</span><span className="ml-auto text-[8px] font-semibold uppercase tracking-wide text-[var(--muted)]">{item.kind}</span></span>}>
              <div className="space-y-3">
                <div><p className="micro mb-1">Question</p><p className="text-[11.5px] leading-relaxed"><MathText text={item.question} /></p></div>
                <div><p className="micro mb-1">Model response / solution</p><ol className="list-decimal space-y-1.5 pl-4 text-[11.5px] leading-relaxed">{item.answer.map((line, i) => <li key={i}><MathText text={line} /></li>)}</ol></div>
                <div className="rounded-xl border border-[var(--accent)]/20 bg-[var(--accent)]/[.05] p-3"><p className="micro mb-1.5 text-[var(--accent-2)]">Self-assessment checklist</p><ul className="space-y-1 text-[10.5px] leading-relaxed">{item.selfCheck.map((point, i) => <li key={i}>□ {point}</li>)}</ul></div>
                <WrittenAnswerPractice subject={subject.name} itemId={item.id} title={item.title} question={item.question} criteria={item.selfCheck} syllabusOutcomes={subjectOutcomes.slice(0, 6)} attempts={writtenAttempts} setAttempts={setWrittenAttempts} />
              </div>
            </Accordion>)}
          </Section>
        </>}
      </div>
      <Modal open={!!previewFile} onClose={closePreview} title={previewFile?.meta.heading ?? 'Preview'} wide>
        {previewFile && (
          <div className="space-y-2.5">
            <p className="text-[10px] text-[var(--muted)]">
              {previewFile.meta.fileName} · {fmtBytes(previewFile.meta.size)}
            </p>
            {previewFile.meta.note && <p className="text-[11px]">{previewFile.meta.note}</p>}
            {previewFile.text !== undefined ? (
              <pre className="max-h-[52dvh] overflow-auto whitespace-pre-wrap rounded-xl border border-white/10 p-3 font-mono text-[10.5px] leading-relaxed">
                {previewFile.text}
              </pre>
            ) : previewFile.meta.ext === 'pdf' || previewFile.meta.mime === 'application/pdf' ? (
              <iframe title={previewFile.meta.heading} src={previewFile.url} className="h-[54dvh] w-full rounded-xl border border-white/10 bg-white" />
            ) : (
              <img src={previewFile.url} alt={previewFile.meta.heading} className="max-h-[54dvh] w-full rounded-xl object-contain" />
            )}
            <Btn
              variant="grad"
              className="w-full"
              onClick={() => void openSubjectFile(previewFile.meta, true)}
            >
              <Download size={14} /> Save On Device / Download
            </Btn>
          </div>
        )}
      </Modal>
      <PdfReaderModal
        open={!!pdfPreview}
        title={pdfPreview?.meta.heading ?? 'PDF Reader'}
        fileName={pdfPreview?.meta.fileName ?? 'document.pdf'}
        blob={pdfPreview?.blob ?? null}
        note={pdfPreview?.meta.note}
        onClose={() => setPdfPreview(null)}
        onSaveOnDevice={() => { if (pdfPreview) void openSubjectFile(pdfPreview.meta, true); }}
      />
    </ModuleShell>
  );
}


type WrittenAttempt = { id: string; subject: string; itemId: string; title: string; answer: string; checked: number[]; score: number; total: number; syllabusOutcomes?: string[]; date: string };
type WrittenPracticeProps = { subject: string; itemId: string; title: string; question: string; criteria: string[]; syllabusOutcomes?: { unit: string; outcome: string }[]; attempts: WrittenAttempt[]; setAttempts: (value: WrittenAttempt[] | ((previous: WrittenAttempt[]) => WrittenAttempt[])) => void };

function WrittenAnswerPractice({ subject, itemId, title, question, criteria, syllabusOutcomes = [], attempts, setAttempts }: WrittenPracticeProps) {
  const [draft, setDraft] = useState('');
  const [checked, setChecked] = useState<number[]>([]);
  const [linkedSlos, setLinkedSlos] = useState<string[]>([]);
  const history = attempts.filter(a => a.subject === subject && a.itemId === itemId).slice(0, 5);
  const latest = history[0];
  const save = () => {
    if (!draft.trim()) return;
    const entry: WrittenAttempt = {
      id: uid(), subject, itemId, title, answer: draft.trim(),
      checked: [...checked], score: checked.length, total: criteria.length,
      ...(linkedSlos.length ? { syllabusOutcomes: [...linkedSlos] } : {}),
      date: new Date().toISOString(),
    };
    setAttempts(previous => [entry, ...previous].slice(0, 300));
    setDraft(''); setChecked([]); setLinkedSlos([]);
  };
  return <section className="space-y-2 rounded-xl border border-white/10 p-3">
    <div><p className="micro mb-1">Your answer · practice journal</p><p className="text-[10.5px] leading-relaxed text-[var(--muted)]">Write before reading the example above, or hide it and return later. Prompt: {question}</p></div>
    <textarea value={draft} onChange={e => setDraft(e.target.value)} rows={5} className="field" placeholder="Write your answer from memory…" aria-label={`Your answer for ${title}`} />
    <div><div className="mb-1 flex items-center justify-between gap-2"><p className="micro">Check your answer</p><span className="text-[10px] font-bold tabular text-[var(--accent-2)]">{checked.length}/{criteria.length}</span></div>
      <div className="space-y-2">{criteria.map((criterion, i) => <label key={i} className="flex cursor-pointer items-start gap-2 text-[10.5px] leading-relaxed"><input type="checkbox" checked={checked.includes(i)} onChange={e => setChecked(current => e.target.checked ? [...current, i] : current.filter(x => x !== i))} className="mt-0.5 accent-[var(--accent)]" /><span>{criterion}</span></label>)}</div>
    </div>
    {syllabusOutcomes.length > 0 && (
      <div className="rounded-lg border border-white/10 bg-white/[.02] p-2">
        <p className="micro mb-1 text-[var(--accent-2)]">Link to syllabus outcome (SLO feedback)</p>
        <div className="max-h-24 space-y-1 overflow-y-auto pr-1">
          {syllabusOutcomes.map((s, idx) => {
            const tag = `${s.unit}: ${s.outcome}`;
            const on = linkedSlos.includes(tag);
            return (
              <label key={idx} className="flex cursor-pointer items-start gap-1.5 text-[9.5px] leading-snug text-[var(--muted)]">
                <input type="checkbox" checked={on} onChange={e => setLinkedSlos(cur => e.target.checked ? [...cur, tag] : cur.filter(x => x !== tag))} className="mt-0.5 accent-[var(--accent)]" />
                <span>{s.outcome}</span>
              </label>
            );
          })}
        </div>
      </div>
    )}
    <button type="button" onClick={save} disabled={!draft.trim()} className="grad min-h-10 w-full rounded-xl px-3 text-[11px] font-bold text-white disabled:cursor-not-allowed disabled:opacity-40">Save self-assessment</button>
    {latest && (
      <div className="rounded-lg border border-[var(--accent)]/30 bg-[var(--accent)]/[.06] p-2 text-[9.5px] leading-relaxed">
        <p className="font-bold text-[var(--accent-2)]">Syllabus feedback loop</p>
        <p className="text-[var(--muted)]">
          {latest.score < latest.total
            ? `Targeted gap: revise unchecked step(s) (${criteria.filter((_, i) => !latest.checked.includes(i)).join('; ')}) before re-attempting.`
            : 'All self-check points met. Cross-check against the SLO tracker to mark this outcome confident.'}
        </p>
      </div>
    )}
    {history.length > 0 && <div className="border-t border-white/10 pt-2"><p className="micro mb-1.5">Recent attempts · {history.length}</p><div className="space-y-1.5">{history.map(a => <details key={a.id} className="rounded-lg border border-white/10 px-2 py-1.5"><summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-[10px]"><span className="text-[var(--muted)]">{new Date(a.date).toLocaleDateString()}</span><b className="tabular">{a.score}/{a.total} criteria · {Math.round(a.score / Math.max(1, a.total) * 100)}%</b></summary><p className="mt-2 whitespace-pre-wrap text-[10.5px] leading-relaxed">{a.answer}</p><p className="mt-1 text-[9px] text-[var(--muted)]">Criteria checked: {a.checked.length ? a.checked.map(i => criteria[i]).filter(Boolean).join(' · ') : 'None'}</p>{a.syllabusOutcomes?.length ? <p className="mt-1 text-[9px] text-[var(--accent-2)]">SLOs linked: {a.syllabusOutcomes.join(' · ')}</p> : null}</details>)}</div></div>}
    <p className="text-[9px] leading-relaxed text-[var(--muted)]">This score records the criteria you checked yourself; it is not an automated grade or an official board mark.</p>
  </section>;
}
