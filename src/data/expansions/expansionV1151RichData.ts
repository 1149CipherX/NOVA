// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · EXPANSION PACK v11.51 — KaTeX-Enriched STEM + Multi-Section Atlas
// Adds LaTeX/KaTeX questions, formulas, worked solutions & flashcards across all
// 7 HSSC-II subjects, plus fresh entries across Facts, Quotes, GK, Riddles,
// Glossary, Books, Careers, Cyber, Psychology & Ethics.
// ═════════════════════════════════════════════════════════════════════════════
import type { Book } from '../knowledge/books';
import type { Career } from '../knowledge/careers';
import type { Fact, Quote } from '../knowledge/dailyInspire';
import type { GkCapital, GkEntry, GkMcq } from '../knowledge/generalKnowledge';
import type { CyberTechnique, PsychItem } from '../knowledge/knowledge';
import type { Riddle } from '../knowledge/riddles';
import type { Formula } from '../subjects/formulas';
import type { Term } from '../subjects/glossary';
import type { SolvedAnswer } from '../subjects/solvedAnswers';
import type { Mcq, StarterCard } from '../subjects/study';

interface RichSubjExtra {
  mcqs: Mcq[];
  shortQ: string[];
  longQ: string[];
  extraPoints?: Record<number, string[]>;
}

export const X16_SUBJECTS: Record<string, RichSubjExtra> = {
  math: {
    mcqs: [
      {
        q: 'Evaluate the definite integral $\\int_0^{\\pi/2} \\sin x\\,dx$:',
        o: ['$0$', '$1$', '$2$', '$-1$'],
        a: 1,
        why: 'An antiderivative of $\\sin x$ is $-\\cos x$, so $[-\\cos x]_0^{\\pi/2} = -\\cos(\\frac{\\pi}{2}) + \\cos 0 = 0 + 1 = 1$.',
      },
      {
        q: 'What is the derivative $\\frac{d}{dx}\\left(e^{3x}\\right)$?',
        o: ['$e^{3x}$', '$3x\\,e^{3x-1}$', '$3e^{3x}$', '$\\frac{1}{3}e^{3x}$'],
        a: 2,
        why: 'By the chain rule, $\\frac{d}{dx}e^{u} = e^{u}\\frac{du}{dx}$, giving $e^{3x} \\cdot 3 = 3e^{3x}$.',
      },
      {
        q: 'For vectors $\\vec{u} = 2\\hat{i} - 3\\hat{j}$ and $\\vec{v} = 6\\hat{i} + 4\\hat{j}$, what is $\\vec{u} \\cdot \\vec{v}$ and what does it show?',
        o: ['$0$ (the vectors are perpendicular)', '$24$ (the vectors are parallel)', '$-12$ (obtuse angle)', '$12$ (acute angle)'],
        a: 0,
        why: '$\\vec{u}\\cdot\\vec{v} = (2)(6) + (-3)(4) = 12 - 12 = 0$; zero dot product between nonzero vectors proves orthogonality ($90^\\circ$).',
      },
    ],
    shortQ: [
      'Evaluate $\\lim_{x \\to 0} \\frac{\\sin(5x)}{x}$ showing the standard trigonometric limit substitution.',
      'Find the distance from the point $(3, -2)$ to the straight line $4x - 3y + 2 = 0$ using $d = \\frac{|ax_1 + by_1 + c|}{\\sqrt{a^2 + b^2}}$.',
    ],
    longQ: [
      'State and prove the quotient rule $\\frac{d}{dx}\\left[\\frac{f(x)}{g(x)}\\right] = \\frac{g(x)f\'(x) - f(x)g\'(x)}{[g(x)]^2}$ from first principles or logarithmic differentiation, then differentiate $y = \\frac{\\sin x}{x^2 + 1}$.',
      'Integrate by parts to find $\\int x\\,e^{2x}\\,dx$ and verify your result by differentiating the antiderivative.',
    ],
    extraPoints: {
      0: ['KaTeX quick check: remember $\\lim_{\\theta \\to 0} \\frac{\\sin \\theta}{\\theta} = 1$ requires $\\theta$ in radians.'],
    },
  },
  physics: {
    mcqs: [
      {
        q: 'If the distance $r$ between two point charges $q_1$ and $q_2$ is tripled ($r \\to 3r$), how does the Coulomb force $F = \\frac{1}{4\\pi\\varepsilon_0}\\frac{q_1 q_2}{r^2}$ change?',
        o: ['Increases to $3F$', 'Decreases to $\\frac{F}{3}$', 'Decreases to $\\frac{F}{9}$', 'Remains unchanged'],
        a: 2,
        why: 'Electrostatic force obeys the inverse-square law $F \\propto \\frac{1}{r^2}$, so replacing $r$ with $3r$ scales force by $\\frac{1}{3^2} = \\frac{1}{9}$.',
      },
      {
        q: 'In the photoelectric equation $K_{\\max} = hf - \\phi_0$, what does $\\phi_0$ represent?',
        o: ['Work function of the metal surface', 'Stopping potential in volts', 'de Broglie wavelength of electrons', ' Planck’s constant'],
        a: 0,
        why: '$\\phi_0 = hf_0$ is the minimum photon energy (work function) needed to liberate an electron from the metal surface.',
      },
      {
        q: 'In an $RLC$ series AC circuit at resonance ($X_L = X_C$), what is the total impedance $Z = \\sqrt{R^2 + (X_L - X_C)^2}$?',
        o: ['$Z = X_L + X_C$', '$Z = R$', '$Z = 0$', '$Z = \\frac{R}{2}$'],
        a: 1,
        why: 'When $X_L = X_C$, reactive parts cancel ($X_L - X_C = 0$), so $Z = \\sqrt{R^2 + 0} = R$ and current reaches its maximum value.',
      },
    ],
    shortQ: [
      'Derive the de Broglie wavelength formula $\\lambda = \\frac{h}{mv}$ and calculate $\\lambda$ for an electron moving at $1.0 \\times 10^6\\text{ m/s}$.',
      'Explain why an ideal step-up transformer increases voltage $V_s = \\frac{N_s}{N_p}V_p$ while reducing secondary current $I_s$ for constant ideal power $V_p I_p = V_s I_s$.',
    ],
    longQ: [
      'Explain Compton scattering and state the Compton shift equation $\\Delta\\lambda = \\frac{h}{m_e c}(1 - \\cos\\theta)$, highlighting why wave theory fails to predict it.',
      'Derive the binding energy relation $\\Delta E = \\Delta m\\,c^2$ and sketch qualitatively how binding energy per nucleon varies across mass number $A$.',
    ],
    extraPoints: {
      0: ['Unit dimension check: $\\varepsilon_0$ has SI units $\\text{C}^2\\,\\text{N}^{-1}\\,\\text{m}^{-2}$ and $\\frac{1}{4\\pi\\varepsilon_0} \\approx 8.99 \\times 10^9\\text{ N}\\cdot\\text{m}^2\\text{C}^{-2}$.'],
    },
  },
  cs: {
    mcqs: [
      {
        q: 'What is the worst-case time complexity of binary search on a sorted array of $n$ distinct items?',
        o: ['$O(1)$', '$O(\\log_2 n)$', '$O(n)$', '$O(n^2)$'],
        a: 1,
        why: 'Each comparison halves the remaining search interval, taking at most $\\lceil \\log_2(n + 1) \\rceil$ steps — $O(\\log_2 n)$.',
      },
      {
        q: 'By De Morgan’s Theorem in Boolean algebra, the expression $\\overline{A \\cdot B}$ simplifies to:',
        o: ['$\\overline{A} \\cdot \\overline{B}$', '$\\overline{A} + \\overline{B}$', '$A + B$', '$A \\oplus B$'],
        a: 1,
        why: 'Breaking the bar changes AND ($\\cdot$) to OR ($+$), giving $\\overline{A \\cdot B} = \\overline{A} + \\overline{B}$ (NAND equivalence).',
      },
      {
        q: 'An unsigned $8$-bit binary integer can represent decimal values from $0$ up to:',
        o: ['$127$', '$128$', '$255$', '$256$'],
        a: 2,
        why: '$n$ bits encode $2^n$ states from $0$ to $2^n - 1$; for $n = 8$, the maximum value is $2^8 - 1 = 255$.',
      },
    ],
    shortQ: [
      'Compare $O(n\\log n)$ merge sort and $O(n^2)$ bubble sort when sorting $n = 1024$ records (estimate step counts $\\approx n\\log_2 n$ vs $n^2$).',
      'Explain the difference between a primary key and a foreign key with one concrete student–course relational table pair.',
    ],
    longQ: [
      'Draw the logic diagram and complete truth table for a Full Adder producing Sum $S = A \\oplus B \\oplus C_{\\text{in}}$ and Carry $C_{\\text{out}} = (A\\cdot B) + C_{\\text{in}}(A \\oplus B)$.',
      'Compare TCP and UDP across connection setup, reliability guarantees, header overhead, and ideal real-world applications.',
    ],
    extraPoints: {
      0: ['Recurrence intuition: $T(n) = T(n/2) + O(1)$ solves to $O(\\log n)$, whereas $T(n) = 2T(n/2) + O(n)$ solves to $O(n\\log n)$.'],
    },
  },
  english: {
    mcqs: [
      {
        q: 'Identify the sentence containing an error in parallel structure:',
        o: [
          'She enjoys reading novels, solving puzzles, and writing short essays.',
          'The lab requires calibrating sensors, recording data, and to clean glassware.',
          'His argument was clear, concise, and convincing.',
          'We travelled neither by train nor by bus.',
        ],
        a: 1,
        why: 'Gerunds “calibrating” and “recording” must pair with “cleaning” rather than shifting abruptly to the infinitive “to clean”.',
      },
      {
        q: 'Which rhetorical device appeals specifically to credibility and ethical authority of the speaker?',
        o: ['Pathos', 'Logos', 'Ethos', 'Hyperbole'],
        a: 2,
        why: 'Ethos establishes trustworthiness and moral authority; Logos relies on evidence/logic, while Pathos engages emotion.',
      },
      {
        q: 'Choose the most accurate indirect-speech conversion of: She said to me, “Please verify the equation before submitting.”',
        o: [
          'She ordered me that verify the equation before submitting.',
          'She requested me to verify the equation before submitting.',
          'She asked me why I verify the equation before submitting.',
          'She told to me please verify the equation.',
        ],
        a: 1,
        why: 'Polite imperative requests convert using reporting verb “requested” + object + “to”-infinitive.',
      },
    ],
    shortQ: [
      'Explain with one example each how “fewer” differs from “less” and how “among” differs from “between” in formal writing.',
      'List four characteristics of an effective one-third précis summary of an unseen prose passage.',
    ],
    longQ: [
      'Draft a formal analytical essay outline (thesis statement, three topic sentences with evidence angles, counter-argument, and synthesis) on “Media Literacy in an Algorithmic Age.”',
      'Write a formal letter to the Principal requesting updated offline science simulations and quiet reading hours before board examinations.',
    ],
    extraPoints: {
      0: ['Revision habit: test every pronoun (“they”, “it”, “which”) to confirm an unmistakable antecedent noun earlier in the sentence.'],
    },
  },
  urdu: {
    mcqs: [
      {
        q: 'جس نظم کے ہر بند میں چھ مصرعے ہوں، اسے اصطلاح میں کیا کہتے ہیں؟',
        o: ['رباعی', 'مخمّس', 'مسدّس', 'قطعه'],
        a: 2,
        why: 'مسدّس چھ مصرعوں والے بند پر مشتمل نظم کو کہتے ہیں (مثال کے طور پر حالی کی مدوجزرِ اسلام)؛ مخمّس میں پانچ اور رباعی میں چار مصرعے ہوتے ہیں۔',
      },
      {
        q: 'کلام میں کسی معروف تاریخی واقعے، قرآنی قصے یا علمی روایت کی طرف مختصر اشارہ کرنا کیا کہلاتا ہے؟',
        o: ['تشبیہ', 'تلمیح', 'کنایہ', 'استعارہ'],
        a: 1,
        why: 'تلمیح وہ صنعت ہے جس میں ایک لفظ یا ترکیب کے ذریعے کسی مشہور قصے یا تاریخی واقعے کی طرف اشارہ کیا جائے، جیسے طورِ سینا یا آبِ حیات۔',
      },
      {
        q: 'غزل کے آخری شعر کو جس میں شاعر اپنا تخلص استعمال کرتا ہے، کیا کہا جاتا ہے؟',
        o: ['مطلع', 'ردیف', 'قافیہ', 'مقطع'],
        a: 3,
        why: 'غزل کا پہلا ہم قافیہ و ہم ردیف شعر مطلع اور تخلص والا آخری شعر مقطع کہلاتا ہے۔',
      },
    ],
    shortQ: [
      'تشبیہ اور استعارہ میں بنیادی فرق مثالوں کے ساتھ واضح کیجیے۔',
      'رسمی درخواست اور نجی خط کے آغاز و اختتام کے آداب میں دو اہم فرق بیان کیجیے۔',
    ],
    longQ: [
      'اردو شاعری میں علامہ اقبال کے تصورِ خودی اور عملِ پیہم کے بنیادی نکات مدلل انداز میں بیان کیجیے۔',
      'کسی نصابی نثری سبق کا خلاصہ لکھتے وقت ربط، اختصار اور مصنف کے اصل لب و لہجے کو برقرار رکھنے کے اصول واضح کیجیے۔',
    ],
    extraPoints: {
      0: ['امتحانی نکتہ: شعر کی تشریح میں شاعر کا نام، نظم/غزل کی ہیئت، مرکزی خیال اور لفظی و معنوی خوبیاں الگ پیراگراف میں واضح کریں۔'],
    },
  },
  tarjuma: {
    mcqs: [
      {
        q: 'قرآنی اصطلاح «شوریٰ» (وَاَمْرُهُمْ شُوْرٰی بَيْنَهُمْ) کا بنیادی عملی مفہوم کیا ہے؟',
        o: [
          'انفرادی ضد پر قائم رہنا',
          'اہم اجتماعی و خاندانی معاملات باہمی مشورے سے طے کرنا',
          'بغیر غور و فکر جلد بازی کرنا',
          'دوسروں کی رائے سننے سے گریز کرنا',
        ],
        a: 1,
        why: 'شوریٰ کا مطلب باہمی مشاورت، دیانت دارانہ رائے اور اجتماعی ذمہ داری کے ساتھ فیصلے کرنا ہے۔',
      },
      {
        q: '«اِنَّ اللّٰهَ مَعَ الصّٰبِرِیْنَ» میں صبر کا صحیح قرآنی تصور کس بات کی تعلیم دیتا ہے؟',
        o: [
          'سستی اور بے عملی اختیار کرنا',
          'مشکلات اور آزمائش میں ثابت قدمی، ضبطِ نفس اور حق پر جمے رہنا',
          'ناامیدی پھیلانا',
          'ذمہ داری دوسروں پر ڈال دینا',
        ],
        a: 1,
        why: 'قرآنی صبر کمزوری نہیں بلکہ دشواریوں کے باوجود اصول، اخلاق اور مثبت کوشش پر استقامت کا نام ہے۔',
      },
      {
        q: 'علمی و عملی زندگی میں «امانت» کے دائرہ کار میں کیا شامل ہے؟',
        o: [
          'صرف سونا چاندی سنبھال کر رکھنا',
          'مالی امانت کے ساتھ وقت، راز، منصب اور عوامی ذمہ داری کی دیانت دارانہ ادائیگی',
          'صرف قریبی دوستوں سے سچ بولنا',
          'مشکل وقت میں معاہدہ توڑ دینا',
        ],
        a: 1,
        why: 'اسلام میں امانت کا مفہوم نہایت وسیع ہے جس میں مال، راز، علم، وقت اور تفویض کردہ ذمہ داریوں کی حفاظت شامل ہے۔',
      },
    ],
    shortQ: [
      'قرآنِ مجید میں «قسط» اور «عدل» کی اہمیت اور معاشرتی امن سے اس کا تعلق تین نکات میں بیان کیجیے۔',
      'کسی سورۃ کا تعارف تحریر کرتے وقت کن چار بنیادی پہلوؤں (مکی/مدنی، مرکزی مضمون، اہم احکام، عملی پیغام) کو شامل کرنا ضروری ہے؟',
    ],
    longQ: [
      'سورۃ الانفال یا سورۃ الحجرات کی روشنی میں معاشرتی آداب (تجسس، غیبت اور بدگمانی سے اجتناب، اصلاحِ ذات البین) پر جامع مضمون تحریر کیجیے۔',
      'تلاوتِ قرآن کے ساتھ ترجمہ و تدبر کو روزمرہ طالب علمانہ زندگی (دیانت، وقت کی پابندی، والدین و اساتذہ کا احترام) میں نافذ کرنے کا عملی خاکہ پیش کیجیے۔',
    ],
    extraPoints: {
      0: ['ترجمہ نگاری میں الفاظِ قرآنی کے سیاق و سباق اور فعل کے زمانے (ماضی/مضارع/امر) کا درست لحاظ رکھیں۔'],
    },
  },
  pakstudies: {
    mcqs: [
      {
        q: 'Under the 1973 Constitution of Pakistan, which house represents all four federating provinces with equal seat allocation?',
        o: ['National Assembly', 'Senate of Pakistan', 'Provincial Assembly', 'Council of Islamic Ideology'],
        a: 1,
        why: 'The Senate ensures equal provincial representation to balance the population-weighted National Assembly in Pakistan’s bicameral parliament.',
      },
      {
        q: 'Why does the Indus Water Treaty (1960) remain vital to Pakistan’s agricultural and hydropower planning?',
        o: [
          'It regulates maritime fishing zones in the Arabian Sea.',
          'It allocates the three western rivers (Indus, Jhelum, Chenab) primarily to Pakistan and establishes dispute resolution mechanisms.',
          'It sets domestic electricity tariffs across provinces.',
          'It fixes annual wheat support prices.',
        ],
        a: 1,
        why: 'Signed in Karachi in September 1960 (World Bank brokered), the treaty allocated Indus, Jhelum, and Chenab primarily to Pakistan while eastern rivers went to India.',
      },
      {
        q: 'Which landmark document (March 1949) became the guiding preamble stating principles of democracy, federalism, and minority protection?',
        o: ['Simla Agreement', 'Objectives Resolution', 'One Unit Scheme', 'Nehru Report'],
        a: 1,
        why: 'Passed by the Constituent Assembly on 12 March 1949 under Liaquat Ali Khan, the Objectives Resolution later served as the substantive basis of the 1956, 1962, and 1973 preambles.',
      },
    ],
    shortQ: [
      'Distinguish between the legislative roles of the National Assembly and the Senate under the 1973 Constitution.',
      'Identify three natural factors driving water scarcity in Pakistan and three engineering or policy measures to conserve irrigation water.',
    ],
    longQ: [
      'Analyse the main constitutional milestones from the Objectives Resolution (1949) through the 1956, 1962, and 1973 Constitutions, focusing on federalism and fundamental rights.',
      'Evaluate the geographical importance of Pakistan’s northern corridors, Arabian Sea ports (Karachi & Gwadar), and regional economic connectivity.',
    ],
    extraPoints: {
      0: ['Answer structure tip: back constitutional questions with exact years, assembly names, and article principles rather than vague slogans.'],
    },
  },
};

export const X16_SOLVED_ANSWERS: Record<string, SolvedAnswer[]> = {
  math: [
    {
      id: 'math-int-parts-v1151',
      title: 'Integration by parts: $\\int x e^x\\,dx$',
      kind: 'Worked solution',
      question: 'Evaluate the indefinite integral $\\int x\\,e^{x}\\,dx$ using integration by parts.',
      answer: [
        'Use the formula $\\int u\\,dv = u v - \\int v\\,du$.',
        'Choose $u = x$ (so $du = dx$) and $dv = e^{x}\\,dx$ (so $v = e^{x}$).',
        'Substitute into the rule: $\\int x e^{x}\\,dx = x e^{x} - \\int e^{x}\\,dx = x e^{x} - e^{x} + C$.',
        'Factor cleanly: $e^{x}(x - 1) + C$. Differentiating $(x - 1)e^{x}$ checks back to $x e^{x}$.',
      ],
      selfCheck: ['Chose $u$ via ILATE rule.', 'Included constant of integration $+ C$.', 'Verified by product rule differentiation.'],
    },
  ],
  physics: [
    {
      id: 'phy-photoelectric-v1151',
      title: 'Einstein photoelectric numerical',
      kind: 'Worked solution',
      question: 'Photons of energy $3.5\\text{ eV}$ strike a metal whose work function is $\\phi_0 = 2.1\\text{ eV}$. Find $K_{\\max}$ and stopping potential $V_0$.',
      answer: [
        'Given: incident photon energy $E = hf = 3.5\\text{ eV}$ and work function $\\phi_0 = 2.1\\text{ eV}$.',
        'Apply Einstein’s equation: $K_{\\max} = hf - \\phi_0 = 3.5 - 2.1 = 1.4\\text{ eV}$.',
        'Since $K_{\\max} = e V_0$, dividing by the elementary charge gives stopping potential $V_0 = 1.4\\text{ V}$.',
      ],
      selfCheck: ['Subtracted work function before finding $V_0$.', 'Units eV and V match clearly.'],
    },
  ],
  cs: [
    {
      id: 'cs-binsearch-trace-v1151',
      title: 'Binary search trace & complexity',
      kind: 'Worked solution',
      question: 'Trace binary search for target $23$ in $[4, 9, 15, 23, 31, 42, 58]$ and explain why complexity is $O(\\log_2 n)$.',
      answer: [
        'Start with $\\text{low} = 0$, $\\text{high} = 6$, midpoint $\\text{mid} = \\lfloor (0+6)/2 \\rfloor = 3$. Value at index $3$ is $23$ — match found in $1$ comparison!',
        'If target were $42$, midpoint $23 < 42$ shifts $\\text{low} = 4$, new $\\text{mid} = 5$, matching $42$ on step $2$.',
        'Because each iteration discards half the candidate space, $n$ elements shrink to $1$ in at most $\\lceil \\log_2(n + 1) \\rceil$ steps, giving $O(\\log_2 n)$.',
      ],
      selfCheck: ['Condition noted: list must be sorted first.', 'Midpoint indices traced clearly.'],
    },
  ],
  english: [
    {
      id: 'eng-precis-steps-v1151',
      title: 'Step-by-step précis strategy',
      kind: 'Short answer',
      question: 'Outline the five reliable steps to write a clean one-third précis of an unseen passage.',
      answer: [
        'Read twice to identify the central thesis before underlining a single phrase.',
        'Cross out illustrative anecdotes, repeated examples, and rhetorical ornament.',
        'Draft condensed sentences in third person using your own vocabulary without adding personal opinion.',
        'Keep length near one-third of the original word count and write a concise noun-phrase title.',
      ],
      selfCheck: ['Third-person objective tone preserved.', 'Rough 1/3 word budget verified.'],
    },
  ],
  urdu: [
    {
      id: 'urdu-tashreeh-method-v1151',
      title: 'شعر کی تشریح کا معیاری طریقہ',
      kind: 'Short answer',
      question: 'امتحان میں کسی غزل کے شعر کی تشریح کرتے وقت کن بنیادی اجزا کو شامل کرنا چاہیے؟',
      answer: [
        'سب سے پہلے شاعر کا نام، صنفِ سخن (غزل/نظم) اور شعر کا مرکزی خیال دو سطروں میں تحریر کریں۔',
        'اس کے بعد لغوی و اصطلاحی مفاہیم کی وضاحت کرتے ہوئے شاعر کے فکری و جذباتی پہلو کو واضح کریں۔',
        'اگر شعر میں تشبیہ، استعارہ یا تلمیح موجود ہو تو اس کی فنی خوبی مختصراً بیان کر کے پیراگراف سمیٹیں۔',
      ],
      selfCheck: ['شاعر کا درست حوالہ دیا گیا۔', 'مفہوم اور فنی خوبی الگ الگ واضح کی گئی۔'],
    },
  ],
  tarjuma: [
    {
      id: 'tarjuma-surah-method-v1151',
      title: 'مضامینِ سورۃ کی تیاری کا خاکہ',
      kind: 'Short answer',
      question: 'قرآنی سورتوں کے مرکزی مضامین کو امتحانی جواب میں کس ترتیب سے پیش کرنا چاہیے؟',
      answer: [
        'ابتدا میں سورۃ کا نام، مکی یا مدنی حیثیت اور نزولی پس منظر مختصراً لکھیں۔',
        'وسطی حصے میں عقائد، اخلاقی ہدایات اور اجتماعی احکام کو الگ ذیلی عنوانات (headings) میں تقسیم کریں۔',
        'اختتام پر موجودہ دور کے طالب علم کے لیے دو عملی اسباق اخذ کریں اور صرف مصدقہ قرآنی حوالہ شامل کریں۔',
      ],
      selfCheck: ['حوالے مصدقہ ہیں۔', 'ذیلی عنوانات واضح اور منظم ہیں۔'],
    },
  ],
  pakstudies: [
    {
      id: 'pak-federalism-v1151',
      title: 'Federal parliamentary balance in 1973 Constitution',
      kind: 'Short answer',
      question: 'How does the 1973 Constitution balance population representation with provincial equality?',
      answer: [
        'Parliament is bicameral: the National Assembly allocates seats broadly by provincial population, while the Senate gives each of the four provinces equal representation.',
        'Bodies such as the Council of Common Interests (CCI) and National Finance Commission (NFC) coordinate shared federal–provincial resources and revenues.',
        'Fundamental Rights in Chapter 1 further protect citizens against arbitrary executive or legislative overreach.',
      ],
      selfCheck: ['Bicameral roles of NA and Senate distinguished.', 'Named CCI and NFC accurately.'],
    },
  ],
};

export const X16_STARTER_CARDS: StarterCard[] = [
  { subject: 'MATH', front: 'Integral $\\int \\frac{1}{x}\\,dx = \\ ?$', back: '$\\ln|x| + C$ (for $x \\neq 0$).' },
  { subject: 'MATH', front: 'Standard quadratic roots of $ax^2 + bx + c = 0$?', back: '$x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$ ($a \\neq 0$).' },
  { subject: 'PHY', front: 'de Broglie wavelength $\\lambda$ of momentum $p$?', back: '$\\lambda = \\frac{h}{p} = \\frac{h}{mv}$.' },
  { subject: 'PHY', front: 'RC circuit capacitive time constant $\\tau$?', back: '$\\tau = R C$ (time for voltage/charge to reach $1 - e^{-1} \\approx 63.2\\%$).' },
  { subject: 'CS', front: 'De Morgan’s first & second Boolean laws?', back: '$\\overline{A + B} = \\overline{A}\\cdot\\overline{B}$ and $\\overline{A\\cdot B} = \\overline{A} + \\overline{B}$.' },
  { subject: 'CS', front: 'Average time complexity of Merge Sort vs Binary Search?', back: 'Merge Sort: $O(n\\log n)$; Binary Search: $O(\\log n)$.' },
  { subject: 'ENG', front: 'Ethos vs Logos vs Pathos?', back: 'Ethos = credibility; Logos = logic/evidence; Pathos = emotion.' },
  { subject: 'ENG', front: 'Comma splice fix?', back: 'Separate independent clauses with a period, semicolon, or comma + coordinating conjunction (FANBOYS).' },
  { subject: 'PAK', front: 'Objectives Resolution date & PM?', back: '12 March 1949, presented by Prime Minister Liaquat Ali Khan.' },
  { subject: 'PAK', front: 'Western rivers allocated to Pakistan in 1960 IWT?', back: 'Indus, Jhelum, and Chenab.' },
];

export const X16_FORMULAS: Formula[] = [
  { s: 'Math', t: 'Calculus', n: 'Fundamental theorem of calculus', e: '$\\int_a^b f(x)\\,dx = F(b) - F(a)$' },
  { s: 'Math', t: 'Calculus', n: 'Integration by parts', e: '$\\int u\\,dv = uv - \\int v\\,du$' },
  { s: 'Math', t: 'Calculus', n: 'Standard sine limit', e: '$\\lim_{\\theta \\to 0} \\frac{\\sin\\theta}{\\theta} = 1$' },
  { s: 'Math', t: 'Algebra', n: 'Euler’s complex exponential', e: '$e^{i\\theta} = \\cos\\theta + i\\sin\\theta$' },
  { s: 'Math', t: 'Analytic', n: 'Point-to-line perpendicular distance', e: '$d = \\frac{|ax_1 + by_1 + c|}{\\sqrt{a^2 + b^2}}$' },
  { s: 'Math', t: 'Vectors', n: 'Scalar dot product angle', e: '$\\vec{A}\\cdot\\vec{B} = |A||B|\\cos\\theta$' },
  { s: 'Math', t: 'Probability', n: 'Bayes’ theorem', e: '$P(A\\mid B) = \\frac{P(B\\mid A)\\,P(A)}{P(B)}$' },
  { s: 'Physics', t: 'Electrostatics', n: 'Coulomb’s force magnitude', e: '$F = \\frac{1}{4\\pi\\varepsilon_0}\\frac{q_1 q_2}{r^2}$' },
  { s: 'Physics', t: 'Electromagnetism', n: 'Lorentz magnetic force', e: '$\\vec{F} = q(\\vec{v} \\times \\vec{B})$' },
  { s: 'Physics', t: 'Quantum', n: 'Photoelectric kinetic energy', e: '$K_{\\max} = hf - \\phi_0$' },
  { s: 'Physics', t: 'Quantum', n: 'Compton wavelength shift', e: '$\\Delta\\lambda = \\frac{h}{m_e c}(1 - \\cos\\theta)$' },
  { s: 'Physics', t: 'Nuclear', n: 'Radioactive exponential decay', e: '$N(t) = N_0\\,e^{-\\lambda t},\\; T_{1/2} = \\frac{\\ln 2}{\\lambda}$' },
  { s: 'Physics', t: 'AC Circuits', n: 'Series RLC resonance frequency', e: '$f_r = \\frac{1}{2\\pi\\sqrt{LC}}$' },
  { s: 'Physics', t: 'Relativity', n: 'Mass–energy equivalence', e: '$E = \\gamma m_0 c^2 = \\frac{m_0 c^2}{\\sqrt{1 - v^2/c^2}}$' },
  { s: 'CS', t: 'Complexity', n: 'Binary tree max nodes at height $h$', e: '$N_{\\max} = 2^{h+1} - 1$' },
  { s: 'CS', t: 'Complexity', n: 'Divide-and-conquer merge recurrence', e: '$T(n) = 2T(n/2) + cn = \\Theta(n\\log n)$' },
  { s: 'CS', t: 'Logic', n: 'De Morgan NAND equivalence', e: '$\\overline{A \\cdot B} = \\overline{A} + \\overline{B}$' },
  { s: 'CS', t: 'Logic', n: 'Full-adder sum & carry', e: '$S = A\\oplus B\\oplus C_{\\text{in}},\\; C_{\\text{out}} = AB + C_{\\text{in}}(A\\oplus B)$' },
  { s: 'CS', t: 'Networks', n: 'Shannon–Hartley channel capacity', e: '$C = B \\log_2\\left(1 + \\frac{S}{N}\\right)$' },
  { s: 'CS', t: 'Data', n: 'Two’s complement signed $n$-bit range', e: '$[-2^{n-1},\\; 2^{n-1} - 1]$' },
  { s: 'CS', t: 'Graphics', n: 'Uncompressed RGB bitmap size', e: '$\\text{Bytes} = W \\times H \\times 3$' },
];

export const X16_GLOSSARY: Term[] = [
  { s: 'CS', t: 'Memoization', d: 'Caching results of pure recursive subcalls in a lookup table so overlapping subproblems compute only once.' },
  { s: 'CS', t: 'Idempotency', d: 'Property where repeating the same operation or HTTP request leaves final state identical to running it once.' },
  { s: 'CS', t: 'Latency vs Throughput', d: 'Latency is time per single request ($\\text{ms}$); throughput is total completed requests per second.' },
  { s: 'CS', t: 'Normalization (3NF)', d: 'Structuring relational tables to eliminate redundant data and transitive non-key dependencies cleanly.' },
  { s: 'PHY', t: 'Stopping potential', d: 'Minimum reverse voltage $V_0$ that halts the most energetic photoelectrons ($K_{\\max} = e V_0$).' },
  { s: 'PHY', t: 'Half-life', d: 'Time interval $T_{1/2} = \\frac{\\ln 2}{\\lambda}$ needed for half the unstable nuclei in a sample to decay.' },
  { s: 'PHY', t: 'Impedance', d: 'Total AC opposition combining resistance and net reactance: $Z = \\sqrt{R^2 + (X_L - X_C)^2}$.' },
  { s: 'PHY', t: 'Blackbody radiation', d: 'Ideal thermal spectrum emitted solely according to surface temperature $T$, motivating Planck’s quantum $E = hf$.' },
  { s: 'MATH', t: 'Determinant', d: 'Scalar $\\det(A)$ measuring oriented area/volume scaling; invertible matrices satisfy $\\det(A) \\neq 0$.' },
  { s: 'MATH', t: 'Antiderivative', d: 'Any differentiable function $F(x)$ satisfying $F\'(x) = f(x)$ on an interval.' },
  { s: 'MATH', t: 'Eccentricity', d: 'Ratio $e = c/a$ classifying conics: circle ($0$), ellipse ($0 < e < 1$), parabola ($1$), hyperbola ($e > 1$).' },
  { s: 'MATH', t: 'Critical point', d: 'Interior domain point where derivative $f\'(x) = 0$ or is undefined — primary candidate for local extrema.' },
  { s: 'ENG', t: 'Alliteration', d: 'Repetition of initial consonant sounds across adjacent or closely spaced words for poetic rhythm.' },
  { s: 'ENG', t: 'Juxtaposition', d: 'Placing two contrasting ideas, scenes, or images side by side to sharpen comparison.' },
  { s: 'ENG', t: 'Syntax', d: 'Grammar rules governing how words and clauses combine to form clear, natural sentences.' },
  { s: 'ENG', t: 'Dangling modifier', d: 'Descriptive phrase lacking a clear grammatical subject in the main clause (“Walking home, the sky darkened”).' },
  { s: 'PAK', t: 'NFC Award', d: 'National Finance Commission formula distributing divisible federal taxes among Pakistan’s federation and provinces.' },
  { s: 'PAK', t: 'Alluvial soil', d: 'Fertile silt deposited across Punjab and Sindh plains by the Indus and its tributaries over millennia.' },
  { s: 'PAK', t: 'Durand Line', d: 'Roughly $2,640\\text{ km}$ western international border delimited in 1893 between Pakistan and Afghanistan.' },
  { s: 'PAK', t: 'Karez system', d: 'Traditional underground gravity-fed irrigation channels in Balochistan minimising desert evaporation losses.' },
];

export const X16_FACTS: Fact[] = [
  { id: 'f16_1', topic: 'Math', text: 'Euclid proved around 300 BCE that primes never end: multiplying any finite prime list and adding 1 yields a number divisible by none of them.' },
  { id: 'f16_2', topic: 'Science', text: 'Each second, nuclear fusion inside the Sun converts roughly 600 million tonnes of hydrogen into helium, releasing radiant energy via E = mc².' },
  { id: 'f16_3', topic: 'Computing', text: 'Git stores file snapshots using SHA-1/SHA-256 content hashes so even changing one comma generates an entirely new commit digest.' },
  { id: 'f16_4', topic: 'Space', text: 'Neptune takes nearly 165 Earth years to orbit the Sun once, having completed its first full orbit since discovery in 2011.' },
  { id: 'f16_5', topic: 'Body & Mind', text: 'Explaining a new concept aloud to an imagined student (the Feynman Technique) rapidly exposes missing logical links before exam day.' },
  { id: 'f16_6', topic: 'History', text: 'Muhammad ibn Musa al-Khwarizmi’s 9th-century treatise on balancing equations gave the world the word “algebra” and “algorithm”.' },
  { id: 'f16_7', topic: 'Nature', text: 'Honeybees solve efficient foraging routes between flower patches using spatial memory and the waggle dance to share solar bearings.' },
  { id: 'f16_8', topic: 'Math', text: 'A regular 17-sided polygon (heptadecagon) was famously proved compass-and-straightedge constructible by 19-year-old Carl Friedrich Gauss in 1796.' },
  { id: 'f16_9', topic: 'Science', text: 'Piezoelectric crystals like quartz generate a precise electric voltage when squeezed—and vibrate reliably at fixed frequencies inside wristwatches.' },
  { id: 'f16_10', topic: 'Computing', text: 'Bloom filters test set membership in fixed space with zero false negatives, trading a tunable tiny false-positive rate for speed.' },
  { id: 'f16_11', topic: 'Space', text: 'Sunlight takes about 43 minutes to reach Jupiter and over 5 hours to reach Pluto at light speed.' },
  { id: 'f16_12', topic: 'Body & Mind', text: 'Even a 10-minute brisk walk after focused revision boosts hippocampal blood flow and helps consolidate memory traces.' },
  { id: 'f16_13', topic: 'History', text: 'Mohenjo-daro featured covered brick drainage networks, standardized baked-brick ratios (1:2:4), and granaries over 4,500 years ago.' },
  { id: 'f16_14', topic: 'Nature', text: 'Mycorrhizal fungal threads beneath forest floors trade phosphorus and water between tree roots in symbiotic underground networks.' },
  { id: 'f16_15', topic: 'Science', text: 'Polaroid sunglasses block horizontal glare reflected off wet roads by transmitting mostly vertically polarized light waves.' },
];

export const X16_QUOTES: Quote[] = [
  { id: 'q16_1', theme: 'Learning', text: 'Study without desire spoils the memory, and it retains nothing that it takes in.', by: 'Leonardo da Vinci' },
  { id: 'q16_2', theme: 'Effort', text: 'Fall seven times, stand up eight.', by: 'Japanese Proverb' },
  { id: 'q16_3', theme: 'Wisdom', text: 'The beginning of wisdom is the definition of terms.', by: 'Socrates (attributed)' },
  { id: 'q16_4', theme: 'Focus', text: 'Concentrate all your thoughts upon the work at hand. The sun’s rays do not burn until brought to a focus.', by: 'Alexander Graham Bell' },
  { id: 'q16_5', theme: 'Courage', text: 'Do one thing every day that challenges your comfort zone.', by: 'Eleanor Roosevelt (paraphrased)' },
  { id: 'q16_6', theme: 'Learning', text: 'Tell me and I forget, teach me and I may remember, involve me and I learn.', by: 'Xunzi / Benjamin Franklin (attributed)' },
  { id: 'q16_7', theme: 'Wisdom', text: 'He who has a why to live can bear almost any how.', by: 'Friedrich Nietzsche' },
  { id: 'q16_8', theme: 'Effort', text: 'Genius is one percent inspiration and ninety-nine percent perspiration.', by: 'Thomas Edison' },
  { id: 'q16_9', theme: 'Focus', text: 'Starve your distractions; feed your focus.', by: 'Modern Study Maxim' },
  { id: 'q16_10', theme: 'Learning', text: 'If you cannot explain it simply, you do not understand it well enough.', by: 'Physics Pedagogical Maxim' },
  { id: 'q16_11', theme: 'Courage', text: 'Start where you are. Use what you have. Do what you can.', by: 'Arthur Ashe' },
  { id: 'q16_12', theme: 'Wisdom', text: 'Precision of language begins with clarity of thought.', by: 'Classical Maxim' },
  { id: 'q16_13', theme: 'Effort', text: 'Small daily improvements over time lead to quiet mastery.', by: 'Robin Sharma' },
  { id: 'q16_14', theme: 'Focus', text: 'One focused hour with phone away outweighs three fragmented hours.', by: 'Deep Work Principle' },
  { id: 'q16_15', theme: 'Learning', text: 'Mistakes discovered during practice are tuition paid once instead of marks lost twice.', by: 'NOVA Study Coach' },
];

export const X16_GK_ITEMS: GkEntry[] = [
  {
    id: 'gk16_makran_highway', cat: 'Pakistan GK',
    q: 'Coastal highway linking Karachi to Gwadar along Balochistan’s Makran shore',
    a: 'Makran Coastal Highway (N-10), stretching roughly 653 km past Kund Malir, Hingol National Park, Ormara, Pasni, and Gwadar.',
    examTip: 'Completed in 2004, N-10 cut Karachi–Gwadar road travel from nearly two days to ~7 hours.',
    tags: ['makran', 'n10', 'balochistan', 'highway'],
  },
  {
    id: 'gk16_mangroves_delta', cat: 'Pakistan GK',
    q: 'Largest arid-climate mangrove forest delta in Pakistan',
    a: 'Indus River Delta along Thatta and Badin coasts (Sindh), dominated by Avicennia marina (“Timar”).',
    examTip: 'Protects Karachi and coastal Sindh from cyclones and serves as fish nurseries.',
    tags: ['indus delta', 'mangroves', 'sindh', 'ecology'],
  },
  {
    id: 'gk16_karakoram_highway', cat: 'Pakistan GK',
    q: 'High-altitude highway connecting Hasan Abdal to Khunjerab Pass on the China border',
    a: 'Karakoram Highway (KKH / N-35), crossing Khunjerab Pass at ~4,693 m elevation—among the world’s highest paved border crossings.',
    examTip: 'Completed jointly by Pakistan and China in 1978–79 along historic Silk Road valleys.',
    tags: ['kkh', 'khunjerab', 'china', 'gilgit'],
  },
  {
    id: 'gk16_eco_org', cat: 'Organisations',
    q: 'What does ECO stand for, and where is its secretariat located?',
    a: 'Economic Cooperation Organization — founded in 1985 by Pakistan, Iran, and Turkiye (succeeding RCD), expanded to 10 member states; Secretariat in Tehran, Iran.',
    examTip: 'Pakistan co-founded both RCD (1964) and ECO (1985).',
    tags: ['eco', 'tehran', 'pakistan', 'trade'],
  },
  {
    id: 'gk16_sco_pakistan', cat: 'Organisations',
    q: 'Year Pakistan became a full member of the Shanghai Cooperation Organisation (SCO)',
    a: 'June 2017 (Astana Summit, Kazakhstan), alongside India, expanding SCO regional security & economic cooperation.',
    examTip: 'SCO secretariat sits in Beijing; Pakistan hosted the SCO Heads of Government summit in Islamabad in October 2024.',
    tags: ['sco', '2017', 'astana', 'diplomacy'],
  },
  {
    id: 'gk16_suez_panama', cat: 'World Geography',
    q: 'Strategic canals connecting Europe–Asia and Atlantic–Pacific shipping routes',
    a: 'Suez Canal (Egypt, opened 1869) links the Mediterranean and Red Seas; Panama Canal (opened 1914) cuts across Central America linking the Atlantic and Pacific Oceans.',
    examTip: 'Strait of Malacca and Strait of Hormuz are natural chokepoints; Suez and Panama are artificial canals.',
    tags: ['suez', 'panama', 'maritime', 'geography'],
  },
  {
    id: 'gk16_jwst_orbit', cat: 'Science & Space',
    q: 'Where does the James Webb Space Telescope (JWST) orbit to observe infrared deep space?',
    a: 'Near the Sun–Earth L2 Lagrange point, about 1.5 million km beyond Earth away from the Sun.',
    examTip: 'Five-layer kapton sunshield keeps JWST’s infrared sensors near 40 K (~ −233 °C).',
    tags: ['jwst', 'l2', 'space', 'infrared'],
  },
  {
    id: 'gk16_cern_physics', cat: 'Science & Space',
    q: 'Location and role of CERN (European Organization for Nuclear Research)',
    a: 'Meyrin near Geneva (Swiss–French border), operating the 27 km Large Hadron Collider (LHC) where the Higgs boson was confirmed in 2012 and the World Wide Web was invented by Tim Berners-Lee (1989).',
    examTip: 'Pakistan holds Associate Member status at CERN (joined 2015).',
    tags: ['cern', 'geneva', 'lhc', 'higgs'],
  },
  {
    id: 'gk16_1973_const', cat: 'History & Milestones',
    q: 'Key enactment and enforcement dates of Pakistan’s 1973 Constitution',
    a: 'Adopted by the National Assembly on 10 April 1973, authenticated 12 April 1973, and enforced on 14 August 1973.',
    examTip: 'Remember: enacted April 1973, came into force Independence Day 14 August 1973.',
    tags: ['1973', 'constitution', '14 august', 'pakistan'],
  },
  {
    id: 'gk16_first_programmer', cat: 'Honours & Records',
    q: 'Who wrote the first published computer algorithm for Charles Babbage’s Analytical Engine (1843)?',
    a: 'Ada Lovelace, who outlined a step-by-step algorithm to compute Bernoulli numbers and envisioned machines manipulating music and symbols beyond arithmetic.',
    examTip: 'The US DoD language Ada (1980s) was named in her honour.',
    tags: ['ada lovelace', 'babbage', 'algorithm', 'computing'],
  },
];

export const X16_GK_CAPITALS: GkCapital[] = [
  { country: 'Finland', capital: 'Helsinki', currency: 'Euro (EUR)', region: 'Europe', note: 'Known as “Land of a Thousand Lakes”' },
  { country: 'Switzerland', capital: 'Bern', currency: 'Swiss Franc (CHF)', region: 'Europe', note: 'De facto federal city; Geneva & Zurich are larger commercial hubs' },
  { country: 'Kazakhstan', capital: 'Astana', currency: 'Kazakhstani Tenge (KZT)', region: 'Asia', note: 'World’s largest landlocked country by area' },
  { country: 'Kenya', capital: 'Nairobi', currency: 'Kenyan Shilling (KES)', region: 'Africa', note: 'Hosts UNEP & UN-Habitat headquarters' },
  { country: 'Chile', capital: 'Santiago', currency: 'Chilean Peso (CLP)', region: 'Americas', note: 'Borders Andes mountains & Atacama Desert' },
  { country: 'New Zealand', capital: 'Wellington', currency: 'New Zealand Dollar (NZD)', region: 'Oceania', note: 'World’s southernmost sovereign national capital' },
];

export const X16_GK_MCQS: GkMcq[] = [
  { cat: 'Pakistan GK', q: 'Which National Highway connects Hasan Abdal to the Pakistan–China Khunjerab Pass?', o: ['N-5 (GT Road)', 'N-10 (Makran Coastal)', 'N-35 (Karakoram Highway)', 'N-55 (Indus Highway)'], a: 2, why: 'The Karakoram Highway is designated N-35 in Pakistan.' },
  { cat: 'Organisations', q: 'Pakistan became a full member of the Shanghai Cooperation Organisation (SCO) in:', o: ['2001', '2011', '2017', '2022'], a: 2, why: 'Pakistan and India joined SCO as full members at the June 2017 Astana Summit.' },
  { cat: 'World Geography', q: 'Which city serves as the de facto federal capital of Switzerland?', o: ['Geneva', 'Zurich', 'Basel', 'Bern'], a: 3, why: 'Bern hosts Switzerland’s parliament and federal council, though Zurich and Geneva are better known internationally.' },
  { cat: 'World Geography', q: 'Which artificial waterway joins the Mediterranean Sea directly to the Red Sea?', o: ['Panama Canal', 'Suez Canal', 'Kiel Canal', 'Strait of Malacca'], a: 1, why: 'Egypt’s Suez Canal links Port Said on the Mediterranean with Suez on the Red Sea.' },
  { cat: 'Science & Space', q: 'Where did Tim Berners-Lee invent the World Wide Web in 1989?', o: ['NASA JPL', 'CERN Geneva', 'MIT Media Lab', 'ESA Kourou'], a: 1, why: 'Tim Berners-Lee proposed hypertext information sharing at CERN in 1989.' },
  { cat: 'History & Milestones', q: 'On which exact date did Pakistan’s 1973 Constitution come into force?', o: ['23 March 1973', '10 April 1973', '14 August 1973', '6 September 1973'], a: 2, why: 'Passed on 10 April 1973, the 1973 Constitution took legal effect on 14 August 1973.' },
  { cat: 'Honours & Records', q: 'Which is the largest landlocked country in the world by surface area?', o: ['Mongolia', 'Kazakhstan', 'Bolivia', 'Ethiopia'], a: 1, why: 'Kazakhstan covers ~2.72 million km² across Central Asia without direct ocean coastline.' },
  { cat: 'Science & Space', q: 'Around which gravitational balance point does the James Webb Space Telescope orbit?', o: ['Low Earth Orbit (400 km)', 'Geostationary Orbit', 'Sun–Earth L2 Lagrange Point', 'Lunar Polar Orbit'], a: 2, why: 'JWST orbits Sun–Earth L2 (~1.5 million km from Earth) to stay shielded from Earth/Sun infrared heat.' },
];

export const X16_RIDDLES: Riddle[] = [
  { id: 'r16_1', kind: 'Math & Logic', q: 'What positive number is equal to half of its own square?', a: '$2$ (since $\\frac{2^2}{2} = 2$)', hint: 'Solve $x = x^2 / 2$ for $x > 0$.' },
  { id: 'r16_2', kind: 'Math & Logic', q: 'Three light switches outside a closed room control three incandescent bulbs inside. You may enter once. How do you identify all three?', a: 'Turn Switch 1 on for 5 minutes, switch it off, turn Switch 2 on, then enter: lit = Switch 2, warm dark = Switch 1, cold dark = Switch 3.', hint: 'Incandescent bulbs give off heat as well as light.' },
  { id: 'r16_3', kind: 'Math & Logic', q: 'A digital clock displays 12:21. What is the very next palindromic time?', a: '13:31 (24-hour) or 1:01 (12-hour)', hint: 'Reads the same forwards and backwards.' },
  { id: 'r16_4', kind: 'Math & Logic', q: 'How can two mothers and two daughters divide three apples equally so each gets one whole apple?', a: 'They are grandmother, mother, and daughter — three people total.', hint: 'One person wears two family labels.' },
  { id: 'r16_5', kind: 'Computer Science', q: 'I have zero memory of my own when empty, always serve the earliest arrival first, and manage print jobs and BFS graph waves. What am I?', a: 'A Queue (FIFO)', hint: 'First-In, First-Out.' },
  { id: 'r16_6', kind: 'Computer Science', q: 'I change any file of any size into a fixed-length fingerprint so even a single flipped bit alters half my digits. What am I?', a: 'A cryptographic hash function (e.g. SHA-256)', hint: 'Avalanche effect + one-way digest.' },
  { id: 'r16_7', kind: 'Computer Science', q: 'Flip one binary bit inside `0100 0001` (65, ASCII `A`) to turn it into lowercase `a` (97). Which bit flips?', a: 'The $2^5 = 32$ bit (`0110 0001`).', hint: 'Notice $97 - 65 = 32$.' },
  { id: 'r16_8', kind: 'Computer Science', q: 'Why do programmers often confuse Halloween (Oct 31) with Christmas (Dec 25)?', a: 'Because `31` in octal equals $3 \\times 8 + 1 = 25$ in decimal!', hint: 'Oct vs Dec stands for base 8 vs base 10.' },
  { id: 'r16_9', kind: 'Word', q: 'I pass before the sun yet cast no shadow anywhere on Earth. What am I?', a: 'The wind', hint: 'Invisible moving air.' },
  { id: 'r16_10', kind: 'Word', q: 'What word contains all 26 letters inside it conceptually, even though it only spells seven?', a: 'Letters (or Alphabet / Mailbox)', hint: 'Read “letters” literally.' },
  { id: 'r16_11', kind: 'Word', q: 'The more of me you take while studying, the more you leave behind on paper. What am I?', a: 'Notes / Footsteps', hint: 'Think of footsteps or revision notes.' },
  { id: 'r16_12', kind: 'Word', q: 'What English word sounds identical whether you remove one letter, four letters, or all of them except the first?', a: 'Queue (`Q`)', hint: 'Starts with Q.' },
];

export const X16_BOOKS: Book[] = [
  {
    id: 'b16_1', title: 'How to Solve It', author: 'George Pólya', year: 1945, cat: 'Science & Math', level: 'Medium',
    blurb: 'Timeless four-step problem-solving heuristic for tackling unfamiliar math and physics proofs.',
    summary: 'Mathematician George Pólya breaks seemingly intimidating problems into four universal phases: understand what is unknown and given, devise a plan using simpler analogies or working backwards, execute carefully step by step, and look back to verify units, edge cases, and generalizations.',
    ideas: ['Always separate given data, unknowns, and constraints cleanly before calculating.', 'Try solving an easier special case ($n=1, 2$) to spot a general pattern.', 'Check dimensions, symmetry, and limiting behaviour at the end.', 'Ask “Can I use this method on a related problem?” to cement mastery.'],
    takeaway: 'Write “Given / Required / Plan / Check” on every HSSC-II numerical problem this week.',
    fit: 'Directly lifts board exam marks in Mathematics, Physics, and CS algorithm questions.',
  },
  {
    id: 'b16_2', title: 'A Mind for Numbers', author: 'Barbara Oakley', year: 2014, cat: 'Learning & Study', level: 'Easy',
    blurb: 'Practical guide on switching between focused problem grinding and diffuse background insight.',
    summary: 'Drawn from engineering teaching and neuroscience, Oakley explains why rereading creates the “illusion of competence,” how chunking formulas makes complex problems effortless, and why stepping away for a walk activates diffuse-mode insight when stuck.',
    ideas: ['Alternate 25-minute focused study blocks with brief diffuse breaks when stuck.', 'Chunk step sequences through recall instead of passively highlighting solutions.', 'Beat procrastination by focusing on process (25 minutes) rather than product (finishing whole chapter).', 'Tackle the hardest problem first when fresh so diffuse thinking incubates in the background.'],
    takeaway: 'Before checking a worked answer, stare at a blank page for 3 minutes to attempt step 1 yourself.',
    fit: 'Pairs naturally with NOVA Pomodoro, Focus Sessions, and SRS Flashcards.',
  },
  {
    id: 'b16_3', title: 'Deep Work', author: 'Cal Newport', year: 2016, cat: 'Mindset & Habits', level: 'Easy',
    blurb: 'Why distraction-free concentration is a rare, trainable competitive superpower.',
    summary: 'Newport argues that shallow notification checking leaves “attention residue” that severely lowers cognitive output long after closing social apps. Scheduling uninterrupted focus blocks with clear shutdown rituals achieves more high-value learning in far less total time.',
    ideas: ['Every quick phone glance imposes lingering attention residue for minutes afterward.', 'Schedule specific distraction-free study blocks rather than waiting for motivation.', 'Embrace boredom between tasks instead of reaching reflexively for feeds.', 'Track deeply focused hours weekly alongside test scores.'],
    takeaway: 'Leave your phone in another room during two 45-minute study blocks today.',
    fit: 'Strengthens Exam Season “Grinding” mode and Study Sessions consistency.',
  },
  {
    id: 'b16_4', title: 'Clean Code (Core Principles)', author: 'Robert C. Martin', year: 2008, cat: 'Computing & Tech', level: 'Medium',
    blurb: 'Software craft guide on meaningful names, tiny single-purpose functions, and readable modules.',
    summary: 'Even student Python and JavaScript scripts quickly become fragile when variables are named x1 or functions mix I/O with calculation. Clear intention-revealing names, shallow nesting via early returns, and focused helper functions make debugging dramatic orders of magnitude easier.',
    ideas: ['Code is read 10x more often than it is written—name variables clearly.', 'Give every function one crisp job and return early on edge cases.', 'Avoid magic numbers; pull named constants out at the top.', 'Verify changes immediately with small automated tests.'],
    takeaway: 'Rename confusing one-letter variables in one of your Python Practice Lab scripts today.',
    fit: 'Improves CS modular programming, practical exams, and engineering readiness.',
  },
  {
    id: 'b16_5', title: 'The Feynman Lectures (Selection Guides)', author: 'Richard P. Feynman', year: 1964, cat: 'Science & Math', level: 'Deep',
    blurb: 'Physical intuition linking everyday phenomena cleanly to conservation laws and waves.',
    summary: 'Across mechanics, electromagnetism, and quantum behaviour, Feynman teaches students to visualize fields, superposition, and conservation principles physically rather than blindly memorizing disconnected formulas.',
    ideas: ['Energy conservation unifies mechanics, circuits, and thermodynamics across chapters.', 'Visualizing electric & magnetic field lines clarifies induction instantly.', 'Question every assumption: test limiting cases where variables approach zero or infinity.'],
    takeaway: 'Pick one Physics formula and explain physically what happens when each variable doubles or drops to zero.',
    fit: 'Turns Physics formulas from rote strings into vivid mental models.',
  },
  {
    id: 'b16_6', title: 'Essentialism: The Disciplined Pursuit of Less', author: 'Greg McKeown', year: 2014, cat: 'Mindset & Habits', level: 'Easy',
    blurb: 'Focus energy on the vital few high-impact tasks instead of spreading yourself thin.',
    summary: 'McKeown reminds busy students and builders that trying to chase everything yields tiny progress in all directions. Identifying the few truly high-leverage priorities—and saying polite no to low-value noise—creates room for calm excellence.',
    ideas: ['Separate the vital few syllabus weightage topics from low-return busywork.', 'Say no gracefully to distractions during peak exam windows.', 'Protect sleep as a performance multiplier, not an afterthought.'],
    takeaway: 'Write down your single top priority for tomorrow tonight before sleeping.',
    fit: 'Matches NOVA Daily Focus and Smart Exam Readiness priorities.',
  },
];

export const X16_CAREERS: Career[] = [
  {
    id: 'c16_soc_analyst', title: 'SOC / Defensive Cybersecurity Analyst', tags: ['secure', 'data', 'build'],
    what: 'Monitors networks, investigates alerts, hardens endpoints, and builds defensive detection rules against breaches.',
    skills: ['TCP/IP, DNS & HTTP packet analysis', 'Linux & scripting (Python/Bash)', 'Threat modelling & incident triage', 'PECA / compliance awareness'],
    path: ['BS Cybersecurity / CS (4 yrs)', 'Defensive lab practice (TryHackMe/CTFs)', 'SOC Tier-1 internship → Threat Hunter'],
    prepNow: ['Master every card in NOVA Cyber Hub', 'Practise network troubleshooting & binary subnetting'], tests: ['FAST / NUST NET / Air University / COMSATS entry tests'],
  },
  {
    id: 'c16_ml_engineer', title: 'Applied Machine Learning Engineer', tags: ['data', 'build', 'research'],
    what: 'Builds, evaluates, and deploys predictive models for computer vision, language tools, healthcare, and robotics.',
    skills: ['Linear algebra, calculus & probability', 'Python (NumPy/PyTorch) & data cleaning', 'Evaluation metrics & overfitting control', 'Model deployment engineering'],
    path: ['BS AI / Data Science / CS', 'Reproduce small papers + clean datasets', 'ML Research / Engineering internship'],
    prepNow: ['Build deep intuition for vectors, derivatives & Bayes’ theorem', 'Complete NOVA Python Practice challenges'], tests: ['NET / FAST / GIKI / ITU entry tests'],
  },
  {
    id: 'c16_embedded_iot', title: 'Embedded Systems & Robotics Engineer', tags: ['hardware', 'build', 'design'],
    what: 'Programs microcontrollers and sensor-actuator control loops powering drones, medical gear, and smart grids.',
    skills: ['C/C++ & Python hardware interfacing', 'Circuit physics, PWM & ADC signals', 'Digital logic & RTOS basics', 'Multimeter debugging'],
    path: ['BS Computer Engineering / Electrical Engineering / Mechatronics', 'Arduino/ESP32 robotics projects', 'Hardware engineering role'],
    prepNow: ['Connect Physics circuits & ICS Logic Gates directly', 'Keep a clean schematic notebook'], tests: ['ECAT / NET / GIKI / PIEAS'],
  },
  {
    id: 'c16_quantitative_analyst', title: 'Quantitative Finance & Risk Analyst', tags: ['data', 'business', 'research'],
    what: 'Applies probability, calculus, and numerical simulation to model market risk, pricing, and economic decisions.',
    skills: ['Probability & stochastic thinking', 'Linear algebra & optimization', 'Python / SQL quantitative analysis', 'Clear risk communication'],
    path: ['BS Mathematics / Economics & Data Science / CS', 'Statistical modelling projects', 'Treasury, fintech or analytics internship'],
    prepNow: ['Master Permutations, Probability & Matrices in Math', 'Practise clean spreadsheet & Python calculations'], tests: ['LUMS LCAT / IBA / NUST / FAST'],
  },
  {
    id: 'c16_cloud_devops', title: 'Cloud Infrastructure & DevOps Engineer', tags: ['build', 'secure', 'data'],
    what: 'Automates reliable software builds, backups, observability, and zero-downtime cloud deployments.',
    skills: ['Linux shell, Git & CI/CD pipelines', 'Containers, DNS & TLS security', 'Scripting & automated verification', 'Incident postmortems'],
    path: ['BS CS / SE', 'Automate tests & build pipelines for personal projects', 'Site Reliability / Cloud internship'],
    prepNow: ['Learn terminal file permissions & version control hygiene', 'Understand TCP/HTTP/DNS fundamentals'], tests: ['University CS/SE entry tests'],
  },
  {
    id: 'c16_ux_researcher', title: 'Human–Computer Interaction (HCI) Specialist', tags: ['design', 'people', 'research'],
    what: 'Studies how real humans navigate software and shapes clear, inclusive, accessible interfaces.',
    skills: ['Usability testing & cognitive ergonomics', 'Accessible contrast & keyboard flows', 'Rapid prototyping & UI architecture', 'Qualitative + quantitative analysis'],
    path: ['BS CS / HCI / Product Design', 'Redesign everyday student tools for accessibility', 'Product design or UX research internship'],
    prepNow: ['Study ICS Unit 1 HCI usability & accessibility principles', 'Audit contrast and clarity in apps you use'], tests: ['University CS/Design entry tests + portfolio'],
  },
];

export const X16_CYBER: CyberTechnique[] = [
  { t: 'Credential reuse cascade', c: 'Passwords', d: 'Using one password across school portals and shopping sites turns one third-party leak into full takeover.', fix: 'Unique passphrase per account + offline password manager' },
  { t: 'Lookalike homograph domains', c: 'Phishing', d: 'Unicode characters from other scripts mimic ASCII domain letters subtly inside fake login URLs.', fix: 'Rely on trusted bookmarks & inspect domain punycode carefully' },
  { t: 'Rogue USB charging / juice jacking', c: 'Mobile', d: 'Untrusted public USB kiosks can attempt data connections while supplying power.', fix: 'Use your own AC wall adapter or charge-only USB cables' },
  { t: 'Outdated router firmware', c: 'Network', d: 'Unpatched home routers expose admin panels or UPnP ports on the internet.', fix: 'Change default router admin credentials, disable WPS & apply updates' },
  { t: 'Malicious browser extension creep', c: 'Web', d: '“Free theme/PDF” extensions request “read and change all data on websites you visit”.', fix: 'Install only strictly vetted minimal extensions; audit permissions monthly' },
  { t: 'Voice-cloning impersonation scam', c: 'Social eng.', d: 'Short synthetic voice clips mimic relatives asking urgently for money transfers.', fix: 'Use a pre-agreed family safeword & call back on the real saved contact' },
  { t: 'Unverified APK sideloading', c: 'Malware', d: 'Cracked or modded app APKs often hide spyware alongside normal features.', fix: 'Verify signatures/SHA-256 hashes & install only from trusted releases' },
  { t: 'Plaintext backup exposure', c: 'Defence', d: 'Unencrypted exports sent over chat stay readable on servers forever.', fix: 'Encrypt sensitive exports with strong passphrases (like NOVA AppLock AES-GCM)' },
];

export const X16_PSYCH: PsychItem[] = [
  { t: 'Attention residue effect', c: 'Effect', d: 'Switching quickly from social feeds back to study leaves part of working memory stuck on the previous task.' },
  { t: 'Interleaving discrimination boost', c: 'Effect', d: 'Mixing chapter problems teaches you how to choose the right formula—matching real mixed exam papers.' },
  { t: 'Generation effect', c: 'Effect', d: 'Wrestling briefly to generate an answer before peeking strengthens memory far more than fluent reading.' },
  { t: 'Sunk-cost fallacy', c: 'Bias', d: 'Persisting in a broken study timetable solely because you already spent two weeks building it.' },
  { t: 'Base-rate neglect', c: 'Bias', d: 'Judging risk from vivid anecdotes while ignoring actual statistical probabilities.' },
  { t: 'Curse of knowledge', c: 'Bias', d: 'Once we grasp a step ourselves, we forget how confusing an unexplained jump looks to first-time readers.' },
  { t: 'Implementation intentions (“If–Then” plans)', c: 'Experiment', d: 'Writing “At 7 PM at my desk, I will do 15 Physics MCQs” dramatically doubles follow-through rates.' },
  { t: 'Metacognitive calibration gap', c: 'Bias', d: 'Checking answers straight after reading notes inflates confidence compared to blind delayed recall.' },
];

export const X16_VIRTUES = [
  { t: 'تثبّت (Verification)', d: 'Checking claims and numbers calmly against solid evidence before repeating or acting on them.' },
  { t: 'وقار (Dignified composure)', d: 'Staying steady, courteous, and focused even under high exam-hall or team pressure.' },
  { t: 'انکساری (Intellectual humility)', d: 'Admitting “I need to check that” quickly so genuine learning replaces bluffing.' },
];

export const X16_VICES = [
  { t: 'تکبّرِ علمی (Intellectual arrogance)', d: 'Refusing to test blind spots because past marks felt comfortable.' },
  { t: 'حسد (Envy)', d: 'Resenting a peer’s hard-won progress instead of learning good habits from them.' },
  { t: 'تأخیر پسندی (Chronic procrastination)', d: 'Delaying intimidating starting steps until panic squeezes out understanding.' },
];

export const X16_LEGAL_MYTHS = [
  { myth: 'Adding “for educational purposes” on unauthorized data scraping automatically makes it lawful.', fact: 'Unauthorized access or harvesting protected private systems remains unlawful regardless of intent disclaimers.' },
  { myth: 'Screenshots sent once in ephemeral chats leave no record anywhere.', fact: 'Recipients can save, photograph, or mirror media, and servers/logs may retain metadata.' },
];

export const X16_ETHIC_SCENARIOS = [
  {
    sit: 'A study group circulates an unverified rumor that tomorrow’s board paper was postponed.',
    opts: ['Forward it to 50 friends immediately', 'Check official FBISE website announcements calmly first before sharing anything', 'Delete your notes in panic'],
    best: 1,
    why: 'Verifying official primary notices prevents false panic and stops misinformation fast.',
  },
  {
    sit: 'You built a useful study script using open-source code snippets under an MIT license.',
    opts: ['Strip the author credit so teachers think you wrote 100% alone', 'Preserve the MIT copyright attribution cleanly and explain which parts you authored yourself', 'Hide the source code'],
    best: 1,
    why: 'Transparent attribution honours open-source licenses and demonstrates mature engineering integrity.',
  },
];
