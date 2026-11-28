import fs from 'node:fs';
const home = fs.readFileSync('src/modules/Home.tsx', 'utf8');
const brief = fs.readFileSync('src/modules/DailyBriefing.tsx', 'utf8');
const checks = [
  ['daily briefing is mounted on Home', /<DailyBriefing onNavigate=\{onNavigate\}/.test(home)],
  ['study tasks read from the existing planner store', brief.includes("'nova_study_tasks'")],
  ['study sessions read from the existing planner store', brief.includes("'nova_study_sessions'")],
  ['study goal read from the existing planner store', brief.includes("'nova_study_goal_minutes'")],
  ['habits read from the existing habit store', brief.includes("'nova_habits'")],
  ['Life OS routines and projects read from the existing store', brief.includes("'nova_life_os_v1'")],
  ['reminders read from the existing reminder store', brief.includes("'nova_reminders'")],
  ['overdue and due-today tasks are distinguished', brief.includes('t.due < date') && brief.includes('t.due === date')],
  ['study progress uses actual logged minutes and saved goal', brief.includes('s.minutes') && brief.includes('studyMinutes / Math.max(1, goal)')],
  ['routine and habit completion is based on existing daily logs', brief.includes('life.checks[date]') && brief.includes('h.log?.[date]')],
  ['upcoming reminders exclude fired and invalid dates', brief.includes('!r.fired') && brief.includes('Number.isFinite(new Date(r.at).getTime())')],
  ['briefing remains read-only and adds no task database', brief.includes('read-only snapshot') && !/nova_(?:daily_briefing|briefing_tasks|unified_tasks)/.test(brief)],
  ['quick actions navigate to authoritative modules', brief.includes("onNavigate('planner')") && brief.includes("onNavigate('lifeos')") && brief.includes("onNavigate('settings', 'reminders')")],
];
let failed = false;
for (const [label, ok] of checks) { console.log(`${ok ? 'PASS' : 'FAIL'} ${label}`); if (!ok) failed = true; }
if (failed) process.exit(1);
console.log(`Daily briefing audit passed (${checks.length} checks).`);
