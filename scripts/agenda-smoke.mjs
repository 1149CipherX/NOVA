// Phase 3 agenda smoke test. agenda.ts is dependency-free; Node >= 22.18 runs it directly.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const { buildAgenda, addDays, isDateKey, toDateKey } = await import('../src/lib/agenda.ts');
const life = fs.readFileSync(new URL('../src/modules/LifeOS.tsx', import.meta.url), 'utf8');
const lib = fs.readFileSync(new URL('../src/lib/agenda.ts', import.meta.url), 'utf8');

const T = '2026-11-21';
assert.equal(addDays(T, 1), '2026-11-22');
assert.equal(addDays('2026-12-31', 1), '2027-01-01');
assert.equal(addDays('2027-03-01', -1), '2027-02-28');
assert.ok(isDateKey('2026-02-28') && !isDateKey('2026-02-30') && !isDateKey('') && !isDateKey(undefined) && !isDateKey('21/11/2026'));

const at = (d, h = 9) => `${d}T${String(h).padStart(2, '0')}:30:00`;
const a = buildAgenda({
  studyTasks: [
    { id: 's1', title: 'Late essay', due: '2026-11-19', priority: 'High', done: false },
    { id: 's2', title: 'Finished', due: T, done: true },
    { id: 's3', title: 'Today study', due: T, priority: 'Low', done: false },
    { id: 's4', title: 'Bad date', due: 'soon', done: false },
  ],
  projects: [{ id: 'p1', title: 'Portfolio', tasks: [
    { id: 't1', title: 'Draft intro', done: false, due: T, priority: 'High' },
    { id: 't2', title: 'Pick photos', done: false, due: '2026-11-25' },
    { id: 't3', title: 'Someday', done: false },
    { id: 't4', title: 'Done already', done: true, due: T },
    { id: 't5', title: 'Far future', done: false, due: '2026-12-30' },
  ] }],
  goals: [
    { id: 'g1', title: 'Read 12 books', target: 12, progress: 3, due: '2026-11-23' },
    { id: 'g2', title: 'Complete goal', target: 5, progress: 5, due: '2026-11-23' },
    { id: 'g3', title: 'No date', target: 5, progress: 1 },
  ],
  reminders: [
    { id: 'r1', title: 'Call', at: at(T, 15) },
    { id: 'r2', title: 'Fired', at: at(T, 8), fired: true },
    { id: 'r3', title: 'Invalid', at: 'not a date' },
    { id: 'r4', title: 'Tomorrow', at: at('2026-11-22') },
    { id: 'r5', title: 'Stale reminder', at: at('2026-11-10') },
  ],
}, T);

assert.deepEqual(a.overdue.map(i => i.title), ['Late essay'], 'overdue = past-dated open items; stale reminders excluded');
assert.equal(a.dueToday[0].title, 'Call', 'timed reminders sort before untimed items on the same day');
assert.ok(a.dueToday.some(i => i.title === 'Draft intro') && a.dueToday.some(i => i.title === 'Today study'));
assert.ok(a.dueToday.findIndex(i => i.title === 'Draft intro') < a.dueToday.findIndex(i => i.title === 'Today study'), 'higher priority first');
assert.ok(!JSON.stringify(a).includes('Finished') && !JSON.stringify(a).includes('Done already') && !JSON.stringify(a).includes('Complete goal') && !JSON.stringify(a).includes('Fired') && !JSON.stringify(a).includes('Invalid') && !JSON.stringify(a).includes('Bad date'));
assert.deepEqual(a.upcoming.map(d => d.date), ['2026-11-22', '2026-11-23', '2026-11-25']);
assert.ok(!JSON.stringify(a).includes('Far future'), '7-day horizon respected');
assert.deepEqual(a.undated.map(i => i.title), ['Someday'], 'only undated Life OS actions are listed as undated');
assert.equal(a.counts.overdue, 1);
assert.equal(a.counts.upcoming, 3);

// Robustness: empty / malformed inputs must not throw.
assert.equal(buildAgenda({}, T).counts.today, 0);
assert.doesNotThrow(() => buildAgenda({ projects: [{ id: 'x', title: 'x' }], studyTasks: [null], goals: [undefined], reminders: [null] }, T));
assert.equal(toDateKey(new Date(2026, 10, 21)), T);

// Wiring + data-safety guarantees.
assert.match(lib, /never writes/i);
assert.ok(!/localStorage|lsSet|lsGet/.test(lib), 'agenda lib must not touch storage');
assert.match(life, /buildAgenda\(/);
assert.match(life, /'nova_life_os_v1'/);
assert.match(life, /'nova_study_tasks'/);
assert.match(life, /'nova_reminders'/);
assert.ok(!/nova_(?:agenda|unified_tasks)/.test(life), 'no new task store');
assert.match(life, /due\?: string; priority\?: Priority/, 'new action fields are optional (backward compatible)');
console.log('Phase 3 agenda smoke test passed.');
