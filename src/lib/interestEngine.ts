import { lsGet, lsRemove, lsSet } from './storage';
import { brandText } from './brand';

export type InterestTopicId = 'physics' | 'computing' | 'math' | 'world' | 'languages' | 'cyber' | 'faith';

export interface InterestTopicMeta {
  id: InterestTopicId;
  label: string;
  short: string;
  moduleId: string;
  target?: string;
  keywords: RegExp;
}

export const INTEREST_TOPICS: InterestTopicMeta[] = [
  {
    id: 'computing',
    label: 'CS & Python',
    short: 'Computing',
    moduleId: 'pythonlab',
    keywords: /\b(python|code|sql|binary|algorithm|cpu|ram|database|network|tcp|ip|html|loop|array|stack|logic|gate|byte|bit|linux|git)\b/i,
  },
  {
    id: 'physics',
    label: 'Physics & Space',
    short: 'Physics',
    moduleId: 'physicslab',
    keywords: /\b(physics|wave|ohm|volt|current|photon|quantum|relativity|energy|force|gravity|magnet|flux|light|optics|thermodynamics|space|planet|star|orbit|moon)\b/i,
  },
  {
    id: 'math',
    label: 'Math & Logic',
    short: 'Math',
    moduleId: 'mathlab',
    keywords: /\b(math|calculus|derivative|integral|matrix|conic|parabola|algebra|trigonometry|prime|probability|equation|vector|logarithm|geometry|sudoku|riddle)\b/i,
  },
  {
    id: 'world',
    label: 'History & World',
    short: 'World',
    moduleId: 'worldmap',
    keywords: /\b(pakistan|history|world|capital|river|mountain|continent|treaty|resolution|war|empire|civilisation|indus|islamabad|lahore|atlas|climate|earth)\b/i,
  },
  {
    id: 'languages',
    label: 'Languages & Reading',
    short: 'Languages',
    moduleId: 'english',
    keywords: /\b(grammar|urdu|vocabulary|idiom|essay|poem|ghazal|literature|reading|book|quote|wisdom|learning|focus|effort|writing|word)\b/i,
  },
  {
    id: 'cyber',
    label: 'Cybersecurity',
    short: 'Cyber',
    moduleId: 'cyber',
    target: 'lab',
    keywords: /\b(cyber|security|phishing|xss|sql injection|encryption|aes|sha|password|2fa|privacy|malware|firewall|peca|hack|threat)\b/i,
  },
  {
    id: 'faith',
    label: 'Faith & Ethics',
    short: 'Faith',
    moduleId: 'quran',
    keywords: /\b(quran|hadith|dua|prayer|islam|ethics|virtue|character|patience|gratitude|integrity|tarjuma|makki|madani|allah)\b/i,
  },
];

export interface InterestSources {
  savesAndCopies: boolean;
  dwellUsage: boolean;
  formulaFavs: boolean;
}

export interface RecentInterestSignal {
  topic: InterestTopicId;
  weight: number;
  at: string;
}

export interface InterestProfile {
  enabled: boolean;
  askedOnboarding: boolean;
  seeded: InterestTopicId[];
  startingTopics?: InterestTopicId[];
  mutedTopics?: InterestTopicId[];
  sources?: InterestSources;
  scores: Record<InterestTopicId, number>;
  keywords: string[];
  recentSignals?: RecentInterestSignal[];
  lastDecayAt?: string;
  updatedAt: string;
}

const DEFAULT_SOURCES: InterestSources = {
  savesAndCopies: true,
  dwellUsage: true,
  formulaFavs: true,
};

const EMPTY_SCORES = (): Record<InterestTopicId, number> => ({
  computing: 0,
  physics: 0,
  math: 0,
  world: 0,
  languages: 0,
  cyber: 0,
  faith: 0,
});

const DEFAULT_PROFILE: InterestProfile = {
  enabled: true,
  askedOnboarding: false,
  seeded: [],
  startingTopics: [],
  mutedTopics: [],
  sources: { ...DEFAULT_SOURCES },
  scores: EMPTY_SCORES(),
  keywords: [],
  recentSignals: [],
  lastDecayAt: new Date(0).toISOString(),
  updatedAt: new Date(0).toISOString(),
};

export function getInterestProfile(): InterestProfile {
  const raw = lsGet<Partial<InterestProfile>>('nova_interest_profile', DEFAULT_PROFILE);
  const srcRaw: Partial<InterestSources> = raw.sources && typeof raw.sources === 'object' ? raw.sources : {};
  const recentSignals = Array.isArray(raw.recentSignals)
    ? raw.recentSignals
      .filter((s): s is RecentInterestSignal => !!s && s.topic in EMPTY_SCORES() && typeof s.at === 'string' && Number.isFinite(Number(s.weight)))
      .slice(-60)
    : [];
  const seeded = Array.isArray(raw.seeded) ? raw.seeded.filter((x): x is InterestTopicId => x in EMPTY_SCORES()) : [];
  const startingTopics = Array.isArray(raw.startingTopics)
    ? raw.startingTopics.filter((x): x is InterestTopicId => x in EMPTY_SCORES())
    : seeded;
  return {
    enabled: raw.enabled !== false,
    askedOnboarding: !!raw.askedOnboarding,
    seeded,
    startingTopics,
    mutedTopics: Array.isArray(raw.mutedTopics) ? raw.mutedTopics.filter((x): x is InterestTopicId => x in EMPTY_SCORES()) : [],
    sources: {
      savesAndCopies: srcRaw.savesAndCopies !== false,
      dwellUsage: srcRaw.dwellUsage !== false,
      formulaFavs: srcRaw.formulaFavs !== false,
    },
    scores: { ...EMPTY_SCORES(), ...(raw.scores && typeof raw.scores === 'object' ? raw.scores : {}) },
    keywords: Array.isArray(raw.keywords) ? raw.keywords.slice(0, 18) : [],
    recentSignals,
    lastDecayAt: typeof raw.lastDecayAt === 'string' ? raw.lastDecayAt : DEFAULT_PROFILE.lastDecayAt,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : DEFAULT_PROFILE.updatedAt,
  };
}

/** Gently decays accumulated scores over elapsed days so current interests naturally evolve over time. */
function applyTimeDecay(prof: InterestProfile, now = new Date()): InterestProfile {
  const prevMs = prof.lastDecayAt ? Date.parse(prof.lastDecayAt) : NaN;
  const nowIso = now.toISOString();
  if (!Number.isFinite(prevMs) || prevMs <= 0) {
    return { ...prof, lastDecayAt: nowIso };
  }
  const days = (now.getTime() - prevMs) / 86400000;
  if (days < 1) return prof;
  const factor = Math.pow(0.90, Math.min(30, days));
  const scores = { ...prof.scores };
  for (const tid of Object.keys(scores) as InterestTopicId[]) {
    scores[tid] = Math.round((scores[tid] ?? 0) * factor * 10) / 10;
  }
  return { ...prof, scores, lastDecayAt: nowIso };
}

export function saveInterestProfile(profile: InterestProfile): void {
  lsSet('nova_interest_profile', { ...profile, updatedAt: new Date().toISOString() });
  window.dispatchEvent(new CustomEvent('nova:interests'));
}

export function setInterestPersonalization(enabled: boolean): InterestProfile {
  const cur = getInterestProfile();
  const next = { ...cur, enabled, askedOnboarding: true };
  saveInterestProfile(next);
  return next;
}

export function toggleSeededInterest(id: InterestTopicId): InterestProfile {
  const cur = getInterestProfile();
  const seeded = cur.seeded.includes(id) ? cur.seeded.filter(x => x !== id) : [...cur.seeded, id];
  const startingTopics = cur.startingTopics?.length ? cur.startingTopics : seeded;
  const next = { ...cur, seeded, startingTopics, askedOnboarding: true };
  saveInterestProfile(next);
  return next;
}

export function setStartingInterests(topics: InterestTopicId[]): InterestProfile {
  const cur = getInterestProfile();
  const clean = [...new Set(topics.filter(t => t in EMPTY_SCORES()))];
  const next = { ...cur, seeded: clean, startingTopics: clean, askedOnboarding: true };
  saveInterestProfile(next);
  return next;
}

export function setInterestSource(source: keyof InterestSources, enabled: boolean): InterestProfile {
  const cur = getInterestProfile();
  const next: InterestProfile = {
    ...cur,
    sources: { ...(cur.sources ?? DEFAULT_SOURCES), [source]: enabled },
    askedOnboarding: true,
  };
  saveInterestProfile(next);
  return next;
}

export function toggleMutedTopic(id: InterestTopicId): InterestProfile {
  const cur = getInterestProfile();
  const muted = cur.mutedTopics ?? [];
  const nextMuted = muted.includes(id) ? muted.filter(x => x !== id) : [...muted, id];
  const next = { ...cur, mutedTopics: nextMuted, askedOnboarding: true };
  saveInterestProfile(next);
  return next;
}

export function removeInterestKeyword(kw: string): InterestProfile {
  const cur = getInterestProfile();
  const next = { ...cur, keywords: cur.keywords.filter(k => k !== kw) };
  saveInterestProfile(next);
  return next;
}

export function resetInterestProfile(): InterestProfile {
  lsRemove('nova_interest_profile');
  const next: InterestProfile = {
    ...DEFAULT_PROFILE,
    scores: EMPTY_SCORES(),
    seeded: [],
    startingTopics: [],
    mutedTopics: [],
    sources: { ...DEFAULT_SOURCES },
    keywords: [],
    recentSignals: [],
    lastDecayAt: new Date().toISOString(),
    askedOnboarding: true,
  };
  saveInterestProfile(next);
  return next;
}

function detectTopics(text: string, hint?: InterestTopicId): InterestTopicId[] {
  const hits = new Set<InterestTopicId>();
  if (hint) hits.add(hint);
  for (const t of INTEREST_TOPICS) {
    if (t.keywords.test(text)) hits.add(t.id);
  }
  return [...hits];
}

function extractTags(text: string): string[] {
  return [...new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter(w => w.length >= 4 && w.length <= 18 && !/^(this|that|with|from|your|have|will|been|they|what|when|which|about|there|their|into|only|than|them|more|some|such|also|made|very|just|like|even|most|note|copy|true|false)$/.test(w)),
  )].slice(0, 4);
}

/** O(1) lightweight interest learning on Save, Copy, Review, or Activity actions. */
export function trackInterestSignal(
  action: 'save' | 'copy' | 'review' | 'seed' | 'visit',
  text: string,
  hintTopic?: InterestTopicId,
): void {
  let prof = applyTimeDecay(getInterestProfile());
  if (!prof.enabled) return;
  if ((action === 'save' || action === 'copy') && prof.sources?.savesAndCopies === false) return;
  if (action === 'visit' && prof.sources?.dwellUsage === false) return;
  const muted = new Set(prof.mutedTopics ?? []);
  const topics = detectTopics(text, hintTopic).filter(t => !muted.has(t));
  if (!topics.length && action !== 'save' && action !== 'copy') return;
  const weight = action === 'save' ? 4 : action === 'review' ? 3 : action === 'copy' ? 2 : action === 'visit' ? 1.5 : 5;
  const scores = { ...prof.scores };
  const nowIso = new Date().toISOString();
  const nextRecent = [...(prof.recentSignals ?? [])];
  for (const tid of topics) {
    scores[tid] = Math.min(500, Math.round(((scores[tid] ?? 0) + weight) * 10) / 10);
    nextRecent.push({ topic: tid, weight, at: nowIso });
  }
  const newTags = action === 'save' || action === 'copy' || action === 'review' ? extractTags(text) : [];
  const keywords = [...new Set([...newTags, ...prof.keywords])].slice(0, 18);
  saveInterestProfile({ ...prof, scores, keywords, recentSignals: nextRecent.slice(-60) });
}

const lastModuleInterestAt = new Map<string, number>();

/** Dynamically shifts interests as the user explores sections over days (throttled per module). */
export function trackModuleInterest(moduleId: string): void {
  const mapped = MODULE_TO_TOPIC[moduleId];
  if (!mapped) return;
  const now = Date.now();
  const prev = lastModuleInterestAt.get(moduleId) ?? 0;
  if (now - prev < 45000) return;
  lastModuleInterestAt.set(moduleId, now);
  trackInterestSignal('visit', moduleId, mapped);
}

export interface RankedInterest {
  id: InterestTopicId;
  label: string;
  short: string;
  moduleId: string;
  target?: string;
  score: number;
  pct: number;
  recentScore?: number;
  trend?: 'rising' | 'steady' | 'cooling';
}

const THEME_TO_TOPIC: Record<string, InterestTopicId> = {
  Computing: 'computing',
  Science: 'physics',
  Space: 'physics',
  Math: 'math',
  History: 'world',
  Nature: 'world',
  'Body & Mind': 'languages',
  Learning: 'languages',
  Effort: 'languages',
  Wisdom: 'faith',
  Courage: 'world',
  Focus: 'languages',
};

const MODULE_TO_TOPIC: Record<string, InterestTopicId> = {
  pythonlab: 'computing',
  terminal: 'computing',
  studyhub: 'computing',
  physicslab: 'physics',
  mathlab: 'math',
  speedcalc: 'math',
  formulas: 'physics',
  brainteasers: 'math',
  chess: 'math',
  worldmap: 'world',
  gk: 'world',
  timelines: 'world',
  worlddesk: 'world',
  earth: 'world',
  english: 'languages',
  writinglab: 'languages',
  glossary: 'languages',
  books: 'languages',
  docs: 'languages',
  cyber: 'cyber',
  network: 'cyber',
  ethics: 'faith',
  quran: 'faith',
};

/** Computes ranked interests cleanly by merging explicit seeds, time-decayed signals, recent shifts & dwell history. */
export function getInterestSnapshot(savedThemes: string[] = []): {
  profile: InterestProfile;
  ranked: RankedInterest[];
  top: RankedInterest | null;
  totalScore: number;
  shiftedFromStart: boolean;
  evolutionSummary: string;
} {
  const profile = getInterestProfile();
  const tally = { ...EMPTY_SCORES() };
  const recentTally = { ...EMPTY_SCORES() };
  const mutedSet = new Set(profile.mutedTopics ?? []);
  const cutoffMs = Date.now() - 7 * 86400000;
  if (profile.enabled) {
    for (const tid of profile.seeded) if (!mutedSet.has(tid)) tally[tid] += 12;
    for (const t of INTEREST_TOPICS) if (!mutedSet.has(t.id)) tally[t.id] += profile.scores[t.id] ?? 0;
    for (const s of profile.recentSignals ?? []) {
      if (!mutedSet.has(s.topic) && Date.parse(s.at) >= cutoffMs) {
        recentTally[s.topic] += Number(s.weight) || 0;
      }
    }

    // Incorporate saved quote/fact topics passed from caller when save/copy source is active
    if (profile.sources?.savesAndCopies !== false) {
      for (const th of savedThemes) {
        const mapped = THEME_TO_TOPIC[th];
        if (mapped && !mutedSet.has(mapped)) tally[mapped] += 4;
      }
    }

    // Light read of usage history & pinned formula favourites respecting user source toggles
    try {
      if (profile.sources?.dwellUsage !== false) {
        const usage = lsGet<{ modules?: Record<string, { seconds?: number; visits?: number }> }>('nova_usage_history', {});
        for (const [mod, entry] of Object.entries(usage.modules ?? {})) {
          const mapped = MODULE_TO_TOPIC[mod];
          if (mapped && !mutedSet.has(mapped)) {
            tally[mapped] += Math.min(25, Math.floor((entry.seconds ?? 0) / 30) + (entry.visits ?? 0));
          }
        }
      }
      if (profile.sources?.formulaFavs !== false) {
        const formulaFavs = lsGet<string[]>('nova_formula_favourites', []);
        for (const f of formulaFavs.slice(0, 20)) {
          if (f.startsWith('Physics|') && !mutedSet.has('physics')) tally.physics += 3;
          else if (f.startsWith('Math|') && !mutedSet.has('math')) tally.math += 3;
          else if (f.startsWith('CS|') && !mutedSet.has('computing')) tally.computing += 3;
        }
      }
    } catch { /* ignore */ }
  }

  const maxScore = Math.max(1, ...Object.values(tally));
  const totalScore = Object.values(tally).reduce((a, b) => a + b, 0);
  const startSet = new Set(profile.startingTopics ?? profile.seeded);
  const ranked: RankedInterest[] = INTEREST_TOPICS.map(t => {
    const score = Math.round(tally[t.id] * 10) / 10;
    const rec = Math.round(recentTally[t.id] * 10) / 10;
    const trend: RankedInterest['trend'] = rec >= 3 ? 'rising' : (startSet.has(t.id) && rec === 0 && score > 0 && (profile.recentSignals?.length ?? 0) >= 3) ? 'cooling' : 'steady';
    return {
      id: t.id,
      label: t.label,
      short: t.short,
      moduleId: t.moduleId,
      target: t.target,
      score,
      pct: totalScore > 0 ? Math.round((tally[t.id] / maxScore) * 100) : 0,
      recentScore: rec,
      trend,
    };
  }).sort((a, b) => b.score - a.score);

  const top = ranked[0] && ranked[0].score > 0 ? ranked[0] : null;
  const shiftedFromStart = !!top && startSet.size > 0 && !startSet.has(top.id);
  const rising = ranked.filter(r => r.trend === 'rising').slice(0, 2).map(r => r.short);
  const evolutionSummary = shiftedFromStart && top
    ? `Shifted from startup picks toward ${top.label}`
    : rising.length
      ? `Trending up now: ${rising.join(' & ')}`
      : top
        ? `Focused on ${top.label}`
        : brandText('Pick starting interests or explore sections so NOVA learns.');
  return { profile, ranked, top, totalScore, shiftedFromStart, evolutionSummary };
}

/** Scores an item (quote, fact, glossary term) against active interest topics & saved/copied keywords. */
export function scoreItemRelevance(text: string, tag: string, snap: ReturnType<typeof getInterestSnapshot>): number {
  if (!snap.profile.enabled || !snap.totalScore) return 0;
  let score = 0;
  const tagTopic = THEME_TO_TOPIC[tag];
  if (tagTopic) {
    const match = snap.ranked.find(r => r.id === tagTopic);
    if (match && match.score > 0) score += match.score * 2;
  }
  const low = (text + ' ' + tag).toLowerCase();
  for (const r of snap.ranked.slice(0, 3)) {
    if (r.score <= 0) continue;
    const meta = INTEREST_TOPICS.find(m => m.id === r.id);
    if (meta?.keywords.test(low)) score += r.score;
  }
  for (const kw of snap.profile.keywords) {
    if (kw && low.includes(kw)) score += 6;
  }
  return score;
}

/** Picks personalized notification title/body/target based on what NOVA learned about the user. */
export function buildPersonalizedNudge(): {
  title: string;
  body: string;
  moduleId: string;
  target?: string;
  topicLabel: string;
} {
  const snap = getInterestSnapshot();
  const top = snap.top;
  if (!snap.profile.enabled || !top) {
    return {
      title: brandText('Explore Today’s Picks in NOVA'),
      body: 'We queued fresh quotes, science facts, and quick challenges tailored for your study session.',
      moduleId: 'home',
      topicLabel: 'General Discovery',
    };
  }
  const kwHint = snap.profile.keywords[0];
  const map: Record<InterestTopicId, { title: string; body: string }> = {
    computing: {
      title: 'Computing & Python Sprint Ready',
      body: `We noticed your interest in CS & Python${kwHint ? ` (${kwHint})` : ''}. Try a 3-minute coding challenge now.`,
    },
    physics: {
      title: 'Physics & Space Quick Recap',
      body: `We matched wave, circuit & formula drills to your saved Physics interests${kwHint ? ` (${kwHint})` : ''}.`,
    },
    math: {
      title: 'Math & Speed Calculation Challenge',
      body: `We prepared Vedic shortcuts and calculus drills aligned with your top Math focus${kwHint ? ` (${kwHint})` : ''}.`,
    },
    world: {
      title: 'History & World Atlas Discovery',
      body: `We picked a new map milestone and Capitals Blitz round based on what you explore most.`,
    },
    languages: {
      title: 'Curated Quotes & Reading Note',
      body: `We matched fresh quotes, vocabulary, and grammar sparks from what you saved and copied.`,
    },
    cyber: {
      title: 'Cyber Defense Lab Scenario',
      body: `We lined up a fresh phishing, SQLi & hashing simulation matched to your Cybersecurity activity.`,
    },
    faith: {
      title: 'Reflective Verse & Character Note',
      body: `We selected a calm reflection and ethical insight matched to your Faith & Ethics focus.`,
    },
  };
  const copy = map[top.id];
  return {
    title: copy.title,
    body: copy.body,
    moduleId: top.moduleId,
    target: top.target,
    topicLabel: top.label,
  };
}
