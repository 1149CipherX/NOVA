import { useMemo, useState } from 'react';
import { Languages, Check, RotateCcw, Plus, Trash2, Search } from 'lucide-react';
import { SUBJECTS, type Mcq } from '@/data/subjects/study';
import { ENGLISH_CONFUSABLE_PAIRS, ENGLISH_ERROR_DRILLS, ENGLISH_PRECIS_DRILL } from '@/data/knowledge/moduleEmpowerPack';
import { ENGLISH_EXAM_SYSTEM } from '@/data/subjects/moreStudySystems';
import { addXp } from '@/lib/xp';
import { dayKey } from '@/lib/utils';
import { VOCAB, RC_ROADMAP } from '@/data/subjects/learn';
import { IdiomsTab } from './Boosters';
import { VocabQuiz } from './StudyExtra';
import { Btn, McqBank, ModuleShell, Section, Tabs, useLocalState, type ModuleProps } from '@/components/ui';
import { useBrand } from '@/lib/brand';

type Tab = 'textbook' | 'grammar' | 'vocabulary' | 'reading' | 'writing' | 'practice' | 'extras';
type Word = { word: string; meaning: string; example: string; addedAt: number };

const TENSES = [
  ['Present Simple', 'Subject + base verb (s/es)', 'She studies every evening.', 'Habits, facts and routines.'],
  ['Present Continuous', 'Subject + am/is/are + verb-ing', 'She is studying now.', 'An action happening now or around now.'],
  ['Present Perfect', 'Subject + has/have + past participle', 'She has completed the task.', 'A past action connected to the present.'],
  ['Present Perfect Continuous', 'Subject + has/have been + verb-ing', 'She has been studying for two hours.', 'An action continuing from the past until now.'],
  ['Past Simple', 'Subject + past form', 'They visited Lahore yesterday.', 'A completed action at a definite past time.'],
  ['Past Continuous', 'Subject + was/were + verb-ing', 'They were reading at 8 pm.', 'An action in progress at a past time.'],
  ['Past Perfect', 'Subject + had + past participle', 'The train had left before we arrived.', 'An earlier past action before another past event.'],
  ['Past Perfect Continuous', 'Subject + had been + verb-ing', 'He had been waiting for an hour.', 'Duration before a point in the past.'],
  ['Future Simple', 'Subject + will + base verb', 'I will revise tomorrow.', 'Predictions, decisions and future actions.'],
  ['Future Continuous', 'Subject + will be + verb-ing', 'I will be travelling at noon.', 'An action in progress at a future time.'],
  ['Future Perfect', 'Subject + will have + past participle', 'We will have finished by Friday.', 'An action completed before a future deadline.'],
  ['Future Perfect Continuous', 'Subject + will have been + verb-ing', 'By June, she will have been teaching for ten years.', 'Duration up to a specified future point.'],
] as const;

const GRAMMAR = [
  { title: 'Parts of speech', body: 'Noun names a person, place, thing or idea; pronoun replaces a noun; verb expresses action or state; adjective describes a noun; adverb modifies a verb, adjective or adverb; preposition shows relation; conjunction joins words or clauses; interjection expresses sudden feeling.', ex: 'The diligent student quickly completed the difficult exercise.' },
  { title: 'Subject–verb agreement', body: 'A singular subject normally takes a singular verb; a plural subject takes a plural verb. Ignore intervening phrases when identifying the true subject. With each/every/either/neither used as the subject, use a singular verb.', ex: 'The list of chapters is on the desk. / The students are ready.' },
  { title: 'Articles', body: 'Use a before a consonant sound and an before a vowel sound. Use the for a specific or already identified noun and for many unique references. Do not use an article with plural or uncountable nouns when speaking generally.', ex: 'a university, an hour, the book on the table, Water is essential.' },
  { title: 'Prepositions', body: 'At commonly identifies a precise time or point; on a day or surface; in a month, year, longer period or enclosed space. Prepositions also form fixed combinations, so learn them in context.', ex: 'at 7 o’clock; on Monday; in November; interested in science.' },
  { title: 'Clauses and sentences', body: 'An independent clause expresses a complete thought. A dependent clause cannot stand alone. A simple sentence has one independent clause; a compound sentence joins independent clauses; a complex sentence contains an independent and at least one dependent clause.', ex: 'Although it rained, we continued the match.' },
  { title: 'Conditionals', body: 'Zero: If + present, present (general truth). First: If + present, will + base verb (real possibility). Second: If + past, would + base verb (hypothetical present/future). Third: If + past perfect, would have + past participle (imagined past).', ex: 'If I study, I will improve. / If I had studied, I would have passed.' },
  { title: 'Punctuation', body: 'A full stop ends a statement; comma separates items or clauses where appropriate; semicolon joins closely related independent clauses; colon introduces an explanation or list; apostrophe marks possession or contractions; quotation marks enclose direct speech.', ex: 'Sami said, “I have finished my assignment.”' },
  { title: 'Commonly confused words', body: 'Their = belonging to them; there = a place; they’re = they are. Your = belonging to you; you’re = you are. Its = possessive; it’s = it is. Affect is usually a verb; effect is usually a noun.', ex: 'They’re leaving their books there.' },
  { title: 'Parallelism & clarity', body: 'Items in a list or comparison should follow the same grammatical pattern (all nouns, all infinitives, or all -ing forms). Keeping structure parallel makes essays smoother and easier to read.', ex: 'She likes reading novels, solving puzzles and writing essays.' },
  { title: 'Modals & subtle meanings', body: 'Can/could express ability or possibility; may/might express permission or uncertainty; must expresses strong obligation or logical certainty; should expresses advice.', ex: 'You should revise daily so you can answer confidently.' },
  { title: 'Gerunds, participles & infinitives', body: 'Gerunds act as nouns (-ing); participles modify nouns like adjectives (-ing / -ed); infinitives are base forms (to + verb, or bare verb after make, let, had better).', ex: 'Studying (gerund) regularly keeps motivated (participle) learners ready to excel (infinitive).' },
  { title: 'Subjunctive mood & inversion', body: 'Unreal wishes use “were” across all persons. Formal conditional inversion omits “if”: “Had I known…” (3rd) and “Were he to apply…” (2nd). Negative adverbs (Never, Seldom, Hardly) invert auxiliary and subject.', ex: 'Had they checked the formula, they would not have dropped a mark.' },
  { title: 'Tag questions & correlatives', body: 'Positive statement → negative tag; negative statement (including nobody/seldom) → positive tag. Let’s uses “shall we?”. Keep paired correlatives exact: No sooner…than, Scarcely/Hardly…when.', ex: 'No sooner had the invigilator entered than silence fell.' },
  { title: 'Defining vs non-defining relative clauses', body: 'Defining clauses identify which noun we mean and never take commas (who, which, that). Non-defining clauses add extra non-essential detail, use commas around them, and use which/who—never that.', ex: 'The calculator that I bought works offline. / Newton’s Principia, which was published in 1687, shaped physics.' },
  { title: 'Past modals & deduction', body: 'Must have + V3 signals logical certainty about the past; might/could have + V3 signals past possibility; should have + V3 shows unfulfilled advice or regret.', ex: 'The streets are wet; it must have rained overnight.' },
  { title: 'Phrasal verbs & fixed prepositions', body: 'Paired prepositions change meaning completely: look after (care for), look up to (admire), call off (cancel), comply with, refrain from, accustomed to + gerund (-ing).', ex: 'Students should refrain from memorising without understanding.' },
  { title: 'Joining clauses without run-ons', body: 'Avoid joining two independent clauses with only a comma (comma splice). Connect them using a full stop, a semicolon, a semicolon + conjunctive adverb (; however,), or a comma + FANBOYS conjunction.', ex: 'The battery dropped below 25%; consequently, Battery Saver activated.' },
];

const TRANSFORMATIONS = [
  { type: 'Active → Passive', rule: 'Object + appropriate form of be + past participle (+ by + agent)', a: 'The teacher explains the lesson.', b: 'The lesson is explained by the teacher.' },
  { type: 'Active → Passive (past)', rule: 'Keep the tense: was/were + past participle for simple past.', a: 'The team won the match.', b: 'The match was won by the team.' },
  { type: 'Active → Passive (continuous)', rule: 'is/am/are/was/were + being + past participle.', a: 'The committee is reviewing the results.', b: 'The results are being reviewed by the committee.' },
  { type: 'Active → Passive (future)', rule: 'will be + past participle', a: 'They will announce the result.', b: 'The result will be announced.' },
  { type: 'Active → Passive (perfect)', rule: 'has/have/had + been + past participle', a: 'She has submitted the assignment.', b: 'The assignment has been submitted by her.' },
  { type: 'Active → Passive (modal)', rule: 'modal + be + past participle', a: 'Students must verify every formula.', b: 'Every formula must be verified by students.' },
  { type: 'Imperative → Passive', rule: 'Let + object + be + past participle', a: 'Switch off the projector.', b: 'Let the projector be switched off.' },
  { type: 'Direct → Indirect speech', rule: 'Adjust pronouns, tense and time/place expressions when the reporting context requires it.', a: 'He said, “I am tired.”', b: 'He said that he was tired.' },
  { type: 'Universal truth → Indirect', rule: 'Keep present simple tense unchanged for scientific facts or proverbs.', a: 'She said, “Light travels faster than sound.”', b: 'She said that light travels faster than sound.' },
  { type: 'Yes/No Question → Indirect', rule: 'Use asked/wondered + if/whether for yes/no questions; use statement word order.', a: 'She asked, “Are you ready?”', b: 'She asked whether I was ready.' },
  { type: 'Wh-Question → Indirect speech', rule: 'Keep the Wh-word (what/where/why), remove do/did, and place subject before verb.', a: 'The invigilator asked, “Why did you arrive late?”', b: 'The invigilator asked why I had arrived late.' },
  { type: 'Command → Indirect speech', rule: 'Use told/ordered/requested + object + to-infinitive; use not to for negative commands.', a: 'The officer said, “Wait here.”', b: 'The officer ordered them to wait there.' },
  { type: 'Exclamation → Indirect speech', rule: 'Use exclaimed with joy/sorrow/wonder + that-clause in statement order.', a: 'He said, “What a clear explanation!”', b: 'He exclaimed that it was a very clear explanation.' },
  { type: 'Affirmative → Negative (same meaning)', rule: 'Use not + antonym or “none but / cannot help + -ing” so sense stays identical.', a: 'Only diligent revision brings mastery.', b: 'None but diligent revision brings mastery.' },
];

const GRAMMAR_QUIZ: (Mcq & { cat: 'tenses' | 'voice' | 'syntax' })[] = [
  { cat: 'tenses', q: 'Choose the correct verb: Each of the students ___ a notebook.', o: ['have', 'has', 'are having', 'were'], a: 1, why: 'Each is singular, so it takes has.' },
  { cat: 'syntax', q: 'Choose the correct article: He is ___ honest man.', o: ['a', 'an', 'the', 'no article'], a: 1, why: 'Honest begins with a vowel sound because h is silent.' },
  { cat: 'tenses', q: 'Identify the tense: “They have been working since morning.”', o: ['Present perfect', 'Past continuous', 'Present perfect continuous', 'Present continuous'], a: 2, why: 'Has/have been + verb-ing expresses present perfect continuous.' },
  { cat: 'voice', q: 'Choose the correct passive: “People speak English worldwide.”', o: ['English spoke worldwide.', 'English is spoken worldwide.', 'English has speak worldwide.', 'English was speaking worldwide.'], a: 1, why: 'Present simple passive uses am/is/are + past participle.' },
  { cat: 'voice', q: 'Choose the correct indirect form: He said, “I am busy.”', o: ['He said that I am busy.', 'He said that he was busy.', 'He says he busy.', 'He told that he is busy.'], a: 1, why: 'In a past reporting context, present simple/continuous commonly backshifts to past.' },
  { cat: 'syntax', q: 'Which word is an adverb in “She spoke softly”?', o: ['She', 'spoke', 'softly', 'none'], a: 2, why: 'Softly modifies the verb spoke.' },
  { cat: 'tenses', q: 'Choose the correct conditional: If it rains, we ___ at home.', o: ['stayed', 'would stayed', 'will stay', 'had stayed'], a: 2, why: 'First conditional: if + present simple, will + base verb.' },
  { cat: 'syntax', q: 'Choose the correct word: The dog wagged ___ tail.', o: ['it’s', 'its', 'their', 'there'], a: 1, why: 'Its is the possessive form; it’s means it is.' },
  { cat: 'syntax', q: 'Which is a complex sentence?', o: ['The sun set.', 'Ali came and Sara left.', 'When the bell rang, the students entered.', 'Open the door.'], a: 2, why: 'It contains a dependent when-clause and an independent clause.' },
  { cat: 'syntax', q: 'Choose the correct preposition: She is interested ___ physics.', o: ['on', 'at', 'in', 'for'], a: 2, why: 'The standard collocation is interested in.' },
  { cat: 'syntax', q: 'Choose the sentence with proper parallel structure:', o: ['He enjoys reading, writing and to swim.', 'He enjoys reading, writing and swimming.', 'He enjoys to read, writing and swimming.', 'He enjoys read, write and swim.'], a: 1, why: 'All three items share the -ing gerund form.' },
  { cat: 'syntax', q: 'Choose the correct tag question: You finished the chapter, ___?', o: ['did you', 'didn’t you', 'haven’t you', 'aren’t you'], a: 1, why: 'A positive past-simple statement takes a negative past-simple tag (didn’t you).' },
  { cat: 'syntax', q: 'Identify the verbal in “Writing neat answers earns extra clarity”:', o: ['Past participle', 'Gerund', 'Imperative verb', 'Modal auxiliary'], a: 1, why: 'Writing (-ing) acts as the noun subject of the verb “earns”, making it a gerund.' },
  { cat: 'syntax', q: 'Choose the correct correlative: “Scarcely had we begun the test ___ the power blinked.”', o: ['than', 'then', 'when', 'while'], a: 2, why: '“Hardly” and “Scarcely” pair with “when”, whereas “No sooner” pairs with “than”.' },
  { cat: 'syntax', q: 'Choose the correct preposition: “Students are strictly prohibited ___ carrying phones inside the hall.”', o: ['to', 'from', 'of', 'with'], a: 1, why: '“Prohibit + object + from + -ing” is the standard collocation.' },
  { cat: 'voice', q: 'Choose the correct indirect form: The teacher said, “Two and two make four.”', o: ['The teacher said that two and two made four.', 'The teacher said that two and two make four.', 'The teacher asked two and two make four.', 'The teacher told two and two making four.'], a: 1, why: 'Mathematical and universal truths retain present tense in indirect speech.' },
  { cat: 'voice', q: 'Identify the passive form: “Let the laboratory instructions be followed carefully.” The original active was:', o: ['They follow laboratory instructions.', 'Follow the laboratory instructions carefully.', 'She followed instructions.', 'We were following instructions.'], a: 1, why: 'Imperative active sentences convert to “Let + object + be + past participle”.' },
  { cat: 'tenses', q: 'Choose the correct verb: “Neither of the two formulas ___ valid for curved surfaces.”', o: ['are', 'were', 'is', 'have been'], a: 2, why: '“Neither of + plural noun” takes a singular verb in formal board grammar.' },
  { cat: 'tenses', q: 'Choose the correct unreal conditional: “If I ___ in your place, I would attempt the easier numericals first.”', o: ['am', 'was', 'were', 'had been'], a: 2, why: 'Second-conditional counterfactual wishes use subjunctive “were” regardless of subject.' },
  { cat: 'voice', q: 'Choose the correct passive: “The engineer is calibrating the barometer.”', o: ['The barometer calibrated the engineer.', 'The barometer is being calibrated by the engineer.', 'The barometer was being calibrated by the engineer.', 'The barometer has been calibrated by the engineer.'], a: 1, why: 'Present continuous passive requires is/am/are + being + past participle.' },
  { cat: 'voice', q: 'Convert to indirect speech: Nadia asked Bilal, “Have you solved Question 4?”', o: ['Nadia asked Bilal whether he has solved Question 4.', 'Nadia asked Bilal whether he had solved Question 4.', 'Nadia asked Bilal did he solve Question 4.', 'Nadia told Bilal that had he solved Question 4.'], a: 1, why: 'Yes/no questions use if/whether, drop auxiliary inversion, and backshift present perfect to past perfect.' },
  { cat: 'syntax', q: 'Which punctuation fixes the comma splice in “She revised Urdu, he practised Physics”?', o: ['Use a hyphen between Urdu and he', 'Use a semicolon between Urdu and he', 'Use an apostrophe after Urdu', 'Remove the comma with no replacement'], a: 1, why: 'Two closely linked independent clauses are joined correctly by a semicolon or period.' },
  { cat: 'tenses', q: 'Complete with correct preposition + gerund: “He is accustomed ___ early before dawn.”', o: ['to wake', 'to waking', 'at waking', 'for wake'], a: 1, why: 'In “accustomed to”, the word “to” is a preposition, so it takes an -ing gerund.' },
  { cat: 'syntax', q: 'Identify the correct negative transformation without changing meaning: “Everyone admired her courage.”', o: ['No one admired her courage.', 'There was no one who did not admire her courage.', 'Hardly anyone admired her courage.', 'Never admire her courage.'], a: 1, why: 'A double-negative universal structure preserves the exact positive meaning of “Everyone”.' },
];

const WORD_STARTERS: Word[] = [
  { word: 'Abundant', meaning: 'Existing in large quantities; plentiful.', example: 'The valley has abundant natural beauty.', addedAt: 0 },
  { word: 'Accurate', meaning: 'Correct and free from errors.', example: 'An accurate answer is supported by evidence.', addedAt: 0 },
  { word: 'Analyze', meaning: 'Examine something carefully in detail.', example: 'Analyze the causes before suggesting solutions.', addedAt: 0 },
  { word: 'Coherent', meaning: 'Logical, clear and well organised.', example: 'A coherent paragraph develops one main idea.', addedAt: 0 },
  { word: 'Consequence', meaning: 'A result or effect of an action.', example: 'Every decision may have a consequence.', addedAt: 0 },
  { word: 'Diligent', meaning: 'Showing steady, careful effort.', example: 'A diligent student revises regularly.', addedAt: 0 },
  { word: 'Evaluate', meaning: 'Judge the value or quality using evidence.', example: 'Evaluate both advantages and disadvantages.', addedAt: 0 },
  { word: 'Impartial', meaning: 'Fair; not favouring one side.', example: 'A report should present impartial information.', addedAt: 0 },
  { word: 'Resilient', meaning: 'Able to recover after difficulty.', example: 'Resilient learners learn from mistakes.', addedAt: 0 },
  { word: 'Significant', meaning: 'Important or large enough to matter.', example: 'Education has a significant social impact.', addedAt: 0 },
  { word: 'Sustainable', meaning: 'Able to continue without exhausting resources.', example: 'Sustainable development protects future needs.', addedAt: 0 },
  { word: 'Interpret', meaning: 'Explain the meaning of something.', example: 'Interpret the poem using textual evidence.', addedAt: 0 },
  { word: 'Concise', meaning: 'Giving a lot of information clearly and in few words.', example: 'A concise summary keeps only the essential ideas.', addedAt: 0 },
  { word: 'Credible', meaning: 'Able to be believed; trustworthy and evidence-based.', example: 'Always cite credible primary sources.', addedAt: 0 },
  { word: 'Pragmatic', meaning: 'Dealing with problems practically and realistically.', example: 'Make a pragmatic revision timetable you can actually keep.', addedAt: 0 },
];

const PASSAGE = `Reading is more than recognising words on a page. An effective reader identifies the main idea, notices supporting details, makes reasonable inferences and evaluates the writer’s purpose. These skills improve when readers pause to ask questions, connect new information with prior knowledge and check whether a conclusion is supported by evidence. Regular reading also develops vocabulary and makes writing clearer because readers encounter different sentence patterns and ways of organising ideas.`;
const READING_Q = [
  { q: 'What is the central idea of the passage?', options: ['Reading is only about pronunciation.', 'Effective reading involves understanding and evaluating information.', 'Writing is unrelated to reading.', 'Readers should avoid asking questions.'], answer: 1, why: 'The passage describes several active comprehension skills.' },
  { q: 'Which skill helps a reader judge the writer’s purpose?', options: ['Memorising every word', 'Evaluating information', 'Reading only the title', 'Ignoring supporting details'], answer: 1, why: 'Evaluation includes considering purpose and evidence.' },
  { q: 'According to the passage, regular reading can improve:', options: ['Only handwriting', 'Vocabulary and writing clarity', 'Mathematical calculation', 'Physical strength'], answer: 1, why: 'The final sentence links reading with vocabulary and writing.' },
];

const WRITING_GUIDES = [
  { title: 'Essay writing', structure: ['Introduction: introduce the topic and state a clear thesis.', 'Body paragraph 1: one main point, explanation and relevant example.', 'Body paragraph 2: another point, evidence and analysis.', 'Body paragraph 3: counterpoint or further implication where relevant.', 'Conclusion: synthesise the argument without introducing a new main point.'], prompt: 'The importance of education in national development' },
  { title: 'Formal letter', structure: ['Writer’s address and date.', 'Receiver’s designation/address (if required by the format taught).', 'Subject line stating the purpose.', 'Salutation.', 'Opening: state the reason for writing.', 'Body: explain facts and request/action clearly.', 'Closing: polite final sentence, complimentary close and name.'], prompt: 'Write to the local authority about an issue affecting your area.' },
  { title: 'Precis writing', structure: ['Read the passage twice and identify its central idea.', 'Underline essential points; remove examples, repetition and minor details.', 'Write in your own words, usually in one coherent paragraph.', 'Give a concise suitable title.', 'Check accuracy, grammar, length and objectivity.'], prompt: 'Practise reducing a passage to its essential meaning without adding opinion.' },
  { title: 'Summary writing', structure: ['Identify the topic and main supporting ideas.', 'Keep the original meaning and sequence where useful.', 'Use concise language and avoid unnecessary details.', 'Do not add personal opinions or information absent from the source.', 'Proofread for clarity, unity and correct grammar.'], prompt: 'Summarise one assigned prose lesson in your own words.' },
  { title: 'Report writing', structure: ['Title and date (as required).', 'Opening: what happened, where and when.', 'Main details in a logical order.', 'Relevant observations or evidence.', 'Conclusion or recommendations, if requested.', 'Use a factual, clear and appropriately formal tone.'], prompt: 'Prepare a factual report about a school science exhibition.' },
];

export function EnglishLab({ onBack }: ModuleProps) {
  const brand = useBrand();
  const [tab, setTab] = useState<Tab>('textbook');
  const [savedWords, setSavedWords] = useLocalState<Word[]>('nova_english_wordbook', WORD_STARTERS);
  const [known, setKnown] = useLocalState<string[]>('nova_english_known_words', []);
  const [search, setSearch] = useState('');
  const [newWord, setNewWord] = useState('');
  const [newMeaning, setNewMeaning] = useState('');
  const [newExample, setNewExample] = useState('');
  const [readingAnswers, setReadingAnswers] = useState<Record<number, number>>({});
  const [showReading, setShowReading] = useState(false);
  const [grammarAnswers, setGrammarAnswers] = useState<Record<number, number>>({});
  const [showGrammar, setShowGrammar] = useState(false);
  const [grammarCat, setGrammarCat] = useState<'all' | 'tenses' | 'voice' | 'syntax'>('all');
  const [revealedFixes, setRevealedFixes] = useState<Record<number, boolean>>({});
  const [revealedConfusables, setRevealedConfusables] = useState<Record<number, boolean>>({});
  const readingEarnedRef = useState(() => ({ awarded: false }))[0];
  const grammarEarnedRef = useState(() => new Set<string>())[0];
  const [precisDraft, setPrecisDraft] = useState('');
  const [showModelPrecis, setShowModelPrecis] = useState(false);
  const [activeGuide, setActiveGuide] = useState(0);
  const [legacyIndex, setLegacyIndex] = useState(0);
  const [legacyFlipped, setLegacyFlipped] = useState(false);
  const [daily, setDaily] = useLocalState<{ day: string; learned: string[] }>('nova_english_daily', { day: dayKey(), learned: [] });
  const today = daily.day === dayKey() ? daily : { day: dayKey(), learned: [] };
  const legacyWord = VOCAB[legacyIndex % VOCAB.length];
  const english = SUBJECTS.find(s => s.id === 'english');
  const filteredWords = useMemo(() => savedWords.filter(w => `${w.word} ${w.meaning}`.toLowerCase().includes(search.toLowerCase())), [savedWords, search]);
  const visibleQuiz = useMemo(
    () => GRAMMAR_QUIZ.map((q, idx) => ({ ...q, idx })).filter(q => grammarCat === 'all' || q.cat === grammarCat),
    [grammarCat],
  );
  const addWord = () => {
    const word = newWord.trim(); const meaning = newMeaning.trim();
    if (!word || !meaning || savedWords.some(w => w.word.toLowerCase() === word.toLowerCase())) return;
    setSavedWords(prev => [...prev, { word, meaning, example: newExample.trim(), addedAt: Date.now() }]);
    setNewWord(''); setNewMeaning(''); setNewExample('');
  };
  const readingScore = READING_Q.filter((q, i) => readingAnswers[i] === q.answer).length;
  const grammarScore = visibleQuiz.filter(q => grammarAnswers[q.idx] === q.a).length;
  const tabs = [
    { id: 'textbook', label: 'Textbook' }, { id: 'grammar', label: 'Grammar' }, { id: 'vocabulary', label: 'Vocabulary' },
    { id: 'reading', label: 'Reading' }, { id: 'writing', label: 'Writing' }, { id: 'practice', label: 'Exam practice' }, { id: 'extras', label: 'More' },
  ];
  return <ModuleShell title="EnglishLab" sub="HSSC-II English · grammar · reading · writing" onBack={onBack} icon={<Languages size={17} />}>
    <div className="bento-hero mb-3 flex items-center justify-between p-3">
      <div><p className="micro">Vocabulary progress</p><p className="text-[18px] font-bold tabular">{known.length} learned <span className="text-[10px] font-normal text-[var(--muted)]">/ {savedWords.length} words</span></p></div>
      <div className="h-2 w-24 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full grad" style={{ width: `${savedWords.length ? Math.min(100, known.length / savedWords.length * 100) : 0}%` }} /></div>
    </div>
    <Tabs tabs={tabs} active={tab} onChange={v => setTab(v as Tab)} />

    {tab === 'textbook' && <>
      <Section title="Prescribed English textbook · chapter study">
        <p className="mb-2 text-[10px] leading-relaxed text-[var(--muted)]">{brand('Chapter titles below follow NOVA’s current supplied textbook structure. Use your current NBF/FBISE book and teacher’s instructions to confirm assigned portions.')}</p>
        {english?.units.map((u, i) => <details key={u.title} className="bento mb-1.5 p-3" open={i === 0}>
          <summary className="cursor-pointer text-[12px] font-semibold">{u.title}</summary>
          <ul className="mt-2 space-y-2">{u.points.map((p, j) => <li key={j} className="text-[11px] leading-relaxed text-[var(--muted)]">• {p}</li>)}</ul>
          <p className="mt-2 text-[10px] font-semibold text-[var(--accent-2)]">Revision task: write the central idea, 5 difficult words and 3 evidence-based questions.</p>
        </details>)}
      </Section>
    </>}

    {tab === 'grammar' && <>
      <Section title="Exam Shortcuts · FANBOYS/AAWWUBBIS & Device Families">
        <div className="bento mb-2 space-y-2 p-3 text-[10.5px]">
          <div>
            <p className="font-bold text-[var(--accent-2)]">Sentence Type Scanner</p>
            <p className="mt-0.5 leading-relaxed">
              <b>FANBOYS</b> (For, And, Nor, But, Or, Yet, So) links equal independent clauses → <b>Compound</b>.<br />
              <b>AAWWUBBIS</b> (As, Although, When, While, Until, Because, Before, If, Since) opens dependent clauses → <b>Complex</b>.
            </p>
          </div>
          <div className="border-t border-white/10 pt-2">
            <p className="font-bold text-[var(--accent-2)]">“PAM’S HAM” &amp; 5-Family Literary Device Tree</p>
            <div className="mt-1 space-y-1">
              {ENGLISH_EXAM_SYSTEM.deviceFamilies.map(f => (
                <div key={f.family} className="rounded bg-white/[.03] px-2 py-1 text-[10px]">
                  <b>{f.family}:</b> {f.devices}
                </div>
              ))}
            </div>
          </div>
        </div>
      </Section>
      <Section title="Core grammar lessons">
        {GRAMMAR.map((g, i) => <details key={g.title} className="bento mb-1.5 p-3" open={i === 0}><summary className="cursor-pointer text-[12px] font-semibold">{g.title}</summary><p className="mt-2 text-[11px] leading-relaxed">{g.body}</p><div className="mt-2 rounded-lg bg-white/[.04] p-2 text-[11px] text-[var(--accent-2)]">Example: {g.ex}</div></details>)}
      </Section>
      <Section title="All 12 English tenses">
        <div className="space-y-1.5">{TENSES.map(([name, structure, example, use]) => <div key={name} className="bento p-3"><p className="text-[12px] font-semibold">{name}</p><p className="mt-1 font-mono text-[10px] text-[var(--accent-2)]">{structure}</p><p className="mt-1 text-[11px]">{example}</p><p className="mt-1 text-[10px] text-[var(--muted)]">{use}</p></div>)}</div>
      </Section>
      <Section title="Voice and narration transformations">
        {TRANSFORMATIONS.map(t => <div key={t.type} className="bento mb-1.5 p-3"><p className="text-[11px] font-bold">{t.type}</p><p className="mt-1 text-[10px] text-[var(--muted)]">{t.rule}</p><p className="mt-2 text-[11px]">{t.a}</p><p className="mt-1 text-[11px] font-semibold text-[var(--ok)]">→ {t.b}</p></div>)}
      </Section>
      <Section title={`Sentence error spotting · ${ENGLISH_ERROR_DRILLS.length} drills`}>
        {ENGLISH_ERROR_DRILLS.map((d, idx) => {
          const open = !!revealedFixes[idx];
          return (
            <button
              key={d.wrong}
              type="button"
              onClick={() => setRevealedFixes(prev => ({ ...prev, [idx]: !prev[idx] }))}
              className="bento mb-1.5 block w-full p-3 text-left"
            >
              <p className="text-[11px] font-semibold text-[var(--bad)]">✗ {d.wrong}</p>
              {open ? (
                <div className="mt-2 space-y-1 border-t border-white/10 pt-2">
                  <p className="text-[11px] font-semibold text-[var(--ok)]">✓ {d.fixed}</p>
                  <p className="text-[10px] text-[var(--accent-2)]">Error: {d.issue}</p>
                  <p className="text-[10px] leading-relaxed text-[var(--muted)]">{d.rule}</p>
                </div>
              ) : (
                <p className="mt-1 text-[9.5px] text-[var(--muted)]">Tap to reveal correction &amp; grammar rule</p>
              )}
            </button>
          );
        })}
      </Section>
    </>}

    {tab === 'vocabulary' && <>
      <Section title={`Confusable word pairs · ${ENGLISH_CONFUSABLE_PAIRS.length}`}>
        <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
          {ENGLISH_CONFUSABLE_PAIRS.map((p, idx) => (
            <button
              key={p.pair}
              type="button"
              onClick={() => setRevealedConfusables(prev => ({ ...prev, [idx]: !prev[idx] }))}
              className="bento p-2.5 text-left"
            >
              <p className="text-[11.5px] font-bold text-[var(--accent-2)]">{p.pair}</p>
              {revealedConfusables[idx]
                ? <p className="mt-1 text-[10px] leading-relaxed">{p.tip}</p>
                : <p className="mt-0.5 text-[9.5px] text-[var(--muted)]">Tap to reveal difference</p>}
            </button>
          ))}
        </div>
      </Section>
      <Section title="Search vocabulary"><div className="relative"><Search size={14} className="absolute left-3 top-3 text-[var(--muted)]"/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search word or meaning" className="field w-full pl-9" /></div></Section>
      <Section title={`Word notebook · ${filteredWords.length} entries`}>
        {filteredWords.map(w => <div key={w.word} className="bento mb-1.5 flex items-start gap-2 p-3"><div className="min-w-0 flex-1"><p className="text-[12px] font-bold">{w.word}</p><p className="mt-1 text-[11px]">{w.meaning}</p>{w.example && <p className="mt-1 text-[10px] italic text-[var(--muted)]">“{w.example}”</p>}</div><Btn small variant={known.includes(w.word) ? 'soft' : 'ghost'} disabled={known.includes(w.word)} onClick={() => { if (!known.includes(w.word)) { setKnown(old => [...old, w.word]); addXp(2, 'English vocabulary'); } }}>{known.includes(w.word) ? <Check size={13}/> : 'Learn'}</Btn>{w.addedAt > 0 && <button aria-label={`Delete ${w.word}`} onClick={() => { setSavedWords(old => old.filter(x => x.word !== w.word)); setKnown(old => old.filter(x => x !== w.word)); }} className="p-2 text-[var(--muted)]"><Trash2 size={13}/></button>}</div>)}
      </Section>
      <Section title="Add your own vocabulary"><div className="space-y-2"><input value={newWord} onChange={e => setNewWord(e.target.value)} placeholder="Word" className="field w-full"/><input value={newMeaning} onChange={e => setNewMeaning(e.target.value)} placeholder="Meaning" className="field w-full"/><input value={newExample} onChange={e => setNewExample(e.target.value)} placeholder="Example sentence (optional)" className="field w-full"/><Btn variant="grad" onClick={addWord} disabled={!newWord.trim() || !newMeaning.trim() || savedWords.some(w => w.word.toLowerCase() === newWord.trim().toLowerCase())}><Plus size={13}/> Save word</Btn></div></Section>
    </>}

    {tab === 'reading' && <>
      <Section title="Inference Ladder & CARS Unseen Formula">
        <div className="bento mb-2 space-y-1.5 p-3 text-[10.5px]">
          <p className="font-bold text-[var(--accent-2)]">3-Rung Inference Ladder (MCQ Shortcut)</p>
          <p className="text-[var(--muted)]">1) Quote exact clue → 2) Literal surface meaning → <b>3) Author’s deeper implication (always pick Rung 3!)</b></p>
          <p className="border-t border-white/10 pt-1.5">
            <b className="text-[var(--ok)]">CARS Written Answers:</b> <b>C</b>ite exact phrase → <b>A</b>nswer in own words → <b>R</b>eason why/how → <b>S</b>hort (2–3 concise sentences).
          </p>
        </div>
      </Section>
      <Section title="Comprehension passage"><div className="bento p-3"><p className="text-[12px] leading-[1.8]">{PASSAGE}</p></div></Section>
      <Section title="Answer the questions">{READING_Q.map((q, i) => <div key={i} className="bento mb-2 p-3"><p className="text-[11px] font-semibold">{i + 1}. {q.q}</p><div className="mt-2 space-y-1">{q.options.map((o, j) => <button key={j} onClick={() => { setReadingAnswers(a => ({ ...a, [i]: j })); if (!readingEarnedRef.awarded) setShowReading(false); }} className="bento w-full p-2 text-left text-[10.5px]" style={{ borderColor: showReading ? (j === q.answer ? 'var(--ok)' : readingAnswers[i] === j ? 'var(--bad)' : undefined) : readingAnswers[i] === j ? 'var(--accent)' : undefined }}>{String.fromCharCode(65 + j)}. {o}</button>)}</div>{showReading && <p className="mt-2 text-[10px] text-[var(--muted)]">{q.why}</p>}</div>)}</Section>
      <Btn variant="grad" className="w-full" onClick={() => { if (!showReading && !readingEarnedRef.awarded && Object.keys(readingAnswers).length === READING_Q.length) { readingEarnedRef.awarded = true; addXp(readingScore * 2, 'Reading comprehension'); } setShowReading(true); }}>{showReading ? 'Answers revealed' : 'Check reading answers'}</Btn>
      {showReading && <p className="mt-2 text-center text-[12px] font-bold">Score: {readingScore}/{READING_Q.length}</p>}
    </>}

    {tab === 'writing' && <>
      <Section title="FBISE Q-by-Q Time Attack & PEE/PEEL Framework">
        <div className="bento mb-2 space-y-1.5 p-3 text-[10px]">
          <p className="font-bold text-[var(--accent-2)]">30% Knowledge · 50% Understanding · 20% Application</p>
          {ENGLISH_EXAM_SYSTEM.timeMap.map(row => (
            <div key={row.q} className="flex items-start justify-between gap-2 rounded bg-white/[.03] px-2 py-1">
              <span className="min-w-0 flex-1"><b>{row.q}:</b> {row.focus}</span>
              <span className="shrink-0 font-mono text-[var(--accent-2)]">{row.marks} ({row.time})</span>
            </div>
          ))}
        </div>
      </Section>
      <Section title="Writing formats and checklists"><div className="mb-2 flex flex-wrap gap-1">{WRITING_GUIDES.map((g, i) => <button key={g.title} onClick={() => setActiveGuide(i)} className={`rounded-lg border px-2.5 py-2 text-[10px] ${activeGuide === i ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]'}`}>{g.title}</button>)}</div><div className="bento p-3"><p className="text-[13px] font-bold">{WRITING_GUIDES[activeGuide].title}</p><p className="mt-1 text-[10px] text-[var(--accent-2)]">Practice prompt: {WRITING_GUIDES[activeGuide].prompt}</p><ol className="mt-3 list-decimal space-y-2 pl-4">{WRITING_GUIDES[activeGuide].structure.map(s => <li key={s} className="text-[11px] leading-relaxed">{s}</li>)}</ol></div></Section>
      <Section title="Live Précis Compression Lab">
        <div className="bento space-y-2 p-3">
          <p className="text-[11.5px] font-bold text-[var(--accent-2)]">{ENGLISH_PRECIS_DRILL.title}</p>
          <p className="rounded-lg bg-white/[.03] p-2.5 text-[10.5px] leading-relaxed text-[var(--muted)]">{ENGLISH_PRECIS_DRILL.passage}</p>
          <div className="flex items-center justify-between text-[10px]">
            <span>Compress to ~<b>{ENGLISH_PRECIS_DRILL.targetWords}</b> words (third person)</span>
            <span className="font-bold tabular text-[var(--accent-2)]">
              {precisDraft.trim() ? precisDraft.trim().split(/\s+/).length : 0} / {ENGLISH_PRECIS_DRILL.targetWords} words
            </span>
          </div>
          <textarea
            value={precisDraft}
            onChange={e => setPrecisDraft(e.target.value)}
            rows={4}
            placeholder="Write a concise 1-paragraph précis in your own words…"
            aria-label="Précis practice draft"
            className="field text-[11px]"
          />
          <Btn small variant="soft" onClick={() => setShowModelPrecis(v => !v)}>
            {showModelPrecis ? 'Hide model précis' : 'Compare with model précis'}
          </Btn>
          {showModelPrecis && (
            <div className="rounded-xl border border-[var(--ok)]/30 bg-[color-mix(in_srgb,var(--ok)_8%,transparent)] p-2.5 text-[10.5px]">
              <p className="font-bold text-[var(--ok)]">Title: {ENGLISH_PRECIS_DRILL.modelTitle}</p>
              <p className="mt-1 leading-relaxed">{ENGLISH_PRECIS_DRILL.modelPrecis}</p>
            </div>
          )}
        </div>
      </Section>
      <Section title="Self-review checklist"><ul className="space-y-2">{['I answered the exact question and stayed on topic.','My writing has a clear beginning, organised middle and suitable ending.','Each paragraph develops one main idea.','I used accurate grammar, spelling and punctuation.','My examples support the point rather than replace explanation.','I checked word limit and the required examination format.'].map(s => <li key={s} className="flex gap-2 text-[11px]"><span className="text-[var(--ok)]">✓</span>{s}</li>)}</ul></Section>
    </>}

    {tab === 'extras' && <>
      <Section title="Daily vocabulary · original course feature">
        <div className="bento-hero p-3"><div className="flex items-center justify-between"><p className="micro">Daily target · 5 words</p><p className="text-[11px] font-bold tabular">{today.learned.length}/5 learned</p></div><div className="mt-2 flex min-h-32 flex-col items-center justify-center text-center" onClick={() => setLegacyFlipped(v => !v)} role="button" tabIndex={0} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') setLegacyFlipped(v => !v); }}><p className="text-[22px] font-bold">{legacyFlipped ? legacyWord.m : legacyWord.w}</p><p className="mt-2 text-[10px] text-[var(--muted)]">{legacyFlipped ? legacyWord.ex : 'Tap to reveal meaning and example'}</p></div><div className="mt-2 flex gap-2"><Btn className="flex-1" onClick={() => { setLegacyIndex(i => (i + 1) % VOCAB.length); setLegacyFlipped(false); }}>Skip</Btn><Btn className="flex-1" variant="grad" disabled={today.learned.includes(legacyWord.w)} onClick={() => { setDaily({ day: dayKey(), learned: [...today.learned, legacyWord.w] }); addXp(3, 'Vocabulary'); setLegacyIndex(i => (i + 1) % VOCAB.length); setLegacyFlipped(false); }}><Check size={13}/> Learned (+3 XP)</Btn></div></div>
      </Section>
      <Section title="Original word quiz"><VocabQuiz /></Section>
      <Section title="Idioms and expressions"><IdiomsTab /></Section>
      <Section title="Reading-comprehension roadmap">{RC_ROADMAP.map((r, i) => <div key={r.step} className="bento mb-1.5 flex gap-2 p-3"><span className="grad grid h-7 w-7 shrink-0 place-items-center rounded-lg text-[11px] font-bold text-white">{i + 1}</span><div><p className="text-[11px] font-semibold">{r.step}</p><p className="text-[10px] text-[var(--muted)]">{r.detail}</p></div></div>)}</Section>
    </>}

    {tab === 'practice' && <>
      <Section title={`English grammar MCQ practice · ${visibleQuiz.length} items`}>
        <p className="mb-2 text-[10px] text-[var(--muted)]">Filter by grammar focus, choose answers, then reveal explanations and score.</p>
        <div className="mb-2.5 flex flex-wrap gap-1.5" role="group" aria-label="Grammar quiz category">
          {([
            ['all', `All (${GRAMMAR_QUIZ.length})`],
            ['tenses', 'Tenses & Agreement'],
            ['voice', 'Voice & Narration'],
            ['syntax', 'Clauses & Syntax'],
          ] as const).map(([cid, label]) => (
            <button key={cid} type="button" onClick={() => { setGrammarCat(cid); setShowGrammar(false); }} className={`rounded-lg border px-2.5 py-1 text-[9.5px] font-semibold ${grammarCat === cid ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]'}`}>
              {label}
            </button>
          ))}
        </div>
        {visibleQuiz.map((q, n) => <div key={q.idx} className="bento mb-2 p-3"><p className="text-[11px] font-semibold">{n + 1}. {q.q}</p><div className="mt-2 space-y-1">{q.o.map((o, j) => <button key={j} onClick={() => { setGrammarAnswers(a => ({ ...a, [q.idx]: j })); if (!grammarEarnedRef.has(grammarCat)) setShowGrammar(false); }} className="bento w-full p-2 text-left text-[10.5px]" style={{ borderColor: showGrammar ? (j === q.a ? 'var(--ok)' : grammarAnswers[q.idx] === j ? 'var(--bad)' : undefined) : grammarAnswers[q.idx] === j ? 'var(--accent)' : undefined }}>{String.fromCharCode(65 + j)}. {o}</button>)}</div>{showGrammar && <p className="mt-2 text-[10px] text-[var(--muted)]">{q.why}</p>}</div>)}
      </Section>
      <div className="flex gap-2"><Btn variant="grad" className="flex-1" onClick={() => { if (!showGrammar && !grammarEarnedRef.has(grammarCat) && visibleQuiz.every(q => grammarAnswers[q.idx] !== undefined)) { grammarEarnedRef.add(grammarCat); addXp(grammarScore * 2, 'English grammar'); } setShowGrammar(true); }}>Check score</Btn><Btn onClick={() => { setGrammarAnswers({}); setShowGrammar(false); }}><RotateCcw size={13}/> Reset</Btn></div>
      {showGrammar && <div className="bento-hero mt-2 p-3 text-center"><p className="text-[20px] font-bold">{grammarScore}/{visibleQuiz.length}</p><p className="text-[10px] text-[var(--muted)]">Review the explanations under each question.</p></div>}
      <Section title="Existing English question bank"><McqBank questions={english?.mcqs ?? []} xpSource="English exam practice" label="English textbook and grammar" /></Section>
    </>}
  </ModuleShell>;
}
