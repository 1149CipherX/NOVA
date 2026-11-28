/**
 * Official FBISE HSSC-II source catalogue.
 * Links point to FBISE-hosted model-paper PDFs or official index pages.
 * Model papers are reference formats, not guaranteed reproductions of the 2027 exam.
 */
export type OfficialPaperSource = {
  id: string;
  subject: string;
  title: string;
  kind: 'Model paper + assessment framework' | 'Official archive / subject index';
  year: string;
  scheme: string;
  url: string;
  note: string;
};

const ROOT = 'https://www.fbise.edu.pk';
const MODEL = `${ROOT}/ModelPaper/2025/Assessment%20Frameworks/HSSC-II/`;
export const OFFICIAL_PAPER_SOURCES: OfficialPaperSource[] = [
  {
    id: 'cs', subject: 'Computer Science', title: 'Grade XII assessment framework & model paper',
    kind: 'Model paper + assessment framework', year: '2025 document', scheme: 'Curriculum 2022–23 · Scheme of Studies 2009',
    url: `${MODEL}Final%20Assessment%20Framework%20%2B%20Model%20Question%20Paper%20Computer%20Science%20HSSC-II.pdf`,
    note: 'Includes learning outcomes, assessment format, model questions and alignment information.'
  },
  {
    id: 'physics', subject: 'Physics', title: 'Grade XII assessment framework & model paper',
    kind: 'Model paper + assessment framework', year: '2025 document', scheme: 'Curriculum 2022–23',
    url: `${MODEL}Final%20Assessment%20Framework%20%2B%20Model%20Question%20Paper%20Physics%20HSSC-II.pdf`,
    note: 'Includes content domains, SLO alignment and model-paper structure.'
  },
  {
    id: 'math', subject: 'Mathematics', title: 'Grade XII assessment framework & model paper',
    kind: 'Model paper + assessment framework', year: '2025 document', scheme: 'Curriculum 2022–23',
    url: `${MODEL}Final%20Assessment%20Framework%20%2B%20Model%20Question%20Paper%20Mathematics%20HSSC-II.pdf`,
    note: 'Includes objective-part alignment and learning-outcome mapping.'
  },
  {
    id: 'english', subject: 'English', title: 'Grade XII model question paper',
    kind: 'Model paper + assessment framework', year: '2025 document', scheme: 'Curriculum 2022–23',
    url: `${MODEL}Final%20Assessment%20Framework%20%2B%20Model%20Question%20Paper%20English%20HSSC-II.pdf`,
    note: 'Official model-paper reference; check the current subject notice for any revised instructions.'
  },
  {
    id: 'urdu', subject: 'Urdu', title: 'HSSC-II syllabus and model-paper index',
    kind: 'Official archive / subject index', year: 'Live FBISE index', scheme: 'Check subject-specific document',
    url: `${ROOT}/syllabusHSSC-II.php`,
    note: 'Open the Urdu section and select the applicable syllabus or model-paper entry.'
  },
  {
    id: 'pakstudies', subject: 'Pakistan Studies', title: 'HSSC-II syllabus and model-paper index',
    kind: 'Official archive / subject index', year: 'Live FBISE index', scheme: 'Check subject-specific document',
    url: `${ROOT}/syllabusHSSC-II.php`,
    note: 'Open Pakistan Studies and confirm the curriculum / scheme shown on the document.'
  },
  {
    id: 'tarjuma', subject: 'Tarjuma Quran Majeed', title: 'HSSC-II syllabus and model-paper index',
    kind: 'Official archive / subject index', year: 'Live FBISE index', scheme: 'Inclusive Scheme of Studies 2024 where applicable',
    url: `${ROOT}/syllabusHSSC-II.php`,
    note: 'Confirm the applicable inclusive-scheme document and subject instructions.'
  }
];

export const OFFICIAL_PAST_PAPER_ARCHIVE = `${ROOT}/AllOldPapersHSSC2.php`;
export const OFFICIAL_MODEL_PAPER_HUB = `${ROOT}/curriculum_model_paper.php`;
