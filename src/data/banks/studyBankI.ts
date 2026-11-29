// NOVA v4.2 content expansion — Study Bank I.
// Original supplementary practice, not official FBISE/NBF questions or marking schemes.
// Check chapter scope and terminology against the student's current prescribed textbook,
// syllabus/SLOs and teacher guidance. Tarjuma items focus on safe study/translation literacy;
// they do not provide verse translations or religious rulings.
import type { Mcq } from '../subjects/study';
import type { BankEntry } from './studyBankA';

const m = (q: string, o: string[], a: number, why: string): Mcq => ({ q, o, a, why });

export const BANK_I: Record<string, BankEntry> = {
  cs: {
    mcqs: [
      m('A binary search can be applied correctly only when the data is:', ['Sorted', 'Encrypted', 'Stored in a database', 'Made entirely of strings'], 0, 'Binary search discards half the remaining range at each step, which requires a known sorted order.'),
      m('In Python, which expression accepts x when it is at least 1 and at most 10?', ['x > 1 or x < 10', '1 <= x <= 10', '1 < x < 10', 'x == 1 and x == 10'], 1, 'A chained comparison checks both inclusive boundaries in one readable expression.'),
      m('In a relational database, a foreign key is mainly used to:', ['Encrypt a table', 'Sort records alphabetically', 'Link a record to a key in another or the same table', 'Create a backup automatically'], 2, 'A foreign key represents a relationship and helps enforce referential integrity.'),
      m('Which test case is most useful for a function that accepts ages from 0 through 120?', ['A typical value of 35 only', 'A random word only', 'A value of 60 only', 'Boundary values 0 and 120, plus invalid values such as -1 and 121'], 3, 'Boundary and invalid tests check the edges of the valid range and rejection behaviour.'),
      m('The main purpose of an index in a database is to:', ['Speed up selected data lookups', 'Guarantee that every value is unique', 'Replace all primary keys', 'Encrypt the stored rows'], 0, 'An index can make searches faster, although it uses storage and can add cost to updates.'),
      m('Which statement best describes an API?', ['A physical computer component', 'A documented interface through which software components communicate', 'A type of computer virus', 'A file compression method'], 1, 'An API defines available operations and the way another program can request them.'),
      m('In a directed graph, an edge represents:', ['A programming variable', 'A database column', 'A connection with a specified direction', 'A computer memory address'], 2, 'A directed edge goes from one vertex to another and is not automatically interchangeable with the reverse edge.'),
      m('Why should passwords be stored using a purpose-built password hash with a unique salt?', ['So they can be read by administrators', 'So all users share one password value', 'So the original password is easy to recover', 'So a database leak does not directly reveal plain-text passwords'], 3, 'A salted, slow password hash makes large-scale guessing harder and avoids storing recoverable plain-text passwords.'),
    ],
    shortQ: [
      'Explain binary search and state why its input must be sorted. Show the first two search steps for a small example.',
      'Differentiate between a primary key and a foreign key, using two related tables as an example.',
      'Describe normal, boundary and invalid test data for a program that accepts marks from 0 to 100.',
    ],
    longQ: [
      'Design a simple library database with Books, Members and Loans. Identify suitable fields, primary keys and foreign-key relationships, then describe two useful queries.',
      'Write pseudocode for binary search. Trace it on a sorted list, explain the stopping conditions and discuss what should happen when the target is absent.',
    ],
    extraPoints: {
      0: ['System analysis: identify users, inputs, processing, outputs, storage, constraints and accessibility needs before proposing a solution.'],
      1: ['Algorithm design: define preconditions and postconditions, choose a suitable strategy, then dry-run normal, boundary and missing-item cases.'],
      2: ['Programming practice: trace variable changes, use small functions, handle invalid input and test each branch rather than relying on one successful run.'],
      3: ['Data workflow: document data sources, clean missing or duplicated records, select a suitable chart and state the limits of conclusions.'],
      4: ['Application evaluation: compare benefits, cost, privacy, security, accessibility, maintainability and the needs of intended users.'],
      5: ['Responsible computing: minimise personal data, request consent, use unique passwords and updates, and consider environmental and social impacts.'],
      6: ['Research literacy: check author, evidence, date, purpose and corroboration; cite sources and separate measured facts from opinion.'],
      7: ['Product development: describe the user problem, test a small prototype, collect measurable feedback and record why each revision was made.'],
    },

  },
  physics: {
    mcqs: [
      m('A capacitor of 10 μF is charged to a potential difference of 20 V. The charge stored on either plate is:', ['200 μC', '2.0 μC', '0.5 μC', '400 μC'], 0, 'Capacitance satisfies Q = CV = 10 × 10⁻⁶ × 20 = 2.0 × 10⁻⁴ C = 200 μC.'),
      m('Two 6 μF capacitors connected in parallel give an equivalent capacitance of:', ['3 μF', '12 μF', '36 μF', '1.5 μF'], 1, 'Parallel capacitors share the same potential difference, so their capacitances add directly: C_eq = 6 + 6 = 12 μF.'),
      m('According to Faraday’s law of electromagnetic induction, the magnitude of induced EMF in a coil is proportional to:', ['Coil mass', 'External air pressure', 'Rate of change of magnetic flux through the coil', 'Steady constant magnetic field only'], 2, 'An EMF is induced strictly while magnetic flux changes over time: |ε| = N |ΔΦ/Δt|.'),
      m('When an X-ray electron transitions down to an inner shell vacancy inside a heavy metal target, what characteristic spectrum appears?', ['Only low-frequency radio waves', 'Purely continuous infrared heat', 'Only longitudinal acoustic waves', 'Sharp characteristic X-ray Kα and Kβ lines'], 3, 'Inner-shell electronic transitions between discrete energy levels produce sharp characteristic X-ray wavelengths.'),
      m('In alternating current (AC), how does peak voltage V₀ relate to root-mean-square voltage Vrms for a sine wave?', ['Vrms = V₀ / √2', 'Vrms = 2 V₀', 'Vrms = V₀ / 2', 'Vrms = √2 V₀'], 0, 'Integrating sin²(ωt) over one full cycle gives average power half of peak power, yielding Vrms = V₀/√2.'),
      m('If the frequency of a wave doubles while its speed in the same medium remains constant, its wavelength:', ['Doubles', 'Halves', 'Becomes four times larger', 'Does not change'], 1, 'Since v = fλ and v is constant, doubling f makes λ half as large.'),
      m('In the photoelectric effect, increasing the incident light frequency above threshold while holding intensity steady increases:', ['Only the threshold wavelength', 'The metallic work function', 'Maximum kinetic energy of emitted photoelectrons', 'The rest mass of electrons'], 2, 'By Einstein’s equation Kmax = hf − φ, raising photon frequency f directly increases the maximum electron kinetic energy.'),
      m('During simple harmonic motion of a mass–spring oscillator, acceleration reaches its maximum magnitude at:', ['Equilibrium with zero force', 'Only one side of the path', 'Uniform speed near infinity', 'Extreme positions of maximum displacement'], 3, 'Since a = −ω²x, restoring acceleration peaks at the turning points x = ±A where displacement is largest.'),
    ],
    shortQ: [
      'Explain why an ideal capacitor blocks steady DC once charged but conducts alternating current.',
      'Distinguish between constructive and destructive interference in terms of path difference Δx and wavelength λ.',
      'Explain the relationship between wave speed, frequency and wavelength, and solve a simple numerical example.',
    ],
    longQ: [
      'A 12 μF and a 6 μF capacitor are connected first in series and then in parallel across a 12 V supply. Calculate equivalent capacitance and total energy stored in both cases.',
      'Explain Faraday’s law and Lenz’s law of electromagnetic induction, and show how Lenz’s law reflects conservation of energy.',
    ],
    extraPoints: {
      0: ['Gravitation numericals: distinguish mass from weight, convert distance to metres and check whether the question asks for force, field strength, potential or orbital speed.'],
      1: ['Thermodynamics: define the system and sign convention before using the first law; distinguish heat transfer from temperature and internal energy.'],
      2: ['SHM: identify equilibrium and amplitude; acceleration points toward equilibrium, speed is greatest there and zero at turning points.'],
      3: ['Wave optics: state whether the condition is constructive or destructive, sketch the geometry and keep path difference and wavelength in consistent units.'],
      4: ['Capacitors: use C = Q/V and U = ½CV²; parallel capacitances add while reciprocal capacitances add in series.'],
      5: ['AC circuits: distinguish peak and RMS values, use f = 1/T and identify whether resistance, inductance or capacitance controls behaviour.'],
      6: ['Quantum physics: identify photon frequency or wavelength, use consistent SI units and distinguish work function from maximum kinetic energy.'],
      7: ['Nuclear physics: track proton number and nucleon number in nuclear equations; half-life counts equal halving intervals.'],
      8: ['Cosmology: distinguish observational evidence such as redshift and the cosmic microwave background from models and unresolved hypotheses.'],
      9: ['Climate: separate weather from climate, identify the energy-balance process and support claims with long-term measurements rather than a single event.'],
      10: ['Medical imaging: compare the physical principle, information produced, benefits and limitations of each technique; not all scans use ionising radiation.'],
      11: ['Nature of science: distinguish a hypothesis, prediction, observation and theory; scientific explanations must be testable and open to revision.'],
    },

  },
  math: {
    mcqs: [
      m('The derivative of x³ − 4x is:', ['3x² − 4', 'x² − 4', '3x − 4', 'x⁴/4 − 2x²'], 0, 'Apply the power rule term by term: d(x³)/dx = 3x² and d(−4x)/dx = −4.'),
      m('The integral of 2x with respect to x is:', ['2 + C', 'x² + C', '2x² + C', 'x + C'], 1, 'The antiderivative of 2x is x²; the constant of integration must be included.'),
      m('What is the derivative d/dx of e^(2x) with respect to x?', ['e^(2x)', '2x e^(2x−1)', '2e^(2x)', 'e^(2x)/2'], 2, 'By the chain rule, multiply e^(2x) by the inner derivative d(2x)/dx = 2.'),
      m('For the standard upward parabola x² = 8y, where does its focus lie?', ['(2, 0)', '(0, 8)', '(−2, 0)', '(0, 2)'], 3, 'Comparing x² = 4ay with x² = 8y gives a = 2, placing the focus at (0, a) = (0, 2).'),
      m('The slope of the line y = 5x − 7 is:', ['5', '−7', '7', '−5'], 0, 'In slope-intercept form y = mx + c, the coefficient m is the slope.'),
      m('If f(x) = 2x + 1, then f(3) equals:', ['5', '7', '8', '6'], 1, 'Substitute x = 3: f(3) = 2(3) + 1 = 7.'),
      m('What is the principal range of values returned by the inverse sine function sin⁻¹(x)?', ['[0, π]', '(−π/2, π/2)', '[−π/2, π/2]', '[0, 2π]'], 2, 'To make sine invertible and single-valued, sin⁻¹(x) restricts angles strictly to [−π/2, π/2].'),
      m('When does Newton–Raphson iteration xₙ₊₁ = xₙ − f(xₙ)/f′(xₙ) fail on a step?', ['When f(xₙ) is negative', 'When the root is positive', 'When step x₀ = 1', 'When f′(xₙ) equals zero'], 3, 'A horizontal tangent f′(xₙ) = 0 causes division by zero and never intersects the x-axis.'),
    ],
    shortQ: [
      'Differentiate y = 3x⁴ − 2x² + 7 and show the power rule for each term.',
      'Find the centre and radius of the circle (x − 2)² + (y + 3)² = 25.',
      'State the two conditions required for the Bisection Method to bracket a root on [a, b].',
    ],
    longQ: [
      'A function is given by f(x) = x² − 6x + 5. Find its derivative, determine its stationary point and classify the point using the second derivative.',
      'Evaluate the definite integral ∫₀² (3x² + 2x) dx using antiderivatives and verify the area interpretation.',
    ],
    extraPoints: {
      0: ['Functions: state domain and range, distinguish input from output and check whether a graph passes the vertical-line test.'],
      1: ['Limits and derivatives: examine behaviour near the point, state the differentiation rule and interpret the derivative as an instantaneous rate of change.'],
      2: ['Integration: identify the integrand and variable, include the constant for indefinite integrals and use limits for definite integrals.'],
      3: ['Differential equations: identify dependent and independent variables, state the method and apply initial conditions after obtaining the general solution.'],
      4: ['Straight-line kinematics: define the positive direction, use consistent units and interpret the gradient and area of motion graphs carefully.'],
      5: ['Analytical geometry: write the relevant coordinate formula before substitution; sketching points often reveals sign or quadrant errors.'],
      6: ['Conic sections: identify the standard form, centre or vertex, axes and parameter values before sketching or solving.'],
      7: ['Inverse trigonometric functions: use principal-value ranges and check the quadrant; inverse functions do not simply cancel without domain restrictions.'],
      8: ['Trigonometric equations: find the reference angle, list all solutions in the stated interval and verify each in the original equation.'],
      9: ['Numerical methods: show the iteration or bracketing interval, keep sufficient precision during working and report sensible final accuracy.'],
    },

  },
  english: {
    mcqs: [
      m('Complete the sentence correctly: “Each of the players ___ a numbered shirt.”', ['Each of the players has a numbered shirt.', 'Each of the players have a numbered shirt.', 'Each of the players are having a numbered shirt.', 'Each of the players were given a shirt yesterday by them.'], 0, '“Each” is grammatically singular and takes the singular verb “has”.'),
      m('Which transition most clearly introduces a result?', ['Nevertheless', 'Consequently', 'For instance', 'Similarly'], 1, '“Consequently” signals an effect or result that follows from what came before.'),
      m('Which sentence uses the apostrophe correctly for one teacher’s room?', ['The teachers room is open.', 'The teachers’ room is open.', 'The teacher’s room is open.', 'The teacher room’s is open.'], 2, 'A singular possessive noun normally takes apostrophe + s: teacher’s room.'),
      m('A concise summary should mainly:', ['Add personal opinions not in the source', 'Copy every sentence in order', 'Introduce unrelated examples', 'Present the main ideas briefly in the writer’s own words'], 3, 'A summary selects central ideas, keeps the source meaning and avoids unnecessary detail or unsupported opinion.'),
      m('Which word is a synonym of “reluctant”?', ['Unwilling', 'Eager', 'Certain', 'Carefree'], 0, 'Reluctant means hesitant or unwilling to do something.'),
      m('A student says, “I have finished my work.” Which is the appropriate reported form?', ['He said that I am tired.', 'He said that he was tired.', 'He says that he tired.', 'He said that he is tiring.'], 1, 'With a past reporting verb, the present “am” commonly backshifts to “was”; the pronoun changes to match the speaker.'),
      m('A paragraph’s topic sentence usually:', ['Lists every source consulted', 'Repeats the title only', 'States the paragraph’s controlling idea', 'Provides the final bibliography'], 2, 'The topic sentence introduces the central point that the supporting sentences develop.'),
      m('Which punctuation mark best joins two closely related independent clauses without a coordinating conjunction?', ['Comma', 'Apostrophe', 'Hyphen', 'Semicolon'], 3, 'A semicolon can join two closely related independent clauses; a comma alone would create a comma splice.'),
    ],
    shortQ: [
      'Explain the difference between a topic sentence and a supporting sentence. Write one example of each on a familiar topic.',
      'Change two direct-speech sentences into reported speech and explain any changes to pronouns or tense.',
      'List four steps for writing a concise, accurate summary of an unseen passage.',
    ],
    longQ: [
      'Write a coherent argumentative paragraph on the value of checking information before sharing it online. Include a topic sentence, reasons, an example and a concluding sentence.',
      'Read a short passage of your choice and produce a summary in approximately one-third of its length. Explain how you selected the main ideas and removed repetition.',
    ],
    extraPoints: {
      0: ['Read for setting, characters, conflict and change; support interpretations with details from the assigned text rather than plot guesses.'],
      1: ['For a population issue, separate causes, effects and possible responses; use textbook evidence and avoid treating correlation as proof of cause.'],
      2: ['For humour and satire, identify the situation, the expectation and the contrast that creates the comic or critical effect.'],
      3: ['For poetry, paraphrase the stanza first, then discuss imagery, tone and the effect of the chosen words.'],
      4: ['For a short story, map key events and explain how a character’s decisions influence the outcome.'],
      5: ['When discussing a motivational text, distinguish the author’s stated message from your own reflection and support both clearly.'],
      6: ['For report writing, distinguish evidence, explanation and recommendation; use neutral language and attribute factual claims.'],
      7: ['For nature poetry, identify sensory imagery and sound patterns, then explain how they shape mood.'],
      8: ['For autobiographical writing, track the narrator’s viewpoint and compare the younger self’s experience with later reflection.'],
      9: ['For science-themed reading, separate established scientific evidence from prediction, possibility or imaginative description.'],
      10: ['For a poem, identify speaker, audience, setting and tone before interpreting its central idea.'],
      11: ['For travel writing, organise details by place or journey sequence and distinguish observable description from personal response.'],
      12: ['For suspense stories, track clues and turning points; explain how the ending changes the reader’s understanding.'],
      13: ['For lyric poetry, explain the speaker’s response to sound, memory and setting using textual evidence.'],
      14: ['For a novel, maintain a character-and-event chart and connect symbols to the events in which they appear.'],
    },

  },
  pakstudies: {
    mcqs: [
      m('The Objectives Resolution was adopted by Pakistan’s Constituent Assembly in:', ['1949', '1956', '1962', '1973'], 0, 'The Constituent Assembly adopted the Objectives Resolution on 12 March 1949.'),
      m('The Constitution currently associated with Pakistan’s parliamentary federal framework was adopted in:', ['1956', '1973', '1962', '1949'], 1, 'The Constitution of 1973 established a federal parliamentary framework; later amendments have changed particular provisions.'),
      m('The upper house of Pakistan’s Parliament is the:', ['National Assembly', 'Provincial Assembly', 'Senate', 'Cabinet'], 2, 'The Senate is the upper house and represents the federating units.'),
      m('A principal purpose of a population census is to:', ['Set the price of all goods', 'Choose school textbooks', 'Replace local government elections', 'Collect systematic information about the population'], 3, 'Census data supports planning, service provision and representation.'),
      m('The Indus River ultimately flows into the:', ['Arabian Sea', 'Bay of Bengal', 'Red Sea', 'Caspian Sea'], 0, 'The Indus flows south through Pakistan and forms a delta on the Arabian Sea.'),
      m('The Khyber Pass is historically important because it connects the region around Peshawar with:', ['The Makran coast', 'Afghanistan through the mountain frontier', 'The Thar Desert', 'The Indus delta'], 1, 'The pass has long been a route through the Hindu Kush region between the Peshawar area and Afghanistan.'),
      m('Which institution is responsible for interpreting the Constitution and deciding cases within its jurisdiction?', ['The Cabinet', 'The Election Commission', 'The judiciary', 'The census department'], 2, 'Courts interpret and apply law in cases within their constitutional and statutory jurisdiction.'),
      m('A major purpose of irrigation in an arid or semi-arid agricultural region is to:', ['Increase ocean salinity', 'Replace all rainfall permanently', 'Prevent every natural hazard', 'Supply crops with water when rainfall is insufficient'], 3, 'Irrigation supplements rainfall and helps sustain crops during dry periods, subject to water availability and management.'),
    ],
    shortQ: [
      'State two purposes of the Objectives Resolution and explain why constitutional principles matter.',
      'Differentiate between the National Assembly and the Senate in Pakistan’s Parliament.',
      'Explain two ways census information can support public planning and service delivery.',
    ],
    longQ: [
      'Describe the main features of a federal parliamentary system and explain how representation can be provided through two houses of Parliament.',
      'Discuss the importance of the Indus River system for agriculture, settlements and the economy. Include at least two challenges of sustainable water management.',
    ],
    extraPoints: {
      0: ['Build a dated timeline from the prescribed text; for each event record background, key actors, immediate outcome and longer-term significance.'],
      1: ['Use a labelled map to connect relief, rivers, climate and settlement patterns; distinguish a natural hazard from the vulnerability that turns it into a disaster.'],
      2: ['Evaluate a resource by availability, location, infrastructure, environmental cost and contribution to livelihoods rather than listing it alone.'],
      3: ['Describe cultural diversity respectfully and use specific regional examples; explain both shared civic identity and local traditions.'],
      4: ['For constitutional answers, identify the institution, its role and the relevant principle; verify article numbers and amendments in the prescribed text.'],
      5: ['For international relations, state the organisation’s purpose, Pakistan’s participation and one practical benefit or limitation supported by course material.'],
    },

  },
  urdu: {
    mcqs: [
      m('اردو قواعد میں اسمِ معرفہ سے مراد ہے:', ['کسی خاص شخص، جگہ یا چیز کا نام', 'ہر قسم کا فعل', 'صرف زمانۂ ماضی', 'حرفِ ربط'], 0, 'اسمِ معرفہ کسی متعین شخص، مقام یا شے کی شناخت کرتا ہے، مثلاً پاکستان یا لاہور۔'),
      m('لفظ “خوبصورت” کس قسم کا لفظ ہے؟', ['فعل', 'صفت', 'حرف', 'ضمیر'], 1, 'خوبصورت کسی اسم کی خوبی یا کیفیت بیان کرتا ہے، اس لیے یہ صفت ہے۔'),
      m('جملے “وہ کتاب پڑھتا ہے” میں فعل کون سا ہے؟', ['وہ', 'کتاب', 'پڑھتا ہے', 'حرفِ جار'], 2, '“پڑھتا ہے” کام اور اس کے زمانے کو ظاہر کرتا ہے، اس لیے فعل ہے۔'),
      m('ہم معنی الفاظ کو کیا کہتے ہیں؟', ['متضاد', 'واحد', 'جمع', 'مترادف'], 3, 'مترادف الفاظ کے معنی ایک جیسے یا قریب ہوتے ہیں، اگرچہ استعمال کا سیاق مختلف ہو سکتا ہے۔'),
      m('لفظ “اندھیرا” کا عام متضاد ہے:', ['اجالا', 'خاموشی', 'سکون', 'رفتار'], 0, 'اندھیرا اور اجالا معنی کے لحاظ سے متضاد ہیں۔'),
      m('کسی عبارت کا خلاصہ لکھتے وقت بنیادی اصول کیا ہے؟', ['ہر جملہ بعینہٖ نقل کرنا', 'مرکزی خیال کو مختصر اور درست انداز میں بیان کرنا', 'اپنی غیر متعلقہ رائے شامل کرنا', 'اصل موضوع بدل دینا'], 1, 'خلاصہ اصل عبارت کے مرکزی خیال کو غیر ضروری تفصیل کے بغیر اپنے الفاظ میں پیش کرتا ہے۔'),
      m('غزل کے ہر شعر کی ایک نمایاں خصوصیت کیا ہو سکتی ہے؟', ['تمام اشعار لازماً ایک ہی واقعہ بیان کرتے ہیں', 'اس میں صرف نثر استعمال ہوتی ہے', 'ہر شعر اپنا نسبتاً مکمل مفہوم رکھ سکتا ہے', 'اس میں قافیہ یا ردیف نہیں ہو سکتے'], 2, 'غزل کے اشعار عموماً معنوی طور پر الگ بھی سمجھے جا سکتے ہیں، اگرچہ پوری غزل میں موضوعاتی ربط بھی ہو سکتا ہے۔'),
      m('درخواست یا رسمی خط میں کون سا انداز مناسب ہے؟', ['غیر رسمی slang', 'غیر متعلقہ لطیفے', 'بے ترتیب جملے', 'واضح، مؤدبانہ اور مقصد کے مطابق زبان'], 3, 'رسمی تحریر میں احترام، وضاحت، مناسب ترتیب اور درست زبان ضروری ہیں۔'),
    ],
    shortQ: [
      'اسم، فعل اور صفت کی تعریف اردو مثالوں کے ساتھ لکھیے۔',
      'مترادف اور متضاد الفاظ میں فرق واضح کرتے ہوئے تین تین مثالیں دیجیے۔',
      'کسی مختصر عبارت کا خلاصہ لکھنے کے بنیادی مراحل بیان کیجیے۔',
    ],
    longQ: [
      'ایک رسمی درخواست لکھیے جس میں اسکول/کالج کی لائبریری کے اوقات بڑھانے کی مؤدبانہ گزارش ہو۔ مناسب عنوان، مخاطب اور اختتام شامل کیجیے۔',
      'غزل اور نظم کے عمومی فرق بیان کیجیے۔ اپنی درسی کتاب کی ایک مثال کے ذریعے موضوع، ہیئت اور اسلوب پر گفتگو کیجیے۔',
    ],
    extraPoints: {
      0: ['نثری سبق کے لیے مصنف، پس منظر، مرکزی خیال، کردار/واقعات اور مشکل الفاظ الگ نوٹ کریں؛ ہر جواب کو اصل سبق سے ثابت کریں۔'],
      1: ['حمد، نعت اور نظم کی تشریح میں پہلے سیاق اور مشکل الفاظ واضح کریں، پھر مرکزی خیال اور اسلوب بیان کریں۔'],
      2: ['غزل کے شعر کی تشریح میں مفہوم، کیفیت، قافیہ/ردیف اور صنعتِ شعر کی نشاندہی صرف وہاں کریں جہاں متن اس کی تائید کرے۔'],
      3: ['ناول کے مطالعے میں کرداروں، واقعات، ماحول اور پلاٹ کی ترتیب بنائیں؛ ادبی اصطلاح کی تعریف کے ساتھ درسی مثال بھی لکھیں۔'],
    },

  },
  tarjuma: {
    mcqs: [
      m('ترجمہ کرتے وقت سب سے پہلے کس چیز کو سمجھنا ضروری ہے؟', ['عبارت کا سیاق اور بنیادی مفہوم', 'صرف ہر لفظ کی الگ لغوی شکل', 'اپنی ذاتی رائے', 'عبارت کی ظاہری لمبائی'], 0, 'درست ترجمہ الفاظ کے ساتھ سیاق اور جملے کے مجموعی مفہوم کو بھی ملحوظ رکھتا ہے۔'),
      m('عربی میں “اسم” عمومی طور پر کس چیز کے لیے استعمال ہوتا ہے؟', ['صرف حکم دینے کے لیے', 'نام یا اسم کے لیے', 'صرف ماضی کے فعل کے لیے', 'وقف کی علامت کے لیے'], 1, 'عربی قواعد میں اسم ایک بنیادی کلمہ ہے جو شخص، چیز، صفت یا معنی کی طرف اشارہ کر سکتا ہے۔'),
      m('ترجمہ اور تفسیر میں بنیادی فرق کیا ہے؟', ['دونوں ہمیشہ ایک ہی چیز ہیں', 'ترجمہ صرف آواز کی نقل ہے', 'ترجمہ مفہوم کو دوسری زبان میں منتقل کرتا ہے جبکہ تفسیر تشریح و توضیح کرتی ہے', 'تفسیر میں متن کا مطالعہ نہیں ہوتا'], 2, 'ترجمہ دوسری زبان میں معنی کی ادائیگی ہے؛ تفسیر میں معنی، سیاق اور متعلقہ علمی توضیحات پر گفتگو ہوتی ہے۔'),
      m('کسی قرآنی لفظ کا مفہوم سمجھنے میں اختلاف یا ابہام ہو تو طالب علم کو کیا کرنا چاہیے؟', ['اندازے سے معنی مقرر کر دے', 'صرف سوشل میڈیا پوسٹ پر اعتماد کرے', 'سیاق کو نظر انداز کرے', 'مستند درسی ترجمہ، لغت اور استاد کی رہنمائی سے تصدیق کرے'], 3, 'معتبر درسی مواد، سیاق اور اہلِ علم کی رہنمائی سے غیر محتاط یا غلط مفہوم اخذ کرنے سے بچا جا سکتا ہے۔'),
      m('عربی میں فعلِ ماضی عموماً کس بات کی طرف اشارہ کرتا ہے؟', ['گزشتہ زمانے میں واقع ہونے والے عمل کی طرف', 'صرف مستقبل کے عمل کی طرف', 'کسی شخص کے نام کی طرف', 'حرفِ جر کی طرف'], 0, 'فعلِ ماضی عام طور پر گزرے ہوئے عمل کو ظاہر کرتا ہے؛ درست مفہوم سیاق سے بھی متعین ہوتا ہے۔'),
      m('ترجمے کے مطالعے میں حاشیہ یا footnote عموماً کس لیے دیا جاتا ہے؟', ['اصل متن کو حذف کرنے کے لیے', 'اضافی وضاحت یا حوالہ فراہم کرنے کے لیے', 'سوال کا جواب چھپانے کے لیے', 'صرف صفحہ نمبر بڑھانے کے لیے'], 1, 'حاشیہ اصطلاح، پس منظر یا ماخذ کی وضاحت کر سکتا ہے، مگر اسے اصل متن سے الگ پہچاننا چاہیے۔'),
      m('تجوید کے مطالعے کا بنیادی مقصد کیا ہے؟', ['عربی الفاظ کے معنی اپنی مرضی سے بدلنا', 'صرف تیز رفتاری سے پڑھنا', 'تلاوت کے درست ادائیگی کے اصول سیکھنا', 'ہر قاری کے لہجے کو ایک جیسا بنانا'], 2, 'تجوید حروف کی ادائیگی اور تلاوت کے قواعد کا منظم مطالعہ ہے۔'),
      m('کسی ترجمے کو نوٹس میں نقل کرتے وقت بہترین علمی عادت کیا ہے؟', ['حوالہ نہ لکھنا', 'اپنے الفاظ کو اصل ترجمہ ظاہر کرنا', 'مختلف نسخوں کو بغیر نشان دہی ملا دینا', 'ماخذ/مترجم کا نام اور متعلقہ مقام درج کرنا'], 3, 'حوالہ دینے سے ماخذ واضح رہتا ہے اور اصل عبارت، ترجمہ اور طالب علم کی وضاحت میں فرق قائم رہتا ہے۔'),
    ],
    shortQ: [
      'ترجمہ اور تفسیر میں فرق اپنے الفاظ میں بیان کیجیے اور دونوں کے مطالعے میں ماخذ کی اہمیت واضح کیجیے۔',
      'عربی اسم، فعل اور حرف کی بنیادی پہچان بیان کیجیے؛ اپنی درسی کتاب سے مثالیں منتخب کرکے استاد سے تصدیق کرائیے۔',
      'درسی ترجمے کا مطالعہ کرتے ہوئے سیاق، لغت اور استاد کی رہنمائی سے مفہوم کی تصدیق کرنے کا طریقہ لکھیے۔',
    ],
    longQ: [
      'اپنی مقررہ درسی آیات کے مطالعے کے لیے ایک تحقیقی نوٹ تیار کیجیے: مقررہ متن کا حوالہ، درسی ترجمہ، اہم الفاظ، سیاق سے متعلق درسی وضاحت اور استاد سے پوچھنے والے سوالات الگ الگ درج کریں۔',
      'تجوید اور ترجمہ فہمی کے مطالعے کے لیے ہفتہ وار منصوبہ بنائیے جس میں مستند استاد کی اصلاح، بار بار دہرائی، لغت کے استعمال اور حوالہ نویسی کو شامل کیا گیا ہو۔',
    ],
    extraPoints: {
      0: ['تلاوت سے پہلے مقررہ آداب اور توجہ کا اہتمام کریں؛ تلفظ یا وقف کے بارے میں شبہ ہو تو مستند استاد سے اصلاح لیں۔'],
      1: ['اپنے امتحانی دائرۂ کار، مقررہ آیات اور مطلوبہ سوالات کی فہرست موجودہ استاد/ادارے کی ہدایات سے ملائیں۔'],
      2: ['ہر سبق کے learning outcomes کو چیک لسٹ بنائیں: درست تلاوت، اہم الفاظ، درسی ترجمہ اور فہم کے سوالات۔'],
      3: ['سورۃ النساء کے مقررہ حصے میں صرف وہی آیات اور مضامین تیار کریں جو موجودہ نصاب میں شامل ہیں؛ الفاظ اور ترجمہ مستند درسی نسخے سے ملائیں۔'],
      4: ['سورۃ المائدہ کے مقررہ حصے کے لیے لفظی معنی اور رواں ترجمے کو الگ نوٹ کریں؛ اختلافی نکتے استاد سے واضح کرائیں۔'],
      5: ['سورۃ النور کے مقررہ حصے کا مطالعہ سیاق کے ساتھ کریں؛ کسی ایک جملے کو پورے مضمون سے الگ کرکے نتیجہ اخذ نہ کریں۔'],
      6: ['سورۃ الاحزاب کے مقررہ حصے میں مشکل الفاظ، درسی ترجمہ اور کتاب میں دی گئی وضاحت الگ الگ درج کریں۔'],
      7: ['سورۃ محمد کے مقررہ حصے کی دہرائی میں پہلے تلاوت، پھر الفاظ اور آخر میں درسی سوالات کی مشق کریں۔'],
      8: ['سورۃ الفتح کے مقررہ حصے کے لیے ترجمے کے اہم الفاظ کا مختصر لغوی کارڈ بنائیں اور مستند ماخذ لکھیں۔'],
      9: ['سورۃ الحجرات کے مقررہ حصے میں اخلاقی و معاشرتی نکات صرف درسی متن اور استاد کی وضاحت کے مطابق نوٹ کریں۔'],
      10: ['سورۃ الحديد کے مقررہ حصے میں الفاظ کے معنی، رواں ترجمہ اور کتابی سوالات کی علیحدہ دہرائی کریں۔'],
      11: ['سورۃ المجادلة کے مقررہ حصے میں درست تلفظ کی مشق استاد یا معتبر قراءت کے ساتھ کریں۔'],
      12: ['سورۃ الحشر کے مقررہ حصے کے لیے مرکزی مضمون اپنے الفاظ میں لکھنے سے پہلے درسی ترجمے سے مفہوم کی تصدیق کریں۔'],
      13: ['سورۃ الممتحنة کے مقررہ حصے میں ہر نوٹ کے ساتھ متعلقہ آیت/صفحے کا حوالہ درج کریں تاکہ ماخذ واضح رہے۔'],
      14: ['سورۃ الصف کے مقررہ حصے میں لفظی معنی اور بامحاورہ ترجمے کے فرق کو مثال کے ذریعے سمجھیں۔'],
      15: ['سورۃ الجمعة کے مقررہ حصے کی مشق میں درست تلاوت، ترجمہ اور درسی سوالات کو الگ الگ جانچیں۔'],
      16: ['سورۃ المنافقون کے مقررہ حصے میں سیاق و سباق کو ملحوظ رکھیں اور غیر مستند خلاصوں پر انحصار نہ کریں۔'],
      17: ['سورۃ التغابن کے مقررہ حصے کے اہم الفاظ کی لغت تیار کریں اور استاد سے تلفظ و مفہوم کی تصدیق کرائیں۔'],
      18: ['سورۃ الطلاق کے مقررہ حصے میں کسی فقہی نتیجے تک خود سے نہ پہنچیں؛ نصابی وضاحت اور اہلِ علم کی رہنمائی اختیار کریں۔'],
      19: ['سورۃ التحريم کے مقررہ حصے کی دہرائی میں درسی ترجمہ، الفاظ اور کتابی سوالات کے مابین ربط قائم کریں۔'],
      20: ['ماڈل پیپر حل کرنے کے بعد ہر غلطی کو تلاوت، لفظی معنی، ترجمہ یا فہم کے زمرے میں رکھیں اور اسی حصے کی دوبارہ مشق کریں۔'],
      21: ['رموزِ اوقاف اور وقف و ابتدا کی علامتوں کو اپنے مقررہ نسخے کے مطابق سیکھیں؛ تلفظ اور وقف کی عملی اصلاح استاد سے کرائیں۔'],
      22: ['ترکیب کے سوالات میں صرف نصاب میں شامل قواعد استعمال کریں؛ لفظ کی نحوی حیثیت کے بارے میں شبہ ہو تو استاد اور مستند کتاب سے تصدیق کریں۔'],
    },

  },
};
