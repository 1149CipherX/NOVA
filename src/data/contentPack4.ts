// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · CONTENT PACK 4 — Health guides & Ethics/Legal expansion.
// Original NOVA study material. HEALTH: general education only, not medical
// advice; see a doctor for symptoms, conditions or medicines. LEGAL: general
// education only, not legal advice; laws differ by country and change over time.
// ═════════════════════════════════════════════════════════════════════════════

// ── Health ───────────────────────────────────────────────────────────────────
export type HealthCategory = 'Sleep' | 'Body' | 'Food & Water' | 'Mind' | 'Safety';
export interface HealthGuide { id: string; cat: HealthCategory; title: string; summary: string; points: string[]; seeDoctor?: string }
export interface HealthMyth { myth: string; fact: string }
export interface PlanWeek { week: number; focus: string; sessions: string[]; note: string }

export const HEALTH_GUIDES: HealthGuide[] = [
  { id: 'sleep-rhythm', cat: 'Sleep', title: 'Build a sleep rhythm', summary: 'Regular timing matters almost as much as total hours.',
    points: ['Most teenagers do best with roughly 8–10 hours; most adults need at least 7.', 'Keep wake-up time within about an hour every day, including weekends.', 'Dim lights and put screens away 30–60 minutes before bed.', 'Keep the room cool, dark and quiet; keep study materials off the bed.', 'Caffeine late in the day can delay sleep for hours; avoid it in the evening.'],
    seeDoctor: 'Persistent trouble sleeping, loud snoring with pauses in breathing, or daytime sleepiness that affects school deserve a medical check.' },
  { id: 'eye-care', cat: 'Body', title: 'Look after your eyes', summary: 'Long screen or reading sessions cause strain; breaks help.',
    points: ['Use the 20-20-20 habit: every 20 minutes look at something about 20 feet (6 metres) away for 20 seconds.', 'Hold books and screens at a comfortable distance and avoid glare.', 'Blink fully and often; dry, tired eyes are common during focused work.', 'Use steady, adequate lighting rather than a bright screen in a dark room.'],
    seeDoctor: 'Frequent headaches, blurred vision, squinting at the board or eye pain should be checked by an eye professional.' },
  { id: 'posture-desk', cat: 'Body', title: 'Desk posture and backpacks', summary: 'Small setup changes prevent stiff necks and sore backs.',
    points: ['Keep feet flat, knees about 90°, back supported, screen top near eye level.', 'Stand, stretch and walk for a minute every 30–60 minutes.', 'Wear both backpack straps; a common guideline keeps the load under roughly 10–15% of body weight.', 'Pack heavy items close to your back and remove what you do not need.'],
    seeDoctor: 'Pain that persists, spreads, causes numbness or wakes you at night should be assessed.' },
  { id: 'move-safely', cat: 'Body', title: 'Move safely: warm-up, progress, recover', summary: 'A simple structure for any exercise session.',
    points: ['Warm up for about 5 minutes: brisk walking, arm circles, gentle squats.', 'Increase reps, time or difficulty gradually, not all at once.', 'Rest days let the body adapt; aim for at least one or two per week when starting.', 'Cool down and stretch gently; stretching should feel like tension, not sharp pain.', 'Drink water before and after, and stop if you feel dizzy, faint or have chest pain.'],
    seeDoctor: 'If you have a heart, breathing, joint or other medical condition, or you are unwell, ask a doctor before starting a new exercise plan.' },
  { id: 'heat-hydration', cat: 'Safety', title: 'Heat and hydration', summary: 'Know the difference between thirsty, overheated and an emergency.',
    points: ['In hot weather drink regularly, rest in shade and wear light clothing; avoid hard exercise in the hottest hours.', 'Dehydration signs: thirst, dark urine, headache, tiredness, dizziness.', 'Heat exhaustion signs: heavy sweating, weakness, nausea, headache. Move to a cool place, loosen clothing and sip water.', 'Heatstroke is an emergency: confusion, very hot skin, fainting or seizures. Call for emergency help immediately and cool the person while waiting.'],
    seeDoctor: 'Seek urgent medical help for confusion, fainting, vomiting that will not stop, or symptoms that do not improve with cooling and fluids.' },
  { id: 'ramadan', cat: 'Food & Water', title: 'Study and health during Ramadan', summary: 'Practical routines for fasting students.',
    points: ['At suhoor, include slow-release foods (oats, whole-grain roti, eggs, yoghurt) and drink water.', 'Break the fast gently with dates, water and a balanced meal rather than heavy fried foods.', 'Spread water between iftar and suhoor instead of drinking it all at once.', 'Do demanding study just after suhoor or after a rest; save light review for late afternoon.', 'Short walks after iftar help digestion and sleep; keep late-night activity limited.'],
    seeDoctor: 'People with medical conditions or on regular medicines should ask their doctor and follow qualified religious guidance about fasting.' },
  { id: 'snack-swaps', cat: 'Food & Water', title: 'Smarter snack swaps', summary: 'Everyday swaps that keep energy steady.',
    points: ['Roasted chana, nuts or fruit instead of chips and sweets when possible.', 'Water, lassi without extra sugar or milk instead of fizzy drinks.', 'Add fruit, dahi or vegetables to a meal rather than banning foods you enjoy.', 'Eat something with protein or fibre before long study blocks to avoid a mid-session crash.', 'Read labels for sugar and salt; “less often” is a better rule than “never”.'] },
  { id: 'caffeine', cat: 'Food & Water', title: 'Caffeine and energy drinks', summary: 'Why “just a boost” can backfire during exams.',
    points: ['Caffeine can raise heart rate, cause jitteriness and delay sleep.', 'Many health organisations advise children and teens to avoid energy drinks, which combine caffeine with lots of sugar.', 'If you drink tea or coffee, keep it modest and avoid it in the afternoon and evening.', 'Better boosters: water, a short walk, a snack with protein, and enough sleep.'],
    seeDoctor: 'Palpitations, chest pain or severe anxiety after caffeine need medical attention.' },
  { id: 'stress-reset', cat: 'Mind', title: 'Stress reset toolkit', summary: 'Quick techniques to settle your body and refocus.',
    points: ['Box breathing: in for 4, hold 4, out 4, hold 4. Repeat for a minute or two.', '5-4-3-2-1 grounding: name 5 things you see, 4 you feel, 3 you hear, 2 you smell, 1 you taste.', 'Write the worry in one line, then write the next small action.', 'Take a short walk or stretch; movement often lowers tension.', 'Talk to someone you trust. Sharing a worry usually makes it lighter.'],
    seeDoctor: 'If worry, sadness or hopelessness lasts for weeks or affects daily life, talk to a trusted adult, a school counsellor or a doctor. If you ever feel unsafe or think about harming yourself, contact local emergency services or a crisis line right away.' },
  { id: 'exam-week', cat: 'Mind', title: 'Exam-week routine', summary: 'A sustainable pattern for the days before a paper.',
    points: ['Plan the last days: revise weak topics early, then do light recall, not new content, the night before.', 'Keep regular meals, water and sleep; an all-nighter usually costs more than it gains.', 'Pack bag, ID and stationery the night before.', 'On paper day: breathe, read the whole paper, and start with questions you can do confidently.'] },
  { id: 'hygiene', cat: 'Safety', title: 'Everyday hygiene basics', summary: 'Simple habits that prevent many common infections.',
    points: ['Wash hands with soap for about 20 seconds before eating and after the toilet or coughing.', 'Brush teeth twice a day with fluoride toothpaste and limit sugary snacks between meals.', 'Cover coughs and sneezes with a tissue or elbow; stay home when you are unwell if you can.', 'Do not share personal items such as towels, toothbrushes or razors.', 'Keep vaccinations up to date as advised by your local health service.'],
    seeDoctor: 'High fever, difficulty breathing, severe pain or symptoms that worsen should be seen by a health professional.' },
  { id: 'focus-nutrition', cat: 'Food & Water', title: 'Balanced study meals', summary: 'Combine slow carbohydrates, protein and water for steady concentration.',
    points: ['Pair whole grains (roti, oats, brown rice) with protein (daal, eggs, yoghurt, beans) to avoid sugar crashes.', 'Keep a water bottle beside your desk so hydration stays effortless during long blocks.', 'Include seasonal fruit and vegetables daily for micronutrients and fibre.', 'Avoid skipping breakfast before morning classes or exams; even a small balanced meal helps attention.'] },
  { id: 'first-aid-basics', cat: 'Safety', title: 'Basic home & travel preparedness', summary: 'Simple non-medical readiness steps before emergencies happen.',
    points: ['Keep emergency phone numbers written on paper as well as saved on your phone.', 'Know the location of a clean first-aid box (plasters, sterile gauze, antiseptic wipes) at home and college.', 'For minor clean cuts, wash gently with clean running water and cover with a clean dressing.', 'Never move someone with a suspected neck or back injury unless there is immediate danger; call emergency services.'],
    seeDoctor: 'Deep wounds, heavy bleeding, burns, breathing trouble or head injuries require prompt professional medical care.' },
];

export const HEALTH_MYTHS: HealthMyth[] = [
  { myth: 'Doing sit-ups burns belly fat from that spot.', fact: 'Exercise cannot target fat loss to one area. Overall activity and eating habits shape body composition; sit-ups strengthen muscles.' },
  { myth: 'Cracking your knuckles causes arthritis.', fact: 'Studies have not found a link between knuckle cracking and arthritis, although a painful or swollen joint should be checked.' },
  { myth: 'You must drink exactly eight glasses of water a day.', fact: 'Needs vary with body size, weather, activity and food. Thirst and pale-yellow urine are practical guides.' },
  { myth: 'The more you sweat, the better the workout.', fact: 'Sweat is for cooling. It depends on temperature, humidity and body, not on workout quality.' },
  { myth: 'Muscle turns into fat when you stop exercising.', fact: 'Muscle and fat are different tissues. Muscle can shrink and fat can increase, but one does not turn into the other.' },
  { myth: 'Reading in dim light permanently damages your eyes.', fact: 'It can cause tired eyes and headaches, but it is not known to cause lasting damage. Good lighting is still more comfortable.' },
  { myth: 'You can fully “catch up” on lost sleep at the weekend.', fact: 'Extra sleep helps, but irregular sleep still affects focus and mood. A steady schedule works better.' },
  { myth: 'Energy drinks are no different from a cup of tea.', fact: 'They can contain much more caffeine and sugar per serving, and many health bodies advise teens to avoid them.' },
  { myth: 'Skipping meals helps you study longer without feeling sleepy.', fact: 'Low blood sugar often lowers attention and increases irritability; light balanced meals sustain steady focus.' },
  { myth: 'Cold weather causes colds directly without viruses.', fact: 'Colds are caused by viruses; dry indoor air and close indoor contact in winter help those viruses spread.' },
];

export const BEGINNER_PLAN: PlanWeek[] = [
  { week: 1, focus: 'Learn the movements', sessions: ['5 min brisk walk warm-up', 'Bodyweight squats: 2 × 8', 'Wall or knee push-ups: 2 × 5', 'Plank on knees or forearms: 2 × 15 seconds', '5 min easy stretching'], note: 'Three non-consecutive days. Stop each set with 2–3 reps left in reserve.' },
  { week: 2, focus: 'Add a little volume', sessions: ['5 min warm-up', 'Squats: 3 × 8', 'Knee or incline push-ups: 2 × 8', 'Plank: 2 × 20 seconds', 'Glute bridges: 2 × 10', '5 min stretching'], note: 'If a day feels very hard, repeat last week’s numbers instead of forcing progress.' },
  { week: 3, focus: 'Build consistency', sessions: ['5 min warm-up', 'Squats: 3 × 10', 'Incline or full push-ups: 3 × 6', 'Plank: 3 × 20 seconds', 'Glute bridges: 3 × 10', '10 min brisk walk', '5 min stretching'], note: 'Add one longer walk on a separate day if you feel good.' },
  { week: 4, focus: 'Check in and plan next block', sessions: ['5 min warm-up', 'Squats: 3 × 12', 'Push-ups (any variation): 3 × 8', 'Plank: 3 × 30 seconds', 'Glute bridges: 3 × 12', '10–15 min brisk walk', '5 min stretching'], note: 'Note how you feel. Choose which exercise to progress next, then keep one rest day or more per week.' },
];

// ── Ethics & Legal additions (merged into knowledge.ts) ──────────────────────
export const X4_VIRTUES = [
  { t: 'Compassion (Rahmah)', d: 'Letting another person’s difficulty move you to help.' },
  { t: 'Forgiveness (Afw)', d: 'Letting go of a grudge so it stops costing you.' },
  { t: 'Excellence (Ihsan)', d: 'Doing even unseen work as well as you can.' },
];
export const X4_VICES = [
  { t: 'Mockery (Istehza)', d: 'Making someone small for a laugh; the joke costs them more than it gives you.' },
  { t: 'Suspicion without cause (Su-e-zann)', d: 'Assuming the worst about people without evidence.' },
  { t: 'Heedlessness (Ghaflat)', d: 'Drifting through days without noticing priorities.' },
];
export const X4_LEGAL_MYTHS = [
  { myth: 'If I give credit to the author, I can copy and share a whole book.', fact: 'Attribution is not permission. Copyright generally controls copying and distribution; exceptions are limited and vary by country.' },
  { myth: 'If something is free to download, it is legal to redistribute.', fact: 'Free access does not mean you may share or re-upload it. Check the licence or the owner’s terms.' },
  { myth: 'Clicking “I agree” means nothing legally.', fact: 'Online terms can form binding agreements. Reading key terms, especially about payments and data, is wise.' },
  { myth: 'Sharing a private chat screenshot is harmless if it is true.', fact: 'It can breach privacy and trust and may cause legal trouble. Ask yourself whether the person agreed to have it shared.' },
  { myth: 'Sharing passwords with friends is fine because they are trustworthy.', fact: 'It breaks most services’ terms, makes you responsible for what is done on the account, and removes your control if the friendship changes.' },
  { myth: 'Not knowing a rule means you cannot be held responsible.', fact: 'In general, ignorance of the law is not a defence. If unsure, ask a teacher, parent or qualified adviser before acting.' },
];
export const X4_ETHIC_SCENARIOS = [
  { sit: 'You notice a classmate has copied part of your project and submitted it as their own.', opts: ['Say nothing to avoid conflict', 'Calmly speak to them first, and if needed tell the teacher with your dated work', 'Post about it publicly'], best: 1, why: 'Talking first is fair and direct; keeping dated evidence and using the proper channel protects everyone and avoids public shaming.' },
  { sit: 'Your experiment result is far from the expected value, and you could quietly adjust a few numbers in your lab report.', opts: ['Report your real data and explain possible sources of error', 'Adjust the numbers so it looks right', 'Copy a classmate’s results'], best: 0, why: 'Science and honest work depend on reporting what you actually found. Explaining errors earns respect and shows understanding.' },
  { sit: 'A friend asks you to write their assignment because they ran out of time.', opts: ['Write it; friends help each other', 'Sell them a copy', 'Decline, but offer to explain the topic or review their draft'], best: 2, why: 'Helping someone learn is generous; doing their work for them harms their learning and breaks the rules you both agreed to.' },
  { sit: 'You promised a friend you would keep a secret, but you fear they may be in danger.', opts: ['Keep the secret no matter what', 'Tell a trusted adult or professional who can help', 'Tell the whole class so someone helps'], best: 1, why: 'Safety outweighs secrecy. Involving a trusted adult respects privacy while getting help to someone at risk.' },
  { sit: 'A shared school computer was left logged in to another student’s account with their files open.', opts: ['Leave their files alone, log out or tell a teacher the computer was left open', 'Have a quick look; it is not hacking', 'Copy the files in case they are useful'], best: 0, why: 'Using someone else’s account without permission is a privacy and legal issue even when it is easy. Protecting the account or reporting it is the responsible choice.' },
  { sit: 'You borrowed a classmate’s notebook and accidentally tore a page.', opts: ['Return it and hope they do not notice', 'Blame someone else', 'Tell them straight away, apologise and offer to replace or copy the page'], best: 2, why: 'Owning a small mistake quickly keeps trust intact; hiding it makes it a bigger problem later.' },
];
