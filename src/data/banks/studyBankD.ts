// NOVA v1.7 — additional explained practice bank.
// Original revision questions; verify exact examinable coverage against the
// student's current FBISE/NBF edition and teacher-issued SLO list.
import type { Mcq } from '../subjects/study';
import type { BankEntry } from './studyBankA';
const m = (q: string, o: string[], a: number, why: string): Mcq => ({ q, o, a, why });

export const BANK_D: Record<string, BankEntry> = {
  cs: {
    mcqs: [
      m('A database transaction should satisfy ACID properties. What does atomicity mean?', ['Every operation is permanently public', 'A transaction happens completely or not at all', 'Data is always stored alphabetically', 'Only one user may access a database'], 1, 'Atomicity prevents a partially completed transaction: either all its operations commit or the transaction is rolled back.'),
      m('Which SQL command changes existing values in selected rows?', ['INSERT', 'UPDATE', 'CREATE', 'GRANT'], 1, 'UPDATE modifies rows that match its WHERE condition. Without a WHERE clause, every row may be changed.'),
      m('A hash function used for password storage should ideally be:', ['Fast and reversible', 'One-way and deliberately expensive to compute', 'Identical to Base64 encoding', 'A plain-text substitution'], 1, 'Password hashing should be one-way and use a password-hashing scheme with salts and an appropriate work factor.'),
      m('Which data structure follows the First-In, First-Out (FIFO) rule used in print queues and BFS?', ['Stack', 'Queue', 'Binary heap', 'Hash table'], 1, 'A queue removes the oldest item first (enqueue at rear, dequeue from front), following FIFO order.'),
      m('In a relational database, referential integrity is mainly supported by:', ['Foreign-key constraints', 'Changing font size', 'Sorting every table', 'Using longer field names'], 0, 'A foreign key constrains references so a child record points to a valid related record, according to the database rules.'),
      m('A program passes syntax checks but calculates the wrong total. The most likely defect is a:', ['Logic error', 'Syntax error', 'Hardware driver', 'Compilation warning only'], 0, 'A logic error allows a program to run but causes an incorrect result because the algorithm or condition is wrong.'),
    ],
    shortQ: [
      'Differentiate a stack from a queue and give one computing use of each.',
      'Explain why a database table should have a primary key. How is a foreign key different?',
      'State the purpose of a salt in password hashing. Why is simple encoding not an adequate substitute?',
      'Describe the difference between syntax, runtime and logic errors, giving one example of each.',
      'Explain how a WHERE clause affects an SQL UPDATE statement and why omitting it can be dangerous.',
    ],
    longQ: [
      'Design a relational database for a college library. Identify at least three tables, suitable fields, primary keys and foreign-key relationships; explain how the design reduces duplication.',
      'Explain a secure login process for a student portal, covering password storage, transport encryption, multi-factor authentication, rate limiting and account recovery.',
    ],
    extraPoints: {
      2: ['Data structures organise data for particular operations. A stack uses LIFO; a queue uses FIFO. Choose based on the order in which items must be processed.', 'Database safety: test UPDATE and DELETE statements with a SELECT using the same WHERE condition before changing important records. Use transactions where supported.'],
      5: ['Security is layered: use unique passwords, salted password hashing, TLS in transit, least-privilege access, updates, monitoring and tested backups. No single control is sufficient.'],
    },
  },
  physics: {
    mcqs: [
      m('A satellite moves in a circular orbit at constant speed. Which statement is correct?', ['Its velocity is constant', 'Its acceleration is directed toward the orbit centre', 'No force acts on it', 'Its kinetic energy continuously increases'], 1, 'The velocity direction changes continuously. The centripetal acceleration points toward the centre and is supplied by gravity.'),
      m('For an ideal transformer, the ratio of secondary to primary voltage equals:', ['The inverse turns ratio', 'The secondary-to-primary turns ratio', 'The sum of both turns', 'The current ratio with the same direction'], 1, 'For an ideal transformer, Vs/Vp = Ns/Np. A step-up transformer has more secondary turns.'),
      m('When light travels from air into glass, its frequency:', ['Increases', 'Decreases', 'Remains unchanged', 'Becomes zero'], 2, 'Frequency is fixed by the source at a stationary boundary. Speed and wavelength decrease in glass.'),
      m('In the photoelectric effect, increasing light intensity above threshold frequency mainly increases the:', ['Maximum kinetic energy of each emitted electron', 'Number of emitted electrons per second', 'Work function of the metal', 'Threshold frequency'], 1, 'At fixed frequency above threshold, greater intensity means more photons per second and typically more emitted electrons, not greater maximum kinetic energy.'),
      m('The SI unit of magnetic flux is:', ['Tesla', 'Weber', 'Henry', 'Farad'], 1, 'Magnetic flux is measured in weber (Wb); magnetic flux density is measured in tesla (T).'),
      m('A radioactive sample has an initial activity of 800 Bq. After three half-lives its activity is:', ['400 Bq', '200 Bq', '100 Bq', '50 Bq'], 2, 'Each half-life halves activity: 800 → 400 → 200 → 100 Bq.'),
    ],
    shortQ: [
      'Why does a satellite in circular orbit accelerate even when its speed is constant?',
      'Distinguish magnetic flux from magnetic flux density and state their SI units.',
      'Explain why frequency remains unchanged when a wave crosses a stationary boundary.',
      'State how intensity and frequency separately affect photoelectric emission (above threshold).',
      'A sample has a half-life of 6 hours. What fraction remains after 18 hours? Show the steps.',
    ],
    longQ: [
      'Derive the relation between orbital speed and orbital radius for a satellite in a circular orbit, starting from gravitational force as the centripetal force.',
      'Explain the photoelectric effect. Define work function and threshold frequency, and discuss the effects of changing intensity and frequency on emitted electrons.',
    ],
    extraPoints: {
      0: ['For circular orbital motion, the direction of velocity changes even if its magnitude (speed) is constant. Therefore acceleration is non-zero and directed radially inward.', 'For a satellite of mass m around a central mass M: GMm/r² = mv²/r, so v = √(GM/r). The satellite mass cancels.'],
      3: ['At a fixed medium, wave speed is determined by the medium. Since v = fλ, a frequency change at a stationary boundary would violate continuity of oscillation; wavelength changes instead.'],
    },
  },
  math: {
    mcqs: [
      m('If f(x) = 3x² − 5x, then f′(x) is:', ['6x − 5', '3x − 5', '6x² − 5', 'x² − 5x'], 0, 'Apply the power rule term by term: d(3x²)/dx = 6x and d(−5x)/dx = −5.'),
      m('The determinant of [[a,b],[c,d]] is:', ['ac − bd', 'ad − bc', 'ab − cd', 'a + d − b − c'], 1, 'For a 2×2 matrix, determinant = ad − bc.'),
      m('If two events A and B are independent, then:', ['P(A∩B) = P(A)+P(B)', 'P(A∩B) = P(A)P(B)', 'P(A|B) = 0', 'P(A∪B) = 1 always'], 1, 'Independence means P(A|B) = P(A), so the multiplication rule gives P(A∩B) = P(A)P(B).'),
      m('The slope of the tangent to y = x³ at x = 2 is:', ['6', '8', '12', '4'], 2, 'Differentiate: dy/dx = 3x². At x = 2, the slope is 3(4) = 12.'),
      m('For a continuous function on [a,b], the definite integral represents:', ['Only the derivative at a', 'The signed accumulated area from a to b', 'The maximum value only', 'The number of roots'], 1, 'A definite integral accumulates signed area; regions below the x-axis contribute negatively.'),
      m('The probability of an impossible event is:', ['0', '1/2', '1', '−1'], 0, 'An impossible event has probability zero; a certain event has probability one.'),
    ],
    shortQ: [
      'Differentiate y = 4x³ − 2x² + 7x − 9 with respect to x.',
      'Find the determinant and state whether the matrix is singular: [[2,3],[4,6]].',
      'Explain the difference between mutually exclusive and independent events.',
      'Evaluate ∫(3x² − 4x + 2) dx.',
      'Find the equation of the tangent to y = x² at x = 3.',
    ],
    longQ: [
      'A particle moves along a line with displacement s(t) = t³ − 6t² + 9t. Find velocity and acceleration, determine stationary times, and interpret the signs of velocity around those times.',
      'A bag contains 5 red and 3 blue balls. Two balls are drawn without replacement. Construct a probability tree and calculate the probability that both balls are red and the probability of getting one of each colour.',
    ],
    extraPoints: {
      0: ['Differentiation rules: d(xⁿ)/dx = nxⁿ⁻¹; derivative of a constant is zero; constant multiples and sums can be differentiated term by term.', 'For tangent problems, first differentiate to obtain the gradient function, then substitute the given x-coordinate and use point-slope form y − y₁ = m(x − x₁).'],
      1: ['A square matrix is singular when its determinant is zero. A non-zero determinant means the inverse exists.', 'For independent events, one event does not change the probability of the other. Mutually exclusive events cannot occur together; non-zero mutually exclusive events are not independent.'],
    },
  },
  english: {
    mcqs: [],
    shortQ: [
      'Explain how a thesis statement helps maintain the focus of an argumentative essay.',
      'Differentiate between a fact and an inference, using a brief example.',
      'Rewrite a wordy sentence concisely without changing its central meaning.',
    ],
    longQ: [
      'Write a balanced argumentative essay on whether digital technology improves students’ learning. Present a clear thesis, evidence-based arguments, a counterargument and a conclusion.',
    ],
  },
  urdu: {
    mcqs: [],
    shortQ: [
      'کسی نثری عبارت کا مرکزی خیال اپنے الفاظ میں بیان کرنے کے دو اصول لکھیں۔',
      'تشبیہ اور استعارہ میں فرق ایک ایک مثال کے ساتھ واضح کریں۔',
      'خلاصہ لکھتے وقت غیر ضروری تفصیل اور ذاتی رائے سے گریز کیوں ضروری ہے؟',
    ],
    longQ: [
      'اپنے نصاب کے کسی مقررہ سبق کا جامع خلاصہ لکھیں۔ مرکزی خیال، اہم واقعات اور مصنف کے پیغام کو مربوط انداز میں بیان کریں۔',
    ],
  },
  pakstudies: {
    mcqs: [],
    shortQ: [
      'وفاقی نظام میں اختیارات کی آئینی تقسیم کی اہمیت بیان کریں۔',
      'قومی یکجہتی کے فروغ میں تعلیم اور ذرائع ابلاغ کا کردار واضح کریں۔',
      'پائیدار ترقی کے لیے پانی کے تحفظ کے دو عملی اقدامات لکھیں۔',
    ],
    longQ: [
      'پاکستان کو درپیش کسی ایک اہم معاشی یا ماحولیاتی مسئلے کا تجزیہ کریں۔ اس کے اسباب، اثرات اور قابلِ عمل حل عنوانات کے تحت بیان کریں۔',
    ],
  },
  tarjuma: {
    mcqs: [],
    shortQ: [
      'مقررہ آیات کا ترجمہ تیار کرتے وقت لفظی معنی اور بامحاورہ مفہوم میں فرق واضح کریں۔',
      'کسی منتخب مقررہ آیت سے حاصل ہونے والی ایک اخلاقی تعلیم اپنے الفاظ میں بیان کریں۔',
      'قرآنی الفاظ کے معنی یاد رکھنے کے لیے سیاق و سباق سے مدد لینے کا طریقہ بیان کریں۔',
    ],
    longQ: [
      'اپنی مقررہ کتاب میں شامل کسی منتخب سورت یا آیات کے مرکزی مضمون، اہم الفاظ، ترجمے اور عملی تعلیمات کو کتاب کے مطابق منظم انداز میں بیان کریں۔',
    ],
  },
};
