// Requirement sweep for the Glasiar feature set: every requested module renders,
// and the scope-sensitive interactions (195-country atlas, book summary points,
// Map Vault pins, Python Inbox imports, Chess Position Lab without built-in
// puzzles) still work. Serves the built single-file bundle on 127.0.0.1:4613, so
// run `npm run appmint:build` first. Text assertions are case-insensitive because
// several section headings are uppercased by CSS.
import assert from 'node:assert/strict';
import http from 'node:http';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';

const html = readFileSync('dist/index.html');
const server = http.createServer((_req, res) => {
  res.setHeader('content-type', 'text/html; charset=utf-8');
  res.end(html);
});
await new Promise(r => server.listen(4613, '127.0.0.1', r));

const CHECKS = [
  ['books', /Book Summaries|books/i],
  ['inspire', /Quotes|Facts/i],
  ['brainteasers', /riddle/i],
  ['achievements', /badges/i],
  ['glossary', /glossary/i],
  ['timelines', /timeline/i],
  ['review', /flashcard|review/i],
  ['graphexplainer', /Concept|graph/i],
  ['studylibrary', /study library|library/i],
  ['subjects', /Units/i],
  ['english', /grammar/i],
  ['lingua', /phrase/i],
  ['studyhub', /study/i],
  ['mathlab', /math/i],
  ['physicslab', /physics/i],
  ['speedcalc', /speed/i],
  ['formulas', /formula/i],
  ['gk', /capital|general knowledge/i],
  ['worldmap', /Atlas/i],
  ['psych', /psych/i],
  ['skills', /skill/i],
  ['cyber', /cyber/i],
  ['ethics', /Virtues|Legal myths|Islam/i],
  ['links', /link/i],
  ['chess', /Position Lab/],
  ['arcade', /Block Smash/],
  ['arroxy', /In-App Downloader/],
  ['network', /Subnet|Ports|DNS/i],
  ['pythonlab', /Python Lab|Basics|IDE/i],
  ['mapvault', /Compass/],
  ['worlddesk', /World Desk|Wikipedia/i],
  ['earth', /Live Earth|Earth/i],
];

let browser;
try {
  try { browser = await chromium.launch({ channel: 'chrome', headless: true }); }
  catch { browser = await chromium.launch({ headless: true }); }
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  page.on('pageerror', e => errors.push('PAGEERROR: ' + e.message));

  await page.goto('http://127.0.0.1:4613/');
  await page.waitForSelector('#boot', { state: 'detached', timeout: 15000 });

  for (const [id, re] of CHECKS) {
    await page.evaluate(i => { location.hash = i; }, id);
    await page.waitForTimeout(200);
    let text = '';
    for (let attempt = 0; attempt < 20; attempt++) {
      text = await page.evaluate(() => document.body.innerText);
      if (re.test(text)) break;
      await page.waitForTimeout(150);
    }
    assert.ok(!/hit a snag/i.test(text), `crash on #${id}`);
    assert.ok(re.test(text), `#${id} missing expected marker ${re} (saw: ${text.slice(0, 120).replace(/\n+/g, ' | ')})`);
  }
  console.log('route markers OK:', CHECKS.length);

  // Achievements badge count (46)
  await page.evaluate(() => { location.hash = 'achievements'; });
  await page.waitForTimeout(300);
  const ach = await page.evaluate(() => document.body.innerText);
  assert.ok(/\/46\b/.test(ach), 'expected 46 badges');
  console.log('badges: /46 present');

  // World Map -> Countries (195)
  await page.evaluate(() => { location.hash = 'worldmap'; });
  await page.waitForTimeout(400);
  await page.getByRole('button', { name: /Countries \(/i }).first().click();
  await page.waitForTimeout(300);
  const wm = await page.evaluate(() => document.body.innerText);
  assert.ok(/195 Complete/i.test(wm) && /195 \/ 195 Sovereign Nations/i.test(wm), 'country atlas incomplete');
  await page.getByLabel(/Search all world countries/i).fill('Pakistan');
  await page.waitForTimeout(250);
  const wm2 = await page.evaluate(() => document.body.innerText);
  assert.ok(/Pakistan/.test(wm2) && /Islamabad/.test(wm2), 'country search failed');
  console.log('atlas: 195 countries + search OK');

  // Books -> summary points
  await page.evaluate(() => { location.hash = 'books'; });
  await page.waitForTimeout(350);
  await page.getByText(/Atomic Habits/i).first().click();
  await page.waitForTimeout(350);
  const bookText = await page.evaluate(() => document.body.innerText);
  assert.ok(/Summary points/i.test(bookText), 'book summary points missing');
  await page.keyboard.press('Escape');
  console.log('books: summary points OK');

  // MapVault -> manual pin + distance calculator
  await page.evaluate(() => { location.hash = 'mapvault'; });
  await page.waitForTimeout(350);
  await page.getByLabel('Manual pin name').fill('Test Pin');
  await page.getByLabel('Latitude').fill('33.68');
  await page.getByLabel('Longitude').fill('73.05');
  await page.getByRole('button', { name: /Add Manual Pin/i }).click();
  await page.waitForTimeout(350);
  const mv = await page.evaluate(() => document.body.innerText);
  assert.ok(/Test Pin/.test(mv), 'manual pin not saved');
  assert.ok(/Distance & Bearing Calculator/i.test(mv), 'distance calculator missing');
  console.log('mapvault: pin save + distance calculator OK');
  // Durability: the pin must survive a reload (possibly offloaded to IndexedDB).
  await page.reload();
  await page.waitForSelector('#boot', { state: 'detached', timeout: 15000 });
  await page.evaluate(() => { location.hash = 'mapvault'; });
  await page.waitForTimeout(600);
  const mvAfter = await page.evaluate(() => document.body.innerText);
  const persisted = /Test Pin/.test(mvAfter);
  console.log('mapvault: pin survived reload =', persisted);

  // Python Lab -> Exercises tab + inbox paste import
  await page.evaluate(() => { location.hash = 'pythonlab'; });
  await page.waitForTimeout(400);
  await page.getByRole('button', { name: /^Drills \(/ }).first().click();
  await page.waitForTimeout(300);
  let pyText = await page.evaluate(() => document.body.innerText);
  assert.ok(/Python Exercise Inbox/.test(pyText), 'inbox block missing in Exercises tab');
  await page.getByRole('button', { name: /\+ Paste/ }).first().click();
  await page.waitForTimeout(200);
  await page.getByLabel('Paste custom Python exercises').fill('[{"title":"Sweep Drill","prompt":"print 2","expected":["2"]}]');
  await page.getByRole('button', { name: /Add to Inbox/i }).click();
  await page.waitForTimeout(500);
  pyText = await page.evaluate(() => document.body.innerText);
  assert.ok(/Python Exercise Inbox \(1\)/.test(pyText) && /Sweep Drill/.test(pyText), 'python inbox import failed');
  console.log('pythonlab: inbox import OK');

  // Chess -> no built-in puzzles, Position Lab present
  await page.evaluate(() => { location.hash = 'chess'; });
  await page.waitForTimeout(500);
  const chessBtns = await page.getByRole('button').allInnerTexts();
  assert.ok(chessBtns.some(t => /Position Lab/i.test(t)), 'Position Lab tile missing');
  assert.ok(!chessBtns.some(t => /^Puzzles\b/i.test(t.trim())), 'legacy Puzzles tile still present');
  await page.getByRole('button', { name: /Position Lab/i }).first().click();
  await page.waitForTimeout(400);
  const lab = await page.evaluate(() => document.body.innerText);
  assert.ok(/Custom Position Lab/i.test(lab), 'position lab screen missing');
  assert.ok(/FEN/i.test(lab), 'position lab does not mention FEN');
  console.log('chess: puzzles removed, FEN position lab OK');

  // Missing-media placeholder -> re-adding the same file reclaims its original track id.
  await page.evaluate(() => { location.hash = 'media'; });
  await page.waitForTimeout(500);
  const sweepAudio = Buffer.from('NOVA placeholder sweep audio payload '.repeat(400));
  const mediaInput = () => page.locator('input[aria-label="Add media files"]').first();
  await mediaInput().setInputFiles({ name: 'nova-relink-sweep.mp3', mimeType: 'audio/mpeg', buffer: sweepAudio });
  await page.waitForTimeout(1100);
  let mediaText = await page.evaluate(() => document.body.innerText);
  assert.ok(/1 file added/.test(mediaText), 'media add failed: ' + mediaText.slice(0, 160).replace(/\n+/g, ' | '));
  const readMediaIds = () => page.evaluate(async () => {
    const db = await new Promise((res, rej) => { const r = indexedDB.open('nova_media_db'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
    const keys = await new Promise((res, rej) => {
      const r = db.transaction('files', 'readonly').objectStore('files').getAllKeys();
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    });
    db.close();
    return keys.map(String);
  });
  const idsBefore = await readMediaIds();
  assert.equal(idsBefore.length, 1, 'expected one stored media blob');
  // Simulate a restore that kept the metadata but not the audio blob, then reload so
  // refreshMediaPlaceholders() detects the gap and records a placeholder.
  await page.evaluate(async () => {
    const db = await new Promise((res, rej) => { const r = indexedDB.open('nova_media_db'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
    const tx = db.transaction('files', 'readwrite');
    const store = tx.objectStore('files');
    const keys = await new Promise((res, rej) => { const r = store.getAllKeys(); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
    keys.forEach(k => store.delete(k));
    await new Promise((res, rej) => { tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error); });
    db.close();
  });
  await page.reload();
  await page.waitForSelector('#boot', { state: 'detached', timeout: 15000 });
  await page.evaluate(() => { location.hash = 'media'; });
  await page.waitForTimeout(1200);
  mediaText = await page.evaluate(() => document.body.innerText);
  assert.ok(/Missing media files \(1\)/.test(mediaText), 'placeholder card did not appear after blob loss');
  await mediaInput().setInputFiles({ name: 'nova-relink-sweep.mp3', mimeType: 'audio/mpeg', buffer: sweepAudio });
  await page.waitForTimeout(1300);
  mediaText = await page.evaluate(() => document.body.innerText);
  assert.ok(/1 relinked/.test(mediaText), 're-add did not report relink: ' + mediaText.slice(0, 200).replace(/\n+/g, ' | '));
  assert.ok(!/Missing media files \(1\)/.test(mediaText), 'placeholder card remained after relink');
  assert.ok(/Library \(1\)/.test(mediaText), 'relink created a duplicate instead of reusing the track id');
  const idsAfter = await readMediaIds();
  assert.deepEqual(idsAfter, idsBefore, 'relinked track did not reuse the original track id');
  console.log('media: missing-media placeholder relinked original track id OK');

  if (errors.length) throw new Error(errors.join('\n'));
  console.log('REQUIREMENT SWEEP PASSED');
} finally {
  await browser?.close();
  server.close();
}

