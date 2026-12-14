import { SUBJECTS } from '@/data/subjects/study';
import { GLOSSARY } from '@/data/subjects/glossary';
import { GK_MCQS } from '@/data/knowledge/generalKnowledge';
import { FACTS, QUOTES, cleanAuthor } from '@/data/knowledge/dailyInspire';
import { WORLD_PLACES } from '@/data/knowledge/worldMap';
import { uid } from '@/lib/utils';

export type NexusSource = 'GK' | 'Subject' | 'World' | 'Terms' | 'Quotes' | 'Facts';

export interface NexusQ {
  id: string;
  source: NexusSource;
  label: string;
  subject: string;
  prompt: string;
  options: string[];
  answer: number;
  why: string;
}

export interface NexusHistory {
  best: number;
  rounds: number;
  last: number;
}

export const ROUND = 10;
/** Review only understands real subject shorts, so everything else is grouped here. */
export const GENERAL_SUBJECT = 'General';

/** Map a glossary/data code onto a Review-compatible subject label. */
export function reviewSubject(code: string): string {
  return SUBJECTS.some(subject => subject.short === code) ? code : GENERAL_SUBJECT;
}

/** Clamp a restored history object so a hand-edited backup cannot fake progress. */
export function sanitizeHistory(raw: unknown): NexusHistory {
  const value = raw && typeof raw === 'object' ? raw as Record<string, unknown> : {};
  const clamp = (n: unknown, max: number) => {
    const parsed = typeof n === 'number' && Number.isFinite(n) ? Math.trunc(n) : 0;
    return Math.max(0, Math.min(max, parsed));
  };
  return {
    best: clamp(value.best, ROUND),
    rounds: clamp(value.rounds, 1_000_000),
    last: clamp(value.last, ROUND),
  };
}

/** Small deterministic PRNG so a round stays stable while it is on screen. */
export function makeRng(seed: number) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function shuffled<T>(list: T[], rng: () => number): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function uniqueOptions(options: string[], answer: string): { options: string[]; answer: number } | null {
  if (typeof answer !== 'string' || !answer.trim()) return null;
  const clean: string[] = [];
  for (const option of options) {
    if (typeof option !== 'string' || !option.trim()) continue;
    if (!clean.some(x => x.toLowerCase() === option.toLowerCase())) clean.push(option);
  }
  if (clean.length < 2) return null;
  const at = clean.findIndex(x => x.toLowerCase() === answer.toLowerCase());
  if (at < 0) return null;
  return { options: clean, answer: at };
}

/** Normalised prompt used to guarantee a round never repeats a question. */
export function normalizePrompt(prompt: string): string {
  return prompt.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

function dedupeQuestions(list: NexusQ[]): NexusQ[] {
  const seen = new Set<string>();
  return list.filter(question => {
    const key = normalizePrompt(question.prompt);
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** Interleave groups so early picks stay diverse (subjects, continents, topics). */
function roundRobin<T>(lists: T[][], rng: () => number): T[] {
  const order = shuffled(lists, rng);
  const out: T[] = [];
  const depth = order.reduce((max, list) => Math.max(max, list.length), 0);
  for (let i = 0; i < depth; i++) {
    for (const list of order) if (i < list.length) out.push(list[i]);
  }
  return out;
}

function subjectQuestions(rng: () => number): NexusQ[] {
  const perSubject = SUBJECTS.map(subject => {
    const bank = shuffled(subject.mcqs, rng).slice(0, 4).map((mcq): NexusQ | null => {
      const built = uniqueOptions(mcq.o, mcq.o[mcq.a]);
      if (!built) return null;
      const options = shuffled(built.options, rng);
      return {
        id: uid(),
        source: 'Subject' as const,
        label: subject.short,
        subject: subject.short,
        prompt: mcq.q,
        options,
        answer: options.indexOf(built.options[built.answer]),
        why: mcq.why ?? `${subject.name} · ${subject.units[0]?.title ?? 'Core syllabus'}`,
      };
    }).filter((question): question is NexusQ => !!question);
    return bank;
  }).filter(list => list.length > 0);
  return dedupeQuestions(roundRobin(perSubject, rng));
}

function gkQuestions(rng: () => number): NexusQ[] {
  const byCategory = new Map<string, NexusQ[]>();
  for (const mcq of shuffled(GK_MCQS, rng)) {
    const built = uniqueOptions(mcq.o, mcq.o[mcq.a]);
    if (!built) continue;
    const options = shuffled(built.options, rng);
    const question: NexusQ = {
      id: uid(),
      source: 'GK',
      label: mcq.cat,
      subject: GENERAL_SUBJECT,
      prompt: mcq.q,
      options,
      answer: options.indexOf(built.options[built.answer]),
      why: mcq.why,
    };
    const list = byCategory.get(mcq.cat) ?? [];
    list.push(question);
    byCategory.set(mcq.cat, list);
  }
  return dedupeQuestions(roundRobin([...byCategory.values()], rng));
}

function worldQuestions(rng: () => number): NexusQ[] {
  // "What is the capital of Singapore? Singapore." is not a useful question.
  const withCapital = WORLD_PLACES.filter(place =>
    !!place.capital && place.name.trim().toLowerCase() !== place.capital.trim().toLowerCase(),
  );
  const byContinent = new Map<string, NexusQ[]>();
  for (const place of shuffled(withCapital, rng)) {
    const correct = place.capital as string;
    const decoys = shuffled(withCapital.filter(p => p.capital !== correct), rng).slice(0, 3).map(p => p.capital as string);
    const built = uniqueOptions([correct, ...decoys], correct);
    if (!built) continue;
    const options = shuffled(built.options, rng);
    const question: NexusQ = {
      id: uid(),
      source: 'World',
      label: 'World Atlas',
      subject: GENERAL_SUBJECT,
      prompt: `What is the capital of ${place.name}?`,
      options,
      answer: options.findIndex(option => option === correct),
      why: `${place.name} · ${place.continent}. ${place.summary}`,
    };
    const list = byContinent.get(place.continent) ?? [];
    list.push(question);
    byContinent.set(place.continent, list);
  }
  return dedupeQuestions(roundRobin([...byContinent.values()], rng));
}

function termQuestions(rng: () => number): NexusQ[] {
  const bySubject = new Map<string, typeof GLOSSARY>();
  for (const term of GLOSSARY) {
    const list = bySubject.get(term.s) ?? [];
    list.push(term);
    bySubject.set(term.s, list);
  }
  const groups: NexusQ[][] = [];
  for (const [key, list] of bySubject) {
    const bank = shuffled(list, rng).slice(0, 4).map((term): NexusQ | null => {
      const decoys = shuffled(list.filter(t => t.t !== term.t), rng).slice(0, 3).map(t => t.d);
      const built = uniqueOptions([term.d, ...decoys], term.d);
      if (!built) return null;
      const correct = built.options[0];
      const options = shuffled(built.options, rng);
      return {
        id: uid(),
        source: 'Terms' as const,
        label: `${key} term`,
        subject: reviewSubject(key),
        prompt: `What does “${term.t}” mean?`,
        options,
        answer: options.findIndex(option => option === correct),
        why: `${term.t} — ${term.d}`,
      };
    }).filter((question): question is NexusQ => !!question);
    if (bank.length) groups.push(bank);
  }
  return dedupeQuestions(roundRobin(groups, rng));
}

function quoteQuestions(rng: () => number): NexusQ[] {
  const pool = QUOTES
    .map(quote => ({ quote, author: cleanAuthor(quote) }))
    .filter((entry): entry is { quote: (typeof QUOTES)[number]; author: string } => !!entry.author);
  const authors = [...new Set(pool.map(entry => entry.author))];
  return shuffled(pool, rng).slice(0, 12).map(({ quote, author }) => {
    const decoys = shuffled(authors.filter(name => name !== author), rng).slice(0, 3);
    const options = shuffled([author, ...decoys], rng);
    return {
      id: uid(),
      source: 'Quotes' as const,
      label: 'Quote author',
      subject: reviewSubject('ENG'),
      prompt: `Who is credited with: “${quote.text}”?`,
      options,
      answer: options.findIndex(option => option === author),
      why: `“${quote.text}” — ${quote.by}`,
    };
  });
}

function factQuestions(rng: () => number): NexusQ[] {
  const topics = [...new Set(FACTS.map(fact => fact.topic))];
  if (topics.length < 4) return [];
  return shuffled(FACTS, rng).slice(0, 12).map(fact => {
    const decoys = shuffled(topics.filter(topic => topic !== fact.topic), rng).slice(0, 3);
    const options = shuffled([fact.topic, ...decoys], rng);
    return {
      id: uid(),
      source: 'Facts' as const,
      label: 'Fact topic',
      subject: GENERAL_SUBJECT,
      prompt: `Which topic best matches this fact?\n“${fact.text}”`,
      options,
      answer: options.findIndex(option => option === fact.topic),
      why: `Topic: ${fact.topic}. ${fact.text}`,
    };
  });
}

export function buildRound(seed: number): NexusQ[] {
  const rng = makeRng(seed);
  const pools: Record<NexusSource, NexusQ[]> = {
    GK: dedupeQuestions(gkQuestions(rng)),
    Subject: subjectQuestions(rng),
    World: worldQuestions(rng),
    Terms: termQuestions(rng),
    Quotes: dedupeQuestions(quoteQuestions(rng)),
    Facts: dedupeQuestions(factQuestions(rng)),
  };
  const recipe: [NexusSource, number][] = [
    ['Subject', 3], ['World', 2], ['Terms', 2], ['GK', 1], ['Quotes', 1], ['Facts', 1],
  ];
  const picked: NexusQ[] = [];
  const used = new Set<string>();
  const add = (question: NexusQ) => {
    const key = normalizePrompt(question.prompt);
    if (!key || used.has(key)) return false;
    used.add(key);
    picked.push(question);
    return true;
  };
  for (const [source, count] of recipe) {
    let added = 0;
    for (const question of shuffled(pools[source], rng)) {
      if (added >= count) break;
      if (add(question)) added++;
    }
  }
  const fallback = shuffled([
    ...pools.Subject, ...pools.World, ...pools.Terms,
    ...pools.GK, ...pools.Quotes, ...pools.Facts,
  ], rng);
  for (const question of fallback) {
    if (picked.length >= ROUND) break;
    add(question);
  }
  return shuffled(picked.slice(0, ROUND), rng);
}
