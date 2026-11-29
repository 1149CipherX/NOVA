import { MODULES } from '@/modules/registry';
import { lsGet, lsSet } from '@/lib/storage';
import { BOOKS } from '@/data/knowledge/books';
import { FORMULAS } from '@/data/subjects/formulas';
import { GLOSSARY } from '@/data/subjects/glossary';
import { EVENTS } from '@/data/knowledge/timeline';
import { CAREERS } from '@/data/knowledge/careers';
import { FACTS, QUOTES } from '@/data/knowledge/dailyInspire';
import { RIDDLES } from '@/data/knowledge/riddles';
import { CYBER, ETHIC_SCENARIOS, LEGAL_MYTHS, PSYCH } from '@/data/knowledge/knowledge';
import { PY_EXERCISES, URDU_DICT } from '@/data/knowledge/toolsData';
import { SUBJECTS } from '@/data/subjects/study';
import { SOLVED_ANSWERS } from '@/data/subjects/solvedAnswers';
import { GK_CAPITALS, GK_ITEMS } from '@/data/knowledge/generalKnowledge';
import { WORLD_PLACES } from '@/data/knowledge/worldMap';
import { WORLD_FLAGS, WORLD_NATURE } from '@/data/knowledge/worldFlags';
import { FORMULA_TECHNIQUES } from '@/data/subjects/formulaLearning';
import { DUAS, HADITH, VERSES } from '@/data/knowledge/faith';
import { VOCAB } from '@/data/subjects/learn';
import { TEMPLATES } from '@/data/knowledge/writing';
import { LEARNING_PATHS } from '@/data/knowledge/learningPaths';
import { SKILL_TRACKS } from '@/data/knowledge/skillsData';
import { LINGUA_LANGUAGES } from '@/data/knowledge/linguaData';

export type SearchKind = 'module' | 'content' | 'note' | 'action';
export interface SearchDocument {
  id: string;
  title: string;
  detail: string;
  body: string;
  kind: SearchKind;
  module: string;
  target?: string;
  _titleLc?: string;
  _detailLc?: string;
  _bodyLc?: string;
}
export interface SearchResult extends SearchDocument { score: number }
export interface SearchAction { id: string; title: string; detail: string; module: string; target?: string }

const RECENT_KEY = 'nova_search_recent';
const MAX_RECENT = 8;

function strings(value: unknown, depth = 0): string[] {
  if (depth > 3 || value == null) return [];
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') return [String(value)];
  if (Array.isArray(value)) return value.slice(0, 80).flatMap(v => strings(v, depth + 1));
  if (typeof value === 'object') return Object.entries(value as Record<string, unknown>)
    .filter(([key]) => !['id', 'url', 'image', 'icon', 'color'].includes(key.toLowerCase()))
    .slice(0, 35).flatMap(([, v]) => strings(v, depth + 1));
  return [];
}
function recordTitle(record: unknown, fallback: string): string {
  if (!record || typeof record !== 'object') return fallback;
  const item = record as Record<string, unknown>;
  for (const key of ['title', 'name', 'n', 'term', 'word', 'w', 'u', 'country', 'q', 'topic', 't', 'myth', 'sit', 'ref', 'question', 'label', 'en']) {
    if (typeof item[key] === 'string' && (item[key] as string).trim()) return (item[key] as string).slice(0, 96);
  }
  return fallback;
}
function withLc(doc: SearchDocument): SearchDocument {
  doc._titleLc = doc.title.toLowerCase();
  doc._detailLc = doc.detail.toLowerCase();
  doc._bodyLc = doc.body.toLowerCase();
  return doc;
}

function addRecords(out: SearchDocument[], module: string, kind: string, records: unknown[], limit = 250) {
  records.slice(0, limit).forEach((record, index) => {
    const title = recordTitle(record, `${kind} ${index + 1}`);
    const body = strings(record).join(' ');
    if (!body.trim()) return;
    out.push(withLc({ id: `${module}:${kind}:${index}`, title, detail: `${kind} · ${module}`, body, kind: 'content', module }));
  });
}

let cachedStaticDocs: SearchDocument[] | null = null;

function getStaticCatalogDocs(): SearchDocument[] {
  if (cachedStaticDocs) return cachedStaticDocs;
  const docs: SearchDocument[] = MODULES.map(m => withLc({
    id: `module:${m.id}`, title: m.name, detail: `${m.group} · ${m.desc}`, body: `${m.name} ${m.group} ${m.desc}`, kind: 'module', module: m.id,
  }));
  addRecords(docs, 'books', 'Book', BOOKS as unknown[], 250);
  addRecords(docs, 'formulas', 'Formula', FORMULAS as unknown[], 500);
  addRecords(docs, 'glossary', 'Definition', GLOSSARY as unknown[], 500);
  addRecords(docs, 'timelines', 'Timeline', EVENTS as unknown[], 300);
  addRecords(docs, 'careers', 'Career', CAREERS as unknown[], 250);
  addRecords(docs, 'inspire', 'Fact', FACTS as unknown[], 300);
  addRecords(docs, 'inspire', 'Quote', QUOTES as unknown[], 300);
  addRecords(docs, 'brainteasers', 'Riddle', RIDDLES as unknown[], 250);
  addRecords(docs, 'cyber', 'Cyber reference', CYBER as unknown[], 250);
  addRecords(docs, 'psych', 'Psychology reference', PSYCH as unknown[], 250);
  addRecords(docs, 'ethics', 'Legal & Ethics', LEGAL_MYTHS as unknown[], 150);
  addRecords(docs, 'ethics', 'Ethics Scenario', ETHIC_SCENARIOS as unknown[], 150);
  addRecords(docs, 'pythonlab', 'Python exercise', PY_EXERCISES as unknown[], 300);
  addRecords(docs, 'subjects', 'Study subject', SUBJECTS as unknown[], 100);
  for (const [subId, items] of Object.entries(SOLVED_ANSWERS)) {
    items.forEach((it, i) => docs.push(withLc({
      id: `solved:${subId}:${i}`,
      title: it.title,
      detail: `Solved Answer · ${subId.toUpperCase()}`,
      body: `${it.title} ${it.question} ${it.answer.join(' ')}`,
      kind: 'content',
      module: 'subjects',
      target: subId,
    })));
  }
  addRecords(docs, 'gk', 'General Knowledge', GK_ITEMS as unknown[], 200);
  addRecords(docs, 'gk', 'Capital & Currency', GK_CAPITALS as unknown[], 150);
  addRecords(docs, 'worldmap', 'World Map', WORLD_PLACES as unknown[], 150);
  addRecords(docs, 'worldmap', 'Country Flag', WORLD_FLAGS as unknown[], 100);
  addRecords(docs, 'worldmap', 'World Nature & Habitat', WORLD_NATURE as unknown[], 100);
  addRecords(docs, 'formulas', 'Formula Memory Trick', FORMULA_TECHNIQUES as unknown[], 100);
  addRecords(docs, 'quran', 'Quran Verse', VERSES as unknown[], 150);
  addRecords(docs, 'quran', 'Hadith', HADITH as unknown[], 150);
  addRecords(docs, 'quran', 'Dua', DUAS as unknown[], 150);
  addRecords(docs, 'english', 'English Vocabulary', VOCAB as unknown[], 200);
  addRecords(docs, 'docs', 'Urdu Dictionary', URDU_DICT as unknown[], 250);
  addRecords(docs, 'writinglab', 'Writing Template', TEMPLATES as unknown[], 100);
  addRecords(docs, 'learningpaths', 'Learning Path', LEARNING_PATHS as unknown[], 50);
  addRecords(docs, 'skills', 'Skill Track', SKILL_TRACKS as unknown[], 50);
  addRecords(docs, 'lingua', 'Language', LINGUA_LANGUAGES as unknown[], 50);
  cachedStaticDocs = docs;
  return docs;
}

/** Build a fresh, local-only index using cached static records + live user notes. */
export function buildSearchIndex(): SearchDocument[] {
  const docs: SearchDocument[] = [...getStaticCatalogDocs()];

  const notes = lsGet<Array<{ id?: string; kind?: string; text?: string; items?: Array<{ t?: string; done?: boolean }>; pinned?: boolean }>>('nova_stickies', []);
  notes.forEach((note, index) => {
    const body = [note.text ?? '', ...(note.items ?? []).map(item => item.t ?? '')].join(' ');
    if (!body.trim()) return;
    docs.push(withLc({ id: `note:${note.id ?? index}`, title: body.trim().split(/\s+/).slice(0, 8).join(' '), detail: `${note.kind === 'todo' ? 'Checklist' : 'Sticky note'}${note.pinned ? ' · Pinned' : ''}`, body, kind: 'note', module: 'notes', target: note.id ? `search-note:${note.id}` : undefined }));
  });

  const subFiles = lsGet<Array<{ id: string; subjectId: string; heading: string; note?: string; fileName: string }>>('nova_subject_files', []);
  subFiles.forEach((f) => {
    docs.push(withLc({
      id: `subfile:${f.id}`,
      title: f.heading,
      detail: `Subject File (${f.subjectId.toUpperCase()}) · ${f.fileName}`,
      body: `${f.heading} ${f.note ?? ''} ${f.fileName} ${f.subjectId}`,
      kind: 'note',
      module: 'subjects',
      target: f.subjectId,
    }));
  });

  const lifeOs = lsGet<{ notes?: Array<{ id?: string; title?: string; body?: string; category?: string }> }>('nova_life_os_v1', {});
  (lifeOs.notes ?? []).forEach((n, i) => {
    if (!n.title && !n.body) return;
    docs.push(withLc({
      id: `lifenote:${n.id ?? i}`,
      title: n.title || 'Milestone note',
      detail: `Life OS · ${n.category ?? 'Milestone'}`,
      body: `${n.title ?? ''} ${n.body ?? ''} ${n.category ?? ''}`,
      kind: 'note',
      module: 'lifeos',
    }));
  });
  return docs;
}

function scoreDocument(doc: SearchDocument, terms: string[]): number {
  const title = doc._titleLc ?? doc.title.toLowerCase();
  const detail = doc._detailLc ?? doc.detail.toLowerCase();
  const body = doc._bodyLc ?? doc.body.toLowerCase();
  let score = 0;
  let matchedTerms = 0;
  for (const term of terms) {
    if (!term) continue;
    let termScore = 0;
    if (title === term) termScore += 20;
    else if (title.startsWith(term)) termScore += 13;
    else if (title.includes(term)) termScore += 8;
    if (detail.includes(term)) termScore += 4;
    if (body.includes(term)) termScore += 2;
    if (termScore > 0) matchedTerms++;
    score += termScore;
  }
  if (matchedTerms === terms.length && terms.length > 1) score += 6;
  if (doc.kind === 'module' && score > 0) score += 2;
  return score;
}
export function searchIndex(index: SearchDocument[], query: string, kind?: SearchKind | 'all', limit = 40): SearchResult[] {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  const results: SearchResult[] = [];
  for (const doc of index) {
    if (kind !== undefined && kind !== 'all' && doc.kind !== kind) continue;
    const score = scoreDocument(doc, terms);
    if (score > 0) results.push({ ...doc, score });
  }
  results.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title));
  return results.slice(0, limit);
}
export function getRecentSearches(): string[] { return lsGet<string[]>(RECENT_KEY, []).slice(0, MAX_RECENT); }
export function rememberSearch(query: string): void {
  const clean = query.trim().slice(0, 80);
  if (!clean || clean === 'SamiNova1149') return;
  lsSet(RECENT_KEY, [clean, ...getRecentSearches().filter(item => item.toLocaleLowerCase() !== clean.toLocaleLowerCase())].slice(0, MAX_RECENT));
}
