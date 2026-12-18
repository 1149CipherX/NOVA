// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · EXAM SEASON MODES, DATE SHEET & STUDY NOTIFICATIONS TO OTHERS
// ═════════════════════════════════════════════════════════════════════════════
import { nativeShareText, openExternalUrl } from './androidBridge';
import { addReminder, firePhaseNotification } from './reminders';
import { getSettings, lsGet, lsSet, saveSettings, type ExamSeasonMode } from './storage';
import { brandText } from './brand';
import { dayKey, daysUntil, uid } from './utils';

export interface DateSheetEntry {
  id: string;
  subject: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM (24h)
  note?: string;
}

export type StudyNoticeRecipient = 'parents' | 'friends' | 'study-group';

export interface ExamPhaseMeta {
  id: ExamSeasonMode;
  label: string;
  shortLabel: string;
  badge: string;
  tagline: string;
  studyFocusHint: string;
  accent: string;
  notificationTitle: string;
  notificationBody: string;
  defaultTarget: string;
}

export const EXAM_PHASE_LIST: ExamPhaseMeta[] = [
  {
    id: 'exams-near',
    label: 'Exams Are Near',
    shortLabel: 'Exams Near',
    badge: 'Find Date Sheet',
    tagline: 'Search official FBISE date sheet, build your exam schedule & lock weak chapters.',
    studyFocusHint: 'Lock paper dates, verify curriculum scheme & start daily mock blocks.',
    accent: '#f59e0b',
    notificationTitle: 'Exams Are Near · Find Your Date Sheet',
    notificationBody: 'Search the FBISE date sheet online, save your paper dates in Exam Prep, and sync Study Planner alerts.',
    defaultTarget: 'datesheet',
  },
  {
    id: 'grinding',
    label: 'Grinding Starts',
    shortLabel: 'Grinding',
    badge: 'Deep Sprint',
    tagline: 'Full study grind: focus mode, 50/10 Pomodoro blocks, SLO drills & quiet updates to others.',
    studyFocusHint: 'Silence distractions, clear open mistakes & notify family/friends of study hours.',
    accent: '#8b5cf6',
    notificationTitle: 'Grinding Starts · Deep Study Mode Active',
    notificationBody: 'Distractions down, high-yield SLO concepts & past papers up. Share your study status with family or peers.',
    defaultTarget: 'focus',
  },
  {
    id: 'during-exams',
    label: 'During Exams',
    shortLabel: 'In Exams',
    badge: 'Paper-to-Paper',
    tagline: 'Next-paper radar, rapid Formula Vault revision & auto "At Exam / Quiet Study" notices.',
    studyFocusHint: 'Revise formulas & open mistakes only — sleep early before tomorrow’s paper.',
    accent: '#ef4444',
    notificationTitle: 'During Exams · Next Paper Mode',
    notificationBody: 'Focused on the next paper on your date sheet. Keep notifications light and let others know when your paper starts.',
    defaultTarget: 'datesheet',
  },
  {
    id: 'done-results',
    label: 'Exams Done · Result Watch',
    shortLabel: 'Done · Results',
    badge: 'Web Search Result',
    tagline: 'Boards finished! Search when results are announced, set result-day alerts & tell everyone.',
    studyFocusHint: 'Great work finishing exams — run a live web search for official FBISE result dates.',
    accent: '#10b981',
    notificationTitle: 'Exams Done! When is the result?',
    notificationBody: 'Tap to run a web search for expected FBISE result dates or open the official result portal.',
    defaultTarget: 'results',
  },
];

export const EXAM_PHASE_BY_ID: Record<Exclude<ExamSeasonMode, 'off'>, ExamPhaseMeta> = {
  'exams-near': EXAM_PHASE_LIST[0],
  grinding: EXAM_PHASE_LIST[1],
  'during-exams': EXAM_PHASE_LIST[2],
  'done-results': EXAM_PHASE_LIST[3],
};

export const FBISE_OFFICIAL_PORTAL_URL = 'https://www.fbise.edu.pk/';
export const FBISE_RESULT_PORTAL_URL = 'https://www.fbise.edu.pk/';

export function currentExamYear(): number {
  const s = getSettings();
  const yr = Number((s.examDate || '').slice(0, 4));
  const nowYr = new Date().getFullYear();
  return Number.isFinite(yr) && yr >= 2025 && yr <= 2035 ? yr : nowYr;
}

export function getDateSheetPresets(): { label: string; query: string }[] {
  const yr = currentExamYear();
  return [
    { label: `FBISE HSSC-II Date Sheet ${yr}`, query: `FBISE HSSC-II annual date sheet ${yr}` },
    { label: `FBISE Date Sheet Official PDF`, query: `site:fbise.edu.pk HSSC date sheet ${yr}` },
    { label: `Federal Board Exam Schedule`, query: `Federal Board HSSC part 2 exam dates ${yr}` },
  ];
}

export function getResultSearchPresets(): { label: string; query: string }[] {
  const yr = currentExamYear();
  return [
    { label: `When is FBISE HSSC-II Result ${yr}?`, query: `FBISE HSSC-II annual result ${yr} expected date` },
    { label: `FBISE Result Gazette / Announcement`, query: `site:fbise.edu.pk HSSC result ${yr} date` },
    { label: `Federal Board Result Announcement`, query: `Federal Board HSSC part 2 result announcement date ${yr}` },
  ];
}

export function buildWebSearchUrl(query: string): string {
  return `https://duckduckgo.com/?q=${encodeURIComponent(query.trim())}`;
}

export function buildBrowserSearchTarget(query: string): string {
  return `search:${query.trim()}`;
}

export function getDateSheet(): DateSheetEntry[] {
  const raw = lsGet<DateSheetEntry[]>('nova_datesheet', []);
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(e => e && typeof e.id === 'string' && typeof e.subject === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(e.date))
    .map(e => ({
      id: e.id,
      subject: e.subject.trim() || 'Subject',
      date: e.date,
      time: /^\d{2}:\d{2}$/.test(e.time) ? e.time : '09:00',
      ...(e.note ? { note: e.note } : {}),
    }))
    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
}

export function saveDateSheet(entries: DateSheetEntry[]): DateSheetEntry[] {
  const sorted = [...entries].sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
  lsSet('nova_datesheet', sorted);
  const next = findNextPaper(sorted);
  const fallback = sorted[0];
  const syncDate = next?.date ?? fallback?.date;
  if (syncDate) {
    lsSet('nova_examprep_date', syncDate);
    const s = getSettings();
    if (s.examDate !== syncDate) saveSettings({ ...s, examDate: syncDate });
  }
  return sorted;
}

export function addDateSheetEntry(entry: Omit<DateSheetEntry, 'id'>): DateSheetEntry[] {
  const next = [...getDateSheet(), { ...entry, id: uid() }];
  return saveDateSheet(next);
}

export function removeDateSheetEntry(id: string): DateSheetEntry[] {
  return saveDateSheet(getDateSheet().filter(e => e.id !== id));
}

/** Finds the closest upcoming paper (`date >= today`) or returns null if all papers passed. */
export function findNextPaper(entries = getDateSheet()): DateSheetEntry | null {
  const today = dayKey();
  return entries.find(e => e.date >= today) ?? null;
}

/** Checks if at least one paper was recorded and all papers have finished. */
export function areAllDateSheetPapersDone(entries = getDateSheet()): boolean {
  if (!entries.length) return false;
  const today = dayKey();
  return entries.every(e => e.date < today);
}

/** Queues in-app + native reminders for every upcoming paper (morning 07:30 + evening before). */
export function scheduleDateSheetReminders(entries = getDateSheet()): number {
  const today = dayKey();
  let added = 0;
  for (const p of entries) {
    if (p.date < today) continue;
    const examMorning = new Date(`${p.date}T07:30:00`);
    if (examMorning.getTime() > Date.now() + 60000) {
      addReminder({
        title: `Exam Today: ${p.subject} (${p.time})`,
        body: `Roll number slip, pens & final Formula Vault glance before ${p.time}. Stay calm!`,
        at: examMorning.toISOString(),
        urgency: 'hard',
        moduleId: 'examprep',
        target: 'datesheet',
      });
      added++;
    }
    const eve = new Date(`${p.date}T20:00:00`);
    eve.setDate(eve.getDate() - 1);
    if (eve.getTime() > Date.now() + 60000) {
      addReminder({
        title: `Tomorrow’s Paper: ${p.subject}`,
        body: `Review open mistakes & sleep on time for tomorrow’s ${p.time} exam.`,
        at: eve.toISOString(),
        urgency: 'soft',
        moduleId: 'formulas',
        target: 'arena',
      });
      added++;
    }
  }
  return added;
}

const fmtIcsUtc = (d: Date): string => {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getUTCFullYear()}${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}T${p(d.getUTCHours())}${p(d.getUTCMinutes())}${p(d.getUTCSeconds())}Z`;
};
const escIcs = (s: string) => s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');

/** Generates an RFC 5545 .ics calendar file for every paper in the student's date sheet. */
export function buildDateSheetIcs(entries = getDateSheet()): string {
  const nowStamp = fmtIcsUtc(new Date());
  const events = entries.map(p => {
    const start = new Date(`${p.date}T${p.time || '09:00'}:00`);
    const end = new Date(start.getTime() + 3 * 3600000);
    return [
      'BEGIN:VEVENT',
      `UID:nova-paper-${p.id}@nova.local`,
      `DTSTAMP:${nowStamp}`,
      `DTSTART:${fmtIcsUtc(start)}`,
      `DTEND:${fmtIcsUtc(end)}`,
      `SUMMARY:${escIcs(`Exam: ${p.subject}`)}`,
      `DESCRIPTION:${escIcs(`${p.note ? p.note + ' · ' : ''}${brandText('Scheduled in NOVA Date Sheet')} (${p.time})`)}`,
      'BEGIN:VALARM',
      'TRIGGER:-PT90M',
      'ACTION:DISPLAY',
      `DESCRIPTION:${escIcs(`${p.subject} exam in 90 minutes`)}`,
      'END:VALARM',
      'END:VEVENT',
    ].join('\r\n');
  });
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    `PRODID:-//${brandText('NOVA Offline Hub')}//Exam Date Sheet//EN`,
    'CALSCALE:GREGORIAN',
    ...events,
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}

/** Generates study-centered status notifications to share with parents, friends, or study peers. */
export function buildStudyNoticeForOthers(
  phase: ExamSeasonMode,
  recipient: StudyNoticeRecipient,
  customNote = '',
): { title: string; text: string } {
  const settings = getSettings();
  const nextPaper = findNextPaper();
  const nextLabel = nextPaper
    ? `${nextPaper.subject} on ${nextPaper.date} at ${nextPaper.time}`
    : `upcoming exam (${settings.examDate})`;
  const dLeft = daysUntil(settings.examDate);
  const tail = customNote.trim() ? `\nNote: ${customNote.trim()}` : '';

  if (phase === 'exams-near') {
    if (recipient === 'friends') {
      return {
        title: 'Date Sheet Check · Exams Are Near',
        text: `Hey! Board exams are about ${dLeft} day(s) away. Have you seen the latest ${settings.bio || 'FBISE'} date sheet? Let's verify our paper dates and share weak topics to revise together.${tail}`,
      };
    }
    return {
      title: 'Study Update · Exams Are Near',
      text: `Assalamu Alaikum / Hi — my exams (${settings.bio || 'FBISE'}) are ~${dLeft} day(s) away. I am confirming my official date sheet and building my study schedule now.${tail}`,
    };
  }

  if (phase === 'grinding') {
    if (recipient === 'parents') {
      return {
        title: 'Study Grind Status · Deep Focus',
        text: `Starting my study grind block for ${nextLabel}. My phone notifications stay quiet during deep study sessions — I'll check in during my break!${tail}`,
      };
    }
    if (recipient === 'study-group') {
      return {
        title: 'Grinding Starts · Study Check-in',
        text: `Grinding mode ON for ${nextLabel}. Focusing on high-yield SLO concepts & past paper drills right now — ping me at break for a quick quiz check!${tail}`,
      };
    }
    return {
      title: 'Quiet Study Notice · Grinding Starts',
      text: `Heads up! I'm in Grinding Starts study mode for exams (${dLeft}d left). Replies will be delayed while I finish my revision block — catch up after!${tail}`,
    };
  }

  if (phase === 'during-exams') {
    if (recipient === 'parents') {
      return {
        title: `Exam Schedule Update · ${nextPaper?.subject ?? 'Next Paper'}`,
        text: `In Exam Week mode. Next paper: ${nextLabel}. Staying calm, doing light Formula Vault & mistake revision, and heading to sleep early.${tail}`,
      };
    }
    return {
      title: `During Exams · ${nextPaper?.subject ?? 'Quiet Mode'}`,
      text: `Currently in During Exams mode — next up is ${nextLabel}. Phone is on study/quiet until after the paper. Best of luck to everyone sitting exams!${tail}`,
    };
  }

  if (phase === 'done-results') {
    const query = (settings.examResultQuery || '').trim() || `FBISE HSSC-II annual result ${currentExamYear()} date`;
    return {
      title: 'Exams Done · Waiting for Result',
      text: `Alhamdulillah / Exams are finally done! I'm checking when results are expected ("${query}"). Will share as soon as official dates are out!${tail}`,
    };
  }

  return {
    title: brandText('NOVA Study Status'),
    text: brandText(`Studying with NOVA (${settings.bio || 'FBISE ICS'}). Next target date: ${settings.examDate} (${dLeft}d left).${tail}`),
  };
}

export async function sendStudyUpdateToOthers(
  phase: ExamSeasonMode,
  recipient: StudyNoticeRecipient,
  customNote = '',
): Promise<{ status: 'native' | 'web' | 'copied' | 'failed'; text: string }> {
  const payload = buildStudyNoticeForOthers(phase, recipient, customNote);
  const status = await nativeShareText({ title: payload.title, text: payload.text });
  return { status, text: payload.text };
}

/** Switches Exam Season Mode cleanly, optionally syncs Study Focus mode, and sends a phase notification. */
export function activateExamSeasonMode(
  mode: ExamSeasonMode,
  opts: { syncStudyFocus?: boolean; silent?: boolean } = {},
): ExamSeasonMode {
  const s = getSettings();
  const nextStudyFocus = opts.syncStudyFocus && (mode === 'grinding' || mode === 'during-exams');
  const restoreAllAfterExams = mode === 'done-results' && s.contentMode === 'study';
  saveSettings({
    ...s,
    examSeasonMode: mode,
    ...(nextStudyFocus
      ? { contentMode: 'study', focusMode: true }
      : restoreAllAfterExams
        ? { contentMode: 'all', focusMode: false }
        : {}),
  });

  if (!opts.silent && mode !== 'off') {
    const meta = EXAM_PHASE_BY_ID[mode];
    firePhaseNotification(meta.notificationTitle, meta.notificationBody, `nova-exam-phase-${mode}`, 'examprep', meta.defaultTarget);
  }
  return mode;
}

/** Suggests lifecycle transitions cleanly; only fires boot notification when `notify` is true. */
export function checkExamLifecycleAlerts(notify = false): { suggestedMode: ExamSeasonMode | null; reason: string } {
  const s = getSettings();
  const ds = getDateSheet();
  const today = dayKey();
  const notified = lsGet<Record<string, string>>('nova_exam_phase_notified', {});

  if (ds.length > 0 && areAllDateSheetPapersDone(ds)) {
    if (notify && notified.donePrompt !== today && s.examSeasonMode !== 'done-results') {
      lsSet('nova_exam_phase_notified', { ...notified, donePrompt: today });
      firePhaseNotification(
        'Exams Done? Check Result Date',
        'All saved date sheet papers have passed. Switch to Result Watch to search official FBISE result dates.',
        'nova-exam-done-check',
        'examprep',
        'results',
      );
    }
    return { suggestedMode: 'done-results', reason: 'All papers in your Date Sheet have passed.' };
  }

  const nextPaper = findNextPaper(ds);
  if (nextPaper) {
    const daysToNext = daysUntil(nextPaper.date);
    if (daysToNext <= 2) {
      return { suggestedMode: 'during-exams', reason: `${nextPaper.subject} is in ${daysToNext}d.` };
    }
  }

  const days = daysUntil(s.examDate);
  if (s.examDate && s.examDate < today) {
    return { suggestedMode: 'done-results', reason: `Saved exam date (${s.examDate}) has passed.` };
  }
  if (days <= 14) {
    return { suggestedMode: 'grinding', reason: `Only ${days} day(s) until ${s.examDate}.` };
  }
  if (days <= 45 && ds.length === 0) {
    return { suggestedMode: 'exams-near', reason: `${days} day(s) left — add your date sheet papers.` };
  }
  return { suggestedMode: null, reason: '' };
}

export async function openExternalWebSearch(query: string): Promise<void> {
  await openExternalUrl(buildWebSearchUrl(query));
}

/** Opens an online web search inside NOVA Browser, unlocking Study content filter if needed (unless purpose-locked). */
export function openInAppWebSearch(query: string, onNavigate: (moduleId: string, target?: string) => void): void {
  const s = getSettings();
  if (s.contentMode === 'study' && !s.purposeLock) {
    saveSettings({ ...s, contentMode: 'all', focusMode: false });
  }
  if (s.purposeLock && s.purposeLock !== 'online') {
    void openExternalWebSearch(query);
    return;
  }
  onNavigate('browser', buildBrowserSearchTarget(query));
}
