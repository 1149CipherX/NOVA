// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · WRITING LAB — formats, phrases and fill-in drafts for HSSC-II English.
// All samples are original. Follow your teacher’s and the board’s preferred layout
// where it differs. HOW TO ADD: append to TEMPLATES (give `fields` + `draft` for a
// fill-in generator, or leave them out for a guide-only entry).
// ═════════════════════════════════════════════════════════════════════════════
import { X_WRITING } from '../expansions/expansion';
export interface WField { k: string; label: string; ph: string }
export interface WTemplate {
  id: string; name: string; kind: 'Letter' | 'Essay' | 'Story' | 'Report' | 'Other'; purpose: string;
  steps: string[]; phrases: string[]; checklist: string[]; mistakes: string[];
  fields?: WField[]; draft?: (v: Record<string, string>) => string;
}
const v = (x: Record<string, string>, k: string, d: string) => (x[k]?.trim() ? x[k].trim() : d);

export const TEMPLATES: WTemplate[] = [
  {
    id: 'leave', name: 'Application for leave', kind: 'Letter', purpose: 'A short formal request to a principal or teacher.',
    steps: ['Write the date (top right/left as your teacher prefers).', 'Address: To, The Principal, School/College name, City.', 'Subject line: “Application for leave of … days”.', 'Salutation: Respected Sir/Madam,', 'Body: reason → dates → promise to catch up.', 'Close: Yours obediently, name, class, roll number.'],
    phrases: ['I respectfully state that…', 'I shall be grateful if you grant me leave for…', 'I will complete the missed work on return.', 'Thanking you in anticipation.'],
    checklist: ['Correct date and addressee', 'Specific number of days', 'Polite, short reason', 'Your name, class and roll number'],
    mistakes: ['Over-explaining the reason', 'Forgetting the subject line', 'Informal words (“hi”, “thanks a lot”)'],
    fields: [{ k: 'school', label: 'School/College', ph: 'Federal Government College' }, { k: 'days', label: 'Number of days', ph: '3' }, { k: 'reason', label: 'Reason', ph: 'I am suffering from fever' }, { k: 'from', label: 'From date', ph: '12 March' }, { k: 'name', label: 'Your name', ph: 'Ali Raza' }, { k: 'cls', label: 'Class & roll no.', ph: 'XII-ICS, Roll 24' }],
    draft: x => `Date: ____________\n\nTo,\nThe Principal,\n${v(x, 'school', '[School/College]')}.\n\nSubject: Application for leave of ${v(x, 'days', '[days]')} day(s)\n\nRespected Sir/Madam,\n\nI respectfully state that ${v(x, 'reason', '[reason]')}. Therefore, I am unable to attend classes from ${v(x, 'from', '[date]')} for ${v(x, 'days', '[days]')} day(s). I shall complete all missed work on my return.\n\nI shall be grateful if you grant me leave for this period.\n\nYours obediently,\n${v(x, 'name', '[Your name]')}\n${v(x, 'cls', '[Class & roll no.]')}`
  },
  {
    id: 'principal', name: 'Letter to the principal', kind: 'Letter', purpose: 'Request something for students (lab, library, event).',
    steps: ['Address and date.', 'Subject: state the request in one line.', 'Intro: who you are and why you write.', 'Body: reason with two benefits.', 'Closing request and thanks.'],
    phrases: ['I am writing on behalf of the students of…', 'It would greatly benefit…', 'We assure you of our full cooperation.', 'Awaiting a favourable reply.'],
    checklist: ['Clear request', 'Two reasons or benefits', 'Formal tone', 'Polite closing'],
    mistakes: ['Demanding instead of requesting', 'Long background story'],
    fields: [{ k: 'school', label: 'School/College', ph: 'Government Islamia College' }, { k: 'req', label: 'Request', ph: 'arrange a science exhibition' }, { k: 'why1', label: 'Reason 1', ph: 'it will improve practical understanding' }, { k: 'why2', label: 'Reason 2', ph: 'it will build confidence and teamwork' }, { k: 'name', label: 'Your name & class', ph: 'Sara Khan, XII-ICS' }],
    draft: x => `Date: ____________\n\nTo,\nThe Principal,\n${v(x, 'school', '[School/College]')}.\n\nSubject: Request to ${v(x, 'req', '[request]')}\n\nRespected Sir/Madam,\n\nI am writing on behalf of the students of our class to request that you kindly ${v(x, 'req', '[request]')}. We believe this is valuable because ${v(x, 'why1', '[reason 1]')}, and ${v(x, 'why2', '[reason 2]')}.\n\nWe assure you of our full cooperation and discipline. We shall be grateful for your kind consideration.\n\nYours obediently,\n${v(x, 'name', '[Your name & class]')}`
  },
  {
    id: 'editor', name: 'Letter to the editor', kind: 'Letter', purpose: 'Raise a public issue politely and suggest a solution.',
    steps: ['Your address and date.', 'To, The Editor, newspaper name.', 'Subject: the issue in a phrase.', 'Salutation: Dear Sir,', 'Para 1: issue; Para 2: effects; Para 3: solution/appeal.', 'Close: Yours truly, name.'],
    phrases: ['Through the columns of your esteemed newspaper…', 'I wish to draw the attention of the authorities to…', 'I appeal to the concerned department to…'],
    checklist: ['One issue only', 'Facts, not insults', 'A practical solution'],
    mistakes: ['Blaming individuals', 'Too many problems in one letter'],
    fields: [{ k: 'paper', label: 'Newspaper', ph: 'Daily Dawn' }, { k: 'issue', label: 'Issue', ph: 'the growing piles of garbage in our street' }, { k: 'effect', label: 'Effects', ph: 'they cause disease and bad smell' }, { k: 'fix', label: 'Solution', ph: 'regular collection and public awareness' }, { k: 'name', label: 'Your name & city', ph: 'Hamza Ahmed, Lahore' }],
    draft: x => `Date: ____________\n\nThe Editor,\n${v(x, 'paper', '[Newspaper]')}.\n\nSubject: ${v(x, 'issue', '[issue]')}\n\nDear Sir,\n\nThrough the columns of your esteemed newspaper, I wish to draw the attention of the authorities to ${v(x, 'issue', '[issue]')}.\n\nThis problem is serious because ${v(x, 'effect', '[effects]')}. Residents suffer every day, and the matter should not be ignored.\n\nI therefore appeal to the concerned department to take action, especially through ${v(x, 'fix', '[solution]')}.\n\nYours truly,\n${v(x, 'name', '[Your name & city]')}`
  },
  {
    id: 'email', name: 'Formal email', kind: 'Letter', purpose: 'A professional email for a teacher, university or employer.',
    steps: ['Clear subject line.', 'Greeting: Dear Mr/Ms/Dr + surname.', 'First line: who you are and why you write.', 'Details: bullets for dates or documents.', 'Polite close and signature with contact details.'],
    phrases: ['I am writing to enquire about…', 'Please find attached…', 'I would appreciate it if you could…', 'Kind regards,'],
    checklist: ['Subject line specific', 'Attachments mentioned and attached', 'Proofread names and dates'],
    mistakes: ['Text-speak', 'Vague subject like “Hello”'],
    fields: [{ k: 'to', label: 'Recipient', ph: 'Admissions Office' }, { k: 'subj', label: 'Subject', ph: 'Enquiry about BS Computer Science admission' }, { k: 'ask', label: 'What you need', ph: 'the eligibility criteria and deadline' }, { k: 'name', label: 'Your name & contact', ph: 'Ayesha Malik, 03XX-XXXXXXX' }],
    draft: x => `Subject: ${v(x, 'subj', '[subject]')}\n\nDear ${v(x, 'to', '[Recipient]')},\n\nI am writing to enquire about ${v(x, 'ask', '[what you need]')}. I am a final-year student and would appreciate your guidance.\n\nPlease let me know if any further documents are required.\n\nThank you for your time.\n\nKind regards,\n${v(x, 'name', '[Your name & contact]')}`
  },
  {
    id: 'essay', name: 'Essay', kind: 'Essay', purpose: 'Argue or explain a topic in 300–500 words.',
    steps: ['Outline first: 4–6 bullet points.', 'Introduction: hook + background + thesis (one sentence).', 'Body paragraphs: one idea each — topic sentence, evidence, explanation.', 'Counter-view (optional): acknowledge and answer it.', 'Conclusion: restate thesis, summarise, end with a thought.'],
    phrases: ['In today’s world…', 'One of the main reasons is…', 'For instance…', 'On the other hand…', 'In conclusion…'],
    checklist: ['Clear thesis', 'Each paragraph one idea', 'Examples included', 'Transitions used', 'Proofread for spelling'],
    mistakes: ['Starting with “Nowadays everybody knows…”', 'Repeating points', 'No conclusion']
  },
  {
    id: 'story', name: 'Story from an outline', kind: 'Story', purpose: 'Develop a short outline or moral into a complete story.',
    steps: ['Read the outline; decide the moral/theme.', 'Opening: set character and place.', 'Problem: introduce the conflict.', 'Events: 2–3 steps that raise tension.', 'Resolution and the moral.'],
    phrases: ['Once upon a time, in a small village…', 'Suddenly…', 'To his surprise…', 'From that day on…'],
    checklist: ['Follows the given outline', 'Past tense throughout', 'Dialogue punctuated correctly', 'Moral shown, not just stated'],
    mistakes: ['Changing tenses', 'Skipping the middle of the plot']
  },
  {
    id: 'report', name: 'Report', kind: 'Report', purpose: 'Present findings and recommendations formally.',
    steps: ['Title and date.', 'Introduction: purpose and method.', 'Findings: headings or bullets with facts.', 'Conclusion.', 'Recommendations.'],
    phrases: ['The purpose of this report is…', 'It was found that…', 'Based on the findings, it is recommended that…'],
    checklist: ['Headings used', 'Impersonal language', 'Facts and figures', 'Recommendations are practical'],
    mistakes: ['Personal opinions without evidence', 'Missing recommendations']
  },
  {
    id: 'dialogue', name: 'Dialogue', kind: 'Other', purpose: 'Write a natural conversation between two people.',
    steps: ['Decide speakers and setting.', 'Start with a greeting or question.', 'Alternate lines; one idea per turn.', 'Use contractions and short sentences.', 'End naturally.'],
    phrases: ['Excuse me, could you…?', 'That sounds great!', 'I couldn’t agree more.'],
    checklist: ['Speaker names marked', 'Natural tone', 'Clear purpose'],
    mistakes: ['Long speeches', 'Formal language in casual chat']
  },
  {
    id: 'precis', name: 'Précis / summary', kind: 'Other', purpose: 'Reduce a passage to about one-third of its length.',
    steps: ['Read twice and underline key ideas.', 'Note the main idea of each paragraph.', 'Write in your own words, in the third person.', 'Check length and flow.', 'Give a title.'],
    phrases: ['The writer states that…', 'He emphasises…'],
    checklist: ['About one-third length', 'No examples or quotes', 'Same order of ideas'],
    mistakes: ['Copying sentences', 'Adding your own opinion']
  },
  {
    id: 'notice', name: 'Notice', kind: 'Other', purpose: 'A short public announcement.',
    steps: ['Heading: NOTICE.', 'Name of institution and date.', 'Title of the event.', 'Time, date, venue.', 'Who may attend; contact and signature.'],
    phrases: ['All students are informed that…', 'Interested students may contact…'],
    checklist: ['Within about 50 words', 'Date, time and venue', 'Signature and designation'],
    mistakes: ['Missing venue', 'Too long']
  },
  {
    id: 'assembly-speech', name: 'College assembly speech', kind: 'Other', purpose: 'Deliver a structured 3-minute persuasive or informative speech.',
    steps: ['Greeting: Respected Principal, teachers, and dear fellows,', 'Hook: a short question, fact, or brief observation.', 'Core message: two or three clear points with everyday examples.', 'Call to action and polite closing: Thank you.'],
    phrases: ['Honourable Principal, respected teachers, and dear fellows…', 'Allow me to share three brief points…', 'Let us begin today by…', 'Thank you for your attention.'],
    checklist: ['Respectful opening', 'Two or three focused points', 'Clear spoken rhythm', 'Memorable closing line'],
    mistakes: ['Memorising long difficult sentences you stumble over', 'Drifting away from the topic'],
    fields: [{ k: 'topic', label: 'Speech topic', ph: 'the value of disciplined study habits' }, { k: 'point1', label: 'Key point 1', ph: 'daily consistency beats last-night cramming' }, { k: 'point2', label: 'Key point 2', ph: 'protecting focus builds confidence' }, { k: 'action', label: 'Call to action', ph: 'dedicate twenty focused minutes every evening' }],
    draft: x => `Assalam-o-Alaikum. Respected Principal, worthy teachers, and my dear fellows,\n\nToday I wish to speak briefly on ${v(x, 'topic', '[topic]')}.\n\nFirst, ${v(x, 'point1', '[first key point]')}. Second, ${v(x, 'point2', '[second key point]')}.\n\nIn short, real progress comes from small daily steps. Let us commit today to ${v(x, 'action', '[call to action]')}.\n\nThank you very much.`
  },
  {
    id: 'book-review', name: 'Book or article review', kind: 'Essay', purpose: 'Summarise a text briefly and evaluate its strengths and lessons.',
    steps: ['State the title, author and main subject in paragraph one.', 'Summarise the central ideas without retelling every chapter.', 'Evaluate clarity, evidence and style with specific examples.', 'Conclude by stating who would benefit from reading it.'],
    phrases: ['Written by…, this work explores…', 'One notable strength is…', 'Readers looking for… will find this helpful because…'],
    checklist: ['Title and author named accurately', 'Balance of summary and evaluation', 'Objective, respectful tone'],
    mistakes: ['Spoiling the whole plot without analysis', 'Writing only “I liked it” without reasons']
  },
  {
    id: 'certificate-app', name: 'Application for character / bonafide certificate', kind: 'Letter', purpose: 'Request an official college document for university admission or scholarship.',
    steps: ['Address the Principal with your class, roll number and session.', 'State clearly which certificate is required and why (e.g. scholarship/admission).', 'Mention attached copies of CNIC/B-Form or fee clearance if required.', 'Close politely with your full particulars.'],
    phrases: ['I am a bona fide student of Class…', 'I require a character/bonafide certificate for…', 'I shall be deeply grateful for early issuance.'],
    checklist: ['Exact document name', 'Session and roll number', 'Purpose clearly stated'],
    mistakes: ['Omitting session years or roll number', 'Forgetting contact details'],
    fields: [{ k: 'school', label: 'College', ph: 'Federal Government College' }, { k: 'cert', label: 'Certificate needed', ph: 'Character and Bonafide Certificate' }, { k: 'purpose', label: 'Purpose', ph: 'my NUST scholarship application' }, { k: 'name', label: 'Full name & roll no.', ph: 'Bilal Tariq, XII-ICS, Roll 18' }],
    draft: x => `Date: ____________\n\nTo,\nThe Principal,\n${v(x, 'school', '[College name]')}.\n\nSubject: Request for issuance of ${v(x, 'cert', '[certificate]')}\n\nRespected Sir/Madam,\n\nI respectfully state that I am a regular student of ${v(x, 'name', '[name, class & roll no.]')}. I urgently need a ${v(x, 'cert', '[certificate]')} for ${v(x, 'purpose', '[purpose]')}.\n\nI have cleared all college dues and attach a copy of my college ID card. Kindly issue the certificate at your earliest convenience.\n\nYours obediently,\n${v(x, 'name', '[name, class & roll no.]')}`
  },
];

export const LINKING_WORDS: { group: string; words: string[] }[] = [
  { group: 'Adding', words: ['furthermore', 'moreover', 'in addition', 'also', 'besides', 'equally important', 'not only… but also'] },
  { group: 'Contrast', words: ['however', 'nevertheless', 'on the other hand', 'whereas', 'although', 'conversely', 'despite this'] },
  { group: 'Cause / effect', words: ['because', 'therefore', 'as a result', 'consequently', 'hence', 'thus', 'accordingly'] },
  { group: 'Example', words: ['for instance', 'for example', 'such as', 'namely', 'to illustrate', 'specifically'] },
  { group: 'Sequence', words: ['firstly', 'next', 'then', 'finally', 'meanwhile', 'subsequently', 'initially'] },
  { group: 'Concluding', words: ['in conclusion', 'to sum up', 'overall', 'in short', 'ultimately', 'to summarise'] },
];
TEMPLATES.push(...X_WRITING.filter(x => !TEMPLATES.some(y => y.id === x.id)));

import { X3_WRITING } from '../expansions/contentPack3';
TEMPLATES.push(...X3_WRITING.filter(x => !TEMPLATES.some(y => y.id === x.id)));

import { X6_WRITING_TEMPLATES } from '../expansions/expansionAllSections';
import { X7_WRITING_TEMPLATES } from '../expansions/expansionAllSections2';
import { X8_WRITING_TEMPLATES } from '../expansions/expansionAllSections3';
import { X9_WRITING_TEMPLATES } from '../expansions/expansionAllSections4';
import { X10_WRITING_TEMPLATES } from '../expansions/expansionAllSections5';
import { X11_WRITING_TEMPLATES } from '../expansions/expansionAllSections6';
import { X12_WRITING_TEMPLATES } from '../expansions/expansionAllSections7';
import { X13_WRITING_TEMPLATES } from '../expansions/expansionAllSections8';
import { X14_WRITING_TEMPLATES } from '../expansions/expansionAllSections9';
TEMPLATES.push(...[...X6_WRITING_TEMPLATES, ...X7_WRITING_TEMPLATES, ...X8_WRITING_TEMPLATES, ...X9_WRITING_TEMPLATES, ...X10_WRITING_TEMPLATES, ...X11_WRITING_TEMPLATES, ...X12_WRITING_TEMPLATES, ...X13_WRITING_TEMPLATES, ...X14_WRITING_TEMPLATES].filter(x => !TEMPLATES.some(y => y.id === x.id)));
