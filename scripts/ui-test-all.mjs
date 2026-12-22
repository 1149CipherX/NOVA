// Full 57-route headless Chromium sweep + interactive verification of critical flows.
import assert from 'node:assert/strict';
import http from 'node:http';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';

const html = readFileSync('dist/index.html');
const server = http.createServer((_req, res) => {
  res.setHeader('content-type', 'text/html; charset=utf-8');
  res.end(html);
});
await new Promise(r => server.listen(4598, '127.0.0.1', r));

const registrySrc = readFileSync('src/modules/registry.ts', 'utf8');
const ids = [...registrySrc.matchAll(/\{ id: '([^']+)'/g)].map(m => m[1]);

let browser;
try {
  try {
    browser = await chromium.launch({ channel: 'chrome', headless: true });
  } catch {
    browser = await chromium.launch({ headless: true });
  }
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  // Determinism: the sweep must never depend on live third-party feeds. Block every
  // non-local request so online refreshes fail fast and consistently, then ignore only
  // the browser's own failed-resource console lines for those blocked requests. Page
  // errors and every app-originated console.error still fail the run.
  await page.route('**/*', route => {
    const url = route.request().url();
    if (url.startsWith('http://127.0.0.1:4598/')) return route.continue();
    return route.abort();
  });
  const isBlockedExternalNoise = (message, locationUrl) => {
    const text = message.text();
    if (!/Failed to load resource|net::ERR_|ERR_FAILED|429 \(Too Many Requests\)/i.test(text)) return false;
    try {
      const host = new URL(locationUrl || '').hostname;
      return Boolean(host) && host !== '127.0.0.1' && host !== 'localhost';
    } catch {
      return false;
    }
  };
  page.on('pageerror', e => errors.push('PAGEERROR: ' + e.message));
  page.on('console', m => {
    if (m.type() !== 'error') return;
    const locationUrl = m.location()?.url || '';
    if (isBlockedExternalNoise(m, locationUrl)) return;
    errors.push('CONSOLE: ' + m.text().slice(0, 200));
  });

  await page.goto('http://127.0.0.1:4598/');
  await page.waitForSelector('#boot', { state: 'detached', timeout: 8000 });

  for (const id of ids) {
    await page.evaluate(i => { location.hash = i; }, id);
    await page.waitForTimeout(id === 'chess' ? 500 : 250);
    const bodyText = await page.evaluate(() => document.body.innerText);
    assert.ok(!bodyText.includes('hit a snag'), `Error boundary triggered on route "${id}"`);
  }

  // Interactive check: Subjects -> SLO tracker & Solved answers tabs
  await page.evaluate(() => { location.hash = 'subjects'; });
  await page.waitForTimeout(300);
  await page.getByText(/SLO tracker/i).click();
  await page.waitForTimeout(200);
  const sloText = await page.evaluate(() => document.body.innerText);
  assert.ok(/learning-outcome mastery/i.test(sloText), 'SLO tracker did not render');
  assert.ok(!sloText.includes('hit a snag'), 'SLO tracker crashed');

  await page.getByText(/Solved answers/i).click();
  await page.waitForTimeout(200);
  const solvedText = await page.evaluate(() => document.body.innerText);
  assert.ok(/worked answer examples · ([5-9]|\d{2,})/i.test(solvedText), 'Expected 5+ CS solved answers');

  await page.getByRole('button', { name: /^Sciences \(3\)$/i }).click();
  await page.waitForTimeout(150);
  await page.getByRole('tab', { name: /^Physics$/i }).click();
  await page.waitForTimeout(150);
  const phyBody = await page.evaluate(() => document.body.innerText);
  assert.ok(/Gravitation/i.test(phyBody) && /Formulas \(/i.test(phyBody), 'ICS Sciences Physics vault & Formulas tab missing');

  // Interactive check: Top-bar All / Study / Entertainment strict division (Home, Bottom Nav & More replacement)
  await page.evaluate(() => { location.hash = 'more'; });
  await page.waitForTimeout(250);
  await page.getByRole('button', { name: /^Study$/i }).click();
  await page.waitForTimeout(150);
  const studyVaultMore = await page.evaluate(() => document.body.innerText);
  assert.ok(
    /Study Vault/i.test(studyVaultMore) &&
    /FBISE Timed Mock Paper/i.test(studyVaultMore) &&
    /7 ICS Subjects/i.test(studyVaultMore) &&
    !/13 offline games/i.test(studyVaultMore) &&
    !/Arroxy/i.test(studyVaultMore) &&
    !/Health & Fitness/i.test(studyVaultMore),
    'Study mode did not replace More with Study Vault or leaked non-study modules',
  );
  await page.getByRole('button', { name: /^Entertainment$/i }).click();
  await page.waitForTimeout(200);
  const entHomeOrGate = await page.evaluate(() => document.body.innerText);
  assert.ok(/Entertainment Hub|Games, music & leisure|13 offline games/i.test(entHomeOrGate), 'Entertainment mode did not switch More/Home view cleanly');
  await page.getByRole('button', { name: 'Fun Hub' }).click();
  await page.waitForTimeout(200);
  const entMore = await page.evaluate(() => document.body.innerText);
  assert.ok(/Entertainment Hub/i.test(entMore) && /13 offline games/i.test(entMore) && /Arroxy/i.test(entMore) && !/7 ICS Subjects/i.test(entMore), 'Entertainment mode did not replace More with Entertainment Hub or missing Arroxy');
  await page.getByRole('button', { name: /^Tools$/i }).click();
  await page.waitForTimeout(200);
  await page.getByRole('button', { name: 'Tools Hub' }).click();
  await page.waitForTimeout(200);
  const toolsMore = await page.evaluate(() => document.body.innerText);
  assert.ok(/Tools Hub/i.test(toolsMore) && /Utility Toolbox/i.test(toolsMore), 'Tools mode did not open Tools Hub cleanly');
  await page.getByRole('button', { name: /^All$/i }).click();
  await page.waitForTimeout(150);

  // Interactive check: Exam Prep Smart focus tab + Exam Hall FBISE Mock & Objective Drill auto-finish
  await page.evaluate(() => { location.hash = 'exam'; });
  await page.waitForTimeout(250);
  const examBody = await page.evaluate(() => document.body.innerText);
  assert.ok(/FBISE Mock · 17Q/i.test(examBody) && /MCQ Drill · 25Q/i.test(examBody), 'Exam Hall missing FBISE Mock paper format presets');
  await page.getByRole('button', { name: /MCQ Drill · 25Q/i }).click();
  await page.getByRole('button', { name: /Begin paper/i }).click();
  await page.waitForTimeout(150);
  const runBody = await page.evaluate(() => document.body.innerText);
  assert.ok(/Question 1 · 1 mark/i.test(runBody), 'MCQ Drill did not start');
  await page.evaluate(() => { location.hash = 'examprep'; });
  await page.waitForTimeout(300);
  await page.getByText(/Smart focus/i).click();
  await page.waitForTimeout(200);
  const epText = await page.evaluate(() => document.body.innerText);
  assert.ok(/what deserves your attention/i.test(epText), 'ExamPrep Smart focus did not render');
  assert.ok(!epText.includes('hit a snag'), 'ExamPrep crashed');

  // Interactive check: Typing Tutor completion
  await page.evaluate(() => { location.hash = 'typing'; });
  await page.waitForTimeout(300);
  const targetText = await page.evaluate(() => {
    const p = document.querySelector('[aria-live="polite"] p');
    return p ? p.textContent : '';
  });
  assert.ok(targetText && targetText.length > 10, 'TypingTutor target text missing');
  await page.locator('textarea[aria-label="Typing practice input"]').fill(targetText);
  await page.waitForTimeout(350);
  const typingBody = await page.evaluate(() => document.body.innerText);
  assert.ok(typingBody.includes('Try again'), 'TypingTutor did not finish after typing full lesson');

  // Interactive check: Skills Studio (tracks, practice step & scenario arena)
  await page.evaluate(() => { location.hash = 'skills'; });
  await page.waitForTimeout(300);
  await page.getByText(/Clear Speaking & Persuasive Writing/i).first().waitFor({ timeout: 4000 });
  await page.getByRole('button', { name: /Mark Use the PREP Framework/i }).click();
  await page.waitForTimeout(150);
  const skBody = await page.evaluate(() => document.body.innerText);
  assert.ok(/1\/\d+ skills practiced/i.test(skBody) && /1\/4 done/i.test(skBody), 'Skills Studio step progress did not update');
  await page.getByRole('button', { name: /Scenario Arena/i }).click();
  await page.waitForTimeout(150);
  await page.getByText(/Scenario 1 \//i).waitFor({ timeout: 3000 });

  // Interactive check: Subjects -> Formulas memory tricks & FBISE Exam Focus
  await page.evaluate(() => { location.hash = 'subjects/physics'; });
  await page.waitForTimeout(250);
  await page.getByRole('button', { name: /^Formulas \(/i }).click();
  await page.waitForTimeout(150);
  const subFBody = await page.evaluate(() => document.body.innerText);
  assert.ok(/Formula memory techniques/i.test(subFBody), 'Subjects Formulas tricks did not render');
  await page.getByRole('button', { name: /^Files & notes \(/i }).click();
  await page.waitForTimeout(150);
  await page.locator('#subject-file-heading').fill('Ch 3 Electrostatics Notes');
  await page.locator('input[aria-label="Attach PDF or document file"]').setInputFiles({
    name: 'electrostatics-notes.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.from('%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF'),
  });
  await page.waitForTimeout(300);
  const attachedBody = await page.evaluate(() => document.body.innerText);
  assert.ok(/Ch 3 Electrostatics Notes/i.test(attachedBody) && /electrostatics-notes\.pdf/i.test(attachedBody), 'Per-subject PDF attachment with heading did not persist/render');

  // Interactive check: General Knowledge -> Capitals & GK Quiz
  await page.evaluate(() => { location.hash = 'gk'; });
  await page.waitForTimeout(300);
  await page.getByRole('button', { name: /Capitals/i }).click();
  await page.waitForTimeout(150);
  const gkBody = await page.evaluate(() => document.body.innerText);
  assert.ok(/Islamabad|Pakistan/i.test(gkBody), 'General Knowledge Capitals did not render');

  // Interactive check: World Map -> Flags tab, Nature layer & Distance
  await page.evaluate(() => { location.hash = 'worldmap'; });
  await page.waitForTimeout(300);
  await page.getByRole('button', { name: /^Flags \(/i }).click();
  await page.waitForTimeout(150);
  const wmFlagsBody = await page.evaluate(() => document.body.innerText);
  assert.ok(/Which country does this flag belong to\?/i.test(wmFlagsBody), 'World Map Flag Quiz did not render');
  await page.getByRole('button', { name: /^Map & Habitats$/i }).click();
  await page.waitForTimeout(150);
  await page.getByRole('button', { name: /Animals · Fruits · Trees/i }).click();
  await page.waitForTimeout(150);
  const wmNatureBody = await page.evaluate(() => document.body.innerText);
  assert.ok(/Markhor|Baobab|Mango|Where do they mostly live/i.test(wmNatureBody), 'World Map Nature layer did not render');
  await page.getByRole('button', { name: /^Distance$/i }).click();
  await page.waitForTimeout(150);
  const wmBody = await page.evaluate(() => document.body.innerText);
  assert.ok(/Great-circle surface distance/i.test(wmBody), 'World Map distance did not render');
  await page.getByRole('button', { name: /^Map Quiz$/i }).click();
  await page.waitForTimeout(150);
  await page.getByRole('button', { name: /Capitals Blitz/i }).click();
  await page.waitForTimeout(150);
  const wmCapQuizBody = await page.evaluate(() => document.body.innerText);
  assert.ok(/What is the capital of/i.test(wmCapQuizBody), 'World Map Capitals Blitz quiz did not render');

  // Interactive check: Network Tools APK Bench & ARP/Nmap analyzer
  await page.evaluate(() => { location.hash = 'network'; });
  await page.waitForTimeout(250);
  await page.getByRole('button', { name: /^APK Bench$/i }).click();
  await page.waitForTimeout(150);
  await page.locator('textarea[aria-label="Paste ARP or nmap scan output"]').fill(
    '192.168.1.1 dev wlan0 lladdr 50:c7:bf:11:22:33 REACHABLE\n192.168.1.24 dev wlan0 lladdr 28:cf:e9:aa:bb:cc STALE',
  );
  await page.waitForTimeout(150);
  const lanBody = await page.evaluate(() => document.body.innerText);
  assert.ok(/2 devices/i.test(lanBody) && /TP-Link/i.test(lanBody), 'Network Tools APK Bench ARP analyzer did not parse devices cleanly');

  // Interactive check: Formula Vault -> Memory tricks
  await page.evaluate(() => { location.hash = 'formulas'; });
  await page.waitForTimeout(300);
  await page.getByRole('button', { name: /Memory tricks/i }).click();
  await page.waitForTimeout(150);
  const fmBody = await page.evaluate(() => document.body.innerText);
  assert.ok(/ILATE|Left-Hand Finger Trick|ELI the ICE/i.test(fmBody), 'Formula memory techniques did not render');

  // Interactive check: Scroll preservation on Back navigation (Home scrolled -> open section -> Back)
  await page.evaluate(() => { location.hash = 'home'; });
  await page.waitForTimeout(300);
  await page.evaluate(() => window.scrollTo(0, 480));
  await page.waitForTimeout(150);
  await page.getByRole('button', { name: /General Knowledge/i }).first().click();
  await page.waitForTimeout(300);
  const newY = await page.evaluate(() => window.scrollY);
  assert.ok(newY < 50, `Forward navigation should start near top, got scrollY=${newY}`);
  await page.getByRole('button', { name: 'Back to home' }).click();
  await page.waitForTimeout(350);
  const restoredY = await page.evaluate(() => window.scrollY);
  assert.ok(restoredY >= 380, `Back navigation scrolled back up instead of preserving position (scrollY=${restoredY})`);

  // Interactive check: Python Lab interactive input()
  await page.evaluate(() => { location.hash = 'pythonlab'; });
  await page.waitForTimeout(300);
  await page.getByRole('button', { name: 'Run code' }).click();
  await page.waitForTimeout(150);
  await page.locator('input[aria-label="Enter your name: "]').fill('Ayesha');
  await page.getByRole('button', { name: 'Send' }).click();
  await page.waitForTimeout(150);
  await page.locator('input[aria-label="Marks out of 100: "]').fill('95');
  await page.getByRole('button', { name: 'Send' }).click();
  await page.waitForTimeout(200);
  const pyBody = await page.evaluate(() => document.body.innerText);
  assert.ok(pyBody.includes('Salam Ayesha! Score 95/100 (Distinction)'), 'Python Lab interactive input() failed');

  // Interactive check: Chess Home Menu -> Custom Position Lab upload & zero-scroll arena
  await page.evaluate(() => { location.hash = 'chess'; });
  await page.waitForTimeout(300);
  await page.getByRole('button', { name: /Position Lab/i }).first().click();
  await page.waitForTimeout(150);
  await page.getByLabel('Paste FEN, JSON, or PGN chess positions').fill('6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1 | Back Rank | Re8# | easy');
  await page.getByRole('button', { name: /Load to Lab/i }).click();
  await page.waitForTimeout(200);
  const chessMetrics = await page.evaluate(() => ({
    text: document.body.innerText,
    scrollH: document.documentElement.scrollHeight,
    innerH: window.innerHeight,
    scrollW: document.documentElement.scrollWidth,
    innerW: window.innerWidth,
  }));
  assert.ok(/Position #1\/1/i.test(chessMetrics.text), 'Chess Custom Position Lab did not open clean interactive Arena');
  assert.ok(chessMetrics.scrollH <= chessMetrics.innerH + 2 && chessMetrics.scrollW <= chessMetrics.innerW + 2, `Chess Position Lab overflowed viewport: ${chessMetrics.scrollW}x${chessMetrics.scrollH} vs ${chessMetrics.innerW}x${chessMetrics.innerH}`);

  // Interactive check: Arcade 13 games including Block Smash, Sudoku & 3D Runner
  await page.evaluate(() => { location.hash = 'arcade'; });
  await page.waitForTimeout(300);
  const arcadeHub = await page.evaluate(() => document.body.innerText);
  assert.ok(/Block Smash/i.test(arcadeHub) && /Minesweeper/i.test(arcadeHub) && /Connect 4/i.test(arcadeHub) && /Sudoku/i.test(arcadeHub), 'Arcade missing Block Smash or core games');
  await page.getByRole('button', { name: /Block Smash/i }).click();
  await page.waitForTimeout(150);
  const bsBody = await page.evaluate(() => document.body.innerText);
  assert.ok(/8×8 board/i.test(bsBody) && /Score 0/i.test(bsBody), 'Block Smash did not open board');

  // Interactive check: Settings shows v11.50, on-device storage budget, encrypted backup, and Academic Focus Mode
  await page.evaluate(() => { location.hash = 'settings'; });
  await page.getByRole('button', { name: /Backup & restore/i }).waitFor({ timeout: 5000 });
  await page.getByRole('button', { name: /Backup & restore/i }).click();
  await page.getByText(/On-device storage budget/i).waitFor({ timeout: 3000 });
  const settingsBody = await page.evaluate(() => document.body.innerText);
  assert.ok(/11\.50/.test(settingsBody) && /Optional encryption passphrase/i.test(settingsBody) && /On-device storage budget/i.test(settingsBody), 'Settings missing v11.50, storage meter, or passphrase backup UI');
  await page.getByRole('button', { name: /About NOVA/i }).click();
  await page.getByText(/Built by Sami/i).first().waitFor({ timeout: 3000 });
  const aboutBody = await page.evaluate(() => document.body.innerText);
  assert.ok(/Built by Sami/i.test(aboutBody), 'About NOVA missing Built by Sami attribution');

  await page.getByRole('button', { name: /Appearance & themes/i }).click();
  await page.waitForTimeout(150);
  await page.getByRole('button', { name: 'Daylight theme' }).click();
  await page.waitForTimeout(100);
  assert.equal(await page.evaluate(() => document.documentElement.getAttribute('data-mode')), 'light', 'Light theme Daylight did not activate data-mode="light"');
  await page.getByRole('button', { name: 'Obsidian theme' }).click();
  await page.waitForTimeout(100);
  assert.equal(await page.evaluate(() => document.documentElement.getAttribute('data-mode')), 'dark', 'Dark theme Obsidian did not restore data-mode="dark"');
  await page.getByRole('button', { name: 'Nebula theme' }).click();
  await page.waitForTimeout(100);
  await page.getByLabel('Academic focus mode').click();
  await page.waitForTimeout(150);
  await page.evaluate(() => { location.hash = 'more'; });
  await page.waitForTimeout(250);
  const focusMoreBody = await page.evaluate(() => document.body.innerText);
  assert.ok(/Study Vault/i.test(focusMoreBody) && !/13 offline games/i.test(focusMoreBody), 'Academic Focus Mode did not switch More to Study Vault');
  await page.getByRole('button', { name: 'Show all' }).click();
  await page.waitForTimeout(150);

  // Interactive check: MathLab Linear 2x2 simultaneous equation solver
  await page.evaluate(() => { location.hash = 'mathlab'; });
  await page.waitForTimeout(300);
  await page.getByRole('button', { name: /^Solver$/i }).click();
  await page.waitForTimeout(150);
  await page.getByRole('button', { name: /^Linear 2x2$/i }).click();
  await page.waitForTimeout(150);
  await page.getByRole('button', { name: /Solve 2x2 system/i }).click();
  await page.waitForTimeout(150);
  const mathBody = await page.evaluate(() => document.body.innerText);
  assert.ok(/x = Dx \/ D = 1,\s+y = Dy \/ D = 2/.test(mathBody), 'MathLab Linear 2x2 solver did not compute expected x=1, y=2');

  // Interactive check: Customize Studio excludes user-uploaded materials from backups
  await page.evaluate(() => { location.hash = 'customize'; });
  await page.waitForTimeout(300);
  await page.getByRole('button', { name: /^Backup$/i }).click();
  await page.waitForTimeout(150);
  const custBody = await page.evaluate(() => document.body.innerText);
  assert.ok(/User-uploaded learning materials and device media stay on-device/i.test(custBody), 'Customize Studio security backup notice missing');

  // Interactive check: Cyber Hub Live Test Lab + Life OS High-Level Notes + Settings Mode Customizer & App Lock
  await page.evaluate(() => { location.hash = 'cyber'; });
  await page.waitForTimeout(250);
  await page.getByRole('button', { name: /Test Lab/i }).click();
  await page.waitForTimeout(150);
  const cyberLabBody = await page.evaluate(() => document.body.innerText);
  assert.ok(/SQL Injection vs Parameterised Query/i.test(cyberLabBody) && /BYPASSED/i.test(cyberLabBody), 'Cyber Hub interactive Test Lab failed to render simulation');

  await page.evaluate(() => { location.hash = 'lifeos'; });
  await page.waitForTimeout(250);
  await page.getByRole('button', { name: /^Notes \(/i }).click();
  await page.waitForTimeout(150);
  const lifeBody = await page.evaluate(() => document.body.innerText);
  assert.ok(/Anniversary/i.test(lifeBody) && /Birthday/i.test(lifeBody) && /Last Exam/i.test(lifeBody), 'Life OS high-level milestone notes tab missing');

  await page.evaluate(() => { location.hash = 'settings'; });
  await page.waitForTimeout(250);
  const setAllText = await page.evaluate(() => document.body.innerText);
  assert.ok(/Customize Modes & Collect Modules/i.test(setAllText) && /App Lock (?:Barrier )?& Privacy/i.test(setAllText) && /Experimental Lab/i.test(setAllText), 'Settings missing Customize Modes, App Lock, or Experimental Lab accordion');

  // Interactive check: Nexus Gauntlet round, ARIA progress and keyboard advance
  await page.evaluate(() => { location.hash = 'nexus'; });
  await page.waitForTimeout(300);
  const nexusIdle = await page.evaluate(() => document.body.innerText);
  assert.ok(/Nexus Gauntlet/i.test(nexusIdle) && /Enter the Nexus/i.test(nexusIdle), 'Nexus Gauntlet landing screen missing');
  await page.getByRole('button', { name: /Enter the Nexus/i }).click();
  await page.waitForTimeout(200);
  const nexusPlay = await page.evaluate(() => ({
    text: document.body.innerText,
    now: Number(document.querySelector('[role="progressbar"]')?.getAttribute('aria-valuenow')),
    options: document.querySelectorAll('[role="group"][aria-label="Answer options"] button').length,
  }));
  assert.ok(/Q 1 \/ 10/.test(nexusPlay.text), 'Nexus Gauntlet did not start a 10-question round');
  assert.ok(nexusPlay.options >= 2, `Nexus question exposed ${nexusPlay.options} option(s)`);
  assert.ok(nexusPlay.now >= 0 && nexusPlay.now <= 100, `Nexus progressbar aria-valuenow out of range: ${nexusPlay.now}`);
  await page.locator('[role="group"][aria-label="Answer options"] button').first().click();
  await page.waitForTimeout(150);
  const nexusAnswered = await page.evaluate(() => document.body.innerText);
  assert.ok(/Correct · \+2 XP|Not quite/.test(nexusAnswered), 'Nexus answer feedback missing after selecting an option');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(150);
  assert.ok(/Q 2 \/ 10/.test(await page.evaluate(() => document.body.innerText)), 'Nexus Enter shortcut did not advance to question 2');

  assert.equal(errors.length, 0, `Runtime errors detected:\n${errors.join('\n')}`);
  console.log(`UI route & interaction sweep passed: ${ids.length}/${ids.length} routes + BlockSmash + ToolsMode + CyberLab + LifeOSNotes + AppLock + WorldMap + ChessPuzzles + Arcade13 + NexusGauntlet + Settings(v11.50/Focus/Quota) + MathLab2x2 + CustomizeSecurity + ScrollBack + PythonInput clean.`);
} finally {
  await browser?.close();
  server.close();
}
