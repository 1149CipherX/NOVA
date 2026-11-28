import { lsGet, lsSet } from './storage';
import { uid } from './utils';
import type { SrsCard } from './srs';
import { cleanAuthor, type Fact, type Quote } from '@/data/knowledge/dailyInspire';

const KEY = 'nova_srs_cards';

function push(subject: string, front: string, back: string): 'added' | 'exists' {
  const cards = lsGet<SrsCard[]>(KEY, []);
  if (cards.some(c => c.front === front)) return 'exists';
  const now = new Date().toISOString();
  lsSet(KEY, [...cards, { id: uid(), subject, front, back, ease: 2.5, interval: 0, reps: 0, lapses: 0, due: now, created: now }]);
  return 'added';
}

/** A quote becomes a "who said it?" card. Only quotes with a clear, single author qualify. */
export function quoteToReview(q: Quote): 'added' | 'exists' | 'unsuitable' {
  const author = cleanAuthor(q);
  if (!author) return 'unsuitable';
  return push('Quotes', `Who said: “${q.text}”`, author);
}

/** A fact becomes a "complete the topic" card: topic on the front, full fact on the back. */
export function factToReview(f: Fact): 'added' | 'exists' {
  return push('Facts', `Recall a fact about ${f.topic}: “${f.text.split(/[.,;:]/)[0]}…”`, f.text);
}
