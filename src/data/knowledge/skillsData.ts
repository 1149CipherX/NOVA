export type SkillCategory = 'Communication' | 'Thinking' | 'Tech & Work' | 'Money & Balance';

export interface SkillStep {
  id: string;
  heading: string;
  framework: string;
  howTo: string;
  example: string;
  microDrill: string;
}

export interface SkillScenario {
  prompt: string;
  options: [string, string, string, string];
  answer: number;
  why: string;
}

export interface SkillTrack {
  id: string;
  title: string;
  category: SkillCategory;
  level: 'Foundation' | 'Applied' | 'Pro';
  accent: string;
  tagline: string;
  outcome: string;
  steps: SkillStep[];
  scenarios: SkillScenario[];
}

export const SKILL_CATEGORIES: SkillCategory[] = [
  'Communication',
  'Thinking',
  'Tech & Work',
  'Money & Balance',
];

export const SKILL_TRACKS: SkillTrack[] = [
  {
    id: 'skill-comm',
    title: 'Clear Speaking & Persuasive Writing',
    category: 'Communication',
    level: 'Foundation',
    accent: '#8b5cf6',
    tagline: 'Explain ideas concisely in class presentations, emails, essays, and interviews.',
    outcome: 'Structure any 60-second answer or message without rambling or freezing.',
    steps: [
      {
        id: 'comm-prep',
        heading: 'Use the PREP Framework (Point · Reason · Example · Point)',
        framework: 'Start with your conclusion first, not your backstory.',
        howTo: '1. State your Point in 1 clear sentence. 2. Give 1 concrete Reason why. 3. Share 1 short real Example. 4. Restate the Point cleanly.',
        example: 'Point: Offline flashcards beat re-reading notes. Reason: Recall forces your brain to reconstruct answers. Example: Testing 20 physics terms before sleep doubles next-day accuracy. Point: Quiz first, review second.',
        microDrill: 'Pick any topic from today’s studies and explain it aloud in 4 sentences using PREP.',
      },
      {
        id: 'comm-listen',
        heading: 'Active Listening & Mirror Summaries',
        framework: 'Understand the person before drafting your reply.',
        howTo: 'Wait 1 second after someone stops talking, then paraphrase their core point in 1 line ("So the blocker is...") before proposing a fix.',
        example: 'Instead of "No, you did step 2 wrong", say "Sounds like the formula worked up to substitution, then sign flipped on line 3—let’s check that step."',
        microDrill: 'In your next conversation, summarize what the other person meant in one short sentence before giving advice.',
      },
      {
        id: 'comm-email',
        heading: 'SCQA for Messages, Emails & Reports',
        framework: 'Situation → Complication → Question → Answer.',
        howTo: 'Keep subject lines specific (`Topic · Action Needed · Deadline`), lead with what you need in the first 2 lines, and use numbered bullets.',
        example: 'Hi Sir, regarding Tuesday’s lab: our group completed circuit trials (Situation), but meter #4 gave unstable voltage readings (Complication). Could we re-test at 10 AM tomorrow? (Answer).',
        microDrill: 'Rewrite a long 6-sentence chat message into 3 tight bullet points under 45 words.',
      },
      {
        id: 'comm-stage',
        heading: 'Pause Instead of Filler Words',
        framework: 'A 1-second silent breath sounds confident; "um/like" drains authority.',
        howTo: 'Lower speaking speed by 15%, finish sentences downward in pitch, and replace filler words at phrase boundaries with a silent breath while making brief eye contact.',
        example: 'Pause right before a key statistic or answer ("The main cause is… [1s pause] thermal runaway") to make listeners lean in.',
        microDrill: 'Record a 30-second voice explanation of any concept and count filler words on replay.',
      },
    ],
    scenarios: [
      {
        prompt: 'A teacher asks you "Why should our class adopt Peer Code Review?" in 30 seconds. Which opening is strongest?',
        options: [
          'Well basically I was reading online yesterday about different software teams and...',
          'Peer review cuts bug rates early because fresh eyes catch edge cases—just yesterday it spotted an off-by-one loop in our lab.',
          'Um, I think code review is kind of useful maybe if people have time.',
          'Before answering, let me define what software engineering means since 1968.',
        ],
        answer: 1,
        why: 'PREP leads with the Point immediately, backs it with a clear Reason, and anchors it in a crisp Example.',
      },
      {
        prompt: 'What is the fastest way to de-escalate a teammate who disagrees with your solution?',
        options: [
          'Talk faster so they cannot interrupt your points',
          'Send a 500-word wall of text proving every detail',
          'Paraphrase their core concern accurately first, then address the exact difference',
          'Switch topics immediately without acknowledging them',
        ],
        answer: 2,
        why: 'Mirror summaries prove you actually heard their constraint, turning an argument into shared problem solving.',
      },
    ],
  },
  {
    id: 'skill-focus',
    title: 'Deep Focus & Anti-Procrastination',
    category: 'Thinking',
    level: 'Foundation',
    accent: '#22d3ee',
    tagline: 'Start hard work in seconds and finish meaningful tasks without phone drift.',
    outcome: 'Eliminate decision fatigue and run high-output 25–50 minute study or work blocks.',
    steps: [
      {
        id: 'foc-5min',
        heading: 'Beat Friction With the 5-Minute Ugly Start',
        framework: 'Action creates motivation; waiting for mood creates delay.',
        howTo: 'Shrink step 1 until it feels embarrassingly easy ("open file + solve 1 problem only"). Tell yourself you may stop after 5 minutes—momentum carries you forward.',
        example: 'Instead of "Finish Chapter 14", set timer for 5m with "Write definitions for 3 terms on blank page."',
        microDrill: 'Pick the task you have delayed longest and define its smallest 5-minute physical first action right now.',
      },
      {
        id: 'foc-batch',
        heading: 'Time-Blocking & Context Protection',
        framework: 'Every phone glance costs up to 15–20 minutes of cognitive residue.',
        howTo: 'Put messages/socials outside the study block, group small errands into one 15-minute admin window, and write distracting thoughts onto a quick Capture note instead of acting mid-sprint.',
        example: 'Use 45m Deep Block (Study Mode on) → 10m Rest/Hydrate → Repeat, logging every distraction onto Sticky Notes.',
        microDrill: 'Enable Study Mode or Dedicated Studies workspace before your next 25-minute block.',
      },
      {
        id: 'foc-eisen',
        heading: 'Prioritize by Leverage (Urgent vs Important)',
        framework: 'Busy is not productive; High-Leverage Important work moves grades & goals.',
        howTo: 'List today’s tasks, circle the ONE task whose completion makes tomorrow dramatically easier, and finish it before checking feeds.',
        example: 'Finishing weak Physics numericals beats reorganizing pen colors for 40 minutes.',
        microDrill: 'Write tomorrow’s #1 Most Important Task before closing NOVA tonight.',
      },
      {
        id: 'foc-shutdown',
        heading: 'Clean Shutdown & Next-Step Bookmark',
        framework: 'Never stop a session at a vague place—leave a concrete hook for tomorrow.',
        howTo: 'Spend the final 2 minutes writing "Exact next line/problem tomorrow: ___" so tomorrow’s startup friction drops near zero.',
        example: 'Write: "Solved Q1–Q6; tomorrow start straight at Q7 Gauss’s Law sphere shell."',
        microDrill: 'Add a 1-line next-step bookmark to your active notebook or Planner task.',
      },
    ],
    scenarios: [
      {
        prompt: 'You have 2 hours before an exam review deadline and feel overwhelmed watching the clock. What breaks paralysis fastest?',
        options: [
          'Spend 25 minutes color-coding a brand new timetable',
          'Start a 5-minute timer with only ONE tiny concrete output (e.g., solve Q1 without looking)',
          'Scroll short videos until you "feel ready"',
          'Try reading 3 chapters simultaneously',
        ],
        answer: 1,
        why: 'Micro-starting shrinks emotional resistance; completing Q1 triggers momentum and lowers stress.',
      },
    ],
  },
  {
    id: 'skill-problem',
    title: 'First-Principles Problem Solving',
    category: 'Thinking',
    level: 'Applied',
    accent: '#a855f7',
    tagline: 'Break unfamiliar technical, math, or real-life puzzles into solvable parts.',
    outcome: 'Stop freezing on unseen questions or broken code by systematically isolating root causes.',
    steps: [
      {
        id: 'prob-5why',
        heading: 'Root-Cause Isolation (5 Whys & Binary Search)',
        framework: 'Fix causes, not surface symptoms.',
        howTo: 'Ask "Why did this happen?" 3–5 times until you hit an actionable root bottleneck. In code/circuits, test the midpoint to cut the search space in half each step.',
        example: 'Low math mock score → rushed last 15m → spent 18m stuck on Q2 → fix: cap Q time at 1.5m & mark skip-return.',
        microDrill: 'Take a recent mistake from Exam Prep and trace 3 "Why?" levels to its root cause.',
      },
      {
        id: 'prob-first',
        heading: 'Strip Assumptions Down to Known Laws',
        framework: 'Reason from verified facts upward rather than copying templates blindly.',
        howTo: 'List: 1) Given exact numbers/constraints, 2) Unknown target + unit, 3) Governing law linking them—before memorizing shortcut tricks.',
        example: 'Check unit dimensions (`kg·m/s²` vs `N·m`) when unsure which formula sign or exponent applies.',
        microDrill: 'Solve one Physics/CS problem without looking at any solved guide by listing Given → Target → Principle.',
      },
      {
        id: 'prob-duck',
        heading: 'Rubber-Duck Explanation',
        framework: 'Explaining a stuck bug step-by-step exposes false assumptions immediately.',
        howTo: 'Walk line-by-line stating what each line ACTUALLY does (not what you wish it did) aloud or in writing until expectation mismatches reality.',
        example: 'Reading `if x = 5` vs `x == 5` or noticing an edge case `n = 0` loop doesn’t execute.',
        microDrill: 'Explain a tricky function or derivation aloud as if teaching a complete beginner.',
      },
      {
        id: 'prob-premortem',
        heading: 'Pre-Mortem Check Before Shipping or Submitting',
        framework: 'Imagine it already failed—ask why.',
        howTo: 'Before handing in a paper, app, or plan, pause 90 seconds and ask: "If this breaks or loses marks, what are the top 2 likely reasons?"',
        example: 'Check signs, units, edge inputs (`0`, negative, empty string), and answered all sub-parts `(a)(b)(c)`.',
        microDrill: 'Run a 60-second pre-mortem checklist before ending your next practice test.',
      },
    ],
    scenarios: [
      {
        prompt: 'A 200-line Python script outputs an unexpected total. What is the fastest diagnostic move?',
        options: [
          'Rewrite the whole file from scratch immediately',
          'Binary-search the flow by printing intermediate state right at the middle step to halve where the bug lives',
          'Keep clicking Run hoping output changes',
          'Rename variables blindly',
        ],
        answer: 1,
        why: 'Checking the midpoint splits a 200-line bug hunt into ~8 steps (O(log n)) instead of guessing line by line.',
      },
    ],
  },
  {
    id: 'skill-ai',
    title: 'Prompt Engineering & AI Verification',
    category: 'Tech & Work',
    level: 'Applied',
    accent: '#10b981',
    tagline: 'Turn AI into a strict tutor, critic, and builder tool without trusting hallucinations.',
    outcome: 'Write high-precision prompts and always verify facts, math, and code independently.',
    steps: [
      {
        id: 'ai-rcov',
        heading: 'Use the R-C-F-V Prompt Pattern',
        framework: 'Role · Context · Format · Verification.',
        howTo: 'Specify: who the assistant acts as, your syllabus/constraints, exact output layout (table, step list, JSON), and request it to flag uncertainties.',
        example: '"Act as an FBISE HSSC-II Physics examiner. Explain Lenz’s Law in 4 bullet points with 1 worked numerical and highlight 2 common student mistakes."',
        microDrill: 'Turn a vague query ("help me with SQL") into an R-C-F-V prompt with clear constraints.',
      },
      {
        id: 'ai-fewshot',
        heading: 'Show 1–2 Examples (Few-Shot Steering)',
        framework: 'One good example calibrates tone, length, and format better than 10 adjectives.',
        howTo: 'Paste one sample input/output pair right inside your prompt whenever you need uniform flashcards, MCQs, or summaries.',
        example: 'Provide 1 formatted flashcard (`Front | Back | Why`) before asking for 5 more on OS Scheduling.',
        microDrill: 'Practice writing 1 clean example pair before asking for a batch.',
      },
      {
        id: 'ai-socratic',
        heading: 'Ask for Hints, Not Spoilers',
        framework: 'Copy-pasting complete solutions skips learning; guided hints build skill.',
        howTo: 'Tell tools: "Do NOT reveal the final answer yet—give me only Hint #1 and ask me what step I try next."',
        example: 'Spot where your quadratic setup went wrong instead of reading the final numeric answer.',
        microDrill: 'Use "Give me a hint only, check my next step" on your next hard question.',
      },
      {
        id: 'ai-verify',
        heading: 'Three-Point Hallucination Audit',
        framework: 'Fluency is not accuracy—verify citations, math steps, and boundary conditions.',
        howTo: 'Independently check: 1) Exact numbers/formulas, 2) API names or dates against primary docs/textbooks, 3) Edge cases in generated code inside Python Lab.',
        example: 'Test AI-written Python loops inside NOVA Python Lab with `0`, `1`, and unsorted lists.',
        microDrill: 'Test an unfamiliar algorithm edge case with hand-traced numbers.',
      },
    ],
    scenarios: [
      {
        prompt: 'You want to understand why your calculus integration failed without getting lazy spoilers. Which prompt is best?',
        options: [
          '"Solve this integral completely."',
          '"Here is my line-by-line attempt. Point out ONLY the first faulty step without giving the final result."',
          '"Integration is hard, write an essay."',
          '"Give me 20 answers quickly."',
        ],
        answer: 1,
        why: 'Pinpointing your first error preserves active struggle at the exact gap so your brain actually retains the correction.',
      },
    ],
  },
  {
    id: 'skill-git',
    title: 'Project Shipping, Debugging & Clean Workflow',
    category: 'Tech & Work',
    level: 'Pro',
    accent: '#38bdf8',
    tagline: 'Scope real projects cleanly, version progress safely, and ship reliable software.',
    outcome: 'Move from endless tutorials to finishing working, maintainable projects.',
    steps: [
      {
        id: 'git-mvp',
        heading: 'Scope to a Working Vertical Slice (MVP)',
        framework: 'A tiny working loop today beats an unfinished mega-architecture next month.',
        howTo: 'Build end-to-end core flow first (`Input -> Logic -> Visible Output -> Save`), test it, then add polish layers incrementally.',
        example: 'Build working 1-player quiz flow + score save before designing 10 animated themes.',
        microDrill: 'Write down the 3 core screens only for a project idea you want to build.',
      },
      {
        id: 'git-atomic',
        heading: 'Small Reversibility & Clean Backups',
        framework: 'Change one cohesive unit at a time and test right after.',
        howTo: 'Before refactoring, capture a snapshot/backup or commit working state, keep edits small, verify types/tests pass, and document why non-obvious workarounds exist.',
        example: 'Save an IndexedDB Device Checkpoint in NOVA Settings before experimenting with settings resets.',
        microDrill: 'Practice separating bug-fix steps from formatting changes.',
      },
      {
        id: 'git-repro',
        heading: 'Reproduce First, Diagnose Second',
        framework: 'If you cannot trigger a bug reliably on demand, you cannot know it is fixed.',
        howTo: 'Write down: Expected behavior, Actual behavior, Exact steps to reproduce with minimal input—then fix the root cause and re-test.',
        example: 'Minimal failing test case: empty string `""` passed to parser returns `NaN` instead of error.',
        microDrill: 'Describe the exact 3 steps to trigger and verify a fixed edge case.',
      },
      {
        id: 'git-docs',
        heading: 'Write Future-You Notes & Verification Steps',
        framework: 'Documentation saves hours two weeks later when context fades.',
        howTo: 'Record commands that build/verify the app, where state keys live, and known limitations honestly.',
        example: 'Keeping an exact verification log avoids repeating solved environment bugs.',
        microDrill: 'Check one project note/README today and make sure build/test steps are explicit.',
      },
    ],
    scenarios: [
      {
        prompt: 'You want to build a study planner app in 1 weekend. Which build sequence finishes strongest?',
        options: [
          'Spend Saturday picking 40 custom icons and gradient borders before saving a task works',
          'Get Add Task → Save → Complete → Persist working end-to-end first, then layer stats & polish',
          'Write all CSS animations before defining task data structure',
          'Add 12 external APIs on day 1',
        ],
        answer: 1,
        why: 'A vertical slice proves data flow works cleanly from day one and prevents half-built dead features.',
      },
    ],
  },
  {
    id: 'skill-read',
    title: 'Speed Reading, Note Synthesis & Fact-Checking',
    category: 'Communication',
    level: 'Foundation',
    accent: '#ec4899',
    tagline: 'Extract core meaning from chapters and articles in half the time with higher recall.',
    outcome: 'Turn raw textbook pages into crisp recall questions instead of wall-to-wall highlights.',
    steps: [
      {
        id: 'read-sq3r',
        heading: 'SQ3R Chapter Extraction',
        framework: 'Survey · Question · Read · Recite · Review.',
        howTo: 'Scan headings, bold terms & summary first (2m) → convert each heading into a question → read selectively to answer it → recite from memory.',
        example: 'Turn heading "PN Junction Forward Bias" into question: "How does depletion layer width change under forward bias?"',
        microDrill: 'Convert the next 3 headings of any textbook page into questions before reading body paragraphs.',
      },
      {
        id: 'read-cornell',
        heading: '2-Column Cornell Compression',
        framework: 'Cues/Questions on left, brief notes on right, 2-sentence bottom summary.',
        howTo: 'Cover the right column during revision and force recall strictly from left-column prompts—converting misses straight into flashcards.',
        example: 'Left cue: "Cramer’s Rule undefined when?" | Right: "`D = 0` (parallel/coincident lines)".',
        microDrill: 'Fold one notebook sheet with left-column cues for 15 minutes of active recall.',
      },
      {
        id: 'read-feynman',
        heading: 'Feynman Plain-Language Stress Test',
        framework: 'If you cannot explain it simply without jargon, you spotted your gap.',
        howTo: 'Explain the mechanism as if to a smart 12-year-old using everyday analogies; wherever you hide behind buzzwords, reopen notes to clarify.',
        example: 'Voltage = water pressure difference; Current = flow rate; Resistance = narrow pipe squeeze.',
        microDrill: 'Pick 1 technical term from Glossary and translate it into an everyday analogy.',
      },
      {
        id: 'read-sift',
        heading: 'SIFT Media & Claim Verification',
        framework: 'Stop · Investigate source · Find better coverage · Trace primary origin.',
        howTo: 'Pause before sharing shocking headlines or viral screenshots; open original institution notice (`fbise.edu.pk`, official release) and check dates.',
        example: 'Verify exam syllabus changes directly on FBISE notices instead of forwarded social images.',
        microDrill: 'Practice tracing any claim back to its primary dated source before accepting it.',
      },
    ],
    scenarios: [
      {
        prompt: 'You read a textbook chapter three times and felt fluent, yet froze on exam questions. What failed?',
        options: [
          'Paper ink brightness was too high',
          'Recognition fluency fooled your brain—there was no blind Recite/Recall cue testing retrieval',
          'You did not use enough yellow highlighter colors',
          'Reading 5 times fixes recall gaps automatically',
        ],
        answer: 1,
        why: 'Re-reading exercises passive recognition; exams test active retrieval from an empty prompt.',
      },
    ],
  },
  {
    id: 'skill-finance',
    title: 'Personal Finance, Budgeting & Scam Defence',
    category: 'Money & Balance',
    level: 'Applied',
    accent: '#f59e0b',
    tagline: 'Build smart spending habits early, understand compounding, and dodge online traps.',
    outcome: 'Track cashflow deliberately, evaluate costs, and protect accounts from social engineering.',
    steps: [
      {
        id: 'fin-503020',
        heading: 'Track First, Then Apply Intentional Buckets',
        framework: 'Every rupee/dollar needs a clear job before month start.',
        howTo: 'Log 14 days of small impulse spends honestly, separate Needs / Planned Growth (books, tools, savings) / Fun Wants, and build an emergency buffer.',
        example: 'Small daily snack + impulse subscription fees add up to full course books or storage upgrades over 90 days.',
        microDrill: 'List your last 5 purchases and tag each `Need`, `Skill/Asset`, or `Impulse Want`.',
      },
      {
        id: 'fin-compound',
        heading: 'Compounding & Rule of 72 Intuition',
        framework: 'Small consistent returns (or debts) multiply nonlinearly over time.',
        howTo: 'Use `72 ÷ annual % rate` to estimate doubling years. Works in reverse for high-interest borrowing traps too—never ignore compounding fees.',
        example: 'At 12% return, value roughly doubles in `72 ÷ 12 = 6 years`; at 36% credit debt, owed balance doubles in just 2 years!',
        microDrill: 'Compare true 12-month cost (`monthly × 12`) before committing to any recurring subscription.',
      },
      {
        id: 'fin-unit',
        heading: 'Compare Value Per Unit & Wait 24 Hours',
        framework: 'Urgency timers and fake "90% off" badges target emotional buying.',
        howTo: 'Wait 24 hours on non-essential buys over a set threshold, check total cost per use, and verify seller history independently.',
        example: 'Ask: "How many times will I genuinely use this in 3 months?" before tapping Checkout.',
        microDrill: 'Apply a 24-hour cooling-off note before your next non-essential purchase.',
      },
      {
        id: 'fin-scam',
        heading: 'Zero-Trust OTP & Payment Verification',
        framework: 'No bank, courier, or prize sponsor ever needs your OTP, PIN, or remote screen app.',
        howTo: 'Inspect sender domain character-by-character, decline "screen share support" APK links, use unique passphrases + 2FA, and verify payment reversals directly inside your official bank app.',
        example: 'A caller rushing "Account blocked in 10 mins, share verification code" is 100% social engineering.',
        microDrill: 'Review 3 accounts today to confirm none share the same password.',
      },
    ],
    scenarios: [
      {
        prompt: 'A caller claims to be from a wallet support team returning an accidental transfer and asks for the 6-digit SMS code just sent to your phone. What should you do?',
        options: [
          'Read the code politely if they know your name',
          'Hang up immediately—never share OTP/PIN codes with anyone; inspect inside the official app directly',
          'Forward the screenshot to confirm',
          'Install the support APK link they texted',
        ],
        answer: 1,
        why: 'Names/numbers can leak publicly; sharing an OTP hands over account takeover or transaction approval immediately.',
      },
    ],
  },
  {
    id: 'skill-calm',
    title: 'Stress Reset, Exam Composure & Resilience',
    category: 'Money & Balance',
    level: 'Foundation',
    accent: '#ef4444',
    tagline: 'Steady your heart rate under exam pressure and bounce back cleanly after setbacks.',
    outcome: 'Prevent panic spirals during hard tests and maintain sustainable energy across weeks.',
    steps: [
      {
        id: 'calm-breath',
        heading: 'Physiological Sigh & 4-4-4-4 Reset',
        framework: 'Slow extended exhales physically signal the nervous system to downshift.',
        howTo: 'Inhale steadily 4s → hold 4s → exhale smoothly 6–8s for 3 cycles whenever your mind blanks at the start of an exam.',
        example: 'Spend the first 30 seconds calmly reading Paper instructions while resetting breathing instead of rushing line 1.',
        microDrill: 'Run 3 slow extended-exhale breath cycles right now and notice shoulder tension drop.',
      },
      {
        id: 'calm-triage',
        heading: 'Exam Two-Pass Triage Strategy',
        framework: 'Never sacrifice 4 easy marks later for 1 stuck mark early.',
        howTo: 'Pass 1: answer all confident items fast while marking hard questions cleanly. Pass 2: invest leftover minutes systematically on marked items without rushing.',
        example: 'Banking 80% sure marks in the first half removes panic for harder derivations at the end.',
        microDrill: 'Practice skipping and flagging any MCQ taking >60s in Quick Quiz.',
      },
      {
        id: 'calm-post',
        heading: 'Blameless Post-Mortem After Setbacks',
        framework: 'Separate identity ("I failed") from process ("Method X failed—let’s adjust Y").',
        howTo: 'After any poor quiz or bad week, list: 1) What stayed working, 2) Specific root mistake pattern, 3) Exact adjustment for next attempt.',
        example: '"Missed 4 questions due to sign flips" → actionable drill on negative signs rather than self-criticism.',
        microDrill: 'Turn one recent frustration into one concrete process adjustment sentence.',
      },
      {
        id: 'calm-sleep',
        heading: 'Protect Memory Consolidation Sleep',
        framework: 'Cramming past midnight trades next-day recall clarity for fatigue errors.',
        howTo: 'Hard cutoff 45m before sleep, dim screen, do a quick 5-minute light recap—your brain consolidates practiced patterns during deep sleep.',
        example: '7–8h sleep + 30m morning recall outperforms 2 AM exhaustion cramming consistently.',
        microDrill: 'Set a consistent wind-down alarm inside NOVA Settings → Reminder engine.',
      },
    ],
    scenarios: [
      {
        prompt: 'You open an exam paper and immediately hit two unfamiliar questions in a row. What saves your score?',
        options: [
          'Stare at question 1 for 18 minutes determined not to move on',
          'Take 2 slow exhales, skip-mark Q1/Q2 cleanly, and sweep all confident questions first to build momentum & bank marks',
          'Guess every remaining question rapidly out of panic',
          'Give up early',
        ],
        answer: 1,
        why: 'Physiological reset + Pass-1 sweep secures easy marks, relaxes working memory, and often unlocks insight when returning to Q1.',
      },
    ],
  },
  {
    id: 'skill-ai-verify',
    title: 'AI Literacy, Debugging & Source Checking',
    category: 'Tech & Work',
    level: 'Applied',
    accent: '#22d3ee',
    tagline: 'Use AI assistants to multiply learning speed without falling for confident hallucinations.',
    outcome: 'Verify code, formulas, dates, and citations in under 90 seconds.',
    steps: [
      {
        id: 'ai-spec',
        heading: 'Write Constraint-First Prompts (Role · Input · Rules · Test)',
        framework: 'Vague prompts get generic guesses; tight constraints produce verifiable answers.',
        howTo: 'Include your curriculum level (e.g., FBISE HSSC-II NBF), unit constraints (SI units), and ask for step-by-step derivations you can inspect.',
        example: '"Solve F = Gm1m2/r² step by step, show SI units at each line, and give a sanity-check order-of-magnitude estimate."',
        microDrill: 'Rewrite a 1-line question into a constraint prompt specifying syllabus scope and step-by-step verification.',
      },
      {
        id: 'ai-sanity',
        heading: 'Dimensional & Edge-Case Verification',
        framework: 'Never copy a formula or snippet blindly — test extremes (0, 1, sign, units).',
        howTo: 'Check left-hand units match right-hand units, plug x = 0 or t -> infinity to spot broken algebra, and run code on small edge inputs.',
        example: 'If an AI gives T = 2π√(g/l), checking units √((m/s²)/m) = s⁻¹ reveals it must be √(l/g) to yield seconds!',
        microDrill: 'Test one formula from Physics or Math today strictly by checking both sides’ SI units.',
      },
      {
        id: 'ai-cite',
        heading: 'Separate Textbook Fact From Plausible Prose',
        framework: 'Fluent wording can still invent Hadith numbers, constitution articles, or paper dates.',
        howTo: 'Cross-check exact dates, Quranic verses, and statutes inside NOVA offline vaults or official primary pages before quoting in exams.',
        example: 'Verify Art. 25-A vs Art. 14 citations directly in Ethics & Legal → Islam & Law tab.',
        microDrill: 'Take two historical dates you revised today and cross-verify both against Timelines or Subjects.',
      },
    ],
    scenarios: [
      {
        prompt: 'An online explanation claims the derivative of sec(x) is tan²(x). How do you verify fast in the exam hall?',
        options: [
          'Trust it because it sounded confident',
          'Re-derive via quotient rule d/dx (1/cos x) = sin x / cos²x = sec x tan x in 10 seconds',
          'Memorise both answers',
          'Skip derivatives',
        ],
        answer: 1,
        why: 'Writing 1/cos x with the chain/quotient rule proves d/dx sec x = sec x tan x from first principles.',
      },
    ],
  },
  {
    id: 'skill-finance-ethics',
    title: 'Student Budgeting, Saving & Digital Safety',
    category: 'Money & Balance',
    level: 'Foundation',
    accent: '#f59e0b',
    tagline: 'Track pocket money, compare needs vs impulse buys, and guard against online payment scams.',
    outcome: 'Build a monthly zero-waste budget and spot fake transfer receipts instantly.',
    steps: [
      {
        id: 'fin-503020',
        heading: 'Apply the 50 · 30 · 20 Rule at Student Scale',
        framework: 'Give every rupee a job before spending day arrives.',
        howTo: 'Divide weekly allowance into Essentials (transport/notes), Savings/Emergency buffer first, and Flex treats last — track 30 days in NOVA Life OS.',
        example: 'Saving Rs 200 per week quietly builds Rs 10,400 emergency exam/book fund over a year.',
        microDrill: 'Log your last 3 expenses and tag each honestly as Need or Impulse.',
      },
      {
        id: 'fin-otp',
        heading: 'Zero-Trust Rule for OTPs, QR Stickers & Screenshots',
        framework: 'No bank, JazzCash/Easypaisa agent, or scholarship portal asks for your MPIN or OTP.',
        howTo: 'Always confirm incoming balances inside the official app directly rather than trusting SMS or edited transfer screenshots.',
        example: 'Enable transaction alerts and inspect payee name before scanning QR codes at shops.',
        microDrill: 'Review 3 social-engineering tricks inside NOVA Cyber Hub → Defense Matrix.',
      },
    ],
    scenarios: [
      {
        prompt: 'Someone calls claiming your mobile wallet won a Rs 25,000 student grant and asks you to read out the 4-digit SMS OTP. What do you do?',
        options: [
          'Read the OTP quickly so the grant does not expire',
          'Hang up immediately — OTPs authorise account takeover, never payouts',
          'Send half the OTP digits to verify',
          'Share your CNIC back',
        ],
        answer: 1,
        why: 'An OTP unlocks wallet logins or transfers. Legitimate agencies never request OTPs or upfront “verification fees”.',
      },
    ],
  },
];
