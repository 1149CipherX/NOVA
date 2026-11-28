// Content integrity checks for the bundled study data.
// Runs locally on already-loaded data — no network, no writes.
import { SUBJECTS } from '@/data/subjects/study';

export interface ContentIssue { subject: string; kind: string; detail: string }
export interface ContentStats {
  subjects: number;
  units: number;
  outcomes: number;
  mcqs: number;
  shortQ: number;
  longQ: number;
}
export interface ContentAudit { ok: boolean; issues: ContentIssue[]; stats: ContentStats }

const normStem = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

/** Validates the shape, explanations, and normalized uniqueness of every bundled question. */
export function auditContent(): ContentAudit {
  const issues: ContentIssue[] = [];
  const stats: ContentStats = { subjects: SUBJECTS.length, units: 0, outcomes: 0, mcqs: 0, shortQ: 0, longQ: 0 };

  for (const subject of SUBJECTS) {
    const label = subject.name || subject.id;
    if (!subject.units.length) issues.push({ subject: label, kind: 'units', detail: 'has no units' });

    stats.units += subject.units.length;
    stats.mcqs += subject.mcqs.length;
    stats.shortQ += subject.shortQ.length;
    stats.longQ += subject.longQ.length;

    subject.units.forEach((unit, index) => {
      stats.outcomes += unit.outcomes?.length ?? 0;
      if (!unit.points.length) issues.push({ subject: label, kind: 'unit', detail: `unit ${index + 1} has no notes` });
    });

    const seen = new Set<string>();
    const seenNorm = new Set<string>();
    subject.mcqs.forEach((mcq, index) => {
      const at = `MCQ ${index + 1}`;
      if (!mcq.q.trim()) issues.push({ subject: label, kind: 'mcq', detail: `${at} has an empty question` });
      if (seen.has(mcq.q)) issues.push({ subject: label, kind: 'mcq', detail: `${at} duplicates an earlier question` });
      seen.add(mcq.q);
      const nk = normStem(mcq.q);
      if (nk && seenNorm.has(nk)) issues.push({ subject: label, kind: 'mcq', detail: `${at} duplicates an earlier question stem` });
      seenNorm.add(nk);
      if (mcq.o.length !== 4) issues.push({ subject: label, kind: 'mcq', detail: `${at} has ${mcq.o.length} options (expected 4)` });
      if (!Number.isInteger(mcq.a) || mcq.a < 0 || mcq.a >= mcq.o.length) {
        issues.push({ subject: label, kind: 'mcq', detail: `${at} has answer index ${mcq.a} outside its options` });
      }
      if (new Set(mcq.o.map(o => o.trim().toLowerCase())).size !== mcq.o.length) {
        issues.push({ subject: label, kind: 'mcq', detail: `${at} repeats an option` });
      }
      if (mcq.o.some(o => !o.trim())) issues.push({ subject: label, kind: 'mcq', detail: `${at} has an empty option` });
      if (!mcq.why || !mcq.why.trim()) issues.push({ subject: label, kind: 'mcq', detail: `${at} is missing an answer explanation` });
    });

    for (const key of ['shortQ', 'longQ'] as const) {
      const seenQ = new Set<string>();
      const seenQNorm = new Set<string>();
      subject[key].forEach((q, index) => {
        if (!q.trim()) issues.push({ subject: label, kind: key, detail: `${key} ${index + 1} is empty` });
        if (seenQ.has(q)) issues.push({ subject: label, kind: key, detail: `${key} ${index + 1} duplicates an earlier question` });
        seenQ.add(q);
        const nk = normStem(q);
        if (nk && seenQNorm.has(nk)) issues.push({ subject: label, kind: key, detail: `${key} ${index + 1} repeats an earlier normalized prompt` });
        seenQNorm.add(nk);
      });
    }
  }

  return { ok: issues.length === 0, issues, stats };
}
