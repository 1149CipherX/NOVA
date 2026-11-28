/** Starter project templates for Life OS. Original NOVA content; edit freely after creating. */
export interface LifeTemplate {
  id: string; title: string; area: 'Personal' | 'Study' | 'Health' | 'Work' | 'Home' | 'Creative';
  blurb: string; why: string;
  actions: { title: string; offsetDays?: number; priority?: 'High' | 'Normal' | 'Low' }[];
}

export const LIFE_TEMPLATES: LifeTemplate[] = [
  { id: 'exam-sprint', title: 'Exam sprint (4 weeks)', area: 'Study', blurb: 'Syllabus map → past papers → revision → rest.', why: 'Spacing practice over weeks beats last-minute cramming.', actions: [
    { title: 'List every chapter/topic and mark confidence 1–3', offsetDays: 1, priority: 'High' },
    { title: 'Collect syllabus, past papers and mark schemes in one place', offsetDays: 2 },
    { title: 'Weekly plan: assign weak topics to specific days', offsetDays: 3, priority: 'High' },
    { title: 'Week 1: cover weakest topics, summarise each on one page', offsetDays: 7 },
    { title: 'Week 2: practise questions by topic, log mistakes', offsetDays: 14 },
    { title: 'Week 3: timed past paper, mark honestly, fix top 3 errors', offsetDays: 21, priority: 'High' },
    { title: 'Week 4: second timed paper + light revision of summaries', offsetDays: 27 },
    { title: 'Night before: pack, sleep early, no new material', offsetDays: 28 } ] },
  { id: 'learn-skill', title: 'Learn a new skill in 30 days', area: 'Creative', blurb: 'Define "good enough", practise daily, build a small proof.', why: 'A concrete finish line keeps learning from drifting.', actions: [
    { title: 'Write what “good enough in 30 days” looks like', offsetDays: 1, priority: 'High' },
    { title: 'Pick one primary resource and ignore the rest', offsetDays: 2 },
    { title: 'Schedule a fixed daily 25-minute practice slot', offsetDays: 2 },
    { title: 'Week 1 checkpoint: basics done, note what is confusing', offsetDays: 7 },
    { title: 'Build a tiny project using the skill', offsetDays: 21, priority: 'High' },
    { title: 'Show it to someone and collect one piece of feedback', offsetDays: 28 },
    { title: 'Decide: stop, maintain, or go deeper', offsetDays: 30 } ] },
  { id: 'fitness-reset', title: 'Fitness reset (6 weeks)', area: 'Health', blurb: 'Small, repeatable habits with weekly check-ins.', why: 'Consistency matters more than intensity at the start.', actions: [
    { title: 'Note baseline: energy, sleep, a simple walk/run time', offsetDays: 1 },
    { title: 'Choose 3 weekly sessions and put them in the calendar', offsetDays: 2, priority: 'High' },
    { title: 'Prepare a simple routine or find a beginner plan', offsetDays: 3 },
    { title: 'Week 2 check-in: adjust difficulty, not frequency', offsetDays: 14 },
    { title: 'Week 4 check-in: re-measure baseline', offsetDays: 28 },
    { title: 'Week 6: review what worked, set next block', offsetDays: 42 } ] },
  { id: 'side-project', title: 'Ship a side project', area: 'Work', blurb: 'Scope small, build the core, release, reflect.', why: 'Shipping something small teaches more than planning something large.', actions: [
    { title: 'One-sentence description and who it is for', offsetDays: 1, priority: 'High' },
    { title: 'List must-haves vs nice-to-haves; cut half', offsetDays: 2 },
    { title: 'Build the smallest version that works end-to-end', offsetDays: 14, priority: 'High' },
    { title: 'Test with one real person', offsetDays: 18 },
    { title: 'Fix the top three issues', offsetDays: 24 },
    { title: 'Release / share it', offsetDays: 28, priority: 'High' },
    { title: 'Write 5 lessons learned', offsetDays: 30 } ] },
  { id: 'home-reset', title: 'Home declutter & reset', area: 'Home', blurb: 'One zone at a time, with a donate/keep/recycle flow.', why: 'Small zones finish; whole-house plans stall.', actions: [
    { title: 'Set up three boxes: keep, donate, recycle/bin', offsetDays: 0 },
    { title: 'Zone 1: desk and drawers', offsetDays: 2 },
    { title: 'Zone 2: wardrobe', offsetDays: 5 },
    { title: 'Zone 3: kitchen/shelves', offsetDays: 8 },
    { title: 'Drop off donations', offsetDays: 10, priority: 'High' },
    { title: 'Give every remaining item a home', offsetDays: 12 } ] },
  { id: 'trip-plan', title: 'Plan a trip', area: 'Personal', blurb: 'Dates, budget, bookings, packing, documents.', why: 'Booking order matters; do the expensive, inflexible parts first.', actions: [
    { title: 'Agree dates, travellers and a total budget', offsetDays: 1, priority: 'High' },
    { title: 'Check passport/ID/visa requirements', offsetDays: 2, priority: 'High' },
    { title: 'Book transport', offsetDays: 7 },
    { title: 'Book accommodation', offsetDays: 9 },
    { title: 'Draft a loose day-by-day itinerary', offsetDays: 14 },
    { title: 'Make a packing list and pack', offsetDays: 20 },
    { title: 'Save offline copies of tickets and maps', offsetDays: 21 } ] },
  { id: 'job-hunt', title: 'Job / internship application', area: 'Work', blurb: 'Targets, materials, outreach, follow-ups.', why: 'A tracked pipeline keeps follow-ups from slipping.', actions: [
    { title: 'Define 3 target roles and 10 target organisations', offsetDays: 2, priority: 'High' },
    { title: 'Update CV and one master cover-letter draft', offsetDays: 5, priority: 'High' },
    { title: 'Prepare 5 interview stories (situation, action, result)', offsetDays: 8 },
    { title: 'Send first 5 tailored applications', offsetDays: 10 },
    { title: 'Follow up on week-one applications', offsetDays: 17 },
    { title: 'Review responses and adjust approach', offsetDays: 24 } ] },
  { id: 'content-series', title: 'Create a content series', area: 'Creative', blurb: 'Theme, batch-create, publish on a rhythm.', why: 'Batching removes the daily “what do I make?” decision.', actions: [
    { title: 'Choose theme, audience and format', offsetDays: 1, priority: 'High' },
    { title: 'Brainstorm 15 ideas; pick the best 6', offsetDays: 3 },
    { title: 'Draft/make episodes 1–3', offsetDays: 10 },
    { title: 'Draft/make episodes 4–6', offsetDays: 17 },
    { title: 'Publish on a fixed weekday', offsetDays: 21, priority: 'High' },
    { title: 'Review what people responded to', offsetDays: 35 } ] },
  { id: 'coding-portfolio', title: 'Build a coding mini-portfolio', area: 'Work', blurb: 'Three clean projects with READMEs, tests and demos.', why: 'Small finished projects demonstrate skill far better than unfinished ideas.', actions: [
    { title: 'Pick three problem ideas (calculator, planner or quiz tool)', offsetDays: 1, priority: 'High' },
    { title: 'Project 1: write core logic and test edge cases', offsetDays: 6, priority: 'High' },
    { title: 'Project 2: focus on clean data modelling and file/storage saving', offsetDays: 13 },
    { title: 'Project 3: build an interactive mini-app and polish the UI', offsetDays: 21, priority: 'High' },
    { title: 'Write clear README instructions and screenshots for all three', offsetDays: 26 },
    { title: 'Ask one peer or teacher to test and give feedback', offsetDays: 30 } ] },
  { id: 'urdu-english-polish', title: 'Language & writing polish (3 weeks)', area: 'Study', blurb: 'Précis, essays, Urdu tashreeh and timed writing checks.', why: 'Structured written practice lifts marks across compulsory papers.', actions: [
    { title: 'List compulsory essay, letter, précis and Urdu tashreeh formats', offsetDays: 1, priority: 'High' },
    { title: 'Write two formal letters/applications using Writing Lab checklists', offsetDays: 4 },
    { title: 'Practise two unseen précis passages at one-third length', offsetDays: 8, priority: 'High' },
    { title: 'Write two timed Urdu poetry/prose explanations and check spelling', offsetDays: 13 },
    { title: 'Review common grammar and punctuation errors in your drafts', offsetDays: 18 },
    { title: 'Complete one timed full-length language writing section', offsetDays: 21, priority: 'High' } ] },
];
