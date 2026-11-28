// NOVA v1.6 — additive HSSC-II chapter learning outcomes and practice.
// These are original study aids aligned to the chapter headings already in study.ts.
import type { Mcq } from './study';

export interface ChapterSupport {
  outcomes: string[];
  example: string;
  check: string;
}
export interface SubjectExpansion {
  mcqs: Mcq[];
  shortQ: string[];
  longQ: string[];
  chapters: ChapterSupport[];
}
const m = (q: string, o: string[], a: number, why: string): Mcq => ({ q, o, a, why });

export const CHAPTER_EXPANSION: Record<string, SubjectExpansion> = {
  cs: {
    mcqs: [
      m('Which quality makes a digital interface usable by people with different abilities?', ['Accessibility', 'Obfuscation', 'Redundancy', 'Compression'], 0, 'Accessibility considers varied abilities and assistive technologies.'),
      m('Which test data checks the edge of an allowed input range?', ['Random data', 'Boundary data', 'Encrypted data', 'Duplicate data'], 1, 'Boundary values sit at or immediately around valid limits.'),
      m('Which SQL clause filters rows after selecting a table?', ['ORDER BY', 'GROUP BY', 'WHERE', 'CREATE'], 2, 'WHERE applies a condition to rows.'),
      m('In a relational database, a primary key should be:', ['Repeated in every row', 'Unique and non-null', 'A long paragraph', 'Always a date'], 1, 'A primary key identifies each record.'),
      m('Which protocol secures web traffic using encryption?', ['HTTP', 'FTP', 'HTTPS', 'Telnet'], 2, 'HTTPS uses TLS to protect data in transit.'),
      m('A program that runs but produces an incorrect result contains a:', ['Syntax error', 'Logic error', 'Linker error', 'Power failure'], 1, 'A logic error is a flaw in the algorithm or implementation.'),
    ],
    shortQ: ['Differentiate verification from validation and give one example of each.', 'Explain the purpose of a primary key and a foreign key in a relational database.', 'Describe how a trace table helps locate a logic error.', 'State two privacy risks of collecting user data and one mitigation for each.'],
    longQ: ['Design an algorithm to calculate a student’s grade from marks. Include input validation, selection, boundary tests and pseudocode.', 'Explain a relational database design for a small library, identifying entities, attributes, primary keys and relationships.', 'Evaluate the benefits and risks of cloud computing for a school, covering cost, availability, privacy and security.'],
    chapters: [
      { outcomes: ['Distinguish input, processing, output and storage in a real system.', 'Compare RAM, cache and secondary storage by speed, capacity and volatility.'], example: 'ATM example: card/PIN are inputs; the bank system validates the account; the screen and cash dispenser provide outputs; transaction records are stored.', check: 'Trace one everyday digital system through input → processing → output → storage.' },
      { outcomes: ['Decompose a problem into manageable sub-problems.', 'Represent an algorithm with pseudocode or a flowchart and test boundary cases.'], example: 'Largest of three values: set largest = A; if B > largest set largest = B; if C > largest set largest = C; output largest.', check: 'Write three test cases for an algorithm that accepts marks from 0 to 100.' },
      { outcomes: ['Explain variables, data types, operators, selection and iteration.', 'Trace a function and identify its parameters, return value and scope.'], example: 'A loop adds 4, 7 and 2 to total = 0. Successive totals are 4, 11 and 13; final output is 13.', check: 'Dry-run a loop and show every variable change in a trace table.' },
      { outcomes: ['Describe the stages of a data-analysis workflow.', 'Choose a suitable visualisation and identify bias, missing values and outliers.'], example: 'For a class attendance survey, remove duplicate entries, calculate attendance percentages and use a bar chart to compare sections.', check: 'Explain why a truncated graph axis can mislead a reader.' },
      { outcomes: ['Compare IoT, cloud computing, machine learning and blockchain at a conceptual level.', 'Evaluate a technology using reliability, privacy, security and cost.'], example: 'A smart irrigation system reads soil moisture, sends readings through a network and activates a pump when a threshold is crossed.', check: 'Name the sensor, network and application layers in an IoT example.' },
      { outcomes: ['Analyse social, economic and ethical impacts of computing.', 'Recommend practical controls for authentication, privacy and cyber safety.'], example: 'A unique password plus an authenticator code reduces the risk that a stolen password alone grants account access.', check: 'Give one benefit and one risk of social networking, with a mitigation.' },
      { outcomes: ['Evaluate an online source for authority, accuracy, currency and purpose.', 'Create a correctly attributed digital research artefact.'], example: 'Cross-check a surprising statistic against the original report and a second independent source before citing it.', check: 'Apply the CRAAP criteria to a web page you have recently used.' },
      { outcomes: ['Explain a value proposition and minimum viable product.', 'Use feedback and measurable evidence to improve a digital product.'], example: 'A study-planner MVP may initially support task entry, due dates and reminders; user interviews guide the next iteration.', check: 'Write one testable hypothesis for a student-focused app.' },
    ]
  },
  physics: {
    mcqs: [
      m('If the distance between two point masses doubles, gravitational force becomes:', ['Twice', 'Four times', 'Half', 'One quarter'], 3, 'F is inversely proportional to r².'),
      m('At the mean position in ideal SHM, the speed is:', ['Maximum', 'Zero', 'Minimum but non-zero', 'Undefined'], 0, 'Potential energy is minimum and kinetic energy maximum at equilibrium.'),
      m('The SI unit of capacitance is:', ['Coulomb', 'Farad', 'Volt', 'Ohm'], 1, 'One farad equals one coulomb per volt.'),
      m('A photon’s energy is directly proportional to its:', ['Wavelength', 'Frequency', 'Amplitude squared only', 'Speed in vacuum'], 1, 'By Planck–Einstein relation E = hf, photon energy scales directly with frequency f and inversely with wavelength λ.'),
      m('After two half-lives, the undecayed fraction is:', ['1/2', '1/3', '1/4', '1/8'], 2, 'Each half-life halves the remaining amount.'),
      m('Ultrasound imaging primarily uses:', ['Ionising X-rays', 'High-frequency sound waves', 'Gamma rays', 'Visible light'], 1, 'Ultrasound forms images from reflected sound echoes.'),
    ],
    shortQ: ['Derive the expression for orbital speed by equating gravitational and centripetal forces.', 'Distinguish between heat and temperature.', 'Define resonance and state one condition for resonance in a series LCR circuit.', 'Explain why the threshold frequency matters in the photoelectric effect.', 'What is half-life? Calculate the remaining fraction after three half-lives.'],
    longQ: ['A 0.50 kg mass is attached to a spring of force constant 200 N m⁻¹. Calculate its time period and explain the energy changes during one oscillation.', 'Explain Young’s double-slit experiment, state the fringe-width relation and identify how fringe width changes when wavelength or slit separation changes.', 'Compare X-ray, ultrasound, CT and MRI imaging by physical principle and one limitation of each.'],
    chapters: [
      { outcomes: ['Apply Newton’s law of gravitation to point masses.', 'Relate gravitational field strength, potential energy and circular orbital motion.'], example: 'For fixed masses, changing separation from r to 2r changes force to F/4 because F ∝ 1/r².', check: 'Explain why an astronaut in orbit experiences apparent weightlessness even though gravity is present.' },
      { outcomes: ['Use the first law of thermodynamics with a clearly stated sign convention.', 'Relate macroscopic gas variables to molecular motion and entropy.'], example: 'If a gas absorbs 500 J and does 200 J of work, ΔU = Q − W = 500 − 200 = 300 J.', check: 'State what happens to internal energy when heat is added and the gas does no work.' },
      { outcomes: ['Identify the defining acceleration-displacement relation for SHM.', 'Calculate period, frequency, angular frequency and energy in a simple oscillator.'], example: 'For m = 0.50 kg and k = 200 N m⁻¹, T = 2π√(m/k) = 2π√0.0025 ≈ 0.314 s.', check: 'At which positions are speed and acceleration respectively maximum?' },
      { outcomes: ['Distinguish interference from diffraction.', 'Use path difference and slit relations to predict maxima, minima and fringe spacing.'], example: 'If λ = 600 nm, L = 2.0 m and slit separation d = 0.50 mm, Δy = λL/d = 2.4 mm.', check: 'Predict the effect on fringe spacing if slit separation is doubled.' },
      { outcomes: ['Define electric potential and capacitance.', 'Calculate energy stored in a capacitor and equivalent capacitance in series or parallel.'], example: 'A 4 μF capacitor at 12 V stores U = ½CV² = 0.5 × 4×10⁻⁶ × 144 = 288 μJ.', check: 'Explain why capacitors in parallel have a greater equivalent capacitance.' },
      { outcomes: ['Relate peak, rms, frequency and period for sinusoidal AC.', 'Explain mutual induction and transformer turns ratio.'], example: 'For V₀ = 311 V, Vᵣₘₛ = V₀/√2 ≈ 220 V.', check: 'An ideal transformer has 500 primary turns and 100 secondary turns. Is it step-up or step-down?' },
      { outcomes: ['Apply E = hf and the photoelectric equation.', 'Explain threshold frequency and de Broglie wavelength.'], example: 'If photon energy is 5 eV and work function is 2 eV, maximum photoelectron kinetic energy is 3 eV.', check: 'Why does increasing light intensity below threshold frequency not eject electrons in the basic model?' },
      { outcomes: ['Describe alpha, beta and gamma decay and write balanced nuclear equations.', 'Use decay law, half-life and mass-energy equivalence.'], example: 'After 3 half-lives, N/N₀ = (1/2)³ = 1/8 = 12.5%.', check: 'Compare penetration and ionising power of alpha, beta and gamma radiation.' },
      { outcomes: ['Interpret redshift and Hubble’s law.', 'Identify observational evidence supporting an evolving universe.'], example: 'Using v = H₀d, doubling distance doubles recession speed within the simple Hubble-law model.', check: 'Name two independent observations that support the Big Bang model.' },
      { outcomes: ['Distinguish weather from climate.', 'Explain albedo and the greenhouse effect in Earth’s energy balance.'], example: 'A surface with high albedo reflects a larger fraction of incoming solar radiation than a dark surface.', check: 'Explain how greenhouse gases affect outgoing infrared radiation.' },
      { outcomes: ['Compare the physical principles of common medical imaging methods.', 'Discuss benefits, limitations and exposure considerations.'], example: 'Ultrasound is useful for soft-tissue and pregnancy imaging because it uses sound rather than ionising radiation.', check: 'Why may MRI be preferred over X-ray for some soft-tissue investigations?' },
      { outcomes: ['Describe hypothesis, experiment, evidence and peer scrutiny.', 'Evaluate uncertainty, correlation, causation and limitations of a scientific model.'], example: 'A correlation between screen time and sleep duration does not alone prove that screen time caused the sleep change; confounding factors may exist.', check: 'List two controls that improve the reliability of an experiment.' },
    ]
  },
  math: {
    mcqs: [
      m('If f(x) = 3x − 2, then f⁻¹(x) is:', ['(x−2)/3', '(x+2)/3', '3x+2', '2−3x'], 1, 'Set y = 3x − 2, swap x and y, then solve for y.'),
      m('The derivative of ln|x| for x ≠ 0 is:', ['x', '1/x', 'ln x', 'eˣ'], 1, 'This is the special integral/derivative case associated with power n = −1.'),
      m('The general solution of dy/dx = 4x is:', ['4x² + C', '2x² + C', 'x⁴ + C', '4 + C'], 1, 'Integrate 4x with respect to x.'),
      m('The slope of a line perpendicular to slope 2 is:', ['2', '−2', '1/2', '−1/2'], 3, 'For non-vertical perpendicular lines, slopes multiply to −1.'),
      m('The eccentricity of a parabola is:', ['0', 'Less than 1', '1', 'Greater than 1'], 2, 'A parabola has eccentricity exactly one.'),
      m('The Trapezoidal Rule approximates a definite integral numerically by summing areas of:', ['Circular sectors', 'Trapeziums', 'Right triangles only', 'Spheres'], 1, 'Adjacent function ordinates are connected by straight chords forming strips shaped as trapeziums.'),
    ],
    shortQ: ['State the conditions for continuity of f at x = a.', 'Differentiate y = (x² + 1)(3x − 2) using the product rule.', 'Evaluate ∫(3x² − 4x + 2) dx.', 'Find the centre and radius of (x − 2)² + (y + 1)² = 16.', 'Explain why the domain of an inverse trigonometric function is restricted.'],
    longQ: ['Use differentiation to find and classify stationary points of a given polynomial, showing the first- or second-derivative test.', 'Solve a separable first-order differential equation with an initial condition and interpret the constant.', 'Apply Newton–Raphson to approximate a root, showing at least two iterations and a stopping criterion.'],
    chapters: [
      { outcomes: ['Determine domain, range, composite and inverse functions.', 'Describe graph transformations and interpret intercepts and asymptotes.'], example: 'If f(x)=2x+3 and g(x)=x², then (f∘g)(x)=2x²+3 while (g∘f)(x)=(2x+3)²; composition order matters.', check: 'Find the inverse of f(x)=5x−7 and state its domain.' },
      { outcomes: ['Evaluate limits and test continuity at a point.', 'Differentiate using first principles or standard rules and interpret the gradient.'], example: 'For f(x)=x², f′(x)=2x; at x=3 the tangent gradient is 6.', check: 'State the three conditions required for continuity at x=a.' },
      { outcomes: ['Evaluate indefinite and definite integrals.', 'Use substitution or standard rules to reverse differentiation and interpret accumulated area.'], example: '∫(6x²−4)dx = 2x³−4x+C; differentiate the result to verify it.', check: 'Why must +C be included in an indefinite integral?' },
      { outcomes: ['Identify order and degree of a differential equation.', 'Solve simple separable equations and apply initial conditions.'], example: 'dy/dx=3x² gives y=x³+C. If y(0)=5, then C=5 and y=x³+5.', check: 'Distinguish a general solution from a particular solution.' },
      { outcomes: ['Select constant-acceleration equations using known quantities.', 'Interpret gradients and areas on displacement-time and velocity-time graphs.'], example: 'From rest, a=2 m s⁻² for 5 s: v=u+at=10 m s⁻¹; s=ut+½at²=25 m.', check: 'What physical quantity is represented by the area under a velocity-time graph?' },
      { outcomes: ['Calculate distance, midpoint and slope between two points.', 'Use line equations and parallel/perpendicular conditions.'], example: 'For A(1,2), B(5,5), slope = (5−2)/(5−1)=3/4.', check: 'Find the equation of a line through (2,−1) with slope 3.' },
      { outcomes: ['Recognise circle, parabola, ellipse and hyperbola from standard equations.', 'Identify centre, focus, vertex, axes and eccentricity where applicable.'], example: '(x−3)²+(y+2)²=25 has centre (3,−2) and radius 5.', check: 'State the eccentricity range for an ellipse and for a hyperbola.' },
      { outcomes: ['State principal domains and ranges of inverse trigonometric functions.', 'Sketch principal branches and evaluate standard exact values.'], example: 'sin⁻¹(1/2)=π/6 because π/6 lies in the principal range [−π/2,π/2].', check: 'Why is sin⁻¹x not the same as 1/sin x?' },
      { outcomes: ['Use identities to transform trigonometric equations.', 'Find solutions in a specified interval and account for periodicity.'], example: 'For sin x = 1/2 on [0,2π), solutions are x=π/6 and x=5π/6.', check: 'Explain why a trigonometric equation may have multiple solutions in one interval.' },
      { outcomes: ['Approximate roots using a numerical method.', 'Estimate error and decide when an iteration should stop.'], example: 'Newton–Raphson uses xₙ₊₁=xₙ−f(xₙ)/f′(xₙ); always check f′(xₙ) ≠ 0 and verify the final residual.', check: 'Give one reason a numerical iteration may fail to converge.' },
    ]
  },
  english: {
    mcqs: [
      m('A report usually presents information in a:', ['Random order', 'Structured and objective form', 'Purely fictional form', 'Dialogue only'], 1, 'Reports use headings and evidence-led sections.'),
      m('The central purpose of a thesis statement is to:', ['List every quotation', 'State the main claim or controlling idea', 'Replace the conclusion', 'Provide a dictionary definition only'], 1, 'A thesis guides the argument of an essay.'),
      m('Which is an example of personification?', ['As cold as ice', 'The wind whispered', 'A bright red rose', 'He ran quickly'], 1, 'A human action is attributed to a non-human thing.'),
      m('In reported speech, “I am tired,” she said becomes:', ['She said that I am tired', 'She said that she was tired', 'She says she tired', 'She said she is tiring'], 1, 'Pronoun and tense change to fit the reporting context.'),
      m('A persuasive paragraph is strongest when it includes:', ['Unsupported claims', 'A claim, evidence and reasoning', 'Only rhetorical questions', 'Unrelated quotations'], 1, 'Evidence and reasoning support the claim.'),
    ],
    shortQ: ['Write a concise character sketch of a major character from one prescribed short story.', 'Explain how imagery contributes to the mood of a prescribed poem.', 'Differentiate a summary from a critical response.', 'Convert a short direct-speech exchange into reported speech, observing tense and pronoun changes.'],
    longQ: ['Write an analytical response explaining the central theme, conflict and character development of The Pearl, supporting each point with textual evidence.', 'Prepare a formal report on a school-level issue with title, introduction, findings, conclusion and recommendations.', 'Compare the treatment of nature or human experience in two prescribed poems, referring to imagery, tone and structure.'],
    chapters: Array.from({ length: 15 }, (_, i) => ({
      outcomes: ['Identify the central idea, tone, audience and purpose of the prescribed text.', 'Support an interpretation with accurate textual evidence and explain the effect of language choices.'],
      example: `For Unit ${i + 1}, build a response in three steps: make a clear point about the text, cite a brief relevant detail, then explain how that detail supports your interpretation.`,
      check: 'Can you summarise the text in 3–4 sentences, identify its main theme and explain one important language feature?'
    }))
  },
  pakstudies: {
    mcqs: [
      m('In which year did Quaid-e-Azam present his Fourteen Points as a constitutional response to the Nehru Report?', ['1924', '1929', '1935', '1940'], 1, 'Muhammad Ali Jinnah presented his Fourteen Points in March 1929 to safeguard Muslim constitutional rights.'),
      m('The Objectives Resolution was moved by:', ['Muhammad Ali Jinnah', 'Liaquat Ali Khan', 'Allama Iqbal', 'A. K. Fazlul Huq'], 1, 'It was presented in the Constituent Assembly on 7 March and adopted on 12 March 1949.'),
      m('How many Articles are contained in the original 1973 Constitution of Pakistan (excluding schedules)?', ['150', '234', '280', '340'], 2, 'Enacted unanimously in April 1973, the Constitution comprises 280 Articles across 12 Parts.'),
      m('The Indus River system is especially important for Pakistan because it supports:', ['Only sea transport', 'Irrigation and agriculture', 'Volcanic activity', 'Polar research'], 1, 'The river and canal network supports irrigated agriculture.'),
      m('The United Nations was established in:', ['1919', '1945', '1947', '1955'], 1, 'The UN Charter entered into force in October 1945.'),
    ],
    shortQ: ['Explain the importance of the Lahore Resolution in the Pakistan Movement.', 'State two major constitutional features of the 1973 Constitution.', 'Describe two causes and two effects of water scarcity in Pakistan.', 'Explain how cultural diversity can strengthen national identity.'],
    longQ: ['Trace the major constitutional developments of Pakistan from independence to the 1973 Constitution.', 'Discuss the importance of agriculture, water resources and energy in Pakistan’s economic development, identifying key challenges.', 'Evaluate Pakistan’s foreign relations with neighbouring states and major international organisations using historical context.'],
    chapters: [
      { outcomes: ['Explain major milestones in the Pakistan Movement and constitutional development.', 'Relate historical decisions to political representation and national identity.'], example: 'A timeline answer should state the event, date, key actors and its significance rather than listing dates without explanation.', check: 'Explain the difference between the Allahabad Address and the Lahore Resolution.' },
      { outcomes: ['Locate major physical regions, rivers and climatic zones of Pakistan.', 'Explain how relief, climate and water availability influence settlement and economic activity.'], example: 'The Indus basin supports irrigation; seasonal river flows and uneven rainfall make storage and water management important.', check: 'How do the northern mountains influence climate and river systems?' },
      { outcomes: ['Classify key natural and human resources.', 'Evaluate constraints on agriculture, industry, energy and sustainable development.'], example: 'A resource-based answer links availability → infrastructure/technology → production → employment/income → sustainability.', check: 'Give two ways to improve water-use efficiency in agriculture.' },
      { outcomes: ['Describe regional languages, traditions and cultural practices.', 'Explain how pluralism, shared citizenship and constitutional rights support cohesion.'], example: 'A strong answer recognises regional identities while explaining common civic responsibilities and equal citizenship.', check: 'How can education promote respect for cultural diversity?' },
      { outcomes: ['Identify key features of the 1973 Constitution and parliamentary government.', 'Explain fundamental rights, federalism and separation of powers.'], example: 'In a federal system, powers are distributed between the federation and provinces under constitutional provisions.', check: 'Differentiate the roles of the executive, legislature and judiciary.' },
      { outcomes: ['Identify major foreign-policy principles and regional relationships.', 'Assess Pakistan’s participation in international and regional organisations.'], example: 'Structure a foreign-affairs response around national interest, geography, security, trade and diplomacy.', check: 'Give two opportunities and two challenges in Pakistan’s regional relations.' },
    ]
  },
  urdu: {
    mcqs: [
      m('تشبیہ میں بنیادی طور پر کس چیز کا اظہار ہوتا ہے؟', ['دو چیزوں میں مماثلت', 'زمانے کی تبدیلی', 'لفظ کی ضد', 'جملے کی نفی'], 0, 'تشبیہ میں کسی صفت کے اشتراک سے ایک چیز کو دوسری کے مانند قرار دیا جاتا ہے۔'),
      m('غزل کے ہر شعر کے دونوں مصرعوں میں قافیہ اور ردیف کی پابندی عموماً کس شعر میں ہوتی ہے؟', ['مطلع', 'مقطع', 'فرد', 'رباعی'], 0, 'مطلع کے دونوں مصرعے ہم قافیہ اور ہم ردیف ہوتے ہیں۔'),
      m('کسی تحریر کا مرکزی خیال کیا کہلاتا ہے؟', ['حاشیہ', 'موضوعی خیال', 'محاورہ', 'قافیہ'], 1, 'مرکزی خیال تحریر کا بنیادی پیغام یا تصور ہوتا ہے۔'),
      m('استعارہ میں:', ['حرفِ تشبیہ لازماً آتا ہے', 'مشابہت کو براہِ راست بیان کیا جاتا ہے', 'صرف سوال پوچھا جاتا ہے', 'لفظ دہرایا جاتا ہے'], 1, 'استعارہ میں ایک شے کو دوسری شے قرار دے کر معنی پیدا کیے جاتے ہیں۔'),
    ],
    shortQ: ['سبق کے مرکزی خیال کو اپنے الفاظ میں بیان کریں اور دو واقعات سے وضاحت کریں۔', 'غزل میں ردیف، قافیہ، مطلع اور مقطع کی تعریف مثالوں کے ساتھ لکھیں۔', 'تشبیہ اور استعارہ میں فرق واضح کریں۔', 'کسی نظم کے لہجے، منظر نگاری اور پیغام پر مختصر نوٹ لکھیں۔'],
    longQ: ['کسی منتخب نثری سبق کا خلاصہ، مرکزی خیال اور کردار نگاری مثالوں کے ساتھ تحریر کریں۔', 'منتخب غزل کے دو اشعار کی تشریح کریں اور ان میں استعمال ہونے والی ادبی صنعتوں کی نشان دہی کریں۔', 'ناول کے پلاٹ، کردار، ماحول اور مرکزی موضوع کا تنقیدی جائزہ پیش کریں۔'],
    chapters: [
      { outcomes: ['سبق کا مرکزی خیال، خلاصہ اور مصنف کا نقطۂ نظر واضح کریں۔', 'متن سے واقعات اور عبارت کے شواہد دے کر تشریح کریں۔'], example: 'تشریح میں پہلے سیاق و سباق، پھر آسان مفہوم، اور آخر میں مرکزی خیال یا سبق بیان کریں۔', check: 'کیا آپ سبق کا خلاصہ اصل متن سے غیر ضروری تفصیل لیے بغیر لکھ سکتے ہیں؟' },
      { outcomes: ['حمد و نعت اور نظم کے موضوع، جذبے اور پیغام کی وضاحت کریں۔', 'شعری زبان، آہنگ، تشبیہ اور استعارہ کی مثالیں شناخت کریں۔'], example: 'شعر کی تشریح میں مشکل الفاظ کے معنی، مفہوم، کیفیت اور شاعر کا پیغام الگ الگ واضح کریں۔', check: 'کسی شعر میں استعمال ہونے والی ایک صنعتِ بیان کی مثال تلاش کریں۔' },
      { outcomes: ['غزل کے شعر کی انفرادی معنویت اور مجموعی کیفیت سمجھائیں۔', 'قافیہ، ردیف، مطلع اور مقطع کی شناخت کریں۔'], example: 'غزل کے شعر کی تشریح کرتے وقت دونوں مصرعوں کا باہمی تعلق اور ممکنہ علامتی معنی بیان کریں۔', check: 'مطلع اور مقطع میں بنیادی فرق کیا ہے؟' },
      { outcomes: ['ناول کے پلاٹ، کردار، مکالمے اور ماحول کا تجزیہ کریں۔', 'ادبی اصطلاحات کو درست مثالوں کے ساتھ استعمال کریں۔'], example: 'کردار نگاری کے جواب میں کردار کی صفت لکھیں، پھر اس کے عمل یا مکالمے سے ثبوت دیں۔', check: 'پلاٹ اور موضوع میں فرق ایک مثال سے واضح کریں۔' },
    ]
  },
  tarjuma: {
    mcqs: [
      m('قرآن مجید کی تلاوت کے آداب میں کون سی بات شامل ہے؟', ['بے توجہی', 'پاکیزگی اور احترام', 'دوسروں کو تکلیف دینا', 'معانی سے مکمل بے خبری'], 1, 'تلاوت ادب، توجہ اور احترام کے ساتھ کی جاتی ہے۔'),
      m('ترجمہ پڑھتے وقت بنیادی مقصد کیا ہونا چاہیے؟', ['صرف الفاظ یاد کرنا', 'آیات کے مفہوم کو سمجھنا', 'سیاق کو نظر انداز کرنا', 'اپنی طرف سے معنی بنانا'], 1, 'ترجمہ فہمِ آیات میں مدد دیتا ہے؛ تفسیر اور سیاق کی اہمیت بھی برقرار رہتی ہے۔'),
      m('سورۃ الحجرات میں معاشرتی آداب کے ضمن میں کس عمل سے منع کیا گیا ہے؟', ['تحقیق کرنا', 'تمسخر اور غیبت', 'صلح کرانا', 'بھائی چارہ'], 1, 'سورۃ الحجرات میں تمسخر، بدگمانی اور غیبت سے اجتناب کی تعلیم دی گئی ہے۔'),
      m('وقف کی علامتوں کا مطالعہ کس لیے مفید ہے؟', ['رنگ پہچاننے کے لیے', 'درست مقام پر ٹھہرنے اور ملا کر پڑھنے کے لیے', 'صرف رفتار بڑھانے کے لیے', 'آیات حذف کرنے کے لیے'], 1, 'رموزِ اوقاف تلاوت کے دوران وقف و ابتدا کی رہنمائی کرتے ہیں۔'),
    ],
    shortQ: ['منتخب سورت کے مرکزی مضمون کو اپنے الفاظ میں بیان کریں۔', 'آیات کے ترجمے میں سیاق و سباق کی اہمیت واضح کریں۔', 'سورۃ الحجرات کی روشنی میں معاشرتی آداب کے چار نکات لکھیں۔', 'رموزِ اوقاف میں سے پانچ علامات کے نام اور استعمال بیان کریں۔'],
    longQ: ['منتخب نصابی سورت کے مرکزی مضامین، اخلاقی تعلیمات اور عملی زندگی سے تعلق پر جامع نوٹ لکھیں۔', 'قرآنی تعلیمات کی روشنی میں معاشرتی ذمہ داری، عدل، امانت اور باہمی احترام پر بحث کریں۔'],
    chapters: Array.from({ length: 23 }, (_, i) => ({
      outcomes: ['درج شدہ عنوان یا منتخب آیات کا بنیادی مفہوم درست طور پر بیان کریں۔', 'متن سے حاصل ہونے والی اخلاقی یا عملی رہنمائی کو روزمرہ زندگی سے مربوط کریں.'],
      example: `حصہ ${i + 1} کے مطالعے میں پہلے اصل عربی متن کی درست قرأت، پھر مستند ترجمہ، پھر سیاق اور آخر میں مرکزی تعلیمات اپنے الفاظ میں نوٹ کریں۔`,
      check: 'کیا آپ منتخب حصے کا مرکزی مضمون، اہم الفاظ اور کم از کم دو عملی اسباق بیان کر سکتے ہیں؟'
    }))
  }
};
