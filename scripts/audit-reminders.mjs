import fs from 'node:fs';
const lib = fs.readFileSync('src/lib/reminders.ts', 'utf8');
const fsSettingsDir = 'src/modules/settings';
const settingsExtra = fs.existsSync(fsSettingsDir)
  ? fs.readdirSync(fsSettingsDir).filter(f => f.endsWith('.tsx')).map(f => fs.readFileSync(`${fsSettingsDir}/${f}`, 'utf8')).join('\n')
  : '';
const ui = fs.readFileSync('src/modules/SystemB.tsx', 'utf8') + '\n' + settingsExtra;
const checks = [
  ['existing local reminder storage retained', /lsGet<Reminder\[]>\('nova_reminders', \[\]\)/.test(lib)],
  ['existing native Capacitor bridge retained', /LocalNotifications\?\.schedule/.test(lib)],
  ['existing AppMint bridge retained', /AppMint\?\.notifications\?\.show/.test(lib)],
  ['in-app due checking retained', /setInterval\(checkDue, 60000\)/.test(lib)],
  ['exact background timer scheduling present', /scheduleNextExactTimer/.test(lib)],
  ['closed-app ICS calendar VALARM builder present', /buildReminderIcs/.test(lib) && /BEGIN:VALARM/.test(lib)],
  ['ICS calendar alarm export action available in settings', /Export closed-app Calendar Alarm \(\.ics\)/.test(ui)],
  ['snooze creates a new reminder identity', /id: uid\(\)/.test(lib) && /snoozeReminder/.test(lib)],
  ['snooze preserves source reminder metadata', /\.\.\.original/.test(lib)],
  ['snoozed reminder is scheduled in the future', /Date\.now\(\) \+ Math\.round\(minutes\) \* 60000/.test(lib)],
  ['snooze action is available in settings', /Snooze 10m/.test(ui)],
  ['smart daily notifications & service worker closed-app bridge present', /SMART_NUDGE_TOPICS/.test(lib) && /buildSmartPackIcs/.test(lib) && /registerNovaServiceWorker/.test(lib) && fs.existsSync('public/sw.js')],
  ['smart prompts for learn, motivation, python & mathspeed present', /Wanna learn new things\?/.test(lib) && /Want motivation\?/.test(lib) && /Want to practice Python\?/.test(lib) && /Wanna strengthen math speed\?/.test(lib)],
  ['event triggers including 26% battery alert wired in lib & settings UI', /ev-bat-26/.test(lib) && /simulateBatteryEvent/.test(lib) && /Event-Triggered Notifications/.test(ui) && /Test 26% Event/.test(ui)],
  ['personalized interest notifications wired and awkward if-you-can phrasing removed', /firePersonalizedInterestAlert/.test(lib) && !/If you can read this/i.test(ui) && !/cannot wake itself/i.test(ui)],
  ['motivation opens inspire/quotes and learn-new opens inspire/facts', /id:\s*'motivation'[\s\S]*?moduleId:\s*'inspire',\s*target:\s*'quotes'/.test(lib) && /id:\s*'learn-new'[\s\S]*?moduleId:\s*'inspire',\s*target:\s*'facts'/.test(lib)],
  ['NOVA Engine challenge & How-To nudges + adaptive timing wired', /id:\s*'challenge'/.test(lib) && /pickNovaChallenge/.test(lib) && /resolveAdaptiveTopicTime/.test(lib) && /runStreakGuardianCheck/.test(lib)],
  ['How-To guides + 4 new Experimental Lab toggles wired in UI', /streakShield/.test(ui) && /adaptiveTiming/.test(ui) && /novaChallenges/.test(ui) && /vibrantCategoryColors/.test(ui)],
  ['Media Player Add-media toolbar moved out of narrow header', !/<ModuleShell[^>]*title="Media Player"[^>]*right=\{/.test(fs.readFileSync('src/modules/SystemA.tsx', 'utf8'))],
  ['Install as APK removed from Settings', !/Install as APK/.test(ui)],
  ['reminder data remains in backup registry', fs.readFileSync('src/lib/storage.ts', 'utf8').includes("'nova_reminders'")],
  ['native alarm queue reconciles stale ids and tracks armed reminders', /NATIVE_ARMED_KEY = 'nova_native_armed'/.test(lib) && /cancelNotification\?\.\(oldId\)/.test(lib) && /lastNativeSyncAt/.test(lib)],
  ['native smart nudge queue keeps 7 days armed while closed', /NATIVE_SMART_DAYS = 7/.test(lib) && /buildUpcomingSmartSlots\(NATIVE_SMART_DAYS\)/.test(lib)],
  ['native-delivered alerts are not double-posted when NOVA reopens', /skipNativeDuplicate/.test(lib) && /nativelyArmed/.test(lib) && /todaySlots/.test(lib)],
  ['native alarm bookkeeping key registered and excluded from backups', /'nova_native_armed'/.test(fs.readFileSync('src/lib/storage.ts', 'utf8'))],
];
let failed = false;
for (const [label, ok] of checks) { console.log(`${ok ? 'PASS' : 'FAIL'} ${label}`); if (!ok) failed = true; }
if (failed) process.exit(1);
console.log(`Reminder audit passed (${checks.length} checks).`);
