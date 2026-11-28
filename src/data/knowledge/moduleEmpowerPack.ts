// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · MODULE EMPOWERMENT PACK
// Deep interactive curricula & lab kits for:
//   • Python Lab (Learn from Basics track)
//   • Psychology Lab (Read Humans: baseline, cues, manipulation & decoding)
//   • Cyber Hub (Personal hygiene audit, emergency playbooks & modern defences)
//   • English Course (Sentence error drills, confusable pairs & précis trainer)
// ═════════════════════════════════════════════════════════════════════════════
import type { CyberTechnique, PsychItem } from './knowledge';

// ── 1. Python Lab · Step-by-Step From Basics ─────────────────────────────────
export interface PythonBasicLesson {
  id: string;
  step: number;
  title: string;
  level: 'Beginner' | 'Core' | 'Next Step';
  summary: string;
  keyPoints: string[];
  code: string;
  watchOut: string;
  challenge: string;
}

export const PYTHON_BASICS_LESSONS: PythonBasicLesson[] = [
  {
    id: 'py-print-strings',
    step: 1,
    title: 'Printing, Comments & Text Strings',
    level: 'Beginner',
    summary: 'Make Python talk using print(), store plain text in quotes, and document code with # comments.',
    keyPoints: [
      'print("...") outputs text on screen; anything inside single or double quotes is a string (str).',
      'Lines starting with # are comments for humans — Python ignores them.',
      'Separate multiple values in print(a, b) with commas cleanly.',
    ],
    code: `# Step 1: First words in Python\nstudent = "Amina"\nsubject = "Computer Science"\nprint("Welcome,", student)\nprint("Focus today:", subject)`,
    watchOut: 'Forgetting matching quotes or spelling Print with a capital P triggers a NameError or SyntaxError.',
    challenge: 'Edit the code in the IDE to print your own name and your strongest subject on two separate lines.',
  },
  {
    id: 'py-variables-types',
    step: 2,
    title: 'Variables & Core Data Types',
    level: 'Beginner',
    summary: 'Hold numbers, decimals, text, and booleans in variables and inspect them using type().',
    keyPoints: [
      'Whole numbers are int (e.g. 85), decimals are float (98.5), text is str ("ICS"), and logic values are bool (True / False).',
      'Variable names use snake_case like total_marks and cannot start with a digit or contain spaces.',
      'Use type(x) anytime you are unsure whether a value is text or a number.',
    ],
    code: `marks = 92\npercentage = 92.0\ntrack = "HSSC-II"\npassed = True\nprint(type(marks), type(percentage))\nprint(track, "Passed?", passed)`,
    watchOut: '12 is a number you can add; "12" is text! Mixing number + text without conversion raises a TypeError.',
    challenge: 'Add two integers physics = 78 and math = 88, then print their total and type(total).',
  },
  {
    id: 'py-input-casting',
    step: 3,
    title: 'Interactive input() & Type Casting',
    level: 'Beginner',
    summary: 'Read answers from the user with input() and convert text to numbers with int() or float().',
    keyPoints: [
      'input("Prompt: ") ALWAYS returns a string (str), even when the user types 42.',
      'Wrap numeric inputs in int(input(...)) or float(input(...)) before doing math.',
      'Use f-strings like f"Hello {name}" to blend variables neatly inside sentences.',
    ],
    code: `name = input("Your first name: ")\nhours = float(input("Study hours today: "))\nminutes = int(hours * 60)\nprint(f"{name}, you logged {minutes} minutes.")`,
    watchOut: 'Writing hours * 60 without float() or int() repeats the text string 60 times instead of multiplying!',
    challenge: 'Run this in the IDE, supply your name and 1.5, and verify Python prints 90 minutes.',
  },
  {
    id: 'py-operators-modulo',
    step: 4,
    title: 'Arithmetic, Floor Division & Remainder (%)',
    level: 'Beginner',
    summary: 'Control normal division /, whole-number division //, modulo remainder %, and exponents **.',
    keyPoints: [
      '/ always produces decimal division; // drops the decimal fraction (7 // 2 == 3).',
      '% gives the remainder (7 % 2 == 1) — essential for checking even/odd numbers or multiples.',
      '** computes powers (2 ** 5 == 32). Precedence follows Brackets → ** → * / // % → + -.',
    ],
    code: `total_secs = 195\nmins = total_secs // 60\nsecs = total_secs % 60\nprint(f"{mins} min and {secs} sec")\nprint("Even check:", total_secs % 2 == 0)`,
    watchOut: 'Notice = assigns a variable, whereas == tests equality!',
    challenge: 'Change total_secs to 260 and verify it prints 4 min and 20 sec.',
  },
  {
    id: 'py-conditionals',
    step: 5,
    title: 'Decisions with if / elif / else',
    level: 'Core',
    summary: 'Teach programs to branch intelligently using indentation, comparisons, and logical operators.',
    keyPoints: [
      'Every line inside an if, elif, or else block must be indented consistently by 4 spaces.',
      'Combine conditions with and (both true), or (at least one true), and not (invert truth).',
      'Order thresholds from strictest/highest downward so earlier branches do not shadow later ones.',
    ],
    code: `score = int(input("Marks out of 100: "))\nif score >= 85:\n    print("Grade A · Distinction")\nelif score >= 60:\n    print("Grade B · Solid")\nelse:\n    print("Revise basics & retry")`,
    watchOut: 'Missing the colon : at the end of an if/elif/else line is the #1 beginner syntax error.',
    challenge: 'Add an elif branch for >= 40 printing "Pass — aim higher" before the final else.',
  },
  {
    id: 'py-loops-range',
    step: 6,
    title: 'Loops: for, range() & while Accumulators',
    level: 'Core',
    summary: 'Automate repetition without copying code using counting for-loops and condition-driven while-loops.',
    keyPoints: [
      'range(1, 6) yields 1, 2, 3, 4, 5 (stop value 6 is excluded).',
      'Use an accumulator total = 0 before the loop and update total += x inside each step.',
      'In a while loop, always update the tested variable inside so it stops cleanly.',
    ],
    code: `total = 0\nfor n in range(2, 11, 2):\n    total += n\n    print(f"+{n} -> running total {total}")`,
    watchOut: 'Resetting total = 0 inside the loop wipes out previous iterations on every turn.',
    challenge: 'Print the 5 times table from 5×1 up to 5×10 and print the sum of all 10 terms.',
  },
  {
    id: 'py-lists-slicing',
    step: 7,
    title: 'Lists, Negative Indexing & Built-Ins',
    level: 'Core',
    summary: 'Store collections in ordered lists, slice ranges cleanly, and summarise them with sum(), len(), max().',
    keyPoints: [
      'First item is items[0]; last item is items[-1]. Add new elements using items.append(val).',
      'Slice lists using items[start:stop] — for example items[:3] grabs the first three items.',
      'Built-ins len(), sum(), min(), max(), and sorted() inspect lists cleanly in one line.',
    ],
    code: `scores = [72, 85, 69, 94]\nscores.append(88)\nprint("First & Last:", scores[0], scores[-1])\nprint("Top sorted:", sorted(scores)[-2:])\nprint(f"Average = {sum(scores) / len(scores):.1f}")`,
    watchOut: 'Calling scores.sort() modifies the list in-place and returns None; sorted(scores) returns a new list.',
    challenge: 'Filter and count how many scores in the list are 80 or above using a loop.',
  },
  {
    id: 'py-functions-dicts',
    step: 8,
    title: 'Functions (def) & Key-Value Dictionaries',
    level: 'Next Step',
    summary: 'Package reusable logic with return values and map labels to data using dictionaries.',
    keyPoints: [
      'Define reusable tasks with def func(param): ... return result so code stays modular.',
      'return passes data back to the caller; print() only shows text on screen without returning usable values.',
      'Dictionaries {"CS": 92, "Math": 89} map keys to values for instant named lookups.',
    ],
    code: `def grade_label(score):\n    return "Strong" if score >= 80 else "Review"\n\nmarks = {"Physics": 84, "English": 76, "CS": 93}\nfor subj, val in marks.items():\n    print(f"{subj}: {val} ({grade_label(val)})")`,
    watchOut: 'If a function prints its result instead of using return, assigning x = func(...) sets x to None.',
    challenge: 'Write a function average_dict(d) that returns sum(d.values()) / len(d) and test it.',
  },
];

// ── 2. Psychology Lab · Learn to Read Humans Ethically ───────────────────────
export interface HumanReadingGuide {
  id: string;
  title: string;
  pillar: string;
  coreIdea: string;
  signals: string[];
  falsePositiveTrap: string;
  howToVerify: string;
}

export interface HumanDecodeScenario {
  id: string;
  title: string;
  scene: string;
  cues: string[];
  question: string;
  options: [string, string, string];
  best: number;
  explanation: string;
}

export const HUMAN_READING_GUIDES: HumanReadingGuide[] = [
  {
    id: 'hr-baseline',
    title: '1. Baseline First — Spot Changes, Not Single Gestures',
    pillar: 'Calibration',
    coreIdea: 'A single crossed arm or averted look means almost nothing alone. Read humans accurately by comparing a cluster of sudden shifts against that person’s normal baseline.',
    signals: [
      'Observe how a person sits, blinks, talks, and uses hands during comfortable small talk first (their baseline).',
      'Only flag meaningful shifts when 3+ changes appear together immediately after a specific topic or question.',
      'Notice whether tension eases or spikes once that sensitive topic ends.',
    ],
    falsePositiveTrap: 'Crossing arms often just means someone feels cold or likes resting their arms cleanly — not defensiveness.',
    howToVerify: 'Shift back briefly to a neutral topic and watch whether posture and speech cadence return to baseline.',
  },
  {
    id: 'hr-face-eyes',
    title: '2. Genuine vs Polite Expressions & Cognitive Load',
    pillar: 'Face & Gaze',
    coreIdea: 'True emotion recruits involuntary muscles around the eyes and brows briefly; deliberate expressions rely mostly on the lower mouth.',
    signals: [
      'Duchenne (genuine) smile crinkles the outer eye corners (orbicularis oculi) and lifts the cheeks, fading gradually.',
      'Brief micro-tightening of lips or jaw when a topic hits indicates concealed frustration or hesitation.',
      'Looking upward/sideways mid-sentence often means genuine memory retrieval (cognitive load), not dishonesty.',
    ],
    falsePositiveTrap: 'Myth: “Looking left/right means lying.” Real research shows truth-tellers actually break eye contact to think, whereas rehearsed deceivers often stare steadily.',
    howToVerify: 'Pay attention to timing: does facial warmth match what they just said or lag slightly afterward?',
  },
  {
    id: 'hr-voice-words',
    title: '3. Listening Between the Words: Tone, Pace & Hedging',
    pillar: 'Verbal Cues',
    coreIdea: 'Word choice and pacing leak stress and uncertainty faster than face posture because managing spontaneous speech takes heavy mental effort.',
    signals: [
      'Distancing language drops personal ownership (“That assignment got delayed” vs “I didn’t finish it”).',
      'Sudden throat-clearing, repeating the question verbatim to buy thinking time, or abrupt pitch rises under pressure.',
      'Rehearsed linear timelines sound stiff when asked to describe events backward or add sensory detail.',
    ],
    falsePositiveTrap: 'Natural introverts or tired students speak slowly or pause often without hiding anything.',
    howToVerify: 'Ask gentle, curious follow-ups: “Walk me through what happened right before that?”',
  },
  {
    id: 'hr-posture-feet',
    title: '4. Torso Orientation, Feet & Self-Soothing Pacifiers',
    pillar: 'Body Posture',
    coreIdea: 'We discipline our facial expressions well, yet our torso and feet still point honestly toward comfort or the exit.',
    signals: [
      'Ventral fronting: chest and feet squared toward you indicate high engagement and psychological safety.',
      'Feet angled toward the door while smiling politely signals the person is rushing or ready to leave.',
      'Pacifying behaviours (neck rubbing, rubbing forearms, fidgeting with rings) help calm acute nervous tension.',
    ],
    falsePositiveTrap: 'Never jump from “they touched their neck” to “guilty” — pacifiers simply mean “elevated stress”, which could be shyness, exam nerves, or hurry.',
    howToVerify: 'Lower pressure kindly (“Take your time” or “We can pick this up later”) and watch if pacifiers settle.',
  },
  {
    id: 'hr-manipulation',
    title: '5. Spotting Manipulation, Flattery & Guilt Framing',
    pillar: 'Social Defence',
    coreIdea: 'Persuaders trigger fast emotions (fear, urgency, pride, guilt) specifically to turn off slow analytical checking.',
    signals: [
      'Artificial urgency: “Decide right now or miss this forever” blocks checking facts or asking trusted adults.',
      'Unsolicited flattery right before an outsized favour exploits Reciprocity and Liking.',
      'Guilt inversion (DARVO): making *you* defend your fairness when questioning someone’s broken commitment.',
    ],
    falsePositiveTrap: 'Not every enthusiastic request is manipulative — honest urgency shows verifiable deadlines and welcomes questions.',
    howToVerify: 'Notice your own internal rush: pause for 24 hours (or check independently) on any big request.',
  },
  {
    id: 'hr-empathy',
    title: '6. Tactical Empathy & Non-Defensive Questions',
    pillar: 'Communication',
    coreIdea: 'You read humans best when people feel safe enough to drop their guard rather than feel interrogated.',
    signals: [
      'Affect labeling names the apparent feeling neutrally: “It sounds like the timeline feels packed right now.”',
      'Open calibration questions starting with “What” or “How” uncover real constraints better than cornering “Why” accusations.',
      'Summarise what you heard accurately before proposing your point — people reveal crucial context when heard correctly.',
    ],
    falsePositiveTrap: 'Over-reading someone aloud (“Aha, you hesitated!”) causes instant defensiveness and shuts down truth.',
    howToVerify: 'Measure success by clarity and trust built, not by “catching” people.',
  },
];

export const HUMAN_DECODE_SCENARIOS: HumanDecodeScenario[] = [
  {
    id: 'hd-1',
    title: 'The Group Project Deadline',
    scene: 'Your project partner usually leans back relaxed and jokes around. When you ask “Did you upload your database slides?”, they cross one shoulder slightly away, rub the back of their neck, and quickly reply “Yeah, basically the files got sorted out somewhere.”',
    cues: ['Deviation from relaxed baseline', 'Self-soothing neck rub', 'Distancing passive phrasing (“files got sorted out”)'],
    question: 'What is the sharpest, most constructive reading & next step?',
    options: [
      'Accuse them immediately of lying because touching the neck proves guilt.',
      'Notice the stress cluster + vague wording suggests the slides may be unfinished; calmly ask to check the file link together right now.',
      'Ignore it completely and assume everything is definitely uploaded.',
    ],
    best: 1,
    explanation: 'Neck rubbing + shoulder angling + passive distancing words form a cluster of acute stress and ambiguity around a specific task — calmly verifying the file avoids conflict and rescues the deadline.',
  },
  {
    id: 'hd-2',
    title: 'Hallway Chat Before Class',
    scene: 'A classmate smiles warmly and nods while you explain an assignment idea, yet only their lower mouth smiles (no eye crinkles) and both feet point toward the classroom door while holding their bag strap.',
    cues: ['Non-Duchenne polite mouth smile', 'Feet oriented toward exit', 'Holding bag ready to move'],
    question: 'What does this posture cluster most reliably tell you?',
    options: [
      'They dislike you personally as a friend.',
      'They want to stay polite, yet feel hurried or need to leave right away — wrap up concisely in one sentence.',
      'They are definitely daydreaming about something funny.',
    ],
    best: 1,
    explanation: 'Feet angled toward an exit paired with a polite smile signal time pressure rather than hostility; respecting their hurry by keeping it brief builds goodwill.',
  },
  {
    id: 'hd-3',
    title: 'Eye Contact During Oral Recall',
    scene: 'When a teacher asks Hamid to recall the year of the Lucknow Pact, Hamid looks up toward the ceiling corner for 3 seconds, pauses, then answers “1916”. Meanwhile a nervous guest speaker reads flatly without blinking.',
    cues: ['Gaze aversion during retrieval effort', 'Brief natural thinking pause'],
    question: 'What does Hamid looking away before answering indicate?',
    options: [
      'Genuine cognitive load — looking away frees working memory to retrieve an exact fact.',
      'Certain deception because honest people maintain 100% continuous stare.',
      'He did not hear the teacher’s question.',
    ],
    best: 0,
    explanation: 'Breaking eye contact briefly reduces visual distraction during active memory retrieval; overly rigid staring is actually more common when someone recites a memorised script.',
  },
  {
    id: 'hd-4',
    title: 'The “Limited-Time” Senior Notes Offer',
    scene: 'An acquaintance showers you with compliments (“You’re the smartest student in ICS!”) and says you must pay Rs 2,500 *within 20 minutes* for a “secret leaked paper pack” before slots close, telling you not to tell teachers.',
    cues: ['Sudden flattery before an ask', 'Manufactured 20-minute urgency', 'Secrecy request against verification'],
    question: 'Which persuasion & manipulation pattern is active here?',
    options: [
      'Genuine altruistic mentorship.',
      'Liking/flattery + false scarcity/urgency + secrecy barrier — pause, decline urgency, and verify with official channels.',
      'Social proof backed by transparent official data.',
    ],
    best: 1,
    explanation: 'Combining flattery, countdown pressure, and instructions to keep quiet from trusted people is a textbook scam/manipulation frame.',
  },
  {
    id: 'hd-5',
    title: 'Silent Friend After Mock Results',
    scene: 'After scored papers return, Tariq sits quietly looking down and says “It’s fine, whatever” in a flat low voice when asked how it went, though he normally talks excitedly about scores.',
    cues: ['Sharp drop from talkative baseline', 'Flat vocal energy', 'Dismissive short phrase'],
    question: 'What response opens real communication without pushing too hard?',
    options: [
      'Use gentle affect labeling: “It sounds like that result felt frustrating — want a break or want to review it later?”',
      'Say “Great, glad you’re totally fine!” and loudly share your high score.',
      'Demand immediately to see every mark on his sheet.',
    ],
    best: 0,
    explanation: 'Calm affect labeling validates the unspoken frustration without forcing disclosure, letting him talk only when comfortable.',
  },
  {
    id: 'hd-6',
    title: 'Attribution Trap in Team Work',
    scene: 'When Bilal misses a bus and arrives late, you catch yourself thinking “He’s just lazy and careless.” Next week when you arrive late for the same traffic jam, you think “The road was unusually blocked.”',
    cues: ['Harsh character judgement on others', 'Situational excuse for self'],
    question: 'Which classic human blind spot are you falling into?',
    options: [
      'Duchenne effect',
      'Fundamental Attribution Error',
      'Mere exposure effect',
    ],
    best: 1,
    explanation: 'We over-attribute others’ slips to personality flaws while attributing our own identical behaviour to external circumstances.',
  },
  {
    id: 'hd-7',
    title: 'Handling a Defensive Reaction',
    scene: 'A peer interrupts your gentle feedback about noisy study habits and says “Why do you always attack me? Everyone else talks too!”',
    cues: ['Deflection / counter-attack', 'Absolutist word (“always”, “everyone”)'],
    question: 'What is the calmest way to keep boundaries intact without escalating?',
    options: [
      'Argue loudly back with specific dates they talked last month.',
      'Stay calm on the specific present issue: “I’m not attacking anyone — I just need quiet for these 30 minutes of revision.”',
      'Walk away angry and give up studying forever.',
    ],
    best: 1,
    explanation: 'Staying anchored to one concrete present request avoids getting pulled into defensive blame-shifting arguments.',
  },
  {
    id: 'hd-8',
    title: 'Decoding Polite Cold Feet',
    scene: 'When asked if she can join Saturday’s study session, Zara says “I’d love to, maybe let’s see how Saturday morning looks, I’ll let you know maybe Friday night.”',
    cues: ['Multiple soft hedges (“maybe”, “let’s see”)', 'No concrete commitment time'],
    question: 'What does this hedging cluster usually mean socially?',
    options: [
      'She definitely intends to arrive early with extra snacks.',
      'High probability she is reluctant or overcommitted and prefers an easy out — offer a pressure-free alternative.',
      'She forgot what day comes after Friday.',
    ],
    best: 1,
    explanation: 'Stacked hedge phrases without a concrete time politely signal low likelihood; giving a guilt-free opt-out keeps planning honest.',
  },
];

export const PSYCH_EMPOWER_ITEMS: PsychItem[] = [
  { t: 'Duchenne smile marker', c: 'Reading', d: 'Genuine happiness crinkles the muscles around the eyes, while a polite forced smile moves mostly the mouth corners.' },
  { t: 'Baseline & cluster reading', c: 'Reading', d: 'Accurate human-reading compares 3+ shifting cues against someone’s relaxed baseline instead of jumping from one gesture.' },
  { t: 'Ventral fronting', c: 'Reading', d: 'People subconsciously square their chest and feet toward topics or people they feel engaged and safe with.' },
  { t: 'Affect labeling', c: 'Reading', d: 'Calmly naming the emotion you observe (“Sounds like that felt rushed”) lowers tension in the brain’s threat response.' },
  { t: 'Cognitive load gaze', c: 'Reading', d: 'Breaking eye contact while thinking or recalling details usually reflects honest mental effort, not deception.' },
  { t: 'Chameleon mirroring', c: 'Persuasion', d: 'Subtly matching another person’s posture, rhythm, or phrasing builds rapport unconsciously during conversation.' },
  { t: 'Distancing language', c: 'Reading', d: 'Dropping “I” in favour of passive phrases (“the file got misplaced”) often signals discomfort or reluctance to own an action.' },
  { t: 'Cold-to-hot empathy gap', c: 'Bias', d: 'When rested and calm, we drastically underestimate how differently stress, hunger, or anger will make us act later.' },
];

// ── 3. Cyber Hub Empowerment · Hygiene Audit, Playbooks & Modern Defences ────
export const CYBER_EMPOWER_ITEMS: CyberTechnique[] = [
  { t: 'Biometric & PIN backup bypass', c: 'Mobile', d: 'Shoulder-surfed unlock PIN lets someone add their own fingerprint on your phone silently.', fix: 'Shield PIN entry in public and review enrolled fingerprints periodically' },
  { t: 'Malicious browser extensions', c: 'Web', d: 'An obscure dark-mode or coupon extension reads form fields and session cookies on every tab.', fix: 'Install minimal trusted extensions and restrict site access to click-only' },
  { t: 'Notification lock-screen OTP leak', c: 'Privacy', d: 'Full SMS/OTP previews pop up cleanly on a locked phone for anyone nearby to read.', fix: 'Hide sensitive notification content when device is locked' },
  { t: 'Captive-portal downgrade', c: 'Network', d: 'Fake login screens on public Wi-Fi harvest social or email passwords directly.', fix: 'Never log into personal social/email accounts via captive Wi-Fi prompts' },
  { t: 'AI voice-clone scam', c: 'Social eng.', d: 'Short stolen audio clips clone a relative’s voice asking for urgent mobile wallet cash.', fix: 'Hang up and verify directly on their saved number or offline family keyword' },
  { t: 'USB rubber ducky payload', c: 'Hardware', d: 'A plugged flash drive acts like a keyboard typing hidden shell commands in milliseconds.', fix: 'Lock screen whenever stepping away and reject unknown USB sticks' },
  { t: 'Session token reuse in cloud cafes', c: 'Passwords', d: 'Closing a browser tab without clicking Sign Out leaves cookies active for the next student.', fix: 'Use Private/Incognito mode on lab PCs and sign out cleanly' },
  { t: 'Weak local ZIP/archive passwords', c: 'Defence', d: 'Encrypting backups with short dictionary words cracks fast offline on a GPU.', fix: 'Use NOVA’s AES-256-GCM PBKDF2 export with a 14+ char unique passphrase' },
];

export const CYBER_AUDIT_CHECKS = [
  { id: 'email2fa', label: 'Primary email uses unique 14+ char passphrase + app 2FA', weight: 20, fix: 'Lock email first — it resets almost every other service.' },
  { id: 'applock', label: 'NOVA App Lock or screen lock + locked-OTP hide enabled', weight: 15, fix: 'Hide lock-screen OTP previews in phone Settings and enable App Lock.' },
  { id: 'nosharepw', label: 'No password reused across school, gaming, and banking', weight: 20, fix: 'Separate critical email/bank passphrases from casual accounts.' },
  { id: 'exifstrip', label: 'Location / EXIF stripped before posting photos publicly', weight: 15, fix: 'Inspect copies in NOVA Image Inspector or turn off camera geotagging.' },
  { id: 'nowifiauto', label: 'Auto-join public Wi-Fi & unused Bluetooth turned off', weight: 15, fix: 'Disable auto-join to block evil-twin hotspots.' },
  { id: 'backup321', label: 'Tested offline backup saved on a second device (3-2-1)', weight: 15, fix: 'Export a verified NOVA JSON/AES backup regularly.' },
] as const;

export const CYBER_EMERGENCY_PLAYBOOKS = [
  {
    id: 'pb-email',
    title: 'Suspicious login or compromised Email/Social account',
    steps: [
      'Sign out all active sessions/devices from the official app Security settings.',
      'Change password immediately to a new unique 14+ char passphrase.',
      'Remove unfamiliar forwarding rules, recovery emails, or third-party connected apps.',
      'Switch from SMS codes to an authenticator app and save backup codes offline.',
    ],
  },
  {
    id: 'pb-apk',
    title: 'Installed an unknown APK or clicked a shady link',
    steps: [
      'Turn on Airplane Mode or disconnect Wi-Fi/mobile data immediately.',
      'Check Android Settings → Apps & Device Admin Apps and uninstall suspicious entries.',
      'From a separate clean device, rotate banking/email passwords and check recent logins.',
      'Export clean personal data backups only after verifying device health.',
    ],
  },
  {
    id: 'pb-sim',
    title: 'Lost SIM signal suddenly (possible SIM-swap) or OTP scam',
    steps: [
      'Call your mobile carrier helpline immediately to freeze the SIM and re-verify CNIC.',
      'Contact bank helpline right away to lock mobile banking/cards temporarily.',
      'Review primary email recovery methods tied to your phone number.',
    ],
  },
  {
    id: 'pb-peca',
    title: 'Online harassment, impersonation or blackmail (PECA)',
    steps: [
      'Do NOT pay extortion demands — paying invites repeat harassment.',
      'Capture uncropped screenshots showing full URLs, profile IDs, timestamps, and chat context.',
      'Do not delete evidence; submit a report to FIA Cybercrime Wing (complaint.fia.gov.pk or helpline 1991).',
    ],
  },
] as const;

// ── 4. English Course Empowerment · Error Spotting, Confusables & Précis ─────
export interface SentenceFixDrill {
  wrong: string;
  issue: string;
  fixed: string;
  rule: string;
}

export const ENGLISH_ERROR_DRILLS: SentenceFixDrill[] = [
  {
    wrong: 'One of my friends are appearing in the mathematics paper.',
    issue: 'Subject–verb mismatch after “One of…”',
    fixed: 'One of my friends is appearing in the mathematics paper.',
    rule: 'The true singular head word is “One”, not the plural noun inside “of my friends”.',
  },
  {
    wrong: 'He is senior than me by two academic sessions.',
    issue: 'Wrong comparative preposition',
    fixed: 'He is senior to me by two academic sessions.',
    rule: 'Latin-origin adjectives ending in -ior (senior, junior, superior, prior) take “to”, never “than”.',
  },
  {
    wrong: 'Although he worked diligently, but he missed full marks.',
    issue: 'Double conjunction redundancy',
    fixed: 'Although he worked diligently, he missed full marks.',
    rule: 'Never pair “Although” with “but” inside the same sentence; use a comma (or “yet”) instead.',
  },
  {
    wrong: 'The teacher gave us many helpful advices before the board.',
    issue: 'Pluralised uncountable noun',
    fixed: 'The teacher gave us helpful pieces of advice before the board.',
    rule: 'Words like advice, information, scenery, luggage, and furniture stay singular in standard grammar.',
  },
  {
    wrong: 'No sooner the bell rang when the candidates put pens down.',
    issue: 'Missing inversion & wrong correlative',
    fixed: 'No sooner did the bell ring than the candidates put their pens down.',
    rule: '“No sooner” requires auxiliary inversion (had/did + subject) followed strictly by “than”.',
  },
  {
    wrong: 'Running across the corridor, my timetable dropped onto the floor.',
    issue: 'Dangling participial modifier',
    fixed: 'Running across the corridor, I dropped my timetable onto the floor.',
    rule: 'The subject right after the introductory comma must be the person performing the -ing action.',
  },
  {
    wrong: 'Neither the textbook nor the summary notes was missing.',
    issue: 'Agreement with paired conjunctions',
    fixed: 'Neither the textbook nor the summary notes were missing.',
    rule: 'With neither…nor / either…or, match the verb to the closer noun (“notes” = plural → were).',
  },
  {
    wrong: 'She prefers studying chemistry than memorising dates.',
    issue: 'Wrong preposition with “prefer”',
    fixed: 'She prefers studying chemistry to memorising dates.',
    rule: 'Always pair “prefer [noun/gerund] to [noun/gerund]”, not “than”.',
  },
  {
    wrong: 'The laboratory staff look forward to receive new microscopes.',
    issue: 'Bare verb after prepositional “to”',
    fixed: 'The laboratory staff look forward to receiving new microscopes.',
    rule: 'Phrases ending in prepositional “to” (look forward to, accustomed to, dedicated to) take -ing gerunds.',
  },
  {
    wrong: 'If I would have seen your message, I would reply earlier.',
    issue: 'Faulty Third Conditional tense sequence',
    fixed: 'If I had seen your message, I would have replied earlier.',
    rule: 'Never place “would have” in the if-clause; use had + V3 in the condition and would have + V3 in the result.',
  },
];

export const ENGLISH_CONFUSABLE_PAIRS = [
  { pair: 'Affect vs Effect', tip: 'Affect = verb (to influence: “Sleep affects memory”); Effect = noun (result: “A positive effect”).' },
  { pair: 'Compliment vs Complement', tip: 'Compliment = praise (“kind words”); Complement = completes a set (“angles that add to 90°”).' },
  { pair: 'Elicit vs Illicit', tip: 'Elicit = draw out an answer; Illicit = unlawful or forbidden.' },
  { pair: 'Emigrate vs Immigrate', tip: 'Emigrate = Exit a home country; Immigrate = Move In to a new country.' },
  { pair: 'Adapt vs Adopt', tip: 'Adapt = adjust to change; Adopt = take as one’s own.' },
  { pair: 'Principal vs Principle', tip: 'Principal = school head / main sum; Principle = scientific or moral rule.' },
  { pair: 'Stationary vs Stationery', tip: 'Stationary = staying still; Stationery = pens, paper, envelopes (e for envelope).' },
  { pair: 'Farther vs Further', tip: 'Farther = physical measured distance; Further = extra or deeper degree (“study further”).' },
] as const;

export const ENGLISH_PRECIS_DRILL = {
  title: 'Board Précis Challenge · Active Focus',
  passage:
    'Many learners assume that spending long uninterrupted hours staring at open textbooks automatically guarantees top examination marks. In practice, passive rereading often creates a deceptive sense of familiarity without building lasting memory. Cognitive studies repeatedly show that alternating between focused twenty-five-minute study sprints, closing the notes to recall key principles aloud, and reviewing difficult errors across spaced days yields far stronger long-term retention while keeping stress remarkably low. Quality attention consistently outperforms exhausted clock-watching.',
  targetWords: 36,
  modelTitle: 'Why Active Recall Beats Passive Study',
  modelPrecis:
    'Passive marathon reading gives an illusion of mastery without durable recall. Research confirms that short focused study sessions paired with active self-testing and spaced error revision improve retention while reducing stress; quality focus outperforms sheer hours.',
} as const;
