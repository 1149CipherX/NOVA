// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · WIKIPEDIA SEARCH HISTORY & PERSONALIZED SUGGESTIONS
// Derives offline suggestions strictly from the user's own stored device data:
// previous Wikipedia queries, Universal Search history, Learned Interest Graph,
// saved Quotes/Facts, ExamPrep weak topics, Bookshelf & module usage history.
// ═════════════════════════════════════════════════════════════════════════════
import { getInterestSnapshot, type InterestTopicId } from './interestEngine';
import { lsGet, lsSet } from './storage';
import { brandText } from './brand';
import { computeUsageInsights } from './usageTracker';
import { FACTS, QUOTES, SAVED_KEY } from '@/data/knowledge/dailyInspire';

export interface WikiHistoryEntry {
  query: string;
  title?: string;
  at: string;
}

export interface WikiSuggestion {
  topic: string;
  reason: string;
  source: 'history' | 'search' | 'interest' | 'study' | 'saved' | 'usage' | 'core';
  sub: string;
}

const WIKI_HISTORY_KEY = 'nova_wiki_history';
const MAX_WIKI_HISTORY = 24;

const TOPIC_WIKI_MAP: Record<InterestTopicId, { topic: string; sub: string }[]> = {
  computing: [
    { topic: 'Binary search algorithm', sub: 'Asymptotic search & divide-and-conquer' },
    { topic: 'Database normalization', sub: '1NF, 2NF, 3NF & relational keys' },
    { topic: 'Object-oriented programming', sub: 'Encapsulation, inheritance & polymorphism' },
    { topic: 'Boolean algebra', sub: 'De Morgan laws & digital logic gates' },
  ],
  physics: [
    { topic: 'Photoelectric effect', sub: 'Photons, work function & quantum physics' },
    { topic: 'Simple harmonic motion', sub: 'Oscillations, restoring force & pendulums' },
    { topic: 'Electromagnetic induction', sub: 'Faraday and Lenz laws & transformers' },
    { topic: 'Wave–particle duality', sub: 'De Broglie wavelength & double-slit' },
  ],
  math: [
    { topic: 'Fundamental theorem of calculus', sub: 'Derivatives, definite integrals & area' },
    { topic: 'Conic section', sub: 'Parabola, ellipse, hyperbola & eccentricity' },
    { topic: 'Newton\'s method', sub: 'Iterative root finding in numerical analysis' },
    { topic: 'Dot product', sub: 'Vectors, orthogonality & projections' },
  ],
  world: [
    { topic: 'Constitution of Pakistan', sub: '1973 Parliamentary & constitutional framework' },
    { topic: 'Indus Waters Treaty', sub: '1960 basin water-sharing & barrages' },
    { topic: 'Lahore Resolution', sub: '1940 milestone of Pakistan Movement' },
    { topic: 'Indus Valley Civilisation', sub: 'Mohenjo-daro, Harappa & early cities' },
  ],
  languages: [
    { topic: 'Mirza Ghalib', sub: 'Classical Urdu & Persian poetry heritage' },
    { topic: 'Muhammad Iqbal', sub: 'Poetry, Allahabad Address & philosophy' },
    { topic: 'Subjunctive mood', sub: 'Formal English grammar & hypothetical clauses' },
    { topic: 'William Wordsworth', sub: 'Romantic poetry & The Solitary Reaper' },
  ],
  cyber: [
    { topic: 'Transport Layer Security', sub: 'HTTPS encryption & certificate trust' },
    { topic: 'Public-key cryptography', sub: 'Asymmetric keys, signatures & integrity' },
    { topic: 'SQL injection', sub: 'Parameterised queries & input sanitisation' },
    { topic: 'PBKDF2', sub: 'Salted key derivation for password storage' },
  ],
  faith: [
    { topic: 'Al-Khwarizmi', sub: 'Pioneer of algebra & algorithmic thought' },
    { topic: 'Arabic grammar', sub: 'Ism, fi‘l, harf & nominal/verbal structure' },
    { topic: 'Al-Hujurat', sub: 'Surah themes of verify-first & brotherhood' },
    { topic: 'House of Wisdom', sub: 'Scholastic translation & scientific heritage' },
  ],
};

const SUBJECT_WIKI_MAP: Record<string, { topic: string; sub: string }[]> = {
  cs: TOPIC_WIKI_MAP.computing,
  physics: TOPIC_WIKI_MAP.physics,
  math: TOPIC_WIKI_MAP.math,
  english: TOPIC_WIKI_MAP.languages.slice(2),
  urdu: TOPIC_WIKI_MAP.languages.slice(0, 2),
  pakstudies: TOPIC_WIKI_MAP.world,
  tarjuma: TOPIC_WIKI_MAP.faith,
};

export function getWikiHistory(): WikiHistoryEntry[] {
  const raw = lsGet<unknown>(WIKI_HISTORY_KEY, []);
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((x): x is WikiHistoryEntry => !!x && typeof x === 'object' && typeof (x as WikiHistoryEntry).query === 'string')
    .slice(0, MAX_WIKI_HISTORY);
}

export function recordWikiSearch(query: string, title?: string): WikiHistoryEntry[] {
  const clean = query.trim().slice(0, 80);
  if (clean.length < 2) return getWikiHistory();
  const prev = getWikiHistory().filter(e => e.query.toLowerCase() !== clean.toLowerCase());
  const next: WikiHistoryEntry[] = [
    { query: clean, ...(title ? { title: title.trim().slice(0, 100) } : {}), at: new Date().toISOString() },
    ...prev,
  ].slice(0, MAX_WIKI_HISTORY);
  lsSet(WIKI_HISTORY_KEY, next);
  return next;
}

export function removeWikiHistory(query: string): WikiHistoryEntry[] {
  const next = getWikiHistory().filter(e => e.query.toLowerCase() !== query.trim().toLowerCase());
  lsSet(WIKI_HISTORY_KEY, next);
  return next;
}

export function clearWikiHistory(): WikiHistoryEntry[] {
  lsSet(WIKI_HISTORY_KEY, []);
  return [];
}

/** Builds personalized "What you may like" encyclopedia suggestions from stored user activity. */
export function computeWikiSuggestions(limit = 10): WikiSuggestion[] {
  const out: WikiSuggestion[] = [];
  const seen = new Set<string>();
  const push = (item: WikiSuggestion) => {
    const cleanTopic = item.topic.trim();
    if (cleanTopic.length < 2) return;
    const key = cleanTopic.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    out.push({ ...item, topic: cleanTopic });
  };

  // 1. Saved Quotes & Facts topics / authors
  const savedIds = lsGet<string[]>(SAVED_KEY, []);
  const savedQuotes = QUOTES.filter(q => savedIds.includes(q.id));
  const savedFacts = FACTS.filter(f => savedIds.includes(f.id));
  for (const q of savedQuotes.slice(0, 2)) {
    const author = brandText(q.by.split(',')[0].trim());
    if (author && !/unknown|proverb/i.test(author)) {
      push({ topic: author, reason: `From Saved Quote (${q.theme})`, source: 'saved', sub: brandText(q.text.slice(0, 68)) });
    }
  }
  for (const f of savedFacts.slice(0, 2)) {
    const mapped = f.topic === 'Space' || f.topic === 'Science'
      ? TOPIC_WIKI_MAP.physics[0]
      : f.topic === 'Computing'
        ? TOPIC_WIKI_MAP.computing[0]
        : TOPIC_WIKI_MAP.world[0];
    push({ topic: mapped.topic, reason: `From Saved Fact (${f.topic})`, source: 'saved', sub: mapped.sub });
  }

  // 2. Weak / practiced subjects from ExamPrep mistakes & exam results
  const mistakes = lsGet<Array<{ subject?: string; mastered?: boolean }>>('nova_examprep_mistakes', []);
  for (const m of mistakes) {
    if (m.mastered || !m.subject) continue;
    const list = SUBJECT_WIKI_MAP[m.subject.toLowerCase()];
    if (list?.[0]) {
      push({ topic: list[0].topic, reason: `From Open Mistake (${m.subject.toUpperCase()})`, source: 'study', sub: list[0].sub });
    }
  }

  // 3. Learned Interest Graph ranked topics + keywords
  const snap = getInterestSnapshot([...savedQuotes.map(q => q.theme), ...savedFacts.map(f => f.topic)]);
  for (const ranked of snap.ranked.filter(r => r.score > 0).slice(0, 3)) {
    const picks = TOPIC_WIKI_MAP[ranked.id] ?? [];
    for (const pick of picks.slice(0, 2)) {
      push({ topic: pick.topic, reason: `From ${ranked.label} (${ranked.pct}%)`, source: 'interest', sub: pick.sub });
    }
  }
  for (const kw of (snap.profile.keywords ?? []).slice(0, 3)) {
    if (kw.length >= 3) {
      push({ topic: kw[0].toUpperCase() + kw.slice(1), reason: 'From Saved & Copied Keywords', source: 'interest', sub: 'Explored across your notes & saved items' });
    }
  }

  // 4. Universal app search history
  const recentSearches = lsGet<unknown[]>('nova_search_recent', []);
  for (const raw of recentSearches.slice(0, 4)) {
    if (typeof raw === 'string' && raw.trim().length >= 3) {
      push({ topic: raw.trim(), reason: 'From App Search History', source: 'search', sub: brandText('Previously searched in NOVA Command Search') });
    }
  }

  // 5. Time-spent dominant usage modules & Bookshelf
  const usage = computeUsageInsights();
  if (usage.dominantTopic && usage.topUsed[0]) {
    const modId = usage.topUsed[0].id;
    const modMap: Record<string, { topic: string; sub: string }> = {
      pythonlab: TOPIC_WIKI_MAP.computing[0],
      cyber: TOPIC_WIKI_MAP.cyber[0],
      physicslab: TOPIC_WIKI_MAP.physics[0],
      mathlab: TOPIC_WIKI_MAP.math[0],
      worldmap: TOPIC_WIKI_MAP.world[3],
      english: TOPIC_WIKI_MAP.languages[2],
      quran: TOPIC_WIKI_MAP.faith[0],
    };
    const match = modMap[modId];
    if (match) {
      push({ topic: match.topic, reason: `From Most Used (${usage.topUsed[0].name})`, source: 'usage', sub: match.sub });
    }
  }

  // 6. Evergreen HSSC-II academic defaults if brand-new user
  const starterFallbacks: WikiSuggestion[] = [
    { ...TOPIC_WIKI_MAP.physics[0], reason: 'HSSC-II Recommended', source: 'core' },
    { ...TOPIC_WIKI_MAP.computing[0], reason: 'HSSC-II Recommended', source: 'core' },
    { ...TOPIC_WIKI_MAP.math[0], reason: 'HSSC-II Recommended', source: 'core' },
    { ...TOPIC_WIKI_MAP.world[0], reason: 'HSSC-II Recommended', source: 'core' },
  ];
  for (const fb of starterFallbacks) {
    if (out.length >= limit) break;
    push(fb);
  }

  return out.slice(0, limit);
}

/** Filters prior Wikipedia searches + personalized suggestions as the user types. */
export function filterWikiTypeahead(
  query: string,
  history: WikiHistoryEntry[],
  suggestions: WikiSuggestion[],
): { label: string; kind: 'Searched before' | string }[] {
  const needle = query.trim().toLowerCase();
  const merged: { label: string; kind: string }[] = [];
  const seen = new Set<string>();

  for (const h of history) {
    const label = h.title || h.query;
    const k = label.toLowerCase();
    if ((!needle || k.includes(needle)) && !seen.has(k)) {
      seen.add(k);
      merged.push({ label, kind: 'Searched before' });
    }
  }
  for (const s of suggestions) {
    const k = s.topic.toLowerCase();
    if ((!needle || k.includes(needle) || s.sub.toLowerCase().includes(needle)) && !seen.has(k)) {
      seen.add(k);
      merged.push({ label: s.topic, kind: s.reason });
    }
  }
  return merged.slice(0, 6);
}
