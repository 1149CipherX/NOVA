// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · CAREER EXPLORER — general guidance for ICS students. No salary claims.
// Admission rules, tests and eligibility differ by university and year, so always
// confirm on the university’s own official site. Tags drive the interest matcher.
// HOW TO ADD: append to CAREERS; tags must be from TAGS.
// ═════════════════════════════════════════════════════════════════════════════
import { X_CAREERS } from '../expansions/expansion';
import { X2_CAREERS } from '../expansions/expansion2';
export const TAGS = ['build', 'data', 'secure', 'hardware', 'design', 'people', 'business', 'research'] as const;
export type Tag = typeof TAGS[number];
export const TAG_LABEL: Record<Tag, string> = { build: 'Building software', data: 'Data & AI', secure: 'Security', hardware: 'Hardware & devices', design: 'Design & creativity', people: 'Working with people', business: 'Business & startups', research: 'Research & theory' };
export interface Career { id: string; title: string; tags: Tag[]; what: string; skills: string[]; path: string[]; prepNow: string[]; tests: string[] }

export const CAREERS: Career[] = [
  {
    id: 'swe', title: 'Software Engineer', tags: ['build', 'design'], what: 'Designs, writes, tests and maintains software for apps, websites and systems.',
    skills: ['Programming (Python/JS/Java/C++)', 'Data structures & algorithms', 'Version control (Git)', 'Teamwork and communication'],
    path: ['BS Computer Science / Software Engineering (4 yrs)', 'Build 2–3 projects and an online portfolio', 'Internship', 'Entry-level developer role; specialise later (web, mobile, backend)'],
    prepNow: ['Practise Python daily', 'Build a small app from NOVA’s CS ideas', 'Learn Git basics', 'Try problems on VisuAlgo or Exercism'], tests: ['University entry test (e.g. NET, FAST test, ECAT where relevant)']
  },
  {
    id: 'ds', title: 'Data Scientist / ML Engineer', tags: ['data', 'research', 'build'], what: 'Finds patterns in data and builds models that predict or recommend.',
    skills: ['Python & statistics', 'Probability and linear algebra', 'Data cleaning & visualisation', 'Communicating findings'],
    path: ['BS Data Science / CS / Statistics', 'Kaggle practice and projects', 'Internship or research assistant', 'Junior data role; optional MS'],
    prepNow: ['Strengthen Maths (calculus, probability)', 'Learn spreadsheets and Python basics', 'Analyse a small data set from your school'], tests: ['University entry tests; check each programme’s criteria']
  },
  {
    id: 'cyber', title: 'Cybersecurity Analyst', tags: ['secure', 'build', 'research'], what: 'Protects systems and data by finding weaknesses and defending against attacks.',
    skills: ['Networking basics', 'Operating systems & Linux', 'Security principles & ethics', 'Careful, curious mindset'],
    path: ['BS Cyber Security / CS', 'Legal practice labs (e.g. guided training sites)', 'Internship or SOC trainee', 'Analyst → specialist (pentest, forensics)'],
    prepNow: ['Learn how passwords, 2FA and phishing work', 'Use NOVA’s Cyber Hub', 'Practise only on legal training platforms'], tests: ['University entry tests; certifications later']
  },
  {
    id: 'ee', title: 'Electrical / Electronics Engineer', tags: ['hardware', 'research', 'build'], what: 'Designs circuits, power systems, communications and embedded devices.',
    skills: ['Strong Physics and Maths', 'Circuit analysis', 'Programming for embedded systems', 'Problem solving'],
    path: ['BSc Engineering (4 yrs) at a PEC-accredited programme', 'Lab and project work', 'Internship in industry', 'Engineer registration where required'],
    prepNow: ['Master AC circuits and capacitors in Physics', 'Try Arduino or simulators', 'Check that your ICS background meets the university’s eligibility'], tests: ['ECAT / NET / university-specific tests (confirm eligibility for ICS)']
  },
  {
    id: 'ai-robotics', title: 'Robotics / Mechatronics Engineer', tags: ['hardware', 'build', 'data'], what: 'Combines mechanics, electronics and software to build robots and automated systems.',
    skills: ['Programming', 'Electronics', 'Control systems', 'Teamwork'],
    path: ['BS Mechatronics / Robotics / EE', 'Competitions and club projects', 'Internship', 'Engineer in automation or R&D'],
    prepNow: ['Learn Python and basic electronics', 'Join school science clubs', 'Study mechanics in Physics'], tests: ['University entry tests; confirm eligibility']
  },
  {
    id: 'aero', title: 'Aerospace / Avionics Engineer', tags: ['hardware', 'research'], what: 'Works on aircraft, satellites and their electronics and control systems.',
    skills: ['Physics (mechanics, waves)', 'Maths (calculus, differential equations)', 'Programming', 'Attention to detail'],
    path: ['BS Aerospace / Avionics / Space Science', 'Lab and research projects', 'Internship with aerospace organisations', 'Engineer or researcher'],
    prepNow: ['Excel at Physics and Maths', 'Explore NASA and SUPARCO resources', 'Check each institute’s eligibility'], tests: ['Institute-specific tests']
  },
  {
    id: 'it', title: 'IT / Network Administrator', tags: ['secure', 'hardware', 'people'], what: 'Keeps an organisation’s computers, networks and services working smoothly.',
    skills: ['Networking', 'Operating systems', 'Troubleshooting', 'Customer communication'],
    path: ['BS IT / CS or diploma plus certifications', 'Help-desk or intern role', 'Sysadmin → network or cloud engineer'],
    prepNow: ['Learn how your home network works', 'Practise explaining tech to non-experts'], tests: ['University entry tests; vendor certifications later']
  },
  {
    id: 'ux', title: 'UI/UX or Product Designer', tags: ['design', 'people', 'build'], what: 'Designs easy, attractive interfaces after studying how users behave.',
    skills: ['Visual design', 'User research', 'Prototyping tools', 'Empathy and communication'],
    path: ['BS CS / Design / HCI', 'Portfolio of case studies', 'Internship', 'Junior designer'],
    prepNow: ['Redesign a school app on paper', 'Learn about accessibility', 'Test your design with 3–5 people'], tests: ['Portfolio plus entry test where applicable']
  },
  {
    id: 'game', title: 'Game Developer', tags: ['build', 'design'], what: 'Builds games by combining programming, art and storytelling.',
    skills: ['C#/C++/JavaScript', 'Maths for graphics and physics', 'Game engines (Unity/Godot)', 'Creativity'],
    path: ['BS CS / Game Development', 'Build and publish small games', 'Game jams', 'Junior developer'],
    prepNow: ['Make a simple game in Scratch or JavaScript', 'Learn vectors and basic physics'], tests: ['University entry tests']
  },
  {
    id: 'startup', title: 'Tech Entrepreneur', tags: ['business', 'build', 'people'], what: 'Starts a company to solve a real problem using technology.',
    skills: ['Problem finding', 'Basic coding or a technical partner', 'Selling and communication', 'Resilience'],
    path: ['Any relevant degree; incubators and startup programmes', 'Build an MVP', 'Test with customers', 'Grow, raise funds or bootstrap'],
    prepNow: ['Write down 3 real problems around you', 'Build an MVP idea and ask 5 people', 'Read about the Lean Startup'], tests: ['None required; business degrees (e.g. BBA) have their own tests']
  },
  {
    id: 'freelance', title: 'Freelance Developer / Digital Professional', tags: ['build', 'business', 'design'], what: 'Works independently for clients on websites, apps, design or content.',
    skills: ['A marketable skill', 'Client communication', 'Time and money management', 'Portfolio'],
    path: ['Learn a skill (web dev, design)', 'Build a portfolio', 'Start with small projects', 'Grow reputation and rates'],
    prepNow: ['Pick one skill and practise 30 minutes daily', 'Beware of scams — never pay to get work'], tests: ['None; reputation and portfolio matter']
  },
  {
    id: 'research', title: 'Scientist / Researcher', tags: ['research', 'data'], what: 'Investigates open questions in science, maths or computing and publishes findings.',
    skills: ['Deep subject knowledge', 'Critical thinking', 'Scientific writing', 'Persistence'],
    path: ['BS/BSc in the chosen field', 'Research assistantship', 'MS / PhD', 'Researcher or lecturer'],
    prepNow: ['Read popular science (e.g. books in NOVA’s library)', 'Do a small experiment or analysis', 'Aim for strong grades'], tests: ['University entry; GAT/GRE later for postgraduate study']
  },
  {
    id: 'teacher', title: 'Educator / Lecturer', tags: ['people', 'research'], what: 'Teaches and inspires students, and may create learning materials or research.',
    skills: ['Subject expertise', 'Explaining clearly', 'Patience', 'Curriculum design'],
    path: ['Bachelor’s degree in your subject', 'Teaching qualification (e.g. B.Ed.) where needed', 'School or college teaching', 'MS/PhD for university roles'],
    prepNow: ['Explain a topic to a classmate', 'Try peer tutoring'], tests: ['University entry; teaching-job tests later']
  },
  {
    id: 'actuary', title: 'Statistician / Actuary', tags: ['data', 'business', 'research'], what: 'Uses maths and statistics to measure risk in finance, insurance and policy.',
    skills: ['Probability and statistics', 'Spreadsheets and coding', 'Finance basics', 'Careful reporting'],
    path: ['BS Statistics / Maths / Actuarial Science', 'Professional exams (actuarial)', 'Analyst role'],
    prepNow: ['Excel at Maths', 'Learn basic statistics', 'Understand interest and risk'], tests: ['University entry tests; professional exams later']
  },
  {
    id: 'cloud-devops', title: 'Cloud / DevOps Engineer', tags: ['build', 'secure', 'hardware'], what: 'Automates software deployment, cloud servers, monitoring and reliability.',
    skills: ['Linux & shell scripting', 'Networking & DNS/HTTPS', 'CI/CD pipelines & containers', 'Monitoring and backups'],
    path: ['BS CS / IT / Software Engineering', 'Learn Linux, Git and cloud fundamentals', 'Internship in infrastructure/ops', 'Junior DevOps / Site Reliability role'],
    prepNow: ['Practise terminal commands in NOVA', 'Learn networking basics (subnets, ports, DNS)', 'Understand 3-2-1 backups'], tests: ['University entry tests; confirm programme criteria; vendor labs later']
  },
  {
    id: 'embedded-iot', title: 'Embedded Systems / IoT Engineer', tags: ['hardware', 'build'], what: 'Programs microcontrollers and sensors inside smart devices, vehicles and medical tools.',
    skills: ['C / C++ and Python', 'Digital logic & binary', 'Circuits and microcontrollers', 'Debugging hardware/software interfaces'],
    path: ['BS Computer Engineering / EE / Mechatronics', 'Microcontroller projects (ESP32/Arduino)', 'Hardware-software internship', 'Embedded firmware engineer'],
    prepNow: ['Master binary, logic gates and electricity chapters', 'Build a small sensor project', 'Practise C++/Python basics'], tests: ['ECAT / NET / university entry tests — confirm ICS eligibility per institute']
  },
  {
    id: 'dba', title: 'Database Administrator / Data Engineer', tags: ['data', 'secure', 'build'], what: 'Designs, secures, optimises and backs up relational and analytical data systems.',
    skills: ['SQL & relational normalisation', 'Indexing and query tuning', 'Backup, recovery and access control', 'Data pipelines'],
    path: ['BS CS / Data Science / IT', 'Build multi-table database projects', 'Junior database/BI role', 'Database administrator or data engineer'],
    prepNow: ['Practise SQL in NOVA’s Study Hub', 'Master 1NF/2NF/3NF and primary/foreign keys', 'Learn why salted hashes and backups matter'], tests: ['University entry tests; check current programme requirements']
  },
  {
    id: 'qa-automation', title: 'QA / Software Test Engineer', tags: ['build', 'secure'], what: 'Finds defects early by designing test plans, edge cases and automated browser/API checks.',
    skills: ['Boundary and equivalence testing', 'Scripting (Python/JS)', 'Bug reporting and reproduction', 'Attention to detail'],
    path: ['BS CS / SE', 'Practise writing unit and end-to-end tests', 'QA internship', 'QA engineer / SDET'],
    prepNow: ['Practise normal, boundary and invalid test cases in CS', 'Learn to write clear reproduction steps', 'Try small Python assertions'], tests: ['University entry tests; confirm current admission rules']
  },
  {
    id: 'tech-writer', title: 'Technical Writer / Documentation Specialist', tags: ['design', 'people', 'build'], what: 'Turns complex software, engineering or scientific concepts into clear guides and manuals.',
    skills: ['Clear English writing & précis', 'Understanding code and systems', 'Information architecture', 'Diagramming and editing'],
    path: ['BS CS / English / Communications', 'Document open-source or student projects', 'Technical writing internship', 'Technical writer or developer advocate'],
    prepNow: ['Practise concise explanations in Writing Lab', 'Document your own Python exercises clearly', 'Read good technical docs'], tests: ['University entry tests; check programme requirements; portfolio matters']
  },
  {
    id: 'fin-quant', title: 'FinTech / Quantitative Analyst', tags: ['data', 'business', 'build'], what: 'Applies calculus, probability and programming to financial modelling and digital payments.',
    skills: ['Calculus & linear algebra', 'Probability & statistics', 'Python & SQL', 'Risk and financial ethics'],
    path: ['BS CS / Mathematics / Economics & Data', 'Quantitative and coding projects', 'Banking/FinTech internship', 'Junior analyst or FinTech developer'],
    prepNow: ['Strengthen Maths (derivatives, probability)', 'Learn Python data handling', 'Understand digital payment security'], tests: ['University entry tests (NET/SAT/LCAT — confirm exact requirements)']
  },
];

export const MATCH_QUESTIONS: { q: string; opts: { label: string; tags: Tag[] }[] }[] = [
  { q: 'Which activity sounds most fun?', opts: [{ label: 'Building an app that works', tags: ['build'] }, { label: 'Finding patterns in numbers', tags: ['data', 'research'] }, { label: 'Fixing or wiring a device', tags: ['hardware'] }, { label: 'Designing how something looks and feels', tags: ['design'] }] },
  { q: 'You are happiest when you…', opts: [{ label: 'Solve puzzles alone', tags: ['research', 'secure'] }, { label: 'Lead or work with a team', tags: ['people', 'business'] }, { label: 'Create something new', tags: ['build', 'design'] }, { label: 'Learn how things work inside', tags: ['hardware', 'research'] }] },
  { q: 'Pick a project:', opts: [{ label: 'Protect a school network', tags: ['secure'] }, { label: 'Predict exam trends from data', tags: ['data'] }, { label: 'Launch a small online business', tags: ['business'] }, { label: 'Build a line-following robot', tags: ['hardware', 'build'] }] },
  { q: 'Which subject do you enjoy most?', opts: [{ label: 'Mathematics', tags: ['data', 'research'] }, { label: 'Physics', tags: ['hardware', 'research'] }, { label: 'Computer Science', tags: ['build', 'secure'] }, { label: 'English / communication', tags: ['people', 'design'] }] },
  { q: 'Your ideal workday involves…', opts: [{ label: 'Writing and testing code', tags: ['build'] }, { label: 'Analysing and explaining results', tags: ['data', 'people'] }, { label: 'Talking to customers', tags: ['business', 'people'] }, { label: 'Experimenting in a lab', tags: ['research', 'hardware'] }] },
];
CAREERS.push(...X_CAREERS.filter(x => !CAREERS.some(y => y.id === x.id || y.title.toLowerCase() === x.title.toLowerCase())));
CAREERS.push(...X2_CAREERS.filter(x => !CAREERS.some(y => y.id === x.id || y.title.toLowerCase() === x.title.toLowerCase())));

import { X3_CAREERS } from '../expansions/contentPack3';
CAREERS.push(...X3_CAREERS.filter(x => !CAREERS.some(y => y.id === x.id || y.title.toLowerCase() === x.title.toLowerCase())));

import { X6_CAREERS } from '../expansions/expansionAllSections';
import { X7_CAREERS } from '../expansions/expansionAllSections2';
import { X8_CAREERS } from '../expansions/expansionAllSections3';
import { X9_CAREERS } from '../expansions/expansionAllSections4';
import { X10_CAREERS } from '../expansions/expansionAllSections5';
import { X11_CAREERS } from '../expansions/expansionAllSections6';
import { X12_CAREERS } from '../expansions/expansionAllSections7';
import { X13_CAREERS } from '../expansions/expansionAllSections8';
import { X14_CAREERS } from '../expansions/expansionAllSections9';
import { X15_CAREERS } from '../expansions/expansionAllSections10';
import { X16_CAREERS } from '../expansions/expansionV1151RichData';
import { X18_CAREERS } from '../expansions/expansionV1153RichData';
import { X19_CAREERS } from '../expansions/expansionV1154Nexus';
for (const x of [...X6_CAREERS, ...X7_CAREERS, ...X8_CAREERS, ...X9_CAREERS, ...X10_CAREERS, ...X11_CAREERS, ...X12_CAREERS, ...X13_CAREERS, ...X14_CAREERS, ...X15_CAREERS, ...X16_CAREERS, ...X18_CAREERS, ...X19_CAREERS]) {
  if (!CAREERS.some(y => y.id === x.id || y.title.toLowerCase() === x.title.toLowerCase())) CAREERS.push(x);
}
