import fs from 'node:fs';
const activity = fs.readFileSync('src/modules/Activity.tsx', 'utf8');
const shell = fs.readFileSync('src/modules/SystemB.tsx', 'utf8');
const checks = [
  ['activity dashboard uses existing study task store', activity.includes("'nova_study_tasks'")],
  ['activity dashboard uses existing Life OS store', activity.includes("'nova_life_os_v1'")],
  ['activity dashboard uses existing habit store', activity.includes("'nova_habits'")],
  ['activity dashboard uses existing reminder store', activity.includes("'nova_reminders'")],
  ['study completion updates source task record', /setStudyTasks\(prev => prev\.map/.test(activity)],
  ['Life OS completion updates source project task', /projects: prev\.projects\.map/.test(activity)],
  ['habit completion updates source log', /log: \{ \.\.\.h\.log, \[date\]: !h\.log\[date\] \}/.test(activity)],
  ['Life OS routine completion updates source checks', /checks: \{ \.\.\.prev\.checks, \[date\]/.test(activity)],
  ['task reminder uses existing reminder engine', /addReminder\(\{/.test(activity)],
  ['activity tab is reachable in System & Habits', /id: 'activity', label: 'Activity'/.test(shell) && /tab === 'activity' && <ActivityHub/.test(shell)],
  ['dashboard does not introduce a duplicate task key', !/nova_activity_tasks|nova_unified_tasks/.test(activity)],
];
let failed = false;
for (const [label, ok] of checks) { console.log(`${ok ? 'PASS' : 'FAIL'} ${label}`); if (!ok) failed = true; }
if (failed) process.exit(1);
console.log(`Activity integration audit passed (${checks.length} checks).`);
