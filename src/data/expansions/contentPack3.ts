// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · CONTENT PACK 3 — more Learning Paths, Writing Lab formats and Careers.
// All text is original NOVA study material. Entry requirements, tests and fees
// change: always confirm them with the official institution or board.
// Merged (de-duplicated by id) at the bottom of learningPaths.ts, writing.ts, careers.ts.
// ═════════════════════════════════════════════════════════════════════════════
import type { LearningPath } from '../knowledge/learningPaths';
import type { WTemplate } from '../knowledge/writing';
import type { Career } from '../knowledge/careers';

const v = (x: Record<string, string>, k: string, d: string) => (x[k]?.trim() ? x[k].trim() : d);

// ── Learning Paths ───────────────────────────────────────────────────────────
export const X3_LEARNING_PATHS: LearningPath[] = [
  {
    id: 'study-skills-memory', title: 'Study Skills & Memory', subtitle: 'Learn how learning works, then use it.', icon: '◇',
    tool: { id: 'review', label: 'Open Review · SRS' },
    steps: [
      { title: 'Spacing beats cramming', minutes: 3, body: ['Memory fades without revisiting. Reviewing the same material across several days keeps it far longer than one long session.', 'A simple rhythm: review soon after learning, then after a few days, then after about a week. NOVA’s Review · SRS automates this.'] },
      { title: 'Test yourself, do not just reread', minutes: 3, body: ['Rereading feels productive because the text looks familiar, but familiarity is not recall. Close the page and retrieve the idea from memory.', 'Turn headings into questions and answer them aloud or on paper. Wrong answers are useful: they show exactly what to fix.'] },
      { title: 'Mix and explain', minutes: 4, body: ['Interleaving means mixing different problem types in one session. It feels harder than blocks of one type, but it trains you to choose the right method.', 'Explaining a topic in simple words, as if teaching a friend, quickly exposes gaps in understanding.'] },
      { title: 'Protect the basics', minutes: 3, body: ['Sleep helps consolidate what you studied; trading it for extra late-night hours often backfires.', 'Short breaks, water and a tidy workspace reduce friction. Put your phone out of reach during focused blocks.'] },
    ],
    checkpoint: [
      { q: 'Which schedule usually supports longer-lasting memory?', o: ['One six-hour session the night before', 'Reading once very slowly', 'Several shorter reviews spread over days', 'Only highlighting'], a: 2, why: 'Spaced practice gives your memory repeated chances to retrieve and strengthen the material.' },
      { q: 'Why is self-testing often better than rereading?', o: ['Retrieval practice strengthens recall and reveals gaps', 'It is always faster', 'It avoids all mistakes', 'It needs no preparation'], a: 0, why: 'Trying to recall forces the memory to work and shows what you do not yet know.' },
      { q: 'What does interleaving mean?', o: ['Studying only one topic until finished', 'Studying with music only', 'Skipping hard topics', 'Mixing related topics or problem types within a session'], a: 3, why: 'Mixing problem types trains you to recognise which method each one needs.' },
      { q: 'You get a question wrong in practice. The most useful response is to…', o: ['Ignore it', 'Work out why, fix the idea, and retry it later', 'Delete the question', 'Assume the paper is unfair'], a: 1, why: 'Understanding the cause and retrying later turns a mistake into learning.' },
    ],
  },
  {
    id: 'writing-clearly', title: 'Writing Clearly', subtitle: 'Plan, draft, trim and proofread any text.', icon: '✎',
    tool: { id: 'writinglab', label: 'Open Writing Lab' },
    steps: [
      { title: 'Know purpose and reader', minutes: 3, body: ['Before writing, decide what the reader should know or do afterwards. Every sentence should serve that aim.', 'A formal letter, an essay and a message to a friend differ in tone, layout and vocabulary. Match them to the reader.'] },
      { title: 'Plan in three parts', minutes: 3, body: ['Jot down the main point, three supporting points and one example for each. This takes two minutes and saves rewriting.', 'Order points from strongest to most specific, or in time order for stories and reports.'] },
      { title: 'One idea per paragraph', minutes: 4, body: ['Start a paragraph with its main idea, support it with an example or reason, and finish by linking to the next point.', 'Linking words such as however, therefore and for instance show how ideas connect. Use them where they add meaning, not to pad.'] },
      { title: 'Trim and proofread', minutes: 4, body: ['Cut filler like “in my opinion I think that”. Prefer concrete verbs and short sentences when meaning allows.', 'Proofread once for meaning, once for grammar and punctuation, and once for spelling. Reading aloud catches clumsy phrases.'] },
    ],
    checkpoint: [
      { q: 'What should you decide before you start writing?', o: ['The font', 'The final word count only', 'Your purpose and who will read it', 'Nothing; just start'], a: 2, why: 'Purpose and reader determine content, tone and format.' },
      { q: 'Where does the main idea of a paragraph usually go?', o: ['At the beginning, in a clear topic sentence', 'Nowhere', 'Only in the last word', 'In the title only'], a: 0, why: 'A clear opening sentence tells the reader what the paragraph is about.' },
      { q: 'Which linking word shows contrast?', o: ['Moreover', 'Therefore', 'For instance', 'However'], a: 3, why: '“However” signals that the next idea contrasts with the previous one.' },
      { q: 'Which is the best proofreading habit?', o: ['Read once, quickly', 'Check meaning, grammar and spelling in separate passes', 'Skip it if short', 'Only run a spell-checker'], a: 1, why: 'Separate passes help you notice different kinds of errors.' },
    ],
  },
  {
    id: 'computational-thinking', title: 'Computational Thinking', subtitle: 'Break problems down and design steps before coding.', icon: '⌬',
    tool: { id: 'studyhub', label: 'Open Study Hub' },
    steps: [
      { title: 'Decompose the problem', minutes: 3, body: ['Large problems become manageable when split into smaller parts that can be solved one at a time.', 'Example: “build a quiz app” becomes questions, scoring, display and saving results.'] },
      { title: 'Spot patterns and abstract', minutes: 3, body: ['Look for repeated structure. If you do the same steps for different inputs, those steps can become a function or loop.', 'Abstraction means ignoring details that do not matter for the task so the essential idea stays clear.'] },
      { title: 'Write the algorithm first', minutes: 4, body: ['An algorithm is a precise, finite sequence of steps. Write it in plain language or pseudocode before choosing a programming language.', 'Include inputs, the processing steps, the decisions (if/else), the repeats (loops) and the output.'] },
      { title: 'Test with small cases', minutes: 4, body: ['Trace your steps by hand using a tiny input, then edge cases: empty input, one item, the largest or smallest value.', 'When a program fails, narrow down where the actual result first differs from the expected result.'] },
    ],
    checkpoint: [
      { q: 'What is decomposition?', o: ['Deleting code', 'Making the screen darker', 'Breaking a problem into smaller parts', 'Copying a solution'], a: 2, why: 'Smaller parts are easier to understand, solve and test.' },
      { q: 'An algorithm is…', o: ['A finite, ordered set of steps to solve a problem', 'A random list of ideas', 'Only a program in Python', 'A type of hardware'], a: 0, why: 'Algorithms are precise sequences of steps, independent of any one language.' },
      { q: 'Which is a useful edge case for a function that finds the largest number in a list?', o: ['A list with several positive numbers', 'A list of the same length as before', 'A list sorted ascending', 'An empty list'], a: 3, why: 'An empty list has no largest value, so the program must handle it deliberately.' },
      { q: 'Repeated identical steps for many inputs suggest using…', o: ['More comments', 'A loop or function', 'A bigger screen', 'Random numbers'], a: 1, why: 'Loops and functions capture repeated structure once.' },
    ],
  },
  {
    id: 'focus-and-wellbeing', title: 'Focus & Wellbeing', subtitle: 'Sustainable habits for energy, attention and mood.', icon: '☼',
    tool: { id: 'system', label: 'Open System & Habits' },
    steps: [
      { title: 'Work in focused blocks', minutes: 3, body: ['Try 25 minutes of single-task work followed by a short break (the Pomodoro method). Adjust the length to what you can sustain.', 'Decide the task before the timer starts, and write down distractions to deal with later rather than switching.'] },
      { title: 'Make habits small', minutes: 3, body: ['Anchor a new habit to an existing routine, such as reviewing flashcards right after dinner.', 'Start so small it feels almost too easy. Consistency builds identity; intensity can follow later.'] },
      { title: 'Sleep, movement and food', minutes: 4, body: ['Regular sleep times, daily movement and regular meals with water support concentration and mood.', 'If you have ongoing health concerns, trouble sleeping or low mood that persists, speak with a doctor or a trusted adult. NOVA gives general information, not medical advice.'] },
      { title: 'Plan a weekly reset', minutes: 3, body: ['Once a week, look at what went well, what felt heavy, and choose one small change.', 'Rest is part of the plan. Scheduling downtime makes it easier to return to work with a clear mind.'] },
    ],
    checkpoint: [
      { q: 'What is a good way to build a new habit?', o: ['Make it huge immediately', 'Rely on motivation alone', 'Attach a small action to an existing routine', 'Change many habits on one day'], a: 2, why: 'Small actions linked to existing routines are easier to repeat.' },
      { q: 'What should you do with distracting thoughts during a focus block?', o: ['Note them down and handle them after', 'Follow each one', 'Quit the session', 'Check your phone'], a: 0, why: 'Capturing them keeps the thought safe without breaking concentration.' },
      { q: 'Which supports concentration over time?', o: ['Skipping sleep before every test', 'Only caffeine', 'Never taking breaks', 'Regular sleep, movement and meals'], a: 3, why: 'Basic physical routines support attention and mood.' },
      { q: 'If low mood or poor sleep persists for weeks, a sensible step is to…', o: ['Ignore it', 'Talk to a doctor or trusted adult', 'Only read more productivity tips', 'Study harder'], a: 1, why: 'Persistent concerns deserve proper support beyond self-help tips.' },
    ],
  },
];

// ── Writing Lab ──────────────────────────────────────────────────────────────
export const X3_WRITING: WTemplate[] = [
  { id: 'speech', name: 'Speech', kind: 'Other', purpose: 'A spoken address that informs or persuades an audience.',
    steps: ['Greet the audience and the chair/guests.', 'State your topic and why it matters.', 'Make two or three clear points with a story or fact each.', 'Address the audience directly (“Have you ever…?”).', 'End with a call to action and thank the listeners.'],
    phrases: ['Respected principal, teachers and dear friends,', 'Today I would like to talk about…', 'Let me ask you a question…', 'Imagine a world where…', 'In conclusion, let us all resolve to…', 'Thank you for listening.'],
    checklist: ['Formal greeting', 'Clear topic in the first lines', 'Short, speakable sentences', 'Rhetorical question or example', 'Memorable ending and thanks'],
    mistakes: ['Writing like an essay with long sentences', 'No greeting or closing', 'Too many points for the time available'] },
  { id: 'diary', name: 'Diary entry', kind: 'Other', purpose: 'A personal, informal account of events and feelings.',
    steps: ['Write the date and day at the top.', 'Begin with “Dear Diary” if required.', 'Describe what happened in order.', 'Add feelings and thoughts, not only events.', 'Close with a reflection or plan.'],
    phrases: ['Today was…', 'I could hardly believe that…', 'I felt a mixture of nervous and excited…', 'Looking back, I realise…', 'Tomorrow I will…'],
    checklist: ['Date and day', 'First-person voice', 'Events plus feelings', 'Informal but correct grammar', 'A short reflection'],
    mistakes: ['Third-person narration', 'Only listing events', 'Forgetting the date'],
    fields: [{ k: 'date', label: 'Date', ph: 'e.g. Monday, 10 March' }, { k: 'event', label: 'Main event', ph: 'e.g. our school sports day' }, { k: 'feel', label: 'How you felt', ph: 'e.g. proud and a little tired' }, { k: 'plan', label: 'Tomorrow’s plan', ph: 'e.g. thank my coach' }],
    draft: x => `${v(x, 'date', '[Date]')}\n\nDear Diary,\n\nToday was memorable because of ${v(x, 'event', '[the main event]')}. From the moment it began, I felt ${v(x, 'feel', '[your feelings]')}. [Add two or three details in the order they happened.]\n\nLooking back, I realise [one thing you learned]. Tomorrow I will ${v(x, 'plan', '[your plan]')}.\n\nGoodnight.` },
  { id: 'article', name: 'Article', kind: 'Essay', purpose: 'A magazine or newspaper piece with a catchy title for a general reader.',
    steps: ['Write an attention-grabbing title and your name (by-line).', 'Open with a hook: a question, fact or short scene.', 'Develop two or three sections, each with one idea.', 'Support with facts, examples or quotes.', 'End with a thought-provoking conclusion.'],
    phrases: ['It is hard to ignore the fact that…', 'Experts suggest that…', 'Consider the case of…', 'The solution may be simpler than we think.', 'The time to act is now.'],
    checklist: ['Interesting title', 'Strong opening hook', 'Short, clear paragraphs', 'Examples or evidence', 'Clear conclusion'],
    mistakes: ['Dull title', 'One long paragraph', 'Opinion with no support'] },
  { id: 'bookreview', name: 'Book / film review', kind: 'Essay', purpose: 'Summarise and evaluate a book or film for other readers.',
    steps: ['Give the title, author/director and genre.', 'Summarise the plot briefly without revealing the ending.', 'Comment on characters, themes and style.', 'Give your balanced opinion with reasons.', 'Recommend it, or say for whom it is suited.'],
    phrases: ['The story follows…', 'The central theme is…', 'The author skilfully portrays…', 'One weakness is that…', 'I would recommend this to readers who enjoy…'],
    checklist: ['Basic details', 'Short spoiler-free summary', 'Themes and characters', 'Reasoned opinion', 'Clear recommendation'],
    mistakes: ['Retelling the whole plot', 'Opinion without reasons', 'Revealing the ending'] },
  { id: 'jobapp', name: 'Job application letter', kind: 'Letter', purpose: 'Apply for a post and show you are suitable.',
    steps: ['Your address and date; employer’s designation and address.', 'Subject line: Application for the post of …', 'Opening: state the post and where you saw it.', 'Body: education, skills and relevant experience.', 'Close politely and mention enclosed documents.', 'Yours faithfully (Dear Sir/Madam) and your name.'],
    phrases: ['I wish to apply for the post of…', 'I hold a degree/diploma in…', 'I have experience in…', 'I would welcome the opportunity of an interview.', 'I enclose my CV and copies of my certificates.'],
    checklist: ['Correct format and subject line', 'Matches your skills to the job', 'Polite, formal tone', 'No spelling errors', 'Correct sign-off'],
    mistakes: ['Using “Yours sincerely” with Dear Sir/Madam', 'Informal language', 'Not mentioning enclosures'],
    fields: [{ k: 'name', label: 'Your name', ph: 'e.g. Ayesha Khan' }, { k: 'post', label: 'Post', ph: 'e.g. Junior Accountant' }, { k: 'org', label: 'Organisation', ph: 'e.g. Crescent Traders' }, { k: 'qual', label: 'Qualification', ph: 'e.g. B.Com (Hons)' }, { k: 'skill', label: 'Key skill/experience', ph: 'e.g. bookkeeping and Excel' }],
    draft: x => `[Your address]\n[Date]\n\nThe Manager,\n${v(x, 'org', '[Organisation]')},\n[Address]\n\nSubject: Application for the post of ${v(x, 'post', '[Post]')}\n\nDear Sir/Madam,\n\nI wish to apply for the post of ${v(x, 'post', '[Post]')} advertised in [source]. I hold ${v(x, 'qual', '[qualification]')} and have experience in ${v(x, 'skill', '[skills]')}.\n\n[Add one or two sentences showing how your strengths match the job.]\n\nI would welcome the opportunity of an interview and enclose my CV and certificates.\n\nYours faithfully,\n${v(x, 'name', '[Your name]')}` },
  { id: 'invitation', name: 'Invitation', kind: 'Letter', purpose: 'Invite someone to an event with the key details.',
    steps: ['Greeting or title.', 'State the event and the reason.', 'Give date, time and venue.', 'Mention any dress code, RSVP or special guests.', 'Close warmly.'],
    phrases: ['You are cordially invited to…', 'We would be delighted if you could join us.', 'Kindly confirm your attendance by…', 'We look forward to seeing you.'],
    checklist: ['Event, date, time, venue', 'Contact or RSVP', 'Warm, polite tone', 'Short and clear'],
    mistakes: ['Missing venue or time', 'Too long', 'No RSVP detail'],
    fields: [{ k: 'guest', label: 'Guest', ph: 'e.g. Dear Mr. Raza' }, { k: 'event', label: 'Event', ph: 'e.g. our annual science fair' }, { k: 'when', label: 'Date & time', ph: 'e.g. Friday, 5 April, 10 a.m.' }, { k: 'where', label: 'Venue', ph: 'e.g. School Hall' }, { k: 'from', label: 'From', ph: 'e.g. Sana' }],
    draft: x => `${v(x, 'guest', '[Dear …]')},\n\nYou are cordially invited to ${v(x, 'event', '[the event]')}, to be held on ${v(x, 'when', '[date and time]')} at ${v(x, 'where', '[venue]')}.\n\nWe would be delighted if you could join us. Kindly confirm your attendance by [date].\n\nWith warm regards,\n${v(x, 'from', '[Your name]')}` },
];

// ── Careers ──────────────────────────────────────────────────────────────────
export const X3_CAREERS: Career[] = [
  { id: 'doctor', title: 'Doctor / Medical Professional', tags: ['research', 'people'], what: 'Diagnoses, treats and prevents illness in hospitals and clinics.',
    skills: ['Biology and chemistry', 'Careful observation', 'Empathy and communication', 'Staying calm under pressure'],
    path: ['MBBS (or BDS for dentistry) after FSc Pre-Medical', 'House job / internship', 'Postgraduate training in a speciality', 'Practice, teaching or research'],
    prepNow: ['Build strong biology and chemistry fundamentals', 'Practise MCQs regularly', 'Volunteer or shadow where permitted', 'Read the current admission rules early'], tests: ['Entry test such as MDCAT (confirm the current regulator and rules)'] },
  { id: 'civil', title: 'Civil Engineer', tags: ['build', 'design'], what: 'Plans and supervises roads, bridges, buildings, water and drainage systems.',
    skills: ['Mathematics and physics', 'Drawing and CAD', 'Project management', 'Safety and ethics'],
    path: ['BE/BSc Civil Engineering (4 yrs)', 'Register with the engineering council where required', 'Site or design work under supervision', 'Specialise (structures, water, transport) or manage projects'],
    prepNow: ['Strengthen mathematics and physics', 'Learn basic technical drawing', 'Observe local construction safely', 'Try free CAD tools'], tests: ['Engineering entry test such as ECAT/NET (confirm current requirements)'] },
  { id: 'accountant', title: 'Accountant / Finance Professional', tags: ['business', 'data'], what: 'Records, analyses and reports financial information, and helps organisations plan and stay compliant.',
    skills: ['Accounting principles', 'Spreadsheets', 'Attention to detail', 'Ethics and integrity'],
    path: ['B.Com / BBA or direct professional route', 'Professional qualification such as ACCA or CA (check current eligibility)', 'Audit, tax or finance roles', 'Senior finance or advisory career'],
    prepNow: ['Practise Excel basics', 'Learn how a balance sheet works', 'Follow business news', 'Keep a personal budget'], tests: ['Institute-specific admission and exam requirements'] },
  { id: 'journalist', title: 'Journalist / Content Creator', tags: ['people', 'design'], what: 'Researches and tells accurate stories in print, broadcast or digital media.',
    skills: ['Clear writing', 'Fact-checking', 'Interviewing', 'Ethics and responsibility', 'Basic audio/video/editing'],
    path: ['BS/BA in Mass Communication, English or a related subject', 'Build a portfolio (school magazine, blog, podcast)', 'Internship with a newsroom or media team', 'Reporter, editor, producer or independent creator'],
    prepNow: ['Write something short every week', 'Learn to verify sources', 'Read widely across viewpoints', 'Practise speaking clearly'], tests: ['University admission tests and interviews vary by institution'] },
  { id: 'lawyer', title: 'Lawyer', tags: ['people', 'business'], what: 'Advises clients, argues cases and helps people and organisations understand and follow the law.',
    skills: ['Reading and logical argument', 'Writing precisely', 'Public speaking', 'Research', 'Integrity'],
    path: ['LLB (check the current programme length and requirements)', 'Pupillage / training under a senior lawyer', 'Bar enrolment as required', 'Court practice, corporate work, or public service'],
    prepNow: ['Practise essays and debates', 'Read about your country’s constitution', 'Improve English and Urdu reading speed', 'Follow public-interest cases'], tests: ['Law admission test and bar requirements: confirm current rules'] },
  { id: 'pharmacist', title: 'Pharmacist', tags: ['research', 'people'], what: 'Prepares and advises on medicines, checks safe use and supports patient health.',
    skills: ['Chemistry and biology', 'Accuracy', 'Communication', 'Ethics and safety'],
    path: ['Pharm.D after FSc Pre-Medical (5 yrs, check current structure)', 'Registration with the pharmacy council', 'Hospital, community, industry or regulatory roles', 'Specialise or pursue research'],
    prepNow: ['Strengthen chemistry fundamentals', 'Learn to read units and doses carefully', 'Practise explaining science simply'], tests: ['Entry test such as MDCAT or university-specific tests (confirm current rules)'] },
];
