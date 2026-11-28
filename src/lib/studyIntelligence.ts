// Cross-module academic intelligence & workflow automation (100% local, reads/writes authoritative keys).
import { SUBJECTS } from '@/data/subjects/study';
import { dueCards, retentionStats, type SrsCard } from './srs';
import { getSettings, lsGet, lsSet } from './storage';
import { dayKey, daysUntil, toast, uid } from './utils';

export interface SmartStudyAction {
  title: string;
  subtitle: string;
  module: string;
  target?: string;
}

export interface SmartStudyRecommendation {
  id: string;
  badge: string;
  title: string;
  reason: string;
  module: string;
  target?: string;
  priority: 'High' | 'Normal';
}

export interface SmartPrescription {
  weakSubjects: { id: string; name: string; avgPct: number | null; misses: number; priority: number }[];
  dueCardCount: number;
  openTaskCount: number;
  daysToExam: number;
  recommendedMinutes: number;
  chapterCompletedPct: number;
  crossModuleReadinessPct: number;
  topAction: SmartStudyAction;
  recommendations: SmartStudyRecommendation[];
  suggestedTasks: { title: string; subject: string; priority: 'High' | 'Normal' | 'Low' }[];
}

interface StoredExamSummary { subject?: string; pct?: number }
interface StoredMistake { subject?: string }
interface StoredTask { id: string; title: string; subject: string; due: string; priority: 'High' | 'Normal' | 'Low'; done: boolean; created: string }

/** Computes multi-signal local study recommendations from exams, mistakes, chapters, SLO mastery, SRS retention & skills. */
export function computeSmartStudyPrescription(): SmartPrescription {
  const settings = getSettings();
  const examResults = lsGet<StoredExamSummary[]>('nova_exam_result', []);
  const mistakes = lsGet<StoredMistake[]>('nova_examprep_mistakes', []);
  const cards = lsGet<SrsCard[]>('nova_srs_cards', []);
  const tasks = lsGet<StoredTask[]>('nova_study_tasks', []);
  const chapterProgress = lsGet<Record<string, boolean>>('nova_chapter_progress', {});
  const sloMastery = lsGet<Record<string, number>>('nova_slo_mastery_v1', {});
  const pyDone = lsGet<string[]>('nova_python_done', []);
  const formulaFavs = lsGet<string[]>('nova_formula_favourites', []);

  const stats = new Map<string, { id: string; name: string; sum: number; n: number; misses: number; uncompletedUnits: number; shakySlos: number }>();
  const resolveSub = (raw: string) => SUBJECTS.find(s => s.id === raw || s.name.toLowerCase() === raw.toLowerCase() || s.short.toLowerCase() === raw.toLowerCase());

  let totalUnits = 0;
  let completedUnits = 0;
  for (const s of SUBJECTS) {
    let subDone = 0;
    for (const u of s.units) {
      totalUnits++;
      if (chapterProgress[`${s.id}::${u.title}`]) {
        completedUnits++;
        subDone++;
      }
    }
    stats.set(s.id, {
      id: s.id,
      name: s.name,
      sum: 0,
      n: 0,
      misses: 0,
      uncompletedUnits: Math.max(0, s.units.length - subDone),
      shakySlos: 0,
    });
  }

  for (const [k, level] of Object.entries(sloMastery)) {
    if (level !== 1) continue;
    const subId = k.split('::')[0] || k.split(':')[0] || '';
    const cur = stats.get(subId);
    if (cur) cur.shakySlos += 1;
  }

  for (const r of examResults) {
    if (!r?.subject || typeof r.pct !== 'number') continue;
    const matched = resolveSub(r.subject);
    const id = matched?.id ?? r.subject;
    const name = matched?.name ?? r.subject;
    const cur = stats.get(id) ?? { id, name, sum: 0, n: 0, misses: 0, uncompletedUnits: 0, shakySlos: 0 };
    cur.sum += r.pct;
    cur.n += 1;
    stats.set(id, cur);
  }
  for (const m of mistakes) {
    if (!m?.subject) continue;
    const matched = resolveSub(m.subject);
    const id = matched?.id ?? m.subject;
    const name = matched?.name ?? m.subject;
    const cur = stats.get(id) ?? { id, name, sum: 0, n: 0, misses: 0, uncompletedUnits: 0, shakySlos: 0 };
    cur.misses += 1;
    stats.set(id, cur);
  }

  const weakSubjects = [...stats.values()]
    .map(s => ({
      id: s.id,
      name: s.name,
      avgPct: s.n ? Math.round(s.sum / s.n) : null,
      misses: s.misses,
      shakySlos: s.shakySlos,
      uncompletedUnits: s.uncompletedUnits,
      priority: (s.n ? 100 - s.sum / s.n : 12) + s.misses * 8 + s.shakySlos * 5 + (s.uncompletedUnits > 0 ? 4 : 0),
    }))
    .filter(x => (x.avgPct !== null && x.avgPct < 75) || x.misses > 0 || x.shakySlos > 0)
    .sort((a, b) => b.priority - a.priority)
    .slice(0, 3);

  const dueCardCount = dueCards(cards).length;
  const srsRet = retentionStats(cards);
  const openTaskCount = tasks.filter(t => !t.done).length;
  const daysToExam = daysUntil(settings.examDate);
  const recommendedMinutes = daysToExam <= 30 ? 150 : daysToExam <= 90 ? 120 : 90;
  const chapterCompletedPct = totalUnits > 0 ? Math.round((completedUnits / totalUnits) * 100) : 0;

  const avgExam = examResults.length
    ? Math.round(examResults.reduce((s, r) => s + (typeof r.pct === 'number' ? r.pct : 0), 0) / examResults.length)
    : null;
  const srsHealthPct = cards.length ? Math.round(((cards.length - dueCardCount) / cards.length) * 100) : null;
  const readinessParts = [chapterCompletedPct, ...(avgExam !== null ? [avgExam] : []), ...(srsHealthPct !== null ? [srsHealthPct] : [])];
  const crossModuleReadinessPct = Math.round(readinessParts.reduce((a, b) => a + b, 0) / readinessParts.length);

  let topAction: SmartStudyAction;
  if (dueCardCount >= 5) {
    topAction = { title: `Clear ${dueCardCount} due SRS cards`, subtitle: `${srsRet.mature} mature · spaced repetition prevents forgetting curves`, module: 'review' };
  } else if (weakSubjects.length > 0) {
    const w = weakSubjects[0];
    const reasons = [
      w.avgPct !== null ? `Recent avg ${w.avgPct}%` : '',
      w.misses > 0 ? `${w.misses} logged mistake${w.misses === 1 ? '' : 's'}` : '',
      w.shakySlos > 0 ? `${w.shakySlos} developing SLO${w.shakySlos === 1 ? '' : 's'}` : '',
    ].filter(Boolean);
    topAction = {
      title: `Drill ${w.name}`,
      subtitle: reasons.join(' · ') || 'Target +10% chapter mastery',
      module: 'subjects',
      target: SUBJECTS.some(s => s.id === w.id) ? w.id : undefined,
    };
  } else {
    topAction = { title: 'Run 15-question Daily Diagnostic', subtitle: 'Builds a real accuracy baseline across ICS subjects', module: 'exam' };
  }

  const recommendations: SmartStudyRecommendation[] = [];
  if (weakSubjects[0]) {
    const w = weakSubjects[0];
    recommendations.push({
      id: `rec-weak-${w.id}`,
      badge: 'Weak Signal',
      title: `Strengthen ${w.name}`,
      reason: [
        w.avgPct !== null ? `Exam avg ${w.avgPct}%` : '',
        w.misses > 0 ? `${w.misses} mistakes` : '',
        w.shakySlos > 0 ? `${w.shakySlos} developing SLOs` : '',
      ].filter(Boolean).join(' · '),
      module: SUBJECTS.some(s => s.id === w.id) ? 'subjects' : 'examprep',
      target: SUBJECTS.some(s => s.id === w.id) ? w.id : undefined,
      priority: 'High',
    });
  }
  if (dueCardCount > 0) {
    recommendations.push({
      id: 'rec-srs-due',
      badge: 'Memory Curve',
      title: `Review ${Math.min(25, dueCardCount)} due flashcards`,
      reason: `${dueCardCount} cards due now · Avg ease ${(srsRet.avgEase || 2.5).toFixed(2)}`,
      module: 'review',
      priority: dueCardCount >= 8 ? 'High' : 'Normal',
    });
  }
  if (formulaFavs.length > 0 || recommendations.length < 2) {
    recommendations.push({
      id: 'rec-formulas-arena',
      badge: 'Cross-Module',
      title: 'Formula Vault Recall Sprint',
      reason: formulaFavs.length ? `${formulaFavs.length} pinned formulas ready for quick Recall/Apply testing` : 'Pair Physics & Math units with 2-minute formula retrieval',
      module: 'formulas',
      target: 'arena',
      priority: 'Normal',
    });
  }
  if (Array.isArray(pyDone) && pyDone.length < 10 && recommendations.length < 3) {
    recommendations.push({
      id: 'rec-python-bridge',
      badge: 'ICS Skill',
      title: 'Practice 1 Python Exercise',
      reason: `${pyDone.length} completed so far — coding fluency supports CS HSSC-II logic`,
      module: 'pythonlab',
      priority: 'Normal',
    });
  }

  const suggestedTasks: SmartPrescription['suggestedTasks'] = [];
  if (weakSubjects[0]) {
    suggestedTasks.push({
      title: `Revise weak unit & solved examples in ${weakSubjects[0].name}`,
      subject: SUBJECTS.some(s => s.id === weakSubjects[0].id) ? weakSubjects[0].id : 'physics',
      priority: 'High',
    });
  }
  if (dueCardCount > 0) {
    suggestedTasks.push({
      title: `Complete ${Math.min(25, dueCardCount)} due Review flashcards`,
      subject: 'cs',
      priority: 'Normal',
    });
  }
  if (suggestedTasks.length < 2) {
    suggestedTasks.push({
      title: 'Attempt 1 timed FBISE 17Q Mock Paper & log mistakes',
      subject: weakSubjects[0]?.id && SUBJECTS.some(s => s.id === weakSubjects[0].id) ? weakSubjects[0].id : 'math',
      priority: 'Normal',
    });
  }

  return {
    weakSubjects: weakSubjects.map(({ id, name, avgPct, misses, priority }) => ({ id, name, avgPct, misses, priority })),
    dueCardCount,
    openTaskCount,
    daysToExam,
    recommendedMinutes,
    chapterCompletedPct,
    crossModuleReadinessPct,
    topAction,
    recommendations: recommendations.slice(0, 3),
    suggestedTasks,
  };
}

/** Deduplicated helper turning missed exam/quiz MCQs directly into SM-2 Review flashcards. */
export function syncMissedQuestionsToSrs(
  subjectName: string,
  missed: { question: string; correct: string; why?: string }[],
): number {
  if (!missed.length) return 0;
  const current = lsGet<SrsCard[]>('nova_srs_cards', []);
  const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, ' ');
  const existing = new Set(current.map(c => `${c.subject.toLowerCase()}::${norm(c.front)}`));
  const now = new Date().toISOString();
  const toAdd: SrsCard[] = [];
  for (const item of missed) {
    const k = `${subjectName.toLowerCase()}::${norm(item.question)}`;
    if (existing.has(k)) continue;
    existing.add(k);
    toAdd.push({
      id: uid(),
      subject: subjectName,
      front: item.question,
      back: `Correct answer: ${item.correct}${item.why ? `\n\nExplanation: ${item.why}` : ''}`,
      ease: 2.5,
      interval: 0,
      reps: 0,
      lapses: 0,
      due: now,
      created: now,
    });
  }
  if (toAdd.length > 0) {
    lsSet('nova_srs_cards', [...toAdd, ...current].slice(0, 2000));
  }
  return toAdd.length;
}

/** Idempotently appends today's smart tasks directly into authoritative `nova_study_tasks`. */
export function generateSmartTasksForToday(): { added: number; totalOpen: number } {
  const rx = computeSmartStudyPrescription();
  const today = dayKey();
  const current = lsGet<StoredTask[]>('nova_study_tasks', []);
  const existingOpen = new Set(current.filter(t => !t.done).map(t => t.title.toLowerCase()));
  const additions: StoredTask[] = [];
  for (const s of rx.suggestedTasks) {
    if (existingOpen.has(s.title.toLowerCase())) continue;
    existingOpen.add(s.title.toLowerCase());
    additions.push({
      id: uid(),
      title: s.title,
      subject: s.subject,
      due: today,
      priority: s.priority,
      done: false,
      created: today,
    });
  }
  if (additions.length > 0) {
    lsSet('nova_study_tasks', [...additions, ...current]);
    toast(`Added ${additions.length} smart task${additions.length === 1 ? '' : 's'}`, { body: 'Generated from your live weak areas & due SRS queue.' });
  } else {
    toast('Today’s smart plan is already queued');
  }
  return { added: additions.length, totalOpen: current.filter(t => !t.done).length + additions.length };
}
