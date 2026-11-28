// Phase 3 Upgrade 2 smoke test: streaks, heat, month grid, goal pace, weekly summary, templates.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const S = await import('../src/lib/lifeStats.ts');
const { LIFE_TEMPLATES } = await import('../src/data/knowledge/lifeTemplates.ts');
const T = '2026-11-21'; // Saturday

// Streaks
const checks = { '2026-11-21': ['a'], '2026-11-20': ['a'], '2026-11-19': ['a'], '2026-11-17': ['a'], '2026-11-16': ['a'], '2026-11-15': ['a'], '2026-11-14': ['a'], '2026-11-18': ['b'] };
assert.deepEqual(S.routineStreak(checks, 'a', T), { current: 3, best: 4, doneToday: true });
assert.equal(S.routineStreak({ '2026-11-20': ['a'], '2026-11-19': ['a'] }, 'a', T).current, 2, 'streak survives an unchecked today');
assert.equal(S.routineStreak({ '2026-11-19': ['a'] }, 'a', T).current, 0, 'streak breaks after a missed full day');
assert.equal(S.routineStreak({}, 'a', T).best, 0);
assert.equal(S.routineStreak({ '2026-11-17': ['a'], '2026-11-16': ['a'], '2026-11-15': ['a'], '2026-11-14': ['a'] }, 'a', T).best, 4);
const heat = S.routineHeat(checks, 'a', T, 7);
assert.equal(heat.length, 7); assert.equal(heat.at(-1).date, T); assert.equal(heat.at(-1).done, true); assert.equal(heat[3].done, false); assert.equal(heat[4].done, true);

// Dates / grid
assert.equal(S.weekStart(T), '2026-11-16');
assert.equal(S.weekStart('2026-11-16'), '2026-11-16');
assert.equal(S.shiftDay('2026-12-31', 1), '2027-01-01');
const g = S.monthGrid(2026, 10); // Nov 2026 starts Sunday
assert.ok(g.every(w => w.length === 7));
assert.equal(g[0].filter(Boolean).length, 1); assert.equal(g[0][6], '2026-11-01');
assert.equal(g.flat().filter(Boolean).length, 30);
assert.equal(S.monthGrid(2028, 1).flat().filter(Boolean).length, 29, 'leap February');
assert.equal(S.monthGrid(2026, 8)[0][1], '2026-09-01', 'Sept 2026 starts Tuesday');

// Goal pace
assert.equal(S.goalPace({ target: 5, progress: 5 }, T).state, 'done');
assert.equal(S.goalPace({ target: 5, progress: 1 }, T).state, 'no-date');
assert.equal(S.goalPace({ target: 5, progress: 1, due: '2026-11-01' }, T).state, 'overdue');
const p = S.goalPace({ target: 12, progress: 2, due: '2026-12-05' }, T);
assert.deepEqual([p.state, p.remaining, p.daysLeft, p.perWeek], ['active', 10, 14, 5]);
assert.equal(S.goalPace({ target: 3, progress: 0, due: T }, T).perWeek, 3, 'due today never divides by zero (whole remainder is due now)');

// Weekly summary: only logged data counts; undated completions are ignored
const w = S.weeklySummary({
  today: T, routines: [{ id: 'a', title: 'Walk' }, { id: 'b', title: 'Read' }], checks,
  projects: [{ tasks: [{ title: 'Done this week', done: true, doneAt: '2026-11-18' }, { title: 'Old', done: true, doneAt: '2026-11-01' }, { title: 'Legacy done', done: true }, { title: 'Open', done: false }] }],
  sessions: [{ minutes: 30, date: '2026-11-17' }, { minutes: 45, date: '2026-11-21' }, { minutes: 99, date: '2026-11-10' }],
});
assert.equal(w.start, '2026-11-16'); assert.equal(w.daysElapsed, 6);
assert.equal(w.routineOpportunities, 12); assert.equal(w.routineChecks, 6); // a: 16,17,19,20,21 + b: 18
assert.deepEqual(w.actionsCompleted, ['Done this week']);
assert.equal(w.studyMinutes, 75);
assert.equal(w.bestStreak.title, 'Walk');
assert.equal(S.weeklySummary({ today: T, routines: [], checks: {}, projects: [], sessions: [] }).routineRate, 0);

// Templates: valid, additive content
const ids = new Set(LIFE_TEMPLATES.map(t => t.id));
assert.equal(ids.size, LIFE_TEMPLATES.length); assert.ok(LIFE_TEMPLATES.length >= 8);
for (const t of LIFE_TEMPLATES) { assert.ok(t.title && t.why && t.blurb); assert.ok(t.actions.length >= 5, t.id); assert.ok(t.actions.every(a => a.title && (a.offsetDays ?? 0) >= 0 && (a.offsetDays ?? 0) <= 60)); }

// Wiring + safety
const life = fs.readFileSync(new URL('../src/modules/LifeOS.tsx', import.meta.url), 'utf8');
const stats = fs.readFileSync(new URL('../src/lib/lifeStats.ts', import.meta.url), 'utf8');
assert.ok(!/localStorage|lsSet|lsGet/.test(stats));
for (const needle of ['MonthCalendar', 'TemplatePicker', 'WeeklyStats', 'routineStreak', 'goalPace', 'doneAt']) assert.ok(life.includes(needle), needle);
assert.ok(!/nova_(?:streaks|calendar|templates)/.test(life), 'no new storage keys');
console.log('Life stats smoke test passed.');
